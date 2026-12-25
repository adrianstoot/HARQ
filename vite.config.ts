import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  optimizeDeps: {
    exclude: ['maplibre-gl'],
  },
  server: {
    port: 5179,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('maplibre-gl')) return 'vendor-maplibre';
            if (id.includes('three')) return 'vendor-three';
            if (id.includes('jspdf') || id.includes('html2canvas') || id.includes('dompurify')) return 'vendor-pdf';
            if (id.includes('react-dom') || id.includes('node_modules/react/')) return 'vendor-react';
            if (id.includes('lucide-react')) return 'vendor-icons';
          }
          if (id.includes('/src/data/grandHeritage') || id.includes('/src/data/sacred')) return 'data-heritage';
          if (id.includes('/src/data/leCorbusierWorks') || id.includes('/src/data/wrightWorks') || id.includes('/src/data/chingLandmarkWorks')) return 'data-masters';
          if (id.includes('/src/data/catalogExtraVol2')) return 'data-catalog-extra';
          if (id.includes('/src/data/emblematicWorks')) return 'data-emblematic';
          if (id.includes('/src/data/empiresCatalog') || id.includes('/src/data/historicalWorld')) return 'data-history';
          if (id.includes('/src/data/asiaWorks') || id.includes('/src/data/romanNorthAfrica')) return 'data-regional';
          if (id.includes('/src/data/codex.ts') || id.includes('/src/data/cities.ts')) return 'data-codex-cities';
          if (id.includes('/src/data/constructionSimulations') || id.includes('/src/data/spainWorld')) return 'data-sim-spain';
        },
      },
    },
  },
});

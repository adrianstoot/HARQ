import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { existsSync, readdirSync } from 'node:fs';
import { WORKS } from './src/data/catalog';
import { cards } from './src/duel/engine';
import { arenaMiddleware } from './server/duel';

export default defineConfig({
  base: './',
  plugins: [react(), {
    name: 'harq-duel',
    configureServer(server) { server.middlewares.use(arenaMiddleware()); },
    configurePreviewServer(server) { server.middlewares.use(arenaMiddleware()); },
    resolveId(id) {
      if (id === 'virtual:duel-atlas' || id === 'virtual:miniatures-3d') return '\0' + id;
    },
    load(id) {
      if (id === '\0virtual:miniatures-3d') {
        const dir = path.join('public', 'assets', 'miniatures3d');
        const ids = existsSync(dir)
          ? readdirSync(dir)
              .filter((f) => f.endsWith('.webp'))
              .map((f) => f.slice(0, -5))
              .sort()
          : [];
        return 'export default ' + JSON.stringify(ids);
      }
      if (id !== '\0virtual:duel-atlas') return;
      // Only ship the records on the wheel to mobile clients.
      const atlas = Object.keys(cards).map(key => {
        const work = WORKS.find(w => w.id === key);
        if (!work || !work.image.startsWith('assets/') || !existsSync(path.join('public', work.image)))
          throw new Error('Falta la imagen de HARQ para ' + key);
        return [key, { image: work.image, city: work.city.es, country: work.country.es,
          date: work.dateLabel.es, text: work.summary.es.replace(/\*/g, '') }];
      });
      return 'export default ' + JSON.stringify(Object.fromEntries(atlas));
    },
  }],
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
      input: { atlas: 'index.html', duelo: 'duelo.html' },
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

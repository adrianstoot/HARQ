import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { GlassPavilionScene, TAUT_HOTSPOTS, TAUT_LAYERS } from '@/three/glassPavilion/GlassPavilionScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const GlassPavilion3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new GlassPavilionScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="pabellon-vidrio-colonia"
      titleEs="Pabellón de Vidrio"
      titleEn="Glass Pavilion"
      subtitle="Bruno Taut · 1914 · Colonia"
      layers={TAUT_LAYERS}
      hotspots={TAUT_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

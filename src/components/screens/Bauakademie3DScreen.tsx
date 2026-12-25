import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { BAUAKADEMIE_HOTSPOTS, BAUAKADEMIE_LAYERS, BauakademieScene } from '@/three/bauakademie/BauakademieScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const Bauakademie3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new BauakademieScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="bauakademie"
      titleEs="Bauakademie"
      titleEn="Bauakademie"
      subtitle="Karl Friedrich Schinkel · 1831–1836 · Berlín"
      layers={BAUAKADEMIE_LAYERS}
      hotspots={BAUAKADEMIE_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

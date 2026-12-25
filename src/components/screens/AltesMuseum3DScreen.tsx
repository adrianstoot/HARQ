import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { ALTES_HOTSPOTS, ALTES_LAYERS, AltesMuseumScene } from '@/three/altesMuseum/AltesMuseumScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const AltesMuseum3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new AltesMuseumScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="altes-museum"
      titleEs="Altes Museum"
      titleEn="Altes Museum"
      subtitle="Karl Friedrich Schinkel · 1822–1830 · Berlín"
      layers={ALTES_LAYERS}
      hotspots={ALTES_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

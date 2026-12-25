import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { NEUE_WACHE_HOTSPOTS, NEUE_WACHE_LAYERS, NeueWacheScene } from '@/three/neueWache/NeueWacheScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const NeueWache3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new NeueWacheScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="neue-wache"
      titleEs="Neue Wache"
      titleEn="Neue Wache"
      subtitle="Karl Friedrich Schinkel · 1816–1818 · Berlín"
      layers={NEUE_WACHE_LAYERS}
      hotspots={NEUE_WACHE_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

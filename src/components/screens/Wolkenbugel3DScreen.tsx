import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { WOLKENBUGEL_HOTSPOTS, WOLKENBUGEL_LAYERS, WolkenbugelScene } from '@/three/wolkenbugel/WolkenbugelScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const Wolkenbugel3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new WolkenbugelScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="estribanubes"
      titleEs="Estribanubes (Wolkenbügel)"
      titleEn="Cloud Iron (Wolkenbügel)"
      subtitle="El Lissitzky & Emil Roth · 1924–1925 · Nikitskiye Vorota, Moscú"
      layers={WOLKENBUGEL_LAYERS}
      hotspots={WOLKENBUGEL_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

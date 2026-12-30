import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { SWISS_PAVILION_HOTSPOTS, SWISS_PAVILION_LAYERS, SwissPavilionScene } from '@/three/swissPavilion/SwissPavilionScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const SwissPavilion3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new SwissPavilionScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="pabellon-suizo-hannover"
      titleEs="Pabellón Suizo Expo 2000 («Klangkörper»)"
      titleEn="Swiss Sound Box Pavilion (Expo 2000)"
      subtitle="Peter Zumthor · 2000 · Hannover, Alemania"
      layers={SWISS_PAVILION_LAYERS}
      hotspots={SWISS_PAVILION_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

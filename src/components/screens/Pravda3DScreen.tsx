import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { PRAVDA_HOTSPOTS, PRAVDA_LAYERS, PravdaScene } from '@/three/pravda/PravdaScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const Pravda3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new PravdaScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="sede-pravda"
      titleEs="Sede del diario Leningradskaya Pravda"
      titleEn="Leningradskaya Pravda Building"
      subtitle="Hermanos Vesnin · 1924 · Plaza Strastnaya, Moscú"
      layers={PRAVDA_LAYERS}
      hotspots={PRAVDA_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

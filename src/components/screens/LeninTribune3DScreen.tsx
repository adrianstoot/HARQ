import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { LENIN_TRIBUNE_HOTSPOTS, LENIN_TRIBUNE_LAYERS, LeninTribuneScene } from '@/three/leninTribune/LeninTribuneScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const LeninTribune3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new LeninTribuneScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="tribuna-lenin"
      titleEs="Tribuna para Lenin (Proun 85)"
      titleEn="Lenin Tribune (Proun 85)"
      subtitle="El Lissitzky · 1920–1924 · Moscú (proyecto)"
      layers={LENIN_TRIBUNE_LAYERS}
      hotspots={LENIN_TRIBUNE_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

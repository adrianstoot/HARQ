import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  VILLA_MULLER_HOTSPOTS,
  VILLA_MULLER_LAYERS,
  VillaMullerScene,
} from '@/three/villaMuller/VillaMullerScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const VillaMuller3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new VillaMullerScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="casa-muller"
      titleEs="Villa Müller"
      titleEn="Villa Müller"
      subtitle="Adolf Loos · Karel Lhota · 1928–1930 · Praga, República Checa"
      layers={VILLA_MULLER_LAYERS}
      hotspots={VILLA_MULLER_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

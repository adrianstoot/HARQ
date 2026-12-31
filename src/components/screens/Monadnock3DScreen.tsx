import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  MONADNOCK_HOTSPOTS,
  MONADNOCK_LAYERS,
  MonadnockScene,
} from '@/three/monadnock/MonadnockScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const Monadnock3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new MonadnockScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="monadnock-building"
      titleEs="Monadnock Building"
      titleEn="Monadnock Building"
      subtitle="Daniel H. Burnham · John Wellborn Root · 1889–1891 · Chicago, EE. UU."
      layers={MONADNOCK_LAYERS}
      hotspots={MONADNOCK_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

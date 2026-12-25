import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { RED_HOUSE_HOTSPOTS, RED_HOUSE_LAYERS, RedHouseScene } from '@/three/redHouse/RedHouseScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const RedHouse3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new RedHouseScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="red-house"
      titleEs="Red House"
      titleEn="Red House"
      subtitle="Philip Webb · William Morris · 1859–1860 · Londres"
      layers={RED_HOUSE_LAYERS}
      hotspots={RED_HOUSE_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

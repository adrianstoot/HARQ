import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { CROWN_HALL_HOTSPOTS, CROWN_HALL_LAYERS, CrownHallScene } from '@/three/crownHall/CrownHallScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const CrownHall3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new CrownHallScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="crown-hall-iit"
      titleEs="S. R. Crown Hall (IIT)"
      titleEn="S. R. Crown Hall (IIT)"
      subtitle="Ludwig Mies van der Rohe · 1950–1956 · 3360 S State St, Chicago"
      layers={CROWN_HALL_LAYERS}
      hotspots={CROWN_HALL_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  LAKE_SHORE_HOTSPOTS,
  LAKE_SHORE_LAYERS,
  LakeShoreDriveScene,
} from '@/three/lakeShoreDrive/LakeShoreDriveScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const LakeShoreDrive3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new LakeShoreDriveScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="lake-shore-drive"
      titleEs="Apartamentos 860–880 Lake Shore Drive"
      titleEn="860–880 Lake Shore Drive Apartments"
      subtitle="Ludwig Mies van der Rohe · 1948–1951 · Chicago, EE. UU."
      layers={LAKE_SHORE_LAYERS}
      hotspots={LAKE_SHORE_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

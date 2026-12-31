import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  LAFAYETTE_HOTSPOTS,
  LAFAYETTE_LAYERS,
  LafayetteParkScene,
} from '@/three/lafayettePark/LafayetteParkScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const LafayettePark3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new LafayetteParkScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="lafayette-park"
      titleEs="Lafayette Park (Detroit)"
      titleEn="Lafayette Park, Detroit"
      subtitle="Mies van der Rohe · L. Hilberseimer · A. Caldwell · 1955–1963 · Detroit, EE. UU."
      layers={LAFAYETTE_LAYERS}
      hotspots={LAFAYETTE_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

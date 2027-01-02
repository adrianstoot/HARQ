import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  KIMBELL_HOTSPOTS,
  KIMBELL_LAYERS,
  KimbellScene,
} from '@/three/kimbell/KimbellScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const Kimbell3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new KimbellScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="museo-kimbell"
      titleEs="Museo de Arte Kimbell"
      titleEn="Kimbell Art Museum"
      subtitle="Louis I. Kahn & August Komendant · 1966–1972 · Fort Worth, Texas, EE. UU."
      layers={KIMBELL_LAYERS}
      hotspots={KIMBELL_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

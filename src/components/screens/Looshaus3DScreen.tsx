import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  LOOSHAUS_HOTSPOTS,
  LOOSHAUS_LAYERS,
  LooshausScene,
} from '@/three/looshaus/LooshausScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const Looshaus3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new LooshausScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="looshaus"
      titleEs="Looshaus (Goldman & Salatsch)"
      titleEn="Looshaus (Goldman & Salatsch Building)"
      subtitle="Adolf Loos · 1909–1911 · Michaelerplatz 3, Viena, Austria"
      layers={LOOSHAUS_LAYERS}
      hotspots={LOOSHAUS_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

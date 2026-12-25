import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { CasaSteinerScene, STEINER_HOTSPOTS, STEINER_LAYERS } from '@/three/casaSteiner/CasaSteinerScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const CasaSteiner3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new CasaSteinerScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="casa-steiner"
      titleEs="Casa Steiner"
      titleEn="Steiner House"
      subtitle="Adolf Loos · 1910 · Viena"
      layers={STEINER_LAYERS}
      hotspots={STEINER_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

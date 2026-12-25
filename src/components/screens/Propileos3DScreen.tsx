import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { PROPYLAEA_HOTSPOTS, PROPYLAEA_LAYERS, PropileosScene } from '@/three/propileos/PropileosScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const Propileos3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new PropileosScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="propileos"
      titleEs="Propileos de la Acrópolis"
      titleEn="Propylaea of the Acropolis"
      subtitle="Mnesicles · 437–432 a.C. · Atenas"
      layers={PROPYLAEA_LAYERS}
      hotspots={PROPYLAEA_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

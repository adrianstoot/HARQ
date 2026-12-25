import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { COSTANZA_HOTSPOTS, COSTANZA_LAYERS, SantaConstanzaScene } from '@/three/santaConstanza/SantaConstanzaScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const SantaConstanza3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new SantaConstanzaScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="santa-constanza"
      titleEs="Santa Constanza"
      titleEn="Santa Costanza"
      subtitle="Arquitectura Paleocristiana · c. 337–351 d.C. · Roma"
      layers={COSTANZA_LAYERS}
      hotspots={COSTANZA_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

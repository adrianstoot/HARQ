import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  AEG_HOTSPOTS,
  AEG_LAYERS,
  FabricaAegScene,
} from '@/three/fabricaAeg/FabricaAegScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const FabricaAeg3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new FabricaAegScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="fabrica-aeg"
      titleEs="Fábrica de Turbinas AEG"
      titleEn="AEG Turbine Factory (Turbinenfabrik)"
      subtitle="Peter Behrens & Karl Bernhard · 1908–1909 · Huttenstraße, Berlín"
      layers={AEG_LAYERS}
      hotspots={AEG_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

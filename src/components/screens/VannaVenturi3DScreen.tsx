import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  VANNA_VENTURI_HOTSPOTS,
  VANNA_VENTURI_LAYERS,
  VannaVenturiScene,
} from '@/three/vannaVenturi/VannaVenturiScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const VannaVenturi3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new VannaVenturiScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="vanna-venturi"
      titleEs="Casa Vanna Venturi"
      titleEn="Vanna Venturi House"
      subtitle="Robert Venturi · 1962–1964 · Chestnut Hill, Filadelfia, EE. UU."
      layers={VANNA_VENTURI_LAYERS}
      hotspots={VANNA_VENTURI_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

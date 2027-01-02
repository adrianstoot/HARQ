import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  VANNELLE_HOTSPOTS,
  VANNELLE_LAYERS,
  FabricaVanNelleScene,
} from '@/three/fabricaVanNelle/FabricaVanNelleScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const FabricaVanNelle3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new FabricaVanNelleScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="fabrica-van-nelle"
      titleEs="Fábrica Van Nelle"
      titleEn="Van Nelle Factory (Van Nellefabriek)"
      subtitle="Brinkman, Van der Vlugt & Mart Stam · 1925–1931 · Róterdam (UNESCO)"
      layers={VANNELLE_LAYERS}
      hotspots={VANNELLE_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

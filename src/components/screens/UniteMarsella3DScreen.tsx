import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  UNITE_HOTSPOTS,
  UNITE_LAYERS,
  UniteMarsellaScene,
} from '@/three/uniteMarsella/UniteMarsellaScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const UniteMarsella3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new UniteMarsellaScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="unite-marsella"
      titleEs="Unité d’Habitation de Marsella"
      titleEn="Unité d’Habitation, Marseille"
      subtitle="Le Corbusier · 1945–1952 · 280 Bd Michelet, Marsella (UNESCO)"
      layers={UNITE_LAYERS}
      hotspots={UNITE_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

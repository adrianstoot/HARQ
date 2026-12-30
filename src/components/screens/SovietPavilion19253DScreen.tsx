import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  SOVIET_1925_HOTSPOTS,
  SOVIET_1925_LAYERS,
  SovietPavilion1925Scene,
} from '@/three/sovietPavilion1925/SovietPavilion1925Scene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const SovietPavilion19253DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new SovietPavilion1925Scene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="pabellon-sovietico-1925"
      titleEs="Pabellón Soviético, París 1925"
      titleEn="USSR Pavilion, Paris 1925"
      subtitle="Konstantin Melnikov · 1925 · Cours-la-Reine, París"
      layers={SOVIET_1925_LAYERS}
      hotspots={SOVIET_1925_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

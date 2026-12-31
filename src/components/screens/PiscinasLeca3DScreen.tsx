import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  PISCINAS_LECA_HOTSPOTS,
  PISCINAS_LECA_LAYERS,
  PiscinasLecaScene,
} from '@/three/piscinasLeca/PiscinasLecaScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const PiscinasLeca3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new PiscinasLecaScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="piscinas-leca"
      titleEs="Piscinas das Marés (Leça da Palmeira)"
      titleEn="Tidal Swimming Pools (Leça da Palmeira)"
      subtitle="Álvaro Siza Vieira · 1961–1966 · Matosinhos (Oporto), Portugal"
      layers={PISCINAS_LECA_LAYERS}
      hotspots={PISCINAS_LECA_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

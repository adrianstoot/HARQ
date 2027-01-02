import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  BAUHAUS_HOTSPOTS,
  BAUHAUS_LAYERS,
  BauhausDessauScene,
} from '@/three/bauhausDessau/BauhausDessauScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const BauhausDessau3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new BauhausDessauScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="bauhaus-dessau"
      titleEs="Sede de la Bauhaus en Dessau"
      titleEn="Bauhaus Building, Dessau"
      subtitle="Walter Gropius · 1925–1926 · Gropiusallee 38, Dessau (UNESCO)"
      layers={BAUHAUS_LAYERS}
      hotspots={BAUHAUS_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  PAVILLON_SUISSE_HOTSPOTS,
  PAVILLON_SUISSE_LAYERS,
  PavillonSuisseScene,
} from '@/three/pavillonSuisse/PavillonSuisseScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const PavillonSuisse3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new PavillonSuisseScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="pabellon-suizo"
      titleEs="Pabellón Suizo (Ciudad Universitaria de París)"
      titleEn="Pavillon Suisse (Cité Universitaire, Paris)"
      subtitle="Le Corbusier · Pierre Jeanneret · 1930–1933 · París, Francia"
      layers={PAVILLON_SUISSE_LAYERS}
      hotspots={PAVILLON_SUISSE_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

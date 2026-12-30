import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  ESPRIT_NOUVEAU_HOTSPOTS,
  ESPRIT_NOUVEAU_LAYERS,
  EspritNouveauScene,
} from '@/three/espritNouveau/EspritNouveauScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const EspritNouveau3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new EspritNouveauScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="esprit-nouveau"
      titleEs="Pabellón de l’Esprit Nouveau"
      titleEn="Pavillon de l’Esprit Nouveau"
      subtitle="Le Corbusier & Pierre Jeanneret · 1925 · Grand Palais, París"
      layers={ESPRIT_NOUVEAU_LAYERS}
      hotspots={ESPRIT_NOUVEAU_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

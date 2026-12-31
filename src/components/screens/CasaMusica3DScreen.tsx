import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  CASA_MUSICA_HOTSPOTS,
  CASA_MUSICA_LAYERS,
  CasaMusicaScene,
} from '@/three/casaMusica/CasaMusicaScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const CasaMusica3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new CasaMusicaScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="casa-da-musica"
      titleEs="Casa da Música de Oporto"
      titleEn="Casa da Música, Porto"
      subtitle="Rem Koolhaas / OMA · Cecil Balmond (Arup) · 1999–2005 · Oporto, Portugal"
      layers={CASA_MUSICA_LAYERS}
      hotspots={CASA_MUSICA_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

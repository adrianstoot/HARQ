import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { CasaSchroderScene, SCHRODER_HOTSPOTS, SCHRODER_LAYERS } from '@/three/casaSchroder/CasaSchroderScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const CasaSchroder3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new CasaSchroderScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="casa-schroder"
      titleEs="Casa Rietveld-Schröder"
      titleEn="Rietveld Schröder House"
      subtitle="Gerrit Rietveld · Truus Schröder · 1924 · Utrecht"
      layers={SCHRODER_LAYERS}
      hotspots={SCHRODER_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  REPUBLIC_PAVILION_HOTSPOTS,
  REPUBLIC_PAVILION_LAYERS,
  RepublicPavilionScene,
} from '@/three/republicPavilion/RepublicPavilionScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const RepublicPavilion3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new RepublicPavilionScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="pabellon-republica"
      titleEs="Pabellón de la República Española (1937)"
      titleEn="Spanish Republic Pavilion (Paris 1937)"
      subtitle="Josep Lluís Sert & Luis Lacasa · 1937 · París / Barcelona"
      layers={REPUBLIC_PAVILION_LAYERS}
      hotspots={REPUBLIC_PAVILION_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

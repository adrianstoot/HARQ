import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { SAINTE_CHAPELLE_HOTSPOTS, SAINTE_CHAPELLE_LAYERS, SainteChapelleScene } from '@/three/sainteChapelle/SainteChapelleScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const SainteChapelle3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new SainteChapelleScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="sainte-chapelle"
      titleEs="Sainte-Chapelle de París"
      titleEn="Sainte-Chapelle, Paris"
      subtitle="Pierre de Montreuil · 1242–1248 · París"
      layers={SAINTE_CHAPELLE_LAYERS}
      hotspots={SAINTE_CHAPELLE_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

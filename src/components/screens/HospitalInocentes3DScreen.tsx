import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { HospitalInocentesScene, INOCENTES_HOTSPOTS, INOCENTES_LAYERS } from '@/three/hospitalInocentes/HospitalInocentesScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const HospitalInocentes3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new HospitalInocentesScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="hospital-inocentes"
      titleEs="Hospital de los Inocentes"
      titleEn="Ospedale degli Innocenti"
      subtitle="Filippo Brunelleschi · 1419–1445 · Florencia"
      layers={INOCENTES_LAYERS}
      hotspots={INOCENTES_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

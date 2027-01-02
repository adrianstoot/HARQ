import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  MERIDA_HOTSPOTS,
  MERIDA_LAYERS,
  MuseoMeridaScene,
} from '@/three/museoMerida/MuseoMeridaScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const MuseoMerida3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new MuseoMeridaScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="museo-merida"
      titleEs="Museo Nacional de Arte Romano"
      titleEn="National Museum of Roman Art"
      subtitle="Rafael Moneo · 1980–1986 · Mérida (Emerita Augusta), España"
      layers={MERIDA_LAYERS}
      hotspots={MERIDA_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

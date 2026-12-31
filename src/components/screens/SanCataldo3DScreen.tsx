import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  SAN_CATALDO_HOTSPOTS,
  SAN_CATALDO_LAYERS,
  SanCataldoScene,
} from '@/three/sanCataldo/SanCataldoScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const SanCataldo3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new SanCataldoScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="san-cataldo"
      titleEs="Cementerio de San Cataldo en Módena"
      titleEn="San Cataldo Cemetery, Modena"
      subtitle="Aldo Rossi · Gianni Braghieri · 1971–1984 · Módena, Italia"
      layers={SAN_CATALDO_LAYERS}
      hotspots={SAN_CATALDO_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

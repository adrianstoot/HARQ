import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { SEZESSION_HOTSPOTS, SEZESSION_LAYERS, SezessionScene } from '@/three/sezession/SezessionScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const Sezession3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new SezessionScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="sezession-viena"
      titleEs="Secesión de Viena"
      titleEn="Vienna Secession"
      subtitle="Joseph Maria Olbrich · 1897–1898 · Viena"
      layers={SEZESSION_LAYERS}
      hotspots={SEZESSION_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

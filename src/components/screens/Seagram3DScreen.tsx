import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import { SEAGRAM_HOTSPOTS, SEAGRAM_LAYERS, SeagramScene } from '@/three/seagram/SeagramScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const Seagram3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new SeagramScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="seagram-building"
      titleEs="Seagram Building (375 Park Ave)"
      titleEn="Seagram Building (375 Park Ave)"
      subtitle="Ludwig Mies van der Rohe & Philip Johnson · 1954–1958 · Nueva York"
      layers={SEAGRAM_LAYERS}
      hotspots={SEAGRAM_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  GOETSCH_WINCKLER_HOTSPOTS,
  GOETSCH_WINCKLER_LAYERS,
  GoetschWincklerScene,
} from '@/three/goetschWinckler/GoetschWincklerScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const GoetschWinckler3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new GoetschWincklerScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="casa-winkler-goetsch"
      titleEs="Casa Goetsch-Winckler (Usoniana)"
      titleEn="Goetsch-Winckler House (Usonian)"
      subtitle="Frank Lloyd Wright · 1939–1940 · Okemos, Míchigan"
      layers={GOETSCH_WINCKLER_LAYERS}
      hotspots={GOETSCH_WINCKLER_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  WEISSENHOF_HOTSPOTS,
  WEISSENHOF_LAYERS,
  WeissenhofMiesScene,
} from '@/three/weissenhofMies/WeissenhofMiesScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const WeissenhofMies3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new WeissenhofMiesScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="weissenhof-mies"
      titleEs="Bloque de Viviendas Weissenhof"
      titleEn="Weissenhof Estate Apartment Block"
      subtitle="Ludwig Mies van der Rohe · 1927 · Stuttgart, Alemania"
      layers={WEISSENHOF_LAYERS}
      hotspots={WEISSENHOF_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

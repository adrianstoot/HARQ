import React, { useCallback } from 'react';
import type { AppSettings, Work3DId } from '@/types/harq';
import { ArchvizStudioShell } from '@/components/screens/ArchvizStudioShell';
import {
  VILLA_KARMA_HOTSPOTS,
  VILLA_KARMA_LAYERS,
  VillaKarmaScene,
} from '@/three/villaKarma/VillaKarmaScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

export const VillaKarma3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => new VillaKarmaScene(container), []);
  return (
    <ArchvizStudioShell
      settings={settings}
      workId="villa-karma"
      titleEs="Villa Karma"
      titleEn="Villa Karma"
      subtitle="Adolf Loos · 1903–1906 · Clarens-Montreux (Lago Lemán), Suiza"
      layers={VILLA_KARMA_LAYERS}
      hotspots={VILLA_KARMA_HOTSPOTS}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

import React, { useCallback } from 'react';
import { ArchvizStudioShell } from './ArchvizStudioShell';
import type { AppSettings, Work3DId } from '@/types/harq';
import { AthenaNikeScene, NIKE_HOTSPOTS } from '@/three/athenaNike/AthenaNikeScene';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

const LAYER_LABELS: Array<{ key: 'bastion' | 'crepidoma' | 'columns' | 'cella' | 'entablature' | 'roof'; es: string; en: string }> = [
  { key: 'bastion', es: 'Bastión y altar', en: 'Bastion & altar' },
  { key: 'crepidoma', es: 'Estilóbato (3 gradas)', en: 'Stylobate' },
  { key: 'columns', es: '8 columnas jónicas', en: '8 Ionic columns' },
  { key: 'cella', es: 'Cella y bronce', en: 'Cella & bronze' },
  { key: 'entablature', es: 'Friso y entablamento', en: 'Frieze & entablature' },
  { key: 'roof', es: 'Frontones y cubierta', en: 'Pediments & roof' },
];

export const AthenaNike3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const createScene = useCallback((container: HTMLElement) => {
    const scene = new AthenaNikeScene(container);
    scene.controls.saveState();
    return Object.assign(scene, {
      resetView: () => scene.controls.reset(),
      focusHotspot(pos: [number, number, number]) {
        scene.controls.target.set(...pos);
        scene.controls.update();
      },
    });
  }, []);

  return (
    <ArchvizStudioShell
      workId="atenea-nike"
      settings={settings}
      titleEs="Templo de Atenea Niké"
      titleEn="Temple of Athena Nike"
      subtitle={settings.lang === 'es'
        ? 'Calícrates · 427–424 a.C. · 8,27 × 5,44 m'
        : 'Callicrates · 427–424 BC · 8.27 × 5.44 m'}
      layers={LAYER_LABELS}
      hotspots={NIKE_HOTSPOTS}
      initialHotspotIndex={1}
      createScene={createScene}
      onBackToCatalog={onBackToCatalog}
    />
  );
};

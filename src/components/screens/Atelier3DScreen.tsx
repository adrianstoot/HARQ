import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppSettings, Work3DId } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { AtelierScene, models, type View } from '@/three/atelier/AtelierScene';
import { layerKeys } from '@/three/atelier/fabric';
import type { Layer } from '@/three/atelier/builder';
import { classicalVisits } from '@/data/classicalVisits';
import { courtsVisits } from '@/data/courtsVisits';
import { europeVisits } from '@/data/europeVisits';
import { modernVisits } from '@/data/modernVisits';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { Studio3DShell, type StudioTimelineItem } from '@/components/ui/Studio3DShell';

interface Atelier3DScreenProps {
  workId: string;
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork: (id: Work3DId) => void;
}

const ALL_VISITS: Record<string, [string, string, string, string][]> = {
  ...classicalVisits,
  ...courtsVisits,
  ...europeVisits,
  ...modernVisits,
};

const LAYER_NAMES: Record<Layer, { es: string; en: string }> = {
  site: { es: 'Emplazamiento y basamento', en: 'Site & podium' },
  structure: { es: 'Estructura portante', en: 'Load-bearing structure' },
  envelope: { es: 'Envolvente y cerramientos', en: 'Envelope & facades' },
  roof: { es: 'Cubierta y bóvedas', en: 'Roof & vaults' },
  ornament: { es: 'Detalles, huecos y ornamento', en: 'Details & ornament' },
};

const DEFAULT_LAYERS: Record<Layer, boolean> = {
  site: true,
  structure: true,
  envelope: true,
  roof: true,
  ornament: true,
};

export const Atelier3DScreen: React.FC<Atelier3DScreenProps> = ({
  workId,
  settings,
  onSwitchWork,
}) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<AtelierScene | null>(null);

  const work = useMemo(() => WORKS.find((w) => w.id === workId) ?? WORKS[0], [workId]);
  const visits = useMemo(() => ALL_VISITS[workId] ?? [], [workId]);

  const [activePreset, setActivePreset] = useState<View>('orbit');
  const [maquetteMode, setMaquetteMode] = useState(false);
  const [layers, setLayers] = useState<Record<Layer, boolean>>(DEFAULT_LAYERS);
  const [exploded, setExploded] = useState(0);
  const [sunHour, setSunHour] = useState(11.5);
  const [cutLevel, setCutLevel] = useState<number>(0.62);
  const [cutEnabled, setCutEnabled] = useState(false);
  const [walking, setWalking] = useState(false);

  useEffect(() => {
    if (!mountRef.current || !models[workId]) return;
    setActivePreset('orbit');
    setMaquetteMode(false);
    setLayers({ ...DEFAULT_LAYERS });
    setExploded(0);
    setSunHour(11.5);
    setCutEnabled(false);
    setCutLevel(0.62);
    setWalking(false);

    const instance = new AtelierScene(mountRef.current, workId, {
      theme: settings.theme,
      quality: settings.graphicsQuality,
    });
    sceneRef.current = instance;

    return () => {
      instance.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workId]);

  useEffect(() => {
    sceneRef.current?.setTheme(settings.theme);
  }, [settings.theme]);

  const handlePreset = (v: string) => {
    const view = v as View;
    if (walking) {
      setWalking(false);
      sceneRef.current?.visit.setWalking(false);
    }
    setActivePreset(view);
    sceneRef.current?.setCameraPreset(view, true);
    ambientAudio.playSubtleClick();
  };

  const toggleLayer = (k: Layer) => {
    setLayers((prev) => {
      const next = !prev[k];
      sceneRef.current?.setLayerVisible(k, next);
      return { ...prev, [k]: next };
    });
    ambientAudio.playSubtleClick();
  };

  const handleResetLayers = () => {
    setLayers({ ...DEFAULT_LAYERS });
    layerKeys.forEach((k) => sceneRef.current?.setLayerVisible(k, true));
    setExploded(0);
    sceneRef.current?.setExploded(0);
    ambientAudio.playSubtleClick();
  };

  const historyItems: StudioTimelineItem[] = useMemo(() => {
    if (visits.length === 0) return [];
    return visits.map(([preset, prompt, esText, enText], idx) => ({
      year: `0${idx + 1}`,
      title: prompt,
      detail: es ? esText : enText,
      actionLabel: ['orbit', 'detail', 'section', 'plan2d', 'elevation'].includes(preset)
        ? es
          ? 'Enfocar vista'
          : 'Focus view'
        : undefined,
      onAction: ['orbit', 'detail', 'section', 'plan2d', 'elevation'].includes(preset)
        ? () => handlePreset(preset)
        : undefined,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visits, es]);

  return (
    <Studio3DShell
      work={work}
      lang={lang}
      dark={dark}
      cameraPresets={[
        { id: 'orbit', label: es ? 'Perspectiva' : 'Perspective' },
        { id: 'detail', label: es ? 'Detalle' : 'Detail' },
        { id: 'section', label: es ? 'Sección' : 'Section' },
        { id: 'plan2d', label: es ? 'Planta' : 'Plan' },
        { id: 'elevation', label: es ? 'Alzado' : 'Elevation' },
      ]}
      activePreset={activePreset}
      onSelectPreset={handlePreset}
      layers={layerKeys.map((k) => ({
        id: k,
        label: t(LAYER_NAMES[k], lang),
        visible: layers[k],
        onToggle: () => toggleLayer(k),
      }))}
      onResetLayers={handleResetLayers}
      exploded={exploded}
      onExplodedChange={(v) => {
        setExploded(v);
        sceneRef.current?.setExploded(v);
      }}
      walking={walking}
      onToggleWalk={() => {
        const next = !walking;
        setWalking(next);
        sceneRef.current?.visit.setWalking(next);
        ambientAudio.playSubtleClick();
      }}
      cutEnabled={cutEnabled}
      onToggleCut={() => {
        const next = !cutEnabled;
        setCutEnabled(next);
        sceneRef.current?.visit.setCut(next ? cutLevel : null);
        ambientAudio.playSubtleClick();
      }}
      cutLevel={cutLevel}
      onCutLevelChange={(v) => {
        setCutLevel(v);
        if (cutEnabled) sceneRef.current?.visit.setCut(v);
      }}
      maquetteMode={maquetteMode}
      onToggleMaquette={() => {
        const next = !maquetteMode;
        setMaquetteMode(next);
        sceneRef.current?.setRenderMode(next ? 'maqueta' : 'material');
        ambientAudio.playSubtleClick();
      }}
      sunHour={sunHour}
      onSunHourChange={(h) => {
        setSunHour(h);
        sceneRef.current?.setSunHour(h);
      }}
      historyItems={historyItems}
      getExportRoot={() => sceneRef.current?.getExportRoot() ?? null}
      onOpenWork3D={(id) => onSwitchWork(id as Work3DId)}
    >
      <div ref={mountRef} className="w-full h-full" />
    </Studio3DShell>
  );
};

import {BuildingPeriods} from './BuildingPeriods'
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AppSettings,
  ThermaeCameraPreset,
  ThermaeLayerKey,
  ThermaeMode,
  Work3DId,
} from '@/types/harq';
import { WORKS } from '@/data/catalog';
import {
  THERMAE_CIRCUIT_STAGES,
  THERMAE_ELEMENT_ORDER,
  THERMAE_ELEMENTS,
  THERMAE_LAYER_LABELS,
  THERMAE_LAYER_ORDER,
  THERMAE_MODE_INFO,
} from '@/data/thermae';
import { ThermaeScene } from '@/three/ThermaeScene';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { Studio3DShell, type StudioDockPanel, type StudioTimelineItem } from '@/components/ui/Studio3DShell';
import { StudioElementInspector } from '@/components/ui/StudioElementInspector';

interface Thermae3DScreenProps {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork: (id: Work3DId) => void;
}

const DEFAULT_LAYERS: Record<ThermaeLayerKey, boolean> = {
  caldariumDome: true,
  groinVaults: true,
  thermalWindows: true,
  brickMasonry: true,
  marbleOrders: true,
  natatioPools: true,
  palaestraeWings: true,
  marbleFloors: true,
  hypocaustPilae: true,
  furnacesTunnels: true,
  thermalFlowOverlay: false,
};

const MODES: ThermaeMode[] = ['intact', 'thermalCutaway', 'ruin'];
const THERMAE_WORK = WORKS.find((w) => w.id === 'termas') ?? WORKS[0];

export const Thermae3DScreen: React.FC<Thermae3DScreenProps> = ({ settings, onSwitchWork }) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<ThermaeScene | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>('frigidariumGroinVaults');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<ThermaeCameraPreset>('orbit');
  const [mode, setMode] = useState<ThermaeMode>('intact');
  const [maquetteMode, setMaquetteMode] = useState(false);
  const [layers, setLayers] = useState<Record<ThermaeLayerKey, boolean>>(DEFAULT_LAYERS);
  const [exploded, setExploded] = useState(0);
  const [sectionOn, setSectionOn] = useState(false);
  const [sunHour, setSunHour] = useState(14.5);
  const [showHotspots, setShowHotspots] = useState(true);
  const [panelTrigger, setPanelTrigger] = useState<{ panel: StudioDockPanel; nonce: number } | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const instance = new ThermaeScene(mountRef.current, {
      theme: settings.theme,
      quality: settings.graphicsQuality,
      onSelect: (id) => {
        setSelectedId(id);
        if (id) {
          setPanelTrigger((prev) => ({ panel: 'construction', nonce: (prev?.nonce ?? 0) + 1 }));
          ambientAudio.playSubtleClick();
        }
      },
      onHover: (id) => setHoveredId(id),
    });
    instance.setGridVisible(false);
    instance.setDimensionsVisible(settings.showDimensions);
    sceneRef.current = instance;

    return () => {
      instance.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.setTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    sceneRef.current?.setDimensionsVisible(settings.showDimensions && showHotspots);
  }, [settings.showDimensions, showHotspots]);

  const toggleLayer = (key: ThermaeLayerKey) => {
    setLayers((prev) => {
      const nextVal = !prev[key];
      sceneRef.current?.setLayerVisible(key, nextVal);
      return { ...prev, [key]: nextVal };
    });
    ambientAudio.playSubtleClick();
  };

  const applyMode = (nextMode: ThermaeMode) => {
    setMode(nextMode);
    sceneRef.current?.setMode(nextMode);
    const isCut = nextMode === 'thermalCutaway';
    setLayers((prev) => ({ ...prev, thermalFlowOverlay: isCut }));
    sceneRef.current?.setLayerVisible('thermalFlowOverlay', isCut);
    ambientAudio.playSubtleClick();
  };

  const handleCameraPreset = (presetId: string) => {
    const preset = presetId as ThermaeCameraPreset;
    setActivePreset(preset);
    sceneRef.current?.setCameraPreset(preset);
    if (preset === 'section') {
      if (mode === 'ruin') applyMode('intact');
      setSectionOn(true);
      sceneRef.current?.setSection(true);
    } else if (sectionOn) {
      setSectionOn(false);
      sceneRef.current?.setSection(false);
    }
    ambientAudio.playSubtleClick();
  };

  const handleResetLayers = () => {
    setMode('intact');
    sceneRef.current?.setMode('intact');
    setLayers({ ...DEFAULT_LAYERS });
    (Object.keys(DEFAULT_LAYERS) as ThermaeLayerKey[]).forEach((k) => {
      sceneRef.current?.setLayerVisible(k, DEFAULT_LAYERS[k]);
    });
    setExploded(0);
    sceneRef.current?.setExploded(0);
    ambientAudio.playSubtleClick();
  };

  const handleSelectElement = (id: string) => {
    setSelectedId(id);
    sceneRef.current?.select(id);
    const detail = THERMAE_ELEMENTS[id];
    if (detail && !layers[detail.layer]) {
      setLayers((prev) => ({ ...prev, [detail.layer]: true }));
      sceneRef.current?.setLayerVisible(detail.layer, true);
    }
    ambientAudio.playSubtleClick();
  };

  const historyItems: StudioTimelineItem[] = useMemo(
    () =>
      THERMAE_CIRCUIT_STAGES.map((st) => ({
        year: `${st.step} · ${st.temp}`,
        title: t(st.room, lang),
        detail: t(st.role, lang),
      })),
    [lang],
  );

  const hoveredElement = hoveredId ? THERMAE_ELEMENTS[hoveredId] : null;

  return (
    <Studio3DShell
      work={THERMAE_WORK}
      lang={lang}
      dark={dark}
      hoveredLabel={hoveredElement ? `${hoveredElement.code} · ${t(hoveredElement.name, lang)}` : null}
      openPanelTrigger={panelTrigger}
      cameraPresets={[
        { id: 'orbit', label: es ? 'Perspectiva' : 'Perspective' },
        { id: 'frigidarium', label: 'Frigidarium' },
        { id: 'caldarium', label: 'Caldarium' },
        { id: 'hypocaust', label: 'Hypocaustum' },
        { id: 'natatio', label: 'Natatio' },
        { id: 'palaestra', label: 'Palaestra' },
        { id: 'section', label: es ? 'Sección' : 'Section' },
        { id: 'plan2d', label: es ? 'Planta' : 'Plan' },
      ]}
      activePreset={activePreset}
      onSelectPreset={handleCameraPreset}
      layers={THERMAE_LAYER_ORDER.map((k) => ({
        id: k,
        label: t(THERMAE_LAYER_LABELS[k].name, lang),
        visible: layers[k],
        onToggle: () => toggleLayer(k),
      }))}
      onResetLayers={handleResetLayers}
      exploded={exploded}
      onExplodedChange={(v) => {
        setExploded(v);
        sceneRef.current?.setExploded(v);
      }}
      showHotspots={showHotspots}
      onToggleHotspots={() => setShowHotspots((s) => !s)}
      walking={activePreset === 'frigidarium'}
      onToggleWalk={() => handleCameraPreset(activePreset === 'frigidarium' ? 'orbit' : 'frigidarium')}
      cutEnabled={sectionOn}
      onToggleCut={() => {
        const next = !sectionOn;
        setSectionOn(next);
        sceneRef.current?.setSection(next);
        ambientAudio.playSubtleClick();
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
      periodSwitch={<BuildingPeriods<ThermaeMode>
        label={es?'Estado histórico':'Historical state'}
        selected={mode} select={applyMode}
        options={[
          {id:'intact',name:es?'Reconstrucción':'Reconstruction'},
          {id:'ruin',name:es?'Ruina':'Ruin'}
        ]}
      />}
      extraLayerControls={
        <div className="hq-s3d-seg-block">
          <span className="hq-s3d-seg-label">{es ? 'Estado de las termas' : 'Baths state'}</span>
          <div className="hq-s3d-seg-row">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                className="hq-s3d-seg-btn"
                data-active={mode === m}
                onClick={() => applyMode(m)}
              >
                {t(THERMAE_MODE_INFO[m].label, lang)}
              </button>
            ))}
          </div>
        </div>
      }
      constructionContent={
        <StudioElementInspector
          elements={THERMAE_ELEMENTS}
          order={THERMAE_ELEMENT_ORDER}
          selectedId={selectedId}
          onSelect={handleSelectElement}
          lang={lang}
        />
      }
      historyItems={historyItems}
      getExportRoot={() => sceneRef.current?.getExportRoot() ?? null}
      onOpenWork3D={(id) => onSwitchWork(id as Work3DId)}
    >
      <div ref={mountRef} className="w-full h-full" />
    </Studio3DShell>
  );
};

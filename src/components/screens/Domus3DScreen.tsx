import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AppSettings,
  DomusCameraPreset,
  DomusLayerKey,
  DomusTypologyMode,
  VitruvianAtriumType,
  Work3DId,
} from '@/types/harq';
import { WORKS } from '@/data/catalog';
import {
  DOMUS_ELEMENT_ORDER,
  DOMUS_ELEMENTS,
  DOMUS_LAYER_LABELS,
  DOMUS_LAYER_ORDER,
  DOMUS_TYPOLOGY_INFO,
  POMPEIAN_STYLES,
  VITRUVIAN_ATRIA_INFO,
} from '@/data/domus';
import { DomusScene } from '@/three/DomusScene';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { Studio3DShell, type StudioDockPanel, type StudioTimelineItem } from '@/components/ui/Studio3DShell';
import { StudioElementInspector } from '@/components/ui/StudioElementInspector';

interface Domus3DScreenProps {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork: (id: Work3DId) => void;
}

const DEFAULT_LAYERS: Record<DomusLayerKey, boolean> = {
  roofTiles: true,
  roofTimber: true,
  upperFloor: false,
  masonryWalls: true,
  frescoFloors: true,
  columnsOrders: true,
  furnitureLife: true,
  waterCistern: true,
  gardenStreet: true,
  analyticAxis: false,
};

const ATRIUM_TYPES: VitruvianAtriumType[] = [
  'tuscanicum',
  'tetrastylum',
  'corinthium',
  'displuviatum',
  'testudinatum',
];

const TYPOLOGY_MODES: DomusTypologyMode[] = ['italic', 'hellenistic', 'upperFloor'];
const DOMUS_WORK = WORKS.find((w) => w.id === 'domus') ?? WORKS[0];

export const Domus3DScreen: React.FC<Domus3DScreenProps> = ({ settings, onSwitchWork }) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<DomusScene | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>('atriumHall');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<DomusCameraPreset>('orbit');
  const [typologyMode, setTypologyMode] = useState<DomusTypologyMode>('hellenistic');
  const [atriumType, setAtriumType] = useState<VitruvianAtriumType>('tuscanicum');
  const [maquetteMode, setMaquetteMode] = useState(false);
  const [layers, setLayers] = useState<Record<DomusLayerKey, boolean>>(DEFAULT_LAYERS);
  const [exploded, setExploded] = useState(0);
  const [sectionOn, setSectionOn] = useState(false);
  const [sunHour, setSunHour] = useState(11.0);
  const [showHotspots, setShowHotspots] = useState(true);
  const [panelTrigger, setPanelTrigger] = useState<{ panel: StudioDockPanel; nonce: number } | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const instance = new DomusScene(mountRef.current, {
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

  const toggleLayer = (key: DomusLayerKey) => {
    setLayers((prev) => {
      const nextVal = !prev[key];
      sceneRef.current?.setLayerVisible(key, nextVal);
      return { ...prev, [key]: nextVal };
    });
    ambientAudio.playSubtleClick();
  };

  const applyTypologyMode = (mode: DomusTypologyMode) => {
    setTypologyMode(mode);
    sceneRef.current?.setTypologyMode(mode);
    setLayers((prev) => ({ ...prev, upperFloor: mode === 'upperFloor' }));
    ambientAudio.playSubtleClick();
  };

  const applyAtriumType = (type: VitruvianAtriumType) => {
    setAtriumType(type);
    sceneRef.current?.setAtriumType(type);
    ambientAudio.playSubtleClick();
  };

  const handleCameraPreset = (presetId: string) => {
    const preset = presetId as DomusCameraPreset;
    setActivePreset(preset);
    sceneRef.current?.setCameraPreset(preset);
    if (preset === 'section') {
      setSectionOn(true);
      sceneRef.current?.setSection(true);
    } else if (preset === 'plan2d') {
      setSectionOn(false);
      sceneRef.current?.setSection(false);
      setLayers((prev) => ({ ...prev, roofTiles: false, roofTimber: false, upperFloor: false, analyticAxis: true }));
      sceneRef.current?.setLayerVisible('roofTiles', false);
      sceneRef.current?.setLayerVisible('roofTimber', false);
      sceneRef.current?.setLayerVisible('upperFloor', false);
      sceneRef.current?.setLayerVisible('analyticAxis', true);
    } else if (sectionOn) {
      setSectionOn(false);
      sceneRef.current?.setSection(false);
    }
    ambientAudio.playSubtleClick();
  };

  const handleResetLayers = () => {
    setTypologyMode('hellenistic');
    sceneRef.current?.setTypologyMode('hellenistic');
    setAtriumType('tuscanicum');
    sceneRef.current?.setAtriumType('tuscanicum');
    setLayers({ ...DEFAULT_LAYERS });
    (Object.keys(DEFAULT_LAYERS) as DomusLayerKey[]).forEach((k) => {
      sceneRef.current?.setLayerVisible(k, DEFAULT_LAYERS[k]);
    });
    setExploded(0);
    sceneRef.current?.setExploded(0);
    ambientAudio.playSubtleClick();
  };

  const handleSelectElement = (id: string) => {
    setSelectedId(id);
    sceneRef.current?.select(id);
    const detail = DOMUS_ELEMENTS[id];
    if (detail && !layers[detail.layer]) {
      setLayers((prev) => ({ ...prev, [detail.layer]: true }));
      sceneRef.current?.setLayerVisible(detail.layer, true);
    }
    ambientAudio.playSubtleClick();
  };

  const historyItems: StudioTimelineItem[] = useMemo(
    () =>
      POMPEIAN_STYLES.map((st) => ({
        year: st.years,
        title: `${es ? 'Estilo' : 'Style'} ${st.num} · ${t(st.name, lang)}`,
        detail: t(st.detail, lang),
      })),
    [es, lang],
  );

  const hoveredElement = hoveredId ? DOMUS_ELEMENTS[hoveredId] : null;

  return (
    <Studio3DShell
      work={DOMUS_WORK}
      lang={lang}
      dark={dark}
      hoveredLabel={hoveredElement ? `${hoveredElement.code} · ${t(hoveredElement.name, lang)}` : null}
      openPanelTrigger={panelTrigger}
      cameraPresets={[
        { id: 'orbit', label: es ? 'Perspectiva' : 'Perspective' },
        { id: 'axialVista', label: es ? 'Eje axial' : 'Axial vista' },
        { id: 'atriumDetail', label: es ? 'Atrio e impluvium' : 'Atrium & impluvium' },
        { id: 'peristyleGarden', label: es ? 'Peristilo' : 'Peristyle' },
        { id: 'triclinium', label: 'Triclinium' },
        { id: 'section', label: es ? 'Sección' : 'Section' },
        { id: 'plan2d', label: es ? 'Planta' : 'Plan' },
        { id: 'elevation', label: es ? 'Alzado' : 'Elevation' },
      ]}
      activePreset={activePreset}
      onSelectPreset={handleCameraPreset}
      layers={DOMUS_LAYER_ORDER.map((k) => ({
        id: k,
        label: t(DOMUS_LAYER_LABELS[k].name, lang),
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
      walking={activePreset === 'axialVista'}
      onToggleWalk={() => handleCameraPreset(activePreset === 'axialVista' ? 'orbit' : 'axialVista')}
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
      extraLayerControls={
        <>
          <div className="hq-s3d-seg-block">
            <span className="hq-s3d-seg-label">{es ? 'Evolución tipológica' : 'Typology evolution'}</span>
            <div className="hq-s3d-seg-row">
              {TYPOLOGY_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  className="hq-s3d-seg-btn"
                  data-active={typologyMode === m}
                  onClick={() => applyTypologyMode(m)}
                >
                  {t(DOMUS_TYPOLOGY_INFO[m].label, lang)}
                </button>
              ))}
            </div>
          </div>
          <div className="hq-s3d-seg-block">
            <span className="hq-s3d-seg-label">{es ? '5 atrios de Vitruvio' : 'Vitruvius 5 atria'}</span>
            <div className="hq-s3d-seg-row">
              {ATRIUM_TYPES.map((a) => (
                <button
                  key={a}
                  type="button"
                  className="hq-s3d-seg-btn"
                  data-active={atriumType === a}
                  onClick={() => applyAtriumType(a)}
                >
                  {t(VITRUVIAN_ATRIA_INFO[a].label, lang)}
                </button>
              ))}
            </div>
          </div>
        </>
      }
      constructionContent={
        <StudioElementInspector
          elements={DOMUS_ELEMENTS}
          order={DOMUS_ELEMENT_ORDER}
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

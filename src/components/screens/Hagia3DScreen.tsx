import {BuildingPeriods} from './BuildingPeriods'
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AppSettings,
  HagiaCameraPreset,
  HagiaLayerKey,
  HagiaMode,
  Work3DId,
} from '@/types/harq';
import { WORKS } from '@/data/catalog';
import {
  HAGIA_ELEMENT_ORDER,
  HAGIA_ELEMENTS,
  HAGIA_LAYER_LABELS,
  HAGIA_LAYER_ORDER,
  HAGIA_MODE_INFO,
  PANTHEON_VS_HAGIA_MATRIX,
} from '@/data/hagiaSophia';
import { HagiaScene } from '@/three/HagiaScene';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { Studio3DShell, type StudioDockPanel, type StudioTimelineItem } from '@/components/ui/Studio3DShell';
import { StudioElementInspector } from '@/components/ui/StudioElementInspector';

interface Hagia3DScreenProps {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork: (id: Work3DId) => void;
}

const DEFAULT_LAYERS: Record<HagiaLayerKey, boolean> = {
  mainDome40: true,
  pendentivesArches: true,
  halfDomesExedrae: true,
  mainPiersButtresses: true,
  tympanaCurtainWalls: true,
  colonnadesGalleries: true,
  aislesNarthex: true,
  marbleFloorsRevetment: true,
  leadRoofsShell: true,
  ottomanMinarets: false,
  thrustOverlay: false,
};

const MODES: HagiaMode[] = ['byzantine562', 'structuralCutaway', 'istanbul'];
const HAGIA_WORK = WORKS.find((w) => w.id === 'santa-sofia') ?? WORKS[0];

export const Hagia3DScreen: React.FC<Hagia3DScreenProps> = ({ settings, onSwitchWork }) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HagiaScene | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>('floatingRibbedDome');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<HagiaCameraPreset>('orbit');
  const [mode, setMode] = useState<HagiaMode>('byzantine562');
  const [maquetteMode, setMaquetteMode] = useState(false);
  const [layers, setLayers] = useState<Record<HagiaLayerKey, boolean>>(DEFAULT_LAYERS);
  const [exploded, setExploded] = useState(0);
  const [sectionOn, setSectionOn] = useState(false);
  const [sunHour, setSunHour] = useState(14.5);
  const [showHotspots, setShowHotspots] = useState(true);
  const [panelTrigger, setPanelTrigger] = useState<{ panel: StudioDockPanel; nonce: number } | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const instance = new HagiaScene(mountRef.current, {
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

  const toggleLayer = (key: HagiaLayerKey) => {
    setLayers((prev) => {
      const nextVal = !prev[key];
      sceneRef.current?.setLayerVisible(key, nextVal);
      return { ...prev, [key]: nextVal };
    });
    ambientAudio.playSubtleClick();
  };

  const applyMode = (nextMode: HagiaMode) => {
    setMode(nextMode);
    sceneRef.current?.setMode(nextMode);
    setLayers((prev) => ({
      ...prev,
      ottomanMinarets: nextMode === 'istanbul',
      thrustOverlay: nextMode === 'structuralCutaway',
    }));
    ambientAudio.playSubtleClick();
  };

  const handleCameraPreset = (presetId: string) => {
    const preset = presetId as HagiaCameraPreset;
    setActivePreset(preset);
    sceneRef.current?.setCameraPreset(preset);
    if (preset === 'section') {
      setSectionOn(true);
      sceneRef.current?.setSection(true);
    } else if (sectionOn) {
      setSectionOn(false);
      sceneRef.current?.setSection(false);
    }
    ambientAudio.playSubtleClick();
  };

  const handleResetLayers = () => {
    setMode('byzantine562');
    sceneRef.current?.setMode('byzantine562');
    setLayers({ ...DEFAULT_LAYERS });
    (Object.keys(DEFAULT_LAYERS) as HagiaLayerKey[]).forEach((k) => {
      sceneRef.current?.setLayerVisible(k, DEFAULT_LAYERS[k]);
    });
    setExploded(0);
    sceneRef.current?.setExploded(0);
    ambientAudio.playSubtleClick();
  };

  const handleSelectElement = (id: string) => {
    setSelectedId(id);
    sceneRef.current?.select(id);
    const detail = HAGIA_ELEMENTS[id];
    if (detail && !layers[detail.layer]) {
      setLayers((prev) => ({ ...prev, [detail.layer]: true }));
      sceneRef.current?.setLayerVisible(detail.layer, true);
    }
    ambientAudio.playSubtleClick();
  };

  const historyItems: StudioTimelineItem[] = useMemo(
    () => [
      {
        year: '532–537',
        title: es ? 'Basílica de Justiniano I' : 'Justinian I basilica',
        detail: es
          ? 'Antemio de Tralles e Isidoro de Mileto levantan en solo cinco años la gran cúpula sobre pechinas esféricas y cuatro pilares maestros.'
          : 'Anthemius of Tralles and Isidore of Miletus erect the monumental dome on spherical pendentives and four piers in just five years.',
        actionLabel: es ? 'Ver pechinas' : 'View pendentives',
        onAction: () => handleCameraPreset('pendentiveClose'),
      },
      {
        year: '558–562',
        title: es ? 'Cúpula elevada de 40 nervios' : 'Rebuilt 40-ribbed dome',
        detail: es
          ? 'Isidoro el Joven aumenta la flecha en 6,2 m y corona la base con 40 ventanas contiguas, logrando el célebre efecto de cúpula suspendida de luz.'
          : 'Isidore the Younger raises the crown by 6.2 m and pierces the base with 40 windows, creating the iconic floating halo of light.',
        actionLabel: es ? 'Mirar a la cúpula' : 'Look up at dome',
        onAction: () => handleCameraPreset('domeUp'),
      },
      {
        year: '1453–1574',
        title: es ? 'Transformación otomana y Sinan' : 'Ottoman era & Mimar Sinan',
        detail: es
          ? 'Se incorporan los cuatro minaretes y grandes contrafuertes exteriores de Sinan, inspirando la arquitectura otomana clásica.'
          : 'Four minarets and massive exterior buttresses by Mimar Sinan are added, shaping classical Ottoman mosque architecture.',
        actionLabel: es ? 'Estado Estambul' : 'Istanbul state',
        onAction: () => applyMode('istanbul'),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [es],
  );

  const hoveredElement = hoveredId ? HAGIA_ELEMENTS[hoveredId] : null;

  return (
    <Studio3DShell
      work={HAGIA_WORK}
      lang={lang}
      dark={dark}
      hoveredLabel={hoveredElement ? `${hoveredElement.code} · ${t(hoveredElement.name, lang)}` : null}
      openPanelTrigger={panelTrigger}
      cameraPresets={[
        { id: 'orbit', label: es ? 'Perspectiva' : 'Perspective' },
        { id: 'domeUp', label: es ? 'Cúpula 40 ventanas' : '40-window dome' },
        { id: 'naveAxis', label: es ? 'Eje basilical' : 'Nave axis' },
        { id: 'pendentiveClose', label: es ? 'Pechinas' : 'Pendentives' },
        { id: 'galleryColonnade', label: es ? 'Tribunas' : 'Galleries' },
        { id: 'section', label: es ? 'Sección' : 'Section' },
        { id: 'plan2d', label: es ? 'Planta' : 'Plan' },
      ]}
      activePreset={activePreset}
      onSelectPreset={handleCameraPreset}
      layers={HAGIA_LAYER_ORDER.map((k) => ({
        id: k,
        label: t(HAGIA_LAYER_LABELS[k].name, lang),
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
      walking={activePreset === 'naveAxis'}
      onToggleWalk={() => handleCameraPreset(activePreset === 'naveAxis' ? 'orbit' : 'naveAxis')}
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
      periodSwitch={<BuildingPeriods<HagiaMode>
        label={es?'Estado histórico':'Historical state'}
        selected={mode} select={applyMode}
        options={[
          {id:'byzantine562',name:es?'Bizantina · 562':'Byzantine · 562'},
          {id:'istanbul',name:es?'Estambul':'Istanbul'}
        ]}
      />}
      extraLayerControls={
        <div className="hq-s3d-seg-block">
          <span className="hq-s3d-seg-label">{es ? 'Época y análisis' : 'Era & analysis'}</span>
          <div className="hq-s3d-seg-row">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                className="hq-s3d-seg-btn"
                data-active={mode === m}
                onClick={() => applyMode(m)}
              >
                {t(HAGIA_MODE_INFO[m].label, lang)}
              </button>
            ))}
          </div>
        </div>
      }
      constructionContent={
        <StudioElementInspector
          elements={HAGIA_ELEMENTS}
          order={HAGIA_ELEMENT_ORDER}
          selectedId={selectedId}
          onSelect={handleSelectElement}
          lang={lang}
          extra={
            <>
              <h3>{es ? 'Panteón vs. Santa Sofía' : 'Pantheon vs. Hagia Sophia'}</h3>
              {PANTHEON_VS_HAGIA_MATRIX.map((row, i) => (
                <div key={i} className="hq-s3d-mini-row">
                  <strong>{t(row.criterion, lang)}</strong>
                  <p>
                    <em>{es ? 'Panteón:' : 'Pantheon:'}</em> {t(row.pantheon, lang)}
                    <br />
                    <em>{es ? 'Santa Sofía:' : 'Hagia Sophia:'}</em> {t(row.hagia, lang)}
                  </p>
                </div>
              ))}
            </>
          }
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

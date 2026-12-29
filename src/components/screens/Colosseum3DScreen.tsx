import {BuildingPeriods} from './BuildingPeriods'
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AppSettings,
  ColosseumCameraPreset,
  ColosseumLayerKey,
  ColosseumStateMode,
  Work3DId,
} from '@/types/harq';
import { WORKS } from '@/data/catalog';
import {
  COLOSSEUM_ELEMENT_ORDER,
  COLOSSEUM_ELEMENTS,
  COLOSSEUM_LAYER_LABELS,
  COLOSSEUM_LAYER_ORDER,
  COLOSSEUM_MATERIAL_ZONES,
} from '@/data/colosseum';
import { ColosseumScene } from '@/three/ColosseumScene';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { Studio3DShell, type StudioDockPanel, type StudioTimelineItem } from '@/components/ui/Studio3DShell';
import { StudioElementInspector } from '@/components/ui/StudioElementInspector';

interface Colosseum3DScreenProps {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork: (id: Work3DId) => void;
}

const DEFAULT_LAYERS: Record<ColosseumLayerKey, boolean> = {
  velarium: true,
  atticWall: true,
  facadeOrders: true,
  porticusColonnade: true,
  caveaSeating: true,
  radialVaults: true,
  arenaFloor: true,
  hypogeum: true,
  foundation: false,
  buttresses: false,
  analyticOval: false,
};

const COLOSSEUM_WORK = WORKS.find((w) => w.id === 'coliseo') ?? WORKS[0];

export const Colosseum3DScreen: React.FC<Colosseum3DScreenProps> = ({ settings, onSwitchWork }) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<ColosseumScene | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>('tuscanOrder');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<ColosseumCameraPreset>('orbit');
  const [stateMode, setStateMode] = useState<ColosseumStateMode>('cutaway');
  const [maquetteMode, setMaquetteMode] = useState(false);
  const [layers, setLayers] = useState<Record<ColosseumLayerKey, boolean>>(DEFAULT_LAYERS);
  const [exploded, setExploded] = useState(0);
  const [sectionOn, setSectionOn] = useState(false);
  const [sunHour, setSunHour] = useState(10.5);
  const [showHotspots, setShowHotspots] = useState(true);
  const [panelTrigger, setPanelTrigger] = useState<{ panel: StudioDockPanel; nonce: number } | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const instance = new ColosseumScene(mountRef.current, {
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

  const toggleLayer = (key: ColosseumLayerKey) => {
    setLayers((prev) => {
      const nextVal = !prev[key];
      sceneRef.current?.setLayerVisible(key, nextVal);
      return { ...prev, [key]: nextVal };
    });
    ambientAudio.playSubtleClick();
  };

  const applyStateMode = (mode: ColosseumStateMode) => {
    setStateMode(mode);
    sceneRef.current?.setStateMode(mode);
    setLayers((prev) => ({ ...prev, buttresses: mode === 'ruin' }));
    ambientAudio.playSubtleClick();
  };

  const handleCameraPreset = (presetId: string) => {
    const preset = presetId as ColosseumCameraPreset;
    setActivePreset(preset);
    sceneRef.current?.setCameraPreset(preset);
    if (preset === 'section') {
      setSectionOn(true);
      sceneRef.current?.setSection(true);
    } else if (preset === 'plan2d') {
      setSectionOn(false);
      sceneRef.current?.setSection(false);
      sceneRef.current?.setExtrusion(0.03);
      setLayers((prev) => ({ ...prev, analyticOval: true, velarium: false }));
      sceneRef.current?.setLayerVisible('analyticOval', true);
      sceneRef.current?.setLayerVisible('velarium', false);
    } else {
      setSectionOn(false);
      sceneRef.current?.setSection(false);
      sceneRef.current?.setExtrusion(1);
      if (preset === 'cutaway') applyStateMode('cutaway');
      if (preset === 'hypogeum') {
        setLayers((prev) => ({ ...prev, arenaFloor: false, hypogeum: true }));
        sceneRef.current?.setLayerVisible('arenaFloor', false);
        sceneRef.current?.setLayerVisible('hypogeum', true);
      }
    }
    ambientAudio.playSubtleClick();
  };

  const handleResetLayers = () => {
    setStateMode('cutaway');
    sceneRef.current?.setStateMode('cutaway');
    setLayers({ ...DEFAULT_LAYERS });
    (Object.keys(DEFAULT_LAYERS) as ColosseumLayerKey[]).forEach((k) => {
      sceneRef.current?.setLayerVisible(k, DEFAULT_LAYERS[k]);
    });
    setExploded(0);
    sceneRef.current?.setExploded(0);
    sceneRef.current?.setExtrusion(1);
    ambientAudio.playSubtleClick();
  };

  const handleSelectElement = (id: string) => {
    setSelectedId(id);
    sceneRef.current?.select(id);
    const detail = COLOSSEUM_ELEMENTS[id];
    if (detail && !layers[detail.layer]) {
      setLayers((prev) => ({ ...prev, [detail.layer]: true }));
      sceneRef.current?.setLayerVisible(detail.layer, true);
    }
    ambientAudio.playSubtleClick();
  };

  const historyItems: StudioTimelineItem[] = useMemo(
    () => [
      {
        year: '72 d.C.',
        title: es ? 'Inicio bajo Vespasiano' : 'Begun under Vespasian',
        detail: es
          ? 'Sobre la laguna desecada de la Domus Aurea se excava una cimentación anular continua de hormigón de 12 metros de espesor.'
          : 'A continuous 12 m thick concrete ring foundation is poured on the drained lake of Nero’s Domus Aurea.',
      },
      {
        year: '80 d.C.',
        title: es ? 'Inauguración por Tito' : 'Inauguration by Titus',
        detail: es
          ? 'Los 80 pórticos radiales con superposición de órdenes (toscano, jónico y corintio) permitían evacuar a más de 50 000 espectadores en minutos.'
          : '80 radial arches with superimposed Tuscan, Ionic, and Corinthian orders evacuated over 50,000 spectators in minutes.',
        actionLabel: es ? 'Ver órdenes' : 'View orders',
        onAction: () => handleCameraPreset('ordersDetail'),
      },
      {
        year: '81–96 d.C.',
        title: es ? 'Hipogeo de Domiciano' : 'Domitian’s hypogeum',
        detail: es
          ? 'Se construyen los 15 corredores subterráneos, montacargas y trampillas bajo el tablado de madera de la arena.'
          : '15 subterranean corridors, counterweighted lifts, and trapdoors are added beneath the timber arena deck.',
        actionLabel: es ? 'Ver hipogeo' : 'View hypogeum',
        onAction: () => handleCameraPreset('hypogeum'),
      },
      {
        year: '1807–1826',
        title: es ? 'Espolones Stern y Valadier' : 'Stern & Valadier buttresses',
        detail: es
          ? 'Dos contrafuertes de ladrillo consolidan los extremos fracturados del anillo exterior tras siglos de seísmos y expolio.'
          : 'Brick buttresses stabilize the fractured ends of the outer ring after centuries of earthquakes and quarrying.',
        actionLabel: es ? 'Estado actual' : 'Ruin state',
        onAction: () => applyStateMode('ruin'),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [es],
  );

  const hoveredElement = hoveredId ? COLOSSEUM_ELEMENTS[hoveredId] : null;

  return (
    <Studio3DShell
      work={COLOSSEUM_WORK}
      lang={lang}
      dark={dark}
      hoveredLabel={hoveredElement ? `${hoveredElement.code} · ${t(hoveredElement.name, lang)}` : null}
      openPanelTrigger={panelTrigger}
      cameraPresets={[
        { id: 'orbit', label: es ? 'Perspectiva' : 'Perspective' },
        { id: 'ordersDetail', label: es ? '3 Órdenes' : '3 Orders' },
        { id: 'interiorBowl', label: es ? 'Cavea interior' : 'Interior bowl' },
        { id: 'hypogeum', label: es ? 'Hipogeo' : 'Hypogeum' },
        { id: 'cutaway', label: es ? 'Corte axial' : 'Cutaway' },
        { id: 'section', label: es ? 'Sección' : 'Section' },
        { id: 'plan2d', label: es ? 'Planta' : 'Plan' },
        { id: 'elevation', label: es ? 'Alzado' : 'Elevation' },
      ]}
      activePreset={activePreset}
      onSelectPreset={handleCameraPreset}
      layers={COLOSSEUM_LAYER_ORDER.map((k) => ({
        id: k,
        label: t(COLOSSEUM_LAYER_LABELS[k].name, lang),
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
      walking={activePreset === 'interiorBowl'}
      onToggleWalk={() => handleCameraPreset(activePreset === 'interiorBowl' ? 'orbit' : 'interiorBowl')}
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
      periodSwitch={<BuildingPeriods<ColosseumStateMode>
        label={es?'Estado histórico':'Historical state'}
        selected={stateMode} select={applyStateMode}
        options={[
          {id:'reconstructed',name:es?'Reconstrucción':'Reconstruction'},
          {id:'ruin',name:es?'Ruina':'Ruin'}
        ]}
      />}
      extraLayerControls={
        <div className="hq-s3d-seg-block">
          <span className="hq-s3d-seg-label">{es ? 'Estado del anfiteatro' : 'Amphitheatre state'}</span>
          <div className="hq-s3d-seg-row">
            {(
              [
                ['reconstructed', es ? 'Íntegro' : 'Intact'],
                ['cutaway', es ? 'Sección' : 'Cutaway'],
                ['ruin', es ? 'Ruina' : 'Ruin'],
              ] as [ColosseumStateMode, string][]
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                className="hq-s3d-seg-btn"
                data-active={stateMode === m}
                onClick={() => applyStateMode(m)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      }
      constructionContent={
        <StudioElementInspector
          elements={COLOSSEUM_ELEMENTS}
          order={COLOSSEUM_ELEMENT_ORDER}
          selectedId={selectedId}
          onSelect={handleSelectElement}
          lang={lang}
          extra={
            <>
              <h3>{es ? 'Gradación estructural de materiales' : 'Structural material grading'}</h3>
              {COLOSSEUM_MATERIAL_ZONES.map((z) => (
                <div key={z.zone} className="hq-s3d-mini-row">
                  <strong>
                    {z.zone} · {z.elevation}
                  </strong>
                  <p>
                    {t(z.material, lang)} — {t(z.role, lang)}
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

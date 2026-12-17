import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AppSettings,
  TheatreCameraPreset,
  TheatreLayerKey,
  TheatreMode,
  Work3DId,
} from '@/types/harq';
import { WORKS } from '@/data/catalog';
import {
  ROMAN_VS_GREEK_MATRIX,
  THEATRE_ELEMENT_ORDER,
  THEATRE_ELEMENTS,
  THEATRE_LAYER_LABELS,
  THEATRE_LAYER_ORDER,
  THEATRE_MODE_INFO,
} from '@/data/theatre';
import { TheatreScene } from '@/three/TheatreScene';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { Studio3DShell, type StudioDockPanel, type StudioTimelineItem } from '@/components/ui/Studio3DShell';
import { StudioElementInspector } from '@/components/ui/StudioElementInspector';

interface Theatre3DScreenProps {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork: (id: Work3DId) => void;
}

const DEFAULT_LAYERS: Record<TheatreLayerKey, boolean> = {
  stageRoof: true,
  scaenaeFrons: true,
  pulpitumStage: true,
  porticusSumma: true,
  caveaSeating: true,
  outerFacade: true,
  radialVaults: true,
  orchestraFloor: true,
  postScaenam: true,
  hillsideTerrain: false,
  analyticVitruvius: false,
};

const MODES: TheatreMode[] = ['romanIntact', 'romanCutaway', 'greekComparison'];
const THEATRE_WORK = WORKS.find((w) => w.id === 'teatro') ?? WORKS[0];

export const Theatre3DScreen: React.FC<Theatre3DScreenProps> = ({ settings, onSwitchWork }) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<TheatreScene | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>('scaenaeFrons');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<TheatreCameraPreset>('orbit');
  const [mode, setMode] = useState<TheatreMode>('romanIntact');
  const [maquetteMode, setMaquetteMode] = useState(false);
  const [layers, setLayers] = useState<Record<TheatreLayerKey, boolean>>(DEFAULT_LAYERS);
  const [exploded, setExploded] = useState(0);
  const [sectionOn, setSectionOn] = useState(false);
  const [sunHour, setSunHour] = useState(14.0);
  const [showHotspots, setShowHotspots] = useState(true);
  const [panelTrigger, setPanelTrigger] = useState<{ panel: StudioDockPanel; nonce: number } | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const instance = new TheatreScene(mountRef.current, {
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

  const toggleLayer = (key: TheatreLayerKey) => {
    setLayers((prev) => {
      const nextVal = !prev[key];
      sceneRef.current?.setLayerVisible(key, nextVal);
      return { ...prev, [key]: nextVal };
    });
    ambientAudio.playSubtleClick();
  };

  const applyMode = (nextMode: TheatreMode) => {
    setMode(nextMode);
    sceneRef.current?.setMode(nextMode);
    setLayers((prev) => ({ ...prev, hillsideTerrain: nextMode === 'greekComparison' }));
    ambientAudio.playSubtleClick();
  };

  const handleCameraPreset = (presetId: string) => {
    const preset = presetId as TheatreCameraPreset;
    setActivePreset(preset);
    sceneRef.current?.setCameraPreset(preset);
    if (preset === 'section') {
      setSectionOn(true);
      sceneRef.current?.setSection(true);
    } else if (preset === 'plan2d') {
      setSectionOn(false);
      sceneRef.current?.setSection(false);
      setLayers((prev) => ({ ...prev, stageRoof: false, analyticVitruvius: true }));
      sceneRef.current?.setLayerVisible('stageRoof', false);
      sceneRef.current?.setLayerVisible('analyticVitruvius', true);
    } else if (sectionOn) {
      setSectionOn(false);
      sceneRef.current?.setSection(false);
    }
    ambientAudio.playSubtleClick();
  };

  const handleResetLayers = () => {
    setMode('romanIntact');
    sceneRef.current?.setMode('romanIntact');
    setLayers({ ...DEFAULT_LAYERS });
    (Object.keys(DEFAULT_LAYERS) as TheatreLayerKey[]).forEach((k) => {
      sceneRef.current?.setLayerVisible(k, DEFAULT_LAYERS[k]);
    });
    setExploded(0);
    sceneRef.current?.setExploded(0);
    ambientAudio.playSubtleClick();
  };

  const handleSelectElement = (id: string) => {
    setSelectedId(id);
    sceneRef.current?.select(id);
    const detail = THEATRE_ELEMENTS[id];
    if (detail && !layers[detail.layer]) {
      setLayers((prev) => ({ ...prev, [detail.layer]: true }));
      sceneRef.current?.setLayerVisible(detail.layer, true);
    }
    ambientAudio.playSubtleClick();
  };

  const historyItems: StudioTimelineItem[] = useMemo(
    () => [
      {
        year: 's. IV a.C.',
        title: es ? 'Modelo griego en ladera (Epidauro)' : 'Greek hillside model (Epidaurus)',
        detail: es
          ? 'Koilon en herradura (~210°) apoyado sobre colina natural, orchestra circular y paisaje abierto tras la skené.'
          : 'Horseshoe koilon (~210°) carved into a natural slope, circular orchestra, and open landscape behind the skene.',
        actionLabel: es ? 'Comparar con griego' : 'Compare Greek',
        onAction: () => applyMode('greekComparison'),
      },
      {
        year: '16–15 a.C.',
        title: es ? 'Teatro de Mérida y Marcelo' : 'Merida & Marcellus canon',
        detail: es
          ? 'Roma independiza el teatro del terreno mediante bóvedas radiales de hormigón y cierra el volumen semicircular (180°) con una scaenae frons monumental.'
          : 'Rome frees the theatre from hillsides with radial concrete vaults and closes the 180° semicircle with a monumental scaenae frons.',
        actionLabel: es ? 'Ver scaenae frons' : 'View scaenae frons',
        onAction: () => handleCameraPreset('scaenaDetail'),
      },
      {
        year: 'Libro V',
        title: es ? 'Trazado armónico de Vitruvio' : 'Vitruvius harmonic geometry',
        detail: es
          ? 'Cuatro triángulos equiláteros inscritos en la orchestra fijan las escaleras (scalaria), las puertas escénicas y las proporciones acústicas.'
          : 'Four equilateral triangles inscribed in the orchestra establish the staircases, stage doors, and acoustic proportions.',
        actionLabel: es ? 'Planta Vitruvio' : 'Vitruvius plan',
        onAction: () => handleCameraPreset('plan2d'),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [es],
  );

  const hoveredElement = hoveredId ? THEATRE_ELEMENTS[hoveredId] : null;

  return (
    <Studio3DShell
      work={THEATRE_WORK}
      lang={lang}
      dark={dark}
      hoveredLabel={hoveredElement ? `${hoveredElement.code} · ${t(hoveredElement.name, lang)}` : null}
      openPanelTrigger={panelTrigger}
      cameraPresets={[
        { id: 'orbit', label: es ? 'Perspectiva' : 'Perspective' },
        { id: 'scaenaDetail', label: 'Scaenae Frons' },
        { id: 'caveaView', label: es ? 'Cavea y orchestra' : 'Cavea & orchestra' },
        { id: 'exteriorFacade', label: es ? 'Fachada exterior' : 'Outer facade' },
        { id: 'postScaenam', label: 'Post Scaenam' },
        { id: 'section', label: es ? 'Sección' : 'Section' },
        { id: 'plan2d', label: es ? 'Planta' : 'Plan' },
        { id: 'elevation', label: es ? 'Alzado' : 'Elevation' },
      ]}
      activePreset={activePreset}
      onSelectPreset={handleCameraPreset}
      layers={THEATRE_LAYER_ORDER.map((k) => ({
        id: k,
        label: t(THEATRE_LAYER_LABELS[k].name, lang),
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
      walking={activePreset === 'caveaView'}
      onToggleWalk={() => handleCameraPreset(activePreset === 'caveaView' ? 'orbit' : 'caveaView')}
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
        <div className="hq-s3d-seg-block">
          <span className="hq-s3d-seg-label">{es ? 'Tipología comparada' : 'Comparative mode'}</span>
          <div className="hq-s3d-seg-row">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                className="hq-s3d-seg-btn"
                data-active={mode === m}
                onClick={() => applyMode(m)}
              >
                {t(THEATRE_MODE_INFO[m].label, lang)}
              </button>
            ))}
          </div>
        </div>
      }
      constructionContent={
        <StudioElementInspector
          elements={THEATRE_ELEMENTS}
          order={THEATRE_ELEMENT_ORDER}
          selectedId={selectedId}
          onSelect={handleSelectElement}
          lang={lang}
          extra={
            <>
              <h3>{es ? 'Teatro griego vs. romano' : 'Greek vs. Roman theatre'}</h3>
              {ROMAN_VS_GREEK_MATRIX.map((row, i) => (
                <div key={i} className="hq-s3d-mini-row">
                  <strong>{t(row.aspect, lang)}</strong>
                  <p>
                    <em>{es ? 'Griego:' : 'Greek:'}</em> {t(row.greek, lang)}
                    <br />
                    <em>{es ? 'Romano:' : 'Roman:'}</em> {t(row.roman, lang)}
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

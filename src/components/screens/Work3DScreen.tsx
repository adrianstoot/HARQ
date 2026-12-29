import {BuildingPeriods} from './BuildingPeriods'
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AppSettings,
  AtticEraMode,
  PantheonCameraPreset,
  PantheonLayerKey,
  Work3DId,
} from '@/types/harq';
import { WORKS } from '@/data/catalog';
import {
  CONCRETE_STRATA,
  LAYER_LABELS,
  LAYER_ORDER,
  PANTHEON_ELEMENT_ORDER,
  PANTHEON_ELEMENTS,
} from '@/data/pantheon';
import { PantheonScene } from '@/three/PantheonScene';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { Studio3DShell, type StudioDockPanel, type StudioTimelineItem } from '@/components/ui/Studio3DShell';
import { StudioElementInspector } from '@/components/ui/StudioElementInspector';

interface Work3DScreenProps {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork: (id: Work3DId) => void;
}

const DEFAULT_LAYERS: Record<PantheonLayerKey, boolean> = {
  roofTiles: true,
  roofBattens: true,
  roofTrusses: true,
  porticoOrder: true,
  drumWalls: true,
  interiorOrder: true,
  relievingArches: true,
  domeShell: true,
  domeCoffers: true,
  floorPlan: true,
  analyticSphere: false,
};

const PANTHEON_WORK = WORKS.find((w) => w.id === 'panteon') ?? WORKS[0];

export const Work3DScreen: React.FC<Work3DScreenProps> = ({ settings, onSwitchWork }) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<PantheonScene | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>('pediment');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<PantheonCameraPreset>('orbit');
  const [maquetteMode, setMaquetteMode] = useState(false);
  const [atticMode, setAtticMode] = useState<AtticEraMode>('baroque18');
  const [layers, setLayers] = useState<Record<PantheonLayerKey, boolean>>(DEFAULT_LAYERS);
  const [exploded, setExploded] = useState(0);
  const [sectionOn, setSectionOn] = useState(false);
  const [sunHour, setSunHour] = useState(11.75);
  const [showHotspots, setShowHotspots] = useState(true);
  const [panelTrigger, setPanelTrigger] = useState<{ panel: StudioDockPanel; nonce: number } | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const instance = new PantheonScene(mountRef.current, {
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
    instance.setCameraPreset('orbit');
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

  const toggleLayer = (key: PantheonLayerKey) => {
    setLayers((prev) => {
      const nextVal = !prev[key];
      sceneRef.current?.setLayerVisible(key, nextVal);
      return { ...prev, [key]: nextVal };
    });
    ambientAudio.playSubtleClick();
  };

  const handleCameraPreset = (presetId: string) => {
    const preset = presetId as PantheonCameraPreset;
    setActivePreset(preset);
    setHoveredId(null);
    const isSec = preset === 'section';
    setSectionOn(isSec);
    sceneRef.current?.setSection(isSec);
    if (preset === 'plan2d') {
      sceneRef.current?.setExtrusion(0.04);
    } else {
      sceneRef.current?.setExtrusion(1);
    }
    sceneRef.current?.select(null);
    sceneRef.current?.setCameraPreset(preset);
    ambientAudio.playSubtleClick();
  };

  const changeAttic = (mode: AtticEraMode) => {
    setAtticMode(mode);
    sceneRef.current?.setAtticEra(mode);
    ambientAudio.playSubtleClick();
  };

  const handleResetLayers = () => {
    setLayers({ ...DEFAULT_LAYERS });
    (Object.keys(DEFAULT_LAYERS) as PantheonLayerKey[]).forEach((k) => {
      sceneRef.current?.setLayerVisible(k, DEFAULT_LAYERS[k]);
    });
    setExploded(0);
    sceneRef.current?.setExploded(0);
    setAtticMode('baroque18');
    sceneRef.current?.setAtticEra('baroque18');
    ambientAudio.playSubtleClick();
  };

  const handleSelectElement = (id: string) => {
    setSelectedId(id);
    sceneRef.current?.select(id);
    const detail = PANTHEON_ELEMENTS[id];
    if (detail && !layers[detail.layer]) {
      setLayers((prev) => ({ ...prev, [detail.layer]: true }));
      sceneRef.current?.setLayerVisible(detail.layer, true);
    }
    ambientAudio.playSubtleClick();
  };

  const historyItems: StudioTimelineItem[] = useMemo(
    () => [
      {
        year: '27 a.C.',
        title: es ? 'El templo de Agripa' : 'Temple of Agrippa',
        detail: es
          ? 'Marco Vipsanio Agripa levanta el primer santuario en el Campo de Marte. Su inscripción se conservó en el friso del pórtico imperial.'
          : 'Marcus Vipsanius Agrippa built the first sanctuary in the Campus Martius; his inscription was preserved on the imperial portico frieze.',
        actionLabel: es ? 'Ver pórtico' : 'View portico',
        onAction: () => handleCameraPreset('facade'),
      },
      {
        year: '118–125',
        title: es ? 'La rotonda imperial' : 'The imperial rotunda',
        detail: es
          ? 'Reconstruido bajo Trajano y Adriano: una sala circular de 43,30 metros de diámetro cubierta por una cúpula hemisférica de hormigón graduado abierta al cielo mediante un óculo de 8,90 m.'
          : 'Rebuilt under Trajan and Hadrian: a 43.30 m circular hall crowned by a graded concrete dome open to the sky through an 8.90 m oculus.',
        actionLabel: es ? 'Óculo y cúpula' : 'Oculus & dome',
        onAction: () => handleCameraPreset('domeUp'),
      },
      {
        year: '609',
        title: es ? 'Santa María de los Mártires' : 'Santa Maria ad Martyres',
        detail: es
          ? 'El emperador Focas cede el edificio al papa Bonifacio IV. Su consagración como iglesia cristiana aseguró la conservación intacta de la rotonda durante toda la Edad Media.'
          : 'Emperor Phocas granted the monument to Pope Boniface IV; consecration as a church safeguarded the rotunda through the Middle Ages.',
        actionLabel: es ? 'Interior' : 'Interior',
        onAction: () => handleCameraPreset('interior'),
      },
      {
        year: '1520',
        title: es ? 'La tumba de Rafael' : 'Tomb of Raphael',
        detail: es
          ? 'Rafael Sanzio es sepultado bajo la hornacina de la Madonna del Sasso, consolidando el Panteón como canon vivo de la arquitectura renacentista.'
          : 'Raphael is buried beneath the Madonna del Sasso aedicule, sealing the Pantheon as the living canon of Renaissance architecture.',
        actionLabel: es ? 'Edículos' : 'Aediculae',
        onAction: () => handleCameraPreset('madonna'),
      },
      {
        year: es ? 'Siglo XVIII' : '18th c.',
        title: es ? 'La reforma del ático' : 'The attic remodeling',
        detail: es
          ? 'Paolo Posi sustituye el opus sectile adrianeo del ático por pilastras, paños estucados y ventanas alternadas. Puedes alternar ambos estados históricos desde Capas.'
          : 'Paolo Posi replaced Hadrian’s opus sectile attic with pilasters, stucco panels, and alternating windows. Toggle both historical states in Layers.',
        actionLabel: es ? 'Ver sección' : 'View section',
        onAction: () => handleCameraPreset('section'),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [es],
  );

  const visibleLayerOrder = LAYER_ORDER.filter((k) => k !== 'analyticSphere');
  const hoveredElement = hoveredId ? PANTHEON_ELEMENTS[hoveredId] : null;

  return (
    <Studio3DShell
      work={PANTHEON_WORK}
      lang={lang}
      dark={dark}
      hoveredLabel={hoveredElement ? `${hoveredElement.code} · ${t(hoveredElement.name, lang)}` : null}
      openPanelTrigger={panelTrigger}
      cameraPresets={[
        { id: 'orbit', label: es ? 'Perspectiva' : 'Perspective' },
        { id: 'facade', label: es ? 'Fachada' : 'Facade' },
        { id: 'porticoDetail', label: es ? 'Capiteles' : 'Capitals' },
        { id: 'interior', label: es ? 'Interior 360°' : 'Interior 360°' },
        { id: 'domeUp', label: es ? 'Cúpula y óculo' : 'Dome & oculus' },
        { id: 'pavement', label: es ? 'Pavimento' : 'Pavement' },
        { id: 'section', label: es ? 'Sección' : 'Section' },
        { id: 'plan2d', label: es ? 'Planta' : 'Plan' },
        { id: 'elevation', label: es ? 'Alzado' : 'Elevation' },
      ]}
      activePreset={activePreset}
      onSelectPreset={handleCameraPreset}
      layers={visibleLayerOrder.map((k) => ({
        id: k,
        label: t(LAYER_LABELS[k].name, lang),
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
      walking={activePreset === 'interior'}
      onToggleWalk={() => handleCameraPreset(activePreset === 'interior' ? 'orbit' : 'interior')}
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
      periodSwitch={<BuildingPeriods<AtticEraMode>
        label={es?'Diseño del ático':'Attic state'}
        selected={atticMode} select={changeAttic}
        options={[
          {id:'hadrianic',name:es?'Ático · s. II':'Attic · 2nd c.',title:es?'Estado adrianeo':'Hadrianic state'},
          {id:'baroque18',name:es?'Ático · s. XVIII':'Attic · 18th c.',title:es?'Reforma de Paolo Posi':'Paolo Posi’s remodelling'}
        ]}
        jump={{label:es?'Ver interior':'View interior',go:()=>{
          if(!layers.interiorOrder)toggleLayer('interiorOrder');
          handleCameraPreset('interior');
        }}}
      />}
      extraLayerControls={
        <>
          <div className="hq-s3d-seg-block">
            <span className="hq-s3d-seg-label">{es ? 'Lectura geométrica' : 'Geometric reading'}</span>
            <button
              type="button"
              className="hq-s3d-seg-btn"
              data-active={layers.analyticSphere}
              onClick={() => toggleLayer('analyticSphere')}
            >
              {es ? 'Esfera inscrita · Ø 43,30 m' : 'Inscribed sphere · Ø 43.30 m'}
            </button>
          </div>
          <div className="hq-s3d-seg-block">
            <span className="hq-s3d-seg-label">{es ? 'Diseño del ático' : 'Attic state'}</span>
            <div className="hq-s3d-seg-row">
              <button
                type="button"
                className="hq-s3d-seg-btn"
                data-active={atticMode === 'hadrianic'}
                onClick={() => changeAttic('hadrianic')}
              >
                {es ? 'Siglo II' : '2nd c.'}
              </button>
              <button
                type="button"
                className="hq-s3d-seg-btn"
                data-active={atticMode === 'baroque18'}
                onClick={() => changeAttic('baroque18')}
              >
                {es ? 'Siglo XVIII' : '18th c.'}
              </button>
            </div>
          </div>
        </>
      }
      constructionContent={
        <StudioElementInspector
          elements={PANTHEON_ELEMENTS}
          order={PANTHEON_ELEMENT_ORDER}
          selectedId={selectedId}
          onSelect={handleSelectElement}
          lang={lang}
          extra={
            <>
              <h3>{es ? 'Estratigrafía del hormigón romano' : 'Roman concrete stratigraphy'}</h3>
              {CONCRETE_STRATA.map((s) => (
                <div key={s.band} className="hq-s3d-mini-row">
                  <strong>
                    {s.band} · {s.elevation} · {s.density}
                  </strong>
                  <p>{t(s.aggregate, lang)}</p>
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

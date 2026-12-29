import {BuildingPeriods} from './BuildingPeriods'
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AppSettings,
  ParthenonCameraPreset,
  ParthenonLayerKey,
  ParthenonMode,
  Work3DId,
} from '@/types/harq';
import { WORKS } from '@/data/catalog';
import {
  PARTHENON_ELEMENT_ORDER,
  PARTHENON_ELEMENTS,
  PARTHENON_LAYER_LABELS,
  PARTHENON_LAYER_ORDER,
  PARTHENON_MODE_INFO,
  PARTHENON_OPTICAL_SPECS,
} from '@/data/parthenon';
import { ParthenonScene } from '@/three/ParthenonScene';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { Studio3DShell, type StudioDockPanel, type StudioTimelineItem } from '@/components/ui/Studio3DShell';
import { StudioElementInspector } from '@/components/ui/StudioElementInspector';

interface Parthenon3DScreenProps {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork: (id: Work3DId) => void;
}

const DEFAULT_LAYERS: Record<ParthenonLayerKey, boolean> = {
  marbleRoof: true,
  timberTruss: true,
  pediments: true,
  doricEntablature: true,
  peristyle: true,
  panathenaicFrieze: true,
  cellaWalls: true,
  athenaParthenos: true,
  krepisStylobate: true,
  opticalOverlay: false,
};

const MODES: ParthenonMode[] = ['classical', 'polychrome', 'ruin'];
const PARTHENON_WORK = WORKS.find((w) => w.id === 'partenon') ?? WORKS[0];

type AcropolisLayerId =
  | 'terrain'
  | 'walls'
  | 'erechtheion'
  | 'propylaea'
  | 'athenaNike'
  | 'southSlope'
  | 'sacredWay'
  | 'ruins'
  | 'flora'
  | 'athensContext';

const ACROPOLIS_IFC_LAYERS: { id: AcropolisLayerId; ifc: string; es: string; en: string }[] = [
  { id: 'terrain', ifc: 'IfcGeographicElement', es: 'Roca y Laderas Acrópolis', en: 'Acropolis Rock & Slopes' },
  { id: 'walls', ifc: 'IfcWall', es: 'Murallas Temístocles / Cimón', en: 'Fortification Walls' },
  { id: 'erechtheion', ifc: 'IfcBuilding', es: 'Erecteión y Cariátides', en: 'Erechtheion & Caryatids' },
  { id: 'propylaea', ifc: 'IfcBuilding', es: 'Propileos y Pinacoteca', en: 'Propylaea Gateway' },
  { id: 'athenaNike', ifc: 'IfcBuilding', es: 'Templo Atenea Niké', en: 'Athena Nike Temple' },
  { id: 'southSlope', ifc: 'IfcBuilding', es: 'Odeón, Stoa y Teatro Dioniso', en: 'Odeon, Stoa & Theatre' },
  { id: 'sacredWay', ifc: 'IfcCivilElement', es: 'Vía Sacra y Promachos', en: 'Sacred Way & Promachos' },
  { id: 'ruins', ifc: 'IfcBuildingElementProxy', es: 'Ruinas y Bloques Anastilosis', en: 'Ruins & Blocks' },
  { id: 'flora', ifc: 'IfcGeographicElement', es: 'Olivos y Cipreses del Ática', en: 'Olives & Cypresses' },
  { id: 'athensContext', ifc: 'IfcBuilding', es: 'Entorno Urbano Atenas (SRC)', en: 'Athens Urban Context' },
];

export const Parthenon3DScreen: React.FC<Parthenon3DScreenProps> = ({ settings, onSwitchWork }) => {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<ParthenonScene | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>('peristyleColumns');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<ParthenonCameraPreset>('orbit');
  const [mode, setMode] = useState<ParthenonMode>('classical');
  const [maquetteMode, setMaquetteMode] = useState(false);
  const [layers, setLayers] = useState<Record<ParthenonLayerKey, boolean>>(DEFAULT_LAYERS);
  const [acropolisLayers, setAcropolisLayers] = useState<Record<AcropolisLayerId, boolean>>({
    terrain: true,
    walls: true,
    erechtheion: true,
    propylaea: true,
    athenaNike: true,
    southSlope: true,
    sacredWay: true,
    ruins: true,
    flora: true,
    athensContext: true,
  });
  const [walking, setWalking] = useState(false);
  const [ifcNotice, setIfcNotice] = useState<string | null>(null);
  const [opticalScale, setOpticalScale] = useState(1.0);
  const [exploded, setExploded] = useState(0);
  const [sectionOn, setSectionOn] = useState(false);
  const [sunHour, setSunHour] = useState(14.5);
  const [showHotspots, setShowHotspots] = useState(true);
  const [panelTrigger, setPanelTrigger] = useState<{ panel: StudioDockPanel; nonce: number } | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const instance = new ParthenonScene(mountRef.current, {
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

  const toggleLayer = (key: ParthenonLayerKey) => {
    setLayers((prev) => {
      const nextVal = !prev[key];
      sceneRef.current?.setLayerVisible(key, nextVal);
      return { ...prev, [key]: nextVal };
    });
    ambientAudio.playSubtleClick();
  };

  const toggleAcropolisLayer = (id: AcropolisLayerId) => {
    setAcropolisLayers((prev) => {
      const nextVal = !prev[id];
      sceneRef.current?.setAcropolisLayerVisible(id, nextVal);
      return { ...prev, [id]: nextVal };
    });
    ambientAudio.playSubtleClick();
  };

  const handleToggleWalk = () => {
    setWalking((prev) => {
      const next = !prev;
      if (next && activePreset === 'orbit') {
        sceneRef.current?.setCameraPreset('sacredWayWalk');
        setTimeout(() => sceneRef.current?.toggleFreeWalk(true), 80);
      } else {
        sceneRef.current?.toggleFreeWalk(next);
      }
      return next;
    });
    ambientAudio.playSubtleClick();
  };

  const handleExportIFC = () => {
    const res = sceneRef.current?.exportAcropolisIFC();
    if (res) {
      setIfcNotice(`${res.entities.toLocaleString()} entidades IFC4 · ${res.triangles.toLocaleString()} triángulos`);
      setTimeout(() => setIfcNotice(null), 5000);
    }
    ambientAudio.playSubtleClick();
  };

  const applyMode = (nextMode: ParthenonMode) => {
    setMode(nextMode);
    sceneRef.current?.setMode(nextMode);
    ambientAudio.playSubtleClick();
  };

  const handleCameraPreset = (presetId: string) => {
    const preset = presetId as ParthenonCameraPreset;
    setWalking(false);
    sceneRef.current?.toggleFreeWalk(false);
    setActivePreset(preset);
    sceneRef.current?.setCameraPreset(preset);
    if (preset === 'section') {
      if (mode === 'ruin') applyMode('classical');
      setSectionOn(true);
      sceneRef.current?.setSection(true);
    } else if (preset === 'plan2d') {
      setSectionOn(false);
      sceneRef.current?.setSection(false);
      setLayers((prev) => ({ ...prev, marbleRoof: false, timberTruss: false, pediments: false, opticalOverlay: true }));
      sceneRef.current?.setLayerVisible('marbleRoof', false);
      sceneRef.current?.setLayerVisible('timberTruss', false);
      sceneRef.current?.setLayerVisible('pediments', false);
      sceneRef.current?.setLayerVisible('opticalOverlay', true);
    } else if (sectionOn) {
      setSectionOn(false);
      sceneRef.current?.setSection(false);
    }
    ambientAudio.playSubtleClick();
  };

  const handleResetLayers = () => {
    setMode('classical');
    sceneRef.current?.setMode('classical');
    setLayers({ ...DEFAULT_LAYERS });
    (Object.keys(DEFAULT_LAYERS) as ParthenonLayerKey[]).forEach((k) => {
      sceneRef.current?.setLayerVisible(k, DEFAULT_LAYERS[k]);
    });
    setOpticalScale(1.0);
    sceneRef.current?.setOpticalScale(1.0);
    setExploded(0);
    sceneRef.current?.setExploded(0);
    ambientAudio.playSubtleClick();
  };

  const handleSelectElement = (id: string) => {
    setSelectedId(id);
    sceneRef.current?.select(id);
    const detail = PARTHENON_ELEMENTS[id];
    if (detail && !layers[detail.layer]) {
      setLayers((prev) => ({ ...prev, [detail.layer]: true }));
      sceneRef.current?.setLayerVisible(detail.layer, true);
    }
    ambientAudio.playSubtleClick();
  };

  const historyItems: StudioTimelineItem[] = useMemo(
    () => [
      {
        year: '447–438 a.C.',
        title: es ? 'Obra de Ictino y Calícrates' : 'Iktinos & Kallikrates construction',
        detail: es
          ? 'Levantado íntegramente en mármol pentélico bajo el programa de Pericles y la supervisión escultórica de Fidias, con proporción armónica 4:9.'
          : 'Built entirely in Pentelic marble under Pericles with Phidias overseeing sculpture, proportioned on the 4:9 modular ratio.',
        actionLabel: es ? 'Fachada este' : 'East front',
        onAction: () => handleCameraPreset('eastFront'),
      },
      {
        year: '432 a.C.',
        title: es ? 'Frontones y policromía clásica' : 'Pediments & classical polychromy',
        detail: es
          ? 'Se completan los frontones y las 92 metopas pintadas en rojo cinabrio, azul egipcio y pan de oro sobre la estructura dórica.'
          : 'The sculpted pediments and 92 metopes are finished in cinnabar red, Egyptian blue, and gold leaf over the Doric order.',
        actionLabel: es ? 'Ver policromía' : 'View polychromy',
        onAction: () => applyMode('polychrome'),
      },
      {
        year: 's. VI – XV',
        title: es ? 'Iglesia bizantina y mezquita' : 'Byzantine church & mosque',
        detail: es
          ? 'La naos pasa a ser la catedral de la Theotokos y más tarde mezquita otomana, preservando la mayor parte de la cella hasta la Edad Moderna.'
          : 'The naos served as cathedral of the Theotokos and later an Ottoman mosque, preserving most of the cella into early modern times.',
        actionLabel: es ? 'Naos interior' : 'Naos interior',
        onAction: () => handleCameraPreset('naosInterior'),
      },
      {
        year: '1687',
        title: es ? 'Explosión veneciana y ruina' : 'Venetian explosion & ruin',
        detail: es
          ? 'Un proyectil de Morosini detona el polvorín alojado en la cella, abriendo el gran vacío central que hoy define su silueta.'
          : 'A Venetian mortar ignited the gunpowder magazine inside the cella, creating the dramatic central breach visible today.',
        actionLabel: es ? 'Estado ruina' : 'Ruin state',
        onAction: () => applyMode('ruin'),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [es],
  );

  const hoveredElement = hoveredId ? PARTHENON_ELEMENTS[hoveredId] : null;

  return (
    <Studio3DShell
      work={PARTHENON_WORK}
      lang={lang}
      dark={dark}
      hoveredLabel={hoveredElement ? `${hoveredElement.code} · ${t(hoveredElement.name, lang)}` : null}
      openPanelTrigger={panelTrigger}
      cameraPresets={[
        { id: 'orbit', label: es ? 'Partenón + Acrópolis' : 'Parthenon + Acropolis' },
        { id: 'acropolisAerial', label: es ? 'Acrópolis Aérea SRC' : 'Acropolis Aerial SRC' },
        { id: 'sacredWayWalk', label: es ? 'Vía Sacra (A pie)' : 'Sacred Way (Walk)' },
        { id: 'propylaeaView', label: es ? 'Propileos (Oeste)' : 'Propylaea (West)' },
        { id: 'erechtheionView', label: es ? 'Erecteión y Cariátides' : 'Erechtheion & Caryatids' },
        { id: 'athenaNikeView', label: es ? 'Atenea Niké (Bastión)' : 'Athena Nike (Bastion)' },
        { id: 'southSlopeView', label: es ? 'Ladera Sur: Odeón/Teatro' : 'South Slope: Odeon/Theatre' },
        { id: 'eastFront', label: es ? 'Fachada este' : 'East front' },
        { id: 'doricCorner', label: es ? 'Esquina dórica' : 'Doric corner' },
        { id: 'naosInterior', label: es ? 'Naos y Atenea' : 'Naos & Athena' },
        { id: 'opisthodomosIonic', label: es ? 'Tesoro jónico' : 'Ionic treasury' },
        { id: 'section', label: es ? 'Sección' : 'Section' },
        { id: 'plan2d', label: es ? 'Planta' : 'Plan' },
        { id: 'elevation', label: es ? 'Alzado' : 'Elevation' },
      ]}
      activePreset={activePreset}
      onSelectPreset={handleCameraPreset}
      layers={PARTHENON_LAYER_ORDER.map((k) => ({
        id: k,
        label: t(PARTHENON_LAYER_LABELS[k].name, lang),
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
      walking={walking}
      onToggleWalk={handleToggleWalk}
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
      periodSwitch={<BuildingPeriods<ParthenonMode>
        label={es?'Estado histórico':'Historical state'}
        selected={mode} select={applyMode}
        options={[
          {id:'classical',name:es?'Clásico':'Classical'},
          {id:'polychrome',name:es?'Policromía':'Polychromy'},
          {id:'ruin',name:es?'Ruina':'Ruin'}
        ]}
      />}
      extraLayerControls={
        <>
          <div className="hq-s3d-seg-block">
            <span className="hq-s3d-seg-label">{es ? 'Estado histórico' : 'Historical state'}</span>
            <div className="hq-s3d-seg-row">
              {MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  className="hq-s3d-seg-btn"
                  data-active={mode === m}
                  onClick={() => applyMode(m)}
                >
                  {t(PARTHENON_MODE_INFO[m].label, lang)}
                </button>
              ))}
            </div>
          </div>
          <div className="hq-s3d-explode">
            <div>
              <span>{es ? 'Curvatura óptica (exageración)' : 'Optical curvature scale'}</span>
              <strong>{opticalScale.toFixed(1)}×</strong>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={opticalScale}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setOpticalScale(v);
                sceneRef.current?.setOpticalScale(v);
                if (v >= 2.5 && !layers.opticalOverlay) {
                  setLayers((prev) => ({ ...prev, opticalOverlay: true }));
                  sceneRef.current?.setLayerVisible('opticalOverlay', true);
                }
              }}
            />
          </div>
          <div className="hq-s3d-seg-block" style={{ marginTop: 10 }}>
            <span className="hq-s3d-seg-label">{es ? 'Acrópolis · Capas IFC4 (SRC)' : 'Acropolis · IFC4 Layers (CRS)'}</span>
            <div style={{ display: 'grid', gap: 4, marginTop: 6 }}>
              {ACROPOLIS_IFC_LAYERS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className="hq-s3d-seg-btn"
                  data-active={acropolisLayers[l.id]}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10.5, textAlign: 'left' }}
                  onClick={() => toggleAcropolisLayer(l.id)}
                >
                  <span>{es ? l.es : l.en}</span>
                  <small style={{ opacity: 0.68, fontFamily: 'IBM Plex Mono, monospace', fontSize: 9 }}>{l.ifc.replace('Ifc', '')}</small>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="hq-s3d-seg-btn"
              data-active="true"
              style={{ width: '100%', marginTop: 8, padding: '7px 10px', fontWeight: 700 }}
              onClick={handleExportIFC}
            >
              {es ? 'Exportar Acrópolis + Partenón (.IFC4)' : 'Export Acropolis + Parthenon (.IFC4)'}
            </button>
            {ifcNotice && (
              <div style={{ marginTop: 5, fontSize: 10, opacity: 0.85, fontFamily: 'IBM Plex Mono, monospace' }}>{ifcNotice}</div>
            )}
          </div>
        </>
      }
      constructionContent={
        <StudioElementInspector
          elements={PARTHENON_ELEMENTS}
          order={PARTHENON_ELEMENT_ORDER}
          selectedId={selectedId}
          onSelect={handleSelectElement}
          lang={lang}
          extra={
            <>
              <h3>{es ? 'Refinamientos ópticos (Penrose / Korres)' : 'Optical refinements'}</h3>
              {PARTHENON_OPTICAL_SPECS.map((spec, idx) => (
                <div key={idx} className="hq-s3d-mini-row">
                  <strong>
                    {t(spec.key, lang)} · {t(spec.realMeasure, lang)}
                  </strong>
                  <p>{t(spec.perceptualGoal, lang)}</p>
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
      <div ref={mountRef} className="w-full h-full relative" />
      {walking && (
        <div
          style={{
            position: 'fixed',
            bottom: 72,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 60,
            padding: '7px 14px',
            background: 'rgba(6, 12, 20, 0.82)',
            border: '1px solid rgba(34, 211, 238, 0.45)',
            color: '#e0f6ff',
            fontFamily: 'IBM Plex Mono, monospace',
            fontSize: 11,
            letterSpacing: '0.03em',
            pointerEvents: 'none',
          }}
        >
          {es
            ? 'RECORRIDO LIBRE · WASD / Flechas · Arrastrar ratón: mirar · Q/E o Espacio/C: subir/bajar · Shift: correr · F: seguir terreno · Esc: salir'
            : 'FREE WALK · WASD / Arrows · Drag mouse: look · Q/E or Space/C: up/down · Shift: sprint · F: terrain lock · Esc: exit'}
        </div>
      )}
    </Studio3DShell>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import {
  Box, Compass, DoorOpen, Footprints, Layers, LayoutGrid, Play, RotateCcw,
  Scissors, Sun, X,
} from 'lucide-react';
import type { AppSettings, Work3DId } from '@/types/harq';
import {
  VillaSavoyeScene,
  type SavoyeCameraPreset,
  type SavoyeDoorState,
  type SavoyeElementInfo,
  type SavoyeLayerKey,
  type SectionBoxState,
} from '@/three/VillaSavoyeScene';
import './villaSavoye3D.css';

interface VillaSavoye3DScreenProps {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork: (id: Work3DId) => void;
}

type DrawerTab = 'none' | 'views' | 'section6d' | 'doors' | 'layers';

const LAYER_LABELS: { key: SavoyeLayerKey; label: string }[] = [
  { key: 'pilotisGrid', label: '01 · Pilotis (5×5 · 4,75 m)' },
  { key: 'groundCurve', label: '02 · Curva RDC / Garaje' },
  { key: 'rampAndStair', label: '03 · Rampa y Escalera Helicoidal' },
  { key: 'floorSlabs', label: '04 · Forjados y Terraza Suspendida' },
  { key: 'pianoNobileWalls', label: '05 · Muros Planta 1.ª y Estancias' },
  { key: 'ribbonWindows', label: '06 · Ventanas Corridas (Bandeau)' },
  { key: 'solariumWalls', label: '07 · Solárium Curvo Purista' },
  { key: 'doorsOperable', label: '08 · Puertas Interactivas' },
  { key: 'interiorsFurniture', label: '09 · Baño Turquesa y Mobiliario LC' },
  { key: 'poissySite', label: '10 · Prado Poissy y Arbolado' },
];

const INITIAL_SECTION: SectionBoxState = {
  enabled: false,
  minX: -12.0,
  maxX: 12.0,
  minY: -0.2,
  maxY: 10.6,
  minZ: -11.0,
  maxZ: 11.0,
};

export const VillaSavoye3DScreen: React.FC<VillaSavoye3DScreenProps> = ({ settings }) => {
  const dark = settings.theme === 'dark';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<VillaSavoyeScene | null>(null);

  const [drawer, setDrawer] = useState<DrawerTab>('none');
  const [showSheet, setShowSheet] = useState(false);
  const [walking, setWalking] = useState(false);
  const [sunHour, setSunHour] = useState(14.5);
  const [section, setSection] = useState<SectionBoxState>(INITIAL_SECTION);
  const [doors, setDoors] = useState<SavoyeDoorState[]>([]);
  const [selectedInfo, setSelectedInfo] = useState<SavoyeElementInfo | null>(null);
  const [layersVis, setLayersVis] = useState<Record<SavoyeLayerKey, boolean>>({
    pilotisGrid: true,
    groundCurve: true,
    rampAndStair: true,
    floorSlabs: true,
    pianoNobileWalls: true,
    ribbonWindows: true,
    solariumWalls: true,
    doorsOperable: true,
    interiorsFurniture: true,
    poissySite: true,
  });

  useEffect(() => {
    if (!mountRef.current) return;
    const sc = new VillaSavoyeScene(mountRef.current, {
      theme: settings.theme,
      onPickElement: (info) => setSelectedInfo(info),
      onDoorsChange: (next) => setDoors(next),
      onWalkChange: (w) => setWalking(w),
    });
    sceneRef.current = sc;
    return () => {
      sc.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.setTheme(settings.theme);
  }, [settings.theme]);

  const updateSection = (patch: Partial<SectionBoxState>) => {
    setSection((prev) => {
      const next = { ...prev, ...patch };
      sceneRef.current?.setSectionBox(next);
      return next;
    });
  };

  const applyPresetCut = (preset: 'full' | 'pb' | 'p1' | 'roof' | 'ramp' | 'salon') => {
    const map: Record<typeof preset, SectionBoxState> = {
      full: { ...INITIAL_SECTION, enabled: false },
      pb: { enabled: true, minX: -12, maxX: 12, minY: -0.2, maxY: 3.15, minZ: -11, maxZ: 11 },
      p1: { enabled: true, minX: -12, maxX: 12, minY: 3.15, maxY: 6.38, minZ: -11, maxZ: 11 },
      roof: { enabled: true, minX: -12, maxX: 12, minY: 6.38, maxY: 10.6, minZ: -11, maxZ: 11 },
      ramp: { enabled: true, minX: -0.1, maxX: 12, minY: -0.2, maxY: 10.6, minZ: -11, maxZ: 11 },
      salon: { enabled: true, minX: -12, maxX: 12, minY: -0.2, maxY: 10.6, minZ: -11, maxZ: 1.4 },
    };
    const next = map[preset];
    setSection(next);
    sceneRef.current?.setSectionBox(next);
    if (preset === 'pb') sceneRef.current?.setCameraPreset('planPB');
    else if (preset === 'p1') sceneRef.current?.setCameraPreset('planP1');
    else if (preset === 'roof') sceneRef.current?.setCameraPreset('planRoof');
    else if (preset === 'ramp') sceneRef.current?.setCameraPreset('east');
    else if (preset === 'salon') sceneRef.current?.setCameraPreset('south');
    else sceneRef.current?.setCameraPreset('hero');
  };

  const goPreset = (p: SavoyeCameraPreset) => {
    sceneRef.current?.setCameraPreset(p);
  };

  const toggleLayer = (k: SavoyeLayerKey) => {
    setLayersVis((prev) => {
      const next = !prev[k];
      sceneRef.current?.setLayerVisible(k, next);
      return { ...prev, [k]: next };
    });
  };

  const fmtHour = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;

  return (
    <main className={`vs3d-root ${dark ? 'is-dark' : 'is-light'}`}>
      <div ref={mountRef} className="vs3d-canvas" />

      {/* Title Plate */}
      <div className="vs3d-title">
        <small>ESTUDIO 3D · 8.º MODELO ESTRELLA · SRC POISSY</small>
        <h1>Villa Savoye · «Les Heures Claires»</h1>
        <p>48,9244° N · 2,0283° E · 21,5 × 19,0 m · 5 Puntos · Le Corbusier (1928–1931)</p>
      </div>

      {/* Top Right Quick Actions */}
      <div className="vs3d-top-actions">
        <button type="button" className={`vs3d-btn ${showSheet ? 'is-on' : ''}`} onClick={() => setShowSheet((v) => !v)}>
          <LayoutGrid size={13} /> Planta + 4 Alzados
        </button>
        <button type="button" className="vs3d-btn is-on" onClick={() => sceneRef.current?.startPromenade()}>
          <Play size={13} /> Promenade Rampa
        </button>
        <button
          type="button"
          className={`vs3d-btn ${walking ? 'is-on' : ''}`}
          onClick={() => sceneRef.current?.toggleWalk()}
        >
          <Footprints size={13} /> {walking ? 'Salir Recorrido' : 'Recorrer'}
        </button>
      </div>

      {/* Collapsible Live Planimetry & 4 Elevations Sheet */}
      {showSheet && (
        <aside className="vs3d-sheet" aria-label="Planta y 4 alzados simultáneos">
          <div className="vs3d-drawer-head">
            <b>Planta + 4 Alzados · En Vivo</b>
            <button type="button" onClick={() => setShowSheet(false)}><X size={14} /></button>
          </div>
          {/* Quick interactive 3-level plan slice buttons */}
          <div className="vs3d-grid3">
            <button type="button" className="vs3d-chip" onClick={() => applyPresetCut('pb')}>PB</button>
            <button type="button" className="vs3d-chip" onClick={() => applyPresetCut('p1')}>Planta 1.ª</button>
            <button type="button" className="vs3d-chip" onClick={() => applyPresetCut('roof')}>Solárium</button>
          </div>
          {/* Interactive floorplan schematic */}
          <svg viewBox="0 0 220 116" className="vs3d-sheet-svg" onClick={() => applyPresetCut('p1')}>
            <rect x="20" y="14" width="180" height="88" fill="rgba(56,189,248,0.08)" stroke="#e0f6ff" strokeWidth="1.4" />
            <rect x="116" y="14" width="84" height="40" fill="rgba(34,211,238,0.16)" stroke="#22d3ee" strokeDasharray="3 2" />
            <rect x="98" y="34" width="18" height="46" fill="rgba(34,211,238,0.28)" stroke="#22d3ee" />
            <circle cx="78" cy="54" r="9" fill="none" stroke="#e0f6ff" strokeWidth="1.2" />
            <rect x="22" y="42" width="38" height="28" fill="rgba(62,164,179,0.45)" stroke="#38bdf8" />
            <text x="158" y="37" fontSize="7" fill="#e0f6ff" textAnchor="middle" fontFamily="monospace">TERRAZA</text>
            <text x="158" y="80" fontSize="7" fill="#e0f6ff" textAnchor="middle" fontFamily="monospace">SALÓN</text>
            <text x="41" y="59" fontSize="6.5" fill="#e0f6ff" textAnchor="middle" fontFamily="monospace">BAÑO</text>
            <text x="107" y="110" fontSize="7" fill="#7dd3fc" textAnchor="middle" fontFamily="monospace">PLANTA 1.ª · CLIC PARA CORTAR</text>
          </svg>
          {/* 4 True Elevation buttons + schematic */}
          <div className="vs3d-grid2">
            {([['north', 'Norte'], ['south', 'Sur'], ['east', 'Este'], ['west', 'Oeste']] as const).map(([id, lbl]) => (
              <button key={id} type="button" className="vs3d-chip" onClick={() => goPreset(id)}>
                Alzado {lbl}
              </button>
            ))}
          </div>
          <svg viewBox="0 0 220 56" className="vs3d-sheet-svg" onClick={() => goPreset('hero')}>
            <path d="M56 18 C72 8 118 8 134 18" fill="rgba(189,130,118,0.35)" stroke="#22d3ee" strokeWidth="1.2" />
            <rect x="24" y="18" width="172" height="19" fill="rgba(224,246,255,0.12)" stroke="#e0f6ff" strokeWidth="1.2" />
            <rect x="26" y="24" width="168" height="7" fill="rgba(34,211,238,0.3)" />
            {[32, 70, 108, 146, 184].map((x) => <line key={x} x1={x} y1="37" x2={x} y2="50" stroke="#e0f6ff" strokeWidth="1.5" />)}
            <rect x="64" y="37" width="90" height="13" fill="rgba(90,103,92,0.55)" />
            <text x="110" y="55" fontSize="6" fill="#7dd3fc" textAnchor="middle" fontFamily="monospace">ALZADO 21,5 × 9,45 M · 5×5 PILOTIS</text>
          </svg>
        </aside>
      )}

      {/* Right Contextual Drawer */}
      {drawer !== 'none' && (
        <aside className="vs3d-drawer">
          <div className="vs3d-drawer-head">
            <b>
              {drawer === 'section6d' && 'Caja de Sección Libre (6 Caras)'}
              {drawer === 'views' && 'Cámaras y Recorridos'}
              {drawer === 'doors' && 'Puertas Interactivas'}
              {drawer === 'layers' && 'Capas y 5 Puntos'}
            </b>
            <button type="button" onClick={() => setDrawer('none')}><X size={14} /></button>
          </div>

          {drawer === 'section6d' && (
            <>
              <div className="vs3d-grid2">
                <button
                  type="button"
                  className={`vs3d-chip ${section.enabled ? 'is-on' : ''}`}
                  onClick={() => updateSection({ enabled: !section.enabled })}
                >
                  {section.enabled ? 'Caja 6D ACTIVA' : 'Activar Caja 6D'}
                </button>
                <button type="button" className="vs3d-chip" onClick={() => applyPresetCut('full')}>
                  <RotateCcw size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Reset
                </button>
              </div>
              <div className="vs3d-grid3">
                <button type="button" className="vs3d-chip" onClick={() => applyPresetCut('pb')}>PB</button>
                <button type="button" className="vs3d-chip" onClick={() => applyPresetCut('p1')}>Planta 1.ª</button>
                <button type="button" className="vs3d-chip" onClick={() => applyPresetCut('roof')}>Solárium</button>
                <button type="button" className="vs3d-chip" onClick={() => applyPresetCut('ramp')}>Corte Rampa</button>
                <button type="button" className="vs3d-chip" onClick={() => applyPresetCut('salon')}>Corte Salón</button>
                <button type="button" className="vs3d-chip" onClick={() => goPreset('aerialPoissy')}>SRC Aérea</button>
              </div>
              {(
                [
                  ['minX', 'Corte Oeste (X−)', -12, 11.5],
                  ['maxX', 'Corte Este (X+)', -11.5, 12],
                  ['minY', 'Corte Inferior (Y−)', -0.2, 9.8],
                  ['maxY', 'Corte Superior (Y+)', 0.5, 10.6],
                  ['minZ', 'Corte Sur (Z−)', -11, 10.5],
                  ['maxZ', 'Corte Norte (Z+)', -10.5, 11],
                ] as const
              ).map(([k, lbl, lo, hi]) => (
                <label key={k} className="vs3d-slider-row">
                  <div><span>{lbl}</span><b>{section[k].toFixed(1)} m</b></div>
                  <input
                    type="range"
                    min={lo}
                    max={hi}
                    step={0.15}
                    value={section[k]}
                    onChange={(e) => updateSection({ enabled: true, [k]: Number(e.target.value) })}
                  />
                </label>
              ))}
            </>
          )}

          {drawer === 'views' && (
            <div className="vs3d-grid2">
              {([
                ['hero', 'Perspectiva 3/4'],
                ['aerialPoissy', 'Aérea SRC Poissy'],
                ['pilotisClose', 'Pilotis y Curva'],
                ['rampInterior', 'Rampa Interior'],
                ['salonTerrace', 'Salón → Terraza'],
                ['salonRoseWall', 'Salón (Pared Salmón)'],
                ['bathroomTurquoise', 'Baño Turquesa'],
                ['solarium', 'Solárium Purista'],
                ['planPB', 'Planta Baja'],
                ['planP1', 'Planta 1.ª'],
                ['planRoof', 'Cubierta'],
                ['north', 'Alzado Norte'],
                ['south', 'Alzado Sur'],
                ['east', 'Alzado Este'],
                ['west', 'Alzado Oeste'],
              ] as [SavoyeCameraPreset, string][]).map(([id, lbl]) => (
                <button key={id} type="button" className="vs3d-chip" onClick={() => goPreset(id)}>
                  {lbl}
                </button>
              ))}
            </div>
          )}

          {drawer === 'doors' && (
            <>
              <div className="vs3d-grid2">
                <button type="button" className="vs3d-chip is-on" onClick={() => sceneRef.current?.setAllDoors(true)}>Abrir Todas</button>
                <button type="button" className="vs3d-chip" onClick={() => sceneRef.current?.setAllDoors(false)}>Cerrar Todas</button>
              </div>
              {doors.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`vs3d-layer-row ${d.open ? 'is-on' : ''}`}
                  onClick={() => sceneRef.current?.toggleDoor(d.id)}
                >
                  <span>{d.label}</span>
                  <small>{d.open ? 'ABIERTA' : 'CERRADA'}</small>
                </button>
              ))}
              <p style={{ margin: 0, fontSize: 10.5, opacity: 0.72 }}>
                También puedes clicar directamente sobre cualquier puerta en la vista 3D para abrirla o cerrarla.
              </p>
            </>
          )}

          {drawer === 'layers' && (
            <>
              {LAYER_LABELS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  className={`vs3d-layer-row ${layersVis[key] ? 'is-on' : ''}`}
                  onClick={() => toggleLayer(key)}
                >
                  <span>{label}</span>
                  <small>{layersVis[key] ? 'ON' : 'OFF'}</small>
                </button>
              ))}
            </>
          )}
        </aside>
      )}

      {/* Selected Element Click Inspector */}
      {selectedInfo && (
        <article className="vs3d-info-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <small>{selectedInfo.pointTag}</small>
            <button
              type="button"
              onClick={() => setSelectedInfo(null)}
              style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer' }}
            >
              <X size={13} />
            </button>
          </div>
          <h3>{selectedInfo.name}</h3>
          <p>{selectedInfo.functionText}</p>
          <div className="vs3d-meta">{selectedInfo.material}<br />{selectedInfo.dimensions}</div>
        </article>
      )}

      {/* Floating Bottom Dock */}
      <nav className="vs3d-dock" aria-label="Herramientas Villa Savoye 3D">
        <button type="button" onClick={() => goPreset('hero')}><Box size={13} /> 3D</button>
        <button type="button" className={drawer === 'section6d' ? 'is-on' : ''} onClick={() => setDrawer(drawer === 'section6d' ? 'none' : 'section6d')}>
          <Scissors size={13} /> Caja 6D
        </button>
        <button type="button" className={drawer === 'doors' ? 'is-on' : ''} onClick={() => setDrawer(drawer === 'doors' ? 'none' : 'doors')}>
          <DoorOpen size={13} /> Puertas
        </button>
        <button type="button" className={drawer === 'layers' ? 'is-on' : ''} onClick={() => setDrawer(drawer === 'layers' ? 'none' : 'layers')}>
          <Layers size={13} /> Capas
        </button>
        <button type="button" className={drawer === 'views' ? 'is-on' : ''} onClick={() => setDrawer(drawer === 'views' ? 'none' : 'views')}>
          <Compass size={13} /> Vistas
        </button>
        <div className="vs3d-sun-inline">
          <Sun size={13} />
          <input
            type="range"
            min={6.5}
            max={20}
            step={0.5}
            value={sunHour}
            onChange={(e) => {
              const h = Number(e.target.value);
              setSunHour(h);
              sceneRef.current?.setSunHour(h);
            }}
          />
          <span>{fmtHour(sunHour)}</span>
        </div>
      </nav>
    </main>
  );
};

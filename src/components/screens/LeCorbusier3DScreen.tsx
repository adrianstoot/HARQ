import React, { useEffect, useRef, useState } from 'react';
import {
  Camera, Compass, DoorOpen, Footprints, Layers, ListOrdered,
  RotateCcw, Scissors, Sun, X,
} from 'lucide-react';
import type { AppSettings, Work3DId } from '@/types/harq';
import {
  CorbusierStudioScene,
  type CabanonCameraPreset,
  type CorbusierOperableState,
  type CorbusierSectionBox,
} from '@/three/corbusier/CorbusierStudioScene';
import type { CabanonLayerKey, CorbusierElementMeta } from '@/three/corbusier/cabanonBuilder';
import './leCorbusier3D.css';

interface LeCorbusier3DScreenProps {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork: (id: Work3DId) => void;
}

type DrawerMode = 'none' | 'views' | 'section' | 'doors' | 'layers' | 'roadmap';

const LAYER_ITEMS: { key: CabanonLayerKey; label: string }[] = [
  { key: 'siteAndSea', label: '01 · Restanque, Pinos y Mar' },
  { key: 'foundation', label: '02 · Pilotis Base y Vigas' },
  { key: 'exteriorShell', label: '03 · Costeros con Corteza' },
  { key: 'interiorPlywood', label: '04 · Contrachapado y Policromía' },
  { key: 'joineryOpenings', label: '05 · Ventanas y Postigos' },
  { key: 'roofStructure', label: '06 · Cubierta y Cabios Vistos' },
  { key: 'builtInFurniture', label: '07 · Camas, Mesa y LC14' },
  { key: 'sanitaryNook', label: '08 · Nicho Sanitario' },
  { key: 'lightingFixtures', label: '09 · Iluminación Interior' },
  { key: 'modulorGrid', label: '10 · Retícula Áurea Modulor' },
];

const CAMERA_ITEMS: { id: CabanonCameraPreset; label: string }[] = [
  { id: 'hero', label: 'Hero Exterior' },
  { id: 'southSea', label: 'Fachada Sur (Mar)' },
  { id: 'northEntry', label: 'Acceso Norte' },
  { id: 'interiorBeds', label: 'Interior · Camas' },
  { id: 'interiorTable', label: 'Interior · Mesa LC' },
  { id: 'corridorBasin', label: 'Corredor & Mural' },
  { id: 'eastSide', label: 'Alzado Este' },
  { id: 'planModulor', label: 'Planta Modulor' },
  { id: 'axonCut', label: 'Axonométrica' },
  { id: 'cliffView', label: 'Acantilado y Mar' },
];

const INITIAL_SECTION: CorbusierSectionBox = {
  enabled: false, minX: -3.2, maxX: 3.0, minY: -0.2, maxY: 3.4, minZ: -2.6, maxZ: 2.6,
};

const LC_ROADMAP: { tier: string; id: string; title: string; year: string; status: 'done' | 'next' | 'queued'; route?: Work3DId }[] = [
  { tier: 'T1', id: 'cabanon', title: 'Le Cabanon (3,66×3,66×2,26)', year: '1952', status: 'done', route: 'cabanon-roquebrune-cap-martin' },
  { tier: 'T0', id: 'savoye', title: 'Villa Savoye (Poissy)', year: '1931', status: 'done', route: 'villa-savoye' },
  { tier: 'T1', id: 'weekend', title: 'Maison de Week-End', year: '1935', status: 'next' },
  { tier: 'T1', id: 'esprit', title: 'Pavillon de L’Esprit Nouveau', year: '1925', status: 'queued' },
  { tier: 'T1', id: 'pessac', title: 'Cité Frugès de Pessac', year: '1926', status: 'queued' },
  { tier: 'T2', id: 'weissenhof', title: 'Weissenhofsiedlung (Citrohan)', year: '1927', status: 'queued' },
  { tier: 'T2', id: 'laroche', title: 'Maisons La Roche-Jeanneret', year: '1925', status: 'queued' },
  { tier: 'T2', id: 'stein', title: 'Villa Stein-de Monzie', year: '1927', status: 'queued' },
  { tier: 'T2', id: 'curutchet', title: 'Casa Curutchet (La Plata)', year: '1953', status: 'queued' },
  { tier: 'T2', id: 'jaoul', title: 'Maisons Jaoul (Neuilly)', year: '1955', status: 'queued' },
  { tier: 'T2', id: 'shodhan', title: 'Villa Shodhan (Ahmedabad)', year: '1956', status: 'queued' },
  { tier: 'T3', id: 'suizo', title: 'Pabellón Suizo (París)', year: '1933', status: 'queued' },
  { tier: 'T3', id: 'molitor', title: 'Immeuble Molitor', year: '1934', status: 'queued' },
  { tier: 'T3', id: 'clarte', title: 'Immeuble Clarté (Ginebra)', year: '1932', status: 'queued' },
  { tier: 'T3', id: 'refuge', title: 'Cité de Refuge (París)', year: '1933', status: 'queued' },
  { tier: 'T3', id: 'saintdie', title: 'Fábrica Claude & Duval', year: '1951', status: 'queued' },
  { tier: 'T3', id: 'rio', title: 'Ministerio de Educación (Río)', year: '1943', status: 'queued' },
  { tier: 'T3', id: 'centrosoyuz', title: 'Centrosoyuz (Moscú)', year: '1933', status: 'queued' },
  { tier: 'T3', id: 'unite', title: 'Unité d’Habitation (Marsella)', year: '1952', status: 'queued' },
  { tier: 'T4', id: 'tourette', title: 'Sainte-Marie de La Tourette', year: '1960', status: 'done', route: 'la-tourette' },
  { tier: 'T4', id: 'hautecour', title: 'Haute Cour (Chandigarh)', year: '1955', status: 'queued' },
  { tier: 'T4', id: 'ronchamp', title: 'Notre-Dame du Haut (Ronchamp)', year: '1955', status: 'queued' },
  { tier: 'T4', id: 'asamblea', title: 'Palacio de la Asamblea', year: '1962', status: 'queued' },
  { tier: 'T4', id: 'palais', title: 'Palais des Nations (Proyecto)', year: '1927', status: 'queued' },
  { tier: 'T4', id: 'obus', title: 'Plan Obus (Argel)', year: '1932', status: 'queued' },
];

export const LeCorbusier3DScreen: React.FC<LeCorbusier3DScreenProps> = ({ settings, onSwitchWork }) => {
  const es = settings.lang === 'es';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<CorbusierStudioScene | null>(null);

  const [drawer, setDrawer] = useState<DrawerMode>('none');
  const [sunHour, setSunHour] = useState(15.2);
  const [walking, setWalking] = useState(false);
  const [section, setSection] = useState<CorbusierSectionBox>(INITIAL_SECTION);
  const [operables, setOperables] = useState<CorbusierOperableState[]>([]);
  const [picked, setPicked] = useState<CorbusierElementMeta | null>(null);
  const [layers, setLayers] = useState<Record<CabanonLayerKey, boolean>>({
    siteAndSea: true,
    foundation: true,
    exteriorShell: true,
    interiorPlywood: true,
    joineryOpenings: true,
    roofStructure: true,
    builtInFurniture: true,
    sanitaryNook: true,
    lightingFixtures: true,
    modulorGrid: false,
  });

  useEffect(() => {
    if (!mountRef.current) return;
    const sc = new CorbusierStudioScene(mountRef.current, {
      theme: settings.theme,
      onPickElement: (info) => setPicked(info),
      onOperablesChange: (items) => setOperables(items),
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

  const toggleDrawer = (mode: Exclude<DrawerMode, 'none'>) =>
    setDrawer((cur) => (cur === mode ? 'none' : mode));

  const patchSection = (patch: Partial<CorbusierSectionBox>) => {
    setSection((prev) => {
      const next = { ...prev, ...patch };
      sceneRef.current?.setSectionBox(next);
      return next;
    });
  };

  const applyQuickCut = (kind: 'full' | 'plan' | 'roof' | 'ns' | 'ew') => {
    const map: Record<typeof kind, CorbusierSectionBox> = {
      full: { ...INITIAL_SECTION, enabled: false },
      plan: { enabled: true, minX: -14, maxX: 14, minY: -6, maxY: 1.48, minZ: -14, maxZ: 14 },
      roof: { enabled: true, minX: -14, maxX: 14, minY: -6, maxY: 2.38, minZ: -14, maxZ: 14 },
      ns: { enabled: true, minX: -14, maxX: 0.05, minY: -6, maxY: 4.5, minZ: -14, maxZ: 14 },
      ew: { enabled: true, minX: -14, maxX: 14, minY: -6, maxY: 4.5, minZ: -14, maxZ: 0.2 },
    };
    const next = map[kind];
    setSection(next);
    sceneRef.current?.setSectionBox(next);
    if (kind === 'plan') sceneRef.current?.setCameraPreset('planModulor');
    else if (kind === 'roof' || kind === 'ns') sceneRef.current?.setCameraPreset('axonCut');
    else if (kind === 'ew') sceneRef.current?.setCameraPreset('southSea');
    else sceneRef.current?.setCameraPreset('hero');
  };

  const hourStr = `${String(Math.floor(sunHour)).padStart(2, '0')}:${sunHour % 1 >= 0.5 ? '30' : '00'}`;

  return (
    <main className="lc3d-root" data-harq-corbusier-3d="cabanon-roquebrune-cap-martin">
      <div className="lc3d-mount" ref={mountRef} />

      <header className="lc3d-title">
        <span className="lc3d-kicker">
          <Compass size={11} /> LC·15 · MODULOR 3,66 × 3,66 × 2,26 m · UNESCO 2016
        </span>
        <h1>Le Cabanon de Roquebrune-Cap-Martin</h1>
        <small>
          {es
            ? 'ArchViz Pro · PBR · HDRI · 43°45′36″N 7°27′46″E · Clic en piezas para ficha CAD'
            : 'ArchViz Pro · PBR · HDRI · 43°45′36″N 7°27′46″E · Click parts for CAD spec'}
        </small>
      </header>

      <div className="lc3d-top-right">
        <label className="lc3d-sun-pill" title={es ? 'Hora solar' : 'Sun hour'}>
          <Sun size={14} />
          <input
            type="range"
            min={6}
            max={21}
            step={0.5}
            value={sunHour}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSunHour(v);
              sceneRef.current?.setSunHour(v);
            }}
          />
          <span>{hourStr}</span>
        </label>

        <button
          type="button"
          className={`lc3d-top-btn${walking ? ' is-active' : ''}`}
          onClick={() => sceneRef.current?.setWalking(!walking)}
        >
          <Footprints size={14} />
          <span>{walking ? (es ? 'Salir paseo' : 'Exit walk') : (es ? 'Recorrer (WASD)' : 'Walk (WASD)')}</span>
        </button>

        <button
          type="button"
          className="lc3d-top-btn"
          onClick={() => {
            applyQuickCut('full');
            setPicked(null);
          }}
        >
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>
      </div>

      {picked && (
        <aside className="lc3d-inspector" data-lc3d-inspector={picked.id}>
          <div className="lc3d-ins-head">
            <div>
              <span>{picked.tag}</span>
              <h3>{picked.name}</h3>
            </div>
            <button type="button" onClick={() => setPicked(null)} aria-label="Cerrar">
              <X size={14} />
            </button>
          </div>
          <p>{picked.description}</p>
          <div className="lc3d-ins-specs">
            <div>Mat.: {picked.material}</div>
            <div>Cotas: {picked.dimensions}</div>
          </div>
        </aside>
      )}

      {drawer !== 'none' && (
        <aside className="lc3d-drawer" data-lc3d-drawer={drawer}>
          <div className="lc3d-drawer-head">
            <span>
              {drawer === 'views' && (es ? 'Cámaras ArchViz' : 'ArchViz Cameras')}
              {drawer === 'section' && (es ? 'Caja de Sección 6 Ejes' : '6-Axis Section Box')}
              {drawer === 'doors' && (es ? 'Elementos Operables' : 'Operable Joinery')}
              {drawer === 'layers' && (es ? 'Capas Constructivas CAD' : 'CAD Layers')}
              {drawer === 'roadmap' && (es ? 'Serie Le Corbusier (25 obras)' : 'Le Corbusier Series (25)')}
            </span>
            <button type="button" onClick={() => setDrawer('none')} aria-label="Cerrar">
              <X size={14} />
            </button>
          </div>
          <div className="lc3d-drawer-body">
            {drawer === 'views' && (
              <div className="lc3d-chip-grid">
                {CAMERA_ITEMS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="lc3d-item"
                    onClick={() => sceneRef.current?.setCameraPreset(c.id)}
                  >
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            )}

            {drawer === 'section' && (
              <>
                <div className="lc3d-chip-grid">
                  <button type="button" className="lc3d-item" onClick={() => applyQuickCut('full')}>Completa</button>
                  <button type="button" className="lc3d-item" onClick={() => applyQuickCut('plan')}>Planta 1,26 m</button>
                  <button type="button" className="lc3d-item" onClick={() => applyQuickCut('roof')}>Sin Cubierta</button>
                  <button type="button" className="lc3d-item" onClick={() => applyQuickCut('ns')}>Sección N–S</button>
                  <button type="button" className="lc3d-item" onClick={() => applyQuickCut('ew')}>Sección E–O</button>
                </div>
                <label className="lc3d-slider-row">
                  <span>Activa</span>
                  <input
                    type="checkbox"
                    checked={section.enabled}
                    onChange={(e) => patchSection({ enabled: e.target.checked })}
                  />
                </label>
                {([
                  ['minX', 'X min', -3.4, 2.8],
                  ['maxX', 'X max', -3.0, 3.4],
                  ['minY', 'Y min', -0.4, 3.0],
                  ['maxY', 'Y max', 0.2, 3.6],
                  ['minZ', 'Z min', -2.8, 2.4],
                  ['maxZ', 'Z max', -2.4, 2.8],
                ] as const).map(([key, label, lo, hi]) => (
                  <label key={key} className="lc3d-slider-row">
                    <span>{label}</span>
                    <input
                      type="range"
                      min={lo}
                      max={hi}
                      step={0.05}
                      value={section[key]}
                      onChange={(e) => patchSection({ enabled: true, [key]: Number(e.target.value) })}
                    />
                    <span>{section[key].toFixed(2)}m</span>
                  </label>
                ))}
              </>
            )}

            {drawer === 'doors' && operables.map((op) => (
              <button
                key={op.id}
                type="button"
                className={`lc3d-item${op.open ? ' is-on' : ''}`}
                onClick={() => sceneRef.current?.toggleOperable(op.id)}
              >
                <span>{op.label}</span>
                <small>{op.open ? (es ? 'Abierta' : 'Open') : (es ? 'Cerrada' : 'Closed')}</small>
              </button>
            ))}

            {drawer === 'layers' && LAYER_ITEMS.map((l) => (
              <button
                key={l.key}
                type="button"
                className={`lc3d-item${layers[l.key] ? ' is-on' : ''}`}
                onClick={() => {
                  const next = !layers[l.key];
                  setLayers((prev) => ({ ...prev, [l.key]: next }));
                  sceneRef.current?.setLayerVisible(l.key, next);
                }}
              >
                <span>{l.label}</span>
                <small>{layers[l.key] ? 'ON' : 'OFF'}</small>
              </button>
            ))}

            {drawer === 'roadmap' && LC_ROADMAP.map((item) => (
              <div
                key={item.id}
                className={`lc3d-road-row${item.status === 'done' ? ' is-ready' : ''}`}
              >
                <div>
                  <strong>{item.tier} · {item.title}</strong>
                  <div style={{ fontSize: 10, opacity: 0.62 }}>{item.year}</div>
                </div>
                {item.route ? (
                  <button
                    type="button"
                    className="lc3d-item is-on"
                    style={{ padding: '4px 10px' }}
                    onClick={() => onSwitchWork(item.route!)}
                  >
                    3D
                  </button>
                ) : (
                  <small>{item.status === 'next' ? 'SIGUIENTE' : 'COLA'}</small>
                )}
              </div>
            ))}
          </div>
        </aside>
      )}

      <nav className="lc3d-dock" aria-label="Le Cabanon 3D controls">
        <button type="button" aria-pressed={drawer === 'views'} onClick={() => toggleDrawer('views')}>
          <Camera size={14} /> <span>{es ? 'Cámaras' : 'Views'}</span>
        </button>
        <button type="button" aria-pressed={drawer === 'section'} onClick={() => toggleDrawer('section')}>
          <Scissors size={14} /> <span>{es ? 'Sección' : 'Section'}</span>
        </button>
        <button type="button" aria-pressed={drawer === 'doors'} onClick={() => toggleDrawer('doors')}>
          <DoorOpen size={14} /> <span>{es ? 'Operables' : 'Doors'}</span>
        </button>
        <button type="button" aria-pressed={drawer === 'layers'} onClick={() => toggleDrawer('layers')}>
          <Layers size={14} /> <span>{es ? 'Capas' : 'Layers'}</span>
        </button>
        <button type="button" aria-pressed={drawer === 'roadmap'} onClick={() => toggleDrawer('roadmap')}>
          <ListOrdered size={14} /> <span>{es ? 'Serie LC (25)' : 'LC Series (25)'}</span>
        </button>
      </nav>
    </main>
  );
};

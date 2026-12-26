import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Footprints, Layers, RotateCcw, Sun } from 'lucide-react';
import type { AppSettings, Work3DId } from '@/types/harq';
import type { Layer } from '@/three/atelier/builder';
import { VisitScene } from '@/three/visit/VisitScene';

interface ModernVisitProps {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

const DEFAULT_LAYERS: Record<Layer, boolean> = {
  site: true,
  structure: true,
  envelope: true,
  roof: true,
  ornament: true,
};

const LAYER_LABELS: { key: Layer; es: string; en: string }[] = [
  { key: 'site', es: 'Emplazamiento', en: 'Site' },
  { key: 'structure', es: 'Estructura', en: 'Structure' },
  { key: 'envelope', es: 'Cerramiento', en: 'Envelope' },
  { key: 'roof', es: 'Cubierta', en: 'Roof' },
  { key: 'ornament', es: 'Mobiliario / Detalle', en: 'Detail' },
];

const BARCELONA_PRESETS: { id: string; es: string; en: string }[] = [
  { id: 'orbit', es: 'Órbita', en: 'Orbit' },
  { id: 'entry', es: 'Acceso', en: 'Entry' },
  { id: 'detail', es: 'Ónice', en: 'Onyx' },
  { id: 'court', es: 'Estanque', en: 'Pool' },
  { id: 'bench', es: 'Banco', en: 'Bench' },
  { id: 'section', es: 'Sección', en: 'Section' },
  { id: 'plan2d', es: 'Planta', en: 'Plan' },
];

const WRIGHT_PRESETS: { id: string; es: string; en: string }[] = [
  { id: 'orbit', es: 'Órbita', en: 'Orbit' },
  { id: 'falls', es: 'Cascada', en: 'Falls' },
  { id: 'living', es: 'Salón', en: 'Living' },
  { id: 'hearth', es: 'Hogar', en: 'Hearth' },
  { id: 'water', es: 'Escalera', en: 'Stair' },
  { id: 'master', es: 'Dormitorio', en: 'Master' },
  { id: 'section', es: 'Sección', en: 'Section' },
  { id: 'plan2d', es: 'Planta', en: 'Plan' },
];

function ModernVisitBase({
  wright,
  settings,
  onBackToCatalog,
}: ModernVisitProps & { wright: boolean }) {
  const es = settings.lang === 'es';
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<VisitScene | null>(null);
  const [loading, setLoading] = useState(true);
  const [preset, setPreset] = useState('orbit');
  const [walking, setWalking] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);
  const [sunOpen, setSunOpen] = useState(false);
  const [hour, setHour] = useState(11.5);
  const [clay, setClay] = useState(false);
  const [lift, setLift] = useState(0);
  const [layers, setLayers] = useState<Record<Layer, boolean>>(DEFAULT_LAYERS);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    setLoading(true);
    const sc = new VisitScene(
      host,
      settings.graphicsQuality,
      () => undefined,
      () => setWalking(false),
      wright,
    );
    sceneRef.current = sc;
    void sc.ready
      .then(() => setLoading(false))
      .catch(() => setLoading(false));
    return () => {
      sc.dispose();
      sceneRef.current = null;
    };
  }, [wright, settings.graphicsQuality]);

  const applyLayers = (next: Record<Layer, boolean>, nextLift = lift, nextClay = clay) => {
    setLayers(next);
    setLift(nextLift);
    setClay(nextClay);
    sceneRef.current?.setLayers(next, nextLift, nextClay, null);
  };

  const presets = wright ? WRIGHT_PRESETS : BARCELONA_PRESETS;
  const title = wright
    ? (es ? 'Casa de la Cascada (Fallingwater)' : 'Fallingwater')
    : (es ? 'Pabellón Alemán de Barcelona' : 'Barcelona Pavilion');
  const meta = wright
    ? 'Frank Lloyd Wright · 1935–1939 · Bear Run'
    : 'Ludwig Mies van der Rohe · 1929 / 1986 · Barcelona';

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#090a0c' }}>
      <div ref={hostRef} style={{ position: 'absolute', inset: 0 }} />

      {loading && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            background: 'rgba(9,10,12,0.82)',
            zIndex: 30,
            color: '#eae3d2',
            fontFamily: 'var(--hq-font-mono)',
            fontSize: 11,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
          }}
        >
          {es ? 'Cargando modelo 3D cocido…' : 'Loading baked 3D model…'}
        </div>
      )}

      <aside className="hq-cad-frame px-3 py-2.5" style={{ position: 'absolute', top: 16, left: 16, zIndex: 20 }}>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#c48a5a] hover:text-[#eae3d2]"
        >
          <ArrowLeft size={11} /> {es ? 'Obras' : 'Works'}
        </button>
        <h1 className="font-serif text-[20px] text-[#eae3d2] mt-0.5 leading-tight m-0">{title}</h1>
        <p className="font-mono text-[9px] text-[#8c887e] mt-0.5 m-0">{meta}</p>
      </aside>

      {layersOpen && (
        <aside className="hq-cad-frame p-3 w-[232px] space-y-1.5" style={{ position: 'absolute', top: 16, right: 16, zIndex: 20 }}>
          <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#c48a5a]">
            {es ? 'Capas y despiece' : 'Layers & Explode'}
          </div>
          <label className="block font-mono text-[9px] text-[#8c887e]">
            {es ? 'Despiece' : 'Explode'}: {Math.round(lift * 100)}%
            <input
              type="range" min={0} max={1} step={0.02} value={lift}
              onChange={(e) => applyLayers(layers, Number(e.target.value), clay)}
              className="w-full accent-[#c48a5a]"
            />
          </label>
          <button
            type="button"
            onClick={() => applyLayers(layers, lift, !clay)}
            className="w-full flex items-center justify-between px-2 py-1 font-mono text-[9.5px] border"
            style={{
              borderColor: clay ? '#c48a5a' : 'rgba(235,228,214,0.16)',
              background: clay ? 'rgba(196,138,90,0.2)' : 'rgba(9,10,12,0.55)',
              color: '#eae3d2',
            }}
          >
            <span>{es ? 'Modo maqueta (arcilla)' : 'Clay model'}</span>
            <span>{clay ? 'ON' : 'OFF'}</span>
          </button>
          {LAYER_LABELS.map((l) => (
            <button
              key={l.key}
              type="button"
              onClick={() => applyLayers({ ...layers, [l.key]: !layers[l.key] })}
              className="w-full flex items-center justify-between px-2 py-1 text-[10px] border"
              style={{
                borderColor: layers[l.key] ? 'rgba(196,138,90,0.45)' : 'rgba(235,228,214,0.12)',
                background: layers[l.key] ? 'rgba(196,138,90,0.14)' : 'rgba(9,10,12,0.5)',
                color: layers[l.key] ? '#eae3d2' : '#8c887e',
              }}
            >
              <span>{es ? l.es : l.en}</span>
              <span className="font-mono text-[8.5px]">{layers[l.key] ? 'ON' : 'OFF'}</span>
            </button>
          ))}
        </aside>
      )}

      {sunOpen && (
        <aside className="hq-cad-frame px-3 py-2 w-[210px]" style={{ position: 'absolute', bottom: 72, left: '50%', transform: 'translateX(-50%)', zIndex: 22 }}>
          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-[#c48a5a] mb-1">
            <span>{es ? 'Sol' : 'Sun'}</span>
            <span className="text-[#eae3d2]">{Math.floor(hour)}:{Math.round((hour % 1) * 60).toString().padStart(2, '0')}</span>
          </div>
          <input
            type="range" min={7} max={18.5} step={0.1} value={hour}
            onChange={(e) => {
              const v = Number(e.target.value);
              setHour(v);
              sceneRef.current?.sunlight(v);
            }}
            className="w-full accent-[#c48a5a]"
          />
        </aside>
      )}

      <nav
        className="hq-cad-frame flex items-center gap-1 px-2 py-1.5"
        style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 20, maxWidth: 'calc(100vw - 24px)', overflowX: 'auto' }}
      >
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setWalking(false);
              setPreset(p.id);
              sceneRef.current?.preset(p.id);
            }}
            className="px-2 py-1 font-mono text-[9.5px] border whitespace-nowrap"
            style={{
              borderColor: !walking && preset === p.id ? '#c48a5a' : 'rgba(235,228,214,0.16)',
              background: !walking && preset === p.id ? 'rgba(196,138,90,0.22)' : 'rgba(9,10,12,0.72)',
              color: '#eae3d2',
            }}
          >
            {es ? p.es : p.en}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            const next = !walking;
            setWalking(next);
            sceneRef.current?.visit(next ? 'walk' : 'orbit');
          }}
          className="flex items-center gap-1 px-2 py-1 font-mono text-[9.5px] border whitespace-nowrap"
          style={{
            borderColor: walking ? '#c48a5a' : 'rgba(235,228,214,0.16)',
            background: walking ? 'rgba(196,138,90,0.22)' : 'rgba(9,10,12,0.72)',
            color: '#eae3d2',
          }}
        >
          <Footprints size={11} /> {es ? 'Recorrer' : 'Walk'}
        </button>
        <button
          type="button"
          onClick={() => setLayersOpen((o) => !o)}
          className="flex items-center gap-1 px-2 py-1 font-mono text-[9.5px] border whitespace-nowrap"
          style={{
            borderColor: layersOpen ? '#c48a5a' : 'rgba(235,228,214,0.16)',
            background: layersOpen ? 'rgba(196,138,90,0.22)' : 'rgba(9,10,12,0.72)',
            color: '#eae3d2',
          }}
        >
          <Layers size={11} /> {es ? 'Capas' : 'Layers'}
        </button>
        <button
          type="button"
          onClick={() => setSunOpen((o) => !o)}
          className="flex items-center gap-1 px-2 py-1 font-mono text-[9.5px] border whitespace-nowrap"
          style={{
            borderColor: sunOpen ? '#c48a5a' : 'rgba(235,228,214,0.16)',
            background: sunOpen ? 'rgba(196,138,90,0.22)' : 'rgba(9,10,12,0.72)',
            color: '#eae3d2',
          }}
        >
          <Sun size={11} />
        </button>
        <button
          type="button"
          onClick={() => {
            setWalking(false);
            setPreset('orbit');
            sceneRef.current?.preset('orbit');
          }}
          className="flex items-center px-1.5 py-1 font-mono text-[9.5px] border text-[#8c887e] hover:text-[#eae3d2]"
          style={{ borderColor: 'rgba(235,228,214,0.16)', background: 'rgba(9,10,12,0.72)' }}
          aria-label={es ? 'Restablecer vista' : 'Reset view'}
        >
          <RotateCcw size={11} />
        </button>
      </nav>
    </div>
  );
}

export const Barcelona3DScreen: React.FC<ModernVisitProps> = (props) => (
  <ModernVisitBase {...props} wright={false} />
);

export const Fallingwater3DScreen: React.FC<ModernVisitProps> = (props) => (
  <ModernVisitBase {...props} wright={true} />
);

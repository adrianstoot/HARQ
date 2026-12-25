import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Footprints, Layers, RotateCcw, Ruler, ScanLine, Scissors, Sun } from 'lucide-react';
import { WORKS } from '@/data/catalog';
import type { AppSettings, Work3DId } from '@/types/harq';
import type { SectionBoxBounds, SectionBoxState } from '@/modules/monument/SectionBox';

export interface ArchvizHotspot {
  id: string;
  labelEs: string;
  labelEn: string;
  pos: [number, number, number];
  lookAt?: [number, number, number];
  detailEs: string;
  detailEn: string;
}

export interface ArchvizLayerDef {
  key: string;
  es: string;
  en: string;
}

export interface ArchvizSceneController {
  readonly sectionBox: { fullBounds: SectionBoxBounds };
  setLayerVisible(key: string, visible: boolean): void;
  setExploded(v: number): void;
  setScaleVisible(v: boolean): void;
  setWalking(v: boolean): void;
  setTouchMove(x: number, y: number): void;
  setScanXRay(v: boolean): void;
  setSectionEnabled(on: boolean): void;
  setSectionBounds(patch: Partial<SectionBoxBounds>): void;
  setSectionInverted(inv: boolean): void;
  resetSection(): void;
  getSectionState(): SectionBoxState;
  resetView(): void;
  focusHotspot?(pos: [number, number, number], target?: [number, number, number]): void;
  setSunAngle?(hourNorm: number): void;
  dispose(): void;
}

interface ShellProps {
  settings: AppSettings;
  workId: Work3DId;
  titleEs: string;
  titleEn: string;
  subtitle: string;
  layers: ArchvizLayerDef[];
  hotspots: ArchvizHotspot[];
  initialHotspotIndex?: number;
  createScene: (container: HTMLElement) => ArchvizSceneController;
  onBackToCatalog: () => void;
}

/**
 * Unified ArchViz Pro CAD Hairline Chrome for every HARQ mandatory 3D studio.
 * Dynamically computes live UNI mandatory 3D coverage directly from WORKS
 * so the pending count automatically decrements with every new monument.
 */
export const ArchvizStudioShell: React.FC<ShellProps> = ({
  settings,
  workId,
  titleEs,
  titleEn,
  subtitle,
  layers,
  hotspots,
  initialHotspotIndex = 0,
  createScene,
  onBackToCatalog,
}) => {
  const es = settings.lang === 'es';
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ArchvizSceneController | null>(null);

  const uniStats = useMemo(() => {
    const mand = WORKS.filter((w) => w.isMandatoryRecognition);
    const done = mand.filter((w) => w.hasInteractive3D).length;
    return { total: mand.length, done, pending: mand.length - done };
  }, []);

  const [exploded, setExploded] = useState(0);
  const [scanOn, setScanOn] = useState(false);
  const [scaleOn, setScaleOn] = useState(false);
  const [walking, setWalking] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);
  const [secOpen, setSecOpen] = useState(false);
  const [sunOpen, setSunOpen] = useState(false);
  const [sunHour, setSunHour] = useState(0.68);
  const [activeSpot, setActiveSpot] = useState<ArchvizHotspot | null>(hotspots[initialHotspotIndex] ?? hotspots[0] ?? null);
  const [vis, setVis] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(layers.map((l) => [l.key, true])),
  );
  const [secFull, setSecFull] = useState<SectionBoxBounds>({ minX: -10, maxX: 10, minY: -2, maxY: 14, minZ: -10, maxZ: 10 });
  const [secState, setSecState] = useState<SectionBoxState>({ enabled: false, inverted: false, minX: -10, maxX: 10, minY: -2, maxY: 14, minZ: -10, maxZ: 10 });

  useEffect(() => {
    if (!hostRef.current) return;
    const sc = createScene(hostRef.current);
    sceneRef.current = sc;
    setSecFull({ ...sc.sectionBox.fullBounds });
    setSecState(sc.getSectionState());
    return () => {
      sc.dispose();
      sceneRef.current = null;
    };
  }, [createScene]);

  const dockBtnStyle = (active: boolean) => ({
    borderColor: active ? '#c48a5a' : 'rgba(235,228,214,0.16)',
    background: active ? 'rgba(196,138,90,0.22)' : 'transparent',
    color: '#eae3d2',
  });

  return (
    <div className="relative flex-1 min-h-0 w-full h-full overflow-hidden bg-[#090a0c]" data-archviz-studio={workId}>
      <div ref={hostRef} className="absolute inset-0" />

      {/* Top-Left CAD Title Plate with LIVE UNI Progress Counter */}
      <div className="hq-cad-frame px-3.5 py-2.5 max-w-[320px]" style={{ position: 'absolute', top: 16, left: 16, zIndex: 20 }}>
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <button
            type="button"
            onClick={onBackToCatalog}
            className="text-[#c48a5a] hover:text-[#eae3d2] flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-wider"
          >
            <ArrowLeft size={12} /> {es ? 'Obras' : 'Works'}
          </button>
          <span className="text-[#8c887e] font-mono text-[9px]" data-uni-progress>
            · UNI {uniStats.done}/{uniStats.total} ({uniStats.pending} {es ? 'pend.' : 'left'})
          </span>
        </div>
        <h1 className="font-serif text-[18px] text-[#eae3d2] m-0 leading-tight">
          {es ? titleEs : titleEn}
        </h1>
        <div className="font-mono text-[9.5px] text-[#8c887e] mt-0.5">{subtitle}</div>
      </div>

      {/* Hotspots card (Bottom-Left) */}
      {hotspots.length > 0 && (
        <div className="hq-cad-frame p-2.5 max-w-[278px]" style={{ position: 'absolute', bottom: 72, left: 16, zIndex: 20 }}>
          <div className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#c48a5a] mb-1.5">
            {es ? 'Puntos arquitectónicos' : 'Architectural points'}
          </div>
          <div className="flex flex-wrap gap-1 mb-2">
            {hotspots.map((hs, i) => (
              <button
                key={hs.id}
                type="button"
                onClick={() => {
                  setActiveSpot(hs);
                  if (!walking) sceneRef.current?.focusHotspot?.(hs.pos, hs.lookAt);
                }}
                className="px-2 py-0.5 font-mono text-[9px] rounded-[2px] border transition-colors"
                style={{
                  borderColor: activeSpot?.id === hs.id ? '#c48a5a' : 'rgba(235,228,214,0.16)',
                  background: activeSpot?.id === hs.id ? 'rgba(196,138,90,0.22)' : 'rgba(9,10,12,0.72)',
                  color: '#eae3d2',
                }}
              >
                0{i + 1}
              </button>
            ))}
          </div>
          {activeSpot && (
            <>
              <div className="text-[11px] text-[#eae3d2] font-medium">{es ? activeSpot.labelEs : activeSpot.labelEn}</div>
              <p className="text-[10px] text-[#8c887e] mt-0.5 leading-snug m-0">{es ? activeSpot.detailEs : activeSpot.detailEn}</p>
            </>
          )}
        </div>
      )}

      {/* Layers / Exploded Drawer */}
      {layersOpen && (
        <aside className="hq-cad-frame p-3 w-[238px] space-y-2" style={{ position: 'absolute', top: 16, right: 16, zIndex: 20 }}>
          <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#c48a5a]">
            {es ? 'Capas & Despiece' : 'Layers & Explode'}
          </div>
          <label className="block font-mono text-[9.5px] text-[#8c887e]">
            {es ? 'Separación vertical' : 'Explode'}: {Math.round(exploded * 100)}%
            <input
              type="range" min={0} max={1} step={0.02} value={exploded}
              onChange={(e) => { const v = Number(e.target.value); setExploded(v); sceneRef.current?.setExploded(v); }}
              className="w-full accent-[#c48a5a] mt-1"
            />
          </label>
          <div className="space-y-1">
            {layers.map((l) => (
              <button
                key={l.key}
                type="button"
                onClick={() => {
                  const next = !vis[l.key];
                  setVis((p) => ({ ...p, [l.key]: next }));
                  sceneRef.current?.setLayerVisible(l.key, next);
                }}
                className="w-full flex items-center justify-between px-2 py-1 text-[10px] rounded-[2px] border"
                style={{
                  borderColor: vis[l.key] ? 'rgba(196,138,90,0.45)' : 'rgba(235,228,214,0.12)',
                  background: vis[l.key] ? 'rgba(196,138,90,0.14)' : 'rgba(9,10,12,0.5)',
                  color: vis[l.key] ? '#eae3d2' : '#8c887e',
                }}
              >
                <span>{es ? l.es : l.en}</span>
                <span className="font-mono text-[8.5px]">{vis[l.key] ? 'ON' : 'OFF'}</span>
              </button>
            ))}
          </div>
        </aside>
      )}

      {/* 6-Plane CAD SectionBox Drawer */}
      {secOpen && (
        <aside className="hq-cad-frame p-3 w-[248px] space-y-1.5" style={{ position: 'absolute', bottom: 72, right: 16, zIndex: 20 }}>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#c48a5a]">
              {es ? 'Caja de sección (±XYZ)' : 'Section Box'}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => {
                  const inv = !secState.inverted;
                  sceneRef.current?.setSectionInverted(inv);
                  setSecState((s) => ({ ...s, inverted: inv }));
                }}
                className="px-1.5 py-0.5 font-mono text-[8.5px] border border-[rgba(235,228,214,0.2)] text-[#eae3d2]"
              >
                {secState.inverted ? 'INV' : 'EXT'}
              </button>
              <button
                type="button"
                onClick={() => {
                  sceneRef.current?.resetSection();
                  if (sceneRef.current) setSecState(sceneRef.current.getSectionState());
                }}
                className="px-1.5 py-0.5 font-mono text-[8.5px] border border-[rgba(235,228,214,0.2)] text-[#8c887e]"
              >
                Reset
              </button>
            </div>
          </div>
          {(['minX', 'maxX', 'minY', 'maxY', 'minZ', 'maxZ'] as const).map((k) => {
            const min = k.startsWith('min') ? secFull[k] : secFull[k.replace('max', 'min') as keyof SectionBoxBounds];
            const max = k.startsWith('max') ? secFull[k] : secFull[k.replace('min', 'max') as keyof SectionBoxBounds];
            return (
              <label key={k} className="block font-mono text-[8.5px] text-[#8c887e]">
                {k.replace('min', '−').replace('max', '+')}: {secState[k].toFixed(1)} m
                <input
                  type="range" min={min} max={max} step={0.1} value={secState[k]}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    sceneRef.current?.setSectionBounds({ [k]: val });
                    setSecState((s) => ({ ...s, enabled: true, [k]: val }));
                  }}
                  className="w-full accent-[#c48a5a]"
                />
              </label>
            );
          })}
        </aside>
      )}

      {/* Touch D-pad while walking on mobile */}
      {walking && (
        <div
          className="grid grid-cols-3 gap-1 md:hidden"
          style={{ position: 'absolute', bottom: 72, right: 16, zIndex: 25 }}
          aria-label="Controles táctiles"
        >
          <span />
          <button
            type="button"
            onPointerDown={() => sceneRef.current?.setTouchMove(0, 1)}
            onPointerUp={() => sceneRef.current?.setTouchMove(0, 0)}
            onPointerCancel={() => sceneRef.current?.setTouchMove(0, 0)}
            className="w-10 h-10 bg-[rgba(9,10,12,0.78)] border border-[#c48a5a] text-[#eae3d2] font-mono text-[12px]"
          >
            ▲
          </button>
          <span />
          <button
            type="button"
            onPointerDown={() => sceneRef.current?.setTouchMove(-1, 0)}
            onPointerUp={() => sceneRef.current?.setTouchMove(0, 0)}
            onPointerCancel={() => sceneRef.current?.setTouchMove(0, 0)}
            className="w-10 h-10 bg-[rgba(9,10,12,0.78)] border border-[#c48a5a] text-[#eae3d2] font-mono text-[12px]"
          >
            ◀
          </button>
          <button
            type="button"
            onPointerDown={() => sceneRef.current?.setTouchMove(0, -1)}
            onPointerUp={() => sceneRef.current?.setTouchMove(0, 0)}
            onPointerCancel={() => sceneRef.current?.setTouchMove(0, 0)}
            className="w-10 h-10 bg-[rgba(9,10,12,0.78)] border border-[#c48a5a] text-[#eae3d2] font-mono text-[12px]"
          >
            ▼
          </button>
          <button
            type="button"
            onPointerDown={() => sceneRef.current?.setTouchMove(1, 0)}
            onPointerUp={() => sceneRef.current?.setTouchMove(0, 0)}
            onPointerCancel={() => sceneRef.current?.setTouchMove(0, 0)}
            className="w-10 h-10 bg-[rgba(9,10,12,0.78)] border border-[#c48a5a] text-[#eae3d2] font-mono text-[12px]"
          >
            ▶
          </button>
        </div>
      )}

      {/* Live Solar Path Dial (optional per scene env handle) */}
      {sunOpen && (
        <aside className="hq-cad-frame px-3 py-2 w-[210px]" style={{ position: 'absolute', bottom: 72, left: '50%', transform: 'translateX(-50%)', zIndex: 22 }}>
          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-[#c48a5a] mb-1">
            <span>{es ? 'Línea solar' : 'Solar angle'}</span>
            <span className="text-[#eae3d2]">{Math.round(6 + sunHour * 13)}:00</span>
          </div>
          <input
            type="range"
            min={0.08}
            max={0.92}
            step={0.02}
            value={sunHour}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSunHour(v);
              sceneRef.current?.setSunAngle?.(v);
            }}
            className="w-full accent-[#c48a5a]"
          />
        </aside>
      )}

      {/* Bottom Center CAD Tool Dock */}
      <nav
        className="hq-cad-frame flex items-center gap-1.5 px-2.5 py-1.5"
        style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 20, maxWidth: 'calc(100vw - 24px)', overflowX: 'auto' }}
      >
        <button type="button" onClick={() => setLayersOpen((o) => !o)} className="flex items-center gap-1 px-2.5 py-1 font-mono text-[9.5px] rounded-[2px] border whitespace-nowrap" style={dockBtnStyle(layersOpen)}>
          <Layers size={12} /> {es ? 'Capas' : 'Layers'}
        </button>
        <button
          type="button"
          onClick={() => {
            const next = !secOpen;
            setSecOpen(next);
            sceneRef.current?.setSectionEnabled(next);
            if (sceneRef.current) setSecState(sceneRef.current.getSectionState());
          }}
          className="flex items-center gap-1 px-2.5 py-1 font-mono text-[9.5px] rounded-[2px] border whitespace-nowrap"
          style={dockBtnStyle(secOpen)}
        >
          <Scissors size={12} /> {es ? 'Caja' : 'Section'}
        </button>
        <button
          type="button"
          onClick={() => { const n = !scanOn; setScanOn(n); sceneRef.current?.setScanXRay(n); }}
          className="flex items-center gap-1 px-2.5 py-1 font-mono text-[9.5px] rounded-[2px] border whitespace-nowrap"
          style={dockBtnStyle(scanOn)}
        >
          <ScanLine size={12} /> {es ? 'Rayos X' : 'X-Ray'}
        </button>
        <button
          type="button"
          onClick={() => { const n = !scaleOn; setScaleOn(n); sceneRef.current?.setScaleVisible(n); }}
          className="flex items-center gap-1 px-2.5 py-1 font-mono text-[9.5px] rounded-[2px] border whitespace-nowrap"
          style={dockBtnStyle(scaleOn)}
        >
          <Ruler size={12} /> 1,75 m
        </button>
        <button
          type="button"
          onClick={() => { const n = !walking; setWalking(n); sceneRef.current?.setWalking(n); }}
          className="flex items-center gap-1 px-2.5 py-1 font-mono text-[9.5px] rounded-[2px] border whitespace-nowrap"
          style={dockBtnStyle(walking)}
        >
          <Footprints size={12} /> {es ? 'Recorrer' : 'Walk'}
        </button>
        <button
          type="button"
          onClick={() => setSunOpen((o) => !o)}
          className="flex items-center gap-1 px-2.5 py-1 font-mono text-[9.5px] rounded-[2px] border whitespace-nowrap"
          style={dockBtnStyle(sunOpen)}
          title={es ? 'Control solar en tiempo real' : 'Real-time solar angle'}
        >
          <Sun size={12} /> {es ? 'Sol' : 'Sun'}
        </button>
        <button
          type="button"
          title={es ? 'Restablecer vista orbital' : 'Reset orbit view'}
          onClick={() => { setWalking(false); sceneRef.current?.resetView(); }}
          className="flex items-center gap-1 px-2 py-1 font-mono text-[9.5px] rounded-[2px] border whitespace-nowrap text-[#8c887e] hover:text-[#eae3d2]"
          style={dockBtnStyle(false)}
        >
          <RotateCcw size={12} />
        </button>
      </nav>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Footprints, Layers, Ruler, ScanLine, Scissors } from 'lucide-react';
import { WORKS } from '@/data/catalog';
import type { AppSettings, Work3DId } from '@/types/harq';
import { AthenaNikeScene, NIKE_HOTSPOTS, type NikeHotspot } from '@/three/athenaNike/AthenaNikeScene';
import type { SectionBoxBounds, SectionBoxState } from '@/modules/monument/SectionBox';

interface Props {
  settings: AppSettings;
  onBackToCatalog: () => void;
  onSwitchWork?: (id: Work3DId) => void;
}

const LAYER_LABELS: Array<{ key: 'bastion' | 'crepidoma' | 'columns' | 'cella' | 'entablature' | 'roof'; es: string; en: string }> = [
  { key: 'bastion', es: 'Bastión y altar', en: 'Bastion & altar' },
  { key: 'crepidoma', es: 'Estilóbato (3 gradas)', en: 'Stylobate' },
  { key: 'columns', es: '8 columnas jónicas', en: '8 Ionic columns' },
  { key: 'cella', es: 'Cella y bronce', en: 'Cella & bronze' },
  { key: 'entablature', es: 'Friso y entablamento', en: 'Frieze & entablature' },
  { key: 'roof', es: 'Frontones y cubierta', en: 'Pediments & roof' },
];

export const AthenaNike3DScreen: React.FC<Props> = ({ settings, onBackToCatalog }) => {
  const es = settings.lang === 'es';
  const uniMand = WORKS.filter((w) => w.isMandatoryRecognition);
  const uniDone = uniMand.filter((w) => w.hasInteractive3D).length;
  const uniPending = uniMand.length - uniDone;
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<AthenaNikeScene | null>(null);

  const [exploded, setExploded] = useState(0);
  const [scanOn, setScanOn] = useState(false);
  const [scaleOn, setScaleOn] = useState(false);
  const [walking, setWalking] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);
  const [secOpen, setSecOpen] = useState(false);
  const [activeSpot, setActiveSpot] = useState<NikeHotspot | null>(NIKE_HOTSPOTS[1]);
  const [vis, setVis] = useState({ bastion: true, crepidoma: true, columns: true, cella: true, entablature: true, roof: true });
  const [secFull, setSecFull] = useState<SectionBoxBounds>({ minX: -7, maxX: 7, minY: -5, maxY: 10, minZ: -7, maxZ: 9 });
  const [secState, setSecState] = useState<SectionBoxState>({ enabled: false, inverted: false, minX: -7, maxX: 7, minY: -5, maxY: 10, minZ: -7, maxZ: 9 });

  useEffect(() => {
    if (!hostRef.current) return;
    const sc = new AthenaNikeScene(hostRef.current);
    sceneRef.current = sc;
    setSecFull({ ...sc.sectionBox.fullBounds });
    setSecState(sc.getSectionState());
    return () => {
      sc.dispose();
      sceneRef.current = null;
    };
  }, []);

  return (
    <div className="relative flex-1 min-h-0 w-full h-full overflow-hidden bg-[#090a0c]" data-athena-nike-studio>
      <div ref={hostRef} className="absolute inset-0" />

      {/* Top-Left Title Plate */}
      <div className="hq-cad-frame px-3.5 py-2.5 max-w-[300px]" style={{ position: 'absolute', top: 16, left: 16, zIndex: 20 }}>
        <div className="flex items-center gap-2 mb-1">
          <button type="button" onClick={onBackToCatalog} className="text-[#c48a5a] hover:text-[#eae3d2] flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-wider">
            <ArrowLeft size={12} /> {es ? 'Obras' : 'Works'}
          </button>
          <span className="text-[#8c887e] font-mono text-[9px]" data-uni-progress>
            · UNI {uniDone}/{uniMand.length} ({uniPending} {es ? 'pend.' : 'left'})
          </span>
        </div>
        <h1 className="font-serif text-[18px] text-[#eae3d2] m-0 leading-tight">
          {es ? 'Templo de Atenea Niké' : 'Temple of Athena Nike'}
        </h1>
        <div className="font-mono text-[9.5px] text-[#8c887e] mt-0.5">
          Calícrates · 427–424 a.C. · 8,27 × 5,44 m
        </div>
      </div>

      {/* Hotspots selector card */}
      <div className="hq-cad-frame p-2.5 max-w-[270px]" style={{ position: 'absolute', bottom: 72, left: 16, zIndex: 20 }}>
        <div className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#c48a5a] mb-1.5">
          {es ? 'Puntos arquitectónicos' : 'Architectural points'}
        </div>
        <div className="flex flex-wrap gap-1 mb-2">
          {NIKE_HOTSPOTS.map((hs, i) => (
            <button
              key={hs.id}
              type="button"
              onClick={() => setActiveSpot(hs)}
              className="px-2 py-0.5 font-mono text-[9px] rounded-[2px] border transition-colors"
              style={{
                borderColor: activeSpot?.id === hs.id ? '#c48a5a' : 'rgba(235,228,214,0.16)',
                background: activeSpot?.id === hs.id ? 'rgba(196,138,90,0.22)' : 'rgba(9,10,12,0.7)',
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

      {/* Layers / Exploded Drawer */}
      {layersOpen && (
        <aside className="hq-cad-frame p-3 w-[230px] space-y-2" style={{ position: 'absolute', top: 16, right: 16, zIndex: 20 }}>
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
            {LAYER_LABELS.map((l) => (
              <button
                key={l.key}
                type="button"
                onClick={() => {
                  const next = !vis[l.key];
                  setVis((p) => ({ ...p, [l.key]: next }));
                  sceneRef.current?.setLayerVisible(l.key, next);
                }}
                className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-mono rounded-[2px] border"
                style={{
                  borderColor: vis[l.key] ? 'rgba(196,138,90,0.48)' : 'rgba(235,228,214,0.12)',
                  color: vis[l.key] ? '#eae3d2' : '#8c887e',
                }}
              >
                <span>{es ? l.es : l.en}</span>
                <span>{vis[l.key] ? 'ON' : 'OFF'}</span>
              </button>
            ))}
          </div>
        </aside>
      )}

      {/* Free 6-Plane SectionBox */}
      {secOpen && (
        <aside className="hq-cad-frame hq-secbox-panel" style={{ position: 'absolute', top: layersOpen ? 290 : 16 }}>
          <div className="hq-secbox-head">
            <span>+ {es ? 'Caja 6 planos' : '6-Plane Box'}</span>
          </div>
          {([
            ['+X', 'maxX', secFull.minX, secFull.maxX, secState.maxX],
            ['−X', 'minX', secFull.minX, secFull.maxX, secState.minX],
            ['+Y', 'maxY', secFull.minY, secFull.maxY, secState.maxY],
            ['−Y', 'minY', secFull.minY, secFull.maxY, secState.minY],
            ['+Z', 'maxZ', secFull.minZ, secFull.maxZ, secState.maxZ],
            ['−Z', 'minZ', secFull.minZ, secFull.maxZ, secState.minZ],
          ] as const).map(([lbl, key, minV, maxV, val]) => (
            <label key={key} className="hq-secbox-row">
              <span>{lbl}</span>
              <input type="range" min={minV} max={maxV} step={0.2} value={val} onChange={(e) => {
                sceneRef.current?.setSectionBounds({ [key]: Number(e.target.value) });
                if (sceneRef.current) setSecState(sceneRef.current.getSectionState());
              }} />
              <strong>{val.toFixed(1)}m</strong>
            </label>
          ))}
          <div className="hq-secbox-actions">
            <button type="button" className="hq-secbox-btn" data-active={secState.inverted} onClick={() => {
              sceneRef.current?.setSectionInverted(!secState.inverted);
              if (sceneRef.current) setSecState(sceneRef.current.getSectionState());
            }}>{es ? 'Invertir' : 'Invert'}</button>
            <button type="button" className="hq-secbox-btn" onClick={() => {
              sceneRef.current?.resetSection();
              if (sceneRef.current) setSecState(sceneRef.current.getSectionState());
            }}>{es ? 'Reset' : 'Reset'}</button>
          </div>
        </aside>
      )}

      {/* Touch Virtual D-Pad when walking on mobile */}
      {walking && (
        <div className="absolute bottom-16 right-4 z-20 flex flex-col items-center gap-1 md:hidden">
          <button type="button" className="hq-secbox-btn" onPointerDown={() => sceneRef.current?.setTouchMove(0, 1)} onPointerUp={() => sceneRef.current?.setTouchMove(0, 0)} onPointerLeave={() => sceneRef.current?.setTouchMove(0, 0)}>▲</button>
          <div className="flex gap-1">
            <button type="button" className="hq-secbox-btn" onPointerDown={() => sceneRef.current?.setTouchMove(-1, 0)} onPointerUp={() => sceneRef.current?.setTouchMove(0, 0)}>◀</button>
            <button type="button" className="hq-secbox-btn" onPointerDown={() => sceneRef.current?.setTouchMove(0, -1)} onPointerUp={() => sceneRef.current?.setTouchMove(0, 0)}>▼</button>
            <button type="button" className="hq-secbox-btn" onPointerDown={() => sceneRef.current?.setTouchMove(1, 0)} onPointerUp={() => sceneRef.current?.setTouchMove(0, 0)}>▶</button>
          </div>
        </div>
      )}

      {/* Clean Bottom CAD Control Dock */}
      <nav className="hq-cad-frame flex items-center gap-1.5 px-2 py-1.5" style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 20 }}>
        <button type="button" className="hq-secbox-btn flex items-center gap-1" data-active={layersOpen} onClick={() => setLayersOpen((v) => !v)}>
          <Layers size={12} /> {es ? 'Capas' : 'Layers'}
        </button>
        <button type="button" className="hq-secbox-btn flex items-center gap-1" data-active={secOpen} onClick={() => {
          const n = !secOpen; setSecOpen(n); sceneRef.current?.setSectionEnabled(n);
          if (sceneRef.current) setSecState(sceneRef.current.getSectionState());
        }}>
          <Scissors size={12} /> {es ? 'Caja' : 'Box'}
        </button>
        <button type="button" className="hq-secbox-btn flex items-center gap-1" data-active={scanOn} onClick={() => {
          const n = !scanOn; setScanOn(n); sceneRef.current?.setScanXRay(n);
        }}>
          <ScanLine size={12} /> {es ? 'Rayos X' : 'X-Ray'}
        </button>
        <button type="button" className="hq-secbox-btn flex items-center gap-1" data-active={scaleOn} onClick={() => {
          const n = !scaleOn; setScaleOn(n); sceneRef.current?.setScaleVisible(n);
        }}>
          <Ruler size={12} /> 1,75 m
        </button>
        <button type="button" className="hq-secbox-btn flex items-center gap-1" data-active={walking} onClick={() => {
          const n = !walking; setWalking(n); sceneRef.current?.setWalking(n);
        }}>
          <Footprints size={12} /> {es ? 'Recorrer' : 'Walk'}
        </button>
      </nav>
    </div>
  );
};

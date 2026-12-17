import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Columns2, Crosshair, Layers3, Minus, Plus } from 'lucide-react';
import type { Language, WorkItem } from '@/types/harq';
import { t } from '@/data/translations';
import type { CityStudy, Position } from '@/data/cities';
import { MapCredit } from '@/components/ui/MapCredit';

interface MapProps {
  study: CityStudy;
  index: number;
  visible: WorkItem[];
  lang: Language;
  active?: string;
  initialWork?: WorkItem;
  inspect: (w: WorkItem) => void;
  onHover: (id?: string) => void;
  comparing: boolean;
  onCompare: () => void;
}

const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

// Local Web Mercator origin and extent of the OpenMapTiles extract, at z14 and 4096 units per tile.
const width = 6 * 4096, height = 5 * 4096;
function project([lng, lat]: Position) {
  return {
    x: ((lng + 180) / 360 * 16384 - 7878) * 4096,
    y: ((1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) * 8192 - 6541) * 4096,
  };
}

// Leaders spread close neighbours apart while preserving their surveyed point on the base map.
const pins: Record<string, [number, number, string]> = {
  'bab-oudaia': [-54, -10, 'Bab Oudaïa'],
  'kasbah-udayas': [48, -12, 'Oudayas'],
  'medina-rabat': [-39, -25, 'Medina'],
  'muralla-andalusi': [30, 30, 'Bab Chellah'],
  'bab-el-had': [-50, 0, 'Bab el-Had'],
  'bab-er-rouah': [-43, -30, 'Bab er-Rouah'],
  'torre-hassan': [-40, -26, 'Hassan'],
  'mausoleo-mohammed-v': [35, 38, 'Mohammed V'],
  'gran-teatro-rabat': [43, -24, 'Gran Teatro'],
  'chellah-sala': [46, -26, 'Sala Colonia'],
  'chellah-merini': [-47, 10, 'Chellah'],
};

const labels: [string, Position, number, number][] = [
  ['SALÉ', [-6.8103,34.034], 0, 0],
  ['VILLE NOUVELLE', [-6.8305,34.0169], 4, -18],
  ['HABOUS', [-6.84695,34.0128], 4, -18],
  ['JARDIN D’ESSAIS', [-6.8475,34.0071], 4, 17],
  ['DAR EL-MAKHZEN', [-6.83245,34.0073], 3, -18],
  ['BOUREGREG', [-6.8115,34.0134], 0, -74],
  ['ATLÁNTICO', [-6.8529,34.0314], 0, -32],
];

export function CityMap({ study, index, visible, lang, active, initialWork, inspect, onHover, comparing, onCompare }: MapProps) {
  const es = lang === 'es';
  const frame = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 960, h: 700 });
  const origin = project(study.centre);
  const [view, setView] = useState(() => initialWork
    ? { ...project([initialWork.lng, initialWork.lat]), zoom: 2 }
    : { ...origin, zoom: 1 });
  const drag = useRef<{ x: number; y: number; left: number; top: number }>();
  const [split, setSplit] = useState(50);
  const [previous, setPrevious] = useState(Math.max(0, index - 2));
  const [layers, setLayers] = useState({ streets: true, areas: true, lines: true, labels: true, pins: true });
  const [showLayers, setShowLayers] = useState(false);
  const layerButton = useRef<HTMLDivElement>(null);
  const base = Math.max(size.w / width, size.h / height, Math.min(size.w / 11000, size.h / 8550));
  const scale = base * view.zoom;
  const halfW = size.w / (scale * 2), halfH = size.h / (scale * 2);
  const cx = clamp(view.x, halfW, width - halfW), cy = clamp(view.y, halfH, height - halfH);
  const left = size.w / 2 - cx * scale, top = size.h / 2 - cy * scale;
  const screen = (coords: Position) => {
    const { x, y } = project(coords);
    return { x: left + x * scale, y: top + y * scale };
  };

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!showLayers) return;
    const close = (e: PointerEvent) => { if (!layerButton.current?.contains(e.target as Node)) setShowLayers(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [showLayers]);

  function zoomBy(factor: number, dx = 0, dy = 0) {
    const zoom = clamp(view.zoom * factor, 1, 6);
    const shift = (1 / view.zoom - 1 / zoom) / base;
    setView({ x: cx + dx * shift, y: cy + dy * shift, zoom });
  }
  const metres = 40075016.69 * Math.cos(study.centre[1] * Math.PI / 180) / (16384 * 4096);
  const ruler = [1000, 500, 250, 100, 50, 25].find(m => m * scale / metres < 118) ?? 25;
  const before = previous === index ? (index === 0 ? 1 : index - 1) : previous;
  const layerNames = {
    streets: es ? 'Viario actual' : 'Present streets',
    areas: es ? 'Ámbitos urbanos' : 'Urban areas',
    lines: es ? 'Murallas y ejes' : 'Walls and routes',
    labels: es ? 'Topónimos' : 'Place names',
    pins: es ? 'Monumentos' : 'Landmarks',
  };

  function overlay(i: number, side?: 'left' | 'right') {
    const style = side && { clipPath: side === 'left' ? 'inset(0 ' + (100 - split) + '% 0 0)' : 'inset(0 0 0 ' + split + '%)' };
    return (
      <div className="city-overlay" style={style} key={side ?? 'single'}>
        <svg width="100%" height="100%" aria-hidden>
          <defs>
            <pattern id={'hatch-' + i} patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(35)">
              <path d="M0 0V6" stroke="var(--map-ink)" opacity=".55" strokeWidth="1.8" />
            </pattern>
          </defs>
          {study.traces.map(trace => {
            const line = trace.type === 'wall' || trace.type === 'axis';
            if (i < trace.from || (trace.through != null && i > trace.through) || !(line ? layers.lines : layers.areas)) return null;
            const points = trace.points.map(coords => {
              const { x, y } = screen(coords);
              return x + ',' + y;
            }).join(' ');
            return (
              <g key={trace.name} className={'city-trace ' + trace.type + (i === trace.from ? ' focus' : '')}>
                <title>{trace.name}</title>
                {line ? <polyline points={points} /> : <>
                  <polygon points={points} />
                  <polygon points={points} fill={'url(#hatch-' + i + ')'} stroke="none" />
                </>}
              </g>
            );
          })}
          {layers.labels && labels.map(([label, point, from, angle]) => {
            if (i < from) return null;
            const { x, y } = screen(point);
            return (
              <text className={from === 0 ? 'geo' : ''} key={label} textAnchor="middle"
                transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ')'}>
                {!es && label === 'ATLÁNTICO' ? 'ATLANTIC' : label}
              </text>
            );
          })}
        </svg>
      </div>
    );
  }

  return (
    <section className="city-map">
      <div ref={frame} className="city-viewport" tabIndex={0} role="region" aria-label={es ? 'Mapa de Rabat' : 'Rabat map'}
        onKeyDown={e => {
          if (e.target !== e.currentTarget) return;
          const n = 75 / scale;
          if (e.key === '+' || e.key === '=') zoomBy(1.3);
          if (e.key === '-') zoomBy(1/1.3);
          if (e.key === 'Home') setView({ ...origin, zoom: 1 });
          if (e.key === 'ArrowLeft') setView({ ...view, x: cx - n });
          if (e.key === 'ArrowRight') setView({ ...view, x: cx + n });
          if (e.key === 'ArrowDown') setView({ ...view, y: cy + n });
          if (e.key === 'ArrowUp') setView({ ...view, y: cy - n });
        }}
        onWheel={e => {
          const box = e.currentTarget.getBoundingClientRect();
          zoomBy(Math.exp(clamp(-e.deltaY, -160, 160) * .002), e.clientX - box.left - size.w/2, e.clientY - box.top - size.h/2);
        }}
        onPointerDown={e => {
          if (e.button !== 0 || !e.isPrimary || (e.target as Element).closest('button,input,select')) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, left: cx, top: cy };
        }}
        onPointerMove={e => {
          const d = drag.current;
          if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          setView({ x: d.left - (e.clientX - d.x) / scale, y: d.top - (e.clientY - d.y) / scale, zoom: view.zoom });
        }}
        onLostPointerCapture={() => { drag.current = undefined; }}>
        <div className="city-basemap" style={{ width: width * scale, height: height * scale, left, top }}>
          <img alt="" src={'assets/cities/' + study.id + '-coast.svg'} />
          {layers.streets && <img alt="" className="city-streets" src={'assets/cities/' + study.id + '-streets.svg'} />}
        </div>
        <div className="city-grid" />
        {comparing ? <>{overlay(before, 'left')}{overlay(index, 'right')}</> : overlay(index)}
        {layers.pins && !comparing && visible.map((work, n) => {
          const [dx, dy, label] = pins[work.id] ?? [0, -46, t(work.title, lang)];
          const {x, y} = screen([work.lng, work.lat]);
          const focused = work.id === active;
          const leftwards = dx < 0;
          const title = t(work.title, lang);
          const longLabel = work.id !== 'muralla-andalusi' && (size.h > 585 || n < 2 || view.zoom > 1.4);
          const fits = leftwards ? x + dx > 145 : x + dx < size.w - 145;
          return (
            <div key={work.id} className={'city-anchor' + (focused ? ' current' : '')} style={{ left: x, top: y }}>
              <svg width="1" height="1" overflow="visible" aria-hidden>
                <path d={'M0 0L' + dx + ' ' + dy} fill="none" stroke="currentColor" strokeWidth="1.2" />
                <circle r="3.2" fill="currentColor" stroke="#101720" strokeWidth="1.3" />
              </svg>
              <button onClick={() => inspect(work)} title={title} aria-label={title} aria-pressed={focused}
                style={{ left: dx, top: dy }} onFocus={() => onHover(work.id)} onBlur={() => onHover()}
                onMouseEnter={() => onHover(work.id)} onMouseLeave={() => onHover()}>
                <img alt="" draggable={false} src={'assets/miniatures3d/' + work.id + '.webp'} />
                <b>{String(n + 1).padStart(2, '0')}</b>
                {layers.labels && fits && (focused || longLabel) && <span className={leftwards ? 'pin-left' : ''}>
                  {!es && work.id === 'gran-teatro-rabat' ? 'Grand Theatre' : label}
                </span>}
              </button>
            </div>
          );
        })}
        {comparing && (
          <>
            <div className="city-split" style={{ left: split + '%' }}><ArrowLeftRight size={34} />
              <input aria-label={es ? 'Deslizar comparación' : 'Slide comparison'} type="range" min="5" max="95" value={split}
                onChange={e => setSplit(Number(e.target.value))} />
            </div>
            <div className="city-pair">
              <select aria-label={es ? 'Etapa izquierda' : 'Left period'} value={before} onChange={e => setPrevious(Number(e.target.value))}>
                {study.periods.map((p, i) => <option value={i} key={i} disabled={i === index}>{t(p.short, lang)} · {t(p.date, lang)}</option>)}
              </select>
              <span>{t(study.periods[index].short, lang)} · {t(study.periods[index].date, lang)}</span>
            </div>
          </>
        )}
      </div>
      <div className="city-tools">
        <button aria-pressed={comparing} onClick={onCompare}><Columns2 size={15}/>{es ? 'Comparar' : 'Compare'}</button>
        <div ref={layerButton}>
          <button aria-expanded={showLayers} onClick={() => setShowLayers(v => !v)}><Layers3 size={15}/>{es ? 'Capas' : 'Layers'}</button>
          {showLayers && <div className="city-options">
            {(Object.keys(layers) as (keyof typeof layers)[]).map(k => (
              <label key={k}><input type="checkbox" checked={layers[k]} disabled={comparing && k === 'pins'}
                onChange={() => setLayers(v => ({ ...v, [k]: !v[k] }))} />{layerNames[k]}</label>
            ))}
          </div>}
        </div>
      </div>
      <div className="city-zoom">
        <div aria-hidden className="city-north">N<i /></div>
        <button disabled={view.zoom >= 6} onClick={() => zoomBy(1.35)} aria-label={es ? 'Acercar' : 'Zoom in'}><Plus size={18}/></button>
        <button disabled={view.zoom <= 1} onClick={() => zoomBy(1/1.35)} aria-label={es ? 'Alejar' : 'Zoom out'}><Minus size={18}/></button>
        <button onClick={() => setView({ ...origin, zoom: 1 })} aria-label={es ? 'Centrar mapa' : 'Reset view'}><Crosshair size={16}/></button>
      </div>
      <div className="city-legend">
        <h3>{es ? 'Trazados aproximados' : 'Approximate extents'}</h3>
        {layers.areas && <span><i />{es ? 'Áreas urbanas' : 'Urban areas'}</span>}
        {layers.lines && <><span><i />{es ? 'Murallas' : 'Walls'}</span><span><i />{es ? 'Ejes' : 'Routes'}</span></>}
        {layers.streets && <span className="city-base-key"><i />{layerNames.streets}</span>}
      </div>
      <div className="city-scale" style={{ width: ruler * scale / metres }}>{ruler} m</div>
      <MapCredit />
    </section>
  );
}

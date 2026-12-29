import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Box, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { Language } from '@/types/harq';
import { archiveUI, folio, useMedia } from './archiveUI';
import { recordText } from './recordText';
import { cycle, orbitDistance, orbitSpring, orbitStyle, orbitWindow } from './orbit';
import './orbit.css';
import './orbitOrganic.css';

export interface Exhibit {
  id: string;
  image: string;
  title: string;
  caption: string;
  period: string;
  number: string;
  badge?: React.ReactNode;
  studio?: string;
}

interface Props {
  lang: Language;
  mode: 'eras' | 'works' | 'authors';
  actionLabel?: string;
  items: Exhibit[];
  current: number;
  stopped: boolean;
  onSelect: (index: number) => void;
  onOpen: () => void;
  onStudio: () => void;
  paused: boolean;
  onPause: () => void;
  onHover: (active: boolean) => void;
  reduced: boolean;
  onInteract: () => void;
}

const SurveyRing = React.memo(({ clipId }: { clipId: string }) => (
  <>
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        <clipPath id={clipId} clipPathUnits="objectBoundingBox">
          <path d="M 0.055,0.035 C 0.22,0.075 0.78,0.075 0.945,0.035 C 0.985,0.035 1,0.11 0.988,0.22 C 0.972,0.40 0.972,0.60 0.988,0.78 C 1,0.89 0.985,0.965 0.945,0.965 C 0.78,0.925 0.22,0.925 0.055,0.965 C 0.015,0.965 0,0.89 0.012,0.78 C 0.028,0.60 0.028,0.40 0.012,0.22 C 0,0.11 0.015,0.035 0.055,0.035 Z" />
        </clipPath>
      </defs>
    </svg>
    <svg className="orbit-ring" viewBox="0 0 1000 500" fill="none" stroke="currentColor" preserveAspectRatio="none" aria-hidden="true">
      <ellipse cx="500" cy="304" rx="455" ry="148" strokeOpacity=".58" strokeWidth=".95" />
      <ellipse cx="500" cy="304" rx="486" ry="172" strokeOpacity=".28" strokeWidth=".6"/>
      <ellipse cx="500" cy="304" rx="430" ry="132" strokeOpacity=".2" strokeWidth=".55"/>
      <ellipse cx="500" cy="296" rx="412" ry="122" strokeOpacity=".16" strokeWidth=".5" transform="rotate(-4 500 296)" />
      {Array.from({ length: 180 }, (_, i) => {
        const a = i * Math.PI / 90, c = Math.cos(a), s = Math.sin(a);
        const length = i % 10 === 0 ? 15 : i % 5 === 0 ? 9 : 4;
        return <line key={i} x1={500 + 455*c} y1={304 + 148*s} x2={500 + (455+length)*c}
          y2={304 + (148+length)*s} strokeWidth=".75" opacity={i % 5 ? .34 : .78} />;
      })}
    </svg>
  </>
));

const ORGANIC_RIM_PATH = 'M 22,14 C 88,30 312,30 378,14 C 394,14 400,44 395,88 C 389,160 389,240 395,312 C 400,356 394,386 378,386 C 312,370 88,370 22,386 C 6,386 0,356 5,312 C 11,240 11,160 5,88 C 0,44 6,14 22,14 Z';

function Plate({ item, portrait }: { item: Exhibit; portrait: boolean }) {
  const [upright, setUpright] = useState(false);
  return <>
    {upright && <img className="orbit-underlay" src={item.image} alt="" draggable={false} />}
    <img className="orbit-photo" data-vertical={upright} src={item.image} alt={item.title} draggable={false}
      decoding="async" onLoad={e => setUpright(!portrait && e.currentTarget.naturalWidth < e.currentTarget.naturalHeight * .95)} />
  </>;
}

export function ArchiveOrbit({ lang, mode, items, current, onSelect, onOpen, onStudio, stopped, actionLabel,
  paused, onPause, onHover, reduced, onInteract }: Props) {
  const ui = archiveUI(lang);
  const compact = useMedia('(max-width: 720px) and (orientation:portrait)');
  const stageRef = useRef<HTMLElement>(null);
  const clipId = 'harqOrganicCardClip-' + useId().replace(/:/g, '');
  const track = useRef<HTMLDivElement>(null);
  const motion = useRef({ current, count: items.length, x: 0, v: 0, frame: 0 });
  const drag = useRef<{
    id: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    speed: number;
    moved: boolean;
    stepPx: number;
  }>();
  const ignoreClick = useRef(false);
  const [dragging, setDragging] = useState(false);

  // Live refs so window-level pointer & wheel listeners never read stale state during continuous spin
  const currentRef = useRef(current);
  const countRef = useRef(items.length);
  const stoppedRef = useRef(stopped);
  const onSelectRef = useRef(onSelect);
  const onInteractRef = useRef(onInteract);
  currentRef.current = current;
  countRef.current = items.length;
  stoppedRef.current = stopped;
  onSelectRef.current = onSelect;
  onInteractRef.current = onInteract;

  const selected = items[current];
  const count = items.length;
  const eras = mode === 'eras';
  const step = (direction: number) => {
    const nextIdx = cycle(currentRef.current + direction, countRef.current);
    currentRef.current = nextIdx;
    onSelectRef.current(nextIdx);
  };
  const authors = mode === 'authors';
  const openLabel = actionLabel ?? (authors ? recordText(lang)('author') : ui(eras ? 'explore' : 'view'));

  // Only selection changes require a React render. Keep per-frame work to
  // the visible plates and never query layout from the spring loop.
  function paint(x: number) {
    const plates = track.current?.children;
    if (!plates) return;
    for (const plate of plates) {
      const el = plate as HTMLElement;
      const style = orbitStyle(Number(el.dataset.slot) + x, count, compact, authors);
      Object.assign(el.style, style);
    }
  }

  useLayoutEffect(() => {
    const m = motion.current;
    const delta = orbitDistance(current - m.current, count);
    const reset = stopped || count !== m.count || Math.abs(delta) > 2;
    m.current = current;
    m.count = count;
    if (reset || (reduced && !dragging)) {
      m.v = m.x = 0;
      paint(0);
      return;
    }
    if (dragging) {
      if (!reduced) paint(m.x);
      return;
    }
    // Rebase the current pose before the browser paints the new selection.
    // Interruptions (including the wheel and keys) retain the current speed.
    const x = m.x + delta;
    const v = m.v;
    const start = performance.now();
    const tick = (now: number) => {
      const pose = orbitSpring(x, v, Math.max(0, now - start) / 1000);
      if (Math.abs(pose.x) < .001 && Math.abs(pose.v) < .02) {
        m.x = m.v = 0;
        paint(0);
        return;
      }
      m.x = pose.x;
      m.v = pose.v;
      paint(m.x);
      m.frame = requestAnimationFrame(tick);
    };
    tick(start);
    return () => cancelAnimationFrame(m.frame);
  }, [current, count, compact, authors, dragging, reduced, stopped]);

  useEffect(() => {
    if (stopped || count < 2) return;
    function keys(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented ||
        (e.target as Element)?.closest('input, select, textarea, [role=dialog], [contenteditable=true]')) return;
      if (['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
        if (drag.current || ((e.target as Element)?.closest('.orbit-stage') &&
          !stageRef.current?.contains(e.target as Element))) return;
        e.preventDefault();
        const focusPlate = (e.target as Element)?.closest('.orbit-plate');
        if (e.key === 'Home') onSelectRef.current(0);
        else if (e.key === 'End') onSelectRef.current(countRef.current-1);
        else step(e.key === 'ArrowLeft' ? -1 : 1);
        if (focusPlate) requestAnimationFrame(() =>
          track.current?.querySelector<HTMLButtonElement>('[aria-current=true]')?.focus({ preventScroll: true }));
      }
    }
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [stopped, count]);

  // Non-passive mouse-wheel / trackpad spin anywhere across the carousel stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let lastInput = -Infinity, lastStep = -Infinity, travel = 0;
    const onWheel = (e: WheelEvent) => {
      if (stoppedRef.current || drag.current || e.ctrlKey || countRef.current < 2) return;
      const axis = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const amount = axis * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      if (!amount) return;
      e.preventDefault();
      const now = e.timeStamp || performance.now();
      if (now - lastInput > 120 || travel * amount < 0) travel = 0;
      lastInput = now;
      if (now - lastStep < 175) return;
      travel += amount;
      if (Math.abs(travel) < 24) return;
      const dir = Math.sign(travel);
      travel = 0;
      lastStep = now;
      onInteractRef.current();
      step(dir);
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, []);

  // Window-tracked continuous 360° pointer/mouse drag (immune to button quirks, ultrawide widths & lostpointercapture)
  const cleanupWindowDrag = useRef<(() => void) | null>(null);
  useEffect(() => {
    setDragging(false);
    return () => {
      cleanupWindowDrag.current?.();
      drag.current = undefined;
    };
  }, [stopped, reduced, compact, count]);

  function begin(e: React.PointerEvent<HTMLElement>) {
    if (stoppedRef.current || !e.isPrimary || e.button !== 0 || countRef.current < 2) return;
    const target = e.target as Element | null;
    if (target?.closest('.orbit-prev, .orbit-next, .orbit-actions, .nm-orbit-deck-controls')) return;

    cleanupWindowDrag.current?.();
    ignoreClick.current = false;
    const stageWidth = stageRef.current?.clientWidth || window.innerWidth || 1200;
    const stepPx = compact
      ? Math.max(120, Math.min(220, stageWidth * 0.46))
      : Math.max(150, Math.min(250, stageWidth * 0.21));

    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: e.timeStamp || performance.now(),
      speed: 0,
      moved: false,
      stepPx,
    };

    const onMove = (ev: PointerEvent) => {
      const st = drag.current;
      if (!st || ev.pointerId !== st.id) return;
      const totalDx = ev.clientX - st.startX;
      const totalDy = ev.clientY - st.startY;
      if (!st.moved) {
        if (Math.abs(totalDx) < 5) return;
        // Allow vertical page scroll on touch only if gesture is clearly vertical
        if (ev.pointerType === 'touch' && Math.abs(totalDy) > Math.abs(totalDx) * 1.25) {
          finish(ev, true);
          return;
        }
        st.moved = true;
        cancelAnimationFrame(motion.current.frame);
        setDragging(true);
        onInteractRef.current();
      }
      if (ev.cancelable) ev.preventDefault();

      const now = ev.timeStamp || performance.now();
      const dt = Math.max(8, now - st.lastTime);
      const dx = (ev.clientX - st.lastX) / st.stepPx;
      // Exponential velocity smoothing makes a flick independent of pointer Hz.
      st.speed += (dx * 1000 / dt - st.speed) * (1 - Math.exp(-dt / 38));
      st.lastX = ev.clientX;
      st.lastTime = now;

      const m = motion.current;
      const delta = m.x + dx;
      const crossed = Math.round(delta);
      m.x = delta - crossed;
      m.v = 0;
      if (crossed) step(-crossed);
      else if (!reduced) paint(m.x);
    };

    const finish = (ev: PointerEvent, cancelled = false) => {
      const st = drag.current;
      if (!st || ev.pointerId !== st.id) return;
      drag.current = undefined;
      cleanupWindowDrag.current?.();
      cleanupWindowDrag.current = null;
      setDragging(false);
      if (!st.moved) return;

      ignoreClick.current = true;
      window.setTimeout(() => { ignoreClick.current = false; }, 120);
      const m = motion.current;
      const now = ev.timeStamp || performance.now();
      m.v = cancelled || reduced ? 0 : Math.max(-11, Math.min(11, st.speed)) *
        Math.exp(-Math.max(0, now - st.lastTime - 25) / 40);
      const limit = Math.min(2, Math.floor(count / 2));
      const coast = Math.max(-limit, Math.min(limit, Math.round(m.x + m.v * .12)));
      if (coast) step(-coast);
    };

    const onUp = (ev: PointerEvent) => finish(ev, false);
    const onCancel = (ev: PointerEvent) => finish(ev, true);
    const onBlur = () => finish(e.nativeEvent, true);

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', onBlur);
    cleanupWindowDrag.current = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', onBlur);
    };
  }

  return <>
    <section
      ref={stageRef}
      className="orbit-stage"
      data-harq-orbit={mode}
      data-reduced={reduced}
      aria-label={ui('index')}
      data-drag={dragging}
      dir="ltr"
      onPointerDown={begin}
      onDragStart={e => e.preventDefault()}
      onClickCapture={e => {
        if (ignoreClick.current) {
          e.stopPropagation();
          e.preventDefault();
          ignoreClick.current = false;
        }
      }}
      onPointerMove={e => {
        if (e.pointerType !== 'mouse') return;
        onHover(true);
        if (!reduced && !dragging) {
          const plate = track.current?.querySelector<HTMLElement>('[aria-current=true]');
          plate?.style.setProperty('--glint', (e.clientX / window.innerWidth * 100 - 50).toFixed(1) + '%');
        }
      }}
      onPointerLeave={() => {
        onHover(false);
        track.current?.querySelector<HTMLElement>('[aria-current=true]')?.style.removeProperty('--glint');
      }}
    >
      <SurveyRing clipId={clipId} />
      <div className="nm-orbit-deck" aria-hidden={count < 2}>
        <div className="nm-orbit-deck-surface" />
        {count > 1 && (
          <div className="nm-orbit-deck-controls">
            <div className="nm-orbit-deck-side">
              <button
                type="button"
                className="nm-knob is-sm"
                style={{ transform: `rotate(${current * -28}deg)` }}
                title={ui('previous')}
                aria-label={ui('previous')}
                onClick={() => { onInteract(); step(-1); }}
              />
              <div className="nm-rocker">
                <button type="button" title={ui('previous')} aria-label={ui('previous')} onClick={() => { onInteract(); step(-1); }}>
                  <ChevronLeft size={14} />
                </button>
                <button type="button" title={ui('next')} aria-label={ui('next')} onClick={() => { onInteract(); step(1); }}>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
            <div className="nm-orbit-deck-side">
              <button
                type="button"
                className="nm-knob is-sm"
                style={{ transform: `rotate(${current * 28}deg)` }}
                title={ui('next')}
                aria-label={ui('next')}
                onClick={() => { onInteract(); step(1); }}
              />
              <button
                type="button"
                className="nm-knob is-sm"
                style={{ transform: `rotate(${paused ? -35 : 35}deg)` }}
                title={ui(paused ? 'play' : 'pause')}
                aria-label={ui(paused ? 'play' : 'pause')}
                onClick={onPause}
              />
            </div>
          </div>
        )}
      </div>
      <div ref={track} className="orbit-track" data-drag={dragging}>
        {orbitWindow(current, count).map(({index, offset}) => {
          const item = items[index];
          const style = orbitStyle(offset, count, compact, authors);
          const active = !offset;
          return <button type="button" className="orbit-plate" key={item.id} tabIndex={active ? 0 : -1}
            draggable={false}
            aria-label={active ? openLabel + ' · ' + item.title : item.title}
            aria-current={active ? 'true' : undefined} aria-hidden={!style.opacity || undefined}
            data-slot={offset} data-depth={Math.min(3,Math.abs(offset))} dir={lang === 'ar' ? 'rtl' : 'ltr'}
            onClick={() => active ? onOpen() : onSelect(index)}
            style={style}>
            <div className="orbit-plate-clip" style={{ clipPath: 'url(#' + clipId + ')' }}>
              <Plate item={item} portrait={authors}/>
            </div>
            <svg className="orbit-plate-rim" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">
              <path d={ORGANIC_RIM_PATH} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
              {active && <path d={ORGANIC_RIM_PATH} transform="translate(4 5) scale(.98 .975)"
                fill="none" stroke="#fff9e6" strokeOpacity=".44" strokeWidth=".75" vectorEffect="non-scaling-stroke" />}
            </svg>
            <span className="orbit-id">{lang === 'es' ? `${index + 1} de ${count}` : `${index + 1} / ${count}`}</span>
            <span className="orbit-badge">{item.badge}</span>
            <span className="orbit-legend">
              <span className="orbit-period">{item.period}</span>
              <strong className="hq-display" data-harq-current={active ? '' : undefined}>{item.title}</strong>
              <span className="orbit-caption">{item.caption}</span>
            </span>
          </button>;
        })}
      </div>
      {count>1 && <>
        <button data-harq-prev title={ui('previous')} className="hq-round orbit-prev" onClick={() => step(-1)}><ChevronLeft /></button>
        <button data-harq-next title={ui('next')} className="hq-round orbit-next" onClick={() => step(1)}><ChevronRight /></button>
      </>}
      {authors && <p className="orbit-author-caption" key={selected.id} dir="auto">{selected.caption}</p>}
      <div className="orbit-actions" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <button className="hq-primary" data-harq-open onClick={onOpen}>{openLabel} <ArrowRight /></button>
        {selected.studio && <button className="orbit-studio" onClick={onStudio}><Box size={17} />{selected.studio}</button>}
      </div>
    </section>
    <footer className="orbit-footer" dir="ltr">
      <div className="orbit-folio" aria-live={paused || reduced ? 'polite' : 'off'}>
        <span className="sr-only">{selected.title}</span>
        <b>{folio(current+1)}</b><span>/</span>{folio(count)}
      </div>
      {eras ? <div className="orbit-stops">
        {items.map((item, index) => <button key={item.id} aria-label={item.title} title={item.title}
          aria-pressed={index===current} onClick={() => onSelect(index)}>{item.number}</button>)}
      </div> : count>1 && <input className="orbit-range" type="range" min={0} max={count-1} value={current}
        aria-label={ui('index')} aria-valuetext={selected.title} onChange={e => onSelect(Number(e.target.value))}
        style={{'--progress':current/Math.max(1,count-1)*100+'%'} as React.CSSProperties} disabled={count<2} />}
      {!reduced && count>1 && <button className="orbit-play" title={ui(paused?'play':'pause')} onClick={onPause}>
        {paused ? <Play size={14} /> : <Pause size={14}/>}<span>{ui(paused?'play':'pause')}</span>
      </button>}
    </footer>
  </>;
}

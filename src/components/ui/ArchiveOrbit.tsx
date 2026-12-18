import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Box, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { Language } from '@/types/harq';
import { archiveUI, folio, useMedia } from './archiveUI';
import { recordText } from './recordText';
import { cycle, orbitPose, orbitWindow, portraitPose } from './orbit';
import './orbit.css';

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

const SurveyRing = React.memo(() => <svg className="orbit-ring" viewBox="0 0 1000 500"
  fill="none" stroke="currentColor" preserveAspectRatio="none" aria-hidden="true">
  <ellipse cx="500" cy="298" rx="445" ry="152" strokeOpacity=".5" strokeWidth=".8" />
  <ellipse cx="500" cy="298" rx="470" ry="171" strokeOpacity=".33" strokeWidth=".5"/>
  <ellipse cx="500" cy="298" rx="438" ry="145" strokeOpacity=".23" strokeWidth=".5"/>
  {Array.from({ length: 240 }, (_, i) => {
    const a = i * Math.PI / 120, c = Math.cos(a), s = Math.sin(a);
    const length = i % 10 === 0 ? 13 : i % 5 === 0 ? 8 : 4;
    return <line key={i} x1={500 + 450*c} y1={298 + 157*s} x2={500 + (450+length)*c}
      y2={298 + (157+length)*s} strokeWidth=".72" opacity={i % 5 ? .32 : .72} />;
  })}
</svg>);

function Plate({ item, portrait }: { item: Exhibit; portrait: boolean }) {
  const [upright, setUpright] = useState(false);
  return <>
    {upright && <img className="orbit-underlay" src={item.image} alt="" draggable={false} />}
    <img className="orbit-photo" data-vertical={upright} src={item.image} alt="" draggable={false}
      decoding="async" onLoad={e => setUpright(!portrait && e.currentTarget.naturalWidth < e.currentTarget.naturalHeight * .95)} />
  </>;
}

export function ArchiveOrbit({ lang, mode, items, current, onSelect, onOpen, onStudio, stopped, actionLabel,
  paused, onPause, onHover, reduced, onInteract }: Props) {
  const ui = archiveUI(lang);
  const compact = useMedia('(max-width: 720px) and (orientation:portrait)');
  const stageRef = useRef<HTMLElement>(null);
  const drag = useRef<{
    id: number;
    anchorX: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    speed: number;
    moved: boolean;
    steps: number;
    stepPx: number;
  }>();
  const ignoreClick = useRef(false);
  const wheelTime = useRef(0);
  const wheelAccum = useRef(0);
  const [slide, setSlide] = useState(0);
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

  useEffect(() => {
    if (stopped) return;
    function keys(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented ||
        (e.target as Element)?.closest('input, select, textarea, [role=dialog], [contenteditable=true]')) return;
      if (['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
        e.preventDefault();
        if (e.key === 'Home') onSelectRef.current(0);
        else if (e.key === 'End') onSelectRef.current(countRef.current-1);
        else step(e.key === 'ArrowLeft' ? -1 : 1);
      }
    }
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [stopped]);

  // Non-passive mouse-wheel / trackpad spin anywhere across the carousel stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      if (stoppedRef.current || e.ctrlKey || countRef.current < 2) return;
      const amount = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(amount) < 3) return;
      e.preventDefault();
      const now = e.timeStamp || performance.now();
      if (now - wheelTime.current > 320) wheelAccum.current = 0;
      wheelAccum.current += amount;
      if (Math.abs(wheelAccum.current) < 24 || now - wheelTime.current < 190) return;
      const dir = Math.sign(wheelAccum.current);
      wheelAccum.current = 0;
      wheelTime.current = now;
      onInteractRef.current();
      step(dir);
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, []);

  // Window-tracked continuous 360° pointer/mouse drag (immune to button quirks, ultrawide widths & lostpointercapture)
  const cleanupWindowDrag = useRef<(() => void) | null>(null);
  useEffect(() => () => { cleanupWindowDrag.current?.(); }, []);

  function begin(e: React.PointerEvent<HTMLElement>) {
    if (stoppedRef.current || !e.isPrimary || e.button !== 0 || countRef.current < 2) return;
    const target = e.target as Element | null;
    if (target?.closest('.orbit-prev, .orbit-next, .orbit-actions')) return;

    cleanupWindowDrag.current?.();
    ignoreClick.current = false;
    const stageWidth = stageRef.current?.clientWidth || window.innerWidth || 1200;
    const stepPx = compact
      ? Math.max(120, Math.min(220, stageWidth * 0.46))
      : Math.max(150, Math.min(250, stageWidth * 0.21));

    drag.current = {
      id: e.pointerId,
      anchorX: e.clientX,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: e.timeStamp || performance.now(),
      speed: 0,
      moved: false,
      steps: 0,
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
        setDragging(true);
        onInteractRef.current();
      }
      if (ev.cancelable) ev.preventDefault();

      const now = ev.timeStamp || performance.now();
      const dt = Math.max(8, now - st.lastTime);
      st.speed = (ev.clientX - st.lastX) / dt;
      st.lastX = ev.clientX;
      st.lastTime = now;

      let delta = (ev.clientX - st.anchorX) / st.stepPx;
      // Continuous live stepping as the user drags across multiple items
      while (delta <= -0.82) {
        step(1);
        st.anchorX -= st.stepPx;
        st.steps += 1;
        delta = (ev.clientX - st.anchorX) / st.stepPx;
      }
      while (delta >= 0.82) {
        step(-1);
        st.anchorX += st.stepPx;
        st.steps += 1;
        delta = (ev.clientX - st.anchorX) / st.stepPx;
      }
      setSlide(Math.max(-0.92, Math.min(0.92, delta)));
    };

    const finish = (ev: PointerEvent, cancelled = false) => {
      const st = drag.current;
      if (!st || ev.pointerId !== st.id) return;
      drag.current = undefined;
      cleanupWindowDrag.current?.();
      cleanupWindowDrag.current = null;
      setDragging(false);
      setSlide(0);
      if (!st.moved) return;

      ignoreClick.current = true;
      window.setTimeout(() => { ignoreClick.current = false; }, 120);
      if (cancelled) return;

      const now = ev.timeStamp || performance.now();
      const velocity = now - st.lastTime < 110 ? st.speed : 0;
      const remDx = ev.clientX - st.anchorX;
      const impulse = remDx + velocity * 95;
      if (st.steps === 0) {
        if (Math.abs(impulse) >= 32) step(impulse < 0 ? 1 : -1);
      } else if (Math.abs(impulse) >= st.stepPx * 0.42) {
        step(impulse < 0 ? 1 : -1);
      }
    };

    const onUp = (ev: PointerEvent) => finish(ev, false);
    const onCancel = (ev: PointerEvent) => finish(ev, true);

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    cleanupWindowDrag.current = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }

  return <>
    <section
      ref={stageRef}
      className="orbit-stage"
      data-harq-orbit={mode}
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
      onPointerMove={e => { if (e.pointerType === 'mouse') onHover(true); }}
      onPointerLeave={() => onHover(false)}
    >
      <SurveyRing />
      <div className="orbit-track" data-drag={dragging}>
        {orbitWindow(current, count).map(({index, offset}) => {
          const item = items[index];
          const pos = authors ? portraitPose(offset + slide, compact) :
            orbitPose(offset + slide, count, compact);
          const active = !offset;
          return <button type="button" className="orbit-plate" key={item.id} tabIndex={active ? 0 : -1}
            draggable={false}
            aria-label={active ? openLabel + ' · ' + item.title : item.title}
            aria-current={active ? 'true' : undefined} aria-hidden={!pos.opacity || undefined}
            data-depth={Math.min(3,Math.abs(offset))} dir={lang === 'ar' ? 'rtl' : 'ltr'}
            onClick={() => active ? onOpen() : onSelect(index)}
            style={{
              zIndex:Math.round(30 - Math.abs(offset+slide)*4), opacity:pos.opacity,
              pointerEvents:pos.opacity ? 'auto' : 'none',
              transform:'translate(-50%, -50%) translate3d('+pos.x+'cqw,'+pos.y+'cqh,0) perspective(calc(var(--frame)*2.1)) rotateY('+pos.yaw+'deg) scale('+pos.scale+')',
            }}>
            <Plate item={item} portrait={authors}/>
            <span className="orbit-id">{item.number}</span>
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

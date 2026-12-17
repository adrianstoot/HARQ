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
  const drag = useRef<{id:number; x:number; y:number; last:number; time:number; speed:number; moved:boolean}>();
  const ignoreClick = useRef(false);
  const wheelTime = useRef(0);
  const [slide, setSlide] = useState(0);
  const selected = items[current];
  const count = items.length;
  const eras = mode === 'eras';
  const step = (direction: number) => onSelect(cycle(current + direction, count));
  const authors = mode === 'authors';
  const openLabel = actionLabel ?? (authors ? recordText(lang)('author') : ui(eras ? 'explore' : 'view'));

  useEffect(() => {
    if (stopped) return;
    function keys(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented ||
        (e.target as Element)?.closest('input, select, textarea, [role=dialog], [contenteditable=true]')) return;
      if (['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
        e.preventDefault();
        if (e.key === 'Home') onSelect(0);
        else if (e.key === 'End') onSelect(count-1);
        else step(e.key === 'ArrowLeft' ? -1 : 1);
      }
    }
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  });

  function begin(e: React.PointerEvent<HTMLDivElement>) {
    if (stopped || !e.isPrimary || e.button !== 0 || count < 2) return;
    ignoreClick.current = false;
    drag.current = { id:e.pointerId, x:e.clientX, y:e.clientY, last:e.clientX, time:e.timeStamp, speed:0, moved:false };
  }
  function move(e: React.PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX-start.x;
    if (!start.moved) {
      if (Math.abs(dx)<6 || Math.abs(dx)<Math.abs(e.clientY-start.y)) return;
      start.moved = true;
      e.currentTarget.setPointerCapture(start.id);
      onInteract();
    }
    start.speed = (e.clientX-start.last) / Math.max(8, e.timeStamp-start.time);
    start.time = e.timeStamp;
    start.last = e.clientX;
    setSlide(Math.min(.96,Math.max(-.96,dx / (e.currentTarget.clientWidth * (compact ? .58 : .32)))));
  }
  function release(e: React.PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || e.pointerId !== start.id) return;
    drag.current = undefined;
    if (!start.moved) return;
    ignoreClick.current = true;
    setSlide(0);
    if (e.type !== 'pointerup') return;
    const velocity = e.timeStamp-start.time < 100 ? start.speed : 0;
    const displacement = e.clientX-start.x + velocity*105;
    if (Math.abs(displacement) > Math.min(70, e.currentTarget.clientWidth*.11)) step(displacement < 0 ? 1 : -1);
  }

  return <>
    <section className="orbit-stage" data-harq-orbit={mode} dir="ltr"
      onPointerMove={e => { if (e.pointerType === 'mouse') onHover(true); }}
      onPointerLeave={() => onHover(false)}>
      <SurveyRing />
      <div className="orbit-track" data-drag={slide !== 0} onPointerDown={begin} onPointerMove={move}
        onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
        onClickCapture={e => {
          if (ignoreClick.current && e.detail) { e.stopPropagation(); ignoreClick.current = false; }
        }}
        onWheel={e => {
          if (stopped || e.ctrlKey || count < 2 || window.innerHeight < 560) return;
          const amount = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          if (Math.abs(amount) < 10 || e.timeStamp-wheelTime.current < 550) return;
          wheelTime.current=e.timeStamp;
          step(Math.sign(amount));
        }}>
        {orbitWindow(current, count).map(({index, offset}) => {
          const item = items[index];
          const pos = authors ? portraitPose(offset + (reduced ? 0 : slide), compact) :
            orbitPose(offset + (reduced ? 0 : slide), count, compact);
          const active = !offset;
          return <button type="button" className="orbit-plate" key={item.id} tabIndex={active ? 0 : -1}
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

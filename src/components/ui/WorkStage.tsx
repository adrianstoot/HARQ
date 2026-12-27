import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, DraftingCompass, Images, Maximize2, Minus, Plus, Scan, X } from 'lucide-react';
import type { AppSettings, Language, ArchiveWork } from '@/types/harq';
import { t, UI_TEXT } from '@/data/translations';
import { archiveUI, folio } from './archiveUI';
import { cycle } from './orbit';
import { recordText } from './recordText';
import architecturePhotos from '@/data/architecturePhotos.json';
import { PhotoCredit } from './PhotoCredit';
import './workStage.css';

interface WorkStageProps {
  work: ArchiveWork;
  settings: AppSettings;
  reduced: boolean;
  planTrigger?: number;
}

const labels = {
  es: ['Galería', 'Planos', 'Ampliar imagen', 'Acercar', 'Alejar', 'Ajustar al marco', 'Planta esquemática en grafismo técnico unificado HARQ CAD'],
  en: ['Gallery', 'Plans', 'Enlarge image', 'Zoom in', 'Zoom out', 'Fit to frame', 'Schematic architectural plan in unified HARQ CAD drafting style'],
  fr: ['Galerie', 'Plans', 'Agrandir l’image', 'Zoom avant', 'Zoom arrière', 'Ajuster au cadre', 'Plan schématique au format graphique HARQ CAD'],
  pt: ['Galeria', 'Plantas', 'Ampliar imagem', 'Aproximar', 'Afastar', 'Ajustar à janela', 'Planta esquemática no padrão gráfico HARQ CAD'],
  de: ['Galerie', 'Pläne', 'Bild vergrößern', 'Vergrößern', 'Verkleinern', 'Einpassen', 'Schematischer Grundriss im HARQ CAD-Zeichenstil'],
  ar: ['المعرض', 'المخططات', 'تكبير الصورة', 'تكبير', 'تصغير', 'ملاءمة الإطار', 'مخطط معماري تخطيطي بأسلوب HARQ CAD'],
  zh: ['图集', '图纸', '放大图片', '放大', '缩小', '适应窗口', 'HARQ CAD 统一制图风格平面示意图'],
};

interface Slide {
  src: string;
  plan: boolean;
  caption?: string;
}

function slidesOf(work: ArchiveWork, lang: Language): Slide[] {
  // Early studies store scanned plans in the numbered gallery. Keep its original order.
  const plates: Slide[] = [work.image, ...(work.secondaryImages ?? [])].map(src => ({
    src, plan: /(?:\.svg(?:$|\?)|[-_/](?:plan|plano|map|mapa|section|elevation|drawing|sketch|plate)(?:[-_.\/]|$))/i.test(src),
  }));
  if (work.planImage) plates.push({
    src: work.planImage,
    plan: true,
    caption: work.planCaption ? t(work.planCaption, lang) : labels[lang][6],
  });
  const study = work.study;
  if (!study) return plates.sort((a,b) => Number(a.plan) - Number(b.plan));
  if (study.diagram) {
    plates[0].plan = true;
    plates[0].caption = recordText(lang)('diagram');
  }
  for (const {src, plan, label} of study.plates) {
    const sheet = {src, plan, caption: label};
    const existing = plates.findIndex(p => p.src === src);
    if (existing < 0) plates.push(sheet);
    else plates[existing] = sheet;
  }
  // Keep the gallery and the drawings contiguous, including earlier CAD plates.
  return plates.sort((a,b) => Number(a.plan) - Number(b.plan));
}

type Point = { x: number; y: number };
const initial = { x: 0, y: 0, scale: 1 };

function Magnifier({ slide, lang, title, step, count }: {
  slide: Slide; lang: Language; title: string; step: (n: number) => void; count: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const [pose, setPose] = useState(initial);
  const drag = useRef<Point>();
  const [, , , zoomIn, zoomOut, fit] = labels[lang];

  // Limit panning to the rendered image, including for very tall photos or wide plans.
  function move(x: number, y: number, scale: number) {
    const frame = box.current!;
    const img = image.current!;
    if (!img.naturalWidth) return;
    const k = scale * Math.min(frame.clientWidth / img.naturalWidth, frame.clientHeight / img.naturalHeight);
    const limit = (v: number, overflow: number) => Math.sign(v) * Math.min(Math.abs(v), Math.max(0, overflow / 2));
    setPose({ x: limit(x, img.naturalWidth*k-frame.clientWidth), y: limit(y, img.naturalHeight*k-frame.clientHeight), scale });
  }
  function zoom(factor: number, cursor?: Point) {
    const rect = box.current!.getBoundingClientRect();
    const scale = Math.min(8, Math.max(1, pose.scale * factor));
    const dx = cursor ? cursor.x - rect.left - rect.width / 2 : 0;
    const dy = cursor ? cursor.y - rect.top - rect.height / 2 : 0;
    move(dx + (pose.x-dx)*scale/pose.scale, dy + (pose.y-dy)*scale/pose.scale, scale);
  }
  useEffect(() => {
    const reset = () => setPose(initial);
    window.addEventListener('resize', reset);
    return () => window.removeEventListener('resize', reset);
  }, []);
  return <div className="ws-zoom" onKeyDown={e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') zoom(1.5);
    else if (e.key === '-') zoom(1/1.5);
    else if (e.key === '0') setPose(initial);
    else if (pose.scale > 1 && e.key.startsWith('Arrow')) {
      const dx = e.key === 'ArrowLeft' ? 45 : e.key === 'ArrowRight' ? -45 : 0;
      const dy = e.key === 'ArrowUp' ? 45 : e.key === 'ArrowDown' ? -45 : 0;
      move(pose.x+dx, pose.y+dy, pose.scale);
    } else return;
    e.preventDefault();
    e.stopPropagation();
  }}>
    <div className="ws-viewport" ref={box} data-enlarged={pose.scale>1}
      tabIndex={0} role="group" aria-label={title}
      onWheel={e => { if (!e.ctrlKey && !e.metaKey) zoom(Math.exp(-e.deltaY*.002), {x:e.clientX, y:e.clientY}); }}
      onDoubleClick={e => pose.scale>1 ? setPose(initial) : zoom(2.5, {x:e.clientX, y:e.clientY})}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.focus({preventScroll:true});
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {x:e.clientX-pose.x, y:e.clientY-pose.y};
      }}
      onPointerMove={e => {
        if (!e.isPrimary || !drag.current || pose.scale === 1) return;
        move(e.clientX-drag.current.x, e.clientY-drag.current.y, pose.scale);
      }}
      onLostPointerCapture={() => { drag.current = undefined; }}
      onPointerUp={e => {
        if (!e.isPrimary || !drag.current || pose.scale > 1 || count < 2) return;
        const dx = drag.current.x - e.clientX;
        if (Math.abs(dx) > Math.max(35, Math.abs(drag.current.y-e.clientY))) step(Math.sign(dx));
      }}>
      <img ref={image} alt={title} src={slide.src} draggable={false}
        style={{transform:'translate(' + pose.x + 'px,' + pose.y + 'px) scale(' + pose.scale + ')'}}/>
    </div>
    <div className="ws-zoom-tools" dir="ltr">
      <button title={zoomOut} disabled={pose.scale===1} data-harq-zoom-out onClick={() => zoom(1/1.5)}><Minus /></button>
      <output>{Math.round(pose.scale*100)}%</output>
      <button title={zoomIn} disabled={pose.scale===8} data-harq-zoom-in onClick={() => zoom(1.5)}><Plus /></button>
      <button title={fit} onClick={() => setPose(initial)}><Scan /></button>
    </div>
  </div>;
}

function Frame({ slide, title }: { slide:Slide; title:string }) {
  const plate = slide.plan || slide.src.includes('-plate.');
  return <span className="ws-frame" data-sheet={plate}>
    {!plate && <img className="ws-underlay" src={slide.src} alt="" aria-hidden="true" draggable={false} />}
    <img className="ws-art" src={slide.src} alt={title} draggable={false} />
  </span>;
}

function Stage({ work, settings: { lang }, reduced, planTrigger }: WorkStageProps) {
  const ui = archiveUI(lang);
  const [gallery, plans, expand] = labels[lang];
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [lastPhoto, setLastPhoto] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<Point>();
  const swiped = useRef(false);
  const title = t(work.title, lang);
  const slides = slidesOf(work,lang);
  const hasPhoto = slides.some(s => !s.plan);
  const count = slides.length;
  const slide = slides[index];
  const photo = (architecturePhotos as Record<string, { image: string; source: string; author: string; license: string }>)[work.id];
  const credit = photo && photo.image === slide.src ? photo : undefined;
  const firstPlan = slides.findIndex(s=>s.plan);
  useEffect(() => {
    if (planTrigger && firstPlan >= 0) { setIndex(firstPlan); setSelected(true); }
  }, [planTrigger, firstPlan]);
  const alt = title + ' · ' + (slide.caption || (slide.plan ? plans : gallery)) + ' · ' + folio(index+1);
  function select(n:number) {
    setIndex(n);
    setSelected(true);
    if (!slides[n].plan) setLastPhoto(n);
  }
  function step(n:number) { select(cycle(index+n,count)); }
  useEffect(() => {
    if (!expanded || !dialog.current) return;
    if (!dialog.current.open) dialog.current.showModal();
    dialog.current.querySelector<HTMLElement>('.ws-viewport')?.focus({preventScroll:true});
  }, [expanded, slide.src]);

  const counter = count>1 && <div dir="ltr" className="ws-counter">
    <button data-harq-media-prev title={ui('previous')} onClick={() => step(-1)}><ChevronLeft /></button>
    <span aria-live="polite"><b>{folio(index+1)}</b> / {folio(count)}</span>
    <button data-harq-media-next title={ui('next')} onClick={() => step(1)}><ChevronRight /></button>
  </div>;

  return <section className="ws-stage" data-harq-media data-still={reduced} data-sheet={(hasPhoto || selected) && (slide.plan || slide.src.includes('-plate.'))}
    dir={lang === 'ar' ? 'rtl' : 'ltr'} aria-label={gallery}
    onKeyDown={e => {
      if (e.ctrlKey || e.metaKey || e.altKey || count<2 || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.stopPropagation();
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    }}>
    <div className="ws-nav">
      {firstPlan>=0 ? <div className="ws-modes">
        <button data-harq-gallery aria-pressed={!slide.plan} onClick={() => select(lastPhoto)}><Images />{gallery}</button>
        <button data-harq-plan aria-pressed={slide.plan} onClick={() => select(firstPlan)}><DraftingCompass />{plans}</button>
      </div> : <span className="ws-category"><Images/>{gallery}</span>}
      <button className="ws-expand" data-harq-expand title={expand} onClick={() => setExpanded(true)}><Maximize2 /></button>
    </div>
    <button className="ws-canvas" aria-label={expand+' · '+title}
      onPointerDown={e => {
        if (!e.isPrimary || e.button!==0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = {x:e.clientX, y:e.clientY};
        swiped.current = false;
      }}
      onPointerUp={e => {
        if (!e.isPrimary || !start.current || count<2) return;
        const dx = start.current.x - e.clientX;
        swiped.current = Math.abs(dx) > Math.max(32, Math.abs(start.current.y-e.clientY));
        if (swiped.current) step(Math.sign(dx));
      }}
      onLostPointerCapture={() => { start.current = undefined; }}
      onClick={e => { if (!e.detail || !swiped.current) setExpanded(true); }}>
      {(!hasPhoto && !selected) ? <span className="ws-photo-pending">{lang === 'es' ? 'Fotografía pendiente · consulta los planos' : 'Photograph pending · view plans'}</span> : <Frame key={slide.src} slide={slide} title={alt}/>}
    </button>
    {(slide.caption || count>1 || credit) && <div className="ws-base">
      {credit && <div className="ws-credit"><PhotoCredit workId={work.id} src={slide.src}/></div>}
      {slide.caption && <p className="ws-caption">{slide.caption}</p>}
      {count>1 && <div className="ws-reel" dir="ltr">
        <div className="ws-thumbs">
          {slides.map((entry,i) => <button key={entry.src} aria-pressed={i===index}
            title={(entry.plan ? plans : gallery) + ' · ' + folio(i+1)} onClick={() => select(i)}>
            <img src={entry.src} alt="" draggable={false}/>
          </button>)}
        </div>
        {!expanded && counter}
      </div>}
    </div>}
    {expanded && <dialog ref={dialog} className="ws-dialog" aria-label={title}
      onClose={() => setExpanded(false)}>
      <div className="ws-heading">
        <strong>{title}</strong>
        {credit && <div className="ws-credit"><PhotoCredit workId={work.id} src={slide.src}/></div>}
        <button title={t(UI_TEXT.closeLabel,lang)} onClick={() => dialog.current?.close()}><X /></button>
      </div>
      <Magnifier key={slide.src} slide={slide} lang={lang} title={alt} step={step} count={count}/>
      {(count>1 || slide.caption) && <div className="ws-bottom">
        {count>1 && counter}
        {slide.caption && <p className="ws-caption">{slide.caption}</p>}
      </div>}
    </dialog>}
  </section>;
}

export function WorkStage(props: WorkStageProps) {
  return <Stage key={props.work.id} {...props}/>;
}

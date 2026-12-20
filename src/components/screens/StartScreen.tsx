import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Info, MapPin, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import { t, UI_TEXT } from '@/data/translations';
import { ERAS, WORKS, MAPPED_WORKS } from '@/data/catalog';
import { CODEX_DIRECTORY } from '@/data/codex';
import { archiveUI, folio, useAdvance } from '@/components/ui/archiveUI';
import './start.css';

interface StartScreenProps {
  settings: AppSettings;
  onStart: () => void;
  onSkip: () => void;
  onToggleSound: () => void;
  entering: boolean;
  suspended: boolean;
  reduced: boolean;
}

const plates = [
  ['panteon', 'hero-harq'], ['partenon', 'eras/era-grecia'],
  ['santa-maria-fiore', 'eras/era-renacimiento'], ['villa-savoye', 'eras/era-moderno'],
  ['guggenheim-bilbao', 'eras/era-contemporanea'],
].map(([id, url]) => ({ work: MAPPED_WORKS.find(w => w.id === id)!, url: 'assets/' + url + '.jpg' }));
const eras = ERAS.filter(e => e.id !== 'maravillas').length;
const wonders = WORKS.filter(w => w.wonderKind).length;
const duration = 20000;

function Projection() {
  return <svg className="hq-projection" viewBox="-250 -250 500 500" fill="none" stroke="currentColor" aria-hidden="true">
    <g strokeWidth=".55">
      <path d="M-245 0H245M0 -245V245M-162 -162L162 162M162 -162L-162 162" strokeDasharray="4 5" />
      <circle r="205" /><circle r="192" /><circle r="182" />
      {Array.from({ length: 120 }, (_, i) =>
        <path key={i} d={i % 5 ? 'M0 -195v4' : 'M0 -205v13'} transform={'rotate(' + i * 3 + ')'} />)}
    </g>
    <g className="hq-meridians" strokeWidth=".95">
      <circle r="165" />
      {[1, 2, 3, 4, 5].map(i => <ellipse key={i} rx={165 * Math.sin(i * Math.PI / 12)} ry="165" />)}
      {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(i => {
        const y = 165 * Math.sin(i * Math.PI / 12), x = 165 * Math.cos(i * Math.PI / 12);
        return <line key={i} x1={-x} x2={x} y1={y} y2={y} />;
      })}
    </g>
  </svg>;
}

const Motes = React.memo(() => <div className="hq-motes" aria-hidden="true">
  {Array.from({ length: 38 }, (_, i) => <i key={i} style={{
    left: (i * 43.8 % 100) + '%', top: (i * 17.4 % 100) + '%',
    animationDelay: -i * 3.73 + 's', animationDuration: 9 + i % 8 + 's',
  }} />)}
</div>);

export const StartScreen: React.FC<StartScreenProps> = ({
  settings, onStart, onSkip, onToggleSound, entering, suspended, reduced,
}) => {
  const { lang, soundEnabled } = settings;
  const ui = archiveUI(lang);
  const [index, setIndex] = useState(0);
  const [info, setInfo] = useState(false);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [bootPhase, setBootPhase] = useState<'booting' | 'ready'>(reduced ? 'ready' : 'booting');
  const root = useRef<HTMLElement>(null);
  const next = useCallback(() => setIndex(i => (i + 1) % plates.length), []);
  const running = useAdvance(!paused && !interacting && !info && !suspended && !entering && !reduced,
    String(index), duration, next);
  const { work } = plates[index];

  useEffect(() => {
    if (reduced) { setBootPhase('ready'); return; }
    const timer = window.setTimeout(() => setBootPhase('ready'), 1450);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const choose = (n: number) => {
    setIndex((n + plates.length) % plates.length);
    setPaused(true);
  };
  useEffect(() => {
    if (!entering) return;
    const siblings = Array.from(root.current!.parentElement!.children).filter(el => el !== root.current) as HTMLElement[];
    siblings.forEach(el => { el.inert = true; });
    return () => siblings.forEach(el => { el.inert = false; });
  }, [entering]);
  const parallax = !reduced && !entering && settings.graphicsQuality === 'ultra';

  return <main className="hq-hero" data-entry={entering} data-boot={bootPhase} ref={root}
    onKeyDown={e => {
      if (entering || suspended) return;
      if (e.key === 'Escape') setInfo(false);
      if (e.key === 'ArrowLeft') choose(index - 1);
      if (e.key === 'ArrowRight') choose(index + 1);
    }}
    onPointerMove={e => {
      if (!parallax || e.pointerType !== 'mouse') return;
      e.currentTarget.style.setProperty('--dx', (0.5 - e.clientX / window.innerWidth) * 18 + 'px');
      e.currentTarget.style.setProperty('--dy', (0.5 - e.clientY / window.innerHeight) * 11 + 'px');
    }}>
    {/* Alive background plates */}
    <div className="hq-scenes" aria-hidden="true">
      {plates.map(({ url }, i) => <div key={url} data-selected={index === i}>
        <img src={url} alt="" draggable={false} decoding={i ? 'async' : 'auto'} />
      </div>)}
    </div>
    <div className="hq-shade" />
    <div className="hq-hud-grid" aria-hidden="true" />
    <div className="hq-scanline" aria-hidden="true" />
    {parallax && <Motes />}

    {/* Cinematic Opening Boot Overlay (no header!) */}
    {!reduced && bootPhase === 'booting' && !entering && (
      <div className="hq-boot-veil" aria-hidden="true">
        <div className="hq-boot-core">
          <div className="hq-boot-ring" />
          <img src="assets/architool-emblem.jpg" alt="" className="hq-boot-emblem" />
          <span className="hq-boot-mark">ARCHITOOL</span>
          <div className="hq-boot-bar"><i /></div>
          <small>SYS.INIT · ATLAS · BIM · INGENIERÍA · {WORKS.length} OBRAS</small>
        </div>
      </div>
    )}

    {/* Subtle top telemetry rail — NO navigation header on entry! */}
    {!entering && (
      <div className="hq-entry-rail" aria-hidden="true">
        <span><i className="hq-pulse-dot" /> ARCHITOOL OS · v4</span>
        <span>{Math.abs(work.lat).toFixed(3)}°{work.lat < 0 ? 'S' : 'N'} · {Math.abs(work.lng).toFixed(3)}°{work.lng < 0 ? 'W' : 'E'}</span>
        <span>{WORKS.length} OBRAS · {eras} ÉPOCAS</span>
      </div>
    )}

    <div className="hq-sight" aria-hidden="true"><i /><i /><i /><i /></div>

    <section className="hq-intro" aria-hidden={entering} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <img src="assets/architool-emblem.jpg" alt="ARCHITOOL" className="hq-hero-emblem" />
      <p className="hq-kicker">ATLAS · DISEÑO · INGENIERÍA · HISTORIA</p>
      <div className="hq-title-lockup">
        <span className="hq-title-bracket">[</span>
        <h1 className="hq-display" dir="ltr">ARCHITOOL</h1>
        <span className="hq-title-bracket">]</span>
      </div>
      <h2>{t(UI_TEXT.heroHeadline, lang)}</h2>

      {/* Sophisticated Game-Style Chamfered Launch Trigger */}
      <button className="hq-launch-btn" data-harq-start disabled={entering} onClick={onStart}>
        <span className="hq-launch-sweep" aria-hidden="true" />
        <span className="hq-launch-corner" aria-hidden="true" />
        <span className="hq-launch-label">{ui('start')}</span>
        <span className="hq-launch-meta" aria-hidden="true">ENTER <ArrowRight size={16} strokeWidth={2} /></span>
      </button>
    </section>

    {!entering && <footer className="hq-edition">
      <div className="hq-place" key={work.id}>
        <MapPin size={17} strokeWidth={1.6} />
        <div dir="auto"><strong>{t(work.title, lang)}</strong><small>{t(work.city, lang)} · {t(work.country, lang)}</small></div>
      </div>
      <div className="hq-shots" onPointerEnter={e => { if (e.pointerType === 'mouse') setInteracting(true); }}
        onPointerLeave={() => setInteracting(false)}>
        <button title={ui('previous')} onClick={() => choose(index - 1)}><ChevronLeft /></button>
        <span>{folio(index + 1)}</span>
        <div className="hq-sequence">
          {plates.map((p, i) => <button key={p.url} title={t(p.work.title, lang)}
            onClick={() => choose(i)} aria-pressed={i === index}>
            <i>{i === index && running && <b style={{ animationDuration: duration + 'ms' }} />}</i>
          </button>)}
        </div>
        <span>{folio(plates.length)}</span>
        <button title={ui('next')} onClick={() => choose(index + 1)}><ChevronRight /></button>
        {!reduced && <button title={ui(paused ? 'play' : 'pause')} onClick={() => setPaused(v => !v)}>
          {paused ? <Play /> : <Pause />}
        </button>}
      </div>
      <div className="hq-entry-actions">
        <button className={`hq-audio-chip ${soundEnabled ? 'is-on' : ''}`} onClick={onToggleSound} aria-pressed={soundEnabled} title="Audio">
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          <span>{soundEnabled ? 'AUDIO ON' : 'AUDIO OFF'}</span>
        </button>
        <button className="hq-about" title={t(UI_TEXT.heroBadge, lang)} onClick={() => setInfo(!info)} aria-expanded={info}>
          <span>{WORKS.length} {t(UI_TEXT.navWorks, lang)}<i /> {eras} {ui('eras')}</span>
          {info ? <X size={16} /> : <Info size={16} />}
        </button>
      </div>
      {info && <div className="hq-about-card hq-popover" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <strong>{t(UI_TEXT.heroBadge, lang)}</strong>
        <p>{t(UI_TEXT.heroDescription, lang)}</p>
        <small>{CODEX_DIRECTORY.length} {ui('authors')} · {wonders} {ui('wonders')}</small>
      </div>}
    </footer>}

    {entering && <>
      <Projection />
      <span className="hq-origin hq-kicker" dir="ltr">
        {t(work.city, lang)} · {Math.abs(work.lat).toFixed(3)}° {work.lat < 0 ? 'S' : 'N'} · {Math.abs(work.lng).toFixed(3)}° {work.lng < 0 ? 'W' : 'E'}
      </span>
      <button autoFocus data-harq-skip className="hq-skip" onClick={onSkip}>{ui('skip')} <ArrowRight size={16} /></button>
    </>}
  </main>;
};

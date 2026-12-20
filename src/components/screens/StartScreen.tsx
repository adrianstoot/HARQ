import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Info,
  MapPin,
  Pause,
  Play,
  Plus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import { L, t, UI_TEXT } from '@/data/translations';
import { ERAS, WORKS, MAPPED_WORKS } from '@/data/catalog';
import { CODEX_DIRECTORY } from '@/data/codex';
import { archiveUI, folio, useAdvance } from '@/components/ui/archiveUI';
import { ArchitoolEmblem } from '@/components/ui/ArchitoolEmblem';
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
  ['panteon', 'hero-pantheon-dusk'],
  ['partenon', 'eras/era-grecia'],
  ['santa-maria-fiore', 'eras/era-renacimiento'],
  ['villa-savoye', 'eras/era-moderno'],
  ['guggenheim-bilbao', 'eras/era-contemporanea'],
].map(([id, url]) => ({ work: MAPPED_WORKS.find((w) => w.id === id)!, url: `assets/${url}.jpg` }));

const eras = ERAS.filter((e) => e.id !== 'maravillas').length;
const wonders = WORKS.filter((w) => w.wonderKind).length;
const duration = 20000;

function Projection() {
  return (
    <svg className="hq-projection" viewBox="-250 -250 500 500" fill="none" stroke="currentColor" aria-hidden="true">
      <g strokeWidth=".55">
        <path d="M-245 0H245M0 -245V245M-162 -162L162 162M162 -162L-162 162" strokeDasharray="4 5" />
        <circle r="205" />
        <circle r="192" />
        <circle r="182" />
        {Array.from({ length: 120 }, (_, i) => (
          <path key={i} d={i % 5 ? 'M0 -195v4' : 'M0 -205v13'} transform={`rotate(${i * 3})`} />
        ))}
      </g>
      <g className="hq-meridians" strokeWidth=".95">
        <circle r="165" />
        {[1, 2, 3, 4, 5].map((i) => (
          <ellipse key={i} rx={165 * Math.sin((i * Math.PI) / 12)} ry="165" />
        ))}
        {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => {
          const y = 165 * Math.sin((i * Math.PI) / 12);
          const x = 165 * Math.cos((i * Math.PI) / 12);
          return <line key={i} x1={-x} x2={x} y1={y} y2={y} />;
        })}
      </g>
    </svg>
  );
}

export const StartScreen: React.FC<StartScreenProps> = ({
  settings,
  onStart,
  onSkip,
  onToggleSound,
  entering,
  suspended,
  reduced,
}) => {
  const { lang, soundEnabled } = settings;
  const ui = archiveUI(lang);
  const [index, setIndex] = useState(0);
  const [info, setInfo] = useState(false);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [bootPhase, setBootPhase] = useState<'booting' | 'ready'>(reduced ? 'ready' : 'booting');
  const root = useRef<HTMLElement>(null);
  const next = useCallback(() => setIndex((i) => (i + 1) % plates.length), []);
  const running = useAdvance(
    !paused && !interacting && !info && !suspended && !entering && !reduced,
    String(index),
    duration,
    next,
  );
  const { work } = plates[index];

  useEffect(() => {
    if (reduced) {
      setBootPhase('ready');
      return;
    }
    const timer = window.setTimeout(() => setBootPhase('ready'), 950);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const choose = (n: number) => {
    setIndex((n + plates.length) % plates.length);
    setPaused(true);
  };

  useEffect(() => {
    if (!entering) return;
    const siblings = Array.from(root.current!.parentElement!.children).filter(
      (el) => el !== root.current,
    ) as HTMLElement[];
    siblings.forEach((el) => {
      el.inert = true;
    });
    return () =>
      siblings.forEach((el) => {
        el.inert = false;
      });
  }, [entering]);

  const parallax = !reduced && !entering && settings.graphicsQuality === 'ultra';
  const progressPct = ((index + 1) / plates.length) * 100;

  return (
    <main
      className="hq-hero at-hero"
      data-entry={entering}
      data-boot={bootPhase}
      ref={root}
      onKeyDown={(e) => {
        if (entering || suspended) return;
        if (e.key === 'Escape') setInfo(false);
        if (e.key === 'ArrowLeft') choose(index - 1);
        if (e.key === 'ArrowRight') choose(index + 1);
        if (e.key === 'Enter' && !info && (e.target as HTMLElement)?.tagName !== 'BUTTON') onStart();
      }}
      onPointerMove={(e) => {
        if (!parallax || e.pointerType !== 'mouse') return;
        e.currentTarget.style.setProperty('--dx', `${(0.5 - e.clientX / window.innerWidth) * 14}px`);
        e.currentTarget.style.setProperty('--dy', `${(0.5 - e.clientY / window.innerHeight) * 8}px`);
      }}
    >
      {/* Full-bleed architectural twilight plates */}
      <div className="hq-scenes" aria-hidden="true">
        {plates.map(({ url }, i) => (
          <div key={url} data-selected={index === i}>
            <img src={url} alt="" draggable={false} decoding={i ? 'async' : 'auto'} />
          </div>
        ))}
      </div>
      <div className="hq-shade" />

      {/* Subtle obsidian & champagne-gold opening boot veil */}
      {!reduced && bootPhase === 'booting' && !entering && (
        <div className="hq-boot-veil" aria-hidden="true">
          <div className="hq-boot-core">
            <div className="hq-boot-ring" />
            <ArchitoolEmblem size={96} variant="gold" />
            <span className="hq-boot-mark">ARCHITOOL</span>
            <div className="hq-boot-bar">
              <i />
            </div>
            <small>
              ATLAS · DISEÑO · INGENIERÍA · {WORKS.length} {ui('eras').toUpperCase() === 'ERAS' ? 'WORKS' : 'OBRAS'}
            </small>
          </div>
        </div>
      )}

      {/* Ultra-slim translucent hairline top telemetry rail */}
      {!entering && (
        <div className="hq-entry-rail at-entry-rail" aria-hidden="true">
          <span className="at-entry-rail-left">
            <Plus size={12} strokeWidth={1.6} />
            <span>ARCHITOOL OS · v4</span>
          </span>
          <span className="at-entry-rail-center">
            {Math.abs(work.lat).toFixed(3)}°{work.lat < 0 ? 'S' : 'N'} · {Math.abs(work.lng).toFixed(3)}°
            {work.lng < 0 ? 'W' : 'E'}
          </span>
          <span className="at-entry-rail-right">
            {WORKS.length} {t(UI_TEXT.navWorks, lang).toUpperCase()} · {eras} {ui('eras').toUpperCase()}
          </span>
        </div>
      )}

      {/* Top-center floating white line-art emblem + discipline capsule */}
      {!entering && (
        <div className="at-hero-topmark" aria-hidden="true">
          <ArchitoolEmblem size={62} variant="white" className="at-hero-topmark-emblem" />
          <div className="at-discipline-pill">
            <span className="is-active">{L(lang, { es: 'ATLAS', en: 'ATLAS', fr: 'ATLAS', pt: 'ATLAS', de: 'ATLAS', ar: 'أطلس', zh: '图集' })}</span>
            <span className="at-discipline-dot">·</span>
            <span>{L(lang, { es: 'DISEÑO', en: 'DESIGN', fr: 'DESIGN', pt: 'DESIGN', de: 'DESIGN', ar: 'تصميم', zh: '设计' })}</span>
            <span className="at-discipline-dot">·</span>
            <span>{L(lang, { es: 'INGENIERÍA', en: 'ENGINEERING', fr: 'INGÉNIERIE', pt: 'ENGENHARIA', de: 'INGENIEURWESEN', ar: 'هندسة', zh: '工程' })}</span>
            <span className="at-discipline-dot">·</span>
            <span>{L(lang, { es: 'HISTORIA', en: 'HISTORY', fr: 'HISTOIRE', pt: 'HISTÓRIA', de: 'GESCHICHTE', ar: 'تاريخ', zh: '历史' })}</span>
          </div>
        </div>
      )}

      {/* Center-lower smoky frosted glass hero card */}
      <section className="at-hero-card" aria-hidden={entering} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="at-hero-lockup">
          <span className="at-hero-bracket" aria-hidden="true">
            [
          </span>
          <h1 className="at-hero-title" dir="ltr">
            ARCHITOOL
          </h1>
          <span className="at-hero-bracket" aria-hidden="true">
            ]
          </span>
        </div>
        <p className="at-hero-subtitle">{t(UI_TEXT.heroHeadline, lang)}</p>

        <button className="at-hero-cta" data-harq-start disabled={entering} onClick={onStart}>
          <span className="at-hero-cta-label">{ui('start')}</span>
          <span className="at-hero-cta-meta" aria-hidden="true">
            ENTER <ArrowRight size={13} strokeWidth={1.8} />
          </span>
        </button>
      </section>

      {/* Bottom 3 detached floating glass pills */}
      {!entering && (
        <footer className="hq-edition at-hero-footer">
          <div className="at-footer-pill at-place-pill" key={work.id}>
            <MapPin size={15} strokeWidth={1.6} />
            <div dir="auto">
              <strong>{t(work.title, lang)}</strong>
              <small>
                {t(work.city, lang)} · {t(work.country, lang)}
              </small>
            </div>
          </div>

          <div
            className="at-footer-pill at-shots-pill"
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setInteracting(true);
            }}
            onPointerLeave={() => setInteracting(false)}
          >
            <button type="button" title={ui('previous')} onClick={() => choose(index - 1)}>
              <ChevronLeft />
            </button>
            <span>{folio(index + 1)}</span>
            <div
              className="at-shots-track"
              role="slider"
              aria-label={ui('next')}
              aria-valuemin={1}
              aria-valuemax={plates.length}
              aria-valuenow={index + 1}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(0.999, (e.clientX - rect.left) / rect.width));
                choose(Math.floor(ratio * plates.length));
              }}
            >
              <div
                className="at-shots-fill"
                style={{ width: `${Math.max(14, running ? progressPct : progressPct)}%` }}
              />
            </div>
            <span style={{ opacity: 0.62 }}>{folio(plates.length)}</span>
            <button type="button" title={ui('next')} onClick={() => choose(index + 1)}>
              <ChevronRight />
            </button>
            {!reduced && (
              <button
                type="button"
                title={ui(paused ? 'play' : 'pause')}
                onClick={() => setPaused((v) => !v)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            )}
          </div>

          <div className="at-footer-pill at-right-pill">
            <button
              type="button"
              className={`at-audio-btn ${soundEnabled ? 'is-on' : ''}`}
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              title="Audio"
            >
              {soundEnabled ? <Volume2 size={13} strokeWidth={1.7} /> : <VolumeX size={13} strokeWidth={1.7} />}
              <span>{soundEnabled ? 'AUDIO ON' : 'AUDIO OFF'}</span>
            </button>
            <button
              type="button"
              className="at-counts-btn"
              title={t(UI_TEXT.heroBadge, lang)}
              onClick={() => setInfo(!info)}
              aria-expanded={info}
            >
              <span>
                {WORKS.length} {t(UI_TEXT.navWorks, lang)} · {eras} {ui('eras')}
              </span>
              {info ? <X size={14} strokeWidth={1.7} /> : <Info size={14} strokeWidth={1.7} />}
            </button>
          </div>

          {info && (
            <div
              className="hq-about-card hq-popover"
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              style={{
                bottom: 'calc(100% + 12px)',
                borderRadius: 18,
                background: 'rgba(18, 24, 34, 0.88)',
                border: '1px solid rgba(255,255,255,0.18)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <strong style={{ color: '#f6e1b2' }}>{t(UI_TEXT.heroBadge, lang)}</strong>
              <p style={{ color: 'rgba(226,232,240,0.82)' }}>{t(UI_TEXT.heroDescription, lang)}</p>
              <small style={{ color: '#e4c587' }}>
                {CODEX_DIRECTORY.length} {ui('authors')} · {wonders} {ui('wonders')}
              </small>
            </div>
          )}
        </footer>
      )}

      {entering && (
        <>
          <Projection />
          <span className="hq-origin hq-kicker" dir="ltr">
            {t(work.city, lang)} · {Math.abs(work.lat).toFixed(3)}° {work.lat < 0 ? 'S' : 'N'} ·{' '}
            {Math.abs(work.lng).toFixed(3)}° {work.lng < 0 ? 'W' : 'E'}
          </span>
          <button autoFocus data-harq-skip className="hq-skip" onClick={onSkip}>
            {ui('skip')} <ArrowRight size={16} />
          </button>
        </>
      )}
    </main>
  );
};

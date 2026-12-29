import { SpatialMenu } from '../spatial/SpatialMenu';
import { Box as ModelIcon, ChevronLeft as SlidePrev, ChevronRight as SlideNext, Play as SlidePlay, Pause as SlidePause } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  Maximize,
  Minimize,
  Search,
  Swords,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppScreen, AppSettings, ArchiveWork } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { searchAndRankWorks } from '@/utils/searchWorks';
import { L, t } from '@/data/translations';
import inicioManifest from '@/data/inicioSlides.json';
import { InicioVfxCanvas, type InicioSlideConfig } from './InicioVfxCanvas';
import { useHarqSpringEntrance } from '@/hooks/useHarqSpring';
import './start.css';

interface StartScreenProps {
  settings: AppSettings;
  mode?: 'welcome' | 'home';
  onStart: () => void;
  onNavigate?: (screen: AppScreen) => void;
  onOpenWork?: (work: ArchiveWork) => void;
  onSkip: () => void;
  onToggleSound: () => void;
  entering: boolean;
  suspended: boolean;
  reduced: boolean;
}

const SLIDES = inicioManifest.slides as InicioSlideConfig[];
const AUTOPLAY_MS = inicioManifest.autoplayMs;
const TRANSITION_MS = inicioManifest.transitionMs;

/**
 * Refined editorial HARQ wordmark with the signature curved golden swash on Q.
 * Inline SVG ensures identical kerning and tail geometry offline and across OS fonts.
 */
function HarqWordmark({ size = 'hero' }: { size?: 'hero' | 'mini' }) {
  const isHero = size === 'hero';
  return (
    <svg
      className={isHero ? 'hi-wordmark-svg' : 'hi-brand-svg'}
      viewBox="0 0 386 104"
      role="img"
      aria-label="HARQ"
      fill="none"
    >
      {isHero && (
        <defs>
          <linearGradient id="hi-harq-gold" x1="0%" y1="0%" x2="100%" y2="95%">
            <stop offset="0%" stopColor="#fffdf7" />
            <stop offset="46%" stopColor="#f8edd2" />
            <stop offset="78%" stopColor="#efd49c" />
            <stop offset="100%" stopColor="#e1bb73" />
          </linearGradient>
        </defs>
      )}
      <text
        x="14"
        y="76"
        fontFamily="'Cormorant Garamond', 'Cinzel', Georgia, 'Times New Roman', serif"
        fontSize="94"
        fontWeight="400"
        letterSpacing="18"
        fill={isHero ? 'url(#hi-harq-gold)' : 'rgba(255, 250, 240, 0.94)'}
      >
        HAR
      </text>
      {/* O-body of Q drawn cleanly with serif bowl + signature sweeping swash tail */}
      <g
        fill="none"
        stroke={isHero ? 'url(#hi-harq-gold)' : 'rgba(255, 250, 240, 0.94)'}
        strokeLinecap="round"
      >
        <ellipse cx="308" cy="46" rx="31" ry="30.5" strokeWidth={isHero ? '5.4' : '5.6'} />
        <path
          d="M290 64 C306 68, 318 82, 340 86 C356 89, 370 84, 380 74"
          strokeWidth={isHero ? '4.8' : '5.0'}
        />
      </g>
    </svg>
  );
}

export const StartScreen: React.FC<StartScreenProps> = ({
  settings,
  mode = 'welcome',
  onStart,
  onNavigate,
  onOpenWork,
  onSkip,
  onToggleSound,
  entering,
  suspended,
  reduced,
}) => {
  const { lang, soundEnabled } = settings;
  const es = lang === 'es';
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const heroLockupRef = useRef<HTMLElement>(null);
  useHarqSpringEntrance(heroLockupRef, [], { y: 16, scale: 0.96, delay: 40, stiffness: 250, damping: 24 });
  const inputRef = useRef<HTMLInputElement>(null);

  const slide = SLIDES[index] ?? SLIDES[0];

  const stepSlide = useCallback((delta: number) => {
    setIndex((cur) => (cur + delta + SLIDES.length) % SLIDES.length);
  }, []);

  // Smooth rotating carousel across all eras (pauses during search, modal or exit warp)
  useEffect(() => {
    if (paused || searchOpen || entering || suspended || reduced || SLIDES.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((cur) => (cur + 1) % SLIDES.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, searchOpen, entering, suspended, reduced]);

  // Keep fullscreen icon synced with browser state
  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(id);
    }
  }, [searchOpen]);

  // Disable sibling interaction during exit transition
  useEffect(() => {
    if (!entering || !rootRef.current?.parentElement) return;
    const siblings = Array.from(rootRef.current.parentElement.children).filter(
      (el) => el !== rootRef.current,
    ) as HTMLElement[];
    siblings.forEach((el) => {
      el.inert = true;
    });
    return () => {
      siblings.forEach((el) => {
        el.inert = false;
      });
    };
  }, [entering]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore unsupported fullscreen API
    }
  };

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return WORKS.slice(0, 6);
    return searchAndRankWorks(WORKS, q, lang).slice(0, 7);
  }, [query, lang]);

  return (
    <main
      ref={rootRef}
      className="hi-screen nm-start"
      data-entry={entering}
      data-mode={mode}
      data-slide={slide.id}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (entering || suspended) return;
        if (e.key === 'Escape') {
          if (searchOpen) {
            e.preventDefault();
            setSearchOpen(false);
          } else {
            onSkip();
          }
          return;
        }
        if (searchOpen) return;
        if (e.key === 'ArrowRight') {
          stepSlide(1);
          setPaused(true);
        } else if (e.key === 'ArrowLeft') {
          stepSlide(-1);
          setPaused(true);
        } else if (e.key === 'Enter' && (e.target as HTMLElement)?.tagName !== 'BUTTON') {
          onStart();
        }
      }}
    >
      {/* Full-bleed GPU Three.js VFX era carousel */}
      <InicioVfxCanvas
        slides={SLIDES}
        activeIndex={index}
        transitionMs={TRANSITION_MS}
        entering={entering}
        reduced={reduced}
        suspended={suspended}
      />

      {/* Sculpted gunmetal monitor bezel overlay with warm champagne-gold edge tubes */}
      <div className="nm-start-chassis" aria-hidden="true">
        <svg className="nm-start-chassis-svg" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
          <defs>
            <linearGradient id="nmBezelMetal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#323842" />
              <stop offset="50%" stopColor="#232730" />
              <stop offset="100%" stopColor="#16191f" />
            </linearGradient>
            <linearGradient id="nmGoldGlowH" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#e6c484" stopOpacity="0" />
              <stop offset="20%" stopColor="#e6c484" stopOpacity="0.82" />
              <stop offset="50%" stopColor="#fff2cb" stopOpacity="0.96" />
              <stop offset="80%" stopColor="#e6c484" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#e6c484" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="nmGoldGlowV" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e6c484" stopOpacity="0" />
              <stop offset="25%" stopColor="#e6c484" stopOpacity="0.72" />
              <stop offset="50%" stopColor="#fff2cb" stopOpacity="0.92" />
              <stop offset="75%" stopColor="#e6c484" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#e6c484" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Outer hardware mask with notched corners (top-left brand, top-right controls, bottom-center audio pod) */}
          <path
            d="M0 0 H1440 V900 H0 Z M172 34 L140 60 H48 C34 60 28 68 28 82 V816 C28 830 36 838 50 838 H566 L596 814 H844 L874 838 H1390 C1404 838 1412 830 1412 816 V94 C1412 80 1404 72 1390 72 H1124 L1092 34 H172 Z"
            fill="url(#nmBezelMetal)"
            fillRule="evenodd"
          />
          {/* Inner machined bevel outline */}
          <path
            d="M172 34 L140 60 H48 C34 60 28 68 28 82 V816 C28 830 36 838 50 838 H566 L596 814 H844 L874 838 H1390 C1404 838 1412 830 1412 816 V94 C1412 80 1404 72 1390 72 H1124 L1092 34 Z"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1.5"
          />
          {/* Luminous champagne-gold optical accent rails */}
          <line x1="250" y1="26" x2="1020" y2="26" stroke="url(#nmGoldGlowH)" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="18" y1="210" x2="18" y2="690" stroke="url(#nmGoldGlowV)" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="1422" y1="210" x2="1422" y2="690" stroke="url(#nmGoldGlowV)" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="240" y1="864" x2="545" y2="864" stroke="url(#nmGoldGlowH)" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="895" y1="864" x2="1120" y2="864" stroke="url(#nmGoldGlowH)" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>

      {/* Minimal top chrome: small HARQ left · machined hardware knobs + sound, search, fullscreen right */}
      <header className="hi-topbar">
        <button
          type="button"
          className="hi-brand-btn"
          onClick={() => {
            setIndex(0);
            setPaused(false);
          }}
          aria-label="HARQ"
        >
          <HarqWordmark size="mini" />
        </button>

        <div className="hi-top-icons">
          <div className="nm-start-knobs">
            <button
              type="button"
              className="nm-knob is-sm"
              style={{ transform: `rotate(${index * -36}deg)` }}
              aria-label={es ? 'Obra anterior' : 'Previous slide'}
              title={es ? 'Obra anterior' : 'Previous slide'}
              onClick={() => { stepSlide(-1); setPaused(true); }}
            />
            <span className="nm-start-leds" aria-hidden="true">
              <span><i className="is-lit" /><i className="is-lit" /><i /><i /></span>
              <span><i className={soundEnabled ? 'is-lit' : ''} /><i className={soundEnabled ? 'is-lit' : ''} /><i className={!paused ? 'is-lit' : ''} /><i /></span>
            </span>
            <button
              type="button"
              className="nm-knob is-sm"
              style={{ transform: `rotate(${index * 36}deg)` }}
              aria-label={es ? 'Obra siguiente' : 'Next slide'}
              title={es ? 'Obra siguiente' : 'Next slide'}
              onClick={() => { stepSlide(1); setPaused(true); }}
            />
          </div>
          {onNavigate && <SpatialMenu es={es} page="start" go={onNavigate}/>}
          <button
            type="button"
            className={`hi-icon-btn ${searchOpen ? 'is-active' : ''}`}
            onClick={() => setSearchOpen((v) => !v)}
            aria-expanded={searchOpen}
            aria-label={es ? 'Buscar obra o ciudad' : 'Search work or city'}
            title={es ? 'Buscar' : 'Search'}
            data-inicio-search-toggle
          >
            {searchOpen ? <X size={17} strokeWidth={1.65} /> : <Search size={17} strokeWidth={1.65} />}
          </button>

          <button
            type="button"
            className="hi-icon-btn"
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? (es ? 'Salir de pantalla completa' : 'Exit fullscreen') : (es ? 'Pantalla completa' : 'Fullscreen')}
            title={isFullscreen ? (es ? 'Salir de pantalla completa' : 'Exit fullscreen') : (es ? 'Pantalla completa' : 'Fullscreen')}
            data-inicio-fullscreen
          >
            {isFullscreen ? <Minimize size={17} strokeWidth={1.65} /> : <Maximize size={17} strokeWidth={1.65} />}
          </button>
        </div>
      </header>

      {/* Ultra-minimal frosted quick search overlay (only when search icon clicked) */}
      {searchOpen && !entering && (
        <div className="hi-search-pop" role="dialog" aria-label={es ? 'Búsqueda rápida' : 'Quick search'} data-inicio-search-panel>
          <div className="hi-search-input-wrap">
            <Search size={14} className="hi-search-ico" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={es ? 'Buscar obra, ciudad o arquitecto…' : 'Search monument, city or architect…'}
            />
          </div>
          <div className="hi-search-list">
            {results.length === 0 ? (
              <p className="hi-search-empty">{es ? 'Sin resultados.' : 'No matches.'}</p>
            ) : (
              results.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    if (onOpenWork) onOpenWork(w);
                    else onStart();
                  }}
                >
                  <img src={w.image} alt="" loading="lazy" />
                  <span>
                    <strong>{t(w.title, lang)}</strong>
                    <small>{t(w.city, lang)} · {t(w.dateLabel, lang)}</small>
                  </span>
                </button>
              ))
            )}
          </div>
          {onNavigate && (
            <button
              type="button"
              className="hi-search-all"
              onClick={() => {
                setSearchOpen(false);
                onNavigate('catalog');
              }}
            >
              {es ? `Ver catálogo completo (${WORKS.length})` : `Browse full archive (${WORKS.length})`} →
            </button>
          )}
        </div>
      )}

      {/* Centered luxury lockup: | HARQ |  +  LET'S REBUILD THE WORLD  +  ENTER */}
      <section ref={heroLockupRef} className="hi-center" aria-hidden={entering}>
        <div className="hi-title-stage">
          <div className="hi-halo" aria-hidden="true" />

          <div className="hi-flare-bar is-left" aria-hidden="true">
            <span className="hi-flare-streak" />
            <i />
          </div>

          <h1 className="hi-title-wrap">
            <HarqWordmark size="hero" />
          </h1>

          <div className="hi-flare-bar is-right" aria-hidden="true">
            <i />
            <span className="hi-flare-streak" />
          </div>
        </div>

        <p className="hi-slogan">LET&apos;S REBUILD THE WORLD</p>

        <button
          type="button"
          className="hi-enter-pill"
          data-harq-start
          disabled={entering}
          onClick={onStart}
        >
          <span className="hi-enter-rim-top" aria-hidden="true" />
          <span className="hi-enter-rim-bot" aria-hidden="true" />
          <span className="hi-enter-label">ENTER</span>
        </button>
        <div className="v7-hero-links">
          {onNavigate && <button className="hi-daily-pill" type="button" disabled={entering} onClick={()=>onNavigate('atelier')}><ModelIcon size={16}/> Atelier 3D</button>}
          <button type="button" className="hi-daily-pill" disabled={entering}
          onClick={() => location.assign('duelo.html')}>
          <Swords size={16} /> {es ? 'Duelo de Reinos' : 'Duel of Kingdoms · ES'}
        </button>
        </div>
      </section>

      <div className="nm-start-bottom-right" hidden={entering || searchOpen}>
        <div className="hi-dots" role="tablist" aria-label={es ? 'Épocas en escena' : 'Featured eras'}>
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`${t(s.era, lang)} — ${t(s.title, lang)}`}
              title={`${t(s.era, lang)} · ${t(s.title, lang)}`}
              className={`hi-dot ${i === index ? 'is-active' : ''}`}
              onClick={() => {
                setIndex(i);
                setPaused(true);
              }}
            />
          ))}
        </div>
        <div className="v7-sequence" hidden={entering || searchOpen}>
          <button type="button" aria-label={es ? 'Obra anterior' : 'Previous work'} onClick={() => { stepSlide(-1); setPaused(true); }}><SlidePrev size={16} /></button>
          <span>{String(index + 1).padStart(2, '0')} <em>/ {SLIDES.length}</em></span>
          {!reduced && <button type="button" aria-label={paused ? (es ? 'Reanudar' : 'Resume') : (es ? 'Pausar' : 'Pause')} onClick={() => setPaused(v => !v)}>{paused ? <SlidePlay size={13} /> : <SlidePause size={13} />}</button>}
          <button type="button" aria-label={es ? 'Obra siguiente' : 'Next work'} onClick={() => { stepSlide(1); setPaused(true); }}><SlideNext size={16} /></button>
        </div>
      </div>

      {/* Bottom sculpted bezel dock: AUDIO ON/OFF + mini rotary dial + active era caption */}
      <footer className="hi-bottom" aria-hidden={entering}>
        <div className="nm-start-dock-pod">
          <div className="nm-start-dock-row">
            <button
              type="button"
              className={`hi-audio-toggle ${soundEnabled ? 'is-on' : ''}`}
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              data-inicio-audio-bottom
            >
              <span className="hi-audio-dot" aria-hidden="true" />
              {soundEnabled ? <AudioLines size={13} strokeWidth={1.7} /> : <VolumeX size={13} strokeWidth={1.7} />}
              <span>
                {soundEnabled
                  ? L(lang, { es: 'AUDIO ON', en: 'AUDIO ON', fr: 'AUDIO ON', pt: 'AUDIO ON', de: 'AUDIO ON', ar: 'الصوت مفعّل', zh: '音频 开' })
                  : L(lang, { es: 'AUDIO OFF', en: 'AUDIO OFF', fr: 'AUDIO OFF', pt: 'AUDIO OFF', de: 'AUDIO OFF', ar: 'الصوت مغلق', zh: '音频 关' })}
              </span>
            </button>
            <button
              type="button"
              className="nm-knob is-sm"
              style={{ transform: `rotate(${soundEnabled ? 42 : -42}deg)` }}
              aria-label={es ? 'Alternar audio' : 'Toggle audio'}
              onClick={onToggleSound}
            />
          </div>
          <span className="hi-slide-caption" key={slide.id}>
            {t(slide.era, lang)} · {t(slide.title, lang)}
          </span>
        </div>
      </footer>

      {/* Soft cinematic transition veil during ENTER */}
      {entering && <div className="hi-exit-veil" aria-hidden="true" />}
    </main>
  );
};

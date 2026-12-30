import { SpatialMenu } from '../spatial/SpatialMenu';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  LayoutGrid,
  Landmark,
  Maximize2,
  Menu,
  Minimize2,
  Minus,
  Moon,
  Palette,
  Search,
  Settings,
  Sun,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppScreen, AppSettings, Language } from '@/types/harq';
import { L, t, UI_TEXT } from '@/data/translations';
import { LANGUAGE_OPTIONS, LanguageFlag } from '@/components/ui/Flags';
import { recordText } from '@/components/ui/recordText';
import { ArchitoolEmblem } from '@/components/ui/ArchitoolEmblem';
import { FEATURE_FLAGS } from '@/config/featureFlags';

interface TitleBarProps {
  screen: AppScreen;
  onNavigate: (s: AppScreen) => void;
  onBack?: () => void;
  settings: AppSettings;
  onSetLang: (lang: Language) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  coordsLabel?: string;
}

type OpenMenuId = 'none' | 'globe' | 'harq' | 'harte';

export const TitleBar: React.FC<TitleBarProps> = ({
  screen,
  onNavigate,
  onBack,
  settings: { lang, theme, soundEnabled },
  onSetLang,
  onToggleTheme,
  onToggleSound,
  onOpenSettings,
}) => {
  const desktop = window.harqDesktop?.isDesktop;
  const es = lang === 'es';
  const isGlobe = screen === 'globe';
  const [langOpen, setLangOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenuId>('none');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const leaveTimer = useRef<number | null>(null);
  const openedByHoverAt = useRef<{ id: OpenMenuId; at: number }>({ id: 'none', at: 0 });
  const lastPointerType = useRef<string>('mouse');

  const langMenuRef = useRef<HTMLDivElement>(null);
  const langToggleRef = useRef<HTMLButtonElement>(null);
  const globeDropRef = useRef<HTMLDivElement>(null);
  const globeTriggerRef = useRef<HTMLButtonElement>(null);
  const globeMenuRef = useRef<HTMLDivElement>(null);
  const harqDropRef = useRef<HTMLDivElement>(null);
  const harqTriggerRef = useRef<HTMLButtonElement>(null);
  const harqMenuRef = useRef<HTMLDivElement>(null);
  const harteDropRef = useRef<HTMLDivElement>(null);
  const harteTriggerRef = useRef<HTMLButtonElement>(null);
  const harteMenuRef = useRef<HTMLDivElement>(null);

  const clearCloseTimer = () => {
    if (leaveTimer.current !== null) {
      window.clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
  };

  const showMenu = useCallback((id: Exclude<OpenMenuId, 'none'>, byHover = false) => {
    clearCloseTimer();
    setOpenMenu((prev) => {
      if (byHover && prev !== id) openedByHoverAt.current = { id, at: Date.now() };
      return id;
    });
  }, []);

  const closeMenuNow = useCallback(() => {
    clearCloseTimer();
    setOpenMenu('none');
  }, []);

  const scheduleClose = () => {
    clearCloseTimer();
    leaveTimer.current = window.setTimeout(() => setOpenMenu('none'), 180);
  };

  useEffect(() => () => clearCloseTimer(), []);

  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  useEffect(() => {
    if (!langOpen) return;
    const dismiss = (e: Event) => {
      if (!langMenuRef.current?.contains(e.target as Node)) setLangOpen(false);
    };
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setLangOpen(false);
        langToggleRef.current?.focus();
      }
    };
    window.addEventListener('pointerdown', dismiss);
    window.addEventListener('focusin', dismiss);
    window.addEventListener('keydown', close);
    return () => {
      window.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('focusin', dismiss);
      window.removeEventListener('keydown', close);
    };
  }, [langOpen]);

  useEffect(() => {
    if (openMenu === 'none') return;
    const activeDrop =
      openMenu === 'globe' ? globeDropRef.current : openMenu === 'harte' ? harteDropRef.current : harqDropRef.current;
    const activeTrigger =
      openMenu === 'globe' ? globeTriggerRef.current : openMenu === 'harte' ? harteTriggerRef.current : harqTriggerRef.current;
    const dismiss = (e: Event) => {
      if (!activeDrop?.contains(e.target as Node)) setOpenMenu('none');
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpenMenu('none');
        activeTrigger?.focus();
      }
    };
    window.addEventListener('pointerdown', dismiss);
    window.addEventListener('keydown', onEscape, true);
    return () => {
      window.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('keydown', onEscape, true);
    };
  }, [openMenu]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onEscape, true);
    return () => window.removeEventListener('keydown', onEscape, true);
  }, [mobileDrawerOpen]);

  const globeActive = ['globe', 'ancient-globe', 'community', 'admin'].includes(screen);
  const harqActive = ['catalog', 'cities', 'codex', 'quizz', 'daily', 'geo', 'timeline', 'campaign', 'civilizations', 'concepts'].includes(screen);

  const go = (s: AppScreen) => {
    closeMenuNow();
    setMobileDrawerOpen(false);
    onNavigate(s);
  };

  // Private owner-only shortcut (Ctrl+Shift+Alt+J) opens Back Office without exposing it in public UI
  useEffect(() => {
    const onOwnerKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.altKey && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        go('admin');
      }
    };
    window.addEventListener('keydown', onOwnerKey);
    return () => window.removeEventListener('keydown', onOwnerKey);
  });

  const goHarteDiscipline = (disc: 'landing' | 'pintura' | 'escultura') => {
    closeMenuNow();
    setMobileDrawerOpen(false);
    onNavigate('harte');
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('harq:harte-discipline', { detail: disc }));
    }, 30);
  };

  const makeKeyHandler = (
    id: Exclude<OpenMenuId, 'none'>,
    menuRef: React.RefObject<HTMLDivElement | null>,
    triggerRef: React.RefObject<HTMLButtonElement | null>,
  ) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    const isOpen = openMenu === id;
    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      e.stopPropagation();
      closeMenuNow();
      triggerRef.current?.focus();
      return;
    }
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
    const activeIdx = items.indexOf(document.activeElement as HTMLButtonElement);
    const focusAt = (idx: number) => {
      if (!items.length) return;
      items[((idx % items.length) + items.length) % items.length]?.focus();
    };
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      showMenu(id, false);
      window.requestAnimationFrame(() => {
        const nextItems = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
        nextItems[0]?.focus();
      });
      return;
    }
    if (!isOpen || !items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      focusAt(activeIdx === -1 ? 0 : activeIdx + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      focusAt(activeIdx === -1 ? items.length - 1 : activeIdx - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusAt(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusAt(items.length - 1);
    }
  };

  const handleDropBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      closeMenuNow();
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen().catch(() => undefined);
  };

  const emblemVariant = screen === 'globe' || screen === 'ancient-globe' || theme === 'dark' ? 'gold' : 'dark';

  return (
    <header
      className={`app-drag hq-header at-header ${isGlobe ? 'is-globe-hud' : ''}`}
      data-home={screen === 'start'}
      data-screen={screen}
      data-native={!!desktop}
    >
      {onBack ? (
        <button className="hq-pop app-no-drag" data-harq-return onClick={onBack} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <ArrowLeft size={15} />
          {recordText(lang)('back')}
        </button>
      ) : (
        <div className="at-brand-stack app-no-drag">
          <div className="at-brand-row">
            <button
              type="button"
              className="hq-brand at-brand"
              onClick={() => go('globe')}
              title="HARQ · Let's rebuild the world"
            >
              <ArchitoolEmblem size={isGlobe ? 30 : 26} variant={emblemVariant} className="at-brand-emblem" />
            </button>
            <span className="at-brand-text-col">
              <button
                type="button"
                className="at-brand-wordmark-btn"
                onClick={() => go('globe')}
              >
                <span className="at-brand-wordmark">HARQ</span>
              </button>
              {isGlobe && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3, marginTop: 2 }}>
                  <button
                    type="button"
                    data-harq-nav="ancient-globe"
                    className="at-brand-subline-btn"
                    onClick={() => go('ancient-globe')}
                    title={es ? 'Abrir Globo del Mundo Antiguo' : 'Open Ancient World Globe'}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '2px 9px',
                      borderRadius: 9999,
                      border: '1px solid rgba(228,197,135,0.48)',
                      background: 'linear-gradient(135deg, rgba(228,197,135,0.18), rgba(14,18,26,0.72))',
                      boxShadow: 'inset 0 1px 0 rgba(255,245,214,0.22), 0 4px 12px rgba(0,0,0,0.35)',
                    }}
                  >
                    <span className="at-brand-subline" style={{ color: '#f5dca0', fontSize: 9.5, letterSpacing: '0.14em' }}>
                      {L(lang, {
                        es: 'MUNDO ANTIGUO',
                        en: 'ANCIENT WORLD',
                        fr: 'MONDE ANTIQUE',
                        pt: 'MUNDO ANTIGO',
                        de: 'ANTIKE WELT',
                        ar: 'العالم القديم',
                        zh: '古代世界',
                      })}
                    </span>
                  </button>
                  {FEATURE_FLAGS.conquistadores && (
                    <button
                      type="button"
                      data-harq-nav="new-world"
                      className="at-brand-subline-btn"
                      onClick={() => {
                        closeMenuNow();
                        window.location.hash = '#/mundos/nuevo-mundo';
                      }}
                      title={es ? 'Abrir Nuevo Mundo · Conquistadores y Rutas' : 'Open New World · Voyages & Empires'}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '2px 9px',
                        borderRadius: 9999,
                        border: '1px solid rgba(125,211,252,0.45)',
                        background: 'linear-gradient(135deg, rgba(56,189,248,0.16), rgba(12,20,32,0.72))',
                        boxShadow: 'inset 0 1px 0 rgba(224,242,254,0.22), 0 4px 12px rgba(0,0,0,0.35)',
                      }}
                    >
                      <span className="at-brand-subline" style={{ color: '#9ed6ff', fontSize: 9.5, letterSpacing: '0.14em' }}>
                        {L(lang, {
                          es: 'NUEVO MUNDO',
                          en: 'NEW WORLD',
                          fr: 'NOUVEAU MONDE',
                          pt: 'NOVO MUNDO',
                          de: 'NEUE WELT',
                          ar: 'العالم الجديد',
                          zh: '新世界',
                        })}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </span>
          </div>
        </div>
      )}

      {/* Center navigation: Inicio · Globo 360° ▾ · HARQ ▾ · HARTE · Descargas */}
      <nav className="app-no-drag at-nav-pill" dir={lang === 'ar' ? 'rtl' : 'ltr'} aria-label={es ? 'Navegación principal' : 'Primary navigation'}>
        <button
          type="button"
          data-harq-nav="start"
          aria-current={screen === 'start' ? 'page' : undefined}
          onClick={() => go('start')}
        >
          <span>{t(UI_TEXT.navStart, lang)}</span>
        </button>

        {/* Dedicated Globo 360° tab between Inicio and HARQ (dropdown: ONLY Portal comunidad & Back office) */}
        <div
          ref={globeDropRef}
          className="hq-nav-drop at-harq-drop"
          data-open={openMenu === 'globe'}
          onMouseEnter={() => showMenu('globe', true)}
          onMouseLeave={scheduleClose}
          onKeyDown={makeKeyHandler('globe', globeMenuRef, globeTriggerRef)}
          onBlur={handleDropBlur}
        >
          <div className="at-harq-trigger-group">
            <button
              ref={globeTriggerRef}
              type="button"
              data-harq-nav="globe"
              aria-current={globeActive ? 'page' : undefined}
              aria-haspopup="menu"
              aria-expanded={openMenu === 'globe'}
              aria-controls="globe-primary-menu"
              onPointerDown={(e) => {
                lastPointerType.current = e.pointerType || 'mouse';
              }}
              onClick={() => {
                if (lastPointerType.current === 'touch' && openMenu !== 'globe') {
                  showMenu('globe', false);
                  return;
                }
                go('globe');
              }}
            >
              <span>{t(UI_TEXT.navGlobe, lang)}</span>
            </button>
            <button
              type="button"
              className="at-harq-caret"
              data-harq-menu-toggle="globe"
              aria-label={es ? 'Desplegar menú Globo 360°' : 'Toggle Globe 360° menu'}
              aria-expanded={openMenu === 'globe'}
              aria-controls="globe-primary-menu"
              onClick={(e) => {
                if (e.detail > 0 && openMenu === 'globe' && openedByHoverAt.current.id === 'globe' && Date.now() - openedByHoverAt.current.at < 400) {
                  return;
                }
                openMenu === 'globe' ? closeMenuNow() : showMenu('globe', false);
              }}
            >
              <ChevronDown size={13} strokeWidth={2.2} style={{ flexShrink: 0 }} />
            </button>
          </div>

          {openMenu === 'globe' && (
            <div
              ref={globeMenuRef}
              id="globe-primary-menu"
              className="hq-nav-menu hq-popover at-harq-dropdown at-globe-only-dropdown"
              role="menu"
              data-harq-dropdown="globe"
              aria-label={t(UI_TEXT.navGlobe, lang)}
            >
              <div className="at-harq-menu-row">
                <button
                  type="button"
                  role="menuitem"
                  data-harq-nav="community"
                  aria-current={screen === 'community' ? 'page' : undefined}
                  onClick={() => go('community')}
                >
                  <Users size={13} />
                  <span>{L(lang, { es: 'Portal comunidad', en: 'Community portal', fr: 'Portail communauté', pt: 'Portal comunidade', de: 'Community-Portal', ar: 'بوابة المجتمع', zh: '社区门户' })}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Primary HARQ tab (sibling of HARTE) — dropdown: Ciudades · Arquitectos · Obras · Quiz */}
        <div
          ref={harqDropRef}
          className="hq-nav-drop at-harq-drop"
          data-open={openMenu === 'harq'}
          onMouseEnter={() => showMenu('harq', true)}
          onMouseLeave={scheduleClose}
          onKeyDown={makeKeyHandler('harq', harqMenuRef, harqTriggerRef)}
          onBlur={handleDropBlur}
        >
          <div className="at-harq-trigger-group">
            <button
              ref={harqTriggerRef}
              type="button"
              data-harq-nav="harq"
              aria-current={harqActive ? 'page' : undefined}
              aria-haspopup="menu"
              aria-expanded={openMenu === 'harq'}
              aria-controls="harq-primary-menu"
              onPointerDown={(e) => {
                lastPointerType.current = e.pointerType || 'mouse';
              }}
              onClick={() => {
                if (lastPointerType.current === 'touch' && openMenu !== 'harq') {
                  showMenu('harq', false);
                  return;
                }
                go('catalog');
              }}
            >
              <span>HARQ</span>
            </button>
            <button
              type="button"
              className="at-harq-caret"
              data-harq-menu-toggle="harq"
              aria-label={es ? 'Desplegar menú HARQ' : 'Toggle HARQ menu'}
              aria-expanded={openMenu === 'harq'}
              aria-controls="harq-primary-menu"
              onClick={(e) => {
                if (e.detail > 0 && openMenu === 'harq' && openedByHoverAt.current.id === 'harq' && Date.now() - openedByHoverAt.current.at < 400) {
                  return;
                }
                openMenu === 'harq' ? closeMenuNow() : showMenu('harq', false);
              }}
            >
              <ChevronDown size={13} strokeWidth={2.2} style={{ flexShrink: 0 }} />
            </button>
          </div>

          {openMenu === 'harq' && (
            <div
              ref={harqMenuRef}
              id="harq-primary-menu"
              className="hq-nav-menu hq-popover at-harq-dropdown"
              role="menu"
              data-harq-dropdown="harq"
              aria-label="HARQ"
            >
              <div className="at-harq-menu-row">
                <button
                  type="button"
                  role="menuitem"
                  data-harq-nav="cities"
                  aria-current={screen === 'cities' ? 'page' : undefined}
                  onClick={() => go('cities')}
                >
                  <Building2 size={16} />
                  <span>{t(UI_TEXT.navCities, lang)}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  data-harq-nav="codex"
                  aria-current={screen === 'codex' ? 'page' : undefined}
                  onClick={() => go('codex')}
                >
                  <BookOpen size={16} />
                  <span>{L(lang, { es: 'Arquitectos', en: 'Architects', fr: 'Architectes', de: 'Architekten', pt: 'Arquitetos', ar: 'المعماريون', zh: '建筑师' })}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  data-harq-nav="catalog"
                  aria-current={screen === 'catalog' ? 'page' : undefined}
                  onClick={() => go('catalog')}
                >
                  <LayoutGrid size={16} />
                  <span>{t(UI_TEXT.navWorks, lang)}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  data-harq-nav="quizz"
                  aria-current={screen === 'quizz' ? 'page' : undefined}
                  onClick={() => go('quizz')}
                >
                  <Trophy size={16} />
                  <span>{L(lang, { es: 'Quiz', en: 'Quiz', fr: 'Quiz', pt: 'Quiz', de: 'Quiz', ar: 'اختبار', zh: '问答挑战' })}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* HARTE dropdown (matching HARQ ▾): Arte · Pintura & Escultura */}
        <div
          ref={harteDropRef}
          className="hq-nav-drop at-harq-drop"
          data-open={openMenu === 'harte'}
          onMouseEnter={() => showMenu('harte', true)}
          onMouseLeave={scheduleClose}
          onKeyDown={makeKeyHandler('harte', harteMenuRef, harteTriggerRef)}
          onBlur={handleDropBlur}
        >
          <div className="at-harq-trigger-group">
            <button
              ref={harteTriggerRef}
              type="button"
              data-harq-nav="harte"
              aria-current={screen === 'harte' ? 'page' : undefined}
              aria-haspopup="menu"
              aria-expanded={openMenu === 'harte'}
              aria-controls="harte-primary-menu"
              onPointerDown={(e) => {
                lastPointerType.current = e.pointerType || 'mouse';
              }}
              onClick={() => {
                if (lastPointerType.current === 'touch' && openMenu !== 'harte') {
                  showMenu('harte', false);
                  return;
                }
                goHarteDiscipline('landing');
              }}
            >
              <span>HARTE</span>
            </button>
            <button
              type="button"
              className="at-harq-caret"
              data-harq-menu-toggle="harte"
              aria-label={es ? 'Desplegar menú HARTE' : 'Toggle HARTE menu'}
              aria-expanded={openMenu === 'harte'}
              aria-controls="harte-primary-menu"
              onClick={(e) => {
                if (e.detail > 0 && openMenu === 'harte' && openedByHoverAt.current.id === 'harte' && Date.now() - openedByHoverAt.current.at < 400) {
                  return;
                }
                openMenu === 'harte' ? closeMenuNow() : showMenu('harte', false);
              }}
            >
              <ChevronDown size={13} strokeWidth={2.2} style={{ flexShrink: 0 }} />
            </button>
          </div>

          {openMenu === 'harte' && (
            <div
              ref={harteMenuRef}
              id="harte-primary-menu"
              className="hq-nav-menu hq-popover at-harq-dropdown"
              role="menu"
              data-harq-dropdown="harte"
              aria-label="HARTE"
            >
              <div className="at-harq-menu-row">
                <button
                  type="button"
                  role="menuitem"
                  data-harq-nav="harte-pintura"
                  onClick={() => goHarteDiscipline('pintura')}
                >
                  <Palette size={15} />
                  <span>{L(lang, { es: 'Arte · Pintura', en: 'Art · Painting', fr: 'Art · Peinture', pt: 'Arte · Pintura', de: 'Kunst · Malerei', ar: 'الفن · الرسم', zh: '艺术 · 绘画' })}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  data-harq-nav="harte-escultura"
                  onClick={() => goHarteDiscipline('escultura')}
                >
                  <Landmark size={15} />
                  <span>{L(lang, { es: 'Escultura', en: 'Sculpture', fr: 'Sculpture', pt: 'Escultura', de: 'Skulptur', ar: 'النحت', zh: '雕塑' })}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          data-harq-nav="downloads"
          aria-current={screen === 'downloads' ? 'page' : undefined}
          onClick={() => go('downloads')}
        >
          <span>{t(UI_TEXT.navDownloads, lang)}</span>
        </button>

        {screen === 'work3d' && (
          <button type="button" data-harq-nav="work3d" aria-current="page" onClick={() => go('work3d')}>
            <span>{t(UI_TEXT.navStudio3D, lang)}</span>
          </button>
        )}
      </nav>

      {/* Right minimal utility icons */}
      <div className="hq-tools at-tools-pill app-no-drag">
        <SpatialMenu es={es} page={screen} go={go}/>
        <button
          type="button"
          data-harq-cmdk-btn
          title={es ? 'Buscar / Comandos (Ctrl+K)' : 'Search / Commands (Ctrl+K)'}
          onClick={() => window.dispatchEvent(new CustomEvent('harq:open-command-palette'))}
        >
          <Search size={15} />
        </button>
        <button
          type="button"
          data-harq-mute
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          title={t(soundEnabled ? UI_TEXT.soundOn : UI_TEXT.soundOff, lang)}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
        <button
          type="button"
          className="hq-mobile-menu-btn"
          data-harq-mobile-menu
          aria-expanded={mobileDrawerOpen}
          aria-label={es ? 'Menú de navegación' : 'Navigation menu'}
          onClick={() => setMobileDrawerOpen((v) => !v)}
        >
          {mobileDrawerOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
        {isGlobe && (
          <>
            <button
              type="button"
              data-harq-fullscreen
              title={es ? 'Pantalla completa' : 'Fullscreen'}
              onClick={toggleFullscreen}
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={14} />}
            </button>
          </>
        )}
        {!isGlobe && screen !== 'start' && (
          <button
            type="button"
            className="hq-theme"
            onClick={onToggleTheme}
            title={t(theme === 'dark' ? UI_TEXT.lightMode : UI_TEXT.darkMode, lang)}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        )}
        <div ref={langMenuRef} className="hq-lang">
          <button
            ref={langToggleRef}
            type="button"
            aria-expanded={langOpen}
            onClick={() => setLangOpen((v) => !v)}
            title={t(UI_TEXT.languageLabel, lang)}
          >
            <span>{lang.toUpperCase()}</span>
          </button>
          {langOpen && (
            <div className="hq-lang-list hq-popover" data-no-i18n>
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  aria-pressed={lang === opt.code}
                  onClick={() => {
                    onSetLang(opt.code);
                    setLangOpen(false);
                    langToggleRef.current?.focus();
                  }}
                >
                  <LanguageFlag lang={opt.code} />
                  <span lang={opt.code}>{opt.nativeName}</span>
                  {lang === opt.code && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>
        <button type="button" className="hq-cog" title={t(UI_TEXT.settingsButton, lang)} onClick={onOpenSettings}>
          <Settings size={15} />
        </button>
        {desktop && (
          <div className="hq-window">
            <button type="button" onClick={() => window.harqDesktop?.minimize()} aria-label="Minimize">
              <Minus size={14} />
            </button>
            <button type="button" onClick={() => window.harqDesktop?.maximize()} aria-label="Maximize">
              <Maximize2 size={13} />
            </button>
            <button type="button" onClick={() => window.harqDesktop?.close()} aria-label="Close">
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      {mobileDrawerOpen &&
        createPortal(
          <>
            <div className="hq-mobile-drawer-backdrop" onClick={() => setMobileDrawerOpen(false)} />
            <aside className="hq-cad-frame hq-mobile-drawer" data-mobile-drawer-panel aria-label={es ? 'Menú móvil HARQ' : 'HARQ mobile menu'}>
              {([
                ['start', t(UI_TEXT.navStart, lang)],
                ['globe', t(UI_TEXT.navGlobe, lang)],
                ['cities', t(UI_TEXT.navCities, lang)],
                ['codex', L(lang, { es: 'Arquitectos', en: 'Architects', fr: 'Architectes', de: 'Architekten', pt: 'Arquitetos', ar: 'المعماريون', zh: '建筑师' })],
                ['catalog', t(UI_TEXT.navWorks, lang)],
                ['quizz', L(lang, { es: 'Quiz', en: 'Quiz', fr: 'Quiz', pt: 'Quiz', de: 'Quiz', ar: 'اختبار', zh: '问答挑战' })],
                ['harte', 'HARTE'],
                ['downloads', t(UI_TEXT.navDownloads, lang)],
                ['community', L(lang, { es: 'Portal comunidad', en: 'Community Portal', fr: 'Portail communauté', pt: 'Portal comunidade', de: 'Community-Portal', ar: 'بوابة المجتمع', zh: '社区门户' })],
              ] as [AppScreen, string][]).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  className="hq-mobile-drawer-item"
                  aria-current={screen === id ? 'page' : undefined}
                  onClick={() => go(id)}
                >
                  {lbl}
                </button>
              ))}
            </aside>
          </>,
          document.body,
        )}
    </header>
  );
};

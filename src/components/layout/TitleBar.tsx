import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Box,
  Check,
  ChevronDown,
  Compass,
  Download,
  Globe2,
  Home,
  Layers,
  LayoutGrid,
  Maximize2,
  Minus,
  Moon,
  Settings,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppScreen, AppSettings, Language } from '@/types/harq';
import { L, t, UI_TEXT } from '@/data/translations';
import { LANGUAGE_OPTIONS, LanguageFlag } from '@/components/ui/Flags';
import { recordText } from '@/components/ui/recordText';

interface TitleBarProps {
  screen: AppScreen;
  onNavigate: (s: AppScreen) => void;
  onBack?: () => void;
  settings: AppSettings;
  onSetLang: (lang: Language) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
}

type DropdownId = 'none' | 'globe' | 'arch';

export const TitleBar: React.FC<TitleBarProps> = ({
  screen, onNavigate, onBack, settings: { lang, theme, soundEnabled },
  onSetLang, onToggleTheme, onToggleSound, onOpenSettings,
}) => {
  const desktop = window.harqDesktop?.isDesktop;
  const [langOpen, setLangOpen] = useState(false);
  const [hoverMenu, setHoverMenu] = useState<DropdownId>('none');
  const leaveTimer = useRef<number | null>(null);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  const openMenu = (id: DropdownId) => {
    if (leaveTimer.current !== null) {
      window.clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
    setHoverMenu(id);
  };
  const scheduleClose = () => {
    if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setHoverMenu('none'), 140);
  };

  useEffect(() => {
    if (!langOpen) return;
    const dismiss = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) setLangOpen(false);
    };
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setLangOpen(false); toggle.current?.focus(); }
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

  const globeChildActive = ['globe', 'catalog', 'cities', 'codex', 'quizz'].includes(screen);
  const archChildActive = ['alarife', 'concrete'].includes(screen);

  const go = (s: AppScreen) => {
    setHoverMenu('none');
    onNavigate(s);
  };

  return (
    <header className="app-drag hq-header" data-home={screen === 'start'} data-native={!!desktop}>
      {onBack ? (
        <button className="hq-pop app-no-drag" data-harq-return onClick={onBack} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <ArrowLeft size={16} />{recordText(lang)('back')}
        </button>
      ) : (
        <button className="hq-brand app-no-drag" onClick={() => go('start')} title="ARCHITOOL · Architecture & Engineering OS">
          <img src="assets/architool-emblem.jpg" alt="ARCHITOOL" className="hq-brand-emblem" />
          <span>ARCHITOOL</span>
        </button>
      )}

      <nav className="app-no-drag" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <button data-harq-nav="start" aria-current={screen === 'start' ? 'page' : undefined} onClick={() => go('start')}>
          <Home size={15} /><span>{t(UI_TEXT.navStart, lang)}</span>
        </button>

        {/* GLOBO 360° Hover Dropdown (Obras · Ciudades · Códex · Quizz) */}
        <div
          className="hq-nav-drop"
          onMouseEnter={() => openMenu('globe')}
          onMouseLeave={scheduleClose}
        >
          <button
            data-harq-nav="globe"
            aria-current={globeChildActive ? 'page' : undefined}
            aria-expanded={hoverMenu === 'globe'}
            onClick={() => go('globe')}
          >
            <Globe2 size={15} /><span>{t(UI_TEXT.navGlobe, lang)}</span><ChevronDown size={12} className="hq-nav-chev" />
          </button>
          {hoverMenu === 'globe' && (
            <div className="hq-nav-menu hq-popover" role="menu">
              <button data-harq-nav="catalog" aria-current={screen === 'catalog' ? 'page' : undefined} onClick={() => go('catalog')}>
                <LayoutGrid size={14} /><span>{t(UI_TEXT.navWorks, lang)}</span><em>01</em>
              </button>
              <button data-harq-nav="cities" aria-current={screen === 'cities' ? 'page' : undefined} onClick={() => go('cities')}>
                <Building2 size={14} /><span>{t(UI_TEXT.navCities, lang)}</span><em>02</em>
              </button>
              <button data-harq-nav="codex" aria-current={screen === 'codex' ? 'page' : undefined} onClick={() => go('codex')}>
                <BookOpen size={14} /><span>{t(UI_TEXT.navCodex, lang)}</span><em>03</em>
              </button>
              <button data-harq-nav="quizz" aria-current={screen === 'quizz' ? 'page' : undefined} onClick={() => go('quizz')}>
                <Trophy size={14} /><span>{t(UI_TEXT.navQuizz, lang)}</span><em>04</em>
              </button>
            </div>
          )}
        </div>

        {/* ARQUITECTURA Hover Dropdown (Alarife · Hormigón y Acero) */}
        <div
          className="hq-nav-drop"
          onMouseEnter={() => openMenu('arch')}
          onMouseLeave={scheduleClose}
        >
          <button
            aria-current={archChildActive ? 'page' : undefined}
            aria-expanded={hoverMenu === 'arch'}
            onClick={() => go('alarife')}
          >
            <Compass size={15} />
            <span>{L(lang, { es: 'Arquitectura', en: 'Architecture', fr: 'Architecture', pt: 'Arquitetura', de: 'Architektur', ar: 'العمارة', zh: '建筑工程' })}</span>
            <ChevronDown size={12} className="hq-nav-chev" />
          </button>
          {hoverMenu === 'arch' && (
            <div className="hq-nav-menu hq-popover" role="menu">
              <button data-harq-nav="alarife" aria-current={screen === 'alarife' ? 'page' : undefined} onClick={() => go('alarife')}>
                <Compass size={14} /><span>{t(UI_TEXT.navAlarife, lang)}</span><em>BIM/GIS</em>
              </button>
              <button data-harq-nav="concrete" aria-current={screen === 'concrete' ? 'page' : undefined} onClick={() => go('concrete')}>
                <Layers size={14} /><span>{t(UI_TEXT.navConcrete, lang)}</span><em>LAB 3D</em>
              </button>
            </div>
          )}
        </div>

        <button data-harq-nav="downloads" aria-current={screen === 'downloads' ? 'page' : undefined} onClick={() => go('downloads')}>
          <Download size={15} /><span>{t(UI_TEXT.navDownloads, lang)}</span>
        </button>

        {screen === 'work3d' && (
          <button data-harq-nav="work3d" aria-current="page" onClick={() => go('work3d')}>
            <Box size={15} /><span>{t(UI_TEXT.navStudio3D, lang)}</span>
          </button>
        )}
      </nav>

      <div className="hq-tools app-no-drag">
        <button onClick={onToggleSound} aria-pressed={soundEnabled} title={t(soundEnabled ? UI_TEXT.soundOn : UI_TEXT.soundOff, lang)}>
          {soundEnabled ? <Volume2 /> : <VolumeX />}
        </button>
        {screen !== 'start' && (
          <button className="hq-theme" onClick={onToggleTheme} title={t(theme === 'dark' ? UI_TEXT.lightMode : UI_TEXT.darkMode, lang)}>
            {theme === 'dark' ? <Sun /> : <Moon />}
          </button>
        )}
        <div ref={menu} className="hq-lang">
          <button ref={toggle} aria-expanded={langOpen} onClick={() => setLangOpen((v) => !v)} title={t(UI_TEXT.languageLabel, lang)}>
            <Globe2 /><span>{lang.toUpperCase()}</span><ChevronDown size={12} />
          </button>
          {langOpen && (
            <div className="hq-lang-list hq-popover">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  aria-pressed={lang === opt.code}
                  onClick={() => { onSetLang(opt.code); setLangOpen(false); toggle.current?.focus(); }}
                >
                  <LanguageFlag lang={opt.code} /><span lang={opt.code}>{opt.nativeName}</span>
                  {lang === opt.code && <Check size={14} />}
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="hq-cog" title={t(UI_TEXT.settingsButton, lang)} onClick={onOpenSettings}><Settings /></button>
        {desktop && (
          <div className="hq-window">
            <button onClick={() => window.harqDesktop?.minimize()} aria-label="Minimize"><Minus /></button>
            <button onClick={() => window.harqDesktop?.maximize()} aria-label="Maximize"><Maximize2 /></button>
            <button onClick={() => window.harqDesktop?.close()} aria-label="Close"><X /></button>
          </div>
        )}
      </div>
    </header>
  );
};

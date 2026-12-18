import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Building2, Box, Check, ChevronDown, Download, Globe2, Home, LayoutGrid,
  Maximize2, Minus, Moon, Settings, Sun, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import type { AppScreen, AppSettings, Language } from '@/types/harq';
import { t, UI_TEXT } from '@/data/translations';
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

const destinations = [
  ['start', UI_TEXT.navStart, Home], ['globe', UI_TEXT.navGlobe, Globe2],
  ['catalog', UI_TEXT.navWorks, LayoutGrid], ['cities', UI_TEXT.navCities, Building2],
  ['codex', UI_TEXT.navCodex, BookOpen], ['downloads', UI_TEXT.navDownloads, Download],
  ['quizz', UI_TEXT.navQuizz, Trophy],
  ['work3d', UI_TEXT.navStudio3D, Box],
] as const;

export const TitleBar: React.FC<TitleBarProps> = ({
  screen, onNavigate, onBack, settings: { lang, theme, soundEnabled },
  onSetLang, onToggleTheme, onToggleSound, onOpenSettings,
}) => {
  const desktop = window.harqDesktop?.isDesktop;
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); }
    };
    window.addEventListener('pointerdown', dismiss);
    window.addEventListener('focusin', dismiss);
    window.addEventListener('keydown', close);
    return () => {
      window.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('focusin', dismiss);
      window.removeEventListener('keydown', close);
    };
  }, [open]);
  return <header className="app-drag hq-header" data-home={screen === 'start'} data-native={!!desktop}>
    {onBack ? <button className="hq-pop app-no-drag" data-harq-return onClick={onBack} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <ArrowLeft size={18}/>{recordText(lang)('back')}
    </button> : <button className="hq-brand app-no-drag" onClick={() => onNavigate('start')} title={t(UI_TEXT.subtitleApp, lang)}>
      <svg viewBox="0 0 36 42" stroke="currentColor" fill="none" strokeWidth="1.45" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 36V12L18 3l16 9v24l-6-3.5V16L18 10 8 16v16.5z"/>
        <path d="M14 39V19l4-2.5 4 2.5v20M2 25l16-9 16 9M8 32l10-6 10 6"/>
      </svg><span>HARQ</span>
    </button>}
    <nav className="app-no-drag" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {destinations.map(([id, label, Icon]) => (id !== 'work3d' || screen === 'work3d') &&
        <button data-harq-nav={id} key={id} aria-current={screen === id ? 'page' : undefined}
          title={t(label, lang)} onClick={() => onNavigate(id)}>
          <Icon size={16} /><span>{t(label, lang)}</span>
        </button>)}
    </nav>
    <div className="hq-tools app-no-drag">
      <button onClick={onToggleSound} aria-pressed={soundEnabled}
        title={t(soundEnabled ? UI_TEXT.soundOn : UI_TEXT.soundOff, lang)}>
        {soundEnabled ? <Volume2 /> : <VolumeX />}
      </button>
      {screen !== 'start' && <button className="hq-theme" onClick={onToggleTheme}
        title={t(theme === 'dark' ? UI_TEXT.lightMode : UI_TEXT.darkMode, lang)}>
        {theme === 'dark' ? <Sun /> : <Moon />}
      </button>}
      <div ref={menu} className="hq-lang">
        <button ref={toggle} aria-expanded={open} onClick={() => setOpen(v => !v)} title={t(UI_TEXT.languageLabel, lang)}>
          <Globe2 /><span>{lang.toUpperCase()}</span><ChevronDown size={12} />
        </button>
        {open && <div className="hq-lang-list hq-popover">
          {LANGUAGE_OPTIONS.map(opt =>
            <button key={opt.code} aria-pressed={lang === opt.code}
              onClick={() => { onSetLang(opt.code); setOpen(false); toggle.current?.focus(); }}>
              <LanguageFlag lang={opt.code} /><span lang={opt.code}>{opt.nativeName}</span>
              {lang === opt.code && <Check size={14} />}
            </button>)}
        </div>}
      </div>
      <button className="hq-cog" title={t(UI_TEXT.settingsButton, lang)} onClick={onOpenSettings}><Settings /></button>
      {desktop && <div className="hq-window">
        <button onClick={() => window.harqDesktop?.minimize()} aria-label="Minimize"><Minus /></button>
        <button onClick={() => window.harqDesktop?.maximize()} aria-label="Maximize"><Maximize2 /></button>
        <button onClick={() => window.harqDesktop?.close()} aria-label="Close"><X /></button>
      </div>}
    </div>
  </header>;
};

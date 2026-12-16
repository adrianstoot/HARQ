import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Building2,
  Box,
  Check,
  ChevronDown,
  Globe2,
  Home,
  LayoutGrid,
  Maximize2,
  Minus,
  Moon,
  Settings,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AppScreen, AppSettings, Language } from '@/types/harq';
import { t, UI_TEXT } from '@/data/translations';
import { LANGUAGE_OPTIONS, LanguageFlag } from '@/components/ui/Flags';

interface TitleBarProps {
  screen: AppScreen;
  onNavigate: (s: AppScreen) => void;
  settings: AppSettings;
  onSetLang: (lang: Language) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
}

export const TitleBar: React.FC<TitleBarProps> = ({
  screen,
  onNavigate,
  settings,
  onSetLang,
  onToggleTheme,
  onToggleSound,
  onOpenSettings,
}) => {
  const { lang, theme, soundEnabled } = settings;
  const isStart = screen === 'start';
  const isDesktop = typeof window !== 'undefined' && Boolean(window.harqDesktop?.isDesktop);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!langMenuOpen) return;
    const onDown = (ev: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(ev.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [langMenuOpen]);

  const currentLangMeta = LANGUAGE_OPTIONS.find((l) => l.code === lang) ?? LANGUAGE_OPTIONS[0];

  const navItems: { id: AppScreen; label: string; icon: React.ReactNode }[] = [
    { id: 'start', label: t(UI_TEXT.navStart, lang), icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'globe', label: t(UI_TEXT.navGlobe, lang), icon: <Globe2 className="w-3.5 h-3.5" /> },
    { id: 'catalog', label: t(UI_TEXT.navWorks, lang), icon: <LayoutGrid className="w-3.5 h-3.5" /> },
    { id: 'cities', label: t(UI_TEXT.navCities, lang), icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'codex', label: t(UI_TEXT.navCodex, lang), icon: <BookOpen className="w-3.5 h-3.5" /> },
    ...(screen === 'work3d'
      ? [{ id: 'work3d' as AppScreen, label: t(UI_TEXT.navStudio3D, lang), icon: <Box className="w-3.5 h-3.5" /> }]
      : []),
  ];

  return (
    <header
      className={`app-drag h-12 shrink-0 flex items-center justify-between px-4 z-50 transition-colors duration-300 border-b ${
        isStart
          ? 'bg-black/45 text-white border-white/10 backdrop-blur-xl'
          : theme === 'dark'
            ? 'bg-[#0A0A0D]/90 text-[#F5F5F7] border-white/10 backdrop-blur-xl'
            : 'bg-white/90 text-[#09090B] border-black/10 backdrop-blur-xl'
      }`}
    >
      {/* Left Brand */}
      <div className="flex items-center gap-3 app-no-drag">
        <button
          onClick={() => onNavigate('start')}
          className="flex items-center gap-2.5 group focus:outline-none"
          title="HARQ"
        >
          <span
            className={`w-6 h-6 rounded-[6px] flex items-center justify-center text-[11px] font-bold tracking-tighter transition ${
              isStart || theme === 'dark'
                ? 'bg-white text-black group-hover:bg-zinc-200'
                : 'bg-black text-white group-hover:bg-zinc-800'
            }`}
          >
            H
          </span>
          <span className="text-sm font-semibold tracking-[0.22em]">HARQ</span>
        </button>
        <span
            className={`hidden xl:inline-block text-[11px] tracking-wide pl-2.5 border-l ${
            isStart || theme === 'dark' ? 'text-zinc-400 border-white/15' : 'text-zinc-500 border-black/15'
          }`}
        >
          {t(UI_TEXT.subtitleApp, lang)}
        </span>
      </div>

      {/* Center Segmented Navigation (hidden on Start landing for pure cinema look, visible inside studio) */}
      {!isStart && (
        <nav
          className={`app-no-drag flex items-center gap-1 p-1 rounded-full border ${
            theme === 'dark' ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.04] border-black/10'
          }`}
        >
          {navItems.map((item) => {
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-medium transition-all ${
                  active
                    ? theme === 'dark'
                      ? 'bg-white text-black shadow-sm'
                      : 'bg-black text-white shadow-sm'
                    : theme === 'dark'
                      ? 'text-zinc-400 hover:text-white'
                      : 'text-zinc-600 hover:text-black'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Right System Controls */}
      <div className="app-no-drag flex items-center gap-1.5">
        {/* 7-Language Dropdown Picker with Authentic SVG Flags (Morocco for Arabic) */}
        <div ref={langMenuRef} className="relative">
          <button
            onClick={() => setLangMenuOpen((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
              isStart || theme === 'dark'
                ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-zinc-100'
                : 'bg-black/[0.04] hover:bg-black/[0.09] border-black/12 text-zinc-900'
            }`}
            title={t(UI_TEXT.languageLabel, lang)}
          >
            <LanguageFlag lang={lang} />
            <span className="tracking-wider uppercase">{currentLangMeta.shortLabel}</span>
            <ChevronDown className={`w-3 h-3 opacity-65 transition-transform ${langMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {langMenuOpen && (
            <div
              className={`absolute right-0 top-full mt-2 w-52 rounded-2xl border shadow-[0_20px_50px_rgba(0,0,0,0.65)] p-1.5 z-50 space-y-0.5 ${
                isStart || theme === 'dark'
                  ? 'bg-[#0C0C11] border-white/20 text-zinc-100'
                  : 'bg-white border-black/15 text-zinc-900'
              }`}
            >
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = opt.code === lang;
                return (
                  <button
                    key={opt.code}
                    onClick={() => {
                      onSetLang(opt.code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition ${
                      active
                        ? isStart || theme === 'dark'
                          ? 'bg-white text-black font-semibold'
                          : 'bg-black text-white font-semibold'
                        : isStart || theme === 'dark'
                          ? 'hover:bg-white/10 text-zinc-200'
                          : 'hover:bg-black/6 text-zinc-800'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <LanguageFlag lang={opt.code} className="w-[18px] h-[12px]" />
                      <span className="truncate" dir={opt.rtl ? 'rtl' : 'ltr'}>
                        {opt.nativeName}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-[9.5px] opacity-60 uppercase">{opt.shortLabel}</span>
                      {active && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Ambient Sound Toggle */}
        <button
          onClick={onToggleSound}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
            soundEnabled
              ? isStart || theme === 'dark'
                ? 'bg-white text-black border-white'
                : 'bg-black text-white border-black'
              : isStart || theme === 'dark'
                ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-zinc-300'
                : 'bg-black/[0.04] hover:bg-black/[0.09] border-black/12 text-zinc-700'
          }`}
          title={soundEnabled ? t(UI_TEXT.soundOn, lang) : t(UI_TEXT.soundOff, lang)}
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          {soundEnabled && (
            <span className="flex items-end gap-[2px] h-2.5">
              <span className="w-[2px] h-full bg-current rounded-full sound-bar-1" />
              <span className="w-[2px] h-full bg-current rounded-full sound-bar-2" />
              <span className="w-[2px] h-full bg-current rounded-full sound-bar-3" />
            </span>
          )}
        </button>

        {/* Theme Switcher */}
        {!isStart && (
          <button
            onClick={onToggleTheme}
            className={`p-1.5 rounded-full border transition ${
              theme === 'dark'
                ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-zinc-300 hover:text-white'
                : 'bg-black/[0.04] hover:bg-black/[0.09] border-black/12 text-zinc-700 hover:text-black'
            }`}
            title={t(UI_TEXT.appearanceLabel, lang)}
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        )}

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          className={`p-1.5 rounded-full border transition ${
            isStart || theme === 'dark'
              ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 text-zinc-300 hover:text-white'
              : 'bg-black/[0.04] hover:bg-black/[0.09] border-black/12 text-zinc-700 hover:text-black'
          }`}
          title={t(UI_TEXT.settingsButton, lang)}
        >
          <Settings className="w-3.5 h-3.5" />
        </button>

        {/* Native Electron Window Buttons */}
        {isDesktop && (
          <div
            className={`flex items-center gap-0.5 ml-2 pl-2 border-l ${
              isStart || theme === 'dark' ? 'border-white/15' : 'border-black/15'
            }`}
          >
            <button
              onClick={() => window.harqDesktop?.minimize()}
              className="p-1.5 rounded hover:bg-white/10 text-current opacity-75 hover:opacity-100 transition"
              aria-label="Minimize"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => window.harqDesktop?.maximize()}
              className="p-1.5 rounded hover:bg-white/10 text-current opacity-75 hover:opacity-100 transition"
              aria-label="Maximize"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => window.harqDesktop?.close()}
              className="p-1.5 rounded hover:bg-neutral-700 hover:text-white text-current opacity-75 hover:opacity-100 transition"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

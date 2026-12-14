import React, { useState } from 'react';
import { ArrowRight, Settings, Volume2, VolumeX } from 'lucide-react';
import { AppSettings, Language } from '@/types/harq';
import { isRtlLanguage, L, t, UI_TEXT } from '@/data/translations';
import { ERAS, WORKS } from '@/data/catalog';
import { CODEX_DIRECTORY } from '@/data/codex';
import { LANGUAGE_OPTIONS, LanguageFlag } from '@/components/ui/Flags';

interface StartScreenProps {
  settings: AppSettings;
  onStart: () => void;
  onToggleSound: () => void;
  onSetLang: (lang: Language) => void;
  onOpenSettings: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  settings,
  onStart,
  onToggleSound,
  onSetLang,
  onOpenSettings,
}) => {
  const { lang, soundEnabled } = settings;
  const rtl = isRtlLanguage(lang);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 14;
    const ny = (e.clientY / window.innerHeight - 0.5) * 10;
    setParallax({ x: -nx, y: -ny });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative flex-1 w-full h-full overflow-hidden bg-[#060608] text-white flex flex-col justify-between"
    >
      {/* Full-Resolution Pure Monochrome Architectural Hero Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="w-full h-full transition-transform duration-700 ease-out"
          style={{
            transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.04)`,
          }}
        >
          <img
            src="assets/hero-harq.jpg"
            alt="HARQ Monumental Architecture"
            className="w-full h-full object-cover object-center animate-hero-drift select-none"
            draggable={false}
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(5,5,8,0.52)_0%,rgba(5,5,8,0.78)_68%,rgba(5,5,8,0.92)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-[#050507]/65" />
      </div>

      {/* Subtle Architectural Framing Hairlines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.09]">
        <div className="absolute left-12 top-0 bottom-0 w-px bg-white" />
        <div className="absolute right-12 top-0 bottom-0 w-px bg-white" />
        <div className="absolute left-0 right-0 bottom-24 h-px bg-white" />
      </div>

      {/* Top Metadata Strip + 7-Language Flag Selector Pill */}
      <div className="relative z-10 px-6 lg:px-14 pt-6 flex flex-wrap items-center justify-between gap-3">
        <div
          dir={rtl ? 'rtl' : 'ltr'}
          className={`flex items-center gap-3 text-[10.5px] text-zinc-400 ${
            rtl ? 'tracking-normal font-medium' : 'font-mono tracking-[0.22em] uppercase'
          }`}
        >
          <span>HARQ · {t(UI_TEXT.subtitleApp, lang)}</span>
          <span className="hidden xl:inline opacity-40">/</span>
          <span className="hidden xl:inline">{t(UI_TEXT.educationResearch, lang)}</span>
        </div>

        {/* All 7 Languages Flag Bar (with Moroccan Flag for Arabic) */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-white/[0.08] border border-white/15 backdrop-blur-xl">
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              onClick={() => onSetLang(opt.code)}
              title={`${opt.nativeName} (${opt.regionHint})`}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition ${
                lang === opt.code
                  ? 'bg-white text-black shadow-sm font-semibold'
                  : 'text-zinc-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <LanguageFlag lang={opt.code} />
              <span>{opt.shortLabel}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Centered Editorial Monumental Centerpiece */}
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className="relative z-10 px-8 my-auto flex flex-col items-center text-center max-w-3xl mx-auto space-y-6"
      >
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/15 backdrop-blur-md text-[10.5px] text-zinc-200 ${
            rtl ? 'tracking-normal font-medium' : 'font-mono tracking-[0.18em] uppercase'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-white" />
          <span>{t(UI_TEXT.heroBadge, lang)}</span>
        </div>

        <h1 className="text-7xl sm:text-8xl lg:text-[108px] font-semibold tracking-[-0.045em] leading-[0.95] text-white drop-shadow-[0_10px_40px_rgba(0,0,0,0.45)]">
          HARQ
        </h1>

        <p className="text-xl sm:text-2xl lg:text-[28px] font-light tracking-[-0.015em] text-zinc-100 max-w-2xl leading-snug">
          {t(UI_TEXT.heroHeadline, lang)}
        </p>

        <p className="text-sm sm:text-[15px] text-zinc-300/85 max-w-xl leading-relaxed font-normal">
          {t(UI_TEXT.heroDescription, lang)}
        </p>

        <div className="pt-4">
          <button
            onClick={onStart}
            className="group inline-flex items-center gap-3.5 px-10 py-4 rounded-full bg-white text-black text-sm font-semibold tracking-[0.06em] uppercase hover:bg-zinc-200 active:scale-[0.985] transition-all shadow-[0_0_55px_rgba(255,255,255,0.25)]"
          >
            <span>{t(UI_TEXT.enterButton, lang)}</span>
            <ArrowRight
              className={`w-4 h-4 transition-transform duration-300 ${
                rtl ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Bottom Dock: Ambient Sound + Configuration + Architectural Caption */}
      <div className="relative z-10 px-8 lg:px-16 pb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSound}
            className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full text-xs font-medium border backdrop-blur-xl transition ${
              soundEnabled
                ? 'bg-white text-black border-white'
                : 'bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border-white/15'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-75" />}
            <span>{soundEnabled ? t(UI_TEXT.soundOn, lang) : t(UI_TEXT.soundOff, lang)}</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-white/15 backdrop-blur-xl transition"
          >
            <Settings className="w-3.5 h-3.5 opacity-80" />
            <span>{t(UI_TEXT.settingsButton, lang)}</span>
          </button>
        </div>

        <div className="text-right font-mono text-[10.5px] text-zinc-400 tracking-wider">
          <span className="text-zinc-200">ATLAS 360°</span> · {WORKS.length}{' '}
          {L(lang, { es: 'OBRAS', en: 'WORKS', fr: 'ŒUVRES', pt: 'OBRAS', de: 'WERKE', ar: 'عملًا', zh: '件作品' })} ·{' '}
          {CODEX_DIRECTORY.length}{' '}
          {L(lang, { es: 'ARQUITECTOS', en: 'ARCHITECTS', fr: 'ARCHITECTES', pt: 'ARQUITETOS', de: 'ARCHITEKTEN', ar: 'معماريًا', zh: '位建筑师' })} ·{' '}
          {ERAS.filter((e) => e.id !== 'maravillas').length}{' '}
          {L(lang, { es: 'ÉPOCAS', en: 'ERAS', fr: 'ÉPOQUES', pt: 'ÉPOCAS', de: 'EPOCHEN', ar: 'عصور', zh: '个时代' })} ·{' '}
          {WORKS.filter((w) => Boolean(w.wonderKind)).length}{' '}
          {L(lang, { es: 'MARAVILLAS', en: 'WONDERS', fr: 'MERVEILLES', pt: 'MARAVILHAS', de: 'WELTWUNDER', ar: 'عجائب', zh: '处奇迹' })}
        </div>
      </div>
    </div>
  );
};

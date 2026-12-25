import React, { useEffect, useRef } from 'react';
import {
  BookOpen,
  Building2,
  Download,
  Globe2,
  LayoutGrid,
  Settings,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppScreen, AppSettings } from '@/types/harq';
import { L, t, UI_TEXT } from '@/data/translations';
import { AntiqueGlobeIcon } from '@/components/ui/AntiqueGlobeIcon';

interface GlobeEscapeMenuProps {
  open: boolean;
  settings: AppSettings;
  onClose: () => void;
  onNavigate: (screen: AppScreen) => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
}

export const GlobeEscapeMenu: React.FC<GlobeEscapeMenuProps> = ({
  open,
  settings: { lang, soundEnabled },
  onClose,
  onNavigate,
  onToggleSound,
  onOpenSettings,
}) => {
  const resumeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    resumeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const go = (page: AppScreen) => {
    onClose();
    onNavigate(page);
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/62 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="HARQ Menu"
      data-harq-escape-menu
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] rounded-2xl border border-[#e4c587]/40 bg-[#0d1118]/92 text-[#f6f1e4] shadow-[0_28px_80px_rgba(0,0,0,0.72)] backdrop-blur-2xl overflow-hidden"
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#e4c587] to-transparent" />
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#e4c587]">
                HARQ · ESC
              </p>
              <h2 className="mt-1 text-xl font-serif tracking-wider text-white">
                {L(lang, {
                  es: 'Menú de exploración',
                  en: 'Exploration menu',
                  fr: 'Menu d’exploration',
                  pt: 'Menu de exploração',
                  de: 'Erkundungsmenü',
                  ar: 'قائمة الاستكشاف',
                  zh: '探索菜单',
                })}
              </h2>
              <p className="text-xs italic text-[#e4c587]/80 mt-0.5">
                Let&apos;s rebuild the world
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full border border-white/15 hover:border-[#e4c587]/60 text-slate-300 hover:text-white transition"
              aria-label={t(UI_TEXT.closeLabel, lang)}
            >
              <X size={16} />
            </button>
          </div>

          <button
            ref={resumeRef}
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-full bg-gradient-to-b from-[#e7cc94] to-[#b8914f] text-[#141008] font-semibold text-sm tracking-wide hover:brightness-110 transition flex items-center justify-center gap-2"
          >
            <Globe2 size={15} />
            <span>
              {L(lang, {
                es: 'Reanudar globo',
                en: 'Resume globe',
                fr: 'Reprendre le globe',
                pt: 'Retomar globo',
                de: 'Globus fortsetzen',
                ar: 'متابعة الاستكشاف',
                zh: '返回地球仪',
              })}
            </span>
          </button>

          <nav className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              data-esc-nav="start"
              onClick={() => go('start')}
              className="px-3.5 py-2.5 rounded-xl border border-white/12 bg-white/[0.04] hover:border-[#e4c587]/55 hover:bg-[#e4c587]/12 text-left flex items-center gap-2 transition"
            >
              <Globe2 size={14} className="text-[#e4c587]" />
              <span>{t(UI_TEXT.navStart, lang)}</span>
            </button>
            <button
              type="button"
              data-esc-nav="ancient-globe"
              onClick={() => go('ancient-globe')}
              className="px-3.5 py-2.5 rounded-xl border border-white/12 bg-white/[0.04] hover:border-[#e4c587]/55 hover:bg-[#e4c587]/12 text-left flex items-center gap-2 transition"
            >
              <AntiqueGlobeIcon size={15} />
              <span>{L(lang, { es: 'Mundo Antiguo', en: 'Ancient World', fr: 'Monde Antique', pt: 'Mundo Antigo', de: 'Antike Welt', ar: 'العالم القديم', zh: '古代世界' })}</span>
            </button>
            <button
              type="button"
              data-esc-nav="catalog"
              onClick={() => go('catalog')}
              className="px-3.5 py-2.5 rounded-xl border border-white/12 bg-white/[0.04] hover:border-[#e4c587]/55 hover:bg-[#e4c587]/12 text-left flex items-center gap-2 transition"
            >
              <LayoutGrid size={14} className="text-[#e4c587]" />
              <span>{t(UI_TEXT.navWorks, lang)}</span>
            </button>
            <button
              type="button"
              data-esc-nav="cities"
              onClick={() => go('cities')}
              className="px-3.5 py-2.5 rounded-xl border border-white/12 bg-white/[0.04] hover:border-[#e4c587]/55 hover:bg-[#e4c587]/12 text-left flex items-center gap-2 transition"
            >
              <Building2 size={14} className="text-[#e4c587]" />
              <span>{t(UI_TEXT.navCities, lang)}</span>
            </button>
            <button
              type="button"
              data-esc-nav="codex"
              onClick={() => go('codex')}
              className="px-3.5 py-2.5 rounded-xl border border-white/12 bg-white/[0.04] hover:border-[#e4c587]/55 hover:bg-[#e4c587]/12 text-left flex items-center gap-2 transition"
            >
              <BookOpen size={14} className="text-[#e4c587]" />
              <span>{t(UI_TEXT.navCodex, lang)}</span>
            </button>
            <button
              type="button"
              data-esc-nav="downloads"
              onClick={() => go('downloads')}
              className="px-3.5 py-2.5 rounded-xl border border-white/12 bg-white/[0.04] hover:border-[#e4c587]/55 hover:bg-[#e4c587]/12 text-left flex items-center gap-2 transition"
            >
              <Download size={14} className="text-[#e4c587]" />
              <span>{t(UI_TEXT.navDownloads, lang)}</span>
            </button>
          </nav>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/15 hover:border-[#e4c587]/60 transition"
            >
              {soundEnabled ? <Volume2 size={14} className="text-[#e4c587]" /> : <VolumeX size={14} className="opacity-70" />}
              <span>{soundEnabled ? t(UI_TEXT.soundOn, lang) : t(UI_TEXT.soundOff, lang)}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/15 hover:border-[#e4c587]/60 transition"
            >
              <Settings size={14} />
              <span>{t(UI_TEXT.settingsButton, lang)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

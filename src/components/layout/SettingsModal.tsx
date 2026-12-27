import React from 'react';
import { Check, Volume2, VolumeX, X } from 'lucide-react';
import { AppSettings } from '@/types/harq';
import { isRtlLanguage, t, UI_TEXT } from '@/data/translations';
import { LANGUAGE_OPTIONS, LanguageFlag } from '@/components/ui/Flags';
import { archiveUI } from '@/components/ui/archiveUI';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose, settings, onUpdate }) => {
  const ref = React.useRef<HTMLDialogElement>(null);
  React.useEffect(() => {
    const node = ref.current;
    if (!node || !open) return;
    node.showModal();
    return () => node.close();
  }, [open]);
  if (!open) return null;
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const rtl = isRtlLanguage(lang);

  return (
    <dialog
      ref={ref}
      className="archive-settings"
      aria-label={t(UI_TEXT.settingsTitle,lang)}
      onCancel={onClose}
      onClick={e => { if(e.target === ref.current) onClose(); }}
    >
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className={`w-full max-w-xl max-h-[88vh] flex flex-col overflow-hidden rounded-2xl border shadow-2xl transition ${
          dark ? 'bg-[#111115] border-white/15 text-[#F5F5F7]' : 'bg-white border-black/15 text-[#09090B]'
        }`}
      >
        {/* Header */}
        <div
          className={`shrink-0 flex items-center justify-between px-6 py-4 border-b ${
            dark ? 'border-white/10' : 'border-black/10'
          }`}
        >
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] opacity-50">HARQ · LET&apos;S REBUILD THE WORLD</p>
            <h2 className="text-base font-semibold tracking-tight">{t(UI_TEXT.settingsTitle, lang)}</h2>
          </div>
          <button
            aria-label={t(UI_TEXT.closeLabel,lang)}
            onClick={onClose}
            className={`p-1.5 rounded-full transition ${
              dark ? 'hover:bg-white/10 text-zinc-400 hover:text-white' : 'hover:bg-black/10 text-zinc-500 hover:text-black'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1 min-h-0 overflow-y-auto">
          {/* 7 Languages with Authentic Flags (Morocco Flag for Arabic) */}
          <section className="space-y-2.5">
            <label className="text-xs font-medium uppercase tracking-wider opacity-60">
              {t(UI_TEXT.languageLabel, lang)}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = lang === opt.code;
                return (
                  <button
                    key={opt.code}
                    onClick={() => onUpdate({ lang: opt.code })}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-medium transition ${
                      active
                        ? dark
                          ? 'bg-white text-black border-white font-semibold'
                          : 'bg-black text-white border-black font-semibold'
                        : dark
                          ? 'bg-white/[0.03] border-white/10 hover:border-white/28 text-zinc-200'
                          : 'bg-black/[0.03] border-black/10 hover:border-black/28 text-zinc-800'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <LanguageFlag lang={opt.code} className="w-5 h-3.5" />
                      <span className="truncate" dir={opt.rtl ? 'rtl' : 'ltr'}>
                        {opt.nativeName}
                      </span>
                    </span>
                    {active ? (
                      <Check className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <span className="font-mono text-[9.5px] opacity-45 shrink-0">{opt.shortLabel}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Appearance */}
          <section className="space-y-2.5">
            <label className="text-xs font-medium uppercase tracking-wider opacity-60">
              {t(UI_TEXT.appearanceLabel, lang)}
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => onUpdate({ theme: 'dark' })}
                className={`flex items-center justify-between px-4 py-3 rounded-xl border text-xs font-medium transition ${
                  theme === 'dark'
                    ? dark
                      ? 'bg-white text-black border-white'
                      : 'bg-black text-white border-black'
                    : dark
                      ? 'bg-white/[0.03] border-white/10'
                      : 'bg-black/[0.03] border-black/10'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#09090B] ring-1 ring-white/40" />
                  <span>{t(UI_TEXT.darkMode, lang)}</span>
                </span>
                {theme === 'dark' && <Check className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={() => onUpdate({ theme: 'light' })}
                className={`flex items-center justify-between px-4 py-3 rounded-xl border text-xs font-medium transition ${
                  theme === 'light'
                    ? dark
                      ? 'bg-white text-black border-white'
                      : 'bg-black text-white border-black'
                    : dark
                      ? 'bg-white/[0.03] border-white/10'
                      : 'bg-black/[0.03] border-black/10'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#F5F5F7] ring-1 ring-black/25" />
                  <span>{t(UI_TEXT.lightMode, lang)}</span>
                </span>
                {theme === 'light' && <Check className="w-3.5 h-3.5" />}
              </button>
            </div>
          </section>

          <label className="flex items-center justify-between text-sm cursor-pointer">
            {archiveUI(lang)('reduce')}
            <input type="checkbox" className="w-4 h-4 accent-current" checked={!!settings.reduceMotion}
              onChange={event => onUpdate({ reduceMotion: event.target.checked })} />
          </label>

          {/* Ambient Audio */}
          <section className="space-y-3">
            <label className="text-xs font-medium uppercase tracking-wider opacity-60">
              {t(UI_TEXT.audioSectionLabel, lang)}
            </label>
            <div
              className={`p-4 rounded-xl border space-y-3 ${
                dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.03] border-black/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-sm font-medium">
                  {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-60" />}
                  <div>
                    <span className="block leading-tight">
                      {settings.soundEnabled ? t(UI_TEXT.soundOn, lang) : t(UI_TEXT.soundOff, lang)}
                    </span>
                    <span className="block text-[10px] font-mono opacity-55">
                      {t(UI_TEXT.soundtrackCaption, lang)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => onUpdate({ soundEnabled: !settings.soundEnabled })}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                    settings.soundEnabled
                      ? dark
                        ? 'bg-white text-black'
                        : 'bg-black text-white'
                      : dark
                        ? 'bg-white/10 text-zinc-300'
                        : 'bg-black/10 text-zinc-700'
                  }`}
                >
                  {settings.soundEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] opacity-65">
                  <span>{t(UI_TEXT.volumeLabel, lang)}</span>
                  <span className="font-mono">{Math.round(settings.soundVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={settings.soundVolume}
                  onChange={(e) => onUpdate({ soundVolume: parseFloat(e.target.value) })}
                  className="w-full accent-current cursor-pointer"
                />
              </div>
            </div>
          </section>

          {/* 3D Mini-CAD Preferences */}
          <section className="space-y-2.5">
            <label className="text-xs font-medium uppercase tracking-wider opacity-60">
              {t(UI_TEXT.cadOptionsLabel, lang)}
            </label>
            <div className="space-y-2">
              <label
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-xs cursor-pointer ${
                  dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.03] border-black/10'
                }`}
              >
                <span>{t(UI_TEXT.cadGridToggle, lang)}</span>
                <input
                  type="checkbox"
                  checked={settings.showCadGrid}
                  onChange={(e) => onUpdate({ showCadGrid: e.target.checked })}
                  className="accent-current w-4 h-4"
                />
              </label>

              <label
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-xs cursor-pointer ${
                  dark ? 'bg-white/[0.03] border-white/10' : 'bg-black/[0.03] border-black/10'
                }`}
              >
                <span>{t(UI_TEXT.cadDimensionsToggle, lang)}</span>
                <input
                  type="checkbox"
                  checked={settings.showDimensions}
                  onChange={(e) => onUpdate({ showDimensions: e.target.checked })}
                  className="accent-current w-4 h-4"
                />
              </label>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div
          className={`shrink-0 px-6 py-3.5 border-t flex justify-end ${
            dark ? 'border-white/10 bg-white/[0.02]' : 'border-black/10 bg-black/[0.02]'
          }`}
        >
          <button
            onClick={onClose}
            className={`px-5 py-1.5 rounded-full text-xs font-semibold transition ${
              dark ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-zinc-800'
            }`}
          >
            {t(UI_TEXT.closeLabel, lang)}
          </button>
        </div>
      </div>
    </dialog>
  );
};

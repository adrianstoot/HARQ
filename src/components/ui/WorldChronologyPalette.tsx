import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Globe2, RotateCcw } from 'lucide-react';
import type { Language } from '@/types/harq';
import {
  WORLD_ERA_SNAPSHOTS,
  type WorldEraSnapshot,
  type WorldEraSnapshotId,
} from '@/data/worldChronology';
import { isRtlLanguage, L, t } from '@/data/translations';

interface WorldChronologyPaletteProps {
  lang: Language;
  dark: boolean;
  activeEraId: WorldEraSnapshotId;
  syncedWorkCount: number;
  totalWorkCount: number;
  onSelectEra: (era: WorldEraSnapshot) => void;
}

export const WorldChronologyPalette: React.FC<WorldChronologyPaletteProps> = ({
  lang,
  dark,
  activeEraId,
  syncedWorkCount,
  totalWorkCount,
  onSelectEra,
}) => {
  const [minimized, setMinimized] = useState(false);
  const rtl = isRtlLanguage(lang);
  const active = WORLD_ERA_SNAPSHOTS.find((e) => e.id === activeEraId) ?? WORLD_ERA_SNAPSHOTS[0];
  const isHistorical = active.id !== 'present';

  if (minimized) {
    return (
      <div className="pointer-events-auto self-start">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          data-harq-world-era-toggle
          className={`inline-flex items-center gap-2 px-3.5 py-2 border backdrop-blur-xl text-xs font-semibold transition shadow-xl ${
            dark ? 'bg-[#070b12]/90 text-[#E8F1FC]' : 'bg-[#f4f7fb]/95 text-[#0f172a]'
          }`}
          style={{ borderColor: 'rgba(230, 194, 120, 0.55)' }}
        >
          <Clock className="w-3.5 h-3.5" style={{ color: active.accent }} />
          <span>{t(active.shortLabel, lang)}</span>
          <span className="text-[10px] font-mono opacity-75">({syncedWorkCount})</span>
          <ChevronDown className="w-3.5 h-3.5 opacity-65" />
        </button>
      </div>
    );
  }

  return (
    <aside
      dir={rtl ? 'rtl' : 'ltr'}
      data-harq-world-era-palette
      className={`pointer-events-auto self-start w-[278px] border backdrop-blur-2xl overflow-hidden transition-all shadow-[0_18px_52px_rgba(0,0,0,0.62)] ${
        dark ? 'bg-[#070c14]/88 text-[#F1F5F9]' : 'bg-[#f4f7fb]/94 text-[#0f172a]'
      }`}
      style={{ borderColor: 'rgba(230, 194, 120, 0.34)', transform: 'perspective(900px) rotateY(1.5deg)' }}
    >
      <div
        className="h-[2px] w-full"
        style={{ background: 'linear-gradient(90deg, #e4c587, #b8914f, transparent)' }}
      />
      <div className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <div
              className="flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-[0.16em]"
              style={{ color: active.accent }}
            >
              <Globe2 className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {L(lang, {
                  es: 'ÉPOCAS DEL MUNDO · GLOBO',
                  en: 'WORLD ERAS · LIVE GLOBE',
                  fr: 'ÉPOQUES DU MONDE',
                  pt: 'ÉPOCAS DO MUNDO',
                  de: 'WELTEPOCHEN',
                  ar: 'عصور العالم · الكرة',
                  zh: '世界历史时期 · 同步地球',
                })}
              </span>
            </div>
            <div className="text-[11.5px] font-semibold leading-snug truncate">
              {t(active.title, lang)}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {isHistorical && (
              <button
                type="button"
                onClick={() => onSelectEra(WORLD_ERA_SNAPSHOTS[0])}
                className="p-1 rounded-full hover:bg-current/10 transition opacity-75 hover:opacity-100"
                title={L(lang, { es: 'Volver a 2026', en: 'Return to 2026', fr: 'Retour 2026', pt: 'Voltar 2026', de: 'Zurück 2026', ar: 'العودة إلى 2026', zh: '返回现代' })}
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setMinimized(true)}
              className="p-1 rounded-full hover:bg-current/10 transition opacity-65 hover:opacity-100"
              title={L(lang, { es: 'Minimizar', en: 'Minimize', fr: 'Réduire', pt: 'Minimizar', de: 'Minimieren', ar: 'تصغير', zh: '收起' })}
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Chronological Century / Era Buttons */}
        <div className="grid grid-cols-2 gap-1" role="tablist">
          {WORLD_ERA_SNAPSHOTS.map((snap) => {
            const on = snap.id === active.id;
            return (
              <button
                key={snap.id}
                type="button"
                role="tab"
                aria-selected={on}
                data-world-era-btn={snap.id}
                onClick={() => onSelectEra(snap)}
                className={`px-2 py-1.5 rounded-lg text-[10.5px] font-medium border text-left transition truncate ${
                  on
                    ? 'text-white font-semibold shadow-sm'
                    : dark
                      ? 'bg-white/[0.04] hover:bg-white/[0.09] border-white/10 text-zinc-200'
                      : 'bg-black/[0.03] hover:bg-black/[0.08] border-black/10 text-zinc-800'
                }`}
                style={on ? { background: snap.accent, borderColor: snap.accent } : undefined}
              >
                {t(snap.shortLabel, lang)}
              </button>
            );
          })}
        </div>

        {/* Synchronized Works Telemetry */}
        <div className="pt-1.5 border-t border-current/10 flex items-center justify-between gap-2 text-[10px] font-mono">
          <span className="opacity-70 truncate">
            {isHistorical
              ? L(lang, {
                  es: `Obras existentes ≤ ${active.maxWorkYear < 0 ? `${Math.abs(active.maxWorkYear)} a.C.` : active.maxWorkYear}`,
                  en: `Works built ≤ ${active.maxWorkYear < 0 ? `${Math.abs(active.maxWorkYear)} BC` : active.maxWorkYear}`,
                  fr: `Œuvres ≤ ${active.maxWorkYear}`,
                  pt: `Obras ≤ ${active.maxWorkYear}`,
                  de: `Werke ≤ ${active.maxWorkYear}`,
                  ar: `المعالم القائمة`,
                  zh: `同期已建作品`,
                })
              : L(lang, {
                  es: 'Catálogo cronológico completo',
                  en: 'Full chronological catalog',
                  fr: 'Catalogue complet',
                  pt: 'Catálogo completo',
                  de: 'Gesamtkatalog',
                  ar: 'الأرشيف الكامل',
                  zh: '全部年代作品',
                })}
          </span>
          <span className="font-bold shrink-0" style={{ color: active.accent }}>
            {syncedWorkCount} / {totalWorkCount}
          </span>
        </div>
      </div>
    </aside>
  );
};

import React, { useEffect, useState } from 'react';
import { Compass, Maximize2, X } from 'lucide-react';
import { Language, WorkItem } from '@/types/harq';
import { t } from '@/data/translations';

/**
 * Unified HARQ CAD Architectural Plan Card + Fullscreen Lightbox for Monograph Drawers.
 * Always keeps photography as cover; displays uniform CAD floor plans exclusively inside the dossier.
 */
export const ArchitecturalPlanCard: React.FC<{
  work: WorkItem;
  lang: Language;
  dark: boolean;
}> = ({ work, lang, dark }) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!work.planImage) return null;

  const caption = work.planCaption
    ? t(work.planCaption, lang)
    : lang === 'es'
      ? 'Planta esquemática en grafismo técnico unificado ARCHITOOL CAD'
      : 'Schematic architectural plan in unified ARCHITOOL CAD drafting style';

  return (
    <>
      <div
        className={`rounded-2xl border p-3.5 space-y-2.5 ${
          dark ? 'bg-white/[0.025] border-white/12' : 'bg-black/[0.025] border-black/12'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] opacity-65">
            <Compass className="w-3.5 h-3.5" />
            <span>{lang === 'es' ? 'Planimetría · Grafismo ARCHITOOL CAD' : 'Architectural Plan · ARCHITOOL CAD'}</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border transition ${
              dark
                ? 'border-white/15 hover:bg-white/10 text-zinc-200'
                : 'border-black/15 hover:bg-black/10 text-zinc-800'
            }`}
          >
            <Maximize2 className="w-2.5 h-2.5" />
            <span>{lang === 'es' ? 'Ampliar' : 'Expand'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group relative block w-full rounded-xl overflow-hidden border border-white/12 bg-[#0A0B0F] aspect-[16/10] focus:outline-none"
          aria-label={lang === 'es' ? `Ampliar plano de ${t(work.title, lang)}` : `Expand plan of ${t(work.title, lang)}`}
        >
          <img
            src={work.planImage}
            alt={`${t(work.title, lang)} — ${caption}`}
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/75 border border-white/15 text-zinc-100 opacity-80 group-hover:opacity-100 transition">
            <Maximize2 className="w-3.5 h-3.5" />
          </span>
        </button>

        <p className="text-[11px] opacity-65 leading-snug">{caption}</p>
      </div>

      {/* Fullscreen Architectural Blueprint Lightbox */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl rounded-2xl overflow-hidden border border-white/20 bg-[#0A0B0F] shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 text-zinc-100">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400">
                  HARQ · {lang === 'es' ? 'PLANIMETRÍA ARQUITECTÓNICA CAD' : 'ARCHITECTURAL CAD PLAN'}
                </div>
                <div className="text-sm font-semibold">{t(work.title, lang)}</div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 text-zinc-200 transition"
                aria-label={lang === 'es' ? 'Cerrar plano' : 'Close plan'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 sm:p-5 bg-[#0A0B0F]">
              <img
                src={work.planImage}
                alt={t(work.title, lang)}
                className="w-full h-auto max-h-[76vh] object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

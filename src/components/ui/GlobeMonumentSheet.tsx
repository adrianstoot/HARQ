import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Box,
  ChevronDown,
  ChevronUp,
  Columns,
  MapPin,
  Ruler,
  Sparkles,
  X,
} from 'lucide-react';
import type { Language, WorkItem } from '@/types/harq';
import { ERAS } from '@/data/catalog';
import { VANISHED_WONDER_IDS } from '@/data/ancientFootprints';
import { VALENCIA_CAPA_LABELS } from '@/data/v4Enrichment';
import { L, t, UI_TEXT } from '@/data/translations';

interface GlobeMonumentSheetProps {
  work: WorkItem;
  lang: Language;
  dark: boolean;
  onClose: () => void;
  onOpenFullRecord: (work: WorkItem) => void;
  onOpen3D?: (workId: string) => void;
  onCompare?: (work: WorkItem) => void;
}

export const GlobeMonumentSheet: React.FC<GlobeMonumentSheetProps> = ({
  work,
  lang,
  dark,
  onClose,
  onOpenFullRecord,
  onOpen3D,
  onCompare,
}) => {
  const [expanded, setExpanded] = useState(false);
  const es = lang === 'es';
  const isHypothetical = VANISHED_WONDER_IDS.has(work.id) || work.conservationState === 'lost';
  const era = ERAS.find((e) => e.id === work.eraId);

  useEffect(() => {
    setExpanded(false);
  }, [work.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const title = t(work.title, lang);
  const location = `${t(work.city, lang)}, ${t(work.country, lang)}`;
  const dateLabel = t(work.dateLabel, lang);
  const typology = t(work.typology, lang);

  return (
    <aside
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      data-harq-monument-sheet={work.id}
      className={`pointer-events-auto w-[340px] max-w-[calc(100vw-32px)] max-h-[calc(100vh-156px)] flex flex-col rounded-2xl border backdrop-blur-2xl overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.68)] transition-all duration-300 ${
        dark
          ? 'bg-[#0c1017]/88 border-[#e4c587]/40 text-[#f5f1e6]'
          : 'bg-[#f8f6f0]/94 border-[#a47e3a]/40 text-[#1b1712]'
      }`}
    >
      <div className="h-[2px] w-full shrink-0 bg-gradient-to-r from-transparent via-[#e4c587] to-transparent" />

      {/* Layer 0: Image + Title + 3 Facts */}
      <div className="relative w-full h-[156px] shrink-0 overflow-hidden bg-black/50">
        <img
          src={work.image}
          alt={title}
          loading="lazy"
          decoding="async"
          className={`w-full h-full object-cover transition-transform duration-500 ${
            isHypothetical ? 'opacity-65 grayscale-[35%] contrast-95' : ''
          }`}
        />
        {isHypothetical && (
          <div className="absolute inset-0 border-2 border-dashed border-[#e4c587]/70 pointer-events-none bg-gradient-to-t from-[#0c1017]/85 via-transparent to-[#0c1017]/30" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c1017]/92 via-[#0c1017]/22 to-transparent pointer-events-none" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full border border-white/25 bg-black/55 hover:bg-black/80 text-white grid place-items-center backdrop-blur-md transition"
          aria-label={t(UI_TEXT.closeLabel, lang)}
        >
          <X size={14} />
        </button>

        {isHypothetical && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-dashed border-[#e4c587]/80 bg-[#14100b]/85 text-[10px] font-mono uppercase tracking-wider text-[#f3dfb0]">
            <Sparkles size={10} />
            {es ? 'Reconstrucción hipotética' : 'Hypothetical reconstruction'}
          </span>
        )}

        <div className="absolute bottom-2.5 left-3.5 right-3.5">
          {era && (
            <span className="block text-[9.5px] font-mono uppercase tracking-[0.18em] text-[#e4c587]">
              {t(era.name, lang)}
            </span>
          )}
          <h2 className="text-[17px] font-serif leading-tight text-white drop-shadow">
            {title}
          </h2>
        </div>
      </div>

      {/* 3 crisp data chips */}
      <div className="px-3.5 pt-3 pb-2.5 grid grid-cols-3 gap-1.5 shrink-0 border-b border-current/10">
        <div className="rounded-xl border border-[#e4c587]/22 bg-white/[0.04] px-2 py-1.5 min-w-0">
          <span className="block text-[9px] font-mono uppercase tracking-wider opacity-60">
            {es ? 'Fecha' : 'Date'}
          </span>
          <strong className="block text-[10.5px] font-semibold truncate mt-0.5" title={dateLabel}>
            {dateLabel}
          </strong>
        </div>
        <div className="rounded-xl border border-[#e4c587]/22 bg-white/[0.04] px-2 py-1.5 min-w-0">
          <span className="block text-[9px] font-mono uppercase tracking-wider opacity-60">
            {es ? 'Lugar' : 'Site'}
          </span>
          <strong className="block text-[10.5px] font-semibold truncate mt-0.5" title={location}>
            {t(work.city, lang)}
          </strong>
        </div>
        <div className="rounded-xl border border-[#e4c587]/22 bg-white/[0.04] px-2 py-1.5 min-w-0">
          <span className="block text-[9px] font-mono uppercase tracking-wider opacity-60">
            {es ? 'Tipo' : 'Type'}
          </span>
          <strong className="block text-[10.5px] font-semibold truncate mt-0.5" title={typology}>
            {typology.split('·')[0].split('/')[0].trim()}
          </strong>
        </div>
      </div>

      {/* Progressive Expandable Layers (Layer 1) */}
      {expanded && (
        <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3 space-y-3 text-xs">
          <p className="leading-relaxed opacity-90">{t(work.summary, lang)}</p>

          {work.highlights.length > 0 && (
            <div className="space-y-1.5">
              <span className="block text-[9.5px] font-mono uppercase tracking-[0.16em] text-[#e4c587]">
                {es ? 'Claves espaciales' : 'Key features'}
              </span>
              <ul className="space-y-1 text-[11.5px] opacity-85">
                {work.highlights.slice(0, 3).map((pt, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-[#e4c587] shrink-0">◆</span>
                    <span>{t(pt, lang)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 space-y-1.5 text-[11px]">
            <div className="flex items-start gap-2">
              <MapPin size={12} className="text-[#e4c587] mt-0.5 shrink-0" />
              <span className="opacity-85">{location} · {t(work.architect, lang)}</span>
            </div>
            {work.dimensions.es && (
              <div className="flex items-start gap-2">
                <Ruler size={12} className="text-[#e4c587] mt-0.5 shrink-0" />
                <span className="opacity-85">{t(work.dimensions, lang)}</span>
              </div>
            )}
            <div className="pt-1 border-t border-white/10 opacity-80">
              {t(work.materials, lang)}
            </div>
          </div>

          {work.valenciaCapa && (
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border border-[#e4c587]/40 bg-[#e4c587]/10 text-[#f3dfb0]">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: VALENCIA_CAPA_LABELS[work.valenciaCapa].color }}
              />
              {es ? `Capa ${VALENCIA_CAPA_LABELS[work.valenciaCapa].es}` : `${VALENCIA_CAPA_LABELS[work.valenciaCapa].en} layer`}
            </div>
          )}

          {work.inscripcion && (
            <p className="text-[10.5px] opacity-80 border-l-2 border-[#e4c587]/45 pl-2">
              <strong>{es ? 'Inscripción:' : 'Inscription:'}</strong>{' '}
              {work.inscripcion.texto ?? work.inscripcion.nota}
            </p>
          )}

          {work.restauracion && work.restauracion.length > 0 && (
            <p className="text-[10.5px] opacity-80 border-l-2 border-emerald-400/50 pl-2">
              <strong>{es ? 'Restauración:' : 'Restoration:'}</strong> {work.restauracion[0].cita}
            </p>
          )}

          {work.modelo3d && work.modelo3d.length > 0 && (
            <div className="text-[10px] font-mono opacity-80 border border-white/10 rounded-lg px-2 py-1.5 bg-white/[0.03]">
              {es
                ? `Registro 3D: ${work.modelo3d.length} fuente(s) auditadas · ${work.modelo3d.filter((m) => m.decision === 'usar').length} verde(s)`
                : `3D registry: ${work.modelo3d.length} audited source(s) · ${work.modelo3d.filter((m) => m.decision === 'usar').length} green`}
            </div>
          )}

          {work.sources.length > 0 && (
            <p className="text-[10px] font-mono opacity-55 break-words">
              {es ? 'Fuente' : 'Source'}: {work.sources[0]}
            </p>
          )}
        </div>
      )}

      {/* Action Footer */}
      <div className="p-3 shrink-0 border-t border-current/10 flex flex-col gap-2">
        <button
          type="button"
          data-monument-sheet-expand
          onClick={() => setExpanded((v) => !v)}
          className="w-full py-1.5 px-3 rounded-full border border-[#e4c587]/40 bg-[#e4c587]/10 hover:bg-[#e4c587]/20 text-[#f3e1b6] text-[11px] font-medium flex items-center justify-center gap-1.5 transition"
        >
          <span>
            {expanded
              ? L(lang, { es: 'Contraer capas', en: 'Collapse layers', fr: 'Réduire', pt: 'Recolher', de: 'Einklappen', ar: 'طي الطبقات', zh: '收起详情' })
              : L(lang, { es: 'Desplegar capas', en: 'Expand layers', fr: 'Déplier les couches', pt: 'Expandir camadas', de: 'Ebenen öffnen', ar: 'عرض الطبقات', zh: '展开层级详情' })}
          </span>
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-monument-open-full
            onClick={() => onOpenFullRecord(work)}
            className="flex-1 py-2 px-3 rounded-full bg-gradient-to-b from-[#e7cc94] to-[#b8914f] text-[#141008] text-[11px] font-semibold flex items-center justify-center gap-1.5 hover:brightness-110 transition"
          >
            <span>{es ? 'Ficha completa' : 'Full monograph'}</span>
            <ArrowUpRight size={13} />
          </button>

          {work.hasInteractive3D && onOpen3D && (
            <button
              type="button"
              onClick={() => onOpen3D(work.id)}
              className="py-2 px-2.5 rounded-full border border-emerald-400/50 bg-emerald-500/15 text-emerald-200 text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-emerald-500/25 transition"
              title="3D"
            >
              <Box size={12} />
              <span>3D</span>
            </button>
          )}

          {onCompare && (
            <button
              type="button"
              onClick={() => onCompare(work)}
              className="py-2 px-2.5 rounded-full border border-white/15 bg-white/[0.05] hover:border-[#e4c587]/60 text-[11px] inline-flex items-center gap-1 transition"
              title={es ? 'Comparar' : 'Compare'}
            >
              <Columns size={12} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};

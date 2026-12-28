import React, { useState } from 'react';
import { X, ArrowUpRight, Footprints, Box, Compass, Layers } from 'lucide-react';
import type { Language } from '@/types/harq';
import type { V5AncientModernPair, EpistemicStatus } from '@/data/v5Data';

interface V5AncientModernModalProps {
  pair: V5AncientModernPair;
  lang: Language;
  onClose: () => void;
  onFlyToGlobe: (lat: number, lng: number, zoom: number, pitch: number) => void;
  onOpenWalkableCity?: (cityId: string) => void;
  onOpenOfflinedQid?: (qid: string) => void;
  onOpenHarqWork?: (workId: string) => void;
}

const STATUS_BADGE: Record<EpistemicStatus, { es: string; en: string; cls: string }> = {
  documentado: { es: 'Documentado', en: 'Documented', cls: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200' },
  reconstruido: { es: 'Reconstruido', en: 'Reconstructed', cls: 'border-[#e4c587]/45 bg-[#e4c587]/15 text-[#f6e4bc]' },
  especulativo: { es: 'Especulativo', en: 'Speculative', cls: 'border-amber-400/45 bg-amber-500/15 text-amber-200' },
  pendiente: { es: 'Pendiente licencia', en: 'Pending license', cls: 'border-rose-400/45 bg-rose-500/15 text-rose-200' },
};

export const V5AncientModernModal: React.FC<V5AncientModernModalProps> = ({
  pair,
  lang,
  onClose,
  onFlyToGlobe,
  onOpenWalkableCity,
  onOpenOfflinedQid,
  onOpenHarqWork,
}) => {
  const es = lang === 'es';
  const [blend, setBlend] = useState(50); // 0 = antiguo, 100 = actual
  const badge = STATUS_BADGE[pair.epistemicStatus];
  const yearLabel = blend + '%';

  return (
    <div
      className="fixed inset-0 z-[1220] flex items-center justify-center bg-black/70 backdrop-blur-md p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={es ? `${pair.city.es} · Antiguo y Actual` : `${pair.city.en} · Ancient & Modern`}
      data-v5-ancient-modern={pair.id}
    >
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#e4c587]/40 bg-[#0b0f16]/95 text-[#eae3d2] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 border-b border-white/10">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-[#e4c587]">
              <Layers size={11} />
              <span>{es ? 'Mundo Antiguo ↔ Actual' : 'Ancient ↔ Modern World'}</span>
              <span className={`px-2 py-0.5 rounded-full border ${badge.cls}`}>{es ? badge.es : badge.en}</span>
            </div>
            <h2 className="mt-1 text-lg font-semibold">{es ? pair.city.es : pair.city.en}</h2>
            <p className="text-[11px] font-mono text-white/65">
              {pair.lat.toFixed(5)}°, {pair.lng.toFixed(5)}° · {es ? pair.ancientTitle.es : pair.ancientTitle.en} ↔{' '}
              {es ? pair.modernTitle.es : pair.modernTitle.en}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={es ? 'Cerrar comparador' : 'Close comparator'}
            className="w-9 h-9 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 flex items-center justify-center shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Temporal Split Stage */}
        <div className="p-4 space-y-4">
          <div className="relative h-56 sm:h-64 rounded-xl overflow-hidden border border-white/15 bg-[#0e1420]">
            {/* Modern side (base right) */}
            <div className="absolute inset-0 flex flex-col justify-end p-4 bg-gradient-to-br from-[#102033] via-[#0c1420] to-[#080c14]">
              {pair.modernPreview && <img className="absolute inset-0 w-full h-full object-cover" src={'./' + pair.modernPreview} alt={es ? pair.modernTitle.es : pair.modernTitle.en} />}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
              <div className="relative ml-auto text-right max-w-[48%]">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-sky-300">
                  {es ? 'Actual' : 'Modern'}
                </div>
                <div className="text-sm sm:text-base font-semibold text-white">
                  {es ? pair.modernTitle.es : pair.modernTitle.en}
                </div>
                <div className="mt-1 text-[11px] font-mono text-white/65">
                  {Math.abs(pair.lat).toFixed(4)}° {pair.lat<0?'S':'N'}, {Math.abs(pair.lng).toFixed(4)}° {pair.lng<0?(es?'O':'W'):'E'}
                </div>
              </div>
            </div>

            {/* Ancient side (clipped left by slider!) */}
            <div
              className="absolute inset-0 bg-gradient-to-br from-[#3b2914] via-[#211912] to-[#0f0c09]"
              style={{ clipPath: `inset(0 ${blend}% 0 0)` }}
            >
              {pair.ancientPreview && (
                <img
                  src={`./${pair.ancientPreview}`}
                  alt={es ? pair.ancientTitle.es : pair.ancientTitle.en}
                  className="absolute inset-0 w-full h-full object-cover opacity-75"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-end p-4">
                <div className="max-w-[48%]">
                  <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#f0d295]">
                    {es ? 'Referencia histórica' : 'Historical reference'} ·{' '}
                    {pair.ancientYear < 0 ? Math.abs(pair.ancientYear) + (es?' a. C.':' BCE') : pair.ancientYear}
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-[#fbf3df]">
                    {es ? pair.ancientTitle.es : pair.ancientTitle.en}
                  </div>
                </div>
              </div>
            </div>

            {/* Divider line */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#e4c587] shadow-[0_0_14px_rgba(228,197,135,0.9)]"
              style={{ left: `${100 - blend}%` }}
            >
              <span className="absolute top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#e4c587] bg-[#090d14]/90 px-2.5 py-0.5 text-[10px] font-mono text-[#f6e4bc]">
                {yearLabel}
              </span>
            </div>
          </div>

          <p className="text-xs text-stone-300">{es ? 'Estudio interpretativo ↔ Vista actual' : 'Interpretive study ↔ Present-day view'}{pair.photoCredit && ' · ' + pair.photoCredit}</p>
          {/* Temporal Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10.5px] font-mono text-white/75">
              <span>{es ? pair.ancientTitle.es : pair.ancientTitle.en}</span>
              <span className="text-[#e4c587]">{yearLabel}</span>
              <span>{es ? pair.modernTitle.es : pair.modernTitle.en}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={blend}
              aria-label={es ? 'Deslizador temporal antiguo a actual' : 'Ancient to modern temporal slider'}
              onChange={(e) => setBlend(Number(e.target.value))}
              className="w-full accent-[#e4c587]"
            />
          </div>

          {/* Honest epistemic note */}
          <p className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs text-white/80 leading-relaxed">
            {es ? pair.epistemicNote.es : pair.epistemicNote.en}
          </p>

          {/* Facts comparison */}
          <div className="overflow-hidden rounded-xl border border-white/10">
            <table className="w-full text-left text-[11.5px]">
              <thead className="bg-white/[0.04] font-mono text-[10px] uppercase tracking-[0.12em] text-[#e4c587]">
                <tr>
                  <th className="px-3 py-2">{es ? 'Aspecto' : 'Aspect'}</th>
                  <th className="px-3 py-2">{es ? 'Antiguo' : 'Ancient'}</th>
                  <th className="px-3 py-2">{es ? 'Actual' : 'Modern'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {pair.keyFacts.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2 text-white/60 font-medium">{es ? row.label.es : row.label.en}</td>
                    <td className="px-3 py-2 text-[#f6eedb]">{es ? row.ancient.es : row.ancient.en}</td>
                    <td className="px-3 py-2 text-white/80">{es ? row.modern.es : row.modern.en}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onFlyToGlobe(pair.lat, pair.lng, pair.zoom, pair.pitch);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 px-3.5 py-2 text-xs font-mono"
            >
              <Compass size={13} /> {es ? 'Zoom en el globo' : 'Zoom on globe'}
            </button>
            {pair.walkableCityId && onOpenWalkableCity && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWalkableCity(pair.walkableCityId!);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#e4c587] hover:bg-[#f0d8a2] text-[#111317] px-3.5 py-2 text-xs font-mono font-semibold"
              >
                <Footprints size={13} /> {es ? 'Explorar 3D' : 'Explore 3D'}
              </button>
            )}
            {pair.offlinedQid && onOpenOfflinedQid && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOfflinedQid(pair.offlinedQid!);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e4c587]/50 bg-[#e4c587]/20 hover:bg-[#e4c587]/30 text-[#f6e4bc] px-3.5 py-2 text-xs font-mono"
              >
                <Box size={13} />{' '}
                {pair.id === 'giza-2560'
                  ? es
                    ? 'Abrir Giza desmontable'
                    : 'Open detachable Giza'
                  : es
                    ? `Abrir 3D CC BY (${pair.offlinedQid})`
                    : `Open CC BY 3D (${pair.offlinedQid})`}
              </button>
            )}
            {pair.harqWorkId && onOpenHarqWork && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenHarqWork(pair.harqWorkId!);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 px-3.5 py-2 text-xs font-mono"
              >
                {es ? 'Abrir ficha HARQ' : 'Open HARQ record'} <ArrowUpRight size={12} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronDown, ChevronUp, Columns, Crosshair, Ruler } from 'lucide-react';
import type { Language, WorkItem } from '@/types/harq';
import { getWorkHeightMeters } from '@/data/architecturalDrawings';
import { isRtlLanguage, L, t } from '@/data/translations';
import './globeComparator.css';

interface GlobeComparatorPaletteProps {
  works: WorkItem[];
  slotAId: string;
  slotBId: string;
  pickingSlot: 0 | 1 | null;
  lang: Language;
  dark: boolean;
  collapseTrigger?: number;
  onChangeSlotA: (id: string) => void;
  onChangeSlotB: (id: string) => void;
  onArmPickSlot: (slot: 0 | 1 | null) => void;
  onSwap: () => void;
  onFocusWork: (w: WorkItem) => void;
  onOpenComparator: () => void;
}

function haversineKm(a: WorkItem, b: WorkItem): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)));
}

export const GlobeComparatorPalette: React.FC<GlobeComparatorPaletteProps> = ({
  works,
  slotAId,
  slotBId,
  pickingSlot,
  lang,
  dark,
  collapseTrigger = 0,
  onChangeSlotA,
  onChangeSlotB,
  onArmPickSlot,
  onSwap,
  onFocusWork,
  onOpenComparator,
}) => {
  const [minimized, setMinimized] = useState(false);
  const rtl = isRtlLanguage(lang);

  React.useEffect(() => {
    if (collapseTrigger > 0) setMinimized(true);
  }, [collapseTrigger]);

  const sortedWorks = useMemo(
    () => [...works].sort((a, b) => t(a.title, lang).localeCompare(t(b.title, lang))),
    [works, lang],
  );

  const workA = useMemo(() => works.find((w) => w.id === slotAId) ?? works[0], [works, slotAId]);
  const workB = useMemo(() => works.find((w) => w.id === slotBId) ?? works[1] ?? works[0], [works, slotBId]);

  const titleLabel = L(lang, {
    es: 'Comparador',
    en: 'Comparator',
    fr: 'Comparateur',
    pt: 'Comparador',
    de: 'Vergleich',
    ar: 'المقارن',
    zh: '尺度对比',
  });

  if (minimized) {
    return (
      <div className="hq-gcomp-wrap">
        <button
          type="button"
          className={`hq-gcomp-pill ${dark ? 'is-dark' : 'is-light'}`}
          onClick={() => setMinimized(false)}
          data-harq-globe-comparator-toggle
        >
          <Columns size={14} />
          <span>{titleLabel}</span>
          <ChevronDown size={14} />
        </button>
      </div>
    );
  }

  const hA = workA ? getWorkHeightMeters(workA) : 20;
  const hB = workB ? getWorkHeightMeters(workB) : 20;
  const ratio = (Math.max(hA, hB) / Math.max(0.5, Math.min(hA, hB))).toFixed(1);
  const distKm = workA && workB ? haversineKm(workA, workB) : 0;

  const renderSlot = (slotIdx: 0 | 1, work: WorkItem | undefined, onChange: (id: string) => void) => {
    const isPicking = pickingSlot === slotIdx;
    const height = work ? getWorkHeightMeters(work) : 0;
    return (
      <div className={`hq-gcomp-slot ${isPicking ? 'is-picking' : ''}`} data-compare-slot={slotIdx + 1}>
        <div className="hq-gcomp-slot-top">
          <span className="hq-gcomp-slot-idx">0{slotIdx + 1}</span>
          <span className="hq-gcomp-slot-h">{height.toFixed(1).replace('.', ',')} m</span>
          <button
            type="button"
            className={`hq-gcomp-pick ${isPicking ? 'is-active' : ''}`}
            onClick={() => onArmPickSlot(isPicking ? null : slotIdx)}
            title={L(lang, {
              es: 'Elegir haciendo clic en el globo',
              en: 'Pick by clicking on the globe',
              fr: 'Choisir sur le globe',
              pt: 'Escolher no globo',
              de: 'Auf Globus wählen',
              ar: 'اختيار من الكرة',
              zh: '在地球仪上点选',
            })}
          >
            <Crosshair size={12} />
            <span>
              {isPicking
                ? L(lang, { es: 'Pulsa obra…', en: 'Click pin…', fr: 'Cliquez…', pt: 'Clique…', de: 'Klicken…', ar: 'انقر معلماً…', zh: '点选建筑…' })
                : L(lang, { es: 'Globo', en: 'Globe', fr: 'Globe', pt: 'Globo', de: 'Globus', ar: 'الكرة', zh: '地球' })}
            </span>
          </button>
        </div>

        <div className="hq-gcomp-slot-body">
          {work && (
            <button
              type="button"
              className="hq-gcomp-thumb"
              onClick={() => onFocusWork(work)}
              title={t(work.city, lang)}
            >
              <img src={work.image} alt="" />
            </button>
          )}
          <div className="hq-gcomp-select-wrap">
            <select
              value={work?.id ?? ''}
              onChange={(e) => onChange(e.target.value)}
              aria-label={`${titleLabel} 0${slotIdx + 1}`}
            >
              {sortedWorks.map((w) => (
                <option key={w.id} value={w.id}>
                  {t(w.title, lang)} · {t(w.city, lang)}
                </option>
              ))}
            </select>
            {work && (
              <small>
                {t(work.city, lang)} · {t(work.dateLabel, lang)}
              </small>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <aside
      dir={rtl ? 'rtl' : 'ltr'}
      className={`hq-gcomp-card ${dark ? 'is-dark' : 'is-light'}`}
      data-harq-globe-comparator
      aria-label={titleLabel}
    >
      <div className="hq-gcomp-rule" />
      <div className="hq-gcomp-inner">
        <header className="hq-gcomp-head">
          <div>
            <span className="hq-gcomp-kicker">ARCHITOOL · {titleLabel.toUpperCase()}</span>
            <strong>
              {L(lang, {
                es: 'Escala en el Globo',
                en: 'Scale on the Globe',
                fr: 'Échelle sur le Globe',
                pt: 'Escala no Globo',
                de: 'Maßstab am Globus',
                ar: 'المقارنة على الكرة',
                zh: '地球仪尺度对比',
              })}
            </strong>
          </div>
          <div className="hq-gcomp-head-btns">
            <button
              type="button"
              onClick={onSwap}
              title={L(lang, { es: 'Intercambiar', en: 'Swap', fr: 'Inverser', pt: 'Trocar', de: 'Tauschen', ar: 'تبديل', zh: '互换' })}
            >
              <ArrowUpDown size={13} />
            </button>
            <button
              type="button"
              onClick={() => {
                onArmPickSlot(null);
                setMinimized(true);
              }}
              title={L(lang, { es: 'Minimizar', en: 'Minimize', fr: 'Réduire', pt: 'Minimizar', de: 'Minimieren', ar: 'تصغير', zh: '收起' })}
            >
              <ChevronUp size={14} />
            </button>
          </div>
        </header>

        {/* 2 Stacked Work Selector Boxes */}
        <div className="hq-gcomp-slots">
          {renderSlot(0, workA, onChangeSlotA)}
          {renderSlot(1, workB, onChangeSlotB)}
        </div>

        {/* Live Scale Ratio & Geodesic Distance */}
        <div className="hq-gcomp-metrics">
          <span>
            <Ruler size={11} /> 1 : {ratio}×
          </span>
          <span>{distKm.toLocaleString(lang === 'en' ? 'en-US' : 'es-ES')} km</span>
        </div>

        <button type="button" className="hq-gcomp-cta" onClick={onOpenComparator}>
          <Columns size={14} />
          <span>
            {L(lang, {
              es: 'Abrir Comparador VFX',
              en: 'Open VFX Comparator',
              fr: 'Ouvrir Comparateur VFX',
              pt: 'Abrir Comparador VFX',
              de: 'VFX-Vergleich öffnen',
              ar: 'فتح المقارن VFX',
              zh: '打开 VFX 对比台',
            })}
          </span>
        </button>
      </div>
    </aside>
  );
};

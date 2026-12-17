import React, { useState } from 'react';
import { ArrowUpRight, Box, Cog, Hammer, Layers, Maximize2, Wrench, X } from 'lucide-react';
import type { Language } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { CONSTRUCTION_CODEX } from '@/data/constructionCodex';
import { isRtlLanguage, L, t } from '@/data/translations';
import { extractMaterialSwatches } from '@/components/ui/EraMotif';
import './constructionCodex.css';

interface ConstructionCodexPanelProps {
  lang: Language;
  dark: boolean;
  onOpenWork: (id: string) => void;
  onOpenWork3D: (id: string) => void;
  onBackToAuthors: () => void;
}

export const ConstructionCodexPanel: React.FC<ConstructionCodexPanelProps> = ({
  lang,
  dark,
  onOpenWork,
  onOpenWork3D,
  onBackToAuthors,
}) => {
  const es = lang === 'es';
  const [eraIdx, setEraIdx] = useState(2); // Default Roma (Vitruvius crane, Roman concrete, arches)
  const [zoomPlate, setZoomPlate] = useState<{ src: string; title: string; caption: string; credit: string } | null>(null);

  const chapter = CONSTRUCTION_CODEX[eraIdx] ?? CONSTRUCTION_CODEX[0];
  const swatches = extractMaterialSwatches(chapter.materials.join(', '), lang);
  const linkedWorks = chapter.linkedWorkIds
    .map((id) => WORKS.find((w) => w.id === id))
    .filter((w): w is NonNullable<typeof w> => Boolean(w));

  return (
    <main
      className={`hq-tectonic ${dark ? 'is-dark' : 'is-light'}`}
      dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
      data-harq-construction-codex
    >
      {/* Top Mode Bar */}
      <div className="hq-tc-top">
        <div className="hq-tc-switch" role="tablist">
          <button type="button" role="tab" aria-selected={false} onClick={onBackToAuthors}>
            {L(lang, { es: 'Maestros · 81', en: 'Masters · 81', fr: 'Maîtres · 81', pt: 'Mestres · 81', de: 'Meister · 81', ar: 'المعماريون · 81', zh: '建筑大师 · 81' })}
          </button>
          <button type="button" role="tab" aria-selected={true}>
            <Hammer size={13} />
            {L(lang, { es: 'Códex Constructivo · 9 épocas', en: 'Construction Codex · 9 eras', fr: 'Codex Constructif · 9 époques', pt: 'Códice Construtivo · 9 épocas', de: 'Bautechnik-Kodex · 9 Epochen', ar: 'موسوعة الإنشاء · 9 عصور', zh: '建造技艺典籍 · 9 时代' })}
          </button>
        </div>

        <div className="hq-tc-era-rail" role="tablist">
          {CONSTRUCTION_CODEX.map((item, idx) => (
            <button
              key={item.eraId}
              type="button"
              role="tab"
              aria-selected={idx === eraIdx}
              onClick={() => setEraIdx(idx)}
            >
              <span>{item.code}</span>
              <em>{t(item.name, lang).split('·')[0].trim()}</em>
            </button>
          ))}
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div className="hq-tc-body">
        <header className="hq-tc-header">
          <div>
            <span className="hq-tc-kicker">
              {chapter.code} · {es ? 'ARQUEOLOGÍA Y TÉCNICA CONSTRUCTIVA' : 'CONSTRUCTION ARCHAEOLOGY & TECTONICS'}
            </span>
            <h1 className="hq-display">{t(chapter.name, lang)}</h1>
          </div>

          <div className="hq-tc-counts">
            <span>
              <Wrench size={13} /> {chapter.tools.length} {es ? 'herramientas' : 'tools'}
            </span>
            <span>
              <Cog size={13} /> {chapter.machines.length} {es ? 'máquinas' : 'machines'}
            </span>
            <span>
              <Layers size={13} /> {chapter.systems.length} {es ? 'sistemas' : 'systems'}
            </span>
          </div>
        </header>

        {/* Scientific Archival Plates Strip (27 curated plates from ZIP) */}
        {chapter.plates.length > 0 && (
          <section className="hq-tc-plates">
            {chapter.plates.map((plate) => (
              <figure key={plate.src} className="hq-tc-plate">
                <button type="button" onClick={() => setZoomPlate(plate)} aria-label={plate.title}>
                  <img src={plate.src} alt={plate.title} loading="lazy" />
                  <span className="hq-tc-zoom">
                    <Maximize2 size={14} />
                  </span>
                </button>
                <figcaption>
                  <strong>{plate.title}</strong>
                  <small>{plate.caption}</small>
                </figcaption>
              </figure>
            ))}
          </section>
        )}

        {/* Materials Swatches */}
        {chapter.materials.length > 0 && (
          <section className="hq-tc-mat-bar">
            <span className="hq-tc-sec-label">{es ? 'Materiales de la época' : 'Era materials'}</span>
            <div className="hq-tc-swatches">
              {swatches.map((sw) => (
                <div key={sw.id} className="hq-tc-sw">
                  <span style={{ background: sw.gradient }} />
                  <small>{sw.label}</small>
                </div>
              ))}
              {chapter.materials.map((m) => (
                <span key={m} className="hq-tc-mat-pill">
                  {m}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* 3-Column Tectonic Knowledge Grid */}
        <section className="hq-tc-grid">
          <div className="hq-tc-col">
            <h2>
              <Wrench size={15} /> {es ? 'Herramientas de oficio' : 'Craft tools'}
            </h2>
            <ul>
              {chapter.tools.map((item) => (
                <li key={item.name}>
                  <strong>{item.name}</strong>
                  <p>{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="hq-tc-col">
            <h2>
              <Cog size={15} /> {es ? 'Máquinas de elevación y obra' : 'Lifting & site machinery'}
            </h2>
            <ul>
              {chapter.machines.map((item) => (
                <li key={item.name}>
                  <strong>{item.name}</strong>
                  <p>{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="hq-tc-col">
            <h2>
              <Layers size={15} /> {es ? 'Sistemas estructurales' : 'Structural systems'}
            </h2>
            <ul>
              {chapter.systems.map((item) => (
                <li key={item.name}>
                  <strong>{item.name}</strong>
                  <p>{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Linked Works in HARQ */}
        {linkedWorks.length > 0 && (
          <section className="hq-tc-linked">
            <span className="hq-tc-sec-label">
              {es ? 'Obras en HARQ donde se aplicaron estas técnicas' : 'HARQ works applying these techniques'}
            </span>
            <div className="hq-tc-works">
              {linkedWorks.map((w) => (
                <div key={w.id} className="hq-tc-work-card">
                  <img src={w.image} alt="" />
                  <div>
                    <strong>{t(w.title, lang)}</strong>
                    <small>
                      {t(w.city, lang)} · {t(w.dateLabel, lang)}
                    </small>
                  </div>
                  <div className="hq-tc-work-btns">
                    <button type="button" onClick={() => onOpenWork(w.id)} title={es ? 'Abrir ficha' : 'Open record'}>
                      <ArrowUpRight size={14} />
                    </button>
                    {w.hasInteractive3D && (
                      <button type="button" className="is-3d" onClick={() => onOpenWork3D(w.id)} title="3D">
                        <Box size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox for Scientific Plates */}
      {zoomPlate && (
        <div className="hq-tc-lightbox" onClick={() => setZoomPlate(null)}>
          <div className="hq-tc-lb-card" onClick={(e) => e.stopPropagation()}>
            <header>
              <div>
                <strong>{zoomPlate.title}</strong>
                <small>{zoomPlate.credit}</small>
              </div>
              <button type="button" onClick={() => setZoomPlate(null)} aria-label="Close">
                <X size={18} />
              </button>
            </header>
            <img src={zoomPlate.src} alt={zoomPlate.title} />
            <p>{zoomPlate.caption}</p>
          </div>
        </div>
      )}
    </main>
  );
};

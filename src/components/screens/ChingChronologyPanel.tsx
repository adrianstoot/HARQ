import React, { useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowUpRight, BookOpen, Compass, Globe2, Layers, ScanEye, Search, Sparkles,
} from 'lucide-react';
import chingKb from '@/data/chingKnowledgeBase.json';
import chingGlossary from '@/data/chingGlossary.json';
import { WORKS } from '@/data/catalog';
import { CONCEPT_PLATES } from '@/data/chingConceptPlates';
import { CUT_TO_SNAPSHOT, getChingEnrichmentForWork } from '@/data/chingWorkEnrichment';
import type { Language } from '@/types/harq';
import { t } from '@/data/translations';
import './chingChronology.css';

type ChingSubView = 'chronology' | 'blueprints' | 'glossary';

interface ChingCutEntry {
  culture?: string;
  title: string;
  pdfPage: number;
  level?: number;
}
interface ChingCut {
  id: string;
  label: string;
  year: number;
  volume: 'vol1' | 'vol2';
  pages: number;
  excerpt: string;
  entriesCount: number;
  entries: ChingCutEntry[];
}
interface GlossTerm {
  term: string;
  definition: string;
  volume: string;
}

const CUTS = chingKb.cuts as ChingCut[];
const GLOSSARY = chingGlossary as GlossTerm[];

interface ChingChronologyPanelProps {
  lang: Language;
  initialPlateId?: string;
  onClose: () => void;
  onOpenWork: (workId: string) => void;
  onOpenGlobeCut?: (snapshotId: string, workId?: string) => void;
}

export const ChingChronologyPanel: React.FC<ChingChronologyPanelProps> = ({
  lang,
  initialPlateId,
  onClose,
  onOpenWork,
  onOpenGlobeCut,
}) => {
  const initialPlate = initialPlateId ? CONCEPT_PLATES.find((p) => p.id === initialPlateId) : undefined;
  const [subView, setSubView] = useState<ChingSubView>(initialPlate ? 'blueprints' : 'chronology');
  const [cutIdx, setCutIdx] = useState<number>(7); // 200 d.C.
  const [plateId, setPlateId] = useState<string>(initialPlate?.id ?? CONCEPT_PLATES[5].id); // Pantheon dome
  const [hotspotId, setHotspotId] = useState<string>(initialPlate?.hotspots[0].id ?? 'h1');
  const [xray, setXray] = useState<boolean>(true);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; gx: number; gy: number }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
  });
  const [glossQuery, setGlossQuery] = useState('');

  const cut = CUTS[cutIdx] ?? CUTS[0];
  const cutEnrich = getChingEnrichmentForWork({ yearSort: cut.year });
  const plate = CONCEPT_PLATES.find((p) => p.id === plateId) ?? CONCEPT_PLATES[0];
  const activeHotspot = plate.hotspots.find((h) => h.id === hotspotId) ?? plate.hotspots[0];

  // Match catalog works chronologically to this Ching global time-cut
  const matchedWorks = useMemo(() => {
    const prevY = cutIdx > 0 ? CUTS[cutIdx - 1].year : -15000;
    const nextY = cutIdx < CUTS.length - 1 ? CUTS[cutIdx + 1].year : 2030;
    const lo = (prevY + cut.year) / 2;
    const hi = (cut.year + nextY) / 2;
    return WORKS
      .filter((w) => w.yearSort >= lo && w.yearSort <= hi)
      .slice(0, 8);
  }, [cutIdx, cut.year]);

  const filteredGlossary = useMemo(() => {
    const q = glossQuery.trim().toLowerCase();
    if (!q) return GLOSSARY.slice(0, 60);
    return GLOSSARY.filter(
      (g) => g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q),
    );
  }, [glossQuery]);

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      ry: (nx - 0.5) * 9,
      rx: (0.5 - ny) * 8,
      gx: nx * 100,
      gy: ny * 100,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const jumpToPlate = (id: string) => {
    const target = CONCEPT_PLATES.find((p) => p.id === id) ?? CONCEPT_PLATES[0];
    setPlateId(target.id);
    setHotspotId(target.hotspots[0].id);
    setSubView('blueprints');
  };

  const snapshotForCut = CUT_TO_SNAPSHOT[cut.id] ?? 'present';

  return (
    <section className="hq-ching-overlay" aria-label="Cronología universal comparada">
      <div className="hq-ching-grid-bg" aria-hidden="true" />
      <div className="hq-ching-inner">
        <header className="hq-ching-head">
          <div>
            <span className="hq-ching-kicker">
              <Sparkles size={13} /> ARCHITOOL · BASE UNIVERSAL CHING ({chingKb.totalPagesAnalyzed} PÁG. · {CUTS.length} CORTES · {CONCEPT_PLATES.length} LÁMINAS · {GLOSSARY.length} TÉRMINOS)
            </span>
            <h1>Historia Universal Comparada · Cronología 3D</h1>
            <p className="hq-ching-head-sub">
              Síntesis interactiva de Ching, Jarzombek &amp; Prakash (Vol. I y II). Parámetros estructurales, trazados vectoriales con Rayos-X de empujes y enlace directo al Globo 360°.
            </p>
          </div>
          <div className="hq-ching-actions">
            <button type="button" className={`hq-ching-tab ${subView === 'chronology' ? 'is-on' : ''}`} onClick={() => setSubView('chronology')}>
              <Layers size={13} /> Cronología 3D
            </button>
            <button type="button" className={`hq-ching-tab ${subView === 'blueprints' ? 'is-on' : ''}`} onClick={() => setSubView('blueprints')}>
              <Compass size={13} /> Láminas ({CONCEPT_PLATES.length})
            </button>
            <button type="button" className={`hq-ching-tab ${subView === 'glossary' ? 'is-on' : ''}`} onClick={() => setSubView('glossary')}>
              <BookOpen size={13} /> Glosario ({GLOSSARY.length})
            </button>
            <button type="button" className="hq-ching-tab" onClick={onClose}>
              <ArrowLeft size={13} /> Volver al Códex
            </button>
          </div>
        </header>

        {/* 1. INTERACTIVE 3D PERSPECTIVE TIMELINE */}
        {subView === 'chronology' && (
          <>
            <div className="hq-ching-stage">
              <div className="hq-ching-ribbon" role="tablist" aria-label="Cortes cronológicos globales">
                {CUTS.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === cutIdx}
                    className={`hq-ching-node ${idx === cutIdx ? 'is-active' : ''}`}
                    onClick={() => setCutIdx(idx)}
                  >
                    <small>{c.volume === 'vol1' ? 'VOL. I' : 'VOL. II'}</small>
                    <strong>{c.label}</strong>
                    <em>{c.pages} pág. · {c.entriesCount} hitos</em>
                  </button>
                ))}
              </div>
            </div>

            <div className="hq-ching-grid">
              <div className="hq-ching-card">
                <div className="hq-ching-card-top">
                  <span className="hq-ching-year-big">{cut.label}</span>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="hq-ching-badge">
                      {cut.volume === 'vol1' ? 'Primitivas → s. XIV' : 's. XV → Contemporánea'} · {cut.pages} pág.
                    </span>
                    <button
                      type="button"
                      className="hq-ching-tab is-on"
                      onClick={() => jumpToPlate(cutEnrich.plateId)}
                    >
                      <Compass size={12} /> Ver Lámina Técnica →
                    </button>
                    {onOpenGlobeCut && (
                      <button
                        type="button"
                        className="hq-ching-cta-globe"
                        onClick={() => onOpenGlobeCut(snapshotForCut, matchedWorks[0]?.id)}
                      >
                        <Globe2 size={13} /> Abrir en Globo 360°
                      </button>
                    )}
                  </div>
                </div>
                {cut.excerpt && <p className="hq-ching-excerpt">{cut.excerpt}</p>}

                <div className="hq-ching-entries">
                  {cut.entries.length > 0 ? cut.entries.slice(0, 12).map((en, i) => (
                    <div key={`${en.title}-${i}`} className="hq-ching-entry">
                      <small>{en.culture ? en.culture : `Ref. p. ${en.pdfPage}`}</small>
                      <span>{en.title}</span>
                    </div>
                  )) : (
                    <div className="hq-ching-entry">
                      <small>Corte sincrónico</small>
                      <span>Explora las obras vinculadas y los parámetros constructivos laterales.</span>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="hq-ching-card">
                  <span className="hq-ching-kicker" style={{ marginBottom: 2 }}>PARÁMETROS ARQUITECTÓNICOS · BASE IA</span>
                  <div className="hq-ching-param-list">
                    <div className="hq-ching-param-item is-hl">
                      <small>Sistema Estructural</small>
                      <p>{cutEnrich.structuralSystem}</p>
                    </div>
                    <div className="hq-ching-param-item">
                      <small>Huella / Tipología</small>
                      <p>{cutEnrich.footprintTypology}</p>
                    </div>
                    <div className="hq-ching-param-item">
                      <small>Estrategia Climática</small>
                      <p>{cutEnrich.climateStrategy}</p>
                    </div>
                    <div className="hq-ching-param-item">
                      <small>Regla / Proporción</small>
                      <p>{cutEnrich.proportionRule}</p>
                    </div>
                  </div>
                </div>

                <div className="hq-ching-card">
                  <span className="hq-ching-kicker" style={{ marginBottom: 2 }}>
                    OBRAS DE ARCHITOOL EN ESTE CORTE ({matchedWorks.length})
                  </span>
                  <div className="hq-ching-works-list">
                    {matchedWorks.length > 0 ? matchedWorks.map((w) => (
                      <button key={w.id} type="button" className="hq-ching-work-row" onClick={() => onOpenWork(w.id)}>
                        <img src={w.image} alt="" />
                        <div>
                          <strong>{t(w.title, lang)}</strong>
                          <small>{t(w.city, lang)} · {t(w.dateLabel, lang)}</small>
                        </div>
                        <ArrowUpRight size={14} />
                      </button>
                    )) : (
                      <p className="hq-ching-excerpt">Selecciona otro corte en la cinta 3D superior para abrir monumentos georreferenciados.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 2. 18 RECONSTRUCTED PBR-DRAFTING CONCEPT PLATES WITH 3D TILT & X-RAY */}
        {subView === 'blueprints' && (
          <div className="hq-ching-bp-layout">
            <div className="hq-ching-bp-list hq-ching-bp-scroll">
              {CONCEPT_PLATES.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  className={`hq-ching-bp-btn ${plateId === p.id ? 'is-on' : ''}`}
                  onClick={() => { setPlateId(p.id); setHotspotId(p.hotspots[0].id); }}
                >
                  <small>{String(idx + 1).padStart(2, '0')} · {p.era}</small>
                  <strong>{p.title}</strong>
                  <em>{p.culture}</em>
                </button>
              ))}
            </div>

            <div className="hq-ching-stage-col">
              <div className="hq-ching-stage-toolbar">
                <span><b>{plate.spec}</b></span>
                <button
                  type="button"
                  className={`hq-ching-tab ${xray ? 'is-xray' : ''}`}
                  onClick={() => setXray((v) => !v)}
                >
                  <ScanEye size={13} /> Rayos-X / Empujes {xray ? 'ON' : 'OFF'}
                </button>
              </div>
              <div
                className="hq-ching-svg-frame hq-ching-tilt"
                onMouseMove={handleStageMove}
                onMouseLeave={resetTilt}
                style={{
                  transform: `perspective(980px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  backgroundImage: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(34,211,238,0.16), transparent 58%), linear-gradient(180deg, #060d18 0%, #030710 100%)`,
                }}
              >
                {plate.renderSvg(hotspotId, setHotspotId, xray)}
              </div>
            </div>

            <div className="hq-ching-card">
              <span className="hq-ching-kicker">{plate.era} · {plate.culture}</span>
              <h3 style={{ margin: 0, fontSize: 16 }}>{plate.title}</h3>
              <p style={{ margin: 0, fontSize: 11.5, opacity: 0.72 }}>{plate.subtitle}</p>
              <div className="hq-ching-param-list">
                {plate.hotspots.map((h, i) => (
                  <button
                    key={h.id}
                    type="button"
                    className={`hq-ching-param-item ${activeHotspot.id === h.id ? 'is-hl' : ''}`}
                    style={{ textAlign: 'left', border: 'none', borderLeft: '2px solid', cursor: 'pointer', color: 'inherit' }}
                    onClick={() => setHotspotId(h.id)}
                  >
                    <small>0{i + 1} · {h.label}</small>
                    <p>{h.detail}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. SEARCHABLE UNIVERSAL GLOSSARY */}
        {subView === 'glossary' && (
          <>
            <label className="hq-ching-search">
              <Search size={15} />
              <input
                type="search"
                placeholder="Buscar concepto (ej. cúpula, pechina, ábside, dintel, bóveda...)"
                value={glossQuery}
                onChange={(e) => setGlossQuery(e.target.value)}
              />
            </label>
            <div className="hq-ching-gloss-grid">
              {filteredGlossary.map((item) => (
                <article key={`${item.term}-${item.volume}`} className="hq-ching-gloss-item">
                  <header>
                    <strong>{item.term}</strong>
                    <em>{item.volume}</em>
                  </header>
                  {item.definition && <p>{item.definition}</p>}
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

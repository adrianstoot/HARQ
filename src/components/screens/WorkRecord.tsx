import React, { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Building2,
  Calendar,
  ChevronDown,
  Compass,
  Crosshair,
  DraftingCompass,
  Globe2,
  Hammer,
  Layers,
  MapPin,
  Ruler,
  User,
} from 'lucide-react';
import type { AppSettings, ArchiveWork, Language } from '@/types/harq';
import { ERAS } from '@/data/catalog';
import { getWorkAuthor } from '@/data/codexAuthors';
import { getCityStudy } from '@/data/cities';
import { geographicLabel } from '@/geo/coordinates';
import { VANISHED_WONDER_IDS } from '@/data/ancientFootprints';
import { t, UI_TEXT } from '@/data/translations';
import { DistinctionPanel } from '@/components/ui/DistinctionBadges';
import { WorkStage } from '@/components/ui/WorkStage';
import { recordText } from '@/components/ui/recordText';
import { EraMotif, extractMaterialSwatches } from '@/components/ui/EraMotif';
import '@/styles/eraThemes.css';
import './workRecord.css';

interface WorkRecordProps {
  work: ArchiveWork;
  settings: AppSettings;
  reduced: boolean;
  onStudio: (id: string) => void;
  onAuthor: (id: string) => void;
  onCity: () => void;
  onGlobe: (mode: 'atlas' | 'reference') => void;
}

type PanelKey = 'history' | 'materials' | 'context' | 'location';

const COPY = {
  es: {
    expandAll: 'Desplegar todo',
    collapseAll: 'Plegar todo',
    p1Title: 'Historia y Análisis Espacial',
    p2Title: 'Materiales y Especificaciones Constructivas',
    p3Title: 'Autor, Época y Contexto',
    p4Title: 'Emplazamiento, SRC y Planimetría',
    studioReady: 'Explorar 3D 360° · Capas Constructivas',
    modelReady: 'Abrir Maqueta 3D · Capas',
    studioSoon: 'Modelo 3D y Capas Constructivas',
    soonTag: 'Próximamente',
    structuralSystem: 'Sistema constructivo',
    swatchesTitle: 'Muestras materiales',
    materialsDetail: 'Especificación de materiales',
    openPlan: 'Ver plano CAD en visor',
    highlightsTitle: 'Claves arquitectónicas',
    eraPeriod: 'Época y cronología',
    blockLabel: 'Bloque',
    statusLabel: 'Estado',
  },
  en: {
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    p1Title: 'History & Spatial Analysis',
    p2Title: 'Materials & Construction Specs',
    p3Title: 'Architect, Era & Context',
    p4Title: 'Site, CRS Coordinates & Plans',
    studioReady: 'Explore 3D 360° · Constructive Layers',
    modelReady: 'Open 3D Model · Layers',
    studioSoon: '3D Model & Constructive Layers',
    soonTag: 'Coming soon',
    structuralSystem: 'Structural system',
    swatchesTitle: 'Material swatches',
    materialsDetail: 'Material specification',
    openPlan: 'View CAD plan in stage',
    highlightsTitle: 'Architectural highlights',
    eraPeriod: 'Era & chronology',
    blockLabel: 'Section',
    statusLabel: 'Status',
  },
} as const;

const copyFor = (lang: Language) => (lang === 'es' ? COPY.es : COPY.en);

export function WorkRecord({ work, settings, reduced, onStudio, onAuthor, onCity, onGlobe }: WorkRecordProps) {
  const { lang, theme } = settings;
  const ui = recordText(lang);
  const c = copyFor(lang);
  const author = getWorkAuthor(work);
  const disputed = ['panteon', 'erecteion', 'sainte-chapelle', 'teatro-epidauro'].includes(work.id);
  const era = ERAS.find((e) => e.id === work.eraId);
  const site = work.lat !== null && getCityStudy(work);
  const { study } = work;
  const location = `${t(work.city, lang)}, ${t(work.country, lang)}`;
  const materialsText = t(work.materials, lang);
  const swatches = extractMaterialSwatches(materialsText, lang);
  const hasPlan = Boolean(work.planImage || study?.plates.some((p) => p.plan));

  // All panels start cleanly collapsed: minimalist rectangles that expand smoothly downwards on click.
  const [openPanels, setOpenPanels] = useState<Record<PanelKey, boolean>>({
    history: false,
    materials: false,
    context: false,
    location: false,
  });
  const [planTrigger, setPlanTrigger] = useState(0);

  const togglePanel = (key: PanelKey) => {
    setOpenPanels((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allOpen = Object.values(openPanels).every(Boolean);
  const toggleAll = () => {
    const next = !allOpen;
    setOpenPanels({ history: next, materials: next, context: next, location: next });
  };

  return (
    <main
      className="hq-record"
      data-harq-record={work.id}
      data-era={work.eraId}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      aria-label={ui('record')}
    >
      <article className="wr-article">
        <header className="wr-heading">
          <EraMotif eraId={work.eraId} className="wr-era-ornament" />
          <div className="wr-id hq-kicker">
            <span dir="ltr">#{work.numberCode}</span>
            <i />
            <span>{era && t(era.name, lang)}</span>
          </div>

          <h1 className="hq-display">{t(work.title, lang)}</h1>

          <div className="wr-context">
            <span>
              <MapPin />
              {location}
            </span>
            <span>
              <Calendar />
              {t(work.dateLabel, lang)}
            </span>
            {study && (
              <span className="wr-kind" data-record-kind={study.kind}>
                {ui(study.kind)}
              </span>
            )}
          </div>

          <p className="wr-architect-line">{t(work.architect, lang)}</p>
          {disputed && <small className="wr-subtle-note">{ui('attribution')}</small>}
          {VANISHED_WONDER_IDS.has(work.id) && <small className="wr-subtle-note">{ui('reconstruction')}</small>}

          {/* Always-present 3D / Layers action button: active when 3D exists, clean reserved state otherwise */}
          <div className="wr-action-strip">
            {work.hasInteractive3D ? (
              <button
                className="wr-studio-btn wr-studio-active"
                data-record-studio
                onClick={() => onStudio(work.id)}
              >
                <span className="wr-studio-icon">
                  <Box size={17} />
                </span>
                <span className="wr-studio-copy">
                  <strong>{work.hasFull3DStudio ? c.studioReady : c.modelReady}</strong>
                </span>
                <ArrowUpRight size={17} className="wr-studio-arrow" />
              </button>
            ) : (
              <button
                type="button"
                className="wr-studio-btn wr-studio-planned"
                disabled
                aria-disabled="true"
                title={c.soonTag}
              >
                <span className="wr-studio-icon">
                  <Layers size={17} />
                </span>
                <span className="wr-studio-copy">
                  <strong>{c.studioSoon}</strong>
                </span>
                <span className="wr-soon-pill">{c.soonTag}</span>
              </button>
            )}
          </div>
        </header>

        {/* Sleek Apple-style Downwards Accordion Deck */}
        <section className="wr-deck" aria-label={ui('record')}>
          <div className="wr-deck-bar">
            <span className="wr-deck-hint">
              {era ? `${era.code} · ${t(era.period, lang)}` : work.volume}
            </span>
            <button type="button" className="wr-deck-toggle" onClick={toggleAll}>
              {allOpen ? c.collapseAll : c.expandAll}
            </button>
          </div>

          {/* 01 · Historia y Análisis Espacial */}
          <div className="wr-card" data-open={openPanels.history} data-record-panel="history">
            <button
              type="button"
              className="wr-card-trigger"
              aria-expanded={openPanels.history}
              onClick={() => togglePanel('history')}
            >
              <span className="wr-card-num">01</span>
              <BookOpen className="wr-card-icon" />
              <span className="wr-card-titles">
                <strong>{c.p1Title}</strong>
                <small>{t(work.dateLabel, lang)}</small>
              </span>
              <ChevronDown className="wr-card-chev" />
            </button>
            <div className="wr-card-collapse">
              <div className="wr-card-inner">
                <p className="wr-lead">{t(work.summary, lang)}</p>

                {work.highlights.length > 0 && (
                  <div className="wr-subblock">
                    <span className="wr-sublabel">{c.highlightsTitle}</span>
                    <ul className="wr-bullets">
                      {work.highlights.map((point, i) => (
                        <li key={i}>{t(point, lang)}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {study?.reading && (
                  <div className="wr-subblock wr-reading-note">
                    <span className="wr-sublabel">{ui('study')}</span>
                    <p>{t(study.reading, lang)}</p>
                    {study.alternateDate && (
                      <p className="wr-alternate">
                        {ui('alternateDate')} · {t(study.alternateDate, lang)}
                      </p>
                    )}
                  </div>
                )}

                <DistinctionPanel work={work} lang={lang} dark={theme === 'dark'} />
              </div>
            </div>
          </div>

          {/* 02 · Materiales de Construcción y Especificaciones Técnicas */}
          <div className="wr-card" data-open={openPanels.materials} data-record-panel="materials" data-record-tectonics>
            <button
              type="button"
              className="wr-card-trigger"
              aria-expanded={openPanels.materials}
              onClick={() => togglePanel('materials')}
            >
              <span className="wr-card-num">02</span>
              <Hammer className="wr-card-icon" />
              <span className="wr-card-titles">
                <strong>{c.p2Title}</strong>
                <small>{swatches.map((s) => s.label).slice(0, 3).join(' · ')}</small>
              </span>
              <ChevronDown className="wr-card-chev" />
            </button>
            <div className="wr-card-collapse">
              <div className="wr-card-inner">
                <div className="wr-subblock">
                  <span className="wr-sublabel">{c.swatchesTitle}</span>
                  <div className="wr-swatches">
                    {swatches.map((sw) => (
                      <div key={sw.id} className="wr-swatch">
                        <span className="wr-swatch-chip" style={{ background: sw.gradient }} />
                        <span>{sw.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="wr-spec-grid">
                  <div className="wr-spec-item wr-spec-wide">
                    <span className="wr-sublabel">{c.materialsDetail}</span>
                    <p>{materialsText}</p>
                  </div>
                  <div className="wr-spec-item">
                    <span className="wr-sublabel">{ui('type')}</span>
                    <p>{t(work.typology, lang)}</p>
                  </div>
                  {era && (
                    <div className="wr-spec-item">
                      <span className="wr-sublabel">{c.structuralSystem}</span>
                      <p>{t(era.structuralKey, lang)}</p>
                    </div>
                  )}
                  {work.dimensions.es && (
                    <div className="wr-spec-item wr-spec-wide">
                      <span className="wr-sublabel">
                        <Ruler size={12} /> {ui('size')}
                      </span>
                      <p>{t(work.dimensions, lang)}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 03 · Autor, Época y Contexto */}
          <div className="wr-card" data-open={openPanels.context} data-record-panel="context">
            <button
              type="button"
              className="wr-card-trigger"
              aria-expanded={openPanels.context}
              onClick={() => togglePanel('context')}
            >
              <span className="wr-card-num">03</span>
              <User className="wr-card-icon" />
              <span className="wr-card-titles">
                <strong>{c.p3Title}</strong>
                <small>{t(work.architect, lang)}</small>
              </span>
              <ChevronDown className="wr-card-chev" />
            </button>
            <div className="wr-card-collapse">
              <div className="wr-card-inner">
                <div className="wr-spec-grid">
                  <div className="wr-spec-item wr-spec-wide">
                    <span className="wr-sublabel">{ui('reading')}</span>
                    <p>{t(work.architect, lang)}</p>
                    {author && (
                      <button className="wr-inline-pill" data-record-author onClick={() => onAuthor(author.id)}>
                        <BookOpen size={14} />
                        <span>
                          {t(UI_TEXT.navCodex, lang)} · {lang === 'en' && author.nameEn ? author.nameEn : author.name}
                        </span>
                        <ArrowUpRight size={14} />
                      </button>
                    )}
                  </div>
                  {era && (
                    <div className="wr-spec-item">
                      <span className="wr-sublabel">{c.eraPeriod}</span>
                      <p>
                        {t(era.name, lang)} ({t(era.period, lang)})
                      </p>
                    </div>
                  )}
                  <div className="wr-spec-item">
                    <span className="wr-sublabel">{c.blockLabel}</span>
                    <p>{t(work.syllabusTopic, lang)}</p>
                  </div>
                  {study && (
                    <div className="wr-spec-item">
                      <span className="wr-sublabel">{c.statusLabel}</span>
                      <p>{ui(study.kind)}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 04 · Emplazamiento, Coordenadas SRC y Planimetría */}
          <div className="wr-card" data-open={openPanels.location} data-record-panel="location">
            <button
              type="button"
              className="wr-card-trigger"
              aria-expanded={openPanels.location}
              onClick={() => togglePanel('location')}
            >
              <span className="wr-card-num">04</span>
              <Compass className="wr-card-icon" />
              <span className="wr-card-titles">
                <strong>{c.p4Title}</strong>
                <small>{location}</small>
              </span>
              <ChevronDown className="wr-card-chev" />
            </button>
            <div className="wr-card-collapse">
              <div className="wr-card-inner">
                <div className="wr-spec-grid">
                  <div className="wr-spec-item wr-spec-wide">
                    <span className="wr-sublabel">{ui('place')}</span>
                    <p>{t(work.location, lang)}</p>
                  </div>
                  {work.lat !== null && (
                    <div className="wr-spec-item wr-spec-wide">
                      <span className="wr-sublabel">{ui('coordinates')} · WGS 84</span>
                      <p className="wr-mono" dir="ltr">
                        {geographicLabel(work)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="wr-loc-actions">
                  {hasPlan && (
                    <button
                      type="button"
                      className="wr-inline-pill"
                      onClick={() => setPlanTrigger((n) => n + 1)}
                    >
                      <DraftingCompass size={14} />
                      <span>{c.openPlan}</span>
                    </button>
                  )}
                  {work.lat !== null && (
                    <>
                      <button
                        type="button"
                        className="wr-inline-pill"
                        onClick={() => onGlobe('atlas')}
                        data-record-map
                      >
                        <Globe2 size={14} />
                        <span>{ui('map')}</span>
                        <ArrowUpRight size={14} />
                      </button>
                      <button
                        type="button"
                        className="wr-inline-pill"
                        onClick={() => onGlobe('reference')}
                        data-record-reference
                      >
                        <Crosshair size={14} />
                        <span>{ui('coordinates')}</span>
                      </button>
                      {site && (
                        <button
                          type="button"
                          className="wr-inline-pill"
                          onClick={onCity}
                          data-record-city
                        >
                          <Building2 size={14} />
                          <span>
                            {ui('city')} · {site.name}
                          </span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </article>

      <div className="wr-stage">
        <WorkStage work={work} settings={settings} reduced={reduced} planTrigger={planTrigger} />
      </div>

      <footer className="wr-locator">
        <div className="wr-location">
          <MapPin />
          <span>{t(work.location, lang)}</span>
        </div>
        {work.lat === null ? (
          <span className="wr-note">{study?.kind === 'unbuilt' ? ui('unbuilt') : ui('sitePending')}</span>
        ) : (
          <>
            <button title={ui('coordinates')} onClick={() => onGlobe('reference')}>
              <Crosshair />
              <span dir="ltr">{geographicLabel(work)}</span>
            </button>
            {site && (
              <button onClick={onCity}>
                <Building2 />
                {ui('city')} · {site.name}
              </button>
            )}
            <button onClick={() => onGlobe('atlas')}>
              <Globe2 />
              {ui('map')} <ArrowUpRight />
            </button>
          </>
        )}
      </footer>
    </main>
  );
}

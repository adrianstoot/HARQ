import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Building2,
  Calendar,
  Columns,
  Compass,
  Crosshair,
  DraftingCompass,
  Globe2,
  Hammer,
  Layers,
  MapPin,
  Ruler,
  User,
  X,
} from 'lucide-react';
import type { AppSettings, ArchiveWork, Language } from '@/types/harq';
import { ERAS } from '@/data/catalog';
import { getWorkAuthor } from '@/data/codexAuthors';
import { getCityStudy } from '@/data/cities';
import { geographicLabel } from '@/geo/coordinates';
import { VANISHED_WONDER_IDS } from '@/data/ancientFootprints';
import { L, t, UI_TEXT } from '@/data/translations';
import { DistinctionPanel } from '@/components/ui/DistinctionBadges';
import { WorkStage } from '@/components/ui/WorkStage';
import { ComparatorOverlay } from '@/components/ui/ComparatorOverlay';
import { recordText } from '@/components/ui/recordText';
import { EraMotif, extractMaterialSwatches } from '@/components/ui/EraMotif';
import { getChingEnrichmentForWork } from '@/data/chingWorkEnrichment';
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
  onOpenChingPlate?: (plateId: string) => void;
}

type PetTab = 'none' | 'history' | 'materials' | 'context' | 'location';

export function WorkRecord({ work, settings, reduced, onStudio, onAuthor, onCity, onGlobe, onOpenChingPlate }: WorkRecordProps) {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';
  const ui = recordText(lang);
  const author = getWorkAuthor(work);
  const disputed = ['panteon', 'erecteion', 'sainte-chapelle', 'teatro-epidauro'].includes(work.id);
  const era = ERAS.find((e) => e.id === work.eraId);
  const site = work.lat !== null && getCityStudy(work);
  const { study } = work;
  const location = `${t(work.city, lang)}, ${t(work.country, lang)}`;
  const materialsText = t(work.materials, lang);
  const swatches = extractMaterialSwatches(materialsText, lang);
  const hasPlan = Boolean(work.planImage || study?.plates.some((p) => p.plan));

  // Game-HUD uncluttered entry: Pet Palette drawer starts CLOSED until user selects a chip
  const [activeTab, setActiveTab] = useState<PetTab>('none');
  const [planTrigger, setPlanTrigger] = useState(0);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    setActiveTab('none');
  }, [work.id]);

  useEffect(() => {
    if (activeTab === 'none') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setActiveTab('none');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTab]);

  const toggleTab = (tab: Exclude<PetTab, 'none'>) => {
    setActiveTab((cur) => (cur === tab ? 'none' : tab));
  };

  const tabMeta: { id: Exclude<PetTab, 'none'>; num: string; icon: React.ReactNode; label: string }[] = [
    {
      id: 'history',
      num: '01',
      icon: <BookOpen size={14} />,
      label: L(lang, { es: 'Historia', en: 'History', fr: 'Histoire', pt: 'História', de: 'Geschichte', ar: 'التاريخ', zh: '历史' }),
    },
    {
      id: 'materials',
      num: '02',
      icon: <Hammer size={14} />,
      label: L(lang, { es: 'Materiales', en: 'Materials', fr: 'Matériaux', pt: 'Materiais', de: 'Materialien', ar: 'المواد', zh: '材料与构造' }),
    },
    {
      id: 'context',
      num: '03',
      icon: <User size={14} />,
      label: L(lang, { es: 'Autor', en: 'Author', fr: 'Auteur', pt: 'Autor', de: 'Autor', ar: 'المعماري', zh: '建筑师' }),
    },
    {
      id: 'location',
      num: '04',
      icon: <Compass size={14} />,
      label: L(lang, { es: 'Emplazamiento', en: 'Site & SRC', fr: 'Site & SRC', pt: 'Local & SRC', de: 'Lage & SRC', ar: 'الموقع', zh: '区位与坐标' }),
    },
  ];

  return (
    <main
      className={`hq-record-hud ${dark ? 'is-dark' : 'is-light'}`}
      data-harq-record={work.id}
      data-era={work.eraId}
      data-drawer-open={activeTab !== 'none'}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      aria-label={ui('record')}
    >
      {/* 1. FULL-BLEED ADAPTIVE ARCHITECTURAL PHOTOGRAPH (ZERO DISTORTION / ZERO PIXEL ZOOM) */}
      <div className="wrh-canvas">
        <WorkStage work={work} settings={settings} reduced={reduced} planTrigger={planTrigger} />
      </div>

      {/* 2. TOP-LEFT FLOATING MONUMENTAL TITLE HUD (MINIMAL GAME-LIKE OVERLAY) */}
      <header className="wrh-title-hud">
        <div className="wrh-title-glass">
          <EraMotif eraId={work.eraId} className="wrh-motif" />
          <div className="wrh-kicker">
            <span dir="ltr">#{work.numberCode}</span>
            <i />
            <span>{era && t(era.name, lang)}</span>
            {study && (
              <>
                <i />
                <span className="wrh-kind-tag">{ui(study.kind)}</span>
              </>
            )}
          </div>
          <h1 className="hq-display">{t(work.title, lang)}</h1>
          <div className="wrh-meta-row">
            <span>
              <MapPin size={12} /> {location}
            </span>
            <span>
              <Calendar size={12} /> {t(work.dateLabel, lang)}
            </span>
            <span>{t(work.architect, lang)}</span>
          </div>
        </div>
      </header>

      {/* 3. RIGHT-EDGE TRANSLUCENT FROSTED PET PALETTE DRAWER (HIDDEN ON ENTRY!) */}
      <aside
        className={`wrh-pet-drawer ${activeTab !== 'none' ? 'is-open' : ''}`}
        aria-hidden={activeTab === 'none'}
        data-record-panel={activeTab}
      >
        <div className="wrh-pet-head">
          <div className="wrh-pet-head-title">
            <span>
              {activeTab === 'history' && `01 · ${L(lang, { es: 'Historia y Análisis Espacial', en: 'History & Spatial Analysis', fr: 'Histoire et Analyse', pt: 'História e Análise', de: 'Geschichte & Analyse', ar: 'التاريخ والتحليل', zh: '历史与空间分析' })}`}
              {activeTab === 'materials' && `02 · ${L(lang, { es: 'Materiales y Construcción', en: 'Materials & Construction', fr: 'Matériaux et Construction', pt: 'Materiais e Construção', de: 'Material & Bauweise', ar: 'المواد والإنشاء', zh: '材料与构造体系' })}`}
              {activeTab === 'context' && `03 · ${L(lang, { es: 'Autor, Época y Contexto', en: 'Architect, Era & Context', fr: 'Auteur, Époque et Contexte', pt: 'Autor, Época e Contexto', de: 'Autor, Epoche & Kontext', ar: 'المعماري والعصر', zh: '建筑师与时代背景' })}`}
              {activeTab === 'location' && `04 · ${L(lang, { es: 'Emplazamiento, SRC y Planos', en: 'Site, SRC & Plans', fr: 'Site, SRC et Plans', pt: 'Local, SRC e Plantas', de: 'Lage, SRC & Pläne', ar: 'الموقع والإحداثيات', zh: '场地坐标与图纸' })}`}
            </span>
          </div>
          <button
            type="button"
            className="wrh-pet-close"
            onClick={() => setActiveTab('none')}
            aria-label={t(UI_TEXT.closeLabel, lang)}
          >
            <X size={16} />
          </button>
        </div>

        <div className="wrh-pet-body">
          {/* 01 · HISTORIA */}
          {activeTab === 'history' && (
            <div className="wrh-section">
              <p className="wrh-lead">{t(work.summary, lang)}</p>
              {disputed && <p className="wrh-note">{ui('attribution')}</p>}
              {VANISHED_WONDER_IDS.has(work.id) && <p className="wrh-note">{ui('reconstruction')}</p>}

              {work.highlights.length > 0 && (
                <div className="wrh-block">
                  <h3>{es ? 'Claves arquitectónicas' : 'Architectural highlights'}</h3>
                  <ul className="wrh-bullets">
                    {work.highlights.map((pt, idx) => (
                      <li key={idx}>{t(pt, lang)}</li>
                    ))}
                  </ul>
                </div>
              )}

              {study?.reading && (
                <div className="wrh-block wrh-callout">
                  <h3>{ui('study')}</h3>
                  <p>{t(study.reading, lang)}</p>
                  {study.alternateDate && (
                    <small>
                      {ui('alternateDate')} · {t(study.alternateDate, lang)}
                    </small>
                  )}
                </div>
              )}

              <DistinctionPanel work={work} lang={lang} dark={dark} />
            </div>
          )}

          {/* 02 · MATERIALES Y CONSTRUCCIÓN */}
          {activeTab === 'materials' && (
            <div className="wrh-section" data-record-tectonics>
              <div className="wrh-block">
                <h3>{es ? 'Muestras materiales' : 'Material swatches'}</h3>
                <div className="wrh-swatches">
                  {swatches.map((sw) => (
                    <div key={sw.id} className="wrh-swatch">
                      <span className="wrh-swatch-chip" style={{ background: sw.gradient }} />
                      <span>{sw.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="wrh-spec-grid">
                <div className="wrh-spec wrh-wide">
                  <span>{es ? 'Especificación de materiales' : 'Material specification'}</span>
                  <p>{materialsText}</p>
                </div>
                <div className="wrh-spec">
                  <span>{ui('type')}</span>
                  <p>{t(work.typology, lang)}</p>
                </div>
                {era && (
                  <div className="wrh-spec">
                    <span>{es ? 'Sistema constructivo' : 'Structural system'}</span>
                    <p>{t(era.structuralKey, lang)}</p>
                  </div>
                )}
                {work.dimensions.es && (
                  <div className="wrh-spec wrh-wide">
                    <span>
                      <Ruler size={12} /> {ui('size')}
                    </span>
                    <p>{t(work.dimensions, lang)}</p>
                  </div>
                )}
                {(() => {
                  const ch = getChingEnrichmentForWork(work);
                  return (
                    <>
                      <div className="wrh-spec wrh-wide" style={{ borderColor: 'rgba(34,211,238,0.28)' }}>
                        <span style={{ color: '#22d3ee' }}>
                          {es ? `Síntesis Universal Ching · Corte ${ch.cutLabel}` : `Ching Universal Synthesis · Cut ${ch.cutLabel}`}
                        </span>
                        <p>{ch.structuralSystem}</p>
                      </div>
                      <div className="wrh-spec">
                        <span>{es ? 'Huella / Tipología' : 'Footprint / Typology'}</span>
                        <p>{ch.footprintTypology}</p>
                      </div>
                      <div className="wrh-spec">
                        <span>{es ? 'Estrategia climática' : 'Climate strategy'}</span>
                        <p>{ch.climateStrategy}</p>
                      </div>
                      <div className="wrh-spec wrh-wide">
                        <span>{es ? 'Regla / Proporción (Base IA)' : 'Proportion / Design rule'}</span>
                        <p>{ch.proportionRule}</p>
                        {onOpenChingPlate && (
                          <button
                            type="button"
                            onClick={() => onOpenChingPlate(ch.plateId)}
                            style={{
                              marginTop: 8,
                              padding: '7px 12px',
                              border: '1px solid #22d3ee',
                              background: 'rgba(34,211,238,0.16)',
                              color: '#e0f6ff',
                              font: '700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace',
                              letterSpacing: '0.08em',
                              textTransform: 'uppercase',
                              cursor: 'pointer',
                            }}
                          >
                            {es ? 'Ver lámina técnica (Rayos-X / Empujes) →' : 'Open technical X-Ray plate →'}
                          </button>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {/* 03 · AUTOR Y ÉPOCA */}
          {activeTab === 'context' && (
            <div className="wrh-section">
              <div className="wrh-spec-grid">
                <div className="wrh-spec wrh-wide">
                  <span>{ui('reading')}</span>
                  <p className="wrh-strong">{t(work.architect, lang)}</p>
                  {author && (
                    <button type="button" className="wrh-pill-btn" data-record-author onClick={() => onAuthor(author.id)}>
                      <BookOpen size={13} />
                      <span>
                        {t(UI_TEXT.navCodex, lang)} · {lang === 'en' && author.nameEn ? author.nameEn : author.name}
                      </span>
                      <ArrowUpRight size={13} />
                    </button>
                  )}
                </div>
                {era && (
                  <div className="wrh-spec wrh-wide">
                    <span>{es ? 'Época y cronología' : 'Era & chronology'}</span>
                    <p>
                      {t(era.name, lang)} · {t(era.period, lang)}
                    </p>
                  </div>
                )}
                <div className="wrh-spec wrh-wide">
                  <span>{es ? 'Bloque temático' : 'Topic'}</span>
                  <p>{t(work.syllabusTopic, lang)}</p>
                </div>
              </div>
            </div>
          )}

          {/* 04 · EMPLAZAMIENTO, SRC Y PLANOS */}
          {activeTab === 'location' && (
            <div className="wrh-section">
              <div className="wrh-spec-grid">
                <div className="wrh-spec wrh-wide">
                  <span>{ui('place')}</span>
                  <p>{t(work.location, lang)}</p>
                </div>
                {work.lat !== null && (
                  <div className="wrh-spec wrh-wide">
                    <span>{ui('coordinates')} · WGS 84</span>
                    <p className="wrh-mono" dir="ltr">
                      {geographicLabel(work)}
                    </p>
                  </div>
                )}
              </div>

              <div className="wrh-action-wrap">
                {hasPlan && (
                  <button
                    type="button"
                    className="wrh-pill-btn"
                    onClick={() => {
                      setPlanTrigger((n) => n + 1);
                      setActiveTab('none');
                    }}
                  >
                    <DraftingCompass size={14} />
                    <span>{es ? 'Abrir plano CAD en pantalla' : 'View CAD plan on canvas'}</span>
                  </button>
                )}
                {work.lat !== null && (
                  <>
                    <button type="button" className="wrh-pill-btn" onClick={() => onGlobe('atlas')} data-record-map>
                      <Globe2 size={14} />
                      <span>{ui('map')}</span>
                      <ArrowUpRight size={13} />
                    </button>
                    <button type="button" className="wrh-pill-btn" onClick={() => onGlobe('reference')} data-record-reference>
                      <Crosshair size={14} />
                      <span>{ui('coordinates')} · SRC</span>
                    </button>
                    {site && (
                      <button type="button" className="wrh-pill-btn" onClick={onCity} data-record-city>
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
          )}
        </div>
      </aside>

      {/* 4. BOTTOM-CENTER FLOATING TRANSLUCENT PET PALETTE DOCK (GAME-LIKE HUD) */}
      <nav className="wrh-dock" aria-label={ui('record')}>
        <div className="wrh-dock-group">
          {tabMeta.map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-pet-tab={tab.id}
              aria-pressed={activeTab === tab.id}
              onClick={() => toggleTab(tab.id)}
            >
              <span className="wrh-dock-num">{tab.num}</span>
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <span className="wrh-dock-sep" aria-hidden />

        <div className="wrh-dock-actions">
          {work.hasInteractive3D ? (
            <button
              type="button"
              className="wrh-dock-3d is-ready"
              data-record-studio
              onClick={() => onStudio(work.id)}
            >
              <Box size={14} />
              <span>{work.id === 'coloso-rodas' ? (es ? 'Recorrer Rodas 3D' : 'Tour Rhodes in 3D') : work.hasFull3DStudio ? '3D 360°' : '3D'}</span>
            </button>
          ) : (
            <button
              type="button"
              className="wrh-dock-3d is-soon"
              disabled
              aria-disabled="true"
              title={es ? 'Modelo 3D y capas en preparación' : '3D model & layers coming soon'}
            >
              <Layers size={14} />
              <span>{es ? '3D · Próx.' : '3D · Soon'}</span>
            </button>
          )}

          <button
            type="button"
            className="wrh-dock-util"
            onClick={() => setCompareOpen(true)}
            title={es ? 'Comparar a escala' : 'Compare scale'}
          >
            <Columns size={14} />
            <span>{es ? 'Comparar' : 'Compare'}</span>
          </button>

          {work.lat !== null && (
            <button
              type="button"
              className="wrh-dock-util"
              onClick={() => onGlobe('atlas')}
              title={ui('map')}
            >
              <Globe2 size={14} />
              <span>{es ? 'Globo' : 'Globe'}</span>
            </button>
          )}
        </div>
      </nav>

      {/* Full-Screen HARQ · COMPARADOR launched directly from any work */}
      <ComparatorOverlay
        open={compareOpen}
        initialIds={[work.id, work.id === 'panteon' ? 'partenon' : 'panteon']}
        lang={lang}
        onClose={() => setCompareOpen(false)}
        onOpenWork3D={onStudio}
      />
    </main>
  );
}

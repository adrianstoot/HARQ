import { extraSites } from '@/data/visits';
import { AtlasAccess, atlasLink } from '@/components/ui/AtlasAccess';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Columns,
  Compass,
  Crosshair,
  DraftingCompass,
  FileDown,
  Globe2,
  Hammer,
  Layers,
  MapPin,
  Ruler,
  Share2,
  Sparkles,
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
import { RestorationMission } from '@/components/ui/RestorationMission';
import { recordText } from '@/components/ui/recordText';
import { EraMotif, extractMaterialSwatches } from '@/components/ui/EraMotif';
import { getChingEnrichmentForWork } from '@/data/chingWorkEnrichment';
import { getV7LibrosForWork, V7_LIBROS_ASPECTO_LABELS } from '@/data/v7LibrosEnrichment';
import { VALENCIA_CAPA_LABELS } from '@/data/v4Enrichment';
import { harteForBuilding } from '@/data/harteCatalog';
import { RESTAURACION_POR_OBRA } from '@/data/restorationData';
import { computeWorkLenses } from '@/data/civilizationsLenses';
import { useHarqSpringEntrance } from '@/hooks/useHarqSpring';
import {
  addStudyNote,
  buildClassRouteUrl,
  exportNotesPack,
  importNotesPackJson,
  loadStudyNotes,
  removeStudyNote,
  type StudyNote,
} from '@/utils/studyNotes';
import '@/styles/eraThemes.css';
import './workRecord.css';
import './workRecordOrganic.css';

interface WorkRecordProps {
  work: ArchiveWork;
  settings: AppSettings;
  reduced: boolean;
  onStudio: (id: string) => void;
  onAuthor: (id: string) => void;
  onCity: () => void;
  onGlobe: (mode: 'atlas' | 'reference') => void;
  onOpenChingPlate?: (plateId: string) => void;
  onOpenHarte?: () => void;
}

type PetTab = 'none' | 'history' | 'materials' | 'context' | 'location' | 'lenses';

export function WorkRecord({ work, settings, reduced, onStudio, onAuthor, onCity, onGlobe, onOpenChingPlate, onOpenHarte }: WorkRecordProps) {
  const { lang, theme } = settings;
  const dark = theme === 'dark';
  const es = lang === 'es';
  const ui = recordText(lang);
  const atlas = atlasLink(work.id);
  const hasVisit = extraSites.some(site => site.work === work.id) || ['todai-ji','faro-alejandria','ciudad-prohibida'].includes(work.id);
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
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [planTrigger, setPlanTrigger] = useState(0);
  const [compareOpen, setCompareOpen] = useState(false);
  const [restorationOpen, setRestorationOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [notesList, setNotesList] = useState<StudyNote[]>(() => loadStudyNotes().filter((n) => n.workId === work.id));
  const [routeCopied, setRouteCopied] = useState(false);
  useEffect(() => {
    setNotesList(loadStudyNotes().filter((n) => n.workId === work.id));
  }, [work.id]);
  const titleCardRef = useRef<HTMLDivElement>(null);
  useHarqSpringEntrance(titleCardRef, [work.id], { y: 12, scale: 0.97, delay: 20, stiffness: 290, damping: 26 });
  const linkedHarte = harteForBuilding(work.id);
  const v7Libros = getV7LibrosForWork(work.id);
  const restorationLayer = RESTAURACION_POR_OBRA[work.id];
  const isRuinOrRestored =
    work.conservationState === 'ruin' ||
    work.conservationState === 'reconstructed' ||
    work.conservationState === 'lost' ||
    Boolean(restorationLayer) ||
    Boolean(work.restauracion?.length) ||
    VANISHED_WONDER_IDS.has(work.id);
  const isHypothetical = VANISHED_WONDER_IDS.has(work.id) || work.conservationState === 'lost';

  useEffect(() => {
    setActiveTab('none');
    setSummaryOpen(false);
  }, [work.id]);

  useEffect(() => {
    if (activeTab === 'none') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setActiveTab('none');
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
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
    {
      id: 'lenses',
      num: '05',
      icon: <Sparkles size={14} />,
      label: L(lang, { es: 'Lentes', en: 'Lenses', fr: 'Lentilles', pt: 'Lentes', de: 'Linsen', ar: 'عدسات', zh: '视角' }),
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

      {/* 2. TOP-LEFT FLOATING MONUMENTAL TITLE HUD (LAYER 0: HEADLINE + 3 FACTS + EXPAND) */}
      <header className="wrh-title-hud">
        <div
          ref={titleCardRef}
          className="wrh-title-glass harq-holo-card"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty('--hx', `${e.clientX - r.left}px`);
            e.currentTarget.style.setProperty('--hy', `${e.clientY - r.top}px`);
          }}
        >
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
            {isHypothetical && (
              <>
                <i />
                <span className="wrh-kind-tag" style={{ borderStyle: 'dashed', color: '#f3dfb0' }}>
                  <Sparkles size={10} style={{ display: 'inline', marginRight: 3 }} />
                  {es ? 'Hipotética' : 'Hypothetical'}
                </span>
              </>
            )}
          </div>
          <h1 className="hq-display">{t(work.title, lang)}</h1>
          <div className="wrh-meta-row">
            <span>
              <MapPin size={12} /> {location}
            </span>
            {work.designYears || work.builtYears ? (
              <>
                {work.designYears && (
                  <span data-record-separated-dates>
                    <Calendar size={12} /> {es ? 'Diseño:' : 'Design:'} {t(work.designYears, lang)}
                  </span>
                )}
                {work.builtYears && (
                  <span>
                    {es ? 'Construcción:' : 'Built:'} {t(work.builtYears, lang)}
                  </span>
                )}
              </>
            ) : (
              <span>
                <Calendar size={12} /> {t(work.dateLabel, lang)}
              </span>
            )}
            <span>{t(work.typology, lang).split('·')[0].split('/')[0].trim()}</span>
            {work.habsSurveyCode && (
              <span
                data-record-habs
                style={{
                  border: '1px solid rgba(201,162,39,0.55)',
                  background: 'rgba(201,162,39,0.14)',
                  color: '#f2dfb0',
                  padding: '1px 8px',
                  borderRadius: 9999,
                  fontSize: 10.5,
                }}
              >
                {work.habsSurveyCode}{work.habsPlateCount ? ` · ${work.habsPlateCount} ${es ? 'lám. HABS' : 'HABS pl.'}` : ''}
              </span>
            )}
          </div>
          <p className={`wrh-summary-preview${summaryOpen ? ' is-expanded' : ''}`}>
            {t(work.summary, lang)}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
            <button
              type="button"
              onClick={() => setSummaryOpen((v) => !v)}
              data-record-expand-layer
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 10px',
                borderRadius: 9999,
                border: '1px solid rgba(228,197,135,0.45)',
                background: 'rgba(228,197,135,0.12)',
                color: '#f5e2b5',
                fontSize: 10.5,
                cursor: 'pointer',
              }}
            >
              <span>{summaryOpen ? (es ? 'Ocultar resumen' : 'Hide summary') : (es ? 'Desplegar resumen' : 'Expand summary')}</span>
              {summaryOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>

            {isRuinOrRestored && (
              <button
                type="button"
                data-entry-restoration-mission
                onClick={() => setRestorationOpen(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 12px',
                  borderRadius: 9999,
                  border: '1px solid rgba(228,197,135,0.85)',
                  background: 'rgba(228,197,135,0.22)',
                  color: '#fff4d6',
                  fontSize: 10.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Sparkles size={11} />
                <span>{es ? 'Misión Restauración · Antes / Después' : 'Restoration Mission · Before / After'}</span>
              </button>
            )}

            {(work.id === 'ronchamp' || work.id === 'presa-hoover') && (
              <button
                type="button"
                data-ronchamp-open-3d={work.id === 'ronchamp' ? '' : undefined}
                data-presa-open-3d={work.id === 'presa-hoover' ? '' : undefined}
                onClick={() => onStudio(work.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '5px 14px',
                  borderRadius: 9999,
                  border: '1px solid rgba(242,208,136,0.92)',
                  background: 'linear-gradient(135deg, rgba(228,197,135,0.34), rgba(164,126,62,0.24))',
                  color: '#fff6de',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 0 20px rgba(228,197,135,0.26)',
                }}
              >
                <Box size={12} />
                <span>{es ? 'Visita 3D en primera persona' : 'First-person 3D visit'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Top-right Share Pill (copies real hash URL) */}
      <div className="wrh-top-share">
        <button
          type="button"
          className="wrh-share-pill"
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href).catch(() => {});
            setCopiedShare(true);
            window.setTimeout(() => setCopiedShare(false), 1800);
          }}
        >
          {copiedShare ? <Check size={14} /> : <Share2 size={14} />}
          <span>{copiedShare ? (es ? 'Copiado' : 'Copied') : (es ? 'Compartir' : 'Share')}</span>
        </button>
      </div>

      {/* 3. RIGHT-EDGE TRANSLUCENT FROSTED PET PALETTE DRAWER (HIDDEN ON ENTRY!) */}
      <aside
        className={`wrh-pet-drawer harq-holo-card ${activeTab !== 'none' ? 'is-open' : ''}`}
        aria-hidden={activeTab === 'none'}
        data-record-panel={activeTab}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--hx', `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty('--hy', `${e.clientY - r.top}px`);
        }}
      >
        <div className="wrh-pet-head">
          <div className="wrh-pet-head-title">
            <span>
              {activeTab === 'history' && `01 · ${L(lang, { es: 'Historia y Análisis Espacial', en: 'History & Spatial Analysis', fr: 'Histoire et Analyse', pt: 'História e Análise', de: 'Geschichte & Analyse', ar: 'التاريخ والتحليل', zh: '历史与空间分析' })}`}
              {activeTab === 'materials' && `02 · ${L(lang, { es: 'Materiales y Construcción', en: 'Materials & Construction', fr: 'Matériaux et Construction', pt: 'Materiais e Construção', de: 'Material & Bauweise', ar: 'المواد والإنشاء', zh: '材料与构造体系' })}`}
              {activeTab === 'context' && `03 · ${L(lang, { es: 'Autor, Época y Contexto', en: 'Architect, Era & Context', fr: 'Auteur, Époque et Contexte', pt: 'Autor, Época e Contexto', de: 'Autor, Epoche & Kontext', ar: 'المعماري والعصر', zh: '建筑师与时代背景' })}`}
              {activeTab === 'location' && `04 · ${L(lang, { es: 'Emplazamiento, SRC y Planos', en: 'Site, SRC & Plans', fr: 'Site, SRC et Plans', pt: 'Local, SRC e Plantas', de: 'Lage, SRC & Pläne', ar: 'الموقع والإحداثيات', zh: '场地坐标与图纸' })}`}
              {activeTab === 'lenses' && `05 · ${L(lang, { es: 'Lentes científicas', en: 'Scientific Lenses', fr: 'Lentilles scientifiques', pt: 'Lentes científicas', de: 'Wissenschaftliche Linsen', ar: 'عدسات علمية', zh: '科学视角' })}`}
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

              {work.valenciaCapa && (
                <div className="wrh-block" data-record-valencia-capa={work.valenciaCapa}>
                  <h3>{es ? 'Capa histórica de Valencia' : 'Valencia historical layer'}</h3>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '3px 10px',
                      borderRadius: 9999,
                      border: `1px solid ${VALENCIA_CAPA_LABELS[work.valenciaCapa].color}`,
                      color: VALENCIA_CAPA_LABELS[work.valenciaCapa].color,
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  >
                    {es ? VALENCIA_CAPA_LABELS[work.valenciaCapa].es : VALENCIA_CAPA_LABELS[work.valenciaCapa].en}
                  </span>
                </div>
              )}

              {work.estadoConservacionDetalle && (
                <div className="wrh-block" data-record-estado>
                  <h3>{es ? 'Estado y conservación' : 'Status & conservation'}</h3>
                  <p className="wrh-note">{work.estadoConservacionDetalle}</p>
                </div>
              )}

              {work.inscripcion && (
                <div className="wrh-block" data-record-inscripcion>
                  <h3>{es ? 'Inscripción verificada' : 'Verified inscription'}</h3>
                  {work.inscripcion.texto && <p className="wrh-mono">{work.inscripcion.texto}</p>}
                  <p className="wrh-note">{work.inscripcion.nota}</p>
                </div>
              )}

              {work.restauracion && work.restauracion.length > 0 && (
                <div className="wrh-block" data-record-restauracion>
                  <h3>{es ? 'Restauración y patologías' : 'Restoration & pathology'}</h3>
                  <ul className="wrh-bullets">
                    {work.restauracion.map((r, i) => (
                      <li key={i}>
                        {r.cita}
                        {r.url && (
                          <span style={{ color: '#e4c587', opacity: 0.8 }}>
                            {' '}· {es ? 'Fuente documentada en registro' : 'Documented source in registry'}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {restorationLayer && (
                <div className="wrh-block" data-record-vida-posterior>
                  <h3>{es ? 'Vida posterior · Restauración documentada' : 'Afterlife · Documented restoration'}</h3>
                  <ul className="wrh-bullets">
                    {restorationLayer.intervenciones.map((it, i) => (
                      <li key={i}>
                        <strong>{it.fechas} · {it.autor}</strong> ({it.accion} · {it.corriente}): {it.descripcion}{' '}
                        {it.fuentes[0] && (
                          <span style={{ color: '#e4c587', opacity: 0.8 }}>
                            · {es ? 'Fuente documentada' : 'Documented source'}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="wrh-block">
                <button
                  type="button"
                  data-open-restoration-mission
                  onClick={() => setRestorationOpen(true)}
                  className="wrh-pill-btn"
                  style={{ width: '100%', justifyContent: 'center', borderColor: 'rgba(228,197,135,0.6)', color: '#f6e2b4' }}
                >
                  <Sparkles size={13} />
                  <span>{es ? 'Comparar corrientes · Misión Ruinas (7 s)' : 'Compare currents · Ruins Mission (7 s)'}</span>
                </button>
              </div>

              {linkedHarte.length > 0 && (
                <div className="wrh-block" data-record-harte-links>
                  <h3>{es ? `Obras de HARTE vinculadas (${linkedHarte.length})` : `Linked HARTE artworks (${linkedHarte.length})`}</h3>
                  <ul className="wrh-bullets">
                    {linkedHarte.map((h) => (
                      <li key={h.id}>
                        <button
                          type="button"
                          onClick={() => onOpenHarte?.()}
                          style={{ background: 'transparent', border: 0, padding: 0, color: '#e4c587', textDecoration: 'underline', cursor: 'pointer', font: 'inherit' }}
                        >
                          {es ? h.nombreEs : h.nombreEn} ({h.tipo}) →
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {work.discrepancias && work.discrepancias.length > 0 && (
                <div className="wrh-block" data-record-discrepancias>
                  <h3>{es ? 'Discrepancias en fuentes (no ocultadas)' : 'Source discrepancies'}</h3>
                  <ul className="wrh-bullets">
                    {work.discrepancias.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
              )}

              {v7Libros && (
                <div className="wrh-block" data-v7-libros-section>
                  <h3>
                    {es
                      ? `Bibliografía de estudio verificada (${v7Libros.libros.length} ${v7Libros.libros.length === 1 ? 'libro' : 'libros'})`
                      : `Verified study bibliography (${v7Libros.libros.length} ${v7Libros.libros.length === 1 ? 'book' : 'books'})`}
                  </h3>
                  <p className="wrh-note" style={{ marginBottom: 8 }}>
                    {es
                      ? 'Referencias libro + página y síntesis en palabras propias. Figuras indicadas únicamente como localización para futuro redibujo en grafismo HARQ.'
                      : 'Book + page citations and own-words synthesis. Located figures serve solely as references for future HARQ drafting.'}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {v7Libros.libros.map((lib, i) => (
                      <div
                        key={i}
                        style={{
                          border: '1px solid rgba(255,255,255,0.12)',
                          borderLeft: '3px solid rgba(228,197,135,0.7)',
                          padding: '6px 8px',
                          fontSize: 11,
                          background: 'rgba(255,255,255,0.03)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                          <strong>{lib.titulo}</strong>
                          <span style={{ color: '#e4c587', fontWeight: 600, fontSize: 10 }}>{lib.rol}</span>
                        </div>
                        <div className="wrh-mono" style={{ opacity: 0.78, marginTop: 2, fontSize: 10.5 }}>
                          {lib.paginas}
                          {lib.mencionesVerificadas
                            ? ` · ${lib.mencionesVerificadas} ${es ? 'págs. verificadas' : 'verified pp.'}`
                            : ''}
                        </div>
                      </div>
                    ))}
                  </div>

                  {v7Libros.discrepancias && v7Libros.discrepancias.length > 0 && (
                    <div
                      data-v7-libros-discrepancias
                      style={{
                        marginTop: 8,
                        borderLeft: '2px solid #fbbf24',
                        paddingLeft: 8,
                        fontSize: 11,
                      }}
                    >
                      <div style={{ color: '#fbbf24', fontWeight: 600, fontSize: 10.5, marginBottom: 3 }}>
                        {es ? 'Discrepancias verificadas entre fuentes (sin promediar)' : 'Verified source discrepancies (unaveraged)'}
                      </div>
                      <ul className="wrh-bullets" style={{ margin: 0 }}>
                        {v7Libros.discrepancias.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {v7Libros.elementos.length > 0 && (
                    <details style={{ marginTop: 8 }}>
                      <summary
                        style={{
                          cursor: 'pointer',
                          color: '#e4c587',
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        {es
                          ? `Síntesis arquitectónica en palabras propias (${v7Libros.elementos.length})`
                          : `Own-words architectural synthesis (${v7Libros.elementos.length})`}
                      </summary>
                      <ul className="wrh-bullets" style={{ marginTop: 6, fontSize: 11 }}>
                        {v7Libros.elementos.map((el, i) => (
                          <li key={i}>
                            <strong style={{ color: '#f3dfb0' }}>
                              {es ? V7_LIBROS_ASPECTO_LABELS[el.aspecto].es : V7_LIBROS_ASPECTO_LABELS[el.aspecto].en}
                            </strong>{' '}
                            <span style={{ opacity: 0.72 }}>({el.fuente})</span>: {el.texto}
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}

                  {v7Libros.figuras.length > 0 && (
                    <details style={{ marginTop: 6 }}>
                      <summary
                        style={{
                          cursor: 'pointer',
                          color: '#e4c587',
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        {es
                          ? `Figuras localizadas para redibujo HARQ (${v7Libros.figuras.length})`
                          : `Located figures for HARQ redraw (${v7Libros.figuras.length})`}
                      </summary>
                      <ul className="wrh-bullets" style={{ marginTop: 6, fontSize: 10.5, opacity: 0.88 }}>
                        {v7Libros.figuras.map((fig, i) => (
                          <li key={i}>
                            <strong>{fig.tipo}</strong> · {fig.fuente}{' '}
                            <span className="wrh-mono" style={{ opacity: 0.8 }}>({fig.paginas})</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </div>
              )}

              {work.sources.length > 0 && (
                <div className="wrh-block" data-record-sources>
                  <h3>{es ? `Fuentes documentales (${work.sources.length})` : `Documentary sources (${work.sources.length})`}</h3>
                  <ul className="wrh-bullets" style={{ fontSize: 11, opacity: 0.85 }}>
                    {work.sources.map((src, i) => (
                      <li key={i} style={{ wordBreak: 'break-word' }}>{src}</li>
                    ))}
                  </ul>
                </div>
              )}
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
                      <div className="wrh-spec wrh-wide" style={{ borderColor: 'rgba(228,197,135,0.34)' }}>
                        <span style={{ color: '#e4c587' }}>
                          {es ? `Síntesis constructiva · Corte ${ch.cutLabel}` : `Structural synthesis · Cut ${ch.cutLabel}`}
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
                        <span>{es ? 'Regla / Proporción' : 'Proportion / Design rule'}</span>
                        <p>{ch.proportionRule}</p>
                        {onOpenChingPlate && (
                          <button
                            type="button"
                            onClick={() => onOpenChingPlate(ch.plateId)}
                            style={{
                              marginTop: 8,
                              padding: '7px 12px',
                              border: '1px solid rgba(228,197,135,0.6)',
                              background: 'rgba(228,197,135,0.14)',
                              color: '#f5e4bc',
                              font: '700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace',
                              letterSpacing: '0.08em',
                              textTransform: 'uppercase',
                              cursor: 'pointer',
                            }}
                          >
                            {es ? 'Ver lámina técnica (Rayos-X / Empujes) →' : 'Open technical plate →'}
                          </button>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>

              {work.modelo3d && work.modelo3d.length > 0 && (
                <div className="wrh-block" data-record-modelo3d style={{ marginTop: 12 }}>
                  <h3>
                    {es
                      ? `Registro de modelos 3D y licencias (${work.modelo3d.length})`
                      : `3D model & license registry (${work.modelo3d.length})`}
                  </h3>
                  <p className="wrh-note" style={{ marginBottom: 8 }}>
                    {es
                      ? 'Auditoría interna de licencias. Enlaces externos tipo Sketchfab retirados: solo activos descargados legalmente y alojados en HARQ.'
                      : 'Internal license audit. External 3D marketplace links removed: only legally downloaded assets hosted inside HARQ.'}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {work.modelo3d.map((m, i) => {
                      const color =
                        m.decision === 'usar'
                          ? '#34d399'
                          : m.decision === 'usar_con_cautela'
                            ? '#fbbf24'
                            : '#f87171';
                      const label =
                        m.decision === 'usar'
                          ? (es ? 'VERDE · LICENCIA APTA' : 'GREEN · LICENSE OK')
                          : m.decision === 'usar_con_cautela'
                            ? (es ? 'ÁMBAR · CAUTELA' : 'AMBER · CAUTION')
                            : (es ? 'ROJO · NO ALOJAR' : 'RED · DO NOT HOST');
                      return (
                        <div
                          key={i}
                          style={{
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderLeft: `3px solid ${color}`,
                            padding: '6px 8px',
                            fontSize: 11,
                            background: 'rgba(255,255,255,0.03)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                            <strong>{m.titulo}</strong>
                            <span style={{ color, fontWeight: 700, fontSize: 10 }}>{label}</span>
                          </div>
                          <div style={{ opacity: 0.78, marginTop: 2 }}>
                            {m.fuente}
                            {m.autor ? ` · ${m.autor}` : ''}
                            {m.licencia ? ` · ${m.licencia}` : ''}
                          </div>
                          {m.calidad && <div style={{ opacity: 0.68, marginTop: 2 }}>{m.calidad}</div>}
                          {m.nota && <div style={{ opacity: 0.68, marginTop: 2 }}>{m.nota}</div>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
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
              </div>

              {work.planSourceNote && (
                <div className="wrh-block" data-record-plan-provenance style={{ marginTop: 10 }}>
                  <h3>{es ? 'Grafismo de plano y procedencia' : 'Plan drafting style & provenance'}</h3>
                  <p className="wrh-note">{t(work.planSourceNote, lang)}</p>
                  {work.habsSurveyCode && (
                    <p className="wrh-mono" style={{ fontSize: 10.5, color: '#e4c587', marginTop: 4 }}>
                      {work.habsSurveyCode}{work.habsPlateCount ? ` · ${work.habsPlateCount} ${es ? 'láminas medidas' : 'measured plates'}` : ''}
                    </p>
                  )}
                </div>
              )}

              {work.creditosImagen && work.creditosImagen.length > 0 && (
                <div className="wrh-block" data-record-image-credits style={{ marginTop: 12 }}>
                  <h3>
                    {es
                      ? `Créditos y licencias de imagen (${work.creditosImagen.length})`
                      : `Image credits & licenses (${work.creditosImagen.length})`}
                  </h3>
                  <ul className="wrh-bullets" style={{ fontSize: 10.5, opacity: 0.85 }}>
                    {work.creditosImagen.map((c, i) => (
                      <li key={i}>
                        <strong>{c.archivo}</strong> — {c.autor} · {c.licencia}
                        {c.anchoOriginal && c.altoOriginal ? ` · ${c.anchoOriginal}×${c.altoOriginal}px` : ''}
                        {c.fuente ? (
                          <span style={{ color: '#e4c587', opacity: 0.85 }}>
                            {' '}· {c.tituloCommons ? c.tituloCommons.replace(/^File:/i, '') : 'Wikimedia Commons'}
                          </span>
                        ) : (
                          <span style={{ opacity: 0.65 }}> ({es ? 'Archivo local verificado' : 'Verified local archive'})</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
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
                    <span>{es ? 'Abrir plano HARQ basalto-dorado' : 'View HARQ basalt-gold plan'}</span>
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

              {work.planSourceNote && (
                <div className="wrh-block" data-record-plan-provenance style={{ marginTop: 10 }}>
                  <h3>{es ? 'Grafismo de plano y procedencia' : 'Plan drafting style & provenance'}</h3>
                  <p className="wrh-note">{t(work.planSourceNote, lang)}</p>
                  {work.habsSurveyCode && (
                    <p className="wrh-mono" style={{ fontSize: 10.5, color: '#e4c587', marginTop: 4 }}>
                      {work.habsSurveyCode}{work.habsPlateCount ? ` · ${work.habsPlateCount} ${es ? 'láminas medidas' : 'measured plates'}` : ''}
                    </p>
                  )}
                </div>
              )}

              {work.creditosImagen && work.creditosImagen.length > 0 && (
                <div className="wrh-block" data-record-image-credits style={{ marginTop: 12 }}>
                  <h3>
                    {es
                      ? `Créditos y licencias de imagen (${work.creditosImagen.length})`
                      : `Image credits & licenses (${work.creditosImagen.length})`}
                  </h3>
                  <ul className="wrh-bullets" style={{ fontSize: 10.5, opacity: 0.85 }}>
                    {work.creditosImagen.map((c, i) => (
                      <li key={i}>
                        <strong>{c.archivo}</strong> — {c.autor} · {c.licencia}
                        {c.anchoOriginal && c.altoOriginal ? ` · ${c.anchoOriginal}×${c.altoOriginal}px` : ''}
                        {c.fuente ? (
                          <span style={{ color: '#e4c587', opacity: 0.85 }}>
                            {' '}· {c.tituloCommons ? c.tituloCommons.replace(/^File:/i, '') : 'Wikimedia Commons'}
                          </span>
                        ) : (
                          <span style={{ opacity: 0.65 }}> ({es ? 'Archivo local verificado' : 'Verified local archive'})</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === 'lenses' && (
            <div className="wrh-block space-y-3" data-record-scientific-lenses>
              <h3>{es ? 'Lentes científicas · Por qué se construyó así' : 'Scientific lenses · Why it was built this way'}</h3>
              <p className="text-[11px] opacity-75">
                {es
                  ? 'Cuatro perspectivas sincronizadas desde los datos reales de la ficha y su contexto civilizatorio.'
                  : 'Four lenses synthesized strictly from verified monograph data and civilizational context.'}
              </p>
              <div className="space-y-2.5">
                {computeWorkLenses(work).map((lens) => (
                  <div
                    key={lens.id}
                    className="p-3"
                    style={{
                      background: 'rgba(12, 22, 38, 0.56)',
                      borderLeft: '2px solid rgba(238, 202, 128, 0.72)',
                      borderBottom: '1px solid rgba(154, 206, 255, 0.16)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <strong className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#f4d48c]">
                        {es ? lens.labelEs : lens.labelEn}
                      </strong>
                      <span
                        className="font-mono text-[8.5px] uppercase tracking-wider px-1.5 py-0.5"
                        style={{
                          background: lens.certainty === 'documentado' ? 'rgba(20, 96, 70, 0.45)' : 'rgba(120, 88, 30, 0.38)',
                          color: lens.certainty === 'documentado' ? '#9bf4cf' : '#f6dc9e',
                        }}
                      >
                        {lens.certainty === 'documentado'
                          ? (es ? 'Documentado' : 'Documented')
                          : (es ? 'Contexto inferido' : 'Inferred context')}
                      </span>
                    </div>
                    <p className="text-[12px] leading-relaxed text-slate-200/90 text-justify m-0">
                      {es ? lens.answerEs : lens.answerEn}
                    </p>
                    <div className="font-mono text-[9px] text-[#8ccaff]/80 mt-1.5">
                      {es ? lens.sourceEs : lens.sourceEn}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* 4. BOTTOM SWEEPING ORGANIC WAVE DOCK */}
      <div className="wrh-wave-dock-wrap">
        <svg className="wrh-wave-svg" viewBox="0 0 1440 84" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="wrhWaveFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(14,16,20,0.72)" />
              <stop offset="100%" stopColor="rgba(8,10,14,0.9)" />
            </linearGradient>
            <linearGradient id="wrhWaveRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e4c587" stopOpacity="0" />
              <stop offset="18%" stopColor="#e4c587" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#f5d996" stopOpacity="0.9" />
              <stop offset="82%" stopColor="#e4c587" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#e4c587" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0,78 C210,76 280,26 420,24 C560,22 610,12 720,12 C830,12 880,22 1020,24 C1160,26 1230,76 1440,78 L1440,84 L0,84 Z"
            fill="url(#wrhWaveFill)"
          />
          <path
            d="M0,78 C210,76 280,26 420,24 C560,22 610,12 720,12 C830,12 880,22 1020,24 C1160,26 1230,76 1440,78"
            fill="none"
            stroke="url(#wrhWaveRim)"
            strokeWidth="1.5"
          />
        </svg>
        <nav className="wrh-dock" aria-label={ui('record')}>
          <div className="wrh-dock-group">
            {tabMeta.map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-pet-tab={tab.id}
                aria-label={tab.label}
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
            <AtlasAccess key={work.id} workId={work.id} lang={lang} />
            {atlas?.qid && !atlas.studio ? null : work.hasInteractive3D ? (
              <button
                type="button"
                className="wrh-dock-3d is-ready"
                data-record-studio
                aria-label={
                  work.id === 'coloso-rodas'
                    ? (es ? 'Recorrer Rodas 3D' : 'Tour Rhodes in 3D')
                    : work.id === 'ronchamp' || work.id === 'presa-hoover'
                      ? (es ? 'Visita 3D' : '3D Visit')
                      : work.hasFull3DStudio ? '3D 360°' : '3D'
                }
                onClick={() => onStudio(work.id)}
              >
                <Box size={14} />
                <span>
                  {work.id === 'coloso-rodas'
                    ? (es ? 'Recorrer Rodas 3D' : 'Tour Rhodes in 3D')
                    : work.id === 'ronchamp' || work.id === 'presa-hoover'
                      ? (es ? 'Visita 3D' : '3D Visit')
                      : work.hasFull3DStudio ? '3D 360°' : '3D'}
                </span>
              </button>
            ) : hasVisit ? null : (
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

            {isRuinOrRestored && (
              <button
                type="button"
                className="wrh-dock-util"
                data-dock-restoration-mission
                aria-label={es ? 'Misión Restauración' : 'Restoration Mission'}
                onClick={() => setRestorationOpen(true)}
                style={{ borderColor: 'rgba(228,197,135,0.6)', color: '#f6e2b4' }}
                title={es ? 'Misión Restauración' : 'Restoration Mission'}
              >
                <Sparkles size={14} />
                <span>{es ? 'Misión Restauración' : 'Restoration Mission'}</span>
              </button>
            )}

            <button
              type="button"
              className="wrh-dock-util"
              data-dock-export-pdf
              aria-label={es ? 'Exportar portfolio A4 vertical (1 folio PDF)' : 'Export A4 portrait portfolio (1-sheet PDF)'}
              onClick={() => {
                void import('@/utils/exportEditorialSheet').then(({ exportEditorialSheetPdf }) =>
                  exportEditorialSheetPdf(work, lang, 'single')
                );
              }}
              title={es ? 'Portfolio editorial A4 vertical (1 folio)' : 'A4 portrait editorial portfolio (1 page)'}
            >
              <FileDown size={14} />
              <span>{es ? 'PDF A4' : 'PDF A4'}</span>
            </button>

            <button
              type="button"
              className="wrh-dock-util"
              data-dock-export-pdf-extended
              aria-label={es ? 'Exportar dossier técnico A4 vertical (5 folios PDF)' : 'Export extended A4 technical dossier (5-page PDF)'}
              onClick={() => {
                void import('@/utils/exportEditorialSheet').then(({ exportEditorialSheetPdf }) =>
                  exportEditorialSheetPdf(work, lang, 'extended')
                );
              }}
              title={es ? 'Dossier técnico A4 vertical (5 folios con plano y notas)' : '5-page A4 technical dossier with plan & notes'}
            >
              <FileDown size={14} />
              <span>{es ? 'Dossier 5F' : '5P Dossier'}</span>
            </button>

            <button
              type="button"
              className="wrh-dock-util"
              data-dock-notes
              aria-label={es ? 'Notas de estudio y Ruta de Clase' : 'Study notes & Class Route'}
              onClick={() => setNotesOpen((v) => !v)}
              title={es ? 'Notas de estudio (.harqnotes.json) y Ruta de Clase' : 'Study notes & Class Route'}
            >
              <BookOpen size={14} />
              <span>{es ? `Notas${notesList.length ? ` (${notesList.length})` : ''}` : 'Notes'}</span>
            </button>

            <button
              type="button"
              className="wrh-dock-util"
              aria-label={es ? 'Comparar a escala' : 'Compare scale'}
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
                aria-label={ui('map')}
                onClick={() => onGlobe('atlas')}
                title={ui('map')}
              >
                <Globe2 size={14} />
                <span>{es ? 'Globo' : 'Globe'}</span>
              </button>
            )}
          </div>
        </nav>
      </div>

      {/* Collaborative Zero-Backend Study Notes (.harqnotes.json) & Class Route */}
      {notesOpen &&
        createPortal(
          <aside
            className="hq-cad-frame"
            data-study-notes-panel
            style={{
              position: 'fixed',
              bottom: 84,
              right: 24,
              width: 308,
              padding: 12,
              zIndex: 95,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div className="flex items-center justify-between border-b border-[var(--hq-hairline)] pb-1.5">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#c48a5a]">
                + {es ? 'Notas y Ruta de Clase' : 'Notes & Class Route'}
              </span>
              <button type="button" onClick={() => setNotesOpen(false)} className="text-[#8c887e] hover:text-[#eae3d2]">
                <X size={13} />
              </button>
            </div>
            <div className="flex gap-1.5">
              <input
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && noteDraft.trim()) {
                    setNotesList(addStudyNote(work.id, noteDraft).filter((n) => n.workId === work.id));
                    setNoteDraft('');
                  }
                }}
                placeholder={es ? 'Añadir apunte propio…' : 'Add study note…'}
                className="flex-1 bg-[#090a0c] border border-[var(--hq-hairline)] px-2 py-1 text-[11px] font-mono text-[#eae3d2] rounded-[2px] outline-none"
              />
              <button
                type="button"
                className="hq-secbox-btn"
                onClick={() => {
                  if (!noteDraft.trim()) return;
                  setNotesList(addStudyNote(work.id, noteDraft).filter((n) => n.workId === work.id));
                  setNoteDraft('');
                }}
              >
                +
              </button>
            </div>
            <div className="max-h-[140px] overflow-y-auto space-y-1">
              {notesList.length === 0 ? (
                <p className="font-mono text-[9.5px] text-[#8c887e] m-0">{es ? 'Sin notas aún en esta obra.' : 'No notes yet.'}</p>
              ) : (
                notesList.map((n) => (
                  <div key={n.id} className="flex items-start justify-between gap-2 px-2 py-1 bg-[#090a0c]/70 border border-[var(--hq-hairline)] rounded-[2px]">
                    <span className="text-[10.5px] text-[#eae3d2] leading-snug">{n.text}</span>
                    <button type="button" onClick={() => setNotesList(removeStudyNote(n.id).filter((x) => x.workId === work.id))} className="text-[#8c887e] hover:text-[#c44d3a] text-[10px]">×</button>
                  </div>
                ))
              )}
            </div>
            <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-[var(--hq-hairline)]">
              <button type="button" className="hq-secbox-btn" onClick={() => exportNotesPack(work.id)}>{es ? 'Exportar' : 'Export'}</button>
              <label className="hq-secbox-btn text-center cursor-pointer">
                {es ? 'Importar' : 'Import'}
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    void file.text().then((txt) => {
                      importNotesPackJson(txt);
                      setNotesList(loadStudyNotes().filter((n) => n.workId === work.id));
                    }).catch(() => undefined);
                  }}
                />
              </label>
              <button
                type="button"
                className="hq-secbox-btn"
                onClick={() => {
                  const url = buildClassRouteUrl([work.id, 'panteon', 'partenon', 'villa-savoye']);
                  void navigator.clipboard?.writeText(url).catch(() => undefined);
                  setRouteCopied(true);
                  window.setTimeout(() => setRouteCopied(false), 1800);
                }}
              >
                {routeCopied ? '✓' : (es ? 'Ruta URL' : 'Route')}
              </button>
            </div>
          </aside>,
          document.body,
        )}

      {/* Full-Screen HARQ · COMPARADOR launched directly from any work */}
      <ComparatorOverlay
        open={compareOpen}
        initialIds={[work.id, work.id === 'panteon' ? 'partenon' : 'panteon']}
        lang={lang}
        onClose={() => setCompareOpen(false)}
        onOpenWork3D={onStudio}
      />

      {restorationOpen && (
        <RestorationMission work={work} es={es} onClose={() => setRestorationOpen(false)} />
      )}
    </main>
  );
}

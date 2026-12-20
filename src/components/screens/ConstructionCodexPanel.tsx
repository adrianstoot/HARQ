import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cog,
  Hammer,
  Layers,
  Sparkles,
} from 'lucide-react';
import { CONSTRUCTION_CODEX, type ConstructionEraChapter } from '@/data/constructionCodex';
import { resolveConstructionSim } from '@/data/constructionSimulations';
import { WORKS } from '@/data/catalog';
import { ArchiveOrbit, type Exhibit } from '@/components/ui/ArchiveOrbit';
import { useAdvance } from '@/components/ui/archiveUI';
import { EraBuildersBackdrop } from './EraBuildersBackdrop';
import { Construction3DViewer } from './Construction3DViewer';
import { isRtlLanguage, L, t } from '@/data/translations';
import type { EraId, Language } from '@/types/harq';
import './constructionCodex.css';

interface ConstructionCodexPanelProps {
  lang: Language;
  dark: boolean;
  reduced?: boolean;
  suspended?: boolean;
  initialEraId?: EraId;
  backLabel?: string;
  onOpenWork: (workId: string) => void;
  onBackToAuthors: () => void;
}

interface StarToolMeta {
  image: string;
  starNameEs: string;
  starNameEn: string;
  periodEs: string;
  periodEn: string;
  accentHex: string;
}

const STAR_TOOLS: Record<string, StarToolMeta> = {
  'I.1': {
    image: 'assets/codex/tools3d/I1_antiguedad.webp',
    starNameEs: 'Azuela de bronce y trineo de monolito',
    starNameEn: 'Bronze adze & monolith wooden sledge',
    periodEs: 'c. 3000 – 500 a.C.',
    periodEn: 'c. 3000 – 500 BC',
    accentHex: '#dca95c',
  },
  'I.2': {
    image: 'assets/codex/tools3d/I2_grecia.webp',
    starNameEs: 'Cabria clásica (Trispastos) y pinza de izado',
    starNameEn: 'Classical Greek trispastos crane & lewis tongs',
    periodEs: 's. VII – I a.C.',
    periodEn: '7th – 1st c. BC',
    accentHex: '#d8c8a4',
  },
  'I.3': {
    image: 'assets/codex/tools3d/I3_roma.webp',
    starNameEs: 'Grúa romana de rueda de pisar (Polyspastos)',
    starNameEn: 'Roman Vitruvian treadwheel crane (Polyspastos)',
    periodEs: 's. II a.C. – V d.C.',
    periodEn: '2nd c. BC – 5th c. AD',
    accentHex: '#d49d6a',
  },
  'I.4': {
    image: 'assets/codex/tools3d/I4_edad_media.webp',
    starNameEs: 'Grúa de tambor catedralicia y cimbra ojival',
    starNameEn: 'Cathedral treadmill crane & Gothic centering',
    periodEs: 's. V – XV',
    periodEn: '5th – 15th c.',
    accentHex: '#d8b86a',
  },
  'I.5': {
    image: 'assets/codex/tools3d/I5_renacimiento.webp',
    starNameEs: 'Castello de elevación de obeliscos (Fontana)',
    starNameEn: 'Domenico Fontana obelisk lifting tower (Castello)',
    periodEs: '1420 – 1600',
    periodEn: '1420 – 1600',
    accentHex: '#cfa77e',
  },
  'I.6': {
    image: 'assets/codex/tools3d/I6_barroco.webp',
    starNameEs: 'Polipasto compuesto y husillo de Leupold',
    starNameEn: 'Compound block-and-tackle & Leupold jackscrew',
    periodEs: '1600 – 1780',
    periodEn: '1600 – 1780',
    accentHex: '#dfa45d',
  },
  'I.7': {
    image: 'assets/codex/tools3d/I7_industrial.webp',
    starNameEs: 'Grúa trepadora de celosía metálica (Eiffel)',
    starNameEn: 'Riveted iron lattice climbing crane (Eiffel)',
    periodEs: '1780 – 1914',
    periodEn: '1780 – 1914',
    accentHex: '#c88d65',
  },
  'I.8': {
    image: 'assets/codex/tools3d/I8_siglo_xx.webp',
    starNameEs: 'Grúa torre y encofrado de hormigón armado',
    starNameEn: 'Tower crane & reinforced-concrete formwork',
    periodEs: '1914 – 1990',
    periodEn: '1914 – 1990',
    accentHex: '#d8dee6',
  },
  'I.9': {
    image: 'assets/codex/tools3d/I9_digital.webp',
    starNameEs: 'Brazo robótico de fabricación digital y CLT',
    starNameEn: '6-axis robotic fabrication arm & CLT assembly',
    periodEs: '1990 – 2026',
    periodEn: '1990 – 2026',
    accentHex: '#9cc6de',
  },
};

const getStarMeta = (era: ConstructionEraChapter, idx: number): StarToolMeta => {
  const byCode = STAR_TOOLS[era.code];
  if (byCode) return byCode;
  const values = Object.values(STAR_TOOLS);
  return values[idx % values.length];
};

type DetailTab = 'tools' | 'machines' | 'systems';

export const ConstructionCodexPanel: React.FC<ConstructionCodexPanelProps> = ({
  lang,
  dark,
  reduced = false,
  suspended = false,
  initialEraId,
  backLabel,
  onOpenWork,
  onBackToAuthors,
}) => {
  const es = lang === 'es';
  const resolvedInitialIdx = useMemo(() => {
    if (!initialEraId) return null;
    const match = CONSTRUCTION_CODEX.findIndex((c) => c.eraId === initialEraId);
    return match >= 0 ? match : 0;
  }, [initialEraId]);

  const [orbitIdx, setOrbitIdx] = useState(() => resolvedInitialIdx ?? 0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [openedIdx, setOpenedIdx] = useState<number | null>(() => resolvedInitialIdx);
  const [detailTab, setDetailTab] = useState<DetailTab>('tools');
  const [selectedItemIdx, setSelectedItemIdx] = useState(0);

  useEffect(() => {
    if (resolvedInitialIdx !== null) {
      setOrbitIdx(resolvedInitialIdx);
      setOpenedIdx(resolvedInitialIdx);
      setDetailTab('tools');
      setSelectedItemIdx(0);
    }
  }, [resolvedInitialIdx]);

  const orbitItems = useMemo<Exhibit[]>(
    () =>
      CONSTRUCTION_CODEX.map((era, idx) => {
        const star = getStarMeta(era, idx);
        return {
          id: `${era.eraId}-${idx}`,
          image: star.image,
          number: String(idx + 1).padStart(2, '0'),
          period: `${era.code} · ${es ? star.periodEs : star.periodEn}`,
          title: t(era.name, lang),
          caption: es ? star.starNameEs : star.starNameEn,
          badge: es
            ? `${era.tools.length} herramientas · ${era.machines.length} máquinas · ${era.systems.length} sistemas`
            : `${era.tools.length} tools · ${era.machines.length} machines · ${era.systems.length} systems`,
        };
      }),
    [es, lang],
  );

  const activeEra = CONSTRUCTION_CODEX[openedIdx ?? orbitIdx] ?? CONSTRUCTION_CODEX[0];
  const activeStar = getStarMeta(activeEra, openedIdx ?? orbitIdx);

  // IMPORTANT: Separate auto-advance pause from interactive `stopped` so cursor dragging & wheel ALWAYS work!
  const pauseAuto = openedIdx !== null || suspended || reduced || paused || hover;
  const interactionStopped = suspended || openedIdx !== null;

  useAdvance(!pauseAuto && CONSTRUCTION_CODEX.length > 1, orbitItems[orbitIdx]?.id ?? '', 6800, () => {
    setOrbitIdx((i) => (i + 1) % CONSTRUCTION_CODEX.length);
  });

  // Reset selected item when switching era or category tab
  useEffect(() => {
    setSelectedItemIdx(0);
  }, [openedIdx, detailTab]);

  const currentItems = useMemo(() => {
    if (detailTab === 'tools') return activeEra.tools;
    if (detailTab === 'machines') return activeEra.machines;
    return activeEra.systems;
  }, [activeEra, detailTab]);

  const clampedIdx = Math.min(selectedItemIdx, Math.max(0, currentItems.length - 1));
  const selectedItem = currentItems[clampedIdx] ?? currentItems[0];

  const activeSimSpec = useMemo(
    () => resolveConstructionSim(activeEra.code, detailTab, selectedItem, clampedIdx),
    [activeEra.code, detailTab, selectedItem, clampedIdx],
  );

  const linkedWorks = useMemo(
    () =>
      activeEra.linkedWorkIds
        .map((id) => WORKS.find((w) => w.id === id))
        .filter((w): w is NonNullable<typeof w> => Boolean(w)),
    [activeEra],
  );

  // ═══════════════════ LEVEL 1: INTERACTIVE 3D ARCHIVE ORBIT OF THE 9 ERAS ═══════════════════
  if (openedIdx === null) {
    return (
      <main
        className={`hq-tech-orbit ${dark ? 'is-dark' : 'is-light'}`}
        dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
        data-harq-construction-codex
        data-era={activeEra.eraId}
      >
        <EraBuildersBackdrop eraCode={activeEra.code} eraId={activeEra.eraId} />

        <div className="hq-to-bar">
          <div className="hq-to-left">
            <button type="button" className="hq-to-back" onClick={onBackToAuthors}>
              <ArrowLeft size={14} />
              <span>{L(lang, { es: 'Maestros', en: 'Masters', fr: 'Maîtres', pt: 'Mestres', de: 'Meister', ar: 'المعماريون', zh: '建筑大师' })}</span>
            </button>
            <div className="hq-to-heading">
              <span className="hq-to-kicker">
                {L(lang, {
                  es: 'LABORATORIO 3D CONSTRUCTIVO · DE LA ANTIGÜEDAD A LA ROBÓTICA',
                  en: '3D CONSTRUCTION LAB · FROM ANTIQUITY TO ROBOTICS',
                  fr: 'LABORATOIRE 3D CONSTRUCTIF · DE L’ANTIQUITÉ À LA ROBOTIQUE',
                  pt: 'LABORATÓRIO 3D CONSTRUTIVO · DA ANTIGUIDADE À ROBÓTICA',
                  de: '3D-BAUKONSTRUKTIONS-LABOR · ANTIKE BIS ROBOTIK',
                  ar: 'مختبر البناء ثلاثي الأبعاد · من العصور القديمة إلى الروبوتات',
                  zh: '3D 建造工程实验室 · 从古代到数字机器人',
                })}
              </span>
              <h1 className="hq-display">
                {L(lang, { es: 'Técnicas Constructivas', en: 'Construction Techniques', fr: 'Techniques Constructives', pt: 'Técnicas Construtivas', de: 'Bautechniken', ar: 'تقنيات البناء', zh: '建造技术' })}
              </h1>
            </div>
          </div>

          <div className="hq-to-counter">
            <Sparkles size={14} />
            <span>
              {String(orbitIdx + 1).padStart(2, '0')} / {String(CONSTRUCTION_CODEX.length).padStart(2, '0')} · {es ? activeStar.starNameEs : activeStar.starNameEn}
            </span>
          </div>
        </div>

        <div className="hq-to-stage">
          <ArchiveOrbit
            items={orbitItems}
            lang={lang}
            current={orbitIdx}
            mode="eras"
            onSelect={(idx) => {
              setOrbitIdx(idx);
              setPaused(true);
            }}
            onOpen={() => {
              setDetailTab('tools');
              setSelectedItemIdx(0);
              setOpenedIdx(orbitIdx);
            }}
            onStudio={() => {
              setDetailTab('tools');
              setSelectedItemIdx(0);
              setOpenedIdx(orbitIdx);
            }}
            stopped={interactionStopped}
            paused={paused}
            onPause={() => setPaused((p) => !p)}
            reduced={reduced}
            onHover={setHover}
            onInteract={() => setPaused(true)}
            actionLabel={L(lang, {
              es: `ABRIR TALLER 3D · ${t(activeEra.name, lang).split('·')[0].trim().toUpperCase()}`,
              en: `OPEN 3D LAB · ${t(activeEra.name, lang).split('·')[0].trim().toUpperCase()}`,
              fr: `OUVRIR ATELIER 3D`,
              pt: `ABRIR LABORATÓRIO 3D`,
              de: `3D-LABOR ÖFFNEN`,
              ar: 'فتح المختبر ثلاثي الأبعاد',
              zh: '进入 3D 实验室',
            })}
          />
        </div>
      </main>
    );
  }

  // ═══════════════════ LEVEL 2: DEDICATED INTERACTIVE 3D ENGINEERING LAB (ZERO PDFs / ZERO FLAT PLATES) ═══════════════════
  return (
    <main
      className={`hq-tech-studio ${dark ? 'is-dark' : 'is-light'}`}
      dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
      data-harq-construction-detail
      data-era={activeEra.eraId}
    >
      <EraBuildersBackdrop eraCode={activeEra.code} eraId={activeEra.eraId} />

      {/* Top Translucent Game HUD Navigation & Era Stepper */}
      <header className="hq-ts-header">
        <div className="hq-ts-nav-left">
          <button
            type="button"
            className="hq-to-back"
            onClick={() => (initialEraId ? onBackToAuthors() : setOpenedIdx(null))}
          >
            <ArrowLeft size={14} />
            <span>
              {backLabel ??
                L(lang, {
                  es: 'Técnicas Constructivas',
                  en: 'Construction Techniques',
                  fr: 'Techniques',
                  pt: 'Técnicas',
                  de: 'Techniken',
                  ar: 'تقنيات البناء',
                  zh: '返回技术轮播',
                })}
            </span>
          </button>
          {initialEraId && (
            <button
              type="button"
              className="hq-to-back"
              onClick={() => setOpenedIdx(null)}
              title={es ? 'Ver carrusel de las 9 épocas constructivas' : 'View 9-era construction carousel'}
            >
              <Sparkles size={13} />
              <span>{es ? '9 Épocas 3D' : '9 Eras 3D'}</span>
            </button>
          )}
          <span className="hq-ts-crumb">
            {activeEra.code} · {es ? activeStar.periodEs : activeStar.periodEn} · {t(activeEra.name, lang)}
          </span>
        </div>

        <div className="hq-ts-stepper">
          <button
            type="button"
            onClick={() => {
              const prev = (openedIdx - 1 + CONSTRUCTION_CODEX.length) % CONSTRUCTION_CODEX.length;
              setOpenedIdx(prev);
              setOrbitIdx(prev);
            }}
            aria-label={es ? 'Época anterior' : 'Previous era'}
          >
            <ChevronLeft size={16} />
          </button>
          <div className="hq-ts-dots">
            {CONSTRUCTION_CODEX.map((era, idx) => (
              <button
                key={era.code}
                type="button"
                aria-pressed={idx === openedIdx}
                title={t(era.name, lang)}
                onClick={() => {
                  setOpenedIdx(idx);
                  setOrbitIdx(idx);
                }}
              >
                {String(idx + 1).padStart(2, '0')}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              const next = (openedIdx + 1) % CONSTRUCTION_CODEX.length;
              setOpenedIdx(next);
              setOrbitIdx(next);
            }}
            aria-label={es ? 'Época siguiente' : 'Next era'}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </header>

      {/* Assassin's Creed Discovery Tour-style Translucent 2-Column Lab Body */}
      <div className="hq-ts-body">
        {/* Left Slim Era Showcase Rail: 3D Star Icon, Materials & Linked HARQ Works */}
        <aside className="hq-ts-showcase">
          <div className="hq-ts-vitrine">
            <img src={activeStar.image} alt={es ? activeStar.starNameEs : activeStar.starNameEn} />
            <div className="hq-ts-vitrine-caption">
              <span>{es ? 'INSIGNIA 3D DE LA ÉPOCA' : 'ERA 3D SIGNATURE'}</span>
              <strong>{es ? activeStar.starNameEs : activeStar.starNameEn}</strong>
            </div>
          </div>

          <div className="hq-ts-meta">
            <span className="hq-ts-code">{activeEra.code} · {es ? activeStar.periodEs : activeStar.periodEn}</span>
            <h1 className="hq-display">{t(activeEra.name, lang)}</h1>

            <div className="hq-ts-stats">
              <div><b>{activeEra.tools.length}</b><span>{es ? 'Herramientas' : 'Tools'}</span></div>
              <div><b>{activeEra.machines.length}</b><span>{es ? 'Máquinas' : 'Machines'}</span></div>
              <div><b>{activeEra.systems.length}</b><span>{es ? 'Sistemas' : 'Systems'}</span></div>
            </div>

            {activeEra.materials.length > 0 && (
              <div className="hq-ts-materials">
                <h3>{es ? 'Materiales clave' : 'Key materials'}</h3>
                <div className="hq-ts-mat-list">
                  {activeEra.materials.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>
              </div>
            )}

            {linkedWorks.length > 0 && (
              <div className="hq-ts-linked">
                <h3>{es ? 'Obras en ARCHITOOL' : 'ARCHITOOL Monuments'}</h3>
                <div className="hq-ts-works">
                  {linkedWorks.slice(0, 5).map((w) => (
                    <button key={w.id} type="button" onClick={() => onOpenWork(w.id)}>
                      <img src={w.image} alt="" />
                      <div>
                        <strong>{t(w.title, lang)}</strong>
                        <small>{t(w.city, lang)}</small>
                      </div>
                      <ArrowUpRight size={13} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Right Hero Workspace: Illuminated Category Tabs + Compact Selectors + Full 3D PBR Simulation Lab */}
        <section className="hq-ts-deck">
          <div className="hq-ts-tabs-row">
            <div className="hq-ts-tabs" role="tablist">
              {(
                [
                  { id: 'tools', icon: Hammer, count: activeEra.tools.length, label: es ? 'Herramientas' : 'Craft Tools' },
                  { id: 'machines', icon: Cog, count: activeEra.machines.length, label: es ? 'Maquinaria' : 'Lifting Machines' },
                  { id: 'systems', icon: Layers, count: activeEra.systems.length, label: es ? 'Sistemas Constructivos' : 'Structural Systems' },
                ] as const
              ).map(({ id, icon: Icon, count, label }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={detailTab === id}
                  onClick={() => setDetailTab(id)}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                  <small>{count}</small>
                </button>
              ))}
            </div>

            <div className="hq-ts-live-pill">
              <span className="hq-live-dot" />
              <span>{es ? 'SIMULACIÓN 3D EN VIVO' : 'LIVE 3D SIMULATION'}</span>
            </div>
          </div>

          {/* Illuminated Horizontal Selector Strip */}
          <div className="hq-ts-selector-strip" role="listbox" aria-label={es ? 'Seleccionar elemento 3D' : 'Select 3D item'}>
            {currentItems.map((item, idx) => {
              const selected = idx === clampedIdx;
              const simPreview = resolveConstructionSim(activeEra.code, detailTab, item, idx);
              return (
                <button
                  key={item.name}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`hq-ts-chip-card ${selected ? 'is-selected' : ''}`}
                  onClick={() => setSelectedItemIdx(idx)}
                >
                  <div className="hq-chip-top">
                    <span className="hq-ts-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="hq-chip-tag">{t(simPreview.badge, lang).split('·')[0].trim()}</span>
                  </div>
                  <h4>{item.name}</h4>
                  <p>{item.detail}</p>
                </button>
              );
            })}
          </div>

          {/* Interactive Three.js 3D PBR Model & Live 4-Phase Simulation Stage (fills entire main space!) */}
          {selectedItem && (
            <Construction3DViewer
              spec={activeSimSpec}
              eraCode={activeEra.code}
              itemName={selectedItem.name}
              itemDetail={selectedItem.detail}
              accentHex={activeStar.accentHex}
              lang={lang}
              dark={dark}
            />
          )}
        </section>
      </div>
    </main>
  );
};

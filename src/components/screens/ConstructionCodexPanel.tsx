import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cog,
  Hammer,
  Image as ImageIcon,
  Layers,
  Maximize2,
  X,
} from 'lucide-react';
import { CONSTRUCTION_CODEX, type ConstructionEraChapter, type ConstructionPlate } from '@/data/constructionCodex';
import { WORKS } from '@/data/catalog';
import { ArchiveOrbit, type Exhibit } from '@/components/ui/ArchiveOrbit';
import { useAdvance } from '@/components/ui/archiveUI';
import { EraStageBackdrop } from '@/components/ui/EraStageBackdrop';
import { isRtlLanguage, L, t } from '@/data/translations';
import type { Language } from '@/types/harq';
import './constructionCodex.css';

interface ConstructionCodexPanelProps {
  lang: Language;
  dark: boolean;
  reduced?: boolean;
  suspended?: boolean;
  onOpenWork: (workId: string) => void;
  onBackToAuthors: () => void;
}

interface StarToolMeta {
  image: string;
  starNameEs: string;
  starNameEn: string;
  periodEs: string;
  periodEn: string;
}

const STAR_TOOLS: Record<string, StarToolMeta> = {
  'I.1': {
    image: 'assets/codex/tools3d/I1_antiguedad.webp',
    starNameEs: 'Azuela de bronce y trineo de monolito',
    starNameEn: 'Bronze adze & monolith wooden sledge',
    periodEs: 'c. 3000 – 500 a.C.',
    periodEn: 'c. 3000 – 500 BC',
  },
  'I.2': {
    image: 'assets/codex/tools3d/I2_grecia.webp',
    starNameEs: 'Cabria clásica (Trispastos) y pinza de izado',
    starNameEn: 'Classical Greek trispastos crane & lewis tongs',
    periodEs: 's. VII – I a.C.',
    periodEn: '7th – 1st c. BC',
  },
  'I.3': {
    image: 'assets/codex/tools3d/I3_roma.webp',
    starNameEs: 'Grúa romana de rueda de pisar (Polyspastos)',
    starNameEn: 'Roman Vitruvian treadwheel crane (Polyspastos)',
    periodEs: 's. II a.C. – V d.C.',
    periodEn: '2nd c. BC – 5th c. AD',
  },
  'I.4': {
    image: 'assets/codex/tools3d/I4_edad_media.webp',
    starNameEs: 'Grúa de tambor catedralicia y cimbra ojival',
    starNameEn: 'Cathedral treadmill crane & Gothic centering',
    periodEs: 's. V – XV',
    periodEn: '5th – 15th c.',
  },
  'I.5': {
    image: 'assets/codex/tools3d/I5_renacimiento.webp',
    starNameEs: 'Castello de elevación de obeliscos (Fontana)',
    starNameEn: 'Domenico Fontana obelisk lifting tower (Castello)',
    periodEs: '1420 – 1600',
    periodEn: '1420 – 1600',
  },
  'I.6': {
    image: 'assets/codex/tools3d/I6_barroco.webp',
    starNameEs: 'Polipasto compuesto y cabrestante ilustrado',
    starNameEn: 'Compound block-and-tackle & geared windlass',
    periodEs: '1600 – 1780',
    periodEn: '1600 – 1780',
  },
  'II.1': {
    image: 'assets/codex/tools3d/I7_industrial.webp',
    starNameEs: 'Grúa trepadora de celosía metálica (Eiffel)',
    starNameEn: 'Riveted iron lattice climbing crane (Eiffel)',
    periodEs: '1780 – 1914',
    periodEn: '1780 – 1914',
  },
  'II.2': {
    image: 'assets/codex/tools3d/I8_siglo_xx.webp',
    starNameEs: 'Grúa torre y encofrado de hormigón armado',
    starNameEn: 'Tower crane & reinforced-concrete formwork',
    periodEs: '1914 – 1990',
    periodEn: '1914 – 1990',
  },
  'II.3': {
    image: 'assets/codex/tools3d/I9_digital.webp',
    starNameEs: 'Brazo robótico de fabricación digital y CLT',
    starNameEn: '6-axis robotic fabrication arm & CLT assembly',
    periodEs: '1990 – 2026',
    periodEn: '1990 – 2026',
  },
};

const getStarMeta = (era: ConstructionEraChapter, idx: number): StarToolMeta => {
  const byCode = STAR_TOOLS[era.code];
  if (byCode) return byCode;
  const values = Object.values(STAR_TOOLS);
  return values[idx % values.length];
};

export const ConstructionCodexPanel: React.FC<ConstructionCodexPanelProps> = ({
  lang,
  dark,
  reduced = false,
  suspended = false,
  onOpenWork,
  onBackToAuthors,
}) => {
  const es = lang === 'es';
  const [orbitIdx, setOrbitIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [openedIdx, setOpenedIdx] = useState<number | null>(null);
  const [detailTab, setDetailTab] = useState<'tools' | 'machines' | 'systems' | 'plates'>('tools');
  const [zoomPlate, setZoomPlate] = useState<ConstructionPlate | null>(null);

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

  const stopAuto = openedIdx !== null || suspended || reduced || paused || hover || Boolean(zoomPlate);
  useAdvance(!stopAuto && CONSTRUCTION_CODEX.length > 1, orbitItems[orbitIdx]?.id ?? '', 6500, () => {
    setOrbitIdx((i) => (i + 1) % CONSTRUCTION_CODEX.length);
  });

  const linkedWorks = useMemo(
    () =>
      activeEra.linkedWorkIds
        .map((id) => WORKS.find((w) => w.id === id))
        .filter((w): w is NonNullable<typeof w> => Boolean(w)),
    [activeEra],
  );

  // ═══════════════════ LEVEL 1: ROTATING 3D ARCHIVE ORBIT OF THE 9 ERAS ═══════════════════
  if (openedIdx === null) {
    return (
      <main
        className={`hq-tech-orbit ${dark ? 'is-dark' : 'is-light'}`}
        dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
        data-harq-construction-codex
        data-era={activeEra.eraId}
      >
        <EraStageBackdrop eraId={activeEra.eraId} immersive />

        <div className="hq-to-bar">
          <div className="hq-to-left">
            <button type="button" className="hq-to-back" onClick={onBackToAuthors}>
              <ArrowLeft size={14} />
              <span>{L(lang, { es: 'Maestros', en: 'Masters', fr: 'Maîtres', pt: 'Mestres', de: 'Meister', ar: 'المعماريون', zh: '建筑大师' })}</span>
            </button>
            <div className="hq-to-heading">
              <span className="hq-to-kicker">
                {L(lang, {
                  es: 'CÓDEX CONSTRUCTIVO · DE LA ANTIGÜEDAD A LA ROBÓTICA',
                  en: 'CONSTRUCTION CODEX · FROM ANTIQUITY TO ROBOTICS',
                  fr: 'CODEX CONSTRUCTIF · DE L’ANTIQUITÉ À LA ROBOTIQUE',
                  pt: 'CÓDICE CONSTRUTIVO · DA ANTIGUIDADE À ROBÓTICA',
                  de: 'BAUKONSTRUKTIONS-KODEX · ANTIKE BIS ROBOTIK',
                  ar: 'موسوعة تقنيات البناء · من العصور القديمة إلى الروبوتات',
                  zh: '建造技术典籍 · 从古代到数字机器人',
                })}
              </span>
              <h1 className="hq-display">
                {L(lang, { es: 'Técnicas Constructivas', en: 'Construction Techniques', fr: 'Techniques Constructives', pt: 'Técnicas Construtivas', de: 'Bautechniken', ar: 'تقنيات البناء', zh: '建造技术' })}
              </h1>
            </div>
          </div>

          <div className="hq-to-counter">
            <Hammer size={14} />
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
              setOpenedIdx(orbitIdx);
            }}
            onStudio={() => {
              setDetailTab('tools');
              setOpenedIdx(orbitIdx);
            }}
            stopped={stopAuto}
            paused={paused}
            onPause={() => setPaused((p) => !p)}
            reduced={reduced}
            onHover={setHover}
            onInteract={() => setPaused(true)}
            actionLabel={L(lang, {
              es: `EXPLORAR ${t(activeEra.name, lang).split('·')[0].trim().toUpperCase()}`,
              en: `EXPLORE ${t(activeEra.name, lang).split('·')[0].trim().toUpperCase()}`,
              fr: `EXPLORER`,
              pt: `EXPLORAR`,
              de: `ERKUNDEN`,
              ar: 'استكشاف الحقبة',
              zh: '进入该时期',
            })}
          />
        </div>
      </main>
    );
  }

  // ═══════════════════ LEVEL 2: DEDICATED FULL-SCREEN ERA TECHNIQUES STUDIO ═══════════════════
  return (
    <main
      className={`hq-tech-studio ${dark ? 'is-dark' : 'is-light'}`}
      dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
      data-harq-construction-detail
      data-era={activeEra.eraId}
    >
      {/* Top Navigation & Era Stepper */}
      <header className="hq-ts-header">
        <div className="hq-ts-nav-left">
          <button type="button" className="hq-to-back" onClick={() => setOpenedIdx(null)}>
            <ArrowLeft size={14} />
            <span>{L(lang, { es: 'Técnicas Constructivas', en: 'Construction Techniques', fr: 'Techniques', pt: 'Técnicas', de: 'Techniken', ar: 'تقنيات البناء', zh: '返回技术轮播' })}</span>
          </button>
          <span className="hq-ts-crumb">
            {activeEra.code} · {es ? activeStar.periodEs : activeStar.periodEn}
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

      {/* Clean 2-Column Architectural Studio Body */}
      <div className="hq-ts-body">
        {/* Left: 3D Star Tool Showcase Vitrine & Era Materials */}
        <aside className="hq-ts-showcase">
          <div className="hq-ts-vitrine">
            <img src={activeStar.image} alt={es ? activeStar.starNameEs : activeStar.starNameEn} />
            <div className="hq-ts-vitrine-caption">
              <span>{es ? 'HERRAMIENTA / MÁQUINA ESTRELLA 3D' : 'SIGNATURE 3D TOOL / MACHINE'}</span>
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
                <h3>{es ? 'Materiales constructivos clave' : 'Key construction materials'}</h3>
                <div className="hq-ts-mat-list">
                  {activeEra.materials.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Right: Clean Tabbed Knowledge Deck */}
        <section className="hq-ts-deck">
          <div className="hq-ts-tabs" role="tablist">
            {(
              [
                { id: 'tools', icon: Hammer, count: activeEra.tools.length, label: es ? 'Herramientas' : 'Craft Tools' },
                { id: 'machines', icon: Cog, count: activeEra.machines.length, label: es ? 'Maquinaria' : 'Lifting Machines' },
                { id: 'systems', icon: Layers, count: activeEra.systems.length, label: es ? 'Sistemas y Obras' : 'Systems & Works' },
                { id: 'plates', icon: ImageIcon, count: activeEra.plates.length, label: es ? 'Láminas de Archivo' : 'Archival Plates' },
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

          <div className="hq-ts-panel">
            {detailTab === 'tools' && (
              <div className="hq-ts-grid">
                {activeEra.tools.map((item, idx) => (
                  <article key={item.name} className="hq-ts-card">
                    <span className="hq-ts-num">{String(idx + 1).padStart(2, '0')}</span>
                    <h4>{item.name}</h4>
                    <p>{item.detail}</p>
                  </article>
                ))}
              </div>
            )}

            {detailTab === 'machines' && (
              <div className="hq-ts-grid">
                {activeEra.machines.map((item, idx) => (
                  <article key={item.name} className="hq-ts-card">
                    <span className="hq-ts-num">{String(idx + 1).padStart(2, '0')}</span>
                    <h4>{item.name}</h4>
                    <p>{item.detail}</p>
                  </article>
                ))}
              </div>
            )}

            {detailTab === 'systems' && (
              <div className="hq-ts-systems-wrap">
                <div className="hq-ts-grid">
                  {activeEra.systems.map((item, idx) => (
                    <article key={item.name} className="hq-ts-card">
                      <span className="hq-ts-num">{String(idx + 1).padStart(2, '0')}</span>
                      <h4>{item.name}</h4>
                      <p>{item.detail}</p>
                    </article>
                  ))}
                </div>

                {linkedWorks.length > 0 && (
                  <div className="hq-ts-linked">
                    <h3>{es ? 'Obras en HARQ construidas con estas técnicas' : 'HARQ monuments built with these techniques'}</h3>
                    <div className="hq-ts-works">
                      {linkedWorks.map((w) => (
                        <button key={w.id} type="button" onClick={() => onOpenWork(w.id)}>
                          <img src={w.image} alt="" />
                          <div>
                            <strong>{t(w.title, lang)}</strong>
                            <small>{t(w.city, lang)} · {t(w.dateLabel, lang)}</small>
                          </div>
                          <ArrowUpRight size={14} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {detailTab === 'plates' && (
              <div className="hq-ts-plates-grid">
                {activeEra.plates.map((plate) => (
                  <figure key={plate.src} className="hq-ts-plate">
                    <button type="button" onClick={() => setZoomPlate(plate)} className="hq-ts-plate-frame">
                      <img src={plate.src} alt={plate.title} loading="lazy" />
                      <span className="hq-ts-plate-zoom"><Maximize2 size={14} /></span>
                    </button>
                    <figcaption>
                      <strong>{plate.title}</strong>
                      <p>{plate.caption}</p>
                      <small>{plate.credit}</small>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Clean Lightbox for Archival Plates */}
      {zoomPlate && (
        <div className="hq-ts-lightbox" onClick={() => setZoomPlate(null)}>
          <div className="hq-ts-lightbox-card" onClick={(e) => e.stopPropagation()}>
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

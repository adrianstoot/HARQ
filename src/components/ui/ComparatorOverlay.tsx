import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Award,
  Box,
  Clock,
  Compass,
  Layers,
  Plus,
  Ruler,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import type { ArchiveWork, ConservationState, EraId, Language } from '@/types/harq';
import { ERAS, WORKS } from '@/data/catalog';
import { getDrawingForWork } from '@/data/architecturalDrawings';
import { L, t } from '@/data/translations';
import './comparator.css';

interface ComparatorOverlayProps {
  open: boolean;
  initialIds: string[];
  lang: Language;
  onClose: () => void;
  onOpenWork3D?: (id: string) => void;
}

type ComparatorViewMode = 'duel' | 'slider' | 'sections';

const SECTION_PRESETS: { labelEs: string; labelEn: string; ids: string[] }[] = [
  { labelEs: 'Clásico · Partenón · Panteón · Santa Sofía', labelEn: 'Classical · Parthenon · Pantheon · Hagia Sophia', ids: ['partenon', 'panteon', 'santa-sofia'] },
  { labelEs: 'Cúpulas · Panteón · Florencia · San Pedro', labelEn: 'Domes · Pantheon · Florence · St. Peter’s', ids: ['panteon', 'santa-maria-fiore', 'san-pedro-vaticano'] },
  { labelEs: 'Alturas · Guiza · Torre Eiffel · Burj Khalifa', labelEn: 'Heights · Giza · Eiffel Tower · Burj Khalifa', ids: ['piramide-guiza', 'torre-eiffel', 'burj-khalifa'] },
  { labelEs: 'Moderno · Pabellón Barcelona · Villa Savoye · Guggenheim', labelEn: 'Modern · Barcelona Pavilion · Villa Savoye · Guggenheim', ids: ['pabellon-barcelona', 'villa-savoye', 'guggenheim-bilbao'] },
];

const DUEL_PRESETS: { labelEs: string; labelEn: string; ids: [string, string] }[] = [
  { labelEs: 'Partenón vs Panteón', labelEn: 'Parthenon vs Pantheon', ids: ['partenon', 'panteon'] },
  { labelEs: 'Panteón vs Santa Sofía', labelEn: 'Pantheon vs Hagia Sophia', ids: ['panteon', 'santa-sofia'] },
  { labelEs: 'Coliseo vs Sagrada Família', labelEn: 'Colosseum vs Sagrada Família', ids: ['coliseo', 'sagrada-familia'] },
  { labelEs: 'Guiza vs Burj Khalifa', labelEn: 'Giza vs Burj Khalifa', ids: ['piramide-guiza', 'burj-khalifa'] },
  { labelEs: 'Pabellón Barcelona vs Villa Savoye', labelEn: 'Barcelona Pavilion vs Villa Savoye', ids: ['pabellon-barcelona', 'villa-savoye'] },
  { labelEs: 'Alhambra vs Mezquita Hassan II', labelEn: 'Alhambra vs Hassan II Mosque', ids: ['alhambra', 'mezquita-hassan-ii'] },
];

const ERA_ACCENT: Record<EraId, string> = {
  maravillas: '#e5b864',
  'antiguedad-oriental': '#d6a15c',
  grecia: '#8fc5e8',
  roma: '#d87a5e',
  'edad-media': '#c9935b',
  renacimiento: '#d4b887',
  barroco: '#d6976c',
  'industrial-vanguardias': '#8eb8c9',
  'movimiento-moderno': '#6ec9a8',
  contemporanea: '#78b9f0',
};

function haversineKm(a: ArchiveWork, b: ArchiveWork): number | null {
  if (a.lat == null || a.lng == null || b.lat == null || b.lng == null) return null;
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)));
}

interface DurationMetrics {
  years: number | null;
  labelEs: string;
  labelEn: string;
}

function parseConstructionDuration(work: ArchiveWork): DurationMetrics {
  const raw = `${work.dateLabel.es} ${work.dateLabel.en}`;
  // Ongoing monuments (e.g., 1882–act. / 1882–present / 1882–en construcción)
  const ongoing = raw.match(/(\d{3,4})\s*[–-]\s*(act|present|actual|en construcci|hoy|ongoing)/i);
  if (ongoing) {
    const yrs = Math.max(1, 2026 - Number(ongoing[1]));
    return {
      years: yrs,
      labelEs: `${yrs}+ años (en curso)`,
      labelEn: `${yrs}+ yrs (ongoing)`,
    };
  }
  const range = raw.match(/(\d{2,4})\s*[–-]\s*(\d{2,4})\s*(a\.?\s*C\.?|BCE|BC|d\.?\s*C\.?|CE|AD)?/i);
  if (range) {
    let a = Number(range[1]);
    let b = Number(range[2]);
    const isBc = Boolean(range[3] && /a\.?\s*c|bc/i.test(range[3])) || work.yearSort < 0;
    // Handle abbreviated end years like 1929-31
    if (!isBc && b < 100 && a >= 1000) {
      b = Math.floor(a / 100) * 100 + b;
    }
    const diff = Math.abs(b - a);
    const yrs = diff === 0 ? 1 : diff;
    return {
      years: yrs,
      labelEs: yrs === 1 ? '~1 año' : `${yrs} años`,
      labelEn: yrs === 1 ? '~1 yr' : `${yrs} yrs`,
    };
  }
  // Heuristic fallback by era scale when only completion/century is recorded
  const fallbackByEra: Record<EraId, number> = {
    maravillas: 20,
    'antiguedad-oriental': 18,
    grecia: 12,
    roma: 8,
    'edad-media': 45,
    renacimiento: 22,
    barroco: 16,
    'industrial-vanguardias': 4,
    'movimiento-moderno': 3,
    contemporanea: 5,
  };
  const est = fallbackByEra[work.eraId] ?? 6;
  return {
    years: est,
    labelEs: `~${est} años (est.)`,
    labelEn: `~${est} yrs (est.)`,
  };
}

interface StructuralProfile {
  systemEs: string;
  systemEn: string;
  resilienceScore: number; // 0..100 structural load & material resistance
  spanEfficiency: number; // 0..100 free-span / lightness efficiency
  seismicScore: number; // 0..100 durability & seismic resilience
}

function deriveStructuralProfile(work: ArchiveWork): StructuralProfile {
  const mat = `${work.materials.es} ${work.materials.en} ${work.typology.es} ${work.summary.es}`.toLowerCase();

  if (/titanio|acero.*vidrio|diagrid|núcleo|buttressed|megastall|hormigón de alta|uhpc|cables|tensad/i.test(mat)) {
    return {
      systemEs: 'Estructura mixta de acero, núcleo rígido y tecnología avanzada',
      systemEn: 'Composite steel, rigid core & high-performance engineering',
      resilienceScore: 97,
      spanEfficiency: 96,
      seismicScore: 95,
    };
  }
  if (/hormigón armado|reinforced concrete|pilotis|dom-ino|cáscara|paraboloide|voladizo|cantilever/i.test(mat)) {
    return {
      systemEs: 'Pórticos y láminas de hormigón armado (tracción + compresión)',
      systemEn: 'Reinforced concrete frames & shells (tension + compression)',
      resilienceScore: 91,
      spanEfficiency: 88,
      seismicScore: 86,
    };
  }
  if (/hierro|acero|steel|iron|fundición|celosía|cristal|glass/i.test(mat)) {
    return {
      systemEs: 'Esqueleto metálico articulado en hierro/acero y vidrio',
      systemEn: 'Articulated iron/steel structural skeleton & glazing',
      resilienceScore: 90,
      spanEfficiency: 93,
      seismicScore: 88,
    };
  }
  if (/opus caementicium|puzolana|hormigón romano|cúpula|bóveda|arco de medio punto/i.test(mat) || work.eraId === 'roma') {
    return {
      systemEs: 'Opus caementicium, arcos de descarga y bóvedas a compresión',
      systemEn: 'Opus caementicium, relieving arches & vaulted compression',
      resilienceScore: 92,
      spanEfficiency: 78,
      seismicScore: 82,
    };
  }
  if (/crucería|arbotante|ojival|apuntad|gótic/i.test(mat)) {
    return {
      systemEs: 'Esqueleto pétreo gótico · Bóvedas de crucería y arbotantes',
      systemEn: 'Gothic stone skeleton · Ribbed vaults & flying buttresses',
      resilienceScore: 86,
      spanEfficiency: 82,
      seismicScore: 74,
    };
  }
  if (/mármol|sillería|caliza|granito|piedra|dintel|perípter|templo/i.test(mat) || work.eraId === 'grecia') {
    return {
      systemEs: 'Fábrica masiva de sillería pétrea adintelada / megalítica',
      systemEn: 'Monolithic ashlar stone post-and-lintel / megalithic masonry',
      resilienceScore: 89,
      spanEfficiency: 58,
      seismicScore: 76,
    };
  }
  if (/madera|cedro|ciprés|hinoki|ensamblaje|dougong|timber|wood/i.test(mat)) {
    return {
      systemEs: 'Carpintería estructural flexible con ensamblajes sísmicos',
      systemEn: 'Flexible structural timber joinery with seismic damping',
      resilienceScore: 81,
      spanEfficiency: 76,
      seismicScore: 93,
    };
  }
  if (/tapial|adobe|ladrillo|brick|rammed/i.test(mat)) {
    return {
      systemEs: 'Muros portantes de ladrillo, tapial y arcos de descarga',
      systemEn: 'Load-bearing brick, rammed-earth walls & relieving arches',
      resilienceScore: 76,
      spanEfficiency: 64,
      seismicScore: 70,
    };
  }
  return {
    systemEs: 'Mampostería y fábricas portantes históricas',
    systemEn: 'Historic load-bearing masonry & composite vaulting',
    resilienceScore: 82,
    spanEfficiency: 70,
    seismicScore: 76,
  };
}

function getConservationMeta(state: ConservationState | undefined, lang: Language) {
  const s = state ?? 'standing';
  if (s === 'standing') {
    return {
      score: 96,
      color: '#5ad49d',
      label: L(lang, { es: 'En pie · Íntegro', en: 'Standing · Intact', fr: 'Debout · Intact', pt: 'De pé · Íntegro', de: 'Erhalten · Intakt', ar: 'قائم · سليم', zh: '完整保存' }),
    };
  }
  if (s === 'reconstructed') {
    return {
      score: 82,
      color: '#6bb8f0',
      label: L(lang, { es: 'Reconstruido / Restaurado', en: 'Reconstructed / Restored', fr: 'Reconstruit / Restauré', pt: 'Reconstruído', de: 'Rekonstruiert', ar: 'مُعاد بناؤه', zh: '重建/修复' }),
    };
  }
  if (s === 'ruin') {
    return {
      score: 48,
      color: '#e5a957',
      label: L(lang, { es: 'Ruina arqueológica', en: 'Archaeological ruin', fr: 'Ruine archéologique', pt: 'Ruína arqueológica', de: 'Archäologische Ruine', ar: 'أطلال أثرية', zh: '考古遗址' }),
    };
  }
  return {
    score: 16,
    color: '#e06c6c',
    label: L(lang, { es: 'Desaparecido (hipótesis)', en: 'Lost (historical record)', fr: 'Disparu', pt: 'Desaparecido', de: 'Zerstört', ar: 'مفقود تاريخياً', zh: '已消失' }),
  };
}

function formatChronoGap(a: ArchiveWork, b: ArchiveWork, lang: Language): string {
  const diff = Math.abs(a.yearSort - b.yearSort);
  if (diff === 0) {
    return L(lang, { es: 'Coetáneas (0 años)', en: 'Contemporaneous (0 yrs)', fr: 'Contemporaines', pt: 'Coetâneas', de: 'Zeitgleich', ar: 'متزامنتان', zh: '同时期' });
  }
  const older = a.yearSort < b.yearSort ? t(a.title, lang) : t(b.title, lang);
  const shortOlder = older.length > 22 ? `${older.slice(0, 20)}…` : older;
  return L(lang, {
    es: `${diff.toLocaleString('es-ES')} años de diferencia (${shortOlder} anterior)`,
    en: `${diff.toLocaleString('en-US')} yrs apart (${shortOlder} earlier)`,
    fr: `${diff.toLocaleString('fr-FR')} ans d’écart`,
    pt: `${diff.toLocaleString('pt-PT')} anos de diferença`,
    de: `${diff.toLocaleString('de-DE')} Jahre Abstand`,
    ar: `فارق ${diff} سنة`,
    zh: `相隔 ${diff} 年`,
  });
}

export const ComparatorOverlay: React.FC<ComparatorOverlayProps> = ({
  open,
  initialIds,
  lang,
  onClose,
  onOpenWork3D,
}) => {
  const es = lang === 'es';
  const [viewMode, setViewMode] = useState<ComparatorViewMode>('duel');
  const [splitPct, setSplitPct] = useState<number>(50);
  const [sliderScope, setSliderScope] = useState<'same' | 'pair'>('same');
  const [slotIds, setSlotIds] = useState<string[]>(() =>
    initialIds.length >= 2 ? initialIds.slice(0, 3) : ['partenon', 'panteon']
  );

  React.useEffect(() => {
    if (open && initialIds.length >= 1) {
      if (initialIds.length === 1) {
        const first = initialIds[0];
        const fallback = first === 'panteon' ? 'partenon' : 'panteon';
        setSlotIds([first, fallback]);
      } else {
        setSlotIds(initialIds.slice(0, 3));
      }
    }
  }, [open, initialIds.join(',')]);

  const sortedWorks = useMemo(
    () => [...WORKS].sort((a, b) => t(a.title, lang).localeCompare(t(b.title, lang))),
    [lang]
  );

  const eraMap = useMemo(() => new Map(ERAS.map((e) => [e.id, e])), []);

  const sameWorkCandidates = useMemo(() => {
    const out: { work: ArchiveWork; beforeUrl: string; beforeLabel: string; beforeHypothetical: boolean; afterUrl: string; afterLabel: string; afterHypothetical: boolean; source: string }[] = [];
    for (const w of WORKS) {
      const plates = w.study?.plates?.filter((p) => p.src && p.src !== w.image) ?? [];
      const sec = (w.secondaryImages ?? []).filter((src) => src && src !== w.image);
      const isLost = w.conservationState === 'lost';
      if (plates.length > 0) {
        const p = plates[0];
        out.push({
          work: w,
          beforeUrl: p.src,
          beforeLabel: p.label || (es ? 'Lámina / estado documentado' : 'Documented plate'),
          beforeHypothetical: isLost || /hip[oó]t|reconstruc|conject/i.test(p.label ?? ''),
          afterUrl: w.image,
          afterLabel: `${t(w.dateLabel, lang)} · ${es ? 'Estado de archivo' : 'Archive state'}`,
          afterHypothetical: isLost,
          source: p.credit || w.sources[0] || '',
        });
      } else if (sec.length > 0) {
        out.push({
          work: w,
          beforeUrl: sec[0],
          beforeLabel: es ? 'Vista secundaria de archivo' : 'Secondary archive view',
          beforeHypothetical: isLost,
          afterUrl: w.image,
          afterLabel: `${t(w.dateLabel, lang)} · ${es ? 'Imagen principal' : 'Primary image'}`,
          afterHypothetical: isLost,
          source: w.sources[0] || '',
        });
      }
    }
    return out;
  }, [es, lang]);

  if (!open) return null;

  const works = slotIds
    .map((id) => WORKS.find((w) => w.id === id))
    .filter((w): w is ArchiveWork => Boolean(w));

  const workA = works[0] ?? WORKS[0];
  const workB = works[1] ?? WORKS[1] ?? WORKS[0];
  const activeSameState = sameWorkCandidates.find((c) => c.work.id === workA.id) ?? sameWorkCandidates[0] ?? null;

  const entries = works.map((work) => ({
    work,
    drawing: getDrawingForWork(work),
  }));

  const drawA = getDrawingForWork(workA);
  const drawB = getDrawingForWork(workB);
  const durA = parseConstructionDuration(workA);
  const durB = parseConstructionDuration(workB);
  const structA = deriveStructuralProfile(workA);
  const structB = deriveStructuralProfile(workB);
  const consA = getConservationMeta(workA.conservationState, lang);
  const consB = getConservationMeta(workB.conservationState, lang);
  const accentA = ERA_ACCENT[workA.eraId] ?? '#d4b887';
  const accentB = ERA_ACCENT[workB.eraId] ?? '#6ec9a8';

  const maxH = Math.max(...entries.map((e) => e.drawing.heightMeters), 10);
  const maxColW = entries.length <= 2 ? 420 : 340;
  const stageMaxPx = Math.floor(
    Math.min(
      290,
      ...entries.map((e) => {
        const innerH = Math.max(20, e.drawing.vbH - 16);
        const aspect = e.drawing.vbW / innerH;
        const rel = Math.max(0.05, e.drawing.heightMeters / maxH);
        return maxColW / (aspect * rel);
      }),
    ),
  );

  const setSlot = (index: number, newId: string) => {
    setSlotIds((prev) => prev.map((v, i) => (i === index ? newId : v)));
  };

  const swapPair = () => {
    setSlotIds((prev) => (prev.length >= 2 ? [prev[1], prev[0], ...prev.slice(2)] : prev));
  };

  const addThirdSlot = () => {
    if (slotIds.length >= 3) return;
    const candidate = ['santa-sofia', 'coliseo', 'partenon', 'panteon'].find((id) => !slotIds.includes(id)) ?? 'coliseo';
    setSlotIds((prev) => [...prev, candidate]);
  };

  const removeSlot = (index: number) => {
    if (slotIds.length <= 2) return;
    setSlotIds((prev) => prev.filter((_, i) => i !== index));
  };

  const distKm = haversineKm(workA, workB);
  const ratio = (
    Math.max(drawA.heightMeters, drawB.heightMeters) /
    Math.max(0.5, Math.min(drawA.heightMeters, drawB.heightMeters))
  ).toFixed(1);

  const maxPairH = Math.max(drawA.heightMeters, drawB.heightMeters, 1);
  const maxPairDur = Math.max(durA.years ?? 1, durB.years ?? 1, 1);

  const datums = [...new Map(entries.map((e) => [e.drawing.heightMeters.toFixed(1), e.drawing.heightMeters])).values()].sort(
    (a, b) => b - a
  );

  const renderMonumentCard = (work: ArchiveWork, drawing: ReturnType<typeof getDrawingForWork>, slotIdx: 0 | 1, accent: string) => {
    const era = eraMap.get(work.eraId);
    const cons = slotIdx === 0 ? consA : consB;
    return (
      <article
        className={`hq-duel-monument ${slotIdx === 0 ? 'is-left' : 'is-right'}`}
        style={{ '--mon-accent': accent } as React.CSSProperties}
        data-comparator-slot={slotIdx === 0 ? 'A' : 'B'}
      >
        <div className="hq-duel-select-bar">
          <span className="hq-duel-slot-tag">{slotIdx === 0 ? '01 · MONUMENTO A' : '02 · MONUMENTO B'}</span>
          <select
            value={work.id}
            onChange={(e) => setSlot(slotIdx, e.target.value)}
            aria-label={`${es ? 'Obra' : 'Work'} ${slotIdx + 1}`}
          >
            {sortedWorks.map((w) => (
              <option key={w.id} value={w.id}>
                {t(w.title, lang)} · {t(w.city, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="hq-duel-visual">
          <img src={work.image} alt={t(work.title, lang)} />
          <div className="hq-duel-visual-vignette" />
          <span className="hq-duel-reticle tl" />
          <span className="hq-duel-reticle tr" />
          <span className="hq-duel-reticle bl" />
          <span className="hq-duel-reticle br" />

          <div className="hq-duel-top-badges">
            {era && <span className="hq-duel-era-pill">{era.code} · {t(era.name, lang)}</span>}
            {work.unescoYear && <span className="hq-duel-badge is-gold">UNESCO {work.unescoYear}</span>}
            {work.pritzkerYear && <span className="hq-duel-badge is-cyan">PRITZKER {work.pritzkerYear}</span>}
            {work.docomomo && <span className="hq-duel-badge is-teal">DOCOMOMO</span>}
            {work.isMandatoryRecognition && <span className="hq-duel-badge is-uni">UNI</span>}
          </div>

          <div className="hq-duel-bottom-overlay">
            <div className="hq-duel-height-chip">
              <Ruler size={12} />
              <strong>{drawing.heightMeters.toFixed(1).replace('.', ',')} m</strong>
            </div>
            <h3>{t(work.title, lang)}</h3>
            <p className="hq-duel-sub">
              {t(work.architect, lang)} · {t(work.city, lang)}, {t(work.country, lang)}
            </p>
            <div className="hq-duel-meta-strip">
              <span>{t(work.dateLabel, lang)}</span>
              <span style={{ color: cons.color }}>● {cons.label}</span>
            </div>
          </div>
        </div>

        <div className="hq-duel-card-foot">
          <p className="hq-duel-summary">{t(work.summary, lang)}</p>
          <div className="hq-duel-foot-actions">
            <span className="hq-duel-coords">{work.coordinates ?? '—'}</span>
            {work.hasInteractive3D && onOpenWork3D && (
              <button
                type="button"
                className="hq-comp-3dlink"
                onClick={() => {
                  onClose();
                  onOpenWork3D(work.id);
                }}
              >
                <Box size={12} />
                <span>{es ? 'Abrir Estudio 3D ↗' : 'Open 3D Studio ↗'}</span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div
      className="hq-comp-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="HARQ Comparador Monumental VFX"
      style={{ '--accent-a': accentA, '--accent-b': accentB } as React.CSSProperties}
    >
      <div className="hq-comp-vfx-glow-a" />
      <div className="hq-comp-vfx-glow-b" />
      <div className="hq-comp-vfx-grid" />

      <header className="hq-comp-header">
        <div className="hq-comp-brand">
          <span className="hq-comp-kicker">
            <Sparkles size={12} /> HARQ · {L(lang, { es: 'COMPARADOR ARQUITECTÓNICO', en: 'ARCHITECTURAL COMPARATOR', fr: 'COMPARATEUR', pt: 'COMPARADOR', de: 'VERGLEICH', ar: 'المقارن المعماري', zh: '建筑对比实验室' })}
          </span>
          <h2>
            {viewMode === 'duel'
              ? L(lang, { es: 'Análisis Comparativo Monumental', en: 'Monumental Comparative Analysis', fr: 'Analyse Comparative Monumentale', pt: 'Análise Comparativa Monumental', de: 'Monumentale Vergleichsanalyse', ar: 'التحليل المقارن للمعالم', zh: '纪念碑全维对比分析' })
              : viewMode === 'slider'
                ? (es ? 'Comparador Antes / Después' : 'Before / After Slider')
                : (es ? 'Secciones comparadas a escala 1:1' : 'Compared sections at 1:1 scale')}
          </h2>
        </div>

        <div className="hq-comp-header-controls">
          <div className="hq-comp-mode-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'duel'}
              className={viewMode === 'duel' ? 'is-active' : ''}
              onClick={() => setViewMode('duel')}
              data-comp-mode="duel"
            >
              <Sparkles size={13} />
              <span>{es ? 'Duelo VFX' : 'VFX Duel'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'slider'}
              className={viewMode === 'slider' ? 'is-active' : ''}
              onClick={() => setViewMode('slider')}
              data-comp-mode="slider"
            >
              <ArrowLeftRight size={13} />
              <span>{es ? 'Deslizador' : 'Slider'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'sections'}
              className={viewMode === 'sections' ? 'is-active' : ''}
              onClick={() => setViewMode('sections')}
              data-comp-mode="sections"
            >
              <Ruler size={13} />
              <span>{es ? 'Secciones 1:1' : '1:1 Sections'}</span>
            </button>
          </div>

          <button type="button" className="hq-comp-close" onClick={onClose} aria-label={es ? 'Cerrar' : 'Close'}>
            <X size={20} />
          </button>
        </div>
      </header>

      {viewMode === 'duel' ? (
        <main className="hq-duel-grid" data-comparator-duel>
          {/* LEFT MONUMENT */}
          {renderMonumentCard(workA, drawA, 0, accentA)}

          {/* CENTER VFX TELEMETRY SPINE */}
          <section className="hq-duel-center" aria-label={es ? 'Telemetría comparativa' : 'Comparative telemetry'}>
            <div className="hq-duel-vs-bar">
              <div className="hq-duel-vs-pill">
                <span className="hq-duel-vs-ring" />
                <strong>VS</strong>
              </div>
              <div className="hq-duel-vs-summary">
                <span>
                  <Compass size={12} />{' '}
                  {distKm !== null
                    ? `${distKm.toLocaleString(es ? 'es-ES' : 'en-US')} km`
                    : '—'}
                </span>
                <span>{formatChronoGap(workA, workB, lang)}</span>
              </div>
              <button
                type="button"
                className="hq-duel-swap"
                onClick={swapPair}
                title={es ? 'Intercambiar A ↔ B' : 'Swap A ↔ B'}
              >
                <ArrowLeftRight size={14} />
              </button>
            </div>

            {/* 1. HEIGHT & VERTICAL SCALE */}
            <div className="hq-tele-card">
              <div className="hq-tele-head">
                <span><Ruler size={13} /> {es ? 'Altura y escala vertical' : 'Height & vertical scale'}</span>
                <em className="hq-tele-ratio">1 : {ratio}×</em>
              </div>
              <div className="hq-tele-vals">
                <strong style={{ color: accentA }}>{drawA.heightMeters.toFixed(1).replace('.', ',')} m</strong>
                <strong style={{ color: accentB }}>{drawB.heightMeters.toFixed(1).replace('.', ',')} m</strong>
              </div>
              <div className="hq-tele-dualbar">
                <div className="hq-tele-track is-left">
                  <div style={{ width: `${Math.max(8, (drawA.heightMeters / maxPairH) * 100)}%`, background: accentA }} />
                </div>
                <div className="hq-tele-track is-right">
                  <div style={{ width: `${Math.max(8, (drawB.heightMeters / maxPairH) * 100)}%`, background: accentB }} />
                </div>
              </div>
              <div className="hq-tele-caption-pair">
                <span>{es ? drawA.heightLabelEs : drawA.heightLabelEn}</span>
                <span>{es ? drawB.heightLabelEs : drawB.heightLabelEn}</span>
              </div>
            </div>

            {/* 2. CONSTRUCTION DURATION & CHRONOLOGY */}
            <div className="hq-tele-card">
              <div className="hq-tele-head">
                <span><Clock size={13} /> {es ? 'Duración de construcción' : 'Construction duration'}</span>
                <em>{es ? 'Cronología' : 'Chronology'}</em>
              </div>
              <div className="hq-tele-vals">
                <strong style={{ color: accentA }}>{es ? durA.labelEs : durA.labelEn}</strong>
                <strong style={{ color: accentB }}>{es ? durB.labelEs : durB.labelEn}</strong>
              </div>
              <div className="hq-tele-dualbar">
                <div className="hq-tele-track is-left">
                  <div style={{ width: `${Math.max(10, ((durA.years ?? 1) / maxPairDur) * 100)}%`, background: accentA }} />
                </div>
                <div className="hq-tele-track is-right">
                  <div style={{ width: `${Math.max(10, ((durB.years ?? 1) / maxPairDur) * 100)}%`, background: accentB }} />
                </div>
              </div>
              <div className="hq-tele-caption-pair">
                <span>{t(workA.dateLabel, lang)}</span>
                <span>{t(workB.dateLabel, lang)}</span>
              </div>
            </div>

            {/* 3. STRUCTURAL SYSTEM & ENGINEERING RESILIENCE */}
            <div className="hq-tele-card">
              <div className="hq-tele-head">
                <span><Shield size={13} /> {es ? 'Resistencia y sistema estructural' : 'Structural resilience & system'}</span>
                <em>{es ? 'Tectónica' : 'Tectonics'}</em>
              </div>
              <div className="hq-tele-submetric">
                <span>{es ? 'Capacidad portante' : 'Load capacity'}</span>
                <div className="hq-tele-mini-vals">
                  <b style={{ color: accentA }}>{structA.resilienceScore}</b>
                  <div className="hq-tele-dualbar is-thin">
                    <div className="hq-tele-track is-left">
                      <div style={{ width: `${structA.resilienceScore}%`, background: accentA }} />
                    </div>
                    <div className="hq-tele-track is-right">
                      <div style={{ width: `${structB.resilienceScore}%`, background: accentB }} />
                    </div>
                  </div>
                  <b style={{ color: accentB }}>{structB.resilienceScore}</b>
                </div>
              </div>
              <div className="hq-tele-submetric">
                <span>{es ? 'Eficiencia luz libre' : 'Span efficiency'}</span>
                <div className="hq-tele-mini-vals">
                  <b style={{ color: accentA }}>{structA.spanEfficiency}</b>
                  <div className="hq-tele-dualbar is-thin">
                    <div className="hq-tele-track is-left">
                      <div style={{ width: `${structA.spanEfficiency}%`, background: accentA }} />
                    </div>
                    <div className="hq-tele-track is-right">
                      <div style={{ width: `${structB.spanEfficiency}%`, background: accentB }} />
                    </div>
                  </div>
                  <b style={{ color: accentB }}>{structB.spanEfficiency}</b>
                </div>
              </div>
              <div className="hq-tele-submetric">
                <span>{es ? 'Comportamiento sísmico' : 'Seismic durability'}</span>
                <div className="hq-tele-mini-vals">
                  <b style={{ color: accentA }}>{structA.seismicScore}</b>
                  <div className="hq-tele-dualbar is-thin">
                    <div className="hq-tele-track is-left">
                      <div style={{ width: `${structA.seismicScore}%`, background: accentA }} />
                    </div>
                    <div className="hq-tele-track is-right">
                      <div style={{ width: `${structB.seismicScore}%`, background: accentB }} />
                    </div>
                  </div>
                  <b style={{ color: accentB }}>{structB.seismicScore}</b>
                </div>
              </div>
              <div className="hq-tele-text-pair">
                <p>{es ? structA.systemEs : structA.systemEn}</p>
                <p>{es ? structB.systemEs : structB.systemEn}</p>
              </div>
            </div>

            {/* 4. CONSERVATION STATE */}
            <div className="hq-tele-card">
              <div className="hq-tele-head">
                <span><Award size={13} /> {es ? 'Estado de conservación' : 'Conservation state'}</span>
                <em>{es ? 'Integridad' : 'Integrity'}</em>
              </div>
              <div className="hq-tele-vals">
                <strong style={{ color: consA.color }}>{consA.label}</strong>
                <strong style={{ color: consB.color }}>{consB.label}</strong>
              </div>
              <div className="hq-tele-dualbar">
                <div className="hq-tele-track is-left">
                  <div style={{ width: `${consA.score}%`, background: consA.color }} />
                </div>
                <div className="hq-tele-track is-right">
                  <div style={{ width: `${consB.score}%`, background: consB.color }} />
                </div>
              </div>
            </div>

            {/* 5. MATERIALS & DIMENSIONS */}
            <div className="hq-tele-card">
              <div className="hq-tele-head">
                <span><Layers size={13} /> {es ? 'Materialidad y dimensiones' : 'Materials & dimensions'}</span>
                <em>{es ? 'Especificación' : 'Specification'}</em>
              </div>
              <div className="hq-tele-text-pair">
                <div>
                  <small>{es ? 'Materiales A' : 'Materials A'}</small>
                  <p>{t(workA.materials, lang)}</p>
                  <small>{es ? 'Dimensiones A' : 'Dimensions A'}</small>
                  <p>{t(workA.dimensions, lang)}</p>
                </div>
                <div>
                  <small>{es ? 'Materiales B' : 'Materials B'}</small>
                  <p>{t(workB.materials, lang)}</p>
                  <small>{es ? 'Dimensiones B' : 'Dimensions B'}</small>
                  <p>{t(workB.dimensions, lang)}</p>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT MONUMENT */}
          {renderMonumentCard(workB, drawB, 1, accentB)}
        </main>
      ) : viewMode === 'slider' ? (
        /* INTERACTIVE BEFORE / AFTER SPLIT SLIDER */
        <main
          data-comparator-slider
          style={{
            position: 'relative',
            zIndex: 5,
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '14px 24px 20px',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={() => setSliderScope('same')}
              style={{
                padding: '6px 14px',
                borderRadius: 9999,
                border: `1px solid ${sliderScope === 'same' ? '#e4c587' : 'rgba(255,255,255,0.2)'}`,
                background: sliderScope === 'same' ? 'rgba(228,197,135,0.2)' : 'rgba(255,255,255,0.05)',
                color: sliderScope === 'same' ? '#f8e9c2' : '#cbd5e1',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {es ? 'Misma obra (archivo)' : 'Same work (archive)'}
            </button>
            <button
              type="button"
              onClick={() => setSliderScope('pair')}
              style={{
                padding: '6px 14px',
                borderRadius: 9999,
                border: `1px solid ${sliderScope === 'pair' ? '#e4c587' : 'rgba(255,255,255,0.2)'}`,
                background: sliderScope === 'pair' ? 'rgba(228,197,135,0.2)' : 'rgba(255,255,255,0.05)',
                color: sliderScope === 'pair' ? '#f8e9c2' : '#cbd5e1',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {es ? 'Obra A vs Obra B' : 'Work A vs Work B'}
            </button>
            {sliderScope === 'same' && activeSameState && (
              <select
                value={activeSameState.work.id}
                onChange={(e) => setSlot(0, e.target.value)}
                aria-label={es ? 'Seleccionar obra con registros' : 'Pick work with archive states'}
                style={{
                  padding: '6px 12px',
                  borderRadius: 9999,
                  border: '1px solid rgba(228,197,135,0.4)',
                  background: '#0f141e',
                  color: '#f5f1e6',
                  fontSize: 12,
                }}
              >
                {sameWorkCandidates.map((c) => (
                  <option key={c.work.id} value={c.work.id}>
                    {t(c.work.title, lang)} · {t(c.work.city, lang)}
                  </option>
                ))}
              </select>
            )}
          </div>

          {(() => {
            const left = sliderScope === 'same' && activeSameState
              ? {
                  url: activeSameState.beforeUrl,
                  title: t(activeSameState.work.title, lang),
                  label: activeSameState.beforeLabel,
                  hypothetical: activeSameState.beforeHypothetical,
                  source: activeSameState.source,
                }
              : {
                  url: workA.image,
                  title: t(workA.title, lang),
                  label: t(workA.dateLabel, lang),
                  hypothetical: workA.conservationState === 'lost',
                  source: workA.sources[0] || '',
                };
            const right = sliderScope === 'same' && activeSameState
              ? {
                  url: activeSameState.afterUrl,
                  title: t(activeSameState.work.title, lang),
                  label: activeSameState.afterLabel,
                  hypothetical: activeSameState.afterHypothetical,
                  source: activeSameState.work.sources[0] || '',
                }
              : {
                  url: workB.image,
                  title: t(workB.title, lang),
                  label: t(workB.dateLabel, lang),
                  hypothetical: workB.conservationState === 'lost',
                  source: workB.sources[0] || '',
                };

            return (
              <>
                <div
                  style={{
                    position: 'relative',
                    width: 'min(980px, 100%)',
                    height: 'min(520px, 60vh)',
                    borderRadius: 16,
                    overflow: 'hidden',
                    border: '1px solid rgba(228,197,135,0.45)',
                    background: '#090c12',
                    boxShadow: '0 24px 70px rgba(0,0,0,0.65)',
                    touchAction: 'none',
                    cursor: 'ew-resize',
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons !== 1) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    setSplitPct(Math.max(2, Math.min(98, ((e.clientX - rect.left) / rect.width) * 100)));
                  }}
                  onPointerDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setSplitPct(Math.max(2, Math.min(98, ((e.clientX - rect.left) / rect.width) * 100)));
                  }}
                >
                  {/* Right (after) base image */}
                  <img
                    src={right.url}
                    alt={right.title}
                    draggable={false}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      opacity: right.hypothetical ? 0.6 : 1,
                      filter: right.hypothetical ? 'grayscale(45%)' : 'none',
                    }}
                  />
                  {/* Left (before) clipped image */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                      borderRight: '2px solid #e4c587',
                    }}
                  >
                    <img
                      src={left.url}
                      alt={left.title}
                      draggable={false}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        opacity: left.hypothetical ? 0.6 : 1,
                        filter: left.hypothetical ? 'grayscale(45%)' : 'none',
                      }}
                    />
                  </div>

                  {/* Labels */}
                  <div style={{ position: 'absolute', top: 12, left: 12, padding: '5px 10px', borderRadius: 9999, background: 'rgba(10,13,20,0.86)', border: left.hypothetical ? '1px dashed #e4c587' : '1px solid rgba(255,255,255,0.2)', color: '#f8e9c2', fontSize: 11 }}>
                    <strong>{es ? 'Antes' : 'Before'}:</strong> {left.label}{left.hypothetical ? ` · ${es ? 'Hipotético (fantasma)' : 'Hypothetical (ghost)'}` : ''}
                  </div>
                  <div style={{ position: 'absolute', top: 12, right: 12, padding: '5px 10px', borderRadius: 9999, background: 'rgba(10,13,20,0.86)', border: right.hypothetical ? '1px dashed #e4c587' : '1px solid rgba(255,255,255,0.2)', color: '#f8e9c2', fontSize: 11 }}>
                    <strong>{es ? 'Después' : 'After'}:</strong> {right.label}{right.hypothetical ? ` · ${es ? 'Hipotético (fantasma)' : 'Hypothetical (ghost)'}` : ''}
                  </div>

                  {/* Draggable Handle */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: `${splitPct}%`,
                      transform: 'translate(-50%, -50%)',
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      background: 'rgba(14,18,26,0.92)',
                      border: '2px solid #e4c587',
                      color: '#f5dfb0',
                      display: 'grid',
                      placeItems: 'center',
                      boxShadow: '0 0 22px rgba(228,197,135,0.5)',
                      pointerEvents: 'none',
                    }}
                  >
                    <ArrowLeftRight size={16} />
                  </div>
                </div>

                <input
                  type="range"
                  min={2}
                  max={98}
                  value={Math.round(splitPct)}
                  onChange={(e) => setSplitPct(Number(e.target.value))}
                  aria-label={es ? 'Deslizador antes y después' : 'Before and after slider'}
                  style={{ width: 'min(520px, 90%)', accentColor: '#e4c587' }}
                />

                <p style={{ fontSize: 11, opacity: 0.72, textAlign: 'center', maxWidth: 680 }}>
                  {es
                    ? 'Solo estados e imágenes procedentes del archivo con fecha y fuente. Cualquier reconstrucción hipotética se muestra como capa fantasma translúcida, nunca como fotografía actual.'
                    : 'Only dated archive states and plates are displayed. Any hypothetical reconstruction appears as a translucent ghost layer, never as a real photo.'}
                  {left.source ? ` (${left.source})` : ''}
                </p>
              </>
            );
          })()}
        </main>
      ) : (
        /* PRESERVED 1:1 METRIC SECTIONS STAGE */
        <section className="hq-comp-stage">
          <div className="hq-comp-canvas" style={{ height: `${stageMaxPx + 44}px` }}>
            <div className="hq-comp-baseline" />
            {datums.map((h) => {
              const px = Math.max(18, (h / maxH) * stageMaxPx);
              return (
                <div key={h} className="hq-comp-datum" style={{ bottom: `${px}px` }}>
                  <span>{`${h.toFixed(1).replace('.', ',')} m`}</span>
                </div>
              );
            })}
            <div className="hq-comp-row">
              {entries.map(({ work, drawing }, idx) => {
                const innerH = Math.max(20, drawing.vbH - 16);
                const renderH = Math.max(18, (drawing.heightMeters / maxH) * stageMaxPx);
                const aspect = drawing.vbW / innerH;
                const renderW = Math.max(44, renderH * aspect);
                return (
                  <div key={`${work.id}-${idx}`} className="hq-comp-figure">
                    <svg
                      viewBox={`0 8 ${drawing.vbW} ${innerH}`}
                      style={{ height: `${renderH}px`, width: `${renderW}px` }}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.05"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      preserveAspectRatio="xMidYMax meet"
                      dangerouslySetInnerHTML={{ __html: drawing.sectionSvg }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="hq-comp-captions">
            {entries.map(({ work, drawing }, idx) => (
              <div key={`${work.id}-cap-${idx}`} className="hq-comp-col">
                <div className="hq-comp-select-row">
                  <select
                    value={work.id}
                    onChange={(e) => setSlot(idx, e.target.value)}
                    aria-label={`${es ? 'Obra' : 'Work'} ${idx + 1}`}
                  >
                    {sortedWorks.map((w) => (
                      <option key={w.id} value={w.id}>
                        {t(w.title, lang)} ({t(w.city, lang)})
                      </option>
                    ))}
                  </select>
                  {slotIds.length > 2 && (
                    <button
                      type="button"
                      className="hq-comp-rm"
                      onClick={() => removeSlot(idx)}
                      title={es ? 'Quitar' : 'Remove'}
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
                <h3>{t(work.title, lang).toUpperCase()}</h3>
                <p className="hq-comp-meta">
                  {t(work.city, lang)} · {t(work.dateLabel, lang)}
                </p>
                <p className="hq-comp-height">{es ? drawing.heightLabelEs : drawing.heightLabelEn}</p>
                {work.hasInteractive3D && onOpenWork3D && (
                  <button
                    type="button"
                    className="hq-comp-3dlink"
                    onClick={() => {
                      onClose();
                      onOpenWork3D(work.id);
                    }}
                  >
                    {es ? 'Abrir 3D ↗' : 'Open 3D ↗'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* BOTTOM QUICK MATCHUPS BAR */}
      <footer className="hq-comp-footer">
        <div className="hq-comp-presets">
          {viewMode === 'duel'
            ? DUEL_PRESETS.map((p) => (
                <button
                  key={p.ids.join('-')}
                  type="button"
                  className={workA.id === p.ids[0] && workB.id === p.ids[1] ? 'is-selected' : ''}
                  onClick={() => setSlotIds([...p.ids])}
                >
                  {es ? p.labelEs : p.labelEn}
                </button>
              ))
            : (
              <>
                {SECTION_PRESETS.map((p) => (
                  <button key={p.ids.join('-')} type="button" onClick={() => setSlotIds(p.ids)}>
                    {es ? p.labelEs : p.labelEn}
                  </button>
                ))}
                {slotIds.length < 3 && (
                  <button type="button" className="hq-comp-add" onClick={addThirdSlot}>
                    <Plus size={13} /> {es ? 'Añadir 3ª obra' : 'Add 3rd work'}
                  </button>
                )}
              </>
            )}
        </div>
      </footer>
    </div>
  );
};

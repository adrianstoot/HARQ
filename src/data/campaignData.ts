import { ERAS, WORKS } from './catalog';
import { CODEX_DIRECTORY, type CodexDirectoryItem } from './codex';
import type { ArchiveWork, EraId } from '@/types/harq';
import { getTodayDateKey, daysBetweenKeys } from './dailyChallenge';

export interface CampaignCamp {
  work: ArchiveWork;
  index: number;
  eraId: EraId;
  slides: {
    kickerEs: string;
    kickerEn: string;
    titleEs: string;
    titleEn: string;
    bodyEs: string;
    bodyEn: string;
    metaEs: string;
    metaEn: string;
  }[];
}

export interface CampaignEraRoad {
  eraId: EraId;
  code: string;
  nameEs: string;
  nameEn: string;
  periodLabel: string;
  camps: CampaignCamp[];
  boss: {
    name: string;
    roleEs: string;
    roleEn: string;
    eraLabel: string;
    portrait?: string;
    authorId?: string;
    quote?: string;
    cardGlyph: string;
    duelWorkIds: string[];
  };
}

export interface CampaignProgress {
  completedCamps: string[];
  defeatedBosses: string[];
  streak: number;
  bestStreak: number;
  lastActiveDate: string | null;
}

const STORAGE_KEY = 'harq_campaign_v1';

/** All strictly mandatory-recognition works (143 rule intact!). */
export const MANDATORY_CAMPAIGN_WORKS: ArchiveWork[] = WORKS.filter(
  (w) => w.isMandatoryRecognition && Boolean(w.image),
);

function buildCampSlides(work: ArchiveWork): CampaignCamp['slides'] {
  const titleEs = work.title.es;
  const titleEn = work.title.en ?? work.title.es;
  const cityEs = `${work.city.es}, ${work.country.es}`;
  const cityEn = `${work.city.en ?? work.city.es}, ${work.country.en ?? work.country.es}`;
  const dateEs = work.dateLabel.es;
  const dateEn = work.dateLabel.en ?? work.dateLabel.es;
  const matEs = work.materials?.es || 'Material histórico documentado en ficha.';
  const matEn = work.materials?.en || matEs;
  const sysEs = work.highlights?.[0]?.es || 'Sistema constructivo documentado en el archivo HARQ.';
  const sysEn = work.highlights?.[0]?.en || sysEs;
  const descEs = work.summary?.es || 'Monumento clave de la cronología arquitectónica.';
  const descEn = work.summary?.en || descEs;
  const dimEs = work.dimensions?.es || 'Dimensiones en revisión documental.';
  const dimEn = work.dimensions?.en || dimEs;

  return [
    {
      kickerEs: 'CAPÍTULO I · ORIGEN',
      kickerEn: 'CHAPTER I · ORIGIN',
      titleEs,
      titleEn,
      bodyEs: descEs.slice(0, 340),
      bodyEn: descEn.slice(0, 340),
      metaEs: `${cityEs} · ${dateEs}`,
      metaEn: `${cityEn} · ${dateEn}`,
    },
    {
      kickerEs: 'CAPÍTULO II · MATERIA',
      kickerEn: 'CHAPTER II · MATTER',
      titleEs: `Materialidad de ${titleEs}`,
      titleEn: `Materiality of ${titleEn}`,
      bodyEs: matEs,
      bodyEn: matEn,
      metaEs: dimEs,
      metaEn: dimEn,
    },
    {
      kickerEs: 'CAPÍTULO III · ESTRUCTURA',
      kickerEn: 'CHAPTER III · STRUCTURE',
      titleEs: 'Cómo se sostiene',
      titleEn: 'How it stands',
      bodyEs: sysEs,
      bodyEn: sysEn,
      metaEs: work.creditosImagen?.[0]
        ? `Img: ${work.creditosImagen[0].autor} · ${work.creditosImagen[0].licencia}`
        : `Archivo HARQ · ${dateEs}`,
      metaEn: work.creditosImagen?.[0]
        ? `Img: ${work.creditosImagen[0].autor} · ${work.creditosImagen[0].licencia}`
        : `HARQ Archive · ${dateEn}`,
    },
  ];
}

const PREFERRED_BOSS_BY_ERA: Partial<Record<EraId, string[]>> = {
  grecia: ['ictino', 'fidias', 'calicrates', 'mnésicles'],
  roma: ['apolodoro', 'vitruvio', 'rabirio'],
  'edad-media': ['villard', 'suger', 'arnolfo'],
  renacimiento: ['bramante', 'brunelleschi', 'palladio', 'miguel-angel'],
  barroco: ['bernini', 'borromini', 'balthasar'],
  'industrial-vanguardias': ['gaudi', 'eiffel', 'behrens', 'wright'],
  'movimiento-moderno': ['le-corbusier', 'mies', 'gropius', 'aalto', 'kahn'],
  contemporanea: ['gehry', 'zaha', 'siza', 'norman-foster', 'renzo-piano'],
};

function findCodexBoss(eraId: EraId, eraWorks: ArchiveWork[]): CodexDirectoryItem | undefined {
  const hints = PREFERRED_BOSS_BY_ERA[eraId] ?? [];
  for (const h of hints) {
    const found = CODEX_DIRECTORY.find(
      (a) => a.id.toLowerCase().includes(h) || a.name.toLowerCase().includes(h),
    );
    if (found) return found;
  }
  // Fallback honestly: find the most frequent linked architectId in this era's mandatory works
  const counts = new Map<string, number>();
  for (const w of eraWorks) {
    if (w.architectId) counts.set(w.architectId, (counts.get(w.architectId) ?? 0) + 1);
  }
  const topId = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  return topId ? CODEX_DIRECTORY.find((a) => a.id === topId) : undefined;
}

const FALLBACK_BOSS_GLYPHS: Record<string, string> = {
  'antiguedad-oriental': '⟁',
  grecia: 'Π',
  roma: 'Ω',
  'edad-media': '✦',
  renacimiento: '◈',
  barroco: '❋',
  'industrial-vanguardias': '⚙',
  'movimiento-moderno': '▦',
  contemporanea: '◇',
};

export const CAMPAIGN_ROADS: CampaignEraRoad[] = ERAS.map((era) => {
  const campsWorks = MANDATORY_CAMPAIGN_WORKS
    .filter((w) => w.eraId === era.id)
    .sort((a, b) => (a.yearSort ?? 0) - (b.yearSort ?? 0));
  if (campsWorks.length === 0) return null;

  const bossAuthor = findCodexBoss(era.id, campsWorks);
  const bossName =
    bossAuthor?.name ??
    (campsWorks.find((w) => w.architect?.es)?.architect?.es.split(',')[0].trim() || `Maestro · ${era.name.es}`);

  return {
    eraId: era.id,
    code: era.code,
    nameEs: era.name.es,
    nameEn: era.name.en ?? era.name.es,
    periodLabel: era.period?.es ?? '',
    camps: campsWorks.map((w, idx) => ({
      work: w,
      index: idx,
      eraId: era.id,
      slides: buildCampSlides(w),
    })),
    boss: {
      name: bossName,
      roleEs: bossAuthor?.keyWork?.es ?? `Gran Maestro de ${era.name.es}`,
      roleEn: bossAuthor?.keyWork?.en ?? `Master Builder · ${era.name.en ?? era.name.es}`,
      eraLabel: `${era.code} · ${era.name.es}`,
      authorId: bossAuthor?.id,
      quote: bossAuthor?.bio?.es?.slice(0, 140),
      cardGlyph: FALLBACK_BOSS_GLYPHS[era.id] ?? '♛',
      duelWorkIds: campsWorks.slice(0, Math.min(3, campsWorks.length)).map((w) => w.id),
    },
  };
}).filter(Boolean) as CampaignEraRoad[];

export interface CampaignRank {
  id: string;
  labelEs: string;
  labelEn: string;
  minCamps: number;
  glyph: string;
}

export const CAMPAIGN_RANKS: CampaignRank[] = [
  { id: 'aprendiz', labelEs: 'Aprendiz', labelEn: 'Apprentice', minCamps: 0, glyph: '◇' },
  { id: 'cantero', labelEs: 'Cantero', labelEn: 'Stonecutter', minCamps: 4, glyph: '⬡' },
  { id: 'maestro-obra', labelEs: 'Maestro de Obra', labelEn: 'Foreman', minCamps: 12, glyph: '◈' },
  { id: 'alarife', labelEs: 'Alarife', labelEn: 'Alarife', minCamps: 28, glyph: '✦' },
  { id: 'arquitecto', labelEs: 'Arquitecto', labelEn: 'Architect', minCamps: 55, glyph: '⟁' },
  { id: 'maestro-constructor', labelEs: 'Maestro Constructor', labelEn: 'Master Builder', minCamps: 95, glyph: '♛' },
];

export function getRankForCount(count: number): { current: CampaignRank; next: CampaignRank | null } {
  let idx = 0;
  for (let i = 0; i < CAMPAIGN_RANKS.length; i++) {
    if (count >= CAMPAIGN_RANKS[i].minCamps) idx = i;
  }
  return { current: CAMPAIGN_RANKS[idx], next: CAMPAIGN_RANKS[idx + 1] ?? null };
}

export function loadCampaignProgress(): CampaignProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as CampaignProgress;
  } catch { /* ignore */ }
  return {
    completedCamps: [],
    defeatedBosses: [],
    streak: 0,
    bestStreak: 0,
    lastActiveDate: null,
  };
}

function touchStreak(p: CampaignProgress): CampaignProgress {
  const today = getTodayDateKey();
  if (p.lastActiveDate === today) return p;
  const gap = p.lastActiveDate ? daysBetweenKeys(p.lastActiveDate, today) : 0;
  const streak = gap === 1 ? p.streak + 1 : 1;
  return {
    ...p,
    streak,
    bestStreak: Math.max(p.bestStreak, streak),
    lastActiveDate: today,
  };
}

export function markCampComplete(workId: string): CampaignProgress {
  const base = loadCampaignProgress();
  const next = touchStreak({
    ...base,
    completedCamps: base.completedCamps.includes(workId)
      ? base.completedCamps
      : [...base.completedCamps, workId],
  });
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  return next;
}

export function markBossDefeated(eraId: string): CampaignProgress {
  const base = loadCampaignProgress();
  const next = touchStreak({
    ...base,
    defeatedBosses: base.defeatedBosses.includes(eraId)
      ? base.defeatedBosses
      : [...base.defeatedBosses, eraId],
  });
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  return next;
}

/** Deterministic duel options strictly from the 143 mandatory-recognition catalog! */
export function buildMandatoryDuelOptions(target: ArchiveWork): ArchiveWork[] {
  const sameEra = MANDATORY_CAMPAIGN_WORKS.filter((w) => w.id !== target.id && w.eraId === target.eraId);
  const others = MANDATORY_CAMPAIGN_WORKS.filter((w) => w.id !== target.id && w.eraId !== target.eraId);
  const seed = target.id.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
  const pick = (arr: ArchiveWork[], n: number) =>
    [...arr].sort((a, b) => ((a.id.charCodeAt(0) + seed) % 17) - ((b.id.charCodeAt(0) + seed) % 17)).slice(0, n);
  const dist = [...pick(sameEra, 2), ...pick(others, 3)].slice(0, 3);
  return [target, ...dist].sort((a, b) => a.title.es.localeCompare(b.title.es));
}

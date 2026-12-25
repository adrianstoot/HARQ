import { MAPPED_WORKS, WORKS } from './catalog';
import { getWorkHeightMeters } from './architecturalDrawings';
import { HISTORICAL_WORLDS, type HistoricalWorldId } from './moroccoWorld';
import type { ArchiveWork, WorkItem } from '@/types/harq';
import type { ConqRoute } from './explorersData';

export type DailyModeId =
  | 'zoom'
  | 'city-pin'
  | 'empire-border'
  | 'conq-route'
  | 'scale-duel'
  | 'constellation';

export const DAILY_MODE_ORDER: DailyModeId[] = [
  'zoom',
  'city-pin',
  'empire-border',
  'conq-route',
  'scale-duel',
  'constellation',
];

export interface DailyModeMeta {
  id: DailyModeId;
  code: string;
  labelEs: string;
  labelEn: string;
  subtitleEs: string;
  subtitleEn: string;
}

export const DAILY_MODE_META: Record<DailyModeId, DailyModeMeta> = {
  zoom: {
    id: 'zoom',
    code: 'I · ÓPTICA',
    labelEs: 'Adivina la obra · Zoom real',
    labelEn: 'Guess the Work · Real Zoom',
    subtitleEs: 'Solo obras de obligado reconocimiento (143). Cada intento aleja el encuadre.',
    subtitleEn: 'Mandatory recognition catalog (143). Each step zooms further out.',
  },
  'city-pin': {
    id: 'city-pin',
    code: 'II · GLOBO',
    labelEs: 'Pin de ciudad histórica',
    labelEn: 'Historic City Pin',
    subtitleEs: 'Coloca el pin sobre el globo en la posición más precisa de la obra.',
    subtitleEn: 'Drop your pin on the globe closest to the monument’s verified location.',
  },
  'empire-border': {
    id: 'empire-border',
    code: 'III · FRONTERA',
    labelEs: 'Frontera de imperio',
    labelEn: 'Empire Frontier',
    subtitleEs: 'Reconoce la civilización y época cuya frontera real se traza en pantalla.',
    subtitleEn: 'Identify the empire and period drawn on the coastline-clipped map.',
  },
  'conq-route': {
    id: 'conq-route',
    code: 'IV · TRAVESÍA',
    labelEs: 'Ruta de conquistador',
    labelEn: 'Expedition Route',
    subtitleEs: 'Sigue la estela del barquito sobre hitos verificados y adivina la expedición.',
    subtitleEn: 'Follow the sailing vessel across verified waypoints to name the route.',
  },
  'scale-duel': {
    id: 'scale-duel',
    code: 'V · ESCALA',
    labelEs: 'Duelo de escala real',
    labelEn: 'Metric Scale Duel',
    subtitleEs: 'Compara la altura métrica documentada de dos edificios del catálogo.',
    subtitleEn: 'Compare the documented architectural height of two catalog works.',
  },
  constellation: {
    id: 'constellation',
    code: 'VI · CONSTELACIÓN',
    labelEs: 'Entre puntos de luz',
    labelEn: 'Find Among Lights',
    subtitleEs: 'Encuentra la obra solicitada entre las balizas luminosas del mapa.',
    subtitleEn: 'Locate the requested monument among luminous pins on the map.',
  },
};

export interface DailyCompletionEntry {
  date: string;
  mode: DailyModeId;
  completed: boolean;
  attemptsUsed: number;
  distanceKm?: number;
  token: 'MAESTRIA' | 'PRECISION' | 'EXPLORADO';
  titleSnapshot: string;
  timestamp: number;
}

export interface DailyLocalState {
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  history: Record<string, DailyCompletionEntry>;
  modesCleared: DailyModeId[];
  bestPinKm: number | null;
  localRanking: { id: string; date: string; mode: DailyModeId; label: string; score: number }[];
}

export interface DailyAchievement {
  id: string;
  glyph: string;
  titleEs: string;
  titleEn: string;
  descEs: string;
  descEn: string;
  unlocked: boolean;
}

const STORAGE_KEY = 'harq_daily_v1';

/** Local calendar date key YYYY-MM-DD (same day string for users in same zone; deterministic globally). */
export function getTodayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRecentDateKeys(count = 14): string[] {
  const out: string[] = [];
  const base = new Date();
  base.setHours(12, 0, 0, 0);
  for (let i = 0; i < count; i++) {
    const dt = new Date(base);
    dt.setDate(base.getDate() - i);
    out.push(getTodayDateKey(dt));
  }
  return out;
}

export function daysBetweenKeys(a: string, b: string): number {
  const da = new Date(`${a}T12:00:00Z`).getTime();
  const db = new Date(`${b}T12:00:00Z`).getTime();
  return Math.round((db - da) / 86_400_000);
}

/** Deterministic FNV-1a 32-bit hash */
function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Mulberry32 seeded PRNG */
export function seededRng(seedStr: string): () => number {
  let a = hashString(seedStr) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickOne<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Deterministic mode rotation for any YYYY-MM-DD key */
export function getModeForDate(dateKey: string): DailyModeId {
  const dayNum = Math.floor(new Date(`${dateKey}T12:00:00Z`).getTime() / 86_400_000);
  return DAILY_MODE_ORDER[((dayNum % DAILY_MODE_ORDER.length) + DAILY_MODE_ORDER.length) % DAILY_MODE_ORDER.length];
}

export const MANDATORY_DAILY_WORKS: ArchiveWork[] = WORKS.filter((w) => w.isMandatoryRecognition && Boolean(w.image));
export const MAPPED_DAILY_WORKS: WorkItem[] = MAPPED_WORKS.filter((w) => Number.isFinite(w.lat) && Number.isFinite(w.lng) && Boolean(w.image));

export interface EmpireQuizChallenge {
  worldId: HistoricalWorldId;
  epochId: string;
  answerLabel: string;
  options: { id: string; label: string; period: string }[];
  center: { lat: number; lng: number; zoom: number };
}

export function buildZoomChallenge(dateKey: string): {
  target: ArchiveWork;
  options: ArchiveWork[];
} {
  const rng = seededRng(`harq-zoom-${dateKey}`);
  const pool = MANDATORY_DAILY_WORKS;
  const target = pickOne(pool, rng);
  const sameEra = pool.filter((w) => w.id !== target.id && w.eraId === target.eraId);
  const others = pool.filter((w) => w.id !== target.id && w.eraId !== target.eraId);
  const distractors = [
    ...shuffleWithRng(sameEra, rng).slice(0, 2),
    ...shuffleWithRng(others, rng).slice(0, 3),
  ].slice(0, 3);
  return { target, options: shuffleWithRng([target, ...distractors], rng) };
}

export function buildCityPinChallenge(dateKey: string): { target: WorkItem } {
  const rng = seededRng(`harq-pin-${dateKey}`);
  return { target: pickOne(MAPPED_DAILY_WORKS, rng) };
}

export function buildEmpireBorderChallenge(dateKey: string): EmpireQuizChallenge {
  const rng = seededRng(`harq-emp-${dateKey}`);
  const choices: { worldId: HistoricalWorldId; epochId: string; label: string; period: string; lat: number; lng: number; zoom: number }[] = [
    { worldId: 'roma', epochId: 'ant-117ad', label: 'Imperio Romano · Trajano', period: '117 d.C.', lat: 41.5, lng: 14.0, zoom: 2.7 },
    { worldId: 'marruecos', epochId: 'ma-almohad-1195', label: 'Califato Almohade', period: '1147–1269', lat: 33.5, lng: -2.0, zoom: 3.4 },
    { worldId: 'marruecos', epochId: 'ma-saadi-1591', label: 'Sultanato Saadí · al-Mansur', period: '1549–1659', lat: 26.8, lng: -8.2, zoom: 3.2 },
    { worldId: 'espana', epochId: 'es-austrias-global', label: 'Imperio Español · Austrias', period: '1516–1648', lat: 18.0, lng: -44.0, zoom: 1.7 },
    { worldId: 'reino-unido', epochId: 'uk-1922', label: 'Imperio Británico (cénit)', period: '1922', lat: 22.0, lng: 32.0, zoom: 1.55 },
    { worldId: 'francia', epochId: 'fr-1812', label: 'Primer Imperio Francés', period: '1812', lat: 47.0, lng: 6.5, zoom: 3.2 },
    { worldId: 'al-andalus', epochId: 'al-andalus-st-2', label: 'Califato de Córdoba', period: '929–1031', lat: 38.4, lng: -4.2, zoom: 4.4 },
    { worldId: 'grecia', epochId: 'grecia-st-3', label: 'Imperio Macedonio · Alejandro', period: '323 a.C.', lat: 36.0, lng: 38.0, zoom: 2.4 },
  ];
  const valid = choices.filter((c) => HISTORICAL_WORLDS[c.worldId]?.epochs.some((e) => e.id === c.epochId));
  const picked = pickOne(valid, rng);
  const distractors = shuffleWithRng(valid.filter((c) => c.epochId !== picked.epochId), rng).slice(0, 3);
  return {
    worldId: picked.worldId,
    epochId: picked.epochId,
    answerLabel: picked.label,
    center: { lat: picked.lat, lng: picked.lng, zoom: picked.zoom },
    options: shuffleWithRng([picked, ...distractors], rng).map((o) => ({
      id: `${o.worldId}:${o.epochId}`,
      label: o.label,
      period: o.period,
    })),
  };
}

export function buildConqChallenge(dateKey: string, routes: ConqRoute[]): {
  target: ConqRoute;
  options: ConqRoute[];
  validCoords: [number, number][];
} | null {
  const usable = routes.filter(
    (r) => r.waypoints.filter((w) => Array.isArray(w.coordinates) && w.coordinates.length === 2).length >= 3,
  );
  if (usable.length < 4) return null;
  const rng = seededRng(`harq-conq-${dateKey}`);
  const target = pickOne(usable, rng);
  const distractors = shuffleWithRng(usable.filter((r) => r.id !== target.id), rng).slice(0, 3);
  const validCoords = target.waypoints
    .filter((w) => Array.isArray(w.coordinates) && w.coordinates.length === 2)
    .map((w) => w.coordinates!) as [number, number][];
  return {
    target,
    options: shuffleWithRng([target, ...distractors], rng),
    validCoords,
  };
}

export function buildScaleDuelChallenge(dateKey: string): {
  left: ArchiveWork;
  right: ArchiveWork;
  leftH: number;
  rightH: number;
  tallerId: string;
} {
  const rng = seededRng(`harq-scale-${dateKey}`);
  const pool = MAPPED_DAILY_WORKS.filter((w) => w.dimensions?.es && /\d/.test(w.dimensions.es));
  const left = pickOne(pool, rng);
  const leftH = getWorkHeightMeters(left);
  const candidates = pool.filter((w) => {
    if (w.id === left.id) return false;
    const h = getWorkHeightMeters(w);
    const diff = Math.abs(h - leftH);
    return diff >= 3 && diff <= Math.max(25, leftH * 1.4);
  });
  const right = pickOne(candidates.length > 0 ? candidates : pool.filter((w) => w.id !== left.id), rng);
  const rightH = getWorkHeightMeters(right);
  return {
    left,
    right,
    leftH,
    rightH,
    tallerId: leftH >= rightH ? left.id : right.id,
  };
}

export function buildConstellationChallenge(dateKey: string): {
  target: WorkItem;
  points: WorkItem[];
} {
  const rng = seededRng(`harq-const-${dateKey}`);
  const target = pickOne(MAPPED_DAILY_WORKS, rng);
  const nearby = [...MAPPED_DAILY_WORKS]
    .filter((w) => w.id !== target.id)
    .sort((a, b) => Math.hypot(a.lat - target.lat, a.lng - target.lng) - Math.hypot(b.lat - target.lat, b.lng - target.lng))
    .slice(0, 18);
  const decoys = shuffleWithRng(nearby, rng).slice(0, 7);
  return { target, points: shuffleWithRng([target, ...decoys], rng) };
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

export function loadDailyState(): DailyLocalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as DailyLocalState;
  } catch { /* ignore */ }
  return {
    currentStreak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
    history: {},
    modesCleared: [],
    bestPinKm: null,
    localRanking: [],
  };
}

export function recordDailyCompletion(entry: DailyCompletionEntry, isTodayChallenge: boolean): DailyLocalState {
  const state = loadDailyState();
  const next: DailyLocalState = {
    ...state,
    history: { ...state.history, [entry.date]: entry },
    modesCleared: state.modesCleared.includes(entry.mode) ? state.modesCleared : [...state.modesCleared, entry.mode],
    bestPinKm:
      entry.distanceKm !== undefined
        ? (state.bestPinKm === null ? entry.distanceKm : Math.min(state.bestPinKm, entry.distanceKm))
        : state.bestPinKm,
  };

  if (isTodayChallenge && state.lastCompletedDate !== entry.date) {
    const gap = state.lastCompletedDate ? daysBetweenKeys(state.lastCompletedDate, entry.date) : 0;
    const nextStreak = gap === 1 ? state.currentStreak + 1 : 1;
    next.currentStreak = nextStreak;
    next.bestStreak = Math.max(state.bestStreak, nextStreak);
    next.lastCompletedDate = entry.date;
  }

  const pts =
    (entry.token === 'MAESTRIA' ? 300 : entry.token === 'PRECISION' ? 220 : 140) +
    Math.max(0, (4 - entry.attemptsUsed) * 25) +
    (entry.distanceKm !== undefined ? Math.max(0, Math.round(200 - entry.distanceKm / 12)) : 0);
  const rankItem = {
    id: `${entry.date}-${entry.mode}`,
    date: entry.date,
    mode: entry.mode,
    label: entry.titleSnapshot,
    score: pts,
  };
  next.localRanking = [...state.localRanking.filter((r) => r.id !== rankItem.id), rankItem]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch { /* ignore */ }
  return next;
}

export function computeAchievements(state: DailyLocalState): DailyAchievement[] {
  const total = Object.keys(state.history).length;
  return [
    { id: 'first', glyph: '✦', titleEs: 'Primer Trazo', titleEn: 'First Stroke', descEs: 'Completa tu primer reto diario HARQ.', descEn: 'Finish your first daily challenge.', unlocked: total >= 1 },
    { id: 'streak3', glyph: '🔥', titleEs: 'Constancia · 3 Días', titleEn: '3-Day Streak', descEs: 'Mantén una racha de 3 días consecutivos.', descEn: 'Reach a 3-day streak.', unlocked: state.bestStreak >= 3 },
    { id: 'streak7', glyph: '♛', titleEs: 'Arquitecto Fiel · 7 Días', titleEn: '7-Day Streak', descEs: 'Una semana entera de exploración diaria.', descEn: 'Seven consecutive daily runs.', unlocked: state.bestStreak >= 7 },
    { id: 'zoom', glyph: '◉', titleEs: 'Ojo de Águila', titleEn: 'Eagle Eye', descEs: 'Supera un reto de Zoom real.', descEn: 'Clear a Real Zoom challenge.', unlocked: state.modesCleared.includes('zoom') },
    { id: 'pin', glyph: '⌖', titleEs: 'Precisión Cartográfica', titleEn: 'Cartographic Pin', descEs: 'Acierta un pin a menos de 250 km.', descEn: 'Land a globe pin within 250 km.', unlocked: state.bestPinKm !== null && state.bestPinKm <= 250 },
    { id: 'empire', glyph: '⛨', titleEs: 'Cronista de Imperios', titleEn: 'Empire Chronicler', descEs: 'Reconoce una frontera imperial histórica.', descEn: 'Identify a clipped empire frontier.', unlocked: state.modesCleared.includes('empire-border') },
    { id: 'conq', glyph: '⛵', titleEs: 'Piloto de Indias', titleEn: 'Voyage Navigator', descEs: 'Completa una ruta de conquistador.', descEn: 'Identify an expedition route.', unlocked: state.modesCleared.includes('conq-route') },
    { id: 'scale', glyph: '📐', titleEs: 'Escala Maestra', titleEn: 'Master of Scale', descEs: 'Resuelve un duelo métrico entre edificios.', descEn: 'Clear a metric scale duel.', unlocked: state.modesCleared.includes('scale-duel') },
  ];
}

export function buildShareText(entry: DailyCompletionEntry, streak: number, es: boolean): string {
  const mode = DAILY_MODE_META[entry.mode];
  const bar =
    entry.token === 'MAESTRIA'
      ? '🟨🟨🟨'
      : entry.token === 'PRECISION'
        ? '🟨🟨🟦'
        : '🟨🟦⬛';
  const distLine = entry.distanceKm !== undefined ? ` · ${entry.distanceKm.toLocaleString('es-ES')} km` : '';
  return [
    `HARQ · ${es ? 'Reto Diario' : 'Daily Challenge'} ${entry.date}`,
    `${mode.code} · ${es ? mode.labelEs : mode.labelEn}`,
    `${bar}  ${entry.token === 'MAESTRIA' ? (es ? 'Maestría' : 'Mastery') : entry.token === 'PRECISION' ? (es ? 'Precisión' : 'Precision') : (es ? 'Completado' : 'Explored')}${distLine}`,
    `🔥 ${es ? 'Racha' : 'Streak'}: ${streak} · ${es ? 'Let’s rebuild the world' : 'Let’s rebuild the world'}`,
  ].join('\n');
}

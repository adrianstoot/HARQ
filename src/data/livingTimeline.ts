import { MAPPED_WORKS } from './catalog';
import { HARTE_CATALOG, type HarteItem } from './harteCatalog';
import { WORLD_ERA_SNAPSHOTS, type WorldEraSnapshot } from './worldChronology';
import { parseStartYear, type ConqRoute } from './explorersData';
import type { WorkItem } from '@/types/harq';

export interface TimelineEraPolitics {
  minYear: number;
  maxYear: number;
  labelEs: string;
  labelEn: string;
  polityNoteEs: string;
  polityNoteEn: string;
  uncertaintyNoteEs: string;
  uncertaintyNoteEn: string;
}

export const TIMELINE_POLITICS_BANDS: TimelineEraPolitics[] = [
  {
    minYear: -3000,
    maxYear: -1200,
    labelEs: 'Antiguo Egipto y Edad del Bronce',
    labelEn: 'Old Kingdom & Bronze Age',
    polityNoteEs: 'Reino Antiguo y Medio de Egipto, Sumeria, Akkad y palacios minoico-micénicos.',
    polityNoteEn: 'Old & Middle Kingdom Egypt, Sumer, Akkad, and Minoan–Mycenaean palaces.',
    uncertaintyNoteEs: 'Fronteras mostradas como zonas de influencia aproximadas; desiertos del Sáhara y Arabia visibles.',
    uncertaintyNoteEn: 'Borders rendered as soft zones of influence; Sahara and Arabia remain visible.',
  },
  {
    minYear: -1199,
    maxYear: -200,
    labelEs: 'Grecia Clásica, Persia y Helenismo',
    labelEn: 'Classical Greece, Persia & Hellenism',
    polityNoteEs: 'Polis griegas (Atenas, Esparta), Imperio Aqueménida, Cartago púnica y Reinos Combatientes en China.',
    polityNoteEn: 'Greek poleis, Achaemenid Persia, Punic Carthage, and Warring States China.',
    uncertaintyNoteEs: 'Zonas fronterizas dinámicas sin líneas rígidas modernas.',
    uncertaintyNoteEn: 'Dynamic frontier zones without invented modern lines.',
  },
  {
    minYear: -199,
    maxYear: 476,
    labelEs: 'Roma Imperial y Ruta de la Seda',
    labelEn: 'Imperial Rome & Silk Road',
    polityNoteEs: 'Imperio Romano en el Mediterráneo, Imperio Parto/Sasánida, Kushán y Dinastía Han.',
    polityNoteEn: 'Roman Empire, Parthia/Sassanids, Kushan, and Han China.',
    uncertaintyNoteEs: 'El limes se indica como franja fortificada; el Sáhara interior no se pinta como provincia.',
    uncertaintyNoteEn: 'Limes rendered as a frontier band; interior Sahara left unshaded.',
  },
  {
    minYear: 477,
    maxYear: 1450,
    labelEs: 'Bizancio, Al-Ándalus, Magreb y Catedrales',
    labelEn: 'Byzantium, Al-Andalus & Gothic Europe',
    polityNoteEs: 'Califato de Córdoba, Almorávides, Almohades, Meriníes, Bizancio, Song e Imperio Jemer.',
    polityNoteEn: 'Córdoba Caliphate, Almoravids, Almohads, Byzantium, Song & Khmer Empires.',
    uncertaintyNoteEs: 'Extensión de fronteras saharianas y marcas fronterizas indicada con halo difuso.',
    uncertaintyNoteEn: 'Saharan caravan reach and marches rendered with feathered edges.',
  },
  {
    minYear: 1451,
    maxYear: 1700,
    labelEs: 'Renacimiento, Austrias y Saadíes',
    labelEn: 'Renaissance, Habsburgs & Saadians',
    polityNoteEs: 'Monarquía Hispánica, Dinastía Saadí (al-Mansur), Imperio Otomano, Safávida, Mogol y Ming.',
    polityNoteEn: 'Hispanic Monarchy, Saadian Morocco, Ottomans, Safavids, Mughals & Ming China.',
    uncertaintyNoteEs: 'Los territorios coloniales tempranos reflejan nodos portuarios y ejes de soberanía.',
    uncertaintyNoteEn: 'Early colonial reach reflects coastal nodes and corridors of control.',
  },
  {
    minYear: 1701,
    maxYear: 1880,
    labelEs: 'Ilustración, Virreinatos y Revolución Industrial',
    labelEn: 'Enlightenment & Industrial Age',
    polityNoteEs: 'Reformas borbónicas, Dinastía Alauí, Imperio Británico, Nueva Francia y Qin.',
    polityNoteEn: 'Bourbon reforms, Alawi Sultanate, British Empire, France & Qing China.',
    uncertaintyNoteEs: 'Fronteras ultramarinas con margen de incertidumbre documental.',
    uncertaintyNoteEn: 'Overseas frontiers displayed with soft uncertainty bands.',
  },
  {
    minYear: 1881,
    maxYear: 1960,
    labelEs: 'Ensanches, Vanguardias y Descolonización',
    labelEn: 'Modernism & Decolonization',
    polityNoteEs: 'Reparto colonial tardío, Guerras Mundiales, Movimiento Moderno e independencias (Marruecos 1956).',
    polityNoteEn: 'Late empires, World Wars, Modern Movement, and decolonization.',
    uncertaintyNoteEs: 'Protectorados y mandatos diferenciados de la soberanía metropolitana.',
    uncertaintyNoteEn: 'Protectorates & mandates distinguished clearly from core territory.',
  },
  {
    minYear: 1961,
    maxYear: 2026,
    labelEs: 'Arquitectura Contemporánea Global',
    labelEn: 'Contemporary Global Era',
    polityNoteEs: 'Unión Europea, Reino de Marruecos unificado (710 850 km²), arquitectura paramétrica y sostenible.',
    polityNoteEn: 'Modern international borders, sustainable and parametric architecture.',
    uncertaintyNoteEs: 'Límites actuales según Natural Earth 50m con Marruecos y Sáhara Occidental unificados.',
    uncertaintyNoteEn: 'Natural Earth 50m boundaries with unified Morocco & Western Sahara.',
  },
];

export const TIMELINE_PRESETS = [
  { year: -2500, label: '2500 a.C.' },
  { year: -447, label: '447 a.C.' },
  { year: 117, label: '117 d.C.' },
  { year: 929, label: '929' },
  { year: 1200, label: '1200' },
  { year: 1492, label: '1492' },
  { year: 1591, label: '1591' },
  { year: 1750, label: '1750' },
  { year: 1929, label: '1929' },
  { year: 2026, label: '2026' },
];

/** Safely extract approximate start year from HARTE free-text date string (e.g. "c. 443–438 a. C." -> -443). */
export function parseHarteYear(dateText: string): number | null {
  const s = dateText.toLowerCase();
  const isBC = /a\.\s*c/.test(s);
  const m = /(\d{2,4})/.exec(s);
  if (!m) return null;
  const val = Number(m[1]);
  return isBC ? -val : val;
}

export function getSnapshotForYear(year: number): WorldEraSnapshot {
  if (year >= 1980) return WORLD_ERA_SNAPSHOTS.find((s) => s.id === 'present')!;
  const historical = WORLD_ERA_SNAPSHOTS.filter((s) => s.id !== 'present');
  let best = historical[0];
  let bestDiff = Math.abs(best.year - year);
  for (const s of historical) {
    const d = Math.abs(s.year - year);
    if (d < bestDiff) {
      best = s;
      bestDiff = d;
    }
  }
  return best;
}

export function getPoliticsForYear(year: number): TimelineEraPolitics {
  return (
    TIMELINE_POLITICS_BANDS.find((b) => year >= b.minYear && year <= b.maxYear) ??
    TIMELINE_POLITICS_BANDS[TIMELINE_POLITICS_BANDS.length - 1]
  );
}

export interface SynchronizedSlice {
  year: number;
  snapshot: WorldEraSnapshot;
  politics: TimelineEraPolitics;
  builtWorks: WorkItem[];
  contemporaryWorks: WorkItem[];
  harteItems: HarteItem[];
  activeRoutes: ConqRoute[];
}

export function getSynchronizedSlice(year: number, conqRoutes: ConqRoute[]): SynchronizedSlice {
  const snapshot = getSnapshotForYear(year);
  const politics = getPoliticsForYear(year);
  const builtWorks = MAPPED_WORKS.filter((w) => w.yearSort <= year);
  const windowSpan = year < -500 ? 450 : year < 500 ? 220 : year < 1500 ? 120 : 40;
  const contemporaryWorks = builtWorks
    .filter((w) => w.yearSort >= year - windowSpan)
    .sort((a, b) => b.yearSort - a.yearSort)
    .slice(0, 6);

  const harteItems = HARTE_CATALOG.filter((h) => {
    const hy = parseHarteYear(h.fechas.texto);
    if (hy === null) return false;
    return hy <= year && hy >= year - Math.max(windowSpan * 1.6, 180);
  }).slice(0, 5);

  const activeRoutes = conqRoutes.filter((r) => {
    const sy = parseStartYear(r.dates);
    return year >= sy && year <= sy + 140;
  }).slice(0, 6);

  return { year, snapshot, politics, builtWorks, contemporaryWorks, harteItems, activeRoutes };
}

export function formatTimelineYear(year: number, es: boolean): string {
  if (year < 0) return `${Math.abs(year)} ${es ? 'a.C.' : 'BC'}`;
  if (year === 0) return es ? 'Año 1' : '1 AD';
  return year >= 1900 ? String(year) : `${year} ${es ? 'd.C.' : 'AD'}`;
}

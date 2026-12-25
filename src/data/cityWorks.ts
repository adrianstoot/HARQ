import type { WorkItem } from '@/types/harq';

/**
 * Single source of truth for "works of a city".
 * Used by the Cities carousel, the city atlases and the globe clusters so
 * every surface reports the same count (e.g. Roma = 11 everywhere;
 * Ciudad del Vaticano is its own state/city and is NOT folded into Roma).
 * Aliases are explicit and live only here.
 */
export const CITY_WORK_ALIASES: Record<string, string[]> = {
  rabat: ['rabat'],
  valencia: ['valencia'],
  barcelona: ['barcelona', 'barcelona (original en paris)', 'santa coloma de cervello'],
  roma: ['roma', 'rome'],
  vaticano: ['ciudad del vaticano', 'vatican city'],
  atenas: ['atenas', 'athens'],
  marrakech: ['marrakech'],
  fez: ['fez', 'fes'],
  paris: ['paris', 'poissy'],
  estambul: ['estambul', 'istanbul'],
  florencia: ['florencia', 'florence'],
  volubilis: ['volubilis'],
};

export const normCityName = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const ALIAS_TO_CITY = new Map<string, string>(
  Object.entries(CITY_WORK_ALIASES).flatMap(([cityId, aliases]) =>
    aliases.map((alias) => [normCityName(alias), cityId] as const),
  ),
);

/** Canonical city id for a work, or its normalized city name if unlisted. */
export function canonicalCityId(work: Pick<WorkItem, 'city'>): string {
  return (
    ALIAS_TO_CITY.get(normCityName(work.city.es)) ??
    ALIAS_TO_CITY.get(normCityName(work.city.en)) ??
    normCityName(work.city.es)
  );
}

export function worksForCity(cityId: string, works: WorkItem[]): WorkItem[] {
  return works
    .filter((w) => canonicalCityId(w) === cityId)
    .sort((a, b) => a.yearSort - b.yearSort);
}

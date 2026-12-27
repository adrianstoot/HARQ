import type { AppSettings, ArchiveWork } from '@/types/harq';
import { ERAS } from '@/data/catalog';
import { t } from '@/data/translations';
import { WORLD_RIVERS, WORLD_MOUNTAIN_RANGES } from '@/data/worldGeography';
import { CURATED_COUNTRY_FACTS } from '@/data/countryFacts';
import capitals from '@/data/worldCapitals.json';
import { WORLD_ERA_SNAPSHOTS } from '@/data/worldChronology';
import { loadSpainConquistadores } from '@/data/explorersData';
import { computeRouteStats } from '@/data/voyage';
import { choices, shuffle, type QuizQuestion } from './quizChallenges';

type Language = AppSettings['lang'];
const format = (n: number, es: boolean) => n.toLocaleString(es ? 'es-ES' : 'en-US');
const sample = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

export function atlasDeck(lang: Language): QuizQuestion[] {
  const es = lang === 'es';
  const countries = shuffle(Object.values(CURATED_COUNTRY_FACTS).filter((c) => c.areaKm2 > 0));
  const cities = shuffle(capitals.filter((c) => c.role === 'capital' && CURATED_COUNTRY_FACTS[c.code]));
  const rivers = shuffle(WORLD_RIVERS);
  const ranges = shuffle(WORLD_MOUNTAIN_RANGES);
  return Array.from({ length: 16 }, (_, index): QuizQuestion => {
    const row = Math.floor(index / 4);
    if (index % 4 === 0) {
      const city = cities[row];
      const country = CURATED_COUNTRY_FACTS[city.code];
      const name = new Intl.DisplayNames([es ? 'es' : 'en'], { type: 'region' }).of(city.code)
        ?? (es ? country.nameEs : country.nameEn);
      const solution = t(city.name, lang);
      return {
        badge: es ? 'Capitales' : 'Capitals', solution,
        prompt: es ? '¿Cuál es la capital de ' + name + '?' : 'What is the capital of ' + name + '?',
        answers: choices(solution, cities.map((c) => t(c.name, lang))), points: [[city.lng, city.lat]],
        hint: (es ? 'Primera letra · ' : 'First letter · ') + solution[0],
        meta: name, summary: city.lat.toFixed(2) + '° / ' + city.lng.toFixed(2) + '° · WGS84',
      };
    }
    if (index % 4 === 1) {
      const river = rivers[row];
      const solution = t(river.name, lang);
      return {
        badge: es ? 'Cuencas' : 'River basins', solution,
        prompt: (es ? '¿Qué río desemboca aquí? ' : 'Which river has this mouth? ') + t(river.mouth, lang),
        answers: choices(solution, rivers.map((r) => t(r.name, lang))), points: river.coords,
        hint: (es ? 'Nacimiento · ' : 'Source · ') + t(river.source, lang),
        meta: format(river.lengthKm, es) + ' km · ' + format(river.basinKm2, es) + ' km²',
        summary: t(river.archNote, lang),
      };
    }
    if (index % 4 === 2) {
      const range = ranges[row];
      const solution = t(range.name, lang);
      return {
        badge: es ? 'Cordilleras' : 'Mountain ranges', solution,
        prompt: es ? '¿En qué cordillera se sitúa ' + range.peakName + '?' : 'Which range includes ' + range.peakName + '?',
        answers: choices(solution, ranges.map((r) => t(r.name, lang))), points: range.coords,
        hint: format(range.maxElevM, es) + ' m', meta: range.peakName + ' · ' + format(range.maxElevM, es) + ' m',
        summary: t(range.period, lang),
      };
    }
    const group = countries.slice(row * 4, row * 4 + 4).sort((a, b) => b.areaKm2 - a.areaKm2);
    const names = group.map((c) => es ? c.nameEs : c.nameEn);
    return {
      badge: 'True Size', prompt: es ? '¿Qué país tiene más superficie?' : 'Which country has the largest area?',
      solution: names[0], answers: shuffle(names),
      points: cities.filter((city) => group.some((c) => c.iso === city.code)).map((c) => [c.lng, c.lat]),
      hint: '≈ ' + format(group[0].areaKm2, es) + ' km²', meta: format(group[0].areaKm2, es) + ' km²',
      summary: group.map((c, i) => names[i] + ' · ' + format(c.areaKm2, es) + ' km²').join(' / '),
    };
  });
}

export async function expeditionsDeck(lang: Language): Promise<QuizQuestion[]> {
  const es = lang === 'es';
  const data = await loadSpainConquistadores();
  const routes = shuffle((data?.routes ?? []).filter((r) => /marítim/i.test(r.type))
    .map((route) => ({ route, ...computeRouteStats(route) })).filter((r) => r.totalKm > 0));
  if (routes.length < 4) throw new Error('No route data');
  const km = (distance: number) => format(distance, es) + ' km';
  return Array.from({ length: 16 }, (_, index): QuizQuestion => {
    const { route, totalKm, legs } = routes[index % routes.length];
    const distance = Math.floor(index / routes.length) % 2 === 0;
    const year = route.dates.slice(0, 4);
    const solution = distance ? km(totalKm) : year;
    return {
      badge: distance ? (es ? 'Distancia estimada' : 'Estimated distance') : (es ? 'Expediciones' : 'Expeditions'),
      prompt: route.title + (distance ? (es ? ' · ¿Cuánto mide la ruta del atlas?' : ' · How long is the atlas route?')
        : (es ? ' · ¿En qué año comenzó?' : ' · Which year did it start?')),
      solution, answers: choices(solution, routes.map((r) => distance ? km(r.totalKm) : r.route.dates.slice(0, 4))),
      points: legs.flatMap((leg) => leg.points),
      hint: distance ? (es ? 'Más de ' : 'More than ') + km(Math.floor(totalKm * 0.9))
        : (es ? 'Década de ' : 'Decade · ') + year.slice(0, 3) + '0',
      meta: route.dates + ' · ≈ ' + km(totalKm), summary: route.summary,
    };
  });
}

export function chronologyDeck(works: ArchiveWork[], lang: Language): QuizQuestion[] {
  const es = lang === 'es';
  const eras = ERAS.filter((e) => works.some((w) => w.eraId === e.id));
  const periods = shuffle(WORLD_ERA_SNAPSHOTS.filter((era) => era.realms.length > 1));
  const questions = shuffle(works.filter((w) => Number.isFinite(w.yearSort)));
  return Array.from({ length: 16 }, (_, index): QuizQuestion => {
    if (index % 3 === 1) {
      const epoch = periods[Math.floor(index / 3)];
      const pair = shuffle(epoch.realms).slice(0, 2);
      const solution = t(epoch.shortLabel, lang);
      return {
        badge: es ? 'Imperios' : 'Empires', solution,
        prompt: (es ? '¿En qué mapa coinciden estos territorios? ' : 'Which map shows both territories? ') + pair.map((r) => t(r.name, lang)).join(' · '),
        answers: choices(solution, periods.map((p) => t(p.shortLabel, lang))),
        points: pair.map((r) => [r.labelLng, r.labelLat]),
        hint: t(epoch.dateBadge, lang), meta: t(epoch.title, lang), summary: t(epoch.summary, lang),
      };
    }
    const work = questions[index];
    const period = eras.find((era) => era.id === work.eraId)!;
    const info = {
      visualSrc: work.image, linkedWork: work, meta: t(work.title, lang) + ' · ' + t(work.dateLabel, lang),
      summary: t(work.summary, lang), hint: t(period.structuralKey, lang),
    };
    if (index % 3 === 2) {
      const solution = t(period.name, lang);
      return {
        ...info, badge: es ? 'Corrientes' : 'Movements', solution,
        prompt: es ? '¿En qué periodo del catálogo se incluye esta obra?' : 'Which catalogue period includes this work?',
        answers: choices(solution, eras.map((e) => t(e.name, lang))),
      };
    }
    const before = index % 2 === 0;
    const pool = shuffle(questions.filter((w) => Math.abs(w.yearSort - work.yearSort) >= 20));
    const earlier = pool.filter((w) => w.yearSort < work.yearSort);
    const later = pool.filter((w) => w.yearSort > work.yearSort);
    const first = earlier.length >= 1 && later.length >= 3 && (before || earlier.length < 3);
    const candidates = first ? earlier : later;
    if (candidates.length && (first ? later : earlier).length >= 3) {
      const answer = sample(candidates);
      const solution = t(answer.title, lang);
      return {
        ...info, badge: es ? 'Antes / Después' : 'Before / After', solution,
        linkedWork: answer, meta: t(answer.dateLabel, lang) + ' · ' + info.meta,
        summary: t(answer.summary, lang),
        prompt: (first ? (es ? '¿Qué obra es anterior a ' : 'Which work predates ') : (es ? '¿Qué obra es posterior a ' : 'Which work follows ')) + t(work.title, lang) + '?',
        answers: choices(solution, (first ? later : earlier).map((w) => t(w.title, lang))),
      };
    }
    const solution = t(work.dateLabel, lang);
    return {
      ...info, badge: es ? 'Datación' : 'Dates', solution,
      prompt: es ? '¿Qué fecha asigna el catálogo a esta obra?' : 'How does the catalogue date this work?',
      answers: choices(solution, pool.map((w) => t(w.dateLabel, lang))),
    };
  });
}

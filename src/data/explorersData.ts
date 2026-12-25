import type { Feature, FeatureCollection, LineString, Point } from 'geojson';
import type { HistoricalWorldId } from './moroccoWorld';

export interface ConqWaypoint {
  name_historic: string;
  name_modern: string;
  date: string;
  event_type: string;
  coordinates: [number, number] | null;
  coordinates_status: string;
  certainty: string;
  notes?: string;
  indigenous_name_or_people?: string;
}

export interface ConqSegment {
  seq: number;
  from: string;
  to: string;
  mode: string;
  certainty: string;
  geometry: string;
  notes?: string;
}

export interface ConqRoute {
  id: string;
  title: string;
  protagonists: string;
  dates: string;
  type: string;
  summary: string;
  indigenous_perspective: string;
  violence_and_consequences: string;
  foundations?: string[];
  places_taken_or_subjugated?: string[];
  source_ids: string[];
  waypoints: ConqWaypoint[];
  segments: ConqSegment[];
}

export interface ConqSource {
  id: string;
  title?: string;
  citation?: string;
  url?: string;
}

export interface ConqEmpireLayer {
  id: string;
  name: string;
  date_cutoff: string;
  capital: string;
  coordinates: [number, number] | null;
  extent_description: string;
  note: string;
}

export interface ConqDataset {
  meta?: Record<string, unknown>;
  sources: ConqSource[];
  empire_layers: ConqEmpireLayer[];
  routes: ConqRoute[];
}

let cachedSpain: ConqDataset | null = null;
let loadingSpain: Promise<ConqDataset | null> | null = null;

export function loadSpainConquistadores(): Promise<ConqDataset | null> {
  if (cachedSpain) return Promise.resolve(cachedSpain);
  if (loadingSpain) return loadingSpain;
  loadingSpain = fetch('assets/geo/conquistadores/rutas.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((d: ConqDataset | null) => {
      cachedSpain = d;
      loadingSpain = null;
      return d;
    })
    .catch(() => {
      loadingSpain = null;
      return null;
    });
  return loadingSpain;
}

export function getCachedSpainConquistadores(): ConqDataset | null {
  return cachedSpain;
}

export function parseStartYear(dateStr: string): number {
  const m = /(\d{4})/.exec(dateStr);
  return m ? Number(m[1]) : 1492;
}

/** Build certainty-coded GeoJSON corridors (alta=solid, media=dashed, baja=dotted; skips null waypoints!). */
export function buildConqGeoJSON(
  routes: ConqRoute[],
  maxYear: number,
  activeRouteId?: string | null,
): { lines: FeatureCollection<LineString>; points: FeatureCollection<Point> } {
  const lines: Feature<LineString>[] = [];
  const points: Feature<Point>[] = [];

  for (const route of routes) {
    if (activeRouteId && route.id !== activeRouteId) continue;
    const startY = parseStartYear(route.dates);
    if (startY > maxYear) continue;

    const validWps = route.waypoints.filter((w) => Array.isArray(w.coordinates) && w.coordinates.length === 2);
    for (let i = 0; i < route.waypoints.length; i++) {
      const wp = route.waypoints[i];
      if (!wp.coordinates || parseStartYear(wp.date || route.dates) > maxYear) continue;
      points.push({
        type: 'Feature',
        properties: {
          routeId: route.id,
          name: wp.indigenous_name_or_people ? `${wp.indigenous_name_or_people} · ${wp.name_historic}` : wp.name_historic,
          date: wp.date,
          event: wp.event_type,
          certainty: wp.certainty,
        },
        geometry: { type: 'Point', coordinates: wp.coordinates },
      });
    }

    // Build segments between consecutive valid coords within date cutoff
    const visibleCoords: [number, number][] = [];
    for (const wp of validWps) {
      if (parseStartYear(wp.date || route.dates) <= maxYear) {
        visibleCoords.push(wp.coordinates!);
      }
    }
    if (visibleCoords.length >= 2) {
      const segCert = route.segments?.[0]?.certainty ?? 'media';
      // Split dateline crossing gently so Magallanes/Legazpi don't wrap across Earth incorrectly
      let chunk: [number, number][] = [visibleCoords[0]];
      for (let i = 1; i < visibleCoords.length; i++) {
        const prev = visibleCoords[i - 1];
        const curr = visibleCoords[i];
        if (Math.abs(curr[0] - prev[0]) > 180) {
          if (chunk.length >= 2) {
            lines.push({
              type: 'Feature',
              properties: { routeId: route.id, title: route.title, certainty: segCert, mode: route.type },
              geometry: { type: 'LineString', coordinates: chunk },
            });
          }
          chunk = [curr];
        } else {
          chunk.push(curr);
        }
      }
      if (chunk.length >= 2) {
        lines.push({
          type: 'Feature',
          properties: { routeId: route.id, title: route.title, certainty: segCert, mode: route.type },
          geometry: { type: 'LineString', coordinates: chunk },
        });
      }
    }
  }

  return {
    lines: { type: 'FeatureCollection', features: lines },
    points: { type: 'FeatureCollection', features: points },
  };
}

/** Curated historical voyage summaries for other maritime empires (British, French, Portuguese & Dutch VOC). */
export interface ForeignExpedition {
  id: string;
  worldId: HistoricalWorldId | 'holanda';
  year: number;
  dates: string;
  title: string;
  captain: string;
  summary: string;
  consequence: string;
  coords: [number, number][];
}

export const OTHER_EMPIRE_EXPEDITIONS: ForeignExpedition[] = [
  // Portugal (STRICTLY open-ocean waypoints!)
  {
    id: 'pt-da-gama',
    worldId: 'portugal',
    year: 1497,
    dates: '1497–1499',
    title: 'Vasco da Gama · Ruta del Cabo a la India',
    captain: 'Vasco da Gama',
    summary: 'Lisboa – Cabo Verde – Atlántico Sur – Cabo de Buena Esperanza – Canal de Mozambique – Mombasa – Calicut.',
    consequence: 'Apertura de la ruta marítima directa europea hacia el océano Índico y establecimiento de feitorias armadas.',
    coords: [[-10.2, 38.6], [-24.5, 16.0], [-18.0, -8.0], [10.0, -35.5], [18.5, -36.5], [27.0, -35.5], [34.5, -26.0], [42.0, -14.0], [41.5, -3.5], [60.0, 5.5], [74.5, 11.2]],
  },
  {
    id: 'pt-cabral',
    worldId: 'portugal',
    year: 1500,
    dates: '1500',
    title: 'Pedro Álvares Cabral · Brasil',
    captain: 'Pedro Álvares Cabral',
    summary: 'Lisboa – Cabo Verde – Porto Seguro (Bahía) – Cabo de Buena Esperanza – Calicut.',
    consequence: 'Llegada portuguesa al litoral de los pueblos tupí (Vera Cruz / Brasil) y posterior colonización azucarera.',
    coords: [[-10.2, 38.6], [-25.0, 15.0], [-36.5, -16.2], [-25.0, -30.0], [18.5, -36.5], [27.0, -35.5], [40.0, -22.0], [56.0, 4.0], [74.5, 11.2]],
  },
  // Reino Unido (STRICTLY open-ocean!)
  {
    id: 'uk-drake',
    worldId: 'reino-unido',
    year: 1577,
    dates: '1577–1580',
    title: 'Francis Drake · Circunnavegación',
    captain: 'Francis Drake',
    summary: 'Plymouth – Atlántico – Cabo de Hornos – Pacífico – California – Molucas.',
    consequence: 'Impulsó la expansión marítima inglesa y el desafío al monopolio ibérico en el Pacífico.',
    coords: [[-5.5, 49.6], [-24.0, 20.0], [-30.0, -8.0], [-42.0, -25.0], [-56.0, -40.0], [-64.0, -56.2], [-69.5, -56.8], [-76.5, -54.0], [-78.0, -46.0], [-86.0, -18.0], [-125.0, 36.0]],
  },
  {
    id: 'uk-cook',
    worldId: 'reino-unido',
    year: 1768,
    dates: '1768–1771',
    title: 'James Cook · Endeavour (Pacífico Sur)',
    captain: 'James Cook',
    summary: 'Plymouth – Atlántico – Cabo de Hornos – Tahití – Nueva Zelanda – Sídney.',
    consequence: 'Cartografía europea de Nueva Zelanda y Australia; inicio del desplazamiento de pueblos maoríes y aborígenes.',
    coords: [[-5.5, 49.6], [-24.5, 29.0], [-28.5, -8.5], [-40.0, -24.0], [-58.0, -48.0], [-64.5, -56.8], [-70.0, -57.2], [-108.0, -40.0], [-149.4, -18.2], [176.8, -33.2], [153.2, -33.8]],
  },
  // Francia
  {
    id: 'fr-cartier',
    worldId: 'francia',
    year: 1534,
    dates: '1534–1536',
    title: 'Jacques Cartier · Río San Lorenzo',
    captain: 'Jacques Cartier',
    summary: 'Saint-Malo – Atlántico Norte – Terranova – Golfo de San Lorenzo – Quebec.',
    consequence: 'Cimiento de Nueva Francia sobre territorio iroqués y algonquino.',
    coords: [[-4.8, 48.8], [-25.0, 49.0], [-48.0, 45.2], [-58.5, 45.5], [-60.5, 47.4], [-61.8, 48.6], [-63.2, 48.7], [-64.0, 49.6], [-66.5, 49.6]],
  },
  {
    id: 'fr-lasalle',
    worldId: 'francia',
    year: 1682,
    dates: '1679–1682',
    title: 'Cavelier de La Salle · Cuenca del Misisipi',
    captain: 'René-Robert Cavelier de La Salle',
    summary: 'Grandes Lagos – Río Illinois – Delta del Misisipi (Luisiana).',
    consequence: 'Reclamación francesa de la Luisiana a lo largo de territorios nativos del Misisipi.',
    coords: [[-79.3, 43.6], [-87.6, 41.8], [-90.07, 29.95]],
  },
  // Holanda / VOC (STRICTLY open-ocean!)
  {
    id: 'nl-voc',
    worldId: 'holanda',
    year: 1602,
    dates: '1602–1642',
    title: 'VOC Neerlandesa · Ruta de las Especias y Batavia',
    captain: 'Jan Pieterszoon Coen / Abel Tasman',
    summary: 'Ámsterdam – Canal de la Mancha – Atlántico – Cabo de Buena Esperanza – Índico – Batavia (Yakarta).',
    consequence: 'Monopolio comercial holandés en las Indias Orientales con conquista directa de las islas de las especias (Banda).',
    coords: [[2.5, 51.6], [0.0, 50.2], [-6.5, 49.2], [-15.0, 42.0], [-22.0, 14.0], [-14.0, -14.0], [18.5, -36.5], [56.0, -34.0], [92.0, -20.0], [98.0, -10.5], [105.5, -6.2]],
  },
];

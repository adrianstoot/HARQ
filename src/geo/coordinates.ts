import proj4 from 'proj4';
import type { WorkItem } from '@/types/harq';

export type Point = { lat: number; lng: number };
export type Zone = { zone: number; hemisphere: 'N' | 'S' };
export type UTM = Zone & { east: number; north: number };
export type Location = { point: Point; source: 'centre' | 'map' | 'input' | 'file' | 'catalog'; work?: WorkItem };

// Coordinates checked against the local OpenFreeMap extract (OSM, 2026-12-14).
// The wall and medina use a representative landmark, not an area centroid.
const osmRabat: Record<string, string> = {
  'chellah-sala': 'Forum', 'kasbah-udayas': 'Kasbah des Oudayas',
  'chellah-merini': 'The Marinid Necropolis', 'muralla-andalusi': 'Bab Chellah',
  'medina-rabat': 'Grande Mosquée', 'mausoleo-mohammed-v': 'Mausolée Mohammed V',
  'gran-teatro-rabat': 'Théâtre royal de Rabat',
};

export function pointSource(work: WorkItem) {
  if (osmRabat[work.id]) return {
    name: '© OpenStreetMap · ' + osmRabat[work.id],
    url: 'https://www.openstreetmap.org/?mlat=' + work.lat + '&mlon=' + work.lng + '#map=18/' + work.lat + '/' + work.lng,
  };
  if (['bab-el-had', 'bab-oudaia', 'bab-er-rouah'].includes(work.id)) {
    const url = work.sources.find(s => s.startsWith('ATARAL ·'))?.match(/https:\/\/\S+/)?.[0];
    if (url) return { name: 'Atlas de Arquitectura Almohade', url };
  }
  return undefined;
}

export function validPoint(p: Point) {
  return Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;
}

export function readNumber(raw: string) {
  const clean = raw.trim().replace(',', '.').replace('−', '-');
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(clean) ? Number(clean) : NaN;
}

export function zoneFor({ lat, lng }: Point): Zone | null {
  if (!validPoint({ lat, lng }) || lat < -80 || lat > 84) return null;
  let zone = Math.min(60, Math.floor((lng + 180) / 6) + 1);
  // UTM grid zone exceptions for south-west Norway and Svalbard.
  if (lat >= 56 && lat < 64 && lng >= 3 && lng < 12) zone = 32;
  if (lat >= 72 && lng >= 0 && lng < 42) zone = lng < 9 ? 31 : lng < 21 ? 33 : lng < 33 ? 35 : 37;
  return { zone, hemisphere: lat < 0 ? 'S' : 'N' };
}

export const epsg = ({ zone, hemisphere }: Zone) => 'EPSG:' + ((hemisphere === 'N' ? 32600 : 32700) + zone);

// Proj4js and GeoJSON use [longitude, latitude]. Form fields use explicit labels.
export function toUTM(point: Point): UTM | null {
  const crs = zoneFor(point);
  if (!crs) return null;
  const [east, north] = proj4('EPSG:4326', epsg(crs), [point.lng, point.lat]);
  return { ...crs, east, north };
}

export function fromUTM(u: UTM): Point | null {
  if (!Number.isInteger(u.zone) || u.zone < 1 || u.zone > 60 || !['N','S'].includes(u.hemisphere)
    || !(u.east >= 100000 && u.east <= 900000 && u.north >= 0 && u.north <= 10000000)) return null;
  const [lng, lat] = proj4(epsg(u), 'EPSG:4326', [u.east, u.north]);
  // Reject ambiguous entries outside the chosen grid zone. Allow metre rounding at boundaries.
  for (const dy of [0, -0.00001, 0.00001]) {
    for (const dx of [0, -0.00001, 0.00001]) {
      const probe = { lat: lat + dy, lng: lng + dx };
      const actual = zoneFor(probe);
      if (actual && epsg(actual) === epsg(u)) return { lat, lng };
    }
  }
  return null;
}

export function formatDMS(value: number, axis: 'lat' | 'lng') {
  const units = Math.round(Math.abs(value) * 360000);
  const hemisphere = axis === 'lat' ? (value < 0 ? 'S' : 'N') : (value < 0 ? 'W' : 'E');
  return Math.floor(units / 360000) + '°' + Math.floor(units / 6000 % 60) + '′' + (units % 6000 / 100).toFixed(2) + '″ ' + hemisphere;
}

export function geographicLabel(p: Point) {
  return Math.abs(p.lat) + '° ' + (p.lat < 0 ? 'S' : 'N') + ', ' + Math.abs(p.lng) + '° ' + (p.lng < 0 ? 'W' : 'E');
}

/** Independent consistency check, allowing half the last reported unit for rounding. */
export function labelStatus(work: Pick<WorkItem, 'coordinates' | 'lat' | 'lng'>) {
  const pairs = [...work.coordinates.matchAll(/(\d+(?:\.\d+)?)°\s*(?:(\d+)′(\d+(?:\.\d+)?)″)?\s*([NSEWO])/g)];
  if (pairs.length !== 2 || !/[NS]/.test(pairs[0][4]) || !/[EWO]/.test(pairs[1][4])) return 'unknown';
  const matches = pairs.every(([, degrees, minutes, seconds, dir], i) => {
    const sign = /[SWO]/.test(dir) ? -1 : 1;
    const value = Number(degrees) + (Number(minutes) || 0) / 60 + (Number(seconds) || 0) / 3600;
    const digits = (seconds ?? degrees).split('.')[1]?.length ?? 0;
    const tolerance = 0.5 * 10 ** -digits / (seconds ? 3600 : 1);
    return Math.abs(value * sign - (i ? work.lng : work.lat)) <= tolerance + 1e-10;
  });
  return matches ? 'ok' : 'review';
}

export function asGeoJSON({ point, work, source }: Location) {
  return {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [point.lng, point.lat] },
    properties: { source, workId: work?.id, title: work?.title.es, attribution: work && pointSource(work),
      accuracyMetres: null, labelStatus: work && labelStatus(work) },
  };
}

export function readPoint(data: any): Point | null {
  if (data?.crs) return null;
  const g = data?.type === 'Feature' ? data.geometry : data;
  if (g?.type !== 'Point' || g.crs || !Array.isArray(g.coordinates)) return null;
  const [lng, lat] = g.coordinates;
  return validPoint({ lng, lat }) ? { lng, lat } : null;
}

/** Fixed local lattice in the selected UTM projection, sampled back into WGS 84. */
export function gridAround(u: UTM, spacing: number): GeoJSON.MultiLineString {
  const convert = proj4(epsg(u), 'EPSG:4326');
  const coordinates: number[][][] = [];
  const e = Math.round(u.east / spacing) * spacing;
  const n = Math.round(u.north / spacing) * spacing;
  for (let k = -10; k <= 10; k++) {
    for (const vertical of [true,false]) {
      const line: number[][] = [];
      for (let j = -10; j <= 10; j++) {
        const [lng, lat] = convert.forward([e + (vertical ? k : j) * spacing, n + (vertical ? j : k) * spacing]);
        const crs = zoneFor({ lng, lat });
        if (crs && epsg(crs) === epsg(u)) line.push([lng, lat]);
      }
      if (line.length > 1) coordinates.push(line);
    }
  }
  return { type: 'MultiLineString', coordinates };
}

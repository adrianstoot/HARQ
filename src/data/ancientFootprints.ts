import type { Feature, FeatureCollection, Polygon } from 'geojson';

import { RHODES_ANCHOR } from '@/geo/rhodes';

export type GhostOverlayMode = '3d' | '2d' | 'off';

/**
 * Converts local architectural plan offsets (dx meters East, dy meters North) around a GPS center
 * into an exact GeoJSON Polygon ring, optionally rotated by angleDeg clockwise from North.
 */
function rectPoly(
  lat: number,
  lng: number,
  widthM: number,
  depthM: number,
  angleDeg = 0,
): [number, number][] {
  const mPerDegLat = 111320;
  const mPerDegLng = 111320 * Math.cos((lat * Math.PI) / 180);
  const hw = widthM / 2;
  const hd = depthM / 2;
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const corners: [number, number][] = [
    [-hw, -hd],
    [hw, -hd],
    [hw, hd],
    [-hw, hd],
    [-hw, -hd],
  ];

  return corners.map(([x, y]) => {
    const rx = x * cos - y * sin;
    const ry = x * sin + y * cos;
    return [Number((lng + rx / mPerDegLng).toFixed(7)), Number((lat + ry / mPerDegLat).toFixed(7))];
  });
}

function regularPoly(
  lat: number,
  lng: number,
  radiusM: number,
  sides: number,
  angleDeg = 0,
): [number, number][] {
  const mPerDegLat = 111320;
  const mPerDegLng = 111320 * Math.cos((lat * Math.PI) / 180);
  const ring: [number, number][] = [];
  for (let i = 0; i <= sides; i++) {
    const theta = ((i % sides) / sides) * Math.PI * 2 + (angleDeg * Math.PI) / 180;
    const rx = radiusM * Math.cos(theta);
    const ry = radiusM * Math.sin(theta);
    ring.push([Number((lng + rx / mPerDegLng).toFixed(7)), Number((lat + ry / mPerDegLat).toFixed(7))]);
  }
  return ring;
}

function makeTier(
  workId: string,
  tierName: string,
  ring: [number, number][],
  base: number,
  height: number,
  color: string,
  isBaseFootprint = false,
): Feature<Polygon> {
  return {
    type: 'Feature',
    properties: {
      workId,
      tierName,
      base,
      height,
      color,
      isBaseFootprint,
    },
    geometry: {
      type: 'Polygon',
      coordinates: [ring],
    },
  };
}

export const VANISHED_WONDER_IDS = new Set([
  'jardines-babilonia',
  'templo-artemisa',
  'estatua-zeus-olimpia',
  'mausoleo-halicarnaso',
  'coloso-rodas',
  'faro-alejandria',
]);

/**
 * Exact-scale non-destructive GeoJSON architectural ghost/shadow volumes for the
 * 6 vanished Ancient Wonders of the World projected onto live ESRI satellite imagery.
 */
export function buildAncientWondersGhostGeoJSON(): FeatureCollection<Polygon> {
  const features: Feature<Polygon>[] = [
    // 1. Lighthouse of Alexandria (Pharos, 31.2139, 29.8856) — 3 superimposed geometric tiers to 112 m
    makeTier('faro-alejandria', 'Courtyard Podium', rectPoly(31.2139, 29.8856, 88, 88, 12), 0, 9, '#7C3AED', true),
    makeTier('faro-alejandria', 'Square Lower Tower', rectPoly(31.2139, 29.8856, 30, 30, 12), 9, 68, '#A78BFA'),
    makeTier('faro-alejandria', 'Octagonal Middle Tier', regularPoly(31.2139, 29.8856, 11.5, 8, 22.5), 68, 96, '#C4B5FD'),
    makeTier('faro-alejandria', 'Cylindrical Lantern Cupola', regularPoly(31.2139, 29.8856, 6.4, 16, 0), 96, 114, '#DDD6FE'),

    // 2. Mausoleum at Halicarnassus (Bodrum, 37.0379, 27.4241) — 45 m stepped marble tomb
    makeTier('mausoleo-halicarnaso', 'Temenos Precinct', rectPoly(37.0379, 27.4241, 105, 80, 4), 0, 2, '#6D28D9', true),
    makeTier('mausoleo-halicarnaso', 'Sculpted High Podium', rectPoly(37.0379, 27.4241, 38.4, 32.5, 4), 2, 21, '#8B5CF6'),
    makeTier('mausoleo-halicarnaso', '36-Column Ionic Peristyle', rectPoly(37.0379, 27.4241, 33, 27.5, 4), 21, 33, '#A78BFA'),
    makeTier('mausoleo-halicarnaso', 'Stepped Pyramid Lower', rectPoly(37.0379, 27.4241, 28, 23, 4), 33, 37, '#C4B5FD'),
    makeTier('mausoleo-halicarnaso', 'Stepped Pyramid Mid', rectPoly(37.0379, 27.4241, 20, 16, 4), 37, 41, '#C4B5FD'),
    makeTier('mausoleo-halicarnaso', 'Stepped Pyramid Upper & Quadriga', rectPoly(37.0379, 27.4241, 11, 8.5, 4), 41, 46, '#E9D5FF'),

    // 3. Temple of Artemis at Ephesus (Selcuk, 37.9497, 27.3639) — 131x79 m crepidoma, 115x55 m dipteral peristyle
    makeTier('templo-artemisa', 'Marble Crepidoma (131 × 79 m)', rectPoly(37.9497, 27.3639, 131, 79, -11), 0, 3, '#7C3AED', true),
    makeTier('templo-artemisa', 'Dipteral 127-Column Peristyle', rectPoly(37.9497, 27.3639, 115, 55, -11), 3, 21, '#A78BFA'),
    makeTier('templo-artemisa', 'Inner Sanctuary Sekos', rectPoly(37.9497, 27.3639, 70, 31, -11), 3, 25, '#DDD6FE'),

    // 4. Temple & Statue of Zeus at Olympia (37.6379, 21.6300) — 64.1x27.7 m Doric peripteral temple
    makeTier('estatua-zeus-olimpia', 'Stepped Krepidoma', rectPoly(37.6379, 21.63, 66.5, 30, -4), 0, 2.5, '#7C3AED', true),
    makeTier('estatua-zeus-olimpia', 'Doric Peripteral Colonnade', rectPoly(37.6379, 21.63, 64.1, 27.7, -4), 2.5, 16.5, '#A78BFA'),
    makeTier('estatua-zeus-olimpia', 'Cella & Enthroned Zeus Core', rectPoly(37.6379, 21.63, 44, 15.5, -4), 2.5, 21, '#DDD6FE'),

    // 5. Colossus of Rhodes (Mandraki Harbor Mole, 36.4511, 28.2278) — Marble harbor pedestal + 33 m bronze Helios
    makeTier('coloso-rodas', 'Harbor Sanctuary Terrace', regularPoly(RHODES_ANCHOR.lat, RHODES_ANCHOR.lng, 18, 8, 22.5), 0, 3, '#7C3AED', true),
    makeTier('coloso-rodas', 'White Marble Pedestal (15 m)', regularPoly(RHODES_ANCHOR.lat, RHODES_ANCHOR.lng, 8.8, 16, 0), 3, 18, '#A78BFA'),
    makeTier('coloso-rodas', 'Bronze Helios Silhouette (33 m)', regularPoly(RHODES_ANCHOR.lat, RHODES_ANCHOR.lng, 4.1, 16, 0), 18, 51, '#E9D5FF'),

    // 6. Hanging Gardens of Babylon (Southern Palace sector, 32.5432, 44.4210) — 120x120 m stepped vaulted mountain
    makeTier('jardines-babilonia', 'Terrace Level I (120 × 120 m)', rectPoly(32.5432, 44.421, 120, 120, 8), 0, 5, '#6D28D9', true),
    makeTier('jardines-babilonia', 'Terrace Level II (98 × 98 m)', rectPoly(32.5432, 44.421, 98, 98, 8), 5, 10, '#7C3AED'),
    makeTier('jardines-babilonia', 'Terrace Level III (76 × 76 m)', rectPoly(32.5432, 44.421, 76, 76, 8), 10, 15, '#A78BFA'),
    makeTier('jardines-babilonia', 'Terrace Level IV (54 × 54 m)', rectPoly(32.5432, 44.421, 54, 54, 8), 15, 20, '#C4B5FD'),
    makeTier('jardines-babilonia', 'Summit Royal Pavilion (32 × 32 m)', rectPoly(32.5432, 44.421, 32, 32, 8), 20, 26, '#E9D5FF'),
  ];

  return {
    type: 'FeatureCollection',
    features,
  };
}

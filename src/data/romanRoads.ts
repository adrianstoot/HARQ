import type { Feature, FeatureCollection, LineString } from 'geojson';

/**
 * Major documented Roman imperial highways (Viae Romanae, peak c. 117–125 AD).
 * Simplified polyline corridors grounded in Barrington Atlas / Stanford ORBIS.
 */

export interface RomanRoad {
  id: string;
  latinName: string;
  builtLabel: string;
  coords: [number, number][]; // [lng, lat]
  tier: 1 | 2;
}

export const ROMAN_ROADS: RomanRoad[] = [
  {
    id: 'via-appia',
    latinName: 'Via Appia',
    builtLabel: '312 a.C.',
    tier: 1,
    coords: [[12.496, 41.89], [13.59, 41.26], [14.78, 41.13], [15.54, 41.07], [16.87, 41.12], [17.94, 40.63]],
  },
  {
    id: 'via-aurelia-domitia-augusta',
    latinName: 'Via Aurelia · Domitia · Augusta',
    builtLabel: '241 – 8 a.C.',
    tier: 1,
    coords: [
      [12.496, 41.89], [10.4, 43.72], [8.94, 44.41], [7.26, 43.7], [4.63, 43.68],
      [2.89, 42.69], [2.17, 41.39], [1.24, 41.12], [-0.38, 39.47], [-1.13, 37.99],
      [-4.78, 37.89], [-5.98, 37.39], [-6.29, 36.53],
    ],
  },
  {
    id: 'via-flaminia-aemilia',
    latinName: 'Via Flaminia · Aemilia',
    builtLabel: '220 – 187 a.C.',
    tier: 1,
    coords: [[12.496, 41.89], [12.74, 42.96], [12.57, 44.06], [11.34, 44.49], [9.69, 45.05], [9.19, 45.46]],
  },
  {
    id: 'via-egnatia',
    latinName: 'Via Egnatia',
    builtLabel: '146 a.C.',
    tier: 1,
    coords: [[19.45, 41.32], [20.79, 41.12], [22.94, 40.64], [24.41, 40.94], [26.3, 40.86], [28.98, 41.01]],
  },
  {
    id: 'via-agrippa',
    latinName: 'Via Agrippa (Galia)',
    builtLabel: 'c. 20 a.C.',
    tier: 1,
    coords: [[4.63, 43.68], [4.84, 45.76], [4.03, 49.26], [3.06, 50.63], [1.86, 50.95]],
  },
  {
    id: 'via-silver-hispania',
    latinName: 'Via ab Emerita Asturicam (Plata)',
    builtLabel: 's. I d.C.',
    tier: 2,
    coords: [[-5.98, 37.39], [-6.34, 38.92], [-6.37, 39.48], [-5.66, 40.97], [-6.05, 42.45]],
  },
  {
    id: 'via-watling-fosse',
    latinName: 'Watling Street (Britannia)',
    builtLabel: 'c. 43 d.C.',
    tier: 2,
    coords: [[1.31, 51.13], [-0.13, 51.51], [-0.41, 51.75], [-1.55, 52.41], [-2.89, 53.19]],
  },
  {
    id: 'via-limes-rhine-danube',
    latinName: 'Limes Rhenanus · Danubius',
    builtLabel: 's. I–II d.C.',
    tier: 2,
    coords: [[4.4, 52.16], [6.96, 50.94], [8.27, 50.0], [10.9, 48.37], [16.37, 48.21], [19.04, 47.5], [20.45, 44.82], [28.65, 44.17]],
  },
  {
    id: 'via-anatolia-pilgrim',
    latinName: 'Via Regia · Anatolia',
    builtLabel: 's. I–II d.C.',
    tier: 1,
    coords: [[28.98, 41.01], [30.15, 40.4], [32.86, 39.93], [33.8, 37.87], [36.16, 36.2]],
  },
  {
    id: 'via-nova-traiana',
    latinName: 'Via Nova Traiana · Maris',
    builtLabel: '111 – 114 d.C.',
    tier: 1,
    coords: [[36.16, 36.2], [35.5, 33.89], [36.28, 33.51], [35.91, 31.95], [35.44, 30.33], [35.0, 29.56]],
  },
  {
    id: 'via-hadriana-egypt',
    latinName: 'Via Hadriana · Delta',
    builtLabel: 'c. 137 d.C.',
    tier: 2,
    coords: [[29.92, 31.2], [31.24, 30.04], [30.89, 27.8], [32.64, 25.69], [34.15, 23.94]],
  },
  {
    id: 'via-africa-coastal',
    latinName: 'Via Litoris Africae',
    builtLabel: 's. I–II d.C.',
    tier: 1,
    coords: [[-5.55, 34.07], [-5.37, 35.76], [3.06, 36.75], [6.61, 36.36], [10.32, 36.85], [13.19, 32.89], [14.29, 32.64], [20.07, 32.12], [29.92, 31.2]],
  },
];

export function buildRomanRoadsGeoJSON(): FeatureCollection<LineString> {
  const features: Feature<LineString>[] = ROMAN_ROADS.map((road) => ({
    type: 'Feature',
    properties: {
      id: road.id,
      name: road.latinName,
      built: road.builtLabel,
      tier: road.tier,
    },
    geometry: { type: 'LineString', coordinates: road.coords },
  }));
  return { type: 'FeatureCollection', features };
}

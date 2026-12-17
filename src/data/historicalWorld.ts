import type { Feature, FeatureCollection, LineString, Point, Polygon } from 'geojson';
import { BilingualText } from '@/types/harq';

export interface HistoricalLayerVisibility {
  provinces: boolean;
  contemporaries: boolean;
  cities: boolean;
  routes: boolean;
}

export interface ContemporaryPower {
  id: string;
  name: BilingualText;
  latinLabel: string;
  region: BilingualText;
  capital: BilingualText;
  color: string;
  borderColor: string;
  labelLat: number;
  labelLng: number;
  summary: BilingualText;
  relationToRome: BilingualText;
  contemporaryArchitecture: BilingualText;
  /** One or more [lng, lat][] rings defining the historical sphere of influence */
  polygons: [number, number][][];
}

export interface HistoricalCityMarker {
  id: string;
  latinName: string;
  modernName: BilingualText;
  province: string;
  lat: number;
  lng: number;
  /** Year city was founded or monumentalized (negative = BC) */
  foundedYear: number;
  /** Year integrated into the empire/state sphere (negative = BC) */
  romanSince: number;
  /** Optional final year under this empire's sovereignty (e.g. colonial independence) */
  untilYear?: number;
  rank: BilingualText;
  summary: BilingualText;
  /** Links directly to a HARQ WorkItem monograph / 3D Studio when available */
  harqWorkId?: string;
}

export interface ConquestCampaign {
  id: string;
  name: BilingualText;
  yearTag: string;
  kind: 'roman' | 'migration';
  /** Multi-point [lng, lat][] advance vector from staging base to conquered objective */
  coords: [number, number][];
}

export interface HistoricalEpoch {
  id: string;
  year: number;
  yearLabel: BilingualText;
  romanNumeral: string;
  phaseTitle: BilingualText;
  rulersLabel: BilingualText;
  linkedTimelineDynastyId?: string;
  headline: BilingualText;
  summary: BilingualText;
  documentaryCaption: BilingualText;
  areaSqKm: string;
  areaSqKmNumeric: number;
  camera: { lat: number; lng: number; zoom: number; pitch: number; bearing: number };
  /** Main Roman Empire polygons (or Western Empire polygons from 395 AD onward) */
  romanPolygons: [number, number][][];
  /** Eastern Roman Empire (Byzantium) polygons after 395 AD split */
  easternRomanPolygons?: [number, number][][];
  /** Animated documentary military advance / migration vectors for this stage */
  campaigns: ConquestCampaign[];
  /** Province epigraphic labels active in this epoch */
  provinces: { name: string; lat: number; lng: number }[];
  /** Contemporary Euro-Afro-Asian powers & peoples active at this exact historical date */
  contemporaries: ContemporaryPower[];
}

// ═══════════════════ GEOGRAPHICALLY CALIBRATED BASE POLYGONS ([lng, lat]) ═══════════════════

const POLY_ROME_LATIUM_509BC: [number, number][] = [
  [11.7, 42.3], [13.2, 42.3], [13.7, 41.4], [12.8, 41.2], [11.8, 41.8], [11.7, 42.3],
];

const POLY_ETRURIA_ITALY_509BC: [number, number][] = [
  [8.4, 44.4], [12.5, 45.2], [14.1, 43.2], [15.5, 41.8], [13.5, 42.1], [11.9, 42.4],
  [10.2, 43.4], [8.4, 44.4],
];

const POLY_MAGNA_GRAECIA_509BC: [number, number][] = [
  [13.8, 41.0], [16.0, 41.5], [18.4, 40.3], [16.6, 38.0], [14.8, 36.9], [13.6, 37.3],
  [15.2, 38.5], [13.8, 41.0],
];

const POLY_ACHAEMENID_PERSIA_509BC: [number, number][] = [
  [26.2, 41.6], [35.5, 41.4], [43.5, 40.6], [54.0, 40.2], [67.0, 39.2], [72.0, 34.0],
  [68.0, 25.0], [56.0, 26.8], [48.5, 29.8], [39.5, 31.8], [35.4, 30.2], [34.8, 24.0],
  [30.2, 23.8], [25.0, 31.4], [32.6, 31.6], [35.8, 35.0], [27.0, 36.8], [26.2, 41.6],
];

const POLY_VANDAL_AFRICA_476: [number, number][] = [
  [-0.8, 35.8], [5.8, 36.9], [11.2, 37.1], [15.8, 32.0], [15.0, 30.8], [9.2, 33.0],
  [4.5, 34.8], [-1.0, 34.5], [-0.8, 35.8],
];

const POLY_VISIGOTH_476: [number, number][] = [
  [-9.3, 43.2], [-1.8, 43.5], [2.8, 46.8], [5.0, 44.0], [3.2, 42.6], [-0.8, 37.8],
  [-5.8, 36.1], [-9.2, 37.0], [-9.3, 43.2],
];

const POLY_FRANKS_BURGUNDIANS_476: [number, number][] = [
  [-4.4, 48.5], [4.2, 52.0], [8.5, 50.4], [8.6, 46.4], [4.8, 44.2], [2.4, 46.8],
  [-1.6, 46.2], [-4.4, 48.5],
];

const POLY_ODOACER_ITALY_476: [number, number][] = [
  [7.4, 45.8], [13.8, 46.6], [17.8, 44.5], [18.4, 40.3], [16.0, 38.0], [12.2, 41.8],
  [7.4, 43.9], [7.4, 45.8],
];

const POLY_ITALY_CORE: [number, number][] = [
  [10.2, 44.1], [12.4, 44.3], [13.8, 43.2], [15.8, 41.9], [18.4, 40.3], [16.9, 39.8],
  [16.3, 38.0], [15.5, 38.2], [15.2, 40.0], [13.5, 41.2], [12.2, 41.8], [10.4, 43.3], [10.2, 44.1],
];

const POLY_SICILY: [number, number][] = [
  [12.4, 38.0], [15.6, 38.2], [15.2, 36.7], [13.6, 37.2], [12.4, 38.0],
];

const POLY_SARDINIA_CORSICA: [number, number][] = [
  [8.2, 41.3], [9.6, 42.9], [9.8, 39.2], [8.3, 39.0], [8.2, 41.3],
];

const POLY_CARTHAGE_264BC: [number, number][] = [
  [-6.2, 36.6], [-2.0, 37.5], [-0.4, 38.2], [1.2, 36.9], [6.5, 37.2], [10.8, 37.2],
  [11.3, 33.4], [15.5, 32.1], [19.0, 30.8], [15.0, 30.6], [9.2, 33.0], [4.5, 35.6],
  [-1.5, 35.2], [-5.8, 35.8], [-6.2, 36.6],
];

const POLY_IBERIA_FREE: [number, number][] = [
  [-9.3, 43.2], [-1.8, 43.4], [3.1, 42.4], [0.8, 40.5], [-0.8, 38.3], [-4.5, 36.7],
  [-8.9, 37.0], [-9.4, 38.8], [-9.3, 43.2],
];

const POLY_GAUL_CELTS: [number, number][] = [
  [-4.6, 48.4], [2.4, 51.0], [6.8, 50.8], [8.2, 47.6], [7.2, 44.1], [3.2, 42.6],
  [-1.6, 43.4], [-1.4, 46.2], [-4.6, 48.4],
];

const POLY_BRITANNIA_CELTS: [number, number][] = [
  [-5.6, 50.1], [1.7, 51.4], [0.2, 53.6], [-2.1, 55.3], [-5.5, 55.2], [-4.8, 52.0], [-5.6, 50.1],
];

const POLY_CALEDONIA_PICTS: [number, number][] = [
  [-6.2, 55.4], [-1.8, 55.6], [-1.9, 57.7], [-5.2, 58.6], [-6.5, 57.2], [-6.2, 55.4],
];

const POLY_GERMANIA_MAGNA: [number, number][] = [
  [5.5, 52.2], [9.0, 54.8], [13.5, 54.5], [19.0, 54.4], [22.0, 51.0], [18.5, 48.4],
  [13.5, 48.6], [8.6, 47.8], [6.5, 50.9], [5.5, 52.2],
];

const POLY_DACIA: [number, number][] = [
  [21.2, 45.0], [22.0, 47.8], [26.5, 48.1], [28.6, 45.4], [24.2, 44.1], [21.2, 45.0],
];

const POLY_SCYTHIA_SARMATIA: [number, number][] = [
  [22.5, 51.2], [29.0, 53.5], [40.0, 52.5], [48.0, 48.5], [45.0, 44.5], [38.0, 45.5],
  [30.5, 46.6], [27.0, 48.3], [22.5, 51.2],
];

const POLY_HUNS_395: [number, number][] = [
  [18.5, 48.0], [24.0, 51.8], [36.0, 52.0], [46.0, 48.5], [43.0, 44.8], [33.0, 46.2],
  [26.5, 46.5], [20.5, 46.2], [18.5, 48.0],
];

const POLY_GERMANIC_MIGRATIONS_395: [number, number][] = [
  [5.2, 52.4], [9.5, 55.2], [17.0, 54.6], [21.0, 50.8], [18.0, 48.0], [12.5, 48.3],
  [8.4, 47.7], [6.4, 51.0], [5.2, 52.4],
];

const POLY_NUMIDIA_MAURETANIA: [number, number][] = [
  [-9.5, 31.8], [-6.2, 35.8], [-1.0, 35.6], [5.5, 36.8], [8.6, 36.8], [8.8, 34.4],
  [4.0, 33.8], [-2.5, 32.8], [-8.8, 30.2], [-9.5, 31.8],
];

const POLY_MAURETANIA_KINGDOM: [number, number][] = [
  [-9.4, 31.6], [-5.9, 35.8], [-1.0, 35.6], [4.6, 36.8], [5.2, 35.1], [0.5, 33.9],
  [-4.8, 32.5], [-8.8, 30.2], [-9.4, 31.6],
];

const POLY_GARAMANTES_SAHARA: [number, number][] = [
  [-9.0, 30.0], [-2.0, 32.2], [8.5, 33.2], [16.0, 30.2], [22.0, 29.0], [20.0, 23.0],
  [8.0, 22.8], [-4.0, 24.5], [-9.0, 30.0],
];

const POLY_MACEDON_GREECE: [number, number][] = [
  [19.4, 41.8], [23.8, 42.2], [26.8, 41.2], [24.2, 37.2], [22.4, 36.4], [20.5, 38.6], [19.4, 41.8],
];

const POLY_PTOLEMAIC_EGYPT: [number, number][] = [
  [20.2, 32.4], [25.0, 31.6], [32.6, 31.4], [35.4, 33.2], [35.8, 30.2], [34.4, 27.6],
  [35.2, 23.8], [31.0, 22.8], [26.8, 25.0], [20.5, 29.4], [20.2, 32.4],
];

const POLY_SELEUCID_264: [number, number][] = [
  [27.2, 40.4], [35.5, 41.2], [41.5, 40.0], [49.0, 37.8], [58.5, 37.4], [64.0, 35.0],
  [61.0, 26.8], [51.0, 29.5], [46.5, 30.2], [39.0, 32.5], [35.8, 34.5], [32.0, 36.4],
  [27.4, 37.0], [27.2, 40.4],
];

const POLY_SELEUCID_146: [number, number][] = [
  [34.5, 37.4], [41.8, 37.4], [45.0, 33.2], [41.0, 31.8], [36.2, 32.5], [35.5, 35.5], [34.5, 37.4],
];

const POLY_ARMENIA: [number, number][] = [
  [39.0, 40.8], [45.8, 41.4], [47.8, 38.8], [43.5, 37.8], [38.8, 38.4], [39.0, 40.8],
];

const POLY_NABATAEA: [number, number][] = [
  [34.6, 31.4], [37.4, 32.4], [39.2, 29.0], [36.6, 26.4], [34.8, 28.8], [34.6, 31.4],
];

const POLY_PARTHIA: [number, number][] = [
  [41.5, 36.8], [46.0, 38.8], [54.0, 39.2], [62.5, 37.8], [64.5, 31.2], [60.8, 25.6],
  [52.5, 27.6], [48.2, 30.0], [43.2, 31.5], [41.5, 36.8],
];

const POLY_SASSANID: [number, number][] = [
  [39.8, 37.6], [46.5, 40.6], [54.5, 39.8], [64.5, 37.5], [66.8, 31.0], [62.0, 25.4],
  [52.0, 26.5], [47.8, 29.8], [42.0, 31.5], [39.8, 37.6],
];

const POLY_KUSH_MEROE: [number, number][] = [
  [30.5, 22.8], [36.2, 22.4], [37.0, 17.5], [33.5, 14.5], [29.8, 16.5], [30.5, 22.8],
];

const POLY_AKSUM: [number, number][] = [
  [36.8, 17.2], [40.8, 15.6], [43.5, 12.6], [40.5, 9.6], [36.5, 11.4], [36.8, 17.2],
];

const POLY_KUSHAN: [number, number][] = [
  [64.0, 38.8], [74.5, 40.2], [79.5, 34.5], [78.8, 26.5], [70.0, 26.2], [65.5, 31.5], [64.0, 38.8],
];

const POLY_INDIA_CLASSICAL: [number, number][] = [
  [70.0, 26.0], [82.0, 27.5], [88.5, 23.0], [82.5, 16.0], [77.5, 9.5], [73.5, 15.5], [70.0, 22.5], [70.0, 26.0],
];

const POLY_CHINA_HAN: [number, number][] = [
  [93.0, 41.2], [108.0, 41.5], [122.0, 40.8], [122.2, 30.8], [116.5, 23.2], [106.5, 21.5],
  [100.5, 26.8], [102.0, 34.8], [93.0, 39.2], [93.0, 41.2],
];

// ─── ROMAN EMPIRE GROWTH POLYGONS ACROSS THE CENTURIES ───

const ROMA_146BC_MAIN: [number, number][] = [
  [7.8, 44.5], [13.8, 45.8], [18.5, 42.6], [22.5, 41.4], [25.6, 40.8], [23.8, 37.4],
  [22.4, 36.4], [20.2, 39.2], [16.5, 41.0], [18.2, 40.1], [15.8, 38.0], [13.5, 41.2],
  [10.2, 43.8], [7.8, 44.5],
];

const ROMA_146BC_HISPANIA: [number, number][] = [
  [-2.0, 42.5], [3.1, 42.4], [0.8, 40.4], [-0.7, 37.8], [-5.8, 36.1], [-7.2, 37.4],
  [-4.0, 40.2], [-2.0, 42.5],
];

const ROMA_146BC_AFRICA: [number, number][] = [
  [8.7, 37.0], [11.1, 37.1], [11.2, 33.8], [9.4, 34.0], [8.7, 37.0],
];

const ROMA_44BC_WEST: [number, number][] = [
  [-9.0, 42.8], [-4.5, 48.4], [2.4, 51.0], [7.8, 50.0], [8.6, 47.0], [14.0, 46.2],
  [20.2, 42.4], [26.8, 41.2], [34.0, 41.6], [37.2, 39.0], [36.8, 34.0], [34.8, 31.8],
  [32.5, 36.2], [26.8, 37.2], [23.8, 37.2], [19.8, 39.8], [18.2, 40.1], [15.8, 38.0],
  [12.2, 41.8], [7.6, 43.8], [3.2, 42.6], [-0.8, 37.8], [-5.8, 36.1], [-9.0, 37.0], [-9.0, 42.8],
];

const ROMA_44BC_AFRICA: [number, number][] = [
  [5.6, 36.9], [11.2, 37.1], [15.5, 32.1], [20.5, 32.8], [24.6, 31.8], [23.8, 29.8],
  [15.2, 30.8], [9.4, 33.2], [5.8, 34.8], [5.6, 36.9],
];

const ROMA_14AD_MAIN: [number, number][] = [
  [-9.3, 43.2], [-4.6, 48.5], [4.2, 52.0], [8.2, 49.5], [14.5, 48.2], [19.2, 47.8],
  [21.0, 44.4], [28.6, 44.2], [29.0, 41.4], [36.5, 41.5], [39.5, 39.2], [38.5, 35.8],
  [35.8, 32.4], [34.5, 31.2], [34.0, 27.6], [34.8, 24.0], [31.5, 23.6], [28.2, 26.0],
  [25.0, 29.8], [19.5, 30.6], [12.0, 32.2], [5.2, 35.0], [5.2, 36.9], [11.2, 37.1],
  [15.5, 32.4], [20.2, 32.8], [29.8, 31.4], [34.8, 34.0], [32.2, 36.4], [26.8, 37.6],
  [23.8, 37.4], [19.8, 39.8], [18.2, 40.2], [15.8, 38.0], [12.2, 41.8], [7.2, 43.8],
  [3.2, 42.6], [-0.8, 37.8], [-5.8, 36.1], [-9.2, 37.0], [-9.3, 43.2],
];

// Clean unified continental polygon + North African rim + Britannia for 117 AD (Trajan Peak)
const ROMA_117AD_EURASIA: [number, number][] = [
  [-9.3, 43.2], [-4.6, 48.5], [4.2, 52.1], [8.4, 50.2], [12.8, 48.6], [19.2, 47.9],
  [22.0, 47.8], [26.8, 48.0], [29.2, 45.2], [29.0, 41.4], [36.5, 41.5], [41.5, 41.4],
  [45.8, 40.8], [46.5, 33.4], [43.5, 31.2], [38.8, 31.8], [36.4, 29.6], [34.5, 29.5],
  [35.2, 32.8], [36.0, 35.6], [32.0, 36.5], [26.8, 37.2], [23.8, 37.4], [19.8, 39.8],
  [18.2, 40.2], [15.8, 38.0], [12.2, 41.8], [7.2, 43.8], [3.2, 42.6], [-0.8, 37.8],
  [-5.8, 36.1], [-9.2, 37.0], [-9.3, 43.2],
];

const ROMA_117AD_AFRICA: [number, number][] = [
  [-7.2, 33.6], [-5.8, 35.8], [-0.8, 35.8], [5.8, 36.9], [11.2, 37.1], [15.5, 32.2],
  [20.2, 32.8], [25.0, 31.6], [32.6, 31.4], [34.4, 28.0], [34.8, 24.0], [31.5, 23.6],
  [28.0, 26.2], [24.8, 29.8], [19.2, 30.2], [11.5, 32.2], [5.5, 34.4], [-1.5, 34.2],
  [-6.8, 33.0], [-7.2, 33.6],
];

const ROMA_BRITANNIA: [number, number][] = [
  [-5.6, 50.1], [1.7, 51.4], [0.2, 53.6], [-1.8, 55.2], [-3.8, 55.0], [-4.8, 52.0], [-5.6, 50.1],
];

const ROMA_211AD_EURASIA: [number, number][] = [
  [-9.3, 43.2], [-4.6, 48.5], [4.2, 52.1], [8.4, 50.2], [12.8, 48.6], [19.2, 47.9],
  [22.0, 47.6], [26.4, 47.6], [29.0, 45.2], [29.0, 41.4], [36.5, 41.5], [41.2, 40.8],
  [42.2, 36.8], [39.5, 34.5], [36.8, 30.2], [34.6, 29.5], [35.4, 33.0], [35.8, 35.8],
  [32.0, 36.5], [26.8, 37.2], [23.8, 37.4], [19.8, 39.8], [18.2, 40.2], [15.8, 38.0],
  [12.2, 41.8], [7.2, 43.8], [3.2, 42.6], [-0.8, 37.8], [-5.8, 36.1], [-9.2, 37.0], [-9.3, 43.2],
];

const ROMA_305AD_EURASIA: [number, number][] = [
  [-9.3, 43.2], [-4.6, 48.5], [4.2, 52.0], [8.2, 49.8], [12.8, 48.5], [19.2, 47.8],
  [21.4, 44.5], [28.6, 44.8], [29.0, 41.4], [36.5, 41.5], [41.0, 40.6], [41.8, 37.0],
  [39.0, 34.4], [36.6, 30.0], [34.6, 29.5], [35.4, 33.0], [35.8, 35.8], [32.0, 36.5],
  [26.8, 37.2], [23.8, 37.4], [19.8, 39.8], [18.2, 40.2], [15.8, 38.0], [12.2, 41.8],
  [7.2, 43.8], [3.2, 42.6], [-0.8, 37.8], [-5.8, 36.1], [-9.2, 37.0], [-9.3, 43.2],
];

const ROMA_395_WEST_EUR: [number, number][] = [
  [-9.3, 43.2], [-4.6, 48.5], [4.2, 52.0], [8.2, 49.8], [12.8, 48.5], [19.0, 47.6],
  [19.2, 42.2], [16.5, 41.0], [18.2, 40.2], [15.8, 38.0], [12.2, 41.8], [7.2, 43.8],
  [3.2, 42.6], [-0.8, 37.8], [-5.8, 36.1], [-9.2, 37.0], [-9.3, 43.2],
];

const ROMA_395_WEST_AFRICA: [number, number][] = [
  [-6.8, 34.0], [-5.8, 35.8], [-0.8, 35.8], [5.8, 36.9], [11.2, 37.1], [15.8, 32.0],
  [18.8, 30.6], [11.5, 32.2], [5.5, 34.4], [-1.5, 34.2], [-6.8, 34.0],
];

const ROMA_395_EAST_EURASIA: [number, number][] = [
  [19.2, 42.2], [19.4, 46.2], [21.6, 44.5], [28.6, 44.8], [29.0, 41.4], [36.5, 41.5],
  [41.0, 40.6], [41.4, 37.0], [38.8, 34.4], [36.6, 30.0], [34.6, 29.5], [35.4, 33.0],
  [35.8, 35.8], [32.0, 36.5], [26.8, 37.2], [23.8, 37.4], [19.8, 39.8], [19.2, 42.2],
];

const ROMA_395_EAST_EGYPT: [number, number][] = [
  [19.2, 32.6], [25.0, 31.6], [32.6, 31.4], [34.4, 28.0], [34.8, 24.0], [31.5, 23.6],
  [28.0, 26.2], [24.8, 29.8], [19.2, 30.6], [19.2, 32.6],
];

// ═══════════════════ SHARED CONTEMPORARY POWER BUILDERS ═══════════════════

function makeGermania(summaryEs: string, summaryEn: string, poly = POLY_GERMANIA_MAGNA): ContemporaryPower {
  return {
    id: 'germania',
    name: { es: 'Tribus Germánicas (Germania Magna)', en: 'Germanic Tribes (Germania Magna)' },
    latinLabel: 'GERMANIA MAGNA',
    region: { es: 'Europa Central y Septentrional', en: 'Central & Northern Europe' },
    capital: { es: 'Confederaciones tribales (sin capital única)', en: 'Tribal confederations (decentralized)' },
    color: '#4B5B6B',
    borderColor: '#94A3B8',
    labelLat: 51.8,
    labelLng: 12.6,
    summary: { es: summaryEs, en: summaryEn },
    relationToRome: {
      es: 'Frontera militar del Rin-Danubio (Limes Germanicus), comercio de ámbar/hierro y federados en el ejército imperial.',
      en: 'Rhine–Danube military frontier (Limes Germanicus), amber/iron trade and foederati recruits.',
    },
    contemporaryArchitecture: {
      es: 'Casas comunales alargadas de madera (Wohnstallhäuser), empalizadas defensivas y recintos sacros al aire libre.',
      en: 'Timber-framed longhouses (Wohnstallhäuser), earthen ringforts and sacred groves.',
    },
    polygons: [poly],
  };
}

function makeGaramantes(): ContemporaryPower {
  return {
    id: 'garamantes',
    name: { es: 'Garamantes y Pueblos Amazigh (Sáhara)', en: 'Garamantes & Free Amazigh Tribes (Sahara)' },
    latinLabel: 'GARAMANTES · GAETVLI',
    region: { es: 'Fezzán, Atlas y Sáhara Central', en: 'Fezzan, Atlas & Central Sahara' },
    capital: { es: 'Garama (Germa, Libia)', en: 'Garama (Germa, Libya)' },
    color: '#8E734B',
    borderColor: '#D6B98A',
    labelLat: 26.8,
    labelLng: 9.2,
    summary: {
      es: 'Civilización oasis-urbana del Sáhara central y confederaciones getulas/amazigh independientes al sur del Limes africano.',
      en: 'Oasis-urban civilization of the central Sahara alongside independent Gaetulian and Amazigh tribes south of the Roman Limes.',
    },
    relationToRome: {
      es: 'Controlaban las rutas transaharianas de oro, sal y marfil hacia Leptis Magna y Sabratha; alternaron expediciones romanas y pactos comerciales.',
      en: 'Controlled trans-Saharan gold, salt and ivory caravans supplying Leptis Magna and Sabratha.',
    },
    contemporaryArchitecture: {
      es: 'Ingeniería hidráulica subterránea de foggaras (galerías drenantes), ciudades fortificadas de adobe/piedra (Garama) y mausoleos piramidales.',
      en: 'Subterranean foggara aqueduct engineering, fortified mudbrick/stone oasis towns (Garama) and stepped tombs.',
    },
    polygons: [POLY_GARAMANTES_SAHARA],
  };
}

function makeParthia(eraNoteEs: string, eraNoteEn: string): ContemporaryPower {
  return {
    id: 'parthia',
    name: { es: 'Imperio Parto (Dinastía Arsácida)', en: 'Parthian Empire (Arsacid Dynasty)' },
    latinLabel: 'IMPERIVM PARTHICVM',
    region: { es: 'Irán y Mesopotamia Oriental', en: 'Iran & Eastern Mesopotamia' },
    capital: { es: 'Ctesifonte y Hecatompylos', en: 'Ctesiphon & Hecatompylos' },
    color: '#6E527F',
    borderColor: '#C4A7D6',
    labelLat: 33.4,
    labelLng: 52.8,
    summary: { es: eraNoteEs, en: eraNoteEn },
    relationToRome: {
      es: 'Gran superpotencia rival de Roma en el Éufrates e intermediario indispensable de la Ruta de la Seda hacia China.',
      en: 'Rome’s chief superpower rival along the Euphrates and vital Silk Road intermediary to China.',
    },
    contemporaryArchitecture: {
      es: 'Invención del gran iwán abovedado con arco parabólico de ladrillo, ciudades circulares fortificadas (Hatra, Darabgird) y estucos geométricos.',
      en: 'Invention of the monumental vaulted brick iwan, circular planned cities (Hatra) and ornate stucco facades.',
    },
    polygons: [POLY_PARTHIA],
  };
}

function makeSassanid(): ContemporaryPower {
  return {
    id: 'sassanid',
    name: { es: 'Imperio Sasánida (Persia)', en: 'Sasanian Empire (Persia)' },
    latinLabel: 'IMPERIVM PERSARVM',
    region: { es: 'Irán, Mesopotamia y Cáucaso', en: 'Iran, Mesopotamia & Caucasus' },
    capital: { es: 'Ctesifonte (Taq Kasra)', en: 'Ctesiphon (Taq Kasra)' },
    color: '#7A4668',
    borderColor: '#D99EC4',
    labelLat: 33.5,
    labelLng: 53.0,
    summary: {
      es: 'Dinastía persa altamente centralizada fundada por Ardacher I (224 d.C.), sucesora de los partos y rival directo de Roma y Bizancio.',
      en: 'Highly centralized Persian empire founded by Ardashir I (224 AD), succeeding Parthia as Rome and Byzantium’s supreme rival.',
    },
    relationToRome: {
      es: 'Guerras monumentales por Siria y Mesopotamia (captura de Valeriano en 260 d.C.) junto a intenso intercambio de técnicas de bóvedas y puentes.',
      en: 'Epic frontier wars over Syria and Mesopotamia paired with deep exchange in vaulting and bridge engineering.',
    },
    contemporaryArchitecture: {
      es: 'Cúpulas sobre trompas (palacios de Firuzabad y Sarvestan), bóvedas gigantes de ladrillo sin cimbra (Taq Kasra) y presas-puente en Shushtar.',
      en: 'Domes on squinches (Firuzabad), colossal uncentered brick vaults (Taq Kasra) and hydraulic bridge-dams.',
    },
    polygons: [POLY_SASSANID],
  };
}

function makeKushMeroe(): ContemporaryPower {
  return {
    id: 'kush-meroe',
    name: { es: 'Reino de Kush (Meroe)', en: 'Kingdom of Kush (Meroë)' },
    latinLabel: 'AETHIOPIA · MEROE',
    region: { es: 'Nubia (Alto Nilo / Sudán)', en: 'Nubia (Upper Nile / Sudan)' },
    capital: { es: 'Meroe', en: 'Meroë' },
    color: '#7D5C49',
    borderColor: '#CFA992',
    labelLat: 18.6,
    labelLng: 33.4,
    summary: {
      es: 'Próspero reino nubio del Alto Nilo, potencia metalúrgica del hierro que pactó fronteras directas con el Egipto romano en el Tratado de Samos (20 a.C.).',
      en: 'Prosperous Upper Nile Nubian iron-smelting kingdom that negotiated fixed borders with Roman Egypt in the Treaty of Samos (20 BC).',
    },
    relationToRome: {
      es: 'Comercio estable por el Nilo y la frontera de Asuán (Syene) tras los enfrentamientos bajo Augusto.',
      en: 'Steady Nile trade across the Aswan frontier after early clashes under Augustus.',
    },
    contemporaryArchitecture: {
      es: 'Pirámides reales de fuerte pendiente en piedra arenisca (más de 200 en Meroe), templos de Amón y baños reales helenístico-nubios.',
      en: 'Steep-sided sandstone royal pyramids (200+ at Meroë), temples of Amun and Hellenistic-Nubian royal baths.',
    },
    polygons: [POLY_KUSH_MEROE],
  };
}

function makeAksum(): ContemporaryPower {
  return {
    id: 'aksum',
    name: { es: 'Reino de Aksum', en: 'Kingdom of Aksum' },
    latinLabel: 'AXVMIS',
    region: { es: 'Cuerno de África y Mar Rojo', en: 'Horn of Africa & Red Sea' },
    capital: { es: 'Aksum y puerto de Adulis', en: 'Aksum & Port of Adulis' },
    color: '#5C7466',
    borderColor: '#9AC0AA',
    labelLat: 13.6,
    labelLng: 39.2,
    summary: {
      es: 'Una de las cuatro grandes potencias del mundo tardoantiguo según Mani (junto a Roma, Persia y China), dueña del tráfico marítimo entre el Mar Rojo y la India.',
      en: 'Ranked by Mani among the four great powers of Late Antiquity (with Rome, Persia and China), commanding Red Sea trade to India.',
    },
    relationToRome: {
      es: 'Aliado comercial clave del Egipto romano y Bizancio en la ruta marítima de especias, incienso y marfil.',
      en: 'Key maritime trade ally of Roman Egypt and Byzantium along the Indian Ocean spice and ivory route.',
    },
    contemporaryArchitecture: {
      es: 'Estelas funerarias monolíticas de granito talladas imitando edificios de múltiples pisos (hasta 33 m) y palacios escalonados de mampostería y madera.',
      en: 'Monolithic carved granite stelae mimicking multi-story towers (up to 33 m) and timber-laced stone palaces.',
    },
    polygons: [POLY_AKSUM],
  };
}

function makeKushan(): ContemporaryPower {
  return {
    id: 'kushan',
    name: { es: 'Imperio Kushán', en: 'Kushan Empire' },
    latinLabel: 'BACTRIA · KVSHAN',
    region: { es: 'Asia Central, Bactria y Norte de India', en: 'Central Asia, Bactria & Northern India' },
    capital: { es: 'Peshawar (Purushapura) y Mathura', en: 'Peshawar & Mathura' },
    color: '#4F7078',
    borderColor: '#91BDC7',
    labelLat: 33.8,
    labelLng: 71.5,
    summary: {
      es: 'Encrucijada cosmopolita de la Ruta de la Seda que conectaba el Mediterráneo romano con la China Han y la India, cuna del arte greco-budista de Gandhara.',
      en: 'Cosmopolitan Silk Road bridge uniting Roman Mediterranean trade with Han China and India, birthplace of Greco-Buddhist Gandhara art.',
    },
    relationToRome: {
      es: 'Embajadas diplomáticas a Trajano y Adriano; enorme flujo de oro romano (aurei) y modelos escultóricos grecorromanos.',
      en: 'Diplomatic embassies to Trajan and Hadrian; massive influx of Roman gold coin and Greco-Roman sculptural syntax.',
    },
    contemporaryArchitecture: {
      es: 'Estupas monumentales de piedra con capiteles corintios (Taxila, Gandhara), monasterios (viharas) y palacios bactrianos.',
      en: 'Monumental stone stupas adorned with Corinthian pilasters (Taxila, Gandhara) and monastic courtyards.',
    },
    polygons: [POLY_KUSHAN],
  };
}

function makeHanChina(titleEs: string, titleEn: string, summaryEs: string, summaryEn: string): ContemporaryPower {
  return {
    id: 'china',
    name: { es: titleEs, en: titleEn },
    latinLabel: 'SERICA · HAN',
    region: { es: 'Asia Oriental (China)', en: 'East Asia (China)' },
    capital: { es: 'Chang’an / Luoyang', en: 'Chang’an / Luoyang' },
    color: '#82564E',
    borderColor: '#D49A8F',
    labelLat: 34.0,
    labelLng: 111.5,
    summary: { es: summaryEs, en: summaryEn },
    relationToRome: {
      es: 'Conocida en Roma como «Serica» (tierra de la seda) y Roma en China como «Da Qin»; vinculadas por la Ruta de la Seda y embajadas en el s. II d.C.',
      en: 'Known in Rome as “Serica” (Land of Silk) and Rome in China as “Da Qin,” linked across Eurasia by the Silk Road.',
    },
    contemporaryArchitecture: {
      es: 'Sistemas estructurales de madera con ménsulas dougong, murallas en tapial (Gran Muralla Han), torres watchtower y tumbas abovedadas en ladrillo.',
      en: 'Timber-frame dougong bracket systems, rammed-earth frontier walls (Han Great Wall) and brick-vaulted imperial tombs.',
    },
    polygons: [POLY_CHINA_HAN],
  };
}

function makeIndia(titleEs: string, titleEn: string, summaryEs: string, summaryEn: string): ContemporaryPower {
  return {
    id: 'india',
    name: { es: titleEs, en: titleEn },
    latinLabel: 'INDIA',
    region: { es: 'Subcontinente Indio', en: 'Indian Subcontinent' },
    capital: { es: 'Pataliputra / Pratishthana', en: 'Pataliputra / Pratishthana' },
    color: '#5A7858',
    borderColor: '#9DC49A',
    labelLat: 20.0,
    labelLng: 78.5,
    summary: { es: summaryEs, en: summaryEn },
    relationToRome: {
      es: 'Intenso comercio marítimo monzónico desde los puertos romanos del Mar Rojo (Berenice) hacia Arikamedu y Muziris (especias, marfil, piedras preciosas).',
      en: 'Intense monsoon sea trade from Roman Red Sea ports to Indian emporia (Muziris, Arikamedu) for spices and gems.',
    },
    contemporaryArchitecture: {
      es: 'Grandes estupas de piedra (Sanchi, Amaravati), santuarios rupestres excavados en basalto (Ajanta, Karle) y primeros templos de sillería.',
      en: 'Great stone stupas (Sanchi, Amaravati), basalt rock-cut chaitya halls (Ajanta, Karle) and early stone temples.',
    },
    polygons: [POLY_INDIA_CLASSICAL],
  };
}

// ═══════════════════ 10 CHRONOLOGICAL EPOCHS OF THE ROMAN WORLD (509 BC – 476 AD) ═══════════════════

export const ROMAN_HISTORICAL_EPOCHS: HistoricalEpoch[] = [
  {
    id: 'rep-509bc',
    year: -509,
    yearLabel: { es: '509 a.C.', en: '509 BC' },
    romanNumeral: 'DIX a.C.',
    phaseTitle: { es: 'Origen de la República · Roma y el Lacio', en: 'Birth of the Republic · Rome & Latium' },
    rulersLabel: { es: 'Primeros Cónsules · Lucio Junio Bruto (SPQR)', en: 'First Consuls · Lucius Junius Brutus (SPQR)' },
    linkedTimelineDynastyId: 'republica',
    headline: {
      es: 'Una ciudad-estado a orillas del Tíber rodea un Mediterráneo dominado por Persia, Grecia, Etruria y Cartago',
      en: 'A single city-state on the Tiber emerges amidst a world ruled by Achaemenid Persia, Greece, Etruria and Carthage',
    },
    summary: {
      es: 'En el 509 a.C. Roma expulsa a la monarquía etrusca y consagra el Templo de Júpiter Capitolino. Fuera del Lacio, el gigantesco Imperio Persa Aqueménida (Darío I) gobierna desde el Indo hasta Egipto, Atenas funda la democracia y Cartago surca el Mediterráneo occidental.',
      en: 'In 509 BC Rome overthrows the Etruscan monarchy and inaugurates the Temple of Jupiter Capitolinus. Beyond Latium, Darius I’s Achaemenid Persian Empire spans from the Indus to Egypt, Athens pioneers democracy and Carthage rules the western sea.',
    },
    documentaryCaption: {
      es: '509 a.C. — Nace la República Romana en el Lacio. Las primeras campañas se abren paso entre etruscos, latinos y samnitas.',
      en: '509 BC — The Roman Republic is born in Latium. Early campaigns push outward against Etruscans, Latins and Samnites.',
    },
    areaSqKm: '0,01 M km²',
    areaSqKmNumeric: 0.01,
    camera: { lat: 40.5, lng: 14.8, zoom: 4.15, pitch: 40, bearing: -10 },
    romanPolygons: [POLY_ROME_LATIUM_509BC],
    campaigns: [
      {
        id: 'cmp-veii',
        name: { es: 'Avance sobre Etruria y Veyes', en: 'Advance into Etruria & Veii' },
        yearTag: '396 a.C.',
        kind: 'roman',
        coords: [[12.48, 41.89], [12.05, 42.35], [11.25, 43.20]],
      },
      {
        id: 'cmp-samnium',
        name: { es: 'Guerras Samnitas y Campania', en: 'Samnite Wars & Campania' },
        yearTag: '343–290 a.C.',
        kind: 'roman',
        coords: [[12.48, 41.89], [13.95, 41.20], [15.40, 40.85], [17.23, 40.47]],
      },
    ],
    provinces: [
      { name: 'ROMA · LATIVM', lat: 41.9, lng: 12.6 },
      { name: 'MARE INTERNVM', lat: 35.8, lng: 17.8 },
    ],
    contemporaries: [
      {
        id: 'etruria',
        name: { es: 'Ciudades-Estado Etruscas e Itálicas', en: 'Etruscan & Italic City-States' },
        latinLabel: 'ETRVRIA · SAMNIVM',
        region: { es: 'Italia Central y Septentrional', en: 'Central & Northern Italy' },
        capital: { es: 'Tarquinia, Veyes y Cerveteri', en: 'Tarquinia, Veii & Cerveteri' },
        color: '#7A6852',
        borderColor: '#C9B192',
        labelLat: 43.5,
        labelLng: 11.4,
        summary: {
          es: 'Maestros directos de la Roma arcaica: de ellos heredó Roma el arco de medio punto, la bóveda, los templos sobre podio y el urbanismo axial.',
          en: 'Direct architectural teachers of archaic Rome: source of the semicircular arch, temple podium and axial urban grid.',
        },
        relationToRome: {
          es: 'Vecinos inmediatos y rivales directos absorbidos progresivamente entre los siglos V y III a.C.',
          en: 'Immediate neighbors and cultural mentors gradually absorbed by Rome between the 5th and 3rd centuries BC.',
        },
        contemporaryArchitecture: {
          es: 'Templos toscanos con podio elevado, grandes necrópolis tumulares (Cerveteri), puertas arqueadas (Volterra) y alcantarillado abovedado.',
          en: 'High-podium Tuscan temples, monumental tumulus necropolises (Cerveteri) and vaulted stone gateways.',
        },
        polygons: [POLY_ETRURIA_ITALY_509BC],
      },
      {
        id: 'greece-classical',
        name: { es: 'Polis Griegas y Magna Grecia', en: 'Classical Greek Poleis & Magna Graecia' },
        latinLabel: 'HELLAS · MAGNA GRAECIA',
        region: { es: 'Grecia, Sur de Italia y Sicilia', en: 'Greece, Southern Italy & Sicily' },
        capital: { es: 'Atenas, Esparta, Siracusa y Paestum', en: 'Athens, Sparta, Syracuse & Paestum' },
        color: '#4F6C8A',
        borderColor: '#91B4D6',
        labelLat: 39.2,
        labelLng: 21.6,
        summary: {
          es: 'En el umbral del Siglo de Oro clásico (Acrópolis de Atenas, Paestum, Agrigento), antes de que Roma cruce el Adriático.',
          en: 'On the threshold of the Classical Golden Age (Athenian Acropolis, Paestum, Agrigento) centuries before Roman rule.',
        },
        relationToRome: {
          es: 'Contacto comercial y cultural a través de las colonias griegas del sur de Italia (Cumas, Neápolis, Tarento).',
          en: 'Active cultural and commercial exchange via southern Italian colonies (Cumae, Neapolis, Tarentum).',
        },
        contemporaryArchitecture: {
          es: 'Templos dóricos perípteros en piedra (Paestum, Olimpia y pronto el Partenón), teatros y santuarios panhelénicos.',
          en: 'Doric peripteral stone temples (Paestum, Olympia and soon the Parthenon) and civic agoras.',
        },
        polygons: [POLY_MACEDON_GREECE, POLY_MAGNA_GRAECIA_509BC],
      },
      {
        id: 'carthago',
        name: { es: 'Imperio Marítimo de Cartago', en: 'Maritime Empire of Carthage' },
        latinLabel: 'CARTHAGO',
        region: { es: 'Norte de África y Mediterráneo Occidental', en: 'North Africa & Western Mediterranean' },
        capital: { es: 'Cartago (Túnez)', en: 'Carthage (Tunisia)' },
        color: '#A87432',
        borderColor: '#E5B572',
        labelLat: 35.8,
        labelLng: 6.2,
        summary: {
          es: 'En el propio 509 a.C. firma el primer tratado comercial con la recién nacida República Romana, reconociendo sus esferas navales.',
          en: 'Signs the first commercial treaty with the newborn Roman Republic in 509 BC, delineating western naval spheres.',
        },
        relationToRome: {
          es: 'Potencia aliada comercial durante más de dos siglos antes de convertirse en rival existencial en el 264 a.C.',
          en: 'Treaty partner for two centuries before becoming Rome’s existential rival in 264 BC.',
        },
        contemporaryArchitecture: {
          es: 'Puertos artificiales, murallas casamatadas púnicas y colonias costeras desde Túnez hasta Gadir y Lixus.',
          en: 'Engineered harbors, Punic casemate walls and coastal trading hubs from Tunisia to Gadir and Lixus.',
        },
        polygons: [POLY_CARTHAGE_264BC, POLY_SARDINIA_CORSICA],
      },
      {
        id: 'achaemenid',
        name: { es: 'Imperio Persa Aqueménida (Darío I)', en: 'Achaemenid Persian Empire (Darius I)' },
        latinLabel: 'IMPERIVM PERSICVM',
        region: { es: 'Oriente Próximo, Egipto, Irán y Asia Central', en: 'Near East, Egypt, Iran & Central Asia' },
        capital: { es: 'Persépolis, Susa y Babilonia', en: 'Persepolis, Susa & Babylon' },
        color: '#734E7A',
        borderColor: '#C8A3D1',
        labelLat: 33.0,
        labelLng: 48.0,
        summary: {
          es: 'La mayor superpotencia mundial del 509 a.C.: bajo Darío I el Grande abarca desde el Nilo y el Egeo hasta el río Indo, unida por el Camino Real.',
          en: 'Earth’s largest superpower in 509 BC: under Darius I the Great it stretches from the Nile and Aegean to the Indus River.',
        },
        relationToRome: {
          es: 'Dos mundos aún sin contacto directo; Roma es entonces una pequeña ciudad frente al coloso persa.',
          en: 'No direct contact yet; archaic Rome is a tiny Italian republic alongside the Persian colossus.',
        },
        contemporaryArchitecture: {
          es: 'Terrazas palaciegas hipóstilas de Persépolis (Apadana de columnas monumentales), Susa y relieves esmaltados de Babilonia.',
          en: 'Monumental hypostyle terraces of Persepolis (Apadana), Susa and glazed brick gates of Babylon.',
        },
        polygons: [POLY_ACHAEMENID_PERSIA_509BC],
      },
      {
        id: 'iberia',
        name: { es: 'Culturas Íbera y Tartésica', en: 'Iberian & Tartessian Cultures' },
        latinLabel: 'IBERIA',
        region: { es: 'Península Ibérica', en: 'Iberian Peninsula' },
        capital: { es: 'Oppida ibéricos y emporios fenicio-griegos', en: 'Iberian oppida & coastal emporia' },
        color: '#5D7060',
        borderColor: '#9EB8A2',
        labelLat: 40.4,
        labelLng: -4.2,
        summary: {
          es: 'Prósperos poblados fortificados ibéricos y pueblos célticos conectados con fenicios y griegos de Emporion.',
          en: 'Flourishing Iberian hill-towns and Celtic interior peoples trading with Phoenician and Greek colonies.',
        },
        relationToRome: {
          es: 'Sin contacto militar aún; tres siglos antes del desembarco de los Escipiones.',
          en: 'Three centuries prior to Roman arrival during the Second Punic War.',
        },
        contemporaryArchitecture: {
          es: 'Murallas ciclópeas, túmulos funerarios y santuarios de piedra esculpida.',
          en: 'Fortified hill oppida, chamber tombs and limestone sculpture sanctuaries.',
        },
        polygons: [POLY_IBERIA_FREE],
      },
      {
        id: 'gaul',
        name: { es: 'Europa Celta (Hallstatt / La Tène)', en: 'Celtic Europe (Hallstatt / La Tène)' },
        latinLabel: 'CELTICAE GENTES',
        region: { es: 'Galia, Britania y Europa Occidental', en: 'Gaul, Britain & Western Europe' },
        capital: { es: 'Principados fortificados (Heuneburg, Mont Lassois)', en: 'Princely hillforts (Heuneburg, Mont Lassois)' },
        color: '#4F6A78',
        borderColor: '#91B4C4',
        labelLat: 47.4,
        labelLng: 2.2,
        summary: {
          es: 'Aristocracias guerreras y comerciales celtas que en el 390 a.C. llegarán incluso a saquear brevemente la propia Roma.',
          en: 'Wealthy Celtic warrior-trading societies whose southern tribes would briefly sack Rome in 390 BC.',
        },
        relationToRome: {
          es: 'Foco de expansión celta hacia el valle del Po y frontera norte de Italia.',
          en: 'Northern transalpine peoples expanding into northern Italy’s Po Valley.',
        },
        contemporaryArchitecture: {
          es: 'Fortalezas en colina con murallas de adobe y madera y grandes túmulos principescos.',
          en: 'Walled hilltop citadels and monumental princely burial mounds.',
        },
        polygons: [POLY_GAUL_CELTS, POLY_BRITANNIA_CELTS],
      },
      makeGermania(
        'Pueblos protogermánicos de la Edad del Hierro nórdica al norte de Europa Central.',
        'Early Nordic Iron Age Germanic societies across Northern and Central Europe.',
      ),
      makeGaramantes(),
      makeKushMeroe(),
      makeIndia(
        'Mahajanapadas · India Clásica Temprana',
        'Mahajanapadas · Early Classical India',
        'Época de los dieciséis grandes reinos del Ganges (Magadha) y nacimiento del budismo y el jainismo.',
        'Era of the sixteen great Ganges kingdoms (Magadha) and the rise of Buddhism and Jainism.',
      ),
      makeHanChina(
        'Dinastía Zhou Oriental (Confucio)',
        'Eastern Zhou Dynasty (Confucius)',
        'Periodo de Primaveras y Otoños: florecimiento filosófico de Confucio y Lao-Tsé y primeras murallas estatales chinas.',
        'Spring and Autumn period: philosophical flowering of Confucius and Laozi alongside early walled cities.',
      ),
    ],
  },

  {
    id: 'rep-264bc',
    year: -264,
    yearLabel: { es: '264 a.C.', en: '264 BC' },
    romanNumeral: 'CCLXIV a.C.',
    phaseTitle: { es: 'República Temprana · Unificación de Italia', en: 'Early Republic · Unification of Italy' },
    rulersLabel: { es: 'Senado y Cónsules (SPQR)', en: 'Senate & Consuls (SPQR)' },
    linkedTimelineDynastyId: 'republica',
    headline: {
      es: 'Roma domina la Península Itálica frente al coloso marítimo de Cartago y los reinos helenísticos',
      en: 'Rome unifies the Italian Peninsula facing maritime Carthage and the Hellenistic kingdoms',
    },
    summary: {
      es: 'En vísperas de la Primera Guerra Púnica, Roma es una potencia regional italiana que comienza a trazar la Via Appia, mientras Cartago controla el Mediterráneo occidental y los reinos helenísticos (Ptolomeos y Seléucidas) dominan Oriente.',
      en: 'On the eve of the First Punic War, Rome is an Italian regional power laying the Via Appia while Carthage rules the western sea and Hellenistic dynasties dominate the East.',
    },
    documentaryCaption: {
      es: '264 a.C. — Italia unificada bajo Roma. Las legiones cruzan el estrecho de Mesina y desencadenan la Primera Guerra Púnica contra Cartago.',
      en: '264 BC — Italy stands unified. Roman legions cross the Strait of Messina, igniting the First Punic War against Carthage.',
    },
    areaSqKm: '0,15 M km²',
    areaSqKmNumeric: 0.15,
    camera: { lat: 38.2, lng: 15.2, zoom: 3.55, pitch: 38, bearing: -8 },
    romanPolygons: [POLY_ITALY_CORE],
    campaigns: [
      {
        id: 'cmp-sicily-264',
        name: { es: 'Invasión de Sicilia (I Guerra Púnica)', en: 'Invasion of Sicily (1st Punic War)' },
        yearTag: '264–241 a.C.',
        kind: 'roman',
        coords: [[12.48, 41.89], [14.26, 40.85], [15.65, 38.15], [13.36, 38.11]],
      },
      {
        id: 'cmp-sardinia-238',
        name: { es: 'Toma de Córcega y Cerdeña', en: 'Capture of Corsica & Sardinia' },
        yearTag: '238 a.C.',
        kind: 'roman',
        coords: [[12.24, 41.73], [9.45, 42.10], [9.12, 39.22]],
      },
    ],
    provinces: [
      { name: 'ITALIA', lat: 42.2, lng: 13.0 },
      { name: 'MARE NOSTRVM', lat: 35.8, lng: 17.8 },
    ],
    contemporaries: [
      {
        id: 'carthago',
        name: { es: 'República de Cartago', en: 'Carthaginian Republic' },
        latinLabel: 'CARTHAGO',
        region: { es: 'Mediterráneo Occidental y Norte de África', en: 'Western Mediterranean & North Africa' },
        capital: { es: 'Cartago (Túnez)', en: 'Carthage (Tunisia)' },
        color: '#A87432',
        borderColor: '#E5B572',
        labelLat: 35.8,
        labelLng: 6.2,
        summary: {
          es: 'Talasocracia fenicio-púnica que dominaba el comercio naval desde Túnez hasta Sicilia, Cerdeña y el sur de Hispania.',
          en: 'Phoenician-Punic maritime empire dominating naval commerce from Tunisia to Sicily, Sardinia and southern Iberia.',
        },
        relationToRome: {
          es: 'Rival existencial de Roma en las tres Guerras Púnicas (264–146 a.C.).',
          en: 'Rome’s existential rival across the three Punic Wars (264–146 BC).',
        },
        contemporaryArchitecture: {
          es: 'Puerto circular militar (Cothon), barrios ortogonales en ladera (Byrsa), muros en opus africanum y arquitectura funeraria monumental.',
          en: 'Circular military harbor (Cothon), gridded terraced housing (Byrsa) and opus africanum masonry.',
        },
        polygons: [POLY_CARTHAGE_264BC, POLY_SICILY, POLY_SARDINIA_CORSICA],
      },
      {
        id: 'iberia',
        name: { es: 'Pueblos Íberos y Celtíberos', en: 'Iberian & Celtiberian Peoples' },
        latinLabel: 'IBERIA',
        region: { es: 'Península Ibérica', en: 'Iberian Peninsula' },
        capital: { es: 'Oppida fortificados (Numancia, Sagunto, Ullastret)', en: 'Fortified oppida (Numantia, Saguntum)' },
        color: '#5D7060',
        borderColor: '#9EB8A2',
        labelLat: 40.4,
        labelLng: -4.2,
        summary: {
          es: 'Mosaico de reinos y tribus íberas en el litoral mediterráneo y celtíberas/lusitanas en la meseta y el Atlántico.',
          en: 'Mosaic of Iberian city-states along the Mediterranean coast and Celtiberian/Lusitanian tribes inland.',
        },
        relationToRome: {
          es: 'Escenario decisivo de la expansión romana a partir del 218 a.C.',
          en: 'Decisive theater of Roman expansion beginning in 218 BC.',
        },
        contemporaryArchitecture: {
          es: 'Oppida amurallados en colina con torres poligonales, santuarios rupestres y escultura pétrea (Dama de Elche).',
          en: 'Hilltop walled oppida with stone bastions, sanctuaries and carved limestone monuments.',
        },
        polygons: [POLY_IBERIA_FREE],
      },
      {
        id: 'gaul',
        name: { es: 'Pueblos Galos y Celtas', en: 'Gallic & Celtic Tribes' },
        latinLabel: 'GALLIA CELTICA',
        region: { es: 'Europa Occidental y Britania', en: 'Western Europe & Britain' },
        capital: { es: 'Oppida (Bibracte, Gergovia, Alesia)', en: 'Oppida (Bibracte, Gergovia, Alesia)' },
        color: '#4F6A78',
        borderColor: '#91B4C4',
        labelLat: 47.4,
        labelLng: 2.2,
        summary: {
          es: 'Prósperas confederaciones celtas de la cultura de La Tène con metalurgia avanzada y densa red de oppida comerciales.',
          en: 'Prosperous La Tène Celtic confederations famed for ironworking and fortified commercial oppida.',
        },
        relationToRome: {
          es: 'Vecinos al norte de los Alpes; comercio con Massalia y conflictos recurrentes hasta la conquista de César.',
          en: 'Northern transalpine neighbors trading via Massalia prior to Caesar’s conquest.',
        },
        contemporaryArchitecture: {
          es: 'Fortificaciones murus gallicus (entramado de vigas clavadas y piedra), recintos rituales y viviendas circulares/rectangulares.',
          en: 'Murus gallicus timber-and-stone ramparts, ritual enclosures and timber halls.',
        },
        polygons: [POLY_GAUL_CELTS, POLY_BRITANNIA_CELTS],
      },
      makeGermania(
        'Pueblos germánicos septentrionales en expansión hacia la cuenca del Rin y el Elba.',
        'Northern Germanic tribes expanding toward the Rhine and Elbe basins.',
      ),
      {
        id: 'numidia-mauretania',
        name: { es: 'Reinos de Numidia y Mauretania', en: 'Kingdoms of Numidia & Mauretania' },
        latinLabel: 'NVMIDIA · MAVRETANIA',
        region: { es: 'Magreb (Marruecos y Argelia)', en: 'Maghreb (Morocco & Algeria)' },
        capital: { es: 'Cirta, Volubilis y Siga', en: 'Cirta, Volubilis & Siga' },
        color: '#8B6D52',
        borderColor: '#D4B090',
        labelLat: 33.4,
        labelLng: -2.2,
        summary: {
          es: 'Reinos amazigh (bereberes) independientes de gran caballería y sofisticada síntesis monumental púnico-helenística.',
          en: 'Independent Amazigh kingdoms renowned for elite cavalry and Punic-Hellenistic royal architecture.',
        },
        relationToRome: {
          es: 'Árbitros clave en las Guerras Púnicas y luego reinos aliados antes de su integración provincial.',
          en: 'Kingmakers during the Punic Wars and later client kingdoms prior to provincial integration.',
        },
        contemporaryArchitecture: {
          es: 'Grandes mausoleos reales circulares escalonados (Medracen, Tumba de la Cristiana) y palacios helenísticos en Cirta y Volubilis.',
          en: 'Monumental circular stepped royal mausolea (Medracen) and Hellenistic royal quarters at Cirta and Volubilis.',
        },
        polygons: [POLY_NUMIDIA_MAURETANIA],
      },
      {
        id: 'macedon-greece',
        name: { es: 'Reino de Macedonia y Ligas Griegas', en: 'Kingdom of Macedon & Greek Leagues' },
        latinLabel: 'MACEDONIA · GRAECIA',
        region: { es: 'Grecia y Balcanes', en: 'Greece & Balkans' },
        capital: { es: 'Pela, Atenas y Corinto', en: 'Pella, Athens & Corinth' },
        color: '#4F6C8A',
        borderColor: '#91B4D6',
        labelLat: 39.8,
        labelLng: 22.0,
        summary: {
          es: 'Foco cultural helenístico heredero de Alejandro Magno, maestro indiscutible de los órdenes clásicos y el urbanismo hipodámico.',
          en: 'Hellenistic cultural heartland inheriting Alexander’s legacy and perfecting classical orders and gridded urbanism.',
        },
        relationToRome: {
          es: 'Referente artístico absoluto de Roma antes de ser absorbida tras las Guerras Macedónicas (146 a.C.).',
          en: 'Rome’s supreme artistic benchmark prior to annexation after the Macedonian Wars (146 BC).',
        },
        contemporaryArchitecture: {
          es: 'Stoas monumentales, teatros acústicos en piedra, palacios con patios peristilos y orden corintio.',
          en: 'Monumental stoas, stone acoustic theatres, peristyle palaces and the Corinthian order.',
        },
        polygons: [POLY_MACEDON_GREECE],
      },
      {
        id: 'ptolemaic-egypt',
        name: { es: 'Egipto Ptolemaico', en: 'Ptolemaic Egypt' },
        latinLabel: 'AEGYPTVS PTOLEMAICA',
        region: { es: 'Egipto y Cirenaica', en: 'Egypt & Cyrenaica' },
        capital: { es: 'Alejandría', en: 'Alexandria' },
        color: '#9C8244',
        borderColor: '#E3C77E',
        labelLat: 28.0,
        labelLng: 30.2,
        summary: {
          es: 'El reino helenístico más rico del Mediterráneo, sede de la Gran Biblioteca y del recién inaugurado Faro de Alejandría.',
          en: 'Wealthiest Hellenistic kingdom, home to the Great Library and the newly completed Lighthouse of Alexandria.',
        },
        relationToRome: {
          es: 'Granero y potencia diplomática independiente hasta el 30 a.C. (Cleopatra VII).',
          en: 'Independent Mediterranean granary and diplomatic power until 30 BC (Cleopatra VII).',
        },
        contemporaryArchitecture: {
          es: 'Faro de Alejandría (114 m), templos faraónico-ptolemaicos (Edfu, Filé) y urbanismo ortogonal monumental.',
          en: 'Lighthouse of Alexandria (114 m), Ptolemaic stone temples (Edfu, Philae) and orthogonal port cities.',
        },
        polygons: [POLY_PTOLEMAIC_EGYPT],
      },
      {
        id: 'seleucid',
        name: { es: 'Imperio Seléucida', en: 'Seleucid Empire' },
        latinLabel: 'REGNVM SELEVCI',
        region: { es: 'Anatolia, Siria, Mesopotamia e Irán', en: 'Anatolia, Syria, Mesopotamia & Iran' },
        capital: { es: 'Antioquía y Seleucia del Tigris', en: 'Antioch & Seleucia on the Tigris' },
        color: '#735882',
        borderColor: '#BA9CC9',
        labelLat: 35.8,
        labelLng: 45.0,
        summary: {
          es: 'Mayor estado sucesor del imperio de Alejandro Magno, extendido desde el Egeo hasta Asia Central.',
          en: 'Largest successor state of Alexander the Great, spanning from the Aegean Sea to Central Asia.',
        },
        relationToRome: {
          es: 'Aún alejado de Roma en 264 a.C.; chocará con la República en el siglo II a.C.',
          en: 'Still distant from Rome in 264 BC; later clashes with the Republic in the 2nd century BC.',
        },
        contemporaryArchitecture: {
          es: 'Ciudades helenísticas planificadas (Antioquía, Apamea, Dura Europos) con calles porticadas y templos jónicos gigantes.',
          en: 'Planned Hellenistic cities (Antioch, Apamea) featuring colonnaded avenues and colossal Ionic temples.',
        },
        polygons: [POLY_SELEUCID_264],
      },
      makeGaramantes(),
      makeKushMeroe(),
      makeIndia(
        'Imperio Maurya (Ashoka)',
        'Maurya Empire (Ashoka)',
        'Primer gran imperio panindio en su apogeo bajo el emperador Ashoka (268–232 a.C.), unido por una extensa red viaria y edictos pétreos.',
        'First pan-Indian empire at its peak under Emperor Ashoka (268–232 BC), unified by royal roads and stone edicts.',
      ),
      makeHanChina(
        'Reinos Combatientes · Ascenso Qin',
        'Warring States · Rise of Qin',
        'Últimas décadas antes de la unificación imperial de China por Qin Shi Huang (221 a.C.) y los primeros tramos de la Gran Muralla.',
        'Final decades before Qin Shi Huang’s imperial unification of China (221 BC) and early Great Wall fortifications.',
      ),
    ],
  },

  {
    id: 'rep-146bc',
    year: -146,
    yearLabel: { es: '146 a.C.', en: '146 BC' },
    romanNumeral: 'CXLVI a.C.',
    phaseTitle: { es: 'Hegemonía Mediterránea · Caída de Cartago', en: 'Mediterranean Hegemony · Fall of Carthage' },
    rulersLabel: { es: 'República Romana · Escipión Emiliano', en: 'Roman Republic · Scipio Aemilianus' },
    linkedTimelineDynastyId: 'republica',
    headline: {
      es: 'Tras destruir Cartago y Corinto, Roma domina ya las dos orillas del Mediterráneo central',
      en: 'After conquering Carthage and Corinth, Rome commands both shores of the central Mediterranean',
    },
    summary: {
      es: 'En un solo año (146 a.C.), Roma funda la provincia de África y absorbe Grecia y Macedonia. Mientras la República asimila la arquitectura griega y perfecciona el opus caementicium, en Oriente nace el Imperio Parto y en China despega la Dinastía Han.',
      en: 'In a single year (146 BC), Rome establishes Africa Province and absorbs Greece. As the Republic fuses Greek orders with Roman concrete, Parthia rises in Iran and the Han Dynasty launches in China.',
    },
    documentaryCaption: {
      es: '146 a.C. — Caída simultánea de Cartago y Corinto. Roma salta a Hispania, Grecia y el Norte de África: nace la hegemonía mediterránea.',
      en: '146 BC — Simultaneous fall of Carthage and Corinth. Rome leaps into Hispania, Greece and North Africa, seizing Mediterranean hegemony.',
    },
    areaSqKm: '1,35 M km²',
    areaSqKmNumeric: 1.35,
    camera: { lat: 37.6, lng: 13.5, zoom: 3.25, pitch: 38, bearing: -4 },
    romanPolygons: [ROMA_146BC_MAIN, POLY_SICILY, POLY_SARDINIA_CORSICA, ROMA_146BC_HISPANIA, ROMA_146BC_AFRICA],
    campaigns: [
      {
        id: 'cmp-hispania-146',
        name: { es: 'Conquista de Hispania (Escipión)', en: 'Conquest of Hispania (Scipio)' },
        yearTag: '218–146 a.C.',
        kind: 'roman',
        coords: [[12.48, 41.89], [8.93, 44.41], [1.24, 41.12], [-0.98, 37.60], [-4.78, 37.88]],
      },
      {
        id: 'cmp-carthage-146',
        name: { es: 'Asedio y Caída de Cartago', en: 'Siege & Fall of Carthage' },
        yearTag: '149–146 a.C.',
        kind: 'roman',
        coords: [[13.36, 38.11], [11.80, 37.50], [10.33, 36.85]],
      },
      {
        id: 'cmp-greece-146',
        name: { es: 'Guerras Macedónicas y Corinto', en: 'Macedonian Wars & Corinth' },
        yearTag: '168–146 a.C.',
        kind: 'roman',
        coords: [[17.94, 40.63], [20.50, 40.50], [22.94, 40.64], [22.93, 37.90]],
      },
    ],
    provinces: [
      { name: 'ITALIA', lat: 42.3, lng: 13.0 },
      { name: 'HISPANIA', lat: 39.2, lng: -2.2 },
      { name: 'AFRICA', lat: 35.8, lng: 9.8 },
      { name: 'MACEDONIA · GRAECIA', lat: 39.6, lng: 22.2 },
      { name: 'MARE NOSTRVM', lat: 36.2, lng: 16.5 },
    ],
    contemporaries: [
      {
        id: 'gaul',
        name: { es: 'Galia y Britania Celtas', en: 'Celtic Gaul & Britain' },
        latinLabel: 'GALLIA · BRITANNIA',
        region: { es: 'Europa Occidental', en: 'Western Europe' },
        capital: { es: 'Oppida confederados', en: 'Confederated oppida' },
        color: '#4F6A78',
        borderColor: '#91B4C4',
        labelLat: 47.4,
        labelLng: 2.2,
        summary: {
          es: 'Territorios celtas independientes en su máximo dinamismo urbano (oppida) antes de las campañas de Julio César.',
          en: 'Independent Celtic territories at the height of oppidum urbanization before Caesar’s Gallic Wars.',
        },
        relationToRome: {
          es: 'Frontera comercial y militar al norte de la Galia Cisalpina.',
          en: 'Commercial and military frontier north of Cisalpine Gaul.',
        },
        contemporaryArchitecture: {
          es: 'Oppida amurallados, talleres metalúrgicos y santuarios celtas.',
          en: 'Fortified oppida, workshops and Celtic wooden sanctuaries.',
        },
        polygons: [POLY_GAUL_CELTS, POLY_BRITANNIA_CELTS],
      },
      makeGermania(
        'Tribus germánicas (Cimbrios, Teutones, Suevos) desplazándose hacia Europa Central.',
        'Germanic tribes (Cimbri, Teutones, Suebi) migrating across Central Europe.',
      ),
      {
        id: 'numidia-mauretania',
        name: { es: 'Reinos de Numidia y Mauretania', en: 'Kingdoms of Numidia & Mauretania' },
        latinLabel: 'NVMIDIA · MAVRETANIA',
        region: { es: 'Argelia y Marruecos', en: 'Algeria & Morocco' },
        capital: { es: 'Cirta, Iol (Cherchell) y Volubilis', en: 'Cirta, Iol (Cherchell) & Volubilis' },
        color: '#8B6D52',
        borderColor: '#D4B090',
        labelLat: 34.0,
        labelLng: -1.5,
        summary: {
          es: 'Reinos amazigh en pleno auge político bajo los sucesores de Masinisa (Micipsa, Jugurta) y el rey Boco I de Mauretania.',
          en: 'Amazigh kingdoms thriving under Masinissa’s heirs (Micipsa, Jugurtha) and Bocchus I of Mauretania.',
        },
        relationToRome: {
          es: 'Aliados clave contra Cartago y luego foco de la Guerra de Jugurta (112–105 a.C.).',
          en: 'Key allies against Carthage and later focal point of the Jugurthine War.',
        },
        contemporaryArchitecture: {
          es: 'Mausoleos regios en torre (Dougga, El Khroub) y urbanismo helenístico-púnico en Cirta, Volubilis y Lixus.',
          en: 'Royal tower mausolea (Dougga) and Punic-Hellenistic cities at Cirta, Volubilis and Lixus.',
        },
        polygons: [POLY_NUMIDIA_MAURETANIA],
      },
      {
        id: 'ptolemaic-egypt',
        name: { es: 'Egipto Ptolemaico', en: 'Ptolemaic Egypt' },
        latinLabel: 'AEGYPTVS',
        region: { es: 'Egipto y Cirenaica', en: 'Egypt & Cyrenaica' },
        capital: { es: 'Alejandría', en: 'Alexandria' },
        color: '#9C8244',
        borderColor: '#E3C77E',
        labelLat: 28.0,
        labelLng: 30.2,
        summary: {
          es: 'Reino helenístico aún independiente, epicentro científico, astronómico y arquitectónico del Mediterráneo oriental.',
          en: 'Still-independent Hellenistic kingdom and scientific, astronomical and architectural beacon of the eastern Mediterranean.',
        },
        relationToRome: {
          es: 'Aliado diplomático creciente y principal exportador de cereal hacia Roma.',
          en: 'Growing diplomatic ally and vital grain exporter to Rome.',
        },
        contemporaryArchitecture: {
          es: 'Ampliación de templos ptolemaicos (Kom Ombo, Dendera) y arquitectura palaciega alejandrina.',
          en: 'Grand Ptolemaic temples (Kom Ombo, Dendera) and Alexandrian palaces.',
        },
        polygons: [POLY_PTOLEMAIC_EGYPT],
      },
      {
        id: 'seleucid',
        name: { es: 'Imperio Seléucida (Siria)', en: 'Seleucid Empire (Syria)' },
        latinLabel: 'SYRIA SELEVCI',
        region: { es: 'Siria y Levante', en: 'Syria & Levant' },
        capital: { es: 'Antioquía del Orontes', en: 'Antioch on the Orontes' },
        color: '#735882',
        borderColor: '#BA9CC9',
        labelLat: 35.5,
        labelLng: 39.2,
        summary: {
          es: 'Antiguo gigante helenístico ahora comprimido entre el avance romano por occidente y la expansión parta por oriente.',
          en: 'Former Hellenistic giant now squeezed between Roman expansion from the west and Parthia from the east.',
        },
        relationToRome: {
          es: 'Debilitado tras la Paz de Apamea (188 a.C.) hasta su anexión por Pompeyo en 63 a.C.',
          en: 'Weakened after the Treaty of Apamea (188 BC) until annexation by Pompey in 63 BC.',
        },
        contemporaryArchitecture: {
          es: 'Urbanismo helenístico sirio de grandes avenidas columnadas.',
          en: 'Syrian Hellenistic cities with grand colonnaded avenues.',
        },
        polygons: [POLY_SELEUCID_146],
      },
      makeParthia(
        'Bajo Mitrídates I (171–132 a.C.), los partos arrebatan Media y Mesopotamia a los seléucidas y nacen como imperio euroasiático.',
        'Under Mithridates I (171–132 BC), Parthia seizes Iran and Mesopotamia from the Seleucids, emerging as a Eurasian superpower.',
      ),
      makeGaramantes(),
      makeKushMeroe(),
      makeHanChina(
        'Dinastía Han Occidental',
        'Western Han Dynasty',
        'Bajo el emperador Wu (Han Wudi, 141–87 a.C.), China alcanza una edad de oro y abre oficialmente la Ruta de la Seda hacia Occidente.',
        'Under Emperor Wu (141–87 BC), Han China enters a golden age and opens the Silk Road toward the West.',
      ),
    ],
  },

  {
    id: 'rep-44bc',
    year: -44,
    yearLabel: { es: '44 a.C.', en: '44 BC' },
    romanNumeral: 'XLIV a.C.',
    phaseTitle: { es: 'República Tardía · Julio César', en: 'Late Republic · Julius Caesar' },
    rulersLabel: { es: 'Cayo Julio César (Dictator Perpetuo)', en: 'Gaius Julius Caesar (Dictator Perpetuo)' },
    linkedTimelineDynastyId: 'republica',
    headline: {
      es: 'La conquista de la Galia y Oriente convierte a la República en un imperio continental listo para el Principado',
      en: 'Caesar’s conquest of Gaul and Pompey’s East forge a continental empire on the brink of the Principate',
    },
    summary: {
      es: 'Con toda la Galia incorporada hasta el Rin, Hispania, Grecia, Anatolia, Siria y África, Roma rodea ya casi por completo el Mediterráneo. Solo Egipto Ptolemaico (Cleopatra VII) y Mauretania permanecen como reinos independientes, mientras el Imperio Parto consolida su poder en Persia.',
      en: 'With Gaul conquered to the Rhine alongside Hispania, Greece, Anatolia, Syria and Africa, Rome nearly encircles the Mediterranean. Only Cleopatra’s Egypt and Mauretania remain outside, while Parthia anchors the East.',
    },
    documentaryCaption: {
      es: '44 a.C. — Julio César somete toda la Galia hasta el Rin y Pompeyo incorpora Siria y Anatolia: la República se vuelve un imperio tricontinental.',
      en: '44 BC — Julius Caesar subdues Gaul to the Rhine while Pompey annexes Anatolia and Syria, forging a tri-continental empire.',
    },
    areaSqKm: '2,95 M km²',
    areaSqKmNumeric: 2.95,
    camera: { lat: 40.2, lng: 14.0, zoom: 3.15, pitch: 40, bearing: 6 },
    romanPolygons: [ROMA_44BC_WEST, POLY_SICILY, POLY_SARDINIA_CORSICA, ROMA_44BC_AFRICA],
    campaigns: [
      {
        id: 'cmp-gaul-caesar',
        name: { es: 'Guerra de las Galias (Julio César)', en: 'Gallic Wars (Julius Caesar)' },
        yearTag: '58–50 a.C.',
        kind: 'roman',
        coords: [[8.93, 44.41], [5.40, 43.80], [4.82, 45.76], [4.49, 47.53], [2.35, 48.85], [6.64, 49.75]],
      },
      {
        id: 'cmp-east-pompey',
        name: { es: 'Campañas de Oriente · Anatolia y Siria', en: 'Eastern Campaigns · Anatolia & Syria' },
        yearTag: '66–63 a.C.',
        kind: 'roman',
        coords: [[23.72, 37.97], [28.98, 41.01], [32.85, 39.92], [36.16, 36.20], [35.22, 31.78]],
      },
      {
        id: 'cmp-numidia-caesar',
        name: { es: 'Anexión de Numidia y Tripolitania', en: 'Annexation of Numidia & Tripolitania' },
        yearTag: '46 a.C.',
        kind: 'roman',
        coords: [[10.33, 36.85], [9.21, 36.42], [10.71, 35.30], [14.29, 32.64]],
      },
    ],
    provinces: [
      { name: 'GALLIA', lat: 46.8, lng: 2.6 },
      { name: 'HISPANIA', lat: 40.0, lng: -3.5 },
      { name: 'ITALIA', lat: 42.3, lng: 13.0 },
      { name: 'AFRICA', lat: 34.5, lng: 10.2 },
      { name: 'GRAECIA', lat: 39.2, lng: 22.0 },
      { name: 'ASIA · SYRIA', lat: 38.6, lng: 33.0 },
      { name: 'MARE NOSTRVM', lat: 35.6, lng: 17.5 },
    ],
    contemporaries: [
      {
        id: 'britannia-free',
        name: { es: 'Reinos Celtas de Britania', en: 'Celtic Kingdoms of Britain' },
        latinLabel: 'BRITANNIA',
        region: { es: 'Islas Británicas', en: 'British Isles' },
        capital: { es: 'Camulodunum y Verulamium', en: 'Camulodunum & Verulamium' },
        color: '#4F6A78',
        borderColor: '#91B4C4',
        labelLat: 53.0,
        labelLng: -2.0,
        summary: {
          es: 'Tras las dos expediciones exploratorias de Julio César (55–54 a.C.), los reinos britanos siguen independientes durante un siglo más.',
          en: 'Following Caesar’s two exploratory crossings (55–54 BC), British kingdoms remain independent for another century.',
        },
        relationToRome: {
          es: 'Intercambio de estaño, plata y grano con la Galia romana.',
          en: 'Active tin, silver and grain trade with Roman Gaul.',
        },
        contemporaryArchitecture: {
          es: 'Grandes casas redondas celtas y fortalezas de colina (Maiden Castle).',
          en: 'Monumental timber roundhouses and concentric hillforts (Maiden Castle).',
        },
        polygons: [POLY_BRITANNIA_CELTS, POLY_CALEDONIA_PICTS],
      },
      makeGermania(
        'El río Rin se fija como frontera entre la Galia romana de César y las tribus de Germania Magna.',
        'The Rhine is fixed as the frontier between Caesar’s Roman Gaul and free Germania Magna.',
      ),
      {
        id: 'dacia',
        name: { es: 'Reino de Dacia (Burebista)', en: 'Kingdom of Dacia (Burebista)' },
        latinLabel: 'DACIA',
        region: { es: 'Cárpatos y Bajo Danubio (Rumanía)', en: 'Carpathians & Lower Danube (Romania)' },
        capital: { es: 'Sarmizegetusa Regia', en: 'Sarmizegetusa Regia' },
        color: '#5B6D5B',
        borderColor: '#A1BA9F',
        labelLat: 46.2,
        labelLng: 24.8,
        summary: {
          es: 'Poderoso reino unificado en los montes Cárpatos, célebre por sus minas de oro y fortalezas ciclópeas de montaña.',
          en: 'Formidable unified Carpathian kingdom famed for gold mines and stone mountain citadels.',
        },
        relationToRome: {
          es: 'Principal amenaza en el Danubio hasta su conquista por Trajano en 106 d.C.',
          en: 'Major Danubian rival until Trajan’s conquest in 106 AD.',
        },
        contemporaryArchitecture: {
          es: 'Fortalezas dacias en murus dacicus y santuarios solares circulares de piedra en Sarmizegetusa.',
          en: 'Murus dacicus ashlar citadels and circular stone solar sanctuaries at Sarmizegetusa.',
        },
        polygons: [POLY_DACIA],
      },
      {
        id: 'mauretania-free',
        name: { es: 'Reino de Mauretania', en: 'Kingdom of Mauretania' },
        latinLabel: 'MAVRETANIA',
        region: { es: 'Marruecos y oeste de Argelia', en: 'Morocco & Western Algeria' },
        capital: { es: 'Volubilis e Iol (Cherchell)', en: 'Volubilis & Iol (Cherchell)' },
        color: '#8B6D52',
        borderColor: '#D4B090',
        labelLat: 33.6,
        labelLng: -4.2,
        summary: {
          es: 'Próspero reino cliente amazigh que pronto florecerá culturalmente bajo Juba II y Cleopatra Selene.',
          en: 'Prosperous Amazigh client kingdom soon to flourish artistically under Juba II and Cleopatra Selene.',
        },
        relationToRome: {
          es: 'Aliado estrecho de César y Augusto antes de convertirse en las dos provincias mauretanas (40 d.C.).',
          en: 'Close ally of Caesar and Augustus before becoming two Roman provinces in 40 AD.',
        },
        contemporaryArchitecture: {
          es: 'Palacios helenísticos en Cherchell, teatro y casas de peristilo en Volubilis y factorías en Lixus.',
          en: 'Hellenistic royal architecture at Cherchell, peristyle residences at Volubilis and Lixus.',
        },
        polygons: [POLY_MAURETANIA_KINGDOM],
      },
      {
        id: 'ptolemaic-egypt',
        name: { es: 'Egipto Ptolemaico (Cleopatra VII)', en: 'Ptolemaic Egypt (Cleopatra VII)' },
        latinLabel: 'AEGYPTVS',
        region: { es: 'Egipto', en: 'Egypt' },
        capital: { es: 'Alejandría', en: 'Alexandria' },
        color: '#9C8244',
        borderColor: '#E3C77E',
        labelLat: 27.6,
        labelLng: 30.8,
        summary: {
          es: 'Último gran reino helenístico independiente del Mediterráneo, gobernado por Cleopatra VII.',
          en: 'Last independent Hellenistic kingdom of the Mediterranean, ruled by Cleopatra VII.',
        },
        relationToRome: {
          es: 'Alianza política directa con César y Marco Antonio antes de su anexión imperial en 30 a.C.',
          en: 'Direct dynastic alliance with Caesar and Mark Antony until imperial annexation in 30 BC.',
        },
        contemporaryArchitecture: {
          es: 'Cesareo de Alejandría, complejos templarios de Dendera y palacios reales sobre el puerto.',
          en: 'Caesareum of Alexandria, Dendera temple complex and royal harbor palaces.',
        },
        polygons: [POLY_PTOLEMAIC_EGYPT],
      },
      {
        id: 'nabataea',
        name: { es: 'Reino Nabateo (Petra)', en: 'Nabataean Kingdom (Petra)' },
        latinLabel: 'ARABIA NABATAEA',
        region: { es: 'Jordania, Néguev y norte de Arabia', en: 'Jordan, Negev & Northern Arabia' },
        capital: { es: 'Petra', en: 'Petra' },
        color: '#996250',
        borderColor: '#DF9F8A',
        labelLat: 29.8,
        labelLng: 36.6,
        summary: {
          es: 'Riquísimo reino caravanero dueño de la Ruta del Incienso, en el apogeo de su arquitectura rupestre helenística.',
          en: 'Wealthy caravan kingdom controlling the Incense Route at the zenith of its rock-cut architecture.',
        },
        relationToRome: {
          es: 'Reino aliado y socio comercial del Mediterráneo romano hasta su anexión en 106 d.C.',
          en: 'Allied trading kingdom until peaceful annexation as Arabia Petraea in 106 AD.',
        },
        contemporaryArchitecture: {
          es: 'Fachadas monumentales talladas en arenisca (Al-Khazneh / El Tesoro en Petra) e ingeniería hidráulica desértica.',
          en: 'Rock-cut sandstone monuments (Al-Khazneh in Petra) and advanced desert hydraulics.',
        },
        polygons: [POLY_NABATAEA],
      },
      makeParthia(
        'En pleno apogeo tras derrotar a Craso en Carras (53 a.C.), controlando todo el tráfico terrestre entre Asia y el Mediterráneo.',
        'At peak strength after defeating Crassus at Carrhae (53 BC), controlling overland Eurasian trade.',
      ),
      makeGaramantes(),
      makeKushMeroe(),
      makeHanChina(
        'Dinastía Han Occidental',
        'Western Han Dynasty',
        'Potencia hegemónica de Asia Oriental con más de 50 millones de habitantes, capital monumental en Chang’an y red comercial hasta Asia Central.',
        'East Asian hegemon with over 50 million people, monumental capital at Chang’an and trade reaching Central Asia.',
      ),
    ],
  },

  {
    id: 'aug-14ad',
    year: 14,
    yearLabel: { es: '14 d.C.', en: '14 AD' },
    romanNumeral: 'XIV d.C.',
    phaseTitle: { es: 'Principado de Augusto · Pax Romana', en: 'Principate of Augustus · Pax Romana' },
    rulersLabel: { es: 'Augusto (y Marco Agripa)', en: 'Augustus (& Marcus Agrippa)' },
    linkedTimelineDynastyId: 'julio-claudia',
    headline: {
      es: 'El Mediterráneo se cierra por completo como Mare Nostrum y nace el urbanismo clásico imperial',
      en: 'The Mediterranean closes entirely as Mare Nostrum while classical imperial urbanism takes root',
    },
    summary: {
      es: 'A la muerte de Augusto, Egipto, Hispania completa, los Alpes y el Danubio ya forman parte del Imperio. Vitruvio codifica la arquitectura clásica y proliferan colonias fundadas ex nihilo (Emerita Augusta, Lugdunum, Augusta Taurinorum) mientras Germania queda libre tras Teutoburgo (9 d.C.).',
      en: 'At Augustus’s death, Egypt, all of Hispania, the Alps and the Danube belong to Rome. Vitruvius codifies classical architecture and new colonies bloom across Europe while Germania remains independent after Teutoburg (9 AD).',
    },
    documentaryCaption: {
      es: '14 d.C. — Augusto cierra el Mare Nostrum incorporando Egipto, el norte de Hispania y la frontera alpino-danubiana. Comienza la Pax Romana.',
      en: '14 AD — Augustus closes the Mare Nostrum by annexing Egypt, northern Hispania and the Danube frontier, ushering in the Pax Romana.',
    },
    areaSqKm: '3,85 M km²',
    areaSqKmNumeric: 3.85,
    camera: { lat: 37.8, lng: 18.0, zoom: 3.05, pitch: 40, bearing: -4 },
    romanPolygons: [ROMA_14AD_MAIN, POLY_SICILY, POLY_SARDINIA_CORSICA],
    campaigns: [
      {
        id: 'cmp-egypt-30bc',
        name: { es: 'Anexión de Egipto (Accio y Alejandría)', en: 'Annexation of Egypt (Actium & Alexandria)' },
        yearTag: '31–30 a.C.',
        kind: 'roman',
        coords: [[20.75, 38.95], [24.80, 35.10], [29.89, 31.21], [31.24, 30.04], [32.90, 24.09]],
      },
      {
        id: 'cmp-danube-aug',
        name: { es: 'Avance hacia los Alpes y el Danubio', en: 'Alpine & Danube Frontier Advance' },
        yearTag: '16–9 a.C.',
        kind: 'roman',
        coords: [[12.48, 41.89], [13.78, 45.65], [16.37, 48.20], [19.04, 47.50], [24.80, 43.80]],
      },
      {
        id: 'cmp-cantabria',
        name: { es: 'Guerras Cántabras y Fundación de Mérida', en: 'Cantabrian Wars & Founding of Emerita' },
        yearTag: '29–19 a.C.',
        kind: 'roman',
        coords: [[1.24, 41.12], [-2.50, 42.20], [-6.33, 43.20], [-6.34, 38.92]],
      },
    ],
    provinces: [
      { name: 'HISPANIA', lat: 40.0, lng: -3.8 },
      { name: 'GALLIA', lat: 46.8, lng: 2.5 },
      { name: 'ITALIA', lat: 42.3, lng: 13.0 },
      { name: 'PANNONIA · ILLYRICVM', lat: 45.2, lng: 17.5 },
      { name: 'GRAECIA', lat: 39.0, lng: 22.0 },
      { name: 'ASIA · SYRIA', lat: 38.4, lng: 33.4 },
      { name: 'AEGYPTVS', lat: 27.6, lng: 30.8 },
      { name: 'AFRICA', lat: 34.0, lng: 10.6 },
      { name: 'MARE NOSTRVM', lat: 35.6, lng: 18.0 },
    ],
    contemporaries: [
      {
        id: 'britannia-free',
        name: { es: 'Reinos Celtas de Britania', en: 'Celtic Kingdoms of Britain' },
        latinLabel: 'BRITANNIA',
        region: { es: 'Islas Británicas', en: 'British Isles' },
        capital: { es: 'Camulodunum (Cunobelino)', en: 'Camulodunum (Cunobelinus)' },
        color: '#4F6A78',
        borderColor: '#91B4C4',
        labelLat: 53.0,
        labelLng: -2.0,
        summary: {
          es: 'Reinos britanos prósperos en estrecho contacto diplomático y comercial con Roma antes de la conquista de Claudio (43 d.C.).',
          en: 'Prosperous British kingdoms trading heavily with Rome prior to Claudius’s conquest (43 AD).',
        },
        relationToRome: {
          es: 'Comercio activo a través del Canal de la Mancha; príncipes clientes en Roma.',
          en: 'Active cross-Channel trade and diplomatic client ties.',
        },
        contemporaryArchitecture: {
          es: 'Oppida planificados y santuarios tribales de madera y tierra.',
          en: 'Planned oppida and monumental timber-and-earth sanctuaries.',
        },
        polygons: [POLY_BRITANNIA_CELTS, POLY_CALEDONIA_PICTS],
      },
      makeGermania(
        'Tras la batalla de Teutoburgo (9 d.C.), Augusto fija el Limes definitivo en el río Rin.',
        'After the Battle of Teutoburg Forest (9 AD), Augustus fixes the permanent frontier on the Rhine.',
      ),
      {
        id: 'dacia',
        name: { es: 'Reinos Dacios', en: 'Dacian Kingdoms' },
        latinLabel: 'DACIA',
        region: { es: 'Cárpatos', en: 'Carpathians' },
        capital: { es: 'Sarmizegetusa Regia', en: 'Sarmizegetusa Regia' },
        color: '#5B6D5B',
        borderColor: '#A1BA9F',
        labelLat: 46.2,
        labelLng: 24.8,
        summary: {
          es: 'Confederación dacia independiente al norte del Danubio que fortifica los Cárpatos frente a la frontera romana.',
          en: 'Independent Dacian confederation fortifying the Carpathian peaks north of the Danube.',
        },
        relationToRome: {
          es: 'Presión constante sobre la frontera del Bajo Danubio.',
          en: 'Persistent strategic pressure along the Lower Danube frontier.',
        },
        contemporaryArchitecture: {
          es: 'Ciudadelas pétreas de montaña en murus dacicus y santuarios astronómicos.',
          en: 'Stone mountain fortresses and astronomical sanctuaries.',
        },
        polygons: [POLY_DACIA],
      },
      {
        id: 'mauretania-free',
        name: { es: 'Reino de Mauretania (Juba II)', en: 'Kingdom of Mauretania (Juba II)' },
        latinLabel: 'REGNVM MAVRETANIAE',
        region: { es: 'Marruecos y oeste de Argelia', en: 'Morocco & Western Algeria' },
        capital: { es: 'Caesarea (Cherchell) y Volubilis', en: 'Caesarea (Cherchell) & Volubilis' },
        color: '#8B6D52',
        borderColor: '#D4B090',
        labelLat: 33.6,
        labelLng: -4.2,
        summary: {
          es: 'Bajo el rey erudito Juba II y Cleopatra Selene, Mauretania se convierte en un brillante puente cultural entre Roma, Alejandría y el Magreb.',
          en: 'Under scholar-king Juba II and Cleopatra Selene, Mauretania becomes a brilliant bridge between Rome, Alexandria and the Maghreb.',
        },
        relationToRome: {
          es: 'Reino cliente federado; anexionado por Claudio en 40–44 d.C. como Mauretania Tingitana y Caesariensis.',
          en: 'Federated client kingdom annexed by Claudius in 40–44 AD as Mauretania Tingitana and Caesariensis.',
        },
        contemporaryArchitecture: {
          es: 'Teatro clásico de Cherchell, gran biblioteca real, palacio de Volubilis y mausoleo regio de Tipasa.',
          en: 'Classical theatre of Cherchell, royal library, Volubilis palace and Royal Mausoleum near Tipasa.',
        },
        polygons: [POLY_MAURETANIA_KINGDOM],
      },
      {
        id: 'nabataea',
        name: { es: 'Reino Nabateo (Aretas IV)', en: 'Nabataean Kingdom (Aretas IV)' },
        latinLabel: 'NABATAEA',
        region: { es: 'Petra y Arabia Septentrional', en: 'Petra & Northern Arabia' },
        capital: { es: 'Petra', en: 'Petra' },
        color: '#996250',
        borderColor: '#DF9F8A',
        labelLat: 29.8,
        labelLng: 36.6,
        summary: {
          es: 'Edad de oro arquitectónica de Petra bajo Aretas IV (9 a.C.–40 d.C.): grandes fachadas rupestres, teatro y Qasr al-Bint.',
          en: 'Architectural golden age of Petra under Aretas IV (9 BC–40 AD): rock-cut facades, theatre and Qasr al-Bint.',
        },
        relationToRome: {
          es: 'Reino cliente independiente que controla el comercio del incienso hacia Siria y Egipto.',
          en: 'Independent client kingdom managing Arabian incense caravans toward Roman Syria and Egypt.',
        },
        contemporaryArchitecture: {
          es: 'Al-Khazneh, el Gran Templo, el Teatro rupestre y un avanzado sistema urbano de presas y cisternas.',
          en: 'Al-Khazneh, the Great Temple, rock-cut theatre and ingenious desert hydraulic systems.',
        },
        polygons: [POLY_NABATAEA],
      },
      {
        id: 'armenia',
        name: { es: 'Reino de Armenia', en: 'Kingdom of Armenia' },
        latinLabel: 'ARMENIA',
        region: { es: 'Meseta Armenia y Cáucaso', en: 'Armenian Highlands & Caucasus' },
        capital: { es: 'Artaxata y Tigranocerta', en: 'Artaxata & Tigranocerta' },
        color: '#6E6684',
        borderColor: '#B5ACCF',
        labelLat: 39.6,
        labelLng: 43.2,
        summary: {
          es: 'Reino estratégico tapón entre Roma y el Imperio Parto, de refinada cultura helenístico-irania.',
          en: 'Strategic buffer kingdom between Rome and Parthia blending Hellenistic and Iranian traditions.',
        },
        relationToRome: {
          es: 'Disputado diplomática y militarmente entre Augusto y los reyes arsácidas de Partia.',
          en: 'Diplomatically and militarily contested between Augustus and the Arsacid kings of Parthia.',
        },
        contemporaryArchitecture: {
          es: 'Templos clásicos perípteros en basalto (Garni) y ciudadelas fortificadas de montaña.',
          en: 'Classical basalt peripteral temples (Garni) and mountain fortresses.',
        },
        polygons: [POLY_ARMENIA],
      },
      makeParthia(
        'Tras el pacto diplomático con Augusto (20 a.C., devolución de las águilas de Craso), el Éufrates se consolida como frontera estable entre los dos mayores imperios de Occidente.',
        'After Augustus’s 20 BC diplomatic pact, the Euphrates stabilizes as the frontier between Eurasia’s two western superpowers.',
      ),
      makeGaramantes(),
      makeKushMeroe(),
      makeKushan(),
      makeHanChina(
        'China Imperial (Transición Han / Xin)',
        'Imperial China (Han / Xin Transition)',
        'Consolidación del modelo urbano imperial chino y del corredor de Hexi que alimenta el comercio eurasiático.',
        'Consolidation of Chinese imperial city planning and the Hexi Corridor feeding Eurasian trade.',
      ),
    ],
  },

  {
    id: 'ant-117ad',
    year: 117,
    yearLabel: { es: '117 d.C.', en: '117 AD' },
    romanNumeral: 'CXVII d.C.',
    phaseTitle: { es: 'Apogeo Territorial · Dinastía Antonina', en: 'Territorial Zenith · Antonine Golden Age' },
    rulersLabel: { es: 'Trajano y Adriano (Arq. Apolodoro de Damasco)', en: 'Trajan & Hadrian (Arch. Apollodorus)' },
    linkedTimelineDynastyId: 'antonina',
    headline: {
      es: 'Máxima extensión de la historia de Roma: del Atlántico y Escocia hasta el Golfo Pérsico y el Sáhara',
      en: 'Maximum extent of Roman history: from the Atlantic and Scotland to Mesopotamia and the Sahara',
    },
    summary: {
      es: 'Con 5 millones de km² y unos 65 millones de habitantes, Roma alcanza su cenit técnico y territorial: se levantan el Panteón de Adriano, el Foro de Trajano y ciudades coloniales impecables como Timgad y Djémila, conectadas por la Ruta de la Seda con Partia, el Imperio Kushán y la China Han.',
      en: 'Spanning 5 million km² and 65 million people, Rome hits its engineering and territorial summit—raising the Pantheon, Trajan’s Forum and textbook African colonies like Timgad and Djemila while trading along the Silk Road with Parthia, Kushan and Han China.',
    },
    documentaryCaption: {
      es: '117 d.C. — Máximo apogeo del Imperio bajo Trajano: Britania, Mauretania (Volubilis), Dacia, Petra y Mesopotamia coronan 5 millones de km².',
      en: '117 AD — Maximum territorial peak under Trajan: Britannia, Mauretania (Volubilis), Dacia, Petra and Mesopotamia crown 5 million km².',
    },
    areaSqKm: '5,00 M km²',
    areaSqKmNumeric: 5.0,
    camera: { lat: 38.2, lng: 21.5, zoom: 2.8, pitch: 42, bearing: 6 },
    romanPolygons: [ROMA_117AD_EURASIA, ROMA_117AD_AFRICA, ROMA_BRITANNIA, POLY_SICILY, POLY_SARDINIA_CORSICA],
    campaigns: [
      {
        id: 'cmp-britannia',
        name: { es: 'Conquista de Britania (Claudio · Agrícola)', en: 'Conquest of Britannia (Claudius · Agricola)' },
        yearTag: '43–84 d.C.',
        kind: 'roman',
        coords: [[2.35, 48.85], [1.60, 50.72], [-0.09, 51.51], [-1.08, 53.96], [-2.10, 55.00]],
      },
      {
        id: 'cmp-mauretania',
        name: { es: 'Integración de Mauretania (Volubilis · Sala)', en: 'Integration of Mauretania (Volubilis · Sala)' },
        yearTag: '40–44 d.C.',
        kind: 'roman',
        coords: [[10.33, 36.85], [2.19, 36.61], [-5.55, 34.07], [-6.82, 34.01]],
      },
      {
        id: 'cmp-dacia-trajan',
        name: { es: 'Guerras Dacias de Trajano', en: 'Trajan’s Dacian Wars' },
        yearTag: '101–106 d.C.',
        kind: 'roman',
        coords: [[19.04, 47.50], [21.60, 44.70], [23.30, 45.62], [25.60, 46.80]],
      },
      {
        id: 'cmp-parthia-trajan',
        name: { es: 'Campaña Parta · Armenia y Mesopotamia', en: 'Parthian Campaign · Armenia & Mesopotamia' },
        yearTag: '114–117 d.C.',
        kind: 'roman',
        coords: [[36.16, 36.20], [40.20, 38.00], [44.50, 33.10], [46.20, 31.10]],
      },
    ],
    provinces: [
      { name: 'BRITANNIA', lat: 52.6, lng: -1.6 },
      { name: 'GALLIA', lat: 46.8, lng: 2.5 },
      { name: 'HISPANIA', lat: 40.0, lng: -3.8 },
      { name: 'ITALIA', lat: 42.3, lng: 13.0 },
      { name: 'DACIA', lat: 46.2, lng: 24.6 },
      { name: 'GRAECIA', lat: 39.0, lng: 22.0 },
      { name: 'ASIA', lat: 39.0, lng: 32.2 },
      { name: 'SYRIA · MESOPOTAMIA', lat: 35.4, lng: 41.2 },
      { name: 'AEGYPTVS', lat: 27.6, lng: 30.8 },
      { name: 'AFRICA · NVMIDIA', lat: 35.4, lng: 8.6 },
      { name: 'MAVRETANIA', lat: 34.4, lng: -3.8 },
      { name: 'MARE NOSTRVM', lat: 35.4, lng: 18.2 },
    ],
    contemporaries: [
      {
        id: 'caledonia',
        name: { es: 'Caledonios y Pictos (Escocia)', en: 'Caledonians & Picts (Scotland)' },
        latinLabel: 'CALEDONIA',
        region: { es: 'Norte de Gran Bretaña', en: 'Northern Britain' },
        capital: { es: 'Confederaciones del norte (más allá del Muro de Adriano)', en: 'Northern tribes beyond Hadrian’s Wall' },
        color: '#4F6A78',
        borderColor: '#91B4C4',
        labelLat: 57.0,
        labelLng: -4.2,
        summary: {
          es: 'Pueblos britanos septentrionales nunca sometidos permanentemente por Roma, motivo directo de la construcción del Muro de Adriano (122 d.C.).',
          en: 'Northern tribes never permanently subdued by Rome, prompting construction of Hadrian’s Wall (122 AD).',
        },
        relationToRome: {
          es: 'Frontera septentrional más extrema del Imperio Romano.',
          en: 'Rome’s northernmost fortified imperial frontier.',
        },
        contemporaryArchitecture: {
          es: 'Brochs circulares de piedra seca de doble muro (hasta 13 m de altura) y castros.',
          en: 'Dry-stone double-walled circular broch towers (up to 13 m tall) and hillforts.',
        },
        polygons: [POLY_CALEDONIA_PICTS],
      },
      makeGermania(
        'Confederaciones germánicas (Marcomanos, Cuados, Queruscos, Godos) frente al Limes fortificado del Rin y Danubio.',
        'Germanic confederations (Marcomanni, Quadi, Goths) facing the fortified Rhine–Danube Limes.',
      ),
      {
        id: 'sarmatia',
        name: { es: 'Sármatas y Escitas', en: 'Sarmatians & Scythians' },
        latinLabel: 'SARMATIA',
        region: { es: 'Estepas Pónticas (Ucrania y sur de Rusia)', en: 'Pontic Steppes' },
        capital: { es: 'Pueblos nómadas ecuestres y ciudades del Bósforo', en: 'Equestrian steppe confederations' },
        color: '#5B6870',
        borderColor: '#9EAAB3',
        labelLat: 49.4,
        labelLng: 35.5,
        summary: {
          es: 'Confederaciones ecuestres iranias de las estepas al norte del Mar Negro, célebres por su caballería acorazada (catafractos).',
          en: 'Iranian equestrian steppe confederations north of the Black Sea famed for armored cataphract cavalry.',
        },
        relationToRome: {
          es: 'Frontera oriental tras la conquista de Dacia y aliados/rivales en las guerras marcomanas.',
          en: 'Eastern frontier neighbors following Trajan’s conquest of Dacia.',
        },
        contemporaryArchitecture: {
          es: 'Túmulos funerarios monumentales (kurganes) y asentamientos fortificados esteparios.',
          en: 'Monumental burial mounds (kurgans) and fortified steppe settlements.',
        },
        polygons: [POLY_SCYTHIA_SARMATIA],
      },
      makeGaramantes(),
      makeKushMeroe(),
      makeAksum(),
      makeParthia(
        'Pese a la campaña mesopotámica de Trajano (115–117), el Imperio Parto conserva la meseta irania y recupera rápidamente el control del Tigris bajo Adriano.',
        'Despite Trajan’s 115–117 Mesopotamian campaign, Parthia retains Iran and promptly recovers the Tigris under Hadrian.',
      ),
      makeKushan(),
      makeIndia(
        'Dinastía Satavahana (India)',
        'Satavahana Dynasty (India)',
        'Próspero reino del Decán en pleno intercambio marítimo directo con Alejandría y Roma a través del océano Índico.',
        'Flourishing Deccan kingdom conducting brisk direct maritime trade with Alexandria and Rome across the Indian Ocean.',
      ),
      makeHanChina(
        'Dinastía Han Oriental (Serica)',
        'Eastern Han Dynasty (Serica)',
        'Apogeo cultural y técnico de China con capital en Luoyang (invención del papel en 105 d.C.); la Ruta de la Seda enlaza directamente las dos mayores potencias del planeta.',
        'Cultural and technical summit of China centered at Luoyang (invention of paper, 105 AD), linked to Rome via the Silk Road.',
      ),
    ],
  },

  {
    id: 'sev-211ad',
    year: 211,
    yearLabel: { es: '211 d.C.', en: '211 AD' },
    romanNumeral: 'CCXI d.C.',
    phaseTitle: { es: 'Dinastía Severa · Esplendor Mediterráneo y Africano', en: 'Severan Dynasty · African & Imperial Zenith' },
    rulersLabel: { es: 'Septimio Severo y Caracalla', en: 'Septimius Severus & Caracalla' },
    linkedTimelineDynastyId: 'severa',
    headline: {
      es: 'El emperador africano Septimio Severo y Caracalla elevan la monumentalidad en Roma y en todo el Norte de África',
      en: 'African-born Septimius Severus and Caracalla crown Rome and Roman North Africa with colossal monuments',
    },
    summary: {
      es: 'Con fronteras sólidas desde el Muro de Adriano hasta el norte de Mesopotamia, el siglo III arranca con programas arquitectónicos titánicos: Termas de Caracalla en Roma, Foro y Basílica de Leptis Magna, Arco de Volubilis y Foro Severiano de Djémila. En 212 d.C. la Constitutio Antoniniana concede la ciudadanía a todos los habitantes libres del Imperio.',
      en: 'With solid borders from Hadrian’s Wall to northern Mesopotamia, the 3rd century opens with colossal patronage—Caracalla’s Baths, Severan Leptis Magna, Volubilis and Djemila—followed by universal citizenship in 212 AD.',
    },
    documentaryCaption: {
      es: '211 d.C. — Dinastía Severa: consolidación del Limes desde Escocia al Éufrates y esplendor constructivo en el Norte de África (Leptis Magna, Timgad, Volubilis).',
      en: '211 AD — Severan Dynasty: frontier fortification from Scotland to the Euphrates paired with a golden age across Roman North Africa.',
    },
    areaSqKm: '4,55 M km²',
    areaSqKmNumeric: 4.55,
    camera: { lat: 35.8, lng: 12.5, zoom: 3.15, pitch: 40, bearing: -6 },
    romanPolygons: [ROMA_211AD_EURASIA, ROMA_117AD_AFRICA, ROMA_BRITANNIA, POLY_SICILY, POLY_SARDINIA_CORSICA],
    campaigns: [
      {
        id: 'cmp-severus-africa',
        name: { es: 'Fortificación del Limes Africano (Fossatum)', en: 'African Limes Consolidation (Fossatum)' },
        yearTag: '198–203 d.C.',
        kind: 'roman',
        coords: [[12.48, 41.89], [14.29, 32.64], [10.33, 36.85], [6.47, 35.48], [-5.55, 34.07]],
      },
      {
        id: 'cmp-severus-ctesiphon',
        name: { es: 'Campaña Severiana en Mesopotamia', en: 'Severan Mesopotamian Campaign' },
        yearTag: '197–199 d.C.',
        kind: 'roman',
        coords: [[36.16, 36.20], [39.50, 36.40], [44.58, 33.10]],
      },
      {
        id: 'cmp-severus-britain',
        name: { es: 'Campaña de Septimio Severo en Caledonia', en: 'Severus’s Caledonian Campaign' },
        yearTag: '208–211 d.C.',
        kind: 'roman',
        coords: [[-0.09, 51.51], [-1.08, 53.96], [-3.20, 56.10]],
      },
    ],
    provinces: [
      { name: 'BRITANNIA', lat: 52.6, lng: -1.6 },
      { name: 'GALLIA', lat: 46.8, lng: 2.5 },
      { name: 'HISPANIA', lat: 40.0, lng: -3.8 },
      { name: 'ITALIA', lat: 42.3, lng: 13.0 },
      { name: 'DACIA', lat: 46.2, lng: 24.6 },
      { name: 'ASIA · SYRIA', lat: 38.4, lng: 33.4 },
      { name: 'AEGYPTVS', lat: 27.6, lng: 30.8 },
      { name: 'TRIPOLITANIA · AFRICA', lat: 34.0, lng: 11.4 },
      { name: 'NVMIDIA', lat: 35.6, lng: 6.4 },
      { name: 'MAVRETANIA', lat: 34.4, lng: -3.8 },
      { name: 'MARE NOSTRVM', lat: 35.4, lng: 18.2 },
    ],
    contemporaries: [
      {
        id: 'caledonia',
        name: { es: 'Caledonios y Pictos', en: 'Caledonians & Picts' },
        latinLabel: 'CALEDONIA',
        region: { es: 'Escocia', en: 'Scotland' },
        capital: { es: 'Norte del Muro de Adriano', en: 'North of Hadrian’s Wall' },
        color: '#4F6A78',
        borderColor: '#91B4C4',
        labelLat: 57.0,
        labelLng: -4.2,
        summary: {
          es: 'Objetivo de las últimas campañas militares de Septimio Severo (208–211 d.C.) antes de morir en Eboracum (York).',
          en: 'Target of Septimius Severus’s final campaigns (208–211 AD) before his death at York.',
        },
        relationToRome: {
          es: 'Reforzamiento definitivo del Muro de Adriano como frontera norte.',
          en: 'Permanent restoration of Hadrian’s Wall as Rome’s northern boundary.',
        },
        contemporaryArchitecture: {
          es: 'Brochs de piedra y asentamientos fortificados del norte británico.',
          en: 'Stone brochs and northern fortified settlements.',
        },
        polygons: [POLY_CALEDONIA_PICTS],
      },
      makeGermania(
        'Formación de grandes ligas germánicas (Alamanes, Francos y Godos) que sustituirán a las pequeñas tribus del siglo I.',
        'Emergence of major Germanic federations (Alemanni, Franks and Goths) replacing smaller 1st-century tribes.',
      ),
      makeGaramantes(),
      makeKushMeroe(),
      makeAksum(),
      makeParthia(
        'Fase tardía del Imperio Parto tras el saqueo severiano de Ctesifonte (198 d.C.); en 224 d.C. será reemplazado por la dinastía Sasánida.',
        'Late Arsacid Parthia after Severus’s 198 AD sack of Ctesiphon; soon succeeded in 224 AD by the Sasanian Empire.',
      ),
      makeKushan(),
      makeIndia(
        'Reinos Indios (Satavahana Tardío)',
        'Late Satavahana India',
        'Continuidad del gran comercio marítimo indo-romano y esplendor escultórico budista en Amaravati y Nagarjunakonda.',
        'Continuing Indo-Roman maritime trade and Buddhist architectural splendor at Amaravati.',
      ),
      makeHanChina(
        'Fin de Han Oriental · Tres Reinos',
        'Late Eastern Han · Three Kingdoms',
        'Periodo épico de fragmentación política (220 d.C.) entre Wei, Shu y Wu tras cuatro siglos de esplendor Han.',
        'Epic transition (220 AD) into the Three Kingdoms of Wei, Shu and Wu after four centuries of Han rule.',
      ),
    ],
  },

  {
    id: 'tet-305ad',
    year: 305,
    yearLabel: { es: '305 d.C.', en: '305 AD' },
    romanNumeral: 'CCCV d.C.',
    phaseTitle: { es: 'Tetrarquía y Constantino · Cuatro Capitales', en: 'Tetrarchy & Constantine · Four Capitals' },
    rulersLabel: { es: 'Diocleciano, Majencio y Constantino I', en: 'Diocletian, Maxentius & Constantine I' },
    linkedTimelineDynastyId: 'tetrarquia-constantino',
    headline: {
      es: 'El Imperio se reorganiza en cuatro sedes capitales mientras culmina el espacio abovedado romano',
      en: 'Rome reorganizes across four imperial capitals while Roman concrete vaulting reaches its apex',
    },
    summary: {
      es: 'Tras superar la Crisis del siglo III, Diocleciano divide la administración imperial en cuatro capitales cercanas a las fronteras (Tréveris, Milán, Sirmio y Nicomedia). Majencio y Constantino levantan la titánica Basílica de Majencio, mientras en Persia el nuevo Imperio Sasánida rivaliza a igual escala.',
      en: 'Recovering from the 3rd-century Crisis, Diocletian establishes four frontier capitals (Trier, Milan, Sirmium, Nicomedia). Maxentius and Constantine raise the colossal Basilica Nova as Sasanian Persia rises in the East.',
    },
    documentaryCaption: {
      es: '305 d.C. — Tetrarquía de Diocleciano: cuatro capitales estratégicas (Tréveris, Milán, Sirmio, Nicomedia) blindan el Imperio frente a sasánidas y godos.',
      en: '305 AD — Diocletian’s Tetrarchy: four strategic frontier capitals shield the Empire against Sasanian Persia and Gothic pressures.',
    },
    areaSqKm: '4,20 M km²',
    areaSqKmNumeric: 4.2,
    camera: { lat: 40.0, lng: 18.5, zoom: 3.0, pitch: 40, bearing: 4 },
    romanPolygons: [ROMA_305AD_EURASIA, ROMA_117AD_AFRICA, ROMA_BRITANNIA, POLY_SICILY, POLY_SARDINIA_CORSICA],
    campaigns: [
      {
        id: 'cmp-tetrarch-west',
        name: { es: 'Eje Occidental · Milán y Tréveris', en: 'Western Axis · Milan & Trier' },
        yearTag: '286–305 d.C.',
        kind: 'roman',
        coords: [[12.48, 41.89], [9.19, 45.46], [6.64, 49.75]],
      },
      {
        id: 'cmp-tetrarch-east',
        name: { es: 'Eje Oriental · Sirmio, Nicomedia y Armenia', en: 'Eastern Axis · Sirmium, Nicomedia & Armenia' },
        yearTag: '293–298 d.C.',
        kind: 'roman',
        coords: [[19.61, 44.97], [28.98, 41.01], [29.92, 40.76], [38.90, 39.20]],
      },
    ],
    provinces: [
      { name: 'BRITANNIA', lat: 52.6, lng: -1.6 },
      { name: 'GALLIA (TREVIRI)', lat: 47.4, lng: 3.4 },
      { name: 'HISPANIA', lat: 40.0, lng: -3.8 },
      { name: 'ITALIA (MEDIOLANVM)', lat: 42.3, lng: 13.0 },
      { name: 'ILLYRICVM', lat: 44.2, lng: 19.6 },
      { name: 'ORIENS · ASIA', lat: 38.6, lng: 33.4 },
      { name: 'AEGYPTVS', lat: 27.6, lng: 30.8 },
      { name: 'AFRICA', lat: 35.0, lng: 9.2 },
      { name: 'MARE NOSTRVM', lat: 35.4, lng: 18.2 },
    ],
    contemporaries: [
      makeGermania(
        'Francos y Alamanes en el Rin; Godos asentados en la antigua Dacia y norte del Mar Negro.',
        'Franks and Alemanni along the Rhine; Goths settled across former Dacia and the Black Sea rim.',
        POLY_GERMANIC_MIGRATIONS_395,
      ),
      {
        id: 'goths-steppe',
        name: { es: 'Godos y Sármatas (Mar Negro)', en: 'Goths & Sarmatians (Black Sea)' },
        latinLabel: 'GOTHIA · SARMATIA',
        region: { es: 'Antigua Dacia y Estepas Pónticas', en: 'Former Dacia & Pontic Steppes' },
        capital: { es: 'Reinos Visigodo y Ostrogodo', en: 'Tervingi & Greuthungi Gothic realms' },
        color: '#5B6870',
        borderColor: '#9EAAB3',
        labelLat: 47.8,
        labelLng: 29.0,
        summary: {
          es: 'Tras la evacuación romana de Dacia (271 d.C.), los pueblos godos consolidan un extenso dominio al norte del Danubio.',
          en: 'After Rome’s 271 AD evacuation of Dacia, Gothic confederations dominate north of the Danube.',
        },
        relationToRome: {
          es: 'Alternan incursiones danubianas y tratados como federados del Imperio.',
          en: 'Alternating Danubian raids and foederati treaties with Rome.',
        },
        contemporaryArchitecture: {
          es: 'Arquitectura residencial de madera y piedra (cultura de Cherniajov) y orfebrería policroma.',
          en: 'Timber-and-stone settlements (Chernyakhov culture) and polychrome metalwork.',
        },
        polygons: [POLY_DACIA, POLY_SCYTHIA_SARMATIA],
      },
      makeGaramantes(),
      makeAksum(),
      makeSassanid(),
      makeIndia(
        'Ascenso del Imperio Gupta',
        'Rise of the Gupta Empire',
        'Comienzo de la Edad Clásica de la India (c. 320 d.C.), cúspide en matemáticas, astronomía y arquitectura templaria.',
        'Dawn of India’s Classical Age (c. 320 AD), summit of mathematics, astronomy and early temple architecture.',
      ),
      makeHanChina(
        'Dinastía Jin Occidental',
        'Western Jin Dynasty',
        'Breve reunificación imperial de China antes de las migraciones del norte y la expansión de la arquitectura budista rupestre.',
        'Brief imperial reunification of China preceding northern migrations and early Buddhist rock-cut grottoes.',
      ),
    ],
  },

  {
    id: 'div-395ad',
    year: 395,
    yearLabel: { es: '395 d.C.', en: '395 AD' },
    romanNumeral: 'CCCXCV d.C.',
    phaseTitle: { es: 'División Imperial · Occidente y Oriente', en: 'Imperial Split · West & East' },
    rulersLabel: { es: 'Teodosio I · Honorio (Occidente) y Arcadio (Oriente)', en: 'Theodosius I · Honorius (West) & Arcadius (East)' },
    linkedTimelineDynastyId: 'bajo-imperio',
    headline: {
      es: 'El mundo romano se divide definitivamente en dos mitades mientras los pueblos bárbaros presionan el Limes',
      en: 'The Roman world permanently divides into Western and Eastern Empires as migration pressures mount along the Limes',
    },
    summary: {
      es: 'A la muerte de Teodosio (395 d.C.), el Imperio se escinde entre Occidente (púrpura pórfido, con capital en Milán y Rávena) y Oriente (oro imperial, con capital en Constantinopla). La presión de hunos, godos, francos y vándalos transforma el equilibrio europeo.',
      en: 'Upon Theodosius’s death (395 AD), the Empire divides between the West (crimson porphyry: Milan & Ravenna) and the East (imperial gold: Constantinople) as Hunnic and Germanic migrations intensify.',
    },
    documentaryCaption: {
      es: '395 d.C. — División de Teodosio: Occidente (púrpura) y Oriente/Bizancio (oro). Hunos y pueblos germánicos cruzan el Rin y el Danubio.',
      en: '395 AD — Partition of Theodosius: West (porphyry) and East/Byzantium (gold), as Hunnic and Germanic movements breach the Rhine and Danube.',
    },
    areaSqKm: '4,10 M km² (2 Imperios)',
    areaSqKmNumeric: 4.1,
    camera: { lat: 39.5, lng: 18.8, zoom: 2.95, pitch: 40, bearing: -4 },
    romanPolygons: [ROMA_395_WEST_EUR, ROMA_395_WEST_AFRICA, ROMA_BRITANNIA, POLY_SICILY, POLY_SARDINIA_CORSICA],
    easternRomanPolygons: [ROMA_395_EAST_EURASIA, ROMA_395_EAST_EGYPT],
    campaigns: [
      {
        id: 'cmp-huns-395',
        name: { es: 'Irrupción Huna desde las Estepas', en: 'Hunnic Surge from the Steppes' },
        yearTag: '375–451 d.C.',
        kind: 'migration',
        coords: [[42.00, 47.80], [31.50, 48.20], [20.50, 47.40], [11.50, 48.20]],
      },
      {
        id: 'cmp-goths-395',
        name: { es: 'Avance Visigodo hacia los Balcanes e Italia', en: 'Visigothic Push into Balkans & Italy' },
        yearTag: '378–410 d.C.',
        kind: 'migration',
        coords: [[26.80, 45.20], [26.55, 41.67], [22.94, 40.64], [12.48, 41.89]],
      },
      {
        id: 'cmp-rhine-406',
        name: { es: 'Cruce Germánico del Rin (Vándalos y Suevos)', en: 'Germanic Crossing of the Rhine (406 AD)' },
        yearTag: '406–409 d.C.',
        kind: 'migration',
        coords: [[10.50, 51.20], [8.27, 50.00], [2.35, 48.85], [-3.70, 40.42]],
      },
    ],
    provinces: [
      { name: 'IMPERIVM OCCIDENTIS', lat: 44.6, lng: 5.5 },
      { name: 'HISPANIA', lat: 40.0, lng: -3.8 },
      { name: 'ITALIA (RAVENNA)', lat: 42.6, lng: 12.8 },
      { name: 'AFRICA', lat: 35.0, lng: 7.5 },
      { name: 'IMPERIVM ORIENTIS', lat: 40.2, lng: 28.8 },
      { name: 'CONSTANTINOPOLIS', lat: 41.2, lng: 29.0 },
      { name: 'AEGYPTVS', lat: 27.6, lng: 30.8 },
      { name: 'SYRIA', lat: 34.8, lng: 37.8 },
    ],
    contemporaries: [
      makeGermania(
        'Francos, Alamanes, Sajones y Vándalos cruzan progresivamente las fronteras occidentales para fundar nuevos reinos (Galia, Hispania, Norte de África).',
        'Franks, Alemanni, Saxons and Vandals cross the western frontiers to establish successor kingdoms across Gaul, Hispania and North Africa.',
        POLY_GERMANIC_MIGRATIONS_395,
      ),
      {
        id: 'huns',
        name: { es: 'Imperio Huno y Pueblos Godos', en: 'Hunnic Empire & Gothic Peoples' },
        latinLabel: 'HVNNI · GOTHI',
        region: { es: 'Europa Oriental y Llanura Panónica', en: 'Eastern Europe & Pannonian Steppe' },
        capital: { es: 'Llanura del Tisza (Atila, s. V)', en: 'Tisza Plain (Attila, 5th c.)' },
        color: '#695350',
        borderColor: '#C49A94',
        labelLat: 48.2,
        labelLng: 28.5,
        summary: {
          es: 'Confederación nómada de las estepas cuya irrupción desencadena las grandes migraciones germánicas sobre ambos imperios romanos.',
          en: 'Steppe nomadic confederation whose westward surge triggered the Great Migration across both halves of Rome.',
        },
        relationToRome: {
          es: 'Tributos, guerras y presión decisiva sobre el Danubio y la Galia (Campos Cataláunicos, 451 d.C.).',
          en: 'Tribute demands and decisive campaigns along the Danube and into Gaul (451 AD).',
        },
        contemporaryArchitecture: {
          es: 'Campamentos reales de madera fortificada y complejos palaciegos efímeros descritos por Prisco.',
          en: 'Fortified timber royal compounds and mobile steppe architecture described by Priscus.',
        },
        polygons: [POLY_HUNS_395],
      },
      makeGaramantes(),
      makeAksum(),
      makeSassanid(),
      makeIndia(
        'Imperio Gupta (Edad de Oro)',
        'Gupta Empire (Golden Age)',
        'Apogeo artístico, científico y constructivo de la India clásica (templos de Deogarh, cuevas de Ajanta y universidad de Nalanda).',
        'Artistic, scientific and architectural golden age of Classical India (Deogarh temples, Ajanta caves, Nalanda).',
      ),
      makeHanChina(
        'Dinastías del Norte y del Sur',
        'Northern & Southern Dynasties',
        'Florecimiento de grandes santuarios budistas rupestres (Yungang, Mogao en Dunhuang) y síntesis arquitectónica a lo largo de la Ruta de la Seda.',
        'Flowering of monumental Buddhist cave sanctuaries (Yungang, Mogao) along the Silk Road.',
      ),
    ],
  },

  {
    id: 'div-476ad',
    year: 476,
    yearLabel: { es: '476 d.C.', en: '476 AD' },
    romanNumeral: 'CDLXXVI d.C.',
    phaseTitle: { es: 'Caída de Occidente · Pervivencia de Bizancio', en: 'Fall of the West · Byzantine Continuity' },
    rulersLabel: { es: 'Rómulo Augústulo / Odoacro · Zenón (Oriente)', en: 'Romulus Augustulus / Odoacer · Zeno (East)' },
    linkedTimelineDynastyId: 'bajo-imperio',
    headline: {
      es: 'Caen las provincias occidentales en reinos germánicos mientras Oriente brilla en oro hacia Santa Sofía',
      en: 'Western provinces become Germanic kingdoms while the Eastern Empire shines in gold toward Hagia Sophia',
    },
    summary: {
      es: 'En el 476 d.C. desaparece el último emperador de Occidente en Rávena: visigodos, francos, vándalos y el reino de Odoacro heredan las calzadas y ciudades occidentales, mientras el Imperio Romano de Oriente (Bizancio) preserva intacta la tradición constructiva romana durante mil años más.',
      en: 'In 476 AD the last Western emperor falls in Ravenna: Visigoths, Franks, Vandals and Odoacer inherit Western cities while the Eastern Roman Empire (Byzantium) carries Roman vaulting forward for another millennium.',
    },
    documentaryCaption: {
      es: '476 d.C. — Fin del Imperio de Occidente: reinos visigodo, franco y vándalo toman Europa y el Magreb, mientras Bizancio perdura desde Constantinopla.',
      en: '476 AD — Fall of the Western Empire: Visigothic, Frankish and Vandal kingdoms rise across Europe and North Africa as Byzantium endures from Constantinople.',
    },
    areaSqKm: '1,95 M km² (Oriente)',
    areaSqKmNumeric: 1.95,
    camera: { lat: 39.2, lng: 21.8, zoom: 3.05, pitch: 42, bearing: 8 },
    romanPolygons: [],
    easternRomanPolygons: [ROMA_395_EAST_EURASIA, ROMA_395_EAST_EGYPT],
    campaigns: [
      {
        id: 'cmp-vandals-429',
        name: { es: 'Paso de los Vándalos a África y Cartago', en: 'Vandal Crossing to North Africa & Carthage' },
        yearTag: '429–439 d.C.',
        kind: 'migration',
        coords: [[-5.60, 36.02], [-5.35, 35.88], [2.19, 36.61], [10.33, 36.85]],
      },
      {
        id: 'cmp-visigoths-hispania',
        name: { es: 'Reino Visigodo de Tolosa e Hispania', en: 'Visigothic Kingdom of Toulouse & Hispania' },
        yearTag: '418–476 d.C.',
        kind: 'migration',
        coords: [[12.48, 41.89], [4.82, 43.80], [1.44, 43.60], [-4.02, 39.86]],
      },
      {
        id: 'cmp-franks-gaul',
        name: { es: 'Expansión Franca en el Norte de la Galia', en: 'Frankish Advance into Northern Gaul' },
        yearTag: '450–476 d.C.',
        kind: 'migration',
        coords: [[6.96, 50.94], [4.35, 50.85], [2.35, 48.85]],
      },
      {
        id: 'cmp-byzantium-wall',
        name: { es: 'Consolidación de Constantinopla (Oriente)', en: 'Consolidation of Constantinople (East)' },
        yearTag: '413–476 d.C.',
        kind: 'roman',
        coords: [[23.72, 37.97], [28.98, 41.01], [36.16, 36.20], [29.89, 31.21]],
      },
    ],
    provinces: [
      { name: 'IMPERIVM ORIENTIS (BIZANCIO)', lat: 39.8, lng: 29.8 },
      { name: 'CONSTANTINOPOLIS', lat: 41.2, lng: 28.9 },
      { name: 'AEGYPTVS', lat: 27.6, lng: 30.8 },
      { name: 'SYRIA', lat: 35.0, lng: 37.6 },
      { name: 'MARE NOSTRVM', lat: 35.4, lng: 18.0 },
    ],
    contemporaries: [
      {
        id: 'odoacer-italy',
        name: { es: 'Reino de Italia (Odoacro)', en: 'Kingdom of Italy (Odoacer)' },
        latinLabel: 'REGNVM ITALIAE',
        region: { es: 'Península Itálica', en: 'Italian Peninsula' },
        capital: { es: 'Rávena y Roma', en: 'Ravenna & Rome' },
        color: '#6E5A64',
        borderColor: '#C4A5B4',
        labelLat: 43.2,
        labelLng: 12.6,
        summary: {
          es: 'Tras deponer a Rómulo Augústulo (476 d.C.), Odoacro gobierna Italia conservando el Senado romano y el aparato administrativo tardoantiguo.',
          en: 'After deposing Romulus Augustulus in 476 AD, Odoacer rules Italy while preserving the Roman Senate and civic administration.',
        },
        relationToRome: {
          es: 'Reconoce nominalmente la soberanía del emperador romano de Oriente en Constantinopla.',
          en: 'Nominally acknowledges the sovereignty of the Eastern Roman Emperor in Constantinople.',
        },
        contemporaryArchitecture: {
          es: 'Basílicas paleocristianas y baptisterios octogonales revestidos de mosaicos vítreos en Rávena.',
          en: 'Early Christian basilicas and octagonal baptisteries clad in luminous glass mosaics at Ravenna.',
        },
        polygons: [POLY_ODOACER_ITALY_476, POLY_SICILY],
      },
      {
        id: 'visigoths',
        name: { es: 'Reino Visigodo (Hispania y Aquitania)', en: 'Visigothic Kingdom (Hispania & Aquitaine)' },
        latinLabel: 'REGNVM VISIGOTHORVM',
        region: { es: 'Península Ibérica y Sur de Galia', en: 'Iberian Peninsula & Southern Gaul' },
        capital: { es: 'Tolosa (Toulouse) · luego Toledo', en: 'Toulouse · later Toledo' },
        color: '#5B6E68',
        borderColor: '#9DC2B6',
        labelLat: 40.4,
        labelLng: -3.2,
        summary: {
          es: 'El reino germánico más romanizado de Occidente, puente directo entre la arquitectura romana hispana y la Edad Media.',
          en: 'The most Romanized Western successor kingdom, bridging Roman Hispania and early medieval architecture.',
        },
        relationToRome: {
          es: 'Antiguos federados del Imperio que heredan las calzadas, ciudades y derecho romano de Hispania.',
          en: 'Former Roman foederati inheriting the cities, roads and legal traditions of Hispania.',
        },
        contemporaryArchitecture: {
          es: 'Iglesias en sillería de tradición tardorromana con los primeros arcos de herradura y reutilización de columnas clásicas.',
          en: 'Ashlar churches rooted in late-Roman masonry introducing early horseshoe arches and classical spolia.',
        },
        polygons: [POLY_VISIGOTH_476],
      },
      {
        id: 'franks',
        name: { es: 'Reinos Francos y Burgundios (Galia)', en: 'Frankish & Burgundian Kingdoms (Gaul)' },
        latinLabel: 'FRANCIA · BVRGVNDIA',
        region: { es: 'Galia Septentrional y Rin', en: 'Northern Gaul & Rhine' },
        capital: { es: 'Tournai, Soissons y pronto París (Clodoveo)', en: 'Tournai, Soissons & soon Paris (Clovis)' },
        color: '#4F6378',
        borderColor: '#95B3D1',
        labelLat: 48.8,
        labelLng: 3.4,
        summary: {
          es: 'Confederación franca que en pocos años unificará la Galia bajo Clodoveo I y sentará las bases de la Europa medieval.',
          en: 'Frankish federation poised to unify Gaul under Clovis I and lay the foundations of medieval Western Europe.',
        },
        relationToRome: {
          es: 'Herederos de la antigua frontera del Rin y aliados en la defensa frente a Atila (451 d.C.).',
          en: 'Heirs to the Rhine Limes and Roman allies against Attila at the Catalaunian Plains (451 AD).',
        },
        contemporaryArchitecture: {
          es: 'Basílicas merovingias de mampostería, baptisterios (Poitiers) y arquitectura áulica en madera y piedra.',
          en: 'Merovingian masonry basilicas, early baptisteries (Poitiers) and timber-stone halls.',
        },
        polygons: [POLY_FRANKS_BURGUNDIANS_476],
      },
      {
        id: 'vandals',
        name: { es: 'Reino Vándalo de África', en: 'Vandal Kingdom of North Africa' },
        latinLabel: 'REGNVM VANDALORVM',
        region: { es: 'Túnez, Argelia y Cerdeña', en: 'Tunisia, Algeria & Sardinia' },
        capital: { es: 'Cartago', en: 'Carthage' },
        color: '#8C6B48',
        borderColor: '#D6B089',
        labelLat: 35.0,
        labelLng: 7.4,
        summary: {
          es: 'Tras cruzar el Estrecho de Gibraltar (429 d.C.), Genserico establece desde Cartago una potencia naval que controla el Mediterráneo central hasta la reconquista de Justiniano (533 d.C.).',
          en: 'After crossing Gibraltar (429 AD), Geiseric rules a maritime kingdom from Carthage until Justinian’s Byzantine reconquest (533 AD).',
        },
        relationToRome: {
          es: 'Cortó el suministro de grano africano a Roma y saqueó la ciudad en el 455 d.C.',
          en: 'Cut North African grain shipments to Rome and sacked the city in 455 AD.',
        },
        contemporaryArchitecture: {
          es: 'Reutilización de termas, villas con mosaicos y basílicas paleocristianas romanas de Cartago, Tipasa e Hipona.',
          en: 'Continued occupancy of Roman baths, mosaic villas and basilicas across Carthage, Tipasa and Hippo.',
        },
        polygons: [POLY_VANDAL_AFRICA_476, POLY_SARDINIA_CORSICA],
      },
      {
        id: 'britannia-post',
        name: { es: 'Britania Posromana y Anglosajones', en: 'Post-Roman Britain & Anglo-Saxons' },
        latinLabel: 'BRITANNIA · ANGLI',
        region: { es: 'Islas Británicas', en: 'British Isles' },
        capital: { es: 'Reinos britanos y asentamientos sajones', en: 'Brittonic & early Anglo-Saxon realms' },
        color: '#4F6A78',
        borderColor: '#91B4C4',
        labelLat: 53.6,
        labelLng: -2.0,
        summary: {
          es: 'Tras la retirada de las legiones (410 d.C.), las antiguas ciudades romanas coexisten con reinos britanos y nuevos asentamientos anglosajones.',
          en: 'After the legions withdrew (410 AD), Roman towns transition into Brittonic kingdoms and new Anglo-Saxon settlements.',
        },
        relationToRome: {
          es: 'Primera provincia occidental desconectada de la administración imperial en 410 d.C.',
          en: 'First western province detached from imperial rule in 410 AD.',
        },
        contemporaryArchitecture: {
          es: 'Grandes salones de madera anglosajones y reutilización defensiva de recintos romanos.',
          en: 'Timber mead-halls and defensive reuse of Roman stone walls.',
        },
        polygons: [ROMA_BRITANNIA, POLY_CALEDONIA_PICTS],
      },
      makeGaramantes(),
      makeAksum(),
      makeSassanid(),
      makeIndia(
        'Imperio Gupta (Edad de Oro)',
        'Gupta Empire (Golden Age)',
        'Cúspide artística, científica y templaria de la India clásica contemporánea a la caída de Roma Occidental.',
        'Artistic, scientific and temple summit of Classical India contemporary with Western Rome’s fall.',
      ),
      makeHanChina(
        'Dinastías del Norte y del Sur',
        'Northern & Southern Dynasties',
        'Esplendor de las grutas budistas monumentales de Yungang (Wei del Norte) y auge cultural en Jiankang (Nankín).',
        'Height of the Yungang monumental grottoes (Northern Wei) and southern court architecture at Jiankang.',
      ),
    ],
  },
];

// ═══════════════════ ROMAN CITIES FOUNDED / ACTIVE BY CHRONOLOGY (HARQ + KEY IMPERIAL METROPOLISES) ═══════════════════

export const HISTORICAL_ROMAN_CITIES: HistoricalCityMarker[] = [
  // HARQ Archive Linked Cities (clickable directly to open full monograph / 3D Studio!)
  { id: 'c-roma', latinName: 'ROMA', modernName: { es: 'Roma', en: 'Rome' }, province: 'Italia', lat: 41.8986, lng: 12.4769, foundedYear: -753, romanSince: -509, rank: { es: 'Caput Mundi · Capital Imperial', en: 'Caput Mundi · Imperial Capital' }, summary: { es: 'Cuna del hormigón romano, el Panteón, el Coliseo, las Termas de Caracalla y la Basílica de Majencio.', en: 'Cradle of Roman concrete, the Pantheon, Colosseum, Baths of Caracalla and Basilica of Maxentius.' }, harqWorkId: 'panteon' },
  { id: 'c-pompeii', latinName: 'POMPEII', modernName: { es: 'Pompeya', en: 'Pompeii' }, province: 'Italia', lat: 40.7509, lng: 14.4869, foundedYear: -500, romanSince: -264, rank: { es: 'Colonia Veneria Cornelia', en: 'Colonia Veneria Cornelia' }, summary: { es: 'Arquetipo conservado de la domus romana de atrio y peristilo, sepultada por el Vesubio en el 79 d.C.', en: 'Preserved archetype of the atrium-peristyle Roman domus buried by Vesuvius in 79 AD.' }, harqWorkId: 'domus' },
  { id: 'c-emerita', latinName: 'EMERITA AVGVSTA', modernName: { es: 'Mérida', en: 'Mérida' }, province: 'Lusitania', lat: 38.9153, lng: -6.3387, foundedYear: -25, romanSince: -25, rank: { es: 'Colonia · Capital de Lusitania', en: 'Colonia · Capital of Lusitania' }, summary: { es: 'Fundada por Augusto para veteranos de las legiones; alberga uno de los teatros romanos mejor conservados.', en: 'Founded by Augustus for legionary veterans, housing one of Rome’s finest surviving stone theatres.' }, harqWorkId: 'teatro' },
  { id: 'c-carthago', latinName: 'COLONIA IVLIA CARTHAGO', modernName: { es: 'Cartago', en: 'Carthage' }, province: 'Africa Proconsularis', lat: 36.8544, lng: 10.3352, foundedYear: -814, romanSince: -146, rank: { es: 'Metrópolis · Capital de África', en: 'Metropolis · Capital of Africa' }, summary: { es: 'Refundada por Julio César y Augusto; sede de las colosales Termas de Antonino frente al Mediterráneo.', en: 'Refounded by Caesar and Augustus; site of the colossal seaside Antonine Baths.' }, harqWorkId: 'cartago-antonino' },
  { id: 'c-volubilis', latinName: 'VOLVBILIS', modernName: { es: 'Volubilis', en: 'Volubilis' }, province: 'Mauretania Tingitana', lat: 34.0739, lng: -5.5553, foundedYear: -300, romanSince: 40, rank: { es: 'Municipium · Capital interior', en: 'Municipium · Inland Capital' }, summary: { es: 'Extremo suroccidental del Imperio; basílica judicial, Arco de Caracalla y domus de mosaicos intactos.', en: 'Southwesternmost outpost of the Empire with basilica, Arch of Caracalla and mosaic domus.' }, harqWorkId: 'volubilis' },
  { id: 'c-lixus', latinName: 'LIXVS', modernName: { es: 'Lixus (Larache)', en: 'Lixus (Larache)' }, province: 'Mauretania Tingitana', lat: 35.1997, lng: -6.1094, foundedYear: -700, romanSince: 42, rank: { es: 'Colonia Claudia Atlántica', en: 'Atlantic Colonia Claudia' }, summary: { es: 'Acrópolis fenicio-romana sobre el río Lukus con teatro-anfiteatro único y mayores factorías de garum del Atlántico.', en: 'Phoenician-Roman acropolis with a unique amphitheatre-theatre and giant garum salting works.' }, harqWorkId: 'lixus' },
  { id: 'c-sala', latinName: 'SALA COLONIA', modernName: { es: 'Chellah (Rabat)', en: 'Chellah (Rabat)' }, province: 'Mauretania Tingitana', lat: 34.0067, lng: -6.8206, foundedYear: -300, romanSince: 42, rank: { es: 'Municipium · Limes Atlántico', en: 'Municipium · Atlantic Limes' }, summary: { es: 'Frontera atlántica meridional del Imperio Romano: foro, capitolio, arco triunfal y decumanus maximus.', en: 'Southern Atlantic frontier town of Rome featuring forum, capitolium and triumphal arch.' }, harqWorkId: 'chellah-sala' },
  { id: 'c-caesarea', latinName: 'CAESAREA MAVRETANIAE', modernName: { es: 'Cherchell', en: 'Cherchell' }, province: 'Mauretania Caesariensis', lat: 36.6075, lng: 2.1908, foundedYear: -400, romanSince: 40, rank: { es: 'Capital Provincial (Juba II)', en: 'Provincial Capital (Juba II)' }, summary: { es: 'Capital helenístico-romana de Mauretania Caesariensis con grandes termas, teatro y acueducto.', en: 'Hellenistic-Roman capital of Mauretania Caesariensis with grand baths, theatre and aqueduct.' }, harqWorkId: 'cherchell' },
  { id: 'c-tipasa', latinName: 'TIPASA', modernName: { es: 'Tipasa', en: 'Tipasa' }, province: 'Mauretania Caesariensis', lat: 36.5944, lng: 2.4414, foundedYear: -500, romanSince: 46, rank: { es: 'Colonia Costera', en: 'Coastal Colonia' }, summary: { es: 'Conjunto arqueológico mediterráneo con anfiteatro, decumano y gran basílica paleocristiana de 9 naves.', en: 'Seaside Roman city featuring amphitheatre, paved decumanus and 9-aisled Early Christian basilica.' }, harqWorkId: 'tipasa' },
  { id: 'c-timgad', latinName: 'THAMVGADI', modernName: { es: 'Timgad', en: 'Timgad' }, province: 'Numidia', lat: 35.4850, lng: 6.4686, foundedYear: 100, romanSince: 100, rank: { es: 'Colonia Marciana Traiana', en: 'Colonia Marciana Traiana' }, summary: { es: 'El ejemplo más perfecto de urbanismo ortogonal romano ex nihilo (fundada por Trajano en 100 d.C.).', en: 'Textbook masterpiece of ex nihilo Roman orthogonal grid urbanism founded by Trajan in 100 AD.' }, harqWorkId: 'timgad' },
  { id: 'c-djemila', latinName: 'CVICVL', modernName: { es: 'Djémila', en: 'Djemila' }, province: 'Numidia', lat: 36.3206, lng: 5.7367, foundedYear: 96, romanSince: 96, rank: { es: 'Colonia de Montaña', en: 'Mountain Colonia' }, summary: { es: 'Adaptación magistral de la ciudad romana a un espolón montañoso a 900 m: Foro Severiano, arco y baptisterio.', en: 'Masterful Roman urban adaptation to a 900 m mountain spur with Severan Forum and baptistery.' }, harqWorkId: 'djemila' },
  { id: 'c-lambaesis', latinName: 'LAMBAESIS', modernName: { es: 'Lambaesis (Tazoult)', en: 'Lambaesis (Tazoult)' }, province: 'Numidia', lat: 35.4892, lng: 6.2564, foundedYear: 81, romanSince: 81, rank: { es: 'Castrum · Sede Legio III Augusta', en: 'Castrum · HQ of Legio III Augusta' }, summary: { es: 'Mayor campamento militar permanente del África romana con el monumental Praetorium intacto.', en: 'Largest permanent legionary fortress in Roman Africa preserving its monumental Praetorium.' }, harqWorkId: 'lambaesis' },
  { id: 'c-hipona', latinName: 'HIPPO REGIVS', modernName: { es: 'Hipona (Annaba)', en: 'Hippo Regius (Annaba)' }, province: 'Numidia', lat: 36.8825, lng: 7.7511, foundedYear: -1000, romanSince: -46, rank: { es: 'Colonia · Sede Episcopal', en: 'Colonia · Episcopal See' }, summary: { es: 'Gran puerto romano del Mediterráneo y ciudad episcopal de San Agustín en el Imperio Tardío.', en: 'Major Mediterranean Roman port and episcopal city of St. Augustine in Late Antiquity.' }, harqWorkId: 'hipona' },
  { id: 'c-dougga', latinName: 'THVGGA', modernName: { es: 'Dougga', en: 'Dougga' }, province: 'Africa Proconsularis', lat: 36.4225, lng: 9.2189, foundedYear: -500, romanSince: -46, rank: { es: 'Municipium / Colonia', en: 'Municipium / Colonia' }, summary: { es: 'La pequeña ciudad romano-africana mejor conservada: Capitolio corintio, teatro y mausoleo líbico-púnico.', en: 'Best-preserved small Roman-African town: Corinthian Capitol, theatre and Libyco-Punic mausoleum.' }, harqWorkId: 'dougga' },
  { id: 'c-eldjem', latinName: 'THYSDRVS', modernName: { es: 'El Djem', en: 'El Jem' }, province: 'Africa Proconsularis', lat: 35.2964, lng: 10.7069, foundedYear: -100, romanSince: -46, rank: { es: 'Metrópolis Oleícola', en: 'Olive-Oil Metropolis' }, summary: { es: 'Anfiteatro colosal de 148 metros de eje mayor, el tercero más grande de todo el Imperio Romano.', en: 'Colossal 148-meter stone amphitheatre, third largest in the entire Roman Empire.' }, harqWorkId: 'el-djem' },
  { id: 'c-leptis', latinName: 'LEPCIS MAGNA', modernName: { es: 'Leptis Magna', en: 'Leptis Magna' }, province: 'Tripolitania', lat: 32.6394, lng: 14.2906, foundedYear: -700, romanSince: -46, rank: { es: 'Colonia · Patria de Septimio Severo', en: 'Colonia · Birthplace of Septimius Severus' }, summary: { es: 'La cumbre urbanística del Imperio en África: Foro Severiano, basílica marmórea, teatro y vía columnada.', en: 'Architectural zenith of Roman Africa: Severan Forum, marble basilica, theatre and colonnaded street.' }, harqWorkId: 'leptis-magna' },
  { id: 'c-sabratha', latinName: 'SABRATHA', modernName: { es: 'Sabratha', en: 'Sabratha' }, province: 'Tripolitania', lat: 32.8056, lng: 12.4853, foundedYear: -500, romanSince: -46, rank: { es: 'Colonia Costera', en: 'Coastal Colonia' }, summary: { es: 'Frente escénico de tres pisos con 108 columnas corintias mirando al mar Mediterráneo.', en: 'Three-story scaenae frons theatre with 108 Corinthian columns facing the Mediterranean.' }, harqWorkId: 'sabratha' },
  { id: 'c-cyrene', latinName: 'CYRENE', modernName: { es: 'Cirene', en: 'Cyrene' }, province: 'Cyrenaica', lat: 32.8250, lng: 21.8581, foundedYear: -631, romanSince: -74, rank: { es: 'Metrópolis Grecorromana', en: 'Greco-Roman Metropolis' }, summary: { es: 'Colonia griega integrada y monumentalizada por Adriano con templos, ágora y grandes termas.', en: 'Greek colony monumentalized by Hadrian with temples, agora and imperial baths.' }, harqWorkId: 'cirene' },

  // Key Historical Imperial Roman Metropolises Founded / Active across Europe & the East
  { id: 'c-tarraco', latinName: 'TARRACO', modernName: { es: 'Tarragona', en: 'Tarragona' }, province: 'Hispania Tarraconensis', lat: 41.1189, lng: 1.2445, foundedYear: -218, romanSince: -218, rank: { es: 'Colonia · Capital Provincial', en: 'Colonia · Provincial Capital' }, summary: { es: 'Primera base militar romana en Hispania y gran capital provincial con anfiteatro, circo y acueducto de Les Ferreres.', en: 'First Roman military stronghold in Hispania and grand provincial capital with amphitheatre and aqueduct.' } },
  { id: 'c-corduba', latinName: 'CORDVBA', modernName: { es: 'Córdoba', en: 'Córdoba' }, province: 'Hispania Baetica', lat: 37.8882, lng: -4.7794, foundedYear: -169, romanSince: -169, rank: { es: 'Colonia Patricia · Capital Bética', en: 'Colonia Patricia · Capital of Baetica' }, summary: { es: 'Capital de la Bética, puente monumental sobre el Guadalquivir y patria de Séneca y Lucano.', en: 'Capital of Baetica with monumental bridge over the Guadalquivir and birthplace of Seneca.' } },
  { id: 'c-lugdunum', latinName: 'LVGDVNVM', modernName: { es: 'Lyon', en: 'Lyon' }, province: 'Gallia Lugdunensis', lat: 45.7597, lng: 4.8222, foundedYear: -43, romanSince: -43, rank: { es: 'Colonia · Capital de las Galias', en: 'Colonia · Capital of the Gauls' }, summary: { es: 'Fundada en 43 a.C. en la confluencia del Ródano y el Saona; eje viario y político de toda la Galia.', en: 'Founded in 43 BC at the Rhône–Saône confluence as the road and political hub of Gaul.' } },
  { id: 'c-lutetia', latinName: 'LVTETIA', modernName: { es: 'París', en: 'Paris' }, province: 'Gallia Lugdunensis', lat: 48.8530, lng: 2.3499, foundedYear: -52, romanSince: -52, rank: { es: 'Civitas Parisiorum', en: 'Civitas Parisiorum' }, summary: { es: 'Urbe galo-romana organizada en torno al cardo (Rue Saint-Jacques), Termas de Cluny y Arenas de Lutecia.', en: 'Gallo-Roman city organized around its cardo, Cluny Baths and Arènes de Lutèce.' } },
  { id: 'c-londinium', latinName: 'LONDINIVM', modernName: { es: 'Londres', en: 'London' }, province: 'Britannia', lat: 51.5128, lng: -0.0918, foundedYear: 47, romanSince: 47, rank: { es: 'Capital de Britania', en: 'Capital of Britannia' }, summary: { es: 'Fundada por los ingenieros romanos sobre el Támesis hacia 47 d.C.; gran basílica forense, muralla y puente.', en: 'Founded by Roman engineers on the Thames around 47 AD with monumental basilica, walls and bridge.' } },
  { id: 'c-colonia', latinName: 'COLONIA AGRIPPINA', modernName: { es: 'Colonia', en: 'Cologne' }, province: 'Germania Inferior', lat: 50.9375, lng: 6.9603, foundedYear: 50, romanSince: 50, rank: { es: 'Colonia · Capital del Rin', en: 'Colonia · Rhine Capital' }, summary: { es: 'Bastión urbano fortificado sobre el Limes del Rin, dotado de acueducto de Eifel (95 km) y pretorio.', en: 'Fortified Rhine Limes capital supplied by the 95 km Eifel aqueduct and stone praetorium.' } },
  { id: 'c-treviri', latinName: 'AVGVSTA TREVERORVM', modernName: { es: 'Tréveris (Trier)', en: 'Trier' }, province: 'Gallia Belgica', lat: 49.7596, lng: 6.6441, foundedYear: -16, romanSince: -16, rank: { es: 'Sede Tetrárquica de Occidente', en: 'Western Tetrarchic Capital' }, summary: { es: 'Sede imperial de Constantino: Porta Nigra, Aula Palatina (Basílica de Constantino) y Termas Imperiales.', en: 'Imperial residence of Constantine featuring the Porta Nigra, Aula Palatina and Imperial Baths.' } },
  { id: 'c-mediolanum', latinName: 'MEDIOLANVM', modernName: { es: 'Milán', en: 'Milan' }, province: 'Italia', lat: 45.4642, lng: 9.1900, foundedYear: -222, romanSince: -222, rank: { es: 'Capital Imperial (286–402 d.C.)', en: 'Imperial Capital (286–402 AD)' }, summary: { es: 'Capital del Imperio Romano de Occidente en el siglo IV; Edicto de Milán (313 d.C.) y San Lorenzo Maggiore.', en: 'Capital of the Western Empire in the 4th century; Edict of Milan (313 AD) and San Lorenzo Maggiore.' } },
  { id: 'c-ravenna', latinName: 'RAVENNA', modernName: { es: 'Rávena', en: 'Ravenna' }, province: 'Italia', lat: 44.4184, lng: 12.2035, foundedYear: -89, romanSince: -89, rank: { es: 'Última Capital de Occidente (402–476)', en: 'Final Western Capital (402–476)' }, summary: { es: 'Base naval adriática de Augusto y última capital del Imperio de Occidente, célebre por sus mosaicos tardoantiguos.', en: 'Augustus’s Adriatic naval base and final Western capital famed for late-antique mosaics.' } },
  { id: 'c-athenae', latinName: 'ATHENAE', modernName: { es: 'Atenas', en: 'Athens' }, province: 'Achaea', lat: 37.9715, lng: 23.7267, foundedYear: -1400, romanSince: -146, rank: { es: 'Civitas Libera · Foco Cultural', en: 'Civitas Libera · Cultural Center' }, summary: { es: 'Capital intelectual del Imperio: Foro Romano, Biblioteca de Adriano, Arco de Adriano y Odeón de Herodes Ático.', en: 'Intellectual capital of the Empire enriched with Hadrian’s Library, Arch and Roman Agora.' }, harqWorkId: 'partenon' },
  { id: 'c-constantinopolis', latinName: 'CONSTANTINOPOLIS', modernName: { es: 'Estambul (Bizancio)', en: 'Istanbul (Byzantium)' }, province: 'Thracia', lat: 41.0086, lng: 28.9802, foundedYear: 330, romanSince: 330, rank: { es: 'Nova Roma · Capital de Oriente', en: 'Nova Roma · Eastern Capital' }, summary: { es: 'Refundada por Constantino I en 330 d.C. como «Nueva Roma» con Hipódromo, Murallas Teodosianas y futuro solar de Santa Sofía.', en: 'Refounded by Constantine I in 330 AD as “New Rome” with Hippodrome, Theodosian Walls and future site of Hagia Sophia.' }, harqWorkId: 'santa-sofia' },
  { id: 'c-antiochia', latinName: 'ANTIOCHIA', modernName: { es: 'Antioquía (Antakya)', en: 'Antioch (Antakya)' }, province: 'Syria', lat: 36.2021, lng: 36.1604, foundedYear: -300, romanSince: -64, rank: { es: 'Tercera Metrópolis del Imperio', en: 'Third Metropolis of the Empire' }, summary: { es: 'Sede oriental del Imperio y puerta mediterránea de la Ruta de la Seda, con gran avenida columnada iluminada.', en: 'Eastern imperial metropolis and Mediterranean gateway of the Silk Road with illuminated colonnaded street.' } },
  { id: 'c-alexandria', latinName: 'ALEXANDRIA', modernName: { es: 'Alejandría', en: 'Alexandria' }, province: 'Aegyptus', lat: 31.2139, lng: 29.8856, foundedYear: -331, romanSince: -30, rank: { es: 'Segunda Metrópolis · Faro', en: 'Second Metropolis · Pharos' }, summary: { es: 'Gran puerto cerealero y científico del Imperio romano presidido por el Faro de Alejandría y el Serapeo.', en: 'Rome’s second metropolis, grain harbor and scientific beacon presided over by the Pharos.' }, harqWorkId: 'faro-alejandria' },
];

// ═══════════════════ STRATEGIC ROMAN ROADS, LIMES & SILK ROAD ═══════════════════

export function buildHistoricalRoutesGeoJSON(year: number): FeatureCollection<LineString> {
  const features: Feature<LineString>[] = [];

  const addRoute = (id: string, name: string, kind: 'road' | 'limes' | 'silk', minYear: number, coords: [number, number][]) => {
    if (year < minYear) return;
    features.push({
      type: 'Feature',
      properties: { id, name, kind },
      geometry: { type: 'LineString', coordinates: coords },
    });
  };

  // Core Roman Viae
  addRoute('via-appia', 'VIA APPIA', 'road', -312, [[12.48, 41.89], [14.26, 40.85], [15.80, 41.05], [17.94, 40.63]]);
  addRoute('via-augusta', 'VIA AVGVSTA', 'road', -146, [[12.48, 41.89], [8.93, 44.41], [4.82, 45.76], [3.10, 42.45], [1.24, 41.12], [-0.37, 39.47], [-4.78, 37.88], [-6.29, 36.53]]);
  addRoute('via-egnatia', 'VIA EGNATIA', 'road', -146, [[19.45, 41.32], [22.94, 40.64], [26.55, 40.95], [28.98, 41.01], [32.85, 39.92], [36.16, 36.20]]);
  addRoute('via-gallia-brit', 'VIA AGRIPPA', 'road', 14, [[4.82, 45.76], [2.35, 48.85], [1.60, 50.72], [-0.09, 51.51]]);
  addRoute('via-africana', 'VIA LITORALIS AFRICAE', 'road', 40, [[-6.82, 34.01], [-5.55, 34.07], [2.19, 36.61], [6.47, 35.48], [10.33, 36.85], [10.71, 35.30], [12.48, 32.81], [14.29, 32.64], [21.86, 32.83], [29.89, 31.21]]);

  // Imperial Limes
  addRoute('limes-hadrian', 'VALLVM HADRIANI', 'limes', 117, [[-3.50, 54.92], [-1.50, 55.02]]);
  addRoute('limes-rhine-danube', 'LIMES GERMANICVS · DANVBIVS', 'limes', 14, [[4.40, 52.10], [6.96, 50.94], [8.50, 50.00], [10.50, 48.80], [16.37, 48.20], [19.04, 47.50], [21.40, 44.60], [28.60, 44.80]]);
  addRoute('limes-africa', 'FOSSATVM AFRICAE', 'limes', 117, [[4.20, 34.80], [6.25, 35.10], [9.20, 33.80], [12.50, 31.80]]);

  // Eurasian Silk Road (Via Serica) connecting Roman Antioch -> Parthia/Persia -> Kushan -> Han China
  addRoute('via-serica', 'VIA SERICA (RUTA DE LA SEDA)', 'silk', -146, [
    [36.16, 36.20], [44.42, 33.10], [51.40, 35.70], [62.18, 37.66], [67.00, 39.65], [76.00, 39.47], [94.66, 40.14], [108.94, 34.26],
  ]);

  return { type: 'FeatureCollection', features };
}

// ═══════════════════ GEOJSON BUILDERS FOR MAPLIBRE GL 3D GLOBE ═══════════════════

export function buildRomanTerritoriesGeoJSON(epoch: HistoricalEpoch): FeatureCollection<Polygon> {
  const features: Feature<Polygon>[] = [];

  for (const ring of epoch.romanPolygons) {
    features.push({
      type: 'Feature',
      properties: {
        kind: epoch.easternRomanPolygons ? 'roman-west' : 'roman',
        id: epoch.easternRomanPolygons ? 'roman-west' : 'roman',
        fill: '#A62B3E',
        line: '#F29DA8',
      },
      geometry: { type: 'Polygon', coordinates: [ring] },
    });
  }

  if (epoch.easternRomanPolygons) {
    for (const ring of epoch.easternRomanPolygons) {
      features.push({
        type: 'Feature',
        properties: {
          kind: 'roman-east',
          id: 'roman-east',
          fill: '#B88A32',
          line: '#F5DA9A',
        },
        geometry: { type: 'Polygon', coordinates: [ring] },
      });
    }
  }

  return { type: 'FeatureCollection', features };
}

export function buildContemporaryPowersGeoJSON(epoch: HistoricalEpoch): FeatureCollection<Polygon> {
  const features: Feature<Polygon>[] = [];
  for (const p of epoch.contemporaries) {
    for (const ring of p.polygons) {
      features.push({
        type: 'Feature',
        properties: {
          powerId: p.id,
          nameEs: p.name.es,
          nameEn: p.name.en,
          latinLabel: p.latinLabel,
          fill: p.color,
          line: p.borderColor,
        },
        geometry: { type: 'Polygon', coordinates: [ring] },
      });
    }
  }
  return { type: 'FeatureCollection', features };
}

export function buildEpochLabelsGeoJSON(epoch: HistoricalEpoch, showProvinces: boolean, showContemporaries: boolean): FeatureCollection<Point> {
  const features: Feature<Point>[] = [];
  if (showProvinces) {
    for (const pr of epoch.provinces) {
      features.push({
        type: 'Feature',
        properties: { label: pr.name, kind: pr.name.includes('MARE') ? 'sea' : 'province' },
        geometry: { type: 'Point', coordinates: [pr.lng, pr.lat] },
      });
    }
  }
  if (showContemporaries) {
    for (const p of epoch.contemporaries) {
      features.push({
        type: 'Feature',
        properties: { label: p.latinLabel, powerId: p.id, kind: 'contemporary' },
        geometry: { type: 'Point', coordinates: [p.labelLng, p.labelLat] },
      });
    }
  }
  return { type: 'FeatureCollection', features };
}

export function getActiveCitiesForYear(year: number): HistoricalCityMarker[] {
  return HISTORICAL_ROMAN_CITIES.filter((c) => c.foundedYear <= year);
}

// ═══════════════════ DOCUMENTARY CLOCK & ANIMATED CONQUEST VECTOR BUILDERS ═══════════════════

export function toRomanNumeral(n: number): string {
  const value = Math.max(1, Math.min(3999, Math.round(Math.abs(n))));
  const table: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let rem = value;
  let out = '';
  for (const [v, sym] of table) {
    while (rem >= v) {
      out += sym;
      rem -= v;
    }
  }
  return out;
}

export function formatHistoricalYear(year: number, lang: string): string {
  const y = Math.round(year) === 0 ? 1 : Math.round(year);
  const abs = Math.abs(y);
  const bc = y < 0;
  switch (lang) {
    case 'es':
      return bc ? `${abs} a.C.` : `${abs} d.C.`;
    case 'fr':
      return bc ? `${abs} av. J.-C.` : `${abs} ap. J.-C.`;
    case 'pt':
      return bc ? `${abs} a.C.` : `${abs} d.C.`;
    case 'de':
      return bc ? `${abs} v. Chr.` : `${abs} n. Chr.`;
    case 'ar':
      return bc ? `${abs} ق.م.` : `${abs} م`;
    case 'zh':
      return bc ? `公元前 ${abs} 年` : `公元 ${abs} 年`;
    default:
      return bc ? `${abs} BC` : `${abs} AD`;
  }
}

export function formatRomanNumeralYear(year: number, lang: string): string {
  const y = Math.round(year) === 0 ? 1 : Math.round(year);
  const rn = toRomanNumeral(y);
  const bc = y < 0;
  if (lang === 'es' || lang === 'pt') return bc ? `${rn} a.C.` : `${rn} d.C.`;
  if (lang === 'fr') return bc ? `${rn} av. J.-C.` : `${rn} ap. J.-C.`;
  if (lang === 'de') return bc ? `${rn} v. Chr.` : `${rn} n. Chr.`;
  return bc ? `${rn} BC` : `${rn} AD`;
}

/** Slices a multi-point coordinate path smoothly from 0..progress01 for 60fps conquest arrows */
function slicePolyline(coords: [number, number][], progress01: number): {
  line: [number, number][];
  tip: [number, number];
  bearingDeg: number;
} {
  const p = Math.max(0.02, Math.min(1, progress01));
  if (coords.length < 2) {
    return { line: coords, tip: coords[0] ?? [12.48, 41.89], bearingDeg: 0 };
  }

  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    const dx = coords[i + 1][0] - coords[i][0];
    const dy = coords[i + 1][1] - coords[i][1];
    const d = Math.hypot(dx, dy);
    segLengths.push(d);
    total += d;
  }

  const targetDist = total * p;
  const out: [number, number][] = [coords[0]];
  let accum = 0;
  let lastDir: [number, number] = [coords[1][0] - coords[0][0], coords[1][1] - coords[0][1]];

  for (let i = 0; i < segLengths.length; i++) {
    const seg = segLengths[i];
    if (accum + seg >= targetDist || i === segLengths.length - 1) {
      const localT = seg > 0 ? Math.max(0, Math.min(1, (targetDist - accum) / seg)) : 1;
      const a = coords[i];
      const b = coords[i + 1];
      const tip: [number, number] = [a[0] + (b[0] - a[0]) * localT, a[1] + (b[1] - a[1]) * localT];
      out.push(tip);
      lastDir = [b[0] - a[0], b[1] - a[1]];
      const bearingDeg = (Math.atan2(lastDir[0], lastDir[1]) * 180) / Math.PI;
      return { line: out, tip, bearingDeg };
    }
    accum += seg;
    out.push(coords[i + 1]);
  }

  const last = coords[coords.length - 1];
  const prev = coords[coords.length - 2];
  return {
    line: out,
    tip: last,
    bearingDeg: (Math.atan2(last[0] - prev[0], last[1] - prev[1]) * 180) / Math.PI,
  };
}

export function buildCampaignVectorsGeoJSON(
  epoch: HistoricalEpoch,
  progress01: number,
): FeatureCollection<LineString> {
  const features: Feature<LineString>[] = [];
  for (const cmp of epoch.campaigns) {
    const { line } = slicePolyline(cmp.coords, progress01);
    if (line.length >= 2) {
      features.push({
        type: 'Feature',
        properties: {
          id: cmp.id,
          kind: cmp.kind,
          yearTag: cmp.yearTag,
          color: cmp.kind === 'roman' ? '#FF6B7E' : '#93C5FD',
        },
        geometry: { type: 'LineString', coordinates: line },
      });
    }
  }
  return { type: 'FeatureCollection', features };
}

export function buildCampaignHeadsGeoJSON(
  epoch: HistoricalEpoch,
  progress01: number,
): FeatureCollection<Point> {
  const features: Feature<Point>[] = [];
  for (const cmp of epoch.campaigns) {
    const { tip, bearingDeg } = slicePolyline(cmp.coords, progress01);
    features.push({
      type: 'Feature',
      properties: {
        id: cmp.id,
        kind: cmp.kind,
        bearing: bearingDeg,
        color: cmp.kind === 'roman' ? '#FF8797' : '#BAE6FD',
        ringColor: cmp.kind === 'roman' ? '#E11D48' : '#60A5FA',
      },
      geometry: { type: 'Point', coordinates: tip },
    });
  }
  return { type: 'FeatureCollection', features };
}

export function getEpochIdForDynasty(dynastyId?: string | null): string {
  switch (dynastyId) {
    case 'republica':
      return 'rep-146bc';
    case 'julio-claudia':
      return 'aug-14ad';
    case 'flavia':
      return 'aug-14ad';
    case 'antonina':
      return 'ant-117ad';
    case 'severa':
      return 'sev-211ad';
    case 'crisis-s3':
      return 'sev-211ad';
    case 'tetrarquia-constantino':
      return 'tet-305ad';
    case 'bajo-imperio':
      return 'div-395ad';
    default:
      return 'ant-117ad';
  }
}

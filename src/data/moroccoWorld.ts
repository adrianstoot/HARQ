import type { Feature, FeatureCollection, LineString, Polygon } from 'geojson';
import type { BilingualText } from '@/types/harq';
import {
  buildHistoricalRoutesGeoJSON,
  buildRomanTerritoriesGeoJSON,
  getActiveCitiesForYear,
  ROMAN_HISTORICAL_EPOCHS,
  type ContemporaryPower,
  type HistoricalCityMarker,
  type HistoricalEpoch,
} from './historicalWorld';

import { EXTRA_HISTORICAL_WORLDS, EXTRA_WORLD_CITIES, type ExtraWorldId } from './empiresCatalog';
import { buildSpainRoutesGeoJSON, SPAIN_HISTORICAL_CITIES, SPAIN_HISTORICAL_WORLD } from './spainWorld';
import {
  BRITAIN_HISTORICAL_CITIES,
  BRITAIN_HISTORICAL_WORLD,
  buildBritainRoutesGeoJSON,
  buildFranceRoutesGeoJSON,
  FRANCE_HISTORICAL_CITIES,
  FRANCE_HISTORICAL_WORLD,
} from './britainFranceWorld';
import { OTTOMAN_HISTORICAL_CITIES, OTTOMAN_HISTORICAL_WORLD } from './ottomanWorld';

export type HistoricalWorldId = 'roma' | 'marruecos' | 'otomano' | ExtraWorldId;

export const HISTORICAL_WORLD_ORDER: HistoricalWorldId[] = [
  'roma',
  'marruecos',
  'espana',
  'otomano',
  'reino-unido',
  'francia',
  'grecia',
  'egipto',
  'al-andalus',
  'portugal',
];

export interface HistoricalWorldMeta {
  id: HistoricalWorldId;
  code: string;
  epigraphTitle: string;
  title: BilingualText;
  subtitle: BilingualText;
  spanLabel: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentBorder: string;
  accentText: string;
  primaryLegend: BilingualText;
  secondaryLegend: BilingualText;
  peakAreaScale: number;
  defaultExploreIndex: number;
  epochs: HistoricalEpoch[];
  majorCityIds: string[];
}

// ═══════════════════ CALIBRATED MAGHREB / IBERIA / SAHARA POLYGONS ([lng, lat]) ═══════════════════

const POLY_IDRISID_788: [number, number][] = [
  [-6.9, 34.0], [-6.1, 35.8], [-3.2, 35.2], [-1.8, 34.8], [-2.5, 33.1], [-5.2, 32.3],
  [-7.2, 33.0], [-6.9, 34.0],
];

const POLY_ALMORAVID_1115: [number, number][] = [
  [-16.4, 21.0], [-14.2, 26.8], [-10.0, 29.8], [-9.8, 32.2], [-6.8, 34.0], [-5.8, 35.9],
  [-1.9, 35.2], [3.2, 36.8], [3.8, 34.8], [-0.5, 32.0], [-4.0, 29.2], [-8.0, 24.0],
  [-12.5, 19.2], [-16.4, 21.0],
];

const POLY_ALMORAVID_ANDALUS: [number, number][] = [
  [-9.1, 38.7], [-6.4, 39.6], [-3.2, 40.4], [0.5, 41.2], [1.0, 39.2], [-0.8, 37.6],
  [-5.6, 36.0], [-8.9, 37.0], [-9.1, 38.7],
];

const POLY_ALMOHAD_1200: [number, number][] = [
  [-10.6, 28.8], [-9.8, 32.2], [-6.9, 34.0], [-5.8, 35.9], [-1.8, 35.2], [3.2, 36.9],
  [10.8, 37.2], [13.5, 32.8], [13.2, 31.4], [8.6, 32.6], [3.4, 33.8], [-2.2, 32.2],
  [-5.8, 29.8], [-10.6, 28.8],
];

const POLY_ALMOHAD_ANDALUS: [number, number][] = [
  [-8.9, 37.0], [-7.6, 38.6], [-4.2, 39.2], [-0.4, 39.6], [-0.6, 37.5], [-5.6, 36.0],
  [-8.9, 37.0],
];

const POLY_MARINID_1350: [number, number][] = [
  [-10.4, 28.6], [-9.8, 32.0], [-6.9, 34.0], [-5.8, 35.9], [-2.0, 35.2], [1.4, 35.8],
  [0.8, 33.4], [-3.5, 31.0], [-6.8, 29.2], [-10.4, 28.6],
];

const POLY_WATTASID_1500: [number, number][] = [
  [-9.4, 30.8], [-7.8, 33.4], [-5.9, 35.4], [-2.4, 35.0], [-2.2, 32.4], [-5.6, 30.6],
  [-9.4, 30.8],
];

const POLY_SAADI_1591: [number, number][] = [
  [-17.1, 20.8], [-15.9, 23.8], [-13.2, 27.6], [-10.0, 30.2], [-9.8, 32.2], [-6.9, 34.0],
  [-5.8, 35.9], [-2.1, 35.1], [0.4, 32.8], [0.2, 29.0], [-1.8, 27.0], [-5.4, 24.4],
  [-8.6, 20.4], [-13.0, 17.6], [-16.6, 18.8], [-17.1, 20.8],
];

const POLY_SAADI_TIMBUKTU_CORRIDOR: [number, number][] = [
  [-8.8, 27.8], [-1.5, 29.6], [1.2, 27.2], [0.6, 16.5], [-3.0, 15.6], [-6.8, 16.0],
  [-13.5, 16.2], [-16.5, 18.8], [-12.0, 21.8], [-8.8, 27.8],
];

const POLY_ALAWI_1700: [number, number][] = [
  [-17.1, 20.8], [-16.4, 16.2], [-12.2, 16.0], [-6.2, 17.8], [-2.4, 24.8], [0.5, 28.4],
  [0.2, 32.6], [-2.1, 35.1], [-5.8, 35.9], [-6.9, 34.0], [-9.8, 32.4], [-9.9, 30.2],
  [-13.2, 27.6], [-15.9, 23.8], [-17.1, 20.8],
];

const POLY_MOROCCO_MODERN_CORE: [number, number][] = [
  [-13.1, 27.66], [-9.8, 30.3], [-9.8, 32.4], [-7.6, 33.6], [-6.8, 34.1], [-5.8, 35.85],
  [-2.2, 35.08], [-1.7, 32.1], [-3.8, 30.6], [-6.6, 29.6], [-8.67, 27.66], [-13.1, 27.66],
];

const POLY_MOROCCO_SOUTHERN_PROVINCES: [number, number][] = [
  [-13.1, 27.66], [-8.67, 27.66], [-8.67, 25.9], [-12.0, 25.9], [-12.0, 23.0],
  [-13.1, 21.3], [-17.0, 20.8], [-16.0, 23.7], [-14.4, 26.1], [-13.1, 27.66],
];

// Contemporary rival/neighboring realm polygons
const POLY_UMAYYAD_CORDOBA: [number, number][] = [
  [-9.1, 38.7], [-6.0, 41.2], [-1.5, 42.3], [2.2, 41.5], [0.5, 38.6], [-5.6, 36.0], [-8.9, 37.0], [-9.1, 38.7],
];

const POLY_IFRIQIYA_TUNIS: [number, number][] = [
  [5.2, 36.9], [11.2, 37.2], [11.4, 33.2], [8.0, 32.4], [5.0, 34.6], [5.2, 36.9],
];

const POLY_CHRISTIAN_IBERIA: [number, number][] = [
  [-9.3, 43.3], [-1.8, 43.4], [3.2, 42.4], [1.5, 40.6], [-4.5, 40.5], [-8.9, 41.0], [-9.3, 43.3],
];

const POLY_SPAIN_PORTUGAL_1500: [number, number][] = [
  [-9.5, 43.3], [-1.8, 43.4], [3.2, 42.4], [0.8, 39.2], [-0.8, 37.4], [-5.6, 36.0], [-9.1, 37.0], [-9.5, 43.3],
];

const POLY_OTTOMAN_ALGIERS: [number, number][] = [
  [-1.6, 35.2], [3.2, 36.9], [10.8, 37.2], [15.5, 32.2], [11.0, 30.8], [3.5, 32.2], [-1.2, 32.4], [-1.6, 35.2],
];

const POLY_SAHEL_GHANA_SONGHAI: [number, number][] = [
  [-12.5, 16.5], [-2.0, 17.5], [3.5, 15.0], [1.5, 11.5], [-8.5, 11.8], [-12.5, 14.5], [-12.5, 16.5],
];

const POLY_NASRID_GRANADA: [number, number][] = [
  [-5.4, 36.2], [-4.2, 37.4], [-2.0, 37.7], [-1.7, 36.8], [-4.4, 36.4], [-5.4, 36.2],
];

const POLY_FRANCE_EUROPE: [number, number][] = [
  [-4.6, 48.4], [2.4, 51.0], [8.2, 49.0], [7.6, 43.8], [3.1, 42.5], [-1.7, 43.4], [-1.4, 46.2], [-4.6, 48.4],
];

// ═══════════════════ 9 VERIFIED MOROCCAN HISTORICAL STAGES (FROM HARQ IMPERIOS.JSON) ═══════════════════

export const MOROCCO_HISTORICAL_EPOCHS: HistoricalEpoch[] = [
  {
    id: 'ma-idrisid-788',
    year: 859,
    yearLabel: { es: '788 – 974 d.C.', en: '788 – 974 AD' },
    romanNumeral: 'VIII – X',
    phaseTitle: { es: 'Dinastía Idrisí · Fundación de Fez', en: 'Idrisid Dynasty · Founding of Fez' },
    rulersLabel: { es: 'Idris I (788–791) · Idris II (793–828)', en: 'Idris I (788–791) · Idris II (793–828)' },
    headline: {
      es: 'Primer Estado islámico independiente del Magreb occidental: de Walili (Volubilis) a Fez y la fundación de Al-Qarawiyyin (859).',
      en: 'First independent Islamic state in the western Maghreb: from Walili (Volubilis) to Fez and the founding of Al-Qarawiyyin (859).',
    },
    summary: {
      es: 'Idris I se establece en la antigua Volubilis romana (Walili) e inicia la fundación de Fez, consolidada por Idris II. En 859, Fátima al-Fihri funda la mezquita y universidad de Al-Qarawiyyin.',
      en: 'Idris I settles in ancient Roman Volubilis (Walili) and initiates Fez, consolidated by Idris II. In 859, Fatima al-Fihri founds Al-Qarawiyyin mosque and university.',
    },
    documentaryCaption: {
      es: '788–859 · De la antigua Volubilis romana nace Fez: los idrisíes articulan el primer núcleo estatal marroquí y levantan Al-Qarawiyyin.',
      en: '788–859 · From Roman Volubilis rises Fez: the Idrisids establish the first Moroccan state and build Al-Qarawiyyin.',
    },
    areaSqKm: '~0,28 M km²',
    areaSqKmNumeric: 0.28,
    camera: { lat: 34.4, lng: -4.8, zoom: 5.2, pitch: 34, bearing: -8 },
    romanPolygons: [POLY_IDRISID_788],
    campaigns: [
      {
        id: 'ma-cmp-fez',
        name: { es: 'Walili → Fundación de Fez', en: 'Walili → Founding of Fez' },
        yearTag: '789–809',
        kind: 'roman',
        coords: [[-5.55, 34.07], [-5.00, 34.06]],
      },
      {
        id: 'ma-cmp-rif',
        name: { es: 'Consolidación del Norte y el Atlas', en: 'Consolidation of North & Atlas' },
        yearTag: '815',
        kind: 'roman',
        coords: [[-5.00, 34.06], [-3.8, 34.9], [-2.4, 34.7]],
      },
    ],
    provinces: [
      { name: 'AL-MAGHRIB AL-AQSA', lat: 33.8, lng: -5.3 },
      { name: 'OCEANVS ATLANTICVS', lat: 34.8, lng: -9.8 },
    ],
    contemporaries: [
      {
        id: 'ma-umayyad',
        name: { es: 'Emirato Omeya de Córdoba', en: 'Umayyad Emirate of Córdoba' },
        latinLabel: 'AL-ANDALUS · CÓRDOBA',
        region: { es: 'Península Ibérica', en: 'Iberian Peninsula' },
        capital: { es: 'Córdoba', en: 'Córdoba' },
        color: '#8B6F4E',
        borderColor: '#D6B388',
        labelLat: 38.6,
        labelLng: -4.5,
        summary: {
          es: 'Gran potencia omeya al norte del Estrecho; familias andalusíes emigradas de Córdoba pueblan una de las dos orillas de Fez.',
          en: 'Major Umayyad power across the Strait; Andalusi families from Córdoba settle one of the two banks of Fez.',
        },
        relationToRome: {
          es: 'Intenso intercambio cultural, migratorio y disputa por el control del Estrecho de Gibraltar.',
          en: 'Intense cultural and migratory exchange alongside rivalry over the Strait of Gibraltar.',
        },
        contemporaryArchitecture: {
          es: 'Mezquita de Córdoba (fases de Abd al-Rahman I y II): arcos de herradura bícromos y doble arquería superpuesta.',
          en: 'Great Mosque of Córdoba (Abd al-Rahman I & II phases): bichrome horseshoe arches and double-tiered arcades.',
        },
        polygons: [POLY_UMAYYAD_CORDOBA],
      },
      {
        id: 'ma-aghlabid',
        name: { es: 'Emirato Aglabí de Ifriqiya', en: 'Aghlabid Emirate of Ifriqiya' },
        latinLabel: 'IFRIQIYA · QAYRAWAN',
        region: { es: 'Magreb Oriental (Túnez)', en: 'Eastern Maghreb (Tunisia)' },
        capital: { es: 'Kairuán', en: 'Kairouan' },
        color: '#5C6F68',
        borderColor: '#9BB8AE',
        labelLat: 35.4,
        labelLng: 9.2,
        summary: {
          es: 'Foco intelectual del Magreb oriental desde donde partió la familia al-Fihri rumbo a Fez.',
          en: 'Intellectual hub of the eastern Maghreb from which the al-Fihri family migrated to Fez.',
        },
        relationToRome: {
          es: 'Red comercial e intelectual mediterránea compartida por la ruta magrebí.',
          en: 'Shared Mediterranean trade and scholarly network along the Maghreb corridor.',
        },
        contemporaryArchitecture: {
          es: 'Gran Mezquita de Kairuán (836): alminar macizo escalonado y sala hipóstila modelo del occidente islámico.',
          en: 'Great Mosque of Kairouan (836): monumental stepped minaret and hypostyle hall shaping western Islamic architecture.',
        },
        polygons: [POLY_IFRIQIYA_TUNIS],
      },
    ],
  },
  {
    id: 'ma-almoravid-1115',
    year: 1115,
    yearLabel: { es: '1062 – 1147 d.C.', en: '1062 – 1147 AD' },
    romanNumeral: 'XI – XII',
    phaseTitle: { es: 'Imperio Almorávide · Eje Sahara–Marrakech–Al-Ándalus', en: 'Almoravid Empire · Sahara–Marrakech–Al-Andalus' },
    rulersLabel: { es: 'Yusuf ibn Tashfin · Ali ibn Yusuf (1106–1143)', en: 'Yusuf ibn Tashfin · Ali ibn Yusuf (1106–1143)' },
    headline: {
      es: 'Desde el Sáhara sanhaya fundan Marrakech (c. 1062–1070) y unifican el Magreb occidental con Al-Ándalus (1,92 M km²).',
      en: 'Emerging from the Sanhaja Sahara, they found Marrakech (c. 1062–1070) and unite the western Maghreb with Al-Andalus (1.92 M km²).',
    },
    summary: {
      es: 'Los almorávides controlan las rutas del oro transahariano, fundan Marrakech como capital imperial y cruzan el Estrecho en 1086 (batalla de Sagrajas), integrando los reinos de taifas.',
      en: 'The Almoravids control trans-Saharan gold routes, found Marrakech as imperial capital, and cross the Strait in 1086 to unite the Taifa kingdoms.',
    },
    documentaryCaption: {
      es: '1062–1125 · El empuje almorávide une el Sáhara, Marrakech, Fez y Al-Ándalus en un eje imperial de casi dos millones de km².',
      en: '1062–1125 · Almoravid expansion unites the Sahara, Marrakech, Fez, and Al-Andalus across nearly two million sq km.',
    },
    areaSqKm: '1,92 M km²',
    areaSqKmNumeric: 1.92,
    camera: { lat: 31.8, lng: -6.5, zoom: 3.85, pitch: 38, bearing: 6 },
    romanPolygons: [POLY_ALMORAVID_1115],
    easternRomanPolygons: [POLY_ALMORAVID_ANDALUS],
    campaigns: [
      {
        id: 'ma-cmp-marrakech',
        name: { es: 'Sáhara Sanhaya → Fundación Marrakech', en: 'Sanhaja Sahara → Marrakech' },
        yearTag: '1062',
        kind: 'roman',
        coords: [[-12.5, 21.0], [-9.2, 27.5], [-7.98, 31.63]],
      },
      {
        id: 'ma-cmp-sagrajas',
        name: { es: 'Cruce del Estrecho · Al-Ándalus', en: 'Strait Crossing · Al-Andalus' },
        yearTag: '1086–1102',
        kind: 'roman',
        coords: [[-7.98, 31.63], [-5.3, 35.9], [-5.98, 37.39], [-0.38, 39.47]],
      },
    ],
    provinces: [
      { name: 'MARRAKECH · AL-MAGHRIB', lat: 31.6, lng: -7.5 },
      { name: 'AL-ANDALUS ALMORÁVIDE', lat: 38.4, lng: -4.2 },
      { name: 'SAHARA SANHAYA', lat: 24.5, lng: -12.0 },
    ],
    contemporaries: [
      {
        id: 'ma-castilla-1115',
        name: { es: 'Reinos de León, Castilla y Aragón', en: 'Kingdoms of León, Castile & Aragon' },
        latinLabel: 'CASTILLA · ARAGÓN',
        region: { es: 'Norte de la Península Ibérica', en: 'Northern Iberia' },
        capital: { es: 'Toledo / León / Zaragoza', en: 'Toledo / León / Zaragoza' },
        color: '#6B7280',
        borderColor: '#CBD5E1',
        labelLat: 42.1,
        labelLng: -4.5,
        summary: {
          es: 'Tras la toma de Toledo (1085) por Alfonso VI, la frontera del Tajo se convierte en el principal frente militar y cultural con el imperio almorávide.',
          en: 'After Alfonso VI takes Toledo (1085), the Tagus frontier becomes the primary military and artistic contact zone.',
        },
        relationToRome: {
          es: 'Frontera disputada en el Tajo y el Ebro, acompañada de una intensa transmisión técnica (mudéjar y traducciones).',
          en: 'Contested frontier along the Tagus and Ebro paired with intense technical and scholarly exchange.',
        },
        contemporaryArchitecture: {
          es: 'Románico pleno en el Camino de Santiago (Catedral de Santiago de Compostela, San Isidoro de León).',
          en: 'High Romanesque along the Camino de Santiago (Santiago de Compostela Cathedral, San Isidoro de León).',
        },
        polygons: [POLY_CHRISTIAN_IBERIA],
      },
      {
        id: 'ma-ghana-1115',
        name: { es: 'Imperio de Ghana / Sahel', en: 'Ghana Empire / Sahel' },
        latinLabel: 'WAGADU · SAHEL',
        region: { es: 'África Occidental', en: 'West Africa' },
        capital: { es: 'Kumbi Saleh', en: 'Koumbi Saleh' },
        color: '#9A6B2F',
        borderColor: '#E5B975',
        labelLat: 15.2,
        labelLng: -7.5,
        summary: {
          es: 'Nudo austral del comercio de oro y sal conectado a Siyilmasa y Marrakech por las caravanas saharianas.',
          en: 'Southern hub of gold and salt trade linked to Sijilmasa and Marrakech via Saharan caravans.',
        },
        relationToRome: {
          es: 'Socio comercial esencial y espacio de expansión religiosa y caravanera almorávide.',
          en: 'Vital trading partner and southern horizon of Almoravid caravan networks.',
        },
        contemporaryArchitecture: {
          es: 'Arquitectura urbana en piedra y adobe del Sahel y mezquitas caravaneras.',
          en: 'Sahelian stone and earthen urban architecture and caravan mosques.',
        },
        polygons: [POLY_SAHEL_GHANA_SONGHAI],
      },
    ],
  },
  {
    id: 'ma-almohad-1195',
    year: 1195,
    yearLabel: { es: '1147 – 1269 d.C.', en: '1147 – 1269 AD' },
    romanNumeral: 'XII – XIII',
    phaseTitle: { es: 'Califato Almohade · El Gran Imperio Magrebí', en: 'Almohad Caliphate · The Great Maghreb Empire' },
    rulersLabel: { es: 'Abd al-Mumin · Yaqub al-Mansur (1184–1199)', en: 'Abd al-Mumin · Yaqub al-Mansur (1184–1199)' },
    headline: {
      es: 'Del Atlántico a Trípoli y Sevilla: apogeo de la pureza geométrica almohade (Koutoubia, Torre Hassan, Giralda y Bab Oudaya).',
      en: 'From the Atlantic to Tripoli and Seville: zenith of Almohad geometric rigor (Koutoubia, Hassan Tower, Giralda, and Bab Oudaya).',
    },
    summary: {
      es: 'Nacidos en Tinmel (Alto Atlas), los almohades unifican por primera y única vez todo el Magreb hasta Trípoli junto con Al-Ándalus, creando el canon monumental de los grandes alminares de piedra.',
      en: 'Originating in Tinmel (High Atlas), the Almohads unite the entire Maghreb to Tripoli with Al-Andalus, defining the monumental stone minaret canon.',
    },
    documentaryCaption: {
      es: '1147–1199 · Desde Tinmel hasta Trípoli y Sevilla: Yaqub al-Mansur proyecta Ribat al-Fath (Rabat), la Koutoubia y la Giralda.',
      en: '1147–1199 · From Tinmel to Tripoli and Seville: Yaqub al-Mansur shapes Rabat, Koutoubia, and the Giralda.',
    },
    areaSqKm: '1,45 M km²',
    areaSqKmNumeric: 1.45,
    camera: { lat: 34.4, lng: -1.5, zoom: 3.9, pitch: 40, bearing: -10 },
    romanPolygons: [POLY_ALMOHAD_1200],
    easternRomanPolygons: [POLY_ALMOHAD_ANDALUS],
    campaigns: [
      {
        id: 'ma-cmp-alm-maghreb',
        name: { es: 'Tinmel → Marrakech → Ifriqiya y Trípoli', en: 'Tinmel → Marrakech → Tripoli' },
        yearTag: '1147–1160',
        kind: 'roman',
        coords: [[-8.23, 30.98], [-7.98, 31.63], [-5.0, 34.06], [3.05, 36.75], [10.18, 36.8], [13.19, 32.88]],
      },
      {
        id: 'ma-cmp-alm-rabat',
        name: { es: 'Eje Imperial Marrakech · Rabat · Sevilla', en: 'Imperial Axis Marrakech · Rabat · Seville' },
        yearTag: '1184–1195',
        kind: 'roman',
        coords: [[-7.98, 31.63], [-6.82, 34.02], [-5.99, 37.39]],
      },
    ],
    provinces: [
      { name: 'CALIFATO ALMOHADE · MAGREB', lat: 33.8, lng: -2.2 },
      { name: 'IFRIQIYA', lat: 35.2, lng: 9.2 },
      { name: 'AL-ANDALUS · SEVILLA', lat: 37.9, lng: -4.9 },
    ],
    contemporaries: [
      {
        id: 'ma-castilla-1195',
        name: { es: 'Coronas de Castilla y Aragón', en: 'Crowns of Castile & Aragon' },
        latinLabel: 'CASTILLA · ARAGÓN',
        region: { es: 'Norte de Iberia', en: 'Northern Iberia' },
        capital: { es: 'Toledo / Burgos / Barcelona', en: 'Toledo / Burgos / Barcelona' },
        color: '#6B7280',
        borderColor: '#CBD5E1',
        labelLat: 41.8,
        labelLng: -3.5,
        summary: {
          es: 'Tras la derrota en Alarcos (1195), la coalición cristiana vence en Las Navas de Tolosa (1212), alterando el equilibrio peninsular.',
          en: 'After Alarcos (1195), the Christian coalition triumphs at Las Navas de Tolosa (1212), reshaping the Iberian frontier.',
        },
        relationToRome: {
          es: 'Confrontación directa en la Meseta e intercambio constructivo en bóvedas, ladrillo y fortificaciones.',
          en: 'Direct military contest alongside architectural exchange in vaulting, brickwork, and fortifications.',
        },
        contemporaryArchitecture: {
          es: 'Transición del románico tardío al primer gótico catedralicio (Ávila, Cuenca, inicios de Burgos).',
          en: 'Transition from late Romanesque to early Gothic cathedrals (Ávila, Cuenca, early Burgos).',
        },
        polygons: [POLY_CHRISTIAN_IBERIA],
      },
    ],
  },
  {
    id: 'ma-marinid-1350',
    year: 1350,
    yearLabel: { es: '1269 – 1465 d.C.', en: '1269 – 1465 AD' },
    romanNumeral: 'XIII – XV',
    phaseTitle: { es: 'Sultanato Meriní · Edad de Oro de las Madrazas', en: 'Marinid Sultanate · Golden Age of Madrasas' },
    rulersLabel: { es: 'Abu Yusuf Yaqub · Abu al-Hasan · Abu Inan (1348–1358)', en: 'Abu Yusuf Yaqub · Abu al-Hasan · Abu Inan' },
    headline: {
      es: 'Fez al-Jdid capital del conocimiento: filigrana en yeso, cedro tallado y zellige en Bou Inania, Attarine y Chellah.',
      en: 'Fez al-Jdid as capital of learning: stucco filigree, carved cedar, and zellige in Bou Inania, Attarine, and Chellah.',
    },
    summary: {
      es: 'Los meriníes fundan Fez al-Jdid (1276), erigen las grandes madrazas académicas y la necrópolis de Chellah en Rabat, y mantienen estrechos lazos con la Granada nazarí.',
      en: 'The Marinids found Fez al-Jdid (1276), build the celebrated scholarly madrasas and Chellah necropolis in Rabat, and ally closely with Nasrid Granada.',
    },
    documentaryCaption: {
      es: '1276–1357 · Fez se convierte en capital artística del Occidente islámico con las madrazas Bou Inania y Attarine y la necrópolis de Chellah.',
      en: '1276–1357 · Fez flourishes as artistic capital of the western Islamic world with Bou Inania, Attarine, and Chellah.',
    },
    areaSqKm: '~0,58 M km²',
    areaSqKmNumeric: 0.58,
    camera: { lat: 34.1, lng: -4.8, zoom: 5.0, pitch: 35, bearing: -6 },
    romanPolygons: [POLY_MARINID_1350],
    campaigns: [
      {
        id: 'ma-cmp-marinid-fez',
        name: { es: 'Fez al-Jdid → Chellah y Tremecén', en: 'Fez al-Jdid → Chellah & Tlemcen' },
        yearTag: '1276–1337',
        kind: 'roman',
        coords: [[-5.0, 34.06], [-6.82, 34.01], [-5.0, 34.06], [-1.31, 34.88]],
      },
    ],
    provinces: [
      { name: 'SULTANATO MERINÍ · FEZ', lat: 33.4, lng: -5.4 },
    ],
    contemporaries: [
      {
        id: 'ma-nasrid-1350',
        name: { es: 'Reino Nazarí de Granada', en: 'Nasrid Emirate of Granada' },
        latinLabel: 'GRANADA NAZARÍ',
        region: { es: 'Sureste Ibérico', en: 'Southeastern Iberia' },
        capital: { es: 'Granada', en: 'Granada' },
        color: '#8E5A4F',
        borderColor: '#E2A79B',
        labelLat: 37.1,
        labelLng: -3.6,
        summary: {
          es: 'Aliado dinástico y espejo artístico directo de los meriníes: ambos talleres comparten yeserías, mocárabes y zellige.',
          en: 'Dynastic ally and direct artistic mirror of the Marinids, sharing stucco work, muqarnas, and zellige craftsmanship.',
        },
        relationToRome: {
          es: 'Alianza estratégica en el Estrecho y flujo continuo de maestros artesanos entre Fez y Granada.',
          en: 'Strategic Strait alliance and continuous circulation of master artisans between Fez and Granada.',
        },
        contemporaryArchitecture: {
          es: 'Palacios de la Alhambra (Comares y Leones bajo Yusuf I y Muhammad V), coetáneos exactos de Bou Inania.',
          en: 'Alhambra Palaces (Comares and Lions under Yusuf I and Muhammad V), exact contemporaries of Bou Inania.',
        },
        polygons: [POLY_NASRID_GRANADA],
      },
      {
        id: 'ma-hafsid-1350',
        name: { es: 'Sultanato Hafsí de Túnez', en: 'Hafsid Sultanate of Tunis' },
        latinLabel: 'HAFSÍES · TÚNEZ',
        region: { es: 'Magreb Oriental', en: 'Eastern Maghreb' },
        capital: { es: 'Túnez', en: 'Tunis' },
        color: '#5C6F68',
        borderColor: '#9BB8AE',
        labelLat: 35.6,
        labelLng: 9.0,
        summary: {
          es: 'Heredero almohade en Ifriqiya; el pensador Ibn Jaldún trabaja alternativamente en las cortes de Fez y Túnez.',
          en: 'Almohad successor in Ifriqiya; historian Ibn Khaldun serves in both the Fez and Tunis courts.',
        },
        relationToRome: {
          es: 'Rivalidad política por el Magreb central y estrecha circulación intelectual.',
          en: 'Political rivalry over central Maghreb coupled with vibrant scholarly exchange.',
        },
        contemporaryArchitecture: {
          es: 'Madrazas y zocos de la medina de Túnez y mezquita de la Kasbah.',
          en: 'Madrasas and souks of Tunis Medina and the Kasbah Mosque.',
        },
        polygons: [POLY_IFRIQIYA_TUNIS],
      },
    ],
  },
  {
    id: 'ma-wattasid-1505',
    year: 1505,
    yearLabel: { es: '1472 – 1554 d.C.', en: '1472 – 1554 AD' },
    romanNumeral: 'XV – XVI',
    phaseTitle: { es: 'Dinastía Wattasí · Frontera Atlántica', en: 'Wattasid Dynasty · Atlantic Frontier' },
    rulersLabel: { es: 'Muhammad al-Shaykh · Ahmad al-Wattasi', en: 'Muhammad al-Shaykh · Ahmad al-Wattasi' },
    headline: {
      es: 'Transición entre meriníes y saadíes: defensa de Fez y plazas fortificadas portuguesas en la costa atlántica (Mazagán).',
      en: 'Transition between Marinids and Saadians: defense of Fez and fortified Portuguese trading towns along the Atlantic coast (Mazagan).',
    },
    summary: {
      es: 'Periodo marcado por la acogida de exiliados andalusíes tras 1492, las fortificaciones atlánticas portuguesas (como la Cisterna de Mazagán) y el ascenso saadí en el valle del Sus.',
      en: 'Era marked by the arrival of Andalusi exiles after 1492, Portuguese Atlantic fortifications (Mazagan Cistern), and the rise of the Saadians in the Sous valley.',
    },
    documentaryCaption: {
      es: '1472–1549 · Fez acoge a la diáspora andalusí mientras se fortifica el litoral atlántico y emerge el poder saadí desde el sur.',
      en: '1472–1549 · Fez welcomes Andalusi exiles as Atlantic fortresses rise and Saadian power emerges from the south.',
    },
    areaSqKm: '~0,32 M km²',
    areaSqKmNumeric: 0.32,
    camera: { lat: 33.8, lng: -5.8, zoom: 5.0, pitch: 34, bearing: 4 },
    romanPolygons: [POLY_WATTASID_1500],
    campaigns: [
      {
        id: 'ma-cmp-wattasid',
        name: { es: 'Litoral Atlántico · Mazagán / Safí', en: 'Atlantic Coast · Mazagan' },
        yearTag: '1514',
        kind: 'migration',
        coords: [[-9.14, 38.72], [-8.5, 33.25]],
      },
    ],
    provinces: [
      { name: 'REINO DE FEZ · WATTASÍES', lat: 33.6, lng: -5.1 },
    ],
    contemporaries: [
      {
        id: 'ma-iberia-1505',
        name: { es: 'Monarquía Hispánica y Portugal', en: 'Spanish Monarchy & Portugal' },
        latinLabel: 'PORTUGAL · ESPAÑA',
        region: { es: 'Península Ibérica', en: 'Iberian Peninsula' },
        capital: { es: 'Lisboa / Corte Hispánica', en: 'Lisbon / Spanish Court' },
        color: '#7A6855',
        borderColor: '#D4BE9F',
        labelLat: 39.8,
        labelLng: -5.2,
        summary: {
          es: 'Tras 1492, Portugal construye enclaves fortificados atlánticos (Ceuta, Arcila, Mazagán) mientras expande su ruta hacia la India.',
          en: 'After 1492, Portugal builds fortified Atlantic outposts (Ceuta, Asilah, Mazagan) along its maritime route to India.',
        },
        relationToRome: {
          es: 'Presión militar en los puertos atlánticos y contacto técnico en arquitectura abaluartada renacentista.',
          en: 'Military pressure on Atlantic ports alongside contact with Renaissance bastioned architecture.',
        },
        contemporaryArchitecture: {
          es: 'Estilo manuelino (Monasterio de los Jerónimos) y Cisterna Portuguesa de Mazagán (1514).',
          en: 'Manueline architecture (Jerónimos Monastery) and the Portuguese Cistern of Mazagan (1514).',
        },
        polygons: [POLY_SPAIN_PORTUGAL_1500],
      },
    ],
  },
  {
    id: 'ma-saadi-1591',
    year: 1591,
    yearLabel: { es: '1549 – 1659 d.C.', en: '1549 – 1659 AD' },
    romanNumeral: 'XVI – XVII',
    phaseTitle: { es: 'Dinastía Saadí · Edad de Oro de al-Mansur, Sáhara y Al-Ándalus', en: 'Saadian Dynasty · al-Mansur Golden Age, Sahara & Al-Andalus' },
    rulersLabel: { es: 'Muhammad al-Shaykh · Ahmad al-Mansur «el Dorado» (1578–1603)', en: 'Muhammad al-Shaykh · Ahmad al-Mansur “the Golden” (1578–1603)' },
    headline: {
      es: 'Apogeo saadí desde el Sáhara Occidental, Tinduf, Béchar/Touat y Bilad Chinguetti (Mauritania) hasta el río Senegal y Tombuctú, manteniendo proyección sobre Al-Ándalus.',
      en: 'Saadian zenith spanning Western Sahara, Tindouf, Béchar/Touat & Bilad Chinguetti (Mauritania) to the Senegal River and Timbuktu.',
    },
    summary: {
      es: 'Tras Alcazarquivir (1578), Ahmad al-Mansur consolida la soberanía frente a Portugal y los otomanos, extiende la autoridad marroquí por el Sáhara Occidental, los oasis de Touat, Tinduf y Béchar, Bilad Chinguetti (Mauritania) y el corredor del río Senegal hasta Tombuctú (1591), y despliega diplomacia activa hacia Europa y la memoria de Al-Ándalus. En Marrakech levanta el Palacio El Badi y las Tumbas Saadíes.',
      en: 'After 1578, Ahmad al-Mansur safeguards Moroccan sovereignty, extends control over Western Sahara, Touat, Tindouf, Béchar, Bilad Chinguetti (Mauritania), and the Senegal–Timbuktu corridor (1591), and adorns Marrakech with El Badi Palace and the Saadian Tombs.',
    },
    documentaryCaption: {
      es: '1578–1603 · Edad de Oro de Ahmad al-Mansur: del Sáhara Occidental, Touat/Tinduf y Chinguetti hasta el río Senegal y Tombuctú.',
      en: '1578–1603 · Golden Age of Ahmad al-Mansur: Western Sahara, Touat/Tindouf & Chinguetti down to the Senegal River and Timbuktu.',
    },
    areaSqKm: '~1,85 M km²',
    areaSqKmNumeric: 1.85,
    camera: { lat: 26.8, lng: -8.2, zoom: 3.55, pitch: 38, bearing: 4 },
    romanPolygons: [POLY_SAADI_1591],
    easternRomanPolygons: [POLY_SAADI_TIMBUKTU_CORRIDOR],
    campaigns: [
      {
        id: 'ma-cmp-saadi-timbuktu',
        name: { es: 'Marrakech → Siyilmasa → Touat/Tinduf → Tombuctú', en: 'Marrakech → Sijilmasa → Touat/Tindouf → Timbuktu' },
        yearTag: '1591',
        kind: 'roman',
        coords: [[-7.98, 31.63], [-4.27, 31.28], [-0.2, 27.87], [-3.0, 16.77]],
      },
      {
        id: 'ma-cmp-saadi-chinguetti',
        name: { es: 'Eje Sáhara Occidental → Bilad Chinguetti → Río Senegal', en: 'Western Sahara → Bilad Chinguetti → Senegal River' },
        yearTag: '1578–1595',
        kind: 'roman',
        coords: [[-9.59, 30.42], [-13.2, 27.15], [-12.36, 20.46], [-16.4, 16.0]],
      },
    ],
    provinces: [
      { name: 'IMPERIO SAADÍ · MARRAKECH', lat: 31.4, lng: -7.2 },
      { name: 'TOUAT · TINDUF · BÉCHAR', lat: 28.6, lng: -3.2 },
      { name: 'SÁHARA OCCIDENTAL · CHINGUETTI', lat: 23.0, lng: -12.6 },
      { name: 'RÍO SENEGAL · TOMBUCTÚ', lat: 17.5, lng: -7.8 },
    ],
    contemporaries: [
      {
        id: 'ma-ottoman-1591',
        name: { es: 'Regencia Otomana de Argel', en: 'Ottoman Regency of Algiers' },
        latinLabel: 'IMPERIO OTOMANO · ARGEL',
        region: { es: 'Magreb Central y Oriental', en: 'Central & Eastern Maghreb' },
        capital: { es: 'Argel / Constantinopla', en: 'Algiers / Constantinople' },
        color: '#7C4D3B',
        borderColor: '#DDA08A',
        labelLat: 35.0,
        labelLng: 5.5,
        summary: {
          es: 'El río Muluya queda fijado como frontera oriental: Marruecos permanece como único reino del norte de África fuera del dominio otomano.',
          en: 'The Moulouya River becomes the eastern frontier, leaving Morocco as the only North African kingdom outside Ottoman rule.',
        },
        relationToRome: {
          es: 'Frontera diplomática y militar estabilizada al este de Fez y Uxda.',
          en: 'Stabilized diplomatic and military border east of Fez and Oujda.',
        },
        contemporaryArchitecture: {
          es: 'Edad clásica otomana de Mimar Sinan en Estambul y mezquitas cupuladas de Argel.',
          en: 'Classical Ottoman architecture of Mimar Sinan in Istanbul and domed mosques of Algiers.',
        },
        polygons: [POLY_OTTOMAN_ALGIERS],
      },
    ],
  },
  {
    id: 'ma-alawi-1710',
    year: 1710,
    yearLabel: { es: '1666 – 1912 d.C.', en: '1666 – 1912 AD' },
    romanNumeral: 'XVII – XIX',
    phaseTitle: { es: 'Sultanato Alauí · Mequinez, Sáhara y Eje Chinguetti–Senegal', en: 'Alawi Sultanate · Meknes, Sahara & Chinguetti–Senegal Axis' },
    rulersLabel: { es: 'Mawlay al-Rashid · Moulay Ismail (1672–1727) · Mohammed III', en: 'Mawlay al-Rashid · Moulay Ismail · Mohammed III' },
    headline: {
      es: 'Reunificación alauí incluyendo el Sáhara Occidental, Tinduf, Béchar/Touat y Bilad Chinguetti hasta el río Senegal; luego progresivamente recortado por la penetración colonial francesa (1830–1912) y española (1884).',
      en: 'Alawi reunification encompassing Western Sahara, Tindouf, Béchar/Touat & Bilad Chinguetti down to the Senegal River, later curtailed by French (1830–1912) and Spanish expansion.',
    },
    summary: {
      es: 'Originaria del Tafilalet, la dinastía alauí reunifica Marruecos, erige Mequinez bajo Moulay Ismail y mantiene vínculos históricos de bay’a y comercio caravanero con el Sáhara Occidental, Bilad Chinguetti (Mauritania), Tinduf, Béchar/Touat y el valle del Senegal. A partir de 1830–1912, la expansión colonial francesa en Argelia y Mauritania y la entrada española en el Sáhara (que no era terra nullius) reducen progresivamente ese espacio.',
      en: 'From Tafilalet, the Alawi dynasty unifies Morocco, builds Meknes, and maintains historic bay’ah and caravan authority across Western Sahara, Chinguetti (Mauritania), Tindouf, Béchar/Touat, and the Senegal River before French (1830–1912) and Spanish colonial partition.',
    },
    documentaryCaption: {
      es: '1666–1912 · Del apogeo de Moulay Ismail (Sáhara Occidental, Touat, Tinduf, Béchar y Chinguetti) a la contracción progresiva colonial.',
      en: '1666–1912 · From Moulay Ismail’s expansive sultanate (Western Sahara, Touat, Tindouf & Chinguetti) to colonial curtailment.',
    },
    areaSqKm: '~1,42 M km²',
    areaSqKmNumeric: 1.42,
    camera: { lat: 27.6, lng: -7.8, zoom: 3.65, pitch: 35, bearing: -5 },
    romanPolygons: [POLY_ALAWI_1700],
    campaigns: [
      {
        id: 'ma-cmp-alawi',
        name: { es: 'Tafilalet → Fez → Mequinez → Tánger', en: 'Tafilalet → Fez → Meknes → Tangier' },
        yearTag: '1666–1684',
        kind: 'roman',
        coords: [[-4.27, 31.28], [-5.0, 34.06], [-5.55, 33.89], [-5.81, 35.78]],
      },
      {
        id: 'ma-cmp-alawi-sahara',
        name: { es: 'Caravanas y Bay’a: Sáhara Occidental · Chinguetti · Senegal', en: 'Western Sahara · Chinguetti · Senegal' },
        yearTag: '1672–1880',
        kind: 'roman',
        coords: [[-5.55, 33.89], [-9.59, 30.42], [-13.2, 27.15], [-12.36, 20.46], [-16.4, 16.0]],
      },
    ],
    provinces: [
      { name: 'SULTANATO ALAUÍ · MEQUINEZ', lat: 32.8, lng: -6.2 },
      { name: 'TOUAT · BÉCHAR · TINDUF', lat: 28.4, lng: -2.8 },
      { name: 'SÁHARA · BILAD CHINGUETTI', lat: 22.8, lng: -12.6 },
    ],
    contemporaries: [
      {
        id: 'ma-europe-1710',
        name: { es: 'Monarquía de España y Europa Barroca', en: 'Spanish Monarchy & Baroque Europe' },
        latinLabel: 'EUROPA · ESPAÑA',
        region: { es: 'Europa Occidental', en: 'Western Europe' },
        capital: { es: 'Madrid / París / Lisboa', en: 'Madrid / Paris / Lisbon' },
        color: '#64748B',
        borderColor: '#CBD5E1',
        labelLat: 40.4,
        labelLng: -3.7,
        summary: {
          es: 'Relaciones diplomáticas directas entre Moulay Ismail y Luis XIV de Francia, y tratados comerciales atlánticos en el siglo XVIII.',
          en: 'Direct diplomacy between Moulay Ismail and Louis XIV of France alongside 18th-century Atlantic trade treaties.',
        },
        relationToRome: {
          es: 'Diplomacia internacional, tratados marítimos (primer país en reconocer a EE. UU. en 1777) y contacto urbano.',
          en: 'International diplomacy, maritime treaties (first nation to recognize the USA in 1777), and urban exchange.',
        },
        contemporaryArchitecture: {
          es: 'Barroco y Clasicismo europeo (Versalles, Palacio Real de Madrid) coetáneos del conjunto imperial de Mequinez.',
          en: 'European Baroque and Classicism (Versailles, Madrid Royal Palace) contemporary with imperial Meknes.',
        },
        polygons: [POLY_SPAIN_PORTUGAL_1500],
      },
    ],
  },
  {
    id: 'ma-protectorate-1935',
    year: 1935,
    yearLabel: { es: '1912 – 1956 d.C.', en: '1912 – 1956 AD' },
    romanNumeral: 'XX',
    phaseTitle: { es: 'Protectorados y Laboratorio de Modernidad Urbana', en: 'Protectorates & Urban Modernity Laboratory' },
    rulersLabel: { es: 'Sultán Mohammed V · Zonas Rabat / Tetuán / Tánger', en: 'Sultan Mohammed V · Rabat / Tetouan / Tangier' },
    headline: {
      es: 'Rabat capital administrativa, Casablanca laboratorio del Movimiento Moderno (ATBAT-Afrique, Nid d’Abeille) y preservación de las medinas.',
      en: 'Rabat as administrative capital, Casablanca as Modern Movement laboratory (ATBAT-Afrique, Nid d’Abeille), and medina preservation.',
    },
    summary: {
      es: 'Tras la penetración colonial francesa que separa progresivamente los oasis orientales (Touat, Béchar, Tinduf) y Mauritania, el Tratado de Fez (1912) divide el país en zonas francesa y española (mientras España ocupa el Sáhara Occidental desde 1884, territorio habitado por tribus saharauis y vinculado históricamente al sultanato, nunca terra nullius). El urbanismo de Prost y Ecochard convierte Casablanca en referente del Movimiento Moderno.',
      en: 'After French colonial partition separated eastern oases (Touat, Béchar, Tindouf) and Mauritania, the 1912 Treaty of Fez split Morocco while Spain occupied Western Sahara (1884)—inhabited territory, never terra nullius. Prost and Ecochard turned Casablanca into a Modern Movement laboratory.',
    },
    documentaryCaption: {
      es: '1912–1956 · Rabat se consolida como capital y Casablanca experimenta la vivienda moderna climática (Nid d’Abeille, 1952).',
      en: '1912–1956 · Rabat consolidates as capital while Casablanca pioneers climatic modern housing (Nid d’Abeille, 1952).',
    },
    areaSqKm: '0,45 M km²',
    areaSqKmNumeric: 0.45,
    camera: { lat: 33.4, lng: -6.8, zoom: 5.1, pitch: 34, bearing: 0 },
    romanPolygons: [POLY_MOROCCO_MODERN_CORE],
    campaigns: [
      {
        id: 'ma-cmp-modern',
        name: { es: 'Eje Urbano Rabat · Casablanca · Tánger', en: 'Urban Axis Rabat · Casablanca · Tangier' },
        yearTag: '1920–1952',
        kind: 'roman',
        coords: [[-5.81, 35.78], [-6.82, 34.02], [-7.59, 33.59]],
      },
    ],
    provinces: [
      { name: 'RABAT · CASABLANCA', lat: 33.5, lng: -7.1 },
    ],
    contemporaries: [
      {
        id: 'ma-france-1935',
        name: { es: 'Francia y Europa de Entreguerras', en: 'France & Interwar Europe' },
        latinLabel: 'EUROPA · MOVIMIENTO MODERNO',
        region: { es: 'Europa Occidental', en: 'Western Europe' },
        capital: { es: 'París', en: 'Paris' },
        color: '#64748B',
        borderColor: '#94A3B8',
        labelLat: 46.5,
        labelLng: 2.2,
        summary: {
          es: 'Los congresos CIAM y los talleres de Le Corbusier y Candilis dialogan directamente con el clima y la medina marroquí.',
          en: 'CIAM congresses and the studios of Le Corbusier and Candilis engage directly with Moroccan climate and medina urbanism.',
        },
        relationToRome: {
          es: 'Diálogo arquitectónico intenso que inspirará el giro crítico de Team 10 tras CIAM IX (1953).',
          en: 'Intense architectural dialogue that inspires Team 10’s pivotal critique after CIAM IX (1953).',
        },
        contemporaryArchitecture: {
          es: 'Villa Savoye, Unité d’Habitation y el hábitat colectivo adaptado a la cultura marroquí en Carrières Centrales.',
          en: 'Villa Savoye, Unité d’Habitation, and culturally adapted collective housing at Carrières Centrales.',
        },
        polygons: [POLY_FRANCE_EUROPE],
      },
    ],
  },
  {
    id: 'ma-contemporary-2026',
    year: 2026,
    yearLabel: { es: '1956 – 2026 d.C.', en: '1956 – 2026 AD' },
    romanNumeral: 'XX – XXI',
    phaseTitle: { es: 'Reino de Marruecos · Arquitectura Contemporánea', en: 'Kingdom of Morocco · Contemporary Architecture' },
    rulersLabel: { es: 'Mohammed V · Hassan II · Mohammed VI', en: 'Mohammed V · Hassan II · Mohammed VI' },
    headline: {
      es: 'Independencia (1956) y grandes hitos monumentales contemporáneos: Mausoleo Mohammed V, Mezquita Hassan II y Gran Teatro de Rabat.',
      en: 'Independence (1956) and major contemporary architectural landmarks: Mohammed V Mausoleum, Hassan II Mosque, and Grand Theatre of Rabat.',
    },
    summary: {
      es: 'Desde 1956 Marruecos conjuga la maestría artesanal del zellige y el cedro (Mausoleo Mohammed V, Mezquita Hassan II de 210 m) con la arquitectura paramétrica contemporánea en el valle del Bouregreg (Gran Teatro de Rabat, Zaha Hadid).',
      en: 'Since 1956 Morocco fuses traditional zellige and cedar mastery (Mohammed V Mausoleum, 210 m Hassan II Mosque) with parametric contemporary architecture along the Bouregreg valley (Grand Theatre of Rabat, Zaha Hadid).',
    },
    documentaryCaption: {
      es: '1956–2026 · De la independencia al siglo XXI: Mausoleo Mohammed V, Mezquita Hassan II sobre el Atlántico y Gran Teatro de Rabat.',
      en: '1956–2026 · From independence to the 21st century: Mohammed V Mausoleum, Hassan II Mosque on the Atlantic, and Grand Theatre of Rabat.',
    },
    areaSqKm: '0,71 M km²',
    areaSqKmNumeric: 0.71,
    camera: { lat: 30.2, lng: -8.5, zoom: 4.35, pitch: 32, bearing: 0 },
    romanPolygons: [POLY_MOROCCO_MODERN_CORE],
    easternRomanPolygons: [POLY_MOROCCO_SOUTHERN_PROVINCES],
    campaigns: [
      {
        id: 'ma-cmp-contemp',
        name: { es: 'Eje Cultural Tánger · Rabat · Casablanca · Dajla', en: 'Cultural Axis Tangier · Rabat · Casablanca · Dakhla' },
        yearTag: '1956–2026',
        kind: 'roman',
        coords: [[-5.81, 35.78], [-6.82, 34.02], [-7.63, 33.61], [-9.6, 30.42], [-13.2, 27.15], [-15.93, 23.71]],
      },
    ],
    provinces: [
      { name: 'REINO DE MARRUECOS · RABAT', lat: 33.2, lng: -6.3 },
      { name: 'SÁHARA ATLÁNTICO', lat: 24.8, lng: -13.2 },
    ],
    contemporaries: [
      {
        id: 'ma-eu-2026',
        name: { es: 'Europa Contemporánea y Eje Mediterráneo', en: 'Contemporary Europe & Mediterranean Axis' },
        latinLabel: 'EUROPA · MEDITERRÁNEO',
        region: { es: 'Cuenca Mediterránea Norte', en: 'Northern Mediterranean' },
        capital: { es: 'Madrid / París / Bruselas', en: 'Madrid / Paris / Brussels' },
        color: '#475569',
        borderColor: '#94A3B8',
        labelLat: 41.2,
        labelLng: -3.2,
        summary: {
          es: 'Puente euro-africano a solo 14 km por el Estrecho de Gibraltar, conectado por alta velocidad ferroviaria y redes culturales.',
          en: 'Euro-African bridge just 14 km across the Strait of Gibraltar, connected by high-speed rail and cultural corridors.',
        },
        relationToRome: {
          es: 'Cooperación arquitectónica, patrimonial y energética en el Mediterráneo occidental.',
          en: 'Architectural, heritage, and renewable-energy cooperation across the western Mediterranean.',
        },
        contemporaryArchitecture: {
          es: 'Arquitectura sostenible, rehabilitación patrimonial y grandes equipamientos culturales en el arco mediterráneo.',
          en: 'Sustainable architecture, heritage adaptive reuse, and cultural infrastructure across the Mediterranean.',
        },
        polygons: [POLY_SPAIN_PORTUGAL_1500],
      },
    ],
  },
];

// ═══════════════════ MOROCCAN HISTORICAL CITIES (CHRONOLOGICAL APPEARANCE + HARQ LINKS) ═══════════════════

export const MOROCCO_HISTORICAL_CITIES: HistoricalCityMarker[] = [
  {
    id: 'mc-walili',
    latinName: 'WALILI · VOLVBILIS',
    modernName: { es: 'Volubilis / Mulay Idris', en: 'Volubilis / Moulay Idriss' },
    province: 'MAGREB OCCIDENTAL',
    lat: 34.0731,
    lng: -5.5547,
    foundedYear: 788,
    romanSince: 788,
    rank: { es: 'Primera capital idrisí', en: 'First Idrisid capital' },
    summary: {
      es: 'Antigua ciudad romana de Mauretania Tingitana elegida por Idris I en 788 como sede fundacional del primer reino marroquí.',
      en: 'Ancient Roman city of Mauretania Tingitana chosen by Idris I in 788 as the founding seat of the first Moroccan kingdom.',
    },
    harqWorkId: 'volubilis',
  },
  {
    id: 'mc-fez',
    latinName: 'FAS · AL-QARAWIYYIN',
    modernName: { es: 'Fez', en: 'Fez' },
    province: 'CAPITAL IDRISÍ Y MERINÍ',
    lat: 34.0647,
    lng: -4.9736,
    foundedYear: 789,
    romanSince: 789,
    rank: { es: 'Capital intelectual y dinástica', en: 'Intellectual & dynastic capital' },
    summary: {
      es: 'Fundada por Idris I e Idris II; alberga Al-Qarawiyyin (859), Fez al-Jdid (1276) y la Medersa Bou Inania (1350).',
      en: 'Founded by Idris I and II; home to Al-Qarawiyyin (859), Fez al-Jdid (1276), and Bou Inania Madrasa (1350).',
    },
    harqWorkId: 'qarawiyyin',
  },
  {
    id: 'mc-sijilmasa',
    latinName: 'SIJILMASA',
    modernName: { es: 'Siyilmasa (Rissani · Tafilalet)', en: 'Sijilmasa (Rissani · Tafilalet)' },
    province: 'PUERTA DEL SÁHARA',
    lat: 31.2833,
    lng: -4.2667,
    foundedYear: 757,
    romanSince: 1054,
    rank: { es: 'Emporio caravanero transahariano', en: 'Trans-Saharan caravan entrepôt' },
    summary: {
      es: 'Gran ciudad oasis y ceca de oro del Tafilalet; punto de partida de los almorávides y cuna de la dinastía alauí.',
      en: 'Great Tafilalet oasis city and gold mint; launchpad of the Almoravids and cradle of the Alawi dynasty.',
    },
  },
  {
    id: 'mc-marrakech',
    latinName: 'MARRAKVSH',
    modernName: { es: 'Marrakech', en: 'Marrakech' },
    province: 'CAPITAL IMPERIAL',
    lat: 31.6242,
    lng: -7.9936,
    foundedYear: 1062,
    romanSince: 1062,
    rank: { es: 'Capital almorávide, almohade y saadí', en: 'Almoravid, Almohad & Saadian capital' },
    summary: {
      es: 'Fundada por los almorávides al pie del Alto Atlas: Qubba almorávide, Koutoubia (77 m), Ben Youssef y Tumbas Saadíes.',
      en: 'Founded by the Almoravids beneath the High Atlas: Almoravid Qubba, Koutoubia (77 m), Ben Youssef, and Saadian Tombs.',
    },
    harqWorkId: 'kutubiyya',
  },
  {
    id: 'mc-tinmel',
    latinName: 'TINMEL',
    modernName: { es: 'Tinmel (Alto Atlas)', en: 'Tinmel (High Atlas)' },
    province: 'ALTO ATLAS',
    lat: 30.9847,
    lng: -8.2286,
    foundedYear: 1124,
    romanSince: 1147,
    rank: { es: 'Santuario fundacional almohade', en: 'Almohad foundational sanctuary' },
    summary: {
      es: 'Mezquita prototipo del rigor geométrico almohade (1153), modelo de la Koutoubia y la Torre Hassan.',
      en: 'Prototype mosque of Almohad geometric rigor (1153), precursor to Koutoubia and Hassan Tower.',
    },
    harqWorkId: 'tinmel',
  },
  {
    id: 'mc-rabat',
    latinName: 'RIBAT AL-FATH',
    modernName: { es: 'Rabat', en: 'Rabat' },
    province: 'CAPITAL REAL',
    lat: 34.0241,
    lng: -6.8229,
    foundedYear: 1150,
    romanSince: 1150,
    rank: { es: 'Ciudad imperial y capital actual', en: 'Imperial city & modern capital' },
    summary: {
      es: 'Proyectada por Yaqub al-Mansur con la Torre Hassan y Bab Oudaya, necrópolis meriní de Chellah, Mausoleo Mohammed V y Gran Teatro.',
      en: 'Planned by Yaqub al-Mansur with Hassan Tower and Bab Oudaya, Marinid Chellah, Mohammed V Mausoleum, and Grand Theatre.',
    },
    harqWorkId: 'torre-hassan',
  },
  {
    id: 'mc-mazagan',
    latinName: 'MAZAGAN · EL JADIDA',
    modernName: { es: 'El Jadida (Mazagán)', en: 'El Jadida (Mazagan)' },
    province: 'COSTA ATLÁNTICA',
    lat: 33.2564,
    lng: -8.5025,
    foundedYear: 1514,
    romanSince: 1514,
    rank: { es: 'Fortaleza abaluartada atlántica', en: 'Atlantic bastioned fortress' },
    summary: {
      es: 'Célebre por su cisterna hipóstila manuelina con bóvedas de crucería reflejadas sobre una lámina de agua.',
      en: 'Celebrated for its Manueline hypostyle cistern with ribbed vaults reflected in a mirror of water.',
    },
    harqWorkId: 'cisterna-mazagan',
  },
  {
    id: 'mc-meknes',
    latinName: 'MIKNAS · BAB MANSOVR',
    modernName: { es: 'Mequinez', en: 'Meknes' },
    province: 'CAPITAL ALAUÍ',
    lat: 33.8926,
    lng: -5.5653,
    foundedYear: 1672,
    romanSince: 1672,
    rank: { es: 'Capital imperial de Moulay Ismail', en: 'Imperial capital of Moulay Ismail' },
    summary: {
      es: 'Conjunto monumental de murallas, graneros de Heri es-Souani y la monumental puerta Bab Mansour.',
      en: 'Monumental complex of ramparts, Heri es-Souani granaries, and the triumphant Bab Mansour gate.',
    },
    harqWorkId: 'bab-mansour',
  },
  {
    id: 'mc-ait',
    latinName: 'AÏT BENHADDOU',
    modernName: { es: 'Ksar de Aït Benhaddou', en: 'Ksar of Aït Benhaddou' },
    province: 'VALLE DEL OUNILA · ATLAS',
    lat: 31.0472,
    lng: -7.1319,
    foundedYear: 1650,
    romanSince: 1650,
    rank: { es: 'Ksar presahariano de tierra', en: 'Pre-Saharan earthen ksar' },
    summary: {
      es: 'Obra maestra de la arquitectura de tapial en la ruta caravanera entre el Sáhara y Marrakech.',
      en: 'Masterwork of rammed-earth architecture along the caravan route linking the Sahara and Marrakech.',
    },
    harqWorkId: 'ait-benhaddou',
  },
  {
    id: 'mc-tanger',
    latinName: 'TANJA · TÁNGER',
    modernName: { es: 'Tánger', en: 'Tangier' },
    province: 'ESTRECHO DE GIBRALTAR',
    lat: 35.786,
    lng: -5.813,
    foundedYear: 788,
    romanSince: 1684,
    rank: { es: 'Puerta del Estrecho', en: 'Gateway of the Strait' },
    summary: {
      es: 'Enclave estratégico entre el Atlántico y el Mediterráneo recuperado por Moulay Ismail en 1684 y puerto cosmopolita del siglo XX.',
      en: 'Strategic gateway between Atlantic and Mediterranean recovered by Moulay Ismail in 1684 and 20th-century international port.',
    },
  },
  {
    id: 'mc-casablanca',
    latinName: 'DAR EL BEÏDA · HASSAN II',
    modernName: { es: 'Casablanca', en: 'Casablanca' },
    province: 'METRÓPOLI ATLÁNTICA',
    lat: 33.6085,
    lng: -7.6327,
    foundedYear: 1912,
    romanSince: 1912,
    rank: { es: 'Laboratorio moderno y contemporáneo', en: 'Modern & contemporary hub' },
    summary: {
      es: 'Escenario de Nid d’Abeille (1952) y de la Mezquita Hassan II (1986–1993), cuyo alminar de 210 m se alza sobre el océano.',
      en: 'Home to Nid d’Abeille (1952) and the Hassan II Mosque (1986–1993), whose 210 m minaret rises over the Atlantic.',
    },
    harqWorkId: 'hassan-ii',
  },
];

// ═══════════════════ UNIFIED MULTI-WORLD GEOJSON BUILDERS & REGISTRY ═══════════════════

export const HISTORICAL_WORLDS: Record<HistoricalWorldId, HistoricalWorldMeta> = {
  roma: {
    id: 'roma',
    code: 'MVNDVS I',
    epigraphTitle: 'IMPERIVM ROMANVM',
    title: { es: 'Imperio Romano', en: 'Roman Empire', fr: 'Empire Romain', pt: 'Império Romano', de: 'Römisches Reich', ar: 'الإمبراطورية الرومانية', zh: '罗马帝国' },
    subtitle: { es: 'República, Principado y Dominado · 509 a.C.–476 d.C.', en: 'Republic, Principate & Dominate · 509 BC–476 AD' },
    spanLabel: '509 a.C.–476 d.C.',
    accent: '#A62B3E',
    accentHover: '#BE3348',
    accentSoft: 'rgba(166,43,62,0.28)',
    accentBorder: '#F29DA8',
    accentText: '#F48A97',
    primaryLegend: { es: 'IMPERIVM (Occidente)', en: 'IMPERIVM (West)' },
    secondaryLegend: { es: 'Oriente (Bizancio)', en: 'East (Byzantium)' },
    peakAreaScale: 5.0,
    defaultExploreIndex: 5,
    epochs: ROMAN_HISTORICAL_EPOCHS,
    majorCityIds: [
      'c-roma', 'c-carthago', 'c-volubilis', 'c-timgad', 'c-leptis',
      'c-emerita', 'c-londinium', 'c-lutetia', 'c-constantinopolis', 'c-alexandria', 'c-antiochia', 'c-athenae',
    ],
  },
  marruecos: {
    id: 'marruecos',
    code: 'MVNDVS II',
    epigraphTitle: 'AL-MAGHRIB · MARRUECOS',
    title: { es: 'Marruecos · Dinastías', en: 'Morocco · Dynasties', fr: 'Maroc · Dynasties', pt: 'Marrocos · Dinastias', de: 'Marokko · Dynastien', ar: 'المغرب · الدول المتعاقبة', zh: '摩洛哥 · 历代王朝' },
    subtitle: { es: 'De los Idrisíes a la arquitectura actual · 788–2026', en: 'From the Idrisids to contemporary architecture · 788–2026' },
    spanLabel: '788 – 2026',
    accent: '#1C6B53',
    accentHover: '#238265',
    accentSoft: 'rgba(28,107,83,0.32)',
    accentBorder: '#7ADBB8',
    accentText: '#7ADBB8',
    primaryLegend: { es: 'Núcleo Dinástico', en: 'Dynastic Core' },
    secondaryLegend: { es: 'Al-Ándalus / Eje Sahariano', en: 'Al-Andalus / Saharan Axis' },
    peakAreaScale: 2.0,
    defaultExploreIndex: 2, // Almohad peak
    epochs: MOROCCO_HISTORICAL_EPOCHS,
    majorCityIds: ['mc-walili', 'mc-fez', 'mc-marrakech', 'mc-rabat', 'mc-meknes', 'mc-tanger', 'mc-casablanca'],
  },
  ...EXTRA_HISTORICAL_WORLDS,
  otomano: OTTOMAN_HISTORICAL_WORLD,
  espana: SPAIN_HISTORICAL_WORLD,
  'reino-unido': BRITAIN_HISTORICAL_WORLD,
  francia: FRANCE_HISTORICAL_WORLD,
};

export function buildWorldTerritoriesGeoJSON(
  worldId: HistoricalWorldId,
  epoch: HistoricalEpoch,
): FeatureCollection<Polygon> {
  if (worldId === 'roma') return buildRomanTerritoriesGeoJSON(epoch);
  const meta = HISTORICAL_WORLDS[worldId];
  const features: Feature<Polygon>[] = [];
  for (const ring of epoch.romanPolygons) {
    features.push({
      type: 'Feature',
      properties: {
        kind: 'primary',
        fill: meta.accent,
        line: worldId === 'marruecos' ? '#D8B268' : meta.accentBorder,
        extrudeHeight: 28000,
      },
      geometry: { type: 'Polygon', coordinates: [ring] },
    });
  }
  if (epoch.easternRomanPolygons) {
    for (const ring of epoch.easternRomanPolygons) {
      features.push({
        type: 'Feature',
        properties: {
          kind: 'extension',
          fill: meta.accentHover,
          line: '#E8CC6E',
          extrudeHeight: 18000,
        },
        geometry: { type: 'Polygon', coordinates: [ring] },
      });
    }
  }
  return { type: 'FeatureCollection', features };
}

export function buildWorldRoutesGeoJSON(
  worldId: HistoricalWorldId,
  year: number,
): FeatureCollection<LineString> {
  if (worldId === 'roma') return buildHistoricalRoutesGeoJSON(year);
  if (worldId === 'espana') return buildSpainRoutesGeoJSON(year);
  if (worldId === 'reino-unido') return buildBritainRoutesGeoJSON(year);
  if (worldId === 'francia') return buildFranceRoutesGeoJSON(year);
  if (worldId !== 'marruecos') return { type: 'FeatureCollection', features: [] };
  const routes: { id: string; kind: 'via' | 'limes' | 'silk'; minYear: number; coords: [number, number][] }[] = [
    {
      id: 'ma-route-imperial',
      kind: 'via',
      minYear: 788,
      coords: [[-5.81, 35.78], [-5.0, 34.06], [-5.55, 33.89], [-6.82, 34.02], [-7.98, 31.63]],
    },
    {
      id: 'ma-route-transsahara',
      kind: 'silk',
      minYear: 1054,
      coords: [[-7.98, 31.63], [-4.27, 31.28], [-5.0, 23.5], [-3.0, 16.77]],
    },
    {
      id: 'ma-route-touat-tindouf',
      kind: 'silk',
      minYear: 1550,
      coords: [[-5.0, 34.06], [-2.22, 31.61], [-0.2, 27.87], [-8.14, 27.67], [-13.2, 27.15]],
    },
    {
      id: 'ma-route-chinguetti-senegal',
      kind: 'silk',
      minYear: 1578,
      coords: [[-7.98, 31.63], [-9.59, 30.42], [-13.2, 27.15], [-12.36, 20.46], [-16.5, 16.0]],
    },
    {
      id: 'ma-route-andalus',
      kind: 'limes',
      minYear: 1086,
      coords: [[-6.82, 34.02], [-5.6, 35.9], [-5.99, 37.39], [-4.78, 37.88]],
    },
    {
      id: 'ma-route-atlantic',
      kind: 'via',
      minYear: 1514,
      coords: [[-5.81, 35.78], [-6.82, 34.02], [-7.63, 33.61], [-8.5, 33.25], [-9.76, 31.51], [-9.6, 30.42]],
    },
  ];
  return {
    type: 'FeatureCollection',
    features: routes
      .filter((r) => r.minYear <= year)
      .map((r) => ({
        type: 'Feature',
        properties: { id: r.id, kind: r.kind },
        geometry: { type: 'LineString', coordinates: r.coords },
      })),
  };
}

export function getWorldCitiesForYear(
  worldId: HistoricalWorldId,
  year: number,
): HistoricalCityMarker[] {
  const active = (c: HistoricalCityMarker) => c.foundedYear <= year && (c.untilYear == null || year <= c.untilYear);
  if (worldId === 'roma') return getActiveCitiesForYear(year);
  if (worldId === 'marruecos') return MOROCCO_HISTORICAL_CITIES.filter(active);
  if (worldId === 'espana') return SPAIN_HISTORICAL_CITIES.filter(active);
  if (worldId === 'reino-unido') return BRITAIN_HISTORICAL_CITIES.filter(active);
  if (worldId === 'francia') return FRANCE_HISTORICAL_CITIES.filter(active);
  if (worldId === 'otomano') return OTTOMAN_HISTORICAL_CITIES.filter(active);
  const extra = EXTRA_WORLD_CITIES[worldId as ExtraWorldId] ?? [];
  return extra.filter(active);
}

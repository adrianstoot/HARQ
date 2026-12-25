import type { FeatureCollection, LineString } from 'geojson';
import type { HistoricalCityMarker, HistoricalEpoch } from './historicalWorld';
import type { HistoricalWorldMeta } from './moroccoWorld';

// ═══════════════════ CALIBRATED IBERIAN, EUROPEAN, AMERICAN, PACIFIC & AFRICAN POLYGONS ([lng, lat]) ═══════════════════

const POLY_HISPANIA_ROMANA: [number, number][] = [
  [-9.3, 43.0], [-7.0, 43.6], [-1.8, 43.4], [3.3, 42.4], [1.2, 40.9], [-0.4, 38.4],
  [-2.0, 36.7], [-5.6, 36.0], [-9.0, 37.0], [-9.5, 38.8], [-8.9, 41.8], [-9.3, 43.0],
];

const POLY_VISIGOTH_TOLEDO: [number, number][] = [
  [-9.2, 43.1], [-1.8, 43.4], [3.4, 43.3], [3.2, 42.3], [1.2, 40.8], [-0.3, 38.4],
  [-1.9, 37.2], [-5.2, 36.8], [-7.4, 37.2], [-9.2, 38.7], [-8.8, 41.8], [-9.2, 43.1],
];

const POLY_BYZANTINE_SPANIA: [number, number][] = [
  [-5.6, 36.0], [-5.0, 36.8], [-1.8, 37.7], [-0.7, 37.9], [-1.6, 36.7], [-5.6, 36.0],
];

const POLY_NORTH_CHRISTIAN_910: [number, number][] = [
  [-9.3, 43.0], [-7.0, 43.6], [-1.8, 43.4], [3.2, 42.4], [2.2, 41.4], [-0.8, 42.3],
  [-3.8, 41.7], [-6.8, 41.5], [-8.9, 41.4], [-9.3, 43.0],
];

const POLY_AL_ANDALUS_CALIPHATE: [number, number][] = [
  [-8.9, 40.6], [-5.2, 41.1], [-1.2, 41.8], [1.4, 41.1], [0.2, 38.8], [-2.0, 36.7],
  [-5.6, 36.0], [-9.0, 37.0], [-9.4, 38.8], [-8.9, 40.6],
];

const POLY_CHRISTIAN_1150: [number, number][] = [
  [-9.3, 43.0], [-1.8, 43.4], [3.3, 42.4], [1.2, 40.8], [-0.8, 40.3], [-4.1, 39.8],
  [-6.8, 40.2], [-7.3, 41.9], [-9.3, 43.0],
];

const POLY_ALMOHAD_1195: [number, number][] = [
  [-8.9, 37.0], [-7.0, 38.9], [-4.0, 39.3], [-0.2, 39.7], [-0.6, 37.6], [-5.6, 36.0],
  [-8.9, 37.0],
];

const POLY_CASTILE_ARAGON_1350: [number, number][] = [
  [-9.2, 43.1], [-1.8, 43.4], [3.3, 42.4], [1.2, 40.8], [-0.4, 38.4], [-1.6, 37.5],
  [-2.3, 37.8], [-4.5, 37.6], [-5.7, 36.1], [-7.4, 37.2], [-7.1, 39.8], [-6.9, 41.9],
  [-8.9, 41.9], [-9.2, 43.1],
];

const POLY_ARAGON_MEDITERRANEAN: [number, number][] = [
  [8.4, 41.2], [9.8, 41.2], [15.8, 41.5], [16.5, 38.0], [12.4, 37.5], [8.3, 38.9], [8.4, 41.2],
];

const POLY_NASRID_GRANADA: [number, number][] = [
  [-5.3, 36.2], [-4.5, 37.4], [-2.2, 37.7], [-1.7, 36.8], [-4.4, 36.4], [-5.3, 36.2],
];

const POLY_PORTUGAL_KINGDOM: [number, number][] = [
  [-8.9, 41.9], [-6.8, 41.9], [-7.1, 39.8], [-7.4, 37.2], [-9.0, 37.0], [-9.5, 38.8],
  [-8.9, 41.9],
];

const POLY_SPAIN_PENINSULA: [number, number][] = [
  [-9.2, 43.1], [-1.8, 43.4], [3.3, 42.4], [1.2, 40.8], [-0.4, 38.4], [-2.0, 36.7],
  [-5.6, 36.0], [-7.4, 37.2], [-7.1, 39.8], [-6.9, 41.9], [-8.9, 41.9], [-9.2, 43.1],
];

const POLY_IBERIAN_UNION_1580: [number, number][] = [
  [-9.3, 43.1], [-1.8, 43.4], [3.3, 42.4], [1.2, 40.8], [-0.4, 38.4], [-2.0, 36.7],
  [-5.6, 36.0], [-9.0, 37.0], [-9.5, 38.8], [-8.9, 41.9], [-9.3, 43.1],
];

const POLY_HABSBURG_FLANDERS: [number, number][] = [
  [2.5, 51.4], [6.2, 51.6], [6.5, 49.4], [3.0, 50.1], [2.5, 51.4],
];

const POLY_HABSBURG_MILAN: [number, number][] = [
  [8.2, 46.1], [10.6, 45.8], [10.1, 44.7], [8.3, 44.8], [8.2, 46.1],
];

const POLY_SPAIN_BALEARICS: [number, number][] = [
  [1.2, 38.8], [4.4, 40.1], [4.4, 39.4], [1.2, 38.6], [1.2, 38.8],
];

const POLY_SPAIN_CANARIES: [number, number][] = [
  [-18.2, 28.9], [-13.4, 29.3], [-13.6, 27.6], [-18.0, 27.6], [-18.2, 28.9],
];

// ─── Overseas Viceroyalties, Colonies & Protectorates (exact historical geometry) ───

const POLY_ANTILLES_1512: [number, number][] = [
  [-84.9, 22.8], [-74.0, 21.5], [-65.5, 18.5], [-66.5, 17.7], [-78.2, 18.0], [-84.9, 21.8], [-84.9, 22.8],
];

const POLY_NUEVA_ESPANA_1580: [number, number][] = [
  [-115.0, 32.5], [-104.0, 35.5], [-96.5, 29.0], [-87.0, 21.6], [-83.0, 10.0],
  [-78.0, 8.2], [-80.5, 7.5], [-92.5, 14.5], [-105.5, 20.5], [-110.5, 24.0], [-115.0, 32.5],
];

const POLY_NUEVA_ESPANA_1776: [number, number][] = [
  [-124.2, 42.0], [-114.0, 42.0], [-104.0, 48.5], [-91.0, 47.0], [-89.0, 30.0],
  [-81.0, 30.5], [-80.0, 25.0], [-87.0, 21.6], [-83.0, 10.0], [-78.0, 8.2],
  [-80.5, 7.5], [-92.5, 14.5], [-105.5, 20.5], [-117.2, 32.5], [-124.2, 42.0],
];

const POLY_VIRREINATO_PERU_1580: [number, number][] = [
  [-78.5, 9.8], [-64.0, 10.6], [-62.0, 6.0], [-71.0, -4.0], [-65.0, -14.0],
  [-58.0, -25.0], [-57.5, -34.8], [-64.0, -37.0], [-71.5, -41.5], [-73.5, -37.0],
  [-70.5, -18.5], [-81.3, -4.5], [-79.8, 2.0], [-78.5, 9.8],
];

const POLY_SUDAMERICA_1776: [number, number][] = [
  [-78.5, 10.2], [-61.5, 10.6], [-60.5, 5.2], [-67.0, 1.5], [-70.5, -4.5],
  [-65.0, -11.5], [-57.5, -19.5], [-53.5, -34.5], [-64.5, -41.5], [-68.5, -52.5],
  [-73.8, -51.5], [-73.5, -37.0], [-70.5, -18.5], [-81.3, -4.5], [-79.8, 2.0], [-78.5, 10.2],
];

const POLY_BRASIL_UNION_IBERICA: [number, number][] = [
  [-60.5, 2.0], [-49.0, 0.5], [-34.8, -6.0], [-38.5, -15.0], [-48.0, -26.5],
  [-53.5, -33.0], [-57.5, -19.5], [-65.0, -11.5], [-60.5, 2.0],
];

const POLY_FILIPINAS_ORIENTE: [number, number][] = [
  [119.5, 18.8], [123.0, 18.6], [126.8, 7.5], [121.8, 5.5], [118.2, 9.5], [119.5, 18.8],
];

const POLY_CUBA_PR_1890: [number, number][] = [
  [-84.9, 22.8], [-74.1, 20.5], [-74.5, 19.8], [-84.9, 21.8], [-84.9, 22.8],
];

const POLY_PUERTO_RICO: [number, number][] = [
  [-67.3, 18.5], [-65.5, 18.5], [-65.6, 17.9], [-67.2, 17.9], [-67.3, 18.5],
];

// Exact Spanish Africa 1912–1975 (from user's reference map 3!)
const POLY_PROTECTORADO_NORTE_MARRUECOS: [number, number][] = [
  [-6.15, 35.78], [-5.3, 35.9], [-2.9, 35.28], [-2.22, 35.08], [-2.6, 34.82],
  [-4.4, 34.82], [-5.8, 34.95], [-6.25, 35.15], [-6.15, 35.78],
];

const POLY_CABO_JUBY_TARFAYA: [number, number][] = [
  [-13.15, 27.67], [-11.5, 28.05], [-8.67, 27.95], [-8.67, 27.67], [-13.15, 27.67],
];

const POLY_SIDI_IFNI: [number, number][] = [
  [-10.3, 29.55], [-9.92, 29.55], [-9.92, 29.18], [-10.3, 29.18], [-10.3, 29.55],
];

const POLY_SAHARA_ESPANOL: [number, number][] = [
  [-13.15, 27.67], [-8.67, 27.67], [-8.67, 25.95], [-12.0, 25.95], [-12.0, 23.0],
  [-13.1, 21.33], [-17.05, 20.8], [-16.0, 23.7], [-14.4, 26.1], [-13.15, 27.67],
];

const POLY_GUINEA_ESPANOLA: [number, number][] = [
  [8.4, 3.8], [11.35, 2.2], [11.35, 1.0], [9.3, 1.0], [8.4, 3.8],
];

// Contemporary rival/neighboring powers
const POLY_FRANCE_NEIGHBOR: [number, number][] = [
  [-4.6, 48.5], [2.5, 51.0], [8.1, 49.0], [7.5, 43.8], [3.1, 42.5], [-1.7, 43.4],
  [-1.3, 46.2], [-4.6, 48.5],
];

const POLY_MAGHREB_NEIGHBOR: [number, number][] = [
  [-10.2, 29.8], [-9.6, 32.4], [-6.8, 34.1], [-5.8, 35.9], [-1.8, 35.2], [3.2, 36.8],
  [2.4, 32.8], [-4.8, 30.2], [-10.2, 29.8],
];

const POLY_FRENCH_PROTECTORATE_MOROCCO: [number, number][] = [
  [-11.4, 28.08], [-9.8, 30.3], [-9.8, 32.4], [-6.9, 34.05], [-6.25, 35.0],
  [-2.2, 34.82], [-1.6, 32.1], [-4.2, 30.4], [-8.6, 28.0], [-11.4, 28.08],
];

const POLY_OTTOMAN_MED: [number, number][] = [
  [10.2, 37.2], [15.5, 32.5], [29.0, 36.5], [29.5, 41.4], [19.2, 42.5], [14.0, 36.8],
  [10.2, 37.2],
];

const POLY_BRITAIN_NEIGHBOR: [number, number][] = [
  [-5.8, 50.0], [-4.8, 58.6], [1.8, 52.8], [1.4, 51.0], [-5.8, 50.0],
];

const POLY_USA_1898: [number, number][] = [
  [-124.5, 48.5], [-95.0, 49.0], [-67.0, 45.0], [-80.5, 25.2], [-97.5, 26.0],
  [-117.2, 32.6], [-124.5, 48.5],
];

// ═══════════════════ 11 HISTORICALLY RIGOROUS SPANISH TERRITORIAL EPOCHS (218 BC – 2026) ═══════════════════

export const SPAIN_HISTORICAL_EPOCHS: HistoricalEpoch[] = [
  {
    id: 'es-hispania-romana',
    year: 14,
    yearLabel: { es: '218 a.C. – 409 d.C.', en: '218 BC – 409 AD' },
    romanNumeral: 'I · HISPANIA',
    phaseTitle: { es: 'Hispania Romana · Tarraconensis, Baetica y Lusitania', en: 'Roman Hispania · Tarraconensis, Baetica & Lusitania' },
    rulersLabel: { es: 'Augusto · Trajano y Adriano (Itálica)', en: 'Augustus · Trajan & Hadrian (Italica)' },
    headline: {
      es: 'Integración peninsular en Roma (218–19 a.C.): Via Augusta, fundación de Valentia (138 a.C.), Emerita Augusta y Acueducto de Segovia.',
      en: 'Peninsular integration into Rome (218–19 BC): Via Augusta, Valentia (138 BC), Emerita Augusta, and Aqueduct of Segovia.',
    },
    summary: {
      es: 'Tras dos siglos de conquista (Empúries 218 a.C. – guerras cántabras 19 a.C.), Augusto organiza la península en Tarraconensis, Baetica y Lusitania. Nacen ciudades monumentales, calzadas, teatros y grandes obras hidráulicas.',
      en: 'After two centuries of conquest (218–19 BC), Augustus organized Iberia into Tarraconensis, Baetica, and Lusitania, raising paved highways, theatres, and monumental aqueducts.',
    },
    documentaryCaption: {
      es: '218 a.C.–409 d.C. · Hispania se romaniza por completo: nacen Valentia, Tarraco, Emerita Augusta y el Acueducto de Segovia.',
      en: '218 BC–409 AD · Hispania becomes Romanized: Valentia, Tarraco, Emerita Augusta, and Segovia emerge.',
    },
    areaSqKm: '0,58 M km²',
    areaSqKmNumeric: 0.58,
    camera: { lat: 40.0, lng: -3.8, zoom: 5.0, pitch: 34, bearing: -6 },
    romanPolygons: [POLY_HISPANIA_ROMANA, POLY_SPAIN_BALEARICS],
    campaigns: [
      { id: 'es-c-empuries', name: { es: 'Desembarco en Empúries y avance por Levante hasta Valentia', en: 'Landing at Empúries & eastern advance to Valentia' }, yearTag: '218–138 a.C.', kind: 'roman', coords: [[3.12, 42.13], [1.25, 41.12], [-0.37, 39.47], [-0.98, 37.6]] },
      { id: 'es-c-cantabria', name: { es: 'Guerras Cántabras y paz de Augusto', en: 'Cantabrian Wars & Augustan peace' }, yearTag: '29–19 a.C.', kind: 'roman', coords: [[-4.78, 37.88], [-6.34, 38.92], [-5.57, 42.6], [-3.8, 43.46]] },
    ],
    provinces: [
      { name: 'TARRACONENSIS', lat: 41.4, lng: -1.8 },
      { name: 'BAETICA', lat: 37.6, lng: -4.8 },
      { name: 'LVSITANIA', lat: 39.1, lng: -7.5 },
    ],
    contemporaries: [
      {
        id: 'es-pow-gallia',
        name: { es: 'Galia Romana', en: 'Roman Gaul' },
        latinLabel: 'GALLIA',
        region: { es: 'Norte de los Pirineos', en: 'North of the Pyrenees' },
        capital: { es: 'Lugdunum (Lyon)', en: 'Lugdunum (Lyon)' },
        summary: { es: 'Administración imperial romana.', en: 'Roman Imperial administration.' },
        relationToRome: { es: 'Conexión terrestre directa con Italia mediante Via Domitia y Via Augusta.', en: 'Direct overland corridor to Italy via Via Domitia and Via Augusta.' },
        contemporaryArchitecture: { es: 'Anfiteatros, Maison Carrée y Pont du Gard.', en: 'Amphitheatres, Maison Carrée, and Pont du Gard.' },
        color: '#5B6770',
        borderColor: '#A9B6C2',
        labelLat: 46.5,
        labelLng: 2.2,
        polygons: [POLY_FRANCE_NEIGHBOR],
      },
      {
        id: 'es-pow-mauretania',
        name: { es: 'Mauretania Tingitana', en: 'Mauretania Tingitana' },
        latinLabel: 'MAVRETANIA',
        region: { es: 'Norte de África (Estrecho)', en: 'North Africa (Strait)' },
        capital: { es: 'Tingi / Volubilis', en: 'Tingi / Volubilis' },
        summary: { es: 'Reino de Juba II y provincia romana desde el 40 d.C.', en: 'Kingdom of Juba II and Roman province from 40 AD.' },
        relationToRome: { es: 'Comercio marítimo constante de aceite y garum con la Bética.', en: 'Constant maritime trade with Baetica across the Strait.' },
        contemporaryArchitecture: { es: 'Foros, arcos triunfales y domus de mosaicos en Volubilis y Sala Colonia.', en: 'Forums, arches, and mosaic domus in Volubilis and Sala Colonia.' },
        color: '#8D6B43',
        borderColor: '#D6B68B',
        labelLat: 33.4,
        labelLng: -5.5,
        polygons: [POLY_MAGHREB_NEIGHBOR],
      },
    ],
  },
  {
    id: 'es-visigodo',
    year: 624,
    yearLabel: { es: '507 – 711 d.C.', en: '507 – 711 AD' },
    romanNumeral: 'II · TOLETVM',
    phaseTitle: { es: 'Reino Visigodo de Toledo', en: 'Visigothic Kingdom of Toledo' },
    rulersLabel: { es: 'Leovigildo · Recaredo · Suintila', en: 'Leovigild · Reccared · Suintila' },
    headline: {
      es: 'Primera unidad política peninsular independiente con capital en Toledo (554), Liber Iudiciorum y arquitectura pétrea de arco de herradura.',
      en: 'First independent peninsular polity centered in Toledo (554), unified law, and stone horseshoe-arch architecture.',
    },
    summary: {
      es: 'Tras Vouillé (507), Toledo se consolida como corte visigoda. Leovigildo absorbe el Reino Suevo (585) y Suintila expulsa a los bizantinos de Spania (624).',
      en: 'After Vouillé (507), Toledo becomes the royal capital; Leovigild absorbs the Suebi (585) and Suintila expels Byzantium from Spania (624).',
    },
    documentaryCaption: {
      es: '507–711 · Toledo articula el Reino Visigodo: unificación peninsular y sillares con arco de herradura.',
      en: '507–711 · Toledo anchors the Visigothic Kingdom: peninsular unity and early stone horseshoe arches.',
    },
    areaSqKm: '0,56 M km²',
    areaSqKmNumeric: 0.56,
    camera: { lat: 40.0, lng: -3.6, zoom: 5.0, pitch: 34, bearing: -4 },
    romanPolygons: [POLY_VISIGOTH_TOLEDO],
    campaigns: [
      { id: 'es-c-toledo', name: { es: 'Capital en Toledo y anexión del Reino Suevo', en: 'Capital in Toledo & Suebi integration' }, yearTag: '554–585', kind: 'roman', coords: [[1.44, 43.6], [-4.02, 39.86], [-8.42, 41.55]] },
      { id: 'es-c-spania', name: { es: 'Expulsión bizantina de Spania por Suintila', en: 'Suintila’s campaign against Byzantine Spania' }, yearTag: '621–624', kind: 'roman', coords: [[-4.02, 39.86], [-0.98, 37.6], [-4.42, 36.72]] },
    ],
    provinces: [
      { name: 'REGNVM TOLETANVM', lat: 40.2, lng: -4.2 },
      { name: 'GALLAECIA', lat: 42.6, lng: -7.8 },
    ],
    contemporaries: [
      {
        id: 'es-pow-spania',
        name: { es: 'Provincia Bizantina de Spania', en: 'Byzantine Province of Spania' },
        latinLabel: 'SPANIA BYZANTINA',
        region: { es: 'Sureste peninsular', en: 'Southeastern Iberia' },
        capital: { es: 'Carthago Spartaria', en: 'Carthago Spartaria' },
        summary: { es: 'Justiniano I · Heraclio (552–624).', en: 'Justinian I · Heraclius (552–624).' },
        relationToRome: { es: 'Enclave imperial bizantino hasta 624.', en: 'Byzantine enclave until 624.' },
        contemporaryArchitecture: { es: 'Basílicas y fortificaciones portuarias.', en: 'Port fortifications and basilicas.' },
        color: '#9A7B2C',
        borderColor: '#E8CC6E',
        labelLat: 36.7,
        labelLng: -2.8,
        polygons: [POLY_BYZANTINE_SPANIA],
      },
    ],
  },
  {
    id: 'es-asturias-cordoba',
    year: 929,
    yearLabel: { es: '711 – 1031 d.C.', en: '711 – 1031 AD' },
    romanNumeral: 'III · VIII–XI',
    phaseTitle: { es: 'Núcleos Cristianos del Norte y Califato de Córdoba', en: 'Northern Christian Realms & Caliphate of Córdoba' },
    rulersLabel: { es: 'Pelayo · Alfonso III / Abd al-Rahmán III', en: 'Pelagius · Alfonso III / Abd al-Rahman III' },
    headline: {
      es: 'Asturias-León, Pamplona y los Condados Catalanes alcanzan el Duero frente al apogeo del Califato Omeya de Córdoba.',
      en: 'Asturias-León, Pamplona, and Catalan Counties advance to the Duero facing the Umayyad Caliphate of Córdoba.',
    },
    summary: {
      es: 'Covadonga (722), repoblación del Duero (910) y arquitectura prerrománica asturiana conviven en la península con el esplendor califal de Córdoba y su Gran Mezquita.',
      en: 'Covadonga (722), Duero repopulation (910), and Asturian Pre-Romanesque churches coexist with the Umayyad Caliphate of Córdoba.',
    },
    documentaryCaption: {
      es: '711–1031 · Mientras Córdoba brilla como capital califal, Asturias, León, Navarra y Cataluña consolidan el Duero.',
      en: '711–1031 · While Córdoba flourishes as caliphal capital, northern Christian realms consolidate the Duero.',
    },
    areaSqKm: '0,19 M km²',
    areaSqKmNumeric: 0.19,
    camera: { lat: 40.5, lng: -4.2, zoom: 5.0, pitch: 34, bearing: -5 },
    romanPolygons: [POLY_NORTH_CHRISTIAN_910],
    campaigns: [
      { id: 'es-c-duero', name: { es: 'Repoblación del Duero y capitalidad en León', en: 'Duero repopulation & capital move to León' }, yearTag: '722–910', kind: 'roman', coords: [[-5.05, 43.31], [-5.85, 43.36], [-5.57, 42.6], [-5.74, 41.5]] },
      { id: 'es-c-almanzor', name: { es: 'Aceifas califales desde Córdoba', en: 'Caliphal raids from Córdoba' }, yearTag: '977–1002', kind: 'migration', coords: [[-4.78, 37.88], [-3.7, 40.4], [-5.57, 42.6], [-8.54, 42.88]] },
    ],
    provinces: [
      { name: 'REINO DE LEÓN', lat: 42.5, lng: -6.2 },
      { name: 'CONDADOS CATALANES', lat: 42.0, lng: 1.9 },
    ],
    contemporaries: [
      {
        id: 'es-pow-cordoba',
        name: { es: 'Califato Omeya de Córdoba', en: 'Umayyad Caliphate of Córdoba' },
        latinLabel: 'AL-ANDALVS',
        region: { es: 'Centro y Sur de Iberia', en: 'Central & Southern Iberia' },
        capital: { es: 'Córdoba / Madinat al-Zahra', en: 'Córdoba / Madinat al-Zahra' },
        summary: { es: 'Abd al-Rahmán III (929–961) · Al-Hakam II.', en: 'Abd al-Rahman III (929–961) · Al-Hakam II.' },
        relationToRome: { es: 'Potencia hegemónica peninsular y puente científico-constructivo.', en: 'Hegemonic peninsular power and scientific hub.' },
        contemporaryArchitecture: { es: 'Mezquita de Córdoba, cúpulas de arcos cruzados y Madinat al-Zahra.', en: 'Great Mosque of Córdoba and Madinat al-Zahra.' },
        color: '#2B6E5C',
        borderColor: '#8CE0C4',
        labelLat: 38.4,
        labelLng: -4.5,
        polygons: [POLY_AL_ANDALUS_CALIPHATE],
      },
    ],
  },
  {
    id: 'es-taifas-tajo',
    year: 1150,
    yearLabel: { es: '1031 – 1212 d.C.', en: '1031 – 1212 AD' },
    romanNumeral: 'IV · XI–XIII',
    phaseTitle: { es: 'Reinos de Taifas, Avance al Tajo y Las Navas de Tolosa', en: 'Taifas, Tagus Frontier & Las Navas de Tolosa' },
    rulersLabel: { es: 'Alfonso VI · Alfonso I · Alfonso VIII', en: 'Alfonso VI · Alfonso I · Alfonso VIII' },
    headline: {
      es: 'Toma de Toledo (1085) y Zaragoza (1118), unión Aragón-Cataluña (1137) y victoria decisiva de Las Navas de Tolosa (1212).',
      en: 'Capture of Toledo (1085) and Zaragoza (1118), Aragon-Catalonia union (1137), and Las Navas de Tolosa (1212).',
    },
    summary: {
      es: 'La frontera avanza hasta el Tajo y el valle del Ebro; el románico culmina en Santiago de Compostela mientras Almorávides y Almohades contienen el sur hasta 1212.',
      en: 'The frontier reaches the Tagus and Ebro; Pilgrimage Romanesque peaks at Santiago de Compostela until the decisive 1212 battle.',
    },
    documentaryCaption: {
      es: '1031–1212 · Toma de Toledo (1085) y Zaragoza (1118) hasta la coalición de Las Navas de Tolosa (1212).',
      en: '1031–1212 · Toledo (1085) and Zaragoza (1118) through Las Navas de Tolosa (1212).',
    },
    areaSqKm: '0,31 M km²',
    areaSqKmNumeric: 0.31,
    camera: { lat: 40.3, lng: -3.5, zoom: 5.0, pitch: 34, bearing: -5 },
    romanPolygons: [POLY_CHRISTIAN_1150],
    campaigns: [
      { id: 'es-c-toledo-1085', name: { es: 'Conquista de Toledo por Alfonso VI', en: 'Capture of Toledo by Alfonso VI' }, yearTag: '1085', kind: 'roman', coords: [[-5.57, 42.6], [-4.02, 39.86]] },
      { id: 'es-c-zaragoza', name: { es: 'Conquista de Zaragoza y valle del Ebro', en: 'Capture of Zaragoza & Ebro Valley' }, yearTag: '1118', kind: 'roman', coords: [[-0.41, 42.14], [-0.88, 41.65]] },
      { id: 'es-c-navas', name: { es: 'Batalla de Las Navas de Tolosa', en: 'Battle of Las Navas de Tolosa' }, yearTag: '1212', kind: 'roman', coords: [[-4.02, 39.86], [-3.58, 38.28]] },
    ],
    provinces: [
      { name: 'CASTILLA Y LEÓN', lat: 41.6, lng: -4.8 },
      { name: 'CORONA DE ARAGÓN', lat: 41.5, lng: 0.4 },
    ],
    contemporaries: [
      {
        id: 'es-pow-almohads-es',
        name: { es: 'Imperio Almohade en Al-Ándalus', en: 'Almohad Empire in Al-Andalus' },
        latinLabel: 'AL-MVWAHHIDVN',
        region: { es: 'Sur peninsular y Magreb', en: 'Southern Iberia & Maghreb' },
        capital: { es: 'Sevilla / Marrakech', en: 'Seville / Marrakech' },
        summary: { es: 'Abu Yaqub Yusuf · Yaqub al-Mansur.', en: 'Abu Yaqub Yusuf · Yaqub al-Mansur.' },
        relationToRome: { es: 'Victoria almohade en Alarcos (1195) antes de Las Navas (1212).', en: 'Almohad victory at Alarcos (1195) prior to 1212.' },
        contemporaryArchitecture: { es: 'Giralda de Sevilla, Torre del Oro y Torre Hassan en Rabat.', en: 'Giralda of Seville, Torre del Oro, and Hassan Tower.' },
        color: '#1C6B53',
        borderColor: '#7ADBB8',
        labelLat: 37.6,
        labelLng: -4.8,
        polygons: [POLY_ALMOHAD_1195],
      },
      {
        id: 'es-pow-portugal-1143',
        name: { es: 'Reino de Portugal', en: 'Kingdom of Portugal' },
        latinLabel: 'PORTVGALLIA',
        region: { es: 'Fachada atlántica', en: 'Western Iberia' },
        capital: { es: 'Coímbra / Lisboa', en: 'Coimbra / Lisbon' },
        summary: { es: 'Alfonso I Henriques · Tratado de Zamora (1143).', en: 'Afonso I Henriques · Treaty of Zamora (1143).' },
        relationToRome: { es: 'Independencia y expansión atlántica hacia Lisboa (1147).', en: 'Independence and capture of Lisbon (1147).' },
        contemporaryArchitecture: { es: 'Sé Velha de Coímbra y Monasterio de Alcobaça.', en: 'Coimbra Old Cathedral and Alcobaça.' },
        color: '#3B6E8C',
        borderColor: '#91C8E8',
        labelLat: 39.8,
        labelLng: -8.2,
        polygons: [POLY_PORTUGAL_KINGDOM],
      },
    ],
  },
  {
    id: 'es-reconquista-mediterraneo',
    year: 1350,
    yearLabel: { es: '1212 – 1492 d.C.', en: '1212 – 1492 AD' },
    romanNumeral: 'V · XIII–XV',
    phaseTitle: { es: 'Gran Reconquista y Expansión Mediterránea', en: 'Great Reconquista & Mediterranean Expansion' },
    rulersLabel: { es: 'Fernando III · Jaime I de Aragón · Alfonso X', en: 'Ferdinand III · James I of Aragon · Alfonso X' },
    headline: {
      es: 'Caída de Córdoba (1236), Valencia (1238) y Sevilla (1248); Aragón domina Baleares, Sicilia, Cerdeña y Nápoles.',
      en: 'Córdoba (1236), Valencia (1238), and Seville (1248) fall; Aragon spans Mallorca, Sicily, Sardinia, and Naples.',
    },
    summary: {
      es: 'Castilla incorpora Andalucía y Murcia mientras Jaime I funda el Reino de Valencia (1238) y proyecta la Corona de Aragón hacia Italia. Florecen las catedrales góticas y el gótico civil valenciano (Lonja de la Seda, Torres de Serranos).',
      en: 'Castile incorporates Andalusia and Murcia while James I conquers Valencia (1238) and expands into Italy alongside great Gothic cathedrals and Valencia’s Silk Exchange.',
    },
    documentaryCaption: {
      es: '1212–1492 · Conquista de Córdoba (1236), Valencia (1238) y Sevilla (1248); expansión mediterránea de Aragón.',
      en: '1212–1492 · Córdoba (1236), Valencia (1238), and Seville (1248); Aragonese Mediterranean expansion.',
    },
    areaSqKm: '0,62 M km²',
    areaSqKmNumeric: 0.62,
    camera: { lat: 39.8, lng: 2.2, zoom: 4.5, pitch: 35, bearing: -4 },
    romanPolygons: [POLY_CASTILE_ARAGON_1350, POLY_SPAIN_BALEARICS],
    easternRomanPolygons: [POLY_ARAGON_MEDITERRANEAN],
    campaigns: [
      { id: 'es-c-valencia-1238', name: { es: 'Conquista de Mallorca (1229) y Valencia (1238)', en: 'Conquest of Mallorca (1229) & Valencia (1238)' }, yearTag: '1229–1238', kind: 'roman', coords: [[2.17, 41.38], [2.65, 39.57], [-0.37, 39.47]] },
      { id: 'es-c-guadalquivir', name: { es: 'Córdoba y Sevilla por Fernando III', en: 'Córdoba & Seville under Ferdinand III' }, yearTag: '1236–1248', kind: 'roman', coords: [[-4.02, 39.86], [-4.78, 37.88], [-5.99, 37.39]] },
      { id: 'es-c-med-aragon', name: { es: 'Expansión aragonesa a Sicilia, Cerdeña y Nápoles', en: 'Aragonese advance to Sicily, Sardinia & Naples' }, yearTag: '1282–1442', kind: 'roman', coords: [[-0.37, 39.47], [2.65, 39.57], [9.12, 39.22], [13.36, 38.12], [14.27, 40.85]] },
    ],
    provinces: [
      { name: 'CORONA DE CASTILLA', lat: 40.6, lng: -4.5 },
      { name: 'REINO DE VALENCIA', lat: 39.4, lng: -0.5 },
      { name: 'SICILIA Y NÁPOLES', lat: 39.8, lng: 13.5 },
    ],
    contemporaries: [
      {
        id: 'es-pow-granada',
        name: { es: 'Reino Nazarí de Granada', en: 'Nasrid Emirate of Granada' },
        latinLabel: 'GRANADA NAZARÍ',
        region: { es: 'Sudeste de Andalucía', en: 'Southeastern Andalusia' },
        capital: { es: 'Granada', en: 'Granada' },
        summary: { es: 'Yusuf I · Muhammad V (1238–1492).', en: 'Yusuf I · Muhammad V (1238–1492).' },
        relationToRome: { es: 'Último reino andalusí en la península hasta 1492.', en: 'Final Andalusi kingdom in Iberia until 1492.' },
        contemporaryArchitecture: { es: 'La Alhambra (Palacio de Comares y Patio de los Leones).', en: 'The Alhambra (Comares & Lions Courts).' },
        color: '#2A7A58',
        borderColor: '#8AE6BE',
        labelLat: 37.0,
        labelLng: -3.6,
        polygons: [POLY_NASRID_GRANADA],
      },
      {
        id: 'es-pow-portugal-1350',
        name: { es: 'Reino de Portugal', en: 'Kingdom of Portugal' },
        latinLabel: 'PORTVGAL',
        region: { es: 'Occidente peninsular', en: 'Western Iberia' },
        capital: { es: 'Lisboa', en: 'Lisbon' },
        summary: { es: 'Tratado de Alcañices (1297) · Dinastía de Avís.', en: 'Treaty of Alcañices (1297) · House of Aviz.' },
        relationToRome: { es: 'Frontera estable e inicio de la expansión oceánica.', en: 'Stable border and dawn of oceanic navigation.' },
        contemporaryArchitecture: { es: 'Monasterio de Batalha y gótico flameante.', en: 'Batalha Monastery and Flamboyant Gothic.' },
        color: '#3B6E8C',
        borderColor: '#91C8E8',
        labelLat: 39.6,
        labelLng: -8.2,
        polygons: [POLY_PORTUGAL_KINGDOM],
      },
    ],
  },
  {
    id: 'es-reyes-catolicos',
    year: 1512,
    yearLabel: { es: '1469 – 1516 d.C.', en: '1469 – 1516 AD' },
    romanNumeral: 'VI · 1492',
    phaseTitle: { es: 'Reyes Católicos · Granada (1492), Canarias, Navarra y Antillas', en: 'Catholic Monarchs · Granada (1492), Canaries, Navarre & Antilles' },
    rulersLabel: { es: 'Isabel I de Castilla · Fernando II de Aragón', en: 'Isabella I of Castile · Ferdinand II of Aragon' },
    headline: {
      es: 'Toma de Granada (1492), descubrimiento y colonización de las Antillas (La Española, Cuba, Puerto Rico), Canarias (1496), presidios norteafricanos (Melilla 1497, Orán 1509) y Navarra (1512).',
      en: 'Granada (1492), Antilles settlement (Hispaniola, Cuba, Puerto Rico), Canaries (1496), North African presidios (Melilla 1497, Oran 1509), and Navarre (1512).',
    },
    summary: {
      es: 'La unión dinástica de 1469 da origen a la Monarquía Hispánica. En 1492 cae Granada y Colón cruza el Atlántico abriendo el Caribe (Santo Domingo, Cuba, Puerto Rico y Panamá en 1513). El Tratado de Tordesillas (1494) traza el reparto oceánico con Portugal, se incorporan Canarias (1496), Melilla (1497) y Navarra (1512).',
      en: 'The 1469 dynastic union launches the Hispanic Monarchy: Granada falls and Columbus reaches the Caribbean in 1492 (Hispaniola, Cuba, Puerto Rico, Panama 1513), Tordesillas (1494) partitions the oceans with Portugal, and the Canaries (1496), Melilla (1497), and Navarre (1512) are incorporated.',
    },
    documentaryCaption: {
      es: '1469–1516 · 1492 abre la proyección atlántica: Granada, Canarias, Melilla, Navarra y las primeras ciudades españolas en el Caribe.',
      en: '1469–1516 · 1492 opens the Atlantic: Granada, Canaries, Melilla, Navarre, and the first Spanish Caribbean cities.',
    },
    areaSqKm: '1,15 M km²',
    areaSqKmNumeric: 1.15,
    camera: { lat: 29.0, lng: -32.0, zoom: 2.65, pitch: 26, bearing: 0 },
    romanPolygons: [POLY_SPAIN_PENINSULA, POLY_SPAIN_BALEARICS, POLY_SPAIN_CANARIES],
    easternRomanPolygons: [POLY_ARAGON_MEDITERRANEAN, POLY_ANTILLES_1512],
    campaigns: [
      { id: 'es-c-granada-1492', name: { es: 'Toma de Granada (1492) y anexión de Navarra (1512)', en: 'Capture of Granada (1492) & Navarre (1512)' }, yearTag: '1492–1512', kind: 'roman', coords: [[-4.78, 37.88], [-3.6, 37.18], [-1.64, 42.82]] },
      { id: 'es-c-colon-1492', name: { es: 'Viajes de Colón y fundación de Santo Domingo, La Habana y San Juan', en: 'Columbus voyages & founding of Santo Domingo, Havana & San Juan' }, yearTag: '1492–1515', kind: 'roman', coords: [[-6.89, 37.22], [-15.43, 28.12], [-69.9, 18.48], [-82.36, 23.11]] },
      { id: 'es-c-norte-africa', name: { es: 'Presidios norteafricanos: Melilla (1497) y Orán (1509)', en: 'North African presidios: Melilla (1497) & Oran (1509)' }, yearTag: '1497–1509', kind: 'roman', coords: [[-4.42, 36.72], [-2.94, 35.29], [-0.63, 35.69]] },
    ],
    provinces: [
      { name: 'CORONAS DE ESPAÑA', lat: 40.0, lng: -3.8 },
      { name: 'CANARIAS (1496)', lat: 28.3, lng: -15.8 },
      { name: 'ANTILLAS · SANTO DOMINGO', lat: 19.6, lng: -74.0 },
    ],
    contemporaries: [
      {
        id: 'es-pow-portugal-1494',
        name: { es: 'Imperio Portugués (Tordesillas 1494)', en: 'Portuguese Empire (Tordesillas 1494)' },
        latinLabel: 'PORTVGAL · TORDESILLAS',
        region: { es: 'Portugal, Brasil (1500) y Ruta de la India', en: 'Portugal, Brazil (1500) & India Route' },
        capital: { es: 'Lisboa', en: 'Lisbon' },
        summary: { es: 'Juan II · Manuel I · Vasco da Gama (1498) · Cabral (1500).', en: 'John II · Manuel I · Vasco da Gama (1498).' },
        relationToRome: { es: 'Línea de demarcación de Tordesillas (1494) y reparto oceánico global.', en: 'Treaty of Tordesillas oceanic demarcation (1494).' },
        contemporaryArchitecture: { es: 'Estilo manuelino: Monasterio de los Jerónimos y Torre de Belém.', en: 'Manueline Gothic: Jerónimos Monastery & Belém Tower.' },
        color: '#2F6F8F',
        borderColor: '#88C8E8',
        labelLat: 39.6,
        labelLng: -8.2,
        polygons: [POLY_PORTUGAL_KINGDOM],
      },
    ],
  },
  {
    id: 'es-austrias-global',
    year: 1580,
    yearLabel: { es: '1516 – 1648 d.C.', en: '1516 – 1648 AD' },
    romanNumeral: 'VII · AVSTRIAS',
    phaseTitle: { es: 'Imperio de los Austrias · Nueva España, Perú, Filipinas y Unión Ibérica', en: 'Habsburg Empire · New Spain, Peru, Philippines & Iberian Union' },
    rulersLabel: { es: 'Carlos I (V) · Felipe II · Felipe III · Felipe IV', en: 'Charles I (V) · Philip II · Philip III · Philip IV' },
    headline: {
      es: '«El Imperio donde nunca se ponía el sol»: Conquistas de México (1521) y Perú (1533), Virreinatos de Nueva España (1535) y Perú (1542), Filipinas (1565), Unión Ibérica (1580–1640), Flandes e Italia.',
      en: 'First global empire: Mexico (1521), Peru (1533), Viceroyalties of New Spain (1535) & Peru (1542), Philippines (1565), Iberian Union (1580–1640), Flanders & Italy.',
    },
    summary: {
      es: 'Bajo Carlos V y Felipe II la Monarquía Hispánica integra los Virreinatos de Nueva España (1535: México, Centroamérica, Caribe, Florida y Nuevo México 1598) y del Perú (1542: Panamá 1519, Nueva Granada 1536–46, Perú 1533, Chile 1541–54, Charcas y Río de la Plata 1574–80), las Indias Orientales Españolas (Filipinas 1565, unidas por el Galeón de Manila), Flandes, Milán, Nápoles, Sicilia y —entre 1580 y 1640— Portugal y Brasil en la Unión Ibérica. Madrid se fija como capital (1561) y se construye El Escorial.',
      en: 'Under Charles V and Philip II, Spain integrates the Viceroyalties of New Spain (1535) and Peru (1542: Panama, New Granada, Peru, Chile, Charcas & Río de la Plata), the Philippines (1565, linked by the Manila Galleon), Flanders, Milan, Naples, Sicily, and Portugal + Brazil (Iberian Union 1580–1640). Madrid becomes capital (1561) alongside El Escorial.',
    },
    documentaryCaption: {
      es: '1516–1648 · Imperio global de los Austrias: Nueva España (1535), Perú (1542), Filipinas (1565), Unión Ibérica (1580–1640), Flandes e Italia.',
      en: '1516–1648 · Global Habsburg Empire: New Spain (1535), Peru (1542), Philippines (1565), Iberian Union (1580–1640), Flanders & Italy.',
    },
    areaSqKm: '12,2 M km² (Global + Unión Ibérica)',
    areaSqKmNumeric: 12.2,
    camera: { lat: 18.0, lng: -44.0, zoom: 2.05, pitch: 18, bearing: 0 },
    romanPolygons: [
      POLY_IBERIAN_UNION_1580,
      POLY_SPAIN_BALEARICS,
      POLY_SPAIN_CANARIES,
      POLY_ANTILLES_1512,
      POLY_NUEVA_ESPANA_1580,
      POLY_VIRREINATO_PERU_1580,
      POLY_FILIPINAS_ORIENTE,
    ],
    easternRomanPolygons: [
      POLY_ARAGON_MEDITERRANEAN,
      POLY_HABSBURG_FLANDERS,
      POLY_HABSBURG_MILAN,
      POLY_BRASIL_UNION_IBERICA,
    ],
    campaigns: [
      { id: 'es-c-cortes-1521', name: { es: 'Conquista de México-Tenochtitlan y Virreinato de Nueva España', en: 'Conquest of Mexico & Viceroyalty of New Spain' }, yearTag: '1519–1535', kind: 'roman', coords: [[-82.36, 23.11], [-96.13, 19.17], [-99.13, 19.43]] },
      { id: 'es-c-pizarro-1533', name: { es: 'Expediciones en Sudamérica: Panamá, Perú (1533), Nueva Granada (1536), Chile (1541) y Río de la Plata (1574)', en: 'South American expansion: Peru (1533), New Granada (1536), Chile (1541) & Río de la Plata (1574)' }, yearTag: '1524–1580', kind: 'roman', coords: [[-79.52, 8.98], [-77.04, -12.04], [-71.97, -13.53], [-70.66, -33.45], [-58.38, -34.6]] },
      { id: 'es-c-galeon-manila', name: { es: 'Legazpi y Urdaneta: Filipinas y ruta del Galeón de Manila', en: 'Legazpi & Urdaneta: Philippines & Manila Galleon' }, yearTag: '1565', kind: 'roman', coords: [[-99.89, 16.85], [-135.0, 14.0], [-175.0, 14.0]] },
      { id: 'es-c-union-flandes', name: { es: 'Unión Ibérica (1580–1640) y Camino Español hacia Flandes', en: 'Iberian Union (1580–1640) & Spanish Road to Flanders' }, yearTag: '1567–1580', kind: 'roman', coords: [[-9.14, 38.72], [-3.7, 40.41], [9.19, 45.46], [4.35, 50.85]] },
    ],
    provinces: [
      { name: 'MONARQUÍA HISPÁNICA', lat: 40.4, lng: -4.2 },
      { name: 'VIRREINATO DE NUEVA ESPAÑA (1535)', lat: 22.5, lng: -101.5 },
      { name: 'VIRREINATO DEL PERÚ (1542)', lat: -12.5, lng: -72.0 },
      { name: 'BRASIL · UNIÓN IBÉRICA (1580–1640)', lat: -12.0, lng: -48.0 },
      { name: 'FILIPINAS (1565)', lat: 13.5, lng: 122.0 },
    ],
    contemporaries: [
      {
        id: 'es-pow-ottoman-1571',
        name: { es: 'Imperio Otomano', en: 'Ottoman Empire' },
        latinLabel: 'IMPERIO OTOMANO',
        region: { es: 'Mediterráneo Oriental y Argel', en: 'Eastern Mediterranean & Algiers' },
        capital: { es: 'Estambul', en: 'Istanbul' },
        summary: { es: 'Solimán el Magnífico · Batalla de Lepanto (1571).', en: 'Suleiman the Magnificent · Battle of Lepanto (1571).' },
        relationToRome: { es: 'Rival mediterráneo frente a la Liga Santa de Felipe II.', en: 'Principal Mediterranean rival against Philip II’s Holy League.' },
        contemporaryArchitecture: { es: 'Mezquitas imperiales de Mimar Sinan (Süleymaniye, Selimiye).', en: 'Mimar Sinan’s domed imperial mosques.' },
        color: '#8C3B4A',
        borderColor: '#E89CAB',
        labelLat: 38.2,
        labelLng: 22.0,
        polygons: [POLY_OTTOMAN_MED],
      },
      {
        id: 'es-pow-england-1588',
        name: { es: 'Reino de Inglaterra', en: 'Kingdom of England' },
        latinLabel: 'ANGLIA',
        region: { es: 'Islas Británicas', en: 'British Isles' },
        capital: { es: 'Londres', en: 'London' },
        summary: { es: 'Isabel I Tudor · Conflicto atlántico y Países Bajos.', en: 'Elizabeth I Tudor · Atlantic & Low Countries rivalry.' },
        relationToRome: { es: 'Guerra anglo-española (1585–1604) y competencia marítima.', en: 'Anglo-Spanish War (1585–1604) and maritime competition.' },
        contemporaryArchitecture: { es: 'Mansiones isabelinas y transición al palladianismo.', en: 'Elizabethan houses and early English Palladianism.' },
        color: '#5C5470',
        borderColor: '#B5ABD0',
        labelLat: 53.0,
        labelLng: -1.8,
        polygons: [POLY_BRITAIN_NEIGHBOR],
      },
    ],
  },
  {
    id: 'es-borbones-virreinatos',
    year: 1783,
    yearLabel: { es: '1700 – 1810 d.C.', en: '1700 – 1810 AD' },
    romanNumeral: 'VIII · XVIII',
    phaseTitle: { es: 'Reformas Borbónicas · 4 Virreinatos, Luisiana Española y Guinea (1778)', en: 'Bourbon Reforms · 4 Viceroyalties, Spanish Louisiana & Guinea (1778)' },
    rulersLabel: { es: 'Felipe V · Fernando VI · Carlos III · Carlos IV', en: 'Philip V · Ferdinand VI · Charles III · Charles IV' },
    headline: {
      es: 'Máxima extensión americana (13,7 M km²): 4 Virreinatos (Nueva España, Nueva Granada 1717, Perú, Río de la Plata 1776), Luisiana Española (1762–1800), Alta California (1769), Filipinas y Guinea Española (1778).',
      en: 'Peak American extent (13.7 M km²): 4 Viceroyalties (New Spain, New Granada 1717, Peru, Río de la Plata 1776), Spanish Louisiana (1762–1800), Alta California (1769), Philippines & Spanish Guinea (1778).',
    },
    summary: {
      es: 'Aunque el Tratado de Utrecht (1713) cede Flandes, Italia, Gibraltar y Menorca (recuperada en 1782), el Imperio alcanza en el siglo XVIII su máxima superficie americana: se crean los Virreinatos de Nueva Granada (1717/1739) y del Río de la Plata (1776), España recibe Luisiana (1762–1800), funda las misiones de Alta California (1769) hasta Nutka y adquiere Fernando Poo y Annobón (Guinea Española, Tratado de El Pardo 1778). En la península florece el Neoclasicismo ilustrado.',
      en: 'While Utrecht (1713) cedes Flanders and Italy, Spain reaches its greatest territorial expanse in the Americas: creating the Viceroyalties of New Granada (1717/1739) and Río de la Plata (1776), incorporating Louisiana (1762–1800), settling Alta California (1769), and acquiring Spanish Guinea (1778) alongside Bourbon Neoclassicism.',
    },
    documentaryCaption: {
      es: '1700–1810 · Máxima extensión americana bajo Carlos III: 4 Virreinatos, Luisiana, California, Filipinas y Guinea Española (1778).',
      en: '1700–1810 · Peak territorial reach under Charles III: 4 Viceroyalties, Louisiana, California, Philippines & Spanish Guinea (1778).',
    },
    areaSqKm: '13,7 M km² (Máxima extensión)',
    areaSqKmNumeric: 13.7,
    camera: { lat: 14.0, lng: -68.0, zoom: 2.0, pitch: 16, bearing: 0 },
    romanPolygons: [
      POLY_SPAIN_PENINSULA,
      POLY_SPAIN_BALEARICS,
      POLY_SPAIN_CANARIES,
      POLY_ANTILLES_1512,
      POLY_NUEVA_ESPANA_1776,
      POLY_SUDAMERICA_1776,
      POLY_FILIPINAS_ORIENTE,
      POLY_GUINEA_ESPANOLA,
    ],
    campaigns: [
      { id: 'es-c-nueva-granada', name: { es: 'Creación del Virreinato de Nueva Granada (1717/1739)', en: 'Viceroyalty of New Granada established (1717/1739)' }, yearTag: '1717–1739', kind: 'roman', coords: [[-75.51, 10.39], [-74.07, 4.71], [-78.47, -0.18]] },
      { id: 'es-c-luisiana-calif', name: { es: 'Luisiana Española (1762) y misiones de Alta California (1769)', en: 'Spanish Louisiana (1762) & Alta California missions (1769)' }, yearTag: '1762–1776', kind: 'roman', coords: [[-99.13, 19.43], [-117.16, 32.71], [-122.42, 37.77], [-90.07, 29.95]] },
      { id: 'es-c-rio-plata', name: { es: 'Virreinato del Río de la Plata (1776) y Guinea Española (1778)', en: 'Viceroyalty of Río de la Plata (1776) & Spanish Guinea (1778)' }, yearTag: '1776–1778', kind: 'roman', coords: [[-65.75, -19.58], [-58.38, -34.6], [-56.16, -34.9]] },
    ],
    provinces: [
      { name: 'VIRREINATO DE NUEVA ESPAÑA + LUISIANA', lat: 34.0, lng: -102.0 },
      { name: 'VIRREINATO DE NUEVA GRANADA (1717)', lat: 5.0, lng: -72.0 },
      { name: 'VIRREINATO DEL PERÚ', lat: -11.5, lng: -75.0 },
      { name: 'VIRREINATO DEL RÍO DE LA PLATA (1776)', lat: -27.0, lng: -61.0 },
      { name: 'GUINEA ESPAÑOLA (1778)', lat: 2.0, lng: 10.0 },
    ],
    contemporaries: [
      {
        id: 'es-pow-france-1789',
        name: { es: 'Francia (Ilustración, Revolución y Napoleón)', en: 'France (Enlightenment, Revolution & Napoleon)' },
        latinLabel: 'FRANCIA',
        region: { es: 'Europa Occidental', en: 'Western Europe' },
        capital: { es: 'París / Versalles', en: 'Paris / Versailles' },
        summary: { es: 'Pactos de Familia Borbónicos y posterior invasión napoleónica (1808).', en: 'Bourbon Family Compacts followed by 1808 invasion.' },
        relationToRome: { es: 'Cesión de Luisiana a España (1762) y retrocesión en 1800; crisis de 1808.', en: 'Louisiana ceded to Spain (1762) and returned (1800); 1808 crisis.' },
        contemporaryArchitecture: { es: 'Panteón de París (Soufflot) y visiones neoclásicas de Boullée y Ledoux.', en: 'Panthéon of Paris and visionary Neoclassicism.' },
        color: '#465B7A',
        borderColor: '#98B8E6',
        labelLat: 46.8,
        labelLng: 2.2,
        polygons: [POLY_FRANCE_NEIGHBOR],
      },
      {
        id: 'es-pow-britain-1783',
        name: { es: 'Imperio Británico', en: 'British Empire' },
        latinLabel: 'BRITANNIA',
        region: { es: 'Islas Británicas y Norteamérica', en: 'Britain & North America' },
        capital: { es: 'Londres', en: 'London' },
        summary: { es: 'Jorge III · Pérdida de las 13 Colonias (1783) con apoyo español.', en: 'George III · American Revolutionary War (1779–1783).' },
        relationToRome: { es: 'Rivalidad naval atlántica; España recupera Florida y Menorca en 1783.', en: 'Atlantic naval rivalry; Spain recovers Florida & Menorca in 1783.' },
        contemporaryArchitecture: { es: 'Arquitectura georgiana y primeros puentes de hierro fundido.', en: 'Georgian urbanism and early cast-iron bridges.' },
        color: '#6B526E',
        borderColor: '#C9A8CE',
        labelLat: 53.0,
        labelLng: -1.8,
        polygons: [POLY_BRITAIN_NEIGHBOR],
      },
    ],
  },
  {
    id: 'es-emancipacion-ultramar-1898',
    year: 1885,
    yearLabel: { es: '1810 – 1898 d.C.', en: '1810 – 1898 AD' },
    romanNumeral: 'IX · XIX',
    phaseTitle: { es: 'Emancipación Americana, Ultramar (Cuba, Puerto Rico, Filipinas) y Sáhara (1884)', en: 'American Independence, Cuba, Puerto Rico, Philippines & Sahara (1884)' },
    rulersLabel: { es: 'Cortes de Cádiz (1812) · División Provincial (1833) · Restauración', en: 'Cádiz Cortes (1812) · Provincial Map (1833) · Restoration' },
    headline: {
      es: 'Independencia de América continental (1810–1826); España conserva Cuba, Puerto Rico y Filipinas hasta 1898, inicia el Sáhara Español (1884) y abre los Ensanches y el Modernismo.',
      en: 'Continental Americas gain independence (1810–1826); Spain retains Cuba, Puerto Rico, and the Philippines until 1898, establishes Río de Oro (1884), and builds its urban Ensanches.',
    },
    summary: {
      es: 'Tras la Guerra de Independencia (1808–1814) y la emancipación de los virreinatos continentales (1810–1826), España conserva las provincias de Ultramar —Cuba, Puerto Rico y Filipinas/Marianas/Carolinas— hasta la guerra hispano-estadounidense de 1898. En paralelo, en 1884 funda Villa Cisneros en Río de Oro (Sáhara Occidental: territorio habitado por confederaciones saharauis con vínculos históricos y comerciales con el sultanato alauí, no terra nullius), desarrolla Guinea Española y transforma Barcelona, Madrid y Valencia con los Ensanches y el Modernismo de Gaudí.',
      en: 'After 1808–1826 continental independence, Spain retains Cuba, Puerto Rico, and the Philippines until the 1898 Spanish-American War, establishes Villa Cisneros in Western Sahara (1884)—inhabited Sahrawi territory with historic Alawi ties, never terra nullius—and builds rational Ensanches and Gaudí’s Modernisme.',
    },
    documentaryCaption: {
      es: '1810–1898 · Tras la emancipación americana, Cuba, Puerto Rico y Filipinas permanecen hasta 1898 mientras nace Río de Oro (1884) y florece el Modernismo.',
      en: '1810–1898 · Cuba, Puerto Rico, and the Philippines remain until 1898 while Río de Oro (1884) and Spanish Modernisme emerge.',
    },
    areaSqKm: '1,24 M km² (Península + Ultramar + África)',
    areaSqKmNumeric: 1.24,
    camera: { lat: 24.0, lng: -32.0, zoom: 2.35, pitch: 22, bearing: 0 },
    romanPolygons: [
      POLY_SPAIN_PENINSULA,
      POLY_SPAIN_BALEARICS,
      POLY_SPAIN_CANARIES,
      POLY_CUBA_PR_1890,
      POLY_PUERTO_RICO,
      POLY_FILIPINAS_ORIENTE,
      POLY_SAHARA_ESPANOL,
      POLY_GUINEA_ESPANOLA,
    ],
    campaigns: [
      { id: 'es-c-indep-amer', name: { es: 'Guerras de Independencia Hispanoamericanas (1810–1826)', en: 'Spanish American Wars of Independence (1810–1826)' }, yearTag: '1810–1826', kind: 'migration', coords: [[-66.9, 10.48], [-74.07, 4.71], [-77.04, -12.04], [-58.38, -34.6]] },
      { id: 'es-c-rio-oro-1884', name: { es: 'Establecimiento en Río de Oro / Villa Cisneros (Conferencia de Berlín)', en: 'Río de Oro / Villa Cisneros established (Berlin Conference)' }, yearTag: '1884–1885', kind: 'roman', coords: [[-15.43, 28.12], [-15.93, 23.71]] },
      { id: 'es-c-1898', name: { es: 'Crisis del 98: pérdida de Cuba, Puerto Rico y Filipinas', en: '1898 Crisis: loss of Cuba, Puerto Rico & Philippines' }, yearTag: '1898', kind: 'migration', coords: [[-77.03, 38.9], [-82.36, 23.11], [-66.1, 18.46]] },
    ],
    provinces: [
      { name: 'ESPAÑA · ENSANCHES Y MODERNISMO', lat: 40.4, lng: -3.7 },
      { name: 'CUBA Y PUERTO RICO (HASTA 1898)', lat: 21.5, lng: -76.5 },
      { name: 'RÍO DE ORO · SÁHARA (1884)', lat: 24.5, lng: -14.2 },
      { name: 'GUINEA ESPAÑOLA', lat: 2.0, lng: 10.0 },
    ],
    contemporaries: [
      {
        id: 'es-pow-usa-1898',
        name: { es: 'Estados Unidos de América', en: 'United States of America' },
        latinLabel: 'ESTADOS UNIDOS',
        region: { es: 'Norteamérica', en: 'North America' },
        capital: { es: 'Washington D.C.', en: 'Washington, D.C.' },
        summary: { es: 'Expansión continental e intervención en Cuba, Puerto Rico y Filipinas en 1898.', en: 'Continental expansion and 1898 Spanish-American War.' },
        relationToRome: { es: 'Tratado de París (1898) que cierra el ciclo ultramarino español en América y el Pacífico.', en: '1898 Treaty of Paris ending Spain’s Caribbean and Pacific presence.' },
        contemporaryArchitecture: { es: 'Escuela de Chicago (Louis Sullivan) y primeros rascacielos de estructura metálica.', en: 'Chicago School skyscrapers and early steel-frame towers.' },
        color: '#465F7C',
        borderColor: '#9AC0E8',
        labelLat: 38.5,
        labelLng: -96.0,
        polygons: [POLY_USA_1898],
      },
    ],
  },
  {
    id: 'es-protectorados-africa',
    year: 1946,
    yearLabel: { es: '1912 – 1975 d.C.', en: '1912 – 1975 AD' },
    romanNumeral: 'X · XX',
    phaseTitle: { es: 'Protectorado de Marruecos (1912–1956), África Occidental Española y Guinea', en: 'Spanish Morocco Protectorate (1912–1956), Spanish West Africa & Guinea' },
    rulersLabel: { es: 'Tratado de 1912 · II República · Descolonización africana (1956–1975)', en: '1912 Treaty · Second Republic · Decolonization (1956–1975)' },
    headline: {
      es: 'Protectorado Español de Marruecos (Zona Norte 1912–1956 y Cabo Juby/Tarfaya 1912–1958), África Occidental Española (Sidi Ifni 1934–1969, Saguia el-Hamra y Río de Oro 1884–1975) y Guinea Ecuatorial (hasta 1968).',
      en: 'Spanish Protectorate in Morocco (North 1912–1956 & Cape Juby/Tarfaya 1912–1958), Spanish West Africa (Sidi Ifni 1934–1969, Saguia el-Hamra & Río de Oro 1884–1975), and Equatorial Guinea (until 1968).',
    },
    summary: {
      es: 'El Tratado Hispano-Francés de noviembre de 1912 establece el Protectorado Español de Marruecos en dos franjas: la Zona Norte (Tetuán, Larache, Xauen y el Rif, hasta la independencia de Marruecos en 1956) y la Zona Sur de Cabo Juby / Tarfaya (retrocedida en 1958). Como territorios de África Occidental Española (1946–1958) figuran Sidi Ifni (1934–1969) y el Sáhara Occidental —Saguia el-Hamra y Río de Oro (1884–1975), espacio habitado por poblaciones saharauis con lazos históricos de bay’a y comercio en el eje magrebí, nunca terra nullius—, junto a Guinea Ecuatorial (independiente en 1968). En la península destacan el racionalismo (GATEPAC, Torroja) y la modernidad.',
      en: 'The November 1912 Treaty establishes the Spanish Protectorate in Morocco across the Northern Zone (until 1956) and Southern Cape Juby/Tarfaya (until 1958), alongside Spanish West Africa—Sidi Ifni (1934–1969) and Western Sahara (Saguia el-Hamra & Río de Oro, 1884–1975, inhabited territory with historic regional ties, never terra nullius)—plus Equatorial Guinea (until 1968).',
    },
    documentaryCaption: {
      es: '1912–1975 · Protectorado de Marruecos (Norte 1912–56 y Cabo Juby 1912–58), Sidi Ifni (1934–69), Saguia el-Hamra y Río de Oro (hasta 1975) y Guinea (hasta 1968).',
      en: '1912–1975 · Spanish Morocco Protectorate (North & Cape Juby), Sidi Ifni, Saguia el-Hamra, Río de Oro, and Equatorial Guinea.',
    },
    areaSqKm: '0,83 M km² (Península + Protectorados y Colonias)',
    areaSqKmNumeric: 0.83,
    camera: { lat: 29.8, lng: -8.5, zoom: 4.15, pitch: 28, bearing: -4 },
    romanPolygons: [
      POLY_SPAIN_PENINSULA,
      POLY_SPAIN_BALEARICS,
      POLY_SPAIN_CANARIES,
      POLY_SIDI_IFNI,
      POLY_SAHARA_ESPANOL,
      POLY_GUINEA_ESPANOLA,
    ],
    easternRomanPolygons: [
      POLY_PROTECTORADO_NORTE_MARRUECOS,
      POLY_CABO_JUBY_TARFAYA,
    ],
    campaigns: [
      { id: 'es-c-prot-1912', name: { es: 'Protectorado Español de Marruecos: Zona Norte (Tetuán) y Cabo Juby (Tarfaya)', en: 'Spanish Morocco Protectorate: North Zone & Cape Juby (Tarfaya)' }, yearTag: '1912–1958', kind: 'roman', coords: [[-5.36, 35.57], [-10.17, 29.38], [-12.92, 27.94]] },
      { id: 'es-c-aoe-1946', name: { es: 'África Occidental Española: Sidi Ifni, Saguia el-Hamra y Río de Oro', en: 'Spanish West Africa: Sidi Ifni, Saguia el-Hamra & Río de Oro' }, yearTag: '1934–1975', kind: 'roman', coords: [[-10.17, 29.38], [-13.2, 27.15], [-15.93, 23.71]] },
      { id: 'es-c-descol-1956', name: { es: 'Descolonización: Marruecos (1956/58), Guinea (1968), Ifni (1969) y Sáhara (1975)', en: 'Decolonization: Morocco (1956/58), Guinea (1968), Ifni (1969) & Sahara (1975)' }, yearTag: '1956–1975', kind: 'migration', coords: [[-6.83, 34.02], [-5.36, 35.57], [-13.2, 27.15]] },
    ],
    provinces: [
      { name: 'ESPAÑA', lat: 40.3, lng: -3.7 },
      { name: 'PROTECTORADO NORTE (1912–1956)', lat: 35.4, lng: -4.5 },
      { name: 'SIDI IFNI (1934–1969)', lat: 29.4, lng: -10.1 },
      { name: 'CABO JUBY / TARFAYA (1912–1958)', lat: 27.9, lng: -11.4 },
      { name: 'SAGUIA EL-HAMRA · RÍO DE ORO (1884–1975)', lat: 24.8, lng: -13.5 },
    ],
    contemporaries: [
      {
        id: 'es-pow-prot-fr',
        name: { es: 'Protectorado Francés de Marruecos (1912–1956)', en: 'French Protectorate of Morocco (1912–1956)' },
        latinLabel: 'PROTECTORADO FRANCÉS',
        region: { es: 'Centro y Sur de Marruecos (Rabat, Casablanca, Fez, Marrakech)', en: 'Central & Southern Morocco' },
        capital: { es: 'Rabat', en: 'Rabat' },
        summary: { es: 'Sultanato de Mohammed V · Independencia de Marruecos en marzo de 1956.', en: 'Sultan Mohammed V · Moroccan independence in March 1956.' },
        relationToRome: { es: 'Frontera directa con el Protectorado Español al norte y con Sidi Ifni y Tarfaya al sur.', en: 'Direct border with the Spanish Northern Zone and southern Tarfaya/Ifni.' },
        contemporaryArchitecture: { es: 'Plan Prost en Rabat (Ville Nouvelle), Art Déco de Casablanca y Nid d’Abeille (1952).', en: 'Henri Prost’s Rabat plan, Casablanca Art Deco, and Nid d’Abeille.' },
        color: '#2E7D5A',
        borderColor: '#86EFAC',
        labelLat: 32.5,
        labelLng: -6.2,
        polygons: [POLY_FRENCH_PROTECTORATE_MOROCCO],
      },
      {
        id: 'es-pow-france-1946',
        name: { es: 'Francia (Posguerra y Movimiento Moderno)', en: 'France (Post-war & Modern Movement)' },
        latinLabel: 'FRANCIA',
        region: { es: 'Europa Occidental', en: 'Western Europe' },
        capital: { es: 'París', en: 'Paris' },
        summary: { es: 'Reconstrucción europea y apogeo de Le Corbusier.', en: 'Post-war reconstruction and Le Corbusier’s late works.' },
        relationToRome: { es: 'Vecindad pirenaica y coordinación sobre el protectorado hasta 1956.', en: 'Pyrenean neighbor and Morocco treaty partner until 1956.' },
        contemporaryArchitecture: { es: 'Unité d’Habitation de Marsella (1952) y Capilla de Ronchamp (1955).', en: 'Unité d’Habitation (1952) and Ronchamp Chapel (1955).' },
        color: '#465B7A',
        borderColor: '#98B8E6',
        labelLat: 46.8,
        labelLng: 2.2,
        polygons: [POLY_FRANCE_NEIGHBOR],
      },
    ],
  },
  {
    id: 'es-contemporanea',
    year: 2026,
    yearLabel: { es: '1978 – 2026', en: '1978 – 2026' },
    romanNumeral: 'XI · HOY',
    phaseTitle: { es: 'España de las Autonomías y Arquitectura Contemporánea', en: 'Autonomous Communities & Contemporary Architecture' },
    rulersLabel: { es: 'Constitución de 1978 · Unión Europea (1986) · 17 CC.AA.', en: '1978 Constitution · European Union (1986) · 17 Regions' },
    headline: {
      es: '17 Comunidades Autónomas + Ceuta y Melilla, integración europea (1986) y arquitectura contemporánea mundial en Valencia, Bilbao, Barcelona y Madrid.',
      en: '17 Autonomous Communities + Ceuta & Melilla, EU integration (1986), and contemporary landmarks in Valencia, Bilbao, Barcelona, and Madrid.',
    },
    summary: {
      es: 'La Constitución de 1978 consolida el Estado de las Autonomías y el ingreso en la CEE/UE (1986) impulsa una gran regeneración urbana: el Jardín del Turia y la Ciudad de las Artes y las Ciencias en Valencia, el Guggenheim de Bilbao, la red de alta velocidad y la culminación de la Sagrada Família.',
      en: 'The 1978 Constitution establishes 17 Autonomous Communities and 1986 EU integration drives urban renewal: Valencia’s Turia Garden & City of Arts, Bilbao’s Guggenheim, high-speed rail, and the completion of the Sagrada Família.',
    },
    documentaryCaption: {
      es: '1978–2026 · España contemporánea: 17 Comunidades Autónomas, Unión Europea y arquitectura icónica de Valencia, Bilbao, Barcelona y Madrid.',
      en: '1978–2026 · Contemporary Spain: 17 Autonomous Communities, EU integration, and iconic architecture.',
    },
    areaSqKm: '0,506 M km²',
    areaSqKmNumeric: 0.506,
    camera: { lat: 40.0, lng: -3.2, zoom: 5.0, pitch: 32, bearing: -3 },
    romanPolygons: [POLY_SPAIN_PENINSULA, POLY_SPAIN_BALEARICS, POLY_SPAIN_CANARIES],
    campaigns: [
      { id: 'es-c-ave', name: { es: 'Corredor de alta velocidad y regeneración urbana contemporánea', en: 'High-speed rail & contemporary urban renewal' }, yearTag: '1992–2026', kind: 'roman', coords: [[-5.99, 37.39], [-3.7, 40.41], [-0.37, 39.47], [2.17, 41.38], [-2.93, 43.26]] },
    ],
    provinces: [
      { name: 'MADRID', lat: 40.42, lng: -3.7 },
      { name: 'CATALUÑA', lat: 41.55, lng: 1.8 },
      { name: 'COMUNIDAD VALENCIANA', lat: 39.47, lng: -0.4 },
      { name: 'ANDALUCÍA', lat: 37.5, lng: -4.7 },
      { name: 'PAÍS VASCO · NORTE', lat: 43.1, lng: -3.1 },
    ],
    contemporaries: [
      {
        id: 'es-pow-eu-france',
        name: { es: 'Unión Europea · Francia', en: 'European Union · France' },
        latinLabel: 'VNIO EVROPAEA',
        region: { es: 'Europa Occidental', en: 'Western Europe' },
        capital: { es: 'París / Bruselas', en: 'Paris / Brussels' },
        summary: { es: 'Integración Europea desde 1986.', en: 'European Integration since 1986.' },
        relationToRome: { es: 'Espacio común europeo y cooperación patrimonial.', en: 'Shared European space and heritage cooperation.' },
        contemporaryArchitecture: { es: 'Arquitectura contemporánea sostenible y rehabilitación urbana.', en: 'Sustainable contemporary architecture and urban reuse.' },
        color: '#3F5D8A',
        borderColor: '#98BCEE',
        labelLat: 46.8,
        labelLng: 2.2,
        polygons: [POLY_FRANCE_NEIGHBOR],
      },
      {
        id: 'es-pow-morocco-today',
        name: { es: 'Reino de Marruecos', en: 'Kingdom of Morocco' },
        latinLabel: 'AL-MAGHRIB · HOY',
        region: { es: 'Norte de África', en: 'North Africa' },
        capital: { es: 'Rabat', en: 'Rabat' },
        summary: { es: 'Reino de Marruecos · Capital cultural y eje atlántico-mediterráneo.', en: 'Kingdom of Morocco · Cultural capital & Atlantic-Mediterranean hub.' },
        relationToRome: { es: 'Cooperación mediterránea, cultural y de infraestructuras en el Estrecho.', en: 'Mediterranean cultural and infrastructure cooperation.' },
        contemporaryArchitecture: { es: 'Gran Teatro de Rabat (Zaha Hadid), Torre Mohammed VI y restauración de medinas.', en: 'Grand Theatre of Rabat, Mohammed VI Tower, and medina conservation.' },
        color: '#1C6B53',
        borderColor: '#7ADBB8',
        labelLat: 33.4,
        labelLng: -5.6,
        polygons: [POLY_MAGHREB_NEIGHBOR],
      },
    ],
  },
];

// ═══════════════════ CHRONOLOGICAL SPANISH & OVERSEAS HISTORICAL CITIES (LINKED TO HARQ) ═══════════════════

export const SPAIN_HISTORICAL_CITIES: HistoricalCityMarker[] = [
  { id: 'esc-tarraco', latinName: 'TARRACO', modernName: { es: 'Tarragona', en: 'Tarragona' }, province: 'TARRACONENSIS', lat: 41.1189, lng: 1.2445, foundedYear: -218, romanSince: -218, rank: { es: 'Capital provincial romana', en: 'Roman provincial capital' }, summary: { es: 'Capital de la Hispania Citerior Tarraconensis con anfiteatro, circo y acueducto.', en: 'Capital of Hispania Tarraconensis.' } },
  { id: 'esc-corduba', latinName: 'CORDVBA · QURTUBA', modernName: { es: 'Córdoba', en: 'Córdoba' }, province: 'BAETICA / AL-ÁNDALUS', lat: 37.8789, lng: -4.7794, foundedYear: -169, romanSince: -169, rank: { es: 'Capital bética y califal', en: 'Baetican & caliphal capital' }, summary: { es: 'Puente romano y Gran Mezquita-Catedral de Córdoba.', en: 'Roman bridge and Great Mosque-Cathedral.' }, harqWorkId: 'mezquita-cordoba' },
  { id: 'esc-valencia', latinName: 'VALENTIA · BALANSIYA', modernName: { es: 'Valencia', en: 'Valencia' }, province: 'REINO DE VALENCIA', lat: 39.4699, lng: -0.3763, foundedYear: -138, romanSince: -138, rank: { es: 'Colonia romana, Siglo de Oro y metrópoli', en: 'Roman colony & Mediterranean capital' }, summary: { es: 'Fundada en 138 a.C.; Lonja de la Seda, Torres de Serranos, Catedral, Mercado Central, Estación del Norte y Ciudad de las Artes.', en: 'Founded 138 BC; Silk Exchange, Serranos Towers, Modernist halls & City of Arts.' }, harqWorkId: 'lonja-seda-valencia' },
  { id: 'esc-merida', latinName: 'EMERITA AVGVSTA', modernName: { es: 'Mérida', en: 'Mérida' }, province: 'LVSITANIA', lat: 38.9158, lng: -6.3387, foundedYear: -25, romanSince: -25, rank: { es: 'Capital de Lusitania', en: 'Capital of Lusitania' }, summary: { es: 'Teatro, anfiteatro y Acueducto de los Milagros.', en: 'Roman theatre, amphitheatre, and aqueduct.' }, harqWorkId: 'teatro-merida' },
  { id: 'esc-segovia', latinName: 'SEGOBIA', modernName: { es: 'Segovia', en: 'Segovia' }, province: 'CASTILLA', lat: 40.9481, lng: -4.1178, foundedYear: 50, romanSince: 50, rank: { es: 'Acueducto romano y corte', en: 'Roman aqueduct & royal seat' }, summary: { es: 'Acueducto romano de granito a hueso y Alcázar.', en: 'Dry-stone granite Aqueduct and Alcázar.' }, harqWorkId: 'acueducto-segovia' },
  { id: 'esc-toledo', latinName: 'TOLETVM', modernName: { es: 'Toledo', en: 'Toledo' }, province: 'CASTILLA', lat: 39.8568, lng: -4.0245, foundedYear: 554, romanSince: 554, rank: { es: 'Capital visigoda e imperial', en: 'Visigothic & imperial capital' }, summary: { es: 'Corte visigoda y ciudad de las tres culturas.', en: 'Visigothic capital and Primate Cathedral.' } },
  { id: 'esc-santiago', latinName: 'COMPOSTELA', modernName: { es: 'Santiago de Compostela', en: 'Santiago de Compostela' }, province: 'GALICIA', lat: 42.8805, lng: -8.5456, foundedYear: 820, romanSince: 820, rank: { es: 'Meta del Camino de Santiago', en: 'Camino pilgrimage destination' }, summary: { es: 'Catedral románica y fachada barroca del Obradoiro.', en: 'Romanesque pilgrimage cathedral.' }, harqWorkId: 'catedral-santiago' },
  { id: 'esc-barcelona', latinName: 'BARCINO · BARCELONA', modernName: { es: 'Barcelona', en: 'Barcelona' }, province: 'CATALUÑA', lat: 41.4036, lng: 2.1744, foundedYear: -15, romanSince: 1137, rank: { es: 'Eixample y obra de Gaudí', en: 'Eixample & Gaudí’s oeuvre' }, summary: { es: 'Sagrada Família, Casa Milà, Casa Batlló, Park Güell y Pabellón de Barcelona.', en: 'Gaudí’s masterworks and Mies van der Rohe’s Pavilion.' }, harqWorkId: 'sagrada-familia' },
  { id: 'esc-granada', latinName: 'GHARNATA · GRANADA', modernName: { es: 'Granada', en: 'Granada' }, province: 'ANDALUCÍA', lat: 37.1761, lng: -3.5881, foundedYear: 1238, romanSince: 1492, rank: { es: 'Capital nazarí', en: 'Nasrid capital' }, summary: { es: 'La Alhambra y el Palacio de Carlos V.', en: 'The Alhambra and Palace of Charles V.' }, harqWorkId: 'alhambra' },
  { id: 'esc-habana', latinName: 'LA HABANA · CUBA', modernName: { es: 'La Habana', en: 'Havana' }, province: 'CAPITANÍA GENERAL DE CUBA', lat: 23.1136, lng: -82.3666, foundedYear: 1515, romanSince: 1515, untilYear: 1898, rank: { es: 'Puerto clave de la Flota de Indias (1515–1898)', en: 'Key port of the Spanish Treasure Fleet (1515–1898)' }, summary: { es: 'Fortificaciones de El Morro y La Cabaña, centro neurálgico del Caribe español hasta 1898.', en: 'Fortified hub of the Spanish Caribbean until 1898.' } },
  { id: 'esc-mexico', latinName: 'CIUDAD DE MÉXICO · NUEVA ESPAÑA', modernName: { es: 'Ciudad de México', en: 'Mexico City' }, province: 'VIRREINATO DE NUEVA ESPAÑA', lat: 19.4326, lng: -99.1332, foundedYear: 1521, romanSince: 1535, untilYear: 1821, rank: { es: 'Capital de Nueva España (1535–1821)', en: 'Capital of New Spain (1535–1821)' }, summary: { es: 'Catedral Metropolitana, plaza mayor en damero y primera universidad americana (1551).', en: 'Metropolitan Cathedral, urban grid, and first university in the Americas.' } },
  { id: 'esc-lima', latinName: 'LIMA · CIUDAD DE LOS REYES', modernName: { es: 'Lima', en: 'Lima' }, province: 'VIRREINATO DEL PERÚ', lat: -12.0464, lng: -77.0428, foundedYear: 1535, romanSince: 1542, untilYear: 1824, rank: { es: 'Capital del Virreinato del Perú (1542–1824)', en: 'Capital of the Viceroyalty of Peru (1542–1824)' }, summary: { es: 'Sede virreinal sudamericana, Universidad de San Marcos (1551) y arquitectura barroca limeña.', en: 'South American viceregal capital and Baroque center.' } },
  { id: 'esc-bogota', latinName: 'SANTAFÉ DE BOGOTÁ · NUEVA GRANADA', modernName: { es: 'Bogotá', en: 'Bogotá' }, province: 'VIRREINATO DE NUEVA GRANADA', lat: 4.711, lng: -74.0721, foundedYear: 1538, romanSince: 1717, untilYear: 1819, rank: { es: 'Capital de Nueva Granada (1717–1819)', en: 'Capital of New Granada (1717–1819)' }, summary: { es: 'Cabeza del Virreinato de Nueva Granada junto al gran puerto fortificado de Cartagena de Indias.', en: 'Head of the Viceroyalty of New Granada.' } },
  { id: 'esc-madrid', latinName: 'MADRID · EL ESCORIAL', modernName: { es: 'Madrid y El Escorial', en: 'Madrid & El Escorial' }, province: 'CORTE IMPERIAL', lat: 40.4168, lng: -3.7038, foundedYear: 1561, romanSince: 1561, rank: { es: 'Capital de la Monarquía y de España', en: 'Capital of Spain' }, summary: { es: 'Monasterio de El Escorial, Museo del Prado, Hipódromo de la Zarzuela y Frontón Recoletos.', en: 'El Escorial, Prado Museum, Zarzuela Hippodrome, and Frontón Recoletos.' }, harqWorkId: 'el-escorial' },
  { id: 'esc-manila', latinName: 'MANILA · FILIPINAS', modernName: { es: 'Manila (Intramuros)', en: 'Manila (Intramuros)' }, province: 'INDIAS ORIENTALES ESPAÑOLAS', lat: 14.5896, lng: 120.9747, foundedYear: 1571, romanSince: 1571, untilYear: 1898, rank: { es: 'Capital española en Asia (1571–1898)', en: 'Spanish Asian capital (1571–1898)' }, summary: { es: 'Ciudad amurallada de Intramuros y cabecera asiática del Galeón de Manila hacia Acapulco.', en: 'Walled Intramuros and Asian terminus of the Manila Galleon.' } },
  { id: 'esc-buenos-aires', latinName: 'BUENOS AIRES · RÍO DE LA PLATA', modernName: { es: 'Buenos Aires', en: 'Buenos Aires' }, province: 'VIRREINATO DEL RÍO DE LA PLATA', lat: -34.6037, lng: -58.3816, foundedYear: 1580, romanSince: 1776, untilYear: 1816, rank: { es: 'Capital del Río de la Plata (1776–1816)', en: 'Capital of Río de la Plata (1776–1816)' }, summary: { es: 'Puerto atlántico meridional elevado a capital virreinal por Carlos III en 1776.', en: 'Southern Atlantic port raised to viceregal capital in 1776.' } },
  { id: 'esc-tetuan', latinName: 'TETUÁN · PROTECTORADO NORTE', modernName: { es: 'Tetuán', en: 'Tetouan' }, province: 'PROTECTORADO ESPAÑOL (1912–1956)', lat: 35.5785, lng: -5.3684, foundedYear: 1912, romanSince: 1912, untilYear: 1956, rank: { es: 'Capital del Protectorado Español en Marruecos', en: 'Capital of Spanish Morocco Protectorate' }, summary: { es: 'Ensanche hispano-marroquí de la Plaza Primo de Rivera junto a la medina andalusí (1912–1956).', en: 'Hispano-Moroccan Ensanche beside the historic medina (1912–1956).' } },
  { id: 'esc-el-aaiun', latinName: 'EL AAIÚN · SAGUIA EL-HAMRA', modernName: { es: 'El Aaiún / Villa Cisneros', en: 'Laayoune / Dakhla' }, province: 'ÁFRICA OCCIDENTAL ESPAÑOLA', lat: 27.1536, lng: -13.2033, foundedYear: 1884, romanSince: 1884, untilYear: 1975, rank: { es: 'Sáhara Español (1884–1975)', en: 'Spanish Sahara (1884–1975)' }, summary: { es: 'Establecimientos españoles en Río de Oro (1884) y Saguia el-Hamra (El Aaiún 1938) hasta 1975.', en: 'Spanish Saharan settlements from 1884 to 1975.' } },
  { id: 'esc-bilbao', latinName: 'BILBAO', modernName: { es: 'Bilbao', en: 'Bilbao' }, province: 'PAÍS VASCO', lat: 43.2687, lng: -2.934, foundedYear: 1300, romanSince: 1833, rank: { es: 'Regeneración urbana contemporánea', en: 'Contemporary urban icon' }, summary: { es: 'Museo Guggenheim Bilbao de Frank Gehry (1997).', en: 'Frank Gehry’s Guggenheim Museum (1997).' }, harqWorkId: 'guggenheim-bilbao' },
];

export function buildSpainRoutesGeoJSON(year: number): FeatureCollection<LineString> {
  const routes: { id: string; kind: 'via' | 'limes' | 'silk'; minYear: number; maxYear?: number; coords: [number, number][] }[] = [
    { id: 'es-route-via-augusta', kind: 'via', minYear: -218, coords: [[2.82, 42.43], [2.17, 41.38], [1.25, 41.12], [-0.37, 39.47], [-1.09, 38.86], [-4.78, 37.88], [-6.29, 36.53]] },
    { id: 'es-route-camino-santiago', kind: 'silk', minYear: 850, coords: [[-1.32, 43.0], [-1.64, 42.82], [-3.7, 42.34], [-5.57, 42.6], [-8.54, 42.88]] },
    { id: 'es-route-mediterraneo', kind: 'limes', minYear: 1238, maxYear: 1713, coords: [[-0.37, 39.47], [2.65, 39.57], [9.12, 39.22], [13.36, 38.12], [14.27, 40.85]] },
    { id: 'es-route-flota-indias-norte', kind: 'silk', minYear: 1492, maxYear: 1898, coords: [[-6.29, 36.53], [-15.43, 28.12], [-66.1, 18.46], [-82.36, 23.11], [-96.13, 19.17]] },
    { id: 'es-route-flota-indias-sur', kind: 'via', minYear: 1535, maxYear: 1824, coords: [[-66.1, 18.46], [-75.51, 10.39], [-79.52, 8.98], [-77.04, -12.04], [-71.6, -33.04]] },
    { id: 'es-route-galeon-manila', kind: 'limes', minYear: 1565, maxYear: 1815, coords: [[-99.89, 16.85], [-135.0, 14.5], [-178.0, 14.5]] },
    { id: 'es-route-africa-esp', kind: 'via', minYear: 1884, maxYear: 1975, coords: [[-6.29, 36.53], [-15.43, 28.12], [-10.17, 29.38], [-13.2, 27.15], [-15.93, 23.71], [8.78, 3.75]] },
  ];
  return {
    type: 'FeatureCollection',
    features: routes
      .filter((r) => r.minYear <= year && (r.maxYear == null || year <= r.maxYear))
      .map((r) => ({
        type: 'Feature',
        properties: { id: r.id, kind: r.kind },
        geometry: { type: 'LineString', coordinates: r.coords },
      })),
  };
}

export const SPAIN_HISTORICAL_WORLD: HistoricalWorldMeta = {
  id: 'espana',
  code: 'MVNDVS III',
  epigraphTitle: 'HISPANIA · ESPAÑA',
  title: {
    es: 'España · Imperio y Evolución',
    en: 'Spain · Empire & Evolution',
    fr: 'Espagne · Empire et Évolution',
    pt: 'Espanha · Império e Evolução',
    de: 'Spanien · Reich & Entwicklung',
    ar: 'إسبانيا · الإمبراطورية والتطور',
    zh: '西班牙 · 帝国与历史演变',
  },
  subtitle: {
    es: 'De Hispania a los Virreinatos, Protectorados y Hoy · 218 a.C.–2026',
    en: 'From Hispania to Viceroyalties, Protectorates & Today · 218 BC–2026',
  },
  spanLabel: '218 a.C.–2026',
  accent: '#A83226',
  accentHover: '#C24234',
  accentSoft: 'rgba(168,50,38,0.32)',
  accentBorder: '#F4A698',
  accentText: '#F4A698',
  primaryLegend: { es: 'España / Virreinatos / Colonias', en: 'Spain / Viceroyalties / Colonies' },
  secondaryLegend: { es: 'Unión Ibérica / Protectorados / Europa', en: 'Iberian Union / Protectorates / Europe' },
  peakAreaScale: 13.7,
  defaultExploreIndex: 6, // Imperio Global de los Austrias
  epochs: SPAIN_HISTORICAL_EPOCHS,
  majorCityIds: [
    'esc-valencia', 'esc-corduba', 'esc-merida', 'esc-toledo', 'esc-granada', 'esc-barcelona',
    'esc-madrid', 'esc-habana', 'esc-mexico', 'esc-lima', 'esc-bogota', 'esc-buenos-aires', 'esc-manila', 'esc-tetuan', 'esc-el-aaiun',
  ],
};

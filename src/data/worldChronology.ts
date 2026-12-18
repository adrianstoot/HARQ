import type { Feature, FeatureCollection, Polygon } from 'geojson';
import type { BilingualText } from '@/types/harq';

export type WorldEraSnapshotId =
  | 'present'
  | 'y1950'
  | 'y1900'
  | 'y1750'
  | 'y1550'
  | 'y1200'
  | 'y117'
  | 'y-400';

export interface WorldEraPolity {
  id: string;
  name: BilingualText;
  labelLat: number;
  labelLng: number;
  fill: string;
  border: string;
  polygons: [number, number][][];
}

export interface WorldEraSnapshot {
  id: WorldEraSnapshotId;
  year: number;
  /** Maximum archive work yearSort visible on the synchronized 360° globe */
  maxWorkYear: number;
  shortLabel: BilingualText;
  title: BilingualText;
  dateBadge: BilingualText;
  summary: BilingualText;
  accent: string;
  realms: WorldEraPolity[];
}

const t = (es: string, en: string): BilingualText => ({ es, en });

export const WORLD_ERA_SNAPSHOTS: WorldEraSnapshot[] = [
  {
    id: 'present',
    year: 2026,
    maxWorkYear: 3000,
    shortLabel: t('Hoy · 2026', 'Today · 2026'),
    title: t('Mundo Contemporáneo (2026)', 'Contemporary World (2026)'),
    dateBadge: t('SIGLO XXI', '21ST CENTURY'),
    summary: t(
      'Fronteras internacionales actuales y catálogo completo de obras arquitectónicas de toda la historia.',
      'Modern national borders with the entire global catalog of architectural works.',
    ),
    accent: '#38bdf8',
    realms: [],
  },
  {
    id: 'y1950',
    year: 1950,
    maxWorkYear: 1960,
    shortLabel: t('1950 · s. XX', '1950 · 20th c.'),
    title: t('Mundo de 1950 · Guerra Fría y Movimiento Moderno', 'World of 1950 · Cold War & Modern Movement'),
    dateBadge: t('1950 d.C.', '1950 AD'),
    summary: t(
      'URSS, Bloque Occidental, inicio de la descolonización de Asia/África y consagración de Le Corbusier, Mies y Wright.',
      'USSR, Western bloc, start of decolonization, and golden age of Le Corbusier, Mies, and Wright.',
    ),
    accent: '#60a5fa',
    realms: [
      {
        id: 'w1950-ussr', name: t('URSS · BLOQUE SOVIÉTICO', 'USSR · SOVIET BLOC'), labelLat: 60, labelLng: 82, fill: '#b91c1c', border: '#fca5a5',
        polygons: [[[20, 54], [30, 69], [165, 68], [142, 46], [85, 45], [55, 40], [38, 44], [24, 48], [20, 54]]],
      },
      {
        id: 'w1950-usa', name: t('ESTADOS UNIDOS', 'UNITED STATES'), labelLat: 39, labelLng: -98, fill: '#1d4ed8', border: '#93c5fd',
        polygons: [[[-124, 49], [-68, 46], [-80, 26], [-97, 26], [-117, 32], [-124, 49]]],
      },
      {
        id: 'w1950-w-eu', name: t('EUROPA OCCIDENTAL', 'WESTERN EUROPE'), labelLat: 47, labelLng: 4, fill: '#2563eb', border: '#bfdbfe',
        polygons: [[[-9, 37], [-9, 43], [-5, 55], [10, 54], [14, 45], [16, 38], [3, 42], [-5, 36], [-9, 37]]],
      },
      {
        id: 'w1950-prc', name: t('REPÚBLICA POPULAR CHINA', 'PEOPLE’S REP. OF CHINA'), labelLat: 35, labelLng: 104, fill: '#dc2626', border: '#fecaca',
        polygons: [[[76, 38], [122, 49], [121, 22], [100, 22], [82, 30], [76, 38]]],
      },
      {
        id: 'w1950-fr-af', name: t('ÁFRICA FRANCESA (AOF/MAGREB)', 'FRENCH AFRICA'), labelLat: 21, labelLng: 2, fill: '#1e40af', border: '#93c5fd',
        polygons: [[[-17, 15], [-7, 34], [10, 37], [22, 16], [16, 4], [-8, 5], [-17, 15]]],
      },
      {
        id: 'w1950-india', name: t('INDIA INDEPENDIENTE', 'INDEPENDENT INDIA'), labelLat: 22, labelLng: 79, fill: '#d97706', border: '#fde68a',
        polygons: [[[69, 24], [78, 8], [89, 22], [94, 27], [76, 34], [69, 24]]],
      },
    ],
  },
  {
    id: 'y1900',
    year: 1900,
    maxWorkYear: 1914,
    shortLabel: t('1900 · Imperios', '1900 · Empires'),
    title: t('Mundo de 1900 · Era de los Grandes Imperios', 'World of 1900 · Age of Global Empires'),
    dateBadge: t('1900 d.C.', '1900 AD'),
    summary: t(
      'Imperios Británico, Francés, Ruso, Austrohúngaro, Otomano y Dinastía Qing; apogeo del hierro, acero y Modernismo (Gaudí, Eiffel).',
      'British, French, Russian, Austro-Hungarian, Ottoman & Qing Empires; age of iron, steel, and Art Nouveau.',
    ),
    accent: '#f59e0b',
    realms: [
      {
        id: 'w1900-uk', name: t('IMPERIO BRITÁNICO', 'BRITISH EMPIRE'), labelLat: 23, labelLng: 79, fill: '#b81d3a', border: '#fda4af',
        polygons: [
          [[-6, 50], [2, 53], [-5, 58], [-10, 52], [-6, 50]],
          [[-135, 62], [-60, 47], [-85, 43], [-123, 49], [-135, 62]],
          [[67, 25], [77, 8], [97, 17], [92, 28], [73, 35], [67, 25]],
          [[114, -22], [142, -11], [153, -30], [138, -35], [115, -34], [114, -22]],
          [[25, 31], [35, 31], [38, 12], [32, -33], [18, -34], [24, 15], [25, 31]],
        ],
      },
      {
        id: 'w1900-fr', name: t('IMPERIO FRANCÉS', 'FRENCH EMPIRE'), labelLat: 23, labelLng: 2, fill: '#1e4e9c', border: '#93c5fd',
        polygons: [
          [[-4, 48], [8, 49], [7, 43], [-2, 43], [-4, 48]],
          [[-17, 15], [-2, 35], [11, 37], [22, 16], [10, 4], [-10, 5], [-17, 15]],
          [[101, 20], [108, 21], [108, 10], [102, 11], [101, 20]],
        ],
      },
      {
        id: 'w1900-rus', name: t('IMPERIO RUSO', 'RUSSIAN EMPIRE'), labelLat: 58, labelLng: 74, fill: '#15803d', border: '#86efac',
        polygons: [[[20, 54], [30, 69], [160, 67], [135, 44], [75, 41], [44, 41], [23, 50], [20, 54]]],
      },
      {
        id: 'w1900-ott', name: t('IMPERIO OTOMANO', 'OTTOMAN EMPIRE'), labelLat: 36, labelLng: 35, fill: '#0f766e', border: '#5eead4',
        polygons: [[[20, 42], [44, 40], [48, 30], [39, 21], [34, 31], [26, 37], [20, 42]]],
      },
      {
        id: 'w1900-qing', name: t('DINASTÍA QING', 'QING DYNASTY'), labelLat: 36, labelLng: 105, fill: '#ca8a04', border: '#fde047',
        polygons: [[[76, 39], [126, 51], [121, 22], [100, 22], [80, 30], [76, 39]]],
      },
      {
        id: 'w1900-ah', name: t('IMPERIO AUSTROHÚNGARO Y ALEMÁN', 'GERMAN & AUSTRO-HUNGARIAN EMPIRES'), labelLat: 49, labelLng: 14, fill: '#475569', border: '#cbd5e1',
        polygons: [[[6, 54], [22, 54], [25, 45], [13, 45], [6, 48], [6, 54]]],
      },
    ],
  },
  {
    id: 'y1750',
    year: 1750,
    maxWorkYear: 1800,
    shortLabel: t('1750 · s. XVIII', '1750 · 18th c.'),
    title: t('Mundo de 1750 · Ilustración e Imperios Virreinales', 'World of 1750 · Enlightenment & Viceregal Empires'),
    dateBadge: t('1750 d.C.', '1750 AD'),
    summary: t(
      'Virreinatos de España en toda América, Nueva Francia, Imperio Otomano, Persia Afshárida, Dinastía Qing y arquitectura Barroca y Neoclásica.',
      'Spanish Viceroyalties across the Americas, New France, Ottoman Empire, Qing Dynasty, and Baroque–Neoclassical masterpieces.',
    ),
    accent: '#e11d48',
    realms: [
      {
        id: 'w1750-es', name: t('IMPERIO ESPAÑOL', 'SPANISH EMPIRE'), labelLat: 12, labelLng: -78, fill: '#b91c1c', border: '#fca5a5',
        polygons: [
          [[-9, 43], [3, 42], [-1, 37], [-6, 36], [-9, 43]],
          [[-122, 38], [-94, 30], [-78, 9], [-72, -36], [-66, -24], [-70, 11], [-104, 24], [-122, 38]],
        ],
      },
      {
        id: 'w1750-pt', name: t('IMPERIO PORTUGUÉS · BRASIL', 'PORTUGUESE BRAZIL'), labelLat: -11, labelLng: -51, fill: '#059669', border: '#6ee7b7',
        polygons: [[[-68, -2], [-35, -6], [-48, -28], [-60, -18], [-68, -2]]],
      },
      {
        id: 'w1750-fr', name: t('FRANCIA Y NUEVA FRANCIA', 'FRANCE & NEW FRANCE'), labelLat: 44, labelLng: -84, fill: '#2563eb', border: '#93c5fd',
        polygons: [[[-98, 30], [-86, 34], [-62, 47], [-86, 51], [-102, 46], [-98, 30]]],
      },
      {
        id: 'w1750-ott', name: t('IMPERIO OTOMANO', 'OTTOMAN EMPIRE'), labelLat: 36, labelLng: 30, fill: '#0f766e', border: '#5eead4',
        polygons: [[[14, 45], [44, 41], [47, 30], [34, 24], [11, 33], [14, 45]]],
      },
      {
        id: 'w1750-qing', name: t('IMPERIO QING', 'QING EMPIRE'), labelLat: 36, labelLng: 106, fill: '#ca8a04', border: '#fde047',
        polygons: [[[76, 40], [126, 51], [121, 22], [100, 22], [80, 30], [76, 40]]],
      },
      {
        id: 'w1750-ma', name: t('SULTANATO ALAUITA (MARRUECOS)', 'ALAWITE MOROCCO'), labelLat: 32, labelLng: -6, fill: '#1c6b53', border: '#7adbb8',
        polygons: [[[-12, 28], [-6, 36], [-2, 35], [-2, 31], [-12, 28]]],
      },
    ],
  },
  {
    id: 'y1550',
    year: 1550,
    maxWorkYear: 1600,
    shortLabel: t('1550 · Renacimiento', '1550 · Renaissance'),
    title: t('Mundo de 1550 · Renacimiento, Otomanos, Ming y Mogoles', 'World of 1550 · Renaissance, Ottomans, Ming & Mughals'),
    dateBadge: t('1550 d.C.', '1550 AD'),
    summary: t(
      'Carlos V y Felipe II (El Escorial), Solimán el Magnífico y Mimar Sinan en Estambul, Dinastía Ming, Imperio Safávida en Irán y Saadíes en Marruecos.',
      'Habsburg Spain, Suleiman & Mimar Sinan in Istanbul, Ming China, Safavid Persia, and Saadian Morocco.',
    ),
    accent: '#d4b887',
    realms: [
      {
        id: 'w1550-hab', name: t('MONARQUÍA HISPÁNICA (AUSTRIAS)', 'HABSBURG EMPIRE'), labelLat: 40, labelLng: -3, fill: '#b91c1c', border: '#f5b878',
        polygons: [[[-9, 43], [3, 42], [-1, 37], [-6, 36], [-9, 43]], [[7, 46], [16, 46], [18, 38], [12, 41], [7, 46]]],
      },
      {
        id: 'w1550-ott', name: t('IMPERIO OTOMANO · SOLIMÁN', 'OTTOMAN EMPIRE · SULEIMAN'), labelLat: 38, labelLng: 32, fill: '#0f766e', border: '#5eead4',
        polygons: [[[16, 47], [44, 41], [47, 30], [33, 24], [12, 33], [16, 47]]],
      },
      {
        id: 'w1550-saf', name: t('IMPERIO SAFÁVIDA (PERSIA)', 'SAFAVID PERSIA'), labelLat: 33, labelLng: 53, fill: '#7e22ce', border: '#d8b4fe',
        polygons: [[[45, 40], [63, 37], [60, 26], [48, 30], [45, 40]]],
      },
      {
        id: 'w1550-mughal', name: t('IMPERIO MOGOL', 'MUGHAL EMPIRE'), labelLat: 27, labelLng: 77, fill: '#15803d', border: '#86efac',
        polygons: [[[68, 34], [86, 26], [82, 20], [70, 22], [68, 34]]],
      },
      {
        id: 'w1550-ming', name: t('DINASTÍA MING', 'MING DYNASTY'), labelLat: 33, labelLng: 112, fill: '#b45309', border: '#fde68a',
        polygons: [[[100, 40], [124, 41], [120, 22], [102, 22], [100, 40]]],
      },
      {
        id: 'w1550-saadi', name: t('MARRUECOS SAADÍ', 'SAADIAN MOROCCO'), labelLat: 32, labelLng: -6, fill: '#1c6b53', border: '#7adbb8',
        polygons: [[[-11, 28], [-6, 36], [-2, 35], [-2, 31], [-11, 28]]],
      },
    ],
  },
  {
    id: 'y1200',
    year: 1200,
    maxWorkYear: 1450,
    shortLabel: t('1200 · Edad Media', '1200 · Middle Ages'),
    title: t('Mundo de 1200 · Catedrales Góticas, Almohades, Bizancio y Angkor', 'World of 1200 · Gothic Europe, Almohads, Byzantium & Angkor'),
    dateBadge: t('1200 d.C.', '1200 AD'),
    summary: t(
      'Califato Almohade (Rabat, Sevilla, Marrakech), Europa de las catedrales góticas, Bizancio, Sultanato Ayubí, Dinastía Song e Imperio Jemer.',
      'Almohad Caliphate, Gothic cathedral builders, Byzantium, Ayyubids, Song China, and Khmer Empire.',
    ),
    accent: '#c084fc',
    realms: [
      {
        id: 'w1200-alm', name: t('CALIFATO ALMOHADE', 'ALMOHAD CALIPHATE'), labelLat: 35, labelLng: -3, fill: '#1c6b53', border: '#7adbb8',
        polygons: [[[-10, 29], [-6, 36], [11, 37], [12, 32], [-2, 31], [-10, 29]], [[-9, 37], [-1, 39], [-1, 37], [-6, 36], [-9, 37]]],
      },
      {
        id: 'w1200-eu', name: t('REINOS CRISTIANOS Y SACRO IMPERIO', 'CHRISTENDOM & HOLY ROMAN EMPIRE'), labelLat: 48, labelLng: 8, fill: '#4338ca', border: '#a5b4fc',
        polygons: [[[-6, 54], [18, 54], [18, 42], [-9, 43], [-6, 54]]],
      },
      {
        id: 'w1200-byz', name: t('IMPERIO BIZANTINO', 'BYZANTINE EMPIRE'), labelLat: 40, labelLng: 25, fill: '#a16207', border: '#fde047',
        polygons: [[[19, 43], [32, 41], [30, 36], [22, 36], [19, 43]]],
      },
      {
        id: 'w1200-ayy', name: t('SULTANATO AYUBÍ', 'AYYUBID SULTANATE'), labelLat: 29, labelLng: 34, fill: '#0d9488', border: '#99f6e4',
        polygons: [[[26, 31], [39, 37], [40, 25], [30, 24], [26, 31]]],
      },
      {
        id: 'w1200-song', name: t('DINASTÍA SONG', 'SONG DYNASTY'), labelLat: 29, labelLng: 113, fill: '#be123c', border: '#fda4af',
        polygons: [[[102, 34], [121, 33], [118, 22], [104, 22], [102, 34]]],
      },
      {
        id: 'w1200-khmer', name: t('IMPERIO JEMER · ANGKOR', 'KHMER EMPIRE · ANGKOR'), labelLat: 14, labelLng: 104, fill: '#d97706', border: '#fed7aa',
        polygons: [[[99, 17], [108, 16], [106, 10], [100, 12], [99, 17]]],
      },
    ],
  },
  {
    id: 'y117',
    year: 117,
    maxWorkYear: 476,
    shortLabel: t('117 d.C. · Roma', '117 AD · Rome'),
    title: t('Mundo del 117 d.C. · Roma, Partia, Kushán y Dinastía Han', 'World of 117 AD · Rome, Parthia, Kushan & Han China'),
    dateBadge: t('CXVII d.C.', '117 AD'),
    summary: t(
      'Eurasia conectada por la Ruta de la Seda: Imperio Romano bajo Trajano/Adriano, Imperio Parto, Imperio Kushán y Dinastía Han.',
      'Silk Road Eurasia: Trajanic Roman Empire, Parthian Empire, Kushan Empire, and Eastern Han Dynasty.',
    ),
    accent: '#a62b3e',
    realms: [
      {
        id: 'w117-rom', name: t('IMPERIVM ROMANVM', 'ROMAN EMPIRE'), labelLat: 40, labelLng: 13, fill: '#a62b3e', border: '#f4a3b1',
        polygons: [[[-9, 37], [-9, 43], [-4, 55], [8, 52], [27, 46], [42, 40], [45, 31], [34, 24], [10, 33], [-7, 34], [-9, 37]]],
      },
      {
        id: 'w117-par', name: t('IMPERIO PARTO', 'PARTHIAN EMPIRE'), labelLat: 34, labelLng: 53, fill: '#7c3aed', border: '#ddd6fe',
        polygons: [[[45, 38], [62, 38], [60, 26], [47, 30], [45, 38]]],
      },
      {
        id: 'w117-kush', name: t('IMPERIO KUSHÁN', 'KUSHAN EMPIRE'), labelLat: 31, labelLng: 72, fill: '#b45309', border: '#fde68a',
        polygons: [[[63, 38], [79, 32], [81, 25], [68, 25], [63, 38]]],
      },
      {
        id: 'w117-han', name: t('DINASTÍA HAN', 'HAN DYNASTY'), labelLat: 34, labelLng: 109, fill: '#b91c1c', border: '#fca5a5',
        polygons: [[[96, 41], [123, 41], [118, 22], [102, 22], [96, 41]]],
      },
    ],
  },
  {
    id: 'y-400',
    year: -400,
    maxWorkYear: -30,
    shortLabel: t('400 a.C. · Antigüedad', '400 BC · Antiquity'),
    title: t('Mundo del 400 a.C. · Grecia Clásica, Persia Aqueménida y Cartago', 'World of 400 BC · Classical Greece, Achaemenid Persia & Carthage'),
    dateBadge: t('400 a.C.', '400 BC'),
    summary: t(
      'Acrópolis de Atenas, Persépolis aqueménida, Cartago púnica, Reino de Egipto y pirámides milenarias — solo aparecen las obras que ya existían en la Antigüedad.',
      'Athenian Acropolis, Achaemenid Persepolis, Carthage, and Egypt — only monuments already built in Antiquity appear on the globe.',
    ),
    accent: '#8fc5e8',
    realms: [
      {
        id: 'w-400-gr', name: t('HELLAS · POLIS GRIEGAS', 'CLASSICAL GREECE'), labelLat: 38.5, labelLng: 23.5, fill: '#2563eb', border: '#93c5fd',
        polygons: [[[19, 41], [27, 41], [27, 36], [21, 36], [19, 41]]],
      },
      {
        id: 'w-400-per', name: t('IMPERIO PERSA AQUEMÉNIDA', 'ACHAEMENID PERSIAN EMPIRE'), labelLat: 33, labelLng: 48, fill: '#9333ea', border: '#e9d5ff',
        polygons: [[[27, 41], [44, 41], [69, 38], [70, 25], [50, 29], [34, 24], [25, 31], [35, 36], [27, 41]]],
      },
      {
        id: 'w-400-car', name: t('CARTAGO PÚNICA', 'CARTHAGE'), labelLat: 36, labelLng: 9, fill: '#c2410c', border: '#fdba74',
        polygons: [[[-6, 36], [12, 37], [15, 32], [8, 33], [-6, 35], [-6, 36]]],
      },
      {
        id: 'w-400-zh', name: t('REINOS COMBATIENTES (CHINA)', 'WARRING STATES (CHINA)'), labelLat: 34, labelLng: 112, fill: '#dc2626', border: '#fca5a5',
        polygons: [[[104, 40], [121, 39], [119, 27], [105, 28], [104, 40]]],
      },
    ],
  },
];

export function buildWorldEraGeoJSON(snapshot: WorldEraSnapshot): FeatureCollection<Polygon> {
  const features: Feature<Polygon>[] = [];
  for (const realm of snapshot.realms) {
    for (const ring of realm.polygons) {
      features.push({
        type: 'Feature',
        properties: {
          id: realm.id,
          fill: realm.fill,
          border: realm.border,
        },
        geometry: { type: 'Polygon', coordinates: [ring] },
      });
    }
  }
  return { type: 'FeatureCollection', features };
}

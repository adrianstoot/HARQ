import { V51_CITIES } from './v51Cities';
import type { BilingualText } from '@/types/harq';

export type EpistemicStatus = 'documentado' | 'reconstruido' | 'especulativo' | 'pendiente';

export type V5LicenseStatus = 'verified' | 'pending_license' | 'non_commercial' | 'blocked_sketchfab';

export interface V5OfflinedLandmark {
  qid: string;
  name: string;
  lat: number;
  lng: number;
  heading: number;
  triangles: number;
  license: string;
  rightsStatus: 'public_domain' | 'protected' | string;
  rightsBuilt: number | string | null;
  rightsNote: string;
  authors: string[];
  sourcesCount: number;
  sourcesTitles: string[];
  notes: string;
  origBytes: number;
  bytes: number;
  compressed: boolean;
  previewBytes: number;
  modelPath: string;
  previewPath: string | null;
  harqWorkId: string | null;
  harqWorkTitle: string | null;
  relatedOnly?: boolean;
  harqHas3D: boolean;
  conflictDistanceM: number | null;
  conflictReason: 'none' | 'id_name' | 'proximity';
  qualityTier: 'alta' | 'media' | 'ligera';
  desmontable?: boolean;
}

export interface V5WalkableCity {
  id: string;
  name: BilingualText;
  eraLabel: BilingualText;
  year: number;
  lat: number;
  lng: number;
  zoomTrigger: number;
  streetZoom: number;
  pitch: number;
  bearing: number;
  author: string;
  license: string;
  licenseStatus: V5LicenseStatus;
  epistemicStatus: EpistemicStatus;
  bundleUrl: string | null;
  bytes?: number;
  qualityTier?: 'alta' | 'media' | 'ligera';
  bundleMB: number;
  ready: boolean;
  controls: BilingualText;
  honestNote: BilingualText;
  previewImage?: string;
}

export interface V5AncientModernPair {
  id: string;
  city: BilingualText;
  ancientTitle: BilingualText;
  modernTitle: BilingualText;
  ancientYear: number;
  modernYear: number;
  lat: number;
  lng: number;
  zoom: number;
  pitch: number;
  epistemicStatus: EpistemicStatus;
  epistemicNote: BilingualText;
  walkableCityId?: string;
  offlinedQid?: string;
  harqWorkId?: string;
  ancientPreview?: string;
  modernPreview?: string;
  photoCredit?: string;
  keyFacts: Array<{ label: BilingualText; ancient: BilingualText; modern: BilingualText }>;
}

export interface V5PendingAsset {
  id: string;
  name: string;
  category: 'ciudad' | 'obra' | 'atlas' | 'referencia';
  sourceRepo: string;
  author: string;
  zipMB: number;
  rawMB: number;
  licenseFound: string;
  status: V5LicenseStatus | 'reference_only';
  reason: BilingualText;
  nextStep: BilingualText;
}

export const V5_WALKABLE_CITIES: V5WalkableCity[] = [
  {
    id: 'alexandria',
    name: { es: 'Alejandría · Mouseion (250 a.C.)', en: 'Alexandria · Mouseion (250 BCE)' },
    eraLabel: { es: 'Ptolemaica · c. 250 a.C.', en: 'Ptolemaic · c. 250 BCE' },
    year: -250,
    lat: 31.2001,
    lng: 29.9187,
    zoomTrigger: 14.2,
    streetZoom: 16.4,
    pitch: 62,
    bearing: -24,
    author: 'Ethan Mollick',
    license: 'MIT',
    licenseStatus: 'verified',
    epistemicStatus: 'especulativo',
    bundleUrl: 'assets/v5/cities/alexandria/index.html',
    bundleMB: 1.33, bytes: 1390146, qualityTier: 'ligera',
    ready: true,
    controls: { es: 'WASD / Flechas · Ratón · Táctil', en: 'WASD / Arrows · Mouse · Touch' },
    honestNote: {
      es: 'Interpretación urbana basada en fuentes sobre un distrito helenístico y el Mouseion (~250 a.C.), NO plano excavado ni catálogo recuperado.',
      en: 'Source-led interpretation of a Hellenistic district and Mouseion (~250 BCE), NOT an excavated street plan or recovered catalogue.',
    },
  },
  {
    id: 'kowloon-1989',
    name: { es: 'Kowloon Walled City (1989)', en: 'Kowloon Walled City (1989)' },
    eraLabel: { es: 'Hong Kong · 1950–1995', en: 'Hong Kong · 1950–1995' },
    year: 1989,
    lat: 22.3321,
    lng: 114.1904,
    zoomTrigger: 14.4,
    streetZoom: 16.8,
    pitch: 64,
    bearing: 32,
    author: 'Daniil Malai (danyiimp)',
    license: 'MIT',
    licenseStatus: 'verified',
    epistemicStatus: 'reconstruido',
    bundleUrl: 'assets/v5/cities/kowloon/index.html',
    bundleMB: 5.07, bytes: 5316708, qualityTier: 'media',
    ready: true,
    controls: { es: 'E caminar · WASD · Ratón · Táctil', en: 'E walk · WASD · Mouse · Touch' },
    honestNote: {
      es: 'Reconstrucción procedural en Three.js de la ciudad amurallada de Kowloon (1989) y callejones interiores antes de su demolición (1993–1995).',
      en: 'Procedural Three.js reconstruction of Kowloon Walled City (1989) and interior lanes prior to demolition (1993–1995).',
    },
  },
  {
    id: 'forbidden-city',
    name: { es: 'Pekín · Ciudad Prohibida', en: 'Beijing · Forbidden City' },
    eraLabel: { es: 'Ming / Qing · 1420–1911', en: 'Ming / Qing · 1420–1911' },
    year: 1420,
    lat: 39.9163,
    lng: 116.3972,
    zoomTrigger: 14.2,
    streetZoom: 16.2,
    pitch: 58,
    bearing: 0,
    author: 'Keye (@keyelifeai)',
    license: 'MIT',
    licenseStatus: 'verified',
    epistemicStatus: 'reconstruido',
    bundleUrl: 'assets/v5/cities/forbidden-city/index.html',
    bundleMB: 7.29, bytes: 7644340, qualityTier: 'media',
    ready: true,
    controls: { es: 'WASD · Arrastra para mirar · 13 destinos', en: 'WASD or arrows to walk · drag to look · 13 stops' },
    honestNote: {
      es: 'Visita arquitectónica en inglés por el eje imperial. Reconstrucción estilizada y abreviada, sin personajes.',
      en: 'Architectural walk along the imperial axis from Meridian Gate to the Imperial Garden. Stylized reconstruction with shortened distances.',
    },
    previewImage: 'assets/v5/offlined/previews/Q80290.jpg',
  },
  {
    id: 'manhattan',
    name: { es: 'Manhattan', en: 'Manhattan' },
    eraLabel: { es: 'Nueva York · OSM actual', en: 'New York · Current OSM' },
    year: 2026,
    lat: 40.7336,
    lng: -74.006,
    zoomTrigger: 14.0,
    streetZoom: 16.0,
    pitch: 62,
    bearing: -18,
    author: 'manhattan-free-roam authors',
    license: 'MIT (código) · CC BY 4.0 (modelos Tripo) · CC0 (ambientCG) · ODbL (OSM)',
    licenseStatus: 'verified',
    epistemicStatus: 'documentado',
    bundleUrl: 'assets/v5/cities/manhattan/index.html',
    bundleMB: 46.57, bytes: 48835795, qualityTier: 'alta',
    ready: true,
    controls: { es: 'WASD · Ratón · Bici / Vuelo', en: 'WASD · Mouse · Bike / Fly' },
    honestNote: {
      es: 'Paquete adelgazado sin carpeta xmas (148 MB eliminados) ni docs (76 MB). Base OSM real con licencias ODbL/CC0/CC BY 4.0 documentadas.',
      en: 'Slimmed package with xmas (148 MB) and docs (76 MB) removed. Real OSM footprint with ODbL/CC0/CC BY 4.0 licenses documented.',
    },
  },
  ...V51_CITIES,
];

const historicalScenes = new Set(['alexandria', 'kowloon-1989']);
export const V5_CURRENT_CITIES = V5_WALKABLE_CITIES.filter(city => city.ready && !historicalScenes.has(city.id));

export const V5_ANCIENT_MODERN_PAIRS: V5AncientModernPair[] = [
  {
    id: 'athens-406',
    modernPreview: 'assets/works/parthenon.jpg',
    city: { es: 'Atenas', en: 'Athens' },
    ancientTitle: { es: 'Atenas · 406 a.C.', en: 'Athens · 406 BCE' },
    modernTitle: { es: 'Atenas', en: 'Athens' },
    ancientYear: -406,
    modernYear: 2026,
    lat: 37.9715,
    lng: 23.7257,
    zoom: 15.6,
    pitch: 58,
    epistemicStatus: 'reconstruido',
    epistemicNote: {
      es: 'El Partenón conservado se puede comparar con el estudio de su estructura y sus proporciones.',
      en: 'Compare the surviving Parthenon with a study of its structure and proportions.',
    },
    offlinedQid: 'Q10288',
    harqWorkId: 'partenon',
    ancientPreview: 'assets/v5/offlined/previews/Q10288.jpg',
    keyFacts: [
      {
        label: { es: 'Estructura dominante', en: 'Dominant structure' },
        ancient: { es: 'Partenón policromado + Estatua crisoelefantina', en: 'Polychrome Parthenon + Chryselephantine statue' },
        modern: { es: 'Anastilosis arqueológica (Servicio Acrópolis)', en: 'Archaeological anastylosis (Acropolis Service)' },
      },
      {
        label: { es: 'Trama urbana', en: 'Urban fabric' },
        ancient: { es: 'Ágora, Vía Panatenaica y muralla de Temístocles', en: 'Agora, Panathenaic Way & Themistoclean Wall' },
        modern: { es: 'Plaka, Monastiraki y densa malla s. XX', en: 'Plaka, Monastiraki & dense 20th-century grid' },
      },
    ],
  },
  {
    id: 'alexandria-250',
    ancientPreview: 'assets/v5/cities/alexandria/alexandria-city.jpg',
    modernPreview: 'assets/v5/comparison/alexandria.jpg',
    photoCredit: 'Bibliotheca Alexandrina · Mahmoud Saaid · CC BY 2.5',
    city: { es: 'Alejandría', en: 'Alexandria' },
    ancientTitle: { es: 'Alejandría · c. 250 a.C.', en: 'Alexandria · c. 250 BCE' },
    modernTitle: { es: 'Alejandría', en: 'Alexandria' },
    ancientYear: -250,
    modernYear: 2026,
    lat: 31.2001,
    lng: 29.9187,
    zoom: 15.2,
    pitch: 56,
    epistemicStatus: 'especulativo',
    epistemicNote: {
      es: 'El Mouseion y la Biblioteca de 250 a.C. son una interpretación helenística basada en fuentes antiguas (Estrabón, etc.), NO un plano arqueológico excavado.',
      en: 'The 250 BCE Mouseion and Library are a source-led Hellenistic interpretation, NOT an excavated archaeological plan.',
    },
    walkableCityId: 'alexandria',
    keyFacts: [
      {
        label: { es: 'Eje urbano', en: 'Urban axis' },
        ancient: { es: 'Calle Canópica hipodámica y muelles ptolemaicos', en: 'Hippodamian Canopic street & Ptolemaic quays' },
        modern: { es: 'Corniche costera y Bibliotheca Alexandrina (2002)', en: 'Coastal Corniche & Bibliotheca Alexandrina (2002)' },
      },
      {
        label: { es: 'Estado', en: 'Evidence status' },
        ancient: { es: 'Especulativo (modelo fuente MIT)', en: 'Speculative (source-led MIT model)' },
        modern: { es: 'Documentado (coordenadas reales)', en: 'Documented (real coordinates)' },
      },
    ],
  },
  {
    id: 'babylon-575', walkableCityId: 'gardens', harqWorkId: 'jardines-babilonia',
    ancientPreview: 'assets/miniatures3d/jardines-babilonia.webp',
    modernPreview: 'assets/v5/comparison/babylon.jpg',
    photoCredit: 'Babylon Walls · Qayssar B. Hussein · CC BY-SA 4.0',
    city: { es: 'Babilonia', en: 'Babylon' },
    ancientTitle: { es: 'Babilonia · 575 a.C.', en: 'Babylon · 575 BCE' },
    modernTitle: { es: 'Hillah / Sitio arqueológico', en: 'Hillah / Archaeological site' },
    ancientYear: -575,
    modernYear: 2026,
    lat: 32.5425,
    lng: 44.4211,
    zoom: 14.8,
    pitch: 52,
    epistemicStatus: 'especulativo',
    epistemicNote: {
      es: 'Hipótesis de los Jardines Colgantes. Su ubicación y su forma siguen en discusión.',
      en: 'An interpretation of the Hanging Gardens. Their location and form remain disputed.',
    },
    keyFacts: [
      {
        label: { es: 'Hito principal', en: 'Main landmark' },
        ancient: { es: 'Jardines Colgantes', en: 'Hanging Gardens' },
        modern: { es: 'Ruinas UNESCO + reconstrucción s. XX en sitio', en: 'UNESCO ruins + 20th-century site reconstruction' },
      },
      {
        label: { es: 'Evidencia', en: 'Evidence' },
        ancient: { es: 'Hipótesis', en: 'Hypothesis' },
        modern: { es: 'Documentado', en: 'Documented' },
      },
    ],
  },
  {
    id: 'constantinople-1150',
    modernPreview: 'assets/works/hagia-sophia.jpg',
    city: { es: 'Constantinopla / Estambul', en: 'Constantinople / Istanbul' },
    ancientTitle: { es: 'Constantinopla · 1150 d.C.', en: 'Constantinople · 1150 CE' },
    modernTitle: { es: 'Estambul (Sultanahmet)', en: 'Istanbul (Sultanahmet)' },
    ancientYear: 1150,
    modernYear: 2026,
    lat: 41.0086,
    lng: 28.9802,
    zoom: 15.6,
    pitch: 58,
    epistemicStatus: 'reconstruido',
    epistemicNote: {
      es: 'Santa Sofía permite comparar la cúpula y sus apoyos con las transformaciones del conjunto conservado.',
      en: 'Study Hagia Sophia’s dome and its supports alongside the changes to the surviving complex.',
    },
    offlinedQid: 'Q12506',
    harqWorkId: 'santa-sofia',
    ancientPreview: 'assets/v5/offlined/previews/Q12506.jpg',
    keyFacts: [
      {
        label: { es: 'Eje cívico', en: 'Civic spine' },
        ancient: { es: 'La Mese, Augustaion y Gran Palacio', en: 'The Mese, Augustaion & Great Palace' },
        modern: { es: 'Plaza de Sultanahmet y Mezquita Azul frente a Santa Sofía', en: 'Sultanahmet Square & Blue Mosque facing Hagia Sophia' },
      },
      {
        label: { es: 'Transformación', en: 'Transformation' },
        ancient: { es: 'Basílica bizantina sin minaretes', en: 'Byzantine basilica without minarets' },
        modern: { es: 'Cuatro minaretes otomanos añadidos (s. XV–XVI)', en: 'Four Ottoman minarets added (15th–16th c.)' },
      },
    ],
  },
  {
    id: 'giza-2560',
    modernPreview: 'assets/works/piramide-guiza.jpg',
    harqWorkId: 'piramide-guiza',
    city: { es: 'Guiza', en: 'Giza' },
    ancientTitle: { es: 'Meseta de Guiza · 2560 a.C.', en: 'Giza Plateau · 2560 BCE' },
    modernTitle: { es: 'Giza / Gran El Cairo', en: 'Giza / Greater Cairo' },
    ancientYear: -2560,
    modernYear: 2026,
    lat: 29.9792,
    lng: 31.1342,
    zoom: 15.2,
    pitch: 58,
    epistemicStatus: 'documentado',
    epistemicNote: {
      es: 'El modelo permite estudiar las pirámides y la Esfinge sobre el relieve. Representa sus restos conservados y reúne varias épocas. El visor permite cortar y separar las piezas.',
      en: 'Study the pyramids and Sphinx on the plateau. The model shows surviving structures from several periods. Open the viewer to cut and separate the parts.',
    },
    offlinedQid: 'Q37200',
    ancientPreview: 'assets/v5/offlined/previews/Q37200.jpg',
    keyFacts: [
      {
        label: { es: 'Revestimiento y altura', en: 'Casing & height' },
        ancient: { es: '146,6 m con caliza blanca de Tura y piramidión', en: '146.6 m with white Tura limestone & pyramidion' },
        modern: { es: '138,5 m expuestos en borde urbano de El Cairo', en: '138.5 m exposed at Cairo urban edge' },
      },
      {
        label: { es: 'Hipótesis de rampa', en: 'Ramp hypothesis' },
        ancient: { es: 'Especulativo (sin consenso arqueológico único)', en: 'Speculative (no single archaeological consensus)' },
        modern: { es: 'Documentado (mediciones geométricas reales)', en: 'Documented (real geometric survey)' },
      },
    ],
  },
  {
    id: 'roma-125',
    modernPreview: 'assets/works/pantheon.jpg',
    city: { es: 'Roma', en: 'Rome' },
    ancientTitle: { es: 'Campo de Marte · 125 d.C.', en: 'Campus Martius · 125 CE' },
    modernTitle: { es: 'Piazza della Rotonda', en: 'Piazza della Rotonda' },
    ancientYear: 125,
    modernYear: 2026,
    lat: 41.8986,
    lng: 12.4769,
    zoom: 16.0,
    pitch: 60,
    epistemicStatus: 'documentado',
    epistemicNote: {
      es: 'Comparador directo entre el estudio HARQ del Panteón y la versión alternativa Offlined Q99309 (CC BY 4.0). Ninguno reemplaza ni borra al otro.',
      en: 'Direct comparator between HARQ Pantheon studio and alternative Offlined Q99309 (CC BY 4.0). Neither deletes or replaces the other.',
    },
    offlinedQid: 'Q99309',
    harqWorkId: 'panteon',
    ancientPreview: 'assets/v5/offlined/previews/Q99309.jpg',
    keyFacts: [
      {
        label: { es: 'Contexto inmediato', en: 'Immediate context' },
        ancient: { es: 'Plaza porticada, Termas de Agripa y Saepta Julia', en: 'Porticoed forecourt, Baths of Agrippa & Saepta Julia' },
        modern: { es: 'Piazza della Rotonda, obelisco y tejido barroco', en: 'Piazza della Rotonda, obelisk & baroque fabric' },
      },
      {
        label: { es: 'Conservación', en: 'Conservation' },
        ancient: { es: 'Original cubierto de bronce dorado', en: 'Original gilded bronze dome roof' },
        modern: { es: 'Plomo actual (reconstruido s. VIII–XVII)', en: 'Modern lead roof (8th–17th c.)' },
      },
    ],
  },
  {
    id: 'coliseo-80',
    city: { es: 'Roma', en: 'Rome' },
    ancientTitle: { es: 'Coliseo · 80 d.C.', en: 'Colosseum · 80 CE' },
    modernTitle: { es: 'Coliseo · Roma', en: 'Colosseum · Rome' },
    ancientYear: 80, modernYear: 2026, lat: 41.8902, lng: 12.4922, zoom: 16, pitch: 55,
    epistemicStatus: 'reconstruido', harqWorkId: 'coliseo', offlinedQid: 'Q10285',
    ancientPreview: 'assets/miniatures3d/coliseo.webp', modernPreview: 'assets/works/colosseum.jpg',
    epistemicNote: { es: 'Lectura del anfiteatro flavio y de las partes conservadas.', en: 'Study of the Flavian amphitheatre and surviving fabric.' },
    keyFacts: [{ label: { es: 'Arena', en: 'Arena' }, ancient: { es: 'Suelo de madera y arena', en: 'Timber floor and sand' }, modern: { es: 'Hipogeo visible', en: 'Exposed hypogeum' } }],
  },
  {
    id: 'beijing-1420', walkableCityId: 'forbidden-city',
    city: { es: 'Pekín', en: 'Beijing' },
    ancientTitle: { es: 'Ciudad Prohibida · 1420', en: 'Forbidden City · 1420' },
    modernTitle: { es: 'Museo del Palacio', en: 'Palace Museum' },
    ancientYear: 1420, modernYear: 2026, lat: 39.9163, lng: 116.3972, zoom: 15, pitch: 54,
    epistemicStatus: 'documentado', harqWorkId: 'ciudad-prohibida', offlinedQid: 'Q80290',
    ancientPreview: 'assets/v5/offlined/previews/Q80290.jpg', modernPreview: 'assets/works/ciudad-prohibida.jpg',
    epistemicNote: { es: 'Maqueta del conjunto conservado para estudiar el eje imperial. La fábrica ha cambiado desde 1420.', en: 'Model of the surviving complex to study the imperial axis. The buildings have changed since 1420.' },
    keyFacts: [{ label: { es: 'Uso', en: 'Use' }, ancient: { es: 'Corte imperial Ming', en: 'Ming imperial court' }, modern: { es: 'Museo', en: 'Museum' } }],
  },
  {
    id: 'tiantan-1420', walkableCityId: 'tiantan', offlinedQid: 'Q125445', harqWorkId: 'templo-del-cielo',
    city: { es: 'Pekín', en: 'Beijing' },
    ancientTitle: { es: 'Templo del Cielo · origen Ming', en: 'Temple of Heaven · Ming origins' },
    modernTitle: { es: 'Templo del Cielo · conjunto conservado', en: 'Temple of Heaven · surviving complex' },
    ancientYear: 1420, modernYear: 2026, lat: 39.8822511, lng: 116.4066228, zoom: 15.5, pitch: 52,
    epistemicStatus: 'reconstruido',
    ancientPreview: 'assets/v6/tiantan/cover.jpg', modernPreview: 'assets/works/templo-del-cielo.jpg',
    epistemicNote: {
      es: '1420 indica el origen del recinto. Las dos maquetas representan el conjunto conservado con distinto nivel de detalle.',
      en: '1420 marks the origin of the precinct. Both models depict the surviving site at different levels of detail.'
    },
    keyFacts: [{ label: { es: 'Representación', en: 'Representation' }, ancient: { es: 'Estudio volumétrico', en: 'Model study' }, modern: { es: 'Fotografía', en: 'Photograph' } }],
  },
  {
    id: 'penn-1910', walkableCityId: 'penn',
    city: { es: 'Nueva York', en: 'New York' },
    ancientTitle: { es: 'Penn Station · 1910', en: 'Penn Station · 1910' },
    modernTitle: { es: 'Moynihan Train Hall · 2024', en: 'Moynihan Train Hall · 2024' },
    ancientYear: 1910, modernYear: 2024, lat: 40.7503, lng: -73.9931, zoom: 16, pitch: 55,
    epistemicStatus: 'reconstruido',
    ancientPreview: 'assets/v6/penn/cover.jpg', modernPreview: 'assets/v5/comparison/penn.jpg',
    photoCredit: '颐园居 · Inside the Moynihan Train Hall 20240522 · Wikimedia Commons · CC BY 4.0',
    epistemicNote: { es: 'La estación original fue demolida. Se compara su interior con el nuevo vestíbulo de Moynihan, en la manzana contigua.', en: 'The original station was demolished. Compare its interior with the new Moynihan Train Hall on the next block.' },
    keyFacts: [{ label: { es: 'Espacio', en: 'Space' }, ancient: { es: 'Vestíbulo de la estación original', en: 'Original station concourse' }, modern: { es: 'Vestíbulo en el edificio postal', en: 'Train hall in the post office building' } }],
  },
  {
    id: 'kowloon-pair',
    ancientPreview: 'assets/v5/cities/kowloon/opening.jpg',
    modernPreview: 'assets/v5/comparison/kowloon.jpg',
    photoCredit: 'Kowloon Walled City Park · 姒姓賢寧 · CC0',
    city: { es: 'Kowloon', en: 'Kowloon' },
    ancientTitle: { es: 'Ciudad Amurallada · 1989', en: 'Walled City · 1989' },
    modernTitle: { es: 'Kowloon Walled City Park', en: 'Kowloon Walled City Park' },
    ancientYear: 1989,
    modernYear: 2026,
    lat: 22.3321,
    lng: 114.1904,
    zoom: 16.0,
    pitch: 62,
    epistemicStatus: 'reconstruido',
    epistemicNote: {
      es: 'Recorrido por la ciudad de 1989 con callejones y bloques hiperdensos. En 1993–1995 fue demolida y sustituida por el parque actual.',
      en: 'Walkable 1989 scene with lanes and hyper-dense towers. Demolished in 1993–1995 and replaced by the present-day park.',
    },
    walkableCityId: 'kowloon-1989',
    keyFacts: [
      {
        label: { es: 'Morfología', en: 'Morphology' },
        ancient: { es: '~350 bloques soldados en 2,6 ha sin planeamiento', en: '~350 interlocking blocks in 2.6 ha' },
        modern: { es: 'Parque histórico con yamen Qing restaurado', en: 'Historical park with restored Qing yamen' },
      },
    ],
  },
];

export const V5_PENDING_LICENSES: V5PendingAsset[] = [
  {
    id: 'athens-406bce',
    name: 'Athens · Summer 406 BCE',
    category: 'ciudad',
    sourceRepo: 'athens-406bce-checkpoint-2026-12-19.zip',
    author: 'Leon Lin',
    zipMB: 1083.48,
    rawMB: 1159.65,
    licenseFound: 'MIT (archivo LICENSE raíz)',
    status: 'pending_license',
    reason: {
      es: 'Peso extremo (1,08 GB comprimido / 8.326 archivos). Pendiente auditar licencias de assets internos y adelgazar/exportar solo distrito acrópolis.',
      en: 'Extreme size (1.08 GB zip / 8,326 files). Pending internal asset license audit and slimming to Acropolis district.',
    },
    nextStep: {
      es: 'Auditar terceros + generar recorte LOD ligero para Cloudflare R2 antes de activar.',
      en: 'Audit third-party assets + build lightweight LOD slice for Cloudflare R2 before enabling.',
    },
  },
  {
    id: 'sagrada-familia',
    name: 'Sagrada Família · Casa de Llum',
    category: 'obra',
    sourceRepo: 'sagrada-familia-main.zip',
    author: 'krishnerkar',
    zipMB: 186.72,
    rawMB: 208.61,
    licenseFound: 'Sin LICENSE raíz (CREDITS.md cita Scott Buckley CC BY 4.0 y un asset de Sketchfab)',
    status: 'blocked_sketchfab',
    reason: {
      es: 'Bloqueado por regla dura: falta licencia raíz y CREDITS.md menciona recurso de Sketchfab.',
      en: 'Blocked by hard rule: missing root LICENSE and CREDITS.md references a Sketchfab asset.',
    },
    nextStep: {
      es: 'Usar entretanto el modelo limpio CC BY 4.0 Q48435 de OfflinedLandmarks3D.',
      en: 'Use clean CC BY 4.0 OfflinedLandmarks3D model Q48435 in the meantime.',
    },
  },
  {
    id: 'constantinople-1150',
    name: 'Constantinople · 1150',
    category: 'ciudad',
    sourceRepo: 'constantinople-main.zip',
    author: 'Ver CREDITS.md (sin LICENSE raíz)',
    zipMB: 169.72,
    rawMB: 280.65,
    licenseFound: 'Sin LICENSE raíz (solo CREDITS.md con Poly Haven CC0 y Wikimedia CC BY-SA 4.0)',
    status: 'pending_license',
    reason: {
      es: 'Falta licencia explícita del código/arquitectura propia y supera presupuesto de peso (280,6 MB).',
      en: 'Missing explicit license for core code/architecture and exceeds size budget (280.6 MB).',
    },
    nextStep: {
      es: 'Confirmar licencia con el autor. Entretanto Santa Sofía está cubierta vía HARQ + Offlined Q12506.',
      en: 'Confirm license with author. Meanwhile Hagia Sophia is covered via HARQ + Offlined Q12506.',
    },
  },
  {
    id: 'babylon-ishtar-gate',
    name: 'BABYLON — The Ishtar Gate (575 BCE)',
    category: 'ciudad',
    sourceRepo: 'babylon-ishtar-gate-main.zip',
    author: 'Borq1000',
    zipMB: 64.59,
    rawMB: 68.08,
    licenseFound: 'MIT (archivo LICENSE raíz)',
    status: 'pending_license',
    reason: {
      es: 'En lista de revisión/adelgazado V5 (8 GLB + texturas/audio = 68 MB raw). No integrado hasta revisar terceros.',
      en: 'On V5 hold list for third-party review & slimming (8 GLBs + textures/audio = 68 MB raw).',
    },
    nextStep: {
      es: 'Verificar licencias de texturas/audio + compresión Draco antes de activar.',
      en: 'Verify texture/audio licenses + Draco compression before enabling.',
    },
  },
  {
    id: 'chronoscape-threejs',
    name: 'Chronoscape Three.js',
    category: 'atlas',
    sourceRepo: 'Chronoscape-ThreeJs-main.zip',
    author: 'Ijlal Ahmad',
    zipMB: 397.45,
    rawMB: 422.49,
    licenseFound: 'Dual: código MIT · contenido (atlases/modelos/mapas) CC BY-NC 4.0',
    status: 'non_commercial',
    reason: {
      es: 'Contenido restringido a NO comercial (CC BY-NC 4.0) y peso muy alto (422,5 MB, 1.171 GLBs).',
      en: 'Content restricted to Non-Commercial (CC BY-NC 4.0) and very heavy (422.5 MB, 1,171 GLBs).',
    },
    nextStep: {
      es: 'No mezclar con activos comerciales; solicitar permiso o usar solo referencias técnicas de código MIT.',
      en: 'Do not mix with commercial assets; request permission or reference MIT code patterns only.',
    },
  },
  {
    id: 'giza-svelte',
    name: 'Giza (SvelteKit + WebGPU TSL)',
    category: 'obra',
    sourceRepo: 'GIZA-main.zip',
    author: 'Ver README (sin LICENSE raíz)',
    zipMB: 2.51,
    rawMB: 3.46,
    licenseFound: 'Sin LICENSE raíz (README cita modelo bronce CC BY 4.0)',
    status: 'pending_license',
    reason: {
      es: 'Falta archivo LICENSE en el repositorio; regla dura V5 prohíbe integrar código/mallas sin licencia verificada.',
      en: 'Missing LICENSE file in repository; hard V5 rule blocks integration without verified license.',
    },
    nextStep: {
      es: 'Usar entretanto la Gran Pirámide CC BY 4.0 Q37200 de OfflinedLandmarks3D con nuestro modo Desmontable.',
      en: 'Use verified CC BY 4.0 OfflinedLandmarks3D Q37200 with our Detachable/Section viewer meanwhile.',
    },
  },
  {
    id: '3dtajmahal',
    name: '3D Taj Mahal',
    category: 'obra',
    sourceRepo: '3dtajmahal-main.zip',
    author: '@wtfdivyanshh',
    zipMB: 9.14,
    rawMB: 10.28,
    licenseFound: 'Sin LICENSE raíz (credits.txt solo cubre Grab3D CC0, Poly Haven CC0 y Three.js MIT)',
    status: 'pending_license',
    reason: {
      es: 'No hay licencia explícita sobre la malla y código propio del Taj Mahal.',
      en: 'No explicit license covering the custom Taj Mahal mesh and app code.',
    },
    nextStep: {
      es: 'Usar entretanto el modelo limpio CC BY 4.0 Q9141 de OfflinedLandmarks3D.',
      en: 'Use verified CC BY 4.0 OfflinedLandmarks3D Q9141 meanwhile.',
    },
  },
  {
    id: 'ref-repos',
    name: 'Repositorios de referencia (NO integrados)',
    category: 'referencia',
    sourceRepo: 'vitrine (MIT), fable51-worlds (MIT), awesome-gpt-6.3-astra (CC0), awesome-blender (CC0), FormaPulse (sin lic.), SkyFire (sin lic. raíz), living-world-atlas (sin lic.), dubai-in-code (sin lic.)',
    author: 'Varios',
    zipMB: 649.1,
    rawMB: 700.0,
    licenseFound: 'Mixto — solo lectura técnica',
    status: 'reference_only',
    reason: {
      es: 'Reservados únicamente como referencia arquitectónica de shaders/WebGPU/UX; cero assets copiados en HARQ.',
      en: 'Kept strictly as technical reference for shaders/WebGPU/UX; zero assets copied into HARQ.',
    },
    nextStep: {
      es: 'No añadir a public/ ni a git.',
      en: 'Do not add to public/ or git.',
    },
  },
];

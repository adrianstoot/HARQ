import type { Feature, FeatureCollection, LineString, MultiPolygon, Point, Polygon } from 'geojson';
import type { BilingualText } from '@/types/harq';

import { RHODES_ANCHOR } from '@/geo/rhodes';
const mandraki: [number, number] = [RHODES_ANCHOR.lng, RHODES_ANCHOR.lat];

export type ExactPolityGeoMap = Map<string, Polygon | MultiPolygon>;

export type AncientWonderId =
  | 'piramide-guiza'
  | 'jardines-babilonia'
  | 'templo-artemisa'
  | 'estatua-zeus-olimpia'
  | 'mausoleo-halicarnaso'
  | 'coloso-rodas'
  | 'faro-alejandria';

export type AncientViewId = 'all' | AncientWonderId;

export interface AncientPolity {
  id: string;
  name: BilingualText;
  rulerOrEra: BilingualText;
  capital: BilingualText;
  labelLat: number;
  labelLng: number;
  fill: string;
  border: string;
  isWonderHost?: boolean;
  polygons: [number, number][][];
}

export interface AncientCityPin {
  name: BilingualText;
  lat: number;
  lng: number;
  isCapital?: boolean;
}

export interface AncientRoute {
  name: BilingualText;
  kind: 'sea' | 'land';
  coords: [number, number][];
}

export interface AncientWonderEpoch {
  id: AncientWonderId;
  order: number;
  shortName: BilingualText;
  fullName: BilingualText;
  yearLabel: BilingualText;
  yearSort: number;
  eraHeadline: BilingualText;
  empireHost: BilingualText;
  contextSummary: BilingualText;
  lat: number;
  lng: number;
  camera: { lat: number; lng: number; zoom: number; pitch: number; bearing: number };
  miniatureUrl: string;
  photoUrl: string;
  polities: AncientPolity[];
  cities: AncientCityPin[];
  routes: AncientRoute[];
}

const bt = (es: string, en: string): BilingualText => ({ es, en });

export const ANCIENT_WONDERS_OVERVIEW_CAMERA = {
  lat: 34.4,
  lng: 32.0,
  zoom: 4.15,
  pitch: 14,
  bearing: 0,
};

export const ANCIENT_WONDERS_OVERVIEW_ROUTES: AncientRoute[] = [
  {
    name: bt('Ruta Marítima del Egeo y el Nilo', 'Aegean–Nile Maritime Corridor'),
    kind: 'sea',
    coords: [
      [21.63, 37.64], // Olympia
      [23.72, 37.55],
      [27.36, 37.95], // Ephesus
      [27.42, 37.04], // Halicarnassus
      mandraki, // Rhodes
      [29.89, 31.21], // Alexandria
      [31.13, 29.98], // Giza
    ],
  },
  {
    name: bt('Ruta Real y Caravanas de Mesopotamia', 'Royal & Mesopotamian Caravan Route'),
    kind: 'land',
    coords: [
      [27.36, 37.95], // Ephesus
      [31.5, 38.6],
      [35.4, 37.5],
      [39.8, 36.3],
      [42.9, 34.4],
      [44.42, 32.54], // Babylon
    ],
  },
  {
    name: bt('Ruta Comercial Levantina', 'Levantine Trade Route'),
    kind: 'land',
    coords: [
      [31.13, 29.98], // Giza
      [33.8, 31.3],
      [35.2, 32.9],
      [36.2, 34.9],
      [40.2, 34.6],
      [44.42, 32.54], // Babylon
    ],
  },
];

export const ANCIENT_WONDER_EPOCHS: AncientWonderEpoch[] = [
  // ──────────────── 1. GRAN PIRÁMIDE DE GUIZA (c. 2560 a.C.) ────────────────
  {
    id: 'piramide-guiza',
    order: 1,
    shortName: bt('Guiza', 'Giza'),
    fullName: bt('Gran Pirámide de Guiza', 'Great Pyramid of Giza'),
    yearLabel: bt('2560 a.C.', '2560 BC'),
    yearSort: -2560,
    eraHeadline: bt('Imperio Antiguo de Egipto · Edad del Bronce Antiguo', 'Old Kingdom Egypt · Early Bronze Age'),
    empireHost: bt('Egipto · Dinastía IV (Faraón Keops / Jufu)', 'Egypt · 4th Dynasty (Pharaoh Khufu)'),
    contextSummary: bt(
      'Mientras Keops erige la Gran Pirámide en la meseta de Guiza, las ciudades-estado sumerias prosperan en Mesopotamia, la civilización minoica despunta en Creta y el Valle del Indo consolida Harappa y Mohenjo-Daro.',
      'While Khufu raises the Great Pyramid at Giza, Sumerian city-states flourish in Mesopotamia, early Minoans thrive on Crete, and the Indus Valley builds Harappa and Mohenjo-Daro.',
    ),
    lat: 29.9792,
    lng: 31.1342,
    camera: { lat: 30.8, lng: 35.5, zoom: 3.1, pitch: 18, bearing: 0 },
    miniatureUrl: 'assets/miniatures3d/piramide-guiza.webp',
    photoUrl: 'assets/works/piramide-guiza.jpg',
    polities: [
      {
        id: 'eg-old-kingdom',
        name: bt('IMPERIO ANTIGUO DE EGIPTO', 'OLD KINGDOM EGYPT'),
        rulerOrEra: bt('Dinastía IV · Keops', '4th Dynasty · Khufu'),
        capital: bt('Menfis', 'Memphis'),
        labelLat: 27.6,
        labelLng: 31.3,
        fill: '#d4a146',
        border: '#f6dc9b',
        isWonderHost: true,
        polygons: [
          [[28.8, 31.6], [32.6, 31.5], [33.9, 29.7], [34.4, 27.0], [33.8, 24.0], [30.2, 23.8], [28.7, 25.8], [28.2, 29.2], [28.8, 31.6]],
        ],
      },
      {
        id: 'sumer-ed',
        name: bt('SUMERIA Y ACADIA', 'SUMER & MESOPOTAMIA'),
        rulerOrEra: bt('Dinástico Arcaico · Ur y Uruk', 'Early Dynastic · Ur & Uruk'),
        capital: bt('Ur / Uruk', 'Ur / Uruk'),
        labelLat: 32.8,
        labelLng: 44.8,
        fill: '#a65a34',
        border: '#e5a47d',
        polygons: [
          [[40.6, 36.2], [44.2, 36.5], [48.1, 30.2], [47.2, 29.4], [43.5, 31.0], [40.2, 34.0], [40.6, 36.2]],
        ],
      },
      {
        id: 'elam-old',
        name: bt('REINO DE ELAM', 'KINGDOM OF ELAM'),
        rulerOrEra: bt('Dinastía de Awan', 'Awan Dynasty'),
        capital: bt('Susa', 'Susa'),
        labelLat: 31.8,
        labelLng: 50.6,
        fill: '#7d4a6f',
        border: '#cfa0c1',
        polygons: [
          [[47.8, 33.8], [52.6, 33.2], [53.2, 28.4], [49.2, 29.2], [47.8, 33.8]],
        ],
      },
      {
        id: 'nubia-kerma',
        name: bt('NUBIA · KERMA', 'NUBIA · KERMA'),
        rulerOrEra: bt('Grupo C / Proto-Kerma', 'Early Kerma Culture'),
        capital: bt('Kerma', 'Kerma'),
        labelLat: 20.6,
        labelLng: 31.6,
        fill: '#8c5332',
        border: '#cf9b74',
        polygons: [
          [[29.0, 23.6], [33.8, 23.6], [34.2, 18.2], [29.4, 18.2], [29.0, 23.6]],
        ],
      },
      {
        id: 'levant-ebla',
        name: bt('EBLA Y LEVANTE', 'EBLA & LEVANT'),
        rulerOrEra: bt('Ciudades-Estado Cananeas y Biblos', 'Canaanite Cities & Byblos'),
        capital: bt('Ebla / Biblos', 'Ebla / Byblos'),
        labelLat: 34.4,
        labelLng: 36.9,
        fill: '#3c7a74',
        border: '#8fd2cb',
        polygons: [
          [[34.2, 31.2], [36.2, 36.7], [38.9, 36.8], [38.4, 33.0], [36.0, 31.0], [34.2, 31.2]],
        ],
      },
      {
        id: 'hatti-early',
        name: bt('ANATOLIA · HATTI', 'ANATOLIA · HATTI'),
        rulerOrEra: bt('Pueblos Hattianos', 'Hattian Principalities'),
        capital: bt('Hattusa / Alaca', 'Hattusa / Alaca'),
        labelLat: 39.2,
        labelLng: 34.2,
        fill: '#9c7838',
        border: '#e1c587',
        polygons: [
          [[28.8, 40.4], [38.4, 41.0], [39.5, 37.6], [30.2, 37.0], [28.8, 40.4]],
        ],
      },
      {
        id: 'minoan-early',
        name: bt('CULTURA MINOICA', 'MINOAN CRETE'),
        rulerOrEra: bt('Minoico Antiguo · Cnosos', 'Early Minoan · Knossos'),
        capital: bt('Cnosos', 'Knossos'),
        labelLat: 35.3,
        labelLng: 25.0,
        fill: '#3e6f91',
        border: '#93c3e3',
        polygons: [
          [[23.4, 35.6], [26.4, 35.5], [26.3, 34.8], [23.5, 34.9], [23.4, 35.6]],
        ],
      },
      {
        id: 'indus-valley',
        name: bt('VALLE DEL INDO', 'INDUS VALLEY CIV.'),
        rulerOrEra: bt('Fase Madura · Harappa', 'Mature Harappan Phase'),
        capital: bt('Mohenjo-Daro', 'Mohenjo-Daro'),
        labelLat: 27.2,
        labelLng: 69.2,
        fill: '#5c8256',
        border: '#a9cfa2',
        polygons: [
          [[64.2, 25.2], [68.8, 32.8], [75.8, 31.8], [74.2, 22.8], [67.0, 23.6], [64.2, 25.2]],
        ],
      },
    ],
    cities: [
      { name: bt('Menfis', 'Memphis'), lat: 29.85, lng: 31.25, isCapital: true },
      { name: bt('Biblos', 'Byblos'), lat: 34.12, lng: 35.65 },
      { name: bt('Ur', 'Ur'), lat: 30.96, lng: 46.1, isCapital: true },
      { name: bt('Uruk', 'Uruk'), lat: 31.32, lng: 45.64 },
      { name: bt('Ebla', 'Ebla'), lat: 35.8, lng: 36.8, isCapital: true },
      { name: bt('Cnosos', 'Knossos'), lat: 35.3, lng: 25.16 },
      { name: bt('Kerma', 'Kerma'), lat: 19.6, lng: 30.41, isCapital: true },
    ],
    routes: [
      { name: bt('Ruta de Biblos (Cedro)', 'Byblos Cedar Route'), kind: 'sea', coords: [[31.13, 30.9], [33.4, 32.6], [35.65, 34.12]] },
      { name: bt('Corredor del Nilo', 'Nile Corridor'), kind: 'land', coords: [[30.41, 19.6], [32.9, 24.1], [32.6, 25.7], [31.25, 29.85]] },
      { name: bt('Ruta Eúfrates-Tigris', 'Mesopotamian River Route'), kind: 'land', coords: [[36.8, 35.8], [40.9, 34.8], [44.4, 32.5], [46.1, 30.96]] },
    ],
  },

  // ──────────────── 2. JARDINES COLGANTES DE BABILONIA (c. 600 a.C.) ────────────────
  {
    id: 'jardines-babilonia',
    order: 2,
    shortName: bt('Babilonia', 'Babylon'),
    fullName: bt('Jardines Colgantes de Babilonia', 'Hanging Gardens of Babylon'),
    yearLabel: bt('600 a.C.', '600 BC'),
    yearSort: -600,
    eraHeadline: bt('Imperio Neobabilónico · Oriente Próximo Clásico', 'Neo-Babylonian Empire · Iron Age Near East'),
    empireHost: bt('Imperio Neobabilónico (Nabucodonosor II)', 'Neo-Babylonian Empire (Nebuchadnezzar II)'),
    contextSummary: bt(
      'Tras la caída de Asiria (612 a.C.), Oriente Próximo queda repartido entre cuatro grandes potencias: Babilonia, los Medos en Irán, el Reino de Lidia en Anatolia y el Egipto Saíta.',
      'After Assyria’s fall (612 BC), the Near East balances between four great powers: Neo-Babylonia, Media in Iran, Lydia in Anatolia, and Saite Egypt.',
    ),
    lat: 32.5422,
    lng: 44.421,
    camera: { lat: 33.2, lng: 39.0, zoom: 3.1, pitch: 20, bearing: 0 },
    miniatureUrl: 'assets/miniatures3d/jardines-babilonia.webp',
    photoUrl: 'assets/works/jardines-babilonia.jpg',
    polities: [
      {
        id: 'neobabylon',
        name: bt('IMPERIO NEOBABILÓNICO', 'NEO-BABYLONIAN EMPIRE'),
        rulerOrEra: bt('Nabucodonosor II', 'Nebuchadnezzar II'),
        capital: bt('Babilonia', 'Babylon'),
        labelLat: 33.6,
        labelLng: 41.8,
        fill: '#2e6fa8',
        border: '#8ec5f4',
        isWonderHost: true,
        polygons: [
          [[34.2, 31.0], [35.7, 34.4], [36.2, 36.8], [41.5, 37.8], [46.0, 35.8], [48.6, 30.2], [44.2, 28.5], [39.5, 29.2], [35.8, 29.8], [34.2, 31.0]],
        ],
      },
      {
        id: 'media',
        name: bt('IMPERIO MEDO', 'MEDIAN EMPIRE'),
        rulerOrEra: bt('Ciáxares / Astiages', 'Cyaxares / Astyages'),
        capital: bt('Ecbatana', 'Ecbatana'),
        labelLat: 36.2,
        labelLng: 50.8,
        fill: '#8a3e6b',
        border: '#dda2c6',
        polygons: [
          [[41.5, 37.8], [39.2, 41.2], [49.4, 40.6], [62.2, 36.6], [61.0, 26.8], [50.2, 29.2], [46.0, 35.8], [41.5, 37.8]],
        ],
      },
      {
        id: 'lydia-600',
        name: bt('REINO DE LIDIA', 'KINGDOM OF LYDIA'),
        rulerOrEra: bt('Aliates', 'Alyattes'),
        capital: bt('Sardes', 'Sardis'),
        labelLat: 39.0,
        labelLng: 31.5,
        fill: '#b87633',
        border: '#f0c48a',
        polygons: [
          [[26.4, 39.8], [31.5, 41.4], [38.2, 40.8], [36.8, 36.8], [27.4, 36.6], [26.4, 39.8]],
        ],
      },
      {
        id: 'egypt-saite',
        name: bt('EGIPTO SAÍTA', 'SAITE EGYPT'),
        rulerOrEra: bt('Dinastía XXVI · Necao II', '26th Dynasty · Necho II'),
        capital: bt('Sais', 'Sais'),
        labelLat: 27.6,
        labelLng: 30.8,
        fill: '#c99c3c',
        border: '#f2d994',
        polygons: [
          [[25.4, 31.8], [32.6, 31.5], [34.2, 29.2], [33.8, 23.6], [28.4, 23.6], [25.4, 31.8]],
        ],
      },
      {
        id: 'greece-archaic',
        name: bt('POLIS GRIEGAS', 'ARCHAIC GREECE'),
        rulerOrEra: bt('Atenas · Esparta · Corinto', 'Athens · Sparta · Corinth'),
        capital: bt('Atenas / Esparta', 'Athens / Sparta'),
        labelLat: 38.6,
        labelLng: 22.4,
        fill: '#3a78a8',
        border: '#9ed2f2',
        polygons: [
          [[19.8, 40.6], [25.8, 40.6], [26.2, 36.4], [21.2, 36.4], [19.8, 40.6]],
        ],
      },
      {
        id: 'carthage-600',
        name: bt('CARTAGO', 'CARTHAGE'),
        rulerOrEra: bt('República Púnica', 'Punic Maritime Power'),
        capital: bt('Cartago', 'Carthage'),
        labelLat: 35.8,
        labelLng: 9.8,
        fill: '#9c4334',
        border: '#e09a89',
        polygons: [
          [[3.0, 36.8], [11.5, 37.2], [14.8, 32.8], [8.5, 33.4], [3.0, 36.8]],
        ],
      },
    ],
    cities: [
      { name: bt('Babilonia', 'Babylon'), lat: 32.54, lng: 44.42, isCapital: true },
      { name: bt('Ecbatana', 'Ecbatana'), lat: 34.8, lng: 48.51, isCapital: true },
      { name: bt('Sardes', 'Sardis'), lat: 38.49, lng: 28.04, isCapital: true },
      { name: bt('Tiro', 'Tyre'), lat: 33.27, lng: 35.19 },
      { name: bt('Sais', 'Sais'), lat: 30.96, lng: 30.77, isCapital: true },
      { name: bt('Atenas', 'Athens'), lat: 37.98, lng: 23.72 },
    ],
    routes: [
      { name: bt('Camino de Susa a Babilonia', 'Babylon–Ecbatana Road'), kind: 'land', coords: [[44.42, 32.54], [46.5, 34.0], [48.51, 34.8]] },
      { name: bt('Ruta de Siria y Tiro', 'Levantine Highway'), kind: 'land', coords: [[35.19, 33.27], [36.3, 33.5], [40.1, 34.3], [44.42, 32.54]] },
    ],
  },

  // ──────────────── 3. TEMPLO DE ARTEMISA EN ÉFESO (c. 550 a.C.) ────────────────
  {
    id: 'templo-artemisa',
    order: 3,
    shortName: bt('Éfeso', 'Ephesus'),
    fullName: bt('Templo de Artemisa en Éfeso', 'Temple of Artemis at Ephesus'),
    yearLabel: bt('550 a.C.', '550 BC'),
    yearSort: -550,
    eraHeadline: bt('Reino de Lidia y Ascenso de Ciro II el Grande', 'Kingdom of Lydia & Rise of Cyrus the Great'),
    empireHost: bt('Reino de Lidia (Rey Creso) · Jonia', 'Kingdom of Lydia (King Croesus) · Ionia'),
    contextSummary: bt(
      'Financiado por el legendario rey Creso de Lidia, el Artemisión se alza en la próspera costa jónica justo mientras Ciro II el Grande unifica Media y Persia para fundar el Imperio Aqueménida.',
      'Funded by wealthy King Croesus of Lydia, the Artemision rises on the Ionian coast just as Cyrus the Great unites Media and Persia into the Achaemenid Empire.',
    ),
    lat: 37.9497,
    lng: 27.3639,
    camera: { lat: 36.8, lng: 32.5, zoom: 3.15, pitch: 20, bearing: -4 },
    miniatureUrl: 'assets/miniatures3d/templo-artemisa.webp',
    photoUrl: 'assets/works/templo-artemisa.jpg',
    polities: [
      {
        id: 'lydia-550',
        name: bt('REINO DE LIDIA · JONIA', 'KINGDOM OF LYDIA · IONIA'),
        rulerOrEra: bt('Rey Creso', 'King Croesus'),
        capital: bt('Sardes / Éfeso', 'Sardis / Ephesus'),
        labelLat: 39.2,
        labelLng: 30.8,
        fill: '#d1983f',
        border: '#f7dc9c',
        isWonderHost: true,
        polygons: [
          [[26.4, 40.3], [33.8, 41.6], [36.9, 41.0], [36.8, 36.6], [27.0, 36.5], [26.4, 40.3]],
        ],
      },
      {
        id: 'achaemenid-550',
        name: bt('IMPERIO PERSA AQUEMÉNIDA', 'ACHAEMENID PERSIAN EMPIRE'),
        rulerOrEra: bt('Ciro II el Grande', 'Cyrus the Great'),
        capital: bt('Pasargada', 'Pasargadae'),
        labelLat: 34.4,
        labelLng: 53.0,
        fill: '#7d4499',
        border: '#d6a9ec',
        polygons: [
          [[39.0, 41.2], [49.4, 40.6], [66.5, 37.0], [65.5, 25.4], [50.2, 27.6], [46.0, 35.8], [39.0, 38.2], [39.0, 41.2]],
        ],
      },
      {
        id: 'neobabylon-550',
        name: bt('IMPERIO NEOBABILÓNICO', 'NEO-BABYLONIAN EMPIRE'),
        rulerOrEra: bt('Nabonido', 'Nabonidus'),
        capital: bt('Babilonia', 'Babylon'),
        labelLat: 33.0,
        labelLng: 42.0,
        fill: '#2e6fa8',
        border: '#8ec5f4',
        polygons: [
          [[34.2, 31.0], [36.2, 36.8], [41.5, 37.8], [46.0, 35.8], [48.2, 30.2], [43.2, 28.8], [35.5, 29.8], [34.2, 31.0]],
        ],
      },
      {
        id: 'egypt-550',
        name: bt('EGIPTO SAÍTA', 'SAITE EGYPT'),
        rulerOrEra: bt('Faraón Amasis II', 'Pharaoh Amasis II'),
        capital: bt('Sais', 'Sais'),
        labelLat: 27.4,
        labelLng: 30.8,
        fill: '#b38d39',
        border: '#e5cd8d',
        polygons: [
          [[25.4, 31.8], [32.6, 31.5], [34.2, 29.2], [33.8, 23.6], [28.4, 23.6], [25.4, 31.8]],
        ],
      },
      {
        id: 'greece-550',
        name: bt('POLIS GRIEGAS', 'GREEK POLEIS'),
        rulerOrEra: bt('Atenas · Esparta · Corinto', 'Athens · Sparta · Corinth'),
        capital: bt('Atenas', 'Athens'),
        labelLat: 38.4,
        labelLng: 22.0,
        fill: '#39749c',
        border: '#98c8ea',
        polygons: [
          [[19.8, 40.6], [25.8, 40.6], [25.6, 36.5], [21.2, 36.5], [19.8, 40.6]],
        ],
      },
      {
        id: 'etruria-rome',
        name: bt('ETRURIA Y ROMA ARCAICA', 'ETRURIA & EARLY ROME'),
        rulerOrEra: bt('Liga Etrusca · Monarquía Romana', 'Etruscan League & Roman Kingdom'),
        capital: bt('Veyes / Roma', 'Veii / Rome'),
        labelLat: 42.6,
        labelLng: 12.1,
        fill: '#8f3b3b',
        border: '#df9999',
        polygons: [
          [[9.6, 44.6], [13.8, 44.4], [14.6, 40.8], [11.2, 41.2], [9.6, 44.6]],
        ],
      },
    ],
    cities: [
      { name: bt('Éfeso', 'Ephesus'), lat: 37.95, lng: 27.36, isCapital: true },
      { name: bt('Sardes', 'Sardis'), lat: 38.49, lng: 28.04, isCapital: true },
      { name: bt('Mileto', 'Miletus'), lat: 37.53, lng: 27.28 },
      { name: bt('Pasargada', 'Pasargadae'), lat: 30.19, lng: 53.17, isCapital: true },
      { name: bt('Babilonia', 'Babylon'), lat: 32.54, lng: 44.42, isCapital: true },
      { name: bt('Atenas', 'Athens'), lat: 37.98, lng: 23.72 },
    ],
    routes: [
      { name: bt('Ruta Real de Anatolia', 'Anatolian Royal Road'), kind: 'land', coords: [[27.36, 37.95], [28.04, 38.49], [33.5, 39.8], [38.9, 38.3], [44.42, 32.54]] },
      { name: bt('Eje Marítimo Jónico', 'Ionian Sea Lane'), kind: 'sea', coords: [[23.72, 37.98], [25.4, 37.6], [27.36, 37.95]] },
    ],
  },

  // ──────────────── 4. ESTATUA DE ZEUS EN OLIMPIA (c. 435 a.C.) ────────────────
  {
    id: 'estatua-zeus-olimpia',
    order: 4,
    shortName: bt('Olimpia', 'Olympia'),
    fullName: bt('Estatua de Zeus en Olimpia', 'Statue of Zeus at Olympia'),
    yearLabel: bt('435 a.C.', '435 BC'),
    yearSort: -435,
    eraHeadline: bt('Grecia Clásica · Siglo de Pericles y víspera del Peloponeso', 'Classical Greece · Age of Pericles'),
    empireHost: bt('Santuario Panhelénico de Olimpia · Élide', 'Panhellenic Sanctuary of Olympia · Elis'),
    contextSummary: bt(
      'Fidias esculpe su Zeus de oro y marfil en plena rivalidad entre la Liga de Delos (Atenas) y la Liga del Peloponeso (Esparta), con el vasto Imperio Persa Aqueménida extendiéndose desde el Egeo hasta el Indo.',
      'Phidias completes his gold-and-ivory Zeus amidst the rivalry between Athens’ Delian League and Sparta’s Peloponnesian League, with Achaemenid Persia stretching from the Aegean to the Indus.',
    ),
    lat: 37.638,
    lng: 21.6301,
    camera: { lat: 37.8, lng: 25.8, zoom: 3.3, pitch: 22, bearing: 0 },
    miniatureUrl: 'assets/miniatures3d/estatua-zeus-olimpia.webp',
    photoUrl: 'assets/works/estatua-zeus-olimpia.jpg',
    polities: [
      {
        id: 'delian-league',
        name: bt('LIGA DE DELOS · ATENAS', 'DELIAN LEAGUE · ATHENS'),
        rulerOrEra: bt('Pericles', 'Pericles'),
        capital: bt('Atenas', 'Athens'),
        labelLat: 38.4,
        labelLng: 25.1,
        fill: '#2e6fa8',
        border: '#9ad0f8',
        polygons: [
          [[23.0, 38.6], [27.6, 39.8], [27.9, 36.8], [24.2, 36.6], [23.0, 38.6]],
          [[23.2, 40.9], [26.6, 41.2], [26.6, 39.9], [23.4, 39.9], [23.2, 40.9]],
        ],
      },
      {
        id: 'peloponnesian-league',
        name: bt('LIGA DEL PELOPONESO', 'PELOPONNESIAN LEAGUE'),
        rulerOrEra: bt('Esparta · Olimpia · Corinto', 'Sparta · Olympia · Corinth'),
        capital: bt('Esparta', 'Sparta'),
        labelLat: 37.1,
        labelLng: 21.8,
        fill: '#a8423a',
        border: '#f29e96',
        isWonderHost: true,
        polygons: [
          [[21.0, 38.4], [23.4, 38.4], [23.3, 36.4], [21.3, 36.5], [21.0, 38.4]],
        ],
      },
      {
        id: 'macedon-435',
        name: bt('REINO DE MACEDONIA', 'MACEDON'),
        rulerOrEra: bt('Pérdicas II', 'Perdiccas II'),
        capital: bt('Egas', 'Aigai'),
        labelLat: 41.2,
        labelLng: 21.8,
        fill: '#825596',
        border: '#cfa9df',
        polygons: [
          [[20.2, 42.0], [23.8, 41.8], [23.4, 39.8], [20.4, 39.8], [20.2, 42.0]],
        ],
      },
      {
        id: 'persia-435',
        name: bt('IMPERIO PERSA AQUEMÉNIDA', 'ACHAEMENID PERSIA'),
        rulerOrEra: bt('Artajerjes I', 'Artaxerxes I'),
        capital: bt('Persépolis / Susa', 'Persepolis / Susa'),
        labelLat: 35.8,
        labelLng: 42.0,
        fill: '#8d5b32',
        border: '#e5b98e',
        polygons: [
          [[27.8, 41.0], [45.0, 41.6], [68.0, 38.0], [67.0, 25.0], [48.2, 29.0], [34.2, 24.4], [25.6, 31.6], [33.8, 36.8], [27.8, 41.0]],
        ],
      },
      {
        id: 'thrace-odrysian',
        name: bt('REINO ODRISIO · TRACIA', 'THRACE · ODRYSIAN'),
        rulerOrEra: bt('Sitalces', 'Sitalces'),
        capital: bt('Uscudama', 'Uscudama'),
        labelLat: 42.4,
        labelLng: 26.2,
        fill: '#6e7c44',
        border: '#bfd18c',
        polygons: [
          [[23.8, 43.2], [28.6, 43.4], [28.8, 40.9], [24.2, 40.8], [23.8, 43.2]],
        ],
      },
      {
        id: 'rome-rep-435',
        name: bt('REPÚBLICA ROMANA', 'ROMAN REPUBLIC'),
        rulerOrEra: bt('Lacio y Etruria', 'Early Republic'),
        capital: bt('Roma', 'Rome'),
        labelLat: 42.2,
        labelLng: 12.6,
        fill: '#8f303e',
        border: '#df8c98',
        polygons: [
          [[11.4, 43.4], [14.6, 43.0], [15.4, 40.6], [12.0, 41.1], [11.4, 43.4]],
        ],
      },
      {
        id: 'carthage-435',
        name: bt('CARTAGO', 'CARTHAGE'),
        rulerOrEra: bt('Talasocracia Púnica', 'Punic Republic'),
        capital: bt('Cartago', 'Carthage'),
        labelLat: 35.6,
        labelLng: 10.6,
        fill: '#c26932',
        border: '#f0b186',
        polygons: [
          [[6.0, 37.0], [12.0, 37.4], [15.2, 32.8], [8.5, 33.4], [6.0, 37.0]],
        ],
      },
    ],
    cities: [
      { name: bt('Olimpia', 'Olympia'), lat: 37.64, lng: 21.63, isCapital: true },
      { name: bt('Atenas', 'Athens'), lat: 37.98, lng: 23.72, isCapital: true },
      { name: bt('Esparta', 'Sparta'), lat: 37.07, lng: 22.43, isCapital: true },
      { name: bt('Susa', 'Susa'), lat: 32.19, lng: 48.24, isCapital: true },
      { name: bt('Roma', 'Rome'), lat: 41.9, lng: 12.49, isCapital: true },
    ],
    routes: [
      { name: bt('Tregua Sagrada · Olimpia–Atenas', 'Olympic Sacred Route'), kind: 'land', coords: [[21.63, 37.64], [22.93, 37.94], [23.72, 37.98]] },
      { name: bt('Vía Marítima del Egeo', 'Aegean Sea Corridor'), kind: 'sea', coords: [[21.63, 37.64], [22.2, 36.2], [24.2, 36.8], [27.36, 37.95]] },
    ],
  },

  // ──────────────── 5. MAUSOLEO DE HALICARNASO (c. 350 a.C.) ────────────────
  {
    id: 'mausoleo-halicarnaso',
    order: 5,
    shortName: bt('Halicarnaso', 'Halicarnassus'),
    fullName: bt('Mausoleo de Halicarnaso', 'Mausoleum at Halicarnassus'),
    yearLabel: bt('350 a.C.', '350 BC'),
    yearSort: -350,
    eraHeadline: bt('Satrapía de Caria · Imperio Persa y Ascenso de Macedonia', 'Satrapy of Caria · Late Persian & Rise of Macedon'),
    empireHost: bt('Caria · Imperio Persa Aqueménida (Mausolo)', 'Caria · Achaemenid Empire (Satrap Mausolus)'),
    contextSummary: bt(
      'En el umbral del Helenismo, Mausolo gobierna la autónoma satrapía de Caria dentro del Imperio Persa mientras Filipo II fortalece Macedonia y Egipto disfruta de su última dinastía nativa (Dinastía XXX).',
      'On the eve of Hellenism, Mausolus rules semi-autonomous Caria under Persia while Philip II builds Macedon and Egypt enjoys its final native dynasty (30th Dynasty).',
    ),
    lat: 37.0379,
    lng: 27.4241,
    camera: { lat: 36.2, lng: 29.8, zoom: 3.3, pitch: 22, bearing: 0 },
    miniatureUrl: 'assets/miniatures3d/mausoleo-halicarnaso.webp',
    photoUrl: 'assets/works/mausoleo-halicarnaso.jpg',
    polities: [
      {
        id: 'caria-satrapy',
        name: bt('SATRAPÍA DE CARIA', 'SATRAPY OF CARIA'),
        rulerOrEra: bt('Mausolo y Artemisia II', 'Mausolus & Artemisia II'),
        capital: bt('Halicarnaso', 'Halicarnassus'),
        labelLat: 37.3,
        labelLng: 28.1,
        fill: '#d4a146',
        border: '#f7de9c',
        isWonderHost: true,
        polygons: [
          [[26.9, 37.9], [29.4, 37.9], [29.6, 36.5], [27.0, 36.4], [26.9, 37.9]],
        ],
      },
      {
        id: 'persia-350',
        name: bt('IMPERIO PERSA AQUEMÉNIDA', 'ACHAEMENID EMPIRE'),
        rulerOrEra: bt('Artajerjes III', 'Artaxerxes III'),
        capital: bt('Susa / Persépolis', 'Susa / Persepolis'),
        labelLat: 35.6,
        labelLng: 43.0,
        fill: '#7d4499',
        border: '#d6a9ec',
        polygons: [
          [[29.4, 41.2], [45.0, 41.6], [68.2, 38.0], [67.0, 25.0], [48.2, 29.0], [34.4, 30.8], [36.2, 36.6], [29.6, 36.6], [29.4, 41.2]],
        ],
      },
      {
        id: 'macedon-350',
        name: bt('MACEDONIA · FILIPO II', 'MACEDON · PHILIP II'),
        rulerOrEra: bt('Filipo II', 'Philip II'),
        capital: bt('Pella', 'Pella'),
        labelLat: 41.2,
        labelLng: 22.8,
        fill: '#467ca8',
        border: '#9fd0f2',
        polygons: [
          [[20.2, 42.2], [26.2, 42.0], [26.0, 40.1], [22.0, 39.2], [20.2, 40.4], [20.2, 42.2]],
        ],
      },
      {
        id: 'greece-350',
        name: bt('POLIS GRIEGAS', 'CLASSICAL GREECE'),
        rulerOrEra: bt('Atenas · Tebas · Esparta', 'Athens · Thebes · Sparta'),
        capital: bt('Atenas / Tebas', 'Athens / Thebes'),
        labelLat: 38.0,
        labelLng: 22.2,
        fill: '#3a8c7a',
        border: '#96dccb',
        polygons: [
          [[20.6, 39.1], [24.4, 39.1], [24.2, 36.4], [21.0, 36.4], [20.6, 39.1]],
        ],
      },
      {
        id: 'egypt-350',
        name: bt('EGIPTO · DINASTÍA XXX', 'EGYPT · 30TH DYNASTY'),
        rulerOrEra: bt('Nectanebo II', 'Nectanebo II'),
        capital: bt('Sebenitos / Menfis', 'Sebennytos / Memphis'),
        labelLat: 27.6,
        labelLng: 30.8,
        fill: '#b58d3c',
        border: '#e5cc8e',
        polygons: [
          [[25.4, 31.8], [32.6, 31.5], [34.2, 29.2], [33.8, 23.6], [28.4, 23.6], [25.4, 31.8]],
        ],
      },
      {
        id: 'rome-350',
        name: bt('REPÚBLICA ROMANA', 'ROMAN REPUBLIC'),
        rulerOrEra: bt('Expansión en Italia central', 'Central Italy Expansion'),
        capital: bt('Roma', 'Rome'),
        labelLat: 42.0,
        labelLng: 13.0,
        fill: '#9c3643',
        border: '#e4929c',
        polygons: [
          [[10.6, 44.0], [15.4, 43.2], [16.8, 39.8], [12.0, 41.0], [10.6, 44.0]],
        ],
      },
    ],
    cities: [
      { name: bt('Halicarnaso', 'Halicarnassus'), lat: 37.04, lng: 27.42, isCapital: true },
      { name: bt('Pella', 'Pella'), lat: 40.76, lng: 22.52, isCapital: true },
      { name: bt('Atenas', 'Athens'), lat: 37.98, lng: 23.72 },
      { name: bt('Sardes', 'Sardis'), lat: 38.49, lng: 28.04 },
      { name: bt('Menfis', 'Memphis'), lat: 29.85, lng: 31.25, isCapital: true },
    ],
    routes: [
      { name: bt('Ruta Caria–Sardes', 'Caria–Sardis Road'), kind: 'land', coords: [[27.42, 37.04], [27.36, 37.95], [28.04, 38.49]] },
      { name: bt('Corredor del Egeo', 'Aegean Maritime Lane'), kind: 'sea', coords: [[23.72, 37.98], [26.2, 37.4], [27.42, 37.04], mandraki] },
    ],
  },

  // ──────────────── 6. COLOSO DE RODAS (c. 280 a.C.) ────────────────
  {
    id: 'coloso-rodas',
    order: 6,
    shortName: bt('Rodas', 'Rhodes'),
    fullName: bt('Coloso de Rodas', 'Colossus of Rhodes'),
    yearLabel: bt('280 a.C.', '280 BC'),
    yearSort: -280,
    eraHeadline: bt('Mundo Helenístico · Los Reinos de los Diádocos', 'Hellenistic World · Kingdoms of the Diadochi'),
    empireHost: bt('República de Rodas (Independiente)', 'Independent Republic of Rhodes'),
    contextSummary: bt(
      'Tras la muerte de Alejandro Magno, su imperio se divide entre Seléucidas (Asia), Ptolomeos (Egipto) y Antigónidas (Macedonia). En el centro del Egeo, la república marítima de Rodas celebra su libertad levantando el Coloso de bronce a Helios.',
      'Following Alexander the Great’s death, his realm divides between the Seleucids (Asia), Ptolemies (Egypt) and Antigonids (Macedon). Between them, independent Rhodes raises the bronze Colossus of Helios.',
    ),
    ...RHODES_ANCHOR,
    camera: { lat: 35.8, lng: 30.8, zoom: 3.15, pitch: 22, bearing: 0 },
    miniatureUrl: 'assets/miniatures3d/coloso-rodas.webp',
    photoUrl: 'assets/works/coloso-rodas.jpg',
    polities: [
      {
        id: 'rhodes-280',
        name: bt('REPÚBLICA DE RODAS', 'REPUBLIC OF RHODES'),
        rulerOrEra: bt('Ciudad-Estado Marítima Independiente', 'Free Maritime Republic'),
        capital: bt('Rodas (Mandraki)', 'Rhodes (Mandraki)'),
        labelLat: 35.15,
        labelLng: 28.15,
        fill: '#e3b352',
        border: '#fff0bf',
        isWonderHost: true,
        polygons: [
          [[27.3, 37.0], [28.9, 36.9], [28.7, 35.8], [27.3, 35.9], [27.3, 37.0]],
        ],
      },
      {
        id: 'seleucid-280',
        name: bt('IMPERIO SELÉUCIDA', 'SELEUCID EMPIRE'),
        rulerOrEra: bt('Antíoco I Sóter', 'Antiochus I Soter'),
        capital: bt('Antioquía / Seleucia', 'Antioch / Seleucia'),
        labelLat: 34.4,
        labelLng: 43.2,
        fill: '#b58d38',
        border: '#f0d68a',
        polygons: [
          [[28.8, 39.2], [35.0, 39.2], [36.8, 41.0], [45.0, 41.2], [65.5, 37.0], [64.0, 26.2], [47.8, 29.5], [36.0, 33.4], [34.8, 36.8], [29.4, 36.8], [28.8, 39.2]],
        ],
      },
      {
        id: 'ptolemaic-280',
        name: bt('EGIPTO PTOLEMAICO', 'PTOLEMAIC EGYPT'),
        rulerOrEra: bt('Ptolomeo II Filadelfo', 'Ptolemy II Philadelphus'),
        capital: bt('Alejandría', 'Alexandria'),
        labelLat: 28.4,
        labelLng: 30.8,
        fill: '#2e6da8',
        border: '#8ec4f5',
        polygons: [
          [[19.8, 32.8], [32.6, 31.6], [35.4, 33.5], [36.0, 31.0], [34.2, 23.6], [28.4, 23.6], [19.8, 31.0], [19.8, 32.8]],
          [[32.1, 35.8], [34.8, 35.7], [34.4, 34.4], [32.2, 34.6], [32.1, 35.8]],
        ],
      },
      {
        id: 'antigonid-280',
        name: bt('MACEDONIA ANTIGÓNIDA', 'ANTIGONID MACEDON'),
        rulerOrEra: bt('Antígono II Gónatas', 'Antigonus II Gonatas'),
        capital: bt('Pella', 'Pella'),
        labelLat: 41.6,
        labelLng: 22.3,
        fill: '#5c4b9e',
        border: '#b5a6ee',
        polygons: [
          [[19.8, 42.2], [25.8, 41.8], [25.4, 37.6], [21.6, 36.6], [19.8, 40.4], [19.8, 42.2]],
        ],
      },
      {
        id: 'pergamon-280',
        name: bt('REINO DE PÉRGAMO', 'KINGDOM OF PERGAMON'),
        rulerOrEra: bt('Filetero', 'Philetaerus'),
        capital: bt('Pérgamo', 'Pergamon'),
        labelLat: 40.3,
        labelLng: 29.8,
        fill: '#8c446e',
        border: '#dfa2c4',
        polygons: [
          [[26.4, 40.4], [29.4, 40.2], [29.2, 38.4], [26.4, 38.4], [26.4, 40.4]],
        ],
      },
      {
        id: 'rome-280',
        name: bt('REPÚBLICA ROMANA', 'ROMAN REPUBLIC'),
        rulerOrEra: bt('Guerra contra Pirro', 'Pyrrhic War'),
        capital: bt('Roma', 'Rome'),
        labelLat: 42.1,
        labelLng: 13.7,
        fill: '#a62b3e',
        border: '#f094a2',
        polygons: [
          [[9.6, 44.6], [16.2, 43.4], [17.8, 39.6], [15.4, 38.6], [11.6, 41.2], [9.6, 44.6]],
        ],
      },
      {
        id: 'carthage-280',
        name: bt('CARTAGO', 'CARTHAGE'),
        rulerOrEra: bt('República Púnica', 'Punic Republic'),
        capital: bt('Cartago', 'Carthage'),
        labelLat: 35.1,
        labelLng: 8.6,
        fill: '#b55b33',
        border: '#eab190',
        polygons: [
          [[2.0, 36.8], [11.8, 37.4], [15.0, 32.8], [8.5, 33.4], [2.0, 36.8]],
        ],
      },
      {
        id: 'maurya-280',
        name: bt('IMPERIO MAURYA', 'MAURYA EMPIRE'),
        rulerOrEra: bt('Bindusara / Ashoka', 'Bindusara / Ashoka'),
        capital: bt('Pataliputra', 'Pataliputra'),
        labelLat: 25.0,
        labelLng: 76.5,
        fill: '#4c8056',
        border: '#9cd2a6',
        polygons: [
          [[67.5, 34.2], [85.0, 27.6], [82.0, 16.5], [72.0, 18.0], [67.5, 25.2], [67.5, 34.2]],
        ],
      },
    ],
    cities: [
      { name: bt('Rodas', 'Rhodes'), ...RHODES_ANCHOR, isCapital: true },
      { name: bt('Alejandría', 'Alexandria'), lat: 31.21, lng: 29.89, isCapital: true },
      { name: bt('Antioquía', 'Antioch'), lat: 36.2, lng: 36.16, isCapital: true },
      { name: bt('Pérgamo', 'Pergamon'), lat: 39.13, lng: 27.18, isCapital: true },
      { name: bt('Pella', 'Pella'), lat: 40.76, lng: 22.52, isCapital: true },
      { name: bt('Roma', 'Rome'), lat: 41.9, lng: 12.49, isCapital: true },
    ],
    routes: [
      { name: bt('Ruta Marítima Rodas–Alejandría', 'Rhodes–Alexandria Sea Lane'), kind: 'sea', coords: [mandraki, [28.9, 34.0], [29.89, 31.21]] },
      { name: bt('Ruta Comercial del Egeo', 'Aegean Maritime Network'), kind: 'sea', coords: [[23.72, 37.98], [26.3, 37.2], mandraki, [33.2, 35.1], [36.16, 36.2]] },
    ],
  },

  // ──────────────── 7. FARO DE ALEJANDRÍA (c. 247 a.C.) ────────────────
  {
    id: 'faro-alejandria',
    order: 7,
    shortName: bt('Alejandría', 'Alexandria'),
    fullName: bt('Faro de Alejandría', 'Lighthouse of Alexandria'),
    yearLabel: bt('247 a.C.', '247 BC'),
    yearSort: -247,
    eraHeadline: bt('Egipto Ptolemaico · Apogeo Científico y Marítimo Helenístico', 'Ptolemaic Egypt · Hellenistic Maritime Peak'),
    empireHost: bt('Egipto Ptolemaico (Ptolomeo II y III)', 'Ptolemaic Kingdom (Ptolemy II & III)'),
    contextSummary: bt(
      'Culminado bajo Ptolomeo II Filadelfo, el Faro guía a la flota más poderosa del Mediterráneo hacia la Biblioteca y el Museion de Alejandría, en equilibrio con el Imperio Seléucida, la naciente Partia y Roma tras la Primera Guerra Púnica.',
      'Completed under Ptolemy II Philadelphus, the Pharos guides the Mediterranean’s strongest fleet toward Alexandria’s Library, balanced against Seleucid Asia, emerging Parthia, and post-First Punic War Rome.',
    ),
    lat: 31.214,
    lng: 29.8856,
    camera: { lat: 32.0, lng: 30.2, zoom: 3.15, pitch: 22, bearing: 0 },
    miniatureUrl: 'assets/miniatures3d/faro-alejandria.webp',
    photoUrl: 'assets/works/faro-alejandria.jpg',
    polities: [
      {
        id: 'ptolemaic-247',
        name: bt('EGIPTO PTOLEMAICO', 'PTOLEMAIC EMPIRE'),
        rulerOrEra: bt('Ptolomeo III Evérgetes', 'Ptolemy III Euergetes'),
        capital: bt('Alejandría', 'Alexandria'),
        labelLat: 28.0,
        labelLng: 30.8,
        fill: '#2e72b0',
        border: '#9bd2ff',
        isWonderHost: true,
        polygons: [
          [[19.4, 33.0], [32.6, 31.6], [35.6, 34.4], [36.2, 31.0], [34.2, 23.6], [28.4, 23.6], [19.4, 31.0], [19.4, 33.0]],
          [[32.1, 35.8], [34.8, 35.7], [34.4, 34.4], [32.2, 34.6], [32.1, 35.8]],
        ],
      },
      {
        id: 'seleucid-247',
        name: bt('IMPERIO SELÉUCIDA', 'SELEUCID EMPIRE'),
        rulerOrEra: bt('Seleuco II Calinico', 'Seleucus II'),
        capital: bt('Antioquía', 'Antioch'),
        labelLat: 35.6,
        labelLng: 42.4,
        fill: '#b58d38',
        border: '#f0d68a',
        polygons: [
          [[29.0, 39.2], [35.2, 39.2], [36.8, 41.0], [45.0, 41.2], [54.0, 37.2], [53.2, 27.6], [47.8, 29.5], [36.0, 34.4], [34.8, 36.8], [29.4, 36.8], [29.0, 39.2]],
        ],
      },
      {
        id: 'parthia-247',
        name: bt('REINO DE PARTIA', 'EMERGING PARTHIA'),
        rulerOrEra: bt('Arsaces I (fundación)', 'Arsaces I (founded)'),
        capital: bt('Nisa / Hecatómpilos', 'Nisa / Hecatompylos'),
        labelLat: 36.2,
        labelLng: 58.6,
        fill: '#7d4499',
        border: '#d6a9ec',
        polygons: [
          [[53.6, 39.0], [62.2, 38.6], [62.0, 31.2], [54.0, 31.2], [53.6, 39.0]],
        ],
      },
      {
        id: 'rhodes-247',
        name: bt('REPÚBLICA DE RODAS', 'REPUBLIC OF RHODES'),
        rulerOrEra: bt('Aliada comercial', 'Maritime Ally'),
        capital: bt('Rodas', 'Rhodes'),
        labelLat: 36.5,
        labelLng: 28.2,
        fill: '#e3b352',
        border: '#fff0bf',
        polygons: [
          [[27.3, 37.0], [28.9, 36.9], [28.7, 35.8], [27.3, 35.9], [27.3, 37.0]],
        ],
      },
      {
        id: 'antigonid-247',
        name: bt('MACEDONIA ANTIGÓNIDA', 'ANTIGONID MACEDON'),
        rulerOrEra: bt('Antígono II Gónatas', 'Antigonus II Gonatas'),
        capital: bt('Pella', 'Pella'),
        labelLat: 40.6,
        labelLng: 22.4,
        fill: '#5c4b9e',
        border: '#b5a6ee',
        polygons: [
          [[19.8, 42.2], [25.8, 41.8], [25.4, 37.6], [21.6, 36.6], [19.8, 40.4], [19.8, 42.2]],
        ],
      },
      {
        id: 'rome-247',
        name: bt('REPÚBLICA ROMANA', 'ROMAN REPUBLIC'),
        rulerOrEra: bt('Tras la I Guerra Púnica', 'Post-First Punic War'),
        capital: bt('Roma', 'Rome'),
        labelLat: 42.0,
        labelLng: 13.4,
        fill: '#a62b3e',
        border: '#f094a2',
        polygons: [
          [[9.6, 44.6], [16.4, 43.4], [18.0, 39.6], [15.2, 37.0], [12.4, 37.8], [11.6, 41.2], [9.6, 44.6]],
        ],
      },
      {
        id: 'carthage-247',
        name: bt('CARTAGO', 'CARTHAGE'),
        rulerOrEra: bt('Amílcar Barca', 'Hamilcar Barca'),
        capital: bt('Cartago', 'Carthage'),
        labelLat: 35.6,
        labelLng: 9.6,
        fill: '#b55b33',
        border: '#eab190',
        polygons: [
          [[1.5, 36.8], [11.6, 37.4], [14.8, 32.8], [8.5, 33.4], [1.5, 36.8]],
        ],
      },
    ],
    cities: [
      { name: bt('Alejandría', 'Alexandria'), lat: 31.21, lng: 29.89, isCapital: true },
      { name: bt('Rodas', 'Rhodes'), ...RHODES_ANCHOR },
      { name: bt('Antioquía', 'Antioch'), lat: 36.2, lng: 36.16, isCapital: true },
      { name: bt('Cirene', 'Cyrene'), lat: 32.82, lng: 21.86 },
      { name: bt('Roma', 'Rome'), lat: 41.9, lng: 12.49, isCapital: true },
      { name: bt('Cartago', 'Carthage'), lat: 36.85, lng: 10.33, isCapital: true },
    ],
    routes: [
      { name: bt('Ruta de Trigo Alejandría–Roma', 'Alexandria–Rome Grain Route'), kind: 'sea', coords: [[29.89, 31.21], [23.8, 34.4], [16.5, 36.8], [12.49, 41.9]] },
      { name: bt('Ruta Alejandría–Rodas–Éfeso', 'Alexandria–Rhodes Sea Corridor'), kind: 'sea', coords: [[29.89, 31.21], mandraki, [27.36, 37.95]] },
    ],
  },
];

export function buildAncientPolitiesGeoJSON(
  wonderId: AncientWonderId | null,
  polities: AncientPolity[],
  exactGeoMap?: ExactPolityGeoMap,
): FeatureCollection<Polygon | MultiPolygon> {
  const features: Feature<Polygon | MultiPolygon>[] = [];
  for (const p of polities) {
    const exact = wonderId && exactGeoMap ? exactGeoMap.get(`${wonderId}:${p.id}`) : undefined;
    if (exact) {
      features.push({
        type: 'Feature',
        properties: {
          id: p.id,
          fill: p.fill,
          border: p.border,
          isHost: p.isWonderHost ? 1 : 0,
        },
        geometry: exact,
      });
      continue;
    }
    for (const ring of p.polygons) {
      features.push({
        type: 'Feature',
        properties: {
          id: p.id,
          fill: p.fill,
          border: p.border,
          isHost: p.isWonderHost ? 1 : 0,
        },
        geometry: { type: 'Polygon', coordinates: [ring] },
      });
    }
  }
  return { type: 'FeatureCollection', features };
}

export function buildAncientRoutesGeoJSON(routes: AncientRoute[]): FeatureCollection<LineString> {
  return {
    type: 'FeatureCollection',
    features: routes.map((r) => ({
      type: 'Feature',
      properties: { kind: r.kind },
      geometry: { type: 'LineString', coordinates: r.coords },
    })),
  };
}

export function buildAncientGraticuleGeoJSON(): FeatureCollection<LineString> {
  const features: Feature<LineString>[] = [];
  for (let lng = -180; lng < 180; lng += 15) {
    const coords: [number, number][] = [];
    for (let lat = -75; lat <= 75; lat += 5) coords.push([lng, lat]);
    features.push({
      type: 'Feature',
      properties: { kind: lng === 0 ? 'prime' : 'grid' },
      geometry: { type: 'LineString', coordinates: coords },
    });
  }
  for (let lat = -60; lat <= 60; lat += 15) {
    const coords: [number, number][] = [];
    for (let lng = -180; lng <= 180; lng += 5) coords.push([lng, lat]);
    features.push({
      type: 'Feature',
      properties: { kind: lat === 0 || Math.abs(lat) === 23.5 ? 'axis' : 'grid' },
      geometry: { type: 'LineString', coordinates: coords },
    });
  }
  return { type: 'FeatureCollection', features };
}

export function buildAncientCitiesGeoJSON(cities: AncientCityPin[]): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: cities.map((c) => ({
      type: 'Feature',
      properties: { isCapital: c.isCapital ? 1 : 0 },
      geometry: { type: 'Point', coordinates: [c.lng, c.lat] },
    })),
  };
}

import type { FeatureCollection, LineString } from 'geojson';
import type { HistoricalCityMarker, HistoricalEpoch } from './historicalWorld';
import type { HistoricalWorldMeta } from './moroccoWorld';

// ═══════════════════ CALIBRATED GLOBAL POLYGONS FOR BRITISH & FRENCH EMPIRES ═══════════════════

const POLY_UK_ISLES: [number, number][] = [
  [-6.2, 50.1], [-1.5, 50.8], [1.8, 52.6], [-1.6, 55.8], [-5.2, 58.6], [-6.8, 55.2], [-5.5, 51.6], [-6.2, 50.1],
];
const POLY_IRELAND: [number, number][] = [
  [-10.2, 51.6], [-6.1, 52.2], [-5.9, 55.2], [-9.8, 54.4], [-10.2, 51.6],
];
const POLY_THIRTEEN_COLONIES: [number, number][] = [
  [-81.4, 30.8], [-75.4, 35.4], [-73.8, 40.7], [-67.0, 45.0], [-71.5, 45.2], [-79.8, 42.2], [-84.5, 34.8], [-81.4, 30.8],
];
const POLY_CANADA_EAST: [number, number][] = [
  [-83.0, 42.2], [-66.5, 45.0], [-53.0, 47.5], [-56.0, 53.5], [-79.0, 52.5], [-85.0, 46.5], [-83.0, 42.2],
];
const POLY_CANADA_FULL: [number, number][] = [
  [-139.0, 60.0], [-123.0, 49.0], [-95.0, 49.0], [-82.0, 42.5], [-60.0, 46.5], [-53.0, 48.0],
  [-64.0, 60.0], [-88.0, 68.0], [-134.0, 69.5], [-139.0, 60.0],
];
const POLY_INDIA_RAJ: [number, number][] = [
  [66.8, 24.8], [72.6, 20.5], [77.5, 8.2], [80.4, 13.5], [88.5, 22.0], [97.2, 16.5], [98.5, 24.5],
  [92.0, 27.8], [80.0, 30.5], [73.5, 34.8], [67.0, 30.2], [66.8, 24.8],
];
const POLY_BENGAL_1763: [number, number][] = [
  [85.2, 21.8], [91.8, 22.4], [91.5, 26.2], [85.0, 26.0], [85.2, 21.8],
];
const POLY_AUSTRALIA: [number, number][] = [
  [114.0, -22.0], [130.0, -12.0], [142.5, -11.2], [153.5, -28.0], [149.8, -37.6], [138.5, -35.2],
  [115.2, -34.2], [114.0, -22.0],
];
const POLY_NEW_ZEALAND: [number, number][] = [
  [167.2, -46.2], [174.5, -41.4], [178.2, -37.6], [172.8, -34.6], [171.2, -41.5], [167.2, -46.2],
];
const POLY_EGYPT_SUDAN: [number, number][] = [
  [25.0, 31.4], [34.4, 31.2], [38.2, 18.2], [35.4, 5.2], [27.0, 6.0], [23.8, 16.5], [25.0, 31.4],
];
const POLY_SOUTH_EAST_AFRICA_BR: [number, number][] = [
  [16.5, -28.5], [18.5, -34.5], [28.2, -33.0], [32.8, -26.8], [35.5, -11.0], [40.8, -1.5],
  [35.2, 4.2], [29.6, -1.5], [28.4, -12.5], [21.0, -18.0], [16.5, -28.5],
];
const POLY_NIGERIA_GHANA_BR: [number, number][] = [
  [-3.0, 5.2], [2.8, 6.4], [13.5, 4.4], [14.2, 13.0], [2.8, 13.6], [-2.8, 10.6], [-3.0, 5.2],
];
const POLY_IRAQ_PALESTINE_BR: [number, number][] = [
  [34.3, 31.2], [35.8, 33.2], [44.2, 37.0], [48.5, 30.0], [44.5, 29.2], [35.0, 29.5], [34.3, 31.2],
];
const POLY_MALAYA_BR: [number, number][] = [
  [100.2, 6.2], [104.2, 1.3], [103.2, 5.5], [116.5, 6.5], [115.0, 1.8], [100.2, 6.2],
];

// France Polygons
const POLY_FRANCE_HEX: [number, number][] = [
  [-4.6, 48.4], [2.4, 51.0], [8.1, 49.0], [7.5, 43.8], [3.1, 42.5], [-1.7, 43.4], [-1.5, 46.2], [-4.6, 48.4],
];
const POLY_NEW_FRANCE_1713: [number, number][] = [
  [-98.0, 29.5], [-89.5, 29.2], [-84.5, 34.8], [-76.0, 44.0], [-61.0, 47.0], [-66.0, 51.0],
  [-86.0, 50.0], [-104.0, 48.0], [-102.0, 36.0], [-98.0, 29.5],
];
const POLY_NAPOLEONIC_EUROPE_1812: [number, number][] = [
  [-5.2, 48.5], [2.6, 51.1], [9.2, 54.0], [21.5, 54.4], [23.8, 50.8], [16.5, 45.2],
  [18.2, 40.2], [12.4, 41.8], [7.6, 43.8], [3.0, 41.2], [-6.2, 36.4], [-9.0, 43.2], [-1.7, 43.5], [-5.2, 48.5],
];
const POLY_FRENCH_MAGHREB_WEST_AFRICA: [number, number][] = [
  [-17.2, 14.8], [-12.0, 21.0], [-8.8, 27.6], [-6.8, 34.0], [-1.8, 35.2], [10.8, 37.2],
  [11.4, 32.8], [14.5, 22.8], [23.2, 15.5], [22.0, 4.5], [9.2, 3.8], [1.8, 6.2], [-7.5, 4.6], [-15.8, 11.2], [-17.2, 14.8],
];
const POLY_FRENCH_INDOCHINA: [number, number][] = [
  [101.2, 20.5], [107.8, 21.6], [109.2, 13.0], [105.0, 8.8], [102.8, 12.2], [100.5, 19.2], [101.2, 20.5],
];
const POLY_MADAGASCAR: [number, number][] = [
  [43.6, -25.2], [47.2, -25.0], [50.2, -15.2], [49.2, -12.0], [44.2, -18.5], [43.6, -25.2],
];
const POLY_FRENCH_GUIANA: [number, number][] = [
  [-54.5, 5.6], [-51.7, 4.2], [-52.6, 2.2], [-54.4, 2.4], [-54.5, 5.6],
];
const POLY_ALGERIA_1885: [number, number][] = [
  [-2.2, 35.1], [10.8, 37.2], [11.2, 32.5], [8.5, 27.5], [-1.5, 27.5], [-2.2, 35.1],
];

// ═══════════════════ 1. BRITISH EMPIRE (1607 – 2026) ═══════════════════

export const BRITAIN_HISTORICAL_EPOCHS: HistoricalEpoch[] = [
  {
    id: 'uk-1607',
    year: 1607,
    yearLabel: { es: '1607 – 1688', en: '1607 – 1688' },
    romanNumeral: 'XVII',
    phaseTitle: { es: 'Primeras Colonias Atlánticas y Compañía de las Indias', en: 'Atlantic Plantations & East India Company' },
    rulersLabel: { es: 'Jacobo I · Carlos I · Oliver Cromwell · Carlos II', en: 'James I · Charles I · Cromwell · Charles II' },
    headline: {
      es: 'Nacimiento de la proyección oceánica inglesa: Jamestown (1607), Barbados, Nueva York (1664) y factorías en Surat y Madrás.',
      en: 'Birth of English oceanic reach: Jamestown (1607), Barbados, New York (1664), and trading posts at Surat & Madras.',
    },
    summary: {
      es: 'Tras la derrota de la Armada y la fundación de la East India Company (1600), Inglaterra consolida sus trece colonias en la costa atlántica norteamericana, islas azucareras del Caribe y primeros enclaves comerciales en la India.',
      en: 'Following the East India Company charter (1600), England builds its North American Atlantic settlements, Caribbean sugar islands, and initial trading factories in India.',
    },
    documentaryCaption: {
      es: '1607 · Navíos ingleses cruzan el Atlántico hacia Virginia mientras la Compañía de las Indias abre factorías en Asia.',
      en: '1607 · English ships cross the Atlantic to Virginia while the East India Company opens factories in Asia.',
    },
    areaSqKm: '1,25 M km²',
    areaSqKmNumeric: 1.25,
    camera: { lat: 41.0, lng: -32.0, zoom: 2.4, pitch: 26, bearing: 0 },
    romanPolygons: [POLY_UK_ISLES, POLY_IRELAND],
    easternRomanPolygons: [POLY_THIRTEEN_COLONIES],
    campaigns: [
      { id: 'uk-c-jamestown', name: { es: 'Flota Atlántica · Virginia y Nueva Inglaterra', en: 'Atlantic Fleet · Virginia & New England' }, yearTag: '1607–1630', kind: 'roman', coords: [[-4.1, 50.4], [-36.0, 44.0], [-76.7, 37.2]] },
      { id: 'uk-c-eic', name: { es: 'Ruta Compañía de las Indias Orientales', en: 'East India Company Sea Lane' }, yearTag: '1608–1639', kind: 'roman', coords: [[-1.5, 50.8], [-17.0, 14.0], [18.4, -34.0], [72.8, 19.0]] },
    ],
    provinces: [
      { name: 'GREAT BRITAIN', lat: 54.0, lng: -2.0 },
      { name: 'THIRTEEN COLONIES', lat: 38.5, lng: -76.5 },
    ],
    contemporaries: [
      {
        id: 'uk-rival-es-1607',
        name: { es: 'Monarquía Hispánica', en: 'Spanish Monarchy' },
        latinLabel: 'IMPERIO ESPAÑOL',
        region: { es: 'Europa y América', en: 'Europe & Americas' },
        capital: { es: 'Madrid', en: 'Madrid' },
        color: '#9A2E2E',
        borderColor: '#F3B478',
        labelLat: 40.4,
        labelLng: -4.0,
        summary: { es: 'Primera superpotencia global de los Austrias, dominando América del Sur, Nueva España y Filipinas.', en: 'Global Habsburg monarchy dominating the Americas and the Pacific.' },
        relationToRome: { es: 'Rivalidad marítima y corsaria en el Caribe y Atlántico.', en: 'Maritime and privateering rivalry across the Atlantic and Caribbean.' },
        contemporaryArchitecture: { es: 'Barroco hispánico y trazado de ciudades virreinales en damero.', en: 'Hispanic Baroque and gridded viceregal cities.' },
        polygons: [[[-9.5, 43.3], [-1.8, 43.4], [3.2, 42.4], [-0.5, 37.5], [-5.8, 36.0], [-9.2, 37.0], [-9.5, 43.3]]],
      },
    ],
  },
  {
    id: 'uk-1763',
    year: 1763,
    yearLabel: { es: '1707 – 1775', en: '1707 – 1775' },
    romanNumeral: 'XVIII',
    phaseTitle: { es: 'Primer Imperio Británico · Paz de París y Bengala', en: 'First British Empire · Treaty of Paris & Bengal' },
    rulersLabel: { es: 'Acta de Unión (1707) · Jorge II · Jorge III · Robert Clive', en: 'Act of Union (1707) · George II · George III' },
    headline: {
      es: 'Tras la Guerra de los Siete Años (1763), Gran Bretaña conquista Canadá a Francia y domina Bengala tras Plassey (1757).',
      en: 'After the Seven Years’ War (1763), Britain acquires French Canada and rules Bengal after Plassey (1757).',
    },
    summary: {
      es: 'La victoria en Quebec (1759) y Plassey (1757) convierte a la Royal Navy en dueña de los océanos. Londres se erige como capital financiera mundial mientras estallan las tensiones fiscales con las Trece Colonias.',
      en: 'Victories at Quebec (1759) and Plassey (1757) establish Royal Navy supremacy while fiscal disputes brew in the Thirteen Colonies.',
    },
    documentaryCaption: {
      es: '1763 · Gran Bretaña domina el Atlántico Norte desde Canadá hasta Florida y toma el control fiscal de Bengala.',
      en: '1763 · Britain commands North America from Canada to Florida and assumes rule over Bengal.',
    },
    areaSqKm: '4,80 M km²',
    areaSqKmNumeric: 4.8,
    camera: { lat: 36.0, lng: -18.0, zoom: 2.0, pitch: 24, bearing: 0 },
    romanPolygons: [POLY_UK_ISLES, POLY_IRELAND, POLY_THIRTEEN_COLONIES, POLY_CANADA_EAST],
    easternRomanPolygons: [POLY_BENGAL_1763],
    campaigns: [
      { id: 'uk-c-quebec', name: { es: 'Expedición Naval a Quebec (Wolfe)', en: 'Naval Assault on Quebec (Wolfe)' }, yearTag: '1759', kind: 'roman', coords: [[-4.1, 50.4], [-55.0, 47.0], [-71.2, 46.8]] },
      { id: 'uk-c-plassey', name: { es: 'Campaña de Bengala · Batalla de Plassey', en: 'Bengal Campaign · Battle of Plassey' }, yearTag: '1757', kind: 'roman', coords: [[80.2, 13.0], [88.3, 22.5], [88.25, 23.8]] },
    ],
    provinces: [
      { name: 'GREAT BRITAIN', lat: 54.0, lng: -2.0 },
      { name: 'BRITISH NORTH AMERICA', lat: 46.0, lng: -74.0 },
      { name: 'BENGAL PRESIDENCY', lat: 23.5, lng: 88.3 },
    ],
    contemporaries: [],
  },
  {
    id: 'uk-1815',
    year: 1815,
    yearLabel: { es: '1788 – 1815', en: '1788 – 1815' },
    romanNumeral: 'XIX',
    phaseTitle: { es: 'Trafalgar, Waterloo y Giro hacia Asia y Australia', en: 'Trafalgar, Waterloo & Pivot to Asia–Pacific' },
    rulersLabel: { es: 'Jorge III · Almirante Nelson · Duque de Wellington', en: 'George III · Admiral Nelson · Duke of Wellington' },
    headline: {
      es: 'Tras perder EE. UU. (1783), el Imperio pivota hacia la India, coloniza Australia (1788) y aplasta a Napoleón en Trafalgar (1805) y Waterloo (1815).',
      en: 'After US independence (1783), Britain pivots to India, settles Australia (1788), and defeats Napoleon at Trafalgar and Waterloo.',
    },
    summary: {
      es: 'Inicia la Pax Britannica: dominio naval indiscutido en el Mediterráneo (Gibraltar, Malta), el Cabo de Buena Esperanza, Ceilán, India y el continente australiano, respaldado por la Revolución Industrial.',
      en: 'Pax Britannica begins: undisputed sea power linking Gibraltar, Malta, Cape Town, Ceylon, India, and Australia, powered by the Industrial Revolution.',
    },
    documentaryCaption: {
      es: '1815 · Tras Trafalgar y Waterloo, la Royal Navy controla los estrechos clave del planeta y abre la Pax Britannica.',
      en: '1815 · After Trafalgar and Waterloo, the Royal Navy commands global chokepoints and opens Pax Britannica.',
    },
    areaSqKm: '13,50 M km²',
    areaSqKmNumeric: 13.5,
    camera: { lat: 24.0, lng: 35.0, zoom: 1.85, pitch: 22, bearing: 0 },
    romanPolygons: [POLY_UK_ISLES, POLY_IRELAND, POLY_CANADA_FULL, POLY_INDIA_RAJ],
    easternRomanPolygons: [POLY_AUSTRALIA],
    campaigns: [
      { id: 'uk-c-trafalgar', name: { es: 'Flota de Nelson · Batalla de Trafalgar', en: 'Nelson’s Fleet · Battle of Trafalgar' }, yearTag: '1805', kind: 'roman', coords: [[-1.1, 50.8], [-9.2, 38.7], [-6.0, 36.2]] },
      { id: 'uk-c-firstfleet', name: { es: 'Primera Flota a Sídney (Australia)', en: 'First Fleet to Sydney (Australia)' }, yearTag: '1788', kind: 'roman', coords: [[-1.1, 50.8], [-17.5, 14.5], [18.4, -34.0], [115.0, -35.0], [151.2, -33.8]] },
    ],
    provinces: [
      { name: 'UNITED KINGDOM', lat: 54.0, lng: -2.0 },
      { name: 'BRITISH INDIA', lat: 22.0, lng: 79.0 },
      { name: 'NEW SOUTH WALES', lat: -27.0, lng: 135.0 },
    ],
    contemporaries: [],
  },
  {
    id: 'uk-1897',
    year: 1897,
    yearLabel: { es: '1858 – 1901', en: '1858 – 1901' },
    romanNumeral: 'XIX',
    phaseTitle: { es: 'Imperio Victoriano · Raj Británico y Reparto de África', en: 'Victorian Empire · British Raj & Scramble for Africa' },
    rulersLabel: { es: 'Reina Victoria (Emperatriz de la India) · Disraeli · Gladstone', en: 'Queen Victoria · Benjamin Disraeli · Gladstone' },
    headline: {
      es: '«El imperio donde nunca se pone el sol»: Canal de Suez (1882), Raj de la India, Canadá, Australia, Nueva Zelanda y corredor africano.',
      en: '“The empire on which the sun never sets”: Suez Canal, Indian Raj, Canada, Australia, New Zealand, and African corridors.',
    },
    summary: {
      es: 'La era victoriana une ferrocarriles, telégrafo submarino y arquitectura imperial de hierro y vidrio (Crystal Palace 1851, Palacio de Westminster) con el dominio sobre Egipto, Sudán, Sudáfrica, Nigeria, Birmania y Malasia.',
      en: 'The Victorian era pairs iron-and-glass architecture (Crystal Palace, Palace of Westminster) and global telegraph cables with rule across India, Suez, Africa, and Oceania.',
    },
    documentaryCaption: {
      es: '1897 · Jubileo de Diamante de la Reina Victoria: el ferrocarril y los vapores conectan Londres, Suez, Calcuta, Ciudad del Cabo y Sídney.',
      en: '1897 · Queen Victoria’s Diamond Jubilee: steamships and railways link London, Suez, Calcutta, Cape Town, and Sydney.',
    },
    areaSqKm: '29,40 M km²',
    areaSqKmNumeric: 29.4,
    camera: { lat: 18.0, lng: 42.0, zoom: 1.75, pitch: 20, bearing: 0 },
    romanPolygons: [POLY_UK_ISLES, POLY_IRELAND, POLY_CANADA_FULL, POLY_INDIA_RAJ, POLY_AUSTRALIA, POLY_NEW_ZEALAND],
    easternRomanPolygons: [POLY_EGYPT_SUDAN, POLY_SOUTH_EAST_AFRICA_BR, POLY_NIGERIA_GHANA_BR, POLY_MALAYA_BR],
    campaigns: [
      { id: 'uk-c-suez', name: { es: 'Ruta Imperial del Canal de Suez a la India', en: 'Imperial Suez Canal Route to India' }, yearTag: '1869–1882', kind: 'roman', coords: [[-1.1, 50.8], [-5.3, 36.1], [32.3, 31.2], [45.0, 12.8], [72.8, 19.0]] },
      { id: 'uk-c-cape-cairo', name: { es: 'Corredor El Cairo – El Cabo', en: 'Cape-to-Cairo Axis' }, yearTag: '1882–1898', kind: 'roman', coords: [[31.2, 30.0], [32.5, 15.6], [36.8, -1.3], [28.0, -26.2], [18.4, -33.9]] },
    ],
    provinces: [
      { name: 'DOMINION OF CANADA', lat: 56.0, lng: -102.0 },
      { name: 'BRITISH RAJ', lat: 22.5, lng: 79.0 },
      { name: 'BRITISH AFRICA', lat: -8.0, lng: 28.0 },
      { name: 'AUSTRALASIA', lat: -25.0, lng: 134.0 },
    ],
    contemporaries: [],
  },
  {
    id: 'uk-1922',
    year: 1922,
    yearLabel: { es: '1919 – 1939', en: '1919 – 1939' },
    romanNumeral: 'XX',
    phaseTitle: { es: 'Máxima Extensión Histórica · Mandatos de Oriente Medio', en: 'Territorial Peak (35.5 M km²) · Middle East Mandates' },
    rulersLabel: { es: 'Jorge V · David Lloyd George · Mandatos Sociedad de Naciones', en: 'George V · Lloyd George · League of Nations Mandates' },
    headline: {
      es: 'Cénit territorial de la historia humana (35,5 M km², 24 % de la superficie terrestre) al sumar Palestina, Irak, Transjordania y Tanganica.',
      en: 'Largest territorial empire in history (35.5 M km², 24% of Earth’s land) adding Iraq, Palestine, Transjordan, and Tanganyika.',
    },
    summary: {
      es: 'Tras la Primera Guerra Mundial el Imperio alcanza su superficie récord, integrando los mandatos de Oriente Medio y el antiguo África Oriental Alemana, mientras los dominios blancos adquieren soberanía en el Estatuto de Westminster (1931).',
      en: 'Post-WWI mandates bring the Empire to its historical peak, even as Dominions gain autonomy under the 1931 Statute of Westminster.',
    },
    documentaryCaption: {
      es: '1922 · El Imperio Británico alcanza su máxima extensión histórica: 35,5 millones de km² y una cuarta parte de la población mundial.',
      en: '1922 · The British Empire reaches its absolute peak: 35.5 million sq km and a quarter of humanity.',
    },
    areaSqKm: '35,50 M km²',
    areaSqKmNumeric: 35.5,
    camera: { lat: 22.0, lng: 32.0, zoom: 1.75, pitch: 22, bearing: 0 },
    romanPolygons: [POLY_UK_ISLES, POLY_CANADA_FULL, POLY_INDIA_RAJ, POLY_AUSTRALIA, POLY_NEW_ZEALAND, POLY_SOUTH_EAST_AFRICA_BR],
    easternRomanPolygons: [POLY_EGYPT_SUDAN, POLY_NIGERIA_GHANA_BR, POLY_IRAQ_PALESTINE_BR, POLY_MALAYA_BR],
    campaigns: [
      { id: 'uk-c-me', name: { es: 'Campañas de Mesopotamia y Palestina', en: 'Mesopotamia & Palestine Fronts' }, yearTag: '1917–1920', kind: 'roman', coords: [[31.2, 30.0], [35.2, 31.8], [44.4, 33.3]] },
    ],
    provinces: [
      { name: 'BRITISH EMPIRE · PEAK 1922', lat: 25.0, lng: 45.0 },
      { name: 'INDIA & BURMA', lat: 22.5, lng: 81.0 },
      { name: 'MANDATES · IRAQ / PALESTINE', lat: 32.5, lng: 40.0 },
    ],
    contemporaries: [],
  },
  {
    id: 'uk-1960',
    year: 1960,
    yearLabel: { es: '1947 – 1971', en: '1947 – 1971' },
    romanNumeral: 'XX',
    phaseTitle: { es: 'Descolonización · Partición de la India y «Viento de Cambio»', en: 'Decolonization · Indian Independence & Wind of Change' },
    rulersLabel: { es: 'Jorge VI · Isabel II · Clement Attlee · Harold Macmillan', en: 'George VI · Elizabeth II · Attlee · Macmillan' },
    headline: {
      es: 'Independencia de India y Pakistán (1947), crisis de Suez (1956) y emancipación de Ghana, Nigeria, Kenia y Malasia.',
      en: 'Independence of India & Pakistan (1947), Suez Crisis (1956), and decolonization across Africa and Asia.',
    },
    summary: {
      es: 'Tras la Segunda Guerra Mundial se acelera el desmantelamiento pacífico y negociado del imperio colonial, transformando los antiguos territorios en repúblicas y reinos soberanos asociados a la Commonwealth.',
      en: 'Post-WWII decolonization reshapes Asia and Africa into sovereign states linked through the modern Commonwealth of Nations.',
    },
    documentaryCaption: {
      es: '1947–1965 · La independencia de la India y el «Viento de Cambio» africano cierran la era imperial y dan paso a la Commonwealth.',
      en: '1947–1965 · Indian independence and Africa’s “Wind of Change” transform empire into the Commonwealth.',
    },
    areaSqKm: '3,60 M km²',
    areaSqKmNumeric: 3.6,
    camera: { lat: 34.0, lng: 14.0, zoom: 2.3, pitch: 24, bearing: 0 },
    romanPolygons: [POLY_UK_ISLES],
    easternRomanPolygons: [POLY_MALAYA_BR],
    campaigns: [
      { id: 'uk-c-decol', name: { es: 'Retirada Imperial y Traspaso de Soberanía', en: 'Imperial Withdrawal & Independence' }, yearTag: '1947–1965', kind: 'migration', coords: [[77.2, 28.6], [31.2, 30.0], [-0.1, 51.5]] },
    ],
    provinces: [
      { name: 'UNITED KINGDOM', lat: 54.5, lng: -2.5 },
      { name: 'COMMONWEALTH TRANSITION', lat: 24.0, lng: 35.0 },
    ],
    contemporaries: [],
  },
  {
    id: 'uk-2026',
    year: 2026,
    yearLabel: { es: '1997 – 2026', en: '1997 – 2026' },
    romanNumeral: 'XXI',
    phaseTitle: { es: 'Reino Unido Actual, Territorios de Ultramar y Commonwealth', en: 'Modern United Kingdom, Overseas Territories & Commonwealth' },
    rulersLabel: { es: 'Traspaso de Hong Kong (1997) · Reino Unido Hoy · 56 Estados Commonwealth', en: 'Hong Kong Handover (1997) · Modern UK · 56 Commonwealth Nations' },
    headline: {
      es: 'El Reino Unido contemporáneo (243.610 km²), 14 Territorios de Ultramar (Gibraltar, Malvinas, Bermudas) y red cultural de la Commonwealth.',
      en: 'Modern United Kingdom (243,610 km²), 14 British Overseas Territories, and architectural vanguard (High-Tech: Foster, Rogers, Zaha Hadid).',
    },
    summary: {
      es: 'Tras la devolución de Hong Kong (1997), el Reino Unido concentra su influencia cultural, financiera y arquitectónica mundial (High-Tech británico, Norman Foster, Richard Rogers) mientras coopera con 56 países de la Commonwealth.',
      en: 'Following the 1997 Hong Kong handover, the modern UK leads global architectural innovation (British High-Tech, Foster, Rogers) alongside 56 Commonwealth partners.',
    },
    documentaryCaption: {
      es: 'Hoy · Del mayor imperio marítimo de la historia al Reino Unido actual, epicentro de la arquitectura High-Tech y la Commonwealth.',
      en: 'Today · From the largest maritime empire in history to modern Britain, epicenter of High-Tech architecture.',
    },
    areaSqKm: '0,24 M km²',
    areaSqKmNumeric: 0.24,
    camera: { lat: 53.5, lng: -2.2, zoom: 4.9, pitch: 28, bearing: 0 },
    romanPolygons: [POLY_UK_ISLES],
    campaigns: [],
    provinces: [
      { name: 'UNITED KINGDOM · 2026', lat: 54.4, lng: -2.4 },
    ],
    contemporaries: [],
  },
];

export const BRITAIN_HISTORICAL_CITIES: HistoricalCityMarker[] = [
  { id: 'uk-london', latinName: 'LONDON', modernName: { es: 'Londres', en: 'London' }, province: 'ENGLAND', lat: 51.507, lng: -0.128, foundedYear: 43, romanSince: 1600, rank: { es: 'Capital Imperial', en: 'Imperial Capital' }, summary: { es: 'Sede del Parlamento, Palacio de Westminster, Crystal Palace (1851) y arquitectura High-Tech.', en: 'Seat of Parliament, Crystal Palace (1851), and High-Tech landmarks.' }, harqWorkId: 'crystal-palace' },
  { id: 'uk-calcutta', latinName: 'CALCUTTA', modernName: { es: 'Calcuta / Nueva Delhi', en: 'Calcutta / New Delhi' }, province: 'BRITISH RAJ', lat: 22.57, lng: 88.36, foundedYear: 1690, romanSince: 1757, untilYear: 1947, rank: { es: 'Capital del Raj Británico', en: 'Capital of British India' }, summary: { es: 'Centro administrativo y comercial de la India británica hasta el traslado a Nueva Delhi (1911).', en: 'Administrative and commercial capital of British India until New Delhi (1911).' } },
  { id: 'uk-sydney', latinName: 'SYDNEY', modernName: { es: 'Sídney', en: 'Sydney' }, province: 'AUSTRALIA', lat: -33.86, lng: 151.21, foundedYear: 1788, romanSince: 1788, untilYear: 1931, rank: { es: 'Puerto del Pacífico', en: 'Pacific Harbor' }, summary: { es: 'Primer asentamiento británico en Australia (1788), hoy célebre por la Ópera de Sídney.', en: 'First British settlement in Australia (1788), iconized by the Sydney Opera House.' }, harqWorkId: 'opera-sidney' },
  { id: 'uk-cairo', latinName: 'CAIRO · SUEZ', modernName: { es: 'El Cairo y Suez', en: 'Cairo & Suez' }, province: 'EGYPT', lat: 30.04, lng: 31.23, foundedYear: 969, romanSince: 1882, untilYear: 1956, rank: { es: 'Llave Estratégica del Canal', en: 'Suez Strategic Hub' }, summary: { es: 'Eje vital que acortó el viaje marítimo de Londres a Bombay a través del Mediterráneo.', en: 'Vital artery cutting the maritime route from London to Bombay via the Mediterranean.' }, harqWorkId: 'piramide-guiza' },
  { id: 'uk-toronto', latinName: 'QUEBEC · TORONTO', modernName: { es: 'Toronto / Quebec', en: 'Toronto / Quebec' }, province: 'CANADA', lat: 43.65, lng: -79.38, foundedYear: 1759, romanSince: 1763, untilYear: 1931, rank: { es: 'Dominio de Canadá', en: 'Dominion of Canada' }, summary: { es: 'Pilar norteamericano de la Corona británica y posteriormente de la Commonwealth.', en: 'North American pillar of the British Crown and Commonwealth.' }, harqWorkId: 'cn-tower' },
  { id: 'uk-capetown', latinName: 'CAPE TOWN', modernName: { es: 'Ciudad del Cabo', en: 'Cape Town' }, province: 'SOUTH AFRICA', lat: -33.92, lng: 18.42, foundedYear: 1652, romanSince: 1806, untilYear: 1961, rank: { es: 'Escala del Cabo', en: 'Cape Route Hub' }, summary: { es: 'Estación naval esencial entre el Atlántico y el Índico antes de la apertura de Suez.', en: 'Essential naval base between the Atlantic and Indian Oceans before Suez.' } },
];

export const BRITAIN_HISTORICAL_WORLD: HistoricalWorldMeta = {
  id: 'reino-unido',
  code: 'MVNDVS IV',
  epigraphTitle: 'IMPERIVM BRITANNICVM',
  title: {
    es: 'Imperio Británico',
    en: 'British Empire',
    fr: 'Empire Britannique',
    pt: 'Império Britânico',
    de: 'Britisches Weltreich',
    ar: 'الإمبراطورية البريطانية',
    zh: '大英帝国',
  },
  subtitle: {
    es: 'De 1607 al cénit global (35,5 M km²) y Reino Unido hoy',
    en: 'From 1607 to global peak (35.5 M km²) & modern UK',
  },
  spanLabel: '1607 – 2026',
  accent: '#B81D3A',
  accentHover: '#D42848',
  accentSoft: 'rgba(184,29,58,0.32)',
  accentBorder: '#FDA4AF',
  accentText: '#FDA4AF',
  primaryLegend: { es: 'Corona y Dominios Británicos', en: 'British Crown & Dominions' },
  secondaryLegend: { es: 'Protectorados, Raj y Mandatos', en: 'Protectorates, Raj & Mandates' },
  peakAreaScale: 35.5,
  defaultExploreIndex: 4, // 1922 peak
  epochs: BRITAIN_HISTORICAL_EPOCHS,
  majorCityIds: ['uk-london', 'uk-calcutta', 'uk-sydney', 'uk-cairo', 'uk-toronto', 'uk-capetown'],
};

export function buildBritainRoutesGeoJSON(year: number): FeatureCollection<LineString> {
  const routes: { id: string; kind: 'via' | 'limes' | 'silk'; minYear: number; maxYear?: number; coords: [number, number][] }[] = [
    { id: 'uk-rt-atl', kind: 'via', minYear: 1607, maxYear: 1960, coords: [[-5.8, 49.4], [-28.0, 48.0], [-48.0, 45.5], [-57.0, 43.0], [-64.0, 42.5], [-68.0, 41.0]] },
    { id: 'uk-rt-cape', kind: 'silk', minYear: 1608, maxYear: 1955, coords: [[-5.8, 49.4], [-11.5, 42.0], [-22.0, 14.0], [-14.0, -14.0], [18.5, -36.5], [27.0, -35.5], [40.0, -22.0], [56.0, 4.0], [72.0, 15.0], [79.5, 5.2], [93.5, 6.2], [98.5, 5.0], [103.5, 1.15], [118.0, -8.5], [153.2, -33.8]] },
    { id: 'uk-rt-suez', kind: 'limes', minYear: 1869, maxYear: 1970, coords: [[-5.8, 49.4], [-10.8, 41.5], [-9.8, 36.2], [-5.4, 35.95], [-1.8, 36.1], [1.5, 37.8], [6.5, 38.4], [11.4, 38.0], [14.0, 36.2], [29.5, 33.4], [32.35, 31.3], [32.56, 29.85], [32.75, 29.2], [33.8, 27.6], [38.5, 21.0], [43.4, 12.6], [56.0, 12.0], [71.0, 15.0]] },
  ];
  return {
    type: 'FeatureCollection',
    features: routes
      .filter((r) => r.minYear <= year && (r.maxYear == null || year <= r.maxYear))
      .map((r) => ({ type: 'Feature', properties: { id: r.id, kind: r.kind }, geometry: { type: 'LineString', coordinates: r.coords } })),
  };
}

// ═══════════════════ 2. FRENCH EMPIRE (1534 – 2026) ═══════════════════

export const FRANCE_HISTORICAL_EPOCHS: HistoricalEpoch[] = [
  {
    id: 'fr-1534',
    year: 1682,
    yearLabel: { es: '1534 – 1713', en: '1534 – 1713' },
    romanNumeral: 'XVI – XVII',
    phaseTitle: { es: 'Primer Imperio Colonial · Nueva Francia, Luisiana y Versalles', en: 'First Colonial Empire · New France, Louisiana & Versailles' },
    rulersLabel: { es: 'Francisco I · Enrique IV · Richelieu · Luis XIV (Rey Sol)', en: 'Francis I · Richelieu · Louis XIV (Sun King)' },
    headline: {
      es: 'De Cartier (1534) y Champlain en Quebec (1608) al apogeo absolutista de Luis XIV en Versalles y la cuenca del Misisipi.',
      en: 'From Cartier (1534) and Quebec (1608) to Louis XIV’s Versailles absolutism and the vast Mississippi Basin.',
    },
    summary: {
      es: 'Francia construye el primer imperio atlántico desde el río San Lorenzo hasta Nueva Orleans (Luisiana), las Antillas (Saint-Domingue) y factorías en la India, mientras Versalles fija el canon arquitectónico europeo.',
      en: 'France builds its First Colonial Empire from the St. Lawrence to Louisiana and Saint-Domingue while Versailles sets Europe’s palatial canon.',
    },
    documentaryCaption: {
      es: '1682 · Bajo el Rey Sol, Francia proyecta su poder desde Versalles hasta Quebec, los Grandes Lagos y la desembocadura del Misisipi.',
      en: '1682 · Under the Sun King, France projects power from Versailles to Quebec, the Great Lakes, and the Mississippi.',
    },
    areaSqKm: '8,10 M km²',
    areaSqKmNumeric: 8.1,
    camera: { lat: 43.0, lng: -35.0, zoom: 2.1, pitch: 24, bearing: 0 },
    romanPolygons: [POLY_FRANCE_HEX],
    easternRomanPolygons: [POLY_NEW_FRANCE_1713, POLY_FRENCH_GUIANA],
    campaigns: [
      { id: 'fr-c-newfrance', name: { es: 'Expedición al San Lorenzo y Luisiana', en: 'St. Lawrence & Louisiana Expeditions' }, yearTag: '1534–1682', kind: 'roman', coords: [[-2.0, 48.6], [-48.0, 47.0], [-71.2, 46.8], [-90.0, 30.0]] },
    ],
    provinces: [
      { name: 'ROYAUME DE FRANCE', lat: 46.8, lng: 2.2 },
      { name: 'NOUVELLE-FRANCE & LOUISIANE', lat: 43.0, lng: -85.0 },
    ],
    contemporaries: [],
  },
  {
    id: 'fr-1812',
    year: 1812,
    yearLabel: { es: '1799 – 1815', en: '1799 – 1815' },
    romanNumeral: 'XIX',
    phaseTitle: { es: 'Primer Imperio Napoleónico · Hegemonía en Europa', en: 'First Napoleonic Empire · European Hegemony' },
    rulersLabel: { es: 'Napoleón Bonaparte (Emperador de los Franceses)', en: 'Napoleon Bonaparte (Emperor of the French)' },
    headline: {
      es: 'Tras Austerlitz (1805), Jena (1806) y Friedland (1807), el Imperio de los 130 departamentos y sus reinos satélites dominan Europa continental.',
      en: 'Following Austerlitz (1805) and Jena (1806), the Empire of 130 departments and client kingdoms dominates continental Europe.',
    },
    summary: {
      es: 'La Grande Armée reorganiza Europa de Lisboa a Varsovia y de Roma a Hamburgo, difundiendo el Código Civil y la arquitectura neoclásica imperial (Arco del Triunfo, Madeleine) antes de la campaña de Rusia (1812) y Waterloo (1815).',
      en: 'The Grande Armée reshapes Europe from Lisbon to Warsaw, spreading the Civil Code and Empire Neoclassicism before Russia (1812) and Waterloo (1815).',
    },
    documentaryCaption: {
      es: '1812 · Apogeo del Imperio Napoleónico: la Grande Armée domina Europa continental y marcha hacia Moscú.',
      en: '1812 · Zenith of the Napoleonic Empire: the Grande Armée spans continental Europe and marches on Moscow.',
    },
    areaSqKm: '2,10 M km²',
    areaSqKmNumeric: 2.1,
    camera: { lat: 47.5, lng: 9.0, zoom: 3.6, pitch: 30, bearing: 0 },
    romanPolygons: [POLY_FRANCE_HEX],
    easternRomanPolygons: [POLY_NAPOLEONIC_EUROPE_1812],
    campaigns: [
      { id: 'fr-c-austerlitz', name: { es: 'Campaña de Austerlitz y Viena', en: 'Austerlitz & Vienna Campaign' }, yearTag: '1805', kind: 'roman', coords: [[2.35, 48.85], [8.5, 48.8], [16.8, 49.1]] },
      { id: 'fr-c-russia', name: { es: 'Grande Armée · Campaña de Rusia', en: 'Grande Armée · Russian Campaign' }, yearTag: '1812', kind: 'roman', coords: [[2.35, 48.85], [13.4, 52.5], [21.0, 52.2], [37.6, 55.7]] },
    ],
    provinces: [
      { name: 'EMPIRE FRANÇAIS · 1812', lat: 48.5, lng: 6.0 },
      { name: 'CONFÉDÉRATION DU RHIN', lat: 50.5, lng: 11.0 },
      { name: 'ROYAUME D’ITALIE', lat: 44.5, lng: 11.2 },
    ],
    contemporaries: [],
  },
  {
    id: 'fr-1885',
    year: 1885,
    yearLabel: { es: '1830 – 1898', en: '1830 – 1898' },
    romanNumeral: 'XIX',
    phaseTitle: { es: 'Segundo Imperio Colonial · Argelia, Haussmann e Indochina', en: 'Second Colonial Empire · Algeria, Haussmann & Indochina' },
    rulersLabel: { es: 'Napoleón III · III República · Jules Ferry · Barón Haussmann', en: 'Napoleon III · Third Republic · Jules Ferry' },
    headline: {
      es: 'Reforma urbana de París (Haussmann, Torre Eiffel 1889) en paralelo a la expansión en Argelia, Túnez, Senegal e Indochina.',
      en: 'Haussmann’s transformation of Paris (Eiffel Tower 1889) alongside expansion into Algeria, Tunisia, Senegal, and Indochina.',
    },
    summary: {
      es: 'Tras la conquista de Argel (1830), Francia crea la Unión Indochina (1887), consolida su protectorado en Túnez (1881) y penetra por el río Níger y el Congo tras la Conferencia de Berlín (1885).',
      en: 'From Algiers (1830) to the Indochinese Union (1887) and Tunisia (1881), France builds a vast Afro-Asian colonial sphere.',
    },
    documentaryCaption: {
      es: '1885 · París inaugura la Torre Eiffel mientras la III República consolida Argelia, Túnez e Indochina.',
      en: '1885 · Paris prepares the Eiffel Tower as the Third Republic consolidates Algeria, Tunisia, and Indochina.',
    },
    areaSqKm: '8,40 M km²',
    areaSqKmNumeric: 8.4,
    camera: { lat: 24.0, lng: 28.0, zoom: 1.9, pitch: 24, bearing: 0 },
    romanPolygons: [POLY_FRANCE_HEX, POLY_ALGERIA_1885],
    easternRomanPolygons: [POLY_FRENCH_INDOCHINA, POLY_FRENCH_GUIANA],
    campaigns: [
      { id: 'fr-c-algiers', name: { es: 'Expedición Mediterránea a Argel y Túnez', en: 'Mediterranean Expedition to Algiers & Tunis' }, yearTag: '1830–1881', kind: 'roman', coords: [[5.4, 43.3], [3.05, 36.75], [10.18, 36.8]] },
      { id: 'fr-c-indochina', name: { es: 'Expedición Naval a Saigón y Tonkín', en: 'Naval Campaign to Saigon & Tonkin' }, yearTag: '1858–1887', kind: 'roman', coords: [[5.4, 43.3], [32.3, 31.2], [79.8, 6.9], [106.7, 10.8], [105.8, 21.0]] },
    ],
    provinces: [
      { name: 'IIIe RÉPUBLIQUE', lat: 46.8, lng: 2.2 },
      { name: 'ALGÉRIE & TUNISIE', lat: 32.0, lng: 4.0 },
      { name: 'INDOCHINE FRANÇAISE', lat: 16.0, lng: 105.5 },
    ],
    contemporaries: [],
  },
  {
    id: 'fr-1920',
    year: 1920,
    yearLabel: { es: '1912 – 1939', en: '1912 – 1939' },
    romanNumeral: 'XX',
    phaseTitle: { es: 'Apogeo del Imperio Colonial Francés (12,3 M km²)', en: 'Peak of the French Colonial Empire (12.3 M km²)' },
    rulersLabel: { es: 'AOF · AEF · Protectorado de Marruecos (1912) · Mandato Siria–Líbano', en: 'AOF · AEF · Moroccan Protectorate · Syria–Lebanon Mandate' },
    headline: {
      es: 'Segundo mayor imperio colonial del siglo XX: Magreb, África Occidental y Ecuatorial, Madagascar, Indochina, Siria y Líbano.',
      en: 'Second largest colonial empire of the 20th c.: Maghreb, West & Equatorial Africa, Madagascar, Indochina, Syria & Lebanon.',
    },
    summary: {
      es: 'En 1920 Francia controla 12,3 millones de km² (el 8,6 % de las tierras emergidas). En arquitectura y urbanismo, Henri Prost ensaya la ciudad moderna en Rabat y Casablanca mientras Le Corbusier publica «Vers une architecture» (1923) y construye Villa Savoye.',
      en: 'Covering 12.3 M km² in 1920, France sees Henri Prost test modern urban planning in Rabat while Le Corbusier launches modern architecture in Paris.',
    },
    documentaryCaption: {
      es: '1920 · Máxima extensión colonial francesa (12,3 M km²): del Atlántico africano al Mekong, junto al estallido del Movimiento Moderno en París.',
      en: '1920 · Peak French colonial extent (12.3 M km²) from Dakar to Hanoi alongside Paris’s Modern Movement.',
    },
    areaSqKm: '12,35 M km²',
    areaSqKmNumeric: 12.35,
    camera: { lat: 21.0, lng: 16.0, zoom: 1.95, pitch: 24, bearing: 0 },
    romanPolygons: [POLY_FRANCE_HEX, POLY_FRENCH_MAGHREB_WEST_AFRICA],
    easternRomanPolygons: [POLY_MADAGASCAR, POLY_FRENCH_INDOCHINA, POLY_FRENCH_GUIANA],
    campaigns: [
      { id: 'fr-c-aof', name: { es: 'Eje Transahariano Dakar – Argel – Brazzaville', en: 'Trans-African Dakar – Algiers – Brazzaville Axis' }, yearTag: '1895–1920', kind: 'roman', coords: [[3.05, 36.75], [-17.4, 14.7], [2.1, 13.5], [15.2, -4.2]] },
    ],
    provinces: [
      { name: 'FRANCE MÉTROPOLITAINE', lat: 46.8, lng: 2.2 },
      { name: 'A.O.F. & MAGHREB', lat: 21.0, lng: 0.0 },
      { name: 'MADAGASCAR', lat: -19.0, lng: 46.8 },
      { name: 'INDOCHINE', lat: 16.0, lng: 105.5 },
    ],
    contemporaries: [],
  },
  {
    id: 'fr-1962',
    year: 1962,
    yearLabel: { es: '1954 – 1962', en: '1954 – 1962' },
    romanNumeral: 'XX',
    phaseTitle: { es: 'Descolonización · Indochina, Marruecos, África y Argelia', en: 'Decolonization · Indochina, Morocco, Africa & Algeria' },
    rulersLabel: { es: 'Charles de Gaulle · V República · Acuerdos de Évian (1962)', en: 'Charles de Gaulle · Fifth Republic · Évian Accords (1962)' },
    headline: {
      es: 'Tras Dien Bien Phu (1954), independencia de Marruecos y Túnez (1956), el Año de África (1960) y Argelia (1962).',
      en: 'After Dien Bien Phu (1954), independence of Morocco & Tunisia (1956), the Year of Africa (1960), and Algeria (1962).',
    },
    summary: {
      es: 'En menos de una década Francia culmina la descolonización de Asia y África y reorienta su proyecto estratégico hacia la construcción de la Comunidad Económica Europea.',
      en: 'Within a decade France completes decolonization across Asia and Africa and pivots toward European integration.',
    },
    documentaryCaption: {
      es: '1954–1962 · Dien Bien Phu, la independencia de Marruecos (1956), 14 repúblicas africanas (1960) y Argelia (1962) cierran el ciclo colonial.',
      en: '1954–1962 · Dien Bien Phu, Moroccan independence (1956), Africa (1960), and Algeria (1962) close the colonial era.',
    },
    areaSqKm: '0,67 M km²',
    areaSqKmNumeric: 0.67,
    camera: { lat: 36.0, lng: 4.0, zoom: 3.1, pitch: 26, bearing: 0 },
    romanPolygons: [POLY_FRANCE_HEX],
    easternRomanPolygons: [POLY_FRENCH_GUIANA],
    campaigns: [
      { id: 'fr-c-decol', name: { es: 'Fin del Imperio Colonial · Retorno a Europa', en: 'End of Colonial Empire · European Pivot' }, yearTag: '1954–1962', kind: 'migration', coords: [[105.8, 21.0], [3.05, 36.75], [2.35, 48.85]] },
    ],
    provinces: [
      { name: 'Ve RÉPUBLIQUE', lat: 46.8, lng: 2.2 },
    ],
    contemporaries: [],
  },
  {
    id: 'fr-2026',
    year: 2026,
    yearLabel: { es: '1963 – 2026', en: '1963 – 2026' },
    romanNumeral: 'XXI',
    phaseTitle: { es: 'República Francesa y Francia de Ultramar Hoy', en: 'Modern French Republic & Overseas Territories Today' },
    rulersLabel: { es: 'Francia Europea · Guayana · Caribe · Índico · Pacífico (2ª ZEE mundial)', en: 'Metropolitan France · Guiana · Caribbean · Indian & Pacific Oceans' },
    headline: {
      es: '643.801 km² en cinco continentes (Hexágono + Guayana, Reunión, Martinica, Guadalupe, Polinesia) y 2ª zona marítima del planeta.',
      en: '643,801 km² across five continents (Metropolitan France + Guiana, Réunion, Caribbean, Polynesia) and world’s 2nd largest EEZ.',
    },
    summary: {
      es: 'La Francia contemporánea une su núcleo europeo con los departamentos y colectividades de ultramar (donde se ubica el puerto espacial europeo de Kourou en Guayana) y un legado arquitectónico único desde Notre-Dame hasta el Centro Pompidou y la Villa Savoye.',
      en: 'Contemporary France unites metropolitan Europe with Overseas Departments and Collectivities alongside architectural icons from Notre-Dame to Centre Pompidou.',
    },
    documentaryCaption: {
      es: 'Hoy · República Francesa europea y de ultramar: presente en tres océanos y pilar cultural de la Unión Europea.',
      en: 'Today · Metropolitan and Overseas France spans three oceans as a cultural pillar of Europe.',
    },
    areaSqKm: '0,64 M km²',
    areaSqKmNumeric: 0.64,
    camera: { lat: 46.6, lng: 2.4, zoom: 4.7, pitch: 28, bearing: 0 },
    romanPolygons: [POLY_FRANCE_HEX],
    easternRomanPolygons: [POLY_FRENCH_GUIANA],
    campaigns: [],
    provinces: [
      { name: 'RÉPUBLIQUE FRANÇAISE · 2026', lat: 46.8, lng: 2.4 },
      { name: 'GUYANE FRANÇAISE', lat: 4.0, lng: -53.2 },
    ],
    contemporaries: [],
  },
];

export const FRANCE_HISTORICAL_CITIES: HistoricalCityMarker[] = [
  { id: 'fr-paris', latinName: 'PARIS · VERSAILLES', modernName: { es: 'París y Versalles', en: 'Paris & Versailles' }, province: 'ÎLE-DE-FRANCE', lat: 48.856, lng: 2.352, foundedYear: -52, romanSince: 1500, rank: { es: 'Capital Real y Republicana', en: 'Royal & Republican Capital' }, summary: { es: 'De Notre-Dame y Versalles a la Torre Eiffel, Villa Savoye y el Centro Pompidou.', en: 'From Notre-Dame and Versailles to Eiffel Tower, Villa Savoye, and Pompidou.' }, harqWorkId: 'torre-eiffel' },
  { id: 'fr-quebec', latinName: 'QUÉBEC', modernName: { es: 'Quebec', en: 'Quebec' }, province: 'NOUVELLE-FRANCE', lat: 46.81, lng: -71.21, foundedYear: 1608, romanSince: 1608, untilYear: 1763, rank: { es: 'Capital de Nueva Francia', en: 'Capital of New France' }, summary: { es: 'Fundada por Samuel de Champlain en 1608 sobre el río San Lorenzo.', en: 'Founded by Samuel de Champlain in 1608 overlooking the St. Lawrence River.' }, harqWorkId: 'chateau-frontenac' },
  { id: 'fr-algiers', latinName: 'ALGER', modernName: { es: 'Argel', en: 'Algiers' }, province: 'MAGHREB', lat: 36.75, lng: 3.05, foundedYear: 944, romanSince: 1830, untilYear: 1962, rank: { es: 'Metrópoli Mediterránea', en: 'Mediterranean Metropolis' }, summary: { es: 'Escenario del Plan Obus de Le Corbusier y capital de la Argelia independiente desde 1962.', en: 'Site of Le Corbusier’s Plan Obus and independent Algeria’s capital since 1962.' } },
  { id: 'fr-dakar', latinName: 'DAKAR', modernName: { es: 'Dakar', en: 'Dakar' }, province: 'A.O.F.', lat: 14.71, lng: -17.46, foundedYear: 1857, romanSince: 1857, untilYear: 1960, rank: { es: 'Capital del África Occidental Francesa', en: 'Capital of French West Africa' }, summary: { es: 'Gran puerto atlántico de la AOF hasta la independencia de Senegal (1960).', en: 'Major Atlantic port of French West Africa until Senegalese independence (1960).' } },
  { id: 'fr-hanoi', latinName: 'HANOÏ', modernName: { es: 'Hanói', en: 'Hanoi' }, province: 'INDOCHINE', lat: 21.02, lng: 105.85, foundedYear: 1010, romanSince: 1887, untilYear: 1954, rank: { es: 'Capital de Indochina', en: 'Capital of Indochina' }, summary: { es: 'Centro administrativo colonial en el sudeste asiático con arquitectura indochina y bulevares.', en: 'Colonial administrative capital in Southeast Asia.' } },
  { id: 'fr-cayenne', latinName: 'CAYENNE · KOUROU', modernName: { es: 'Cayena / Guayana', en: 'Cayenne / French Guiana' }, province: 'OUTRE-MER', lat: 4.93, lng: -52.33, foundedYear: 1643, romanSince: 1643, rank: { es: 'Francia de Ultramar', en: 'Overseas France' }, summary: { es: 'Territorio amazónico integrado en la República Francesa y sede del puerto espacial europeo.', en: 'Amazonian department of France hosting Europe’s Spaceport at Kourou.' } },
];

export const FRANCE_HISTORICAL_WORLD: HistoricalWorldMeta = {
  id: 'francia',
  code: 'MVNDVS V',
  epigraphTitle: 'GALLIA · EMPIRE FRANÇAIS',
  title: {
    es: 'Imperio Francés',
    en: 'French Empire',
    fr: 'Empire Français',
    pt: 'Império Francês',
    de: 'Französisches Reich',
    ar: 'الإمبراطورية الفرنسية',
    zh: '法兰西帝国',
  },
  subtitle: {
    es: 'De Nueva Francia y Napoleón al II Imperio y Francia hoy',
    en: 'From New France & Napoleon to 2nd Colonial Empire & today',
  },
  spanLabel: '1534 – 2026',
  accent: '#1E4E9C',
  accentHover: '#2B62BE',
  accentSoft: 'rgba(30,78,156,0.34)',
  accentBorder: '#93C5FD',
  accentText: '#93C5FD',
  primaryLegend: { es: 'Francia Metropolitana y Núcleo', en: 'Metropolitan France & Core' },
  secondaryLegend: { es: 'Imperio Colonial / Europa Napoleónica / Ultramar', en: 'Colonial Empire / Napoleonic Sphere / Overseas' },
  peakAreaScale: 12.4,
  defaultExploreIndex: 3, // 1920 peak
  epochs: FRANCE_HISTORICAL_EPOCHS,
  majorCityIds: ['fr-paris', 'fr-quebec', 'fr-algiers', 'fr-dakar', 'fr-hanoi', 'fr-cayenne'],
};

export function buildFranceRoutesGeoJSON(year: number): FeatureCollection<LineString> {
  const routes: { id: string; kind: 'via' | 'limes' | 'silk'; minYear: number; maxYear?: number; coords: [number, number][] }[] = [
    { id: 'fr-rt-atl', kind: 'via', minYear: 1534, maxYear: 1763, coords: [[-5.2, 48.2], [-28.0, 48.0], [-48.5, 45.2], [-59.0, 46.8], [-61.5, 48.4], [-63.2, 48.7], [-64.0, 49.6], [-66.5, 49.6]] },
    { id: 'fr-rt-med', kind: 'limes', minYear: 1830, maxYear: 1962, coords: [[5.4, 42.5], [3.5, 38.2], [3.05, 36.85], [-5.4, 35.95], [-10.5, 35.5], [-18.5, 27.0], [-18.0, 14.8]] },
    { id: 'fr-rt-asia', kind: 'silk', minYear: 1858, maxYear: 1954, coords: [[5.4, 42.5], [7.2, 40.5], [7.0, 38.6], [11.6, 37.8], [13.5, 35.4], [26.0, 33.8], [31.2, 32.1], [32.35, 31.3], [32.56, 29.85], [32.75, 29.2], [33.8, 27.6], [38.5, 21.0], [43.35, 12.6], [43.6, 12.0], [56.0, 12.0], [72.0, 10.0], [80.0, 5.2], [93.5, 6.2], [98.5, 5.0], [100.8, 2.8], [103.5, 1.15], [104.3, 1.2], [104.8, 1.6], [107.6, 9.2]] },
    { id: 'fr-rt-guiana', kind: 'via', minYear: 1643, coords: [[-5.2, 47.2], [-30.0, 26.0], [-52.3, 5.2]] },
  ];
  return {
    type: 'FeatureCollection',
    features: routes
      .filter((r) => r.minYear <= year && (r.maxYear == null || year <= r.maxYear))
      .map((r) => ({ type: 'Feature', properties: { id: r.id, kind: r.kind }, geometry: { type: 'LineString', coordinates: r.coords } })),
  };
}

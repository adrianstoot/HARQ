/**
 * HARQ Verified World Geography, Hydrology, Relief, Geology & Climate Dataset.
 * Sources (reference only, zero external links inside UI): Natural Earth 1:110m/50m,
 * IGN / MITECO Spain topographic standards, USGS, BGS geological column concepts.
 */

export interface GeoRiver {
  id: string;
  name: { es: string; en: string };
  lengthKm: number;
  basinKm2: number;
  source: { es: string; en: string };
  mouth: { es: string; en: string };
  cities: string[];
  archNote: { es: string; en: string };
  /** Ordered [lng, lat] from headwater (nacimiento) to mouth (desembocadura) */
  coords: [number, number][];
}

export interface GeoDesert {
  id: string;
  name: { es: string; en: string };
  areaKm2: number;
  kind: { es: string; en: string };
  maxTempC: number;
  archNote: { es: string; en: string };
  center: [number, number]; // [lng, lat]
  rxDeg: number;
  ryDeg: number;
  rotDeg?: number;
}

export interface GeoMountainRange {
  id: string;
  name: { es: string; en: string };
  peakName: string;
  maxElevM: number;
  period: { es: string; en: string };
  coords: [number, number][];
  passes: { name: string; elevM: number; coord: [number, number]; note: { es: string; en: string } }[];
}

export interface GeoMaritimeRoute {
  id: string;
  name: { es: string; en: string };
  era: { es: string; en: string };
  ports: { name: string; coord: [number, number] }[];
  coords: [number, number][];
  note: { es: string; en: string };
}

export interface GeologyStratum {
  id: string;
  period: string;
  label: { es: string; en: string };
  rock: { es: string; en: string };
  color: string;
  ageMa: string;
  archUse: { es: string; en: string };
}

export interface CountryGeologyProfile {
  iso: string;
  name: { es: string; en: string };
  highestPeak: string;
  highestElevM: number;
  dominantRock: { es: string; en: string };
  tectonicContext: { es: string; en: string };
  period: string;
  stoneArchitecture: { es: string; en: string };
  tint: string;
}

export const WORLD_RIVERS: GeoRiver[] = [
  {
    id: 'nilo',
    name: { es: 'Nilo', en: 'Nile' },
    lengthKm: 6650,
    basinKm2: 3349000,
    source: { es: 'Lago Victoria / Etiopía', en: 'Lake Victoria / Ethiopia' },
    mouth: { es: 'Delta del Mediterráneo', en: 'Mediterranean Delta' },
    cities: ['El Cairo', 'Lúxor', 'Asuán', 'Jartum', 'Alejandría'],
    archNote: {
      es: 'Las crecidas anuales depositaron limo fértil; canteras de arenisca y granito de Asuán abastecieron Karnak, pirámides y el Panteón.',
      en: 'Annual floods deposited fertile silt; sandstone and Aswan granite quarries supplied Karnak, Giza, and the Roman Pantheon.',
    },
    coords: [[32.5, 0.4], [32.9, 2.5], [31.6, 5.0], [31.4, 9.5], [32.5, 15.6], [33.9, 17.6], [31.8, 19.6], [32.9, 24.1], [32.6, 25.7], [31.2, 27.2], [31.2, 30.05], [30.1, 31.45]],
  },
  {
    id: 'tiber',
    name: { es: 'Tíber', en: 'Tiber' },
    lengthKm: 405,
    basinKm2: 17375,
    source: { es: 'Monte Fumaiolo (Apeninos)', en: 'Mount Fumaiolo (Apennines)' },
    mouth: { es: 'Ostia · Mar Tirreno', en: 'Ostia · Tyrrhenian Sea' },
    cities: ['Roma', 'Ostia', 'Perugia'],
    archNote: {
      es: 'Eje fluvial de ladrilleras, transporte de puzolana y puerto de Ostia; definió el vado de la isla Tiberina donde nació Roma.',
      en: 'Brickyard corridor supplying pozzolana and freight from Ostia; anchored the Tiber Island ford where Rome emerged.',
    },
    coords: [[12.08, 43.79], [12.24, 43.46], [12.38, 43.11], [12.24, 42.73], [12.48, 42.19], [12.48, 41.9], [12.25, 41.73]],
  },
  {
    id: 'turia',
    name: { es: 'Turia', en: 'Turia' },
    lengthKm: 280,
    basinKm2: 6394,
    source: { es: 'Sierra de Albarracín (Teruel)', en: 'Sierra de Albarracín (Teruel)' },
    mouth: { es: 'Valencia · Mediterráneo', en: 'Valencia · Mediterranean' },
    cities: ['Teruel', 'Valencia'],
    archNote: {
      es: 'Su red de acequias históricas configuró la huerta de Valencia y, tras el desvío de 1957, el antiguo cauce aloja el Jardín del Turia y la CAC.',
      en: 'Historic irrigation canals shaped Valencia’s huerta; after the 1957 diversion, the dry riverbed became the Turia Garden and City of Arts.',
    },
    coords: [[-1.67, 40.42], [-1.1, 40.34], [-1.18, 39.88], [-0.88, 39.63], [-0.57, 39.53], [-0.37, 39.47], [-0.32, 39.45]],
  },
  {
    id: 'danubio',
    name: { es: 'Danubio', en: 'Danube' },
    lengthKm: 2850,
    basinKm2: 817000,
    source: { es: 'Selva Negra (Alemania)', en: 'Black Forest (Germany)' },
    mouth: { es: 'Delta del Mar Negro', en: 'Black Sea Delta' },
    cities: ['Viena', 'Bratislava', 'Budapest', 'Belgrado'],
    archNote: {
      es: 'Frontera fluvial romana (Limes Danubiano) y gran corredor imperial de puentes, termas y fortalezas barrocas.',
      en: 'Roman imperial frontier (Danube Limes) linking bridge engineering, baths, and Habsburg riverfront architecture.',
    },
    coords: [[8.2, 48.05], [10.0, 48.4], [12.1, 49.02], [13.46, 48.57], [16.37, 48.21], [17.11, 48.14], [19.04, 47.5], [20.46, 44.81], [22.65, 44.6], [26.1, 43.9], [28.65, 45.2], [29.7, 45.15]],
  },
  {
    id: 'eufrates',
    name: { es: 'Éufrates', en: 'Euphrates' },
    lengthKm: 2800,
    basinKm2: 500000,
    source: { es: 'Tierras altas de Anatolia', en: 'Anatolian Highlands' },
    mouth: { es: 'Shatt al-Arab · Golfo Pérsico', en: 'Shatt al-Arab · Persian Gulf' },
    cities: ['Babilonia', 'Ur', 'Uruk', 'Mari'],
    archNote: {
      es: 'Escasez de piedra y abundancia de arcilla fluvial: originó el ladrillo de adobe, el betún y los grandes zigurats mesopotámicos.',
      en: 'Scarcity of stone and rich alluvial clay spurred mudbrick, bitumen mortar, and Mesopotamian ziggurat architecture.',
    },
    coords: [[41.2, 39.9], [39.1, 38.7], [38.0, 36.8], [40.1, 35.3], [42.0, 34.4], [43.8, 33.4], [44.4, 32.5], [46.1, 30.9], [47.4, 31.0], [48.5, 29.9]],
  },
  {
    id: 'tigris',
    name: { es: 'Tigris', en: 'Tigris' },
    lengthKm: 1900,
    basinKm2: 375000,
    source: { es: 'Montes Tauro (Turquía)', en: 'Taurus Mountains (Turkey)' },
    mouth: { es: 'Shatt al-Arab · Golfo Pérsico', en: 'Shatt al-Arab · Persian Gulf' },
    cities: ['Nínive', 'Mosul', 'Bagdad', 'Ctesifonte'],
    archNote: {
      es: 'Arcillas aluviales y bóvedas catenarias de ladrillo como el arco de Taq Kasra en Ctesifonte.',
      en: 'Alluvial clay and brick catenary vaulting exemplified by Taq Kasra at Ctesiphon.',
    },
    coords: [[39.8, 38.4], [40.2, 37.9], [42.1, 37.3], [43.13, 36.34], [43.65, 34.6], [44.36, 33.31], [44.58, 33.09], [46.3, 31.9], [47.4, 31.0]],
  },
  {
    id: 'sena',
    name: { es: 'Sena', en: 'Seine' },
    lengthKm: 777,
    basinKm2: 78650,
    source: { es: 'Meseta de Langres (Francia)', en: 'Langres Plateau (France)' },
    mouth: { es: 'El Havre · Canal de la Mancha', en: 'Le Havre · English Channel' },
    cities: ['París', 'Ruan', 'El Havre'],
    archNote: {
      es: 'Permitió transportar piedra caliza luteciana en barcazas para Notre-Dame, la Sainte-Chapelle y los muelles haussmannianos.',
      en: 'Barged Lutetian limestone directly to Notre-Dame, Sainte-Chapelle, and Paris’s monumental embankments.',
    },
    coords: [[4.71, 47.49], [4.08, 48.3], [2.75, 48.4], [2.35, 48.85], [1.95, 48.95], [1.1, 49.44], [0.1, 49.49]],
  },
  {
    id: 'tamesis',
    name: { es: 'Támesis', en: 'Thames' },
    lengthKm: 346,
    basinKm2: 12935,
    source: { es: 'Cotswolds (Inglaterra)', en: 'Cotswolds (England)' },
    mouth: { es: 'Estuario · Mar del Norte', en: 'North Sea Estuary' },
    cities: ['Oxford', 'Londres'],
    archNote: {
      es: 'Canalizó piedra de Portland desde la costa sur para la reconstrucción de San Pablo, el Parlamento y los muelles victorianos.',
      en: 'Carried Portland stone upstream for St Paul’s Cathedral, Westminster, and London’s industrial docks.',
    },
    coords: [[-2.03, 51.69], [-1.25, 51.75], [-0.97, 51.45], [-0.12, 51.5], [0.55, 51.48], [1.1, 51.5]],
  },
  {
    id: 'guadalquivir',
    name: { es: 'Guadalquivir', en: 'Guadalquivir' },
    lengthKm: 657,
    basinKm2: 57527,
    source: { es: 'Sierra de Cazorla (Jaén)', en: 'Sierra de Cazorla (Jaén)' },
    mouth: { es: 'Sanlúcar de Barrameda · Atlántico', en: 'Sanlúcar · Atlantic' },
    cities: ['Córdoba', 'Sevilla'],
    archNote: {
      es: 'Vía navegable clave para Córdoba omeya, la Giralda y el puerto de Indias en Sevilla (Torre del Oro).',
      en: 'Navigable lifeline of Umayyad Córdoba, Seville’s Giralda, and the transatlantic Indies port.',
    },
    coords: [[-2.99, 37.84], [-3.79, 38.03], [-4.78, 37.88], [-5.35, 37.65], [-5.99, 37.39], [-6.35, 36.79]],
  },
  {
    id: 'rin',
    name: { es: 'Rin', en: 'Rhine' },
    lengthKm: 1230,
    basinKm2: 185000,
    source: { es: 'Alpes suizos (Grisones)', en: 'Swiss Alps (Graubünden)' },
    mouth: { es: 'Róterdam · Mar del Norte', en: 'Rotterdam · North Sea' },
    cities: ['Basilea', 'Estrasburgo', 'Colonia', 'Róterdam'],
    archNote: {
      es: 'Arteria de catedrales góticas en arenisca roja y piedra volcánica (Colonia, Estrasburgo) y puertos del norte.',
      en: 'Corridor of red-sandstone Gothic cathedrals (Cologne, Strasbourg) and North Sea trade architecture.',
    },
    coords: [[8.7, 46.6], [7.59, 47.56], [7.75, 48.57], [8.27, 50.0], [6.96, 50.94], [6.0, 51.85], [4.48, 51.92]],
  },
  {
    id: 'indo',
    name: { es: 'Indo', en: 'Indus' },
    lengthKm: 3180,
    basinKm2: 1165000,
    source: { es: 'Meseta tibetana', en: 'Tibetan Plateau' },
    mouth: { es: 'Mar Arábigo', en: 'Arabian Sea' },
    cities: ['Mohenjo-Daro', 'Harappa', 'Karachi'],
    archNote: {
      es: 'Cuna de la planificación ortogonal y drenaje de ladrillo cocido en Mohenjo-Daro (c. 2500 a.C.).',
      en: 'Cradle of orthogonal urban grids and fired-brick drainage systems at Mohenjo-Daro (c. 2500 BC).',
    },
    coords: [[81.0, 31.2], [77.6, 34.1], [74.6, 35.9], [72.4, 33.9], [70.9, 29.9], [68.14, 27.33], [67.45, 24.0]],
  },
  {
    id: 'ganges',
    name: { es: 'Ganges', en: 'Ganges' },
    lengthKm: 2525,
    basinKm2: 1080000,
    source: { es: 'Glaciar Gangotri (Himalaya)', en: 'Gangotri Glacier (Himalaya)' },
    mouth: { es: 'Golfo de Bengala', en: 'Bay of Bengal' },
    cities: ['Varanasi', 'Agra (afluente Yamuna)', 'Calcuta'],
    archNote: {
      es: 'Los ghats escalonados responden directamente a las variaciones estacionales del nivel fluvial durante el monzón.',
      en: 'Stepped ghats respond directly to dramatic seasonal monsoon river-level fluctuations.',
    },
    coords: [[79.08, 30.92], [78.16, 29.95], [80.35, 26.45], [83.0, 25.31], [85.14, 25.61], [88.36, 22.57], [89.1, 21.8]],
  },
  {
    id: 'yangtse',
    name: { es: 'Yangtsé', en: 'Yangtze' },
    lengthKm: 6300,
    basinKm2: 1800000,
    source: { es: 'Meseta tibetana', en: 'Tibetan Plateau' },
    mouth: { es: 'Shanghái · Mar de China Oriental', en: 'Shanghai · East China Sea' },
    cities: ['Chongqing', 'Wuhan', 'Nankín', 'Shanghái'],
    archNote: {
      es: 'Articuló las rutas de madera, ladrillo gris y porcelana del centro y sur de China hasta los rascacielos de Shanghái.',
      en: 'Connected timber, grey-brick, and porcelain regions of China from Chongqing to Shanghai’s skyline.',
    },
    coords: [[91.2, 33.4], [99.8, 28.0], [103.5, 28.7], [106.55, 29.56], [111.3, 30.7], [114.3, 30.59], [118.8, 32.06], [121.48, 31.23]],
  },
  {
    id: 'amarillo',
    name: { es: 'Río Amarillo (Huang He)', en: 'Yellow River' },
    lengthKm: 5464,
    basinKm2: 795000,
    source: { es: 'Montes Bayan Har', en: 'Bayan Har Mountains' },
    mouth: { es: 'Mar de Bohai', en: 'Bohai Sea' },
    cities: ['Xi’an (cuenca)', 'Luoyang', 'Kaifeng'],
    archNote: {
      es: 'El suelo de loess permitió viviendas excavadas (yaodong) y grandes plataformas de tierra apisonada (hangtu).',
      en: 'Thick loess soil fostered carved yaodong dwellings and rammed-earth (hangtu) palace foundations.',
    },
    coords: [[96.2, 35.0], [103.8, 36.06], [106.7, 39.2], [111.0, 39.0], [110.2, 34.6], [113.6, 34.8], [116.9, 36.7], [119.2, 37.7]],
  },
  {
    id: 'misisipi',
    name: { es: 'Misisipi', en: 'Mississippi' },
    lengthKm: 3766,
    basinKm2: 2981076,
    source: { es: 'Lago Itasca (Minnesota)', en: 'Lake Itasca (Minnesota)' },
    mouth: { es: 'Golfo de México', en: 'Gulf of Mexico' },
    cities: ['Cahokia / St. Louis', 'Memphis', 'Nueva Orleans'],
    archNote: {
      es: 'Sostuvo los túmulos ceremoniales de Cahokia y el comercio fluvial de fundición y acero en el Medio Oeste.',
      en: 'Sustained Cahokia’s earthen mounds and later cast-iron/steel riverfront commerce across the Midwest.',
    },
    coords: [[-95.2, 47.2], [-93.2, 44.9], [-90.2, 38.6], [-90.05, 35.15], [-91.0, 32.3], [-90.07, 29.95], [-89.2, 29.1]],
  },
  {
    id: 'amazonas',
    name: { es: 'Amazonas', en: 'Amazon' },
    lengthKm: 6400,
    basinKm2: 7050000,
    source: { es: 'Andes peruanos', en: 'Peruvian Andes' },
    mouth: { es: 'Atlántico (Belém)', en: 'Atlantic (Belém)' },
    cities: ['Iquitos', 'Manaos', 'Belém'],
    archNote: {
      es: 'Clima ecuatorial húmedo: cubiertas ventiladas, palafitos elevados contra crecidas y arquitectura tropical ligera.',
      en: 'Equatorial humidity drove elevated stilt houses, deep eaves, and cross-ventilated timber pavilions.',
    },
    coords: [[-73.25, -4.4], [-69.9, -4.2], [-64.7, -3.4], [-60.02, -3.11], [-54.7, -2.4], [-49.5, -0.5]],
  },
];

export const WORLD_DESERTS: GeoDesert[] = [
  {
    id: 'sahara',
    name: { es: 'Desierto del Sahara', en: 'Sahara Desert' },
    areaKm2: 9200000,
    kind: { es: 'Cálido subtropical', en: 'Subtropical hot' },
    maxTempC: 50,
    archNote: {
      es: 'Muros gruesos de adobe y tapial (ksour y kasbahs) por inercia térmica; patios sombreados y huecos mínimos.',
      en: 'Thick rammed-earth and adobe walls provide thermal lag; shaded courtyards minimize solar gain.',
    },
    center: [12, 23.5],
    rxDeg: 25,
    ryDeg: 7.5,
  },
  {
    id: 'arabia',
    name: { es: 'Desierto de Arabia', en: 'Arabian Desert' },
    areaKm2: 2330000,
    kind: { es: 'Cálido subtropical', en: 'Subtropical hot' },
    maxTempC: 50,
    archNote: {
      es: 'Captadores de viento (badgir), celosías mashrabiya y calles estrechas en sombra permanente.',
      en: 'Windcatchers (badgir), mashrabiya screens, and narrow self-shaded alleys temper extreme heat.',
    },
    center: [45.5, 22.8],
    rxDeg: 9.5,
    ryDeg: 6.2,
  },
  {
    id: 'gobi',
    name: { es: 'Desierto de Gobi', en: 'Gobi Desert' },
    areaKm2: 1295000,
    kind: { es: 'Continental frío', en: 'Cold continental' },
    maxTempC: 42,
    archNote: {
      es: 'Fuerte amplitud térmica: arquitectura nómada desmontable (ger/yurta) y muros cortavientos.',
      en: 'Extreme seasonal swings favored portable felt gers (yurts) and wind-shielded courtyard towns.',
    },
    center: [103.5, 42.8],
    rxDeg: 11.5,
    ryDeg: 3.4,
  },
  {
    id: 'thar',
    name: { es: 'Desierto de Thar', en: 'Thar Desert' },
    areaKm2: 200000,
    kind: { es: 'Cálido árido', en: 'Hot arid' },
    maxTempC: 49,
    archNote: {
      es: 'Jalis perforados de arenisca (Rajastán) y pozos escalonados (baori) para frescor evaporativo.',
      en: 'Perforated sandstone jali screens and deep stepwells (baori) harvest shade and cool air.',
    },
    center: [71.5, 27.0],
    rxDeg: 3.6,
    ryDeg: 2.8,
  },
  {
    id: 'karakum',
    name: { es: 'Karakum', en: 'Karakum Desert' },
    areaKm2: 350000,
    kind: { es: 'Continental árido', en: 'Continental arid' },
    maxTempC: 47,
    archNote: {
      es: 'Oasis de la Ruta de la Seda (Samarcanda, Bujará): ladrillo vidriado, cúpulas dobles y canales qanat.',
      en: 'Silk Road oases built double-shell glazed domes and underground qanat water systems.',
    },
    center: [59.5, 40.0],
    rxDeg: 6.2,
    ryDeg: 3.1,
  },
  {
    id: 'atacama',
    name: { es: 'Desierto de Atacama', en: 'Atacama Desert' },
    areaKm2: 105000,
    kind: { es: 'Costero hiperárido', en: 'Hyper-arid coastal' },
    maxTempC: 32,
    archNote: {
      es: 'Mínima lluvia anual: cubiertas planas de tierra, piedra volcánica y adobe sin tejas complejas.',
      en: 'Virtually zero rainfall permits flat earthen roofs, volcanic stone, and exposed adobe.',
    },
    center: [-69.5, -24.0],
    rxDeg: 1.8,
    ryDeg: 5.5,
  },
  {
    id: 'namib',
    name: { es: 'Desierto de Namib', en: 'Namib Desert' },
    areaKm2: 81000,
    kind: { es: 'Costero frío', en: 'Coastal cool' },
    maxTempC: 40,
    archNote: {
      es: 'Estrategias pasivas de protección contra arena e intensa radiación; materiales minerales de alta reflectancia.',
      en: 'High-albedo mineral surfaces and wind-deflecting geometry shield from blowing sand.',
    },
    center: [15.0, -24.5],
    rxDeg: 1.6,
    ryDeg: 4.5,
  },
  {
    id: 'kalahari',
    name: { es: 'Kalahari', en: 'Kalahari Basin' },
    areaKm2: 900000,
    kind: { es: 'Semiárido cálido', en: 'Warm semi-arid' },
    maxTempC: 44,
    archNote: {
      es: 'Porches profundos sombreados y ventilación natural cruzada adaptada a la sabana árida.',
      en: 'Deep shaded verandas and natural cross-ventilation suit semi-arid plateau summers.',
    },
    center: [21.5, -22.5],
    rxDeg: 5.2,
    ryDeg: 4.5,
  },
  {
    id: 'mojave',
    name: { es: 'Mojave / Sonora', en: 'Mojave & Sonoran' },
    areaKm2: 400000,
    kind: { es: 'Cálido continental', en: 'Hot continental' },
    maxTempC: 48,
    archNote: {
      es: 'Inspiró el organicismo árido de Frank Lloyd Wright (Taliesin West): hormigón con árido local y toldos regulables.',
      en: 'Inspired Frank Lloyd Wright’s Taliesin West: local desert-masonry concrete and adjustable canvas roofs.',
    },
    center: [-114.5, 34.0],
    rxDeg: 4.2,
    ryDeg: 3.3,
  },
  {
    id: 'simpson',
    name: { es: 'Outback / Simpson', en: 'Australian Outback' },
    areaKm2: 1370000,
    kind: { es: 'Cálido interior', en: 'Hot interior' },
    maxTempC: 48,
    archNote: {
      es: 'Viviendas excavadas en roca (Coober Pedy) y cubiertas metálicas ligeras con gran alero ventilado.',
      en: 'Earth-sheltered rock dwellings (Coober Pedy) and double-skin shaded metal roofs.',
    },
    center: [134.0, -24.5],
    rxDeg: 9.5,
    ryDeg: 5.2,
  },
];

export const WORLD_MOUNTAIN_RANGES: GeoMountainRange[] = [
  {
    id: 'himalaya',
    name: { es: 'Himalaya', en: 'Himalayas' },
    peakName: 'Everest',
    maxElevM: 8849,
    period: { es: 'Orogenia alpina (50 Ma–hoy)', en: 'Alpine orogeny (50 Ma–present)' },
    coords: [[74.0, 35.8], [77.5, 33.8], [81.0, 30.2], [85.3, 28.0], [88.2, 27.6], [92.5, 27.8], [96.0, 28.7]],
    passes: [{ name: 'Paso Khardung / Ladakh', elevM: 5359, coord: [77.6, 34.28], note: { es: 'Ruta histórica entre India y Asia Central.', en: 'Historic link between India and Central Asia.' } }],
  },
  {
    id: 'andes',
    name: { es: 'Cordillera de los Andes', en: 'Andes' },
    peakName: 'Aconcagua',
    maxElevM: 6961,
    period: { es: 'Cenozoico (subducción de Nazca)', en: 'Cenozoic (Nazca subduction)' },
    coords: [[-75.5, 5.5], [-78.5, -1.0], [-77.0, -9.5], [-72.0, -13.5], [-68.5, -20.5], [-70.0, -32.6], [-72.5, -45.0], [-73.0, -52.5]],
    passes: [{ name: 'Paso de Uspallata', elevM: 3832, coord: [-70.07, -32.82], note: { es: 'Cruce histórico entre Cuyo y Chile.', en: 'Historic trans-Andean corridor.' } }],
  },
  {
    id: 'alpes',
    name: { es: 'Alpes', en: 'Alps' },
    peakName: 'Mont Blanc',
    maxElevM: 4806,
    period: { es: 'Orogenia alpina', en: 'Alpine orogeny' },
    coords: [[6.6, 44.3], [7.0, 45.8], [8.5, 46.5], [10.8, 46.9], [13.0, 47.2], [15.5, 47.4]],
    passes: [{ name: 'Paso del Brennero', elevM: 1370, coord: [11.5, 47.0], note: { es: 'Vía romana Via Claudia Augusta entre Italia y Germania.', en: 'Roman Via Claudia Augusta linking Italy and Germania.' } }],
  },
  {
    id: 'atlas',
    name: { es: 'Cordillera del Atlas', en: 'Atlas Mountains' },
    peakName: 'Jbel Toubkal',
    maxElevM: 4167,
    period: { es: 'Orogenia alpina', en: 'Alpine orogeny' },
    coords: [[-9.6, 30.8], [-7.9, 31.1], [-5.5, 32.3], [-2.5, 33.8], [2.5, 35.4], [7.5, 36.4]],
    passes: [{ name: "Tizi n'Tichka", elevM: 2260, coord: [-7.38, 31.29], note: { es: 'Conexión caravanera entre Marrakech y las kasbahs del Draa.', en: 'Caravan pass connecting Marrakech to the Draa kasbahs.' } }],
  },
  {
    id: 'pirineos',
    name: { es: 'Pirineos', en: 'Pyrenees' },
    peakName: 'Aneto',
    maxElevM: 3404,
    period: { es: 'Eoceno–Mioceno', en: 'Eocene–Miocene' },
    coords: [[-1.8, 43.2], [-0.4, 42.8], [0.65, 42.63], [1.8, 42.5], [3.2, 42.4]],
    passes: [{ name: 'Somport (Summus Portus)', elevM: 1632, coord: [-0.52, 42.79], note: { es: 'Paso pirenaico de la Vía Tolosana y el Camino de Santiago.', en: 'Ancient trans-Pyrenean Roman and pilgrimage pass.' } }],
  },
  {
    id: 'rocosas',
    name: { es: 'Montañas Rocosas', en: 'Rocky Mountains' },
    peakName: 'Monte Elbert',
    maxElevM: 4401,
    period: { es: 'Orogenia Laramide', en: 'Laramide orogeny' },
    coords: [[-126.0, 56.5], [-116.5, 51.0], [-112.0, 46.5], [-107.0, 42.0], [-106.0, 39.0], [-106.5, 35.5]],
    passes: [{ name: 'South Pass', elevM: 2260, coord: [-108.9, 42.37], note: { es: 'Gran corredor continental del siglo XIX.', en: 'Major 19th-century continental crossing.' } }],
  },
  {
    id: 'caucaso',
    name: { es: 'Cáucaso', en: 'Caucasus' },
    peakName: 'Elbrus',
    maxElevM: 5642,
    period: { es: 'Orogenia alpina', en: 'Alpine orogeny' },
    coords: [[39.8, 43.8], [42.4, 43.35], [44.8, 42.7], [47.5, 41.5], [49.2, 40.7]],
    passes: [{ name: 'Desfiladero de Darial', elevM: 1204, coord: [44.62, 42.74], note: { es: 'Histórica «Puerta Ibérica» entre estepa y Transcaucasia.', en: 'Historic Iberian Gate linking steppe and Transcaucasia.' } }],
  },
  {
    id: 'sierra-nevada',
    name: { es: 'Cordillera Bética / Sierra Nevada', en: 'Sierra Nevada (Spain)' },
    peakName: 'Mulhacén',
    maxElevM: 3479,
    period: { es: 'Orogenia alpina', en: 'Alpine orogeny' },
    coords: [[-5.0, 36.7], [-3.8, 36.9], [-3.31, 37.05], [-2.5, 37.2]],
    passes: [{ name: 'Puerto de la Ragua', elevM: 2041, coord: [-3.03, 37.11], note: { es: 'Aportó nieve y agua por acequias hacia Granada y la Alhambra.', en: 'Fed snowmelt channels sustaining Granada and the Alhambra.' } }],
  },
];

export const MARITIME_ROUTES: GeoMaritimeRoute[] = [
  {
    id: 'mediterraneo-romano',
    name: { es: 'Mediterráneo romano (Mare Nostrum)', en: 'Roman Mediterranean (Mare Nostrum)' },
    era: { es: 'Siglo I–IV d.C.', en: '1st–4th c. AD' },
    ports: [
      { name: 'Ostia', coord: [12.25, 41.73] },
      { name: 'Cartago', coord: [10.33, 36.85] },
      { name: 'Alejandría', coord: [29.9, 31.2] },
      { name: 'Tarraco', coord: [1.25, 41.11] },
      { name: 'El Pireo', coord: [23.64, 37.94] },
    ],
    coords: [[1.25, 41.11], [6.0, 40.5], [10.33, 36.85], [12.25, 41.73], [15.5, 37.5], [23.64, 37.94], [29.9, 31.2]],
    note: { es: 'Transporte masivo de trigo, ánforas, mármol y monolitos de granito de Asuán.', en: 'Bulk shipping of grain, amphorae, marbles, and Aswan granite monoliths.' },
  },
  {
    id: 'ruta-monzon',
    name: { es: 'Ruta del Monzón (Índico)', en: 'Indian Ocean Monsoon Route' },
    era: { es: 'Siglo I–XV', en: '1st–15th c.' },
    ports: [
      { name: 'Adén', coord: [45.03, 12.78] },
      { name: 'Muscat', coord: [58.59, 23.61] },
      { name: 'Kochi', coord: [76.26, 9.93] },
      { name: 'Malaca', coord: [102.25, 2.19] },
    ],
    coords: [[45.03, 12.78], [58.59, 23.61], [66.0, 18.0], [76.26, 9.93], [84.0, 6.0], [102.25, 2.19]],
    note: { es: 'Navegación sincronizada con vientos estacionales entre Arabia, India y Malaca.', en: 'Seasonal wind-synced trade linking Arabia, India, and Malacca.' },
  },
  {
    id: 'seda-maritima',
    name: { es: 'Ruta de la Seda marítima', en: 'Maritime Silk Road' },
    era: { es: 'Siglo VIII–XVI', en: '8th–16th c.' },
    ports: [
      { name: 'Cantón', coord: [113.26, 23.12] },
      { name: 'Malaca', coord: [102.25, 2.19] },
      { name: 'Colombo', coord: [79.86, 6.92] },
      { name: 'Hormuz', coord: [56.45, 27.06] },
    ],
    coords: [[113.26, 23.12], [110.0, 14.0], [102.25, 2.19], [90.0, 5.5], [79.86, 6.92], [65.0, 16.0], [56.45, 27.06]],
    note: { es: 'Difusión de cerámica, bóvedas, técnicas portuarias y estilos entre Asia y Oriente Próximo.', en: 'Exchanged ceramics, construction crafts, and port urbanism across Asia and the Gulf.' },
  },
  {
    id: 'flota-indias',
    name: { es: 'Carrera de Indias', en: 'Atlantic Indies Fleet' },
    era: { es: '1503–1778', en: '1503–1778' },
    ports: [
      { name: 'Sevilla / Cádiz', coord: [-6.29, 36.52] },
      { name: 'Canarias', coord: [-15.43, 28.12] },
      { name: 'La Habana', coord: [-82.36, 23.13] },
      { name: 'Veracruz', coord: [-96.14, 19.17] },
    ],
    coords: [[-6.29, 36.52], [-15.43, 28.12], [-38.0, 21.0], [-65.0, 18.5], [-82.36, 23.13], [-96.14, 19.17]],
    note: { es: 'Aprovechó los vientos alisios hacia América y la corriente del Golfo al regresar a Europa.', en: 'Harnessed trade winds westbound and the Gulf Stream returning to Iberia.' },
  },
];

export const GEOLOGY_STRATA: GeologyStratum[] = [
  { id: 'ceno', period: 'Cenozoico', label: { es: 'Cuaternario / Neógeno / Paleógeno', en: 'Quaternary / Neogene / Paleogene' }, rock: { es: 'Caliza luteciana, travertino, arcilla aluvial', en: 'Lutetian limestone, travertine, alluvial clay' }, color: '#e6c26c', ageMa: '66–0 Ma', archUse: { es: 'Notre-Dame, Panteón (travertino), ladrilleras romanas', en: 'Notre-Dame, Pantheon (travertine), Roman brickyards' } },
  { id: 'cret', period: 'Cretácico', label: { es: 'Cretácico superior e inferior', en: 'Upper & Lower Cretaceous' }, rock: { es: 'Caliza arrecifal, creta, dolomía', en: 'Reef limestone, chalk, dolostone' }, color: '#8ab86a', ageMa: '145–66 Ma', archUse: { es: 'Sillares mediterráneos, catedrales francesas e inglesas', en: 'Mediterranean ashlar, French & English cathedrals' } },
  { id: 'jur', period: 'Jurásico', label: { es: 'Jurásico', en: 'Jurassic' }, rock: { es: 'Caliza oolítica, mármol de Carrara (metamorf.)', en: 'Oolitic limestone, Carrara marble (metamorph.)' }, color: '#589fc4', ageMa: '201–145 Ma', archUse: { es: 'Panteón, Renacimiento italiano, Cotswolds', en: 'Pantheon, Italian Renaissance, Cotswolds' } },
  { id: 'tri', period: 'Triásico / Pérmico', label: { es: 'Permo-Triásico', en: 'Permian–Triassic' }, rock: { es: 'Arenisca roja, marga, yeso', en: 'Red sandstone, mudstone, gypsum' }, color: '#c47452', ageMa: '299–201 Ma', archUse: { es: 'Catedral de Estrasburgo, Petra (arenisca), yeserías mudéjares', en: 'Strasbourg Cathedral, Petra sandstone, Mudéjar plasterwork' } },
  { id: 'carb', period: 'Carbonífero / Devónico', label: { es: 'Devónico–Carbonífero', en: 'Devonian–Carboniferous' }, rock: { es: 'Arenisca dura, carbón, caliza gris', en: 'Hard sandstone, coal, grey limestone' }, color: '#6b707d', ageMa: '419–299 Ma', archUse: { es: 'Revolución Industrial, ladrillo y acero en Reino Unido', en: 'Industrial Revolution, UK iron/steel hubs' } },
  { id: 'prec', period: 'Precámbrico / Paleozoico inf.', label: { es: 'Basamento cristalino', en: 'Crystalline basement' }, rock: { es: 'Granito, gneis, basalto, pórfido', en: 'Granite, gneiss, basalt, porphyry' }, color: '#9c6e8f', ageMa: '> 419 Ma', archUse: { es: 'Columnas monolíticas de Asuán, El Escorial (granito)', en: 'Aswan granite monoliths, El Escorial' } },
];

export const COUNTRY_GEOLOGY_PROFILES: CountryGeologyProfile[] = [
  { iso: 'ES', name: { es: 'España', en: 'Spain' }, highestPeak: 'Teide (3.715 m) · Mulhacén (3.479 m)', highestElevM: 3715, dominantRock: { es: 'Caliza mesozoica, granito hercínico, pizarra y arcilla', en: 'Mesozoic limestone, Hercynian granite, slate & clay' }, tectonicContext: { es: 'Microplaca Ibérica · Orogenias Hercínica y Alpina', en: 'Iberian microplate · Hercynian & Alpine orogenies' }, period: 'Paleozoico–Cenozoico', stoneArchitecture: { es: 'Granito en El Escorial, caliza en Lonja de Valencia, ladrillo mudéjar', en: 'Granite at El Escorial, limestone at Valencia Lonja, Mudéjar brick' }, tint: '#c89b54' },
  { iso: 'MA', name: { es: 'Marruecos', en: 'Morocco' }, highestPeak: 'Jbel Toubkal', highestElevM: 4167, dominantRock: { es: 'Esquistos y granitos del Atlas, caliza del Rif, arenisca de Rabat', en: 'Atlas schists & granite, Rif limestone, Rabat sandstone' }, tectonicContext: { es: 'Colisión África–Eurasia · Cordillera del Atlas', en: 'Africa–Eurasia collision · Atlas belt' }, period: 'Precámbrico–Cenozoico', stoneArchitecture: { es: 'Tapial (pisé) en Marrakech, piedra ocre de Salé en Torre Hassan', en: 'Rammed earth in Marrakech, Salé ochre stone at Hassan Tower' }, tint: '#c97b55' },
  { iso: 'IT', name: { es: 'Italia', en: 'Italy' }, highestPeak: 'Mont Blanc (Monte Bianco)', highestElevM: 4806, dominantRock: { es: 'Travertino, toba y puzolana volcánica, mármol de Carrara', en: 'Travertine, volcanic tuff & pozzolana, Carrara marble' }, tectonicContext: { es: 'Arco alpino-apenínico y vulcanismo campano/lacial', en: 'Alpine-Apennine arc & Latium/Campanian volcanism' }, period: 'Jurásico–Cuaternario', stoneArchitecture: { es: 'Opus caementicium puzolánico en el Panteón y Coliseo', en: 'Pozzolanic concrete in the Pantheon and Colosseum' }, tint: '#6e9ec2' },
  { iso: 'GR', name: { es: 'Grecia', en: 'Greece' }, highestPeak: 'Monte Olimpo', highestElevM: 2917, dominantRock: { es: 'Mármol pentélico y pario, caliza kárstica', en: 'Pentelic & Parian marble, karst limestone' }, tectonicContext: { es: 'Subducción helénica · Arco egeo', en: 'Hellenic subduction · Aegean arc' }, period: 'Triásico–Neógeno', stoneArchitecture: { es: 'Sillería de mármol en seco con grapas de hierro (Partenón)', en: 'Dry-jointed marble ashlar with iron clamps (Parthenon)' }, tint: '#84b5c4' },
  { iso: 'EG', name: { es: 'Egipto', en: 'Egypt' }, highestPeak: 'Monte Catalina', highestElevM: 2629, dominantRock: { es: 'Caliza nummulítica, arenisca nubia, granito de Asuán', en: 'Nummulitic limestone, Nubian sandstone, Aswan granite' }, tectonicContext: { es: 'Escudo arábigo-nubio y Rift del Mar Rojo', en: 'Arabian-Nubian shield & Red Sea rift' }, period: 'Precámbrico–Eoceno', stoneArchitecture: { es: 'Bloques ciclópeos de Giza y columnas de granito exportadas a Roma', en: 'Giza limestone masonry and granite monoliths exported to Rome' }, tint: '#d9b56a' },
  { iso: 'FR', name: { es: 'Francia', en: 'France' }, highestPeak: 'Mont Blanc', highestElevM: 4806, dominantRock: { es: 'Caliza luteciana (París), granito bretón, basalto de Auvernia', en: 'Lutetian limestone (Paris), Breton granite, Auvergne basalt' }, tectonicContext: { es: 'Cuenca de París y cinturones alpinos/pirenaicos', en: 'Paris Basin & Alpine/Pyrenean belts' }, period: 'Jurásico–Eoceno', stoneArchitecture: { es: 'Catedrales góticas esbeltas (Notre-Dame, Chartres, Sainte-Chapelle)', en: 'Slender Gothic cathedrals (Notre-Dame, Chartres, Sainte-Chapelle)' }, tint: '#79a88c' },
  { iso: 'GB', name: { es: 'Reino Unido', en: 'United Kingdom' }, highestPeak: 'Ben Nevis', highestElevM: 1345, dominantRock: { es: 'Caliza de Portland, arenisca, carbón carbonífero', en: 'Portland limestone, sandstone, Carboniferous coal' }, tectonicContext: { es: 'Escudo antiguo caledoniano + cuenca sedimentaria', en: 'Caledonian basement + sedimentary basin' }, period: 'Precámbrico–Cretácico', stoneArchitecture: { es: 'Fundición y acero industrial, sillería de Portland en Londres', en: 'Industrial cast iron/steel and London Portland stone' }, tint: '#8d96a8' },
  { iso: 'TR', name: { es: 'Turquía', en: 'Türkiye' }, highestPeak: 'Ararat', highestElevM: 5137, dominantRock: { es: 'Mármol del Mármara, toba de Capadocia, ladrillo horneado', en: 'Marmara marble, Cappadocia tuff, fired brick' }, tectonicContext: { es: 'Placa de Anatolia · Falla nortanatólica', en: 'Anatolian plate · North Anatolian fault' }, period: 'Paleozoico–Cuaternario', stoneArchitecture: { es: 'Juntas gruesas de mortero sísmico en Santa Sofía y mezquitas de Sinan', en: 'Seismic-damping brick mortar joints at Hagia Sophia & Sinan mosques' }, tint: '#b57b72' },
  { iso: 'DE', name: { es: 'Alemania', en: 'Germany' }, highestPeak: 'Zugspitze', highestElevM: 2962, dominantRock: { es: 'Arenisca roja (Buntsandstein), caliza y basamento hercínico', en: 'Buntsandstein red sandstone, limestone & Hercynian rock' }, tectonicContext: { es: 'Macizos antiguos y Alpes bávaros', en: 'Ancient massifs & Bavarian Alps' }, period: 'Devónico–Triásico', stoneArchitecture: { es: 'Catedrales renanas de arenisca y ladrillo del Báltico', en: 'Rhenish sandstone cathedrals & Baltic Brick Gothic' }, tint: '#9e8f6e' },
  { iso: 'JP', name: { es: 'Japón', en: 'Japan' }, highestPeak: 'Fuji', highestElevM: 3776, dominantRock: { es: 'Roca volcánica andesítica, maderas de ciprés hinoki', en: 'Volcanic andesite, paired with hinoki cypress forests' }, tectonicContext: { es: 'Cinturón de Fuego del Pacífico (alta sismicidad)', en: 'Pacific Ring of Fire (high seismicity)' }, period: 'Neógeno–Cuaternario', stoneArchitecture: { es: 'Estructuras flexibles de madera ensamblada sin clavos (Hōryū-ji)', en: 'Flexible joinery timber frames resisting earthquakes (Hōryū-ji)' }, tint: '#7b8eb8' },
  { iso: 'CN', name: { es: 'China', en: 'China' }, highestPeak: 'Everest (Qomolangma)', highestElevM: 8849, dominantRock: { es: 'Loess cuaternario, caliza kárstica, granito', en: 'Quaternary loess, karst limestone, granite' }, tectonicContext: { es: 'Colisión India–Eurasia · Meseta Tibetana', en: 'India–Eurasia collision · Tibetan Plateau' }, period: 'Precámbrico–Cuaternario', stoneArchitecture: { es: 'Plataformas hangtu, sistemas dougong de madera y Gran Muralla', en: 'Hangtu platforms, dougong timber brackets & Great Wall' }, tint: '#b59469' },
  { iso: 'IN', name: { es: 'India', en: 'India' }, highestPeak: 'Kangchenjunga', highestElevM: 8586, dominantRock: { es: 'Basalto del Decán, arenisca roja y mármol Makrana', en: 'Deccan basalt, red sandstone & Makrana marble' }, tectonicContext: { es: 'Placa Índica en ascenso contra Eurasia', en: 'Indian Plate thrusting beneath Eurasia' }, period: 'Precámbrico–Cretácico', stoneArchitecture: { es: 'Templos excavados en basalto (Ellora) y mármol (Taj Mahal)', en: 'Rock-cut basalt temples (Ellora) & marble (Taj Mahal)' }, tint: '#c78a6b' },
  { iso: 'PE', name: { es: 'Perú', en: 'Peru' }, highestPeak: 'Huascarán', highestElevM: 6768, dominantRock: { es: 'Granito andino, andesita, adobe sísmico', en: 'Andean granite, andesite, seismic adobe' }, tectonicContext: { es: 'Subducción Nazca–Sudamérica', en: 'Nazca–South America subduction' }, period: 'Mesozoico–Cenozoico', stoneArchitecture: { es: 'Sillería poligonal encajada sin mortero (Sacsayhuamán, Machu Picchu)', en: 'Dry-fitted polygonal masonry (Sacsayhuamán, Machu Picchu)' }, tint: '#9982a8' },
  { iso: 'MX', name: { es: 'México', en: 'Mexico' }, highestPeak: 'Pico de Orizaba', highestElevM: 5636, dominantRock: { es: 'Tezontle volcánico, cantera, caliza maya (Yucatán)', en: 'Volcanic tezontle, cantera & Yucatán karst limestone' }, tectonicContext: { es: 'Eje Neovolcánico y plataforma yucateca', en: 'Trans-Mexican Volcanic Belt & Yucatán shelf' }, period: 'Cretácico–Cuaternario', stoneArchitecture: { es: 'Tezontle ligero en Tenochtitlán/CDMX; caliza en Chichén Itzá', en: 'Lightweight tezontle in CDMX; karst limestone at Chichén Itzá' }, tint: '#86b08a' },
  { iso: 'US', name: { es: 'Estados Unidos', en: 'United States' }, highestPeak: 'Denali', highestElevM: 6190, dominantRock: { es: 'Granito, caliza de Indiana, arenisca y acero/hormigón', en: 'Granite, Indiana limestone, sandstone & steel/concrete' }, tectonicContext: { es: 'Cratón norteamericano + Rocosas', en: 'North American craton + Rockies' }, period: 'Precámbrico–Cenozoico', stoneArchitecture: { es: 'Rascacielos de Chicago/NY y organicismo en arenisca (Fallingwater)', en: 'Chicago/NY skyscrapers & sandstone organicism (Fallingwater)' }, tint: '#6f8ea6' },
];

export interface ClimateReadout {
  zone: { es: string; en: string };
  solarElevationDeg: number;
  daylightHint: { es: string; en: string };
  archResponse: { es: string; en: string };
  skyTintHex: string;
}

/** Computes realistic approximate solar elevation & architectural climate response from latitude, day-of-year (1..365), and solar hour (0..24). */
export function computeClimateAndSolar(latDeg: number, dayOfYear: number, solarHour: number): ClimateReadout {
  const decl = 23.44 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
  const hourAngle = (solarHour - 12) * 15;
  const latR = (latDeg * Math.PI) / 180;
  const declR = (decl * Math.PI) / 180;
  const haR = (hourAngle * Math.PI) / 180;
  const sinAlt = Math.sin(latR) * Math.sin(declR) + Math.cos(latR) * Math.cos(declR) * Math.cos(haR);
  const elev = (Math.asin(Math.max(-1, Math.min(1, sinAlt))) * 180) / Math.PI;
  const absLat = Math.abs(latDeg);

  let zone: { es: string; en: string };
  let archResponse: { es: string; en: string };
  if (absLat < 15) {
    zone = { es: 'Ecuatorial / Tropical húmedo', en: 'Equatorial / Humid tropical' };
    archResponse = {
      es: 'Cubiertas inclinadas y aleros amplios contra lluvia intensa, ventilación cruzada y elevación sobre el suelo.',
      en: 'Steep roofs and wide eaves shed heavy rain; cross-ventilation and raised floors fight humidity.',
    };
  } else if (absLat < 32) {
    zone = { es: 'Subtropical árido / Monzónico', en: 'Subtropical arid / Monsoon' };
    archResponse = {
      es: 'Inercia térmica (adobe, piedra), celosías/mashrabiyas, patios con agua y protección solar cenital.',
      en: 'High thermal mass (adobe/stone), perforated screens, water courtyards, and overhead shade.',
    };
  } else if (absLat < 46) {
    zone = { es: 'Mediterráneo / Templado cálido', en: 'Mediterranean / Warm temperate' };
    archResponse = {
      es: 'Pórticos, logias y patios equilibran radiación estival e iluminación invernal (Panteón, Partenón, domus).',
      en: 'Porticos, loggias, and courtyards balance summer sun and winter warmth (Pantheon, Parthenon, domus).',
    };
  } else if (absLat < 62) {
    zone = { es: 'Templado frío / Oceánico', en: 'Cool temperate / Oceanic' };
    archResponse = {
      es: 'Grandes huecos captan luz baja oblicua; cubiertas empinadas evacuan lluvia y nieve.',
      en: 'Large windows capture low oblique light; pitched roofs shed rain and snow.',
    };
  } else {
    zone = { es: 'Boreal / Polar', en: 'Boreal / Polar' };
    archResponse = {
      es: 'Compacidad máxima, aislamiento envolvente y mínimos puentes térmicos para conservar calor interior.',
      en: 'Compact envelopes, heavy insulation, and minimal openings conserve interior heat.',
    };
  }

  const daylightHint = elev <= 0
    ? { es: 'Noche solar', en: 'Solar night' }
    : elev < 15
      ? { es: 'Luz rasante (amanecer / atardecer)', en: 'Low grazing sun (dawn / dusk)' }
      : elev > 55
        ? { es: 'Sol alto casi cenital', en: 'High near-zenith sun' }
        : { es: 'Sol medio oblicuo', en: 'Medium oblique sun' };

  const skyTintHex = elev <= -4 ? '#081224' : elev < 12 ? '#593b2d' : elev < 45 ? '#1b3658' : '#1f4f75';
  return { zone, solarElevationDeg: Math.round(elev * 10) / 10, daylightHint, archResponse, skyTintHex };
}

export interface GeoQuizItem {
  id: string;
  kind: 'river' | 'desert' | 'range' | 'geology';
  prompt: { es: string; en: string };
  options: { es: string; en: string }[];
  correctIdx: number;
  flyTo: [number, number]; // [lng, lat]
  fact: { es: string; en: string };
}

export const GEO_QUIZ_ITEMS: GeoQuizItem[] = [
  {
    id: 'gq-1',
    kind: 'river',
    prompt: { es: '¿Qué río alimentó las ladrilleras y el transporte de puzolana de Roma?', en: 'Which river supplied Rome’s brickyards and pozzolana barges?' },
    options: [{ es: 'Danubio', en: 'Danube' }, { es: 'Tíber', en: 'Tiber' }, { es: 'Turia', en: 'Turia' }, { es: 'Rin', en: 'Rhine' }],
    correctIdx: 1,
    flyTo: [12.48, 41.9],
    fact: { es: 'Tíber (405 km): nace en el Monte Fumaiolo y desemboca en Ostia.', en: 'Tiber (405 km): rises at Mount Fumaiolo and meets the sea at Ostia.' },
  },
  {
    id: 'gq-2',
    kind: 'river',
    prompt: { es: '¿En qué río nació la planificación ortogonal y drenaje de Mohenjo-Daro?', en: 'Which river nurtured Mohenjo-Daro’s grid planning and brick drainage?' },
    options: [{ es: 'Éufrates', en: 'Euphrates' }, { es: 'Yangtsé', en: 'Yangtze' }, { es: 'Indo', en: 'Indus' }, { es: 'Ganges', en: 'Ganges' }],
    correctIdx: 2,
    flyTo: [68.14, 27.33],
    fact: { es: 'Indo (3.180 km): cuenca clave de la civilización del valle del Indo.', en: 'Indus (3,180 km): core basin of the Indus Valley civilization.' },
  },
  {
    id: 'gq-3',
    kind: 'desert',
    prompt: { es: '¿Qué desierto impulsó las viviendas excavadas de adobe y el organicismo de Taliesin West?', en: 'Which desert shaped Frank Lloyd Wright’s desert masonry at Taliesin West?' },
    options: [{ es: 'Atacama', en: 'Atacama' }, { es: 'Gobi', en: 'Gobi' }, { es: 'Mojave / Sonora', en: 'Mojave & Sonoran' }, { es: 'Karakum', en: 'Karakum' }],
    correctIdx: 2,
    flyTo: [-114.5, 34.0],
    fact: { es: 'Mojave/Sonora: 400.000 km² con radiación intensa y gran amplitud térmica.', en: 'Mojave & Sonoran: 400,000 km² of high solar radiation and wide thermal swings.' },
  },
  {
    id: 'gq-4',
    kind: 'range',
    prompt: { es: '¿Qué paso histórico conecta Marrakech con las kasbahs de adobe del valle del Draa?', en: 'Which Atlas pass links Marrakech to the rammed-earth kasbahs of the Draa?' },
    options: [{ es: 'Paso del Brennero', en: 'Brenner Pass' }, { es: "Tizi n'Tichka", en: "Tizi n'Tichka" }, { es: 'Somport', en: 'Somport' }, { es: 'Darial', en: 'Darial Gorge' }],
    correctIdx: 1,
    flyTo: [-7.38, 31.29],
    fact: { es: "Tizi n'Tichka (2.260 m) cruza el Alto Atlas al este del Jbel Toubkal (4.167 m).", en: "Tizi n'Tichka (2,260 m) crosses the High Atlas east of Jbel Toubkal (4,167 m)." },
  },
  {
    id: 'gq-5',
    kind: 'geology',
    prompt: { es: '¿Qué roca volcánica hace único el hormigón hidráulico del Panteón de Roma?', en: 'Which volcanic material gives Roman Pantheon concrete its durability?' },
    options: [{ es: 'Pizarra', en: 'Slate' }, { es: 'Creta', en: 'Chalk' }, { es: 'Puzolana', en: 'Pozzolana' }, { es: 'Loess', en: 'Loess' }],
    correctIdx: 2,
    flyTo: [12.477, 41.899],
    fact: { es: 'La ceniza volcánica puzolánica reacciona con la cal produciendo fraguado hidráulico.', en: 'Volcanic pozzolana ash reacts with lime to form durable hydraulic concrete.' },
  },
  {
    id: 'gq-6',
    kind: 'river',
    prompt: { es: '¿Qué río alberga hoy en su antiguo cauce desviado el Jardín del Turia y la CAC?', en: 'Which river’s diverted former bed hosts Valencia’s Turia Garden and CAC?' },
    options: [{ es: 'Guadalquivir', en: 'Guadalquivir' }, { es: 'Turia', en: 'Turia' }, { es: 'Sena', en: 'Seine' }, { es: 'Támesis', en: 'Thames' }],
    correctIdx: 1,
    flyTo: [-0.37, 39.47],
    fact: { es: 'Turia (280 km): nace en la Sierra de Albarracín (Teruel) y desemboca en Valencia.', en: 'Turia (280 km): rises in Sierra de Albarracín and meets the sea in Valencia.' },
  },
  {
    id: 'gq-7',
    kind: 'range',
    prompt: { es: '¿Qué pico es la cumbre más alta del Norte de África (Marruecos)?', en: 'Which summit is the highest peak in North Africa (Morocco)?' },
    options: [{ es: 'Mulhacén', en: 'Mulhacén' }, { es: 'Jbel Toubkal', en: 'Jbel Toubkal' }, { es: 'Monte Olimpo', en: 'Mount Olympus' }, { es: 'Teide', en: 'Teide' }],
    correctIdx: 1,
    flyTo: [-7.916, 31.059],
    fact: { es: 'Jbel Toubkal alcanza 4.167 m en el Alto Atlas marroquí.', en: 'Jbel Toubkal reaches 4,167 m in the Moroccan High Atlas.' },
  },
  {
    id: 'gq-8',
    kind: 'river',
    prompt: { es: '¿Qué río creó las grandes terrazas de loess donde se excavaron viviendas yaodong?', en: 'Which river basin holds the thick loess terraces used for yaodong dwellings?' },
    options: [{ es: 'Río Amarillo (Huang He)', en: 'Yellow River' }, { es: 'Nilo', en: 'Nile' }, { es: 'Misisipi', en: 'Mississippi' }, { es: 'Amazonas', en: 'Amazon' }],
    correctIdx: 0,
    flyTo: [110.2, 34.6],
    fact: { es: 'Huang He (5.464 km): su limo amarillo dio origen a bases de tierra apisonada hangtu.', en: 'Yellow River (5,464 km): loess silt enabled carved dwellings and hangtu platforms.' },
  },
];

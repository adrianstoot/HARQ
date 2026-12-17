import type { FeatureCollection, LineString } from 'geojson';
import type { HistoricalCityMarker, HistoricalEpoch } from './historicalWorld';
import type { HistoricalWorldMeta } from './moroccoWorld';

// ═══════════════════ CALIBRATED IBERIA, MEDITERRANEAN & EUROPEAN POLYGONS ([lng, lat]) ═══════════════════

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
  [2.3, 39.9], [4.4, 40.0], [9.8, 41.2], [15.8, 41.1], [16.2, 38.0], [12.4, 37.6],
  [8.4, 38.9], [2.3, 39.4], [2.3, 39.9],
];

const POLY_NASRID_GRANADA: [number, number][] = [
  [-5.3, 36.2], [-4.5, 37.4], [-2.2, 37.7], [-1.7, 36.8], [-4.4, 36.4], [-5.3, 36.2],
];

const POLY_PORTUGAL_KINGDOM: [number, number][] = [
  [-8.9, 41.9], [-6.8, 41.9], [-7.1, 39.8], [-7.4, 37.2], [-9.0, 37.0], [-9.5, 38.8],
  [-8.9, 41.9],
];

const POLY_SPAIN_1512: [number, number][] = [
  [-9.2, 43.1], [-1.8, 43.4], [3.3, 42.4], [1.2, 40.8], [-0.4, 38.4], [-2.0, 36.7],
  [-5.6, 36.0], [-7.4, 37.2], [-7.1, 39.8], [-6.9, 41.9], [-8.9, 41.9], [-9.2, 43.1],
];

const POLY_IBERIAN_UNION_1580: [number, number][] = [
  [-9.3, 43.1], [-1.8, 43.4], [3.3, 42.4], [1.2, 40.8], [-0.4, 38.4], [-2.0, 36.7],
  [-5.6, 36.0], [-9.0, 37.0], [-9.5, 38.8], [-8.9, 41.9], [-9.3, 43.1],
];

const POLY_HABSBURG_ITALY_FLANDERS: [number, number][] = [
  [2.8, 51.3], [6.0, 51.5], [6.4, 49.5], [3.2, 50.2], [2.8, 51.3],
];

const POLY_HABSBURG_ITALY: [number, number][] = [
  [8.4, 45.8], [10.4, 45.6], [10.0, 44.8], [8.6, 44.9], [8.4, 45.8],
];

const POLY_SPAIN_BALEARICS: [number, number][] = [
  [1.2, 38.8], [4.4, 40.1], [4.4, 39.4], [1.2, 38.6], [1.2, 38.8],
];

const POLY_SPAIN_CANARIES: [number, number][] = [
  [-18.2, 28.9], [-13.4, 29.3], [-13.6, 27.6], [-18.0, 27.6], [-18.2, 28.9],
];

const POLY_FRANCE_NEIGHBOR: [number, number][] = [
  [-4.6, 48.5], [2.5, 51.0], [8.1, 49.0], [7.5, 43.8], [3.1, 42.5], [-1.7, 43.4],
  [-1.3, 46.2], [-4.6, 48.5],
];

const POLY_MAGHREB_NEIGHBOR: [number, number][] = [
  [-10.2, 29.8], [-9.6, 32.4], [-6.8, 34.1], [-5.8, 35.9], [-1.8, 35.2], [3.2, 36.8],
  [2.4, 32.8], [-4.8, 30.2], [-10.2, 29.8],
];

const POLY_OTTOMAN_MED: [number, number][] = [
  [10.2, 37.2], [15.5, 32.5], [29.0, 36.5], [29.5, 41.4], [19.2, 42.5], [14.0, 36.8],
  [10.2, 37.2],
];

const POLY_BRITAIN_NEIGHBOR: [number, number][] = [
  [-5.8, 50.0], [-4.8, 58.6], [1.8, 52.8], [1.4, 51.0], [-5.8, 50.0],
];

// ═══════════════════ 10 HISTORICALLY RIGOROUS SPANISH TERRITORIAL EPOCHS ═══════════════════

export const SPAIN_HISTORICAL_EPOCHS: HistoricalEpoch[] = [
  {
    id: 'es-hispania-romana',
    year: 14,
    yearLabel: { es: '218 a.C. – 409 d.C.', en: '218 BC – 409 AD' },
    romanNumeral: 'I · HISPANIA',
    phaseTitle: { es: 'Hispania Romana · Tarraconensis, Baetica y Lusitania', en: 'Roman Hispania · Tarraconensis, Baetica & Lusitania' },
    rulersLabel: { es: 'Augusto · Trajano y Adriano (Itálica)', en: 'Augustus · Trajan & Hadrian (Italica)' },
    headline: {
      es: 'Integración peninsular en Roma (218–19 a.C.): red viaria de calzadas, fundación de Valentia (138 a.C.), Emerita Augusta y grandes obras hidráulicas.',
      en: 'Peninsular integration into Rome (218–19 BC): paved highways, foundation of Valentia (138 BC), Emerita Augusta, and monumental aqueducts.',
    },
    summary: {
      es: 'Tras dos siglos de conquista (desde Empúries 218 a.C. hasta las guerras cántabras 19 a.C.), Augusto reorganiza la península en tres provincias —Tarraconensis, Baetica y Lusitania— articuladas por la Via Augusta y la Vía de la Plata. Nacen teatros, puentes y acueductos como Mérida, Segovia, Tarraco y Valentia.',
      en: 'After two centuries of conquest (from Empúries 218 BC to the Cantabrian Wars 19 BC), Augustus organized Iberia into Tarraconensis, Baetica, and Lusitania, bound by the Via Augusta and Vía de la Plata, raising monuments in Mérida, Segovia, Tarraco, and Valentia.',
    },
    documentaryCaption: {
      es: '218 a.C.–409 d.C. · Hispania se romaniza por completo: nacen Valentia, Tarraco, Emerita Augusta y el Acueducto de Segovia.',
      en: '218 BC–409 AD · Hispania becomes deeply Romanized: Valentia, Tarraco, Emerita Augusta, and the Aqueduct of Segovia emerge.',
    },
    areaSqKm: '0,58 M km²',
    areaSqKmNumeric: 0.58,
    camera: { lat: 40.0, lng: -3.8, zoom: 5.1, pitch: 34, bearing: -6 },
    romanPolygons: [POLY_HISPANIA_ROMANA, POLY_SPAIN_BALEARICS],
    campaigns: [
      { id: 'es-c-empuries', name: { es: 'Desembarco romano en Empúries y conquista del Levante', en: 'Roman landing at Empúries & eastern coast advance' }, yearTag: '218–138 a.C.', kind: 'roman', coords: [[3.12, 42.13], [1.25, 41.12], [-0.37, 39.47], [-0.98, 37.6]] },
      { id: 'es-c-cantabria', name: { es: 'Guerras Cántabras y consolidación de Augusto', en: 'Cantabrian Wars & Augustan consolidation' }, yearTag: '29–19 a.C.', kind: 'roman', coords: [[-4.78, 37.88], [-6.34, 38.92], [-5.57, 42.6], [-3.8, 43.46]] },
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
        summary: { es: 'Administración imperial romana', en: 'Roman Imperial administration' },
        relationToRome: { es: 'Conexión terrestre directa de Hispania con Italia mediante la Via Domitia y Via Augusta.', en: 'Direct overland corridor linking Hispania with Italy via Via Domitia and Via Augusta.' },
        contemporaryArchitecture: { es: 'Anfiteatros, templos corintios (Maison Carrée) y acueductos (Pont du Gard).', en: 'Amphitheatres, Corinthian temples (Maison Carrée), and aqueducts (Pont du Gard).' },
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
        summary: { es: 'Juba II · Anexión romana (40 d.C.)', en: 'Juba II · Roman annexation (40 AD)' },
        relationToRome: { es: 'Intenso comercio marítimo de aceite, garum y grano con la Baetica a través del Estrecho.', en: 'Intense maritime trade of olive oil, garum, and grain with Baetica across the Strait.' },
        contemporaryArchitecture: { es: 'Foros, arcos triunfales y domus de mosaicos en Volubilis y Sala Colonia.', en: 'Forums, triumphal arches, and mosaic domus at Volubilis and Sala Colonia.' },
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
      es: 'Primera unidad política peninsular independiente con capital en Toledo (554), fusión jurídica (Liber Iudiciorum) y arquitectura de arco de herradura.',
      en: 'First independent peninsular polity centered in Toledo (554), unified law (Liber Iudiciorum), and horseshoe-arch stone architecture.',
    },
    summary: {
      es: 'Tras la batalla de Vouillé (507), los visigodos fijan su capital en Toledo. Leovigildo incorpora el Reino Suevo (585), Recaredo logra la unidad religiosa (589) y Suintila expulsa a los bizantinos de Spania (624). Florece una arquitectura pétrea de sillares a hueso y bóvedas de cañón (San Juan de Baños, San Pedro de la Nave).',
      en: 'After Vouillé (507), the Visigoths established their capital in Toledo. Leovigild absorbed the Suebi (585), Reccared achieved religious unity (589), and Suintila expelled Byzantium from Spania (624), fostering fine ashlar masonry and horseshoe arches.',
    },
    documentaryCaption: {
      es: '507–711 · Toledo articula el Reino Visigodo: unificación territorial peninsular, concilios y primeros arcos de herradura en piedra.',
      en: '507–711 · Toledo anchors the Visigothic Kingdom: peninsular unification, councils, and early stone horseshoe arches.',
    },
    areaSqKm: '0,56 M km²',
    areaSqKmNumeric: 0.56,
    camera: { lat: 40.0, lng: -3.6, zoom: 5.1, pitch: 35, bearing: -4 },
    romanPolygons: [POLY_VISIGOTH_TOLEDO],
    campaigns: [
      { id: 'es-c-toledo', name: { es: 'Traslado de la corte a Toledo y anexión del Reino Suevo', en: 'Court moves to Toledo & Suebi integration' }, yearTag: '554–585', kind: 'roman', coords: [[1.44, 43.6], [-4.02, 39.86], [-8.42, 41.55]] },
      { id: 'es-c-spania', name: { es: 'Campaña de Suintila contra la Spania bizantina', en: 'Suintila’s campaign against Byzantine Spania' }, yearTag: '621–624', kind: 'roman', coords: [[-4.02, 39.86], [-0.98, 37.6], [-4.42, 36.72]] },
    ],
    provinces: [
      { name: 'REGNVM TOLETANVM', lat: 40.2, lng: -4.2 },
      { name: 'GALLAECIA', lat: 42.6, lng: -7.8 },
      { name: 'SEPTIMANIA', lat: 43.2, lng: 2.6 },
    ],
    contemporaries: [
      {
        id: 'es-pow-spania',
        name: { es: 'Provincia Bizantina de Spania', en: 'Byzantine Province of Spania' },
        latinLabel: 'SPANIA BYZANTINA',
        region: { es: 'Sureste peninsular y Baleares', en: 'Southeastern Iberia & Balearics' },
        capital: { es: 'Carthago Spartaria (Cartagena)', en: 'Carthago Spartaria (Cartagena)' },
        summary: { es: 'Justiniano I · Heraclio', en: 'Justinian I · Heraclius' },
        relationToRome: { es: 'Enclave imperial oriental entre 552 y 624, fuente de influjos constructivos y litúrgicos mediterráneos.', en: 'Eastern Roman enclave from 552 to 624, bringing Mediterranean liturgical and masonry influences.' },
        contemporaryArchitecture: { es: 'Murallas portuarias y basílicas de planta de cruz con ábsides orientales.', en: 'Port fortifications and cross-plan basilicas.' },
        color: '#9A7B2C',
        borderColor: '#E8CC6E',
        labelLat: 36.7,
        labelLng: -2.8,
        polygons: [POLY_BYZANTINE_SPANIA],
      },
      {
        id: 'es-pow-franks',
        name: { es: 'Reinos Francos Merovingios', en: 'Merovingian Frankish Kingdoms' },
        latinLabel: 'REGNVM FRANCORVM',
        region: { es: 'Galia', en: 'Gaul' },
        capital: { es: 'París / Metz', en: 'París / Metz' },
        summary: { es: 'Clodoveo I · Dagoberto I', en: 'Clovis I · Dagobert I' },
        relationToRome: { es: 'Frontera tensa en Septimania y los Pirineos tras la batalla de Vouillé (507).', en: 'Contested border across Septimania and the Pyrenees after Vouillé (507).' },
        contemporaryArchitecture: { es: 'Baptisterios octogonales, criptas abovedadas y monasterios reales.', en: 'Octagonal baptisteries, vaulted crypts, and royal abbeys.' },
        color: '#4F6478',
        borderColor: '#9AC0DE',
        labelLat: 46.8,
        labelLng: 2.2,
        polygons: [POLY_FRANCE_NEIGHBOR],
      },
    ],
  },
  {
    id: 'es-asturias-cordoba',
    year: 929,
    yearLabel: { es: '711 – 1031 d.C.', en: '711 – 1031 AD' },
    romanNumeral: 'III · VIII–XI',
    phaseTitle: { es: 'Núcleos Cristianos del Norte y Califato de Córdoba', en: 'Northern Christian Realms & Caliphate of Córdoba' },
    rulersLabel: { es: 'Pelayo · Alfonso III · Ramiro I / Abd al-Rahmán III', en: 'Pelagius · Alfonso III · Ramiro I / Abd al-Rahman III' },
    headline: {
      es: 'Dualidad peninsular: los reinos de Asturias-León, Pamplona y Condados Catalanes avanzan hasta el Duero frente al apogeo cultural del Califato de Córdoba.',
      en: 'Peninsular duality: Asturias-León, Pamplona, and Catalan Counties push to the Duero facing the cultural peak of the Caliphate of Córdoba.',
    },
    summary: {
      es: 'Tras 711 se configuran los focos cristianos cantábricos y pirenaicos (Covadonga 722, Oviedo, León, Marca Hispánica) que desarrollan el prerrománico asturiano (Santa María del Naranco) mientras al sur el Emirato y Califato Omeya de Córdoba levanta la Gran Mezquita y Madinat al-Zahra.',
      en: 'After 711, northern Christian realms (Covadonga 722, Oviedo, León, Spanish March) develop Asturian pre-Romanesque vaults while the Umayyad Caliphate of Córdoba builds the Great Mosque and Madinat al-Zahra.',
    },
    documentaryCaption: {
      es: '711–1031 · Mientras Córdoba brilla como capital califal, Asturias, León, Navarra y Cataluña consolidan la frontera del Duero.',
      en: '711–1031 · While Córdoba shines as caliphal capital, Asturias, León, Navarre, and Catalonia consolidate the Duero frontier.',
    },
    areaSqKm: '0,19 M km²',
    areaSqKmNumeric: 0.19,
    camera: { lat: 40.5, lng: -4.2, zoom: 5.2, pitch: 35, bearing: -5 },
    romanPolygons: [POLY_NORTH_CHRISTIAN_910],
    campaigns: [
      { id: 'es-c-duero', name: { es: 'Repoblación de la cuenca del Duero y capitalidad en León', en: 'Duero valley repopulation & capital move to León' }, yearTag: '722–910', kind: 'roman', coords: [[-5.05, 43.31], [-5.85, 43.36], [-5.57, 42.6], [-5.74, 41.5]] },
      { id: 'es-c-almanzor', name: { es: 'Aceifas califales desde Córdoba hacia el norte', en: 'Caliphal raids north from Córdoba' }, yearTag: '977–1002', kind: 'migration', coords: [[-4.78, 37.88], [-3.7, 40.4], [-5.57, 42.6], [-8.54, 42.88]] },
    ],
    provinces: [
      { name: 'REINO DE LEÓN', lat: 42.5, lng: -6.2 },
      { name: 'PAMPLONA', lat: 42.7, lng: -1.6 },
      { name: 'CONDADOS CATALANES', lat: 42.0, lng: 1.9 },
    ],
    contemporaries: [
      {
        id: 'es-pow-cordoba',
        name: { es: 'Califato Omeya de Córdoba (Al-Ándalus)', en: 'Umayyad Caliphate of Córdoba (Al-Andalus)' },
        latinLabel: 'AL-ANDALVS',
        region: { es: 'Centro y Sur de la Península Ibérica', en: 'Central & Southern Iberia' },
        capital: { es: 'Córdoba / Madinat al-Zahra', en: 'Córdoba / Madinat al-Zahra' },
        summary: { es: 'Abd al-Rahmán III (929–961) · Al-Hakam II', en: 'Abd al-Rahman III (929–961) · Al-Hakam II' },
        relationToRome: { es: 'Potencia hegemónica peninsular del siglo X; intercambio científico, hidráulico y constructivo con los reinos del norte.', en: 'Hegemonic peninsular power of the 10th century; source of scientific, hydraulic, and masonry knowledge.' },
        contemporaryArchitecture: { es: 'Doble arquería policroma de la Mezquita de Córdoba, cúpulas de arcos cruzados y la ciudad palatina de Madinat al-Zahra.', en: 'Double polychrome arcades of the Mosque of Córdoba, ribbed domes, and Madinat al-Zahra.' },
        color: '#2B6E5C',
        borderColor: '#8CE0C4',
        labelLat: 38.4,
        labelLng: -4.5,
        polygons: [POLY_AL_ANDALUS_CALIPHATE],
      },
      {
        id: 'es-pow-carolingian',
        name: { es: 'Francia Occidental (Carolingios / Capetos)', en: 'West Francia (Carolingians / Capetians)' },
        latinLabel: 'FRANCIA',
        region: { es: 'Europa Occidental', en: 'Western Europe' },
        capital: { es: 'Laon / París', en: 'Laon / París' },
        summary: { es: 'Hugo Capeto (987)', en: 'Hugh Capet (987)' },
        relationToRome: { es: 'Origen de la Marca Hispánica y vía de entrada del románico y el Camino de Santiago.', en: 'Origin of the Spanish March and gateway for Romanesque architecture and the Way of St. James.' },
        contemporaryArchitecture: { es: 'Primer románico lombardo y abadías benedictinas de peregrinación.', en: 'First Romanesque churches and Benedictine pilgrimage abbeys.' },
        color: '#4B5E78',
        borderColor: '#98B6D8',
        labelLat: 46.8,
        labelLng: 2.2,
        polygons: [POLY_FRANCE_NEIGHBOR],
      },
    ],
  },
  {
    id: 'es-taifas-tajo',
    year: 1150,
    yearLabel: { es: '1031 – 1212 d.C.', en: '1031 – 1212 AD' },
    romanNumeral: 'IV · XI–XIII',
    phaseTitle: { es: 'Avance al Tajo, Taifas y Las Navas de Tolosa', en: 'Advance to the Tagus, Taifas & Las Navas de Tolosa' },
    rulersLabel: { es: 'Alfonso VI · Alfonso I el Batallador · Alfonso VIII', en: 'Alfonso VI · Alfonso I the Battler · Alfonso VIII' },
    headline: {
      es: 'Tras la fragmentación califal en taifas (1031), caen Toledo (1085) y Zaragoza (1118); nace el románico del Camino de Santiago y se decide la frontera en 1212.',
      en: 'After the 1031 Taifa fragmentation, Toledo (1085) and Zaragoza (1118) fall; Pilgrimage Romanesque flourishes before the decisive 1212 victory.',
    },
    summary: {
      es: 'La conquista de Toledo (1085) y del valle del Ebro (Zaragoza 1118, unión dinástica Aragón-Cataluña 1137) desplaza la frontera al Tajo. Las intervenciones almorávide y almohade contienen el avance hasta la coalición cristiana de Las Navas de Tolosa (1212). Se levanta la Catedral de Santiago de Compostela.',
      en: 'The capture of Toledo (1085) and Zaragoza (1118), plus the 1137 Aragon-Catalonia union, shifts the frontier to the Tagus. Almoravid and Almohad interventions check expansion until the decisive battle of Las Navas de Tolosa (1212).',
    },
    documentaryCaption: {
      es: '1031–1212 · Toma de Toledo (1085) y Zaragoza (1118): el románico jalona el Camino de Santiago hasta la batalla de Las Navas de Tolosa.',
      en: '1031–1212 · Capture of Toledo (1085) and Zaragoza (1118): Romanesque architecture lines the Camino up to Las Navas de Tolosa.',
    },
    areaSqKm: '0,31 M km²',
    areaSqKmNumeric: 0.31,
    camera: { lat: 40.3, lng: -3.5, zoom: 5.2, pitch: 35, bearing: -5 },
    romanPolygons: [POLY_CHRISTIAN_1150],
    campaigns: [
      { id: 'es-c-toledo-1085', name: { es: 'Conquista de Toledo por Alfonso VI', en: 'Capture of Toledo by Alfonso VI' }, yearTag: '1085', kind: 'roman', coords: [[-5.57, 42.6], [-3.7, 42.34], [-4.02, 39.86]] },
      { id: 'es-c-zaragoza', name: { es: 'Conquista de Zaragoza y el valle del Ebro', en: 'Capture of Zaragoza & Ebro Valley' }, yearTag: '1118', kind: 'roman', coords: [[-0.41, 42.14], [-0.88, 41.65], [0.62, 41.62]] },
      { id: 'es-c-navas', name: { es: 'Coalición de Las Navas de Tolosa', en: 'Coalition of Las Navas de Tolosa' }, yearTag: '1212', kind: 'roman', coords: [[-4.02, 39.86], [-3.58, 38.28]] },
    ],
    provinces: [
      { name: 'CASTILLA Y LEÓN', lat: 41.6, lng: -4.8 },
      { name: 'CORONA DE ARAGÓN', lat: 41.5, lng: 0.4 },
      { name: 'NAVARRA', lat: 42.7, lng: -1.6 },
    ],
    contemporaries: [
      {
        id: 'es-pow-almohads-es',
        name: { es: 'Imperio Almohade en Al-Ándalus', en: 'Almohad Empire in Al-Andalus' },
        latinLabel: 'AL-MVWAHHIDVN',
        region: { es: 'Sur peninsular y Magreb', en: 'Southern Iberia & Maghreb' },
        capital: { es: 'Sevilla / Marrakech', en: 'Sevilla / Marrakech' },
        summary: { es: 'Abu Yaqub Yusuf · Yaqub al-Mansur', en: 'Abu Yaqub Yusuf · Yaqub al-Mansur' },
        relationToRome: { es: 'Frenan la expansión en Alarcos (1195) hasta la derrota en Las Navas de Tolosa (1212).', en: 'Check northern expansion at Alarcos (1195) until defeated at Las Navas de Tolosa (1212).' },
        contemporaryArchitecture: { es: 'Giralda de Sevilla, Torre del Oro, paños de sebka y arquitectura en ladrillo y tapial.', en: 'Giralda of Seville, Torre del Oro, sebka brickwork, and rammed-earth fortresses.' },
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
        region: { es: 'Fachada atlántica ibérica', en: 'Western Atlantic Iberia' },
        capital: { es: 'Coímbra / Lisboa', en: 'Coímbra / Lisboa' },
        summary: { es: 'Alfonso I Henriques (1139–1185)', en: 'Afonso I Henriques (1139–1185)' },
        relationToRome: { es: 'Independencia reconocida en el Tratado de Zamora (1143) y toma de Lisboa (1147).', en: 'Independence recognized at Zamora (1143) and conquest of Lisbon (1147).' },
        contemporaryArchitecture: { es: 'Catedrales-fortaleza románicas (Sé Velha de Coímbra) y Monasterio de Alcobaça.', en: 'Fortified Romanesque cathedrals (Coimbra) and Alcobaça Monastery.' },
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
    rulersLabel: { es: 'Fernando III · Jaime I de Aragón · Alfonso X el Sabio', en: 'Ferdinand III · James I of Aragon · Alfonso X' },
    headline: {
      es: 'Caída de Córdoba (1236), Valencia (1238) y Sevilla (1248); la Corona de Aragón domina el Mediterráneo y florecen las catedrales góticas y el gótico valenciano.',
      en: 'Córdoba (1236), Valencia (1238), and Seville (1248) fall; Aragon expands across the Mediterranean as Gothic cathedrals and Valencian civic vaults flourish.',
    },
    summary: {
      es: 'En apenas treinta años Castilla incorpora el valle del Guadalquivir y Murcia, mientras Jaime I conquista Mallorca (1229) y Valencia (1238), fundando el Reino de Valencia y abriendo la ruta aragonesa hacia Cerdeña, Sicilia y Nápoles. Es la edad dorada del gótico (Burgos, León, Toledo) y del gótico civil mediterráneo (Lonja de la Seda y Torres de Serranos en Valencia).',
      en: 'Within thirty years Castile incorporates Andalusia and Murcia while James I conquers Mallorca (1229) and Valencia (1238), opening Aragonese expansion to Sicily and Naples alongside Gothic cathedrals and Valencian civic masterpieces.',
    },
    documentaryCaption: {
      es: '1212–1492 · Conquista de Córdoba (1236), Valencia (1238) y Sevilla (1248): Aragón domina el Mediterráneo y se alzan Burgos, León y la Lonja de Valencia.',
      en: '1212–1492 · Córdoba (1236), Valencia (1238), and Seville (1248): Aragon spans the Mediterranean as Burgos, León, and Valencia’s Silk Exchange rise.',
    },
    areaSqKm: '0,62 M km²',
    areaSqKmNumeric: 0.62,
    camera: { lat: 39.8, lng: 2.2, zoom: 4.5, pitch: 36, bearing: -4 },
    romanPolygons: [POLY_CASTILE_ARAGON_1350, POLY_SPAIN_BALEARICS],
    easternRomanPolygons: [POLY_ARAGON_MEDITERRANEAN],
    campaigns: [
      { id: 'es-c-valencia-1238', name: { es: 'Conquista de Mallorca y Valencia por Jaime I', en: 'Conquest of Mallorca & Valencia by James I' }, yearTag: '1229–1238', kind: 'roman', coords: [[2.17, 41.38], [2.65, 39.57], [-0.37, 39.47]] },
      { id: 'es-c-guadalquivir', name: { es: 'Campañas de Fernando III: Córdoba y Sevilla', en: 'Ferdinand III’s campaigns: Córdoba & Seville' }, yearTag: '1236–1248', kind: 'roman', coords: [[-4.02, 39.86], [-4.78, 37.88], [-5.99, 37.39]] },
      { id: 'es-c-med-aragon', name: { es: 'Expansión aragonesa: Sicilia, Cerdeña y Nápoles', en: 'Aragonese Mediterranean expansion: Sicily & Naples' }, yearTag: '1282–1442', kind: 'roman', coords: [[-0.37, 39.47], [2.65, 39.57], [9.12, 39.22], [13.36, 38.12], [14.27, 40.85]] },
    ],
    provinces: [
      { name: 'CORONA DE CASTILLA', lat: 40.6, lng: -4.5 },
      { name: 'REINO DE VALENCIA', lat: 39.4, lng: -0.5 },
      { name: 'CORONA DE ARAGÓN', lat: 41.4, lng: 1.0 },
      { name: 'SICILIA Y NÁPOLES', lat: 39.8, lng: 13.5 },
    ],
    contemporaries: [
      {
        id: 'es-pow-granada',
        name: { es: 'Reino Nazarí de Granada', en: 'Nasrid Emirate of Granada' },
        latinLabel: 'GRANADA NAZARÍ',
        region: { es: 'Sudeste de Andalucía', en: 'Southeastern Andalusia' },
        capital: { es: 'Granada', en: 'Granada' },
        summary: { es: 'Yusuf I · Muhammad V', en: 'Yusuf I · Muhammad V' },
        relationToRome: { es: 'Último reino musulmán ibérico (1238–1492), vasallo intermitente de Castilla y puente comercial con el Magreb.', en: 'Final Muslim realm in Iberia (1238–1492), intermittent Castilian tributary and Mediterranean bridge.' },
        contemporaryArchitecture: { es: 'La Alhambra (Palacio de Comares y Patio de los Leones): mocárabes, yeserías y dominio hidráulico.', en: 'The Alhambra (Comares & Lions Courts): muqarnas, stucco filigree, and hydraulic gardens.' },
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
        capital: { es: 'Lisboa', en: 'Lisboa' },
        summary: { es: 'Dinís I · Juan I de Avís', en: 'Dinis I · John I of Aviz' },
        relationToRome: { es: 'Frontera fijada en el Tratado de Alcañices (1297); inicio de las navegaciones atlánticas.', en: 'Frontier fixed by Treaty of Alcañices (1297); dawn of Atlantic exploration.' },
        contemporaryArchitecture: { es: 'Monasterio de Batalha y gótico flameante atlántico.', en: 'Batalha Monastery and Atlantic Flamboyant Gothic.' },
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
    phaseTitle: { es: 'Reyes Católicos · Unidad Dinástica y Proyección Atlántica', en: 'Catholic Monarchs · Dynastic Union & Atlantic Reach' },
    rulersLabel: { es: 'Isabel I de Castilla · Fernando II de Aragón', en: 'Isabella I of Castile · Ferdinand II of Aragon' },
    headline: {
      es: 'Unión de Castilla y Aragón, toma de Granada (1492), llegada a América, integración de Canarias (1496) y anexión de Navarra (1512).',
      en: 'Union of Castile and Aragon, capture of Granada (1492), Atlantic voyages, integration of the Canaries (1496), and Navarre (1512).',
    },
    summary: {
      es: 'El matrimonio de Isabel y Fernando (1469) funda la Monarquía Hispánica como unión dinástica de reinos con instituciones propias. En 1492 concluye la guerra de Granada y Colón cruza el Atlántico; la anexión de Navarra (1512) completa el mapa peninsular de España mientras el estilo isabelino y el primer Renacimiento transforman las ciudades.',
      en: 'Isabella and Ferdinand’s union (1469) lays the foundations of the Hispanic Monarchy. Granada falls and Columbus crosses the Atlantic in 1492; Navarre’s annexation (1512) completes Spain’s peninsular map alongside Isabelline Gothic and early Renaissance monuments.',
    },
    documentaryCaption: {
      es: '1469–1516 · 1492 marca el giro global: toma de Granada, apertura del Atlántico y configuración territorial de la España moderna.',
      en: '1469–1516 · 1492 triggers a global shift: fall of Granada, Atlantic expansion, and modern Spain’s territorial shape.',
    },
    areaSqKm: '0,68 M km²',
    areaSqKmNumeric: 0.68,
    camera: { lat: 39.4, lng: -3.5, zoom: 4.8, pitch: 35, bearing: -4 },
    romanPolygons: [POLY_SPAIN_1512, POLY_SPAIN_BALEARICS, POLY_SPAIN_CANARIES],
    easternRomanPolygons: [POLY_ARAGON_MEDITERRANEAN],
    campaigns: [
      { id: 'es-c-granada-1492', name: { es: 'Guerra y Capitulaciones de Granada', en: 'War & Surrender of Granada' }, yearTag: '1482–1492', kind: 'roman', coords: [[-4.78, 37.88], [-4.42, 36.72], [-3.6, 37.18]] },
      { id: 'es-c-navarra-1512', name: { es: 'Integración de Navarra y Canarias', en: 'Integration of Navarre & Canary Islands' }, yearTag: '1496–1512', kind: 'roman', coords: [[-3.7, 42.34], [-1.64, 42.82]] },
      { id: 'es-c-atlantico', name: { es: 'Ruta Atlántica desde Palos y Sevilla hacia Canarias y América', en: 'Atlantic voyage from Seville & Palos via Canaries to the Americas' }, yearTag: '1492', kind: 'roman', coords: [[-6.89, 37.22], [-15.43, 28.12], [-22.0, 24.5]] },
    ],
    provinces: [
      { name: 'CASTILLA Y GRANADA', lat: 39.8, lng: -4.4 },
      { name: 'ARAGÓN Y VALENCIA', lat: 40.4, lng: -0.3 },
      { name: 'NAVARRA', lat: 42.7, lng: -1.6 },
      { name: 'CANARIAS', lat: 28.3, lng: -15.8 },
    ],
    contemporaries: [
      {
        id: 'es-pow-portugal-1494',
        name: { es: 'Imperio Portugués (Tratado de Tordesillas)', en: 'Portuguese Empire (Treaty of Tordesillas)' },
        latinLabel: 'PORTVGAL · TORDESILLAS',
        region: { es: 'Portugal, África Atlántica y ruta de la India', en: 'Portugal, Atlantic Africa & India Route' },
        capital: { es: 'Lisboa', en: 'Lisboa' },
        summary: { es: 'Juan II · Manuel I el Afortunado', en: 'John II · Manuel I' },
        relationToRome: { es: 'Reparto oceánico con Castilla en Tordesillas (1494); competencia y alianzas dinásticas.', en: 'Oceanic demarcation with Castile at Tordesillas (1494).' },
        contemporaryArchitecture: { es: 'Estilo manuelino: Monasterio de los Jerónimos y Torre de Belém.', en: 'Manueline architecture: Jerónimos Monastery and Belém Tower.' },
        color: '#2F6F8F',
        borderColor: '#88C8E8',
        labelLat: 39.6,
        labelLng: -8.2,
        polygons: [POLY_PORTUGAL_KINGDOM],
      },
      {
        id: 'es-pow-france-1500',
        name: { es: 'Reino de Francia (Guerras de Italia)', en: 'Kingdom of France (Italian Wars)' },
        latinLabel: 'FRANCIA',
        region: { es: 'Francia', en: 'France' },
        capital: { es: 'París / Blois', en: 'París / Blois' },
        summary: { es: 'Carlos VIII · Luis XII', en: 'Charles VIII · Louis XII' },
        relationToRome: { es: 'Rivalidad directa con Fernando el Católico por el dominio del Reino de Nápoles.', en: 'Direct rivalry with Ferdinand II over the Kingdom of Naples.' },
        contemporaryArchitecture: { es: 'Castillos renacentistas del Loira (Amboise, Blois).', en: 'Loire Valley Renaissance châteaux.' },
        color: '#4B5E78',
        borderColor: '#98B6D8',
        labelLat: 46.8,
        labelLng: 2.2,
        polygons: [POLY_FRANCE_NEIGHBOR],
      },
    ],
  },
  {
    id: 'es-austrias',
    year: 1580,
    yearLabel: { es: '1516 – 1648 d.C.', en: '1516 – 1648 AD' },
    romanNumeral: 'VII · AVSTRIAS',
    phaseTitle: { es: 'Monarquía Hispánica de los Austrias · Apogeo Global', en: 'Habsburg Hispanic Monarchy · Global Peak' },
    rulersLabel: { es: 'Carlos I (V) · Felipe II · Felipe III · Felipe IV', en: 'Charles I (V) · Philip II · Philip III · Philip IV' },
    headline: {
      es: 'Primera monarquía transoceánica (España, Portugal 1580–1640, Flandes, Italia, América y Filipinas); Madrid capital (1561) y construcción de El Escorial.',
      en: 'First transoceanic monarchy (Spain, Portugal 1580–1640, Flanders, Italy, Americas & Philippines); Madrid becomes capital (1561) alongside El Escorial.',
    },
    summary: {
      es: 'Bajo Carlos I y Felipe II, la Monarquía Hispánica articula territorios en Europa (Países Bajos, Milán, Nápoles, Sicilia, Unión Ibérica con Portugal 1580–1640), los Virreinatos americanos (Nueva España y Perú) y Filipinas. En 1561 Madrid se convierte en corte permanente y Juan de Herrera eleva el Monasterio de El Escorial, hito del clasicismo severo.',
      en: 'Under Charles I and Philip II, the Hispanic Monarchy spans Europe (Flanders, Milan, Naples, Sicily, Iberian Union 1580–1640), the Americas, and the Philippines. Madrid becomes permanent capital (1561) and Juan de Herrera defines austere classicism at El Escorial.',
    },
    documentaryCaption: {
      es: '1516–1648 · Monarquía global de los Austrias: Unión Ibérica (1580), Flandes, Italia, América y el clasicismo herreriano de El Escorial.',
      en: '1516–1648 · Global Habsburg Monarchy: Iberian Union (1580), Flanders, Italy, the Americas, and El Escorial.',
    },
    areaSqKm: '3,45 M km² (Europa + Ultramar)',
    areaSqKmNumeric: 3.45,
    camera: { lat: 41.5, lng: 1.5, zoom: 4.1, pitch: 38, bearing: -4 },
    romanPolygons: [POLY_IBERIAN_UNION_1580, POLY_SPAIN_BALEARICS, POLY_SPAIN_CANARIES],
    easternRomanPolygons: [POLY_ARAGON_MEDITERRANEAN, POLY_HABSBURG_ITALY_FLANDERS, POLY_HABSBURG_ITALY],
    campaigns: [
      { id: 'es-c-camino-espanol', name: { es: 'Camino Español: Milán hacia Flandes', en: 'Spanish Road: Milan to Flanders' }, yearTag: '1567–1634', kind: 'roman', coords: [[9.19, 45.46], [6.6, 46.8], [5.8, 49.6], [4.35, 50.85]] },
      { id: 'es-c-union-iberica', name: { es: 'Unión Ibérica bajo Felipe II (Cortes de Tomar)', en: 'Iberian Union under Philip II' }, yearTag: '1580', kind: 'roman', coords: [[-3.7, 40.41], [-9.14, 38.72]] },
      { id: 'es-c-lepanto', name: { es: 'Liga Santa y Batalla de Lepanto contra el Imperio Otomano', en: 'Holy League & Battle of Lepanto' }, yearTag: '1571', kind: 'roman', coords: [[14.27, 40.85], [15.55, 38.19], [21.3, 38.3]] },
    ],
    provinces: [
      { name: 'MONARQUÍA HISPÁNICA', lat: 40.2, lng: -4.2 },
      { name: 'PORTUGAL (1580–1640)', lat: 39.2, lng: -8.3 },
      { name: 'FLANDES', lat: 50.8, lng: 4.4 },
      { name: 'MILÁN · NÁPOLES', lat: 41.5, lng: 13.8 },
    ],
    contemporaries: [
      {
        id: 'es-pow-ottoman-1571',
        name: { es: 'Imperio Otomano', en: 'Ottoman Empire' },
        latinLabel: 'IMPERIO OTOMANO',
        region: { es: 'Mediterráneo Oriental y Argel', en: 'Eastern Mediterranean & Algiers' },
        capital: { es: 'Estambul (Constantinopla)', en: 'Estambul (Constantinopla)' },
        summary: { es: 'Solimán el Magnífico · Selim II', en: 'Suleiman the Magnificent · Selim II' },
        relationToRome: { es: 'Gran rival mediterráneo por el control de Túnez, Argel y las rutas navales hasta Lepanto (1571).', en: 'Principal Mediterranean rival for Tunis, Algiers, and naval dominance culminating at Lepanto (1571).' },
        contemporaryArchitecture: { es: 'Mezquitas imperiales de Mimar Sinan (Süleymaniye, Selimiye) de grandes cúpulas escalonadas.', en: 'Mimar Sinan’s imperial mosques (Süleymaniye, Selimiye).' },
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
        capital: { es: 'Londres', en: 'Londres' },
        summary: { es: 'Isabel I Tudor (1558–1603)', en: 'Elizabeth I Tudor (1558–1603)' },
        relationToRome: { es: 'Conflicto atlántico y en los Países Bajos; episodio de la Gran Armada (1588).', en: 'Atlantic and Low Countries rivalry, including the 1588 Armada.' },
        contemporaryArchitecture: { es: 'Arquitectura isabelina (Hardwick Hall) y transición hacia el palladianismo de Inigo Jones.', en: 'Elizabethan prodigy houses transitioning toward Inigo Jones’s Palladianism.' },
        color: '#5C5470',
        borderColor: '#B5ABD0',
        labelLat: 53.0,
        labelLng: -1.8,
        polygons: [POLY_BRITAIN_NEIGHBOR],
      },
    ],
  },
  {
    id: 'es-borbones-ilustracion',
    year: 1759,
    yearLabel: { es: '1700 – 1814 d.C.', en: '1700 – 1814 AD' },
    romanNumeral: 'VIII · XVIII',
    phaseTitle: { es: 'Reformismo Borbónico, Utrecht e Ilustración', en: 'Bourbon Reformism, Utrecht & Enlightenment' },
    rulersLabel: { es: 'Felipe V · Carlos III · Cortes de Cádiz (1812)', en: 'Philip V · Charles III · Cortes of Cádiz (1812)' },
    headline: {
      es: 'Tras la Guerra de Sucesión y Utrecht (1713) España cede Italia y Flandes, centraliza el Estado (Nueva Planta) e impulsa el urbanismo ilustrado.',
      en: 'After Utrecht (1713) Spain cedes Italy and Flanders, centralizes administration (Nueva Planta), and advances Enlightenment urbanism.',
    },
    summary: {
      es: 'El Tratado de Utrecht (1713) redefine a España como potencia peninsular y americana, perdiendo Gibraltar, Menorca (recuperada en 1782) y los territorios europeos. Los Decretos de Nueva Planta unifican leyes e instituciones. Carlos III transforma Madrid y las ciudades con arquitectura neoclásica (Museo del Prado, Puerta de Alcalá) hasta la crisis napoleónica y la Constitución de Cádiz (1812).',
      en: 'The Treaty of Utrecht (1713) reshapes Spain as a peninsular and American monarchy. The Nueva Planta decrees centralize institutions while Charles III champions Neoclassical urbanism (Prado Museum) ahead of the 1808 War of Independence and the 1812 Cádiz Constitution.',
    },
    documentaryCaption: {
      es: '1700–1814 · Utrecht (1713) reconfigura el mapa europeo; Carlos III impulsa la arquitectura neoclásica y Cádiz proclama la Constitución de 1812.',
      en: '1700–1814 · Utrecht (1713) redraws Europe; Charles III champions Neoclassicism and Cádiz proclaims the 1812 Constitution.',
    },
    areaSqKm: '0,51 M km² (Península) + Virreinatos',
    areaSqKmNumeric: 1.45,
    camera: { lat: 40.2, lng: -3.5, zoom: 5.0, pitch: 34, bearing: -4 },
    romanPolygons: [POLY_SPAIN_1512, POLY_SPAIN_BALEARICS, POLY_SPAIN_CANARIES],
    campaigns: [
      { id: 'es-c-sucesion', name: { es: 'Guerra de Sucesión y Tratado de Utrecht', en: 'War of Spanish Succession & Utrecht' }, yearTag: '1701–1714', kind: 'migration', coords: [[-0.37, 39.47], [-1.09, 38.86], [2.17, 41.38]] },
      { id: 'es-c-independencia', name: { es: 'Guerra de Independencia y Cortes de Cádiz', en: 'Peninsular War & Cortes of Cádiz' }, yearTag: '1808–1812', kind: 'roman', coords: [[-3.7, 40.41], [-3.78, 38.09], [-6.29, 36.53]] },
    ],
    provinces: [
      { name: 'MONARQUÍA BORBÓNICA', lat: 40.3, lng: -4.2 },
      { name: 'LEVANTE Y BALEARES', lat: 39.5, lng: 0.4 },
    ],
    contemporaries: [
      {
        id: 'es-pow-france-1789',
        name: { es: 'Francia (Ilustración y Revolución / Napoleón)', en: 'France (Enlightenment, Revolution & Napoleon)' },
        latinLabel: 'FRANCIA',
        region: { es: 'Europa Occidental', en: 'Western Europe' },
        capital: { es: 'París / Versalles', en: 'París / Versalles' },
        summary: { es: 'Luis XV · Luis XVI · Napoleón I', en: 'Louis XV · Louis XVI · Napoleon I' },
        relationToRome: { es: 'Pactos de Familia durante el siglo XVIII seguidos por la invasión napoleónica de 1808.', en: 'Bourbon Family Compacts followed by the 1808 Napoleonic invasion.' },
        contemporaryArchitecture: { es: 'Neoclasicismo académico (Panteón de París, Soufflot) y visión utópica de Boullée y Ledoux.', en: 'Academic Neoclassicism (Panthéon) and visionary designs by Boullée and Ledoux.' },
        color: '#465B7A',
        borderColor: '#98B8E6',
        labelLat: 46.8,
        labelLng: 2.2,
        polygons: [POLY_FRANCE_NEIGHBOR],
      },
      {
        id: 'es-pow-britain-1759',
        name: { es: 'Gran Bretaña', en: 'Great Britain' },
        latinLabel: 'BRITANNIA',
        region: { es: 'Islas Británicas y rutas oceánicas', en: 'British Isles & Maritime Routes' },
        capital: { es: 'Londres', en: 'Londres' },
        summary: { es: 'Jorge II · Jorge III', en: 'George II · George III' },
        relationToRome: { es: 'Rivalidad naval en el Atlántico y Gibraltar; luego alianza frente a Napoleón (1808–1814).', en: 'Naval rivalry in the Atlantic and Gibraltar; later allied against Napoleon (1808–1814).' },
        contemporaryArchitecture: { es: 'Arquitectura georgiana, palladianismo inglés e inicios de la ingeniería industrial en hierro.', en: 'Georgian urbanism, English Palladianism, and early cast-iron engineering.' },
        color: '#6B526E',
        borderColor: '#C9A8CE',
        labelLat: 53.0,
        labelLng: -1.8,
        polygons: [POLY_BRITAIN_NEIGHBOR],
      },
    ],
  },
  {
    id: 'es-modernismo-ensanches',
    year: 1910,
    yearLabel: { es: '1833 – 1939 d.C.', en: '1833 – 1939 AD' },
    romanNumeral: 'IX · XIX–XX',
    phaseTitle: { es: 'Ensanches Urbanos, Modernismo y Vanguardias', en: 'Urban Ensanches, Modernisme & Avant-Garde' },
    rulersLabel: { es: 'Reforma Provincial (1833) · Restauración · II República', en: 'Provincial Reform (1833) · Restoration · Second Republic' },
    headline: {
      es: 'Plan Cerdà de Barcelona (1859), ferrocarril, explosión del Modernismo (Gaudí, Domènech i Montaner, Estación del Norte de Valencia) y vanguardia racionalista (GATEPAC, Torroja).',
      en: 'Cerdà’s Barcelona Eixample (1859), Modernisme (Gaudí, Valencia’s North Station & Central Market), and rationalist engineering (GATEPAC, Torroja).',
    },
    summary: {
      es: 'Tras la emancipación americana (1810–1826) y el 98, España moderniza sus ciudades: la división provincial de 1833 fija el mapa interior, los Ensanches de Barcelona, Madrid y Valencia derriban las murallas medievales, Antoni Gaudí revoluciona la geometría estructural y en 1929–1936 surgen el Pabellón de Barcelona y las láminas de hormigón de Eduardo Torroja.',
      en: 'Following colonial independence and the 1833 provincial map, Spanish cities tear down medieval walls for rational Ensanches; Antoni Gaudí transforms structural geometry, Valencia raises its iconic Modernist markets and stations, and 1929–1936 brings Mies’s Pavilion and Torroja’s concrete shells.',
    },
    documentaryCaption: {
      es: '1833–1939 · Los Ensanches abren las ciudades: florecen Gaudí en Barcelona, el Modernismo en Valencia y la ingeniería de Eduardo Torroja.',
      en: '1833–1939 · Urban Ensanches transform Spain: Gaudí’s Barcelona, Valencian Modernisme, and Eduardo Torroja’s shells.',
    },
    areaSqKm: '0,506 M km²',
    areaSqKmNumeric: 0.506,
    camera: { lat: 40.3, lng: -2.8, zoom: 5.2, pitch: 34, bearing: -4 },
    romanPolygons: [POLY_SPAIN_1512, POLY_SPAIN_BALEARICS, POLY_SPAIN_CANARIES],
    campaigns: [
      { id: 'es-c-ferrocarril', name: { es: 'Red ferroviaria y eje Madrid – Valencia – Barcelona', en: 'Rail network & Madrid – Valencia – Barcelona modern corridor' }, yearTag: '1848–1917', kind: 'roman', coords: [[-3.7, 40.41], [-0.37, 39.47], [2.17, 41.38]] },
      { id: 'es-c-modernismo', name: { es: 'Eje Modernista y Racionalista (Barcelona, Comillas, Astorga, León, Valencia)', en: 'Modernisme & Avant-Garde Axis (Barcelona, Valencia, León, Comillas)' }, yearTag: '1883–1935', kind: 'roman', coords: [[-4.29, 43.38], [-5.57, 42.6], [-0.37, 39.47], [2.17, 41.38]] },
    ],
    provinces: [
      { name: 'ENSANCHE · MADRID', lat: 40.4, lng: -3.7 },
      { name: 'MODERNISMO · BARCELONA', lat: 41.4, lng: 2.1 },
      { name: 'VALENCIA MODERNISTA', lat: 39.47, lng: -0.37 },
    ],
    contemporaries: [
      {
        id: 'es-pow-france-1900',
        name: { es: 'III República Francesa (Art Nouveau y Hormigón)', en: 'French Third Republic (Art Nouveau & Concrete)' },
        latinLabel: 'FRANCIA · 1900',
        region: { es: 'Francia', en: 'France' },
        capital: { es: 'París', en: 'París' },
        summary: { es: 'III República Francesa', en: 'French Third Republic' },
        relationToRome: { es: 'Intenso diálogo artístico y técnico con Cataluña y España (Exposiciones Universales de 1889 y 1900).', en: 'Intense artistic and technical dialogue with Catalonia and Spain (1889 & 1900 World’s Fairs).' },
        contemporaryArchitecture: { es: 'Torre Eiffel, Art Nouveau de Guimard y los primeros edificios en hormigón armado de Perret y Hennebique.', en: 'Eiffel Tower, Guimard’s Art Nouveau, and early reinforced concrete by Perret and Hennebique.' },
        color: '#465B7A',
        borderColor: '#98B8E6',
        labelLat: 46.8,
        labelLng: 2.2,
        polygons: [POLY_FRANCE_NEIGHBOR],
      },
      {
        id: 'es-pow-morocco-1912',
        name: { es: 'Marruecos (Modernización y Protectorado)', en: 'Morocco (Early 20th c.)' },
        latinLabel: 'MARRUECOS',
        region: { es: 'Magreb Occidental', en: 'Western Maghreb' },
        capital: { es: 'Rabat / Fez', en: 'Rabat / Fez' },
        summary: { es: 'Moulay Youssef · Plan urbano de Rabat (1914)', en: 'Moulay Youssef · Rabat Urban Plan (1914)' },
        relationToRome: { es: 'Estrecha vecindad mediterránea y atlántica en el Estrecho, Tánger y Tetuán.', en: 'Close Mediterranean and Atlantic proximity across the Strait, Tangier, and Tetouan.' },
        contemporaryArchitecture: { es: 'Ville Nouvelle de Rabat (Henri Prost), síntesis de modernidad y oficios tradicionales marroquíes.', en: 'Rabat’s Ville Nouvelle (Henri Prost), blending urban planning with Moroccan craft.' },
        color: '#1C6B53',
        borderColor: '#7ADBB8',
        labelLat: 33.4,
        labelLng: -5.6,
        polygons: [POLY_MAGHREB_NEIGHBOR],
      },
    ],
  },
  {
    id: 'es-contemporanea',
    year: 2026,
    yearLabel: { es: '1978 – 2026', en: '1978 – 2026' },
    romanNumeral: 'X · HOY',
    phaseTitle: { es: 'España de las Autonomías y Arquitectura Contemporánea', en: 'Autonomous Communities & Contemporary Architecture' },
    rulersLabel: { es: 'Constitución de 1978 · Unión Europea (1986) · 17 CC.AA.', en: '1978 Constitution · European Union (1986) · 17 Regions' },
    headline: {
      es: 'Estado descentralizado de 17 Comunidades Autónomas, integración europea (1986) y arquitectura contemporánea de proyección mundial en Bilbao, Valencia, Madrid y Barcelona.',
      en: 'Decentralized state of 17 Autonomous Communities, EU integration (1986), and globally renowned contemporary architecture across Bilbao, Valencia, Madrid, and Barcelona.',
    },
    summary: {
      es: 'La Constitución de 1978 configura el Estado de las Autonomías (17 Comunidades y Ceuta y Melilla) y el ingreso en la CEE/UE (1986) impulsa una transformación urbana sin precedentes: el Jardín del Turia y la Ciudad de las Artes y las Ciencias en Valencia, el Guggenheim de Bilbao, la red AVE, la finalización de las torres centrales de la Sagrada Família y la arquitectura contemporánea española.',
      en: 'The 1978 Constitution establishes 17 Autonomous Communities and 1986 EU integration fuels urban transformation: Valencia’s Turia Garden and City of Arts and Sciences, Bilbao’s Guggenheim, high-speed rail, and the crowning towers of the Sagrada Família.',
    },
    documentaryCaption: {
      es: '1978–2026 · España contemporánea: 17 Comunidades Autónomas, integración europea e hitos como el Guggenheim Bilbao, la Ciudad de las Artes de Valencia y la Sagrada Família.',
      en: '1978–2026 · Contemporary Spain: 17 Autonomous Communities, EU integration, and global icons from Bilbao to Valencia and Barcelona.',
    },
    areaSqKm: '0,506 M km²',
    areaSqKmNumeric: 0.506,
    camera: { lat: 40.0, lng: -3.2, zoom: 5.1, pitch: 32, bearing: -3 },
    romanPolygons: [POLY_SPAIN_1512, POLY_SPAIN_BALEARICS, POLY_SPAIN_CANARIES],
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
        capital: { es: 'París / Bruselas', en: 'París / Bruselas' },
        summary: { es: 'Integración Europea (desde 1986)', en: 'European Integration (since 1986)' },
        relationToRome: { es: 'Espacio común europeo, corredores ferroviarios y cooperación cultural y patrimonial.', en: 'Shared European space, rail corridors, and heritage cooperation.' },
        contemporaryArchitecture: { es: 'Arquitectura contemporánea sostenible, rehabilitación patrimonial e infraestructuras culturales.', en: 'Sustainable contemporary architecture, heritage reuse, and cultural infrastructure.' },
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
        summary: { es: 'Mohammed VI', en: 'Mohammed VI' },
        relationToRome: { es: 'Cooperación mediterránea, energética y cultural en el Estrecho de Gibraltar.', en: 'Mediterranean, energy, and cultural cooperation across the Strait of Gibraltar.' },
        contemporaryArchitecture: { es: 'Gran Teatro de Rabat (Zaha Hadid), Torre Mohammed VI, LGV Tánger–Casablanca y restauración de medinas.', en: 'Grand Theatre of Rabat (Zaha Hadid), Mohammed VI Tower, and medina conservation.' },
        color: '#1C6B53',
        borderColor: '#7ADBB8',
        labelLat: 33.4,
        labelLng: -5.6,
        polygons: [POLY_MAGHREB_NEIGHBOR],
      },
    ],
  },
];

// ═══════════════════ CHRONOLOGICAL SPANISH HISTORICAL CITIES (LINKED TO HARQ) ═══════════════════

export const SPAIN_HISTORICAL_CITIES: HistoricalCityMarker[] = [
  {
    id: 'esc-tarraco',
    latinName: 'TARRACO',
    modernName: { es: 'Tarragona', en: 'Tarragona' },
    province: 'TARRACONENSIS',
    lat: 41.1189,
    lng: 1.2445,
    foundedYear: -218,
    romanSince: -218,
    rank: { es: 'Capital provincial romana', en: 'Roman provincial capital' },
    summary: {
      es: 'Base militar de los Escipiones (218 a.C.) y capital de la Hispania Citerior Tarraconensis con anfiteatro, circo y acueducto.',
      en: 'Military base of the Scipios (218 BC) and capital of Hispania Tarraconensis with amphitheatre, circus, and aqueduct.',
    },
  },
  {
    id: 'esc-valencia',
    latinName: 'VALENTIA · BALANSIYA',
    modernName: { es: 'Valencia', en: 'Valencia' },
    province: 'REINO DE VALENCIA',
    lat: 39.4699,
    lng: -0.3763,
    foundedYear: -138,
    romanSince: -138,
    rank: { es: 'Colonia romana, capital mediterránea y moderna', en: 'Roman colony, Mediterranean & modern capital' },
    summary: {
      es: 'Fundada en 138 a.C. junto al Turia; capital del Siglo de Oro valenciano (Lonja de la Seda, Torres de Serranos, Catedral), joya modernista (Mercado Central, Estación del Norte) y Ciudad de las Artes y las Ciencias.',
      en: 'Founded in 138 BC on the Turia; Gothic Silk Exchange and Serranos Towers, Modernist Central Market and North Station, and City of Arts and Sciences.',
    },
    harqWorkId: 'lonja-seda-valencia',
  },
  {
    id: 'esc-corduba',
    latinName: 'CORDVBA · QURTUBA',
    modernName: { es: 'Córdoba', en: 'Córdoba' },
    province: 'BAETICA / AL-ÁNDALUS',
    lat: 37.8789,
    lng: -4.7794,
    foundedYear: -169,
    romanSince: -169,
    rank: { es: 'Capital de la Bética y del Califato', en: 'Capital of Baetica & the Caliphate' },
    summary: {
      es: 'Puente romano, capital califal omeya y sede de la Mezquita-Catedral de Córdoba.',
      en: 'Roman bridge, Umayyad caliphal capital, and home of the Great Mosque-Cathedral.',
    },
    harqWorkId: 'mezquita-cordoba',
  },
  {
    id: 'esc-merida',
    latinName: 'EMERITA AVGVSTA',
    modernName: { es: 'Mérida', en: 'Mérida' },
    province: 'LVSITANIA',
    lat: 38.9158,
    lng: -6.3387,
    foundedYear: -25,
    romanSince: -25,
    rank: { es: 'Capital de Lusitania', en: 'Capital of Lusitania' },
    summary: {
      es: 'Fundada por Augusto en 25 a.C. para veteranos eméritos: teatro, anfiteatro, Acueducto de los Milagros y Museo de Rafael Moneo.',
      en: 'Founded by Augustus in 25 BC: Roman theatre, amphitheatre, aqueduct, and Rafael Moneo’s museum.',
    },
    harqWorkId: 'teatro-merida',
  },
  {
    id: 'esc-segovia',
    latinName: 'SEGOBIA',
    modernName: { es: 'Segovia', en: 'Segovia' },
    province: 'CASTILLA',
    lat: 40.9481,
    lng: -4.1178,
    foundedYear: 50,
    romanSince: 50,
    rank: { es: 'Hito de ingeniería romana y corte castellana', en: 'Roman engineering & Castilian royal seat' },
    summary: {
      es: 'Célebre por su Acueducto de 167 arcos de granito a hueso, su Alcázar y su Catedral gótica.',
      en: 'Renowned for its dry-stone granite Aqueduct, Alcázar, and late Gothic Cathedral.',
    },
    harqWorkId: 'acueducto-segovia',
  },
  {
    id: 'esc-toledo',
    latinName: 'TOLETVM',
    modernName: { es: 'Toledo', en: 'Toledo' },
    province: 'CASTILLA LA NUEVA',
    lat: 39.8568,
    lng: -4.0245,
    foundedYear: 554,
    romanSince: 554,
    rank: { es: 'Capital visigoda y ciudad imperial', en: 'Visigothic capital & imperial city' },
    summary: {
      es: 'Corte visigoda, encrucijada medieval de tres culturas, Escuela de Traductores y Catedral Primada.',
      en: 'Visigothic capital, medieval crossroads of three cultures, and Primate Gothic Cathedral.',
    },
  },
  {
    id: 'esc-oviedo',
    latinName: 'OVETVM',
    modernName: { es: 'Oviedo', en: 'Oviedo' },
    province: 'ASTURIAS',
    lat: 43.3619,
    lng: -5.8494,
    foundedYear: 761,
    romanSince: 761,
    rank: { es: 'Capital del Reino de Asturias', en: 'Capital of the Kingdom of Asturias' },
    summary: {
      es: 'Cuna del arte prerrománico asturiano: Santa María del Naranco y San Miguel de Lillo.',
      en: 'Cradle of Asturian Pre-Romanesque architecture: Santa María del Naranco and San Miguel de Lillo.',
    },
  },
  {
    id: 'esc-santiago',
    latinName: 'COMPOSTELA',
    modernName: { es: 'Santiago de Compostela', en: 'Santiago de Compostela' },
    province: 'GALICIA',
    lat: 42.8805,
    lng: -8.5456,
    foundedYear: 820,
    romanSince: 820,
    rank: { es: 'Meta del Camino de Santiago', en: 'Destination of the Camino de Santiago' },
    summary: {
      es: 'Gran catedral de peregrinación románica y fachada barroca del Obradoiro.',
      en: 'Great Romanesque pilgrimage cathedral crowned by the Baroque Obradoiro façade.',
    },
    harqWorkId: 'catedral-santiago',
  },
  {
    id: 'esc-leon',
    latinName: 'LEGIO VII · LEÓN',
    modernName: { es: 'León', en: 'León' },
    province: 'REINO DE LEÓN',
    lat: 42.5987,
    lng: -5.5671,
    foundedYear: 910,
    romanSince: 910,
    rank: { es: 'Capital del Reino de León', en: 'Capital of the Kingdom of León' },
    summary: {
      es: 'San Isidoro, catedral gótica de las vidrieras (Pulchra Leonina) y la Casa Botines de Antoni Gaudí.',
      en: 'San Isidoro, the stained-glass Gothic cathedral, and Antoni Gaudí’s Casa Botines.',
    },
    harqWorkId: 'casa-botines-gaudi',
  },
  {
    id: 'esc-sevilla',
    latinName: 'HISPALIS · ISHBILIYA',
    modernName: { es: 'Sevilla', en: 'Seville' },
    province: 'ANDALUCÍA',
    lat: 37.3891,
    lng: -5.9845,
    foundedYear: 1147,
    romanSince: 1248,
    rank: { es: 'Capital almohade y puerto de Indias', en: 'Almohad capital & Port of the Indies' },
    summary: {
      es: 'La Giralda, la mayor catedral gótica europea, el Real Alcázar mudéjar y el Archivo de Indias.',
      en: 'The Giralda, Europe’s largest Gothic cathedral, Mudéjar Alcázar, and Archive of the Indies.',
    },
  },
  {
    id: 'esc-granada',
    latinName: 'GHARNATA · GRANADA',
    modernName: { es: 'Granada', en: 'Granada' },
    province: 'ANDALUCÍA',
    lat: 37.1761,
    lng: -3.5881,
    foundedYear: 1238,
    romanSince: 1492,
    rank: { es: 'Capital nazarí y cumbre palatina', en: 'Nasrid capital & palatine summit' },
    summary: {
      es: 'La Alhambra y el Generalife conviven con el Palacio renacentista de Carlos V de Pedro Machuca.',
      en: 'The Alhambra and Generalife alongside Pedro Machuca’s Renaissance Palace of Charles V.',
    },
    harqWorkId: 'alhambra',
  },
  {
    id: 'esc-barcelona',
    latinName: 'BARCINO · BARCELONA',
    modernName: { es: 'Barcelona', en: 'Barcelona' },
    province: 'CATALUÑA',
    lat: 41.4036,
    lng: 2.1744,
    foundedYear: -15,
    romanSince: 1137,
    rank: { es: 'Capital mediterránea, Modernismo y Ensanche', en: 'Mediterranean hub, Modernisme & Eixample' },
    summary: {
      es: 'Del Barrio Gótico y el Plan Cerdà a las obras maestras de Antoni Gaudí y el Pabellón de Mies van der Rohe.',
      en: 'From the Gothic Quarter and Cerdà’s Eixample to Antoni Gaudí’s masterworks and Mies’s Pavilion.',
    },
    harqWorkId: 'sagrada-familia',
  },
  {
    id: 'esc-madrid',
    latinName: 'MADRID · EL ESCORIAL',
    modernName: { es: 'Madrid y El Escorial', en: 'Madrid & El Escorial' },
    province: 'CAPITAL DE ESPAÑA',
    lat: 40.4168,
    lng: -3.7038,
    foundedYear: 1561,
    romanSince: 1561,
    rank: { es: 'Corte imperial y capital del Estado', en: 'Imperial court & national capital' },
    summary: {
      es: 'Elegida capital por Felipe II en 1561: Monasterio de El Escorial, Museo del Prado, Hipódromo de la Zarzuela y Frontón Recoletos.',
      en: 'Named capital by Philip II in 1561: El Escorial, Prado Museum, Zarzuela Hippodrome, and Frontón Recoletos.',
    },
    harqWorkId: 'hipodromo-zarzuela',
  },
  {
    id: 'esc-bilbao',
    latinName: 'BILBAO',
    modernName: { es: 'Bilbao', en: 'Bilbao' },
    province: 'PAÍS VASCO',
    lat: 43.2687,
    lng: -2.934,
    foundedYear: 1300,
    romanSince: 1833,
    rank: { es: 'Regeneración urbana contemporánea', en: 'Contemporary urban regeneration' },
    summary: {
      es: 'Símbolo de la transformación postindustrial con el Museo Guggenheim de Frank Gehry (1997).',
      en: 'Icon of post-industrial regeneration anchored by Frank Gehry’s Guggenheim Museum (1997).',
    },
    harqWorkId: 'guggenheim-bilbao',
  },
];

export function buildSpainRoutesGeoJSON(year: number): FeatureCollection<LineString> {
  const routes: { id: string; kind: 'via' | 'limes' | 'silk'; minYear: number; coords: [number, number][] }[] = [
    {
      id: 'es-route-via-augusta',
      kind: 'via',
      minYear: -218,
      coords: [[2.82, 42.43], [2.17, 41.38], [1.25, 41.12], [-0.37, 39.47], [-1.09, 38.86], [-4.78, 37.88], [-6.29, 36.53]],
    },
    {
      id: 'es-route-via-plata',
      kind: 'via',
      minYear: -25,
      coords: [[-5.99, 37.39], [-6.34, 38.92], [-5.66, 40.97], [-5.57, 42.6], [-6.05, 42.45]],
    },
    {
      id: 'es-route-camino-santiago',
      kind: 'silk',
      minYear: 850,
      coords: [[-1.32, 43.0], [-1.64, 42.82], [-3.7, 42.34], [-5.57, 42.6], [-8.54, 42.88]],
    },
    {
      id: 'es-route-mediterraneo',
      kind: 'limes',
      minYear: 1238,
      coords: [[-0.37, 39.47], [2.65, 39.57], [9.12, 39.22], [13.36, 38.12], [14.27, 40.85]],
    },
    {
      id: 'es-route-carrera-indias',
      kind: 'silk',
      minYear: 1492,
      coords: [[-5.99, 37.39], [-6.29, 36.53], [-15.43, 28.12], [-22.5, 24.5]],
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

export const SPAIN_HISTORICAL_WORLD: HistoricalWorldMeta = {
  id: 'espana',
  code: 'MVNDVS III',
  epigraphTitle: 'HISPANIA · ESPAÑA',
  title: {
    es: 'España · Evolución Histórica',
    en: 'Spain · Historical Evolution',
    fr: 'Espagne · Évolution Historique',
    pt: 'Espanha · Evolução Histórica',
    de: 'Spanien · Historische Entwicklung',
    ar: 'إسبانيا · التطور التاريخي',
    zh: '西班牙 · 历史疆域演变',
  },
  subtitle: {
    es: 'De Hispania Romana a la España Contemporánea · 218 a.C.–2026',
    en: 'From Roman Hispania to Contemporary Spain · 218 BC–2026',
  },
  spanLabel: '218 a.C.–2026',
  accent: '#A83226',
  accentHover: '#C24234',
  accentSoft: 'rgba(168,50,38,0.32)',
  accentBorder: '#F4A698',
  accentText: '#F4A698',
  primaryLegend: { es: 'Territorio Peninsular / Corona', en: 'Peninsular / Crown Core' },
  secondaryLegend: { es: 'Proyección Mediterránea y Europea', en: 'Mediterranean & European Reach' },
  peakAreaScale: 3.5,
  defaultExploreIndex: 4, // Gran Reconquista & Corona de Aragón
  epochs: SPAIN_HISTORICAL_EPOCHS,
  majorCityIds: [
    'esc-tarraco', 'esc-valencia', 'esc-corduba', 'esc-merida', 'esc-segovia',
    'esc-toledo', 'esc-santiago', 'esc-sevilla', 'esc-granada', 'esc-barcelona', 'esc-madrid', 'esc-bilbao',
  ],
};

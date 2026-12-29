import type { ArchiveWork, BilingualText } from '@/types/harq';
import type { VoltaModelModule } from './voltaRuntime';

export const VOLTA_BCN_WORK_IDS = [
  'casa-batllo',
  'casa-mila',
  'casa-vicens',
  'palacio-guell',
  'park-guell',
  'sagrada-familia',
  'palau-musica',
  'finca-guell',
  'casa-calvet',
  'torre-bellesguard',
] as const;

export type VoltaBcnWorkId = (typeof VOLTA_BCN_WORK_IDS)[number];

export function isVoltaBcnWorkId(id: string): id is VoltaBcnWorkId {
  return (VOLTA_BCN_WORK_IDS as readonly string[]).includes(id);
}

export type VoltaBcnCameraPreset = 'orbit' | 'facade' | 'aerial' | 'detail' | 'plan2d' | 'section';

export interface VoltaBcnTimelineMilestone {
  year: string;
  title: BilingualText;
  detail: BilingualText;
  preset?: VoltaBcnCameraPreset;
}

export interface VoltaBcnStudyNote {
  heading: BilingualText;
  body: BilingualText;
}

export interface VoltaBcnMonumentSpec {
  workId: VoltaBcnWorkId;
  voltaId: string;
  loader: () => Promise<VoltaModelModule>;
  /** Zero out the Barcelona city-block site joint offset/rotation before framing. */
  resetSiteJoint: boolean;
  /** Additional yaw rotation (radians) so the iconic front facade faces +Z cleanly. */
  studioYaw: number;
  /** Architectural ground datum in the model's local Y (subterranean hill skirts below this tuck inside the plinth). */
  groundY: number;
  /** Normalized [nx, ny, nz] point inside Box3 (-0.5..0.5 in X/Z, 0..1 in Y) framed by the 'detail' camera preset. */
  detailFocus: [number, number, number];
  /** Distance multiplier for the 'detail' camera preset relative to monument extent. */
  detailDistanceFactor: number;
  /** Suggested default solar hour (Barcelona latitude) to best model the primary facade relief. */
  defaultSunHour: number;
  constructionNotes: VoltaBcnStudyNote[];
  timeline: VoltaBcnTimelineMilestone[];
  fallbackWork: ArchiveWork;
}

export const VOLTA_BCN_ATTRIBUTION = {
  codeEs:
    'Modelos 3D monumentales extraídos del repositorio abierto Volta (jcllobet/volta, Licencia MIT).',
  codeEn:
    'Monument 3D models extracted from the open-source repository Volta (jcllobet/volta, MIT License).',
  lidarEs:
    'Alturas, perfiles de cubierta y volumetría calibrados a partir del LiDAR Territorial 2021–2023 del Institut Cartogràfic i Geològic de Catalunya (ICGC, CC BY 4.0).',
  lidarEn:
    'Heights, roof silhouettes, and massing calibrated from LiDAR Territorial 2021–2023 by the Institut Cartogràfic i Geològic de Catalunya (ICGC, CC BY 4.0).',
};

function makeFallback(
  id: VoltaBcnWorkId,
  titleEs: string,
  titleEn: string,
  architect: string,
  years: string,
  yearSort: number,
  locationEs: string,
  locationEn: string,
  typologyEs: string,
  typologyEn: string,
  dimensionsEs: string,
  dimensionsEn: string,
  materialsEs: string,
  materialsEn: string,
  summaryEs: string,
  summaryEn: string,
): ArchiveWork {
  return {
    id,
    numberCode: 'BCN',
    title: { es: titleEs, en: titleEn },
    architect: { es: architect, en: architect },
    volume: 'VOL2',
    eraId: 'industrial-vanguardias',
    category: 'residential',
    syllabusTopic: { es: 'Modernismo catalán · Barcelona', en: 'Catalan Modernisme · Barcelona' },
    dateLabel: { es: years, en: years },
    yearSort,
    location: { es: locationEs, en: locationEn },
    city: { es: 'Barcelona', en: 'Barcelona' },
    country: { es: 'España', en: 'Spain' },
    countryCode: 'ES',
    lat: 41.39,
    lng: 2.165,
    coordinates: '41°23′N 2°10′E',
    typology: { es: typologyEs, en: typologyEn },
    dimensions: { es: dimensionsEs, en: dimensionsEn },
    materials: { es: materialsEs, en: materialsEn },
    image: '',
    hasInteractive3D: true,
    hasFull3DStudio: true,
    summary: { es: summaryEs, en: summaryEn },
    highlights: [],
    sources: ['Volta (jcllobet/volta, MIT)', 'ICGC LiDAR Territorial 2021–2023 (CC BY 4.0)'],
  };
}

export const VOLTA_BCN_REGISTRY: Record<VoltaBcnWorkId, VoltaBcnMonumentSpec> = {
  'casa-batllo': {
    workId: 'casa-batllo',
    voltaId: 'casa_batllo',
    loader: () => import('./models/casa_batllo.js'),
    resetSiteJoint: true,
    studioYaw: 0,
    groundY: 0,
    detailFocus: [0, 0.72, 0.48],
    detailDistanceFactor: 0.56,
    defaultSunHour: 11.2,
    constructionNotes: [
      {
        heading: { es: 'Fachada ósea y trencadís policromo', en: 'Skeletal stone tribune & polychrome trencadís' },
        body: {
          es: 'Sobre la estructura preexistente de 1877, Gaudí antepone una tribuna tallada en arenisca de Montjuïc de perfiles osteomorfos, balcones de fundición en máscara y un revestimiento de vidrio y discos cerámicos que dispersan la luz rasante del Passeig de Gràcia.',
          en: 'Over an 1877 tenement frame, Gaudí grafts a bone-carved Montjuïc sandstone tribune, cast-iron mask balconies, and a skin of blown-glass discs and broken ceramic shards catching raking light along Passeig de Gràcia.',
        },
      },
      {
        heading: { es: 'Lomo del dragón y desván catenario', en: 'Dragon-back roof & catenary attic' },
        body: {
          es: 'El remate superior combina tejas cerámicas escamadas iridiscentes con una torre bulbosa coronada por la cruz de cuatro brazos, cubriendo el desván interior de 60 arcos catenarios de ladrillo encalado.',
          en: 'The crowning spine pairs iridescent ceramic scale tiles with a bulbous turret topped by a four-armed cross, sheltering the 60-arch whitewashed catenary brick attic below.',
        },
      },
    ],
    timeline: [
      {
        year: '1877',
        title: { es: 'Edificio original de Emilio Sala Cortés', en: 'Original 1877 townhouse by Emilio Sala Cortés' },
        detail: {
          es: 'Bloque convencional entre medianeras que Gaudí decide conservar estructuralmente en lugar de demoler.',
          en: 'Conventional Eixample block whose core walls Gaudí retained rather than demolishing.',
        },
        preset: 'orbit',
      },
      {
        year: '1904–1906',
        title: { es: 'Reforma integral de Antoni Gaudí', en: 'Complete transformation by Antoni Gaudí' },
        detail: {
          es: 'Añade el quinto nivel, el desván parabólico, el patio de luces en gradación azul y la fachada orgánica de piedra y cerámica.',
          en: 'Adds the attic, light-well gradient, bone-like noble tribune, and dragon-scaled roofscape.',
        },
        preset: 'facade',
      },
      {
        year: '2005',
        title: { es: 'Patrimonio Mundial UNESCO', en: 'UNESCO World Heritage inscription' },
        detail: {
          es: 'Incorporada a la ampliación del conjunto «Obras de Antoni Gaudí» como cumbre del naturalismo modernista.',
          en: 'Added to the Works of Antoni Gaudí UNESCO site as the pinnacle of naturalist Modernisme.',
        },
        preset: 'detail',
      },
    ],
    fallbackWork: makeFallback(
      'casa-batllo',
      'Casa Batlló',
      'Casa Batlló',
      'Antoni Gaudí i Cornet',
      '1904 – 1906',
      1904,
      'Passeig de Gràcia 43, Barcelona',
      'Passeig de Gràcia 43, Barcelona',
      'Reforma residencial modernista',
      'Moderniste residential remodel',
      '14,5 m fachada · 33 m altura',
      '14.5 m frontage · 33 m height',
      'Arenisca de Montjuïc, trencadís, vidrio y fundición',
      'Montjuïc sandstone, trencadís, glass & cast iron',
      'Reforma radical de fachada, patios y cubierta escamada en el Passeig de Gràcia.',
      'Radical sculptural remodeling on Passeig de Gràcia crowned by a dragon-scaled roof.',
    ),
  },

  'casa-mila': {
    workId: 'casa-mila',
    voltaId: 'casa_mila',
    loader: () => import('./models/casa_mila.js'),
    resetSiteJoint: false,
    studioYaw: 0.28,
    groundY: 0,
    detailFocus: [0.05, 0.78, 0.25],
    detailDistanceFactor: 0.52,
    defaultSunHour: 10.6,
    constructionNotes: [
      {
        heading: { es: 'Fachada autoportante en piedra del Garraf', en: 'Self-supporting Garraf limestone curtain' },
        body: {
          es: 'Los 6.000 bloques labrados de piedra caliza no cargan los forjados: la estructura interior es un esqueleto mixto de pilares metálicos y pétreos que permite plantas libres y dos grandes patios de luces curvos.',
          en: 'Its 6,000 sculpted limestone blocks carry no floor loads: an interior frame of stone and iron columns frees the residential plans around two sweeping curved courtyards.',
        },
      },
      {
        heading: { es: 'Desván de arcos catenarios y terraza de guerreros', en: 'Catenary attic & sculptural warrior roofscape' },
        body: {
          es: '270 arcos catenarios de ladrillo sostienen la cubierta escalonada, poblada por cajas de escalera en trencadís blanco y 30 chimeneas-escultura con yelmos helicoidales.',
          en: '270 brick catenary arches support the stepped roof terrace populated by white trencadís stairwells and 30 helmeted ventilation chimneys.',
        },
      },
    ],
    timeline: [
      {
        year: '1906',
        title: { es: 'Encargo en el chaflán del Eixample', en: 'Commission on the Eixample chamfer' },
        detail: {
          es: 'Pere Milà y Roser Segimon encargan una casa de alquiler en la esquina de Passeig de Gràcia con Provença.',
          en: 'Pere Milà and Roser Segimon commission an apartment house wrapping the Passeig de Gràcia corner.',
        },
        preset: 'facade',
      },
      {
        year: '1910–1912',
        title: { es: 'Forja orgánica y terraza escultórica', en: 'Seaweed wrought iron & roofscape' },
        detail: {
          es: 'Josep Maria Jujol colabora en las barandillas de hierro reciclado y en el acabado escultórico de la azotea.',
          en: 'Josep Maria Jujol crafts the scrap-iron seaweed balconies and sculptural terrace crowns.',
        },
        preset: 'aerial',
      },
      {
        year: '1984',
        title: { es: 'Patrimonio Mundial UNESCO', en: 'UNESCO World Heritage Site' },
        detail: {
          es: 'Reconocida por su innovación tipológica en planta libre, aparcamiento subterráneo y fachada ondulante continua.',
          en: 'Recognized for its pioneering free-plan frame, underground garage, and continuous undulating stone skin.',
        },
        preset: 'detail',
      },
    ],
    fallbackWork: makeFallback(
      'casa-mila',
      'Casa Milà (La Pedrera)',
      'Casa Milà (La Pedrera)',
      'Antoni Gaudí i Cornet',
      '1906 – 1912',
      1906,
      'Passeig de Gràcia 92, Barcelona',
      'Passeig de Gràcia 92, Barcelona',
      'Bloque residencial de esquina en el Eixample',
      'Eixample corner apartment block',
      '84 m fachada continua · ~39 m altura',
      '84 m continuous frontage · ~39 m height',
      'Caliza del Garraf, hierro forjado, ladrillo y trencadís',
      'Garraf limestone, wrought iron, brick & trencadís',
      'Obra cumbre civil de Gaudí con fachada ondulante, dos patios interiores y azotea escultórica.',
      'Gaudí’s culminating civic work with undulating stone skin, twin courts, and sculptural roofscape.',
    ),
  },

  'casa-vicens': {
    workId: 'casa-vicens',
    voltaId: 'casa_vicens',
    loader: () => import('./models/casa_vicens.js'),
    resetSiteJoint: false,
    studioYaw: -0.5393,
    groundY: 0,
    detailFocus: [0.15, 0.52, 0.35],
    detailDistanceFactor: 0.58,
    defaultSunHour: 11.5,
    constructionNotes: [
      {
        heading: { es: 'Síntesis mudéjar-orientalista y cerámica botánica', en: 'Mudéjar-Orientalist masonry & marigold tiles' },
        body: {
          es: 'Primera gran obra de Gaudí (1883–1888): alterna mampostería vista sin desbastar con hiladas de ladrillo rojo y bandas de azulejos vidriados pintados con claveles del moro hallados en el propio solar.',
          en: 'Gaudí’s first major house alternates rough rubble stone with exposed red brick and glazed ceramic tile bands depicting the marigolds that grew on the site.',
        },
      },
      {
        heading: { es: 'Torretas angulares y reja de palmito', en: 'Corner turrets & fan-palm ironwork' },
        body: {
          es: 'El volumen prismático se rompe mediante galerías acristaladas de persianas orientables, torrecillas de cubierta cerámica y el célebre cerramiento en hierro colado con hojas de palmito.',
          en: 'The cubic volume breaks into louvered glazed galleries, ceramic-capped corner turrets, and the celebrated cast-iron fan-palm perimeter grille.',
        },
      },
    ],
    timeline: [
      {
        year: '1883–1885',
        title: { es: 'Casa de veraneo en Gràcia', en: 'Summer house in Gràcia' },
        detail: {
          es: 'Construida para el corredor de bolsa Manuel Vicens i Montaner como vivienda ajardinada en la antigua villa de Gràcia.',
          en: 'Built for stockbroker Manuel Vicens i Montaner as a garden residence in Gràcia.',
        },
        preset: 'orbit',
      },
      {
        year: '1925',
        title: { es: 'Ampliación de Joan Baptista Serra de Martínez', en: 'Extension by Joan Baptista Serra de Martínez' },
        detail: {
          es: 'Amplía la vivienda respetando el lenguaje cerámico y volumétrico de Gaudí al dividirse el jardín original.',
          en: 'Extends the townhouse faithfully in Gaudí’s ceramic and masonry idiom as the garden shrinks.',
        },
        preset: 'facade',
      },
      {
        year: '2005',
        title: { es: 'Patrimonio Mundial UNESCO', en: 'UNESCO World Heritage Site' },
        detail: {
          es: 'Inscrita como obra fundacional del Modernismo catalán.',
          en: 'Inscribed as the founding manifesto of Catalan Modernisme.',
        },
        preset: 'detail',
      },
    ],
    fallbackWork: makeFallback(
      'casa-vicens',
      'Casa Vicens',
      'Casa Vicens',
      'Antoni Gaudí i Cornet',
      '1883 – 1888',
      1883,
      'Carrer de les Carolines 20, Barcelona',
      'Carrer de les Carolines 20, Barcelona',
      'Casa unifamiliar de veraneo',
      'Urban summer house',
      '25 × 28 m solar · 17 m altura',
      '25 × 28 m plot · 17 m height',
      'Mampostería, ladrillo, azulejo cerámico y hierro forjado',
      'Rubble stone, brick, glazed ceramic tiles & wrought iron',
      'Primera gran obra residencial de Antoni Gaudí en Gràcia.',
      'Antoni Gaudí’s first major residential commission in Gràcia.',
    ),
  },

  'palacio-guell': {
    workId: 'palacio-guell',
    voltaId: 'palau_guell',
    loader: () => import('./models/palau_guell.js'),
    resetSiteJoint: true,
    studioYaw: 0,
    groundY: 0,
    detailFocus: [0, 0.78, -0.05],
    detailDistanceFactor: 0.62,
    defaultSunHour: 11.4,
    constructionNotes: [
      {
        heading: { es: 'Portales catenarios y cúpula parabólica', en: 'Catenary portals & star-pierced parabolic dome' },
        body: {
          es: 'En un solar compacto de 18 × 22 m junto a La Rambla, dos grandes arcos parabólicos de caliza del Garraf enmarcan celosías de hierro forjado y conducen al salón central de triple altura bajo aguja cónica.',
          en: 'On a tight 18 × 22 m Raval plot, twin Garraf limestone parabolic arches frame forged-iron grilles and lead to a triple-height central salon crowned by a conical spire.',
        },
      },
      {
        heading: { es: 'Veinte chimeneas de trencadís en cubierta', en: 'Twenty polychrome trencadís roof chimneys' },
        body: {
          es: 'La azotea convierte los conductos de ventilación en un bosque de veinte chimeneas cónicas y piramidales revestidas de cerámica troceada, laboratorio directo del futuro paisaje de cubiertas de Gaudí.',
          en: 'The roof terrace transforms flues into twenty conical and pyramidal trencadís sculptures, inaugurating Gaudí’s iconic architectural roofscapes.',
        },
      },
    ],
    timeline: [
      {
        year: '1886–1888',
        title: { es: 'Residencia urbana de Eusebi Güell', en: 'Townhouse palace for Eusebi Güell' },
        detail: {
          es: 'Inaugurado durante la Exposición Universal de Barcelona de 1888; el sótano alberga caballerizas con rampa helicoidal.',
          en: 'Opened for the 1888 Barcelona Universal Exposition, with helical carriage ramps descending to brick-vaulted stables.',
        },
        preset: 'facade',
      },
      {
        year: '1890',
        title: { es: 'Culminación de cubierta y linterna', en: 'Completion of roofscape & central spire' },
        detail: {
          es: 'Se completa la aguja central de 15 m sobre la cúpula parabólica junto con las veinte chimeneas cerámicas.',
          en: 'The 15 m central lantern spire and twenty polychrome chimneys crown the palace.',
        },
        preset: 'aerial',
      },
      {
        year: '1984',
        title: { es: 'Patrimonio Mundial UNESCO', en: 'UNESCO World Heritage Site' },
        detail: {
          es: 'Primera obra palatina de Gaudí inscrita por la UNESCO junto con Park Güell y Casa Milà.',
          en: 'Among the very first Gaudí landmarks inscribed by UNESCO alongside Park Güell and Casa Milà.',
        },
        preset: 'detail',
      },
    ],
    fallbackWork: makeFallback(
      'palacio-guell',
      'Palacio Güell',
      'Palau Güell',
      'Antoni Gaudí i Cornet',
      '1886 – 1890',
      1886,
      'Carrer Nou de la Rambla 3–5, Barcelona',
      'Carrer Nou de la Rambla 3–5, Barcelona',
      'Palacio urbano entre medianeras',
      'Urban townhouse palace',
      '23,8 × 21,6 m · 34 m hasta la aguja',
      '23.8 × 21.6 m · 34 m to spire tip',
      'Caliza del Garraf, mármol, hierro forjado y trencadís',
      'Garraf limestone, marble, wrought iron & trencadís',
      'Palacio urbano de Eusebi Güell con portales catenarios, salón cupulado y veinte chimeneas cerámicas.',
      'Eusebi Güell’s Raval palace with twin catenary gates, parabolic dome, and twenty ceramic chimneys.',
    ),
  },

  'park-guell': {
    workId: 'park-guell',
    voltaId: 'park_guell',
    loader: () => import('./models/park_guell.js'),
    resetSiteJoint: false,
    studioYaw: -0.7,
    groundY: 0,
    detailFocus: [0.02, 0.34, 0.22],
    detailDistanceFactor: 0.44,
    defaultSunHour: 10.8,
    constructionNotes: [
      {
        heading: { es: 'Pabellones de acceso, escalinata y Sala Hipóstila', en: 'Gatehouses, Dragon Stairway & Hypostyle Hall' },
        body: {
          es: 'El eje monumental asciende desde los dos pabellones de portería en piedra rústica y cubierta de trencadís hasta la escalinata del dragón y la Sala Hipóstila de 86 columnas dóricas huecas que drenan la lluvia hacia una cisterna subterránea.',
          en: 'The monumental axis rises from twin rustic stone and trencadís gatehouses up the Dragon Stairway to the 86-column Hypostyle Hall, whose hollow Doric shafts channel rainwater into a subterranean cistern.',
        },
      },
      {
        heading: { es: 'Plaza-teatro, banco ondulado y viaducto inclinado', en: 'Plaza terrace, undulating bench & inclined viaduct' },
        body: {
          es: 'Sobre la sala columnada se extiende la gran plaza bordeada por el banco cerámico continuo realizado con Josep Maria Jujol, mientras en la ladera posterior el viaducto de columnas inclinadas resuelve los empujes del terreno sin muros pesados.',
          en: 'Above the colonnade stretches the terraced plaza ringed by the undulating trencadís bench crafted with Jujol, backed on the hillside by the canted-column stone viaduct.',
        },
      },
    ],
    timeline: [
      {
        year: '1900–1903',
        title: { es: 'Pabellones de entrada y muros perimetrales', en: 'Entrance pavilions & perimeter walls' },
        detail: {
          es: 'Se levantan la Casa del Guarda, el pabellón de administración y la cerca ondulada de mampostería rematada en trencadís.',
          en: 'Construction of the porter’s lodge, administration pavilion, and trencadís-topped stone perimeter wall.',
        },
        preset: 'facade',
      },
      {
        year: '1907–1914',
        title: { es: 'Sala Hipóstila, banco cerámico y viaductos', en: 'Hypostyle Room, mosaic bench & viaducts' },
        detail: {
          es: 'Culmina la gran plaza mirador con el banco ergonómico policromo y los caminos porticados en piedra local.',
          en: 'Completion of the grand terrace, ergonomic polychrome bench, and rustic hillside viaducts.',
        },
        preset: 'aerial',
      },
      {
        year: '1926 / 1984',
        title: { es: 'Parque público y Patrimonio Mundial UNESCO', en: 'Public park & UNESCO World Heritage' },
        detail: {
          es: 'Al frustrarse la urbanización de 60 parcelas, el Ayuntamiento lo abre como parque municipal en 1926; UNESCO lo declara Patrimonio Mundial en 1984.',
          en: 'After the 60-plot garden-city plan stalled, Barcelona opened it as a public park in 1926; UNESCO listed it in 1984.',
        },
        preset: 'detail',
      },
    ],
    fallbackWork: makeFallback(
      'park-guell',
      'Park Güell',
      'Park Güell',
      'Antoni Gaudí i Cornet (con Josep Maria Jujol)',
      '1900 – 1914',
      1900,
      'Carrer d’Olot, Monte Carmelo, Barcelona',
      'Carrer d’Olot, Carmel Hill, Barcelona',
      'Parque monumental y ciudad-jardín orgánica',
      'Monumental park & organic garden city',
      'Eje monumental ~225 m · desnivel 37 m',
      '~225 m monumental axis · 37 m rise',
      'Piedra calcárea local, bóveda catalana y trencadís',
      'Local limestone, Catalan brick vaults & trencadís',
      'Conjunto paisajístico con pabellones de acceso, escalinata del dragón, Sala Hipóstila y viaducto.',
      'Hillside ensemble with entrance pavilions, Dragon Stairway, Hypostyle Hall, undulating bench, and viaduct.',
    ),
  },

  'sagrada-familia': {
    workId: 'sagrada-familia',
    voltaId: 'sagrada_familia',
    loader: () => import('./models/sagrada_familia.js'),
    resetSiteJoint: true,
    studioYaw: Math.PI,
    groundY: 0,
    detailFocus: [0, 0.54, 0.12],
    detailDistanceFactor: 0.48,
    defaultSunHour: 10.4,
    constructionNotes: [
      {
        heading: { es: 'Geometría reglada y bosque estructural', en: 'Ruled-surface geometry & structural stone forest' },
        body: {
          es: 'El modelo reproduce la Basílica con sus 11 sectores de alta resolución derivados del escaneo LiDAR del ICGC: fachadas del Nacimiento y la Pasión, ábside, nave, las cuatro torres de los Evangelistas, la Torre de María y la Torre de Jesucristo de 172,5 m.',
          en: 'The model unpacks 11 high-detail ICGC LiDAR sectors: Nativity and Passion facades, apse, nave, the four Evangelist towers, Tower of the Virgin Mary, and the 172.5 m Tower of Jesus Christ.',
        },
      },
      {
        heading: { es: 'Escala urbana contenida bajo Montjuïc', en: 'Urban height calibrated below Montjuïc' },
        body: {
          es: 'Gaudí fijó la altura final de la cruz central en 172,5 m —justo por debajo de los 177 m de la montaña de Montjuïc— afirmando que la obra humana no debía superar la obra de la naturaleza.',
          en: 'Gaudí fixed the summit of the central cross at 172.5 m—just below Montjuïc’s 177 m crest—holding that human architecture should never surpass nature.',
        },
      },
    ],
    timeline: [
      {
        year: '1882–1883',
        title: { es: 'Inicio de Villar y relevo de Gaudí', en: 'Begun by Villar; Gaudí takes over' },
        detail: {
          es: 'Con apenas 31 años, Gaudí asume la dirección de obra y transforma la iglesia neogótica en un templo catenario y orgánico.',
          en: 'At age 31, Gaudí assumes leadership and transforms the Neo-Gothic church into an organic catenary basilica.',
        },
        preset: 'facade',
      },
      {
        year: '1894–1930',
        title: { es: 'Fachada del Nacimiento y campanarios', en: 'Nativity Facade & bell towers' },
        detail: {
          es: 'Única fachada levantada en gran parte en vida de Gaudí, declarada Patrimonio Mundial de la UNESCO en 2005.',
          en: 'The primary facade erected during Gaudí’s lifetime, inscribed by UNESCO in 2005.',
        },
        preset: 'detail',
      },
      {
        year: '2021–2026',
        title: { es: 'Torres centrales y Torre de Jesucristo (172,5 m)', en: 'Central towers & 172.5 m Tower of Jesus' },
        detail: {
          es: 'Culminación de las torres de la Virgen María, los cuatro Evangelistas y el cimborrio central con su cruz terminal.',
          en: 'Completion of the Tower of Mary, the four Evangelists, and the 172.5 m central lantern crowned with its cross.',
        },
        preset: 'aerial',
      },
    ],
    fallbackWork: makeFallback(
      'sagrada-familia',
      'Basílica de la Sagrada Família',
      'Basílica de la Sagrada Família',
      'Antoni Gaudí i Cornet',
      '1882 – en construcción',
      1882,
      'Carrer de Mallorca 401, Barcelona',
      'Carrer de Mallorca 401, Barcelona',
      'Templo expiatorio y basílica menor',
      'Expiatory basilica',
      '117 × 116 m · 172,5 m altura máxima',
      '117 × 116 m · 172.5 m max height',
      'Piedra de Montjuïc, granito, hormigón postensado, trencadís y vidrio',
      'Montjuïc stone, granite, post-tensioned stone, trencadís & stained glass',
      'Obra maestra inacabada de Antoni Gaudí, con 18 torres parabólicas e interiores de columnas arborescentes.',
      'Antoni Gaudí’s towering unfinished masterpiece crowned by 18 parabolic spires and an arboreal column forest.',
    ),
  },

  'palau-musica': {
    workId: 'palau-musica',
    voltaId: 'palau_musica',
    loader: () => import('./models/palau_musica.js'),
    resetSiteJoint: true,
    studioYaw: 0,
    groundY: 0,
    detailFocus: [0.36, 0.36, 0.38],
    detailDistanceFactor: 0.48,
    defaultSunHour: 11.0,
    constructionNotes: [
      {
        heading: { es: 'Caja de cristal estructural y cerámica total', en: 'Structural glass box & total ceramic ornament' },
        body: {
          es: 'Lluís Domènech i Montaner emplea un esqueleto metálico pionero que libera los muros laterales para abrir enormes vidrieras, revistiendo la fachada de ladrillo rojo, columnas de mosaico floral y el friso de Lluís Bru.',
          en: 'Lluís Domènech i Montaner deploys a pioneering steel skeleton freeing the perimeter for vast stained glass, dressed in red brick, floral mosaic columns, and Lluís Bru’s tiled frieze.',
        },
      },
      {
        heading: { es: 'Grupo escultórico de esquina y ampliación moderna', en: 'Corner sculpture & modern glass extension' },
        body: {
          es: 'En la proa del chaflán destaca «La cançó popular catalana» de Miquel Blay (1909), articulando hoy con la fachada acristalada y torre cilíndrica de ladrillo añadidas por Òscar Tusquets (1989–2004).',
          en: 'Miquel Blay’s 1909 corner sculpture “La cançó popular catalana” anchors the street prow, conversing with Òscar Tusquets’s 1989–2004 glass curtain and brick tower addition.',
        },
      },
    ],
    timeline: [
      {
        year: '1905–1908',
        title: { es: 'Construcción para el Orfeó Català', en: 'Built for the Orfeó Català choir' },
        detail: {
          es: 'Financiado por suscripción popular en el barrio de Sant Pere; primer gran auditorio modernista iluminado con luz natural cenital.',
          en: 'Funded by public subscription in Sant Pere; a landmark Moderniste concert hall bathed in natural skylight.',
        },
        preset: 'orbit',
      },
      {
        year: '1909',
        title: { es: 'Escultura angular de Miquel Blay', en: 'Corner sculpture by Miquel Blay' },
        detail: {
          es: 'Se inaugura el conjunto pétreo «La cançó popular catalana» en la esquina de Sant Pere Més Alt y Amadeu Vives.',
          en: 'Unveiling of Blay’s monumental limestone corner allegory uniting folk song and architecture.',
        },
        preset: 'detail',
      },
      {
        year: '1997',
        title: { es: 'Patrimonio Mundial UNESCO', en: 'UNESCO World Heritage Site' },
        detail: {
          es: 'Declarado Patrimonio Mundial junto al Hospital de Sant Pau como obras cumbres de Domènech i Montaner.',
          en: 'Inscribed alongside Hospital de Sant Pau as Domènech i Montaner’s twin architectural masterpieces.',
        },
        preset: 'aerial',
      },
    ],
    fallbackWork: makeFallback(
      'palau-musica',
      'Palau de la Música Catalana',
      'Palau de la Música Catalana',
      'Lluís Domènech i Montaner',
      '1905 – 1908',
      1905,
      'Carrer del Palau de la Música 4–6, Barcelona',
      'Carrer del Palau de la Música 4–6, Barcelona',
      'Auditorio sinfónico y sede coral',
      'Symphonic concert hall & choral headquarters',
      '48 × 60 m conjunto · 32 m altura',
      '48 × 60 m ensemble · 32 m height',
      'Estructura metálica, ladrillo visto, mosaico cerámico, piedra tallada y vitral',
      'Steel frame, exposed brick, ceramic mosaic, carved stone & stained glass',
      'Auditorio modernista cumbre de Domènech i Montaner, Patrimonio Mundial UNESCO desde 1997.',
      'Domènech i Montaner’s supreme Moderniste concert hall, UNESCO World Heritage since 1997.',
    ),
  },

  'finca-guell': {
    workId: 'finca-guell',
    voltaId: 'pavellons_guell',
    loader: () => import('./models/pavellons_guell.js'),
    resetSiteJoint: false,
    studioYaw: Math.PI + 0.11,
    groundY: -1.0,
    detailFocus: [0.06, 0.36, 0.25],
    detailDistanceFactor: 0.42,
    defaultSunHour: 11.2,
    constructionNotes: [
      {
        heading: { es: 'Puerta del Dragón en hierro forjado', en: 'Wrought-iron Dragon Gate (Ladon)' },
        body: {
          es: 'El acceso principal de 5 m representa al dragón Ladón del mito de las Hespérides en chapa recortada, muelles y hierro forjado, flanqueado por un pilar coronado por un naranjo de antimonio.',
          en: 'The 5 m entrance gate depicts the mythical dragon Ladon guarding the Garden of the Hesperides in riveted plate and forged iron, flanked by a brick pier topped with an antimony orange tree.',
        },
      },
      {
        heading: { es: 'Caballerizas parabólicas y picadero cupulado', en: 'Parabolic stables & domed riding ring' },
        body: {
          es: 'Primer gran encargo de Eusebi Güell a Gaudí: emplea tapial prefabricado, ladrillo visto y cerámica vidriada en las porterías octogonales, bóvedas catenarias en las caballerizas y una linterna hiperboloide sobre el picadero.',
          en: 'Eusebi Güell’s first major commission pairs precast rammed earth, brick, and glazed tiles across octagonal lodges, catenary-arched stables, and a lantern-crowned riding ring.',
        },
      },
    ],
    timeline: [
      {
        year: '1884–1887',
        title: { es: 'Pabellones de portería y caballerizas', en: 'Gatehouse pavilions & stables' },
        detail: {
          es: 'Gaudí reforma el acceso de la finca suburbana de la familia Güell en Les Corts / Pedralbes.',
          en: 'Gaudí reshapes the entrance ensemble of the Güell estate in Pedralbes.',
        },
        preset: 'facade',
      },
      {
        year: '1887',
        title: { es: 'Forja del Dragón en el taller Vallet i Piquer', en: 'Dragon Gate forged at Vallet i Piquer' },
        detail: {
          es: 'Una de las piezas fundacionales de la herrería artística del Art Nouveau europeo.',
          en: 'A landmark work of early European Art Nouveau architectural ironwork.',
        },
        preset: 'detail',
      },
      {
        year: '1969',
        title: { es: 'Monumento Histórico-Artístico y Cátedra Gaudí', en: 'National Monument & Cátedra Gaudí' },
        detail: {
          es: 'Sede histórica de la Real Cátedra Gaudí de la Universitat Politècnica de Catalunya.',
          en: 'Historic home of the Royal Gaudí Chair of the Polytechnic University of Catalonia.',
        },
        preset: 'aerial',
      },
    ],
    fallbackWork: makeFallback(
      'finca-guell',
      'Pabellones de la Finca Güell',
      'Güell Pavilions (Dragon Gate)',
      'Antoni Gaudí i Cornet',
      '1884 – 1887',
      1884,
      'Avinguda de Pedralbes 7, Barcelona',
      'Avinguda de Pedralbes 7, Barcelona',
      'Pabellones de portería, caballerizas y verja',
      'Gatehouse, stables & wrought-iron portal',
      '52,7 × 22,7 m conjunto · 12,8 m linterna',
      '52.7 × 22.7 m ensemble · 12.8 m lantern',
      'Ladrillo visto, tapial, trencadís cerámico y hierro forjado',
      'Exposed brick, rammed earth, trencadís & wrought iron',
      'Conjunto de acceso con la célebre Puerta del Dragón, porterías octogonales, caballerizas y picadero.',
      'Estate entrance featuring the wrought-iron Dragon Gate, octagonal lodges, parabolic stables, and riding hall.',
    ),
  },

  'casa-calvet': {
    workId: 'casa-calvet',
    voltaId: 'casa_calvet',
    loader: () => import('./models/casa_calvet.js'),
    resetSiteJoint: true,
    studioYaw: 0,
    groundY: 0,
    detailFocus: [0, 0.72, 0.48],
    detailDistanceFactor: 0.56,
    defaultSunHour: 11.4,
    constructionNotes: [
      {
        heading: { es: 'Barroco catalán y sillería almohadillada', en: 'Catalan Baroque inflection & rock-faced sandstone' },
        body: {
          es: 'Construida entre medianeras en el Eixample para el industrial textil Pere Màrtir Calvet, conjuga la simetría clásica con piedra arenisca de Montjuïc almohadillada, tribuna central escultórica y doble hastial curvo coronado por cruces de forja.',
          en: 'Built between Eixample party walls for textile manufacturer Pere Màrtir Calvet, it marries Baroque symmetry with rock-faced Montjuïc sandstone, a sculpted bay window, and twin curved gables.',
        },
      },
      {
        heading: { es: 'Iconografía textil y detalle orgánico', en: 'Textile iconography & organic detail' },
        body: {
          es: 'Las columnas de planta baja imitan bobinas de hilo apiladas, los balcones sinuosos anticipan la libertad plástica de Casa Batlló y las ménsulas incorporan setas talladas en piedra.',
          en: 'Ground-floor columns resemble stacked thread bobbins, sinuous iron balconies foreshadow Casa Batlló, and carved stone corbels weave botanical and mushroom motifs into the facade.',
        },
      },
    ],
    timeline: [
      {
        year: '1898–1900',
        title: { es: 'Primera vivienda de pisos de Gaudí en el Eixample', en: 'Gaudí’s first Eixample apartment building' },
        detail: {
          es: 'Alberga oficinas textiles en planta baja, vivienda familiar en el principal y pisos de alquiler en las plantas superiores.',
          en: 'Combines textile offices on the ground floor, the family residence on the piano nobile, and rental apartments above.',
        },
        preset: 'facade',
      },
      {
        year: '1900',
        title: { es: 'Premio al Mejor Edificio de Barcelona', en: 'Barcelona Municipal Architecture Prize' },
        detail: {
          es: 'Única obra de Antoni Gaudí galardonada oficialmente por el Ayuntamiento de Barcelona en vida del arquitecto.',
          en: 'The only work by Gaudí to receive Barcelona’s official annual municipal architecture prize during his lifetime.',
        },
        preset: 'detail',
      },
    ],
    fallbackWork: makeFallback(
      'casa-calvet',
      'Casa Calvet',
      'Casa Calvet',
      'Antoni Gaudí i Cornet',
      '1898 – 1900',
      1898,
      'Carrer de Casp 48, Barcelona',
      'Carrer de Casp 48, Barcelona',
      'Edificio de viviendas y oficinas en el Eixample',
      'Eixample apartment & textile office block',
      '15,9 m fachada · 29,5 m altura',
      '15.9 m frontage · 29.5 m height',
      'Piedra arenisca de Montjuïc, hierro forjado y cerámica',
      'Montjuïc sandstone, wrought iron & ceramics',
      'Edificio residencial de inspiración barroca catalana premiado por el Ayuntamiento en 1900.',
      'Catalan Baroque-inflected Eixample residence awarded Barcelona’s 1900 Best Building Prize.',
    ),
  },

  'torre-bellesguard': {
    workId: 'torre-bellesguard',
    voltaId: 'bellesguard',
    loader: () => import('./models/bellesguard.js'),
    resetSiteJoint: false,
    studioYaw: 0.955,
    groundY: 0,
    detailFocus: [-0.25, 0.72, 0.25],
    detailDistanceFactor: 0.56,
    defaultSunHour: 11.0,
    constructionNotes: [
      {
        heading: { es: 'Castillo neogótico en pizarra de Collserola', en: 'Neo-Gothic manor in local Collserola slate' },
        body: {
          es: 'Levantada sobre los restos del antiguo palacio del rey Martín I el Humano, es la obra más vertical y lineal de Gaudí: un prisma cuadrado de 15 × 15 m revestido de pizarra verdosa y ocre que evoca la arquitectura defensiva medieval catalana.',
          en: 'Built atop the ruins of King Martin the Humane’s summer palace, Bellesguard is Gaudí’s most linear, vertical house: a 15 × 15 m square tower clad in local green-brown Collserola slate.',
        },
      },
      {
        heading: { es: 'Aguja helicoidal y cruz gaudiniana', en: 'Helical ceramic spire & four-armed cross' },
        body: {
          es: 'El ángulo frontal culmina en una esbelta torre truncada rematada por una aguja helicoidal revestida de cerámica roja y amarilla —la senyera catalana— y coronada por la cruz tridimensional de cuatro brazos a 33 m de altura.',
          en: 'The front corner rises into a slender turret capped by a red-and-gold ceramic spiral spire evoking the Catalan flag and crowned at 33 m by Gaudí’s four-armed cross.',
        },
      },
    ],
    timeline: [
      {
        year: '1408–1410',
        title: { es: 'Palacio real de Martín I el Humano', en: 'Royal summer palace of Martin I' },
        detail: {
          es: 'Última residencia del último monarca del Casal de Barcelona, cuyas murallas medievales Gaudí conserva e integra.',
          en: 'Summer residence of the last king of the House of Barcelona, whose stone ramparts Gaudí integrated.',
        },
        preset: 'orbit',
      },
      {
        year: '1900–1909',
        title: { es: 'Casa Figueres (Torre Bellesguard)', en: 'Casa Figueres (Torre Bellesguard)' },
        detail: {
          es: 'Gaudí proyecta la residencia para Maria Sagués combinando austeridad exterior en pizarra con un luminoso desván de arcos tabicados de ladrillo.',
          en: 'Designed for Maria Sagués, contrasting an austere slate fortress exterior with a luminous vaulted brick attic.',
        },
        preset: 'facade',
      },
      {
        year: '1969',
        title: { es: 'Bien de Interés Cultural', en: 'Spanish Cultural Heritage Landmark' },
        detail: {
          es: 'Declarada monumento histórico-artístico por su síntesis entre tradición gótica catalana y experimentación estructural.',
          en: 'Designated national monument for uniting Catalan Gothic heritage with brick structural innovation.',
        },
        preset: 'detail',
      },
    ],
    fallbackWork: makeFallback(
      'torre-bellesguard',
      'Torre Bellesguard (Casa Figueres)',
      'Torre Bellesguard (Casa Figueres)',
      'Antoni Gaudí i Cornet',
      '1900 – 1909',
      1900,
      'Carrer de Bellesguard 16–20, Barcelona',
      'Carrer de Bellesguard 16–20, Barcelona',
      'Residencia-castillo en las faldas de Collserola',
      'Hillside manor-castle in Collserola',
      '15 × 15 m planta · 33,6 m torre con cruz',
      '15 × 15 m square plan · 33.6 m spire',
      'Pizarra local, ladrillo tabicado, hierro forjado y trencadís',
      'Local slate, Catalan brick vaulting, wrought iron & trencadís',
      'Mansión neogótica de Gaudí en pizarra local rematada por aguja cerámica y cruz de cuatro brazos.',
      'Gaudí’s vertical slate Neo-Gothic castle topped by a helical ceramic spire and four-armed cross.',
    ),
  },
};

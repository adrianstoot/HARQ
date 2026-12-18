import type { BilingualText } from '@/types/harq';
import type { Position } from './cities';

export type UrbanAnalysisLayerKind = 'green' | 'residential' | 'industrial' | 'roads' | 'civic';

export interface UrbanAnalysisZone {
  id: string;
  kind: Exclude<UrbanAnalysisLayerKind, 'roads'>;
  name: BilingualText;
  detail: BilingualText;
  areaHa?: number;
  center: Position;
  polygon: Position[];
}

export interface UrbanRoadAxis {
  id: string;
  name: BilingualText;
  category: 'highway' | 'avenue' | 'ring';
  detail: BilingualText;
  points: Position[];
}

export interface CityUrbanAnalysis {
  crsLabel: string;
  epsgHint: string;
  summary: BilingualText;
  metrics: { label: BilingualText; value: string; kind: UrbanAnalysisLayerKind }[];
  zones: UrbanAnalysisZone[];
  roads: UrbanRoadAxis[];
}

const text = (es: string, en: string): BilingualText => ({ es, en });

export const URBAN_LAYER_COLORS: Record<UrbanAnalysisLayerKind, string> = {
  green: '#22c55e',
  residential: '#f59e0b',
  industrial: '#a855f7',
  roads: '#ef4444',
  civic: '#06b6d4',
};

export const CITY_URBAN_ANALYSIS: Record<string, CityUrbanAnalysis> = {
  rabat: {
    crsLabel: 'WGS84 · UTM 29N / Merchich Nord (EPSG:26191)',
    epsgHint: 'EPSG:26191',
    summary: text(
      'Lectura GIS contemporánea de la aglomeración Rabat–Salé: cinturón verde atlántico, gradiente residencial desde la medina hasta Hay Riad y Souissi, polos logísticos del Bouregreg y corredores viarios estructurales.',
      'Contemporary GIS reading of Greater Rabat–Salé: Atlantic green belt, residential gradient from historic medina to Hay Riad & Souissi, Bouregreg logistics corridors, and primary highway rings.',
    ),
    metrics: [
      { label: text('Zonas verdes y bosques urbanos', 'Green belts & urban parks'), value: '~1.060 ha', kind: 'green' },
      { label: text('Tejido residencial consolidado', 'Residential urban fabric'), value: '58 %', kind: 'residential' },
      { label: text('Polos industriales / portuarios', 'Industrial & logistics zones'), value: '3 polos', kind: 'industrial' },
      { label: text('Red viaria estructural', 'Primary road & ring axes'), value: '4 ejes', kind: 'roads' },
    ],
    zones: [
      {
        id: 'rab-green-ceinture',
        kind: 'green',
        name: text('Cinturón Verde de Rabat (Ceinture Verte)', 'Rabat Green Belt (Ceinture Verte)'),
        detail: text('Gran franja forestal de eucaliptos y pinos que frena la conurbación hacia Temara y regula el microclima atlántico.', 'Major coastal woodland buffer separating Rabat from Temara and moderating the Atlantic microclimate.'),
        areaHa: 1063,
        center: [-6.912, 33.948],
        polygon: [[-6.935, 33.956], [-6.890, 33.956], [-6.885, 33.938], [-6.932, 33.938], [-6.935, 33.956]],
      },
      {
        id: 'rab-green-hilton',
        kind: 'green',
        name: text('Bosque Ibn Sina (Forêt Hilton) y Jardin d’Essais', 'Ibn Sina Urban Forest & Jardin d’Essais'),
        detail: text('Pulmón verde interior entre Agdal y Souissi junto al jardín botánico experimental diseñado en 1914.', 'Interior urban forest between Agdal and Souissi paired with the 1914 botanical experimental garden.'),
        areaHa: 72,
        center: [-6.847, 33.989],
        polygon: [[-6.857, 33.998], [-6.837, 33.998], [-6.837, 33.981], [-6.857, 33.981], [-6.857, 33.998]],
      },
      {
        id: 'rab-green-bouregreg',
        kind: 'green',
        name: text('Parque Hassan II y Ribera del Bouregreg', 'Hassan II Park & Bouregreg Waterfront'),
        detail: text('Corredor paisajístico fluvial entre la Torre Hassan, Chellah y las marismas restauradas del estuario.', 'Fluvial landscape corridor uniting Hassan Tower, Chellah, and the restored Bouregreg estuary wetlands.'),
        areaHa: 48,
        center: [-6.814, 34.012],
        polygon: [[-6.826, 34.020], [-6.801, 34.017], [-6.803, 34.004], [-6.825, 34.006], [-6.826, 34.020]],
      },
      {
        id: 'rab-res-agdal',
        kind: 'residential',
        name: text('Tejido Residencial · Agdal, Hassan y Medina', 'Residential Fabric · Agdal, Hassan & Medina'),
        detail: text('Contraste morfológico entre la compacidad tradicional de la Medina y la cuadrícula arbolada de la Ville Nouvelle y Agdal.', 'Morphological contrast between compact traditional medina courtyard blocks and leafy Ville Nouvelle / Agdal boulevards.'),
        areaHa: 640,
        center: [-6.847, 34.012],
        polygon: [[-6.862, 34.028], [-6.830, 34.028], [-6.830, 33.997], [-6.862, 33.997], [-6.862, 34.028]],
      },
      {
        id: 'rab-res-hayriad',
        kind: 'residential',
        name: text('Residencial Planificado · Hay Riad y Souissi', 'Planned Residential · Hay Riad & Souissi'),
        detail: text('Expansión contemporánea de baja y media densidad, grandes avenidas, viviendas unifamiliares y embajadas.', 'Contemporary low-to-medium density avenues, garden villas, embassies, and planned residential blocks.'),
        areaHa: 820,
        center: [-6.858, 33.964],
        polygon: [[-6.882, 33.980], [-6.826, 33.980], [-6.826, 33.948], [-6.882, 33.948], [-6.882, 33.980]],
      },
      {
        id: 'rab-res-sale',
        kind: 'residential',
        name: text('Residencial Margen Derecha · Salé y Tabriquet', 'Right-Bank Residential · Salé & Tabriquet'),
        detail: text('Continuo urbano de Salé conectado a Rabat mediante tranvía metropolitano y puentes sobre el Bouregreg.', 'Dense right-bank urban fabric linked to Rabat by metropolitan tramway and Bouregreg crossings.'),
        areaHa: 540,
        center: [-6.814, 34.044],
        polygon: [[-6.832, 34.058], [-6.794, 34.058], [-6.794, 34.031], [-6.832, 34.031], [-6.832, 34.058]],
      },
      {
        id: 'rab-ind-takaddoum',
        kind: 'industrial',
        name: text('Zona Industrial Takaddoum – Youssoufia', 'Takaddoum – Youssoufia Industrial Zone'),
        detail: text('Tejido productivo, talleres, depósitos logísticos y servicios urbanos en el cuadrante sureste de Rabat.', 'Productive workshops, light industry, warehousing, and municipal services in southeastern Rabat.'),
        areaHa: 165,
        center: [-6.825, 33.986],
        polygon: [[-6.835, 33.994], [-6.812, 33.994], [-6.812, 33.978], [-6.835, 33.978], [-6.835, 33.994]],
      },
      {
        id: 'rab-ind-port',
        kind: 'industrial',
        name: text('Puerto Deportivo, Astilleros y Marina Bouregreg', 'Bouregreg Maritime Basin & Port Logistics'),
        detail: text('Frente marítimo-fluvial en la desembocadura del estuario con diques atlánticos, dársena y servicios náuticos.', 'Estuarine maritime frontage with Atlantic breakwaters, marina basin, and coastal infrastructure.'),
        areaHa: 85,
        center: [-6.832, 34.033],
        polygon: [[-6.842, 34.039], [-6.820, 34.038], [-6.821, 34.027], [-6.841, 34.028], [-6.842, 34.039]],
      },
      {
        id: 'rab-civic-irfane',
        kind: 'civic',
        name: text('Campus Madinat Al Irfane y Eje Cultural Bouregreg', 'Madinat Al Irfane University & Cultural Axis'),
        detail: text('Concentración de universidades, escuelas de ingeniería, centros hospitalarios y el Gran Teatro de Rabat.', 'Cluster of universities, engineering schools, hospitals, and the Royal Theatre of Rabat.'),
        areaHa: 195,
        center: [-6.866, 33.982],
        polygon: [[-6.879, 33.990], [-6.854, 33.990], [-6.854, 33.974], [-6.879, 33.974], [-6.879, 33.990]],
      },
    ],
    roads: [
      {
        id: 'rab-road-rocade',
        name: text('Rocade Rabat – Salé (Circunvalación)', 'Rabat – Salé Ring Road (Rocade)'),
        category: 'ring',
        detail: text('Anillo viario metropolitano que desvía el tráfico pesado de la medina y enlaza el puente atirantado Mohammed VI.', 'Metropolitan ring highway bypassing the historic medina across the Bouregreg valley.'),
        points: [[-6.912, 33.952], [-6.872, 33.952], [-6.824, 33.972], [-6.798, 34.006], [-6.788, 34.045], [-6.814, 34.064]],
      },
      {
        id: 'rab-road-mohammedv',
        name: text('Eje Av. Mohammed V – Av. Hassan II – Puente', 'Av. Mohammed V – Hassan II Monumental Axis'),
        category: 'avenue',
        detail: text('Espina institucional y tranviaria que cose Rabat Ville, la Medina y Salé.', 'Institutional & tramway spine stitching Rabat Ville, Medina, and Salé.'),
        points: [[-6.854, 33.995], [-6.842, 34.012], [-6.835, 34.022], [-6.823, 34.026], [-6.816, 34.038]],
      },
      {
        id: 'rab-road-corniche',
        name: text('Corniche Atlántica (Avenida Costera)', 'Atlantic Corniche Coastal Highway'),
        category: 'highway',
        detail: text('Fachada litoral atlántica desde la Kasbah de los Udayas hacia Yacoub El Mansour y Harhoura.', 'Atlantic coastal corridor running south from Kasbah of the Udayas toward Harhoura.'),
        points: [[-6.837, 34.032], [-6.862, 34.021], [-6.888, 34.001], [-6.914, 33.972], [-6.932, 33.946]],
      },
    ],
  },

  valencia: {
    crsLabel: 'ETRS89 / UTM 30N (EPSG:25830) · WGS84',
    epsgHint: 'EPSG:25830',
    summary: text(
      'Diagnóstico urbanístico GIS de Valencia actual: eje ecológico continuo del Jardín del Turia y la Huerta, gradiente entre Ciutat Vella y el Ensanche, polo portuario-logístico del Mediterráneo y anillos V-30 / Rondas.',
      'Contemporary GIS urban diagnosis of Valencia: continuous Turia Garden & Huerta green infrastructure, Ciutat Vella to Eixample residential fabric, Mediterranean port-logistics cluster, and V-30 / Ring corridors.',
    ),
    metrics: [
      { label: text('Infraestructura verde (Turia + Huerta)', 'Green spine (Turia + Huerta)'), value: '~290 ha+', kind: 'green' },
      { label: text('Trama residencial y ensanches', 'Residential & Eixample grid'), value: '52 %', kind: 'residential' },
      { label: text('Puerto, ZAL y polígonos', 'Port, ZAL & industrial hubs'), value: '3 polos', kind: 'industrial' },
      { label: text('Rondas, V-30 y grandes ejes', 'V-30, rings & major avenues'), value: '5 ejes', kind: 'roads' },
    ],
    zones: [
      {
        id: 'vlc-green-turia',
        kind: 'green',
        name: text('Jardín del Turia y Parque de Cabecera (9 km)', 'Turia Riverbed Garden & Cabecera Park (9 km)'),
        detail: text('Antiguo cauce transformado en el mayor parque lineal urbano de España, desde Bioparc/Cabecera hasta la Ciudad de las Artes.', 'Former riverbed converted into Spain’s premier continuous 9-km urban green spine.'),
        areaHa: 136,
        center: [-0.372, 39.476],
        polygon: [[-0.409, 39.478], [-0.376, 39.482], [-0.360, 39.473], [-0.347, 39.455], [-0.352, 39.453], [-0.365, 39.470], [-0.377, 39.478], [-0.409, 39.474], [-0.409, 39.478]],
      },
      {
        id: 'vlc-green-huerta',
        kind: 'green',
        name: text('Huerta Norte de Valencia (Alboraia – Benimaclet)', 'Historic Northern Huerta (Alboraia – Benimaclet)'),
        detail: text('Paisaje agrario irrigado por las acequias históricas del Tribunal de las Aguas, protegido como cinturón periurbano vivo.', 'Millenary irrigated agricultural landscape fed by historic canals along the northern urban edge.'),
        areaHa: 420,
        center: [-0.352, 39.496],
        polygon: [[-0.378, 39.506], [-0.326, 39.506], [-0.326, 39.488], [-0.378, 39.488], [-0.378, 39.506]],
      },
      {
        id: 'vlc-green-viveros',
        kind: 'green',
        name: text('Jardines del Real (Viveros) y Parque Central', 'Viveros Royal Gardens & Parque Central'),
        detail: text('Nodos botánicos históricos y parque contemporáneo sobre las antiguas playas de vías ferroviarias.', 'Historic botanical gardens paired with the new Parque Central green lung.'),
        areaHa: 41,
        center: [-0.367, 39.480],
        polygon: [[-0.372, 39.484], [-0.362, 39.484], [-0.362, 39.476], [-0.372, 39.476], [-0.372, 39.484]],
      },
      {
        id: 'vlc-res-centro',
        kind: 'residential',
        name: text('Residencial Histórico y Ensanche · Ciutat Vella – Ruzafa', 'Historic Core & Eixample · Ciutat Vella – Ruzafa'),
        detail: text('Superposición del tejido compacto intramuros con las manzanas ortogonales modernistas del Ensanche y Gran Vía.', 'Compact medieval street mesh transitioning into the orthogonal 19th–20th c. Eixample blocks.'),
        areaHa: 460,
        center: [-0.374, 39.468],
        polygon: [[-0.388, 39.479], [-0.360, 39.479], [-0.360, 39.457], [-0.388, 39.457], [-0.388, 39.479]],
      },
      {
        id: 'vlc-res-cabanyal',
        kind: 'residential',
        name: text('Poblados Marítimos · El Cabanyal – Malvarrosa', 'Maritime Quarters · El Cabanyal – Malvarrosa'),
        detail: text('Trama reticular marinera paralela a la costa con viviendas modernistas populares en cerámica y fachada de playa.', 'Grid of vernacular modernist fishermen’s houses aligned parallel to the Mediterranean shoreline.'),
        areaHa: 245,
        center: [-0.329, 39.474],
        polygon: [[-0.338, 39.486], [-0.321, 39.486], [-0.321, 39.462], [-0.338, 39.462], [-0.338, 39.486]],
      },
      {
        id: 'vlc-ind-puerto',
        kind: 'industrial',
        name: text('Puerto de Valencia, ZAL y Terminales Marítimas', 'Port of Valencia, ZAL & Logistics Terminals'),
        detail: text('Primer puerto de contenedores del Mediterráneo occidental con grandes muelles, ZAL y enlaces ferroviarios.', 'Leading Western Mediterranean container port, logistics activity zone (ZAL), and rail freight terminals.'),
        areaHa: 610,
        center: [-0.316, 39.446],
        polygon: [[-0.334, 39.458], [-0.296, 39.458], [-0.298, 39.433], [-0.334, 39.435], [-0.334, 39.458]],
      },
      {
        id: 'vlc-ind-vara',
        kind: 'industrial',
        name: text('Polígono Industrial Vara de Quart', 'Vara de Quart Industrial Park'),
        detail: text('Sector industrial y terciario consolidado en el borde suroeste junto a la V-30 y la salida A-3.', 'Consolidated industrial and tertiary sector on the southwestern edge adjacent to V-30 and A-3.'),
        areaHa: 185,
        center: [-0.409, 39.460],
        polygon: [[-0.422, 39.468], [-0.397, 39.468], [-0.397, 39.452], [-0.422, 39.452], [-0.422, 39.468]],
      },
      {
        id: 'vlc-civic-cac',
        kind: 'civic',
        name: text('Ciudad de las Artes y Campus Universitarios', 'City of Arts & University Campuses'),
        detail: text('Polos culturales, museísticos y científicos de escala metropolitana en Quatre Carreres y Av. de los Naranjos.', 'Metropolitan cultural, scientific, and university hubs anchoring eastern Valencia.'),
        areaHa: 140,
        center: [-0.351, 39.455],
        polygon: [[-0.360, 39.460], [-0.343, 39.460], [-0.343, 39.450], [-0.360, 39.450], [-0.360, 39.460]],
      },
    ],
    roads: [
      {
        id: 'vlc-road-v30',
        name: text('Autovía V-30 (Nuevo Cauce del Turia · Plan Sur)', 'V-30 Highway (New Turia Channel · South Ring)'),
        category: 'highway',
        detail: text('Gran autovía metropolitana que bordea el sur de Valencia acompañando el nuevo cauce hasta el puerto.', 'Major metropolitan highway flanking the diverted Turia riverbed straight into the port.'),
        points: [[-0.432, 39.476], [-0.415, 39.456], [-0.388, 39.442], [-0.352, 39.441], [-0.322, 39.448]],
      },
      {
        id: 'vlc-road-ronda',
        name: text('Ronda Nord y Bulevar Sur (Anillo Urbano)', 'Ronda Nord & Bulevar Sur (Urban Ring)'),
        category: 'ring',
        detail: text('Circunvalación urbana de distribución interdistrital que enlaza los barrios periféricos sin cruzar Ciutat Vella.', 'Urban distribution boulevard looping outer districts around the historic core.'),
        points: [[-0.406, 39.486], [-0.382, 39.496], [-0.352, 39.493], [-0.335, 39.477], [-0.345, 39.452], [-0.382, 39.448], [-0.404, 39.464]],
      },
      {
        id: 'vlc-road-cid-blasco',
        name: text('Eje Transversal A-3 Av. del Cid – Av. Blasco Ibáñez', 'East–West Spine: Av. del Cid – Blasco Ibáñez'),
        category: 'avenue',
        detail: text('Conexión histórica oeste–este desde la entrada de Madrid hasta el frente marítimo de la Malvarrosa.', 'Main west–east avenue from the Madrid highway gateway toward the Malvarrosa beachfront.'),
        points: [[-0.425, 39.469], [-0.392, 39.470], [-0.366, 39.477], [-0.342, 39.473], [-0.325, 39.471]],
      },
    ],
  },

  barcelona: {
    crsLabel: 'ETRS89 / UTM 31N (EPSG:25831) · WGS84',
    epsgHint: 'EPSG:25831',
    summary: text(
      'Análisis GIS y SRC de Barcelona actual: tensión geográfica entre Collserola, el Mediterráneo y Montjuïc; malla isótropa del Plan Cerdà, reconversión tecnológica 22@, puerto-Zona Franca y las rondas B-10/B-20.',
      'Contemporary GIS & SRC analysis of Barcelona: geographic frame between Collserola, Mediterranean, and Montjuïc; Cerdà’s Eixample grid, 22@ innovation district, Port–Zona Franca, and B-10/B-20 ring roads.',
    ),
    metrics: [
      { label: text('Parques, Montjuïc y Collserola', 'Parks, Montjuïc & Collserola'), value: '~1.140 ha', kind: 'green' },
      { label: text('Malla Eixample y barrios', 'Eixample grid & neighborhoods'), value: '56 %', kind: 'residential' },
      { label: text('Zona Franca, Puerto y 22@', 'Zona Franca, Port & 22@'), value: '3 polos', kind: 'industrial' },
      { label: text('Rondas B-10/B-20 y Diagonal', 'B-10/B-20 rings & Diagonal'), value: '5 ejes', kind: 'roads' },
    ],
    zones: [
      {
        id: 'bcn-green-collserola',
        kind: 'green',
        name: text('Parque Natural de la Serra de Collserola', 'Serra de Collserola Natural Park'),
        detail: text('Gran sierra forestal mediterránea que limita el crecimiento noroeste de Barcelona y actúa como reserva ecológica metropolitana.', 'Mediterranean mountain forest crowning Barcelona’s northwestern edge as a metropolitan ecological lung.'),
        areaHa: 825,
        center: [2.118, 41.425],
        polygon: [[2.088, 41.436], [2.156, 41.444], [2.150, 41.422], [2.112, 41.408], [2.086, 41.416], [2.088, 41.436]],
      },
      {
        id: 'bcn-green-montjuic',
        kind: 'green',
        name: text('Parque de Montjuïc y Jardines Históricos', 'Montjuïc Hill & Botanical Gardens'),
        detail: text('Promontorio litoral ajardinado para la Exposición de 1929 y los Juegos Olímpicos de 1992, con museos y jardines botánicos.', 'Coastal landscaped promontory shaped by the 1929 Expo and 1992 Olympics, uniting gardens and museums.'),
        areaHa: 205,
        center: [2.158, 41.364],
        polygon: [[2.143, 41.372], [2.172, 41.371], [2.171, 41.356], [2.144, 41.358], [2.143, 41.372]],
      },
      {
        id: 'bcn-green-ciutadella-guell',
        kind: 'green',
        name: text('Parc de la Ciutadella y Parc Güell', 'Ciutadella Park & Park Güell'),
        detail: text('Los dos parques icónicos del tejido urbano: el parque cívico de la Expo 1888 junto al Born y la ciudad-jardín orgánica de Gaudí.', 'Barcelona’s two iconic intra-urban parks: the 1888 civic Ciutadella and Gaudí’s organic Park Güell.'),
        areaHa: 54,
        center: [2.187, 41.388],
        polygon: [[2.182, 41.392], [2.193, 41.391], [2.192, 41.384], [2.181, 41.385], [2.182, 41.392]],
      },
      {
        id: 'bcn-res-eixample',
        kind: 'residential',
        name: text('Tejido Residencial · Plan Cerdà (Eixample)', 'Residential Fabric · Cerdà Plan (Eixample)'),
        detail: text('Manzanas octogonales de 113,3 × 113,3 m con chaflanes a 45°, uso mixto comercial-residencial y nuevas Superilles verdes.', '113.3 × 113.3 m chamfered octagonal blocks with mixed-use ground floors and pacified green Superblocks.'),
        areaHa: 746,
        center: [2.164, 41.393],
        polygon: [[2.143, 41.385], [2.174, 41.409], [2.189, 41.401], [2.159, 41.377], [2.143, 41.385]],
      },
      {
        id: 'bcn-res-gracia-sarria',
        kind: 'residential',
        name: text('Antiguas Villas · Gràcia, Sant Gervasi y Sarrià', 'Former Towns · Gràcia, Sant Gervasi & Sarrià'),
        detail: text('Núcleos históricos anexionados en 1897 que conservan plazas de escala vecinal y tejidos residenciales de media-baja densidad.', 'Historic annexed towns preserving intimate neighborhood squares and medium-to-low density housing.'),
        areaHa: 680,
        center: [2.138, 41.404],
        polygon: [[2.114, 41.412], [2.164, 41.416], [2.162, 41.396], [2.116, 41.392], [2.114, 41.412]],
      },
      {
        id: 'bcn-ind-zonafranca',
        kind: 'industrial',
        name: text('Puerto de Barcelona y Polígono Zona Franca', 'Port of Barcelona & Zona Franca Industrial Hub'),
        detail: text('Mayor plataforma logística, portuaria y automovilística de Cataluña, conectada al corredor ferroviario mediterráneo y el aeropuerto.', 'Catalonia’s premier maritime port, industrial park, and intermodal logistics hub at the Llobregat delta.'),
        areaHa: 890,
        center: [2.142, 41.337],
        polygon: [[2.118, 41.352], [2.168, 41.351], [2.166, 41.322], [2.116, 41.325], [2.118, 41.352]],
      },
      {
        id: 'bcn-ind-22a',
        kind: 'industrial',
        name: text('Distrito Tecnológico 22@ Poblenou (Post-industrial)', '22@ Poblenou Innovation District (Post-industrial)'),
        detail: text('Reconversión del antiguo «Mánchester catalán» textil en polo de arquitectura contemporánea, centros de datos, diseño y universidades.', 'Regeneration of the historic textile industrial belt into a contemporary tech, media, and design district.'),
        areaHa: 198,
        center: [2.201, 41.404],
        polygon: [[2.188, 41.411], [2.216, 41.413], [2.214, 41.396], [2.189, 41.395], [2.188, 41.411]],
      },
      {
        id: 'bcn-civic-diagonal',
        kind: 'civic',
        name: text('Equipamientos · Campus Diagonal, Glòries y Anella Olímpica', 'Civic Nodes · Diagonal Campus, Glòries & Olympic Ring'),
        detail: text('Polos universitarios, culturales y de movilidad metropolitana (Sants, Glòries, Torre Glòries, Disseny Hub y Sagrada Família).', 'University campuses, design museums, rail interchanges, and civic monumental anchors.'),
        areaHa: 175,
        center: [2.118, 41.386],
        polygon: [[2.104, 41.392], [2.132, 41.391], [2.131, 41.380], [2.104, 41.381], [2.104, 41.392]],
      },
    ],
    roads: [
      {
        id: 'bcn-road-litoral',
        name: text('Ronda Litoral (B-10 · Frente Marítimo)', 'Ronda Litoral (B-10 · Waterfront Ring)'),
        category: 'ring',
        detail: text('Vía rápida semisoterrada que liberó las playas olímpicas y conecta la Zona Franca con el Besòs.', 'Semi-sunken coastal ring road that opened Barcelona to its beaches from Zona Franca to Besòs.'),
        points: [[2.138, 41.345], [2.164, 41.367], [2.183, 41.377], [2.202, 41.390], [2.222, 41.409], [2.228, 41.426]],
      },
      {
        id: 'bcn-road-dalt',
        name: text('Ronda de Dalt (B-20 · Cornisa de Collserola)', 'Ronda de Dalt (B-20 · Collserola Mountain Ring)'),
        category: 'ring',
        detail: text('Circunvalación de montaña al pie de Collserola que estructura los accesos a Pedralbes, Sarrià, Horta y Nou Barris.', 'Mountain-edge ring expressway bordering Collserola and serving Barcelona’s upper districts.'),
        points: [[2.096, 41.375], [2.115, 41.397], [2.138, 41.418], [2.168, 41.438], [2.198, 41.445]],
      },
      {
        id: 'bcn-road-diagonal',
        name: text('Avenida Diagonal (11 km · Eje Cerdà)', 'Avinguda Diagonal (11 km · Cerdà Axis)'),
        category: 'avenue',
        detail: text('Gran diagonal transversal de 50 m de anchura que corta ortogonalmente todo el Eixample desde Esplugues hasta el Fòrum.', '50-meter-wide diagonal boulevard slashing cleanly across the Cerdà grid from west to the sea.'),
        points: [[2.101, 41.382], [2.134, 41.389], [2.160, 41.396], [2.187, 41.403], [2.218, 41.411]],
      },
      {
        id: 'bcn-road-granvia',
        name: text('Gran Via de les Corts Catalanes (C-31)', 'Gran Via de les Corts Catalanes (C-31)'),
        category: 'highway',
        detail: text('Arteria longitudinal de 13 km que vertebra la ciudad desde L’Hospitalet y Plaza Espanya hasta Glòries y Sant Adrià.', '13-km longitudinal backbone from Plaça d’Espanya through Plaça Catalunya and Glòries.'),
        points: [[2.130, 41.362], [2.149, 41.375], [2.166, 41.388], [2.187, 41.403], [2.212, 41.421]],
      },
    ],
  },
};

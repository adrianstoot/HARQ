import type { BilingualText, WorkItem } from '@/types/harq';

export type Position = [longitude: number, latitude: number];

export interface CityPeriod {
  until: number;
  date: BilingualText;
  short: BilingualText;
  title: BilingualText;
  story: BilingualText;
  fact: BilingualText;
  cover: string;
  source: number;
  /** Suggested map camera [lng, lat, zoom] for this urban phase */
  camera?: [number, number, number];
}

export interface CityTrace {
  from: number;
  through?: number;
  type: 'district' | 'wall' | 'axis' | 'site';
  name: string;
  points: Position[];
}

export interface CityDistrict {
  id: string;
  name: string;
  arabicName: string;
  /** Epoch index when this district emerges in the urban evolution */
  from: number;
  eraTag: BilingualText;
  character: BilingualText;
  summary: BilingualText;
  center: Position;
  polygon: Position[];
  /** Optional accent color for this district's urban period */
  color: string;
}

export interface CityStudy {
  id: string;
  name: string;
  localName: string;
  country: string;
  centre: Position;
  defaultZoom: number;
  periods: CityPeriod[];
  traces: CityTrace[];
  districts: CityDistrict[];
  sources: [string, string][];
}

const text = (es: string, en: string) => ({ es, en });

const rabat: CityStudy = {
  id: 'rabat',
  name: 'Rabat',
  localName: 'الرباط',
  country: 'MA',
  centre: [-6.842, 33.998],
  defaultZoom: 12.15,
  sources: [
    ['Chellah · Historia y campañas arqueológicas de 2023', 'https://www.chellah.site/en/visit-chellah/the-story/'],
    ['UNESCO · Rabat, capitale moderne et ville historique (WHC 1401)', 'https://whc.unesco.org/fr/list/1401/'],
    ['Fondation pour la sauvegarde du patrimoine culturel de Rabat', 'https://fspcrabat.ma/en/rabat-world-heritage/'],
    ['Agence pour l’Aménagement de la Vallée du Bouregreg', 'https://www.bouregreg.com/'],
    ['Plan d’Aménagement Urbain de Rabat · Evolución de barrios', 'https://whc.unesco.org/en/list/1401/maps/'],
  ],
  periods: [
    {
      until: 300,
      date: text('S. VII a.C. – III', '7th c. BCE – 3rd c.'),
      short: text('Sala Colonia', 'Sala Colonia'),
      title: text('La ciudad antigua sobre el valle', 'The ancient city above the valley'),
      story: text(
        'En la colina de Chellah, la ciudad mauritana precedió al foro romano de Sala Colonia. Su decumanus pavimentado unía el arco triunfal, las termas, el Capitolio y un puerto fluvial sobre el Bouregreg.',
        'On the Chellah hillside, the Mauretanian town preceded the Roman forum of Sala Colonia, linking its triumphal arch, baths, Capitolium, and river port on the Bouregreg.',
      ),
      fact: text('Las excavaciones de 2023 confirmaron instalaciones portuarias y termas monumentales al este de Chellah.', 'The 2023 excavations confirmed port structures and monumental baths east of Chellah.'),
      cover: 'chellah-sala',
      source: 0,
      camera: [-6.821, 34.008, 14.3],
    },
    {
      until: 1199,
      date: text('1140 – 1199', '1140 – 1199'),
      short: text('Almohades', 'Almohads'),
      title: text('Ribat al-Fath · Ciudad Imperial', 'Ribat al-Fath · Imperial City'),
      story: text(
        'Los almohades trasladan el centro a la desembocadura del Bouregreg: erigen la Kasbah des Oudayas frente a Salé, la gran explanada de la Mezquita y Torre Hassan y una muralla de tapial de 5,2 km con puertas como Bab er-Rouah y Bab el-Had.',
        'The Almohads shift the urban center to the Bouregreg estuary, building the Kasbah of the Oudayas facing Salé, the Hassan Mosque esplanade, and 5.2 km of rammed-earth ramparts.',
      ),
      fact: text('El recinto almohade encerraba cerca de 450 ha: un trazado tan ambicioso que no se colmató hasta el siglo XX.', 'The Almohad ramparts enclosed ~450 ha—so vast that the interior remained largely open until the 20th century.'),
      cover: 'torre-hassan',
      source: 1,
      camera: [-6.831, 34.021, 13.4],
    },
    {
      until: 1500,
      date: text('1285 – s. XV', '1285 – 15th c.'),
      short: text('Meriníes', 'Marinids'),
      title: text('La necrópolis real de Chellah', 'The Marinid royal necropolis'),
      story: text(
        'Mientras la población se agrupa junto a los Oudayas, la dinastía meriní transforma la ladera de la antigua Sala en su panteón real fortificado, con madraza, zawiya, alminar revestido de zellige y jardines de manantial.',
        'While settlement clusters near the Oudayas, the Marinids turn ancient Sala into a walled royal necropolis with madrasa, zellige minaret, and spring-fed gardens.',
      ),
      fact: text('Fundada en 1285 y ampliada con su muralla poligonal y puerta monumental por Abu al-Hasan en 1339.', 'Founded in 1285 and enclosed with its monumental gateway by Abu al-Hasan in 1339.'),
      cover: 'chellah-merini',
      source: 0,
      camera: [-6.824, 34.014, 13.5],
    },
    {
      until: 1900,
      date: text('1609 – s. XIX', '1609 – 19th c.'),
      short: text('Medina Andalusí', 'Andalusian Medina'),
      title: text('Medina, Mellah y Dar el-Makhzen', 'Medina, Mellah & Dar el-Makhzen'),
      story: text(
        'La llegada de los moriscos andalusíes en 1609 impulsa la Muralla Andalusí y la Medina actual (Souika, Rue des Consuls y el barrio de El Mellah junto al estuario). Al sur, dentro del recinto almohade, se consolida el conjunto palatino de Touarga / Dar el-Makhzen.',
        'Andalusian refugees in 1609 build the Andalusian Wall shaping today’s Medina (Souika, Rue des Consuls, and El Mellah). To the south inside the Almohad walls, the royal compound of Touarga / Dar el-Makhzen takes shape.',
      ),
      fact: text('La Medina ocupa 91 ha compactas entre la muralla andalusí, los Oudayas, el cementerio de Laâlou y el río.', 'The Medina spans 91 compact hectares between the Andalusian wall, the Oudayas, and the river.'),
      cover: 'medina-rabat',
      source: 2,
      camera: [-6.835, 34.022, 13.5],
    },
    {
      until: 1956,
      date: text('1912 – 1956', '1912 – 1956'),
      short: text('Plan Prost', 'Prost Plan'),
      title: text('Ville Nouvelle, L’Océan y primeros ensanches', 'Ville Nouvelle, L’Océan & Early Districts'),
      story: text(
        'Desde 1914 el urbanista Henri Prost diseña la Ville Nouvelle (Hassan y Centre-Ville) respetando la medina histórica mediante el eje monumental de la Avenida Mohammed V. Nacen L’Océan frente al Atlántico, Les Orangers, el barrio Habous de Diour Jamaâ y el Jardin d’Essais.',
        'From 1914 planner Henri Prost lays out the Ville Nouvelle (Hassan / Centre-Ville) along Avenue Mohammed V while preserving the Medina. L’Océan, Les Orangers, Diour Jamaâ (Habous), and the Jardin d’Essais emerge.',
      ),
      fact: text('El Plan Prost introdujo el concepto pionero de ciudad-jardín y protección integral de la medina, clave en la inscripción UNESCO.', 'Prost’s plan pioneered garden-city zoning paired with strict conservation of the historic medina.'),
      cover: 'medina-rabat',
      source: 1,
      camera: [-6.839, 34.014, 13.0],
    },
    {
      until: 1985,
      date: text('1956 – 1985', '1956 – 1985'),
      short: text('Capital Moderna', 'Modern Capital'),
      title: text('Agdal, Yacoub El Mansour y la gran expansión urbana', 'Agdal, Yacoub El Mansour & Post-Independence Growth'),
      story: text(
        'Tras la independencia de Marruecos (1956), Rabat crece más allá del recinto almohade: se levanta el Mausoleo Mohammed V en Hassan, se consolida el barrio universitario y residencial de Agdal y se urbanizan Akkari, Yacoub El Mansour sobre la costa, Youssoufia, Takaddoum y Aviation/Mabella.',
        'After independence (1956), Rabat expands well beyond the Almohad walls: the Mohammed V Mausoleum crowns Hassan, Agdal grows as the university and boulevard hub, and Akkari, Yacoub El Mansour, Youssoufia, Takaddoum, and Aviation take shape.',
      ),
      fact: text('Entre 1956 y 1985 la ciudad cuadruplica su superficie urbanizada hacia el sur y el litoral atlántico.', 'Between 1956 and 1985 Rabat quadruples its built-up footprint southward and along the Atlantic coast.'),
      cover: 'mausoleo-mohammed-v',
      source: 4,
      camera: [-6.845, 34.002, 12.4],
    },
    {
      until: 2010,
      date: text('1985 – 2010', '1985 – 2010'),
      short: text('Hay Riad · Souissi', 'Hay Riad · Souissi'),
      title: text('Nuevas centralidades del Sur', 'Southern New Town & Diplomatic Gardens'),
      story: text(
        'Rabat se despliega hacia la meseta meridional: nace Hay Riad —trazado planificado de amplias avenidas arboladas (Av. Annakhil), ministerios, sedes tecnológicas y campus—, se consolida Souissi como barrio ajardinado y diplomático, y crecen Hay Nahda y Hay El Fath.',
        'Rabat unfolds across the southern plateau: planned Hay Riad emerges with tree-lined boulevards (Av. Annakhil), ministries, and campuses, while Souissi matures as the diplomatic garden district alongside Hay Nahda and Hay El Fath.',
      ),
      fact: text('Hay Riad y Souissi reequilibran la capital desplazando parte del polo administrativo y universitario hacia el sur.', 'Hay Riad and Souissi rebalance the capital by creating a modern administrative and residential hub to the south.'),
      cover: 'mausoleo-mohammed-v',
      source: 4,
      camera: [-6.854, 33.978, 12.0],
    },
    {
      until: Infinity,
      date: text('2011 – 2026', '2011 – 2026'),
      short: text('Rabat Hoy · 2026', 'Rabat Today · 2026'),
      title: text('Metrópoli Cultural y Valle del Bouregreg', 'Cultural Metropolis & Bouregreg Valley'),
      story: text(
        'La última transformación integra las dos orillas con el Tranvía Rabat-Salé y el Puente Hassan II, reabre el frente atlántico (Corniche de L’Océan y Yacoub El Mansour), inaugura la estación de alta velocidad Rabat-Agdal LGV y culmina el Valle del Bouregreg con Bab Al Bahr, el Gran Teatro de Zaha Hadid y la Torre Mohammed VI.',
        'Recent transformation unites both riverbanks via the tram and Hassan II Bridge, revamps the Atlantic Corniche, opens the Rabat-Agdal high-speed rail station, and crowns the Bouregreg Valley with Bab Al Bahr, Zaha Hadid’s Grand Theatre, and the Mohammed VI Tower.',
      ),
      fact: text('Hoy Rabat articula 23 barrios históricos y contemporáneos unidos desde la Corniche atlántica hasta Hay Riad y el estuario del Bouregreg.', 'Today Rabat weaves 23 historic and contemporary neighborhoods from the Atlantic Corniche to Hay Riad and the Bouregreg estuary.'),
      cover: 'gran-teatro-rabat',
      source: 3,
      camera: [-6.842, 33.998, 12.15],
    },
  ],
  districts: [
    {
      id: 'chellah',
      name: 'Chellah · Sala Colonia',
      arabicName: 'شالة',
      from: 0,
      eraTag: text('S. VII a.C. / 1285', '7th c. BCE / 1285'),
      character: text('Sitio arqueológico romano y necrópolis meriní', 'Roman archaeological site & Marinid necropolis'),
      summary: text('Núcleo fundacional de Rabat sobre la ladera del Bouregreg: foro romano de Sala Colonia y panteón meriní amurallado.', 'Founding hillside nucleus of Rabat overlooking the Bouregreg: Roman Sala Colonia and walled Marinid royal tombs.'),
      center: [-6.8208, 34.0074],
      polygon: [[-6.8245, 34.0095], [-6.8178, 34.0098], [-6.8168, 34.0052], [-6.8235, 34.0048], [-6.8245, 34.0095]],
      color: '#d97706',
    },
    {
      id: 'oudayas',
      name: 'Kasbah des Oudayas',
      arabicName: 'قصبة الأوداية',
      from: 1,
      eraTag: text('1150 · Almohade', '1150 · Almohad'),
      character: text('Ciudadela histórica sobre el Atlántico y el estuario', 'Historic citadel overlooking estuary & ocean'),
      summary: text('Promontorio fortificado con Bab Oudaïa, calles encaladas en blanco y azul y Jardines Andalusíes sobre el Bouregreg.', 'Fortified promontory crowned by Bab Oudaïa, blue-and-white alleys, and Andalusian Gardens above the river mouth.'),
      center: [-6.8359, 34.0315],
      polygon: [[-6.8384, 34.0332], [-6.8342, 34.0341], [-6.8336, 34.0294], [-6.8382, 34.0295], [-6.8384, 34.0332]],
      color: '#0d9488',
    },
    {
      id: 'hassan',
      name: 'Hassan',
      arabicName: 'حسان',
      from: 1,
      eraTag: text('1195 · Almohade / 1914', '1195 · Almohad / 1914'),
      character: text('Explanada monumental, Torre Hassan y corazón cívico', 'Monumental esplanade, Hassan Tower & civic core'),
      summary: text('Barrio emblemático en torno a la Torre Hassan y el Mausoleo Mohammed V, prolongado hacia el oeste por la ciudad moderna y la Av. Mohammed V.', 'Landmark district anchored by Hassan Tower and Mohammed V Mausoleum, extending into the modern civic boulevard.'),
      center: [-6.826, 34.0215],
      polygon: [[-6.8325, 34.0252], [-6.8205, 34.0265], [-6.8195, 34.0172], [-6.8305, 34.0165], [-6.8325, 34.0252]],
      color: '#0d9488',
    },
    {
      id: 'sale',
      name: 'Salé · Medina y Marina',
      arabicName: 'سلا',
      from: 1,
      eraTag: text('S. XI – XXI', '11th – 21st c.'),
      character: text('Ciudad hermana en la orilla norte del Bouregreg', 'Twin historic city on the north bank of the Bouregreg'),
      summary: text('Medina histórica de Salé, Gran Mezquita, Madraza Meriní y la moderna Marina Bouregreg conectada por el tranvía y el Puente Hassan II.', 'Historic Medina of Salé, Great Mosque, Marinid Madrasa, and Bouregreg Marina linked by tram and Hassan II Bridge.'),
      center: [-6.814, 34.039],
      polygon: [[-6.830, 34.046], [-6.798, 34.045], [-6.801, 34.031], [-6.827, 34.033], [-6.830, 34.046]],
      color: '#14b8a6',
    },
    {
      id: 'medina',
      name: 'Medina de Rabat',
      arabicName: 'المدينة العتيقة',
      from: 3,
      eraTag: text('1609 · Andalusí', '1609 · Andalusian'),
      character: text('Tejido histórico amurallado · Souika y Rue des Consuls', 'Walled historic core · Souika & Rue des Consuls'),
      summary: text('Trazado ortogonal andalusí de 91 ha delimitado por la muralla de 1609, Bab el-Had y los zocos tradicionales.', 'Compact 91-hectare Andalusian quarter framed by the 1609 wall, Bab el-Had, and traditional souks.'),
      center: [-6.8365, 34.0258],
      polygon: [[-6.8422, 34.0269], [-6.8355, 34.0298], [-6.8276, 34.0267], [-6.8286, 34.0246], [-6.8404, 34.0218], [-6.8422, 34.0269]],
      color: '#c2410c',
    },
    {
      id: 'mellah',
      name: 'El Mellah',
      arabicName: 'الملاح',
      from: 3,
      eraTag: text('1808 · Histórico', '1808 · Historic'),
      character: text('Barrio histórico junto a la ribera oriental de la Medina', 'Historic quarter on the eastern edge of the Medina'),
      summary: text('Fundado a comienzos del siglo XIX junto a Bab el-Bahr, con callejuelas estrechas y vistas directas al estuario.', 'Established in the early 19th century beside Bab el-Bahr overlooking the river mouth.'),
      center: [-6.8295, 34.0268],
      polygon: [[-6.8322, 34.0282], [-6.8268, 34.0279], [-6.8272, 34.0252], [-6.8318, 34.0255], [-6.8322, 34.0282]],
      color: '#ea580c',
    },
    {
      id: 'touarga',
      name: 'Touarga · Dar el-Makhzen',
      arabicName: 'تواركة · القصر الملكي',
      from: 3,
      eraTag: text('S. XVIII – XIX', '18th – 19th c.'),
      character: text('Recinto real del Palacio, Mechouar y Mezquita Ahl Fas', 'Royal Palace precinct, Mechouar & Ahl Fas Mosque'),
      summary: text('Ciudad palatina intramuros rodeada de jardines históricos y puertas monumentales, sede del Palacio Real de Rabat.', 'Walled royal precinct framed by historic gardens and ceremonial gateways housing the Royal Palace.'),
      center: [-6.833, 34.0085],
      polygon: [[-6.8385, 34.0128], [-6.8265, 34.0132], [-6.8255, 34.0042], [-6.8375, 34.0038], [-6.8385, 34.0128]],
      color: '#b45309',
    },
    {
      id: 'ville-nouvelle',
      name: 'Centre-Ville · Ville Nouvelle',
      arabicName: 'وسط المدينة',
      from: 4,
      eraTag: text('1914 · Plan Prost', '1914 · Prost Plan'),
      character: text('Eje Av. Mohammed V, Parlamento, Estación Rabat-Ville y museos', 'Av. Mohammed V axis, Parliament, Rabat-Ville Station & museums'),
      summary: text('Ensanche monumental de arquitectura art déco y neomorisca: Parlamento, Bank Al-Maghrib, Correos, Catedral San Pedro y Museo Mohammed VI.', 'Monumental 20th-century center blending Art Deco and Neo-Moorish civic landmarks along Avenue Mohammed V.'),
      center: [-6.8365, 34.0178],
      polygon: [[-6.8425, 34.0215], [-6.8305, 34.0218], [-6.8302, 34.0136], [-6.8415, 34.0132], [-6.8425, 34.0215]],
      color: '#2563eb',
    },
    {
      id: 'locean',
      name: 'L’Océan',
      arabicName: 'المحيط',
      from: 4,
      eraTag: text('1915 – 1930', '1915 – 1930'),
      character: text('Barrio costero atlántico con trama ortogonal', 'Atlantic coastal grid neighborhood'),
      summary: text('Uno de los barrios populares y arquitectónicos más emblemáticos de Rabat, volcado al océano y al faro de Rabat junto a la nueva Corniche.', 'One of Rabat’s most recognizable Atlantic neighborhoods stretching toward the lighthouse and modern Corniche.'),
      center: [-6.8515, 34.0228],
      polygon: [[-6.8605, 34.0252], [-6.8435, 34.0282], [-6.8422, 34.0195], [-6.8588, 34.0175], [-6.8605, 34.0252]],
      color: '#0284c7',
    },
    {
      id: 'diour-jamaa',
      name: 'Diour Jamaâ · Habous',
      arabicName: 'ديور الجامع',
      from: 4,
      eraTag: text('1920 – 1935', '1920 – 1935'),
      character: text('Barrio residencial y conjunto Habous de soportales', 'Residential & arcaded Habous quarter'),
      summary: text('Tejido urbano intermedio entre L’Océan y la ciudad nueva, famoso por el barrio Habous diseñado con patios y arcadas.', 'Transitional urban fabric between L’Océan and Centre-Ville, renowned for its arcaded Habous quarter.'),
      center: [-6.8475, 34.0155],
      polygon: [[-6.8548, 34.0185], [-6.8425, 34.0192], [-6.8422, 34.0124], [-6.8542, 34.0122], [-6.8548, 34.0185]],
      color: '#3b82f6',
    },
    {
      id: 'les-orangers',
      name: 'Les Orangers',
      arabicName: 'الليمون',
      from: 4,
      eraTag: text('1920 – 1940', '1920 – 1940'),
      character: text('Barrio jardín de villas y bulevares arbolados', 'Garden-quarter of villas & leafy boulevards'),
      summary: text('Barrio residencial de villas históricas y bulevares tranquilos entre Bab er-Rouah, Diour Jamaâ y el Jardin d’Essais.', 'Leafy villa district linking Bab er-Rouah, Diour Jamaâ, and the Botanical Test Gardens.'),
      center: [-6.8415, 34.011],
      polygon: [[-6.8472, 34.0132], [-6.8375, 34.0132], [-6.8372, 34.0082], [-6.8468, 34.0084], [-6.8472, 34.0132]],
      color: '#1d4ed8',
    },
    {
      id: 'jardin-dessais',
      name: 'Jardin d’Essais Botaniques',
      arabicName: 'حديقة التجارب النباتية',
      from: 4,
      eraTag: text('1914 · Forestier', '1914 · Forestier'),
      character: text('Pulmón botánico histórico de 17 ha (UNESCO)', 'Historic 17-hectare botanical garden (UNESCO)'),
      summary: text('Diseñado por Jean-Claude Nicolas Forestier entre Agdal y Les Orangers, con colecciones subtropicales y pabellón morisco.', 'Designed by J.-C. N. Forestier between Agdal and Les Orangers, featuring subtropical groves and Moorish pavilions.'),
      center: [-6.8475, 34.0084],
      polygon: [[-6.8512, 34.011], [-6.8442, 34.0108], [-6.8445, 34.0062], [-6.8510, 34.0065], [-6.8512, 34.011]],
      color: '#16a34a',
    },
    {
      id: 'agdal',
      name: 'Agdal',
      arabicName: 'أكدال',
      from: 5,
      eraTag: text('1950 – 1980', '1950 – 1980'),
      character: text('Gran barrio universitario, comercial y Estación Rabat-Agdal LGV', 'Major university, commercial hub & Rabat-Agdal LGV station'),
      summary: text('Corazón urbano moderno de Rabat articulado por las avenidas Fal Ould Oumeir y de France, las facultades de la Universidad Mohammed V y la estación de alta velocidad.', 'Modern urban spine of Rabat anchored by Av. Fal Ould Oumeir, Mohammed V University campuses, and the LGV station.'),
      center: [-6.8505, 33.9975],
      polygon: [[-6.8618, 34.0058], [-6.8405, 34.0062], [-6.8392, 33.9895], [-6.8610, 33.9898], [-6.8618, 34.0058]],
      color: '#7c3aed',
    },
    {
      id: 'akkari',
      name: 'Akkari',
      arabicName: 'العكاري',
      from: 5,
      eraTag: text('1955 – 1975', '1955 – 1975'),
      character: text('Barrio costero de ensanche al oeste de Diour Jamaâ', 'Coastal residential quarter west of Diour Jamaâ'),
      summary: text('Barrio dinámico junto a la Avenida Hassan II y el Atlántico, nexo entre L’Océan, Agdal y Yacoub El Mansour.', 'Lively residential district between L’Océan, Agdal, and Yacoub El Mansour along the coastal corridor.'),
      center: [-6.8645, 34.0115],
      polygon: [[-6.8725, 34.0165], [-6.8565, 34.0172], [-6.8565, 34.0065], [-6.8715, 34.0062], [-6.8725, 34.0165]],
      color: '#8b5cf6',
    },
    {
      id: 'yacoub-el-mansour',
      name: 'Yacoub El Mansour',
      arabicName: 'يعقوب المنصور',
      from: 5,
      eraTag: text('1960 – 1985', '1960 – 1985'),
      character: text('Gran distrito atlántico occidental y paseo marítimo', 'Major western Atlantic district & coastal Corniche'),
      summary: text('El distrito más poblado de Rabat a lo largo del litoral atlántico (Cité Yacoub El Mansour, Massira, Amal), hoy renovado con la gran Corniche y el complejo deportivo.', 'Rabat’s most populous Atlantic district (Cité Yacoub El Mansour, Massira, Amal), now revitalized by the oceanfront Corniche.'),
      center: [-6.8835, 33.9985],
      polygon: [[-6.9005, 34.0095], [-6.8720, 34.0112], [-6.8690, 33.9868], [-6.8975, 33.9875], [-6.9005, 34.0095]],
      color: '#9333ea',
    },
    {
      id: 'youssoufia',
      name: 'Youssoufia',
      arabicName: 'اليوسفية',
      from: 5,
      eraTag: text('1960 – 1980', '1960 – 1980'),
      character: text('Distrito oriental sobre la meseta hacia el Bouregreg', 'Eastern plateau district above the Bouregreg valley'),
      summary: text('Amplio distrito urbano al sur de Chellah que integra zonas residenciales, parques y la conexión hacia Takaddoum y Hay Nahda.', 'Expansive eastern district south of Chellah connecting toward Takaddoum and Hay Nahda.'),
      center: [-6.8245, 33.9955],
      polygon: [[-6.8355, 34.0025], [-6.8145, 34.0028], [-6.8135, 33.9885], [-6.8345, 33.9888], [-6.8355, 34.0025]],
      color: '#a855f7',
    },
    {
      id: 'takaddoum',
      name: 'Takaddoum',
      arabicName: 'التقدم',
      from: 5,
      eraTag: text('1965 – 1985', '1965 – 1985'),
      character: text('Barrio popular del sureste junto a Youssoufia', 'Southeastern urban quarter beside Youssoufia'),
      summary: text('Barrio consolidado en la segunda mitad del siglo XX en la cornisa oriental sobre el valle del Bouregreg.', 'Dense mid-to-late 20th-century district overlooking the eastern Bouregreg slopes.'),
      center: [-6.8125, 33.9855],
      polygon: [[-6.8215, 33.9912], [-6.8035, 33.9915], [-6.8025, 33.9792], [-6.8208, 33.9795], [-6.8215, 33.9912]],
      color: '#a855f7',
    },
    {
      id: 'aviation-mabella',
      name: 'Aviation · Mabella',
      arabicName: 'الطيران · مابيلا',
      from: 5,
      eraTag: text('1958 – 1980', '1958 – 1980'),
      character: text('Eje residencial entre Agdal, Youssoufia y Souissi', 'Residential hinge linking Agdal, Youssoufia & Souissi'),
      summary: text('Barrio residencial que debe su nombre al antiguo aeródromo de Rabat, hoy engarzado entre Agdal, Touarga y Souissi.', 'Residential neighborhood named after Rabat’s former airfield, bridging Agdal, Touarga, and Souissi.'),
      center: [-6.8375, 33.9935],
      polygon: [[-6.8425, 33.9998], [-6.8325, 34.0002], [-6.8318, 33.9875], [-6.8420, 33.9878], [-6.8425, 33.9998]],
      color: '#6366f1',
    },
    {
      id: 'souissi',
      name: 'Souissi',
      arabicName: 'السويسي',
      from: 6,
      eraTag: text('1975 – 2010', '1975 – 2010'),
      character: text('Distrito ajardinado, embajadas y arquitectura residencial', 'Garden district, embassies & residential villas'),
      summary: text('Extenso barrio verde de baja densidad al sur de Agdal y Youssoufia, sede de embajadas, parques (Forêt Ibn Sina / Hilton) y grandes equipamientos.', 'Expansive green low-density district south of Agdal and Youssoufia hosting embassies, parks, and modern villas.'),
      center: [-6.8405, 33.9745],
      polygon: [[-6.8548, 33.9865], [-6.8245, 33.9870], [-6.8235, 33.9615], [-6.8535, 33.9620], [-6.8548, 33.9865]],
      color: '#059669',
    },
    {
      id: 'hay-riad',
      name: 'Hay Riad',
      arabicName: 'حي الرياض',
      from: 6,
      eraTag: text('1985 – 2026', '1985 – 2026'),
      character: text('Gran centralidad contemporánea · Av. Annakhil y ministerios', 'Contemporary hub · Av. Annakhil, ministries & tech campuses'),
      summary: text('Barrio planificado de urbanismo contemporáneo al suroeste de Rabat: bulevares arbolados, ministerios, campus universitarios, Mahaj Riad y parques modernos.', 'Planned contemporary new town in southwestern Rabat featuring Av. Annakhil, ministries, campuses, and Mahaj Riad.'),
      center: [-6.8675, 33.9615],
      polygon: [[-6.8835, 33.9765], [-6.8548, 33.9772], [-6.8535, 33.9475], [-6.8825, 33.9482], [-6.8835, 33.9765]],
      color: '#10b981',
    },
    {
      id: 'hay-nahda',
      name: 'Hay Nahda',
      arabicName: 'حي النهضة',
      from: 6,
      eraTag: text('1985 – 2005', '1985 – 2005'),
      character: text('Expansión residencial del sureste', 'Southeastern residential expansion'),
      summary: text('Gran sector urbano planificado al sur de Takaddoum y al este de Souissi, con manzanas residenciales y equipamientos contemporáneos.', 'Planned late-20th-century residential quarter extending Rabat south of Takaddoum and east of Souissi.'),
      center: [-6.8165, 33.9705],
      polygon: [[-6.8245, 33.9785], [-6.8065, 33.9788], [-6.8058, 33.9622], [-6.8238, 33.9625], [-6.8245, 33.9785]],
      color: '#0d9488',
    },
    {
      id: 'hay-el-fath',
      name: 'Hay El Fath · Guich Oudaya',
      arabicName: 'حي الفتح',
      from: 6,
      eraTag: text('1990 – 2015', '1990 – 2015'),
      character: text('Barrio atlántico suroeste hacia Témara', 'Southwestern Atlantic district toward Témara'),
      summary: text('Continuación meridional de Yacoub El Mansour hacia la costa sur y Hay Riad, combinando vivienda colectiva y ejes verdes.', 'Southern coastal extension of Yacoub El Mansour connecting toward Hay Riad and Témara.'),
      center: [-6.8905, 33.9755],
      polygon: [[-6.9035, 33.9862], [-6.8835, 33.9868], [-6.8825, 33.9642], [-6.9015, 33.9648], [-6.9035, 33.9862]],
      color: '#14b8a6',
    },
    {
      id: 'bouregreg-vallee',
      name: 'Valle del Bouregreg · Gran Teatro y Torre Mohammed VI',
      arabicName: 'وادي أبي رقراق',
      from: 7,
      eraTag: text('2011 – 2026', '2011 – 2026'),
      character: text('Gran frente cultural y arquitectónico del siglo XXI', '21st-century cultural waterfront & landmark skyline'),
      summary: text('Regeneración emblemática del estuario entre Rabat y Salé: Bab Al Bahr, Puente Hassan II, Gran Teatro de Rabat (Zaha Hadid) y la Torre Mohammed VI de 250 m.', 'Flagship 21st-century waterfront bridging Rabat and Salé with Bab Al Bahr, Zaha Hadid’s Grand Theatre, and the 250 m Mohammed VI Tower.'),
      center: [-6.8145, 34.0225],
      polygon: [[-6.8212, 34.0285], [-6.8025, 34.0278], [-6.8032, 34.0162], [-6.8208, 34.0172], [-6.8212, 34.0285]],
      color: '#e11d48',
    },
  ],
  traces: [
    { from: 0, type: 'site', name: 'Sala Colonia', points: [[-6.822, 34.0072], [-6.8205, 34.0082], [-6.8194, 34.008], [-6.8193, 34.0073], [-6.8209, 34.0069]] },
    { from: 0, through: 0, type: 'axis', name: 'Decumanus de Sala', points: [[-6.8216, 34.0071], [-6.8202, 34.0075], [-6.8194, 34.00765]] },
    { from: 1, type: 'wall', name: 'Muralla Almohade (5,2 km)', points: [[-6.8458, 34.0304], [-6.8443, 34.028], [-6.8419, 34.02674], [-6.840445, 34.02186], [-6.8376, 34.0128], [-6.83593, 34.0077], [-6.8342, 34.00355], [-6.826835, 34.006114], [-6.82162, 34.01047], [-6.8199, 34.0133]] },
    { from: 3, type: 'wall', name: 'Muralla Andalusí (1609)', points: [[-6.840445, 34.02186], [-6.83712, 34.02276], [-6.83308, 34.02414], [-6.83081, 34.02496], [-6.82731, 34.02617], [-6.8265, 34.02636]] },
    { from: 3, type: 'axis', name: 'Eje Souika · Rue des Consuls', points: [[-6.83848, 34.02303], [-6.8356, 34.0249], [-6.8328, 34.02684], [-6.8353, 34.0294]] },
    { from: 4, type: 'axis', name: 'Avenida Mohammed V', points: [[-6.83798, 34.02215], [-6.83676, 34.01957], [-6.83502, 34.0163], [-6.83418, 34.01434], [-6.8322, 34.01273]] },
    { from: 5, type: 'axis', name: 'Eje Agdal (Av. Fal Ould Oumeir)', points: [[-6.8468, 34.0062], [-6.8482, 33.9998], [-6.8505, 33.9935], [-6.8542, 33.9882]] },
    { from: 6, type: 'axis', name: 'Eje Hay Riad (Av. Annakhil)', points: [[-6.8602, 33.9752], [-6.8648, 33.9665], [-6.8685, 33.9585], [-6.8712, 33.9512]] },
    { from: 7, type: 'axis', name: 'Puente Hassan II y Tranvía Rabat–Salé', points: [[-6.82152, 34.025], [-6.81945, 34.02629], [-6.81919, 34.02881], [-6.81895, 34.03154], [-6.81732, 34.03454]] },
    { from: 7, type: 'axis', name: 'Corniche Atlántica (Oudayas – Yacoub El Mansour)', points: [[-6.8382, 34.0325], [-6.8495, 34.0272], [-6.8645, 34.0185], [-6.8812, 34.0095], [-6.8985, 33.9942]] },
  ],
};

export const CITY_STUDIES = [rabat];

export function getCityStudy(work: WorkItem) {
  return CITY_STUDIES.find((city) => city.country === work.countryCode && city.name === work.city.es);
}

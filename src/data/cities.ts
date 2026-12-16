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
}
export interface CityTrace {
  from: number;
  through?: number;
  type: 'district' | 'wall' | 'axis' | 'site';
  name: string;
  points: Position[];
}
export interface CityStudy {
  id: string;
  name: string;
  localName: string;
  country: string;
  centre: Position;
  periods: CityPeriod[];
  traces: CityTrace[];
  sources: [string, string][];
}

const text = (es: string, en: string) => ({ es, en });

/** Chapters follow the two Rabat studies. Dates and extents are checked against the sources below.
 * Traces are reading aids, not surveyed or statutory boundaries. Coordinate order follows GeoJSON.
 * The present-day street and shoreline layers are separate from these interpretations. */
const rabat: CityStudy = {
  id: 'rabat',
  name: 'Rabat',
  localName: 'الرباط',
  country: 'MA',
  centre: [-6.8311, 34.0181],
  sources: [
    ['Chellah · Historia y campañas arqueológicas de 2023', 'https://www.chellah.site/en/visit-chellah/the-story/'],
    ['Royaume du Maroc · Dossier de candidature, pp. 115–121, 165', 'https://whc.unesco.org/document/169121#page=115'],
    ['Chellah · La necrópolis meriní', 'https://www.chellah.site/es/visita-chellah/el-sitio/la-necropolis-merini/'],
    ['Fondation pour la sauvegarde du patrimoine culturel de Rabat · La médina', 'https://fspcrabat.ma/en/rabat-world-heritage/'],
    ['Royaume du Maroc · Annexes, plan Prost, p. 377', 'https://whc.unesco.org/document/169125.pdf#page=377'],
    ['UNESCO · Rabat 1401, cartografía y superficies', 'https://whc.unesco.org/en/list/1401/maps/'],
    ['UNESCO · Rabat, capitale moderne et ville historique', 'https://whc.unesco.org/fr/list/1401/'],
    ['Atlas de Arquitectura Almohade · Bab al-Had', 'https://www.ataral.es/inventario.php?id=bab-al-had'],
    ['Atlas de Arquitectura Almohade · Bab Zaer', 'https://www.ataral.es/inventario.php?id=bab-zaer'],
    ['Planning Perspectives · La muralla y el mercado central', 'https://doi.org/10.1080/02665433.2022.2130964'],
  ],
  periods: [
    {
      until: 300, date: text('S. VII a. C. – III', '7th c. BCE – 3rd c.'), short: text('Sala', 'Sala'),
      title: text('La ciudad sobre el valle', 'The city above the valley'),
      story: text(
        'En la ladera de Chellah, la ciudad mauritana precedió al foro romano. La calle pavimentada de Sala enlazaba el arco, las termas y los templos. El Capitolio y el templo de cinco cellas eran edificios distintos.',
        'On the Chellah slope, the Mauretanian town predated the Roman forum. A paved street connected the arch, baths and temples. The Capitolium and the five-cella temple were separate buildings.'),
      fact: text('Las excavaciones de 2023 sitúan actividad portuaria al este del recinto medieval.', 'The 2023 excavations found evidence of a port east of the medieval enclosure.'),
      cover: 'chellah-sala', source: 0,
    },
    {
      until: 1199, date: text('1140 – 1199', '1140 – 1199'), short: text('Almohades', 'Almohads'),
      title: text('Ribat al-Fath', 'Ribat al-Fath'),
      story: text(
        'El foco se desplaza a la desembocadura. La alcazaba domina el estuario y la mezquita de Hassan ocupa otra terraza sobre el río. Al morir Yaqub al-Mansur en 1199, el alminar queda inacabado y gran parte del recinto sigue sin edificar.',
        'The focus shifts to the river mouth. The kasbah overlooks the estuary and the Hassan Mosque occupies another terrace upstream. When Yaqub al-Mansur died in 1199, the minaret was left unfinished and much of the enclosure remained unbuilt.'),
      fact: text('El expediente de inscripción recoge 5.189 m de muralla y unas 450 ha intramuros.', 'The nomination dossier records 5,189 m of walls enclosing about 450 ha.'),
      cover: 'torre-hassan', source: 1,
    },
    {
      until: 1500, date: text('1285 – s. XV', '1285 – 15th c.'), short: text('Meriníes', 'Marinids'),
      title: text('El regreso a Chellah', 'A return to Chellah'),
      story: text(
        'Mientras el poblamiento se concentra cerca de la alcazaba, los meriníes eligen la ladera de la antigua Sala para su panteón. Fuera de la ciudad almohade, un manantial abastece los jardines y el hammam de la necrópolis.',
        'As settlement clustered near the kasbah, the Marinids chose the slope of ancient Sala for their royal burial ground. Beyond the Almohad walls, a spring supplied the gardens and baths of the necropolis.'),
      fact: text('Fundación en 1285 y ampliación con un segundo recinto en 1339.', 'Founded in 1285 and enlarged with a second enclosure in 1339.'),
      cover: 'chellah-merini', source: 2,
    },
    {
      until: 1900, date: text('1609 – s. XIX', '1609 – 19th c.'), short: text('Medina', 'Medina'),
      title: text('Una ciudad dentro de otra', 'A city within a city'),
      story: text(
        'Tras la expulsión de los moriscos de la península ibérica, una nueva muralla une Bab el-Had con el río. Al norte, las calles Souika y de los Cónsules concentran el comercio. Al sur quedan huertas y el recinto del palacio real.',
        'After the expulsion of the Moriscos from Iberia, a new wall linked Bab el-Had to the river. To the north, trade centred on Souika and the Street of the Consuls. Gardens and the royal precinct lay to the south.'),
      fact: text('La medina ocupa 91 ha entre las murallas, el cementerio de Laâlou y el río.', 'The medina covers 91 ha between the walls, Laâlou cemetery and the river.'),
      cover: 'medina-rabat', source: 3,
    },
    {
      until: 1971, date: text('1912 – 1971', '1912 – 1971'), short: text('Ciudad nueva', 'New town'),
      title: text('La capital se abre al sur', 'The capital expands south'),
      story: text(
        'Desde 1914, Henri Prost organiza la Ville Nouvelle junto a la medina. La avenida Mohammed V conecta la estación y las instituciones con el casco antiguo. Tras la independencia, el mausoleo real transforma la explanada de Hassan.',
        'From 1914 Henri Prost planned the Ville Nouvelle beside the medina. Avenue Mohammed V links the station and civic buildings to the old town. After independence, the royal mausoleum transformed the Hassan esplanade.'),
      fact: text('El Jardin d’Essais y el barrio de Habous de Diour Jamaâ extienden el plan hacia el oeste.', 'The Jardin d’Essais and the Habous quarter of Diour Jamaâ extend the plan westwards.'),
      cover: 'mausoleo-mohammed-v', source: 4,
    },
    {
      until: Infinity, date: text('2012 – hoy', '2012 – today'), short: text('Estuario', 'Estuary'),
      title: text('Dos orillas, una capital', 'Two banks, one capital'),
      story: text(
        'El puente Hassan II y el tranvía acercan Rabat y Salé. Frente a la explanada de Hassan, el Gran Teatro lleva la actividad cultural a la ribera del Bouregreg. Desde allí se leen juntos el alminar, el mausoleo y la nueva ciudad.',
        'The Hassan II bridge and tram connect Rabat and Salé. Across from the Hassan esplanade, the Grand Theatre brings cultural life to the Bouregreg waterfront. From the riverbank, the minaret, mausoleum and new town share a skyline.'),
      fact: text('La UNESCO inscribió 348,59 ha en 2012, repartidas en tres sectores.', 'UNESCO inscribed 348.59 ha across three components in 2012.'),
      cover: 'gran-teatro-rabat', source: 5,
    },
  ],
  traces: [
    { from: 0, type: 'site', name: 'Sala Colonia', points: [[-6.822,34.0072],[-6.8205,34.0082],[-6.8194,34.008],[-6.8193,34.0073],[-6.8209,34.0069]] },
    { from: 0, through: 0, type: 'axis', name: 'Decumanus', points: [[-6.8216,34.0071],[-6.8202,34.0075],[-6.8194,34.00765]] },
    { from: 1, type: 'district', name: 'Oudayas', points: [[-6.83736,34.0301],[-6.8369,34.0314],[-6.8352,34.03345],[-6.83484,34.03327],[-6.83472,34.03025],[-6.83548,34.02989],[-6.8366,34.02989]] },
    { from: 1, type: 'site', name: 'Hassan', points: [[-6.82365,34.02399],[-6.82214,34.02452],[-6.82118,34.0231],[-6.82263,34.02253]] },
    { from: 1, type: 'wall', name: 'Almohades', points: [[-6.8458,34.0304],[-6.8443,34.028],[-6.8419,34.02674],[-6.840445,34.02186],[-6.8376,34.0128],[-6.83593,34.0077],[-6.8342,34.00355],[-6.826835,34.006114],[-6.82162,34.01047],[-6.8199,34.0133]] },
    { from: 2, type: 'district', name: 'Chellah', points: [[-6.82299,34.00718],[-6.82178,34.00885],[-6.81936,34.00824],[-6.8188,34.00741],[-6.81993,34.00594],[-6.8213,34.00585]] },
    { from: 2, through: 2, type: 'district', name: 'Ribat', points: [[-6.839,34.0284],[-6.8362,34.02982],[-6.8333,34.02815],[-6.8328,34.0267],[-6.8363,34.0258]] },
    { from: 3, type: 'district', name: 'Medina', points: [[-6.8419,34.02674],[-6.8367,34.0301],[-6.8346,34.02983],[-6.8323,34.0283],[-6.8305,34.0274],[-6.8274,34.02675],[-6.8273,34.0261],[-6.840445,34.02186]] },
    { from: 3, type: 'wall', name: 'Andalusí', points: [[-6.840445,34.02186],[-6.83712,34.02276],[-6.83308,34.02414],[-6.83081,34.02496],[-6.82731,34.02617],[-6.8265,34.02636]] },
    { from: 3, type: 'axis', name: 'Souika · Consuls', points: [[-6.83848,34.02303],[-6.8356,34.0249],[-6.8328,34.02684],[-6.8353,34.0294]] },
    { from: 4, type: 'district', name: 'Ville Nouvelle', points: [[-6.84021,34.02145],[-6.82737,34.02583],[-6.82532,34.02587],[-6.82368,34.02176],[-6.8234,34.0195],[-6.82564,34.0173],[-6.82882,34.01434],[-6.83362,34.01301],[-6.8376,34.0128]] },
    { from: 4, type: 'district', name: 'Jardin d’Essais', points: [[-6.8506,34.0096],[-6.84695,34.01108],[-6.84385,34.00801],[-6.8447,34.00694],[-6.84774,34.00766]] },
    { from: 4, type: 'district', name: 'Habous', points: [[-6.8479,34.01385],[-6.84642,34.01474],[-6.84524,34.01331],[-6.8471,34.01263]] },
    { from: 4, type: 'axis', name: 'Av. Mohammed V', points: [[-6.83798,34.02215],[-6.83676,34.01957],[-6.83502,34.0163],[-6.83418,34.01434],[-6.8322,34.01273]] },
    { from: 5, type: 'district', name: 'Bouregreg', points: [[-6.8201,34.02519],[-6.81772,34.02673],[-6.81466,34.0263],[-6.81292,34.02543],[-6.81449,34.02326],[-6.81876,34.02313]] },
    { from: 5, type: 'axis', name: 'Hassan II', points: [[-6.82152,34.025],[-6.81945,34.02629],[-6.81919,34.02881],[-6.81895,34.03154],[-6.81732,34.03454]] },
  ],
};

export const CITY_STUDIES = [rabat];

export function getCityStudy(work: WorkItem) {
  return CITY_STUDIES.find(city => city.country === work.countryCode && city.name === work.city.es);
}

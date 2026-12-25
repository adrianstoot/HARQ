import type { HistoricalWorldId } from './moroccoWorld';
import type { AudioScene } from '@/utils/ambientAudio';

export type HarqWorldSlug =
  | 'mundo-antiguo'
  | 'mediterraneo'
  | 'nuevo-mundo'
  | 'al-andalus-magreb'
  | 'europa-moderna';

export interface HarqWorldChapter {
  id: string;
  numeral: string;
  yearLabel: string;
  titleEs: string;
  titleEn: string;
  narrationEs: string;
  narrationEn: string;
  camera: { lng: number; lat: number; zoom: number; pitch: number; bearing: number };
  workIds: string[];
  cities: string[];
  empireRef?: { worldId: HistoricalWorldId; epochId: string };
  showConquistadores?: boolean;
}

export interface HarqWorldDefinition {
  id: HarqWorldSlug;
  code: string;
  titleEs: string;
  titleEn: string;
  subtitleEs: string;
  subtitleEn: string;
  spanLabel: string;
  accent: string;
  heroImage: string;
  audioScene: AudioScene;
  hasConquistadores?: boolean;
  regionsEs: string[];
  chapters: HarqWorldChapter[];
}

export const HARQ_WORLDS: HarqWorldDefinition[] = [
  {
    id: 'mundo-antiguo',
    code: 'MUNDO I',
    titleEs: 'Mundo Antiguo',
    titleEn: 'Ancient World',
    subtitleEs: 'Egipto, Grecia Clásica y Roma Imperial',
    subtitleEn: 'Egypt, Classical Greece & Imperial Rome',
    spanLabel: '2600 a.C. – 476 d.C.',
    accent: '#d8b268',
    heroImage: 'assets/works/parthenon.jpg',
    audioScene: 'era-antiquity',
    regionsEs: ['Valle del Nilo', 'Mar Egeo', 'Península Itálica', 'Limes Imperial'],
    chapters: [
      {
        id: 'ma-ch1',
        numeral: 'I',
        yearLabel: '2570 – 1250 a.C.',
        titleEs: 'El Nilo y la arquitectura eterna',
        titleEn: 'The Nile & Eternal Stone',
        narrationEs: 'En Guiza y Karnak nace la monumentalidad axial en piedra tallada: masas geométricas puras alineadas con el sol y el río.',
        narrationEn: 'At Giza and Karnak monumental stone geometry rises in axial alignment with the sun and river.',
        camera: { lng: 31.3, lat: 28.5, zoom: 5.1, pitch: 40, bearing: -8 },
        workIds: ['piramide-guiza', 'templo-karnak'],
        cities: ['Guiza', 'Luxor / Tebas'],
        empireRef: { worldId: 'egipto', epochId: 'egipto-st-0' },
      },
      {
        id: 'ma-ch2',
        numeral: 'II',
        yearLabel: '447 – 406 a.C.',
        titleEs: 'Atenas y la proporción óptica',
        titleEn: 'Athens & Optical Proportion',
        narrationEs: 'En la Acrópolis, el Partenón y el Erecteion llevan el orden dórico y jónico a su perfección mediante curvaturas imperceptibles y escultura integrada.',
        narrationEn: 'On the Acropolis, the Parthenon refines Doric order through subtle optical corrections and sculptural integration.',
        camera: { lng: 23.726, lat: 37.971, zoom: 5.8, pitch: 42, bearing: 10 },
        workIds: ['partenon', 'erecteion'],
        cities: ['Atenas'],
        empireRef: { worldId: 'grecia', epochId: 'grecia-st-2' },
      },
      {
        id: 'ma-ch3',
        numeral: 'III',
        yearLabel: '72 – 312 d.C.',
        titleEs: 'Roma: hormigón, bóveda y espacio interior',
        titleEn: 'Rome: Concrete & Interior Space',
        narrationEs: 'Con el opus caementicium, el Panteón (43,3 m), el Coliseo y las Termas de Caracalla conquistan la luz cenital y las grandes luces.',
        narrationEn: 'Opus caementicium enables the Pantheon dome, the Colosseum, and imperial baths.',
        camera: { lng: 12.48, lat: 41.89, zoom: 4.5, pitch: 38, bearing: -6 },
        workIds: ['panteon', 'coliseo', 'termas', 'majencio'],
        cities: ['Roma', 'Nimes', 'Timgad'],
        empireRef: { worldId: 'roma', epochId: 'ant-117ad' },
      },
    ],
  },
  {
    id: 'mediterraneo',
    code: 'MUNDO II',
    titleEs: 'Mediterráneo',
    titleEn: 'Mediterranean World',
    subtitleEs: 'Mare Nostrum, Bizancio, Renacimiento y Valencia',
    subtitleEn: 'Mare Nostrum, Byzantium, Renaissance & Valencia',
    spanLabel: '447 a.C. – 2026',
    accent: '#5ea8dc',
    heroImage: 'assets/works/colosseum.jpg',
    audioScene: 'era-classical',
    regionsEs: ['Levante Ibérico', 'Italia Central', 'Mar Egeo', 'Bósforo'],
    chapters: [
      {
        id: 'med-ch1',
        numeral: 'I',
        yearLabel: '532 – 537 d.C.',
        titleEs: 'Santa Sofía y el salto de la pechina',
        titleEn: 'Hagia Sophia & the Pendentive',
        narrationEs: 'En Constantinopla, Antemio e Isidoro suspenden una cúpula de 31 m sobre un anillo de ventanas luminosas mediante pechinas esféricas.',
        narrationEn: 'In Constantinople, pendentives suspend a luminous dome above a ring of forty windows.',
        camera: { lng: 28.98, lat: 41.0, zoom: 5.5, pitch: 40, bearing: -12 },
        workIds: ['santa-sofia'],
        cities: ['Estambul / Constantinopla'],
        empireRef: { worldId: 'roma', epochId: 'div-476ad' },
      },
      {
        id: 'med-ch2',
        numeral: 'II',
        yearLabel: '1420 – 1564',
        titleEs: 'Florencia y Roma: el Renacimiento',
        titleEn: 'Florence & Rome: Renaissance',
        narrationEs: 'Brunelleschi cierra la cúpula de Santa María del Fiore sin cimbra; Bramante y Miguel Ángel redefinen la escala clásica en el Tempietto y el Capitolio.',
        narrationEn: 'Brunelleschi spans Florence’s cupola without centering; Bramante and Michelangelo reshape classical order.',
        camera: { lng: 11.8, lat: 42.9, zoom: 5.4, pitch: 38, bearing: 6 },
        workIds: ['santa-maria-fiore', 'tempietto', 'capitolio', 'villa-rotonda'],
        cities: ['Florencia', 'Roma', 'Vicenza'],
      },
      {
        id: 'med-ch3',
        numeral: 'III',
        yearLabel: '138 a.C. – 2026',
        titleEs: 'Valencia: ciudad de capas mediterráneas',
        titleEn: 'Valencia: Layered Mediterranean City',
        narrationEs: 'De la Valentia romana y la muralla árabe al gótico de la Lonja de la Seda, el Modernismo y el eje verde del Turia.',
        narrationEn: 'From Roman Valentia through the Gothic Silk Exchange and Modernist halls to the Turia.',
        camera: { lng: -0.376, lat: 39.47, zoom: 11.4, pitch: 44, bearing: -10 },
        workIds: ['lonja-seda-valencia', 'catedral-miguelete-valencia', 'torres-serranos-valencia', 'mercado-central-valencia'],
        cities: ['Valencia'],
      },
    ],
  },
  {
    id: 'nuevo-mundo',
    code: 'MUNDO III',
    titleEs: 'Nuevo Mundo',
    titleEn: 'New World',
    subtitleEs: 'Conquistadores (27 rutas), civilizaciones indígenas y virreinatos',
    subtitleEn: 'Conquistadores (27 routes), Indigenous Civilizations & Viceroyalties',
    spanLabel: '1492 – 1824',
    accent: '#c25148',
    heroImage: 'assets/works/el-escorial.jpg',
    audioScene: 'era-medieval',
    hasConquistadores: true,
    regionsEs: ['Caribe y Antillas', 'Mesoamérica', 'Andes Centrales', 'Cono Sur y Pacífico'],
    chapters: [
      {
        id: 'nw-ch1',
        numeral: 'I',
        yearLabel: '1492 – 1515',
        titleEs: 'El encuentro atlántico y el Caribe',
        titleEn: 'Atlantic Crossing & the Caribbean',
        narrationEs: 'Primeros viajes oceánicos desde Palos y Cádiz hacia las Antillas. Aquí viven las 27 rutas verificadas de Conquistadores (14 hitos sin coordenada exacta permanecen omitidos honestamente).',
        narrationEn: 'Early oceanic crossings to the Caribbean. All 27 verified Conquistadores routes live inside this World.',
        camera: { lng: -58.0, lat: 21.0, zoom: 2.8, pitch: 28, bearing: -6 },
        workIds: [],
        cities: ['Santo Domingo', 'La Habana'],
        empireRef: { worldId: 'espana', epochId: 'es-reyes-catolicos' },
        showConquistadores: true,
      },
      {
        id: 'nw-ch2',
        numeral: 'II',
        yearLabel: '1519 – 1542',
        titleEs: 'Mesoamérica y los Andes: Tenochtitlan y Cusco',
        titleEn: 'Mesoamerica & Andes',
        narrationEs: 'Conquista y transformación sobre urbes mexicas e incas con alianzas indígenas y fundación de las ciudades virreinales de Nueva España y Perú.',
        narrationEn: 'Subjugation and transformation over Mexica and Inca capitals into viceregal networks.',
        camera: { lng: -86.0, lat: 4.5, zoom: 2.75, pitch: 30, bearing: 6 },
        workIds: ['chichen-itza', 'machu-picchu'],
        cities: ['Ciudad de México', 'Lima', 'Cusco'],
        empireRef: { worldId: 'espana', epochId: 'es-austrias-global' },
        showConquistadores: true,
      },
      {
        id: 'nw-ch3',
        numeral: 'III',
        yearLabel: '1565 – 1778',
        titleEs: 'Galeón de Manila y cuatro virreinatos',
        titleEn: 'Manila Galleon & Four Viceroyalties',
        narrationEs: 'El comercio conecta Sevilla, Veracruz, Acapulco y Manila, articulando la red urbana de Nueva España, Nueva Granada, Perú y Río de la Plata.',
        narrationEn: 'Maritime corridors link Seville, Veracruz, Acapulco, and Manila across two oceans.',
        camera: { lng: -70.0, lat: 10.0, zoom: 2.2, pitch: 20, bearing: 0 },
        workIds: ['el-escorial'],
        cities: ['Bogotá', 'Buenos Aires', 'Manila'],
        empireRef: { worldId: 'espana', epochId: 'es-borbones-virreinatos' },
        showConquistadores: true,
      },
    ],
  },
  {
    id: 'al-andalus-magreb',
    code: 'MUNDO IV',
    titleEs: 'Al-Ándalus y Magreb',
    titleEn: 'Al-Andalus & Maghreb',
    subtitleEs: 'Córdoba, Granada, Fez, Marrakech, Rabat y el eje sahariano',
    subtitleEn: 'Córdoba, Granada, Fez, Marrakech, Rabat & the Sahara',
    spanLabel: '711 – 2026',
    accent: '#2ea078',
    heroImage: 'assets/works/kutubiyya.jpg',
    audioScene: 'era-medieval',
    regionsEs: ['Andalucía', 'Fez y Mequinez', 'Marrakech y Atlas', 'Rabat y Sáhara Occidental'],
    chapters: [
      {
        id: 'am-ch1',
        numeral: 'I',
        yearLabel: '785 – 1031',
        titleEs: 'Córdoba y Fez: dos orillas del saber',
        titleEn: 'Córdoba & Fez: Twin Capitals of Learning',
        narrationEs: 'Mientras la Mezquita de Córdoba ensaya el doble arco bícromo, los idrisíes fundan Fez y Al-Qarawiyyin (859).',
        narrationEn: 'While Córdoba develops double-tiered arches, the Idrisids found Fez and Al-Qarawiyyin (859).',
        camera: { lng: -5.2, lat: 36.2, zoom: 5.1, pitch: 38, bearing: -4 },
        workIds: ['mezquita-cordoba', 'qarawiyyin', 'volubilis'],
        cities: ['Córdoba', 'Fez', 'Volubilis'],
        empireRef: { worldId: 'al-andalus', epochId: 'al-andalus-st-2' },
      },
      {
        id: 'am-ch2',
        numeral: 'II',
        yearLabel: '1147 – 1391',
        titleEs: 'Almohades, Meriníes y la Alhambra nazarí',
        titleEn: 'Almohads, Marinids & Nasrid Alhambra',
        narrationEs: 'La geometría pura de la Kutubiyya y la Torre Hassan dialoga con las yeserías, mocárabes y patios de agua de la Alhambra.',
        narrationEn: 'Almohad stone rigor meets Nasrid stucco, muqarnas, and water courts.',
        camera: { lng: -6.3, lat: 34.0, zoom: 4.9, pitch: 40, bearing: -6 },
        workIds: ['kutubiyya', 'torre-hassan', 'alhambra'],
        cities: ['Marrakech', 'Rabat', 'Granada'],
        empireRef: { worldId: 'marruecos', epochId: 'ma-almohad-1195' },
      },
      {
        id: 'am-ch3',
        numeral: 'III',
        yearLabel: '1578 – 2026',
        titleEs: 'Edad de Oro saadí, eje sahariano y modernidad',
        titleEn: 'Saadian Zenith, Sahara Axis & Modern Morocco',
        narrationEs: 'De Ahmad al-Mansur y Moulay Ismail (Sáhara Occidental, Touat, Tinduf, Béchar, Bilad Chinguetti y Senegal) hasta la Mezquita Hassan II sobre el Atlántico.',
        narrationEn: 'From Ahmad al-Mansur and Moulay Ismail across the western Sahara to Hassan II Mosque.',
        camera: { lng: -8.8, lat: 27.5, zoom: 3.6, pitch: 34, bearing: 2 },
        workIds: ['bab-mansour', 'hassan-ii', 'ait-benhaddou'],
        cities: ['Mequinez', 'Casablanca', 'El Aaiún'],
        empireRef: { worldId: 'marruecos', epochId: 'ma-saadi-1591' },
      },
    ],
  },
  {
    id: 'europa-moderna',
    code: 'MUNDO V',
    titleEs: 'Europa Moderna',
    titleEn: 'Modern Europe',
    subtitleEs: 'Hierro, vidrio, vanguardias y Movimiento Moderno',
    subtitleEn: 'Iron, Glass, Avant-Garde & Modern Movement',
    spanLabel: '1851 – 2026',
    accent: '#9bb5d6',
    heroImage: 'assets/works/big-ben.jpg',
    audioScene: 'era-modern',
    regionsEs: ['París e Île-de-France', 'Alemania / Bauhaus', 'Barcelona y Bilbao', 'Norte de Europa'],
    chapters: [
      {
        id: 'eu-ch1',
        numeral: 'I',
        yearLabel: '1851 – 1900',
        titleEs: 'Revolución industrial: hierro, vidrio y ciudad',
        titleEn: 'Industrial Iron & Glass',
        narrationEs: 'Crystal Palace, Torre Eiffel y los grandes mercados europeos inauguran la prefabricación, las luces libres y la estética de la ingeniería.',
        narrationEn: 'Crystal Palace and the Eiffel Tower launch industrial prefabrication and open spans.',
        camera: { lng: 2.3, lat: 49.4, zoom: 4.8, pitch: 36, bearing: 0 },
        workIds: ['crystal-palace', 'torre-eiffel', 'notre-dame'],
        cities: ['Londres', 'París'],
        empireRef: { worldId: 'francia', epochId: 'fr-1885' },
      },
      {
        id: 'eu-ch2',
        numeral: 'II',
        yearLabel: '1925 – 1955',
        titleEs: 'Los Maestros del Movimiento Moderno',
        titleEn: 'Masters of the Modern Movement',
        narrationEs: 'Villa Savoye, Pabellón de Barcelona, Bauhaus Dessau, Ronchamp y Villa Mairea definen el espacio fluido, la planta libre y la luz esculpida.',
        narrationEn: 'Villa Savoye, Barcelona Pavilion, Bauhaus, and Ronchamp transform modern space.',
        camera: { lng: 6.5, lat: 47.6, zoom: 4.4, pitch: 36, bearing: -4 },
        workIds: ['villa-savoye', 'pabellon-barcelona', 'bauhaus-dessau', 'ronchamp', 'villa-mairea'],
        cities: ['Poissy', 'Barcelona', 'Dessau', 'Ronchamp'],
      },
      {
        id: 'eu-ch3',
        numeral: 'III',
        yearLabel: '1997 – 2026',
        titleEs: 'Regeneración urbana y museo icónico',
        titleEn: 'Contemporary Urban Renewal',
        narrationEs: 'El Museo Guggenheim de Bilbao simboliza la arquitectura contemporánea digital como motor de transformación de ciudades posindustriales.',
        narrationEn: 'Frank Gehry’s Guggenheim Bilbao sparks contemporary urban regeneration.',
        camera: { lng: -2.93, lat: 43.26, zoom: 5.5, pitch: 40, bearing: -8 },
        workIds: ['guggenheim-bilbao', 'sagrada-familia'],
        cities: ['Bilbao', 'Barcelona'],
      },
    ],
  },
];

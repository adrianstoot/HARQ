import type { WorkItem } from '@/types/harq';
import sacredPhotos from './sacredPhotos.json';

/**
 * 24 New Emblematic Sacred Architecture Works worldwide (NO 3D — high-resolution cards, architects,
 * historical specs, verified coordinates, and free-license Wikimedia Commons photography).
 * Kept strictly `isMandatoryRecognition: false` so the mandatory exam count (143) remains intact.
 * Avoids Roma (11), Vaticano (3), Rabat (18) and existing catalog records (Sheikh Zayed, Konark,
 * Shwedagon, Harmandir Sahib) to maintain strictly one card per monument.
 */

const P = sacredPhotos as Record<string, { image?: string; author?: string; license?: string; title?: string }>;

function s(
  id: string,
  numberCode: string,
  titleEs: string,
  titleEn: string,
  architect: string,
  eraId: WorkItem['eraId'],
  dateEs: string,
  yearSort: number,
  cityEs: string,
  countryEs: string,
  countryCode: string,
  lat: number,
  lng: number,
  typologyEs: string,
  dimensionsEs: string,
  materialsEs: string,
  summaryEs: string,
  highlightEs: string,
  unescoYear?: number,
): WorkItem {
  const photo = P[id];
  const img = photo?.image ?? 'assets/works/parthenon.jpg';
  const coordStr = `${Math.abs(lat).toFixed(4)}°${lat >= 0 ? 'N' : 'S'} · ${Math.abs(lng).toFixed(4)}°${lng >= 0 ? 'E' : 'O'}`;
  return {
    id,
    numberCode,
    title: { es: titleEs, en: titleEn },
    architect: { es: architect, en: architect },
    volume: yearSort >= 1780 ? 'VOL2' : 'VOL1',
    eraId,
    category: 'sacred',
    syllabusTopic: { es: `Arquitectura sagrada mundial · ${typologyEs}`, en: `World sacred architecture · ${typologyEs}` },
    dateLabel: { es: dateEs, en: dateEs },
    yearSort,
    location: { es: `${cityEs}, ${countryEs}`, en: `${cityEs}, ${countryEs}` },
    country: { es: countryEs, en: countryEs },
    countryCode,
    city: { es: cityEs, en: cityEs },
    lat,
    lng,
    coordinates: coordStr,
    typology: { es: typologyEs, en: typologyEs },
    dimensions: { es: dimensionsEs, en: dimensionsEs },
    materials: { es: materialsEs, en: materialsEs },
    image: img,
    hasInteractive3D: false,
    isMandatoryRecognition: false,
    unescoYear,
    summary: { es: summaryEs, en: summaryEs },
    highlights: [{ es: highlightEs, en: highlightEs }],
    sources: [
      `Archivo HARQ · Arquitectura Sagrada Mundial`,
      photo?.author ? `${photo.author} · ${photo.license ?? 'CC'} · Wikimedia Commons` : 'Wikimedia Commons (CC)',
    ],
  };
}

export const SACRED_WORKS: WorkItem[] = [
  // ── 8 CATEDRALES EMBLEMÁTICAS ──
  s(
    'catedral-colonia', 'S01', 'Catedral de Colonia (Kölner Dom)', 'Cologne Cathedral',
    'Gerhard von Rile · Ernst Friedrich Zwirner', 'edad-media', '1248 – 1880', 1248,
    'Colonia', 'Alemania', 'DE', 50.9413, 6.9583, 'Catedral gótica',
    'Torres 157,4 m · Long. 144,6 m · Nave 43,3 m', 'Sillería de traquita, arenisca y basalto',
    'Catedral gótica de cinco naves con fachada occidental de doble aguja; paradigma del neogótico decimonónico al completarse según planos medievales originales.',
    'Sus agujas de 157 m fueron el edificio más alto del mundo entre 1880 y 1884.', 1996,
  ),
  s(
    'catedral-reims', 'S02', 'Catedral de Notre-Dame de Reims', 'Reims Cathedral',
    "Jean d'Orbais · Jean-le-Loup · Bernard de Soissons", 'edad-media', '1211 – 1311', 1211,
    'Reims', 'Francia', 'FR', 49.2539, 4.0342, 'Catedral gótica clásica',
    'Long. 149 m · Bóveda 38 m · Torres 81,5 m', 'Piedra caliza de Champaña y vidrieras',
    'Sede de coronación de los reyes de Francia; destaca por la unidad estilística de sus portales abocinados, arbotantes escalonados y más de 2.300 estatuas.',
    'Su rosetón occidental y las galerías de reyes marcan el apogeo del gótico radiante.', 1991,
  ),
  s(
    'catedral-milan', 'S03', 'Duomo de Milán', 'Milan Cathedral',
    'Simone da Orsenigo · Nicolás de Bonaventura', 'edad-media', '1386 – 1965', 1386,
    'Milán', 'Italia', 'IT', 45.4642, 9.1900, 'Catedral gótica tardía',
    'Long. 158,6 m · Ancho 93 m · Aguja 108,5 m', 'Mármol blanco-rosado de Candoglia',
    'Mayor catedral gótica de Italia, famosa por su bosque de 135 pináculos y más de 3.400 esculturas sobre cinco naves de gran altura.',
    'Sus proporciones fueron debatidas en congresos internacionales de maestros en 1399 (ad triangulum vs ad quadratum).',
  ),
  s(
    'catedral-burgos', 'S04', 'Catedral de Santa María de Burgos', 'Burgos Cathedral',
    'Maestro Enrique · Juan de Colonia · Simón de Colonia', 'edad-media', '1221 – 1567', 1221,
    'Burgos', 'España', 'ES', 42.3408, -3.7044, 'Catedral gótica',
    'Long. 84 m · Agujas 84 m · Cimborrio 54 m', 'Piedra caliza blanca de Hontoria',
    'Obra maestra del gótico hispano con influencias francesas y alemanas, enriquecida por la capilla del Condestable y el cimborrio estrellado renacentista.',
    'Única catedral española declarada Patrimonio Mundial de forma independiente.', 1984,
  ),
  s(
    'catedral-sevilla', 'S05', 'Catedral de Sevilla y Giralda', 'Seville Cathedral & Giralda',
    'Alonso Martínez · Juan Gil de Hontañón · Hernán Ruiz II', 'edad-media', '1401 – 1507', 1401,
    'Sevilla', 'España', 'ES', 37.3861, -5.9926, 'Catedral gótica sobre aljama',
    'Sup. 11.520 m² · Nave 42 m · Giralda 104,1 m', 'Piedra caliza, ladrillo y mármol reutilizado',
    'Mayor templo gótico en superficie del mundo, erigido sobre la planta rectangular de la mezquita almohade cuyos patios y alminar (Giralda) conserva integrados.',
    'El remate renacentista de Hernán Ruiz II corona el alminar almohade con un cuerpo de campanas.', 1987,
  ),
  s(
    'catedral-toledo', 'S06', 'Catedral Primada de Toledo', 'Toledo Cathedral',
    'Maestro Martín · Petrus Petri · Narciso Tomé', 'edad-media', '1226 – 1493', 1226,
    'Toledo', 'España', 'ES', 39.8571, -4.0236, 'Catedral gótica',
    'Long. 120 m · Ancho 59 m · Torre 92 m', 'Granito de Toledo y caliza de Olihuelas',
    'Cumbre del gótico español de cinco naves con doble girola escalonada inspirada en Bourges y Le Mans, y el célebre Transparente barroco de iluminación cenital.',
    'La doble girola resuelve con triángulos y rectángulos alternos la curvatura del ábside.',
  ),
  s(
    'catedral-leon', 'S07', 'Catedral de Santa María de Regla de León', 'León Cathedral',
    'Maestro Enrique · Juan Pérez', 'edad-media', '1255 – 1301', 1255,
    'León', 'España', 'ES', 42.5994, -5.5666, 'Catedral gótica radiante',
    'Long. 90 m · Altura 30 m · 1.800 m² de vidrieras', 'Piedra arenisca dorada y vidrio emplomado',
    'Célebre por desmaterializar sus muros perimetrales sustituyendo la mampostería por cerca de 1.800 m² de vidrieras policromadas.',
    'Su sistema de arbotantes y contrafuertes libera por completo el triforio acristalado.',
  ),
  s(
    'catedral-san-pablo-londres', 'S08', 'Catedral de San Pablo de Londres', "St Paul's Cathedral",
    'Sir Christopher Wren', 'barroco', '1675 – 1710', 1675,
    'Londres', 'Reino Unido', 'GB', 51.5138, -0.0984, 'Catedral barroca clásica',
    'Altura total 111 m · Cúpula int. Ø 34 m', 'Piedra de Portland, plomo y hierro',
    'Reconstrucción tras el Gran Incendio de 1666. Wren diseñó una cúpula de triple cáscara con cono intermedio de ladrillo que sostiene la linterna de 850 toneladas.',
    'Su solución estructural de triple cáscara concilia la escala interior y el perfil urbano.',
  ),

  // ── 5 MEZQUITAS EMBLEMÁTICAS NUEVAS (Sheikh Zayed ya existe en catálogo) ──
  s(
    'gran-mezquita-kairouan', 'S09', 'Gran Mezquita de Kairuán (Uqba)', 'Great Mosque of Kairouan',
    'Uqba ibn Nafi · Dinastía Aglabí', 'edad-media', '670 – 836', 836,
    'Kairuán', 'Túnez', 'TN', 35.6814, 10.1040, 'Mezquita hipóstila fortificada',
    'Recinto 135 × 80 m · Alminar 31,5 m', 'Ladrillo, piedra y fustes romanos reutilizados',
    'Arquetipo de las mezquitas del Magreb y Al-Ándalus: gran patio porticado con reloj de sol, sala hipóstila de 17 naves y alminar prismático escalonado en tres cuerpos.',
    'Reúne más de 400 columnas antiguas de Cartago y otras urbes romanas.', 1988,
  ),
  s(
    'mezquita-badshahi', 'S10', 'Mezquita Badshahi de Lahore', 'Badshahi Mosque',
    'Muzaffar Husain (encargo de Aurangzeb)', 'barroco', '1671 – 1673', 1671,
    'Lahore', 'Pakistán', 'PK', 31.5880, 74.3109, 'Mezquita imperial mogol',
    'Patio 278.784 pies² · Alminares 53,8 m', 'Arenisca roja de Jaipur y mármol blanco',
    'Obra cumbre de la arquitectura mogol tardía: fachada tripartita de arcos polilobulados, tres cúpulas bulbosas de mármol y cuatro alminares octogonales en esquina.',
    'Fue la mezquita más grande del mundo durante más de tres siglos (1673–1986).',
  ),
  s(
    'mezquita-al-haram', 'S11', 'Masjid al-Haram (La Meca)', 'Masjid al-Haram',
    'Ampliaciones históricas omeyas, abasíes, otomanas y contemporáneas', 'edad-media', '638 – s. XXI', 638,
    'La Meca', 'Arabia Saudí', 'SA', 21.4225, 39.8262, 'Complejo sagrado islámico',
    'Kaaba 15 × 12,8 × 10,7 m · Recinto >350.000 m²', 'Granito local, mármol blanco termorreflectante',
    'Principal santuario del islam, organizado de forma radial en torno a la Kaaba cúbica; sus sucesivas ampliaciones concilian pórticos otomanos de cúpulas y terrazas modernas.',
    'El mármol de Tasos del patio refleja la radiación solar para permitir el tránsito descalzo.',
  ),
  s(
    'mezquita-al-aqsa', 'S12', 'Mezquita de Al-Aqsa', 'Al-Aqsa Mosque',
    'Abd al-Malik · Al-Walid I', 'edad-media', '705 d.C. (reconstr. s. XI)', 705,
    'Jerusalén', 'Jerusalén', 'PS', 31.7761, 35.2358, 'Mezquita congregacional',
    'Long. 83 m · Ancho 56 m · 7 naves', 'Sillería calcárea, mármol y cúpula de plomo',
    'Tercer lugar sagrado del islam en la Explanada de las Mezquitas (Haram al-Sharif), reconstruida tras los terremotos del siglo XI con arquerías fatimíes y cúpula de plata/plomo.',
    'Eje meridional alineado con la Cúpula de la Roca a través de la gran plataforma.',
  ),
  s(
    'mezquita-ibn-tulun', 'S13', 'Mezquita de Ibn Tulun', 'Mosque of Ibn Tulun',
    'Ahmad ibn Tulun (tradición de Samarra)', 'edad-media', '876 – 879', 876,
    'El Cairo', 'Egipto', 'EG', 30.0286, 31.2494, 'Mezquita hipóstila abasí',
    'Recinto 122 × 140 m · Patio 92 × 92 m', 'Ladrillo cocido enlucido con estuco tallado',
    'La mezquita más antigua de El Cairo que conserva su traza original: arcos apuntados sobre robustos pilares de ladrillo y un alminar único con rampa helicoidal exterior.',
    'Las ziyadas (recintos exteriores perimetrales) amortiguan el ruido urbano.', 1979,
  ),

  // ── 6 SINAGOGAS EMBLEMÁTICAS ──
  s(
    'sinagoga-santa-maria-blanca', 'S15', 'Sinagoga de Santa María la Blanca', 'Santa María la Blanca Synagogue',
    'Maestros alarifes almohades (encargo judío de Toledo)', 'edad-media', 'c. 1180', 1180,
    'Toledo', 'España', 'ES', 39.8568, -4.0303, 'Sinagoga mudéjar',
    '5 naves · 28 pilares octogonales', 'Ladrillo, yesería tallada y alfarje de madera',
    'Una de las sinagogas medievales más antiguas de Europa en pie: interior hipóstilo de luz filtrada, pilares octogonales, arcos de herradura y capiteles de piñas y volutas.',
    'Refleja la transferencia directa de técnicas constructivas almohades a Toledo.',
  ),
  s(
    'sinagoga-del-transito', 'S16', 'Sinagoga del Tránsito', 'Synagogue of El Tránsito',
    'Samuel ha-Leví (alarifes mudéjares)', 'edad-media', '1357 – 1363', 1357,
    'Toledo', 'España', 'ES', 39.8558, -4.0294, 'Sinagoga mudéjar palatina',
    'Sala única 23 × 9,5 m · Alt. 17 m', 'Ladrillo, yeserías policromadas y artesonado de cedro',
    'Gran sala diáfana sin columnas cubierta por armadura de par y nudillo mudéjar con atauriques, celosías translúcidas e inscripciones epigráficas hebreas y árabes.',
    'El muro de la hejal alcanza la máxima riqueza ornamental del mudéjar toledano.',
  ),
  s(
    'sinagoga-dohany', 'S17', 'Gran Sinagoga de la calle Dohány', 'Dohány Street Synagogue',
    'Ludwig Förster · Frigyes Feszl', 'industrial-vanguardias', '1854 – 1859', 1859,
    'Budapest', 'Hungría', 'HU', 47.4959, 19.0606, 'Sinagoga neomorisca',
    'Capacidad ~3.000 plazas · Torres 43,6 m', 'Ladrillo policromado, terracota y hierro fundido',
    'Mayor sinagoga de Europa: combina estructura de hierro de tres naves con repertorio neomorisco inspirado en la Alhambra y el norte de África.',
    'Sus columnas interiores esbeltas de hierro permiten amplias galerías de doble piso.',
  ),
  s(
    'sinagoga-vieja-nueva-praga', 'S18', 'Sinagoga Vieja-Nueva (Staronová)', 'Old-New Synagogue',
    'Taller gótico temprano de Bohemia', 'edad-media', 'c. 1270', 1270,
    'Praga', 'Chequia', 'CZ', 50.0901, 14.4186, 'Sinagoga gótica temprana',
    '2 naves · Bóvedas de 5 nervios', 'Sillería de piedra y ladrillo en hastiales',
    'La sinagoga activa más antigua de Europa; destaca por sus bóvedas góticas quinquepartitas concebidas con cinco nervios para evitar formar una cruz en planta.',
    'Conserva el bimá central delimitado por reja gótica de hierro forjado.',
  ),
  s(
    'sinagoga-bevis-marks', 'S19', 'Sinagoga de Bevis Marks', 'Bevis Marks Synagogue',
    'Joseph Avis (carpintero cuáquero)', 'barroco', '1701', 1701,
    'Londres', 'Reino Unido', 'GB', 51.5142, -0.0793, 'Sinagoga sefardí clásica',
    'Planta 24 × 15 m · Luz por 26 ventanales', 'Ladrillo, madera de roble y candelabros de bronce',
    'Sinagoga en uso ininterrumpido más antigua del Reino Unido, modelada sobre la Sinagoga Portuguesa de Ámsterdam con proporciones clásicas y tribunas de madera.',
    'Fue iluminada únicamente con velas de cera durante siglos; conserva parte de la araña original.',
  ),
  s(
    'sinagoga-touro', 'S20', 'Sinagoga Touro', 'Touro Synagogue',
    'Peter Harrison', 'barroco', '1759 – 1763', 1763,
    'Newport', 'Estados Unidos', 'US', 41.4894, -71.3121, 'Sinagoga georgiana palladiana',
    'Sala 12 × 11 m · 12 columnas dóricas/jónicas', 'Ladrillo estucado y madera pintada',
    'Sinagoga más antigua de América del Norte en pie. Aúna fachada georgiana discreta con un interior palladiano sostenido por doce columnas simbólicas de las doce tribus.',
    'Ejemplo sobresaliente de arquitectura clásica adaptada a la liturgia sefardí.',
  ),

  // ── 5 TEMPLOS HINDÚES NUEVOS (Konark, Shwedagon y Harmandir Sahib ya existen en catálogo) ──
  s(
    'brihadisvara-thanjavur', 'S21', 'Templo Brihadisvara de Thanjavur', 'Brihadisvara Temple',
    'Encargo de Raja Raja Chola I', 'edad-media', '1003 – 1010', 1010,
    'Thanjavur', 'India', 'IN', 10.7828, 79.1318, 'Templo hindú dravídico',
    'Vimana 66 m · Piedra apical ~80 t', 'Granito macizo sin mortero',
    'Obra suprema de la dinastía Chola: torre piramidal escalonada (vimana) levantada enteramente en granito encajado en seco y coronada por una gran cúpula monolítica.',
    'La sombra de su vimana se proyecta minimizando el contacto con la base en el cenit.', 1987,
  ),
  s(
    'meenakshi-madurai', 'S22', 'Templo Meenakshi Amman', 'Meenakshi Temple',
    'Dinastía Pandya · Dinastía Nayak', 'renacimiento', 's. XVI – XVII (origen s. XII)', 1623,
    'Madurai', 'India', 'IN', 9.9195, 78.1193, 'Complejo hindú dravídico',
    '14 gopurams · Altura máx. 52 m · 1000 pilares', 'Granito, ladrillo y escultura en estuco policromado',
    'Ciudad-templo amurallada con 14 gigantescas torres-puerta (gopurams) cubiertas de miles de esculturas policromadas y el célebre Salón de los Mil Pilares.',
    'Organiza todo el trazado urbano histórico concéntrico de Madurai.',
  ),
  s(
    'kandariya-mahadeva', 'S23', 'Templo Kandariya Mahadeva', 'Kandariya Mahadeva Temple',
    'Dinastía Chandela', 'edad-media', 'c. 1030', 1030,
    'Khajuraho', 'India', 'IN', 24.8531, 79.9197, 'Templo hindú nagara',
    'Altura 31 m · Base 30,5 × 20 m · 84 urushringas', 'Arenisca dorada sin mortero',
    'Cúspide del estilo nagara en Khajuraho: su torre (shikhara) emerge como un macizo montañoso de 84 miniaturas escalonadas en alusión al monte cósmico Meru.',
    'Su secuencia axial asciende progresivamente hasta el sancta sanctorum (garbhagriha).', 1986,
  ),
  s(
    'kailasa-ellora', 'S25', 'Templo Kailasa (Cueva 16, Ellora)', 'Kailasa Temple, Ellora',
    'Krishna I (Dinastía Rashtrakuta)', 'edad-media', 'c. 757 – 783', 757,
    'Ellora', 'India', 'IN', 20.0238, 75.1791, 'Templo monolítico excavado',
    'Patio 81 × 47 m · Alt. 32 m · 400.000 t extraídas', 'Basalto volcánico macizo tallado in situ',
    'Proeza absoluta de arquitectura sustractiva: tallado de arriba abajo a partir de un único bloque rocoso de basalto excavando un foso perimetral en el acantilado.',
    'No se añadió una sola piedra: toda la estructura, elefantes y relieves son un solo monolito.', 1983,
  ),
  s(
    'prambanan', 'S27', 'Conjunto de Prambanan', 'Prambanan Temple Compounds',
    'Rakai Pikatan (Dinastía Mataram)', 'edad-media', 'c. 850', 850,
    'Yogyakarta (Java)', 'Indonesia', 'ID', -7.7520, 110.4915, 'Conjunto hindú javanés',
    'Templo de Shiva 47 m · 240 templos originales', 'Piedra volcánica andesita sin mortero',
    'Mayor complejo hindú de Indonesia, compuesto por tres recintos concéntricos dedicados a la Trimurti (Shiva, Vishnu y Brahma) con relieves continuos del Ramayana.',
    'Su geometría vertical escalonada dialoga con el paisaje volcánico del Merapi.', 1991,
  ),
];

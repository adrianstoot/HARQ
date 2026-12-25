import type { EraId } from '@/types/harq';

export type HarteTipo = 'pintura' | 'escultura' | 'mosaico' | 'vidriera' | 'artes-aplicadas';
export type HarteCerteza = 'documentada' | 'atribuida' | 'discutida' | 'anonimo';

export interface HarteImagen {
  ruta: string;
  autor: string;
  licencia: string;
  fuente: string;
}

export interface HarteItem {
  id: string;
  tipo: HarteTipo;
  nombreEs: string;
  nombreEn: string;
  autor: {
    nombre: string;
    perfilCodexId: string | null;
    certeza: HarteCerteza;
  };
  fechas: {
    texto: string;
    certeza: string;
  };
  tecnica: string;
  soporteMaterial: string;
  dimensiones: string | null;
  movimientoEpoca: string;
  eraId: EraId;
  ubicacionOriginal: {
    obraArquitecturaId: string | null;
    obraEtiqueta?: string;
    ciudadId: string | null;
  };
  conservacionActual: {
    institucion: string;
    ciudad: string;
    coordenadas: [number, number] | null;
  };
  descripcion: string;
  iconografiaConceptos: string[];
  imagenes: HarteImagen[];
  fuentes: { nombre: string; url: string }[];
  pendientes: string[];
}

/**
 * Catálogo inicial de HARTE (pintura, escultura, mosaico, vidriera y artes aplicadas),
 * separado de Arquitectura pero con enlaces cruzados bidireccionales hacia obras y Códice.
 * 10 imágenes reales CC0 locales (Cleveland Museum of Art Open Access API); las 12 piezas
 * canónicas enlazadas a edificios se documentan con fuentes de museo (sin Wikipedia) y
 * marcan honestamente la imagen libre pendiente de descarga local.
 */
export const HARTE_CATALOG: HarteItem[] = [
  // ── GRECIA CLÁSICA & HELENISMO (enlaces directos a Arquitectura) ───────────
  {
    id: 'friso-panateneas',
    tipo: 'escultura',
    nombreEs: 'Friso de las Panateneas',
    nombreEn: 'Parthenon Frieze',
    autor: { nombre: 'Fidias (dirección del programa) y taller', perfilCodexId: 'ictino-calicrates', certeza: 'atribuida' },
    fechas: { texto: 'c. 443–438 a. C.', certeza: 'documentada' },
    tecnica: 'Bajorrelieve continuo tallado',
    soporteMaterial: 'Mármol pentélico',
    dimensiones: 'Aprox. 160 m de longitud × 1 m de altura',
    movimientoEpoca: 'Clasicismo pleno griego',
    eraId: 'grecia',
    ubicacionOriginal: { obraArquitecturaId: 'partenon', obraEtiqueta: 'Partenón (muro exterior de la cella)', ciudadId: 'atenas' },
    conservacionActual: { institucion: 'Museo de la Acrópolis / British Museum / Louvre', ciudad: 'Atenas · Londres · París', coordenadas: null },
    descripcion: 'Relieve continuo jónico dispuesto en lo alto del muro exterior de la cella dórica del Partenón. Representa la procesión cívica y sagrada de las Grandes Panateneas —jinetes, ancianos, portadores de ofrendas y entrega del peplo— con modulación de profundidad para compensar la visión oblicua desde el peristilo.',
    iconografiaConceptos: ['procesión cívica', 'corrección óptica', 'síntesis dórico-jónica', 'relieve narrativo'],
    imagenes: [],
    fuentes: [
      { nombre: 'Acropolis Museum — The Parthenon Frieze', url: 'https://www.theacropolismuseum.gr/en/parthenon-frieze' },
      { nombre: 'British Museum — Parthenon Sculptures', url: 'https://www.britishmuseum.org/about-us/british-museum-story/contested-objects-collection/parthenon-sculptures' },
    ],
    pendientes: ['Imagen libre verificada de alta resolución pendiente de descarga local'],
  },
  {
    id: 'metopas-partenon',
    tipo: 'escultura',
    nombreEs: 'Metopas del Partenón',
    nombreEn: 'Parthenon Metopes',
    autor: { nombre: 'Taller de Fidias (varias manos)', perfilCodexId: 'ictino-calicrates', certeza: 'atribuida' },
    fechas: { texto: 'c. 447–442 a. C.', certeza: 'documentada' },
    tecnica: 'Altorrelieve pétreo',
    soporteMaterial: 'Mármol pentélico (originalmente policromado)',
    dimensiones: '92 paneles aprox. de 1,20 × 1,25 m',
    movimientoEpoca: 'Clasicismo pleno griego',
    eraId: 'grecia',
    ubicacionOriginal: { obraArquitecturaId: 'partenon', obraEtiqueta: 'Partenón (friso dórico exterior)', ciudadId: 'atenas' },
    conservacionActual: { institucion: 'Museo de la Acrópolis / British Museum', ciudad: 'Atenas · Londres', coordenadas: null },
    descripcion: 'Noventa y dos placas de altorrelieve distribuidas en el entablamento dórico exterior que enfrentan el orden y la razón frente a la desmesura: Gigantomaquia (este), Amazonomaquia (oeste), Iliupersis (norte) y Centauromaquia (sur).',
    iconografiaConceptos: ['logos frente a hybris', 'orden dórico', 'policromía antigua', 'ritmo metopa-triglifo'],
    imagenes: [],
    fuentes: [
      { nombre: 'Acropolis Museum — Parthenon Metopes', url: 'https://www.theacropolismuseum.gr/en/parthenon-metopes' },
    ],
    pendientes: ['Imagen libre verificada pendiente de descarga local'],
  },
  {
    id: 'apollo-sauroktonos-cleveland',
    tipo: 'escultura',
    nombreEs: 'Apolo Sauróctono (Apolo de Cleveland)',
    nombreEn: 'The Cleveland Apollo (Apollo Sauroktonos)',
    autor: { nombre: 'Praxíteles (atribución discutida · original griego o copia temprana)', perfilCodexId: null, certeza: 'discutida' },
    fechas: { texto: 'c. 350–200 a. C.', certeza: 'discutida' },
    tecnica: 'Fundición en bronce a la cera perdida',
    soporteMaterial: 'Bronce con incrustaciones de cobre y piedra',
    dimensiones: '150 × 50,3 × 66,8 cm (base 0,5 × 47,3 × 40,7 cm · CMA)',
    movimientoEpoca: 'Clasicismo tardío / Helenismo temprano',
    eraId: 'grecia',
    ubicacionOriginal: { obraArquitecturaId: null, ciudadId: null },
    conservacionActual: { institucion: 'Cleveland Museum of Art', ciudad: 'Cleveland, EE. UU.', coordenadas: null },
    descripcion: 'Figura en bronce asociada al tipo iconográfico del Apolo Sauróctono de Praxíteles: contrapposto acentuado y curva praxiteliana que desplazan el peso hacia un tronco de árbol externo, ejemplificando la transición desde el equilibrio severo hacia la gracilidad del siglo IV a. C.',
    iconografiaConceptos: ['contrapposto', 'curva praxiteliana', 'bronce a la cera perdida', 'atribución discutida'],
    imagenes: [
      {
        ruta: 'assets/harte/cma-apollo-sauroctonos.jpg',
        autor: 'Cleveland Museum of Art Open Access',
        licencia: 'CC0 Public Domain',
        fuente: 'https://www.clevelandart.org/art/2004.30',
      },
    ],
    fuentes: [
      { nombre: 'Cleveland Museum of Art — The Cleveland Apollo', url: 'https://www.clevelandart.org/art/2004.30' },
    ],
    pendientes: [],
  },
  {
    id: 'auriga-delfos',
    tipo: 'escultura',
    nombreEs: 'Auriga de Delfos',
    nombreEn: 'Charioteer of Delphi',
    autor: { nombre: 'Atribuido a Sótalas o Pitágoras de Regio (discutido)', perfilCodexId: null, certeza: 'discutida' },
    fechas: { texto: 'c. 478–474 a. C.', certeza: 'atribuida' },
    tecnica: 'Fundición hueca en bronce por piezas',
    soporteMaterial: 'Bronce, ojos de vidrio/piedra, cinta de plata y cobre',
    dimensiones: '1,80 m de altura',
    movimientoEpoca: 'Estilo severo griego',
    eraId: 'grecia',
    ubicacionOriginal: { obraArquitecturaId: null, obraEtiqueta: 'Santuario de Apolo en Delfos (exvoto de Polizalos)', ciudadId: null },
    conservacionActual: { institucion: 'Museo Arqueológico de Delfos', ciudad: 'Delfos, Grecia', coordenadas: null },
    descripcion: 'Única figura conservada del grupo de cuadriga dedicado en el santuario de Apolo. Los pliegues acanalados de la túnica evocan el fuste dórico y condensan la contención expresiva (ethos) del paso del arcaísmo al clasicismo.',
    iconografiaConceptos: ['estilo severo', 'ethos clásico', 'paralelo con fuste dórico', 'bronce hueco'],
    imagenes: [],
    fuentes: [
      { nombre: 'Ministry of Culture of Greece — Archaeological Museum of Delphi', url: 'https://odysseus.culture.gr/h/4/eh41.jsp?obj_id=4681' },
    ],
    pendientes: ['Imagen libre verificada pendiente de descarga local', 'Confirmar si se incorpora ficha arquitectónica del Santuario de Delfos'],
  },
  {
    id: 'laocoonte',
    tipo: 'escultura',
    nombreEs: 'Grupo del Laocoonte y sus hijos',
    nombreEn: 'Laocoön and His Sons',
    autor: { nombre: 'Agesandro, Atenodoro y Polidoro de Rodas', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: 'c. s. I a. C. – s. I d. C. (datación debatida)', certeza: 'discutida' },
    tecnica: 'Escultura exenta de varios bloques acoplados',
    soporteMaterial: 'Mármol',
    dimensiones: '2,08 m de altura aprox.',
    movimientoEpoca: 'Helenismo / Roma Imperial',
    eraId: 'grecia',
    ubicacionOriginal: { obraArquitecturaId: null, obraEtiqueta: 'Hallado en 1506 cerca de las Termas de Tito (Roma)', ciudadId: 'roma' },
    conservacionActual: { institucion: 'Museos Vaticanos (Patio Octogonal)', ciudad: 'Ciudad del Vaticano', coordenadas: null },
    descripcion: 'Pieza cardinal de la expresividad helenística y su redescubrimiento renacentista (1506, con Miguel Ángel presente). Su composición piramidal y diagonal influyó decisivamente en el manierismo, el Barroco y el tratado de estética de Lessing.',
    iconografiaConceptos: ['pathos helenístico', 'diagonal barroca', 'descubrimiento 1506', 'restauración histórica'],
    imagenes: [],
    fuentes: [
      { nombre: 'Musei Vaticani — Laocoön', url: 'https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/museo-pio-clementino/Cortile-Ottagono/laocoonte.html' },
    ],
    pendientes: ['Imagen libre verificada pendiente de descarga local'],
  },

  // ── BIZANCIO & EDAD MEDIA (enlaces a San Vital, Chartres, Notre-Dame) ──────
  {
    id: 'mosaicos-san-vital',
    tipo: 'mosaico',
    nombreEs: 'Mosaicos de Justiniano y Teodora en San Vital',
    nombreEn: 'Mosaics of Justinian and Theodora at San Vitale',
    autor: { nombre: 'Talleres imperiales bizantinos', perfilCodexId: null, certeza: 'anonimo' },
    fechas: { texto: 'c. 546–548 d. C.', certeza: 'documentada' },
    tecnica: 'Opus tessellatum con teselas vítreas y pan de oro',
    soporteMaterial: 'Mortero mural, vidrio, oro y nácar',
    dimensiones: null,
    movimientoEpoca: 'Arte bizantino (Primera Edad de Oro)',
    eraId: 'edad-media',
    ubicacionOriginal: { obraArquitecturaId: 'san-vital-ravena', obraEtiqueta: 'Basílica de San Vital (presbiterio)', ciudadId: null },
    conservacionActual: { institucion: 'Basílica de San Vital', ciudad: 'Rávena, Italia', coordenadas: null },
    descripcion: 'Dos paneles frontales en el presbiterio donde la corte de Constantinopla se materializa dentro del espacio octogonal bizantino mediante fondos dorados desmaterializadores, isocefalia y jerarquía cromática púrpura-oro.',
    iconografiaConceptos: ['desmaterialización lumínica', 'isocefalia', 'poder imperial', 'mosaico áureo'],
    imagenes: [],
    fuentes: [
      { nombre: 'Opera di Religione della Diocesi di Ravenna — San Vitale', url: 'https://www.ravennamosaici.it/en/basilica-di-san-vitale/' },
    ],
    pendientes: ['Imagen libre verificada pendiente de descarga local'],
  },
  {
    id: 'vitral-jese-chartres',
    tipo: 'vidriera',
    nombreEs: 'Vitral del Árbol de Jesé de Chartres',
    nombreEn: 'Tree of Jesse Lancet Window, Chartres',
    autor: { nombre: 'Talleres de vidrieros de Chartres', perfilCodexId: null, certeza: 'anonimo' },
    fechas: { texto: 'c. 1145–1155', certeza: 'documentada' },
    tecnica: 'Vidrio emplomado coloreado en masa y grisalla',
    soporteMaterial: 'Vidrio potásico y emplomado de hierro',
    dimensiones: null,
    movimientoEpoca: 'Gótico temprano',
    eraId: 'edad-media',
    ubicacionOriginal: { obraArquitecturaId: 'catedral-chartres', obraEtiqueta: 'Catedral de Chartres (fachada occidental)', ciudadId: null },
    conservacionActual: { institucion: 'Catedral de Notre-Dame de Chartres', ciudad: 'Chartres, Francia', coordenadas: null },
    descripcion: 'Una de las grandes lancetas sobrevivientes del siglo XII, célebre por su azul cobalto profundo. Convierte el muro gótico perforado en una superficie teológica de luz coloreada que estructura la percepción espacial de la nave.',
    iconografiaConceptos: ['lux nova', 'azul de Chartres', 'muro diáfano', 'genealogía bíblica'],
    imagenes: [],
    fuentes: [
      { nombre: 'Centre des monuments nationaux — Cathédrale de Chartres', url: 'https://www.cathedrale-chartres.fr/' },
    ],
    pendientes: ['Imagen libre verificada pendiente de descarga local'],
  },
  {
    id: 'portada-juicio-notre-dame',
    tipo: 'escultura',
    nombreEs: 'Portada del Juicio Final de Notre-Dame',
    nombreEn: 'Portal of the Last Judgment, Notre-Dame de Paris',
    autor: { nombre: 'Maestros escultores de Île-de-France (rest. XIX: Viollet-le-Duc)', perfilCodexId: 'pierre-montreuil', certeza: 'anonimo' },
    fechas: { texto: 'c. 1220–1230 (intervención s. XIX)', certeza: 'documentada' },
    tecnica: 'Escultura monumental adosada en piedra',
    soporteMaterial: 'Piedra caliza luteciana',
    dimensiones: null,
    movimientoEpoca: 'Gótico clásico',
    eraId: 'edad-media',
    ubicacionOriginal: { obraArquitecturaId: 'notre-dame', obraEtiqueta: 'Notre-Dame de París (portada central oeste)', ciudadId: 'paris' },
    conservacionActual: { institucion: 'Catedral de Notre-Dame de París', ciudad: 'París, Francia', coordenadas: null },
    descripcion: 'Tímpano central tripartito que integra programa escatológico y geometría arquitectónica en las arquivoltas apuntadas. Caso paradigmático de relación entre escultura gótica original y reposición decimonónica de estatuas de jambas bajo Viollet-le-Duc.',
    iconografiaConceptos: ['escatología gótica', 'arquivoltas', 'escultura-marco', 'restauración estilística'],
    imagenes: [],
    fuentes: [
      { nombre: 'Notre-Dame de Paris — Le Portail du Jugement dernier', url: 'https://www.notredamedeparis.fr/en/' },
    ],
    pendientes: ['Imagen libre verificada pendiente de descarga local'],
  },

  // ── RENACIMIENTO (enlaces directos a San Pedro / Vaticano) ────────────────
  {
    id: 'boveda-sixtina',
    tipo: 'pintura',
    nombreEs: 'Bóveda y Juicio Final de la Capilla Sixtina',
    nombreEn: 'Sistine Chapel Ceiling & Last Judgment',
    autor: { nombre: 'Miguel Ángel Buonarroti', perfilCodexId: 'miguel-angel', certeza: 'documentada' },
    fechas: { texto: '1508–1512 (bóveda) · 1536–1541 (Juicio Final)', certeza: 'documentada' },
    tecnica: 'Buon fresco sobre enlucido de cal y arena',
    soporteMaterial: 'Bóveda de cañón rebajada y muro testero',
    dimensiones: 'Bóveda aprox. 40 × 13 m',
    movimientoEpoca: 'Alto Renacimiento y Manierismo',
    eraId: 'renacimiento',
    ubicacionOriginal: { obraArquitecturaId: 'san-pedro-vaticano', obraEtiqueta: 'Conjunto Vaticano (enlazado a San Pedro)', ciudadId: 'vaticano' },
    conservacionActual: { institucion: 'Museos Vaticanos · Capilla Sixtina', ciudad: 'Ciudad del Vaticano', coordenadas: null },
    descripcion: 'Cumbre de la integración entre arquitectura fingida (quadratura de marcos marmóreos y pechinas) y anatomía escultórica. Mientras la bóveda ordena la historia bíblica mediante una retícula arquitectónica ilusionista, el Juicio Final disuelve la perspectiva en un torbellino dinámico.',
    iconografiaConceptos: ['arquitectura fingida', 'terribilità', 'anatomía escultórica', 'limpieza de frescos 1980–1994'],
    imagenes: [],
    fuentes: [
      { nombre: 'Musei Vaticani — Sistine Chapel', url: 'https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/cappella-sistina.html' },
    ],
    pendientes: ['Imagen libre verificada pendiente de descarga local', 'Añadir ficha arquitectónica autónoma de la Capilla Sixtina cuando esté investigada'],
  },
  {
    id: 'piedad-vaticano',
    tipo: 'escultura',
    nombreEs: 'Piedad del Vaticano',
    nombreEn: 'Vatican Pietà',
    autor: { nombre: 'Miguel Ángel Buonarroti', perfilCodexId: 'miguel-angel', certeza: 'documentada' },
    fechas: { texto: '1498–1499', certeza: 'documentada' },
    tecnica: 'Talla directa pulida en bloque monolítico',
    soporteMaterial: 'Mármol de Carrara',
    dimensiones: '174 × 195 cm',
    movimientoEpoca: 'Alto Renacimiento',
    eraId: 'renacimiento',
    ubicacionOriginal: { obraArquitecturaId: 'san-pedro-vaticano', obraEtiqueta: 'Basílica de San Pedro del Vaticano', ciudadId: 'vaticano' },
    conservacionActual: { institucion: 'Basílica de San Pedro del Vaticano', ciudad: 'Ciudad del Vaticano', coordenadas: null },
    descripcion: 'Composición piramidal de equilibrio clásico cuya única firma documentada de Miguel Ángel aparece grabada en la banda diagonal de la Virgen. Resuelve el problema geométrico de alojar el cuerpo adulto de Cristo mediante una amplia cascada de paños.',
    iconografiaConceptos: ['composición piramidal', 'mármol de Carrara', 'inscripción firmada', 'proporción clásica'],
    imagenes: [],
    fuentes: [
      { nombre: 'Basilica di San Pietro — Pietà', url: 'https://www.basilicasanpietro.va/en' },
    ],
    pendientes: ['Imagen libre verificada pendiente de descarga local'],
  },
  {
    id: 'escuela-atenas',
    tipo: 'pintura',
    nombreEs: 'La Escuela de Atenas',
    nombreEn: 'The School of Athens',
    autor: { nombre: 'Rafael Sanzio', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: '1509–1511', certeza: 'documentada' },
    tecnica: 'Fresco mural',
    soporteMaterial: 'Muro de la Stanza della Segnatura',
    dimensiones: 'Aprox. 500 × 770 cm',
    movimientoEpoca: 'Alto Renacimiento',
    eraId: 'renacimiento',
    ubicacionOriginal: { obraArquitecturaId: 'san-pedro-vaticano', obraEtiqueta: 'Palacios Vaticanos (diálogo directo con San Pedro de Bramante)', ciudadId: 'vaticano' },
    conservacionActual: { institucion: 'Museos Vaticanos · Stanze di Raffaello', ciudad: 'Ciudad del Vaticano', coordenadas: null },
    descripcion: 'Manifiesto pictórico de la perspectiva lineal renacentista: los filósofos clásicos se ordenan bajo bóvedas de cañón casetonadas inspiradas directamente en la Basílica de Majencio y el proyecto contemporáneo de Bramante para San Pedro.',
    iconografiaConceptos: ['perspectiva lineal', 'espacio bramantesco', 'síntesis filosofía-arquitectura'],
    imagenes: [],
    fuentes: [
      { nombre: 'Musei Vaticani — Room of the Segnatura', url: 'https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/stanze-di-raffaello/stanza-della-segnatura.html' },
    ],
    pendientes: ['Imagen libre verificada pendiente de descarga local'],
  },
  {
    id: 'david-donatello',
    tipo: 'escultura',
    nombreEs: 'David de Donatello',
    nombreEn: 'David by Donatello',
    autor: { nombre: 'Donatello', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: 'c. 1440', certeza: 'atribuida' },
    tecnica: 'Fundición en bronce a la cera perdida',
    soporteMaterial: 'Bronce',
    dimensiones: '158 cm de altura',
    movimientoEpoca: 'Quattrocento (Renacimiento temprano)',
    eraId: 'renacimiento',
    ubicacionOriginal: { obraArquitecturaId: 'santa-maria-fiore', obraEtiqueta: 'Florencia (diálogo con el ciclo cívico de Brunelleschi)', ciudadId: 'florencia' },
    conservacionActual: { institucion: 'Museo Nazionale del Bargello', ciudad: 'Florencia, Italia', coordenadas: null },
    descripcion: 'Primer gran desnudo exento de bronce desde la Antigüedad, recuperando el contrapposto clásico y la autonomía espacial de la escultura respecto al marco arquitectónico gótico.',
    iconografiaConceptos: ['contrapposto', 'desnudo exento', 'bronce renacentista'],
    imagenes: [],
    fuentes: [
      { nombre: 'Musei del Bargello — David of Donatello', url: 'https://www.bargellomusei.beniculturali.it/' },
    ],
    pendientes: ['Imagen libre verificada pendiente de descarga local'],
  },

  // ── SIGLO XIX Y VANGUARDIAS — 9 OBRAS CON IMAGEN REAL CC0 LOCAL (CMA) ──────
  {
    id: 'goya-juan-antonio-cuervo',
    tipo: 'pintura',
    nombreEs: 'Retrato del arquitecto Don Juan Antonio Cuervo',
    nombreEn: 'Portrait of Architect Don Juan Antonio Cuervo',
    autor: { nombre: 'Francisco de Goya', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: '1819', certeza: 'documentada' },
    tecnica: 'Óleo sobre lienzo',
    soporteMaterial: 'Lienzo',
    dimensiones: '120 × 87 cm (sin marco) · CMA',
    movimientoEpoca: 'Neoclasicismo tardío / Romanticismo español',
    eraId: 'industrial-vanguardias',
    ubicacionOriginal: { obraArquitecturaId: null, ciudadId: 'madrid' },
    conservacionActual: { institucion: 'Cleveland Museum of Art', ciudad: 'Cleveland, EE. UU.', coordenadas: null },
    descripcion: 'Retrato de madurez de Goya al director de Arquitectura de la Real Academia de Bellas Artes de San Fernando, sosteniendo compás y plano arquitectónico: documento visual directo de la profesión del arquitecto en el tránsito ilustrado-romántico.',
    iconografiaConceptos: ['arquitecto retratado', 'compás y plano', 'Academia de San Fernando'],
    imagenes: [
      {
        ruta: 'assets/harte/cma-goya-cuervo.jpg',
        autor: 'Cleveland Museum of Art Open Access',
        licencia: 'CC0 Public Domain',
        fuente: 'https://www.clevelandart.org/art/1943.90',
      },
    ],
    fuentes: [{ nombre: 'Cleveland Museum of Art — Portrait of Don Juan Antonio Cuervo', url: 'https://www.clevelandart.org/art/1943.90' }],
    pendientes: [],
  },
  {
    id: 'turner-parlamento',
    tipo: 'pintura',
    nombreEs: 'El incendio de las Casas de los Lores y los Comunes',
    nombreEn: 'The Burning of the Houses of Lords and Commons',
    autor: { nombre: 'J. M. W. Turner', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: '1835', certeza: 'documentada' },
    tecnica: 'Óleo sobre lienzo',
    soporteMaterial: 'Lienzo',
    dimensiones: '92 × 123,2 cm (sin marco) · CMA',
    movimientoEpoca: 'Romanticismo · Sublime',
    eraId: 'industrial-vanguardias',
    ubicacionOriginal: { obraArquitecturaId: null, obraEtiqueta: 'Palacio de Westminster (Londres, previo al edificio neogótico)', ciudadId: 'londres' },
    conservacionActual: { institucion: 'Cleveland Museum of Art', ciudad: 'Cleveland, EE. UU.', coordenadas: null },
    descripcion: 'Testimonio pictórico de lo sublime romántico ante la catástrofe arquitectónica de Westminster en octubre de 1834, origen directo del concurso neogótico de Charles Barry y Augustus Pugin.',
    iconografiaConceptos: ['sublime', 'atmósfera lumínica', 'Westminster', 'origen del neogótico'],
    imagenes: [
      {
        ruta: 'assets/harte/cma-turner-burning.jpg',
        autor: 'Cleveland Museum of Art Open Access',
        licencia: 'CC0 Public Domain',
        fuente: 'https://www.clevelandart.org/art/1942.647',
      },
    ],
    fuentes: [{ nombre: 'Cleveland Museum of Art — J. M. W. Turner', url: 'https://www.clevelandart.org/art/1942.647' }],
    pendientes: [],
  },
  {
    id: 'renoir-romaine-lacaux',
    tipo: 'pintura',
    nombreEs: 'Romaine Lacaux',
    nombreEn: 'Romaine Lacaux',
    autor: { nombre: 'Pierre-Auguste Renoir', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: '1864', certeza: 'documentada' },
    tecnica: 'Óleo sobre lienzo',
    soporteMaterial: 'Lienzo',
    dimensiones: null,
    movimientoEpoca: 'Pre-Impresionismo / Impresionismo',
    eraId: 'industrial-vanguardias',
    ubicacionOriginal: { obraArquitecturaId: null, ciudadId: 'paris' },
    conservacionActual: { institucion: 'Cleveland Museum of Art', ciudad: 'Cleveland, EE. UU.', coordenadas: null },
    descripcion: 'Obra temprana de Renoir que ya anuncia la ligereza táctil y la vibración lumínica que el impresionismo trasladará al paisaje y a la ciudad moderna.',
    iconografiaConceptos: ['luz vibrante', 'pincelada suelta', 'retrato burgués s. XIX'],
    imagenes: [
      {
        ruta: 'assets/harte/cma-renoir-romaine.jpg',
        autor: 'Cleveland Museum of Art Open Access',
        licencia: 'CC0 Public Domain',
        fuente: 'https://www.clevelandart.org/art/1942.1065',
      },
    ],
    fuentes: [{ nombre: 'Cleveland Museum of Art — Romaine Lacaux', url: 'https://www.clevelandart.org/art/1942.1065' }],
    pendientes: [],
  },
  {
    id: 'rodin-pensador',
    tipo: 'escultura',
    nombreEs: 'El Pensador',
    nombreEn: 'The Thinker',
    autor: { nombre: 'Auguste Rodin', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: '1880–1881 (concepción)', certeza: 'documentada' },
    tecnica: 'Fundición en bronce',
    soporteMaterial: 'Bronce patinado',
    dimensiones: null,
    movimientoEpoca: 'Escultura moderna temprana',
    eraId: 'industrial-vanguardias',
    ubicacionOriginal: { obraArquitecturaId: null, obraEtiqueta: 'Concebida para el tímpano de Las Puertas del Infierno', ciudadId: 'paris' },
    conservacionActual: { institucion: 'Cleveland Museum of Art', ciudad: 'Cleveland, EE. UU.', coordenadas: null },
    descripcion: 'Modelada originalmente para coronar el marco escultórico-arquitectónico de Las Puertas del Infierno, rompe el acabado académico liso para capturar luz y sombra como superficie vibrante.',
    iconografiaConceptos: ['superficie expresiva', 'sombra escultórica', 'emancipación del pedestal'],
    imagenes: [
      {
        ruta: 'assets/harte/cma-rodin-thinker.jpg',
        autor: 'Cleveland Museum of Art Open Access',
        licencia: 'CC0 Public Domain',
        fuente: 'https://www.clevelandart.org/art/1917.42',
      },
    ],
    fuentes: [{ nombre: 'Cleveland Museum of Art — The Thinker', url: 'https://www.clevelandart.org/art/1917.42' }],
    pendientes: [],
  },
  {
    id: 'monet-antibes',
    tipo: 'pintura',
    nombreEs: 'Casa del jardinero en Antibes',
    nombreEn: "Gardener's House at Antibes",
    autor: { nombre: 'Claude Monet', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: '1888', certeza: 'documentada' },
    tecnica: 'Óleo sobre lienzo',
    soporteMaterial: 'Lienzo',
    dimensiones: null,
    movimientoEpoca: 'Impresionismo',
    eraId: 'industrial-vanguardias',
    ubicacionOriginal: { obraArquitecturaId: null, ciudadId: null },
    conservacionActual: { institucion: 'Cleveland Museum of Art', ciudad: 'Cleveland, EE. UU.', coordenadas: null },
    descripcion: 'Estudio atmosférico mediterráneo donde la arquitectura vernácula se funde con la luz azulada y cálida del mar: referencia directa de color y clima en la pintura previa a las vanguardias.',
    iconografiaConceptos: ['atmósfera mediterránea', 'arquitectura y paisaje', 'plein air'],
    imagenes: [
      {
        ruta: 'assets/harte/cma-monet-antibes.jpg',
        autor: 'Cleveland Museum of Art Open Access',
        licencia: 'CC0 Public Domain',
        fuente: 'https://www.clevelandart.org/art/1916.1044',
      },
    ],
    fuentes: [{ nombre: "Cleveland Museum of Art — Gardener's House at Antibes", url: 'https://www.clevelandart.org/art/1916.1044' }],
    pendientes: [],
  },
  {
    id: 'van-gogh-platanos',
    tipo: 'pintura',
    nombreEs: 'Los grandes plátanos (Camineros en Saint-Rémy)',
    nombreEn: 'The Large Plane Trees (Road Menders at Saint-Rémy)',
    autor: { nombre: 'Vincent van Gogh', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: '1889', certeza: 'documentada' },
    tecnica: 'Óleo sobre lienzo',
    soporteMaterial: 'Lienzo',
    dimensiones: null,
    movimientoEpoca: 'Postimpresionismo',
    eraId: 'industrial-vanguardias',
    ubicacionOriginal: { obraArquitecturaId: null, ciudadId: null },
    conservacionActual: { institucion: 'Cleveland Museum of Art', ciudad: 'Cleveland, EE. UU.', coordenadas: null },
    descripcion: 'El bulevar arbolado de Saint-Rémy se transforma en un espacio rítmico y vibrante de trazos expresivos, anunciando la autonomía estructural del color en la modernidad.',
    iconografiaConceptos: ['bulevar urbano', 'ritmo lineal', 'color expresivo'],
    imagenes: [
      {
        ruta: 'assets/harte/cma-van-gogh-poplars.jpg',
        autor: 'Cleveland Museum of Art Open Access',
        licencia: 'CC0 Public Domain',
        fuente: 'https://www.clevelandart.org/art/1947.209',
      },
    ],
    fuentes: [{ nombre: 'Cleveland Museum of Art — The Large Plane Trees', url: 'https://www.clevelandart.org/art/1947.209' }],
    pendientes: [],
  },
  {
    id: 'gauguin-gran-arbol',
    tipo: 'pintura',
    nombreEs: 'El gran árbol (Te raau rahi)',
    nombreEn: 'The Large Tree',
    autor: { nombre: 'Paul Gauguin', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: '1891', certeza: 'documentada' },
    tecnica: 'Óleo sobre lienzo',
    soporteMaterial: 'Lienzo',
    dimensiones: null,
    movimientoEpoca: 'Postimpresionismo / Sintetismo',
    eraId: 'industrial-vanguardias',
    ubicacionOriginal: { obraArquitecturaId: null, ciudadId: null },
    conservacionActual: { institucion: 'Cleveland Museum of Art', ciudad: 'Cleveland, EE. UU.', coordenadas: null },
    descripcion: 'Planos puros de color y contornos simplificados que rechazan el ilusionismo decimonónico, preparando el camino hacia la abstracción cromática de principios del siglo XX.',
    iconografiaConceptos: ['sintetismo', 'plano cromático', 'abstracción temprana'],
    imagenes: [
      {
        ruta: 'assets/harte/gauguin-tahiti.jpg',
        autor: 'Cleveland Museum of Art Open Access',
        licencia: 'CC0 Public Domain',
        fuente: 'https://www.clevelandart.org/art/1975.263',
      },
    ],
    fuentes: [{ nombre: 'Cleveland Museum of Art — The Large Tree', url: 'https://www.clevelandart.org/art/1975.263' }],
    pendientes: [],
  },
  {
    id: 'degas-friso-bailarinas',
    tipo: 'pintura',
    nombreEs: 'Friso de bailarinas',
    nombreEn: 'Frieze of Dancers',
    autor: { nombre: 'Edgar Degas', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: 'c. 1895', certeza: 'documentada' },
    tecnica: 'Óleo sobre lienzo',
    soporteMaterial: 'Lienzo apaisado',
    dimensiones: null,
    movimientoEpoca: 'Impresionismo tardío',
    eraId: 'industrial-vanguardias',
    ubicacionOriginal: { obraArquitecturaId: null, ciudadId: 'paris' },
    conservacionActual: { institucion: 'Cleveland Museum of Art', ciudad: 'Cleveland, EE. UU.', coordenadas: null },
    descripcion: 'Formato panorámico concebido como friso arquitectónico continuo, donde la repetición rítmica de una sola figura estudia el movimiento y el encuadre fotográfico.',
    iconografiaConceptos: ['formato friso', 'secuencia temporal', 'encuadre moderno'],
    imagenes: [
      {
        ruta: 'assets/harte/cma-degas-dancers.jpg',
        autor: 'Cleveland Museum of Art Open Access',
        licencia: 'CC0 Public Domain',
        fuente: 'https://www.clevelandart.org/art/1946.83',
      },
    ],
    fuentes: [{ nombre: 'Cleveland Museum of Art — Frieze of Dancers', url: 'https://www.clevelandart.org/art/1946.83' }],
    pendientes: [],
  },
  {
    id: 'monet-nenufares',
    tipo: 'pintura',
    nombreEs: 'Nenúfares (Agapantos)',
    nombreEn: 'Water Lilies (Agapanthus)',
    autor: { nombre: 'Claude Monet', perfilCodexId: null, certeza: 'documentada' },
    fechas: { texto: 'c. 1915–1926', certeza: 'documentada' },
    tecnica: 'Óleo sobre lienzo de gran formato',
    soporteMaterial: 'Lienzo (parte de tríptico monumental)',
    dimensiones: null,
    movimientoEpoca: 'Impresionismo tardío / Vanguardias',
    eraId: 'movimiento-moderno',
    ubicacionOriginal: { obraArquitecturaId: null, obraEtiqueta: 'Taller de Giverny (concepción mural envolvente)', ciudadId: null },
    conservacionActual: { institucion: 'Cleveland Museum of Art', ciudad: 'Cleveland, EE. UU.', coordenadas: null },
    descripcion: 'Panel de gran escala pensado para envolver al espectador en un horizonte abolido, diálogo directo con los espacios continuos de la arquitectura moderna de los años veinte.',
    iconografiaConceptos: ['espacio envolvente', 'abolición del horizonte', 'superficie continua'],
    imagenes: [
      {
        ruta: 'assets/harte/monet-nenufares.jpg',
        autor: 'Cleveland Museum of Art Open Access',
        licencia: 'CC0 Public Domain',
        fuente: 'https://www.clevelandart.org/art/1960.81',
      },
    ],
    fuentes: [{ nombre: 'Cleveland Museum of Art — Water Lilies (Agapanthus)', url: 'https://www.clevelandart.org/art/1960.81' }],
    pendientes: [],
  },
];

export const HARTE_TIPO_LABELS: Record<HarteTipo, { es: string; en: string }> = {
  pintura: { es: 'Pintura', en: 'Painting' },
  escultura: { es: 'Escultura', en: 'Sculpture' },
  mosaico: { es: 'Mosaico', en: 'Mosaic' },
  vidriera: { es: 'Vidriera', en: 'Stained glass' },
  'artes-aplicadas': { es: 'Artes aplicadas', en: 'Applied arts' },
};

export function harteForBuilding(workId: string): HarteItem[] {
  return HARTE_CATALOG.filter((item) => item.ubicacionOriginal.obraArquitecturaId === workId);
}

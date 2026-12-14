import { BilingualText } from '@/types/harq';

export interface RomanEmperorEntry {
  name: BilingualText;
  reign: string;
  architecturalLegacy: BilingualText;
}

export interface RomanImperialCityNode {
  ancientName: string;
  modernName: BilingualText;
  province: string;
  lat: number;
  lng: number;
  workIds: string[];
}

export interface RomanDynastyPhase {
  id: string;
  code: string;
  name: BilingualText;
  period: BilingualText;
  startYear: number;
  endYear: number;
  accentColor: string;
  architecturalSignature: BilingualText;
  summary: BilingualText;
  emperors: RomanEmperorEntry[];
  /** HARQ WorkItem IDs directly linked to this Roman dynasty/phase */
  linkedWorkIds: string[];
  /** Future Empire Atlas Blueprint: provinces and key cities active at this horizon */
  territoryPeakLabel: BilingualText;
  keyProvinces: string[];
  mapFocus: { lat: number; lng: number; zoom: number };
}

/**
 * Complete Chronological Registry of Roman Architecture & Imperial Dynasties (509 BC – 476 AD),
 * linked to HARQ's 24 Roman works across Italy, Hispania and North Africa, plus structured
 * imperial city coordinates prepared for future historical Empire boundary overlays.
 */
export const ROMAN_DYNASTIES: RomanDynastyPhase[] = [
  {
    id: 'republica',
    code: '01',
    name: { es: 'República Romana', en: 'Roman Republic' },
    period: { es: '509 – 27 a.C.', en: '509 – 27 BC' },
    startYear: -509,
    endYear: -27,
    accentColor: '#A1A1AA',
    architecturalSignature: {
      es: 'Nacimiento del opus caementicium, domus pompeyana, basílicas forenses y calzadas',
      en: 'Birth of opus caementicium, Pompeian domus, forensic basilicas and road networks',
    },
    summary: {
      es: 'De la ciudad-estado etrusco-latina a la hegemonía mediterránea. Se consolida el hormigón romano (opus caementicium), el arco y la bóveda en santuarios aterrazados, la casa de atrio y peristilo helenístico (Domus) y las grandes infraestructuras territoriales.',
      en: 'From Etrusco-Latin city-state to Mediterranean hegemony. Roman concrete (opus caementicium), structural arches, the atrium-peristyle Pompeian domus and territorial infrastructure emerge.',
    },
    emperors: [
      {
        name: { es: 'Senado y Magistrados · Apio Claudio', en: 'Senate & Magistrates · Appius Claudius' },
        reign: '312 a.C.',
        architecturalLegacy: { es: 'Via Appia y primer acueducto Aqua Appia', en: 'Via Appia & Rome’s first aqueduct Aqua Appia' },
      },
      {
        name: { es: 'Lucio Cornelio Sila', en: 'Lucius Cornelius Sulla' },
        reign: '82 – 79 a.C.',
        architecturalLegacy: { es: 'Tabularium del Foro y Santuario de Fortuna Primigenia', en: 'Forum Tabularium & Sanctuary of Fortuna Primigenia' },
      },
      {
        name: { es: 'Cneo Pompeyo Magno', en: 'Pompey the Great' },
        reign: '55 a.C.',
        architecturalLegacy: { es: 'Primer teatro permanente de piedra en Roma', en: 'Rome’s first permanent stone theatre' },
      },
      {
        name: { es: 'Cayo Julio César', en: 'Gaius Julius Caesar' },
        reign: '49 – 44 a.C.',
        architecturalLegacy: { es: 'Foro de César, Basílica Julia y refundación de Cartago', en: 'Forum of Caesar, Basilica Julia & Carthage refoundation' },
      },
    ],
    linkedWorkIds: ['domus', 'cherchell', 'cirene'],
    territoryPeakLabel: { es: 'Italia, Hispania, Galia, Grecia, África y Cirenaica', en: 'Italy, Hispania, Gaul, Greece, Africa & Cyrenaica' },
    keyProvinces: ['Italia', 'Hispania', 'Gallia', 'Africa', 'Cyrenaica'],
    mapFocus: { lat: 40.75, lng: 14.48, zoom: 5.2 },
  },
  {
    id: 'julio-claudia',
    code: '02',
    name: { es: 'Dinastía Julio-Claudia', en: 'Julio-Claudian Dynasty' },
    period: { es: '27 a.C. – 68 d.C.', en: '27 BC – 68 AD' },
    startYear: -27,
    endYear: 68,
    accentColor: '#D4D4D8',
    architecturalSignature: {
      es: 'La «Roma de mármol» de Augusto, Vitruvio (De Architectura), teatros de piedra y colonias africanas',
      en: 'Augustus’s “City of Marble”, Vitruvius’s De Architectura, stone theatres & Mauretanian colonies',
    },
    summary: {
      es: 'Augusto codifica el clasicismo imperial y Vitruvio fija los tratados de proporción y construcción. Bajo Claudio se incorporan las provincias de Mauretania Tingitana y Caesariensis (Lixus, Tipasa, Sala Colonia), extendiendo el teatro y el foro clásico hasta el Atlántico.',
      en: 'Augustus establishes imperial classicism while Vitruvius codifies classical architectural theory. Under Claudius, Mauretania Tingitana and Caesariensis enter the Empire, carrying stone theatres and civic forums to the Atlantic coast.',
    },
    emperors: [
      {
        name: { es: 'Augusto (y Marco Agripa)', en: 'Augustus (with Marcus Agrippa)' },
        reign: '27 a.C. – 14 d.C.',
        architecturalLegacy: { es: '1.er Panteón, Teatro de Marcelo, Mérida, Leptis Magna', en: '1st Pantheon, Theatre of Marcellus, Mérida, Leptis Magna' },
      },
      {
        name: { es: 'Tiberio', en: 'Tiberius' },
        reign: '14 – 37 d.C.',
        architecturalLegacy: { es: 'Villa Jovis en Capri y palacio imperial en el Palatino', en: 'Villa Jovis on Capri & Palatine imperial palace' },
      },
      {
        name: { es: 'Calígula', en: 'Caligula' },
        reign: '37 – 41 d.C.',
        architecturalLegacy: { es: 'Circo Vaticano e inicio de Aqua Claudia', en: 'Vatican Circus & start of Aqua Claudia' },
      },
      {
        name: { es: 'Claudio', en: 'Claudius' },
        reign: '41 – 54 d.C.',
        architecturalLegacy: { es: 'Puerto de Ostia, colonias de Lixus, Tipasa y Sala Colonia', en: 'Portus harbor, colonies of Lixus, Tipasa & Sala Colonia' },
      },
      {
        name: { es: 'Nerón', en: 'Nero' },
        reign: '54 – 68 d.C.',
        architecturalLegacy: { es: 'Domus Aurea (sala octogonal abovedada en hormigón)', en: 'Domus Aurea (revolutionary octagonal concrete dome)' },
      },
    ],
    linkedWorkIds: ['teatro', 'lixus', 'tipasa', 'chellah-sala', 'cherchell', 'leptis-magna'],
    territoryPeakLabel: { es: 'Cuenca mediterránea completa + Britania + Mauretania', en: 'Complete Mediterranean basin + Britannia + Mauretania' },
    keyProvinces: ['Italia', 'Lusitania', 'Mauretania Tingitana', 'Mauretania Caesariensis', 'Tripolitania'],
    mapFocus: { lat: 36.2, lng: -2.0, zoom: 4.7 },
  },
  {
    id: 'flavia',
    code: '03',
    name: { es: 'Dinastía Flavia', en: 'Flavian Dynasty' },
    period: { es: '69 – 96 d.C.', en: '69 – 96 AD' },
    startYear: 69,
    endYear: 96,
    accentColor: '#E8CC6E',
    architecturalSignature: {
      es: 'Arquitectura pública de masas, anfiteatro canónico y palacio dinástico abovedado',
      en: 'Monumental civic spectacle architecture, canonical amphitheatre & vaulted imperial palace',
    },
    summary: {
      es: 'Vespasiano, Tito y Domiciano devuelven los terrenos de la Domus Aurea al pueblo levantando el Anfiteatro Flavio (Coliseo) y consolidan la expansión urbana y militar hacia el interior de Numidia y África Proconsular (Lambaesis y Sufetula).',
      en: 'Vespasian, Titus and Domitian return Nero’s private grounds to civic life by raising the Flavian Amphitheatre (Colosseum) while anchoring new military and urban foundations across Numidia and Africa Proconsularis.',
    },
    emperors: [
      {
        name: { es: 'Vespasiano', en: 'Vespasian' },
        reign: '69 – 79 d.C.',
        architecturalLegacy: { es: 'Inicio del Coliseo (70–72 d.C.) y Templo de la Paz', en: 'Founding of the Colosseum (70–72 AD) & Temple of Peace' },
      },
      {
        name: { es: 'Tito', en: 'Titus' },
        reign: '79 – 81 d.C.',
        architecturalLegacy: { es: 'Inauguración del Coliseo (80 d.C.) y Termas de Tito', en: 'Colosseum inauguration (80 AD) & Baths of Titus' },
      },
      {
        name: { es: 'Domiciano (arq. Rabirio)', en: 'Domitian (arch. Rabirius)' },
        reign: '81 – 96 d.C.',
        architecturalLegacy: { es: 'Domus Augustana, hipogeo del Coliseo, base inicial de Lambaesis', en: 'Domus Augustana, Colosseum hypogeum & Lambaesis camp' },
      },
    ],
    linkedWorkIds: ['coliseo', 'domus', 'lambaesis', 'sufetula'],
    territoryPeakLabel: { es: 'Consolidación del Limes germánico y frontera numidia', en: 'Consolidation of Germanic Limes & Numidian frontier' },
    keyProvinces: ['Italia', 'Numidia', 'Africa Proconsularis'],
    mapFocus: { lat: 39.2, lng: 11.2, zoom: 5.0 },
  },
  {
    id: 'antonina',
    code: '04',
    name: { es: 'Dinastía Antonina (Nerva–Antoninos)', en: 'Nerva–Antonine Dynasty' },
    period: { es: '96 – 192 d.C.', en: '96 – 192 AD' },
    startYear: 96,
    endYear: 192,
    accentColor: '#F4F4F5',
    architecturalSignature: {
      es: 'Edad de Oro: cúpula del Panteón, ciudades coloniales perfectas (Timgad), grandes termas y capitolios',
      en: 'Golden Age: Pantheon dome, textbook colonial grids (Timgad), imperial thermae & Capitolia',
    },
    summary: {
      es: 'Apogeo absoluto territorial (117 d.C., 5 millones de km²) y técnico del Imperio. Apolodoro de Damasco y los arquitectos de Adriano perfeccionan el espacio abovedado en hormigón (Panteón), mientras África vive su gran floración urbana: Timgad, Djémila, Lambaesis, Bulla Regia, Termas de Antonino en Cartago, Dougga, Sufetula, Cirene y Sabratha.',
      en: 'Territorial zenith (117 AD, 5 million km²) and structural summit of Roman architecture. From the Pantheon’s 43.3 m dome to North Africa’s urban golden age—Timgad, Djemila, Lambaesis, Bulla Regia, Carthage’s Antonine Baths, Dougga, Sufetula, Cyrene and Sabratha.',
    },
    emperors: [
      {
        name: { es: 'Nerva', en: 'Nerva' },
        reign: '96 – 98 d.C.',
        architecturalLegacy: { es: 'Foro Transitorio y fundación de Cuicul (Djémila)', en: 'Forum Transitorium & foundation of Cuicul (Djemila)' },
      },
      {
        name: { es: 'Trajano (arq. Apolodoro)', en: 'Trajan (arch. Apollodorus)' },
        reign: '98 – 117 d.C.',
        architecturalLegacy: { es: 'Foro y Mercados de Trajano, fundación de Timgad (100 d.C.)', en: 'Trajan’s Forum & Markets, foundation of Timgad (100 AD)' },
      },
      {
        name: { es: 'Adriano', en: 'Hadrian' },
        reign: '117 – 138 d.C.',
        architecturalLegacy: { es: 'Panteón de Roma, Villa Adriana, Lambaesis, Bulla Regia, Cirene', en: 'Pantheon, Hadrian’s Villa, Lambaesis, Bulla Regia, Cyrene' },
      },
      {
        name: { es: 'Antonino Pío', en: 'Antoninus Pius' },
        reign: '138 – 161 d.C.',
        architecturalLegacy: { es: 'Termas de Antonino en Cartago, Capitolio tripartito de Sufetula', en: 'Antonine Baths of Carthage, tripartite Capitolium of Sufetula' },
      },
      {
        name: { es: 'Marco Aurelio y Cómodo', en: 'Marcus Aurelius & Commodus' },
        reign: '161 – 192 d.C.',
        architecturalLegacy: { es: 'Capitolio y Teatro de Dougga (166–169), Teatro de Sabratha', en: 'Capitol & Theatre of Dougga (166–169), Theatre of Sabratha' },
      },
    ],
    linkedWorkIds: [
      'panteon',
      'timgad',
      'djemila',
      'lambaesis',
      'bulla-regia',
      'cartago-antonino',
      'dougga',
      'sufetula',
      'tiddis',
      'sabratha',
      'cirene',
    ],
    territoryPeakLabel: { es: 'Máxima extensión imperial: de Escocia a Mesopotamia (117 d.C.)', en: 'Maximum Imperial Extent: Scotland to Mesopotamia (117 AD)' },
    keyProvinces: ['Italia', 'Dacia', 'Numidia', 'Africa Proconsularis', 'Tripolitania', 'Cyrenaica', 'Mauretania'],
    mapFocus: { lat: 35.8, lng: 9.5, zoom: 4.6 },
  },
  {
    id: 'severa',
    code: '05',
    name: { es: 'Dinastía Severa', en: 'Severan Dynasty' },
    period: { es: '193 – 235 d.C.', en: '193 – 235 AD' },
    startYear: 193,
    endYear: 235,
    accentColor: '#C4B5FD',
    architecturalSignature: {
      es: 'Barroquismo imperial marmóreo, termas colosales, arcadas sobre columnas y apogeo del África Romana',
      en: 'Marble imperial monumentality, colossal thermae, columnar arcades & Roman Africa’s zenith',
    },
    summary: {
      es: 'Con el emperador norteafricano Septimio Severo (nacido en Leptis Magna) y su hijo Caracalla, el eje arquitectónico del Imperio vira hacia el Mediterráneo africano y los grandes programas escenográficos: Termas de Caracalla en Roma, Foro y Basílica de Leptis Magna, Arco y Basílica de Volubilis y Foro Severiano de Djémila.',
      en: 'Under North African-born Emperor Septimius Severus and his son Caracalla, monumental patronage floods Roman Africa alongside Rome’s grandest baths: Baths of Caracalla, Severan Leptis Magna, Volubilis’s Arch & Basilica and Djemila’s Severan Forum.',
    },
    emperors: [
      {
        name: { es: 'Septimio Severo', en: 'Septimius Severus' },
        reign: '193 – 211 d.C.',
        architecturalLegacy: { es: 'Foro, Basílica, Vía Columnada y Arco de Leptis Magna', en: 'Severan Forum, Basilica, Colonnaded Street & Arch at Leptis Magna' },
      },
      {
        name: { es: 'Caracalla (y Macrino)', en: 'Caracalla (& Macrinus)' },
        reign: '211 – 218 d.C.',
        architecturalLegacy: { es: 'Termas de Caracalla, Arco/Basílica de Volubilis, Arco de Djémila', en: 'Baths of Caracalla, Volubilis Arch/Basilica & Djemila Arch' },
      },
      {
        name: { es: 'Heliogábalo y Alejandro Severo', en: 'Elagabalus & Severus Alexander' },
        reign: '218 – 235 d.C.',
        architecturalLegacy: { es: 'Templo de la Gens Septimia en Djémila (229 d.C.) y Termas Neronianas', en: 'Temple of Gens Septimia at Djemila (229 AD) & Baths of Alexander' },
      },
    ],
    linkedWorkIds: ['termas', 'leptis-magna', 'volubilis', 'djemila', 'sabratha'],
    territoryPeakLabel: { es: 'Apogeo monumental de Tripolitania, Numidia y Mauretania', en: 'Monumental Zenith of Tripolitania, Numidia & Mauretania' },
    keyProvinces: ['Italia', 'Tripolitania', 'Numidia', 'Mauretania Tingitana', 'Syria'],
    mapFocus: { lat: 34.4, lng: 5.5, zoom: 4.4 },
  },
  {
    id: 'crisis-iii',
    code: '06',
    name: { es: 'Crisis del Siglo III', en: 'Crisis of the Third Century' },
    period: { es: '235 – 284 d.C.', en: '235 – 284 AD' },
    startYear: 235,
    endYear: 284,
    accentColor: '#94A3B8',
    architecturalSignature: {
      es: 'Anfiteatro colosal de El Djem, fortificaciones urbanas (Murallas Aurelianas) y Praetorium de Lambaesis',
      en: 'Colossal El Jem Amphitheatre, urban fortifications (Aurelian Walls) & Lambaesis Praetorium',
    },
    summary: {
      es: 'Pese a la inestabilidad política en la metrópoli, la próspera África Proconsular levanta el gigantesco Anfiteatro de El Djem (c. 238 d.C., proclamación de Gordiano), mientras la arquitectura militar refuerza campamentos (Praetorium de Lambaesis, 268 d.C.) y dota a Roma de las Murallas Aurelianas.',
      en: 'Despite political turmoil in Rome, prosperous Africa Proconsularis erects the monumental El Jem Amphitheatre (c. 238 AD), while military engineers rebuild Lambaesis’s Praetorium (268 AD) and ring Rome with the Aurelian Walls.',
    },
    emperors: [
      {
        name: { es: 'Gordiano I, II y III', en: 'Gordian I, II & III' },
        reign: '238 – 244 d.C.',
        architecturalLegacy: { es: 'Anfiteatro de El Djem en Thysdrus (c. 238 d.C.)', en: 'Amphitheatre of El Jem at Thysdrus (c. 238 AD)' },
      },
      {
        name: { es: 'Galieno', en: 'Gallienus' },
        reign: '253 – 268 d.C.',
        architecturalLegacy: { es: 'Reconstrucción monumental del Praetorium de Lambaesis (268 d.C.)', en: 'Monumental rebuilding of the Lambaesis Praetorium (268 AD)' },
      },
      {
        name: { es: 'Aureliano', en: 'Aurelian' },
        reign: '270 – 275 d.C.',
        architecturalLegacy: { es: 'Murallas Aurelianas de Roma (19 km en ladrillo)', en: 'Aurelian Walls of Rome (19 km brick circuit)' },
      },
    ],
    linkedWorkIds: ['el-djem', 'lambaesis'],
    territoryPeakLabel: { es: 'Fortificación urbana y auge económico oleícola norteafricano', en: 'Urban fortification & North African olive-oil prosperity' },
    keyProvinces: ['Africa Proconsularis', 'Numidia', 'Italia'],
    mapFocus: { lat: 35.4, lng: 8.5, zoom: 5.5 },
  },
  {
    id: 'tetrarquia-constantino',
    code: '07',
    name: { es: 'Tetrarquía y Dinastía Constantiniana', en: 'Tetrarchy & Constantinian Dynasty' },
    period: { es: '284 – 363 d.C.', en: '284 – 363 AD' },
    startYear: 284,
    endYear: 363,
    accentColor: '#E4E4E7',
    architecturalSignature: {
      es: 'Bóvedas de arista titánicas en hormigón (Basílica de Majencio), palacios tetrárquicos y giro paleocristiano',
      en: 'Colossal concrete groin vaults (Basilica of Maxentius), tetrarchic palaces & Christian basilicas',
    },
    summary: {
      es: 'Diocleciano reorganiza el Imperio en cuatro sedes capitales; Majencio y Constantino coronan la ingeniería espacial romana con las bóvedas de arista de 35 metros de la Basílica de Majencio, abriendo la puerta a la basílica cristiana y a Constantinopla.',
      en: 'Diocletian splits imperial administration across four capitals; Maxentius and Constantine culminate Roman vaulted space in the 35-meter groin vaults of the Basilica of Maxentius, heralding Early Christian architecture.',
    },
    emperors: [
      {
        name: { es: 'Diocleciano', en: 'Diocletian' },
        reign: '284 – 305 d.C.',
        architecturalLegacy: { es: 'Palacio de Split, Termas de Diocleciano y Arco de la Tetrarquía (Sufetula)', en: 'Palace of Split, Baths of Diocletian & Arch of Tetrarchy (Sufetula)' },
      },
      {
        name: { es: 'Majencio', en: 'Maxentius' },
        reign: '306 – 312 d.C.',
        architecturalLegacy: { es: 'Basílica Nova (Majencio) en el Foro Romano (308–312 d.C.)', en: 'Basilica Nova (Maxentius) in the Roman Forum (308–312 AD)' },
      },
      {
        name: { es: 'Constantino I el Grande', en: 'Constantine I the Great' },
        reign: '306 – 337 d.C.',
        architecturalLegacy: { es: 'Conclusión de Majencio, Arco de Constantino, Primitiva San Pedro, Constantinopla', en: 'Completion of Maxentius, Arch of Constantine, Old St. Peter’s, Constantinople' },
      },
    ],
    linkedWorkIds: ['majencio', 'sufetula'],
    territoryPeakLabel: { es: 'Imperio Tetrárquico · Cuatro capitales imperiales y fundación de Constantinopla', en: 'Tetrarchic Empire · Four capitals & founding of Constantinople' },
    keyProvinces: ['Italia', 'Dalmatia', 'Thracia', 'Africa'],
    mapFocus: { lat: 41.89, lng: 12.49, zoom: 5.4 },
  },
  {
    id: 'bajo-imperio',
    code: '08',
    name: { es: 'Imperio Tardío y Transición Tardoantigua', en: 'Late Empire & Late Antique Transition' },
    period: { es: '364 – 476 d.C.', en: '364 – 476 AD' },
    startYear: 364,
    endYear: 476,
    accentColor: '#71717A',
    architecturalSignature: {
      es: 'Cristianización de la ciudad romana: basílicas de múltiples naves, baptisterios abovedados y división Oriente/Occidente',
      en: 'Christianization of the Roman city: multi-aisled basilicas, vaulted baptisteries & East/West split',
    },
    summary: {
      es: 'Tras la división definitiva de 395 d.C. bajo Teodosio, las urbes romanas del Mediterráneo y del Norte de África (Hipona con San Agustín, Tipasa, Djémila) integran barrios cristianos monumentales con basílicas y baptisterios sobre la trama clásica hasta el fin del Imperio de Occidente en 476 d.C.',
      en: 'Following Theodosius’s 395 AD division of East and West, Roman cities across the Mediterranean and North Africa (St. Augustine’s Hippo Regius, Tipasa, Djemila) weave monumental Christian basilicas and vaulted baptisteries into the classical urban grid until 476 AD.',
    },
    emperors: [
      {
        name: { es: 'Teodosio I', en: 'Theodosius I' },
        reign: '379 – 395 d.C.',
        architecturalLegacy: { es: 'Último emperador del Imperio unido; consolidación de la basílica cristiana', en: 'Last ruler of the united Empire; official triumph of Christian basilicas' },
      },
      {
        name: { es: 'Honorio y Valentiniano III', en: 'Honorius & Valentinian III' },
        reign: '395 – 455 d.C.',
        architecturalLegacy: { es: 'Capital en Rávena; auge del barrio episcopal de San Agustín en Hipona', en: 'Capital moved to Ravenna; flowering of St. Augustine’s Hippo Regius' },
      },
      {
        name: { es: 'Rómulo Augústulo (Fin de Occidente)', en: 'Romulus Augustulus (End of West)' },
        reign: '475 – 476 d.C.',
        architecturalLegacy: { es: 'Tránsito de la arquitectura clásica a Bizancio y la Alta Edad Media', en: 'Transition from Classical Antiquity to Byzantium & Early Middle Ages' },
      },
    ],
    linkedWorkIds: ['hipona', 'tipasa', 'djemila'],
    territoryPeakLabel: { es: 'División Oriente / Occidente (395 d.C.) · Herencia bizantina y mediterránea', en: 'East / West Split (395 AD) · Byzantine & Mediterranean legacy' },
    keyProvinces: ['Italia (Ravenna)', 'Numidia (Hippo Regius)', 'Mauretania Caesariensis', 'Oriens'],
    mapFocus: { lat: 36.88, lng: 7.75, zoom: 5.3 },
  },
];

/**
 * Structured Roman Empire Urban Network Blueprint — prepared for Phase 2 historical empire
 * border & province overlays on the 3D ESRI Globe (no 3D geometry created yet).
 */
export const ROMAN_IMPERIAL_CITIES_BLUEPRINT: RomanImperialCityNode[] = [
  { ancientName: 'Roma', modernName: { es: 'Roma', en: 'Rome' }, province: 'Italia', lat: 41.894, lng: 12.482, workIds: ['panteon', 'coliseo', 'termas', 'majencio'] },
  { ancientName: 'Pompeii', modernName: { es: 'Pompeya', en: 'Pompeii' }, province: 'Italia', lat: 40.7509, lng: 14.4869, workIds: ['domus'] },
  { ancientName: 'Emerita Augusta', modernName: { es: 'Mérida', en: 'Mérida' }, province: 'Lusitania', lat: 38.9153, lng: -6.3387, workIds: ['teatro'] },
  { ancientName: 'Volubilis', modernName: { es: 'Volubilis', en: 'Volubilis' }, province: 'Mauretania Tingitana', lat: 34.0739, lng: -5.5553, workIds: ['volubilis'] },
  { ancientName: 'Lixus & Sala Colonia', modernName: { es: 'Larache / Rabat', en: 'Larache / Rabat' }, province: 'Mauretania Tingitana', lat: 34.6, lng: -6.46, workIds: ['lixus', 'chellah-sala'] },
  { ancientName: 'Caesarea & Tipasa', modernName: { es: 'Cherchell / Tipasa', en: 'Cherchell / Tipasa' }, province: 'Mauretania Caesariensis', lat: 36.6, lng: 2.32, workIds: ['cherchell', 'tipasa'] },
  { ancientName: 'Thamugadi & Lambaesis', modernName: { es: 'Timgad / Tazoult', en: 'Timgad / Tazoult' }, province: 'Numidia', lat: 35.486, lng: 6.36, workIds: ['timgad', 'lambaesis'] },
  { ancientName: 'Cuicul & Hippo Regius', modernName: { es: 'Djémila / Annaba', en: 'Djemila / Annaba' }, province: 'Numidia', lat: 36.6, lng: 6.74, workIds: ['djemila', 'tiddis', 'hipona'] },
  { ancientName: 'Carthago & Thugga', modernName: { es: 'Cartago / Dougga', en: 'Carthage / Dougga' }, province: 'Africa Proconsularis', lat: 36.64, lng: 9.77, workIds: ['cartago-antonino', 'dougga', 'bulla-regia'] },
  { ancientName: 'Thysdrus & Sufetula', modernName: { es: 'El Djem / Sbeitla', en: 'El Jem / Sbeitla' }, province: 'Africa Proconsularis', lat: 35.27, lng: 9.91, workIds: ['el-djem', 'sufetula'] },
  { ancientName: 'Lepcis Magna & Sabratha', modernName: { es: 'Leptis Magna / Sabratha', en: 'Leptis Magna / Sabratha' }, province: 'Tripolitania', lat: 32.72, lng: 13.39, workIds: ['leptis-magna', 'sabratha'] },
  { ancientName: 'Cyrene', modernName: { es: 'Cirene', en: 'Cyrene' }, province: 'Cyrenaica', lat: 32.825, lng: 21.8581, workIds: ['cirene'] },
];

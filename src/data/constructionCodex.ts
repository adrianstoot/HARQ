import type { BilingualText, EraId } from '@/types/harq';

export interface ConstructionItem {
  name: string;
  detail: string;
}

export interface ConstructionPlate {
  src: string;
  title: string;
  caption: string;
  credit: string;
}

export interface ConstructionEraChapter {
  eraId: EraId;
  code: string;
  name: BilingualText;
  tools: ConstructionItem[];
  machines: ConstructionItem[];
  systems: ConstructionItem[];
  materials: string[];
  examples: string[];
  plates: ConstructionPlate[];
  linkedWorkIds: string[];
}

export const CONSTRUCTION_CODEX: ConstructionEraChapter[] = [
  {
    "eraId": "antiguedad-oriental",
    "code": "I.1",
    "name": {
      "es": "Antigüedad Oriental y Egipto",
      "en": "Ancient Near East & Egypt"
    },
    "tools": [
      {
        "name": "Percutor de dolerita",
        "detail": "Granito/cuarcita por percusión en trincheras; fuego y palancas auxiliares"
      },
      {
        "name": "Cincel cobre/bronce >50cm Reino Nuevo",
        "detail": "Herramienta principal caliza/arenisca; plataformas descendentes"
      },
      {
        "name": "Sierra y taladro tubular de cobre con arena de cuarzo",
        "detail": "El abrasivo corta, el cobre porta y se desgasta; réplica Stocks"
      },
      {
        "name": "Azuela, sierra, cincel de carpintero",
        "detail": "Perneb V din.; azuela Hatshepsut mango madera hoja bronce atadura cuero"
      },
      {
        "name": "Codo real 52,4cm, cordel 100 codos, plomada, nivel en A, merkhet",
        "detail": "Replanteo, vertical/horizontal, orientación astronómica; varas de Kha"
      },
      {
        "name": "Molde de ladrillo, horno, sello real (Mesopotamia)",
        "detail": "Adobe con paja; ladrillo cocido solo piel por coste combustible"
      }
    ],
    "machines": [
      {
        "name": "Trineo sobre arena húmeda",
        "detail": "Agua rigidifica arena y reduce arrastre ~50% en experimento Ámsterdam 2014 PRL; escena Djehutihotep"
      },
      {
        "name": "Rampa adobe/cascajo con postes",
        "detail": "Hatnub: rampa empinada >=20%, escaleras y agujeros de poste para cuerdas (IFAO/Liverpool 2018); trazado Guiza debatido"
      },
      {
        "name": "Barco y canal",
        "detail": "Diario de Merer (Wadi al-Jarf 2013): Tura-Guiza, equipo ~40, visir Ankhaf"
      },
      {
        "name": "Palanca, rodillo, cuerda, capataces con trompeta",
        "detail": "Lamassu Senaquerib en trineo tirado por prisioneros; lectura rodillos debatida por Davison"
      },
      {
        "name": "Andamio/plataforma creciente; sin cimbra clásica",
        "detail": "Masa escalonada como plataforma; bóveda adobe por hiladas inclinadas"
      }
    ],
    "systems": [
      {
        "name": "Adobe con esteras de caña y piel ladrillo cocido en betún",
        "detail": "Zigurat Ur: núcleo adobe, piel betún, weep-holes y drenajes"
      },
      {
        "name": "Sillería egipcia junta seca/yeso fino",
        "detail": "Pirámide masa, cámaras descarga, Gran Galería corbelada"
      },
      {
        "name": "Templo adintelado hipóstilo",
        "detail": "Luz piedra limitada a flexión: bosque de columnas Karnak"
      },
      {
        "name": "Bóveda adobe hiladas anulares",
        "detail": "Graneros/tumbas sin cimbra completa"
      }
    ],
    "materials": [
      "Caliza local/Tura, granito Asuán 800km",
      "Mortero yeso impuro, sin cal pre-grecorromano",
      "Betún de Hit, cedro Líbano, cobre Sinaí"
    ],
    "examples": [
      "Djoser Saqqara",
      "Snefru Dahshur",
      "Gran Pirámide Keops",
      "Hatshepsut Deir el-Bahari",
      "Karnak/Luxor",
      "Abu Simbel",
      "Zigurat Ur",
      "Chogha Zanbil",
      "Palacio Senaquerib Nínive",
      "Puerta Ishtar Babilonia"
    ],
    "plates": [
      {
        "src": "assets/codex/techniques/I1_azuela_hatshepsut_met.jpg",
        "title": "Azuela (adze) de depósito de fundación de Hatshepsut, Reino Nuevo ca.1550-1300 a.C.",
        "caption": "Azuela de madera con hoja de bronce/cobre y atadura de cuero",
        "credit": "The Metropolitan Museum of Art, Rogers Fund 1925"
      },
      {
        "src": "assets/codex/techniques/I1_elevacion_monolito_zimmer1913.jpg",
        "title": "Elevación de monolitos por balanceo en cuna (diagramas Zimmer 1913, según Choisy)",
        "caption": "Diagramas del ciclo de balanceo: bloque en cuna que se levanta y desliza por planos inclinados",
        "credit": "G. F. Zimmer 1913, vía Internet Archive/Wellcome"
      },
      {
        "src": "assets/codex/techniques/I1_rampas_zigzag_choisy1904.jpg",
        "title": "Rampas en zigzag para subir bloques (hipótesis Choisy 1904)",
        "caption": "Tres esquemas de rampa quebrada con bloque en trineo",
        "credit": "Auguste Choisy 1904, vía Internet Archive/Univ. Toronto"
      }
    ],
    "linkedWorkIds": [
      "piramide-guiza",
      "zigurat-ur",
      "karnak",
      "hatshepsut",
      "persepolis"
    ]
  },
  {
    "eraId": "grecia",
    "code": "I.2",
    "name": {
      "es": "Grecia Clásica y Helenística",
      "en": "Classical & Hellenistic Greece"
    },
    "tools": [
      {
        "name": "Cincel punta/dentado/plano, puntero, pico, martillo hierro",
        "detail": "Serie cantero clásica idéntica a actual según YSMA"
      },
      {
        "name": "Cuñas hierro/madera, canal perimetral",
        "detail": "Extracción Pentélico 16km Partenón, desbaste en cantera"
      },
      {
        "name": "Torno tambores, taladro arco, sierra, abrasivos",
        "detail": "Empolion cedro, rectificado girando tambor, estriado tras erigir"
      },
      {
        "name": "Azuela/sierra/formón carpintero; escuadra, regla, compás, plantilla",
        "detail": "Cubierta reconstruida por entalladuras geison"
      }
    ],
    "machines": [
      {
        "name": "Marco elevación canales cuerda s.VII",
        "detail": "Isthmia/Corinto 200-400kg, izar+asentar+extraer cuerda, palanca temprana; réplica"
      },
      {
        "name": "Grúa polea compuesta + torno/cabrestante c.515 a.C.",
        "detail": "Entalladuras tenaza/lewis sobre centro gravedad; caída pesos máximos"
      },
      {
        "name": "Agarres: cuerda, bosses, canal U, tenazas, lewis",
        "detail": "Posicionamiento grúa/trineo/rodillo/palanca; cierre kataphrage desde arriba"
      },
      {
        "name": "Rampa arcaica, andamio madera; sin cimbra monumental",
        "detail": "Éfeso Quersifrón rodillos rampa; dintel manda"
      }
    ],
    "systems": [
      {
        "name": "Sillería seca anathyrosis 5-15cm",
        "detail": "Banda pulida, centro rebajado, harmonia <1/100mm Partenón"
      },
      {
        "name": "Grapa doble T y perno gomphoi en plomo fundido",
        "detail": "Sísmica, anticorrosión, rompe conector antes que mármol"
      },
      {
        "name": "Columna tambores empolion",
        "detail": "10-12 tambores Partenón, éntasis/curvatura regla y cincel dentado"
      },
      {
        "name": "Cubierta madera+teja, cercha siciliana debatida",
        "detail": "Cumbrera/correas/cabios; Klein 1998 vs apoyo-dintel continental"
      }
    ],
    "materials": [
      "Mármol pentélico/pario/naxio, caliza estucada",
      "Hierro/plomo Laurión, bronce, cáñamo",
      "Abeto/cedro, teja terracota Corinto c.700, teja mármol ática"
    ],
    "examples": [
      "Isthmia/Corinto s.VII",
      "Artemision Éfeso arcaico",
      "Afaia Egina",
      "Partenón",
      "Propileos/Erecteion/Niké",
      "Hefesto Atenas",
      "Zeus Olimpia",
      "Selinunte/Agrigento",
      "Epidauro teatro"
    ],
    "plates": [
      {
        "src": "assets/codex/techniques/I2_llana_bronce_minoica_met.jpg",
        "title": "Llana/cortador de bronce minoico, II milenio a.C. (antecedente egeo, no clásico)",
        "caption": "Herramienta plana de bronce tipo llana",
        "credit": "The Metropolitan Museum of Art, Bequest of Richard B. Seager 1926"
      },
      {
        "src": "assets/codex/techniques/I2_seccion_entablamento_dorico_smith1892.jpg",
        "title": "Sección del entablamento dórico y planta de cubierta (Smith 1892)",
        "caption": "Sección constructiva: arquitrabe, friso, cornisa, tejas y canalón; planta de cubierta",
        "credit": "T. R. Smith 1892, vía Internet Archive"
      },
      {
        "src": "assets/codex/techniques/I2_orden_dorico_seccion_smith1892.jpg",
        "title": "Orden dórico en sección/elevación (Smith 1892)",
        "caption": "Columnas, capitel, entablamento y frontón: sistema adintelado de piedra",
        "credit": "T. R. Smith 1892, vía Internet Archive"
      }
    ],
    "linkedWorkIds": [
      "partenon",
      "erecteion",
      "teatro-epidauro",
      "propileos",
      "tesoro-atreo"
    ]
  },
  {
    "eraId": "roma",
    "code": "I.3",
    "name": {
      "es": "Roma Republicana e Imperial",
      "en": "Republican & Imperial Rome"
    },
    "tools": [
      {
        "name": "Puntero/cincel/gradina/pico/sierra arena/taladro/torno hierro",
        "detail": "Herencia griega sistematizada"
      },
      {
        "name": "Groma, chorobates 20 pies, libra aquaria, dioptra, decempeda",
        "detail": "Ángulos rectos, nivel acueducto, distancia; agrimensores"
      },
      {
        "name": "Azuela/sierra/formón/barrena/cepillo, clavo/grapa hierro",
        "detail": "Cercha, cimbra y andamio como carpintería precisión"
      }
    ],
    "machines": [
      {
        "name": "Trispastos/pentaspastos/polyspastos",
        "detail": "Maderos cabeza pasador, troclea orbiculi, sucula palancas, tenazas en agujeros piedra"
      },
      {
        "name": "Tympanum rueda pisar + ergata cabrestante",
        "detail": "Estimación reconstruida ~3t torno 4 hombres, ~6t rueda 2 hombres; no ensayo romano"
      },
      {
        "name": "Cabrestantes múltiples/rodillos/rampa monolitos",
        "detail": "Baalbek 800t modelo Adam 1977 seis cabrestantes 144 hombres; posibilidad no verificación"
      },
      {
        "name": "Andamio mechinales + cimbra armatura",
        "detail": "Majencio: agujeros andamio, huella bóveda 1 pie, retirar andamio montar cimbra"
      }
    ],
    "systems": [
      {
        "name": "Opus quadratum/incertum/reticulatum/testaceum/mixtum/vittatum",
        "detail": "Paramento encofrado perdido sobre caementicium"
      },
      {
        "name": "Opus caementicium capas mano apisonadas",
        "detail": "No vertido fluido moderno; caementa + mortero cal-puzolana"
      },
      {
        "name": "Arco/bóveda/cúpula casetonada árido graduado",
        "detail": "Panteón 43,3m óculo 9m muro 6,4m, arcos descarga"
      },
      {
        "name": "Cercha madera >30m, opus signinum, puerto hidráulico",
        "detail": "Basílica; impermeable; encofrado sumergido Vitruvio 5.12"
      }
    ],
    "materials": [
      "Cal viva + puzolana Pozzuoli/Albanas hot mixing",
      "Ladrillo figlinae bessalis/sesquipedalis/bipedalis sellos",
      "Mármol imperial Carrara/Proconeso/Docimio barco"
    ],
    "examples": [
      "Portuno/Pompeya incertum",
      "Pont du Gard/Aqua Claudia",
      "Coliseo",
      "Foro/Mercados Trajano",
      "Panteón Adriano",
      "Termas Caracalla",
      "Basílica Majencio",
      "Baalbek trilitos",
      "Obeliscos Roma"
    ],
    "plates": [
      {
        "src": "assets/codex/techniques/I3_cincel_romano_met.jpg",
        "title": "Cincel romano de bronce y hueso",
        "caption": "Cincel con mango de hueso",
        "credit": "The Metropolitan Museum of Art, Rogers Fund 1917"
      },
      {
        "src": "assets/codex/techniques/I3_grua_vitruvio_barbaro1556.jpg",
        "title": "Máquinas de elevación de Vitruvio X.2 (ed. Barbaro 1556)",
        "caption": "Grabado: mástil/grúa con poleas, cabrestante y aparejos",
        "credit": "Edición Barbaro 1556, vía Internet Archive"
      },
      {
        "src": "assets/codex/techniques/I3_tornillo_agua_vitruvio1914.jpg",
        "title": "Tornillo de agua de Vitruvio X (grabado de Fra Giocondo 1511 reproducido en Morgan 1914)",
        "caption": "Tornillo de Arquímedes inclinado sobre canal, operario y cubos",
        "credit": "Morgan/Warren 1914, vía Internet Archive"
      }
    ],
    "linkedWorkIds": [
      "panteon",
      "coliseo",
      "termas",
      "teatro",
      "domus",
      "majencio",
      "pont-du-gard",
      "volubilis"
    ]
  },
  {
    "eraId": "edad-media",
    "code": "I.4",
    "name": {
      "es": "Edad Media · Bizancio, Islam y Gótico",
      "en": "Middle Ages · Byzantium, Islam & Gothic"
    },
    "tools": [
      {
        "name": "Plantillas de canteria y compas de logia",
        "detail": "Moldes de madera/chapa para dovelas y perfiles, compas, escuadra, plomada, cordel; geometria practica y corte de dovelas en Villard"
      },
      {
        "name": "Pico, escoda, cincel, gradina, maza",
        "detail": "Cadena cantera-desbaste-talla fina en logia-ajuste en obra; marcas de cantero para control de piezas/pago"
      },
      {
        "name": "Cartabon de armadura",
        "detail": "Triangulo que deduce pendiente, longitud de pares y cortes; prefabricacion de faldones, ensamble par-nudillo a garganta y quijada"
      },
      {
        "name": "Hacha, azuela, sierra de marco, barrena",
        "detail": "Carpinteria de armar y de lo blanco; luces de armadura hasta c.10 m"
      }
    ],
    "machines": [
      {
        "name": "Rueda de pisar / magna rota",
        "detail": "Gran rueda de madera accionada caminando en su interior, eje que enrolla cuerda, polea/aguilon; remontada por niveles sobre la fabrica, coexistio con esportillas y escaleras. Cifras populares de capacidad no verificadas aqui"
      },
      {
        "name": "Torno, cabrestante, poleas, llave de izado lewis",
        "detail": "Cargas menores, ajuste fino; lewis en mortaja cola de milano en cara superior del sillar"
      },
      {
        "name": "Andamio en mechinales",
        "detail": "Postes atados, voladizo desde huecos cuadrados en muro, plataformas de tablones"
      },
      {
        "name": "Cimbra de boveda",
        "detail": "Armazon de madera con curvatura del arco; primero nervios, luego plementos; reutilizacion por crujias"
      },
      {
        "name": "Sierra hidraulica y gato de tornillo de Villard",
        "detail": "Dibujos de taller c.1230; prueban conocimiento, no difusion general"
      }
    ],
    "systems": [
      {
        "name": "Gotico: arco apuntado + cruceria + arbotante",
        "detail": "Concentrar empujes en puntos, llevarlos sobre laterales a contrafuertes con pinaculos, liberar muro para vidriera; debate nervio activo vs cascara a compresion"
      },
      {
        "name": "Tapial andalusi",
        "detail": "Encofrado costales/costaleras/agujas, tongadas apisonadas tierra-cal-piedra; tipos tierra, hormigon de cal, calicastrado; modulo c.0,85-0,95 m en Jerez"
      },
      {
        "name": "Ladrillo mudéjar y arcos islamicos",
        "detail": "Soga y tizon, esquinilla, sardinel, espina de pez; herradura, lobulado, entrecruzado"
      },
      {
        "name": "Mocárabe / muqarnas",
        "detail": "Celdas prismaticas modulares en hiladas voladas, transicion cuadrado-cupula; piedra, ladrillo o yeso/madera segun region"
      },
      {
        "name": "Armadura de par y nudillo / carpinteria de lo blanco",
        "detail": "Estructura-techo-programa geometrico de lazo con cartabon"
      }
    ],
    "materials": [
      "Piedra, cal, madera, plomo, hierro, vidrio",
      "Tierra/marga, cal, ladrillo, yeso, ceramica vidriada"
    ],
    "examples": [
      "Saint-Denis 1140-44",
      "Notre-Dame de Paris desde 1163",
      "Chartres 1194-1220",
      "Amiens 1220-70",
      "Beauvais coro, colapso parcial 1284",
      "Mezquita de Cordoba 785-987",
      "Aljaferia s.XI",
      "Giralda/Kutubiyya s.XII",
      "Alhambra ss.XIII-XIV"
    ],
    "plates": [
      {
        "src": "assets/codex/techniques/I4_clave_boveda_met.jpg",
        "title": "Clave de bóveda de caliza con marca de cantero, Alemania ca.1220-30",
        "caption": "Dovela clave en cruz con rosetón tallado (la marca de cantero no se aprecia en esta vista)",
        "credit": "The Metropolitan Museum of Art, Gift of Clarence H. Mackay et al. 1928"
      },
      {
        "src": "assets/codex/techniques/I4_grua_rueda_viollet.jpg",
        "title": "Engin medieval: grúa de rueda/torno (Viollet-le-Duc, Dictionnaire t.5, «Engin»)",
        "caption": "Grúa con gran rueda de cabrestante, pluma, poleas y planta del bastidor",
        "credit": "Viollet-le-Duc, vía Internet Archive"
      },
      {
        "src": "assets/codex/techniques/I4_grua_piedra_viollet.jpg",
        "title": "Engin medieval levantando un sillar (Viollet-le-Duc t.5)",
        "caption": "Grúa de madera con torno, polea y sillar colgando; operarios",
        "credit": "Viollet-le-Duc, vía Internet Archive"
      }
    ],
    "linkedWorkIds": [
      "santa-sofia",
      "mezquita-cordoba",
      "notre-dame",
      "alhambra",
      "kutubiyya",
      "torre-hassan",
      "bou-inania"
    ]
  },
  {
    "eraId": "renacimiento",
    "code": "I.5",
    "name": {
      "es": "Renacimiento y Manierismo",
      "en": "Renaissance & Mannerism"
    },
    "tools": [
      {
        "name": "Dibujo ortogonal, perspectiva, maqueta",
        "detail": "Proyecto dibujado que separa concepcion y ejecucion, contrato por traza"
      },
      {
        "name": "Plantillas estereotomicas / montea",
        "detail": "Corte de piedra de piezas complejas: trompas, esviados, caracoles"
      }
    ],
    "machines": [
      {
        "name": "Maquinas de Brunelleschi",
        "detail": "Grua giratoria, malacate de tres velocidades por bueyes, plataforma movil; estudiadas por Leonardo en taller de Verrocchio, bola de linterna 1472"
      },
      {
        "name": "Maquinas civiles de Leonardo",
        "detail": "Codice Atlantico, elevar materiales pesados a gran altura inspirado en Brunelleschi"
      },
      {
        "name": "Torre y cabrestantes de Fontana 1586",
        "detail": "Traslado/ereccion obelisco vaticano, coordinacion por senales, 38 laminas"
      }
    ],
    "systems": [
      {
        "name": "Cupula Brunelleschi espina de pez sin cimbra completa",
        "detail": "Doble cascara ladrillo, perfil apuntado octogonal, cadenas, anillos autoportantes, ladrillos a sardinel que impiden deslizamiento, corda blanda"
      },
      {
        "name": "Boveda tabicada Corona de Aragon",
        "detail": "Ladrillo plano + yeso, ligera y economica, desde c.1382 Valencia a Zaragoza"
      },
      {
        "name": "Estereotomia manierista",
        "detail": "151 soluciones en Vandelvira frente a 51 en de l'Orme"
      },
      {
        "name": "Sinan Selimiye octogono de 8 pilares",
        "detail": "Cupula c.31,3-31,5 m segun UNESCO/TDV, contrarresto oculto, plomo"
      }
    ],
    "materials": [
      "Ladrillo estructural ligero, cal-puzolana, piedra serena, marmol, madera, hierro"
    ],
    "examples": [
      "Cupula Florencia 1420-36",
      "San Pedro Vaticano Bramante-Miguel Angel",
      "El Escorial 1563-84",
      "Ubeda/Baeza Vandelvira",
      "Selimiye Edirne 1568-75",
      "Chambord/Anet de l'Orme"
    ],
    "plates": [
      {
        "src": "assets/codex/techniques/I5_castello_obelisco_fontana1590.jpg",
        "title": "Castello: andamio-torre para bajar el obelisco vaticano (Fontana 1590)",
        "caption": "Torre de madera arriostrada con cuerdas, poleas y cabrestantes alrededor del obelisco",
        "credit": "Domenico Fontana 1590, grabados Natale Bonifacio; escaneo Smithsonian Libraries vía Internet Archive"
      },
      {
        "src": "assets/codex/techniques/I5_planta_argani_fontana1590.jpg",
        "title": "Planta de la operación: disposición de cabrestantes (argani) (Fontana 1590)",
        "caption": "Planta con obelisco, castello y decenas de cabrestantes radiando cuerdas",
        "credit": "Domenico Fontana 1590, grabados Natale Bonifacio; escaneo Smithsonian Libraries vía Internet Archive"
      },
      {
        "src": "assets/codex/techniques/I5_ereccion_obelisco_fontana1590.jpg",
        "title": "Erección del obelisco con castello y aparejos (Fontana 1590)",
        "caption": "Obelisco vertical dentro del castello, mástiles laterales y cabrestantes en la base",
        "credit": "Domenico Fontana 1590, grabados Natale Bonifacio; escaneo Smithsonian Libraries vía Internet Archive"
      }
    ],
    "linkedWorkIds": [
      "santa-maria-fiore",
      "tempietto",
      "villa-rotonda",
      "san-pedro-vaticano",
      "capitolio"
    ]
  },
  {
    "eraId": "barroco",
    "code": "I.6",
    "name": {
      "es": "Barroco y Clasicismo",
      "en": "Baroque & Classicism"
    },
    "tools": [
      {
        "name": "Sagoma para correr molduras",
        "detail": "Plantilla de perfil sobre nucleo de ladrillo saliente para estuco/yeso in situ"
      },
      {
        "name": "Geometria de ovalos y maquetas grandes",
        "detail": "Compas, dibujo de taller, modelos de cupula"
      }
    ],
    "machines": [
      {
        "name": "Andamiaje romano de restauracion",
        "detail": "Desde 2a mitad s.XVII para San Pedro/Panteon/Letran, carpinteros Fabbrica di San Pietro, modelo europeo"
      },
      {
        "name": "Cabrestantes, poleas, gruas de aguilón, mechinales buche pontaie",
        "detail": "Revestimiento y nucleo subian hilada a hilada con andamio apoyado en fabrica"
      }
    ],
    "systems": [
      {
        "name": "Fabrica romana a sacco y estuco armado",
        "detail": "Dos hojas ladrillo + nucleo cascote cal-puzolana; estuco sobre armadura hierro, capas nucleo/cuerpo/piel cal-marmol"
      },
      {
        "name": "Cupulas ovales y anillos",
        "detail": "Ladrillo Italia/piedra Espana, anillos hierro/piedra/madera; Carlo Fontana 1694 espesor base 3/4 tambor"
      },
      {
        "name": "Boveda tabicada barroca espanola sin cimbra",
        "detail": "Dos hojas ladrillo c.10 cm, rapida y economica, jaharrada con yeso decorado"
      },
      {
        "name": "Cupula tabicada Desamparados Valencia 1701",
        "detail": "Oval, c.60 mm, luz mayor 18,5 m, sin cimbra, 126 hierros a cupula exterior"
      },
      {
        "name": "Guarini arcos entrelazados",
        "detail": "Geometria procedimental y estereotomia, Santo Sudario/San Lorenzo Turin"
      },
      {
        "name": "Wren St Paul triple cupula y cadena",
        "detail": "Cono oculto ladrillo 1ft6in con cadena hierro sostiene linterna, exterior madera-plomo, Hooke catenaria c.1671"
      }
    ],
    "materials": [
      "Ladrillo, cal-puzolana, yeso, travertino, marmol, bronce, madera, plomo, hierro"
    ],
    "examples": [
      "San Pedro cupula y columnata",
      "Sant'Andrea al Quirinale",
      "San Carlo alle Quattro Fontane",
      "Santo Sudario y San Lorenzo Turin",
      "Invalides Paris",
      "St Paul's Londres 1675-1711",
      "Desamparados Valencia"
    ],
    "plates": [
      {
        "src": "assets/codex/techniques/I6_poleas_leupold1725.jpg",
        "title": "Poleas y aparejos (Leupold, Theatrum Machinarum: Heb-Zeuge, 1725, Tab. V)",
        "caption": "Diagramas de poleas fijas/móviles, pesos y ventaja mecánica",
        "credit": "Jacob Leupold 1725, vía Internet Archive/BSB"
      },
      {
        "src": "assets/codex/techniques/I6_tripode_tornillo_leupold1725.jpg",
        "title": "Trípode con tornillo de elevación y ganchos (Leupold 1725, Tab. XVII)",
        "caption": "Trípode, husillo roscado, ganchos y herrajes de elevación",
        "credit": "Jacob Leupold 1725, vía Internet Archive/BSB"
      },
      {
        "src": "assets/codex/techniques/I6_rueda_elevacion_leupold1725.jpg",
        "title": "Gran rueda de elevación / torno de jaula (Leupold 1725, Tab. XXX)",
        "caption": "Rueda treadwheel doble con eje vertical y estructura de madera",
        "credit": "Jacob Leupold 1725, vía Internet Archive/BSB"
      }
    ],
    "linkedWorkIds": [
      "san-carlo",
      "versalles",
      "plaza-san-pedro",
      "bab-mansour",
      "taj-mahal"
    ]
  },
  {
    "eraId": "industrial-vanguardias",
    "code": "I.7",
    "name": {
      "es": "Era Industrial y Vanguardias",
      "en": "Industrial Age & Avant-Garde"
    },
    "tools": [
      {
        "name": "Máquina-herramienta",
        "detail": "Torno, taladro, fresadora: precisión para piezas intercambiables y uniones atornilladas/remachadas."
      },
      {
        "name": "Martillo de vapor y laminación",
        "detail": "Forja y perfiles laminados (angulares, vigas I, carriles) como alfabeto estructural."
      },
      {
        "name": "Remachado en caliente",
        "detail": "Equipo de 4; 2,5 millones de remaches en Torre Eiffel, ~2/3 en taller."
      },
      {
        "name": "Estática gráfica y cálculo de celosías",
        "detail": "Culmann 1866; Whipple 1847: estructura verificable, no solo empirismo."
      }
    ],
    "machines": [
      {
        "name": "Grúa de vapor",
        "detail": "Pluma giratoria sobre raíles/pontona, de puertos y ferrocarriles."
      },
      {
        "name": "Grúa trepadora Eiffel",
        "detail": "Grúas vapor ~12t por pilar subiendo por vías de ascensores; piezas ≤5m/≤3t fijadas por grúa."
      },
      {
        "name": "Gatos hidráulicos y cajas de arena",
        "detail": "Nivelación milimétrica de pilares inclinados Torre Eiffel."
      },
      {
        "name": "Cajones neumáticos",
        "detail": "Aire comprimido para cimentar bajo nivel freático, técnica de puentes."
      },
      {
        "name": "Ascensor seguro Otis",
        "detail": "Demostración Crystal Palace Nueva York 1854; condición del rascacielos."
      }
    ],
    "systems": [
      {
        "name": "Hierro fundido",
        "detail": "Compresión, frágil a tracción; columnas huecas-bajante Crystal Palace 1851."
      },
      {
        "name": "Hierro forjado/pudelado",
        "detail": "Tracción, celosías, Torre Eiffel en hierro de Pompey, no acero."
      },
      {
        "name": "Acero Bessemer/Siemens-Martin",
        "detail": "Bessemer 1856 abarata acero en masa; esqueleto Chicago 1884-85."
      },
      {
        "name": "Hormigón armado Monier/Hennebique",
        "detail": "Monier patente FR77165 16-7-1867; Hennebique 1892 sistema completo con estribos y barras dobladas."
      },
      {
        "name": "Prefabricación por kit",
        "detail": "Crystal Palace módulo vidrio 49in/retícula 24ft; Eiffel 18.038 piezas de taller."
      }
    ],
    "materials": [
      "Cemento Portland",
      "Vidrio plano industrial",
      "Transporte ferroviario/vapor"
    ],
    "examples": [
      "Ironbridge 1779",
      "Crystal Palace Londres 1851",
      "Torre Eiffel 1887-89",
      "Home Insurance Building Chicago 1884-85",
      "Forth Bridge 1890",
      "Galería de Máquinas París 1889"
    ],
    "plates": [
      {
        "src": "assets/codex/techniques/I7_grua_montaje_eiffel1900.jpg",
        "title": "Grúas de montaje en la Torre Eiffel (foto en Eiffel, La tour de 300 mètres, 1900)",
        "caption": "Foto de obra: grúa y estructura de celosía en montaje",
        "credit": "Gustave Eiffel 1900, vía Internet Archive/BnF"
      },
      {
        "src": "assets/codex/techniques/I7_montaje_celosia_eiffel1900.jpg",
        "title": "Montaje de viga de celosía con grúa (esquema Eiffel 1900)",
        "caption": "Esquema de izado/colocación de pieza de celosía remachada",
        "credit": "Gustave Eiffel 1900, vía Internet Archive/BnF"
      },
      {
        "src": "assets/codex/techniques/I7_encofrado_forjado_mensch1904.jpg",
        "title": "Encofrado y apeo de forjado de hormigón armado (Mensch 1904, foto)",
        "caption": "Foto interior: puntales y encofrado de vigas/forjado RC en obra",
        "credit": "L. J. Mensch 1904, vía Internet Archive"
      }
    ],
    "linkedWorkIds": [
      "crystal-palace",
      "torre-eiffel",
      "puente-brooklyn",
      "estacion-atocha",
      "sagrada-familia"
    ]
  },
  {
    "eraId": "movimiento-moderno",
    "code": "I.8",
    "name": {
      "es": "Movimiento Moderno",
      "en": "Modern Movement"
    },
    "tools": [
      {
        "name": "Soldadura eléctrica por arco",
        "detail": "Desplaza remache en acero desde años 1920-30."
      },
      {
        "name": "Vibrador de hormigón",
        "detail": "Compactación, hormigones resistentes, secciones esbeltas."
      },
      {
        "name": "Encofrado metálico/contrachapado y cimbra tubular",
        "detail": "Reutilización y racionalización."
      },
      {
        "name": "Método de Cross 1930",
        "detail": "Cálculo de pórticos hiperestáticos."
      }
    ],
    "machines": [
      {
        "name": "Grúa torre eléctrica",
        "detail": "Modelos pequeños 1-3t principios s.XX; generalización posguerra, Liebherr TK10 1949 automontante."
      },
      {
        "name": "Encofrado deslizante",
        "detail": "Silos principios s.XX, MacDonald 1910/patente 1917; Bygging 1944 a vivienda."
      },
      {
        "name": "Montacargas y grúa móvil diésel-eléctrica",
        "detail": "Obra en altura y prefabricado pesado."
      }
    ],
    "systems": [
      {
        "name": "Dom-Ino / Cinco Puntos",
        "detail": "1914-15 losas+pilares retranqueados+escalera; planta/fachada libre."
      },
      {
        "name": "Bauhaus esqueleto + fachada vidrio",
        "detail": "UNESCO: HA, vidrio, acero; skeleton construction, glass facades."
      },
      {
        "name": "Muro cortina",
        "detail": "Lever House 1952 primer curtain wall NY; Seagram 1958 canon bronce/vidrio."
      },
      {
        "name": "Hormigón pretensado Freyssinet",
        "detail": "Patente FR680.547 2-10-1928; pre/postesado, dovelas."
      },
      {
        "name": "Prefabricación pesada vivienda",
        "detail": "Grandes paneles posguerra; velocidad vs patología juntas."
      },
      {
        "name": "Cúpula geodésica / láminas",
        "detail": "Bauersfeld 1926, Fuller 1940s, Weatherbreak 1950 >1000 tubos aluminio."
      }
    ],
    "materials": [
      "Vidrio flotado Pilkington 1959",
      "Hormigón premezclado y cemento a granel",
      "Aluminio, sellantes, aislamiento sintético"
    ],
    "examples": [
      "Bauhaus Dessau 1925-26",
      "Weissenhof 1927",
      "Villa Savoye 1928-31",
      "Unité Marsella 1947-52",
      "Lever House 1952",
      "Seagram 1958",
      "Centre Pompidou 1971-77 (transición)"
    ],
    "plates": [
      {
        "src": "assets/codex/techniques/I8_elevador_hormigon_1925.jpg",
        "title": "Carro y elevador de hormigón (Saurbrey & Lowndes 1925)",
        "caption": "Carretilla/carro de hormigón y cubo de elevador (concrete elevator)",
        "credit": "Saurbrey & Lowndes 1925, vía Internet Archive"
      },
      {
        "src": "assets/codex/techniques/I8_encofrado_muros_1925.jpg",
        "title": "Encofrados de muros de hormigón (1925)",
        "caption": "Seis esquemas axonométricos de encofrado de muro con marcos y tirantes",
        "credit": "Saurbrey & Lowndes 1925, vía Internet Archive"
      },
      {
        "src": "assets/codex/techniques/I8_encofrado_metalico_obra_1925.jpg",
        "title": "Edificio en construcción con encofrado de chapa metálica (1925)",
        "caption": "Grabado de obra: muros encofrados, andamios y mástil de elevación",
        "credit": "Saurbrey & Lowndes 1925, vía Internet Archive"
      }
    ],
    "linkedWorkIds": [
      "villa-savoye",
      "pabellon-barcelona",
      "casa-cascada",
      "villa-mairea",
      "ronchamp",
      "hipodromo-zarzuela",
      "nid-dabeille"
    ]
  },
  {
    "eraId": "contemporanea",
    "code": "I.9",
    "name": {
      "es": "Arquitectura Contemporánea",
      "en": "Contemporary Architecture"
    },
    "tools": [
      {
        "name": "Escáner láser, dron, estación total robótica",
        "detail": "Replanteo y as-built contra modelo."
      },
      {
        "name": "CNC, corte láser/plasma, soldadura robotizada",
        "detail": "Fabricación digital de componentes."
      },
      {
        "name": "BIM/gemelo digital",
        "detail": "4D/5D, interferencias, robótica guiada por BIM lazo cerrado."
      }
    ],
    "machines": [
      {
        "name": "Grúa torre trepadora con telemetría",
        "detail": "Anticollisión, limitador momento, pluma abatible urbana."
      },
      {
        "name": "Encofrado trepante/deslizante automatizado",
        "detail": "Núcleo adelantado rascacielos, plataforma autotrepadora."
      },
      {
        "name": "Ascensor cremallera y PEMP",
        "detail": "Personas/materiales y trabajo en altura seguro."
      }
    ],
    "systems": [
      {
        "name": "Diagrid y estructura espacial",
        "detail": "Nudos fundidos, doble capa, gridshell, ETFE."
      },
      {
        "name": "Muro cortina unitized/doble piel",
        "detail": "Taller, baja emisividad, fotovoltaico, balance energético."
      },
      {
        "name": "CLT madera ingenieril",
        "detail": "Panel cruzado encolado; sostenibilidad condicional según ACV/fin de vida."
      },
      {
        "name": "Impresión 3D hormigón",
        "detail": "Sin encofrado, pero tinta alta en cemento, anisotropía, armadura/normativa."
      },
      {
        "name": "Prefabricación DfMA/módulos",
        "detail": "Tolerancia fábrica, montaje rápido, desmontaje/reuso."
      },
      {
        "name": "Rehabilitación/refuerzo",
        "detail": "FRP, protección catódica, mejora energética sin demoler carbono incorporado."
      }
    ],
    "materials": [
      "EPD/pasaporte materiales",
      "Cementos bajo clínker, UHPC, áridos reciclados",
      "Cadenas globales vs proximidad"
    ],
    "examples": [
      "Centre Pompidou 1977",
      "HSBC Hong Kong 1985",
      "Guggenheim Bilbao 1997",
      "Burj Khalifa 2010",
      "CCTV Pekín 2012",
      "Mjøstårnet 2019 CLT",
      "Sara Kulturhus 2021 CLT"
    ],
    "plates": [
      {
        "src": "assets/codex/techniques/I9_panel_clt_mdpi2023.jpg",
        "title": "Panel prefabricado de CLT (De Araujo et al., Forests 2023, Fig.4)",
        "caption": "Esquema isométrico de panel CLT de cinco capas",
        "credit": "De Araujo et al. 2023, Forests/MDPI, CC BY 4.0"
      },
      {
        "src": "assets/codex/techniques/I9_capas_clt_mdpi2023.jpg",
        "title": "Capas y ejes del panel CLT (Forests 2023, Fig.5)",
        "caption": "Layup de capas cruzadas y direcciones de ejes",
        "credit": "De Araujo et al. 2023, adaptado de Breneman, CC BY 4.0"
      },
      {
        "src": "assets/codex/techniques/I9_fabricacion_clt_mdpi2023.jpg",
        "title": "Fabricación del CLT por etapas (Forests 2023, Fig.6)",
        "caption": "Diagrama de proceso: tablones, encolado, prensado, mecanizado",
        "credit": "De Araujo et al. 2023, Forests/MDPI, CC BY 4.0"
      }
    ],
    "linkedWorkIds": [
      "guggenheim-bilbao",
      "opera-sidney",
      "hassan-ii",
      "gran-teatro-rabat",
      "burj-khalifa"
    ]
  }
];

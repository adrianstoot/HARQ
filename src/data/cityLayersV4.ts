export type CityLayerStageId =
  | 'fundacion'
  | 'expansion'
  | 'ensanche'
  | 'metropoli'
  | 'contemporanea';

export type CertaintyLevel = 'verificada' | 'probable' | 'hipotetica';

export interface CityLayerElement {
  nombre: string;
  tipo: string;
  coordenadas: [number, number] | null; // [lat, lng] or null (never invented!)
  certeza: CertaintyLevel;
  obraId: string | null;
  nota?: string;
}

export interface CityLayerV4 {
  id: CityLayerStageId;
  fechas: string;
  titulo: string;
  principioUrbano: string;
  descripcion: string;
  elementos: CityLayerElement[];
  fuentes: { nombre: string; url: string }[];
  pendientes: string[];
}

export interface CityLayeredStudyV4 {
  ciudadId: string;
  nombre: string;
  pais: string;
  countryCode: string;
  corteReferencia?: string;
  anclaCoords: [number, number] | null; // [lat, lng]
  anclaNota?: string;
  capas: CityLayerV4[];
  paqueteExternoNota?: string;
}

/**
 * Capas urbanas estructuradas (fundación → expansión → ensanche → metrópoli)
 * a partir de 04_ciudades_urbanismo/ESQUEMA_CAPAS_CIUDAD.md y 07_roma_volubilis/REFERENCIA_ROMA_VOLUBILIS.md.
 * Ninguna coordenada ni elemento no verificado se inventa.
 */
export const CITY_LAYERS_V4: Record<string, CityLayeredStudyV4> = {
  roma: {
    ciudadId: 'roma',
    nombre: 'Roma',
    pais: 'Italia',
    countryCode: 'IT',
    corteReferencia: 'Corte c. 180 d. C. (Cinco Buenos Emperadores)',
    anclaCoords: [41.8986, 12.4769],
    anclaNota: 'Ancla en Panteón de Roma (corte c. 180 d. C., sin Murallas Aurelianas ni edificios posteriores).',
    paqueteExternoNota:
      'Referencia externa documentada: paquete Cinco Buenos Emperadores (112 elementos urbanos, 25 coordenadas verificadas, 87 null, 38 planos reales) almacenado en Drive (835 MB), aún no extraído en local.',
    capas: [
      {
        id: 'fundacion',
        fechas: '753 a. C. – s. I a. C.',
        titulo: 'Fundación, colinas y República',
        principioUrbano: 'Núcleo polinuclear sobre vado del Tíber, muralla serviana y foro republicano.',
        descripcion:
          'Consolidación del pomerium, articulación entre el valle del Foro, el Capitolio y el Palatino, y apertura de vías consulares hacia el Mediterráneo.',
        elementos: [
          {
            nombre: 'Área del Foro y eje capitolino',
            tipo: 'espacio cívico',
            coordenadas: null,
            certeza: 'probable',
            obraId: null,
            nota: 'Coordenada puntual exacta reservada al paquete Cinco Emperadores (Drive).',
          },
        ],
        fuentes: [{ nombre: 'Parco archeologico del Colosseo', url: 'https://colosseo.it/en/' }],
        pendientes: ['Integrar los 112 elementos y 38 planos reales cuando se extraiga el paquete de Drive'],
      },
      {
        id: 'expansion',
        fechas: '72 – c. 180 d. C.',
        titulo: 'Expansión imperial (corte c. 180 d. C.)',
        principioUrbano: 'Monumentalización axial en Campo de Marte y valle del Coliseo; SIN Murallas Aurelianas (271 d. C.) ni edificios posteriores.',
        descripcion:
          'Auge constructivo en opus caementicium bajo Flavios y Antoninos. En este corte cronológico entran exclusivamente obras anteriores a c. 180 d. C.: quedan estrictamente excluidas las Termas de Caracalla (212 d. C.) y la Basílica de Majencio (308 d. C.).',
        elementos: [
          {
            nombre: 'Coliseo (Anfiteatro Flavio)',
            tipo: 'espectáculo',
            coordenadas: [41.8902, 12.4922],
            certeza: 'verificada',
            obraId: 'coliseo',
          },
          {
            nombre: 'Panteón de Roma',
            tipo: 'templo / rotonda',
            coordenadas: [41.8986, 12.4769],
            certeza: 'verificada',
            obraId: 'panteon',
          },
          {
            nombre: 'Reconstrucciones tipo Piranesi (láminas especulativas)',
            tipo: 'restitución gráfica',
            coordenadas: null,
            certeza: 'hipotetica',
            obraId: null,
            nota: 'Rotulado explícitamente como fantasma especulativo, nunca como plano arqueológico.',
          },
        ],
        fuentes: [
          { nombre: 'Parco archeologico del Colosseo', url: 'https://colosseo.it/en/' },
          { nombre: 'Ministero della Cultura — Pantheon', url: 'https://www.pantheonroma.com/' },
        ],
        pendientes: ['Añadir los 23 elementos restantes con coordenada verificada desde Drive'],
      },
      {
        id: 'metropoli',
        fechas: 's. III – s. XXI',
        titulo: 'Estratos posteriores (fuera del corte 180 d. C.)',
        principioUrbano: 'Superposición de grandes termas tardías, Renacimiento, Barroco y ciudad contemporánea.',
        descripcion:
          'Incluye las obras de Roma posteriores a 180 d. C. presentes en HARQ (Termas de Caracalla, Basílica de Majencio, Santa Constanza, Santa María la Mayor, Tempietto, Capitolio, Il Gesù, San Carlo, MAXXI).',
        elementos: [
          { nombre: 'Termas Imperiales de Caracalla (212 d. C.)', tipo: 'termas', coordenadas: null, certeza: 'verificada', obraId: 'termas' },
          { nombre: 'Basílica de Majencio (308 d. C.)', tipo: 'basílica', coordenadas: null, certeza: 'verificada', obraId: 'majencio' },
          { nombre: 'Museo MAXXI (2010)', tipo: 'museo', coordenadas: null, certeza: 'verificada', obraId: 'museo-maxxi' },
        ],
        fuentes: [{ nombre: 'Catálogo HARQ (11 obras en Roma · Vaticano aparte)', url: 'https://colosseo.it/en/' }],
        pendientes: [],
      },
    ],
  },
  volubilis: {
    ciudadId: 'volubilis',
    nombre: 'Volubilis',
    pais: 'Marruecos',
    countryCode: 'MA',
    corteReferencia: 'Corte de congelación recomendado: 217–218 d. C.',
    anclaCoords: [34.07408, -5.55537],
    anclaNota: 'Ancla exacta en el Arco de Caracalla (34.07408, -5.55537). NO usar el punto UNESCO desplazado al oeste.',
    paqueteExternoNota:
      'Referencia externa documentada: paquete VOLUBILIS_HARQ.zip (105 elementos, 18 coordenadas verificadas, 87 null, 67 fotos reales, 11 redibujos CC rotulados, 65 referencias) en Drive (56 MB), aún no extraído en local.',
    capas: [
      {
        id: 'fundacion',
        fechas: 's. III a. C. – 40 d. C.',
        titulo: 'Ciudad mauritana (pre-romana)',
        principioUrbano: 'Asentamiento fortificado sobre espolón fértil del Zerhoun.',
        descripcion: 'Núcleo mauritano anterior a la anexión romana de Mauritania Tingitana, integrado luego en la trama urbana provincial.',
        elementos: [
          {
            nombre: 'Trama mauritana primitiva',
            tipo: 'núcleo fundacional',
            coordenadas: null,
            certeza: 'probable',
            obraId: null,
          },
        ],
        fuentes: [{ nombre: 'UNESCO World Heritage List — Archaeological Site of Volubilis (836)', url: 'https://whc.unesco.org/en/list/836/' }],
        pendientes: ['Integrar capas completas al extraer VOLUBILIS_HARQ.zip'],
      },
      {
        id: 'expansion',
        fechas: '40 – 218 d. C.',
        titulo: 'Municipio romano · corte 218 d. C.',
        principioUrbano: 'Decumanus maximus monumental, Foro, Basílica, Arco de Caracalla y domus con mosaicos.',
        descripcion:
          'Culminación urbana bajo los Severos en torno al Arco de Caracalla (217 d. C.), el eje porticado y las grandes domus de élite.',
        elementos: [
          {
            nombre: 'Arco de Caracalla (ancla oficial de la ciudad)',
            tipo: 'arco triunfal',
            coordenadas: [34.07408, -5.55537],
            certeza: 'verificada',
            obraId: 'volubilis',
            nota: 'Punto ancla correcto (el marcador UNESCO queda desplazado al oeste).',
          },
          {
            nombre: 'Basílica y conjunto de Domus de Orfeo',
            tipo: 'conjunto monumental / residencial',
            coordenadas: null,
            certeza: 'verificada',
            obraId: 'volubilis',
            nota: 'Coordenadas individuales reservadas al paquete VOLUBILIS_HARQ.zip.',
          },
        ],
        fuentes: [{ nombre: 'UNESCO World Heritage List (836)', url: 'https://whc.unesco.org/en/list/836/' }],
        pendientes: ['Volcar 18 coordenadas verificadas, 67 fotos y 11 planos redibujados desde Drive'],
      },
    ],
  },
  valencia: {
    ciudadId: 'valencia',
    nombre: 'Valencia',
    pais: 'España',
    countryCode: 'ES',
    corteReferencia: '6 capas verificadas: romana → árabe → gótica → barroca → modernista → CAC',
    anclaCoords: [39.4744325, -0.3782604],
    anclaNota: 'Coordinación directa con las 16 obras de Valencia y las 10 entradas pendientes/no construidas de v4.',
    capas: [
      {
        id: 'fundacion',
        fechas: '138 a. C. – s. IV / 711 – 1238',
        titulo: 'Fundación romana (Valentia) y expansión árabe (Balansiya)',
        principioUrbano: 'Cardo-Decumanus en isla fluvial del Turia y muralla islámica posterior.',
        descripcion:
          'Almoina conserva la estratigrafía del foro romano; el Portal de Valldigna marca el trazado de la muralla islámica del siglo XI abierto en 1400.',
        elementos: [
          { nombre: 'Almoina / huella romana', tipo: 'arqueología', coordenadas: [39.4761697, -0.3741005], certeza: 'verificada', obraId: null, nota: 'Sin foto libre descargada aún (HTTP 429 Commons).' },
          { nombre: 'Portal de Valldigna (huella muralla árabe)', tipo: 'muralla / puerta', coordenadas: [39.477563, -0.3786202], certeza: 'verificada', obraId: null, nota: 'Portal verificado; trazado de muralla sin punto único.' },
        ],
        fuentes: [{ nombre: 'Ayuntamiento de Valencia — Portal de Valldigna', url: 'https://www.valencia.es/-/infociudad-portal-de-valldigna' }],
        pendientes: ['Fotos libres de Almoina y Portal de Valldigna'],
      },
      {
        id: 'expansion',
        fechas: '1238 – 1750',
        titulo: 'Expansión gótica y barroca (Ciutat Vella)',
        principioUrbano: 'Catedral, Lonja, puertas fortificadas (Serranos/Quart) y escenografía barroca.',
        descripcion: 'Consolidación intramuros gótica y transformación barroca en plazas urbanas y cúpulas tabicadas azules.',
        elementos: [
          { nombre: 'Catedral + Micalet', tipo: 'catedral', coordenadas: [39.475568, -0.3751126], certeza: 'verificada', obraId: 'catedral-miguelete-valencia' },
          { nombre: 'Lonja de la Seda', tipo: 'lonja civil', coordenadas: [39.4744325, -0.3782604], certeza: 'verificada', obraId: 'lonja-seda-valencia' },
          { nombre: 'Torres de Serranos', tipo: 'puerta', coordenadas: [39.479281, -0.3761743], certeza: 'verificada', obraId: 'torres-serranos-valencia' },
          { nombre: 'Basílica de los Desamparados', tipo: 'basílica oval', coordenadas: [39.4762312, -0.3748208], certeza: 'verificada', obraId: 'basilica-desamparados-valencia' },
          { nombre: 'Baños del Almirante', tipo: 'baños', coordenadas: null, certeza: 'verificada', obraId: null, nota: 'Coordenadas null (Nominatim solo devolvió la calle).' },
        ],
        fuentes: [{ nombre: 'UNESCO — La Lonja de la Seda (782)', url: 'https://whc.unesco.org/en/list/782/' }],
        pendientes: ['Integrar fotos libres de Torres de Quart, Palau de la Generalitat, Patriarca, San Nicolás y Santa Catalina'],
      },
      {
        id: 'ensanche',
        fechas: '1865 – 1928',
        titulo: 'Ensanche y Modernismo',
        principioUrbano: 'Derribo de murallas, ensanche ortogonal, hierro, vidrio y cerámica vidriada.',
        descripcion: 'Apertura de la estación ferroviaria y grandes mercados modernos en diálogo con el casco histórico.',
        elementos: [
          { nombre: 'Estación del Norte', tipo: 'ferroviario', coordenadas: [39.4661332, -0.3777723], certeza: 'verificada', obraId: 'estacion-norte-valencia' },
          { nombre: 'Mercado Central', tipo: 'mercado', coordenadas: [39.4734917, -0.3789053], certeza: 'verificada', obraId: 'mercado-central-valencia' },
          { nombre: 'Mercado de Colón', tipo: 'mercado', coordenadas: [39.4693424, -0.3681602], certeza: 'verificada', obraId: 'mercado-colon-valencia' },
        ],
        fuentes: [{ nombre: 'Adif — Rehabilitación Estación del Norte', url: 'https://www.adif.es/w/inicio-obras-fase-principal-renovacion-valencia-nord' }],
        pendientes: [],
      },
      {
        id: 'metropoli',
        fechas: '1996 – 2026',
        titulo: 'Metrópoli contemporánea y cauce del Turia (CAC)',
        principioUrbano: 'Reconversión lineal del antiguo cauce en eje verde y cultural.',
        descripcion: '7 piezas construidas con fotos CC y coordenadas OSM verificadas más 2 propuestas no construidas registradas aparte.',
        elementos: [
          { nombre: 'Palau de les Arts Reina Sofía', tipo: 'ópera / cultura', coordenadas: [39.458032, -0.3559094], certeza: 'verificada', obraId: 'valencia-cac-palau-arts' },
          { nombre: 'L’Hemisfèric', tipo: 'planetario', coordenadas: [39.4566825, -0.353881], certeza: 'verificada', obraId: 'valencia-cac-hemisferic' },
          { nombre: 'Museu de les Ciències Príncipe Felipe', tipo: 'museo', coordenadas: [39.4556449, -0.3513033], certeza: 'verificada', obraId: 'valencia-cac-museu-ciencies' },
          { nombre: 'L’Oceanogràfic', tipo: 'parque marino', coordenadas: [39.4530495, -0.3471814], certeza: 'verificada', obraId: 'valencia-cac-oceanografic' },
          { nombre: 'Pont de l’Assut de l’Or', tipo: 'puente atirantado', coordenadas: [39.4548569, -0.3497705], certeza: 'verificada', obraId: 'valencia-cac-pont-assut-or' },
          { nombre: 'L’Àgora / CaixaForum València', tipo: 'plaza cubierta', coordenadas: [39.4539962, -0.3495722], certeza: 'verificada', obraId: 'valencia-cac-agora' },
          { nombre: 'Torre de Telecomunicaciones (cancelada 1995)', tipo: 'no construido', coordenadas: null, certeza: 'hipotetica', obraId: null },
        ],
        fuentes: [{ nombre: 'Informes de la Construcción 52 (CSIC, CC BY 4.0)', url: 'https://informesdelaconstruccion.revistas.csic.es/index.php/informesdelaconstruccion/article/view/691' }],
        pendientes: [],
      },
    ],
  },
};

export type CorrienteId =
  | 'estilistica'
  | 'romantica'
  | 'arqueologica'
  | 'cientifica'
  | 'historica'
  | 'critica'
  | 'conservacion-pura'
  | 'espana-conservadora';

export type AccionRestauracion =
  | 'preservar'
  | 'conservar'
  | 'consolidar'
  | 'restaurar'
  | 'rehabilitar'
  | 'reconstruir'
  | 'anastilosis'
  | 'liberacion'
  | 'completamiento'
  | 'innovacion'
  | 'repristinacion';

export interface CorrienteRestauracion {
  id: CorrienteId;
  nombre: string;
  periodo: string;
  referentes: string[];
  ideaCentral: string;
  criterios: string[];
  distinguibilidad: string;
  reversibilidad: string;
  criticas: string;
  cartasTextos: string[];
  obrasEjemplo: string[];
  etiquetas: string[];
  simulacion: {
    filtroCss: string;
    fantasmaOpacidad: number;
    fantasmaEtiqueta: string;
    efectoResumen: string;
  };
}

export interface IntervencionObra {
  fechas: string;
  autor: string;
  perfilCodexId: string | null;
  accion: AccionRestauracion;
  corriente: CorrienteId;
  descripcion: string;
  distinguibilidad: string;
  reversibilidad: string;
  valoresEnJuego: string[];
  estadoAntesDespues: string;
  esHipotetico?: boolean;
  fuentes: { nombre: string; url: string }[];
}

export interface CapaRestauracionObra {
  obraId: string;
  notaVerificacion?: string;
  intervenciones: IntervencionObra[];
}

export const CORRIENTES_RESTAURACION: CorrienteRestauracion[] = [
  {
    id: 'estilistica',
    nombre: 'Estilística / «en estilo»',
    periodo: 's. XIX (c. 1840–1890)',
    referentes: ['Eugène Viollet-le-Duc', 'Jean-Baptiste Lassus', 'Vicente Lampérez'],
    ideaCentral: 'Devolver al edificio un estado de unidad completa en su estilo ideal, aunque ese estado nunca hubiese existido históricamente.',
    criterios: ['Unidad de estilo', 'Deducción formal por analogía', 'Sustitución de fábricas deterioradas'],
    distinguibilidad: 'Baja o nula: lo añadido imita la fábrica original',
    reversibilidad: 'Baja: implica demolición de capas posteriores y reconstrucción',
    criticas: 'Riesgo de falso histórico y borrado de la estratigrafía auténtica del monumento.',
    cartasTextos: ['Dictionnaire raisonné de l’architecture française (Viollet-le-Duc, 1854–1868)'],
    obrasEjemplo: ['Notre-Dame de París', 'Carcassonne', 'Catedrales españolas (Lampérez)'],
    etiquetas: ['completamiento', 'falso histórico', 'repristinación', 'liberación'],
    simulacion: {
      filtroCss: 'contrast(1.12) saturate(1.15) brightness(1.06)',
      fantasmaOpacidad: 0.78,
      fantasmaEtiqueta: 'Hipotético · Completamiento en estilo (aguja, cresterías y volúmenes ideales)',
      efectoResumen: 'Recompone lagunas y remates desaparecidos buscando unidad ideal.',
    },
  },
  {
    id: 'romantica',
    nombre: 'Romántica / antirrestauración',
    periodo: 's. XIX (desde 1849)',
    referentes: ['John Ruskin', 'William Morris (SPAB)'],
    ideaCentral: 'Rechazo radical de rehacer lo perdido: la pátina y la decadencia forman parte del valor irrepetible del edificio; mantener antes que restaurar.',
    criterios: ['Mantenimiento preventivo continuo', 'Respeto absoluto a la pátina', 'Prohibición de imitar la mano original'],
    distinguibilidad: 'No procede añadir estilo; solo reparaciones honestas de protección',
    reversibilidad: 'Alta en protecciones y apeos; preserva íntegramente el resto',
    criticas: 'Puede resultar insuficiente ante colapsos estructurales o exigencias de uso vivo.',
    cartasTextos: ['Las siete lámparas de la arquitectura (Ruskin, 1849)', 'Manifiesto SPAB (Morris, 1877)'],
    obrasEjemplo: ['Crítica a las restauraciones de Notre-Dame y San Marcos'],
    etiquetas: ['conservación pura', 'pátina', 'autenticidad', 'mantenimiento'],
    simulacion: {
      filtroCss: 'sepia(0.28) contrast(0.96) brightness(0.90)',
      fantasmaOpacidad: 0.08,
      fantasmaEtiqueta: 'Sin reconstrucción · Preservación estricta de pátina y huella del tiempo',
      efectoResumen: 'Detiene el deterioro sin añadir elementos inventados ni rejuvenecer la piedra.',
    },
  },
  {
    id: 'arqueologica',
    nombre: 'Arqueológica',
    periodo: 'Inicios s. XIX (escuela romana)',
    referentes: ['Raffaele Stern', 'Giuseppe Valadier'],
    ideaCentral: 'Consolidar ruinas y recompo­ner fragmentos originales mediante anastilosis dejando clara la lectura científica de lo añadido.',
    criterios: ['Consolidación estructural mínima', 'Diferenciación material (ladrillo frente a travertino)', 'Anastilosis'],
    distinguibilidad: 'Alta: se lee de un vistazo la frontera entre original y refuerzo',
    reversibilidad: 'Media-alta en soportes y anastilosis',
    criticas: 'Puede producir una imagen fragmentada para el espectador no especializado.',
    cartasTextos: ['Intervenciones del Papado en Roma (1807–1824)'],
    obrasEjemplo: ['Coliseo (estribos Stern y Valadier)', 'Arco de Tito'],
    etiquetas: ['anastilosis', 'distinguibilidad', 'consolidación', 'legibilidad'],
    simulacion: {
      filtroCss: 'contrast(1.04) saturate(0.92) brightness(0.96)',
      fantasmaOpacidad: 0.38,
      fantasmaEtiqueta: 'Refuerzo legible · Contrafuertes lisos y diferenciación material sin imitar talla',
      efectoResumen: 'Estabiliza la ruina y marca con claridad los planos de refuerzo modernos.',
    },
  },
  {
    id: 'cientifica',
    nombre: 'Científica / filológica',
    periodo: 'Finales s. XIX – 1932',
    referentes: ['Camillo Boito', 'Gustavo Giovannoni'],
    ideaCentral: 'Documentar rigurosamente, consolidar antes que reparar, reparar antes que restaurar, y distinguir inequívocamente todo añadido.',
    criterios: ['Diferenciación de materiales y fechas', 'Documentación fotográfica/gráfica', 'Diradamento urbano'],
    distinguibilidad: 'Alta y explícita (datación, rebajes y geometría simplificada)',
    reversibilidad: 'Media-alta',
    criticas: 'Riesgo de excesiva frialdad analítica si no atiende la unidad espacial.',
    cartasTextos: ['Carta de Atenas (1931)', 'Carta Italiana del Restauro (1932)'],
    obrasEjemplo: ['Criterios aplicados en patrimonio italiano y europeo de entreguerras'],
    etiquetas: ['distinguibilidad', 'diradamento', 'legibilidad', 'consolidación'],
    simulacion: {
      filtroCss: 'contrast(1.05) brightness(0.98) saturate(0.95)',
      fantasmaOpacidad: 0.34,
      fantasmaEtiqueta: 'Hipotético legible · Plano neutro retranqueado con fecha de intervención',
      efectoResumen: 'Diferencia lo nuevo mediante material neutro, junta y documentación completa.',
    },
  },
  {
    id: 'historica',
    nombre: 'Histórica',
    periodo: 'Finales s. XIX – inicios XX',
    referentes: ['Luca Beltrami'],
    ideaCentral: 'Reconstruir exclusivamente aquello que pueda demostrarse mediante documentación histórica y arqueológica fehaciente («donde estaba y como estaba»).',
    criterios: ['Exigencia estricta de archivo y prueba documental', 'Fidelidad tipológica y material verificada'],
    distinguibilidad: 'Baja cuando replica literalmente',
    reversibilidad: 'Baja',
    criticas: 'Incluso con planos, reconstruir un edificio destruido borra la cesura histórica del tiempo.',
    cartasTextos: ['«Com’era e dov’era» (Campanile de Venecia, 1902–1912)'],
    obrasEjemplo: ['Castello Sforzesco (Milán)', 'Campanile de San Marcos'],
    etiquetas: ['reconstrucción documental', 'completamiento'],
    simulacion: {
      filtroCss: 'contrast(1.08) brightness(1.02) saturate(1.04)',
      fantasmaOpacidad: 0.56,
      fantasmaEtiqueta: 'Hipotético documental · Reconstrucción apoyada solo en archivo verificado',
      efectoResumen: 'Recupera volúmenes únicamente donde constan documentos históricos contrastados.',
    },
  },
  {
    id: 'critica',
    nombre: 'Crítica',
    periodo: 'Segunda posguerra – 1964',
    referentes: ['Cesare Brandi', 'Roberto Pane', 'Renato Bonelli'],
    ideaCentral: 'Equilibrar las instancias histórica y estética en cada obra singular para restablecer su unidad potencial sin cometer falso histórico.',
    criterios: ['Instancia histórica y estética', 'Unidad potencial', 'Tratteggio y lagunas reconocibles', 'Reconocibilidad y reversibilidad'],
    distinguibilidad: 'Alta a corta distancia, integrada a distancia (tratteggio / neutro)',
    reversibilidad: 'Alta en reintegraciones pictóricas y adiciones ligeras',
    criticas: 'Exige juicio crítico muy culto; difícil de estandarizar en grandes ruinas.',
    cartasTextos: ['Teoria del restauro (Brandi, 1963)', 'Carta de Venecia (1964)'],
    obrasEjemplo: ['Reintegraciones posbélicas italianas', 'Criterios Carta de Venecia'],
    etiquetas: ['unidad potencial', 'tratteggio', 'distinguibilidad', 'legibilidad'],
    simulacion: {
      filtroCss: 'contrast(1.02) saturate(0.98) brightness(1.0)',
      fantasmaOpacidad: 0.44,
      fantasmaEtiqueta: 'Reintegración crítica · Unidad potencial perceptible de lejos y legible de cerca',
      efectoResumen: 'Recompone la lectura estética global manteniendo trazas diferenciadas de proximidad.',
    },
  },
  {
    id: 'conservacion-pura',
    nombre: 'Conservación pura y contemporánea',
    periodo: 'Finales s. XX – actualidad',
    referentes: ['Marco Dezzi Bardeschi', 'Paolo Marconi', 'Giovanni Carbonara', 'Ignasi de Solà-Morales', 'Antón Capitel', 'Antoni González Moreno-Navarro'],
    ideaCentral: 'Preservar el palimpsesto material completo aplicando mínima intervención, compatibilidad físico-química, reversibilidad y diálogo arquitectónico honesto cuando hay uso contemporáneo.',
    criterios: ['Mínima intervención', 'Compatibilidad material', 'Reversibilidad', 'Intervención arquitectónica contemporánea legible'],
    distinguibilidad: 'Alta y contemporánea',
    reversibilidad: 'Prioritaria en elementos superpuestos',
    criticas: 'Las adiciones contemporáneas expresivas suscitan debate público cuando alteran la imagen esperada (ej. Sagunto).',
    cartasTextos: ['Carta de Cracovia (2000)', 'Documento de Nara sobre Autenticidad (1994)'],
    obrasEjemplo: ['Debate del Teatro Romano de Sagunto', 'Rehabilitaciones contemporáneas'],
    etiquetas: ['conservación pura', 'intervención arquitectónica', 'reversibilidad', 'distinguibilidad'],
    simulacion: {
      filtroCss: 'contrast(1.03) saturate(0.90) brightness(1.0)',
      fantasmaOpacidad: 0.48,
      fantasmaEtiqueta: 'Capa contemporánea reversible · Estructura ligera diferenciada del sustrato histórico',
      efectoResumen: 'Mantiene la materia existente y superpone piezas reversibles contemporáneas.',
    },
  },
  {
    id: 'espana-conservadora',
    nombre: 'Escuela conservadora española',
    periodo: '1923 – s. XX',
    referentes: ['Leopoldo Torres Balbás', 'Jeroni Martorell', 'Josep Puig i Cadafalch'],
    ideaCentral: 'Frente a la restauración en estilo de finales del XIX, consolidar con oficio, respeto a la materia histórica y discreción constructiva.',
    criterios: ['Consolidación frente a invención', 'Respeto a pátina y estratigrafía', 'Oficio tradicional legible'],
    distinguibilidad: 'Sutil pero verificable',
    reversibilidad: 'Media-alta',
    criticas: 'Valorada internacionalmente como superación temprana del purismo estilístico en España.',
    cartasTextos: ['Criterios de Torres Balbás en la Alhambra (1923–1936)'],
    obrasEjemplo: ['La Alhambra (Torres Balbás)'],
    etiquetas: ['consolidación', 'legibilidad', 'pátina', 'escuela española'],
    simulacion: {
      filtroCss: 'contrast(1.02) saturate(1.02) brightness(0.97)',
      fantasmaOpacidad: 0.28,
      fantasmaEtiqueta: 'Consolidación discreta · Reparación compatible con respeto a la materia original',
      efectoResumen: 'Consolidación mesurada y respeto a las transformaciones históricas acumuladas.',
    },
  },
];

export const RESTAURACION_POR_OBRA: Record<string, CapaRestauracionObra> = {
  'notre-dame': {
    obraId: 'notre-dame',
    notaVerificacion: 'Tres fases clave documentadas (estado 1844, intervención XIX, incendio 2019 y reconstrucción contemporánea).',
    intervenciones: [
      {
        fechas: '1844–1864',
        autor: 'Eugène Viollet-le-Duc y Jean-Baptiste Lassus',
        perfilCodexId: null,
        accion: 'completamiento',
        corriente: 'estilistica',
        descripcion: 'Restauración integral tras el deterioro revolucionario: nueva aguja (flèche) de roble y plomo de 96 m, galería de quimeras/gárgolas y reposición escultórica de las portadas occidentales.',
        distinguibilidad: 'Baja: concepción de unidad estilística ideal',
        reversibilidad: 'Baja (incorporada a la imagen icónica del monumento)',
        valoresEnJuego: ['unidad estilística', 'imagen simbólica', 'autenticidad material'],
        estadoAntesDespues: 'De ruina parcial sin aguja en 1844 a catedral idealizada en estilo gótico.',
        fuentes: [{ nombre: 'Rebâtir Notre-Dame de Paris — Histoire de la flèche', url: 'https://rebatirnotredamedeparis.fr/en/' }],
      },
      {
        fechas: '2019–2024',
        autor: 'Philippe Villeneuve y equipo de Arquitectos Jefe de Monumentos Históricos',
        perfilCodexId: null,
        accion: 'reconstruir',
        corriente: 'historica',
        descripcion: 'Tras el incendio del 15 de abril de 2019, reconstrucción idéntica en forma y materiales tradicionales de la armadura medieval de roble («la forêt») y de la aguja del siglo XIX.',
        distinguibilidad: 'Trazabilidad documental y sellos de taller en madera',
        reversibilidad: 'Baja (restitución estructural completa)',
        valoresEnJuego: ['memoria colectiva', 'oficio tradicional', 'fidelidad documental'],
        estadoAntesDespues: 'Cubierta y aguja destruidas en 2019 → restitución fiel abierta en diciembre de 2024.',
        fuentes: [{ nombre: 'Rebâtir Notre-Dame de Paris (organismo oficial)', url: 'https://rebatirnotredamedeparis.fr/en/' }],
      },
    ],
  },
  coliseo: {
    obraId: 'coliseo',
    intervenciones: [
      {
        fechas: '1807 / 1820–1824',
        autor: 'Raffaele Stern (estribó este) y Giuseppe Valadier (estribo oeste)',
        perfilCodexId: null,
        accion: 'consolidar',
        corriente: 'arqueologica',
        descripcion: 'Intervenciones fundacionales de la restauración moderna: el contrafuerte diagonal de Stern «congela» el derrumbe de los arcos orientales; Valadier reconstruye las arcadas occidentales en ladrillo simplificado frente al travertino romano.',
        distinguibilidad: 'Muy alta: ladrillo visto liso frente a piedra travertina tallada',
        reversibilidad: 'Media',
        valoresEnJuego: ['estabilidad estructural', 'legibilidad histórica', 'autenticidad de ruina'],
        estadoAntesDespues: 'Anillo exterior inestable tras terremotos → borde consolidado y legible.',
        fuentes: [{ nombre: 'Parco archeologico del Colosseo — History and Restoration', url: 'https://colosseo.it/en/' }],
      },
    ],
  },
  alhambra: {
    obraId: 'alhambra',
    intervenciones: [
      {
        fechas: '1923–1936',
        autor: 'Leopoldo Torres Balbás',
        perfilCodexId: null,
        accion: 'conservar',
        corriente: 'espana-conservadora',
        descripcion: 'Giro conservador frente a las reconstrucciones orientalistas del siglo XIX: consolidación discreta, respeto a la materia histórica y diferenciación sutil de reposiciones con ladrillo y carpintería compatibles.',
        distinguibilidad: 'Media-alta, respetuosa con la pátina y lectura de conjunto',
        reversibilidad: 'Media-alta',
        valoresEnJuego: ['autenticidad material', 'estratigrafía', 'superación del pastiche'],
        estadoAntesDespues: 'Reintegración estilística decimonónica → consolidación científica y conservación.',
        fuentes: [{ nombre: 'Patronato de la Alhambra y Generalife — Conservación', url: 'https://www.alhambra-patronato.es/' }],
      },
    ],
  },
};

export const CASOS_RESTAURACION_EXTERNOS = [
  {
    id: 'teatro-sagunto',
    nombre: 'Teatro Romano de Sagunto (referencia externa)',
    fechas: '1985–1993',
    autor: 'Giorgio Grassi y Manuel Portaceli',
    corriente: 'conservacion-pura' as CorrienteId,
    resumen: 'Caso emblemático del debate contemporáneo español: intervención de restitución volumétrica legible de cávea y frente escénico que originó litigios y discusión doctrinal sobre los límites entre conservación y nueva arquitectura.',
    fuente: { nombre: 'Ministerio de Cultura / Patrimonio Cultural', url: 'https://www.cultura.gob.es/' },
    nota: 'No figura en WORKS de Arquitectura; enlazado como caso de estudio comparativo.',
  },
];

export const ETIQUETAS_TECNICAS_RESTAURACION = [
  'anastilosis',
  'tratteggio',
  'consolidación',
  'liberación',
  'completamiento',
  'innovación',
  'diradamento',
  'distinguibilidad',
  'legibilidad',
  'falso histórico',
  'unidad potencial',
  'conservación pura',
  'intervención arquitectónica',
];

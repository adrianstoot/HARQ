/**
 * Shared types for the HARQ First-Person Pantheon Constructor (Campus Martius, 119–125 AD).
 * Pure domain contracts — zero placeholders.
 */

export type TimeOfDay = 'mane' | 'meridies' | 'vesper';

export type BuilderPhaseId = 0 | 1 | 2 | 3 | 4 | 5;

export type ToolId =
  | 'groma'
  | 'fistuca'
  | 'truella'
  | 'bipedalis'
  | 'mallet'
  | 'chisel'
  | 'libella'
  | 'rope';

export type RoleId =
  | 'architectus'
  | 'cementarius'
  | 'carpentarius'
  | 'machinarius'
  | 'marmorarius';

export type CinematicId = 'replanteo' | 'cimentacion' | 'columnas' | 'descimbre';

export interface RoleProfile {
  id: RoleId;
  latinTitle: string;
  esTitle: string;
  level: number;
  portrait: string;
  defaultTool: ToolId;
  quote: string;
  summary: string;
}

export interface PhaseBlueprint {
  id: BuilderPhaseId;
  romanNum: string;
  codeName: string;
  titleEs: string;
  titleEn: string;
  subtitleEs: string;
  roleId: RoleId;
  defaultTool: ToolId;
  stepsRequired: number;
  spawnPos: [number, number, number];
  lookAt: [number, number, number];
  objectivesEs: string[];
  architectNoteEs: string;
  sourceRef: string;
}

export interface MaterialStock {
  bricksPlaced: number;
  bricksTotal: number;
  mortarLiters: number;
  limeLiters: number;
  tuffBlocks: number;
  timberRibs: number;
  timberTotal: number;
  ironSpikes: number;
  oakWedges: number;
  hempRopeMeters: number;
  gialloSlabs: number;
  gialloTotal: number;
  bronzeAnchors: number;
  travertineBlocks: number;
}

export interface DialogueState {
  speaker: string;
  latinRole: string;
  portrait: string;
  line: string;
  subline?: string;
}

export interface AlignmentReadout {
  visible: boolean;
  title: string;
  rows: Array<{ label: string; value: string; tone?: 'ok' | 'warn' | 'gold' }>;
}

export type SeasonId = 'ver' | 'aestas' | 'autumnus' | 'hiems';
export type WeatherId = 'serenum' | 'calidum' | 'nubilum' | 'pluvia';
export type SimSpeed = 0 | 1 | 4 | 16;
export type ResourceKey = 'bricks' | 'lime' | 'pozzolana' | 'tuff' | 'travertine' | 'marble' | 'timber';
export type CrewSpecialty = 'caementarii' | 'carpentarii' | 'machinarii' | 'marmorarii' | 'conductores';
export type UpgradeId = 'extra_crane' | 'extra_carts' | 'iron_tools' | 'crew_training';

export interface GraphicsSettings {
  shadows: 'high' | 'medium' | 'off';
  lod: 'ultra' | 'balanced' | 'performance';
  postProcessing: boolean;
}

export interface TimeSnapshot {
  day: number;
  month: number;
  monthRoman: string;
  yearAd: number;
  hour: number; // 0..24
  season: SeasonId;
  seasonLabelEs: string;
  formattedDate: string;
  speed: SimSpeed;
  isNight: boolean;
  totalDaysElapsed: number;
  timelapseActive: boolean;
  timelapseProgress: number;
  timelapseFrames: number;
}

export interface WeatherSnapshot {
  id: WeatherId;
  labelEs: string;
  season: SeasonId;
  productivityFactor: number;
  mortarCureRate: number;
  mudDarkness: number;
  adhesionPenalty: number;
  dustMultiplier: number;
  cloudCover: number;
  rainIntensity: number;
}

export interface DeliveryOrder {
  id: number;
  resource: ResourceKey;
  amount: number;
  costHs: number;
  progress: number; // 0..1 spline transit from warehouse to site
  etaDays: number;
}

export interface EconomySnapshot {
  balanceHs: number;
  treasuryGrantHs: number;
  totalSpentHs: number;
  dailyWagesHs: number;
  stock: Record<ResourceKey, number>;
  deliveries: DeliveryOrder[];
  stockHalted: boolean;
  lastLedgerNote: string;
}

export interface CrewSlot {
  specialty: CrewSpecialty;
  labelEs: string;
  latinPlural: string;
  count: number;
  dailyWageHs: number;
  assignedPhase: BuilderPhaseId;
}

export interface UpgradeState {
  id: UpgradeId;
  labelEs: string;
  effectEs: string;
  costHs: number;
  level: number;
  maxLevel: number;
}

export interface WorkforceSnapshot {
  totalWorkers: number;
  crew: CrewSlot[];
  upgrades: UpgradeState[];
  autoRateMultiplier: number;
  precisionBonusMm: number;
}

export interface PhaseDeadline {
  phaseId: BuilderPhaseId;
  labelEs: string;
  dueYearAd: number;
  dueMonth: number;
  completed: boolean;
  onTime: boolean | null;
}

export interface InspectionEvent {
  id: string;
  titleEs: string;
  bodyEs: string;
  inspectorEs: string;
  status: 'pending' | 'passed' | 'warning';
  rewardHs: number;
  penaltyHs: number;
  avgPrecisionMm: number;
}

export interface CampaignSnapshot {
  deadlines: PhaseDeadline[];
  activeInspection: InspectionEvent | null;
  historyCount: number;
  avgPrecisionMm: number;
  reputationPts: number;
  samplesRecorded: number;
}

export interface BuilderSnapshot {
  phaseId: BuilderPhaseId;
  phaseProgress: number; // 0..1
  overallProgress: number; // 0..1
  stepDone: number;
  stepRequired: number;
  toolId: ToolId;
  roleId: RoleId;
  timeOfDay: TimeOfDay;
  zoneTitle: string;
  zoneSubtitle: string;
  weatherLabel: string;
  fps: number;
  compassDeg: number;
  playerX: number;
  playerY: number;
  playerZ: number;
  insideRotunda: boolean;
  flightMode: boolean;
  pointerLocked: boolean;
  gamepadConnected: boolean;
  inputMode: 'kbm' | 'gamepad';
  soundOn: boolean;
  paused: boolean;
  // Phase 3 live systems
  time: TimeSnapshot;
  weather: WeatherSnapshot;
  economy: EconomySnapshot;
  workforce: WorkforceSnapshot;
  campaign: CampaignSnapshot;
  graphics: GraphicsSettings;
  // Diegetic precision gauges
  libellaOffsetMm: number; // 0 = perfectly level
  libellaLabel: 'PERFECT' | 'ÓPTIMO' | 'DESVIADO';
  toleranceMm: number;
  brickSubStep: 0 | 1 | 2 | 3; // 0=mortar, 1=place ghost, 2=align, 3=seat/trim
  mortarBedReady: boolean;
  concreteDensity: number; // 0..100
  concreteMixMoisture: number; // 0..100 (ideal 42..62)
  ropeTensionPct: number; // 0..100
  craneLoadTons: number;
  craneCapacityTons: number;
  craneHeightPct: number;
  craneRotationLocked: boolean;
  craneBoomDeg: number;
  cableWearPct: number;
  falseworkLoadTons: number;
  falseworkStabilityPct: number;
  marbleJointMm: number;
  marbleAnchorsSet: number;
  activePrompt: string;
  secondaryPrompt: string;
  alignment: AlignmentReadout;
  stock: MaterialStock;
  dialogue: DialogueState | null;
  cinematic: CinematicId | null;
  cinematicCaption: string;
  completedAll: boolean;
  toast: string | null;
}

export interface WorldInteractPayload {
  action: 'primary' | 'secondary' | 'trim' | 'check' | 'brake';
  wheelDelta?: number;
  precisionHeld?: boolean;
}

export const ROLES: Record<RoleId, RoleProfile> = {
  architectus: {
    id: 'architectus',
    latinTitle: 'ARCHITECTUS',
    esTitle: 'Arquitecto Director',
    level: 8,
    portrait: 'assets/roman-npc/architectus.png',
    defaultTool: 'groma',
    quote: '«Firmitas, utilitas, venustas: la esfera inscrita de 43,3 m exige precisión de milímetro.»',
    summary: 'Replanteo óptico con groma y chorobates, supervisión de la plaza norte y verificación de ejes.',
  },
  cementarius: {
    id: 'cementarius',
    latinTitle: 'CEMENTARIUS',
    esTitle: 'Maestro Albañil',
    level: 4,
    portrait: 'assets/roman-npc/caementarius.png',
    defaultTool: 'bipedalis',
    quote: '«Cada hilada de bipedales amarra el opus caementicium y conduce la humedad fuera del núcleo.»',
    summary: 'Extiende mortero de 20 mm con truella, asienta ladrillos triangulares y controla el nivel con libella.',
  },
  carpentarius: {
    id: 'carpentarius',
    latinTitle: 'CARPENTARIUS',
    esTitle: 'Maestro Carpintero',
    level: 5,
    portrait: 'assets/roman-npc/faber-tignarius.png',
    defaultTool: 'mallet',
    quote: '«Sin cimbra trabada ni cuñas de roble, la bóveda de hormigón nunca podría entrar en carga.»',
    summary: 'Ensambla costillas curvas de roble numeradas en romano, clava pernos de hierro y tensa cabos de cáñamo.',
  },
  machinarius: {
    id: 'machinarius',
    latinTitle: 'MACHINARIUS',
    esTitle: 'Operario de Grúa',
    level: 6,
    portrait: 'assets/roman-npc/machinator.png',
    defaultTool: 'rope',
    quote: '«El polyspaston multiplica la fuerza de las ruedas de pisar hasta alzar monolitos de sesenta toneladas.»',
    summary: 'Gobierna cabrestante, pluma giratoria, freno y cableado dinámico para asentar cornisas y columnas.',
  },
  marmorarius: {
    id: 'marmorarius',
    latinTitle: 'MARMORARIUS',
    esTitle: 'Marmolista',
    level: 7,
    portrait: 'assets/roman-npc/faber-lapidarius.png',
    defaultTool: 'chisel',
    quote: '«Las grapas de bronce anclan el giallo antico de Chemtou dejando junta viva de 2 mm.»',
    summary: 'Presenta placas de mármol veteado, fija anclajes de bronce y comprueba plomada sobre el mortero fino.',
  },
};

export const BUILDER_PHASES: PhaseBlueprint[] = [
  {
    id: 0,
    romanNum: 'I',
    codeName: 'REPLANTEO',
    titleEs: 'Replanteo del Gran Círculo',
    titleEn: 'Setting Out the 43.3m Circle',
    subtitleEs: 'Ejes N–S, estaca central de bronce y trazado con cal',
    roleId: 'architectus',
    defaultTool: 'groma',
    stepsRequired: 4,
    spawnPos: [6.0, 1.72, 66.0],
    lookAt: [0, 7.5, 16.0],
    objectivesEs: [
      'Alinear la groma sobre el eje norte–sur',
      'Fijar piquetes de perímetro (R = 21,65 m)',
      'Comprobar horizontalidad con chorobates',
    ],
    architectNoteEs:
      'El diámetro interior de 43,30 m (~147 pies romanos) iguala la altura hasta el óculo, inscribiendo una esfera perfecta dentro del tambor (De Fine Licht, 1968).',
    sourceRef: 'De Fine Licht (1968) · Vitruvio, De Architectura I',
  },
  {
    id: 1,
    romanNum: 'II',
    codeName: 'CIMENTACIÓN',
    titleEs: 'Cimentación en Opus Caementicium',
    titleEn: 'Annular Concrete Foundation',
    subtitleEs: 'Zanja anular de 7,3 m × 4,5 m · cal, puzolana y toba',
    roleId: 'cementarius',
    defaultTool: 'fistuca',
    stepsRequired: 5,
    spawnPos: [30.5, 2.2, 23.5],
    lookAt: [21.5, 0.2, 13.0],
    objectivesEs: [
      'Verter mortero puzolánico en el encofrado',
      'Añadir árido de toba (caementa) por tongadas',
      'Compactar con fistuca hasta 100 % de densidad',
    ],
    architectNoteEs:
      'El anillo de cimentación de 7,3 m de ancho y 4,5 m de profundidad se fundió con mortero hidráulico de puzolana de Pozzuoli y roca volcánica (Lancaster, 2005).',
    sourceRef: 'Lancaster, Concrete Vaulted Construction (2005)',
  },
  {
    id: 2,
    romanNum: 'III',
    codeName: 'OPUS TESTACEUM',
    titleEs: 'Muros de la Rotonda · Hiladas Curvas',
    titleEn: 'Curved Rotunda Brick Course',
    subtitleEs: '1) Mortero 20 mm · 2) Ghost bipedalis · 3) Alinear · 4) Asentar',
    roleId: 'cementarius',
    defaultTool: 'truella',
    stepsRequired: 8,
    spawnPos: [-6.4, 15.18, 22.8],
    lookAt: [-1.4, 14.3, 24.4],
    objectivesEs: [
      'Extender cama de mortero de 20 mm con truella',
      'Ajustar y asentar el ladrillo triangular (±2 mm)',
      'Limpiar rebabas y verificar nivel con libella',
    ],
    architectNoteEs:
      'Las paredes de ladrillo triangular se levantan en hiladas de atado (bipedales cada ~1,2 m) que actúan como encofrado perdido del núcleo de hormigón.',
    sourceRef: 'Wilson Jones, Principles of Roman Architecture (2000)',
  },
  {
    id: 3,
    romanNum: 'IV',
    codeName: 'GRÚA POLYSPASTON',
    titleEs: 'Izado de Cornisa con Grúa Romana',
    titleEn: 'Hoisting Travertine Cornice',
    subtitleEs: 'Cabrestante, poleas dinámicas y pernos de bronce',
    roleId: 'machinarius',
    defaultTool: 'rope',
    stepsRequired: 4,
    spawnPos: [3.2, 3.6, 10.6],
    lookAt: [-0.8, 5.2, -2.5],
    objectivesEs: [
      'Controlar el cabrestante y equilibrar la pluma',
      'Guiar los taladros del sillar sobre los pernos',
      'Bajar cornisa #8 y bloquear freno de rueda',
    ],
    architectNoteEs:
      'Las grandes ruedas de pisar (polyspaston) y pinzas ferreae permiten alzar bloques de travertino de 1,8–2,5 t y fustes monolíticos de granito de Asuán.',
    sourceRef: 'Vitruvio, De Architectura X.2 · Adam (1994)',
  },
  {
    id: 4,
    romanNum: 'V',
    codeName: 'CIMBRAS',
    titleEs: 'Cimbras de Madera y Arcos de Descarga',
    titleEn: 'Timber Centering & Vault Falsework',
    subtitleEs: 'Costillas de roble numeradas, pernos y cuñas de descarga',
    roleId: 'carpentarius',
    defaultTool: 'mallet',
    stepsRequired: 5,
    spawnPos: [-2.8, 22.9, 13.8],
    lookAt: [0.0, 24.4, 7.2],
    objectivesEs: [
      'Alinear costillas curvas de roble (II / IV / XII)',
      'Clavar pernos de hierro con mazo de carpintero',
      'Ajustar cuñas y verificar estabilidad (≥ 94 %)',
    ],
    architectNoteEs:
      'Los carpinteros marcaban cada cercha radial en números romanos para ensamblar la cimbra en altura y descimbrar retirando cuñas de forma simétrica.',
    sourceRef: 'Lancaster (2005) · De Fine Licht (1968)',
  },
  {
    id: 5,
    romanNum: 'VI',
    codeName: 'MÁRMOL INTERIOR',
    titleEs: 'Aplacado de Giallo Antico y Óculo',
    titleEn: 'Interior Marble Cladding & Oculus',
    subtitleEs: 'Losas de Chemtou, grapas de bronce y junta de 2 mm',
    roleId: 'marmorarius',
    defaultTool: 'chisel',
    stepsRequired: 6,
    spawnPos: [0.4, 2.7, -0.4],
    lookAt: [0.1, 2.55, -6.5],
    objectivesEs: [
      'Presentar losa de Giallo Antico con junta de 2 mm',
      'Anclar grapas de bronce sobre ladrillo visto',
      'Comprobar plomada con la libella y asentar',
    ],
    architectNoteEs:
      'El tambor interior reviste el ladrillo con mármoles imperiales (giallo antico, pórfido rojo, pavonazzetto) fijados con grapas de bronce y mortero fino.',
    sourceRef: 'Wilson Jones (2000) · Bern Digital Pantheon Project',
  },
];

export const TOOL_ORDER: Array<{ id: ToolId; labelEs: string; short: string; keyHint: string }> = [
  { id: 'groma', labelEs: 'Groma y Cordel', short: 'Groma', keyHint: 'GM' },
  { id: 'fistuca', labelEs: 'Pisón Fistuca', short: 'Pisón', keyHint: 'FI' },
  { id: 'truella', labelEs: 'Truella de Mortero', short: 'Truella', keyHint: 'TR' },
  { id: 'bipedalis', labelEs: 'Ladrillo Bipedalis', short: 'Ladrillo', keyHint: 'LB' },
  { id: 'mallet', labelEs: 'Mazo y Perno', short: 'Mazo', keyHint: 'MZ' },
  { id: 'chisel', labelEs: 'Cincel y Grapa', short: 'Cincel', keyHint: 'CI' },
  { id: 'libella', labelEs: 'Nivel Libella', short: 'Libella', keyHint: 'LI' },
  { id: 'rope', labelEs: 'Mando de Grúa', short: 'Grúa', keyHint: 'PL' },
];

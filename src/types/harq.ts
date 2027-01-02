export type Language = 'es' | 'en' | 'fr' | 'pt' | 'de' | 'ar' | 'zh';
export type ThemeMode = 'dark' | 'light';
export type GraphicsQuality = 'ultra' | 'balanced';
export type AppScreen = 'start' | 'atelier' | 'globe' | 'ancient-globe' | 'catalog' | 'cities' | 'work3d' | 'codex' | 'harte' | 'geo' | 'daily' | 'timeline' | 'worlds' | 'campaign' | 'civilizations' | 'concepts' | 'constructor' | 'community' | 'admin' | 'concrete' | 'alarife' | 'downloads' | 'quizz';
export type Work3DId =
  | 'partenon'
  | 'atenea-nike'
  | 'neue-wache'
  | 'casa-schroder'
  | 'sezession-viena'
  | 'bauakademie'
  | 'altes-museum'
  | 'pabellon-vidrio-colonia'
  | 'santa-constanza'
  | 'propileos'
  | 'hospital-inocentes'
  | 'red-house'
  | 'casa-steiner'
  | 'sainte-chapelle'
  | 'panteon'
  | 'coliseo'
  | 'domus'
  | 'teatro'
  | 'termas'
  | 'santa-sofia'
  | 'erecteion'
  | 'majencio'
  | 'mezquita-cordoba'
  | 'notre-dame'
  | 'alhambra'
  | 'santa-maria-fiore'
  | 'tempietto'
  | 'capitolio'
  | 'villa-rotonda'
  | 'san-carlo'
  | 'versalles'
  | 'crystal-palace'
  | 'narkomfin'
  | 'villa-tugendhat'
  | 'neue-nationalgalerie'
  | 'crown-hall-iit'
  | 'pabellon-suizo-hannover'
  | 'tribuna-lenin'
  | 'estribanubes'
  | 'sede-pravda'
  | 'pabellon-sovietico-1925'
  | 'esprit-nouveau'
  | 'pabellon-republica'
  | 'casa-winkler-goetsch'
  | 'weissenhof-mies'
  | 'seagram-building'
  | 'lake-shore-drive'
  | 'lafayette-park'
  | 'san-cataldo'
  | 'pabellon-suizo'
  | 'vanna-venturi'
  | 'villa-karma'
  | 'casa-muller'
  | 'looshaus'
  | 'monadnock-building'
  | 'piscinas-leca'
  | 'casa-da-musica'
  | 'museo-kimbell'
  | 'museo-merida'
  | 'unite-marsella'
  | 'bauhaus-dessau'
  | 'fabrica-aeg'
  | 'fabrica-van-nelle'
  | 'la-tourette'
  | 'casa-farnsworth'
  | 'pabellon-barcelona'
  | 'casa-cascada'
  | 'villa-savoye'
  | 'cabanon-roquebrune-cap-martin'
  | 'ronchamp'
  | 'presa-hoover'
  | 'villa-mairea'
  | 'guggenheim-bilbao'
  | 'casa-batllo'
  | 'casa-mila'
  | 'casa-vicens'
  | 'palacio-guell'
  | 'park-guell'
  | 'sagrada-familia'
  | 'palau-musica'
  | 'finca-guell'
  | 'casa-calvet'
  | 'torre-bellesguard';
export type ArchiveVolume = 'VOL1' | 'VOL2';

export type EraId =
  | 'maravillas'
  | 'antiguedad-oriental'
  | 'grecia'
  | 'roma'
  | 'edad-media'
  | 'renacimiento'
  | 'barroco'
  | 'industrial-vanguardias'
  | 'movimiento-moderno'
  | 'contemporanea';

export type WonderKind = 'modern' | 'ancient' | 'both';
export type ConservationState = 'standing' | 'ruin' | 'lost' | 'reconstructed';
export type DistinctionFilter =
  | 'ALL'
  | 'WONDERS'
  | 'WONDERS_MODERN'
  | 'WONDERS_ANCIENT'
  | 'UNESCO'
  | 'PRITZKER'
  | 'DOCOMOMO';

export interface BilingualText {
  es: string;
  en: string;
  fr?: string;
  pt?: string;
  de?: string;
  ar?: string;
  zh?: string;
}

export interface AppSettings {
  lang: Language;
  theme: ThemeMode;
  soundEnabled: boolean;
  soundVolume: number; // 0..1
  graphicsQuality: GraphicsQuality;
  showCadGrid: boolean;
  showDimensions: boolean;
  reduceMotion?: boolean;
}

export type ArchCategoryId =
  | 'sacred'
  | 'civic'
  | 'residential'
  | 'spectacle'
  | 'palace';

export interface EraDefinition {
  id: EraId;
  volume: ArchiveVolume;
  code: string;
  name: BilingualText;
  period: BilingualText;
  syllabusRef: BilingualText;
  tagline: BilingualText;
  structuralKey: BilingualText;
  bannerImage: string;
}

export type StudyKind = 'built' | 'lost' | 'unbuilt';
export interface ArchivePlate {
  src: string;
  plan: boolean;
  label: string;
  credit: string;
}

export interface WorkStudy {
  kind: StudyKind;
  plates: ArchivePlate[];
  diagram: boolean;
  reading?: BilingualText;
  alternateDate?: BilingualText;
  credits?: string;
}

// Archive-only records have no artificial map point. Spatial tools accept WorkItem only.
export type ArchiveWork = WorkItem | (Omit<WorkItem, 'lat' | 'lng' | 'coordinates'> & {
  lat: null; lng: null; coordinates: null;
});

export type ValenciaCapa =
  | 'romana'
  | 'arabe'
  | 'gotica'
  | 'barroca'
  | 'modernista'
  | 'cac'
  | 'no-construido';

export interface InscripcionInfo {
  texto: string | null;
  nota: string;
  verificadoSinInscripcionFija?: boolean;
}

export interface RestauracionCita {
  cita: string;
  url: string;
}

export interface ImagenCredito {
  archivo: string;
  autor: string;
  licencia: string;
  licenciaUrl?: string;
  fuente?: string | null;
  tituloCommons?: string | null;
  anchoOriginal?: number;
  altoOriginal?: number;
}

export interface Modelo3DRegistro {
  titulo: string;
  autor?: string;
  fuente: string;
  url?: string;
  licencia: string;
  decision: 'usar' | 'usar_con_cautela' | 'enlazar' | 'no_usar';
  formato?: string;
  calidad?: string;
  nota?: string;
}

export interface WorkItem {
  study?: WorkStudy;
  id: string;
  numberCode: string;
  title: BilingualText;
  architect: BilingualText;
  architectId?: string;
  volume: ArchiveVolume;
  eraId: EraId;
  category: ArchCategoryId;
  syllabusTopic: BilingualText;
  dateLabel: BilingualText;
  /** Separated design / project years when distinct from construction (e.g. FLW benchmark). */
  designYears?: BilingualText;
  /** Separated physical construction years (or posthumous completion range). */
  builtYears?: BilingualText;
  yearSort: number;
  location: BilingualText;
  country: BilingualText;
  countryCode: string;
  city: BilingualText;
  lat: number;
  lng: number;
  coordinates: string;
  typology: BilingualText;
  dimensions: BilingualText;
  materials: BilingualText;
  image: string;
  /** Optional unified HARQ CAD orthographic floor plan SVG shown inside monograph drawers (never used as cover). */
  planImage?: string;
  planCaption?: BilingualText;
  /** Preserved original plan asset path for side-by-side comparison against the unified HARQ redraw. */
  planOriginalImage?: string;
  /** Explicit redraw provenance, scale & license note (never claiming redraw is original). */
  planSourceNote?: BilingualText;
  /** Verified HABS (Historic American Buildings Survey / LOC) measured-drawing survey code. */
  habsSurveyCode?: string;
  /** Verified count of HABS measured drawing plates documented in the archive. */
  habsPlateCount?: number;
  secondaryImages?: string[];
  hasInteractive3D: boolean;
  /** True for full multi-layer 360° flagship studios (green pin on globe); false = pending full photorealistic 3D (red pin on globe, volumetric preview available). */
  hasFull3DStudio?: boolean;
  isMandatoryRecognition?: boolean;
  /** World Wonder classification: modern (New7Wonders), ancient (7 Ancient Wonders), or both (Great Pyramid of Giza). */
  wonderKind?: WonderKind;
  /** Exact UNESCO World Heritage inscription year, if listed. */
  unescoYear?: number;
  /** Pritzker Architecture Prize year of the work's architect, if laureate. */
  pritzkerYear?: number;
  /** Listed in the DOCOMOMO International Register of the Modern Movement. */
  docomomo?: boolean;
  /** Prestigious built-work international award (RIBA Stirling, AIA 25-Year, etc.). */
  majorAward?: BilingualText;
  /** Physical conservation status when not fully standing as originally built. */
  conservationState?: ConservationState;
  /** Verified inscription metadata (never invented). */
  inscripcion?: InscripcionInfo;
  /** Verified restoration/pathology notes & official citations. */
  restauracion?: RestauracionCita[];
  /** Audited external 3D model / license traffic-light registry (no 3D files added here). */
  modelo3d?: Modelo3DRegistro[];
  /** Per-image license & author credits for attached licensed media. */
  creditosImagen?: ImagenCredito[];
  /** Verified conservation/status note from v4 scientific dossier. */
  estadoConservacionDetalle?: string;
  /** Urban-historical layer tag for Valencia monuments. */
  valenciaCapa?: ValenciaCapa;
  /** Explicit source discrepancies preserved transparently. */
  discrepancias?: string[];
  summary: BilingualText;
  highlights: BilingualText[];
  sources: string[];
}

export type PantheonLayerKey =
  | 'roofTiles'
  | 'roofBattens'
  | 'roofTrusses'
  | 'porticoOrder'
  | 'drumWalls'
  | 'interiorOrder'
  | 'relievingArches'
  | 'domeShell'
  | 'domeCoffers'
  | 'floorPlan'
  | 'analyticSphere';

export type PantheonCameraPreset =
  | 'orbit'
  | 'interior'
  | 'domeUp'
  | 'pavement'
  | 'madonna'
  | 'facade'
  | 'porticoDetail'
  | 'section'
  | 'plan2d'
  | 'elevation';

export type AtticEraMode = 'hadrianic' | 'baroque18';

export interface PantheonElementDetail {
  id: string;
  layer: PantheonLayerKey;
  code: string;
  name: BilingualText;
  subtitle: BilingualText;
  dimensions: BilingualText;
  material: BilingualText;
  whatIsIt: BilingualText;
  howItWasBuilt: BilingualText;
  structuralRole: BilingualText;
  archiveNote: BilingualText;
}

export type ColosseumLayerKey =
  | 'velarium'
  | 'atticWall'
  | 'facadeOrders'
  | 'porticusColonnade'
  | 'caveaSeating'
  | 'radialVaults'
  | 'arenaFloor'
  | 'hypogeum'
  | 'foundation'
  | 'buttresses'
  | 'analyticOval';

export type ColosseumCameraPreset =
  | 'orbit'
  | 'ordersDetail'
  | 'interiorBowl'
  | 'hypogeum'
  | 'cutaway'
  | 'section'
  | 'plan2d'
  | 'elevation';

export type ColosseumStateMode = 'reconstructed' | 'cutaway' | 'ruin';

export interface ColosseumElementDetail {
  id: string;
  layer: ColosseumLayerKey;
  code: string;
  name: BilingualText;
  subtitle: BilingualText;
  dimensions: BilingualText;
  material: BilingualText;
  whatIsIt: BilingualText;
  howItWasBuilt: BilingualText;
  structuralRole: BilingualText;
  archiveNote: BilingualText;
}

export type DomusLayerKey =
  | 'roofTiles'
  | 'roofTimber'
  | 'upperFloor'
  | 'masonryWalls'
  | 'frescoFloors'
  | 'columnsOrders'
  | 'furnitureLife'
  | 'waterCistern'
  | 'gardenStreet'
  | 'analyticAxis';

export type DomusCameraPreset =
  | 'orbit'
  | 'axialVista'
  | 'atriumDetail'
  | 'peristyleGarden'
  | 'triclinium'
  | 'section'
  | 'plan2d'
  | 'elevation';

export type DomusTypologyMode = 'italic' | 'hellenistic' | 'upperFloor';

export type VitruvianAtriumType =
  | 'tuscanicum'
  | 'tetrastylum'
  | 'corinthium'
  | 'displuviatum'
  | 'testudinatum';

export interface DomusElementDetail {
  id: string;
  layer: DomusLayerKey;
  code: string;
  name: BilingualText;
  subtitle: BilingualText;
  dimensions: BilingualText;
  material: BilingualText;
  whatIsIt: BilingualText;
  howItWasBuilt: BilingualText;
  structuralRole: BilingualText;
  archiveNote: BilingualText;
}

export type TheatreLayerKey =
  | 'stageRoof'
  | 'scaenaeFrons'
  | 'pulpitumStage'
  | 'porticusSumma'
  | 'caveaSeating'
  | 'outerFacade'
  | 'radialVaults'
  | 'orchestraFloor'
  | 'postScaenam'
  | 'hillsideTerrain'
  | 'analyticVitruvius';

export type TheatreCameraPreset =
  | 'orbit'
  | 'scaenaDetail'
  | 'caveaView'
  | 'exteriorFacade'
  | 'postScaenam'
  | 'section'
  | 'plan2d'
  | 'elevation';

export type TheatreMode = 'romanIntact' | 'romanCutaway' | 'greekComparison';

export interface TheatreElementDetail {
  id: string;
  layer: TheatreLayerKey;
  code: string;
  name: BilingualText;
  subtitle: BilingualText;
  dimensions: BilingualText;
  material: BilingualText;
  whatIsIt: BilingualText;
  howItWasBuilt: BilingualText;
  structuralRole: BilingualText;
  archiveNote: BilingualText;
}

export type ParthenonLayerKey =
  | 'marbleRoof'
  | 'timberTruss'
  | 'pediments'
  | 'doricEntablature'
  | 'peristyle'
  | 'panathenaicFrieze'
  | 'cellaWalls'
  | 'athenaParthenos'
  | 'krepisStylobate'
  | 'opticalOverlay';

export type ParthenonCameraPreset =
  | 'orbit'
  | 'acropolisAerial'
  | 'sacredWayWalk'
  | 'propylaeaView'
  | 'erechtheionView'
  | 'athenaNikeView'
  | 'southSlopeView'
  | 'eastFront'
  | 'doricCorner'
  | 'naosInterior'
  | 'opisthodomosIonic'
  | 'section'
  | 'plan2d'
  | 'elevation';

export type ParthenonMode = 'classical' | 'polychrome' | 'ruin';

export interface ParthenonElementDetail {
  id: string;
  layer: ParthenonLayerKey;
  code: string;
  name: BilingualText;
  subtitle: BilingualText;
  dimensions: BilingualText;
  material: BilingualText;
  whatIsIt: BilingualText;
  howItWasBuilt: BilingualText;
  structuralRole: BilingualText;
  archiveNote: BilingualText;
}

export type ThermaeLayerKey =
  | 'caldariumDome'
  | 'groinVaults'
  | 'thermalWindows'
  | 'brickMasonry'
  | 'marbleOrders'
  | 'natatioPools'
  | 'palaestraeWings'
  | 'marbleFloors'
  | 'hypocaustPilae'
  | 'furnacesTunnels'
  | 'thermalFlowOverlay';

export type ThermaeCameraPreset =
  | 'orbit'
  | 'frigidarium'
  | 'caldarium'
  | 'hypocaust'
  | 'natatio'
  | 'palaestra'
  | 'section'
  | 'plan2d';

export type ThermaeMode = 'intact' | 'thermalCutaway' | 'ruin';

export interface ThermaeElementDetail {
  id: string;
  layer: ThermaeLayerKey;
  code: string;
  name: BilingualText;
  subtitle: BilingualText;
  dimensions: BilingualText;
  material: BilingualText;
  whatIsIt: BilingualText;
  howItWasBuilt: BilingualText;
  structuralRole: BilingualText;
  archiveNote: BilingualText;
}

export type HagiaLayerKey =
  | 'mainDome40'
  | 'pendentivesArches'
  | 'halfDomesExedrae'
  | 'mainPiersButtresses'
  | 'tympanaCurtainWalls'
  | 'colonnadesGalleries'
  | 'aislesNarthex'
  | 'marbleFloorsRevetment'
  | 'ottomanMinarets'
  | 'leadRoofsShell'
  | 'thrustOverlay';

export type HagiaCameraPreset =
  | 'orbit'
  | 'domeUp'
  | 'naveAxis'
  | 'pendentiveClose'
  | 'galleryColonnade'
  | 'section'
  | 'plan2d';

export type HagiaMode = 'byzantine562' | 'structuralCutaway' | 'istanbul';

export interface HagiaElementDetail {
  id: string;
  layer: HagiaLayerKey;
  code: string;
  name: BilingualText;
  subtitle: BilingualText;
  dimensions: BilingualText;
  material: BilingualText;
  whatIsIt: BilingualText;
  howItWasBuilt: BilingualText;
  structuralRole: BilingualText;
  archiveNote: BilingualText;
}

export interface CodexWorkEntry {
  id: string;
  title: BilingualText;
  year: string;
  location: BilingualText;
  dimensions: string;
  syllabusRef: BilingualText;
  image: string;
  secondaryImage?: string;
  summary: BilingualText;
  tectonicKey: BilingualText;
}

export interface ArchitectCodexProfile {
  id: string;
  name: string;
  legalName: string;
  lifespan: string;
  birthPlace: BilingualText;
  deathPlace: BilingualText;
  volume: ArchiveVolume;
  syllabusTopic: BilingualText;
  portrait: string;
  quote: BilingualText;
  quoteSource: string;
  overview: BilingualText;
  chronology: {
    years: string;
    stage: BilingualText;
    detail: BilingualText;
  }[];
  fivePoints: {
    number: string;
    title: BilingualText;
    zoneId: 'pilotis' | 'roof' | 'plan' | 'window' | 'facade';
    description: BilingualText;
  }[];
  domInoElements: {
    id: 'footings' | 'columns' | 'slabs' | 'stairs';
    title: BilingualText;
    detail: BilingualText;
  }[];
  canonicalWorks: CodexWorkEntry[];
  bibliography: string[];
}

declare global {
  interface Window {
    harqDesktop?: {
      isDesktop: boolean;
      minimize: () => Promise<void>;
      maximize: () => Promise<boolean>;
      toggleFullscreen: () => Promise<boolean>;
      close: () => Promise<void>;
      isMaximized: () => Promise<boolean>;
    };
  }
}

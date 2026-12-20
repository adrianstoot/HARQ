/* ============================================================================
 * HARQ · ALARIFE · SPANISH ARCHITECTURAL BIM / CAD DATA ENGINE
 * Real CAD/BIM authoring model + Spanish CTE / Código Estructural composite
 * walls, slabs, roofs, columns, beams + live DC/09 & CTE normative auditor +
 * real WGS84 → ETRS89/UTM geodesy and Overpass/OSM Spain neighbors fetcher.
 * ============================================================================ */

import {
  fetchRealSpanishNeighbors,
  wgs84ToEtrs89Utm,
  type NeighborBlock,
  type UtmCoords,
} from './alarifeNormativa';
import {
  computeBuildablePolygon,
  isWallInsidePolygon,
  type ParcelEdgeInfo,
} from './spainCatastroApi';

export { fetchRealSpanishNeighbors, wgs84ToEtrs89Utm, computeBuildablePolygon };
export type { NeighborBlock, UtmCoords, ParcelEdgeInfo };

export type CadToolId =
  | 'select'
  | 'pan'
  | 'drag'
  | 'rotate'
  | 'wall'
  | 'door'
  | 'window'
  | 'column'
  | 'beam'
  | 'slab'
  | 'roof'
  | 'zone'
  | 'line'
  | 'dimension';

export type AlarifeViewMode = 'plan2d' | 'model3d' | 'section';

export interface ConstructiveLayer {
  name: string;
  thicknessMm: number;
  color: string;
}

export interface WallCompositeSpec {
  id: string;
  name: string;
  shortName: string;
  category: 'fachada' | 'particion' | 'estructura';
  thicknessM: number;
  uValue: string;         // Transmitancia térmica CTE DB-HE1 (W/m²K)
  acousticRa: string;     // Aislamiento acústico CTE DB-HR (dBA)
  fireRating: string;     // Resistencia fuego CTE DB-SI
  normNote: string;
  layers: ConstructiveLayer[];
}

export interface SlabCompositeSpec {
  id: string;
  name: string;
  shortName: string;
  kind: 'slab' | 'roof';
  thicknessM: number;
  selfWeightKnM2: number; // Peso propio DB-SE-AE
  uValue: string;
  normNote: string;
  layers: ConstructiveLayer[];
}

export interface StructuralSectionSpec {
  id: string;
  name: string;
  kind: 'column' | 'beam';
  material: 'hormigon' | 'acero';
  widthM: number;
  depthM: number;
  grade: string;
  color: string;
}

export const SPANISH_WALL_COMPOSITES: WallCompositeSpec[] = [
  {
    id: 'fachada-sate',
    name: 'Fachada SATE 28 cm (EPS Grafito + Ladrillo + PYL)',
    shortName: 'Fachada SATE 28',
    category: 'fachada',
    thicknessM: 0.28,
    uValue: '0,26 W/m²K',
    acousticRa: '52 dBA',
    fireRating: 'EI-120',
    normNote: 'Cumple CTE DB-HE1 Zonas A–E · Sin puentes térmicos',
    layers: [
      { name: 'Mortero acrílico SATE', thicknessMm: 10, color: '#e8e2d5' },
      { name: 'Aislamiento EPS Grafito', thicknessMm: 100, color: '#475569' },
      { name: 'Fábrica Ladrillo Perforado 1/2 pie', thicknessMm: 115, color: '#b4533c' },
      { name: 'Cámara + Trasdosado PYL 15', thicknessMm: 55, color: '#cbd5e1' },
    ],
  },
  {
    id: 'fachada-ventilada',
    name: 'Fachada Ventilada Cerámica 34 cm (Lana Mineral)',
    shortName: 'Ventilada 34',
    category: 'fachada',
    thicknessM: 0.34,
    uValue: '0,24 W/m²K',
    acousticRa: '56 dBA',
    fireRating: 'EI-120 · A1',
    normNote: 'Óptima clima mediterráneo · Protección solar estival DB-HE',
    layers: [
      { name: 'Aplacado porcelánico técnico', thicknessMm: 12, color: '#d6cfc2' },
      { name: 'Cámara ventilada subestructura Al', thicknessMm: 45, color: '#1e293b' },
      { name: 'Lana mineral hidrofugada', thicknessMm: 80, color: '#eab308' },
      { name: 'Hoja cerámica acústica', thicknessMm: 115, color: '#b4533c' },
      { name: 'Trasdosado autoportante PYL', thicknessMm: 88, color: '#cbd5e1' },
    ],
  },
  {
    id: 'fachada-capuchina',
    name: 'Fachada Capuchina Tradicional Renovada 30 cm',
    shortName: 'Capuchina 30',
    category: 'fachada',
    thicknessM: 0.30,
    uValue: '0,31 W/m²K',
    acousticRa: '50 dBA',
    fireRating: 'EI-120',
    normNote: 'Ladrillo caravista + cámara XPS 80 mm + tabicón interior',
    layers: [
      { name: 'Ladrillo caravista hidrofugado', thicknessMm: 115, color: '#9a4632' },
      { name: 'Cámara + Aislamiento XPS', thicknessMm: 85, color: '#38bdf8' },
      { name: 'Tabicón ladrillo hueco doble', thicknessMm: 70, color: '#c97457' },
      { name: 'Guarnecido y enlucido yeso', thicknessMm: 30, color: '#e2e8f0' },
    ],
  },
  {
    id: 'tabique-pyl',
    name: 'Tabiquería Seca PYL 10 cm (15+48 LM+15)',
    shortName: 'Tabique PYL 10',
    category: 'particion',
    thicknessM: 0.10,
    uValue: 'Interior',
    acousticRa: '46 dBA',
    fireRating: 'EI-60',
    normNote: 'Partición interior vivienda · Cumple CTE DB-HR (≥33 dBA)',
    layers: [
      { name: 'Placa yeso laminado 15 mm', thicknessMm: 15, color: '#e2e8f0' },
      { name: 'Montante 48 mm + Lana mineral', thicknessMm: 70, color: '#facc15' },
      { name: 'Placa yeso laminado 15 mm', thicknessMm: 15, color: '#e2e8f0' },
    ],
  },
  {
    id: 'medianera-dbhr',
    name: 'Separación entre Viviendas DB-HR 21 cm',
    shortName: 'Medianera 21',
    category: 'particion',
    thicknessM: 0.21,
    uValue: 'Medianera',
    acousticRa: '55 dBA',
    fireRating: 'EI-90',
    normNote: 'Cumple CTE DB-HR D_nT,A ≥ 50 dBA y DB-SI sectorización',
    layers: [
      { name: 'Trasdosado PYL + Lana 40', thicknessMm: 55, color: '#e2e8f0' },
      { name: 'Ladrillo perforado acústico', thicknessMm: 100, color: '#b4533c' },
      { name: 'Trasdosado PYL + Lana 40', thicknessMm: 55, color: '#e2e8f0' },
    ],
  },
  {
    id: 'muro-sotano-ha',
    name: 'Muro Contención Hormigón Armado HA-30 30 cm',
    shortName: 'Muro HA-30 30',
    category: 'estructura',
    thicknessM: 0.30,
    uValue: 'Terreno',
    acousticRa: '62 dBA',
    fireRating: 'REI-180',
    normNote: 'Código Estructural HA-30/XC2 + drenaje CTE DB-HS1',
    layers: [
      { name: 'Lámina nodular drenante + Imp.', thicknessMm: 20, color: '#1e293b' },
      { name: 'Hormigón Armado HA-30/B/20/XC2', thicknessMm: 280, color: '#94a3b8' },
    ],
  },
];

export const SPANISH_SLAB_COMPOSITES: SlabCompositeSpec[] = [
  {
    id: 'forjado-unidireccional',
    name: 'Forjado Unidireccional Vigueta + Bovedilla 25+5 (30 cm)',
    shortName: 'Unidireccional 25+5',
    kind: 'slab',
    thicknessM: 0.30,
    selfWeightKnM2: 4.2,
    uValue: 'Interior',
    normNote: 'CE Anejo 19 · Luces 4,5–6,0 m · Capa compresión HA-25',
    layers: [
      { name: 'Pavimento + Mortero nivelación', thicknessMm: 50, color: '#d4c3a3' },
      { name: 'Capa compresión HA-25 c/ mallazo', thicknessMm: 50, color: '#94a3b8' },
      { name: 'Vigueta pretensada + Bovedilla', thicknessMm: 185, color: '#b4533c' },
      { name: 'Enlucido yeso / falso techo', thicknessMm: 15, color: '#f1f5f9' },
    ],
  },
  {
    id: 'forjado-reticular',
    name: 'Forjado Reticular Casetón 30+5 (35 cm)',
    shortName: 'Reticular 30+5',
    kind: 'slab',
    thicknessM: 0.35,
    selfWeightKnM2: 5.0,
    uValue: 'Interior',
    normNote: 'CE Anejo 19 · Luces 6,0–8,5 m · Ábacos macizos en pilares',
    layers: [
      { name: 'Pavimento + Recrecido acústico', thicknessMm: 50, color: '#d4c3a3' },
      { name: 'Nervios HA-30 + Casetón 80×80', thicknessMm: 285, color: '#7c8798' },
      { name: 'Falso techo continuo PYL', thicknessMm: 15, color: '#f1f5f9' },
    ],
  },
  {
    id: 'losa-maciza',
    name: 'Losa Maciza Hormigón Armado HA-30 (25 cm)',
    shortName: 'Losa Maciza 25',
    kind: 'slab',
    thicknessM: 0.25,
    selfWeightKnM2: 6.25,
    uValue: 'Interior',
    normNote: 'Voladizos, geometrías singulares y resistencia a punzonamiento',
    layers: [
      { name: 'Solado + Mortero', thicknessMm: 40, color: '#d4c3a3' },
      { name: 'Losa HA-30/B/20/XC1 armada', thicknessMm: 210, color: '#8b95a5' },
    ],
  },
  {
    id: 'cubierta-plana',
    name: 'Cubierta Plana Invertida Transitable (42 cm)',
    shortName: 'Cubierta Invertida 42',
    kind: 'roof',
    thicknessM: 0.42,
    selfWeightKnM2: 5.8,
    uValue: '0,28 W/m²K',
    normNote: 'CTE DB-HS1 + DB-HE1 · Aislamiento XPS 100 sobre lámina bicapa',
    layers: [
      { name: 'Baldosa filtrante / grava', thicknessMm: 40, color: '#cbd5e1' },
      { name: 'Aislamiento XPS 100 mm + Geotextil', thicknessMm: 100, color: '#38bdf8' },
      { name: 'Impermeabilización bicapa SBS', thicknessMm: 10, color: '#1e293b' },
      { name: 'Hormigón celular pendientes', thicknessMm: 70, color: '#a8a29e' },
      { name: 'Forjado estructural 20+5', thicknessMm: 200, color: '#7c8798' },
    ],
  },
];

export const STRUCTURAL_SECTIONS: StructuralSectionSpec[] = [
  { id: 'col-ha-30', name: 'Pilar HA-30 · 30×30 cm', kind: 'column', material: 'hormigon', widthM: 0.30, depthM: 0.30, grade: 'HA-30/B500SD', color: '#d4af6a' },
  { id: 'col-ha-35', name: 'Pilar HA-30 · 35×35 cm', kind: 'column', material: 'hormigon', widthM: 0.35, depthM: 0.35, grade: 'HA-30/B500SD', color: '#d4af6a' },
  { id: 'col-ha-40', name: 'Pilar HA-35 · 40×40 cm', kind: 'column', material: 'hormigon', widthM: 0.40, depthM: 0.40, grade: 'HA-35/B500SD', color: '#e5c17b' },
  { id: 'col-heb-200', name: 'Pilar Acero HEB-200', kind: 'column', material: 'acero', widthM: 0.20, depthM: 0.20, grade: 'S275JR', color: '#38bdf8' },
  { id: 'beam-ha-30x50', name: 'Viga Canto HA-30 · 30×50 cm', kind: 'beam', material: 'hormigon', widthM: 0.30, depthM: 0.50, grade: 'HA-30/B500SD', color: '#d4af6a' },
  { id: 'beam-plana-40x30', name: 'Viga Plana HA-30 · 40×30 cm', kind: 'beam', material: 'hormigon', widthM: 0.40, depthM: 0.30, grade: 'HA-30/B500SD', color: '#c49b56' },
  { id: 'beam-ipe-240', name: 'Viga Acero IPE-240', kind: 'beam', material: 'acero', widthM: 0.12, depthM: 0.24, grade: 'S275JR', color: '#38bdf8' },
];

export type ZoneUsageId =
  | 'estar'
  | 'dormitorio_doble'
  | 'dormitorio_sencillo'
  | 'cocina'
  | 'bano'
  | 'aseo'
  | 'pasillo'
  | 'otro';

export const DC09_ZONE_MIN_AREA: Record<ZoneUsageId, { label: string; minM2: number; color: string }> = {
  estar: { label: 'Estar / Salón', minM2: 9.0, color: '#38bdf8' },
  dormitorio_doble: { label: 'Dormitorio Doble', minM2: 8.0, color: '#d4af6a' },
  dormitorio_sencillo: { label: 'Dormitorio Sencillo', minM2: 6.0, color: '#f59e0b' },
  cocina: { label: 'Cocina', minM2: 5.0, color: '#34d399' },
  bano: { label: 'Baño', minM2: 3.0, color: '#818cf8' },
  aseo: { label: 'Aseo', minM2: 1.5, color: '#a78bfa' },
  pasillo: { label: 'Distribuidor / Pasillo', minM2: 0, color: '#94a3b8' },
  otro: { label: 'Espacio Libre / Terraza', minM2: 0, color: '#64748b' },
};

/* ============================================================================
 * BIM DOCUMENT ENTITIES (MULTI-STORY AUTHORING MODEL)
 * ============================================================================ */

export interface BimFloor {
  index: number;      // -1 (Sótano), 0 (Planta Baja), 1 (Planta 1), ...
  name: string;
  elevationM: number; // Base Z height
  heightM: number;    // Floor-to-floor height (m)
}

export interface BimWall {
  id: string;
  floor: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  compositeId: string;
  heightM: number;
}

export interface BimOpening {
  id: string;
  floor: number;
  wallId: string;
  kind: 'door' | 'window';
  offsetT: number;      // 0..1 along wall
  widthM: number;
  heightM: number;
  sillM: number;        // Antepecho (0 for doors, ~1.0 for windows)
  swingSign: 1 | -1;
  isAccessDoor?: boolean;
}

export interface BimColumn {
  id: string;
  floor: number;
  x: number;
  y: number;
  sectionId: string;
}

export interface BimBeam {
  id: string;
  floor: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  sectionId: string;
}

export interface BimSlab {
  id: string;
  floor: number;
  kind: 'slab' | 'roof';
  compositeId: string;
  points: [number, number][];
}

export interface BimZone {
  id: string;
  floor: number;
  name: string;
  usage: ZoneUsageId;
  points: [number, number][];
}

export interface BimGuideLine {
  id: string;
  floor: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface BimDimension {
  id: string;
  floor: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  offsetM: number;
}

export interface ParcelContext {
  active: boolean;
  refcat: string;
  address: string;
  epsg: string;
  officialAreaM2: number;
  label: string;
  lat: number;
  lng: number;
  widthM: number;
  depthM: number;
  /** Exact real cadastral polygon vertices in local CAD meters (centered at 0,0; True North = -Y) */
  polygon: [number, number][];
  /** Classified boundary edges ('vial' street front vs 'lindero' party wall) with exact meter lengths */
  edges: ParcelEdgeInfo[];
  /** Adjacent cadastral parcel outlines for context */
  neighborParcels: { refcat: string; polygon: [number, number][] }[];
  setbackFrontM: number;   // Retranqueo sobre bordes 'vial' (fachada a calle)
  setbackSideM: number;    // Retranqueo sobre bordes 'lindero' (medianeras)
  setbackBackM: number;
  maxCorniceM: number;
  maxOccupancyPct: number;
  buildabilityIndex: number;
  neighbors: NeighborBlock[];
}

export interface BimProjectState {
  floors: BimFloor[];
  walls: BimWall[];
  openings: BimOpening[];
  columns: BimColumn[];
  beams: BimBeam[];
  slabs: BimSlab[];
  zones: BimZone[];
  lines: BimGuideLine[];
  dimensions: BimDimension[];
  parcel: ParcelContext;
}

export function createBlankBimProject(): BimProjectState {
  return {
    floors: [
      { index: -1, name: 'Sótano -1', elevationM: -3.1, heightM: 3.1 },
      { index: 0, name: 'Planta Baja', elevationM: 0, heightM: 3.2 },
      { index: 1, name: 'Planta 1', elevationM: 3.2, heightM: 3.0 },
    ],
    walls: [],
    openings: [],
    columns: [],
    beams: [],
    slabs: [],
    zones: [],
    lines: [],
    dimensions: [],
    parcel: {
      active: false,
      refcat: '',
      address: '',
      epsg: 'EPSG:25830',
      officialAreaM2: 0,
      label: 'Hoja en blanco libre',
      lat: 39.4648,
      lng: -0.3694,
      widthM: 18,
      depthM: 22,
      polygon: [],
      edges: [],
      neighborParcels: [],
      setbackFrontM: 0,
      setbackSideM: 0,
      setbackBackM: 0,
      maxCorniceM: 16.5,
      maxOccupancyPct: 75,
      buildabilityIndex: 2.8,
      neighbors: [],
    },
  };
}

/** Optional 1-click sample apartment (only loaded if user explicitly clicks "Ejemplo"!) */
export function createSampleHouseProject(parcel: ParcelContext): BimProjectState {
  const base = createBlankBimProject();
  base.parcel = parcel;
  const w1: BimWall = { id: 'w-1', floor: 0, x1: -5, y1: -4, x2: 5, y2: -4, compositeId: 'fachada-sate', heightM: 3.2 };
  const w2: BimWall = { id: 'w-2', floor: 0, x1: 5, y1: -4, x2: 5, y2: 4, compositeId: 'fachada-sate', heightM: 3.2 };
  const w3: BimWall = { id: 'w-3', floor: 0, x1: 5, y1: 4, x2: -5, y2: 4, compositeId: 'fachada-sate', heightM: 3.2 };
  const w4: BimWall = { id: 'w-4', floor: 0, x1: -5, y1: 4, x2: -5, y2: -4, compositeId: 'fachada-sate', heightM: 3.2 };
  const w5: BimWall = { id: 'w-5', floor: 0, x1: 0.5, y1: -4, x2: 0.5, y2: 4, compositeId: 'tabique-pyl', heightM: 3.2 };
  const w6: BimWall = { id: 'w-6', floor: 0, x1: 0.5, y1: 0.5, x2: 5, y2: 0.5, compositeId: 'tabique-pyl', heightM: 3.2 };

  base.walls = [w1, w2, w3, w4, w5, w6];
  base.openings = [
    { id: 'op-1', floor: 0, wallId: 'w-3', kind: 'door', offsetT: 0.65, widthM: 0.9, heightM: 2.1, sillM: 0, swingSign: 1, isAccessDoor: true },
    { id: 'op-2', floor: 0, wallId: 'w-3', kind: 'window', offsetT: 0.25, widthM: 2.2, heightM: 1.4, sillM: 0.95, swingSign: 1 },
    { id: 'op-3', floor: 0, wallId: 'w-1', kind: 'window', offsetT: 0.35, widthM: 2.0, heightM: 1.35, sillM: 0.95, swingSign: 1 },
    { id: 'op-4', floor: 0, wallId: 'w-5', kind: 'door', offsetT: 0.32, widthM: 0.8, heightM: 2.05, sillM: 0, swingSign: -1 },
    { id: 'op-5', floor: 0, wallId: 'w-6', kind: 'door', offsetT: 0.4, widthM: 0.8, heightM: 2.05, sillM: 0, swingSign: 1 },
  ];
  base.columns = [
    { id: 'c-1', floor: 0, x: -4.85, y: -3.85, sectionId: 'col-ha-30' },
    { id: 'c-2', floor: 0, x: 0.5, y: -3.85, sectionId: 'col-ha-30' },
    { id: 'c-3', floor: 0, x: 4.85, y: -3.85, sectionId: 'col-ha-30' },
    { id: 'c-4', floor: 0, x: -4.85, y: 3.85, sectionId: 'col-ha-30' },
    { id: 'c-5', floor: 0, x: 0.5, y: 3.85, sectionId: 'col-ha-30' },
    { id: 'c-6', floor: 0, x: 4.85, y: 3.85, sectionId: 'col-ha-30' },
  ];
  base.beams = [
    { id: 'b-1', floor: 0, x1: -4.85, y1: -3.85, x2: 4.85, y2: -3.85, sectionId: 'beam-ha-30x50' },
    { id: 'b-2', floor: 0, x1: -4.85, y1: 3.85, x2: 4.85, y2: 3.85, sectionId: 'beam-ha-30x50' },
  ];
  base.slabs = [
    { id: 's-1', floor: 0, kind: 'slab', compositeId: 'forjado-unidireccional', points: [[-5, -4], [5, -4], [5, 4], [-5, 4]] },
    { id: 's-2', floor: 1, kind: 'roof', compositeId: 'cubierta-plana', points: [[-5.2, -4.2], [5.2, -4.2], [5.2, 4.2], [-5.2, 4.2]] },
  ];
  base.zones = [
    { id: 'z-1', floor: 0, name: 'Estar · Comedor', usage: 'estar', points: [[-4.8, -3.8], [0.4, -3.8], [0.4, 3.8], [-4.8, 3.8]] },
    { id: 'z-2', floor: 0, name: 'Dormitorio Principal', usage: 'dormitorio_doble', points: [[0.6, -3.8], [4.8, -3.8], [4.8, 0.4], [0.6, 0.4]] },
    { id: 'z-3', floor: 0, name: 'Baño Completo', usage: 'bano', points: [[0.6, 0.6], [4.8, 0.6], [4.8, 3.8], [0.6, 3.8]] },
  ];
  base.dimensions = [
    { id: 'd-1', floor: 0, x1: -5, y1: 4, x2: 5, y2: 4, offsetM: 1.1 },
    { id: 'd-2', floor: 0, x1: -5, y1: -4, x2: -5, y2: 4, offsetM: 1.2 },
  ];
  return base;
}

/* ============================================================================
 * GEOMETRY & LIVE DC/09 + CTE + PARCEL NORMATIVE AUDITOR ON DRAWN ELEMENTS
 * ============================================================================ */

export function polygonAreaM2(pts: [number, number][]): number {
  if (pts.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    sum += x1 * y2 - x2 * y1;
  }
  return +(Math.abs(sum) / 2).toFixed(2);
}

export function polygonCentroid(pts: [number, number][]): [number, number] {
  if (!pts.length) return [0, 0];
  let cx = 0;
  let cy = 0;
  for (const [x, y] of pts) { cx += x; cy += y; }
  return [cx / pts.length, cy / pts.length];
}

export interface BimAuditIssue {
  id: string;
  code: string;
  severity: 'ok' | 'warn' | 'fail';
  title: string;
  detail: string;
}

export interface BimProjectAudit {
  wallCount: number;
  wallTotalLengthM: number;
  facadeAreaM2: number;
  concreteVolM3: number;
  drawnBuiltAreaM2: number;
  usefulZonesAreaM2: number;
  maxDrawnHeightM: number;
  /** Exact inward-offset polygonal buildable boundary adapted to the real cadastral parcel */
  buildablePolygon: [number, number][];
  buildableAreaM2: number;
  occupancyPct: number;
  outOfSetbackWallIds: Set<string>;
  issues: BimAuditIssue[];
  passCount: number;
  failCount: number;
}

export function auditBimProject(project: BimProjectState): BimProjectAudit {
  let wallTotalLengthM = 0;
  let facadeAreaM2 = 0;
  let concreteVolM3 = 0;
  const outOfSetbackWallIds = new Set<string>();
  const issues: BimAuditIssue[] = [];

  const floorMap = new Map(project.floors.map((f) => [f.index, f]));
  const p = project.parcel;
  const buildablePolygon: [number, number][] =
    p.active && p.polygon.length >= 3
      ? computeBuildablePolygon(p.polygon, p.edges, p.setbackFrontM, p.setbackSideM)
      : [];
  const buildableAreaM2 = buildablePolygon.length >= 3 ? polygonAreaM2(buildablePolygon) : 0;

  let maxDrawnHeightM = 0;

  for (const w of project.walls) {
    const len = Math.hypot(w.x2 - w.x1, w.y2 - w.y1);
    wallTotalLengthM += len;
    const comp = SPANISH_WALL_COMPOSITES.find((c) => c.id === w.compositeId) ?? SPANISH_WALL_COMPOSITES[0];
    if (comp.category === 'fachada') facadeAreaM2 += len * w.heightM;
    if (comp.category === 'estructura') concreteVolM3 += len * w.heightM * comp.thicknessM;
    const fl = floorMap.get(w.floor);
    if (fl && fl.index >= 0) {
      maxDrawnHeightM = Math.max(maxDrawnHeightM, fl.elevationM + w.heightM);
    }
    if (p.active && w.floor >= 0 && buildablePolygon.length >= 3) {
      if (!isWallInsidePolygon(w.x1, w.y1, w.x2, w.y2, buildablePolygon)) {
        outOfSetbackWallIds.add(w.id);
      }
    }
  }

  for (const c of project.columns) {
    const sec = STRUCTURAL_SECTIONS.find((s) => s.id === c.sectionId);
    const fl = floorMap.get(c.floor);
    if (sec && sec.material === 'hormigon' && fl) {
      concreteVolM3 += sec.widthM * sec.depthM * fl.heightM;
    }
  }

  let drawnBuiltAreaM2 = 0;
  for (const s of project.slabs) {
    const area = polygonAreaM2(s.points);
    const comp = SPANISH_SLAB_COMPOSITES.find((c) => c.id === s.compositeId);
    if (s.kind === 'slab' && s.floor >= 0) drawnBuiltAreaM2 += area;
    if (comp) concreteVolM3 += area * comp.thicknessM * 0.65;
  }

  let usefulZonesAreaM2 = 0;
  for (const z of project.zones) {
    const area = polygonAreaM2(z.points);
    usefulZonesAreaM2 += area;
    const req = DC09_ZONE_MIN_AREA[z.usage];
    if (req.minM2 > 0) {
      issues.push({
        id: `zone-${z.id}`,
        code: 'DC/09 Tabla 1',
        severity: area >= req.minM2 ? 'ok' : 'fail',
        title: `${z.name} (${area} m²)`,
        detail: area >= req.minM2
          ? `Cumple superficie útil mínima (≥ ${req.minM2} m²).`
          : `Insuficiente: requiere ≥ ${req.minM2} m² útiles según DC/09 Art. 1.`,
      });
    }
  }

  // Check openings (doors) per DC/09 Art. 4
  for (const op of project.openings) {
    if (op.kind !== 'door') continue;
    const minW = op.isAccessDoor ? 0.80 : 0.70;
    issues.push({
      id: `op-${op.id}`,
      code: 'DC/09 Art. 4',
      severity: op.widthM >= minW ? 'ok' : 'fail',
      title: `${op.isAccessDoor ? 'Puerta acceso' : 'Puerta interior'} (${op.widthM.toFixed(2)} m)`,
      detail: op.widthM >= minW
        ? `Hueco libre conforme (≥ ${minW.toFixed(2)} m · h = ${op.heightM.toFixed(2)} m).`
        : `Paso inferior al mínimo DC/09 (≥ ${minW.toFixed(2)} m; ≥ 0,80 m en itinerario accesible).`,
    });
  }

  // Check floor free heights (DC/09 Art. 3.1: >= 2.50 m)
  const aboveFloors = project.floors.filter((f) => f.index >= 0);
  const lowFloor = aboveFloors.find((f) => f.heightM - 0.30 < 2.50);
  issues.push({
    id: 'dc09-clear-height',
    code: 'DC/09 Art. 3.1',
    severity: lowFloor ? 'fail' : 'ok',
    title: 'Altura libre mínima de vivienda',
    detail: lowFloor
      ? `${lowFloor.name}: altura libre estimada ${(lowFloor.heightM - 0.3).toFixed(2)} m < 2,50 m exigidos.`
      : 'Todas las plantas cumplen altura libre ≥ 2,50 m.',
  });

  // Parcel normative checks (only when a real Spanish plot is geolocated!)
  if (p.active) {
    const parcelArea = p.officialAreaM2 > 0 ? p.officialAreaM2 : polygonAreaM2(p.polygon);
    const maxBuildable = +(parcelArea * p.buildabilityIndex).toFixed(1);
    issues.unshift({
      id: 'parcel-setbacks',
      code: `Catastro ${p.refcat.slice(0, 7)}`,
      severity: outOfSetbackWallIds.size === 0 ? 'ok' : 'fail',
      title: 'Respeto de retranqueos sobre forma real del solar',
      detail: outOfSetbackWallIds.size === 0
        ? `Dentro del polígono edificable (${buildableAreaM2} m² · Vial ${p.setbackFrontM} m · Medianera ${p.setbackSideM} m).`
        : `${outOfSetbackWallIds.size} muro(s) rebasan la poligonal normativa real del solar (marcados en rojo).`,
    });
    issues.unshift({
      id: 'parcel-buildability',
      code: 'Edificabilidad Solar',
      severity: drawnBuiltAreaM2 <= maxBuildable ? 'ok' : 'fail',
      title: `Edificabilidad dibujada (${drawnBuiltAreaM2.toFixed(1)} / ${maxBuildable} m²t)`,
      detail: drawnBuiltAreaM2 <= maxBuildable
        ? `Superficie oficial solar: ${parcelArea} m² · Disponible: ${(maxBuildable - drawnBuiltAreaM2).toFixed(1)} m²t.`
        : `Exceso de ${(drawnBuiltAreaM2 - maxBuildable).toFixed(1)} m²t sobre la edificabilidad máxima.`,
    });
    issues.unshift({
      id: 'parcel-cornice',
      code: 'Altura de Cornisa',
      severity: maxDrawnHeightM <= p.maxCorniceM + 0.05 ? 'ok' : 'fail',
      title: `Altura cornisa dibujada (${maxDrawnHeightM.toFixed(2)} / ${p.maxCorniceM} m)`,
      detail: maxDrawnHeightM <= p.maxCorniceM + 0.05
        ? 'Dentro de la envolvente legal de cornisa.'
        : 'Supera la altura máxima de cornisa permitida.',
    });
  }

  const parcelAreaRef = p.active ? (p.officialAreaM2 > 0 ? p.officialAreaM2 : polygonAreaM2(p.polygon)) : 0;
  const groundFootprintM2 = project.slabs
    .filter((s) => s.floor === 0 && s.kind === 'slab')
    .reduce((acc, s) => acc + polygonAreaM2(s.points), 0);
  const occupancyPct = parcelAreaRef > 0
    ? +(Math.min(999, (groundFootprintM2 / parcelAreaRef) * 100)).toFixed(1)
    : 0;

  return {
    wallCount: project.walls.length,
    wallTotalLengthM: +wallTotalLengthM.toFixed(1),
    facadeAreaM2: +facadeAreaM2.toFixed(1),
    concreteVolM3: +concreteVolM3.toFixed(1),
    drawnBuiltAreaM2: +drawnBuiltAreaM2.toFixed(1),
    usefulZonesAreaM2: +usefulZonesAreaM2.toFixed(1),
    maxDrawnHeightM: +maxDrawnHeightM.toFixed(2),
    buildablePolygon,
    buildableAreaM2,
    occupancyPct,
    outOfSetbackWallIds,
    issues,
    passCount: issues.filter((i) => i.severity === 'ok').length,
    failCount: issues.filter((i) => i.severity === 'fail').length,
  };
}

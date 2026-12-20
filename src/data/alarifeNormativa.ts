/* ============================================================================
 * HARQ · EL ALARIFE · SPANISH ARCHITECTURAL CAD, SRC & NORMATIVE ENGINE
 * Integrates:
 *  - Real WGS84 (EPSG:4326) ↔ ETRS89 / UTM Zone 30N (EPSG:25830) geodesic math
 *  - Real Spanish public WMS/cartographic endpoints (Catastro + IGN PNOA + OSM)
 *  - Live Spanish Urban Ordinance + DC/09 (Comunitat Valenciana) + CTE DB-SUA/SI/SE-C
 *  - Geotechnical soil profiles, basement excavation m³ & orientative PEM budget
 * ============================================================================ */

export type UrbanZoneType =
  | 'ensanche'       // Manzana cerrada / entre medianeras
  | 'abierta'        // Bloque exento / edificación abierta
  | 'unifamiliar'    // Vivienda unifamiliar aislada
  | 'historico';     // Casco histórico protegido

export type SoilProfileId = 'arcillas_cuaternario' | 'gravas_compactas' | 'caliza_roca' | 'rellenos_blandos';
export type RetainingSystem = 'pantalla' | 'bataches' | 'talud';

export interface NeighborBlock {
  id: string;
  label: string;
  /** Local CAD coordinates in meters relative to parcel center (0, 0). +Z = street front */
  x: number;
  z: number;
  w: number;
  d: number;
  heightM: number;
  floors: number;
  /** Optional custom polygon footprint in local meters (from live OSM Overpass fetch) */
  polygon?: [number, number][];
}

export interface UrbanOrdinanceSpec {
  code: string;
  name: string;
  zoneType: UrbanZoneType;
  setbackFrontM: number;     // Retranqueo a vial/fachada
  setbackSideM: number;      // Retranqueo linderos laterales
  setbackBackM: number;      // Retranqueo a fondo de parcela / patio manzana
  maxBuildableDepthM: number;// Fondo edificable máximo (m)
  maxOccupancyPct: number;   // Ocupación máxima en planta (%)
  buildabilityIndex: number; // Edificabilidad (m²t / m²s)
  maxCorniceHeightM: number; // Altura máxima de cornisa (m)
  maxFloors: number;         // Plantas sobre rasante (PB + N)
  atticAllowed: boolean;     // Ático retranqueado 45° / 3m
  dc09Applies: boolean;      // Aplica normativa DC/09 Comunitat Valenciana
  streetWidthM: number;
}

export interface SpanishSitePreset {
  id: string;
  city: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  catastroRef: string;
  parcelW: number;           // Ancho fachada (m)
  parcelD: number;           // Fondo parcela (m)
  azimuthDeg: number;        // Orientación fachada principal (0 = Norte, 180 = Sur)
  soilId: SoilProfileId;
  waterTableM: number;       // Profundidad nivel freático (m)
  ordinance: UrbanOrdinanceSpec;
  neighbors: NeighborBlock[];
}

export interface SoilProfileSpec {
  id: SoilProfileId;
  name: string;
  regionHint: string;
  sigmaAdmKpa: number;       // Tensión admisible característica (kPa)
  cohesionKpa: number;
  frictionDeg: number;
  bulkingFactor: number;     // Factor de esponjamiento (ej. 1.25 = +25%)
  excavationCostEurM3: number;
  recommendedFoundation: string;
  colorHex: string;
}

export const SPANISH_SOIL_PROFILES: Record<SoilProfileId, SoilProfileSpec> = {
  arcillas_cuaternario: {
    id: 'arcillas_cuaternario',
    name: 'Arcillas y Limos Cuaternarios (Aluvial)',
    regionHint: 'Valencia (Huerta / Ensanche), Sevilla (Guadalquivir), Delta Ebro',
    sigmaAdmKpa: 165,
    cohesionKpa: 22,
    frictionDeg: 24,
    bulkingFactor: 1.28,
    excavationCostEurM3: 18.5,
    recommendedFoundation: 'Losa armada de cimentación o pilotes perforados si hay freático alto',
    colorHex: '#8c6b4a',
  },
  gravas_compactas: {
    id: 'gravas_compactas',
    name: 'Gravas y Arenas Compactas (Tosco / Terrazas)',
    regionHint: 'Madrid (Chamartín / Retiro), Zaragoza, Cuenca del Turia',
    sigmaAdmKpa: 260,
    cohesionKpa: 10,
    frictionDeg: 34,
    bulkingFactor: 1.22,
    excavationCostEurM3: 21.0,
    recommendedFoundation: 'Zapatas aisladas rígidas / combinadas con vigas de atado (CTE DB-SE-C)',
    colorHex: '#a38963',
  },
  caliza_roca: {
    id: 'caliza_roca',
    name: 'Caliza / Roca Sana Fracturada',
    regionHint: 'Alicante, Málaga, Bilbao, Sierra Norte, Palma',
    sigmaAdmKpa: 480,
    cohesionKpa: 120,
    frictionDeg: 40,
    bulkingFactor: 1.42,
    excavationCostEurM3: 44.0,
    recommendedFoundation: 'Zapatas superficiales directas a roca (excavación con martillo hidráulico)',
    colorHex: '#7d828a',
  },
  rellenos_blandos: {
    id: 'rellenos_blandos',
    name: 'Rellenos Antrópicos / Limos Costeros Blandos',
    regionHint: 'Grao de Valencia, Barrios Marítimos, Marismas / Antiguos Cauces',
    sigmaAdmKpa: 95,
    cohesionKpa: 8,
    frictionDeg: 18,
    bulkingFactor: 1.20,
    excavationCostEurM3: 16.5,
    recommendedFoundation: 'Cimentación profunda obligatoria: Pilotes in situ + Encepados + Pantalla estanca',
    colorHex: '#5c5349',
  },
};

export const SPANISH_SITE_PRESETS: SpanishSitePreset[] = [
  {
    id: 'valencia-ensanche',
    city: 'Valencia',
    district: 'Ensanche · Ruzafa',
    address: 'C/ Conde Altea · Solar Entre Medianeras',
    lat: 39.4648,
    lng: -0.3694,
    catastroRef: '6122405YJ2762S0001XP',
    parcelW: 18,
    parcelD: 26,
    azimuthDeg: 165,
    soilId: 'arcillas_cuaternario',
    waterTableM: 5.2,
    ordinance: {
      code: 'PGOU Valencia · ENS-1 + DC/09',
      name: 'Ensanche · Manzana Cerrada (Entre Medianeras)',
      zoneType: 'ensanche',
      setbackFrontM: 0,
      setbackSideM: 0,
      setbackBackM: 6,
      maxBuildableDepthM: 20,
      maxOccupancyPct: 78,
      buildabilityIndex: 4.8,
      maxCorniceHeightM: 22.5,
      maxFloors: 6,
      atticAllowed: true,
      dc09Applies: true,
      streetWidthM: 14,
    },
    neighbors: [
      { id: 'n-left', label: 'Colindante Oeste (PB+5)', x: -17, z: -2.5, w: 16, d: 21, heightM: 21.2, floors: 6 },
      { id: 'n-right', label: 'Colindante Este (PB+6)', x: 17.5, z: -2.0, w: 17, d: 22, heightM: 23.4, floors: 7 },
      { id: 'n-rear', label: 'Bloque Trasero Manzana (PB+5)', x: 0, z: -34, w: 46, d: 18, heightM: 20.5, floors: 6 },
      { id: 'n-front-l', label: 'Frente Vial Oeste (PB+5)', x: -16, z: 33, w: 22, d: 18, heightM: 21.0, floors: 6 },
      { id: 'n-front-r', label: 'Frente Vial Este (PB+6)', x: 15, z: 33, w: 24, d: 18, heightM: 22.8, floors: 7 },
    ],
  },
  {
    id: 'valencia-abierta',
    city: 'Valencia',
    district: 'Benimaclet · Ronda Norte',
    address: 'Av. Alfahuir · Parcela Edificación Abierta',
    lat: 39.4882,
    lng: -0.3621,
    catastroRef: '7349102YJ2774N0001KL',
    parcelW: 32,
    parcelD: 28,
    azimuthDeg: 180,
    soilId: 'arcillas_cuaternario',
    waterTableM: 6.5,
    ordinance: {
      code: 'PGOU Valencia · EDA + DC/09',
      name: 'Edificación Abierta (Bloque Exento con Retranqueos)',
      zoneType: 'abierta',
      setbackFrontM: 5,
      setbackSideM: 3,
      setbackBackM: 5,
      maxBuildableDepthM: 18,
      maxOccupancyPct: 48,
      buildabilityIndex: 2.6,
      maxCorniceHeightM: 20.0,
      maxFloors: 6,
      atticAllowed: true,
      dc09Applies: true,
      streetWidthM: 18,
    },
    neighbors: [
      { id: 'n-l', label: 'Residencial Oeste (PB+5)', x: -30, z: -1, w: 18, d: 16, heightM: 19.8, floors: 6 },
      { id: 'n-r', label: 'Torre Residencial Este (PB+7)', x: 31, z: -2, w: 20, d: 17, heightM: 25.5, floors: 8 },
      { id: 'n-b', label: 'Bloque Norte (PB+5)', x: -2, z: -31, w: 28, d: 15, heightM: 19.2, floors: 6 },
      { id: 'n-f', label: 'Manzana Sur Avenida (PB+4)', x: 6, z: 36, w: 32, d: 16, heightM: 16.5, floors: 5 },
    ],
  },
  {
    id: 'valencia-grao',
    city: 'Valencia',
    district: 'Cabanyal · Grao Marítimo',
    address: 'C/ Serrería · Solar Zona Costera (XS1)',
    lat: 39.4694,
    lng: -0.3315,
    catastroRef: '9120504YJ2792S0001RT',
    parcelW: 16,
    parcelD: 20,
    azimuthDeg: 115,
    soilId: 'rellenos_blandos',
    waterTableM: 2.8,
    ordinance: {
      code: 'PEC Cabanyal + DC/09 · Exp. XS1',
      name: 'Trama Urbana Costera (Nivel Freático Somero)',
      zoneType: 'ensanche',
      setbackFrontM: 0,
      setbackSideM: 0,
      setbackBackM: 4,
      maxBuildableDepthM: 16,
      maxOccupancyPct: 80,
      buildabilityIndex: 3.1,
      maxCorniceHeightM: 13.8,
      maxFloors: 4,
      atticAllowed: false,
      dc09Applies: true,
      streetWidthM: 11,
    },
    neighbors: [
      { id: 'n-l', label: 'Edificio Marítimo Oeste (PB+3)', x: -15, z: -1.5, w: 14, d: 17, heightM: 13.2, floors: 4 },
      { id: 'n-r', label: 'Edificio Tradicional Este (PB+2)', x: 14.5, z: -1.5, w: 13, d: 17, heightM: 10.4, floors: 3 },
      { id: 'n-b', label: 'Trasera Manzana (PB+3)', x: 0, z: -26, w: 36, d: 14, heightM: 13.0, floors: 4 },
    ],
  },
  {
    id: 'madrid-chamartin',
    city: 'Madrid',
    district: 'Chamartín · El Viso',
    address: 'C/ Tambre · Parcela Unifamiliar Aislada',
    lat: 40.4495,
    lng: -3.6862,
    catastroRef: '1582409VK4718B0001DE',
    parcelW: 24,
    parcelD: 30,
    azimuthDeg: 185,
    soilId: 'gravas_compactas',
    waterTableM: 14.0,
    ordinance: {
      code: 'PGOUM Madrid · Norma Zonal 8 (Grado 1º)',
      name: 'Vivienda Unifamiliar Aislada con Retranqueos',
      zoneType: 'unifamiliar',
      setbackFrontM: 7,
      setbackSideM: 3,
      setbackBackM: 5,
      maxBuildableDepthM: 18,
      maxOccupancyPct: 35,
      buildabilityIndex: 0.75,
      maxCorniceHeightM: 10.5,
      maxFloors: 3,
      atticAllowed: false,
      dc09Applies: false,
      streetWidthM: 12,
    },
    neighbors: [
      { id: 'n-l', label: 'Villa Colindante Oeste (PB+2)', x: -24, z: -2, w: 13, d: 15, heightM: 9.8, floors: 3 },
      { id: 'n-r', label: 'Villa Colindante Este (PB+1)', x: 25, z: 1, w: 14, d: 14, heightM: 7.2, floors: 2 },
      { id: 'n-b', label: 'Parcela Norte (PB+2)', x: 2, z: -32, w: 15, d: 13, heightM: 9.5, floors: 3 },
    ],
  },
  {
    id: 'barcelona-eixample',
    city: 'Barcelona',
    district: 'Eixample · Dreta',
    address: 'C/ Diputació · Manzana Cerdà',
    lat: 41.3917,
    lng: 2.1649,
    catastroRef: '0229408DF3802G0001MA',
    parcelW: 22,
    parcelD: 28,
    azimuthDeg: 135,
    soilId: 'gravas_compactas',
    waterTableM: 9.5,
    ordinance: {
      code: 'PGM Barcelona · Clave 13a (Eixample)',
      name: 'Manzana Cerdà · Patio Interior Obligatorio',
      zoneType: 'ensanche',
      setbackFrontM: 0,
      setbackSideM: 0,
      setbackBackM: 8,
      maxBuildableDepthM: 20,
      maxOccupancyPct: 72,
      buildabilityIndex: 4.5,
      maxCorniceHeightM: 20.75,
      maxFloors: 6,
      atticAllowed: true,
      dc09Applies: false,
      streetWidthM: 20,
    },
    neighbors: [
      { id: 'n-l', label: 'Finca Regia Oeste (PB+5+Át)', x: -21, z: -4, w: 20, d: 20, heightM: 21.8, floors: 6 },
      { id: 'n-r', label: 'Finca Modernista Este (PB+5)', x: 21, z: -4, w: 20, d: 20, heightM: 20.75, floors: 6 },
      { id: 'n-f', label: 'Frente Eixample (PB+5)', x: 0, z: 42, w: 48, d: 20, heightM: 20.8, floors: 6 },
    ],
  },
  {
    id: 'sevilla-triana',
    city: 'Sevilla',
    district: 'Triana · Casco Histórico',
    address: 'C/ Betis · Parcela Histórica con Patio',
    lat: 37.3834,
    lng: -6.0046,
    catastroRef: '4519803TG3441N0001SY',
    parcelW: 14,
    parcelD: 22,
    azimuthDeg: 110,
    soilId: 'arcillas_cuaternario',
    waterTableM: 4.2,
    ordinance: {
      code: 'PGOU Sevilla · Conjunto Histórico',
      name: 'Casco Histórico Protegido (PB+2 + Patio)',
      zoneType: 'historico',
      setbackFrontM: 0,
      setbackSideM: 0,
      setbackBackM: 3,
      maxBuildableDepthM: 19,
      maxOccupancyPct: 80,
      buildabilityIndex: 2.3,
      maxCorniceHeightM: 11.2,
      maxFloors: 3,
      atticAllowed: false,
      dc09Applies: false,
      streetWidthM: 9,
    },
    neighbors: [
      { id: 'n-l', label: 'Casa Patio Oeste (PB+2)', x: -13, z: -1, w: 12, d: 20, heightM: 10.6, floors: 3 },
      { id: 'n-r', label: 'Edificio Histórico Este (PB+2)', x: 13.5, z: -1, w: 13, d: 20, heightM: 11.0, floors: 3 },
      { id: 'n-b', label: 'Medianera Trasera (PB+1)', x: 0, z: -26, w: 30, d: 14, heightM: 7.8, floors: 2 },
    ],
  },
];

/* ============================================================================
 * REAL GEODESIC CONVERSION: WGS84 (EPSG:4326) → ETRS89 / UTM (EPSG:25830/29/31)
 * ============================================================================ */

export interface UtmCoords {
  epsg: string;
  zone: number;
  x: number; // Easting (m)
  y: number; // Northing (m)
}

export function wgs84ToEtrs89Utm(latDeg: number, lngDeg: number): UtmCoords {
  const zone = Math.floor((lngDeg + 180) / 6) + 1;
  const epsg = `EPSG:258${zone}`; // 25829 (Galicia), 25830 (Península/Valencia/Madrid), 25831 (Cataluña/Baleares)
  const a = 6378137.0;
  const f = 1 / 298.257222101; // GRS80 (ETRS89)
  const e2 = 2 * f - f * f;
  const ep2 = e2 / (1 - e2);
  const k0 = 0.9996;

  const lat = (latDeg * Math.PI) / 180;
  const lon = (lngDeg * Math.PI) / 180;
  const lon0 = (((zone - 1) * 6 - 180 + 3) * Math.PI) / 180;

  const N = a / Math.sqrt(1 - e2 * Math.sin(lat) * Math.sin(lat));
  const T = Math.tan(lat) * Math.tan(lat);
  const C = ep2 * Math.cos(lat) * Math.cos(lat);
  const A = Math.cos(lat) * (lon - lon0);

  const M =
    a *
    ((1 - e2 / 4 - (3 * e2 * e2) / 64 - (5 * e2 * e2 * e2) / 256) * lat -
      ((3 * e2) / 8 + (3 * e2 * e2) / 32 + (45 * e2 * e2 * e2) / 1024) * Math.sin(2 * lat) +
      ((15 * e2 * e2) / 256 + (45 * e2 * e2 * e2) / 1024) * Math.sin(4 * lat) -
      ((35 * e2 * e2 * e2) / 3072) * Math.sin(6 * lat));

  const x =
    k0 *
      N *
      (A +
        ((1 - T + C) * Math.pow(A, 3)) / 6 +
        ((5 - 18 * T + T * T + 72 * C - 58 * ep2) * Math.pow(A, 5)) / 120) +
    500000;

  const y =
    k0 *
    (M +
      N *
        Math.tan(lat) *
        ((A * A) / 2 +
          ((5 - T + 9 * C + 4 * C * C) * Math.pow(A, 4)) / 24 +
          ((61 - 58 * T + T * T + 600 * C - 330 * ep2) * Math.pow(A, 6)) / 720));

  return { epsg, zone, x: +x.toFixed(2), y: +y.toFixed(2) };
}

/* ============================================================================
 * LIVE OVERPASS / OPENSTREETMAP NEIGHBORING BUILDINGS FETCHER FOR SPAIN
 * ============================================================================ */

export async function fetchRealSpanishNeighbors(lat: number, lng: number, radiusM = 75): Promise<NeighborBlock[]> {
  const query = `[out:json][timeout:5];way["building"](around:${radiusM},${lat.toFixed(6)},${lng.toFixed(6)});out body;>;out skel qt;`;
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter',
  ];

  let data: { elements?: Array<{ type: string; id: number; lat?: number; lon?: number; nodes?: number[]; tags?: Record<string, string> }> } | null = null;
  for (const url of endpoints) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    try {
      const resp = await fetch(url, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: controller.signal,
      });
      if (resp.ok) {
        data = await resp.json();
        window.clearTimeout(timer);
        break;
      }
    } catch {
      // try next mirror
    } finally {
      window.clearTimeout(timer);
    }
  }
  if (!data?.elements?.length) return [];

  try {
    const nodes = new Map<number, [number, number]>();
    for (const el of data.elements ?? []) {
      if (el.type === 'node' && el.lat !== undefined && el.lon !== undefined) nodes.set(el.id, [el.lat, el.lon]);
    }
    const cosLat = Math.cos((lat * Math.PI) / 180);
    const mPerDegLat = 111320;
    const mPerDegLng = 111320 * cosLat;

    const blocks: NeighborBlock[] = [];
    for (const el of data.elements ?? []) {
      if (el.type !== 'way' || !Array.isArray(el.nodes) || el.nodes.length < 4) continue;
      const pts: [number, number][] = [];
      let cx = 0;
      let cz = 0;
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const nid of el.nodes) {
        const ll = nodes.get(nid);
        if (!ll) continue;
        const x = (ll[1] - lng) * mPerDegLng;
        const z = -(ll[0] - lat) * mPerDegLat;
        pts.push([x, z]);
        cx += x; cz += z;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      }
      if (pts.length < 3) continue;
      cx /= pts.length;
      cz /= pts.length;
      // Exclude the exact parcel center (< 7m) so we leave the user's plot clear for design!
      if (Math.hypot(cx, cz) < 8.5) continue;
      const levels = Number(el.tags?.['building:levels']) || 4;
      const rawH = Number(String(el.tags?.height ?? '').replace(/[^\d.]/g, ''));
      const heightM = rawH > 2.5 ? rawH : levels * 3.15 + 1.2;
      blocks.push({
        id: `osm-${el.id}`,
        label: el.tags?.name || `Colindante Catastro/OSM (PB+${Math.max(0, levels - 1)})`,
        x: +cx.toFixed(1),
        z: +cz.toFixed(1),
        w: +Math.max(4, maxX - minX).toFixed(1),
        d: +Math.max(4, maxZ - minZ).toFixed(1),
        heightM: +heightM.toFixed(1),
        floors: levels,
        polygon: pts,
      });
      if (blocks.length >= 28) break;
    }
    return blocks;
  } catch {
    return [];
  }
}

/* ============================================================================
 * PARAMETRIC BUILDING DESIGN & AUTOMATED NORMATIVE AUDITOR (DC/09 + CTE + PGOU)
 * ============================================================================ */

export interface AlarifeDesignParams {
  parcelW: number;
  parcelD: number;
  buildingW: number;
  buildingD: number;
  offsetFrontM: number;       // Retranqueo elegido respecto a calle
  offsetLeftM: number;        // Retranqueo elegido lindero izquierdo
  floors: number;             // Plantas sobre rasante (PB + N)
  groundFloorH: number;       // Altura planta baja (m)
  typicalFloorH: number;      // Altura libre planta tipo (m, DC/09 exige >=2.50m; +0.35 forjado)
  hasAttic: boolean;          // Ático retranqueado 3m
  courtyardDiamM: number;     // Diámetro patio interior (0 = sin patio; DC/09 Tipo 1 >= 0.40H & 6m)
  courtyardType: 1 | 2 | 3;
  balconyProjectionM: number; // Vuelo balcones en fachada (m)
  balconyEnclosed: boolean;   // Cerrado computa 100%, abierto 50% (DC/09 Anexo II)
  dwellingsCount: number;     // Número de viviendas proyectadas
  basements: number;          // Plantas sótano (0..3)
  gridSpanM: number;          // Luz retícula pilares hormigón (4.5..7.5 m)
  soilId: SoilProfileId;
  waterTableM: number;
  retaining: RetainingSystem;
  sunHour: number;            // 8..20 h para asoleamiento 3D
}

export interface NormativeCheckItem {
  id: string;
  code: string;
  label: string;
  actual: string;
  limit: string;
  status: 'pass' | 'warn' | 'fail';
}

export interface AlarifeAuditResult {
  parcelAreaM2: number;
  footprintM2: number;
  occupancyPct: number;
  courtyardAreaM2: number;
  netFloorAreaM2: number;
  balconyComputedM2: number;
  totalBuildableM2: number;
  maxAllowedBuildableM2: number;
  corniceHeightM: number;
  totalRidgeHeightM: number;
  buildableEnvW: number;
  buildableEnvD: number;
  avgDwellingUsefulM2: number;
  elevatorRequired: boolean;
  secondElevatorRequired: boolean;
  // Geotechnical & Excavation
  excavationDepthM: number;
  excavationBankM3: number;
  excavationBulkedM3: number;
  dumpTrucks12M3: number;
  hitsWaterTable: boolean;
  foundationAdvice: string;
  // Budget PEM (€)
  pemEarthworkEur: number;
  pemStructureEur: number;
  pemEnvelopeFinishesEur: number;
  pemTotalEur: number;
  pemPerM2: number;
  // Checks
  checks: NormativeCheckItem[];
  passCount: number;
  failCount: number;
  allCompliant: boolean;
}

export function evaluateAlarifeProject(
  design: AlarifeDesignParams,
  ord: UrbanOrdinanceSpec,
): AlarifeAuditResult {
  const parcelAreaM2 = +(design.parcelW * design.parcelD).toFixed(1);
  const buildableEnvW = Math.max(4, +(design.parcelW - ord.setbackSideM * 2).toFixed(2));
  const buildableEnvD = Math.max(
    4,
    +Math.min(design.parcelD - ord.setbackFrontM - ord.setbackBackM, ord.maxBuildableDepthM).toFixed(2),
  );

  const rightOffsetM = +(design.parcelW - design.offsetLeftM - design.buildingW).toFixed(2);
  const backOffsetM = +(design.parcelD - design.offsetFrontM - design.buildingD).toFixed(2);

  const courtyardAreaM2 = design.courtyardDiamM > 0
    ? +(design.courtyardDiamM * design.courtyardDiamM).toFixed(1)
    : 0;
  const rawFootprint = design.buildingW * design.buildingD;
  const footprintM2 = +Math.max(12, rawFootprint - courtyardAreaM2).toFixed(1);
  const occupancyPct = +((footprintM2 / parcelAreaM2) * 100).toFixed(1);

  const slabThickness = 0.35; // canto forjado + pavimento + falso techo
  const floorToFloorTyp = design.typicalFloorH + slabThickness;
  const corniceHeightM = +(design.groundFloorH + Math.max(0, design.floors - 1) * floorToFloorTyp).toFixed(2);
  const totalRidgeHeightM = +(corniceHeightM + (design.hasAttic ? floorToFloorTyp : 0)).toFixed(2);

  // Balcony computation per DC/09 Anexo II: 100% if enclosed, 50% if open
  const upperFloors = Math.max(0, design.floors - 1);
  const balconyGross = design.buildingW * design.balconyProjectionM * upperFloors;
  const balconyComputedM2 = +(balconyGross * (design.balconyEnclosed ? 1.0 : 0.5)).toFixed(1);

  const atticArea = design.hasAttic
    ? Math.max(0, (design.buildingW - 1.5) * Math.max(4, design.buildingD - 3.5) - courtyardAreaM2 * 0.6)
    : 0;
  const totalBuildableM2 = +(footprintM2 * design.floors + atticArea + balconyComputedM2).toFixed(1);
  const maxAllowedBuildableM2 = +(parcelAreaM2 * ord.buildabilityIndex).toFixed(1);

  // Estimated residential useful area (~76% of upper floors + attic)
  const residentialBuilt = footprintM2 * upperFloors + atticArea;
  const netFloorAreaM2 = +(residentialBuilt * 0.76).toFixed(1);
  const avgDwellingUsefulM2 = design.dwellingsCount > 0
    ? +(netFloorAreaM2 / design.dwellingsCount).toFixed(1)
    : 0;

  // DC/09 Art. 6.2 Elevators
  const elevatorRequired = design.floors > 3 || design.dwellingsCount > 6;
  const secondElevatorRequired = corniceHeightM > 23.5 || design.dwellingsCount > 24;

  // DC/09 Art. 7 Patio check (height H from first residential floor to cornice)
  const patioH = Math.max(3, corniceHeightM - design.groundFloorH);
  const patioFactor = design.courtyardType === 1 ? 0.40 : design.courtyardType === 2 ? 0.25 : 0.20;
  const patioMinAbs = design.courtyardType === 1 ? 6.0 : 3.0;
  const patioReqDiam = +Math.max(patioMinAbs, patioH * patioFactor).toFixed(2);

  // Geotechnical & Excavation (CTE DB-SE-C)
  const soil = SPANISH_SOIL_PROFILES[design.soilId];
  const excavationDepthM = design.basements > 0
    ? +(design.basements * 3.15 + 0.85).toFixed(2)
    : 1.4; // cimentación superficial
  const excArea = design.basements > 0 ? Math.min(parcelAreaM2 * 0.92, rawFootprint * 1.08) : footprintM2 * 0.45;
  const excavationBankM3 = Math.round(excArea * excavationDepthM);
  const excavationBulkedM3 = Math.round(excavationBankM3 * soil.bulkingFactor);
  const dumpTrucks12M3 = Math.ceil(excavationBulkedM3 / 12);
  const hitsWaterTable = excavationDepthM >= design.waterTableM;

  let foundationAdvice = soil.recommendedFoundation;
  if (hitsWaterTable) {
    foundationAdvice = `ALERTA FREÁTICO (-${design.waterTableM} m): Pantalla continua estanca de hormigón armado + losa supresión / pilotes + agotamiento controlado.`;
  }

  // Orientative Spanish PEM Budget (€)
  const retainingCost = design.basements > 0
    ? (2 * (design.buildingW + design.buildingD) * (excavationDepthM + 3.5)) *
      (design.retaining === 'pantalla' ? 245 : design.retaining === 'bataches' ? 165 : 45)
    : 0;
  const pemEarthworkEur = Math.round(excavationBankM3 * soil.excavationCostEurM3 + retainingCost);
  const totalBuiltWithBasement = totalBuildableM2 + design.basements * excArea;
  const pemStructureEur = Math.round(totalBuiltWithBasement * 235);
  const pemEnvelopeFinishesEur = Math.round(totalBuildableM2 * 890 + design.basements * excArea * 280);
  const pemTotalEur = pemEarthworkEur + pemStructureEur + pemEnvelopeFinishesEur;
  const pemPerM2 = Math.round(pemTotalEur / Math.max(1, totalBuiltWithBasement));

  // Build Live Normative Compliance Checklist
  const checks: NormativeCheckItem[] = [
    {
      id: 'setback-front',
      code: ord.code.split('·')[0].trim(),
      label: 'Retranqueo a vial / fachada',
      actual: `${design.offsetFrontM.toFixed(1)} m`,
      limit: `≥ ${ord.setbackFrontM.toFixed(1)} m`,
      status: design.offsetFrontM + 0.01 >= ord.setbackFrontM ? 'pass' : 'fail',
    },
    {
      id: 'setback-sides',
      code: ord.code.split('·')[0].trim(),
      label: 'Retranqueos linderos laterales y fondo',
      actual: `Izq ${design.offsetLeftM.toFixed(1)} · Der ${rightOffsetM.toFixed(1)} · Fon ${backOffsetM.toFixed(1)} m`,
      limit: `Lat ≥ ${ord.setbackSideM} m · Fon ≥ ${ord.setbackBackM} m`,
      status:
        design.offsetLeftM + 0.01 >= ord.setbackSideM &&
        rightOffsetM + 0.01 >= ord.setbackSideM &&
        backOffsetM + 0.01 >= ord.setbackBackM
          ? 'pass'
          : 'fail',
    },
    {
      id: 'depth',
      code: 'Ordenanza Zonal',
      label: 'Fondo edificable máximo',
      actual: `${design.buildingD.toFixed(1)} m`,
      limit: `≤ ${ord.maxBuildableDepthM.toFixed(1)} m`,
      status: design.buildingD <= ord.maxBuildableDepthM + 0.01 ? 'pass' : 'fail',
    },
    {
      id: 'occupancy',
      code: 'Ordenanza Zonal',
      label: 'Ocupación máxima en parcela',
      actual: `${occupancyPct}% (${footprintM2} m²)`,
      limit: `≤ ${ord.maxOccupancyPct}%`,
      status: occupancyPct <= ord.maxOccupancyPct + 0.1 ? 'pass' : 'fail',
    },
    {
      id: 'buildability',
      code: 'Ordenanza + DC/09 An.II',
      label: 'Edificabilidad máxima (m²t)',
      actual: `${totalBuildableM2} m²t`,
      limit: `≤ ${maxAllowedBuildableM2} m²t (${ord.buildabilityIndex} m²t/m²s)`,
      status: totalBuildableM2 <= maxAllowedBuildableM2 + 0.5 ? 'pass' : 'fail',
    },
    {
      id: 'cornice',
      code: 'Ordenanza Zonal',
      label: 'Altura máxima de cornisa y plantas',
      actual: `${corniceHeightM} m (${design.floors} pl.${design.hasAttic ? '+Át' : ''})`,
      limit: `≤ ${ord.maxCorniceHeightM} m (máx. ${ord.maxFloors} pl.)`,
      status:
        corniceHeightM <= ord.maxCorniceHeightM + 0.05 &&
        design.floors <= ord.maxFloors &&
        (!design.hasAttic || ord.atticAllowed)
          ? 'pass'
          : 'fail',
    },
    {
      id: 'dc09-height',
      code: 'DC/09 Art. 3.1',
      label: 'Altura libre mínima en vivienda',
      actual: `${design.typicalFloorH.toFixed(2)} m`,
      limit: '≥ 2,50 m (2,20 m húmedos)',
      status: design.typicalFloorH >= 2.5 ? 'pass' : 'fail',
    },
    {
      id: 'dc09-patio',
      code: 'DC/09 Art. 7 (Tabla 7)',
      label: `Patio interior Tipo ${design.courtyardType} (H=${patioH.toFixed(1)} m)`,
      actual: design.courtyardDiamM > 0 ? `Ø ${design.courtyardDiamM.toFixed(1)} m` : 'Sin patio (iluminación directa)',
      limit: design.courtyardDiamM > 0 ? `Ø ≥ ${patioReqDiam} m (${patioFactor}·H)` : 'Opcional si doble fachada',
      status: design.courtyardDiamM === 0 || design.courtyardDiamM + 0.01 >= patioReqDiam ? 'pass' : 'fail',
    },
    {
      id: 'dc09-dwelling',
      code: 'DC/09 Art. 1',
      label: 'Superficie útil mínima por vivienda',
      actual: `${avgDwellingUsefulM2} m²/viv. (${design.dwellingsCount} viv.)`,
      limit: '≥ 30,0 m² útiles',
      status: design.dwellingsCount === 0 || avgDwellingUsefulM2 >= 30 ? 'pass' : 'fail',
    },
    {
      id: 'dc09-elevator',
      code: 'DC/09 Art. 6.2 · DB-SUA',
      label: 'Dotación de ascensores y accesibilidad',
      actual: secondElevatorRequired ? '2 ascensores obligatorios' : elevatorRequired ? '1 ascensor accesible Ø1,50 m' : 'Previsión futura de hueco',
      limit: '>2 pl./6 viv. (1º) · >23,5m/24 viv. (2º)',
      status: 'pass',
    },
    {
      id: 'cte-si-sec',
      code: 'CTE DB-SI · DB-SE-C',
      label: 'Evacuación incendios y nivel freático',
      actual: `${corniceHeightM > 14 ? 'Escalera protegida' : 'Escalera no protegida'} · Exc. -${excavationDepthM} m`,
      limit: hitsWaterTable ? `Freático a -${design.waterTableM} m (Pantalla!)` : `Freático a -${design.waterTableM} m OK`,
      status: hitsWaterTable && design.retaining !== 'pantalla' ? 'warn' : 'pass',
    },
  ];

  const passCount = checks.filter((c) => c.status === 'pass').length;
  const failCount = checks.filter((c) => c.status === 'fail').length;

  return {
    parcelAreaM2,
    footprintM2,
    occupancyPct,
    courtyardAreaM2,
    netFloorAreaM2,
    balconyComputedM2,
    totalBuildableM2,
    maxAllowedBuildableM2,
    corniceHeightM,
    totalRidgeHeightM,
    buildableEnvW,
    buildableEnvD,
    avgDwellingUsefulM2,
    elevatorRequired,
    secondElevatorRequired,
    excavationDepthM,
    excavationBankM3,
    excavationBulkedM3,
    dumpTrucks12M3,
    hitsWaterTable,
    foundationAdvice,
    pemEarthworkEur,
    pemStructureEur,
    pemEnvelopeFinishesEur,
    pemTotalEur,
    pemPerM2,
    checks,
    passCount,
    failCount,
    allCompliant: failCount === 0,
  };
}

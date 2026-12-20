/* ============================================================================
 * HARQ · ALARIFE · 2×2 KM SPAIN / VALENCIA URBAN CONTEXT & CARTOGRAPHY ENGINE
 * Combines official Spanish public WMS cartography (IGN Base, PNOA, Catastro,
 * MDT relief/contours) with live 2×2 km vector urban context via Overpass OSM:
 *  - Hierarchical road network (motorways, avenues, streets, pedestrian)
 *  - Green zones / parks (e.g. Jardín del Turia in Valencia)
 *  - Waterways & basins
 *  - Up to 2,200 real surrounding extruded buildings with heights/levels
 * ============================================================================ */

import { lngLatToMercator } from './alarifeIfcExport';

export type AlarifeBaseLayer = 'none' | 'ign_base' | 'catastro' | 'pnoa' | 'mdt';

export interface UrbanRoad {
  kind: 'motorway' | 'primary' | 'secondary' | 'tertiary' | 'residential' | 'pedestrian';
  name?: string;
  widthM: number;
  points: [number, number][]; // local CAD meters [x, y_down]
}

export interface UrbanArea {
  kind: 'green' | 'water';
  name?: string;
  polygon: [number, number][];
}

export interface UrbanBuilding2Km {
  polygon: [number, number][];
  heightM: number;
  floors: number;
  kind?: string;
}

export interface UrbanContext2Km {
  key: string;
  radiusM: number;
  roads: UrbanRoad[];
  areas: UrbanArea[];
  buildings: UrbanBuilding2Km[];
  sourceLabel: string;
}

export const SPAIN_WMS_LAYERS: { id: AlarifeBaseLayer; label: string; short: string; agency: string }[] = [
  { id: 'none', label: 'Papel limpio', short: 'Ninguno', agency: 'CAD' },
  { id: 'ign_base', label: 'IGN Base (Calles y Carreteras)', short: 'IGN Base', agency: 'IGN España' },
  { id: 'catastro', label: 'Parcelario Catastro', short: 'Catastro', agency: 'Hacienda' },
  { id: 'pnoa', label: 'Ortofoto Aérea PNOA', short: 'PNOA', agency: 'IGN España' },
  { id: 'mdt', label: 'Relieve / MDT Curvas', short: 'MDT', agency: 'IDEE' },
];

export function getSpainWmsOverlay(
  lat: number,
  lng: number,
  halfSpanM: number,
  layer: AlarifeBaseLayer,
  px = 1280,
): { url: string; worldW: number; worldD: number } | null {
  if (layer === 'none') return null;
  const [mx, my] = lngLatToMercator(lng, lat);
  const cosLat = Math.cos((lat * Math.PI) / 180) || 1;
  const halfMerc = halfSpanM / cosLat;
  const bbox = `${(mx - halfMerc).toFixed(2)},${(my - halfMerc).toFixed(2)},${(mx + halfMerc).toFixed(2)},${(my + halfMerc).toFixed(2)}`;
  const size = Math.min(1400, Math.max(512, px));

  let url = '';
  if (layer === 'catastro') {
    url = `https://ovc.catastro.meh.es/Cartografia/WMS/ServidorWMS.aspx?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=Catastro&SRS=EPSG:3857&STYLES=&WIDTH=${size}&HEIGHT=${size}&BBOX=${bbox}`;
  } else if (layer === 'pnoa') {
    url = `https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&FORMAT=image/jpeg&LAYERS=OI.OrthoimageCoverage&SRS=EPSG:3857&STYLES=&WIDTH=${size}&HEIGHT=${size}&BBOX=${bbox}`;
  } else if (layer === 'ign_base') {
    url = `https://www.ign.es/wms-inspire/ign-base?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&FORMAT=image/png&LAYERS=IGNBaseTodo&SRS=EPSG:3857&STYLES=&WIDTH=${size}&HEIGHT=${size}&BBOX=${bbox}`;
  } else {
    url = `https://servicios.idee.es/wms-inspire/mdt?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&FORMAT=image/png&LAYERS=EL.ElevationGridCoverage&SRS=EPSG:3857&STYLES=&WIDTH=${size}&HEIGHT=${size}&BBOX=${bbox}`;
  }
  return { url, worldW: halfSpanM * 2, worldD: halfSpanM * 2 };
}

const contextCache = new Map<string, UrbanContext2Km>();

function classifyRoad(hw: string): { kind: UrbanRoad['kind']; widthM: number } {
  if (hw === 'motorway' || hw === 'motorway_link' || hw === 'trunk' || hw === 'trunk_link') {
    return { kind: 'motorway', widthM: 18 };
  }
  if (hw === 'primary' || hw === 'primary_link') return { kind: 'primary', widthM: 14 };
  if (hw === 'secondary' || hw === 'secondary_link') return { kind: 'secondary', widthM: 11 };
  if (hw === 'tertiary' || hw === 'tertiary_link') return { kind: 'tertiary', widthM: 8.5 };
  if (hw === 'pedestrian' || hw === 'footway' || hw === 'cycleway' || hw === 'path') {
    return { kind: 'pedestrian', widthM: 3.5 };
  }
  return { kind: 'residential', widthM: 6.8 };
}

interface OsmNode {
  type: 'node';
  id: number;
  lat: number;
  lon: number;
}
interface OsmWay {
  type: 'way';
  id: number;
  nodes?: number[];
  tags?: Record<string, string>;
}
interface OsmMapResponse {
  elements?: (OsmNode | OsmWay | { type: string; id: number })[];
}

async function fetchOsmTile(
  west: number,
  south: number,
  east: number,
  north: number,
  depth = 0,
): Promise<{ nodes: Map<number, [number, number]>; ways: OsmWay[] }> {
  const url = `https://api.openstreetmap.org/api/0.6/map.json?bbox=${west.toFixed(5)},${south.toFixed(5)},${east.toFixed(5)},${north.toFixed(5)}`;
  const nodes = new Map<number, [number, number]>();
  const ways: OsmWay[] = [];
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 16000);
  try {
    const resp = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    clearTimeout(timer);
    if (resp.status === 400 && depth < 1) {
      // Dense urban tile exceeded 50k OSM nodes: subdivide into 4 quadrants automatically
      const midLat = (south + north) / 2;
      const midLng = (west + east) / 2;
      const subs = await Promise.all([
        fetchOsmTile(west, south, midLng, midLat, depth + 1),
        fetchOsmTile(midLng, south, east, midLat, depth + 1),
        fetchOsmTile(west, midLat, midLng, north, depth + 1),
        fetchOsmTile(midLng, midLat, east, north, depth + 1),
      ]);
      for (const s of subs) {
        s.nodes.forEach((v, k) => nodes.set(k, v));
        ways.push(...s.ways);
      }
      return { nodes, ways };
    }
    if (!resp.ok) return { nodes, ways };
    const data = (await resp.json()) as OsmMapResponse;
    for (const el of data.elements ?? []) {
      if (el.type === 'node' && 'lat' in el) {
        nodes.set(el.id, [el.lat, el.lon]);
      } else if (el.type === 'way') {
        ways.push(el as OsmWay);
      }
    }
  } catch {
    clearTimeout(timer);
  }
  return { nodes, ways };
}

/**
 * Fetches REAL ~2×2 km (900 m radius = 1.8 km × 1.8 km square) urban context
 * around `(lat, lng)` directly via CORS-open OpenStreetMap API 0.6 in 4 parallel
 * tiles (auto-subdividing dense blocks if needed).
 * Returns hierarchical roads, parks, waterways, and extruded buildings!
 */
export async function fetchUrbanContext2Km(
  lat: number,
  lng: number,
  radiusM = 900,
): Promise<UrbanContext2Km> {
  const key = `${lat.toFixed(4)}|${lng.toFixed(4)}|${radiusM}`;
  const cached = contextCache.get(key);
  if (cached) return cached;

  const dLat = radiusM / 111132.92;
  const dLng = radiusM / (111412.84 * Math.cos((lat * Math.PI) / 180));
  const south = lat - dLat;
  const north = lat + dLat;
  const west = lng - dLng;
  const east = lng + dLng;

  const tiles = await Promise.all([
    fetchOsmTile(west, south, lng, lat),
    fetchOsmTile(lng, south, east, lat),
    fetchOsmTile(west, lat, lng, north),
    fetchOsmTile(lng, lat, east, north),
  ]);

  const allNodes = new Map<number, [number, number]>();
  const seenWays = new Set<number>();
  const uniqueWays: OsmWay[] = [];
  for (const t of tiles) {
    t.nodes.forEach((v, k) => allNodes.set(k, v));
    for (const w of t.ways) {
      if (!seenWays.has(w.id)) {
        seenWays.add(w.id);
        uniqueWays.push(w);
      }
    }
  }

  const mPerDegLat = 111132.92;
  const mPerDegLng = 111412.84 * Math.cos((lat * Math.PI) / 180);
  const toCad = (ptLat: number, ptLon: number): [number, number] => [
    +((ptLon - lng) * mPerDegLng).toFixed(1),
    +(-(ptLat - lat) * mPerDegLat).toFixed(1),
  ];

  const roads: UrbanRoad[] = [];
  const areas: UrbanArea[] = [];
  const buildings: UrbanBuilding2Km[] = [];

  for (const w of uniqueWays) {
    if (!w.nodes || w.nodes.length < 2) continue;
    const tags = w.tags ?? {};
    const isRoad = typeof tags.highway === 'string';
    const isBuilding = typeof tags.building === 'string';
    const isGreen = tags.leisure === 'park' || tags.leisure === 'garden' || tags.landuse === 'grass' || tags.landuse === 'forest' || tags.landuse === 'recreation_ground';
    const isWater = tags.natural === 'water' || tags.waterway === 'river' || tags.waterway === 'canal';
    if (!isRoad && !isBuilding && !isGreen && !isWater) continue;

    const pts: [number, number][] = [];
    for (const nid of w.nodes) {
      const nd = allNodes.get(nid);
      if (nd) pts.push(toCad(nd[0], nd[1]));
    }
    if (pts.length < 2) continue;

    if (isRoad) {
      const allowed = /^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|pedestrian|living_street|service)/;
      if (!allowed.test(tags.highway)) continue;
      if (tags.highway === 'service' && roads.length > 2600) continue;
      const spec = classifyRoad(tags.highway);
      roads.push({ kind: spec.kind, name: tags.name, widthM: spec.widthM, points: pts });
    } else if (isBuilding && pts.length >= 3) {
      if (buildings.length >= 2800) continue;
      const first = pts[0];
      const last = pts[pts.length - 1];
      if (pts.length > 3 && Math.hypot(first[0] - last[0], first[1] - last[1]) < 0.25) pts.pop();
      if (pts.length < 3) continue;
      const parsedH = Number(String(tags.height ?? '').replace(/[^\d.]/g, ''));
      const levelsRaw = Number(String(tags['building:levels'] ?? '').replace(/[^\d.]/g, ''));
      const levels = Math.max(1, Number.isFinite(levelsRaw) && levelsRaw > 0 ? Math.round(levelsRaw) : (parsedH > 2 ? Math.round(parsedH / 3.15) : 4));
      const heightM = parsedH > 2 ? parsedH : +(levels * 3.15 + 0.6).toFixed(1);
      buildings.push({ polygon: pts, heightM, floors: levels, kind: tags.building });
    } else if (isGreen && pts.length >= 3) {
      areas.push({ kind: 'green', name: tags.name, polygon: pts });
    } else if (isWater && pts.length >= 3) {
      areas.push({ kind: 'water', name: tags.name, polygon: pts });
    }
  }

  const out: UrbanContext2Km = {
    key,
    radiusM,
    roads,
    areas,
    buildings,
    sourceLabel: 'OpenStreetMap Live (API 0.6) · 2×2 km',
  };
  if (roads.length || buildings.length) contextCache.set(key, out);
  return out;
}

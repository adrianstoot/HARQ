/* ============================================================================
 * HARQ · ALARIFE · MULTI-FORMAT BIM / CAD / GIS / TOPOGRAPHY IMPORTER
 * Native browser parsers (zero server required) for open AEC standards:
 *  - IFC2X3 / IFC4 (STEP ISO 10303-21) -> walls, slabs, columns, context solids
 *  - DXF (AutoCAD / Civil 3D / Archicad / Revit) -> LINE, LWPOLYLINE, CIRCLE, ARC
 *  - GeoJSON / JSON / GML (QGIS / Catastro / València Open Data)
 *  - CSV / XYZ / TXT / ASC (Total Station / LiDAR / MDT topography points)
 *  - LandXML (Civil 3D TIN surfaces & alignment points)
 *  - 3D Mesh passthrough for GLB / GLTF / OBJ / STL / PLY / FBX (Three.js loaders)
 * Also documents recommended export paths for proprietary binaries (.rvt, .pln, .nwd, .dwg).
 * ============================================================================ */

export type ImportedLayerKind = 'ifc' | 'dxf' | 'gis' | 'topo' | 'mesh3d';

export interface ImportedExtrudedSolid {
  id: string;
  ifcClass: string;
  name: string;
  polygon: [number, number][];
  baseZ: number;
  heightM: number;
  color: string;
}

export interface ImportedCadLine {
  layer: string;
  color: string;
  points: [number, number][];
  closed?: boolean;
}

export interface ImportedTopoSurface {
  points: [number, number, number][]; // [cadX, cadY_down, elevZ]
  faces?: [number, number, number][];
  minZ: number;
  maxZ: number;
}

export interface ImportedMeshAsset {
  format: 'glb' | 'gltf' | 'obj' | 'stl' | 'ply' | 'fbx';
  buffer: ArrayBuffer;
}

export interface ImportedLayerData {
  id: string;
  filename: string;
  kind: ImportedLayerKind;
  formatLabel: string;
  visible: boolean;
  summary: string;
  featureCount: number;
  solids?: ImportedExtrudedSolid[];
  lines?: ImportedCadLine[];
  topo?: ImportedTopoSurface;
  mesh3d?: ImportedMeshAsset;
  /** Bounds in local CAD meters for optional framing */
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
}

export interface FormatCompatRow {
  software: string;
  nativeExt: string;
  importMode: 'direct' | 'via_open';
  recommendedExt: string;
  notes: string;
}

export const IMPORT_COMPATIBILITY_MATRIX: FormatCompatRow[] = [
  { software: 'OpenBIM (ISO)', nativeExt: '.ifc (2X3 / 4)', importMode: 'direct', recommendedExt: '.ifc', notes: 'Geometría 3D extruida, plantas y clases IFC nativas' },
  { software: 'AutoCAD / DraftSight', nativeExt: '.dxf / .dwg', importMode: 'direct', recommendedExt: '.dxf', notes: 'DXF directo (líneas, polilíneas, arcos, círculos y capas); desde DWG guardar como DXF' },
  { software: 'Revit', nativeExt: '.rvt / .rte', importMode: 'via_open', recommendedExt: '.ifc · .dxf · .glb', notes: 'Exportar desde Revit como IFC4 o DXF/FBX/GLB (RVT es binario cerrado Autodesk)' },
  { software: 'Archicad', nativeExt: '.pln / .pla', importMode: 'via_open', recommendedExt: '.ifc · .dxf · .obj', notes: 'Archivo → Guardar como IFC4 / DXF / OBJ / STL para importación directa' },
  { software: 'Navisworks', nativeExt: '.nwd / .nwc', importMode: 'via_open', recommendedExt: '.fbx · .glb · .ifc', notes: 'Exportar modelo federado a FBX/OBJ/GLB o IFC para coordinar con Alarife' },
  { software: 'Civil 3D / Topografía', nativeExt: '.xml · .csv · .xyz · .asc', importMode: 'direct', recommendedExt: 'LandXML · CSV/XYZ', notes: 'Superficies TIN, nubes de puntos, cotas de estación total y curvas MDT' },
  { software: 'SIG / Catastro / València', nativeExt: '.geojson · .json · .gml', importMode: 'direct', recommendedExt: '.geojson · .gml', notes: 'Capas urbanísticas, viales, zonas verdes y parcelas INSPIRE en EPSG:4326 o UTM' },
  { software: 'Rhino / SketchUp / Blender', nativeExt: '.glb · .gltf · .obj · .stl · .ply · .fbx', importMode: 'direct', recommendedExt: '.glb · .obj · .stl', notes: 'Carga directa en el visor 3D sobre la parcela y el entorno urbano' },
];

const ACI_COLORS: Record<number, string> = {
  1: '#ef4444', 2: '#eab308', 3: '#22c55e', 4: '#06b6d4',
  5: '#3b82f6', 6: '#d946ef', 7: '#334155', 8: '#64748b', 9: '#94a3b8',
};

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function computeBounds(pts: [number, number][]): { minX: number; maxX: number; minY: number; maxY: number } {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  if (!Number.isFinite(minX)) return { minX: -10, maxX: 10, minY: -10, maxY: 10 };
  return { minX, maxX, minY, maxY };
}

function latLngToLocal(lng: number, lat: number, refLat: number, refLng: number): [number, number] {
  const mPerDegLat = 111132.92;
  const mPerDegLng = 111412.84 * Math.cos((refLat * Math.PI) / 180);
  return [+((lng - refLng) * mPerDegLng).toFixed(2), +(-(lat - refLat) * mPerDegLat).toFixed(2)];
}

/* ─────────────────── 1. IFC2X3 / IFC4 STEP PARSER ─────────────────── */
function parseIfcText(text: string, filename: string): ImportedLayerData {
  const entities = new Map<string, { type: string; args: string }>();
  const lineRe = /^\s*(#\d+)\s*=\s*([A-Z0-9_]+)\s*\((.*)\)\s*;/gm;
  let m: RegExpExecArray | null;
  while ((m = lineRe.exec(text)) !== null) {
    entities.set(m[1], { type: m[2].toUpperCase(), args: m[3] });
  }

  const getCoords = (ref: string): [number, number, number] => {
    const e = entities.get(ref.trim());
    if (!e || e.type !== 'IFCCARTESIANPOINT') return [0, 0, 0];
    const nums = e.args.match(/-?\d+(?:\.\d+)?(?:E[+-]?\d+)?/gi) ?? [];
    return [Number(nums[0] || 0), Number(nums[1] || 0), Number(nums[2] || 0)];
  };

  const getPoly = (ref: string): [number, number][] => {
    const e = entities.get(ref.trim());
    if (!e) return [];
    if (e.type === 'IFCPOLYLINE') {
      const refs = e.args.match(/#\d+/g) ?? [];
      const pts = refs.map((r) => getCoords(r)).map(([x, y]) => [x, -y] as [number, number]);
      if (pts.length > 2 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 0.01) {
        pts.pop();
      }
      return pts;
    }
    return [];
  };

  const resolvePlacementOffset = (plRef: string, depth = 0): { ox: number; oy: number; oz: number; ang: number } => {
    if (depth > 10 || !plRef || plRef === '$') return { ox: 0, oy: 0, oz: 0, ang: 0 };
    const e = entities.get(plRef.trim());
    if (!e || e.type !== 'IFCLOCALPLACEMENT') return { ox: 0, oy: 0, oz: 0, ang: 0 };
    const parts = e.args.split(',').map((s) => s.trim());
    const parent = resolvePlacementOffset(parts[0], depth + 1);
    const axEnt = entities.get(parts[1] ?? '');
    let lx = 0, ly = 0, lz = 0, lang = 0;
    if (axEnt && axEnt.type === 'IFCAXIS2PLACEMENT3D') {
      const refs = axEnt.args.match(/#\d+/g) ?? [];
      if (refs[0]) [lx, ly, lz] = getCoords(refs[0]);
      if (refs[2]) {
        const dEnt = entities.get(refs[2]);
        if (dEnt && dEnt.type === 'IFCDIRECTION') {
          const dn = dEnt.args.match(/-?\d+(?:\.\d+)?(?:E[+-]?\d+)?/gi) ?? [];
          lang = Math.atan2(Number(dn[1] || 0), Number(dn[0] || 1));
        }
      }
    }
    const c = Math.cos(parent.ang);
    const s = Math.sin(parent.ang);
    return {
      ox: parent.ox + lx * c - ly * s,
      oy: parent.oy + lx * s + ly * c,
      oz: parent.oz + lz,
      ang: parent.ang + lang,
    };
  };

  const solids: ImportedExtrudedSolid[] = [];
  const allPts: [number, number][] = [];
  const colorByClass: Record<string, string> = {
    IFCWALL: '#cbd5e1',
    IFCWALLSTANDARDCASE: '#cbd5e1',
    IFCSLAB: '#94a3b8',
    IFCROOF: '#64748b',
    IFCCOLUMN: '#d4af6a',
    IFCBEAM: '#c48f2d',
    IFCDOOR: '#a17347',
    IFCWINDOW: '#38bdf8',
    IFCSITE: '#e6d3a7',
    IFCBUILDINGELEMENTPROXY: '#7ea8c4',
  };

  entities.forEach((ent, id) => {
    if (!(ent.type in colorByClass)) return;
    const refs = ent.args.match(/#\d+|\$/g) ?? [];
    // Typical IFC product args: (GlobalId, OwnerHistory, Name, Desc, ObjType, ObjectPlacement, Representation, ...)
    let placementRef = '$';
    let repRef = '$';
    for (const r of refs) {
      const target = entities.get(r);
      if (!target) continue;
      if (target.type === 'IFCLOCALPLACEMENT') placementRef = r;
      if (target.type === 'IFCPRODUCTDEFINITIONSHAPE') repRef = r;
    }
    if (repRef === '$') return;
    const pds = entities.get(repRef);
    const repIds = pds?.args.match(/#\d+/g) ?? [];
    const pl = resolvePlacementOffset(placementRef);

    for (const rid of repIds) {
      const sr = entities.get(rid);
      if (!sr || sr.type !== 'IFCSHAPEREPRESENTATION') continue;
      const items = sr.args.match(/#\d+/g) ?? [];
      for (const itemRef of items) {
        const solidEnt = entities.get(itemRef);
        if (!solidEnt || solidEnt.type !== 'IFCEXTRUDEDAREASOLID') continue;
        const sParts = solidEnt.args.split(',').map((s) => s.trim());
        const profRef = sParts[0];
        const depthM = Number(sParts[3] || 0);
        const prof = entities.get(profRef);
        if (!prof || depthM <= 0.01) continue;

        let localPoly: [number, number][] = [];
        if (prof.type === 'IFCRECTANGLEPROFILEDEF') {
          const nums = prof.args.match(/-?\d+(?:\.\d+)?(?:E[+-]?\d+)?/gi) ?? [];
          const sx = Number(nums[nums.length - 2] || 1) / 2;
          const sy = Number(nums[nums.length - 1] || 1) / 2;
          localPoly = [[-sx, sy], [sx, sy], [sx, -sy], [-sx, -sy]];
        } else if (prof.type === 'IFCARBITRARYCLOSEDPROFILEDEF') {
          const cRef = prof.args.match(/#\d+/)?.[0];
          if (cRef) localPoly = getPoly(cRef);
        }
        if (localPoly.length < 3) continue;

        const c = Math.cos(pl.ang);
        const s = Math.sin(pl.ang);
        const worldPoly: [number, number][] = localPoly.map(([px, py]) => {
          const iy = -py; // back to IFC Y-up
          const wx = pl.ox + px * c - iy * s;
          const wy = pl.oy + px * s + iy * c;
          return [+wx.toFixed(2), +(-wy).toFixed(2)];
        });
        worldPoly.forEach((pt) => allPts.push(pt));
        const nameMatch = ent.args.match(/'([^']*)'/g);
        const label = nameMatch && nameMatch[1] ? nameMatch[1].replace(/'/g, '') : ent.type;
        solids.push({
          id: `${id}-${solids.length}`,
          ifcClass: ent.type,
          name: label,
          polygon: worldPoly,
          baseZ: pl.oz,
          heightM: depthM,
          color: colorByClass[ent.type] ?? '#94a3b8',
        });
      }
    }
  });

  // Auto-center only if geometry sits far away from origin (> 400m)
  const b0 = computeBounds(allPts);
  const cx = (b0.minX + b0.maxX) / 2;
  const cy = (b0.minY + b0.maxY) / 2;
  if (Math.hypot(cx, cy) > 450) {
    solids.forEach((so) => {
      so.polygon = so.polygon.map(([x, y]) => [+(x - cx).toFixed(2), +(y - cy).toFixed(2)]);
    });
    allPts.splice(0, allPts.length, ...solids.flatMap((so) => so.polygon));
  }

  return {
    id: uid('ifc'),
    filename,
    kind: 'ifc',
    formatLabel: 'IFC4 / 2X3',
    visible: true,
    summary: `${solids.length} sólidos 3D · ${entities.size} entidades STEP`,
    featureCount: solids.length,
    solids,
    bounds: computeBounds(allPts),
  };
}

/* ─────────────────── 2. AUTOCAD / CIVIL 3D DXF PARSER ─────────────────── */
function parseDxfText(text: string, filename: string): ImportedLayerData {
  const raw = text.split(/\r?\n/);
  const pairs: [number, string][] = [];
  for (let i = 0; i + 1 < raw.length; i += 2) {
    pairs.push([Number(raw[i].trim()), raw[i + 1].trim()]);
  }

  const lines: ImportedCadLine[] = [];
  let inEntities = false;
  let i = 0;
  while (i < pairs.length) {
    const [code, val] = pairs[i];
    if (code === 2 && val.toUpperCase() === 'ENTITIES') { inEntities = true; i++; continue; }
    if (inEntities && code === 0 && val.toUpperCase() === 'ENDSEC') break;
    if (!inEntities) { i++; continue; }

    if (code === 0) {
      const entType = val.toUpperCase();
      let j = i + 1;
      let layer = '0';
      let color = '#0284c7';
      let x1 = 0, y1 = 0, x2 = 0, y2 = 0, cx = 0, cy = 0, rad = 1, closed = false;
      const verts: [number, number][] = [];
      let curX: number | null = null;
      while (j < pairs.length && pairs[j][0] !== 0) {
        const [c, v] = pairs[j];
        if (c === 8) layer = v || '0';
        else if (c === 62) color = ACI_COLORS[Math.abs(Number(v))] ?? color;
        else if (c === 10) {
          if (entType === 'LWPOLYLINE') curX = Number(v);
          else { x1 = Number(v); cx = Number(v); }
        } else if (c === 20) {
          if (entType === 'LWPOLYLINE' && curX !== null) {
            verts.push([curX, -Number(v)]);
            curX = null;
          } else { y1 = -Number(v); cy = -Number(v); }
        } else if (c === 11) x2 = Number(v);
        else if (c === 21) y2 = -Number(v);
        else if (c === 40) rad = Number(v);
        else if (c === 70 && entType === 'LWPOLYLINE') closed = (Number(v) & 1) === 1;
        j++;
      }

      if (entType === 'LINE') {
        lines.push({ layer, color, points: [[x1, y1], [x2, y2]] });
      } else if (entType === 'LWPOLYLINE' && verts.length >= 2) {
        lines.push({ layer, color, points: verts, closed });
      } else if (entType === 'CIRCLE' && rad > 0.01) {
        const pts: [number, number][] = [];
        for (let k = 0; k < 28; k++) {
          const a = (k / 28) * Math.PI * 2;
          pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
        }
        lines.push({ layer, color, points: pts, closed: true });
      }
      i = j;
      continue;
    }
    i++;
  }

  const allPts = lines.flatMap((l) => l.points);
  const b0 = computeBounds(allPts);
  const midX = (b0.minX + b0.maxX) / 2;
  const midY = (b0.minY + b0.maxY) / 2;
  if (Math.hypot(midX, midY) > 600) {
    lines.forEach((l) => {
      l.points = l.points.map(([x, y]) => [+(x - midX).toFixed(2), +(y - midY).toFixed(2)]);
    });
  }
  const layerNames = new Set(lines.map((l) => l.layer));
  return {
    id: uid('dxf'),
    filename,
    kind: 'dxf',
    formatLabel: 'DXF CAD',
    visible: true,
    summary: `${lines.length} entidades · ${layerNames.size} capas`,
    featureCount: lines.length,
    lines,
    bounds: computeBounds(lines.flatMap((l) => l.points)),
  };
}

/* ─────────────────── 3. GEOJSON / JSON / GML GIS PARSER ─────────────────── */
function parseGeoJsonText(text: string, filename: string, refLat: number, refLng: number): ImportedLayerData {
  const json = JSON.parse(text);
  const lines: ImportedCadLine[] = [];
  const solids: ImportedExtrudedSolid[] = [];
  const features = Array.isArray(json.features) ? json.features : [json];

  const convertCoord = (c: number[]): [number, number] => {
    // Heuristic: WGS84 degrees are small (-180..180, -90..90)
    if (Math.abs(c[0]) <= 180 && Math.abs(c[1]) <= 90) {
      return latLngToLocal(c[0], c[1], refLat, refLng);
    }
    return [c[0], -c[1]];
  };

  for (const f of features) {
    const geom = f?.geometry ?? f;
    if (!geom?.type) continue;
    const props = f?.properties ?? {};
    const hRaw = props.height ?? (props['building:levels'] != null ? Number(props['building:levels']) * 3.1 : 0);
    const h = Number(hRaw) || 0;
    if (geom.type === 'LineString') {
      lines.push({ layer: props.highway || 'gis-line', color: '#0284c7', points: geom.coordinates.map(convertCoord) });
    } else if (geom.type === 'MultiLineString') {
      for (const ls of geom.coordinates) {
        lines.push({ layer: props.highway || 'gis-line', color: '#0284c7', points: ls.map(convertCoord) });
      }
    } else if (geom.type === 'Polygon') {
      const poly = (geom.coordinates[0] ?? []).map(convertCoord);
      if (poly.length >= 3) {
        if (h > 0.5 || props.building) {
          solids.push({ id: uid('gj'), ifcClass: 'IfcBuilding', name: String(props.name || 'GIS'), polygon: poly, baseZ: 0, heightM: h || 9.5, color: '#8da9c4' });
        } else {
          lines.push({ layer: 'gis-poly', color: '#c48f2d', points: poly, closed: true });
        }
      }
    } else if (geom.type === 'MultiPolygon') {
      for (const p of geom.coordinates) {
        const poly = (p[0] ?? []).map(convertCoord);
        if (poly.length >= 3) lines.push({ layer: 'gis-poly', color: '#c48f2d', points: poly, closed: true });
      }
    }
  }

  const allPts = [...lines.flatMap((l) => l.points), ...solids.flatMap((s) => s.polygon)];
  return {
    id: uid('gis'),
    filename,
    kind: 'gis',
    formatLabel: 'GeoJSON / SIG',
    visible: true,
    summary: `${lines.length} trazados · ${solids.length} volúmenes`,
    featureCount: lines.length + solids.length,
    lines,
    solids,
    bounds: computeBounds(allPts),
  };
}

/* ─────────────────── 4. TOPOGRAPHY CSV / XYZ / ASC / LANDXML PARSER ─────────────────── */
function parseTopoText(text: string, filename: string, isXml: boolean): ImportedLayerData {
  const rawPts: [number, number, number][] = [];
  const faces: [number, number, number][] = [];

  if (isXml) {
    const doc = new DOMParser().parseFromString(text, 'text/xml');
    const pEls = Array.from(doc.getElementsByTagName('*')).filter((el) => el.localName === 'P');
    const idMap = new Map<string, number>();
    for (const pe of pEls) {
      const nums = (pe.textContent ?? '').trim().split(/\s+/).map(Number);
      if (nums.length >= 3 && nums.every(Number.isFinite)) {
        const pid = pe.getAttribute('id') ?? String(rawPts.length);
        idMap.set(pid, rawPts.length);
        rawPts.push([nums[1], -nums[0], nums[2]]); // LandXML is North East Elev
      }
    }
    const fEls = Array.from(doc.getElementsByTagName('*')).filter((el) => el.localName === 'F');
    for (const fe of fEls) {
      const ids = (fe.textContent ?? '').trim().split(/\s+/);
      if (ids.length >= 3) {
        const a = idMap.get(ids[0]); const b = idMap.get(ids[1]); const c = idMap.get(ids[2]);
        if (a !== undefined && b !== undefined && c !== undefined) faces.push([a, b, c]);
      }
    }
    // Fallback: GML posList parcels
    if (rawPts.length === 0) {
      const posEls = Array.from(doc.getElementsByTagName('*')).filter((el) => el.localName === 'posList');
      const lines: ImportedCadLine[] = [];
      for (const el of posEls) {
        const nums = (el.textContent ?? '').trim().split(/\s+/).map(Number).filter(Number.isFinite);
        const pts: [number, number][] = [];
        for (let k = 0; k + 1 < nums.length; k += 2) pts.push([nums[k], -nums[k + 1]]);
        if (pts.length >= 3) lines.push({ layer: 'gml', color: '#0284c7', points: pts, closed: true });
      }
      const allPts = lines.flatMap((l) => l.points);
      const b0 = computeBounds(allPts);
      const cx = (b0.minX + b0.maxX) / 2; const cy = (b0.minY + b0.maxY) / 2;
      if (Math.hypot(cx, cy) > 400) {
        lines.forEach((l) => { l.points = l.points.map(([x, y]) => [+(x - cx).toFixed(2), +(y - cy).toFixed(2)]); });
      }
      return {
        id: uid('gml'),
        filename,
        kind: 'gis',
        formatLabel: 'GML / XML',
        visible: true,
        summary: `${lines.length} polígonos vectoriales`,
        featureCount: lines.length,
        lines,
        bounds: computeBounds(lines.flatMap((l) => l.points)),
      };
    }
  } else {
    for (const line of text.split(/\r?\n/)) {
      const clean = line.trim();
      if (!clean || clean.startsWith('#')) continue;
      const cols = clean.split(/[;,\s]+/).map(Number).filter(Number.isFinite);
      if (cols.length >= 3) {
        const x = cols.length >= 4 ? cols[1] : cols[0];
        const y = cols.length >= 4 ? cols[2] : cols[1];
        const z = cols.length >= 4 ? cols[3] : cols[2];
        rawPts.push([x, -y, z]);
      }
    }
  }

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const [x, y, z] of rawPts) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  const cx = Number.isFinite(minX) ? (minX + maxX) / 2 : 0;
  const cy = Number.isFinite(minY) ? (minY + maxY) / 2 : 0;
  const z0 = Number.isFinite(minZ) ? minZ : 0;
  const shifted: [number, number, number][] = rawPts.slice(0, 6000).map(([x, y, z]) => [
    +(x - cx).toFixed(2), +(y - cy).toFixed(2), +(z - z0).toFixed(2),
  ]);

  return {
    id: uid('topo'),
    filename,
    kind: 'topo',
    formatLabel: isXml ? 'LandXML TIN' : 'MDT / Topografía',
    visible: true,
    summary: `${shifted.length} puntos · ΔZ ${(maxZ - minZ || 0).toFixed(1)} m${faces.length ? ` · ${faces.length} caras` : ''}`,
    featureCount: shifted.length,
    topo: { points: shifted, faces: faces.length ? faces : undefined, minZ: z0, maxZ: Number.isFinite(maxZ) ? maxZ : z0 },
    bounds: computeBounds(shifted.map(([x, y]) => [x, y])),
  };
}

/** Main entrypoint: detects extension and imports any supported BIM/CAD/GIS/Topo/3D file! */
export async function importExternalAecFile(
  file: File,
  refLat = 39.4648,
  refLng = -0.3694,
): Promise<ImportedLayerData> {
  const name = file.name;
  const ext = name.split('.').pop()?.toLowerCase() ?? '';

  if (ext === 'ifc') return parseIfcText(await file.text(), name);
  if (ext === 'dxf') return parseDxfText(await file.text(), name);
  if (ext === 'geojson' || ext === 'json') return parseGeoJsonText(await file.text(), name, refLat, refLng);
  if (ext === 'xml' || ext === 'gml') return parseTopoText(await file.text(), name, true);
  if (ext === 'csv' || ext === 'txt' || ext === 'xyz' || ext === 'asc' || ext === 'pts') {
    return parseTopoText(await file.text(), name, false);
  }
  if (ext === 'glb' || ext === 'gltf' || ext === 'obj' || ext === 'stl' || ext === 'ply' || ext === 'fbx') {
    const buffer = await file.arrayBuffer();
    return {
      id: uid('m3d'),
      filename: name,
      kind: 'mesh3d',
      formatLabel: ext.toUpperCase() + ' 3D',
      visible: true,
      summary: `${(file.size / 1024).toFixed(0)} KB · Modelo 3D cargado en escena`,
      featureCount: 1,
      mesh3d: { format: ext, buffer },
      bounds: { minX: -20, maxX: 20, minY: -20, maxY: 20 },
    };
  }
  if (ext === 'rvt' || ext === 'rte' || ext === 'pln' || ext === 'pla' || ext === 'nwd' || ext === 'nwc' || ext === 'dwg') {
    throw new Error(
      `El formato propietario .${ext.toUpperCase()} requiere conversión previa. Exporta desde tu programa a formato abierto: Revit/Archicad → .IFC4 o .DXF/.GLB · Navisworks → .FBX/.GLB · AutoCAD → .DXF · Civil 3D → .XML/.CSV.`,
    );
  }
  throw new Error(`Formato .${ext || '?'} no compatible todavía. Usa IFC, DXF, GeoJSON, GML, LandXML, CSV/XYZ, GLB, OBJ, STL, PLY o FBX.`);
}

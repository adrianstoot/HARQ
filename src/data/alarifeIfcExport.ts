import {
  polygonAreaM2,
  SPANISH_SLAB_COMPOSITES,
  SPANISH_WALL_COMPOSITES,
  STRUCTURAL_SECTIONS,
  type BimProjectAudit,
  type BimProjectState,
} from './alarifeBimData';

/* ============================================================================
 * HARQ · ALARIFE · STANDARDS-COMPLIANT IFC4 (ISO 10303-21 STEP) EXPORTER
 * Exports a full spatial IFC4 hierarchy ready for Archicad, Revit, BlenderBIM,
 * Solibri & BIMvision:
 *   IfcProject -> IfcSite (Real Catastro parcel + WGS84 DMS)
 *     ├─ IfcBuilding "Proyecto Alarife" (walls, slabs, roofs, cols, beams, openings, spaces)
 *     ├─ IfcBuilding per Catastro Neighboring BuildingPart (real polygon + floors + height)
 *     └─ IfcBuildingElementProxy "Galibo_Normativo_CTE" (setback buildable envelope)
 * Also provides exact EPSG:3857 WebMercator WMS underlay URLs for Spain Catastro
 * and IGN PNOA orthophotos aligned precisely to local CAD meters!
 * ============================================================================ */

const IFC_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$';

function makeIfcGuid(seed: number): string {
  // Deterministic 22-char base64-like IFC GlobalId using exact IFC character alphabet
  let s = (seed ^ 0x9e3779b9) >>> 0;
  let out = '';
  for (let i = 0; i < 22; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const max = i === 0 ? 4 : 64;
    out += IFC_CHARS[(s >>> 16) % max];
  }
  return out;
}

function escapeStep(raw: string): string {
  return String(raw ?? '')
    .replace(/'/g, "''")
    .replace(/[^\x20-\x7E]/g, (ch) => {
      const code = ch.charCodeAt(0);
      return `\\X2\\${code.toString(16).toUpperCase().padStart(4, '0')}\\X0\\`;
    });
}

function fmt(n: number): string {
  const v = Number.isFinite(n) ? n : 0;
  const s = v.toFixed(4).replace(/\.?0+$/, '');
  return s === '-0' || s === '' ? '0.' : s.includes('.') ? s : `${s}.`;
}

function decToDms(dec: number): [number, number, number, number] {
  const abs = Math.abs(dec);
  const d = Math.floor(abs);
  const mf = (abs - d) * 60;
  const m = Math.floor(mf);
  const sf = (mf - m) * 60;
  const s = Math.floor(sf);
  const us = Math.floor((sf - s) * 1_000_000);
  const sign = dec < 0 ? -1 : 1;
  return [sign * d, sign * m, sign * s, sign * us];
}

export type AlarifeMapUnderlay = 'none' | 'catastro' | 'pnoa';

/** Exact WGS84 -> WebMercator EPSG:3857 meters */
export function lngLatToMercator(lng: number, lat: number): [number, number] {
  const R = 6378137.0;
  const x = (lng * Math.PI * R) / 180;
  const clampedLat = Math.max(-85, Math.min(85, lat));
  const y = R * Math.log(Math.tan(Math.PI / 4 + (clampedLat * Math.PI) / 360));
  return [x, y];
}

/**
 * Returns a georeferenced WMS image covering `halfSpanM` meters in each direction
 * from the parcel center `(lng, lat)` in local CAD coordinates.
 * Note: At latitude φ, 1 EPSG:3857 unit = cos(φ) true meters!
 */
export function getParcelWmsOverlay(
  lat: number,
  lng: number,
  halfSpanM: number,
  layer: AlarifeMapUnderlay,
  px = 1024,
): { url: string; worldW: number; worldD: number } | null {
  if (layer === 'none') return null;
  const [mx, my] = lngLatToMercator(lng, lat);
  const cosLat = Math.cos((lat * Math.PI) / 180) || 1;
  const halfMerc = halfSpanM / cosLat;
  const minX = mx - halfMerc;
  const maxX = mx + halfMerc;
  const minY = my - halfMerc;
  const maxY = my + halfMerc;
  const bbox = `${minX.toFixed(2)},${minY.toFixed(2)},${maxX.toFixed(2)},${maxY.toFixed(2)}`;
  const size = Math.min(1280, Math.max(512, px));

  const url =
    layer === 'catastro'
      ? `https://ovc.catastro.meh.es/Cartografia/WMS/ServidorWMS.aspx?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&FORMAT=image/png&TRANSPARENT=true&LAYERS=Catastro&SRS=EPSG:3857&STYLES=&WIDTH=${size}&HEIGHT=${size}&BBOX=${bbox}`
      : `https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&FORMAT=image/jpeg&LAYERS=OI.OrthoimageCoverage&SRS=EPSG:3857&STYLES=&WIDTH=${size}&HEIGHT=${size}&BBOX=${bbox}`;

  return {
    url,
    worldW: halfSpanM * 2,
    worldD: halfSpanM * 2,
  };
}

/**
 * Generates a full ISO 10303-21 STEP IFC4 text string containing the user's
 * project, the real cadastral parcel (`IfcSite`), normative envelope, and
 * ALL real neighboring Catastro buildings (`IfcBuilding` per neighbor).
 */
export function buildAlarifeIfc4(
  project: BimProjectState,
  audit: BimProjectAudit,
): { content: string; filename: string; entityCount: number; neighborCount: number } {
  const lines: string[] = [];
  let nextId = 1;
  const add = (expr: string): string => {
    const id = `#${nextId++}`;
    lines.push(`${id}=${expr};`);
    return id;
  };
  let guidSeed = 1001;
  const guid = () => makeIfcGuid(guidSeed++);

  const isoNow = new Date().toISOString().replace(/\.\d+Z$/, '');
  const refcat = project.parcel.refcat || 'SIN_REFCAT';
  const projectName = project.parcel.active
    ? `Alarife_${refcat}`
    : 'Alarife_Proyecto';

  // Owner & Application metadata
  const person = add(`IFCPERSON($,$,'Arquitecto HARQ',$,$,$,$,$)`);
  const org = add(`IFCORGANIZATION($,'HARQ · Alarife BIM España',$,$,$)`);
  const personOrg = add(`IFCPERSONANDORGANIZATION(${person},${org},$)`);
  const app = add(`IFCAPPLICATION(${org},'1.0','HARQ Alarife','ALARIFE')`);
  const owner = add(`IFCOWNERHISTORY(${personOrg},${app},$,.ADDED.,$,$,$,${Math.floor(Date.now() / 1000)})`);

  // Units (SI meters, m2, m3, radians)
  const uLen = add(`IFCSIUNIT(*,.LENGTHUNIT.,$,.METRE.)`);
  const uArea = add(`IFCSIUNIT(*,.AREAUNIT.,$,.SQUARE_METRE.)`);
  const uVol = add(`IFCSIUNIT(*,.VOLUMEUNIT.,$,.CUBIC_METRE.)`);
  const uAng = add(`IFCSIUNIT(*,.PLANEANGLEUNIT.,$,.RADIAN.)`);
  const unitAssign = add(`IFCUNITASSIGNMENT((${uLen},${uArea},${uVol},${uAng}))`);

  // World coordinate system (IFC right-handed Z-up: X = East, Y = North = -cadY, Z = Elevation)
  const origin3D = add(`IFCCARTESIANPOINT((0.,0.,0.))`);
  const dirZ = add(`IFCDIRECTION((0.,0.,1.))`);
  const dirX = add(`IFCDIRECTION((1.,0.,0.))`);
  const dirNegY = add(`IFCDIRECTION((0.,-1.,0.))`);
  const wcs = add(`IFCAXIS2PLACEMENT3D(${origin3D},${dirZ},${dirX})`);
  const geomCtx = add(`IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,1.E-5,${wcs},$)`);
  const bodySubCtx = add(`IFCGEOMETRICREPRESENTATIONSUBCONTEXT('Body','Model',*,*,*,*,${geomCtx},$,.MODEL_VIEW.,$)`);

  // Spatial helper: create local placement offset from parent placement
  const mkPlacement = (parentRef: string, x: number, y: number, z: number, angleRad = 0) => {
    const pt = add(`IFCCARTESIANPOINT((${fmt(x)},${fmt(y)},${fmt(z)}))`);
    const dx = Math.cos(angleRad);
    const dy = Math.sin(angleRad);
    const ax = add(`IFCDIRECTION((${fmt(dx)},${fmt(dy)},0.))`);
    const pl = add(`IFCAXIS2PLACEMENT3D(${pt},${dirZ},${ax})`);
    return add(`IFCLOCALPLACEMENT(${parentRef},${pl})`);
  };

  // Geometry helper: extrude 2D polygon (in CAD coords [x, y_down], converted to IFC [x, -y])
  const mkExtrudedPolyRep = (polyCad: [number, number][], heightM: number, colorRgb?: [number, number, number]): string => {
    const ptRefs = polyCad.map(([px, py]) => add(`IFCCARTESIANPOINT((${fmt(px)},${fmt(-py)}))`));
    ptRefs.push(ptRefs[0]); // closed loop
    const pline = add(`IFCPOLYLINE((${ptRefs.join(',')}))`);
    const prof = add(`IFCARBITRARYCLOSEDPROFILEDEF(.AREA.,$,${pline})`);
    const extPos = add(`IFCAXIS2PLACEMENT3D(${origin3D},${dirZ},${dirX})`);
    const solid = add(`IFCEXTRUDEDAREASOLID(${prof},${extPos},${dirZ},${fmt(heightM)})`);
    if (colorRgb) {
      const col = add(`IFCCOLOURRGB($,${fmt(colorRgb[0])},${fmt(colorRgb[1])},${fmt(colorRgb[2])})`);
      const shd = add(`IFCSURFACESTYLESHADING(${col},$)`);
      const sty = add(`IFCSURFACESTYLE($,.BOTH.,(${shd}))`);
      add(`IFCSTYLEDITEM(${solid},(${sty}),$)`);
    }
    const rep = add(`IFCSHAPEREPRESENTATION(${bodySubCtx},'Body','SweptSolid',(${solid}))`);
    return add(`IFCPRODUCTDEFINITIONSHAPE($,$,(${rep}))`);
  };

  // Geometry helper: extruded centered box
  const mkBoxRep = (sx: number, sy: number, sz: number, colorRgb?: [number, number, number], offsetZ = 0) => {
    const profPl = add(`IFCAXIS2PLACEMENT2D(${add(`IFCCARTESIANPOINT((0.,0.))`)},${add(`IFCDIRECTION((1.,0.))`)})`);
    const prof = add(`IFCRECTANGLEPROFILEDEF(.AREA.,$,${profPl},${fmt(sx)},${fmt(sy)})`);
    const extPt = add(`IFCCARTESIANPOINT((0.,0.,${fmt(offsetZ)}))`);
    const extPl = add(`IFCAXIS2PLACEMENT3D(${extPt},${dirZ},${dirX})`);
    const solid = add(`IFCEXTRUDEDAREASOLID(${prof},${extPl},${dirZ},${fmt(sz)})`);
    if (colorRgb) {
      const col = add(`IFCCOLOURRGB($,${fmt(colorRgb[0])},${fmt(colorRgb[1])},${fmt(colorRgb[2])})`);
      const shd = add(`IFCSURFACESTYLESHADING(${col},$)`);
      const sty = add(`IFCSURFACESTYLE($,.BOTH.,(${shd}))`);
      add(`IFCSTYLEDITEM(${solid},(${sty}),$)`);
    }
    const rep = add(`IFCSHAPEREPRESENTATION(${bodySubCtx},'Body','SweptSolid',(${solid}))`);
    return add(`IFCPRODUCTDEFINITIONSHAPE($,$,(${rep}))`);
  };

  // Property set helper
  const attachPset = (elRef: string, psetName: string, props: [string, string | number][]) => {
    const pRefs = props.map(([k, v]) => {
      const val = typeof v === 'number'
        ? `IFCREAL(${fmt(v)})`
        : `IFCLABEL('${escapeStep(v)}')`;
      return add(`IFCPROPERTYSINGLEVALUE('${escapeStep(k)}',$,${val},$)`);
    });
    const pset = add(`IFCPROPERTYSET('${guid()}',${owner},'${escapeStep(psetName)}',$,(${pRefs.join(',')}))`);
    add(`IFCRELDEFINESBYPROPERTIES('${guid()}',${owner},$,$,(${elRef}),${pset})`);
  };

  // Suppress unused warning for dirNegY cleanly while keeping axis explicit
  void dirNegY;

  // 1. Project & Site (Real WGS84 Lat/Lng + Catastro metadata)
  const proj = add(`IFCPROJECT('${guid()}',${owner},'${escapeStep(projectName)}','Exportado desde HARQ Alarife BIM/CAD España',$,$,$,(${geomCtx}),${unitAssign})`);
  const sitePlacement = mkPlacement('$', 0, 0, 0);
  const latDms = decToDms(project.parcel.lat || 39.4648);
  const lngDms = decToDms(project.parcel.lng || -0.3694);
  const siteShape = project.parcel.active && project.parcel.polygon.length >= 3
    ? mkExtrudedPolyRep(project.parcel.polygon, 0.08, [0.96, 0.92, 0.80])
    : undefined;
  const site = add(
    `IFCSITE('${guid()}',${owner},'${escapeStep(project.parcel.address || 'Solar Catastral')}','REFCAT ${escapeStep(refcat)} · ${escapeStep(project.parcel.epsg)}',$,${sitePlacement},${siteShape ?? '$'},$,.ELEMENT.,(${latDms.join(',')}),(${lngDms.join(',')}),0.,'${escapeStep(refcat)}',$)`,
  );
  add(`IFCRELAGGREGATES('${guid()}',${owner},$,$,${proj},(${site}))`);

  if (project.parcel.active) {
    attachPset(site, 'Pset_CatastroSolar', [
      ['ReferenciaCatastral', refcat],
      ['Direccion', project.parcel.address],
      ['EPSG', project.parcel.epsg],
      ['SuperficieOficialM2', project.parcel.officialAreaM2],
      ['SuperficieEdificableM2', audit.buildableAreaM2],
      ['RetranqueoVialM', project.parcel.setbackFrontM],
      ['RetranqueoMedianeraM', project.parcel.setbackSideM],
      ['AlturaCornisaMaxM', project.parcel.maxCorniceM],
      ['Edificabilidad', project.parcel.buildabilityIndex],
    ]);
  }

  const siteChildren: string[] = [];

  // 2. Main Authored Building ("Proyecto Alarife")
  const bldgPlace = mkPlacement(sitePlacement, 0, 0, 0);
  const mainBldg = add(`IFCBUILDING('${guid()}',${owner},'Proyecto Alarife','Edificio principal proyectado en HARQ',$,${bldgPlace},$,$,.ELEMENT.,$,$,$)`);
  siteChildren.push(mainBldg);

  const storeyRefs: string[] = [];
  const floorMap = new Map(project.floors.map((f) => [f.index, f]));
  const storeyByFloor = new Map<number, { ref: string; place: string; elev: number }>();

  for (const fl of project.floors) {
    const stPlace = mkPlacement(bldgPlace, 0, 0, fl.elevationM);
    const stRef = add(`IFCBUILDINGSTOREY('${guid()}',${owner},'${escapeStep(fl.name)}',$,$,${stPlace},$,$,.ELEMENT.,${fmt(fl.elevationM)})`);
    storeyRefs.push(stRef);
    storeyByFloor.set(fl.index, { ref: stRef, place: stPlace, elev: fl.elevationM });

    const contained: string[] = [];

    // Walls
    for (const w of project.walls.filter((wl) => wl.floor === fl.index)) {
      const comp = SPANISH_WALL_COMPOSITES.find((c) => c.id === w.compositeId) ?? SPANISH_WALL_COMPOSITES[0];
      const dx = w.x2 - w.x1;
      const dy = -(w.y2 - w.y1); // IFC Y-up
      const len = Math.hypot(dx, dy);
      if (len < 0.08) continue;
      const ang = Math.atan2(dy, dx);
      const midX = (w.x1 + w.x2) / 2;
      const midY = (-(w.y1 + w.y2)) / 2;
      const pl = mkPlacement(stPlace, midX, midY, 0, ang);
      const col: [number, number, number] = comp.category === 'fachada'
        ? [0.90, 0.87, 0.82]
        : comp.category === 'estructura'
          ? [0.56, 0.60, 0.65]
          : [0.85, 0.87, 0.90];
      const rep = mkBoxRep(len, comp.thicknessM, w.heightM, col, 0);
      const wallRef = add(`IFCWALL('${guid()}',${owner},'${escapeStep(comp.shortName)}','${escapeStep(comp.name)}',$,${pl},${rep},'${escapeStep(w.id)}',.STANDARD.)`);
      attachPset(wallRef, 'Pset_AlarifeMuro', [
        ['Solucion', comp.shortName],
        ['EspesorM', comp.thicknessM],
        ['TransmitanciaU', comp.uValue],
        ['Acustica', comp.acousticRa],
        ['Fuego', comp.fireRating],
      ]);
      contained.push(wallRef);
    }

    // Columns
    for (const c of project.columns.filter((cl) => cl.floor === fl.index)) {
      const sec = STRUCTURAL_SECTIONS.find((s) => s.id === c.sectionId) ?? STRUCTURAL_SECTIONS[0];
      const pl = mkPlacement(stPlace, c.x, -c.y, 0);
      const colRgb: [number, number, number] = sec.material === 'acero' ? [0.22, 0.74, 0.97] : [0.58, 0.62, 0.67];
      const rep = mkBoxRep(sec.widthM, sec.depthM, fl.heightM, colRgb, 0);
      const colRef = add(`IFCCOLUMN('${guid()}',${owner},'${escapeStep(sec.name)}',$,$,${pl},${rep},'${escapeStep(c.id)}',.COLUMN.)`);
      contained.push(colRef);
    }

    // Beams
    for (const b of project.beams.filter((bm) => bm.floor === fl.index)) {
      const sec = STRUCTURAL_SECTIONS.find((s) => s.id === b.sectionId) ?? STRUCTURAL_SECTIONS[4];
      const dx = b.x2 - b.x1;
      const dy = -(b.y2 - b.y1);
      const len = Math.hypot(dx, dy);
      if (len < 0.08) continue;
      const pl = mkPlacement(stPlace, (b.x1 + b.x2) / 2, (-(b.y1 + b.y2)) / 2, fl.heightM - sec.depthM, Math.atan2(dy, dx));
      const bmRgb: [number, number, number] = sec.material === 'acero' ? [0.22, 0.74, 0.97] : [0.58, 0.62, 0.67];
      const rep = mkBoxRep(len, sec.widthM, sec.depthM, bmRgb, 0);
      const bmRef = add(`IFCBEAM('${guid()}',${owner},'${escapeStep(sec.name)}',$,$,${pl},${rep},'${escapeStep(b.id)}',.BEAM.)`);
      contained.push(bmRef);
    }

    // Slabs & Roofs
    for (const sl of project.slabs.filter((s) => s.floor === fl.index && s.points.length >= 3)) {
      const comp = SPANISH_SLAB_COMPOSITES.find((c) => c.id === sl.compositeId) ?? SPANISH_SLAB_COMPOSITES[0];
      const pl = mkPlacement(stPlace, 0, 0, sl.kind === 'roof' ? 0 : -comp.thicknessM);
      const rep = mkExtrudedPolyRep(sl.points, comp.thicknessM, sl.kind === 'roof' ? [0.62, 0.66, 0.72] : [0.56, 0.60, 0.65]);
      const cls = sl.kind === 'roof' ? 'IFCROOF' : 'IFCSLAB';
      const elRef = add(`${cls}('${guid()}',${owner},'${escapeStep(comp.shortName)}',$,$,${pl},${rep},'${escapeStep(sl.id)}',${sl.kind === 'roof' ? '.FLAT_ROOF.' : '.FLOOR.'})`);
      contained.push(elRef);
    }

    // Doors & Windows (positioned at exact wall center)
    for (const op of project.openings.filter((o) => o.floor === fl.index)) {
      const host = project.walls.find((w) => w.id === op.wallId);
      if (!host) continue;
      const dx = host.x2 - host.x1;
      const dy = -(host.y2 - host.y1);
      const ox = host.x1 + dx * op.offsetT;
      const oy = -host.y1 + dy * op.offsetT;
      const pl = mkPlacement(stPlace, ox, oy, op.sillM, Math.atan2(dy, dx));
      const rep = mkBoxRep(op.widthM, op.kind === 'window' ? 0.08 : 0.06, op.heightM, op.kind === 'window' ? [0.22, 0.74, 0.97] : [0.63, 0.45, 0.28], 0);
      const opRef = op.kind === 'door'
        ? add(`IFCDOOR('${guid()}',${owner},'Puerta ${(op.widthM * 100).toFixed(0)} cm',$,$,${pl},${rep},'${escapeStep(op.id)}',${fmt(op.heightM)},${fmt(op.widthM)},.DOOR.,.SINGLE_SWING_LEFT.,$)`)
        : add(`IFCWINDOW('${guid()}',${owner},'Ventana ${(op.widthM * 100).toFixed(0)} cm',$,$,${pl},${rep},'${escapeStep(op.id)}',${fmt(op.heightM)},${fmt(op.widthM)},.WINDOW.,.SINGLE_PANEL.,$)`);
      contained.push(opRef);
    }

    // Spaces (Zones with DC/09 area)
    for (const z of project.zones.filter((zn) => zn.floor === fl.index && zn.points.length >= 3)) {
      const pl = mkPlacement(stPlace, 0, 0, 0);
      const rep = mkExtrudedPolyRep(z.points, Math.max(2.5, fl.heightM - 0.1));
      const spRef = add(`IFCSPACE('${guid()}',${owner},'${escapeStep(z.name)}',$,$,${pl},${rep},'${escapeStep(z.name)}',.ELEMENT.,.INTERNAL.,$)`);
      attachPset(spRef, 'Pset_AlarifeRecinto', [
        ['Uso', z.usage],
        ['SuperficieUtilM2', +polygonAreaM2(z.points).toFixed(2)],
      ]);
      contained.push(spRef);
    }

    if (contained.length > 0) {
      add(`IFCRELCONTAINEDINSPATIALSTRUCTURE('${guid()}',${owner},$,$,(${contained.join(',')}),${stRef})`);
    }
  }

  void floorMap;
  void storeyByFloor;
  if (storeyRefs.length > 0) {
    add(`IFCRELAGGREGATES('${guid()}',${owner},$,$,${mainBldg},(${storeyRefs.join(',')}))`);
  }

  // 3. REAL URBAN SURROUNDINGS IN IFC4 (EVERY CATASTRO NEIGHBORING BUILDING!)
  let neighborCount = 0;
  if (project.parcel.active && project.parcel.neighbors.length > 0) {
    const ctxBldgPlace = mkPlacement(sitePlacement, 0, 0, 0);
    const ctxBldg = add(`IFCBUILDING('${guid()}',${owner},'Entorno_Catastro_IFC','Edificios colindantes reales extraidos de Catastro INSPIRE wfsBU',$,${ctxBldgPlace},$,$,.ELEMENT.,$,$,$)`);
    siteChildren.push(ctxBldg);

    const ctxStorey = add(`IFCBUILDINGSTOREY('${guid()}',${owner},'Rasante_Entorno_0.00',$,$,${mkPlacement(ctxBldgPlace, 0, 0, 0)},$,$,.ELEMENT.,0.)`);
    add(`IFCRELAGGREGATES('${guid()}',${owner},$,$,${ctxBldg},(${ctxStorey}))`);

    const envContained: string[] = [];
    for (const nb of project.parcel.neighbors) {
      let poly: [number, number][];
      if (nb.polygon && nb.polygon.length >= 3) {
        poly = nb.polygon;
      } else {
        const hw = nb.w / 2;
        const hd = nb.d / 2;
        poly = [
          [nb.x - hw, nb.z - hd],
          [nb.x + hw, nb.z - hd],
          [nb.x + hw, nb.z + hd],
          [nb.x - hw, nb.z + hd],
        ];
      }
      const pl = mkPlacement(ctxBldgPlace, 0, 0, 0);
      const rep = mkExtrudedPolyRep(poly, Math.max(2.8, nb.heightM), [0.76, 0.81, 0.88]);
      const proxy = add(`IFCBUILDINGELEMENTPROXY('${guid()}',${owner},'${escapeStep(nb.label)}','Edificio colindante Catastro',$,${pl},${rep},'${escapeStep(nb.id)}',.NOTDEFINED.)`);
      attachPset(proxy, 'Pset_CatastroColindante', [
        ['Identificador', nb.id],
        ['Etiqueta', nb.label],
        ['PlantasSobreRasante', nb.floors],
        ['AlturaEstimadaM', nb.heightM],
        ['Fuente', 'Sede Electronica del Catastro INSPIRE wfsBU'],
      ]);
      envContained.push(proxy);
      neighborCount++;
    }

    // Normative buildable envelope inside same context layer
    if (audit.buildablePolygon.length >= 3) {
      const envRep = mkExtrudedPolyRep(audit.buildablePolygon, Math.max(3, project.parcel.maxCorniceM), [0.05, 0.55, 0.88]);
      const envProxy = add(`IFCBUILDINGELEMENTPROXY('${guid()}',${owner},'Galibo_Normativo_CTE','Envolvente maxima edificable segun retranqueos',$,${mkPlacement(ctxBldgPlace, 0, 0, 0)},${envRep},'ENV-NORM',.NOTDEFINED.)`);
      envContained.push(envProxy);
    }

    if (envContained.length > 0) {
      add(`IFCRELCONTAINEDINSPATIALSTRUCTURE('${guid()}',${owner},$,$,(${envContained.join(',')}),${ctxStorey})`);
    }
  }

  add(`IFCRELAGGREGATES('${guid()}',${owner},$,$,${site},(${siteChildren.join(',')}))`);

  const header = [
    'ISO-10303-21;',
    'HEADER;',
    `FILE_DESCRIPTION(('ViewDefinition [CoordinationView]','HARQ Alarife Parcel & Urban Context IFC4'),'2;1');`,
    `FILE_NAME('${escapeStep(projectName)}.ifc','${isoNow}',('HARQ Alarife'),('ETSIE / HARQ'),'HARQ IFC4 Generator','HARQ Alarife 1.0','');`,
    `FILE_SCHEMA(('IFC4'));`,
    'ENDSEC;',
    'DATA;',
  ];
  const footer = ['ENDSEC;', 'END-ISO-10303-21;', ''];
  return {
    content: [...header, ...lines, ...footer].join('\n'),
    filename: `Alarife_${refcat}_Entorno_IFC4.ifc`,
    entityCount: lines.length,
    neighborCount,
  };
}

export function downloadIfcFile(ifcContent: string, filename: string) {
  const blob = new Blob([ifcContent], { type: 'application/x-step;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

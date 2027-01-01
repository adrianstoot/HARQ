import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildArchitecturalSedan,
  buildBotanicalGrove,
  buildChicagoElViaduct,
  buildChicagoStreetlamp,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import iitDataRaw from './iitRealContextData.json';
import { HALF_L, HALF_W, L, W } from './crownHallConstants';
import type { CrownHallMaterials } from './crownHallStructure';

interface IitBuildingSpec {
  name: string;
  style: string;
  h: number;
  minH: number;
  levels: number;
  cx: number;
  cz: number;
  poly: [number, number][];
}

interface IitContextData {
  origin: { lat: number; lon: number; name: string };
  buildings: IitBuildingSpec[];
  roads: { name: string; kind: string; pts: [number, number][] }[];
  footways: [number, number][][];
  ctaTracks: [number, number][][];
  trees: [number, number][];
}

const IIT_DATA = iitDataRaw as unknown as IitContextData;

export interface CrownHallCampusResult {
  lawnMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
  shrubInstMesh: THREE.InstancedMesh;
}

/**
 * Generates crisp architectural multi-story curtain-wall / brick / stainless facade textures
 * mapped in TRUE WORLD METERS onto real GIS/IFC extruded building footprints so EVERY
 * real Chicago building around Crown Hall reads like authentic Google Earth / ArchViz photography!
 */
function createWorldFacadeMaterial(
  pbr: ArchvizPhotoPbrLibrary,
  style: string,
): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  if (style === 'mies-buff') {
    // Mies van der Rohe IIT Campus Halls (Siegel, Wishnick, Perlstein, Tech North/Center/South):
    // Warm Chicago buff brick lower spandrels + dark charcoal steel I-frame + specular ribbon windows!
    ctx.fillStyle = '#c8b48e';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#e0e0e0';
    rctx.fillRect(0, 0, 512, 512);
    // Brick coursing micro-grain
    ctx.fillStyle = 'rgba(120,98,68,0.14)';
    for (let y = 0; y < 512; y += 6) ctx.fillRect(0, y, 512, 1);
    // Two architectural stories stacked per 512px tile (~7.6 m tall × 14.6 m wide = 2 bays of 24 ft!)
    for (let st = 0; st < 2; st++) {
      const y0 = st * 256;
      // Upper half dark reflective ribbon window with subtle interior depth
      const wg = ctx.createLinearGradient(0, y0 + 18, 0, y0 + 148);
      wg.addColorStop(0, '#1e2f3d');
      wg.addColorStop(0.55, '#2b3e4f');
      wg.addColorStop(1, '#19242e');
      ctx.fillStyle = wg;
      ctx.fillRect(0, y0 + 18, 512, 128);
      rctx.fillStyle = '#222222'; // Glossy specular glass!
      rctx.fillRect(0, y0 + 18, 512, 128);
      // Occasional warm lit academic studio/classroom bay inside glass
      ctx.fillStyle = 'rgba(225, 206, 170, 0.22)';
      ctx.fillRect(34, y0 + 26, 94, 112);
      ctx.fillRect(290, y0 + 26, 94, 112);
      // Black steel floor slab spandrel beam + window sill drip
      ctx.fillStyle = '#1e2228';
      ctx.fillRect(0, y0, 512, 18);
      ctx.fillRect(0, y0 + 144, 512, 8);
      rctx.fillStyle = '#686868';
      rctx.fillRect(0, y0, 512, 18);
    }
    // 24-ft Mies exterior structural steel columns + intermediate window mullions
    for (const cx of [0, 250, 502]) {
      ctx.fillStyle = '#1b1f25';
      ctx.fillRect(cx, 0, 12, 512);
      rctx.fillStyle = '#606060';
      rctx.fillRect(cx, 0, 12, 512);
    }
    for (let mx = 64; mx < 512; mx += 64) {
      ctx.fillStyle = '#22272f';
      ctx.fillRect(mx - 2, 0, 4, 512);
    }
  } else if (style === 'jahn-stainless') {
    // Helmut Jahn's State Street Village (Rowe Village North/Middle/South):
    // Corrugated brushed stainless-steel spandrels + sleek dark floor-to-ceiling tinted ribbon glazing!
    ctx.fillStyle = '#9aa3ac';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#4c4c4c';
    rctx.fillRect(0, 0, 512, 512);
    // Corrugated metallic horizontal ribbing
    for (let y = 0; y < 512; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(20,28,36,0.22)';
      ctx.fillRect(0, y, 512, 4);
    }
    for (let st = 0; st < 2; st++) {
      const y0 = st * 256;
      const wg = ctx.createLinearGradient(0, y0 + 54, 0, y0 + 214);
      wg.addColorStop(0, '#223647');
      wg.addColorStop(0.5, '#354f64');
      wg.addColorStop(1, '#1a2835');
      ctx.fillStyle = wg;
      ctx.fillRect(0, y0 + 54, 512, 160);
      rctx.fillStyle = '#181818';
      rctx.fillRect(0, y0 + 54, 512, 160);
      // Warm dorm window accents
      ctx.fillStyle = 'rgba(240,224,195,0.18)';
      ctx.fillRect(140, y0 + 66, 98, 134);
    }
    for (let mx = 0; mx < 512; mx += 128) {
      ctx.fillStyle = '#737d87';
      ctx.fillRect(mx, 0, 8, 512);
    }
  } else if (style === 'mies-tower') {
    // 21-Story Michael Galvin / IIT Tower (10 W. 35th St): dark charcoal Miesian skyscraper grid!
    ctx.fillStyle = '#20252c';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#555555';
    rctx.fillRect(0, 0, 512, 512);
    for (let st = 0; st < 4; st++) {
      const y0 = st * 128;
      ctx.fillStyle = '#283c4c';
      ctx.fillRect(0, y0 + 24, 512, 86);
      rctx.fillStyle = '#161616';
      rctx.fillRect(0, y0 + 24, 512, 86);
      ctx.fillStyle = 'rgba(220,235,248,0.14)';
      ctx.fillRect(64, y0 + 28, 118, 76);
      ctx.fillRect(320, y0 + 28, 118, 76);
    }
    for (let mx = 0; mx < 512; mx += 64) {
      ctx.fillStyle = '#181c22';
      ctx.fillRect(mx, 0, 8, 512);
    }
  } else if (style === 'som-library') {
    // Paul V. Galvin Library (Walter Netsch / SOM): pale concrete colonnade + deep recessed dark glass!
    ctx.fillStyle = '#d3cfc6';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#d8d8d8';
    rctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#1e2c36';
    ctx.fillRect(0, 68, 512, 376);
    rctx.fillStyle = '#202020';
    rctx.fillRect(0, 68, 512, 376);
    for (let mx = 0; mx < 512; mx += 128) {
      ctx.fillStyle = '#cbc6bc';
      ctx.fillRect(mx, 0, 26, 512);
      rctx.fillStyle = '#dcdcdc';
      rctx.fillRect(mx, 0, 26, 512);
    }
    ctx.fillStyle = '#c5c0b5';
    ctx.fillRect(0, 0, 512, 68);
    ctx.fillRect(0, 444, 512, 68);
  } else if (style === 'historic-brick' || style === 'chicago-brick') {
    // 1893 Armour Main Building & Chicago Brick Campus Houses
    ctx.fillStyle = style === 'historic-brick' ? '#7b4335' : '#8d5b47';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#e5e5e5';
    rctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 8) {
      ctx.fillStyle = 'rgba(40,18,12,0.16)';
      ctx.fillRect(0, y, 512, 1.5);
    }
    for (let st = 0; st < 2; st++) {
      const y0 = st * 256;
      // Limestone belt course
      ctx.fillStyle = '#c5bba8';
      ctx.fillRect(0, y0, 512, 22);
      for (let wx = 34; wx < 512; wx += 128) {
        ctx.fillStyle = '#1f2b35';
        ctx.fillRect(wx, y0 + 52, 64, 152);
        ctx.strokeStyle = '#c5bba8';
        ctx.lineWidth = 6;
        ctx.strokeRect(wx - 3, y0 + 50, 70, 156);
        rctx.fillStyle = '#242424';
        rctx.fillRect(wx, y0 + 52, 64, 152);
      }
    }
  } else {
    // Modern Chicago campus concrete / glass urban context (MTCC, CTA Station, Skybridge, Apartments)
    ctx.fillStyle = '#8b8d8e';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#c8c8c8';
    rctx.fillRect(0, 0, 512, 512);
    for (let st = 0; st < 2; st++) {
      const y0 = st * 256;
      ctx.fillStyle = '#253543';
      ctx.fillRect(0, y0 + 42, 512, 140);
      rctx.fillStyle = '#242424';
      rctx.fillRect(0, y0 + 42, 512, 140);
    }
    for (let mx = 0; mx < 512; mx += 128) {
      ctx.fillStyle = '#6f7376';
      ctx.fillRect(mx, 0, 10, 512);
    }
  }

  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const roughMap = pbr.trackTexture(new THREE.CanvasTexture(rcv));
  roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;
  roughMap.anisotropy = 4;

  const isMetal = style === 'jahn-stainless' || style === 'mies-tower' || style === 'koolhaas-tube';
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    roughnessMap: roughMap,
    roughness: isMetal ? 0.45 : 0.78,
    metalness: isMetal ? 0.58 : 0.14,
    envMapIntensity: isMetal ? 1.45 : 1.05,
  }));
}

/**
 * Extrudes a REAL surveyed GIS/IFC polygon footprint (`[x, z][]` in exact meters from Crown Hall)
 * with world-meter UV mapping on vertical facades + dark ballast roof + crisp parapet rim!
 */
function extrudeRealIfcBuilding(
  parent: THREE.Object3D,
  b: IitBuildingSpec,
  facadeMat: THREE.Material,
  roofMat: THREE.Material,
  trimMat: THREE.Material,
) {
  if (!b.poly || b.poly.length < 3) return;
  const h = Math.max(1.5, b.h - b.minH);

  // Build 2D shape in (x, -z) so rotating -PI/2 around X places +Z cleanly into Three.js +Z!
  const shape = new THREE.Shape();
  shape.moveTo(b.poly[0][0], -b.poly[0][1]);
  for (let i = 1; i < b.poly.length; i++) {
    shape.lineTo(b.poly[i][0], -b.poly[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);

  // True world-meter UVs for side faces: 1 repeat = 14.6 m wide × 7.6 m tall (2 architectural stories per tile!)
  // For 21-story IIT Tower, 1 tile = 4 stories = 15.2 m tall!
  const tileH = b.style === 'mies-tower' ? 15.2 : 7.6;
  const tileW = b.style === 'mies-tower' ? 18.0 : 14.6;
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const ny = Math.abs(norm.getY(i));
    if (ny > 0.7) {
      uv.setXY(i, pos.getX(i) * 0.08, pos.getZ(i) * 0.08);
    } else {
      const uHoriz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, uHoriz / tileW, pos.getY(i) / tileH);
    }
  }

  // ExtrudeGeometry material groups: group 0 = top/bottom caps (roofMat), group 1 = vertical walls (facadeMat)!
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.position.y = b.minH;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = `ifc-bldg-${b.name}`;
  parent.add(mesh);

  // Crisp architectural rooftop parapet lip / penthouse crown on major nearby IIT landmarks
  if (b.h >= 8.0 && b.minH === 0 && Math.hypot(b.cx, b.cz) < 235) {
    const xs = b.poly.map((p) => p[0]);
    const zs = b.poly.map((p) => p[1]);
    const bw = Math.max(...xs) - Math.min(...xs);
    const bd = Math.max(...zs) - Math.min(...zs);
    if (bw > 16 && bd > 14 && b.poly.length <= 12) {
      addBeveledBox(parent, bw * 0.34, b.style === 'mies-tower' ? 4.2 : 1.9, bd * 0.28, b.cx, b.h + (b.style === 'mies-tower' ? 2.1 : 0.95), b.cz, trimMat, { radius: 0.03 });
    }
  }
}

/**
 * Builds a clean flat road or pedestrian concrete walkway ribbon from a real surveyed OSM polyline!
 */
function buildPolylineRibbon(
  parent: THREE.Object3D,
  pts: [number, number][],
  width: number,
  y: number,
  thickness: number,
  mat: THREE.Material,
  cast = false,
) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[i + 1];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.4) continue;
    const m = new THREE.Mesh(new THREE.BoxGeometry(width, thickness, len + width * 0.35), mat);
    m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    m.rotation.y = Math.atan2(dx, dz);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
  }
}

/**
 * Builds Layer 1 of S. R. Crown Hall — 100% REAL SURVEYED IFC/GIS CHICAGO IIT CAMPUS (3360 S. State St):
 *  - Local 2K Georeferenced Esri Chicago Orthophoto (`iit_ortho_2k.webp`, 620×620 m, 0 external runtime requests!)
 *  - 46 REAL surveyed OpenStreetMap + City of Chicago Open Data 3D building footprints & heights:
 *      * Helmut Jahn's Rowe Village (State Street Village) corrugated stainless halls directly East across State St
 *      * Rem Koolhaas / OMA McCormick Tribune Campus Center + iconic 160 m stainless Exelon Acoustic Tube
 *      * Mies van der Rohe Siegel Hall, Wishnick Hall, Perlstein Hall, Tech North/Center/South & 21-story IIT Tower
 *      * Walter Netsch / SOM Paul V. Galvin Library, Chemistry Research, Materials Tech & 1893 Armour Main Building
 *  - Real surveyed CTA Green Line elevated steel truss viaduct (`X = +115 m`) + 35th-Bronzeville-IIT station + 2-car train
 *  - Real surveyed South State St + exact OSM pedestrian campus footways + 2K Clean-Cut Manicured Grass on Crown Hall's quad!
 *  - Real surveyed tree coordinates + lush Alfred Caldwell canopy groves!
 */
export function buildCrownHallCampus(
  scene: THREE.Scene,
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: CrownHallMaterials,
): CrownHallCampusResult {
  void scene;

  // =========================================================================
  // 1) REAL 2K LOCAL GEOREFERENCED CHICAGO IIT ORTHOPHOTO BASE (620×620 m!)
  // =========================================================================
  const orthoTex = pbr.loadTex('assets/crown_hall/iit_ortho_2k.webp', 1, 1, true);
  orthoTex.wrapS = orthoTex.wrapT = THREE.ClampToEdgeWrapping;

  // Soft radial edge feather so the 620×620 m real Chicago satellite base melts into the distant horizon seamlessly!
  const orthoAlphaCv = document.createElement('canvas');
  orthoAlphaCv.width = 512;
  orthoAlphaCv.height = 512;
  const octx = orthoAlphaCv.getContext('2d')!;
  const og = octx.createRadialGradient(256, 256, 175, 256, 256, 255);
  og.addColorStop(0.0, '#ffffff');
  og.addColorStop(0.76, '#ffffff');
  og.addColorStop(1.0, '#000000');
  octx.fillStyle = og;
  octx.fillRect(0, 0, 512, 512);
  const orthoAlpha = pbr.trackTexture(new THREE.CanvasTexture(orthoAlphaCv));

  const orthoMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map: orthoTex,
    alphaMap: orthoAlpha,
    transparent: true,
    roughness: 0.96,
    metalness: 0.0,
  }));
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(620, 620), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.04;
  orthoMesh.receiveShadow = true;
  orthoMesh.name = 'iit-real-ortho-2k';
  site.add(orthoMesh);

  // =========================================================================
  // 2) 2K CLEAN-CUT MANICURED GRASS ON CROWN HALL'S REAL CAMPUS BLOCK QUAD!
  // Bounded strictly to the real grass quad between Dearborn St (-44), State St (+46),
  // North Lawn up to 33rd St (-148), and South Campus Promenade (+48) — NEVER covering real streets or Siegel Hall!
  // =========================================================================
  const lawnMat = pbr.createCleanCutGrass(1.0, 1.0);
  const lawnShape = new THREE.Shape();
  lawnShape.moveTo(-43.5, -48.0);
  lawnShape.lineTo(46.2, -48.0);
  lawnShape.lineTo(46.2, 146.0);
  lawnShape.lineTo(-43.5, 146.0);
  lawnShape.closePath();

  // Cutout Hole 1: S. R. Crown Hall basement excavation footprint (centered at 0,0)
  const excHole = new THREE.Path();
  excHole.moveTo(-HALF_L - 0.14, -HALF_W - 0.14);
  excHole.lineTo(HALF_L + 0.14, -HALF_W - 0.14);
  excHole.lineTo(HALF_L + 0.14, HALF_W + 0.14);
  excHole.lineTo(-HALF_L - 0.14, HALF_W + 0.14);
  excHole.closePath();
  lawnShape.holes.push(excHole);

  // Cutout Hole 2: Real Siegel Hall footprint (-39..-15.5, world Z = -150..-83 -> shape Y = +83..+150!)
  const siegelHole = new THREE.Path();
  siegelHole.moveTo(-39.5, 82.8);
  siegelHole.lineTo(-15.2, 82.8);
  siegelHole.lineTo(-15.2, 146.0);
  siegelHole.lineTo(-39.5, 146.0);
  siegelHole.closePath();
  lawnShape.holes.push(siegelHole);

  const lawnGeo = new THREE.ShapeGeometry(lawnShape);
  lawnGeo.rotateX(-Math.PI / 2);
  const posAttr = lawnGeo.attributes.position;
  const uvAttr = lawnGeo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    // World-scale 2K clean-cut grass tiling (~4.2 m per tile) so clipped grass blades look ultra-sharp!
    uvAttr.setXY(i, posAttr.getX(i) / 4.2, posAttr.getZ(i) / 4.2);
  }
  lawnGeo.setAttribute('uv1', uvAttr.clone());

  const lawnMesh = new THREE.Mesh(lawnGeo, lawnMat);
  lawnMesh.position.y = -0.012;
  lawnMesh.receiveShadow = true;
  lawnMesh.castShadow = false;
  site.add(lawnMesh);

  // =========================================================================
  // 3) REAL SURVEYED 46 IFC/GIS CHICAGO IIT CAMPUS BUILDINGS!
  // =========================================================================
  const facadeMats: Record<string, THREE.MeshStandardMaterial> = {
    'mies-buff': createWorldFacadeMaterial(pbr, 'mies-buff'),
    'jahn-stainless': createWorldFacadeMaterial(pbr, 'jahn-stainless'),
    'mies-tower': createWorldFacadeMaterial(pbr, 'mies-tower'),
    'som-library': createWorldFacadeMaterial(pbr, 'som-library'),
    'historic-brick': createWorldFacadeMaterial(pbr, 'historic-brick'),
    'chicago-brick': createWorldFacadeMaterial(pbr, 'chicago-brick'),
    'chicago-context': createWorldFacadeMaterial(pbr, 'chicago-context'),
    'cta-station': createWorldFacadeMaterial(pbr, 'chicago-context'),
    'skybridge': createWorldFacadeMaterial(pbr, 'jahn-stainless'),
    'koolhaas-mtcc': createWorldFacadeMaterial(pbr, 'chicago-context'),
  };

  const brushedTubeMat = pbr.createPigmentMaterial(
    '#c0c7cf',
    'assets/v6/kamakura/surfaces/metal-n.webp',
    'assets/v6/kamakura/surfaces/metal-r.webp',
    12, 3,
    { roughness: 0.30, metalness: 0.80, envMapIntensity: 1.65 },
  );
  const paleConcreteRoofMat = pbr.createSidewalkConcrete(10, 10, '#c7c3ba');
  const darkMtccRoofMat = pbr.createRoofBallast(8, 8);
  darkMtccRoofMat.color = new THREE.Color('#343a42');

  // Helper: Builds an authentic curved corrugated stainless barrel-vault roof section along Z (for Helmut Jahn's Rowe Village!)
  const addBarrelVaultSection = (xMin: number, xMax: number, zMin: number, zMax: number, baseY: number, archH: number) => {
    const w = xMax - xMin;
    const len = zMax - zMin;
    if (w < 2 || len < 2) return;
    const vaultShape = new THREE.Shape();
    const segs = 16;
    vaultShape.moveTo(-w / 2, 0);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const px = -w / 2 + t * w;
      const py = Math.sin(t * Math.PI) * archH;
      vaultShape.lineTo(px, py);
    }
    vaultShape.lineTo(w / 2, 0);
    vaultShape.closePath();

    const geo = new THREE.ExtrudeGeometry(vaultShape, { depth: len, bevelEnabled: false });
    const mesh = new THREE.Mesh(geo, [mats.steelDark, brushedTubeMat]);
    mesh.position.set((xMin + xMax) / 2, baseY, zMin);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    site.add(mesh);
  };

  for (const b of IIT_DATA.buildings) {
    if (b.style === 'koolhaas-tube') {
      // Iconic Rem Koolhaas / OMA 160 m Corrugated Stainless-Steel Exelon Acoustic Tube wrapping the CTA Green Line!
      const xs = b.poly.map((p) => p[0]);
      const zs = b.poly.map((p) => p[1]);
      const tLen = Math.max(...zs) - Math.min(...zs);
      const tRad = Math.min(7.8, (Math.max(...xs) - Math.min(...xs)) * 0.44);
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(tRad, tRad, tLen, 28, 1, false),
        [brushedTubeMat, mats.darkVoid, mats.darkVoid],
      );
      tube.rotation.x = Math.PI / 2;
      tube.position.set(b.cx, 10.6, b.cz);
      tube.castShadow = true;
      tube.receiveShadow = true;
      tube.name = 'ifc-bldg-Exelon-Tube-OMA';
      site.add(tube);
      continue;
    }

    // Helmut Jahn's State Street Village (Rowe Village North / Middle / South):
    // Real surveyed U-shaped footprints with OPEN RECESSED COURTYARDS + ARCHED CORRUGATED SILVER BARREL-VAULTED ROOFS (`media_1798801373427`)!
    if (b.style === 'jahn-stainless') {
      const xs = b.poly.map((p) => p[0]);
      const zs = b.poly.map((p) => p[1]);
      const xMin = Math.min(...xs);
      const xMax = Math.max(...xs);
      const zMin = Math.min(...zs);
      const zMax = Math.max(...zs);

      // The 3 inner courtyard footprints (`cz = -116.4, -57.8, +1.0`, small 9x14 m squares) are OPEN SKY LIGHT-WELLS!
      if (b.poly.length <= 5 && (Math.abs(b.cz - (-116.4)) < 5 || Math.abs(b.cz - (-57.8)) < 5 || Math.abs(b.cz - 1.0) < 5)) {
        // Low 1-story glass lobby base at bottom of the open light-well courtyard
        extrudeRealIfcBuilding(site, { ...b, minH: 0, h: 3.6 }, facadeMats['jahn-stainless'], mats.darkVoid, mats.steelDark);
        continue;
      }
      // The 2 link bridges (`cz = -87.2, -28.5`) connect the 3 main dorm halls cleanly with curved silver roofs!
      if (b.poly.length <= 5) {
        extrudeRealIfcBuilding(site, { ...b, minH: 0, h: 13.8 }, facadeMats['jahn-stainless'], brushedTubeMat, mats.steelDark);
        addBarrelVaultSection(xMin, xMax, zMin, zMax, 13.8, 2.2);
        continue;
      }

      // Main 5-story U-shaped Rowe Village North/Middle/South halls + split curved stainless barrel vaults preserving open sky courtyards!
      extrudeRealIfcBuilding(site, { ...b, minH: 0, h: 15.6 }, facadeMats['jahn-stainless'], brushedTubeMat, mats.steelDark);
      const midZ = (zMin + zMax) / 2;
      const courtHalfZ = 7.4;
      // North arched wing, South arched wing & full East curved spine vault framing the recessed open courtyard!
      addBarrelVaultSection(xMin, xMax, zMin, midZ - courtHalfZ, 15.6, 3.6);
      addBarrelVaultSection(xMin, xMax, midZ + courtHalfZ, zMax, 15.6, 3.6);
      addBarrelVaultSection(xMax - 6.8, xMax, midZ - courtHalfZ, midZ + courtHalfZ, 15.6, 2.1);
      continue;
    }

    const roofForStyle =
      b.style === 'koolhaas-mtcc' ? darkMtccRoofMat
        : (b.style === 'mies-buff' || b.style === 'chicago-context') ? paleConcreteRoofMat
          : mats.roofBallast;

    const fMat = facadeMats[b.style] ?? facadeMats['chicago-context'];
    extrudeRealIfcBuilding(site, b, fMat, roofForStyle, mats.steelDark);

    // Paul V. Galvin Library (SOM): 6 signature parallel East-West raised skylight/monitor ridges (`media_1798801373427` upper-left!)
    if (b.name === 'Paul Galvin Library') {
      for (let k = 0; k < 6; k++) {
        const mz = -90.0 + k * 14.8;
        addBeveledBox(site, 46.5, 1.35, 3.2, -88.2, b.h + 0.68, mz, paleConcreteRoofMat, { radius: 0.04 });
        addSharpBox(site, 46.6, 0.42, 3.32, -88.2, b.h + 0.36, mz, mats.steelDark, false, false);
      }
    }

    // Tech North (South of Crown Hall): real rooftop HVAC chiller penthouse + TWIN VERTICAL STEEL EXHAUST STACKS (reflected in Crown Hall's glass in `media_1798801451391`!)
    if (b.name === 'Tech North') {
      addBeveledBox(site, 9.2, 2.6, 6.8, -6.5, b.h + 1.3, 73.0, paleConcreteRoofMat, { radius: 0.05 });
      for (const sx of [-11.5, -13.6]) {
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 8.8, 12), mats.steelDark);
        stack.position.set(sx, b.h + 4.4, 71.0);
        stack.castShadow = true;
        site.add(stack);
      }
    }
  }

  // =========================================================================
  // 4) REAL SURVEYED SOUTH STATE ST, PEDESTRIAN WALKWAYS, CONCRETE APRON & SHRUB BEDS
  // =========================================================================
  const sidewalkMat = pbr.createSidewalkConcrete(14, 14, '#d8d4cb');
  const graniteCurbMat = pbr.createGranite(10, 1, '#b8b4ac');
  const asphaltMat = pbr.createAsphalt(3, 24, '#5e636a');
  const neighborGlassMat = pbr.createReflectiveWindowGlass('#1a2a38');
  const tieWoodMat = pbr.createWhiteOak(2, 1, '#6c533c');
  const mulchSoilMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#3b3227', roughness: 0.98 }));
  const roadYellow = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#d7a538', roughness: 0.78 }));
  const roadWhite = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#e2dfd8', roughness: 0.78 }));
  const lampGlow = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#fff4da',
    emissive: new THREE.Color('#ffd082'),
    emissiveIntensity: 1.15,
    roughness: 0.25,
  }));

  // Continuous brushed-concrete perimeter apron hugging Crown Hall + CRISP WIDE EAST-WEST CONCRETE PROMENADE & PERPENDICULAR SOUTH ENTRANCE WALK (`media_1798801460291`, `1470984`)!
  const apronW = 2.4;
  addBeveledBox(site, L + apronW * 2, 0.08, apronW, 0, 0.02, HALF_W + apronW / 2 - 0.15, sidewalkMat, { radius: 0.01, cast: false });
  addBeveledBox(site, L + apronW * 2, 0.08, apronW, 0, 0.02, -HALF_W - apronW / 2 + 0.15, sidewalkMat, { radius: 0.01, cast: false });
  addBeveledBox(site, apronW, 0.08, W + 0.4, HALF_L + apronW / 2 - 0.15, 0.02, 0, sidewalkMat, { radius: 0.01, cast: false });
  addBeveledBox(site, apronW, 0.08, W + 0.4, -HALF_L - apronW / 2 + 0.15, 0.02, 0, sidewalkMat, { radius: 0.01, cast: false });

  // Wide light-grey concrete arrival forecourt right at the base of the lower travertine stairs (Z = 27.6..36.4 m)
  addBeveledBox(site, 28.0, 0.08, 8.8, 0, 0.022, 32.0, sidewalkMat, { radius: 0.012, cast: false });
  // Continuous East-West cross-promenade spanning cleanly across the quad to State St & Dearborn St (`media_1798801460291`, `1470984`)!
  addBeveledBox(site, 92.0, 0.075, 5.2, 2.0, 0.020, 33.4, sidewalkMat, { radius: 0.01, cast: false });
  // Straight perpendicular South Entrance Axis Concrete Walkway cutting clean through sunlit green grass toward Tech North!
  addBeveledBox(site, 4.8, 0.075, 25.0, 0, 0.021, 48.2, sidewalkMat, { radius: 0.01, cast: false });

  // Authentic concrete expansion-joint slab grid across forecourt, cross-promenade & South axis walk
  for (let fx = -39.0; fx <= 42.0; fx += 3.048) {
    addSharpBox(site, 0.016, 0.006, 5.1, fx, 0.060, 33.4, mats.steelDark, false, false);
  }
  for (let fz = 38.0; fz <= 59.5; fz += 2.6) {
    addSharpBox(site, 4.7, 0.006, 0.016, 0, 0.060, fz, mats.steelDark, false, false);
  }
  addSharpBox(site, 0.016, 0.006, 8.6, 0, 0.064, 32.0, mats.steelDark, false, false);
  addSharpBox(site, 27.8, 0.006, 0.016, 0, 0.064, 30.8, mats.steelDark, false, false);

  // Real surveyed OSM concrete campus walkways right around Crown Hall's quad
  for (const fw of IIT_DATA.footways) {
    buildPolylineRibbon(site, fw, 2.8, 0.016, 0.06, sidewalkMat, false);
  }

  // Real South State Street (surveyed corridor X ≈ +57.5 m, running true North–South!)
  addSharpBox(site, 16.0, 0.05, 420, 57.5, -0.012, -25, asphaltMat, false, true);
  addSharpBox(site, 0.15, 0.06, 412, 57.3, -0.004, -25, roadYellow, false, false);
  addSharpBox(site, 0.15, 0.06, 412, 57.7, -0.004, -25, roadYellow, false, false);
  addBeveledBox(site, 0.30, 0.20, 420, 49.4, 0.05, -25, graniteCurbMat, { radius: 0.02 });
  addBeveledBox(site, 0.30, 0.20, 420, 65.6, 0.05, -25, graniteCurbMat, { radius: 0.02 });
  addBeveledBox(site, 3.8, 0.07, 420, 47.4, 0.018, -25, sidewalkMat, { radius: 0.01, cast: false });
  addBeveledBox(site, 3.8, 0.07, 420, 67.6, 0.018, -25, sidewalkMat, { radius: 0.01, cast: false });

  // Real Chicago zebra crosswalks across State St at E. 34th St (Z ≈ +36 m) and W. 33rd St (Z ≈ -158 m)
  for (const cwZ of [36.0, -158.0]) {
    for (let cx = -6.0; cx <= 6.0; cx += 1.4) {
      addSharpBox(site, 0.58, 0.06, 3.0, 57.5 + cx, 0.002, cwZ, roadWhite, false, false);
    }
  }

  // Subtle low architectural groundcover accents tucked beside the terrace root beds (ZERO bulky fake hedge boxes!)
  const shrubLeafTex = pbr.trackTexture(createBotanicalFoliageTexture(4099, { pinnate: false, autumnHint: false }));
  const shrubMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map: shrubLeafTex,
    alphaTest: 0.30,
    side: THREE.DoubleSide,
    color: '#466734',
    roughness: 0.90,
  }));
  const shrubSpots: [number, number, number][] = [];
  // Mulch tree-pit rings around the two iconic low ornamental flanking crabapple/hawthorn trees!
  for (const [mx, mz] of [[-15.2, 24.6], [18.0, 25.4], [-25.5, 22.8], [26.8, 23.2]] as const) {
    const pit = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.04, 16), mulchSoilMat);
    pit.position.set(mx, 0.01, mz);
    pit.receiveShadow = true;
    site.add(pit);
    shrubSpots.push([mx + 0.6, mz - 0.4, 0.55], [mx - 0.5, mz + 0.5, 0.50]);
  }
  // Real Street View low shrubs along Tech North & Siegel Hall foundations
  for (let u = -20; u <= 20; u += 4.5) {
    shrubSpots.push([u, 59.2, 0.95]);
  }
  const shrubInstMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), shrubMat, shrubSpots.length * 2);
  shrubInstMesh.castShadow = true;
  shrubInstMesh.receiveShadow = true;
  const sDummy = new THREE.Object3D();
  let sIdx = 0;
  for (const [x, z, sc] of shrubSpots) {
    for (let k = 0; k < 2; k++) {
      sDummy.position.set(x + (k ? 0.12 : -0.10), sc * 0.40, z + (k ? -0.10 : 0.12));
      sDummy.rotation.set(-0.18, k * Math.PI * 0.52 + (x + z) * 0.7, 0);
      sDummy.scale.set(sc * 1.15, sc * 0.82, 1);
      sDummy.updateMatrix();
      shrubInstMesh.setMatrixAt(sIdx++, sDummy.matrix);
    }
  }
  shrubInstMesh.instanceMatrix.needsUpdate = true;
  site.add(shrubInstMesh);

  // =========================================================================
  // AUTHENTIC CHICAGO STREET VIEW DETAILS (`media_1798801400832`, `media_1798801420878`)
  // =========================================================================
  // Crimson ILLINOIS TECH vertical streetlight pole banners!
  const bannerCv = document.createElement('canvas');
  bannerCv.width = 128;
  bannerCv.height = 256;
  const bCtx = bannerCv.getContext('2d')!;
  bCtx.fillStyle = '#b4232c';
  bCtx.fillRect(0, 0, 128, 256);
  bCtx.fillStyle = '#ffffff';
  bCtx.fillRect(10, 14, 108, 4);
  bCtx.fillRect(10, 238, 108, 4);
  bCtx.save();
  bCtx.translate(64, 128);
  bCtx.rotate(-Math.PI / 2);
  bCtx.font = 'bold 20px sans-serif';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillText('ILLINOIS TECH', 0, 0);
  bCtx.restore();
  const bannerTex = pbr.trackTexture(new THREE.CanvasTexture(bannerCv));
  bannerTex.colorSpace = THREE.SRGBColorSpace;
  const iitBannerMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map: bannerTex,
    roughness: 0.78,
    side: THREE.DoubleSide,
  }));

  // Chicago Streetlamps along both curbs of S. State Street + crimson ILLINOIS TECH pole banners!
  for (let lz = -135; lz <= 135; lz += 28) {
    buildChicagoStreetlamp(site, 48.8, lz, 0, mats.steelDark, lampGlow);
    buildChicagoStreetlamp(site, 66.2, lz + 14, Math.PI, mats.steelDark, lampGlow);
    // Vertical crimson ILLINOIS TECH street banner hanging cleanly off West-side State St poles!
    addSharpBox(site, 0.72, 0.035, 0.035, 48.38, 5.45, lz, mats.steelDark, false, false);
    addSharpBox(site, 0.72, 0.035, 0.035, 48.38, 4.05, lz, mats.steelDark, false, false);
    addSharpBox(site, 0.68, 1.38, 0.02, 48.38, 4.75, lz, iitBannerMat, true, false);
  }

  // IIT Vertical Limestone Campus Wayfinding Monolith Stele (`media_1798801400832` left-center!)
  addBeveledBox(site, 0.62, 2.75, 0.24, 42.4, 1.38, 36.6, mats.concrete, { radius: 0.02 });
  addSharpBox(site, 0.54, 1.45, 0.26, 42.4, 1.48, 36.6, mats.steel, false, false);
  addSharpBox(site, 0.42, 0.36, 0.27, 42.4, 0.92, 36.6, iitBannerMat, false, false);

  // CTA Bus Stop Sign + `ELEVATED / ILLINOIS TECH` Transit Bench on S. State St West Sidewalk (`media_1798801400832`)!
  addSharpBox(site, 0.05, 2.65, 0.05, 48.4, 1.32, 39.2, mats.steelDark);
  addSharpBox(site, 0.46, 0.62, 0.03, 48.4, 2.25, 39.2, pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#1b5da8', roughness: 0.45 })), true, false);
  // Transit bench facing State St
  addBeveledBox(site, 0.56, 0.10, 2.05, 46.8, 0.46, 42.0, mats.concrete, { radius: 0.015 });
  addBeveledBox(site, 0.10, 0.72, 2.05, 46.5, 0.84, 42.0, iitBannerMat, { radius: 0.01 });
  for (const bz of [41.2, 42.8]) {
    addBeveledBox(site, 0.44, 0.44, 0.14, 46.8, 0.22, bz, mats.concrete, { radius: 0.01 });
  }

  // Long monolithic architectural concrete campus benches along South promenade & State St (`media_1798801400832` left!)
  for (const [bx, bz, rotY] of [
    [35.2, 37.5, 0],
    [-16.8, 36.8, 0],
    [16.8, 36.8, 0],
  ] as const) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.44, 0.58), mats.concrete);
    bench.position.set(bx, 0.22, bz);
    bench.rotation.y = rotY;
    bench.castShadow = true;
    bench.receiveShadow = true;
    site.add(bench);
  }

  // Yellow Chicago Pedestrian Crosswalk Sign at S. State St (`media_1798801420878`)
  addSharpBox(site, 0.05, 2.35, 0.05, 48.6, 1.18, 33.0, mats.steelDark);
  addSharpBox(site, 0.62, 0.54, 0.03, 48.6, 1.98, 33.0, pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#e6c62f', roughness: 0.55 })));

  // Subtle architectural scale sedans cruising South State St
  const carSlate = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#39414a', roughness: 0.28, metalness: 0.55 }));
  const carSilver = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9ea5ac', roughness: 0.25, metalness: 0.65 }));
  const carGraphite = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#24282e', roughness: 0.30, metalness: 0.52 }));
  const tireMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#17191c', roughness: 0.90 }));

  buildArchitecturalSedan(site, 53.2, 24.0, 0, carSlate, neighborGlassMat, tireMat, mats.chrome);
  buildArchitecturalSedan(site, 53.2, -32.0, 0, carSilver, neighborGlassMat, tireMat, mats.chrome);
  buildArchitecturalSedan(site, 61.6, 4.0, Math.PI, carGraphite, neighborGlassMat, tireMat, mats.chrome);
  buildArchitecturalSedan(site, 61.6, -72.0, Math.PI, carSilver, neighborGlassMat, tireMat, mats.chrome);

  // =========================================================================
  // 5) REAL SURVEYED CTA GREEN LINE ELEVATED VIADUCT (X = +115.0 m, BEHIND ROWE VILLAGE!)
  // =========================================================================
  buildChicagoElViaduct(site, {
    x: 115.0,
    zMin: -210,
    zMax: 195,
    steelMat: mats.steel,
    steelDarkMat: mats.steelDark,
    concreteMat: mats.concrete,
    woodMat: tieWoodMat,
    chromeMat: mats.chrome,
    glassMat: neighborGlassMat,
    glowMat: lampGlow,
  });

  // =========================================================================
  // 6) LUSH REAL CHICAGO CAMPUS TREE CANOPY (`media_1798801373427`, `1400832`, `1420878`, `1460291`, `1470984`)
  // =========================================================================
  const treeSpecs: TreeSpec[] = [];

  // A) ICONIC PAIR OF LOW SCULPTURAL ORNAMENTAL TREES FLANKING CROWN HALL'S HOVERING TERRACE (visible in ALL 4 real photos, keeping stairs & twin doors 100% clear!)
  treeSpecs.push(
    { x: -15.2, z: 24.6, height: 5.4, spread: 4.8, seed: 195601 },
    { x: 18.0, z: 25.4, height: 5.0, spread: 4.4, seed: 195602 },
  );

  // B) Real surveyed GIS trees from OSM (`natural=tree`) — keeping Hero camera [24.5, 3.2, 42.0] -> [-1.5, 4.1, 8.0] clear!
  IIT_DATA.trees.forEach(([tx, tz], idx) => {
    if (Math.hypot(tx - (-40.5), tz - 24.8) < 6.5) return;        // keep Serrated Corner camera 03 unobstructed
    if (Math.hypot(tx - 24.5, tz - 42.0) < 9.5) return;           // keep Hero camera 01 unobstructed
    if (tx > -18.0 && tx < 24.0 && tz > 17.5 && tz < 44.0) return; // keep central South entrance & Hero vista clean!
    treeSpecs.push({
      x: tx,
      z: tz,
      height: 12.2 + ((idx * 7) % 5) * 1.15,
      spread: 8.2 + ((idx * 5) % 4) * 0.85,
      seed: 1200 + idx * 17,
    });
  });

  // C) LUSH CONTINUOUS CHICAGO AMERICAN ELM & HONEY LOCUST CANOPY MATCHING GOOGLE EARTH (`media_1798801373427`)!
  const campusGroves: [number, number, number, number, number][] = [
    // Continuous West-side South State Street mature boulevard allee (`X ≈ 42..44 m`)
    [42.5, -148, 15.6, 10.2, 2001], [42.0, -126, 16.2, 10.8, 2002], [42.8, -104, 15.4, 10.0, 2003],
    [41.8, -82, 16.5, 11.2, 2004], [42.6, -60, 15.8, 10.4, 2005], [41.5, -38, 16.4, 10.8, 2006],
    [42.2, -16, 15.8, 10.5, 2007], [42.0, 6, 16.0, 10.6, 2008], [41.6, 24, 15.2, 9.8, 2009],
    [43.5, 44, 14.8, 9.6, 2010], [43.0, 64, 15.5, 10.0, 2011], [43.2, 86, 15.0, 9.8, 2012],
    // Continuous East-side South State Street allee in front of Helmut Jahn's Rowe Village (`X ≈ 71..73 m`)
    [71.8, -140, 14.8, 9.4, 2021], [72.0, -116, 15.4, 9.8, 2022], [71.5, -92, 14.6, 9.2, 2023],
    [72.2, -68, 15.2, 9.6, 2024], [71.6, -44, 14.8, 9.4, 2025], [72.0, -20, 15.6, 9.8, 2026],
    [71.4, 4, 14.8, 9.2, 2027], [71.8, 28, 14.6, 9.4, 2028], [72.2, 56, 15.0, 9.6, 2029],
    // Dense Alfred Caldwell tree canopy framing the North lawn meadow between Crown Hall & Siegel Hall (`media_1798801373427`!)
    [29.0, -34, 15.8, 10.6, 2041], [27.5, -56, 16.0, 10.8, 2042], [28.5, -78, 15.6, 10.4, 2043],
    [27.0, -102, 16.2, 10.6, 2044], [26.0, -126, 15.4, 10.2, 2045], [24.5, -148, 15.0, 9.8, 2046],
    [-8.5, -52, 15.2, 10.0, 2047], [-11.0, -72, 15.6, 10.4, 2048], [6.5, -128, 14.8, 9.6, 2049],
    // Dense mature park groves South-East & South-West flanking Tech North & framing Crown Hall's South quad!
    [25.5, 48, 15.4, 10.2, 2061], [15.0, 48, 14.4, 9.4, 2062], [33.5, 52, 15.8, 10.4, 2063],
    [-19.5, 45, 15.2, 10.0, 2064], [-31.5, 44, 15.8, 10.4, 2065], [-39.0, 32, 14.8, 9.6, 2066],
    [-46.5, 18, 15.6, 10.2, 2067], [-46.0, -4, 15.2, 9.8, 2068], [-45.5, -26, 15.8, 10.4, 2069],
    // Courtyard trees visibly peeking through Helmut Jahn's open Rowe Village sky courts (`media_1798801373427`!)
    [86.5, -116.4, 12.8, 7.6, 2081], [86.8, -57.8, 13.2, 7.8, 2082], [87.2, 1.0, 12.6, 7.4, 2083],
    // West quad framing around Galvin Library & Chemistry Research
    [-60.0, 26, 15.0, 9.8, 2091], [-78.0, 22, 14.6, 9.6, 2092], [-56.0, -24, 15.2, 10.0, 2093],
    [-122.0, -42, 15.4, 10.0, 2094], [-122.0, -72, 15.8, 10.2, 2095],
  ];

  for (const [ex, ez, eh, esp, sd] of campusGroves) {
    const tooClose = treeSpecs.some((t) => Math.hypot(t.x - ex, t.z - ez) < 6.8);
    if (!tooClose) treeSpecs.push({ x: ex, z: ez, height: eh, spread: esp, seed: sd });
  }

  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const leafTex = pbr.trackTexture(createBotanicalFoliageTexture(1956, { pinnate: true, autumnHint: true }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, leafTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { lawnMesh, leafInstMesh, shrubInstMesh };
}

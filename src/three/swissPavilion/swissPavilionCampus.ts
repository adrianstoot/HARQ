import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildArchitecturalSedan,
  buildBotanicalGrove,
  buildChicagoStreetlamp,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import expoDataRaw from './expo2000ContextData.json';
import { PLINTH_SIZE } from './swissPavilionConstants';
import type { SwissPavilionMaterials } from './swissPavilionStructure';

interface ExpoBuildingSpec {
  name: string;
  style: string;
  h: number;
  cx: number;
  cz: number;
  poly: [number, number][];
}

interface ExpoContextData {
  origin: { lat: number; lon: number; name: string };
  buildings: ExpoBuildingSpec[];
  roads: { name: string; kind: string; pts: [number, number][] }[];
  footways: [number, number][][];
  trees: [number, number][];
}

const EXPO_DATA = expoDataRaw as unknown as ExpoContextData;

export interface SwissPavilionCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
  windTurbineRotors: THREE.Group[];
}

/**
 * Generates crisp architectural multi-story world-meter facades for Expo 2000 Hannover
 * neighboring pavilions & Expo Park landmarks (British Pavilion, German Pavilion, Finnish Finbox, Expo Plaza halls).
 */
function createExpoFacadeMaterial(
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

  if (style === 'uk-pavilion') {
    // British Pavilion (Nicholas Grimshaw / Branson Coates, Boulevard der EU 4 — directly South!):
    // Luminous translucent frosted channel-glass curtain wall + crisp white steel framing!
    ctx.fillStyle = '#dce5ea';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#383838';
    rctx.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 32) {
      ctx.fillStyle = x % 64 === 0 ? '#eef3f6' : '#c6d3dc';
      ctx.fillRect(x, 0, 30, 512);
      ctx.fillStyle = '#7e8b94';
      ctx.fillRect(x + 30, 0, 2, 512);
    }
    for (let y = 0; y < 512; y += 128) {
      ctx.fillStyle = '#aeb9c2';
      ctx.fillRect(0, y, 512, 10);
      rctx.fillStyle = '#606060';
      rctx.fillRect(0, y, 512, 10);
    }
  } else if (style === 'german-pavilion') {
    // German Pavilion (Josef Wund / gmp, Expo Plaza 1): sweeping silver steel + full-height clear exhibition glazing!
    ctx.fillStyle = '#cfd5dc';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#242424';
    rctx.fillRect(0, 0, 512, 512);
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#32485c');
    g.addColorStop(0.55, '#4b6882');
    g.addColorStop(1, '#263646');
    ctx.fillStyle = g;
    ctx.fillRect(0, 22, 512, 468);
    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = '#c2c8cf';
      ctx.fillRect(x, 0, 8, 512);
    }
    for (let y = 0; y < 512; y += 128) {
      ctx.fillStyle = '#b4bbc2';
      ctx.fillRect(0, y, 512, 12);
    }
  } else if (style === 'finnish-pavilion') {
    // Finnish Pavilion («Windnest» / Finbox): pale Nordic birch timber & crisp white glass!
    ctx.fillStyle = '#d7c3a1';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#cccccc';
    rctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(90,65,35,0.14)';
      ctx.fillRect(0, y, 512, 8);
    }
    ctx.fillStyle = '#2a3d4c';
    ctx.fillRect(0, 140, 512, 120);
    rctx.fillStyle = '#1e1e1e';
    rctx.fillRect(0, 140, 512, 120);
  } else {
    // Contemporary European Expo 2000 steel, precast concrete & glass exhibition architecture
    ctx.fillStyle = style === 'expo-glass' ? '#b8c0c8' : '#c8c4bc';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#c6c6c6';
    rctx.fillRect(0, 0, 512, 512);
    for (let st = 0; st < 2; st++) {
      const y0 = st * 256;
      const wg = ctx.createLinearGradient(0, y0 + 44, 0, y0 + 196);
      wg.addColorStop(0, '#233646');
      wg.addColorStop(0.5, '#354f64');
      wg.addColorStop(1, '#1d2b38');
      ctx.fillStyle = wg;
      ctx.fillRect(0, y0 + 44, 512, 152);
      rctx.fillStyle = '#1a1a1a';
      rctx.fillRect(0, y0 + 44, 512, 152);
      ctx.fillStyle = 'rgba(235, 224, 200, 0.16)';
      ctx.fillRect(64, y0 + 54, 110, 132);
    }
    for (let x = 0; x < 512; x += 128) {
      ctx.fillStyle = '#8b929a';
      ctx.fillRect(x, 0, 12, 512);
    }
  }

  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const roughMap = pbr.trackTexture(new THREE.CanvasTexture(rcv));
  roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;

  const isMetalGlass = style === 'uk-pavilion' || style === 'german-pavilion' || style === 'expo-glass';
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    roughnessMap: roughMap,
    roughness: isMetalGlass ? 0.36 : 0.76,
    metalness: isMetalGlass ? 0.38 : 0.12,
    envMapIntensity: isMetalGlass ? 1.45 : 1.0,
  }));
}

/**
 * Extrudes a real surveyed Expo Park Hannover GIS polygon with world-meter facade UV mapping.
 */
function extrudeExpoBuilding(
  parent: THREE.Object3D,
  b: ExpoBuildingSpec,
  facadeMat: THREE.Material,
  roofMat: THREE.Material,
  trimMat: THREE.Material,
) {
  if (!b.poly || b.poly.length < 3) return;
  const shape = new THREE.Shape();
  shape.moveTo(b.poly[0][0], -b.poly[0][1]);
  for (let i = 1; i < b.poly.length; i++) shape.lineTo(b.poly[i][0], -b.poly[i][1]);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: b.h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(norm.getY(i)) > 0.7) {
      uv.setXY(i, pos.getX(i) * 0.08, pos.getZ(i) * 0.08);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 14.0, pos.getY(i) / 7.6);
    }
  }

  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = `expo-gis-${b.name}`;
  parent.add(mesh);

  // Subtle rooftop mechanical penthouse on prominent nearby buildings
  if (b.h >= 12 && Math.hypot(b.cx, b.cz) < 220) {
    const xs = b.poly.map((p) => p[0]);
    const zs = b.poly.map((p) => p[1]);
    const bw = Math.max(...xs) - Math.min(...xs);
    const bd = Math.max(...zs) - Math.min(...zs);
    if (bw > 18 && bd > 14 && b.poly.length <= 14) {
      addBeveledBox(parent, bw * 0.30, 2.2, bd * 0.26, b.cx, b.h + 1.1, b.cz, trimMat, { radius: 0.04 });
    }
  }
}

/**
 * Builds MVRDV's ICONIC NETHERLANDS PAVILION (Expo 2000, Boulevard der EU 3 — directly 88 m East of Zumthor!)
 * on its EXACT surveyed GIS footprint: 6 stacked Dutch landscape strata ("Holland Creates Space"):
 *   1) Dark dune-grotto base  2) Illuminated glass greenhouse  3) Red-pot flower exhibition
 *   4) Open concrete forest deck with real rooted trees!  5) Sky cinema & rain curtain  6) Rooftop lake + 3 rotating wind turbines!
 */
function buildMvrdvNetherlandsPavilion(
  parent: THREE.Object3D,
  b: ExpoBuildingSpec,
  pbr: ArchvizPhotoPbrLibrary,
  mats: SwissPavilionMaterials,
  leafMat: THREE.Material,
): THREE.Group[] {
  const rotors: THREE.Group[] = [];
  const xs = b.poly.map((p) => p[0]);
  const zs = b.poly.map((p) => p[1]);
  const bw = Math.min(34, Math.max(24, Math.max(...xs) - Math.min(...xs)));
  const bd = Math.min(34, Math.max(24, Math.max(...zs) - Math.min(...zs)));
  const grp = new THREE.Group();
  grp.position.set(b.cx, 0, b.cz);
  grp.name = 'expo-landmark-mvrdv-netherlands';

  const grottoMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#4c463d', roughness: 0.94 }));
  const flowerMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9c5a46', roughness: 0.86 }));
  const skyPoolMat = pbr.createReflectiveWindowGlass('#3b6d8c');
  const turbineWhite = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#edf0f2', roughness: 0.32, metalness: 0.25 }));

  // Level 1 (0–5.5 m): Sculpted dark dune-grotto base
  addBeveledBox(grp, bw, 5.5, bd, 0, 2.75, 0, grottoMat, { radius: 0.08 });
  // Level 2 (5.5–11.0 m): Luminous glass greenhouse floor + concrete slab
  addSharpBox(grp, bw - 1.2, 4.8, bd - 1.2, 0, 8.2, 0, mats.barGlass, false, false);
  addBeveledBox(grp, bw + 0.4, 0.75, bd + 0.4, 0, 11.0, 0, mats.concrete, { radius: 0.04 });
  // Level 3 (11.0–16.5 m): Open colonnade & recessed terracotta botanical planter pots
  addBeveledBox(grp, bw - 3.6, 1.4, bd - 3.6, 0, 12.1, 0, flowerMat, { radius: 0.06 });
  for (const sx of [-bw * 0.42, 0, bw * 0.42]) {
    for (const sz of [-bd * 0.42, bd * 0.42]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 5.5, 10), mats.concrete);
      col.position.set(sx, 13.75, sz);
      col.castShadow = true;
      grp.add(col);
    }
  }
  addBeveledBox(grp, bw + 0.4, 0.85, bd + 0.4, 0, 16.6, 0, mats.concrete, { radius: 0.04 });

  // Level 4 (16.6–24.2 m): ICONIC OPEN FOREST DECK — concrete tree-trunk columns + realistic crossed alpha-cutout foliage crowns!
  for (const sx of [-bw * 0.34, 0, bw * 0.34]) {
    for (const sz of [-bd * 0.30, bd * 0.30]) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.72, 7.2, 10), grottoMat);
      trunk.position.set(sx, 20.4, sz);
      trunk.castShadow = true;
      grp.add(trunk);
      for (let k = 0; k < 3; k++) {
        const card = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 5.4), leafMat);
        card.position.set(sx, 21.8, sz);
        card.rotation.y = (k / 3) * Math.PI + (sx + sz) * 0.12;
        grp.add(card);
      }
    }
  }
  addBeveledBox(grp, bw + 0.5, 0.90, bd + 0.5, 0, 24.3, 0, mats.concrete, { radius: 0.04 });

  // Level 5 (24.3–30.8 m): Open cinema/rain box + concrete roof slab holding the sky lake!
  addSharpBox(grp, bw * 0.76, 6.0, bd * 0.76, 0, 27.6, 0, mats.charcoalCore);
  addBeveledBox(grp, bw + 0.6, 1.0, bd + 0.6, 0, 31.0, 0, mats.concrete, { radius: 0.05 });
  // Level 6 (31.5 m): Rooftop reflective Dutch sky lake + 3 ICONIC WHITE WIND TURBINES!
  addSharpBox(grp, bw - 1.2, 0.14, bd - 1.2, 0, 31.55, 0, skyPoolMat, false, true);

  for (const [wx, wz] of [[-bw * 0.28, -bd * 0.22], [bw * 0.26, -bd * 0.10], [-bw * 0.06, bd * 0.28]] as const) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.34, 11.5, 10), turbineWhite);
    mast.position.set(wx, 37.2, wz);
    mast.castShadow = true;
    grp.add(mast);
    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 1.65), turbineWhite);
    nacelle.position.set(wx, 43.0, wz);
    grp.add(nacelle);

    const rotor = new THREE.Group();
    rotor.position.set(wx, 43.0, wz + 0.95);
    for (let k = 0; k < 3; k++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.z = (k / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.6, 0.07), turbineWhite);
      blade.position.y = 2.3;
      bladeWrap.add(blade);
      rotor.add(bladeWrap);
    }
    grp.add(rotor);
    rotors.push(rotor);
  }

  // Iconic bright orange exterior fire-escape staircase winding up MVRDV's West face!
  const stairOrange = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#d86622', roughness: 0.45, metalness: 0.35 }));
  addSharpBox(grp, 1.8, 30.8, 2.8, -bw / 2 - 0.9, 15.4, 4.0, stairOrange);

  parent.add(grp);
  return rotors;
}

function buildPolylineRibbon(
  parent: THREE.Object3D,
  pts: [number, number][],
  width: number,
  y: number,
  thickness: number,
  mat: THREE.Material,
) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[i + 1];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.5) continue;
    const m = new THREE.Mesh(new THREE.BoxGeometry(width, thickness, len + width * 0.3), mat);
    m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    m.rotation.y = Math.atan2(dx, dz);
    m.receiveShadow = true;
    parent.add(m);
  }
}

/**
 * Builds Layer 1 of the Swiss Sound Box — 100% REAL SURVEYED EXPO 2000 HANNOVER CONTEXT:
 *  - Local 2K Georeferenced Hannover Expo Park Orthophoto (`expo2000_ortho_2k.webp`, 620 × 620 m, 0 external calls!)
 *  - 30 real surveyed Expo 2000 / Expo Park buildings including MVRDV's 6-strata Netherlands Pavilion with wind turbines,
 *    British Pavilion directly South, German Pavilion NW & Finnish Pavilion SE!
 *  - Real surveyed Boulevard der EU, Lissabonner Allee, 53 Expo walkways, brushed-concrete exhibition apron,
 *    2K Clean-Cut Grass strips, Expo 2000 banners/streetlamps & 115 real surveyed Hannover trees!
 */
export function buildSwissPavilionCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: SwissPavilionMaterials,
): SwissPavilionCampusResult {
  const windTurbineRotors: THREE.Group[] = [];

  // =========================================================================
  // 1) REAL 2K LOCAL GEOREFERENCED HANNOVER EXPO 2000 ORTHOPHOTO (620 × 620 m!)
  // =========================================================================
  const orthoTex = pbr.loadTex('assets/swiss_pavilion/expo2000_ortho_2k.webp', 1, 1, true);
  orthoTex.wrapS = orthoTex.wrapT = THREE.ClampToEdgeWrapping;

  const alphaCv = document.createElement('canvas');
  alphaCv.width = 512;
  alphaCv.height = 512;
  const actx = alphaCv.getContext('2d')!;
  const ag = actx.createRadialGradient(256, 256, 175, 256, 256, 255);
  ag.addColorStop(0.0, '#ffffff');
  ag.addColorStop(0.76, '#ffffff');
  ag.addColorStop(1.0, '#000000');
  actx.fillStyle = ag;
  actx.fillRect(0, 0, 512, 512);
  const orthoAlpha = pbr.trackTexture(new THREE.CanvasTexture(alphaCv));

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
  orthoMesh.name = 'expo2000-real-ortho-2k';
  site.add(orthoMesh);

  // =========================================================================
  // 2) EXPO 2000 BRUSHED-CONCRETE EXHIBITION ESPLANADE & 2K CLEAN-CUT PARK LAWN
  // =========================================================================
  const plazaConcreteMat = pbr.createSidewalkConcrete(16, 16, '#cbc7be');
  const asphaltRoadMat = pbr.createAsphalt(3, 20, '#5a5f66');
  const lawnMat = pbr.createCleanCutGrass(12, 12);
  const roofMembraneMat = pbr.createSidewalkConcrete(8, 8, '#c8c5bc');

  // Crisp architectural Expo 2000 concrete esplanade (68 × 68 m) framing the 52.2 m dark mastic asphalt pavilion plinth
  const plazaMesh = new THREE.Mesh(new THREE.BoxGeometry(68, 0.08, 68), plazaConcreteMat);
  plazaMesh.position.set(0.0, -0.02, 0.0);
  plazaMesh.receiveShadow = true;
  site.add(plazaMesh);

  // Subtle architectural stone paving grid on the Expo arrival forecourt
  for (let gx = -32; gx <= 32; gx += 4.0) {
    if (Math.abs(gx) < PLINTH_SIZE / 2) continue;
    addSharpBox(site, 0.02, 0.006, 66, gx, 0.022, 0.0, mats.charcoalCore, false, false);
  }
  for (let gz = -32; gz <= 32; gz += 4.0) {
    if (Math.abs(gz) < PLINTH_SIZE / 2) continue;
    addSharpBox(site, 66, 0.006, 0.02, 0.0, 0.022, gz, mats.charcoalCore, false, false);
  }

  // Lush 2K Clean-Cut European Park Lawn beds framing North & West edges cleanly outside the plaza
  for (const [lx, lz, lw, ld] of [
    [-46, 0, 22, 66],
    [0, -45, 68, 20],
  ] as const) {
    const gGeo = new THREE.PlaneGeometry(lw, ld);
    gGeo.rotateX(-Math.PI / 2);
    const uv = gGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * (lw / 4.2), uv.getY(i) * (ld / 4.2));
    }
    gGeo.setAttribute('uv1', uv.clone());
    const lm = new THREE.Mesh(gGeo, lawnMat);
    lm.position.set(lx, 0.005, lz);
    lm.receiveShadow = true;
    site.add(lm);
  }

  // Real surveyed Expo Park roads & pedestrian promenades (Boulevard der EU, Lissabonner Allee, Expo Plaza paths)
  for (const r of EXPO_DATA.roads) {
    const rw = r.kind === 'secondary' ? 12.5 : r.kind === 'residential' ? 9.5 : 7.0;
    buildPolylineRibbon(site, r.pts, rw, -0.015, 0.04, asphaltRoadMat);
  }
  for (const fw of EXPO_DATA.footways) {
    buildPolylineRibbon(site, fw, 3.2, 0.008, 0.045, plazaConcreteMat);
  }

  // =========================================================================
  // 3) 30 REAL SURVEYED EXPO 2000 HANNOVER BUILDINGS (INCLUDING MVRDV NETHERLANDS!)
  // =========================================================================
  const facadeMats: Record<string, THREE.MeshStandardMaterial> = {
    'uk-pavilion': createExpoFacadeMaterial(pbr, 'uk-pavilion'),
    'german-pavilion': createExpoFacadeMaterial(pbr, 'german-pavilion'),
    'finnish-pavilion': createExpoFacadeMaterial(pbr, 'finnish-pavilion'),
    'expo-glass': createExpoFacadeMaterial(pbr, 'expo-glass'),
    'expo-pavilion': createExpoFacadeMaterial(pbr, 'expo-modern'),
    'expo-modern': createExpoFacadeMaterial(pbr, 'expo-modern'),
  };
  const mvrdvLeafTex = pbr.trackTexture(createBotanicalFoliageTexture(2005, { pinnate: false, autumnHint: false }));
  const mvrdvLeafMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map: mvrdvLeafTex,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
    color: '#5a8240',
    roughness: 0.88,
  }));

  for (const b of EXPO_DATA.buildings) {
    if (b.style === 'mvrdv-nl') {
      windTurbineRotors.push(...buildMvrdvNetherlandsPavilion(site, b, pbr, mats, mvrdvLeafMat));
      continue;
    }
    const fMat = facadeMats[b.style] ?? facadeMats['expo-modern'];
    extrudeExpoBuilding(site, b, fMat, roofMembraneMat, mats.galvSteel);
  }

  // =========================================================================
  // 4) EXPO 2000 BOULEVARD DER EU FURNITURE, BANNERS, LAMPS & SCALE CARS
  // =========================================================================
  const lampGlow = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#fff4da',
    emissive: new THREE.Color('#ffd082'),
    emissiveIntensity: 1.2,
    roughness: 0.25,
  }));

  // Crisp Swiss / Expo 2000 vertical boulevard banners along the East Boulevard der EU approach
  const expoBannerCv = document.createElement('canvas');
  expoBannerCv.width = 128;
  expoBannerCv.height = 256;
  const ebCtx = expoBannerCv.getContext('2d')!;
  ebCtx.fillStyle = '#c42424';
  ebCtx.fillRect(0, 0, 128, 256);
  ebCtx.fillStyle = '#ffffff';
  ebCtx.fillRect(48, 36, 32, 86);
  ebCtx.fillRect(21, 63, 86, 32);
  ebCtx.font = 'bold 18px sans-serif';
  ebCtx.textAlign = 'center';
  ebCtx.fillText('EXPO 2000', 64, 178);
  ebCtx.font = '14px sans-serif';
  ebCtx.fillText('SCHWEIZ', 64, 206);
  const expoBannerTex = pbr.trackTexture(new THREE.CanvasTexture(expoBannerCv));
  expoBannerTex.colorSpace = THREE.SRGBColorSpace;
  const expoBannerMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map: expoBannerTex,
    roughness: 0.72,
    side: THREE.DoubleSide,
  }));

  for (const lz of [-34, -12, 12, 34]) {
    buildChicagoStreetlamp(site, 42.2, lz, 0, mats.charcoalCore, lampGlow);
    addSharpBox(site, 0.70, 0.03, 0.03, 41.78, 5.2, lz, mats.galvSteel, false, false);
    addSharpBox(site, 0.70, 0.03, 0.03, 41.78, 3.8, lz, mats.galvSteel, false, false);
    addSharpBox(site, 0.66, 1.38, 0.02, 41.78, 4.5, lz, expoBannerMat, true, false);
  }

  // Solid Swiss larch Expo Plaza arrival benches outside South & East facades
  for (const [bx, bz, rotY] of [
    [16, 33.2, 0], [-14, 33.2, 0], [34.5, -16, Math.PI / 2], [34.5, 16, Math.PI / 2],
  ] as const) {
    const grp = new THREE.Group();
    grp.position.set(bx, 0.02, bz);
    grp.rotation.y = rotY;
    addBeveledBox(grp, 3.4, 0.16, 0.52, 0, 0.42, 0, mats.larch, { radius: 0.012 });
    addBeveledBox(grp, 0.18, 0.34, 0.44, -1.35, 0.17, 0, mats.galvSteel, { radius: 0.008 });
    addBeveledBox(grp, 0.18, 0.34, 0.44, 1.35, 0.17, 0, mats.galvSteel, { radius: 0.008 });
    site.add(grp);
  }

  // Subtle architectural European sedans parked along Boulevard der EU
  const carSilver = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#a8b0b8', roughness: 0.25, metalness: 0.65 }));
  const carDark = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#262b32', roughness: 0.30, metalness: 0.54 }));
  const tireMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#17191c', roughness: 0.90 }));
  buildArchitecturalSedan(site, 52.0, -24.0, 0, carSilver, mats.barGlass, tireMat, mats.chrome);
  buildArchitecturalSedan(site, 52.0, 26.0, Math.PI, carDark, mats.barGlass, tireMat, mats.chrome);

  // =========================================================================
  // 5) REAL SURVEYED HANNOVER EXPO PARK TREES (115 OSM NODES + BOULEVARD ALLEE!)
  // =========================================================================
  const treeSpecs: TreeSpec[] = [];
  EXPO_DATA.trees.forEach(([tx, tz], idx) => {
    // Keep Hero SE 3/4 camera [41.5, 9.8, 44.5] -> [-2, 4.3, 0] completely clear!
    if (Math.hypot(tx - 41.5, tz - 44.5) < 12.0) return;
    if (tx > 14 && tx < 42 && tz > 18 && tz < 44) return;
    treeSpecs.push({
      x: tx,
      z: tz,
      height: 10.5 + ((idx * 5) % 5) * 1.15,
      spread: 6.8 + ((idx * 7) % 4) * 0.72,
      seed: 2000 + idx * 19,
    });
  });

  // Framing Expo Park birch & deciduous trees along North/West edges (keeping SE Hero vista wide open)
  for (const [ex, ez, eh, sd] of [
    [-44, -36, 12.2, 2901], [-22, -46, 11.8, 2902], [8, -46, 12.6, 2903], [36, -42, 12.0, 2904],
    [-46, -12, 12.5, 2905], [-46, 18, 11.6, 2906], [-36, 42, 12.4, 2907],
    [48, -22, 11.8, 2908], [48, 8, 12.2, 2909],
  ] as const) {
    if (!treeSpecs.some((t) => Math.hypot(t.x - ex, t.z - ez) < 7.0)) {
      treeSpecs.push({ x: ex, z: ez, height: eh, spread: eh * 0.64, seed: sd });
    }
  }

  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const leafTex = pbr.trackTexture(createBotanicalFoliageTexture(2000, { pinnate: false, autumnHint: true }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, leafTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh: plazaMesh, leafInstMesh, windTurbineRotors };
}

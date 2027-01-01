import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addSharpBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import lafayetteDataRaw from './lafayetteContextData.json';
import type { LafayetteMaterials } from './lafayetteStructure';

interface DetroitBldg {
  n: string;
  h: number;
  r: 'mies_tower' | 'mies_townhouse';
  p: [number, number][];
}

interface LafayetteData {
  groundSizeM: number;
  buildings: DetroitBldg[];
}

const DET_DATA = lafayetteDataRaw as unknown as LafayetteData;

export interface LafayetteCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

/** Authentic Neighboring Lafayette Park Towers & Mies Low-Rise Townhouse Facades */
function createDetroitFacade(pbr: ArchvizPhotoPbrLibrary, role: DetroitBldg['r']): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  if (role === 'mies_tower') {
    // Neighboring Lafayette Towers East & West (Mies silver aluminum & glass!)
    ctx.fillStyle = '#aeb6be';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#282828';
    rctx.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 4; row++) {
      const y = row * 128;
      ctx.fillStyle = '#bfc6cd';
      ctx.fillRect(0, y, 512, 34);
      ctx.fillStyle = '#3c4e5c';
      ctx.fillRect(0, y + 34, 512, 90);
      ctx.fillStyle = 'rgba(208,225,238,0.20)';
      ctx.fillRect(0, y + 38, 512, 28);
      ctx.fillStyle = '#cfd5dc';
      for (let x = 0; x < 512; x += 64) ctx.fillRect(x, y, 5, 128);
    }
  } else {
    // Surrounding Lafayette Park low-rise buff-brick & black-steel townhouses
    ctx.fillStyle = '#b99c7c';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#dcdcdc';
    rctx.fillRect(0, 0, 512, 512);
    for (const ry of [60, 290]) {
      ctx.fillStyle = '#24303a';
      ctx.fillRect(18, ry, 476, 152);
      ctx.fillStyle = '#1b1d22';
      for (let x = 18; x <= 494; x += 95) ctx.fillRect(x, ry, 8, 152);
      rctx.fillStyle = '#222222';
      rctx.fillRect(18, ry, 476, 152);
    }
  }

  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const roughMap = pbr.trackTexture(new THREE.CanvasTexture(rcv));
  roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;

  const isTower = role === 'mies_tower';
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    roughnessMap: roughMap,
    roughness: isTower ? 0.30 : 0.78,
    metalness: isTower ? 0.48 : 0.06,
    envMapIntensity: isTower ? 1.45 : 0.55,
  }));
}

function extrudeDetroitBldg(
  parent: THREE.Object3D,
  b: DetroitBldg,
  facadeMat: THREE.Material,
  roofMat: THREE.Material,
) {
  if (!b.p || b.p.length < 3) return;
  const shape = new THREE.Shape();
  shape.moveTo(b.p[0][0], -b.p[0][1]);
  for (let i = 1; i < b.p.length; i++) shape.lineTo(b.p[i][0], -b.p[i][1]);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: b.h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  const tileH = b.r === 'mies_tower' ? 12.8 : 6.4;
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(norm.getY(i)) > 0.7) {
      uv.setXY(i, pos.getX(i) * 0.05, pos.getZ(i) * 0.05);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 16.0, pos.getY(i) / tileH);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of Lafayette Park, Detroit — ALFRED CALDWELL'S PRAIRIE PARK & REAL DETROIT GIS:
 *  - Local 2K Georeferenced Detroit Lafayette Park Orthophoto (`lafayette_ortho_2k.webp`, 440 × 440 m, 0.00° locked!)
 *  - Non-overlapping 2K `clean_cut_grass` prairie meadow plates cleanly framing the recessed -1.25 m sunken parking court!
 *  - Perimeter Detroit asphalt streets (E Lafayette, Rivard, Orleans, Antietam)
 *  - 35 Real Surveyed Detroit Lafayette Park GIS Context Buildings
 *  - Alfred Caldwell Pinnate Honey-Locust Botanical Groves (`buildBotanicalGrove`) strictly cleared from ALL buildings & cameras!
 */
export function buildLafayetteCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: LafayetteMaterials,
): LafayetteCampusResult {
  // 1) Local 2K Georeferenced Detroit Lafayette Park Orthophoto (440 × 440 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/lafayettePark/lafayette_ortho_2k.webp', 1, 1, true);
  orthoTex.wrapS = orthoTex.wrapT = THREE.ClampToEdgeWrapping;

  const alphaCv = document.createElement('canvas');
  alphaCv.width = 512;
  alphaCv.height = 512;
  const actx = alphaCv.getContext('2d')!;
  const ag = actx.createRadialGradient(256, 256, 178, 256, 256, 255);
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
    roughness: 0.92,
    metalness: 0.0,
  }));
  const orthoSize = DET_DATA.groundSizeM || 440;
  // Place orthophoto slightly below the sunken parking pit floor (-1.42 m) ONLY under the pit, or build a crisp superblock lawn at y = -0.02!
  // Better: place orthophoto OUTSIDE the sunken pit by keeping orthophoto at y = -0.05 and cutting a clean dark-shadow well with concrete walls + recessed asphalt!
  // Wait: if orthophoto sits at y = -0.05, it would cut across the sunken pit at y = -1.25!
  // Solution: place orthophoto cleanly as 4 non-overlapping UV-mapped tiles? Even simpler: keep orthoMesh at y = -1.42 around the center? No, a 4-strip UV-mapped quad with exact hole over X∈[46,66], Z∈[-32,16] takes 10 lines and leaves the sunken -1.25 m parking court 100% OPEN TO THE SKY!!
  const orthoShape = new THREE.Shape();
  const H = orthoSize / 2;
  orthoShape.moveTo(-H, -H);
  orthoShape.lineTo(H, -H);
  orthoShape.lineTo(H, H);
  orthoShape.lineTo(-H, H);
  orthoShape.closePath();
  // Exact rectangular cutout hole for Hilberseimer's sunken parking court (X ∈ [46.2, 65.8], Z ∈ [-31.8, +15.8] → shape Y = -Z!)
  const pitHole = new THREE.Path();
  pitHole.moveTo(46.2, -15.8);
  pitHole.lineTo(65.8, -15.8);
  pitHole.lineTo(65.8, 31.8);
  pitHole.lineTo(46.2, 31.8);
  pitHole.closePath();
  orthoShape.holes.push(pitHole);

  const orthoGeo = new THREE.ShapeGeometry(orthoShape);
  orthoGeo.rotateX(-Math.PI / 2);
  const oPos = orthoGeo.attributes.position;
  const oUv = orthoGeo.attributes.uv;
  for (let i = 0; i < oPos.count; i++) {
    oUv.setXY(i, (oPos.getX(i) + H) / orthoSize, 1.0 - (oPos.getZ(i) + H) / orthoSize);
  }
  const orthoMesh = new THREE.Mesh(orthoGeo, orthoMat);
  orthoMesh.position.y = -0.04;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) Feathered 2K Alfred Caldwell Midwest Prairie Meadow with exact cutout hole over the sunken parking court!
  const lawnAlphaCv = document.createElement('canvas');
  lawnAlphaCv.width = 512;
  lawnAlphaCv.height = 512;
  const lctx = lawnAlphaCv.getContext('2d')!;
  const lg = lctx.createRadialGradient(256, 256, 86, 256, 256, 252);
  lg.addColorStop(0.0, '#ffffff');
  lg.addColorStop(0.56, '#ffffff');
  lg.addColorStop(0.84, '#666666');
  lg.addColorStop(1.0, '#000000');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 512, 512);
  const lawnAlpha = pbr.trackTexture(new THREE.CanvasTexture(lawnAlphaCv));

  const grassSet = pbr.loadCc0Set('clean_cut_grass', 24, 22);
  const meadowMat = pbr.createPhotoMaterial(
    grassSet,
    {
      color: '#768c58',
      alphaMap: lawnAlpha,
      transparent: true,
      depthWrite: false,
      roughness: 0.94,
      normalScale: new THREE.Vector2(0.75, 0.75),
    },
    {
      scale: 0.10,
      amount: 0.08,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.94,
      cacheId: 'harq-lafayette-meadow',
    },
  );
  // Build superblock meadow ShapeGeometry with exact sunken parking court hole!
  const mW = 166;
  const mD = 148;
  const meadowShape = new THREE.Shape();
  meadowShape.moveTo(-mW / 2, -mD / 2);
  meadowShape.lineTo(mW / 2, -mD / 2);
  meadowShape.lineTo(mW / 2, mD / 2);
  meadowShape.lineTo(-mW / 2, mD / 2);
  meadowShape.closePath();
  meadowShape.holes.push(pitHole);

  const meadowGeo = new THREE.ShapeGeometry(meadowShape);
  meadowGeo.rotateX(-Math.PI / 2);
  const mPos = meadowGeo.attributes.position;
  const mUv = meadowGeo.attributes.uv;
  for (let i = 0; i < mPos.count; i++) {
    mUv.setXY(i, (mPos.getX(i) + mW / 2) / mW, 1.0 - (mPos.getZ(i) + mD / 2) / mD);
  }
  const groundMesh = new THREE.Mesh(meadowGeo, meadowMat);
  groundMesh.position.y = -0.01;
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Perimeter Detroit Superblock Streets (E Lafayette, Rivard, Orleans, Antietam)
  addSharpBox(site, 210, 0.06, 12.0, 0, 0.01, 62.0, mats.asphalt, false, true);
  addSharpBox(site, 210, 0.06, 12.0, 0, 0.01, -64.0, mats.asphalt, false, true);
  addSharpBox(site, 12.0, 0.06, 138.0, -76.0, 0.01, -1.0, mats.asphalt, false, true);
  addSharpBox(site, 12.0, 0.06, 138.0, 76.0, 0.01, -1.0, mats.asphalt, false, true);

  // 3) 35 REAL SURVEYED DETROIT LAFAYETTE PARK GIS BUILDINGS!
  const towerMat = createDetroitFacade(pbr, 'mies_tower');
  const houseMat = createDetroitFacade(pbr, 'mies_townhouse');
  const towerRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#646970', roughness: 0.84 }));
  const houseRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#7a7872', roughness: 0.86 }));

  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of DET_DATA.buildings) {
    const isT = b.r === 'mies_tower';
    extrudeDetroitBldg(site, b, isT ? towerMat : houseMat, isT ? towerRoofMat : houseRoofMat);
    if (b.p && b.p.length >= 3) {
      let minX = Infinity; let maxX = -Infinity; let minZ = Infinity; let maxZ = -Infinity;
      for (const [px, pz] of b.p) {
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (pz < minZ) minZ = pz;
        if (pz > maxZ) maxZ = pz;
      }
      bldgBoxes.push({ minX, maxX, minZ, maxZ });
    }
  }

  // 4) Alfred Caldwell Pinnate Honey-Locust Groves — carefully keeping ALL camera corridors, buildings & sunken pit clear!
  const candidateTrees: TreeSpec[] = [
    { x: -54, z: -4, height: 10.6, spread: 5.2, seed: 1320 },
    { x: -46, z: 10, height: 9.8, spread: 5.0, seed: 1321 },
    { x: -34, z: 4, height: 10.8, spread: 5.2, seed: 1322 },
    { x: -24, z: 10, height: 9.4, spread: 4.8, seed: 1323 },
    { x: -12, z: 17, height: 9.0, spread: 4.6, seed: 1324 },
    { x: 25, z: -24, height: 10.2, spread: 5.0, seed: 1326 },
    { x: 38, z: -26, height: 9.6, spread: 4.8, seed: 1327 },
    { x: 42, z: 40, height: 10.0, spread: 5.0, seed: 1328 },
    { x: -52, z: 40, height: 10.4, spread: 5.2, seed: 1329 },
    { x: -14, z: 48, height: 9.4, spread: 4.8, seed: 1330 },
    { x: 22, z: 46, height: 9.8, spread: 4.8, seed: 1331 },
    { x: 70, z: -24, height: 10.2, spread: 5.0, seed: 1332 },
    { x: 70, z: 26, height: 10.0, spread: 5.0, seed: 1333 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 5.0) + 1.8;
    // Keep clear of sunken parking pit
    if (t.x > 44 && t.x < 68 && t.z > -34 && t.z < 18) return false;
    // Keep clear of all 35 Detroit GIS buildings
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1958, { pinnate: true, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

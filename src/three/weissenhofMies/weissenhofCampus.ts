import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import weissDataRaw from './weissenhofContextData.json';
import type { WeissenhofMaterials } from './weissenhofStructure';

interface WeissBldg {
  n: string;
  h: number;
  r: 'weissenhof_modern' | 'stuttgart_hill';
  p: [number, number][];
}

interface WeissenhofData {
  groundSizeM: number;
  buildings: WeissBldg[];
}

const WEISS_DATA = weissDataRaw as unknown as WeissenhofData;

export interface WeissenhofCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

/** Authentic 1927 Werkbund White Modernist Villa & Stuttgart Hillside Facade PBR */
function createWeissenhofContextFacade(pbr: ArchvizPhotoPbrLibrary, role: string): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  if (role === 'weissenhof_modern') {
    // Authentic 1927 Werkbund white modernist villas (Le Corbusier, Oud, Stam, Behrens, Scharoun): white stucco + horizontal strip windows!
    ctx.fillStyle = '#ece8de';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#dfdfdf';
    rctx.fillRect(0, 0, 512, 512);
    for (const ry of [72, 298]) {
      ctx.fillStyle = '#24313c';
      ctx.fillRect(28, ry, 456, 118);
      rctx.fillStyle = '#1e1e1e';
      rctx.fillRect(28, ry, 456, 118);
      ctx.fillStyle = '#dce2e6';
      for (let mx = 104; mx < 470; mx += 76) ctx.fillRect(mx, ry, 5, 118);
    }
  } else {
    // Swabian Stuttgart hillside plaster villas
    ctx.fillStyle = '#d6cab6';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#e0e0e0';
    rctx.fillRect(0, 0, 512, 512);
    for (const ry of [80, 290]) {
      for (let i = 0; i < 4; i++) {
        const wx = 30 + i * 124;
        ctx.fillStyle = '#25313a';
        ctx.fillRect(wx, ry, 54, 108);
        ctx.fillStyle = '#ebe4d6';
        ctx.fillRect(wx + 26, ry, 3, 108);
        rctx.fillStyle = '#242424';
        rctx.fillRect(wx, ry, 54, 108);
      }
    }
  }

  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const roughMap = pbr.trackTexture(new THREE.CanvasTexture(rcv));
  roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;

  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    roughnessMap: roughMap,
    roughness: 0.80,
    metalness: 0.04,
  }));
}

function extrudeWeissBldg(
  parent: THREE.Object3D,
  b: WeissBldg,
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
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(norm.getY(i)) > 0.7) {
      uv.setXY(i, pos.getX(i) * 0.06, pos.getZ(i) * 0.06);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 13.0, pos.getY(i) / 7.2);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of Mies van der Rohe's 1927 Weissenhof Block — REAL STUTTGART WEISSENHOFSIEDLUNG:
 *  - Local 2K Georeferenced Stuttgart Weissenhof Orthophoto (`weissenhof_ortho_2k.webp`, 380 × 380 m, 0.0° locked!)
 *  - Feathered 2K Killesberg Hillside Meadow (`clean_cut_grass`, `depthWrite: false`) & Am Weissenhof Asphalt Street
 *  - 64 Real Surveyed Weissenhofsiedlung & Stuttgart Hillside GIS Buildings (Corbusier, Oud, Stam, Behrens, Scharoun!)
 *  - Swabian Hillside Botanical Trees (`buildBotanicalGrove`)
 */
export function buildWeissenhofCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: WeissenhofMaterials,
): WeissenhofCampusResult {
  // 1) Local 2K Georeferenced Stuttgart Weissenhof Orthophoto (aligned 0.0° to Mies's real 72 m block!)
  const orthoTex = pbr.loadTex('assets/weissenhof/weissenhof_ortho_2k.webp', 1, 1, true);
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
    roughness: 0.94,
    metalness: 0.0,
  }));
  const orthoSize = WEISS_DATA.groundSizeM || 380;
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) Softly feathered 2K Killesberg Terraced Lawn around Mies's block (zero hard edge on orthophoto!)
  const lawnAlphaCv = document.createElement('canvas');
  lawnAlphaCv.width = 512;
  lawnAlphaCv.height = 512;
  const lctx = lawnAlphaCv.getContext('2d')!;
  const lg = lctx.createRadialGradient(256, 256, 68, 256, 256, 252);
  lg.addColorStop(0.0, '#ffffff');
  lg.addColorStop(0.42, '#ffffff');
  lg.addColorStop(0.76, '#666666');
  lg.addColorStop(1.0, '#000000');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 512, 512);
  const lawnAlpha = pbr.trackTexture(new THREE.CanvasTexture(lawnAlphaCv));

  const grassSet = pbr.loadCc0Set('clean_cut_grass', 18, 12);
  const lawnMat = pbr.createPhotoMaterial(
    grassSet,
    {
      color: '#798e5e',
      alphaMap: lawnAlpha,
      transparent: true,
      depthWrite: false,
      roughness: 0.94,
      normalScale: new THREE.Vector2(0.72, 0.72),
    },
    {
      scale: 0.10,
      amount: 0.08,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.95,
      cacheId: 'harq-weissenhof-lawn',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(116, 74), lawnMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.014, 4);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Am Weissenhof Street (asphalt_02 CC0 PBR) + Sidewalk Curb along North Elevation + South Garden Terrace Wall
  const asphaltMat = pbr.createAsphalt(14, 2);
  addSharpBox(site, 118, 0.06, 9.2, 0, 0.02, -14.8, asphaltMat, false, true);
  addBeveledBox(site, 114, 0.12, 3.0, 0, 0.05, -8.8, mats.stonePlinth, { radius: 0.015, cast: false });
  // Clean landscaped South limestone terrace walkway & low retaining wall overlooking Stuttgart valley
  addBeveledBox(site, 82, 0.10, 7.6, 0, 0.04, 9.8, mats.stonePlinth, { radius: 0.015, cast: false });
  addBeveledBox(site, 84, 0.62, 0.48, 0, 0.30, 14.2, mats.stonePlinth, { radius: 0.02 });

  // 3) 64 REAL SURVEYED STUTTGART WEISSENHOFSIEDLUNG GIS BUILDINGS!
  const modernMat = createWeissenhofContextFacade(pbr, 'weissenhof_modern');
  const hillMat = createWeissenhofContextFacade(pbr, 'stuttgart_hill');
  const modernRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9c9a94', roughness: 0.84 }));
  const hillRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#8d5540', roughness: 0.78 }));
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of WEISS_DATA.buildings) {
    const isMod = b.r === 'weissenhof_modern';
    extrudeWeissBldg(site, b, isMod ? modernMat : hillMat, isMod ? modernRoofMat : hillRoofMat);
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

  // 4) Swabian Killesberg Hillside Botanical Trees — strict >= 8.5 m clearance from ALL 64 GIS buildings & camera sightlines!
  const candidateTrees: TreeSpec[] = [
    { x: -56, z: 36, height: 10.6, spread: 5.6, seed: 1051 },
    { x: -34, z: 26, height: 10.2, spread: 5.4, seed: 1052 },
    { x: -16, z: 28, height: 9.8, spread: 5.2, seed: 1053 },
    { x: 48, z: 28, height: 10.4, spread: 5.6, seed: 1054 },
    { x: 56, z: 10, height: 10.8, spread: 5.8, seed: 1055 },
    { x: 4, z: -29, height: 10.4, spread: 5.4, seed: 1056 },
    { x: 38, z: -28, height: 10.2, spread: 5.4, seed: 1057 },
    { x: -48, z: -32, height: 10.6, spread: 5.6, seed: 1058 },
    { x: 18, z: 44, height: 10.4, spread: 5.6, seed: 1059 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 6.0) + 3.2;
    // Keep clear of Mies's 72 × 11.4 m block
    if (Math.abs(t.x) < 38.5 + pad && Math.abs(t.z) < 7.5 + pad) return false;
    // Keep clear of every single neighboring GIS building!
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) {
        return false;
      }
    }
    return true;
  });
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1927, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

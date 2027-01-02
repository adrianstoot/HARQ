import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import vnDataRaw from './fabricaVanNelleContextData.json';

interface RotterdamBldg {
  id: number;
  name: string;
  type: string;
  h: number;
  pts: [number, number][];
}

interface VanNelleContextData {
  orthoSize: number;
  buildings: RotterdamBldg[];
}

const ROTTERDAM_DATA = vnDataRaw as unknown as VanNelleContextData;

export interface FabricaVanNelleCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
  waterNormalMap: THREE.Texture;
}

/** 512px Procedural Shimmering Schie Canal Water Normal Map */
function createCanalNormalMap(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(S, S);
  const d = img.data;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = (x / S) * Math.PI * 2;
      const v = (y / S) * Math.PI * 2;
      const dx = Math.cos(u * 5 + v * 2) * 0.42 + Math.cos(u * 11 - v * 6) * 0.20;
      const dy = Math.sin(v * 6 + u * 3) * 0.42 + Math.sin(v * 10 + u * 7) * 0.20;
      const idx = (y * S + x) * 4;
      d[idx] = Math.round(128 + dx * 44);
      d[idx + 1] = Math.round(128 + dy * 44);
      d[idx + 2] = 255;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(cv));
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 3);
  return tex;
}

/** Authentic Dutch Rotterdam Industrial Brick & Concrete Context Facade */
function createRotterdamIndMat(pbr: ArchvizPhotoPbrLibrary, tintHex: string): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = tintHex;
  ctx.fillRect(0, 0, 512, 512);
  for (const ry of [60, 260]) {
    ctx.fillStyle = '#2b3640';
    ctx.fillRect(24, ry, 464, 96);
    ctx.fillStyle = 'rgba(218,232,240,0.25)';
    ctx.fillRect(30, ry + 8, 452, 46);
    ctx.fillStyle = '#c8c4bc';
    for (let cx = 80; cx < 460; cx += 88) ctx.fillRect(cx, ry, 6, 96);
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.06 }));
}

function extrudeRotterdamBldg(
  parent: THREE.Object3D,
  b: RotterdamBldg,
  facadeMats: THREE.Material[],
  roofMat: THREE.Material,
): { minX: number; maxX: number; minZ: number; maxZ: number } | null {
  if (!b.pts || b.pts.length < 3) return null;
  // Exclude the 3 crafted Van Nelle UNESCO complex wings (`274378206` Curved Office, `274376814` Dispatch Hall, `274378223` Boiler House)!
  if (b.id === 274378206 || b.id === 274376814 || b.id === 274378223) return null;
  let minX = Infinity; let maxX = -Infinity; let minZ = Infinity; let maxZ = -Infinity;
  for (const [px, pz] of b.pts) {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (pz < minZ) minZ = pz;
    if (pz > maxZ) maxZ = pz;
  }
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  if (cx > -82 && cx < 160 && cz > -6 && cz < 24) return null;
  if (Math.hypot(cx, cz) > 192) return null;

  const shape = new THREE.Shape();
  shape.moveTo(b.pts[0][0], -b.pts[0][1]);
  for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
  shape.closePath();

  const h = Math.min(18.0, Math.max(6.5, b.h || 9.5));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(norm.getY(i)) > 0.7) {
      uv.setXY(i, pos.getX(i) * 0.04, pos.getZ(i) * 0.04);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 20.0, pos.getY(i) / 10.0);
    }
  }
  const mat = facadeMats[Math.abs(b.id) % facadeMats.length];
  const mesh = new THREE.Mesh(geo, [roofMat, mat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return { minX, maxX, minZ, maxZ };
}

/**
 * Builds Layer 1 of Van Nelle Factory — REAL ROTTERDAM SCHIE CANAL INDUSTRIAL ESTATE:
 *  - Local 2K Georeferenced Rotterdam Orthophoto (`vannelle_ortho_2k.webp`, 420 × 420 m, 0.00° locked!)
 *  - Dutch Polder Horizon Ground Apron (`1800 × 1800 m`, ZERO floating buildings!)
 *  - Shimmering Animated **Schie Canal** Water Ribbon (`Z ∈ [+126, +178]`) running right along the South waterfront!
 *  - Surveyed Rotterdam Port/Industrial Warehouses (`fabricaVanNelleContextData.json`, minus crafted Van Nelle wings!)
 *  - Dutch Willows & Park Trees along the curved Van Nelle lawn & Schie Canal bank!
 */
export function buildFabricaVanNelleCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): FabricaVanNelleCampusResult {
  const waterNormalMap = createCanalNormalMap(pbr);

  // 1) Local 2K Georeferenced Rotterdam Orthophoto (420 × 420 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/fabricaVanNelle/vannelle_ortho_2k.webp', 1, 1, true);
  orthoTex.wrapS = orthoTex.wrapT = THREE.ClampToEdgeWrapping;

  const alphaCv = document.createElement('canvas');
  alphaCv.width = 512;
  alphaCv.height = 512;
  const actx = alphaCv.getContext('2d')!;
  const ag = actx.createRadialGradient(256, 256, 182, 256, 256, 254);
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
    roughness: 0.90,
    metalness: 0.0,
  }));
  const orthoSize = ROTTERDAM_DATA.orthoSize || 420;
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.05;
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Subtle Dutch polder-green distant horizon apron beneath the orthophoto fade
  const horizonMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#5b6850', roughness: 0.96 }));
  const horizonPlane = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), horizonMat);
  horizonPlane.rotation.x = -Math.PI / 2;
  horizonPlane.position.y = -0.18;
  site.add(horizonPlane);

  // 2) SHIMMERING ANIMATED SCHIE CANAL WATER RIBBON along the South Waterfront (`Z ∈ [+126, +176]`, `X ∈ [-185, +185]`)!
  const canalMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#213d48',
    roughness: 0.12,
    metalness: 0.48,
    normalMap: waterNormalMap,
    normalScale: new THREE.Vector2(0.28, 0.28),
    envMapIntensity: 1.55,
  }));
  const canal = new THREE.Mesh(new THREE.PlaneGeometry(360, 48), canalMat);
  canal.rotation.x = -Math.PI / 2;
  canal.position.set(0, 0.04, 151.0);
  canal.receiveShadow = true;
  site.add(canal);

  // 3) SURVEYED ROTTERDAM INDUSTRIAL CONTEXT BUILDINGS
  const facadeMats = [
    createRotterdamIndMat(pbr, '#9f644d'), // Authentic Dutch industrial brick
    createRotterdamIndMat(pbr, '#c6c2b8'),
    createRotterdamIndMat(pbr, '#b4ada2'),
  ];
  const roofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#6b6f72', roughness: 0.88 }));
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of ROTTERDAM_DATA.buildings) {
    const bb = extrudeRotterdamBldg(site, b, facadeMats, roofMat);
    if (bb) bldgBoxes.push(bb);
  }

  // 4) DUTCH PARK TREES ALONG THE SCHIE CANAL & ENTRY LAWN (strictly clear of Points 01, 02, 04 sightlines!)
  const candidateTrees: TreeSpec[] = [
    { x: -125, z: 112, height: 12.2, spread: 5.8, seed: 2801 },
    { x: -82, z: 116, height: 11.6, spread: 5.4, seed: 2802 },
    { x: -42, z: 114, height: 12.0, spread: 5.6, seed: 2803 },
    { x: -148, z: 22, height: 11.4, spread: 5.2, seed: 2804 },
    { x: -134, z: -26, height: 12.0, spread: 5.6, seed: 2805 },
    { x: -102, z: -64, height: 11.8, spread: 5.4, seed: 2806 },
    { x: 64, z: -28, height: 10.6, spread: 5.0, seed: 2807 },
    { x: 116, z: -28, height: 11.0, spread: 5.2, seed: 2808 },
    { x: 172, z: 32, height: 11.6, spread: 5.4, seed: 2809 },
    { x: -158, z: 78, height: 11.8, spread: 5.6, seed: 2810 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 5.0) + 1.8;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });

  const barkMat = pbr.createTreeBark(1.2, 2.8);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1931, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh, waterNormalMap };
}

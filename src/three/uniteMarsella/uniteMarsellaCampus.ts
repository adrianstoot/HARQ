import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import uniteDataRaw from './uniteMarsellaContextData.json';

interface MarseilleBldg {
  id: number;
  name: string;
  type: string;
  h: number;
  pts: [number, number][];
}

interface UniteContextData {
  orthoSize: number;
  buildings: MarseilleBldg[];
}

const MARSEILLE_DATA = uniteDataRaw as unknown as UniteContextData;

export interface UniteMarsellaCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
  waterNormalMap: THREE.Texture;
}

/** 512px Procedural Shimmering Water Normal Map for the Rooftop Children's Paddling Pool */
function createPoolNormalMap(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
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
      const dx = Math.cos(u * 4 + v * 3) * 0.38 + Math.cos(u * 9 - v * 6) * 0.22;
      const dy = Math.sin(v * 5 + u * 2) * 0.38 + Math.sin(v * 8 + u * 5) * 0.22;
      const idx = (y * S + x) * 4;
      d[idx] = Math.round(128 + dx * 40);
      d[idx + 1] = Math.round(128 + dy * 40);
      d[idx + 2] = 255;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(cv));
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

/** Authentic Provençal / Marseille Post-War Limestone Stucco & Shuttered Residential Facade */
function createMarseilleFacadeMat(pbr: ArchvizPhotoPbrLibrary, tintHex: string, seed: number): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = tintHex;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(95,84,68,0.04)' : 'rgba(255,250,242,0.05)';
    ctx.fillRect(((i * 89 + seed * 29) % 470), ((i * 53 + seed * 19) % 470), 54, 42);
  }
  for (const ry of [44, 198, 352]) {
    for (let cx = 30; cx < 460; cx += 118) {
      ctx.fillStyle = '#2d3740';
      ctx.fillRect(cx, ry, 62, 92);
      ctx.fillStyle = 'rgba(218,230,238,0.28)';
      ctx.fillRect(cx + 6, ry + 8, 50, 44);
      // Warm Provençal louver shutter accents
      ctx.fillStyle = '#736c62';
      ctx.fillRect(cx - 10, ry, 10, 92);
      ctx.fillRect(cx + 62, ry, 10, 92);
      ctx.fillStyle = '#ded6c8';
      ctx.fillRect(cx - 6, ry + 92, 74, 8);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.04 }));
}

function extrudeMarseilleBldg(
  parent: THREE.Object3D,
  b: MarseilleBldg,
  facadeMats: THREE.Material[],
  roofMat: THREE.Material,
): { minX: number; maxX: number; minZ: number; maxZ: number } | null {
  if (!b.pts || b.pts.length < 3) return null;
  let minX = Infinity; let maxX = -Infinity; let minZ = Infinity; let maxZ = -Infinity;
  for (const [px, pz] of b.pts) {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (pz < minZ) minZ = pz;
    if (pz > maxZ) maxZ = pz;
  }
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  // Filter out the Unité's immediate wooded park AND any building outside the faded 2K ortho radius!
  if (Math.abs(cx) < 76 && cz > -30 && cz < 24) return null;
  if (Math.hypot(cx, cz) > 172) return null;

  const shape = new THREE.Shape();
  shape.moveTo(b.pts[0][0], -b.pts[0][1]);
  for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
  shape.closePath();

  const h = Math.min(28.0, Math.max(6.5, b.h || 12.0));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(norm.getY(i)) > 0.7) {
      uv.setXY(i, pos.getX(i) * 0.05, pos.getZ(i) * 0.05);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 15.0, pos.getY(i) / 11.0);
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
 * Builds Layer 1 of Unité d'Habitation — REAL MARSEILLE BOULEVARD MICHELET PARKLAND:
 *  - Local 2K Georeferenced Marseille Orthophoto (`unite_marsella_ortho_2k.webp`, 380 × 380 m, 0.00° locked!)
 *  - Provençal Limestone & Mediterranean Olive Horizon Apron (`1800 × 1800 m`, ZERO floating buildings!)
 *  - 264 Surveyed Marseille GIS Buildings surrounding Boulevard Michelet & Parc de la Cité Radieuse
 *  - Lush Mediterranean Aleppo Pines & Plane Trees framing the park (strictly clear of Points 01, 02, 03 sightlines!)
 */
export function buildUniteMarsellaCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): UniteMarsellaCampusResult {
  const waterNormalMap = createPoolNormalMap(pbr);

  // 1) Local 2K Georeferenced Marseille Orthophoto (380 × 380 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/uniteMarsella/unite_marsella_ortho_2k.webp', 1, 1, true);
  orthoTex.wrapS = orthoTex.wrapT = THREE.ClampToEdgeWrapping;

  const alphaCv = document.createElement('canvas');
  alphaCv.width = 512;
  alphaCv.height = 512;
  const actx = alphaCv.getContext('2d')!;
  const ag = actx.createRadialGradient(256, 256, 178, 256, 256, 254);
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
  const orthoSize = MARSEILLE_DATA.orthoSize || 380;
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.05;
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Warm Provençal parkland/limestone distant horizon apron beneath the orthophoto fade
  const horizonMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#6c765a', roughness: 0.96 }));
  const horizonPlane = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), horizonMat);
  horizonPlane.rotation.x = -Math.PI / 2;
  horizonPlane.position.y = -0.18;
  site.add(horizonPlane);

  // 2) SURVEYED MARSEILLE GIS BUILDINGS
  const facadeMats = [
    createMarseilleFacadeMat(pbr, '#ded6c8', 1),
    createMarseilleFacadeMat(pbr, '#d3c9b8', 2),
    createMarseilleFacadeMat(pbr, '#e4dfd4', 3),
  ];
  const roofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9c6c52', roughness: 0.88 }));
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of MARSEILLE_DATA.buildings) {
    const bb = extrudeMarseilleBldg(site, b, facadeMats, roofMat);
    if (bb) bldgBoxes.push(bb);
  }

  // 3) WOODED CITÉ RADIEUSE PARKLAND — Aleppo Pines & Plane Trees along East park & West lawn edges (cleared from Points 01, 02, 03!)
  const candidateTrees: TreeSpec[] = [
    // Lush wooded East Park behind the Unité (`+Z ∈ [+20..+64]`) matching the dense dark green trees on ortho!
    { x: -72, z: 24, height: 13.5, spread: 6.4, seed: 2501 },
    { x: -54, z: 28, height: 14.2, spread: 6.8, seed: 2502 },
    { x: -34, z: 26, height: 13.8, spread: 6.4, seed: 2503 },
    { x: -16, z: 32, height: 14.6, spread: 7.0, seed: 2504 },
    { x: 24, z: 30, height: 13.4, spread: 6.2, seed: 2505 },
    { x: 46, z: 26, height: 14.0, spread: 6.6, seed: 2506 },
    { x: 68, z: 24, height: 12.8, spread: 6.0, seed: 2507 },
    { x: -62, z: 46, height: 13.0, spread: 6.2, seed: 2508 },
    { x: -24, z: 50, height: 14.5, spread: 6.8, seed: 2509 },
    { x: 36, z: 48, height: 13.6, spread: 6.5, seed: 2510 },
    // West Parkland framing Boulevard Michelet (leaving central entry forecourt & Points 01/02/03 wide open!)
    { x: -76, z: -38, height: 13.8, spread: 6.4, seed: 2511 },
    { x: -54, z: -42, height: 14.4, spread: 6.8, seed: 2512 },
    { x: -32, z: -48, height: 13.2, spread: 6.0, seed: 2513 },
    { x: 42, z: -44, height: 13.8, spread: 6.4, seed: 2514 },
    { x: 64, z: -46, height: 13.2, spread: 6.2, seed: 2515 },
    { x: -96, z: -12, height: 14.0, spread: 6.6, seed: 2516 },
    { x: 96, z: -10, height: 13.4, spread: 6.2, seed: 2517 },
    // Boulevard Michelet plane-tree alley running diagonally north-west
    { x: -82, z: -78, height: 14.0, spread: 6.2, seed: 2518 },
    { x: -42, z: -92, height: 14.4, spread: 6.4, seed: 2519 },
    { x: 0, z: -104, height: 14.2, spread: 6.4, seed: 2520 },
    { x: 42, z: -116, height: 13.8, spread: 6.2, seed: 2521 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 5.5) + 1.8;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });

  const barkMat = pbr.createTreeBark(1.2, 3.0);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1952, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh, waterNormalMap };
}

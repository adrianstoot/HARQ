import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import villaMullerDataRaw from './villaMullerContextData.json';

interface PragueBldg {
  id: number;
  name: string;
  type: string;
  h: number;
  pts: [number, number][];
}

interface VillaMullerContextData {
  orthoSize: number;
  buildings: PragueBldg[];
}

const PRAGUE_DATA = villaMullerDataRaw as unknown as VillaMullerContextData;

export interface VillaMullerCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

/** Authentic Prague Střešovice First-Republic Bohemian Stucco & Red-Tile Villa Facade Material */
function createPragueVillaMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#ddd3be';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 170) {
    ctx.fillStyle = 'rgba(110,96,76,0.14)';
    ctx.fillRect(0, y, 512, 6);
  }
  for (const ry of [50, 220, 385]) {
    for (let i = 0; i < 4; i++) {
      const wx = 34 + i * 124;
      ctx.fillStyle = '#f2ede2';
      ctx.fillRect(wx - 4, ry - 4, 52, 90);
      ctx.fillStyle = '#2d3740';
      ctx.fillRect(wx, ry, 44, 82);
      ctx.fillStyle = '#f2ede2';
      ctx.fillRect(wx + 21, ry, 3, 82);
      ctx.fillRect(wx, ry + 32, 44, 3);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.86, metalness: 0.02 }));
}

function extrudePragueVilla(
  parent: THREE.Object3D,
  b: PragueBldg,
  facadeMat: THREE.Material,
  roofMat: THREE.Material,
) {
  if (!b.pts || b.pts.length < 3) return;
  const shape = new THREE.Shape();
  shape.moveTo(b.pts[0][0], -b.pts[0][1]);
  for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
  shape.closePath();

  const h = Math.min(16.0, Math.max(4.2, b.h < 5.0 ? 7.8 : b.h));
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
      uv.setXY(i, horiz / 13.5, pos.getY(i) / 10.5);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of Villa Müller — REAL STŘEŠOVICE HILLSIDE, PRAGUE 6 (NAD HRADNÍM VODOJEMEM 14):
 *  - Local 2K Georeferenced Prague Orthophoto (`villa_muller_ortho_2k.webp`, 320 × 320 m, 0.00° locked!)
 *  - Softly Feathered Bohemian Garden Lawn (`clean_cut_grass`, `depthWrite: false`)
 *  - 211 Real Surveyed Střešovice Villas & Churches (`villaMullerContextData.json`) with Prague terracotta roofs!
 *  - Collision-filtered Central European Linden & Birch Trees (`buildBotanicalGrove`) strictly cleared from all villas & sightlines!
 */
export function buildVillaMullerCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): VillaMullerCampusResult {
  // 1) Local 2K Georeferenced Střešovice Prague Orthophoto (320 × 320 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/villaMuller/villa_muller_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = PRAGUE_DATA.orthoSize || 320;
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) Softly Feathered Bohemian Garden Lawn directly around Villa Müller (depthWrite: false!)
  const lawnAlphaCv = document.createElement('canvas');
  lawnAlphaCv.width = 512;
  lawnAlphaCv.height = 512;
  const lctx = lawnAlphaCv.getContext('2d')!;
  const lg = lctx.createRadialGradient(256, 256, 48, 256, 256, 250);
  lg.addColorStop(0.0, '#ffffff');
  lg.addColorStop(0.42, '#ffffff');
  lg.addColorStop(0.75, '#666666');
  lg.addColorStop(1.0, '#000000');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 512, 512);
  const lawnAlpha = pbr.trackTexture(new THREE.CanvasTexture(lawnAlphaCv));

  const grassSet = pbr.loadCc0Set('clean_cut_grass', 12, 12);
  const lawnMat = pbr.createPhotoMaterial(
    grassSet,
    {
      color: '#6b7e4c',
      alphaMap: lawnAlpha,
      transparent: true,
      depthWrite: false,
      roughness: 0.94,
      normalScale: new THREE.Vector2(0.70, 0.70),
    },
    {
      scale: 0.10,
      amount: 0.08,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.94,
      cacheId: 'harq-villa-muller-lawn',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(58, 58), lawnMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.015, -4.0);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // 3) 211 REAL SURVEYED PRAGUE STŘEŠOVICE VILLAS WITH RED TERRACOTTA ROOFS!
  const villaMat = createPragueVillaMat(pbr);
  const roofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9c4c34', roughness: 0.84 }));
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of PRAGUE_DATA.buildings) {
    extrudePragueVilla(site, b, villaMat, roofMat);
    if (b.pts && b.pts.length >= 3) {
      let minX = Infinity; let maxX = -Infinity; let minZ = Infinity; let maxZ = -Infinity;
      for (const [px, pz] of b.pts) {
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (pz < minZ) minZ = pz;
        if (pz > maxZ) maxZ = pz;
      }
      bldgBoxes.push({ minX, maxX, minZ, maxZ });
    }
  }

  // 4) Central European Střešovice Garden Trees strictly clear of Villa Müller, street & all 211 GIS buildings!
  const candidateTrees: TreeSpec[] = [
    { x: -24.0, z: -9.0, height: 11.8, spread: 5.2, seed: 1801 },
    { x: 18.0, z: -14.0, height: 12.2, spread: 5.4, seed: 1802 },
    { x: -26.0, z: 3.0, height: 11.4, spread: 5.0, seed: 1803 },
    { x: 24.0, z: 4.0, height: 11.2, spread: 5.0, seed: 1804 },
    { x: -8.0, z: -28.0, height: 12.6, spread: 5.6, seed: 1805 },
    { x: 14.0, z: -28.0, height: 12.0, spread: 5.4, seed: 1806 },
    { x: -32.0, z: -18.0, height: 11.8, spread: 5.2, seed: 1807 },
    { x: 28.0, z: -24.0, height: 12.4, spread: 5.4, seed: 1808 },
    { x: -20.0, z: 24.0, height: 11.5, spread: 5.0, seed: 1809 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 5.4) + 2.4;
    if (Math.abs(t.x) < 11.5 + pad && Math.abs(t.z) < 10.5 + pad) return false;
    // Clear Nad Hradním vodojemem street corridor (+Z ∈ [11, 20])
    if (t.z > 10 && t.z < 22 && Math.abs(t.x) < 42) return false;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1930, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

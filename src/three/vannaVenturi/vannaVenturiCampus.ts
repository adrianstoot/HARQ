import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addSharpBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import vannaDataRaw from './vannaVenturiContextData.json';

interface ChestnutHillBldg {
  n: string;
  h: number;
  r: string;
  p: [number, number][];
}

interface VannaData {
  groundSizeM: number;
  buildings: ChestnutHillBldg[];
}

const CH_DATA = vannaDataRaw as unknown as VannaData;

export interface VannaVenturiCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

/** Authentic Chestnut Hill Philadelphia Wissahickon Schist Stone & Clapboard Suburban Homes */
function createChestnutHillMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#8b8374';
  ctx.fillRect(0, 0, 512, 512);
  // Subtle Wissahickon fieldstone & clapboard courses
  for (let y = 0; y < 512; y += 22) {
    ctx.fillStyle = y % 44 === 0 ? 'rgba(58,52,44,0.16)' : 'rgba(232,224,208,0.08)';
    ctx.fillRect(0, y, 512, 10);
  }
  for (const ry of [76, 300]) {
    for (let i = 0; i < 3; i++) {
      const wx = 44 + i * 166;
      ctx.fillStyle = '#e4ded2';
      ctx.fillRect(wx - 4, ry - 4, 52, 92);
      ctx.fillStyle = '#25313a';
      ctx.fillRect(wx, ry, 44, 84);
      ctx.fillStyle = '#e4ded2';
      ctx.fillRect(wx + 21, ry, 3, 84);
      ctx.fillRect(wx, ry + 41, 44, 3);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0.02 }));
}

function extrudeChestnutHome(
  parent: THREE.Object3D,
  b: ChestnutHillBldg,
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
 * Builds Layer 1 of Vanna Venturi House — REAL CHESTNUT HILL, PHILADELPHIA (8330 MILLMAN ST):
 *  - Local 2K Georeferenced Chestnut Hill Orthophoto (`vanna_venturi_ortho_2k.webp`, 340 × 340 m, 0.00° locked!)
 *  - Softly Feathered Pennsylvania Lawn (`clean_cut_grass`, `depthWrite: false`) & Millman St Axial Driveway (`asphalt_02`)
 *  - 59 Real Surveyed Chestnut Hill Philadelphia Neighbor Homes (`vannaVenturiContextData.json`)
 *  - Pennsylvania Autumn-Hint Woodland Botanical Trees (`buildBotanicalGrove`) strictly cleared from house, driveway & all 59 homes!
 */
export function buildVannaVenturiCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): VannaVenturiCampusResult {
  // 1) Local 2K Georeferenced Chestnut Hill Philadelphia Orthophoto (340 × 340 m, 0.00° locked to real house & driveway!)
  const orthoTex = pbr.loadTex('assets/vannaVenturi/vanna_venturi_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = CH_DATA.groundSizeM || 340;
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) Softly Feathered Chestnut Hill Lawn directly around the house clearing (depthWrite: false!)
  const lawnAlphaCv = document.createElement('canvas');
  lawnAlphaCv.width = 512;
  lawnAlphaCv.height = 512;
  const lctx = lawnAlphaCv.getContext('2d')!;
  const lg = lctx.createRadialGradient(256, 256, 52, 256, 256, 252);
  lg.addColorStop(0.0, '#ffffff');
  lg.addColorStop(0.42, '#ffffff');
  lg.addColorStop(0.76, '#666666');
  lg.addColorStop(1.0, '#000000');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 512, 512);
  const lawnAlpha = pbr.trackTexture(new THREE.CanvasTexture(lawnAlphaCv));

  const grassSet = pbr.loadCc0Set('clean_cut_grass', 14, 14);
  const lawnMat = pbr.createPhotoMaterial(
    grassSet,
    {
      color: '#6b7e4f',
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
      skyBounce: 0.94,
      cacheId: 'harq-chestnut-hill-lawn',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(78, 88), lawnMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.014, 6);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Iconic Axial Chestnut Hill Driveway & Forecourt Pad arriving straight from Millman Street (+Z)!
  const asphaltMat = pbr.createAsphalt(3, 14);
  addSharpBox(site, 4.6, 0.05, 42.0, 0, 0.015, 29.0, asphaltMat, false, true);
  addSharpBox(site, 11.4, 0.05, 7.2, 0, 0.020, 9.2, asphaltMat, false, true);

  // 3) 59 REAL SURVEYED CHESTNUT HILL PHILADELPHIA NEIGHBORING HOMES!
  const homeMat = createChestnutHillMat(pbr);
  const roofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#4c4944', roughness: 0.84 }));
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of CH_DATA.buildings) {
    extrudeChestnutHome(site, b, homeMat, roofMat);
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

  // 4) Lush Pennsylvania Chestnut Hill Autumn-Hint Woodland Trees strictly clear of house, driveway & all 59 homes!
  const candidateTrees: TreeSpec[] = [
    { x: -16.5, z: 7.5, height: 11.8, spread: 5.4, seed: 1621 },
    { x: -19.5, z: -5.0, height: 12.6, spread: 5.8, seed: 1622 },
    { x: -15.5, z: -15.5, height: 11.2, spread: 5.2, seed: 1623 },
    { x: 17.5, z: 8.0, height: 12.0, spread: 5.6, seed: 1625 },
    { x: 19.5, z: -4.0, height: 12.4, spread: 5.8, seed: 1626 },
    { x: 16.5, z: -15.0, height: 11.4, spread: 5.4, seed: 1627 },
    { x: 6.5, z: -24.5, height: 12.2, spread: 5.6, seed: 1630 },
    { x: -13.5, z: 26.0, height: 11.0, spread: 5.2, seed: 1631 },
    { x: 14.0, z: 27.0, height: 11.2, spread: 5.2, seed: 1632 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 5.4) + 2.0;
    if (Math.abs(t.x) < 9.5 + pad && Math.abs(t.z) < 6.5 + pad) return false;
    if (Math.abs(t.x) < 5.5 + pad && t.z > 4 && t.z < 46) return false;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1964, { pinnate: false, autumnHint: true }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

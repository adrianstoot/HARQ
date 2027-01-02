import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import aegDataRaw from './fabricaAegContextData.json';

interface BerlinBldg {
  id: number;
  name: string;
  type: string;
  h: number;
  pts: [number, number][];
}

interface AegContextData {
  orthoSize: number;
  buildings: BerlinBldg[];
}

const BERLIN_DATA = aegDataRaw as unknown as AegContextData;

export interface FabricaAegCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

/** Authentic Berlin-Moabit Gründerzeit Stucco & Industrial Brick Context Facade */
function createBerlinMoabitFacadeMat(pbr: ArchvizPhotoPbrLibrary, tintHex: string, seed: number): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = tintHex;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(48,44,40,0.04)' : 'rgba(255,250,240,0.05)';
    ctx.fillRect(((i * 91 + seed * 29) % 470), ((i * 53 + seed * 19) % 470), 50, 36);
  }
  // Gründerzeit horizontal belt-course cornices & tall multi-pane Berlin apartment windows
  for (const ry of [38, 162, 286, 410]) {
    ctx.fillStyle = 'rgba(65,58,50,0.18)';
    ctx.fillRect(0, ry - 10, 512, 6);
    for (let cx = 28; cx < 470; cx += 94) {
      ctx.fillStyle = '#242b32';
      ctx.fillRect(cx, ry, 52, 82);
      ctx.fillStyle = '#d8d4cc';
      ctx.fillRect(cx + 24, ry, 4, 82);
      ctx.fillRect(cx, ry + 32, 52, 4);
      ctx.fillStyle = 'rgba(215,228,238,0.22)';
      ctx.fillRect(cx + 4, ry + 4, 20, 26);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.04 }));
}

function extrudeBerlinBldg(
  parent: THREE.Object3D,
  b: BerlinBldg,
  facadeMats: THREE.Material[],
  roofMats: THREE.Material[],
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
  // Filter out the AEG Turbine Factory hero footprint AND any building outside the faded 2K ortho radius!
  if (cx > -75 && cx < 76 && cz > -24 && cz < 18) return null;
  if (Math.hypot(cx, cz) > 165) return null;

  const shape = new THREE.Shape();
  shape.moveTo(b.pts[0][0], -b.pts[0][1]);
  for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
  shape.closePath();

  const h = Math.min(24.0, Math.max(7.0, b.h || 16.0));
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
      uv.setXY(i, horiz / 15.0, pos.getY(i) / 14.0);
    }
  }
  const mat = facadeMats[Math.abs(b.id) % facadeMats.length];
  const rMat = roofMats[Math.abs(b.id) % roofMats.length];
  const mesh = new THREE.Mesh(geo, [rMat, mat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return { minX, maxX, minZ, maxZ };
}

/**
 * Builds Layer 1 of AEG Turbine Factory — REAL BERLIN-MOABIT INDUSTRIAL QUARTER:
 *  - Local 2K Georeferenced Berlin-Moabit Orthophoto (`aeg_ortho_2k.webp`, 360 × 360 m, 0.00° locked!)
 *  - Warm Berlin Urban Apron (`1800 × 1800 m`, ZERO floating buildings!)
 *  - 227 Surveyed Berlin-Moabit Gründerzeit Apartment Blocks & Siemens/AEG Campus Industrial Halls
 *  - Authentic Berlin Street Linden Trees along Huttenstraße & Berlichingenstraße (strictly sightline-cleared!)
 */
export function buildFabricaAegCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): FabricaAegCampusResult {
  // 1) Local 2K Georeferenced Berlin-Moabit Orthophoto (360 × 360 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/fabricaAeg/aeg_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = BERLIN_DATA.orthoSize || 360;
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.05;
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Subtle Berlin urban slate-olive distant horizon apron beneath the orthophoto fade
  const horizonMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#64665c', roughness: 0.96 }));
  const horizonPlane = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), horizonMat);
  horizonPlane.rotation.x = -Math.PI / 2;
  horizonPlane.position.y = -0.18;
  site.add(horizonPlane);

  // 2) SURVEYED BERLIN-MOABIT GIS BUILDINGS
  const facadeMats = [
    createBerlinMoabitFacadeMat(pbr, '#d2c9bc', 1),
    createBerlinMoabitFacadeMat(pbr, '#c2b5a2', 2),
    createBerlinMoabitFacadeMat(pbr, '#a86b54', 3), // Classic Berlin industrial red-ochre brick
    createBerlinMoabitFacadeMat(pbr, '#dad4ca', 4),
  ];
  const roofMats = [
    pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#585c60', roughness: 0.88 })),
    pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#8f4d38', roughness: 0.86 })),
  ];
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of BERLIN_DATA.buildings) {
    const bb = extrudeBerlinBldg(site, b, facadeMats, roofMats);
    if (bb) bldgBoxes.push(bb);
  }

  // 3) BERLIN STREET LINDEN TREES (strictly cleared from Points 01, 02, 03 & Huttenstraße pediment corner!)
  const candidateTrees: TreeSpec[] = [
    { x: 84, z: 36, height: 11.4, spread: 5.2, seed: 2701 },
    { x: 80, z: 58, height: 11.8, spread: 5.4, seed: 2702 },
    { x: 96, z: -72, height: 11.2, spread: 5.0, seed: 2703 },
    { x: 108, z: -38, height: 11.6, spread: 5.2, seed: 2704 },
    { x: -72, z: -48, height: 10.8, spread: 5.0, seed: 2705 },
    { x: -46, z: -56, height: 11.2, spread: 5.2, seed: 2706 },
    { x: 18, z: -64, height: 10.6, spread: 4.8, seed: 2707 },
    { x: 46, z: -68, height: 11.0, spread: 5.0, seed: 2708 },
    { x: 16, z: 42, height: 10.4, spread: 4.8, seed: 2709 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 4.8) + 1.6;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });

  const barkMat = pbr.createTreeBark(1.2, 2.8);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1909, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import bauhausDataRaw from './bauhausDessauContextData.json';

interface DessauBldg {
  id: number;
  name: string;
  type: string;
  h: number;
  pts: [number, number][];
}

interface BauhausContextData {
  orthoSize: number;
  buildings: DessauBldg[];
}

const DESSAU_DATA = bauhausDataRaw as unknown as BauhausContextData;

export interface BauhausDessauCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

/** Authentic Dessau-Roßlau Saxony-Anhalt Weimar-Era Plaster & Brick Residential Context Facade */
function createDessauFacadeMat(pbr: ArchvizPhotoPbrLibrary, tintHex: string, seed: number): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = tintHex;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(65,58,50,0.04)' : 'rgba(255,252,246,0.05)';
    ctx.fillRect(((i * 83 + seed * 31) % 470), ((i * 59 + seed * 17) % 470), 50, 38);
  }
  ctx.fillStyle = 'rgba(72,62,54,0.22)';
  ctx.fillRect(0, 430, 512, 82);
  for (const ry of [56, 224]) {
    for (let cx = 34; cx < 460; cx += 116) {
      ctx.fillStyle = '#2a333c';
      ctx.fillRect(cx, ry, 60, 96);
      ctx.fillStyle = '#e5e2dc';
      ctx.fillRect(cx + 28, ry, 4, 96);
      ctx.fillRect(cx, ry + 44, 60, 4);
      ctx.fillStyle = 'rgba(220,232,240,0.24)';
      ctx.fillRect(cx + 4, ry + 4, 24, 38);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.03 }));
}

function extrudeDessauBldg(
  parent: THREE.Object3D,
  b: DessauBldg,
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
  // Filter out the Bauhaus pinwheel footprint AND any building outside the faded 2K ortho radius!
  if (cx > -60 && cx < 42 && cz > -56 && cz < 30) return null;
  if (Math.hypot(cx, cz) > 164) return null;

  const shape = new THREE.Shape();
  shape.moveTo(b.pts[0][0], -b.pts[0][1]);
  for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
  shape.closePath();

  const h = Math.min(20.0, Math.max(6.0, b.h || 10.5));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(norm.getY(i)) > 0.7) {
      uv.setXY(i, pos.getX(i) * 0.06, pos.getZ(i) * 0.06);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 14.0, pos.getY(i) / 10.0);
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
 * Builds Layer 1 of Bauhaus Dessau — REAL DESSAU-ROSSLAU GROPIUSALLEE CAMPUS:
 *  - Local 2K Georeferenced Dessau Orthophoto (`bauhaus_dessau_ortho_2k.webp`, 360 × 360 m, 0.00° locked!)
 *  - Saxony-Anhalt Parkland Horizon Ground Apron (`1800 × 1800 m`, ZERO floating buildings!)
 *  - 237 Surveyed Dessau GIS Buildings surrounding Gropiusallee & Bauhausstraße
 *  - Iconic Gropiusallee Linden & Maple Tree Alleys (matching real orthophoto tree rows, strictly sightline-cleared!)
 */
export function buildBauhausDessauCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): BauhausDessauCampusResult {
  // 1) Local 2K Georeferenced Dessau Orthophoto (360 × 360 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/bauhausDessau/bauhaus_dessau_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = DESSAU_DATA.orthoSize || 360;
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.05;
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Subtle Saxony-Anhalt green parkland horizon apron beneath the orthophoto fade
  const horizonMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#5c6b4e', roughness: 0.96 }));
  const horizonPlane = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), horizonMat);
  horizonPlane.rotation.x = -Math.PI / 2;
  horizonPlane.position.y = -0.18;
  site.add(horizonPlane);

  // 2) SURVEYED DESSAU GIS BUILDINGS
  const facadeMats = [
    createDessauFacadeMat(pbr, '#ded8cd', 1),
    createDessauFacadeMat(pbr, '#d3c5b2', 2),
    createDessauFacadeMat(pbr, '#e4e0d8', 3),
    createDessauFacadeMat(pbr, '#c8b6a2', 4),
  ];
  const roofMats = [
    pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9c523a', roughness: 0.86 })),
    pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#6b6f72', roughness: 0.88 })),
  ];
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of DESSAU_DATA.buildings) {
    const bb = extrudeDessauBldg(site, b, facadeMats, roofMats);
    if (bb) bldgBoxes.push(bb);
  }

  // 3) REAL GROPIUSALLEE LINDEN TREE ALLEY & CAMPUS LAWN TREES (matching `bauhaus_grid.png`, cleared from Points 01–04!)
  const candidateTrees: TreeSpec[] = [
    // Gropiusallee boulevard tree row along Z ≈ +34 (open clear sightlines to Point 03 Bridge AND the vertical BAUHAUS sign pier!)
    { x: -64, z: 34, height: 10.2, spread: 4.8, seed: 2601 },
    { x: -52, z: 34, height: 9.8, spread: 4.6, seed: 2602 },
    { x: -40, z: 34, height: 10.4, spread: 4.9, seed: 2603 },
    { x: 24, z: 36, height: 9.4, spread: 4.4, seed: 2606 },
    { x: 38, z: 36, height: 9.6, spread: 4.5, seed: 2607 },
    // Bauhausstraße trees West of the Administration Bridge (matching exact aerial dots at X ≈ -35, Z ∈ [-34..-22]!)
    { x: -35, z: -24, height: 10.4, spread: 4.8, seed: 2608 },
    { x: -35, z: -36, height: 10.8, spread: 5.0, seed: 2609 },
    { x: -35, z: -48, height: 10.2, spread: 4.7, seed: 2610 },
    // Solitary heritage oak on the spacious East Bauhaus lawn (`X = +50, Z = -46` visible on `bauhaus_grid.png`!)
    { x: 50, z: -46, height: 12.2, spread: 6.0, seed: 2611 },
    // Distant South park trees framing Gropiusallee plaza
    { x: -42, z: 62, height: 11.4, spread: 5.4, seed: 2612 },
    { x: 42, z: 62, height: 11.6, spread: 5.5, seed: 2613 },
    { x: 74, z: 18, height: 10.8, spread: 5.2, seed: 2614 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 4.5) + 1.5;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });

  const barkMat = pbr.createTreeBark(1.2, 2.8);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1926, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

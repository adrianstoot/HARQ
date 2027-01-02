import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import casaMusicaDataRaw from './casaMusicaContextData.json';
import { ROTUNDA_X, ROTUNDA_Z } from './casaMusicaConstants';

interface PortoBldg {
  id: number;
  name: string;
  type: string;
  h: number;
  pts: [number, number][];
}

interface CasaMusicaContextData {
  orthoSize: number;
  buildings: PortoBldg[];
}

const PORTO_DATA = casaMusicaDataRaw as unknown as CasaMusicaContextData;

export interface CasaMusicaCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

/** Authentic Porto Boavista Granite, Cream Plaster & Tall Narrow Balcony Urban Facade */
function createPortoBoavistaMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#d9d1c2';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 102) {
    ctx.fillStyle = 'rgba(90,82,70,0.16)';
    ctx.fillRect(0, y, 512, 6);
  }
  for (let r = 0; r < 5; r++) {
    const ry = r * 102 + 18;
    for (let c = 0; c < 5; c++) {
      const wx = 20 + c * 100;
      ctx.fillStyle = '#f0ebe0';
      ctx.fillRect(wx - 4, ry - 4, 48, 72);
      ctx.fillStyle = '#293540';
      ctx.fillRect(wx, ry, 40, 64);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.04 }));
}

function extrudePortoBldg(
  parent: THREE.Object3D,
  b: PortoBldg,
  facadeMat: THREE.Material,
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
  // Strictly exclude anything overlapping the Casa da Música undulating travertine plaza OR Rotunda da Boavista park!
  if (Math.abs(cx) < 56 && Math.abs(cz) < 48) return null;
  if (Math.hypot(cx - ROTUNDA_X, cz - ROTUNDA_Z) < 70) return null;
  if (b.name.toLowerCase().includes('casa da música')) return null;

  const shape = new THREE.Shape();
  shape.moveTo(b.pts[0][0], -b.pts[0][1]);
  for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
  shape.closePath();

  const h = Math.min(32.0, Math.max(6.5, b.h));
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
      uv.setXY(i, horiz / 16.0, pos.getY(i) / 14.5);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return { minX, maxX, minZ, maxZ };
}

/**
 * Builds Layer 1 of Casa da Música — REAL ROTUNDA DA BOAVISTA & PORTO (PORTUGAL):
 *  - Local 2K Georeferenced Porto Boavista Orthophoto (`casa_musica_ortho_2k.webp`, 380 × 380 m, 0.00° locked!)
 *  - ICONIC ROTUNDA DA BOAVISTA CIRCULAR PARK (`X = +142, Z = +28`) & 45 m MONUMENTO AOS HERÓIS DA GUERRA PENINSULAR
 *    locked 1:1 to the real circular monument plaza visible on `casa_musica_ortho_2k.webp`!
 *  - Radial Boavista Park Botanical Trees (`buildBotanicalGrove`) strictly cleared from plaza & all buildings!
 *  - ~490 Real Surveyed Porto Boavista GIS Buildings with authentic Portuguese terracotta roofs!
 */
export function buildCasaMusicaCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): CasaMusicaCampusResult {
  // 1) Local 2K Georeferenced Porto Boavista Orthophoto (380 × 380 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/casaMusica/casa_musica_ortho_2k.webp', 1, 1, true);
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
    roughness: 0.90,
    metalness: 0.0,
  }));
  const orthoSize = PORTO_DATA.orthoSize || 380;
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.05;
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // 2) MONUMENTO AOS HERÓIS DA GUERRA PENINSULAR AT EXACT ROTUNDA DA BOAVISTA CENTER (+142, +28)!
  const graniteMat = pbr.createRomanTravertine(4, 6);
  const bronzeMat = pbr.createPaintedSteel('#38443c', { roughness: 0.36, metalness: 0.74, cacheId: 'cm-lion-bronze' });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 7.6, 6.8, 12), graniteMat);
  ped.position.set(ROTUNDA_X, 3.4, ROTUNDA_Z);
  ped.castShadow = true;
  ped.receiveShadow = true;
  site.add(ped);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.6, 33.5, 16), graniteMat);
  col.position.set(ROTUNDA_X, 23.2, ROTUNDA_Z);
  col.castShadow = true;
  site.add(col);
  addBeveledBox(site, 3.8, 3.2, 2.4, ROTUNDA_X, 41.2, ROTUNDA_Z, bronzeMat, { radius: 0.25 });

  // 3) ~490 REAL SURVEYED PORTO BOAVISTA URBAN BUILDINGS WITH PORTUGUESE TERRACOTTA ROOFS!
  const portoMat = createPortoBoavistaMat(pbr);
  const roofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9c4c34', roughness: 0.84 }));
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of PORTO_DATA.buildings) {
    const bb = extrudePortoBldg(site, b, portoMat, roofMat);
    if (bb) bldgBoxes.push(bb);
  }

  // 4) Authentic Radial Park Trees inside Rotunda da Boavista ring (matching exact green crown ring on 2K orthophoto!)
  const candidateTrees: TreeSpec[] = [];
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2;
    const rad = i % 2 === 0 ? 44.0 : 54.0;
    candidateTrees.push({
      x: ROTUNDA_X + Math.cos(ang) * rad,
      z: ROTUNDA_Z + Math.sin(ang) * rad,
      height: 11.4 + (i % 3) * 1.4,
      spread: 5.4,
      seed: 2230 + i,
    });
  }
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 5.4) + 2.0;
    if (Math.abs(t.x) < 58 && Math.abs(t.z) < 48) return false;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(2005, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

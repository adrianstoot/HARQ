import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import kimbellDataRaw from './kimbellContextData.json';

interface FortWorthBldg {
  id: number;
  name: string;
  type: string;
  h: number;
  pts: [number, number][];
}

interface KimbellContextData {
  orthoSize: number;
  buildings: FortWorthBldg[];
}

const FW_DATA = kimbellDataRaw as unknown as KimbellContextData;

export interface KimbellCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
  waterNormalMap: THREE.Texture;
}

/** 512px Procedural Shimmering Reflecting Pool Water Normal Map */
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
      const dx = Math.cos(u * 4 + v * 3) * 0.40 + Math.cos(u * 10 - v * 7) * 0.20;
      const dy = Math.sin(v * 5 + u * 2) * 0.40 + Math.sin(v * 9 + u * 6) * 0.20;
      const idx = (y * S + x) * 4;
      d[idx] = Math.round(128 + dx * 42);
      d[idx + 1] = Math.round(128 + dy * 42);
      d[idx + 2] = 255;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(cv));
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  return tex;
}

/** Authentic Fort Worth Cultural District Limestone / Concrete Museum Context Material */
function createCulturalDistrictMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#d8d2c6';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) {
    ctx.fillStyle = 'rgba(72,68,62,0.14)';
    ctx.fillRect(0, y, 512, 8);
  }
  for (const ry of [32, 272]) {
    ctx.fillStyle = '#2d3b46';
    ctx.fillRect(28, ry, 456, 86);
    ctx.fillStyle = '#e5e0d4';
    for (let cx = 88; cx < 460; cx += 90) ctx.fillRect(cx, ry, 8, 86);
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.78, metalness: 0.08 }));
}

function extrudeDistrictBldg(
  parent: THREE.Object3D,
  b: FortWorthBldg,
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
  // Skip Kahn Building area, Renzo Piano Pavilion (crafted below), AND any building outside the faded 2K ortho edge (ZERO floating buildings!)
  if (Math.abs(cx) < 54 && Math.abs(cz) < 32) return null;
  if (Math.hypot(cx, cz) > 162) return null;
  if (b.id === 497510777) return { minX, maxX, minZ, maxZ };

  const shape = new THREE.Shape();
  shape.moveTo(b.pts[0][0], -b.pts[0][1]);
  for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
  shape.closePath();

  const h = Math.min(22.0, Math.max(6.5, b.h));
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
      uv.setXY(i, horiz / 20.0, pos.getY(i) / 12.0);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return { minX, maxX, minZ, maxZ };
}

/**
 * Builds Layer 1 of Kimbell Art Museum — REAL FORT WORTH CULTURAL DISTRICT (TEXAS):
 *  - Local 2K Georeferenced Orthophoto (`kimbell_ortho_2k.webp`, 360 × 360 m, 0.00° locked!)
 *  - Softly Feathered Texas Cultural District Lawn (`clean_cut_grass`, `depthWrite: false`)
 *  - ARCHITECTURAL HOMAGE TO RENZO PIANO'S 2013 KIMBELL PAVILION (`X ∈ [-50, +50], Z ∈ [+71, +109]`)
 *    standing right across the great lawn opposite Kahn's West porticos (exact real footprint `id=497510777`!)
 *  - 26 Surveyed Fort Worth Cultural District GIS Buildings (incl. Tadao Ando's Modern Art Museum!)
 *  - Iconic Kahn Central Yaupon Holly Grove + Real Park Perimeter Live Oak Alleys strictly cleared from cameras & buildings!
 */
export function buildKimbellCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): KimbellCampusResult {
  const waterNormalMap = createPoolNormalMap(pbr);

  // 1) Local 2K Georeferenced Fort Worth Cultural District Orthophoto (360 × 360 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/kimbell/kimbell_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = FW_DATA.orthoSize || 360;
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // Subtle distant Fort Worth ground apron beneath the orthophoto fade so ZERO horizon gaps ever appear!
  const horizonMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#6b7556', roughness: 0.96, metalness: 0.0 }));
  const horizonPlane = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), horizonMat);
  horizonPlane.rotation.x = -Math.PI / 2;
  horizonPlane.position.y = -0.14;
  site.add(horizonPlane);

  // 2) Softly Feathered Fort Worth Museum Lawn between Kahn Building & Renzo Piano Pavilion (depthWrite: false!)
  const lawnAlphaCv = document.createElement('canvas');
  lawnAlphaCv.width = 512;
  lawnAlphaCv.height = 512;
  const lctx = lawnAlphaCv.getContext('2d')!;
  const lg = lctx.createRadialGradient(256, 256, 36, 256, 256, 248);
  lg.addColorStop(0.0, '#ffffff');
  lg.addColorStop(0.32, '#ffffff');
  lg.addColorStop(0.68, '#555555');
  lg.addColorStop(1.0, '#000000');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 512, 512);
  const lawnAlpha = pbr.trackTexture(new THREE.CanvasTexture(lawnAlphaCv));

  const grassSet = pbr.loadCc0Set('clean_cut_grass', 14, 9);
  const lawnMat = pbr.createPhotoMaterial(
    grassSet,
    {
      color: '#6a7e4a',
      alphaMap: lawnAlpha,
      transparent: true,
      depthWrite: false,
      roughness: 0.94,
      normalScale: new THREE.Vector2(0.70, 0.70),
    },
    {
      scale: 0.08,
      amount: 0.07,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.94,
      cacheId: 'harq-kimbell-lawn',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(118, 66), lawnMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.015, 52.0);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // 3) RENZO PIANO'S 2013 KIMBELL PAVILION directly opposite Kahn's West Front (`X ∈ [-50, +50], Z ∈ [+71.1, +109.4]`)!
  const pianoConcrete = pbr.createVenetianTerrazzo(8, 3);
  const pianoTimber = pbr.createWhiteOak(6, 2, '#c8a472');
  const pianoGlass = pbr.createClearPlateGlass({ opacity: 0.34, color: '#9ab9cb' });
  const pianoRoof = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#98a1a8', roughness: 0.56, metalness: 0.25 }));
  const pianoLouver = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#58646e', roughness: 0.42, metalness: 0.48 }));
  // Twin glass-and-concrete Piano pavilion colonnade wings + projecting laminated Douglas-fir roof beams & louvered skylight bays!
  addBeveledBox(site, 98.0, 6.2, 26.0, 0, 3.1, 90.0, pianoConcrete, { radius: 0.02 });
  addSharpBox(site, 94.0, 5.2, 12.0, 0, 2.8, 76.5, pianoGlass, false, false);
  addBeveledBox(site, 100.0, 0.38, 38.0, 0, 6.62, 90.0, pianoRoof, { radius: 0.02 });
  for (let bx = -46; bx <= 46.5; bx += 4.6) {
    addSharpBox(site, 0.34, 0.95, 38.8, bx, 6.25, 90.0, pianoTimber);
    addSharpBox(site, 0.42, 6.0, 0.42, bx, 3.0, 71.8, pianoConcrete);
    if (bx < 44) {
      addSharpBox(site, 3.2, 0.14, 34.4, bx + 2.3, 6.86, 90.0, pianoLouver, false, true);
    }
  }

  // 4) 26 SURVEYED FORT WORTH CULTURAL DISTRICT GIS BUILDINGS (INCLUDING TADAO ANDO'S MODERN ART MUSEUM!)
  const distMat = createCulturalDistrictMat(pbr);
  const roofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#908c84', roughness: 0.86 }));
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of FW_DATA.buildings) {
    const bb = extrudeDistrictBldg(site, b, distMat, roofMat);
    if (bb) bldgBoxes.push(bb);
  }

  // 5) ICONIC KAHN YAUPON HOLLY ENTRANCE GROVE + TEXAS LIVE OAK LAWN ALLEYS (strictly cleared from sightlines!)
  const candidateTrees: TreeSpec[] = [
    // Real miniature botanical trees inside the 3 interior glass-walled Kimbell light courtyards (ZERO low-poly blobs!)
    { x: -34.8, z: -4.42, height: 4.5, spread: 2.0, seed: 2321 },
    { x: -29.6, z: -4.42, height: 4.3, spread: 1.9, seed: 2322 },
    { x: 32.2, z: -13.26, height: 4.5, spread: 2.0, seed: 2323 },
    { x: 32.2, z: 4.42, height: 4.5, spread: 2.0, seed: 2324 },
    // Symmetrical gridded Yaupon Holly grove nestled inside the C-shaped West Entrance Courtyard (leaving central entry path X ∈ [-3, +3] open!)
    { x: -8.5, z: 18.5, height: 5.4, spread: 2.8, seed: 2301 },
    { x: -8.5, z: 25.5, height: 5.2, spread: 2.7, seed: 2302 },
    { x: 8.5, z: 18.5, height: 5.4, spread: 2.8, seed: 2303 },
    { x: 8.5, z: 25.5, height: 5.2, spread: 2.7, seed: 2304 },
    // Real Fort Worth Live Oak rows framing the lawn between Kahn & Renzo Piano (clear of Points 01 & 06 sightlines!)
    { x: -58.0, z: 42.0, height: 10.6, spread: 5.4, seed: 2310 },
    { x: -38.0, z: 44.0, height: 10.2, spread: 5.2, seed: 2311 },
    { x: 58.0, z: 44.0, height: 10.8, spread: 5.4, seed: 2312 },
    { x: 76.0, z: 42.0, height: 11.2, spread: 5.6, seed: 2313 },
    { x: -64.0, z: -12.0, height: 10.4, spread: 5.2, seed: 2314 },
    { x: 86.0, z: -10.0, height: 11.0, spread: 5.4, seed: 2315 },
    { x: -34.0, z: -48.0, height: 11.2, spread: 5.4, seed: 2316 },
    { x: 34.0, z: -48.0, height: 11.2, spread: 5.4, seed: 2317 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 4.5) + 1.8;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });
  const barkMat = pbr.createTreeBark(1.2, 2.8);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1972, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh, waterNormalMap };
}

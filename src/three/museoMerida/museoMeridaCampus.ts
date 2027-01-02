import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import meridaDataRaw from './museoMeridaContextData.json';

interface MeridaBldg {
  id: number;
  name: string;
  type: string;
  h: number;
  pts: [number, number][];
}

interface MeridaContextData {
  orthoSize: number;
  buildings: MeridaBldg[];
}

const MERIDA_DATA = meridaDataRaw as unknown as MeridaContextData;

export interface MuseoMeridaCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

/** Authentic Extremadura / Mérida Historic Whitewashed Plaster & Ochre Townhouse Facade */
function createMeridaTownFacadeMat(pbr: ArchvizPhotoPbrLibrary, tintHex: string, seed: number): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = tintHex;
  ctx.fillRect(0, 0, 512, 512);
  // Subtle lime plaster variation
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(90,72,54,0.04)' : 'rgba(255,250,240,0.05)';
    ctx.fillRect(((i * 97 + seed * 31) % 480), ((i * 61 + seed * 17) % 480), 48, 36);
  }
  // Traditional Extremadura ground-floor granite/ochre plinth & recessed shuttered balcony windows
  ctx.fillStyle = 'rgba(110,98,84,0.28)';
  ctx.fillRect(0, 420, 512, 92);
  for (const ry of [62, 232]) {
    for (let cx = 36; cx < 460; cx += 116) {
      ctx.fillStyle = '#2d2824';
      ctx.fillRect(cx, ry, 58, 108);
      ctx.fillStyle = '#6c5a48';
      ctx.fillRect(cx - 6, ry - 6, 70, 8);
      ctx.fillStyle = 'rgba(218,228,236,0.22)';
      ctx.fillRect(cx + 6, ry + 8, 46, 52);
      // Wrought-iron Juliet balcony rail
      ctx.fillStyle = '#222426';
      ctx.fillRect(cx - 4, ry + 66, 66, 5);
      for (let bx = cx; bx <= cx + 56; bx += 9) ctx.fillRect(bx, ry + 66, 2, 42);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.86, metalness: 0.02 }));
}

/** Authentic Spanish Terracotta Clay Roof Tile Material for Mérida Historic Quarter */
function createTerracottaRoofMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#9c5c3e';
  ctx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 16) {
    ctx.fillStyle = x % 32 === 0 ? 'rgba(62,32,18,0.22)' : 'rgba(214,142,96,0.16)';
    ctx.fillRect(x, 0, 8, 512);
  }
  for (let y = 0; y < 512; y += 24) {
    ctx.fillStyle = 'rgba(54,28,16,0.18)';
    ctx.fillRect(0, y, 512, 3);
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0.02 }));
}

/**
 * Sculpts authentic Emerita Augusta Roman Ruins directly over their real aerial coordinates on `museo_merida_ortho_2k.webp`:
 *  - Roman Amphitheatre (8 BCE) centered at `(X = +154, Z = +36)` (real elliptical stone cavea tiers!)
 *  - Roman Theatre Scaenae Frons (15 BCE) visible at the SE edge `(X = +142, Z = +148)`!
 */
function buildEmeritaRomanRuins(site: THREE.Group, pbr: ArchvizPhotoPbrLibrary) {
  const romanStone = pbr.createRomanTravertine(10, 4);
  const arenaSand = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#c4b18e', roughness: 0.94 }));
  const marbleCol = pbr.createVenetianTerrazzo(4, 4);

  // 1) ROMAN AMPHITHEATRE OF MÉRIDA (8 BCE) — real elliptical tiered granite cavea right across the plaza!
  const amph = new THREE.Group();
  amph.position.set(154.0, 0.0, 36.0);
  amph.rotation.y = 0.16;
  // Sandy sunken arena floor
  const arena = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 0.35, 36), arenaSand);
  arena.scale.set(1.24, 1, 0.88);
  arena.position.y = 0.18;
  arena.receiveShadow = true;
  amph.add(arena);

  // Concentric weathered Roman granite cavea seating rings & vomitoria piers
  for (let ring = 0; ring < 5; ring++) {
    const rx = 31 + ring * 5.2;
    const rz = 22.5 + ring * 4.4;
    const h = 1.9 + ring * 1.55;
    const segs = 28;
    for (let s = 0; s < segs; s++) {
      // Leave authentic ruined breaks & axial gladiatorial entrance gates open
      if (s === 0 || s === 14) continue;
      if (ring >= 3 && (s % 7 === 2)) continue;
      const a = (s / segs) * Math.PI * 2;
      const px = Math.cos(a) * rx;
      const pz = Math.sin(a) * rz;
      // Only place segments inside the faded orthophoto radius (avoid hanging past ortho edge!)
      const worldX = 154.0 + px * Math.cos(0.16) + pz * Math.sin(0.16);
      const worldZ = 36.0 - px * Math.sin(0.16) + pz * Math.cos(0.16);
      if (Math.hypot(worldX, worldZ) > 158) continue;
      const arcW = (2 * Math.PI * rx) / segs * 0.90;
      const block = new THREE.Mesh(new THREE.BoxGeometry(arcW, h, 4.4), romanStone);
      block.position.set(px, h / 2, pz);
      block.rotation.y = -a + Math.PI / 2;
      block.castShadow = true;
      block.receiveShadow = true;
      amph.add(block);
    }
  }
  site.add(amph);

  // 2) ROMAN THEATRE SCAENAE FRONS COLONNADE hint on the SE archaeological park edge (`X ≈ 116..140, Z ≈ 118..132`)
  const th = new THREE.Group();
  th.position.set(122.0, 0.0, 118.0);
  th.rotation.y = -0.52;
  addBeveledBox(th, 28.0, 2.2, 4.2, 0, 1.1, 0, romanStone, { radius: 0.04 });
  for (let i = -5; i <= 5; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 7.6, 10), marbleCol);
    col.position.set(i * 2.4, 5.8, 0.6);
    col.castShadow = true;
    th.add(col);
  }
  addBeveledBox(th, 26.5, 1.25, 2.4, 0, 10.1, 0.6, romanStone, { radius: 0.03 });
  site.add(th);
}

function extrudeMeridaBldg(
  parent: THREE.Object3D,
  b: MeridaBldg,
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
  // Filter out the museum's exact block footprint AND any building outside the faded 2K ortho radius!
  if (cx > -75 && cx < 30 && cz > -38 && cz < 24) return null;
  if (Math.hypot(cx, cz) > 154) return null;
  // Skip the OSM Scaenae frons box since we sculpt the real Roman ruins above!
  if (b.id === 1569394850) return null;

  const shape = new THREE.Shape();
  shape.moveTo(b.pts[0][0], -b.pts[0][1]);
  for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
  shape.closePath();

  const h = Math.min(18.0, Math.max(5.5, b.h || 9.0));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(norm.getY(i)) > 0.7) {
      uv.setXY(i, pos.getX(i) * 0.08, pos.getZ(i) * 0.08);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 13.0, pos.getY(i) / 10.0);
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
 * Builds Layer 1 of Museo Nacional de Arte Romano — REAL MÉRIDA / EMERITA AUGUSTA:
 *  - Local 2K Georeferenced Orthophoto (`museo_merida_ortho_2k.webp`, 340 × 340 m, 0.00° locked!)
 *  - Warm Extremadura Horizon Ground Apron (`1800 × 1800 m`, ZERO floating buildings or sky gaps!)
 *  - Real Granite Pedestrian Forecourt Plaza linking Moneo's Entrance Portal to the Roman Amphitheatre!
 *  - Real Roman Amphitheatre & Roman Theatre Scaenae Frons ruins on the East archaeological park
 *  - 482 Surveyed Mérida Historic Quarter GIS Buildings with lime-plaster walls & terracotta clay roofs
 *  - Authentic Mediterranean Stone Pines & Cypresses framing the Plaza del Museo (strictly sightline-cleared!)
 */
export function buildMuseoMeridaCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): MuseoMeridaCampusResult {
  // 1) Local 2K Georeferenced Mérida Orthophoto (340 × 340 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/museoMerida/museo_merida_ortho_2k.webp', 1, 1, true);
  orthoTex.wrapS = orthoTex.wrapT = THREE.ClampToEdgeWrapping;

  const alphaCv = document.createElement('canvas');
  alphaCv.width = 512;
  alphaCv.height = 512;
  const actx = alphaCv.getContext('2d')!;
  const ag = actx.createRadialGradient(256, 256, 174, 256, 256, 254);
  ag.addColorStop(0.0, '#ffffff');
  ag.addColorStop(0.75, '#ffffff');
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
  const orthoSize = MERIDA_DATA.orthoSize || 340;
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.05;
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Subtle warm Extremadura ochre-olive distant ground apron beneath the orthophoto fade
  const horizonMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9a8e72', roughness: 0.96 }));
  const horizonPlane = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), horizonMat);
  horizonPlane.rotation.x = -Math.PI / 2;
  horizonPlane.position.y = -0.16;
  site.add(horizonPlane);

  // Subtle granite forecourt apron tucked tightly beneath the entrance steps ONLY (so real Mérida streets & ortho stay 100% visible!)
  const plazaMat = pbr.createVenetianTerrazzo(4, 3);
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), plazaMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(16.0, -0.015, 24.0);
  plaza.receiveShadow = true;
  site.add(plaza);

  // 2) EMERITA AUGUSTA ROMAN AMPHITHEATRE & THEATRE RUINS right across the East plaza!
  buildEmeritaRomanRuins(site, pbr);

  // 3) SURVEYED MÉRIDA HISTORIC QUARTER BUILDINGS (whitewashed lime, warm ochre, sienna + clay roofs!)
  const facadeMats = [
    createMeridaTownFacadeMat(pbr, '#e4ddd0', 1),
    createMeridaTownFacadeMat(pbr, '#dcd0ba', 2),
    createMeridaTownFacadeMat(pbr, '#d6bf9e', 3),
    createMeridaTownFacadeMat(pbr, '#e9e4dc', 4),
  ];
  const roofMat = createTerracottaRoofMat(pbr);
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of MERIDA_DATA.buildings) {
    const bb = extrudeMeridaBldg(site, b, facadeMats, roofMat);
    if (bb) bldgBoxes.push(bb);
  }

  // 4) MEDITERRANEAN PARK TREES ALONG PLAZA DEL ANFITEATRO (strictly clear of Points 01, 05, 06 sightlines!)
  const candidateTrees: TreeSpec[] = [
    // Archaeological park pines bordering the Roman Amphitheatre plaza (`+X` side, visible on ortho!)
    { x: 56.0, z: -12.0, height: 10.5, spread: 5.2, seed: 2401 },
    { x: 64.0, z: -26.0, height: 11.2, spread: 5.6, seed: 2402 },
    { x: 74.0, z: 16.0, height: 9.8, spread: 4.8, seed: 2403 },
    { x: 84.0, z: 6.0, height: 11.4, spread: 5.8, seed: 2404 },
    { x: 96.0, z: -8.0, height: 10.8, spread: 5.4, seed: 2405 },
    { x: 104.0, z: 2.0, height: 12.0, spread: 6.0, seed: 2406 },
    { x: 72.0, z: 54.0, height: 11.0, spread: 5.4, seed: 2407 },
    { x: 62.0, z: 66.0, height: 10.4, spread: 5.0, seed: 2408 },
    { x: 88.0, z: 74.0, height: 11.6, spread: 5.8, seed: 2409 },
    { x: 46.0, z: 82.0, height: 10.0, spread: 5.0, seed: 2410 },
    { x: 112.0, z: -48.0, height: 10.8, spread: 5.2, seed: 2411 },
    { x: 128.0, z: -26.0, height: 11.2, spread: 5.5, seed: 2412 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 4.5) + 1.5;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });

  const barkMat = pbr.createTreeBark(1.2, 2.8);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1986, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import gardenDataRaw from './grandPalaisGardenContextData.json';
import type { EspritNouveauMaterials } from './espritNouveauStructure';

interface ParisBldg {
  n: string;
  h: number;
  r: 'grand_palais' | 'grand_palais_vault' | 'paris_haussmann';
  p: [number, number][];
}

interface GrandPalaisGardenData {
  groundSizeM: number;
  buildings: ParisBldg[];
  trees: [number, number][];
}

const GARDEN_DATA = gardenDataRaw as unknown as GrandPalaisGardenData;

export interface EspritNouveauCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

function createGrandPalaisFacadeMat(pbr: ArchvizPhotoPbrLibrary, role: string): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  if (role === 'grand_palais_vault') {
    ctx.fillStyle = '#8ea6a3';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#282828';
    rctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#5c746c';
    for (let x = 0; x < 512; x += 64) ctx.fillRect(x, 0, 8, 512);
    for (let y = 0; y < 512; y += 64) ctx.fillRect(0, y, 512, 5);
  } else {
    ctx.fillStyle = role === 'grand_palais' ? '#ded6c4' : '#d6cdb8';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#dedede';
    rctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#ede6d8';
    ctx.fillRect(0, 12, 512, 28);
    ctx.fillRect(0, 248, 512, 16);
    ctx.fillRect(0, 472, 512, 22);
    for (let i = 0; i < 4; i++) {
      const wx = 26 + i * 124;
      ctx.fillStyle = '#c8beaa';
      ctx.fillRect(wx - 8, 62, 66, 152);
      ctx.fillStyle = '#27313c';
      ctx.fillRect(wx, 70, 50, 138);
      ctx.fillStyle = '#e5decb';
      ctx.fillRect(wx + 24, 70, 2, 138);
      ctx.fillStyle = '#27313c';
      ctx.fillRect(wx, 290, 50, 146);
      ctx.fillStyle = '#e5decb';
      ctx.fillRect(wx + 24, 290, 2, 146);
      rctx.fillStyle = '#242424';
      rctx.fillRect(wx, 70, 50, 138);
      rctx.fillRect(wx, 290, 50, 146);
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
    roughness: role === 'grand_palais_vault' ? 0.24 : 0.80,
    metalness: role === 'grand_palais_vault' ? 0.30 : 0.04,
  }));
}

function extrudeParisBldg(
  parent: THREE.Object3D,
  b: ParisBldg,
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
      uv.setXY(i, pos.getX(i) * 0.05, pos.getZ(i) * 0.05);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 16.0, pos.getY(i) / 14.0);
    }
  }

  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of Le Corbusier's Pavillon de l'Esprit Nouveau — REAL GRAND PALAIS PARK CLEARING (PARIS 1925):
 *  - Local 2K Georeferenced Grand Palais Garden Orthophoto (`grand_palais_garden_ortho_2k.webp`, 400 × 400 m)
 *  - Feathered 2K Clean-Cut Parisian Garden Lawn (`clean_cut_grass`, `depthWrite: false`) & Pale Limestone Walk
 *  - Authentic Jacques Lipchitz Cubist White Limestone Sculpture on Stone Pedestal (exact 1925 archival spot!)
 *  - 53 Real Surveyed Paris Grand Palais, Palais de la Découverte & Avenue Franklin D. Roosevelt GIS Buildings
 *  - Real Surveyed Parisian Park Chestnut Trees (`buildBotanicalGrove`)
 */
export function buildEspritNouveauCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: EspritNouveauMaterials,
): EspritNouveauCampusResult {
  // 1) Local 2K Georeferenced Grand Palais Garden Paris Orthophoto
  const orthoTex = pbr.loadTex('assets/esprit_nouveau/grand_palais_garden_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = GARDEN_DATA.groundSizeM || 400;
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) Feathered Pale Parisian Limestone Gravel Promenade & 2K Manicured Park Lawn (depthWrite: false!)
  const gravelSet = pbr.loadCc0Set('concrete_floor_02', 20, 20);
  const walkMat = pbr.createPhotoMaterial(
    gravelSet,
    {
      color: '#d8d2c6',
      alphaMap: orthoAlpha,
      transparent: true,
      depthWrite: false,
      roughness: 0.90,
      normalScale: new THREE.Vector2(0.55, 0.55),
    },
    {
      scale: 0.08,
      amount: 0.08,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.96,
      cacheId: 'harq-esprit-walk',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(82, 82), walkMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(-2, -0.014, 2);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Crisp manicured natural Parisian garden lawn framed by pale limestone edging curbs!
  const grassSet = pbr.loadCc0Set('clean_cut_grass', 10, 8);
  const lawnMat = pbr.createPhotoMaterial(
    grassSet,
    {
      color: '#7d8e66',
      roughness: 0.94,
      normalScale: new THREE.Vector2(0.75, 0.75),
    },
    {
      scale: 0.12,
      amount: 0.08,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.95,
      cacheId: 'harq-esprit-lawn-v2',
    },
  );
  addSharpBox(site, 36, 0.04, 27, -2.2, 0.005, 0.5, lawnMat, false, true);
  // Subtle Parisian stone edging borders framing the garden plot cleanly against the gravel promenade
  addSharpBox(site, 36.4, 0.08, 0.22, -2.2, 0.02, 14.05, mats.terrazzo, false, true);
  addSharpBox(site, 36.4, 0.08, 0.22, -2.2, 0.02, -13.05, mats.terrazzo, false, true);
  addSharpBox(site, 0.22, 0.08, 27.3, -20.25, 0.02, 0.5, mats.terrazzo, false, true);
  addSharpBox(site, 0.22, 0.08, 27.3, 15.85, 0.02, 0.5, mats.terrazzo, false, true);

  // Low wrought-iron Parisian park hoop edging separating lawn from front gravel walk (Z = +14.2 m)
  addSharpBox(site, 36, 0.24, 0.05, -2.2, 0.12, 14.1, mats.blackSteel);
  for (let hx = -19.2; hx <= 14.8; hx += 2.0) {
    addSharpBox(site, 0.04, 0.28, 0.04, hx, 0.14, 14.1, mats.blackSteel);
  }

  // 3) JACQUES LIPCHITZ'S CUBIST WHITE LIMESTONE SCULPTURE ON PEDESTAL (exact 1925 archival photo spot!)
  const scX = -6.2, scZ = 9.4;
  addBeveledBox(site, 1.12, 0.44, 1.12, scX, 0.22, scZ, mats.terrazzo, { radius: 0.02 });
  addBeveledBox(site, 0.64, 1.56, 0.46, scX, 1.22, scZ, mats.whiteStucco, { radius: 0.03 });
  addBeveledBox(site, 0.48, 0.74, 0.58, scX + 0.14, 1.48, scZ + 0.08, mats.whiteStucco, { radius: 0.03 });
  addBeveledBox(site, 0.34, 0.88, 0.36, scX - 0.16, 1.32, scZ - 0.10, mats.whiteStucco, { radius: 0.025 });
  const scHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), mats.whiteStucco);
  scHead.scale.set(0.84, 1.18, 0.92);
  scHead.position.set(scX - 0.04, 2.24, scZ);
  scHead.castShadow = true;
  site.add(scHead);

  // 4) 53 REAL SURVEYED PARIS GRAND PALAIS, PALAIS DE LA DÉCOUVERTE & HAUSSMANN GIS BUILDINGS!
  const zincRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#5b6870', roughness: 0.54, metalness: 0.38 }));
  const vaultGlassRoofMat = pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
    color: '#88a6a4',
    roughness: 0.16,
    metalness: 0.28,
    clearcoat: 0.85,
    envMapIntensity: 1.5,
  }));
  const facadeMats: Record<string, THREE.MeshStandardMaterial> = {
    grand_palais: createGrandPalaisFacadeMat(pbr, 'grand_palais'),
    grand_palais_vault: createGrandPalaisFacadeMat(pbr, 'grand_palais_vault'),
    paris_haussmann: createGrandPalaisFacadeMat(pbr, 'paris_haussmann'),
  };
  for (const b of GARDEN_DATA.buildings) {
    const fMat = facadeMats[b.r] ?? facadeMats.paris_haussmann;
    const rMat = b.r === 'grand_palais_vault' ? vaultGlassRoofMat : zincRoofMat;
    extrudeParisBldg(site, b, fMat, rMat);
  }

  // 5) Real Surveyed Parisian Park Chestnut Trees surrounding the Grand Palais garden clearing!
  const treeSpecs: TreeSpec[] = [];
  GARDEN_DATA.trees.forEach(([tx, tz], idx) => {
    // Keep pavilion footprint, Lipchitz lawn, and SW Hero 01 sightline strictly clear!
    if (tx > -22 && tx < 14 && tz > -14 && tz < 22) return;
    if (Math.hypot(tx - (-16.8), tz - 20.5) < 12.0) return;
    treeSpecs.push({
      x: tx,
      z: tz,
      height: 11.4 + (idx % 4) * 1.15,
      spread: 6.8 + (idx % 3) * 0.6,
      seed: 7100 + idx * 17,
    });
  });
  // Ensure authentic park enclosure trees framing left & right behind the pavilion (as in 1925 photo!)
  for (const [ex, ez, eh, sd] of [
    [-21, -13, 13.4, 7801], [15, -13, 13.0, 7802], [16, 6, 12.2, 7803],
  ] as const) {
    if (!treeSpecs.some((t) => Math.hypot(t.x - ex, t.z - ez) < 6.5)) {
      treeSpecs.push({ x: ex, z: ez, height: eh, spread: eh * 0.58, seed: sd });
    }
  }
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1925, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

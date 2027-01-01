import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import pavillonDataRaw from './pavillonSuisseContextData.json';

interface ParisBldg {
  n: string;
  h: number;
  r: 'maison_bresil' | 'cite_maison' | 'paris_14';
  p: [number, number][];
}

interface PavillonSuisseData {
  groundSizeM: number;
  buildings: ParisBldg[];
}

const PARIS_DATA = pavillonDataRaw as unknown as PavillonSuisseData;

export interface PavillonSuisseCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

/** Authentic Cité Internationale Universitaire de Paris Facades (incl. Le Corbusier's Maison du Brésil!) */
function createCiteUnivFacade(pbr: ArchvizPhotoPbrLibrary, role: ParisBldg['r']): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  if (role === 'maison_bresil') {
    // Le Corbusier & Lucio Costa's neighboring Maison du Brésil (1959): concrete brise-soleil + polychrome panels!
    ctx.fillStyle = '#aba69c';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#d4d4d4';
    rctx.fillRect(0, 0, 512, 512);
    const cols = ['#c45842', '#3f6e8a', '#d4a648', '#42704e'];
    for (let row = 0; row < 4; row++) {
      for (let c = 0; c < 4; c++) {
        const x = c * 128 + 12;
        const y = row * 128 + 14;
        ctx.fillStyle = '#242a30';
        ctx.fillRect(x, y, 104, 96);
        ctx.fillStyle = cols[(row + c) % cols.length];
        ctx.fillRect(x, y, 28, 96);
        rctx.fillStyle = '#282828';
        rctx.fillRect(x + 28, y, 76, 96);
      }
    }
  } else {
    // Historic Parisian Cité Universitaire limestone/brick pavilions
    ctx.fillStyle = role === 'cite_maison' ? '#d4c9b8' : '#cec5b8';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#dadada';
    rctx.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 3; row++) {
      const wy = 34 + row * 162;
      for (let c = 0; c < 5; c++) {
        const wx = 22 + c * 98;
        ctx.fillStyle = '#26313a';
        ctx.fillRect(wx, wy, 52, 98);
        ctx.fillStyle = '#e8e2d6';
        ctx.fillRect(wx + 25, wy, 3, 98);
        rctx.fillStyle = '#222222';
        rctx.fillRect(wx, wy, 52, 98);
      }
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
    roughness: 0.78,
    metalness: 0.04,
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
      uv.setXY(i, horiz / 16.0, pos.getY(i) / 11.2);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of Pavillon Suisse — REAL CITÉ INTERNATIONALE UNIVERSITAIRE DE PARIS:
 *  - Local 2K Georeferenced Paris Orthophoto (`pavillon_suisse_ortho_2k.webp`, 400 × 400 m, 0.00° locked!)
 *  - Softly Feathered Parisian Campus Park Meadow (`clean_cut_grass`, `depthWrite: false`) & gravel footpaths
 *  - 37 Real Surveyed Cité Universitaire GIS Pavilions (including Le Corbusier's neighboring Maison du Brésil!)
 *  - Parisian Park Linden & Chestnut Trees (`buildBotanicalGrove`) strictly collision-filtered!
 */
export function buildPavillonSuisseCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): PavillonSuisseCampusResult {
  // 1) Local 2K Georeferenced Cité Universitaire Paris Orthophoto (400 × 400 m, 0.00° dead-center locked!)
  const orthoTex = pbr.loadTex('assets/pavillonSuisse/pavillon_suisse_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = PARIS_DATA.groundSizeM || 400;
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) Softly Feathered Parisian Cité Universitaire Campus Lawn around Pavillon Suisse (depthWrite: false!)
  const lawnAlphaCv = document.createElement('canvas');
  lawnAlphaCv.width = 512;
  lawnAlphaCv.height = 512;
  const lctx = lawnAlphaCv.getContext('2d')!;
  const lg = lctx.createRadialGradient(256, 256, 56, 256, 256, 252);
  lg.addColorStop(0.0, '#ffffff');
  lg.addColorStop(0.42, '#ffffff');
  lg.addColorStop(0.76, '#666666');
  lg.addColorStop(1.0, '#000000');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 512, 512);
  const lawnAlpha = pbr.trackTexture(new THREE.CanvasTexture(lawnAlphaCv));

  const grassSet = pbr.loadCc0Set('clean_cut_grass', 18, 16);
  const lawnMat = pbr.createPhotoMaterial(
    grassSet,
    {
      color: '#6e8455',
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
      cacheId: 'harq-cite-univ-lawn',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(102, 84), lawnMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.014, 0);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // 3) 37 REAL SURVEYED CITÉ INTERNATIONALE UNIVERSITAIRE DE PARIS GIS BUILDINGS!
  const bresilMat = createCiteUnivFacade(pbr, 'maison_bresil');
  const maisonMat = createCiteUnivFacade(pbr, 'cite_maison');
  const parisMat = createCiteUnivFacade(pbr, 'paris_14');
  const slateRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#4c545e', roughness: 0.76, metalness: 0.14 }));
  const flatRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#8a877f', roughness: 0.85 }));

  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of PARIS_DATA.buildings) {
    const fMat = b.r === 'maison_bresil' ? bresilMat : b.r === 'cite_maison' ? maisonMat : parisMat;
    extrudeParisBldg(site, b, fMat, b.r === 'maison_bresil' ? flatRoofMat : slateRoofMat);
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

  // 4) Parisian Park Linden & Chestnut Botanical Trees — strict clearance from Pavillon Suisse, all 37 GIS buildings & sightlines!
  const candidateTrees: TreeSpec[] = [
    { x: -38, z: 14, height: 11.2, spread: 5.6, seed: 1521 },
    { x: -32, z: 28, height: 10.6, spread: 5.4, seed: 1522 },
    { x: 38, z: 16, height: 11.0, spread: 5.6, seed: 1523 },
    { x: 42, z: -12, height: 10.8, spread: 5.4, seed: 1524 },
    { x: -42, z: -26, height: 11.4, spread: 5.6, seed: 1525 },
    { x: 24, z: -32, height: 10.6, spread: 5.4, seed: 1526 },
    { x: -6, z: -36, height: 10.4, spread: 5.2, seed: 1527 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 5.5) + 2.5;
    if (t.x > -28 - pad && t.x < 28 + pad && t.z > -18 - pad && t.z < 10 + pad) return false;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1933, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

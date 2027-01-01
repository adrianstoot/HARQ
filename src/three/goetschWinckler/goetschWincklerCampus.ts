import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addSharpBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import okemosDataRaw from './okemosContextData.json';
import type { GoetschWincklerMaterials } from './goetschWincklerStructure';

interface MichHouse {
  n: string;
  h: number;
  p: [number, number][];
}

interface OkemosData {
  groundSizeM: number;
  buildings: MichHouse[];
}

const OKEMOS_DATA = okemosDataRaw as unknown as OkemosData;

export interface GoetschWincklerCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

function createMichiganHouseFacadeMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  // Warm muted Midwestern cedar/woodland siding blending organically into the Okemos forest!
  ctx.fillStyle = '#7c6a58';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#685747';
  for (let y = 0; y < 512; y += 28) ctx.fillRect(0, y, 512, 4);
  for (let i = 0; i < 4; i++) {
    const wx = 34 + i * 124;
    ctx.fillStyle = '#252d30';
    ctx.fillRect(wx, 140, 56, 120);
    ctx.fillStyle = '#b4a894';
    ctx.fillRect(wx + 26, 140, 4, 120);
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0.02 }));
}

function extrudeMichiganHouse(
  parent: THREE.Object3D,
  b: MichHouse,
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
      uv.setXY(i, pos.getX(i) * 0.08, pos.getZ(i) * 0.08);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 12.0, pos.getY(i) / 7.5);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of Frank Lloyd Wright's Goetsch-Winckler House — REAL OKEMOS, MICHIGAN WOODED RAVINE:
 *  - Local 2K Georeferenced Okemos Michigan Orthophoto (`okemos_ortho_2k.webp`, 340 × 340 m, 0.0° locked!)
 *  - Feathered 2K Midwestern Meadow Lawn (`clean_cut_grass`, `depthWrite: false`) & Crushed Gravel Carport Drive
 *  - 34 Real Surveyed Neighboring Michigan Homes tucked cleanly in the surrounding Okemos woods
 *  - Lush Autumn-Hinted Michigan Oak & Maple Ravine Woodland (`buildBotanicalGrove`) encircling the clearing!
 */
export function buildGoetschWincklerCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: GoetschWincklerMaterials,
): GoetschWincklerCampusResult {
  // 1) Local 2K Georeferenced Okemos Michigan Orthophoto (aligned 0.0° to Wright's real roof footprint!)
  const orthoTex = pbr.loadTex('assets/goetsch_winckler/okemos_ortho_2k.webp', 1, 1, true);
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
    roughness: 0.96,
    metalness: 0.0,
  }));
  const orthoSize = OKEMOS_DATA.groundSizeM || 340;
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) Feathered 2K Midwestern Woodland Clearing Lawn directly around the Usonian house (depthWrite: false!)
  const grassSet = pbr.loadCc0Set('clean_cut_grass', 18, 18);
  const lawnMat = pbr.createPhotoMaterial(
    grassSet,
    {
      color: '#76885b',
      alphaMap: orthoAlpha,
      transparent: true,
      depthWrite: false,
      roughness: 0.94,
      normalScale: new THREE.Vector2(0.80, 0.80),
    },
    {
      scale: 0.10,
      amount: 0.10,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.95,
      cacheId: 'harq-okemos-meadow',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(92, 92), lawnMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.012, 0);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Crushed pale Michigan gravel approach driveway curving straight under the East cantilevered carport!
  addSharpBox(site, 12.2, 0.04, 28.0, 9.6, 0.008, 14.2, mats.gravel, false, true);

  // 3) Real Surveyed Neighboring Okemos Michigan Woodland Cottages (capped low 4.2 m behind the forest belt!)
  const houseFacadeMat = createMichiganHouseFacadeMat(pbr);
  const shingleRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#4c433b', roughness: 0.88 }));
  for (const b of OKEMOS_DATA.buildings) {
    extrudeMichiganHouse(site, { ...b, h: Math.min(4.2, b.h) }, houseFacadeMat, shingleRoofMat);
  }

  // 4) Lush Autumn-Hinted Michigan Oak & Maple Ravine Woodland encircling Wright's 1.7-acre lot!
  //    Carefully preserves SE Carport Hero 01, South Garden Glass 02, and Bedroom Wing 06 sightlines!
  const treeSpecs: TreeSpec[] = [
    // South ravine backdrop woodland framing the floor-to-ceiling glass studio view
    { x: -20, z: -18, height: 13.6, spread: 7.4, seed: 9601 },
    { x: -8, z: -24, height: 14.4, spread: 8.0, seed: 9602 },
    { x: 6, z: -22, height: 13.8, spread: 7.6, seed: 9603 },
    { x: 18, z: -17, height: 13.2, spread: 7.2, seed: 9604 },
    { x: 26, z: -8, height: 12.8, spread: 6.8, seed: 9605 },
    // West & North perimeter Michigan oak grove
    { x: -26, z: -4, height: 13.8, spread: 7.6, seed: 9606 },
    { x: -24, z: 12, height: 12.6, spread: 6.8, seed: 9607 },
    { x: -12, z: 22, height: 13.0, spread: 7.0, seed: 9608 },
    { x: 0, z: 24, height: 12.4, spread: 6.6, seed: 9609 },
    // East woodland edge framing the approach drive cleanly outside Hero 01 camera cone
    { x: 26, z: 6, height: 13.2, spread: 7.2, seed: 9610 },
    { x: 28, z: 22, height: 12.6, spread: 6.8, seed: 9611 },
    // Distant ravine background depth trees
    { x: -34, z: -22, height: 14.2, spread: 8.0, seed: 9612 },
    { x: 16, z: -32, height: 14.0, spread: 7.8, seed: 9613 },
    { x: -22, z: 28, height: 13.4, spread: 7.4, seed: 9614 },
  ];
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1940, { pinnate: false, autumnHint: true }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import vallDataRaw from './vallHebronContextData.json';
import type { RepublicPavilionMaterials } from './republicPavilionStructure';

interface BcnBldg {
  n: string;
  h: number;
  r: 'bcn_residential' | 'bcn_civic';
  p: [number, number][];
}

interface VallHebronData {
  groundSizeM: number;
  buildings: BcnBldg[];
  trees: [number, number][];
}

const VALL_DATA = vallDataRaw as unknown as VallHebronData;

export interface RepublicPavilionCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

/** Authentic Barcelona Vall d'Hebron Catalan brick & ochre stucco residential/civic facade texture */
function createBarcelonaFacadeMat(pbr: ArchvizPhotoPbrLibrary, role: string): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  const isRes = role === 'bcn_residential';
  ctx.fillStyle = isRes ? '#c58d6b' : '#ddd4c2';
  ctx.fillRect(0, 0, 512, 512);
  rctx.fillStyle = '#dcdcdc';
  rctx.fillRect(0, 0, 512, 512);
  // Horizontal Barcelona balcony floor slabs
  ctx.fillStyle = '#ece5d8';
  for (let y = 0; y < 512; y += 128) ctx.fillRect(0, y + 108, 512, 20);
  // Recessed Mediterranean loggia windows with dark shutters
  for (let row = 0; row < 4; row++) {
    const ry = row * 128 + 20;
    for (let col = 0; col < 4; col++) {
      const wx = 22 + col * 124;
      ctx.fillStyle = '#25313a';
      ctx.fillRect(wx, ry, 76, 82);
      ctx.fillStyle = '#c8c0b0';
      ctx.fillRect(wx + 37, ry, 2, 82);
      rctx.fillStyle = '#242424';
      rctx.fillRect(wx, ry, 76, 82);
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
    roughness: 0.80,
    metalness: 0.04,
  }));
}

function extrudeBcnBldg(
  parent: THREE.Object3D,
  b: BcnBldg,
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
      uv.setXY(i, horiz / 15.0, pos.getY(i) / 13.0);
    }
  }

  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of Sert & Lacasa's 1937 Spanish Republic Pavilion — REAL VALL D'HEBRON, BARCELONA:
 *  - Local 2K Georeferenced Vall d'Hebron Barcelona Orthophoto (`vall_hebron_ortho_2k.webp`, 400 × 400 m)
 *  - Feathered Pale Barcelona Limestone/Concrete Esplanade (`concrete_floor_02`, `depthWrite: false`)
 *  - Alberto Sánchez's Legendary 12.5-meter Surrealist Monolith Totem («El pueblo español tiene un camino que conduce a una estrella»)
 *  - 52 Real Surveyed Barcelona Vall d'Hebron GIS Buildings + Real Mediterranean Park Trees (`buildBotanicalGrove`)
 */
export function buildRepublicPavilionCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: RepublicPavilionMaterials,
): RepublicPavilionCampusResult {
  // 1) Local 2K Georeferenced Barcelona Vall d'Hebron Orthophoto (aligned 0.0° to the real 1992 Pavilion footprint!)
  const orthoTex = pbr.loadTex('assets/republic_pavilion/vall_hebron_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = VALL_DATA.groundSizeM || 400;
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) Feathered Pale Montjuïc Limestone / Concrete Esplanade directly under the pavilion & front plaza (depthWrite: false!)
  const esplanadeSet = pbr.loadCc0Set('concrete_floor_02', 20, 18);
  const esplanadeMat = pbr.createPhotoMaterial(
    esplanadeSet,
    {
      color: '#d2ccc0',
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
      cacheId: 'harq-rep-esplanade',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(86, 78), esplanadeMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(1, -0.012, 6);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // 3) ALBERTO SÁNCHEZ'S LEGENDARY 12.5-METER SURREALIST MONOLITH TOTEM!
  // («El pueblo español tiene un camino que conduce a una estrella»)
  const totX = 18.4, totZ = 19.6;
  addBeveledBox(site, 2.3, 0.58, 2.3, totX, 0.29, totZ, mats.stonePlaza, { radius: 0.025 });
  const segs: [number, number, number, number, number, number][] = [
    [1.30, 2.6, 1.08, 0.0, 1.88, 0.05],
    [1.08, 2.8, 0.90, 0.14, 4.52, -0.06],
    [0.88, 2.6, 0.74, -0.12, 7.12, 0.08],
    [0.64, 2.4, 0.58, 0.10, 9.52, -0.05],
    [0.44, 1.8, 0.40, -0.06, 11.52, 0.04],
  ];
  for (const [tw, th, td, ox, ty, rotY] of segs) {
    const seg = addBeveledBox(site, tw, th, td, totX + ox, ty, totZ, mats.plasterWarm, { radius: 0.04 });
    seg.rotation.y = rotY;
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), mats.redSteel);
  star.position.set(totX, 12.72, totZ);
  star.castShadow = true;
  site.add(star);

  // 4) 52 REAL SURVEYED BARCELONA VALL D'HEBRON GIS BUILDINGS!
  const bcnRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9c664e', roughness: 0.76, metalness: 0.06 }));
  const flatRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#8e8a82', roughness: 0.84, metalness: 0.04 }));
  const resMat = createBarcelonaFacadeMat(pbr, 'bcn_residential');
  const civicMat = createBarcelonaFacadeMat(pbr, 'bcn_civic');
  for (const b of VALL_DATA.buildings) {
    extrudeBcnBldg(site, b, b.r === 'bcn_residential' ? resMat : civicMat, b.r === 'bcn_residential' ? bcnRoofMat : flatRoofMat);
  }

  // 5) Real Mediterranean Park Trees framing Vall d'Hebron park hillside behind & flanking the pavilion!
  const treeSpecs: TreeSpec[] = [];
  VALL_DATA.trees.forEach(([tx, tz], idx) => {
    if (Math.abs(tx) < 22 && Math.abs(tz) < 22) return;
    if (Math.hypot(tx - 17.5, tz - 36.5) < 12) return;
    treeSpecs.push({ x: tx, z: tz, height: 10.6 + (idx % 3) * 1.1, spread: 6.4, seed: 8100 + idx * 17 });
  });
  for (const [ex, ez, eh, sd] of [
    [-26, -18, 11.8, 8801], [-8, -22, 12.2, 8802], [14, -22, 11.4, 8803],
    [32, -14, 11.0, 8804], [-32, 12, 11.5, 8805],
    [-22, 28, 10.6, 8807], [34, 30, 11.2, 8808],
  ] as const) {
    if (!treeSpecs.some((t) => Math.hypot(t.x - ex, t.z - ez) < 6.5)) {
      treeSpecs.push({ x: ex, z: ez, height: eh, spread: eh * 0.58, seed: sd });
    }
  }
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1937, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

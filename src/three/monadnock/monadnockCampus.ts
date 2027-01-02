import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import monadnockDataRaw from './monadnockContextData.json';

interface LoopBldg {
  id: number;
  name: string;
  type: string;
  h: number;
  pts: [number, number][];
}

interface MonadnockContextData {
  orthoSize: number;
  buildings: LoopBldg[];
}

const LOOP_DATA = monadnockDataRaw as unknown as MonadnockContextData;

export interface MonadnockCampusResult {
  groundMesh: THREE.Mesh;
  ctaTrain: THREE.Group;
}

/** Authentic Chicago Loop Terra-Cotta, Limestone & Steel High-Rise Context Facade Material */
function createChicagoLoopMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#9a8f82';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = 'rgba(42,38,34,0.28)';
    ctx.fillRect(0, y, 512, 8);
  }
  for (let r = 0; r < 8; r++) {
    const ry = r * 64 + 14;
    for (let c = 0; c < 6; c++) {
      const wx = c * 84 + 12;
      ctx.fillStyle = '#25313d';
      ctx.fillRect(wx, ry, 62, 42);
      ctx.fillStyle = 'rgba(180,204,222,0.24)';
      ctx.fillRect(wx + 4, ry + 4, 24, 34);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.72, metalness: 0.14 }));
}

function extrudeLoopTower(
  parent: THREE.Object3D,
  b: LoopBldg,
  facadeMat: THREE.Material,
  roofMat: THREE.Material,
) {
  if (!b.pts || b.pts.length < 3) return;
  const cx = b.pts.reduce((s, p) => s + p[0], 0) / b.pts.length;
  const cz = b.pts.reduce((s, p) => s + p[1], 0) / b.pts.length;
  // Exclude anything overlapping Monadnock block footprint
  if (Math.abs(cx) < 62 && Math.abs(cz) < 12) return;

  const shape = new THREE.Shape();
  shape.moveTo(b.pts[0][0], -b.pts[0][1]);
  for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
  shape.closePath();

  const h = Math.min(130.0, Math.max(8.0, b.h));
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
      uv.setXY(i, horiz / 18.0, pos.getY(i) / 22.0);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of the Monadnock Building — REAL CHICAGO LOOP (53 W. JACKSON BLVD):
 *  - Local 2K Georeferenced Chicago Loop Orthophoto (`monadnock_ortho_2k.webp`, 340 × 340 m, 0.00° locked!)
 *  - 109 Real Surveyed Chicago Loop Skyscrapers (`monadnockContextData.json`: Fisher Building, Union League Club,
 *    The Standard Club, Kluczynski Federal Building, Harold Washington Library!)
 *  - REAL VAN BUREN STREET CHICAGO "L" ELEVATED STEEL TRESTLE VIADUCT (`X = +68 m`, `Y = +6.6 m`) + LIVE CTA TRAIN!
 */
export function buildMonadnockCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): MonadnockCampusResult {
  // 1) Local 2K Georeferenced Chicago Loop Orthophoto (340 × 340 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/monadnock/monadnock_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = LOOP_DATA.orthoSize || 340;
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.04;
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Granite-curbed Chicago Loop sidewalk apron surrounding the Monadnock block
  const sidewalkMat = pbr.createVenetianTerrazzo(14, 4);
  addSharpBox(site, 128.0, 0.14, 27.6, 0, 0.07, 0, sidewalkMat, false, true);

  // 2) REAL VAN BUREN STREET CHICAGO "L" ELEVATED STEEL VIADUCT (X = +68.0 m, running along Z!)
  const trestleMat = pbr.createPaintedSteel('#2b3036', { roughness: 0.50, metalness: 0.72, cacheId: 'mon-l-steel' });
  const tieMat = pbr.createWhiteOak(4, 2, '#5a3d28');
  const railMat = pbr.createPaintedSteel('#7a828c', { roughness: 0.28, metalness: 0.88, cacheId: 'mon-l-rail' });
  const LX = 68.0;
  const LY = 6.6;
  // Twin steel plate deck girders spanning 260 m across Van Buren Street
  addSharpBox(site, 0.48, 1.35, 260.0, LX - 3.6, LY, 0, trestleMat);
  addSharpBox(site, 0.48, 1.35, 260.0, LX + 3.6, LY, 0, trestleMat);
  addSharpBox(site, 7.6, 0.24, 260.0, LX, LY + 0.55, 0, tieMat, false, true);
  // Steel running rails for twin Loop tracks
  for (const rx of [-2.4, -1.0, 1.0, 2.4]) {
    addSharpBox(site, 0.10, 0.14, 260.0, LX + rx, LY + 0.74, 0, railMat, false, false);
  }
  // Riveted steel trestle column bents every 14 m
  for (let lz = -112; lz <= 112; lz += 14.0) {
    addSharpBox(site, 0.46, LY, 0.46, LX - 3.6, LY / 2, lz, trestleMat);
    addSharpBox(site, 0.46, LY, 0.46, LX + 3.6, LY / 2, lz, trestleMat);
    addSharpBox(site, 7.8, 0.72, 0.44, LX, LY - 0.5, lz, trestleMat);
  }

  // LIVE ANIMATED STAINLESS-STEEL CHICAGO CTA "L" 4-CAR ELEVATED TRAIN!
  const ctaTrain = new THREE.Group();
  const trainSteel = pbr.createPaintedSteel('#b4bcc4', { roughness: 0.28, metalness: 0.82, cacheId: 'mon-cta-steel' });
  const trainWin = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#1b2632', roughness: 0.14, metalness: 0.5 }));
  const stripeRed = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#b82a2a', roughness: 0.35 }));
  const headGlow = pbr.trackMaterial(new THREE.MeshBasicMaterial({ color: '#fff3cc' }));
  for (let c = 0; c < 4; c++) {
    const cz = -24 + c * 15.6;
    addBeveledBox(ctaTrain, 2.85, 3.15, 14.6, 0, 1.85, cz, trainSteel, { radius: 0.08 });
    addSharpBox(ctaTrain, 2.90, 0.26, 14.4, 0, 1.35, cz, stripeRed, false, false);
    addSharpBox(ctaTrain, 2.92, 0.95, 12.6, 0, 2.25, cz, trainWin, false, false);
  }
  addSharpBox(ctaTrain, 0.38, 0.38, 0.10, -0.8, 1.4, 30.2, headGlow, false, false);
  addSharpBox(ctaTrain, 0.38, 0.38, 0.10, 0.8, 1.4, 30.2, headGlow, false, false);
  ctaTrain.position.set(LX - 1.7, LY + 0.78, 0);
  site.add(ctaTrain);

  // 3) 109 REAL SURVEYED CHICAGO LOOP SKYSCRAPERS!
  const loopMat = createChicagoLoopMat(pbr);
  const roofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#4c4c4a', roughness: 0.86 }));
  for (const b of LOOP_DATA.buildings) {
    extrudeLoopTower(site, b, loopMat, roofMat);
  }

  return { groundMesh, ctaTrain };
}

import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox } from '@/three/shared/archvizStreetKit';
import piscinasDataRaw from './piscinasLecaContextData.json';

interface MatosinhosBldg {
  id: number;
  name: string;
  type: string;
  h: number;
  pts: [number, number][];
}

interface PiscinasContextData {
  orthoSize: number;
  buildings: MatosinhosBldg[];
}

const MATOSINHOS_DATA = piscinasDataRaw as unknown as PiscinasContextData;

export interface PiscinasLecaCampusResult {
  groundMesh: THREE.Mesh;
  oceanNormalMap: THREE.Texture;
}

/** 512px Procedural Animated Atlantic Ocean Wave Normal Map */
function createAtlanticNormalMap(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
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
      const dx = Math.cos(u * 3 + v * 5) * 0.45 + Math.cos(u * 8 - v * 6) * 0.28 + Math.sin(u * 14 + v * 10) * 0.16;
      const dy = Math.sin(v * 6 + u * 2) * 0.52 + Math.sin(v * 11 - u * 5) * 0.26 + Math.cos(v * 16 + u * 8) * 0.14;
      const idx = (y * S + x) * 4;
      d[idx] = Math.round(128 + dx * 52);
      d[idx + 1] = Math.round(128 + dy * 52);
      d[idx + 2] = 255;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(cv));
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(42, 42);
  return tex;
}

/** Authentic Matosinhos / Leça da Palmeira Coastal Portuguese White Modernist Apartment Facade */
function createMatosinhosMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#e4e0d8';
  ctx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 6; r++) {
    const ry = r * 85 + 14;
    // Recessed coastal balcony loggias characteristic of Av. da Liberdade slabs!
    ctx.fillStyle = '#33404a';
    ctx.fillRect(24, ry, 464, 48);
    ctx.fillStyle = '#f2efe8';
    ctx.fillRect(24, ry + 36, 464, 16);
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.80, metalness: 0.04 }));
}

function extrudeCoastalBldg(
  parent: THREE.Object3D,
  b: MatosinhosBldg,
  facadeMat: THREE.Material,
  roofMat: THREE.Material,
) {
  // CRITICAL: Skip OSM way 599868145 ("Piscina das Marés") so our hand-crafted Siza pavilions sit 100% cleanly!
  if (b.id === 599868145 || b.name.toLowerCase().includes('piscina')) return;
  if (!b.pts || b.pts.length < 3) return;
  const shape = new THREE.Shape();
  shape.moveTo(b.pts[0][0], -b.pts[0][1]);
  for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
  shape.closePath();

  const h = Math.min(24.0, Math.max(5.5, b.h));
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
      uv.setXY(i, horiz / 16.0, pos.getY(i) / 14.0);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.position.y = 4.2; // Seated cleanly on top of the +4.2 m Avenida da Liberdade coastal plateau!
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of Piscinas das Marés — REAL LEÇA DA PALMEIRA COAST & ENDLESS ATLANTIC OCEAN:
 *  - Local 2K Georeferenced Coastal Orthophoto (`piscinas_leca_ortho_2k.webp`, 360 × 360 m, 0.00° locked!)
 *  - ENDLESS 2600 × 2400 m Animated Deep-Teal Atlantic Ocean stretching cleanly to the Western Horizon (+Z)!
 *  - Subtle translucent Atlantic surf foam bands hugging the dark coastal granite reef!
 *  - 46 Real Surveyed Matosinhos / Av. da Liberdade Coastal Buildings seated at the +4.2 m coastal plateau!
 */
export function buildPiscinasLecaCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): PiscinasLecaCampusResult {
  // 1) Local 2K Georeferenced Leça da Palmeira Orthophoto (360 × 360 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/piscinasLeca/piscinas_leca_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = MATOSINHOS_DATA.orthoSize || 360;
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.05;
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // 2) ENDLESS 2600 × 2400 m ANIMATED ATLANTIC OCEAN HORIZON (+Z > +34 m)!
  const oceanNormalMap = createAtlanticNormalMap(pbr);
  const oceanMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#154659',
    roughness: 0.16,
    metalness: 0.38,
    normalMap: oceanNormalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    envMapIntensity: 1.55,
  }));
  const oceanOuter = new THREE.Mesh(new THREE.PlaneGeometry(2800, 2400), oceanMat);
  oceanOuter.rotation.x = -Math.PI / 2;
  oceanOuter.position.set(0, -0.32, 1236);
  oceanOuter.receiveShadow = true;
  site.add(oceanOuter);

  // Translucent shimmering coastal surf overlay right over the orthophoto water coves
  const surfMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#1c5a6c',
    roughness: 0.14,
    metalness: 0.44,
    normalMap: oceanNormalMap,
    normalScale: new THREE.Vector2(0.42, 0.42),
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    envMapIntensity: 1.55,
  }));
  const surfPlane = new THREE.Mesh(new THREE.PlaneGeometry(460, 260), surfMat);
  surfPlane.rotation.x = -Math.PI / 2;
  surfPlane.position.set(0, -0.02, 168);
  site.add(surfPlane);

  // Soft white Atlantic sea-foam ribbons curling along the outer granite rocks!
  const foamMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#eef5f7',
    roughness: 0.65,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  }));
  for (const [fx, fz, fw, fd, rot] of [
    [-46, 38, 16, 2.2, 0.2],
    [-22, 46, 20, 2.4, -0.1],
    [4, 44, 18, 2.0, 0.18],
    [32, 34, 22, 2.2, -0.12],
    [-70, 42, 24, 2.6, 0.15],
  ] as const) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), foamMat);
    f.rotation.x = -Math.PI / 2;
    f.rotation.z = rot;
    f.position.set(fx, 0.04, fz);
    site.add(f);
  }

  // Coastal Avenida da Liberdade asphalt roadway deck elevated smoothly behind Siza's +4.2 m retaining wall!
  const asphaltMat = pbr.createAsphalt(14, 3);
  addBeveledBox(site, 240.0, 4.15, 36.0, 0, 2.075, -72.0, asphaltMat, { radius: 0.02, cast: false });

  // 3) 46 REAL SURVEYED MATOSINHOS / LEÇA DA PALMEIRA COASTAL BUILDINGS!
  const bldgMat = createMatosinhosMat(pbr);
  const roofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#8f887d', roughness: 0.86 }));
  for (const b of MATOSINHOS_DATA.buildings) {
    extrudeCoastalBldg(site, b, bldgMat, roofMat);
  }

  return { groundMesh, oceanNormalMap };
}

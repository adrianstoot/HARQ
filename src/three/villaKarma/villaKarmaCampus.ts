import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import villaKarmaDataRaw from './villaKarmaContextData.json';

interface ClarensBldg {
  id: number;
  name: string;
  type: string;
  h: number;
  pts: [number, number][];
}

interface VillaKarmaContextData {
  orthoSize: number;
  buildings: ClarensBldg[];
}

const CLARENS_DATA = villaKarmaDataRaw as unknown as VillaKarmaContextData;

export interface VillaKarmaCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
  lakeNormalMap: THREE.Texture;
}

/** 512px Procedural Animated Lake Geneva Water Normal Map */
function createLakeNormalMap(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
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
      const dx = Math.cos(u * 4 + v * 2) * 0.45 + Math.cos(u * 9 - v * 5) * 0.25 + Math.sin(u * 15 + v * 11) * 0.14;
      const dy = Math.sin(v * 5 + u * 2) * 0.45 + Math.sin(v * 8 + u * 6) * 0.25 + Math.cos(v * 14 - u * 9) * 0.14;
      const idx = (y * S + x) * 4;
      d[idx] = Math.round(128 + dx * 48);
      d[idx + 1] = Math.round(128 + dy * 48);
      d[idx + 2] = 255;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(cv));
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  return tex;
}

/** Authentic Swiss Riviera / Montreux Belle-Époque & Modernist Stucco Facade Material */
function createSwissVillaMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#ddd7ca';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 128) {
    ctx.fillStyle = 'rgba(95,88,76,0.12)';
    ctx.fillRect(0, y, 512, 6);
  }
  for (const ry of [38, 168, 298, 412]) {
    for (let i = 0; i < 4; i++) {
      const wx = 32 + i * 124;
      ctx.fillStyle = '#f2eee4';
      ctx.fillRect(wx - 4, ry - 4, 52, 82);
      ctx.fillStyle = '#2d3b46';
      ctx.fillRect(wx, ry, 44, 74);
      // Warm Alpine shutter hint
      ctx.fillStyle = '#536258';
      ctx.fillRect(wx - 13, ry, 10, 74);
      ctx.fillRect(wx + 47, ry, 10, 74);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.02 }));
}

function extrudeSwissBldg(
  parent: THREE.Object3D,
  b: ClarensBldg,
  facadeMat: THREE.Material,
  roofMat: THREE.Material,
  glasshouseMat: THREE.Material,
) {
  if (!b.pts || b.pts.length < 3) return;
  const shape = new THREE.Shape();
  shape.moveTo(b.pts[0][0], -b.pts[0][1]);
  for (let i = 1; i < b.pts.length; i++) shape.lineTo(b.pts[i][0], -b.pts[i][1]);
  shape.closePath();

  const h = b.type === 'greenhouse' ? 3.8 : Math.min(18.0, Math.max(4.5, b.h));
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
      uv.setXY(i, horiz / 14.0, pos.getY(i) / 11.5);
    }
  }
  const mesh = new THREE.Mesh(geo, b.type === 'greenhouse' ? [glasshouseMat, glasshouseMat] : [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of Villa Karma — REAL CLARENS PENINSULA & ENDLESS LAKE GENEVA (SWITZERLAND):
 *  - Local 2K Georeferenced Clarens Orthophoto (`villa_karma_ortho_2k.webp`, 340 × 340 m, 0.00° locked!)
 *  - ENDLESS 2400 × 2400 m Animated Shimmering Lake Geneva Horizon (`Z > +30`) seamlessly framing the real peninsula
 *    + Distant Savoy Alps mountain chain silhouette rising across the French shore of Lac Léman!
 *  - Softly feathered circular Swiss lakeside lawn (`clean_cut_grass`, `depthWrite: false`) & Jura stone lakeside seawall
 *  - 44 Real Surveyed Clarens-Montreux GIS Buildings + Collision-Filtered Lakeside Botanical Pines & Plane Trees!
 */
export function buildVillaKarmaCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
): VillaKarmaCampusResult {
  // 1) Local 2K Georeferenced Clarens Peninsula Orthophoto (340 × 340 m, 0.00° locked!)
  const orthoTex = pbr.loadTex('assets/villaKarma/villa_karma_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = CLARENS_DATA.orthoSize || 340;
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.04;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) ENDLESS 2400 × 2400 m ANIMATED SHIMMERING LAKE GENEVA (LAC LÉMAN) HORIZON!
  //    Sits seamlessly below the Clarens peninsula at Y = -0.18 m, with a feathered shoreline mask so the real
  //    orthophoto peninsula, circular lawn, beach & Rue du Lac stay crisp while shimmering turquoise-blue Alpine water
  //    stretches infinitely to the Savoy Alps across the lake!
  const lakeNormalMap = createLakeNormalMap(pbr);
  const lakeMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#1b5369',
    roughness: 0.14,
    metalness: 0.42,
    normalMap: lakeNormalMap,
    normalScale: new THREE.Vector2(0.42, 0.42),
    envMapIntensity: 1.55,
  }));
  // Endless main Lake Geneva plane spanning South/West (+Z ∈ [+68, +2468]) & underlapping outer edges cleanly!
  const lakeOuter = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2400), lakeMat);
  lakeOuter.rotation.x = -Math.PI / 2;
  lakeOuter.position.set(140, -0.22, 1268);
  lakeOuter.receiveShadow = true;
  site.add(lakeOuter);
  // Subtle shimmering translucent water overlay matching the real shoreline coves inside the 2K orthophoto
  const lakeCoveMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#1d5c72',
    roughness: 0.12,
    metalness: 0.48,
    normalMap: lakeNormalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    envMapIntensity: 1.6,
  }));
  const lakeCove = new THREE.Mesh(new THREE.PlaneGeometry(460, 260), lakeCoveMat);
  lakeCove.rotation.x = -Math.PI / 2;
  lakeCove.position.set(40, -0.02, 178);
  site.add(lakeCove);

  // Subtle Savoy Alps mountain horizon silhouette across Lake Geneva (Z ≈ +780 m, never obscuring the close villa!)
  const alpMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#6b7e92',
    roughness: 0.96,
    metalness: 0.0,
  }));
  for (const [ax, r, h, az] of [
    [-560, 260, 118, 860],
    [-260, 310, 152, 890],
    [80, 340, 168, 910],
    [420, 290, 138, 880],
    [740, 250, 112, 850],
  ] as const) {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), alpMat);
    peak.position.set(ax, h * 0.45 - 8, az);
    peak.rotation.y = ax * 0.01;
    site.add(peak);
  }

  // 3) Softly Feathered Circular Swiss Lakeside Lawn directly in front of Villa Karma (+Z, depthWrite: false!)
  const lawnAlphaCv = document.createElement('canvas');
  lawnAlphaCv.width = 512;
  lawnAlphaCv.height = 512;
  const lctx = lawnAlphaCv.getContext('2d')!;
  const lg = lctx.createRadialGradient(256, 256, 56, 256, 256, 250);
  lg.addColorStop(0.0, '#ffffff');
  lg.addColorStop(0.45, '#ffffff');
  lg.addColorStop(0.76, '#666666');
  lg.addColorStop(1.0, '#000000');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 512, 512);
  const lawnAlpha = pbr.trackTexture(new THREE.CanvasTexture(lawnAlphaCv));

  const grassSet = pbr.loadCc0Set('clean_cut_grass', 12, 12);
  const lawnMat = pbr.createPhotoMaterial(
    grassSet,
    {
      color: '#6e844e',
      alphaMap: lawnAlpha,
      transparent: true,
      depthWrite: false,
      roughness: 0.94,
      normalScale: new THREE.Vector2(0.72, 0.72),
    },
    {
      scale: 0.10,
      amount: 0.07,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.94,
      cacheId: 'harq-villa-karma-lawn',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(54, 54), lawnMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.012, 26.0);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Crisp Jura limestone seawall bastion along the real circular lawn peninsula rim (+Z ≈ 53 m)
  const stoneMat = pbr.createRomanTravertine(8, 2);
  addBeveledBox(site, 36.0, 1.25, 1.4, -2.0, -0.45, 53.5, stoneMat, { radius: 0.02, cast: true });

  // 4) 44 REAL SURVEYED CLARENS-MONTREUX SWISS RIVIERA NEIGHBOR BUILDINGS!
  const villaMat = createSwissVillaMat(pbr);
  const roofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#6b473a', roughness: 0.84 }));
  const glasshouseMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#c2ccd1',
    roughness: 0.25,
    metalness: 0.35,
  }));
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of CLARENS_DATA.buildings) {
    extrudeSwissBldg(site, b, villaMat, roofMat, glasshouseMat);
    if (b.pts && b.pts.length >= 3) {
      let minX = Infinity; let maxX = -Infinity; let minZ = Infinity; let maxZ = -Infinity;
      for (const [px, pz] of b.pts) {
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (pz < minZ) minZ = pz;
        if (pz > maxZ) maxZ = pz;
      }
      bldgBoxes.push({ minX, maxX, minZ, maxZ });
    }
  }

  // 5) Real Clarens Lakeside Park Trees matching the real orthophoto tree groves (clear of villa, pool, lawn & cameras!)
  const candidateTrees: TreeSpec[] = [
    { x: 44.0, z: 32.0, height: 14.2, spread: 6.8, seed: 1701 }, // Big lakeside weeping plane tree on SE point!
    { x: -25.0, z: 42.0, height: 12.6, spread: 5.8, seed: 1702 },
    { x: -34.0, z: 22.0, height: 11.8, spread: 5.2, seed: 1703 },
    { x: 48.0, z: -8.0, height: 12.4, spread: 5.6, seed: 1704 },
    { x: 22.0, z: -24.0, height: 11.6, spread: 5.2, seed: 1705 },
    { x: -34.0, z: -22.0, height: 12.2, spread: 5.5, seed: 1706 },
    { x: -50.0, z: 38.0, height: 11.4, spread: 5.2, seed: 1707 },
    { x: 64.0, z: -18.0, height: 12.8, spread: 5.8, seed: 1708 },
    { x: -22.0, z: -48.0, height: 13.0, spread: 6.0, seed: 1709 },
    { x: 18.0, z: -52.0, height: 12.5, spread: 5.8, seed: 1710 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 5.6) + 2.4;
    // Clear Villa Karma + reflecting pool court + north gallery + arrival court + circular lawn
    if (t.x > -32 - pad && t.x < 40 + pad && t.z > -16 - pad && t.z < 16 + pad) return false;
    if (Math.hypot(t.x, t.z - 26) < 18 + pad * 0.5) return false;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1904, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh, lakeNormalMap };
}

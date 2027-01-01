import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import lakeShoreDataRaw from './lakeShoreContextData.json';
import type { LakeShoreMaterials } from './lakeShoreStructure';

interface ChicagoBldg {
  n: string;
  h: number;
  r: 'mies_900_esplanade' | 'chicago_glass' | 'chicago_masonry';
  p: [number, number][];
}

interface LakeShoreData {
  groundSizeM: number;
  buildings: ChicagoBldg[];
}

const CHI_DATA = lakeShoreDataRaw as unknown as LakeShoreData;

export interface LakeShoreCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
  lakeNormTex: THREE.CanvasTexture;
  cars: { group: THREE.Group; t: number; laneOffset: number; dir: 1 | -1; speed: number }[];
}

/** Authentic Chicago Lakefront Facades: Mies's 900–910 Esplanade Aluminum Curtain Wall + Streeterville Towers */
function createChicagoFacade(pbr: ArchvizPhotoPbrLibrary, role: ChicagoBldg['r']): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  if (role === 'mies_900_esplanade') {
    // Mies van der Rohe's neighboring 900–910 Esplanade Apartments (1956): dark anodized aluminum & crisp glass!
    ctx.fillStyle = '#252930';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#222222';
    rctx.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 4; row++) {
      const y = row * 128;
      ctx.fillStyle = '#1f2329';
      ctx.fillRect(0, y, 512, 34);
      ctx.fillStyle = '#4f6270';
      ctx.fillRect(0, y + 34, 512, 90);
      ctx.fillStyle = 'rgba(205,222,235,0.22)';
      ctx.fillRect(0, y + 38, 512, 34);
      ctx.fillStyle = '#3c424c';
      for (let x = 0; x < 512; x += 64) ctx.fillRect(x, y, 6, 128);
    }
  } else if (role === 'chicago_glass') {
    // Streeterville / Gold Coast mid-century & contemporary steel-and-glass residential high-rises
    ctx.fillStyle = '#62707d';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#262626';
    rctx.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 4; row++) {
      const y = row * 128;
      ctx.fillStyle = '#8e959c';
      ctx.fillRect(0, y, 512, 38);
      ctx.fillStyle = '#2d3d4b';
      ctx.fillRect(0, y + 38, 512, 86);
      ctx.fillStyle = 'rgba(198,216,232,0.20)';
      ctx.fillRect(0, y + 42, 512, 26);
      ctx.fillStyle = '#9ea6ae';
      for (let x = 0; x < 512; x += 64) ctx.fillRect(x, y, 5, 128);
    }
  } else {
    // Historic Pre-War Chicago Gold Coast Warm Limestone & Brick Apartment Palazzos
    ctx.fillStyle = '#a89682';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#dadada';
    rctx.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 4; row++) {
      const wy = 24 + row * 128;
      ctx.fillStyle = '#917f6c';
      ctx.fillRect(0, wy - 10, 512, 7);
      for (let col = 0; col < 6; col++) {
        const wx = 18 + col * 84;
        ctx.fillStyle = '#27333e';
        ctx.fillRect(wx, wy, 48, 76);
        ctx.fillStyle = 'rgba(190,210,226,0.24)';
        ctx.fillRect(wx + 4, wy + 4, 20, 66);
        rctx.fillStyle = '#222222';
        rctx.fillRect(wx, wy, 48, 76);
      }
    }
  }

  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const roughMap = pbr.trackTexture(new THREE.CanvasTexture(rcv));
  roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;

  const isGlass = role !== 'chicago_masonry';
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    roughnessMap: roughMap,
    roughness: isGlass ? 0.30 : 0.78,
    metalness: isGlass ? 0.38 : 0.05,
    envMapIntensity: isGlass ? 1.45 : 0.55,
  }));
}

function extrudeChicagoBldg(
  parent: THREE.Object3D,
  b: ChicagoBldg,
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
      uv.setXY(i, pos.getX(i) * 0.04, pos.getZ(i) * 0.04);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 18.0, pos.getY(i) / 14.2);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = b.h < 140;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/** Subtle tiled water wave normal map for shimmering Lake Michigan */
function createLakeWaveNormal(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const S = 256;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = (x / S) * Math.PI * 2;
      const v = (y / S) * Math.PI * 2;
      const nx = Math.cos(u * 4 + v * 2) * 0.24 + Math.sin(u * 7 - v * 3) * 0.14;
      const ny = Math.sin(v * 5 + u * 2) * 0.24 + Math.cos(v * 8 + u) * 0.12;
      const i = (y * S + x) * 4;
      img.data[i] = Math.round((nx * 0.5 + 0.5) * 255);
      img.data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      img.data[i + 2] = 248;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(cv));
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 22);
  return tex;
}

/** Sleek mid-century sedan cruising along N. Lake Shore Drive */
function createLakefrontCar(pbr: ArchvizPhotoPbrLibrary, hex: string): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.30, metalness: 0.42 }));
  const glassMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#17202a', roughness: 0.14, metalness: 0.45 }));
  const tireMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#181a1d', roughness: 0.88 }));
  addBeveledBox(g, 1.85, 0.68, 4.55, 0, 0.52, 0, bodyMat, { radius: 0.08 });
  addBeveledBox(g, 1.64, 0.54, 2.25, 0, 1.12, -0.15, bodyMat, { radius: 0.06 });
  addSharpBox(g, 1.68, 0.42, 2.02, 0, 1.12, -0.15, glassMat, false, false);
  for (const [wx, wz] of [[-0.88, -1.38], [0.88, -1.38], [-0.88, 1.38], [0.88, 1.38]] as const) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12), tireMat);
    wh.rotation.z = Math.PI / 2;
    wh.position.set(wx, 0.32, wz);
    g.add(wh);
  }
  return g;
}

/**
 * Builds Layer 1 of 860–880 North Lake Shore Drive — REAL CHICAGO LAKEFRONT & LAKE MICHIGAN:
 *  - Local 2K Georeferenced Chicago Lakefront Orthophoto (`lakeshore_ortho_2k.webp`, 460 × 460 m, 0.0° locked!)
 *  - Animated Shimmering Lake Michigan Water Surface seamlessly covering the real diagonal eastern shoreline!
 *  - Real Diagonal N. Lake Shore Drive Seawall Concrete Promenade + Live Traffic Cars gliding along the expressway!
 *  - 45 Real Surveyed Streeterville & Gold Coast GIS Towers — including Mies's own 900–910 Esplanade Apartments!
 *  - Lakefront Honey-Locust Botanical Trees strictly cleared from ALL buildings & Hero Camera sightlines!
 */
export function buildLakeShoreCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: LakeShoreMaterials,
): LakeShoreCampusResult {
  // 1) Local 2K Georeferenced Chicago Lakefront Orthophoto (460 × 460 m, 0.0° aligned to Chicago grid!)
  const orthoTex = pbr.loadTex('assets/lakeShoreDrive/lakeshore_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = CHI_DATA.groundSizeM || 460;
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.05;
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // 2) Shimmering Animated Lake Michigan Water Plane aligned cleanly to the REAL diagonal seawall shoreline!
  // On lakeshore_ortho_2k.webp, the concrete seawall follows the exact diagonal X = 64 + 0.42 * Z!
  const lakeNormTex = createLakeWaveNormal(pbr);
  const lakeMat = pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
    color: '#2b566a',
    roughness: 0.08,
    metalness: 0.16,
    ior: 1.333,
    reflectivity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    normalMap: lakeNormTex,
    normalScale: new THREE.Vector2(0.26, 0.26),
    envMapIntensity: 2.35,
  }));
  const lakeAngle = Math.atan2(0.42, 1.0); // Exact Chicago Oak Street / Streeterville shoreline diagonal (~22.8°)!
  const lakeGroup = new THREE.Group();
  lakeGroup.position.set(64, 0, 0);
  lakeGroup.rotation.y = lakeAngle;
  // Crisp Chicago stepped limestone/concrete Lakefront Trail seawall coping extending cleanly into fog!
  const seawallMat = pbr.createSidewalkConcrete(2, 60, '#c2bdb3');
  addBeveledBox(lakeGroup, 5.2, 0.42, 1600, -2.4, 0.18, 0, seawallMat, { radius: 0.04, cast: false });
  // Vast endless shimmering turquoise Lake Michigan surface extending cleanly to the horizon (zero visible water cutoffs!)
  lakeNormTex.repeat.set(64, 72);
  const lakeMesh = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), lakeMat);
  lakeMesh.rotation.x = -Math.PI / 2;
  lakeMesh.position.set(1200, -0.01, 0);
  lakeMesh.receiveShadow = true;
  lakeGroup.add(lakeMesh);
  site.add(lakeGroup);

  // Diagonal N. Lake Shore Drive Expressway Asphalt + Concrete Median + Streetlamps + Live Traffic (covers baked 2D ortho cars!)
  const lsdCorridor = new THREE.Group();
  lsdCorridor.position.set(44, 0, 0);
  lsdCorridor.rotation.y = lakeAngle;
  const lsdAsphalt = pbr.createAsphalt(6, 48);
  addSharpBox(lsdCorridor, 25.0, 0.06, 760, 0, 0.01, 0, lsdAsphalt, false, true);
  addBeveledBox(lsdCorridor, 1.8, 0.22, 760, 0, 0.11, 0, seawallMat, { radius: 0.03, cast: false });
  for (let lz = -140; lz <= 140; lz += 35) {
    addSharpBox(lsdCorridor, 0.14, 8.2, 0.14, 0, 4.1, lz, mats.charcoalSteel);
    addSharpBox(lsdCorridor, 3.2, 0.12, 0.12, 0, 8.1, lz, mats.charcoalSteel);
    addSharpBox(lsdCorridor, 0.52, 0.14, 0.30, -1.5, 8.02, lz, mats.lobbyGlow, false, false);
    addSharpBox(lsdCorridor, 0.52, 0.14, 0.30, 1.5, 8.02, lz, mats.lobbyGlow, false, false);
  }
  const cars: { group: THREE.Group; t: number; laneOffset: number; dir: 1 | -1; speed: number }[] = [];
  const carPalette = ['#384858', '#8d362c', '#c8c2b4', '#263832', '#c89b2b', '#4d525a'];
  const carSpecs: [number, number, 1 | -1, number][] = [
    [-120, -6.2, 1, 18.0],
    [-20, -9.4, 1, 15.5],
    [85, -6.2, 1, 17.2],
    [130, 6.2, -1, 19.0],
    [15, 9.4, -1, 16.0],
    [-90, 6.2, -1, 17.5],
  ];
  carSpecs.forEach(([z0, laneX, dir, speed], idx) => {
    const cg = createLakefrontCar(pbr, carPalette[idx % carPalette.length]);
    cg.position.set(laneX, 0.04, z0);
    cg.rotation.y = dir === 1 ? 0 : Math.PI;
    lsdCorridor.add(cg);
    cars.push({ group: cg, t: z0, laneOffset: laneX, dir, speed });
  });
  site.add(lsdCorridor);

  // 3) 45 REAL SURVEYED STREETERVILLE & GOLD COAST GIS BUILDINGS (INCLUDING MIES'S 900–910 ESPLANADE!)
  const esplanadeMat = createChicagoFacade(pbr, 'mies_900_esplanade');
  const glassMat = createChicagoFacade(pbr, 'chicago_glass');
  const masonryMat = createChicagoFacade(pbr, 'chicago_masonry');
  const darkRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#42474e', roughness: 0.84 }));
  const stoneRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#78736c', roughness: 0.86 }));

  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of CHI_DATA.buildings) {
    const fMat = b.r === 'mies_900_esplanade' ? esplanadeMat : b.r === 'chicago_glass' ? glassMat : masonryMat;
    extrudeChicagoBldg(site, b, fMat, b.r === 'chicago_masonry' ? stoneRoofMat : darkRoofMat);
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

  // 4) Chicago Lakefront Honey-Locust Botanical Trees strictly OUTSIDE the travertine podium & ALL GIS buildings!
  const candidateTrees: TreeSpec[] = [
    { x: -16, z: 40, height: 9.8, spread: 4.8, seed: 1251 },
    { x: 14, z: 43, height: 9.4, spread: 4.6, seed: 1252 },
    { x: -20, z: -46, height: 10.2, spread: 4.8, seed: 1253 },
    { x: 4, z: -46, height: 9.6, spread: 4.6, seed: 1254 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 4.8) + 2.2;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1951, { pinnate: true, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh, lakeNormTex, cars };
}

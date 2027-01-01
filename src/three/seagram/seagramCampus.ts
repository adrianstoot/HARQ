import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import parkAveDataRaw from './parkAveContextData.json';
import type { SeagramMaterials } from './seagramStructure';

interface NycBldg {
  n: string;
  h: number;
  r: 'racquet_club' | 'lever_house' | 'nyc_glass' | 'nyc_limestone';
  p: [number, number][];
}

interface ParkAveData {
  groundSizeM: number;
  buildings: NycBldg[];
}

const NYC_DATA = parkAveDataRaw as unknown as ParkAveData;

export interface SeagramCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
  cabs: { group: THREE.Group; dir: 1 | -1; z: number; speed: number }[];
}

/** Authentic Midtown Manhattan Skyscraper, Lever House & Racquet Club PBR Facades */
function createMidtownFacade(pbr: ArchvizPhotoPbrLibrary, role: NycBldg['r']): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  if (role === 'racquet_club') {
    // McKim, Mead & White's 1918 Neo-Renaissance Limestone Palazzo directly opposite Seagram (370 Park Ave)!
    ctx.fillStyle = '#cfc5b4';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#dcdcdc';
    rctx.fillRect(0, 0, 512, 512);
    // Rusticated limestone ashlar joints + Renaissance arched windows
    ctx.strokeStyle = 'rgba(92,82,70,0.28)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 512; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    for (let row = 0; row < 2; row++) {
      const wy = 48 + row * 240;
      for (let col = 0; col < 4; col++) {
        const wx = 28 + col * 124;
        ctx.fillStyle = '#242930';
        ctx.fillRect(wx, wy + 28, 66, 132);
        ctx.beginPath(); ctx.arc(wx + 33, wy + 28, 33, Math.PI, 0); ctx.fill();
        ctx.fillStyle = 'rgba(182,202,216,0.24)';
        ctx.fillRect(wx + 6, wy + 34, 24, 118);
        rctx.fillStyle = '#202020';
        rctx.fillRect(wx, wy + 28, 66, 132);
      }
    }
  } else if (role === 'lever_house') {
    // SOM / Gordon Bunshaft's 1952 Lever House — iconic sea-green glass & crisp stainless steel curtain wall!
    ctx.fillStyle = '#4e7c7b';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#1f1f1f';
    rctx.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 4; row++) {
      const y = row * 128;
      // Deeper teal spandrel band + bright sea-green vision glass + crisp chrome mullions
      ctx.fillStyle = '#365e5e';
      ctx.fillRect(0, y, 512, 46);
      ctx.fillStyle = '#6ba3a1';
      ctx.fillRect(0, y + 48, 512, 76);
      ctx.fillStyle = 'rgba(218,242,240,0.22)';
      ctx.fillRect(0, y + 52, 512, 24);
      ctx.fillStyle = '#cdd6d8';
      ctx.fillRect(0, y + 45, 512, 4);
      ctx.fillRect(0, y + 124, 512, 4);
      for (let x = 0; x < 512; x += 64) {
        ctx.fillRect(x, y, 5, 128);
      }
    }
  } else if (role === 'nyc_glass') {
    // Midtown Park Ave / Lexington Ave corporate glass & anodized aluminum curtain-wall towers
    ctx.fillStyle = '#566472';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#242424';
    rctx.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 4; row++) {
      const y = row * 128;
      ctx.fillStyle = '#37414b';
      ctx.fillRect(0, y, 512, 42);
      ctx.fillStyle = '#25323f';
      ctx.fillRect(0, y + 42, 512, 82);
      ctx.fillStyle = 'rgba(196,214,230,0.18)';
      ctx.fillRect(0, y + 46, 512, 28);
      ctx.fillStyle = '#8b96a0';
      ctx.fillRect(0, y + 40, 512, 4);
      for (let x = 0; x < 512; x += 64) ctx.fillRect(x, y, 4, 128);
    }
  } else {
    // Classic Pre-War Park Avenue Weathered Warm Buff-Limestone & Cornice Midtown Buildings (never stark flat white!)
    ctx.fillStyle = '#a49988';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#d4d4d4';
    rctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(72,64,56,0.22)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 512; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    for (let row = 0; row < 4; row++) {
      const wy = 24 + row * 128;
      // Subtle limestone beltcourse ledge
      ctx.fillStyle = '#8f8474';
      ctx.fillRect(0, wy - 10, 512, 8);
      for (let col = 0; col < 6; col++) {
        const wx = 18 + col * 84;
        ctx.fillStyle = '#2c3742';
        ctx.fillRect(wx, wy, 48, 76);
        ctx.fillStyle = 'rgba(188,208,224,0.26)';
        ctx.fillRect(wx + 4, wy + 4, 20, 66);
        ctx.strokeStyle = '#c4baa8';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx, wy, 48, 76);
        rctx.fillStyle = '#202020';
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

  const isGlass = role === 'lever_house' || role === 'nyc_glass';
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    roughnessMap: roughMap,
    roughness: isGlass ? 0.28 : 0.78,
    metalness: isGlass ? 0.36 : 0.05,
    envMapIntensity: isGlass ? 1.45 : 0.55,
  }));
}

function extrudeNycBldg(
  parent: THREE.Object3D,
  b: NycBldg,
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
  const floorTileH = b.r === 'racquet_club' ? 14.0 : 15.2;
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(norm.getY(i)) > 0.7) {
      uv.setXY(i, pos.getX(i) * 0.04, pos.getZ(i) * 0.04);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 18.0, pos.getY(i) / floorTileH);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = b.h < 180;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/** Iconic Mid-Century Park Avenue Yellow Checker Cab (sculpted dark-glass silhouette) */
function createYellowCab(pbr: ArchvizPhotoPbrLibrary): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#dfa41c', roughness: 0.32, metalness: 0.35 }));
  const glassMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#171f28', roughness: 0.14, metalness: 0.45 }));
  const tireMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#191a1d', roughness: 0.88 }));
  const lightMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#fff2cc', emissive: '#ffdf88', emissiveIntensity: 1.1 }));

  addBeveledBox(g, 4.65, 0.72, 1.88, 0, 0.56, 0, bodyMat, { radius: 0.08 });
  addBeveledBox(g, 2.35, 0.58, 1.66, -0.18, 1.18, 0, bodyMat, { radius: 0.06 });
  addSharpBox(g, 2.12, 0.44, 1.70, -0.18, 1.18, 0, glassMat, false, false);
  addSharpBox(g, 2.40, 0.44, 1.44, -0.18, 1.18, 0, glassMat, false, false);
  // Roof "TAXI" illuminated sign
  addSharpBox(g, 0.44, 0.16, 0.68, -0.15, 1.54, 0, lightMat, false, false);
  // Four wheels
  for (const [wx, wz] of [[-1.42, -0.92], [-1.42, 0.92], [1.42, -0.92], [1.42, 0.92]] as const) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14), tireMat);
    wh.rotation.x = Math.PI / 2;
    wh.position.set(wx, 0.34, wz);
    g.add(wh);
  }
  return g;
}

/**
 * Builds Layer 1 of 375 Park Avenue — REAL MIDTOWN MANHATTAN GIS CONTEXT:
 *  - Local 2K Georeferenced Midtown Manhattan Orthophoto (`park_ave_ortho_2k.webp`, 480 × 480 m, 0.0° locked to Park Ave!)
 *  - Park Avenue Dual Roadways (`asphalt_02` CC0 PBR), Planted Center Median Malls, Streetlamps & Live Yellow Cabs
 *  - 95 Real Surveyed Midtown Manhattan Skyscrapers & Landmarks (Racquet & Tennis Club, Lever House, Citigroup Center, 425 Park, Waldorf Astoria!)
 *  - Botanical Park Avenue Honey-Locust Trees with strict building & Hero Camera sightline clearance!
 */
export function buildSeagramCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: SeagramMaterials,
): SeagramCampusResult {
  // 1) Local 2K Georeferenced Midtown Manhattan Orthophoto (480 × 480 m, 0.0° aligned to Park Avenue!)
  const orthoTex = pbr.loadTex('assets/seagram/park_ave_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = NYC_DATA.groundSizeM || 480;
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.05;
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // 2) Crisp Park Avenue Dual Roadways (Z = +46..+74 m) + E 52nd (+X) & E 53rd (-X) Cross Streets + Planted Center Malls!
  const asphaltMat = pbr.createAsphalt(28, 6);
  const sidewalkMat = pbr.createSidewalkConcrete(16, 4, '#c4beb3');
  const mallGrassMat = pbr.createCleanCutGrass(12, 2);

  // Park Avenue asphalt running cleanly across the entire 440 m orthophoto width (zero harsh mid-street cutoff!)
  addSharpBox(site, 440, 0.06, 26.0, 0, 0.01, 59.5, asphaltMat, false, true);
  // Seagram Park Avenue granite sidewalk apron & opposite Racquet Club sidewalk
  addSharpBox(site, 92, 0.14, 5.2, 0, 0.06, 44.6, sidewalkMat, false, true);
  addSharpBox(site, 380, 0.14, 5.4, 0, 0.06, 74.8, sidewalkMat, false, true);
  // Iconic Park Avenue Planted Center Median Malls (curbed lawn islands between northbound & southbound lanes!)
  for (const mx of [-164, -82, 0, 82, 164]) {
    addBeveledBox(site, 56.0, 0.24, 4.8, mx, 0.12, 59.5, sidewalkMat, { radius: 0.03, cast: false });
    addSharpBox(site, 53.6, 0.06, 3.6, mx, 0.25, 59.5, mallGrassMat, false, true);
  }
  // E 53rd St (-X = -39 m) & E 52nd St (+X = +39 m) cross-street asphalt ribbons
  addSharpBox(site, 14.0, 0.06, 220, -39.0, 0.01, 8.0, asphaltMat, false, true);
  addSharpBox(site, 14.0, 0.06, 220, 39.0, 0.01, 8.0, asphaltMat, false, true);

  // Classic Midtown Park Avenue Twin-Arm Streetlamps along the planted center malls
  for (const sx of [-102, -62, -20, 20, 62, 102]) {
    addSharpBox(site, 0.14, 7.6, 0.14, sx, 3.9, 59.5, mats.darkBronze);
    addSharpBox(site, 0.12, 0.12, 2.8, sx, 7.6, 59.5, mats.darkBronze);
    addSharpBox(site, 0.34, 0.14, 0.56, sx, 7.52, 58.1, mats.ceilingGlow, false, false);
    addSharpBox(site, 0.34, 0.14, 0.56, sx, 7.52, 60.9, mats.ceilingGlow, false, false);
  }

  // Live Yellow Checker Cabs gliding smoothly along Park Avenue northbound (-X) & southbound (+X)!
  const cabs: { group: THREE.Group; dir: 1 | -1; z: number; speed: number }[] = [];
  const cabSpecs: [number, number, 1 | -1, number][] = [
    [-72, 52.8, 1, 9.5],
    [18, 52.8, 1, 8.2],
    [64, 66.2, -1, 10.4],
    [-28, 66.2, -1, 8.8],
  ];
  for (const [cx, cz, dir, speed] of cabSpecs) {
    const cg = createYellowCab(pbr);
    cg.position.set(cx, 0.04, cz);
    cg.rotation.y = dir === 1 ? 0 : Math.PI;
    site.add(cg);
    cabs.push({ group: cg, dir, z: cz, speed });
  }

  // 3) 95 REAL SURVEYED MIDTOWN MANHATTAN GIS SKYSCRAPERS & LANDMARKS!
  const racquetMat = createMidtownFacade(pbr, 'racquet_club');
  const leverMat = createMidtownFacade(pbr, 'lever_house');
  const glassMat = createMidtownFacade(pbr, 'nyc_glass');
  const stoneMat = createMidtownFacade(pbr, 'nyc_limestone');
  const roofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#6b6f75', roughness: 0.85 }));
  const leverRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#506466', roughness: 0.80 }));

  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of NYC_DATA.buildings) {
    const fMat = b.r === 'racquet_club' ? racquetMat
      : b.r === 'lever_house' ? leverMat
        : b.r === 'nyc_glass' ? glassMat : stoneMat;
    // Cap Racquet & Tennis Club roof height accurately to its real 26 m neo-Renaissance cornice!
    const bAdj = b.r === 'racquet_club' ? { ...b, h: Math.min(b.h, 26.5) } : b;
    extrudeNycBldg(site, bAdj, fMat, b.r === 'lever_house' ? leverRoofMat : roofMat);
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

  // 4) Park Avenue Honey-Locust Mall & Street Trees (strictly clear of Seagram Plaza, Hero sightlines & ALL 95 GIS buildings!)
  const candidateTrees: TreeSpec[] = [
    { x: -12, z: 59.5, height: 8.6, spread: 4.4, seed: 1951 },
    { x: 12, z: 59.5, height: 8.8, spread: 4.4, seed: 1952 },
    { x: -68, z: 59.5, height: 9.2, spread: 4.6, seed: 1953 },
    { x: -96, z: 59.5, height: 9.0, spread: 4.5, seed: 1954 },
    { x: 68, z: 59.5, height: 9.2, spread: 4.6, seed: 1955 },
    { x: 96, z: 59.5, height: 8.8, spread: 4.4, seed: 1956 },
  ];
  const treeSpecs = candidateTrees.filter((t) => {
    const pad = (t.spread ?? 4.5) + 1.8;
    for (const bb of bldgBoxes) {
      if (t.x > bb.minX - pad && t.x < bb.maxX + pad && t.z > bb.minZ - pad && t.z < bb.maxZ + pad) return false;
    }
    return true;
  });
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1958, { pinnate: true, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh, cabs };
}

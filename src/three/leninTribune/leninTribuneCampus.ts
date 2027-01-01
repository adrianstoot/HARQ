import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildBotanicalGrove,
  buildChicagoStreetlamp,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import redSquareRaw from './redSquareContextData.json';
import type { LeninTribuneMaterials } from './leninTribuneStructure';

interface RedSquareBldg {
  name: string;
  style: string;
  h: number;
  minH: number;
  cx: number;
  cz: number;
  poly: [number, number][];
}

interface RedSquareData {
  origin: { lat: number; lon: number; rotDeg: number; name: string };
  buildings: RedSquareBldg[];
}

const RED_SQUARE = redSquareRaw as unknown as RedSquareData;

export interface LeninTribuneCampusResult {
  cobbleMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

/**
 * World-meter architectural facade materials tailored specifically to Red Square's real icons:
 *  - GUM Upper Trading Rows (1893): Neo-Russian cream sandstone arches, twin horizontal stringcourses & tall arched storefront windows!
 *  - State Historical Museum (1875): Deep crimson Moscow brick with crisp white Neo-Russian window kokoshnik trim!
 *  - Kremlin Senate & Neoclassical Moscow blocks: Warm Imperial ochre stucco with white pilasters & tall sash windows!
 *  - Kremlin Wall & Towers: Authentic fired Muscovite red brick (`red_brick_03` CC0 PBR)!
 */
function createMoscowFacadeMaterial(
  pbr: ArchvizPhotoPbrLibrary,
  style: string,
): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  if (style === 'gum-arcade') {
    // GUM Department Store (Alexander Pomerantsev, 1893): Neo-Russian cream/pale limestone arched gallery facade!
    ctx.fillStyle = '#ddd4c2';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#dadada';
    rctx.fillRect(0, 0, 512, 512);
    // Horizontal carved sandstone cornices & belt courses
    for (const cy of [12, 174, 342, 496]) {
      ctx.fillStyle = '#ece4d4';
      ctx.fillRect(0, cy, 512, 14);
      ctx.fillStyle = '#9c9280';
      ctx.fillRect(0, cy + 14, 512, 4);
    }
    // Three tiers of tall arched Neo-Russian arcade bays!
    for (const [ry, rh] of [[42, 114], [204, 120], [372, 114]] as const) {
      for (let i = 0; i < 4; i++) {
        const ax = 18 + i * 128;
        ctx.fillStyle = '#c8beaa';
        ctx.fillRect(ax - 6, ry - 6, 98, rh + 10);
        // Arched dark glass storefront / arcade opening
        ctx.fillStyle = '#222d38';
        ctx.beginPath();
        ctx.arc(ax + 43, ry + 34, 38, Math.PI, 0);
        ctx.lineTo(ax + 81, ry + rh);
        ctx.lineTo(ax + 5, ry + rh);
        ctx.closePath();
        ctx.fill();
        rctx.fillStyle = '#202020';
        rctx.fillRect(ax + 5, ry + 10, 76, rh - 10);
        // Warm illuminated interior shopping gallery glow on ground & mid arcade!
        if (ry > 180) {
          ctx.fillStyle = 'rgba(248, 224, 172, 0.28)';
          ctx.fillRect(ax + 12, ry + 34, 62, rh - 40);
        }
        // White mullions
        ctx.fillStyle = '#dfd7c6';
        ctx.fillRect(ax + 42, ry, 3, rh);
        ctx.fillRect(ax + 5, ry + 56, 76, 3);
      }
    }
  } else if (style === 'historical-museum' || style === 'historic-red-brick') {
    // State Historical Museum (Vladimir Sherwood, 1875): Deep Muscovite crimson brick with pointed Russian-Revival twin-arch windows!
    ctx.fillStyle = '#7e3028';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#e2e2e2';
    rctx.fillRect(0, 0, 512, 512);
    // Subtle brick coursing micro-texture
    ctx.fillStyle = 'rgba(42,14,10,0.20)';
    for (let y = 0; y < 512; y += 8) ctx.fillRect(0, y, 512, 2);
    // Limestone decorative belt courses
    ctx.fillStyle = '#ded4c2';
    for (const cy of [12, 184, 352]) ctx.fillRect(0, cy, 512, 10);
    for (const [ry, rh] of [[52, 102], [220, 104], [386, 98]] as const) {
      for (let i = 0; i < 4; i++) {
        const wx = 32 + i * 124;
        // Slim limestone arch surround (NOT loud thick boxes!)
        ctx.fillStyle = '#dcd2bf';
        ctx.beginPath();
        ctx.arc(wx + 28, ry + 26, 30, Math.PI, 0);
        ctx.lineTo(wx + 58, ry + rh + 4);
        ctx.lineTo(wx - 2, ry + rh + 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1f2832';
        ctx.beginPath();
        ctx.arc(wx + 28, ry + 28, 24, Math.PI, 0);
        ctx.lineTo(wx + 52, ry + rh);
        ctx.lineTo(wx + 4, ry + rh);
        ctx.closePath();
        ctx.fill();
        rctx.fillStyle = '#242424';
        rctx.fillRect(wx + 4, ry + 14, 48, rh - 14);
      }
    }
  } else {
    // Kremlin Senate & Historic Imperial Moscow Neoclassical Ochre Plaster (`#c7b082`) with refined proportions
    ctx.fillStyle = style === 'kremlin-palace' ? '#cbb280' : '#bfa986';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#e0e0e0';
    rctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#e4dccb';
    ctx.fillRect(0, 14, 512, 16);
    ctx.fillRect(0, 340, 512, 10);
    for (const [ry, rh] of [[62, 94], [202, 98], [376, 98]] as const) {
      for (let i = 0; i < 4; i++) {
        const wx = 32 + i * 124;
        ctx.fillStyle = '#e5ddcb';
        ctx.fillRect(wx - 4, ry - 6, 56, rh + 10);
        ctx.fillStyle = '#252f3a';
        ctx.fillRect(wx, ry, 48, rh);
        ctx.fillStyle = '#d5ccb8';
        ctx.fillRect(wx + 23, ry, 2, rh);
        rctx.fillStyle = '#242424';
        rctx.fillRect(wx, ry, 48, rh);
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
    metalness: 0.06,
    envMapIntensity: 0.95,
  }));
}

function extrudeRedSquareBldg(
  parent: THREE.Object3D,
  b: RedSquareBldg,
  facadeMat: THREE.Material,
  roofMat: THREE.Material,
) {
  if (!b.poly || b.poly.length < 3) return;
  const h = Math.max(4.0, b.h - (b.minH || 0));
  const shape = new THREE.Shape();
  shape.moveTo(b.poly[0][0], -b.poly[0][1]);
  for (let i = 1; i < b.poly.length; i++) shape.lineTo(b.poly[i][0], -b.poly[i][1]);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(norm.getY(i)) > 0.7) {
      uv.setXY(i, pos.getX(i) * 0.06, pos.getZ(i) * 0.06);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 16.0, pos.getY(i) / 14.0);
    }
  }

  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.position.y = b.minH || 0;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = `redsq-${b.name}`;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of El Lissitzky's Lenin Tribune — REAL MOSCOW RED SQUARE GIS/IFC CONTEXT:
 *  - Rotated 2K Georeferenced Moscow Red Square Orthophoto (`red_square_ortho_2k.webp`, aligned to world Z!)
 *  - Real dark basalt cobblestone paving (`stone_tiles_02` CC0 PBR) across Red Square!
 *  - 80 real surveyed Red Square monuments & buildings:
 *      * Crenellated Red-Brick Kremlin Wall (`red_brick_03` CC0 PBR) with swallowtail merlons along West Red Square
 *      * 5 Iconic Kremlin Towers (`Spasskaya 71 m` with golden clock dials, emerald octagonal tent roof & ruby star; `Nicholskaya 70 m`, `Senatskaya 36 m`, `Alarm Bell`, `Tsar's Tower`)
 *      * GUM Department Store Neo-Russian sandstone arcade & glazed barrel-vault atrium roofs along East Red Square
 *      * State Historical Museum crimson spires (North) & Saint Basil's Cathedral colorful onion domes (South)
 *  - Kremlin Wall blue spruces + historic Moscow cast-iron boulevard lanterns!
 */
export function buildLeninTribuneCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: LeninTribuneMaterials,
): LeninTribuneCampusResult {
  // =========================================================================
  // 1) REAL 2K GEOREFERENCED MOSCOW RED SQUARE ORTHOPHOTO (600 × 600 m, aligned -37°!)
  // =========================================================================
  const orthoTex = pbr.loadTex('assets/lenin_tribune/red_square_ortho_2k.webp', 1, 1, true);
  orthoTex.wrapS = orthoTex.wrapT = THREE.ClampToEdgeWrapping;

  const alphaCv = document.createElement('canvas');
  alphaCv.width = 512;
  alphaCv.height = 512;
  const actx = alphaCv.getContext('2d')!;
  const ag = actx.createRadialGradient(256, 256, 175, 256, 256, 255);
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
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), orthoMat);
  orthoMesh.rotation.order = 'YXZ';
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.rotation.y = THREE.MathUtils.degToRad(-37.0);
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // =========================================================================
  // 2) AUTHENTIC RED SQUARE BASALT COBBLESTONE PLAZA (`stone_tiles_02` CC0 PBR with soft edge blend + crisp stone texture!)
  // =========================================================================
  const cobbleSet = pbr.loadCc0Set('stone_tiles_02', 14, 34);
  const cobbleAlphaCv = document.createElement('canvas');
  cobbleAlphaCv.width = 256;
  cobbleAlphaCv.height = 256;
  const cCtx = cobbleAlphaCv.getContext('2d')!;
  cCtx.fillStyle = '#000000';
  cCtx.fillRect(0, 0, 256, 256);
  // Soft feathered rounded-rectangle alpha so basalt cobbles transition organically onto the 2K Red Square orthophoto!
  const cg = cCtx.createRadialGradient(128, 128, 78, 128, 128, 126);
  cg.addColorStop(0.0, '#ffffff');
  cg.addColorStop(0.74, '#ffffff');
  cg.addColorStop(1.0, '#000000');
  cCtx.fillStyle = cg;
  cCtx.fillRect(0, 0, 256, 256);
  const cobbleAlpha = pbr.trackTexture(new THREE.CanvasTexture(cobbleAlphaCv));

  const cobbleMat = pbr.createPhotoMaterial(
    cobbleSet,
    {
      color: '#88837b',
      alphaMap: cobbleAlpha,
      transparent: true,
      depthWrite: false,
      roughness: 0.80,
      metalness: 0.05,
      normalScale: new THREE.Vector2(1.35, 1.35),
      envMapIntensity: 1.05,
    },
    {
      scale: 0.08,
      amount: 0.14,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.96,
      cacheId: 'harq-redsquare-cobble-v2',
    },
  );
  const cobbleMesh = new THREE.Mesh(new THREE.PlaneGeometry(118, 280), cobbleMat);
  cobbleMesh.rotation.x = -Math.PI / 2;
  cobbleMesh.position.set(-10.0, -0.012, -2.0);
  cobbleMesh.receiveShadow = true;
  site.add(cobbleMesh);

  // =========================================================================
  // 3) 80 REAL SURVEYED MOSCOW RED SQUARE MONUMENTS & BUILDINGS!
  // =========================================================================
  const kremlinBrickMat = pbr.createRedBrick(8, 3);
  kremlinBrickMat.color = new THREE.Color('#a84639');
  const kremlinRoofGreen = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#265c42', roughness: 0.42, metalness: 0.34 }));
  const copperRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#45544d', roughness: 0.52, metalness: 0.42 }));
  const whiteTrimMat = pbr.createConcrete(4, 2, '#eae2d2');
  const rubyStarMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#d91f1f',
    emissive: new THREE.Color('#ff2e22'),
    emissiveIntensity: 1.4,
    roughness: 0.25,
  }));
  const onionColors = ['#1e5fa8', '#c63628', '#2c7a4b', '#d9a432', '#6a3c7c'].map((hex) =>
    pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.35, metalness: 0.28 })),
  );

  const facadeMats: Record<string, THREE.MeshStandardMaterial> = {
    'gum-arcade': createMoscowFacadeMaterial(pbr, 'gum-arcade'),
    'historical-museum': createMoscowFacadeMaterial(pbr, 'historical-museum'),
    'historic-red-brick': createMoscowFacadeMaterial(pbr, 'historic-red-brick'),
    'kremlin-palace': createMoscowFacadeMaterial(pbr, 'kremlin-palace'),
    'moscow-neoclassical': createMoscowFacadeMaterial(pbr, 'moscow-neoclassical'),
  };

  // Track Kremlin tower positions so we connect them cleanly with the crenellated red-brick Kremlin Wall!
  const towerPts: { cx: number; cz: number; name: string }[] = [];
  let basilIdx = 0;

  for (const b of RED_SQUARE.buildings) {
    if (b.style === 'kremlin-tower') {
      towerPts.push({ cx: b.cx, cz: b.cz, name: b.name });
      // Authentic tiered Muscovite Kremlin Tower: square red-brick shaft + white limestone gallery + octagonal emerald tent roof + ruby star!
      const baseW = b.h > 55 ? 14.5 : 10.5;
      const shaftH = b.h * 0.52;
      const tentH = b.h * 0.36;
      addBeveledBox(site, baseW, shaftH, baseW, b.cx, shaftH / 2, b.cz, kremlinBrickMat, { radius: 0.08 });
      addBeveledBox(site, baseW + 0.9, 1.4, baseW + 0.9, b.cx, shaftH, b.cz, whiteTrimMat, { radius: 0.04 });
      // Upper belfry/clock lantern tier (Spasskaya clock dials!)
      const lanW = baseW * 0.68;
      const lanH = b.h * 0.16;
      addBeveledBox(site, lanW, lanH, lanW, b.cx, shaftH + lanH / 2, b.cz, kremlinBrickMat, { radius: 0.05 });
      if (b.h > 55) {
        // Iconic Spasskaya / Nikolskaya black-and-gold astronomical clock dial facing Red Square!
        const dial = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.22, 24), mats.steelDark);
        dial.rotation.z = Math.PI / 2;
        dial.position.set(b.cx + lanW / 2 + 0.08, shaftH + lanH * 0.52, b.cz);
        site.add(dial);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.14, 8, 24), mats.brass);
        rim.rotation.y = Math.PI / 2;
        rim.position.set(b.cx + lanW / 2 + 0.18, shaftH + lanH * 0.52, b.cz);
        site.add(rim);
      }
      // Steep emerald octagonal Kremlin tent spire
      const tent = new THREE.Mesh(new THREE.ConeGeometry(lanW * 0.58, tentH, 8), kremlinRoofGreen);
      tent.position.set(b.cx, shaftH + lanH + tentH / 2, b.cz);
      tent.castShadow = true;
      site.add(tent);
      // Glowing Ruby Star finial
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(b.h > 55 ? 1.55 : 0.95, 0), rubyStarMat);
      star.position.set(b.cx, shaftH + lanH + tentH + 1.2, b.cz);
      site.add(star);
      continue;
    }

    if (b.style === 'st-basil') {
      extrudeRedSquareBldg(site, b, facadeMats['historical-museum'], whiteTrimMat);
      // Crown surveyed Saint Basil chapels with sculpted colorful Russian onion domes!
      const colMat = onionColors[basilIdx % onionColors.length];
      basilIdx++;
      const domeR = b.h > 45 ? 4.2 : 2.8;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(domeR, 14, 12), colMat);
      dome.scale.set(1.0, 1.28, 1.0);
      dome.position.set(b.cx, b.h + domeR * 0.75, b.cz);
      site.add(dome);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(domeR * 0.35, domeR * 1.4, 8), mats.brass);
      spire.position.set(b.cx, b.h + domeR * 2.1, b.cz);
      site.add(spire);
      continue;
    }

    const fMat = facadeMats[b.style] ?? facadeMats['moscow-neoclassical'];
    const rMat = b.style === 'gum-arcade' ? mats.glass : b.style === 'historical-museum' ? copperRoofMat : copperRoofMat;
    extrudeRedSquareBldg(site, b, fMat, rMat);

    // Iconic glass barrel-vaulted atrium skylight roofs along GUM Upper Trading Rows!
    if (b.style === 'gum-arcade' && b.poly.length >= 4) {
      const xs = b.poly.map((p) => p[0]);
      const zs = b.poly.map((p) => p[1]);
      const gw = Math.max(...xs) - Math.min(...xs);
      const gd = Math.max(...zs) - Math.min(...zs);
      if (gd > 26 && gw > 14) {
        const vault = new THREE.Mesh(new THREE.CylinderGeometry(gw * 0.16, gw * 0.16, gd * 0.86, 14, 1, false, 0, Math.PI), mats.glass);
        vault.rotation.z = Math.PI / 2;
        vault.rotation.y = Math.PI / 2;
        vault.position.set(b.cx, b.h, b.cz);
        site.add(vault);
      }
    }
  }

  // Authentic Continuous Crenellated Red-Brick Moscow Kremlin Wall linking the real surveyed Kremlin Towers!
  towerPts.sort((a, b) => a.cz - b.cz);
  for (let i = 0; i < towerPts.length - 1; i++) {
    const a = towerPts[i];
    const b = towerPts[i + 1];
    const dx = b.cx - a.cx;
    const dz = b.cz - a.cz;
    const len = Math.hypot(dx, dz);
    if (len < 12 || len > 190) continue;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 12.6, len), kremlinBrickMat);
    wall.position.set((a.cx + b.cx) / 2, 6.3, (a.cz + b.cz) / 2);
    wall.rotation.y = Math.atan2(dx, dz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    site.add(wall);
    // Iconic swallowtail Kremlin merlons along top of wall!
    const merlonCount = Math.floor(len / 3.4);
    for (let m = 1; m < merlonCount; m++) {
      const f = m / merlonCount;
      const mx = THREE.MathUtils.lerp(a.cx, b.cx, f);
      const mz = THREE.MathUtils.lerp(a.cz, b.cz, f);
      const merl = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 2.1), kremlinBrickMat);
      merl.position.set(mx + 1.8, 13.7, mz);
      merl.rotation.y = Math.atan2(dx, dz);
      site.add(merl);
    }
  }

  // =========================================================================
  // 4) KREMLIN WALL BLUE SPRUCES & HISTORIC MOSCOW BOULEVARD LANTERNS
  // =========================================================================
  for (let lz = -110; lz <= 110; lz += 32) {
    buildChicagoStreetlamp(site, 36.5, lz, Math.PI, mats.rivetedSteel, mats.lampGlow);
    buildChicagoStreetlamp(site, -56.0, lz, 0, mats.rivetedSteel, mats.lampGlow);
  }

  // Iconic Kremlin Wall spruce & linden row placed cleanly IN FRONT of the real red-brick Kremlin Wall (ZERO clipping!)
  const treeSpecs: TreeSpec[] = [];
  for (let i = 0; i < 12; i++) {
    const f = i / 11;
    const tz = -126 + f * 246;
    const tx = THREE.MathUtils.lerp(-88.0, -52.0, f) + 12.5;
    treeSpecs.push({ x: tx, z: tz, height: 10.6 + (i % 3) * 1.2, spread: 5.2, seed: 3100 + i * 13 });
  }
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const leafTex = pbr.trackTexture(createBotanicalFoliageTexture(1924, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, leafTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { cobbleMesh, leafInstMesh };
}

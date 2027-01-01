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
import pushkinskayaRaw from './pushkinskayaContextData.json';
import type { PravdaMaterials } from './pravdaStructure';

interface MoscowBldg {
  name: string;
  style: string;
  h: number;
  cx: number;
  cz: number;
  poly: [number, number][];
}

interface PushkinskayaData {
  buildings: MoscowBldg[];
  trees: [number, number][];
}

const PUSHKINSKAYA = pushkinskayaRaw as unknown as PushkinskayaData;

export interface PravdaCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
  tramGroup: THREE.Group;
}

function createStrastnayaFacadeMat(pbr: ArchvizPhotoPbrLibrary, style: string): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  if (style === 'izvestia-constructivist') {
    // Historic Izvestia Newspaper Building on Pushkinskaya Square (Grigory Barkhin, 1927): pale grey-green Constructivist concrete & wide horizontal ribbon windows!
    ctx.fillStyle = '#adb4ae';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#d4d4d4';
    rctx.fillRect(0, 0, 512, 512);
    for (let st = 0; st < 2; st++) {
      const y0 = st * 256;
      ctx.fillStyle = '#22313c';
      ctx.fillRect(16, y0 + 52, 480, 146);
      rctx.fillStyle = '#1e1e1e';
      rctx.fillRect(16, y0 + 52, 480, 146);
      for (let mx = 80; mx < 500; mx += 80) {
        ctx.fillStyle = '#7c847e';
        ctx.fillRect(mx, y0 + 52, 6, 146);
      }
    }
  } else {
    const baseHex =
      style === 'moscow-brick' ? '#955d47'
        : style === 'moscow-sage' ? '#aeb8a0'
          : style === 'moscow-modern' ? '#c8c4bc'
            : '#ccb690';
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#e0e0e0';
    rctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#e8dfcd';
    ctx.fillRect(0, 14, 512, 18);
    ctx.fillRect(0, 344, 512, 12);
    for (const [ry, rh] of [[56, 98], [198, 102], [374, 100]] as const) {
      for (let i = 0; i < 4; i++) {
        const wx = 30 + i * 124;
        ctx.fillStyle = '#ebe3d4';
        ctx.fillRect(wx - 4, ry - 6, 56, rh + 10);
        ctx.fillStyle = '#242d37';
        ctx.fillRect(wx, ry, 48, rh);
        ctx.fillStyle = '#d6ceb8';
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
  }));
}

function extrudeStrastnayaBldg(
  parent: THREE.Object3D,
  b: MoscowBldg,
  facadeMat: THREE.Material,
  roofMat: THREE.Material,
) {
  if (!b.poly || b.poly.length < 3) return;
  const shape = new THREE.Shape();
  shape.moveTo(b.poly[0][0], -b.poly[0][1]);
  for (let i = 1; i < b.poly.length; i++) shape.lineTo(b.poly[i][0], -b.poly[i][1]);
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
      uv.setXY(i, horiz / 15.0, pos.getY(i) / 13.5);
    }
  }

  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Builds Layer 1 of Leningradskaya Pravda — REAL STRASTNAYA / PUSHKINSKAYA SQUARE, MOSCOW:
 *  - Local 2K Georeferenced Pushkinskaya Square Orthophoto (`pushkinskaya_ortho_2k.webp`, 580 × 580 m)
 *  - Feathered CC0 Basalt Cobblestone Plaza (`stone_tiles_02`, `depthWrite: false`) + Granite Corner Sidewalk
 *  - 49 Real Surveyed Moscow Strastnaya/Pushkinskaya Square Buildings (including Izvestia Constructivist Hall!)
 *  - Grooved Steel Tramway + Animated 1920s Moscow Electric Tramcar + Boulevard Trees & Streetlamps!
 */
export function buildPravdaCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: PravdaMaterials,
): PravdaCampusResult {
  // 1) Local 2K Georeferenced Pushkinskaya Square Moscow Orthophoto
  const orthoTex = pbr.loadTex('assets/pravda/pushkinskaya_ortho_2k.webp', 1, 1, true);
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
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(580, 580), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) Feathered CC0 Basalt Cobblestone Square directly around the 6×6 m corner site (depthWrite: false -> ZERO hard edge!)
  const cobbleSet = pbr.loadCc0Set('stone_tiles_02', 16, 16);
  const cobbleMat = pbr.createPhotoMaterial(
    cobbleSet,
    {
      color: '#7c7872',
      alphaMap: orthoAlpha,
      transparent: true,
      depthWrite: false,
      roughness: 0.84,
      normalScale: new THREE.Vector2(1.25, 1.25),
    },
    {
      scale: 0.08,
      amount: 0.14,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.95,
      cacheId: 'harq-pravda-cobble',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(118, 118), cobbleMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.012, 4);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Raised granite corner sidewalk island supporting the 6×6 m tower + newsstand approach
  addBeveledBox(site, 24, 0.16, 20, -1.5, 0.06, -3.0, mats.graniteCurb, { radius: 0.025, cast: false });

  // 3) Grooved Steel Tramway along South Street Front (Z = +12.5 m) + Live Animated 1920s Moscow Tramcar!
  for (const tz of [10.8, 12.3, 14.8, 16.3]) {
    addSharpBox(site, 165, 0.04, 0.12, 0, 0.018, tz, mats.lightSteel, false, true);
  }
  const tramGroup = new THREE.Group();
  tramGroup.position.set(16.5, 0.06, 15.55);
  addSharpBox(tramGroup, 10.6, 0.65, 2.25, 0, 0.52, 0, mats.steel);
  addBeveledBox(tramGroup, 11.0, 1.05, 2.40, 0, 1.30, 0, mats.tramRed, { radius: 0.03 });
  addBeveledBox(tramGroup, 10.8, 1.15, 2.34, 0, 2.38, 0, mats.tramCream, { radius: 0.03 });
  addSharpBox(tramGroup, 10.0, 0.90, 2.38, 0, 2.38, 0, mats.glass, false, false);
  addBeveledBox(tramGroup, 11.2, 0.24, 2.46, 0, 3.08, 0, mats.steel, { radius: 0.02 });
  addSharpBox(tramGroup, 0.06, 1.6, 0.06, 0, 3.9, 0, mats.lightSteel);
  addSharpBox(tramGroup, 0.06, 0.05, 1.4, 0, 4.75, 0, mats.lightSteel);
  addSharpBox(tramGroup, 0.12, 0.32, 0.32, 5.54, 1.28, 0, mats.lampGlow, false, false);
  site.add(tramGroup);

  // 4) 49 REAL SURVEYED MOSCOW STRASTNAYA / PUSHKINSKAYA SQUARE BUILDINGS!
  const slateRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#44504d', roughness: 0.58, metalness: 0.34 }));
  const facadeMats: Record<string, THREE.MeshStandardMaterial> = {
    'izvestia-constructivist': createStrastnayaFacadeMat(pbr, 'izvestia-constructivist'),
    'moscow-brick': createStrastnayaFacadeMat(pbr, 'moscow-brick'),
    'moscow-sage': createStrastnayaFacadeMat(pbr, 'moscow-sage'),
    'moscow-modern': createStrastnayaFacadeMat(pbr, 'moscow-modern'),
    'moscow-ochre': createStrastnayaFacadeMat(pbr, 'moscow-ochre'),
  };
  for (const b of PUSHKINSKAYA.buildings) {
    // Skip tiny isolated OSM shed/kiosk slivers (< 5.2 m span) that look out-of-place in mid-square
    const xs = b.poly.map((pt) => pt[0]);
    const zs = b.poly.map((pt) => pt[1]);
    if ((Math.max(...xs) - Math.min(...xs)) < 5.2 || (Math.max(...zs) - Math.min(...zs)) < 5.2) continue;
    const fMat = facadeMats[b.style] ?? facadeMats['moscow-ochre'];
    extrudeStrastnayaBldg(site, b, fMat, slateRoofMat);
  }

  // Historic Moscow boulevard streetlamps framing the Strastnaya Square sidewalk
  for (const lx of [-24, -10, 12, 28]) {
    buildChicagoStreetlamp(site, lx, 8.2, 0, mats.steel, mats.lampGlow);
  }

  // 5) Real Surveyed Pushkinskaya Square Trees + Strastnoy Boulevard Linden Row!
  const treeSpecs: TreeSpec[] = [];
  PUSHKINSKAYA.trees.forEach(([tx, tz], idx) => {
    if (Math.hypot(tx - 33.0, tz - 36.5) < 11.0) return; // keep Hero 01 sightline clear
    treeSpecs.push({ x: tx, z: tz, height: 10.8 + (idx % 4) * 1.1, spread: 6.8, seed: 5100 + idx * 17 });
  });
  for (const [ex, ez, eh, sd] of [
    [-16, -24, 11.2, 5801], [16, -24, 11.5, 5802], [-28, 26, 11.0, 5803], [28, -28, 11.4, 5804],
  ] as const) {
    const hitsBldg = PUSHKINSKAYA.buildings.some((b) => Math.hypot(b.cx - ex, b.cz - ez) < 14);
    if (!hitsBldg && !treeSpecs.some((t) => Math.hypot(t.x - ex, t.z - ez) < 7.5)) {
      treeSpecs.push({ x: ex, z: ez, height: eh, spread: eh * 0.62, seed: sd });
    }
  }
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const leafTex = pbr.trackTexture(createBotanicalFoliageTexture(1924, { pinnate: false, autumnHint: true }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, leafTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh, tramGroup };
}

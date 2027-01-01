import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  buildBotanicalGrove,
  buildChicagoStreetlamp,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import nikitskyRaw from './nikitskyContextData.json';
import { PYLON_COORDS } from './wolkenbugelConstants';
import type { WolkenbugelMaterials } from './wolkenbugelStructure';

interface NikitskyBldg {
  name: string;
  style: string;
  h: number;
  cx: number;
  cz: number;
  poly: [number, number][];
}

interface NikitskyData {
  origin: { lat: number; lon: number; name: string };
  buildings: NikitskyBldg[];
  roads: { name: string; kind: string; pts: [number, number][] }[];
  trees: [number, number][];
}

const NIKITSKY = nikitskyRaw as unknown as NikitskyData;

export interface WolkenbugelCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
}

function createBoulevardFacadeMat(pbr: ArchvizPhotoPbrLibrary, style: string): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  if (style === 'tass-modernist') {
    // Famous TASS Building at Nikitsky Gate: crisp pale travertine cladding with giant double-height TV-screen rounded windows!
    ctx.fillStyle = '#d4cec2';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#d2d2d2';
    rctx.fillRect(0, 0, 512, 512);
    for (const y0 of [42, 276]) {
      for (const x0 of [36, 276]) {
        ctx.fillStyle = '#24313d';
        ctx.fillRect(x0, y0, 198, 178);
        rctx.fillStyle = '#1e1e1e';
        rctx.fillRect(x0, y0, 198, 178);
        ctx.strokeStyle = '#6c7278';
        ctx.lineWidth = 6;
        ctx.strokeRect(x0, y0, 198, 178);
      }
    }
  } else {
    const baseHex =
      style === 'moscow-sage' ? '#aeb7a0'
        : style === 'moscow-terracotta' ? '#c29980'
          : style === 'moscow-church' ? '#e2d7c2'
            : '#c8b38c';
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#e0e0e0';
    rctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#ebe2d0';
    ctx.fillRect(0, 12, 512, 18);
    ctx.fillRect(0, 344, 512, 12);
    for (const [ry, rh] of [[56, 98], [198, 102], [374, 102]] as const) {
      for (let i = 0; i < 4; i++) {
        const wx = 30 + i * 124;
        ctx.fillStyle = '#ebe3d4';
        ctx.fillRect(wx - 4, ry - 6, 58, rh + 10);
        ctx.fillStyle = '#242d37';
        ctx.fillRect(wx, ry, 50, rh);
        ctx.fillStyle = '#d5ccb8';
        ctx.fillRect(wx + 24, ry, 2, rh);
        rctx.fillStyle = '#242424';
        rctx.fillRect(wx, ry, 50, rh);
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

function extrudeNikitskyBldg(
  parent: THREE.Object3D,
  b: NikitskyBldg,
  facadeMat: THREE.Material,
  roofMat: THREE.Material,
  goldMat: THREE.Material,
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
  mesh.name = `nikitsky-${b.name}`;
  parent.add(mesh);

  // Iconic golden Empire rotunda dome atop the Church of the Great Ascension at Nikitsky Gate (where Pushkin married!)
  if (b.style === 'moscow-church') {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 5.5, 18), facadeMat);
    drum.position.set(b.cx, b.h + 2.75, b.cz);
    parent.add(drum);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(5.8, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
    dome.position.set(b.cx, b.h + 5.5, b.cz);
    parent.add(dome);
  }
}

/**
 * Builds Layer 1 of Wolkenbügel — REAL SURVEYED NIKITSKY GATE SQUARE, MOSCOW BOULEVARD RING:
 *  - Local 2K Georeferenced Moscow Nikitsky Gate Orthophoto (`nikitsky_ortho_2k.webp`, 620 × 620 m)
 *  - Soft-feathered CC0 Basalt Cobblestone Crossroads (`stone_tiles_02`, `depthWrite: false`)
 *  - 72 REAL surveyed historic Moscow Boulevard Ring blocks (ochre/sage/terracotta neoclassical blocks + Great Ascension Church + TASS!)
 *  - Boulevard Ring linden allee & historic Moscow streetlamps!
 */
export function buildWolkenbugelCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: WolkenbugelMaterials,
): WolkenbugelCampusResult {
  // 1) Local 2K Georeferenced Nikitsky Gate Moscow Orthophoto (620 × 620 m)
  const orthoTex = pbr.loadTex('assets/wolkenbugel/nikitsky_ortho_2k.webp', 1, 1, true);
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
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(620, 620), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) Crisp Feathered CC0 Basalt Cobblestone Crossroads directly beneath Wolkenbügel (depthWrite: false -> ZERO corner seam!)
  const cobbleSet = pbr.loadCc0Set('stone_tiles_02', 20, 20);
  const cobbleMat = pbr.createPhotoMaterial(
    cobbleSet,
    {
      color: '#807c75',
      alphaMap: orthoAlpha,
      transparent: true,
      depthWrite: false,
      roughness: 0.84,
      normalScale: new THREE.Vector2(1.2, 1.2),
    },
    {
      scale: 0.08,
      amount: 0.14,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.95,
      cacheId: 'harq-nikitsky-cobble',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(175, 175), cobbleMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.012, 6);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // 3) 72 REAL SURVEYED MOSCOW BOULEVARD RING BUILDINGS!
  const slateRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#45514e', roughness: 0.56, metalness: 0.36 }));
  const goldMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#d8b058', roughness: 0.24, metalness: 0.88, envMapIntensity: 1.7 }));
  const facadeMats: Record<string, THREE.MeshStandardMaterial> = {
    'moscow-ochre': createBoulevardFacadeMat(pbr, 'moscow-ochre'),
    'moscow-sage': createBoulevardFacadeMat(pbr, 'moscow-sage'),
    'moscow-terracotta': createBoulevardFacadeMat(pbr, 'moscow-terracotta'),
    'moscow-church': createBoulevardFacadeMat(pbr, 'moscow-church'),
    'tass-modernist': createBoulevardFacadeMat(pbr, 'tass-modernist'),
  };

  for (const b of NIKITSKY.buildings) {
    const fMat = facadeMats[b.style] ?? facadeMats['moscow-ochre'];
    extrudeNikitskyBldg(site, b, fMat, slateRoofMat, goldMat);
  }

  // 4) Boulevard Ring Sidewalk Islands & Moscow Streetlamps
  for (const [bx, bz] of [[-52, 16], [52, 16], [-10, -34], [10, 44]] as const) {
    addBeveledBox(site, 16, 0.16, 5.5, bx, 0.06, bz, mats.graniteTrim, { radius: 0.03, cast: false });
  }
  for (const lx of [-58, -16, 18, 58]) {
    buildChicagoStreetlamp(site, lx, 16.5, 0, mats.darkSteel, mats.glowStrip);
    buildChicagoStreetlamp(site, lx, -6.5, Math.PI, mats.darkSteel, mats.glowStrip);
  }

  // 5) Real Surveyed Boulevard Trees + Classic Tverskoy/Nikitsky Boulevard Linden Allee!
  const treeSpecs: TreeSpec[] = [];
  NIKITSKY.trees.forEach(([tx, tz], idx) => {
    treeSpecs.push({ x: tx, z: tz, height: 11.5 + (idx % 4) * 1.1, spread: 7.2, seed: 4200 + idx * 17 });
  });
  // Iconic central green linden promenade extending along Tverskoy & Nikitsky Boulevards (clear of pylons & Hero vista!)
  for (const [ex, ez, eh, sd] of [
    [-58, -42, 12.6, 4801], [-72, -38, 12.0, 4802], [58, -40, 12.4, 4803], [72, -36, 11.8, 4804],
    [-56, 48, 12.8, 4805], [-74, 46, 12.2, 4806], [56, 44, 12.5, 4807], [74, 42, 12.0, 4808],
    [-12, -52, 13.0, 4809], [-12, -74, 12.6, 4810], [16, 58, 12.2, 4811], [16, 82, 12.8, 4812],
  ] as const) {
    const hitsPylon = PYLON_COORDS.some((p) => Math.abs(p.x - ex) < 13 && Math.abs(p.z - ez) < 15);
    const hitsBldg = NIKITSKY.buildings.some((b) => Math.hypot(b.cx - ex, b.cz - ez) < 15);
    if (!hitsPylon && !hitsBldg && !treeSpecs.some((t) => Math.hypot(t.x - ex, t.z - ez) < 7.5)) {
      treeSpecs.push({ x: ex, z: ez, height: eh, spread: eh * 0.62, seed: sd });
    }
  }

  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const leafTex = pbr.trackTexture(createBotanicalFoliageTexture(1925, { pinnate: false, autumnHint: true }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, leafTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh };
}

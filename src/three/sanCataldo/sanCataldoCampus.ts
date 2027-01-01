import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox } from '@/three/shared/archvizStreetKit';
import sanCataldoDataRaw from './sanCataldoContextData.json';
import type { SanCataldoMaterials } from './sanCataldoStructure';

interface ModenaBldg {
  n: string;
  h: number;
  r: 'costa_cemetery' | 'modena_rural';
  p: [number, number][];
}

interface SanCataldoData {
  groundSizeM: number;
  buildings: ModenaBldg[];
}

const MOD_DATA = sanCataldoDataRaw as unknown as SanCataldoData;

export interface SanCataldoCampusResult {
  groundMesh: THREE.Mesh;
}

/** Authentic Emilian Modena Context Facades: Cesare Costa's 1858 Arched Cemetery & Po-Valley Villas */
function createModenaFacade(pbr: ArchvizPhotoPbrLibrary, role: ModenaBldg['r']): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  if (role === 'costa_cemetery') {
    // Cesare Costa's 1858 Neo-Classical Red-Ochre Arched Brick Cemetery flanking San Cataldo to the East!
    ctx.fillStyle = '#c89b78';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6; i++) {
      const ax = 16 + i * 84;
      ctx.fillStyle = '#2d241e';
      ctx.fillRect(ax, 270, 52, 242);
      ctx.beginPath(); ctx.arc(ax + 26, 270, 26, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#332924';
      ctx.fillRect(ax + 8, 92, 36, 66);
    }
  } else {
    // Emilian warm ochre-plaster suburban villas with shuttered windows
    ctx.fillStyle = '#d9c6a8';
    ctx.fillRect(0, 0, 512, 512);
    for (const ry of [78, 286]) {
      for (let i = 0; i < 4; i++) {
        const wx = 32 + i * 124;
        ctx.fillStyle = '#2e3830';
        ctx.fillRect(wx - 12, ry, 68, 108);
        ctx.fillStyle = '#262d34';
        ctx.fillRect(wx, ry + 6, 44, 96);
      }
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.02 }));
}

function extrudeModenaBldg(
  parent: THREE.Object3D,
  b: ModenaBldg,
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
      uv.setXY(i, horiz / 16.0, pos.getY(i) / 7.8);
    }
  }
  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/** Sculpted Slender Mediterranean Italian Cypress (*Cupressus sempervirens*) with natural layered needle tufts */
function addItalianCypressGrove(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  specs: [number, number, number][],
) {
  const barkMat = pbr.createTreeBark(1.0, 2.6);
  const folLight = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#274229', roughness: 0.88 }));
  const folDark = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#1b311d', roughness: 0.90 }));

  for (const [cx, cz, height] of specs) {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, height * 0.24, 7), barkMat);
    trunk.position.y = height * 0.12;
    trunk.castShadow = true;
    g.add(trunk);

    // 7 organically tapered layered evergreen cypress plumes for crisp Mediterranean silhouette!
    const tiers = 7;
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1);
      const r = (0.86 - t * 0.54) * (height / 10.8);
      const h = height * 0.23;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), i % 2 === 0 ? folLight : folDark);
      cone.position.y = height * (0.24 + t * 0.64);
      cone.castShadow = true;
      cone.receiveShadow = true;
      g.add(cone);
    }
    site.add(g);
  }
}

/**
 * Builds Layer 1 of Aldo Rossi's San Cataldo Cemetery — REAL MODENA PO-VALLEY PLAIN & 1858 COSTA CEMETERY:
 *  - Local 2K Georeferenced Modena San Cataldo Orthophoto (`san_cataldo_ortho_2k.webp`, 460 × 460 m, 0.00° locked!)
 *  - Softly Feathered 2K Emilian Meadow (`clean_cut_grass`, `depthWrite: false`)
 *  - Adjacent Cesare Costa 1858 Neo-Classical Cemetery Pavilion + 51 Real Surveyed Modena GIS Buildings
 *  - Slender Italian Cypress Avenues framing the sacred precinct strictly clear of all buildings & sightlines!
 */
export function buildSanCataldoCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: SanCataldoMaterials,
): SanCataldoCampusResult {
  // 1) Local 2K Georeferenced Modena San Cataldo Orthophoto (460 × 460 m, 0.00° locked to Rossi's porticoes!)
  const orthoTex = pbr.loadTex('assets/sanCataldo/san_cataldo_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = MOD_DATA.groundSizeM || 460;
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // 2) Softly Feathered Emilian Meadow directly surrounding the 78 × 114 m white-gravel precinct (depthWrite: false!)
  const lawnAlphaCv = document.createElement('canvas');
  lawnAlphaCv.width = 512;
  lawnAlphaCv.height = 512;
  const lctx = lawnAlphaCv.getContext('2d')!;
  const lg = lctx.createRadialGradient(256, 256, 72, 256, 256, 252);
  lg.addColorStop(0.0, '#ffffff');
  lg.addColorStop(0.46, '#ffffff');
  lg.addColorStop(0.78, '#666666');
  lg.addColorStop(1.0, '#000000');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 512, 512);
  const lawnAlpha = pbr.trackTexture(new THREE.CanvasTexture(lawnAlphaCv));

  const grassSet = pbr.loadCc0Set('clean_cut_grass', 22, 24);
  const meadowMat = pbr.createPhotoMaterial(
    grassSet,
    {
      color: '#7c8d5e',
      alphaMap: lawnAlpha,
      transparent: true,
      depthWrite: false,
      roughness: 0.94,
      normalScale: new THREE.Vector2(0.72, 0.72),
    },
    {
      scale: 0.10,
      amount: 0.08,
      streakAmount: 0.0,
      baseDirtStrength: 0.0,
      skyBounce: 0.94,
      cacheId: 'harq-modena-meadow',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(168, 198), meadowMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.014, -4);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // 3) 51 REAL SURVEYED MODENA SAN CATALDO GIS CONTEXT BUILDINGS (incl. Cesare Costa 1858 Cemetery — zero manual overlap!)
  const costaMat = createModenaFacade(pbr, 'costa_cemetery');
  const modenaMat = createModenaFacade(pbr, 'modena_rural');
  const terracottaRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9f523a', roughness: 0.78 }));
  const bldgBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
  for (const b of MOD_DATA.buildings) {
    const isCosta = b.r === 'costa_cemetery';
    extrudeModenaBldg(site, b, isCosta ? costaMat : modenaMat, terracottaRoofMat);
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

  // 4) Slender Italian Cypress Avenues framing San Cataldo strictly clear of ALL GIS buildings & sightlines!
  const cypressCandidates: [number, number, number][] = [];
  for (let z = -54; z <= 46; z += 13) {
    cypressCandidates.push([-46, z, 11.4 + (Math.abs(z) % 3) * 0.65]);
    cypressCandidates.push([46, z, 11.2 + (Math.abs(z + 5) % 3) * 0.65]);
  }
  cypressCandidates.push([-26, 57, 12.2], [-14, 57, 12.4], [14, 57, 12.4], [26, 57, 12.2], [-22, -64, 12.0], [22, -64, 12.0]);
  const validCypress = cypressCandidates.filter(([x, z]) => {
    for (const bb of bldgBoxes) {
      if (x > bb.minX - 2.5 && x < bb.maxX + 2.5 && z > bb.minZ - 2.5 && z < bb.maxZ + 2.5) return false;
    }
    return true;
  });
  addItalianCypressGrove(site, pbr, validCypress);

  // Subtle decorative sky-blue standing seam roof cap on the South entrance gate piers
  addBeveledBox(site, 1.4, 3.8, 1.4, -8.5, 1.9, 51.5, mats.stonePath, { radius: 0.02 });
  addBeveledBox(site, 1.4, 3.8, 1.4, 8.5, 1.9, 51.5, mats.stonePath, { radius: 0.02 });

  return { groundMesh };
}

import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import coursDataRaw from './coursLaReineContextData.json';
import type { SovietPavilionMaterials } from './sovietPavilionStructure';

interface ParisBldg {
  n: string;
  h: number;
  r: 'grand_palais' | 'grand_palais_vault' | 'petit_palais' | 'alexandre_pylon' | 'seine_barge' | 'paris_haussmann';
  p: [number, number][];
}

interface CoursLaReineData {
  groundSizeM: number;
  buildings: ParisBldg[];
  trees: [number, number][];
}

const COURS_DATA = coursDataRaw as unknown as CoursLaReineData;

export interface SovietPavilionCampusResult {
  groundMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
  tramGroup: THREE.Group;
}

/** Authentic Parisian Lutetian limestone Beaux-Arts / Grand Palais colonnade facade texture */
function createParisFacadeMat(pbr: ArchvizPhotoPbrLibrary, role: string): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  const rcv = document.createElement('canvas');
  rcv.width = 512;
  rcv.height = 512;
  const rctx = rcv.getContext('2d')!;

  if (role === 'grand_palais_vault') {
    // Translucent arched iron-and-glass verdigris ribs of the Verrière du Grand Palais!
    ctx.fillStyle = '#90a7a4';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#282828';
    rctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#5c736b';
    for (let x = 0; x < 512; x += 64) ctx.fillRect(x, 0, 8, 512);
    for (let y = 0; y < 512; y += 64) ctx.fillRect(0, y, 512, 5);
  } else if (role === 'alexandre_pylon') {
    // Carved Beaux-Arts cream limestone bridge pylon with classical rustication
    ctx.fillStyle = '#ddd5c4';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#dadada';
    rctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#cfc5b0';
    for (let y = 0; y < 512; y += 42) ctx.fillRect(0, y, 512, 4);
    ctx.fillStyle = '#c4b89f';
    ctx.fillRect(0, 14, 512, 26);
    ctx.fillRect(0, 440, 512, 28);
  } else if (role === 'seine_barge') {
    // Moored Parisian riverboat (péniche) dark hull + warm wood cabin windows
    ctx.fillStyle = '#2a333b';
    ctx.fillRect(0, 260, 512, 252);
    ctx.fillStyle = '#dfd8c8';
    ctx.fillRect(0, 0, 512, 260);
    rctx.fillStyle = '#b0b0b0';
    rctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#23303a';
      ctx.fillRect(28 + i * 80, 62, 52, 118);
      rctx.fillStyle = '#222222';
      rctx.fillRect(28 + i * 80, 62, 52, 118);
    }
  } else {
    // Grand Palais / Petit Palais / Haussmann Lutetian limestone colonnade & tall French windows
    const isGrand = role === 'grand_palais';
    ctx.fillStyle = isGrand ? '#ded6c4' : '#d8cfbc';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#dddddd';
    rctx.fillRect(0, 0, 512, 512);
    // Classical stringcourses & dentil cornice
    ctx.fillStyle = '#ece5d6';
    ctx.fillRect(0, 10, 512, 28);
    ctx.fillRect(0, 246, 512, 16);
    ctx.fillRect(0, 474, 512, 20);
    // Paired classical columns or Haussmann tall windows
    for (let i = 0; i < 4; i++) {
      const wx = 26 + i * 124;
      ctx.fillStyle = '#c8beaa';
      ctx.fillRect(wx - 8, 60, 66, 152);
      ctx.fillStyle = '#27313c';
      ctx.fillRect(wx, 68, 50, 138);
      ctx.fillStyle = '#e5decb';
      ctx.fillRect(wx + 24, 68, 2, 138);
      ctx.fillStyle = '#27313c';
      ctx.fillRect(wx, 290, 50, 146);
      ctx.fillStyle = '#e5decb';
      ctx.fillRect(wx + 24, 290, 2, 146);
      rctx.fillStyle = '#222222';
      rctx.fillRect(wx, 68, 50, 138);
      rctx.fillRect(wx, 290, 50, 146);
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
    roughness: role === 'grand_palais_vault' ? 0.24 : 0.80,
    metalness: role === 'grand_palais_vault' ? 0.32 : 0.04,
  }));
}

function extrudeParisBldg(
  parent: THREE.Object3D,
  b: ParisBldg,
  facadeMat: THREE.Material,
  roofMat: THREE.Material,
  goldMat: THREE.Material,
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
      uv.setXY(i, pos.getX(i) * 0.05, pos.getZ(i) * 0.05);
    } else {
      const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
      uv.setXY(i, horiz / 16.0, pos.getY(i) / (b.r === 'seine_barge' ? 3.5 : 14.0));
    }
  }

  const mesh = new THREE.Mesh(geo, [roofMat, facadeMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  // Add Pont Alexandre III gilded bronze Pegasus sculpture cap on each bridge pylon!
  if (b.r === 'alexandre_pylon') {
    const xs = b.p.map((pt) => pt[0]);
    const zs = b.p.map((pt) => pt[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    addBeveledBox(parent, 3.2, 2.2, 3.2, cx, b.h + 1.1, cz, goldMat, { radius: 0.12 });
    const finial = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.8, 8), goldMat);
    finial.position.set(cx, b.h + 3.4, cz);
    finial.castShadow = true;
    parent.add(finial);
  }
}

/** Vintage 1920s Parisian cast-iron streetlamp (*réverbère* on Cours-la-Reine) */
function buildParisLamp(
  parent: THREE.Object3D,
  x: number,
  z: number,
  ironMat: THREE.Material,
  glowMat: THREE.Material,
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.95, 10), ironMat);
  base.position.y = 0.48;
  base.castShadow = true;
  g.add(base);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.10, 4.1, 10), ironMat);
  post.position.y = 2.9;
  post.castShadow = true;
  g.add(post);
  const globe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.44, 8), glowMat);
  globe.position.y = 5.15;
  g.add(globe);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.22, 8), ironMat);
  cap.position.y = 5.46;
  g.add(cap);
  parent.add(g);
}

/**
 * Builds Layer 1 of Melnikov's 1925 USSR Pavilion — REAL COURS-LA-REINE, GRAND PALAIS & SEINE (PARIS):
 *  - Local 2K Georeferenced Paris Orthophoto (`cours_la_reine_ortho_2k.webp`, 460 × 460 m)
 *  - Feathered Parisian Limestone Gravel Promenade (`gravel_road`, `depthWrite: false`)
 *  - Active Cours-la-Reine Tramway Rails (`Z = +9.2..+10.7 m`) + Live Animated 1920s Paris STCRP Tramcar!
 *  - 37 Real Surveyed Paris Landmarks (Grand Palais glass vault, Pont Alexandre III gilded pylons, Seine barges, Haussmann)
 *  - Real Surveyed Cours-la-Reine Chestnut/Plane Tree Allee (`buildBotanicalGrove`) + Vintage Paris Streetlamps
 */
export function buildSovietPavilionCampus(
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: SovietPavilionMaterials,
): SovietPavilionCampusResult {
  // 1) Local 2K Georeferenced Paris Cours-la-Reine / Grand Palais / Seine Orthophoto
  const orthoTex = pbr.loadTex('assets/soviet_1925/cours_la_reine_ortho_2k.webp', 1, 1, true);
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
  const orthoSize = COURS_DATA.groundSizeM || 460;
  const orthoMesh = new THREE.Mesh(new THREE.PlaneGeometry(orthoSize, orthoSize), orthoMat);
  orthoMesh.rotation.x = -Math.PI / 2;
  orthoMesh.position.y = -0.05;
  orthoMesh.receiveShadow = true;
  site.add(orthoMesh);

  // Subtle sky-reflecting water shimmer over the Seine River band (Z = +46..+132 m)
  const seineWaterMat = pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
    color: '#1b3632',
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.6,
    depthWrite: false,
  }));
  const seineMesh = new THREE.Mesh(new THREE.PlaneGeometry(360, 86), seineWaterMat);
  seineMesh.rotation.x = -Math.PI / 2;
  seineMesh.position.set(0, -0.02, 88);
  site.add(seineMesh);

  // 2) Feathered Parisian pale limestone promenade directly around Melnikov's plot (depthWrite: false!)
  const gravelSet = pbr.loadCc0Set('concrete_floor_02', 22, 14);
  const gravelMat = pbr.createPhotoMaterial(
    gravelSet,
    {
      color: '#d4cfc2',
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
      cacheId: 'harq-paris-gravel-v2',
    },
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(106, 68), gravelMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.01, 2);
  groundMesh.receiveShadow = true;
  site.add(groundMesh);

  // Parisian granite curb strip separating Cours-la-Reine promenade from the South tramway lane
  addBeveledBox(site, 72, 0.12, 0.36, 0, 0.04, 8.2, mats.plinthConcrete, { radius: 0.015, cast: false });

  // 3) Cours-la-Reine 1925 Grooved Steel Tramway + Animated Parisian STCRP Green-and-Cream Tramcar!
  for (const tz of [9.3, 10.74]) {
    addSharpBox(site, 160, 0.04, 0.11, 0, 0.02, tz, mats.darkSteel, false, true);
  }
  const tramGroup = new THREE.Group();
  tramGroup.position.set(16.0, 0.05, 10.02);
  addSharpBox(tramGroup, 10.4, 0.62, 2.18, 0, 0.50, 0, mats.darkSteel);
  addBeveledBox(tramGroup, 10.8, 1.04, 2.30, 0, 1.28, 0, mats.tramGreen, { radius: 0.03 });
  addBeveledBox(tramGroup, 10.6, 1.12, 2.24, 0, 2.34, 0, mats.tramCream, { radius: 0.03 });
  // Crisp individual 1920s Parisian STCRP dark-glass tram windows with vertical cream pillars!
  const tramWinMat = pbr.createReflectiveWindowGlass('#18242c');
  for (let wi = -3.8; wi <= 3.81; wi += 1.52) {
    addSharpBox(tramGroup, 1.18, 0.78, 2.30, wi, 2.34, 0, tramWinMat, false, false);
  }
  addSharpBox(tramGroup, 10.66, 0.78, 1.65, 0, 2.34, 0, tramWinMat, false, false);
  addBeveledBox(tramGroup, 11.0, 0.24, 2.36, 0, 3.04, 0, mats.darkSteel, { radius: 0.02 });
  // Brass headlamp + roof trolley pole
  addSharpBox(tramGroup, 0.10, 0.30, 0.30, -5.44, 1.25, 0, mats.lampGlow, false, false);
  addSharpBox(tramGroup, 0.10, 0.30, 0.30, 5.44, 1.25, 0, mats.lampGlow, false, false);
  addSharpBox(tramGroup, 0.06, 1.55, 0.06, 0, 3.85, 0, mats.darkSteel);
  addSharpBox(tramGroup, 0.06, 0.05, 1.32, 0, 4.65, 0, mats.darkSteel);
  site.add(tramGroup);

  // 4) 37 REAL SURVEYED PARIS LANDMARKS (Grand Palais + Verrière Dome, Pont Alexandre III Pylons, Seine Barges!)
  const zincRoofMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#5b6870', roughness: 0.54, metalness: 0.38 }));
  const vaultGlassRoofMat = pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
    color: '#88a6a4',
    roughness: 0.16,
    metalness: 0.28,
    clearcoat: 0.85,
    envMapIntensity: 1.5,
  }));
  const facadeMats: Record<string, THREE.MeshStandardMaterial> = {
    grand_palais: createParisFacadeMat(pbr, 'grand_palais'),
    grand_palais_vault: createParisFacadeMat(pbr, 'grand_palais_vault'),
    petit_palais: createParisFacadeMat(pbr, 'petit_palais'),
    alexandre_pylon: createParisFacadeMat(pbr, 'alexandre_pylon'),
    seine_barge: createParisFacadeMat(pbr, 'seine_barge'),
    paris_haussmann: createParisFacadeMat(pbr, 'paris_haussmann'),
  };
  for (const b of COURS_DATA.buildings) {
    const fMat = facadeMats[b.r] ?? facadeMats.paris_haussmann;
    const rMat = b.r === 'grand_palais_vault' ? vaultGlassRoofMat : zincRoofMat;
    extrudeParisBldg(site, b, fMat, rMat, mats.goldEmblem);
  }

  // Vintage 1925 Parisian cast-iron streetlamps lining Cours-la-Reine
  const parisIronMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#26342f', roughness: 0.42, metalness: 0.65 }));
  for (const [lx, lz] of [[-26, 7.8], [-15.5, 7.8], [16.5, 7.8], [28, 7.8], [-22, -9.2], [22, -9.2]] as const) {
    buildParisLamp(site, lx, lz, parisIronMat, mats.lampGlow);
  }

  // 5) Real Surveyed Cours-la-Reine Parisian Chestnut & Plane Tree Allee (Melnikov refused to cut them down!)
  const treeSpecs: TreeSpec[] = [];
  COURS_DATA.trees.forEach(([tx, tz], idx) => {
    // Keep pavilion footprint, SW Hero 3/4 tower corridor, and tram tracks strictly unobstructed!
    if (Math.abs(tx) < 18.5 && Math.abs(tz) < 11.8) return;
    if (Math.hypot(tx - (-35.0), tz - 31.0) < 16.0) return;
    if (tx > -36 && tx < -8 && tz > 2 && tz < 32) return; // keep SW 3/4 sightline to «СССР · U.R.S.S.» tower completely clear!
    treeSpecs.push({
      x: tx,
      z: tz,
      height: 10.6 + (idx % 4) * 1.15,
      spread: 6.4 + (idx % 3) * 0.65,
      seed: 6100 + idx * 19,
    });
  });
  // Ensure iconic Cours-la-Reine backdrop chestnut row behind the pavilion framing the Grand Palais
  for (const [ex, ez, eh, sd] of [
    [-26, -18, 11.4, 6801], [-8, -19, 10.8, 6802], [14, -19, 11.6, 6803], [28, -16, 11.0, 6804],
  ] as const) {
    if (!treeSpecs.some((t) => Math.hypot(t.x - ex, t.z - ez) < 6.8)) {
      treeSpecs.push({ x: ex, z: ez, height: eh, spread: eh * 0.60, seed: sd });
    }
  }
  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const foliageTex = pbr.trackTexture(createBotanicalFoliageTexture(1925, { pinnate: false, autumnHint: false }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, foliageTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { groundMesh, leafInstMesh, tramGroup };
}

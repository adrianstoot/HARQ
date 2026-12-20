import * as THREE from 'three';

/* ============================================================================
 * HARQ · CONCRETE & STEEL LAB · PROCEDURAL PBR MATERIALS & REBAR GEOMETRY KIT
 * ============================================================================ */

function rngFactory(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return [c, c.getContext('2d')!];
}

function wrapTex(c: HTMLCanvasElement, rx = 2, ry = 2, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface ConcreteLabMats {
  concreteBoard: THREE.MeshStandardMaterial;
  concreteCutaway: THREE.MeshStandardMaterial;
  concreteFresh: THREE.MeshStandardMaterial;
  concreteLean: THREE.MeshStandardMaterial;
  concreteXray: THREE.MeshPhysicalMaterial;
  rebarPrimary: THREE.MeshStandardMaterial;
  rebarSecondary: THREE.MeshStandardMaterial;
  rebarStirrup: THREE.MeshStandardMaterial;
  rebarHighlight: THREE.MeshStandardMaterial;
  steelMachinery: THREE.MeshStandardMaterial;
  steelBrushed: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  brassGold: THREE.MeshStandardMaterial;
  safetyAmber: THREE.MeshStandardMaterial;
  sikaAmberFluid: THREE.MeshPhysicalMaterial;
  waterFluid: THREE.MeshPhysicalMaterial;
  acrylicGlass: THREE.MeshPhysicalMaterial;
  formworkPhenolic: THREE.MeshStandardMaterial;
  waffleBlue: THREE.MeshStandardMaterial;
  soilStrata: THREE.MeshStandardMaterial;
  sandHeap: THREE.MeshStandardMaterial;
  gravelHeap: THREE.MeshStandardMaterial;
  forceComp: THREE.MeshStandardMaterial;
  forceTens: THREE.MeshStandardMaterial;
  forceNeutral: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createConcreteLabMats(): ConcreteLabMats {
  const textures: THREE.Texture[] = [];

  // 1. Board-formed architectural concrete with tie-rod cones & subtle pores
  const [cbC, cbCtx] = makeCanvas(512);
  const [cbB, cbBctx] = makeCanvas(512);
  const rng1 = rngFactory(2026);
  cbCtx.fillStyle = '#9b9d9e';
  cbCtx.fillRect(0, 0, 512, 512);
  cbBctx.fillStyle = '#808080';
  cbBctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) {
    const x = rng1() * 512;
    const y = rng1() * 512;
    const s = 1 + rng1() * 3.2;
    const v = Math.floor(132 + rng1() * 44);
    cbCtx.fillStyle = `rgba(${v},${v + 1},${v},0.35)`;
    cbCtx.fillRect(x, y, s, s);
    const bv = Math.floor(100 + rng1() * 60);
    cbBctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    cbBctx.fillRect(x, y, s, s);
  }
  // Subtle panel seams & form-tie holes
  cbCtx.strokeStyle = 'rgba(58,60,64,0.34)';
  cbCtx.lineWidth = 2;
  cbBctx.strokeStyle = '#383838';
  cbBctx.lineWidth = 2;
  for (let y = 128; y < 512; y += 128) {
    cbCtx.beginPath(); cbCtx.moveTo(0, y); cbCtx.lineTo(512, y); cbCtx.stroke();
    cbBctx.beginPath(); cbBctx.moveTo(0, y); cbBctx.lineTo(512, y); cbBctx.stroke();
  }
  for (const x of [128, 384]) {
    for (const y of [64, 192, 320, 448]) {
      cbCtx.fillStyle = 'rgba(42,44,48,0.55)';
      cbCtx.beginPath(); cbCtx.arc(x, y, 5, 0, Math.PI * 2); cbCtx.fill();
      cbBctx.fillStyle = '#181818';
      cbBctx.beginPath(); cbBctx.arc(x, y, 5, 0, Math.PI * 2); cbBctx.fill();
    }
  }
  const cbMap = wrapTex(cbC, 2, 2, true);
  const cbBump = wrapTex(cbB, 2, 2, false);
  textures.push(cbMap, cbBump);

  // 2. Exposed aggregate cutaway concrete texture (gravel stones + sand mortar + pores)
  const [ccC, ccCtx] = makeCanvas(512);
  const [ccB, ccBctx] = makeCanvas(512);
  const rng2 = rngFactory(7741);
  ccCtx.fillStyle = '#8b8d90';
  ccCtx.fillRect(0, 0, 512, 512);
  ccBctx.fillStyle = '#7c7c7c';
  ccBctx.fillRect(0, 0, 512, 512);
  // Sand grains
  for (let i = 0; i < 12000; i++) {
    const x = rng2() * 512;
    const y = rng2() * 512;
    const v = Math.floor(110 + rng2() * 75);
    ccCtx.fillStyle = `rgba(${v},${v - 2},${v - 5},0.5)`;
    ccCtx.fillRect(x, y, 2, 2);
  }
  // Angular limestone & quartz coarse aggregate sections
  const aggColors = ['#52565e', '#6f737a', '#b6b1a5', '#3e4249', '#999286', '#cfd1d4'];
  for (let i = 0; i < 240; i++) {
    const cx = rng2() * 512;
    const cy = rng2() * 512;
    const rad = 5 + rng2() * 14;
    const sides = 5 + Math.floor(rng2() * 4);
    ccCtx.fillStyle = aggColors[Math.floor(rng2() * aggColors.length)];
    ccBctx.fillStyle = `rgb(${Math.floor(140 + rng2() * 80)},${Math.floor(140 + rng2() * 80)},${Math.floor(140 + rng2() * 80)})`;
    ccCtx.beginPath();
    ccBctx.beginPath();
    for (let s = 0; s < sides; s++) {
      const ang = (s / sides) * Math.PI * 2 + rng2() * 0.4;
      const rr = rad * (0.65 + rng2() * 0.45);
      const px = cx + Math.cos(ang) * rr;
      const py = cy + Math.sin(ang) * rr;
      if (s === 0) { ccCtx.moveTo(px, py); ccBctx.moveTo(px, py); }
      else { ccCtx.lineTo(px, py); ccBctx.lineTo(px, py); }
    }
    ccCtx.closePath(); ccCtx.fill();
    ccCtx.strokeStyle = 'rgba(56,189,248,0.16)'; // subtle ITZ highlight
    ccCtx.lineWidth = 1;
    ccCtx.stroke();
    ccBctx.closePath(); ccBctx.fill();
  }
  const ccMap = wrapTex(ccC, 2, 2, true);
  const ccBump = wrapTex(ccB, 2, 2, false);
  textures.push(ccMap, ccBump);

  // 3. Ribbed rebar normal/bump stripe pattern
  const [rbC, rbCtx] = makeCanvas(256);
  rbCtx.fillStyle = '#606060';
  rbCtx.fillRect(0, 0, 256, 256);
  rbCtx.strokeStyle = '#ffffff';
  rbCtx.lineWidth = 7;
  for (let y = -256; y < 512; y += 22) {
    rbCtx.beginPath();
    rbCtx.moveTo(0, y);
    rbCtx.lineTo(256, y + 64);
    rbCtx.stroke();
  }
  const rbBump = wrapTex(rbC, 1, 8, false);
  textures.push(rbBump);

  // 4. Soil strata texture
  const [slC, slCtx] = makeCanvas(512);
  const rng3 = rngFactory(9012);
  const grad = slCtx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#6a5846');
  grad.addColorStop(0.45, '#554537');
  grad.addColorStop(0.75, '#473c33');
  grad.addColorStop(1, '#37312d');
  slCtx.fillStyle = grad;
  slCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const x = rng3() * 512;
    const y = rng3() * 512;
    slCtx.fillStyle = rng3() > 0.5 ? 'rgba(210,185,150,0.16)' : 'rgba(25,20,16,0.22)';
    slCtx.fillRect(x, y, 2 + rng3() * 4, 1 + rng3() * 2);
  }
  const slMap = wrapTex(slC, 2, 1, true);
  textures.push(slMap);

  const concreteBoard = new THREE.MeshStandardMaterial({
    map: cbMap,
    bumpMap: cbBump,
    bumpScale: 0.025,
    roughness: 0.84,
    metalness: 0.04,
  });

  const concreteCutaway = new THREE.MeshStandardMaterial({
    map: ccMap,
    bumpMap: ccBump,
    bumpScale: 0.04,
    roughness: 0.82,
    metalness: 0.05,
  });

  const concreteFresh = new THREE.MeshStandardMaterial({
    map: ccMap,
    bumpMap: ccBump,
    bumpScale: 0.02,
    color: new THREE.Color('#777c80'),
    roughness: 0.34,
    metalness: 0.08,
  });

  const concreteLean = new THREE.MeshStandardMaterial({
    color: '#76736d',
    roughness: 0.94,
    metalness: 0.02,
  });

  const concreteXray = new THREE.MeshPhysicalMaterial({
    color: '#9fb4c7',
    transparent: true,
    opacity: 0.19,
    roughness: 0.15,
    metalness: 0.05,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const rebarPrimary = new THREE.MeshStandardMaterial({
    color: '#c97a40',
    bumpMap: rbBump,
    bumpScale: 0.06,
    metalness: 0.78,
    roughness: 0.34,
  });

  const rebarSecondary = new THREE.MeshStandardMaterial({
    color: '#5da9e9',
    bumpMap: rbBump,
    bumpScale: 0.05,
    metalness: 0.75,
    roughness: 0.32,
  });

  const rebarStirrup = new THREE.MeshStandardMaterial({
    color: '#e6b85c',
    bumpMap: rbBump,
    bumpScale: 0.04,
    metalness: 0.82,
    roughness: 0.28,
  });

  const rebarHighlight = new THREE.MeshStandardMaterial({
    color: '#ef5350',
    bumpMap: rbBump,
    bumpScale: 0.05,
    metalness: 0.72,
    roughness: 0.3,
    emissive: '#4c1116',
    emissiveIntensity: 0.35,
  });

  const steelMachinery = new THREE.MeshStandardMaterial({
    color: '#2e3a4a',
    metalness: 0.65,
    roughness: 0.38,
  });

  const steelBrushed = new THREE.MeshStandardMaterial({
    color: '#c4ccd6',
    metalness: 0.88,
    roughness: 0.24,
  });

  const steelDark = new THREE.MeshStandardMaterial({
    color: '#1b2028',
    metalness: 0.72,
    roughness: 0.42,
  });

  const brassGold = new THREE.MeshStandardMaterial({
    color: '#d4af6a',
    metalness: 0.88,
    roughness: 0.24,
  });

  const safetyAmber = new THREE.MeshStandardMaterial({
    color: '#e09826',
    metalness: 0.35,
    roughness: 0.42,
  });

  const sikaAmberFluid = new THREE.MeshPhysicalMaterial({
    color: '#f59e0b',
    emissive: '#78350f',
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.82,
    roughness: 0.12,
    transmission: 0.3,
  });

  const waterFluid = new THREE.MeshPhysicalMaterial({
    color: '#38bdf8',
    emissive: '#0c4a6e',
    emissiveIntensity: 0.2,
    transparent: true,
    opacity: 0.74,
    roughness: 0.1,
  });

  const acrylicGlass = new THREE.MeshPhysicalMaterial({
    color: '#d9ecf7',
    transparent: true,
    opacity: 0.2,
    roughness: 0.08,
    metalness: 0.05,
    depthWrite: false,
  });

  const formworkPhenolic = new THREE.MeshStandardMaterial({
    color: '#5a392a',
    roughness: 0.56,
    metalness: 0.08,
  });

  const waffleBlue = new THREE.MeshStandardMaterial({
    color: '#2a5f8f',
    roughness: 0.42,
    metalness: 0.12,
  });

  const soilStrata = new THREE.MeshStandardMaterial({
    map: slMap,
    roughness: 0.94,
    metalness: 0.02,
  });

  const sandHeap = new THREE.MeshStandardMaterial({
    color: '#c8b08a',
    roughness: 0.92,
    metalness: 0.02,
  });

  const gravelHeap = new THREE.MeshStandardMaterial({
    map: ccMap,
    color: '#7e838a',
    roughness: 0.9,
    metalness: 0.04,
  });

  const forceComp = new THREE.MeshStandardMaterial({
    color: '#f43f5e',
    emissive: '#be123c',
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });

  const forceTens = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });

  const forceNeutral = new THREE.MeshStandardMaterial({
    color: '#f5c969',
    emissive: '#b47d1e',
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });

  const allMats = [
    concreteBoard, concreteCutaway, concreteFresh, concreteLean, concreteXray,
    rebarPrimary, rebarSecondary, rebarStirrup, rebarHighlight,
    steelMachinery, steelBrushed, steelDark, brassGold, safetyAmber,
    sikaAmberFluid, waterFluid, acrylicGlass, formworkPhenolic, waffleBlue,
    soilStrata, sandHeap, gravelHeap, forceComp, forceTens, forceNeutral,
  ];

  return {
    concreteBoard, concreteCutaway, concreteFresh, concreteLean, concreteXray,
    rebarPrimary, rebarSecondary, rebarStirrup, rebarHighlight,
    steelMachinery, steelBrushed, steelDark, brassGold, safetyAmber,
    sikaAmberFluid, waterFluid, acrylicGlass, formworkPhenolic, waffleBlue,
    soilStrata, sandHeap, gravelHeap, forceComp, forceTens, forceNeutral,
    dispose: () => {
      allMats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

/* ─────────────────────────── PRECISION GEOMETRY HELPERS ─────────────────────────── */

export function addMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  cast = true
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/** Creates a smooth bent steel rebar along 3D control points (supports hooks/patillas). */
export function createBentBar(
  points: [number, number, number][],
  radius: number,
  mat: THREE.Material,
  tubularSegments = 36
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'catmullrom',
    0.18
  );
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, 10, false);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Creates a closed rectangular stirrup with realistic 135° seismic hooks in the XY or YZ plane. */
export function createClosedStirrup(
  w: number,
  h: number,
  radius: number,
  mat: THREE.Material,
  plane: 'xy' | 'yz' | 'xz' = 'xy'
): THREE.Mesh {
  const hw = w / 2;
  const hh = h / 2;
  const r = Math.min(w, h) * 0.14;
  const raw2D: [number, number][] = [
    [-hw + r * 1.4, hh - r * 1.2], // 135° hook start
    [-hw + r * 0.2, hh - r * 0.2],
    [hw - r * 0.2, hh - r * 0.2],
    [hw - r * 0.2, -hh + r * 0.2],
    [-hw + r * 0.2, -hh + r * 0.2],
    [-hw + r * 0.2, hh - r * 0.3],
    [-hw + r * 1.2, hh - r * 1.5], // 135° hook end
  ];
  const pts: [number, number, number][] = raw2D.map(([a, b]) =>
    plane === 'xy' ? [a, b, 0] : plane === 'yz' ? [0, b, a] : [a, 0, b]
  );
  return createBentBar(pts, radius, mat, 40);
}

/** Creates a glowing 3D engineering force vector arrow from start to end. */
export function createForceArrow(
  from: [number, number, number],
  to: [number, number, number],
  mat: THREE.Material,
  shaftRadius = 0.032,
  headRadius = 0.085,
  headLength = 0.22
): THREE.Group {
  const g = new THREE.Group();
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 0.05) return g;

  const shaftLen = Math.max(0.02, len - headLength);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(shaftRadius, shaftRadius, shaftLen, 10), mat);
  shaft.position.y = shaftLen / 2;
  g.add(shaft);

  const head = new THREE.Mesh(new THREE.ConeGeometry(headRadius, headLength, 12), mat);
  head.position.y = shaftLen + headLength / 2;
  g.add(head);

  g.position.copy(a);
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return g;
}

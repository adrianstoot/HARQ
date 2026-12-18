import * as THREE from 'three';
import { getPBRTextures } from './textures';
import { buildEraWorker, type EraCostumeId } from './npc';

/* ═══════════════════ HARQ · CONSTRUCTION LAB · MUSEUM-GRADE PBR MODELING KIT ═══════════════════
 * Dependency-free procedural PBR builders with cached 512x512 diffuse+bump textures,
 * beveled architectural geometry, mechanical components (I-beams, pulleys, rivets, cables),
 * live spark/dust particle VFX, and historically dressed 9-era articulated craftsmen.
 */

export type MatKey =
  | 'wood' | 'woodDark' | 'woodLight' | 'stone' | 'stoneDark' | 'granite' | 'marble' | 'limestone'
  | 'bronze' | 'copper' | 'iron' | 'steel' | 'rope' | 'brick' | 'brickDark' | 'clay' | 'sand' | 'sandWet'
  | 'water' | 'concrete' | 'glass' | 'clt' | 'gold' | 'lead' | 'plaster' | 'skin' | 'cloth' | 'clothDark'
  | 'glowHot' | 'glowFire' | 'laser' | 'accent' | 'compression' | 'tension' | 'robot' | 'rubber' | 'ground';

export type Mats = Record<MatKey, THREE.MeshStandardMaterial> & {
  era: EraCostumeId;
};

export function createMaterials(accent: string, era: EraCostumeId = 'I.1'): Mats {
  const std = (color: string | number, roughness = 0.75, metalness = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

  const tex = (
    key: Parameters<typeof getPBRTextures>[0],
    roughness: number,
    metalness = 0,
    bumpScale = 0.028,
    extra: Partial<THREE.MeshStandardMaterialParameters> = {},
  ) => {
    const t = getPBRTextures(key);
    return new THREE.MeshStandardMaterial({
      map: t.map,
      bumpMap: t.bumpMap,
      bumpScale,
      roughness,
      metalness,
      ...extra,
    });
  };

  return {
    era,
    wood: tex('wood', 0.74, 0.02, 0.025),
    woodDark: tex('woodDark', 0.78, 0.02, 0.028),
    woodLight: tex('woodLight', 0.68, 0.02, 0.022),
    stone: tex('stone', 0.86, 0.02, 0.038),
    stoneDark: tex('stoneDark', 0.88, 0.04, 0.042),
    granite: tex('granite', 0.76, 0.06, 0.045),
    marble: tex('marble', 0.34, 0.04, 0.012),
    limestone: tex('limestone', 0.82, 0.02, 0.036),
    bronze: tex('bronze', 0.34, 0.86, 0.022),
    copper: tex('copper', 0.30, 0.90, 0.020),
    iron: tex('iron', 0.48, 0.82, 0.028),
    steel: tex('steel', 0.26, 0.92, 0.016),
    rope: tex('rope', 0.92, 0.0, 0.048),
    brick: tex('brick', 0.85, 0.02, 0.045),
    brickDark: tex('brickDark', 0.88, 0.02, 0.045),
    clay: tex('clay', 0.92, 0.0, 0.04),
    sand: tex('sand', 0.95, 0.0, 0.035),
    sandWet: tex('sandWet', 0.42, 0.08, 0.028),
    water: std('#2f78ad', 0.08, 0.15, { transparent: true, opacity: 0.66 }),
    concrete: tex('concrete', 0.84, 0.04, 0.032),
    glass: std('#9ad2eb', 0.06, 0.22, { transparent: true, opacity: 0.34 }),
    clt: tex('clt', 0.66, 0.02, 0.024),
    gold: tex('gold', 0.24, 0.94, 0.012),
    lead: std('#787e89', 0.40, 0.76),
    plaster: tex('plaster', 0.78, 0.0, 0.018),
    skin: std('#c08962', 0.62, 0.02),
    cloth: tex('cloth', 0.92, 0.0, 0.02),
    clothDark: tex('clothDark', 0.86, 0.04, 0.022),
    glowHot: std('#ff7722', 0.32, 0.15, { emissive: '#ff5200', emissiveIntensity: 2.8 }),
    glowFire: std('#ffb84d', 0.45, 0, { emissive: '#ff7711', emissiveIntensity: 2.1, transparent: true, opacity: 0.88 }),
    laser: std('#38e8ff', 0.15, 0, { emissive: '#00d8ff', emissiveIntensity: 3.4, transparent: true, opacity: 0.72 }),
    accent: std(accent, 0.32, 0.38, { emissive: accent, emissiveIntensity: 0.6 }),
    compression: std('#ef4444', 0.36, 0.15, { emissive: '#ef4444', emissiveIntensity: 0.7 }),
    tension: std('#22d3ee', 0.36, 0.15, { emissive: '#22d3ee', emissiveIntensity: 0.7 }),
    robot: std('#f97316', 0.28, 0.42),
    rubber: std('#1e2026', 0.84, 0.08),
    ground: tex('ground', 0.90, 0.06, 0.03),
  };
}

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (t: number) => { const x = clamp01(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress inside the [a,b] window of a 0..1 timeline */
export const win = (p: number, a: number, b: number) => clamp01((p - a) / Math.max(1e-6, b - a));

function prep<T extends THREE.Object3D>(parent: THREE.Object3D, o: T, x: number, y: number, z: number): T {
  o.position.set(x, y, z);
  o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  parent.add(o);
  return o;
}

export function group(parent: THREE.Object3D, x = 0, y = 0, z = 0) {
  return prep(parent, new THREE.Group(), x, y, z);
}

export function box(parent: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x = 0, y = 0, z = 0) {
  return prep(parent, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z);
}

/** Architectural beveled/chamfered block (stone ashlar, machined metal plate, heavy timber) that catches rim highlights cleanly. */
export function chamferBox(
  parent: THREE.Object3D,
  m: THREE.Material,
  w: number,
  h: number,
  d: number,
  x = 0,
  y = 0,
  z = 0,
  bevel = 0.018,
) {
  const b = Math.min(bevel, w * 0.14, h * 0.14, d * 0.14);
  const hw = Math.max(0.005, w / 2 - b);
  const hh = Math.max(0.005, h / 2 - b);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();
  const depth = Math.max(0.005, d - b * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth / 2);
  // Normalize UVs so procedural textures tile naturally regardless of size
  const uv = geo.attributes.uv;
  if (uv) {
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * 0.65, uv.getY(i) * 0.65);
    }
  }
  return prep(parent, new THREE.Mesh(geo, m), x, y, z);
}

export function cyl(parent: THREE.Object3D, m: THREE.Material, rt: number, rb: number, h: number, x = 0, y = 0, z = 0, seg = 28, open = false) {
  return prep(parent, new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), m), x, y, z);
}

export function sph(parent: THREE.Object3D, m: THREE.Material, r: number, x = 0, y = 0, z = 0, seg = 20) {
  return prep(parent, new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.7))), m), x, y, z);
}

export function cone(parent: THREE.Object3D, m: THREE.Material, r: number, h: number, x = 0, y = 0, z = 0, seg = 8) {
  return prep(parent, new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m), x, y, z);
}

export function torus(parent: THREE.Object3D, m: THREE.Material, r: number, tube: number, x = 0, y = 0, z = 0, arc = Math.PI * 2, radial = 12, tubular = 48) {
  return prep(parent, new THREE.Mesh(new THREE.TorusGeometry(r, tube, radial, tubular, arc), m), x, y, z);
}

const UP = new THREE.Vector3(0, 1, 0);
const tmpDir = new THREE.Vector3();

/** Cylinder strut spanning from a → b (frames, ropes, truss members, levers). */
export function beam(parent: THREE.Object3D, m: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, r = 0.04, seg = 10) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, seg), m);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  setBeam(mesh, a, b);
  return mesh;
}

/** Square-section timber spanning a → b */
export function timber(parent: THREE.Object3D, m: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, s = 0.08) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(s, 1, s), m);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  setBeam(mesh, a, b);
  return mesh;
}

export function setBeam(mesh: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  tmpDir.subVectors(b, a);
  const len = Math.max(1e-4, tmpDir.length());
  mesh.position.copy(a).addScaledVector(tmpDir, 0.5);
  mesh.scale.set(1, len, 1);
  mesh.quaternion.setFromUnitVectors(UP, tmpDir.normalize());
}

/** Detailed structural wide-flange steel I/H column with bolted baseplate & stiffeners. */
export function iBeam(
  parent: THREE.Object3D,
  M: Mats,
  height: number,
  width = 0.28,
  depth = 0.28,
  flangeT = 0.026,
  x = 0,
  y = 0,
  z = 0,
) {
  const g = group(parent, x, y, z);
  const cy = height / 2;
  // Two flanges + central web
  box(g, M.steel, width, height, flangeT, 0, cy, depth / 2 - flangeT / 2);
  box(g, M.steel, width, height, flangeT, 0, cy, -depth / 2 + flangeT / 2);
  box(g, M.steel, flangeT * 0.85, height, depth - flangeT * 2, 0, cy, 0);
  // Bolted steel baseplate
  chamferBox(g, M.iron, width * 1.48, 0.04, depth * 1.48, 0, 0.02, 0, 0.008);
  const bx = width * 0.54;
  const bz = depth * 0.54;
  [[-bx, -bz], [bx, -bz], [-bx, bz], [bx, bz]].forEach(([px, pz]) => {
    cyl(g, M.steel, 0.022, 0.022, 0.045, px, 0.05, pz, 6);
  });
  return g;
}

/** Realistic pulley block with iron cheek plates, grooved bronze/iron sheaves, axle pin & hook. */
export function pulleyBlock(parent: THREE.Object3D, M: Mats, sheaves = 2, r = 0.14, x = 0, y = 0, z = 0) {
  const g = group(parent, x, y, z);
  const cheekW = 0.024;
  const gap = 0.055;
  const totalZ = sheaves * gap + cheekW * 2;
  // Outer cheeks
  chamferBox(g, M.woodDark, r * 1.6, r * 2.4, cheekW, 0, 0, totalZ / 2 - cheekW / 2, 0.008);
  chamferBox(g, M.woodDark, r * 1.6, r * 2.4, cheekW, 0, 0, -totalZ / 2 + cheekW / 2, 0.008);
  // Iron reinforcement strap & central pin
  box(g, M.iron, r * 0.45, r * 2.55, totalZ + 0.015, 0, 0, 0);
  cyl(g, M.steel, 0.026, 0.026, totalZ + 0.04, 0, 0, 0, 12).rotation.x = Math.PI / 2;
  // Grooved sheaves
  for (let i = 0; i < sheaves; i++) {
    const sz = -((sheaves - 1) * gap) / 2 + i * gap;
    const sh = cyl(g, M.bronze, r, r, 0.036, 0, 0, sz, 24);
    sh.rotation.x = Math.PI / 2;
    torus(g, M.iron, r * 0.96, 0.012, 0, 0, sz, Math.PI * 2, 6, 24);
  }
  // Forged lifting shackle / hook at bottom
  torus(g, M.iron, r * 0.55, 0.022, 0, -r * 1.55, 0, Math.PI * 1.45, 8, 20).rotation.z = Math.PI * 0.78;
  return g;
}

/** Row of 3D hexagonal bolts or forged rivets along X or Z */
export function rivetRow(parent: THREE.Object3D, m: THREE.Material, count: number, span: number, r = 0.016, x = 0, y = 0, z = 0, axis: 'x' | 'z' = 'x') {
  const g = group(parent, x, y, z);
  for (let i = 0; i < count; i++) {
    const off = count === 1 ? 0 : -span / 2 + (i / (count - 1)) * span;
    sph(g, m, r, axis === 'x' ? off : 0, 0, axis === 'z' ? off : 0, 8);
  }
  return g;
}

/** Spoked wheel with iron rim & wooden treads (axis along local Z) */
export function wheel(parent: THREE.Object3D, rim: THREE.Material, spokeMat: THREE.Material, r: number, width: number, spokes = 10, x = 0, y = 0, z = 0) {
  const g = group(parent, x, y, z);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, width * 0.16, 12, 64), rim);
  ring.castShadow = true;
  ring.receiveShadow = true;
  g.add(ring);
  const ring2 = ring.clone();
  ring.position.z = width / 2;
  ring2.position.z = -width / 2;
  g.add(ring2);
  // Inner structural rim ring
  const inner = new THREE.Mesh(new THREE.TorusGeometry(r * 0.84, width * 0.08, 10, 48), spokeMat);
  inner.position.z = width * 0.44;
  g.add(inner);
  const inner2 = inner.clone();
  inner2.position.z = -width * 0.44;
  g.add(inner2);

  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    const p = V(Math.cos(a) * r, Math.sin(a) * r, 0);
    beam(g, spokeMat, V(0, 0, width / 2), p.clone().setZ(width / 2), width * 0.065);
    beam(g, spokeMat, V(0, 0, -width / 2), p.clone().setZ(-width / 2), width * 0.065);
    const slat = box(g, spokeMat, width * 0.14, width * 0.06, width * 1.02, p.x * 0.96, p.y * 0.96, 0);
    slat.rotation.z = a + Math.PI / 2;
  }
  // Reinforced timber/iron hub
  cyl(g, rim, width * 0.24, width * 0.24, width * 1.35, 0, 0, 0, 16).rotation.x = Math.PI / 2;
  cyl(g, spokeMat, width * 0.11, width * 0.11, width * 1.75, 0, 0, 0, 14).rotation.x = Math.PI / 2;
  return g;
}

export function arrow(parent: THREE.Object3D, from: THREE.Vector3, dir: THREE.Vector3, len: number, color: number) {
  const a = new THREE.ArrowHelper(dir.clone().normalize(), from, len, color, Math.min(0.32, len * 0.3), Math.min(0.18, len * 0.18));
  (a.line.material as THREE.LineBasicMaterial).linewidth = 2;
  a.userData.isForce = true;
  parent.add(a);
  return a;
}

export interface Worker {
  g: THREE.Group;
  torso: THREE.Object3D;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  head: THREE.Object3D;
}

/** Anatomically proportioned articulated builder figure automatically dressed for the active era! */
export function worker(
  parent: THREE.Object3D,
  M: Mats,
  x = 0,
  y = 0,
  z = 0,
  rotY = 0,
  scale = 0.56,
  outfit: MatKey = 'cloth',
  eraOverride?: EraCostumeId,
): Worker {
  return buildEraWorker(parent, M, x, y, z, rotY, scale, outfit, eraOverride);
}

/** Natural walk / march cycle */
export function animateWalk(w: Worker, t: number, amp = 0.45, speed = 5.5) {
  const s = Math.sin(t * speed);
  w.legL.rotation.x = s * amp;
  w.legR.rotation.x = -s * amp;
  w.armL.rotation.x = -s * amp * 0.72;
  w.armR.rotation.x = s * amp * 0.72;
  w.torso.rotation.y = s * 0.08;
}

/** Natural rope-pulling / lever-pushing posture */
export function animatePull(w: Worker, t: number, speed = 3.8) {
  const s = Math.sin(t * speed);
  w.armL.rotation.x = -1.18 + s * 0.22;
  w.armR.rotation.x = -1.18 + s * 0.22;
  w.legL.rotation.x = 0.32 + s * 0.16;
  w.legR.rotation.x = -0.32 - s * 0.16;
  w.torso.rotation.x = 0.22 + s * 0.06;
}

/** Natural overhead tool strike (mallet / hammer / dolerite pounder) */
export function animateStrike(w: Worker, phase01: number) {
  const k = Math.sin(phase01 * Math.PI * 2) * 0.5 + 0.5;
  w.armL.rotation.x = -2.1 * k - 0.35;
  w.armR.rotation.x = -2.1 * k - 0.35;
  w.torso.rotation.x = 0.18 - 0.24 * k;
  w.head.rotation.x = 0.14 - 0.12 * k;
}

/** Dynamic glowing spark / stone chip particle burst with real ballistic gravity trajectories */
export interface SparkSystem {
  pts: THREE.Points;
  update: (t: number, origin: THREE.Vector3, active: boolean) => void;
}

export function sparkBurst(
  parent: THREE.Object3D,
  count: number,
  color: string,
  size = 0.045,
  spread = 1.4,
  gravity = 2.8,
): SparkSystem {
  const seeds = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + (Math.sin(i * 17.3) * 0.6);
    const spd = (0.35 + ((i * 37) % 100) / 100) * spread;
    return {
      vx: Math.cos(a) * spd,
      vy: (0.65 + ((i * 53) % 100) / 100) * spread * 1.15,
      vz: Math.sin(a) * spd,
      phase: ((i * 19) % 100) / 100,
    };
  });
  const pos = new Float32Array(count * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color,
    size,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  parent.add(pts);

  return {
    pts,
    update: (t, origin, active) => {
      pts.visible = active;
      if (!active) return;
      const arr = geo.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        const age = (t * 1.45 + s.phase) % 1;
        arr[i * 3] = origin.x + s.vx * age;
        arr[i * 3 + 1] = Math.max(0.02, origin.y + s.vy * age - 0.5 * gravity * age * age);
        arr[i * 3 + 2] = origin.z + s.vz * age;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

/** Points scattered as a scan cloud / dust */
export function pointCloud(parent: THREE.Object3D, count: number, color: string, size: number, fn: (i: number) => THREE.Vector3) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const v = fn(i);
    pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.9, depthWrite: false }));
  parent.add(pts);
  return pts;
}

/** Extruded 2D profile (ramps, hulls, wedges, moldings) — profile in XY, extruded along Z */
export function extrude(parent: THREE.Object3D, m: THREE.Material, pts: [number, number][], depth: number, x = 0, y = 0, z = 0) {
  const shape = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  geo.translate(0, 0, -depth / 2);
  return prep(parent, new THREE.Mesh(geo, m), x, y, z);
}

/** Helical tube (screws, threads, herringbone spirals) */
export function helix(parent: THREE.Object3D, m: THREE.Material, radius: number, height: number, turns: number, tube: number, x = 0, y = 0, z = 0) {
  const pts: THREE.Vector3[] = [];
  const n = Math.max(24, Math.round(turns * 32));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * turns * Math.PI * 2;
    pts.push(V(Math.cos(a) * radius, t * height - height / 2, Math.sin(a) * radius));
  }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, tube, 10, false);
  return prep(parent, new THREE.Mesh(geo, m), x, y, z);
}

/** Pointed (Gothic) or round arch tube in XY plane */
export function archTube(parent: THREE.Object3D, m: THREE.Material, span: number, rise: number, tube: number, pointed: boolean, x = 0, y = 0, z = 0) {
  const pts: THREE.Vector3[] = [];
  const n = 40;
  const half = span / 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let px: number;
    let py: number;
    if (pointed) {
      const R = span * 0.8;
      if (t <= 0.5) {
        const a0 = Math.PI; const a1 = Math.PI - Math.acos((R - half) / R);
        const a = lerp(a0, a1, t * 2);
        px = (R - half) + Math.cos(a) * R;
        py = Math.sin(a) * R;
      } else {
        const a0 = Math.acos((R - half) / R); const a1 = 0;
        const a = lerp(a0, a1, (t - 0.5) * 2);
        px = -(R - half) + Math.cos(a) * R;
        py = Math.sin(a) * R;
      }
      py *= rise / Math.sqrt(R * R - (R - half) * (R - half));
    } else {
      const a = Math.PI * (1 - t);
      px = Math.cos(a) * half;
      py = Math.sin(a) * rise;
    }
    pts.push(V(px, py, 0));
  }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, tube, 10, false);
  return prep(parent, new THREE.Mesh(geo, m), x, y, z);
}

/** Voussoir positions along a semicircular arch */
export function arcPoints(span: number, rise: number, count: number) {
  const out: { p: THREE.Vector3; a: number }[] = [];
  for (let i = 0; i < count; i++) {
    const a = Math.PI * (1 - (i + 0.5) / count);
    out.push({ p: V(Math.cos(a) * span / 2, Math.sin(a) * rise, 0), a });
  }
  return out;
}

import * as THREE from 'three';

/* ═══════════════════ HARQ · CONSTRUCTION LAB · PROCEDURAL MODELING KIT ═══════════════════
 * Small, dependency-free helpers to assemble legible, museum-grade 3D didactic models
 * (tools, machines, structural systems) with animated workers, ropes and force vectors.
 */

export type MatKey =
  | 'wood' | 'woodDark' | 'woodLight' | 'stone' | 'stoneDark' | 'granite' | 'marble' | 'limestone'
  | 'bronze' | 'copper' | 'iron' | 'steel' | 'rope' | 'brick' | 'brickDark' | 'clay' | 'sand' | 'sandWet'
  | 'water' | 'concrete' | 'glass' | 'clt' | 'gold' | 'lead' | 'plaster' | 'skin' | 'cloth' | 'clothDark'
  | 'glowHot' | 'glowFire' | 'laser' | 'accent' | 'compression' | 'tension' | 'robot' | 'rubber' | 'ground';

export type Mats = Record<MatKey, THREE.MeshStandardMaterial>;

export function createMaterials(accent: string): Mats {
  const std = (color: string | number, roughness = 0.75, metalness = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  return {
    wood: std('#8a5a32', 0.78),
    woodDark: std('#5b3a20', 0.82),
    woodLight: std('#c49a64', 0.7),
    stone: std('#b9ad97', 0.9),
    stoneDark: std('#6f665a', 0.92),
    granite: std('#8c5f55', 0.85),
    marble: std('#ece6da', 0.42),
    limestone: std('#dccfae', 0.85),
    bronze: std('#b07a3a', 0.38, 0.85),
    copper: std('#c26a3e', 0.35, 0.9),
    iron: std('#4a4c52', 0.55, 0.8),
    steel: std('#9aa3ad', 0.32, 0.92),
    rope: std('#c9b28a', 0.95),
    brick: std('#b45a3c', 0.88),
    brickDark: std('#8a3f2a', 0.9),
    clay: std('#9c6b47', 0.95),
    sand: std('#d9bf8c', 0.98),
    sandWet: std('#a88a5c', 0.7),
    water: std('#3f84b5', 0.12, 0.1, { transparent: true, opacity: 0.62 }),
    concrete: std('#a7a49d', 0.9),
    glass: std('#9fd3ea', 0.05, 0.2, { transparent: true, opacity: 0.32 }),
    clt: std('#d8b57c', 0.7),
    gold: std('#e2b55a', 0.3, 0.95),
    lead: std('#7d828c', 0.45, 0.7),
    plaster: std('#efe8dc', 0.8),
    skin: std('#b07a55', 0.7),
    cloth: std('#e7dcc6', 0.95),
    clothDark: std('#4b5560', 0.9),
    glowHot: std('#ff6a1a', 0.4, 0.2, { emissive: '#ff4a00', emissiveIntensity: 2.2 }),
    glowFire: std('#ffb347', 0.5, 0, { emissive: '#ff7a1a', emissiveIntensity: 1.6, transparent: true, opacity: 0.85 }),
    laser: std('#ff3b3b', 0.2, 0, { emissive: '#ff2020', emissiveIntensity: 2.6, transparent: true, opacity: 0.55 }),
    accent: std(accent, 0.35, 0.3, { emissive: accent, emissiveIntensity: 0.55 }),
    compression: std('#ef4444', 0.4, 0.1, { emissive: '#ef4444', emissiveIntensity: 0.6 }),
    tension: std('#22d3ee', 0.4, 0.1, { emissive: '#22d3ee', emissiveIntensity: 0.6 }),
    robot: std('#f59e0b', 0.4, 0.45),
    rubber: std('#26282c', 0.85),
    ground: std('#1a1b1f', 0.95),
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

export function cyl(parent: THREE.Object3D, m: THREE.Material, rt: number, rb: number, h: number, x = 0, y = 0, z = 0, seg = 28, open = false) {
  return prep(parent, new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), m), x, y, z);
}

export function sph(parent: THREE.Object3D, m: THREE.Material, r: number, x = 0, y = 0, z = 0, seg = 20) {
  return prep(parent, new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.7))), m), x, y, z);
}

export function cone(parent: THREE.Object3D, m: THREE.Material, r: number, h: number, x = 0, y = 0, z = 0, seg = 4) {
  return prep(parent, new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m), x, y, z);
}

export function torus(parent: THREE.Object3D, m: THREE.Material, r: number, tube: number, x = 0, y = 0, z = 0, arc = Math.PI * 2, radial = 10, tubular = 48) {
  return prep(parent, new THREE.Mesh(new THREE.TorusGeometry(r, tube, radial, tubular, arc), m), x, y, z);
}

const UP = new THREE.Vector3(0, 1, 0);
const tmpDir = new THREE.Vector3();

/** Cylinder strut spanning from a → b (frames, ropes, truss members, levers). */
export function beam(parent: THREE.Object3D, m: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, r = 0.04, seg = 8) {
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

/** Spoked wheel (axis along local Z) */
export function wheel(parent: THREE.Object3D, rim: THREE.Material, spokeMat: THREE.Material, r: number, width: number, spokes = 8, x = 0, y = 0, z = 0) {
  const g = group(parent, x, y, z);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, width * 0.18, 10, 64), rim);
  ring.castShadow = true;
  g.add(ring);
  const ring2 = ring.clone();
  ring.position.z = width / 2;
  ring2.position.z = -width / 2;
  g.add(ring2);
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    const p = V(Math.cos(a) * r, Math.sin(a) * r, 0);
    beam(g, spokeMat, V(0, 0, width / 2), p.clone().setZ(width / 2), width * 0.07);
    beam(g, spokeMat, V(0, 0, -width / 2), p.clone().setZ(-width / 2), width * 0.07);
    // tread slats
    if (i % 1 === 0) {
      const slat = beam(g, spokeMat, p.clone().setZ(-width / 2), p.clone().setZ(width / 2), width * 0.06);
      slat.castShadow = true;
    }
  }
  cyl(g, spokeMat, width * 0.12, width * 0.12, width * 1.6, 0, 0, 0, 12).rotation.x = Math.PI / 2;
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

/** Stylized articulated builder figure (~1.7 units tall) giving human scale & showing use. */
export function worker(parent: THREE.Object3D, M: Mats, x = 0, y = 0, z = 0, rotY = 0, scale = 0.55, outfit: MatKey = 'cloth'): Worker {
  const g = group(parent, x, y, z);
  g.rotation.y = rotY;
  g.scale.setScalar(scale);
  const legL = group(g, -0.12, 0.92, 0);
  const legR = group(g, 0.12, 0.92, 0);
  cyl(legL, M.skin, 0.07, 0.06, 0.9, 0, -0.45, 0, 10);
  cyl(legR, M.skin, 0.07, 0.06, 0.9, 0, -0.45, 0, 10);
  const torso = prep(g, new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.45, 6, 12), M[outfit]), 0, 1.25, 0);
  box(g, M[outfit], 0.46, 0.28, 0.3, 0, 0.92, 0); // kilt / apron
  const head = sph(g, M.skin, 0.15, 0, 1.78, 0, 16);
  const armL = group(g, -0.27, 1.52, 0);
  const armR = group(g, 0.27, 1.52, 0);
  cyl(armL, M.skin, 0.055, 0.045, 0.66, 0, -0.33, 0, 10);
  cyl(armR, M.skin, 0.055, 0.045, 0.66, 0, -0.33, 0, 10);
  return { g, torso, armL, armR, legL, legR, head };
}

/** Walk / pull cycle */
export function animateWalk(w: Worker, t: number, amp = 0.5, speed = 6) {
  const s = Math.sin(t * speed);
  w.legL.rotation.x = s * amp;
  w.legR.rotation.x = -s * amp;
  w.armL.rotation.x = -s * amp * 0.8;
  w.armR.rotation.x = s * amp * 0.8;
}

/** Arms forward pulling a rope / pushing a bar */
export function animatePull(w: Worker, t: number, speed = 4) {
  const s = Math.sin(t * speed);
  w.armL.rotation.x = -1.25 + s * 0.25;
  w.armR.rotation.x = -1.25 + s * 0.25;
  w.legL.rotation.x = 0.35 + s * 0.2;
  w.legR.rotation.x = -0.35 - s * 0.2;
  w.g.children[2] && (w.torso.rotation.x = 0.25 + s * 0.06);
}

/** Overhead strike (mallet / hammer / pounder) */
export function animateStrike(w: Worker, phase01: number) {
  const k = Math.sin(phase01 * Math.PI * 2) * 0.5 + 0.5;
  w.armL.rotation.x = -2.6 * k - 0.3;
  w.armR.rotation.x = -2.6 * k - 0.3;
  w.torso.rotation.x = 0.15 - 0.25 * k;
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
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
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
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, tube, 8, false);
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
      // two circle arcs centered at opposite springers (equilateral-ish)
      const R = span * 0.8;
      if (t <= 0.5) {
        const a0 = Math.PI; const a1 = Math.PI - Math.acos((R - half) / R);
        const a = lerp(a0, a1, t * 2);
        px = (R - half) + Math.cos(a) * R; // left arc centered at (R - half, 0)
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
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, tube, 8, false);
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

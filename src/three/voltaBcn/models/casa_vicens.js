// Casa Vicens, Antoni Gaudí 1883-85, his first house: rubble stone banded with tiles, chequered piers and a gallery like a Moorish pavilion.
// Outline, storeys and roof measured in the laser scan of the ICGC (LiDAR Territorial, CC BY 4.0). Own frame: x runs along Carrer de les Carolines, z towards the street.
import * as M from '../runtime/monument.js';
const A = 30.9 * Math.PI / 180, RING = [[-7.2, 12.6], [6, 4.7], [-3, -11.2], [-16.2, -3.2], [-14.6, .8], [-9.8, 8.6]];
const world = (x, z) => [x * Math.cos(A) + z * Math.sin(A), -x * Math.sin(A) + z * Math.cos(A)], LAMPS = [[-10, 13, 14], [0, 13, 14], [-19, 4, 14], [-20, -6, 14], [8, -2, 12]].map(([x, z, r]) => [world(x, z)[0], .3, world(x, z)[1], r + 6]), RUBBLE = { course: .24, length: .36, joint: .022, relief: 1.7, vary: .5 };
export const meta = {
  id: 'casa_vicens', name: 'Casa Vicens',
  about: 'Gaudí found yellow marigolds and a palm on the empty plot: the flowers became the tiles, the palm leaves the iron fence.',
  kind: 'landmark',
  at: [41.4035, 2.1507],
  covers: [RING, [[-11.5, -10.1], [-9.1, -10.1], [-9.1, -7.7], [-11.5, -7.7]]],
  solid: [RING, [world(-17, -.2), world(-14, -.2), world(-14, -6.6), world(-17, -6.6)], [world(-21, 7.5), world(-12.6, 7.5), world(-12.6, 7.1), world(-21, 7.1)]],
};

const BRICK = 0x8f3f30, RED = 0x9a4635, STONE = 0x94785a, PALE = 0xcbb896, GLASS = 0x2a2f2e, FRAME = 0x6b4a30, IRON = 0x1f2022, YELLOW = 0xc4b47e, GOLD = 0xc9973f, ROOF = 0x9a6248;
/** the walls: x0, x1 of the front, zf front, zb back; the west part stands further out */
const X0 = -12.5, X1 = 2.8, ZF = 7.05, ZB = -11, XW = -14.5, ZW = 1.2, FLOOR = 7.75, TOP = 12.6;

export async function build(k, detail) {
  await M.figures(); const mason = M.mason(meta.id, detail);
  const { THREE, hash } = k, far = detail === 1, mid = detail === 2, S = {}, col = new THREE.Color(), PI = Math.PI, TAU = PI * 2, extra = [];
  // ---------- a small mesher with a frame that moves: x to the right along a wall, y up, z out of the wall
  let F = [0, 0, 0, 1, 0];
  const on = (x, y, z, a, f) => { const o = F, [X, Y, Z, c, s] = o; F = [X + x * c + z * s, Y + y, Z - x * s + z * c, c * Math.cos(a) - s * Math.sin(a), s * Math.cos(a) + c * Math.sin(a)]; f(); F = o; };
  const tri = (slot, a, b, c, hex, m = 1) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    if (l < 1e-9) return;
    const o = S[slot] ||= { p: [], n: [], c: [] }, [X, Y, Z, C, s] = F; col.set(hex);
    for (const q of [a, b, c]) { o.p.push(X + q[0] * C + q[2] * s, Y + q[1], Z - q[0] * s + q[2] * C); o.n.push((n[0] * C + n[2] * s) / l, n[1] / l, (n[2] * C - n[0] * s) / l); o.c.push(col.r * m, col.g * m, col.b * m); }
  };
  const quad = (slot, a, b, c, d, hex, m) => { tri(slot, a, b, c, hex, m); tri(slot, a, c, d, hex, m); };
  /** box standing on y */
  const bx = (slot, w, h, d, hex, x, y, z) => {
    if (far && Math.max(w, d) * h < 1.5 || mid && Math.max(w, d) * h < .5) return;
    const a = x - w / 2, b = x + w / 2, e = y + h, f = z - d / 2, g = z + d / 2;
    quad(slot, [a, y, g], [b, y, g], [b, e, g], [a, e, g], hex); quad(slot, [b, y, f], [a, y, f], [a, e, f], [b, e, f], hex); quad(slot, [b, y, g], [b, y, f], [b, e, f], [b, e, g], hex);
    quad(slot, [a, y, f], [a, y, g], [a, e, g], [a, e, f], hex); quad(slot, [a, e, g], [b, e, g], [b, e, f], [a, e, f], hex); quad(slot, [a, y, f], [b, y, f], [b, y, g], [a, y, g], hex);
  };
  /** turned body: [[r, y], ...] from below, n sides; twist and folds bend the radius */
  const turn = (slot, prof, n, hex, x = 0, y = 0, z = 0, bend = null) => {
    if (far) { if (Math.max(...prof.map(p => p[0])) < .33) return; n = Math.min(n, 4); if (prof.length > 4) prof = [prof[0], prof[prof.length >> 1], prof.at(-1)]; }
    if (mid) { if (Math.max(...prof.map(p => p[0])) < .2) return; n = n > 12 ? 10 : n > 6 ? 6 : 4; if (prof.length > 6) prof = prof.filter((p, i) => i % 2 === 0 || i === prof.length - 1); }
    const P = ([r, h], i, j) => { const a = (i + .5) / n * TAU, q = r * (bend ? bend(a, h, j) : 1); return [x + q * Math.sin(a), y + h, z + q * Math.cos(a)]; };
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) quad(slot, P(prof[j], i, j), P(prof[j], i + 1, j), P(prof[j + 1], i + 1, j + 1), P(prof[j + 1], i, j + 1), hex);
  };
  const flat = (r, n) => r / Math.cos(PI / n); // radius of the corners for a half width across the flats
  const add = (slot, g) => { const [X, Y, Z, c, s] = F; k.put(g, { at: [X, Y, Z], rot: [0, Math.atan2(s, c), 0] }); (S[slot + '+'] ||= []).push(g); };
  // ---------- outlines on the ground, turned so that walls face outwards
  const area = r => r.reduce((t, [x, z], i) => { const [X, Z] = r[(i + 1) % r.length]; return t + x * Z - X * z; }, 0), turned = r => area(r) > 0 ? r.slice().reverse() : r;
  const grow = (r, d) => r.map(([x, z], i) => { const [a, b] = r[(i + r.length - 1) % r.length], [c, e] = r[(i + 1) % r.length], l = Math.hypot(x - a, z - b), m = Math.hypot(c - x, e - z), n = [-(z - b) / l, (x - a) / l], o = [-(e - z) / m, (c - x) / m], q = d / (1 + n[0] * o[0] + n[1] * o[1]); return [x + (n[0] + o[0]) * q, z + (n[1] + o[1]) * q]; });
  const band = (slot, r, y, R, Y, hex) => r.forEach((p, i) => { const j = (i + 1) % r.length, q = r[j], P = R[i], Q = R[j]; quad(slot, [p[0], y, p[1]], [q[0], y, q[1]], [Q[0], Y, Q[1]], [P[0], Y, P[1]], hex); });
  const course = (r, y, h, d, hex = STONE) => { const o = grow(r, d); band('stone', r, y, o, y + h * .35, hex); band('stone', o, y + h * .35, o, y + h * .8, hex); band('stone', o, y + h * .8, r, y + h, hex); };
  /** stands on the wall between two ground points, x = 0 in its middle, z out of the wall; inside: a point behind it */
  const front = (p, q, inside, f) => { const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; let nx = -(q[1] - p[1]), nz = q[0] - p[0]; const l = Math.hypot(nx, nz); if (nx * (mx - inside[0]) + nz * (mz - inside[1]) < 0) { nx = -nx; nz = -nz; } on(mx, 0, mz, Math.atan2(nx, nz), () => f(l)); };

  // ---------- parts of a front
  const arch = (w, h, rise = 'round', n = far ? 3 : mid ? 4 : 8) => k.archPts(w, h, rise, n), line = (w, h, rise) => { const p = arch(w, h, rise); return [...p.slice(1), p[0]]; };
  /** a moulding along a line on the wall: wid metres outwards, standing from z0 to z1 */
  const strip = (slot, pts, wid, z0, z1, hex, x = 0, y = 0) => {
    if (far || mid && wid < .24) return;
    const n = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v) || 1; return [v / l, -u / l]; });
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], a = [x + p[0], y + p[1]], b = [x + q[0], y + q[1]], A = [a[0] + n[i][0] * wid, a[1] + n[i][1] * wid], B = [b[0] + n[i + 1][0] * wid, b[1] + n[i + 1][1] * wid];
      quad(slot, [...a, z1], [...A, z1], [...B, z1], [...b, z1], hex); if (far) continue; quad(slot, [...A, z1], [...A, z0], [...B, z0], [...B, z1], hex); if (!mid) quad(slot, [...a, z0], [...a, z1], [...b, z1], [...b, z0], hex);
    }
  };
  const pane = (pts, x, y, z, hex = GLASS) => { if (mid) z = Math.max(z, .03); if (far) { const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), a = x + Math.min(...X), b = x + Math.max(...X), c = y + Math.min(...Y), e = y + Math.max(...Y) - (b - a) * .1; return quad('window', [a, c, .03], [b, c, .03], [b, e, .03], [a, e, .03], hex); } const c = pts.reduce((t, p) => [t[0] + p[0] / pts.length, t[1] + p[1] / pts.length], [0, 0]); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; tri('window', [x + c[0], y + c[1], z], [x + p[0], y + p[1], z], [x + q[0], y + q[1], z], hex); }); };
  /** glazing bars: only the three sides one sees */
  const bars = (w, h, x, y, z, nx, ny, hex = FRAME) => {
    if (far || mid) return; const x0 = x - w / 2, x1 = x + w / 2, b = z + .04, c = z - .04;
    for (let i = 0; i <= nx; i++) { const X = x0 + w * i / nx, e = i % nx ? .03 : .05; quad('metal', [X - e, y, b], [X + e, y, b], [X + e, y + h, b], [X - e, y + h, b], hex); quad('metal', [X + e, y, b], [X + e, y, c], [X + e, y + h, c], [X + e, y + h, b], hex); quad('metal', [X - e, y, c], [X - e, y, b], [X - e, y + h, b], [X - e, y + h, c], hex); }
    for (let j = 0; j <= ny; j++) { const Y = y + (h - .06) * j / ny, e = Y + .06; quad('metal', [x0, Y, b], [x1, Y, b], [x1, e, b], [x0, e, b], hex); quad('metal', [x0, e, b], [x1, e, b], [x1, e, c], [x0, e, c], hex); }
  };
  /** a statue h metres tall, facing z; wings for angels. Many of them, so the coarser bodies */
  const figure = (h, x, y, z, hex = PALE, wings = false) => {
    if (far || mid && !wings) return bx('stone', h * .28, h, h * .25, hex, x, y, z);
    const n = Math.round((F[0] + x * 3 + F[1] + y + F[2] * 2) * 10), g = wings ? M.figure('angel', ['stand', 'offer', 'hold'][Math.abs(n) % 3], { h, level: mid || F[1] + y > 28 ? 1 : 2 }) : M.figure(['woman', 'veiled', 'apostle', 'bishop'][Math.abs(n) % 4], ['stand', 'hold', 'pray', 'offer'][Math.abs(n >> 2) % 4], { h, level: mid || F[1] + y > 20 ? 1 : 2 });
    for (const q of [g].flat(9)) { const N = q.attributes.normal.array, U = q.attributes.uv.array; for (let i = 0; i < N.length; i += 3) if (!(Math.hypot(N[i], N[i + 1], N[i + 2]) > .1)) { N[i] = N[i + 2] = 0; N[i + 1] = 1; } for (let i = 0; i < U.length; i++) if (!(Math.abs(U[i]) < 1e6)) U[i] = 0; } // the coarsest bodies have a few empty corners
    M.tint(g, hex); M.put(g, { at: [x, y, z] }); const [X, Y, Z, c, s] = F; M.put(g, { at: [X, Y, Z], rot: [0, Math.atan2(s, c), 0] }); (S['=stone'] ||= []).push(g);
  };
  // ---------- glazed tiles, 20 cm: 0 green, 1 white, 2 and 3 marigolds. One small face each, all from one drawn sheet
  const T = { p: [], n: [], u: [], c: [] }, set = (a, b, c, d, cell) => { const [X, Y, Z, C, s] = F, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, q = .92 + hash(a[0] * 50 | 0, a[1] * 50 | 0) * .16; for (const [P, x, y] of [[a, 0, 0], [b, 1, 0], [c, 1, 1], [a, 0, 0], [c, 1, 1], [d, 0, 1]]) { T.p.push(X + P[0] * C + P[2] * s, Y + P[1], Z - P[0] * s + P[2] * C); T.n.push((n[0] * C + n[2] * s) / l, n[1] / l, (n[2] * C - n[0] * s) / l); T.u.push((cell + .02 + x * .96) / 4, .02 + y * .96); T.c.push(q, q, q); } };
  const CHECK = (i, j) => (i + j) % 2, FLOWER = (i, j) => 2 + (i + j) % 2, MIX = (i, j) => (i + j) % 2 ? 2 + (i >> 1) % 2 : 0, LIGHT = (i, j) => (i + j) % 2 ? 2 : 1;
  const tiles = (w, h, x, y, z, f, d = .2) => { if (far) d *= 4; else if (mid) d *= 2; const nx = Math.max(1, Math.round(w / d)), ny = Math.max(1, Math.round(h / d)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = x - w / 2 + w * i / nx, b = a + w / nx, c = y + h * j / ny, e = c + h / ny; set([a, c, z], [b, c, z], [b, e, z], [a, e, z], f(i, j)); } };
  const drum = (r, y0, y1, f, a0 = 0, a1 = TAU, r1 = r) => { const q = far ? .8 : mid ? .4 : .2, n = Math.max(6, Math.round(r * (a1 - a0) / q)), m = Math.max(1, Math.round((y1 - y0) / q)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, s = r + (r1 - r) * j / m, t = r + (r1 - r) * (j + 1) / m, Y = y0 + (y1 - y0) * j / m, Z = y0 + (y1 - y0) * (j + 1) / m; set([s * Math.sin(a), Y, s * Math.cos(a)], [s * Math.sin(b), Y, s * Math.cos(b)], [t * Math.sin(b), Z, t * Math.cos(b)], [t * Math.sin(a), Z, t * Math.cos(a)], f(i, j)); } };
  const wall = (pts, holes, hex, slot, t = .45) => add(slot, k.plate(pts, far ? .05 : t, hex, far ? [] : holes).translate(0, 0, far ? 0 : -t / 2)), rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
  /** brick teeth: courses of little points, as Gaudí laid them under every edge */
  const teeth = (w, h, x, y, z, d = .12) => { bx('brick', w, h, d, RED, x, y, z + d / 2); if (far || mid) return; const n = Math.max(1, Math.round(w / .11)), m = Math.max(1, Math.round(h / .11)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = x - w / 2 + w * i / n, b = a + w / n, c = y + h * j / m, e = c + h / m, p = [(a + b) / 2, (c + e) / 2, z + d + .055], q = [[a, c, z + d], [b, c, z + d], [b, e, z + d], [a, e, z + d]]; for (let v = 0; v < 4; v++) tri('brick', q[v], q[(v + 1) % 4], p, RED); } };
  /** stepped head of an opening: half outline from the springing to the point */
  const stepped = (w, h, n = 4) => { const p = [[-w / 2, 0], [w / 2, 0], [w / 2, h - w * .9]]; for (let i = 1; i <= n; i++) { const x = w / 2 * (1 - i / (n + .6)), y = h - w * .9 + w * .9 * i / (n + .3); p.push([p.at(-1)[0], y], [x, y]); } return [...p, ...p.slice(2).reverse().map(([x, y]) => [-x, y])]; };
  const post = (w, h, hex, x, y, z) => { const a = w / 2; for (const [p, q] of [[[-a, a], [a, a]], [[a, a], [a, -a]], [[-a, -a], [-a, a]]]) quad('metal', [x + p[0], y, z + p[1]], [x + q[0], y, z + q[1]], [x + q[0], y + h, z + q[1]], [x + p[0], y + h, z + p[1]], hex); };
  const curl = (x, y, z, s, e = 1) => { if (!far && !mid) strip('metal', Array.from({ length: 12 }, (_, i) => { const a = i / 11 * PI * 2.6, q = s * (1 - i / 14); return [x + e * (s - q * Math.cos(a)), y + q * Math.sin(a)]; }), .022, z - .015, z + .015, IRON); };
  /** bellied window grille with curls and a crown of iron leaves */
  const grille = (x, y, w, h) => { if (far) return; if (mid) return bx('metal', w, .5, .1, IRON, x, y, .35); for (let i = 0; i <= 8; i++) { const X = x - w / 2 + w * i / 8; post(.03, h, IRON, X, y, .28); strip('metal', [[X - .05, y + h], [X, y + h + .22 + (i % 2) * .12], [X + .05, y + h]], .025, .27, .3, IRON); } for (const v of [0, .9, h]) for (const [a, b, c, d] of [[x, w, .28, .035]]) bx('metal', b, .05, d, IRON, a, y + v, c); for (const e of [-1, 1]) { for (const v of [0, .9, h]) bx('metal', .035, .05, .28, IRON, x + e * w / 2, y + v, .14); for (const v of [.25, 1.15, 1.6]) for (const q of [.08, w / 4 + .04]) curl(x + e * q, y + v, .3, .13, e); } };
  /** round balcony on a chequered underside, iron rail with curls */
  const balcony = (x, y, r) => on(x, y, 0, 0, () => { const n = far ? 5 : 14, P = (q, i, h) => [q * Math.cos(PI * (1 - i / n)), h, .62 * q * Math.sin(PI * (1 - i / n))]; for (let i = 0; i < n; i++) { quad('stone', P(r, i, -.12), P(r, i + 1, -.12), P(r, i + 1, .02), P(r, i, .02), PALE); tri('stone', [0, .02, 0], P(r, i, .02), P(r, i + 1, .02), PALE); set(P(r * .5, i, -.3), P(r * .5, i + 1, -.3), P(r, i + 1, -.12), P(r, i, -.12), i % 2); set([0, -.34, 0], [0, -.34, 0], P(r * .5, i + 1, -.3), P(r * .5, i, -.3), (i + 1) % 2); if (far) continue; const a = P(r + .04, i, 0), b = P(r + .04, i + 1, 0); for (const v of [.1, .5, 1]) quad('metal', [a[0], v, a[2]], [b[0], v, b[2]], [b[0], v + .045, b[2]], [a[0], v + .045, a[2]], IRON); quad('stone', [a[0], 1.03, a[2]], [b[0], 1.03, b[2]], [b[0] * .97, 1.12, b[2] * .94], [a[0] * .97, 1.12, a[2] * .94], YELLOW); if (!mid) for (let j = 0; j < 3; j++) post(.022, 1, IRON, a[0] + (b[0] - a[0]) * j / 3, .02, a[2] + (b[2] - a[2]) * j / 3); } for (const e of [-.3, .3]) teeth(.2, .7, x * 0 + e, -1, 0, .3); });
  /** yellow shutter of small woven squares */
  const shutter = (x, y, w, h, z) => { bx('stone', w, h, .05, YELLOW, x, y, z); if (far || mid) return; const n = Math.round(h / w * 2); for (let i = 0; i < 2; i++) for (let j = 0; j < n; j++) for (let l = 0; l < 3; l++) { const X = x + (i - .5) * w / 2, Y = y + (j + .5) * h / n, t = (l - 1) * w / 7; if ((i + j) % 2) bx('stone', w / 2.4, .035, .03, 0xd2c48e, X, Y + t - .02, z + .04); else bx('stone', .035, w / 2.4, .03, 0xd2c48e, X + t, Y - w / 4.8, z + .04); } };

  /** the two lower storeys: rubble in panels between bands of marigold tiles, chequered piers, red teeth on their edges */
  const lower = (w, piers, wins, y1 = FLOOR) => {
    const h = [], free = (x, y, q) => wins.every(o => Math.abs(x - o.x) > (o.w + q) / 2 + .1 || y > o.y + o.h || y < o.y - .3);
    for (const o of wins) { const p = o.flat ? rect(0, 0, o.w, o.h) : stepped(o.w, o.h); h.push(p.map(([a, b]) => [a + o.x, b + o.y])); pane(p, o.x, o.y, -.36); bars(o.w * .9, o.h * .62, o.x, o.y, -.3, 2, 2); tiles(o.w + .8, .4, o.x, o.y - .42, .05, FLOWER); for (const e of [-1, 1]) tiles(.4, o.h + .2, o.x + e * (o.w / 2 + .2), o.y, .05, FLOWER); tiles(o.w + .8, .4, o.x, o.y + o.h + .02, .05, FLOWER); if (!far) for (const e of [-1, 1]) teeth(.1, o.flat ? o.h : o.h - o.w * .9, o.x + e * (o.w / 2 + .03), o.y, .02, .08); if (!o.flat && !far) strip('brick', stepped(o.w, o.h).slice(2, -2), .13, -.1, .17, RED, o.x, o.y); if (o.grille) grille(o.x, o.y + .1, o.w + .1, o.h - .5); if (o.balcony) balcony(o.x, o.y - .02, o.balcony); if (o.shut) for (const e of [-1, 1]) shutter(o.x + e * (o.w / 2 + .3), o.y + .05, .55, o.h - .1, .1); }
    wall(rect(0, 0, w, y1), h, STONE, 'ashlar'); bx('ashlar', w + .1, 1.9, .3, 0x86694a, 0, -1.2, 0);
    for (let j = 0; j * .72 + .75 < y1 - .3; j++) { const y = .75 + j * .72; let a = -w / 2, m = far ? .8 : .2; const n = Math.round(w / m); let from = null; for (let i = 0; i <= n; i++) { const x = -w / 2 + (i + .5) * w / n, ok = i < n && free(x, y, m); if (ok && from === null) from = x - w / n / 2; if (!ok && from !== null) { const to = x - w / n / 2; if (to > from + .1) tiles(to - from, .2, (from + to) / 2, y, .045, FLOWER); from = null; } } void a; }
    for (const [x, q] of piers) { tiles(q, y1 - .7, x, .7, .09, CHECK); bx('brick', q + .08, y1 - .7, .08, RED, x, .7, .045); if (!far && !mid) for (const e of [-1, 1]) for (let j = 0; j < (y1 - 1) / .72; j++) teeth(.13, .34, x + e * (q / 2 + .1), 1.05 + j * .72, 0, .06); }
    tiles(w, .42, 0, y1 - .1, .1, MIX); bx('stone', w, .07, .3, PALE, 0, y1 + .32, .02);
  };
  /** the gallery under the roof: n openings between tiled posts, stepped heads, pierced chequer, hanging pilasters, eaves along top(x) */
  const gallery = (x0, x1, n, top, y0 = FLOOR + .35) => {
    const w = x1 - x0, g = w / n, mx = (x0 + x1) / 2, low = Math.min(top(x0), top(x1), top(mx)); bx('brick', w, low - y0 - .4, .1, 0x6e3026, mx, y0, -1.05); for (let i = 0; i < n; i++) if (i % 2 === 0) { const X = x0 + (i + .5) * g; glassy(X, y0 + .1, g * .8, 1.6); }
    bx('brick', w, .1, 1.1, RED, mx, y0 - .08, -.5); const s = y0 + 1.75;
    for (let i = 0; i <= n; i++) { const X = x0 + i * g; bx('brick', .24, 1.8, .55, RED, X, y0, -.22); tiles(.22, 1.8, X, y0, .065, LIGHT, .22); teeth(.24, .3, X, y0 - .32, .06, .12); if (!far) for (let j = 1; j <= 4; j++) for (const e of [-1, 1]) if ((i || e > 0) && (i < n || e < 0)) teeth(g * .11, .13, X + e * (.12 + g * .11 * (j - .5)), s + j * .13 - .1, -.18, .22); }
    bx('brick', w, .16, .5, RED, mx, s + .5, -.2); for (let i = 0; i < Math.round(w / .24); i++) { const X = x0 + (i + .5) * w / Math.round(w / .24); if (i % 2) tiles(.24, .24, X, s + .66, .07, () => 1, .24); else tiles(.24, .24, X, s + .9, .07, () => (i >> 1) % 2 ? 0 : 1, .24); if (far && i > 6) break; } bx('brick', w, .5, .3, 0x7d372b, mx, s + .66, -.1);
    if (far) tiles(w, .48, mx, s + .66, .08, CHECK); const m = Math.max(2, Math.round(w / .42)); for (let i = 0; i < m; i++) { const X = x0 + (i + .5) * w / m, t = top(X) - .75; if (t - s - 1.25 > .1) { tiles(.22, t - s - 1.25, X, s + 1.25, .1, FLOWER, .22); teeth(.22, .16, X, s + 1.1, -.05, .16); } } add('brick', k.plate([[x0, s + 1.14], [x1, s + 1.14], [x1, top(x1) - .2], ...(top(mx) > top(x0) + .05 && top(mx) > top(x1) + .05 ? [[mx, top(mx) - .2]] : []), [x0, top(x0) - .2]], .4, RED).translate(0, 0, -.14)); eave(x0, x1, top);
  };
  const glassy = (x, y, w, h) => { quad('window', [x - w / 2, y, -.98], [x + w / 2, y, -.98], [x + w / 2, y + h, -.98], [x - w / 2, y + h, -.98], GLASS); if (!far && !mid) shutter(x - w / 4, y, w / 2.2, h, -.94); };
  /** the overhanging edge: teeth, a band of green and white, a red coping; follows the slope */
  const eave = (x0, x1, top, z = .55) => { const q = [x0, (x0 + x1) / 2, x1]; for (let i = 0; i < 2; i++) { const a = q[i], b = q[i + 1], ya = top(a), yb = top(b); for (const [y, h, d, hex] of [[-.7, .18, z - .2, RED], [-.52, .14, z - .1, 0x7d372b], [-.13, .13, z + .08, RED]]) { const A0 = [a, ya + y, d], B0 = [b, yb + y, d]; quad('brick', A0, B0, [b, yb + y + h, d], [a, ya + y + h, d], hex); quad('brick', [a, ya + y, -.2], [b, yb + y, -.2], B0, A0, hex); quad('brick', [a, ya + y + h, d], [b, yb + y + h, d], [b, yb + y + h, -.3], [a, ya + y + h, -.3], hex); } const n = Math.max(1, Math.round((b - a) / (far ? 1 : mid ? .5 : .25))); for (let j = 0; j < n; j++) { const u = a + (b - a) * j / n, v = a + (b - a) * (j + 1) / n; set([u, top(u) - .39, z], [v, top(v) - .39, z], [v, top(v) - .13, z], [u, top(u) - .13, z], j % 2); if (!far && !mid) for (const o of [.25, .75]) { const x = u + (v - u) * o; bx('brick', .08, .1, .1, RED, x, top(x) - .8, z - .22); } } } };
  /** a pier of three tiled ribs that runs up past the eaves and ends in stepped red teeth */
  const pier = (x, y0, y1, n = 3) => { for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * .34, h = y1 - (i % 2) * .0; bx('brick', .3, h - y0, .75, RED, X, y0, .3); tiles(.2, h - y0 - .3, X, y0 + .1, .69, i % 2 ? FLOWER : LIGHT, .2); teeth(.3, .34, X, h - .3, .55, .22); for (let j = 1; j < 4; j++) teeth(.3, .15, X, y0 - j * .15, 0, .68 - j * .17); } bx('stone', n * .34 + .1, .08, .9, 0x3f6b55, x, y1 + .04, .32); };

  on(0, 0, 0, A, () => {
    const inside = [-5, -2], w = X1 - X0, level = () => TOP;
    // the front on Carrer de les Carolines
    on((X0 + X1) / 2, 0, ZF, 0, () => {
      const L = X0 - (X0 + X1) / 2, R = -L, c = -7.9 - (X0 + X1) / 2; lower(w, [[L + .4, .8], [c, .8], [c + 3.7, .8], [R - .4, .8]], [{ x: L + 2.4, y: 1.35, w: 1, h: 2.5, grille: 1 }, { x: L + 2.4, y: 4.6, w: 1.05, h: 2.1, flat: 1, shut: 1 }, { x: c + 1.8, y: 1.35, w: .85, h: 2.4, grille: 1 }, { x: c + 1.8, y: 4.35, w: 1.05, h: 2.3, flat: 1, shut: 1, balcony: 1.25 }, { x: c + 6, y: 1.25, w: .95, h: 2.5, grille: 1 }, { x: c + 7.35, y: 1.25, w: .95, h: 2.5, grille: 1 }, { x: c + 6.7, y: 4.35, w: 1.1, h: 2.5, balcony: 1.55 }]);
      gallery(L + 1.5, c - .55, 3, level); gallery(c + .55, c + 3.1, 3, level); gallery(c + 4.3, R - 1.5, 4, level); pier(c, 8.8, 13.1); pier(L + 1.2, 9.2, 13, 2); pier(R - 1.25, 9.2, 12.9, 2); for (const e of [0, .5]) bx('brick', .45, 13.1 - 5 - e, .75 - e * .4, BRICK, c + 3.5 + e * .8, 5 + e, .3); teeth(.9, .5, c + 3.7, 4.5, 0, .4); teeth(.95, .3, c + 3.7, 13.05, .0, .72); bx('brick', 1.2, .3, .5, RED, c, 8.5, .2);
    });
    // west side: the gable over the garden, the porch with its yellow blinds and the terrace on top
    front([XW, ZB], [XW, ZW], inside, v => { const m = -.0, top = x => 12.4 - Math.abs(x - 1.9) * .47 > 10.45 ? 12.4 - Math.abs(x - 1.9) * .47 : 10.45 + Math.max(0, -2.4 - x) * .45; lower(v, [[-v / 2 + .4, .8], [1.9, .8], [v / 2 - .4, .8]], [{ x: -3.9, y: 4.3, w: 1, h: 2.4, balcony: 1 }, { x: -.3, y: 4.4, w: 1.1, h: 2.5, flat: 1, shut: 1 }, { x: 4, y: 4.4, w: 1.1, h: 2.5, flat: 1, shut: 1 }]); gallery(-v / 2 + 1.7, -2.4, 2, top); gallery(-2.2, 1.35, 5, top); gallery(2.45, v / 2 - .5, 5, top); pier(1.9, 9.1, 13); void m; });
    front([X0, ZW], [X0, ZF], inside, v => { lower(v, [[-v / 2 + .4, .8], [v / 2 - .4, .8]], [{ x: 0, y: 1.3, w: 1.1, h: 2.6, flat: 1, shut: 1 }, { x: 0, y: 4.5, w: 1.1, h: 2.3, flat: 1, shut: 1 }]); gallery(-v / 2, v / 2 - 1.4, 4, x => 11.4 + x * .42); });
    front([XW, ZW], [X0, ZW], [-14, -3], v => { lower(v, [], []); wall(rect(0, FLOOR, v, 2.9), [], RED, 'brick'); });
    // back and east: plainer, the same bands
    front([XW, ZB], [X1, ZB], inside, v => { lower(v, [[-v / 2 + .4, .8], [0, .8], [v / 2 - .4, .8]], [-6, -3, 3, 6].flatMap(x => [{ x, y: 1.4, w: 1, h: 2.3, flat: 1 }, { x, y: 4.5, w: 1, h: 2.2, flat: 1, shut: 1 }])); gallery(-v / 2 + .5, -.5, 8, () => 12); gallery(.5, v / 2 - .5, 8, () => 12); pier(0, 9, 12.6); });
    front([X1, ZB], [X1, ZF], inside, v => { lower(v, [[-v / 2 + .4, .8], [-3, .8], [3, .8], [v / 2 - .4, .8]], [-6, 0, 6].flatMap(x => [{ x, y: 1.4, w: 1, h: 2.3, flat: 1 }, { x, y: 4.5, w: 1, h: 2.2, flat: 1, shut: 1 }])); gallery(-v / 2 + 1.5, -2.5, 6, () => 12); gallery(-2, 2, 6, () => 12); gallery(2.5, v / 2 - .5, 6, () => 12); pier(-2.25, 9, 12.6); pier(2.25, 9, 12.6); });
    // porch
    on(XW - 1.2, 0, -3.4, 0, () => { bx('ashlar', 2.4, 1.2, 6, STONE, 0, -.6, 0); for (const z of [-2.9, 0, 2.9]) bx('metal', .12, 2.8, .12, IRON, -1.1, .6, z); on(-1.15, 0, 0, -PI / 2, () => { for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) shutter(-2.5 + i, .65, .94, 2.1, 0); else pane(rect(0, 0, .94, 2.1), -2.5 + i, .65, 0); tiles(6, .2, 0, 2.8, .06, FLOWER); teeth(6.3, .22, 0, 3.02, 0, .12); tiles(6.5, .42, 0, 3.24, .2, LIGHT); }); for (const e of [-1, 1]) on(0, 0, e * 3, e > 0 ? 0 : PI, () => { for (const x of [-.6, .5]) shutter(x, .65, 1, 2.1, 0); tiles(2.4, .2, 0, 2.8, .06, FLOWER); teeth(2.5, .22, 0, 3.02, 0, .12); tiles(2.6, .42, 0, 3.24, .2, LIGHT); }); bx('brick', 2.6, .5, 6.4, 0x7d372b, 0, 3.2, 0); bx('stone', 2.7, .1, 6.6, PALE, 0, 3.7, 0); for (const z of [-3.1, -1, 1, 3.1]) bx('metal', .06, .95, .06, IRON, -1.25, 3.8, z); for (const y of [4.1, 4.4, 4.72]) bx('metal', .05, .05, 6.3, IRON, -1.25, y, 0); for (const z of [-3, 3]) { turn('stone', [[.3, 3.8], [.45, 4.3], [.42, 4.6]], 8, 0x7a6248, -.95, 0, z); if (!far) for (let i = 0; i < 9; i++) on(-.95, 4.6, z, i * .7, () => { for (const s of [-1, 1]) tri('stone', ...(s > 0 ? [[0, 0, 0], [.09, .25, .3], [0, .5, .62]] : [[0, 0, 0], [0, .5, .62], [-.09, .25, .3]]), 0x64805a); }); } });

    // the roof: two shallow valleys, as the scan shows them
    { const z = [[ZF, 12.5], [1, 10.5], [-3, 12.3], [-7, 10.5], [ZB, 11.9]]; for (let i = 0; i < 4; i++) { const [a, p] = z[i], [b, q] = z[i + 1], x = i ? XW : X0; quad('roof', [x, p, a], [X1, p, a], [X1, q, b], [x, q, b], ROOF); } bx('plain', 6.2, 3.4, 3.4, 0xb08468, -1.4, 10.6, -7); bx('brick', 6.5, .14, 3.7, RED, -1.4, 14, -7); bx('brick', 2.8, 1.1, 2.6, RED, -1.3, 14, -7.2); }

    // turrets and chimneys
    const crown = (r, y, n = 10) => { turn('brick', [[r, y - .5], [r + .12, y - .38], [r + .12, y - .2]], 20, RED); if (!far) for (let i = 0; i < n; i++) on(0, 0, 0, i / n * TAU, () => { bx('brick', .2, .62, .3, RED, 0, y - .3, r + .1); teeth(.2, .3, 0, y - .1, r + .2, .1); }); };
    on(2.15, 0, 6.35, 0, () => { // the round corner tower with the cupola
      drum(1.05, 4.3, 14, CHECK); for (let j = 0; j < 5; j++) turn('brick', [[1.05 - j * .2, 4.3 - j * .3], [1.1 - j * .2, 4.35 - j * .3]], 16, RED); for (let j = 0; j < 4; j++) turn('brick', [[.3 + j * .25, 3.1 + j * .3], [.35 + j * .25, 3.4 + j * .3]], 16, RED); for (let i = 0; i < 7; i++) on(0, 0, 0, -.9 + i * .52, () => { bx('brick', .22, 2.9, .14, RED, 0, 8.2, 1.08); tiles(.18, 2.7, 0, 8.3, 1.16, LIGHT, .18); if (i % 2) { quad('window', [-.24, 8.5, 1.07], [.24, 8.5, 1.07], [.24, 10.2, 1.07], [-.24, 10.2, 1.07], 0x241f1c); } });
      crown(1.05, 14.3, 12); turn('brick', [[1.2, 14.35], [1.2, 14.5], [1, 14.52]], 20, RED); const D = [[1.1, 14.5], [1.02, 14.95], [.78, 15.45], [.42, 15.85], [.12, 16.05]]; for (let i = 0; i < 4; i++) drum(D[i][0], D[i][1], D[i + 1][1], CHECK, 0, TAU, D[i + 1][0]); turn('gold', [[.14, 16], [.22, 16.2], [.1, 16.4], [.05, 16.75], [0, 16.8]], 8, GOLD);
    });
    on(-12, 0, 6.6, 0, () => { drum(.95, 8.2, 13.1, CHECK, -PI, .9); turn('brick', [[.2, 6.9], [.5, 7.4], [1, 8.1], [1, 8.2]], 14, RED); crown(.9, 13.2, 9); turn('stone', [[1.15, 13.2], [1.1, 13.4], [0, 13.45]], 16, 0x3f6b55); });
    on(-7.9, 0, 6.3, 0, () => { drum(.42, 12.8, 13.9, CHECK); turn('brick', [[.45, 13.7], [.85, 14]], 12, RED); drum(.85, 14, 14.5, CHECK); crown(.85, 14.4, 8); const n = 6; turn('brick', [[flat(.85, n), 14.5], [flat(.12, n), 15.3], [0, 15.35]], n, RED); drum(.5, 14.95, 15.25, CHECK, 0, TAU, .2); });
    on(-14.35, 0, -2.95, 0, () => { drum(.45, 12.6, 13.6, CHECK); turn('brick', [[.45, 13.4], [.8, 13.7]], 12, RED); for (let i = 0; i < 8; i++) on(0, 0, 0, i * PI / 4, () => bx('brick', .16, .6, .2, RED, 0, 13.7, .7)); drum(.82, 14.2, 14.6, CHECK); turn('brick', [[.7, 14.2], [.9, 14.2], [.9, 14.25]], 16, RED); });
    on(-12.4, 0, -10.2, 0, () => { drum(1.1, 7.8, 15, CHECK); turn('brick', [[.3, 6.4], [.7, 7.1], [1.15, 7.7], [1.15, 7.85]], 16, RED); crown(1.1, 15.1, 12); for (const a of [-.6, -2, 2.4]) on(0, 0, 0, a, () => { pane(stepped(.7, 1.9), 0, 12.4, 1.12, 0x1c1715); if (!far) strip('brick', stepped(.7, 1.9).slice(2, -2), .12, 1.05, 1.24, RED, 0, 12.4); }); turn('stone', [[1.1, 14.9], [0, 14.95]], 12, ROOF); });

    // the fence of palm leaves, cast from the leaf Gaudí found on the plot
    on(-16.8, 0, 7.3, 0, () => {
      const W = 8.4, c = .5, nx = 16, ny = 4; bx('ashlar', W, .5, .3, STONE, 0, -.45, 0); for (let i = 0; i <= nx; i++) { const x = -W / 2 + W * i / nx; bx('metal', .05, 2.25, .05, IRON, x, .05, 0); if (far || mid) continue; for (const e of [-1, 0, 1]) strip('metal', [[x + e * .02 - .02, 2.3], [x + e * .13, 2.5], [x + e * .16, 2.66 + (e ? 0 : .12)]], .03, -.02, .02, IRON); }
      for (let j = 0; j <= ny; j++) bx('metal', W, .045, .05, IRON, 0, .25 + j * c, 0); if (far) return bx('metal', W, 1.9, .03, 0x33353a, 0, .3, 0);
      const q = mid ? 5 : 17; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = -W / 2 + W * (i + .5) / nx, y = .25 + (j + .5) * c, t = hash(i, j) * .5 - .25 + (i % 2 ? PI : 0); for (let b = 0; b < q; b++) { const a = t + (b / (q - 1) - .5) * 5, r = .245, s = mid ? .3 : .085, m = [x - .06 * Math.cos(t), y - .06 * Math.sin(t), .05], p = [x + r * Math.cos(a - s), y + r * Math.sin(a - s), -.01], o = [x + r * Math.cos(a + s), y + r * Math.sin(a + s), .015]; tri('metal', m, p, o, 0x2c2d30, .9 + (b % 2) * .25); tri('metal', m, o, p, 0x2c2d30, .8); } }
      for (const x of [-W / 2, -W / 2 + 3.2]) { for (const e of [-.2, .2]) for (const o of [-.2, .2]) bx('metal', .05, 2.6, .05, IRON, x + e, .05, o); for (let j = 0; j < 6; j++) for (const o of [-.2, .2]) { bx('metal', .4, .04, .04, IRON, x, .1 + j * .5, o); bx('metal', .04, .04, .4, IRON, x + o, .1 + j * .5, 0); } turn('metal', [[.1, 2.6], [.3, 2.75], [.1, 2.9]], 8, IRON, x); turn('glow', [[.13, 2.95], [.24, 3.4]], 4, 0xf0e2b4, x); turn('metal', [[.32, 3.4], [.06, 3.62], [.02, 3.85]], 4, IRON, x); }
    });
  });

  // ---------- the sheet of tiles
  { const g = new THREE.BufferGeometry(); for (const [name, a, m] of [['position', T.p, 3], ['normal', T.n, 3], ['uv', T.u, 2], ['color', T.c, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(a, m)); extra.push(k.decal(g, 1024, 256, paint, { rough: .2, shiny: true, glow: .3, key: 'vicens-tiles' })); }
  function paint(q) {
    const disc = (x, y, r, f) => { q.fillStyle = f; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); };
    for (let c = 0; c < 4; c++) { q.save(); q.translate(c * 256, 0); q.beginPath(); q.rect(0, 0, 256, 256); q.clip(); q.fillStyle = c === 0 ? '#3f7560' : c === 1 ? '#d9d3c1' : '#2f7564'; q.fillRect(0, 0, 256, 256); if (c < 2) for (let i = 0; i < 60; i++) disc(hash(i, c) * 256, hash(i, c + 5) * 256, 20 + hash(i, 9) * 40, c ? 'rgba(255,250,235,.10)' : 'rgba(90,150,120,.10)');
      else { for (let i = 0; i < 26; i++) { q.save(); q.translate(hash(i, c) * 256, hash(i, c + 3) * 256); q.rotate(hash(i, 7) * 6); if (i % 2) { q.strokeStyle = '#d8d6c4'; q.lineWidth = 6; q.beginPath(); q.arc(0, 0, 24, 0, 3.4); q.stroke(); } else { q.fillStyle = '#1f5f50'; q.beginPath(); q.ellipse(0, 0, 32, 12, 0, 0, TAU); q.fill(); } q.restore(); } for (const [x, y, r] of c === 2 ? [[74, 80, 44], [186, 170, 50], [200, 48, 28], [54, 204, 30]] : [[178, 78, 48], [70, 176, 46], [60, 54, 28], [206, 210, 30]]) { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; disc(x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72, r * .26, i % 2 ? '#d08a34' : '#dc9c46'); } disc(x, y, r * .7, '#d59540'); disc(x, y, r * .38, '#a8622a'); } }
      q.strokeStyle = 'rgba(70,60,48,.55)'; q.lineWidth = 7; q.strokeRect(0, 0, 256, 256); q.restore(); }
  }
  // ---------- hand over to the masons' kit: stones that weather, with floodlight at night
  const flood = { color: 0xffd39a, power: .38, lamps: LAMPS }, look = { color: 0xffffff, flood }, KIND = { brick: ['brick', { ...look, color2: 0xdccfc4 }, 1], stone: ['montjuic', { ...look, color2: 0xe4d8c6 }, 0], ashlar: ['montjuic', { ...look, ...RUBBLE, color2: 0xe4d8c6 }, 1], roof: ['tile', { ...look, color2: 0xd8c4b8 }, 1], plain: ['ceramic', { ...look, color2: 0xe6e2da }, 0], gold: ['ceramic', { ...look, color2: 0xe6e2da }, 0], metal: ['iron', { ...look, color2: 0xd8b8a0 }, 0] }, lit = {};
  for (const slot in S) {
    if (slot[0] === '=') { mason.add(M.stone(KIND.stone[0], KIND.stone[1]), S[slot]); continue; }
    const name = slot.replace('+', ''); let list = S[slot]; if (!slot.endsWith('+')) { const g = new THREE.BufferGeometry(); for (const [a, key] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) g.setAttribute(a, new THREE.Float32BufferAttribute(S[slot][key], 3)); list = [g]; }
    if (!KIND[name]) { (lit[name] ||= []).push(...list); continue; }
    const [kind, o, blocks] = KIND[name]; for (const g of list) { const q = M.own(g, { blocks }); mason.add(M.stone(kind, o), mason.near && blocks && slot !== 'roof' ? M.fine(q, 6) : q); }
  }
  return { ...await mason.also(extra).done(), parts: lit };
}

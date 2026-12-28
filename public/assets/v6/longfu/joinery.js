// Architectural subset of Flowith's celestial-caisson web/layout.js, (c) 2026 Flowith, MIT.
// Adapted for HARQ. See LICENSE and CREDITS.txt.
import * as T from 'three';
const TAU = Math.PI * 2,
  { sin, cos, abs, min, max, floor, hypot, SQRT2 } = Math;
export const RINGS = ['T0', 'D1', 'P1', 'C1', 'P2', 'M', 'C2', 'P3', 'C3', 'W', 'S'];
export const RI = { ...Object.fromEntries(RINGS.map((k, i) => [k, i])), P4: 10, SKY: 10 };
export const SKY_Z = 2.36,
  SKY_H = 0.55;

const rng = (s) => () => {
  s = (s + 1831565813) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const smo = (a, b, x) => {
  x = min(1, max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const lobe = (r, d, a, b) => (t) => r - d * (1 - smo(a, b, 2 * abs((((((8 * t) / TAU + 0.5) % 1) + 1) % 1) - 0.5))); // the eight-lobed edge
const E1 = lobe(1.365, 0.07, 0.22, 0.58),
  E2 = lobe(1.022, 0.062, 0.08, 0.52);

// ---- vertex collector
class Buf {
  constructor(rel) {
    this.p = [];
    this.n = [];
    this.u = [];
    this.d = [];
    this.i = [];
    this.r = rel ? [] : null;
  }
  get c() {
    return this.p.length / 3;
  }
  v(p, n, u, ring, seed, pig, ao = 1, r) {
    this.p.push(p[0], p[1], p[2]);
    this.n.push(n[0], n[1], n[2]);
    this.u.push(u[0], u[1]);
    this.d.push(ring, seed, pig, ao);
    this.r && this.r.push(r[0], r[1]);
  }
  geo(normals) {
    const g = new T.BufferGeometry(),
      f = (k, a, n) => g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), n));
    f('position', this.p, 3);
    f('normal', this.n, 3);
    f('uv', this.u, 2);
    f('aD', this.d, 4);
    this.r && f('aRel', this.r, 2);
    g.setIndex(this.c > 65535 ? new T.BufferAttribute(new Uint32Array(this.i), 1) : new T.BufferAttribute(new Uint16Array(this.i), 1));
    normals && g.computeVertexNormals();
    return g;
  }
}

// ---- turned joinery: mouldings, the coves below the railings, arched beams
function sweep(b, ring, { segs, phase = 0, arc, nT, nS, prof, pig, ao, flip, gap = 0.0012, len = 0.1 }, rnd) {
  const g = Math.round(nT / segs);
  for (let j = 0; j < segs; j++) {
    const a = arc?.[0] ?? (j / segs) * TAU + phase,
      z = arc?.[1] ?? ((j + 1) / segs) * TAU + phase,
      R = prof(0.5, (a + z) / 2)[0],
      e = gap / R,
      seed = rnd(),
      o = b.c;
    for (let i = 0; i <= g; i++) {
      const t = a + e + ((z - a - 2 * e) * i) / g,
        c = cos(t),
        s = sin(t);
      for (let k = 0; k <= nS; k++) {
        const v = k / nS,
          [r, y] = prof(v, t),
          [r1, y1] = prof(min(1, v + 0.001), t),
          [r0, y0] = prof(max(0, v - 0.001), t);
        let nr = y0 - y1,
          nz = r1 - r0;
        const l = hypot(nr, nz) || 1;
        nr /= l;
        nz /= l;
        if (flip) {
          nr = -nr;
          nz = -nz;
        }
        b.v([r * c, r * s, y], [nr * c, nr * s, nz], [t * R * 10, v * len * 10], ring, seed, pig(v), ao ? ao(v) : 1);
      }
    }
    for (let i = 0; i < g; i++)
      for (let k = 0; k < nS; k++) {
        const x = o + i * (nS + 1) + k,
          y = x + nS + 1;
        flip ? b.i.push(x, y, x + 1, x + 1, y, y + 1) : b.i.push(x, x + 1, y, x + 1, y + 1, y);
      }
  }
}
// a flat board: four corners and a thickness
function slab(b, ring, quad, thick, pig, seed, uv) {
  const g = quad.map((q) => new T.Vector3(...q)),
    n = g[1].clone().sub(g[0]).cross(g[3].clone().sub(g[0])).normalize(),
    W = g[0].distanceTo(g[1]),
    H = g[0].distanceTo(g[3]),
    f = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
  const face = (P, N, U) => {
      const o = b.c;
      P.forEach((p, i) => b.v(p.toArray(), N.toArray(), U[i], ring, seed, pig));
      b.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    },
    k = g.map((p) => p.clone().addScaledVector(n, -thick));
  face(
    g,
    n,
    f.map(([x, y]) => (uv ? uv(x, y) : [x * W * 10, y * H * 10])),
  );
  face(
    [k[0], k[3], k[2], k[1]],
    n.clone().negate(),
    f.map(([x, y]) => [x * W * 10, y * H * 10]),
  );
  for (let i = 0; i < 4; i++) {
    const a = g[i],
      c = g[(i + 1) % 4],
      A = k[i],
      C = k[(i + 1) % 4],
      N = A.clone().sub(a).cross(c.clone().sub(a)).normalize(),
      l = a.distanceTo(c) * 10;
    face([a, A, C, c], N, [
      [0, 0],
      [0, thick * 10],
      [l, thick * 10],
      [l, 0],
    ]);
  }
}
const MOLD = [
  [1.16, 1.56],
  [1.16, 1.548],
  [1.166, 1.54],
  [1.176, 1.535],
  [1.178, 1.527],
  [1.185, 1.524],
  [1.187, 1.518],
  [1.194, 1.516],
  [1.196, 1.51],
  [1.203, 1.508],
  [1.207, 1.504],
  [1.214, 1.5],
  [1.226, 1.493],
  [1.242, 1.488],
  [1.262, 1.485],
  [1.28, 1.484],
  [1.282, 1.474],
  [1.29, 1.473],
  [1.292, 1.462],
  [1.303, 1.452],
  [1.306, 1.442],
  [1.318, 1.434],
  [1.336, 1.43],
  [1.34, 1.42],
];
const along = ((P) => {
  const d = [0];
  for (let i = 1; i < P.length; i++) d.push(d[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = d.at(-1);
  return (v) => {
    const x = min(L - 1e-6, max(0, v) * L);
    let i = 1;
    while (d[i] < x) i++;
    const f = (x - d[i - 1]) / (d[i] - d[i - 1]);
    return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f];
  };
})(MOLD);
const wallR = (z) => 0.785 - (z - 1.92) * 0.452,
  OCT = 1 / cos(TAU / 16);

export function wood(rnd, q = 1) {
  const b = new Buf(),
    n = (x) => Math.round(x * q);
  // mouldings: gold, malachite, gold, azurite, white
  const band = (v) => (v < 0.05 ? 3 : v < 0.15 ? 2 : v < 0.34 ? 3 : v < 0.64 ? 2 : v < 0.72 ? 3 : v < 0.82 ? 1 : 5);
  sweep(
    b,
    RI.M,
    { segs: 8, phase: TAU / 16, gap: 0, nT: n(640), nS: 96, len: 0.3, prof: (v) => along(1 - v), pig: (v) => band(1 - v) },
    rnd,
  );
  // the coves under the three rings of pavilions
  for (const [k, e, z, back] of [
    ['P1', () => 1.5, 0.34, 1.65],
    ['P2', (t) => E1(t) - 0.021, 1.045, 1.41],
    ['P3', (t) => E2(t) - 0.01, 1.665, 1.045],
  ])
    sweep(
      b,
      RI[k],
      {
        segs: 32,
        nT: 512,
        nS: 3,
        len: 0.15,
        prof: (v, t) => [(e(t) + 0.008) * (1 - v) + back * v, z - 0.004],
        pig: () => 8,
        ao: (v) => 0.75 - 0.45 * v,
        flip: true,
      },
      rnd,
    );
  // the vermilion screen behind the brackets, the wooden soffit outside the mouldings, the posts between the back boards of the second tier
  sweep(
    b,
    RI.D1,
    { segs: 84, nT: 336, nS: 1, len: 0.066, gap: 0.0008, prof: (v) => [1.652 - 0.066 * v, 0.2105], pig: () => 0, ao: () => 0.9 },
    rnd,
  );
  sweep(
    b,
    RI.D1,
    {
      segs: 84,
      nT: 336,
      nS: 1,
      len: 0.014,
      gap: 0.0008,
      prof: (v) => [1.586, 0.2105 + 0.0155 * v],
      pig: () => 0,
      ao: (v) => 0.9 - 0.3 * v,
    },
    rnd,
  );
  sweep(
    b,
    RI.M,
    { segs: 24, nT: 288, nS: 2, len: 0.168, prof: (v) => [1.5 - 0.168 * v, 1.4215], pig: () => 7, ao: (v) => 0.2 + 0.5 * v },
    rnd,
  );
  for (let j = 0; j < 24; j++) {
    const a = ((j + 0.5) / 24) * TAU,
      X = cos(a),
      Y = sin(a),
      at = (z, s) => [1.524 * X - s * Y, 1.524 * Y + s * X, z];
    slab(
      b,
      RI.P2,
      [at(1.018, 0.0245), at(1.018, -0.0245), at(1.42, -0.0245), at(1.42, 0.0245)],
      0.026,
      j % 3 === 1 ? 6 : 9,
      rnd(),
      (x, y) => [y * 4, x * 0.5 + j],
    );
  }
  // the eight posts between the panels of the gods, the arched beam above them and the cover strips
  for (let F = 0; F < 8; F++) {
    const a = ((F + 0.5) * TAU) / 8,
      X = cos(a),
      Y = sin(a),
      w = 0.025 + ((F * 5) % 4) * 0.001,
      at = (z, s) => {
        const r = wallR(z) * OCT - 0.03;
        return [r * X - s * Y, r * Y + s * X, z - 0.0145];
      };
    slab(b, RI.W, [at(1.921, w), at(1.921, -w), at(2.222, -w), at(2.222, w)], 0.043, 9, rnd(), (x, y) => [y * 3.4, x * 0.52 + F * 3.1]);
  }
  const E = (x) => Math.sign(x) * abs(x) ** 0.851;
  sweep(
    b,
    RI.W,
    {
      segs: 8,
      phase: TAU / 16,
      nT: 256,
      nS: 28,
      len: 0.235,
      prof: (v) => {
        const a = v * 4.05 - 0.4;
        return [0.6225 + 0.058 * E(cos(a)), 2.212 - 0.056 * E(sin(a))];
      },
      pig: () => 3,
    },
    rnd,
  );
  sweep(
    b,
    RI.W,
    {
      segs: 8,
      phase: TAU / 16,
      nT: 256,
      nS: 2,
      len: 0.05,
      prof: (v, t) => {
        const u = (((((t * 8) / TAU + 0.5) % 1) + 1) % 1) - 0.5,
          k = wallR(2.186) / cos((u * TAU) / 8) + 0.004;
        return [k + (0.64 - k) * v, 2.186];
      },
      pig: () => 3,
    },
    rnd,
  );
  // the cinnabar edge outside the gilt frame, and the border of the star chart
  const I = 0.351,
    L = 0.13;
  for (let F = 0; F < 4; F++) {
    const B = (F * TAU) / 4,
      rot = ([x, y]) => [x * cos(B) - y * sin(B), x * sin(B) + y * cos(B), 1.943],
      X = 0.0578,
      w = 0.0062,
      Q = (I + L) * SQRT2,
      A = [
        [0.8, X],
        [Q - X, X],
        [X, Q - X],
        [X, 0.8],
      ],
      C = [
        [0.8, X + w],
        [Q - X + w * 0.4142, X + w],
        [X + w, Q - X + w * 0.4142],
        [X + w, 0.8],
      ],
      sd = rnd();
    for (let i = 0; i < 3; i++) slab(b, RI.S, [A[i], A[i + 1], C[i + 1], C[i]].map(rot), 0.05, 0, sd);
    sweep(
      b,
      RI.S,
      {
        segs: 1,
        arc: [B + 0.078, B + TAU / 4 - 0.078],
        nT: 90,
        nS: 2,
        len: 0.02,
        prof: (v) => (v < 0.5 ? [0.8015, 1.916] : [0.7955, 1.912]),
        pig: () => 3,
      },
      rnd,
    );
    for (const [r0, r1, z, pg] of [
      [0.52, 0.549, 2.332, 3],
      [0.549, 0.592, 2.321, 0],
    ]) {
      const p = (r, a) => [r * SQRT2 * cos(a), r * SQRT2 * sin(a), z];
      slab(b, RI.S, [p(r0, B), p(r0, B + TAU / 4), p(r1, B + TAU / 4), p(r1, B)], 0.05, pg, sd);
    }
  }
  return b.geo();
}

// ---- outer walls of the bands: vermilion hoops with a gold edge above and below; only seen from the side when taken apart
export function hoops(rnd) {
  const b = new Buf();
  for (const [k, r0, r1, z0, z1] of [
    ['T0', 1.875, 1.872, -0.006, 0.215],
    ['C1', 1.556, 1.552, 0.815, 1.118],
    ['C2', 1.192, 1.186, 1.512, 1.728],
    ['C3', 1.036, 1.03, 1.838, 1.93],
  ])
    sweep(
      b,
      RI[k],
      {
        segs: 24,
        nT: 288,
        nS: 24,
        len: z1 - z0,
        gap: 0.001,
        prof: (v) => [r0 + (r1 - r0) * v + (v < 0.1 || v > 0.9 ? 0.01 : 0), z0 + (z1 - z0) * v],
        pig: (v) => (v < 0.1 || v > 0.9 ? 3 : v < 0.15 || v > 0.85 ? 4 : 0),
        flip: true,
      },
      rnd,
    );
  return b.geo();
}

export {rng};

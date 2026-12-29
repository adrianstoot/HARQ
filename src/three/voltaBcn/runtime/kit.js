// Lean monument runtime extracted from jcllobet/volta/src/kit.js (MIT License).
// Stripped of vehicles, crowds, street lamps, and city terrain patching; self-contained for architectural studio display.
import * as THREE from 'three';
import * as S from './shapes.js';
import { U, hash, clamp, lerp } from './data.js';
import { noiseTexture, surfaceTexture, streetTexture } from './textures.js';
import { layerOf, sizeOf } from './surfaces.js';

export { THREE, U, hash, clamp, lerp };
export * from './shapes.js';

const { paint, box, cyl, lathe, merge } = S;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function prism(ring, y0, y1, hex, holes = []) {
  const s = new THREE.Shape(ring.map((p) => new THREE.Vector2(p[0], -p[1])));
  for (const h of holes) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], -p[1]))));
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y0, 0);
  return paint(g, hex);
}

export function plate(pts, d, hex, holes = [], bevel = 0) {
  const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(...p))));
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 10,
  });
  g.translate(0, 0, -d / 2 + bevel);
  return paint(g, hex);
}

export function archPts(w, h, rise = 'round', n = 10) {
  const r = w / 2;
  const p = [[-r, 0], [r, 0]];
  if (rise === 'flat') return [...p, [r, h], [-r, h]];
  if (rise === 'round') {
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI;
      p.push([Math.cos(a) * r, h - r + Math.sin(a) * r]);
    }
  } else if (rise === 'segment') {
    const s = h - w * 0.18;
    const R = (r * r + (w * 0.18) ** 2) / (2 * w * 0.18);
    const c = s + w * 0.18 - R;
    const a0 = Math.asin(r / R);
    for (let i = 0; i <= n; i++) {
      const a = a0 - (i / n) * 2 * a0;
      p.push([Math.sin(a) * R, c + Math.cos(a) * R]);
    }
  } else {
    const R = w;
    const top = R * Math.sin(Math.PI / 3);
    const s = h - top;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * (Math.PI / 3);
      p.push([-r + Math.cos(a) * R, s + Math.sin(a) * R]);
    }
    for (let i = n - 1; i >= 0; i--) {
      const a = (i / n) * (Math.PI / 3);
      p.push([r - Math.cos(a) * R, s + Math.sin(a) * R]);
    }
  }
  return p;
}

export const wallWith = (w, h, d, hex, openings = []) =>
  plate(
    [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]],
    d,
    hex,
    openings.map((o) => archPts(o.w, o.h, o.rise ?? 'round').map(([x, y]) => [x + o.x, y + Math.max(o.y, 0.001)])),
  );

const NM = new THREE.Matrix3();
function place(q, m) {
  const P = q.attributes.position;
  const N = q.attributes.normal;
  const e = m.elements;
  if (!(P?.array instanceof Float32Array) || P.isInterleavedBufferAttribute || (N && !(N.array instanceof Float32Array)) || q.attributes.tangent) {
    return q.applyMatrix4(m);
  }
  const p = P.array;
  const [a, b, c, , d, f, g, , h, i, j, , x, y, z] = e;
  for (let k = 0, n = P.count * 3; k < n; k += 3) {
    const u = p[k], v = p[k + 1], w = p[k + 2];
    p[k] = a * u + d * v + h * w + x;
    p[k + 1] = b * u + f * v + i * w + y;
    p[k + 2] = c * u + g * v + j * w + z;
  }
  P.needsUpdate = true;
  if (N) {
    const E = NM.getNormalMatrix(m).elements;
    const r = N.array;
    for (let k = 0, n = N.count * 3; k < n; k += 3) {
      const u = r[k], v = r[k + 1], w = r[k + 2];
      const X = E[0] * u + E[3] * v + E[6] * w;
      const Y = E[1] * u + E[4] * v + E[7] * w;
      const Z = E[2] * u + E[5] * v + E[8] * w;
      const l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1);
      r[k] = X * l;
      r[k + 1] = Y * l;
      r[k + 2] = Z * l;
    }
    N.needsUpdate = true;
  }
  q.boundingBox = q.boundingSphere = null;
  return q;
}

function flip(g) {
  for (const a of Object.values(g.attributes)) {
    const n = a.itemSize;
    const A = a.array;
    for (let i = 0; i < a.count; i += 3) {
      for (let k = 0; k < n; k++) {
        const p = (i + 1) * n + k;
        const q = (i + 2) * n + k;
        const t = A[p];
        A[p] = A[q];
        A[q] = t;
      }
    }
  }
}

export function put(g, { at = [0, 0, 0], rot = [0, 0, 0], scale = 1 } = {}) {
  const m = new THREE.Matrix4().compose(
    V(...at),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
    Array.isArray(scale) ? V(...scale) : V(scale, scale, scale),
  );
  const neg = m.determinant() < 0;
  const f = (q) => {
    place(q, m);
    if (neg) flip(q);
    return q;
  };
  return Array.isArray(g) ? g.map(f) : f(g);
}

export const both = (g, gap = 0.003) => {
  const b = g.clone();
  const N = b.attributes.normal.array;
  const P = b.attributes.position.array;
  flip(b);
  for (let i = 0; i < N.length; i++) {
    N[i] *= -1;
    P[i] += N[i] * gap;
  }
  return [g, b];
};

export const copy = (g) => (Array.isArray(g) ? g.map((q) => q.clone()) : g.clone());
export const around = (n, r, f, a0 = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = a0 + (i / n) * Math.PI * 2;
    const g = [f(i, a)].flat();
    return g.map((q) => put(q, { at: [Math.sin(a) * r, 0, Math.cos(a) * r], rot: [0, a, 0] }));
  }).flat();
export const row = (n, step, f, centre = true) =>
  Array.from({ length: n }, (_, i) => {
    const k = centre ? i - (n - 1) / 2 : i;
    return [f(i, k)].flat().map((q) => put(q, { at: step.map((s) => s * k) }));
  }).flat();
export const mirror = (g) => {
  const a = [g].flat();
  return [...a, ...put(copy(a), { scale: [-1, 1, 1] })];
};
export const spire = (r, y0, y1, hex, n = 4, r2 = 0) => {
  const g = new THREE.CylinderGeometry(r2 * (n === 4 ? Math.SQRT2 : 1), r * (n === 4 ? Math.SQRT2 : 1), y1 - y0, n, 1).toNonIndexed();
  g.rotateY(Math.PI / n);
  g.translate(0, (y0 + y1) / 2, 0);
  g.computeVertexNormals();
  return paint(g, hex);
};

export function roof(w, d, h, hex, kind = 'gable', y = 0) {
  const a = w / 2, b = d / 2, r = kind === 'hip' ? Math.max(0, a - b) : a, T = [];
  const q = (...p) => T.push(...p[0], ...p[1], ...p[2], ...(p[3] ? [...p[0], ...p[2], ...p[3]] : []));
  q([-a, y, b], [a, y, b], [r, y + h, 0], [-r, y + h, 0]);
  q([a, y, -b], [-a, y, -b], [-r, y + h, 0], [r, y + h, 0]);
  q([a, y, b], [a, y, -b], [r, y + h, 0]);
  q([-a, y, -b], [-a, y, b], [-r, y + h, 0]);
  q([-a, y, -b], [a, y, -b], [a, y, b], [-a, y, b]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(T, 3));
  g.computeVertexNormals();
  return paint(g, hex);
}

export function column(h, r, hex, order = 'doric', seg = 16) {
  const b = r * 1.35, c = r * 1.4, ch = order === 'corinthian' ? r * 2.2 : r * 0.9;
  const p = [
    box(b * 2, r * 0.4, b * 2, hex, 0, r * 0.2),
    lathe(
      [
        [b * 0.98, r * 0.4], [b, r * 0.55], [r * 1.08, r * 0.85], [r, r],
        [r * 0.99, h * 0.35], [r * 0.85, h - ch], [r * 0.98, h - ch + r * 0.1], [r * 0.88, h - ch + r * 0.2],
        ...(order === 'corinthian' ? [[r * 0.95, h - ch * 0.5], [r * 1.25, h - r * 0.4]] : [[r * 1.2, h - r * 0.4]]),
      ],
      hex,
      seg,
    ),
    box(c * 2, r * 0.4, c * 2, hex, 0, h - r * 0.2),
  ];
  if (order === 'ionic') {
    for (const s of [-1, 1]) for (const z of [-1, 1]) p.push(cyl(r * 0.42, r * 0.42, r * 0.3, hex, 12, s * r * 1.05, h - r * 0.75, z * r * 0.85, Math.PI / 2));
  }
  return merge(p);
}

export const balustrade = (len, h, hex, gap = 0.3) => {
  const n = Math.max(1, Math.floor(len / gap));
  const p = [box(len, h * 0.16, h * 0.3, hex, 0, h * 0.08), box(len, h * 0.14, h * 0.34, hex, 0, h * 0.93)];
  for (let i = 0; i < n; i++) p.push(lathe([[h * 0.07, 0], [h * 0.1, h * 0.2], [h * 0.045, h * 0.5], [h * 0.07, h * 0.7]], hex, 6, ((i - (n - 1) / 2) * len) / n, h * 0.16));
  return merge(p);
};

export const pediment = (w, h, d, hex, inner = hex) =>
  merge([
    plate([[-w / 2, 0], [w / 2, 0], [0, h]], d * 0.7, inner),
    put(plate([[-w / 2 - h * 0.15, 0], [w / 2 + h * 0.15, 0], [0, h * 1.18]], d, hex, [[[-w / 2 + h * 0.5, h * 0.16], [w / 2 - h * 0.5, h * 0.16], [0, h * 0.86]]]), {}),
  ]);

export function skin(rows, hex, { closeU = false, smooth = true } = {}) {
  const n = rows.length, m = rows[0].length, p = rows.flat(2), ix = [];
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < (closeU ? m : m - 1); j++) {
      const a = i * m + j, b = i * m + ((j + 1) % m), c = a + m, d = b + m;
      ix.push(a, b, c, b, d, c);
    }
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  if (!smooth) g = g.toNonIndexed();
  g.computeVertexNormals();
  return paint(g, hex);
}

export function body(list, hex, seg = 12) {
  const n = list.length, P = list.map((q) => V(...q.at)), rows = [], up = V(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const t = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize();
    let sx = up.clone().cross(t);
    if (sx.lengthSq() < 1e-4) sx = V(1, 0, 0);
    sx.normalize();
    const sy = t.clone().cross(sx).normalize();
    const [rx, ry] = Array.isArray(list[i].r) ? list[i].r : [list[i].r, list[i].r];
    const r = [];
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      const q = P[i].clone().addScaledVector(sx, Math.cos(a) * rx).addScaledVector(sy, Math.sin(a) * ry);
      r.push([q.x, q.y, q.z]);
    }
    rows.push(r);
  }
  const cap = (i) => Array.from({ length: seg }, () => P[i].toArray());
  return skin([cap(0), ...rows, cap(n - 1)], hex, { closeU: true });
}

export function shade(g, f) {
  const p = g.attributes.position, c = g.attributes.color, k = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    k.fromBufferAttribute(c, i);
    f(p.getX(i), p.getY(i), p.getZ(i), k);
    k.toArray(c.array, i * 3);
  }
  return g;
}

export const card = (w, h, ...p) => paint(new THREE.PlaneGeometry(w, h), 0xffffff, ...p);
export const bounds = (g) => {
  g.computeBoundingBox();
  return g.boundingBox;
};

// ---------- Shared PBR surface recipes
const NOISE = { value: null };
const GRAIN = { value: null };
const FRONTS = { value: null };
export const grains = { tNz: NOISE, tGr: GRAIN };

export function ensureRuntimeTextures() {
  NOISE.value ??= noiseTexture();
  GRAIN.value ??= surfaceTexture();
  FRONTS.value ??= streetTexture();
}
export const setNoise = (t) => {
  NOISE.value = t ?? noiseTexture();
  GRAIN.value ??= surfaceTexture();
  FRONTS.value ??= streetTexture();
};

const ST = { value: new THREE.Vector4(1, 0, 0, 18) };
const SW = { value: new THREE.Vector4(0, 0, 14, 5) };

const REFLECT = `uniform sampler2D tFr; uniform vec4 uSt, uSw;
vec3 seaSee(vec3 sky, vec3 R, float ro, vec3 amb) { float e = R.y, a = atan(R.z, R.x), n = texture2D(tFr, vec2(a * 1.6, .35), 5. + ro * 4.).r; vec3 day = amb * .318, town = day * mix(vec3(.2, .22, .19), vec3(.5, .47, .42), n), sea = mix(day * vec3(.055, .105, .11), day * .7, pow(clamp(1. + e, 0., 1.), 6.)); return mix(sea, mix(town, sky, smoothstep(.02 - ro * .3, .1 + ro * .3, e - n * .05)), smoothstep(-.012 - ro * .5, .012 + ro * .5, e)); }
vec3 streetSee(vec3 sky, vec3 wp, vec3 R, float ro, vec3 amb) { if (kSea > .5) return seaSee(sky, R, ro, amb); vec2 n = vec2(-uSt.y, uSt.x), p = wp.xz - uSw.xy; float side = dot(R.xz, n), al = dot(R.xz, uSt.xy), lat = dot(p, n), s = max(abs(side), .002), D = max(uSw.z - lat * sign(side), .6) / s, y = wp.y + R.y * D, soft = .3 + ro * (7. + .9 * abs(y));
  float sc = 18. / uSt.w; vec2 q = vec2((uSt.z + dot(p, uSt.xy) + al * D) / 64. + step(0., side) * .37, y * sc / 20.); float dull = clamp(ro * 4. - .6, 0., 1.); vec4 f = texture2D(tFr, clamp(q, vec2(-1e3, .004), vec2(1e3, mix(.999, .5, dull))), 1.6 + ro * (3. + ro * 13.)); vec3 calm = texture2D(tFr, clamp(q, vec2(-1e3, .1), vec2(1e3, .6)), mix(6., 9., smoothstep(12., 40., D))).rgb; calm = mix(vec3(dot(calm, vec3(.333))), calm, .45); f.rgb = mix(calm, f.rgb, .5 * smoothstep(30., 11., D) * mix(1., .08, smoothstep(2.5, 8., y)));
  float wall = max(smoothstep(.0, .42, f.a), dull) * smoothstep(uSt.w * 1.12 + soft, uSt.w * 1.12 - soft * .5, y) * smoothstep(260., 90., D);
  #if NUM_DIR_LIGHTS > 0
    vec3 L = (vec4(directionalLights[0].direction, 0.) * viewMatrix).xyz; float f0 = max(0., -dot(L.xz, n) * sign(side)), sh = uSt.w - 2. * uSw.z * L.y / max(f0, .02); vec3 sun = directionalLights[0].color * f0 * smoothstep(sh - 1.5, sh + 1.5, y);
  #else
    vec3 sun = vec3(0.);
  #endif
  vec3 c = f.rgb * (amb * .85 + sun) * .318 + smoothstep(.55, .95, f.a) * uNight * vec3(1.5, 1.02, .55) * .42, o = mix(sky, c, wall);
  float g = smoothstep(ro * .3 + .015, -ro * .3 - .015, R.y), dn = wp.y / max(-R.y, .02), at = abs(lat + side * dn); vec3 rd = mix(vec3(.085, .085, .088), vec3(.24, .23, .21), smoothstep(uSw.w - .15, uSw.w + .15, at)) * mix(1., .5, uWet); rd *= amb * .318 * smoothstep(-.2, 1.3, dn); if (uWet > .1) rd += o * .12 * uWet; float gw = smoothstep(.0, .06 + ro * .5, -y) * step(R.y, 0.); return mix(o, rd, max(gw, g * step(uSw.z * 3., D) * .8)); }
`;

const SEE = `#include <lights_fragment_maps>
#if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
{ vec3 kw = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz, amb = vec3(0.48, 0.46, 0.44) * envMapIntensity;
  if (material.roughness < .62) radiance = mix(streetSee(radiance, kw, (vec4(reflect(-geometryViewDir, geometryNormal), 0.) * viewMatrix).xyz, material.roughness, amb), radiance, smoothstep(.3, .62, material.roughness));
  #ifdef USE_CLEARCOAT
    clearcoatRadiance = streetSee(clearcoatRadiance, kw, (vec4(reflect(-geometryViewDir, geometryClearcoatNormal), 0.) * viewMatrix).xyz, material.clearcoatRoughness, amb);
  #endif
}
#endif`;

function seeStreet(s) {
  s.uniforms.tFr = FRONTS;
  s.uniforms.uSt = ST;
  s.uniforms.uSw = SW;
  s.uniforms.uWet = U.uWet;
  s.uniforms.uNight = U.uNight;
  const f = s.fragmentShader;
  const un = (n) => (new RegExp(`uniform [^;]*\\b${n}\\b`).test(f) ? '' : `uniform float ${n};\n`);
  const head = un('uWet') + un('uNight') + (/\bkSea\b/.test(f) ? '' : 'float kSea = 0.;\n') + REFLECT;
  s.fragmentShader = f
    .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + head)
    .replace('#include <lights_fragment_maps>', SEE);
}

export function reflective(m) {
  const was = m.onBeforeCompile;
  const key = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = (s, r) => {
    was?.call(m, s, r);
    seeStreet(s);
  };
  const k0 = key ? key() : '';
  m.customProgramCacheKey = () => 'vst' + k0;
  return m;
}

const HEAD = `varying vec3 kP, kN; uniform sampler2D tNz; uniform mediump sampler2DArray tGr; uniform float uNight, uWet; float kh(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); } vec2 kG; vec2 kQ; float kRo, kCo, kMe, kSea = 0.; vec3 kL = vec3(0.);
vec4 tri(float s) { vec3 w = pow(abs(kN), vec3(4.)); w /= w.x + w.y + w.z; return texture2D(tNz, kP.zy * s) * w.x + texture2D(tNz, kP.xz * s) * w.y + texture2D(tNz, kP.xy * s) * w.z; }
vec2 wallUv() { return abs(kN.x) > abs(kN.z) ? vec2(kP.z, kP.y) : vec2(kP.x, kP.y); }
mat2x3 kFrame(vec3 n) { vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition), A = cross(b, n), B = cross(n, a); vec2 u = dFdx(kQ), v = dFdy(kQ); vec3 T = A * u.x + B * v.x, S = A * u.y + B * v.y; float m = max(dot(T, T), dot(S, S)); m = m == 0. ? 0. : inversesqrt(m); return mat2x3(T * m, S * m); }`;

const GRAINY = (k, amp) => `if (nr > 0.) g += (texture(tGr, vec3(q * ${k.toFixed(1)}, 0.)).rg - .5) * ${amp.toFixed(3)} * nr;`;
const SCAN = (id, bump, dull, crease = 0, coat = 0, at = 'q', grime = 0) =>
  `{ vec4 m = texture(tGr, vec3(${at} * ${(1 / sizeOf(id)).toFixed(3)}, ${layerOf(id)}.)) - .5; ${bump ? `g += m.rg * ${bump.toFixed(3)};` : ''} ${dull ? `ro += m.b * ${dull.toFixed(3)};` : ''} ${crease ? `c *= 1. + m.a * ${crease.toFixed(3)};` : ''} ${coat ? `co *= 1. - clamp(m.b * ${coat.toFixed(2)}, 0., .7);` : ''} ${grime ? `me *= 1. - clamp(-m.a * ${grime.toFixed(2)}, 0., .7);` : ''} }`;
const DUST = (k) =>
  `{ float n = texture2D(tNz, q * vec2(1.3, .5)).a, n2 = texture2D(tNz, q * .37).g, d = low * low * (.25 + n * .5 + n2 * .7) * ${k.toFixed(2)}; c = mix(c, vec3(.15, .135, .115), d); ro = mix(ro, .75, d); co *= 1. - d; me *= 1. - d; }`;
const DARK = (k) =>
  `{ float n = texture2D(tNz, q * vec2(1.3, .5)).a, d = low * low * (.25 + n * 1.1) * ${k.toFixed(2)} * (.25 + .75 * smoothstep(.012, .09, dot(c, vec3(.333)))); c = mix(c, vec3(.15, .135, .115), d); ro = mix(ro, .8, d); co *= 1. - d; }`;
const BEADS = `if (uWet > .05) { float k = uWet * smoothstep(.0028, .0008, px); vec2 b = (texture(tGr, vec3(q * 6., 0.)).ba - .5) * k; g += b * 1.2 * step(.02, dot(b, b)); ro *= mix(1., .6, uWet); }`;
const SOAK = `{ float w = uWet * (.35 + .65 * up); c *= 1. - .34 * w; ro *= 1. - .45 * w; }`;
const WEAR = `vec4 n1 = tri(.11), n2 = tri(.9); float dirt = n1.r * .55 + n1.g * .45; c *= .74 + dirt * .5; c *= .9 + n2.a * .2; if (abs(kN.y) < .6) { vec2 z = wallUv(); float s = texture2D(tNz, vec2(z.x * .31, z.y * .021 + .3)).a, t = texture2D(tNz, vec2(z.x * 1.3, z.y * .05)).g; c *= 1. - smoothstep(.5, .78, s * .7 + t * .3) * .3; } c *= mix(vec3(1.), vec3(.62, .6, .56), smoothstep(-.2, -.8, kN.y)); c *= mix(vec3(1.), vec3(.78, .78, .74), low * (.5 + n2.g * .8));`;
const HAZE = `{ float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)); c = mix(c, vec3(dot(c, vec3(.3, .59, .11))), .07) + (hi - lo) * .035; }`;

const SURF = {
  stone: `${WEAR} if (abs(kN.y) < .6) { vec2 z = wallUv(); float r = floor(z.y / .42), o = z.x / 1.1 + mod(r, 2.) * .5; vec2 f = vec2(fract(o), fract(z.y / .42)), fw = fwidth(z) / vec2(1.1, .42), e = vec2(min(f.x, 1. - f.x) * 1.1, min(f.y, 1. - f.y) * .42); float j = min(e.x, e.y), v = clamp(1. - max(fw.x, fw.y) * 2.2, 0., 1.), id = kh(vec3(floor(o), r, 3.)); c *= 1. - (1. - smoothstep(.004, .02, j)) * .3 * v; c *= 1. + (id - .5) * .15 * v; c *= mix(vec3(1.), vec3(1.05, 1., .92), (fract(id * 7.) - .35) * v); q = z; if (nr > 0.) g += (e.x < e.y ? vec2(sign(.5 - f.x), 0.) : vec2(0., sign(.5 - f.y))) * (1. - smoothstep(.003, .012, j)) * -.55 * nr; } ${GRAINY(2.3, 0.3)} ${SCAN('stone', 1.3, 0.5, 0.8)} ${SOAK}`,
  plain: `${WEAR} ${GRAINY(2.6, 0.2)} ${SCAN('plaster', 1.1, 0.5, 0.6)} ${SOAK}`,
  brick: `${WEAR} if (abs(kN.y) < .7) { vec2 z = wallUv(); float r = floor(z.y / .075); vec2 u = vec2(z.x / .225 + mod(r, 2.) * .5, z.y / .075), f = fract(u), e = vec2(min(f.x, 1. - f.x) * .225, min(f.y, 1. - f.y) * .075); float v = clamp(1. - fwidth(z.y) / .075 * 1.4, 0., 1.), j = min(e.x, e.y) + (texture2D(tNz, z * 3.).a - .5) * .004, id = kh(vec3(floor(u), 1.)), h2 = fract(id * 13.7); c *= 1. + (id - .5) * .5 * v; c *= mix(vec3(1.), h2 > .9 ? vec3(.5, .47, .5) : mix(vec3(1.1, .93, .8), vec3(.95, 1.02, 1.05), fract(id * 5.3)), .8 * v); float m = (1. - smoothstep(.0035, .0075, j)) * v; c = mix(c, vec3(.36, .335, .29) * (.7 + texture2D(tNz, z * .7).r * .6), m * .72); q = z; if (nr > 0.) g += (e.x < e.y ? vec2(sign(.5 - f.x), 0.) : vec2(0., sign(.5 - f.y))) * smoothstep(.002, .005, j) * (1. - smoothstep(.006, .011, j)) * -.8 * nr; } ${GRAINY(5, 0.4)} ${SCAN('stone', 1.4, 0.4, 0.7, 0, 'q * 2.')} ${SOAK}`,
  roof: `vec4 n1 = tri(.15); c *= .78 + n1.r * .42; { float s = abs(kN.x) > abs(kN.z) ? kP.z : kP.x, f = fract(s / .6), v = clamp(1. - fwidth(s) * 2.5, 0., 1.); c *= 1. - (1. - smoothstep(.02, .06, min(f, 1. - f))) * .22 * v; } { float t = tri(.6).a; c = mix(c, vec3(dot(c, vec3(.33))) * vec3(1.1, 1.12, 1.08) + .02, smoothstep(.5, .75, t) * .4); ro += (t - .5) * .4; } ${GRAINY(1.7, 0.3)} ${SCAN('weather', 0.3, 0.8, 0.5)} ${SOAK}`,
  paint: `${HAZE} { vec4 n = texture2D(tNz, q * .8); c *= .93 + n.g * .14; ro += (n.r - .5) * .16; if (nr > 0.) { float s = texture2D(tNz, q * vec2(9., 2.3)).a; c *= 1. - smoothstep(.72, .85, s) * .1 * nr; float h = smoothstep(.655, .68, texture2D(tNz, q * 2.9).a * .62 + texture2D(tNz, q * 13.).a * .38) * nr; c = mix(c, c * .35 + .055, h * .75); ro += h * .3; co *= 1. - h * .8; } } ${SCAN('hands', 0, 0.3, 0, 0.4)} ${DUST(0.45)} ${GRAINY(6, 0.045)} ${BEADS}`,
  tint: `${HAZE} { vec4 n = texture2D(tNz, q * .5); co *= .94 + n.r * .1; } ${SCAN('weather', 0, 0.2, 0, 0.15)} ${DUST(0.62)} ${GRAINY(5, 0.03)} ${BEADS}`,
  metal: `{ vec4 n = tri(1.4); c *= .92 + n.r * .15; ro += (n.g - .45) * .13; if (nr > 0.) { float s = smoothstep(.62, .8, texture2D(tNz, q * 7.).a) * .5 * nr; c = mix(c, vec3(.11, .105, .095), s); ro += s * .3; me *= 1. - s; } } ${SCAN('metal', 0.3, 0.7, 0.3, 0, 'q', 0.6)} ${DUST(0.4)} ${GRAINY(9, 0.05)} ${BEADS}`,
  gold: `{ vec4 n = tri(1.2); c *= .9 + n.r * .2; ro += (n.g - .45) * .16; float s = smoothstep(.55, .8, texture2D(tNz, q * 4.).a) * .35; c = mix(c, c * vec3(.62, .52, .42), s); ro += s * .25; me *= 1. - s; } ${SCAN('metal', 0.3, 0.6, 0.25, 0, 'q', 0.5)} ${GRAINY(7, 0.09)} ${BEADS}`,
  matte: `c *= .88 + tri(1.3).g * .24; ro += (texture2D(tNz, q * 2.).r - .5) * .3; ${SCAN('plastic', 0.5, 0.8, 0.4)} ${DARK(0.2)} ${GRAINY(11, 0.16)} ${SOAK}`,
  cloth: `c *= .8 + tri(3.).a * .4; { float e = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); c += (c + .012) * e * e * e * .9; } ${SCAN('cloth', 1.6, 0.5, 0.9)} ${GRAINY(1.4, 0.16)} ${SOAK}`,
  glass: `{ vec4 n = texture2D(tNz, q * .33); ro += smoothstep(.45, .8, texture2D(tNz, q * vec2(1.1, .35)).a) * .1; g += (n.rg - .5) * .02; } ${SCAN('hands', 0, 0.3)} ${DUST(0.35)} ${BEADS}`,
  chrome: `{ ro += (tri(1.7).g - .45) * .12; if (nr > 0.) { float s = smoothstep(.7, .86, texture2D(tNz, q * 6.).a) * .6 * nr; c = mix(c, vec3(.1, .07, .05), s); ro += s * .5; me *= 1. - s; } } ${SCAN('hands', 0, 0.45)} ${DUST(0.35)} ${BEADS}`,
  rubber: `c *= .55 + tri(2.).g * .28; ro += (texture2D(tNz, q * 3.).r - .5) * .3; ${SCAN('rubber', 0.7, 0.6, 0.5)} ${DARK(0.12)} ${GRAINY(14, 0.2)} ${SOAK}`,
  leather: `{ float n = texture2D(tNz, q * 5.).a; c *= .8 + n * .42; ro += (n - .5) * .34; } ${SCAN('leather', 1.3, 0.8, 0.8)}`,
  flesh: `{ float n = tri(4.).a, e = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); c *= mix(vec3(.95, .9, .88), vec3(1.05, 1.02, 1.), n); c = mix(c, c * vec3(1.18, .78, .7), e * e * .55); } ${GRAINY(22, 0.22)}`,
  timber: `{ vec2 z = abs(kP.y - q.y) < .001 && abs(kN.y) < .5 ? q.yx : q; float n = texture2D(tNz, z * vec2(.35, 9.)).a, m = texture2D(tNz, z * vec2(1.3, 34.)).a; c *= .66 + n * .5 + m * .2; ro += (n - .5) * .2; if (nr > 0.) g += (texture(tGr, vec3(z * vec2(.4, 9.), 0.)).rg - .5) * .3 * nr; ${SCAN('wood', 0.22, 0.6, 0.28, 0, 'z.yx * vec2(1., .4)')} } ${DUST(0.4)} ${SOAK}`,
};
SURF.window = SURF.glass;
SURF.canvas = SURF.cloth;

const RUN = (code) => `vec3 kw = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz, kz = abs(kN); kG = vec2(0.); kRo = 0.; kCo = kMe = 1.; kQ = kz.y > kz.x && kz.y > kz.z ? kP.xz : kz.x > kz.z ? kP.zy : kP.xy;
{ vec2 q = kQ, g = vec2(0.); vec3 c = diffuseColor.rgb; float px = max(length(dFdx(kP)), length(dFdy(kP))), nr = 1. - smoothstep(.0025, .009, px), up = clamp(kN.y, 0., 1.), low = 1. - smoothstep(.05, .62, kw.y - .1), ro = 0., co = 1., me = 1.; ${code} diffuseColor.rgb = max(c, vec3(0.)); kG = g; kMe = me; kRo = ro; kCo = co; kQ = q; }`;
const BEND = 'if (dot(kG, kG) > 0.) { mat2x3 kf = kFrame(normal); normal = normalize(normal - (kf[0] * kG.x + kf[1] * kG.y) * faceDirection); }';

function dress(s, code, { emissive = '', see = true, tone = '', shine = 1 } = {}) {
  s.uniforms.tNz = NOISE;
  s.uniforms.tGr = GRAIN;
  s.uniforms.uNight = U.uNight;
  s.uniforms.uWet = U.uWet;
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 kP, kN;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nkP = position; kN = normal;');
  s.fragmentShader = s.fragmentShader
    .replace(
      '#include <common>',
      '#include <common>\n' +
        (code
          ? HEAD
          : 'varying vec3 kP, kN; uniform float uNight, uWet; float kh(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }'),
    )
    .replace('#include <color_fragment>', '#include <color_fragment>\n' + (code ? RUN(code) : '') + tone)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + emissive);
  if (code) {
    s.fragmentShader = s.fragmentShader
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + kRo, .03, 1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nfloat kHid = metalnessFactor * (1. - kMe); metalnessFactor -= kHid;')
      .replace(
        '#include <clearcoat_normal_fragment_maps>',
        `#include <clearcoat_normal_fragment_maps>\n${BEND}\n#ifdef USE_CLEARCOAT\nclearcoatNormal = normal;\n#endif`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        '#include <lights_physical_fragment>\nmaterial.diffuseColor -= max(diffuseColor.rgb - vec3(.15, .135, .115), 0.) * kHid;\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= kCo; material.clearcoatRoughness = min(1., material.clearcoatRoughness + (1. - kCo) * .5);\n#endif',
      );
  }
  if (shine !== 1) {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <lights_physical_fragment>',
      `#include <lights_physical_fragment>\nmaterial.specularColor *= ${shine.toFixed(1)};`,
    );
  }
  if (see) seeStreet(s);
}

function mat(o, code = '', { phys = false, ...x } = {}) {
  const m = new (phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ vertexColors: true, ...o });
  const key = 'vk_' + code + (x.emissive || '') + (x.tone || '') + (x.see === false ? 'n' : '');
  m.onBeforeCompile = (s) => dress(s, code, x);
  m.customProgramCacheKey = () => key;
  return m;
}

export const finished = (slot, o = {}) => {
  ensureRuntimeTextures();
  return mat({ vertexColors: false, ...o }, SURF[slot] || '', { see: false });
};

const M = {};
let made = false;

export function materials() {
  ensureRuntimeTextures();
  if (made) return M;
  made = true;
  const D = THREE.DoubleSide;
  M.stone = mat({ roughness: 0.9 }, SURF.stone, { see: false });
  M.plain = mat({ roughness: 0.86 }, SURF.plain, { see: false });
  M.brick = mat({ roughness: 0.92 }, SURF.brick, { see: false });
  M.roof = mat({ roughness: 0.55, metalness: 0.1 }, SURF.roof);
  M.paint = mat({ roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.1 }, SURF.paint, { phys: true });
  M.tint = mat({ roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.035 }, SURF.tint, { phys: true });
  M.metal = mat({ roughness: 0.34, metalness: 0.88 }, SURF.metal);
  M.gold = mat({ roughness: 0.4, metalness: 1 }, SURF.gold);
  M.matte = mat({ roughness: 0.78 }, SURF.matte, { see: false });
  M.cloth = mat({ roughness: 0.96 }, SURF.cloth, { see: false });
  M.chrome = mat({ roughness: 0.07, metalness: 1 }, SURF.chrome);
  M.rubber = mat({ roughness: 0.74 }, SURF.rubber, { see: false });
  M.leather = mat({ roughness: 0.52 }, SURF.leather);
  M.flesh = mat({ roughness: 0.55 }, SURF.flesh, { see: false });
  M.timber = mat({ roughness: 0.6 }, SURF.timber, { see: false });
  M.canvas = mat({ roughness: 0.94 }, SURF.canvas, { see: false });
  M.glass = mat({ roughness: 0.05, metalness: 0.25 }, SURF.glass);
  M.window = mat({ roughness: 0.06, metalness: 0.2 }, SURF.window, {
    emissive:
      'if (uNight > .05) { vec3 c = floor(kP * vec3(.62, .3, .62) + kN * .01); float h = kh(c); totalEmissiveRadiance += vec3(1., .72, .4) * step(.5, h) * (.35 + h * .8) * uNight; }',
  });
  M.curtain = mat({ roughness: 0.1, metalness: 0.55 }, '', {
    see: false,
    tone: 'float fl = fract(kP.y / 3.9), vv = clamp(1. - fwidth(kP.y) / 3.9 * 2.5, 0., 1.); diffuseColor.rgb *= 1. - smoothstep(.86, .9, fl) * .45 * vv; diffuseColor.rgb *= .85 + kh(floor(vec3(kP.x, kP.y / 3.9, kP.z) * vec3(.66, 1., .66))) * .3 * vv;',
    emissive:
      'if (uNight > .05) { vec3 c = floor(vec3(kP.x * .33, kP.y / 3.9, kP.z * .33)); float h = kh(c), r = kh(vec3(c.y, 4., 1.)); totalEmissiveRadiance += vec3(1., .86, .64) * step(.42, h * .6 + r * .4) * (1. - smoothstep(.84, .9, fract(kP.y / 3.9))) * .75 * uNight; }',
  });
  M.clear = mat({ transparent: true, opacity: 0.24, roughness: 0.04, depthWrite: false }, '', {
    tone: 'float kS = step(dot(vColor.rgb, vec3(1.)), .0005), kT = 0.; if (kS > .5) diffuseColor.a = clamp(length(kN), 0., 1.); else if (abs(vColor.r - .0104) < .0008 && abs(vColor.b - .0104) < .0008) { kT = 1.; diffuseColor.a = clamp(vColor.g * 20., 0., 1.); diffuseColor.rgb = vec3(.006, .009, .0085); }',
  });
  {
    const b = M.clear.onBeforeCompile;
    M.clear.onBeforeCompile = (s) => {
      b(s);
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        'if (kS > .5) outgoingLight = vec3(0.); else { float e = pow(1. - abs(dot(geometryNormal, geometryViewDir)), 4.); diffuseColor.a = clamp(diffuseColor.a + e * .5 + dot(totalSpecular, vec3(.3)), 0., .96); outgoingLight += totalSpecular * kT * (1.9 / max(diffuseColor.a, .3) - 1.); }\n#include <opaque_fragment>',
      );
    };
  }
  M.clear.userData.noShadow = true;
  M.glow = mat({ roughness: 0.4 }, '', { see: false, emissive: 'totalEmissiveRadiance += vColor.rgb * mix(.16, 3.1, uNight);' });
  M.glow.userData.noShadow = true;
  M.signal = mat({ roughness: 0.4 }, '', { see: false, emissive: 'totalEmissiveRadiance += vColor.rgb * 1.5;' });
  M.signal.userData.noShadow = true;
  M.leaf = mat({ roughness: 0.82, side: D }, 'c *= .62 + tri(1.7).a * .75;', { see: false, emissive: 'totalEmissiveRadiance += diffuseColor.rgb * .05;' });
  M.water = mat({ roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.8 }, '', { see: false });
  M.water.userData.noShadow = true;
  for (const k in M) {
    M[k].name = k;
    M[k].userData.voltaShared = true;
  }
  return M;
}

export const FONT = "Cabin, 'Gill Sans', 'Gill Sans MT', sans-serif";
const texCache = new Map();

export function sign(c, o = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({
    map: t,
    roughness: o.rough ?? 0.5,
    transparent: !!o.clear,
    alphaTest: o.clear ? 0.35 : 0,
    side: o.double ? THREE.DoubleSide : THREE.FrontSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  if (o.glow) {
    m.emissiveMap = t;
    m.emissive.set(0xffffff);
    m.onBeforeCompile = (s) => {
      s.uniforms.uNight = U.uNight;
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uNight;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance *= mix(.12, ${(+o.glow === 1 ? 1.4 : +o.glow).toFixed(2)}, uNight);`);
    };
    m.customProgramCacheKey = () => 'vdg' + o.glow;
  }
  if (o.shiny) reflective(m);
  m.userData.noShadow = true;
  m.userData.voltaShared = true;
  return m;
}

export function decal(geo, w, h, draw, o = {}) {
  const key = o.key;
  let m = key && texCache.get(key);
  if (!m) {
    if (typeof document === 'undefined') {
      m = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: o.rough ?? 0.5 });
      m.userData.voltaShared = true;
    } else {
      const c = document.createElement('canvas');
      c.width = Math.ceil(w);
      c.height = Math.ceil(h);
      const g = c.getContext('2d');
      g.scale(c.width / w, c.height / h);
      draw(g, w, h);
      m = sign(c, o);
    }
    if (key) texCache.set(key, m);
  }
  return { geo, mat: m };
}

const geoOf = (v) => {
  const a = [v].flat(3).filter(Boolean);
  return a.length === 1 ? a[0] : merge(a.map((g) => (g.index ? g.toNonIndexed() : g)));
};

export async function compile(mod, detail = 0) {
  ensureRuntimeTextures();
  const k = await import('./kit.js');
  const r = await mod.build(k, detail);
  materials();
  const out = [];
  const joints = { root: { at: [0, 0, 0] } };
  const take = (o, joint) => {
    for (const [slot, g] of Object.entries(o.parts || {})) {
      if (!g || (Array.isArray(g) && !g.flat(3).filter(Boolean).length)) continue;
      if (!M[slot]) throw new Error(`${mod.meta?.id}: no material slot "${slot}"`);
      out.push({ joint, slot, geo: geoOf(g), mat: M[slot] });
    }
    for (const e of [o.extra || []].flat(3)) {
      if (e) {
        if (e.mat) e.mat.userData.voltaShared = true;
        out.push({ joint, slot: 'extra', geo: e.geo, mat: e.mat, tint: e.tint });
      }
    }
  };
  take(r, 'root');
  for (const [n, j] of Object.entries(r.joints || {})) {
    joints[n] = { at: j.at || [0, 0, 0], rot: j.rot, parent: j.parent || 'root' };
    take(j, n);
  }
  for (const o of [r, ...Object.values(r.joints || {})]) {
    if (o.parts && Object.isExtensible(o.parts)) for (const s in o.parts) delete o.parts[s];
  }
  return { id: mod.meta?.id, meta: mod.meta, list: out, joints, animate: r.animate, state: r.state };
}

function skeleton(c) {
  const root = new THREE.Object3D();
  const J = { root };
  for (const [n, j] of Object.entries(c.joints)) {
    if (n !== 'root') {
      const o = (J[n] = new THREE.Object3D());
      o.position.set(...j.at);
      if (j.rot) o.rotation.set(...j.rot);
    }
  }
  for (const [n, j] of Object.entries(c.joints)) {
    if (n !== 'root') (J[j.parent] || root).add(J[n]);
  }
  return { root, J };
}

export function single(c) {
  const { root, J } = skeleton(c);
  root.meshes = [];
  for (const p of c.list) {
    const m = new THREE.Mesh(p.geo, p.mat);
    m.castShadow = !p.mat?.userData?.noShadow;
    m.receiveShadow = true;
    m.name = p.slot || 'part';
    J[p.joint].add(m);
    root.meshes.push(m);
  }
  root.J = J;
  root.tick = (t, s = {}) => c.animate?.(J, t, s);
  return root;
}

export const triangles = (c) =>
  c.list.reduce((t, p) => t + (p.geo.index ? p.geo.index.count : p.geo.attributes.position.count) / 3, 0);

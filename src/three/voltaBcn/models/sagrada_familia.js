import { ASSET_BASE } from '../runtime/data.js';
// Basílica de la Sagrada Família, Antoni Gaudí from 1883, as it stands in December 2026: the tower of Jesus finished with its cross,
// the Glory front still a building site. Built by tools/sagrada_bake.mjs from the laser scan of the ICGC and photographs; this file only unpacks it.
// Own frame: +x along the nave to the Glory front (south-east), -z the Nativity front (north-east), +z the Passion front (south-west), 0,0 under the
// tower of Jesus, y = 0 the floor of the temple (34.85 m above the sea); one still joint turns it 45 degrees onto the map.
// Three versions: far (4,000 triangles), middle (25,000), and eleven near pieces that load and show one by one as the rider comes close.
const Q = Math.SQRT1_2, OX = -4.2, OZ = 1.2;
const toMap = ([x, z]) => [+((x - z) * Q + OX).toFixed(2), +((x + z) * Q + OZ).toFixed(2)];
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(toMap);
const FEET = [[22.3, 45.3], [16.6, 48.1], [9, 50.1]].flatMap(([x, z]) => [[x, z], [-x, z]]);

export const meta = {
  id: 'sagrada_familia', name: 'Sagrada Família',
  about: "At 172.5 m it is the world's tallest church, kept just below Montjuïc: Gaudí did not want to outdo God's work.",
  kind: 'landmark',
  at: [41.4036, 2.1744],
  covers: [[[-62, -47], [42, -47], [42, -53.5], [62, -53.5], [62, 62], [-62, 62]].map(toMap)],
  solid: [rect(-44, -22, 52.5, 22.5), rect(-20, -44.5, 20, -22), rect(-20, 22, 20, 42), rect(-52, 20, -33, 42), rect(20, 31.5, 47, 39.8), rect(20, -39, 41, -31.5), ...FEET.map(([x, z]) => rect(x - 1, z - 1, x + 1, z + 1)), rect(55, -34, 61.2, 44), rect(42.3, -53, 60.5, -25.5), rect(26.5, 49.5, 49, 62)],
};

// what is what: see K in tools/sagrada_mesh.mjs
const HEAD = `varying vec3 sP; varying vec3 sN; varying vec4 vS; flat varying int vK; uniform float uNight, uWet;
float sh1(vec3 p) { p = fract(p * vec3(.1031, .1130, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float sn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(sh1(i), sh1(i + vec3(1,0,0)), f.x), mix(sh1(i + vec3(0,1,0)), sh1(i + vec3(1,1,0)), f.x), f.y), mix(mix(sh1(i + vec3(0,0,1)), sh1(i + vec3(1,0,1)), f.x), mix(sh1(i + vec3(0,1,1)), sh1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float sRo, sMe, sHi; vec3 sEm;
float lGrain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
// courses of stone h high and about w long on whichever of sixteen upright directions the face is nearest to: x tone of the block, y 1 in the joint, z cushion
vec3 ashlar(vec3 p, vec3 n, float h, float w, float px) { float a = floor(atan(n.x, n.z) / .3927 + .5) * .3927; vec2 q = vec2(p.x * cos(a) - p.z * sin(a), p.y); float r = floor(q.y / h), ww = w * (.75 + .5 * sh1(vec3(r, a * 9., 3.))); q.x += sh1(vec3(r, 7., a)) * 9.; float c = floor(q.x / ww); vec2 e = vec2(q.x - c * ww, q.y - r * h); e = min(e, vec2(ww, h) - e); float d = min(e.x, e.y), j = 1. - smoothstep(.008, .02 + px, d); return vec3(sh1(vec3(r, c, a)), j * clamp(.03 / px, 0., 1.), smoothstep(0., .09, d)); }`;
const SURFACE = `{ vec3 p = sP, fl = normalize(cross(dFdx(sP), dFdy(sP))); vec3 n = vS.w > .5 ? fl : normalize(sN); if (dot(n, sN) < 0.) n = -n; float px = max(length(fwidth(sP)) * .6, 1e-4), nr = clamp(.05 / px, 0., 1.), nf = clamp(.4 / px, 0., 1.), ao = vS.x, dry = 1. - vS.y, up = clamp(n.y, 0., 1.); vec3 c = diffuseColor.rgb; int K = vK; sRo = .92; sMe = 0.; sHi = 0.; sEm = vec3(0.);
  float big = sn(p * .22 + 4.), mid = sn(p * 1.3), fine = mix(.5, sn(p * 9.), nr), run = sn(vec3(p.x * 2.4, p.y * .16, p.z * 2.4));
  bool old = K == 0 || K == 1, stone = K <= 3 || K == 9 || K == 13;
  if (K == 0 || K == 2 || K == 10) { vec3 b = K == 10 ? ashlar(p, n, .075, .26, px) : K == 0 ? ashlar(p, n, .36, .7, px) : ashlar(p, n, .52, 1.15, px); if (abs(n.y) > .8) b = vec3(.5, 0., 1.); float t = b.x - .5; c *= 1. + t * (K == 0 ? .42 : .3) * nf; c = mix(c, c * vec3(1.08, .97, .88), step(.72, b.x) * .6 * nf); c *= 1. - b.y * (K == 0 ? .34 : K == 10 ? .3 : .16); sHi = b.z * (K == 0 ? .014 : .005) + (K == 0 ? .024 : .007) * (sn(p * 5. + b.x * 40.) + .3 * sn(p * 17.)) - b.y * (K == 0 ? .016 : .004); if (K == 10) sHi *= .25; }
  else if (K == 1) { float a = 1. - abs(2. * sn(p * 2.9) - 1.), b = 1. - abs(2. * sn(p * 6.7 + 5.) - 1.); a *= a; b *= b; c *= mix(.76, 1.08, a * .55 + b * .45) * (.88 + .24 * mid); sHi = .075 * a + .036 * b + .01 * sn(p * 19.); } 
  else if (K == 13) { c *= .84 + .3 * mid; sHi = .012 * sn(p * 9.) + .006 * sn(p * 23.); }
  else if (K == 3) { c *= .95 + .1 * mid; sHi = .004 * sn(p * 11.); sRo = .8; }
  else if (K == 9) { c *= .8 + .45 * sn(p * 3.); sHi = .008 * sn(p * 12.); sRo = .7; }
  if (K == 2 || K == 3) c *= .86;
  if (stone) { float dirt = old ? 1. : K == 13 ? .75 : K == 2 ? .42 : .3; c *= mix(vec3(1.), mix(vec3(.30, .26, .22), vec3(1.), smoothstep(.02, .78, ao)), old ? 1. : .85); // nooks keep the dirt
    float soot = dirt * (dry * .55 * smoothstep(.35, .75, run + big * .3) + .3 * smoothstep(.55, .9, run) * (1. - up)); c = mix(c, c * vec3(.42, .39, .37), soot); c = mix(c, c * 1.18 + .012, (old ? .5 : .25) * (1. - dry) * (1. - up) * smoothstep(.4, .7, big + mid * .3) * ao); // rain washes the open faces pale
    c = mix(c, vec3(.085, .085, .07), dirt * .5 * up * (.4 + .6 * mid)); if (old) c = mix(c, vec3(.16, .15, .07), .3 * up * smoothstep(.55, .8, fine)); c *= .93 + .14 * fine; }
  else if (K == 4) { vec3 g = p * 7.; vec3 id = floor(g + .35 * sin(g.yzx * 1.7)), f = abs(fract(g + .35 * sin(g.yzx * 1.7)) - .5); float t = sh1(id), gr = smoothstep(.43, .49, max(f.x, max(f.y, f.z))) * nr; c *= 1. + (t - .5) * .55 * mix(.3, 1., nr); c = mix(c, vec3(.42, .39, .33), gr * .6); c *= .45 + .55 * ao; sRo = mix(.16 + .3 * t, .85, gr); sHi = -.004 * gr; }
  else if (K == 5) { c *= .5 + .5 * mid; sRo = .08; sMe = .35; sEm = vec3(.9, .95, 1.) * .32 * uNight; }
  else if (K == 11) { vec3 g = p * vec3(1.7, 1.25, 1.7); vec3 id = floor(g); float t = sh1(id), u = sh1(id + 9.); float lead = max(smoothstep(.46, .5, abs(fract(g.y) - .5)), max(smoothstep(.45, .5, abs(fract(g.x) - .5)), smoothstep(.45, .5, abs(fract(g.z) - .5))) * step(abs(n.y), .8)); vec3 cool = mix(vec3(.06, .22, .75), vec3(.1, .75, .45), t), warm = mix(vec3(.95, .2, .04), vec3(1., .72, .12), t), g3 = mix(cool, warm, smoothstep(-6., 6., p.z)); if (u > .82) g3 = mix(g3, vec3(1.), .5); c = mix(vec3(.016, .02, .024), g3 * .05, .55) + c * .12; sRo = .1 + .25 * t; sMe = .1; sEm = g3 * (.35 + .65 * u) * (1. - lead * nr) * uNight * .75; }
  else if (K == 6) { float g = sn(p * 5.); c = mix(c, vec3(.10, .22, .17), smoothstep(.55, .85, g) * .5) * (.4 + .6 * ao); sRo = .45 + .3 * g; sMe = .75; }
  else if (K == 7) { c *= .8 + .35 * mid; c *= .45 + .55 * ao; sRo = .28 + .2 * mid; sMe = .92; }
  else if (K == 8) { c = mix(c, vec3(.16, .075, .035), smoothstep(.62, .85, mid * .6 + sn(p * 4.) * .5) * .7); sRo = .55; sMe = .25; }
  else if (K == 12) { vec2 g = abs(fract(p.zy * 6.) - .5); if (px < .06 && max(g.x, g.y) < .38 && sn(p * .8) > .3) discard; if (px >= .06 && lGrain(gl_FragCoord.xy) < .3) discard; c *= .75 + .35 * sn(p * vec3(1., .25, 1.)); sRo = .9; }
  if (uWet > .01) { float w = uWet * (.4 + .6 * up) * (1. - dry * .7); c *= 1. - .38 * w; sRo *= 1. - .45 * w; }
  if (uNight > .01 && K != 11 && K != 5) { // floodlights: warm from the foot of the two fronts, whiter on the six towers of the middle; the cross shines by itself
    float r = length(p.xz + vec2(6., 0.)), middle = smoothstep(27., 22., r) * smoothstep(56., 66., p.y), out1 = clamp(.5 + .5 * dot(normalize(n.xz + 1e-4), normalize(p.xz + 1e-4)), 0., 1.), low = clamp(.72 - .55 * n.y, .12, 1.2), front = max(smoothstep(24., 34., abs(p.z)) * smoothstep(23., 17., abs(p.x)), .22), e = mix(front * (.16 + .5 * exp(-max(p.y - 4., 0.) * .022)), .3, middle) * low * (.3 + .7 * out1) * ao * smoothstep(-1., 5., p.y); sEm += c * mix(vec3(1., .70, .38), vec3(1., .90, .74), middle) * e * 1.5 * uNight; if (p.y > 156. && r < 14.) sEm += c * vec3(.95, .97, 1.) * .75 * uNight; }
  diffuseColor.rgb = c; }`;
let own;
function material(k) {
  if (own) return own; const { THREE, U } = k, m = own = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, metalness: 1 }); m.name = 'sagrada'; m.userData.voltaShared = true; m.onBeforeCompile = s => {
    s.uniforms.uNight = U.uNight; s.uniforms.uWet = U.uWet;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS; varying vec3 sP; varying vec3 sN; varying vec4 vS; flat varying int vK;').replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = pow(color.rgb, vec3(2.2)); { float q = floor(aS.z * 255. + .5); vS = vec4(aS.xy, 0., q > 127. ? 1. : 0.); vK = int(q > 127. ? q - 128. : q); } sP = position; sN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <color_fragment>', '#include <color_fragment>\n' + SURFACE).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = sRo;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = sMe;')
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
if (vS.w > .5) { normal = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); nonPerturbedNormal = normal; }`).replace('#include <normal_fragment_maps>', `{ vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition), A = cross(b, normal), B = cross(normal, a); float det = dot(a, A), pxl = length(a) + length(b); vec3 g = sign(det) * (dFdx(sHi) * A + dFdy(sHi) * B); normal = normalize(mix(normal, normalize(abs(det) * normal - g), clamp(.12 / pxl, 0., 1.) * step(1e-12, abs(det)))); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += sEm;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\n{ float o = mix(.22, 1., vS.x); reflectedLight.indirectDiffuse *= o; reflectedLight.indirectSpecular *= o * o; reflectedLight.directDiffuse *= mix(.55, 1., smoothstep(0., .6, vS.x)); reflectedLight.directSpecular *= vS.x; }'); }; m.customProgramCacheKey = () => 'sagrada'; return m;
}

// ---------- unpacking: pack() in tools/sagrada_mesh.mjs writes it
const files = new Map();
async function unpack(name) {
  const r = await fetch(`${ASSET_BASE}/m/sagrada_${name}.bin`); if (!r.ok) throw new Error(`sagrada_${name}: ${r.status}`); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), h = new Uint32Array(b, 4, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, h))), at = 8 + h;
  return head.map(p => { const n = p.n, q = new Uint16Array(b, at + p.at[0], n * 3), P = new Float32Array(n * 3), D = [0, 1, 2].map(i => (p.hi[i] - p.lo[i]) / 65535); for (let c = 0; c < 3; c++) for (let i = 0, v = 0; i < n; i++) { v = v + q[c * n + i] & 65535; P[i * 3 + c] = p.lo[c] + v * D[c]; } const d = new Uint16Array(b, at + p.at[3], p.i), I = p.big ? new Uint32Array(p.i) : new Uint16Array(p.i); for (let i = 0, top = 0; i < p.i; i++) { const v = top - (p.big ? d[i] + 65536 * (new Uint8Array(b, at + p.at[4], p.i)[i]) : d[i]); I[i] = v; if (v === top) top++; } return { name: p.name, P, N: new Int8Array(b, at + p.at[1], n * 4), C: new Uint8Array(b, at + p.at[2], n * 8), I, lo: p.lo, hi: p.hi }; });
}
const load = name => { if (!files.has(name)) files.set(name, unpack(name).catch(e => { files.delete(name); throw e; })); return files.get(name); };
function fill(THREE, g, p) {
  const mix = new THREE.InterleavedBuffer(p.C, 8); g.setAttribute('position', new THREE.BufferAttribute(p.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(p.N, 4, true)); g.setAttribute('color', new THREE.InterleavedBufferAttribute(mix, 3, 0, true)); g.setAttribute('aS', new THREE.InterleavedBufferAttribute(mix, 4, 4, true)); g.setIndex(new THREE.BufferAttribute(p.I, 1)); return edge(THREE, g, p.lo, p.hi);
}
const edge = (THREE, g, lo, hi) => { g.boundingBox = new THREE.Box3(new THREE.Vector3(...lo), new THREE.Vector3(...hi)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g; };

export async function build(k, detail) {
  const { THREE } = k, mat = material(k), at = [OX, 0, OZ], rot = [0, -Math.PI / 4, 0], sets = await load(detail ? 'far' : 'mid'), extra = sets.map(p => ({ geo: fill(THREE, new THREE.BufferGeometry(), p), mat, piece: p.name })); files.delete(detail ? 'far' : 'mid');
  if (detail) return { joints: { site: { at, rot, extra } } };
  // for each piece a second, empty shape that is filled when the rider comes near
  const pieces = sets.map((p, i) => { const g = new THREE.BufferGeometry(); for (const [n, s] of [['position', 3], ['normal', 3], ['color', 3], ['aS', 4]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(s * 3), s)); edge(THREE, g, p.lo, p.hi); extra.push({ geo: g, mat }); return { name: p.name, mid: extra[i].geo, near: g, box: g.boundingBox, state: 0 }; });
  if (FILM.on) for (const p of pieces) { fill(THREE, p.near, (await load(p.name))[0]); files.delete(p.name); p.state = 2; }
  const eye = new THREE.Vector3(), here = new THREE.Vector3(); let seen = false, busy = 0; const look = (r, s, cam) => { eye.setFromMatrixPosition(cam.matrixWorld); seen = true; };
  return { joints: { site: { at, rot, extra } }, animate(J) {
    const of = J.site.of ||= new Map(J.site.children.map(m => { m.onBeforeRender = look; return [m.geometry, m]; })); if (seen) here.copy(eye), J.site.worldToLocal(here);
    for (const p of pieces) { const d = seen ? p.box.distanceToPoint(here) : 1e9; if (d < NEAR + 60 && !p.state && busy < 4) { p.state = 1; busy++; load(p.name).then(([q]) => { files.delete(p.name); fill(THREE, p.near, q); p.state = 2; }).catch(e => { console.error(e.message); p.state = 3; }).finally(() => busy--); } p.on = p.state === 2 && (FILM.on || d < (p.on ? NEAR + 15 : NEAR)); of.get(p.near).visible = p.on; of.get(p.mid).visible = !p.on; } } };
}
/** The film turns this on: all near pieces stand from the first frame on and never change to the coarser ones. */
export const FILM = { on: false };
const NEAR = 2000; // metres from the rider's eye to the box round a piece

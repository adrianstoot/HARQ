// Procedural noise, close-up surface array texture, and reflection band for extracted jcllobet/volta monuments (MIT).
// Keeps CPU backing arrays intact so multiple studio WebGLRenderer lifetimes can re-upload safely.
import * as THREE from 'three';
import { ASSET_BASE, hash, clamp, lerp } from './data.js';
import { SURFACES, SIZE } from './surfaces.js';

const NS = 256;
const noise = new Float32Array(NS * NS);
{
  const rnd = new Float32Array(NS * NS).map((_, i) => hash(i, 7));
  const s = (x, y, f) => {
    const u = (x / NS) * f;
    const v = (y / NS) * f;
    const i = Math.floor(u);
    const j = Math.floor(v);
    let a = u - i;
    let b = v - j;
    a = a * a * (3 - 2 * a);
    b = b * b * (3 - 2 * b);
    const g = (p, q) => rnd[(((q % f) + f) % f) * NS + (((p % f) + f) % f)];
    return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b);
  };
  for (let y = 0; y < NS; y++) {
    for (let x = 0; x < NS; x++) {
      noise[y * NS + x] =
        s(x, y, 4) * 0.4 +
        s(x, y, 8) * 0.25 +
        s(x, y, 16) * 0.16 +
        s(x, y, 32) * 0.1 +
        s(x, y, 64) * 0.06 +
        s(x, y, 128) * 0.03;
    }
  }
}

const nz = (x, y) => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const a = x - i;
  const b = y - j;
  const g = (p, q) => noise[(q & 255) * NS + (p & 255)];
  return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b);
};

function finish(data, w, h, srgb, aniso = 8) {
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

let cachedNoise = null;
export function noiseTexture() {
  if (cachedNoise) return cachedNoise;
  const d = new Uint8Array(NS * NS * 4);
  for (let i = 0; i < NS * NS; i++) {
    const x = i % NS;
    const y = (i / NS) | 0;
    d[i * 4] = noise[i] * 255;
    d[i * 4 + 1] = nz(x + 71, y + 133) * 255;
    d[i * 4 + 2] = hash(i, 3) * 255;
    d[i * 4 + 3] = nz(x * 4, y * 4) * 255;
  }
  cachedNoise = finish(d, NS, NS, false, 4);
  return cachedNoise;
}

export function detailTexture() {
  const N = 512;
  const m = N - 1;
  const G = new Float32Array(N * N);
  const B = new Float32Array(N * N);
  const d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      G[y * N + x] = nz(x * 1.5, y * 1.5) * 0.9 + nz(x * 4 + 40, y * 4 + 9) * 0.5 + hash(x, y + 900) * 0.16;
    }
  }
  for (let i = 0; i < 900; i++) {
    const X = hash(i, 61) * N;
    const Y = hash(i, 62) * N;
    const r = 2 + hash(i, 63) ** 6 * 9;
    const s = 0.8 + hash(i, 64) * 0.5;
    const R = Math.ceil(r * 1.4);
    for (let y = -R; y <= R; y++) {
      for (let x = -R; x <= R; x++) {
        const q = 1 - (x * x * s + (y * y) / s) / (r * r);
        if (q > 0) {
          const k = ((Y + y) & m) * N + ((X + x) & m);
          B[k] = Math.max(B[k], Math.sqrt(q) * r * 0.5);
        }
      }
    }
  }
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const g = (A, k) => [
        clamp((A[y * N + ((x + 1) & m)] - A[y * N + ((x - 1) & m)]) * k * 0.5 + 0.5, 0, 1) * 255,
        clamp((A[((y + 1) & m) * N + x] - A[((y - 1) & m) * N + x]) * k * 0.5 + 0.5, 0, 1) * 255,
      ];
      const i = (y * N + x) * 4;
      [d[i], d[i + 1]] = g(G, 5);
      [d[i + 2], d[i + 3]] = g(B, 0.8);
    }
  }
  return d;
}

let cachedSurface = null;
export function surfaceTexture() {
  if (cachedSurface) return cachedSurface;
  const grain = detailTexture();
  const first = new Uint8Array(grain.length * 2);
  first.set(grain);
  first.set(grain, grain.length);
  for (let i = grain.length + 2; i < first.length; i += 4) first[i] = first[i + 1] = 128;
  const t = new THREE.DataArrayTexture(first, SIZE, SIZE, 2);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  t.name = 'volta-surfaces';
  t.userData.ready =
    typeof createImageBitmap !== 'function' || typeof document === 'undefined'
      ? Promise.resolve()
      : scans(grain)
          .then((data) => {
            t.dispose();
            t.image = { data, width: SIZE, height: SIZE, depth: SURFACES.length + 1 };
            t.needsUpdate = true;
          })
          .catch(() => {});
  cachedSurface = t;
  return t;
}

async function scans(grain) {
  const [colour, high] = await Promise.all(
    ['surfaces', 'surfaces-h'].map(async (n) => {
      const r = await fetch(`${ASSET_BASE}/${n}.webp`);
      if (!r.ok) throw new Error(`${n}: ${r.status}`);
      return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' });
    }),
  );
  const c = Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE });
  const g = c.getContext('2d', { willReadFrequently: true });
  const size = SIZE * SIZE * 4;
  const all = new Uint8Array(size * (SURFACES.length + 1));
  all.set(grain);
  for (let k = 0; k < SURFACES.length; k++) {
    const o = size * (k + 1);
    g.drawImage(high, 0, -k * SIZE);
    const h = g.getImageData(0, 0, SIZE, SIZE).data;
    g.drawImage(colour, 0, -k * SIZE);
    all.set(g.getImageData(0, 0, SIZE, SIZE).data, o);
    for (let i = 3; i < size; i += 4) all[o + i] = h[i - 3];
    await new Promise((f) => setTimeout(f, 8));
  }
  colour.close();
  high.close();
  return all;
}

let cachedStreet = null;
export function streetTexture() {
  if (cachedStreet) return cachedStreet;
  if (typeof document === 'undefined') {
    cachedStreet = finish(new Uint8Array([157, 150, 134, 128]), 1, 1, true, 1);
    return cachedStreet;
  }
  const W = 1024;
  const H = 320;
  const px = W / 64;
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return c.getContext('2d', { willReadFrequently: true });
  };
  const a = mk();
  const b = mk();
  a.fillStyle = '#9d9686';
  a.fillRect(0, 0, W, H);
  b.fillStyle = '#000';
  b.fillRect(0, 0, W, H);
  const rect = (g, c, x, y, w, h) => {
    g.fillStyle = c;
    g.fillRect(x * px, H - (y + h) * px, w * px, h * px);
  };
  let x = 0;
  let i = 0;
  while (x < 64) {
    const r = (k) => hash(i, 700 + k);
    const want = 8 + r(1) * 7;
    const w = 64 - x - want < 7 ? 64 - x : want;
    const h = 14.6 + r(2) * 4;
    const tone = ['#c2b59a', '#b79f78', '#a98a68', '#c9c0ac', '#b08f74', '#a9a08c', '#bf9f7a', '#cdc3ae'][i % 8];
    rect(a, tone, x, 0, w, H / px);
    rect(b, '#808080', x, 0, w, h);
    rect(a, '#8d8573', x, h - 1.2, w, 0.35);
    const n = Math.max(2, Math.round(w / 3));
    const ww = w / n;
    const open = ww * 0.36;
    for (let f = 0; f < 4; f++) {
      for (let j = 0; j < n; j++) {
        const X = x + (j + 0.32) * ww;
        const Y = 5 + f * 3.1;
        const hh = 2.3 - f * 0.12;
        if (Y + hh > h - 1.3) continue;
        rect(a, r(20 + f * 9 + j) > 0.5 ? '#2b3138' : '#414c57', X, Y, open, hh);
        rect(a, '#6d5f4c', X + open / 2 - 0.04, Y, 0.08, hh);
        if (r(40 + f * 9 + j) > 0.6) rect(a, '#5c6f5e', X, Y + hh * 0.45, open, hh * 0.55);
        if (r(60 + f * 9 + j) > 0.62) rect(b, '#fff', X, Y, open, hh * 0.45);
        rect(a, '#8d8573', X - 0.3, Y - 0.16, open + 0.6, 0.16);
        rect(a, '#26282a', X - 0.3, Y + 0.9, open + 0.6, 0.07);
      }
    }
    x += w;
    i++;
  }
  const A = a.getImageData(0, 0, W, H).data;
  const B = b.getImageData(0, 0, W, H).data;
  const d = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let X = 0; X < W; X++) {
      const o = (y * W + X) * 4;
      const q = ((H - 1 - y) * W + X) * 4;
      const n = 0.88 + noise[(y & 255) * NS + (X & 255)] * 0.24;
      d[o] = Math.min(255, A[q] * n);
      d[o + 1] = Math.min(255, A[q + 1] * n);
      d[o + 2] = Math.min(255, A[q + 2] * n);
      d[o + 3] = B[q];
    }
  }
  const t = finish(d, W, H, true, 4);
  t.wrapT = THREE.ClampToEdgeWrapping;
  cachedStreet = t;
  return t;
}

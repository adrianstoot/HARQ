import * as THREE from 'three';

/**
 * 1024px+ Procedural PBR Material Library with Sobel-derived Normal Maps, Roughness Maps,
 * Bump Maps, Clearcoat for polished Roman marbles, and alpha-mapped Mediterranean foliage.
 * Deterministic seeded noise — zero network failures, immediate frame-1 visual fidelity.
 */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeTileableNoise(seed: number, grid = 64) {
  const rand = mulberry32(seed);
  const g = new Float32Array(grid * grid);
  for (let i = 0; i < g.length; i++) g[i] = rand();
  return (u: number, v: number) => {
    const x = (((u * grid) % grid) + grid) % grid;
    const y = (((v * grid) % grid) + grid) % grid;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = (x0 + 1) % grid;
    const y1 = (y0 + 1) % grid;
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = g[y0 * grid + x0];
    const b = g[y0 * grid + x1];
    const c = g[y1 * grid + x0];
    const d = g[y1 * grid + x1];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}

function fbm2D(noises: Array<(u: number, v: number) => number>, u: number, v: number) {
  let val = 0;
  let amp = 0.55;
  let norm = 0;
  for (let i = 0; i < noises.length; i++) {
    val += noises[i](u, v) * amp;
    norm += amp;
    amp *= 0.5;
  }
  return val / norm;
}

function makeCanvas(size: number) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

/** Converts a scalar heightfield Float32Array [0..1] into a tangent-space normal map DataTexture. */
function heightToNormalTexture(
  height: Float32Array,
  size: number,
  strength: number,
  repeatX = 1,
  repeatY = 1,
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const sample = (x: number, y: number) => height[(((y % size) + size) % size) * size + (((x % size) + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = sample(x - 1, y);
      const hR = sample(x + 1, y);
      const hD = sample(x, y - 1);
      const hU = sample(x, y + 1);
      const nx = (hL - hR) * strength;
      const ny = (hD - hU) * strength;
      const nz = 1.0;
      const inv = 1.0 / Math.hypot(nx, ny, nz);
      const idx = (y * size + x) * 4;
      data[idx] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function finalizeCanvasTex(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildOpusTestaceum(size = 1024, repeatX = 1, repeatY = 1): THREE.MeshStandardMaterial {
  const colC = makeCanvas(size);
  const roughC = makeCanvas(size);
  const colCtx = colC.getContext('2d')!;
  const roughCtx = roughC.getContext('2d')!;
  const colImg = colCtx.createImageData(size, size);
  const rghImg = roughCtx.createImageData(size, size);
  const hgt = new Float32Array(size * size);

  const n1 = makeTileableNoise(101, 16);
  const n2 = makeTileableNoise(102, 48);
  const n3 = makeTileableNoise(103, 128);
  const rand = mulberry32(771);

  const courses = 22; // Roman flat bipedales / sesquipedales thin courses!
  const brickCols = 6;
  const courseSeed = new Float32Array(courses * brickCols * 3);
  for (let i = 0; i < courseSeed.length; i++) courseSeed[i] = rand();

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const cy = v * courses;
    const row = Math.floor(cy);
    const fy = cy - row;
    // Recessed 20 mm thick lime-pozzolana mortar bed
    const isMortarH = fy < 0.24 || fy > 0.94;
    const rowOffset = (row % 2) * 0.5 + (courseSeed[(row * 3) % courseSeed.length] - 0.5) * 0.08;

    for (let x = 0; x < size; x++) {
      const u = x / size;
      const cx = (u * brickCols + rowOffset + 10) % brickCols;
      const col = Math.floor(cx);
      const fx = cx - col;
      const bIdx = ((row % courses) * brickCols + col) * 3;
      const f = fbm2D([n1, n2, n3], u, v);
      const isMortarV = fx < 0.032 || fx > 0.975;
      const idx = y * size + x;
      const p = idx * 4;

      // Slight organic chipping at mortar-brick edge
      const chip = (n3(u * 2, v * 2) - 0.5) * 0.04;
      const inMortar = isMortarH || isMortarV || fy + chip < 0.22;

      if (inMortar) {
        // Warm pozzolana-lime mortar recessed deeply
        const base = 166 + (f - 0.5) * 38;
        colImg.data[p] = Math.min(255, Math.max(0, base + 4));
        colImg.data[p + 1] = Math.min(255, Math.max(0, base - 4));
        colImg.data[p + 2] = Math.min(255, Math.max(0, base - 16));
        colImg.data[p + 3] = 255;
        const r = Math.min(255, Math.round((0.92 + (n3(u, v) - 0.5) * 0.08) * 255));
        rghImg.data[p] = rghImg.data[p + 1] = rghImg.data[p + 2] = r;
        rghImg.data[p + 3] = 255;
        hgt[idx] = 0.16 + f * 0.12;
      } else {
        // Authentic Roman terracotta hue variation (ochre, burnt sienna, pale salmon)
        const vTone = courseSeed[bIdx];
        const vWarm = courseSeed[bIdx + 1];
        const weathering = 0.88 + 0.2 * n1(u, v * 0.5);
        const r = (156 + vTone * 54 + (f - 0.5) * 36) * weathering;
        const g = (84 + vWarm * 38 + (f - 0.5) * 24) * weathering;
        const b = (56 + vTone * 22 + (f - 0.5) * 18) * weathering;
        colImg.data[p] = Math.min(255, Math.max(0, r));
        colImg.data[p + 1] = Math.min(255, Math.max(0, g));
        colImg.data[p + 2] = Math.min(255, Math.max(0, b));
        colImg.data[p + 3] = 255;
        const rgh = Math.min(255, Math.round((0.78 + (f - 0.5) * 0.18) * 255));
        rghImg.data[p] = rghImg.data[p + 1] = rghImg.data[p + 2] = rgh;
        rghImg.data[p + 3] = 255;
        hgt[idx] = 0.72 + f * 0.24 + (courseSeed[bIdx + 2] - 0.5) * 0.08;
      }
    }
  }
  colCtx.putImageData(colImg, 0, 0);
  roughCtx.putImageData(rghImg, 0, 0);

  return new THREE.MeshStandardMaterial({
    map: finalizeCanvasTex(colC, true, repeatX, repeatY),
    normalMap: heightToNormalTexture(hgt, size, 5.2, repeatX, repeatY),
    normalScale: new THREE.Vector2(1.35, 1.35),
    roughnessMap: finalizeCanvasTex(roughC, false, repeatX, repeatY),
    roughness: 0.94,
    metalness: 0.02,
  });
}

function buildOpusCaementicium(size = 512, repeatX = 2, repeatY = 2): THREE.MeshStandardMaterial {
  const colC = makeCanvas(size);
  const roughC = makeCanvas(size);
  const colCtx = colC.getContext('2d')!;
  const roughCtx = roughC.getContext('2d')!;
  const colImg = colCtx.createImageData(size, size);
  const rghImg = roughCtx.createImageData(size, size);
  const hgt = new Float32Array(size * size);

  const n1 = makeTileableNoise(211, 20);
  const n2 = makeTileableNoise(212, 64);
  const n3 = makeTileableNoise(213, 128);
  const nPeble = makeTileableNoise(214, 36);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const f = fbm2D([n1, n2, n3], u, v);
      const peb = nPeble(u, v);
      const idx = y * size + x;
      const p = idx * 4;
      const isTuff = peb > 0.66;
      const isPumice = peb < 0.24;

      let r = 132 + (f - 0.5) * 44;
      let g = 122 + (f - 0.5) * 40;
      let b = 108 + (f - 0.5) * 34;
      let h = 0.35 + f * 0.35;
      if (isTuff) {
        r = 120 + (f - 0.5) * 30;
        g = 96 + (f - 0.5) * 24;
        b = 74 + (f - 0.5) * 20;
        h = 0.78 + f * 0.2;
      } else if (isPumice) {
        r = 166 + (f - 0.5) * 28;
        g = 158 + (f - 0.5) * 26;
        b = 142 + (f - 0.5) * 24;
        h = 0.66 + f * 0.2;
      }
      colImg.data[p] = Math.min(255, Math.max(0, r));
      colImg.data[p + 1] = Math.min(255, Math.max(0, g));
      colImg.data[p + 2] = Math.min(255, Math.max(0, b));
      colImg.data[p + 3] = 255;
      const rv = Math.round((0.88 + (n3(u, v) - 0.5) * 0.12) * 255);
      rghImg.data[p] = rghImg.data[p + 1] = rghImg.data[p + 2] = rv;
      rghImg.data[p + 3] = 255;
      hgt[idx] = h;
    }
  }
  colCtx.putImageData(colImg, 0, 0);
  roughCtx.putImageData(rghImg, 0, 0);
  return new THREE.MeshStandardMaterial({
    map: finalizeCanvasTex(colC, true, repeatX, repeatY),
    normalMap: heightToNormalTexture(hgt, size, 4.6, repeatX, repeatY),
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: finalizeCanvasTex(roughC, false, repeatX, repeatY),
    roughness: 0.96,
    metalness: 0.02,
  });
}

function buildMarbleMaterial(
  seed: number,
  baseRgb: [number, number, number],
  veinRgb: [number, number, number],
  accentRgb: [number, number, number],
  size = 1024,
  repeatX = 1,
  repeatY = 1,
  polished = true,
): THREE.MeshPhysicalMaterial {
  const colC = makeCanvas(size);
  const roughC = makeCanvas(size);
  const colCtx = colC.getContext('2d')!;
  const roughCtx = roughC.getContext('2d')!;
  const colImg = colCtx.createImageData(size, size);
  const rghImg = roughCtx.createImageData(size, size);
  const hgt = new Float32Array(size * size);

  const n1 = makeTileableNoise(seed, 8);
  const n2 = makeTileableNoise(seed + 1, 24);
  const n3 = makeTileableNoise(seed + 2, 72);
  const n4 = makeTileableNoise(seed + 3, 140);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const warp = fbm2D([n1, n2, n3], u, v);
      const band = Math.sin((u * 3.1 + v * 1.9 + warp * 2.8) * Math.PI * 2);
      const vein = Math.pow(Math.max(0, 1 - Math.abs(band)), 5.8);
      const cloud = fbm2D([n2, n3, n4], u * 1.3, v * 1.3);
      const mixA = Math.min(1, Math.max(0, cloud * 0.45));
      const idx = y * size + x;
      const p = idx * 4;

      let r = baseRgb[0] * (1 - mixA) + accentRgb[0] * mixA;
      let g = baseRgb[1] * (1 - mixA) + accentRgb[1] * mixA;
      let b = baseRgb[2] * (1 - mixA) + accentRgb[2] * mixA;

      r = r * (1 - vein * 0.72) + veinRgb[0] * vein * 0.72;
      g = g * (1 - vein * 0.72) + veinRgb[1] * vein * 0.72;
      b = b * (1 - vein * 0.72) + veinRgb[2] * vein * 0.72;

      colImg.data[p] = Math.min(255, Math.max(0, r));
      colImg.data[p + 1] = Math.min(255, Math.max(0, g));
      colImg.data[p + 2] = Math.min(255, Math.max(0, b));
      colImg.data[p + 3] = 255;

      const baseRgh = polished ? 0.24 : 0.62;
      const rv = Math.round((baseRgh + vein * 0.22 + (n4(u, v) - 0.5) * 0.08) * 255);
      rghImg.data[p] = rghImg.data[p + 1] = rghImg.data[p + 2] = Math.min(255, Math.max(12, rv));
      rghImg.data[p + 3] = 255;
      hgt[idx] = 0.7 - vein * 0.25 + cloud * 0.12;
    }
  }
  colCtx.putImageData(colImg, 0, 0);
  roughCtx.putImageData(rghImg, 0, 0);
  return new THREE.MeshPhysicalMaterial({
    map: finalizeCanvasTex(colC, true, repeatX, repeatY),
    normalMap: heightToNormalTexture(hgt, size, polished ? 1.4 : 3.2, repeatX, repeatY),
    normalScale: new THREE.Vector2(polished ? 0.45 : 0.9, polished ? 0.45 : 0.9),
    roughnessMap: finalizeCanvasTex(roughC, false, repeatX, repeatY),
    roughness: polished ? 0.34 : 0.78,
    metalness: 0.02,
    clearcoat: polished ? 0.55 : 0.0,
    clearcoatRoughness: polished ? 0.28 : 0.9,
  });
}

function buildTimberOak(size = 1024, tone: 'light' | 'aged' = 'aged', repeatX = 1, repeatY = 1): THREE.MeshStandardMaterial {
  const colC = makeCanvas(size);
  const roughC = makeCanvas(size);
  const colCtx = colC.getContext('2d')!;
  const roughCtx = roughC.getContext('2d')!;
  const colImg = colCtx.createImageData(size, size);
  const rghImg = roughCtx.createImageData(size, size);
  const hgt = new Float32Array(size * size);

  const seed = tone === 'aged' ? 401 : 451;
  const n1 = makeTileableNoise(seed, 10);
  const n2 = makeTileableNoise(seed + 1, 32);
  const n3 = makeTileableNoise(seed + 2, 128);
  const base = tone === 'aged' ? [116, 86, 56] : [148, 112, 74];
  const dark = tone === 'aged' ? [68, 46, 28] : [92, 66, 40];
  const planks = 6;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const py = v * planks;
    const pIdx = Math.floor(py);
    const fy = py - pIdx;
    const seam = fy < 0.025 || fy > 0.975;

    for (let x = 0; x < size; x++) {
      const u = x / size;
      const w = fbm2D([n1, n2], u * 0.6, v * 3.0);
      const grain = 0.5 + 0.5 * Math.sin((v * 34 + w * 4.5 + pIdx * 1.7) * Math.PI * 2);
      const fine = n3(u * 0.4, v * 6.0);
      // Wood knot
      const kx = (u - ((pIdx * 0.37 + 0.28) % 0.85)) * 6.5;
      const ky = (fy - 0.5) * 4.2;
      const kd = Math.hypot(kx, ky);
      const knot = Math.max(0, 1 - kd * 1.8);

      const mix = grain * 0.55 + fine * 0.25 + knot * 0.65;
      const idx = y * size + x;
      const p = idx * 4;
      if (seam) {
        colImg.data[p] = 28;
        colImg.data[p + 1] = 20;
        colImg.data[p + 2] = 14;
        colImg.data[p + 3] = 255;
        rghImg.data[p] = rghImg.data[p + 1] = rghImg.data[p + 2] = 240;
        rghImg.data[p + 3] = 255;
        hgt[idx] = 0.05;
      } else {
        colImg.data[p] = Math.round(base[0] * (1 - mix * 0.48) + dark[0] * mix * 0.48);
        colImg.data[p + 1] = Math.round(base[1] * (1 - mix * 0.48) + dark[1] * mix * 0.48);
        colImg.data[p + 2] = Math.round(base[2] * (1 - mix * 0.48) + dark[2] * mix * 0.48);
        colImg.data[p + 3] = 255;
        const rv = Math.round((0.76 + fine * 0.16 + knot * 0.08) * 255);
        rghImg.data[p] = rghImg.data[p + 1] = rghImg.data[p + 2] = Math.min(255, rv);
        rghImg.data[p + 3] = 255;
        hgt[idx] = 0.55 + grain * 0.24 - knot * 0.22;
      }
    }
  }
  colCtx.putImageData(colImg, 0, 0);
  roughCtx.putImageData(rghImg, 0, 0);
  return new THREE.MeshStandardMaterial({
    map: finalizeCanvasTex(colC, true, repeatX, repeatY),
    normalMap: heightToNormalTexture(hgt, size, 3.8, repeatX, repeatY),
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughnessMap: finalizeCanvasTex(roughC, false, repeatX, repeatY),
    roughness: 0.88,
    metalness: 0.02,
  });
}

function buildHempRope(size = 256): THREE.MeshStandardMaterial {
  const colC = makeCanvas(size);
  const ctx = colC.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const hgt = new Float32Array(size * size);
  const n1 = makeTileableNoise(511, 32);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const braid = 0.5 + 0.5 * Math.sin((u * 6 + v * 10) * Math.PI * 2);
      const fiber = n1(u * 4, v * 2);
      const idx = y * size + x;
      const p = idx * 4;
      const vTone = 0.72 + braid * 0.28 + (fiber - 0.5) * 0.2;
      img.data[p] = Math.min(255, Math.round(182 * vTone));
      img.data[p + 1] = Math.min(255, Math.round(150 * vTone));
      img.data[p + 2] = Math.min(255, Math.round(106 * vTone));
      img.data[p + 3] = 255;
      hgt[idx] = braid * 0.8 + fiber * 0.2;
    }
  }
  ctx.putImageData(img, 0, 0);
  return new THREE.MeshStandardMaterial({
    map: finalizeCanvasTex(colC, true, 12, 1),
    normalMap: heightToNormalTexture(hgt, size, 4.4, 12, 1),
    roughness: 0.96,
    metalness: 0.0,
  });
}

/** Compacted Campus Martius earth with dust, cart ruts, scattered gravel & slight damp patches (NO flat green plane!). */
function buildCampusEarth(size = 1024, repeatX = 16, repeatY = 16): THREE.MeshStandardMaterial {
  const colC = makeCanvas(size);
  const roughC = makeCanvas(size);
  const colCtx = colC.getContext('2d')!;
  const roughCtx = roughC.getContext('2d')!;
  const colImg = colCtx.createImageData(size, size);
  const rghImg = roughCtx.createImageData(size, size);
  const hgt = new Float32Array(size * size);

  const n1 = makeTileableNoise(601, 12);
  const n2 = makeTileableNoise(602, 42);
  const n3 = makeTileableNoise(603, 128);
  const nGravel = makeTileableNoise(604, 96);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const f = fbm2D([n1, n2, n3], u, v);
      const grav = nGravel(u, v) > 0.72 ? 0.25 : 0;
      // Subtle parallel wagon wheel rut bands
      const rut = Math.exp(-Math.pow((u - 0.34) * 24, 2)) + Math.exp(-Math.pow((u - 0.66) * 24, 2));
      const idx = y * size + x;
      const p = idx * 4;
      const damp = rut * (n1(u, v) > 0.52 ? 0.22 : 0.08);
      const r = (158 + (f - 0.5) * 48 + grav * 26) * (1 - damp);
      const g = (132 + (f - 0.5) * 40 + grav * 20) * (1 - damp * 1.04);
      const b = (98 + (f - 0.5) * 32 + grav * 16) * (1 - damp * 1.1);
      colImg.data[p] = Math.min(255, Math.max(0, r));
      colImg.data[p + 1] = Math.min(255, Math.max(0, g));
      colImg.data[p + 2] = Math.min(255, Math.max(0, b));
      colImg.data[p + 3] = 255;
      const rgh = Math.round((0.92 - damp * 0.42 + (n3(u, v) - 0.5) * 0.08) * 255);
      rghImg.data[p] = rghImg.data[p + 1] = rghImg.data[p + 2] = Math.min(255, Math.max(85, rgh));
      rghImg.data[p + 3] = 255;
      hgt[idx] = 0.52 + f * 0.28 + grav * 0.35 - rut * 0.25;
    }
  }
  colCtx.putImageData(colImg, 0, 0);
  roughCtx.putImageData(rghImg, 0, 0);
  return new THREE.MeshStandardMaterial({
    map: finalizeCanvasTex(colC, true, repeatX, repeatY),
    normalMap: heightToNormalTexture(hgt, size, 3.8, repeatX, repeatY),
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughnessMap: finalizeCanvasTex(roughC, false, repeatX, repeatY),
    roughness: 0.94,
    metalness: 0.01,
  });
}

function buildCobblestone(size = 512, repeatX = 12, repeatY = 12): THREE.MeshStandardMaterial {
  const colC = makeCanvas(size);
  const colCtx = colC.getContext('2d')!;
  const colImg = colCtx.createImageData(size, size);
  const hgt = new Float32Array(size * size);
  const n1 = makeTileableNoise(701, 24);
  const n2 = makeTileableNoise(702, 72);
  const rows = 10;
  const cols = 7;
  const rand = mulberry32(703);
  const tone = new Float32Array(rows * cols);
  for (let i = 0; i < tone.length; i++) tone[i] = rand();

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const ry = v * rows;
    const r = Math.floor(ry);
    const fy = ry - r;
    const off = (r % 2) * 0.5;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const cx = (u * cols + off) % cols;
      const c = Math.floor(cx);
      const fx = cx - c;
      const joint = fx < 0.06 || fx > 0.94 || fy < 0.08 || fy > 0.92;
      const f = fbm2D([n1, n2], u, v);
      const idx = y * size + x;
      const p = idx * 4;
      if (joint) {
        colImg.data[p] = 104;
        colImg.data[p + 1] = 94;
        colImg.data[p + 2] = 78;
        colImg.data[p + 3] = 255;
        hgt[idx] = 0.14;
      } else {
        const t = tone[r * cols + c];
        const base = 160 + (t - 0.5) * 44 + (f - 0.5) * 28;
        colImg.data[p] = Math.min(255, base + 12);
        colImg.data[p + 1] = Math.min(255, base + 3);
        colImg.data[p + 2] = Math.min(255, base - 12);
        colImg.data[p + 3] = 255;
        hgt[idx] = 0.72 + f * 0.2;
      }
    }
  }
  colCtx.putImageData(colImg, 0, 0);
  return new THREE.MeshStandardMaterial({
    map: finalizeCanvasTex(colC, true, repeatX, repeatY),
    normalMap: heightToNormalTexture(hgt, size, 4.2, repeatX, repeatY),
    roughness: 0.84,
    metalness: 0.04,
  });
}

function buildTerracottaTiles(size = 512, repeatX = 4, repeatY = 3): THREE.MeshStandardMaterial {
  const colC = makeCanvas(size);
  const ctx = colC.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const hgt = new Float32Array(size * size);
  const n1 = makeTileableNoise(801, 24);
  const cols = 10;
  const rows = 5;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    const fy = (v * rows) % 1;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const fx = (u * cols) % 1;
      const ridge = Math.sin(fx * Math.PI);
      const lip = fy < 0.12 ? -0.35 : 0;
      const f = n1(u, v);
      const idx = y * size + x;
      const p = idx * 4;
      const shade = 0.72 + ridge * 0.28 + (f - 0.5) * 0.2 + lip * 0.3;
      img.data[p] = Math.min(255, Math.max(0, 176 * shade));
      img.data[p + 1] = Math.min(255, Math.max(0, 92 * shade));
      img.data[p + 2] = Math.min(255, Math.max(0, 62 * shade));
      img.data[p + 3] = 255;
      hgt[idx] = Math.max(0, ridge * 0.8 + lip + f * 0.1);
    }
  }
  ctx.putImageData(img, 0, 0);
  return new THREE.MeshStandardMaterial({
    map: finalizeCanvasTex(colC, true, repeatX, repeatY),
    normalMap: heightToNormalTexture(hgt, size, 4.8, repeatX, repeatY),
    roughness: 0.82,
    metalness: 0.02,
  });
}

function buildFoliageCardTexture(kind: 'pine' | 'cypress'): THREE.CanvasTexture {
  const size = 256;
  const c = makeCanvas(size);
  const ctx = c.getContext('2d')!;
  const rand = mulberry32(kind === 'pine' ? 911 : 922);
  ctx.clearRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;
  const sprays = kind === 'pine' ? 28 : 34;

  for (let s = 0; s < sprays; s++) {
    const ang = (s / sprays) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    const rad = kind === 'pine' ? 54 + rand() * 58 : 32 + rand() * 68;
    const bx = cx + Math.cos(ang) * rad * 0.55;
    const by = cy + Math.sin(ang) * rad * (kind === 'pine' ? 0.38 : 0.72);
    const needles = kind === 'pine' ? 18 : 14;
    for (let i = 0; i < needles; i++) {
      const a = ang + (rand() - 0.5) * 1.45;
      const len = 18 + rand() * 34;
      const g = kind === 'pine' ? 76 + Math.floor(rand() * 44) : 56 + Math.floor(rand() * 34);
      const r = kind === 'pine' ? 42 + Math.floor(rand() * 28) : 34 + Math.floor(rand() * 22);
      const b = 26 + Math.floor(rand() * 20);
      ctx.strokeStyle = `rgba(${r},${g},${b},0.96)`;
      ctx.lineWidth = kind === 'pine' ? 2.4 + rand() * 1.6 : 3.2 + rand() * 2.0;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export interface BuilderMaterials {
  opusTestaceum: THREE.MeshStandardMaterial;
  opusTestaceumFine: THREE.MeshStandardMaterial;
  opusCaementicium: THREE.MeshStandardMaterial;
  travertine: THREE.MeshPhysicalMaterial;
  gialloAntico: THREE.MeshPhysicalMaterial;
  porphyry: THREE.MeshPhysicalMaterial;
  pavonazzetto: THREE.MeshPhysicalMaterial;
  graniteGrey: THREE.MeshStandardMaterial;
  timberAged: THREE.MeshStandardMaterial;
  timberFresh: THREE.MeshStandardMaterial;
  hempRope: THREE.MeshStandardMaterial;
  campusEarth: THREE.MeshStandardMaterial;
  cobblestone: THREE.MeshStandardMaterial;
  terracottaTile: THREE.MeshStandardMaterial;
  bronzeAged: THREE.MeshStandardMaterial;
  ironForged: THREE.MeshStandardMaterial;
  linenAwning: THREE.MeshStandardMaterial;
  wetMortar: THREE.MeshStandardMaterial;
  plasterRoman: THREE.MeshStandardMaterial;
  pineFoliage: THREE.MeshStandardMaterial;
  cypressFoliage: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  skin: THREE.MeshStandardMaterial;
  steelTool: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createBuilderMaterials(): BuilderMaterials {
  const opusTestaceum = buildOpusTestaceum(1024, 3, 2);
  const opusTestaceumFine = buildOpusTestaceum(512, 1, 1);
  const opusCaementicium = buildOpusCaementicium(512, 3, 3);
  const travertine = buildMarbleMaterial(301, [224, 210, 186], [166, 146, 118], [202, 184, 156], 512, 2, 2, false);
  const gialloAntico = buildMarbleMaterial(311, [218, 178, 108], [134, 82, 42], [238, 210, 148], 1024, 1, 1, true);
  const porphyry = buildMarbleMaterial(321, [104, 42, 50], [164, 118, 120], [72, 28, 34], 512, 1, 1, true);
  const pavonazzetto = buildMarbleMaterial(331, [232, 226, 216], [96, 86, 102], [204, 198, 190], 512, 1, 1, true);
  const graniteGrey = new THREE.MeshStandardMaterial({
    color: 0xa4a29c,
    roughness: 0.56,
    metalness: 0.08,
    normalMap: opusCaementicium.normalMap,
    normalScale: new THREE.Vector2(0.28, 0.28),
  });
  const timberAged = buildTimberOak(512, 'aged', 2, 1);
  const timberFresh = buildTimberOak(512, 'light', 2, 1);
  const hempRope = buildHempRope(256);
  const campusEarth = buildCampusEarth(1024, 18, 18);
  const cobblestone = buildCobblestone(512, 14, 10);
  const terracottaTile = buildTerracottaTiles(512, 4, 3);
  const bronzeAged = new THREE.MeshStandardMaterial({ color: 0x8e6b3a, roughness: 0.34, metalness: 0.86 });
  const ironForged = new THREE.MeshStandardMaterial({ color: 0x454341, roughness: 0.46, metalness: 0.84 });
  const steelTool = new THREE.MeshStandardMaterial({ color: 0xb7bcc2, roughness: 0.26, metalness: 0.92 });
  const linenAwning = new THREE.MeshStandardMaterial({ color: 0xdfd3ba, roughness: 0.96, metalness: 0.0, side: THREE.DoubleSide });
  const wetMortar = new THREE.MeshStandardMaterial({
    color: 0x9b9589,
    roughness: 0.72,
    metalness: 0.04,
    normalMap: opusCaementicium.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
  });
  const plasterRoman = new THREE.MeshStandardMaterial({
    color: 0xdcccb2,
    roughness: 0.88,
    metalness: 0.01,
    normalMap: opusCaementicium.normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
  });
  const pineTex = buildFoliageCardTexture('pine');
  const pineFoliage = new THREE.MeshStandardMaterial({
    map: pineTex,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.92,
    metalness: 0.0,
  });
  const cypressTex = buildFoliageCardTexture('cypress');
  const cypressFoliage = new THREE.MeshStandardMaterial({
    map: cypressTex,
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.94,
    metalness: 0.0,
  });
  const bark = new THREE.MeshStandardMaterial({
    color: 0x5d4633,
    roughness: 0.96,
    normalMap: timberAged.normalMap,
    normalScale: new THREE.Vector2(1.2, 1.2),
  });
  const skin = new THREE.MeshStandardMaterial({ color: 0xd29f78, roughness: 0.62, metalness: 0.02 });

  const all: THREE.Material[] = [
    opusTestaceum, opusTestaceumFine, opusCaementicium, travertine, gialloAntico,
    porphyry, pavonazzetto, graniteGrey, timberAged, timberFresh, hempRope,
    campusEarth, cobblestone, terracottaTile, bronzeAged, ironForged, steelTool,
    linenAwning, wetMortar, plasterRoman, pineFoliage, cypressFoliage, bark, skin,
  ];

  return {
    opusTestaceum, opusTestaceumFine, opusCaementicium, travertine, gialloAntico,
    porphyry, pavonazzetto, graniteGrey, timberAged, timberFresh, hempRope,
    campusEarth, cobblestone, terracottaTile, bronzeAged, ironForged, steelTool,
    linenAwning, wetMortar, plasterRoman, pineFoliage, cypressFoliage, bark, skin,
    dispose() {
      const disposedTex = new Set<THREE.Texture>();
      for (const m of all) {
        const sm = m as THREE.MeshStandardMaterial;
        for (const k of ['map', 'normalMap', 'roughnessMap', 'bumpMap'] as const) {
          const t = sm[k];
          if (t && !disposedTex.has(t)) {
            t.dispose();
            disposedTex.add(t);
          }
        }
        m.dispose();
      }
    },
  };
}

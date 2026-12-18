import * as THREE from 'three';

/* ═══════════════════ HARQ · CONSTRUCTION LAB · PROCEDURAL PBR TEXTURE ENGINE ═══════════════════
 * Generates cached 512x512 seamless diffuse, bump, and roughness CanvasTextures for every
 * architectural material (granite, limestone, marble, wood, CLT, brick, board-formed concrete,
 * brushed steel, forged iron, hammered bronze, braided rope, sand, historic woven textiles).
 * Zero external network calls; crisp anisotropic filtering.
 */

export interface PBRTexSet {
  map: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
}

type TexKey =
  | 'granite'
  | 'limestone'
  | 'stone'
  | 'stoneDark'
  | 'marble'
  | 'wood'
  | 'woodDark'
  | 'woodLight'
  | 'clt'
  | 'brick'
  | 'brickDark'
  | 'clay'
  | 'concrete'
  | 'steel'
  | 'iron'
  | 'bronze'
  | 'copper'
  | 'gold'
  | 'rope'
  | 'sand'
  | 'sandWet'
  | 'plaster'
  | 'cloth'
  | 'clothDark'
  | 'ground';

const cache = new Map<TexKey, PBRTexSet>();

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

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function toTexture(canvas: HTMLCanvasElement, repeatX = 2, repeatY = 2, isColor = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildGranite(): PBRTexSet {
  const N = 512;
  const rng = mulberry32(101);
  const [c, ctx] = makeCanvas(N);
  const [b, bctx] = makeCanvas(N);

  ctx.fillStyle = '#9a6b5e';
  ctx.fillRect(0, 0, N, N);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, N, N);

  // Mineral crystal mottling (pink orthoclase, white quartz, black biotite)
  const palette = ['#b88374', '#7e5348', '#d4b8a8', '#3c2c28', '#a87668', '#523b34', '#cfb0a0'];
  for (let i = 0; i < 16000; i++) {
    const x = rng() * N;
    const y = rng() * N;
    const r = 1 + rng() * 3.8;
    ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
    ctx.globalAlpha = 0.32 + rng() * 0.45;
    ctx.fillRect(x, y, r, r * (0.7 + rng() * 0.6));

    const bv = Math.floor(70 + rng() * 115);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.globalAlpha = 0.45;
    bctx.fillRect(x, y, r, r);
  }
  // Subtle quarry strata cracks
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#33201b';
  bctx.globalAlpha = 0.35;
  bctx.strokeStyle = '#202020';
  for (let i = 0; i < 18; i++) {
    let px = rng() * N;
    let py = rng() * N;
    ctx.lineWidth = 1 + rng() * 1.5;
    bctx.lineWidth = 2;
    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(px, py);
    bctx.moveTo(px, py);
    for (let s = 0; s < 6; s++) {
      px += (rng() - 0.5) * 90;
      py += (rng() - 0.3) * 45;
      ctx.lineTo(px, py);
      bctx.lineTo(px, py);
    }
    ctx.stroke();
    bctx.stroke();
  }
  return { map: toTexture(c, 2, 2, true), bumpMap: toTexture(b, 2, 2, false) };
}

function buildStone(baseHex: string, veinHex: string, darkHex: string, seed: number, coursed = true): PBRTexSet {
  const N = 512;
  const rng = mulberry32(seed);
  const [c, ctx] = makeCanvas(N);
  const [b, bctx] = makeCanvas(N);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, N, N);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, N, N);

  // Fine mineral grain & warm sedimentary bands
  for (let y = 0; y < N; y += 3) {
    ctx.fillStyle = rng() > 0.5 ? veinHex : darkHex;
    ctx.globalAlpha = 0.04 + rng() * 0.06;
    ctx.fillRect(0, y, N, 2 + rng() * 4);
  }
  for (let i = 0; i < 9500; i++) {
    const x = rng() * N;
    const y = rng() * N;
    const sz = 1 + rng() * 3.2;
    ctx.fillStyle = rng() > 0.45 ? veinHex : darkHex;
    ctx.globalAlpha = 0.14 + rng() * 0.22;
    ctx.fillRect(x, y, sz, sz);
    const bv = Math.floor(105 + (rng() - 0.5) * 90);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.globalAlpha = 0.4;
    bctx.fillRect(x, y, sz, sz);
  }

  // Dressed ashlar masonry joints & subtle chisel marks
  if (coursed) {
    const rows = 4;
    const rh = N / rows;
    ctx.globalAlpha = 0.32;
    bctx.globalAlpha = 0.72;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      // slight tint variation per block
      const cols = 2;
      const cw = N / cols;
      const shift = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const bx = col * cw + shift;
        ctx.fillStyle = rng() > 0.5 ? veinHex : darkHex;
        ctx.globalAlpha = 0.07;
        ctx.fillRect(bx + 2, y + 2, cw - 4, rh - 4);
        // subtle diagonal chisel tooling
        ctx.strokeStyle = darkHex;
        ctx.globalAlpha = 0.05;
        ctx.lineWidth = 1;
        for (let k = 0; k < 14; k++) {
          const sx = bx + rng() * cw;
          const sy = y + rng() * rh;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + 10, sy + 7);
          ctx.stroke();
        }
        // mortar seam
        ctx.fillStyle = darkHex;
        ctx.globalAlpha = 0.34;
        ctx.fillRect(bx, y, 2.5, rh);
        bctx.fillStyle = '#242424';
        bctx.fillRect(bx, y, 3, rh);
      }
      ctx.fillStyle = darkHex;
      ctx.globalAlpha = 0.36;
      ctx.fillRect(0, y, N, 2.5);
      bctx.fillStyle = '#242424';
      bctx.fillRect(0, y, N, 3);
    }
  }
  return { map: toTexture(c, 2, 2, true), bumpMap: toTexture(b, 2, 2, false) };
}

function buildMarble(): PBRTexSet {
  const N = 512;
  const rng = mulberry32(303);
  const [c, ctx] = makeCanvas(N);
  const [b, bctx] = makeCanvas(N);

  ctx.fillStyle = '#efe9de';
  ctx.fillRect(0, 0, N, N);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, N, N);

  // Warm Pentelic golden-grey crystalline veins
  for (let i = 0; i < 34; i++) {
    let x = rng() * N;
    let y = 0;
    ctx.strokeStyle = i % 3 === 0 ? '#cbb89d' : '#b7b3ac';
    ctx.globalAlpha = 0.08 + rng() * 0.14;
    ctx.lineWidth = 0.8 + rng() * 3.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += (rng() - 0.45) * 48;
      y += N / 12;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Fine crystalline sparkle
  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#ffffff' : '#d8d0c2';
    ctx.globalAlpha = 0.14;
    ctx.fillRect(rng() * N, rng() * N, 1.5, 1.5);
  }
  return { map: toTexture(c, 2, 2, true), bumpMap: toTexture(b, 2, 2, false) };
}

function buildWood(baseHex: string, grainHex: string, lightHex: string, seed: number, isClt = false): PBRTexSet {
  const N = 512;
  const rng = mulberry32(seed);
  const [c, ctx] = makeCanvas(N);
  const [b, bctx] = makeCanvas(N);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, N, N);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, N, N);

  const strips = isClt ? 6 : 4;
  const sw = N / strips;
  for (let s = 0; s < strips; s++) {
    const sy = s * sw;
    ctx.fillStyle = s % 2 === 0 ? baseHex : lightHex;
    ctx.globalAlpha = isClt ? 0.35 : 0.14;
    ctx.fillRect(0, sy, N, sw);
    // wood fibers
    for (let i = 0; i < 220; i++) {
      const y = sy + rng() * sw;
      ctx.strokeStyle = rng() > 0.35 ? grainHex : lightHex;
      ctx.globalAlpha = 0.12 + rng() * 0.22;
      ctx.lineWidth = 0.8 + rng() * 2.2;
      ctx.beginPath();
      const wave = (rng() - 0.5) * 14;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(N * 0.33, y + wave, N * 0.66, y - wave, N, y);
      ctx.stroke();

      bctx.strokeStyle = rng() > 0.5 ? '#a8a8a8' : '#585858';
      bctx.globalAlpha = 0.35;
      bctx.lineWidth = 1.2;
      bctx.beginPath();
      bctx.moveTo(0, y);
      bctx.lineTo(N, y);
      bctx.stroke();
    }
    // plank seam
    ctx.fillStyle = grainHex;
    ctx.globalAlpha = isClt ? 0.45 : 0.25;
    ctx.fillRect(0, sy, N, 2);
    bctx.fillStyle = '#2a2a2a';
    bctx.globalAlpha = 0.7;
    bctx.fillRect(0, sy, N, 2.5);
  }
  // Subtle knots
  for (let k = 0; k < (isClt ? 3 : 5); k++) {
    const kx = rng() * N;
    const ky = rng() * N;
    ctx.fillStyle = grainHex;
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    ctx.ellipse(kx, ky, 14 + rng() * 10, 5 + rng() * 4, (rng() - 0.5) * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  return { map: toTexture(c, 2, 2, true), bumpMap: toTexture(b, 2, 2, false) };
}

function buildBrick(baseHex: string, darkHex: string, mortarHex: string, seed: number): PBRTexSet {
  const N = 512;
  const rng = mulberry32(seed);
  const [c, ctx] = makeCanvas(N);
  const [b, bctx] = makeCanvas(N);

  ctx.fillStyle = mortarHex;
  ctx.fillRect(0, 0, N, N);
  bctx.fillStyle = '#303030';
  bctx.fillRect(0, 0, N, N);

  const rows = 10;
  const cols = 4;
  const rh = N / rows;
  const cw = N / cols;
  const gap = 5;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset + gap / 2;
      const y = r * rh + gap / 2;
      const bw = cw - gap;
      const bh = rh - gap;
      ctx.fillStyle = baseHex;
      ctx.globalAlpha = 1;
      ctx.fillRect(x, y, bw, bh);
      // kilning shade variation
      ctx.fillStyle = rng() > 0.5 ? darkHex : '#d47c54';
      ctx.globalAlpha = 0.08 + rng() * 0.2;
      ctx.fillRect(x, y, bw, bh);

      bctx.fillStyle = '#c8c8c8';
      bctx.globalAlpha = 1;
      bctx.fillRect(x, y, bw, bh);
      // rough clay pores
      for (let p = 0; p < 24; p++) {
        bctx.fillStyle = '#7a7a7a';
        bctx.fillRect(x + rng() * bw, y + rng() * bh, 2.5, 2.5);
      }
    }
  }
  return { map: toTexture(c, 2.5, 2.5, true), bumpMap: toTexture(b, 2.5, 2.5, false) };
}

function buildConcrete(): PBRTexSet {
  const N = 512;
  const rng = mulberry32(505);
  const [c, ctx] = makeCanvas(N);
  const [b, bctx] = makeCanvas(N);

  ctx.fillStyle = '#9f9d95';
  ctx.fillRect(0, 0, N, N);
  bctx.fillStyle = '#858585';
  bctx.fillRect(0, 0, N, N);

  // Architectural board-formed plank impressions
  const boards = 8;
  const bh = N / boards;
  for (let i = 0; i < boards; i++) {
    const y = i * bh;
    ctx.fillStyle = i % 2 === 0 ? '#a9a69e' : '#939188';
    ctx.globalAlpha = 0.28;
    ctx.fillRect(0, y, N, bh);
    ctx.fillStyle = '#5e5d58';
    ctx.globalAlpha = 0.3;
    ctx.fillRect(0, y, N, 1.8);
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, y, N, 2);
  }
  // Fine cement aggregate speckles & curing clouds
  for (let i = 0; i < 12000; i++) {
    const x = rng() * N;
    const y = rng() * N;
    const sz = 1 + rng() * 2.5;
    ctx.fillStyle = rng() > 0.5 ? '#c4c1b8' : '#6c6a63';
    ctx.globalAlpha = 0.16 + rng() * 0.14;
    ctx.fillRect(x, y, sz, sz);
    const bv = Math.floor(95 + rng() * 65);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.globalAlpha = 0.4;
    bctx.fillRect(x, y, sz, sz);
  }
  // Formwork tie-rod cone holes (signature architectural concrete detail!)
  const holes = [[128, 128], [384, 128], [128, 384], [384, 384]];
  for (const [hx, hy] of holes) {
    ctx.fillStyle = '#52514c';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
    ctx.fill();
    bctx.fillStyle = '#181818';
    bctx.beginPath();
    bctx.arc(hx, hy, 6, 0, Math.PI * 2);
    bctx.fill();
  }
  return { map: toTexture(c, 2, 2, true), bumpMap: toTexture(b, 2, 2, false) };
}

function buildMetal(baseHex: string, hiHex: string, darkHex: string, seed: number, hammered = false): PBRTexSet {
  const N = 512;
  const rng = mulberry32(seed);
  const [c, ctx] = makeCanvas(N);
  const [b, bctx] = makeCanvas(N);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, N, N);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, N, N);

  if (hammered) {
    // Forged bronze / hammered iron dimples
    for (let i = 0; i < 900; i++) {
      const x = rng() * N;
      const y = rng() * N;
      const r = 4 + rng() * 14;
      const g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, 1, x, y, r);
      g.addColorStop(0, hiHex);
      g.addColorStop(1, darkHex);
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.16;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = rng() > 0.5 ? '#9e9e9e' : '#646464';
      bctx.globalAlpha = 0.28;
      bctx.beginPath();
      bctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      bctx.fill();
    }
  } else {
    // Directional brushed rolled steel micro-scratches & mill scale
    for (let i = 0; i < 1800; i++) {
      const y = rng() * N;
      const x = rng() * N;
      const len = 30 + rng() * 140;
      ctx.strokeStyle = rng() > 0.45 ? hiHex : darkHex;
      ctx.globalAlpha = 0.1 + rng() * 0.14;
      ctx.lineWidth = 0.8 + rng() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y + (rng() - 0.5) * 2);
      ctx.stroke();

      bctx.strokeStyle = rng() > 0.5 ? '#9a9a9a' : '#686868';
      bctx.globalAlpha = 0.35;
      bctx.beginPath();
      bctx.moveTo(x, y);
      bctx.lineTo(x + len, y);
      bctx.stroke();
    }
  }
  return { map: toTexture(c, 2, 2, true), bumpMap: toTexture(b, 2, 2, false) };
}

function buildRope(): PBRTexSet {
  const N = 256;
  const [c, ctx] = makeCanvas(N);
  const [b, bctx] = makeCanvas(N);
  ctx.fillStyle = '#bca378';
  ctx.fillRect(0, 0, N, N);
  bctx.fillStyle = '#707070';
  bctx.fillRect(0, 0, N, N);
  for (let i = -N; i < N * 2; i += 14) {
    ctx.strokeStyle = '#7e6642';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + N, N);
    ctx.stroke();
    ctx.strokeStyle = '#dfd0b0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(i + 5, 0);
    ctx.lineTo(i + N + 5, N);
    ctx.stroke();

    bctx.strokeStyle = '#e0e0e0';
    bctx.lineWidth = 6;
    bctx.beginPath();
    bctx.moveTo(i + 5, 0);
    bctx.lineTo(i + N + 5, N);
    bctx.stroke();
  }
  return { map: toTexture(c, 1, 6, true), bumpMap: toTexture(b, 1, 6, false) };
}

function buildSand(wet: boolean): PBRTexSet {
  const N = 512;
  const rng = mulberry32(wet ? 809 : 808);
  const [c, ctx] = makeCanvas(N);
  const [b, bctx] = makeCanvas(N);
  ctx.fillStyle = wet ? '#9c7c52' : '#d6bb89';
  ctx.fillRect(0, 0, N, N);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, N, N);
  // wind ripples
  for (let y = 0; y < N; y += 24) {
    ctx.strokeStyle = wet ? '#7d603b' : '#bfa16c';
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(N * 0.35, y + 6, N * 0.7, y - 6, N, y);
    ctx.stroke();
    bctx.strokeStyle = '#a8a8a8';
    bctx.globalAlpha = 0.45;
    bctx.lineWidth = 7;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.bezierCurveTo(N * 0.35, y + 6, N * 0.7, y - 6, N, y);
    bctx.stroke();
  }
  for (let i = 0; i < 14000; i++) {
    const x = rng() * N;
    const y = rng() * N;
    ctx.fillStyle = rng() > 0.5 ? (wet ? '#b69468' : '#edd6a7') : (wet ? '#6d5232' : '#ad8f5b');
    ctx.globalAlpha = 0.28;
    ctx.fillRect(x, y, 2, 2);
  }
  return { map: toTexture(c, 3, 3, true), bumpMap: toTexture(b, 3, 3, false) };
}

function buildFabric(baseHex: string, weaveHex: string, seed: number): PBRTexSet {
  const N = 256;
  const rng = mulberry32(seed);
  const [c, ctx] = makeCanvas(N);
  const [b, bctx] = makeCanvas(N);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, N, N);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, N, N);
  ctx.fillStyle = weaveHex;
  bctx.fillStyle = '#9c9c9c';
  for (let i = 0; i < N; i += 4) {
    ctx.globalAlpha = 0.14;
    ctx.fillRect(i, 0, 1.5, N);
    ctx.fillRect(0, i, N, 1.5);
    bctx.globalAlpha = 0.32;
    bctx.fillRect(i, 0, 2, N);
    bctx.fillRect(0, i, N, 2);
  }
  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#ffffff' : '#000000';
    ctx.globalAlpha = 0.04;
    ctx.fillRect(rng() * N, rng() * N, 3, 3);
  }
  return { map: toTexture(c, 3, 3, true), bumpMap: toTexture(b, 3, 3, false) };
}

function buildGround(): PBRTexSet {
  const N = 512;
  const rng = mulberry32(999);
  const [c, ctx] = makeCanvas(N);
  const [b, bctx] = makeCanvas(N);
  ctx.fillStyle = '#202229';
  ctx.fillRect(0, 0, N, N);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, N, N);
  for (let i = 0; i < 10000; i++) {
    const x = rng() * N;
    const y = rng() * N;
    ctx.fillStyle = rng() > 0.5 ? '#2d303a' : '#15171d';
    ctx.globalAlpha = 0.25;
    ctx.fillRect(x, y, 2.5, 2.5);
    const bv = Math.floor(105 + rng() * 45);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, y, 2.5, 2.5);
  }
  return { map: toTexture(c, 4, 4, true), bumpMap: toTexture(b, 4, 4, false) };
}

export function getPBRTextures(key: TexKey): PBRTexSet {
  const hit = cache.get(key);
  if (hit) return hit;

  let set: PBRTexSet;
  switch (key) {
    case 'granite': set = buildGranite(); break;
    case 'limestone': set = buildStone('#dfd1b2', '#efe4ca', '#a89673', 201, true); break;
    case 'stone': set = buildStone('#bdb19c', '#d4cab6', '#7e7463', 202, true); break;
    case 'stoneDark': set = buildStone('#6e665c', '#887f73', '#423d36', 203, false); break;
    case 'marble': set = buildMarble(); break;
    case 'wood': set = buildWood('#8d5c34', '#4e2f16', '#b8834d', 401, false); break;
    case 'woodDark': set = buildWood('#5a3920', '#2d1a0c', '#7a5130', 402, false); break;
    case 'woodLight': set = buildWood('#c99d65', '#8c6438', '#e0ba84', 403, false); break;
    case 'clt': set = buildWood('#dab77f', '#a67f48', '#ecd1a1', 404, true); break;
    case 'brick': set = buildBrick('#b75c3e', '#863c24', '#c9baa0', 601); break;
    case 'brickDark': set = buildBrick('#8e432d', '#5c2617', '#9c8f7d', 602); break;
    case 'clay': set = buildStone('#a3714d', '#be8c66', '#6d472c', 603, false); break;
    case 'concrete': set = buildConcrete(); break;
    case 'steel': set = buildMetal('#9ba5b0', '#d0d8e2', '#5b636e', 701, false); break;
    case 'iron': set = buildMetal('#4d5159', '#757b86', '#282a30', 702, true); break;
    case 'bronze': set = buildMetal('#b37c3b', '#e2b26e', '#69441a', 703, true); break;
    case 'copper': set = buildMetal('#c76e41', '#f09f70', '#78381b', 704, true); break;
    case 'gold': set = buildMetal('#e3b85b', '#fff0b2', '#9c7322', 705, false); break;
    case 'rope': set = buildRope(); break;
    case 'sand': set = buildSand(false); break;
    case 'sandWet': set = buildSand(true); break;
    case 'plaster': set = buildStone('#f0e9dc', '#fbf7ef', '#cfc5b4', 810, false); break;
    case 'cloth': set = buildFabric('#e7dcc4', '#c5b597', 901); break;
    case 'clothDark': set = buildFabric('#3f4956', '#252c36', 902); break;
    case 'ground': set = buildGround(); break;
  }
  cache.set(key, set);
  return set;
}

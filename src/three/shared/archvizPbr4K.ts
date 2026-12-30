import * as THREE from 'three';

/**
 * High-Resolution ArchViz Pro Procedural PBR Library (1024px–2048px, Sobel Tangent Normal + Roughness)
 * Designed for HARQ Level-1 Mandatory 3D Studios (Mies, Zumthor, Rossi, Le Corbusier, Loos, Siza, Koolhaas).
 * Zero external image URLs; deterministic seeded synthesis; GPU-anisotropic filtered.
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

function makeTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 12;
  tex.needsUpdate = true;
  return tex;
}

/** Synthesize crisp tangent-space Normal Map from a greyscale height canvas (Sobel 3x3). */
function heightToNormal(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  repeatX = 1,
  repeatY = 1,
): THREE.DataTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d')!.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);
  const at = (x: number, y: number) =>
    src[((((y % h) + h) % h) * w + (((x % w) + w) % w)) * 4] / 255;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = at(x - 1, y - 1);
      const t = at(x, y - 1);
      const tr = at(x + 1, y - 1);
      const l = at(x - 1, y);
      const r = at(x + 1, y);
      const bl = at(x - 1, y + 1);
      const b = at(x, y + 1);
      const br = at(x + 1, y + 1);
      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength * 0.25;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength * 0.25;
      const inv = 1 / Math.hypot(dx, dy, 1);
      const i = (y * w + x) * 4;
      out[i] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
      out[i + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
      out[i + 2] = Math.round((inv * 0.5 + 0.5) * 255);
      out[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 12;
  tex.needsUpdate = true;
  return tex;
}

/** Mies Graphite-Black Painted Structural Steel (satin rolled-steel micro-grain + HDR sheen). */
export function pbrMiesSteel(opts: {
  color?: string;
  repeatX?: number;
  repeatY?: number;
  roughness?: number;
  metalness?: number;
  seed?: number;
} = {}): THREE.MeshStandardMaterial {
  const {
    color = '#22262b',
    repeatX = 2,
    repeatY = 2,
    roughness = 0.36,
    metalness = 0.62,
    seed = 701,
  } = opts;
  const rnd = mulberry32(seed);
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const h = document.createElement('canvas'); h.width = S; h.height = S;
  const hCtx = h.getContext('2d')!;

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, S, S);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, S, S);

  // Subtle brushed rolling mill streaks + paint stipple
  for (let i = 0; i < 420; i++) {
    const y = rnd() * S;
    const a = 0.018 + rnd() * 0.032;
    const light = rnd() > 0.5;
    ctx.fillStyle = light ? `rgba(210,220,235,${a})` : `rgba(8,10,12,${a * 1.4})`;
    ctx.fillRect(0, y, S, 1 + rnd() * 2.5);
    const hv = light ? 138 : 118;
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(0, y, S, 1.5);
  }
  // Micro orange-peel industrial paint stipple
  for (let i = 0; i < 5200; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const v = 114 + Math.floor(rnd() * 28);
    hCtx.fillStyle = `rgb(${v},${v},${v})`;
    hCtx.fillRect(x, y, 2, 2);
  }

  return new THREE.MeshStandardMaterial({
    map: makeTex(c, repeatX, repeatY, true),
    normalMap: heightToNormal(h, 1.6, repeatX, repeatY),
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughnessMap: makeTex(h, repeatX, repeatY, false),
    roughness,
    metalness,
    envMapIntensity: 1.25,
  });
}

/** Honed Roman Travertine (1024px sedimentary veining, pores & ashlar slab joints). */
export function pbrRomanTravertine(opts: {
  repeatX?: number;
  repeatY?: number;
  slabsX?: number;
  slabsY?: number;
  seed?: number;
} = {}): THREE.MeshStandardMaterial {
  const { repeatX = 4, repeatY = 2, slabsX = 2, slabsY = 4, seed = 702 } = opts;
  const rnd = mulberry32(seed);
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const h = document.createElement('canvas'); h.width = S; h.height = S;
  const hCtx = h.getContext('2d')!;

  ctx.fillStyle = '#ddd2bc';
  ctx.fillRect(0, 0, S, S);
  hCtx.fillStyle = '#d4d4d4';
  hCtx.fillRect(0, 0, S, S);

  // Horizontal sedimentary limestone bands
  for (let i = 0; i < 240; i++) {
    const y = rnd() * S;
    const bh = 2 + rnd() * 14;
    const warm = rnd() > 0.42;
    ctx.fillStyle = warm ? `rgba(182,162,130,${0.08 + rnd() * 0.14})` : `rgba(246,240,226,${0.08 + rnd() * 0.14})`;
    ctx.fillRect(0, y, S, bh);
  }
  // Characteristic elongated travertine pores
  for (let i = 0; i < 1600; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const pw = 4 + rnd() * 24;
    const ph = 1 + rnd() * 2.4;
    ctx.fillStyle = `rgba(118,100,76,${0.12 + rnd() * 0.18})`;
    ctx.fillRect(x, y, pw, ph);
    hCtx.fillStyle = '#7c7c7c';
    hCtx.fillRect(x, y, pw, ph);
  }
  // Ashlar slab joints & subtle per-slab tone shift
  const cw = S / slabsX;
  const ch = S / slabsY;
  for (let ry = 0; ry < slabsY; ry++) {
    for (let rx = 0; rx < slabsX; rx++) {
      const shift = (rnd() - 0.5) * 20;
      ctx.fillStyle = shift > 0 ? `rgba(255,250,238,${shift / 240})` : `rgba(92,78,56,${-shift / 240})`;
      ctx.fillRect(rx * cw + 2, ry * ch + 2, cw - 4, ch - 4);
      ctx.strokeStyle = 'rgba(72,62,48,0.42)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(rx * cw + 1, ry * ch + 1, cw - 2, ch - 2);
      hCtx.strokeStyle = '#383838';
      hCtx.lineWidth = 3.5;
      hCtx.strokeRect(rx * cw + 1, ry * ch + 1, cw - 2, ch - 2);
    }
  }

  return new THREE.MeshStandardMaterial({
    map: makeTex(c, repeatX, repeatY, true),
    normalMap: heightToNormal(h, 2.8, repeatX, repeatY),
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: makeTex(h, repeatX, repeatY, false),
    roughness: 0.62,
    metalness: 0.03,
    envMapIntensity: 0.9,
  });
}

/** Modular Venetian Terrazzo Floor with genuine brass divider grid (Crown Hall 10×10 ft module). */
export function pbrVenetianTerrazzo(opts: {
  repeatX?: number;
  repeatY?: number;
  base?: string;
  seed?: number;
} = {}): THREE.MeshStandardMaterial {
  const { repeatX = 22, repeatY = 12, base = '#cfc9be', seed = 703 } = opts;
  const rnd = mulberry32(seed);
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const h = document.createElement('canvas'); h.width = S; h.height = S;
  const hCtx = h.getContext('2d')!;

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  hCtx.fillStyle = '#c4c4c4';
  hCtx.fillRect(0, 0, S, S);

  // Subtle polishing sheen clouds
  for (let i = 0; i < 65; i++) {
    const x = rnd() * S, y = rnd() * S, r = 50 + rnd() * 140;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(248,244,236,0.09)' : 'rgba(130,124,114,0.09)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }

  // Fine marble aggregate chips (white Carrara, warm Siena, charcoal slate)
  const palette = ['#ebe6dc', '#e1d7c4', '#9e978b', '#756f66', '#b8ab96', '#56524c'];
  for (let i = 0; i < 14000; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const r = 1.1 + rnd() * 3.8;
    ctx.fillStyle = palette[Math.floor(rnd() * palette.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.55 + rnd() * 0.5), rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle recessed brass divider strip around each 10 ft × 10 ft module (2×2 sub-grid)
  for (const pos of [0, S / 2]) {
    ctx.fillStyle = 'rgba(146,124,78,0.68)';
    ctx.fillRect(pos, 0, 3, S);
    ctx.fillRect(0, pos, S, 3);
    hCtx.fillStyle = '#686868';
    hCtx.fillRect(pos, 0, 3, S);
    hCtx.fillRect(0, pos, S, 3);
  }

  return new THREE.MeshStandardMaterial({
    map: makeTex(c, repeatX, repeatY, true),
    normalMap: heightToNormal(h, 1.5, repeatX, repeatY),
    normalScale: new THREE.Vector2(0.25, 0.25),
    roughness: 0.28,
    metalness: 0.06,
    envMapIntensity: 1.15,
  });
}

/** Quarter-Sawn Appalachian White Oak Paneling (Crown Hall 8-ft freestanding cores & partitions). */
export function pbrWhiteOakPanel(opts: {
  repeatX?: number;
  repeatY?: number;
  panelsX?: number;
  tint?: string;
  seed?: number;
} = {}): THREE.MeshStandardMaterial {
  const { repeatX = 2, repeatY = 1, panelsX = 4, tint = '#b78b5c', seed = 704 } = opts;
  const rnd = mulberry32(seed);
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const h = document.createElement('canvas'); h.width = S; h.height = S;
  const hCtx = h.getContext('2d')!;

  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, S, S);
  hCtx.fillStyle = '#c8c8c8';
  hCtx.fillRect(0, 0, S, S);

  // Fine straight vertical quarter-sawn oak fibers + medullary ray fleck
  for (let x = 0; x < S; x += 2) {
    const wave = Math.sin(x * 0.06 + rnd() * 0.5) * 14;
    ctx.fillStyle = wave > 0 ? `rgba(245,216,174,${0.04 + rnd() * 0.08})` : `rgba(82,50,24,${0.05 + rnd() * 0.09})`;
    ctx.fillRect(x, 0, 2, S);
    const hv = Math.round(188 + wave * 1.4);
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, 0, 2, S);
  }
  // Subtle horizontal medullary rays typical of quarter-sawn white oak
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = 'rgba(242,214,170,0.09)';
    ctx.fillRect(rnd() * S, rnd() * S, 6 + rnd() * 14, 1.5);
  }
  // Bookmatched vertical veneer panel joints
  const pw = S / panelsX;
  for (let p = 0; p < panelsX; p++) {
    const tone = (rnd() - 0.5) * 16;
    ctx.fillStyle = tone > 0 ? `rgba(255,234,200,${tone / 240})` : `rgba(60,36,16,${-tone / 240})`;
    ctx.fillRect(p * pw + 2, 0, pw - 4, S);
    ctx.fillStyle = 'rgba(54,32,14,0.62)';
    ctx.fillRect(p * pw, 0, 2.5, S);
    hCtx.fillStyle = '#404040';
    hCtx.fillRect(p * pw, 0, 3, S);
  }

  return new THREE.MeshStandardMaterial({
    map: makeTex(c, repeatX, repeatY, true),
    normalMap: heightToNormal(h, 2.0, repeatX, repeatY),
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughness: 0.44,
    metalness: 0.03,
    envMapIntensity: 0.85,
  });
}

/** Architectural Formwork Concrete (smooth cast-in-place with subtle seam & optional tie holes). */
export function pbrArchConcrete(opts: {
  base?: string;
  repeatX?: number;
  repeatY?: number;
  roughness?: number;
  tieHoles?: boolean;
  seed?: number;
} = {}): THREE.MeshStandardMaterial {
  const { base = '#b3afa6', repeatX = 6, repeatY = 2, roughness = 0.84, tieHoles = true, seed = 705 } = opts;
  const rnd = mulberry32(seed);
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const h = document.createElement('canvas'); h.width = S; h.height = S;
  const hCtx = h.getContext('2d')!;

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  hCtx.fillStyle = '#c4c4c4';
  hCtx.fillRect(0, 0, S, S);

  for (let i = 0; i < 140; i++) {
    const x = rnd() * S, y = rnd() * S, r = 25 + rnd() * 110;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(65,62,56,0.12)' : 'rgba(235,232,224,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  // Formwork panel joints + tie-cone holes
  const pw = S / 2;
  const ph = S / 4;
  ctx.strokeStyle = 'rgba(72,68,62,0.34)';
  ctx.lineWidth = 2;
  hCtx.strokeStyle = '#606060';
  hCtx.lineWidth = 2.5;
  for (let ry = 0; ry < 4; ry++) {
    for (let rx = 0; rx < 2; rx++) {
      ctx.strokeRect(rx * pw + 1, ry * ph + 1, pw - 2, ph - 2);
      hCtx.strokeRect(rx * pw + 1, ry * ph + 1, pw - 2, ph - 2);
      if (tieHoles) {
        for (const tx of [rx * pw + pw * 0.25, rx * pw + pw * 0.75]) {
          const ty = ry * ph + ph * 0.5;
          ctx.fillStyle = 'rgba(68,64,58,0.48)';
          ctx.beginPath(); ctx.arc(tx, ty, 4.5, 0, Math.PI * 2); ctx.fill();
          hCtx.fillStyle = '#3c3c3c';
          hCtx.beginPath(); hCtx.arc(tx, ty, 5, 0, Math.PI * 2); hCtx.fill();
        }
      }
    }
  }
  for (let i = 0; i < 4800; i++) {
    const v = rnd() > 0.5 ? 245 : 55;
    ctx.fillStyle = `rgba(${v},${v},${v},0.035)`;
    ctx.fillRect(rnd() * S, rnd() * S, 2, 2);
  }

  return new THREE.MeshStandardMaterial({
    map: makeTex(c, repeatX, repeatY, true),
    normalMap: heightToNormal(h, 2.4, repeatX, repeatY),
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: makeTex(h, repeatX, repeatY, false),
    roughness,
    metalness: 0.02,
  });
}

/** Chicago IIT Buff Brick (for authentic surrounding Mies campus buildings: Wishnick, Perlstein, Siegel). */
export function pbrChicagoBuffBrick(opts: {
  repeatX?: number;
  repeatY?: number;
  seed?: number;
} = {}): THREE.MeshStandardMaterial {
  const { repeatX = 8, repeatY = 3, seed = 706 } = opts;
  const rnd = mulberry32(seed);
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const h = document.createElement('canvas'); h.width = S; h.height = S;
  const hCtx = h.getContext('2d')!;

  ctx.fillStyle = '#9e9584';
  ctx.fillRect(0, 0, S, S);
  hCtx.fillStyle = '#585858';
  hCtx.fillRect(0, 0, S, S);

  const rows = 24;
  const cols = 8;
  const bh = S / rows;
  const bw = S / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const tone = rnd();
      const R = Math.round(182 + tone * 26);
      const G = Math.round(162 + tone * 24);
      const B = Math.round(124 + tone * 20);
      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.fillRect(col * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
      hCtx.fillStyle = '#d6d6d6';
      hCtx.fillRect(col * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
    }
  }
  return new THREE.MeshStandardMaterial({
    map: makeTex(c, repeatX, repeatY, true),
    normalMap: heightToNormal(h, 3.0, repeatX, repeatY),
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.88,
    metalness: 0.02,
  });
}

/** Granular Chicago Street Asphalt (South State St & 34th St). */
export function pbrChicagoAsphalt(opts: { repeatX?: number; repeatY?: number; seed?: number } = {}): THREE.MeshStandardMaterial {
  const { repeatX = 4, repeatY = 16, seed = 707 } = opts;
  const rnd = mulberry32(seed);
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const h = document.createElement('canvas'); h.width = S; h.height = S;
  const hCtx = h.getContext('2d')!;

  ctx.fillStyle = '#33363b';
  ctx.fillRect(0, 0, S, S);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, S, S);

  for (let i = 0; i < 16000; i++) {
    const x = rnd() * S, y = rnd() * S;
    const v = 38 + Math.floor(rnd() * 44);
    ctx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
    ctx.fillRect(x, y, 2, 2);
    const hv = 96 + Math.floor(rnd() * 64);
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, y, 2, 2);
  }
  return new THREE.MeshStandardMaterial({
    map: makeTex(c, repeatX, repeatY, true),
    normalMap: heightToNormal(h, 2.2, repeatX, repeatY),
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughness: 0.86,
    metalness: 0.04,
  });
}

/** Natural Illinois Prairie Lawn (Alfred Caldwell IIT Campus turf, zero flat solid green). */
export function pbrPrairieLawn(opts: { repeatX?: number; repeatY?: number; seed?: number } = {}): THREE.MeshStandardMaterial {
  const { repeatX = 14, repeatY = 14, seed = 708 } = opts;
  const rnd = mulberry32(seed);
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const h = document.createElement('canvas'); h.width = S; h.height = S;
  const hCtx = h.getContext('2d')!;

  ctx.fillStyle = '#4c623d';
  ctx.fillRect(0, 0, S, S);
  hCtx.fillStyle = '#888888';
  hCtx.fillRect(0, 0, S, S);

  for (let i = 0; i < 160; i++) {
    const x = rnd() * S, y = rnd() * S, r = 30 + rnd() * 110;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(110,126,72,0.18)' : 'rgba(42,58,32,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  for (let i = 0; i < 14000; i++) {
    const x = rnd() * S, y = rnd() * S;
    const R = 58 + Math.floor(rnd() * 44);
    const G = 78 + Math.floor(rnd() * 52);
    const B = 42 + Math.floor(rnd() * 26);
    ctx.fillStyle = `rgb(${R},${G},${B})`;
    ctx.fillRect(x, y, 2, 3 + rnd() * 3);
    const hv = 100 + Math.floor(rnd() * 75);
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(x, y, 2, 3);
  }

  return new THREE.MeshStandardMaterial({
    map: makeTex(c, repeatX, repeatY, true),
    normalMap: heightToNormal(h, 1.8, repeatX, repeatY),
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.94,
    metalness: 0.0,
  });
}

/** Architectural Clear Plate Glass with physical Fresnel sky reflections. */
export function pbrClearPlateGlass(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#dcecee'),
    metalness: 0.08,
    roughness: 0.05,
    transmission: 0.84,
    ior: 1.52,
    thickness: 0.04,
    reflectivity: 0.95,
    transparent: true,
    opacity: 0.94,
    envMapIntensity: 1.75,
    side: THREE.DoubleSide,
  });
}

/** Mies Sandblasted Frosted Lower Glazing (translucent milky diffusion). */
export function pbrSandblastedGlass(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#dfe6e5'),
    metalness: 0.04,
    roughness: 0.44,
    transmission: 0.34,
    ior: 1.52,
    thickness: 0.05,
    reflectivity: 0.65,
    transparent: true,
    opacity: 0.78,
    envMapIntensity: 1.15,
    side: THREE.DoubleSide,
  });
}

/** Suspended Modular Acoustic Ceiling with 10×10 ft plaster grid & dark spline reveals. */
export function pbrAcousticCeiling(repeatX = 22, repeatY = 12): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e7e3d9';
  ctx.fillRect(0, 0, S, S);
  const rnd = mulberry32(711);
  for (let i = 0; i < 3200; i++) {
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(95,90,80,0.06)' : 'rgba(255,252,246,0.08)';
    ctx.fillRect(rnd() * S, rnd() * S, 2, 2);
  }
  ctx.strokeStyle = 'rgba(110,104,94,0.34)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1, 1, S - 2, S - 2);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(S / 2, 0); ctx.lineTo(S / 2, S);
  ctx.moveTo(0, S / 2); ctx.lineTo(S, S / 2);
  ctx.stroke();

  return new THREE.MeshStandardMaterial({
    map: makeTex(c, repeatX, repeatY, true),
    roughness: 0.9,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
}

/** Build an alpha-mapped feathery leaf cluster texture (ZERO solid green blobs!). */
let cachedLeafTex: THREE.CanvasTexture | null = null;
function getHoneyLocustLeafTex(): THREE.CanvasTexture {
  if (cachedLeafTex) return cachedLeafTex;
  const S = 256;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, S, S);
  const rnd = mulberry32(719);

  // Delicate branching twigs + compound pinnate honey-locust leaflets
  ctx.strokeStyle = '#3f3528';
  ctx.lineWidth = 2.2;
  for (let b = 0; b < 7; b++) {
    const ang = (b / 7) * Math.PI * 2 + rnd() * 0.4;
    const len = 68 + rnd() * 44;
    const ex = 128 + Math.cos(ang) * len;
    const ey = 128 + Math.sin(ang) * len;
    ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(ex, ey); ctx.stroke();
    for (let k = 1; k <= 10; k++) {
      const f = k / 10;
      const lx = 128 + (ex - 128) * f;
      const ly = 128 + (ey - 128) * f;
      for (const side of [-1, 1]) {
        const la = ang + side * (0.95 + (rnd() - 0.5) * 0.3);
        const R = 74 + Math.floor(rnd() * 34);
        const G = 108 + Math.floor(rnd() * 38);
        const B = 48 + Math.floor(rnd() * 24);
        ctx.fillStyle = `rgba(${R},${G},${B},0.94)`;
        ctx.beginPath();
        ctx.ellipse(lx + Math.cos(la) * 8, ly + Math.sin(la) * 8, 9 + rnd() * 4, 3.6 + rnd() * 1.6, la, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cachedLeafTex = tex;
  return tex;
}

/** Realistic multi-branch Honey Locust tree (Alfred Caldwell IIT prairie landscape, alpha-mapped foliage). */
export function createCaldwellHoneyLocust(x: number, z: number, height: number, seed: number): THREE.Group {
  const rnd = mulberry32(seed);
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);

  const barkMat = new THREE.MeshStandardMaterial({ color: '#453b31', roughness: 0.94, metalness: 0.0 });
  const leafMat = new THREE.MeshStandardMaterial({
    map: getHoneyLocustLeafTex(),
    alphaTest: 0.42,
    roughness: 0.82,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  // Main slightly leaning sculpted trunk
  const trunkH = height * 0.46;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.016, height * 0.032, trunkH, 8),
    barkMat,
  );
  trunk.position.y = trunkH * 0.5;
  trunk.rotation.z = (rnd() - 0.5) * 0.08;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  grp.add(trunk);

  // 6 spreading primary limbs + airy multi-layered foliage cards (refined botanical canopy)
  const cardGeo = new THREE.PlaneGeometry(height * 0.27, height * 0.27);
  for (let b = 0; b < 6; b++) {
    const az = (b / 6) * Math.PI * 2 + (rnd() - 0.5) * 0.4;
    const tilt = 0.48 + rnd() * 0.32;
    const limbLen = height * (0.36 + rnd() * 0.14);
    const limb = new THREE.Mesh(
      new THREE.CylinderGeometry(height * 0.007, height * 0.015, limbLen, 6),
      barkMat,
    );
    const bx = Math.cos(az) * Math.sin(tilt) * (limbLen * 0.5);
    const by = trunkH * 0.88 + Math.cos(tilt) * (limbLen * 0.5);
    const bz = Math.sin(az) * Math.sin(tilt) * (limbLen * 0.5);
    limb.position.set(bx, by, bz);
    limb.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(Math.cos(az) * Math.sin(tilt), Math.cos(tilt), Math.sin(az) * Math.sin(tilt)).normalize(),
    );
    limb.castShadow = true;
    grp.add(limb);

    // 4 crossed foliage cards at outer crown of each limb
    const tipX = Math.cos(az) * Math.sin(tilt) * limbLen;
    const tipY = trunkH * 0.88 + Math.cos(tilt) * limbLen;
    const tipZ = Math.sin(az) * Math.sin(tilt) * limbLen;
    for (let f = 0; f < 4; f++) {
      const card = new THREE.Mesh(cardGeo, leafMat);
      card.position.set(
        tipX + (rnd() - 0.5) * height * 0.24,
        tipY + (rnd() - 0.35) * height * 0.16,
        tipZ + (rnd() - 0.5) * height * 0.24,
      );
      card.rotation.set(
        (rnd() - 0.5) * 0.9,
        rnd() * Math.PI * 2,
        (rnd() - 0.5) * 0.7,
      );
      card.castShadow = true;
      card.receiveShadow = true;
      grp.add(card);
    }
  }
  return grp;
}

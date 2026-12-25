import * as THREE from 'three';

export interface CorbusierPbrSet {
  map: THREE.Texture;
  normalMap?: THREE.Texture;
  bumpMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
}

export interface CorbusierPbrKit {
  pineBarkSiding: CorbusierPbrSet;
  interiorPlywood: CorbusierPbrSet;
  pineFloorPlanks: CorbusierPbrSet;
  zincStandingSeam: CorbusierPbrSet;
  limestoneDryWall: CorbusierPbrSet;
  oakJoinery: CorbusierPbrSet;
  concreteWall: CorbusierPbrSet;
  gravelPath: CorbusierPbrSet;
  meadowGrass: CorbusierPbrSet;
  bark: CorbusierPbrSet;
  linenWeave: CorbusierPbrSet;
  muralPolychrome: THREE.CanvasTexture;
  pineNeedleMap: THREE.CanvasTexture;
  shrubLeafMap: THREE.CanvasTexture;
  ready: Promise<void>;
  dispose: () => void;
}

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function mkCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function finishTex(cv: HTMLCanvasElement, isColor: boolean, rx = 1, ry = 1): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Exact Salubra / Le Corbusier architectural polychromy hex palette (1931 & 1959) */
export const CORBUSIER_POLY = {
  ivory: 0xf1ebe0,
  warmCream: 0xe6dcc9,
  ochreYellow: 0xd7a83c,
  cadmiumYellow: 0xe2b93b,
  vermilionRed: 0xa63c2c,
  terracotta: 0x8d4a36,
  ultramarine: 0x264878,
  cerulean: 0x3b6c94,
  sageGreen: 0x5c725a,
  oliveGreen: 0x455844,
  umber: 0x4c3a2d,
  charcoal: 0x232528,
  steelBlack: 0x1a1c1f,
  enamelWhite: 0xf3f2ee,
};

/** Horizontal bark-edged rustic pine log siding (*dosses de pin avec écorce*) */
function buildPineBarkSiding(): CorbusierPbrSet {
  const W = 1024;
  const H = 1024;
  const [cm, gm] = mkCanvas(W, H);
  const [cb, gb] = mkCanvas(W, H);
  const [cr, gr] = mkCanvas(W, H);
  const rnd = seeded(1952);

  const rows = 9;
  const rowH = H / rows;
  gm.fillStyle = '#312318';
  gm.fillRect(0, 0, W, H);
  gb.fillStyle = 'rgb(18,18,18)';
  gb.fillRect(0, 0, W, H);
  gr.fillStyle = 'rgb(232,232,232)';
  gr.fillRect(0, 0, W, H);

  for (let r = 0; r < rows; r++) {
    const y0 = r * rowH;
    const hShift = (rnd() - 0.5) * 0.03;
    const lShift = (rnd() - 0.5) * 0.14;
    const heart = new THREE.Color('#9a6e45').offsetHSL(hShift, (rnd() - 0.5) * 0.1, lShift);
    const bark = new THREE.Color('#4a3425').offsetHSL(hShift, -0.05, (rnd() - 0.5) * 0.1);

    // Log belly gradient (rounded bark center, warm golden weathered pine edge)
    const grad = gm.createLinearGradient(0, y0, 0, y0 + rowH);
    grad.addColorStop(0.0, '#2a1d13');
    grad.addColorStop(0.08, `#${heart.clone().offsetHSL(0, 0, -0.08).getHexString()}`);
    grad.addColorStop(0.28, `#${bark.clone().offsetHSL(0, 0, 0.05).getHexString()}`);
    grad.addColorStop(0.55, `#${bark.getHexString()}`);
    grad.addColorStop(0.84, `#${heart.clone().offsetHSL(0, 0.02, -0.02).getHexString()}`);
    grad.addColorStop(0.95, '#3b291c');
    grad.addColorStop(1.0, '#1e140d');
    gm.fillStyle = grad;
    gm.fillRect(0, y0 + 2, W, rowH - 4);

    // Rounded bump cross-section
    const bg = gb.createLinearGradient(0, y0, 0, y0 + rowH);
    bg.addColorStop(0.0, 'rgb(25,25,25)');
    bg.addColorStop(0.18, 'rgb(165,165,165)');
    bg.addColorStop(0.5, 'rgb(235,235,235)');
    bg.addColorStop(0.82, 'rgb(165,165,165)');
    bg.addColorStop(1.0, 'rgb(25,25,25)');
    gb.fillStyle = bg;
    gb.fillRect(0, y0 + 2, W, rowH - 4);

    // Longitudinal bark furrows & wood splits
    for (let k = 0; k < 64; k++) {
      const fy = y0 + 5 + rnd() * (rowH - 10);
      const fx = rnd() * W;
      const fw = 36 + rnd() * 210;
      const dark = rnd() > 0.35;
      gm.fillStyle = dark ? `rgba(24,14,8,${0.18 + rnd() * 0.42})` : `rgba(176,128,78,${0.12 + rnd() * 0.24})`;
      gm.fillRect(fx, fy, fw, 1.5 + rnd() * 3.8);
      if (fx + fw > W) gm.fillRect(fx - W, fy, fw, 1.5 + rnd() * 3.8);

      gb.fillStyle = dark ? 'rgba(15,15,15,0.55)' : 'rgba(250,250,250,0.28)';
      gb.fillRect(fx, fy, fw, 1.6 + rnd() * 2.8);
    }

    // Occasional bark knots
    const knots = 1 + Math.floor(rnd() * 3);
    for (let kn = 0; kn < knots; kn++) {
      const kx = 40 + rnd() * (W - 80);
      const ky = y0 + 20 + rnd() * (rowH - 40);
      const rx = 10 + rnd() * 16;
      const ry = 5 + rnd() * 8;
      gm.fillStyle = 'rgba(34,20,12,0.72)';
      gm.beginPath();
      gm.ellipse(kx, ky, rx, ry, (rnd() - 0.5) * 0.2, 0, Math.PI * 2);
      gm.fill();
      gb.fillStyle = 'rgba(12,12,12,0.7)';
      gb.beginPath();
      gb.ellipse(kx, ky, rx * 0.7, ry * 0.7, 0, 0, Math.PI * 2);
      gb.fill();
    }

    // Subtle salt-air weathered moss/silvering & nail heads near staggered butt joints
    const jointX = (r * 317 + Math.round(rnd() * 180)) % W;
    gm.fillStyle = 'rgba(15,10,6,0.75)';
    gm.fillRect(jointX, y0, 3, rowH);
    for (const ny of [y0 + rowH * 0.28, y0 + rowH * 0.72]) {
      for (const nx of [jointX - 18, jointX + 20]) {
        const px = (nx + W) % W;
        gm.fillStyle = '#2d2823';
        gm.beginPath();
        gm.arc(px, ny, 3.2, 0, Math.PI * 2);
        gm.fill();
        gr.fillStyle = 'rgb(95,95,95)';
        gr.beginPath();
        gr.arc(px, ny, 3.2, 0, Math.PI * 2);
        gr.fill();
      }
    }

    // Roughness variation: rougher on bark fissures, slightly smoother on peeled pine edge
    const rg = gr.createLinearGradient(0, y0, 0, y0 + rowH);
    rg.addColorStop(0.0, 'rgb(240,240,240)');
    rg.addColorStop(0.14, 'rgb(198,198,198)');
    rg.addColorStop(0.5, 'rgb(232,232,232)');
    rg.addColorStop(0.86, 'rgb(196,196,196)');
    rg.addColorStop(1.0, 'rgb(242,242,242)');
    gr.fillStyle = rg;
    gr.fillRect(0, y0 + 2, W, rowH - 4);
  }

  return {
    map: finishTex(cm, true, 1.5, 1.15),
    bumpMap: finishTex(cb, false, 1.5, 1.15),
    roughnessMap: finishTex(cr, false, 1.5, 1.15),
  };
}

/** Warm honey-pine interior plywood panels with Modulor vertical joints */
function buildInteriorPlywood(panelsX = 4, seed = 77): CorbusierPbrSet {
  const S = 1024;
  const [cm, gm] = mkCanvas(S, S);
  const [cb, gb] = mkCanvas(S, S);
  const [cr, gr] = mkCanvas(S, S);
  const rnd = seeded(seed);

  gm.fillStyle = '#c59862';
  gm.fillRect(0, 0, S, S);
  gb.fillStyle = 'rgb(148,148,148)';
  gb.fillRect(0, 0, S, S);
  gr.fillStyle = 'rgb(142,142,142)'; // warm satin wax finish
  gr.fillRect(0, 0, S, S);

  const pw = S / panelsX;
  for (let p = 0; p < panelsX; p++) {
    const x0 = p * pw;
    const base = new THREE.Color('#c89c66').offsetHSL((rnd() - 0.5) * 0.025, (rnd() - 0.5) * 0.08, (rnd() - 0.5) * 0.08);
    gm.fillStyle = `#${base.getHexString()}`;
    gm.fillRect(x0 + 2, 0, pw - 4, S);

    // Fine cathedral/vertical pine grain fibers
    for (let i = 0; i < 110; i++) {
      const gx = x0 + 2 + rnd() * (pw - 4);
      const w = 1 + rnd() * 5;
      const dark = rnd() > 0.45;
      gm.fillStyle = dark ? `rgba(116,74,34,${0.05 + rnd() * 0.14})` : `rgba(236,204,154,${0.05 + rnd() * 0.12})`;
      gm.beginPath();
      gm.moveTo(gx, 0);
      const sway = (rnd() - 0.5) * 18;
      gm.bezierCurveTo(gx + sway, S * 0.33, gx - sway, S * 0.66, gx + (rnd() - 0.5) * 10, S);
      gm.lineTo(gx + w, S);
      gm.lineTo(gx + w, 0);
      gm.closePath();
      gm.fill();

      gb.fillStyle = dark ? 'rgba(110,110,110,0.22)' : 'rgba(182,182,182,0.18)';
      gb.fillRect(gx, 0, Math.min(w, 2.5), S);
    }

    // Small golden pine knots
    for (let k = 0; k < 4; k++) {
      const kx = x0 + 20 + rnd() * (pw - 40);
      const ky = 40 + rnd() * (S - 80);
      const r = 4 + rnd() * 8;
      gm.fillStyle = 'rgba(104,64,28,0.42)';
      gm.beginPath();
      gm.ellipse(kx, ky, r * 0.7, r * 1.4, 0, 0, Math.PI * 2);
      gm.fill();
    }

    // Crisp recessed shadow joint between Modulor panels
    gm.fillStyle = '#5f4224';
    gm.fillRect(x0, 0, 3.5, S);
    gb.fillStyle = 'rgb(22,22,22)';
    gb.fillRect(x0, 0, 4, S);
    gr.fillStyle = 'rgb(225,225,225)';
    gr.fillRect(x0, 0, 4, S);
  }

  return {
    map: finishTex(cm, true, 1, 1),
    bumpMap: finishTex(cb, false, 1, 1),
    roughnessMap: finishTex(cr, false, 1, 1),
  };
}

/** Oiled oak / pine tongue-and-groove floor boards */
function buildPineFloorPlanks(): CorbusierPbrSet {
  const S = 1024;
  const [cm, gm] = mkCanvas(S, S);
  const [cb, gb] = mkCanvas(S, S);
  const [cr, gr] = mkCanvas(S, S);
  const rnd = seeded(1951);

  const planks = 12;
  const ph = S / planks;
  gm.fillStyle = '#3c2919';
  gm.fillRect(0, 0, S, S);
  gb.fillStyle = 'rgb(20,20,20)';
  gb.fillRect(0, 0, S, S);
  gr.fillStyle = 'rgb(220,220,220)';
  gr.fillRect(0, 0, S, S);

  for (let p = 0; p < planks; p++) {
    const y0 = p * ph;
    const col = new THREE.Color('#aa7c4e').offsetHSL((rnd() - 0.5) * 0.025, (rnd() - 0.5) * 0.1, (rnd() - 0.5) * 0.12);
    gm.fillStyle = `#${col.getHexString()}`;
    gm.fillRect(0, y0 + 1.5, S, ph - 3);

    const roughVal = Math.round(112 + rnd() * 44);
    gr.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
    gr.fillRect(0, y0 + 1.5, S, ph - 3);
    gb.fillStyle = 'rgb(168,168,168)';
    gb.fillRect(0, y0 + 1.5, S, ph - 3);

    for (let i = 0; i < 40; i++) {
      const gy = y0 + 3 + rnd() * (ph - 6);
      gm.fillStyle = rnd() > 0.4 ? 'rgba(66,40,18,0.14)' : 'rgba(222,182,126,0.12)';
      gm.fillRect(0, gy, S, 1 + rnd() * 2);
      gb.fillStyle = rnd() > 0.4 ? 'rgba(115,115,115,0.22)' : 'rgba(195,195,195,0.18)';
      gb.fillRect(0, gy, S, 1.2);
    }

    const jx = Math.round(((p * 419 + rnd() * 240) % (S - 80)) + 40);
    gm.fillStyle = '#3a2716';
    gm.fillRect(jx, y0, 2.5, ph);
    gb.fillStyle = 'rgb(24,24,24)';
    gb.fillRect(jx, y0, 3, ph);
  }

  return {
    map: finishTex(cm, true, 1.4, 1.4),
    bumpMap: finishTex(cb, false, 1.4, 1.4),
    roughnessMap: finishTex(cr, false, 1.4, 1.4),
  };
}

/** Corrugated zinc / Eternit fiber-cement standing-seam roof sheets */
function buildZincStandingSeam(): CorbusierPbrSet {
  const S = 1024;
  const [cm, gm] = mkCanvas(S, S);
  const [cb, gb] = mkCanvas(S, S);
  const [cr, gr] = mkCanvas(S, S);
  const rnd = seeded(909);

  const seams = 12;
  const step = S / seams;
  for (let x = 0; x < S; x++) {
    const u = (x % step) / step;
    const wave = Math.sin(u * Math.PI * 2);
    const val = Math.round(138 + wave * 18);
    gm.fillStyle = `rgb(${val - 3},${val},${val + 5})`;
    gm.fillRect(x, 0, 1, S);

    const bval = Math.round(128 + wave * 92);
    gb.fillStyle = `rgb(${bval},${bval},${bval})`;
    gb.fillRect(x, 0, 1, S);

    const rval = Math.round(108 + (1 - Math.abs(wave)) * 45);
    gr.fillStyle = `rgb(${rval},${rval},${rval})`;
    gr.fillRect(x, 0, 1, S);
  }

  // Salt-air streaking & subtle lichen dust near eaves
  for (let i = 0; i < 420; i++) {
    const sx = rnd() * S;
    const sy = rnd() * S;
    const sh = 24 + rnd() * 140;
    gm.fillStyle = rnd() > 0.5 ? `rgba(74,78,76,${0.05 + rnd() * 0.14})` : `rgba(210,214,216,${0.04 + rnd() * 0.08})`;
    gm.fillRect(sx, sy, 2 + rnd() * 4, sh);
    gr.fillStyle = `rgba(215,215,215,${0.08 + rnd() * 0.18})`;
    gr.fillRect(sx, sy, 2 + rnd() * 4, sh);
  }

  // Horizontal sheet overlap lap joint
  gm.fillStyle = 'rgba(42,46,50,0.45)';
  gm.fillRect(0, S * 0.52, S, 4);
  gb.fillStyle = 'rgb(28,28,28)';
  gb.fillRect(0, S * 0.52, S, 5);

  return {
    map: finishTex(cm, true, 1.6, 1.2),
    bumpMap: finishTex(cb, false, 1.6, 1.2),
    roughnessMap: finishTex(cr, false, 1.6, 1.2),
  };
}

/** Provençal coastal dry-stone limestone terrace wall (*restanque*) */
function buildLimestoneDryWall(): CorbusierPbrSet {
  const S = 1024;
  const [cm, gm] = mkCanvas(S, S);
  const [cb, gb] = mkCanvas(S, S);
  const [cr, gr] = mkCanvas(S, S);
  const rnd = seeded(1950);

  gm.fillStyle = '#4e483c';
  gm.fillRect(0, 0, S, S);
  gb.fillStyle = 'rgb(24,24,24)';
  gb.fillRect(0, 0, S, S);
  gr.fillStyle = 'rgb(244,244,244)';
  gr.fillRect(0, 0, S, S);

  let y = 0;
  while (y < S) {
    const ch = 46 + Math.round(rnd() * 58);
    let x = -Math.round(rnd() * 40);
    while (x < S) {
      const cw = 72 + Math.round(rnd() * 110);
      const col = new THREE.Color('#c2b69e').offsetHSL((rnd() - 0.5) * 0.03, (rnd() - 0.5) * 0.14, (rnd() - 0.5) * 0.18);
      const pad = 4 + rnd() * 3;
      const drawStone = (ox: number) => {
        gm.fillStyle = `#${col.getHexString()}`;
        gm.beginPath();
        gm.roundRect(x + ox + pad, y + pad, cw - pad * 2, ch - pad * 2, 10 + rnd() * 8);
        gm.fill();

        const b = Math.round(165 + rnd() * 75);
        gb.fillStyle = `rgb(${b},${b},${b})`;
        gb.beginPath();
        gb.roundRect(x + ox + pad, y + pad, cw - pad * 2, ch - pad * 2, 10);
        gb.fill();

        const rg = Math.round(196 + rnd() * 46);
        gr.fillStyle = `rgb(${rg},${rg},${rg})`;
        gr.beginPath();
        gr.roundRect(x + ox + pad, y + pad, cw - pad * 2, ch - pad * 2, 10);
        gr.fill();

        // Mineral mottling
        for (let k = 0; k < 14; k++) {
          gm.fillStyle = rnd() > 0.5 ? 'rgba(92,84,68,0.16)' : 'rgba(242,235,216,0.14)';
          gm.beginPath();
          gm.arc(x + ox + pad + rnd() * (cw - pad * 2), y + pad + rnd() * (ch - pad * 2), 3 + rnd() * 12, 0, Math.PI * 2);
          gm.fill();
        }
      };
      drawStone(0);
      if (x < 0) drawStone(S);
      if (x + cw > S) drawStone(-S);
      x += cw;
    }
    y += ch;
  }

  return {
    map: finishTex(cm, true, 2.5, 1.0),
    bumpMap: finishTex(cb, false, 2.5, 1.0),
    roughnessMap: finishTex(cr, false, 2.5, 1.0),
  };
}

/** Natural linen mattress/bolster weave */
function buildLinenWeave(): CorbusierPbrSet {
  const S = 512;
  const [cm, gm] = mkCanvas(S, S);
  const [cb, gb] = mkCanvas(S, S);
  const rnd = seeded(33);
  gm.fillStyle = '#ddd3be';
  gm.fillRect(0, 0, S, S);
  gb.fillStyle = 'rgb(128,128,128)';
  gb.fillRect(0, 0, S, S);

  for (let i = 0; i < S; i += 4) {
    gm.fillStyle = rnd() > 0.5 ? 'rgba(130,118,98,0.11)' : 'rgba(255,250,240,0.13)';
    gm.fillRect(i, 0, 2, S);
    gm.fillRect(0, i, S, 2);
    gb.fillStyle = 'rgba(175,175,175,0.28)';
    gb.fillRect(i, 0, 2, S);
    gb.fillStyle = 'rgba(95,95,95,0.28)';
    gb.fillRect(0, i, S, 2);
  }
  return { map: finishTex(cm, true, 2, 2), bumpMap: finishTex(cb, false, 2, 2) };
}

/** Le Corbusier abstract Purist corridor mural inspired by his 1952 Cabanon polychrome wall */
function buildMuralPolychrome(): THREE.CanvasTexture {
  const W = 512;
  const H = 1024;
  const [c, g] = mkCanvas(W, H);
  g.fillStyle = '#efe8da';
  g.fillRect(0, 0, W, H);
  // Geometric color-field bands
  g.fillStyle = '#a83c2b';
  g.fillRect(28, 86, 210, 320);
  g.fillStyle = '#254a7c';
  g.fillRect(238, 86, 246, 190);
  g.fillStyle = '#dfb53a';
  g.fillRect(238, 276, 246, 224);
  g.fillStyle = '#536c55';
  g.fillRect(28, 406, 210, 240);
  g.fillStyle = '#1f2326';
  g.fillRect(28, 646, 456, 26);
  // Subtle organic charcoal brush linework (hand-painted geometric motif)
  g.strokeStyle = '#1e1d1a';
  g.lineWidth = 7;
  g.beginPath();
  g.arc(215, 360, 118, Math.PI * 0.15, Math.PI * 1.45);
  g.stroke();
  g.beginPath();
  g.moveTo(85, 725);
  g.bezierCurveTo(210, 690, 285, 895, 430, 825);
  g.stroke();
  g.fillStyle = '#d9693b';
  g.beginPath();
  g.arc(348, 765, 58, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#1e1d1a';
  g.lineWidth = 6;
  g.stroke();
  return finishTex(c, true, 1, 1);
}

/** Alpha-cutout maritime Aleppo pine needle cluster sprite */
function buildPineNeedleMap(): THREE.CanvasTexture {
  const S = 256;
  const [c, g] = mkCanvas(S, S);
  const rnd = seeded(1027);
  g.clearRect(0, 0, S, S);
  for (let i = 0; i < 190; i++) {
    const cx = 128 + (rnd() - 0.5) * 84;
    const cy = 128 + (rnd() - 0.5) * 84;
    const ang = rnd() * Math.PI * 2;
    const len = 34 + rnd() * 48;
    const green = new THREE.Color('#3f5d38').offsetHSL((rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.14, (rnd() - 0.5) * 0.12);
    g.strokeStyle = `#${green.getHexString()}`;
    g.lineWidth = 2.6 + rnd() * 2.2;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Alpha-cutout coastal rosemary / olive shrub cluster */
function buildShrubLeafMap(): THREE.CanvasTexture {
  const S = 256;
  const [c, g] = mkCanvas(S, S);
  const rnd = seeded(205);
  g.clearRect(0, 0, S, S);
  for (let i = 0; i < 110; i++) {
    const x = 128 + (rnd() - 0.5) * 110;
    const y = 128 + (rnd() - 0.5) * 110;
    const ang = rnd() * Math.PI * 2;
    const green = new THREE.Color('#5a6d4f').offsetHSL((rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.12);
    g.fillStyle = `#${green.getHexString()}`;
    g.beginPath();
    g.ellipse(x, y, 7 + rnd() * 9, 18 + rnd() * 14, ang, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function loadPolyHavenSet(
  loader: THREE.TextureLoader,
  base: string,
  rx: number,
  ry: number,
  pending: Promise<void>[],
): CorbusierPbrSet {
  const setup = (url: string, color: boolean) => {
    let resolve!: () => void;
    pending.push(new Promise<void>((r) => { resolve = r; }));
    const tex = loader.load(
      url,
      () => resolve(),
      undefined,
      () => resolve(),
    );
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 8;
    if (color) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  return {
    map: setup(`${base}_Diffuse.jpg`, true),
    normalMap: setup(`${base}_nor_gl.jpg`, false),
    roughnessMap: setup(`${base}_Rough.jpg`, false),
  };
}

export function createCorbusierPbrKit(): CorbusierPbrKit {
  const loader = new THREE.TextureLoader();
  const pending: Promise<void>[] = [];
  const root = `${import.meta.env.BASE_URL}assets/savoye`;

  const pineBarkSiding = buildPineBarkSiding();
  const interiorPlywood = buildInteriorPlywood(4, 77);
  const pineFloorPlanks = buildPineFloorPlanks();
  const zincStandingSeam = buildZincStandingSeam();
  const limestoneDryWall = buildLimestoneDryWall();
  const oakJoinery = buildInteriorPlywood(2, 131);
  oakJoinery.map.repeat.set(1.2, 1.2);
  const linenWeave = buildLinenWeave();
  const muralPolychrome = buildMuralPolychrome();
  const pineNeedleMap = buildPineNeedleMap();
  const shrubLeafMap = buildShrubLeafMap();

  const concreteWall = loadPolyHavenSet(loader, `${root}/concrete_wall_006`, 2, 2, pending);
  const gravelPath = loadPolyHavenSet(loader, `${root}/gravel_road`, 5, 5, pending);
  const meadowGrass = loadPolyHavenSet(loader, `${root}/leafy_grass`, 16, 12, pending);
  const bark = loadPolyHavenSet(loader, `${root}/bark_brown_02`, 2, 3, pending);

  const allSets = [
    pineBarkSiding, interiorPlywood, pineFloorPlanks, zincStandingSeam,
    limestoneDryWall, oakJoinery, concreteWall, gravelPath, meadowGrass, bark, linenWeave,
  ];
  const extras = [muralPolychrome, pineNeedleMap, shrubLeafMap];

  return {
    pineBarkSiding,
    interiorPlywood,
    pineFloorPlanks,
    zincStandingSeam,
    limestoneDryWall,
    oakJoinery,
    concreteWall,
    gravelPath,
    meadowGrass,
    bark,
    linenWeave,
    muralPolychrome,
    pineNeedleMap,
    shrubLeafMap,
    ready: Promise.all(pending).then(() => undefined),
    dispose: () => {
      for (const s of allSets) {
        s.map.dispose();
        s.normalMap?.dispose();
        s.bumpMap?.dispose();
        s.roughnessMap?.dispose();
      }
      for (const t of extras) t.dispose();
    },
  };
}

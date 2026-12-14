import * as THREE from 'three';
import { PBRTextureSet } from './pantheonTextures';

export interface ColosseumTextureLibrary {
  travertineAshlar: PBRTextureSet;
  travertineDetail: PBRTextureSet;
  romanTufa: PBRTextureSet;
  opusTestaceum: PBRTextureSet;
  vaultConcrete: PBRTextureSet;
  marbleCavea: PBRTextureSet;
  marblePodium: PBRTextureSet;
  arenaSand: PBRTextureSet;
  timberDeck: PBRTextureSet;
  velariumCanvas: PBRTextureSet;
  bronzeShield: PBRTextureSet;
  travertinePiazza: PBRTextureSet;
  dispose: () => void;
}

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

function makeValueNoise(seed: number, grid = 32) {
  const rand = mulberry32(seed);
  const tbl = new Float32Array(grid * grid);
  for (let i = 0; i < tbl.length; i++) tbl[i] = rand();

  const sample = (x: number, y: number) => {
    const gx = ((x % grid) + grid) % grid;
    const gy = ((y % grid) + grid) % grid;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const x1 = (x0 + 1) % grid;
    const y1 = (y0 + 1) % grid;
    const fx = gx - x0;
    const fy = gy - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const v00 = tbl[y0 * grid + x0];
    const v10 = tbl[y0 * grid + x1];
    const v01 = tbl[y1 * grid + x0];
    const v11 = tbl[y1 * grid + x1];
    const ix0 = v00 + (v10 - v00) * sx;
    const ix1 = v01 + (v11 - v01) * sx;
    return ix0 + (ix1 - ix0) * sy;
  };

  return (u: number, v: number, octaves = 4) => {
    let val = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      val += sample(u * grid * freq, v * grid * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return val / norm;
  };
}

function finalizeTex(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Authentic Tiburtine Travertine Ashlar (Lapis Tiburtinus) with horizontal porous bedding, dry joints & subtle weathering */
function createTravertineAshlar(repeatX = 2, repeatY = 2, withJoints = true): PBRTextureSet {
  const size = 512;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  const cRgh = document.createElement('canvas');
  cCol.width = cBmp.width = cRgh.width = size;
  cCol.height = cBmp.height = cRgh.height = size;

  const gC = cCol.getContext('2d')!;
  const gB = cBmp.getContext('2d')!;
  const gR = cRgh.getContext('2d')!;
  const imgC = gC.createImageData(size, size);
  const imgB = gB.createImageData(size, size);
  const imgR = gR.createImageData(size, size);

  const n1 = makeValueNoise(701, 14);
  const n2 = makeValueNoise(702, 28);
  const rand = mulberry32(703);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Travertine sedimentary horizontal strata
      const strata = n1(u * 0.45, v * 3.2, 4);
      const fine = n2(u * 2.2, v * 5.0, 4);
      const cavity = fine < 0.2 ? (0.2 - fine) * 2.2 : 0;

      // Warm creamy-limestone Tiburtine travertine (authentic Roman ivory-buff, zero garish yellow!)
      const tone = 0.88 + strata * 0.20;
      let r = 216 * tone - cavity * 58;
      let g = 207 * tone - cavity * 55;
      let b = 192 * tone - cavity * 52;

      const idx = (y * size + x) * 4;
      imgC.data[idx] = Math.max(0, Math.min(255, r));
      imgC.data[idx + 1] = Math.max(0, Math.min(255, g));
      imgC.data[idx + 2] = Math.max(0, Math.min(255, b));
      imgC.data[idx + 3] = 255;

      const bv = Math.max(0, Math.min(255, 152 + (strata - 0.5) * 35 - cavity * 125));
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bv;
      imgB.data[idx + 3] = 255;

      const rv = Math.max(85, Math.min(248, 185 + (fine - 0.5) * 42 + cavity * 55));
      imgR.data[idx] = imgR.data[idx + 1] = imgR.data[idx + 2] = rv;
      imgR.data[idx + 3] = 255;
    }
  }

  gC.putImageData(imgC, 0, 0);
  gB.putImageData(imgB, 0, 0);
  gR.putImageData(imgR, 0, 0);

  if (withJoints) {
    const rows = 6;
    const rh = size / rows;
    for (let r = 0; r < rows; r++) {
      const yy = r * rh;
      const off = (r % 2) * (size / 4);
      // Subtle per-block chromatic variation
      for (let c = 0; c < 2; c++) {
        const xx = (c * (size / 2) + off) % size;
        const delta = (rand() - 0.5) * 16;
        gC.fillStyle = delta > 0 ? `rgba(255,250,242,${delta / 255})` : `rgba(45,38,30,${-delta / 255})`;
        gC.fillRect(xx, yy, size / 2, rh);
      }
      gC.strokeStyle = 'rgba(48, 42, 36, 0.36)';
      gC.lineWidth = 2;
      gB.strokeStyle = '#1a1a1a';
      gB.lineWidth = 3;
      gC.beginPath(); gC.moveTo(0, yy); gC.lineTo(size, yy); gC.stroke();
      gB.beginPath(); gB.moveTo(0, yy); gB.lineTo(size, yy); gB.stroke();

      for (let c = 0; c < 2; c++) {
        const xx = (c * (size / 2) + off) % size;
        gC.beginPath(); gC.moveTo(xx, yy); gC.lineTo(xx, yy + rh); gC.stroke();
        gB.beginPath(); gB.moveTo(xx, yy); gB.lineTo(xx, yy + rh); gB.stroke();
      }
    }
  }

  return {
    map: finalizeTex(cCol, repeatX, repeatY, true),
    bumpMap: finalizeTex(cBmp, repeatX, repeatY, false),
    roughnessMap: finalizeTex(cRgh, repeatX, repeatY, false),
  };
}

/** Roman Volcanic Tufa Ashlar (Tufo Lionato) used extensively in the Colosseum's radial & hypogeum walls */
function createRomanTufa(repeatX = 3, repeatY = 2): PBRTextureSet {
  const size = 512;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  const cRgh = document.createElement('canvas');
  cCol.width = cBmp.width = cRgh.width = size;
  cCol.height = cBmp.height = cRgh.height = size;

  const gC = cCol.getContext('2d')!;
  const gB = cBmp.getContext('2d')!;
  const gR = cRgh.getContext('2d')!;
  const imgC = gC.createImageData(size, size);
  const imgB = gB.createImageData(size, size);
  const imgR = gR.createImageData(size, size);

  const n1 = makeValueNoise(721, 16);
  const n2 = makeValueNoise(722, 42);
  const rand = mulberry32(723);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const m = n1(x / size, y / size, 4);
      const pore = n2(x / size, y / size, 3);
      const pit = pore < 0.25 ? (0.25 - pore) * 2.5 : 0;
      const idx = (y * size + x) * 4;
      // Warm earthy volcanic tufo lionato (brownish-terracotta-taupe stone)
      imgC.data[idx] = Math.max(0, Math.min(255, (148 + (m - 0.5) * 34) - pit * 65));
      imgC.data[idx + 1] = Math.max(0, Math.min(255, (124 + (m - 0.5) * 28) - pit * 58));
      imgC.data[idx + 2] = Math.max(0, Math.min(255, (100 + (m - 0.5) * 24) - pit * 50));
      imgC.data[idx + 3] = 255;

      const bv = Math.max(0, Math.min(255, 145 + (m - 0.5) * 45 - pit * 130));
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bv;
      imgB.data[idx + 3] = 255;

      const rv = Math.max(150, Math.min(252, 224 + (pore - 0.5) * 35));
      imgR.data[idx] = imgR.data[idx + 1] = imgR.data[idx + 2] = rv;
      imgR.data[idx + 3] = 255;
    }
  }
  gC.putImageData(imgC, 0, 0);
  gB.putImageData(imgB, 0, 0);
  gR.putImageData(imgR, 0, 0);

  // Heavy Roman tufa ashlar block joints
  const rows = 6;
  const rh = size / rows;
  gC.strokeStyle = 'rgba(34, 26, 20, 0.48)';
  gC.lineWidth = 2.5;
  gB.strokeStyle = '#121212';
  gB.lineWidth = 3.5;
  for (let r = 0; r < rows; r++) {
    const yy = r * rh;
    const off = (r % 2) * (size / 4);
    for (let c = 0; c < 3; c++) {
      const xx = ((c * size) / 3 + off) % size;
      const shade = (rand() - 0.5) * 26;
      gC.fillStyle = shade > 0 ? `rgba(220,190,155,${shade / 255})` : `rgba(30,22,16,${-shade / 255})`;
      gC.fillRect(xx, yy, size / 3, rh);
    }
    gC.beginPath(); gC.moveTo(0, yy); gC.lineTo(size, yy); gC.stroke();
    gB.beginPath(); gB.moveTo(0, yy); gB.lineTo(size, yy); gB.stroke();
    for (let c = 0; c < 3; c++) {
      const xx = ((c * size) / 3 + off) % size;
      gC.beginPath(); gC.moveTo(xx, yy); gC.lineTo(xx, yy + rh); gC.stroke();
      gB.beginPath(); gB.moveTo(xx, yy); gB.lineTo(xx, yy + rh); gB.stroke();
    }
  }

  return {
    map: finalizeTex(cCol, repeatX, repeatY, true),
    bumpMap: finalizeTex(cBmp, repeatX, repeatY, false),
    roughnessMap: finalizeTex(cRgh, repeatX, repeatY, false),
  };
}

/** Roman Brick Opus Testaceum (used in upper radial walls, hypogeum & Stern/Valadier buttresses) */
function createColosseumBrick(repeatX = 4, repeatY = 3): PBRTextureSet {
  const w = 512;
  const h = 512;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  const cRgh = document.createElement('canvas');
  cCol.width = cBmp.width = cRgh.width = w;
  cCol.height = cBmp.height = cRgh.height = h;

  const gC = cCol.getContext('2d')!;
  const gB = cBmp.getContext('2d')!;
  const gR = cRgh.getContext('2d')!;
  const rand = mulberry32(731);
  const fbm = makeValueNoise(732, 20);

  gC.fillStyle = '#9c8f80';
  gC.fillRect(0, 0, w, h);
  gB.fillStyle = '#3c3c3c';
  gB.fillRect(0, 0, w, h);
  gR.fillStyle = '#e8e8e8';
  gR.fillRect(0, 0, w, h);

  const rows = 32;
  const rowH = h / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const isBip = r % 16 === 0;
    const bh = isBip ? rowH * 0.72 : rowH * 0.65;
    let x = -((r % 2) * 32 + rand() * 12);
    while (x < w + 32) {
      const bw = isBip ? 76 + rand() * 18 : 48 + rand() * 28;
      const n = fbm((x + bw * 0.5) / w, (y + bh * 0.5) / h, 3);
      const rr = Math.round(146 + (n - 0.5) * 40 + (rand() - 0.5) * 24);
      const gg = Math.round(98 + (n - 0.5) * 28 + (rand() - 0.5) * 18);
      const bb = Math.round(74 + (n - 0.5) * 22 + (rand() - 0.5) * 14);
      gC.fillStyle = `rgb(${rr},${gg},${bb})`;
      gC.fillRect(x, y + 1, bw - 2.5, bh);
      const bv = Math.round(165 + (rand() - 0.5) * 55);
      gB.fillStyle = `rgb(${bv},${bv},${bv})`;
      gB.fillRect(x, y + 1, bw - 2.5, bh);
      x += bw;
    }
  }

  return {
    map: finalizeTex(cCol, repeatX, repeatY, true),
    bumpMap: finalizeTex(cBmp, repeatX, repeatY, false),
    roughnessMap: finalizeTex(cRgh, repeatX, repeatY, false),
  };
}

/** Cast Roman Vault Opus Caementicium with timber centering plank lines */
function createVaultConcrete(repeatX = 4, repeatY = 4): PBRTextureSet {
  const size = 512;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  cCol.width = cBmp.width = size;
  cCol.height = cBmp.height = size;
  const gC = cCol.getContext('2d')!;
  const gB = cBmp.getContext('2d')!;
  const n = makeValueNoise(741, 20);
  const imgC = gC.createImageData(size, size);
  const imgB = gB.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = n(x / size, y / size, 4);
      const board = Math.floor((y / size) * 12);
      const boardShade = ((board * 37) % 11) / 11 - 0.5;
      const seam = ((y / size) * 12) % 1 < 0.05 ? -22 : 0;
      const idx = (y * size + x) * 4;
      imgC.data[idx] = Math.max(0, Math.min(255, 168 + (v - 0.5) * 34 + boardShade * 14 + seam));
      imgC.data[idx + 1] = Math.max(0, Math.min(255, 158 + (v - 0.5) * 30 + boardShade * 12 + seam));
      imgC.data[idx + 2] = Math.max(0, Math.min(255, 145 + (v - 0.5) * 28 + boardShade * 10 + seam));
      imgC.data[idx + 3] = 255;

      const bv = Math.max(0, Math.min(255, 136 + (v - 0.5) * 45 + seam * 2));
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bv;
      imgB.data[idx + 3] = 255;
    }
  }
  gC.putImageData(imgC, 0, 0);
  gB.putImageData(imgB, 0, 0);
  return {
    map: finalizeTex(cCol, repeatX, repeatY, true),
    bumpMap: finalizeTex(cBmp, repeatX, repeatY, false),
  };
}

/** Honed White Carrara Marble Cavea Seating Tiers (fine horizontal tier bands + subtle marble veining) */
function createMarbleCavea(repeatX = 18, repeatY = 6): PBRTextureSet {
  const size = 512;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  const cRgh = document.createElement('canvas');
  cCol.width = cBmp.width = cRgh.width = size;
  cCol.height = cBmp.height = cRgh.height = size;
  const gC = cCol.getContext('2d')!;
  const gB = cBmp.getContext('2d')!;
  const gR = cRgh.getContext('2d')!;
  const n = makeValueNoise(751, 16);
  const imgC = gC.createImageData(size, size);
  const imgB = gB.createImageData(size, size);
  const imgR = gR.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const vf = y / size;
    for (let x = 0; x < size; x++) {
      const uf = x / size;
      const m = n(uf, vf, 4);
      const vein = Math.pow(Math.max(0, 1 - Math.abs(Math.sin((uf * 2 + vf * 2.5 + m * 2.2) * Math.PI * 2))), 5) * 0.22;
      const stepPhase = (vf * 8) % 1;
      const riserAO = stepPhase < 0.16 ? 0.80 : stepPhase < 0.24 ? 0.92 : 1.0;
      const idx = (y * size + x) * 4;
      const baseR = (232 * (1 - vein) + 178 * vein) * (0.94 + m * 0.08) * riserAO;
      const baseG = (228 * (1 - vein) + 174 * vein) * (0.94 + m * 0.08) * riserAO;
      const baseB = (220 * (1 - vein) + 168 * vein) * (0.94 + m * 0.08) * riserAO;
      imgC.data[idx] = Math.max(0, Math.min(255, baseR));
      imgC.data[idx + 1] = Math.max(0, Math.min(255, baseG));
      imgC.data[idx + 2] = Math.max(0, Math.min(255, baseB));
      imgC.data[idx + 3] = 255;

      const bv = Math.round(stepPhase < 0.14 ? 42 : 185 + (m - 0.5) * 28);
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bv;
      imgB.data[idx + 3] = 255;

      const rv = Math.round(108 + (m - 0.5) * 35);
      imgR.data[idx] = imgR.data[idx + 1] = imgR.data[idx + 2] = rv;
      imgR.data[idx + 3] = 255;
    }
  }
  gC.putImageData(imgC, 0, 0);
  gB.putImageData(imgB, 0, 0);
  gR.putImageData(imgR, 0, 0);

  return {
    map: finalizeTex(cCol, repeatX, repeatY, true),
    bumpMap: finalizeTex(cBmp, repeatX, repeatY, false),
    roughnessMap: finalizeTex(cRgh, repeatX, repeatY, false),
  };
}

/** Roman Arena Compacted Sand (Harena) with subtle trapdoor seams & raked sand grain */
function createArenaSand(): PBRTextureSet {
  const size = 1024;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  cCol.width = cBmp.width = size;
  cCol.height = cBmp.height = size;
  const gC = cCol.getContext('2d')!;
  const gB = cBmp.getContext('2d')!;
  const n1 = makeValueNoise(761, 20);
  const rand = mulberry32(762);
  const imgC = gC.createImageData(size, size);
  const imgB = gB.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const macro = n1(x / size, y / size, 4);
      const grain = (rand() - 0.5) * 18;
      // Natural pale warm ochre-sand (muted travertine/river sand, refined & realistic)
      const idx = (y * size + x) * 4;
      imgC.data[idx] = Math.max(0, Math.min(255, 210 + (macro - 0.5) * 28 + grain));
      imgC.data[idx + 1] = Math.max(0, Math.min(255, 194 + (macro - 0.5) * 24 + grain));
      imgC.data[idx + 2] = Math.max(0, Math.min(255, 166 + (macro - 0.5) * 20 + grain));
      imgC.data[idx + 3] = 255;

      const bv = Math.max(0, Math.min(255, 128 + (macro - 0.5) * 42 + grain * 1.4));
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bv;
      imgB.data[idx + 3] = 255;
    }
  }
  gC.putImageData(imgC, 0, 0);
  gB.putImageData(imgB, 0, 0);

  // Subtle wooden trapdoor hatches outline under thin sand cover (matching Archivo cutaway!)
  gC.strokeStyle = 'rgba(110, 92, 70, 0.42)';
  gC.lineWidth = 3;
  gB.strokeStyle = '#555555';
  gB.lineWidth = 4;
  // Longitudinal central hatches
  for (let i = 0; i < 6; i++) {
    const hx = 190 + i * 112;
    gC.strokeRect(hx, size * 0.46, 74, 42);
    gB.strokeRect(hx, size * 0.46, 74, 42);
  }
  // Curved elliptical ring trapdoors
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    const cx = size / 2 + Math.cos(a) * size * 0.36;
    const cy = size / 2 + Math.sin(a) * size * 0.34;
    gC.save();
    gC.translate(cx, cy);
    gC.rotate(a);
    gC.strokeRect(-14, -22, 28, 44);
    gC.restore();
    gB.save();
    gB.translate(cx, cy);
    gB.rotate(a);
    gB.strokeRect(-14, -22, 28, 44);
    gB.restore();
  }

  return {
    map: finalizeTex(cCol, 1, 1, true),
    bumpMap: finalizeTex(cBmp, 1, 1, false),
  };
}

/** Heavy Structural Oak/Cedar Timber Planks for Arena Tabulatum, Lifts & Masts */
function createTimberDeck(): PBRTextureSet {
  const size = 512;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  cCol.width = cBmp.width = size;
  cCol.height = cBmp.height = size;
  const gC = cCol.getContext('2d')!;
  const gB = cBmp.getContext('2d')!;
  const n = makeValueNoise(771, 18);
  const imgC = gC.createImageData(size, size);
  const imgB = gB.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const grain = n((x / size) * 0.3, (y / size) * 4.5, 4);
      const ring = Math.sin((y / size) * 32 + grain * 5) * 0.5 + 0.5;
      const plankSeam = ((y / size) * 10) % 1 < 0.04 ? -34 : 0;
      const idx = (y * size + x) * 4;
      imgC.data[idx] = Math.max(0, Math.min(255, 114 + ring * 24 + (grain - 0.5) * 20 + plankSeam));
      imgC.data[idx + 1] = Math.max(0, Math.min(255, 86 + ring * 18 + (grain - 0.5) * 16 + plankSeam));
      imgC.data[idx + 2] = Math.max(0, Math.min(255, 62 + ring * 12 + (grain - 0.5) * 12 + plankSeam));
      imgC.data[idx + 3] = 255;

      const bv = Math.max(0, Math.min(255, 128 + ring * 45 + plankSeam * 2));
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bv;
      imgB.data[idx + 3] = 255;
    }
  }
  gC.putImageData(imgC, 0, 0);
  gB.putImageData(imgB, 0, 0);
  return {
    map: finalizeTex(cCol, 4, 4, true),
    bumpMap: finalizeTex(cBmp, 4, 4, false),
  };
}

/** Woven Unbleached Roman Linen Canvas for the Velarium Sails */
function createVelariumCanvas(): PBRTextureSet {
  const size = 512;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  cCol.width = cBmp.width = size;
  cCol.height = cBmp.height = size;
  const gC = cCol.getContext('2d')!;
  const gB = cBmp.getContext('2d')!;
  const n = makeValueNoise(781, 24);
  const imgC = gC.createImageData(size, size);
  const imgB = gB.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const weave = ((x % 4 < 2 ? 1 : -1) * (y % 4 < 2 ? 1 : -1)) * 5;
      const cloth = n(x / size, y / size, 3);
      const stitch = (y % 64 < 3 || x % 128 < 2) ? -14 : 0;
      const idx = (y * size + x) * 4;
      imgC.data[idx] = Math.max(0, Math.min(255, 224 + (cloth - 0.5) * 18 + weave + stitch));
      imgC.data[idx + 1] = Math.max(0, Math.min(255, 217 + (cloth - 0.5) * 16 + weave + stitch));
      imgC.data[idx + 2] = Math.max(0, Math.min(255, 202 + (cloth - 0.5) * 16 + weave + stitch));
      imgC.data[idx + 3] = 255;
      const bv = Math.max(0, Math.min(255, 130 + weave * 4 + stitch * 2));
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bv;
      imgB.data[idx + 3] = 255;
    }
  }
  gC.putImageData(imgC, 0, 0);
  gB.putImageData(imgB, 0, 0);
  return {
    map: finalizeTex(cCol, 2, 2, true),
    bumpMap: finalizeTex(cBmp, 2, 2, false),
  };
}

/** Patinated Roman Bronze Clipeus Shield (Attic Medallion) */
function createBronzeShield(): PBRTextureSet {
  const size = 256;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  cCol.width = cBmp.width = size;
  cCol.height = cBmp.height = size;
  const gC = cCol.getContext('2d')!;
  const gB = cBmp.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const grad = gC.createRadialGradient(cx, cy, 8, cx, cy, size * 0.48);
  grad.addColorStop(0, '#9c835d');
  grad.addColorStop(0.28, '#6e5a3e');
  grad.addColorStop(0.75, '#5b4b35');
  grad.addColorStop(0.92, '#7d694a');
  grad.addColorStop(1, '#3d3326');
  gC.fillStyle = grad;
  gC.fillRect(0, 0, size, size);

  const bGrad = gB.createRadialGradient(cx, cy, 6, cx, cy, size * 0.48);
  bGrad.addColorStop(0, '#ffffff');
  bGrad.addColorStop(0.22, '#999999');
  bGrad.addColorStop(0.78, '#c8c8c8');
  bGrad.addColorStop(0.9, '#ffffff');
  bGrad.addColorStop(1, '#404040');
  gB.fillStyle = bGrad;
  gB.fillRect(0, 0, size, size);

  return {
    map: finalizeTex(cCol, 1, 1, true),
    bumpMap: finalizeTex(cBmp, 1, 1, false),
  };
}

export function createColosseumTextureLibrary(): ColosseumTextureLibrary {
  const lib: Omit<ColosseumTextureLibrary, 'dispose'> = {
    travertineAshlar: createTravertineAshlar(2, 2, true),
    travertineDetail: createTravertineAshlar(1, 1, false),
    romanTufa: createRomanTufa(3, 2),
    opusTestaceum: createColosseumBrick(4, 3),
    vaultConcrete: createVaultConcrete(4, 3),
    marbleCavea: createMarbleCavea(20, 6),
    marblePodium: createMarbleCavea(6, 2),
    arenaSand: createArenaSand(),
    timberDeck: createTimberDeck(),
    velariumCanvas: createVelariumCanvas(),
    bronzeShield: createBronzeShield(),
    travertinePiazza: createTravertineAshlar(14, 14, true),
  };

  return {
    ...lib,
    dispose: () => {
      const disposeSet = (s: PBRTextureSet) => {
        s.map.dispose();
        s.bumpMap.dispose();
        s.roughnessMap?.dispose();
      };
      disposeSet(lib.travertineAshlar);
      disposeSet(lib.travertineDetail);
      disposeSet(lib.romanTufa);
      disposeSet(lib.opusTestaceum);
      disposeSet(lib.vaultConcrete);
      disposeSet(lib.marbleCavea);
      disposeSet(lib.marblePodium);
      disposeSet(lib.arenaSand);
      disposeSet(lib.timberDeck);
      disposeSet(lib.velariumCanvas);
      disposeSet(lib.bronzeShield);
      disposeSet(lib.travertinePiazza);
    },
  };
}

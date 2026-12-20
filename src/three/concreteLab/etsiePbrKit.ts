import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/* ============================================================================
 * HARQ · ETSIE PHOTOREALISTIC PBR KIT (METER SCALE)
 * Shares the EXACT real scanned PBR textures, metal shaders, contact AO decals,
 * industrial decals, and workshop furniture aesthetic of LABORATORIO-VIRTUAL-ETSIE.
 * ============================================================================ */

export const etsieAssetUrl = (file: string) =>
  `${import.meta.env.BASE_URL || './'}etsie-lab/${file}`;

export function seededRand(seed = 37): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  opts: { srgb?: boolean; repeat?: [number, number] } = {}
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (opts.repeat) t.repeat.set(opts.repeat[0], opts.repeat[1]);
  t.needsUpdate = true;
  return t;
}

// Module-level texture cache so HDRI & PBR jpgs stay resident on GPU across mounts/modes
interface SharedTexCache {
  floorDiff: THREE.Texture;
  floorRough: THREE.Texture;
  concreteDiff: THREE.Texture;
  concreteNorm: THREE.Texture;
  gravelDiff: THREE.Texture;
  gravelNorm: THREE.Texture;
  metalDiff: THREE.Texture;
  metalRough: THREE.Texture;
  scratch: THREE.CanvasTexture;
  machined: THREE.CanvasTexture;
  patina: THREE.CanvasTexture;
  poresAO: THREE.CanvasTexture;
  aoRadial: THREE.CanvasTexture;
  rebarBump: THREE.CanvasTexture;
  soilDiff: THREE.CanvasTexture;
  woodDiff: THREE.CanvasTexture;
  phenolicDiff: THREE.CanvasTexture;
  rulerDiff: THREE.CanvasTexture;
  cementBag: THREE.CanvasTexture;
  cementBagBump: THREE.CanvasTexture;
  gradGlass: THREE.CanvasTexture;
  floorStainTex: THREE.CanvasTexture;
  cementDustTex: THREE.CanvasTexture;
  wetPuddleTex: THREE.CanvasTexture;
  dustPuffTex: THREE.CanvasTexture;
}

let cachedTex: SharedTexCache | null = null;
const loader = new THREE.TextureLoader();

function loadPbr(file: string, srgb: boolean, rx = 1, ry = 1): THREE.Texture {
  const t = loader.load(etsieAssetUrl(file));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return t;
}

function getSharedTextures(): SharedTexCache {
  if (cachedTex) return cachedTex;

  const floorDiff = loadPbr('concrete_floor_02_Diffuse.jpg', true, 7, 5);
  const floorRough = loadPbr('concrete_floor_02_Rough.jpg', false, 7, 5);
  const concreteDiff = loadPbr('rough_concrete_Diffuse.jpg', true, 1.5, 1.5);
  const concreteNorm = loadPbr('rough_concrete_nor_gl.jpg', false, 1.5, 1.5);
  const gravelDiff = loadPbr('gravel_embedded_concrete_Diffuse.jpg', true, 1.5, 1.5);
  const gravelNorm = loadPbr('gravel_embedded_concrete_nor_gl.jpg', false, 1.5, 1.5);
  const metalDiff = loadPbr('metal_plate_Diffuse.jpg', true, 1, 1);
  const metalRough = loadPbr('metal_plate_Rough.jpg', false, 2, 2);

  // Anisotropic brushed/scratched steel map (from workshop.js)
  const scratch = makeCanvasTex(1024, 1024, (ctx, w, h) => {
    const r = seededRand(37);
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = r() * 26;
      for (let x = 0; x < w; x++) {
        const i = 4 * (x + y * w);
        const val = 192 + v + r() * 42;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = val;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    for (let i = 0; i < 2400; i++) {
      const x = r() * w;
      const y = r() * h;
      const ang = r() * Math.PI * 2;
      const len = 76 * r() ** 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.lineWidth = r() * 1.6;
      ctx.strokeStyle = `rgba(20,15,12,${r() * 0.34})`;
      ctx.stroke();
    }
  });

  // Lathed/machined steel groove map (from workshop.js)
  const machined = makeCanvasTex(
    1024,
    1024,
    (ctx, w, h) => {
      const r = seededRand(73);
      ctx.fillStyle = '#b9b9b9';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < h; i++) {
        ctx.fillStyle = `rgba(12,12,12,${0.03 + r() * 0.22})`;
        ctx.fillRect(0, i, w, 1);
      }
      for (let i = 0; i < 1800; i++) {
        ctx.beginPath();
        const x = r() * w;
        const y = r() * h;
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + r() * 31, y + r() * 18, x + r() ** 4 * 164, y + (r() - 0.5) * 53);
        ctx.strokeStyle = r() > 0.5 ? '#07050333' : '#ffffff65';
        ctx.lineWidth = r() * 2.1;
        ctx.stroke();
      }
    },
    { srgb: false }
  );

  // Galvanized patina (from abrams.js)
  const patina = makeCanvasTex(1024, 1024, (ctx, w, h) => {
    const r = seededRand(803);
    ctx.fillStyle = '#ececeb';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) {
      const x = w * r();
      const y = h * r();
      ctx.fillStyle = `rgba(35,31,24,${r() * 0.3})`;
      if (i % 2) {
        ctx.beginPath();
        ctx.ellipse(x, y, 1 + r() * 2, r() ** 3 * 88, 0.12 * (r() - 0.5), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, r() * 2, r() * 7);
      }
    }
    for (let i = 0; i < 240; i++) {
      const x = r() * w;
      const y = r() ** 5 * 48 + (r() > 0.5 ? 0 : 980);
      ctx.fillStyle = `rgba(47,44,41,${r() * 0.58})`;
      ctx.beginPath();
      ctx.ellipse(x, y, 2 + r() * 12, 2 + r() * 9, r(), 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Concrete air-void pores AO map (from specimen.js)
  const poresAO = makeCanvasTex(
    1024,
    1024,
    (ctx, w, h) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      const r = seededRand(427);
      for (let i = 0; i < 8500; i++) {
        const x = w * r();
        const y = h * r();
        const a = 0.65 + 7.5 * r() ** 16;
        const b = a * (0.5 + 0.7 * r());
        ctx.beginPath();
        ctx.ellipse(x, y + 0.8, a * 1.1, b * 1.1, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(14,11,8,${0.36 + r() * 0.58})`;
        ctx.fill();
      }
    },
    { srgb: false }
  );

  // Soft radial contact AO shadow (from workshop.js)
  const aoRadial = makeCanvasTex(256, 256, (ctx) => {
    const gr = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(0,0,0,0.88)');
    gr.addColorStop(0.55, 'rgba(0,0,0,0.52)');
    gr.addColorStop(0.8, 'rgba(0,0,0,0.2)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 256, 256);
  });

  // Helical rebar bump pattern
  const rebarBump = makeCanvasTex(
    256,
    256,
    (ctx) => {
      ctx.fillStyle = '#5a5a5a';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 10;
      for (let y = -256; y < 512; y += 26) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y + 72);
        ctx.stroke();
      }
    },
    { srgb: false, repeat: [1, 10] }
  );

  // Geotechnical soil strata map
  const soilDiff = makeCanvasTex(
    512,
    512,
    (ctx, w, h) => {
      const r = seededRand(9012);
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#6e5c4a');
      grad.addColorStop(0.35, '#59483a');
      grad.addColorStop(0.7, '#4a3f35');
      grad.addColorStop(1, '#39332d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 9500; i++) {
        const x = r() * w;
        const y = r() * h;
        ctx.fillStyle = r() > 0.5 ? 'rgba(210,188,154,0.18)' : 'rgba(22,18,14,0.24)';
        ctx.fillRect(x, y, 2 + r() * 5, 1 + r() * 2.5);
      }
      // Subtle horizontal strata bands & pebbles
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = 'rgba(30,24,18,0.16)';
        ctx.fillRect(0, 75 + b * 92, w, 12 + r() * 14);
      }
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = r() > 0.5 ? '#8e8476' : '#4a453f';
        ctx.beginPath();
        ctx.ellipse(r() * w, r() * h, 2 + r() * 6, 1.5 + r() * 4, r(), 0, Math.PI * 2);
        ctx.fill();
      }
    },
    { repeat: [2, 1] }
  );

  // Realistic raw Euro-pallet wood grain
  const woodDiff = makeCanvasTex(512, 512, (ctx, w, h) => {
    const r = seededRand(515);
    ctx.fillStyle = '#aa875d';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const shade = Math.floor((Math.sin(y * 0.09) * 14 + (r() - 0.5) * 18));
      ctx.fillStyle = `rgba(${110 + shade},${82 + shade},${52 + shade},0.4)`;
      ctx.fillRect(0, y, w, 2);
    }
    for (let i = 0; i < 65; i++) {
      ctx.strokeStyle = `rgba(60,40,22,${0.12 + r() * 0.22})`;
      ctx.beginPath();
      ctx.moveTo(0, r() * h);
      ctx.bezierCurveTo(w * 0.3, r() * h, w * 0.7, r() * h, w, r() * h);
      ctx.lineWidth = 0.8 + r() * 1.4;
      ctx.stroke();
    }
  });

  // Dark phenolic formwork plywood with tie-grid
  const phenolicDiff = makeCanvasTex(512, 512, (ctx, w, h) => {
    const r = seededRand(312);
    ctx.fillStyle = '#4e3124';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3600; i++) {
      ctx.fillStyle = r() > 0.5 ? 'rgba(95,60,40,0.22)' : 'rgba(25,14,10,0.22)';
      ctx.fillRect(r() * w, r() * h, 12 + r() * 40, 2);
    }
    ctx.strokeStyle = 'rgba(18,12,8,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    for (const x of [96, 256, 416]) {
      for (const y of [128, 384]) {
        ctx.fillStyle = '#1b1d20';
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#737980';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  });

  // Yellow Abrams metric ruler (from abrams.js)
  const rulerDiff = makeCanvasTex(128, 2048, (ctx, w, h) => {
    ctx.fillStyle = '#ecba37';
    ctx.fillRect(0, 0, w, h);
    for (let j = 0; j <= 300; j++) {
      const y = h - (j * h) / 300;
      ctx.fillStyle = j % 100 === 0 ? '#ab230d' : '#17191b';
      ctx.fillRect(0, y, j % 10 === 0 ? 47 : j % 5 === 0 ? 33 : 19, j % 10 === 0 ? 4 : 2);
      if (j % 10 === 0) {
        ctx.font = 'bold 34px Arial';
        ctx.fillText(String(j / 10), 53, y + 11);
      }
    }
  });

  // Photorealistic kraft cement sack (paper fiber creases, sewn end stitching, dust smudges, barcode)
  const cementBag = makeCanvasTex(512, 512, (ctx, w, h) => {
    const r = seededRand(88);
    ctx.fillStyle = '#ba9a72';
    ctx.fillRect(0, 0, w, h);
    // Kraft paper fibers & grain
    for (let i = 0; i < 11000; i++) {
      const x = r() * w;
      const y = r() * h;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(72,49,26,0.16)' : i % 3 === 1 ? 'rgba(248,238,215,0.11)' : 'rgba(138,108,74,0.14)';
      ctx.fillRect(x, y, 2 + r() * 4, 1 + r() * 2);
    }
    // Natural vertical/diagonal compression creases
    for (let i = 0; i < 24; i++) {
      const gx = r() * w;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(54,36,20,0.22)' : 'rgba(255,244,224,0.14)';
      ctx.lineWidth = 1.5 + r() * 4.5;
      ctx.beginPath();
      ctx.moveTo(gx, r() * h * 0.4);
      ctx.quadraticCurveTo(gx + (r() - 0.5) * 44, h * 0.5, gx + (r() - 0.5) * 32, h * (0.6 + r() * 0.4));
      ctx.stroke();
    }
    // Stitched sewn kraft seams top & bottom
    for (const sy of [22, h - 22]) {
      ctx.fillStyle = '#755c3e';
      ctx.fillRect(0, sy - 10, w, 20);
      ctx.strokeStyle = '#efe6d0';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(6, sy);
      ctx.lineTo(w - 6, sy);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Bold industrial print band
    ctx.fillStyle = '#20252a';
    ctx.fillRect(0, 126, w, 134);
    ctx.fillStyle = '#e85a14';
    ctx.fillRect(0, 126, 38, 134);
    ctx.fillRect(0, 250, w, 10);
    ctx.fillStyle = '#f2f4f6';
    ctx.font = 'bold 46px Arial';
    ctx.fillText('CEM II/A-L 42,5 R', 54, 186);
    ctx.fillStyle = '#ffb885';
    ctx.font = '600 22px monospace';
    ctx.fillText('UNE-EN 197-1 · PORTLAND', 54, 224);
    ctx.fillStyle = '#1b1e22';
    ctx.font = 'bold 34px Arial';
    ctx.fillText('25 kg · ETSIE / HARQ', 48, 336);
    ctx.fillStyle = '#3b4046';
    ctx.font = 'bold 19px monospace';
    ctx.fillText('RD 470/2021 · CE 0099-CPR', 48, 372);
    // Mini barcode bottom right
    ctx.fillStyle = 'rgba(24,26,28,0.82)';
    for (let bx = 370; bx < 476; bx += 4) {
      if ((bx * 13) % 7 > 2) ctx.fillRect(bx, 316, (bx % 8 === 0 ? 3 : 1.5), 54);
    }
    // Grey Portland cement powder dusting along folds & corners
    for (let i = 0; i < 42; i++) {
      const cx = r() < 0.7 ? (r() < 0.5 ? r() * 140 : w - r() * 140) : r() * w;
      const cy = r() < 0.7 ? (r() < 0.5 ? r() * 130 : h - r() * 130) : r() * h;
      const rad = 24 + r() * 68;
      const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      gr.addColorStop(0, `rgba(182,184,180,${0.12 + r() * 0.2})`);
      gr.addColorStop(1, 'rgba(182,184,180,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
  });

  // Wrinkled kraft paper bump map
  const cementBagBump = makeCanvasTex(512, 512, (ctx, w, h) => {
    const r = seededRand(199);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      const x1 = r() * w;
      const y1 = r() * h;
      ctx.strokeStyle = i % 2 ? 'rgba(240,240,240,0.34)' : 'rgba(24,24,24,0.34)';
      ctx.lineWidth = 2 + r() * 6;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(x1 + (r() - 0.5) * 90, y1 + (r() - 0.5) * 90, x1 + (r() - 0.5) * 140, y1 + (r() - 0.5) * 140);
      ctx.stroke();
    }
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(r() * w, r() * h, 2, 2);
    }
  }, { srgb: false });

  // Dried concrete mortar splatters & aggregate residue decal
  const floorStainTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    const r = seededRand(309);
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      const cx = 120 + r() * 272;
      const cy = 120 + r() * 272;
      const rad = 28 + r() * 88;
      const g = ctx.createRadialGradient(cx, cy, rad * 0.15, cx, cy, rad);
      g.addColorStop(0, `rgba(116,118,112,${0.32 + r() * 0.25})`);
      g.addColorStop(0.6, `rgba(92,94,89,${0.18 + r() * 0.15})`);
      g.addColorStop(1, 'rgba(92,94,89,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad, rad * (0.65 + r() * 0.45), r() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 140; i++) {
      const ang = r() * Math.PI * 2;
      const dist = Math.sqrt(r()) * 210;
      const sx = w / 2 + Math.cos(ang) * dist;
      const sy = h / 2 + Math.sin(ang) * dist;
      ctx.fillStyle = r() > 0.35 ? `rgba(136,138,132,${0.25 + r() * 0.4})` : `rgba(52,54,52,${0.25 + r() * 0.35})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + r() * 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { repeat: [1, 1] });

  // Soft spilled grey Portland cement powder patch
  const cementDustTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    const r = seededRand(412);
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) {
      const cx = w / 2 + (r() - 0.5) * 190;
      const cy = h / 2 + (r() - 0.5) * 190;
      const rad = 36 + r() * 110;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, `rgba(196,198,192,${0.22 + r() * 0.22})`);
      g.addColorStop(0.55, `rgba(168,170,164,${0.12 + r() * 0.1})`);
      g.addColorStop(1, 'rgba(168,170,164,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 320; i++) {
      const ang = r() * Math.PI * 2;
      const dist = r() * 215;
      ctx.fillStyle = `rgba(210,210,202,${0.18 + r() * 0.32})`;
      ctx.fillRect(w / 2 + Math.cos(ang) * dist, h / 2 + Math.sin(ang) * dist, 1 + r() * 2.5, 1 + r() * 2.5);
    }
  }, { repeat: [1, 1] });

  // Glossy damp concrete spill puddle
  const wetPuddleTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    const r = seededRand(519);
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      const cx = w / 2 + (r() - 0.5) * 120;
      const cy = h / 2 + (r() - 0.5) * 120;
      const rad = 55 + r() * 92;
      const g = ctx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
      g.addColorStop(0, 'rgba(30,38,44,0.62)');
      g.addColorStop(0.7, 'rgba(36,44,52,0.42)');
      g.addColorStop(1, 'rgba(36,44,52,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad, rad * (0.55 + r() * 0.4), r() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { repeat: [1, 1] });

  // Volumetric radial dust / mist puff sprite texture
  const dustPuffTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(225,226,220,0.85)');
    g.addColorStop(0.35, 'rgba(202,204,198,0.52)');
    g.addColorStop(0.7, 'rgba(182,184,180,0.18)');
    g.addColorStop(1, 'rgba(182,184,180,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { repeat: [1, 1] });

  // Graduated glass markings for dosing cylinder (subtle borosilicate tint + specular streak + crisp graduations)
  const gradGlass = makeCanvasTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(206, 232, 248, 0.28)';
    ctx.fillRect(0, 0, w, h);
    const sheen = ctx.createLinearGradient(0, 0, w, 0);
    sheen.addColorStop(0.0, 'rgba(255,255,255,0.0)');
    sheen.addColorStop(0.18, 'rgba(255,255,255,0.38)');
    sheen.addColorStop(0.28, 'rgba(255,255,255,0.04)');
    sheen.addColorStop(0.76, 'rgba(255,255,255,0.22)');
    sheen.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(0, 0, w, 10);
    ctx.fillRect(0, h - 10, w, 10);
    ctx.strokeStyle = 'rgba(248,252,255,0.95)';
    ctx.fillStyle = 'rgba(248,252,255,0.98)';
    ctx.font = 'bold 22px monospace';
    for (let i = 1; i <= 10; i++) {
      const y = 470 - i * 42;
      ctx.lineWidth = i % 2 === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(i % 2 === 0 ? 115 : 82, y);
      ctx.stroke();
      if (i % 2 === 0) ctx.fillText(`${i * 2} L`, 124, y + 7);
    }
  });

  cachedTex = {
    floorDiff,
    floorRough,
    concreteDiff,
    concreteNorm,
    gravelDiff,
    gravelNorm,
    metalDiff,
    metalRough,
    scratch,
    machined,
    patina,
    poresAO,
    aoRadial,
    rebarBump,
    soilDiff,
    woodDiff,
    phenolicDiff,
    rulerDiff,
    cementBag,
    cementBagBump,
    gradGlass,
    floorStainTex,
    cementDustTex,
    wetPuddleTex,
    dustPuffTex,
  };
  return cachedTex;
}

export interface EtsiePbrKit {
  // Authentic ETSIE workshop metal & cabinet materials
  chrome: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  paint: THREE.MeshStandardMaterial;
  cream: THREE.MeshStandardMaterial;
  black: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  yellow: THREE.MeshStandardMaterial;
  red: THREE.MeshStandardMaterial;
  galvanized: THREE.MeshStandardMaterial;
  wornPlate: THREE.MeshStandardMaterial;
  spindle: THREE.MeshStandardMaterial;
  parker: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  gradGlass: THREE.MeshPhysicalMaterial;
  // Authentic scanned concrete & aggregate materials
  concreteRaw: THREE.MeshStandardMaterial;
  concreteCore: THREE.MeshStandardMaterial;
  concreteFresh: THREE.MeshStandardMaterial;
  concreteMud: THREE.MeshStandardMaterial;
  concreteLean: THREE.MeshStandardMaterial;
  concreteXray: THREE.MeshPhysicalMaterial;
  // Realistic deformed rebar materials
  rebarGunmetal: THREE.MeshStandardMaterial;
  rebarOxide: THREE.MeshStandardMaterial;
  rebarPrimary: THREE.MeshStandardMaterial;
  rebarSecondary: THREE.MeshStandardMaterial;
  rebarStirrup: THREE.MeshStandardMaterial;
  rebarHighlight: THREE.MeshStandardMaterial;
  // Props, soil, liquids, formwork & force arrows
  wood: THREE.MeshStandardMaterial;
  cementBag: THREE.MeshStandardMaterial;
  phenolic: THREE.MeshStandardMaterial;
  gloveMat: THREE.MeshStandardMaterial;
  sleeveMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshStandardMaterial;
  floorStainTex: THREE.CanvasTexture;
  cementDustTex: THREE.CanvasTexture;
  wetPuddleTex: THREE.CanvasTexture;
  dustPuffTex: THREE.CanvasTexture;
  wafflePoly: THREE.MeshStandardMaterial;
  soil: THREE.MeshStandardMaterial;
  sand: THREE.MeshStandardMaterial;
  gravel: THREE.MeshStandardMaterial;
  water: THREE.MeshPhysicalMaterial;
  sikaAmber: THREE.MeshPhysicalMaterial;
  forceComp: THREE.MeshStandardMaterial;
  forceTens: THREE.MeshStandardMaterial;
  forceNeutral: THREE.MeshStandardMaterial;
  // Floor & decal textures
  floorMat: THREE.MeshStandardMaterial;
  aoTex: THREE.Texture;
  rulerTex: THREE.Texture;
  decalMat: (
    str: string,
    fg?: string,
    bg?: string,
    aspect?: number,
    size?: number
  ) => THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createEtsiePbrKit(): EtsiePbrKit {
  const tx = getSharedTextures();
  const ownedMats: THREE.Material[] = [];
  const ownedDecals = new Map<string, THREE.MeshStandardMaterial>();
  const ownedDecalTexs: THREE.Texture[] = [];

  const track = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  const makeMetal = (color: number, roughness = 0.34) =>
    track(
      new THREE.MeshStandardMaterial({
        color,
        metalness: 0.93,
        roughness,
        map: tx.scratch,
        roughnessMap: tx.metalRough,
        bumpMap: tx.scratch,
        bumpScale: 0.012,
      })
    );

  const chrome = makeMetal(0xf7fbff, 0.28);
  const steel = makeMetal(0xb8c2c9, 0.46);
  const iron = makeMetal(0x696b70, 0.62);
  const brass = makeMetal(0xe4b678, 0.44);

  const dark = track(
    new THREE.MeshStandardMaterial({
      color: 0x2a3036,
      metalness: 0.48,
      roughness: 0.42,
      bumpMap: tx.metalRough,
      bumpScale: 0.018,
    })
  );
  const paint = track(
    new THREE.MeshStandardMaterial({
      color: 0xff6419,
      metalness: 0.32,
      roughness: 0.4,
      bumpMap: tx.metalRough,
      bumpScale: 0.016,
    })
  );
  const cream = track(
    new THREE.MeshStandardMaterial({
      color: 0xd0d5d4,
      metalness: 0.28,
      roughness: 0.46,
    })
  );
  const black = track(
    new THREE.MeshStandardMaterial({
      color: 0x16181a,
      metalness: 0.13,
      roughness: 0.62,
    })
  );
  const yellow = track(
    new THREE.MeshStandardMaterial({
      color: 0xffb000,
      metalness: 0.18,
      roughness: 0.44,
    })
  );
  const red = track(
    new THREE.MeshStandardMaterial({
      color: 0xed2814,
      metalness: 0.2,
      roughness: 0.4,
    })
  );
  const galvanized = track(
    new THREE.MeshStandardMaterial({
      color: 0xa6a6a2,
      metalness: 0.88,
      roughness: 0.52,
      map: tx.patina,
      roughnessMap: tx.metalRough,
      bumpMap: tx.metalRough,
      bumpScale: 0.016,
      side: THREE.DoubleSide,
    })
  );
  const wornPlate = track(
    new THREE.MeshStandardMaterial({
      color: 0x696b6b,
      metalness: 0.8,
      roughness: 0.39,
      map: tx.patina,
      bumpMap: tx.metalRough,
      bumpScale: 0.012,
    })
  );
  const spindle = track(
    new THREE.MeshStandardMaterial({
      color: 0xe4e4e6,
      metalness: 0.91,
      roughness: 0.38,
      map: tx.scratch,
      roughnessMap: tx.machined,
      bumpMap: tx.machined,
      bumpScale: 0.01,
    })
  );
  const parker = track(
    new THREE.MeshStandardMaterial({
      color: 0x15191b,
      metalness: 0.63,
      roughness: 0.36,
      map: tx.machined,
    })
  );

  const clearGlass = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x9dd4e0,
      metalness: 0.15,
      roughness: 0.09,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const gradGlass = track(
    new THREE.MeshPhysicalMaterial({
      map: tx.gradGlass,
      color: 0xeaf6ff,
      metalness: 0.1,
      roughness: 0.08,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  // Scanned concrete & aggregate PBR materials (from specimen.js / abrams.js)
  const concreteRaw = track(
    new THREE.MeshStandardMaterial({
      color: 0xc2c2c0,
      metalness: 0.015,
      roughness: 0.78,
      map: tx.concreteDiff,
      normalMap: tx.concreteNorm,
      normalScale: new THREE.Vector2(0.42, 0.42),
      aoMap: tx.poresAO,
      aoMapIntensity: 0.62,
    })
  );
  const concreteCore = track(
    new THREE.MeshStandardMaterial({
      color: 0xbcbab5,
      metalness: 0.02,
      roughness: 0.84,
      map: tx.gravelDiff,
      normalMap: tx.gravelNorm,
      normalScale: new THREE.Vector2(0.62, 0.62),
      side: THREE.DoubleSide,
    })
  );
  const concreteFresh = track(
    new THREE.MeshStandardMaterial({
      color: 0x959690,
      metalness: 0.055,
      roughness: 0.44,
      map: tx.gravelDiff,
      normalMap: tx.gravelNorm,
      normalScale: new THREE.Vector2(0.56, 0.56),
      roughnessMap: tx.metalRough,
      side: THREE.DoubleSide,
    })
  );
  const concreteMud = track(
    new THREE.MeshStandardMaterial({
      color: 0x5d5a56,
      metalness: 0.02,
      roughness: 0.36,
      roughnessMap: tx.metalRough,
      normalMap: tx.gravelNorm,
      normalScale: new THREE.Vector2(0.6, 0.6),
    })
  );
  const concreteLean = track(
    new THREE.MeshStandardMaterial({
      color: 0x7c7870,
      metalness: 0.01,
      roughness: 0.94,
      map: tx.concreteDiff,
      normalMap: tx.concreteNorm,
      normalScale: new THREE.Vector2(0.35, 0.35),
    })
  );
  const concreteXray = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xadb8c2,
      metalness: 0.04,
      roughness: 0.22,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  // Realistic rebar steels (gunmetal mill-scale, weathered rust patina, subtle color-coded structural steels)
  const rebarGunmetal = track(
    new THREE.MeshStandardMaterial({
      color: 0x7b7872,
      metalness: 0.9,
      roughness: 0.5,
      map: tx.scratch,
      roughnessMap: tx.metalRough,
      bumpMap: tx.rebarBump,
      bumpScale: 0.024,
    })
  );
  const rebarOxide = track(
    new THREE.MeshStandardMaterial({
      color: 0xc87d4f,
      metalness: 0.68,
      roughness: 0.44,
      map: tx.metalDiff,
      roughnessMap: tx.metalRough,
      bumpMap: tx.rebarBump,
      bumpScale: 0.026,
    })
  );
  const rebarPrimary = track(
    new THREE.MeshStandardMaterial({
      color: 0xa86c43,
      metalness: 0.78,
      roughness: 0.48,
      map: tx.metalDiff,
      bumpMap: tx.rebarBump,
      bumpScale: 0.025,
    })
  );
  const rebarSecondary = track(
    new THREE.MeshStandardMaterial({
      color: 0x5c89a8,
      metalness: 0.84,
      roughness: 0.4,
      map: tx.scratch,
      bumpMap: tx.rebarBump,
      bumpScale: 0.022,
    })
  );
  const rebarStirrup = track(
    new THREE.MeshStandardMaterial({
      color: 0xc29e5e,
      metalness: 0.86,
      roughness: 0.36,
      map: tx.scratch,
      bumpMap: tx.rebarBump,
      bumpScale: 0.018,
    })
  );
  const rebarHighlight = track(
    new THREE.MeshStandardMaterial({
      color: 0xd14b34,
      metalness: 0.72,
      roughness: 0.4,
      map: tx.scratch,
      bumpMap: tx.rebarBump,
      bumpScale: 0.024,
    })
  );

  // Supporting industrial materials
  const wood = track(
    new THREE.MeshStandardMaterial({
      color: 0xc2a27a,
      map: tx.woodDiff,
      bumpMap: tx.woodDiff,
      bumpScale: 0.015,
      roughness: 0.82,
      metalness: 0.02,
    })
  );
  const cementBag = track(
    new THREE.MeshStandardMaterial({
      map: tx.cementBag,
      bumpMap: tx.cementBagBump,
      bumpScale: 0.022,
      roughness: 0.91,
      metalness: 0.015,
    })
  );
  const gloveMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd98026,
      bumpMap: tx.metalRough,
      bumpScale: 0.018,
      roughness: 0.78,
      metalness: 0.06,
    })
  );
  const sleeveMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x26313d,
      bumpMap: tx.scratch,
      bumpScale: 0.008,
      roughness: 0.86,
      metalness: 0.03,
    })
  );
  const skinMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9aa89,
      roughness: 0.65,
      metalness: 0.02,
    })
  );
  const phenolic = track(
    new THREE.MeshStandardMaterial({
      map: tx.phenolicDiff,
      bumpMap: tx.phenolicDiff,
      bumpScale: 0.012,
      roughness: 0.46,
      metalness: 0.08,
    })
  );
  const wafflePoly = track(
    new THREE.MeshStandardMaterial({
      color: 0x264b6e,
      roughness: 0.36,
      metalness: 0.14,
      bumpMap: tx.metalRough,
      bumpScale: 0.008,
    })
  );
  const soil = track(
    new THREE.MeshStandardMaterial({
      map: tx.soilDiff,
      bumpMap: tx.gravelNorm,
      bumpScale: 0.02,
      roughness: 0.94,
      metalness: 0.02,
    })
  );
  const sand = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbb086,
      map: tx.concreteDiff,
      bumpMap: tx.concreteNorm,
      bumpScale: 0.018,
      roughness: 0.92,
      metalness: 0.01,
    })
  );
  const gravel = track(
    new THREE.MeshStandardMaterial({
      color: 0x80807b,
      map: tx.gravelDiff,
      normalMap: tx.gravelNorm,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.88,
      metalness: 0.04,
    })
  );
  const water = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7ec8e3,
      metalness: 0.05,
      roughness: 0.08,
      transparent: true,
      opacity: 0.66,
    })
  );
  const sikaAmber = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd98a1c,
      metalness: 0.05,
      roughness: 0.12,
      transparent: true,
      opacity: 0.84,
    })
  );

  // Subtle calibrated engineering force vectors (industrial anodized red/blue/amber)
  const forceComp = track(
    new THREE.MeshStandardMaterial({
      color: 0xf04832,
      emissive: 0x7a1a0e,
      emissiveIntensity: 0.25,
      metalness: 0.35,
      roughness: 0.35,
    })
  );
  const forceTens = track(
    new THREE.MeshStandardMaterial({
      color: 0x32bcff,
      emissive: 0x0b4a6e,
      emissiveIntensity: 0.25,
      metalness: 0.35,
      roughness: 0.35,
    })
  );
  const forceNeutral = track(
    new THREE.MeshStandardMaterial({
      color: 0xffa62b,
      emissive: 0x6e4308,
      emissiveIntensity: 0.2,
      metalness: 0.35,
      roughness: 0.38,
    })
  );

  const floorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9aa2a5,
      metalness: 0.06,
      roughness: 0.44,
      map: tx.floorDiff,
      roughnessMap: tx.floorRough,
    })
  );

  const decalMat = (
    str: string,
    fg = '#eceeea',
    bg = '#191c1e',
    aspect = 4,
    size = 0.62
  ): THREE.MeshStandardMaterial => {
    const key = [str, fg, bg, aspect.toFixed(2), size].join('|');
    const existing = ownedDecals.get(key);
    if (existing) return existing;
    const t = makeCanvasTex(Math.max(64, Math.round(128 * aspect)), 128, (c, W, H) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);
      c.fillStyle = fg;
      c.font = `bold ${Math.round(size * H)}px Arial`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (str === '⚠') {
        c.beginPath();
        c.moveTo(W / 2, 6);
        c.lineTo(W - 8, H - 8);
        c.lineTo(8, H - 8);
        c.closePath();
        c.fillStyle = '#ffbb00';
        c.fill();
        c.strokeStyle = '#191919';
        c.lineWidth = 7;
        c.stroke();
        c.fillStyle = '#151515';
        c.fillText('!', W / 2, H * 0.63);
      } else if (str === '///') {
        for (let i = -1; i < 16; i++) {
          c.beginPath();
          c.moveTo((i * W) / 10, 0);
          c.lineTo(((i + 0.5) * W) / 10, 0);
          c.lineTo(((i - 0.5) * W) / 10, H);
          c.lineTo(((i - 1) * W) / 10, H);
          c.fill();
        }
      } else {
        c.fillText(str, W / 2, H * 0.535, W * 0.91);
      }
    }, { repeat: [1, 1] });
    ownedDecalTexs.push(t);
    const m = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.08,
      roughness: 0.45,
      map: t,
      transparent: bg === 'transparent',
    });
    ownedDecals.set(key, m);
    return m;
  };

  return {
    chrome,
    steel,
    iron,
    dark,
    paint,
    cream,
    black,
    brass,
    yellow,
    red,
    galvanized,
    wornPlate,
    spindle,
    parker,
    clearGlass,
    gradGlass,
    concreteRaw,
    concreteCore,
    concreteFresh,
    concreteMud,
    concreteLean,
    concreteXray,
    rebarGunmetal,
    rebarOxide,
    rebarPrimary,
    rebarSecondary,
    rebarStirrup,
    rebarHighlight,
    wood,
    cementBag,
    phenolic,
    gloveMat,
    sleeveMat,
    skinMat,
    floorStainTex: tx.floorStainTex,
    cementDustTex: tx.cementDustTex,
    wetPuddleTex: tx.wetPuddleTex,
    dustPuffTex: tx.dustPuffTex,
    wafflePoly,
    soil,
    sand,
    gravel,
    water,
    sikaAmber,
    forceComp,
    forceTens,
    forceNeutral,
    floorMat,
    aoTex: tx.aoRadial,
    rulerTex: tx.rulerDiff,
    decalMat,
    dispose: () => {
      ownedMats.forEach((m) => m.dispose());
      ownedDecals.forEach((m) => m.dispose());
      ownedDecalTexs.forEach((t) => t.dispose());
    },
  };
}

/* ─────────────────── ETSIE PRECISION GEOMETRY HELPERS (METERS) ─────────────────── */

export function rBox(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  radius = 0
): THREE.Mesh {
  const geo = radius > 0 ? new RoundedBoxGeometry(w, h, d, 2, radius) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = !(mat as THREE.MeshPhysicalMaterial).transparent;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function eCyl(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  rTop: number,
  rBot: number,
  h: number,
  mat: THREE.Material,
  segs = 48,
  axis: 'x' | 'y' | 'z' = 'y',
  openEnded = false
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs, 1, openEnded), mat);
  m.position.set(x, y, z);
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  if (axis === 'z') m.rotation.x = Math.PI / 2;
  m.castShadow = !(mat as THREE.MeshPhysicalMaterial).transparent;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function hexBolt(
  parent: THREE.Object3D,
  kit: EtsiePbrKit,
  x: number,
  y: number,
  z: number,
  r = 0.022,
  axis: 'x' | 'y' | 'z' = 'z'
) {
  eCyl(parent, x, y, z, r * 1.25, r * 1.25, r * 0.28, kit.black, 14, axis);
  const ox = axis === 'x' ? r * 0.35 : 0;
  const oy = axis === 'y' ? r * 0.35 : 0;
  const oz = axis === 'z' ? r * 0.35 : 0;
  eCyl(parent, x + ox, y + oy, z + oz, r, r, r * 0.65, kit.steel, 6, axis);
}

export function eCable(
  parent: THREE.Object3D,
  points: [number, number, number][],
  r: number,
  mat: THREE.Material
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, r, 10, false), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function eLabel(
  parent: THREE.Object3D,
  kit: EtsiePbrKit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  str: string,
  fg = '#eceeea',
  bg = '#191c1e',
  size = 0.62
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), kit.decalMat(str, fg, bg, w / h, size));
  m.position.set(x, y, z);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function contactAO(
  parent: THREE.Object3D,
  kit: EtsiePbrKit,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number
): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ map: kit.aoTex, transparent: true, depthWrite: false, opacity: 0.72 })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/** Realistic bent deformed rebar using TubeGeometry with smooth 90°/135° bends */
export function eBentBar(
  points: [number, number, number][],
  radius: number,
  mat: THREE.Material,
  tubularSegments = 38
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'catmullrom',
    0.18
  );
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, tubularSegments, radius, 12, false), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function eStirrup(
  w: number,
  h: number,
  radius: number,
  mat: THREE.Material,
  plane: 'xy' | 'yz' | 'xz' = 'xy'
): THREE.Mesh {
  const hw = w / 2;
  const hh = h / 2;
  const r = Math.min(w, h) * 0.14;
  const raw2D: [number, number][] = [
    [-hw + r * 1.4, hh - r * 1.2],
    [-hw + r * 0.2, hh - r * 0.2],
    [hw - r * 0.2, hh - r * 0.2],
    [hw - r * 0.2, -hh + r * 0.2],
    [-hw + r * 0.2, -hh + r * 0.2],
    [-hw + r * 0.2, hh - r * 0.3],
    [-hw + r * 1.2, hh - r * 1.5],
  ];
  const pts: [number, number, number][] = raw2D.map(([a, b]) =>
    plane === 'xy' ? [a, b, 0] : plane === 'yz' ? [0, b, a] : [a, 0, b]
  );
  return eBentBar(pts, radius, mat, 42);
}

/** Sleek anodized engineering force arrow */
export function eArrow(
  from: [number, number, number],
  to: [number, number, number],
  mat: THREE.Material,
  shaftR = 0.026,
  headR = 0.072,
  headL = 0.19
): THREE.Group {
  const g = new THREE.Group();
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 0.05) return g;
  const shaftL = Math.max(0.02, len - headL);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(shaftR, shaftR, shaftL, 12), mat);
  shaft.position.y = shaftL / 2;
  g.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(headR, headL, 16), mat);
  head.position.y = shaftL + headL / 2;
  g.add(head);
  g.position.copy(a);
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return g;
}

/** Creates a pillowed, creased, pinched-corner 25 kg kraft cement sack */
export function makeRealisticSack(
  kit: EtsiePbrKit,
  w = 0.48,
  h = 0.145,
  d = 0.72,
  seed = 1
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d, 10, 4, 12);
  const pos = geo.attributes.position;
  const r = seededRand(seed * 97 + 13);
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const nx = x / (w * 0.5); // -1..1
    const ny = y / (h * 0.5);
    const nz = z / (d * 0.5); // -1..1
    // Pillow bulge in center, pinched gusset seams at ends (valve bag ears)
    const centerBulge = Math.max(0, 1 - (nx * nx * 0.58 + nz * nz * 0.72));
    const endPinch = Math.pow(Math.abs(nz), 3.4);
    const sidePinch = Math.pow(Math.abs(nx), 4.0) * 0.25;
    y = y * (0.52 + 0.78 * centerBulge) * (1 - 0.56 * endPinch) * (1 - sidePinch);
    // Subtle corner ear flare
    if (Math.abs(nz) > 0.72) {
      x *= 1 + (Math.abs(nz) - 0.72) * 0.22;
    }
    // Natural settled gravity sag & hand-stacked paper wrinkles
    const wrinkle =
      Math.sin(nx * 5.2 + seed) * Math.cos(nz * 4.4 + seed * 1.3) * 0.0045 +
      (r() - 0.5) * 0.0022;
    y += wrinkle * (1 - Math.abs(ny) * 0.2);
    z += Math.sin(nx * 3.1 + seed) * 0.004;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, kit.cementBag);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Alpha-blended floor grime, dried concrete splatter, Portland dust or wet spill patch */
export function floorGrimePatch(
  parent: THREE.Object3D,
  kit: EtsiePbrKit,
  x: number,
  z: number,
  sx: number,
  sz: number,
  kind: 'stain' | 'dust' | 'puddle',
  rotY = 0,
  opacity = 0.72
): THREE.Mesh {
  const map =
    kind === 'dust'
      ? kit.cementDustTex
      : kind === 'puddle'
      ? kit.wetPuddleTex
      : kit.floorStainTex;
  const mat =
    kind === 'puddle'
      ? new THREE.MeshStandardMaterial({
          map,
          color: 0x26323c,
          metalness: 0.22,
          roughness: 0.14,
          transparent: true,
          opacity,
          depthWrite: false,
        })
      : new THREE.MeshBasicMaterial({
          map,
          transparent: true,
          opacity,
          depthWrite: false,
        });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), mat);
  m.rotation.x = -Math.PI / 2;
  m.rotation.z = rotY;
  m.position.set(x, kind === 'puddle' ? 0.005 : kind === 'stain' ? 0.003 : 0.004, z);
  m.receiveShadow = kind === 'puddle';
  parent.add(m);
  return m;
}

/**
 * Generates an ETSIE workshop floor with real PBR concrete textures, expansion
 * seams, floor grime/splatters/dust/drain trench, structural steel columns,
 * dado perimeter wainscot, overhead trusses & high-bay LEDs, safety props,
 * rear workbenches & heavy orange storage racks (meter scale).
 */
export function buildEtsieWorkshopSet(kit: EtsiePbrKit): { group: THREE.Group; dispose: () => void } {
  const g = new THREE.Group();

  // Main concrete workshop slab (exact concrete_floor_02 PBR from ETSIE)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.08, 22), kit.floorMat);
  floor.position.set(0, -0.04, 0);
  floor.receiveShadow = true;
  g.add(floor);

  // Expansion joints & yellow safety bay lines (worn industrial layout)
  for (let i = -2; i <= 2; i++) {
    rBox(g, i * 3.8, 0.002, 0, 0.014, 0.004, 21.6, kit.dark);
  }
  for (const x of [-4.4, 4.4]) {
    rBox(g, x, 0.003, 0, 0.075, 0.005, 6.2, kit.yellow);
  }
  rBox(g, 0, 0.003, 3.1, 8.8, 0.005, 0.075, kit.yellow);

  // Galvanized steel grated floor drain trench (running front-to-back near wash zone)
  rBox(g, 3.55, 0.004, -3.2, 0.28, 0.008, 4.4, kit.dark);
  for (let z = -5.3; z <= -1.1; z += 0.12) {
    rBox(g, 3.55, 0.007, z, 0.24, 0.005, 0.025, kit.steel);
  }

  // Realistic rubber cable-protector ramp across the floor
  rBox(g, -1.65, 0.018, -0.55, 2.2, 0.036, 0.18, kit.black, 0.008);
  rBox(g, -1.65, 0.036, -0.55, 2.1, 0.006, 0.07, kit.yellow);

  // Natural working-lab floor dirt: dried concrete splatters, Portland dust & damp puddle
  floorGrimePatch(g, kit, -0.05, 0.15, 3.2, 2.6, 'stain', 0.4, 0.62);
  floorGrimePatch(g, kit, 2.35, 0.68, 2.4, 1.9, 'stain', -0.7, 0.48);
  floorGrimePatch(g, kit, -3.1, 1.35, 2.1, 1.8, 'dust', 0.2, 0.66);
  floorGrimePatch(g, kit, -0.25, 0.35, 2.2, 2.0, 'dust', 1.1, 0.38);
  floorGrimePatch(g, kit, -2.8, -1.2, 1.6, 1.5, 'dust', -0.35, 0.44);
  floorGrimePatch(g, kit, 1.45, -1.75, 1.9, 1.4, 'puddle', 0.25, 0.58);
  floorGrimePatch(g, kit, 2.85, -2.25, 1.5, 1.3, 'puddle', 1.4, 0.42);
  floorGrimePatch(g, kit, 0.4, 1.65, 2.8, 1.7, 'stain', 2.0, 0.35);

  // Grounded structural lab architecture: low concrete dado wall + HEB steel columns + overhead trusses
  // (upper bays left open above y=1.35m so the photorealistic workshop HDRI daylight shines naturally)
  rBox(g, 0, 0.66, -8.2, 22.0, 1.32, 0.28, kit.concreteLean, 0.02);
  rBox(g, 0, 1.34, -8.12, 22.0, 0.08, 0.34, kit.dark, 0.01);
  rBox(g, 0, 0.1, -8.04, 22.0, 0.2, 0.04, kit.yellow);
  for (const sx of [-10.8, 10.8]) {
    rBox(g, sx, 0.66, -1.5, 0.28, 1.32, 13.6, kit.concreteLean, 0.02);
    rBox(g, sx, 1.34, -1.5, 0.34, 0.08, 13.6, kit.dark, 0.01);
  }
  // Structural steel HEB columns + bolted baseplates + high-bay crane rail & roof trusses
  for (const cx of [-9.4, -4.6, 4.6, 9.4]) {
    rBox(g, cx, 3.05, -7.8, 0.28, 6.1, 0.28, kit.iron, 0.015);
    rBox(g, cx, 0.05, -7.8, 0.56, 0.1, 0.56, kit.dark, 0.01);
    rBox(g, cx, 0.55, -7.65, 0.31, 0.9, 0.04, kit.yellow);
  }
  // Overhead yellow bridge-crane girder & steel roof truss chords (high in bokeh ceiling)
  rBox(g, 0, 5.25, -5.0, 21.0, 0.32, 0.22, kit.yellow, 0.02);
  rBox(g, 0, 5.85, -7.8, 21.6, 0.24, 0.22, kit.dark, 0.015);
  for (const tz of [-7.6, -4.4, -1.2]) {
    rBox(g, 0, 6.15, tz, 21.6, 0.14, 0.14, kit.iron);
    for (const lx of [-6.0, 0.0, 6.0]) {
      rBox(g, lx, 6.0, tz, 1.85, 0.05, 0.18, kit.steel);
      const led = new THREE.Mesh(
        new THREE.PlaneGeometry(1.75, 0.14),
        new THREE.MeshBasicMaterial({ color: 0xf4f9ff, toneMapped: false })
      );
      led.rotation.x = Math.PI / 2;
      led.position.set(lx, 5.96, tz);
      g.add(led);
    }
  }

  // Real workshop safety fixtures: fire extinguisher, eyewash sign, hose reel & bollards
  // Fire extinguisher on left rear column
  eCyl(g, -4.34, 0.95, -7.52, 0.09, 0.09, 0.48, kit.red, 18);
  eCyl(g, -4.34, 1.24, -7.52, 0.035, 0.05, 0.12, kit.black, 12);
  eLabel(g, kit, -4.6, 1.72, -7.62, 0.42, 0.42, 'CO2', '#ffffff', '#b91c1c', 0.42);
  // Wall eyewash safety sign & orange hose reel near right rear column
  eLabel(g, kit, 4.6, 1.72, -7.62, 0.56, 0.34, 'DUCHA / OJOS', '#ffffff', '#15803d', 0.34);
  eCyl(g, 4.18, 1.05, -7.54, 0.24, 0.24, 0.14, kit.paint, 24, 'z');
  const coiledHose = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 10, 24), kit.black);
  coiledHose.position.set(4.18, 1.05, -7.47);
  g.add(coiledHose);
  // Yellow safety bollards guarding bay corners
  for (const bx of [-4.4, 4.4]) {
    eCyl(g, bx, 0.42, -3.15, 0.068, 0.072, 0.84, kit.yellow, 18);
    eCyl(g, bx, 0.68, -3.15, 0.071, 0.071, 0.09, kit.black, 18);
    eCyl(g, bx, 0.02, -3.15, 0.12, 0.12, 0.04, kit.dark, 18);
  }
  // Blue HDPE curing barrels & galvanized wash buckets in background corner
  const drumMat = new THREE.MeshStandardMaterial({ color: 0x1d5b96, roughness: 0.42, metalness: 0.08 });
  for (const [dx, dz] of [[-7.2, -5.8], [-6.45, -5.65]]) {
    eCyl(g, dx, 0.46, dz, 0.28, 0.28, 0.92, drumMat, 22);
    eCyl(g, dx, 0.93, dz, 0.29, 0.29, 0.04, kit.black, 22);
  }
  for (let b = 0; b < 3; b++) {
    eCyl(g, 6.8 + b * 0.42, 0.18, -5.5, 0.155, 0.125, 0.36, kit.galvanized, 20);
  }

  // Two distant ETSIE steel laboratory workbenches in the rear bokeh field
  for (const s of [-1, 1]) {
    const X = s * 4.4;
    const Z = -5.6;
    const bench = new THREE.Group();
    rBox(bench, X, 0.92, Z, 3.2, 0.08, 1.15, kit.cream, 0.012);
    rBox(bench, X, 0.87, Z, 3.16, 0.04, 1.12, kit.iron);
    for (const kx of [-1.45, 1.45]) {
      for (const kz of [-0.48, 0.48]) {
        rBox(bench, X + kx, 0.43, Z + kz, 0.075, 0.86, 0.075, kit.dark, 0.01);
      }
    }
    // Concrete cylinder specimens drying on the bench
    for (let i = 0; i < 6; i++) {
      eCyl(
        bench,
        X + s * (0.65 + (i % 3) * 0.24),
        1.11,
        Z - 0.18 + Math.floor(i / 3) * 0.24,
        0.075,
        0.075,
        0.3,
        kit.concreteRaw,
        18
      );
    }
    // DAQ monitor + stand + keyboard on bench
    const mx = X - s * 0.72;
    rBox(bench, mx, 0.97, Z, 0.46, 0.035, 0.3, kit.black, 0.005);
    rBox(bench, mx, 1.18, Z, 0.06, 0.42, 0.06, kit.iron);
    rBox(bench, mx, 1.42, Z, 0.78, 0.48, 0.065, kit.black, 0.014);
    rBox(bench, mx, 1.42, Z + 0.036, 0.72, 0.42, 0.01, kit.dark);
    for (let j = 0; j < 10; j++) {
      rBox(bench, mx - 0.24, 1.56 - j * 0.032, Z + 0.045, 0.12 + ((j * 7) % 14) * 0.012, 0.008, 0.004, j === 3 ? kit.paint : kit.steel);
    }
    // Drawer cabinet
    const cabX = X + s * 1.18;
    rBox(bench, cabX, 0.43, Z, 0.68, 0.84, 0.98, kit.cream, 0.012);
    for (let j = 0; j < 4; j++) {
      rBox(bench, cabX, 0.72 - j * 0.19, Z + 0.495, 0.62, 0.16, 0.03, kit.iron, 0.004);
      rBox(bench, cabX, 0.75 - j * 0.19, Z + 0.52, 0.22, 0.02, 0.025, kit.chrome);
    }
    g.add(bench);
  }

  // Side heavy industrial storage racks (ETSIE orange uprights + steel shelves + specimens)
  for (const x of [-8.8, 8.8]) {
    const rack = new THREE.Group();
    for (const y of [0.18, 0.98, 1.78, 2.58]) {
      rBox(rack, x, y, -1.8, 1.1, 0.06, 4.4, kit.steel, 0.006);
      for (let k = 0; k < 7; k++) {
        const z = -3.6 + k * 0.6;
        if ((k + Math.round(y)) % 2 === 0) {
          rBox(rack, x, y + 0.18, z, 0.26, 0.26, 0.26, kit.concreteRaw);
        } else {
          eCyl(rack, x, y + 0.19, z, 0.11, 0.11, 0.3, kit.concreteCore, 16);
        }
      }
    }
    for (const a of [-0.52, 0.52]) {
      for (const s of [-2.16, 2.16]) {
        rBox(rack, x + a, 1.65, -1.8 + s, 0.08, 3.3, 0.08, kit.paint, 0.006);
      }
    }
    g.add(rack);
  }

  // Background equipment props do not cast expensive foreground shadows
  g.traverse((o) => {
    if (o !== floor && (o as THREE.Mesh).isMesh) {
      o.castShadow = false;
    }
  });

  return {
    group: g,
    dispose: () => {
      drumMat.dispose();
      g.traverse((o) => {
        if ((o as THREE.Mesh).geometry) (o as THREE.Mesh).geometry.dispose();
      });
    },
  };
}

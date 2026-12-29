// High-resolution procedural 4K-class PBR Texture Atlas suite for the Forbidden City (HARQ).
// Generates GPU-cached tileable Height / Roughness / AO / Albedo / Foliage textures offline (zero external requests).

window.HARQ_FC_PBR = (function () {
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeTileableNoiseGrid(size, seed) {
    const rng = mulberry32(seed);
    const grid = new Float32Array(size * size);
    for (let i = 0; i < grid.length; i++) grid[i] = rng();
    return { size, grid };
  }

  function sampleTileNoise(n, u, v) {
    const s = n.size;
    const x = ((u % 1) + 1) % 1 * s;
    const y = ((v % 1) + 1) % 1 * s;
    const x0 = Math.floor(x) % s;
    const y0 = Math.floor(y) % s;
    const x1 = (x0 + 1) % s;
    const y1 = (y0 + 1) % s;
    const fx = x - Math.floor(x);
    const fy = y - Math.floor(y);
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const g = n.grid;
    const a = g[y0 * s + x0];
    const b = g[y0 * s + x1];
    const c = g[y1 * s + x0];
    const d = g[y1 * s + x1];
    return (a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + d * ux) * uy;
  }

  function fbmTile(grids, u, v) {
    let sum = 0;
    let amp = 0.5;
    let norm = 0;
    for (let i = 0; i < grids.length; i++) {
      sum += sampleTileNoise(grids[i], u, v) * amp;
      norm += amp;
      amp *= 0.5;
    }
    return sum / norm;
  }

  function configureTex(tex, aniso, isColor) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = aniso;
    tex.generateMipmaps = true;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  // 1. Multi-octave smooth tileable noise (R: fine grain, G: mid cloud, B: macro patina)
  function createSmoothNoise(aniso) {
    const W = 512;
    const data = new Uint8Array(W * W * 4);
    const gFine = [makeTileableNoiseGrid(64, 101), makeTileableNoiseGrid(128, 102)];
    const gMid = [makeTileableNoiseGrid(16, 201), makeTileableNoiseGrid(32, 202), makeTileableNoiseGrid(64, 203)];
    const gMacro = [makeTileableNoiseGrid(4, 301), makeTileableNoiseGrid(8, 302), makeTileableNoiseGrid(16, 303)];
    for (let y = 0; y < W; y++) {
      const v = y / W;
      for (let x = 0; x < W; x++) {
        const u = x / W;
        const idx = (y * W + x) * 4;
        data[idx] = Math.round(fbmTile(gFine, u, v) * 255);
        data[idx + 1] = Math.round(fbmTile(gMid, u, v) * 255);
        data[idx + 2] = Math.round(fbmTile(gMacro, u, v) * 255);
        data[idx + 3] = 255;
      }
    }
    const tex = new THREE.DataTexture(data, W, W);
    return configureTex(tex, aniso, false);
  }

  // 2. Imperial Yellow Glazed Ceramic Roof Tiles (琉璃瓦 / Liuliwa) — 1024x1024 packed PBR
  // R: semi-cylindrical barrel-tile & overlapping lap height | G: glaze roughness | B: crevice AO & kiln glaze variation
  function createGlazedRoofMap(aniso) {
    const W = 1024;
    const data = new Uint8Array(W * W * 4);
    const cols = 16; // bamboo barrel ribs across tile repeat (~3.2m world tile -> ~20cm per Liuliwa barrel!)
    const rows = 10; // overlapping horizontal ceramic tile courses
    const rng = mulberry32(4207);
    const tileTint = new Float32Array(cols * rows);
    const tileRough = new Float32Array(cols * rows);
    for (let i = 0; i < tileTint.length; i++) {
      tileTint[i] = 0.84 + rng() * 0.24; // warm kiln ochre/amber variation between individual ceramic tiles
      tileRough[i] = 0.12 + rng() * 0.11;
    }
    const crazing = [makeTileableNoiseGrid(32, 409), makeTileableNoiseGrid(64, 410)];

    for (let y = 0; y < W; y++) {
      const v = y / W;
      const rf = v * rows;
      const ri = Math.floor(rf) % rows;
      const rv = rf - Math.floor(rf); // 0..1 down each overlapping course
      // Horizontal shingle step-down profile (sharp bottom shadow lip at rv ~ 0.04)
      const courseLap = rv < 0.07 ? (rv / 0.07) * 0.55 + 0.45 : 1.0 - (rv - 0.07) * 0.24;
      const courseShadow = rv < 0.09 ? 0.56 + (rv / 0.09) * 0.44 : 1.0;

      for (let x = 0; x < W; x++) {
        const u = x / W;
        const cf = u * cols;
        const ci = Math.floor(cf) % cols;
        const cu = cf - Math.floor(cf); // 0..1 across barrel + pan channel

        // Barrel tile (筒瓦) occupies center [0.22..0.78], concave pan trough (板瓦) at edges
        let h = 0;
        let isBarrel = 0;
        if (cu >= 0.20 && cu <= 0.80) {
          const t = (cu - 0.50) / 0.30; // -1..1
          h = 0.38 + 0.62 * Math.sqrt(Math.max(0, 1 - t * t));
          isBarrel = 1;
        } else {
          const edgeDist = cu < 0.20 ? cu / 0.20 : (1 - cu) / 0.20;
          // Gently curved concave pan channel
          h = 0.10 + 0.22 * (1 - Math.sin(edgeDist * Math.PI * 0.5));
        }

        const nMicro = fbmTile(crazing, u * 2, v * 2);
        const height = Math.max(0, Math.min(1, h * courseLap + (nMicro - 0.5) * 0.04));

        // Glazed crown is mirror-glossy (~0.14), recessed pan valleys gather fine Beijing dust (~0.42)
        const baseR = tileRough[ri * cols + ci];
        const dustValley = isBarrel ? (1 - h) * 0.24 : 0.28;
        const rough = Math.max(0.11, Math.min(0.62, baseR + dustValley + (rv < 0.09 ? 0.14 : 0) + (nMicro - 0.5) * 0.08));

        // Crevice AO + individual kiln glaze tint
        const valleyAo = isBarrel ? (0.76 + 0.24 * h) : 0.58;
        const aoTint = Math.max(0.35, Math.min(1.0, valleyAo * courseShadow * tileTint[ri * cols + ci]));

        const idx = (y * W + x) * 4;
        data[idx] = Math.round(height * 255);
        data[idx + 1] = Math.round(rough * 255);
        data[idx + 2] = Math.round(aoTint * 255);
        data[idx + 3] = 255;
      }
    }
    return configureTex(new THREE.DataTexture(data, W, W), aniso, false);
  }

  // 3. Fangshan Hanbaiyu White Imperial Marble + Chiseled Ashlar Block PBR — 1024x1024
  // R: block bevel & carved stone height | G: marble roughness | B: pale grey dolomite veining & mortar AO
  function createMarbleMap(aniso) {
    const W = 1024;
    const data = new Uint8Array(W * W * 4);
    const warpA = [makeTileableNoiseGrid(8, 501), makeTileableNoiseGrid(16, 502), makeTileableNoiseGrid(32, 503)];
    const warpB = [makeTileableNoiseGrid(16, 504), makeTileableNoiseGrid(48, 505)];
    const grain = [makeTileableNoiseGrid(64, 506), makeTileableNoiseGrid(128, 507)];
    const rng = mulberry32(5509);
    const rows = 6;
    const cols = 3;
    const blockShade = new Float32Array(rows * cols);
    for (let i = 0; i < blockShade.length; i++) blockShade[i] = 0.90 + rng() * 0.14;

    for (let y = 0; y < W; y++) {
      const v = y / W;
      const rf = v * rows;
      const ri = Math.floor(rf) % rows;
      const rv = rf - Math.floor(rf);
      for (let x = 0; x < W; x++) {
        const u = x / W;
        const cf = u * cols + (ri % 2) * 0.5;
        const ci = Math.floor(cf) % cols;
        const cu = cf - Math.floor(cf);

        // Chiseled ashlar mortar bevels
        const distX = Math.min(cu, 1 - cu) * (rows / cols);
        const distY = Math.min(rv, 1 - rv);
        const edge = Math.min(distX, distY);
        const seam = edge < 0.022 ? edge / 0.022 : edge < 0.055 ? 0.72 + ((edge - 0.022) / 0.033) * 0.28 : 1.0;

        // Domain-warped organic Hanbaiyu dolomite veining
        const n1 = fbmTile(warpA, u, v);
        const n2 = fbmTile(warpB, u + n1 * 0.22, v - n1 * 0.18);
        const veinPhase = (u * 2.0 + v * 1.0 + n1 * 0.85 + n2 * 0.32) * Math.PI * 2.0;
        const vein = Math.pow(Math.abs(Math.sin(veinPhase)), 0.42);
        const micro = fbmTile(grain, u, v);

        const height = Math.max(0, Math.min(1, seam * (0.82 + 0.10 * micro + 0.08 * vein)));
        const rough = Math.max(0.28, Math.min(0.86, 0.36 + (1 - seam) * 0.42 + (1 - vein) * 0.16 + (micro - 0.5) * 0.12));
        const tone = Math.max(0.45, Math.min(1.0, (0.80 + 0.20 * vein) * (0.64 + 0.36 * seam) * blockShade[ri * cols + ci]));

        const idx = (y * W + x) * 4;
        data[idx] = Math.round(height * 255);
        data[idx + 1] = Math.round(rough * 255);
        data[idx + 2] = Math.round(tone * 255);
        data[idx + 3] = 255;
      }
    }
    return configureTex(new THREE.DataTexture(data, W, W), aniso, false);
  }

  // 4. Ming Cinnabar Lime-Plaster Wall & Lacquer Grain PBR — 1024x1024
  // R: hand-trowel plaster undulation & faint masonry course height | G: matte-satin roughness | B: rich ochre-cinnabar pigment patina
  function createPlasterMap(aniso) {
    const W = 1024;
    const data = new Uint8Array(W * W * 4);
    const trowel = [makeTileableNoiseGrid(12, 601), makeTileableNoiseGrid(24, 602), makeTileableNoiseGrid(64, 603)];
    const pores = [makeTileableNoiseGrid(96, 604), makeTileableNoiseGrid(192, 605)];
    const streaks = [makeTileableNoiseGrid(32, 606), makeTileableNoiseGrid(64, 607)];

    for (let y = 0; y < W; y++) {
      const v = y / W;
      // Subtle underlying Ming brick course relief beneath lime stucco
      const brickRow = (v * 14) % 1;
      const mortarHint = brickRow < 0.08 ? 0.92 : 1.0;
      for (let x = 0; x < W; x++) {
        const u = x / W;
        const nTrowel = fbmTile(trowel, u, v);
        const nPore = fbmTile(pores, u, v);
        // Subtle vertical weathered rain-patina streaks
        const nStreak = fbmTile(streaks, u * 3.0, v * 0.35);

        const h = Math.max(0, Math.min(1, (0.58 + (nTrowel - 0.5) * 0.34 + (nPore - 0.5) * 0.16) * mortarHint));
        const rough = Math.max(0.42, Math.min(0.92, 0.66 + (0.5 - nTrowel) * 0.18 + (nPore - 0.5) * 0.14));
        const patina = Math.max(0.55, Math.min(1.0, 0.84 + (nTrowel - 0.5) * 0.16 + (nStreak - 0.5) * 0.14));

        const idx = (y * W + x) * 4;
        data[idx] = Math.round(h * 255);
        data[idx + 1] = Math.round(rough * 255);
        data[idx + 2] = Math.round(patina * 255);
        data[idx + 3] = 255;
      }
    }
    return configureTex(new THREE.DataTexture(data, W, W), aniso, false);
  }

  // 5. Hexi Caihua Imperial Painted Bracket Eaves (和玺彩画) — 512x512 packed PBR
  // R: carved timber bracket & filigree relief height | G: gold-leaf metallic mask | B: deep dougong recess AO
  function createCaihuaMap(aniso) {
    const W = 512;
    const c = document.createElement('canvas');
    c.width = c.height = W;
    const g = c.getContext('2d');

    // Base recessed timber bracket ground (mid height, zero gold, moderate AO)
    g.fillStyle = 'rgb(115, 0, 175)';
    g.fillRect(0, 0, W, W);

    // Rhythmic Dougong bracket shadow wells
    for (let i = 0; i < 8; i++) {
      const bx = i * 64;
      g.fillStyle = 'rgb(70, 0, 110)';
      g.fillRect(bx + 4, 20, 22, W - 40);
      g.fillStyle = 'rgb(165, 45, 225)';
      g.fillRect(bx + 30, 12, 28, W - 24);
    }

    // Horizontal imperial beam borders with gilded fretwork (回纹 / dragon-cloud scrollwork)
    const drawGoldBand = (yy, hh) => {
      g.fillStyle = 'rgb(215, 220, 250)';
      g.fillRect(0, yy, W, hh);
      g.fillStyle = 'rgb(95, 20, 145)';
      for (let x = 0; x < W; x += 32) {
        g.fillRect(x + 6, yy + 3, 20, hh - 6);
        g.fillStyle = 'rgb(240, 245, 255)';
        g.fillRect(x + 11, yy + 6, 10, hh - 12);
        g.fillStyle = 'rgb(95, 20, 145)';
      }
    };
    drawGoldBand(18, 26);
    drawGoldBand(242, 28);
    drawGoldBand(466, 26);

    // Stylized golden cloud-dragon medallions along beam fascia
    g.strokeStyle = 'rgb(235, 235, 255)';
    g.lineWidth = 4;
    for (let row of [140, 365]) {
      for (let x = 32; x < W; x += 64) {
        g.beginPath();
        g.arc(x, row, 22, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.arc(x, row, 11, 0, Math.PI * 2);
        g.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    return configureTex(tex, aniso, false);
  }

  // 6. Botanical Ming Pine & Cypress Needle Cluster Atlas — 1024x1024 RGBA (crisp sunlit needles, zero blobs)
  function createFoliageTexture(aniso) {
    const W = 1024;
    const c = document.createElement('canvas');
    c.width = c.height = W;
    const ctx = c.getContext('2d');
    const rng = mulberry32(76233);

    // Keep white corner registration pixels for UV corner mapping compatibility with Keye's pine/cypress meshes
    ctx.fillStyle = '#ffffff';
    for (const lx of [0, W - 48]) {
      for (const ly of [0, W - 48]) {
        ctx.fillRect(lx, ly, 48, 48);
      }
    }

    ctx.translate(W / 2, W / 2);
    ctx.lineCap = 'round';

    // Deep conifer foliage core
    const coreGrad = ctx.createRadialGradient(0, 0, 24, 0, 0, 275);
    coreGrad.addColorStop(0, 'rgba(130, 148, 124, 0.96)');
    coreGrad.addColorStop(0.58, 'rgba(195, 212, 188, 0.84)');
    coreGrad.addColorStop(1, 'rgba(225, 238, 215, 0)');
    ctx.fillStyle = coreGrad;
    ctx.fillRect(-280, -280, 560, 560);

    function drawBough(x, y, angle, len, width, depth) {
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const bend = (rng() - 0.5) * len * 0.32;
      const ex = x + len * ca;
      const ey = y + len * sa;
      const cx = x + len * 0.58 * ca - sa * bend;
      const cy = y + len * 0.58 * sa + ca * bend;

      const shade = depth === 0 ? 185 + Math.floor(rng() * 70) : 115 + Math.floor(rng() * 95);
      const gBoost = Math.min(255, shade + 16);
      const bDrop = Math.max(0, shade - 18);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.strokeStyle = `rgb(${shade},${gBoost},${bDrop})`;
      ctx.lineWidth = width;
      ctx.stroke();

      if (depth > 0) {
        const sprigs = depth === 2 ? 15 : 11;
        for (let i = 0; i < sprigs; i++) {
          const s = 0.16 + (i / sprigs) * 0.80;
          const side = i % 2 ? 1 : -1;
          const off = 2 * bend * s * (1 - s);
          const sx = x + ca * len * s - sa * off;
          const sy = y + sa * len * s + ca * off;
          drawBough(
            sx,
            sy,
            angle + side * (0.42 + rng() * 0.84),
            len * (0.19 + rng() * 0.23) * (1 - s * 0.52),
            width * 0.52,
            depth - 1,
          );
        }
      }
    }

    for (let i = 0; i < 54; i++) {
      const a = 2.39996 * i;
      drawBough(0, 0, a, 215 + rng() * 175, 13 + rng() * 7, 2);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = aniso;
    tex.needsUpdate = true;
    return tex;
  }

  // 7. Soft Radial Smoke / Incense Particle Sprite
  function createSmokeSprite() {
    const W = 128;
    const c = document.createElement('canvas');
    c.width = c.height = W;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(W / 2, W / 2, 4, W / 2, W / 2, W / 2);
    grad.addColorStop(0, 'rgba(255, 248, 232, 0.72)');
    grad.addColorStop(0.42, 'rgba(242, 232, 210, 0.30)');
    grad.addColorStop(1, 'rgba(242, 232, 210, 0.0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, W);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  return {
    createAll(renderer) {
      const maxAniso = Math.min(16, renderer?.capabilities?.getMaxAnisotropy?.() || 8);
      return {
        noise: createSmoothNoise(maxAniso),
        roof: createGlazedRoofMap(maxAniso),
        marble: createMarbleMap(maxAniso),
        plaster: createPlasterMap(maxAniso),
        caihua: createCaihuaMap(maxAniso),
        foliage: createFoliageTexture(maxAniso),
        smoke: createSmokeSprite(),
      };
    },
  };
})();

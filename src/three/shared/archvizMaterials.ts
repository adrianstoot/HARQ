import * as THREE from 'three';

/**
 * Shared ArchViz Pro Procedural PBR Library for HARQ 3D Studios.
 * All textures are synthesized locally (zero external URLs, zero network wait)
 * with SRGBColorSpace diffuse, bump depth, and roughness variation.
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

function makeCanvasTex(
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
  tex.anisotropy = 8;
  return tex;
}

/** Synthesizes a real tangent-space Normal Map DataTexture from any greyscale height Canvas. */
function canvasToNormalTex(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  repeatX = 1,
  repeatY = 1,
): THREE.DataTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d')!.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);
  const sample = (x: number, y: number) => src[((((y % h) + h) % h) * w + (((x % w) + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x - 1, y) - sample(x + 1, y)) * strength;
      const dy = (sample(x, y - 1) - sample(x, y + 1)) * strength;
      const inv = 1 / Math.hypot(dx, dy, 1);
      const i = (y * w + x) * 4;
      out[i] = Math.round((dx * inv * 0.5 + 0.5) * 255);
      out[i + 1] = Math.round((dy * inv * 0.5 + 0.5) * 255);
      out[i + 2] = Math.round((inv * 0.5 + 0.5) * 255);
      out[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function pbrSandstone(opts: { base?: string; repeatX?: number; repeatY?: number; seed?: number } = {}): THREE.MeshStandardMaterial {
  const { base = '#cbb896', repeatX = 2, repeatY = 2, seed = 11 } = opts;
  const rnd = mulberry32(seed);
  const size = 512;
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d')!;
  const b = document.createElement('canvas'); b.width = size; b.height = size;
  const bCtx = b.getContext('2d')!;

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, size, size);

  // Subtle mineral mottling & rain streaks
  for (let i = 0; i < 80; i++) {
    const x = rnd() * size, y = rnd() * size, r = 20 + rnd() * 75;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const dark = rnd() > 0.45;
    g.addColorStop(0, dark ? 'rgba(92,76,54,0.14)' : 'rgba(246,238,220,0.16)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  // Ashlar coursing
  const rows = 8;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const cw = size / cols;
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const shade = Math.floor((rnd() - 0.5) * 18);
      ctx.fillStyle = shade > 0 ? `rgba(255,248,232,${shade / 220})` : `rgba(60,48,32,${-shade / 220})`;
      ctx.fillRect(col * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      ctx.strokeStyle = 'rgba(72,58,40,0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(col * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
      bCtx.strokeStyle = '#505050';
      bCtx.lineWidth = 3;
      bCtx.strokeRect(col * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
    }
  }
  // Fine stone grain
  for (let i = 0; i < 1600; i++) {
    const v = rnd() > 0.5 ? 255 : 40;
    ctx.fillStyle = `rgba(${v},${v},${v},0.035)`;
    ctx.fillRect(rnd() * size, rnd() * size, 2, 2);
    const bv = 175 + Math.floor(rnd() * 65);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(rnd() * size, rnd() * size, 2, 2);
  }

  const map = makeCanvasTex(c, repeatX, repeatY, true);
  const normalMap = canvasToNormalTex(b, 3.2, repeatX, repeatY);
  const roughMap = makeCanvasTex(b, repeatX, repeatY, false);
  return new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: roughMap,
    roughness: 0.84,
    metalness: 0.02,
  });
}

export function pbrMarble(opts: { base?: string; vein?: string; repeatX?: number; repeatY?: number; roughness?: number; seed?: number } = {}): THREE.MeshStandardMaterial {
  const { base = '#ddd2be', vein = 'rgba(130,114,92,0.18)', repeatX = 1, repeatY = 1, roughness = 0.52, seed = 23 } = opts;
  const rnd = mulberry32(seed);
  const size = 512;
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 45; i++) {
    const x = rnd() * size, y = rnd() * size, r = 24 + rnd() * 90;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rnd() > 0.45 ? 'rgba(204,180,140,0.14)' : 'rgba(255,252,244,0.2)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  ctx.strokeStyle = vein;
  for (let i = 0; i < 22; i++) {
    ctx.lineWidth = 0.7 + rnd() * 1.4;
    ctx.beginPath();
    let vx = rnd() * size, vy = 0;
    ctx.moveTo(vx, vy);
    for (let s = 0; s < 6; s++) {
      vx += (rnd() - 0.5) * 44;
      vy += size / 6;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }
  const map = makeCanvasTex(c, repeatX, repeatY, true);
  return new THREE.MeshStandardMaterial({ map, roughness, metalness: 0.05 });
}

export function pbrBrick(opts: { base?: string; mortar?: string; repeatX?: number; repeatY?: number; seed?: number } = {}): THREE.MeshStandardMaterial {
  const { base = '#9e4736', mortar = '#b9b0a1', repeatX = 3, repeatY = 3, seed = 37 } = opts;
  const rnd = mulberry32(seed);
  const size = 512;
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d')!;
  const b = document.createElement('canvas'); b.width = size; b.height = size;
  const bCtx = b.getContext('2d')!;
  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#404040';
  bCtx.fillRect(0, 0, size, size);

  const rows = 16;
  const cols = 6;
  const rh = size / rows;
  const cw = size / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const tint = Math.floor((rnd() - 0.5) * 28);
      ctx.fillStyle = base;
      ctx.fillRect(col * cw + off + 2.5, r * rh + 2.5, cw - 5, rh - 5);
      ctx.fillStyle = tint >= 0 ? `rgba(255,210,160,${tint / 220})` : `rgba(40,14,10,${-tint / 180})`;
      ctx.fillRect(col * cw + off + 2.5, r * rh + 2.5, cw - 5, rh - 5);
      const bv = 195 + Math.floor((rnd() - 0.5) * 30);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(col * cw + off + 2.5, r * rh + 2.5, cw - 5, rh - 5);
    }
  }
  const map = makeCanvasTex(c, repeatX, repeatY, true);
  const normalMap = canvasToNormalTex(b, 3.8, repeatX, repeatY);
  const roughMap = makeCanvasTex(b, repeatX, repeatY, false);
  return new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: roughMap,
    roughness: 0.88,
    metalness: 0.02,
  });
}

export function pbrStucco(opts: { color?: string; repeatX?: number; repeatY?: number; roughness?: number; seed?: number } = {}): THREE.MeshStandardMaterial {
  const { color = '#ece8df', repeatX = 2, repeatY = 2, roughness = 0.82, seed = 43 } = opts;
  const rnd = mulberry32(seed);
  const size = 256;
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    const v = rnd() > 0.5 ? 255 : 40;
    ctx.fillStyle = `rgba(${v},${v},${v},0.028)`;
    ctx.fillRect(rnd() * size, rnd() * size, 3 + rnd() * 6, 2 + rnd() * 4);
  }
  const map = makeCanvasTex(c, repeatX, repeatY, true);
  return new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.012, roughness, metalness: 0.01 });
}

export function pbrGranite(opts: { base?: string; repeatX?: number; repeatY?: number; roughness?: number; seed?: number } = {}): THREE.MeshStandardMaterial {
  const { base = '#4d4a46', repeatX = 2, repeatY = 2, roughness = 0.58, seed = 59 } = opts;
  const rnd = mulberry32(seed);
  const size = 256;
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 3200; i++) {
    const r = rnd();
    ctx.fillStyle = r > 0.65 ? 'rgba(235,230,220,0.22)' : r > 0.35 ? 'rgba(20,18,16,0.28)' : 'rgba(155,140,122,0.16)';
    ctx.fillRect(rnd() * size, rnd() * size, 1.5, 1.5);
  }
  const map = makeCanvasTex(c, repeatX, repeatY, true);
  return new THREE.MeshStandardMaterial({ map, roughness, metalness: 0.08 });
}

export function pbrStonePlaza(opts: { repeatX?: number; repeatY?: number; base?: string; seed?: number } = {}): THREE.MeshStandardMaterial {
  const { repeatX = 6, repeatY = 6, base = '#6f6b63', seed = 71 } = opts;
  const rnd = mulberry32(seed);
  const size = 512;
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3d3a35';
  ctx.fillRect(0, 0, size, size);
  const n = 8;
  const s = size / n;
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      ctx.fillStyle = base;
      ctx.fillRect(col * s + 2, r * s + 2, s - 4, s - 4);
      const d = (rnd() - 0.5) * 28;
      ctx.fillStyle = d >= 0 ? `rgba(255,248,236,${d / 200})` : `rgba(18,16,14,${-d / 180})`;
      ctx.fillRect(col * s + 2, r * s + 2, s - 4, s - 4);
    }
  }
  const map = makeCanvasTex(c, repeatX, repeatY, true);
  const normalMap = canvasToNormalTex(c, 1.4, repeatX, repeatY);
  return new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.88,
    metalness: 0.03,
  });
}

export function pbrBronze(color = 0x5c4b36, roughness = 0.36): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.82, roughness });
}

export function pbrGildedGold(color = 0xd6ad55): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: 0x3b2a08,
    emissiveIntensity: 0.16,
    metalness: 0.9,
    roughness: 0.24,
  });
}

export function pbrCastIron(color = 0x26292d): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.72, roughness: 0.44 });
}

export function pbrCopperPatina(color = 0x54786b): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.58, roughness: 0.48 });
}

export function pbrEnamel(color: number | string, roughness = 0.28): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.1 });
}

export function pbrGlass(tint = 0x9fc2d9, opacity = 0.42): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    transparent: true,
    opacity,
    roughness: 0.08,
    metalness: 0.15,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide,
  });
}

export function pbrTimber(color = '#7c5c3e', repeatX = 2, repeatY = 2, seed = 89): THREE.MeshStandardMaterial {
  const rnd = mulberry32(seed);
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = color; ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(40,22,10,0.12)' : 'rgba(220,180,120,0.08)';
    ctx.fillRect(0, y, 256, 1 + Math.floor(rnd() * 2));
  }
  const map = makeCanvasTex(c, repeatX, repeatY, true);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.68, metalness: 0.03 });
}

export type SkyPreset = 'berlin-morning' | 'dutch-twilight' | 'viennese-gold' | 'mediterranean-dusk' | 'modern-overcast';

/** Soft radial-alpha horizon disc so architectural podiums dissolve seamlessly into sky haze (zero sharp edge). */
export function createHorizonApron(colorHex: number, y = -0.32, radius = 210): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uColor: { value: new THREE.Color(colorHex) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 uColor;
      varying vec2 vUv;
      void main(){
        float r = length(vUv - 0.5) * 2.0;
        float a = smoothstep(1.0, 0.22, r) * 0.42;
        if (a < 0.01) discard;
        gl_FragColor = vec4(uColor, a);
      }
    `,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  return m;
}

export function buildSkyDome(preset: SkyPreset): THREE.Mesh {
  const palettes: Record<SkyPreset, { low: [number, number, number]; high: [number, number, number]; sun: [number, number, number]; cloud: [number, number, number] }> = {
    'berlin-morning': { low: [0.56, 0.64, 0.74], high: [0.10, 0.22, 0.44], sun: [1.0, 0.88, 0.70], cloud: [0.90, 0.91, 0.94] },
    'dutch-twilight': { low: [0.54, 0.46, 0.52], high: [0.08, 0.14, 0.30], sun: [1.0, 0.76, 0.56], cloud: [0.84, 0.76, 0.74] },
    'viennese-gold': { low: [0.64, 0.54, 0.44], high: [0.12, 0.22, 0.42], sun: [1.0, 0.84, 0.58], cloud: [0.94, 0.88, 0.80] },
    'mediterranean-dusk': { low: [0.46, 0.52, 0.62], high: [0.07, 0.14, 0.30], sun: [1.0, 0.80, 0.58], cloud: [0.86, 0.84, 0.88] },
    'modern-overcast': { low: [0.52, 0.55, 0.60], high: [0.22, 0.27, 0.34], sun: [0.92, 0.90, 0.88], cloud: [0.78, 0.80, 0.84] },
  };
  const p = palettes[preset];
  return new THREE.Mesh(
    new THREE.SphereGeometry(220, 40, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uLow: { value: new THREE.Vector3(...p.low) },
        uHigh: { value: new THREE.Vector3(...p.high) },
        uSunCol: { value: new THREE.Vector3(...p.sun) },
        uCloud: { value: new THREE.Vector3(...p.cloud) },
      },
      vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `
        uniform vec3 uLow;
        uniform vec3 uHigh;
        uniform vec3 uSunCol;
        uniform vec3 uCloud;
        varying vec3 vP;
        float hash21(vec2 p){
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float vnoise(vec2 p){
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float fbm(vec2 p){
          float v = 0.0, a = 0.5;
          for (int i = 0; i < 4; i++) { v += a * vnoise(p); p *= 2.04; a *= 0.5; }
          return v;
        }
        void main(){
          vec3 dir = normalize(vP);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uLow, uHigh, pow(h, 0.52));
          // Subtle warm Rayleigh horizon belt & solar Mie aureole
          vec3 sunDir = normalize(vec3(0.58, 0.32, 0.48));
          float sunDot = max(dot(dir, sunDir), 0.0);
          col += uSunCol * (pow(sunDot, 10.0) * 0.22 + pow(sunDot, 96.0) * 0.55) * (1.0 - h * 0.35);
          // Delicate high-altitude cirrus/cumulus wisps (never cartoony blobs)
          if (dir.y > 0.02) {
            vec2 cuv = dir.xz / (dir.y + 0.18) * 1.45;
            float n = fbm(cuv + vec2(2.4, -1.7));
            float mask = smoothstep(0.46, 0.78, n) * smoothstep(0.02, 0.22, dir.y) * smoothstep(0.95, 0.35, dir.y);
            vec3 litCloud = mix(uCloud * 0.88, uCloud + uSunCol * 0.18, pow(sunDot, 3.0));
            col = mix(col, litCloud, mask * 0.46);
          }
          // Soft horizon mist so distant ground aprons dissolve naturally
          float haze = exp(-abs(dir.y) * 11.5);
          col = mix(col, uLow * 1.04, haze * 0.55);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
}

/** Prussian/Greek fluted baseless Doric column (with entasis-like taper, annulets, echinus & abacus). */
export function createDoricColumn(height: number, rBot: number, rTop: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const capH = rTop * 1.15;
  const shaftH = height - capH;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, shaftH, 20), mat);
  shaft.position.y = shaftH / 2;
  shaft.castShadow = true; shaft.receiveShadow = true;

  const neck = new THREE.Mesh(new THREE.TorusGeometry(rTop * 1.02, rTop * 0.055, 6, 20), mat);
  neck.rotation.x = Math.PI / 2;
  neck.position.y = shaftH + 0.02;

  const echinus = new THREE.Mesh(new THREE.CylinderGeometry(rBot * 1.24, rTop * 0.98, capH * 0.52, 20), mat);
  echinus.position.y = shaftH + capH * 0.28;
  echinus.castShadow = true;

  const abacus = new THREE.Mesh(new THREE.BoxGeometry(rBot * 2.52, capH * 0.48, rBot * 2.52), mat);
  abacus.position.y = shaftH + capH * 0.76;
  abacus.castShadow = true; abacus.receiveShadow = true;

  g.add(shaft, neck, echinus, abacus);
  return g;
}

/** Classical Ionic column with Attic base, tapered 24-flute shaft, twin volutes & abacus. */
export function createIonicColumn(height: number, rBot: number, rTop: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(rBot * 2.85, rBot * 0.42, rBot * 2.85), mat);
  plinth.position.y = rBot * 0.21;
  const t1 = new THREE.Mesh(new THREE.TorusGeometry(rBot * 1.12, rBot * 0.22, 8, 24), mat);
  t1.rotation.x = Math.PI / 2; t1.position.y = rBot * 0.58;
  const scotia = new THREE.Mesh(new THREE.CylinderGeometry(rBot * 0.98, rBot * 1.06, rBot * 0.38, 24), mat);
  scotia.position.y = rBot * 0.85;
  const t2 = new THREE.Mesh(new THREE.TorusGeometry(rBot * 1.02, rBot * 0.16, 8, 24), mat);
  t2.rotation.x = Math.PI / 2; t2.position.y = rBot * 1.12;

  const baseH = rBot * 1.24;
  const capH = rBot * 1.45;
  const shaftH = height - baseH - capH;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, shaftH, 24), mat);
  shaft.position.y = baseH + shaftH / 2;
  shaft.castShadow = true; shaft.receiveShadow = true;

  const echinus = new THREE.Mesh(new THREE.BoxGeometry(rBot * 2.15, capH * 0.42, rBot * 1.7), mat);
  echinus.position.y = baseH + shaftH + capH * 0.25;
  const abacus = new THREE.Mesh(new THREE.BoxGeometry(rBot * 2.28, capH * 0.34, rBot * 1.9), mat);
  abacus.position.y = baseH + shaftH + capH * 0.78;
  for (const sx of [-1, 1]) {
    const vol = new THREE.Mesh(new THREE.CylinderGeometry(rBot * 0.55, rBot * 0.55, rBot * 1.68, 16), mat);
    vol.rotation.x = Math.PI / 2;
    vol.position.set(sx * rBot * 1.06, baseH + shaftH + capH * 0.22, 0);
    vol.castShadow = true;
    g.add(vol);
  }
  g.add(plinth, t1, scotia, t2, shaft, echinus, abacus);
  return g;
}

/** Recessed architectural window with sill, frame mullions, and reflective dark glazing. */
export function createRecessedWindow(
  w: number,
  h: number,
  depth: number,
  frameMat: THREE.Material,
  glassMat: THREE.Material,
  mullionsX = 1,
  mullionsY = 1,
): THREE.Group {
  const g = new THREE.Group();
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
  pane.position.z = -depth * 0.4;
  g.add(pane);
  const backing = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color: 0x10141c }),
  );
  backing.position.z = -depth * 0.5;
  g.add(backing);

  const barT = Math.min(w, h) * 0.05;
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + barT * 2.4, barT * 1.5, depth + 0.14), frameMat);
  sill.position.set(0, -h / 2 - barT * 0.6, 0.04);
  const head = new THREE.Mesh(new THREE.BoxGeometry(w + barT * 1.8, barT * 1.1, depth + 0.06), frameMat);
  head.position.set(0, h / 2 + barT * 0.45, 0.02);
  g.add(sill, head);

  for (let ix = 0; ix <= mullionsX; ix++) {
    const mx = -w / 2 + (w * ix) / mullionsX;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(barT * 0.72, h, depth * 0.5), frameMat);
    bar.position.set(mx, 0, -depth * 0.18);
    g.add(bar);
  }
  for (let iy = 1; iy < mullionsY; iy++) {
    const my = -h / 2 + (h * iy) / mullionsY;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, barT * 0.6, depth * 0.48), frameMat);
    bar.position.set(0, my, -depth * 0.18);
    g.add(bar);
  }
  return g;
}

/** Layered European/Mediterranean tree cluster with textured organic foliage (no balloons or cones). */
export function createTree(x: number, z: number, height = 7.5, seed = 7, foliageColor = 0x455a3c): THREE.Group {
  const rnd = mulberry32(seed);
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x453527, roughness: 0.94 });

  // Synthesize dappled leaf-noise texture so canopy catches raking sunlight realistically
  const lc = document.createElement('canvas'); lc.width = 128; lc.height = 128;
  const lCtx = lc.getContext('2d')!;
  const baseCol = new THREE.Color(foliageColor);
  lCtx.fillStyle = `#${baseCol.getHexString()}`;
  lCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 420; i++) {
    const shade = rnd() > 0.5 ? 'rgba(180,210,140,0.22)' : 'rgba(18,28,16,0.34)';
    lCtx.fillStyle = shade;
    lCtx.beginPath();
    lCtx.arc(rnd() * 128, rnd() * 128, 2 + rnd() * 4.5, 0, Math.PI * 2);
    lCtx.fill();
  }
  const leafTex = makeCanvasTex(lc, 2, 2, true);
  const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, bumpMap: leafTex, bumpScale: 0.08, roughness: 0.92, metalness: 0.0 });
  const leafMat2 = new THREE.MeshStandardMaterial({
    color: new THREE.Color(foliageColor).offsetHSL(0.015, -0.05, 0.07),
    map: leafTex,
    roughness: 0.94,
  });

  const trunkH = height * 0.48;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(height * 0.02, height * 0.042, trunkH, 8), trunkMat);
  trunk.position.y = trunkH / 2;
  trunk.castShadow = true;
  g.add(trunk);
  // Secondary flared branches
  for (let b = 0; b < 3; b++) {
    const ang = (b * Math.PI * 2) / 3 + rnd() * 0.5;
    const br = new THREE.Mesh(new THREE.CylinderGeometry(height * 0.01, height * 0.018, height * 0.24, 6), trunkMat);
    br.position.set(Math.cos(ang) * height * 0.06, trunkH * 0.88, Math.sin(ang) * height * 0.06);
    br.rotation.z = Math.cos(ang) * -0.45;
    br.rotation.x = Math.sin(ang) * 0.45;
    g.add(br);
  }

  const canopyY = trunkH * 0.9;
  for (let i = 0; i < 20; i++) {
    const r = height * (0.075 + rnd() * 0.065);
    const ang = rnd() * Math.PI * 2;
    const rad = height * (0.05 + rnd() * 0.16);
    const ox = Math.cos(ang) * rad;
    const oy = canopyY + rnd() * height * 0.36;
    const oz = Math.sin(ang) * rad;
    const lobe = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), i % 2 === 0 ? leafMat : leafMat2);
    lobe.position.set(ox, oy, oz);
    lobe.rotation.set(rnd() * 2, rnd() * 2, rnd() * 2);
    lobe.scale.set(1.18, 0.64 + rnd() * 0.24, 1.02);
    lobe.castShadow = true;
    lobe.receiveShadow = true;
    g.add(lobe);
  }
  return g;
}

/** Universal 1.75 m architectural human scale figure with base diameter ring. */
export function createHumanScaleFigure(x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xc48a5a, emissive: 0x3b2210, emissiveIntensity: 0.32, roughness: 0.42 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 1.38, 12), mat);
  body.position.y = 0.7;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), mat);
  head.position.y = 1.63;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.48, 28),
    new THREE.MeshBasicMaterial({ color: 0xeae3d2, side: THREE.DoubleSide, transparent: true, opacity: 0.78 }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  g.add(body, head, ring);
  g.position.set(x, y, z);
  g.visible = false;
  return g;
}

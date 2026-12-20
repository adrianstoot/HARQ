import * as THREE from 'three';
import type { StudioSky } from './StudioSky';

export interface PBRMapSet {
  map: THREE.Texture;
  normalMap?: THREE.Texture;
  bumpMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
}

export interface VillaSavoyeTextures {
  whiteStucco: PBRMapSet;
  concreteWall: PBRMapSet;
  oliveStucco: PBRMapSet;
  concretePavers: PBRMapSet;
  gravelRoad: PBRMapSet;
  meadowGrass: PBRMapSet;
  salonOchreTiles: PBRMapSet;
  hallWhiteTiles: PBRMapSet;
  bathWallTiles: PBRMapSet;
  parquet: PBRMapSet;
  bark: PBRMapSet;
  fireplaceBrick: PBRMapSet;
  turquoiseMosaic: PBRMapSet;
  leafClusterMap: THREE.CanvasTexture;
  shrubClusterMap: THREE.CanvasTexture;
  linenFabric: PBRMapSet;
  weatherNoise: THREE.Texture;
  weatherCoarse: THREE.Texture;
  ready: Promise<void>;
  dispose: () => void;
}

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

/** High-gloss 5×5 cm turquoise glazed mosaic tile set (Photo #6: Madame Savoye's bathroom) */
function buildTurquoiseMosaic(): PBRMapSet {
  const S = 1024;
  const cells = 24;
  const step = S / cells;
  const gap = 3.2;
  const rnd = seededRand(1931);

  const [cm, gm] = makeCanvas(S, S);
  const [cb, gb] = makeCanvas(S, S);
  const [cr, gr] = makeCanvas(S, S);

  gm.fillStyle = '#c8d6d6'; // light cement grout
  gm.fillRect(0, 0, S, S);
  gb.fillStyle = 'rgb(45,45,45)';
  gb.fillRect(0, 0, S, S);
  gr.fillStyle = 'rgb(215,215,215)';
  gr.fillRect(0, 0, S, S);

  const base = new THREE.Color('#3b7c86');
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const hShift = (rnd() - 0.5) * 0.035;
      const sShift = (rnd() - 0.5) * 0.14;
      const lShift = (rnd() - 0.5) * 0.11;
      const col = base.clone().offsetHSL(hShift, sShift, lShift);
      const x = c * step + gap * 0.5;
      const y = r * step + gap * 0.5;
      const sz = step - gap;

      // Subtle ceramic pillow bevel & glaze pool
      const grad = gm.createRadialGradient(x + sz * 0.45, y + sz * 0.42, sz * 0.08, x + sz * 0.5, y + sz * 0.5, sz * 0.72);
      const hi = col.clone().offsetHSL(0, -0.04, 0.06);
      const lo = col.clone().offsetHSL(0, 0.03, -0.06);
      grad.addColorStop(0, `#${hi.getHexString()}`);
      grad.addColorStop(0.75, `#${col.getHexString()}`);
      grad.addColorStop(1, `#${lo.getHexString()}`);
      gm.fillStyle = grad;
      gm.fillRect(x, y, sz, sz);

      const bv = Math.round(205 + (rnd() - 0.5) * 24);
      gb.fillStyle = `rgb(${bv},${bv},${bv})`;
      gb.fillRect(x + 1, y + 1, sz - 2, sz - 2);

      const rv = Math.round(32 + rnd() * 24); // glossy vitrified glaze
      gr.fillStyle = `rgb(${rv},${rv},${rv})`;
      gr.fillRect(x, y, sz, sz);
    }
  }

  const wrap = (cv: HTMLCanvasElement, color: boolean) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.2, 2.2);
    t.anisotropy = 8;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return { map: wrap(cm, true), bumpMap: wrap(cb, false), roughnessMap: wrap(cr, false) };
}

/** Pleated off-white linen curtain texture (Photo #6) */
function buildLinenFabric(): PBRMapSet {
  const S = 512;
  const [cm, gm] = makeCanvas(S, S);
  const [cb, gb] = makeCanvas(S, S);
  const rnd = seededRand(404);
  gm.fillStyle = '#ddd6c7';
  gm.fillRect(0, 0, S, S);
  gb.fillStyle = 'rgb(128,128,128)';
  gb.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 2) {
    const a = 0.04 + rnd() * 0.05;
    gm.fillStyle = `rgba(110,100,85,${a})`;
    gm.fillRect(0, y, S, 1);
  }
  for (let x = 0; x < S; x += 2) {
    const a = 0.04 + rnd() * 0.05;
    gm.fillStyle = `rgba(255,252,244,${a})`;
    gm.fillRect(x, 0, 1, S);
    const fold = Math.sin((x / S) * Math.PI * 10) * 55 + 128;
    gb.fillStyle = `rgb(${Math.round(fold)},${Math.round(fold)},${Math.round(fold)})`;
    gb.fillRect(x, 0, 2, S);
  }
  const wrap = (cv: HTMLCanvasElement, color: boolean) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return { map: wrap(cm, true), bumpMap: wrap(cb, false) };
}

/** Realistic alpha-cutout European deciduous leaf & twig branch spray card */
function buildFoliageClusterCard(seed: number, autumnMix = false): THREE.CanvasTexture {
  const S = 512;
  const [c, g] = makeCanvas(S, S);
  const rnd = seededRand(seed);
  g.clearRect(0, 0, S, S);

  // Fine branching woody twigs originating from bottom center
  const drawTwig = (x: number, y: number, ang: number, len: number, thick: number, depth: number) => {
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    g.strokeStyle = depth > 1 ? '#3b3026' : '#4a3d30';
    g.lineWidth = thick;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y2);
    g.stroke();

    if (depth > 0) {
      drawTwig(x2, y2, ang - 0.38 - rnd() * 0.32, len * (0.64 + rnd() * 0.14), thick * 0.65, depth - 1);
      drawTwig(x2, y2, ang + 0.36 + rnd() * 0.32, len * (0.62 + rnd() * 0.15), thick * 0.65, depth - 1);
      if (rnd() > 0.35) {
        drawTwig(x2, y2, ang + (rnd() - 0.5) * 0.25, len * 0.72, thick * 0.6, depth - 1);
      }
    }
    // Paint natural serrated oval leaves clustered around outer twigs
    const leafCount = depth === 0 ? 13 : depth === 1 ? 7 : 3;
    for (let i = 0; i < leafCount; i++) {
      const t = 0.2 + rnd() * 0.9;
      const lx = x + (x2 - x) * t + (rnd() - 0.5) * (depth === 0 ? 64 : 38);
      const ly = y + (y2 - y) * t + (rnd() - 0.5) * (depth === 0 ? 58 : 34);
      const la = rnd() * Math.PI * 2;
      const rx = 10 + rnd() * 14;
      const ry = 5 + rnd() * 6.5;

      const pick = rnd();
      let hue = 96 + rnd() * 26;
      let sat = 28 + rnd() * 22;
      let lit = 18 + rnd() * 22;
      if (autumnMix && pick > 0.74) {
        hue = 28 + rnd() * 18;
        sat = 22 + rnd() * 18;
        lit = 26 + rnd() * 16;
      } else if (pick < 0.28) {
        lit = 13 + rnd() * 10; // deep shadowed inner leaf
      }
      g.save();
      g.translate(lx, ly);
      g.rotate(la);
      g.fillStyle = `hsl(${hue.toFixed(0)}, ${sat.toFixed(0)}%, ${lit.toFixed(0)}%)`;
      g.beginPath();
      g.moveTo(-rx, 0);
      g.quadraticCurveTo(0, -ry * 1.45, rx, 0);
      g.quadraticCurveTo(0, ry * 1.45, -rx, 0);
      g.closePath();
      g.fill();
      // Midrib highlight vein
      g.strokeStyle = `hsla(${hue.toFixed(0)}, ${Math.max(10, sat - 8).toFixed(0)}%, ${Math.min(62, lit + 14).toFixed(0)}%, 0.45)`;
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(-rx * 0.85, 0);
      g.lineTo(rx * 0.82, 0);
      g.stroke();
      g.restore();
    }
  };

  drawTwig(S * 0.5, S * 0.94, -Math.PI * 0.5, 118, 8.5, 2);
  drawTwig(S * 0.5, S * 0.88, -Math.PI * 0.72, 92, 6.0, 2);
  drawTwig(S * 0.5, S * 0.88, -Math.PI * 0.28, 92, 6.0, 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Convert a dark/tinted photographic diffuse texture into a neutral bright
 * normalized luminance texture at load time (optional) or skip diffuse map
 * cleanly via pure architectural pigment + normal/roughness PBR.
 */
/** Pantheon-benchmark world-space triplanar weathering & StudioSky solid-angle
 * sky-occlusion injection for architectural concrete, stucco & masonry surfaces.
 */
export function applySavoyeWeathering(
  m: THREE.MeshStandardMaterial,
  fineNoise: THREE.Texture,
  coarseNoise: THREE.Texture,
  sky: StudioSky,
  opts: {
    scale?: number;
    amount?: number;
    streakAmount?: number;
    baseDirtHeight?: number;
    baseDirtStrength?: number;
    cacheId?: string;
    skyBounce?: number;
  } = {},
) {
  const {
    scale = 0.28,
    amount = 0.24,
    streakAmount = 0.14,
    baseDirtHeight = 0.65,
    baseDirtStrength = 0.28,
    cacheId = 'savoye-stucco',
    skyBounce = 1.0,
  } = opts;

  m.customProgramCacheKey = () => `${cacheId}-${amount.toFixed(2)}-${streakAmount.toFixed(2)}`;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      savFine: { value: fineNoise },
      savCoarse: { value: coarseNoise },
      savScale: { value: scale },
      savAmount: { value: amount },
      savStreak: { value: streakAmount },
      savDirtH: { value: baseDirtHeight },
      savDirtS: { value: baseDirtStrength },
      savSkyBounce: { value: skyBounce },
      ...sky.uniforms,
    });

    shader.vertexShader =
      'varying vec3 savWorldP;\nvarying vec3 savWorldN;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vec4 savSite = vec4(transformed, 1.0);
         #ifdef USE_INSTANCING
           savSite = instanceMatrix * savSite;
         #endif
         savWorldP = (modelMatrix * savSite).xyz;
         savWorldN = normalize(mat3(modelMatrix) * objectNormal);`,
      );

    shader.fragmentShader =
      `varying vec3 savWorldP;
       varying vec3 savWorldN;
       uniform sampler2D savFine, savCoarse;
       uniform float savScale, savAmount, savStreak, savDirtH, savDirtS, savSkyBounce;
       uniform sampler2D horizonMap;
       uniform mat4 sunFrames[12];
       uniform float skyScale;
       uniform bool skyEnabled;
       float savTri(sampler2D t, vec3 p, vec3 w) {
         return dot(w, vec3(texture2D(t, p.zy).g, texture2D(t, p.xz).g, texture2D(t, p.xy).g));
       }
       float savSkyOcc(vec3 pt, vec3 n) {
         if (!skyEnabled) return 1.0;
         float light = 0.0;
         float weights = 0.0001;
         for (int i = 0; i < 12; i++) {
           mat4 frame = sunFrames[i];
           vec3 toward = -normalize(vec3(frame[0].z, frame[1].z, frame[2].z));
           float cosine = max(0.0, dot(n, toward));
           vec3 q = (frame * vec4(pt + n * skyScale * 0.0022, 1.0)).xyz * 0.5 + 0.5;
           vec2 tileXY = vec2(float(i - 4 * (i / 4)), float(i / 4));
           vec2 at = (tileXY + clamp(q.xy, 0.002, 0.998)) / vec2(4.0, 3.0);
           float gap = q.z - texture2D(horizonMap, at).x;
           float farSide = 1.0 - smoothstep(0.0, 0.0018, gap);
           float nearSide = 1.0 - smoothstep(0.0, 0.06, gap);
           float w = 0.10 + cosine;
           light += w * mix(farSide, nearSide, 0.30);
           weights += w;
         }
         return light / weights;
       }\n` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           vec3 sAxis = normalize(abs(savWorldN) + vec3(0.0001));
           vec3 sWeights = pow(sAxis, vec3(5.0));
           sWeights /= (sWeights.x + sWeights.y + sWeights.z);
           float sFine = savTri(savFine, savWorldP * savScale, sWeights);
           float sCoarse = savTri(savCoarse, savWorldP * 0.11, sWeights);
           float sMottle = clamp((sFine - 0.5) * 0.95 + (sCoarse - 0.5) * 1.1, -0.55, 0.45);
           diffuseColor.rgb *= (1.0 + savAmount * sMottle);

           // Authentic subtle rainwater patina streaks running vertically down exterior walls (Photo #1)
           float isVert = 1.0 - abs(savWorldN.y);
           float streakCoord = (savWorldP.x + savWorldP.z) * 0.55;
           float streakSample = texture2D(savCoarse, vec2(streakCoord, savWorldP.y * 0.08)).g;
           float rainBand = smoothstep(0.36, 0.78, streakSample) * isVert;
           float parapetDrip = (smoothstep(5.5, 6.72, savWorldP.y) * (1.0 - smoothstep(6.74, 7.25, savWorldP.y))
                              + smoothstep(8.4, 9.48, savWorldP.y)) * isVert;
           float stain = rainBand * savStreak * (0.35 + 0.85 * parapetDrip);
           diffuseColor.rgb *= mix(vec3(1.0), vec3(0.84, 0.82, 0.78), clamp(stain, 0.0, 0.30));

           // Contact soil splash & ground weathering near lawn/paving datum
           if (savDirtS > 0.001) {
             float gFactor = smoothstep(-0.04, savDirtH, savWorldP.y + (sFine - 0.5) * 0.24);
             diffuseColor.rgb *= mix(vec3(1.0 - savDirtS, 1.0 - savDirtS * 1.04, 1.0 - savDirtS * 1.14), vec3(1.0), gFactor);
           }`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
           roughnessFactor = clamp(roughnessFactor + 0.16 * (sCoarse - 0.5), 0.08, 0.98);`,
        )
        .replace(
          '#include <aomap_fragment>',
          `#include <aomap_fragment>
           vec3 sN = inverseTransformDirection(normal, viewMatrix);
           float vSky = savSkyOcc(savWorldP, sN);
           float occCurve = mix(1.0, 0.62 + 0.42 * pow(vSky, 0.85), savSkyBounce);
           reflectedLight.indirectDiffuse *= mix(vec3(0.98, 0.96, 0.93), vec3(0.95, 0.98, 1.04), vSky) * occCurve;
           reflectedLight.indirectSpecular *= (0.45 + 0.55 * vSky);
           reflectedLight.directDiffuse *= (0.85 + 0.15 * smoothstep(0.0, 0.45, vSky));`,
        );
  };
}

export function createVillaSavoyeTextures(onLoad?: () => void): VillaSavoyeTextures {
  const loader = new THREE.TextureLoader();
  const pending: Promise<void>[] = [];

  const loadTex = (path: string, rx: number, ry: number, isColor: boolean): THREE.Texture => {
    const tex = loader.load(path, () => onLoad?.());
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 8;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    pending.push(
      new Promise<void>((res) => {
        const check = () => {
          if (tex.image) res();
          else setTimeout(check, 60);
        };
        setTimeout(check, 20);
        setTimeout(res, 6000);
      }),
    );
    return tex;
  };

  const loadPH = (name: string, rx: number, ry: number): PBRMapSet => ({
    map: loadTex(`assets/savoye/${name}_Diffuse.jpg`, rx, ry, true),
    normalMap: loadTex(`assets/savoye/${name}_nor_gl.jpg`, rx, ry, false),
    roughnessMap: loadTex(`assets/savoye/${name}_Rough.jpg`, rx, ry, false),
  });

  const whiteStucco = loadPH('white_plaster_02', 3.5, 1.8);
  const concreteWall = loadPH('concrete_wall_006', 2.0, 1.8);
  const oliveStucco = loadPH('plastered_wall_04', 2.5, 1.2);
  const concretePavers = loadPH('concrete_pavers', 5.0, 4.0);
  const gravelRoad = loadPH('gravel_road', 8.0, 8.0);
  const meadowGrass = loadPH('leafy_grass', 26.0, 26.0);
  const salonOchreTiles = loadPH('terracotta_floor_tiles', 8.0, 6.0);
  const hallWhiteTiles = loadPH('interior_tiles', 6.0, 6.0);
  const bathWallTiles = loadPH('rectangular_facade_tiles', 2.2, 1.4);
  const parquet = loadPH('herringbone_parquet', 4.5, 4.5);
  const bark = loadPH('bark_brown_02', 1.4, 3.0);

  const fireplaceBrick: PBRMapSet = {
    map: loadTex('assets/pantheon/church_bricks_03.jpg', 1.6, 1.0, true),
  };

  const weatherNoise = loadTex('assets/pantheon/plaster_grey_04.jpg', 1, 1, false);
  const weatherCoarse = loadTex('assets/pantheon/grey_plaster_02.jpg', 1, 1, false);

  const turquoiseMosaic = buildTurquoiseMosaic();
  const linenFabric = buildLinenFabric();
  const leafClusterMap = buildFoliageClusterCard(2026, true);
  const shrubClusterMap = buildFoliageClusterCard(4099, false);

  const sets: VillaSavoyeTextures = {
    whiteStucco,
    concreteWall,
    oliveStucco,
    concretePavers,
    gravelRoad,
    meadowGrass,
    salonOchreTiles,
    hallWhiteTiles,
    bathWallTiles,
    parquet,
    bark,
    fireplaceBrick,
    turquoiseMosaic,
    leafClusterMap,
    shrubClusterMap,
    linenFabric,
    weatherNoise,
    weatherCoarse,
    ready: Promise.all(pending).then(() => undefined),
    dispose: () => {
      const disposeSet = (s: PBRMapSet) => {
        s.map.dispose();
        s.normalMap?.dispose();
        s.bumpMap?.dispose();
        s.roughnessMap?.dispose();
      };
      [
        whiteStucco, concreteWall, oliveStucco, concretePavers, gravelRoad,
        meadowGrass, salonOchreTiles, hallWhiteTiles, bathWallTiles, parquet,
        bark, fireplaceBrick, turquoiseMosaic, linenFabric,
      ].forEach(disposeSet);
      leafClusterMap.dispose();
      shrubClusterMap.dispose();
      weatherNoise.dispose();
      weatherCoarse.dispose();
    },
  };
  return sets;
}

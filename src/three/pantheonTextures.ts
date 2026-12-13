import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.Texture;
  bumpMap: THREE.Texture;
  roughnessMap?: THREE.Texture;
  // Optional two-tone mineral palette, expressed in linear light.
  palette?: [THREE.Color, THREE.Color, number];
}

export interface PantheonTextureLibrary {
  opusTestaceum: PBRTextureSet;
  travertine: PBRTextureSet;
  graniteGrey: PBRTextureSet;
  granitePink: PBRTextureSet;
  marbleWhite: PBRTextureSet;
  gialloAntico: PBRTextureSet;
  pavonazzetto: PBRTextureSet;
  porphyry: PBRTextureSet;
  serpentino: PBRTextureSet;
  concreteStucco: PBRTextureSet;
  leadRoof: PBRTextureSet;
  bronzeAged: PBRTextureSet;
  terracottaTile: PBRTextureSet;
  timberCedar: PBRTextureSet;
  rossoAntico: PBRTextureSet;
  breccia: PBRTextureSet;
  neroAntico: PBRTextureSet;
  sanpietrini: PBRTextureSet;
  erodedBrick: PBRTextureSet;
  portraits: Record<string, THREE.Texture>;
  patina: THREE.Texture;
  weather: THREE.Texture;
  ready: Promise<void>;
  friezeInscription: THREE.CanvasTexture;
  concreteStratigraphy: THREE.CanvasTexture;
  dispose: () => void;
}

/** Deterministic fast PRNG for repeatable, authentic mineral textures */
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

/** Tileable 2D value noise */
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
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/** Crystalline Speckled Granite / Imperial Porphyry */
function createCrystallineStone(
  seed: number,
  baseRGB: [number, number, number],
  speckLight: [number, number, number],
  speckDark: [number, number, number],
  roughness: number,
  repeatX = 2,
  repeatY = 3,
): PBRTextureSet {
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

  const rand = mulberry32(seed);
  const macro = makeValueNoise(seed + 33, 12);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const m = macro(x / size, y / size, 3);
      const grain = rand();
      let r = baseRGB[0] * (0.88 + m * 0.24);
      let g = baseRGB[1] * (0.88 + m * 0.24);
      let b = baseRGB[2] * (0.88 + m * 0.24);

      if (grain > 0.78) {
        const k = (grain - 0.78) / 0.22;
        r = r * (1 - k * 0.65) + speckLight[0] * k * 0.65;
        g = g * (1 - k * 0.65) + speckLight[1] * k * 0.65;
        b = b * (1 - k * 0.65) + speckLight[2] * k * 0.65;
      } else if (grain < 0.24) {
        const k = (0.24 - grain) / 0.24;
        r = r * (1 - k * 0.62) + speckDark[0] * k * 0.62;
        g = g * (1 - k * 0.62) + speckDark[1] * k * 0.62;
        b = b * (1 - k * 0.62) + speckDark[2] * k * 0.62;
      }

      const idx = (y * size + x) * 4;
      imgC.data[idx] = Math.max(0, Math.min(255, r));
      imgC.data[idx + 1] = Math.max(0, Math.min(255, g));
      imgC.data[idx + 2] = Math.max(0, Math.min(255, b));
      imgC.data[idx + 3] = 255;

      const bv = Math.round(115 + grain * 45 + (m - 0.5) * 35);
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bv;
      imgB.data[idx + 3] = 255;

      const rv = Math.max(20, Math.min(245, 215 + roughness * 36 + (grain - 0.5) * 45));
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

/** Weathered Roman Lead Roof Plates with standing seams (planchas de plomo engatilladas) */
function createLeadRoof(): PBRTextureSet {
  const size = 512;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  const cRgh = document.createElement('canvas');
  cCol.width = cBmp.width = cRgh.width = size;
  cCol.height = cBmp.height = cRgh.height = size;

  const gC = cCol.getContext('2d')!;
  const gB = cBmp.getContext('2d')!;
  const gR = cRgh.getContext('2d')!;
  const noise = makeValueNoise(303, 18);

  const imgC = gC.createImageData(size, size);
  const imgB = gB.createImageData(size, size);
  const imgR = gR.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = noise(x / size, y / size, 4);
      const v = 122 + (n - 0.5) * 38;
      const idx = (y * size + x) * 4;
      imgC.data[idx] = v * 0.98;
      imgC.data[idx + 1] = v;
      imgC.data[idx + 2] = v * 1.05;
      imgC.data[idx + 3] = 255;
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = 125 + (n - 0.5) * 30;
      imgB.data[idx + 3] = 255;
      imgR.data[idx] = imgR.data[idx + 1] = imgR.data[idx + 2] = 148 + (n - 0.5) * 55;
      imgR.data[idx + 3] = 255;
    }
  }
  gC.putImageData(imgC, 0, 0);
  gB.putImageData(imgB, 0, 0);
  gR.putImageData(imgR, 0, 0);

  // Standing seams (vertical ribs) and horizontal overlaps
  const cols = 8;
  for (let c = 0; c < cols; c++) {
    const xx = (c * size) / cols;
    gC.fillStyle = 'rgba(40,44,50,0.42)';
    gC.fillRect(xx, 0, 4, size);
    gC.fillStyle = 'rgba(215,220,228,0.32)';
    gC.fillRect(xx + 4, 0, 2, size);
    gB.fillStyle = '#ffffff';
    gB.fillRect(xx, 0, 5, size);
  }
  for (let r = 0; r < 4; r++) {
    const yy = (r * size) / 4;
    gC.fillStyle = 'rgba(35,38,44,0.28)';
    gC.fillRect(0, yy, size, 3);
    gB.fillStyle = '#505050';
    gB.fillRect(0, yy, size, 3);
  }

  return {
    map: finalizeTex(cCol, 1, 1, true),
    bumpMap: finalizeTex(cBmp, 1, 1, false),
    roughnessMap: finalizeTex(cRgh, 1, 1, false),
  };
}

/** Structural Aged Timber / Cedar Grain */
function createTimberCedar(): PBRTextureSet {
  const size = 512;
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  cCol.width = cBmp.width = size;
  cCol.height = cBmp.height = size;
  const gC = cCol.getContext('2d')!;
  const gB = cBmp.getContext('2d')!;
  const noise = makeValueNoise(404, 16);
  const imgC = gC.createImageData(size, size);
  const imgB = gB.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const streak = noise((x / size) * 0.25, (y / size) * 3.5, 4);
      const ring = Math.sin((y / size) * 28 + streak * 6) * 0.5 + 0.5;
      const idx = (y * size + x) * 4;
      imgC.data[idx] = 118 + ring * 28 + (streak - 0.5) * 24;
      imgC.data[idx + 1] = 88 + ring * 22 + (streak - 0.5) * 18;
      imgC.data[idx + 2] = 62 + ring * 14 + (streak - 0.5) * 14;
      imgC.data[idx + 3] = 255;
      const bv = Math.round(110 + ring * 55);
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bv;
      imgB.data[idx + 3] = 255;
    }
  }
  gC.putImageData(imgC, 0, 0);
  gB.putImageData(imgB, 0, 0);
  return {
    map: finalizeTex(cCol, 2, 1, true),
    bumpMap: finalizeTex(cBmp, 2, 1, false),
  };
}

// A transparent decal allows masonry joints and patina to remain visible.
function createFriezeInscription() {
  const cv = document.createElement('canvas');
  cv.width = 4096;
  cv.height = 208;
  const g = cv.getContext('2d')!;
  g.textAlign = 'center';
  const line = (s: string, size: number, width: number, baseline: number, color: string) => {
    g.font = `400 ${size}px "Times New Roman", Georgia, serif`;
    g.save();
    g.translate(cv.width / 2, baseline);
    g.scale(width / g.measureText(s).width, 1);
    g.fillStyle = '#d9c6a9';
    g.fillText(s, 1, 2);
    g.fillStyle = '#211c13';
    g.fillText(s, -1.5, -1);
    g.fillStyle = color;
    g.fillText(s, 0, 0);
    g.restore();
  };
  line('M·AGRIPPA·L·F·COS·TERTIVM·FECIT', 155, 2960, 114, '#283731');
  line('IMP·CAES·L·SEPTIMIVS·SEVERVS·PIVS·PERTINAX·ARABICVS·ADIABENICVS·PARTHICVS·MAXIMVS·PONTIF·MAX·TRIB·POTEST·X·IMP·XI·COS·III·P·P·PROCOS·ET', 27, 2910, 169, '#77634f');
  line('IMP·CAES·M·AVRELIVS·ANTONINVS·PIVS·FELIX·AVG·TRIB·POTEST·V·COS·PROCOS·PANTHEVM·VETVSTATE·CORRVPTVM·CVM·OMNI·CVLTV·RESTITVERVNT', 27, 2910, 199, '#77634f');
  return finalizeTex(cv);
}

/**
 * Lynne Lancaster (2005) 6-Band Concrete Aggregate Stratigraphy for Axial Section Cut Poché
 * Y-axis maps linearly from foundation (-4.5 m) to oculus top (44.5 m) = 49 m total height.
 */
function createConcreteStratigraphyTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 2048;
  cv.height = 2048;
  const g = cv.getContext('2d')!;
  const rand = mulberry32(808);

  // Bands from bottom (y_world = -4.5) to top (y_world = 44.5)
  const yToPx = (yWorld: number) => Math.round(((44.5 - yWorld) / 49.0) * cv.height);

  const strata: { y0: number; y1: number; fill: string; speck: string; density: number }[] = [
    { y0: -4.5, y1: 0.0, fill: '#4e4841', speck: '#8d8578', density: 1.0 },   // I. Foundation: heavy travertine
    { y0: 0.0, y1: 12.8, fill: '#5f554c', speck: '#9d8c7b', density: 0.9 },   // II. Lower drum: travertine + tuff
    { y0: 12.8, y1: 21.65, fill: '#6c5a4f', speck: '#b48772', density: 0.8 }, // III. Attic drum: tuff + brick
    { y0: 21.65, y1: 30.8, fill: '#7c5c4e', speck: '#c98e74', density: 0.7 }, // IV. Dome haunch / step-rings: brick
    { y0: 30.8, y1: 38.2, fill: '#86786b', speck: '#bfb1a2', density: 0.55 }, // V. Mid dome: alternating brick + tuff
    { y0: 38.2, y1: 44.5, fill: '#a49b90', speck: '#d7d1c7', density: 0.4 },  // VI. Crown: volcanic tuff + pumice
  ];

  strata.forEach((s) => {
    const top = yToPx(s.y1);
    const bot = yToPx(s.y0);
    g.fillStyle = s.fill;
    g.fillRect(0, top, cv.width, bot - top + 1);

    // Procedural aggregate rubble stones (caementa)
    const count = Math.round((bot - top) * 49 * s.density);
    g.fillStyle = s.speck;
    for (let i = 0; i < count; i++) {
      const rx = rand() * cv.width;
      const ry = top + rand() * (bot - top);
      const rw = 1.2 + rand() * 4 * s.density;
      const rh = 1 + rand() * 2.8;
      const offset = rand() * 2;
      g.beginPath();
      for (let j = 0; j < 6; j++) {
        const a = offset + j * Math.PI / 3;
        g.lineTo(rx + rw * Math.cos(a) * (.65 + rand() * .45), ry + rh * Math.sin(a));
      }
      g.closePath();
      g.globalAlpha = .52 + rand() * .46;
      g.fillStyle = rand() < .28 ? '#211e19' : s.speck;
      g.fill();
    }
    g.globalAlpha = 1;

    // Crisp horizontal stratum boundary line
    g.strokeStyle = 'rgba(255,255,255,0.28)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, top);
    g.lineTo(cv.width, top);
    g.stroke();
  });

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}


export function createPantheonTextureLibrary(): PantheonTextureLibrary {
  const manager = new THREE.LoadingManager();
  const ready = new Promise<void>(resolve => { manager.onLoad = resolve; });
  const loader = new THREE.TextureLoader(manager);
  const loaded = new Map<string, THREE.Texture>();
  function photo(name: string, x = 1, y = 1) {
    const key = name + '/' + x + '/' + y;
    const existing = loaded.get(key);
    if (existing) return existing;
    const map = loader.load('assets/pantheon/' + name + '.jpg');
    map.name = name;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(x, y);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    loaded.set(key, map);
    return map;
  }
  function stone(map: THREE.Texture, dark?: number, light?: number, power = 1): PBRTextureSet {
    const set: PBRTextureSet = { map, bumpMap: map };
    if (dark !== undefined && light !== undefined)
      set.palette = [new THREE.Color(dark), new THREE.Color(light), power];
    return set;
  }
  const sets = {
    opusTestaceum: stone(photo('red_brick_plaster_patch_02', 1, 4)),
    erodedBrick: stone(photo('church_bricks_03', 1, 2)),
    travertine: stone(photo('marble_cliff_05'), 0x645443, 0xfff4df, 0.54),
    graniteGrey: createCrystallineStone(202, [147, 147, 136], [223, 219, 205], [28, 27, 26], 0.42, 2, 4),
    granitePink: createCrystallineStone(203, [162, 131, 118], [217, 180, 161], [52, 48, 47], 0.45, 2, 4),
    marbleWhite: stone(photo('marble_rock_02'), 0x9a8b7b, 0xfff9ea, 0.68),
    gialloAntico: stone(photo('marble_cliff_06'), 0x60361b, 0xffcc79, 0.62),
    pavonazzetto: stone(photo('marble_rock_01'), 0x271c2b, 0xfff9e9, 0.5),
    porphyry: createCrystallineStone(207, [105, 46, 56], [203, 141, 128], [41, 12, 19], 0.32, 2, 2),
    serpentino: stone(photo('marble_rock_03'), 0x091b1a, 0x8eafa1, 0.7),
    rossoAntico: stone(photo('marble_cliff_01'), 0x3e130b, 0xba593b, 0.88),
    breccia: stone(photo('marble_cliff_01'), 0x532c24, 0xe9b495, 0.63),
    neroAntico: stone(photo('marble_rock_03'), 0x0d0d10, 0x83837a, 1.2),
    concreteStucco: stone(photo('grey_plaster_02'), 0x614830, 0xe0c599, 0.56),
    leadRoof: createLeadRoof(),
    bronzeAged: createCrystallineStone(211, [98, 79, 51], [162, 119, 77], [28, 34, 24], 0.35, 2, 2),
    terracottaTile: stone(photo('old_sandstone_02'), 0x51261b, 0xef9f66, 0.58),
    timberCedar: createTimberCedar(),
    sanpietrini: stone(photo('cobblestone_square'), 0x171719, 0x949392, 0.78),
  };
  const friezeInscription = createFriezeInscription();
  const concreteStratigraphy = createConcreteStratigraphyTexture();
  const portraits: Record<string, THREE.Texture> = { madonna:photo('madonna'), anne:photo('anne'), agnes:photo('agnes') };
  const patina = photo('plaster_grey_04');
  const weather = photo('rough_plaster_03');
  return {
    ...sets, portraits, patina, weather, ready, friezeInscription, concreteStratigraphy,
    dispose: () => {
      const maps = new Set([friezeInscription, concreteStratigraphy, ...loaded.values()]);
      for (const set of Object.values(sets)) {
        maps.add(set.map);
        maps.add(set.bumpMap);
        if (set.roughnessMap) maps.add(set.roughnessMap);
      }
      maps.forEach(t => t.dispose());
    },
  };
}


// Common stone shader. A second, much larger weathering field breaks up
// repetition across adjacent ashlar blocks and continuous brick courses.
export function finishSurface(m: THREE.MeshStandardMaterial, set: PBRTextureSet, lib: PantheonTextureLibrary,
    mirror?: THREE.IUniform<THREE.Texture | null>, strength?: THREE.IUniform<number>) {
  const brick = set === lib.opusTestaceum || set === lib.erodedBrick;
  const ground = set === lib.sanpietrini;
  const variation = brick ? .91 : set === lib.concreteStucco ? 1.15 :
    set === lib.travertine || set === lib.graniteGrey || set === lib.granitePink ? .86 : .37;
  const [low, high, gamma] = set.palette ?? [new THREE.Color(), new THREE.Color(), 0];
  const vault = set === lib.concreteStucco;
  m.customProgramCacheKey = () => 'pantheon-stone-' + [brick, !!mirror, ground, vault].map(Number).join('');
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, {
      mineralLow: { value: low }, mineralHigh: { value: high }, stoneGamma: { value: gamma },
      patinaMap: { value: lib.patina }, stainStrength: { value: variation },
      mortarMap: { value: lib.weather },
      floorImage: mirror, floorIntensity: strength,
    });
    shader.vertexShader = 'varying vec3 stonePoint; varying vec4 projected;\n' + shader.vertexShader.replace(
      '#include <project_vertex>', `
        #include <project_vertex>
        projected = gl_Position;
        vec4 pt = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          pt = instanceMatrix * pt;
        #endif
        stonePoint = (modelMatrix * pt).xyz;
      `);
    shader.fragmentShader = `
      varying vec3 stonePoint;
      varying vec4 projected;
      uniform vec3 mineralLow, mineralHigh;
      uniform float stoneGamma, stainStrength;
      uniform sampler2D patinaMap, mortarMap, floorImage;
      uniform float floorIntensity;
    ` + shader.fragmentShader.replace('#include <map_fragment>', `
      #ifdef USE_MAP
        vec4 sampleRock = texture2D(map, vMapUv);
        vec3 p = stonePoint;
        float density = dot(sampleRock.rgb, vec3(.32,.54,.14));
        if (stoneGamma > .0) {
          float f = clamp(pow(max(.00001, density) * 1.38, stoneGamma), 0., 1.);
          sampleRock.rgb = mix(mineralLow, mineralHigh, f);
        }
        vec2 st = ${brick ? 'vec2(atan(p.x, p.z) * 26.526, p.y)' :
          ground || mirror || vault ? 'p.xz' : 'vec2(p.x + p.z * .49, p.y - p.z * .83 + p.x * .21)'};
        float age = texture2D(patinaMap, st * .084).g;
        float wash = texture2D(patinaMap, st * .37 + .31).r;
        float stain = clamp((age - .295) * 1.5 + (wash - .31) * .68, -.45, .32);
        ${brick ? `
          vec3 worn = texture2D(mortarMap, st * .14).rgb;
          float mortar = smoothstep(.26,.42,age + .17*(wash-.3) + .28*(worn.r-.3));
          sampleRock.rgb = mix(sampleRock.rgb * vec3(1.,.92,.86), worn*vec3(1.05,.87,.71), .07 + .76*mortar);
          sampleRock.rgb = sampleRock.rgb*.85 + vec3(.053,.038,.025);
        ` : ''}
        ${ground ? `
          sampleRock.a *= 1. - smoothstep(150.,400.,length(p.xz));
          sampleRock.rgb *= vec3(.37,.43,.52) * (.66 + .85*wash);
        ` : ''}
        sampleRock.rgb *= 1. + stainStrength * stain;
        diffuseColor *= sampleRock;
      #endif
    `).replace('#include <aomap_fragment>', `
      #include <aomap_fragment>
      #ifdef USE_MAP
        float rWall = length(stonePoint.xz);
        float inRoom = (1. - smoothstep(25.55,27.2,rWall)) * (1.-smoothstep(20.8,23.,stonePoint.y));
        float contacts = .58 + .42 * smoothstep(.0,.48,abs(stonePoint.y));
        float occlusion = mix(1.,.16 + .18 * (1.-smoothstep(19.2,23.8,rWall)),inRoom);
        float portico = (1.-smoothstep(14.8,17.4,abs(stonePoint.x))) * smoothstep(25.5,28.,stonePoint.z)
          * (1.-smoothstep(40.,48.,stonePoint.z)) * (1.-smoothstep(16.,21.,stonePoint.y));
        float recess = inRoom * smoothstep(19.,24.75,rWall);
        occlusion *= 1. - .73*portico;
        reflectedLight.directDiffuse *= (1.-.84*portico)*(1.-.62*recess);
        reflectedLight.directSpecular *= 1.-.7*portico;
        ${mirror ? `
          contacts = 1.;
          if (floorIntensity > .0) {
            vec2 suv = projected.xy / projected.w * vec2(-.5,.5) + .5;
            float grazing = 1. - max(.0, dot(normal,normalize(vViewPosition)));
            vec3 reflected = textureLod(floorImage, suv, 1.1 + 1.7 * roughnessFactor + abs(stain)).rgb;
            reflectedLight.directSpecular += reflected * floorIntensity * (.043 + .33 * pow(grazing,3.8));
            reflectedLight.indirectSpecular *= .2;
          }
        ` : ''}
        reflectedLight.indirectDiffuse *= occlusion * contacts;
        reflectedLight.indirectSpecular *= occlusion;
        // Warm spill from the chapel luminaires. Project the lobes along
        // the eight exedra axes, shortening their range over the pavement.
        float apse = pow(.5+.5*cos(8.*atan(p.x,p.z)),6.);
        float uplight = exp(-.049*(p.y-5.8)*(p.y-5.8)) * smoothstep(17.,22.,rWall);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * inRoom * uplight *
          (vec3(.11,.066,.029) + apse * vec3(.63,.316,.091)) * (.68+.84*wash);
        ${vault ? `
          // Warm light reflected from the marble floor and cool skylight
          // grazingly illuminating the opposing shoulders of the recesses.
          vec3 nWall = inverseTransformDirection(normal,viewMatrix);
          vec3 zenith = normalize(vec3(0.,44.,0.)-p);
          vec3 bounce = normalize(vec3(-14.,3.,5.)-p);
          float cool = smoothstep(-11.,21.,p.x + .26*p.z);
          float grazingSky = max(.0,dot(nWall,zenith));
          float grazingFloor = max(.0,dot(nWall,bounce));
          vec3 washLight = mix(vec3(1.19,.79,.43),vec3(.46,.61,.96),cool);
          reflectedLight.indirectDiffuse *= .24;
          reflectedLight.directDiffuse *= washLight * .7;
          reflectedLight.indirectDiffuse += diffuseColor.rgb * (washLight *
            (.024 + .63 * grazingSky*grazingSky) + vec3(.23,.135,.066)*grazingFloor);
        ` : ''}
        ${brick ? `
          float facingWall = smoothstep(26.,27.4,rWall);
          reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(.32,.23,.148) *
            facingWall * (.3+.7*smoothstep(.0,24.,p.y));
        ` : ''}
      #endif
    `);
  };
}

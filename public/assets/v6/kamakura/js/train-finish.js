// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as THREE from './three.js';

// Two registered, seamless maps: oxidised lacquer and (height, roughness).
// Grain is in object metres, so it moves with the cars, including the doors.
function weather() {
  let seed = 305355;
  function random() {
    seed = Math.imul(1664525, seed) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  }
  function field(w, h) {
    const data = Float32Array.from({ length: w * h }, () => random() - .5);
    return (u, v) => {
      const x = u * w, y = v * h, i = x | 0, j = y | 0;
      const a = x - i, b = y - j;
      const s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b);
      const p = j * w, q = ((j + 1) % h) * w, k = (i + 1) % w;
      return (data[p + i] * (1 - s) + data[p + k] * s) * (1 - t) +
        (data[q + i] * (1 - s) + data[q + k] * s) * t;
    };
  }
  const size = 512;
  const haze = field(9, 8), runoff = field(193, 9), peel = field(93, 107);
  const albedo = new Uint8ClampedArray(size * size * 4);
  const grain = new Uint8ClampedArray(albedo.length);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4, u = x / size, v = y / size;
      const cloud = haze(u, v), drip = Math.max(0, runoff(u, v) + .18);
      const ripple = peel(u, v), grit = random() - .5;
      const wear = 6 - 10 * cloud + 12 * drip * drip - 5 * ripple + 5 * grit +
        (random() > .9985 ? 35 : 0);
      albedo[i] = 255 - wear * .86;
      albedo[i + 1] = 255 - wear;
      albedo[i + 2] = 255 - wear * 1.16;
      grain[i] = 128 + cloud * 97 + ripple * 32 + grit * 19 - 18 * drip;
      grain[i + 1] = 187 + cloud * 33 + drip * 48 + ripple * 36 + grit * 18;
      albedo[i + 3] = grain[i + 3] = 255;
    }
  }
  function texture(data) {
    const t = new THREE.DataTexture(new Uint8Array(data.buffer), size, size);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.generateMipmaps = true;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.needsUpdate = true;
    return t;
  }
  const map = texture(albedo), roughnessMap = texture(grain);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, roughnessMap };
}

// Fluted reflector, sampled only on the actual curved lens (no glow sprites).
function lens() {
  const size = 128, data = new Uint8ClampedArray(size * size * 4);
  for (let i = 0; i < data.length; i += 4) {
    const x = (i / 4 % size + .5) / size * 2 - 1;
    const y = (((i / 4 / size) | 0) + .5) / size * 2 - 1;
    const r = Math.hypot(x, y);
    const grooved = .43 + .12 * Math.sin(49 * x) + .07 * Math.cos(20 * r) - .12 * y;
    const lum = 255 * (grooved + .68 * Math.exp(-4 * r * r) - .16 * r ** 5);
    data[i] = data[i + 1] = data[i + 2] = lum;
    data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(new Uint8Array(data.buffer), size, size);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

// One signed UV atlas for both sides. Japanese uses the system CJK font
// when available and the local, preloaded subset otherwise.
const tiles = {
  route: [8, 8, 1120, 240],
  door: [8, 266, 196, 306], priority: [228, 266, 208, 306],
  crew: [460, 270, 568, 150], maker: [460, 442, 568, 150],
  emblem: [1056, 266, 364, 304], window: [1444, 266, 576, 166],
  ticket: [1444, 446, 576, 150], line: [8, 626, 2020, 360],
};

function signage() {
  const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  const ctx = canvas?.getContext('2d');
  // Pure Node can still build, raycast and measure the exact same geometry.
  if (!ctx) {
    const empty = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
    empty.needsUpdate = true;
    return empty;
  }
  canvas.width = 2048;
  canvas.height = 1024;
  function tile(key, bg, draw) {
    const [x, y, w, h] = tiles[key];
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    if (bg) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }
    draw(w, h);
    ctx.restore();
  }
  function text(str, x, y, size, fill = '#fffdf4', weight = 700) {
    ctx.font = `${weight} ${size}px "Helvetica Neue", Arial, "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans CJK JP", "Shonan JP", sans-serif`;
    ctx.fillStyle = fill;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }
  function circle(x, y, radius, stroke, width) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  tile('route', '#101821', (w, h) => {
    const gloss = ctx.createLinearGradient(0, 0, 0, h);
    gloss.addColorStop(0, '#303744');
    gloss.addColorStop(.45, '#11171e');
    gloss.addColorStop(1, '#090f1b');
    ctx.fillStyle = gloss;
    ctx.fillRect(0, 0, w, h);
    for (const [i, letter] of [...'藤沢鎌倉'].entries()) {
      text(letter, [171, 377, 743, 949][i], 94, 150);
    }
    ctx.fillStyle = '#fffdf4';
    ctx.fillRect(492, 81, 136, 14);
    text('FUJISAWA', 274, 199, 54);
    text('KAMAKURA', 845, 199, 54);
  });
  tile('door', '#f4f0db', () => {
    ctx.fillStyle = '#0c6f9e';
    ctx.fillRect(0, 0, 196, 68);
    text('ご注意', 98, 38, 43);
    circle(98, 156, 64, '#cb4a25', 14);
    ctx.fillStyle = '#293940';
    for (let j = 0; j < 4; j++) ctx.fillRect(71 + j * 13, 120 + Math.abs(j - 1) * 5, 10, 49);
    ctx.fillRect(71, 163, 49, 28);
    ctx.save();
    ctx.translate(98, 156);
    ctx.rotate(.8);
    ctx.fillStyle = '#cb4a25';
    ctx.fillRect(-64, -6, 128, 12);
    ctx.restore();
    text('ひらくドア', 98, 265, 31, '#333739');
  });
  tile('priority', '#116497', () => {
    text('優先席', 104, 48, 53);
    ctx.fillStyle = '#f1eee1';
    ctx.fillRect(10, 86, 188, 141);
    text('優', 104, 162, 100, '#216a85');
    text('Priority Seat', 104, 266, 29);
  });
  tile('crew', '#162728', () => text('乗 務 員 室', 284, 80, 87));
  tile('maker', '#312d25', () => {
    text('江 ノ 島 電 鉄 株 式 会 社', 284, 50, 44, '#d8ca9f');
    text('昭 和 35 年  製 造', 284, 108, 38, '#d8ca9f');
  });
  tile('emblem', null, () => {
    circle(182, 152, 119, '#fff', 21);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 17;
    for (const y of [127, 174]) {
      ctx.beginPath();
      ctx.moveTo(15, y);
      ctx.bezierCurveTo(163, y - 72, 195, y + 72, 349, y);
      ctx.stroke();
    }
  });
  tile('window', '#f3f0df', () => {
    ctx.fillStyle = '#cc3a27';
    ctx.fillRect(0, 0, 576, 12);
    text('窓から手や顔を出さないで', 288, 74, 42, '#25393d');
    text('Please keep clear of the window', 288, 127, 27, '#314b4b');
  });
  tile('ticket', '#186550', () => {
    text('江 ノ 電', 288, 58, 72);
    text('E N O S H I M A   E L E C T R I C   R A I L W A Y', 288, 122, 19);
  });
  tile('line', '#eee8d5', () => {
    text('江 ノ 電　路 線 案 内', 1008, 49, 48, '#246250');
    ctx.fillStyle = '#196f59';
    ctx.fillRect(84, 129, 1852, 17);
    const stops = '藤沢 石上 柳小路 鵠沼 湘南海岸公園 江ノ島 腰越 鎌倉高校前 七里ヶ浜 稲村ヶ崎 極楽寺 長谷 由比ヶ浜 和田塚 鎌倉'.split(' ');
    stops.forEach((stop, i) => {
      const x = 84 + i * 132;
      circle(x, 137, 29, '#236a5d', 7);
      ctx.fillStyle = '#fffef1';
      ctx.fill();
      text(String(i + 1).padStart(2, '0'), x, 139, 27, '#24413a');
      ctx.save();
      ctx.translate(x, 202);
      ctx.rotate(-Math.PI / 5);
      text(stop, -27, 36, 30, '#323631');
      ctx.restore();
    });
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

export function label(b, mat, key, x, y, z, w, h, c = 0xffffff) {
  const [u, v, width, height] = tiles[key];
  let l = (u + 1) / 2048, r = (u + width - 1) / 2048;
  if (b.flipped) [l, r] = [r, l];
  const bottom = 1 - (v + height - 1) / 1024, top = 1 - (v + 1) / 1024;
  b.panel(mat, c, x, y, z, w, h, [[l, bottom], [r, bottom], [r, top], [l, top]]);
}

export function finishes() {
  const { map, roughnessMap } = weather();
  const patina = { map, roughnessMap, bumpMap: roughnessMap, bumpScale: .037 };
  const signs = signage(), reflector = lens();
  const decal = { map: signs, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 };
  function material(name, roughness, metalness, cast, options = {}) {
    const mat = new THREE.MeshStandardMaterial({
      name, roughness, metalness, vertexColors: true, ...options,
    });
    mat.userData.cast = cast;
    mat.userData.luminous = mat.emissiveIntensity > 1;
    return mat;
  }
  return {
    // The thin stamped shell must shade the interior even when a shadow pass
    // normally culls front-facing triangles to avoid acne on closed solids.
    paint: material('車体 | lacquer', .415, .14, true, { ...patina, shadowSide: THREE.DoubleSide }),
    roof: material('屋根 | roofing & vents', .84, .26, true, {
      ...patina, bumpScale: .12, shadowSide: THREE.DoubleSide,
    }),
    alloy: material('サッシ | anodised frames', .35, .63, true, { map }),
    bright: material('金具 | nickel', .224, .79, false),
    seal: material('窓枠 | seals & rebates', .68, .045, false),
    glass: material('窓 | soda-lime glass', .166, .52, false, {
      roughnessMap, envMapIntensity: 1.46, transparent: true, opacity: .59, side: THREE.DoubleSide, depthWrite: false,
    }),
    print: material('銘板 | transfers', .47, .12, false, { ...decal, alphaTest: .32 }),
    roll: material('方向板 | destination', .365, .13, false, {
      ...decal, emissive: 0xfff4de, emissiveMap: signs, emissiveIntensity: .45,
    }),
    steel: material('台枠 | cast steel', .76, .42, true, { ...patina, bumpScale: .106 }),
    gear: material('機器 | cabinets & pipework', .63, .46, true, patina),
    hose: material('配管 | insulated hose', .725, .13, false),
    wheel: material('車輪 | turned steel', .365, .67, true, { map }),
    interior: material('車内 | wood & laminate', .72, .095, false, {
      map, emissive: 0x4c321b, emissiveIntensity: .42,
    }),
    seat: material('ロングシート | moquette', .95, .04, false, { ...patina, bumpScale: .16 }),
    people: material('乗客 | silhouettes', .93, .01, false),
    driver: material('運転士 | uniform', .82, .035, false),
    tubes: material('室内灯 | warm opal', .43, .08, false, {
      emissive: 0xffdfa8, emissiveIntensity: 2.15,
    }),
    ends: [305, 355].map(number => ({
      head: material(`${number} 前照灯`, .15, .35, false, {
        map: reflector, emissiveMap: reflector, emissive: 0xffdfad, emissiveIntensity: 8.6,
      }),
      tail: material(`${number} 尾灯`, .22, .23, false, {
        emissive: 0xff1a07, emissiveIntensity: 4.8,
      }),
    })),
  };
}

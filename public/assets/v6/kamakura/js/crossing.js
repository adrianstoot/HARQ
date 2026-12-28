// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as THREE from './three.js';
import { RoundedBoxGeometry } from './three.js';
import { mergeGeometries } from './three.js';

const PI = Math.PI;
const SIDES = [1, -1];
const MAST_X = 3.525, MAST_Z = 2.32;
const DROP = 0.132; // eccentric socket below the output shaft
const PIVOT_X = 3.175, PIVOT_Y = 0.877 + DROP, ARM_Z = 1.765, LENGTH = 6.52;
const AMBER = 0xeaa21d, COAL = 0x242528;
const clamp = (x) => Math.min(1, Math.max(0, x));

function randomStream(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function texture(data, w, h, srgb = false) {
  const t = new THREE.DataTexture(data, w, h);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

function material(name, options) {
  return new THREE.MeshStandardMaterial({ name, vertexColors: true, ...options });
}

// A single RGB surface map carries relief, roughness and exposed metal. Rust runs
// down the surface, while scratches cut through both the paint and the highlights.
function paintShop() {
  const rand = randomStream(195303);
  const grain = Float32Array.from({ length: 65536 }, () => rand() * 2 - 1);
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    const tx = x - i, ty = y - j;
    const a = (j & 255) << 8, b = ((j + 1) & 255) << 8;
    const l = i & 255, r = (i + 1) & 255;
    return (grain[a + l] * (1 - tx) + grain[a + r] * tx) * (1 - ty)
      + (grain[b + l] * (1 - tx) + grain[b + r] * tx) * ty;
  }
  return (name, w, h, pigment, rough, metal, wear = 1, relief = 0.0011) => {
    const rgb = new Uint8ClampedArray(w * h * 4);
    const surface = new Uint8ClampedArray(rgb.length);
    const off = rand() * 255;
    for (let y = 0; y < h; y++) {
      const v = (y + 0.5) / h;
      for (let x = 0; x < w; x++) {
        const k = (y * w + x) * 4;
        const u = (x + 0.5) / w;
        const c = typeof pigment === 'number' ? pigment : pigment(u, v);
        const fleck = noise(x + off, y), cloud = noise(x / 48, y / 52 + off);
        const patch = noise(x / 5 + off, y / 6), runs = noise(x / 3, y / 43 + off);
        const edge = clamp(1 - Math.min(x, y, w - 1 - x, h - 1 - y) / 7);
        const pits = 0.49 * patch + 0.37 * fleck + 0.24 * cloud + 0.16 * runs;
        const chip = clamp((pits + edge * 0.38 - 0.69) * 7) * wear;
        const salt = clamp((cloud + patch * 0.3 + fleck * 0.42 - 0.38) * 0.12);
        const drain = clamp((runs + cloud * 0.36 + patch * 0.22 - 0.53) * 0.38);
        const value = 0.977 + fleck * 0.063 + cloud * 0.052 + patch * 0.039
          - (drain + edge * 0.075) * wear;
        const ox = clamp(0.5 + noise(x / 17 + off, y / 23) * 1.6);
        for (let j = 0; j < 3; j++) {
          const base = (c >> (16 - 8 * j)) & 255;
          const old = base * value + (224 - base) * salt + 5 * fleck;
          const bare = 161 + 31 * fleck - ox * (35 + 44 * j);
          rgb[k + j] = old + (bare - old) * chip;
        }
        surface[k] = 153 + fleck * 16 + patch * 7 - chip * 82;
        surface[k + 1] = 255 * (rough + fleck * 0.075 + cloud * 0.06 + chip * (ox - 0.25) * 0.48);
        surface[k + 2] = 255 * (metal + ((1 - ox) * 0.83 - metal) * chip);
        surface[k + 3] = rgb[k + 3] = 255;
      }
    }
    for (let i = 0; i < w * h * wear / 990; i++) {
      const x0 = rand() * w, y0 = rand() * h, streak = rand() < 0.31;
      const len = 3 + rand() ** 3 * (streak ? 53 : 19);
      const angle = streak ? -PI / 2 + rand() * 0.1 : rand() * PI;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      for (let j = 0; j < len; j++) {
        const x = Math.floor(x0 + dx * j + rand() * 0.68), y = Math.floor(y0 + dy * j);
        if (x < 0 || x >= w || y < 0 || y >= h) break;
        const k = (y * w + x) * 4, a = (1 - j / len) * (0.35 + rand() * 0.6);
        for (let q = 0; q < 3; q++) {
          rgb[k + q] += ((streak ? 112 - q * 35 : 181) - rgb[k + q]) * a;
        }
        surface[k] -= a * 52;
        surface[k + 1] += a * (streak ? 37 : -30);
        surface[k + 2] += a * (streak ? -35 : 119);
      }
    }
    const map = texture(new Uint8Array(rgb.buffer), w, h, true);
    const properties = texture(new Uint8Array(surface.buffer), w, h);
    return material(name, {
      map, bumpMap: properties, bumpScale: relief, roughnessMap: properties,
      roughness: 1, metalnessMap: properties, metalness: 1,
    });
  };
}

// The longest streaks start at hinge pins, washers and catches, not arbitrary
// points on the panel. Bake these into the enamel before its first upload.
function runoff(finish, fasteners) {
  const { data, width, height } = finish.map.image;
  const surface = finish.bumpMap.image.data;
  const rand = randomStream(width + height);
  for (const [u, v, reach] of fasteners) {
    let x0 = u * width;
    const len = Math.round(reach * height);
    for (let row = -12; row < len; row++) {
      const y = Math.round(v * height) - row;
      if (y < 0 || y >= height) continue;
      x0 += (rand() - 0.5) * 0.52;
      const fade = clamp(1 - row / len);
      for (let dx = -12; dx <= 12; dx++) {
        const x = Math.round(x0) + dx;
        if (x < 0 || x >= width) continue;
        const k = (y * width + x) * 4;
        const halo = clamp(1.7 - Math.hypot(dx, row) / 7);
        const drip = row < 0 ? 0 : fade * clamp(1 - Math.abs(dx) / (1.5 + 5 * fade));
        const a = Math.max(halo, drip * 0.83) * (0.44 + rand() * 0.49);
        data[k] += a * (125 - data[k]);
        data[k + 1] += a * (64 - data[k + 1]);
        data[k + 2] += a * (27 - data[k + 2]);
        surface[k + 1] += a * (210 - surface[k + 1]);
        surface[k + 2] *= 1 - a;
      }
    }
  }
  return finish;
}

const PLATES = {
  name: [4, 4, 1016, 168], warning: [4, 182, 506, 302],
  button: [520, 182, 500, 144], push: [520, 336, 500, 148],
  motor: [4, 494, 506, 266], relay: [520, 494, 500, 266],
  volts: [4, 770, 408, 250], notice: [422, 770, 598, 250],
};

// The lettering is printed once, not one canvas/material per sign. Geometry and
// light tests can also run without a DOM in node.
function lettering() {
  const canvas = typeof document !== 'undefined' ? document.createElement('canvas')
    : typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1024, 1024) : null;
  if (!canvas) return null;
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const ink = '#1b2828', red = '#bd3020', paper = '#efeede';
  const rect = (x, y, w, h, fill) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  };
  function line(msg, x, y, size, color, width) {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px "Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo","Noto Sans CJK JP","Shonan JP",sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(msg, x, y, width);
  }
  function plate(key, bg, trim, draw) {
    const [x, y, w, h] = PLATES[key];
    ctx.save();
    ctx.translate(x, y);
    rect(0, 0, w, h, bg);
    ctx.strokeStyle = trim;
    ctx.lineWidth = 5;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    draw(w, h);
    ctx.restore();
  }
  rect(0, 0, 1024, 1024, '#9e9e92');
  plate('name', '#eaece1', '#1f463f', () => {
    line('鎌倉高校前１号踏切', 508, 90, 103, '#142d2b', 912);
  });
  plate('warning', paper, red, () => {
    rect(9, 9, 488, 83, red);
    line('緊 急 の と き は', 253, 53, 51, paper, 454);
    line('非常ボタン', 253, 155, 87, red, 461);
    line('を押してください', 253, 249, 49, ink, 460);
  });
  plate('button', red, paper, () => line('非常ボタン', 250, 77, 87, paper, 465));
  plate('push', paper, red, () => line('強く押す', 250, 79, 98, red, 430));
  for (const key of ['motor', 'relay']) {
    plate(key, '#bfc2b6', ink, (w) => {
      const motor = key === 'motor';
      line(motor ? '踏切用電動しゃ断機' : '踏切制御器', w / 2, 56, 50, ink, w - 55);
      rect(15, 93, w - 30, 4, ink);
      line(motor ? '型式  ＥＳ－２　  ＤＣ２４Ｖ' : '回路  １Ｒ　    ＤＣ２４Ｖ', w / 2, 134, 33, ink, w - 53);
      rect(15, 168, w - 30, 3, ink);
      line('江ノ島電鉄株式会社', w / 2, 211, 38, ink, w - 42);
    });
  }
  plate('volts', '#e6c04d', ink, () => {
    ctx.beginPath();
    ctx.moveTo(35, 204); ctx.lineTo(106, 45); ctx.lineTo(177, 204);
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(120, 88); ctx.lineTo(83, 145); ctx.lineTo(105, 140);
    ctx.lineTo(95, 182); ctx.lineTo(134, 122); ctx.lineTo(107, 127);
    ctx.fill();
    line('危険', 282, 86, 78, ink, 187);
    line('感電注意', 282, 170, 45, ink, 193);
  });
  plate('notice', paper, ink, () => {
    rect(10, 10, 578, 94, '#dbad34');
    line('立 入 禁 止', 299, 59, 69, ink, 530);
    line('遮断かんが下りているときは', 299, 147, 39, ink, 546);
    line('踏切に入らないでください', 299, 204, 41, red, 543);
  });
  const rand = randomStream(4301);
  for (let i = 0; i < 9200; i++) {
    rect(rand() * 1024, rand() * 1024, 1 + rand() * 2, 1 + rand() ** 5 * 13,
      rand() > 0.4 ? 'rgba(73,46,19,.15)' : 'rgba(235,228,211,.21)');
  }
  const atlas = new THREE.CanvasTexture(canvas);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 8;
  return atlas;
}

// The glass and the light behind it are distinct. In particular, turning the
// signal off must not remove the ribbing, dim red diodes or sky reflections.
function optics(arrow) {
  const w = arrow ? 456 : 256, h = arrow ? 216 : 256;
  const glass = new Uint8Array(w * h * 4), light = new Uint8Array(glass.length);
  const surface = new Uint8Array(glass.length);
  for (let i = 0; i < w * h; i++) {
    const u = (i % w + 0.5) / w, v = (Math.floor(i / w) + 0.5) / h;
    const k = i * 4;
    let flux, glint;
    if (arrow) {
      const a = u * 19, b = v * 9, col = Math.floor(a), d = Math.abs(Math.floor(b) - 4);
      const end = 17 - Math.round(d * 1.26);
      const on = col <= end && col >= (d <= 1 ? 1 : end - 3);
      const r = Math.hypot(a % 1 - 0.5, b % 1 - 0.5);
      const diode = clamp((0.455 - r) * 17);
      glint = diode * (1 - 1.35 * r);
      flux = on ? diode * (1 - r * 0.45) : 0;
      glass[k] = 14 + 33 * glint;
      glass[k + 1] = 16 + 10 * glint;
      glass[k + 2] = 17 + 7 * glint;
    } else {
      const r = Math.hypot(u - 0.5, v - 0.5) * 2;
      const prism = Math.sin(PI * r * 35) * 0.5 + 0.5;
      const x = (u * 21 + (Math.floor(v * 24) % 2) * 0.5) % 1 - 0.5;
      const y = (v * 24) % 1 - 0.5;
      const dot = clamp(1.52 - (x * x + y * y) * 8.6);
      glint = 0.38 * prism + 0.62 * dot;
      flux = clamp((1 - r) * 10) * (0.42 + glint * 0.58) * (1 - r * r * 0.16);
      glass[k] = 35 + glint * 46;
      glass[k + 1] = 6 + prism * 5;
      glass[k + 2] = 8 + dot * 6;
    }
    light[k] = light[k + 1] = light[k + 2] = 255 * flux;
    surface[k] = 255 * glint;
    glass[k + 3] = light[k + 3] = surface[k + 3] = 255;
  }
  return material(arrow ? 'Direction · LED' : 'Upper · prismatic ruby', {
    map: texture(glass, w, h, true), roughness: arrow ? 0.28 : 0.19,
    metalness: 0.12, envMapIntensity: 0.71, bumpMap: texture(surface, w, h),
    bumpScale: arrow ? 0.00022 : 0.00048, emissive: new THREE.Color(1, 0.008, 0.002),
    emissiveMap: texture(light, w, h), emissiveIntensity: 0,
  });
}

function finishes() {
  const paint = paintShop();
  const upper = optics(false), lower = upper.clone();
  lower.name = 'Lower · prismatic ruby';
  const ribs = new Uint8Array(16 * 4);
  for (let i = 0; i < 16; i++) {
    const h = 150 + 98 * Math.cos(i * PI / 8);
    ribs.set([h, h, h, 255], i * 4);
  }
  const jacket = texture(ribs, 16, 1);
  jacket.wrapS = THREE.RepeatWrapping;
  const hazard = paint('Drive · chevrons', 288, 448,
    (u, v) => Math.floor(4.9 * v - 1.57 * u) % 2 ? AMBER : COAL, 0.55, 0.14);
  return {
    upper, lower, arrow: optics(true),
    pole: paint('Striped mast', 192, 1792, (_, v) => Math.floor(v * 17) % 2 ? AMBER : COAL, 0.54, 0.1),
    buck: paint('Crossbuck · face', 704, 88, (u) => Math.floor(u * 7) % 2 ? 0xf0ab21 : COAL, 0.47, 0.15),
    hazard: runoff(hazard, [[0.06, 0.955, 0.22], [0.94, 0.955, 0.12], [0.06, 0.045, 0.06], [0.94, 0.045, 0.06]]),
    rod: paint('Fibreglass · bands', 2048, 64, (u) => Math.floor(u * 24) % 2 ? COAL : 0xf3b32a, 0.4, 0.07, 0.44, 0.00052),
    ochre: paint('Old chrome yellow', 256, 256, AMBER, 0.48, 0.12),
    black: paint('Black enamel', 224, 224, 0x282a2b, 0.49, 0.17, 0.79),
    cream: paint('Relay · baked enamel', 256, 256, 0xc4c4b8, 0.53, 0.16),
    door: runoff(paint('Relay · door', 384, 512, 0xc4c4b8, 0.53, 0.16),
      [[0.052, 0.745, 0.19], [0.047, 0.14, 0.12], [0.863, 0.36, 0.22], [0.69, 0.753, 0.08]]),
    zinc: paint('Zinc · salt bloom', 192, 192, 0xa7a69e, 0.53, 0.62),
    steel: paint('Brushed hardware', 96, 96, 0xd6d6ce, 0.36, 0.79, 0.62, 0.00026),
    iron: paint('Oxidised casting', 192, 192, 0x66503d, 0.75, 0.36, 0.92, 0.0018),
    pad: paint('Precast footings', 256, 224, 0x98948a, 0.91, 0.01, 0.48, 0.0054),
    rubber: material('EPDM · glands and cables', { color: 0x232324, roughness: 0.77 }),
    loom: material('Wound cable jacket', {
      color: 0x343331, map: jacket, bumpMap: jacket, bumpScale: 0.0022, roughness: 0.68,
    }),
    red: material('Emergency · lacquer', { color: 0xcd2918, roughness: 0.28, metalness: 0.13 }),
    tape: material('Reflector bands', { color: 0xfff7e9, roughness: 0.31, metalness: 0.27 }),
    print: material('銘板 · 鎌倉高校前１号踏切', {
      map: lettering(), roughness: 0.48, metalness: 0.18,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    }),
  };
}

// Assembly frames are only used while building. Both roadside installations go
// into the same static batches; only the two hinges need live transforms.
class Parts {
  constructor(materials, bins = new Map(), frame = new THREE.Matrix4()) {
    this.materials = materials;
    this.bins = bins;
    this.frame = frame;
  }

  at(x, y, z, rx = 0, ry = 0, rz = 0) {
    const local = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
    local.setPosition(x, y, z);
    return new Parts(this.materials, this.bins, this.frame.clone().multiply(local));
  }

  face(side) {
    return side === 1 ? this : this.at(0, 0, 0, 0, PI);
  }

  put(key, g, x = 0, y = 0, z = 0, tint = 0xffffff) {
    g.applyMatrix4(this.frame.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)));
    const count = g.attributes.position.count;
    if (!g.index) g.setIndex(Array.from({ length: count }, (_, i) => i));
    const c = new THREE.Color(tint);
    const color = new THREE.Uint8BufferAttribute(count * 3, 3, true);
    for (let i = 0; i < count; i++) color.setXYZ(i, c.r, c.g, c.b);
    g.setAttribute('color', color);
    if (!this.bins.has(key)) this.bins.set(key, []);
    this.bins.get(key).push(g);
  }

  box(key, x, y, z, w, h, d, bevel = 0, tint) {
    const g = bevel ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new THREE.BoxGeometry(w, h, d);
    this.put(key, g, x, y, z, tint);
  }

  cylinder(key, x, y, z, radius, length, axis = 'y', sides = 16, tint) {
    const g = new THREE.CylinderGeometry(radius, radius, length, sides);
    if (axis === 'z') g.rotateX(PI / 2);
    if (axis === 'x') g.rotateZ(-PI / 2);
    this.put(key, g, x, y, z, tint);
  }

  turned(key, x, y, z, profile, sides = 24, tint) {
    this.put(key, lathe(profile, sides), x, y, z, tint);
  }

  pipe(path, r = 0.009, segments = 14, key = 'rubber') {
    const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)));
    const g = new THREE.TubeGeometry(curve, segments, r, r > 0.014 ? 8 : 6);
    if (key === 'loom') {
      const turns = curve.getLength() / 0.011, uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * turns + uv.getY(i));
    }
    this.put(key, g);
  }

  // Surface coordinates, with the exposed head of the bolt pointing towards +Z.
  bolt(x, y, z, r = 0.009, washer = true) {
    if (washer) this.cylinder('zinc', x, y, z + r * 0.13, r * 1.5, r * 0.26, 'z', 10, 0xbab5ab);
    const cap = new THREE.CylinderGeometry(r, r, r * 0.74, 6).toNonIndexed();
    cap.computeVertexNormals();
    cap.rotateX(PI / 2).rotateZ((x + y) * 13);
    this.put('steel', cap, x, y, z + r * (washer ? 0.62 : 0.37));
  }

  label(key, x, y, z, w, h) {
    const [left, top, width, height] = PLATES[key];
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (left + uv.getX(i) * width) / 1024, 1 - (top + (1 - uv.getY(i)) * height) / 1024);
    }
    this.put('print', g, x, y, z);
  }

  bake(name, deform) {
    const group = new THREE.Group();
    group.name = name;
    for (const [key, geometries] of this.bins) {
      const geometry = mergeGeometries(geometries);
      if (deform) deform(geometry);
      const mesh = new THREE.Mesh(geometry, this.materials[key]);
      mesh.name = mesh.material.name;
      mesh.castShadow = !['upper', 'lower', 'print', 'arrow', 'buck'].includes(key);
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    this.bins.clear();
    return group;
  }
}

function lathe(profile, sides) {
  return new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), sides).rotateX(PI / 2);
}

function clampBand(p, y, radius = 0.068) {
  p.cylinder('zinc', 0, y, 0, radius, 0.034, 'y', 20, 0xb4b4ae);
  p.box('iron', -radius, y, 0, 0.04, 0.036, 0.022, 0.003);
  p.bolt(-radius - 0.008, y, 0.011, 0.008);
}

function mast(p) {
  p.box('pad', 0, 0.047, 0.045, 0.418, 0.094, 0.364, 0.013);
  p.box('iron', 0, 0.099, 0.013, 0.322, 0.012, 0.31, 0.004);
  p.box('black', 0, 0.118, 0.013, 0.307, 0.027, 0.299, 0.007);
  const top = p.at(0, 0, 0, -PI / 2);
  top.turned('black', 0, 0, 0, [
    [0.134, 0.13], [0.128, 0.158], [0.104, 0.176], [0.082, 0.25],
    [0.082, 0.312], [0.089, 0.317], [0.089, 0.337], [0.064, 0.342],
  ]);
  const rib = new THREE.Shape();
  rib.moveTo(0.074, 0.133);
  rib.lineTo(0.144, 0.133); rib.lineTo(0.144, 0.161); rib.lineTo(0.074, 0.286);
  rib.closePath();
  for (let i = 0; i < 4; i++) {
    p.at(0, 0, 0, 0, PI * i / 2).put('iron',
      new THREE.ExtrudeGeometry(rib, { depth: 0.018, bevelEnabled: false }), 0, 0, -0.009);
  }
  for (const i of SIDES) for (const j of SIDES) {
    top.bolt(i * 0.116, j * 0.113 - 0.013, 0.131, 0.017);
    top.cylinder('iron', i * 0.116, j * 0.113 - 0.013, 0.155, 0.009, 0.018, 'z', 10);
  }
  const tube = new THREE.CylinderGeometry(0.054, 0.066, 3.79, 24, 1, true);
  tube.rotateY(PI);
  p.put('pole', tube, 0, 2.205, 0);
  p.cylinder('black', 0, 4.102, 0, 0.064, 0.04, 'y', 20);
  p.cylinder('zinc', 0, 4.124, 0, 0.059, 0.009, 'y', 20);
  p.cylinder('black', 0, 0.65, 0, 0.07, 0.17, 'y', 20);
  clampBand(p, 0.579, 0.074);
  clampBand(p, 0.721, 0.074);
}

function crossbuck(p) {
  const mount = p.at(0, 3.775, 0);
  clampBand(mount, 0.086, 0.062);
  clampBand(mount, -0.085, 0.062);
  mount.box('black', 0, 0, 0.067, 0.145, 0.238, 0.049, 0.011);
  // The photographed back is ochre sheet metal; only the approach side has bands.
  for (const s of SIDES) {
    const blade = mount.at(0, 0, 0.123 + s * 0.016, 0, 0, s * 0.605);
    blade.box('ochre', 0, 0, 0, 1.236, 0.159, 0.029, 0.005, 0xf6e7cf);
    blade.put('buck', new THREE.PlaneGeometry(1.232, 0.155), 0, 0, 0.0156);
    for (const d of SIDES) {
      blade.bolt(d * 0.129, 0, 0.0158, 0.009);
      blade.bolt(d * 0.578, 0, 0.0158, 0.005, false);
      const rear = blade.face(-1);
      rear.box('ochre', d * 0.362, 0.063, 0.016, 0.492, 0.009, 0.006, 0, 0xdfcfaf);
      rear.bolt(d * 0.129, 0, 0.0146, 0.009);
    }
  }
  mount.bolt(0, 0, 0.155, 0.015);
}

function speaker(p) {
  const hanger = p.at(0, 4.061, 0);
  for (const s of SIDES) {
    hanger.box('zinc', 0.052 * s, 0.005, -0.075, 0.009, 0.082, 0.144, 0.004);
    hanger.at(0.057 * s, 0.01, -0.126, 0, s * PI / 2).bolt(0, 0, 0, 0.011);
  }
  const horn = hanger.at(0, 0.026, -0.06, 0.465, PI - 0.2);
  horn.turned('black', 0, 0, 0, [
    [0, 0], [0.052, 0.005], [0.059, 0.024], [0.059, 0.091],
    [0.053, 0.1], [0.032, 0.108], [0.032, 0.137], [0.048, 0.185],
    [0.075, 0.231], [0.103, 0.267], [0.104, 0.278], [0.095, 0.278],
  ]);
  horn.turned('black', 0, 0, 0, [
    [0.095, 0.278], [0.063, 0.233], [0.041, 0.188], [0.024, 0.14],
    [0.022, 0.11], [0, 0.109],
  ], 24, 0x777471);
  horn.turned('zinc', 0, 0, 0, [[0.104, 0.266], [0.106, 0.279], [0.099, 0.281]], 24, 0x8b8884);
  horn.turned('black', 0, 0, 0, [[0.016, 0.11], [0.022, 0.212], [0.018, 0.226], [0, 0.23]], 16);
  hanger.pipe([[-0.03, -0.021, -0.105], [-0.091, -0.06, -0.107],
    [-0.084, -0.147, -0.05], [-0.048, -0.17, -0.016]], 0.007, 9);
}

// Folded sheet, including the underside and the return along its tapered rim.
function visor() {
  const positions = [], uv = [], index = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const angle = (i / n - 0.5) * (PI + 0.52);
    const reach = 0.387 + 0.107 * Math.cos(angle);
    const section = [[0.16, 0.32], [0.164, 0.334], [0.164, reach - 0.005],
      [0.162, reach], [0.157, reach], [0.158, 0.332], [0.16, 0.32]];
    for (let j = 0; j < section.length; j++) {
      const [r, z] = section[j], k = positions.length / 3;
      positions.push(Math.sin(angle) * r, Math.cos(angle) * r, z);
      uv.push(i / n, j / (section.length - 1));
      if (i && j) {
        const a = k - section.length;
        index.push(a - 1, a, k - 1, a, k, k - 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function lantern(p, level, key) {
  const stand = p.at(0, level, 0);
  clampBand(stand, 0.229, 0.067);
  stand.cylinder('black', 0, 0.229, 0, 0.018, 0.538, 'z');
  for (const side of SIDES) {
    const head = stand.face(side);
    head.cylinder('zinc', 0, 0.229, 0.09, 0.026, 0.058, 'z', 12, 0x8f8e87);
    head.cylinder('black', 0, 0.229, 0.237, 0.029, 0.057, 'z', 12);
    head.cylinder('zinc', 0, 0.191, 0.239, 0.015, 0.105, 'y', 12);
    head.cylinder('black', 0, 0.158, 0.239, 0.034, 0.032, 'y', 12);
    head.bolt(0, 0.229, 0.269, 0.011);
    head.pipe([[-0.026, 0.217, 0.051], [-0.036, 0.163, 0.099],
      [-0.043, 0.057, 0.09], [-0.032, 0.022, 0.15]], 0.007, 10);
    head.turned('black', 0, 0, 0, [
      [0, 0.132], [0.061, 0.132], [0.102, 0.149], [0.137, 0.188],
      [0.149, 0.222], [0.15, 0.3], [0.155, 0.31], [0.156, 0.319],
    ]);
    head.cylinder('rubber', 0, 0, 0.321, 0.157, 0.008, 'z', 28);
    head.turned('black', 0, 0, 0, [
      [0.156, 0.323], [0.159, 0.326], [0.158, 0.34], [0.152, 0.346],
      [0.13, 0.346], [0.121, 0.342], [0.118, 0.337],
    ], 28);
    head.turned('zinc', 0, 0, 0, [[0.123, 0.337], [0.121, 0.344], [0.115, 0.344]], 28, 0x908880);
    head.turned('rubber', 0, 0, 0, [[0.117, 0.337], [0.115, 0.345], [0.109, 0.344]], 28);
    const lens = lathe([[0.112, 0.34], [0.109, 0.346], [0.091, 0.353],
      [0.058, 0.36], [0.031, 0.363], [0, 0.364]], 32);
    const { position, uv } = lens.attributes;
    for (let i = 0; i < position.count; i++) {
      uv.setXY(i, 0.5 + position.getX(i) / 0.224, 0.5 + position.getY(i) / 0.224);
    }
    head.put(key, lens);
    head.put('black', visor());
    for (let i = 0; i < 6; i++) {
      head.bolt(Math.sin(i * PI / 3) * 0.141, Math.cos(i * PI / 3) * 0.141, 0.346, 0.0055, false);
    }
    for (const s of SIDES) {
      head.box('black', s * 0.153, -0.035, 0.288, 0.015, 0.055, 0.073, 0.004);
    }
  }
}

function directionBox(p, side) {
  const mount = p.at(0, 1.442, 0);
  clampBand(mount, 0.076, 0.072);
  clampBand(mount, -0.078, 0.072);
  for (const f of SIDES) {
    const box = mount.face(f);
    box.box('zinc', 0, 0, 0.097, 0.084, 0.191, 0.09, 0.007);
    box.box('black', 0, 0, 0.193, 0.51, 0.26, 0.137, 0.017);
    box.box('rubber', 0, 0, 0.265, 0.489, 0.232, 0.013, 0.005);
    box.box('black', 0, 0, 0.273, 0.502, 0.247, 0.013, 0.005);
    box.box('black', 0, 0.134, 0.241, 0.535, 0.014, 0.221, 0.005);
    box.box('black', 0, 0.124, 0.348, 0.535, 0.015, 0.008);
    const screen = new THREE.PlaneGeometry(0.424, 0.194);
    // Keep U parallel to world +X even on the obverse of the other mast.
    if (side * f < 0) {
      const uv = screen.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    }
    box.put('arrow', screen, 0, 0, 0.282);
    for (const d of SIDES) {
      box.box('black', d * 0.218, 0, 0.285, 0.011, 0.202, 0.021, 0.003);
      for (const h of SIDES) box.bolt(0.237 * d, h * 0.1, 0.28, 0.005, false);
      box.box('zinc', d * 0.142, -0.151, 0.203, 0.021, 0.081, 0.016);
    }
    box.box('zinc', 0, -0.181, 0.216, 0.413, 0.073, 0.013, 0.003);
    box.label('name', 0, -0.181, 0.223, 0.407, 0.068);
    for (const d of SIDES) box.bolt(d * 0.193, -0.181, 0.224, 0.004, false);
    box.pipe([[0, -0.074, 0.166], [-0.032, -0.161, 0.135],
      [-0.04, -0.237, 0.113], [-0.018, -0.248, 0.047]], 0.008, 10);
  }
}

function emergencyButton(cab) {
  const p = cab.at(0.044, 1.363, 0.029);
  p.cylinder('zinc', 0, 0.025, 0, 0.028, 0.738);
  p.cylinder('iron', 0, -0.311, 0, 0.069, 0.02);
  p.cylinder('zinc', 0, -0.284, 0, 0.043, 0.049);
  p.box('zinc', 0, 0, 0.029, 0.106, 0.282, 0.053, 0.008);
  p.box('ochre', 0, 0, 0.111, 0.246, 0.347, 0.148, 0.018, 0xffd3a8);
  p.box('rubber', 0, 0, 0.187, 0.222, 0.326, 0.012, 0.005);
  p.box('cream', 0, 0, 0.197, 0.218, 0.321, 0.016, 0.006);
  p.box('ochre', 0, 0.178, 0.134, 0.269, 0.014, 0.241, 0.005, 0xffd3a8);
  p.label('button', 0, 0.116, 0.206, 0.174, 0.05);
  p.label('push', 0, -0.124, 0.206, 0.131, 0.039);
  for (const s of SIDES) for (const h of SIDES) p.bolt(s * 0.094, h * 0.143, 0.206, 0.005, false);
  p.turned('black', 0, -0.008, 0.205, [
    [0.078, 0], [0.079, 0.015], [0.071, 0.034], [0.065, 0.034],
    [0.06, 0.014], [0.049, 0.01], [0.045, 0.01],
  ]);
  p.turned('steel', 0, -0.008, 0.205, [[0.078, 0.023], [0.072, 0.036], [0.065, 0.035]]);
  p.turned('red', 0, -0.008, 0.211, [
    [0.047, 0], [0.051, 0.019], [0.05, 0.03], [0.043, 0.037], [0.027, 0.04], [0, 0.041],
  ], 28);
  p.box('zinc', 0, 0.311, 0.037, 0.322, 0.199, 0.014, 0.005);
  p.label('warning', 0, 0.311, 0.045, 0.316, 0.19);
  for (const h of SIDES) {
    p.box('iron', 0, 0.311 + h * 0.049, -0.017, 0.088, 0.018, 0.036, 0.004);
    for (const s of SIDES) p.bolt(s * 0.146, 0.311 + h * 0.083, 0.046, 0.0045, false);
  }
  p.pipe([[-0.073, -0.167, 0.084], [-0.075, -0.246, 0.069],
    [-0.121, -0.261, -0.006], [-0.122, -0.342, -0.02]], 0.012, 12);
  p.cylinder('black', -0.122, -0.318, -0.02, 0.021, 0.035, 'y', 10);
}

function cabinet(mount) {
  const p = mount.at(-0.64, 0, -0.146);
  p.box('pad', 0, 0.059, 0, 0.653, 0.118, 0.537, 0.014, 0xeae3d8);
  const ground = p.at(0, 0, 0, -PI / 2);
  for (const s of SIDES) {
    p.box('iron', 0.183 * s, 0.13, 0, 0.122, 0.024, 0.425, 0.005);
    p.box('zinc', 0.183 * s, 0.177, 0, 0.069, 0.083, 0.296, 0.007);
    for (const h of SIDES) ground.bolt(s * 0.183, h * 0.18, 0.142, 0.013);
  }
  p.box('zinc', 0, 0.222, 0, 0.535, 0.048, 0.426, 0.009, 0x999789);
  p.box('cream', 0, 0.614, 0, 0.523, 0.764, 0.41, 0.011, 0xe8eae7);
  p.box('rubber', 0, 0.611, 0.207, 0.505, 0.737, 0.01, 0.004);
  p.box('door', 0, 0.612, 0.223, 0.5, 0.729, 0.028, 0.007);
  p.box('zinc', 0, 0.988, 0.007, 0.545, 0.014, 0.438);
  p.box('cream', 0, 1.01, 0.013, 0.574, 0.033, 0.468, 0.006);
  p.box('cream', 0, 0.992, 0.244, 0.574, 0.032, 0.01, 0.003);
  for (const s of SIDES) {
    const wall = p.at(0.262 * s, 0.831, 0, 0, PI / 2 * s);
    for (let j = 0; j < 5; j++) {
      wall.box('black', 0, -0.031 * j, 0, 0.234, 0.016, 0.004);
      wall.at(0, -0.031 * j + 0.006, 0.007, -0.55)
        .box('cream', 0, 0, 0, 0.249, 0.022, 0.007);
    }
    const y = 0.606 + s * 0.221;
    p.box('zinc', -0.239, y, 0.232, 0.057, 0.093, 0.019, 0.005);
    p.cylinder('steel', -0.26, y, 0.239, 0.011, 0.099, 'y', 10);
    p.bolt(-0.226, y, 0.242, 0.006, false);
    p.bolt(0.095 * s, 0.852, 0.241, 0.004, false);
  }
  p.box('steel', 0, 0.852, 0.238, 0.222, 0.113, 0.005);
  p.label('relay', 0, 0.852, 0.241, 0.214, 0.11);
  p.label('volts', -0.105, 0.413, 0.238, 0.135, 0.082);
  p.box('zinc', 0.183, 0.609, 0.244, 0.053, 0.208, 0.016, 0.006, 0xa4a397);
  p.cylinder('steel', 0.183, 0.657, 0.261, 0.021, 0.026, 'z');
  p.box('rubber', 0.183, 0.657, 0.275, 0.004, 0.017, 0.002);
  p.pipe([[0.183, 0.611, 0.248], [0.183, 0.608, 0.283],
    [0.183, 0.548, 0.283], [0.183, 0.548, 0.249]], 0.009, 12, 'steel');
  const rear = p.face(-1);
  rear.box('zinc', 0, 0.723, 0.207, 0.362, 0.152, 0.007, 0.003);
  rear.label('notice', 0, 0.723, 0.211, 0.355, 0.148);
  rear.box('cream', 0, 0.414, 0.213, 0.296, 0.175, 0.021, 0.007, 0xeae9e2);
  for (const s of SIDES) for (const h of SIDES) rear.bolt(s * 0.127, 0.414 + h * 0.066, 0.224, 0.006);
  emergencyButton(p);
}

function drive(mount) {
  const p = mount.at(0.183, 0, -0.314);
  const shaftX = MAST_X - PIVOT_X - 0.183;
  p.box('pad', 0, 0.041, 0, 0.545, 0.082, 0.327, 0.012);
  p.box('iron', 0, 0.099, 0, 0.505, 0.033, 0.314, 0.007);
  p.box('black', 0, 0.144, 0, 0.425, 0.064, 0.269, 0.008);
  const top = p.at(0, 0, 0, -PI / 2);
  for (const i of SIDES) for (const j of SIDES) top.bolt(i * 0.231, j * 0.117, 0.116, 0.013);
  const center = 0.466 + DROP / 2;
  p.box('ochre', 0, center, 0, 0.442, 0.589 + DROP, 0.276, 0.021, 0xe4d6b5);
  p.box('black', 0, PIVOT_Y - 0.117, 0, 0.453, 0.036, 0.294, 0.008);
  p.box('ochre', 0.011, PIVOT_Y - 0.015, 0, 0.461, 0.194, 0.296, 0.026);
  p.box('ochre', 0, PIVOT_Y + 0.086, 0, 0.455, 0.024, 0.306, 0.01, 0xffedce);
  p.cylinder('iron', shaftX, PIVOT_Y, 0, 0.098, 0.327, 'z', 24);
  p.cylinder('steel', shaftX, PIVOT_Y, 0, 0.047, 0.438, 'z', 20, 0xaaa69e);
  for (const s of SIDES) {
    const face = p.face(s);
    face.box('rubber', 0, center, 0.14, 0.416, 0.553 + DROP, 0.012, 0.005);
    face.box('hazard', 0, center, 0.15, 0.403, 0.54 + DROP, 0.017, 0.005);
    for (const h of SIDES) {
      for (const d of SIDES) face.bolt(d * 0.178, center + h * (0.24 + DROP / 2), 0.159, 0.007);
      face.box('black', -0.202, center + h * 0.2, 0.147, 0.044, 0.072, 0.022, 0.005);
      face.cylinder('iron', -0.215, center + h * 0.2, 0.155, 0.011, 0.076, 'y', 10);
    }
    face.turned('black', s * shaftX, PIVOT_Y, 0, [
      [0.093, 0.158], [0.093, 0.172], [0.076, 0.18], [0.046, 0.18],
    ], 20);
    for (let j = 0; j < 6; j++) {
      const a = j * PI / 3;
      face.bolt(s * shaftX + Math.sin(a) * 0.077, PIVOT_Y + Math.cos(a) * 0.077, 0.177, 0.007, false);
    }
    face.label('motor', -s * 0.07, PIVOT_Y - 0.02, 0.149, 0.176, 0.09);
    face.box('iron', s * 0.167, center, 0.166, 0.03, 0.078, 0.018, 0.004);
    face.bolt(s * 0.167, center, 0.175, 0.009);
    const flank = p.at(0.221 * s, center + 0.154, 0, 0, PI / 2 * s);
    for (let j = 0; j < 4; j++) {
      flank.box('black', 0, -0.026 * j, 0, 0.135, 0.011, 0.003);
      flank.box('ochre', 0, 0.007 - 0.026 * j, 0.006, 0.143, 0.009, 0.012);
    }
  }
  p.turned('ochre', shaftX, PIVOT_Y, 0, [
    [0.06, 0.181], [0.059, 0.209], [0.052, 0.222], [0, 0.223],
  ], 18);
  p.bolt(shaftX, PIVOT_Y, 0.223, 0.014);
  p.cylinder('zinc', -0.109, PIVOT_Y + 0.11, 0.012, 0.031, 0.023, 'y', 6);
  p.box('black', -0.109, PIVOT_Y + 0.125, 0.012, 0.042, 0.01, 0.014, 0.003);
}

function conduits(p) {
  // The cable loops stop short of the sweep of the counterweight on the track side.
  p.pipe([[-0.385, 0.41, -0.08], [-0.298, 0.39, -0.083], [-0.236, 0.158, -0.061],
    [-0.199, 0.119, 0.026], [-0.136, 0.162, 0.067], [-0.103, 0.338, 0.039],
    [-0.05, 0.415, 0]], 0.019, 25, 'loom');
  p.pipe([[-0.387, 0.345, -0.22], [-0.256, 0.283, -0.237], [-0.229, 0.068, -0.286],
    [-0.154, 0.058, -0.342], [-0.092, 0.245, -0.353], [-0.032, 0.276, -0.357]], 0.022, 24, 'loom');
  p.pipe([[-0.038, 0.591, -0.337], [-0.126, 0.57, -0.332],
    [-0.156, 0.349, -0.232], [-0.103, 0.391, -0.102], [-0.055, 0.647, -0.034]], 0.013, 20);
  for (const [x, y, z] of [[-0.365, 0.41, -0.08], [-0.367, 0.345, -0.22],
    [-0.045, 0.276, -0.357], [-0.044, 0.591, -0.337]]) {
    p.cylinder('zinc', x, y, z, 0.031, 0.036, 'x', 6);
    p.cylinder('rubber', x, y, z, 0.025, 0.058, 'x', 12);
  }
}

function crank(p) {
  p.box('black', -0.227, 0, 0, 0.556, 0.092, 0.077, 0.01);
  const fork = p.at(0.121, -DROP / 2, 0, 0, 0, -Math.atan2(DROP, 0.242));
  fork.box('black', 0, 0, 0, 0.308, 0.096, 0.084, 0.01);
  // A stack of removable iron counterweights and their two through bolts.
  for (let k = -1; k <= 1; k++) {
    p.box('iron', -0.422, 0, k * 0.042, 0.292, 0.196, 0.04, 0.011, k ? 0xd1d2d2 : 0x838489);
  }
  for (const s of SIDES) {
    const cheek = p.face(s);
    cheek.box('black', -s * 0.422, 0, 0.063, 0.263, 0.136, 0.009, 0.004);
    cheek.box('ochre', -s * 0.104, 0, 0.042, 0.264, 0.101, 0.013, 0.005);
    cheek.bolt(-s * 0.165, 0, 0.049, 0.012);
    fork.box('ochre', 0, 0, 0.047 * s, 0.291, 0.091, 0.011, 0.005);
    fork.face(s).bolt(s * 0.054, 0, 0.053, 0.012);
    for (const d of SIDES) {
      cheek.bolt(-s * 0.422 + d * 0.091, 0, 0.068, 0.014);
    }
    cheek.cylinder('black', 0, 0, 0.05, 0.082, 0.027, 'z', 20);
    cheek.cylinder('zinc', 0, 0, 0.067, 0.054, 0.014, 'z', 20, 0xc7c2ab);
    cheek.cylinder('iron', 0, 0, 0.082, 0.037, 0.018, 'z', 12);
    cheek.bolt(0, 0, 0.09, 0.017, false);
  }
  const socket = p.at(0, -DROP, 0);
  socket.cylinder('ochre', 0.38, 0, 0, 0.049, 0.362, 'x');
  socket.cylinder('rubber', 0.559, 0, 0, 0.045, 0.042, 'x');
  for (const x of [0.292, 0.498]) {
    socket.cylinder('zinc', x, 0, 0, 0.055, 0.038, 'x');
    socket.box('steel', x, -0.053, 0, 0.037, 0.047, 0.024, 0.005, 0xa39d94);
    socket.bolt(x, -0.064, 0.012, 0.009);
  }
}

function boom(materials) {
  const hinge = new Parts(materials);
  crank(hinge);
  const p = hinge.at(0, -DROP, 0);
  // UVs follow the entire boom, so the stripe pitch survives changes in diameter.
  for (const [start, end, base, tip] of [
    [0.562, 2.42, 0.034, 0.0305], [2.42, 4.61, 0.029, 0.025],
    [4.61, LENGTH, 0.023, 0.018],
  ]) {
    const g = new THREE.CylinderGeometry(tip, base, end - start, 14, 10, true);
    g.rotateZ(-PI / 2).rotateX(4 * PI / 7); // seam on the underside
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (start + uv.getY(i) * (end - start)) / LENGTH, uv.getX(i));
    }
    p.put('rod', g, (start + end) / 2);
    const reflector = end - 0.32;
    const r = tip + (base - tip) * 0.41 / (end - start) + 0.0011;
    for (const d of SIDES) p.cylinder('tape', reflector + d * 0.065, 0, 0, r, 0.04, 'x', 14);
    p.cylinder('tape', reflector, 0, 0, r, 0.09, 'x', 14, 0xe43621);
    if (end !== LENGTH) {
      p.cylinder('black', end, 0, 0, tip + 0.004, 0.137, 'x', 14);
      for (const s of SIDES) p.cylinder('steel', end + s * 0.041, 0, 0, tip + 0.006, 0.016, 'x', 14);
    }
  }
  p.cylinder('rubber', LENGTH - 0.024, 0, 0, 0.021, 0.052, 'x', 14);
  return hinge.bake('遮断かん', (g) => {
    // Deflection of a cantilever under a distributed load. Morphing the collars
    // with the tube keeps them seated; the pivot and counterweight stay rigid.
    const pos = g.attributes.position;
    g.computeBoundingBox();
    if (g.boundingBox.max.x <= 0.58) return;
    const delta = new THREE.Float32BufferAttribute(pos.count * 3, 3);
    for (let i = 0; i < pos.count; i++) {
      const u = clamp((pos.getX(i) - 0.58) / (LENGTH - 0.58));
      delta.setY(i, -0.087 * u * u * (6 - 4 * u + u * u) / 3);
    }
    g.morphTargetsRelative = true;
    g.morphAttributes.position = [delta];
    g.computeBoundingBox();
  });
}

/** Local units: metres. +Z is the uphill approach, the track runs along X. */
export function createCrossing({ spill = true } = {}) {
  const materials = finishes();
  const fixed = new Parts(materials);
  for (const side of SIDES) {
    const p = fixed.face(side).at(-MAST_X, 0, MAST_Z);
    mast(p);
    crossbuck(p);
    speaker(p);
    lantern(p, 2.949, 'upper');
    lantern(p, 2.439, 'lower');
    directionBox(p, side);
    cabinet(p);
    drive(p);
    conduits(p);
  }
  const root = new THREE.Group();
  root.name = '鎌倉高校前１号踏切';
  root.add(fixed.bake('踏切警報機・制御器・遮断機'));
  // The lenses facing the track paint a short, moving red reflection on
  // the passing windows. Keep the light count constant between flashes.
  const reflections = spill ? SIDES.map(side => {
    const light = new THREE.PointLight(0xff2612, 0, 2.48);
    light.position.set(-side * MAST_X, 0, side * (MAST_Z - .463));
    root.add(light);
    return light;
  }) : [];
  const near = boom(materials);
  const arms = [near, near.clone()];
  for (const [i, arm] of arms.entries()) {
    const s = SIDES[i];
    arm.position.set(-s * PIVOT_X, PIVOT_Y, s * ARM_Z);
    arm.rotation.set(0, s > 0 ? 0 : PI, 0, 'YXZ');
    arm.name = s > 0 ? '山側・遮断かん' : '海側・遮断かん';
    root.add(arm);
  }

  function update(timeSeconds = 0, closure = 0, warning = false, direction = 1) {
    const open = 1 - clamp(closure);
    for (let i = 0; i < arms.length; i++) {
      const arm = arms[i];
      // Slightly different stops clear both crossbucks as seen from the hill.
      arm.rotation.z = open * (i ? 83.5 : 87.9) * PI / 180;
      const load = Math.cos(arm.rotation.z);
      for (const mesh of arm.children) {
        if (mesh.morphTargetInfluences) mesh.morphTargetInfluences[0] = load;
      }
    }
    const upperOn = Math.floor(timeSeconds * 2) % 2 === 0;
    for (const light of reflections) {
      light.position.y = upperOn ? 2.949 : 2.439;
      light.intensity = warning ? .48 : 0;
    }
    materials.upper.emissiveIntensity = warning && upperOn ? 11.2 : 0;
    materials.lower.emissiveIntensity = warning && !upperOn ? 11.2 : 0;
    materials.arrow.emissiveIntensity = warning ? 11.6 : 0;
    const led = materials.arrow.emissiveMap;
    const sign = direction < 0 ? -1 : 1;
    if (led.repeat.x !== sign) {
      led.repeat.x = sign;
      led.offset.x = sign < 0 ? 1 : 0;
      led.updateMatrix();
    }
  }
  update();
  return { root, update };
}

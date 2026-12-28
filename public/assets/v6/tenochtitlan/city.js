import * as T from "../three/three.module.js";
const url = (name) => "./env/" + name + ".webp";
function random(seed) {
  return () => {
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
    return seed / 4294967296;
  };
}
function createCity(scene, addSolid) {
  const rand = random(1519), range = (a, b) => a + (b - a) * rand(), pick = (a) => a[Math.floor(rand() * a.length)];
  const houses = [], gardens = [], walks = [], canals = [], markets = [], trees = [], smoke = [], bridges = [], islands = [], towers = [];
  const loader = new T.TextureLoader();
  const materials = {}, batches = {}, small = [], base = 1.6;
  function material(id, name, size, gain) {
    const load = (key) => {
      const tex = loader.load(url(key));
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      tex.anisotropy = 2;
      return tex;
    };
    const map = name && load(name);
    if (map) map.colorSpace = T.SRGBColorSpace;
    const physical = name && id !== "field";
    const arm = physical ? load(name + "_arm") : null;
    const strength = { lime: 0.82, reed: 1.12, stone: 0.92, wood: 0.82, earth: 0.73, floor: 0.7 }[id] || 1;
    const mat = new T.MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 1,
      normalMap: physical ? load(name + "_nor_gl") : null,
      normalScale: new T.Vector2(strength, strength),
      roughnessMap: arm,
      aoMap: arm,
      aoMapIntensity: 0.86
    });
    mat.onBeforeCompile = (s) => {
      s.vertexShader = "varying vec3 site;\n" + s.vertexShader.replace("#include <begin_vertex>", `
        #include <begin_vertex>
        vec4 loc=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          loc=instanceMatrix*loc;
        #endif
        site=(modelMatrix*loc).xyz;`);
      s.fragmentShader = "varying vec3 site;\n" + s.fragmentShader.replace("#include <color_fragment>", `
        #include <color_fragment>
        float grain=0.;
        #ifdef USE_MAP
          vec2 pos=vec2(dot(site,vec3(.089,.023,-.074)),dot(site,vec3(.024,.15,.043)));
          grain=texture2D(map,pos).r-texture2D(map,site.xz*.021+site.y*.043).r;
          diffuseColor.rgb*=1.+clamp(grain*1.9,-.39,.22);
        #endif
        float water=1.-smoothstep(.14,.66,site.y+grain*.38);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.23,.31,.20),water);
        float patina=1.-smoothstep(1.69,2.81,site.y+grain*.83);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.61,.55,.46),patina*(1.-abs(dot(normalize(vNormal),viewMatrix[1].xyz))*.54));
      `).replace("#include <roughnessmap_fragment>", `
        #include <roughnessmap_fragment>
        roughnessFactor=mix(max(.55,roughnessFactor),.25,water);
      `);
    };
    materials[id] = { mat, size, gain };
  }
  material("earth", "dirt_floor", 8, 1.34);
  material("stone", "old_stone_wall_02", 4, 1.07);
  material("floor", "cobblestone_floor_05", 7, 2.53);
  material("lime", "white_plaster_02", 5, 2.2);
  material("reed", "thatch_roof_angled", 3.8, 2.9);
  material("field", "leafy_grass", 3.4, 0.9);
  material("wood", "rough_wood", 2.7, 1.72);
  material("art", null, 1, 1);
  let region = "0", detail = false;
  const c = new T.Color(), u = new T.Vector3(), v = new T.Vector3();
  function face(id, color, a, b, d, e, ao = 1) {
    const { size, gain } = materials[id];
    const batchkey = region + id + (detail ? "_" : "");
    const buf = batches[batchkey] ??= { id, p: [], n: [], i: [], uv: [], c: [], detail };
    const start = buf.p.length / 3;
    u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    v.set(e[0] - a[0], e[1] - a[1], e[2] - a[2]);
    const w = u.length() / size, h = v.length() / size;
    u.cross(v).normalize();
    c.set(color).multiplyScalar(gain);
    buf.p.push(...a, ...b, ...d, ...e);
    for (let i = 0; i < 4; i++) {
      const f = i < 2 ? ao : 1;
      buf.n.push(u.x, u.y, u.z);
      buf.c.push(c.r * f, c.g * f, c.b * f);
    }
    const j = rand(), k = rand();
    buf.uv.push(j, k, j + w, k, j + w, k + h, j, k + h);
    buf.i.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  function slab(id, col, x, y, z, w, l) {
    const x1 = x - w / 2, x2 = x + w / 2, z1 = z - l / 2, z2 = z + l / 2;
    face(id, col, [x1, y, z2], [x2, y, z2], [x2, y, z1], [x1, y, z1]);
  }
  function box(id, col, x, y, z, w, h, l, ao = 0.72, top = id, topCol = col, over = 0, bottom = false) {
    let a = x - w / 2, b = x + w / 2, d = z - l / 2, e = z + l / 2, p = y + h;
    face(id, col, [a, y, e], [b, y, e], [b - over, p, e - over], [a + over, p, e - over], ao);
    face(id, col, [b, y, d], [a, y, d], [a + over, p, d + over], [b - over, p, d + over], ao);
    face(id, col, [b, y, e], [b, y, d], [b - over, p, d + over], [b - over, p, e - over], ao);
    face(id, col, [a, y, d], [a, y, e], [a + over, p, e - over], [a + over, p, d + over], ao);
    if (top) slab(top, topCol, x, p, z, w - 2 * over, l - 2 * over);
    if (bottom) face(id, col, [a, y, d], [b, y, d], [b, y, e], [a, y, e]);
  }
  const wallColors = [14864830, 15055772, 16774876, 16775918, 16380379, 15981742, 15256993, 14530710, 16645111, 16776430, 15122582];
  const accent = [10367523, 13131056, 11285790, 10037785, 13927459, 2782069, 3168348, 11748648];
  function house(x, z, w, l, rich, high = 0) {
    const h = high || range(3, 5.25) + (rich ? range(0.6, 2.4) : 0);
    const col = pick(wallColors), trim = pick(accent);
    const thatch = !rich && rand() < 0.43;
    const wall = thatch ? pick([15387029, 13672564, 14993562]) : col;
    let terrace = false;
    const y = base + h;
    const cap = thatch ? Math.min(w, l) * 0.32 : 0.34;
    box("stone", 15128254, x, base, z, w + 0.42, 0.66, l + 0.42, 0.36);
    box("lime", wall, x, base + 0.55, z, w, h - 0.55, l, 0.51, null);
    if (thatch) {
      box("reed", pick([16765322, 16177817, 14269305, 16768668]), x, y - 0.06, z, w + 0.97, cap, l + 0.97, 0.48, "reed", 16373407, Math.min(w, l) * 0.36, true);
    } else {
      box("lime", pick(wallColors), x, y - 0.15, z, w + 0.38, 0.45, l + 0.38, 0.84, "lime", pick(wallColors), 0, true);
      if (rand() < 0.55) {
        for (let s of [-1, 1]) {
          box("lime", wall, x + s * (w / 2 - 0.1), y + 0.28, z, 0.23, 0.34, l);
          box("lime", wall, x, y + 0.28, z + s * (l / 2 - 0.1), w, 0.34, 0.22);
        }
      }
      if (rand() < 0.25) {
        terrace = true;
        const px = x + w * 0.18, pz = z - l * 0.15;
        box("lime", col, px, y + 0.26, pz, w * 0.46, 1.75, l * 0.47, 0.5);
        box("lime", wall, px, y + 1.95, pz, w * 0.46 + 0.2, 0.22, l * 0.47 + 0.22);
        addSolid(px - w * 0.23, pz - l * 0.235, px + w * 0.23, pz + l * 0.235, y + 2.17);
      }
    }
    addSolid(x - w / 2 - 0.15, z - l / 2 - 0.15, x + w / 2 + 0.15, z + l / 2 + 0.15, y + cap);
    const fronts = [];
    houses.push({ x, z, w, l, y, rich, thatch, trim, terrace, fronts });
    if (rand() < 0.26) smoke.push([x, y + cap, z]);
    detail = true;
    const painted = rand() < 0.64 || rich;
    if (painted) {
      box("art", trim, x, base + 0.63, z, w + 0.045, 0.44, l + 0.045, 0.98, null);
      box("art", trim, x, y - 0.61, z, w + 0.06, 0.36, l + 0.06, 0.92, null);
      if (rich) box("art", 16244653, x, y - 0.53, z, w + 0.072, 0.07, l + 0.072, 1, null);
    }
    for (let axis of [1, 0]) {
      const s = rand() < 0.5 ? -1 : 1, len = axis ? l : w;
      fronts.push(s);
      const orient = (id, c2, offset, depth, yy, width, height, thick) => {
        const ox = axis ? s * (w / 2 + depth) : offset, oz = axis ? offset : s * (l / 2 + depth);
        box(id, c2, x + ox, yy, z + oz, axis ? thick : width, height, axis ? width : thick, 0.76, id, c2, 0, true);
      };
      orient("art", 3745307, 0, 0.14, base + 0.12, 1.54, 2.36, 0.23);
      orient("wood", 13805436, 0, 0.19, base + 2.41, 2.1, 0.23, 0.34);
      orient("stone", 16774621, 0, 0.52, base, 2.1, 0.24, 0.91);
      for (let off of [-len * 0.31, len * 0.31]) {
        orient("art", 3351325, off, 0.05, base + 1.91, 1, 0.81, 0.08);
        orient("wood", 16108185, off, 0.1, base + 1.88, 1.15, 0.12, 0.24);
        if (rich) orient("art", trim, off, 0.08, base + 2.7, 1.2, 0.16, 0.2);
      }
      if (rand() < 0.27) {
        const aw = range(3.1, 5.1);
        orient("art", pick([...accent, 15124369, 16049335]), 0, 1.12, base + 2.68, aw, 0.1, 2.25);
        for (let s2 of [-1, 1]) orient("wood", 14399892, s2 * (aw / 2 - 0.18), 2.08, base, 0.12, 2.69, 0.12);
      }
    }
    detail = false;
  }
  function tower(x, z, h) {
    const width = 24, color = pick(accent);
    for (let q = 0; q < 4; q++) {
      const w = width - q * 3.5, y = base + q * h / 4;
      box("lime", 15589579, x, y, z, w, h / 4, w, 0.57, "lime", 16772561, 1.45);
      box("art", q % 2 === 0 ? color : 15848866, x, y + h / 4 - 0.49, z, w - 2.44, 0.44, w - 2.44);
      addSolid(x - w / 2, z - w / 2, x + w / 2, z + w / 2, y + h / 4);
    }
    for (let i = 0; i < 32; i++) {
      const atZ = z + 15.48 - i * 0.301, y = base + h * (i + 1) / 32;
      box("stone", 16774623, x, base, atZ - 2.02, 5.2, y - base + 0.05, 4.38, 0.65, "lime", 16311229);
      addSolid(x - 2.7, atZ - 4.22, x + 2.7, atZ + 0.2, y + 0.05);
    }
    box("lime", 16179135, x, base + h - 0.24, z, 9.97, 0.25, 10.38);
    box("lime", color, x, base + h, z, 8.1, 5.95, 6.2, 0.7);
    box("lime", 15721682, x, base + h + 5.6, z, 9.25, 0.83, 7.45);
    box("art", 2562839, x, base + h, z + 3.13, 3.31, 4.21, 0.16);
    for (let i = -3; i <= 3; i++) box("art", color, x + i * 1.18, base + h + 6.4, z + 2.53, 0.74, 1.16, 0.43);
    addSolid(x - 4.6, z - 3.75, x + 4.6, z + 3.75, base + h + 7.55);
    towers.push([x, base + h + 7.55, z]);
    smoke.push([x, base + h + 6.5, z]);
  }
  function plant(x, z, h, kind = 0, y = base) {
    trees.push([x, y, z, h, kind, rand()]);
  }
  function bridge(x, z, span, rot) {
    const y = 3.38;
    bridges.push({ x, z, rot, span });
    const b = (id, col, l, a, yy, w, h, d) => box(id, col, x + (rot ? a : l), yy, z + (rot ? l : a), rot ? d : w, h, rot ? w : d, 0.81, id, col, 0, true);
    b("wood", 16438435, 0, 0, y - 0.38, span, 0.44, 3.5);
    for (let s of [-1, 1]) {
      b("wood", 14006672, 0, s * 1.6, y - 0.56, span, 0.32, 0.25);
      for (let k = -1; k <= 1; k += 2) {
        b("wood", 15187846, s * span * 0.39, k * 1.53, -0.2, 0.34, y + 1.26, 0.33);
        b("art", 9910304, s * span * 0.39, k * 1.53, y + 0.66, 0.39, 0.27, 0.39);
      }
      for (let i = 0; i < 9; i++) b("wood", 15913635, s * (span / 2 + 0.21 + i * 0.43), 0, y - 0.19 - i * 0.201, 0.45, 0.27, 3.5);
      if (rot) addSolid(x - 1.8, z + s * span / 2 - 3.55, x + 1.8, z + s * span / 2 + 3.55, y);
      else addSolid(x + s * span / 2 - 3.55, z - 1.8, x + s * span / 2 + 3.55, z + 1.8, y);
    }
  }
  const gap = (i) => i === 0 ? 11 : i % 3 === 0 ? 7.2 : Math.abs(i) % 2 ? 4.2 : 3.45;
  const extent = (i, j) => Math.hypot((i + 0.5) * 0.93, j + 0.5);
  const land = (i, j) => extent(i, j) < 9.14 + 0.36 * Math.sin(i * 2.6 + j * 0.87);
  const precinct = (i, j) => i >= -2 && i < 2 && j >= -2 && j < 2;
  const bazaars = ["-1,3", "2,1", "-4,0", "0,-5", "-3,-4", "3,4", "5,-3"];
  box("stone", 14803420, 0, -1, 0, 220, 2.6, 220, 0.3, "floor", 15655628);
  addSolid(-110, -110, 110, 110, base);
  for (let i = -10; i < 10; i++) for (let j = -10; j < 10; j++) {
    if (precinct(i, j)) continue;
    region = Math.floor(i / 5) + "_" + Math.floor(j / 5);
    const x1 = i * 60 + gap(i), x2 = (i + 1) * 60 - gap(i + 1), z1 = j * 60 + gap(j), z2 = (j + 1) * 60 - gap(j + 1);
    const x = (x1 + x2) / 2, z = (z1 + z2) / 2, w = x2 - x1, l = z2 - z1, r = extent(i, j);
    if (!land(i, j)) {
      if (r > 10.5 || rand() < 0.32) continue;
      for (let k = -1; k < 2; k++) {
        const xx = x + k * 16, ll = l * range(0.58, 1);
        box("stone", 10919300, xx, -1, z, 11, 1.88, ll, 0.44, "field", 13221517);
        addSolid(xx - 5.5, z - ll / 2, xx + 5.5, z + ll / 2, 0.88);
        for (let u2 = -4; u2 <= 4; u2 += 2) {
          const soil = pick([10190166, 8743752, 10848852, 9335364]), vigor = range(0.68, 1.13);
          box("earth", soil, xx + u2, 0.86, z, 1.55, 0.13, ll - 1.8);
          gardens.push({ x: xx + u2, z, y: 0.985, w: 1.55, l: ll - 1.8, vigor });
        }
        for (let u2 = -1; u2 <= 1; u2++) plant(xx + 4.82, z + ll * u2 * 0.38, range(5, 12), 1, 0.88);
        islands.push([xx, z, 11, ll, true]);
      }
      continue;
    }
    const market = bazaars.includes(i + "," + j);
    const temple = !market && ["1,3", "-3,1", "3,0", "-2,-4", "2,-3", "-4,4", "4,-6", "-6,-4", "0,6", "5,3", "-6,0"].includes(i + "," + j);
    const rich = r < 4.46 || temple || market;
    box("stone", 15986910, x, -1, z, w, base + 1, l, 0.32, rich ? "floor" : "earth", rich ? 15983303 : 16446170);
    islands.push([x, z, w, l, false]);
    addSolid(x1, z1, x2, z2, base);
    for (const s of [-1, 1]) {
      box("stone", 15459026, x + s * (w / 2 - 0.2), base - 0.2, z, 0.42, 0.37, l);
      box("stone", 15130828, x, base - 0.2, z + s * (l / 2 - 0.2), w, 0.37, 0.42);
    }
    if (market) {
      markets.push([x, z]);
      for (const dx of [-17, -7, 7, 17]) for (const dz of [-17, -11, -5, 5, 11, 17]) addSolid(x + dx - 2, z + dz - 2.55, x + dx + 2, z + dz + 2.55, 4.53);
    } else if (temple) {
      tower(x, z, range(12, 23));
    } else {
      const grid = rand() < 0.45 ? 2 : 3;
      for (let xo of [-1, 1]) for (let k = 0; k < grid; k++) {
        const xh = x + xo * w * 0.203 + range(-1.81, 1.81);
        const zh = z + (k - (grid - 1) * 0.5) * (l - 12) / grid + range(-0.9, 0.9);
        const ww = range(0.193, 0.286) * w, ll = (l - 12) / grid * range(0.61, 0.89);
        if (rand() < (r > 5 ? 0.31 : 0.083)) {
          slab("field", 11844464, xh, 1.63, zh, ww, ll);
          for (let j2 = -1; j2 <= 1; j2++) {
            plant(xh + range(-2, 2), zh + j2 * ll * 0.31, range(4.5, 11), rand() < 0.56 ? 1 : 0);
            const soil = pick([9995349, 10778436, 9729605]);
            box("earth", soil, xh + ww * 0.28, 1.61, zh + j2 * ll * 0.31, ww * 0.29, 0.133, ll * 0.24);
            gardens.push({ x: xh + ww * 0.28, z: zh + j2 * ll * 0.31, y: 1.738, w: ww * 0.29, l: ll * 0.24, vigor: 0.88 });
          }
        } else house(xh, zh, ww, ll, rich);
      }
      if (rand() < 0.7) {
        const s = pick([-1, 1]);
        box("lime", pick(wallColors), x + s * w * 0.36, 1.6, z, 0.5, 1.36, l * 0.68, 0.52);
      }
    }
    for (let k = 0; k < (market ? 4 : rich ? 7 : 10); k++) {
      const s = k % 2 ? 1 : -1;
      const px = x + s * (w * 0.5 - range(0.56, 1.4)), pz = z + range(-l * 0.47, l * 0.47);
      plant(px, pz, range(5.2, 12.2), rand() < 0.42 ? 1 : 0);
    }
    if (rand() < 0.76 || r < 4) walks.push([x1 + 3.38, z1 + 3.5, x1 + 3.38, z2 - 3.5]);
    if (rand() < 0.5 || r < 4) walks.push([x1 + 4, z2 - 3.47, x2 - 4, z2 - 3.47]);
    if (r < 4.8) walks.push([x2 - 3.25, z1 + 3.56, x2 - 3.25, z2 - 3.5]);
    if (!precinct(i - 1, j) && land(i - 1, j) && (i === 0 ? [2, 5, -4, -7].includes(j) : rand() < 0.37)) bridge(i * 60, z - 4, 2 * gap(i) + 0.9, false);
    if (!precinct(i, j - 1) && land(i, j - 1) && rand() < 0.34) bridge(x + 3, j * 60, 2 * gap(j) + 0.9, true);
    if (rand() < 0.65) {
      const xx = x1 - 1.2, zz = z + 9;
      box("wood", 15123608, xx, 0.65, zz, 2.64, 0.21, 6.2, 0.72, "wood", 16177575, 0, true);
      for (let k = -2.9; k < 3; k += 2.9) box("wood", 13215097, xx - 1, 0.01, zz + k, 0.18, 1.33, 0.18);
    }
  }
  region = "0";
  walks.push([-4, 103, -4, 4], [5, 3, 5, 102], [-99, 1, 96, 1], [-94, 81, 89, 81]);
  for (let s of [-1, 1]) {
    for (let j = -3; j <= 3; j++) plant(s * (90 + rand() * 9), j * 29, range(7, 12), 1);
    box("stone", 15193526, 0, -1, s * 121.8, 16, 2.6, 24, 0.51, "floor", 16777215);
    box("stone", 15193526, s * 121.8, -1, 0, 24, 2.6, 16, 0.51, "floor", 16777215);
    addSolid(-8, s * 121.8 - 12, 8, s * 121.8 + 12, base);
    addSolid(s * 121.8 - 12, -8, s * 121.8 + 12, 8, base);
    for (let rot of [false, true]) {
      const x = rot ? s * 128 : 0, z = rot ? 0 : s * 128;
      const w = rot ? 10 : 22.1, l = rot ? 22.1 : 10;
      box("stone", 15588026, x, -1, z, w, 2.59, l, 0.45, "floor", 16773839);
      addSolid(x - w / 2, z - l / 2, x + w / 2, z + l / 2, base);
      walks.push([x - w * 0.48, z - l * 0.48, x + w * 0.48, z + l * 0.48]);
      for (let k of [-1, 1]) {
        const px = x + (rot ? 0 : k * 6.95), pz = z + (rot ? k * 6.95 : 0);
        box("stone", 16048065, px, base, pz, 1.8, 1.52, 1.8, 0.67, "lime", 16766873, 0.28);
        box("art", 11551785, px, base + 1.43, pz, 1.46, 0.33, 1.46);
        box("lime", 15852737, px, base + 1.76, pz, 1.16, 2.69, 1.16);
        box("art", 2322553, px, base + 4.37, pz, 1.33, 0.36, 1.33);
        box("lime", 16772554, px, base + 4.64, pz, 1.64, 0.38, 1.64);
        box("art", 11747876, px, base + 5, pz, 0.95, 1.35, 0.95, 0.88, "art", 16235863, 0.35);
        addSolid(px - 0.76, pz - 0.76, px + 0.76, pz + 0.76, base + 6.35);
      }
    }
  }
  for (let [x, z] of [[-1, 0], [0, -1], [0, 1]]) {
    for (let seg = 0; seg < 20; seg++) {
      const d = 666 + seg * 65, w = x ? 65 : 13, l = z ? 65 : 13;
      box("stone", 13944760, x * d, -1, z * d, w, 2.6, l, 0.53, "earth", 16774369);
      islands.push([x * d, z * d, w, l, false]);
      addSolid(x * d - w / 2, z * d - l / 2, x * d + w / 2, z * d + l / 2, base);
    }
    for (const [d, len, breadth] of [[522, 19, 23.2], [570, 44, 13], [624, 19, 13]]) {
      const w = x ? len : breadth, l = z ? len : breadth;
      box("stone", 15060401, x * d, -1, z * d, w, 2.6, l, 0.48, "floor", 15125922);
      addSolid(x * d - w * 0.5, z * d - l * 0.5, x * d + w * 0.5, z * d + l * 0.5, base);
      islands.push([x * d, z * d, w, l, false]);
      walks.push([x * (d - len * 0.5 + 1), z * (d - len * 0.5 + 1), x * (d + len * 0.5 - 1), z * (d + len * 0.5 - 1)]);
    }
    bridge(x * 540, z * 540, 17, !!z);
    bridge(x * 603.25, z * 603.25, 23, !!z);
    walks.push([x * 639, z * 639, x * 960, z * 960]);
    for (let d = 520; d < 1e3; d += 60) for (let side of [-1, 1]) {
      const xx = x * d + z * side * 5.6, zz = z * d + x * side * 5.6;
      box("stone", 15850964, xx, base, zz, 1.45, 1.01, 1.45);
      box("lime", 11816245, xx, base + 1, zz, 1.22, 0.38, 1.22);
      box("lime", 16772554, xx, base + 1.38, zz, 0.94, 2.06, 0.94, 0.74, "art", 9974560, 0.22);
      box("art", 9517609, xx, base + 3.44, zz, 1.12, 0.26, 1.12);
    }
  }
  for (let i = -10; i <= 10; i++) {
    const v2 = i * 60, outer = Math.sqrt(11 * 11 - i * i) * 60;
    if (Math.abs(i) <= 2) {
      for (let s of [-1, 1]) {
        canals.push([v2, s * 144, v2, s * (i === 0 ? 510 : outer)], [s * 144, v2, s * (i === 0 && s < 0 ? 510 : outer), v2]);
      }
    } else canals.push([v2, -outer, v2, outer], [-outer, v2, outer, v2]);
  }
  for (const key of Object.keys(batches)) {
    let { id, p, n, i, uv, c: c2, detail: detail2 } = batches[key];
    const geo = new T.BufferGeometry();
    for (let [attribute, values, count] of [["position", p, 3], ["normal", n, 3], ["uv", uv, 2], ["color", c2, 3]]) geo.setAttribute(attribute, new T.Float32BufferAttribute(values, count));
    geo.setIndex(i);
    const mesh = new T.Mesh(geo, materials[id].mat);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    if (detail2) {
      geo.computeBoundingSphere();
      small.push(mesh);
      mesh.castShadow = false;
    }
    delete batches[key];
  }
  return { houses, gardens, walks, canals, markets, trees, smoke, bridges, islands, towers, update(p) {
    for (const mesh of small) mesh.visible = mesh.geometry.boundingSphere.distanceToPoint(p) < 220;
  } };
}
export {
  createCity,
  random
};

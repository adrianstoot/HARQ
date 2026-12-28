// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as THREE from './three.js';

// The local drawing plane is XY, with +Z towards the viewer. A cab face, a
// mirrored side and a whole car all use the same construction tools.
export const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
export const TAU = Math.PI * 2;
export const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const diff = (a, b) => add(a, b, -1);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = a => {
  const k = 1 / (Math.hypot(...a) || 1);
  return [k * a[0], k * a[1], k * a[2]];
};
const rgb = new Map();
function linear(c) {
  if (c.isColor) return c;
  if (!rgb.has(c)) rgb.set(c, new THREE.Color(c));
  return rgb.get(c);
}
export const tint = (c, value) => linear(c).clone().multiplyScalar(value);

export function rounded(x, y, z, w, h, r, steps = 2) {
  const points = [];
  for (let i = 0; i < 4; i++) {
    const cx = x + (i < 2 ? 1 : -1) * (w * .5 - r);
    const cy = y + (i === 1 || i === 2 ? 1 : -1) * (h * .5 - r);
    for (let j = 0; j <= steps; j++) {
      const a = (i - 1 + j / steps) * Math.PI * .5;
      points.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]);
    }
  }
  return points;
}

function circle(center, u, v, count) {
  return Array.from({ length: count }, (_, i) => {
    const a = TAU * i / count;
    return add(add(center, u, Math.cos(a)), v, Math.sin(a));
  });
}

function same(a, b) {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}

// Faces are appended directly to material buckets. No temporary Object3Ds or
// per-fastener draw calls. We split at car boundaries for frustum culling.
export class Parts {
  constructor(buckets = new Map(), origin = [0, 0, 0], u = X, n = Z, flipped = false) {
    this.buckets = buckets;
    this.origin = origin;
    this.u = u;
    this.n = n;
    this.flipped = flipped;
  }

  vector([x, y, z]) {
    return [this.u[0] * x + this.n[0] * z, y, this.u[2] * x + this.n[2] * z];
  }

  at(x, y, z, yaw = 0, reflect = 1) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    return new Parts(this.buckets, add(this.origin, this.vector([x, y, z])),
      this.vector([c, 0, -s]), this.vector([reflect * s, 0, reflect * c]),
      this.flipped !== (reflect < 0));
  }

  side(sign) {
    return this.at(0, 0, 0, 0, sign);
  }

  // Counter-clockwise convex face. Optional vertex normals, colours and UVs.
  face(mat, color, points, normals, uv) {
    let b = this.buckets.get(mat);
    if (!b) {
      b = { pos: [], norm: [], col: [], tex: [], ix: [] };
      this.buckets.set(mat, b);
    }
    const start = b.pos.length / 3;
    const perVertex = Array.isArray(normals?.[0]);
    const fixed = perVertex ? null : this.vector(normals ||
      unit(cross(diff(points[1], points[0]), diff(points[2], points[0]))));
    for (let i = 0; i < points.length; i++) {
      const p = add(this.origin, this.vector(points[i]));
      const n = fixed || this.vector(normals[i]);
      const c = linear(Array.isArray(color) ? color[i] : color);
      b.pos.push(...p);
      b.norm.push(...n);
      b.col.push(c.r, c.g, c.b);
      if (uv) b.tex.push(...uv[i]);
      else if (Math.abs(n[1]) > .7) b.tex.push(p[0] * .43, p[2] * .43);
      else b.tex.push((p[0] + p[2]) * .43, p[1] * .43);
      if (i > 1) {
        if (this.flipped) b.ix.push(start, start + i, start + i - 1);
        else b.ix.push(start, start + i - 1, start + i);
      }
    }
  }

  panel(m, c, x, y, z, w, h, uv = null, normal = Z) {
    const a = x - w / 2, b = x + w / 2, d = y - h / 2, e = y + h / 2;
    this.face(m, c, [[a, d, z], [b, d, z], [b, e, z], [a, e, z]], normal, uv);
  }

  box(m, c, x, y, z, w, h, depth) {
    const a = x - w / 2, b = x + w / 2, d = y - h / 2, e = y + h / 2;
    const f = z - depth / 2, g = z + depth / 2;
    const bl = [a, d, g], br = [b, d, g], tl = [a, e, g], tr = [b, e, g];
    const kl = [a, d, f], kr = [b, d, f], jl = [a, e, f], jr = [b, e, f];
    this.face(m, c, [bl, br, tr, tl], Z);
    this.face(m, c, [kr, kl, jl, jr], [0, 0, -1]);
    this.face(m, c, [br, kr, jr, tr], X);
    this.face(m, c, [kl, bl, tl, jl], [-1, 0, 0]);
    this.face(m, c, [tl, tr, jr, jl], Y);
    this.face(m, c, [kl, kr, br, bl], [0, -1, 0]);
  }

  strip(m, c, a, b, na, nb = na, closed = true) {
    const count = a.length;
    for (let i = 0; i < count - (closed ? 0 : 1); i++) {
      const j = (i + 1) % count;
      const p = [a[i], a[j], b[j], b[i]];
      const n = na && [na[i], na[j], nb[j], nb[i]];
      // A square corner mating to a round one terminates in a triangle.
      if (same(a[i], a[j])) {
        if (same(b[i], b[j])) continue;
        p.splice(1, 1);
        n?.splice(1, 1);
      } else if (same(b[i], b[j])) {
        p.pop();
        n?.pop();
      }
      this.face(m, c, p, n);
    }
  }

  // Section [inset, depth, corner radius], from outside to inside rebate.
  rim(m, c, x, y, w, h, from, to, steps = 2) {
    const section = ([i, z, r]) => rounded(x, y, z, w - 2 * i, h - 2 * i, r, steps);
    this.strip(m, c, section(from), section(to));
  }

  // Pressed box with a rolled front edge and a flat mounting back.
  casing(m, c, x, y, z, w, h, d, r, bevel = .006, steps = 1) {
    const front = z + d * .5;
    const back = rounded(x, y, front - d, w, h, r, steps);
    const edge = rounded(x, y, front - bevel, w, h, r, steps);
    const lip = rounded(x, y, front, w - 2 * bevel, h - 2 * bevel, r - bevel, steps);
    this.strip(m, c, back, edge);
    this.strip(m, c, edge, lip);
    this.face(m, c, lip, Z);
    this.face(m, c, back.reverse(), [0, 0, -1]);
  }

  // Lathe a sequence of [distance along axis, radius] sections. Normals are
  // smooth around the circumference but break at each machined shoulder.
  turn(m, c, base, axis, profile, count = 10, caps = true) {
    const u = unit(cross(Math.abs(axis[1]) < .9 ? Y : Z, axis));
    const radial = circle([0, 0, 0], u, cross(axis, u), count);
    let last;
    for (let i = 0; i < profile.length; i++) {
      const [s, r] = profile[i], center = add(base, axis, s);
      const row = radial.map(n => add(center, n, r));
      if (i) {
        const [ps, pr] = profile[i - 1];
        const normals = radial.map(n => unit(add(add([0, 0, 0], n, s - ps), axis, pr - r)));
        this.strip(m, c, last, row, normals);
      } else if (caps) this.face(m, c, [...row].reverse(), axis.map(v => -v));
      last = row;
    }
    if (caps) this.face(m, c, last, axis);
  }

  rod(m, c, a, b, radius, count = 8, caps = true) {
    const axis = diff(b, a);
    this.turn(m, c, a, unit(axis), [[0, radius], [Math.hypot(...axis), radius]], count, caps);
  }

  pipe(m, c, path, radius, count = 6, loop = false) {
    const len = path.length;
    let u, first, last;
    for (let i = 0; i < len; i++) {
      const next = path[loop ? (i + 1) % len : Math.min(i + 1, len - 1)];
      const prev = path[loop ? (i + len - 1) % len : Math.max(i - 1, 0)];
      const axis = unit(add(unit(diff(next, path[i])), unit(diff(path[i], prev))));
      u ??= unit(cross(Math.abs(axis[1]) < .9 ? Y : Z, axis));
      const v = unit(cross(axis, u));
      u = cross(v, axis);
      const normals = circle([0, 0, 0], u, v, count);
      const points = normals.map(n => add(path[i], n, radius));
      if (last) this.strip(m, c, last.points, points, last.normals, normals);
      last = { points, normals };
      first ??= last;
    }
    if (loop) this.strip(m, c, last.points, first.points, last.normals, first.normals);
  }

  finish(parent, count = 1) {
    const meshes = [];
    for (const [material, b] of this.buckets) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.norm, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.tex, 2));
      geo.setIndex(b.ix);
      geo.computeBoundingSphere();
      const mesh = count > 1 ? new THREE.InstancedMesh(geo, material, count) : new THREE.Mesh(geo, material);
      mesh.name = material.name;
      mesh.castShadow = !!material.userData.cast;
      mesh.receiveShadow = !material.transparent && !material.userData.luminous;
      parent.add(mesh);
      meshes.push(mesh);
    }
    this.buckets.clear();
    return meshes;
  }
}

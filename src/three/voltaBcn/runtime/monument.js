// The masons' kit from jcllobet/volta/src/monument.js (MIT License), wired to HARQ's lean volta-bcn asset directory.
import * as THREE from 'three';
import { ASSET_BASE } from './data.js';
import { LOD, join, count } from './monument/mesh.js';
import { stone } from './monument/stone.js';
export { stone, KINDS } from './monument/stone.js';
export * from './monument/mesh.js';
export * from './monument/parts.js';
export * from './monument/works.js';
export { figures, figure, wing, FIGURES } from './monument/figure.js';

export function mason(id, detail = 0) {
  LOD.level = detail;
  const by = new Map();
  const other = [];
  return {
    id,
    detail,
    near: detail === 0,
    far: detail === 1,
    mid: detail === 2,
    add(mat, ...g) {
      const m = typeof mat === 'string' ? stone(mat) : mat;
      if (!m?.isMaterial) throw new Error('monument ' + id + ': add(material, shapes)');
      const L = g.flat(9).filter(Boolean);
      for (const q of L) if (!q.attributes?.aS) throw new Error('monument ' + id + ': a shape from elsewhere: wrap it in M.own()');
      if (!by.has(m)) by.set(m, []);
      by.get(m).push(...L);
      return this;
    },
    also(...e) {
      other.push(...e.flat(9).filter(Boolean));
      return this;
    },
    count: () => [...by.values()].reduce((t, g) => t + count(g), 0),
    async done(o = {}) {
      const parts = [...by].map(([mat, g]) => {
        const geo = join(g);
        const n = geo.attributes.normal;
        const a = new Int8Array(n.count * 4);
        for (let i = 0; i < n.count; i++) {
          a[i * 4] = n.array[i * 3] * 127;
          a[i * 4 + 1] = n.array[i * 3 + 1] * 127;
          a[i * 4 + 2] = n.array[i * 3 + 2] * 127;
        }
        geo.setAttribute('normal', new THREE.BufferAttribute(a, 4, true));
        geo.userData.slim = true;
        return { geo, mat };
      });
      by.clear();
      await shade(id, parts, detail);
      const extra = [...parts, ...other];
      if (!o.at && !o.rot) return { extra, joints: o.joints, animate: o.animate };
      return { joints: { site: { at: o.at || [0, 0, 0], rot: [0, o.rot || 0, 0], extra }, ...o.joints }, animate: o.animate };
    },
  };
}

const files = new Map();
export async function shade(id, parts, level = 0) {
  const key = level ? id + '.far' : id;
  if (!files.has(key)) {
    files.set(
      key,
      (async () => {
        const r = await fetch(`${ASSET_BASE}/m/${key}.shade`).catch(() => null);
        if (!r?.ok || /html/.test(r.headers.get('content-type') || '')) return null;
        return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      })().catch(() => null),
    );
  }
  const f = await files.get(key);
  const n = parts.reduce((t, p) => t + p.geo.attributes.position.count, 0);
  let o = 12;
  let ok = false;
  if (f) {
    const h = new Uint32Array(f.buffer, 0, 3);
    for (let i = level ? 1 : 0; i < level; i++) o += h[i] * 2;
    ok = h[level] === n;
  }
  for (const p of parts) {
    const s = p.geo.attributes.aS.array;
    const N = p.geo.attributes.normal.array;
    const c = s.length / 4;
    for (let i = 0; i < c; i++) {
      if (ok) {
        s[i * 4] = f[o++];
        s[i * 4 + 1] = f[o++];
      } else {
        const y = N[i * 4 + 1] / 127;
        s[i * 4] = 225 + 30 * Math.min(0, y);
        s[i * 4 + 1] = y < -0.2 ? 10 : 190 + 60 * y;
      }
    }
  }
  return ok;
}

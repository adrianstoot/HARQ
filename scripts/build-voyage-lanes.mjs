/**
 * Regenerate with node scripts/build-voyage-lanes.mjs [--check].
 * Offline coast mask from bundled Natural Earth 1:10m (world-atlas).
 * These are water-only connectors between documented locations, NOT
 * reconstructed logs. Intermediate cells are NOT added as historical sites.
 */
import fs from 'node:fs';
import { feature } from 'topojson-client';
import land from 'world-atlas/land-10m.json' with { type: 'json' };
const coast = feature(land, land.objects.land).features[0].geometry.coordinates;
import input from '../public/assets/geo/conquistadores/rutas.json' with { type: 'json' };

function router(scale = 25, west = -180, north = 90, east = 180, south = -90, seed = [-150,0]) {
  const W = scale * (east-west), H = scale * (north-south);
  const global = west === -180;
  const wrap = x => ((x % W) + W) % W;
  const index = (x, y) => global ? y * W + wrap(x) : x < 0 || x >= W ? -1 : y * W + x;
  const dx = (x, to) => global ? wrap(to - x + W / 2) - W / 2 : to - x;
  const grid = ([lng, lat]) => [Math.floor((lng - west) * scale), Math.floor((north - lat) * scale)];
  const ll = ([x, y]) => [+(wrap(x) / scale + west + .5 / scale).toFixed(4), +(north - (y + .5) / scale).toFixed(4)];
  const ocean = new Uint8Array(W * H);

  // Visit every square traversed by a straight segment, including both
  // adjacent squares on a corner crossing. Longitude is periodic.
  function walk([x0, y0], [x1, y1], visit) {
    let x = Math.floor(x0), y = Math.floor(y0);
    const ax = Math.abs(x1 - x0), ay = Math.abs(y1 - y0);
    const sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0);
    const endX = Math.floor(x1), endY = Math.floor(y1);
    while (true) {
      if (!visit(x, y)) return false;
      if (x === endX && y === endY) return true;
      const tx = x === endX ? Infinity : Math.abs(x + +(sx > 0) - x0) * ay;
      const ty = y === endY ? Infinity : Math.abs(y + +(sy > 0) - y0) * ax;
      if (tx === ty && (!visit(x + sx, y) || !visit(x, y + sy))) return false;
      if (tx <= ty) x += sx;
      if (ty <= tx) y += sy;
    }
  }

  function rasterize() {
    const block = (x, y) => { ocean[index(x, y)] = 1; return true; };
    const cell = ([lng, lat]) => [Math.max(0, Math.min(W-.01,(lng - west) * scale)), Math.max(0, Math.min(H-.01,(north - lat) * scale))];
    for (const polygon of coast) {
      for (const ring of polygon) {
        for (let k = 1; k < ring.length; k++) {
          const a = cell(ring[k - 1]), b = cell(ring[k]);
          b[0] = a[0] + dx(a[0], b[0]);
          walk(a, b, block);
        }
      }
    }
    const queue = new Int32Array(W * H);
    let length = 0;
    const flood = i => {
      if (ocean[i] === 0) { ocean[i] = 2; queue[length++] = i; }
    };
    flood(index(...grid(seed)));
    for (let i = 0; i < length; i++) {
      const cell = queue[i], x = cell % W;
      if (global || x) flood(cell + (x ? -1 : W - 1));
      if (global || x !== W - 1) flood(cell + (x === W - 1 ? 1 - W : 1));
      flood(cell - W);
      flood(cell + W);
    }
    if (global && (length < W * H * .5 || length > W * H * .8)) throw Error('Invalid ocean fill');
  }

  const sea = (x,y) => ocean[index(x, y)] === 2;
  function near(point) {
    const [x, y] = grid(point);
    let best, dist = Infinity;
    for (let r = 0; r <= 80; r++) {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.max(Math.abs(j), Math.abs(i)) !== r || !sea(x + i, y + j)) continue;
        const d = Math.hypot(i, j);
        if (d < dist) { best = [wrap(x+i), y+j]; dist = d; }
      }
      if (dist <= r + 1) return best;
    }
    throw Error('No safe anchorage for ' + point);
  }
  function clear(a, b) {
    return walk([a[0]+.5, a[1]+.5], [a[0]+.5+dx(a[0],b[0]),b[1]+.5], sea);
  }

  // Weighted A* on open ocean. A line-of-sight pass removes unnecessary
  // turns, but ONLY if the entire shortcut also passes the coastline test.
  function connect(a, b) {
    if (clear(a,b)) return [a, b];
    const k = Math.cos((ll(a)[1] + ll(b)[1]) * Math.PI / 360);
    const cost = new Map(), queue = [];
    function push(x, y, d, parent) {
      const id = index(x,y);
      if ((cost.get(id) ?? Infinity) <= d) return;
      cost.set(id, d);
      const node = {x, y, d, parent, p: d + 1.15 * Math.hypot(k * dx(x, b[0]), b[1] - y)};
      let i = queue.length;
      while (i > 0 && queue[(i-1)>>1].p > node.p) {
        queue[i] = queue[(i-1)>>1];
        i = (i-1)>>1;
      }
      queue[i] = node;
    }
    push(...a, 0, null);
    while (queue.length) {
      const top = queue[0], tail = queue.pop();
      if (queue.length) {
        let i = 0;
        while (i * 2 + 1 < queue.length) {
          let c = 2*i+1;
          if (queue[c+1]?.p < queue[c].p) c++;
          if (queue[c].p >= tail.p) break;
          queue[i] = queue[c];
          i = c;
        }
        queue[i] = tail;
      }
      const {x,y,d} = top;
      if (d > cost.get(index(x,y))) continue;
      if (x === b[0] && y === b[1]) {
        const raw = [];
        for (let n = top; n; n = n.parent) raw.push([n.x,n.y]);
        const path = [raw.pop()];
        while (raw.length) {
          const end = raw.findIndex(p => clear(path.at(-1), p));
          if (end < 0) throw Error('Invalid coastline shortcut');
          path.push(raw[end]);
          raw.length = end;
        }
        return path;
      }
      for (let j=-1;j<=1;j++) for(let i=-1;i<=1;i++) {
        if ((!i && !j) || !sea(x+i,y+j) || (i && j && (!sea(x+i,y) || !sea(x,y+j)))) continue;
        push(wrap(x+i), y+j, d + Math.hypot(k*i,j), top);
      }
    }
    throw Error('No sea connection');
  }

  rasterize();
  return {near, ll, grid, connect, clear};
}
const globe = router();
// The narrow Magellan Strait needs finer resolution than the open ocean.
const strait = router(200,-78,-48,-62,-57,[-76,-52]);
const seaLegs = {
  pedrarias: [1], cortes_mexico:[1,2,3], montejo_yucatan:[1,2],
  pizarro_peru:[1,2,3,4,5,6], cabeza_de_vaca:[1], soto:[1], orellana:[7],
};
// Control points give each ocean crossing the correct basin and direction.
// They are modelling constraints only, never displayed as named stops.
const via = {
  colon_1: { 3:[[-71,28],[-50,36]] },
  colon_2: { 1:[[-18,26]], 6:[[-74,18],[-71,26],[-50,36]] },
  colon_4: { 1:[[-18,26]], 7:[[-74,18],[-71,26],[-50,36]] },
  magallanes_elcano: {3:[[-25,12],[-33,-7],[-40,-23]],7:[[-76,-52],[-82,-31],[-132,-10]],14:[[110,-24],[53,-36],[23,-36]],15:[[12,-32],[-8,-5],[-25,9]]},
  legazpi_urdaneta: { 2:[[129,22],[151,37],[-143,38],[-120,29],[-109,19]] },
};
const lanes = {};
let count = 0;
for (const route of input.routes) {
  const stops = route.waypoints.filter(w => w.coordinates);
  for (let i = 1; i < stops.length; i++) {
    if (!/^mar/i.test(route.type) && !seaLegs[route.id]?.includes(i)) continue;
    const points = [stops[i-1].coordinates, ...(via[route.id]?.[i] ?? []), stops[i].coordinates];
    const lane = [];
    for (let k = 1; k < points.length; k++) {
      const narrow = route.id === 'magallanes_elcano' && (i === 6 || (i === 7 && k === 1));
      const {near, ll, grid, connect, clear} = narrow ? strait : globe;
      const snap = p => globe.ll(globe.near(p));
      const a = near(narrow && i === 6 ? snap(points[k-1]) : points[k-1]);
      const b = near(narrow && i === 7 ? snap(points[k]) : points[k]);
      const part = connect(a,b).map(ll);
      if (narrow && i === 6) part[0] = snap(points[k-1]);
      if (narrow && i === 7) part[part.length-1] = snap(points[k]);
      for (let j = 1; j < part.length; j++) {
        if (!clear(grid(part[j-1]),grid(part[j]))) throw Error('Landfall in ' + route.id + ' ' + i);
      }
      lane.push(...part.slice(k === 1 ? 0 : 1));
    }
    (lanes[route.id] ??= {})[i] = lane;
    count++;
  }
}
const target = new URL('../src/data/voyageLanes.json', import.meta.url);
const result = JSON.stringify(lanes) + '\n';
if (process.argv.includes('--check')) {
  if (fs.readFileSync(target, 'utf8').trim() !== result.trim()) throw Error('Regenerate voyage lanes');
} else fs.writeFileSync(target, result);
console.log(input.routes.length + ' expeditions, ' + count + ' water-only legs checked against Natural Earth 1:10m');

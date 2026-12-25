// Re-smooths inland empire frontier edges in public/assets/geo/clipped/era-*.json
// using Chaikin corner-cutting iterations + natural coast clipping against world-atlas land-50m.json
// so no rectilinear trapezoid blocks appear on the 3D Living Timeline globe.
import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { join } from 'path';
import polygonClipping from 'polygon-clipping';
import * as topojson from 'topojson-client';

const worldAtlas = JSON.parse(readFileSync('node_modules/world-atlas/land-50m.json', 'utf8'));
const landFc = topojson.feature(worldAtlas, worldAtlas.objects.land);

function toMultiPoly(geom) {
  if (!geom) return [];
  if (geom.type === 'Polygon') return [geom.coordinates];
  if (geom.type === 'MultiPolygon') return geom.coordinates;
  return [];
}

const landMulti = [];
for (const feat of landFc.features ?? [landFc]) {
  for (const poly of toMultiPoly(feat.geometry)) landMulti.push(poly);
}

/** Smooth closed ring with 2 passes of Chaikin subdivision (preserves overall footprint, removes hard trapezoid corners). */
function chaikin(ring, passes = 2) {
  if (!ring || ring.length < 4) return ring;
  let pts = ring.slice(0, -1);
  for (let p = 0; p < passes; p++) {
    const next = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      // Don't subdivide extremely long antimeridian jumps
      if (Math.abs(a[0] - b[0]) > 45) {
        next.push(a);
        continue;
      }
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    pts = next;
  }
  return [...pts, pts[0]];
}

const dir = 'public/assets/geo/clipped';
const eraFiles = readdirSync(dir).filter((f) => f.startsWith('era-') && f.endsWith('.json') && f !== 'era-present.json');

for (const file of eraFiles) {
  const full = join(dir, file);
  const fc = JSON.parse(readFileSync(full, 'utf8'));
  let updated = 0;
  for (const feat of fc.features ?? []) {
    const polys = toMultiPoly(feat.geometry);
    if (!polys.length) continue;
    const smoothed = polys.map((p) => p.map((ring) => chaikin(ring, 2)));
    try {
      // Intersect back with land mask so Chaikin never bleeds into oceans
      const clipped = polygonClipping.intersection(smoothed, landMulti);
      if (clipped && clipped.length > 0) {
        feat.geometry = clipped.length === 1
          ? { type: 'Polygon', coordinates: clipped[0] }
          : { type: 'MultiPolygon', coordinates: clipped };
        updated++;
      } else {
        feat.geometry = smoothed.length === 1
          ? { type: 'Polygon', coordinates: smoothed[0] }
          : { type: 'MultiPolygon', coordinates: smoothed };
      }
    } catch {
      // Keep original safe geometry if intersection throws on self-crossing ring
    }
  }
  writeFileSync(full, JSON.stringify(fc));
  console.log(`${file}: smoothed ${updated}/${(fc.features ?? []).length} empire features`);
}

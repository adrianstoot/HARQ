#!/usr/bin/env node
/**
 * Pre-clips all historical empire polygons & world-era realms to real Natural Earth
 * 50m coastlines & islands (`world-atlas/land-50m.json`), eliminating ocean bleed and
 * rectangular blobs across:
 *   - WORLD_ERA_SNAPSHOTS (world-eras.json)
 *   - All 9 HISTORICAL_WORLDS (world-<id>.json)
 *
 * Usage: node scripts/build-clipped-empires.mjs
 * Zero runtime dependency on polygon-clipping / topojson-client / world-atlas.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { feature } from 'topojson-client';
import polygonClipping from 'polygon-clipping';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = join(root, 'public/assets/geo/clipped');
mkdirSync(outDir, { recursive: true });

// 1. Load Natural Earth 50m land & countries
const landTopo = JSON.parse(readFileSync(join(root, 'node_modules/world-atlas/land-50m.json'), 'utf8'));
const countriesTopo = JSON.parse(readFileSync(join(root, 'node_modules/world-atlas/countries-50m.json'), 'utf8'));
const landFC = feature(landTopo, landTopo.objects.land);
const countriesFC = feature(countriesTopo, countriesTopo.objects.countries);

// Flatten land MultiPolygon into indexed polygon list with bbox
const landPolys = [];
function collectPolys(geom) {
  if (!geom) return;
  if (geom.type === 'Polygon') {
    landPolys.push(geom.coordinates);
  } else if (geom.type === 'MultiPolygon') {
    for (const p of geom.coordinates) landPolys.push(p);
  }
}
for (const f of landFC.features) collectPolys(f.geometry);

const round3 = (n) => Math.round(n * 1000) / 1000;

function bboxOfRing(ring) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of ring) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return [minX, minY, maxX, maxY];
}

function bboxesOverlap(a, b) {
  return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
}

// Keep land pieces above -62°S (exclude Antarctica noise for historical empires)
const landIndex = landPolys
  .map((coords) => ({ coords, bbox: bboxOfRing(coords[0]) }))
  .filter((item) => item.bbox[3] > -58);

console.log(`Indexed ${landIndex.length} Natural Earth 50m land polygons & islands.`);

function ensureClosed(ring) {
  if (!ring || ring.length < 3) return null;
  const out = [];
  for (const pt of ring) {
    const x = pt[0], y = pt[1];
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const prev = out[out.length - 1];
    if (!prev || prev[0] !== x || prev[1] !== y) out.push([x, y]);
  }
  if (out.length < 3) return null;
  const first = out[0], last = out[out.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) out.push([first[0], first[1]]);
  if (out.length < 4) return null;
  return out;
}

function roundPoly(poly, minAreaDeg2 = 0.008) {
  const rings = [];
  for (let i = 0; i < poly.length; i++) {
    const raw = poly[i];
    const clean = [];
    for (const [x, y] of raw) {
      const rx = round3(x), ry = round3(y);
      const prev = clean[clean.length - 1];
      if (!prev || prev[0] !== rx || prev[1] !== ry) clean.push([rx, ry]);
    }
    if (clean.length < 3) continue;
    if (clean[0][0] !== clean[clean.length - 1][0] || clean[0][1] !== clean[clean.length - 1][1]) {
      clean.push([clean[0][0], clean[0][1]]);
    }
    if (clean.length < 4) continue;
    // Drop micro-specks on outer ring
    if (i === 0) {
      const bb = bboxOfRing(clean);
      const approxArea = (bb[2] - bb[0]) * (bb[3] - bb[1]);
      if (approxArea < minAreaDeg2) return null;
    }
    rings.push(clean);
  }
  return rings.length ? rings : null;
}

function clipRingToLand(rawRing, minAreaDeg2 = 0.008) {
  const ring = ensureClosed(rawRing);
  if (!ring) return [];
  const bb = bboxOfRing(ring);
  // Find overlapping land polygons
  const hits = landIndex.filter((l) => bboxesOverlap(bb, l.bbox));
  if (hits.length === 0) return [];
  try {
    const subject = [[ring]];
    const clipped = [];
    for (const h of hits) {
      const res = polygonClipping.intersection(subject, [h.coords]);
      if (res && res.length) {
        for (const poly of res) {
          const rp = roundPoly(poly, minAreaDeg2);
          if (rp) clipped.push(rp);
        }
      }
    }
    return clipped;
  } catch {
    // Fallback on rare degenerate self-intersecting rings: return rounded input
    const rp = roundPoly([ring], minAreaDeg2);
    return rp ? [rp] : [];
  }
}

function unionCountryIds(ids, minAreaDeg2 = 0.01) {
  const wanted = new Set(ids.map((id) => String(id).padStart(3, '0')));
  const polys = [];
  for (const f of countriesFC.features) {
    if (!wanted.has(String(f.id ?? '').padStart(3, '0'))) continue;
    const g = f.geometry;
    if (!g) continue;
    const list = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const p of list) {
      const rp = roundPoly(p, minAreaDeg2);
      if (rp) polys.push(rp);
    }
  }
  return polys;
}

// Clip a set of rings cleanly into a MultiPolygon coordinates array
function clipRingsToMultiPoly(rings, minAreaDeg2 = 0.008) {
  const out = [];
  for (const r of rings) {
    const parts = clipRingToLand(r, minAreaDeg2);
    for (const p of parts) out.push(p);
  }
  return out;
}

// Exact modern/recent country sets for crisp 20th-century & imperial maps (no rectangles!)
const WORLD_ERA_COUNTRY_OVERRIDES = {
  // 1950 Cold War & Decolonization
  'w1950-usa': ['840'], // USA (clipped to contiguous/Alaska/Hawaii)
  'w1950-ussr': ['643', '804', '112', '398', '860', '795', '417', '762', '268', '051', '031', '498', '233', '428', '440', '616', '203', '703', '348', '642', '100'], // USSR + Eastern Bloc
  'w1950-w-eu': ['724', '620', '250', '826', '372', '380', '276', '056', '528', '442', '756', '040', '208', '578', '752', '246', '300'],
  'w1950-prc': ['156'],
  'w1950-india': ['356'],
  'w1950-fr-af': ['504', '012', '788', '478', '686', '466', '562', '148', '324', '384', '854', '204', '768', '178', '266', '140', '450'],
  // 1900 Imperial Era
  'w1900-uk': ['826', '372', '124', '356', '586', '050', '144', '104', '036', '554', '710', '818', '729', '404', '800', '566', '288', '834', '894', '716', '072', '516', '458', '196', '470', '084', '328', '388'],
  'w1900-fr': ['250', '012', '788', '478', '686', '466', '562', '148', '324', '384', '854', '204', '768', '178', '266', '140', '450', '704', '418', '116', '262'],
  'w1900-rus': ['643', '804', '112', '246', '233', '428', '440', '498', '268', '051', '031', '398', '860', '795', '417', '762'],
  'w1900-qing': ['156', '496', '158'],
  'w1900-ah': ['276', '040', '348', '203', '703', '705', '191', '070', '616'],
  'w1900-ott': ['792', '760', '422', '368', '400', '275', '376', '682', '887', '434'],
  // 1750 Enlightenment & Viceroyalties
  'w1750-pt': ['620', '076', '024', '508'],
  'w1750-qing': ['156', '496', '158'],
  'w1750-ma': ['504'],
  // 1550 Renaissance
  'w1550-saadi': ['504'],
  'w1550-saf': ['364', '031', '051', '004'],
  // 1200 Middle Ages
  'w1200-khmer': ['116', '418', '764'],
};

// Optional extra clipping restriction for huge country sets (like USA Alaska or USSR) — keeps all real coastlines!
const WORLD_ERA_BBOX_CLIP = {
  'w1950-usa': [-179, 18, -66, 72],
  'w1900-uk': [-142, -48, 179, 75],
  'w1900-ott': [18, 12, 52, 46],
};

function bundleModule(entryPath, cacheName) {
  const outfile = join(root, 'node_modules/.cache', cacheName);
  return build({
    entryPoints: [entryPath],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile,
    alias: { '@': join(root, 'src') },
    logLevel: 'silent',
  }).then(() => import('file:///' + outfile.replace(/\\/g, '/') + `?t=${Date.now()}`));
}

const chronoMod = await bundleModule(join(root, 'src/data/worldChronology.ts'), 'clip-chrono.mjs');
const worldsMod = await bundleModule(join(root, 'src/data/moroccoWorld.ts'), 'clip-worlds.mjs');

// 2. Build clipped WORLD_ERA_SNAPSHOTS -> public/assets/geo/clipped/world-eras.json
const worldErasOut = {};
for (const snap of chronoMod.WORLD_ERA_SNAPSHOTS) {
  if (snap.id === 'present') {
    worldErasOut[snap.id] = { type: 'FeatureCollection', features: [] };
    continue;
  }
  const features = [];
  for (const realm of snap.realms) {
    let polys = [];
    const overrideIds = WORLD_ERA_COUNTRY_OVERRIDES[realm.id];
    if (overrideIds) {
      polys = unionCountryIds(overrideIds, 0.015);
      // Clip huge global realms if a geographic bbox is specified (keeps coastlines crisp)
      const clipBox = WORLD_ERA_BBOX_CLIP[realm.id];
      if (clipBox && realm.id === 'w1900-ott') {
        const boxRing = [[clipBox[0], clipBox[1]], [clipBox[2], clipBox[1]], [clipBox[2], clipBox[3]], [clipBox[0], clipBox[3]], [clipBox[0], clipBox[1]]];
        polys = polys.flatMap((p) => {
          try {
            const res = polygonClipping.intersection([p], [[boxRing]]);
            return res.map((x) => roundPoly(x, 0.015)).filter(Boolean);
          } catch { return [p]; }
        });
      }
      // Keep southern border of 1950 PRC / 1900 FR clean via existing land geometry
      // For w1950-usa, skip distant Pacific islands below 18°N
      if (realm.id === 'w1950-usa') {
        polys = polys.filter((p) => bboxOfRing(p[0])[3] >= 18 && bboxOfRing(p[0])[0] <= -65);
      }
    } else {
      polys = clipRingsToMultiPoly(realm.polygons, 0.015);
    }

    if (polys.length > 0) {
      features.push({
        type: 'Feature',
        properties: {
          id: realm.id,
          fill: realm.fill,
          border: realm.border,
          name: realm.name.es,
        },
        geometry: {
          type: 'MultiPolygon',
          coordinates: polys,
        },
      });
    }
  }
  worldErasOut[snap.id] = { type: 'FeatureCollection', features };
}
const erasPath = join(outDir, 'world-eras.json');
writeFileSync(erasPath, JSON.stringify(worldErasOut));
for (const [eid, fc] of Object.entries(worldErasOut)) {
  const epPath = join(outDir, `era-${eid}.json`);
  writeFileSync(epPath, JSON.stringify(fc));
}
console.log(`Wrote world-eras.json (${Math.round(readFileSync(erasPath).length / 1024)} KB) + ${Object.keys(worldErasOut).length} individual era-*.json files`);

// 3. Build clipped files for all 9 HISTORICAL_WORLDS -> public/assets/geo/clipped/world-<id>.json
for (const worldId of worldsMod.HISTORICAL_WORLD_ORDER) {
  const meta = worldsMod.HISTORICAL_WORLDS[worldId];
  const worldOut = {};
  for (const ep of meta.epochs) {
    const primaryPolys = clipRingsToMultiPoly(ep.romanPolygons || [], 0.006);
    const secondaryPolys = clipRingsToMultiPoly(ep.easternRomanPolygons || [], 0.006);
    const territories = [];
    if (primaryPolys.length) {
      territories.push({
        type: 'Feature',
        properties: {
          kind: worldId === 'roma' ? 'roman' : 'primary',
          fill: worldId === 'roma' ? '#A62B3E' : meta.accent,
          line: worldId === 'marruecos' ? '#D8B268' : (worldId === 'roma' ? '#F29DA8' : meta.accentBorder),
          extrudeHeight: 28000,
        },
        geometry: { type: 'MultiPolygon', coordinates: primaryPolys },
      });
    }
    if (secondaryPolys.length) {
      territories.push({
        type: 'Feature',
        properties: {
          kind: worldId === 'roma' ? 'eastern' : 'extension',
          fill: worldId === 'roma' ? '#B88A32' : meta.accentHover,
          line: worldId === 'roma' ? '#F5DE93' : '#E8CC6E',
          extrudeHeight: 18000,
        },
        geometry: { type: 'MultiPolygon', coordinates: secondaryPolys },
      });
    }

    const contemp = [];
    for (const p of ep.contemporaries || []) {
      const cPolys = clipRingsToMultiPoly(p.polygons || [], 0.008);
      if (cPolys.length) {
        contemp.push({
          type: 'Feature',
          properties: {
            powerId: p.id,
            latinLabel: p.latinLabel,
            fill: p.color,
            line: p.borderColor,
          },
          geometry: { type: 'MultiPolygon', coordinates: cPolys },
        });
      }
    }

    worldOut[ep.id] = {
      territories: { type: 'FeatureCollection', features: territories },
      contemporaries: { type: 'FeatureCollection', features: contemp },
    };
  }
  const wp = join(outDir, `world-${worldId}.json`);
  writeFileSync(wp, JSON.stringify(worldOut));
  console.log(`Wrote world-${worldId}.json (${meta.epochs.length} epochs, ${Math.round(readFileSync(wp).length / 1024)} KB)`);
}

console.log('Done clipping all historical worlds & eras to Natural Earth 50m coastlines.');

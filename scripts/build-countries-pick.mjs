#!/usr/bin/env node
/**
 * Exports simplified country polygons from Natural Earth 50m (`world-atlas/countries-50m.json`)
 * into `public/assets/geo/world-countries-pick.json` for:
 *   1. Instant click-to-select country highlighting + Country Pet Palette on Globe 360°
 *   2. Exact spherical true-size drag comparison inside the GEO tab
 *
 * Morocco (ISO 504) seamlessly unifies Western Sahara (732) into a single Moroccan feature (`MA`).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { feature } from 'topojson-client';
import polygonClipping from 'polygon-clipping';

const root = fileURLToPath(new URL('..', import.meta.url));
const outPath = join(root, 'public/assets/geo/world-countries-pick.json');
mkdirSync(join(root, 'public/assets/geo'), { recursive: true });

// Numeric ISO 3166-1 -> alpha-2 + continent map (covers every country cleanly)
const ISO_INFO = {
  '004': ['AF', 'Asia'], '008': ['AL', 'Europa'], '012': ['DZ', 'África'], '020': ['AD', 'Europa'],
  '024': ['AO', 'África'], '031': ['AZ', 'Asia'], '032': ['AR', 'América'], '036': ['AU', 'Oceanía'],
  '040': ['AT', 'Europa'], '044': ['BS', 'América'], '048': ['BH', 'Asia'], '050': ['BD', 'Asia'],
  '051': ['AM', 'Asia'], '056': ['BE', 'Europa'], '064': ['BT', 'Asia'], '068': ['BO', 'América'],
  '070': ['BA', 'Europa'], '072': ['BW', 'África'], '076': ['BR', 'América'], '084': ['BZ', 'América'],
  '090': ['SB', 'Oceanía'], '096': ['BN', 'Asia'], '100': ['BG', 'Europa'], '104': ['MM', 'Asia'],
  '108': ['BI', 'África'], '112': ['BY', 'Europa'], '116': ['KH', 'Asia'], '120': ['CM', 'África'],
  '124': ['CA', 'América'], '132': ['CV', 'África'], '140': ['CF', 'África'], '144': ['LK', 'Asia'],
  '148': ['TD', 'África'], '152': ['CL', 'América'], '156': ['CN', 'Asia'], '158': ['TW', 'Asia'],
  '170': ['CO', 'América'], '174': ['KM', 'África'], '178': ['CG', 'África'], '180': ['CD', 'África'],
  '188': ['CR', 'América'], '191': ['HR', 'Europa'], '192': ['CU', 'América'], '196': ['CY', 'Europa'],
  '203': ['CZ', 'Europa'], '204': ['BJ', 'África'], '208': ['DK', 'Europa'], '214': ['DO', 'América'],
  '218': ['EC', 'América'], '222': ['SV', 'América'], '226': ['GQ', 'África'], '231': ['ET', 'África'],
  '232': ['ER', 'África'], '233': ['EE', 'Europa'], '242': ['FJ', 'Oceanía'], '246': ['FI', 'Europa'],
  '250': ['FR', 'Europa'], '262': ['DJ', 'África'], '266': ['GA', 'África'], '268': ['GE', 'Asia'],
  '270': ['GM', 'África'], '275': ['PS', 'Asia'], '276': ['DE', 'Europa'], '288': ['GH', 'África'],
  '300': ['GR', 'Europa'], '304': ['GL', 'América'], '320': ['GT', 'América'], '324': ['GN', 'África'],
  '328': ['GY', 'América'], '332': ['HT', 'América'], '340': ['HN', 'América'], '348': ['HU', 'Europa'],
  '352': ['IS', 'Europa'], '356': ['IN', 'Asia'], '360': ['ID', 'Asia'], '364': ['IR', 'Asia'],
  '368': ['IQ', 'Asia'], '372': ['IE', 'Europa'], '376': ['IL', 'Asia'], '380': ['IT', 'Europa'],
  '384': ['CI', 'África'], '388': ['JM', 'América'], '392': ['JP', 'Asia'], '398': ['KZ', 'Asia'],
  '400': ['JO', 'Asia'], '404': ['KE', 'África'], '408': ['KP', 'Asia'], '410': ['KR', 'Asia'],
  '414': ['KW', 'Asia'], '417': ['KG', 'Asia'], '418': ['LA', 'Asia'], '422': ['LB', 'Asia'],
  '426': ['LS', 'África'], '428': ['LV', 'Europa'], '430': ['LR', 'África'], '434': ['LY', 'África'],
  '440': ['LT', 'Europa'], '442': ['LU', 'Europa'], '450': ['MG', 'África'], '454': ['MW', 'África'],
  '458': ['MY', 'Asia'], '466': ['ML', 'África'], '470': ['MT', 'Europa'], '478': ['MR', 'África'],
  '480': ['MU', 'África'], '484': ['MX', 'América'], '496': ['MN', 'Asia'], '498': ['MD', 'Europa'],
  '499': ['ME', 'Europa'], '504': ['MA', 'África'], '508': ['MZ', 'África'], '512': ['OM', 'Asia'],
  '516': ['NA', 'África'], '524': ['NP', 'Asia'], '528': ['NL', 'Europa'], '540': ['NC', 'Oceanía'],
  '554': ['NZ', 'Oceanía'], '558': ['NI', 'América'], '562': ['NE', 'África'], '566': ['NG', 'África'],
  '578': ['NO', 'Europa'], '586': ['PK', 'Asia'], '591': ['PA', 'América'], '598': ['PG', 'Oceanía'],
  '600': ['PY', 'América'], '604': ['PE', 'América'], '608': ['PH', 'Asia'], '616': ['PL', 'Europa'],
  '620': ['PT', 'Europa'], '624': ['GW', 'África'], '626': ['TL', 'Asia'], '630': ['PR', 'América'],
  '634': ['QA', 'Asia'], '642': ['RO', 'Europa'], '643': ['RU', 'Europa / Asia'], '646': ['RW', 'África'],
  '682': ['SA', 'Asia'], '686': ['SN', 'África'], '688': ['RS', 'Europa'], '694': ['SL', 'África'],
  '702': ['SG', 'Asia'], '703': ['SK', 'Europa'], '704': ['VN', 'Asia'], '705': ['SI', 'Europa'],
  '706': ['SO', 'África'], '710': ['ZA', 'África'], '716': ['ZW', 'África'], '724': ['ES', 'Europa'],
  '728': ['SS', 'África'], '729': ['SD', 'África'], '732': ['MA', 'África'], // Western Sahara unified into Morocco!
  '740': ['SR', 'América'], '748': ['SZ', 'África'], '752': ['SE', 'Europa'], '756': ['CH', 'Europa'],
  '760': ['SY', 'Asia'], '762': ['TJ', 'Asia'], '764': ['TH', 'Asia'], '768': ['TG', 'África'],
  '780': ['TT', 'América'], '784': ['AE', 'Asia'], '788': ['TN', 'África'], '792': ['TR', 'Asia / Europa'],
  '795': ['TM', 'Asia'], '800': ['UG', 'África'], '804': ['UA', 'Europa'], '807': ['MK', 'Europa'],
  '818': ['EG', 'África'], '826': ['GB', 'Europa'], '834': ['TZ', 'África'], '840': ['US', 'América'],
  '854': ['BF', 'África'], '858': ['UY', 'América'], '860': ['UZ', 'Asia'], '862': ['VE', 'América'],
  '887': ['YE', 'Asia'], '894': ['ZM', 'África'],
};

const topo = JSON.parse(readFileSync(join(root, 'node_modules/world-atlas/countries-50m.json'), 'utf8'));
const countries = feature(topo, topo.objects.countries);

const r2 = (n) => Math.round(n * 100) / 100;
function thinRing(ring, minStepDeg = 0.22) {
  if (ring.length <= 16) return ring.map(([x, y]) => [r2(x), r2(y)]);
  const out = [[r2(ring[0][0]), r2(ring[0][1])]];
  let last = ring[0];
  for (let i = 1; i < ring.length - 1; i++) {
    const pt = ring[i];
    if (Math.hypot(pt[0] - last[0], pt[1] - last[1]) >= minStepDeg) {
      out.push([r2(pt[0]), r2(pt[1])]);
      last = pt;
    }
  }
  out.push(out[0]);
  return out.length >= 4 ? out : ring.slice(0, 4).map(([x, y]) => [r2(x), r2(y)]);
}

function getPolys(geom) {
  if (!geom) return [];
  return geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
}

function approxBboxArea(ring) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of ring) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  return (maxX - minX) * (maxY - minY);
}

// Compute Morocco (504) unified with Western Sahara (732)
const maFeat = countries.features.find((f) => String(f.id).padStart(3, '0') === '504');
const wsFeat = countries.features.find((f) => String(f.id).padStart(3, '0') === '732');
let maUnifiedPolys = [...getPolys(maFeat?.geometry), ...getPolys(wsFeat?.geometry)];
try {
  maUnifiedPolys = polygonClipping.union(getPolys(maFeat.geometry), getPolys(wsFeat.geometry));
} catch {
  // keep combined multi-polygon if topological union throws
}

const outFeatures = [];
for (const f of countries.features) {
  const numId = String(f.id ?? '').padStart(3, '0');
  if (numId === '732' || numId === '010') continue; // 732 merged into MA; skip Antarctica
  const info = ISO_INFO[numId];
  const nameEn = f.properties?.name ?? '';
  if (!info && !nameEn) continue;

  let polys = numId === '504' ? maUnifiedPolys : getPolys(f.geometry);
  // Keep mainland + notable islands, drop tiny specks < 0.02 deg^2 to keep JSON fast
  const simplified = [];
  for (const poly of polys) {
    if (poly[0] && approxBboxArea(poly[0]) < 0.02 && polys.length > 1) continue;
    const outer = thinRing(poly[0], 0.24);
    if (outer.length >= 4) simplified.push([outer]);
  }
  if (simplified.length === 0 && polys[0]) {
    simplified.push([thinRing(polys[0][0], 0.08)]);
  }
  if (simplified.length === 0) continue;

  // Approximate centroid (largest ring bbox center)
  let best = simplified[0][0], bestA = -1;
  for (const p of simplified) {
    const a = approxBboxArea(p[0]);
    if (a > bestA) { bestA = a; best = p[0]; }
  }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of best) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }

  outFeatures.push({
    type: 'Feature',
    properties: {
      iso: info ? info[0] : numId,
      name: numId === '504' ? 'Morocco' : nameEn,
      continent: info ? info[1] : '—',
      cLng: r2((minX + maxX) / 2),
      cLat: r2((minY + maxY) / 2),
    },
    geometry: {
      type: 'MultiPolygon',
      coordinates: simplified,
    },
  });
}

const fc = { type: 'FeatureCollection', features: outFeatures };
const json = JSON.stringify(fc);
writeFileSync(outPath, json, 'utf8');
console.log(`Wrote world-countries-pick.json: ${outFeatures.length} countries (MA+Western Sahara unified), ${Math.round(json.length / 1024)} KB`);

#!/usr/bin/env node
/**
 * V5 Registry Gate:
 * Validates every entry in src/data/v5OfflinedIndex.json has:
 * - unique id (qid), author(s), verified license (CC-BY-4.0 / CC0 / MIT),
 *   bytes > 0 and file exists in public/, qualityTier, finite lat/lng,
 *   and zero external 3D/Sketchfab URLs in modelPath/previewPath.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const idxPath = path.join(ROOT, 'src', 'data', 'v5OfflinedIndex.json');
if (!fs.existsSync(idxPath)) {
  console.error('FAIL  missing src/data/v5OfflinedIndex.json');
  process.exit(1);
}
const data = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
const seen = new Set();
let failures = 0;
const fail = (msg) => {
  console.log(`FAIL  ${msg}`);
  failures++;
};

const ALLOWED_LIC = /^(CC-BY-4\.0|CC0-1\.0|CC0|MIT)$/;
let totalModelBytes = 0;
let missingFiles = 0;
let protectedCount = 0;

for (const item of data.items) {
  if (!item.qid || seen.has(item.qid)) fail(`duplicate/missing qid: ${item.qid}`);
  seen.add(item.qid);
  if (!Array.isArray(item.authors) || item.authors.length === 0) fail(`${item.qid}: missing authors`);
  if (!ALLOWED_LIC.test(item.license)) fail(`${item.qid}: invalid license ${item.license}`);
  if (typeof item.lat !== 'number' || !Number.isFinite(item.lat) || typeof item.lng !== 'number' || !Number.isFinite(item.lng)) {
    fail(`${item.qid}: invalid coords`);
  }
  if (!item.qualityTier) fail(`${item.qid}: missing qualityTier`);
  if (/^https?:|sketchfab/i.test(item.modelPath)) fail(`${item.qid}: external URL in modelPath`);
  const fullModel = path.join(ROOT, 'public', item.modelPath);
  if (!fs.existsSync(fullModel)) {
    missingFiles++;
    fail(`${item.qid}: missing model ${item.modelPath}`);
  } else {
    totalModelBytes += fs.statSync(fullModel).size;
  }
  if (item.previewPath) {
    if (/^https?:|sketchfab/i.test(item.previewPath)) fail(`${item.qid}: external URL in previewPath`);
    if (!fs.existsSync(path.join(ROOT, 'public', item.previewPath))) {
      missingFiles++;
      fail(`${item.qid}: missing preview ${item.previewPath}`);
    }
  }
  if (item.rightsStatus === 'protected') protectedCount++;
}

// Verify local Draco decoder exists
for (const f of ['draco_decoder.js', 'draco_decoder.wasm', 'draco_wasm_wrapper.js']) {
  if (!fs.existsSync(path.join(ROOT, 'public', 'assets', 'v5', 'draco', f))) {
    fail(`missing local Draco decoder file: ${f}`);
  }
}

// Verify placeforge tool installed locally
if (!fs.existsSync(path.join(ROOT, 'tools', 'placeforge', 'LICENSE'))) {
  fail('missing tools/placeforge/LICENSE');
}

// Verify pending holds are NOT present in public/assets/v5/cities/
const citiesDir = path.join(ROOT, 'public', 'assets', 'v5', 'cities');
for (const forbidden of ['athens', 'sagrada', 'constantinople', 'babylon', 'chronoscape', 'giza', 'tajmahal']) {
  if (fs.existsSync(path.join(citiesDir, forbidden))) {
    fail(`pending/unverified asset must NOT be in public/assets/v5/cities/${forbidden}`);
  }
}

// Evaluate the same static TypeScript registries that Vite ships, without a second manifest.
const ts = (await import('typescript')).default;
const loadRegistry = (file, deps = {}) => {
  const source = fs.readFileSync(path.join(ROOT, 'src/data', file), 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const result = {};
  Function('exports', 'require', js.outputText)(result, name => deps[name]);
  return result;
};
const { V5_WALKABLE_CITIES: cities, V5_CURRENT_CITIES: modern, V5_ANCIENT_MODERN_PAIRS: pairs } =
  loadRegistry('v5Data.ts', { './v51Cities': loadRegistry('v51Cities.ts') });
const cityIds = ['edinburgh', 'bolivia', 'alexandria', 'kowloon-1989', 'manhattan', 'forbidden-city'];
for (const id of cityIds) {
  const city = cities.find(c => c.id === id);
  const dir = id === 'kowloon-1989' ? 'kowloon' : id;
  const root = path.join(citiesDir, dir);
  if (!city || cities.filter(c => c.id === id).length !== 1 || !city.ready || !city.author ||
    !['alta','media','ligera'].includes(city.qualityTier) || !city.license.includes('MIT') ||
    city.licenseStatus !== 'verified' || !Number.isFinite(city.lat + city.lng) ||
    Math.abs(city.lat) > 90 || Math.abs(city.lng) > 180 ||
    city.bundleUrl !== 'assets/v5/cities/' + dir + '/index.html' || !fs.existsSync(path.join(root, 'index.html'))) {
    fail('Invalid city registration: ' + id);
    continue;
  }
  if (modern.includes(city) === ['alexandria', 'kowloon-1989'].includes(id)) fail(id + ' in wrong epoch');
  const files = fs.readdirSync(root, { recursive: true, withFileTypes: true }).filter(f => f.isFile());
  const bytes = files.reduce((total, f) => total + fs.statSync(path.join(f.parentPath, f.name)).size, 0);
  if (bytes !== city.bytes || files.some(f => /\.(mp4|zip)$/i.test(f.name))) fail(id + ' unexpected package contents or bytes ' + bytes);
  if (['edinburgh','bolivia'].includes(id) && !city.license.includes('CC BY 4.0')) fail(id + ' media attribution');
  console.log('city ', id, bytes, city.qualityTier, city.license);
}
for (const p of pairs) {
  for (const img of [p.ancientPreview, p.modernPreview]) {
    if (!img?.startsWith('assets/') || !fs.existsSync(path.join(ROOT,'public',img))) fail('Missing preview ' + p.id + ' ' + img);
  }
  if (p.offlinedQid && !seen.has(p.offlinedQid)) fail('Unknown model ' + p.offlinedQid);
}
const links = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/v51Links.json'), 'utf8'));
for (const m of data.items) {
  if (m.harqHas3D && (m.relatedOnly || !links[m.harqWorkId]?.studio)) fail('False studio ' + m.qid);
  if (m.harqWorkId && !m.relatedOnly && links[m.harqWorkId]?.qid !== m.qid) fail('Broken work link ' + m.qid);
}

if (failures === 0) {
  console.log(`ok    V5 registry gate passed: ${data.items.length} GLBs (${(totalModelBytes / 1048576).toFixed(2)} MB), ${data.conflictsCount} HARQ links (${data.conflictsWith3D} with 3D comparator), ${protectedCount} protected tagged, 0 missing, 0 external URLs`);
} else {
  console.error(`V5 registry gate failed with ${failures} issue(s)`);
  process.exit(1);
}

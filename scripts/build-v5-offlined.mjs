#!/usr/bin/env node
/**
 * Compress all 173 OfflinedLandmarks3D CC-BY-4.0 GLBs using Draco
 * (@gltf-transform/cli) and copy previews + local Three.js Draco decoder.
 * NEVER touches existing HARQ 3D assets.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const RAW_DIR = process.argv[2] || 'C:/Users/user/.gemini/antigravity/brain/ee8c9acb-ce07-4f6c-87ce-cadb9bd382fa/scratch/offlined_raw';
const OUT_BASE = path.join(ROOT, 'public', 'assets', 'v5', 'offlined');
const MODELS_OUT = path.join(OUT_BASE, 'models');
const PREVIEWS_OUT = path.join(OUT_BASE, 'previews');
const DRACO_OUT = path.join(ROOT, 'public', 'assets', 'v5', 'draco');
const STATS_OUT = path.join(ROOT, 'actualizacion', 'v5-offlined-stats.json');

fs.mkdirSync(MODELS_OUT, { recursive: true });
fs.mkdirSync(PREVIEWS_OUT, { recursive: true });
fs.mkdirSync(DRACO_OUT, { recursive: true });

// 1. Copy local Three.js Draco decoder (100% offline, zero CDN)
const dracoSrc = path.join(ROOT, 'node_modules', 'three', 'examples', 'jsm', 'libs', 'draco', 'gltf');
for (const f of ['draco_decoder.js', 'draco_decoder.wasm', 'draco_wasm_wrapper.js']) {
  const src = path.join(dracoSrc, f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(DRACO_OUT, f));
}

const qids = fs
  .readdirSync(RAW_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join(RAW_DIR, d.name, 'model.glb')))
  .map((d) => d.name)
  .sort();

console.log(`Found ${qids.length} OfflinedLandmarks3D models to process...`);

function runDraco(inFile, outFile) {
  return new Promise((resolve) => {
    const isWin = process.platform === 'win32';
    const cmd = isWin ? 'cmd.exe' : 'npx';
    const args = isWin
      ? ['/c', 'npx', '--yes', '@gltf-transform/cli', 'draco', inFile, outFile]
      : ['--yes', '@gltf-transform/cli', 'draco', inFile, outFile];
    const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => (err += d.toString()));
    p.on('close', (code) => resolve({ ok: code === 0 && fs.existsSync(outFile), err: err.slice(-300) }));
  });
}

// Resolve npx-cached @gltf-transform/cli binary once to avoid npx overhead x173
function resolveCli() {
  const cacheDir = path.join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx');
  if (fs.existsSync(cacheDir)) {
    for (const d of fs.readdirSync(cacheDir)) {
      const bin = path.join(cacheDir, d, 'node_modules', '@gltf-transform', 'cli', 'bin', 'cli.js');
      if (fs.existsSync(bin)) return bin;
    }
  }
  return null;
}

const cliJs = resolveCli();
console.log('Using @gltf-transform/cli:', cliJs ?? 'npx fallback');

function compressOne(inFile, outFile) {
  if (!cliJs) return runDraco(inFile, outFile);
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [cliJs, 'draco', inFile, outFile], { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => (err += d.toString()));
    p.on('close', (code) => resolve({ ok: code === 0 && fs.existsSync(outFile), err: err.slice(-300) }));
  });
}

const results = [];
let idx = 0;
let okCount = 0;
let failCount = 0;
const CONCURRENCY = 6;

async function worker() {
  while (idx < qids.length) {
    const myIdx = idx++;
    const qid = qids[myIdx];
    const dir = path.join(RAW_DIR, qid);
    const inGlb = path.join(dir, 'model.glb');
    const outGlb = path.join(MODELS_OUT, `${qid}.glb`);
    const inPrev = path.join(dir, 'preview.jpg');
    const outPrev = path.join(PREVIEWS_OUT, `${qid}.jpg`);
    const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));

    const origBytes = fs.statSync(inGlb).size;
    let previewBytes = 0;
    if (fs.existsSync(inPrev)) {
      fs.copyFileSync(inPrev, outPrev);
      previewBytes = fs.statSync(outPrev).size;
    }

    let compBytes = origBytes;
    let compressed = false;
    if (fs.existsSync(outGlb) && fs.statSync(outGlb).size > 500) {
      compBytes = fs.statSync(outGlb).size;
      compressed = true;
    } else {
      const res = await compressOne(inGlb, outGlb);
      if (res.ok) {
        compBytes = fs.statSync(outGlb).size;
        if (compBytes >= origBytes) {
          fs.copyFileSync(inGlb, outGlb);
          compBytes = origBytes;
        } else {
          compressed = true;
        }
      } else {
        // Fallback: copy raw so no model is ever lost
        fs.copyFileSync(inGlb, outGlb);
        compBytes = origBytes;
        failCount++;
        console.warn(`WARN draco fallback for ${qid}: ${res.err}`);
      }
    }
    okCount++;
    if (okCount % 25 === 0 || okCount === qids.length) {
      console.log(`Progress: ${okCount}/${qids.length} (${failCount} raw fallbacks)`);
    }
    results.push({
      qid,
      name: meta.name,
      lat: meta.position?.lat ?? null,
      lng: meta.position?.lon ?? meta.position?.lng ?? null,
      heading: typeof meta.heading === 'number' ? meta.heading : 0,
      triangles: typeof meta.triangles === 'number' ? meta.triangles : 0,
      license: meta.license ?? 'CC-BY-4.0',
      rightsStatus: meta.rights?.status ?? 'public_domain',
      rightsBuilt: meta.rights?.built ?? null,
      rightsNote: meta.rights?.note ?? '',
      authors: Array.isArray(meta.authors) ? meta.authors.map((a) => (typeof a === 'string' ? a : a.name)).filter(Boolean) : [],
      sourcesCount: Array.isArray(meta.sources) ? meta.sources.length : 0,
      sourcesTitles: Array.isArray(meta.sources) ? meta.sources.slice(0, 6).map((s) => (typeof s === 'string' ? s : s.title)).filter(Boolean) : [],
      notes: typeof meta.notes === 'string' ? meta.notes.slice(0, 400) : '',
      origBytes,
      bytes: compBytes,
      compressed,
      previewBytes,
      modelPath: `assets/v5/offlined/models/${qid}.glb`,
      previewPath: previewBytes > 0 ? `assets/v5/offlined/previews/${qid}.jpg` : null,
    });
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
results.sort((a, b) => a.qid.localeCompare(b.qid));

const totalOrig = results.reduce((s, r) => s + r.origBytes, 0);
const totalComp = results.reduce((s, r) => s + r.bytes, 0);
const totalPrev = results.reduce((s, r) => s + r.previewBytes, 0);

fs.writeFileSync(
  STATS_OUT,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      source: 'OfflinedLandmarks3D (MIT code / CC-BY-4.0 models by Álvaro C. Chulvi & contributors)',
      count: results.length,
      fallbacks: failCount,
      origMB: Number((totalOrig / 1048576).toFixed(2)),
      compressedMB: Number((totalComp / 1048576).toFixed(2)),
      previewsMB: Number((totalPrev / 1048576).toFixed(2)),
      ratio: Number((totalOrig / Math.max(1, totalComp)).toFixed(2)),
      items: results,
    },
    null,
    2,
  ),
);

console.log(
  `DONE: ${results.length} GLBs | ${(totalOrig / 1048576).toFixed(2)} MB -> ${(totalComp / 1048576).toFixed(2)} MB (${(totalOrig / totalComp).toFixed(2)}x) + ${(totalPrev / 1048576).toFixed(2)} MB previews`,
);

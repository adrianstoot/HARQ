#!/usr/bin/env node
/**
 * Build slimmed Manhattan Island models (drops 148 MB xmas/ and 76 MB docs/),
 * compresses landmarks/cars/people GLBs with Draco + WebP 512px via @gltf-transform/cli,
 * and copies city.json, island/*.json, trees/*, LICENSE, ASSETS.md and local Draco decoder.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const SRC = 'C:/Users/user/.gemini/antigravity/brain/ee8c9acb-ce07-4f6c-87ce-cadb9bd382fa/scratch/cities_raw/manhattan';
const OUT = path.join(ROOT, 'public', 'assets', 'v5', 'cities', 'manhattan');

fs.mkdirSync(OUT, { recursive: true });
for (const f of ['LICENSE', 'ASSETS.md']) {
  const s = path.join(SRC, f);
  if (fs.existsSync(s)) fs.copyFileSync(s, path.join(OUT, f));
}

// Copy city.json & island/
fs.copyFileSync(path.join(SRC, 'public', 'city.json'), path.join(OUT, 'city.json'));
const islandOut = path.join(OUT, 'island');
fs.mkdirSync(islandOut, { recursive: true });
for (const f of fs.readdirSync(path.join(SRC, 'public', 'island'))) {
  fs.copyFileSync(path.join(SRC, 'public', 'island', f), path.join(islandOut, f));
}

// Copy local Draco decoder into assets/draco/ (matches web-models.js path)
const dracoSrc = path.join(ROOT, 'public', 'assets', 'v5', 'draco');
const dracoOut = path.join(OUT, 'assets', 'draco');
fs.mkdirSync(dracoOut, { recursive: true });
for (const f of ['draco_decoder.js', 'draco_decoder.wasm', 'draco_wasm_wrapper.js']) {
  fs.copyFileSync(path.join(dracoSrc, f), path.join(dracoOut, f));
}

// Copy non-GLB files in models/trees
const modelsSrc = path.join(SRC, 'public', 'models');
const modelsOut = path.join(OUT, 'models');
const jobs = [];
for (const sub of ['landmarks', 'cars', 'people', 'trees']) {
  const sDir = path.join(modelsSrc, sub);
  const oDir = path.join(modelsOut, sub);
  if (!fs.existsSync(sDir)) continue;
  fs.mkdirSync(oDir, { recursive: true });
  for (const f of fs.readdirSync(sDir)) {
    const sp = path.join(sDir, f);
    const op = path.join(oDir, f);
    if (!fs.statSync(sp).isFile()) continue;
    if (f.endsWith('.glb')) {
      jobs.push({ sp, op, sub, f });
    } else {
      fs.copyFileSync(sp, op);
    }
  }
}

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
let idx = 0;
let done = 0;
let origTotal = 0;
let optTotal = 0;
let fallbacks = 0;

function runOne(j) {
  return new Promise((resolve) => {
    const orig = fs.statSync(j.sp).size;
    origTotal += orig;
    if (fs.existsSync(j.op) && fs.statSync(j.op).size > 200) {
      optTotal += fs.statSync(j.op).size;
      return resolve();
    }
    if (!cliJs) {
      fs.copyFileSync(j.sp, j.op);
      optTotal += orig;
      fallbacks++;
      return resolve();
    }
    const p = spawn(
      process.execPath,
      [cliJs, 'optimize', j.sp, j.op, '--compress', 'draco', '--texture-compress', 'webp', '--texture-size', '512', '--no-simplify'],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    p.on('close', (code) => {
      if (code === 0 && fs.existsSync(j.op)) {
        const osz = fs.statSync(j.op).size;
        if (osz >= orig) {
          fs.copyFileSync(j.sp, j.op);
          optTotal += orig;
        } else {
          optTotal += osz;
        }
      } else {
        fs.copyFileSync(j.sp, j.op);
        optTotal += orig;
        fallbacks++;
      }
      resolve();
    });
  });
}

async function worker() {
  while (idx < jobs.length) {
    const j = jobs[idx++];
    await runOne(j);
    done++;
    if (done % 25 === 0 || done === jobs.length) {
      console.log(`Manhattan GLBs: ${done}/${jobs.length} (${fallbacks} raw fallbacks)`);
    }
  }
}

await Promise.all(Array.from({ length: 6 }, () => worker()));
console.log(
  `DONE Manhattan GLBs: ${jobs.length} files | ${(origTotal / 1048576).toFixed(2)} MB -> ${(optTotal / 1048576).toFixed(2)} MB (${(origTotal / Math.max(1, optTotal)).toFixed(2)}x)`,
);

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function sumDir(dir) {
  let bytes = 0;
  let files = 0;
  if (!fs.existsSync(dir)) return { bytes, files };
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      const sub = sumDir(p);
      bytes += sub.bytes;
      files += sub.files;
    } else {
      bytes += fs.statSync(p).size;
      files += 1;
    }
  }
  return { bytes, files };
}

const pub = sumDir(path.join(ROOT, 'public'));
const pubMB = pub.bytes / 1048576;
console.log(`public/ total: ${pubMB.toFixed(2)} MB (${pub.files} files) — GitHub Pages budget 1024 MB`);
if (pubMB > 800) {
  console.log(`warn  public/ exceeds 800 MB soft budget (${pubMB.toFixed(2)} MB) — plan Cloudflare R2 offload for heavy 3D binaries`);
} else {
  console.log('ok    public/ within 800 MB soft budget');
}

const distAssets = path.join(ROOT, 'dist', 'assets');
if (!fs.existsSync(distAssets)) {
  console.log('info  dist/assets not built yet — run npm run build first');
  process.exit(0);
}

const chunks = fs
  .readdirSync(distAssets)
  .filter((f) => /\.(js|css)$/.test(f))
  .map((f) => ({ name: f, kb: fs.statSync(path.join(distAssets, f)).size / 1024 }))
  .sort((a, b) => b.kb - a.kb)
  .slice(0, 12);

console.log('\nTop 12 JS/CSS chunks in dist/assets/:');
for (const c of chunks) {
  const flag = c.name.endsWith('.js') && c.kb > 1800
    ? ' [WARN >1.8MB]'
    : /^atlas-.*\.js$/.test(c.name) && c.kb > 1700
      ? ' [WARN atlas >1.7MB]'
      : '';
  console.log(`  ${c.kb.toFixed(2).padStart(9)} KB  ${c.name}${flag}`);
}

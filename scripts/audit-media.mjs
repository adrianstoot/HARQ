import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ASSETS_DIR = path.join(ROOT, 'public', 'assets');
const OUT_DIR = path.join(ROOT, 'actualizacion');
fs.mkdirSync(OUT_DIR, { recursive: true });

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function parsePng(buf) {
  if (buf.length < 24 || buf[0] !== 0x89 || buf[1] !== 0x50) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function parseJpeg(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i += 1; continue; }
    const marker = buf[i + 1];
    if (marker === 0xd8 || marker === 0xd9) { i += 2; continue; }
    if (i + 4 > buf.length) break;
    const len = buf.readUInt16BE(i + 2);
    if (len < 2) break;
    const isSof = (marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf);
    if (isSof && i + 9 <= buf.length) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

function parseWebp(buf) {
  if (buf.length < 30 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width: w, height: h };
  }
  if (chunk === 'VP8L' && buf.length >= 25) {
    const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24];
    const w = 1 + (((b1 & 0x3f) << 8) | b0);
    const h = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
    return { width: w, height: h };
  }
  if (chunk === 'VP8 ' && buf.length >= 30) {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  return null;
}

function getDimensions(filePath, ext) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const stat = fs.fstatSync(fd);
    const readLen = Math.min(stat.size, 65536);
    const buf = Buffer.allocUnsafe(readLen);
    fs.readSync(fd, buf, 0, readLen, 0);
    fs.closeSync(fd);
    if (ext === '.png') return parsePng(buf);
    if (ext === '.jpg' || ext === '.jpeg') return parseJpeg(buf);
    if (ext === '.webp') return parseWebp(buf);
    return null;
  } catch {
    return null;
  }
}

const srcFiles = walk(path.join(ROOT, 'src')).filter((f) => /\.(ts|tsx|json|js|mjs|css)$/.test(f) && !f.includes(`${path.sep}builder${path.sep}`));
const srcCorpus = srcFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

const imgFiles = walk(ASSETS_DIR).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
const records = [];
const counts = { total: 0, referenced: 0, unreferenced: 0, ok: 0, 'low-res': 0, 'tiny-file': 0, heavy: 0, 'extreme-aspect': 0, unknown: 0 };

for (const f of imgFiles) {
  const rel = path.relative(path.join(ROOT, 'public'), f).replace(/\\/g, '/');
  const base = path.basename(f);
  const ext = path.extname(f).toLowerCase();
  const bytes = fs.statSync(f).size;
  const dims = getDimensions(f, ext);
  const referenced = srcCorpus.includes(rel) || srcCorpus.includes(base);
  const tags = [];
  if (bytes < 12 * 1024) tags.push('tiny-file');
  if (bytes > 2 * 1024 * 1024) tags.push('heavy');
  if (dims && dims.width > 0 && dims.height > 0) {
    const longest = Math.max(dims.width, dims.height);
    const ratio = dims.width / dims.height;
    if (longest < 1000 && !rel.startsWith('assets/miniatures3d/') && !rel.startsWith('assets/roman-busts/') && !rel.startsWith('assets/flags/')) {
      tags.push('low-res');
    }
    if (ratio > 3.2 || ratio < 0.3) tags.push('extreme-aspect');
  } else {
    tags.push('unknown');
  }
  const primaryClass = tags.length === 0 ? 'ok' : tags[0];
  counts.total += 1;
  if (referenced) counts.referenced += 1;
  else counts.unreferenced += 1;
  if (referenced) counts[primaryClass] = (counts[primaryClass] || 0) + 1;

  records.push({
    path: rel,
    bytes,
    width: dims?.width ?? null,
    height: dims?.height ?? null,
    referenced,
    tags,
    class: primaryClass,
  });
}

const worst = records
  .filter((r) => r.referenced && r.class !== 'ok')
  .sort((a, b) => {
    const weight = (r) => (r.tags.includes('extreme-aspect') ? 4 : r.tags.includes('low-res') ? 3 : r.tags.includes('heavy') ? 2 : 1);
    return weight(b) - weight(a) || b.bytes - a.bytes;
  })
  .slice(0, 40);

fs.writeFileSync(path.join(OUT_DIR, 'media-audit.json'), JSON.stringify({ generatedAt: new Date().toISOString(), counts, worst, items: records }, null, 2));

const md = [
  '# Auditoría de medios HARQ (solo lectura)',
  '',
  `Generado: ${new Date().toISOString()}`,
  '',
  'Nota honesta: ningún archivo ha sido modificado ni eliminado automáticamente. Las miniaturas 3D (`miniatures3d/`), bustos (`roman-busts/`) y banderas (`flags/`) se excluyen de `low-res` porque son sprites pequeños intencionados.',
  '',
  '## Resumen de conteos (referenciados en `src/`)',
  `- Total imágenes en \`public/assets/\`: **${counts.total}**`,
  `- Referenciadas: **${counts.referenced}** · Sin referencia por nombre/ruta: **${counts.unreferenced}**`,
  `- \`ok\`: **${counts.ok}**`,
  `- \`low-res\` (lado largo < 1000 px): **${counts['low-res']}**`,
  `- \`tiny-file\` (< 12 KB): **${counts['tiny-file']}**`,
  `- \`heavy\` (> 2 MB): **${counts.heavy}**`,
  `- \`extreme-aspect\` (ratio > 3,2 o < 0,3): **${counts['extreme-aspect']}**`,
  `- \`unknown\` (cabecera no reconocida): **${counts.unknown}**`,
  '',
  '## Top 40 imágenes referenciadas a revisar',
  '| Ruta | Peso | Dimensiones | Etiquetas |',
  '|---|---:|---:|---|',
  ...worst.map((r) => `| \`${r.path}\` | ${(r.bytes / 1024).toFixed(0)} KB | ${r.width ?? '?'}×${r.height ?? '?'} | ${r.tags.join(', ')} |`),
  '',
].join('\n');

fs.writeFileSync(path.join(OUT_DIR, 'media-audit.md'), md);
console.log('MEDIA_AUDIT:', JSON.stringify(counts));

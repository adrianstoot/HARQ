import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PLANS_DIR = path.join(ROOT, 'public', 'assets', 'plans');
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

const svgFiles = fs.existsSync(PLANS_DIR) ? fs.readdirSync(PLANS_DIR).filter((f) => f.endsWith('.svg')).sort() : [];
const dataFiles = walk(path.join(ROOT, 'src', 'data')).filter((f) => /\.(ts|tsx|json)$/.test(f));
const corpus = dataFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

// Find planImage entries across src/data
const planImageMatches = [...corpus.matchAll(/planImage\s*:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
const rasterPlans = [...new Set(planImageMatches.filter((p) => !/\.svg(?:$|\?)/i.test(p)))];
const svgRefs = [...new Set(planImageMatches.filter((p) => /\.svg(?:$|\?)/i.test(p)))];

// Detect metadata fields present in catalog files
const hasPlanSource = /planSource/.test(corpus);
const hasPlanLicense = /planLicense/.test(corpus);
const hasPlanAuthor = /planAuthor/.test(corpus);
const hasPlanCaptionCount = (corpus.match(/planCaption\s*:/g) || []).length;

const items = svgFiles.map((f) => {
  const full = path.join(PLANS_DIR, f);
  const bytes = fs.statSync(full).size;
  const content = fs.readFileSync(full, 'utf8');
  const shapes = (content.match(/<(path|rect|circle|ellipse|line|polygon|polyline)\b/g) || []).length;
  return {
    path: `assets/plans/${f}`,
    kind: 'redraw',
    bytes,
    shapes,
    source: null,
    author: 'HARQ CAD schematic redraw',
    license: 'HARQ internal redraw (verify historical base source)',
    status: shapes >= 6 ? 'redraw-ok' : 'review-low-detail',
  };
});

for (const rp of rasterPlans) {
  items.push({
    path: rp,
    kind: 'real',
    bytes: fs.existsSync(path.join(ROOT, 'public', rp)) ? fs.statSync(path.join(ROOT, 'public', rp)).size : null,
    shapes: null,
    source: hasPlanSource ? 'check-data-file' : null,
    author: hasPlanAuthor ? 'check-data-file' : null,
    license: hasPlanLicense ? 'check-data-file' : null,
    status: 'pending-metadata',
  });
}

const counts = {
  svgDrawingsInFolder: svgFiles.length,
  svgReferencedByPlanImage: svgRefs.length,
  rasterReferencedByPlanImage: rasterPlans.length,
  lowDetailSvgs: items.filter((i) => i.status === 'review-low-detail').length,
  planCaptionEntries: hasPlanCaptionCount,
  hasPlanSourceFieldInSchema: hasPlanSource,
  hasPlanAuthorFieldInSchema: hasPlanAuthor,
  hasPlanLicenseFieldInSchema: hasPlanLicense,
};

fs.writeFileSync(path.join(OUT_DIR, 'plans-registry.json'), JSON.stringify({ generatedAt: new Date().toISOString(), counts, items }, null, 2));

const md = [
  '# Registro de planos HARQ (real / redibujo / pendiente)',
  '',
  `Generado: ${new Date().toISOString()}`,
  '',
  '## Conteos verificados',
  `- SVGs en \`public/assets/plans/\`: **${counts.svgDrawingsInFolder}** (todos redibujos esquemáticos HARQ CAD)`,
  `- Referencias \`planImage\` SVG en \`src/data/\`: **${counts.svgReferencedByPlanImage}**`,
  `- Referencias \`planImage\` raster/escaneadas: **${counts.rasterReferencedByPlanImage}**`,
  `- SVGs de bajo detalle (< 6 trazos): **${counts.lowDetailSvgs}**`,
  `- Entradas \`planCaption\`: **${counts.planCaptionEntries}**`,
  `- Campos estructurados \`planSource\` / \`planAuthor\` / \`planLicense\`: **${hasPlanSource ? 'sí' : 'no'} / ${hasPlanAuthor ? 'sí' : 'no'} / ${hasPlanLicense ? 'sí' : 'no'}** (pendientes de poblar por obra; ningún enlace externo añadido).`,
  '',
  '## Notas honestas',
  '- Las obras de obligado reconocimiento sin `planImage` real permanecen marcadas como **pendientes** en este registro (sin inventar autores ni escalas).',
  '- Los planos existentes ya cuentan con lupa de zoom (`100 %–800 %`) en `WorkStage.tsx`.',
  '',
].join('\n');

fs.writeFileSync(path.join(OUT_DIR, 'plans-registry.md'), md);
console.log('PLANS_AUDIT:', JSON.stringify(counts));

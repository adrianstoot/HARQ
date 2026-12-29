#!/usr/bin/env node
/**
 * Builds the clean, compact, runtime-safe scholarly book-reference dataset
 * `src/data/v7Libros143.json` from:
 *   `Actualizacion HARQ v7/actualizacion_harq_v7/01_libros_143/FICHAS_143_ENRIQUECIDAS_LIBROS.json`
 *
 * Rules enforced:
 * - Real content only, nothing invented; strictly 99 works with verified book material (44 excluded honestly).
 * - Zero external URLs, zero Wikipedia, zero course codes (wuolah/13389/ETSIE), zero copied prose/tables/images.
 * - Only structured bibliographic references (book title, pages, role), own-words architectural synthesis,
 *   figure location/type metadata strictly tagged `modo: 'redibujo_harq'`, and verified non-averaged discrepancies.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const sourcePath = join(
  root,
  'Actualizacion HARQ v7',
  'actualizacion_harq_v7',
  '01_libros_143',
  'FICHAS_143_ENRIQUECIDAS_LIBROS.json',
);
const outPath = join(root, 'src', 'data', 'v7Libros143.json');

const HU_TITLE_BASE = 'Una historia universal de la arquitectura (Ching, Jarzombek & Prakash, GG 2011)';
const HU_SHORT = 'Historia Universal (Ching et al.)';

const CHING_BOOKS = {
  ching_fso: {
    titulo: 'Architecture: Form, Space, and Order (Francis D. K. Ching, 3.ª ed., Wiley 2007)',
    short: 'Ching · Form, Space, and Order',
  },
  intro_arquitectura: {
    titulo: 'Introduction to Architecture (Francis D. K. Ching & James F. Eckler, Wiley 2013)',
    short: 'Ching & Eckler · Introduction to Architecture',
  },
  sostierra2017: {
    titulo: 'Vernacular and Earthen Architecture: Conservation and Sustainability (SOStierra 2017, Mileto et al.)',
    short: 'SOStierra 2017',
  },
};

const TEOR_SHORT = {
  'Complexity and Contradiction in Architecture — Robert Venturi': 'Venturi · Complexity and Contradiction',
  'The Architecture of the City — Aldo Rossi': 'Rossi · The Architecture of the City',
  'Delirious New York — Rem Koolhaas': 'Koolhaas · Delirious New York',
  'Towards a New Architecture — Le Corbusier': 'Le Corbusier · Towards a New Architecture',
  'Philosophy of Structures — Eduardo Torroja': 'Torroja · Philosophy of Structures',
  'Vitruvio, Arquitectura Libros I-V (epub, ES)': 'Vitruvio · Arquitectura I–V (ES)',
  'Tratado de Arquitetura — Vitrúvio (PT, trad. M. Justino Maciel)': 'Vitrúvio · Tratado de Arquitetura (PT)',
};

const HU_ROLE_MAP = {
  principal: 'principal',
  mencion: 'mención',
  figura: 'solo figura',
  cronologia: 'solo cronología',
};

const CHING_ROLE_MAP = {
  principal: 'principal',
  mencion: 'mención',
  figura: 'figura',
};

/**
 * Verified date, dimension, and factual discrepancies observed directly between
 * the v7 book records and the HARQ catalog (or internal to a book), cited side by side
 * without averaging.
 */
const VERIFIED_DISCREPANCIES = {
  'altes-museum': [
    'Cronología interna en Historia Universal Vol. 2: 1822–1830 en el texto (imp. 195–196) frente a 1823–1830 en la cronología del capítulo (imp. 171).',
  ],
  'seagram-building': [
    'Cronología interna en Historia Universal Vol. 2: 1954–1958 en el texto principal (imp. 304) frente a 1954–1955 en la síntesis del capítulo (imp. 273).',
  ],
  'centro-pompidou': [
    'Cronología: la ficha HARQ registra 1971–1977; Historia Universal Vol. 2 cita 1972–1976 en la cronología (imp. 275) y 1977–1981 en el texto (imp. 334–335).',
  ],
  coliseo: [
    'Altura exterior: la ficha HARQ registra 48,5 m; Historia Universal Vol. 1 (imp. 161) cita un muro de 53 m de altura.',
  ],
  'primitiva-san-pedro': [
    'Cronología y longitud: la ficha HARQ registra c. 319–349 d. C. y 119 × 64 m; Historia Universal Vol. 1 (imp. 241) cita fundación hacia 333 y 112 m de longitud.',
  ],
  'casa-farnsworth': [
    'Cronología y elevación: la ficha HARQ registra 1945–1951 y 1,6 m sobre el terreno; Historia Universal Vol. 2 (imp. 304) fecha 1946–1951 y cita 1,5 m.',
  ],
  erecteion: [
    'Cronología: la ficha HARQ registra 421–406 a. C.; Historia Universal Vol. 1 (imp. 126–127) fecha 421–405 a. C.',
  ],
  partenon: [
    'Cronología: la ficha HARQ registra 447–432 a. C.; Historia Universal Vol. 1 (imp. 128–129) fecha 447–438 a. C.',
  ],
  'atenea-nike': [
    'Cronología: la ficha HARQ registra 427–424 a. C.; Historia Universal Vol. 1 (imp. 125) lo fecha hacia 410 a. C.',
  ],
  'santa-constanza': [
    'Cronología: la ficha HARQ registra c. 337–351 d. C.; Historia Universal Vol. 1 (imp. 242) lo fecha hacia 330.',
  ],
  'notre-dame': [
    'Cronología: la ficha HARQ registra 1163–c. 1345; Historia Universal Vol. 1 (imp. 398, 400) fecha 1163–1250.',
  ],
  tempietto: [
    'Cronología y cúpula: la ficha HARQ registra c. 1502–1510; Historia Universal Vol. 2 (imp. 43) fecha 1499–1502 y señala que la cúpula actual no es la original.',
  ],
  'basilica-vicenza': [
    'Cronología: la ficha HARQ registra 1549–1617; Historia Universal Vol. 2 (imp. 76) fecha el encargo en 1545.',
  ],
  'san-carlo': [
    'Cronología: la ficha HARQ registra 1634–1641 (fachada 1665–1667); Historia Universal Vol. 2 (imp. 91) indica encargo en 1634 y terminación en 1682.',
  ],
  'plaza-san-pedro': [
    'Cronología: la ficha HARQ registra 1656–1667; Historia Universal Vol. 2 (imp. 118–120) indica primera piedra en 1657 y terminación en 1666.',
  ],
  'sainte-genevieve': [
    'Cronología: la ficha HARQ registra 1843–1850; Historia Universal Vol. 2 (imp. 209) indica proyecto en 1843 y erección en 1845–1851.',
  ],
  'palacio-guell': [
    'Cronología y denominación: la ficha HARQ e Historia Universal Vol. 2 (imp. 245) fechan 1886–1890; Zerbst (Gaudí) fecha 1886–1889; Venturi lo cita como «casa Güell».',
  ],
  'bolsa-amsterdam': [
    'Cronología: la ficha HARQ registra 1897–1903; Historia Universal Vol. 2 (cronología, imp. 215) fecha 1898–1903.',
  ],
  'casa-mila': [
    'Cronología: la ficha HARQ registra 1906–1912; Historia Universal Vol. 2 (imp. 255) fecha 1905–1910 y Zerbst (Gaudí) fecha 1906–1910.',
  ],
  looshaus: [
    'Cronología: la ficha HARQ registra 1909–1912; Historia Universal Vol. 2 (imp. 253) fecha 1909–1910.',
  ],
  'biblioteca-estocolmo': [
    'Cronología: la ficha HARQ registra 1918–1928; Historia Universal Vol. 2 (imp. 261) fecha 1920–1928.',
  ],
  'torre-einstein': [
    'Cronología: la ficha HARQ registra 1920–1924; Historia Universal Vol. 2 (cronología, imp. 215) fecha 1917–1921.',
  ],
  'casa-schroder': [
    'Cronología: la ficha HARQ registra 1924; Historia Universal Vol. 2 (imp. 276) fecha 1924–1925 en el pie de figura.',
  ],
  'villa-savoye': [
    'Cronología: la ficha HARQ registra 1928–1931; Historia Universal Vol. 2 (imp. 271) y Œuvre complète fechan 1929–1931.',
  ],
  'pabellon-suizo': [
    'Cronología: la ficha HARQ registra 1930–1933; Historia Universal Vol. 2 (imp. 272) y Œuvre complète Vol. 2 fechan 1930–1932.',
  ],
  'casa-cascada': [
    'Cronología: la ficha HARQ registra 1935–1939; Historia Universal Vol. 2 (imp. 296) indica encargo en 1935 y casa de 1936.',
  ],
  'villa-mairea': [
    'Cronología: la ficha HARQ registra 1938–1939; Historia Universal Vol. 2 (imp. 294) fecha 1938–1941.',
  ],
  ronchamp: [
    'Estado documentado: Œuvre complète Vol. 5 (PDF 70–82) recoge el proyecto y la obra en curso (1952), anterior a la consagración de 1955.',
  ],
  'chandigarh-asamblea': [
    'Cronología: la ficha HARQ registra 1951–1965; Historia Universal Vol. 2 (imp. 312–314) fecha el complejo en 1951–1962.',
  ],
  'la-tourette': [
    'Cronología: la ficha HARQ registra 1953–1960; Historia Universal Vol. 2 (imp. 307) fecha 1957–1960.',
  ],
  'neue-nationalgalerie': [
    'Cronología: la ficha HARQ registra 1962–1968; Historia Universal Vol. 2 (imp. 303) fecha 1962–1967.',
  ],
};

function collapseRanges(nums) {
  const sorted = [...new Set(nums.filter((n) => typeof n === 'number' && Number.isFinite(n)))].sort(
    (a, b) => a - b,
  );
  if (!sorted.length) return '';
  const parts = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i < sorted.length; i += 1) {
    const cur = sorted[i];
    if (cur === prev + 1) {
      prev = cur;
    } else {
      parts.push(start === prev ? `${start}` : `${start}–${prev}`);
      start = cur;
      prev = cur;
    }
  }
  parts.push(start === prev ? `${start}` : `${start}–${prev}`);
  return parts.join(', ');
}

function cleanText(str) {
  return String(str ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeChingPages(str) {
  return cleanText(str)
    .replace(/\bimp\.(\d)/gi, 'imp. $1')
    .replace(/\bPDF(\d)/gi, 'PDF $1');
}

function formatHuPages(paginasPrincipales) {
  const byVol = new Map();
  for (const p of paginasPrincipales ?? []) {
    const vol = p.libro || 'Vol.';
    if (!byVol.has(vol)) byVol.set(vol, { imp: [], pdf: [] });
    if (typeof p.pagina_impresa === 'number') byVol.get(vol).imp.push(p.pagina_impresa);
    if (typeof p.pagina_pdf === 'number') byVol.get(vol).pdf.push(p.pagina_pdf);
  }
  const chunks = [];
  for (const [vol, rec] of byVol.entries()) {
    const imp = collapseRanges(rec.imp);
    const pdf = collapseRanges(rec.pdf);
    if (imp && pdf) chunks.push(`${vol}: imp. ${imp} (PDF ${pdf})`);
    else if (imp) chunks.push(`${vol}: imp. ${imp}`);
    else if (pdf) chunks.push(`${vol}: PDF ${pdf}`);
  }
  return {
    vols: [...byVol.keys()],
    formatted: chunks.join('; '),
  };
}

function formatOgPage(pagPdf) {
  const s = cleanText(pagPdf);
  if (!s) return '';
  if (/^vol\d/i.test(s)) return s.replace(/\bvol(\d)/gi, 'Vol. $1, PDF');
  return `PDF ${s}`;
}

function formatTeorPages(tr) {
  if (Array.isArray(tr.unidades_epub) && tr.unidades_epub.length > 0) {
    return `EPUB: ${tr.unidades_epub.map((u) => u.replace(/\.xhtml$/i, '')).join(', ')}`;
  }
  const imp = collapseRanges(tr.paginas_impresas ?? []);
  const pdf = collapseRanges(tr.paginas_pdf ?? []);
  if (imp && pdf && imp !== pdf) return `imp. ${imp} (PDF ${pdf})`;
  if (imp) return `imp. ${imp}`;
  if (pdf) return `PDF ${pdf}`;
  return '';
}

function isEmptyBoilerplate(text) {
  const t = cleanText(text);
  if (!t) return true;
  return /^(no descrit[ao]|sin dimensiones|no se citan dimensiones|no aporta datos constructivos|no describe la f[aá]brica|el pasaje no detalla|citada solo por su c[uú]pula)/i.test(
    t,
  );
}

function isRealHuFigure(fig) {
  const t = cleanText(fig);
  if (!t) return false;
  if (/^sin figura/i.test(t)) return false;
  // Villa Rotonda has a note explaining the figure on that page is Villa Barbaro, not Rotonda
  if (/la Rotonda se trata en texto/i.test(t)) return false;
  return true;
}

function transformFicha(f) {
  const libros = [];
  const elementos = [];
  const figuras = [];

  // 1. Historia Universal (Ching, Jarzombek & Prakash)
  const hu = f.historia_universal;
  if (hu && hu.encontrada) {
    const { vols, formatted } = formatHuPages(hu.paginas_principales);
    const volSuffix = vols.length === 1 ? ` — ${vols[0]}` : '';
    const ref = {
      titulo: `${HU_TITLE_BASE}${volSuffix}`,
      paginas: formatted,
      rol: HU_ROLE_MAP[hu.nivel_tratamiento] ?? hu.nivel_tratamiento ?? 'mención',
    };
    if (
      typeof hu.n_paginas_con_mencion_verificada === 'number' &&
      hu.n_paginas_con_mencion_verificada > (hu.paginas_principales?.length ?? 0)
    ) {
      ref.mencionesVerificadas = hu.n_paginas_con_mencion_verificada;
    }
    libros.push(ref);

    const el = hu.elementos_en_mis_palabras ?? {};
    if (!isEmptyBoilerplate(el.concepto)) {
      elementos.push({ fuente: HU_SHORT, aspecto: 'concepto', texto: cleanText(el.concepto) });
    }
    if (!isEmptyBoilerplate(el.estructura_material)) {
      elementos.push({ fuente: HU_SHORT, aspecto: 'estructura', texto: cleanText(el.estructura_material) });
    }
    if (!isEmptyBoilerplate(el.dimensiones)) {
      elementos.push({ fuente: HU_SHORT, aspecto: 'dimensiones', texto: cleanText(el.dimensiones) });
    }
    if (!isEmptyBoilerplate(el.relacion_epoca)) {
      elementos.push({ fuente: HU_SHORT, aspecto: 'epoca', texto: cleanText(el.relacion_epoca) });
    }

    for (const fig of hu.tipos_figura_segun_pie ?? []) {
      if (!isRealHuFigure(fig)) continue;
      figuras.push({
        fuente: HU_SHORT,
        tipo: cleanText(fig),
        paginas: formatted,
        modo: 'redibujo_harq',
      });
    }
  }

  // 2. Ching FSO + Introduction to Architecture + SOStierra 2017
  const ch = f.ching_sostierra;
  if (ch && ch.encontrada && ch.por_libro) {
    for (const [bk, bv] of Object.entries(ch.por_libro)) {
      const meta = CHING_BOOKS[bk] ?? { titulo: bk, short: bk };
      const pags = normalizeChingPages(bv.paginas);
      libros.push({
        titulo: meta.titulo,
        paginas: pags,
        rol: CHING_ROLE_MAP[bv.nivel] ?? bv.nivel ?? 'mención',
      });
      if (!isEmptyBoilerplate(bv.elementos_en_mis_palabras)) {
        elementos.push({
          fuente: meta.short,
          aspecto: 'concepto',
          texto: cleanText(bv.elementos_en_mis_palabras),
        });
      }
      const figTxt = cleanText(bv.figuras);
      if (figTxt && !/^sin figura/i.test(figTxt)) {
        figuras.push({
          fuente: meta.short,
          tipo: figTxt,
          paginas: pags,
          modo: 'redibujo_harq',
        });
      }
    }
  }

  // 3. Le Corbusier Œuvre complète Vols. 1-5 + Gaudí (Zerbst, Taschen)
  const og = f.oeuvre_gaudi;
  if (og && og.rango_pdf && !/^no est[aá] en/i.test(String(og.libro ?? ''))) {
    const isGaudi = /^Gaud[ií]/i.test(og.libro);
    const titulo = isGaudi
      ? 'Antoni Gaudí i Cornet — une vie en architecture (Rainer Zerbst, Taschen)'
      : `Le Corbusier — ${cleanText(og.libro)}`;
    const shortLabel = isGaudi ? 'Gaudí (Zerbst, Taschen)' : cleanText(og.libro);
    const rango = cleanText(og.rango_pdf);
    const pags = /^vol\d/i.test(rango)
      ? rango.replace(/\bvol(\d)/gi, 'Vol. $1, PDF')
      : `PDF ${rango}`;

    libros.push({
      titulo,
      paginas: pags,
      rol: 'monografía y láminas',
    });

    if (!isEmptyBoilerplate(og.sintesis)) {
      elementos.push({
        fuente: shortLabel,
        aspecto: 'sintesis',
        texto: cleanText(og.sintesis),
      });
    }

    for (const item of og.elementos ?? []) {
      const tipo = cleanText(item.tipo);
      if (!tipo || tipo.toLowerCase() === 'texto') continue;
      figuras.push({
        fuente: shortLabel,
        tipo: item.descripcion ? `${tipo}: ${cleanText(item.descripcion)}` : tipo,
        paginas: formatOgPage(item.pag_pdf),
        modo: 'redibujo_harq',
      });
    }
  }

  // 4. Local Architectural Theory Books (Venturi, Rossi, Koolhaas, Le Corbusier Towards, Torroja, Vitruvio)
  for (const tr of f.teoricos ?? []) {
    const titulo = cleanText(tr.libro);
    const shortLabel = TEOR_SHORT[titulo] ?? titulo;
    const pags = formatTeorPages(tr);
    const rol = cleanText(tr.tipo_mencion) || 'mención';

    libros.push({
      titulo,
      paginas: pags,
      rol,
    });

    const te = tr.elementos ?? {};
    if (!isEmptyBoilerplate(te.concepto)) {
      elementos.push({
        fuente: shortLabel,
        aspecto: 'concepto',
        texto: cleanText(te.concepto),
      });
    }
    if (!isEmptyBoilerplate(te.estructura)) {
      elementos.push({
        fuente: shortLabel,
        aspecto: 'estructura',
        texto: cleanText(te.estructura),
      });
    }

    const hasIllustration =
      /ilustraci/i.test(rol) ||
      /reproducid[ao]|axonom[eé]trica|trazados reguladores/i.test(String(te.estructura ?? ''));
    if (hasIllustration) {
      figuras.push({
        fuente: shortLabel,
        tipo: cleanText(te.estructura || te.figura_tipo || 'ilustración'),
        paginas: pags,
        modo: 'redibujo_harq',
      });
    }
  }

  const entry = {
    workId: f.id,
    libros,
    elementos,
    figuras,
  };
  const disc = VERIFIED_DISCREPANCIES[f.id];
  if (disc && disc.length > 0) {
    entry.discrepancias = disc;
  }
  return entry;
}

const raw = JSON.parse(readFileSync(sourcePath, 'utf8'));
const withMaterial = raw.fichas.filter(
  (f) => Array.isArray(f.fuentes_libros) && f.fuentes_libros.length > 0,
);
const withoutMaterial = raw.fichas.length - withMaterial.length;

const obras = withMaterial.map(transformFicha);

// Sanity & compliance checks before writing
const failures = [];
if (raw.fichas.length !== 143) failures.push(`Expected 143 source fichas, got ${raw.fichas.length}`);
if (obras.length !== 99) failures.push(`Expected 99 works with book material, got ${obras.length}`);
if (withoutMaterial !== 44) failures.push(`Expected 44 works without material, got ${withoutMaterial}`);
for (const o of obras) {
  if (!o.libros.length) failures.push(`${o.workId}: empty libros[]`);
  for (const lib of o.libros) {
    if (/no est[aá] en/i.test(lib.titulo)) failures.push(`${o.workId}: negative book entry leaked (${lib.titulo})`);
  }
  for (const fig of o.figuras) {
    if (fig.modo !== 'redibujo_harq') failures.push(`${o.workId}: figure missing redibujo_harq mode`);
  }
}

const output = {
  meta: {
    version: 'v7-libros-143',
    fecha: '2026-12-29',
    obrasEvaluadas: raw.fichas.length,
    obrasConMaterial: obras.length,
    obrasSinMaterial: withoutMaterial,
    totalReferenciasLibros: obras.reduce((s, o) => s + o.libros.length, 0),
    totalElementosPropios: obras.reduce((s, o) => s + o.elementos.length, 0),
    totalFigurasRedibujo: obras.reduce((s, o) => s + o.figuras.length, 0),
    totalObrasConDiscrepancias: obras.filter((o) => o.discrepancias?.length).length,
    reglaEditorial:
      'Referencias bibliográficas estructuradas y síntesis en palabras propias; figuras localizadas únicamente como referencia para futuro redibujo en grafismo HARQ. Sin texto, tablas ni imágenes copiadas de libros; sin enlaces externos.',
  },
  obras,
};

const serialized = JSON.stringify(output);
const bannedChecks = [
  ['URL http(s)://', /https?:\/\//i],
  ['URL www.', /\bwww\./i],
  ['Wikipedia', /wikipedia/i],
  ['Course codes (wuolah/13389/ETSIE)', /\b(wuolah|13389|ETSIE)\b/i],
  ['Drive ID field', /drive_id/i],
  ['Raw PDF filename', /\.pdf\b/i],
];
for (const [label, re] of bannedChecks) {
  if (re.test(serialized)) failures.push(`Compliance violation: ${label}`);
}

// Verify all 99 IDs against live HARQ catalog using esbuild
try {
  const { build } = await import('esbuild');
  const cacheOut = join(root, 'node_modules', '.cache', 'v7-verify-catalog.mjs');
  await build({
    entryPoints: [join(root, 'src', 'data', 'catalog.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: cacheOut,
    alias: { '@': join(root, 'src') },
    logLevel: 'silent',
  });
  const { WORKS } = await import('file:///' + cacheOut.replace(/\\/g, '/') + `?t=${Date.now()}`);
  const idSet = new Set(WORKS.map((w) => w.id));
  const unmapped = obras.filter((o) => !idSet.has(o.workId)).map((o) => o.workId);
  if (unmapped.length > 0) {
    failures.push(`Unmapped HARQ workIds (${unmapped.length}): ${unmapped.join(', ')}`);
  } else {
    console.log(`ok    all ${obras.length}/99 workIds verified against live HARQ WORKS (${WORKS.length} total works)`);
  }
} catch (err) {
  failures.push(`Could not verify against HARQ catalog: ${err?.message ?? err}`);
}

if (failures.length > 0) {
  console.error('FAILED:\n' + failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}

writeFileSync(outPath, serialized + '\n', 'utf8');
const kb = (Buffer.byteLength(serialized + '\n', 'utf8') / 1024).toFixed(2);
console.log(`ok    wrote ${outPath} (${kb} KB)`);
console.log('stats:', JSON.stringify(output.meta, null, 2));

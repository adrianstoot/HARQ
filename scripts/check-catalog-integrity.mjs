#!/usr/bin/env node
/**
 * Static & bundle catalog integrity checks (Windows + POSIX safe).
 * Guards Fase 1 + Fase 2 audit fixes:
 * - No work uses eraId 'maravillas' (sum of era counts == total works)
 * - 13 wonders moved to their historical era (plus Coliseo = 14 wonder-tagged works)
 * - Rabat duplicates merged (bab-oudaia-rabat -> bab-oudaia, bab-rouah-rabat -> bab-er-rouah)
 * - Vaticano (VA) is separate from Roma (IT); Roma == 11 everywhere
 * - Jerusalem is country Palestina (PS), not a country named Jerusalén
 * - GIS district polygons validated at load + local polygon fallback enabled
 * - Quiz restricted strictly to mandatory-recognition works (143), no techniques/history/data-quizz-correct
 * - Hash URLs & first-run welcome key (harq_welcome_seen_v1) present
 * - Lotes 01 & 02 (16 works), Valencia 34 local CC photos, and 3D model registry intact
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(join(root, p), 'utf8');
let failures = 0;
const check = (name, ok) => {
  console.log(`${ok ? 'ok' : 'FAIL'}  ${name}`);
  if (!ok) failures += 1;
};

const wonders = read('src/data/wonders.ts');
check('no work uses eraId maravillas', !wonders.includes("eraId: 'maravillas'"));
check('13 wonders present in wonders.ts', (wonders.match(/wonderKind:/g) ?? []).length >= 13);

const catalog = read('src/data/catalog.ts');
check(
  'Rabat duplicate aliases merged',
  catalog.includes("'bab-oudaia-rabat': 'bab-oudaia'") &&
    catalog.includes("'bab-rouah-rabat': 'bab-er-rouah'"),
);
check('MAPPED_WORKS checks lng null', catalog.includes('work.lng !== null'));
check('catalog applies v4 enrichment', catalog.includes('applyV4Enrichment'));

const cityWorks = read('src/data/cityWorks.ts');
check('Roma alias excludes Vaticano', /roma: \['roma', 'rome'\]/.test(cityWorks));
check('Vaticano is its own city', cityWorks.includes("vaticano: ['ciudad del vaticano'"));

const globe = read('src/three/GlobeScene.ts');
check('globe does not fold VA into IT', !globe.includes("=== 'VA' ? 'IT'"));
check('globe clusters by canonical city', globe.includes('canonicalCityId(item)'));

for (const f of ['src/data/emblematicWorks.ts', 'src/data/emblematicWorks2.ts']) {
  check(`${f}: Jerusalem is not a country`, !/country: \{ es: ["']Jerusalén["']/.test(read(f)));
}

const cityMap = read('src/components/screens/CityMap.tsx');
check('GIS polygons validated at load', cityMap.includes('isPlausibleDistrictPolygon(poly, d.center)'));
check('local polygon fallback enabled', cityMap.includes('d.polygon.length >= 4'));

const quiz = read('src/components/screens/QuizzScreen.tsx');
check('quiz does not expose correct answer in DOM', !quiz.includes('data-quizz-correct'));
check('quiz preloads image before countdown', quiz.includes('imageReady') && quiz.includes('preload.decode'));
check('quiz only mandatory-recognition works', quiz.includes('const MANDATORY_WORKS = WORKS.filter((w) => w.isMandatoryRecognition'));
check('quiz has no techniques/history categories', !quiz.includes("'techniques'") && !quiz.includes("'history'") && !quiz.includes('CONSTRUCTION_CODEX'));
check('quiz distractors are mandatory only', !/(?<![A-Z_])WORKS\.filter\(\(w\) => w\.id !== target\.id/.test(quiz));

const nav = read('src/components/layout/useArchiveNavigation.ts');
check('hash URLs per work/city/codex', nav.includes('#/obra/') && nav.includes('#/ciudades') && nav.includes('#/codex'));
check('welcome only first run (Fase 1 key)', nav.includes('harq_welcome_seen_v1'));

const v4Data = JSON.parse(read('src/data/v4EnrichmentData.json'));
check('Lotes 01 + 02 loaded (16 works)', Object.keys(v4Data.lotePatches).length === 16);
check('Valencia existing patches loaded (9 works)', Object.keys(v4Data.valenciaExistingPatches).length === 9);
check('3D registry mapped (48 works)', Object.keys(v4Data.modelMap).length === 48);

const valMediaFiles = [
  'basilica_desamparados_01.jpg', 'basilica_desamparados_02.jpg', 'basilica_desamparados_03.jpg',
  'lonja_seda_01.jpg', 'lonja_seda_02.jpg', 'lonja_seda_03.jpg',
  ...v4Data.cacCredits.map((c) => `cac/${c.archivo}`),
];
const missingMedia = valMediaFiles.filter((f) => !existsSync(join(root, 'public/assets/valencia-v4', f)));
check(`Valencia v4 media present (${valMediaFiles.length} files, missing: ${missingMedia.length})`, missingMedia.length === 0);

// Live runtime checks against bundled catalog if build cache available
try {
  const { build } = await import('esbuild');
  await build({
    entryPoints: [join(root, 'src/data/catalog.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: join(root, 'node_modules/.cache/integrity-catalog.mjs'),
    alias: { '@': join(root, 'src') },
    logLevel: 'silent',
  });
  const { WORKS, MAPPED_WORKS } = await import(
    'file:///' + join(root, 'node_modules/.cache/integrity-catalog.mjs').replace(/\\/g, '/') + `?t=${Date.now()}`
  );
  const { worksForCity } = await import(
    (await (async () => {
      await build({
        entryPoints: [join(root, 'src/data/cityWorks.ts')],
        bundle: true,
        platform: 'node',
        format: 'esm',
        outfile: join(root, 'node_modules/.cache/integrity-cityworks.mjs'),
        alias: { '@': join(root, 'src') },
        logLevel: 'silent',
      });
      return 'file:///' + join(root, 'node_modules/.cache/integrity-cityworks.mjs').replace(/\\/g, '/');
    })()) + `?t=${Date.now()}`
  );

  const ids = new Set();
  let dups = 0;
  for (const w of WORKS) { if (ids.has(w.id)) dups += 1; ids.add(w.id); }
  check('zero duplicate work IDs', dups === 0);
  check('zero works with eraId maravillas', WORKS.every((w) => w.eraId !== 'maravillas'));
  check('Coliseo single record', WORKS.filter((w) => /coliseo/i.test(w.id) || /coliseo/i.test(w.title.es)).length === 1);
  check('Roma count is strictly 11', worksForCity('roma', WORKS).length === 11);
  check('Vaticano count is strictly 3', worksForCity('vaticano', WORKS).length === 3);
  check('Rabat count is strictly 18', worksForCity('rabat', WORKS).length === 18);
  const modelsV5 = JSON.parse(read('src/data/v5OfflinedIndex.json')).items;
  const linksV5 = JSON.parse(read('src/data/v51Links.json'));
  check('V5 direct models resolve to the right record and nearby buildings never advertise a studio',
    modelsV5.some(m => m.qid === 'Q37200' && m.harqWorkId === 'piramide-guiza' && !m.harqHas3D) &&
    modelsV5.filter(m => m.harqWorkId).every(m => m.relatedOnly
      ? !m.harqHas3D && linksV5[m.harqWorkId]?.qid !== m.qid
      : WORKS.some(w => w.id === m.harqWorkId) && linksV5[m.harqWorkId]?.qid === m.qid && linksV5[m.harqWorkId].studio === m.harqHas3D));
  check('Mandatory recognition count is strictly 143', WORKS.filter((w) => w.isMandatoryRecognition).length === 143);
  check('All MAPPED_WORKS have finite lat/lng', MAPPED_WORKS.every((w) => Number.isFinite(w.lat) && Number.isFinite(w.lng)));
  check('Lote 01/02 inscriptions attached (16)', WORKS.filter((w) => Boolean(w.inscripcion)).length === 16);

  // Fase 3 static source guards (no Wikipedia, HARTE/Restauración/Teoría/Capas present)
  for (const f of [
    'src/data/harteCatalog.ts',
    'src/data/restorationData.ts',
    'src/data/teoriaTar.ts',
    'src/data/cityLayersV4.ts',
  ]) {
    const content = read(f);
    check(`${f}: no Wikipedia URL`, !/https?:\/\/[^"'\s]*wikipedia\.org/i.test(content));
    check(`${f}: no Wuolah/course-code leaks`, !/\b(wuolah|13389|ETSIE)\b/i.test(content));
  }
  const harteFiles = [
    'monet-nenufares.jpg', 'gauguin-tahiti.jpg', 'cma-van-gogh-poplars.jpg',
    'cma-degas-dancers.jpg', 'cma-renoir-romaine.jpg', 'cma-goya-cuervo.jpg',
    'cma-apollo-sauroctonos.jpg', 'cma-rodin-thinker.jpg', 'cma-monet-antibes.jpg',
    'cma-turner-burning.jpg',
  ];
  const missingHarte = harteFiles.filter((f) => !existsSync(join(root, 'public/assets/harte', f)));
  check(`HARTE CC0 museum photos present (10, missing: ${missingHarte.length})`, missingHarte.length === 0);

  // Fase 4 static guards: no external 3D links/iframes, Portal validation, visible Misión Restauración
  const bannedExternal3dUrl = /https?:\/\/[^\s"'`]*(sketchfab|skfb\.ly|3dwarehouse|cgtrader|turbosquid|open3dmodel|miniskyline|3dmdb|f4map|f4_map|aiformortals)/i;
  const externalIframeSrc = /<iframe[^>]*src\s*=\s*["'`]\s*https?:\/\//i;
  const walkSrc = (dir) => {
    const out = [];
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) out.push(...walkSrc(full));
      else if (/\.(ts|tsx|js|jsx|json|html|css)$/i.test(entry)) out.push(full);
    }
    return out;
  };
  const srcFiles = walkSrc(join(root, 'src'));
  const filesWithBanned3dUrl = srcFiles.filter((f) => bannedExternal3dUrl.test(readFileSync(f, 'utf8')));
  check(`zero external 3D marketplace URLs in src/ (${filesWithBanned3dUrl.length})`, filesWithBanned3dUrl.length === 0);
  const filesWithExternalIframe = srcFiles.filter((f) => externalIframeSrc.test(readFileSync(f, 'utf8')));
  check(`zero external <iframe> embeds in src/ (${filesWithExternalIframe.length})`, filesWithExternalIframe.length === 0);
  check(
    'v4EnrichmentData has zero enlazar 3D decisions',
    !Object.values(v4Data.modelMap).flat().some((m) => m.decision === 'enlazar'),
  );

  const portalStore = read('src/data/portalStore.ts');
  check('portalStore enforces license, blocks exec code & Wikipedia & Sketchfab',
    portalStore.includes('ALLOWED_LICENSES') &&
    portalStore.includes('EXEC_CODE_PATTERN') &&
    portalStore.includes('WIKI_PATTERN') &&
    portalStore.includes('EXTERNAL_3D_PATTERN'),
  );
  check('portalStore locks owner Jalal permanently', portalStore.includes("m.id === 'jalal' ? { ...m, rol: 'propietario', bloqueado: true } : m"));

  const workRecord = read('src/components/screens/WorkRecord.tsx');
  check('WorkRecord exposes Misión Restauración on entry & dock',
    workRecord.includes('data-entry-restoration-mission') &&
    workRecord.includes('data-dock-restoration-mission'),
  );
  check('WorkRecord modelo3d does not render external URL links', !workRecord.includes('m.url'));

  check('useArchiveNavigation supports #/comunidad & #/admin', nav.includes('#/comunidad') && nav.includes('#/admin'));
  const titleBar = read('src/components/layout/TitleBar.tsx');
  check('TitleBar has Inicio · Globo 360° (Portal/Back office) · HARQ (Obras/Ciudades/Codex/Quiz) · HARTE · Descargas',
    titleBar.includes('data-harq-nav="start"') &&
    titleBar.includes('data-harq-nav="globe"') &&
    titleBar.includes('data-harq-dropdown="globe"') &&
    titleBar.includes('data-harq-nav="harq"') &&
    titleBar.includes('data-harq-dropdown="harq"') &&
    titleBar.includes("go('catalog')") &&
    titleBar.includes("go('cities')") &&
    titleBar.includes("go('codex')") &&
    titleBar.includes("go('quizz')") &&
    titleBar.includes("go('community')") &&
    titleBar.includes("go('admin')"),
  );
  check('GlobeScreen uses organic wing globeHud.css', read('src/components/screens/GlobeScreen.tsx').includes("./globeHud.css"));
  const codexSrc = read('src/components/screens/CodexScreen.tsx');
  check('CodexScreen applies organic author profile redesign globally',
    codexSrc.includes('./authorProfileOrganic.css') &&
    codexSrc.includes('cdx-org-mode') &&
    codexSrc.includes('data-org-organize-toggle') &&
    codexSrc.includes('cdx-org-timeline-track'),
  );
  const orbitSrc = read('src/components/ui/ArchiveOrbit.tsx');
  check('ArchiveOrbit applies shared organic curved 3D carousel',
    orbitSrc.includes('./orbitOrganic.css') && orbitSrc.includes('harqOrganicCardClip'),
  );
  const flagMeta = JSON.parse(read('src/data/capitalFlagSprite.json'));
  const worldCaps = JSON.parse(read('src/data/worldCapitals.json'));
  const flagSet = new Set(flagMeta.codes);
  check(`capital flag sprite present & covers all ${new Set(worldCaps.map((c) => c.code)).size} country codes`,
    existsSync(join(root, 'public/assets/flags/capitals-flags.png')) &&
    existsSync(join(root, 'public/assets/flags/LICENSE.txt')) &&
    worldCaps.every((c) => flagSet.has(c.code)),
  );
  const appSource = read('src/App.tsx');
  check('App.tsx lazy-loads 3D studios & downloads (non-blocking globe)',
    appSource.includes("lazy(() => import('@/components/screens/Work3DScreen')") &&
    appSource.includes("lazy(() => import('@/components/screens/DownloadsScreen')") &&
    appSource.includes('ATELIER_MODEL_IDS'),
  );
} catch (err) {
  check(`runtime catalog bundle check (${err?.message ?? err})`, false);
}

if (failures) {
  console.error(`\n${failures} integrity check(s) failed`);
  process.exit(1);
}
console.log('\nAll catalog integrity checks passed');

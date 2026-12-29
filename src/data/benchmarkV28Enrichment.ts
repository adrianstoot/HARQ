import type { ArchiveWork, BilingualText, ImagenCredito } from '@/types/harq';
import architectWorksMedia from './architectWorksMediaV28.json';

interface BenchmarkPlate {
  src: string;
  archivo: string;
  autor: string;
  licencia: string;
  tituloCommons?: string;
  anchoOriginal?: number;
  altoOriginal?: number;
}

interface FlwCatalogPatch {
  newCover?: string;
  designYears: BilingualText;
  builtYears: BilingualText;
  habsSurveyCode?: string;
  habsPlateCount?: number;
  planImage?: string;
  planCaption?: BilingualText;
  planSourceNote?: BilingualText;
  credit?: ImagenCredito;
  conservationState?: 'standing' | 'ruin' | 'lost' | 'reconstructed';
  estadoConservacionDetalle?: string;
}

const FLW_V28 = 'assets/works/wright-v28/';

/**
 * Non-destructive benchmark upgrades for the existing Frank Lloyd Wright works in
 * catalog.ts & catalogExtraVol2.ts (preserves previous cover in secondaryImages).
 */
const FLW_CATALOG_PATCHES: Record<string, FlwCatalogPatch> = {
  'casa-robie': {
    newCover: FLW_V28 + 'robie-house-flw.webp',
    designYears: { es: '1908–1909', en: '1908–1909' },
    builtYears: { es: '1909–1910', en: '1909–1910' },
    habsSurveyCode: 'HABS ILL,16-CHIG,33- (LOC il0039)',
    habsPlateCount: 25,
    planImage: 'assets/plans/plan-casa-robie.svg',
    planCaption: {
      es: 'Redibujo esquemático HARQ · Casa Robie (referencia HABS ILL,16-CHIG,33- · 25 láminas)',
      en: 'HARQ Schematic Redraw · Robie House (ref. HABS ILL,16-CHIG,33- · 25 sheets)',
    },
    planSourceNote: {
      es: 'Redibujo HARQ en grafismo basalto-dorado sobre levantamiento HABS ILL,16-CHIG,33- (LOC il0039 · 25 láminas · sin restricciones conocidas).',
      en: 'HARQ basalt-gold schematic redraw referencing HABS ILL,16-CHIG,33- (LOC il0039 · 25 sheets · no known restrictions).',
    },
    conservationState: 'standing',
    estadoConservacionDetalle: 'Conservada y restaurada (Frank Lloyd Wright Trust); componente del bien serial UNESCO 1496rev (2019).',
    credit: {
      archivo: 'robie-house-flw.webp',
      autor: 'Teemu08',
      licencia: 'CC BY-SA 3.0',
      tituloCommons: 'Frederick C. Robie House.JPG',
      anchoOriginal: 3648,
      altoOriginal: 2736,
    },
  },
  taliesin: {
    designYears: { es: '1911 (Taliesin I) · 1914 (II) · 1925 (III)', en: '1911 (Taliesin I) · 1914 (II) · 1925 (III)' },
    builtYears: { es: '1911–1959 (reconstrucciones y ampliaciones sucesivas)', en: '1911–1959 (successive rebuilds & additions)' },
    habsSurveyCode: 'HABS WIS,56-SPGR,1- (LOC wi0376 · parcial Tan-Y-Deri)',
    habsPlateCount: 12,
    conservationState: 'standing',
    estadoConservacionDetalle: 'Conservado (Taliesin Preservation); bien serial UNESCO 1496rev (2019). HABS wi0376 documenta 12 láminas de Tan-Y-Deri (parcial).',
  },
  'casa-ennis': {
    newCover: FLW_V28 + 'ennis-house-flw.webp',
    designYears: { es: '1923', en: '1923' },
    builtYears: { es: '1924', en: '1924' },
    habsSurveyCode: 'HABS CAL,19-LOSAN,58- (LOC ca0227)',
    habsPlateCount: 1,
    conservationState: 'standing',
    estadoConservacionDetalle: 'Conservada como residencia privada tras consolidación estructural post-terremoto de 1994.',
    credit: {
      archivo: 'ennis-house-flw.webp',
      autor: 'Codera23',
      licencia: 'CC BY-SA 4.0',
      tituloCommons: 'Ennis House 1.jpg',
      anchoOriginal: 4032,
      altoOriginal: 3024,
    },
  },
  'casa-cascada': {
    newCover: FLW_V28 + 'fallingwater-flw.webp',
    designYears: { es: '1935', en: '1935' },
    builtYears: { es: '1936–1939 (casa de invitados 1938–1939)', en: '1936–1939 (guest house 1938–1939)' },
    habsSurveyCode: 'HABS PA,26-OHPY.V,1- / 1A- (LOC pa1690 + pa2187)',
    habsPlateCount: 15,
    planImage: 'assets/plans/plan-casa-cascada.svg',
    planCaption: {
      es: 'Redibujo esquemático HARQ · Casa de la Cascada (referencia HABS pa1690 · 15 láminas · escala ref. 1/4"=1\'-0")',
      en: 'HARQ Schematic Redraw · Fallingwater (ref. HABS pa1690 · 15 sheets · ref. scale 1/4"=1\'-0")',
    },
    planSourceNote: {
      es: 'Redibujo HARQ en grafismo basalto-dorado basado en HABS PA,26-OHPY.V,1- (LOC pa1690 · 15 láminas; planta 1ª 1/4"=1\'-0" ≈1:48, dib. John Fritsch, Peterson Prize 2010 · sin restricciones conocidas).',
      en: 'HARQ basalt-gold schematic redraw referencing HABS PA,26-OHPY.V,1- (LOC pa1690 · 15 sheets; 1st floor 1/4"=1\'-0" ≈1:48, del. John Fritsch, Peterson Prize 2010 · no known restrictions).',
    },
    conservationState: 'standing',
    estadoConservacionDetalle: 'Conservada y abierta al público (Western Pennsylvania Conservancy); voladizos postensados en 2002; bien serial UNESCO 1496rev (2019).',
    credit: {
      archivo: 'fallingwater-flw.webp',
      autor: 'fuzheado',
      licencia: 'CC BY-SA 2.0',
      tituloCommons: 'Fallingwater 20200718 2.jpg',
      anchoOriginal: 4032,
      altoOriginal: 3024,
    },
  },
  'sc-johnson': {
    newCover: FLW_V28 + 'johnson-wax-flw.webp',
    designYears: { es: '1936 (Administración) · 1943–1944 (Torre)', en: '1936 (Administration) · 1943–1944 (Tower)' },
    builtYears: { es: '1936–1939 (Administración) · 1947–1950 (Torre)', en: '1936–1939 (Administration) · 1947–1950 (Tower)' },
    conservationState: 'standing',
    estadoConservacionDetalle: 'Conservada como sede corporativa en Racine (National Historic Landmark, 1976). HABS wi0052 contiene solo fotografías y datos.',
    credit: {
      archivo: 'johnson-wax-flw.webp',
      autor: 'gillfoto',
      licencia: 'CC BY-SA 4.0',
      tituloCommons: 'FLW SC Johnson Admin Bldg 5573.jpg',
      anchoOriginal: 3000,
      altoOriginal: 2003,
    },
  },
  'guggenheim-ny': {
    newCover: FLW_V28 + 'guggenheim-ny-flw.webp',
    designYears: { es: '1943–1956 (múltiples revisiones)', en: '1943–1956 (multiple design revisions)' },
    builtYears: { es: '1956–1959 (inaugurado oct. 1959, póstumo)', en: '1956–1959 (opened Oct. 1959, posthumous)' },
    conservationState: 'standing',
    estadoConservacionDetalle: 'Conservado y restaurado (2005–2008); componente del bien serial UNESCO 1496rev (2019).',
    credit: {
      archivo: 'guggenheim-ny-flw.webp',
      autor: 'Ajay Suresh',
      licencia: 'CC BY 4.0',
      tituloCommons: 'Guggenheim Museum (55489982456).jpg',
      anchoOriginal: 5734,
      altoOriginal: 3823,
    },
  },
  'unity-temple-flw': {
    newCover: FLW_V28 + 'unity-temple-flw.webp',
    designYears: { es: '1905', en: '1905' },
    builtYears: { es: '1906–1909', en: '1906–1909' },
  },
};

const NEW_FLW_PLANS = new Set([
  'assets/plans/plan-unity-temple-flw.svg',
  'assets/plans/plan-darwin-martin-house-flw.svg',
  'assets/plans/plan-casa-robie.svg',
  'assets/plans/plan-casa-cascada.svg',
  'assets/plans/plan-price-tower-bartlesville.svg',
  'assets/plans/plan-taliesin-west-flw.svg',
]);

const WORKS_MEDIA_MAP = architectWorksMedia as Record<string, BenchmarkPlate[]>;

export function applyBenchmarkV28Enrichment(works: ArchiveWork[]): ArchiveWork[] {
  return works.map((work) => {
    let updated: ArchiveWork = work;

    // 1. Apply FLW benchmark cover upgrades (preserving previous cover in secondaryImages — conflict layer)
    const flwPatch = FLW_CATALOG_PATCHES[work.id];
    if (flwPatch) {
      const nextCover = flwPatch.newCover ?? work.image;
      const prevCover = work.image !== nextCover ? work.image : undefined;
      const mergedSecondary = Array.from(
        new Set([
          ...(prevCover ? [prevCover] : []),
          ...(work.secondaryImages ?? []),
        ].filter((src) => src && src !== nextCover)),
      );
      const mergedCredits = [...(work.creditosImagen ?? [])];
      if (flwPatch.credit && !mergedCredits.some((c) => c.archivo === flwPatch.credit!.archivo)) {
        mergedCredits.unshift(flwPatch.credit);
      }
      updated = {
        ...updated,
        image: nextCover,
        secondaryImages: mergedSecondary,
        designYears: updated.designYears ?? flwPatch.designYears,
        builtYears: updated.builtYears ?? flwPatch.builtYears,
        habsSurveyCode: updated.habsSurveyCode ?? flwPatch.habsSurveyCode,
        habsPlateCount: updated.habsPlateCount ?? flwPatch.habsPlateCount,
        planImage: updated.planImage ?? flwPatch.planImage,
        planCaption: updated.planCaption ?? flwPatch.planCaption,
        planSourceNote: updated.planSourceNote ?? flwPatch.planSourceNote,
        conservationState: updated.conservationState ?? flwPatch.conservationState,
        estadoConservacionDetalle: updated.estadoConservacionDetalle ?? flwPatch.estadoConservacionDetalle,
        creditosImagen: mergedCredits.length ? mergedCredits : updated.creditosImagen,
      };
    }

    // 2. Apply non-destructive high-res benchmark plates from architect update to exact matching works
    const extraPlates = WORKS_MEDIA_MAP[work.id];
    if (extraPlates && extraPlates.length > 0) {
      const extraSrcs = extraPlates.map((p) => p.src).filter((s) => s !== updated.image);
      const mergedSecondary = Array.from(
        new Set([...(updated.secondaryImages ?? []), ...extraSrcs]),
      );
      const mergedCredits = [...(updated.creditosImagen ?? [])];
      for (const p of extraPlates) {
        if (!mergedCredits.some((c) => c.archivo === p.archivo)) {
          mergedCredits.push({
            archivo: p.archivo,
            autor: p.autor,
            licencia: p.licencia,
            tituloCommons: p.tituloCommons,
            anchoOriginal: p.anchoOriginal,
            altoOriginal: p.altoOriginal,
          });
        }
      }
      updated = {
        ...updated,
        secondaryImages: mergedSecondary,
        creditosImagen: mergedCredits,
      };
    }

    // 3. Attach preserved original CAD plan path for side-by-side comparison on all 155 transformed HARQ plans
    if (
      updated.planImage &&
      updated.planImage.startsWith('assets/plans/') &&
      !updated.planImage.includes('/originals/') &&
      !NEW_FLW_PLANS.has(updated.planImage) &&
      !updated.planOriginalImage
    ) {
      updated = {
        ...updated,
        planOriginalImage: updated.planImage.replace('assets/plans/', 'assets/plans/originals/'),
        planSourceNote: updated.planSourceNote ?? {
          es: 'Redibujo HARQ en grafismo único basalto-dorado (#12100D / #C9A227) con capas SVG estructuradas, norte y escala gráfica. Plano original previo conservado para comparación directa.',
          en: 'HARQ unified basalt-gold redraw (#12100D / #C9A227) with structured SVG layers, north arrow, and graphic scale. Previous original plan preserved for side-by-side comparison.',
        },
      };
    }

    return updated;
  });
}

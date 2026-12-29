/**
 * Verified HABS (Historic American Buildings Survey · National Park Service / Library of Congress)
 * measured-drawing inventory and honest corpus audit for Frank Lloyd Wright (28-dic-2026).
 *
 * Hard rules enforced:
 * - Zero external links rendered in HARQ UI (all provenance rendered as plain-text archival citations).
 * - Original Wright drawings remain under copyright of the Frank Lloyd Wright Foundation (Avery Library / MoMA).
 * - Wasmuth Portfolio (1910/1911) plates carry Artists Rights Society (ARS) notices and are NOT treated as free PD in EU.
 * - Full 412 MB HABS archival plate scans (20 works · 293 plates · 319 files) reside in the Drive reference archive
 *   outside the web bundle; HARQ displays only verified counts, survey codes, scales, and clearly labeled HARQ redraws.
 */

export interface FlwHabsSurveyRecord {
  selectionNumber: number;
  workId?: string;
  nameEs: string;
  nameEn: string;
  habsCode: string;
  locId: string;
  plateCount: number;
  scope: 'completo' | 'parcial' | 'fotocopias_caveat';
  scaleNoteEs: string;
  scaleNoteEn: string;
  licenseEs: string;
  licenseEn: string;
  caveatEs?: string;
  caveatEn?: string;
}

export interface FlwCorpusHonestSummary {
  foundationDesignsTotal: number;
  foundationBuiltTotal: number;
  selectionAuditedTotal: number;
  worksActiveInHarq: number;
  selectionPendingNoCoords: number;
  habsWorksDocumented: number;
  habsPlatesTotal: number;
  habsFilesTotal: number;
  habsArchiveSizeMB: number;
  unesco2019Count: number;
  noteEs: string;
  noteEn: string;
}

export const FLW_CORPUS_SUMMARY: FlwCorpusHonestSummary = {
  foundationDesignsTotal: 1114,
  foundationBuiltTotal: 532,
  selectionAuditedTotal: 75,
  worksActiveInHarq: 24,
  selectionPendingNoCoords: 52,
  habsWorksDocumented: 20,
  habsPlatesTotal: 293,
  habsFilesTotal: 319,
  habsArchiveSizeMB: 412,
  unesco2019Count: 8,
  noteEs:
    'La selección ampliada de 75 obras no es la obra completa (Frank Lloyd Wright Foundation documenta 1.114 proyectos y 532 construidos). En HARQ están activas 24 fichas geolocalizadas (incluidos los 8 hitos UNESCO 2019) y 52 obras adicionales de la selección quedan registradas como pendientes de coordenadas institucionales y ficha verificada. Los dibujos originales de Wright permanecen bajo derechos de la Frank Lloyd Wright Foundation (Avery Library, Columbia / MoMA).',
  noteEn:
    'The expanded 75-work selection is not the complete oeuvre (the Frank Lloyd Wright Foundation documents 1,114 designs and 532 built works). HARQ currently hosts 24 geolocated monographs (including all 8 UNESCO 2019 sites), while 52 further works from the selection remain honestly logged as pending verified institutional coordinates and records. Original Wright drawings remain under Frank Lloyd Wright Foundation copyright (Avery Library, Columbia / MoMA).',
};

export const FLW_HABS_SURVEYS: FlwHabsSurveyRecord[] = [
  {
    selectionNumber: 3,
    nameEs: 'Casa James A. Charnley',
    nameEn: 'James A. Charnley House',
    habsCode: 'HABS ILL,16-CHIG,12-',
    locId: 'LOC il0103',
    plateCount: 8,
    scope: 'completo',
    scaleNoteEs: 'Levantamiento medido HABS (escala impresa en cajetín)',
    scaleNoteEn: 'HABS measured drawing set (scale printed per sheet)',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 5,
    nameEs: 'Casa William H. Winslow',
    nameEn: 'William H. Winslow House',
    habsCode: 'HABS ILL,16-RIVFO,1-',
    locId: 'LOC il0316',
    plateCount: 5,
    scope: 'completo',
    scaleNoteEs: 'Levantamiento medido HABS (plantas y alzados)',
    scaleNoteEn: 'HABS measured drawing set (plans & elevations)',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 8,
    nameEs: 'Casa Isidore H. Heller',
    nameEn: 'Isidore H. Heller House',
    habsCode: 'HABS ILL,16-CHIG,48-',
    locId: 'LOC il0125',
    plateCount: 4,
    scope: 'completo',
    scaleNoteEs: 'Levantamiento medido HABS (4 láminas)',
    scaleNoteEn: 'HABS measured drawing set (4 sheets)',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 11,
    nameEs: 'Casa B. Harley Bradley',
    nameEn: 'B. Harley Bradley House',
    habsCode: 'HABS IL-327',
    locId: 'LOC il0985',
    plateCount: 25,
    scope: 'completo',
    scaleNoteEs: 'Levantamiento completo de 25 láminas HABS',
    scaleNoteEn: 'Complete 25-sheet HABS measured survey',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 14,
    nameEs: 'Casa Dana-Thomas',
    nameEn: 'Dana-Thomas House',
    habsCode: 'HABS ILL,84-SPRIF,3-',
    locId: 'LOC il0740',
    plateCount: 15,
    scope: 'completo',
    scaleNoteEs: '15 láminas medidas HABS',
    scaleNoteEn: '15 measured HABS sheets',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 16,
    workId: 'darwin-martin-house-flw',
    nameEs: 'Complejo Darwin D. Martin',
    nameEn: 'Darwin D. Martin House Complex',
    habsCode: 'HABS NY,15-BUF,5-',
    locId: 'LOC ny0203',
    plateCount: 27,
    scope: 'completo',
    scaleNoteEs: '27 láminas medidas HABS (plantas, alzados, secciones y detalles)',
    scaleNoteEn: '27 measured HABS plates (plans, elevations, sections & details)',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 19,
    workId: 'unity-temple-flw',
    nameEs: 'Unity Temple',
    nameEn: 'Unity Temple',
    habsCode: 'HABS ILL,16-OAKPA,3- (ILL-1093)',
    locId: 'LOC il0318',
    plateCount: 7,
    scope: 'completo',
    scaleNoteEs: '7 láminas medidas HABS · alzado N 1/8"=1\'-0" (≈1:96), dib. Allan Steenhusen 1967',
    scaleNoteEn: '7 measured HABS plates · N elevation 1/8"=1\'-0" (≈1:96), del. Allan Steenhusen 1967',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 20,
    nameEs: 'Casa Avery Coonley',
    nameEn: 'Avery Coonley House',
    habsCode: 'HABS ILL,16-RIVSI,2-',
    locId: 'LOC il0314',
    plateCount: 17,
    scope: 'completo',
    scaleNoteEs: '17 láminas medidas HABS',
    scaleNoteEn: '17 measured HABS plates',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 21,
    workId: 'casa-robie',
    nameEs: 'Casa Frederick C. Robie',
    nameEn: 'Frederick C. Robie House',
    habsCode: 'HABS ILL,16-CHIG,33-',
    locId: 'LOC il0039',
    plateCount: 25,
    scope: 'completo',
    scaleNoteEs: '25 láminas medidas HABS (plantas, secciones, alzados y carpinterías)',
    scaleNoteEn: '25 measured HABS plates (plans, sections, elevations & millwork)',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 24,
    workId: 'taliesin',
    nameEs: 'Taliesin (Tan-Y-Deri · parcial)',
    nameEn: 'Taliesin (Tan-Y-Deri · partial)',
    habsCode: 'HABS WIS,56-SPGR,1-',
    locId: 'LOC wi0376',
    plateCount: 12,
    scope: 'parcial',
    scaleNoteEs: '12 láminas medidas HABS (corresponde a Tan-Y-Deri, no la casa principal)',
    scaleNoteEn: '12 measured HABS plates (covers Tan-Y-Deri, not the main Taliesin house)',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 28,
    workId: 'hollyhock-house-flw',
    nameEs: 'Hollyhock House / Barnsdall Park',
    nameEn: 'Hollyhock House / Barnsdall Park',
    habsCode: 'HABS CAL,19-LOSAN,55-',
    locId: 'LOC ca1386',
    plateCount: 5,
    scope: 'parcial',
    scaleNoteEs: '5 láminas de emplazamiento y parcela (sin planta interior en HABS; planta en Avery/Foundation)',
    scaleNoteEn: '5 site/parcel plates (no interior plan in HABS; interior drawings held by Avery/Foundation)',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 30,
    nameEs: 'Casa John Storer',
    nameEn: 'John Storer House',
    habsCode: 'HABS CAL,19-LOSAN,70-',
    locId: 'LOC ca0268',
    plateCount: 7,
    scope: 'completo',
    scaleNoteEs: '7 láminas medidas HABS',
    scaleNoteEn: '7 measured HABS plates',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 31,
    workId: 'freeman-house-flw',
    nameEs: 'Casa Samuel Freeman',
    nameEn: 'Samuel Freeman House',
    habsCode: 'HABS CAL,19-LOSAN,62-',
    locId: 'LOC ca0228',
    plateCount: 7,
    scope: 'completo',
    scaleNoteEs: '7 láminas medidas HABS (sistema Textile Block)',
    scaleNoteEn: '7 measured HABS plates (Textile Block system)',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 32,
    workId: 'casa-ennis',
    nameEs: 'Casa Ennis',
    nameEn: 'Ennis House',
    habsCode: 'HABS CAL,19-LOSAN,58-',
    locId: 'LOC ca0227',
    plateCount: 1,
    scope: 'parcial',
    scaleNoteEs: '1 lámina HABS localizada en LOC',
    scaleNoteEn: '1 HABS sheet located in LOC',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 38,
    workId: 'casa-cascada',
    nameEs: 'Casa de la Cascada y Casa de Invitados',
    nameEn: 'Fallingwater & Guest House',
    habsCode: 'HABS PA,26-OHPY.V,1- / 1A-',
    locId: 'LOC pa1690 + pa2187',
    plateCount: 15,
    scope: 'completo',
    scaleNoteEs: '15 láminas medidas HABS · planta 1ª 1/4"=1\'-0" (≈1:48), dib. John Fritsch, Peterson Prize 2010',
    scaleNoteEn: '15 measured HABS plates · 1st floor 1/4"=1\'-0" (≈1:48), del. John Fritsch, Peterson Prize 2010',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 43,
    workId: 'taliesin-west-flw',
    nameEs: 'Taliesin West (7 sub-surveys UTSA)',
    nameEn: 'Taliesin West (7 UTSA sub-surveys)',
    habsCode: 'HABS AZ-218-A…G',
    locId: 'LOC az0668–az0718',
    plateCount: 57,
    scope: 'completo',
    scaleNoteEs: '57 láminas (A Comedor original, B Cabaret, C Oficina formal, D Estudio dibujo, E Comedor, F Sala Peters, G Garden Room)',
    scaleNoteEn: '57 plates (A Original Dining, B Cabaret, C Formal Office, D Drafting Studio, E Dining, F Peters Conf., G Garden Room)',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
    caveatEs: 'El survey general AZ-218 (31 dibujos) no liberó copyright y permanece restringido.',
    caveatEn: 'General survey AZ-218 (31 drawings) remains under copyright restriction.',
  },
  {
    selectionNumber: 44,
    nameEs: 'Florida Southern College',
    nameEn: 'Florida Southern College',
    habsCode: 'HABS FLA,53-LAKE,1-',
    locId: 'LOC fl0188',
    plateCount: 24,
    scope: 'fotocopias_caveat',
    scaleNoteEs: '24 láminas de planta (fotocopias de blueprints en survey HABS)',
    scaleNoteEn: '24 floor-plan plates (photocopies of blueprints inside HABS survey)',
    licenseEs: 'Commons Public Domain (con cautela legal UE por copia de blueprints de Wright)',
    licenseEn: 'Commons Public Domain (with EU copyright caution for copied Wright blueprints)',
  },
  {
    selectionNumber: 49,
    nameEs: 'Casa Pope-Leighey',
    nameEn: 'Pope-Leighey House',
    habsCode: 'HABS VA,30-FALCH,2-',
    locId: 'LOC va0437',
    plateCount: 9,
    scope: 'fotocopias_caveat',
    scaleNoteEs: '9 láminas HABS (incluye copias de dibujos medidos rev. 1940)',
    scaleNoteEn: '9 HABS sheets (includes copies of 1940 measured drawings)',
    licenseEs: 'HABS / Library of Congress (cautela en copias de planos originales)',
    licenseEn: 'HABS / Library of Congress (caution on copied original drawings)',
  },
  {
    selectionNumber: 65,
    workId: 'price-tower-bartlesville',
    nameEs: 'Price Tower',
    nameEn: 'Price Tower',
    habsCode: 'HABS OK-67',
    locId: 'LOC ok0106',
    plateCount: 17,
    scope: 'completo',
    scaleNoteEs: '17 láminas medidas HABS (núcleo cruciforme, plantas tipo y alzados)',
    scaleNoteEn: '17 measured HABS sheets (cruciform core, typical floors & elevations)',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
  {
    selectionNumber: 68,
    nameEs: 'Casa Christian (Samara)',
    nameEn: 'Christian House (Samara)',
    habsCode: 'HABS IN-247',
    locId: 'LOC in0561',
    plateCount: 6,
    scope: 'parcial',
    scaleNoteEs: '6 de 16 láminas documentadas (emplazamiento, planta, alzados y secciones)',
    scaleNoteEn: '6 of 16 plates documented (site, plan, elevations & sections)',
    licenseEs: 'HABS / Library of Congress · Sin restricciones conocidas (Gob. EE. UU.)',
    licenseEn: 'HABS / Library of Congress · No known restrictions (U.S. Gov.)',
  },
];

export const FLW_HABS_BY_WORK_ID: Record<string, FlwHabsSurveyRecord> = Object.fromEntries(
  FLW_HABS_SURVEYS.filter((r): r is FlwHabsSurveyRecord & { workId: string } => Boolean(r.workId)).map((r) => [
    r.workId,
    r,
  ]),
);

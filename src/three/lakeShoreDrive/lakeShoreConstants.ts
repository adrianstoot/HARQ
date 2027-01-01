import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * 860–880 North Lake Shore Drive Apartments — Streeterville, Chicago (1948–1951)
 * Architect: Ludwig Mies van der Rohe · Structural Engineer: Frank Kornacker
 * Exact Real Surveyed Site: 41.89885° N, 87.61889° W · Aligned 0.0° to Chicago Street Grid (+X = Lake Michigan East!)
 *
 * Real Surveyed Orthogonal L-Plan Footprints locked 1:1 to Esri 2K Orthophoto:
 *  - Tower 860 (South, E–W axis, 5 × 3 bays @ 21 ft = 6.4 m): 32.0 × 19.2 m centered at (6.6, +19.8)
 *  - Tower 880 (North, N–S axis, 3 × 5 bays @ 21 ft = 6.4 m): 19.2 × 32.0 m centered at (-6.9, -19.6)
 */
export const PY = 0.68;          // Unified Roman Travertine trapezoidal lakefront stylobate plinth
export const BAY = 6.4;          // Exact 21 ft (6.4 m) square steel structural bay module
export const LOBBY_H = 6.4;      // Towering double-height 21 ft clear glass lobby on black steel pilotis
export const FL_H = 2.98;        // 25 residential floors above lobby (74.5 m)
export const RES_FLOORS = 25;
export const SHAFT_H = RES_FLOORS * FL_H; // 74.5 m
export const TOP_Y = PY + LOBBY_H + SHAFT_H; // 81.58 m (~268 ft / 82 m exact!)

export interface LsdTowerSpec {
  id: '860' | '880';
  cx: number;
  cz: number;
  nx: number;
  nz: number;
}

export const LSD_TOWERS: LsdTowerSpec[] = [
  { id: '860', cx: 6.6, cz: 19.8, nx: 5, nz: 3 },   // 860 N Lake Shore Drive (32.0 × 19.2 m, E–W axis!)
  { id: '880', cx: -6.9, cz: -19.6, nx: 3, nz: 5 }, // 880 N Lake Shore Drive (19.2 × 32.0 m, N–S axis!)
];

export const LAKE_SHORE_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Lake Shore Drive, Lago Míchigan y 45 torres GIS (inc. Esplanade 900)', en: '01 · Lake Shore Drive, Lake Michigan & 45 GIS towers (incl. Mies 900 Esplanade)' },
  { key: 'plaza', es: '02 · Plaza trapezoidal de travertino romano y escalinata al lago', en: '02 · Trapezoidal Roman travertine plaza podium & lakefront steps' },
  { key: 'structure', es: '03 · Retícula 6,4 × 6,4 m (5×3 crujías), pilotes negros y núcleos', en: '03 · 6.4 × 6.4 m steel grid (5×3 bays), black pilotis & cores' },
  { key: 'curtainwall', es: '04 · «Piel y huesos»: perfiles I de acero negro soldados (26 plantas)', en: '04 · «Skin and bones» welded black steel I-beam curtain wall (26 stories)' },
  { key: 'glazing', es: '05 · Vidrio residencial, cortinas grises uniformes y vestíbulos transparentes', en: '05 · Residential glass, uniform grey drapes & crystal lobby glass' },
  { key: 'lobbies', es: '06 · Vestíbulos en acero cepillado/travertino y marquesina de unión', en: '06 · Brushed-stainless/travertine lobbies & connecting steel canopy' },
  { key: 'interior', es: '07 · Forjados modulados, luz interior cálida y remates técnicos', en: '07 · Modulated residential slabs, warm night bands & roof penthouses' },
];

export const LAKE_SHORE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Torres gemelas 860–880 en L frente al Lago Míchigan (vista 3/4)',
    labelEn: 'Twin 860–880 L-plan towers facing Lake Michigan (3/4 view)',
    pos: [122, 46, -54],
    lookAt: [0, 38, 2],
    detailEs: 'Prototipo definitivo del rascacielos moderno de acero y vidrio (1951): dos prismas idénticos de 26 plantas rotados a 90° sobre travertino para abrir vistas diagonales al Lago Míchigan.',
    detailEn: 'Definitive prototype of the modern glass-and-steel high-rise (1951): twin identical 26-story prisms rotated 90° on travertine to frame unobstructed Lake Michigan views.',
  },
  {
    id: 'plaza-canopy',
    labelEs: 'Plaza de travertino, pilotes negros y marquesina de unión (1,75 m)',
    labelEn: 'Travertine plaza, black-steel pilotis & connecting canopy (1.75 m)',
    pos: [24.5, 2.55, -2.5],
    lookAt: [-4.5, 8.2, -6.5],
    detailEs: 'Al elevar ambas torres sobre pilotes metálicos de 6,4 m, el pavimento continuo de travertino romano fluye sin obstáculos bajo los vestíbulos acristalados unidos por una marquesina mínima.',
    detailEn: 'Lifting both towers onto 6.4 m black steel pilotis lets continuous Roman travertine paving flow freely beneath crystal-clear glass lobbies joined by a minimal steel canopy.',
  },
  {
    id: 'corner-detail',
    labelEs: 'Detalle tectónico: esquina miesiana, perfiles I y cortinas uniformes',
    labelEn: 'Tectonic detail: Miesian corner, welded I-beams & uniform drapes',
    pos: [36, 36, 40],
    lookAt: [16, 34, 24],
    detailEs: 'Al quedar el acero estructural oculto tras el hormigón ignífugo, Mies suelda perfiles I en negro mate cada 1,6 m y unifica todas las cortinas residenciales en gris neutro.',
    detailEn: 'With structural steel encased in fireproof concrete, Mies welded matte-black steel I-beams every 1.6 m and mandated uniform light-grey draperies across all 288 apartments.',
  },
  {
    id: 'lobby-860',
    labelEs: 'Vestíbulo transparente de la Torre 860 (acero cepillado y travertino)',
    labelEn: 'Tower 860 recessed glass lobby (brushed steel & travertine)',
    pos: [11.5, 2.55, 1.0],
    lookAt: [6.6, 3.1, 16.5],
    detailEs: 'Cerramiento de vidrio transparente retranqueado tras los pilotes perimetrales, exhibiendo el núcleo de ascensores en acero cepillado, techo luminoso y pavimento de travertino.',
    detailEn: 'Crystal-clear lobby glazing recessed cleanly inside the black perimeter pilotis, revealing brushed stainless elevator cores, luminous soffits, and Roman travertine floors.',
  },
  {
    id: 'lakefront',
    labelEs: 'Diálogo con Lake Shore Drive, Esplanade 900 y el Lago Míchigan',
    labelEn: 'Dialogue with Lake Shore Drive, 900 Esplanade & Lake Michigan',
    pos: [152, 46, 86],
    lookAt: [-4, 38, -8],
    detailEs: 'Desde el corredor costero del Lago Míchigan se aprecia el diálogo directo entre 860–880 Lake Shore Drive (1951) y las vecinas torres 900–910 Esplanade (1956), también obra de Mies.',
    detailEn: 'From Chicago’s Lake Michigan shoreline, 860–880 Lake Shore Drive (1951) converses directly with Mies’s neighboring 900–910 Esplanade Apartments (1956) one block north.',
  },
  {
    id: 'crown',
    labelEs: 'Remate prismático puro y retícula estructural de 26 plantas (+82 m)',
    labelEn: 'Pure prismatic crown & 26-story structural grid (+82 m)',
    pos: [52, 92, 46],
    lookAt: [0, 74, 0],
    detailEs: 'Sin cornisas ornamentales ni retranqueos escalonados: la estricta retícula modular de 5×3 crujías remata en una banda metálica negra nítida a 82 metros sobre el lago.',
    detailEn: 'Devoid of historicist setbacks or applied ornament, the strict 5×3 steel module ends in a razor-crisp black steel coping 82 meters above Lake Michigan.',
  },
  {
    id: 'plan-l',
    labelEs: 'Vista aérea real · Streeterville & Lago Míchigan (45 torres GIS)',
    labelEn: 'Real Aerial · Streeterville & Lake Michigan (45 GIS towers)',
    pos: [148, 152, 84],
    lookAt: [-8, 22, -4],
    detailEs: 'Emplazamiento real sobre ortofoto 2K alineada a 0°: la parcela trapezoidal frente a la curva diagonal de Lake Shore Drive y el espejo azul del Lago Míchigan.',
    detailEn: 'Exact surveyed parcel over 0°-aligned 2K orthophoto: the trapezoidal Roman travertine plinth fronting diagonal Lake Shore Drive and the turquoise expanse of Lake Michigan.',
  },
];

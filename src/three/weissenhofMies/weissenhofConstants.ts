import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Weissenhof Estate Apartment Block (Bloque de Viviendas de la Weissenhofsiedlung)
 * Architect: Ludwig Mies van der Rohe · 1927 · Am Weissenhof 14–20, Stuttgart (48.80025° N, 9.17742° E)
 */
export const BLOCK_L = 72.0;   // Exact 72.0 m length (18 bays × 4.0 m structural steel grid)
export const BLOCK_W = 11.4;   // 11.4 m depth
export const BASE_Y = 0.85;    // Stone hillside plinth height
export const FL_H = 3.15;      // 4 stories × 3.15 m = 12.60 m
export const FLOORS = 4;
export const ROOF_Y = BASE_Y + FLOORS * FL_H; // 13.45 m communal rooftop deck
export const CORE_XS = [-27, -9, 9, 27] as const; // Four Zweispänner stair cores (Am Weissenhof 14, 16, 18, 20)

export const WEISSENHOF_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Ladera real de Stuttgart (64 edificios GIS Weissenhofsiedlung)', en: '01 · Real Stuttgart Killesberg hillside (64 Weissenhof GIS buildings)' },
  { key: 'skeleton', es: '02 · Esqueleto metálico modular (57 pilares · 19 crujías · 4 núcleos)', en: '02 · Prefabricated steel skeleton (57 columns · 19 bays · 4 stair cores)' },
  { key: 'envelope', es: '03 · Cerramiento ligero blanco en cal y portales Am Weissenhof 14–20', en: '03 · Non-load-bearing white stucco skin & Am Weissenhof 14–20 portals' },
  { key: 'windows', es: '04 · Ventanas corridas horizontales de 72 m y cajas de escalera acristaladas', en: '04 · Continuous 72 m horizontal ribbon windows & vertical stair glass' },
  { key: 'partitions', es: '05 · Planta libre flexible: 24 viviendas, tabiques móviles y sillas MR10', en: '05 · Flexible open plan: 24 apartments, movable walls & 1927 MR10 chairs' },
  { key: 'rooftop', es: '06 · Terraza comunitaria en azotea (+13,45 m), lavaderos y pérgola', en: '06 · Communal rooftop terrace (+13.45 m), laundry pavilions & pergola' },
  { key: 'balconies', es: '07 · Logias sur retranqueadas en esquina y marquesinas de acceso', en: '07 · Recessed South corner loggias & cantilevered entry canopies' },
];

export const WEISSENHOF_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Bloque lineal blanco de 72 m sobre la ladera (vista 3/4 SE)',
    labelEn: '72 m white modernist slab on Stuttgart hillside (SE 3/4 view)',
    pos: [50, 14.5, 45],
    lookAt: [0, 6.8, 0],
    detailEs: 'Pieza coronadora de la exposición Die Wohnung (1927): volumen prismático horizontal de 72 m revocado en blanco con ventanas corridas ininterrumpidas mirando al valle de Stuttgart.',
    detailEn: 'Crowning slab of the 1927 Werkbund Exhibition: a crisp 72 m white stucco horizontal prism with continuous ribbon windows overlooking the Stuttgart valley.',
  },
  {
    id: 'north-entries',
    labelEs: 'Fachada norte (Am Weissenhof 14–20): 4 núcleos de escalera',
    labelEn: 'North street facade (Am Weissenhof 14–20): 4 stair cores',
    pos: [-36, 5.6, -24.5],
    lookAt: [-4, 5.2, -5.6],
    detailEs: 'Tipología Zweispänner: cuatro portales numerados (14, 16, 18, 20) con marquesinas planas y rasgaduras verticales acristaladas señalan los núcleos fijos de escalera y húmedos.',
    detailEn: 'Zweispänner collective housing logic: four numbered portals (14–20) with flat canopies and vertical stair glazing mark the fixed circulation and wet cores.',
  },
  {
    id: 'ribbon-detail',
    labelEs: 'Detalle tectónico: banda continua de ventanas y esqueleto',
    labelEn: 'Tectonic detail: horizontal ribbon glazing & steel frame',
    pos: [18.5, 6.8, 17.5],
    lookAt: [6.0, 6.8, 5.2],
    detailEs: 'El esqueleto metálico independiente libera el muro exterior de toda carga, permitiendo rasgar horizontalmente el vidrio de fachada a fachada sin machones pesados.',
    detailEn: 'The independent steel cage frees the facade from structural loads, enabling taut horizontal glass ribbons regulated strictly by the 4 m bay module.',
  },
  {
    id: 'flexible-flat',
    labelEs: 'Interior flexible: tabiques de madera y sillas MR10 (1,70 m)',
    labelEn: 'Flexible open-plan apartment & 1927 MR10 cantilever chairs (1.70 m)',
    pos: [-14.2, 5.75, 2.2],
    lookAt: [-8.6, 5.10, 0.8],
    detailEs: 'Tabiques desmontables de contrachapado y piedra pómez permiten configurar 18 distribuciones distintas en 24 viviendas; aquí debutaron las célebres sillas tubulares MR10 de Mies.',
    detailEn: 'Demountable plywood partitions yield 18 distinct floor layouts across 24 units—where Mies van der Rohe debuted his tubular chrome MR10 cantilever chairs.',
  },
  {
    id: 'rooftop',
    labelEs: 'Terraza-jardín en azotea (+13,45 m) y pabellones de lavadero',
    labelEn: 'Communal rooftop terrace (+13.45 m) & laundry pavilions',
    pos: [28.0, 17.8, 16.5],
    lookAt: [-6.0, 14.0, 0],
    detailEs: 'La cubierta plana sustituye el tejado inclinado tradicional por una terraza colectiva con barandillas náuticas tubulares, pérgola de secado y lavaderos panorámicos.',
    detailEn: 'A flat communal roof deck replaces the pitched attic with nautical tubular railings, steel drying pergola, and white rooftop laundry pavilions.',
  },
  {
    id: 'terrace-eye',
    labelEs: 'Escala peatonal desde el jardín sur escalonado (1,70 m)',
    labelEn: 'Pedestrian scale from the terraced South lawn (1.70 m)',
    pos: [-22.0, 1.85, 22.0],
    lookAt: [2.0, 6.8, 0],
    detailEs: 'Desde la pradera ajardinada escalonada, el basamento de piedra y la nitidez horizontal del bloque instauran el canon del Estilo Internacional europeo.',
    detailEn: 'From the sloped Werkbund lawn below, the stone plinth and serene horizontal banding establish the blueprint of the European International Style.',
  },
  {
    id: 'plan-estate',
    labelEs: 'Vista aérea real · Weissenhofsiedlung, Stuttgart (64 edificios GIS)',
    labelEn: 'Real Aerial · Weissenhofsiedlung, Stuttgart (64 GIS buildings)',
    pos: [48, 72, 78],
    lookAt: [0, 4, 0],
    detailEs: 'Emplazamiento real en Am Weissenhof 14–20 (Stuttgart) sobre ortofoto 2K alineada a 0°: bloque director de Mies coronando las viviendas de Le Corbusier, Oud, Stam y Scharoun.',
    detailEn: 'Exact surveyed Am Weissenhof 14–20 siting over aligned 2K orthophoto & 64 Stuttgart GIS buildings: Mies’s 72 m crowning slab above the 1927 Werkbund estate.',
  },
];

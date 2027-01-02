import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Looshaus — Goldman & Salatsch Building (Michaelerplatz 3, Innere Stadt, Vienna, 1909–1911)
 * Architect: Adolf Loos · Coordinates: 48.208490° N, 16.366678° E · Locked 0.00° (`rotDeg = -12.00°`)
 *
 * Orientation locked 1:1 to real Vienna Innere Stadt aerial orthophoto:
 *   +Z = Michaelerplatz Roundabout, Roman Vindobona excavations & Baroque Imperial Hofburg Palace (Michaelertrakt)!
 *   -X = Herrengasse & Palais Herberstein · +X = Kohlmarkt, Großes Michaelerhaus & Michaelerkirche!
 */
export const LOOS_W = 24.0;      // X ∈ [-12.0, +12.0] along Michaelerplatz
export const LOOS_D = 22.0;      // Z ∈ [-11.0, +11.0]
export const BASE_H = 8.40;      // Two-story Euboean green Cipollino marble commercial base (GF 4.8m + Mezz 3.6m)
export const SHAFT_H = 14.0;     // Four unornamented white residential stories (Y ∈ [8.40, 22.40])
export const ROOF_H = 5.20;      // Patinated verdigris copper Viennese mansard roof (Y ∈ [22.40, 27.60])
export const WALL_T = 0.48;

export const LOOSHAUS_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Michaelerplatz, Palacio Imperial Hofburg y 57 edificios GIS Viena', en: '01 · Michaelerplatz, Imperial Hofburg Palace & 57 Vienna GIS buildings' },
  { key: 'structure', es: '02 · Esqueleto pionero de hormigón armado (Eisenbeton) y forjados libres', en: '02 · Pioneering reinforced-concrete frame (Eisenbeton) & open slabs' },
  { key: 'cipollinoBase', es: '03 · Zócalo en mármol Cipollino verde de Eubea y 4 columnas toscanas', en: '03 · Euboean green Cipollino marble base & 4 Tuscan monolith columns' },
  { key: 'mezzanineBays', es: '04 · Viga de cobre estructural y miradores ingleses de entreplanta', en: '04 · Patinated copper steel lintel & English multi-pane mezzanine bays' },
  { key: 'whiteShaft', es: '05 · Cuerpo residencial blanco («casa sin cejas») y jardineras de bronce', en: '05 · Unornamented white residential shaft («no eyebrows») & flower boxes' },
  { key: 'copperRoof', es: '06 · Cubierta amansardada en cobre verde patinado y buhardillas', en: '06 · Patinated verdigris copper Viennese mansard roof & dormers' },
  { key: 'tailorInterior', es: '07 · Sastrería Goldman & Salatsch: caoba, latón y escalera Raumplan', en: '07 · Goldman & Salatsch tailoring salon: mahogany, brass & stairs' },
];

export const LOOSHAUS_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'michaelerplatz',
    labelEs: 'Alzado a Michaelerplatz: zócalo Cipollino y «casa sin cejas» (3/4)',
    labelEn: 'Michaelerplatz elevation: Cipollino base & «house without eyebrows» (3/4)',
    pos: [14.0, 14.5, 48.0],
    lookAt: [0.0, 13.5, 4.0],
    detailEs: 'Frente a la fachada barroca del Palacio Imperial Hofburg, Adolf Loos opone el lujo táctil del mármol Cipollino griego del zócalo comercial a la severidad blanca sin molduras de las viviendas.',
    detailEn: 'Facing the Baroque Imperial Hofburg Palace, Adolf Loos contrasts sumptuous Euboean green Cipollino marble on the commercial base with stark, molding-free white residential upper stories.',
  },
  {
    id: 'tuscan-colonnade',
    labelEs: 'Columnata toscana monolítica en Cipollino y viga de cobre (1,70 m)',
    labelEn: 'Monolithic Cipollino Tuscan colonnade & copper beam (1.70 m)',
    pos: [5.5, 2.55, 23.5],
    lookAt: [0.0, 4.3, 9.5],
    detailEs: 'Cuatro columnas toscanas monolíticas extraídas por Loos en Eubea flanquean la entrada de Goldman & Salatsch bajo una viga revestida en cobre que declara honestamente la estructura interior.',
    detailEn: 'Four unfluted Tuscan monolith columns quarried by Loos in Euboea frame the Goldman & Salatsch portal beneath a copper-clad steel crossbeam declaring the concrete skeleton behind.',
  },
  {
    id: 'mezzanine-bays',
    labelEs: 'Entreplanta: miradores ingleses y jardineras de bronce (Blumenkästen)',
    labelEn: 'Mezzanine detail: English bow bay windows & bronze flower boxes',
    pos: [-9.5, 8.8, 25.0],
    lookAt: [0.0, 8.8, 10.5],
    detailEs: 'Los elegantes miradores cuadriculados de inspiración inglesa iluminan la entreplanta de sastrería; sobre ellos, las jardineras de bronce sellaron el célebre compromiso con el Ayuntamiento de Viena.',
    detailEn: 'English-inspired multi-pane bow windows brighten the tailoring mezzanine, topped by the cast-bronze flower boxes required by Vienna’s city authorities to end the 1910 scandal.',
  },
  {
    id: 'tailor-salon',
    labelEs: 'Interior de Goldman & Salatsch: caoba, latón y escalera Raumplan',
    labelEn: 'Goldman & Salatsch interior: mahogany, brass & Raumplan stair',
    pos: [6.8, 2.35, 5.2],
    lookAt: [-2.0, 3.1, -4.5],
    detailEs: 'Gracias al esqueleto de hormigón armado pionero en Viena, la planta baja se abre sin muros de carga en un salón de sastrería revestido de caoba oscura, espejos y escaleras a la entreplanta.',
    detailEn: 'Enabled by Vienna’s pioneering concrete skeleton, the open-span bespoke tailor’s showroom unfolds in dark Honduran mahogany vitrines, checkerboard marble and mezzanine stairs.',
  },
  {
    id: 'hofburg-dialogue',
    labelEs: 'Diálogo urbano: frente al Palacio Imperial Hofburg (Michaelertrakt)',
    labelEn: 'Urban clash: facing the Baroque Imperial Hofburg across the square',
    pos: [-11.5, 16.5, 56.0],
    lookAt: [1.0, 12.5, 12.0],
    detailEs: 'Cuentan las crónicas que el emperador Francisco José evitaba cruzar Michaelerplatz para no ver la fachada desnuda de Loos, hoy piedra angular de la arquitectura moderna europea.',
    detailEn: 'Legend tells that Emperor Franz Joseph avoided Michaelerplatz rather than face Loos’s unornamented facade—today revered as a foundational monument of European modernism.',
  },
  {
    id: 'copper-mansard',
    labelEs: 'Remate urbano: cubierta amansardada en cobre verde patinado',
    labelEn: 'Viennese skyline crown: patinated verdigris copper mansard roof',
    pos: [16.5, 27.5, 36.0],
    lookAt: [0.0, 22.5, 2.0],
    detailEs: 'Lejos de romper con la ciudad histórica, Loos enrasa la cornisa y la mansarda de cobre patinado con la altura exacta de Palais Herberstein y el tejido barroco de la Innere Stadt.',
    detailEn: 'Far from fighting historic Vienna, Loos aligns the cornice and green-copper mansard with the exact eaves of Palais Herberstein and neighboring Baroque Innere Stadt town palaces.',
  },
  {
    id: 'aerial-square',
    labelEs: 'Vista aérea real · Michaelerplatz, Hofburg y Viena (57 edificios GIS)',
    labelEn: 'Real Aerial · Michaelerplatz, Hofburg & Vienna (57 GIS buildings)',
    pos: [-24.0, 56.0, 74.0],
    lookAt: [2.0, 11.0, 16.0],
    detailEs: 'Ortofoto 2K real alineada a 0,00°: el Looshaus media con precisión entre la rotonda imperial del Hofburg (Michaelertrakt), Herrengasse, Kohlmarkt y la iglesia de Michaelerkirche.',
    detailEn: '0.00°-aligned 2K aerial orthophoto: the Looshaus anchors the exact urban pivot between the Imperial Hofburg roundabout, Herrengasse, Kohlmarkt and Michaelerkirche.',
  },
];

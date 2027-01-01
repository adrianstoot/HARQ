import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Cimitero di San Cataldo — Modena, Emilia-Romagna, Italy (1971–1984)
 * Architects: Aldo Rossi & Gianni Braghieri
 * Coordinates: 44.66085° N, 10.90415° E · Aligned 0.00° to Rossi's Porticoes & Cesare Costa's 1858 Cemetery (+X East!)
 */
export const BASE_Y = 0.24;
export const CZ = 16.0;          // Hollow Terracotta Ossuary Cube center Z
export const CUBE_S = 20.0;      // Exact 20 × 20 × 20 m cube archetype
export const CUBE_T = 1.15;      // Monumental 1.15 m deep perforated masonry walls
export const CY0 = BASE_Y + 0.36; // Cube interior stone floor datum (+0.60 m)
export const CONE_Z = -41.5;     // Truncated Conical Common Grave center Z
export const CONE_H = 28.0;      // 28 m hollow Emilian brick chimney-cone
export const CONE_R_BOT = 7.4;
export const CONE_R_TOP = 2.6;
export const PORT_H = 11.4;
export const PORT_W = 5.6;
export const PORT_LEN = 104.0;

export const SAN_CATALDO_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Llanura emiliana (Módena), cipreses y 51 edificios GIS (C. Cesare Costa 1858)', en: '01 · Emilian plain (Modena), cypresses & 51 GIS buildings (1858 Costa Cemetery)' },
  { key: 'enclosure', es: '02 · Recinto ceremonial en grava blanca y ejes de piedra caliza', en: '02 · Ceremonial white-gravel precinct & axial limestone walkways' },
  { key: 'porticoes', es: '03 · Pórticos columbarios perimetrales y cubiertas metálicas azul-acero', en: '03 · Perimeter columbarium porticoes & steel-blue standing-seam roofs' },
  { key: 'cube', es: '04 · El Cubo Osario hueco (20×20×20 m) en estuco terracota sin cubierta', en: '04 · Hollow 20×20×20 m terracotta ossuary cube (roofless & unglazed)' },
  { key: 'cubeInterior', es: '05 · Galerías interiores en acero galvanizado (4 niveles) y escalera axial', en: '05 · Interior galvanized-steel catwalk galleries (4 tiers) & central stair' },
  { key: 'ribs', es: '06 · Espina vertebral escalonada de columbarios a dos aguas', en: '06 · Stepped triangular vertebra spine of gabled columbarium galleries' },
  { key: 'cone', es: '07 · Monumento cónico truncado de la fosa común (H 28 m hueco al cielo)', en: '07 · Truncated hollow conical communal grave monument (H 28 m)' },
];

export const SAN_CATALDO_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Ciudad Análoga: Cubo Osario, pórticos azul-acero y Cono (3/4)',
    labelEn: 'Analogous City: Terracotta Cube, steel-blue porticoes & Cone (3/4)',
    pos: [52, 26, 62],
    lookAt: [0, 10.5, -4],
    detailEs: 'Composición metafísica de arquetipos puros de Aldo Rossi: el cubo rojo perforado sin techo ni ventanas, los pórticos azul-acero y el gran cono truncado fijan la «ciudad de los muertos».',
    detailEn: 'Aldo Rossi’s metaphysical composition of primary archetypes: the roofless perforated terracotta cube, steel-blue porticoes and monumental cone anchor the silent “city of the dead.”',
  },
  {
    id: 'cube-facade',
    labelEs: 'El Cubo Osario (20×20×20 m): casa sin techo ni vidrios',
    labelEn: 'The Ossuary Cube (20×20×20 m): roofless, unglazed house archetype',
    pos: [24, 9.5, 42],
    lookAt: [0, 10.5, 16],
    detailEs: 'Cuadrícula absoluta de huecos estrictamente cuadrados en muros profundos de estuco terracota emiliano: la arquitectura despojada de lo doméstico se convierte en monumento atemporal.',
    detailEn: 'Strict grid of unglazed square apertures carved into deep Emilian terracotta-stucco walls strips the domestic house down to a timeless silent archetype.',
  },
  {
    id: 'cube-interior',
    labelEs: 'Interior del Cubo: pasarelas metálicas hacia el cielo (1,75 m)',
    labelEn: 'Inside the Cube: 4-tier steel galleries open to the sky (1.75 m)',
    pos: [4.6, 2.55, 21.6],
    lookAt: [-2.2, 10.8, 10.2],
    detailEs: 'En el vacío interior sin cubierta, cuatro niveles de pasarelas en acero galvanizado recorren el perímetro en torno a una escalera axial bañada por la luz cenital directa.',
    detailEn: 'Inside the roofless void, four tiers of galvanized-steel catwalk galleries wrap the perforated walls around an axial stair bathed in direct zenithal daylight.',
  },
  {
    id: 'portico-walk',
    labelEs: 'Pórtico metafísico de pilares cuadrados (eco de De Chirico)',
    labelEn: 'Metaphysical square-pier colonnade (echoing Giorgio de Chirico)',
    pos: [-35.2, 2.1, 32],
    lookAt: [-34.6, 2.2, -36],
    detailEs: 'Larga perspectiva rítmica de pilares prismáticos y sombras largas rasantes en clara deuda pictórica con las plazas metafísicas de Giorgio de Chirico.',
    detailEn: 'Deep rhythmic perspective of square stone piers and raking shadows paying unmistakable homage to Giorgio de Chirico’s metaphysical piazzas.',
  },
  {
    id: 'stepped-ribs',
    labelEs: 'Espina vertebral de columbarios y cubiertas metálicas azul-acero',
    labelEn: 'Stepped columbarium spine & steel-blue standing-seam roofs',
    pos: [28, 14.5, 2],
    lookAt: [-2, 6.2, -22],
    detailEs: 'Secuencia escalonada de pabellones paralelos en planta triangular que conducen la mirada axialmente desde el Cubo terracota hacia el monumento cónico de la fosa común.',
    detailEn: 'Stepped sequence of parallel gabled galleries forming a triangular vertebra plan that guides the axis from the terracotta Cube toward the conical common grave.',
  },
  {
    id: 'conical-monument',
    labelEs: 'Fosa común: el gran cono truncado (H 28 m)',
    labelEn: 'Communal grave: monumental truncated brick cone (H 28 m)',
    pos: [24, 13.0, -4],
    lookAt: [0, 14.5, -41.5],
    detailEs: 'Inspirado en las chimeneas industriales emilianas y los cenotafios de Boullée, el cono hueco de 28 m culmina el eje sagrado con un óculo circular abierto al cielo.',
    detailEn: 'Inspired by Po-Valley brick chimneys and Boullée’s cenotaphs, the hollow 28 m cone terminates the sacred axis with a circular oculus open to the sky.',
  },
  {
    id: 'axial-plan',
    labelEs: 'Vista aérea real · Módena y Cementerio de Cesare Costa (51 edificios GIS)',
    labelEn: 'Real Aerial · Modena & 1858 Cesare Costa Cemetery (51 GIS buildings)',
    pos: [38, 168, 118],
    lookAt: [12, 4, -8],
    detailEs: 'Emplazamiento real en Módena sobre ortofoto 2K alineada a 0,00°: el recinto de Rossi en diálogo directo con el cementerio neoclásico de Cesare Costa (1858) y la llanura del Po.',
    detailEn: 'Exact surveyed Modena siting over 0.00°-aligned 2K orthophoto: Rossi’s precinct conversing directly with Cesare Costa’s 1858 Neoclassical cemetery and the Po plain.',
  },
];

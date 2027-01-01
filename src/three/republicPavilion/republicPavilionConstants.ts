import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Spanish Republic Pavilion (Pabellón de la República Española · Paris Expo 1937 / Barcelona 1992)
 * Architects: Josep Lluís Sert & Luis Lacasa
 * Real Surveyed Site: Av. del Cardenal Vidal i Barraquer 34–36, Vall d'Hebron, Barcelona (41.43064° N, 2.15122° E)
 */
export const PAV_L = 28.0;
export const PAV_W = 11.2;
export const F1 = 4.20;   // Clear 4.2 m height of open pilotis porch (frames Picasso's 3.49 m tall Guernica!)
export const F2 = 7.70;   // 2nd exhibition floor slab
export const ROOF = 11.20;

export const REPUBLIC_PAVILION_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Vall d’Hebron real (52 edificios GIS Barcelona) y tótem de Alberto Sánchez (12,5 m)', en: '01 · Real Vall d’Hebron Barcelona (52 GIS buildings) & Alberto Sánchez 12.5 m totem' },
  { key: 'structure', es: '02 · Estructura metálica rojo óxido y planta baja abierta sobre pilotes', en: '02 · Exposed red-oxide steel portal frame & open pilotis ground porch' },
  { key: 'envelope', es: '03 · Fibrocemento, ladrillo catalán, acristalamiento y fotomural de Renau', en: '03 · Fibro-cement panels, Catalan brick, glazing & Josep Renau photomural' },
  { key: 'patio', es: '04 · Patio-auditorio mediterráneo, toldo tensado y castaño botánico', en: '04 · Mediterranean patio-auditorium, tensioned canvas awning & chestnut tree' },
  { key: 'circulation', es: '05 · Escalera exterior oeste y rampa en voladizo este (recorrible)', en: '05 · West exterior staircase & cantilevered East exit ramp (walkable)' },
  { key: 'artworks', es: '06 · Guernica (7,77 m), Fuente de Mercurio cinética de Calder, Miró y González', en: '06 · Guernica (7.77 m), kinetic Calder Mercury Fountain, Miró & González' },
  { key: 'interior', es: '07 · Galerías de 1.ª y 2.ª planta, particiones móviles e iluminación', en: '07 · 1st & 2nd floor galleries, movable partitions & gallery lighting' },
];

export const REPUBLIC_PAVILION_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Fachada racionalista, fotomural de Renau y tótem (vista 3/4 SE)',
    labelEn: 'Rationalist façade, Renau photomural & totem (SE 3/4 view)',
    pos: [16.5, 10.6, 42.0],
    lookAt: [-0.5, 5.8, 3.0],
    detailEs: 'Frente a la monumentalidad totalitaria de 1937, Sert y Lacasa oponen un contenedor metálico ligero, desmontable y abierto sobre pilotes precedido por el tótem de 12,5 m de Alberto Sánchez.',
    detailEn: 'Opposing 1937 totalitarian monumentality, Sert & Lacasa built a lightweight, demountable red-oxide steel frame on pilotis heralded by Alberto Sánchez’s 12.5 m totem.',
  },
  {
    id: 'guernica-calder',
    labelEs: 'Porche abierto: Guernica (7,77 m) y Fuente de Mercurio (1,70 m)',
    labelEn: 'Open pilotis porch: Guernica (7.77 m) & Calder Mercury Fountain (1.70 m)',
    pos: [5.4, 1.85, 7.6],
    lookAt: [-2.4, 2.15, -2.6],
    detailEs: 'En la planta baja porticada, el Guernica de Pablo Picasso (escala real 7,77 × 3,49 m) dialoga directamente con el flujo brillante y el móvil cinético de la Fuente de Mercurio de Alexander Calder.',
    detailEn: 'Inside the shaded pilotis porch, Picasso’s Guernica (exact 7.77 × 3.49 m scale) stands in direct visual dialogue with Alexander Calder’s kinetic liquid Mercury Fountain.',
  },
  {
    id: 'patio',
    labelEs: 'Patio-auditorio mediterráneo con toldo tensado y castaño',
    labelEn: 'Mediterranean patio-auditorium with tensioned awning & chestnut tree',
    pos: [10.8, 4.4, 24.5],
    lookAt: [-7.0, 2.8, 11.5],
    detailEs: 'Un gran toldo corredizo de lona sobre cables metálicos sombrea el patio de actos y cine popular, integrando el castaño vivo junto al muro de ladrillo catalán.',
    detailEn: 'A retractable canvas awning suspended on tensioned steel cables shades the outdoor auditorium and popular cinema courtyard, weaving around the mature chestnut tree.',
  },
  {
    id: 'ramp',
    labelEs: 'Rampa exterior continua en voladizo y pórtico rojo óxido',
    labelEn: 'Continuous cantilevered East exit ramp & red-oxide steel frame',
    pos: [30.5, 8.6, 8.5],
    lookAt: [11.5, 4.4, 2.5],
    detailEs: 'El recorrido expositivo culmina descendiendo serenamente al jardín mediante una rampa exterior exenta que articula el volumen prismático principal.',
    detailEn: 'The exhibition promenade descends gracefully back to the Barcelona esplanade via a sweeping cantilevered exterior ramp flanking the main prism.',
  },
  {
    id: 'miro-stair',
    labelEs: 'Escalera exterior oeste y mural «El Segador» de Joan Miró',
    labelEn: 'West exterior stair landing & Joan Miró’s «The Reaper» mural',
    pos: [-20.5, 7.2, 5.2],
    lookAt: [-11.6, 7.1, -0.5],
    detailEs: 'La caja acristalada de escaleras exhibe el monumental mural «El Segador» de Joan Miró junto a los paneles y fotomontajes de las Misiones Pedagógicas.',
    detailEn: 'The glazed West stair hall reveals Joan Miró’s monumental Catalan peasant mural «The Reaper» alongside documentary cultural exhibition panels.',
  },
  {
    id: 'renau-facade',
    labelEs: 'Fotomural de Josep Renau y cierre modular de fibrocemento',
    labelEn: 'Josep Renau photomural & prefabricated fibro-cement skin',
    pos: [3.2, 7.8, 22.8],
    lookAt: [-1.5, 7.2, 4.8],
    detailEs: 'Construcción en seco de rápida ejecución: placas onduladas de fibrocemento y paneles gráficos constructivistas de Josep Renau fijados directamente sobre el pórtico de acero.',
    detailEn: 'Rapid dry-construction assembly: corrugated fibro-cement panels and bold graphic photomural grids by Josep Renau clipped directly to the steel frame.',
  },
  {
    id: 'plan-pavilion',
    labelEs: 'Vista aérea real · Vall d’Hebron, Barcelona (52 edificios GIS)',
    labelEn: 'Real Aerial · Vall d’Hebron, Barcelona (52 GIS buildings)',
    pos: [42, 68, 86],
    lookAt: [0, 4, -10],
    detailEs: 'Emplazamiento real de la reconstrucción exacta de 1992 en Vall d’Hebron (Barcelona): bloque racionalista de 3 niveles, patio-toldo mediterráneo, rampa exterior y pista de tenis adyacente.',
    detailEn: 'Exact real siting of the 1992 Barcelona Vall d’Hebron reconstruction over 2K orthophoto & 52 surveyed GIS buildings: 3-story rationalist block, shaded courtyard & ramp.',
  },
];

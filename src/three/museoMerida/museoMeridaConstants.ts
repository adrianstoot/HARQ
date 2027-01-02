import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Rafael Moneo — Museo Nacional de Arte Romano (1980–1986)
 * Calle José Ramón Mélida s/n, Mérida (Badajoz), España · 38.917127° N, 6.339643° W
 *
 * Surveyed Dimensions aligned 0.00° to `museo_merida_ortho_2k.webp` (`rotDeg = -18.13`):
 *  - Main Basilica Nave: 10 parallel skylit bays × 6.00 m = 60.0 m (`X ∈ [-70.0, -10.0]`)
 *  - Nave depth (North–South): `Z ∈ [-25.0, +7.5..+14.0]` (stepped brick buttresses along Calle José Ramón Mélida)
 *  - North Service & Archive Spine: `Z ∈ [-35.0, -25.0]`
 *  - 11 Parallel Roman-Brick Diaphragm Walls (`0.84 m` thick, `opus caementicium` brick + concrete core)
 *  - Central Nave Semicircular Arches: `span = 11.4 m`, springing `Y = 6.0 m`, crown `Y = 11.7 m`, roof ridge `Y = 18.6 m`
 *  - In-Situ Archaeological Roman Crypt: floor `Y = -4.2 m` beneath main museum slab (`Y = 0.0 m`)
 *  - North-East Administration & Library Wing: `X ∈ [-10.0, +20.0], Z ∈ [-35.0, -18.0]`
 *  - South-East Trapezoidal Entrance Hall & Auditorium: `X ∈ [+8.2, +23.2], Z ∈ [-12.0, +23.2]`
 */
export const NAVE_X_MIN = -70.0;
export const NAVE_X_MAX = -10.0;
export const BAY_COUNT = 10;
export const BAY_W = 6.0;
export const WALL_THICK = 0.84;

export const NAVE_Z_NORTH = -25.0;
export const SPINE_Z_NORTH = -35.0;
export const NAVE_AXIS_Z = -8.0;

export const CRYPT_Y = -4.2;
export const MAIN_Y = 0.0;
export const BALCONY1_Y = 4.6;
export const BALCONY2_Y = 9.2;
export const WALL_TOP_Y = 15.8;
export const RIDGE_Y = 18.6;

/** Exact stepped South wall Z coordinate along the curve of Calle José Ramón Mélida */
export function southWallZ(x: number): number {
  const t = Math.max(0, Math.min(1, (x - NAVE_X_MIN) / (NAVE_X_MAX - NAVE_X_MIN)));
  return 7.4 + t * t * 6.4;
}

export const MERIDA_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Entorno real Emerita Augusta (482 edificios GIS, Anfiteatro y ortofoto 2K)', en: '01 · Real Emerita Augusta Context (482 GIS buildings, Amphitheatre & 2K ortho)' },
  { key: 'crypt', es: '02 · Cripta arqueológica in situ (calzada de basalto, domus y mosaicos)', en: '02 · In-Situ Archaeological Crypt (Roman basalt road, domus & mosaics)' },
  { key: 'diaphragmWalls', es: '03 · 11 muros diafragma de ladrillo romano (opus caementicium) y arcos', en: '03 · 11 Roman-brick diaphragm walls (opus caementicium) & arches' },
  { key: 'skylights', es: '04 · Cubiertas de zinc en diente de sierra y lucernarios cenitales', en: '04 · Standing-seam zinc roofs & continuous zenithal skylights' },
  { key: 'galleries', es: '05 · Balcones en voladizo, pasarelas de granito y barandillas metálicas', en: '05 · Cantilevered balconies, granite slabs & slender steel railings' },
  { key: 'entranceWing', es: '06 · Pabellón trapezoidal de acceso, administración, patio y puente', en: '06 · Trapezoidal entrance wing, admin block, courtyard & glazed bridge' },
  { key: 'collection', es: '07 · Colección romana: estatuaria en mármol, mosaicos y epigrafía', en: '07 · Roman collection: imperial marble statuary, mosaics & epigraphy' },
];

export const MERIDA_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'merida-hero',
    labelEs: 'Alzado sur-este: ladrillo romano, contrafuertes y pórtico (3/4)',
    labelEn: 'South-East Elevation: Roman brick, buttresses & entrance portal (3/4)',
    pos: [46.0, 12.5, 42.0],
    lookAt: [-8.0, 6.5, -2.0],
    detailEs: 'Obra maestra de Rafael Moneo (Premio Pritzker 1996): diez naves paralelas de ladrillo romano con lucernarios cenitales articuladas junto al pabellón trapezoidal de acceso frente al Anfiteatro de Mérida.',
    detailEn: 'Rafael Moneo’s Pritzker masterwork (1980–1986): ten parallel Roman-brick skylit bays anchored beside the trapezoidal entrance wing facing Mérida’s Roman Amphitheatre.',
  },
  {
    id: 'merida-nave',
    labelEs: 'Gran Nave Basilical: 10 arcos de medio punto en perspectiva (1,70 m)',
    labelEn: 'Great Basilica Nave: 10 monumental semicircular brick arches (1.70 m)',
    pos: [-66.5, 2.2, -8.0],
    lookAt: [-14.0, 6.2, -8.0],
    detailEs: 'La perspectiva más célebre de la arquitectura española contemporánea: once muros diafragma de ladrillo estrecho rellenos de hormigón (opus caementicium moderno) perforados por arcos de escala trajanea bañados en luz cenital.',
    detailEn: 'Spain’s most celebrated modern interior vista: eleven slender Roman-brick concrete-filled diaphragm walls pierced by Trajan-scale semicircular arches bathed in zenithal Extremadura daylight.',
  },
  {
    id: 'merida-balcony',
    labelEs: 'Galerías en voladizo y cascada de luz cenital (Planta 2)',
    labelEn: 'Cantilevered upper galleries & zenithal light cascade (Level 2)',
    pos: [-55.0, 10.8, -19.2],
    lookAt: [-22.0, 7.6, -5.5],
    detailEs: 'Las losas de las plantas superiores se separan ligeramente de los muros de ladrillo mediante ranuras de luz y barandillas metálicas finas, dejando que la luz cenital resbale dieciocho metros hasta la cripta.',
    detailEn: 'Upper gallery floor slabs pull delicately away from the brick walls with slender steel railings, letting zenithal daylight wash eighteen meters down to the archaeological crypt.',
  },
  {
    id: 'merida-crypt',
    labelEs: 'Cripta arqueológica in situ: calzada y domus romanas bajo el museo',
    labelEn: 'In-situ archaeological crypt: Roman road & domus beneath the nave',
    pos: [-58.5, -2.1, -8.0],
    lookAt: [-20.0, -2.0, -8.0],
    detailEs: 'El museo se cimienta respetando los restos de Emerita Augusta: bajo los arcos inferiores de ladrillo discurren la auténtica calzada de losas de basalto, muros de domus y mosaicos romanos.',
    detailEn: 'Founded directly over ancient Emerita Augusta: authentic basalt Roman street flagstones, excavated domus masonry and polychrome mosaics run directly beneath Moneo’s lower brick arches.',
  },
  {
    id: 'merida-bridge',
    labelEs: 'Patio arqueológico y puente elevado hacia la gran nave',
    labelEn: 'Archaeological courtyard & elevated bridge into the great nave',
    pos: [3.2, 6.2, 13.5],
    lookAt: [-7.0, 5.8, -10.0],
    detailEs: 'Un profundo patio abierto separa el volumen trapezoidal de acceso y administración de la gran nave expositiva, salvado por una pasarela acristalada sobre los restos excavados.',
    detailEn: 'A deep sunlit archaeological courtyard divides the trapezoidal entrance/admin wing from the main exhibition nave, crossed by an elevated glazed bridge.',
  },
  {
    id: 'merida-street',
    labelEs: 'Calle José Ramón Mélida: contrafuertes escalonados de ladrillo',
    labelEn: 'Calle José Ramón Mélida: stepped curved brick buttress façade',
    pos: [-24.0, 5.2, 31.0],
    lookAt: [-34.0, 7.2, 6.0],
    detailEs: 'Siguiendo la suave curva de la antigua calle emeritense, cada muro diafragma remata en un rotundo contrafuerte de ladrillo sin mortero visto que marca el ritmo estructural hacia la ciudad.',
    detailEn: 'Tracking the gentle curve of the historic Mérida street, each parallel brick diaphragm terminates in a monumental unmortared Roman-brick buttress facing the town.',
  },
  {
    id: 'merida-aerial',
    labelEs: 'Vista aérea real · Emerita Augusta: Museo, Anfiteatro y Teatro Romano',
    labelEn: 'Real Aerial · Emerita Augusta: Moneo Museum, Amphitheatre & Theatre',
    pos: [122.0, 134.0, 148.0],
    lookAt: [46.0, 4.0, 26.0],
    detailEs: 'Ortofoto 2K real alineada a 0,00° con 482 edificios de Mérida: las 10 naves con lucernarios de Moneo dialogando cara a cara con el Anfiteatro y el Teatro Romano de Emerita Augusta.',
    detailEn: 'Real 2K orthophoto locked at 0.00° with 482 Mérida GIS buildings: Moneo’s 10 skylit brick naves standing in direct urban dialogue with Emerita Augusta’s Roman Amphitheatre and Theatre.',
  },
];

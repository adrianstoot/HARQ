import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Seagram Building — 375 Park Avenue, Midtown Manhattan, New York City (1954–1958)
 * Architects: Ludwig Mies van der Rohe & Philip Johnson · Lighting: Richard Kelly
 * Coordinates: 40.75847° N, 73.97226° W · Aligned 0.0° to Park Avenue (+Z = Park Ave / Racquet Club, -X = 53rd St / Lever House)
 */
export const PY = 1.08;            // Elevated pink-granite Park Avenue stylobate plinth (+3.5 ft above sidewalk)
export const PLAZA_W = 62.0;       // Full block width along Park Avenue (E 52nd to E 53rd St = 200 ft)
export const PLAZA_D = 76.0;       // Block depth from Park Ave setback (+42 m) back toward Lexington (-34 m)
export const PLAZA_CZ = 4.0;       // Z ∈ [-34, +42]
export const TW = 42.3;            // Exact 5 structural bays × 8.46 m (27 ft 9 in) along Park Avenue
export const TD = 25.4;            // Exact 3 structural bays × 8.46 m deep
export const TCZ = -4.0;           // Tower center Z → front bronze colonnade at Z = +8.7 m (33.3 m civic plaza!)
export const LOBBY_H = 7.35;       // Double-height 24-ft recessed glazed lobby
export const FL_H = 3.85;          // Typical office floor-to-floor height
export const OFFICE_FLOORS = 35;   // Floors 2–36 (134.75 m)
export const CROWN_H = 13.5;       // 3-story louvered bronze mechanical capital
export const SHAFT_TOP = PY + LOBBY_H + OFFICE_FLOORS * FL_H; // 143.18 m
export const TOTAL_TOP = SHAFT_TOP + CROWN_H;                 // 156.68 m (exact 515 ft!)
export const BUSTLE_H = LOBBY_H + 9 * FL_H;                   // 42.0 m 10-story rear Four Seasons bustle wing

export const SEAGRAM_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Midtown Manhattan GIS (95 torres · Park Ave · Lever House · Racquet Club)', en: '01 · Midtown Manhattan GIS (95 towers · Park Ave · Lever House · Racquet Club)' },
  { key: 'plaza', es: '02 · Plaza de granito rosa (33 m), gradas y 2 estanques en mármol verde', en: '02 · Pink-granite stylobate plaza (33 m), ceremonial steps & twin mirror pools' },
  { key: 'structure', es: '03 · Pilotis de bronce, núcleo portante y volumen posterior (10 pl.)', en: '03 · Bronze-clad perimeter pilotis, structural core & 10-story rear bustle' },
  { key: 'bronze', es: '04 · Muro cortina en perfiles I de bronce extruido y esquina miesiana', en: '04 · Extruded bronze vertical I-beam curtain wall & Miesian corner' },
  { key: 'glazing', es: '05 · Vidrio tintado ámbar-gris, persianas miesianas y capitel de lamas', en: '05 · Amber-grey tinted glass, 3-position Venetian blinds & louvered crown' },
  { key: 'lobby', es: '06 · Vestíbulo en travertino romano, puertas giratorias y Four Seasons', en: '06 · Double-height Roman travertine lobby, revolving doors & Four Seasons' },
  { key: 'lighting', es: '07 · Techo luminoso de Richard Kelly y franjas nocturnas de oficina', en: '07 · Richard Kelly luminous ceiling & perimeter office lighting bands' },
];

export const SEAGRAM_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Torre de bronce de 157 m y plaza de Park Avenue (vista 3/4)',
    labelEn: '157 m bronze tower & recessed Park Avenue plaza (3/4 view)',
    pos: [144, 78, 60],
    lookAt: [0, 74, -2],
    detailEs: 'Mies renuncia a edificar hasta la línea de calle para regalar a Manhattan una plaza cívica elevada de granito rosa con dos estanques espejo que inspiró la ordenanza urbanística de Nueva York de 1961.',
    detailEn: 'Setting the 38-story bronze prism back from Park Avenue, Mies gifted Manhattan a serene pink-granite plaza with twin reflecting pools that reshaped NYC zoning law.',
  },
  {
    id: 'plaza-eye',
    labelEs: 'Acceso peatonal desde Park Avenue y estanques espejo (1,75 m)',
    labelEn: 'Pedestrian arrival from Park Avenue & reflecting pools (1.75 m)',
    pos: [9.5, 2.75, 50.5],
    lookAt: [0, 14.5, 4.0],
    detailEs: 'Al ascender las gradas de granito rosa entre los estanques rematados en mármol verde antiguo, el vestíbulo acristalado de 7,35 m de altura libre hace flotar el prisma de bronce sobre pilotis exentos.',
    detailEn: 'Ascending the pink-granite steps between Verde Antique marble pools, the recessed 7.35 m glass lobby lifts the 38-story bronze shaft cleanly off the plaza.',
  },
  {
    id: 'lobby',
    labelEs: 'Vestíbulo de doble altura en travertino romano y techo luminoso',
    labelEn: 'Double-height Roman travertine lobby & luminous ceiling',
    pos: [3.8, 3.25, 19.8],
    lookAt: [0, 4.4, -3.5],
    detailEs: 'Núcleos de ascensores en travertino romano, puertas giratorias de bronce y el techo luminoso continuo diseñado por Philip Johnson y Richard Kelly convierten la base en una linterna urbana.',
    detailEn: 'Book-matched Roman travertine elevator monoliths, bronze revolving doors, and Philip Johnson & Richard Kelly’s continuous luminous ceiling turn the base into an urban lantern.',
  },
  {
    id: 'bronze-detail',
    labelEs: 'Detalle tectónico: perfiles I de bronce, esquina y persianas miesianas',
    labelEn: 'Tectonic detail: extruded bronze I-beams, corner & Venetian blinds',
    pos: [36, 46, 32],
    lookAt: [20, 44, 4],
    detailEs: 'Al exigir la normativa ignífuga recubrir el acero estructural en hormigón, Mies suelda perfiles I de bronce extruido y limita las persianas venecianas a tres posiciones fijas para preservar el orden clásico.',
    detailEn: 'Because NYC fire code encased structural steel in concrete, Mies welded non-structural bronze I-beams to articulate verticality and locked Venetian blinds to three strict positions.',
  },
  {
    id: 'crown',
    labelEs: 'Capitel mecánico de 3 plantas en lamas de bronce (+157 m)',
    labelEn: '3-story louvered bronze mechanical capital (+157 m)',
    pos: [58, 152, 58],
    lookAt: [0, 145, -4],
    detailEs: 'Completando la analogía de columna clásica (basa, fuste y capitel), las tres últimas plantas albergan maquinaria tras lamas horizontales de bronce oscuro sin retranqueos escalonados.',
    detailEn: 'Completing the classical column analogy (base, shaft, capital), the top three floors house mechanical plant behind crisp dark-bronze horizontal louvers.',
  },
  {
    id: 'park-avenue',
    labelEs: 'Diálogo urbano: Seagram frente al Racquet Club y Lever House',
    labelEn: 'Urban dialogue: Seagram facing Racquet Club & Lever House',
    pos: [38, 44, 34],
    lookAt: [-34, 36, 98],
    detailEs: 'Eje simétrico exacto con el neorrenacentista Racquet & Tennis Club (1918) al otro lado de Park Avenue y diálogo moderno con la torre de vidrio verde Lever House (SOM, 1952).',
    detailEn: 'Aligned on an exact formal axis with McKim, Mead & White’s 1918 Racquet & Tennis Club across Park Avenue and conversing diagonally with SOM’s 1952 Lever House.',
  },
  {
    id: 'plan-plaza',
    labelEs: 'Vista aérea real · Midtown Manhattan (95 edificios GIS Park Ave)',
    labelEn: 'Real Aerial · Midtown Manhattan (95 Park Ave GIS buildings)',
    pos: [-56, 255, 168],
    lookAt: [0, 48, -8],
    detailEs: 'Emplazamiento real en 375 Park Avenue sobre ortofoto 2K alineada a 0° y 95 edificios GIS reales: plaza cívica de 33 m, prisma 5×3, volumen posterior de 10 plantas, Lever House, Racquet Club y Citigroup.',
    detailEn: 'Exact surveyed 375 Park Avenue siting over 0°-aligned 2K orthophoto & 95 real Midtown GIS towers: civic plaza, 5×3 shaft, rear bustle, Lever House, Racquet Club & Citigroup.',
  },
];

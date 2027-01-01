import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Architectural Constants for the Lenin Tribune («Tribuna para Lenin» · Proun 85)
 * El Lissitzky & Ilya Chashnik (UNOVIS Vitebsk / VKhUTEMAS Moscow, 1920–1924)
 * Real Moscow Red Square Siting: 55.75393° N, 37.62080° E (aligned with Kremlin Wall & GUM)
 */
export const PLINTH_TOP_Y = 0.72;
export const PULPIT_Y = 6.45;
export const LOWER_DECK_Y = 3.85;
export const BAYS = 8;
export const BAY_LEN = 1.72;
export const HALF_N = 1.32;
export const HALF_Z = 1.25;

export const LENIN_TRIBUNE_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Plaza Roja real de Moscú (80 edificios GIS: Kremlin, GUM y San Basilio)', en: '01 · Real Moscow Red Square (80 GIS landmarks: Kremlin, GUM & St. Basil’s)' },
  { key: 'plinth', es: '02 · Basamento de granito y cubo contrapeso de hormigón visto', en: '02 · Stepped granite plinth & board-formed counterweight cube' },
  { key: 'truss', es: '03 · Mástil espacial metálico roblonado a 45° y cartelas', en: '03 · 45° riveted steel spatial lattice truss & gusset plates' },
  { key: 'elevator', es: '04 · Ascensor funicular animado, polea superior y escalera practicable', en: '04 · Animated inclined elevator, pulley sheave & climbable stair' },
  { key: 'balconies', es: '05 · Púlpito en voladizo (+6,45 m) y balcón de prensa (+3,85 m)', en: '05 · Cantilevered orator pulpit (+6.45 m) & press deck (+3.85 m)' },
  { key: 'screen', es: '06 · Pantalla cenital «ПРОЛЕТАРИИ», proyector de cine y antena', en: '06 · Crowning «ПРОЛЕТАРИИ» screen, cinema projector & radio mast' },
  { key: 'graphics', es: '07 · Vector rojo suprematista, megafonía cónica y focos', en: '07 · Vermilion Suprematist vector, megaphones & floodlights' },
];

export const LENIN_TRIBUNE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Composición diagonal constructivista · Plaza Roja (3/4)',
    labelEn: 'Constructivist 45° diagonal · Moscow Red Square (3/4)',
    pos: [26.8, 9.4, 30.5],
    lookAt: [3.2, 8.2, 0.0],
    detailEs: 'Equilibrio dinámico entre el cubo masivo de hormigón visto que ancla el vuelco y la celosía metálica roblonada a 45° que proyecta al orador sobre los adoquines de la Plaza Roja frente al Kremlin y GUM.',
    detailEn: 'Dynamic equilibrium between the board-formed concrete counterweight cube and the 45° riveted steel lattice thrusting the speaker above Red Square between the Kremlin Wall and GUM.',
  },
  {
    id: 'counterweight',
    labelEs: 'Cubo contrapeso de hormigón y zapatas roblonadas',
    labelEn: 'Concrete counterweight cube & bolted anchor shoes',
    pos: [-11.8, 4.6, 12.2],
    lookAt: [-2.2, 3.6, 0.0],
    detailEs: 'Bloque cúbico de 5,6 m de arista en hormigón armado con juntas de encofrado y anclajes metálicos pesados que equilibran el momento flector del mástil en voladizo.',
    detailEn: '5.6 m board-formed concrete counterweight anchoring the tensile pull and overturning moment of the inclined steel lattice via heavy bolted base plates.',
  },
  {
    id: 'pulpit',
    labelEs: 'Púlpito en voladizo del orador (cota +6,45 m)',
    labelEn: 'Cantilevered orator pulpit (+6.45 m deck)',
    pos: [16.0, 8.3, 8.0],
    lookAt: [6.8, 6.7, 0.0],
    detailEs: 'Plataforma suspendida sobre vigas roblonadas y jabalcones diagonales con atril constructivista bermellón, micrófonos de latón, barandilla tubular y focos industriales.',
    detailEn: 'Cantilevered deck on riveted plate girders and diagonal knee struts, terminating in a vermilion Constructivist lectern, brass horn microphones & gooseneck floodlights.',
  },
  {
    id: 'truss-detail',
    labelEs: 'Celosía espacial roblonada y ascensor funicular animado',
    labelEn: 'Riveted steel lattice & animated funicular lift cab',
    pos: [6.6, 10.2, 10.4],
    lookAt: [3.6, 7.6, 0.0],
    detailEs: 'Cuatro cordones metálicos dobles con diagonales cruzadas, cartelas roblonadas y doble raíl central por el que sube y baja de forma continua la cabina acristalada con polea superior sincronizada.',
    detailEn: 'Four built-up steel chords braced by X-diagonals, riveted gusset plates & twin machined guide rails carrying the live animated glazed lift carriage and overhead pulley.',
  },
  {
    id: 'screen',
    labelEs: 'Pantalla cenital «ПРОЛЕТАРИИ» y proyector de cine',
    labelEn: 'Crowning «ПРОЛЕТАРИИ» billboard & cinema projector',
    pos: [16.5, 16.0, 17.5],
    lookAt: [10.4, 14.0, 0.0],
    detailEs: 'Gran panel inclinado en la coronación: soporte de consignas tipográficas suprematistas de día y pantalla cinematográfica iluminada desde la cabina trasera de arco al anochecer.',
    detailEn: 'Cantilevered apex panel functioning as a Constructivist typographic slogan billboard by day and an illuminated cinema projection screen from the rear arc cabin by night.',
  },
  {
    id: 'under-cantilever',
    labelEs: 'Perspectiva peatonal en Plaza Roja (1,70 m)',
    labelEn: 'Pedestrian eye level on Red Square (1.70 m)',
    pos: [11.4, 1.80, 10.2],
    lookAt: [3.2, 6.2, 0.0],
    detailEs: 'Escala real desde los adoquines basálticos de la Plaza Roja: en modo Recorrer puedes subir físicamente por la escalera metálica hasta el balcón de prensa (+3,85 m) y el púlpito del orador (+6,45 m).',
    detailEn: 'Human scale from Red Square’s basalt cobbles: in Walk Mode you can physically climb the open-tread steel stair up onto the press deck (+3.85 m) and cantilevered pulpit (+6.45 m).',
  },
  {
    id: 'plan-square',
    labelEs: 'Vista aérea real · Plaza Roja, Kremlin, GUM y San Basilio',
    labelEn: 'Real Aerial · Moscow Red Square, Kremlin, GUM & St. Basil’s',
    pos: [86, 62, 118],
    lookAt: [-12, 8.0, -8.0],
    detailEs: 'Emplazamiento real en el corazón de la Plaza Roja de Moscú (80 edificios GIS sobre ortofoto 2K): Muralla almenada del Kremlin con Torres Spasskaya, Senatskaya y Nikolskaya al oeste, galerías GUM al este, Museo Histórico al norte y San Basilio al sur.',
    detailEn: 'Real central Moscow Red Square siting (80 surveyed GIS structures over 2K orthophoto): crenellated Kremlin Wall & Spasskaya/Senatskaya/Nikolskaya Towers West, GUM East, Historical Museum North & St. Basil’s South.',
  },
];

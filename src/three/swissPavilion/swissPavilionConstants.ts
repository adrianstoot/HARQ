import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Metric Constants for the Swiss Sound Box («Klangkörper»)
 * Peter Zumthor & Structural Engineer Jürg Conzett · Expo 2000 Hannover (Boulevard der EU)
 * Real Expo 2000 coordinates: 52.31918° N, 9.81905° E (adjacent to British Pavilion & across from MVRDV Netherlands Pavilion)
 */
export const PAVILION_SIZE = 51.0;   // 51.0 m × 51.0 m orthogonal pinwheel timber labyrinth
export const PLINTH_SIZE = 52.2;     // 52.2 m × 52.2 m mastic asphalt (Gussasphalt) base
export const STACK_H = 8.95;         // Nominal 9.0 m (~8.85–8.95 m settled under spring post-tensioning)
export const FLOOR_Y = 0.14;         // Top surface of mastic asphalt floor

export interface TimberStackDef {
  id: string;
  cx: number;
  cz: number;
  len: number;
  thick: number;
  axis: 'x' | 'z';
}

export interface EllipticalCoreDef {
  id: string;
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  h: number;
  rotY: number;
  hasBar: boolean;
  label: string;
}

/**
 * Authentic 12-Battery Dry-Stacked Swiss Larch & Douglas Fir Pinwheel Matrix (51 × 51 m):
 * Forms narrow 2.6–3.4 m sunlit sensory corridors, 50 perimeter openings, 3 sky-lit acoustic
 * courtyards & 3 protected interstitial pockets housing the freestanding elliptical cores.
 */
export const TIMBER_STACKS: TimberStackDef[] = [
  // Longitudinal North–South batteries (axis 'z')
  { id: 'S01', cx: -24.2, cz: -7.8,  len: 33.4, thick: 1.48, axis: 'z' },
  { id: 'S02', cx: -24.2, cz: 17.8,  len: 12.2, thick: 1.48, axis: 'z' },
  { id: 'S03', cx: -14.6, cz: 5.4,   len: 34.2, thick: 1.48, axis: 'z' },
  { id: 'S04', cx: -4.4,  cz: -12.8, len: 22.4, thick: 1.48, axis: 'z' },
  { id: 'S05', cx: 5.8,   cz: 11.8,  len: 23.2, thick: 1.48, axis: 'z' },
  { id: 'S06', cx: 15.4,  cz: -4.6,  len: 33.4, thick: 1.48, axis: 'z' },
  { id: 'S07', cx: 24.2,  cz: 7.8,   len: 33.4, thick: 1.48, axis: 'z' },
  { id: 'S08', cx: 24.2,  cz: -17.8, len: 12.2, thick: 1.48, axis: 'z' },
  // Interlocking Transverse East–West batteries (axis 'x')
  { id: 'S09', cx: -7.4,  cz: -24.2, len: 30.4, thick: 1.48, axis: 'x' },
  { id: 'S10', cx: 8.6,   cz: 24.2,  len: 28.4, thick: 1.48, axis: 'x' },
  { id: 'S11', cx: -11.4, cz: 24.2,  len: 9.2,  thick: 1.48, axis: 'x' },
  { id: 'S12', cx: 6.2,   cz: -15.0, len: 16.8, thick: 1.48, axis: 'x' },
];

export const ELLIPTICAL_CORES: EllipticalCoreDef[] = [
  { id: 'core-wine', cx: 9.8, cz: -7.2, rx: 3.1, rz: 4.4, h: 3.85, rotY: 0.16, hasBar: true, label: 'Swiss Wine & Gastronomy Bar' },
  { id: 'core-tasting', cx: -19.2, cz: 7.2, rx: 2.5, rz: 4.0, h: 3.85, rotY: -0.12, hasBar: true, label: 'Alpine Tasting & Info Core' },
  { id: 'core-musicians', cx: -18.8, cz: -15.6, rx: 2.6, rz: 3.6, h: 3.85, rotY: 0.24, hasBar: false, label: 'Musicians & Acoustic Technical Core' },
];

export const ACOUSTIC_COURTYARDS: [number, number][] = [
  [-2.0, 2.8],    // Central Main Acoustic Courtyard
  [-9.2, -12.4],  // North-West Chamber Courtyard
  [14.6, 14.4],   // South-East Gastronomy Courtyard
];

export const SWISS_PAVILION_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Expo 2000 Hannover real (30 edificios GIS, MVRDV NL y UK)', en: '01 · Real Expo 2000 Hannover (30 GIS buildings, MVRDV NL & UK)' },
  { key: 'slab', es: '02 · Solera Gussasphalt, zócalos y drenajes lineales', en: '02 · Mastic asphalt floor, footings & linear drains' },
  { key: 'stacks', es: '03 · 12 Muros-pila de alerce en seco y caligrafía Wortkörper', en: '03 · 12 Dry-stacked larch timber walls & Wortkörper light' },
  { key: 'tension', es: '04 · Postensado Jürg Conzett: varillas y muelles helicoidales 3D', en: '04 · Jürg Conzett post-tensioning rods & 3D coil springs' },
  { key: 'gutters', es: '05 · Canales plegados galvanizados y bajantes de lluvia', en: '05 · Folded galvanized rainwater gutters & downspouts' },
  { key: 'cores', es: '06 · 3 Núcleos elípticos negros (Bar de Vinos y Gastronomía)', en: '06 · 3 Elliptical charcoal cores (Wine Bar & Gastronomy)' },
  { key: 'interior', es: '07 · Tarimas acústicas, bancos de alerce e iluminación', en: '07 · Acoustic stages, larch benches & poetic uplighting' },
];

export const SWISS_PAVILION_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Volumen poroso 51 × 51 × 9 m · Boulevard der EU',
    labelEn: 'Porous 51 × 51 × 9 m timber labyrinth · Boulevard der EU',
    pos: [41.5, 9.8, 44.5],
    lookAt: [-2.0, 4.3, 0.0],
    detailEs: 'Doce baterías de madera de alerce y pino Douglas suizo apiladas en seco (sin un solo clavo ni cola) sobre asfalto fundido frente al Boulevard der EU de la Expo 2000 de Hannover.',
    detailEn: 'Twelve dry-stacked Swiss larch and Douglas fir batteries assembled without nails or glue atop dark mastic asphalt along Hannover Expo 2000’s Boulevard der EU.',
  },
  {
    id: 'corridor',
    labelEs: 'Corredor sensorial (1,70 m · luz rasante y Wortkörper)',
    labelEn: 'Sensory timber canyon (1.70 m · grazing light & Wortkörper)',
    pos: [-1.4, FLOOR_Y + 1.68, 22.8],
    lookAt: [-3.4, 3.6, -4.0],
    detailEs: 'Cañones estrechos de 9 m de altura donde la luz solar atraviesa las rendijas entre tablones de 20×10 cm y se proyectan los versos luminosos multilingües Wortkörper sobre la madera cruda.',
    detailEn: 'Narrow 9 m canyons where sunlight slices horizontally between 20×10 cm timber courses while luminous multilingual Wortkörper poetry washes across the raw larch stacks.',
  },
  {
    id: 'springs',
    labelEs: 'Detalle tectónico: postensado y muelles helicoidales 3D',
    labelEn: 'Tectonic detail: post-tensioning yokes & 3D coil springs',
    pos: [10.6, 10.6, 13.8],
    lookAt: [5.8, 9.15, 7.6],
    detailEs: 'Ingeniería de Jürg Conzett: pares de varillas de acero inoxidable cada 3,2 m atraviesan las pilas de 9 m y comprimen la madera mediante puentes metálicos y muelles helicoidales calibrados que absorben la retracción durante 6 meses.',
    detailEn: 'Jürg Conzett’s engineering: paired stainless rods every 3.2 m clamp each 9 m stack via steel bridge yokes and heavy helical coil springs absorbing six months of timber drying.',
  },
  {
    id: 'courtyard',
    labelEs: 'Patio acústico central y tarima de músicos',
    labelEn: 'Central sky-lit acoustic courtyard & musician stage',
    pos: [1.6, 2.5, 11.4],
    lookAt: [-2.6, 2.6, 1.0],
    detailEs: 'Tres patios abiertos al cielo alternan con los corredores cubiertos por artesas de lluvia, acogiendo a los músicos de Daniel Ott con acordeón, dulcémele y trompa alpina.',
    detailEn: 'Three sky-lit courtyards alternate with gutter-sheltered corridors, hosting live chamber performances by Daniel Ott’s musicians amidst resonant raw timber.',
  },
  {
    id: 'cores',
    labelEs: 'Núcleo elíptico negro · Bar de Vinos y Gastronomía Suiza',
    labelEn: 'Elliptical charcoal core · Swiss Wine Bar & Gastronomy',
    pos: [9.4, 2.2, 4.2],
    lookAt: [9.8, 2.0, -5.6],
    detailEs: 'Tres volúmenes elípticos exentos de madera carbonizada/acero oscuro (3,85 m) con barra de acero inoxidable, botellero iluminado y señalética suiza sin interrumpir los 9 m de altura del laberinto.',
    detailEn: 'Three freestanding 3.85 m elliptical dark-clad service cores housing the illuminated stainless Swiss wine bar, gastronomy counter, and musician rooms inside the 9 m hall.',
  },
  {
    id: 'gutters',
    labelEs: 'Canales galvanizados de cubierta y bajantes',
    labelEn: 'Cantilevered galvanized rainwater gutters & sky slits',
    pos: [-20.5, 12.2, -16.5],
    lookAt: [-4.5, 8.6, 0.0],
    detailEs: 'Artesas plegadas en U de acero galvanizado en voladizo sobre los pasillos recogen la lluvia de Hannover dejando rendijas abiertas al cielo y descargan en bajantes hacia la solera.',
    detailEn: 'Cantilevered folded U-section galvanized rainwater channels shelter pedestrian corridors while leaving crisp sky slits, draining via downspouts to linear floor slots.',
  },
  {
    id: 'plan-expo',
    labelEs: 'Vista aérea real Expo 2000 · Boulevard der EU y Pabellón NL (MVRDV)',
    labelEn: 'Real Expo 2000 Aerial · Boulevard der EU & MVRDV NL Pavilion',
    pos: [-64, 58, 92],
    lookAt: [26, 6.0, -6],
    detailEs: 'Emplazamiento real en el Boulevard der EU (30 edificios GIS de Expo Park Hannover sobre ortofoto 2K): Pabellón de los Países Bajos de MVRDV con sus 6 estratos y molinos al este, Pabellón Británico al sur y Pabellón Alemán al noroeste.',
    detailEn: 'Real Boulevard der EU site (30 surveyed Expo Park Hannover GIS buildings over 2K orthophoto): MVRDV’s 6-strata Netherlands Pavilion with wind turbines to the East, British Pavilion South & German Pavilion NW.',
  },
];

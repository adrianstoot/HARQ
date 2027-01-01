import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Architectural Constants for Wolkenbügel («Estribanubes» · Horizontal Skyscraper)
 * El Lissitzky & Emil Roth · 1924–1925 · Nikitsky Gate Square (Никитские ворота), Moscow Boulevard Ring
 * Real Moscow Coordinates: 55.75825° N, 37.60015° E
 */
export const SLAB_Y = 50.0;  // +50.0 m clear underside soffit soaring above historic Moscow
export const SLAB_H = 14.0;  // 3 suspended horizontal office floors (+50.0 to +64.0 m)
export const PENT_H = 5.8;   // Mechanical lift-motor penthouses (+64.0 to +69.8 m)

export const PYLON_COORDS: readonly { x: number; z: number; subMetro?: boolean }[] = [
  { x: -32, z: -16, subMetro: true }, // Pylon A: Main NW Junction & Subterranean Moscow Metro Hub
  { x: 32, z: -16 },                  // Pylon B: East Boulevard Pier
  { x: -32, z: 32 },                  // Pylon C: South Cross-Wing Pier
];

export const WOLKENBUGEL_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Plaza Nikitskiye Vorota real (72 edificios GIS de Moscú)', en: '01 · Real Nikitsky Gate Square (72 Moscow GIS buildings)' },
  { key: 'transit', es: '02 · Tranvías eléctricos animados, catenarias y acceso al Metro', en: '02 · Animated Moscow tramcars, catenary & Metro hub' },
  { key: 'pylons', es: '03 · 3 Pilonos de 50 m (hormigón visto y ascensores animados)', en: '03 · 3 Vertical 50 m pylons (concrete & live lifts)' },
  { key: 'structure', es: '04 · Megacelosía metálica horizontal en L (+50 a +64 m)', en: '04 · Elevated L-shaped steel bridge trusses (+50 to +64 m)' },
  { key: 'envelope', es: '05 · Muro cortina acristalado de 3 plantas y cubierta', en: '05 · 3-story steel-and-glass curtain wall & roof deck' },
  { key: 'interior', es: '06 · Forjados suspendidos de oficinas, mesas e iluminación', en: '06 · Suspended office decks, drafting tables & lighting' },
  { key: 'graphics', es: '07 · Rótulo constructivista «ВОЛКЕНБЮГЕЛЬ» y balizas aéreas', en: '07 · Constructivist «ВОЛКЕНБЮГЕЛЬ» sign & aviation beacons' },
];

export const WOLKENBUGEL_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Rascacielos horizontal sobre Moscú (vista 3/4)',
    labelEn: 'Horizontal skyscraper hovering over Moscow (3/4 view)',
    pos: [104, 46, 128],
    lookAt: [-6, 35, 4],
    detailEs: 'Frente a la torre vertical capitalista, Lissitzky eleva 3 plantas horizontales a 50 m sobre 3 pilonos de transporte, preservando intacto el tejido clásico del Anillo de Bulevares.',
    detailEn: 'Rejecting the vertical American tower, Lissitzky floats a 3-story horizontal bridge slab 50 m above Moscow’s Boulevard Ring on three transit piers.',
  },
  {
    id: 'street-eye',
    labelEs: 'Cruce peatonal y tranvías bajo el puente (1,70 m)',
    labelEn: 'Street-level tramway crossing beneath the slab (1.70 m)',
    pos: [18, 2.2, 44],
    lookAt: [-12, 32, -8],
    detailEs: 'Desde los adoquines y vías de tranvía de Nikitskiye Vorota, la gran retícula inferior de acero suspendida a 50 m actúa como puerta constructivista sobre la ciudad histórica.',
    detailEn: 'From Nikitsky Gate’s basalt cobbles and electric tramways, the coffered steel soffit 50 m overhead frames a Constructivist portal over historic Moscow.',
  },
  {
    id: 'cantilever',
    labelEs: 'Gran voladizo metálico en celosía (34 m de vuelo)',
    labelEn: 'Monumental 34 m cantilevered steel truss nose',
    pos: [-98, 56, 38],
    lookAt: [-42, 55, -12],
    detailEs: 'Vigas puente roblonadas con cruces de San Andrés a toda altura permiten volar más de 30 metros más allá del pilono de ascensores sin apoyos intermedios.',
    detailEn: 'Full-height riveted X-braced steel bridge trusses cantilever the three-story glazed office wing more than 30 m past its concrete elevator pier.',
  },
  {
    id: 'pylon-detail',
    labelEs: 'Pilono de comunicaciones y ascensores acristalados en marcha',
    labelEn: 'Vertical transit pylon & live glazed elevator shafts',
    pos: [8, 26, 24],
    lookAt: [-30, 26, -14],
    detailEs: 'Pilas estructurales de hormigón armado de 10 × 14 m que enlazan directamente el metro subterráneo y las paradas de tranvía con las oficinas aéreas mediante ascensores vistos.',
    detailEn: '10 × 14 m reinforced-concrete piers plugging directly into Moscow Metro platforms and street tram stops via fully glazed live elevator shafts.',
  },
  {
    id: 'sky-office',
    labelEs: 'Interior de las oficinas suspendidas (cota +55 m)',
    labelEn: 'Suspended horizontal office deck (+55 m interior)',
    pos: [24, 57.5, -14],
    lookAt: [-24, 56.0, -16],
    detailEs: 'Circulación horizontal continua a través de 134 m de oficinas diáfanas inundadas de luz natural bilateral sobre los tejados de Moscú.',
    detailEn: 'Continuous 134 m horizontal office deck flooded with bilateral daylight soaring above Moscow’s classical Boulevard Ring rooftops.',
  },
  {
    id: 'roof-deck',
    labelEs: 'Cubierta transitable, torreones y rótulo «ВОЛКЕНБЮГЕЛЬ»',
    labelEn: 'Rooftop terrace, lift penthouses & «ВОЛКЕНБЮГЕЛЬ» sign',
    pos: [76, 82, 70],
    lookAt: [-8, 61, 2],
    detailEs: 'Los tres torreones de maquinaria emergen sobre la terraza superior (+64 m) junto al gran rótulo constructivista y las balizas aéreas rojas.',
    detailEn: 'The three elevator machine penthouses rise cleanly above the +64 m roof terrace alongside the bold Constructivist signboard and red aviation beacons.',
  },
  {
    id: 'plan-ring',
    labelEs: 'Vista aérea real · Anillo de Bulevares y Plaza Nikitskiye Vorota',
    labelEn: 'Real Aerial · Moscow Boulevard Ring & Nikitsky Gate Square',
    pos: [16, 162, 118],
    lookAt: [-8, 22, 0],
    detailEs: 'Emplazamiento real en Nikitskiye Vorota (72 edificios GIS sobre ortofoto 2K de Moscú): uno de los ocho Estribanubes proyectados para jalonar las puertas radiales del Anillo de Bulevares.',
    detailEn: 'Real Nikitsky Gate Square siting (72 surveyed Moscow GIS buildings over 2K orthophoto): one of eight Wolkenbügel landmarks designed for the radial gates of the Boulevard Ring.',
  },
];

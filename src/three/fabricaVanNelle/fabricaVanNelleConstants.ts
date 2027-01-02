import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * J. A. Brinkman, L. C. van der Vlugt & Mart Stam — Fábrica Van Nelle (1925–1931, UNESCO)
 * Van Nelleweg 1, 3044 BC Rotterdam, Netherlands · 51.923535° N, 4.432674° E
 *
 * Exact Surveyed Coordinates locked 0.00° to `vannelle_ortho_2k.webp` (`rotDeg = 128.22°`, `orthoSize = 420 m`):
 *  - Main 232 m Stepped Production Slab (`Z ∈ [0.0, +20.0]`, centered at `Z = +10.0 m`):
 *      * Tobacco Factory (8 stories): `X ∈ [-76.0, +20.0]` (`L = 96 m`, `H = 34.4 m`, floor pitch `4.30 m`)
 *      * Coffee Factory (6 stories):  `X ∈ [+20.0, +90.0]` (`L = 70 m`, `H = 25.8 m`)
 *      * Tea Factory (4 stories):     `X ∈ [+90.0, +156.0]` (`L = 66 m`, `H = 17.2 m`)
 *  - Circular Rooftop Panoramic Tearoom (*Rotonda*): `X = -68.0, Z = +10.0, Y = 34.4..41.2 m`
 *  - 3 Elevated Glazed Aerial Conveyor Bridges crossing Fabrieksstraat (`Z = +20 → +49`) into Dispatch Hall!
 *  - Dispatch & Packing Hall: `X ∈ [+22.0, +78.0], Z ∈ [+49.0, +77.5], H = 13.8 m`
 *  - Curved Administration Office Wing: `X ∈ [-138, -86], Z ∈ [-35, +45], H = 12.6 m`
 *  - Boiler House & 54 m Smokestack Chimney: `X ∈ [-30, +8], Z ∈ [+48, +76]`
 *  - Schie Canal Waterfront: `Z ∈ [+126, +178]`
 */
export const FLOOR_H = 4.30;
export const MAIN_Z_NORTH = 0.0;
export const MAIN_Z_SOUTH = 20.0;
export const MAIN_ZC = 10.0;

export const TOBACCO_X_MIN = -76.0;
export const TOBACCO_X_MAX = 20.0;
export const TOBACCO_H = 8 * FLOOR_H; // 34.4 m

export const COFFEE_X_MAX = 90.0;
export const COFFEE_H = 6 * FLOOR_H; // 25.8 m

export const TEA_X_MAX = 156.0;
export const TEA_H = 4 * FLOOR_H; // 17.2 m

export const VANNELLE_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Entorno real Róterdam · Canal Schie (43 edificios GIS y ortofoto 2K)', en: '01 · Real Rotterdam Context · Schie Canal (43 GIS buildings & 2K ortho)' },
  { key: 'mushroomFrame', es: '02 · Estructura interior de pilares fungiformes sin vigas y forjados en voladizo', en: '02 · Recessed beamless concrete mushroom columns & cantilevered floor slabs' },
  { key: 'curtainWall', es: '03 · Muro cortina continuo de 232 m (Tabaco 8p · Café 6p · Té 4p) y Rotonda', en: '03 · 232 m seamless steel-and-glass curtain wall (Tobacco/Coffee/Tea) & Roof Tearoom' },
  { key: 'bridgesDispatch', es: '04 · Puentes aéreos diagonales acristalados y Pabellón de Expedición', en: '04 · Diagonal glazed aerial conveyor bridges & Dispatch Packing Hall' },
  { key: 'curvedOffice', es: '05 · Ala curva de oficinas de dirección, sala de calderas y chimenea de 54 m', en: '05 · Sweeping curved Administration Office Wing, Boiler House & 54 m Chimney' },
];

export const VANNELLE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'vn-hero',
    labelEs: '«El espectáculo más hermoso de la edad moderna»: muro cortina y puentes (3/4)',
    labelEn: '“Most beautiful spectacle of the modern age”: curtain wall & diagonal bridges (3/4)',
    pos: [-118.0, 28.0, 82.0],
    lookAt: [4.0, 20.0, 16.0],
    detailEs: 'Fábrica Van Nelle (Brinkman & Van der Vlugt, 1931 · UNESCO): 232 metros de acero y vidrio escalonados en 8, 6 y 4 plantas, cosidos por puentes aéreos diagonales de vidrio y coronados por la rotonda panorámica.',
    detailEn: 'Van Nelle Factory (Brinkman & Van der Vlugt, 1931 · UNESCO): 232 m stepped curtain-wall palace of light, stitched by diagonal glazed conveyor bridges and crowned by the circular tearoom.',
  },
  {
    id: 'vn-bridges',
    labelEs: 'Fabrieksstraat: puentes aéreos diagonales acristalados sobre la calle interior',
    labelEn: 'Fabrieksstraat: diagonal glazed aerial conveyor bridges across the factory street',
    pos: [-36.0, 6.2, 41.0],
    lookAt: [32.0, 16.5, 32.0],
    detailEs: 'Símbolo supremo del funcionalismo holandés (Nieuwe Bouwen): tubos acristalados en celosía metálica cruzan en diagonal la calle de servicio llevando automáticamente café, té y tabaco hacia la nave de expedición.',
    detailEn: 'Icon of Dutch Nieuwe Bouwen functionalism: glass-walled steel truss tubes slice diagonally across the internal factory street conveying processed tea, coffee and tobacco to dispatch.',
  },
  {
    id: 'vn-tearoom',
    labelEs: 'Rotonda panorámica de cubierta (Theekoepel) sobre la fábrica de tabaco',
    labelEn: 'Circular panoramic rooftop tearoom crowning the 8-storey Tobacco Factory',
    pos: [-98.0, 42.5, 38.0],
    lookAt: [-66.0, 37.5, 10.0],
    detailEs: 'Un tambor circular de vidrio de 360° con cubierta en voladizo remata el cuerpo de 8 plantas a 40 metros de altura, ofreciendo vistas panorámicas de todo el puerto de Róterdam.',
    detailEn: 'A 360° glazed circular tearoom with a cantilevered disc roof crowns the 8-storey Tobacco Factory 40 meters up, surveying the Rotterdam skyline and Schie Canal.',
  },
  {
    id: 'vn-office',
    labelEs: 'Ala curva de oficinas de dirección y acceso desde el parque del canal',
    labelEn: 'Curved Administration Office Wing embracing the landscaped canal entry',
    pos: [-146.0, 14.5, 76.0],
    lookAt: [-94.0, 12.0, 8.0],
    detailEs: 'El bloque administrativo se despliega en una elegante curva continua de bandas acristaladas horizontales que abraza la entrada desde Róterdam, conectado a la torre de producción por una pasarela aérea.',
    detailEn: 'The Administration Wing curves gracefully in continuous horizontal ribbon glazing to welcome visitors from Rotterdam, linked to the main 8-storey slab by an elevated glass bridge.',
  },
  {
    id: 'vn-interior',
    labelEs: 'Interior de planta de producción: pilares fungiformes sin vigas y luz total',
    labelEn: 'Inside the production hall: beamless mushroom columns & panoramic daylight',
    pos: [-52.0, 15.2, 6.2],
    lookAt: [4.0, 14.8, 16.5],
    detailEs: 'Los pilares octogonales de hormigón armado con capitel fungiforme retranqueados hacia el interior eliminan las vigas de canto, permitiendo que la luz natural inunde toda la profundidad de la fábrica.',
    detailEn: 'Set-back octagonal concrete columns with flared mushroom capitals eliminate downstand beams, allowing unobstructed daylight to flood across the entire 20 m factory floor.',
  },
  {
    id: 'vn-canal',
    labelEs: 'Frente fluvial del Canal Schie: escalonamiento Tabaco (8p) · Café (6p) · Té (4p)',
    labelEn: 'Schie Canal waterfront view: stepped Tobacco (8f) · Coffee (6f) · Tea (4f)',
    pos: [126.0, 44.0, 192.0],
    lookAt: [14.0, 16.0, 28.0],
    detailEs: 'Desde el canal Schie se lee con claridad didáctica la secuencia funcional del complejo: almacenes portuarios, expedición, sala de calderas con chimenea y los tres bloques de producción escalonados.',
    detailEn: 'From the Schie Canal, the complete industrial sequence reads with crystalline clarity: waterfront warehouses, dispatch hall, 54 m boiler chimney and the three stepped glass factories.',
  },
  {
    id: 'vn-aerial',
    labelEs: 'Vista aérea real · Róterdam (Canal Schie y complejo Van Nelle a 0,00°)',
    labelEn: 'Real Aerial · Rotterdam (Schie Canal & Van Nelle UNESCO complex at 0.00°)',
    pos: [-148.0, 154.0, 198.0],
    lookAt: [-8.0, 10.0, 24.0],
    detailEs: 'Ortofoto 2K real alineada a 0,00° con el Canal Schie y 43 edificios industriales de Róterdam: el manifiesto completo de la arquitectura industrial higiénica del siglo XX.',
    detailEn: 'Real 2K Rotterdam orthophoto locked at 0.00° with the Schie Canal and 43 industrial context buildings showcasing the complete 20th-century UNESCO masterpiece.',
  },
];

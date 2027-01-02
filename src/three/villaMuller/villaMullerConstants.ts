import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Villa Müller (Müllerova vila) — Nad Hradním vodojemem 14, Střešovice, Prague 6 (1928–1930)
 * Architects: Adolf Loos & Karel Lhota · Coordinates: 50.092598° N, 14.378440° E · Locked 0.00° (`rotDeg = -37.38°`)
 *
 * Orientation locked 1:1 to real Prague Střešovice aerial orthophoto:
 *   +Z = South-East / Nad Hradním vodojemem Street Entrance Facade (travertine niche, cobalt foyer & projecting bay!)
 *   -Z = North-West / Steep Terraced Střešovice Garden & panoramic vista toward Hradčany / Prague Castle!
 */
export const CUBE_W = 15.6;      // X ∈ [-7.8, +7.8]
export const CUBE_D = 14.4;      // Z ∈ [-7.2, +7.2]
export const CUBE_H = 12.6;      // Total cornice height above lower garden datum
export const WALL_T = 0.42;      // Reinforced-concrete / brick rendered exterior wall thickness
export const Y_LIVING = 2.60;    // Grand Cipollino Marble Living Hall datum (H = 4.60 m!)
export const Y_DINING = 3.80;    // Raised Mahogany Dining Gallery datum (+1.20 m above living hall!)
export const Y_BOUDOIR = 5.20;   // Intimate Honey Lemonwood Lady's Boudoir datum (overlooking hall!)
export const Y_ROOF = 12.60;     // Accessible Rooftop Sun Terrace datum

export const VILLA_MULLER_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Ladera de Střešovice (211 villas GIS Praga) y ortofoto 2K', en: '01 · Střešovice hillside (211 Prague GIS villas) & 2K orthophoto' },
  { key: 'plinth', es: '02 · Basamento en pendiente, nicho en travertino y vestíbulo azul cobalto', en: '02 · Hillside plinth, recessed travertine street entry & cobalt foyer' },
  { key: 'cubeShell', es: '03 · Cubo blanco silencioso (15,6×14,4 m), mirador y ventanas amarillo ocre', en: '03 · Silent white cubic shell (15.6×14.4 m), bay & ochre-yellow frames' },
  { key: 'cipollinoHall', es: '04 · Raumplan · Salón en mármol Cipollino verde (+2,6 m · H 4,6 m)', en: '04 · Raumplan · Grand Cipollino Marble Living Hall (+2.6 m · H 4.6 m)' },
  { key: 'mahoganyDining', es: '05 · Raumplan · Comedor elevado de caoba (+3,8 m · Durchblick)', en: '05 · Raumplan · Raised Mahogany Dining Gallery (+3.8 m · Durchblick)' },
  { key: 'boudoir', es: '06 · Raumplan · Boudoir en madera de limonero (+5,2 m) y escaleras', en: '06 · Raumplan · Lemonwood Lady’s Boudoir (+5.2 m) & split stairs' },
  { key: 'roofTerrace', es: '07 · Terraza-jardín de cubierta (+12,6 m) y muro-cuadro hacia Praga', en: '07 · Rooftop garden terrace (+12.6 m) & picture-frame wall toward Prague' },
];

export const VILLA_MULLER_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'street-cube',
    labelEs: 'Fachada a Nad Hradním vodojemem: cubo blanco, nicho y mirador (3/4)',
    labelEn: 'Street facade (Nad Hradním vodojemem): silent white cube & bay (3/4)',
    pos: [22.0, 10.5, 25.5],
    lookAt: [0, 6.2, 0],
    detailEs: 'Obra cumbre del Raumplan (Adolf Loos y Karel Lhota): un cubo blanco silencioso hacia la calle con nicho de acceso en travertino romano, mirador en voladizo y carpinterías amarillo ocre.',
    detailEn: 'Pinnacle of Adolf Loos & Karel Lhota’s Raumplan: a mute white street cube with recessed Roman travertine entrance niche, cantilevered bay window and ochre-yellow timber frames.',
  },
  {
    id: 'cipollino-hall',
    labelEs: 'Raumplan: Salón principal en mármol Cipollino verde (1,70 m)',
    labelEn: 'Raumplan: Grand Living Hall in green Cipollino marble (1.70 m)',
    pos: [-5.4, 4.45, -5.0],
    lookAt: [2.0, 4.85, 2.2],
    detailEs: 'Corazón de doble altura (4,6 m) revestido íntegramente en mármol Cipollino griego verde-blanco con pilares monolíticos y vista directa hacia el comedor elevado de caoba y el boudoir.',
    detailEn: 'Soaring 4.6 m double-height heart clad in sweeping green-and-white veined Greek Cipollino marble walls and monolith piers, opening diagonally up to the mahogany dining gallery and boudoir.',
  },
  {
    id: 'mahogany-dining',
    labelEs: 'Comedor elevado de caoba (+3,8 m) y mirada cruzada (Durchblick)',
    labelEn: 'Raised Mahogany Dining Gallery (+3.8 m) & Durchblick sightline',
    pos: [5.4, 5.65, 5.0],
    lookAt: [-2.8, 4.55, -2.4],
    detailEs: 'Elevado 1,2 m sobre el salón y envuelto en caoba de Honduras artesonada, encarna el «Durchblick»: conexión visual diagonal entre distintas cotas sin puertas ni muros opacos.',
    detailEn: 'Perched 1.2 m above the living hall inside coffered Honduran mahogany paneling, embodying Loos’s diagonal “Durchblick” connecting interlocking elevations without closed partitions.',
  },
  {
    id: 'lemonwood-boudoir',
    labelEs: 'Boudoir de la señora en madera de limonero (+5,2 m)',
    labelEn: 'Lady’s Boudoir in honey lemonwood (+5.2 m) overlooking the hall',
    pos: [-5.4, 6.95, 5.2],
    lookAt: [-0.2, 5.75, -2.4],
    detailEs: 'Refugio íntimo revestido en madera de limonero (citronnier) con banco bajo la ventana saliente y balcón interior asomado teatralmente sobre el salón de mármol Cipollino.',
    detailEn: 'Intimate raised sanctuary lined in honey-gold lemonwood with built-in banquette and interior framed window peering straight down across the green Cipollino marble living hall.',
  },
  {
    id: 'roof-terrace',
    labelEs: 'Terraza de cubierta: muro-cuadro recortado hacia Praga',
    labelEn: 'Rooftop sun terrace: white picture-frame wall framing Prague',
    pos: [-2.8, 14.35, 4.6],
    lookAt: [0.0, 14.45, -7.2],
    detailEs: 'Habitación al aire libre diseñada por Loos en la azotea: una pantalla blanca de estuco recorta un cuadro geométrico exacto sobre la ladera de Střešovice y el cielo de Praga.',
    detailEn: 'Open-air rooftop room crowning the cube: a freestanding white stucco wall punches a razor-sharp geometric picture frame overlooking Střešovice and Prague.',
  },
  {
    id: 'garden-north',
    labelEs: 'Alzado norte al jardín en pendiente (4 niveles del Raumplan)',
    labelEn: 'North garden hillside facade revealing 4 split-level storeys',
    pos: [-22.0, 9.5, -26.0],
    lookAt: [0, 6.2, 0],
    detailEs: 'Al caer la ladera de Střešovice hacia la avenida de tranvías, la fachada del jardín despliega las cuatro cotas reales del cubo blanco con el gran ventanal del salón Cipollino.',
    detailEn: 'Stepping down the Střešovice hillside toward the tram boulevard, the garden elevation reveals the full four-story poise of the white cube and panoramic living-hall glazing.',
  },
  {
    id: 'aerial-prague',
    labelEs: 'Vista aérea real · Střešovice, Praga (211 villas GIS y ortofoto 2K)',
    labelEn: 'Real Aerial · Střešovice, Prague (211 GIS villas & 2K orthophoto)',
    pos: [44, 52, -46],
    lookAt: [0, 5.5, 0],
    detailEs: 'Emplazamiento exacto en Nad Hradním vodojemem 14 sobre ortofoto 2K alineada a 0,00° entre los tejados de teja roja y jardines arbolados de Praga 6.',
    detailEn: 'Exact surveyed Nad Hradním vodojemem 14 siting over 0.00°-aligned 2K orthophoto amid red-tile roofs and wooded hillside villas of Prague 6.',
  },
];

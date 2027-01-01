import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Lafayette Park — Detroit, Michigan (1955–1963)
 * Architects: Ludwig Mies van der Rohe · Urbanism: Ludwig Hilberseimer · Landscape: Alfred Caldwell
 * Site: 1 Lafayette Plaisance, Detroit (42.34182° N, 83.03552° W · Aligned 0.0° to Detroit Riverfront Grid)
 */
export const PAV_X = -16.0;
export const PAV_Z = -24.0;
export const PAV_BAY = 6.2;      // 20 ft 4 in structural grid
export const PAV_NX = 10;        // 62.0 m long silver-anodized aluminum slab
export const PAV_NZ = 3;         // 18.6 m deep
export const PAV_W = PAV_NX * PAV_BAY;
export const PAV_D = PAV_NZ * PAV_BAY;
export const PLINTH_Y = 0.72;
export const LOBBY_H = 5.8;
export const FL_H = 2.84;
export const RES_FLOORS = 21;
export const SHAFT_H = RES_FLOORS * FL_H; // 59.64 m
export const TOP_Y = PLINTH_Y + LOBBY_H + SHAFT_H; // 66.16 m (22 stories exact!)

export const LAFAYETTE_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Parque Lafayette Plaisance (Alfred Caldwell) y 35 edificios GIS Detroit', en: '01 · Lafayette Plaisance Park (Alfred Caldwell) & 35 Detroit GIS buildings' },
  { key: 'urbanism', es: '02 · Superbloque peatonal (Hilberseimer), pasarela y parking hundido (-1,25 m)', en: '02 · Pedestrian superblock (Hilberseimer), bridge & sunken parking (-1.25 m)' },
  { key: 'pavilionStruct', es: '03 · Torre Pavilion (22 pl.): zócalo de travertino, pilotes y núcleos', en: '03 · Pavilion Tower (22 stories): travertine plinth, pilotis & cores' },
  { key: 'pavilionSkin', es: '04 · Muro cortina en aluminio anodizado plata, vidrio y cortinas (Pavilion)', en: '04 · Silver-anodized aluminum curtain wall, glass & uniform drapes (Pavilion)' },
  { key: 'townhouses', es: '05 · Hileras de townhouses (2 plantas): acero negro, vidrio y ladrillo ocre', en: '05 · Two-story townhouse rows: matte-black steel, glass & Detroit buff brick' },
  { key: 'courthouses', es: '06 · Casas-patio (1 planta) con muros de privacidad en ladrillo ocre', en: '06 · One-story courtyard houses with buff-brick garden privacy walls' },
  { key: 'interior', es: '07 · Vestíbulo transparente en acero cepillado e interiores domésticos', en: '07 · Recessed stainless-steel Pavilion lobby, residential interiors & lighting' },
];

export const LAFAYETTE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Conjunto integral: Torre Pavilion, townhouses y parque (vista 3/4)',
    labelEn: 'Full ensemble: Pavilion Tower, townhouses & Plaisance park (3/4)',
    pos: [94, 42, 98],
    lookAt: [-4, 22, -4],
    detailEs: 'Síntesis ejemplar de Mies van der Rohe, Ludwig Hilberseimer y Alfred Caldwell: una torre laminar de aluminio plata convive con viviendas bajas de vidrio y ladrillo dentro de un gran parque sin coches.',
    detailEn: 'Exemplary synthesis by Mies van der Rohe, Ludwig Hilberseimer and Alfred Caldwell uniting a 22-story silver aluminum slab with low-rise glass-and-brick housing in a traffic-free park.',
  },
  {
    id: 'plaisance-park',
    labelEs: 'Parque Lafayette Plaisance y arboleda de Caldwell (1,75 m)',
    labelEn: 'Lafayette Plaisance Park & Caldwell honey-locust groves (1.75 m)',
    pos: [2.0, 2.2, 11.5],
    lookAt: [-16, 17, -24],
    detailEs: 'Desde la pradera peatonal diseñada por Alfred Caldwell, las acacias de copa abierta filtran la luz sobre la retícula plateada de 22 plantas de The Pavilion Apartments.',
    detailEn: 'From Alfred Caldwell’s traffic-free prairie meadow, airy honey-locust canopies filter daylight across the gleaming 22-story silver aluminum grid of The Pavilion.',
  },
  {
    id: 'townhouse-row',
    labelEs: 'Townhouses de 2 plantas: acero negro, vidrio y ladrillo ocre',
    labelEn: 'Two-story townhouses: matte-black steel, glass & buff brick',
    pos: [-4, 3.6, 44],
    lookAt: [-24, 3.2, 26],
    detailEs: 'Hileras residenciales bajas de transparencia continua hacia el parque, rematadas por testeros ciegos de ladrillo claro de Detroit y carpintería de acero negro a módulo exacto.',
    detailEn: 'Low-rise residential rows pairing continuous floor-to-ceiling glazing toward the lawn with crisp matte-black steel frames and solid Detroit buff-brick end walls.',
  },
  {
    id: 'courtyard-houses',
    labelEs: 'Casas-patio de 1 planta (herencia de las Court Houses de Mies)',
    labelEn: 'One-story courtyard houses (realizing Mies’s Court House studies)',
    pos: [43, 11.5, 13.5],
    lookAt: [25, 1.8, -2.0],
    detailEs: 'Pabellones acristalados de una sola altura envueltos por muros de ladrillo ocre de 2,15 m que crean jardines privados cerrados al exterior y abiertos a la luz cenital.',
    detailEn: 'Single-story transparent pavilions wrapped in 2.15 m buff-brick privacy walls forming serene private garden courts directly derived from Mies’s 1930s studies.',
  },
  {
    id: 'pavilion-lobby',
    labelEs: 'Vestíbulo transparente y basamento de travertino del Pavilion',
    labelEn: 'Pavilion recessed transparent lobby & travertine podium',
    pos: [-8.0, 2.55, -2.5],
    lookAt: [-16.0, 3.2, -23.0],
    detailEs: 'Al igual que en Lake Shore Drive, la planta baja se retrae tras pilotes perimetrales sobre travertino romano, permitiendo que el parque atraviese visualmente la torre.',
    detailEn: 'Recessing the clear glass lobby behind perimeter pilotis over Roman travertine allows Alfred Caldwell’s prairie landscape to flow visually right through the tower base.',
  },
  {
    id: 'sunken-parking',
    labelEs: 'Separación tráfico-peatón: aparcamiento hundido de Hilberseimer',
    labelEn: 'Hilberseimer traffic separation: sunken automobile court (-1.25 m)',
    pos: [74, 13.5, 18],
    lookAt: [56, -0.2, -8],
    detailEs: 'Los automóviles se ocultan 1,25 m por debajo de la cota del césped tras muros de hormigón limpio cruzados por una pasarela peatonal, manteniendo el parque libre de coches.',
    detailEn: 'Automobiles are depressed 1.25 m below lawn datum behind crisp concrete retaining walls spanned by a pedestrian bridge, keeping the entire central park car-free.',
  },
  {
    id: 'superblock-plan',
    labelEs: 'Vista aérea real · Lafayette Park, Detroit (35 edificios GIS)',
    labelEn: 'Real Aerial · Lafayette Park, Detroit (35 GIS buildings)',
    pos: [32, 165, 138],
    lookAt: [-2, 16, -2],
    detailEs: 'Emplazamiento real en Detroit sobre ortofoto 2K alineada a 0°: la mayor concentración mundial de arquitectura de Mies van der Rohe en un superbloque verde sin coches.',
    detailEn: 'Exact surveyed Detroit siting over 0°-aligned 2K orthophoto: the world’s largest collection of Mies van der Rohe housing uniting high-rise slab, townhouses, court houses & park.',
  },
];

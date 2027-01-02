import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Casa da Música — Avenida da Boavista 604–610, Rotunda da Boavista, Porto, Portugal (1999–2005)
 * Architects: Rem Koolhaas / OMA · Structural Engineer: Cecil Balmond / Arup
 * Coordinates: 41.158714° N, -8.630812° W · Locked 0.00° (`rotDeg = -14.91°`)
 *
 * Orientation locked 1:1 to real Porto Boavista aerial orthophoto:
 *   (0, 0) = White concrete faceted polyhedron (51 × 44 × 39.5 m) atop undulating golden Roman travertine plaza
 *   +X = East Corrugated Acoustic Glass Window facing the real Rotunda da Boavista & Peninsular War Monument (+142, +28)!
 *   +Z = Avenida da Boavista grand ceremonial entry stair & open public skate-scape plaza!
 *   -X = West Corrugated Acoustic Glass Window facing western Porto & the Atlantic!
 */
export const SHELL_LEN = 51.0;    // X ∈ [-25.5, +25.5]
export const HALL_Y0 = 10.0;      // Bottom slab of through-pierced Sala Suggia auditorium
export const HALL_Y1 = 26.2;      // Top acoustic ceiling of Sala Suggia (H = 16.2 m!)
export const HALL_HW = 10.8;      // Half-width of Sala Suggia (Z ∈ [-10.8, +10.8], W = 21.6 m!)
export const ROTUNDA_X = 142.0;   // Exact real center of Rotunda da Boavista on 2K orthophoto!
export const ROTUNDA_Z = 28.0;

export const CASA_MUSICA_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Rotunda da Boavista, Monumento Peninsular y 490 edificios GIS Oporto', en: '01 · Rotunda da Boavista, Peninsular War Column & 490 Porto GIS buildings' },
  { key: 'travertinePlaza', es: '02 · Plaza urbana ondulada en travertino romano y escalinata ceremonial', en: '02 · Undulating Roman travertine skate-scape plaza & grand entry stair' },
  { key: 'facetedShell', es: '03 · Cáscara portante poliedro en hormigón blanco (40 cm · OMA / Arup)', en: '03 · Self-supporting 40 cm white-concrete folded polyhedron (OMA / Arup)' },
  { key: 'corrugatedGlass', es: '04 · Grandes ventanales pasantes de vidrio ondulado acústico 3D', en: '04 · Giant opposing 3D sinusoidal corrugated acoustic glass walls' },
  { key: 'suggiaHall', es: '05 · Sala Suggia (1.238 plazas): madera en pan de oro, órgano y escenario', en: '05 · Sala Suggia (1,238 seats): gold-leaf wood grain, organ & stage' },
  { key: 'azulejoRoom', es: '06 · Sala VIP en azulejos portugueses azul cobalto sobre el auditorio', en: '06 · Portuguese cobalt-blue Azulejo VIP Room overlooking the hall' },
  { key: 'promenade', es: '07 · Recorrido público en espiral, escaleras mecánicas y vestíbulos', en: '07 · Spiraling public foyer promenade, escalators & angular lobbies' },
];

export const CASA_MUSICA_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'boavista-meteorite',
    labelEs: 'El poliedro blanco sobre la plaza ondulada de travertino (3/4)',
    labelEn: 'White concrete polyhedron on its undulating travertine plaza (3/4)',
    pos: [64.0, 24.0, 56.0],
    lookAt: [0.0, 17.0, 0.0],
    detailEs: 'Obra icónica de Rem Koolhaas (OMA) y Cecil Balmond (Arup): una cáscara portante facetada de hormigón blanco de 40 cm posada como un meteorito cristalino sobre el travertino ondulado de Boavista.',
    detailEn: 'Landmark by Rem Koolhaas (OMA) & Cecil Balmond (Arup): a folded 40 cm white-concrete polyhedron poised like a crystalline meteorite atop Boavista’s undulating golden travertine landscape.',
  },
  {
    id: 'corrugated-window',
    labelEs: 'Gran ventanal de vidrio ondulado 3D hacia la Rotunda da Boavista',
    labelEn: 'Colossal 3D corrugated acoustic glass window facing Rotunda da Boavista',
    pos: [48.0, 18.5, 10.0],
    lookAt: [4.0, 18.0, 0.0],
    detailEs: 'Rompiendo el hermetismo del auditorio sinfónico tradicional, la caja de zapatos acústica perfora el poliedro de extremo a extremo tras gigantescas láminas de vidrio sinusoidal ondulado.',
    detailEn: 'Shattering the closed concert-hall bunker typology, the rectangular shoebox auditorium slices end-to-end through the concrete shell behind towering 3D sinusoidal corrugated glass.',
  },
  {
    id: 'suggia-interior',
    labelEs: 'Sala Suggia: pan de oro sobre veta de madera, órgano y doble ventana',
    labelEn: 'Sala Suggia interior: gold-leaf embossed wood walls, organ & city vista',
    pos: [-18.5, 17.6, 0.0],
    lookAt: [18.0, 16.2, 0.0],
    detailEs: 'Auditorio principal de 1.238 plazas con acústica sinfónica clásica: sus muros laterales despliegan una veta gigante de madera en pan de oro junto al órgano y la luz abierta de Oporto.',
    detailEn: '1,238-seat shoebox concert hall whose flanks display surreal super-scaled gold-leaf embossed wood-grain acoustic panels beside the golden concert organ and Porto skyline.',
  },
  {
    id: 'entry-stair',
    labelEs: 'Gran escalinata ceremonial y voladizo escultórico de hormigón (1,70 m)',
    labelEn: 'Grand travertine entry stair beneath the concrete overhang (1.70 m)',
    pos: [24.0, 4.2, 38.0],
    lookAt: [4.0, 11.5, 8.0],
    detailEs: 'Desde la plaza pública ondulada de travertino romano, la escalinata ceremonial asciende bajo los pliegues inclinados de hormigón blanco hacia el vestíbulo excavado en la roca artificial.',
    detailEn: 'Rising straight off the undulating Roman travertine plaza, the open monumental staircase climbs beneath the leaning white-concrete cliffs into the hollowed foyer core.',
  },
  {
    id: 'azulejo-vip',
    labelEs: 'Sala VIP: azulejos tradicionales portugueses azul cobalto sobre la sala',
    labelEn: 'VIP Room: traditional cobalt-blue Portuguese azulejos overlooking the hall',
    pos: [-4.5, 22.0, -15.6],
    lookAt: [3.5, 19.8, -10.8],
    detailEs: 'Diálogo irónico y brillante de OMA con la artesanía de Oporto: la Sala VIP reviste por completo sus paredes facetadas con azulejos cerámicos pintados a mano en azul y blanco.',
    detailEn: 'OMA’s celebrated homage to Porto’s craft memory: the elevated VIP lounge wraps its tilted walls in hand-painted cobalt-blue and white Portuguese azulejo ceramic tiles.',
  },
  {
    id: 'west-cliff',
    labelEs: 'Fachada oeste: equilibrio estructural y segundo gran ventanal pasante',
    labelEn: 'West faceted facade: structural cantilever & opposing glazed window',
    pos: [-64.0, 23.0, -44.0],
    lookAt: [0.0, 17.0, 0.0],
    detailEs: 'En el alzado oeste, las facetas inclinadas del hormigón blanco trabajan como una viga-cáscara plegada sin pilares intermedios, abriendo la segunda ventana ondulada hacia el Atlántico.',
    detailEn: 'On the western elevation, the angled concrete facets work structurally as a column-free folded-plate shell opening the opposing corrugated glass wall toward western Porto.',
  },
  {
    id: 'aerial-boavista',
    labelEs: 'Vista aérea real · Boavista y Oporto (490 edificios GIS y ortofoto 2K)',
    labelEn: 'Real Aerial · Boavista & Porto (490 GIS buildings & 2K orthophoto)',
    pos: [72.0, 82.0, 94.0],
    lookAt: [22.0, 12.0, 6.0],
    detailEs: 'Ortofoto 2K real alineada a 0,00°: el meteorito blanco de Koolhaas sobre su plaza de travertino en diálogo directo con la Rotunda da Boavista, el Monumento Peninsular y los tejados de Oporto.',
    detailEn: '0.00°-aligned 2K aerial orthophoto: Koolhaas’s white crystalline polyhedron on its undulating travertine stage beside Rotunda da Boavista, the Peninsular War Column and Porto’s red roofs.',
  },
];

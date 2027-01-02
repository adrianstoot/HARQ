import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Le Corbusier · Shadrach Woods · Vladimir Bodiansky — Unité d'Habitation de Marsella (1945–1952)
 * 280 Boulevard Michelet, 13008 Marseille, France · 43.261320° N, 5.396228° E (UNESCO World Heritage)
 *
 * Surveyed Dimensions aligned 0.00° to `unite_marsella_ortho_2k.webp` (`rotDeg = -90.31°`):
 *  - Slab Footprint: Length `135.0 m` (`X ∈ [-67.5, +67.5]`, 17 structural bays × 7.94 m)
 *                    Width `24.0 m` (`Z ∈ [-15.5, +8.5]`, centered at `Z_CENTER = -3.5 m`)
 *  - Elevations:
 *      Ground Park = `0.0 m`
 *      Sculpted Tapered Pilotis = `0.0 .. 7.6 m`
 *      Artificial Ground Transfer Slab (*Sol Artificiel*) = `7.6 .. 9.6 m`
 *      15 Residential/Commercial Floors (`2.80 m` avg module, incl. Double-Height 7th–8th *Rue Intérieure* at `Y = 26.4..32.0 m`)
 *      Rooftop Terrace Deck (*Toit-Terrasse*) = `51.8 m` (surrounded by `1.65 m` horizon-framing parapet!)
 *      Sculptural Rooftop Pavilions (Vaulted Gymnasium, Ventilation Funnels, Lift Tower, Nursery & Pool) = `51.8 .. 60.2 m`
 */
export const SLAB_LEN = 135.0;
export const SLAB_W = 24.0;
export const Z_CENTER = -3.5;
export const Z_WEST = Z_CENTER - SLAB_W / 2; // -15.5 m (facing Boulevard Michelet)
export const Z_EAST = Z_CENTER + SLAB_W / 2; // +8.5 m (facing East park & entry canopy)

export const BAY_COUNT = 17;
export const BAY_W = SLAB_LEN / BAY_COUNT; // ~7.94 m structural bay (2 duplex modules per bay!)

export const PILOTI_TOP_Y = 7.6;
export const TRANSFER_TOP_Y = 9.6;
export const FLOOR_H = 2.81;
export const STORY_COUNT = 15; // 15 modular strata above transfer deck -> roof deck at Y = 51.75 m!
export const ROOF_Y = TRANSFER_TOP_Y + STORY_COUNT * FLOOR_H; // 51.75 m
export const RUE_STORY_IDX = 6; // Floors 7–8 double-height Rue Intérieure (Hotel/Gallery/Shops!)

export const UNITE_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Entorno real Marsella · Bd Michelet (264 edificios GIS, parque y ortofoto 2K)', en: '01 · Real Marseille Context · Bd Michelet (264 GIS buildings, park & 2K ortho)' },
  { key: 'pilotis', es: '02 · Pilotes escultóricos de béton brut, sol artificial, marquesina y estela Modulor', en: '02 · Sculpted béton brut pilotis, transfer slab, entry canopy & Modulor stele' },
  { key: 'concreteFrame', es: '03 · Esqueleto de hormigón visto, retícula brise-soleil y muro ciego al Mistral', en: '03 · Exposed béton brut frame, brise-soleil honeycomb & blind Mistral wall' },
  { key: 'polychromy', es: '04 · Policromía arquitectónica Salubra (rojo, amarillo, azul, verde) y calle interior', en: '04 · Salubra architectural polychromy (red, yellow, blue, green) & interior street' },
  { key: 'duplexInterior', es: '05 · Célula dúplex Modulor en L: doble altura, escalera Prouvé y muebles Perriand', en: '05 · Interlocking L-shaped Modulor duplex: double height, Prouvé stair & Perriand interior' },
  { key: 'rooftop', es: '06 · Toit-Terrasse escultórico: gimnasio abovedado, chimeneas-embudo y piscina', en: '06 · Sculptural Toit-Terrasse: vaulted gymnasium, funnel stacks & paddling pool' },
];

export const UNITE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'unite-hero',
    labelEs: 'Transatlántico en el parque: alzado oeste, pilotes y policromía (3/4)',
    labelEn: 'Ocean liner in parkland: West elevation, pilotis & polychromy (3/4)',
    pos: [108.0, 32.0, -106.0],
    lookAt: [0.0, 26.5, -3.5],
    detailEs: 'Obra fundacional del brutalismo poético (Patrimonio UNESCO): bloque de 135 × 24 × 56 m suspendido sobre 34 pilotes escultóricos de béton brut con retícula brise-soleil policroma dimensionada con el Modulor.',
    detailEn: 'Founding monument of poetic Brutalism (UNESCO World Heritage): 135 × 24 × 56 m slab poised on 34 sculpted béton brut pilotis wrapped in a polychrome Modulor brise-soleil.',
  },
  {
    id: 'unite-pilotis',
    labelEs: 'Bajo el «sol artificial»: pilotes escultóricos y estela del Modulor (1,70 m)',
    labelEn: 'Beneath the artificial ground: sculpted pilotis & Modulor stele (1.70 m)',
    pos: [22.0, 2.8, -32.0],
    lookAt: [-6.0, 5.2, -3.5],
    detailEs: 'Diecisiete pares de pilotes troncocónicos de hormigón encofrado con tablas liberan completamente el suelo del parque bajo una gruesa losa técnica de transferencia de cargas («sol artificial»).',
    detailEn: 'Seventeen pairs of muscular tapered board-formed concrete pilotis lift the entire city block cleanly above parkland beneath a hollow structural transfer deck.',
  },
  {
    id: 'unite-facade',
    labelEs: 'Retícula brise-soleil policroma y doble altura de la Rue Intérieure',
    labelEn: 'Polychrome brise-soleil honeycomb & double-height Rue Intérieure',
    pos: [6.0, 29.0, -46.0],
    lookAt: [0.0, 28.5, -15.5],
    detailEs: 'Las jambas interiores de las 337 logias vibran con la policromía arquitectónica de Le Corbusier (rojo bermellón, amarillo ocre, azul ultramar y verde esmeralda), interrumpida en las plantas 7–8 por los parasoles verticales de la calle comercial.',
    detailEn: 'Deep loggia reveals across 337 duplexes glow with Le Corbusier’s primary Salubra palette, punctuated at mid-height by the deep vertical concrete fins of the 7th–8th floor shopping street.',
  },
  {
    id: 'unite-duplex',
    labelEs: 'Interior de célula dúplex Modulor: doble altura, escalera y logia',
    labelEn: 'Inside a Modulor L-duplex: double-height living room, stair & loggia',
    pos: [-13.1, 22.15, -6.4],
    lookAt: [-14.1, 19.7, -14.8],
    detailEs: 'Sección maestra de la vivienda pasante en L (3,66 × 4,80 m): salón de doble altura acristalado con pan de verre, entreplanta de dormitorio conectada por escalera metálica ligera y logia brise-soleil policroma abierta a Marsella.',
    detailEn: 'Masterpiece interlocking L-duplex section (3.66 × 4.80 m): double-height living space framed by timber-and-glass pan de verre, cantilevered mezzanine stair and polychrome loggia facing Marseille.',
  },
  {
    id: 'unite-roof-gym',
    labelEs: 'Toit-Terrasse: gimnasio abovedado, chimeneas-embudo y pista de 300 m',
    labelEn: 'Toit-Terrasse: vaulted concrete gymnasium, funnel stacks & 300 m track',
    pos: [-46.0, 56.6, -12.8],
    lookAt: [14.0, 54.8, -2.5],
    detailEs: 'La quinta fachada como paisaje escultórico purista: el peto de 1,65 m oculta los suburbios para enmarcar solo el cielo, las montañas provenzales, el gimnasio abovedado (MaMo) y las icónicas chimeneas de ventilación.',
    detailEn: 'The Fifth Façade as a surrealist concrete landscape: a 1.65 m parapet crops out the suburbs so only sky, Provence mountains, the barrel-vaulted gymnasium and sculptural funnels remain.',
  },
  {
    id: 'unite-roof-pool',
    labelEs: 'Solárium sur: piscina infantil, guardería y rampa escultórica',
    labelEn: 'South Solarium: children’s paddling pool, nursery & sculpted ramp',
    pos: [66.2, 58.2, -12.2],
    lookAt: [52.0, 53.0, -2.2],
    detailEs: 'En el extremo sur soleado de la cubierta comunitaria se despliegan la piscina infantil turquesa, los juegos escultóricos de hormigón, la guardería y el anfiteatro al aire libre.',
    detailEn: 'Crowning the sun-drenched South roof terrace sit the turquoise children’s paddling pool, sculpted concrete play mounds, rooftop nursery and open-air theatre.',
  },
  {
    id: 'unite-aerial',
    labelEs: 'Vista aérea real · Boulevard Michelet (Marsella): la Cité Radieuse',
    labelEn: 'Real Aerial · Boulevard Michelet (Marseille): Cité Radieuse in its park',
    pos: [122.0, 128.0, -124.0],
    lookAt: [0.0, 22.0, -3.5],
    detailEs: 'Ortofoto 2K real alineada a 0,00° con 264 edificios de Marsella: el bloque de 135 m orientado estrictamente norte-sur flotando en su parque arbolado frente al Boulevard Michelet.',
    detailEn: 'Real 2K Marseille orthophoto locked at 0.00° with 264 GIS buildings: the 135 m north-south slab poised serenely in its wooded park off Boulevard Michelet.',
  },
];

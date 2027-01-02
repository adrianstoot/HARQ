import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Piscinas das Marés — Tidal Swimming Pools (Av. da Liberdade, Leça da Palmeira, Matosinhos, 1961–1966)
 * Architect: Álvaro Siza Vieira · Coordinates: 41.192761° N, -8.707533° W · Locked 0.00° (`rotDeg = -62.45°`)
 *
 * Orientation locked 1:1 to real Leça da Palmeira coastal aerial orthophoto:
 *   -Z = Avenida da Liberdade coastal promenade (+4.2 m retaining wall) & Matosinhos modernist apartment blocks
 *   Z ∈ [-40, -27] = Siza's semi-buried board-formed concrete & dark Baltic pine changing pavilions (< +4.0 m!)
 *   Z ∈ [-16, -2], X ∈ [+4, +24] = Sheltered curvilinear Children's Pool & concrete footbridge
 *   Z ∈ [+4, +34], X ∈ [-34, -2] = 33 m Rectangular Adults' Saltwater Tidal Pool locked into dark Atlantic granite reef
 *   +Z > +44 = Endless 2400 × 2400 m Animated Foaming Atlantic Ocean!
 */
export const PROMENADE_Y = 4.20;  // Coastal Avenida da Liberdade retaining parapet elevation
export const DECK_Y = 1.25;       // Main concrete sunbathing deck datum
export const POOL_WATER_Y = 0.86; // Tranquil emerald saltwater surface inside both tidal pools
export const SEA_Y = -0.32;       // Endless foaming Atlantic Ocean datum

export const PISCINAS_LECA_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Costa de Leça da Palmeira (46 edificios GIS), Av. da Liberdade y Atlántico', en: '01 · Leça da Palmeira coast (46 GIS buildings), Av. da Liberdade & Atlantic Ocean' },
  { key: 'graniteReef', es: '02 · Arrecife natural de rocas graníticas atlánticas conservadas in situ', en: '02 · Natural Atlantic dark-granite coastal outcrops preserved in situ' },
  { key: 'rampsWalls', es: '03 · Secuencia fenomenológica: rampas quebradas y muros de hormigón visto', en: '03 · Phenomenological entry ramps & parallel board-formed concrete walls' },
  { key: 'changingPavilions', es: '04 · Vestuarios y café bajo el paseo (madera de riga oscura y cobre)', en: '04 · Semi-buried changing pavilions & café (dark Baltic pine & copper)' },
  { key: 'adultPool', es: '05 · Piscina oceánica de adultos (33 m) engarzada en las rocas del mar', en: '05 · 33 m saltwater Adults’ Tidal Pool woven into the Atlantic granite reef' },
  { key: 'childPool', es: '06 · Piscina infantil curva protegida y puente peatonal de hormigón', en: '06 · Sheltered curved Children’s Pool & low concrete footbridge' },
  { key: 'decks', es: '07 · Terrazas solárium, escaleras al agua y carpintería tratada', en: '07 · Concrete sunbathing decks, pool stairs & dark-timber benches' },
];

export const PISCINAS_LECA_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'ocean-overview',
    labelEs: 'Diálogo entre geometría y océano: las dos piscinas en la roca (3/4)',
    labelEn: 'Geometry meets Atlantic reef: tidal pools & changing pavilions (3/4)',
    pos: [-52.0, 17.5, 48.0],
    lookAt: [-12.0, 1.5, -4.0],
    detailEs: 'Obra cumbre del Regionalismo Crítico (Kenneth Frampton): Álvaro Siza engarza muros puros de hormigón visto en las rocas negras atlánticas sin superar jamás la cota de la Avenida da Liberdade.',
    detailEn: 'Universal icon of Critical Regionalism (Kenneth Frampton): Álvaro Siza weaves crisp board-formed concrete walls into untouched black Atlantic boulders while keeping every roof below street parapet height.',
  },
  {
    id: 'adult-pool-horizon',
    labelEs: 'Piscina de adultos (33 m): fusión óptica con el horizonte atlántico',
    labelEn: '33 m Adults’ Pool: optical merger with the open Atlantic horizon',
    pos: [-10.0, 2.35, -2.0],
    lookAt: [-20.0, 1.1, 38.0],
    detailEs: 'Dos líneas rectas impecables de hormigón visto recortan el agua salada contra las rocas naturales del arrecife, fundiendo la lámina quieta de la piscina con el océano Atlántico abierto.',
    detailEn: 'Razor-sharp board-formed concrete edges frame calm saltwater directly against jagged coastal granite outcrops, visually merging the swimming basin straight into the open Atlantic horizon.',
  },
  {
    id: 'entry-ramp',
    labelEs: 'Ritual fenomenológico de acceso: rampa quebrada entre muros (1,70 m)',
    labelEn: 'Phenomenological descent: angled concrete entry ramp (1.70 m)',
    pos: [-42.0, 4.15, -36.5],
    lookAt: [-16.0, 2.65, -30.5],
    detailEs: 'Al bajar desde la Avenida da Liberdade entre muros paralelos ciegos de hormigón, el bañista deja atrás el tráfico y escucha primero el rugido del Atlántico antes de descubrir de golpe las piscinas.',
    detailEn: 'Descending from Avenida da Liberdade between parallel windowless concrete walls cuts off coastal traffic noise, sharpening salt air and surf roar before dramatically unveiling the pools.',
  },
  {
    id: 'changing-rooms',
    labelEs: 'Vestuarios bajo el paseo: hormigón visto, madera de riga y cobre',
    labelEn: 'Changing pavilions: board-formed concrete, dark pine & copper roofs',
    pos: [-6.0, 3.1, -18.0],
    lookAt: [-22.0, 2.4, -33.0],
    detailEs: 'Bajos pabellones de vestuarios, duchas y café cubiertos con faldones de cobre patinado y tabiques en pino de Riga tratado con aceite quemado diseñados para envejecer bajo la brisa salina.',
    detailEn: 'Low changing pavilions, showers and café sheltered beneath single-pitch patinated copper roofs with linseed-oiled Baltic pine partitions built to weather harsh Atlantic spray.',
  },
  {
    id: 'child-pool-bridge',
    labelEs: 'Piscina infantil curva, rocas protectoras y puente de hormigón',
    labelEn: 'Curved Children’s Pool, protective boulders & concrete footbridge',
    pos: [24.0, 5.2, 10.0],
    lookAt: [12.0, 1.3, -9.0],
    detailEs: 'Resguardada del oleaje por un cinturón de rocas graníticas y un muro curvo de hormigón visto, la piscina infantil ofrece un remanso sereno cruzado por un ligero puente peatonal.',
    detailEn: 'Shielded inland from Atlantic swells by granite outcrops and a sweeping curvilinear concrete wall, crossed gracefully by Siza’s low pedestrian footbridge.',
  },
  {
    id: 'street-horizon',
    labelEs: 'Respeto topográfico desde la Avenida da Liberdade (cota +4,2 m)',
    labelEn: 'Topographic humility from Avenida da Liberdade coastal road (+4.2 m)',
    pos: [-14.0, 6.2, -52.0],
    lookAt: [-16.0, 1.8, 12.0],
    detailEs: 'Lección magistral de civismo urbano: ni un solo volumen de vestuarios rebasa el muro del paseo marítimo, dejando intacto el horizonte oceánico para todos los vecinos de Matosinhos.',
    detailEn: 'Siza’s quiet civic masterstroke: not a single pavilion roof rises above the promenade parapet, preserving the uninterrupted ocean horizon for everyone along Avenida da Liberdade.',
  },
  {
    id: 'aerial-plan',
    labelEs: 'Vista aérea real · Leça da Palmeira (46 edificios GIS y ortofoto 2K)',
    labelEn: 'Real Aerial · Leça da Palmeira (46 GIS buildings & 2K orthophoto)',
    pos: [-14.0, 74.0, 44.0],
    lookAt: [-14.0, 1.0, -14.0],
    detailEs: 'Ortofoto 2K real alineada a 0,00°: trazado geométrico impecable de Siza sobre el arrecife costero, pabellones paralelos a la avenida, piscina curva infantil y gran vaso oceánico de 33 m.',
    detailEn: '0.00°-aligned 2K coastal orthophoto: Siza’s razor-sharp concrete lines locked into the real granite reef, parallel service pavilions, curved children’s basin and 33 m ocean pool.',
  },
];

import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Peter Behrens & Karl Bernhard — Fábrica de Turbinas AEG (Turbinenfabrik, 1908–1909)
 * Huttenstraße 12–16, Berlin-Moabit, Germany · 52.528664° N, 13.324391° E
 *
 * Exact Surveyed Coordinates locked 0.00° to `aeg_ortho_2k.webp` (`rotDeg = -89.21°`):
 *  - Main Turbine Hall: `X ∈ [-54.5, +73.0]` (`L = 127.5 m`, 14 structural bays × 9.10 m),
 *                       `Z ∈ [-21.5, +4.5]` (`W = 26.0 m`, centered at `HALL_ZC = -8.5 m`)
 *  - Polygonal Three-Hinged Steel Arch Height: eaves `Y = 17.5 m`, mid-knuckle `Y = 22.8 m`, crown `Y = 25.0 m`, glass roof lantern `Y = 27.6 m`
 *  - Two-Story South Side Annex (`X ∈ [-54.5, +73.0]`, `Z ∈ [+4.5, +17.5]`, `H = 12.6 m`) with 4 glazed roof monitors!
 */
export const HALL_X_MIN = -54.5;
export const HALL_X_MAX = 73.0;
export const HALL_LEN = HALL_X_MAX - HALL_X_MIN; // 127.5 m
export const HALL_Z_NORTH = -21.5;
export const HALL_Z_SOUTH = 4.5;
export const HALL_W = HALL_Z_SOUTH - HALL_Z_NORTH; // 26.0 m
export const HALL_ZC = (HALL_Z_NORTH + HALL_Z_SOUTH) * 0.5; // -8.5 m

export const ANNEX_Z_SOUTH = 17.5;
export const ANNEX_H = 12.6;

export const BAY_COUNT = 14;
export const BAY_W = HALL_LEN / BAY_COUNT; // ~9.11 m exact three-hinged portal rhythm!

export const EAVES_Y = 17.2;
export const KNUCKLE_Y = 22.6;
export const CROWN_Y = 25.0;
export const LANTERN_Y = 27.6;

export const AEG_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Entorno real Berlín-Moabit · Huttenstraße (227 edificios GIS y ortofoto 2K)', en: '01 · Real Berlin-Moabit Context · Huttenstraße (227 GIS buildings & 2K ortho)' },
  { key: 'steelPortals', es: '02 · 15 pórticos triarticulados de acero roblonado y rótulas vistas (Bernhard)', en: '02 · 15 three-hinged riveted steel portals & exposed pin-hinges (Bernhard)' },
  { key: 'templeFront', es: '03 · Frontón poligonal AEG, pilones de esquina estriados y gran vidriera Huttenstraße', en: '03 · Polygonal AEG pediment, ribbed battered corner pylons & Huttenstraße glazing' },
  { key: 'envelope', es: '04 · Paños de vidrio inclinados Berlichingenstraße, linterna cenital y nave anexa', en: '04 · Inclined Berlichingenstraße glass bays, roof lantern & 2-storey side annex' },
  { key: 'cranesTurbines', es: '05 · Interior industrial: puentes grúa de 50 t, carriles y turbinas de vapor AEG', en: '05 · Industrial interior: twin 50-ton overhead cranes, runways & AEG steam turbines' },
];

export const AEG_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'aeg-hero',
    labelEs: 'Templo del trabajo industrial: esquina Huttenstraße y Berlichingenstraße (3/4)',
    labelEn: 'Temple of industrial labor: Huttenstraße & Berlichingenstraße corner (3/4)',
    pos: [118.0, 14.5, -56.0],
    lookAt: [38.0, 12.5, -8.5],
    detailEs: 'Obra fundacional de la arquitectura moderna industrial (Peter Behrens & Karl Bernhard, 1909): el gran frontón poligonal con el rótulo AEG, los pilones de hormigón estriado y la columnata de acero y vidrio hacia Berlichingenstraße.',
    detailEn: 'Foundational monument of modern industrial architecture (Peter Behrens & Karl Bernhard, 1909): monumental polygonal AEG temple pediment, horizontally grooved concrete corner piers and rhythmic steel-and-glass flank.',
  },
  {
    id: 'aeg-pediment',
    labelEs: 'Frontón poligonal AEG: identidad corporativa y pilones schinkelianos',
    labelEn: 'Polygonal AEG pediment: corporate identity & Schinkelian corner pylons',
    pos: [112.0, 11.5, -8.5],
    lookAt: [73.0, 14.0, -8.5],
    detailEs: 'Behrens reinterpreta el templo clásico griego en clave industrial: entre dos macizos pilones angulares ataludados con estrías metálicas se abre una inmensa vidriera poligonal coronada por el hexágono AEG.',
    detailEn: 'Behrens reimagines the classical temple for electrical industry: massive battered concrete corner pylons frame a soaring 20 m glass wall crowned by his iconic hexagonal AEG emblem.',
  },
  {
    id: 'aeg-hinges',
    labelEs: 'Tectónica pura: rótulas metálicas vistas en Berlichingenstraße (1,70 m)',
    labelEn: 'Pure tectonics: exposed cast-steel pin-hinge shoes along Berlichingenstraße (1.70 m)',
    pos: [52.0, 3.2, -37.0],
    lookAt: [12.0, 9.5, -21.5],
    detailEs: 'Uno de los detalles constructivos más celebrados del siglo XX: los 15 pórticos de acero se exhiben al exterior apoyados sobre auténticas rótulas de fundición visibles a nivel de acera, retranqueando el vidrio inclinado entre ellos.',
    detailEn: 'One of the 20th century’s most celebrated tectonic details: 15 exposed riveted steel portal piers rest openly on visible cast-steel pin-hinges at sidewalk level between recessed inclined glass bays.',
  },
  {
    id: 'aeg-interior',
    labelEs: 'Gran Nave de Turbinas: luz cenital, 15 arcos triarticulados y puentes grúa',
    labelEn: 'Great Turbine Hall: zenithal daylight, 15 three-hinged arches & 50 t cranes',
    pos: [-46.0, 5.5, -8.5],
    lookAt: [56.0, 12.0, -8.5],
    detailEs: 'Una catedral industrial de 127 × 25,6 m totalmente libre de columnas: quince pórticos triarticulados de 25 m de altura sostienen dos puentes grúa de 50 toneladas sobre las líneas de montaje de turbinas.',
    detailEn: 'A 127 × 25.6 m column-free cathedral of steel and daylight: fifteen 25 m high three-hinged portal arches carry twin 50-ton overhead bridge cranes above steam-turbine generator assemblies.',
  },
  {
    id: 'aeg-crane',
    labelEs: 'Puente grúa de 50 toneladas y vigas carril bajo la linterna cenital',
    labelEn: '50-ton overhead bridge crane & runway girders beneath the roof lantern',
    pos: [24.0, 13.8, -14.0],
    lookAt: [-16.0, 12.5, -6.5],
    detailEs: 'Desde el nivel de las vigas carril metálicas (+14,5 m) se aprecia la nitidez del entramado de cubierta, la linterna acristalada continua y los grandes estatores de turbinas en planta baja.',
    detailEn: 'From the elevated steel crane runway (+14.5 m), view the riveted polygonal roof trusses, continuous glazed ridge lantern, and monumental steam-turbine stators on the assembly floor below.',
  },
  {
    id: 'aeg-annex',
    labelEs: 'Nave lateral de dos plantas y cuatro lucernarios sobre el patio industrial',
    labelEn: 'Two-storey side annex & four glazed monitors facing the factory yard',
    pos: [52.0, 22.0, 52.0],
    lookAt: [4.0, 11.0, 4.0],
    detailEs: 'Adosada al costado sur de la gran nave, el ala auxiliar de dos niveles con cuatro linternas metálicas de cubierta aloja talleres secundarios y galería de montaje en conexión directa.',
    detailEn: 'Hugging the South flank of the main hall, the two-storey flat-roofed annex with four raised glazed roof monitors houses auxiliary assembly bays linked straight into the main nave.',
  },
  {
    id: 'aeg-aerial',
    labelEs: 'Vista aérea real · Berlín-Moabit: complejo AEG alineado a 0,00°',
    labelEn: 'Real Aerial · Berlin-Moabit: AEG Turbine Hall locked at 0.00°',
    pos: [122.0, 118.0, -108.0],
    lookAt: [12.0, 8.0, -4.0],
    detailEs: 'Ortofoto 2K real alineada a 0,00° con 227 edificios de Berlín-Moabit: la nave de 127,5 m de Behrens, su linterna longitudinal y los 4 lucernarios anexos encajados en la esquina de Huttenstraße.',
    detailEn: 'Real 2K Berlin-Moabit orthophoto locked at 0.00° with 227 GIS buildings: Behrens’s 127.5 m turbine hall, continuous skylight lantern and four annex monitors anchored on Huttenstraße.',
  },
];

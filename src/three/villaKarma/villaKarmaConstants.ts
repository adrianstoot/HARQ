import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Villa Karma (Clarens-Montreux, 171 Rue du Lac, Lake Geneva, Switzerland, 1903–1912)
 * Architects: Adolf Loos & Hugo Ehrlich · Coordinates: 46.445600° N, 6.878404° E · Locked 0.00° (`rotDeg = -78.32°`)
 *
 * Orientation locked 1:1 to real Clarens aerial orthophoto:
 *   +Z = West / Lake Geneva shoreline (circular lawn, seawall, endless shimmering Lac Léman & Savoy Alps!)
 *   -Z = East / Rue du Lac arrival forecourt (monumental tetrastyle Doric entrance portico!)
 *   +X = South / Montreux flank (twin cylindrical corner turrets + Hugo Ehrlich sunken reflecting-pool walled garden!)
 *   -X = North / Vevey flank (semicircular-ended garden pavilion & arrival driveway turnaround!)
 */
export const VILLA_W = 19.8;     // X ∈ [-9.9, +9.9]
export const VILLA_D = 15.6;     // Z ∈ [-7.8, +7.8]
export const PY = 0.85;          // Jura limestone stepped plinth datum
export const VILLA_H = 10.6;     // Main cornice height above plinth
export const WALL_T = 0.44;      // Massive white-rendered masonry perimeter wall thickness
export const TURRET_R = 2.35;    // Iconic cylindrical South corner turrets

export const VILLA_KARMA_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Península de Clarens (44 edificios GIS), Lago Lemán infinito y Alpes', en: '01 · Clarens peninsula (44 GIS buildings), endless Lake Geneva & Savoy Alps' },
  { key: 'terraces', es: '02 · Zócalo de caliza, jardín de estanque sur, pérgola norte y embarcadero', en: '02 · Jura limestone plinth, south reflecting-pool court, north pergola & pier' },
  { key: 'exteriorShell', es: '03 · Cubo blanco desornamentado (19,8×15,6 m), torreones y remate de cobre', en: '03 · Austere white stucco shell (19.8×15.6 m), corner turrets & copper trim' },
  { key: 'doricPortico', es: '04 · Pórtico tetrástilo dórico (Rue du Lac) y loggia acristalada al lago', en: '04 · Tetrastyle Doric portico (Rue du Lac) & glazed lakeside loggia' },
  { key: 'ovalFoyer', es: '05 · Vestíbulo ovalado en mármol ocre, damero y bóveda de mosaico de oro', en: '05 · Double-height oval foyer in ochre marble, checkerboard & gold mosaic vault' },
  { key: 'salons', es: '06 · Salón de música artesonado en roble oscuro y biblioteca de caoba', en: '06 · Coffered dark-oak music salon & varnished mahogany library' },
  { key: 'marbleBath', es: '07 · Baños monocromos de mármol Negro Belga y Blanco Carrara (planta alta)', en: '07 · Monochrome Black Belgian & White Carrara marble bathrooms (upper floor)' },
];

export const VILLA_KARMA_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'lakeside-exterior',
    labelEs: 'Alzado al Lago Lemán: cubo blanco, torreones cilíndricos y estanque (3/4)',
    labelEn: 'Lake Geneva elevation: austere white cube, corner turrets & reflecting pool (3/4)',
    pos: [31.5, 13.0, 35.5],
    lookAt: [3.5, 4.8, 0.5],
    detailEs: '«La casa no tiene nada que contar al exterior; toda su riqueza debe manifestarse dentro»: volúmenes blancos despojados, torreones cilíndricos en la fachada sur y jardín de estanque frente al Lago Lemán.',
    detailEn: '“The house need tell nothing to the exterior; all its wealth must reveal itself inside”: stark white plastered planes, twin circular South turrets and walled reflecting pool above Lake Geneva.',
  },
  {
    id: 'doric-portico',
    labelEs: 'Pórtico tetrástilo dórico de entrada (Rue du Lac, tensión clásico-moderna)',
    labelEn: 'Tetrastyle Doric entrance portico (Rue du Lac, classical-modern tension)',
    pos: [-11.5, 4.4, -22.5],
    lookAt: [0.0, 4.6, -8.5],
    detailEs: 'Cuatro columnas dóricas en piedra caliza del Jura sostienen un arquitrabe puro sin ornamento frente a la Rue du Lac, enunciando el orden tectónico clásico frente a la Secesión vienesa.',
    detailEn: 'Four tapered Jura limestone Doric columns carry a crisp unornamented entablature facing Rue du Lac, asserting timeless classical tectonics against fin-de-siècle Secession ornament.',
  },
  {
    id: 'oval-foyer',
    labelEs: 'Vestíbulo ovalado: mármol ocre, damero y cúpula de mosaico dorado',
    labelEn: 'Oval entrance foyer: ochre marble, checkerboard & gilded gold-mosaic vault',
    pos: [0.0, 2.20, -7.2],
    lookAt: [0.0, 3.05, -0.5],
    detailEs: 'Corazón teatral de la Teoría del Revestimiento (Verkleidungstheorie): tras el cubo silencioso se revela una rotonda elíptica revestida de mármol ocre bajo bóveda de teselas de oro.',
    detailEn: 'Theatrical climax of Loos’s Cladding Theory: stepping through the austere white shell opens an elliptical hall lined in ochre-veined marble beneath a luminous gold-mosaic vault.',
  },
  {
    id: 'oak-salon',
    labelEs: 'Salón de música y biblioteca: artesonado en roble oscuro, caoba y lago',
    labelEn: 'Music salon & library: coffered dark oak ceiling, mahogany & Lake Geneva view',
    pos: [-6.4, 2.65, 2.2],
    lookAt: [1.5, 2.65, 5.6],
    detailEs: 'Calidez doméstica burguesa según Loos: vigas artesonadas de roble oscuro, zócalos de caoba bruñida, hogar de mármol y ventanales panorámicos abiertos al espejo del Lago Lemán.',
    detailEn: 'Domestic comfort central to Loos’s theory: deeply coffered dark-oak ceiling beams, polished mahogany wainscoting, marble hearth and wide glazed openings toward Lake Geneva.',
  },
  {
    id: 'black-marble-bath',
    labelEs: 'El célebre baño en mármol Negro Belga (obra maestra del revestimiento)',
    labelEn: 'The celebrated Black Belgian Marble bathroom (cladding masterpiece)',
    pos: [7.9, 6.75, -1.5],
    lookAt: [5.5, 5.85, -5.8],
    detailEs: 'Una de las estancias más audaces de 1904: suelos, muros y bañera monolítica excavados en mármol negro belga veteado de blanco reflejando la luz sobre latón cepillado.',
    detailEn: 'One of 1904’s boldest interior spaces: floor, walls and sunken monolithic tub carved in gleaming white-veined black Belgian marble accented by warm brushed brass.',
  },
  {
    id: 'lakeside-terraces',
    labelEs: 'Pradera circular al Lago Lemán, estanque sur y reflejos alpinos',
    labelEn: 'Circular Lake Geneva lawn, walled reflecting pool & Alpine reflections',
    pos: [-24.0, 9.2, 34.0],
    lookAt: [2.0, 4.4, 1.0],
    detailEs: 'Implantación exacta sobre la península real de Clarens: la terraza escalonada desciende hacia la pradera circular y el malecón de piedra sobre las aguas verde esmeralda del Lago Lemán.',
    detailEn: 'Exact surveyed siting on the Clarens peninsula: stepped limestone terraces descend smoothly to the circular lakeside lawn and stone seawall above Lake Geneva’s emerald waters.',
  },
  {
    id: 'aerial-roof',
    labelEs: 'Vista aérea real · Clarens, Lago Lemán (44 edificios GIS y ortofoto 2K)',
    labelEn: 'Real Aerial · Clarens, Lake Geneva (44 Swiss GIS buildings & 2K orthophoto)',
    pos: [-52.0, 58.0, -56.0],
    lookAt: [2.0, 2.0, 22.0],
    detailEs: 'Ortofoto 2K real alineada a 0,00°: cubiertas planas con reborde de cobre, estanque rectangular de Hugo Ehrlich, pérgola norte, Rue du Lac y el Lago Lemán hacia los Alpes de Saboya.',
    detailEn: '0.00°-aligned 2K aerial orthophoto: copper-trimmed flat roof terraces, Hugo Ehrlich’s walled reflecting pool, north garden wing, Rue du Lac and endless Lake Geneva toward the Savoy Alps.',
  },
];

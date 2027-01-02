import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Monadnock Building — 53 W. Jackson Blvd, Chicago Loop (1889–1891 Burnham & Root / 1893 Holabird & Roche)
 * Coordinates: 41.877539° N, -87.629552° W · Locked 0.00° (`rotDeg = -89.00°`)
 *
 * Orientation locked 1:1 to real Chicago Loop aerial orthophoto:
 *   X ∈ [-60.5, +60.5] (121 m full historic block: North Burnham & Root load-bearing brick [-60.5..0] + South addition [0..+60.5])
 *   Z ∈ [-10.2, +10.2] (20.4 m width: -Z = S. Dearborn Street · +Z = S. Federal Street)
 *   -X = W. Jackson Blvd & Federal Center Plaza · +X = W. Van Buren St & Chicago "L" Elevated Steel Viaduct!
 */
export const MON_L = 121.0;      // X ∈ [-60.5, +60.5]
export const MON_W = 20.4;       // Z ∈ [-10.2, +10.2]
export const MON_H = 65.5;       // 16 stories load-bearing brick skyscraper climax
export const BASE_H = 8.8;       // Battered 1.83 m (6 ft) thick load-bearing brick plinth
export const CROWN_Y = 59.5;     // Springing of outward-flaring Egyptian cavetto masonry parapet

export const MONADNOCK_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Chicago Loop (109 rascacielos GIS), ortofoto 2K y tren elevado «L»', en: '01 · Chicago Loop (109 GIS skyscrapers), 2K orthophoto & «L» elevated line' },
  { key: 'batteredBase', es: '02 · Zócalo en talud (muros portantes de ladrillo de 1,83 m / 6 pies)', en: '02 · Battered load-bearing brick base (1.83 m / 6 ft wall thickness)' },
  { key: 'ironSkeleton', es: '03 · Esqueleto metálico interior de hierro y arriostramiento de viento', en: '03 · Internal cast/wrought-iron skeleton & diagonal wind bracing' },
  { key: 'masonryShaft', es: '04 · Fuste portante de 16 plantas en ladrillo marrón-púrpura y chaflanes', en: '04 · 16-story dark purple-brown pressed-brick shaft & chamfered corners' },
  { key: 'bayWindows', es: '05 · Miradores ondulantes verticales (bay-windows) y ventanas Chicago', en: '05 · Rhythmic projecting vertical oriel bay windows & Chicago windows' },
  { key: 'cavettoCrown', es: '06 · Remate superior acampanado en gola egipcia (cavetto · +65,5 m)', en: '06 · Outward-flaring Egyptian cavetto masonry parapet crown (+65.5 m)' },
  { key: 'lobbyInterior', es: '07 · Pasaje comercial Monadnock: mosaico, caoba y escaleras de fundición', en: '07 · Monadnock Arcade lobby: marble mosaic, mahogany & cast-iron stairs' },
];

export const MONADNOCK_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'corner-dearborn',
    labelEs: 'Esquina Dearborn & Jackson: el gran monolito de ladrillo (3/4)',
    labelEn: 'Dearborn & Jackson corner: the monumental brick monolith (3/4)',
    pos: [-98.0, 32.0, -44.0],
    lookAt: [-16.0, 32.0, 0.0],
    detailEs: 'El rascacielos portante de ladrillo más alto jamás construido (16 plantas, 65,5 m): despojado de ornamento historicista, su base en talud, esquinas achaflanadas y miradores verticales inauguran la abstracción moderna.',
    detailEn: 'Tallest load-bearing brick skyscraper ever erected (16 stories, 65.5 m): stripped of historicist ornament, its battered plinth, chamfered corners and undulating bays forge monumental modern abstraction.',
  },
  {
    id: 'battered-base',
    labelEs: 'Zócalo en talud y muros portantes de 1,83 m de espesor (1,70 m)',
    labelEn: 'Battered masonry base & 1.83 m (6 ft) thick load-bearing walls (1.70 m)',
    pos: [-74.0, 3.4, -22.5],
    lookAt: [-52.0, 5.5, -5.0],
    detailEs: 'Para resistir el peso propio de 16 pisos sin estructura metálica en fachada, los muros de ladrillo prensado alcanzan 1,83 metros de espesor en planta baja y se estrechan suavemente en talud al subir.',
    detailEn: 'Carrying the dead weight of 16 masonry stories without an outer steel skeleton required 6-foot-thick brick walls at sidewalk level tapering smoothly inward up the battered plinth.',
  },
  {
    id: 'bay-windows',
    labelEs: 'Ritmo ondulante de miradores verticales (bay-windows · Dearborn St)',
    labelEn: 'Rhythmic projecting vertical oriel bay windows along Dearborn St',
    pos: [-36.0, 34.0, -28.0],
    lookAt: [4.0, 34.0, -8.0],
    detailEs: 'John Wellborn Root sustituye las pilastras clásicas por diez hileras verticales de miradores salientes sostenidos sobre ménsulas ocultas de acero que bañan de luz natural las oficinas del Loop.',
    detailEn: 'John Wellborn Root replaces classical pilasters with ten continuous vertical rows of projecting oriel bays carried on hidden steel brackets, flooding the deep Loop floorplates with daylight.',
  },
  {
    id: 'cavetto-crown',
    labelEs: 'Remate egipcio en gola acampanada (cavetto · +65,5 m)',
    labelEn: 'Sculptural Egyptian cavetto flaring brick parapet (+65.5 m)',
    pos: [-86.0, 68.0, -34.0],
    lookAt: [-34.0, 59.0, 0.0],
    detailEs: 'En lugar de añadir una cornisa renacentista sobrepuesta, el propio muro de ladrillo oscuro se curva hacia afuera en el piso 16 evocando el perfil escultórico de los pilonos egipcios.',
    detailEn: 'Rejecting tacked-on Renaissance cornices, the pressed dark brick wall itself flares seamlessly outward at the 16th story in a pure sculptural Egyptian cavetto profile.',
  },
  {
    id: 'arcade-lobby',
    labelEs: 'Galería interior del Monadnock: mosaico de mármol, caoba y fundición',
    labelEn: 'Monadnock Arcade lobby: marble mosaic, mahogany & cast-iron stairs',
    pos: [-46.0, 2.35, 0.0],
    lookAt: [12.0, 2.55, 0.0],
    detailEs: 'Un pasaje comercial luminoso recorre longitudinalmente los 120 metros del bloque en planta baja con pavimento de mosaico, escaparates en caoba barnizada y escaleras ornamentales de hierro fundido.',
    detailEn: 'A luminous 120-meter interior arcade runs straight through the ground floor lined with marble mosaic floors, varnished mahogany shopfronts and cast-iron open staircases.',
  },
  {
    id: 'dearborn-canyon',
    labelEs: 'Cañón urbano de Van Buren St y viaducto del tren elevado «L»',
    labelEn: 'Van Buren Street urban canyon & Chicago «L» elevated steel trestle',
    pos: [82.0, 18.0, -28.0],
    lookAt: [28.0, 24.0, -2.0],
    detailEs: 'Junto al tren elevado del Chicago Loop en Van Buren Street, la ampliación sur de Holabird & Roche (1893) en acero completó el bloque mostrando en un solo edificio el salto técnico al rascacielos moderno.',
    detailEn: 'Beside the Chicago Loop elevated “L” tracks on Van Buren Street, Holabird & Roche’s 1893 steel-frame south half joined Burnham & Root’s masonry monolith—embodying the exact dawn of the modern skyscraper.',
  },
  {
    id: 'aerial-loop',
    labelEs: 'Vista aérea real · Chicago Loop (109 rascacielos GIS y ortofoto 2K)',
    labelEn: 'Real Aerial · Chicago Loop (109 GIS skyscrapers & 2K orthophoto)',
    pos: [-110.0, 118.0, -96.0],
    lookAt: [0.0, 28.0, 0.0],
    detailEs: 'Lectura íntegra de la pastilla de 121 × 20,4 m enclavada entre el Fisher Building, Federal Center y el viaducto «L»; activa «Despiece» para revelar el esqueleto metálico interior.',
    detailEn: 'Complete urban reading of the 121 × 20.4 m Loop slab framed by the Fisher Building, Federal Center and the “L” viaduct; toggle Exploded View to reveal the concealed internal iron frame.',
  },
];

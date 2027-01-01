import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Goetsch-Winckler House (Usonian In-Line Prototype)
 * Architect: Frank Lloyd Wright · 1939–1940 · 2410 Hulett Rd, Okemos, Michigan (42.70806° N, -84.43917° W)
 */
export const USONIAN_MOD = 1.22; // Strict 4 × 4 ft Usonian planning module
export const LOW_Y = 2.68;       // Carport + Entrance Gallery + West Bedroom Wing roof soffit
export const HIGH_Y = 3.55;      // Living/Art Studio + Workspace soaring roof soffit (87 cm clerestory step!)
export const SLAB_TOP = 0.24;    // Cherokee Red radiant-heated concrete mat elevation

export const GOETSCH_WINCKLER_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Claro boscoso real de Okemos (Míchigan, 34 casas GIS) y camino de grava', en: '01 · Real wooded Okemos ravine (Michigan, 34 GIS homes) & gravel drive' },
  { key: 'slab', es: '02 · Losa radiante «Cherokee Red» (retícula modular 1,22 m) y lanai', en: '02 · Radiant «Cherokee Red» concrete mat (4 ft module) & garden lanai' },
  { key: 'brick', es: '03 · Núcleo de ladrillo común rojo: hogar encendido, chimenea y carport', en: '03 · Red common-brick core: glowing hearth chimney & carport windbreak' },
  { key: 'cypress', es: '04 · Muros sandwich de madera horizontal (tablas y listones rehundidos)', en: '04 · Horizontal board-and-batten redwood/cypress sandwich walls' },
  { key: 'roof', es: '05 · Cubierta plana escalonada (3 niveles de alero) y carport volado 6,2 m', en: '05 · Two-tier stepped flat roofs (3-step fascia) & 6.2 m cantilevered carport' },
  { key: 'glazing', es: '06 · Banda continua de lucernarios y puertas francesas de suelo a techo', en: '06 · Continuous clerestory ribbon & full-height South garden glass doors' },
  { key: 'interior', es: '07 · Salón-estudio de arte, mesa volada, caballete y techo modular', en: '07 · Living/art studio, cantilevered dining table, art easel & 4 ft ceiling' },
];

export const GOETSCH_WINCKLER_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Voladizo del carport (6,2 m) y acceso (vista 3/4 SE)',
    labelEn: '6.2 m cantilevered carport & approach (SE 3/4 view)',
    pos: [17.8, 3.6, 18.2],
    lookAt: [1.5, 2.0, -0.4],
    detailEs: 'Considerada por Frank Lloyd Wright su «pequeña casa favorita»: la cubierta plana del carport vuela más de 6 m sin pilar de esquina, comprimiendo la llegada antes de abrirse al salón-estudio.',
    detailEn: 'Called by Frank Lloyd Wright his “favorite small house”: the flat carport roof cantilevers over 6 m without a corner post, compressing arrival before expanding into the studio.',
  },
  {
    id: 'garden-glass',
    labelEs: 'Frente sur acristalado y terraza-lanai «Cherokee Red» hacia el bosque',
    labelEn: 'South floor-to-ceiling garden glazing & Cherokee-Red wooded lanai',
    pos: [-14.2, 2.8, -15.5],
    lookAt: [-1.5, 1.9, 0.0],
    detailEs: 'Puertas francesas de suelo a techo y la losa radiante rojo Cherokee que se prolonga hacia la pradera disuelven por completo la caja muraria tradicional.',
    detailEn: 'Floor-to-ceiling French doors and the Cherokee-Red concrete slab extending seamlessly into the Michigan woodland dissolve the enclosed traditional box.',
  },
  {
    id: 'living-studio',
    labelEs: 'Interior: salón-estudio, hogar vivo de ladrillo y mesa volada (1,70 m)',
    labelEn: 'Interior: living/art studio, flickering brick hearth & cantilevered table (1.70 m)',
    pos: [-5.8, 1.72, -1.6],
    lookAt: [0.8, 1.25, 0.2],
    detailEs: 'Vivienda-taller para las profesoras de arte Alma Goetsch y Kathrine Winckler: chimenea de ladrillo encendida, mesa comedor volada, sofá integrado, caballete y techo modulado en 1,22 m.',
    detailEn: 'Home and studio for MSU art professors Alma Goetsch & Kathrine Winckler: glowing red-brick hearth, cantilevered plywood table, built-in seating & 4 ft gridded ceiling.',
  },
  {
    id: 'clerestory',
    labelEs: 'Escalón de cubiertas (87 cm) y banda continua de lucernarios',
    labelEn: '87 cm stepped roof planes & continuous clerestory ribbon',
    pos: [2.4, 4.5, 12.0],
    lookAt: [-2.2, 2.9, -0.4],
    detailEs: 'El desfase de 87 cm entre la cubierta baja del carport/dormitorios y la alta del salón-estudio introduce una franja continua de luz rasante sobre el techo de madera.',
    detailEn: 'An 87 cm vertical step between the lower carport/bedroom roof and the high studio roof opens a continuous clerestory band washing the wood ceiling with daylight.',
  },
  {
    id: 'carport-detail',
    labelEs: 'Detalle tectónico: ladrillo rojo, listones horizontales y alero escalonado',
    labelEn: 'Tectonic detail: red brick pier, board-and-batten wood & stepped eave',
    pos: [9.8, 2.0, 7.8],
    lookAt: [3.2, 1.9, 1.0],
    detailEs: 'Los muros sandwich prefabricados de tablas horizontales de madera con listones rehundidos acentúan la horizontalidad orgánica en sintonía con la pradera de Míchigan.',
    detailEn: 'Prefabricated horizontal board-and-batten redwood/cypress sandwich walls with deep recessed shadow joints express Usonian horizontality at minimal cost.',
  },
  {
    id: 'bedroom-wing',
    labelEs: 'Ala lineal de dormitorios y fachada norte protegida',
    labelEn: 'Linear bedroom wing & sheltered North approach elevation',
    pos: [-18.8, 3.2, 10.2],
    lookAt: [-6.0, 1.9, 0.4],
    detailEs: 'Planta lineal «in-line»: dos dormitorios compactos con armarios integrados y baño compartido se alinean al oeste protegidos por muros ciegos de madera y lucernarios altos.',
    detailEn: 'Pure Usonian “in-line” plan: two compact bedrooms and shared bath align to the west behind sheltering horizontal timber walls topped by privacy clerestory glass.',
  },
  {
    id: 'plan-usonian',
    labelEs: 'Vista aérea real · Okemos, Míchigan (claro boscoso y eje lineal)',
    labelEn: 'Real Aerial · Okemos, Michigan (wooded ravine clearing & in-line axis)',
    pos: [22, 42, 46],
    lookAt: [-1.0, 1.5, 0.0],
    detailEs: 'Emplazamiento real en 2410 Hulett Rd (Okemos, Míchigan) sobre ortofoto 2K alineada: carport volado → núcleo de ladrillo → salón-estudio con lanai → dormitorios.',
    detailEn: 'Exact surveyed siting at 2410 Hulett Rd (Okemos, Michigan) over aligned 2K orthophoto: cantilevered carport → brick hearth core → glass studio & lanai → bedroom wing.',
  },
];

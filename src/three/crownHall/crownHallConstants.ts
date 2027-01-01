import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact HABS IL-1105 Surveyed Metric Constants for S. R. Crown Hall (IIT Chicago, 1950–1956)
 * Ludwig Mies van der Rohe · 3360 S. State Street, Chicago, IL (41.83318° N, 87.62728° W)
 */
export const MOD = 3.048;        // 10 ft planning module
export const L = 22 * MOD;       // 67.056 m (220 ft, East–West X)
export const W = 12 * MOD;       // 36.576 m (120 ft, North–South Z)
export const HALF_L = L / 2;     // 33.528 m
export const HALF_W = W / 2;     // 18.288 m
export const BASEMENT_Y = -1.55; // Semi-sunken lower workshop & gallery floor
export const MAIN_Y = 1.83;      // +6 ft elevated main Venetian terrazzo floor
export const TRANSOM_Y = 4.27;   // +6 ft + 8 ft sandblasted glass transom
export const CEIL_Y = 7.32;      // +6 ft + 18 ft seamless white acoustic ceiling
export const ROOF_Y = 7.64;      // Top of suspended flat roof deck
export const GIRDER_H = 1.905;   // 6 ft 3 in external welded steel plate girder depth
export const PORTAL_XS = [-27.432, -9.144, 9.144, 27.432] as const; // 60 ft spacing + 20 ft end cantilevers

export const TERRACE_Y = 0.92;
export const TERRACE_W = 22.4;        // Wide hovering slab extending past both middle portals (±11.2 m!)
export const TERRACE_D = 6.2;
export const TERRACE_Z = HALF_W + 5.75; // 24.038 m
export const LOWER_STAIR_W = 12.2;    // 4-bay wide lower travertine flight
export const UPPER_STAIR_W = 9.4;     // 3-bay wide upper travertine flight leading to twin double doors

// Twin real floor stairwell cutout rectangles (beside the ±12.8 m white-oak cores)
export const STAIRWELL_X = 12.8;
export const STAIRWELL_Z = -7.7;
export const STAIRWELL_W = 5.4;
export const STAIRWELL_D = 2.2;

export const CROWN_HALL_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Campus IIT real (46 edificios GIS/IFC), State St y línea "L"', en: '01 · Real IIT Campus (46 GIS/IFC buildings), State St & "L"' },
  { key: 'basement', es: '02 · Cimentación y semisótano iluminado', en: '02 · Foundation & daylight lower level' },
  { key: 'plinth', es: '03 · Plataforma terrazo espejo y escalinata travertino', en: '03 · Mirror terrazzo deck & floating travertine stair' },
  { key: 'portals', es: '04 · 4 Pórticos exteriores de acero (36,6 m)', en: '04 · 4 External steel plate-girder portals' },
  { key: 'roof', es: '05 · Cubierta suspendida, lucernario central y paneles solares', en: '05 · Suspended roof, skylight penthouse & solar arrays' },
  { key: 'curtainwall', es: '06 · Muro cortina, doble acceso inox y persianas venecianas', en: '06 · Curtain wall, twin stainless portals & Venetian blinds' },
  { key: 'interior', es: '07 · Núcleos de roble dorado (2,44 m) y Aula IIT', en: '07 · Honey oak cores (8 ft) & IIT Architecture Studio' },
];

export const CROWN_HALL_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'south-facade',
    labelEs: 'Fachada sur, meseta flotante y doble acceso inox',
    labelEn: 'South façade, floating terrace & twin stainless portals',
    pos: [18.5, 3.1, 45.5],
    lookAt: [0.0, 4.0, 12.0],
    detailEs: 'Acceso ceremonial elevado +1,83 m mediante dos vuelos de travertino blanco con contrahuella abierta y meseta flotante de 22,4 m con perfil perimetral negro y barandillas mínimas hacia los dos pares de puertas de acero inoxidable.',
    detailEn: 'Ceremonial approach raised +6 ft via twin open-riser pale travertine flights and a 22.4 m hovering terrace with dark steel fascia and minimal handrails leading to two pairs of brushed stainless doors.',
  },
  {
    id: 'portal-girder',
    labelEs: 'Pórtico exterior de acero (viga de 1,90 m · luz 36,6 m)',
    labelEn: 'External steel plate-girder portal (120 ft clear span)',
    pos: [22.5, 11.2, 26.0],
    lookAt: [9.14, 8.3, 10.0],
    detailEs: 'Cuatro grandes vigas armadas en I de 1,90 m de canto con rigidizadores soldados cada 3,05 m salvan 36,6 m sin pilares interiores; la cubierta cuelga limpia bajo sus alas inferiores.',
    detailEn: 'Four 6 ft 3 in deep welded plate girders with vertical web stiffeners every 10 ft span 120 ft column-free, suspending the flat roof deck underneath.',
  },
  {
    id: 'serrated-corner',
    labelEs: 'Esquina dentada miesiana, vidrio arenado y venecianas',
    labelEn: 'Miesian serrated steel corner, frosted lower glass & blinds',
    pos: [-40.5, 4.4, 24.8],
    lookAt: [-33.2, 4.5, 17.8],
    detailEs: 'Encuentro constructivo de perfiles laminados en L e I en esquina; vidrio inferior arenado (2,44 m) y vidrio superior transparente con persianas venecianas horizontales blancas en las crujías laterales.',
    detailEn: 'Compound nested steel corner assembly separating primary frame from curtain wall; sandblasted lower panes (8 ft) and crystal upper plate glass backed by crisp white Venetian blinds on the outer wings.',
  },
  {
    id: 'universal-hall',
    labelEs: 'Interior diáfano · Espacio Universal (1,70 m)',
    labelEn: 'Column-free Universal Space interior (eye level)',
    pos: [0.0, MAIN_Y + 1.70, 14.4],
    lookAt: [0.0, MAIN_Y + 1.95, -8.0],
    detailEs: 'Aula única de 2.450 m² y 5,49 m de altura libre bajo techo acústico blanco continuo: terrazo veneciano pulido a espejo con reflejos reales y núcleos de roble blanco dorado detenidos a 2,44 m.',
    detailEn: '26,400 sq ft clear-span studio hall under a seamless white acoustic ceiling: mirror-polished Venetian terrazzo with live reflections and freestanding 8 ft honey oak cores.',
  },
  {
    id: 'oak-cores',
    labelEs: 'Núcleos de roble dorado, hueco de escalera y Aula IIT',
    labelEn: 'Honey oak cores, open stairwell & IIT studio bays',
    pos: [-18.8, MAIN_Y + 2.0, 7.6],
    lookAt: [-12.2, MAIN_Y + 1.15, -4.5],
    detailEs: 'Núcleos simétricos en roble blanco cortado a cuartos junto a las escaleras abiertas de acero y travertino que atraviesan realmente el forjado hacia la galería y talleres del semisótano.',
    detailEn: 'Symmetrical quarter-sawn honey oak service cores beside real slab-cutout open steel-and-travertine stairs descending into the illuminated lower gallery and workshops.',
  },
  {
    id: 'cantilever-west',
    labelEs: 'Acceso principal · Doble puerta inox automática',
    labelEn: 'Main South portal · Twin auto-opening stainless doors',
    pos: [1.6, MAIN_Y + 1.50, HALF_W + 4.4],
    lookAt: [0.0, MAIN_Y + 1.65, HALF_W - 5.0],
    detailEs: 'Dos pares simétricos de puertas de acero inoxidable cepillado y vidrio flanqueando el parteluz central en I: al acercarte a menos de 5,8 m (o hacer clic) se abren automáticamente hacia el exterior con colisión física real.',
    detailEn: 'Two symmetrical pairs of brushed stainless-steel and glass doors flanking the central steel I-mullion: approaching within 5.8 m (or clicking) swings both pairs smoothly outward with physical walk collisions.',
  },
  {
    id: 'campus-context',
    labelEs: 'Vista aérea real Google Earth · Campus IIT (46 edificios GIS/IFC)',
    labelEn: 'Real Google Earth Aerial · IIT Campus (46 GIS/IFC buildings)',
    pos: [-72, 68, 108],
    lookAt: [18, 4.0, -35],
    detailEs: '46 edificios reales extraídos de OpenStreetMap y City of Chicago Open Data sobre ortofoto 2K (620×620 m): Rowe Village abovedado de Helmut Jahn, Galvin Library con lucernarios lineales, Siegel, Tech North/Center/South, Galvin Tower (21 plantas), Exelon Tube (OMA) y viaducto CTA Green Line.',
    detailEn: '46 real surveyed buildings from OSM & City of Chicago Open Data atop a georeferenced 2K Chicago orthophoto (620×620 m): Helmut Jahn vaulted Rowe Village, Galvin Library roof monitors, Siegel, Tech North/South, 21-story Galvin Tower, OMA Exelon Tube & CTA Green Line.',
  },
];

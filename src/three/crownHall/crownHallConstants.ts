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
export const TERRACE_W = 14.4;
export const TERRACE_D = 6.8;
export const TERRACE_Z = HALF_W + 6.0; // 24.288 m

// Twin real floor stairwell cutout rectangles (beside the ±12.8 m white-oak cores)
export const STAIRWELL_X = 12.8;
export const STAIRWELL_Z = -7.7;
export const STAIRWELL_W = 5.4;
export const STAIRWELL_D = 2.2;

export const CROWN_HALL_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Campus IIT, State St y viaducto "L"', en: '01 · IIT Campus, State St & "L" viaduct' },
  { key: 'basement', es: '02 · Cimentación y semisótano iluminado', en: '02 · Foundation & daylight lower level' },
  { key: 'plinth', es: '03 · Plataforma terrazo espejo y escalinata travertino', en: '03 · Mirror terrazzo deck & floating travertine stair' },
  { key: 'portals', es: '04 · 4 Pórticos exteriores de acero (36,6 m)', en: '04 · 4 External steel plate-girder portals' },
  { key: 'roof', es: '05 · Cubierta suspendida y techo acústico continuo', en: '05 · Suspended roof & seamless acoustic ceiling' },
  { key: 'curtainwall', es: '06 · Muro cortina modular y esquinas dentadas', en: '06 · Modular curtain wall & serrated corners' },
  { key: 'interior', es: '07 · Núcleos de roble dorado (2,44 m) y Aula IIT', en: '07 · Honey oak cores (8 ft) & IIT Architecture Studio' },
];

export const CROWN_HALL_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'south-facade',
    labelEs: 'Fachada sur y escalinata flotante de travertino',
    labelEn: 'South façade & floating travertine stair',
    pos: [32.0, 4.6, 51.0],
    lookAt: [-2.0, 4.1, 2.0],
    detailEs: 'Acceso ceremonial elevado +1,83 m sobre la plaza de hormigón y el prado del campus mediante dos tramos flotantes y meseta monolítica de travertino romano en herencia directa de Schinkel.',
    detailEn: 'Ceremonial approach raised +6 ft above concrete forecourt & lawn via twin floating travertine flights and a hovering monolithic intermediate terrace.',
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
    labelEs: 'Esquina dentada miesiana y doble vidrio',
    labelEn: 'Miesian serrated steel corner & dual glazing',
    pos: [-40.5, 4.4, 24.8],
    lookAt: [-33.2, 4.5, 17.8],
    detailEs: 'Encuentro constructivo de perfiles laminados en L e I en esquina; vidrio inferior arenado en cara interior (exterior especular) y vidrio superior transparente reflejando cielo y arbolado.',
    detailEn: 'Compound nested steel corner assembly separating primary frame from curtain wall; interior-sandblasted lower panes (8 ft) and crystal upper plate glass mirror sky and trees.',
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
    labelEs: 'Voladizo lateral de 6,10 m (20 ft)',
    labelEn: '20 ft (6.10 m) lateral roof & floor cantilever',
    pos: [-46.0, 8.2, -13.5],
    lookAt: [-31.0, 5.1, 0.0],
    detailEs: 'Más allá del primer y cuarto pórtico de acero, tanto el forjado como la cubierta vuelan 6,10 m en los extremos este y oeste, equilibrando los momentos flectores de la estructura.',
    detailEn: 'Beyond the outer steel portals, both roof and floor slabs cantilever 20 ft east and west, balancing bending moments and expressing structural lightness.',
  },
  {
    id: 'campus-context',
    labelEs: 'Emplazamiento Campus IIT, State St y línea "L"',
    labelEn: 'IIT Campus context, State St & CTA "L" viaduct',
    pos: [-58, 34, 78],
    lookAt: [24, 4.5, -4],
    detailEs: '3360 S. State Street (Chicago): pradera arbolada de Alfred Caldwell, pabellones miesianos vecinos (Siegel, Perlstein, Alumni), South State Street y el viaducto elevado CTA Green Line.',
    detailEn: '3360 S. State Street, Chicago: Alfred Caldwell mature Chicago tree groves, articulated neighboring Mies halls (Siegel, Perlstein, Alumni), South State Street and the elevated CTA Green Line viaduct.',
  },
];

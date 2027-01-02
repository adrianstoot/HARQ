import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Walter Gropius — Sede de la Bauhaus en Dessau (1925–1926, UNESCO World Heritage)
 * Gropiusallee 38, 06846 Dessau-Roßlau, Germany · 51.839306° N, 12.227360° E
 *
 * Exact Surveyed Pinwheel Coordinates locked 0.00° to `bauhaus_dessau_ortho_2k.webp` (`rotDeg = -68.39°`):
 *  - Workshop Wing (*Werkstattgebäude*): `X ∈ [-12.0, +35.0]`, `Z ∈ [-3.0, +18.0]` (`47 × 21 m`, H = `13.4 m`, 3-story curtain wall!)
 *  - Entrance Hall & Grand Staircase: `X ∈ [-12.0, +8.0]`, `Z ∈ [-17.0, -3.0]` (`20 × 14 m`, H = `13.4 m`)
 *  - Administration Bridge (*Brücke*): `X ∈ [-36.0, -12.0]`, `Z ∈ [-17.0, -4.0]` (`24 × 13 m`, clear road below `Y = 0..4.8 m`, bridge `Y = 4.8..13.0 m`)
 *  - Vocational School (*Berufsschule*): `X ∈ [-55.0, -36.0]`, `Z ∈ [-17.0, +25.0]` (`19 × 42 m`, H = `13.0 m`, 3-story ribbon windows!)
 *  - Auditorium & Canteen (*Festsaal / Mensa*): `X ∈ [-10.0, +8.0]`, `Z ∈ [-38.0, -17.0]` (`18 × 21 m`, H = `5.4 m`)
 *  - Studio Dormitory Tower (*Prellerhaus / Atelierhaus*): `X ∈ [-12.0, +6.0]`, `Z ∈ [-52.0, -38.0]` (`18 × 14 m`, H = `20.6 m`, 6 stories + 28 cantilevered balconies!)
 */
export const WORK_X_MIN = -12.0;
export const WORK_X_MAX = 35.0;
export const WORK_Z_MIN = -3.0;
export const WORK_Z_MAX = 18.0;
export const WORK_H = 13.4;

export const BRIDGE_X_MIN = -36.0;
export const BRIDGE_X_MAX = -12.0;
export const BRIDGE_Z_MIN = -17.0;
export const BRIDGE_Z_MAX = -4.0;
export const BRIDGE_CLEAR_Y = 4.8;
export const BRIDGE_TOP_Y = 13.0;

export const SCHOOL_X_MIN = -55.0;
export const SCHOOL_X_MAX = -36.0;
export const SCHOOL_Z_MIN = -17.0;
export const SCHOOL_Z_MAX = 25.0;

export const HALL_X_MIN = -10.0;
export const HALL_X_MAX = 8.0;
export const HALL_Z_MIN = -38.0;
export const HALL_Z_MAX = -17.0;
export const HALL_H = 5.4;

export const PRELLER_X_MIN = -12.0;
export const PRELLER_X_MAX = 6.0;
export const PRELLER_Z_MIN = -52.0;
export const PRELLER_Z_MAX = -38.0;
export const PRELLER_H = 20.6;

export const BAUHAUS_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Entorno real Dessau · Gropiusallee (237 edificios GIS y ortofoto 2K)', en: '01 · Real Dessau Context · Gropiusallee (237 GIS buildings & 2K ortho)' },
  { key: 'workshop', es: '02 · Ala de Talleres: retícula de hormigón retranqueada, muro cortina y rótulo BAUHAUS', en: '02 · Workshop Wing: recessed concrete grid, 3-storey glass curtain wall & BAUHAUS lettering' },
  { key: 'bridgeSchool', es: '03 · Puente administrativo sobre Bauhausstraße y Ala de Escuela Profesional', en: '03 · Administration Bridge over Bauhausstraße & Vocational School Wing' },
  { key: 'festsaal', es: '04 · Festsaal, Escenario y Mensa: auditorio moderno y butacas tubulares Breuer', en: '04 · Festsaal, Stage & Mensa: modernist auditorium & Breuer tubular seats' },
  { key: 'prellerhaus', es: '05 · Torre Prellerhaus (Atelierhaus): 6 plantas y 28 balcones en voladizo', en: '05 · Prellerhaus Studio Tower (Atelierhaus): 6 storeys & 28 cantilevered balconies' },
  { key: 'interiors', es: '06 · Interiores Bauhaus: escalera principal, mesas de taller y luminarias Brandt', en: '06 · Bauhaus Interiors: grand staircase, studio workbenches & Brandt/Wagenfeld lamps' },
];

export const BAUHAUS_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'bauhaus-hero',
    labelEs: 'El molinete Bauhaus: muro cortina de talleres y tipografía (3/4)',
    labelEn: 'The Bauhaus pinwheel: glass workshop curtain wall & lettering (3/4)',
    pos: [54.0, 14.5, 48.0],
    lookAt: [4.0, 7.2, 4.0],
    detailEs: 'Manifiesto espacial del Movimiento Moderno (Walter Gropius, 1926 · UNESCO): el bloque de talleres envuelto en un muro cortina continuo de vidrio y acero, el rótulo vertical BAUHAUS de Herbert Bayer y la torre Prellerhaus al fondo.',
    detailEn: 'Spatial manifesto of Modernism (Walter Gropius, 1926 · UNESCO): the transparent steel-and-glass workshop curtain wall, Herbert Bayer’s iconic vertical BAUHAUS typography, and the Prellerhaus tower rising behind.',
  },
  {
    id: 'bauhaus-corner',
    labelEs: 'Esquina sin pilar: transparencia integral y forjados en voladizo',
    labelEn: 'Column-free glass corner: continuous curtain wall & recessed frame',
    pos: [49.0, 6.2, 29.0],
    lookAt: [24.0, 6.8, 12.0],
    detailEs: 'Al retranquear los pilares de hormigón armado dos metros hacia el interior, la piel de acero y vidrio dobla la esquina sin interrupción, revelando simultáneamente interior y exterior («transparencia fenomenal»).',
    detailEn: 'Recessing the concrete columns two meters inside lets the steel-and-glass curtain wall fold around corners uninterrupted, simultaneously revealing interior slabs, structure and sky.',
  },
  {
    id: 'bauhaus-bridge',
    labelEs: 'Puente administrativo sobre la Bauhausstraße: despacho de Gropius (1,70 m)',
    labelEn: 'Administration Bridge over Bauhausstraße: Gropius’s office (1.70 m)',
    pos: [-24.0, 2.2, 34.0],
    lookAt: [-24.0, 8.2, -10.0],
    detailEs: 'El puente de dos plantas salva la calzada pública uniendo la Escuela Profesional con los Talleres; justo en su centro flotante situó Walter Gropius la dirección de la escuela.',
    detailEn: 'The two-storey concrete bridge spans straight across the public street linking Vocational School and Workshops—housing Walter Gropius’s Director Office suspended at the heart of the complex.',
  },
  {
    id: 'bauhaus-prellerhaus',
    labelEs: 'Torre Prellerhaus (Atelierhaus): 28 balcones en voladizo y Festsaal',
    labelEn: 'Prellerhaus Studio Tower (Atelierhaus): 28 cantilevered balconies',
    pos: [35.0, 10.5, -52.0],
    lookAt: [-3.0, 10.2, -43.0],
    detailEs: 'Una de las fachadas más icónicas del siglo XX: seis niveles de estudios-vivienda para alumnos y jóvenes maestros articulados por balcones individuales de hormigón blanco volados sobre el césped.',
    detailEn: 'One of the 20th century’s most iconic elevations: six storeys of student studios articulated by rhythmic white-concrete cantilevered balconies projecting cleanly over the lawn.',
  },
  {
    id: 'bauhaus-studio',
    labelEs: 'Interior del Ala de Talleres: retícula, mesas y luminarias Bauhaus',
    labelEn: 'Inside the Workshop Wing: concrete grid, studio tables & globe lamps',
    pos: [1.5, 6.4, 11.4],
    lookAt: [30.0, 6.2, 14.2],
    detailEs: 'Planta libre industrial bañada de luz por tres costados gracias al muro cortina perimetral, equipada con bancos de taller de madera, pilares retranqueados y globos de vidrio opalino.',
    detailEn: 'Daylit free-plan workshop bathed on three sides by the perimeter glass curtain wall, fitted with timber studio workbenches, recessed concrete piers and opaline Bauhaus globe fixtures.',
  },
  {
    id: 'bauhaus-festsaal',
    labelEs: 'Festsaal y Mensa: auditorio moderno, escenario y butacas Breuer',
    labelEn: 'Festsaal & Mensa: modernist auditorium, stage & Breuer tubular seating',
    pos: [-1.0, 2.7, -20.5],
    lookAt: [-1.0, 2.4, -35.5],
    detailEs: 'El corazón social de la Bauhaus: el escenario elevado conecta el aula magna con el comedor, amueblado con las célebres filas de butacas plegables de tubo de acero cromado diseñadas por Marcel Breuer.',
    detailEn: 'The social heart of the Bauhaus: an elevated two-sided stage unites auditorium and canteen, furnished with rows of Marcel Breuer’s chrome tubular-steel folding seats.',
  },
  {
    id: 'bauhaus-aerial',
    labelEs: 'Vista aérea real · Dessau: composición en aspa a 0,00° (UNESCO)',
    labelEn: 'Real Aerial · Dessau: centrifugal pinwheel locked at 0.00° (UNESCO)',
    pos: [94.0, 112.0, 92.0],
    lookAt: [-10.0, 6.0, -10.0],
    detailEs: 'Ortofoto 2K real alineada a 0,00° con 237 edificios de Dessau: las cinco piezas funcionales del molinete de Gropius desplegadas sin fachada principal única sobre Gropiusallee.',
    detailEn: 'Real 2K Dessau orthophoto locked at 0.00° with 237 GIS buildings: all five functional wings of Gropius’s centrifugal pinwheel hovering cleanly over Gropiusallee.',
  },
];

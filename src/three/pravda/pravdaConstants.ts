import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants for the Leningradskaya Pravda Building (Vesnin Brothers, 1924)
 * Aleksandr, Viktor & Leonid Vesnin · Strastnaya / Pushkinskaya Square, Moscow (55.76535° N, 37.60545° E)
 */
export const TOWER_W = 6.0;    // Exact 6.0 × 6.0 m (36 m²) corner infill plot!
export const HALF = TOWER_W / 2;
export const FL_H = 3.55;
export const FLOORS = 6;
export const ROOF_Y = FLOORS * FL_H; // 21.30 m main slab + 3.4 m open gantry + 10.4 m lattice radio mast

export const PRAVDA_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Plaza Strastnaya/Pushkinskaya real (49 edificios GIS y tranvía)', en: '01 · Real Strastnaya/Pushkinskaya Sq (49 Moscow GIS buildings & tram)' },
  { key: 'structure', es: '02 · Esqueleto metálico visto 6 × 6 m (6 plantas y balcones)', en: '02 · 6 × 6 m exposed steel skeleton (6 stories & balconies)' },
  { key: 'elevator', es: '03 · Torre acristalada con ascensor panorámico animado y escalera', en: '03 · External glazed lift shaft (animated cab) & open stair' },
  { key: 'envelope', es: '04 · Carpintería industrial, vidrio continuo y quiosco', en: '04 · Industrial steel-sash glazing & corner newsstand' },
  { key: 'interior', es: '05 · Programa vertical: quiosco, hemeroteca y redacción', en: '05 · Vertical program: kiosk, library & editorial newsrooms' },
  { key: 'media', es: '06 · Rótulo «ЛЕНИНГРАДСКАЯ ПРАВДА», reloj vivo y tablón giratorio', en: '06 · «ЛЕНИНГРАДСКАЯ ПРАВДА» sign, live clock & rotating board' },
  { key: 'crown', es: '07 · Mástil de radio en celosía, reflector móvil y megafonía', en: '07 · Lattice radio mast, sweeping searchlight & loudspeakers' },
];

export const PRAVDA_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Torre-máquina constructivista 6 × 6 m (vista 3/4)',
    labelEn: '6 × 6 m Constructivist media micro-tower (3/4 view)',
    pos: [39.0, 17.5, 43.5],
    lookAt: [-0.4, 15.8, 0.0],
    detailEs: 'En un solar mínimo de 6 × 6 metros en la Plaza Strastnaya, los hermanos Vesnin condensan quiosco, hemeroteca, redacción, ascensor panorámico, reloj, reflector y torre de radio en un manifiesto tectónico.',
    detailEn: 'On a tiny 6 × 6 m Strastnaya Square corner plot, the Vesnin Brothers stack newsstand, library, editorial floors, live glass lift, clock, sweeping searchlight & radio mast.',
  },
  {
    id: 'kiosk',
    labelEs: 'Planta baja: quiosco de prensa y acceso (1,70 m)',
    labelEn: 'Ground floor: street newsstand & corner entry (1.70 m)',
    pos: [9.6, 1.85, 11.2],
    lookAt: [0.0, 3.8, 0.0],
    detailEs: 'La fachada de planta baja se abre directamente a la acera con marquesina metálica, vitrinas iluminadas de periódicos y acceso inmediato al ascensor acristalado.',
    detailEn: 'The street level engages Moscow pedestrians via a cantilevered steel awning, illuminated newspaper vitrines & direct access to the glass lift.',
  },
  {
    id: 'elevator',
    labelEs: 'Torre exterior acristalada del ascensor panorámico animado',
    labelEn: 'Externalized transparent elevator shaft & live cab',
    pos: [-14.2, 12.6, 12.2],
    lookAt: [-3.6, 12.5, 0.4],
    detailEs: 'Frente a la ocultación clásica de las instalaciones, el movimiento continuo de la cabina bermellón y sus guías metálicas se exhibe como fachada cinética hacia la plaza.',
    detailEn: 'Turning vertical transport into kinetic Constructivist facade, the glazed 24.8 m shaft exhibits the moving vermilion elevator carriage to Moscow’s square.',
  },
  {
    id: 'media-crown',
    labelEs: 'Coronación mediática: rótulo, reloj, reflector y antena',
    labelEn: 'Media crown: news signboard, live clock, searchlight & mast',
    pos: [17.5, 25.5, 20.0],
    lookAt: [-0.2, 23.0, 0.0],
    detailEs: 'Reloj circular público de 1,75 m, marquesina luminosa «ЛЕНИНГРАДСКАЯ ПРАВДА», reflector móvil orientable, cartel giratorio de agitación y celosía de radiotelegrafía.',
    detailEn: '1.75 m circular public clock, illuminated «ЛЕНИНГРАДСКАЯ ПРАВДА» signboard, sweeping sky searchlight, rotating agitprop bulletin & radio lattice mast.',
  },
  {
    id: 'newsroom',
    labelEs: 'Interior transparente: hemeroteca y salas de redacción',
    labelEn: 'Transparent interior: library shelves & editorial rooms',
    pos: [8.4, 9.6, 9.2],
    lookAt: [0.0, 9.0, 0.0],
    detailEs: 'Los cruces metálicos en diagonal y las mesas de redacción en roble iluminadas convierten los 6 pisos acristalados en un escaparate nocturno de la prensa moderna.',
    detailEn: 'Exposed steel X-bracing, press library shelves and warm oak editorial desks transform the 6-story glass prism into a luminous urban newspaper showcase.',
  },
  {
    id: 'street-corner',
    labelEs: 'Escala urbana frente a la Plaza Pushkinskaya y el tranvía',
    labelEn: 'Urban scale against Pushkinskaya Square & tramway',
    pos: [-19.5, 4.4, 32.0],
    lookAt: [0.5, 11.4, 2.0],
    detailEs: 'Contraste radical entre las manzanas históricas moscovitas de estuco y ladrillo y la ligereza industrial de acero, vidrio y comunicación de masas de 1924.',
    detailEn: 'Radical dialogue between historic Moscow neoclassical blocks and the lightweight 1924 Constructivist steel-and-glass telecommunications tower.',
  },
  {
    id: 'plan-corner',
    labelEs: 'Vista aérea real · Plaza Strastnaya / Pushkinskaya (49 edificios GIS)',
    labelEn: 'Real Aerial · Strastnaya / Pushkinskaya Square (49 Moscow GIS buildings)',
    pos: [56, 56, 62],
    lookAt: [0, 10, -8],
    detailEs: 'Emplazamiento real en el corazón de la Plaza Strastnaya/Pushkinskaya de Moscú (49 edificios GIS sobre ortofoto 2K): compacidad extrema de 36 m² multiplicados en seis plantas.',
    detailEn: 'Real central Moscow Strastnaya/Pushkinskaya Square siting (49 surveyed GIS buildings over 2K orthophoto): extreme 36 m² corner compactness rising 35 m high.',
  },
];

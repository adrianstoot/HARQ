import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Fondation Suisse / Pavillon Suisse — Cité Internationale Universitaire de Paris (1930–1933)
 * Architects: Le Corbusier & Pierre Jeanneret
 * Site: 7K Boulevard Jourdan, Paris 14e (48.818152° N, 2.342196° E · Locked 0.00° to real 49 m slab!)
 */
export const SLAB_W = 49.0;
export const SLAB_D = 9.2;
export const PIL_H = 4.55;
export const TABLE_H = 0.85;
export const DECK_Y = PIL_H + TABLE_H; // 5.40 m cantilevered béton brut transfer table!
export const FL_H = 3.08;
export const FLOORS = 4;
export const SLAB_H = FLOORS * FL_H;   // 12.32 m
export const TOP_Y = DECK_Y + SLAB_H;  // 17.72 m rooftop solarium terrace
export const PAV_H = 4.25;             // Curved rubble-stone communal lounge height

export const PAVILLON_SUISSE_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Cité Universitaire de París (37 edificios GIS inc. Maison du Brésil)', en: '01 · Cité Universitaire Paris (37 GIS buildings incl. Maison du Brésil)' },
  { key: 'pilotis', es: '02 · 6 pilotes escultóricos (béton brut) y losa de transferencia', en: '02 · 6 sculptural béton brut pilotis & cantilevered transfer slab' },
  { key: 'stonePavilion', es: '03 · Volumen curvo de acceso en mampostería rústica (mur en moellons)', en: '03 · Curved ground-floor rubble-stone lounge (mur en moellons)' },
  { key: 'stairTower', es: '04 · Torre cilíndrica de escaleras y paños de pavés de vidrio Nevada', en: '04 · Cylindrical vertical stair drum & Nevada glass-brick strips' },
  { key: 'structure', es: '05 · Esqueleto metálico (49×9,2 m) y fachada norte de piedra reconstituida', en: '05 · 4-story steel frame (49×9.2 m) & reconstituted-stone north wall' },
  { key: 'curtainWall', es: '06 · Muro cortina continuo sur (pan de verre) y estores policromos', en: '06 · Continuous south glass curtain wall (pan de verre) & solar blinds' },
  { key: 'interior', es: '07 · Salón con mural curvo de Le Corbusier, mobiliario LC y solárium', en: '07 · Curved Le Corbusier mural salon, LC lounge seating & rooftop solarium' },
];

export const PAVILLON_SUISSE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior-south',
    labelEs: 'Alzado sur: pan de verre sobre 6 pilotes escultóricos (vista 3/4)',
    labelEn: 'South elevation: continuous curtain wall on 6 sculptural pilotis (3/4)',
    pos: [38, 15.5, 44],
    lookAt: [0, 9.2, 0],
    detailEs: 'Giro matérico decisivo de Le Corbusier (1933): un prisma ligero de acero y vidrio de 49 m flota impecablemente sobre seis poderosos pilotes orgánicos de hormigón encofrado (béton brut).',
    detailEn: 'Decisive emblem of Le Corbusier’s material turn (1933): a taut 49 m steel-and-glass slab floats effortlessly atop six muscular bone-shaped exposed-concrete pilotis.',
  },
  {
    id: 'north-rubble',
    labelEs: 'Fachada norte: muro curvo de piedra rústica (moellons) y torre cilíndrica',
    labelEn: 'North entry: curved rubble-stone wall & cylindrical Nevada glass stair drum',
    pos: [-36, 9.5, -34],
    lookAt: [-6, 6.2, -9],
    detailEs: 'Ruptura deliberada con la asepsia purista de los años 20: el pabellón bajo de acceso adopta una curva orgánica en mampostería de piedra meulière rústica adosada a la torre cilíndrica de escaleras.',
    detailEn: 'Deliberate break from 1920s white machine aesthetics: a freeform curved rubble-stone wall anchors the north entrance beside the vertical Nevada glass-brick stair drum.',
  },
  {
    id: 'pilotis-under',
    labelEs: 'Bajo el pórtico: pilotes en forma de hueso y losa tabla (1,75 m)',
    labelEn: 'Beneath the slab: bone-shaped béton brut pilotis & soffit (1.75 m)',
    pos: [22, 2.0, 9.5],
    lookAt: [-4, 3.2, -1.0],
    detailEs: 'Para salvar antiguas canteras subterráneas de París, toda la carga del bloque se concentra en tres parejas de pilotes esculpidos que se ensanchan en la losa tabla de transferencia.',
    detailEn: 'Bridging deep Parisian underground quarry voids, all structural loads funnel into three pairs of tapered raw-concrete pilotis flaring gracefully into the transfer slab.',
  },
  {
    id: 'curved-lounge',
    labelEs: 'Salón comunitario: muro curvo y mural polícromo de Le Corbusier',
    labelEn: 'Communal salon: curved wall, Le Corbusier mural & LC seating',
    pos: [-9.8, 2.05, -6.2],
    lookAt: [-15.4, 1.9, -10.5],
    detailEs: 'Espacio de encuentro estudiantil iluminado por amplios ventanales hacia el parque y presidido por el célebre mural curvo pintado por Le Corbusier en tonos tierra, ocre y azul.',
    detailEn: 'Daylit student social hall opening onto the campus lawns, anchored by Le Corbusier’s celebrated curved abstract mural in warm earth, ochre and ultramarine tones.',
  },
  {
    id: 'curtain-wall',
    labelEs: 'Detalle del pan de verre sur: 45 células estudiantiles soleadas',
    labelEn: 'South pan de verre detail: 45 sun-drenched student rooms',
    pos: [12, 11.5, 22],
    lookAt: [0, 11.2, 4.5],
    detailEs: 'Cuatro niveles de acristalamiento continuo de suelo a techo modulados en acero oscuro con estores interiores policromos que anticipan la Unité d’Habitation de Marsella.',
    detailEn: 'Four continuous levels of floor-to-ceiling steel-framed glazing fitted with polychrome solar blinds, directly anticipating the Marseille Unité d’Habitation.',
  },
  {
    id: 'rooftop-solarium',
    labelEs: 'Cubierta terraza: solárium escultórico y pantallas curvas',
    labelEn: 'Roof garden: sculptural solarium penthouse & curved windbreaks',
    pos: [28, 25.5, 16],
    lookAt: [-4, 18.2, -1],
    detailEs: 'El quinto punto de la arquitectura moderna reinterpretado con plasticidad libre: un solárium retranqueado y pantallas curvas de hormigón coronan el bloque sobre la Cité Universitaire.',
    detailEn: 'The fifth point of modern architecture reimagined with sculptural plasticity: a recessed rooftop solarium and curved concrete windbreaks crown the slab.',
  },
  {
    id: 'aerial-site',
    labelEs: 'Vista aérea real · Cité Universitaire de París (37 edificios GIS)',
    labelEn: 'Real Aerial · Cité Internationale Universitaire de Paris (37 GIS buildings)',
    pos: [-48, 62, -56],
    lookAt: [-2, 8, -2],
    detailEs: 'Emplazamiento real en el 7K Boulevard Jourdan sobre ortofoto 2K alineada a 0,00°: articulación entre el pabellón curvo de piedra, el cilindro de escaleras, el prisma acristalado y la vecina Maison du Brésil.',
    detailEn: 'Exact surveyed 7K Boulevard Jourdan siting over 0.00°-aligned 2K orthophoto: curved stone lounge, stair drum, hovering glass slab & neighboring Maison du Brésil.',
  },
];

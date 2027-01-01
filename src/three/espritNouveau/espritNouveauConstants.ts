import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Pavillon de l'Esprit Nouveau — Exposition Internationale des Arts Décoratifs, Paris 1925
 * Architects: Le Corbusier & Pierre Jeanneret (1:1 Reconstruction Bologna 1977)
 * Real 1925 Site: Grand Palais Park Clearing, Paris (48.86552° N, 2.31125° E)
 */
export const CELL_W = 12.2;
export const CELL_D = 10.4;
export const FY = 0.36;      // Main platform slab elevation above park lawn
export const ROOF_Y = 6.32;  // Main Purist roof slab soffit height
export const PARAPET_H = 0.36;
export const OCULUS_X = -3.0;
export const OCULUS_Z = 0.5;
export const OCULUS_R = 1.94;
export const ROT_X = -10.4;
export const ROT_Z = -1.6;
export const ROT_R = 4.25;
export const ROT_H = 5.55;

export const ESPRIT_NOUVEAU_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Jardín real tras el Grand Palais (53 edificios GIS) y escultura de Lipchitz', en: '01 · Real Grand Palais garden (53 Paris GIS buildings) & Lipchitz sculpture' },
  { key: 'cell', es: '02 · Célula «Immeuble-Villa» (caja purista blanca en doble altura)', en: '02 · «Immeuble-Villa» double-height white Purist concrete shell' },
  { key: 'loggia', es: '03 · Terraza-jardín colgante, óculo circular real y árbol vivo', en: '03 · Hanging-garden loggia, true circular oculus & botanical tree' },
  { key: 'glazing', es: '04 · Gran ventanal industrial metálico 5×5 y cortinas traslúcidas', en: '04 · 5×5 industrial black steel-sash window wall & sheer curtains' },
  { key: 'interior', es: '05 · «Équipement»: altillo curvo, casiers standard, Thonet y lienzos puristas', en: '05 · «Équipement»: curved mezzanine, casiers, Thonet chairs & Purist art' },
  { key: 'rotunda', es: '06 · Rotonda curva de los Dioramas y maqueta del Plan Voisin (1925)', en: '06 · Curved Diorama Rotunda & Plan Voisin cruciform scale relief' },
  { key: 'signage', es: '07 · Policromía purista (Salubra: siena, azul pizarra) y rotulación', en: '07 · Purist polychromy (burnt sienna, slate blue) & «L’ESPRIT NOUVEAU» sign' },
];

export const ESPRIT_NOUVEAU_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Célula purista, óculo y rotonda (vista histórica 3/4 SW)',
    labelEn: 'Purist cell, oculus loggia & rotunda (historic SW 3/4 view)',
    pos: [-16.8, 4.6, 20.5],
    lookAt: [-1.4, 3.2, -0.4],
    detailEs: 'Encuadre clásico de la fotografía de 1925 tras el Grand Palais: la célula habitable blanca, el árbol vivo atravesando el óculo circular de la losa, la rotonda del Plan Voisin y la escultura de Lipchitz.',
    detailEn: 'Iconic 1925 archival view behind the Grand Palais: white Immeuble-Villa cell, living tree piercing the circular roof oculus, curved Diorama rotunda & Lipchitz sculpture.',
  },
  {
    id: 'oculus-tree',
    labelEs: 'Terraza colgante y óculo circular con árbol (1,70 m)',
    labelEn: 'Hanging-garden terrace & tree piercing oculus (1.70 m eye level)',
    pos: [-1.45, 1.85, 8.6],
    lookAt: [-3.1, 4.1, -0.8],
    detailEs: 'Al negarse a talar el árbol existente en el jardín del Grand Palais, Le Corbusier perfora limpiamente la losa de cubierta con un óculo circular de 3,9 m, convirtiendo la terraza en jardín suspendido.',
    detailEn: 'Refusing to fell the existing site tree, Le Corbusier punched a crisp 3.9 m circular oculus straight through the loggia slab, merging architecture and living canopy.',
  },
  {
    id: 'salon',
    labelEs: 'Salón de doble altura, altillo curvo y «casiers standard»',
    labelEn: 'Double-height salon, curved mezzanine & «casiers standard»',
    pos: [0.85, 2.55, 4.45],
    lookAt: [3.65, 2.15, 0.1],
    detailEs: 'Espacio purista de 6 m de altura libre bañado por el ventanal industrial, con balcón curvo en voladizo, escalera ligera, mobiliario industrializado («équipement») y lienzos de Le Corbusier y Léger.',
    detailEn: '6 m high Purist living space flooded by industrial steel glazing, featuring the swooping white mezzanine gallery, modular casiers standard & Purist paintings.',
  },
  {
    id: 'window-wall',
    labelEs: 'Ventanal industrial de acero 5×5 y jardinera en voladizo',
    labelEn: '5×5 industrial steel window wall & cantilevered concrete planter',
    pos: [11.2, 3.4, 12.6],
    lookAt: [3.1, 3.2, 4.6],
    detailEs: 'Carpintería estandarizada de fábrica aplicada por primera vez a la vivienda parisina, con visillos plisados inferiores y la célebre jardinera prismática blanca en voladizo.',
    detailEn: 'Factory-standard black steel window sashes introduced boldly to domestic housing, anchored below by the iconic cantilevered white concrete planter box.',
  },
  {
    id: 'rotunda',
    labelEs: 'Rotonda de los Dioramas y maqueta del Plan Voisin (1925)',
    labelEn: 'Diorama Rotunda & Plan Voisin cruciform city relief (1925)',
    pos: [-17.4, 5.2, 9.6],
    lookAt: [-9.8, 2.6, 0.2],
    detailEs: 'Anexo cilíndrico iluminado por lucernario superior donde Le Corbusier expuso los dioramas de la Ciudad Contemporánea de 3 Millones y el Plan Voisin de rascacielos cruciformes para París.',
    detailEn: 'Cylindrical clerestory-lit annex housing Le Corbusier’s urban manifestos: the Contemporary City for 3 Million Inhabitants and the Plan Voisin cruciform towers.',
  },
  {
    id: 'polychromy',
    labelEs: 'Policromía purista Salubra (siena, azul pizarra y blanco cal)',
    labelEn: 'Purist Salubra polychromy (burnt sienna, slate blue & chalk white)',
    pos: [-0.8, 3.1, 5.4],
    lookAt: [-3.4, 3.3, -4.6],
    detailEs: 'Le Corbusier combinaba planos blancos luminosos con paramentos en tierra de siena tostada y azul pizarra para calibrar ópticamente la profundidad y la sombra en la logia.',
    detailEn: 'Le Corbusier balanced chalk-white walls with burnt-sienna earth and slate-blue planes inside the hanging loggia to modulate spatial depth and shadow.',
  },
  {
    id: 'plan-cell',
    labelEs: 'Vista aérea real · Jardín del Grand Palais (53 edificios GIS)',
    labelEn: 'Real Aerial · Grand Palais Park Clearing (53 Paris GIS buildings)',
    pos: [-28, 52, 62],
    lookAt: [4, 6, -24],
    detailEs: 'Emplazamiento real de 1925 en el claro arbolado anexo al Grand Palais de París: síntesis entre la célula doméstica apilable (Immeuble-Villa) y la rotonda urbana del Plan Voisin.',
    detailEn: 'Exact 1925 siting in the wooded clearing beside Paris’s Grand Palais: uniting the stackable domestic cell, circular tree oculus, and curved Diorama rotunda.',
  },
];

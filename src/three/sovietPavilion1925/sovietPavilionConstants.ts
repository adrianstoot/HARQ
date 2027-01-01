import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * USSR Pavilion — Exposition Internationale des Arts Décoratifs, Paris 1925
 * Architect: Konstantin Melnikov · Interior & Graphics: Alexander Rodchenko
 * Real Site: Cours-la-Reine (between Grand Palais & the Seine), Paris (48.86445° N, 2.31255° E)
 */
export const PAV_L = 29.5;
export const PAV_W = 11.0;
export const HX = PAV_L / 2; // 14.75 m
export const HZ = PAV_W / 2; // 5.50 m
export const PLINTH_H = 0.28;
export const H1 = 4.25;      // Upper gallery floor height above plinth
export const H2 = 8.45;      // Main roof cornice height above plinth
export const DIAG_ANG = Math.atan2(PAV_W - 0.6, PAV_L - 1.6); // ~20.4° diagonal bisection (SW -> NE)

export const SOVIET_1925_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Cours-la-Reine real (Grand Palais, Sena, tranvía STCRP y arboleda)', en: '01 · Real Cours-la-Reine Paris (Grand Palais, Seine, STCRP tram & trees)' },
  { key: 'plinth', es: '02 · Basamento 29,5 × 11 m, forjados triangulares y partición diagonal', en: '02 · 29.5 × 11 m plinth, triangular slabs & diagonal bisection' },
  { key: 'structure', es: '03 · Esqueleto de madera pintada (rojo, blanco y gris) + torre «СССР»', en: '03 · Painted red/white/grey timber frame & 15.6 m «СССР» tower' },
  { key: 'stair', es: '04 · Gran escalera diagonal abierta y puente superior (recorrible)', en: '04 · Open-air bisecting diagonal staircase & skybridge (walkable)' },
  { key: 'louvers', es: '05 · Cubierta de 12 planos cruzados inclinados (aletas en tijera)', en: '05 · 12 crisscrossing diagonal timber scissor roof louvers' },
  { key: 'envelope', es: '06 · Piel acristalada en dientes de sierra y carpintería industrial', en: '06 · Serrated sawtooth glass curtain walls & timber mullions' },
  { key: 'interior', es: '07 · Club Obrero de Ródchenko (ajedrez, lectura) y vitrinas 1925', en: '07 · Rodchenko Workers’ Club (chess, reading tables) & vitrines' },
];

export const SOVIET_1925_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Pabellón 29,5 × 11 m y torre «СССР» (vista 3/4 SW)',
    labelEn: '29.5 × 11 m pavilion & «СССР» tower (SW 3/4 view)',
    pos: [-35.5, 12.8, 31.5],
    lookAt: [-1.0, 6.2, -0.5],
    detailEs: 'En una parcela estrecha de Cours-la-Reine rodeada de castaños protegidos y rozada por un tranvía, Melnikov levanta un prisma de madera pintada (rojo, blanco y gris) y vidrio que eclipsó al Art Déco.',
    detailEn: 'On a tight Cours-la-Reine plot ringed by protected Paris trees and skirted by a tram line, Melnikov’s painted red, white & grey timber-and-glass prism upstaged Art Deco Paris.',
  },
  {
    id: 'diagonal-stair',
    labelEs: 'Escalera diagonal abierta atravesando el volumen (1,70 m)',
    labelEn: 'Open-air bisecting diagonal grand staircase (1.70 m eye level)',
    pos: [-16.2, 2.0, 6.4],
    lookAt: [3.2, 5.3, -1.6],
    detailEs: 'La escalera sale al encuentro de los visitantes y corta el rectángulo de esquina a esquina en dos cuñas triangulares acristaladas, convirtiendo la circulación en espectáculo constructivista.',
    detailEn: 'The open-air staircase slices diagonally corner-to-corner through the prism, splitting it into two glazed triangular exhibition wedges.',
  },
  {
    id: 'crossed-louvers',
    labelEs: 'Cubierta de 12 planos cruzados inclinados (aletas en tijera)',
    labelEn: '12 crisscrossing diagonal timber scissor roof louvers',
    pos: [-10.5, 13.6, 12.2],
    lookAt: [0.0, 9.6, 0.0],
    detailEs: 'Doce vigas-aleta laminadas rojas y blancas entrecruzadas a ±31° protegen la escalera abierta desviando la lluvia desde cualquier ángulo mientras dejan pasar el sol y el aire del Sena.',
    detailEn: 'Twelve alternating ±31° red-and-white laminated timber blades crisscross above the open stair, shedding rain while flooding the canyon with daylight.',
  },
  {
    id: 'tower',
    labelEs: 'Torre-reclamo constructivista «СССР · U.R.S.S.» (15,6 m)',
    labelEn: '15.6 m Constructivist «СССР · U.R.S.S.» entrance tower',
    pos: [-20.5, 9.6, 20.5],
    lookAt: [-10.6, 9.4, 6.0],
    detailEs: 'Pórtico calado en madera roja y blanca coronado por la hoz y el martillo, estandarte móvil y rotulación constructivista de Ródchenko visible sobre toda la alameda de Cours-la-Reine.',
    detailEn: 'Openwork red-and-white timber mast crowned with Constructivist Cyrillic/French signage, sculptural emblem & fluttering red pennant announcing the pavilion.',
  },
  {
    id: 'workers-club',
    labelEs: 'Galería superior: Club Obrero de Aleksandr Ródchenko',
    labelEn: 'Upper glazed gallery: Alexander Rodchenko’s Workers’ Club',
    pos: [-2.0, 6.45, -1.2],
    lookAt: [-9.4, 5.55, -3.5],
    detailEs: 'Reconstrucción del célebre Club Obrero (Club Ouvrier): mesa plegable de lectura con atriles inclinados en rojo y negro, sillas ortogonales, mesa giratoria de ajedrez y mural de Lenin.',
    detailEn: 'Authentic Rodchenko Workers’ Club: red-and-black sloped folding reading table, straight-backed Constructivist chairs, revolving chess table & wall display.',
  },
  {
    id: 'sawtooth',
    labelEs: 'Fachada acristalada en dientes de sierra y tranvía STCRP',
    labelEn: 'Serrated sawtooth glass facade & 1925 Paris STCRP tramway',
    pos: [23.8, 6.4, 17.8],
    lookAt: [0.5, 4.4, 1.5],
    detailEs: 'Los paños acristalados en dientes de sierra (dientes prismáticos) multiplican los reflejos del cielo parisino y exhiben el interior directamente ante el tranvía de Cours-la-Reine.',
    detailEn: 'Pleated sawtooth glass bays multiply Parisian sky reflections and open the timber exhibition halls directly toward passing Cours-la-Reine trams.',
  },
  {
    id: 'plan-diagonal',
    labelEs: 'Vista aérea real · Cours-la-Reine, Grand Palais y el Sena',
    labelEn: 'Real Aerial · Cours-la-Reine, Grand Palais & the Seine (Paris)',
    pos: [-48, 68, 92],
    lookAt: [8, 6, -34],
    detailEs: 'Emplazamiento histórico real de la Expo de París 1925 entre el Grand Palais (bóveda acristalada al norte), el puente Alejandro III al este y el Sena al sur.',
    detailEn: 'Exact historic 1925 Paris Expo siting framed between the Grand Palais glass vault (north), Pont Alexandre III pylons (east) & the Seine River (south).',
  },
];

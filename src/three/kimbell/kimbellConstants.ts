import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Kimbell Art Museum — 3333 Camp Bowie Blvd, Fort Worth, Texas (1966–1972)
 * Architect: Louis I. Kahn · Structural Engineer: August Komendant
 * Coordinates: 32.748591° N, -97.365180° W · Locked 0.00° (`rotDeg = -90.62°`)
 *
 * Orientation locked 1:1 to real Fort Worth Cultural District aerial orthophoto:
 *   +Z = West Ceremonial Entrance (3 open barrel-vaulted porticos, Yaupon Holly grove, twin reflecting pools & Renzo Piano Pavilion!)
 *   -Z = East Camp Bowie Blvd Entrance (lower vehicular entry court & Tadao Ando Modern Art Museum to the NE!)
 *   X  = 3 longitudinal bays of 100 ft (30.5 m): North Wing (-32.2 m, 6 vaults) · Center (0.0 m, 4 vaults) · South Wing (+32.2 m, 6 vaults)
 *   Total = 16 post-tensioned cycloid concrete shells (22 ft = 6.70 m span, 7 ft = 2.13 m rise, 20 ft = 6.10 m floor-to-apex!)
 */
export const VAULT_LEN = 30.50;    // 100 ft clear post-tensioned vault length
export const VAULT_SPAN = 6.70;    // 22 ft cycloid span (2*pi*a = 6.70 m => a = 1.066 m)
export const VAULT_RISE = 2.13;    // 7 ft cycloid arch rise (2*a = 2.13 m!)
export const SPRING_Y = 3.96;      // 13 ft springing height above main gallery deck
export const APEX_Y = 6.09;        // 20 ft total gallery height to apex skylight slit
export const SERVICE_W = 2.14;     // 7 ft flat mechanical service channel between parallel vaults
export const BAY_PITCH = 8.84;     // 29 ft center-to-center cycloid rhythm (6.70 + 2.14)
export const GALLERY_Y = 1.20;     // Main gallery podium elevation above West lawn
export const WING_DX = 32.20;      // Center-to-center X spacing of the 3 longitudinal wings (30.5 + 1.7 m joints)

export const KIMBELL_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Fort Worth Cultural District (27 edificios GIS, Pabellón Piano y ortofoto 2K)', en: '01 · Fort Worth Cultural District (27 GIS buildings, Piano Pavilion & 2K ortho)' },
  { key: 'waterGarden', es: '02 · Basamento de travertino, estanques reflectantes gemelos y bosquecillo Yaupon', en: '02 · Travertine podium, twin reflecting pools & Yaupon Holly entrance grove' },
  { key: 'structure', es: '03 · 16 bóvedas cicloidales postensadas de hormigón (Komendant) y pilares 2×2 pies', en: '03 · 16 post-tensioned concrete cycloid vaults (Komendant) & 2×2 ft corner piers' },
  { key: 'travertineEnvelope', es: '04 · Muros no portantes de travertino Tivoli y lunetos de vidrio en tímpanos', en: '04 · Non-load-bearing Tivoli travertine walls & crescent gable glass lunettes' },
  { key: 'lightFixtures', es: '05 · Lucernarios corridos en clave y reflectores perforados de aluminio («luz plateada»)', en: '05 · Apex skylight slits & wing-shaped perforated aluminum natural-light reflectors' },
  { key: 'galleries', es: '06 · Galerías diáfanas en roble blanco, canales técnicos y patios interiores arbolados', en: '06 · White-oak galleries, 7 ft service channels & glass-walled interior light courts' },
  { key: 'artCollection', es: '07 · Colección permanente: pinturas, esculturas y escalera monumental en acero y piedra', en: '07 · Museum installation: framed masterpieces, sculptures & travertine grand stair' },
];

export const KIMBELL_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'west-porticos',
    labelEs: 'Alzado oeste: 3 pórticos cicloidales, estanques y bosquecillo Yaupon (3/4)',
    labelEn: 'West elevation: 3 open cycloid porticos, reflecting pools & Yaupon grove (3/4)',
    pos: [46.0, 12.5, 58.0],
    lookAt: [0.0, 4.2, 8.0],
    detailEs: 'Obra cumbre de Louis I. Kahn (1972): 16 bóvedas cicloidales de hormigón postensado revestidas en cobre plomado y muros de travertino de Tivoli precedidos por pórticos abiertos, estanques y acebos Yaupon.',
    detailEn: 'Louis I. Kahn’s luminous masterpiece (1972): 16 post-tensioned concrete cycloid vaults clad in lead-coated copper with Tivoli travertine infill, open barrel porticos, pools and Yaupon hollies.',
  },
  {
    id: 'portico-water',
    labelEs: 'Pórtico abierto sur sobre el estanque reflectante: luz y silencio (1,70 m)',
    labelEn: 'South open cycloid portico beside the reflecting pool: light & silence (1.70 m)',
    pos: [19.5, 2.95, 26.8],
    lookAt: [36.0, 4.1, 21.8],
    detailEs: 'Kahn concibe los pórticos exteriores como «regalos arquitectónicos sin función obligada»: exactamente iguales en módulo a las galerías interiores (30,5 × 6,7 m), celebran la estructura desnuda sobre el agua.',
    detailEn: 'Kahn conceived the open west porticos as pure architectural gifts—matching the interior gallery module (100 × 22 ft) to display the raw post-tensioned cycloid shell floating above water.',
  },
  {
    id: 'silver-light-gallery',
    labelEs: 'Galería principal: bóveda cicloidal y reflector de «luz plateada» (1,70 m)',
    labelEn: 'Main Gallery: cycloid concrete vault & «silvery light» aluminum reflector (1.70 m)',
    pos: [-44.5, 3.05, 13.3],
    lookAt: [-19.0, 4.35, 13.3],
    detailEs: 'El milagro lumínico del siglo XX: una ranura de 76 cm en la clave deja entrar el sol texano sobre un ala de aluminio perforado que baña la bóveda de hormigón visto con un resplandor plateado sin reflejos.',
    detailEn: 'A 20th-century daylight miracle: a 2.5 ft crown slit funnels harsh Texas sun onto a wing-shaped perforated aluminum reflector that washes the smooth concrete vault in calm silvery light.',
  },
  {
    id: 'lunette-tectonics',
    labelEs: 'Tectónica de Kahn: luneto curvo de vidrio separando bóveda y travertino',
    labelEn: 'Kahnian tectonics: crescent glass lunette separating vault from travertine',
    pos: [56.5, 5.2, 16.0],
    lookAt: [47.4, 5.1, 13.3],
    detailEs: 'Una fina media luna de vidrio transparente recorre cada tímpano separando físicamente el muro de travertino de la cáscara de hormigón, demostrando con honestidad que el travertino no soporta cargas.',
    detailEn: 'A razor-sharp crescent of clear glass traces every gable end, physically separating the warm Italian travertine infill from the post-tensioned concrete shell to declare tectonic truth.',
  },
  {
    id: 'north-courtyard',
    labelEs: 'Patio interior norte: naturaleza enmarcada en el corazón de las galerías',
    labelEn: 'North interior light courtyard: framed nature inside the gallery rhythm',
    pos: [-36.2, 3.10, -10.2],
    lookAt: [-31.8, 3.25, -4.4],
    detailEs: 'Tres patios acristalados excavados dentro de la retícula de bóvedas introducen vegetación, agua y luz natural lateral para ofrecer al visitante pausas contemplativas entre las salas de arte.',
    detailEn: 'Three glass-walled courtyards carved directly out of the vault grid bring foliage, sky and shifting Texas daylight deep inside the museum for quiet visual rest between artworks.',
  },
  {
    id: 'piano-dialogue',
    labelEs: 'Diálogo arquitectónico: frente al Pabellón Renzo Piano (2013)',
    labelEn: 'Architectural dialogue: facing the Renzo Piano Pavilion (2013)',
    pos: [-16.0, 14.5, 62.0],
    lookAt: [0.0, 5.2, -4.0],
    detailEs: 'Alzado frontal completo desde la pradera entre el edificio de Louis Kahn (1972) y el Pabellón de Renzo Piano (2013), revelando la composición tripartita en «C» y la escala serena de 6 metros.',
    detailEn: 'Full frontal elevation from the great lawn uniting Louis Kahn’s 1972 building and Renzo Piano’s 2013 Pavilion, revealing the serene C-shaped courtyard composition and low 20-foot human scale.',
  },
  {
    id: 'aerial-fort-worth',
    labelEs: 'Vista aérea real · Fort Worth (16 bóvedas, Piano Pavilion y Tadao Ando)',
    labelEn: 'Real Aerial · Fort Worth (16 cycloids, Piano Pavilion & Tadao Ando)',
    pos: [86.0, 88.0, 118.0],
    lookAt: [0.0, 3.0, 36.0],
    detailEs: 'Ortofoto 2K real alineada a 0,00° en el Cultural District de Fort Worth: las 16 bóvedas cicloidales de cobre plomado de Kahn frente al Pabellón de Renzo Piano y el Museo Moderno de Tadao Ando.',
    detailEn: '0.00°-aligned 2K aerial orthophoto of Fort Worth’s Cultural District: Kahn’s 16 lead-coated copper cycloid shells paired with Renzo Piano’s Pavilion and Tadao Ando’s Modern Art Museum.',
  },
];

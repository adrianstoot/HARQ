import type { ArchvizHotspot, ArchvizLayerDef } from '@/components/screens/ArchvizStudioShell';

/**
 * Exact Surveyed Architectural Constants:
 * Vanna Venturi House ("Mother's House") — 8330 Millman Street, Chestnut Hill, Philadelphia (1962–1964)
 * Architect: Robert Venturi · Coordinates: 40.070659° N, 75.208130° W · Locked 0.00° to real house & driveway (+Z)!
 */
export const HOUSE_W = 14.2;     // X ∈ [-7.1, +7.1]
export const HOUSE_D = 8.6;      // Z ∈ [-4.3, +4.3]
export const FY = 0.42;          // Raised foundation plinth
export const EAVE_H = 5.15;      // Eave datum above ground floor
export const PEAK_H = 8.55;      // Split-gable apex height
export const WALL_T = 0.36;      // Stucco wood-frame wall thickness
export const CHIM_X = 0.34;      // Deliberately off-axis monumental chimney!
export const CHIM_Z = 0.45;

export const VANNA_VENTURI_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Claro arbolado de Chestnut Hill (59 casas GIS Filadelfia) y calzada axial', en: '01 · Chestnut Hill wooded lawn (59 Philadelphia GIS homes) & axial driveway' },
  { key: 'plinth', es: '02 · Basamento, peldaños de acceso y patio trasero de pizarra (bluestone)', en: '02 · Foundation plinth, front steps & rear Pennsylvania bluestone patio' },
  { key: 'structure', es: '03 · Volumen en estuco verde salvia, forjados de roble y cubiertas partidas', en: '03 · Sage-green stucco shell, oak mezzanine deck & split pitched roofs' },
  { key: 'billboard', es: '04 · Fachada-pantalla: frontón partido, arco aplicado y ventanas contradictorias', en: '04 · Billboard front facade: split gable, applied arch & mismatched windows' },
  { key: 'coreStair', es: '05 · Chimenea descentrada con fuego vivo, escalera y «escalera a ninguna parte»', en: '05 · Off-center chimney with live hearth, narrowing stair & «stair to nowhere»' },
  { key: 'rearLunette', es: '06 · Alzado posterior de jardín y gran luneto palladiano semicircular', en: '06 · Rear garden facade, French doors & giant Palladian Diocletian lunette' },
  { key: 'interior', es: '07 · Salón de doble altura, muro curvo del comedor y mobiliario doméstico', en: '07 · Double-height living hall, curved dining partition & warm interiors' },
];

export const VANNA_VENTURI_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'front-billboard',
    labelEs: 'Fachada-pantalla frontal: el manifiesto posmoderno (vista 3/4)',
    labelEn: 'Front billboard facade: the Postmodern manifesto (3/4 view)',
    pos: [12.5, 5.0, 20.5],
    lookAt: [0, 4.1, 0],
    detailEs: 'Respuesta irónica de Robert Venturi al «menos es más» de Mies: una silueta arquetípica de frontón partido en estuco verde salvia contradicha por un arco ornamental aplicado, chimenea descentrada y ventanas disímiles.',
    detailEn: 'Robert Venturi’s witty reply to Mies’s “less is more”: an archetypal split-gable house silhouette in pale sage stucco subverted by an applied arch, off-center chimney and mismatched windows.',
  },
  {
    id: 'axial-entry',
    labelEs: 'Eje simétrico roto: porche hundido, dintel y arco ornamental aplicado',
    labelEn: 'Subverted axial entry: recessed porch, lintel & applied segmental arch',
    pos: [0.0, 2.55, 16.2],
    lookAt: [0.0, 4.3, 3.0],
    detailEs: 'Al acercarse frontalmente por la calzada axial, el porche sombreado obliga a entrar de costado mientras la fina moldura de arco cruza la viga horizontal como signo meramente simbólico.',
    detailEn: 'Approaching along the axial driveway, the deep recessed porch forces an oblique entry while the thin non-structural applied arch crosses the lintel purely as historical sign.',
  },
  {
    id: 'living-hearth',
    labelEs: 'Interior: salón, hogar encendido y escalera comprimida (1,75 m)',
    labelEn: 'Interior: living room, live fireplace hearth & compacted stair (1.75 m)',
    pos: [-2.8, 1.95, -3.55],
    lookAt: [0.1, 1.45, -0.35],
    detailEs: 'En el corazón de la casa, el volumen desmesurado de la chimenea encendida compite físicamente con la escalera de roble, estrechando los peldaños en una lección magistral de complejidad espacial.',
    detailEn: 'At the core of the house, the oversized fireplace hearth competes directly with the oak staircase, pinching the steps in a tactile lesson of spatial complexity and contradiction.',
  },
  {
    id: 'stair-nowhere',
    labelEs: 'Planta alta: «la escalera a ninguna parte» y gran luneto semicircular',
    labelEn: 'Upper studio: the famous «stair to nowhere» & giant garden lunette',
    pos: [5.4, 5.35, -0.5],
    lookAt: [0.4, 5.05, -2.5],
    detailEs: 'Ironía manierista célebre en la historia de la arquitectura: un tramo de escalera de roble asciende desde el estudio superior hacia un muro ciego junto al ventanal semicircular del jardín.',
    detailEn: 'Celebrated Mannerist irony: a dead-end oak stair flight climbs cleanly from the second-floor study into a blank wall beside the monumental semicircular garden lunette.',
  },
  {
    id: 'rear-garden',
    labelEs: 'Alzado posterior: gran luneto palladiano y patio de pizarra bluestone',
    labelEn: 'Rear garden elevation: giant Palladian lunette & bluestone patio',
    pos: [-11.5, 4.5, -18.5],
    lookAt: [0, 4.1, -1.2],
    detailEs: 'La fachada trasera se abre hacia los bosques otoñales de Chestnut Hill mediante puertas acristaladas y una colosal ventana termal semicircular que baña de luz el estudio superior.',
    detailEn: 'The rear elevation opens peacefully to the Chestnut Hill woods with tall French doors and a giant semicircular Diocletian lunette flooding the upper study with light.',
  },
  {
    id: 'gable-cleft',
    labelEs: 'Hendidura del frontón partido y chimenea descentrada',
    labelEn: 'Split-gable cleft & deliberately off-center chimney mass',
    pos: [8.5, 10.0, 14.0],
    lookAt: [0.3, 6.6, 1.0],
    detailEs: 'En vez de rematar en un vértice cerrado, la cubierta a dos aguas se parte en el eje para dejar emerger el bloque masivo de la chimenea desplazado deliberadamente hacia la derecha.',
    detailEn: 'Instead of closing in a classic peak, the twin roof slopes split open down the middle so the oversized chimney rises conspicuously off-axis behind the screen.',
  },
  {
    id: 'aerial-site',
    labelEs: 'Vista aérea real · Chestnut Hill, Filadelfia (59 casas GIS)',
    labelEn: 'Real Aerial · Chestnut Hill, Philadelphia (59 GIS homes)',
    pos: [38, 46, 46],
    lookAt: [0, 3.0, 2],
    detailEs: 'Emplazamiento real en 8330 Millman Street sobre ortofoto 2K alineada a 0,00°: la casa compacta de 170 m² al final de su calzada axial entre el arbolado de Chestnut Hill.',
    detailEn: 'Exact surveyed 8330 Millman Street siting over 0.00°-aligned 2K orthophoto: the compact 170 m² house poised at the end of its axial driveway in wooded Chestnut Hill.',
  },
];

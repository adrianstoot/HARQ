export type BuilderPhaseId = 0 | 1 | 2 | 3 | 4 | 5;

export interface BuilderPhaseDef {
  id: BuilderPhaseId;
  code: string;
  yearLabel: string;
  titleEs: string;
  titleEn: string;
  objectiveEs: string;
  objectiveEn: string;
  actionLabelEs: string;
  actionLabelEn: string;
  architectLineEs: string;
  architectLineEn: string;
  whyEs: string;
  whyEn: string;
  materialEs: string;
  materialEn: string;
  estimatedDaysLabel: string;
  estimatedBudgetLabel: string;
  uncertaintyNoteEs?: string;
  uncertaintyNoteEn?: string;
  mistakeLabelEs?: string;
  mistakeLabelEn?: string;
  mistakeExplainEs?: string;
  mistakeExplainEn?: string;
  sources: string[];
  recommendedElement: WheelElementId;
  stepsRequired: number;
  spawnPos: [number, number, number];
  lookAt: [number, number, number];
}

export type WheelElementId =
  | 'groma'
  | 'ladrillo'
  | 'columna'
  | 'capitel'
  | 'cimbra'
  | 'grua'
  | 'carro';

export interface WheelElementDef {
  id: WheelElementId;
  labelEs: string;
  labelEn: string;
  roleEs: string;
  roleEn: string;
  spec: string;
  phaseHint: BuilderPhaseId;
  icon: 'compass' | 'bricks' | 'column' | 'crown' | 'arch' | 'crane' | 'cart';
}

export const WHEEL_ELEMENTS: WheelElementDef[] = [
  {
    id: 'groma',
    labelEs: 'Groma y Chorobates',
    labelEn: 'Groma & Chorobates',
    roleEs: 'Alinea los ejes cardinales y nivela el plano cero con canal de agua.',
    roleEn: 'Aligns cardinal axes and levels the datum plane with water sight.',
    spec: 'Ø 43,30 m · eje N-S',
    phaseHint: 0,
    icon: 'compass',
  },
  {
    id: 'ladrillo',
    labelEs: 'Opus latericium',
    labelEn: 'Opus latericium',
    roleEs: 'Ladrillo triangular con mortero de cal y puzolana; encofrado perdido del tambor.',
    roleEn: 'Triangular brick facing bonded to lime-pozzolana concrete core.',
    spec: 'Espesor 6,20 m',
    phaseHint: 2,
    icon: 'bricks',
  },
  {
    id: 'columna',
    labelEs: 'Fuste de granito',
    labelEn: 'Granite shaft',
    roleEs: 'Monolito de granito egipcio (Asuán y Mons Claudianus) traído por mar y Tíber.',
    roleEn: 'Monolithic Egyptian granite shaft shipped via Nile, sea & Tiber.',
    spec: '11,70 m · ~60 t*',
    phaseHint: 3,
    icon: 'column',
  },
  {
    id: 'capitel',
    labelEs: 'Capitel corintio',
    labelEn: 'Corinthian capital',
    roleEs: 'Máscara vegetal tallada en mármol pentélico que reparte cargas hacia el fuste.',
    roleEn: 'Carved Pentelic marble Corinthian capital transferring entablature load.',
    spec: 'h 1,85 m · mármol',
    phaseHint: 3,
    icon: 'crown',
  },
  {
    id: 'cimbra',
    labelEs: 'Cimbra radial',
    labelEn: 'Radial centering',
    roleEs: 'Hipótesis de andamiaje y costillas de madera para sostener la cúpula hasta el fraguado.',
    roleEn: 'Timber centering hypothesis supporting wet concrete courses to cure.',
    spec: 'h 43,3 m · abeto*',
    phaseHint: 4,
    icon: 'arch',
  },
  {
    id: 'grua',
    labelEs: 'Grúa polyspastos',
    labelEn: 'Polyspastos crane',
    roleEs: 'Rueda de tracción humana y polipasto de madera capaz de izar grandes fustes.',
    roleEn: 'Treadwheel timber crane with compound pulleys lifting monoliths.',
    spec: 'Capacidad ~5–60 t*',
    phaseHint: 3,
    icon: 'crane',
  },
  {
    id: 'carro',
    labelEs: 'Plaustrum / Rodillos',
    labelEn: 'Ox-cart / Rollers',
    roleEs: 'Carros de bueyes y rodillos de madera para arrastrar bloques de travertino y mármol.',
    roleEn: 'Wooden ox-carts & timber rollers transporting travertine & stone.',
    spec: 'Campo de Marte',
    phaseHint: 1,
    icon: 'cart',
  },
];

export const BUILDER_PHASES: BuilderPhaseDef[] = [
  {
    id: 0,
    code: 'FASE 0',
    yearLabel: 'c. 118 d.C.',
    titleEs: 'Replanteo y Nivelación',
    titleEn: 'Survey & Leveling',
    objectiveEs: 'Traza la cruz axial con la groma, fija el radio de 21,65 m y nivela con el chorobates.',
    objectiveEn: 'Lay out axial sightlines with the groma, pin the 21.65 m radius, and level via chorobates.',
    actionLabelEs: 'Trazar cuerda y estacas',
    actionLabelEn: 'Stake sightlines & chords',
    architectLineEs: '«¡Ave, constructor! Vamos a construir el Panteón. Primero manda la geometría: la esfera interior de 43,3 metros debe nacer exacta sobre el Campo de Marte.»',
    architectLineEn: '“Hail, builder! Let’s raise the Pantheon. First comes geometry: a 43.3 m inscribed sphere demands exact axial alignment on the Campus Martius.”',
    whyEs: 'Sin una cota cero estable sobre el suelo aluvial del Tíber, el empuje perimetral de la cúpula provocaría asientos diferenciales.',
    whyEn: 'Without a dead-level datum over Tiber alluvial soil, the dome’s perimeter thrust would cause differential settlement.',
    materialEs: 'Cuerdas de cáñamo, estacas de madera, cal blanca, groma y chorobates.',
    materialEn: 'Hemp cords, timber stakes, lime chalk, groma & chorobates.',
    estimatedDaysLabel: '~3 meses*',
    estimatedBudgetLabel: 'Estimación: ~1,2 M sestercios*',
    uncertaintyNoteEs: 'La disposición exacta de las barracas y cuerdas de obra es una reconstrucción didáctica basada en Vitruvio (De Architectura VIII).',
    uncertaintyNoteEn: 'Exact site layout of huts and chalk strings is a didactic reconstruction informed by Vitruvius.',
    sources: ['De Fine Licht (1968)', 'Wilson Jones (2000)', 'Vitruvio VIII.5'],
    recommendedElement: 'groma',
    stepsRequired: 3,
    spawnPos: [14, 1.75, 62],
    lookAt: [0, 3.5, 16],
  },
  {
    id: 1,
    code: 'FASE 1',
    yearLabel: 'c. 118–119 d.C.',
    titleEs: 'Cimentación Anular',
    titleEn: 'Annular Foundation',
    objectiveEs: 'Excava la zanja circular de 4,5 m de profundidad × 7,3 m de ancho y vierte opus caementicium por capas.',
    objectiveEn: 'Cut the 4.5 m deep × 7.3 m wide ring trench and pour opus caementicium in horizontal lifts.',
    actionLabelEs: 'Verter capa de opus caementicium',
    actionLabelEn: 'Pour opus caementicium lift',
    architectLineEs: '«Encofra el anillo con tablas de madera y compacta el hormigón de travertino y puzolana. Esta zanja aguantará miles de toneladas.»',
    architectLineEn: '“Shutter the ring trench with timber planking and compact travertine-pozzolana concrete. This ring bears the whole mountain of masonry.”',
    whyEs: 'Un anillo macizo continuo de 7,3 m reparte la carga radial de forma uniforme; posteriormente se reforzó con un anillo exterior de contención.',
    whyEn: 'A continuous 7.3 m ring spreads radial load evenly; later buttressed by an outer reinforcing ring.',
    materialEs: 'Opus caementicium pesado (caementa de travertino + mortero de cal/puzolana) y encofrado de madera.',
    materialEn: 'Heavy opus caementicium (travertine aggregate + lime-pozzolana mortar) & timber formwork.',
    estimatedDaysLabel: '~8 meses*',
    estimatedBudgetLabel: 'Estimación: ~4,5 M sestercios*',
    mistakeLabelEs: 'Probar sin encofrado ni compactación',
    mistakeLabelEn: 'Test pouring unshuttered mix',
    mistakeExplainEs: 'Sin contención lateral, la mezcla fresca se desparrama hacia el terreno aluvial y aparecen fisuras de asiento en el anillo.',
    mistakeExplainEn: 'Without lateral formwork, wet concrete slumps into soft ground, creating settlement shear cracks.',
    sources: ['De Fine Licht (1968)', 'Lancaster (2005)', 'Bern Digital Pantheon'],
    recommendedElement: 'carro',
    stepsRequired: 3,
    spawnPos: [38, 2.2, 34],
    lookAt: [0, 0.5, 0],
  },
  {
    id: 2,
    code: 'FASE 2',
    yearLabel: 'c. 119–122 d.C.',
    titleEs: 'Muros de la Rotonda',
    titleEn: 'Rotunda Drum Walls',
    objectiveEs: 'Levanta el tambor en opus latericium, abre las 7 exedras y aligera con arcos de descarga de ladrillo.',
    objectiveEn: 'Raise the opus latericium drum, form the 7 deep exedrae, and insert brick relieving arches.',
    actionLabelEs: 'Colocar hiladas y arcos de descarga',
    actionLabelEn: 'Lay brick courses & relieving arches',
    architectLineEs: '«Fíjate en el secreto: el muro no es macizo. Ocho machones, exedras profundas y cámaras huecas reducen peso y guían el empuje hacia abajo.»',
    architectLineEn: '“Notice the secret: the drum is not solid! Eight piers, deep exedrae, and hollow chambers trim dead load and route thrust cleanly.”',
    whyEs: 'Los ladrillos triangulares trabajan como encofrado perdido adherido al núcleo; los grandes arcos de descarga desvían el peso de la cúpula hacia los machones.',
    whyEn: 'Triangular brick facings act as permanent formwork; double relieving arches funnel dome loads onto massive piers.',
    materialEs: 'Ladrillo romano bipedales/triangulares (opus latericium), travertino, tufo y mortero hidráulico.',
    materialEn: 'Roman bipedales & triangular bricks, travertine, tufa & pozzolanic mortar.',
    estimatedDaysLabel: '~2,5 años*',
    estimatedBudgetLabel: 'Estimación: ~11,0 M sestercios*',
    mistakeLabelEs: 'Cargar muros ciegos sin arcos',
    mistakeLabelEn: 'Test omitting relieving arches',
    mistakeExplainEs: 'Las cargas de la cúpula se concentran sobre los dinteles planos de las exedras, generando fisuras verticales por tracción.',
    mistakeExplainEn: 'Dome weight concentrates over flat exedra lintels, causing vertical tensile cracking.',
    sources: ['Lancaster (2005)', 'Wilson Jones (2015)'],
    recommendedElement: 'ladrillo',
    stepsRequired: 3,
    spawnPos: [36, 2.2, 42],
    lookAt: [0, 12, 0],
  },
  {
    id: 3,
    code: 'FASE 3',
    yearLabel: 'c. 122–124 d.C.',
    titleEs: 'Pórtico Octástilo',
    titleEn: 'Octastyle Portico',
    objectiveEs: 'Iza los 16 fustes monolíticos de granito egipcio, corona con capiteles corintios, arquitrabe y frontón.',
    objectiveEn: 'Hoist the 16 monolithic Egyptian granite shafts, top with Corinthian capitals, entablature & pediment.',
    actionLabelEs: 'Izar fuste y capitel con la grúa',
    actionLabelEn: 'Hoist shaft & capital with crane',
    architectLineEs: '«¡Arriba con la rueda! Cada fuste viene desde Egipto por el Nilo y el Tíber. Mantén firme el tiro de la grúa para asentar el capitel.»',
    architectLineEn: '“Turn the treadwheel! Each monolith crossed the sea from Egypt. Keep the pulley line steady as we seat the capital.”',
    whyEs: 'Un debate histórico real señala que el pórtico pudo diseñarse para fustes de 50 pies romanos (~14,8 m) y adaptarse a los de 40 pies (~11,7 m) recibidos.',
    whyEn: 'Scholarly evidence (Wilson Jones) suggests the portico may have been scaled down from 50 to 40 Roman-foot shafts on arrival.',
    materialEs: 'Granito gris/rosa de Egipto, mármol pentélico en capiteles y basas, madera y bronce en cerchas.',
    materialEn: 'Egyptian grey/pink granite, Pentelic marble capitals & bases, bronze/timber trusses.',
    estimatedDaysLabel: '~1,8 años*',
    estimatedBudgetLabel: 'Estimación: ~8,4 M sestercios*',
    uncertaintyNoteEs: 'El diseño exacto de las marcas de cantera y si hubo cambio de altura a 40 pies sigue bajo análisis historiográfico (Wilson Jones 2000).',
    uncertaintyNoteEn: 'Whether 50-foot shafts were originally intended remains a documented scholarly hypothesis (Wilson Jones 2000).',
    sources: ['Wilson Jones (2000)', 'Graßhoff & Berndt (2014)', 'Aung & Bork (2025)'],
    recommendedElement: 'grua',
    stepsRequired: 3,
    spawnPos: [20, 1.9, 64],
    lookAt: [0, 10, 44],
  },
  {
    id: 4,
    code: 'FASE 4',
    yearLabel: 'c. 124–125 d.C.',
    titleEs: 'Cúpula, Cimbra y Óculo',
    titleEn: 'Dome, Centering & Oculus',
    objectiveEs: 'Coloca la cimbra de madera, vierte anillos cada vez más ligeros (hasta piedra pómez) y abre el óculo de 8,9 m.',
    objectiveEn: 'Erect timber centering, cast progressively lighter concrete rings down to pumice, and open the 8.9 m oculus.',
    actionLabelEs: 'Verter anillo aligerado y abrir óculo',
    actionLabelEn: 'Cast lightweight ring & oculus',
    architectLineEs: '«¡Ahora el gran prodigio! En la base travertino; arriba ladrillo y pumita volcánica. Al quitar las claves superiores, dejamos el óculo abierto al cielo.»',
    architectLineEn: '“Now the marvel! Heavy travertine below, featherlight pumice at the crown. Leave an 8.9 m open oculus where sunlight enters.”',
    whyEs: 'La gradación de densidades (travertino → tufo → ladrillo → piedra pómez) y los 5 anillos escalonados de compresión estabilizan los 43,30 m de luz libre.',
    whyEn: 'Graded aggregate density (travertine → tufa → brick → pumice) plus exterior step rings stabilize the 43.30 m clear span.',
    materialEs: 'Madera de abeto (cimbra hipotética), hormigón puzolánico aligerado, piedra pómez y ladrillo en el anillo del óculo.',
    materialEn: 'Fir timber centering (hypothesis), graded pozzolanic concrete, volcanic pumice & compression brick ring.',
    estimatedDaysLabel: '~1,5 años*',
    estimatedBudgetLabel: 'Estimación: ~9,2 M sestercios*',
    uncertaintyNoteEs: 'La geometría exacta de la cimbra romana de madera es una hipótesis fantasma: no sobrevivió madera original ni plano conservado.',
    uncertaintyNoteEn: 'Exact Roman timber centering geometry is marked as a ghost hypothesis: no original timber survived.',
    mistakeLabelEs: 'Probar piedra pesada en la coronación',
    mistakeLabelEn: 'Test heavy aggregate at crown',
    mistakeExplainEs: 'Si usas travertino en lugar de piedra pómez en el óculo, el peso superior dispara el empuje horizontal en los riñones y fisura el tambor.',
    mistakeExplainEn: 'Using heavy travertine instead of pumice at the crown multiplies outward hoop thrust and cracks the haunches.',
    sources: ['Lancaster (2005)', 'Mark & Hutchinson (1986)', 'De Fine Licht (1968)'],
    recommendedElement: 'cimbra',
    stepsRequired: 3,
    spawnPos: [0, 1.75, 16],
    lookAt: [0, 32, 0],
  },
  {
    id: 5,
    code: 'FASE 5',
    yearLabel: 'c. 126 d.C.',
    titleEs: 'Acabados e Inauguración',
    titleEn: 'Finishes & Inauguration',
    objectiveEs: 'Retira la cimbra, instala el pavimento de mármoles policromos, puertas de bronce e inscripción de Agripa.',
    objectiveEn: 'Strike centering, lay polychrome opus sectile marble floor, bronze doors & Agrippa inscription.',
    actionLabelEs: 'Colocar mármoles, bronce e inscripción',
    actionLabelEn: 'Install marble, bronze & inscription',
    architectLineEs: '«¡M·AGRIPPA·L·F·COS·TERTIVM·FECIT! Retiramos las cimbras. Recorre tu Panteón terminado: la luz del óculo ahora dibuja el reloj del Imperio.»',
    architectLineEn: '“M·AGRIPPA·L·F·COS·TERTIVM·FECIT! Strike the timbers. Walk your completed Pantheon as the oculus sunbeam sweeps the marble floor.”',
    whyEs: 'Adriano conservó la inscripción original de Marco Agripa en bronce dorado como gesto de piedad cívica. El pavimento presenta ligera pendiente hacia desagües ocultos.',
    whyEn: 'Hadrian retained Marcus Agrippa’s original inscription as civic tribute. The convex marble pavement subtly drains rainwater from the oculus.',
    materialEs: 'Giallo antico, pavonazzetto, pórfido, mármol blanco, bronce envejecido y plomo de cubierta.',
    materialEn: 'Giallo antico, pavonazzetto, porphyry, white marble, bronze doors & lead roofing.',
    estimatedDaysLabel: '~1,0 año*',
    estimatedBudgetLabel: 'Estimación total: ~39,5 M sestercios*',
    sources: ['De Fine Licht (1968)', 'Wilson Jones (2015)', 'Bern Digital Pantheon'],
    recommendedElement: 'capitel',
    stepsRequired: 2,
    spawnPos: [0, 1.75, 58],
    lookAt: [0, 14, 16],
  },
];

export const BUILDER_CAMERAS: {
  id: string;
  labelEs: string;
  labelEn: string;
  pos: [number, number, number];
  az: number;
  pitch: number;
}[] = [
  { id: 'overview', labelEs: 'Obra', labelEn: 'Site', pos: [19, 12, 62], az: 0.44, pitch: -0.14 },
  { id: 'architect', labelEs: 'Apolodoro', labelEn: 'Architect', pos: [2.2, 1.75, 59.5], az: 0.0, pitch: 0.01 },
  { id: 'trench', labelEs: 'Zanja', labelEn: 'Trench', pos: [36, 4.4, 24], az: 0.98, pitch: -0.22 },
  { id: 'portico', labelEs: 'Pórtico', labelEn: 'Portico', pos: [18, 2.2, 62], az: 0.45, pitch: 0.14 },
  { id: 'dome', labelEs: 'Cimbra', labelEn: 'Centering', pos: [0, 1.75, 14], az: 0.0, pitch: 0.65 },
  { id: 'oculus', labelEs: 'Óculo', labelEn: 'Oculus', pos: [0, 1.75, 10], az: 0.0, pitch: 1.08 },
];

// ═══════════════════════════════════════════════════════════════════════════
// ROME FRONTIERS-INSPIRED SYSTEM: 5 ROLES, RESOURCES, PARAMETRIC GRAPH, MISSIONS
// ═══════════════════════════════════════════════════════════════════════════

export type BuilderRoleId = 'constructor' | 'proveedor' | 'artesano' | 'gruista' | 'escultor';
export type ResourceId = 'madera' | 'piedra' | 'ladrillo' | 'marmol' | 'animales';

export interface BuilderRoleDef {
  id: BuilderRoleId;
  nameEs: string;
  nameEn: string;
  latin: string;
  perkEs: string;
  perkEn: string;
  unlockPieceEs: string;
  unlockPieceEn: string;
  stationPos: [number, number, number];
}

export const BUILDER_ROLES: BuilderRoleDef[] = [
  {
    id: 'constructor',
    nameEs: 'Constructor',
    nameEn: 'Builder',
    latin: 'FABER STRUCTOR',
    perkEs: 'Coloca hiladas, encofra y vierte hormigón con coste reducido.',
    perkEn: 'Places courses, builds formwork & pours concrete efficiently.',
    unlockPieceEs: 'Arcos de descarga dobles',
    unlockPieceEn: 'Double relieving arches',
    stationPos: [2.4, 0, 54],
  },
  {
    id: 'proveedor',
    nameEs: 'Proveedor',
    nameEn: 'Supplier',
    latin: 'CURATOR MATERIAE',
    perkEs: 'Abastece madera, travertino, ladrillo y animales de tiro.',
    perkEn: 'Supplies timber, travertine, bricks & draught oxen.',
    unlockPieceEs: 'Plaustrum reforzado',
    unlockPieceEn: 'Reinforced ox-cart',
    stationPos: [-16, 0, 56],
  },
  {
    id: 'artesano',
    nameEs: 'Artesano',
    nameEn: 'Craftsman',
    latin: 'FABER TIGNARIUS',
    perkEs: 'Transforma madera y ladrillo en cimbras y encofrados.',
    perkEn: 'Crafts timber centering & triangular brick molds.',
    unlockPieceEs: 'Cimbra radial ligera',
    unlockPieceEn: 'Lightweight radial centering',
    stationPos: [-10, 0, 48],
  },
  {
    id: 'gruista',
    nameEs: 'Gruista',
    nameEn: 'Crane Man',
    latin: 'MACHINATOR',
    perkEs: 'Opera la rueda polyspastos e iza fustes de granito egipcio.',
    perkEn: 'Operates the polyspastos wheel & hoists Egyptian monoliths.',
    unlockPieceEs: 'Polipasto de 5 poleas',
    unlockPieceEn: 'Five-sheave compound pulley',
    stationPos: [22, 0, 52],
  },
  {
    id: 'escultor',
    nameEs: 'Escultor',
    nameEn: 'Sculptor',
    latin: 'SCULPTOR MARMORIS',
    perkEs: 'Talla capiteles corintios, casetones e inscripción de Agripa.',
    perkEn: 'Carves Corinthian capitals, coffers & Agrippa inscription.',
    unlockPieceEs: 'Capitel corintio & friso',
    unlockPieceEn: 'Corinthian capital & frieze',
    stationPos: [10, 0, 48],
  },
];

export const RESOURCE_META: Record<ResourceId, { labelEs: string; labelEn: string; startQty: number }> = {
  madera: { labelEs: 'Madera', labelEn: 'Timber', startQty: 12 },
  piedra: { labelEs: 'Piedra', labelEn: 'Stone', startQty: 14 },
  ladrillo: { labelEs: 'Ladrillo', labelEn: 'Brick', startQty: 18 },
  marmol: { labelEs: 'Mármol', labelEn: 'Marble', startQty: 8 },
  animales: { labelEs: 'Bueyes', labelEn: 'Oxen', startQty: 4 },
};

export interface ParametricPieceDef {
  id: string;
  labelEs: string;
  labelEn: string;
  phase: BuilderPhaseId;
  materialEs: string;
  era: string;
  cost: Partial<Record<ResourceId, number>>;
  requires: string[];
  ruleNoteEs?: string;
}

export const PARAMETRIC_PIECES: ParametricPieceDef[] = [
  { id: 'replanteo', labelEs: 'Replanteo y Groma', labelEn: 'Survey & Groma', phase: 0, materialEs: 'Cuerdas y estacas', era: '118 d.C.', cost: { madera: 2 }, requires: [] },
  { id: 'cimentacion', labelEs: 'Cimentación anular', labelEn: 'Ring foundation', phase: 1, materialEs: 'Opus caementicium', era: '118–119 d.C.', cost: { piedra: 4, madera: 2 }, requires: ['replanteo'], ruleNoteEs: 'Sin replanteo no hay eje anular.' },
  { id: 'muros', labelEs: 'Muros de la rotonda', labelEn: 'Rotunda drum', phase: 2, materialEs: 'Opus latericium', era: '119–122 d.C.', cost: { ladrillo: 6, piedra: 3 }, requires: ['cimentacion'], ruleNoteEs: 'Sin cimentación no hay muros.' },
  { id: 'fuste', labelEs: 'Fustes de granito', labelEn: 'Granite shafts', phase: 3, materialEs: 'Granito egipcio', era: '122–124 d.C.', cost: { piedra: 4, animales: 1 }, requires: ['muros'], ruleNoteEs: 'Sin muros/base no hay pórtico.' },
  { id: 'capitel', labelEs: 'Capiteles corintios', labelEn: 'Corinthian capitals', phase: 3, materialEs: 'Mármol pentélico', era: '122–124 d.C.', cost: { marmol: 3 }, requires: ['fuste'], ruleNoteEs: 'Sin fuste no hay capitel.' },
  { id: 'cimbra', labelEs: 'Cimbra de madera', labelEn: 'Timber centering', phase: 4, materialEs: 'Madera de abeto*', era: '124 d.C.', cost: { madera: 5 }, requires: ['muros'], ruleNoteEs: 'Requisito para verter la cúpula.' },
  { id: 'cupula', labelEs: 'Cúpula y óculo', labelEn: 'Dome & oculus', phase: 4, materialEs: 'Puzolana + pómez', era: '124–125 d.C.', cost: { piedra: 4, ladrillo: 4, marmol: 2 }, requires: ['cimbra'], ruleNoteEs: 'Sin cimbra no hay cúpula.' },
  { id: 'acabados', labelEs: 'Mármoles e inscripción', labelEn: 'Marble & inscription', phase: 5, materialEs: 'Bronce y mármoles', era: '126 d.C.', cost: { marmol: 4 }, requires: ['cupula', 'capitel'], ruleNoteEs: 'Sin cúpula y capiteles no hay inauguración.' },
];

export interface BuilderMissionDef {
  id: string;
  role: BuilderRoleId;
  titleEs: string;
  titleEn: string;
  targetPhase: BuilderPhaseId;
  rewardXp: number;
  rewardRes: Partial<Record<ResourceId, number>>;
}

export const BUILDER_MISSIONS: BuilderMissionDef[] = [
  { id: 'm0', role: 'constructor', titleEs: 'Fija la cruz axial con la groma', titleEn: 'Stake axial lines with groma', targetPhase: 0, rewardXp: 40, rewardRes: { madera: 4, piedra: 4 } },
  { id: 'm1', role: 'proveedor', titleEs: 'Abastece piedra y madera en zanja', titleEn: 'Supply stone & timber to trench', targetPhase: 1, rewardXp: 60, rewardRes: { ladrillo: 6, piedra: 4 } },
  { id: 'm2', role: 'artesano', titleEs: 'Levanta muros en opus latericium', titleEn: 'Raise opus latericium drum', targetPhase: 2, rewardXp: 80, rewardRes: { marmol: 4, animales: 1 } },
  { id: 'm3', role: 'gruista', titleEs: 'Iza los fustes de granito y capiteles', titleEn: 'Hoist granite shafts & capitals', targetPhase: 3, rewardXp: 100, rewardRes: { madera: 6, piedra: 6 } },
  { id: 'm4', role: 'artesano', titleEs: 'Coloca la cimbra y vierte la cúpula', titleEn: 'Place centering & cast dome', targetPhase: 4, rewardXp: 120, rewardRes: { marmol: 6 } },
  { id: 'm5', role: 'escultor', titleEs: 'Talla mármoles e inscripción de Agripa', titleEn: 'Carve marbles & Agrippa frieze', targetPhase: 5, rewardXp: 150, rewardRes: {} },
];

export const ROMAN_BLUEPRINTS: {
  id: string;
  nameEs: string;
  nameEn: string;
  status: 'playable' | 'studio';
  hash: string;
  year: string;
}[] = [
  { id: 'panteon', nameEs: 'Panteón (Piloto 6 Fases)', nameEn: 'Pantheon (Pilot 6 Phases)', status: 'playable', hash: '#/obra/panteon/constructor', year: '118–126 d.C.' },
  { id: 'coliseo', nameEs: 'Coliseo (Estudio 3D)', nameEn: 'Colosseum (3D Studio)', status: 'studio', hash: '#/3d/coliseo', year: '70–80 d.C.' },
  { id: 'termas', nameEs: 'Termas de Caracalla', nameEn: 'Baths of Caracalla', status: 'studio', hash: '#/3d/termas', year: '212–216 d.C.' },
  { id: 'teatro', nameEs: 'Teatro Romano', nameEn: 'Roman Theatre', status: 'studio', hash: '#/3d/teatro', year: 's. I a.C.–I d.C.' },
  { id: 'domus', nameEs: 'Domus Romana', nameEn: 'Roman Domus', status: 'studio', hash: '#/3d/domus', year: 's. I d.C.' },
  { id: 'majencio', nameEs: 'Basílica de Majencio', nameEn: 'Basilica of Maxentius', status: 'studio', hash: '#/3d/majencio', year: '308–312 d.C.' },
];

export const BUILDER_STORAGE_KEY = 'harq_builder_state_v2';

export interface SavedBuilderState {
  phaseSteps: Record<number, number>;
  roleXp: Record<BuilderRoleId, number>;
  resources: Record<ResourceId, number>;
  craftedPieces: string[];
  activeRole: BuilderRoleId;
  unlockedCimbra: boolean;
  unlockedShaft: boolean;
}

export function defaultBuilderState(): SavedBuilderState {
  return {
    phaseSteps: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    roleXp: { constructor: 0, proveedor: 0, artesano: 0, gruista: 0, escultor: 0 },
    resources: {
      madera: RESOURCE_META.madera.startQty,
      piedra: RESOURCE_META.piedra.startQty,
      ladrillo: RESOURCE_META.ladrillo.startQty,
      marmol: RESOURCE_META.marmol.startQty,
      animales: RESOURCE_META.animales.startQty,
    },
    craftedPieces: [],
    activeRole: 'constructor',
    unlockedCimbra: false,
    unlockedShaft: false,
  };
}

export function loadBuilderState(): SavedBuilderState {
  try {
    const raw = localStorage.getItem(BUILDER_STORAGE_KEY);
    if (!raw) return defaultBuilderState();
    const parsed = JSON.parse(raw) as Partial<SavedBuilderState>;
    const def = defaultBuilderState();
    return {
      phaseSteps: { ...def.phaseSteps, ...(parsed.phaseSteps ?? {}) },
      roleXp: { ...def.roleXp, ...(parsed.roleXp ?? {}) },
      resources: { ...def.resources, ...(parsed.resources ?? {}) },
      craftedPieces: Array.isArray(parsed.craftedPieces) ? parsed.craftedPieces : [],
      activeRole: parsed.activeRole ?? 'constructor',
      unlockedCimbra: Boolean(parsed.unlockedCimbra),
      unlockedShaft: Boolean(parsed.unlockedShaft),
    };
  } catch {
    return defaultBuilderState();
  }
}

export function saveBuilderState(s: SavedBuilderState): void {
  try {
    localStorage.setItem(BUILDER_STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore storage quota errors
  }
}

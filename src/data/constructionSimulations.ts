import type { BilingualText } from '@/types/harq';
import type { ConstructionItem } from './constructionCodex';

export type LabModelId =
  // Tools
  | 'dolerite-pounder'
  | 'bronze-chisel'
  | 'tubular-drill-saw'
  | 'carpenter-adze'
  | 'royal-cubit-level'
  | 'brick-mold-kiln'
  | 'quarry-wedges'
  | 'column-drum-lathe'
  | 'roman-groma-chorobates'
  | 'stereotomy-template'
  | 'baroque-sagoma'
  | 'steam-riveter'
  | 'welding-vibrator'
  | 'digital-lidar-cnc'
  | 'cnc-laser-plasma'
  // Machines
  | 'wet-sand-sled'
  | 'hatnub-ramp-rocker'
  | 'nile-barge'
  | 'greek-trispastos'
  | 'treadwheel-crane'
  | 'archimedes-screw'
  | 'vault-centering'
  | 'fontana-castello'
  | 'leupold-screw-pulley'
  | 'eiffel-climbing-crane'
  | 'hydraulic-caisson'
  | 'tower-crane-slipform'
  | 'robotic-arm-climber'
  // Systems
  | 'ziggurat-pyramid-masonry'
  | 'hypostyle-lintel'
  | 'greek-anathyrosis-order'
  | 'roman-concrete-dome'
  | 'gothic-flying-buttress'
  | 'islamic-tapial-muqarnas'
  | 'brunelleschi-herringbone'
  | 'baroque-oval-dome'
  | 'iron-steel-truss'
  | 'modern-domino-curtain'
  | 'clt-diagrid-3dprint';

export interface SimPhaseStep {
  title: BilingualText;
  detail: BilingualText;
}

export interface ConstructionSimSpec {
  modelId: LabModelId;
  badge: BilingualText;
  principle: BilingualText;
  metrics: { label: BilingualText; value: string }[];
  forceLegend: BilingualText;
  steps: [SimPhaseStep, SimPhaseStep, SimPhaseStep, SimPhaseStep];
}

export const SIM_SPECS: Record<LabModelId, ConstructionSimSpec> = {
  'dolerite-pounder': {
    modelId: 'dolerite-pounder',
    badge: { es: 'EXTRACCIÓN POR PERCUSIÓN', en: 'PERCUSSION QUARRYING' },
    principle: {
      es: 'Esferas de dolerita (diabasa, 4–6 kg) golpean repetidamente el granito de Asuán pulverizando cristales de cuarzo y feldespato hasta abrir trincheras perimetrales de separación.',
      en: 'Dolerite pounding balls (4–6 kg) repeatedly pulverize Aswan granite crystals to carve deep separation trenches without hardened steel.',
    },
    metrics: [
      { label: { es: 'Dureza', en: 'Hardness' }, value: '6,5–7 Mohs' },
      { label: { es: 'Masa bola', en: 'Ball mass' }, value: '4,5–6 kg' },
      { label: { es: 'Rendimiento', en: 'Yield' }, value: '~12 cm³/h' },
    ],
    forceLegend: {
      es: 'Vectores de impacto vertical + palancas de despegue en base de trinchera',
      en: 'Vertical impact vectors + basal prying lever torque',
    },
    steps: [
      { title: { es: 'Trazado en cantera', en: 'Quarry layout' }, detail: { es: 'Se marca el perímetro del bloque o del obelisco sobre el afloramiento sano de granito.', en: 'The block or obelisk perimeter is marked across sound granite bedrock.' } },
      { title: { es: 'Percusión rítmica', en: 'Rhythmic pounding' }, detail: { es: 'Cuadrillas alineadas golpean con bolas de dolerita formando cubetas cóncavas continuas.', en: 'Crews strike rhythmically with dolerite balls, forming concave trenches.' } },
      { title: { es: 'Choque térmico y vaciado', en: 'Thermal shock & clearing' }, detail: { es: 'Fuego controlado y agua fría debilitan microfisuras; el polvo se barre de la zanja.', en: 'Controlled fire and cold water weaken micro-fissures before sweeping dust.' } },
      { title: { es: 'Despegue con palancas', en: 'Lever detachment' }, detail: { es: 'Palancas de madera y cuñas separan la cara inferior liberando el monolito.', en: 'Timber levers and wedges separate the underside to free the monolith.' } },
    ],
  },

  'bronze-chisel': {
    modelId: 'bronze-chisel',
    badge: { es: 'LABRA DE SILLERÍA', en: 'ASHLAR DRESSING' },
    principle: {
      es: 'Cincel largo de cobre arsenical o bronce (>50 cm) percutido por maza de madera en ángulo de 35°–45° para desbastar caliza de Tura y arenisca hasta obtener planos perfectos.',
      en: 'Long arsenical-copper or bronze chisel (>50 cm) struck by a wooden mallet at 35°–45° to dress limestone and sandstone blocks.',
    },
    metrics: [
      { label: { es: 'Longitud', en: 'Length' }, value: '30–55 cm' },
      { label: { es: 'Aleación', en: 'Alloy' }, value: 'Cu + 8–10% Sn' },
      { label: { es: 'Ángulo corte', en: 'Cut angle' }, value: '38° – 45°' },
    ],
    forceLegend: {
      es: 'Impulso axial de la maza transferido al filo oblicuo de corte',
      en: 'Axial mallet impulse transferred to the beveled cutting edge',
    },
    steps: [
      { title: { es: 'Desbaste perimetral', en: 'Perimeter draft' }, detail: { es: 'Se labran las aristas de referencia en las cuatro esquinas del bloque de caliza.', en: 'Reference margins are chiseled along all four edges of the block.' } },
      { title: { es: 'Surcos paralelos', en: 'Parallel furrows' }, detail: { es: 'Golpes regulares con maza abren bandas diagonales eliminando la protuberancia central.', en: 'Regular mallet blows open diagonal bands removing the central boss.' } },
      { title: { es: 'Reafilado en frío', en: 'Cold work-hardening' }, detail: { es: 'El filo de bronce se martillea en frío para recuperar dureza antes de proseguir.', en: 'The bronze edge is cold-hammered periodically to restore hardness.' } },
      { title: { es: 'Control de planitud', en: 'Flatness check' }, detail: { es: 'Se verifica con regla tintada en ocre rojo hasta lograr junta seca sin luz.', en: 'Checked with a red-ochre straightedge until a light-tight joint forms.' } },
    ],
  },

  'tubular-drill-saw': {
    modelId: 'tubular-drill-saw',
    badge: { es: 'CORTE ABRASIVO CON CUARZO', en: 'QUARTZ-ABRASIVE BORING' },
    principle: {
      es: 'El cobre por sí solo no corta granito: la hoja o tubo rotatorio arrastra granos de arena de cuarzo húmeda bajo presión, que desgastan la piedra dejando un testigo cilíndrico perfecto.',
      en: 'Copper alone cannot cut granite: the blade or rotating hollow tube drags wet quartz sand under load, abrading stone and leaving a cylindrical core.',
    },
    metrics: [
      { label: { es: 'Abrasivo', en: 'Abrasive' }, value: 'Cuarzo 7 Mohs' },
      { label: { es: 'Desgaste Cu', en: 'Cu wear' }, value: '1 : 1,2 piedra' },
      { label: { es: 'Accionamiento', en: 'Drive' }, value: 'Arco rotatorio' },
    ],
    forceLegend: {
      es: 'Carga vertical sobre el tubo + par rotatorio + microabrasión de cuarzo',
      en: 'Downward thrust load + rotational torque + quartz micro-abrasion',
    },
    steps: [
      { title: { es: 'Dosificación de arena', en: 'Quartz sand feed' }, detail: { es: 'Se deposita arena de cuarzo tamizada y agua en la ranura guía del granito.', en: 'Sifted quartz sand and water are fed into the starter groove on granite.' } },
      { title: { es: 'Rotación con arco', en: 'Bow-drill rotation' }, detail: { es: 'El arco de cuerda hace girar el tubo de cobre en vaivén bajo peso superior.', en: 'The bowstring spins the copper tube back and forth under top weight.' } },
      { title: { es: 'Penetración helicoidal', en: 'Helical deepening' }, detail: { es: 'Los granos incrustados en el cobre blando fresan un anillo profundo con estrías.', en: 'Grains embedded in soft copper mill a deep ring with fine striations.' } },
      { title: { es: 'Extracción del testigo', en: 'Core extraction' }, detail: { es: 'Una cuña rompe el núcleo cilíndrico interior dejando un hueco limpio para quicio o sarcófago.', en: 'A wedge snaps the inner stone core leaving a precision cavity.' } },
    ],
  },

  'carpenter-adze': {
    modelId: 'carpenter-adze',
    badge: { es: 'CARPINTERÍA DE ARMAR', en: 'TIMBER SHAPING' },
    principle: {
      es: 'La azuela con mango curvo de madera y hoja de bronce atada con cuero húmedo (que tensa al secar) rebaja vigas de cedro del Líbano mediante golpes rasantes controlados.',
      en: 'A curved wooden handle lashed with wet rawhide to a bronze blade shaves Cedar of Lebanon beams via controlled glancing strokes.',
    },
    metrics: [
      { label: { es: 'Hoja', en: 'Blade' }, value: 'Bronce forjado' },
      { label: { es: 'Atadura', en: 'Lashing' }, value: 'Cuero retráctil' },
      { label: { es: 'Madera', en: 'Timber' }, value: 'Cedro / Acacia' },
    ],
    forceLegend: {
      es: 'Trayectoria tangencial de desbaste + tracción de atadura de cuero',
      en: 'Tangential shaving arc + rawhide lashing clamping tension',
    },
    steps: [
      { title: { es: 'Sujeción de la viga', en: 'Beam clamping' }, detail: { es: 'El tronco de cedro se inmoviliza sobre caballetes y se traza la línea de hilo.', en: 'The cedar timber is braced on trestles and snapped with a chalk line.' } },
      { title: { es: 'Desbaste con azuela', en: 'Adze hewing' }, detail: { es: 'Golpes rasantes sucesivos retiran la albura y nivelan la cara plana.', en: 'Successive glancing strokes remove sapwood and level the beam face.' } },
      { title: { es: 'Corte con sierra de tracción', en: 'Pull-saw cutting' }, detail: { es: 'La sierra de cobre corta en el movimiento de tracción evitando el pandeo de la hoja.', en: 'The copper pull-saw cuts on the pull stroke to prevent blade buckling.' } },
      { title: { es: 'Ensamble a caja y espiga', en: 'Mortise & tenon joinery' }, detail: { es: 'El formón abre cajas exactas fijadas con clavijas de madera dura sin clavos metálicos.', en: 'Chisels cut mortises pegged with hardwood dowels without iron nails.' } },
    ],
  },

  'royal-cubit-level': {
    modelId: 'royal-cubit-level',
    badge: { es: 'METROLOGÍA Y ORIENTACIÓN', en: 'SURVEYING & ALIGNMENT' },
    principle: {
      es: 'El nivel en A con plomada controla la horizontalidad absoluta; el codo real (52,4 cm) unifica medidas en toda la obra y el merkhet alinea el eje norte-sur por estrellas circumpolares.',
      en: 'The A-frame plumb level guarantees true horizontal; the 52.4 cm Royal Cubit standardizes dimensions, and the merkhet sights circumpolar stars for true north.',
    },
    metrics: [
      { label: { es: 'Codo real', en: 'Royal Cubit' }, value: '52,4 cm (7 palmos)' },
      { label: { es: 'Error Guiza', en: 'Giza accuracy' }, value: '±0,05° / 2 cm' },
      { label: { es: 'Cordel', en: 'Survey cord' }, value: '100 codos' },
    ],
    forceLegend: {
      es: 'Vector gravitatorio de plomada + visual astronómica del meridiano',
      en: 'Gravity plumb vector + meridian astronomical sightline',
    },
    steps: [
      { title: { es: 'Alineación estelar (Merkhet)', en: 'Stellar sighting (Merkhet)' }, detail: { es: 'Dos operarios visan el tránsito de estrellas circumpolares fijando el norte verdadero.', en: 'Two surveyors sight circumpolar star transits to lock true north.' } },
      { title: { es: 'Replanteo con cordel', en: 'Cord stretching' }, detail: { es: 'Los tensadores de cuerda (harpedonaptai) trazan ángulos rectos y el perímetro base.', en: 'Rope-stretchers lay out right angles and the monument perimeter.' } },
      { title: { es: 'Calibración con nivel en A', en: 'A-frame leveling' }, detail: { es: 'Cuando la plomada coincide exactamente con la muesca central, la hilada está horizontal.', en: 'When the plumb bob centers on the notch, the course is perfectly level.' } },
      { title: { es: 'Transferencia de cotas', en: 'Datum transfer' }, detail: { es: 'La vara del codo real traslada medidas idénticas desde la cantera hasta la hilada.', en: 'The Royal Cubit rod transfers uniform dimensions from quarry to course.' } },
    ],
  },

  'brick-mold-kiln': {
    modelId: 'brick-mold-kiln',
    badge: { es: 'FABRICACIÓN CERÁMICA', en: 'BRICK PRODUCTION' },
    principle: {
      es: 'La arcilla aluvial mezclada con paja picada se compacta en gaveras de madera, se estampa con el sello real y se seca al sol (adobe) o se cuece en horno para la piel impermeable.',
      en: 'Alluvial clay mixed with chopped straw is pressed in wooden molds, stamped with the royal seal, and sun-dried (adobe) or kiln-fired for waterproof skins.',
    },
    metrics: [
      { label: { es: 'Módulo', en: 'Module' }, value: '32 × 32 × 8 cm' },
      { label: { es: 'Cocción', en: 'Kiln temp' }, value: '850 – 950 °C' },
      { label: { es: 'Aglomerante', en: 'Binder' }, value: 'Betún / Barro' },
    ],
    forceLegend: {
      es: 'Compactación en gavera + convección térmica del horno cerámico',
      en: 'Mold compaction force + ceramic kiln thermal convection',
    },
    steps: [
      { title: { es: 'Amasado barro y paja', en: 'Clay & straw mixing' }, detail: { es: 'La paja actúa como fibra armada que impide grietas de retracción durante el secado.', en: 'Straw fibers prevent shrinkage cracking during drying.' } },
      { title: { es: 'Prensado en gavera', en: 'Wooden mold pressing' }, detail: { es: 'El operario rellena el marco de madera, enrasa la cara superior y desmolda en serie.', en: 'The mason packs the timber frame, strikes it flush, and demolds in series.' } },
      { title: { es: 'Sello real y secado', en: 'Royal stamp & drying' }, detail: { es: 'Un cuño imprime el nombre del monarca y la obra antes del curado solar.', en: 'A stamp impresses the ruler’s inscription prior to sun curing.' } },
      { title: { es: 'Cocción para piel exterior', en: 'Kiln firing for skin' }, detail: { es: 'Solo los ladrillos de fachada se cuecen por alto coste de combustible y se asientan con betún.', en: 'Only exterior-skin bricks are fired to save fuel, then mortared in bitumen.' } },
    ],
  },

  'quarry-wedges': {
    modelId: 'quarry-wedges',
    badge: { es: 'EXTRACCIÓN EN CANTERA', en: 'QUARRY SPLITTING' },
    principle: {
      es: 'Alineando cajas talladas con puntero e hincando cuñas de hierro (o madera humedecida) al unísono, se genera una tracción transversal que hiende el mármol siguiendo su plano natural de exfoliación.',
      en: 'Driving iron wedges (or wetted wooden wedges) simultaneously along chiseled slots generates lateral tensile stress that splits marble cleanly along its bedding plane.',
    },
    metrics: [
      { label: { es: 'Separación', en: 'Slot pitch' }, value: '12 – 18 cm' },
      { label: { es: 'Mármol', en: 'Marble' }, value: 'Pentélico / Pario' },
      { label: { es: 'Desbaste', en: 'Pre-dressing' }, value: '-25% peso transporte' },
    ],
    forceLegend: {
      es: 'Esfuerzos de tracción lateral que propagan el plano de fractura limpia',
      en: 'Lateral tensile stresses propagating a clean cleavage plane',
    },
    steps: [
      { title: { es: 'Canal perimetral', en: 'Perimeter channel' }, detail: { es: 'El pico de cantero excava zanjas laterales aislando el bloque de la veta madre.', en: 'The quarry pick carves flanking channels isolating the block.' } },
      { title: { es: 'Entallas de cuñas', en: 'Wedge pockets' }, detail: { es: 'Se abren cajas rectangulares alineadas a lo largo de la línea de corte inferior.', en: 'Aligned wedge sockets are cut along the basal split line.' } },
      { title: { es: 'Golpeo sincronizado', en: 'Synchronized striking' }, detail: { es: 'Se golpean las cuñas metálicas alternativamente hasta escuchar el chasquido limpio de la veta.', en: 'Iron wedges are tapped in sequence until the stone rings and splits cleanly.' } },
      { title: { es: 'Desbaste en cantera', en: 'Quarry rough-out' }, detail: { es: 'Se reduce el sobrante antes de descender por la calzada empedrada del Pentélico.', en: 'Excess stone is trimmed before descent down the Pentelic slipway.' } },
    ],
  },

  'column-drum-lathe': {
    modelId: 'column-drum-lathe',
    badge: { es: 'RECTIFICADO DE TAMBORES', en: 'COLUMN DRUM GRINDING' },
    principle: {
      es: 'Un dado de madera de cedro (empolion) y un pasador central permiten girar cada tambor de mármol sobre el inferior con arena fina hasta lograr contacto hermético (<0,01 mm) antes de tallar las estrías.',
      en: 'A cedar empolion block and central wooden pin let builders rotate each marble drum over the lower one with fine grit for a <0.01 mm fit prior to fluting.',
    },
    metrics: [
      { label: { es: 'Tambores', en: 'Drums' }, value: '10–12 por columna' },
      { label: { es: 'Tolerancia', en: 'Tolerance' }, value: '< 0,01 mm' },
      { label: { es: 'Éntasis', en: 'Entasis' }, value: '+1,7 cm curvatura' },
    ],
    forceLegend: {
      es: 'Eje de centrado empolion + par de esmerilado circular',
      en: 'Empolion centering axis + circular grinding torque',
    },
    steps: [
      { title: { es: 'Caja central empolion', en: 'Empolion socket' }, detail: { es: 'Se labra un rebaje cuadrado en cada tambor para alojar la pieza de cedro y el pivote.', en: 'A square socket is carved in each drum to seat the cedar block and dowel.' } },
      { title: { es: 'Esmerilado por rotación', en: 'Rotational grinding' }, detail: { es: 'El tambor superior gira repetidamente sobre el inferior puliendo la banda exterior.', en: 'The upper drum is rotated against the lower one to lap the outer band.' } },
      { title: { es: 'Apilado con control de éntasis', en: 'Entasis alignment' }, detail: { es: 'Plantillas de curvatura controlan el sutil abombamiento del fuste al ascender.', en: 'Curvature templates govern the subtle swelling profile as drums rise.' } },
      { title: { es: 'Tallado de estrías in situ', en: 'In-situ fluting' }, detail: { es: 'Solo tras coronar el capitel se labran las 20 aristas continuas de arriba abajo.', en: 'Only after setting the capital are the 20 continuous flutes carved top-to-bottom.' } },
    ],
  },

  'roman-groma-chorobates': {
    modelId: 'roman-groma-chorobates',
    badge: { es: 'AGRIMENSURA E HIDRÁULICA', en: 'ROMAN SURVEYING' },
    principle: {
      es: 'La groma proyecta ejes ortogonales perfectos (cardo y decumanus) mediante cuatro plomadas en cruz; el chorobates de 6 metros nivela acueductos con pendientes mínimas de 0,2‰.',
      en: 'The groma casts orthogonal axes (cardo & decumanus) via four plumb lines; the 6-meter chorobates levels aqueducts to slopes as gentle as 0.02%.',
    },
    metrics: [
      { label: { es: 'Chorobates', en: 'Chorobates' }, value: '20 pies (~5,9 m)' },
      { label: { es: 'Pendiente', en: 'Slope' }, value: '0,2 – 0,5 m/km' },
      { label: { es: 'Error angular', en: 'Angular err' }, value: '< 0,1°' },
    ],
    forceLegend: {
      es: 'Ejes ortogonales proyectados + plano horizontal de nivel de agua',
      en: 'Projected orthogonal sightlines + water-channel horizontal datum',
    },
    steps: [
      { title: { es: 'Estacionado de la groma', en: 'Setting the groma' }, detail: { es: 'El pie metálico se clava en el punto cero y el brazo desplazado centra la cruz sobre el hito.', en: 'The iron staff is planted at origin and the offset arm centers the cross.' } },
      { title: { es: 'Visuales perpendiculares', en: 'Perpendicular sightings' }, detail: { es: 'Alineando pares opuestos de plomadas se replantean calles, foros y campamentos.', en: 'Sighting opposite plumb pairs lays out streets, forums, and castra.' } },
      { title: { es: 'Nivelación con chorobates', en: 'Chorobates leveling' }, detail: { es: 'El canal superior con agua y las plomadas laterales confirman horizontalidad sin viento.', en: 'The top water trough and side plumbs verify true level even in wind.' } },
      { title: { es: 'Lectura de mira y pendiente', en: 'Target rod reading' }, detail: { es: 'Se fija la caída milimétrica que permite al agua fluir decenas de kilómetros por gravedad.', en: 'Sets the exact millimeter drop driving gravity-fed aqueducts over tens of km.' } },
    ],
  },

  'stereotomy-template': {
    modelId: 'stereotomy-template',
    badge: { es: 'GEOMETRÍA DE LOGIA Y MONTEA', en: 'STEREOTOMY & TEMPLATES' },
    principle: {
      es: 'El maestro de obra traza la montea a escala 1:1 en suelo de yeso y extrae plantillas de madera/chapa que permiten tallar dovelas alabeadas y nervios con precisión antes de izarlos.',
      en: 'Master masons lay out full-scale 1:1 tracing floors and extract rigid templates so complex doubly curved voussoirs and ribs are carved accurately before hoisting.',
    },
    metrics: [
      { label: { es: 'Escala traza', en: 'Tracing scale' }, value: '1 : 1 (Montea)' },
      { label: { es: 'Control pieza', en: 'Piece QC' }, value: 'Marca de cantero' },
      { label: { es: 'Tratados', en: 'Treatises' }, value: 'Villard / Vandelvira' },
    ],
    forceLegend: {
      es: 'Proyección geométrica 1:1 desde el plano de trazado hasta las caras de junta',
      en: '1:1 geometric projection from tracing slab to radial stone bed joints',
    },
    steps: [
      { title: { es: 'Trazado a escala real', en: '1:1 tracing floor' }, detail: { es: 'Con gran compás y regla se dibuja la proyección completa del arco, trompa o bóveda.', en: 'Large dividers and straightedges scribe the full arch or vault projection.' } },
      { title: { es: 'Recorte de plantillas', en: 'Template cutting' }, detail: { es: 'Se obtienen las plantillas de testa y de intradós que definen cada dovela única.', en: 'Face and soffit templates are cut to define every unique voussoir.' } },
      { title: { es: 'Talla en logia cubierta', en: 'Lodge carving' }, detail: { es: 'El cantero traslada las plantillas al sillar, labra molduras y graba su marca personal.', en: 'The mason transfers profiles onto ashlar, carves moldings, and adds his mark.' } },
      { title: { es: 'Premontaje y ajuste', en: 'Dry-fit verification' }, detail: { es: 'Las piezas encajan sobre la cimbra con precisión geométrica sin retoques improvisados.', en: 'Blocks lock onto the centering cleanly without ad-hoc on-site recutting.' } },
    ],
  },

  'baroque-sagoma': {
    modelId: 'baroque-sagoma',
    badge: { es: 'PERFILADO DE MOLDURAS', en: 'CORNICE PROFILING' },
    principle: {
      es: 'La sagoma (terraja de madera con filo metálico recortado en negativo) desliza sobre guías rígidas modelando cornisas curvas y entablamentos continuos de estuco sobre alma de ladrillo.',
      en: 'A profiled wooden sagoma template slides along fixed rails to sweep continuous curved stucco cornices and moldings over a rough brick core.',
    },
    metrics: [
      { label: { es: 'Capas', en: 'Coats' }, value: '3 (Núcleo / Cuerpo / Piel)' },
      { label: { es: 'Acabado', en: 'Finish' }, value: 'Cal + polvo mármol' },
      { label: { es: 'Geometría', en: 'Geometry' }, value: 'Óvalos / Curvas' },
    ],
    forceLegend: {
      es: 'Recorrido guiado de la terraja + adherencia progresiva de capas de estuco',
      en: 'Guided template sweep trajectory + progressive stucco coat bonding',
    },
    steps: [
      { title: { es: 'Alma saliente de ladrillo', en: 'Corbeled brick core' }, detail: { es: 'Se vuela el ladrillo siguiendo la silueta aproximada y se fijan ganchos metálicos.', en: 'Bricks are corbeled to approximate profile with iron armature pins.' } },
      { title: { es: 'Montaje de carriles guía', en: 'Guide rail mounting' }, detail: { es: 'Se clavan listones curvos nivelados que conducirán el patín de la sagoma.', en: 'Leveled wooden guide rails are fixed to steer the template sled.' } },
      { title: { es: 'Pasadas con terraja', en: 'Template sweeps' }, detail: { es: 'El oficial corre la sagoma repetidamente añadiendo mortero de cal y arena fina.', en: 'The plasterer sweeps the sagoma repeatedly while building up lime mortar.' } },
      { title: { es: 'Bruñido a la cal-mármol', en: 'Marble-lime burnishing' }, detail: { es: 'Una piel final con polvo de mármol proporciona brillo mineral idéntico a piedra tallada.', en: 'A fine marble-dust skim coat delivers luminous stone-like polish.' } },
    ],
  },

  'steam-riveter': {
    modelId: 'steam-riveter',
    badge: { es: 'UNIÓN METÁLICA EN CALIENTE', en: 'HOT IRON RIVETING' },
    principle: {
      es: 'Un remache de hierro al rojo vivo (~1000 °C) atraviesa los perfiles laminados; al recalcar la segunda cabeza y enfriarse, la contracción térmica aprieta las chapas con enorme fuerza de fricción.',
      en: 'A red-hot iron rivet (~1000 °C) is driven through punched steel/iron flanges; as it cools after hammering, thermal contraction clamps the plates with immense friction.',
    },
    metrics: [
      { label: { es: 'Temperatura', en: 'Temperature' }, value: '950 – 1050 °C' },
      { label: { es: 'Cuadrilla', en: 'Crew' }, value: '4 operarios' },
      { label: { es: 'Torre Eiffel', en: 'Eiffel Tower' }, value: '2,5 M remaches' },
    ],
    forceLegend: {
      es: 'Presión de recalcado + fuerza de apriete por contracción térmica',
      en: 'Heading compression + thermal-contraction clamping tension',
    },
    steps: [
      { title: { es: 'Calentamiento en fragua', en: 'Forge heating' }, detail: { es: 'El aprendiz calienta el remache en una fragua portátil hasta color rojo cereza brillante.', en: 'The heater brings the rivet to bright cherry red in a portable forge.' } },
      { title: { es: 'Lanzamiento e inserción', en: 'Toss & insertion' }, detail: { es: 'Se lanza con tenazas al recogedor, que lo introduce rápidamente en el taladro alineado.', en: 'Tossed by tongs to the catcher who inserts it into the aligned hole.' } },
      { title: { es: 'Sujeción y recalcado', en: 'Bucking & heading' }, detail: { es: 'Un operario hace tope por detrás mientras la estampa forma la cabeza semiesférica.', en: 'The holder-up braces the rear while the riveter hammers the dome head.' } },
      { title: { es: 'Contracción y bloqueo', en: 'Thermal clamping' }, detail: { es: 'Al enfriarse, el vástago se acorta y solidariza los perfiles sin holgura posible.', en: 'Cooling shrinks the shank, permanently locking the structural plates.' } },
    ],
  },

  'welding-vibrator': {
    modelId: 'welding-vibrator',
    badge: { es: 'TECNOLOGÍA DEL SIGLO XX', en: '20TH-C. ASSEMBLY & CONCRETE' },
    principle: {
      es: 'La soldadura eléctrica por arco funde nudos metálicos continuos monolíticos; en paralelo, el vibrador de aguja licúa temporalmente el hormigón expulsando aire atrapado para lograr secciones esbeltas.',
      en: 'Electric arc welding fuses seamless monolithic steel joints, while immersion vibrators fluidize wet concrete to expel air voids for slender reinforced sections.',
    },
    metrics: [
      { label: { es: 'Arco eléctrico', en: 'Arc temp' }, value: '> 3.500 °C' },
      { label: { es: 'Vibración', en: 'Vibration' }, value: '12.000 rpm' },
      { label: { es: 'Compactación', en: 'Density gain' }, value: '+25% resistencia' },
    ],
    forceLegend: {
      es: 'Fusión metalúrgica del cordón + ondas de compactación del vibrador',
      en: 'Metallurgical weld fusion + concrete consolidation vibration waves',
    },
    steps: [
      { title: { es: 'Preparación de armadura y perfiles', en: 'Steel & rebar setup' }, detail: { es: 'Se posicionan las barras de acero corrugado o vigas H con separadores exactos.', en: 'Deformed steel rebar or H-beams are jigged to exact tolerances.' } },
      { title: { es: 'Fusión por arco / vertido', en: 'Arc fusion / pouring' }, detail: { es: 'El electrodo funde acero continuo o se vierte hormigón premezclado dentro del encofrado.', en: 'The arc fuses continuous steel or ready-mix concrete pours into forms.' } },
      { title: { es: 'Vibrado por inmersión', en: 'Immersion vibration' }, detail: { es: 'La aguja vibrante elimina coqueras envolviendo completamente cada barra de armado.', en: 'The vibrating poker expels air pockets, fully encapsulating rebar.' } },
      { title: { es: 'Curado y desencofrado', en: 'Curing & stripping' }, detail: { es: 'Se retiran paneles metálicos reutilizables obteniendo hormigón visto de alta precisión.', en: 'Reusable steel/plywood forms strip away to expose precision concrete.' } },
    ],
  },

  'digital-lidar-cnc': {
    modelId: 'digital-lidar-cnc',
    badge: { es: 'FABRICACIÓN DIGITAL Y BIM', en: 'DIGITAL FABRICATION & BIM' },
    principle: {
      es: 'El escáner láser LiDAR captura la nube de puntos real con precisión submilimétrica, se contrasta con el gemelo digital BIM y envía trayectorias G-code directas a fresadoras CNC de 5 ejes.',
      en: 'LiDAR laser scanners capture sub-millimeter point clouds checked against the BIM digital twin, driving 5-axis CNC milling paths directly from parametric code.',
    },
    metrics: [
      { label: { es: 'Escáner LiDAR', en: 'LiDAR accuracy' }, value: '±1 mm @ 50 m' },
      { label: { es: 'Mecanizado', en: 'Machining' }, value: 'CNC 5 ejes' },
      { label: { es: 'Flujo', en: 'Workflow' }, value: 'BIM → G-Code' },
    ],
    forceLegend: {
      es: 'Haces de barrido LiDAR + trayectoria paramétrica del cabezal CNC',
      en: 'LiDAR point-cloud sweep rays + 5-axis CNC toolpath',
    },
    steps: [
      { title: { es: 'Captura nube de puntos', en: 'Point-cloud scanning' }, detail: { es: 'La estación robótica y el LiDAR digitalizan el entorno o la obra construida en segundos.', en: 'Robotic total station and LiDAR digitize as-built geometry in seconds.' } },
      { title: { es: 'Modelo paramétrico BIM', en: 'Parametric BIM twin' }, detail: { es: 'Se optimizan geometrías, nudos y detección de interferencias 4D/5D antes de fabricar.', en: 'Nodes, geometry, and 4D/5D clash checks are resolved prior to production.' } },
      { title: { es: 'Mecanizado CNC 5 ejes', en: '5-axis CNC milling' }, detail: { es: 'El cabezal corta, taladra y rebaja encajes únicos en madera CLT o acero sin planos en papel.', en: 'The 5-axis head mills unique joints in CLT or steel straight from code.' } },
      { title: { es: 'Montaje sin tolerancias', en: 'Zero-clash assembly' }, detail: { es: 'Cada pieza numerada por QR encaja en obra al instante con verificación láser.', en: 'QR-tracked components lock on site immediately under laser verification.' } },
    ],
  },

  // ═══════════════════ MACHINES ═══════════════════

  'cnc-laser-plasma': {
    modelId: 'cnc-laser-plasma',
    badge: { es: 'CNC 5 EJES · LÁSER/PLASMA Y ROBOT', en: '5-AXIS CNC · LASER/PLASMA & ROBOT' },
    principle: {
      es: 'La fabricación digital sustractiva y robotizada traduce geometría paramétrica BIM directamente a código G: pórticos CNC de 5 ejes y brazos robóticos de 6 ejes cortan acero y madera laminada con láser/plasma y ejecutan soldaduras continuas con tolerancias submilimétricas.',
      en: 'Digital CNC and robotic fabrication translates parametric BIM geometry directly into G-code: 5-axis CNC gantries and 6-axis articulated robots cut steel and CLT via laser/plasma and execute continuous precision welds.',
    },
    metrics: [
      { label: { es: 'Precisión', en: 'Accuracy' }, value: '± 0,05 mm' },
      { label: { es: 'Cinemática', en: 'Kinematics' }, value: '5–6 ejes CNC' },
      { label: { es: 'Corte acero', en: 'Steel cut' }, value: '12 – 40 mm' },
    ],
    forceLegend: {
      es: 'Haz láser/plasma de alta densidad + trayectoria robotizada de 6 ejes',
      en: 'High-density laser/plasma kerf beam + 6-axis robotic toolpath',
    },
    steps: [
      { title: { es: 'Fijación en bancada CNC', en: 'CNC bed clamping' }, detail: { es: 'La chapa estructural o tablero CLT se amarra en mesa ranurada y se calibra el cero-pieza óptico.', en: 'Structural steel plate or CLT blank is clamped to the slotted bed with optical zeroing.' } },
      { title: { es: 'Corte láser / plasma G-Code', en: 'G-Code laser/plasma cutting' }, detail: { es: 'El pórtico de 5 ejes recorta nudos complejos y taladros de precisión con chorro plasma o láser fibra.', en: 'The 5-axis gantry slices parametric gussets and bolt holes with fiber laser or plasma.' } },
      { title: { es: 'Soldadura robotizada 6 ejes', en: '6-axis robotic welding' }, detail: { es: 'El brazo industrial articula cordones de soldadura homogéneos con control térmico en tiempo real.', en: 'The articulated industrial robot lays continuous fillet welds under real-time thermal control.' } },
      { title: { es: 'Verificación y pieza DfMA', en: 'Optical QC & DfMA node' }, detail: { es: 'El nudo prefabricado y numerado sale listo para ensamblaje rápido en seco sobre la obra.', en: 'The numbered prefabricated connector exits ready for dry rapid site assembly.' } },
    ],
  },

  'wet-sand-sled': {
    modelId: 'wet-sand-sled',
    badge: { es: 'TRIBOLOGÍA ANTIGUA · -50% FRICCIÓN', en: 'ANCIENT TRIBOLOGY · -50% DRAG' },
    principle: {
      es: 'Al verter la cantidad exacta de agua delante del trineo de madera, se forman puentes capilares entre los granos de arena que impiden la formación de montículos y reducen a la mitad la fuerza de arrastre (Ámsterdam 2014).',
      en: 'Pouring the right volume of water ahead of the wooden sledge creates capillary bridges between sand grains, preventing sand piling and cutting pulling force by ~50% (Amsterdam 2014).',
    },
    metrics: [
      { label: { es: 'Reducción arrastre', en: 'Drag reduction' }, value: '~50 % menos' },
      { label: { es: 'Humedad óptima', en: 'Optimal water' }, value: '2 – 5 % vol.' },
      { label: { es: 'Carga bloque', en: 'Block load' }, value: '2,5 – 60 t' },
    ],
    forceLegend: {
      es: 'Vectores de tracción en cuerdas + zona capilar lubricada bajo patines',
      en: 'Rope traction vectors + capillary-stiffened zone beneath runners',
    },
    steps: [
      { title: { es: 'Trincado sobre trineo', en: 'Sledge lashing' }, detail: { es: 'El monolito de caliza o alabastro se amarra firmemente con sogas de papiro al patín de madera.', en: 'The limestone or alabaster block is lashed tightly to curved timber runners.' } },
      { title: { es: 'Humectación calibrada', en: 'Calibrated wetting' }, detail: { es: 'Un operario en la proa vierte agua justa sobre la pista de arena (escena de Djehutihotep).', en: 'A worker at the prow pours measured water onto the sand track (Djehutihotep scene).' } },
      { title: { es: 'Arranque con palanca trasera', en: 'Rear lever breakaway' }, detail: { es: 'Palancas en la zaga vencen la fricción estática inicial mientras tiran las hileras de cuerdas.', en: 'Rear levers break static friction as rope teams pull in unison.' } },
      { title: { es: 'Deslizamiento continuo', en: 'Steady glide' }, detail: { es: 'La arena rigidificada soporta los patines sin hundirse multiplicando la eficacia del equipo.', en: 'Stiffened damp sand supports the runners without rutting, halving labor.' } },
    ],
  },

  'hatnub-ramp-rocker': {
    modelId: 'hatnub-ramp-rocker',
    badge: { es: 'RAMPA HATNUB Y CUNA DE BALANCEO', en: 'HATNUB RAMP & ROCKING CRADLE' },
    principle: {
      es: 'La rampa empinada de Hatnub (>=20%) combina escaleras laterales con postes de madera que actúan como poleas fijas para multiplicar la tracción; complementada por cunas de balanceo (Choisy/Zimmer) para ascender bloques hilada a hilada.',
      en: 'The steep Hatnub ramp (>=20%) pairs flanking staircases with timber bollard posts acting as rope pulleys, alongside Choisy/Zimmer rocking cradles to step blocks upward.',
    },
    metrics: [
      { label: { es: 'Pendiente Hatnub', en: 'Hatnub slope' }, value: '≥ 20 %' },
      { label: { es: 'Sistema', en: 'Mechanism' }, value: 'Postes-polea + cuna' },
      { label: { es: 'Evidencia', en: 'Evidence' }, value: 'IFAO 2018' },
    ],
    forceLegend: {
      es: 'Retorno de cuerdas alrededor de postes de anclaje + equilibrio de la cuna',
      en: 'Rope wrap tension around bollard posts + rocking cradle balance',
    },
    steps: [
      { title: { es: 'Reenvío en postes', en: 'Bollard rope wrap' }, detail: { es: 'Las cuerdas rodean los postes empotrados en la rampa permitiendo tirar cuesta abajo con el peso corporal.', en: 'Hauling ropes loop around timber posts so crews pull downhill using body weight.' } },
      { title: { es: 'Ascenso por rampa', en: 'Ramp ascent' }, detail: { es: 'El trineo remonta la rampa de piedra y adobe entre las dos escaleras laterales.', en: 'The sledge climbs the central ramp flanked by stepped haulage stairs.' } },
      { title: { es: 'Balanceo en cuna (Choisy)', en: 'Cradle rocking (Choisy)' }, detail: { es: 'Al bascular la cuna semicircular se introducen calzos bajo cada lado alternativamente.', en: 'Rocking the curved cradle lets workers insert timber shims under each side.' } },
      { title: { es: 'Asiento en la hilada', en: 'Course placement' }, detail: { es: 'Alcanzada la cota superior, el sillar se desliza horizontalmente a su lecho definitivo.', en: 'Once level with the upper course, the block slides horizontally into place.' } },
    ],
  },

  'nile-barge': {
    modelId: 'nile-barge',
    badge: { es: 'LOGÍSTICA FLUVIAL · DIARIO DE MERER', en: 'NILE LOGISTICS · MERER PAPYRUS' },
    principle: {
      es: 'El Diario de Merer (Wadi al-Jarf, IV dinastía) documenta equipos de ~40 barqueros transportando caliza blanca de Tura en embarcaciones de madera cosida a través del Nilo y canales artificiales hasta el pie de Guiza.',
      en: 'The Diary of Merer (Wadi al-Jarf, 4th Dynasty) records crews of ~40 boatmen shipping white Tura limestone in sewn-plank cedar barges through Nile canals right to Giza.',
    },
    metrics: [
      { label: { es: 'Ruta Tura–Guiza', en: 'Tura–Giza run' }, value: '2–3 días / viaje' },
      { label: { es: 'Tripulación', en: 'Crew' }, value: '~40 hombres (Phyle)' },
      { label: { es: 'Carga', en: 'Cargo' }, value: '30 – 80 t caliza' },
    ],
    forceLegend: {
      es: 'Empuje hidrostático de flotación + propulsión sincronizada de remos',
      en: 'Hydrostatic buoyancy + synchronized oar propulsion',
    },
    steps: [
      { title: { es: 'Embarque en Tura', en: 'Loading at Tura' }, detail: { es: 'Los bloques finos de revestimiento se cargan sobre la cubierta reforzada durante la crecida.', en: 'Fine casing blocks are loaded onto braced decks during Nile inundation.' } },
      { title: { es: 'Navegación por canal', en: 'Canal transit' }, detail: { es: 'El casco cosido con cuerdas de papiro aprovecha los canales excavados hasta la meseta.', en: 'The rope-sewn cedar hull glides along excavated harbor canals to the plateau.' } },
      { title: { es: 'Control en Ro-She Khufu', en: 'Harbor inspection' }, detail: { es: 'El visir Ankhaf supervisa el recuento diario de bloques en el puerto de la pirámide.', en: 'Vizier Ankhhaf oversees daily stone tallies at the pyramid harbor.' } },
      { title: { es: 'Desembarco a trineo', en: 'Offload to sledge' }, detail: { es: 'Los sillares pasan directamente del muelle a los trineos de rampa a pocos metros de la base.', en: 'Blocks transfer straight from quay to sledges meters from the pyramid base.' } },
    ],
  },

  'greek-trispastos': {
    modelId: 'greek-trispastos',
    badge: { es: 'IZADO CLÁSICO · C. 515 A.C.', en: 'CLASSICAL HOISTING · C. 515 BC' },
    principle: {
      es: 'La cabria griega combina un bastidor inclinado en A, poleas compuestas (trispastos 3:1), torno manual y llaves de izado (tenazas o lewis en cola de milano) centradas sobre el centro de gravedad del mármol.',
      en: 'The Greek A-frame crane pairs compound pulleys (trispastos 3:1), a manual windlass, and lewis/tongs anchored directly above the marble block’s center of gravity.',
    },
    metrics: [
      { label: { es: 'Ventaja mecánica', en: 'Mech. advantage' }, value: '3 : 1 a 5 : 1' },
      { label: { es: 'Carga típica', en: 'Typical lift' }, value: '0,4 – 4 t' },
      { label: { es: 'Agarre', en: 'Grip' }, value: 'Tenaza / Lewis' },
    ],
    forceLegend: {
      es: 'Compresión en piernas de madera + tensión en vientos y aparejo de poleas',
      en: 'Compression in A-frame legs + tension in guy ropes and pulley falls',
    },
    steps: [
      { title: { es: 'Anclaje de tenazas / lewis', en: 'Tongs / lewis lock' }, detail: { es: 'La llave de hierro encaja en la mortaja superior o tenazas muerden los rebajes laterales.', en: 'The iron lewis locks inside a dovetail mortise or tongs grip side sockets.' } },
      { title: { es: 'Izado mediante cabrestante', en: 'Windlass hoisting' }, detail: { es: 'Al girar las barras del torno, el aparejo de 3 poleas multiplica la fuerza elevando el sillar.', en: 'Turning windlass bars multiplies force through 3 sheaves to lift the ashlar.' } },
      { title: { es: 'Bamboleo hacia el muro', en: 'Boom luffing' }, detail: { es: 'Aflojando y tensando los vientos traseros se posiciona el bloque sobre la hilada exacta.', en: 'Adjusting rear guy lines swings the marble over its exact bed position.' } },
      { title: { es: 'Descenso y cierre kataphrage', en: 'Seating & release' }, detail: { es: 'El bloque asienta suavemente y la llave lewis se extrae desde arriba sin dañar aristas.', en: 'The block settles cleanly and the lewis withdraws vertically without chipping.' } },
    ],
  },

  'treadwheel-crane': {
    modelId: 'treadwheel-crane',
    badge: { es: 'POLYSPASTOS / MAGNA ROTA', en: 'TREADWHEEL CRANE' },
    principle: {
      es: 'Una gran rueda de madera (tympanum / magna rota) accionada por 2 operarios caminando en su interior gira un eje pequeño que arrolla el cable a través de un polipasto múltiple, multiplicando la fuerza hasta ~30:1.',
      en: 'A giant wooden treadwheel powered by 2 workers walking inside turns a narrow axle shaft winding cable through multi-sheave pulleys for up to ~30:1 mechanical advantage.',
    },
    metrics: [
      { label: { es: 'Diámetro rueda', en: 'Wheel diameter' }, value: '4,0 – 5,5 m' },
      { label: { es: 'Capacidad', en: 'Capacity' }, value: '3 – 6 toneladas' },
      { label: { es: 'Operarios', en: 'Crew' }, value: '2 en rueda + 1 guía' },
    ],
    forceLegend: {
      es: 'Par amplificado (radio rueda / radio eje) × multiplicación del polipasto',
      en: 'Amplified torque (wheel radius / axle radius) × pulley block ratio',
    },
    steps: [
      { title: { es: 'Tracción interior humana', en: 'Human treadwheel torque' }, detail: { es: 'Los operarios caminan dentro de la rueda convirtiendo su peso en par continuo y estable.', en: 'Workers walk inside the spoked wheel turning body weight into steady torque.' } },
      { title: { es: 'Reducción en el tambor', en: 'Axle drum gearing' }, detail: { es: 'El gran diámetro de la rueda frente al estrecho eje multiplica la tensión del cable.', en: 'The large wheel-to-axle ratio amplifies rope tension dramatically.' } },
      { title: { es: 'Multiplicación en polipasto', en: 'Polyspastos sheaves' }, detail: { es: 'Cinco o más poleas (pentaspastos / polyspastos) elevan sillares de hasta 6 toneladas.', en: 'Five or more sheaves hoist heavy ashlar blocks up to 6 tonnes.' } },
      { title: { es: 'Giro y asentamiento en altura', en: 'High-altitude placement' }, detail: { es: 'La pluma orienta la piedra sobre el muro o bóveda, remontando la grúa según crece la obra.', en: 'The jib swings the stone onto the rising wall as the crane climbs with the edifice.' } },
    ],
  },

  'archimedes-screw': {
    modelId: 'archimedes-screw',
    badge: { es: 'HIDRÁULICA DE VITRUVIO X', en: 'VITRUVIUS BOOK X HYDRAULICS' },
    principle: {
      es: 'Una hélice de tablas selladas con brea dentro de un tambor inclinado (30°–37°) captura bolsas de agua en el nivel inferior y las asciende continuamente al rotar, desaguando cimentaciones y puertos.',
      en: 'A pitched helical screw sealed inside an inclined wooden cylinder (30°–37°) scoops pockets of water at the lower intake and raises them continuously to dewater foundations.',
    },
    metrics: [
      { label: { es: 'Inclinación', en: 'Tilt angle' }, value: '30° – 37° (3:4:5)' },
      { label: { es: 'Caudal', en: 'Flow rate' }, value: '~150 L / min' },
      { label: { es: 'Fuente', en: 'Source' }, value: 'Vitruvio X.6' },
    ],
    forceLegend: {
      es: 'Rotación del husillo + transporte continuo de bolsas de agua contra gravedad',
      en: 'Helical rotation + upward water pocket transport against gravity',
    },
    steps: [
      { title: { es: 'Inmersión en el canal', en: 'Channel intake' }, detail: { es: 'El extremo inferior del cilindro se sumerge en la zanja inundada o ataguía de cimentación.', en: 'The lower mouth dips into the flooded foundation cofferdam or canal.' } },
      { title: { es: 'Rotación por pedal o manivela', en: 'Tread / crank drive' }, detail: { es: 'Un operario hace girar el cilindro exterior apoyado sobre cojinetes de hierro.', en: 'An operator rotates the pitched barrel riding on iron end pivots.' } },
      { title: { es: 'Ascenso por cámaras helicoidales', en: 'Helical chamber lift' }, detail: { es: 'Cada espira encierra un volumen constante de agua que sube sin retroceder.', en: 'Each helical turn traps a pocket of water rising steadily without backflow.' } },
      { title: { es: 'Descarga en canal superior', en: 'Upper trough discharge' }, detail: { es: 'El agua se evacua continuamente manteniendo seca la excavación de obra.', en: 'Water discharges into the upper launder keeping the construction pit dry.' } },
    ],
  },

  'vault-centering': {
    modelId: 'vault-centering',
    badge: { es: 'CIMBRA Y DESCIMBRADO', en: 'ARCH CENTERING & DECENTERING' },
    principle: {
      es: 'La cimbra (armatura) de madera triangulada sostiene las dovelas durante la construcción; una vez colocada la clave central, se aflojan las cuñas de descimbrado y el arco entra en compresión autoportante.',
      en: 'A triangulated timber centering frame supports stone voussoirs during erection; once the central keystone locks, striking wedges release the frame so the arch becomes self-supporting.',
    },
    metrics: [
      { label: { es: 'Apoyo', en: 'Support' }, value: 'Mechinales / Ménsulas' },
      { label: { es: 'Secuencia', en: 'Sequence' }, value: 'Simétrica → Clave' },
      { label: { es: 'Reutilización', en: 'Reuse' }, value: 'Por crujías' },
    ],
    forceLegend: {
      es: 'Descenso de dovelas + activación del arco a compresión tras el descimbrado',
      en: 'Voussoir placement + compressive arch line activation upon decentering',
    },
    steps: [
      { title: { es: 'Montaje de la cimbra', en: 'Centering assembly' }, detail: { es: 'Cerchas de madera se apoyan sobre mechinales y cuñas dobles de madera dura.', en: 'Timber trusses seat onto wall putlog corbels via paired striking wedges.' } },
      { title: { es: 'Colocación simétrica de dovelas', en: 'Symmetric voussoirs' }, detail: { es: 'Se asciende por ambos lados a la vez para evitar deformaciones asimétricas de la madera.', en: 'Stones rise evenly from both springings to prevent frame distortion.' } },
      { title: { es: 'Encaje de la clave', en: 'Locking the keystone' }, detail: { es: 'La dovela clave cierra el anillo geométrico completando el camino de compresiones.', en: 'The central keystone closes the geometric ring completing the thrust path.' } },
      { title: { es: 'Descimbrado controlado', en: 'Controlled striking' }, detail: { es: 'Al retirar cuñas la cimbra baja milímetros, el arco entra en carga y el armazón pasa a la siguiente crujía.', en: 'Striking the wedges drops the frame safely so it advances to the next bay.' } },
    ],
  },

  'fontana-castello': {
    modelId: 'fontana-castello',
    badge: { es: 'CASTELLO DE FONTANA · 1586', en: 'FONTANA CASTELLO · 1586' },
    principle: {
      es: 'Domenico Fontana levantó una torre de madera arriostrada (Castello) rodeando el obelisco vaticano de 327 toneladas, sincronizando 40 cabrestantes (argani), 900 hombres y 75 caballos mediante toques de trompeta y campana.',
      en: 'Domenico Fontana built a braced timber tower (Castello) around the 327-tonne Vatican obelisk, synchronizing 40 capstans (argani), 900 men, and 75 horses by trumpet and bell signals.',
    },
    metrics: [
      { label: { es: 'Masa obelisco', en: 'Obelisk mass' }, value: '327 toneladas' },
      { label: { es: 'Cabrestantes', en: 'Capstans' }, value: '40 argani radiales' },
      { label: { es: 'Operarios', en: 'Workforce' }, value: '900 hombres · 75 cab.' },
    ],
    forceLegend: {
      es: 'Tensiones radiales convergentes de 40 cabrestantes + compresión en la torre Castello',
      en: 'Converging radial tensions from 40 capstans + Castello tower compression',
    },
    steps: [
      { title: { es: 'Enfundado y torre Castello', en: 'Casing & Castello tower' }, detail: { es: 'El monolito se protege con esteras, tablones y flejes de hierro dentro de la torre de 25 m.', en: 'The monolith is wrapped in mats, planks, and iron bands inside the 25 m tower.' } },
      { title: { es: 'Despliegue de 40 argani', en: '40 radial capstans' }, detail: { es: 'Los cabrestantes se disponen en abanico alrededor de la plaza conectando poleas dobles.', en: 'Capstans fan out around the piazza feeding heavy double-block tackles.' } },
      { title: { es: 'Izado por señal sonora', en: 'Synchronized lift' }, detail: { es: 'Al toque de trompeta giran todos a la vez; al tañido de campana se detienen instantáneamente.', en: 'Trumpet blasts start uniform rotation; a bell halts every winch instantly.' } },
      { title: { es: 'Asiento sobre leones de bronce', en: 'Pedestal seating' }, detail: { es: 'El obelisco desciende verticalmente sobre los cuatro apoyos de bronce en el centro de San Pedro.', en: 'The obelisk lowers onto four bronze supports at the center of St. Peter’s Square.' } },
    ],
  },

  'leupold-screw-pulley': {
    modelId: 'leupold-screw-pulley',
    badge: { es: 'THEATRUM MACHINARUM · 1725', en: 'THEATRUM MACHINARUM · 1725' },
    principle: {
      es: 'Jacob Leupold sistematiza la ventaja mecánica ilustrada: husillos roscados en trípodes de elevación y aparejos de poleas compuestas permiten izados de precisión con mínimo esfuerzo humano.',
      en: 'Jacob Leupold systematizes Enlightenment mechanical advantage: threaded lifting jackscrews in braced tripods and compound tackle blocks achieve precision lifts with minimal effort.',
    },
    metrics: [
      { label: { es: 'Ventaja husillo', en: 'Screw ratio' }, value: '2πr / paso (~40:1)' },
      { label: { es: 'Tratado', en: 'Treatise' }, value: 'Leupold 1725' },
      { label: { es: 'Bloqueo', en: 'Safety' }, value: 'Autoblocante' },
    ],
    forceLegend: {
      es: 'Conversión de par rotatorio en empuje vertical + compresión del trípode',
      en: 'Rotational torque converted into vertical thrust + tripod leg compression',
    },
    steps: [
      { title: { es: 'Plantado del trípode', en: 'Tripod setup' }, detail: { es: 'Tres mástiles arriostrados en vértice centran la tuerca de bronce sobre el bloque.', en: 'Three braced legs center the heavy bronze nut above the stone.' } },
      { title: { es: 'Enganche de herrajes', en: 'Iron rigging lock' }, detail: { es: 'Ganchos forjados y cadenas abrazan la carga eliminando deslizamientos.', en: 'Forged iron hooks and chains lock the block securely.' } },
      { title: { es: 'Giro del husillo roscado', en: 'Jackscrew rotation' }, detail: { es: 'Las palancas giran la tuerca elevando suavemente toneladas con paso milimétrico.', en: 'Lever bars turn the screw lifting multi-tonne loads millimeter by millimeter.' } },
      { title: { es: 'Retención autoblocante', en: 'Self-locking hold' }, detail: { es: 'El rozamiento de la rosca impide caídas accidentales durante el ajuste final.', en: 'Thread friction prevents accidental drop during final stone positioning.' } },
    ],
  },

  'eiffel-climbing-crane': {
    modelId: 'eiffel-climbing-crane',
    badge: { es: 'GRÚA TREPADORA · EIFFEL 1887', en: 'EIFFEL CLIMBING CRANE · 1887' },
    principle: {
      es: 'Cuatro grúas de vapor de celosía de 12 toneladas trepan por las propias vías inclinadas de los ascensores de la Torre Eiffel, izando 18.038 piezas prefabricadas (≤3 t) con tolerancia de décimas de milímetro.',
      en: 'Four 12-tonne lattice steam cranes climb directly up the Eiffel Tower’s inclined elevator rails, hoisting 18,038 prefabricated wrought-iron parts (≤3 t) to sub-millimeter tolerances.',
    },
    metrics: [
      { label: { es: 'Capacidad pieza', en: 'Piece lift' }, value: '≤ 3 t / ≤ 5 m' },
      { label: { es: 'Total piezas', en: 'Total parts' }, value: '18.038 elementos' },
      { label: { es: 'Plazo montaje', en: 'Build time' }, value: '2 años, 2 meses' },
    ],
    forceLegend: {
      es: 'Ascenso por carril inclinado + momento equilibrado en pluma de celosía',
      en: 'Inclined rail climbing thrust + balanced jib lattice moment',
    },
    steps: [
      { title: { es: 'Anclaje al carril del pilar', en: 'Rail anchoring' }, detail: { es: 'La grúa se atornilla sobre las vigas definitivas del ascensor en cada pilar inclinado.', en: 'The crane bolts onto the permanent elevator tracks inside each inclined leg.' } },
      { title: { es: 'Izado de la celosía', en: 'Truss hoisting' }, detail: { es: 'El motor de vapor eleva la pieza pre-remachada en fábrica hasta el nivel de trabajo.', en: 'The steam winch lifts the shop-riveted truss panel up to the work deck.' } },
      { title: { es: 'Alineación y remachado', en: 'Alignment & riveting' }, detail: { es: 'Pasadores cónicos alinean los taladros y la cuadrilla remacha el nudo en caliente.', en: 'Drift pins align bolt holes before the crew hot-rivets the gusset plate.' } },
      { title: { es: 'Trepado al nivel superior', en: 'Self-climbing step' }, detail: { es: 'La propia grúa se iza un tramo adicional sobre la nueva estructura terminada.', en: 'The crane jacks itself up another bay along the newly completed ironwork.' } },
    ],
  },

  'hydraulic-caisson': {
    modelId: 'hydraulic-caisson',
    badge: { es: 'AIRE COMPRIMIDO Y HIDRÁULICA', en: 'PNEUMATIC CAISSON & HYDRAULICS' },
    principle: {
      es: 'El cajón neumático inyecta aire comprimido en la cámara de excavación bajo el lecho del río impidiendo la entrada de agua, mientras gatos hidráulicos y frenos de seguridad Otis revolucionan la cimentación y el rascacielos.',
      en: 'Pneumatic caissons pressurize a submerged excavation chamber to keep river water out while hydraulic jacks and Otis safety brakes unlock deep piers and skyscrapers.',
    },
    metrics: [
      { label: { es: 'Presión aire', en: 'Air pressure' }, value: '2 – 3,5 atm' },
      { label: { es: 'Gatos Eiffel', en: 'Eiffel jacks' }, value: '800 t c/u (16 ud.)' },
      { label: { es: 'Seguridad Otis', en: 'Otis safety' }, value: 'Trinquete 1854' },
    ],
    forceLegend: {
      es: 'Equilibrio entre presión neumática interior y presión hidrostática del río',
      en: 'Balance between internal pneumatic pressure and hydrostatic water head',
    },
    steps: [
      { title: { es: 'Hundimiento del cajón', en: 'Caisson sinking' }, detail: { es: 'La cámara metálica hermética se fondea en el lecho del río cargada por la mampostería superior.', en: 'The airtight steel/timber chamber sinks under the weight of rising masonry.' } },
      { title: { es: 'Presurización neumática', en: 'Air pressurization' }, detail: { es: 'Compresores equilibran la presión del agua exterior para excavar en seco bajo el nivel freático.', en: 'Air compressors match external water pressure so crews dig dry below river level.' } },
      { title: { es: 'Relleno hasta roca firme', en: 'Bedrock concreting' }, detail: { es: 'Alcanzada la roca sana, la cámara de trabajo se rellena definitivamente con hormigón.', en: 'Once bedrock is reached, the working chamber is permanently filled with concrete.' } },
      { title: { es: 'Nivelación hidráulica', en: 'Hydraulic leveling' }, detail: { es: 'Gatos hidráulicos de 800 t corrigen al milímetro la verticalidad antes del cierre estructural.', en: '800-tonne hydraulic jacks trim pier elevation to millimeter accuracy.' } },
    ],
  },

  'tower-crane-slipform': {
    modelId: 'tower-crane-slipform',
    badge: { es: 'GRÚA TORRE Y ENCOFRADO DESLIZANTE', en: 'TOWER CRANE & SLIPFORM' },
    principle: {
      es: 'La grúa torre eléctrica giratoria (Liebherr 1949) barre todo el solar desde un mástil esbelto con contrapeso, sirviendo hormigón y paneles prefabricados a encofrados deslizantes continuos.',
      en: 'The slewing electric tower crane sweeps the full building footprint from a slender counterweighted mast, feeding concrete and precast panels into continuous slipforms.',
    },
    metrics: [
      { label: { es: 'Alcance pluma', en: 'Jib reach' }, value: '30 – 75 m' },
      { label: { es: 'Slipform', en: 'Slipform speed' }, value: '2 – 4 m / día' },
      { label: { es: 'Energía', en: 'Drive' }, value: 'Eléctrica trifásica' },
    ],
    forceLegend: {
      es: 'Equilibrio momento pluma-contrapeso + ascenso continuo del encofrado',
      en: 'Jib-counterweight moment balance + continuous slipform jacking',
    },
    steps: [
      { title: { es: 'Giro y carro radial', en: 'Slewing & trolley' }, detail: { es: 'La corona gira 360° y el carro desplaza el cubo de hormigón hasta el punto exacto.', en: 'The 360° slewing ring and radial trolley position the concrete bucket precisely.' } },
      { title: { es: 'Vertido continuo en núcleo', en: 'Continuous core pour' }, detail: { es: 'El hormigón se vierte por capas dentro del anillo de encofrado deslizante.', en: 'Concrete pours continuously inside the perimeter slipform collar.' } },
      { title: { es: 'Ascenso por gatos hidráulicos', en: 'Hydraulic jacking' }, detail: { es: 'Los gatos trepan por barras embebidas elevando el encofrado conforme fragua la base.', en: 'Hydraulic jacks climb embedded rods, lifting forms as lower concrete sets.' } },
      { title: { es: 'Montaje de forjados y fachada', en: 'Slabs & facade' }, detail: { es: 'La grúa posiciona forjados y muros cortina alrededor del núcleo rígido adelantado.', en: 'The crane sets floor slabs and curtain-wall modules around the ahead-of-schedule core.' } },
    ],
  },

  'robotic-arm-climber': {
    modelId: 'robotic-arm-climber',
    badge: { es: 'ROBÓTICA 6 EJES Y TELEMETRÍA', en: '6-AXIS ROBOTICS & TELEMETRY' },
    principle: {
      es: 'Brazos robóticos articulados de 6 grados de libertad y plataformas autotrepadoras guiadas por telemetría BIM ensamblan módulos paramétricos, soldaduras de precisión o ladrillos con control en lazo cerrado.',
      en: '6-DOF articulated industrial robotic arms and BIM-guided self-climbing platforms assemble parametric modules, precision welds, and masonry under closed-loop sensor feedback.',
    },
    metrics: [
      { label: { es: 'Libertad', en: 'Kinematics' }, value: '6 ejes articulados' },
      { label: { es: 'Repetibilidad', en: 'Repeatability' }, value: '± 0,05 mm' },
      { label: { es: 'Control', en: 'Control' }, value: 'Telemetría BIM 4D' },
    ],
    forceLegend: {
      es: 'Cinemática inversa de 6 articulaciones + envolvente anticolisión BIM',
      en: '6-joint inverse kinematics + real-time BIM anti-collision envelope',
    },
    steps: [
      { title: { es: 'Lectura del gemelo BIM', en: 'BIM twin ingestion' }, detail: { es: 'El controlador descarga coordenadas espaciales y orientación exacta de cada módulo.', en: 'The controller ingests spatial coordinates and orientation for each component.' } },
      { title: { es: 'Toma y posicionamiento 6 ejes', en: '6-axis pick & place' }, detail: { es: 'La pinza neumática toma la pieza y calcula la trayectoria óptima sin colisiones.', en: 'The vacuum/servo gripper picks the piece along a clash-free spline.' } },
      { title: { es: 'Verificación óptica en lazo cerrado', en: 'Closed-loop optical QC' }, detail: { es: 'Sensores láser corrigen micro-desviaciones térmicas o de asentamiento en tiempo real.', en: 'Laser sensors compensate thermal or structural drift in real time.' } },
      { title: { es: 'Fijación automatizada', en: 'Automated fastening' }, detail: { es: 'Atornillado, adhesivo o soldadura robotizada consolidan la envolvente modular.', en: 'Robotic screwing, bonding, or welding locks the modular assembly.' } },
    ],
  },

  // ═══════════════════ STRUCTURAL SYSTEMS ═══════════════════

  'ziggurat-pyramid-masonry': {
    modelId: 'ziggurat-pyramid-masonry',
    badge: { es: 'ESTRUCTURA MASIVA ESCALONADA', en: 'STEPPED MASSIVE MASONRY' },
    principle: {
      es: 'Pirámides y zigurats trabajan puramente a compresión mediante hiladas masivas en talud; en Mesopotamia el núcleo de adobe armado con esteras de caña se protege con una piel impermeable de ladrillo cocido y betún con drenajes (weep-holes).',
      en: 'Pyramids and ziggurats work purely in compression via battered massive courses; Mesopotamian reed-reinforced adobe cores are clad in bitumen-mortared fired brick with weep-holes.',
    },
    metrics: [
      { label: { es: 'Trabajo', en: 'Behavior' }, value: 'Compresión pura' },
      { label: { es: 'Talud', en: 'Slope angle' }, value: '51°50′ (Guiza)' },
      { label: { es: 'Drenaje', en: 'Drainage' }, value: 'Weep-holes / esteras' },
    ],
    forceLegend: {
      es: 'Descenso piramidal de compresiones + bóveda de descarga sobre cámaras',
      en: 'Pyramidal compressive load spread + relieving chevrons over chambers',
    },
    steps: [
      { title: { es: 'Cimentación en roca nivelada', en: 'Leveled bedrock base' }, detail: { es: 'Se talla una plataforma perimetral horizontal capaz de repartir millones de toneladas.', en: 'A horizontal rock terrace is leveled to carry millions of tonnes.' } },
      { title: { es: 'Núcleo escalonado y esteras', en: 'Stepped core & reed mats' }, detail: { es: 'Hiladas de bloques o adobe con capas de caña/drenaje disipan empujes y humedad interna.', en: 'Stepped masonry or reed-mat adobe layers equalize settlement and moisture.' } },
      { title: { es: 'Cámaras de descarga en chevron', en: 'Relieving chevron chambers' }, detail: { es: 'Vigas de granito y pares inclinados desvían la carga superior lejos de las cámaras huecas.', en: 'Granite beams and pitched chevrons deflect mass away from hollow chambers.' } },
      { title: { es: 'Piel exterior fina', en: 'Precision outer skin' }, detail: { es: 'Caliza blanca de Tura en junta seca o ladrillo cocido con betún sellan el monumento.', en: 'Dry-jointed Tura limestone or bitumen-mortared brick seals the edifice.' } },
    ],
  },

  'hypostyle-lintel': {
    modelId: 'hypostyle-lintel',
    badge: { es: 'SISTEMA ADINTELADO HIPÓSTILO', en: 'HYPOSTYLE POST-AND-LINTEL' },
    principle: {
      es: 'La piedra resiste muy bien la compresión pero es frágil a tracción por flexión: los dinteles monolíticos limitan las luces entre ejes (~3–5 m), generando bosques de gruesas columnas con ábacos de reparto como en Karnak.',
      en: 'Stone excels in compression but snaps under bending tension: monolithic stone architraves limit spans (~3–5 m), creating dense forests of massive columns like Karnak.',
    },
    metrics: [
      { label: { es: 'Luz piedra', en: 'Stone span' }, value: '3,0 – 5,5 m máx.' },
      { label: { es: 'Altura Karnak', en: 'Karnak height' }, value: '21 m (nave central)' },
      { label: { es: 'Esfuerzo crítico', en: 'Critical stress' }, value: 'Tracción en cara inf.' },
    ],
    forceLegend: {
      es: 'Flexión del dintel (compresión arriba / tracción abajo) → bajada axial por columnas',
      en: 'Lintel bending (top compression / bottom tension) → axial column transfer',
    },
    steps: [
      { title: { es: 'Tambores de fuste', en: 'Column shaft drums' }, detail: { es: 'Se alzan columnas gruesas de arenisca sobre zapatas anchas que reducen presión al terreno.', en: 'Thick sandstone columns rise from wide footings to minimize soil bearing stress.' } },
      { title: { es: 'Capitel campaniforme y ábaco', en: 'Capital & abacus' }, detail: { es: 'El capitel ensancha el apoyo pero concentra el contacto en un ábaco central que evita fisuras.', en: 'The flared capital concentrates bearing onto a central abacus preventing edge spalling.' } },
      { title: { es: 'Colocación del arquitrabe', en: 'Architrave seating' }, detail: { es: 'Los bloques horizontales trabajan a flexión limitada con gran canto para contener tracciones.', en: 'Deep horizontal stone lintels span short bays to limit underside tension.' } },
      { title: { es: 'Losas y claristorio', en: 'Roof slabs & clerestory' }, detail: { es: 'La nave central más alta abre celosías de piedra que filtran luz cenital al santuario.', en: 'The taller central nave opens stone grilles filtering shafts of light inside.' } },
    ],
  },

  'greek-anathyrosis-order': {
    modelId: 'greek-anathyrosis-order',
    badge: { es: 'SILLERÍA SECA Y GRAPAS EN PLOMO', en: 'ANATHYROSIS & LEAD CLAMPS' },
    principle: {
      es: 'Sin mortero: cada sillar presenta anathyrosis (marco perimetral pulido y centro rebajado) logrando juntas <0,01 mm, unido sísmicamente mediante grapas de hierro en doble T bañadas en plomo fundido anticorrosión.',
      en: 'Zero mortar: each block features anathyrosis (a polished outer rim around a recessed center) achieving <0.01 mm joints, seismically tied with double-T iron clamps sealed in molten lead.',
    },
    metrics: [
      { label: { es: 'Anathyrosis', en: 'Contact rim' }, value: '5 – 15 cm pulido' },
      { label: { es: 'Conector', en: 'Connector' }, value: 'Hierro + plomo (H)' },
      { label: { es: 'Harmonia', en: 'Joint fit' }, value: '< 0,01 mm (Partenón)' },
    ],
    forceLegend: {
      es: 'Contacto perimetral anathyrosis + tracción sísmica absorbida por grapas en plomo',
      en: 'Anathyrosis rim contact + seismic tension absorbed by lead-sheathed clamps',
    },
    steps: [
      { title: { es: 'Labra de anathyrosis', en: 'Anathyrosis dressing' }, detail: { es: 'Se pule solo la banda exterior de 5–15 cm rebajando el núcleo para garantizar cierre perfecto.', en: 'Only the 5–15 cm outer rim is lapped smooth while the center is recessed.' } },
      { title: { es: 'Tallado de cajas de grapa', en: 'Clamp mortise cutting' }, detail: { es: 'Se abren cavidades en doble T en la cara superior de bloques adyacentes.', en: 'Double-T sockets are chiseled across the top beds of adjacent blocks.' } },
      { title: { es: 'Inserción y colado de plomo', en: 'Iron clamp & molten lead' }, detail: { es: 'El plomo fundido aísla el hierro del oxígeno y amortigua vibraciones sísmicas.', en: 'Molten lead seals iron from rust and cushions seismic shockwaves.' } },
      { title: { es: 'Entablamento y cubierta', en: 'Entablature & roof' }, detail: { es: 'Arquitrabe, friso de triglifos, cornisa y cubierta de madera con tejas coronan el orden.', en: 'Architrave, triglyph frieze, cornice, and timber-and-tile roof complete the order.' } },
    ],
  },

  'roman-concrete-dome': {
    modelId: 'roman-concrete-dome',
    badge: { es: 'OPUS CAEMENTICIUM Y CÚPULA', en: 'ROMAN CONCRETE & DOME' },
    principle: {
      es: 'Dos paramentos de ladrillo (opus testaceum) actúan como encofrado perdido para capas apisonadas a mano de cal viva + puzolana y árido graduado (de basalto en base a piedra pómez en la coronación, 43,3 m en el Panteón).',
      en: 'Brick facings (opus testaceum) act as permanent formwork for hand-laid lime-pozzolana mortar and graded aggregate—from dense basalt at base to volcanic pumice at the 43.3 m Pantheon crown.',
    },
    metrics: [
      { label: { es: 'Luz Panteón', en: 'Pantheon span' }, value: '43,30 m · óculo 8,9 m' },
      { label: { es: 'Fraguado', en: 'Curing' }, value: 'Hidráulico (puzolana)' },
      { label: { es: 'Aligeramiento', en: 'Weight grading' }, value: 'Basalto → Pómez' },
    ],
    forceLegend: {
      es: 'Meridianos de compresión + anillos de confinamiento y arcos de descarga',
      en: 'Meridional compression paths + hoop confinement & relieving arches',
    },
    steps: [
      { title: { es: 'Paramento de ladrillo perdido', en: 'Permanent brick facing' }, detail: { es: 'Ladrillos triangulares traban con el núcleo e integran arcos de descarga embebidos.', en: 'Triangular bricks bond into the core and integrate embedded relieving arches.' } },
      { title: { es: 'Apisonado de caementicium', en: 'Hand-laid caementicium' }, detail: { es: 'Mortero de cal-puzolana con piedra colocada a mano por capas horizontales (no fluido).', en: 'Lime-pozzolana mortar packed around hand-placed rubble layers.' } },
      { title: { es: 'Gradación de áridos y casetones', en: 'Graded aggregate & coffers' }, detail: { es: 'Al subir la cúpula el hormigón se aligera con toba y pómez y los casetones restan masa.', en: 'Rising layers switch to tuff and pumice while sunken coffers trim dead weight.' } },
      { title: { es: 'Anillo de compresión del óculo', en: 'Oculus compression ring' }, detail: { es: 'El óculo abierto elimina el punto más débil y trabaja como un anillo continuo en compresión.', en: 'The open oculus eliminates crown tension and locks into a pure compression ring.' } },
    ],
  },

  'gothic-flying-buttress': {
    modelId: 'gothic-flying-buttress',
    badge: { es: 'ESQUELETO GÓTICO Y EMPUJES', en: 'GOTHIC RIBBED THRUST SYSTEM' },
    principle: {
      es: 'El arco apuntado reduce el empuje horizontal; la bóveda de crucería concentra las cargas en 4 puntos y el arbotante traslada el empuje sobre las naves laterales hasta un contrafuerte lastrado por un pináculo, liberando el muro para vidrieras.',
      en: 'Pointed arches reduce outward thrust; ribbed vaults focus loads onto four points; flying buttresses bridge lateral thrusts across side aisles into pinnacle-weighted piers, freeing walls for stained glass.',
    },
    metrics: [
      { label: { es: 'Geometría', en: 'Geometry' }, value: 'Arco ojival + crucería' },
      { label: { es: 'Altura naves', en: 'Vault height' }, value: '33 – 48 m' },
      { label: { es: 'Pináculo', en: 'Pinnacle role' }, value: 'Verticaliza resultante' },
    ],
    forceLegend: {
      es: 'Línea de empujes desviada por arbotante y verticalizada por el peso del pináculo',
      en: 'Outward vault thrust channeled via flying buttress and steepened by pinnacle mass',
    },
    steps: [
      { title: { es: 'Pilares fasciculados y nervios', en: 'Clustered piers & ribs' }, detail: { es: 'Se levantan primero los nervios diagonales y ojivales sobre cimbras reutilizables.', en: 'Diagonal and pointed stone ribs rise first over reusable wooden centering.' } },
      { title: { es: 'Plementería ligera', en: 'Lightweight webbing' }, detail: { es: 'Los plementos de piedra delgada cierran los paños apoyando sobre el esqueleto de nervios.', en: 'Thin stone webbing fills vault compartments supported by the rib skeleton.' } },
      { title: { es: 'Salto del arbotante', en: 'Flying buttress bridge' }, detail: { es: 'El arco exterior intercepta el empuje lateral exactamente donde nace el arranque de la bóveda.', en: 'The exterior flyer intercepts lateral thrust precisely at the vault haunch.' } },
      { title: { es: 'Pináculo estabilizador', en: 'Stabilizing pinnacle' }, detail: { es: 'El peso vertical del pináculo inclina la resultante hacia el interior del contrafuerte.', en: 'Vertical pinnacle weight steers the combined resultant safely inside the pier base.' } },
    ],
  },

  'islamic-tapial-muqarnas': {
    modelId: 'islamic-tapial-muqarnas',
    badge: { es: 'TAPIAL, LADRILLO Y MOCÁRABES', en: 'TAPIAL, BRICK & MUQARNAS' },
    principle: {
      es: 'El tapial andalusí compacta tongadas de tierra-cal entre tableros (costales) pasados por agujas, mientras el mocárabe (muqarnas) resuelve la transición geométrica de planta cuadrada a cúpula mediante celdas prismáticas modulares voladas.',
      en: 'Andalusian tapial rams earth-lime lifts between bolted wooden shuttering boards, while modular muqarnas prismatic cells corbel upward to transition square bays into luminous domes.',
    },
    metrics: [
      { label: { es: 'Módulo tapial', en: 'Tapial lift' }, value: '0,85 – 0,95 m alto' },
      { label: { es: 'Calicastrado', en: 'Lime crust' }, value: 'Costra impermeable' },
      { label: { es: 'Mocárabe', en: 'Muqarnas' }, value: 'Celdas modulares 3D' },
    ],
    forceLegend: {
      es: 'Compactación por tongadas en tapial + equilibrio en voladizo de celdas mocárabes',
      en: 'Layered tapial ramming compaction + corbeled equilibrium of muqarnas tiers',
    },
    steps: [
      { title: { es: 'Armado de tapial (costales)', en: 'Tapial formwork setup' }, detail: { es: 'Dos tableros paralelos se fijan mediante agujas transversales y costaleras verticales.', en: 'Parallel shuttering boards clamp across putlog needles and vertical ribs.' } },
      { title: { es: 'Apisonado de tongadas', en: 'Layered ramming' }, detail: { es: 'Se compacta tierra, grava y cal en capas de ~10 cm reforzando la cara exterior (calicastrado).', en: 'Earth, gravel, and lime are rammed in 10 cm lifts with a lime-rich outer skin.' } },
      { title: { es: 'Hiladas de ladrillo y arcos', en: 'Brickwork & arches' }, detail: { es: 'Arcos de herradura y entrecruzados distribuyen cargas con aparejos en soga, tizón y espina.', en: 'Horseshoe and interlaced brick arches distribute loads across piers.' } },
      { title: { es: 'Ensamble de mocárabes', en: 'Muqarnas assembly' }, detail: { es: 'Celdas prismáticas prefabricadas en yeso o madera se cuelgan en niveles concéntricos.', en: 'Prefabricated plaster or cedar prismatic cells step inward tier by tier.' } },
    ],
  },

  'brunelleschi-herringbone': {
    modelId: 'brunelleschi-herringbone',
    badge: { es: 'ESPINA DE PEZ SIN CIMBRA · 1420', en: 'HERRINGBONE DOME · 1420' },
    principle: {
      es: 'Brunelleschi construye la cúpula octogonal de 45 m de Florencia en doble cáscara SIN cimbra central: cada hilada cónica trabaja como un anillo cerrado autoportante gracias a ladrillos verticales en espina de pez (spina pesce) y cadenas de piedra y madera.',
      en: 'Brunelleschi raises Florence’s 45 m octagonal double-shell dome WITHOUT full centering: inclined conical beds lock into self-supporting rings via vertical herringbone bricks (spina pesce) and tension chains.',
    },
    metrics: [
      { label: { es: 'Luz octogonal', en: 'Octagonal span' }, value: '45,5 m (doble cáscara)' },
      { label: { es: 'Traba clave', en: 'Lock pattern' }, value: 'Spina pesce + corda blanda' },
      { label: { es: 'Cadenas', en: 'Tension chains' }, value: 'Piedra + hierro + roble' },
    ],
    forceLegend: {
      es: 'Anillos cerrados en compresión circunferencial + cadenas perimetrales a tracción',
      en: 'Closed circumferential compression rings + stone/timber tension chains',
    },
    steps: [
      { title: { es: 'Doble cáscara y costillas', en: 'Double shell & ribs' }, detail: { es: 'Un cascarón grueso interior sostiene el peso; el exterior más ligero protege de la intemperie.', en: 'A thick inner shell carries load while the lighter outer shell shields against weather.' } },
      { title: { es: 'Hiladas en corda blanda', en: 'Corda blanda beds' }, detail: { es: 'Las hiladas describen suaves arcos inversos que evitan que los ladrillos resbalen hacia el vacío.', en: 'Slightly dipping bed curves keep wet bricks from sliding inward.' } },
      { title: { es: 'Traba en espina de pez', en: 'Herringbone locking' }, detail: { es: 'Ladrillos verticales dispuestos en espiral bloquean cada anillo horizontal antes de fraguar.', en: 'Spiraling vertical bricks lock each horizontal course before mortar cures.' } },
      { title: { es: 'Cadenas y cierre de linterna', en: 'Chains & lantern lock' }, detail: { es: 'Cadenas continuas de piedra grapada absorben empujes radiales y la linterna sella la clave.', en: 'Clamped stone chains absorb outward hoop thrust and the marble lantern locks the crown.' } },
    ],
  },

  'baroque-oval-dome': {
    modelId: 'baroque-oval-dome',
    badge: { es: 'BÓVEDA TABICADA Y TRIPLE CÚPULA', en: 'TIMBREL VAULT & TRIPLE DOME' },
    principle: {
      es: 'Las bóvedas tabicadas barrocas (como Desamparados en Valencia, 6 cm de espesor y 18,5 m de luz) y la triple cúpula de Wren en St. Paul combinan cáscaras delgadas de ladrillo sin cimbra con conos catenarios (Hooke) y cadenas de hierro.',
      en: 'Baroque timbrel vaults (6 cm thick over 18.5 m in Valencia) and Wren’s triple dome at St. Paul’s unite thin centerless brick shells with Hooke’s catenary brick cones and iron hoop chains.',
    },
    metrics: [
      { label: { es: 'Espesor tabicado', en: 'Timbrel shell' }, value: '60 – 100 mm (2 hojas)' },
      { label: { es: 'Principio Hooke', en: 'Hooke law' }, value: 'Catenaria invertida' },
      { label: { es: 'Atado radial', en: 'Hoop tie' }, value: 'Cadenas de hierro' },
    ],
    forceLegend: {
      es: 'Catenaria oculta de ladrillo portando la linterna + anillo metálico de tracción',
      en: 'Hidden catenary brick cone carrying the lantern + iron hoop tension ring',
    },
    steps: [
      { title: { es: 'Primera hoja con yeso rápido', en: 'First gypsum leaf' }, detail: { es: 'Ladrillos finos de plano fraguan en segundos con yeso, avanzando al aire sin cimbra.', en: 'Flat tiles bond in seconds with fast-setting gypsum, advancing freely in mid-air.' } },
      { title: { es: 'Doblado a contrajunta', en: 'Cross-joint second leaf' }, detail: { es: 'Una segunda capa con mortero de cal cruza las juntas convirtiendo la lámina en cáscara rígida.', en: 'A second lime-mortared tile layer staggers joints into a stiff thin shell.' } },
      { title: { es: 'Cono catenario oculto (Wren)', en: 'Hidden catenary cone' }, detail: { es: 'Un cono intermedio de ladrillo conduce el peso de la linterna directamente al tambor.', en: 'An intermediate brick cone channels heavy lantern loads straight into the drum.' } },
      { title: { es: 'Cadena perimetral de hierro', en: 'Iron tension ring' }, detail: { es: 'Flejes de hierro forjado zunchados en la base contienen el empuje hacia fuera.', en: 'Forged iron chains cinched around the drum base resist outward thrust.' } },
    ],
  },

  'iron-steel-truss': {
    modelId: 'iron-steel-truss',
    badge: { es: 'CELOSÍAS, ACERO Y HENNEBIQUE', en: 'IRON TRUSS, STEEL & RC' },
    principle: {
      es: 'La triangulación descompone la flexión en barras puras de compresión (cordón superior) y tracción (cordón inferior), calculables por estática gráfica (Culmann); el sistema Hennebique (1892) une hormigón a compresión con barras y estribos de acero a tracción.',
      en: 'Triangulated trusses split bending into pure compression (top chord) and tension (bottom chord) members verified by graphic statics, while Hennebique’s RC system pairs concrete compression with steel rebar & stirrups.',
    },
    metrics: [
      { label: { es: 'Cálculo', en: 'Analysis' }, value: 'Estática gráfica 1866' },
      { label: { es: 'Prefabricación', en: 'Kit system' }, value: 'Modulación en taller' },
      { label: { es: 'Patente HA', en: 'RC Patent' }, value: 'Hennebique 1892' },
    ],
    forceLegend: {
      es: 'Rojo: barras en compresión · Azul/Cian: barras en tracción · Nudos remachados',
      en: 'Red: compression chords · Cyan: tension chords · Riveted gusset nodes',
    },
    steps: [
      { title: { es: 'Laminación en taller', en: 'Mill rolling' }, detail: { es: 'El convertidor Bessemer (1856) lamina perfiles en I, U y angulares con resistencia uniforme.', en: 'Bessemer converters roll standardized I-beams and angles with uniform strength.' } },
      { title: { es: 'Triangulación isostática', en: 'Triangulated truss' }, detail: { es: 'Cada triángulo impide deformaciones angulares cubriendo grandes luces con mínimo peso.', en: 'Every triangle prevents angular shear, spanning vast halls at minimal dead weight.' } },
      { title: { es: 'Distribución de esfuerzos', en: 'Force separation' }, detail: { es: 'La carga superior comprime el cordón alto y tracciona el cordón bajo sin rotura frágil.', en: 'Overhead loads compress the top chord while tensioning the bottom tie cleanly.' } },
      { title: { es: 'Sinergia hormigón + acero', en: 'Concrete + rebar synergy' }, detail: { es: 'Estribos y barras dobladas absorben cortante y tracción logrando pórticos monolíticos.', en: 'Bent bars and stirrups carry shear and tension inside monolithic concrete frames.' } },
    ],
  },

  'modern-domino-curtain': {
    modelId: 'modern-domino-curtain',
    badge: { es: 'DOM-INO, PRETENSADO Y MURO CORTINA', en: 'DOM-INO, PRESTRESS & CURTAIN WALL' },
    principle: {
      es: 'La estructura puntual Dom-Ino (pilares retranqueados y losas planas) desliga la fachada del muro portante permitiendo muros cortina de vidrio; el hormigón pretensado (Freyssinet 1928) introduce compresión previa con cables de acero anulando fisuras.',
      en: 'The Dom-Ino point-column frame frees facades from load-bearing walls for glass curtain walls, while Freyssinet’s prestressing (1928) tensions steel tendons to eliminate concrete cracking.',
    },
    metrics: [
      { label: { es: 'Sistema', en: 'System' }, value: 'Dom-Ino 1914 / 5 Puntos' },
      { label: { es: 'Pretensado', en: 'Prestress' }, value: 'Freyssinet 1928' },
      { label: { es: 'Envolvente', en: 'Envelope' }, value: 'Muro cortina ligero' },
    ],
    forceLegend: {
      es: 'Bajada puntual por pilotis retranqueados + cables pretensados contraflecha',
      en: 'Point load transfer through recessed pilotis + prestressed tendon uplift',
    },
    steps: [
      { title: { es: 'Esqueleto de pilotis y losas', en: 'Pilotis & flat slabs' }, detail: { es: 'Pilares retranqueados crean voladizos perimetrales y planta completamente libre.', en: 'Recessed columns create perimeter cantilevers and completely free floor plans.' } },
      { title: { es: 'Tesado de cables (Freyssinet)', en: 'Tendon prestressing' }, detail: { es: 'Cables de alta resistencia comprimen la losa antes de recibir carga permitiendo luces esbeltas.', en: 'High-strength steel tendons pre-compress slabs for long, razor-thin spans.' } },
      { title: { es: 'Colgado del muro cortina', en: 'Curtain-wall hanging' }, detail: { es: 'Montantes de aluminio o bronce y vidrio flotado cuelgan del borde del forjado sin cargar muros.', en: 'Aluminum/bronze mullions and float glass hang directly from slab edges.' } },
      { title: { es: 'Cubierta jardín y luz continua', en: 'Roof garden & strip light' }, detail: { es: 'La ventana corrida y la terraza recuperan el suelo ocupado por la arquitectura.', en: 'Continuous ribbon glazing and roof terraces complete the Modern Movement canon.' } },
    ],
  },

  'clt-diagrid-3dprint': {
    modelId: 'clt-diagrid-3dprint',
    badge: { es: 'CLT CRUZADO, DIAGRID E IMPRESIÓN 3D', en: 'CLT LAYUP, DIAGRID & 3D PRINT' },
    principle: {
      es: 'El panel CLT encola 5–7 capas de madera con fibras rotadas 90° anulando la anisotropía y fijando carbono; las mallas diagrid eliminan pilares verticales y la extrusión robótica 3D imprime muros de hormigón sin encofrado.',
      en: 'Cross-Laminated Timber (CLT) glues 5–7 orthogonal wood plies at 90° eliminating anisotropy while storing carbon; diagrid lattices replace vertical columns and robotic gantries 3D-print concrete walls without formwork.',
    },
    metrics: [
      { label: { es: 'Capas CLT', en: 'CLT plies' }, value: '5 capas (0°/90°/0°/90°/0°)' },
      { label: { es: 'Peso vs HA', en: 'Weight vs RC' }, value: '1/5 del hormigón' },
      { label: { es: 'Tolerancia DfMA', en: 'DfMA fit' }, value: '± 1 mm fábrica' },
    ],
    forceLegend: {
      es: 'Rigidez bidireccional de capas ortogonales CLT + esfuerzos triangulados en diagrid',
      en: 'Bidirectional stiffness of 90° CLT plies + triangulated diagrid load paths',
    },
    steps: [
      { title: { es: 'Selección y cepillado laminar', en: 'Lamina grading' }, detail: { es: 'Tablas clasificadas mecánicamente se secan al 12% de humedad y se unen por finger-joint.', en: 'Stress-graded planks are kiln-dried to 12% moisture and finger-jointed.' } },
      { title: { es: 'Encolado ortogonal 0° / 90°', en: 'Orthogonal 0° / 90° layup' }, detail: { es: 'Cinco capas cruzadas perpendicularmente se prensan hidráulicamente formando una placa bidireccional.', en: 'Five cross-oriented plies are hydraulically pressed into a rigid two-way slab.' } },
      { title: { es: 'Mecanizado CNC y nudos', en: 'CNC milling & nodes' }, detail: { es: 'Huecos de ventanas, instalaciones y encajes metálicos salen mecanizados de fábrica.', en: 'Window openings, service chases, and steel connectors come pre-milled.' } },
      { title: { es: 'Ensamblaje en seco DfMA', en: 'Dry DfMA assembly' }, detail: { es: 'Montaje rápido, silencioso y desmontable con mínima huella de carbono incorporado.', en: 'Rapid, quiet, demountable erection with drastically lowered embodied carbon.' } },
    ],
  },
};

/**
 * Resolves the best-matching handcrafted 3D interactive model & 4-phase kinematic
 * simulation for ANY tool, machine, or structural system across all 9 eras.
 */
export function resolveConstructionSim(
  eraCode: string,
  kind: 'tools' | 'machines' | 'systems',
  item: ConstructionItem,
  index: number,
): ConstructionSimSpec {
  const hay = `${item.name} ${item.detail}`.toLowerCase();

  if (kind === 'tools') {
    if (hay.includes('dolerita') || hay.includes('percutor')) return SIM_SPECS['dolerite-pounder'];
    if (hay.includes('taladro tubular') || hay.includes('arena de cuarzo') || (hay.includes('tubular') && eraCode === 'I.1')) return SIM_SPECS['tubular-drill-saw'];
    if (hay.includes('codo real') || hay.includes('merkhet') || hay.includes('nivel en a')) return SIM_SPECS['royal-cubit-level'];
    if (hay.includes('molde') || hay.includes('horno') || hay.includes('adobe')) return SIM_SPECS['brick-mold-kiln'];
    if (hay.includes('cuñas') || hay.includes('pentélico')) return SIM_SPECS['quarry-wedges'];
    if (hay.includes('torno tambores') || hay.includes('empolion')) return SIM_SPECS['column-drum-lathe'];
    if (hay.includes('groma') || hay.includes('chorobates') || hay.includes('dioptra')) return SIM_SPECS['roman-groma-chorobates'];
    if (hay.includes('sagoma') || hay.includes('molduras')) return SIM_SPECS['baroque-sagoma'];
    if (hay.includes('cnc') || hay.includes('plasma') || hay.includes('corte láser') || hay.includes('robotiz')) return SIM_SPECS['cnc-laser-plasma'];
    if (hay.includes('escáner') || hay.includes('láser') || hay.includes('bim') || hay.includes('dron') || hay.includes('gemelo')) return SIM_SPECS['digital-lidar-cnc'];
    if (hay.includes('soldadura') || hay.includes('vibrador') || hay.includes('encofrado') || hay.includes('cross') || eraCode === 'I.8') return SIM_SPECS['welding-vibrator'];
    if (hay.includes('remach') || hay.includes('vapor') || hay.includes('máquina-herramienta') || hay.includes('estática') || eraCode === 'I.7') return SIM_SPECS['steam-riveter'];
    if (hay.includes('plantilla') || hay.includes('montea') || hay.includes('perspectiva') || hay.includes('ovalos') || hay.includes('compas')) return SIM_SPECS['stereotomy-template'];
    if (hay.includes('azuela') || hay.includes('carpinter') || hay.includes('cartabon') || hay.includes('hacha')) return SIM_SPECS['carpenter-adze'];
    if (hay.includes('cincel') || hay.includes('puntero') || hay.includes('pico') || hay.includes('escoda')) return SIM_SPECS['bronze-chisel'];
    return index % 2 === 0 ? SIM_SPECS['bronze-chisel'] : SIM_SPECS['stereotomy-template'];
  }

  if (kind === 'machines') {
    if (eraCode === 'I.1') {
      if (hay.includes('trineo') || hay.includes('arena húmeda') || hay.includes('senaquerib')) return SIM_SPECS['wet-sand-sled'];
      if (hay.includes('barco') || hay.includes('canal') || hay.includes('merer')) return SIM_SPECS['nile-barge'];
      return SIM_SPECS['hatnub-ramp-rocker'];
    }
    if (hay.includes('marco elevación') || hay.includes('agarres') || hay.includes('lewis') || hay.includes('trispastos') || hay.includes('polea compuesta')) return SIM_SPECS['greek-trispastos'];
    if (hay.includes('rampa') && eraCode === 'I.2') return SIM_SPECS['hatnub-ramp-rocker'];
    if (hay.includes('tornillo') && (hay.includes('agua') || hay.includes('villard'))) return SIM_SPECS['archimedes-screw'];
    if (hay.includes('cimbra') || hay.includes('mechinal') || hay.includes('andamiaje') || hay.includes('andamio')) return SIM_SPECS['vault-centering'];
    if (hay.includes('fontana') || hay.includes('obelisco') || hay.includes('leonardo')) return SIM_SPECS['fontana-castello'];
    if (hay.includes('cabrestante') && eraCode === 'I.6') return SIM_SPECS['leupold-screw-pulley'];
    if (hay.includes('rueda') || hay.includes('tympanum') || hay.includes('magna rota') || hay.includes('brunelleschi') || hay.includes('polyspastos') || hay.includes('cabrestante')) return SIM_SPECS['treadwheel-crane'];
    if (hay.includes('eiffel') || hay.includes('grúa de vapor')) return SIM_SPECS['eiffel-climbing-crane'];
    if (hay.includes('hidráulic') || hay.includes('neumátic') || hay.includes('otis') || hay.includes('ascensor seguro')) return SIM_SPECS['hydraulic-caisson'];
    if (hay.includes('telemetría') || hay.includes('automatizado') || hay.includes('pemp') || hay.includes('cremallera') || eraCode === 'I.9') return SIM_SPECS['robotic-arm-climber'];
    if (hay.includes('grúa torre') || hay.includes('deslizante') || hay.includes('montacargas') || eraCode === 'I.8') return SIM_SPECS['tower-crane-slipform'];
    return SIM_SPECS['treadwheel-crane'];
  }

  // Systems
  if (hay.includes('hipóstilo') || hay.includes('adintelado')) return SIM_SPECS['hypostyle-lintel'];
  if (hay.includes('zigurat') || hay.includes('adobe') || hay.includes('pirámide') || hay.includes('corbelada')) return SIM_SPECS['ziggurat-pyramid-masonry'];
  if (hay.includes('anathyrosis') || hay.includes('grapa') || hay.includes('empolion') || hay.includes('cercha siciliana')) return SIM_SPECS['greek-anathyrosis-order'];
  if (hay.includes('caementicium') || hay.includes('quadratum') || hay.includes('panteón') || hay.includes('signinum') || hay.includes('casetonada')) return SIM_SPECS['roman-concrete-dome'];
  if (hay.includes('arbotante') || hay.includes('cruceria') || hay.includes('apuntado')) return SIM_SPECS['gothic-flying-buttress'];
  if (hay.includes('tapial') || hay.includes('mudéjar') || hay.includes('mocárabe') || hay.includes('muqarnas') || hay.includes('par y nudillo')) return SIM_SPECS['islamic-tapial-muqarnas'];
  if (hay.includes('brunelleschi') || hay.includes('espina de pez') || hay.includes('selimiye') || hay.includes('estereotomia')) return SIM_SPECS['brunelleschi-herringbone'];
  if (hay.includes('tabicada') || hay.includes('ovales') || hay.includes('guarini') || hay.includes('wren') || hay.includes('a sacco')) return SIM_SPECS['baroque-oval-dome'];
  if (hay.includes('hierro') || hay.includes('acero') || hay.includes('hennebique') || hay.includes('kit')) return SIM_SPECS['iron-steel-truss'];
  if (hay.includes('dom-ino') || hay.includes('bauhaus') || hay.includes('cortina') && eraCode === 'I.8' || hay.includes('pretensado') || hay.includes('geodésica') || hay.includes('prefabricación pesada')) return SIM_SPECS['modern-domino-curtain'];
  if (hay.includes('clt') || hay.includes('diagrid') || hay.includes('impresión 3d') || hay.includes('dfma') || hay.includes('unitized') || hay.includes('rehabilitación')) return SIM_SPECS['clt-diagrid-3dprint'];
  return SIM_SPECS['roman-concrete-dome'];
}

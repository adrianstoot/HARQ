import { WorkItem } from '@/types/harq';

const A = 'assets/works/';
const P = 'assets/plans/';

/**
 * Iconic Architecture of Asia — Persia / Iran, China & Japan across their authentic historical horizons:
 * Elamite & Achaemenid Antiquity, Sassanid, Silk-Road Tang & Liao timber, Abbasid/Seljuk/Safavid/Qajar Persia,
 * Ming-Qing Imperial China, Asuka/Nara/Muromachi/Momoyama/Sukiya Japan, Japanese Metabolism & Contemporary Masters.
 */
export const ASIA_WORKS: WorkItem[] = [
  // ═══════════════════ I.0 · ANTIGÜEDAD ORIENTAL Y PERSIA (c. 1250 – 200 A.C.) ═══════════════════
  {
    id: 'chogha-zanbil',
    numberCode: 'AS01',
    title: {
      es: 'Zigurat de Chogha Zanbil (Dur Untash)',
      en: 'Chogha Zanbil Ziggurat (Dur Untash)',
    },
    architect: {
      es: 'Arquitectura Elamita · Rey Untash-Napirisha',
      en: 'Elamite Architecture · King Untash-Napirisha',
    },
    volume: 'VOL1',
    eraId: 'antiguedad-oriental',
    category: 'sacred',
    syllabusTopic: {
      es: 'Antigüedad Oriental · Persia Elamita y zigurat concéntrico de ladrillo',
      en: 'Ancient Near East · Elamite Persia and concentric brick ziggurat',
    },
    dateLabel: { es: 'c. 1250 a.C.', en: 'c. 1250 BC' },
    yearSort: -1250,
    location: { es: 'Juzestán, cerca de Susa (Irán)', en: 'Khuzestan, near Susa (Iran)' },
    country: { es: 'Irán', en: 'Iran' },
    countryCode: 'IR',
    city: { es: 'Susa (Juzestán)', en: 'Susa (Khuzestan)' },
    lat: 32.0089,
    lng: 48.5214,
    coordinates: '32.0089° N, 48.5214° E',
    typology: {
      es: 'Zigurat escalonado de torres concéntricas encajadas',
      en: 'Stepped ziggurat of concentrically nested tower volumes',
    },
    dimensions: {
      es: 'Base 105,2 × 105,2 m · altura original ≈ 52–53 m (hoy 24,7 m) · 5 niveles superpuestos',
      en: 'Base 105.2 × 105.2 m · original height ≈ 52–53 m (24.7 m surviving) · 5 superimposed tiers',
    },
    materials: {
      es: 'Núcleo de adobe crudo revestido exteriormente de ladrillo cocido en betún y ladrillos esmaltados epigráficos',
      en: 'Sun-dried mudbrick core faced with kiln-baked brick set in bitumen and inscribed glazed tiles',
    },
    image: A + 'chogha-zanbil.jpg',
    planImage: P + 'plan-chogha-zanbil.svg',
    planCaption: {
      es: 'Planta concéntrica de anillos estructurales independientes cimentados hasta la rasante y escalinatas abovedadas interiores.',
      en: 'Concentric plan of structurally independent concentric rings founded down to ground level with vaulted internal stairwells.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1979,
    conservationState: 'ruin',
    summary: {
      es: 'El zigurat mejor conservado de todo el mundo mesopotámico-iraní y el primero en inscribir a Irán en la lista UNESCO. A diferencia de los zigurats sumerios construidos por apilamiento directo de terrazas, los ingenieros elamitas diseñaron cinco volúmenes prismáticos concéntricos encajados que descansan todos directamente sobre el suelo, resolviendo así los asientos diferenciales del adobe.',
      en: 'The best-preserved ziggurat outside Iraq and Iran’s first UNESCO World Heritage site. Unlike Mesopotamian ziggurats stacked terrace upon terrace, Elamite builders engineered five concentrically nested square towers all anchored independently at ground level, preventing differential structural settlement.',
    },
    highlights: [
      {
        es: 'Sistema constructivo de cinco torres verticales independientes encajadas concéntricamente de fuera hacia dentro.',
        en: 'Tectonic innovation of five nested independent concentric prism towers resting on natural bedrock.',
      },
      {
        es: 'Escalinatas ocultas abovedadas que conducían exclusivamente a la cumbre ritual del dios Inshushinak.',
        en: 'Concealed barrel-vaulted staircases ascending solely to the summit shrine of Inshushinak.',
      },
      {
        es: 'Doble recinto sagrado amurallado con templos satélite, altares sacrificiales y acueducto de decantación.',
        en: 'Triple concentric city ramparts enclosing satellite temples and an advanced brick water filtration basin.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1979) · Tchogha Zanbil',
      'Ghirshman, R. — Tchoga Zanbil (Dur-Untash), Mémoires de la Délégation Archéologique en Iran',
    ],
  },
  {
    id: 'pasargada',
    numberCode: 'AS02',
    title: {
      es: 'Pasargada — Tumba de Ciro y Jardín Persa (Chaharbagh)',
      en: 'Pasargadae — Tomb of Cyrus & Persian Garden (Chaharbagh)',
    },
    architect: {
      es: 'Arquitectura Persa Aqueménida Temprana · Ciro II el Grande',
      en: 'Early Achaemenid Architecture · Cyrus II the Great',
    },
    volume: 'VOL1',
    eraId: 'antiguedad-oriental',
    category: 'palace',
    syllabusTopic: {
      es: 'Antigüedad Oriental · Síntesis pétrea aqueménida y arquetipo del jardín cuatripartito',
      en: 'Ancient Near East · Achaemenid ashlar synthesis and fourfold paradise garden',
    },
    dateLabel: { es: 'c. 550 – 530 a.C.', en: 'c. 550 – 530 BC' },
    yearSort: -540,
    location: { es: 'Marvdasht, Fars (Irán)', en: 'Marvdasht, Fars (Iran)' },
    country: { es: 'Irán', en: 'Iran' },
    countryCode: 'IR',
    city: { es: 'Pasargada (Fars)', en: 'Pasargadae (Fars)' },
    lat: 30.2000,
    lng: 53.1794,
    coordinates: '30.2000° N, 53.1794° E',
    typology: {
      es: 'Conjunto palatino en parque cuatripartito y mausoleo pétreo a dos aguas',
      en: 'Fourfold garden-palace complex and gabled limestone ashlar mausoleum',
    },
    dimensions: {
      es: 'Mausoleo altura total 11,1 m · basamento 13,35 × 12,30 m (6 gradas) · cámara 3,17 × 2,11 m',
      en: 'Tomb height 11.1 m · base 13.35 × 12.30 m (6 tiers) · cella 3.17 × 2.11 m',
    },
    materials: {
      es: 'Sillería blanca de caliza en hueso seco con grapas metálicas «cola de milano» y bajorrelieves alados',
      en: 'Dry-jointed pale Marvdasht limestone ashlar with iron-and-lead dovetail clamps',
    },
    image: A + 'pasargada.jpg',
    planImage: P + 'plan-pasargada.svg',
    planCaption: {
      es: 'Disposición exenta del mausoleo y trazado ortogonal cuatripartito de acequias de piedra en el Jardín Real (Chaharbagh).',
      en: 'Detached mausoleum siting alongside the orthogonal stone-lined irrigation channels of the Royal Chaharbagh.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 2004,
    conservationState: 'ruin',
    summary: {
      es: 'Primera capital dinástica del Imperio Aqueménida bajo Ciro el Grande. Aquí nace el jardín cuatripartito Chaharbagh («Paraíso», del persa *pairidaeza*), organizado por canales ortogonales de piedra que articulan pabellones hipóstilos abiertos al paisaje, culminado en el sobrio mausoleo escalonado de Ciro II, obra maestra de estereotomía antisísmica en sillería sin mortero.',
      en: 'First dynastic capital of the Achaemenid Empire founded by Cyrus the Great. Pasargadae forged the archetypal four-quadrant Chaharbagh Persian Garden (*pairidaeza*, root of “paradise”) linking open columned pavilions through stone irrigation channels, anchored by Cyrus’s austere stepped ashlar tomb.',
    },
    highlights: [
      {
        es: 'Prototipo histórico del jardín persa cuatripartito Chaharbagh con canales hidráulicos axiales de caliza.',
        en: 'Prototype of the fourfold Persian paradise garden with recessed limestone water channels.',
      },
      {
        es: 'Cubierta falsa abovedada hueca en dos aguas sobre el mausoleo para aligerar empujes sísmicos y preservar la estanquidad.',
        en: 'Double-shell hollow gable roof chamber over Cyrus’s tomb lightening seismic load and resisting moisture.',
      },
      {
        es: 'Pórticos bicolores de caliza blanca y basalto negro en los Palacios S y P.',
        en: 'Polychrome white limestone and dark stone columned porticos in Palaces S and P.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (2004) · Pasargadae',
      'Stronach, D. — Pasargadae: A Report on the Excavations (Oxford University Press)',
    ],
  },
  {
    id: 'persepolis',
    numberCode: 'AS03',
    title: {
      es: 'Persépolis (Takht-e Jamshid) — Apadana y Puerta de Todas las Naciones',
      en: 'Persepolis — Apadana & Gate of All Nations',
    },
    architect: {
      es: 'Imperio Persa Aqueménida · Darío I, Jerjes I y Artajerjes I',
      en: 'Achaemenid Empire · Darius I, Xerxes I & Artaxerxes I',
    },
    volume: 'VOL1',
    eraId: 'antiguedad-oriental',
    category: 'palace',
    syllabusTopic: {
      es: 'Antigüedad Oriental · Urbanismo ceremonial en terraza y gran sala hipóstila de Persia',
      en: 'Ancient Near East · Raised ceremonial terrace and Persian hypostyle hall',
    },
    dateLabel: { es: '518 – 465 a.C.', en: '518 – 465 BC' },
    yearSort: -518,
    location: { es: 'Marvdasht, Shiraz (Irán)', en: 'Marvdasht, Shiraz (Iran)' },
    country: { es: 'Irán', en: 'Iran' },
    countryCode: 'IR',
    city: { es: 'Persépolis (Fars)', en: 'Persepolis (Fars)' },
    lat: 29.9352,
    lng: 52.8914,
    coordinates: '29.9352° N, 52.8914° E',
    typology: {
      es: 'Ciudadela ceremonial sobre plataforma y salas de audiencia hipóstilas',
      en: 'Elevated ceremonial terrace citadel and grand hypostyle audience halls',
    },
    dimensions: {
      es: 'Terraza 450 × 300 m (13,5 ha) · Apadana 60,5 × 60,5 m (72 columnas H = 19,2 m · luz interaxial 8,5 m)',
      en: 'Terrace 450 × 300 m (13.5 ha) · Apadana 60.5 × 60.5 m (72 columns H = 19.2 m · 8.5 m span)',
    },
    materials: {
      es: 'Mármol gris-negro de Kuh-e Rahmat, fustes estriados calizos, vigas de cedro del Líbano, oro y esmalte',
      en: 'Dark grey Kuh-e Rahmat limestone ashlar, fluted shafts, cedarwood roof beams and polychrome enamel',
    },
    image: A + 'persepolis.jpg',
    planImage: P + 'plan-persepolis.svg',
    planCaption: {
      es: 'Terraza real aqueménida con la Puerta de Todas las Naciones, Apadana (6×6 columnas), Salón de las Cien Columnas y Tachara.',
      en: 'Achaemenid terrace plan linking Gate of All Nations, Apadana (6×6 central grid), Hundred Columns Hall and Tachara.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1979,
    conservationState: 'ruin',
    summary: {
      es: 'Cima arquitectónica del Imperio Persa Aqueménida. Construida sobre una colosal plataforma artificial tallada en la ladera del monte Rahmat, Persépolis eleva la carpintería hipóstila de vigas de cedro hasta luces récord de 8,5 m gracias a capiteles bicéfalos en prótomo de toro, león o grifo que sostienen doble orden de viguetas y abren el espacio interior mucho más que las selvas de pilares egipcias.',
      en: 'Pinnacle of Achaemenid architecture. Raised upon a monumental terrace anchored to Mount Rahmat, Persepolis pushed hypostyle cedar-beam engineering to record 8.5 m clear spans via iconic addorsed bull-and-griffin impost capitals, achieving an airy, ceremonial interior volume radically lighter than Egyptian temples.',
    },
    highlights: [
      {
        es: 'Sala Apadana de 36 columnas centrales de casi 20 metros de altura flanqueada por tres pórticos de 12 columnas.',
        en: 'Apadana Hall enclosing 36 towering nearly 20-meter interior columns framed by triple 12-column porticos.',
      },
      {
        es: 'Sistema de drenaje pluvial y cloacal subterráneo tallado directamente en el lecho rocoso de la terraza.',
        en: 'Extensive rock-cut subterranean stormwater and sewage conduit network threaded beneath the terrace.',
      },
      {
        es: 'Relieves procesionales de Nowruz en las escalinatas monumentales representando 23 naciones tributarias.',
        en: 'Nowruz New Year processional reliefs along the double stairways depicting 23 imperial delegations.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1979) · Persepolis',
      'Schmidt, E. F. — Persepolis I: Structures, Reliefs, Inscriptions (University of Chicago Press)',
    ],
  },
  {
    id: 'dujiangyan',
    numberCode: 'AS04',
    title: {
      es: 'Sistema Hidráulico de Dujiangyan y Templo Fulong',
      en: 'Dujiangyan Irrigation System & Fulong Temple',
    },
    architect: {
      es: 'Ingeniería Estatal Qin · Li Bing y su hijo (Reino de Qin)',
      en: 'Qin State Engineering · Li Bing',
    },
    volume: 'VOL1',
    eraId: 'antiguedad-oriental',
    category: 'civic',
    syllabusTopic: {
      es: 'Antigüedad Oriental · China Dinastía Qin · Infraestructura fluvial ecológica sin presa',
      en: 'Ancient East Asia · Qin Dynasty China · Damless ecological river infrastructure',
    },
    dateLabel: { es: '256 a.C.', en: '256 BC' },
    yearSort: -256,
    location: { es: 'Dujiangyan, Río Min, Sichuan (China)', en: 'Dujiangyan, Min River, Sichuan (China)' },
    country: { es: 'China', en: 'China' },
    countryCode: 'CN',
    city: { es: 'Dujiangyan (Chengdu)', en: 'Dujiangyan (Chengdu)' },
    lat: 31.0005,
    lng: 103.6062,
    coordinates: '31.0005° N, 103.6062° E',
    typology: {
      es: 'Infraestructura hidráulica fluvial en roca viva, tajamar y aliviadero sin dique transversal',
      en: 'Damless river diversion engineering with fish-mouth levee, rock-cut gorge and spillway',
    },
    dimensions: {
      es: 'Garganta Baopingkou tallada en roca 20 × 40 × 80 m · irriga > 5.300 km² durante 2.280 años continuos',
      en: 'Rock-cut Baopingkou intake 20 × 40 × 80 m · continuously irrigating > 5,300 km² for 2,280 years',
    },
    materials: {
      es: 'Gaviones cilíndricos tradicionales de bambú trenzado rellenos de canto rodado (Zhulong), madera y piedra caliza',
      en: 'Woven bamboo-and-cobble gabion sausages (Zhulong), timber tripods (Macha) and carved rock channels',
    },
    image: A + 'dujiangyan.jpg',
    planImage: P + 'plan-dujiangyan.svg',
    planCaption: {
      es: 'Planta territorial de bifurcación fluvial: tajamar Yuzui, aliviadero Feishayan de arena en crecida y garganta Baopingkou.',
      en: 'River bifurcation engineering plan: Fish-Mouth levee (Yuzui), automatic silt spillway (Feishayan) and Baopingkou gorge.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 2000,
    summary: {
      es: 'La obra de ingeniería hidráulica más longeva en funcionamiento del planeta y base del desarrollo agrícola de China occidental. En lugar de levantar un muro de contención que frenara el río Min, Li Bing diseñó una isla artificial hidrodinámica («Boca de Pez») que divide automáticamente las aguas según su caudal estacional mediante fuerzas centrífugas naturales.',
      en: 'The oldest continuously operating damless hydraulic infrastructure on Earth. Rather than blocking the turbulent Min River with a masonry dam, Qin governor Li Bing carved a hydrodynamic island (“Fish Mouth”) and bottleneck gorge that exploit natural helical flow to automatically regulate seasonal flood and irrigation discharge.',
    },
    highlights: [
      {
        es: 'Principio dinámico 4:6 / 6:4 por curvatura del cauce: evacua sedimentos y crecidas por el cauce exterior sin compuertas.',
        en: 'Natural helical sediment-scouring curve automatically routing 80% of silt into the outer flood spillway.',
      },
      {
        es: 'Excavación térmica de la garganta Baopingkou mediante calentamiento por fuego y choque térmico con agua fría antes de la pólvora.',
        en: 'Pre-gunpowder thermal-shock rock excavation of the Baopingkou mountain notch.',
      },
      {
        es: 'Integración con el Puente Colgante Anlan de cables de bambú y templos taoístas Erwang y Fulong.',
        en: 'Anchored beside the historic Anlan bamboo-cable suspension bridge and Erwang Temple precinct.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (2000) · Mount Qingcheng and the Dujiangyan Irrigation System',
      'Needham, J. — Science and Civilisation in China, Vol. 4, Part 3: Civil Engineering and Nautics',
    ],
  },

  // ═══════════════════ I.3 · EDAD MEDIA (SASÁNIDA, PERSA ISLÁMICA, TANG/LIAO, ASUKA/NARA · s. VI – XIV) ═══════════════════
  {
    id: 'taq-kasra',
    numberCode: 'AS05',
    title: {
      es: 'Taq Kasra — Gran Arco de Ctesifonte',
      en: 'Taq Kasra — Archway of Ctesiphon',
    },
    architect: {
      es: 'Arquitectura Imperial Sasánida · Cosroes I Anushirván',
      en: 'Sassanian Imperial Architecture · Khosrow I Anushirvan',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'palace',
    syllabusTopic: {
      es: 'Edad Media · Persia Sasánida y nacimiento del gran iwán abovedado oriental',
      en: 'Middle Ages · Sassanian Persia and genesis of the monumental vaulted iwan',
    },
    dateLabel: { es: 'c. 540 d.C.', en: 'c. 540 AD' },
    yearSort: 540,
    location: { es: 'Salman Pak, Ctesifonte (Irak · Antigua Persia Sasánida)', en: 'Salman Pak, Ctesiphon (Iraq · Sassanian Persia)' },
    country: { es: 'Irak', en: 'Iraq' },
    countryCode: 'IQ',
    city: { es: 'Ctesifonte', en: 'Ctesiphon' },
    lat: 33.0937,
    lng: 44.5808,
    coordinates: '33.0937° N, 44.5808° E',
    typology: {
      es: 'Salón de audiencias imperial en iwán parabólico gigantesco con fachada de órdenes ciegos',
      en: 'Monumental vaulted imperial iwan audience hall flanked by blind-arcaded wings',
    },
    dimensions: {
      es: 'Luz del arco 25,63 m · altura de bóveda 37 m · profundidad 43,5 m · espesor base 7 m',
      en: 'Arch clear span 25.63 m · crown height 37 m · depth 43.5 m · lower wall thickness 7 m',
    },
    materials: {
      es: 'Ladrillo cocido en hiladas inclinadas sin cimbra y mortero de yeso de fraguado rápido',
      en: 'Tilted-course baked mudbrick vaulting built without centering over quick-setting gypsum mortar',
    },
    image: A + 'taq-kasra.jpg',
    planImage: P + 'plan-taq-kasra.svg',
    planCaption: {
      es: 'Planta axial del gran salón abovedado (iwán) flanqueado por alas de arquerías ciegas de tradición parta y romana.',
      en: 'Axial plan of the vast parabolic vaulted iwan hall framed by decorative multi-tier blind-arcade front wings.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    conservationState: 'ruin',
    summary: {
      es: 'El mayor arco parabólico de ladrillo construido sin armazón de toda la arquitectura histórica y eslabón directo entre la ingeniería persa preislámica y la arquitectura abasí y seljúcida. Su perfil casi catenario elimina los esfuerzos de tracción y se ejecutó por anillos inclinados de ladrillo adheridos con yeso rápido.',
      en: 'Largest single-span unreinforced brick vault in architectural history and crucial bridge between Sassanian Persia and Islamic iwan architecture. Its parabolic/catenary section keeps thrust strictly within the masonry core, laid in pitched brick rings without wooden centering.',
    },
    highlights: [
      {
        es: 'Bóveda de cañón parabólico de 25,6 m de luz y 37 m de altura levantada sin cimbra mediante roscas inclinadas.',
        en: '25.6 m wide, 37 m high parabolic brick vault erected without timber centering via pitched brick rings.',
      },
      {
        es: 'Fachada palatina de 112 m articulada por cuatro pisos rítmicos de nichos y columnas adosadas ciegas.',
        en: 'Originally 112 m wide palace screen rhythmically articulated with blind arcades and engaged piers.',
      },
      {
        es: 'Albergó el legendario salón del trono del emperador sasánida Cosroes I y el tapiz persa Baharestán.',
        en: 'Housed Khosrow I’s royal throne hall and served as the typological ancestor of Islamic mosque iwans.',
      },
    ],
    sources: [
      'Reuther, O. — Sassanian Architecture · Survey of Persian Art (Oxford University Press)',
      'Choisy, A. — Histoire de l’Architecture (París, 1899)',
    ],
  },
  {
    id: 'horyu-ji',
    numberCode: 'AS06',
    title: {
      es: 'Templo de Hōryū-ji (Kondō y Pagoda de Cinco Pisos)',
      en: 'Hōryū-ji Temple (Kondō & Five-Story Pagoda)',
    },
    architect: {
      es: 'Arquitectura Budista Japonesa · Período Asuka (Príncipe Shōtoku)',
      en: 'Asuka Period Buddhist Architecture · Prince Shōtoku',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Edad Media · Japón Asuka · Estructuras antisísmicas de madera más antiguas conservadas',
      en: 'Middle Ages · Asuka Japan · Oldest surviving wooden monumental buildings on Earth',
    },
    dateLabel: { es: '607 d.C. (reconstruido c. 670–711 d.C.)', en: '607 AD (rebuilt c. 670–711 AD)' },
    yearSort: 607,
    location: { es: 'Ikaruga, Prefectura de Nara (Japón)', en: 'Ikaruga, Nara Prefecture (Japan)' },
    country: { es: 'Japón', en: 'Japan' },
    countryCode: 'JP',
    city: { es: 'Nara (Ikaruga)', en: 'Nara (Ikaruga)' },
    lat: 34.6141,
    lng: 135.7341,
    coordinates: '34.6141° N, 135.7341° E',
    typology: {
      es: 'Conjunto monástico Garan asimétrico con pagoda central de mástil suspendido y salón Kondō',
      en: 'Asymmetric Garan monastic enclosure with five-story pagoda and Kondō Golden Hall',
    },
    dimensions: {
      es: 'Pagoda H = 32,5 m (planta 5 × 5 tramos) · Kondō 18,5 × 15,2 m · aleros volados con éntasis',
      en: 'Pagoda height 32.5 m · Kondō 18.5 × 15.2 m · cantilevered bracket eaves',
    },
    materials: {
      es: 'Madera de ciprés japonés (hinoki) con ensamblajes sin clavos, teja cerámica oscura y pilares con éntasis',
      en: 'Hinoki Japanese cypress joinery without iron nails, grey tile roofs and entasis-carved columns',
    },
    image: A + 'horyu-ji.jpg',
    planImage: P + 'plan-horyu-ji.svg',
    planCaption: {
      es: 'Ordenación asimétrica Garan del recinto occidental: pagoda al Oeste compensada visualmente por el Salón Dorado al Este.',
      en: 'Asymmetric Western Precinct Garan plan balancing the tall slender Five-Story Pagoda west of the broader Kondō hall.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1993,
    summary: {
      es: 'Los edificios de madera más antiguos conservados del mundo, datados dendrocronológicamente en el siglo VII. La pagoda de Hōryū-ji utiliza un mástil interior suspendido (shinbashira) que actúa como amortiguador de masa sísmico independiente de sus cinco pisos apilados en ciprés hinoki, mientras sus pilares tallados exhiben un sutil éntasis llegado por la Ruta de la Seda.',
      en: 'Recognized as the world’s oldest surviving timber structures, verified by dendrochronology back to the 7th century. Hōryū-ji’s Five-Story Pagoda features a suspended central cypress heart-pillar (*shinbashira*) acting as a tuned seismic mass damper, paired with subtly entasis-tapered pillars carrying sweeping bracketed eaves.',
    },
    highlights: [
      {
        es: 'Mástil central antisísmico shinbashira independiente de los cinco cuerpos volados en ménsulas kumimono.',
        en: 'Seismic-damping central *shinbashira* post decoupled from five independent interlocking eaves tiers.',
      },
      {
        es: 'Pilares hinchados con éntasis de influencia helenístico-gandhara transmitida por la Ruta de la Seda.',
        en: 'Distinctive column entasis curving inward at top and base, echoing Silk Road Gandharan proportions.',
      },
      {
        es: 'Equilibrio dinámico asimétrico del patio claustral frente a la simetría china rígida contemporánea.',
        en: 'Asymmetric temple Garan composition breaking strictly axial continental Chinese precedents.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1993) · Buddhist Monuments in the Horyu-ji Area',
      'Paine, R. T. & Soper, A. — The Art and Architecture of Japan (Yale University Press)',
    ],
  },
  {
    id: 'gran-pagoda-ganso',
    numberCode: 'AS07',
    title: {
      es: 'Gran Pagoda del Ganso Salvaje (Dayanta)',
      en: 'Giant Wild Goose Pagoda (Dayanta)',
    },
    architect: {
      es: 'Arquitectura Budista Dinastía Tang · Monje Xuanzang y Emperador Gaozong',
      en: 'Tang Dynasty Buddhist Architecture · Monk Xuanzang',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Edad Media · China Dinastía Tang · Pagoda-estupa en ladrillo visto de Chang’an',
      en: 'Middle Ages · Tang Dynasty China · Monumental masonry pavilion pagoda of Chang’an',
    },
    dateLabel: { es: '652 d.C. (reconstruida 704 d.C.)', en: '652 AD (rebuilt 704 AD)' },
    yearSort: 652,
    location: { es: 'Xi’an (antigua Chang’an), Shaanxi (China)', en: 'Xi’an (ancient Chang’an), Shaanxi (China)' },
    country: { es: 'China', en: 'China' },
    countryCode: 'CN',
    city: { es: 'Xi’an', en: 'Xi’an' },
    lat: 34.2186,
    lng: 108.9594,
    coordinates: '34.2186° N, 108.9594° E',
    typology: {
      es: 'Pagoda budista cuadrangular escalonada de siete cuerpos (Louge-style)',
      en: 'Seven-story tiered square brick pavilion pagoda (Louge typology)',
    },
    dimensions: {
      es: 'Altura total 64,5 m · basamento cuadrado 25,5 × 25,5 m · muros de ladrillo ahusados en 7 cuerpos',
      en: 'Total height 64.5 m · square plinth 25.5 × 25.5 m · tapering masonry walls across 7 tiers',
    },
    materials: {
      es: 'Ladrillo cocido gris-ocre aparejado con mortero de cal sin argamasa visible y dinteles de piedra tallada',
      en: 'Kiln-fired brick masonry mimicking timber framing with carved stone arch lintels and brackets',
    },
    image: A + 'gran-pagoda-ganso.jpg',
    planImage: P + 'plan-gran-pagoda-ganso.svg',
    planCaption: {
      es: 'Planta escalonada concéntrica sobre el eje norte-sur del Monasterio de Da Ci’en en la antigua capital Tang Chang’an.',
      en: 'Concentrically stepped square footprint anchored along the north-south axis of Chang’an’s Da Ci’en Monastery.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 2014,
    summary: {
      es: 'Erigida en la gran metrópolis cosmopolita de Chang’an para custodiar los sutras sánscritos traídos de la India por el célebre monje Xuanzang. Sus aleros de ladrillo esculpido reproducen fielmente la tectónica de pilastras y ménsulas de la arquitectura Tang en madera, traduciendo la estupa india al lenguaje torreado chino.',
      en: 'Erected in cosmopolitan Chang’an to safeguard the Sanskrit Buddhist manuscripts carried back from India by monk Xuanzang. Its crisp masonry cornices deliberately translate wooden Tang post-and-bracket construction into permanent brick, bridging Indian stupa heritage and Chinese watchtower form.',
    },
    highlights: [
      {
        es: 'Síntesis tipológica sino-india: transforma la estupa hemisférica india en torre axial escalonada china.',
        en: 'Typological bridge fusing Indian relic stupa symbolism with vertical multi-eave Chinese tower typology.',
      },
      {
        es: 'Paramentos ligeramente retranqueados (shōfen) en cada planta con falsos pilares y cornisas de ladrillo en vuelo.',
        en: 'Tapering wall profiles marked by brick imitation pilasters and corbeled cornice eaves at each story.',
      },
      {
        es: 'Hito urbano del Sector Sur de Chang’an e inscrita en el corredor UNESCO de la Ruta de la Seda.',
        en: 'Monumental skyline landmark of Tang Chang’an, UNESCO Silk Roads Heritage (2014).',
      },
    ],
    sources: [
      'UNESCO World Heritage List (2014) · Silk Roads: Routes Network of Chang’an-Tianshan Corridor',
      'Fu Xinian — Chinese Architecture (Yale University Press)',
    ],
  },
  {
    id: 'ise-jingu',
    numberCode: 'AS08',
    title: {
      es: 'Santuario Interior de Ise (Ise Jingū · Naikū)',
      en: 'Ise Grand Shrine (Naikū Inner Sanctuary)',
    },
    architect: {
      es: 'Tradición Sintoísta Imperial Japonesa · Estilo Shinmei-zukuri',
      en: 'Imperial Shinto Tradition · Shinmei-zukuri Style',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Edad Media · Japón Sintoísta · Shinmei-zukuri y reconstrucción cíclica Shikinen Sengū',
      en: 'Middle Ages · Shinto Japan · Shinmei-zukuri and 20-year cyclic renewal (Shikinen Sengū)',
    },
    dateLabel: { es: 'Protocolo 690 d.C. · renovado cada 20 años (62.ª edición en 2013)', en: 'Codified 690 AD · rebuilt every 20 years (62nd cycle 2013)' },
    yearSort: 690,
    location: { es: 'Ise, Prefectura de Mie (Japón)', en: 'Ise, Mie Prefecture (Japan)' },
    country: { es: 'Japón', en: 'Japan' },
    countryCode: 'JP',
    city: { es: 'Ise (Mie)', en: 'Ise (Mie)' },
    lat: 34.4550,
    lng: 136.7258,
    coordinates: '34.4550° N, 136.7258° E',
    typology: {
      es: 'Santuario sintoísta elevado sobre pilares hincados con cubierta vegetal a dos aguas',
      en: 'Elevated Shinto sanctuary on earth-set hinoki posts with thatched gable roof',
    },
    dimensions: {
      es: 'Shōden (santuario principal) 10,9 × 5,5 m · cuatro empalizadas concéntricas · dos parcelas alternas idénticas',
      en: 'Main Shōden hall 10.9 × 5.5 m · four concentric timber fences · twin alternating building sites',
    },
    materials: {
      es: 'Ciprés hinoki sin barnizar ni pintar, cubrición vegetal miscanthus (kaya) con vigas chigi y katsuogi de bronce dorado',
      en: 'Unfinished unpainted Japanese hinoki cypress, reed thatch roof (kaya) with chigi ridge forks & gilded bronze',
    },
    image: A + 'ise-jingu.jpg',
    planImage: P + 'plan-ise-jingu.svg',
    planCaption: {
      es: 'Parcelas gemelas adyacentes para la transferencia ritual vicenal (Shikinen Sengū) garantizando continuidad técnica milenaria.',
      en: 'Twin adjacent sanctuary plots enabling the 20-year Shikinen Sengū rebuild cycle and craft transmission.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    summary: {
      es: 'Obra cumbre de la pureza tectónica sintoísta y del patrimonio inmaterial del oficio en madera. Derivado de los hórreos elevados sobre pilotes del periodo Yayoi, el santuario se desmantela y vuelve a construir exactamente igual en su parcela gemela adyacente cada 20 años desde el 690 d.C., manteniendo viva tanto la forma arcaica como el conocimiento vivo de los maestros carpinteros.',
      en: 'Supreme monument of Shinto tectonic purity and living craft preservation. Descended from raised Yayoi granaries, the Inner Shrine has been completely dismantled and rebuilt identically on its twin adjacent plot every 20 years since 690 AD (*Shikinen Sengū*), preserving both archaic timber geometry and unbroken master joinery knowledge.',
    },
    highlights: [
      {
        es: 'Pilares exentos exteriores (munamochi-bashira) hincados directamente en tierra para soportar la cumbrera sin muros.',
        en: 'Freestanding ridge-supporting exterior columns (*munamochi-bashira*) embedded directly into natural soil.',
      },
      {
        es: 'Protocolo Shikinen Sengū (desde 690 d.C.): renovación integral cada 20 años alternando entre dos lotes contiguos.',
        en: '20-year *Shikinen Sengū* ritual reconstruction transferring the shrine between twin sacred plots.',
      },
      {
        es: 'Admirado por Walter Gropius y Kenzo Tange como modelo supremo de desnudez constructiva y verdad material japonesa.',
        en: 'Celebrated by Walter Gropius and Kenzo Tange as the purest expression of Japanese tectonic honesty.',
      },
    ],
    sources: [
      'Tange, K. & Kawazoe, N. — Ise: Prototype of Japanese Architecture (MIT Press)',
      'Reynolds, J. M. — Ise Shrine and a Modernist Construction of Japanese Tradition',
    ],
  },
  {
    id: 'todai-ji',
    numberCode: 'AS09',
    title: {
      es: 'Tōdai-ji — Salón del Gran Buda (Daibutsuden)',
      en: 'Tōdai-ji — Great Buddha Hall (Daibutsuden)',
    },
    architect: {
      es: 'Arquitectura Imperial Período Nara · Emperador Shōmu',
      en: 'Nara Imperial Architecture · Emperor Shōmu',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Edad Media · Japón Período Nara · Escala imperial monumental en madera',
      en: 'Middle Ages · Nara Period Japan · Monumental imperial timber hall',
    },
    dateLabel: { es: '752 d.C. (salón actual 1709 d.C. a 2/3 del original)', en: '752 AD (present 1709 reconstruction at 2/3 width)' },
    yearSort: 752,
    location: { es: 'Nara (Japón)', en: 'Nara (Japan)' },
    country: { es: 'Japón', en: 'Japan' },
    countryCode: 'JP',
    city: { es: 'Nara', en: 'Nara' },
    lat: 34.6890,
    lng: 135.8398,
    coordinates: '34.6890° N, 135.8398° E',
    typology: {
      es: 'Gran pabellón budista monumental en madera con cubierta doble hip-and-gable',
      en: 'Monumental timber Buddha hall (Daibutsuden) under double-tier irimoya roof',
    },
    dimensions: {
      es: 'Salón actual 57 × 50,5 m · H = 48,7 m (original s. VIII: 86 m de ancho con 11 tramos)',
      en: 'Present hall 57 × 50.5 m · H = 48.7 m (8th-c. original: 86 m wide spanning 11 bays)',
    },
    materials: {
      es: 'Madera de ciprés hinoki y roble keyaki (algunas vigas reforzadas con acero en 1906), teja cerámica y shibi dorados',
      en: 'Giant keyaki & hinoki timber columns, layered bracketry, dark ceramic tile & gilded shibi ridge finials',
    },
    image: A + 'todai-ji.jpg',
    planImage: P + 'plan-todai-ji.svg',
    planCaption: {
      es: 'Trama porticada de pilares monumentales alrededor del pedestal del Gran Buda Vairocana y la puerta Nandaimon.',
      en: 'Grid of colossal timber piers framing the central 15-meter Great Buddha pedestal along the South Gate axis.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1998,
    summary: {
      es: 'El templo cabecera del Japón budista imperial y uno de los mayores edificios históricos construidos íntegramente en madera. Fundado por el emperador Shōmu como centro de las provincias del país en torno a una colosal estatua de bronce dorado de 15 m, su puerta Nandaimon demuestra además la gran innovación estructural Daibutsuyō con travesaños pasantes.',
      en: 'Head temple of imperial Nara Japan and among the largest timber buildings ever erected. Built to house the 15-meter bronze Vairocana Buddha, its complex showcases both monumental Nara post-and-lintel framing and the daring *Daibutsuyō* multi-piercing tie-beam engineering displayed at the South Great Gate (Nandaimon).',
    },
    highlights: [
      {
        es: 'Frontón central abombado Karahafu rompiendo el alero principal sobre el acceso para iluminar el rostro del Buda.',
        en: 'Dramatic central undulating *karahafu* gable window framing the serene face of the Great Buddha from outside.',
      },
      {
        es: 'Puerta Nandaimon de seis órdenes superpuestos en estilo Daibutsuyō con vigas nuki que atraviesan directamente los fustes.',
        en: 'Nandaimon Gate featuring bold *Daibutsuyō* penetrating tie-beams bracing towering 18-meter cypress posts.',
      },
      {
        es: 'Almacenamiento real Shōsō-in adyacente en tronco triangular azekura-zukuri para regular pasivamente la humedad.',
        en: 'Adjacent Shōsō-in log treasury utilizing *azekura-zukuri* self-sealing triangular timber joinery.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1998) · Historic Monuments of Ancient Nara',
      'Coaldrake, W. H. — Architecture and Authority in Japan (Routledge)',
    ],
  },
  {
    id: 'mezquita-viernes-isfahan',
    numberCode: 'AS10',
    title: {
      es: 'Mezquita del Viernes de Isfahán (Masjed-e Jāmeh)',
      en: 'Jameh Mosque of Isfahan',
    },
    architect: {
      es: 'Arquitectura Islámica Persa Seljúcida, Ilkánida y Safávida',
      en: 'Seljuk, Ilkhanid & Safavid Persian Architecture',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Edad Media · Persia Islámica Seljúcida · Arquetipo de cuatro iwanes y bóvedas nervadas',
      en: 'Middle Ages · Seljuk Persian Islam · Canonical four-iwan plan and ribbed brick domes',
    },
    dateLabel: { es: 's. VIII – XII d.C. (cúpulas seljúcidas 1086–1088 · iwanes s. XII)', en: '8th – 12th c. AD (Seljuk domes 1086–88)' },
    yearSort: 1088,
    location: { es: 'Isfahán (Irán)', en: 'Isfahan (Iran)' },
    country: { es: 'Irán', en: 'Iran' },
    countryCode: 'IR',
    city: { es: 'Isfahán', en: 'Isfahan' },
    lat: 32.6697,
    lng: 51.6853,
    coordinates: '32.6697° N, 51.6853° E',
    typology: {
      es: 'Gran mezquita aljama en planta cruciforme de cuatro iwanes con cúpulas de ladrillo visto',
      en: 'Four-iwan congregational mosque around central courtyard with ribbed brick domes',
    },
    dimensions: {
      es: 'Recinto ≈ 170 × 140 m (> 20.000 m²) · más de 400 bóvedas de ladrillo experimentales · Cúpula Sur Ø 15 m',
      en: 'Complex ≈ 170 × 140 m (> 20,000 m²) · over 400 experimental brick vaults · South Dome Ø 15 m',
    },
    materials: {
      es: 'Ladrillo cocido seljúcida aparejado en relieve (banna’i), mocárabes, yeso tallado ilkánida de Uljaytu y azulejo safávida',
      en: 'Structural patterned Seljuk brickwork, muqarnas vaults, carved Ilkhanid stucco mihrab and Safavid tilework',
    },
    image: A + 'mezquita-viernes-isfahan.jpg',
    planImage: P + 'plan-mezquita-viernes-isfahan.svg',
    planCaption: {
      es: 'Museo vivo de la evolución abovedada islámica: patio (Sahn) con cuatro iwanes axiales, cúpula de Nizam al-Mulk y cúpula nervada de Taj al-Mulk.',
      en: 'Four-iwan courtyard plan uniting Nizam al-Mulk South Dome, ribbed Taj al-Mulk North Dome and hypostyle bays.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 2012,
    summary: {
      es: 'Considerado un auténtico tratado enciclopédico tridimensional de la arquitectura islámica persa a lo largo de doce siglos. Su reforma bajo los sultanes seljúcidas en el siglo XI convirtió la mezquita hipóstila árabe primitiva en el arquetipo clásico de cuatro iwanes enfrentados en torno al patio y llevó el abovedamiento estructural en ladrillo a cimas geométricas sorprendentes en la Cúpula Norte de Taj al-Mulk.',
      en: 'An encyclopedic stone-and-brick museum of twelve centuries of Persian Islamic engineering. Under 11th-century Seljuk patronage it crystallized the canonical Iranian four-iwan courtyard mosque and produced extraordinary ribbed double-shell brick domes — most notably the structurally sublime Taj al-Mulk North Dome.',
    },
    highlights: [
      {
        es: 'Cúpula de Taj al-Mulk (1088): perfección matemática y equilibrio purista de nervios entrelazados en ladrillo visto sin revestir.',
        en: 'North Taj al-Mulk Dome (1088): celebrated as the pinnacle of mathematical brick vault geometry without plaster concealment.',
      },
      {
        es: 'Consolidación histórica del esquema de cuatro iwanes orientados en cruz hacia el patio central.',
        en: 'Codified the Iranian four-iwan courtyard typology adopted from Persia to Central Asia and Mughal India.',
      },
      {
        es: 'Mihrab de estuco tallado en relieve profundo de Uljaytu (1310) junto a cientos de bóvedas de estudio distinto.',
        en: 'Deeply undercut 1310 Ilkhanid stucco Mihrab of Oljeitu alongside over 400 distinct vaulted bays.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (2012) · Masjed-e Jāme’ of Isfahan',
      'Grabar, O. — The Great Mosque of Isfahan (New York University Press)',
    ],
  },
  {
    id: 'templo-foguang',
    numberCode: 'AS11',
    title: {
      es: 'Templo de Foguang — Salón Principal Este (Dongdadian)',
      en: 'Foguang Temple — East Main Hall (Dongdadian)',
    },
    architect: {
      es: 'Carpintería Monumental Dinastía Tang · Maestro Ning Gongyu',
      en: 'Tang Dynasty Timber Framing · Master Ning Gongyu',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Edad Media · China Dinastía Tang · Orden Diantang y ménsulas dougong de 7 grados',
      en: 'Middle Ages · Tang Dynasty China · Palatial Diantang timber frame & seventh-grade dougong',
    },
    dateLabel: { es: '857 d.C.', en: '857 AD' },
    yearSort: 857,
    location: { es: 'Monte Wutai, Provincia de Shanxi (China)', en: 'Mount Wutai, Shanxi Province (China)' },
    country: { es: 'China', en: 'China' },
    countryCode: 'CN',
    city: { es: 'Monte Wutai (Shanxi)', en: 'Mount Wutai (Shanxi)' },
    lat: 38.8689,
    lng: 113.4814,
    coordinates: '38.8689° N, 113.4814° E',
    typology: {
      es: 'Salón budista de orden palaciego Diantang con aleros de vuelo profundo',
      en: 'Imperial-grade Diantang timber hall with cantilevered seventh-tier bracket sets',
    },
    dimensions: {
      es: 'Planta 7 × 4 crujías (34,0 × 17,7 m) · vuelo del alero 3,96 m sin tirantes exteriores',
      en: '7 × 4 bay timber hall (34.0 × 17.7 m) · 3.96 m cantilevered eave overhang',
    },
    materials: {
      es: 'Estructura porticada en madera de pino sin clavos metálicos, ménsulas puzuo/dougong, muros de relleno y cubierta de teja',
      en: 'Pine timber frame joined by mortise-and-tenon without nails, painted polychrome tie beams and clay tile roof',
    },
    image: A + 'templo-foguang.jpg',
    planImage: P + 'plan-templo-foguang.svg',
    planCaption: {
      es: 'Estructura concéntrica Diantang con anillo exterior perimetral y anillo interior de pilares en herradura (Jinxiangdoucao).',
      en: 'Palatial Diantang column layout with outer perimeter ring and concentric U-shaped inner sanctuary grid.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 2009,
    summary: {
      es: 'Redescubierto en 1937 por Liang Sicheng y Lin Huiyin tras sobrevivir a la persecución antibudista del año 845, el Salón Este de Foguang es la obra maestra absoluta conservada de la arquitectura palaciega Tang. Sus monumentales ménsulas dougong alcanzan casi la mitad de la altura del fuste de los pilares para equilibrar un alero de cuatro metros de vuelo.',
      en: 'Rediscovered in 1937 by pioneering architectural historians Liang Sicheng and Lin Huiyin, Foguang’s East Hall (857 AD) is the paramount surviving witness of high Tang imperial wooden framing. Giant seventh-tier *dougong* bracket complexes occupy nearly half the column height to support an audacious four-meter eave cantilever.',
    },
    highlights: [
      {
        es: 'Único gran edificio de rango palaciego (Diantang de primera clase) conservado de la Dinastía Tang.',
        en: 'Rare first-rank imperial *Diantang* timber hall surviving complete from the late Tang Dynasty.',
      },
      {
        es: 'Escalonamiento constructivo de pilares de altura igual en todo el perímetro (fenxin) y viga-alero en voladizo compensado.',
        en: 'Equal-height perimeter columns topped by massive horizontal truss-like ceiling beams inside a coffered grid.',
      },
      {
        es: 'Preserva simultáneamente arquitectura, estatuaria policromada Tang de 857, caligrafía y pintura mural originales.',
        en: 'Integrates original Tang carpentry, clay sculpture, ink inscriptions and wall murals from 857 AD.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (2009) · Mount Wutai',
      'Liang Sicheng — A Pictorial History of Chinese Architecture (MIT Press)',
    ],
  },
  {
    id: 'gonbad-e-qabus',
    numberCode: 'AS12',
    title: {
      es: 'Torre Funeraria de Gonbad-e Qabus',
      en: 'Gonbad-e Qābus Tower Tomb',
    },
    architect: {
      es: 'Arquitectura Islámica Persa Ziyarí · Emir Qabus ibn Vushmgir',
      en: 'Ziyarid Persian Architecture · Emir Qabus ibn Voshmgir',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Edad Media · Persia Temprana · Torre-tumba cilíndrica estrellada en ladrillo cocido',
      en: 'Middle Ages · Early Islamic Iran · Fluted stellate cylindrical brick tower',
    },
    dateLabel: { es: '1006 – 1007 d.C.', en: '1006 – 1007 AD' },
    yearSort: 1006,
    location: { es: 'Gonbad-e Kavus, Golestán (Irán)', en: 'Gonbad-e Kavus, Golestan (Iran)' },
    country: { es: 'Irán', en: 'Iran' },
    countryCode: 'IR',
    city: { es: 'Gonbad-e Kavus', en: 'Gonbad-e Kavus' },
    lat: 37.2547,
    lng: 55.1694,
    coordinates: '37.2547° N, 55.1694° E',
    typology: {
      es: 'Torre funeraria islámica de fuste decagonal en estrella y cubierta cónica de ladrillo',
      en: 'Stellate ten-flanged cylindrical masonry tomb tower topped with a brick cone',
    },
    dimensions: {
      es: 'Altura 53 m sobre túmulo de 10 m (63 m totales) · diámetro exterior 17 m · espesor de muro hasta 5 m',
      en: 'Height 53 m above 10 m mound · exterior span 17 m · masonry shell thickness up to 5 m',
    },
    materials: {
      es: 'Ladrillo cocido dorado de alta resistencia aparejado con mortero de cal-yeso y bandas epigráficas cúficas',
      en: 'High-strength buff kiln-fired brick bonded with gypsum-lime mortar and incised Kufic brick bands',
    },
    image: A + 'gonbad-e-qabus.jpg',
    planImage: P + 'plan-gonbad-e-qabus.svg',
    planCaption: {
      es: 'Sección horizontal en estrella regular de diez puntas con núcleo cilíndrico hueco y diez contrafuertes triangulares.',
      en: 'Ten-pointed regular star cross-section acting simultaneously as structural buttressing and faceted shadow flutes.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 2012,
    summary: {
      es: 'Obra maestra de abstracción geométrica pura en el Asia islámica medieval. Con 53 metros de alzada sobre la estepa turcomana sin un solo azulejo ni ornamentación aplicada, sus diez aristas triangulares funcionan a la vez como contrafuertes antisísmicos y como estrías lumínicas que dibujan el paso del sol durante el día.',
      en: 'A masterpiece of austere structural abstraction across medieval Asia. Soaring 53 meters with zero applied glazing or ornament, its crisp ten-pointed star profile fuses structural seismic buttressing with razor-sharp vertical shadow flutes beneath an unbreakable double-shell conical brick cap.',
    },
    highlights: [
      {
        es: 'Diez contrafuertes exteriores de sección en cuña que dotan de rigidez extrema a los 53 m de esbeltez pura.',
        en: 'Ten triangular exterior flanges conferring exceptional slenderness stability across its 53-meter shaft.',
      },
      {
        es: 'Remate en doble cúpula cónica de ladrillo visible al exterior con una abertura orientada hacia el Sol naciente.',
        en: 'Double-shell conical brick roof pierced by an eastward solar window marking sunrise.',
      },
      {
        es: 'Acústica interior circular famosa por su reverberación armónica bajo la cúpula de casi 50 m de vacío vertical.',
        en: 'Internally clear hollow cylinder creating extraordinary acoustic resonance under the high cone.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (2012) · Gonbad-e Qābus',
      'Hillenbrand, R. — Islamic Architecture: Form, Function and Meaning (Edinburgh University Press)',
    ],
  },
  {
    id: 'pagoda-yingxian',
    numberCode: 'AS13',
    title: {
      es: 'Pagoda de Madera de Yingxian (Pagoda Sakyamuni del Templo Fogong)',
      en: 'Wooden Pagoda of Yingxian (Sakyamuni Pagoda of Fogong Temple)',
    },
    architect: {
      es: 'Arquitectura Dinastía Liao · Maestros Carpinteros Khitan-Han',
      en: 'Liao Dynasty Carpentry · Khitan-Han Master Builders',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Edad Media · China Dinastía Liao · Rascacielos histórico de madera ensamblada sin clavos',
      en: 'Middle Ages · Liao China · Tallest surviving all-timber pagoda built purely by joinery',
    },
    dateLabel: { es: '1056 d.C.', en: '1056 AD' },
    yearSort: 1056,
    location: { es: 'Condado de Ying, Shanxi (China)', en: 'Ying County, Shanxi (China)' },
    country: { es: 'China', en: 'China' },
    countryCode: 'CN',
    city: { es: 'Yingxian (Shanxi)', en: 'Yingxian (Shanxi)' },
    lat: 39.5653,
    lng: 113.1819,
    coordinates: '39.5653° N, 113.1819° E',
    typology: {
      es: 'Pagoda octogonal de madera de cinco pisos visibles y cuatro entrepisos ocultos (9 niveles)',
      en: 'Octagonal timber pagoda of 5 visible galleries + 4 hidden structural mezzanine truss levels',
    },
    dimensions: {
      es: 'Altura total 67,31 m · diámetro base octogonal 30,27 m · 54 variantes de ensamble dougong',
      en: 'Total height 67.31 m · base diameter 30.27 m · 54 distinct dougong bracket assemblies',
    },
    materials: {
      es: 'Madera de alerce chino (Larix principis-rupprechtii) y pino ensamblados por caja y espiga sin un solo clavo de hierro',
      en: 'Northern Chinese larch and pine mortise-and-tenon joinery assembled without iron nails',
    },
    image: A + 'pagoda-yingxian.jpg',
    planImage: P + 'plan-pagoda-yingxian.svg',
    planCaption: {
      es: 'Doble anillo octogonal concéntrico (24 pilares exteriores y 8 interiores) unido mediante arriostramientos radiales diagonales.',
      en: 'Double concentric octagonal column ring (24 outer + 8 inner shafts) braced by radial cross-beams.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    summary: {
      es: 'La estructura de madera más alta y antigua de su género conservada íntegramente en el mundo, con casi un milenio de antigüedad y más de cuarenta terremotos históricos superados sin colapsar. Bajo sus cinco faldones visibles esconde cuatro niveles ocultos triangulados en celosía espacial que funcionan como anillos rígidos de amortiguamiento sísmico.',
      en: 'The tallest and oldest purely wooden pagoda still standing worldwide, surviving nearly 1,000 years and more than 40 major earthquakes including a 6.5-magnitude quake in 1305. Concealed between its five visible gallery tiers sit four invisible diagonal-braced mezzanine truss stories functioning as flexible seismic ring-dampers.',
    },
    highlights: [
      {
        es: 'Más de 54 tipologías distintas de ménsulas dougong encajadas sin clavos que absorben vibraciones como amortiguadores elásticos.',
        en: 'Museum of structural carpentry featuring 54 distinct interlocking *dougong* bracket forms.',
      },
      {
        es: 'Sistema oculto de entrepisos triangulados (Pingzuo) que rigidizan la torre frente al viento y sismos de magnitud 7.',
        en: 'Hidden braced mezzanine rings (*pingzuo*) decoupling story drift across 67.3 meters.',
      },
      {
        es: 'Ha resistido casi diez siglos de temblores y bombardeos artilleros gracias a su ductilidad de carpintería.',
        en: 'Proven structural ductility standing upright since 1056 AD through centuries of seismic activity.',
      },
    ],
    sources: [
      'Liang Sicheng — Complete Works / Survey of Yingxian Timber Pagoda',
      'Steinhardt, N. S. — Liao Architecture (University of Hawaii Press)',
    ],
  },
  {
    id: 'kinkaku-ji',
    numberCode: 'AS14',
    title: {
      es: 'Kinkaku-ji (Pabellón Dorado de Rokuon-ji)',
      en: 'Kinkaku-ji (Golden Pavilion of Rokuon-ji)',
    },
    architect: {
      es: 'Arquitectura Muromachi (Cultura Kitayama) · Shōgun Ashikaga Yoshimitsu',
      en: 'Muromachi Architecture (Kitayama Culture) · Ashikaga Yoshimitsu',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'palace',
    syllabusTopic: {
      es: 'Edad Media · Japón Muromachi · Síntesis tripartita Shinden, Buke y Zen sobre el agua',
      en: 'Middle Ages · Muromachi Japan · Tripartite pavilion uniting Shinden, Samurai and Zen styles',
    },
    dateLabel: { es: '1397 d.C. (reconstruido fielmente en 1955)', en: '1397 AD (faithfully rebuilt 1955)' },
    yearSort: 1397,
    location: { es: 'Kita-ku, Kioto (Japón)', en: 'Kita-ku, Kyoto (Japan)' },
    country: { es: 'Japón', en: 'Japan' },
    countryCode: 'JP',
    city: { es: 'Kioto', en: 'Kyoto' },
    lat: 35.0394,
    lng: 135.7292,
    coordinates: '35.0394° N, 135.7292° E',
    typology: {
      es: 'Pabellón relicario de tres plantas en tres estilos históricos sobre estanque paisajístico',
      en: 'Three-story lakeside pavilion merging three distinct architectural canons by elevation',
    },
    dimensions: {
      es: 'Planta 11,7 × 9,5 m (con muelle Tsuri-dono) · altura 12,5 m hasta el fénix de bronce en cumbrera',
      en: 'Footprint 11.7 × 9.5 m with pond jetty · height 12.5 m crowned by bronze phoenix',
    },
    materials: {
      es: 'Madera de ciprés hinoki, laca urushi negra con revestimiento integral de pan de oro puro y cubierta tejuela sawara',
      en: 'Hinoki cypress framing, black urushi lacquer coated in pure gold leaf across top two tiers, cedar-bark roof',
    },
    image: A + 'kinkaku-ji.jpg',
    planImage: P + 'plan-kinkaku-ji.svg',
    planCaption: {
      es: 'Implantación lacustre sobre pilotes al borde del Estanque Espejo Kyōko-chi con balcón mirador Sōsei lateral.',
      en: 'Lakeside pavilion projecting over Kyōko-chi Mirror Pond with asymmetric cantilevered viewing pier.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1994,
    conservationState: 'reconstructed',
    summary: {
      es: 'Emblema supremo de la cultura cortesana Kitayama del periodo Muromachi. Su alzado superpone verticalmente tres épocas y clases sociales japonesas: planta baja palatina aristocrática *Shinden-zukuri* abierta al estanque, segunda planta residencial samurái *Buke-zukuri* y piso superior octogonal de templo Zen (*Zenshūyō*) con puertas ojivales *katōmado*.',
      en: 'Emblem of Muromachi Kitayama synthesis. In a radical vertical montage, its three levels stack three historical canons: an open Heian-style *Shinden* ground hall cantilevered onto Mirror Pond, a samurai-grade *Buke* second level wrapped in gold leaf, and a Zen-style top floor pierced by cusped *katōmado* windows.',
    },
    highlights: [
      {
        es: 'Verticalidad híbrida única: unifica tres lenguajes arquitectónicos distintos en tres pisos superpuestos sin conflicto visual.',
        en: 'Rare vertical hybridization combining aristocrat, warrior and monastic Zen spatial grammars.',
      },
      {
        es: 'El reflejo dorado en el agua calma del estanque Kyōko-chi desmaterializa la pesadez de la cubierta tejada.',
        en: 'Mirror-pond siting multiplies the golden elevation downward, dissolving roof mass into water reflection.',
      },
      {
        es: 'Transición compositiva del jardín de contemplación naval al recorrido estético Zen que anticipa Katsura.',
        en: 'Marks the pivot from Heian boating estates toward structured Kyoto stroll gardens.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1994) · Historic Monuments of Ancient Kyoto',
      'Nishi, K. & Hozumi, K. — What is Japanese Architecture? (Kodansha)',
    ],
  },

  // ═══════════════════ I.4 · RENACIMIENTO / HORIZONTE MING Y ZEN MUROMACHI (1406 – 1580) ═══════════════════
  {
    id: 'ciudad-prohibida',
    numberCode: 'AS15',
    title: {
      es: 'Ciudad Prohibida — Palacio Imperial de Pekín',
      en: 'Forbidden City (Palace Museum) of Beijing',
    },
    architect: {
      es: 'Urbanismo Imperial Ming · Kuai Xiang y Cai Xin (Emperador Yongle)',
      en: 'Ming Imperial Urbanism · Kuai Xiang & Cai Xin (Yongle Emperor)',
    },
    volume: 'VOL1',
    eraId: 'renacimiento',
    category: 'palace',
    syllabusTopic: {
      es: 'Horizonte Ming · Trazado cosmológico axial y arquitectura imperial china en madera',
      en: 'Ming Dynasty Horizon · Cosmological axial urbanism and Chinese imperial carpentry',
    },
    dateLabel: { es: '1406 – 1420 d.C. (ampliaciones s. XVI–XVIII)', en: '1406 – 1420 AD (16th–18th c. renewals)' },
    yearSort: 1420,
    location: { es: 'Dongcheng, Pekín (China)', en: 'Dongcheng, Beijing (China)' },
    country: { es: 'China', en: 'China' },
    countryCode: 'CN',
    city: { es: 'Pekín', en: 'Beijing' },
    lat: 39.9163,
    lng: 116.3972,
    coordinates: '39.9163° N, 116.3972° E',
    typology: {
      es: 'Ciudadela palatina ortogonal simétrica de 980 pabellones y patios ceremoniales sucesivos',
      en: 'Axial symmetric imperial palace citadel enclosing 980 timber buildings and successive courts',
    },
    dimensions: {
      es: 'Recinto 961 × 753 m (72 ha · 9.999 estancias legendarias) · Salón Taihedian 64 × 37 m sobre triple terraza de mármol H = 35 m',
      en: 'Citadel 961 × 753 m (72 ha) · Hall of Supreme Harmony (Taihedian) 64 × 37 m on triple marble terrace',
    },
    materials: {
      es: 'Maderas gigantescas de nanmu dorado (Phoebe zhennan), ladrillos dorados de piso, mármol blanco y teja vidriada amarilla',
      en: 'Giant Phoebe zhennan nanmu timber posts, white Fangshan marble plinths, yellow glazed roof tiles & brick walls',
    },
    image: A + 'ciudad-prohibida.jpg',
    planImage: P + 'plan-ciudad-prohibida.svg',
    planCaption: {
      es: 'Eje meridiano central de 8 km atravesando la Puerta Wumen, Río Aguas Doradas, Corte Exterior (Taihedian) y Corte Interior.',
      en: 'Central north-south meridian planning spine linking Meridian Gate, Outer Court (Taihedian) and Inner Palace.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1987,
    summary: {
      es: 'El mayor complejo palatino de madera conservado en la historia humana y culminación de dos milenios de teoría urbana confuciana-cosmológica (*Kaogongji*). Articula una secuencia horizontal implacable de puertas monumentales, plazas abiertas y pabellones jerárquicos de cubierta amarilla vidriada sobre plataformas escalonadas de mármol blanco, dominada por el Salón de la Armonía Suprema.',
      en: 'The largest surviving imperial wooden palace complex on Earth and summit of Confucian cosmological planning (*Kaogongji*). Framed by a 52-meter moat and four watchtowers, its monumental North-South axis orchestrates an ascending sequence of gateways, bridges and yellow-tiled timber halls culminating in the Hall of Supreme Harmony.',
    },
    highlights: [
      {
        es: 'Salón Taihedian (Armonía Suprema): mayor estructura imperial de madera china (11 × 5 crujías) sobre plataforma triple xumizuo.',
        en: 'Hall of Supreme Harmony: grand 11-by-5 bay timber throne hall lifted on a three-tiered white marble terrace.',
      },
      {
        es: 'Rampa tallada monolítica posterior de mármol de 250 toneladas arrastrada en invierno sobre calzadas regadas de hielo.',
        en: '250-ton carved monolithic marble imperial ramp hauled into place over artificially iced winter roads.',
      },
      {
        es: 'Arquitectura estrictamente modular de piezas intercambiables catalogadas (Yingzao Fashi) que permite reconstrucción modular.',
        en: 'Strict modular structural grid regulated by imperial rank codes controlling roof tiering, colors and bracket count.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1987) · Imperial Palaces of the Ming and Qing Dynasties in Beijing',
      'Yu Zhuoyun — Palaces of the Forbidden City (Viking / Abrams)',
    ],
  },
  {
    id: 'templo-del-cielo',
    numberCode: 'AS16',
    title: {
      es: 'Templo del Cielo (Tiantan · Salón Qiniandian)',
      en: 'Temple of Heaven (Tiantan · Hall of Prayer)',
    },
    architect: {
      es: 'Arquitectura Ritual Dinastía Ming · Emperador Yongle y Emperador Jiajing',
      en: 'Ming Imperial Ritual Architecture · Yongle & Jiajing Reigns',
    },
    volume: 'VOL1',
    eraId: 'renacimiento',
    category: 'sacred',
    syllabusTopic: {
      es: 'Horizonte Ming · Geometría cósmica Cielo-Tierra y rotonda ritual sin clavos',
      en: 'Ming Dynasty Horizon · Heaven-Earth cosmic geometry and nail-free circular timber rotunda',
    },
    dateLabel: { es: '1420 d.C. (rotonda reconst. 1890 sobre traza original)', en: '1420 AD (rotunda faithfully rebuilt 1890)' },
    yearSort: 1420,
    location: { es: 'Dongcheng, Pekín (China)', en: 'Dongcheng, Beijing (China)' },
    country: { es: 'China', en: 'China' },
    countryCode: 'CN',
    city: { es: 'Pekín', en: 'Beijing' },
    lat: 39.8822,
    lng: 116.4066,
    coordinates: '39.8822° N, 116.4066° E',
    typology: {
      es: 'Complejo ritual imperial circular con rotonda de triple cubierta cónica azulejada',
      en: 'Circular imperial sacrificial temple topped by triple cobalt-glazed timber rotunda',
    },
    dimensions: {
      es: 'Parque 273 ha · Salón Qiniandian Ø 32 m · altura 38 m · 28 pilares estructurales codificados calendáricamente',
      en: 'Park 273 ha · Qiniandian Hall Ø 32 m · H = 38 m · 28 calendar-coded nanmu columns',
    },
    materials: {
      es: 'Pino rojo y madera nanmu policromada, teja vidriada azul cobalto (color celeste) y mármol blanco tallado en 3 anillos',
      en: 'Polychrome timber ring-trusses, deep cobalt blue glazed ceramic tiles and three-tiered white marble altars',
    },
    image: A + 'templo-del-cielo.jpg',
    planImage: P + 'plan-templo-del-cielo.svg',
    planCaption: {
      es: 'Simetría axial cósmica uniendo el Altar Circular Sur (Huanqiu) y el Salón Circular Qiniandian mediante el Puente Danbi.',
      en: 'North-south ritual spine linking the Circular Mound Altar (South) to Qiniandian Rotunda via the Vermilion Bridge.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1998,
    summary: {
      es: 'Santuario cósmico donde los emperadores Ming y Qing celebraban las plegarias por las cosechas. Toda su implantación materializa el axioma tradicional «el Cielo es redondo, la Tierra cuadrada» mediante muros curvos al Norte y rectos al Sur; su rotonda central se sostiene mediante 28 columnas en tres anillos concéntricos equivalentes a las 4 estaciones, 12 meses y 12 horas del calendario solar sin viga radial alguna en el vértice.',
      en: 'Cosmic ritual complex where Ming and Qing emperors prayed for harvests. Its masterplan translates the ancient principle “Heaven is round, Earth is square” into a semicircular northern enclosure and square southern wall; inside Qiniandian, 28 nanmu columns symbolize the 4 seasons, 12 months and 12 day-hours while holding a towering 38 m triple cone without nails or cross-ties.',
    },
    highlights: [
      {
        es: 'Estructura astronómica de 28 columnas (4 pilares centrales Estaciones + 12 Meses + 12 Horas del día).',
        en: '28 timber columns encoding the solar calendar (4 Dragon-Phoenix seasonal posts + 12 months + 12 hours).',
      },
      {
        es: 'Altar Circular Huanqiu con pavimento de mármol estructurado en múltiplos exactos del número nueve imperial.',
        en: 'Circular Mound Altar paved in nine-multiples radiating from the acoustic Heart of Heaven stone.',
      },
      {
        es: 'Acústica física excepcional del Muro del Eco y la Piedra de los Tres Ecos junto al Pabellón de la Bóveda Imperial.',
        en: 'Famous acoustic wave-transmission geometry along the circular Echo Wall enclosure.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1998) · Temple of Heaven: an Imperial Sacrificial Altar in Beijing',
      'Boyd, A. — Chinese Architecture and Town Planning (Alec Tiranti)',
    ],
  },
  {
    id: 'ryoan-ji',
    numberCode: 'AS17',
    title: {
      es: 'Templo Ryōan-ji — Jardín Seco Zen (Karesansui)',
      en: 'Ryōan-ji Temple — Zen Rock Garden (Karesansui)',
    },
    architect: {
      es: 'Paisajismo Zen Rinzai Período Muromachi · Hosokawa Katsumoto',
      en: 'Muromachi Rinzai Zen Garden · Hosokawa Katsumoto',
    },
    volume: 'VOL1',
    eraId: 'renacimiento',
    category: 'sacred',
    syllabusTopic: {
      es: 'Horizonte Muromachi · Japón Zen · Minimalismo Karesansui y perspectiva asimétrica de 15 piedras',
      en: 'Muromachi Japan · Zen Karesansui minimalist rock garden and hidden 15-stone perspective',
    },
    dateLabel: { es: 'c. 1450 – 1499 d.C.', en: 'c. 1450 – 1499 AD' },
    yearSort: 1488,
    location: { es: 'Ukyō-ku, Kioto (Japón)', en: 'Ukyō-ku, Kyoto (Japan)' },
    country: { es: 'Japón', en: 'Japan' },
    countryCode: 'JP',
    city: { es: 'Kioto', en: 'Kyoto' },
    lat: 35.0345,
    lng: 135.7183,
    coordinates: '35.0345° N, 135.7183° E',
    typology: {
      es: 'Jardín seco de meditación en grava rastrillada (karesansui) ante veranda monástica',
      en: 'Contemplative dry landscape stone-and-gravel garden before monastic Hōjō hall',
    },
    dimensions: {
      es: 'Rectángulo murado 24,8 × 10,2 m (~250 m²) · 15 rocas en 5 agrupaciones de musgo (5+2+3+2+3)',
      en: 'Walled rectangle 24.8 × 10.2 m (~250 m²) · 15 stones arranged in 5 moss islands',
    },
    materials: {
      es: 'Grava de granito blanco rastrillada, 15 rocas metamórficas con musgo, muro abura-tsuchibei en barro cocido en aceite y tarima hinoki',
      en: 'Raked pale Shirakawa granite gravel, moss-rimmed stones, oil-tempered earthen walls and cypress veranda',
    },
    image: A + 'ryoan-ji.jpg',
    planImage: P + 'plan-ryoan-ji.svg',
    planCaption: {
      es: 'Planta exacta del rectángulo seco de 25 × 10 m con las cinco islas de musgo compuestas siguiendo ejes ocultos en Y.',
      en: 'Precision plan of the 25 × 10 m gravel rectangle charting the five asymmetrical mossed stone clusters.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1994,
    summary: {
      es: 'Obra cumbre de la abstracción espacial del budismo Zen y precedente directo del minimalismo moderno del siglo XX. Quince rocas irregulares distribuidas en cinco grupos sobre un mar vacío de grava blanca rastrillada logran un enigma visual intencionado: desde cualquier punto de la veranda del Hōjō siempre queda oculta al menos una roca, revelando solo quince cuando el espectador alcanza una visión mental unitaria.',
      en: 'Summit of Zen spatial abstraction and key inspiration for 20th-century architectural minimalism. Across a stark 25 × 10 m expanse of raked white gravel framed by an earthen oil-baked wall, fifteen rocks sit in five islands positioned so that from any vantage along the wooden veranda at least one stone always hides behind another.',
    },
    highlights: [
      {
        es: 'Geometría perspectiva deliberada: jamás pueden divisarse simultáneamente las 15 piedras desde un solo punto fijo.',
        en: 'Calculated parallax sightlines ensure no seated viewer along the gallery can count all 15 stones at once.',
      },
      {
        es: 'Muro en talud de barro hervido en aceite (abura-tsuchibei) cuya ligera inclinación en perspectiva expande la profundidad aparente.',
        en: 'Oil-infused earthen enclosing wall tilted subtly toward the corner to induce forced optical depth.',
      },
      {
        es: 'Influencia filosófica confesada en Mies van der Rohe, John Cage, Bruno Taut y Tadao Ando.',
        en: 'Landmark reference in spatial emptiness (*ma*) influencing 20th-century masters from Bruno Taut to Tadao Ando.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1994) · Historic Monuments of Ancient Kyoto',
      'Kuitert, W. — Themes, Scenes, and Taste in the History of Japanese Garden Art',
    ],
  },
  {
    id: 'jardin-suzhou',
    numberCode: 'AS18',
    title: {
      es: 'Jardín del Administrador Humilde (Zhuozheng Yuan)',
      en: 'Humble Administrator’s Garden (Zhuozheng Yuan)',
    },
    architect: {
      es: 'Paisajismo Literati Dinastía Ming · Wen Zhengming y Wang Xianchen',
      en: 'Ming Literati Landscape Architecture · Wen Zhengming',
    },
    volume: 'VOL1',
    eraId: 'renacimiento',
    category: 'residential',
    syllabusTopic: {
      es: 'Horizonte Ming · China Clásica · Jardín privado de agua, pabellones y paisaje prestado',
      en: 'Ming China · Private scholar-official garden, water labyrinth & borrowed landscape',
    },
    dateLabel: { es: '1509 d.C.', en: '1509 AD' },
    yearSort: 1509,
    location: { es: 'Suzhou, Jiangsu (China)', en: 'Suzhou, Jiangsu (China)' },
    country: { es: 'China', en: 'China' },
    countryCode: 'CN',
    city: { es: 'Suzhou', en: 'Suzhou' },
    lat: 31.3242,
    lng: 120.6297,
    coordinates: '31.3242° N, 120.6297° E',
    typology: {
      es: 'Jardín clásico chino residencial de láminas de agua, islas y pabellones abiertos',
      en: 'Classical Chinese scholar’s water garden with timber pavilions, zig-zag bridges and rockeries',
    },
    dimensions: {
      es: 'Extensión 5,2 hectáreas (tres quintas partes ocupadas por agua y canales comunicantes)',
      en: '5.2 hectare walled estate with interlocking lakes covering 60% of the ground area',
    },
    materials: {
      es: 'Roca lacustre porosa del Lago Tai (Taihu), madera de pinos y ginkgo, teja gris curva, pavimento de canto rodado en mosaico',
      en: 'Weathered porous Taihu limestone rockeries, dark hardwood framing, upturned grey roof eaves & pebble mosaics',
    },
    image: A + 'jardin-suzhou.jpg',
    planImage: P + 'plan-jardin-suzhou.svg',
    planCaption: {
      es: 'Recorrido cinemático por lagos encadenados entre el Salón Yuanxiangtang, el puente en zigzag y el cono visual hacia la Pagoda Norte.',
      en: 'Cinematic promenade linking lotus pools, Distant Fragrance Hall and borrowed-scenery sightline to North Pagoda.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1997,
    summary: {
      es: 'Arquetipo supremo del jardín privado letrado chino del período Ming. Mediante muros calados con celosías geométricas (louchoang), pabellones flotantes sobre lagunas, puentes quebrados en zigzag y la técnica espacial del *jiejing* («paisaje prestado»), un recinto urbano cerrado encarna un microcosmos montañoso y lacustre inabarcable de una sola mirada.',
      en: 'Pinnacle of Ming Dynasty private scholar-official landscape design. Through moon gates, perforated lattice screens, water-suspended pavilions and *jiejing* (“borrowed scenery” aligning interior axes with Suzhou’s distant North Pagoda), the enclosed urban plot unfolds an endlessly shifting natural microcosm.',
    },
    highlights: [
      {
        es: 'Recurso compositivo Jiejing («paisaje prestado»): encuadra la lejana Pagoda del Templo Norte como parte del propio jardín.',
        en: '*Jiejing* (“borrowed view”) optical composition visually annexes the distant 9-story Beisi Pagoda beyond the wall.',
      },
      {
        es: 'Salón de la Fragancia Lejana (Yuanxiangtang) acristalado a los cuatro vientos en la ribera de lotos.',
        en: 'Four-sided transparent glass-and-lattice Hall of Distant Fragrance projecting over lotus waters.',
      },
      {
        es: 'Puente cubierto en zigzag (Xiao Feihong) que ralentiza y multiplica los puntos de vista del paseo peatonal.',
        en: 'Zig-zag covered water bridge pacing the viewer’s step across shifting lakeside perspectives.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1997) · Classical Gardens of Suzhou',
      'Ji Cheng — Yuanye (The Craft of Gardens, 1631)',
    ],
  },

  // ═══════════════════ I.5 · BARROCO / PERSIA SAFÁVIDA Y JAPÓN EDO-MOMOYAMA (1600 – 1750) ═══════════════════
  {
    id: 'naqsh-e-jahan',
    numberCode: 'AS19',
    title: {
      es: 'Plaza de Naqsh-e Jahan y Mezquita del Shah (Imam)',
      en: 'Naqsh-e Jahan Square & Shah (Imam) Mosque',
    },
    architect: {
      es: 'Urbanismo y Arquitectura Persa Safávida · Ali Akbar Isfahani y Sha Abás I',
      en: 'Safavid Persian Urbanism · Ali Akbar Isfahani & Shah Abbas I',
    },
    volume: 'VOL1',
    eraId: 'barroco',
    category: 'sacred',
    syllabusTopic: {
      es: 'Barroco · Persia Safávida · Gran plaza imperial maidan y articulación urbana a 45° hacia La Meca',
      en: 'Baroque Horizon · Safavid Iran · Monumental royal Maidan and 45-degree Qibla urban hinge',
    },
    dateLabel: { es: '1598 – 1629 d.C.', en: '1598 – 1629 AD' },
    yearSort: 1611,
    location: { es: 'Isfahán (Irán)', en: 'Isfahan (Iran)' },
    country: { es: 'Irán', en: 'Iran' },
    countryCode: 'IR',
    city: { es: 'Isfahán', en: 'Isfahan' },
    lat: 32.6572,
    lng: 51.6775,
    coordinates: '32.6572° N, 51.6775° E',
    typology: {
      es: 'Gran plaza cívico-real porticada (Maidan) y gran mezquita safávida de cuatro iwanes y cúpula doble',
      en: 'Imperial arcaded public square (Maidan) anchored by double-dome Safavid congregational mosque',
    },
    dimensions: {
      es: 'Plaza 560 × 160 m (≈ 9 ha) · Cúpula principal doble cáscara H = 52 m · portal Pishtaq H = 27 m',
      en: 'Square 560 × 160 m (≈ 9 ha) · Double-shell turquoise dome H = 52 m · Portal H = 27 m',
    },
    materials: {
      es: 'Estructura porticada en ladrillo cocido y revestimiento integral en mosaico y azulejo polícromo de siete colores (haft-rangi)',
      en: 'Structural brick masonry clad completely in cobalt, turquoise and gold seven-color glazed tilework (haft-rangi)',
    },
    image: A + 'naqsh-e-jahan.jpg',
    planImage: P + 'plan-naqsh-e-jahan.svg',
    planCaption: {
      es: 'Resolución magistral del encuentro urbano-sacro: el vestíbulo en codo gira 45° la gran mezquita respecto al rectángulo N-S de la plaza.',
      en: 'Urban pivot geometry: bent entry vestibule rotates the mosque axis 45° toward Mecca from the N-S public Maidan.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1979,
    summary: {
      es: 'Una de las mayores plazas monumentales creadas jamás y corazón urbanístico de la Isfahán safávida («Isfahán es la mitad del mundo»). El arquitecto Ali Akbar Isfahani resolvió un reto magistral en la cabecera sur: mantuvo el gran portal monumental (*pishtaq*) perfectamente alineado con el borde de la plaza pública, y tras cruzar el umbral giró ocultamente el patio de cuatro iwanes 45 grados hacia la Qibla de La Meca.',
      en: 'Among the grandest planned public squares in world urbanism and heart of Safavid Isfahan. Architect Ali Akbar Isfahani executed a celebrated geometric coup at its southern end: keeping the soaring blue-tiled gateway aligned squarely onto the rectangular plaza, then pivoting the entire four-iwan courtyard invisibly by 45 degrees inside the vestibule to orient the prayer hall toward Mecca.',
    },
    highlights: [
      {
        es: 'Rótula espacial de 45° en el vestíbulo de entrada que armoniza el urbanismo cardinal de la plaza con la orientación Qibla.',
        en: 'Hidden 45-degree hinge vestibule resolving civic plaza orthogonality with strict Qibla orientation.',
      },
      {
        es: 'Cúpula bulbosa de doble cáscara separada por 14 m de cámara vacía que genera doble escala monumental y acústica de foco.',
        en: 'Double-shell bulbous dome separated by a 14 m structural void producing resonant acoustic focus.',
      },
      {
        es: 'Azulejería rápida de siete colores (haft-rangi) que permitió revestir superficies inmensas en azul cobalto y turquesa.',
        en: 'Extensive *haft-rangi* seven-color underglaze ceramic cladding luminous across 18,000 square meters.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1979) · Meidan Emam, Esfahan',
      'Pope, A. U. — Persian Architecture (George Braziller)',
    ],
  },
  {
    id: 'sheikh-lotfollah',
    numberCode: 'AS20',
    title: {
      es: 'Mezquita del Jeque Lotfollah',
      en: 'Sheikh Lotfollah Mosque',
    },
    architect: {
      es: 'Arquitectura Persa Safávida · Baha al-Din al-Amili y Ustad Mohammad Reza Isfahani',
      en: 'Safavid Persian Architecture · Ustad Mohammad Reza Isfahani',
    },
    volume: 'VOL1',
    eraId: 'barroco',
    category: 'sacred',
    syllabusTopic: {
      es: 'Barroco · Persia Safávida · Espacio introspectivo de luz indirecta y cúpula pavo real',
      en: 'Baroque Horizon · Safavid Iran · Pure domed chamber and chiaroscuro bent entrance',
    },
    dateLabel: { es: '1603 – 1619 d.C.', en: '1603 – 1619 AD' },
    yearSort: 1619,
    location: { es: 'Isfahán (Irán)', en: 'Isfahan (Iran)' },
    country: { es: 'Irán', en: 'Iran' },
    countryCode: 'IR',
    city: { es: 'Isfahán', en: 'Isfahan' },
    lat: 32.6574,
    lng: 51.6788,
    coordinates: '32.6574° N, 51.6788° E',
    typology: {
      es: 'Oratorio real privado de cámara cuadrada única abovedada (sin patio ni minaretes)',
      en: 'Private royal mosque conceived as a single square domed chamber without courtyard or minarets',
    },
    dimensions: {
      es: 'Cámara interior cuadrada 19 × 19 m · cúpula simple de ladrillo Ø 12 m · altura interior 22 m',
      en: 'Square sanctuary 19 × 19 m · single-shell glazed dome Ø 12 m · interior height 22 m',
    },
    materials: {
      es: 'Ladrillo, mosaico cerámico moarraq cortado a mano y celosías de barro vidriado turquesa, crema y lapislázuli',
      en: 'Brick core finished with intricate cut-tile mosaic (moarraq) and pierced glazed lattice windows',
    },
    image: A + 'sheikh-lotfollah.jpg',
    planImage: P + 'plan-sheikh-lotfollah.svg',
    planCaption: {
      es: 'Pasaje en L oscuro de descompresión y reorientación que desemboca súbitamente en la cúpula de luz filtrada.',
      en: 'Bent darkened transition corridor turning 45° before bursting unexpectedly into the luminous domed chamber.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1979,
    summary: {
      es: 'Joya íntima del siglo XVII y cima mundial del diseño cromático-lumínico islámico. A diferencia de la vecina Mezquita del Shah, prescinde por completo de patio abierto y alminares: el visitante entra por un pasillo largo, quebrado y en penumbra que limpia la retina de la luz intensa del exterior antes de abrirse bajo una cúpula de tonos crema-dorados que cambian del rosa al azul según la hora del día.',
      en: 'Intimate architectural jewel of Safavid Isfahan and pinnacle of Islamic chiaroscuro light choreography. Lacking any open courtyard or minarets, a long dimly lit bent corridor slows the visitor and adjusts eyesight before opening beneath an astonishing dome whose cream-and-turquoise arabesques shimmer like a spreading peacock tail.',
    },
    highlights: [
      {
        es: 'Cúpula interior con trazo en espiral decreciente de rombos cuyo brillo solar dibuja en el vértice la cola de un pavo real.',
        en: 'Concentric diminishing-diamond ceiling pattern forming the famous golden peacock sunburst reflection.',
      },
      {
        es: 'Secuencia fenomenológica pura: compresión oscura en el pasaje quebrado frente a expansión lumínica zenital controlada.',
        en: 'Dramatic spatial compression and dark adaptation through the dog-leg corridor into golden sanctuary stillness.',
      },
      {
        es: 'Doble muro de transición en tambor horadado por dieciséis celosías para tamizar el deslumbramiento persa.',
        en: 'Deeply splayed sixteen-window drum filtering harsh Iranian sunbeams into soft indirect radiance.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1979) · Meidan Emam, Esfahan',
      'Stierlin, H. — Ispahan: Image du Paradis',
    ],
  },
  {
    id: 'castillo-himeji',
    numberCode: 'AS21',
    title: {
      es: 'Castillo de Himeji («Garza Blanca» · Shirasagi-jō)',
      en: 'Himeji Castle (“White Heron Castle”)',
    },
    architect: {
      es: 'Arquitectura Fortificada Azuchi-Momoyama · Ikeda Terumasa',
      en: 'Azuchi-Momoyama Fortification Architecture · Ikeda Terumasa',
    },
    volume: 'VOL1',
    eraId: 'barroco',
    category: 'palace',
    syllabusTopic: {
      es: 'Horizonte Edo-Momoyama · Japón · Sistema defensivo laberíntico y torreón escalonado tenshu',
      en: 'Momoyama-Edo Horizon · Japan · Spiral fortification labyrinth and timber tenshu keep',
    },
    dateLabel: { es: '1601 – 1609 d.C.', en: '1601 – 1609 AD' },
    yearSort: 1609,
    location: { es: 'Himeji, Prefectura de Hyōgo (Japón)', en: 'Himeji, Hyōgo Prefecture (Japan)' },
    country: { es: 'Japón', en: 'Japan' },
    countryCode: 'JP',
    city: { es: 'Himeji', en: 'Himeji' },
    lat: 34.8394,
    lng: 134.6939,
    coordinates: '34.8394° N, 134.6939° E',
    typology: {
      es: 'Ciudadela militar feudal con torreón central unido a tres torreones satélite (Renritsu-shiki)',
      en: 'Linked castle keep complex (Renritsu-shiki tenshu) above concentric spiral stone ramparts',
    },
    dimensions: {
      es: 'Torreón Mayor 6 pisos interiores + sótano · H = 46,4 m sobre la colina · 83 edificios defensivos en madera',
      en: 'Main Keep 6 stories + basement · H = 46.4 m above hill · 83 interconnected defensive structures',
    },
    materials: {
      es: 'Muros ciclopeos curvos en piedra seca (ishigaki), armadura interior de dos mástiles continuos de abeto y revoco blanco ignífugo shikkui',
      en: 'Battered cyclopean dry-stone ramparts (ishigaki), dual full-height fir mast core & fireproof white shikkui plaster',
    },
    image: A + 'castillo-himeji.jpg',
    planImage: P + 'plan-castillo-himeji.svg',
    planCaption: {
      es: 'Laberinto defensivo en espiral ascendente que obliga al atacante a exponer su flanco por patios sucesivos antes del tenshu.',
      en: 'Spiral defensive approach forcing attackers through hairpin courtyards beneath crossfire loops before reaching the main keep.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1993,
    summary: {
      es: 'El arquetipo perfecto e intacto de la arquitectura fortificada japonesa feudal. Su elegante silueta ascendente de tejados blancos superpuestos —bautizada «Garza Blanca»— oculta un sistema implacable: dos pilares continuos gigantescos recorren toda su altura interior, un revoco de cal blanca con algas la protege del fuego de mosquete y un trazado de accesos en espiral desorienta a cualquier asaltante bajo ochenta puestos de fuego cruzado.',
      en: 'Japan’s supreme intact surviving feudal castle. Beneath its poetic soaring silhouette nicknamed “White Heron”, two continuous 24-meter fir mast-pillars bind six timber stories coated completely in fireproof white *shikkui* lime plaster, guarded by an ingenious spiral maze of walled baileys that trap attackers beneath crossfire.',
    },
    highlights: [
      {
        es: 'Murallas curvas en perfil abanico (Ōgi-no-kōbai) cuya pendiente aumenta exponencialmente en altura.',
        en: 'Distinctive concave batter stone foundations (*ōgi-no-kōbai*) balancing earth thrust and resisting climbing.',
      },
      {
        es: 'Dos mástiles maestros continuos de madera de abeto e hinoki (24,6 m) que cosen verticalmente todo el torreón mayor.',
        en: 'Twin monolithic 24.6 m inner structural pillars anchoring all six stories down to the stone cellar.',
      },
      {
        es: 'Conservado original de 1609 tras sobrevivir intacto tanto a la Modernización Meiji como a los bombardeos de 1945.',
        en: 'Survived 1609 construction intact through wartime air raids and major 1995 Kobe seismic shocks.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1993) · Himeji-jo',
      'Hinago, M. — Japanese Castles (Kodansha International)',
    ],
  },
  {
    id: 'villa-katsura',
    numberCode: 'AS22',
    title: {
      es: 'Villa Imperial de Katsura (Katsura Rikyū)',
      en: 'Katsura Imperial Villa (Katsura Rikyū)',
    },
    architect: {
      es: 'Estilo Sukiya-zukuri Japonés · Príncipes Toshihito y Toshitada Hachijō',
      en: 'Sukiya-zukuri Architecture · Princes Toshihito & Toshitada',
    },
    volume: 'VOL1',
    eraId: 'barroco',
    category: 'residential',
    syllabusTopic: {
      es: 'Horizonte Edo · Japón · Sukiya-zukuri, planta escalonada Ganko y raíz del Movimiento Moderno',
      en: 'Edo Period Japan · Sukiya-zukuri aesthetics, Ganko staggered plan and Modernist precursor',
    },
    dateLabel: { es: '1615 – 1663 d.C.', en: '1615 – 1663 AD' },
    yearSort: 1642,
    location: { es: 'Nishikyō-ku, Kioto (Japón)', en: 'Nishikyō-ku, Kyoto (Japan)' },
    country: { es: 'Japón', en: 'Japan' },
    countryCode: 'JP',
    city: { es: 'Kioto', en: 'Kyoto' },
    lat: 34.9836,
    lng: 135.7094,
    coordinates: '34.9836° N, 135.7094° E',
    typology: {
      es: 'Villa imperial de recreo con pabellones Shoin escalonados en diagonal y pabellones de té en jardín',
      en: 'Staggered diagonal Shoin timber residence integrated with tea houses along a stroll garden pond',
    },
    dimensions: {
      es: 'Recinto 7 hectáreas · bloque palatino modular sobre retícula tatami (180 × 90 cm) y pilares elevados sobre piedras',
      en: '7-hectare stroll garden · modular Shoin pavilions calibrated by standardized 180 × 90 cm tatami grid',
    },
    materials: {
      es: 'Ciprés hinoki, cedro cryptomeria, papel traslúcido shōji, tableros fusuma, bambú trenzado y grava natural del río Katsura',
      en: 'Hinoki cypress, cedar, translucent shōji paper sliding screens, woven bamboo, clay plaster & tatami mats',
    },
    image: A + 'villa-katsura.jpg',
    planImage: P + 'plan-villa-katsura.svg',
    planCaption: {
      es: 'Disposición diagonal en vuelo de gansos (Ganko) abriendo cada pabellón al estanque sin bloquear jamás las vistas vecinas.',
      en: 'Echelon “flying-geese” (Ganko) pavilion cascade opening panoramic pond sightlines from every successive hall.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    summary: {
      es: 'Reconocida por Bruno Taut, Walter Gropius y Kenzo Tange como una de las residencias más importantes de toda la historia de la arquitectura. Al articular tres pabellones sucesivos en un escalonamiento diagonal en «vuelo de gansos» (*ganko*) con tabiques móviles *shōji* y módulos proporcionales tatami, anticipó tres siglos antes la planta libre, la fachada ligera y la continuidad interior-exterior del Movimiento Moderno.',
      en: 'Acclaimed by Bruno Taut, Walter Gropius and Kenzo Tange as a supreme milestone anticipating Modernism by three centuries. Its diagonal “flying-geese” (*ganko*) stagger elevates asymmetrical tatami-proportioned pavilions on stone pads so every wing opens completely onto the stroll garden via sliding translucent *shōji* screens.',
    },
    highlights: [
      {
        es: 'Planta escalonada Ganko: la secuencia Ko-shoin → Chū-shoin → Shin-goten multiplica fachadas y ventilación.',
        en: 'Diagonal *ganko* staggered floor plan maximizing daylight, cross-breezes and oblique garden vistas.',
      },
      {
        es: 'Cimientos elevados en humedad (kura-tsukuri sobre piedras sin argamasa) y plataforma de bambú para observar la luna.',
        en: 'Elevated timber framing hovering lightly over stone pads with cantilevered bamboo moon-viewing platform.',
      },
      {
        es: 'Diálogo entre el austero jardín de paseo y cuatro casas de té minimalistas (Shōkintei, Gepparō, Shōiken, Shōkatei).',
        en: 'Four exquisite lakeside tea pavilions contrasting monochrome geometric screens with natural stone paths.',
      },
    ],
    sources: [
      'Gropius, W. & Tange, K. — Katsura: Tradition and Creation in Japanese Architecture (Yale University Press)',
      'Taut, B. — Houses and People of Japan (1937)',
    ],
  },
  {
    id: 'palacio-potala',
    numberCode: 'AS23',
    title: {
      es: 'Palacio de Potala',
      en: 'Potala Palace',
    },
    architect: {
      es: 'Arquitectura Tibetana-Himaláyica Ming-Qing · Quinto Dalái Lama (Lozang Gyatso)',
      en: 'Tibetan-Himalayan Architecture · 5th Dalai Lama',
    },
    volume: 'VOL1',
    eraId: 'barroco',
    category: 'palace',
    syllabusTopic: {
      es: 'Horizonte Qing · China / Tíbet · Ciudadela escalonada himaláyica en ataludado telúrico',
      en: 'Qing-Tibetan Horizon · Terraced Himalayan citadel with monumental battered stone walls',
    },
    dateLabel: { es: '1645 – 1694 d.C.', en: '1645 – 1694 AD' },
    yearSort: 1649,
    location: { es: 'Lhasa, Tíbet (China · 3.700 m s. n. m.)', en: 'Lhasa, Tibet (China · 3,700 m elevation)' },
    country: { es: 'China', en: 'China' },
    countryCode: 'CN',
    city: { es: 'Lhasa', en: 'Lhasa' },
    lat: 29.6556,
    lng: 91.1172,
    coordinates: '29.6556° N, 91.1172° E',
    typology: {
      es: 'Palacio-monasterio fortaleza en ladera rocosa con Palacio Blanco y Palacio Rojo',
      en: 'Stepped cliffside fortress-monastery uniting White secular Palace and Red sacred Palace',
    },
    dimensions: {
      es: 'Fachada 360 × 350 m · altura 117 m en 13 niveles · más de 1.000 salas · murallas de granito hasta 5 m de espesor',
      en: 'Width 360 m · cliff rise 117 m over 13 tiers · over 1,000 rooms · granite walls up to 5 m thick',
    },
    materials: {
      es: 'Mampostería de granito ataludada consolidada con cobre fundido antisísmico en las juntas, adobe y tierra blanca encalada',
      en: 'Sloped granite ashlar consolidated with poured bronze seismic shear joints, rammed earth & whitewash mortar',
    },
    image: A + 'palacio-potala.jpg',
    planImage: P + 'plan-palacio-potala.svg',
    planCaption: {
      es: 'Sección-alzado constructivo sobre la colina Marpo Ri mostrando rampas en zigzag, Palacio Blanco y núcleo sacro Palacio Rojo.',
      en: 'Topographic section-elevation cascading down Marpo Ri hill from the central Red Palace through zig-zag processional ramps.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1994,
    summary: {
      es: 'Espectacular integración orgánica entre arquitectura defensiva y topografía himaláyica a 3.700 metros de altitud. Levantado sobre la Colina Roja (Marpo Ri), sus gigantescos muros blancos de piedra fuertemente inclinados hacia el interior (en talud antisísmico con fundición de cobre en cimentación) crecen literalmente desde la roca y coronan en las cubiertas doradas del Palacio Rojo.',
      en: 'Monumental fusion of architecture and Himalayan cliffside topography at 3,700 meters altitude. Rising directly out of Red Hill (Marpo Ri), its dramatic battered granite ramparts—internally strengthened with poured molten copper seismic joints—anchor 13 terraced levels splitting into the administrative White Palace and sacred Red Palace.',
    },
    highlights: [
      {
        es: 'Muros en talud pronunciado que reducen su espesor desde 5 m en base hasta 1 m en coronación con junta de cobre antisísmica.',
        en: 'Strongly battered granite masonry walls tapering from 5 m base to 1 m top using poured copper base stabilizers.',
      },
      {
        es: 'Asoleo y coloración térmica funcional: encalado blanco en estancias residenciales frente al rojo sacro ocre arga.',
        en: 'Bio-climatic orientation facing south combined with light-reflecting white lime and insulative arga roof screed.',
      },
      {
        es: 'Monumento más elevado arquitectónicamente inscrito como Patrimonio Mundial de la UNESCO.',
        en: 'Highest monumental palace citadel complex inscribed on the UNESCO World Heritage List.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1994) · Historic Ensemble of the Potala Palace, Lhasa',
      'Larsen, K. & Sinding-Larsen, A. — The Lhasa Atlas',
    ],
  },

  // ═══════════════════ II.1 · SIGLO XIX Y TRANSICIÓN MODERNIZADORA (1780 – 1930) ═══════════════════
  {
    id: 'nasir-al-mulk',
    numberCode: 'AS24',
    title: {
      es: 'Mezquita Nasir al-Mulk («Mezquita Rosa»)',
      en: 'Nasir al-Mulk Mosque (“Pink Mosque”)',
    },
    architect: {
      es: 'Arquitectura Persa Período Qajar · Mirza Hasan Ali y maestros de Shiraz',
      en: 'Qajar Period Persian Architecture · Mirza Hasan Ali & Shiraz Masters',
    },
    volume: 'VOL2',
    eraId: 'industrial-vanguardias',
    category: 'sacred',
    syllabusTopic: {
      es: 'Siglo XIX · Persia Qajar · Cromatismo lumínico de vitrales orsi y sala hipóstila de invierno',
      en: '19th Century · Qajar Iran · Kaleidoscopic orsi stained-glass daylighting & carved hypostyle',
    },
    dateLabel: { es: '1876 – 1888 d.C.', en: '1876 – 1888 AD' },
    yearSort: 1888,
    location: { es: 'Shiraz, Fars (Irán)', en: 'Shiraz, Fars (Iran)' },
    country: { es: 'Irán', en: 'Iran' },
    countryCode: 'IR',
    city: { es: 'Shiraz', en: 'Shiraz' },
    lat: 29.6085,
    lng: 52.5485,
    coordinates: '29.6085° N, 52.5485° E',
    typology: {
      es: 'Mezquita de patio qajar con sala de oración invernal abovedada e ilusionismo vitral al Este',
      en: 'Qajar courtyard mosque famed for its east-facing stained-glass winter shabestan hall',
    },
    dimensions: {
      es: 'Superficie 2.980 m² · Shabestán Oeste con 12 columnas monolíticas helicoidales en 2 hileras de 6',
      en: 'Footprint 2,980 m² · West Prayer Hall with 12 helical stone columns arranged in two 6-column bays',
    },
    materials: {
      es: 'Piedra tallada helicoidal de Shiraz, azulejo vidriado en tonos rosa fucsia, madera de nogal y vidrio de colores en celosías orsi',
      en: 'Helically fluted local limestone, rose-pink haft-rangi glaze tilework, walnut timber and colored glass orsi lattices',
    },
    image: A + 'nasir-al-mulk.jpg',
    planImage: P + 'plan-nasir-al-mulk.svg',
    planCaption: {
      es: 'Shabestán Oeste hipóstilo con siete vanos rasgados orientados exactamente al sol rasante matinal del Este.',
      en: 'Western winter prayer hall whose seven east-facing *orsi* arched openings capture low morning eastern rays.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    summary: {
      es: 'Joya de la arquitectura persa tardía de dinastía Qajar célebre por transformar la luz solar matinal en arquitectura inmaterial pura. Sus siete altos arcos apuntados de madera y cristal polícromo (*orsi*) orientados específicamente hacia el alba del Este inundan las doce columnas pétreas torsas y las bóvedas vaídas rosas con un caleidoscopio proyectado sobre las alfombras persas.',
      en: 'Late Qajar Persian architectural gem renowned for transforming morning sunlight into immaterial chromatic architecture. Its seven tall arched walnut-and-colored-glass *orsi* windows face strictly due east so low dawn sunbeams flood the twelve spiral-carved limestone pillars and rose-tiled vaults with shifting stained-glass geometry.',
    },
    highlights: [
      {
        es: 'Orientación solar calculada al alba: el fenómeno prismático máximo ocurre exclusivamente entre las 7:00 y las 9:30 AM.',
        en: 'Solar-calibrated eastern façade generating peak prismatic floor light exclusively between dawn and 9:30 AM.',
      },
      {
        es: 'Doce columnas monolíticas talladas en estrías espirales representando simbólicamente los doce imanes chiíes.',
        en: 'Twelve carved helical-fluted columns supporting vaulted groin ceilings clad in floral pink haft-rangi tile.',
      },
      {
        es: 'Arco perlado de gran alzada en el Iwán Norte (Taq-e Morvarid) revestido de rosas sobre fondo esmalte blanco.',
        en: 'Monumental North Pearl Arch (*Taq-e Morvarid*) framed by luminous floral Qajar ceramic decoration.',
      },
    ],
    sources: [
      'Scarce, J. — Isfahan & Shiraz · The Architecture of Qajar Iran',
      'Iranian Cultural Heritage Organization (ICHTO) Monograph',
    ],
  },

  // ═══════════════════ II.3 · CONTEMPORÁNEA, METABOLISMO Y PRITZKER ASIÁTICO (1960 – HOY) ═══════════════════
  {
    id: 'torre-azadi',
    numberCode: 'AS25',
    title: {
      es: 'Torre Azadi (Monumento Nacional Shahyad)',
      en: 'Azadi Tower (Shahyad Monument)',
    },
    architect: {
      es: 'Hossein Amanat · Ingeniería estructural Ove Arup & Partners',
      en: 'Hossein Amanat · Structural engineering by Ove Arup',
    },
    volume: 'VOL2',
    eraId: 'contemporanea',
    category: 'civic',
    syllabusTopic: {
      es: 'Contemporánea · Irán Moderno · Síntesis paramétrica temprana entre arco sasánida e islámico',
      en: 'Contemporary · Modern Iran · Early computer-aided synthesis of Sassanian and Safavid vaulting',
    },
    dateLabel: { es: '1971', en: '1971' },
    yearSort: 1971,
    location: { es: 'Plaza Azadi, Teherán (Irán)', en: 'Azadi Square, Tehran (Iran)' },
    country: { es: 'Irán', en: 'Iran' },
    countryCode: 'IR',
    city: { es: 'Teherán', en: 'Tehran' },
    lat: 35.6997,
    lng: 51.3380,
    coordinates: '35.6997° N, 51.3380° E',
    typology: {
      es: 'Arco monumental híbrido de cuatro apoyos parabólicos, museo subterráneo y mirador',
      en: 'Four-legged hyperbolic architectural arch gateway, gallery shaft and subterranean museum',
    },
    dimensions: {
      es: 'Altura total 45 m · envergadura de base 63 × 42 m · 8.000 bloques de mármol blanco tallados por ordenador',
      en: 'Height 45 m · footprint 63 × 42 m · clad in 8,000 individually shaped Isfahan marble blocks',
    },
    materials: {
      es: 'Hormigón armado blanco vertido con precisión informática (Ove Arup), revestimiento de 8.000 losas de mármol de Isfahán y cerámica turquesa',
      en: 'Computer-modeled cast concrete shell engineered with Ove Arup, clad in 8,000 Joshaghan white marble stones & turquoise tile',
    },
    image: A + 'torre-azadi.jpg',
    planImage: P + 'plan-torre-azadi.svg',
    planCaption: {
      es: 'Plaza elíptica ajardinada centrada en las cuatro pilas parabólicas hiperbólicas que confluyen hacia la bóveda superior.',
      en: 'Elliptical urban plaza anchoring the four sweeping hyperbolic concrete legs beneath the upper gallery cupola.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    summary: {
      es: 'Icono absoluto de la modernidad arquitectónica iraní, proyectado con apenas veinticuatro años por Hossein Amanat en colaboración con Ove Arup mediante cálculos informáticos pioneros en 1969. El arco inferior evoca la bóveda parabólica sasánida de Ctesifonte mientras el arco superior apuntado prolonga la geometría safávida, unificados por una torsión continua recubierta con 8.000 piedras de mármol talladas cada una con forma distinta.',
      en: 'Defining landmark of Iranian modernism designed by 24-year-old Hossein Amanat using early computer geometry with Ove Arup. Its lower parabolic arch channels Sassanian Taq Kasra while the upper pointed vault echoes Safavid arches—linked through twisting hyperboloid geometry clad in 8,000 uniquely carved blocks of white Joshaghan marble.',
    },
    highlights: [
      {
        es: 'Uso pionero del cálculo computacional (1969) para generar la geometría reglada de los 8.000 sillares de mármol único.',
        en: 'Early 1969 computer geometry cutting 8,000 individually unique marble cladding blocks without visible repetition.',
      },
      {
        es: 'Doble lectura cultural exacta: arco parabólico inferior sasánida fusionado con arco apuntado persa islámico.',
        en: 'Visual dialogue bridging pre-Islamic Sassanian parabolic spans with pointed Islamic vault geometry.',
      },
      {
        es: 'Alberga museo subterráneo, fuente ceremonial radial e interior acústico abovedado revestido en cerámica persa.',
        en: 'Conceals a radial subterranean exhibition complex beneath the elliptical water-court apron.',
      },
    ],
    sources: [
      'Amanat, H. & Ove Arup — Design and Construction of the Shahyad Aryamehr Monument',
      'Encyclopaedia Iranica · Azadi Tower',
    ],
  },
  {
    id: 'nakagin-capsule',
    numberCode: 'AS26',
    title: {
      es: 'Torre Nakagin Capsule',
      en: 'Nakagin Capsule Tower',
    },
    architect: {
      es: 'Kisho Kurokawa (Grupo Metabolismo Japonés)',
      en: 'Kisho Kurokawa (Japanese Metabolism)',
    },
    architectId: 'kurokawa',
    volume: 'VOL2',
    eraId: 'contemporanea',
    category: 'residential',
    syllabusTopic: {
      es: 'Contemporánea · Metabolismo Japonés · Megaestructura orgánica de cápsulas reemplazables',
      en: 'Contemporary · Japanese Metabolism · Organic megastructure with plug-in steel modules',
    },
    dateLabel: { es: '1970 – 1972 (desmontada en 2022)', en: '1970 – 1972 (dismantled 2022)' },
    yearSort: 1972,
    location: { es: 'Shimbashi, Minato-ku, Tokio (Japón)', en: 'Shimbashi, Minato-ku, Tokyo (Japan)' },
    country: { es: 'Japón', en: 'Japan' },
    countryCode: 'JP',
    city: { es: 'Tokio', en: 'Tokyo' },
    lat: 35.6656,
    lng: 139.7634,
    coordinates: '35.6656° N, 139.7634° E',
    typology: {
      es: 'Torre residencial metabolista de dos núcleos portantes y 140 cápsulas prefabricadas en voladizo',
      en: 'Metabolist twin-core tower cantilevered with 140 plug-in prefabricated steel living capsules',
    },
    dimensions: {
      es: 'Torres de 11 y 13 plantas (H = 54 m) · 140 cápsulas estándar 2,5 × 4,0 × 2,5 m (~10 m² cada una)',
      en: 'Twin cores 11 & 13 stories (H = 54 m) · 140 identical steel modules 2.5 × 4.0 × 2.5 m',
    },
    materials: {
      es: 'Núcleos rígidos de hormigón armado vertido, cajas prefabricadas de acero soldado tipo contenedor con óculo circular',
      en: 'Twin reinforced concrete vertical shafts supporting welded light-gauge steel boxes with circular porthole windows',
    },
    image: A + 'nakagin-capsule.jpg',
    planImage: P + 'plan-nakagin-capsule.svg',
    planCaption: {
      es: 'Dos núcleos asimétricos de circulación vertical con cápsulas atornilladas individualmente mediante cuatro pernos de alta tensión.',
      en: 'Twin asymmetrical vertical circulation cores bolted with cantilevered rectangular living pods via four anchor bolts.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    docomomo: true,
    conservationState: 'lost',
    summary: {
      es: 'Manifiesto construido más célebre del Metabolismo Japonés. Kisho Kurokawa distinguió radicalmente la infraestructura permanente (dos torres núcleo de hormigón armado con ascensores e instalaciones) de los órganos celulares efímeros (140 miniviviendas prefabricadas de acero equipadas en astillero naval e izadas mediante cuatro pernos reemplazables cada 25 años).',
      en: 'Most iconic built manifesto of the Japanese Metabolist Movement. Kisho Kurokawa separated permanent urban infrastructure (two reinforced-concrete circulation towers) from replaceable living cells: 140 prefabricated steel micro-apartments outfitted like ship cabins with built-in stereos and televisions, bolted independently to the shafts via four removable bolts.',
    },
    highlights: [
      {
        es: 'Primer ejemplo mundial construido de arquitectura residencial plug-in basada en recambio biológico cíclico.',
        en: 'First realized plug-in capsule housing system structured around biological metabolic cycle renewal.',
      },
      {
        es: 'Cada cápsula de 10 m² integraba escritorio plegable, magnetófono reel-to-reel, baño monobloque y ojo de buey Ø 1,3 m.',
        en: 'Each 10 m² shipyard-built capsule came pre-fitted with bathroom unit, rotary desk, stereo and Ø 1.3 m porthole.',
      },
      {
        es: 'Tras su desmantelamiento en 2022, veintitrés cápsulas individuales se han restaurado y preservado en museos internacionales.',
        en: 'Following 2022 dismantling, 23 original capsules were salvaged and preserved in international design collections.',
      },
    ],
    sources: [
      'Kurokawa, K. — Metabolism in Architecture (Studio Vista, 1977)',
      'DOCOMOMO Japan · Registered Modernist Heritage',
    ],
  },
  {
    id: 'iglesia-de-la-luz',
    numberCode: 'AS27',
    title: {
      es: 'Iglesia de la Luz (Ibaraki Kasugaoka)',
      en: 'Church of the Light (Ibaraki)',
    },
    architect: {
      es: 'Tadao Ando (Premio Pritzker 1995)',
      en: 'Tadao Ando (1995 Pritzker Laureate)',
    },
    architectId: 'tadao-ando',
    volume: 'VOL2',
    eraId: 'contemporanea',
    category: 'sacred',
    syllabusTopic: {
      es: 'Contemporánea · Japón Minimalista · Tadao Ando, hormigón sedoso y vacío lumínico',
      en: 'Contemporary · Japanese Minimalism · Tadao Ando, silky architectural concrete & light void',
    },
    dateLabel: { es: '1987 – 1989', en: '1987 – 1989' },
    yearSort: 1989,
    location: { es: 'Ibaraki, Prefectura de Osaka (Japón)', en: 'Ibaraki, Osaka Prefecture (Japan)' },
    country: { es: 'Japón', en: 'Japan' },
    countryCode: 'JP',
    city: { es: 'Ibaraki (Osaka)', en: 'Ibaraki (Osaka)' },
    lat: 34.8186,
    lng: 135.5372,
    coordinates: '34.8186° N, 135.5372° E',
    typology: {
      es: 'Capilla parroquial minimalista en caja rectangular de hormigón armado visto',
      en: 'Minimalist parish chapel within austere cast-in-place board-formed architectural concrete box',
    },
    dimensions: {
      es: 'Nave de tres cubos exactos: 5,9 × 17,7 × 5,9 m (113 m²) · muro diagonal exento a 15°',
      en: 'Three-cube main volume: 5.9 × 17.7 × 5.9 m (113 m²) · freestanding 15-degree intersecting wall',
    },
    materials: {
      es: 'Hormigón visto encofrado con módulos tatami (conos de tirante vistos) y entarimado oscuro de andamio reciclado sugi',
      en: 'Satin formwork-grade architectural concrete with visible tie-cone grid & dark stained reused scaffolding planks',
    },
    image: A + 'iglesia-de-la-luz.jpg',
    planImage: P + 'plan-iglesia-de-la-luz.svg',
    planCaption: {
      es: 'Tres cubos puros de hormigón visto atravesados a 15 grados por un muro oblicuo exento y rasgadura cruciforme al Este.',
      en: 'Pure three-cube concrete prism sliced diagonally at 15° by an independent entrance screen opposite the slit cross.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    summary: {
      es: 'Obra maestra canónica de Tadao Ando con presupuesto mínimo. Un paralelepípedo puro de tres cubos de hormigón visto cuya única ornamentación nace al vaciar el muro testero del altar con una cruz de extremo a extremo, enfrentando la oscuridad absoluta de la materia sólida contra una espada de luz solar viviente sin ornamento religioso añadido.',
      en: 'Canonical masterwork of poetic minimalism realized by Tadao Ando on a modest parish budget. Three precise concrete cubes sit intersected at 15 degrees by a freestanding baffle wall; at the eastern sanctuary wall, a full-height, full-width cruciform void slices completely through the concrete so raw solar light materializes the cross against silence.',
    },
    highlights: [
      {
        es: 'Prescindir del vidrio inicialmente en la cruz vaciada permitió que viento, acústica y luz natural definieran el umbral sacro.',
        en: 'Deeply recessed cruciform gap transforms pure absence of material into the sole luminous icon of the sanctuary.',
      },
      {
        es: 'Bancos y pavimento ejecutados deliberadamente en tablones rugosos oscuros de andamio reutilizado de la obra.',
        en: 'Pews and sloped floorboards crafted strictly from low-cost blackened sugi wood reused from construction scaffolding.',
      },
      {
        es: 'Encofrado modulado exactamente a las dimensiones tradicionales japonesas de un tatami (90 × 180 cm).',
        en: 'Every exterior concrete formwork seam and tie-hole rhythm obeys standardized 90 × 180 cm tatami proportions.',
      },
    ],
    sources: [
      'Dal Co, F. — Tadao Ando: Complete Works (Phaidon)',
      'Frampton, K. — Studies in Tectonic Culture (MIT Press)',
    ],
  },
  {
    id: 'mediateca-sendai',
    numberCode: 'AS28',
    title: {
      es: 'Mediateca de Sendai',
      en: 'Sendai Mediatheque',
    },
    architect: {
      es: 'Toyo Ito (Premio Pritzker 2013) · Mutsuro Sasaki (ingeniería estructural)',
      en: 'Toyo Ito (2013 Pritzker Laureate) · Mutsuro Sasaki (structural)',
    },
    architectId: 'toyo-ito',
    volume: 'VOL2',
    eraId: 'contemporanea',
    category: 'civic',
    syllabusTopic: {
      es: 'Contemporánea · Japón Digital/Estructural · Tubos de celosía orgánica y planta libre fluida',
      en: 'Contemporary · Japan · Structural steel diagrid tubes and hyper-fluid open floor plates',
    },
    dateLabel: { es: '1995 – 2001', en: '1995 – 2001' },
    yearSort: 2001,
    location: { es: 'Aoba-ku, Sendai, Miyagi (Japón)', en: 'Aoba-ku, Sendai, Miyagi (Japan)' },
    country: { es: 'Japón', en: 'Japan' },
    countryCode: 'JP',
    city: { es: 'Sendai', en: 'Sendai' },
    lat: 38.2654,
    lng: 140.8656,
    coordinates: '38.2654° N, 140.8656° E',
    typology: {
      es: 'Centro cívico mediático y biblioteca pública de piel vidriada transparente y tubos portantes',
      en: 'Public cultural mediatheque supported by 13 hollow undulating tubular steel diagrid shafts',
    },
    dimensions: {
      es: 'Cubo 50 × 50 m en planta · H = 36,5 m (7 plantas sobre rasante + 2 sótanos) · 13 columnas-tubo celosía',
      en: 'Square plate 50 × 50 m · H = 36.5 m (7 floors + 2 basements) · 13 organic latticed tubular columns',
    },
    materials: {
      es: 'Losas celulares en sándwich alveolar de acero soldado naval, tubos hiperboloides de acero y doble muro cortina de vidrio',
      en: 'Honeycomb welded shipyard-grade cellular steel plates, hollow diagrid steel tubes & double-skin glass facade',
    },
    image: A + 'mediateca-sendai.jpg',
    planImage: P + 'plan-mediateca-sendai.svg',
    planCaption: {
      es: 'Planta diáfana de 50 × 50 m librada de todo muro portante: los trece tubos orgánicos albergan ascensores, climatización y luz.',
      en: 'Column-free 50 × 50 m slab punctured only by 13 irregular hollow lattice tubes carrying structure, lifts, ducts & light.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    majorAward: {
      es: 'Good Design Gold Award 2001 · AIJ Prize 2003',
      en: 'Good Design Gold Award 2001 · AIJ Prize 2003',
    },
    summary: {
      es: 'Uno de los manifiestos arquitectónicos que inauguraron la arquitectura del siglo XXI, reinterpretando literalmente los Cinco Puntos de Le Corbusier («Sistema Dom-Ino líquido»). Al sustituir pilares y muros portantes por trece algas tubulares huecas de celosía tubular soldada en acero naval, el interior se vuelve un bosque transparente continuo donde estructura, ascensores, instalaciones y lucernarios coexisten dentro de los propios soportes.',
      en: 'Defining manifesto of early 21st-century architecture, reimagining Le Corbusier’s Dom-Ino frame as an organic underwater aquarium. Seven ultra-thin welded steel-honeycomb plates float across a 50 × 50 m glass prism held exclusively by 13 hollow twisting steel-lattice tubes acting simultaneously as seismic structure, light shafts, elevators and mechanical risers.',
    },
    highlights: [
      {
        es: 'Trece tubos celosía independientes (de Ø 2 a 9 m) construidos con soldadura naval de precisión por astilleros japoneses.',
        en: '13 hollow steel lattice shafts (2 to 9 m wide) fabricated using shipyard steel welding techniques.',
      },
      {
        es: 'Sobrevivió sin daños estructurales al megaterremoto de Tohoku de magnitud 9,0 en marzo de 2011.',
        en: 'Stood structurally sound through the magnitude-9.0 Great East Japan Earthquake in March 2011.',
      },
      {
        es: 'Cada planta adapta altura, mobiliario y carácter espacial sin compartimentación rígida.',
        en: 'Variable ceiling heights and bespoke furniture curate unique spatial moods per floor inside an open grid.',
      },
    ],
    sources: [
      'Ito, T. — Tarzans in the Media Forest (AA Publications)',
      'Sasaki, M. — Morphogenesis of Flux Structure',
    ],
  },
  {
    id: 'museo-ningbo',
    numberCode: 'AS29',
    title: {
      es: 'Museo de Historia de Ningbo',
      en: 'Ningbo History Museum',
    },
    architect: {
      es: 'Wang Shu & Lu Wenyu · Amateur Architecture Studio (Premio Pritzker 2012)',
      en: 'Wang Shu & Lu Wenyu · Amateur Architecture Studio (2012 Pritzker)',
    },
    architectId: 'wang-shu',
    volume: 'VOL2',
    eraId: 'contemporanea',
    category: 'palace',
    syllabusTopic: {
      es: 'Contemporánea · China · Regionalismo crítico, reciclaje tectónico wapan y memoria vernácula',
      en: 'Contemporary · China · Critical regionalism, recycled wapan masonry & vernacular tectonic memory',
    },
    dateLabel: { es: '2003 – 2008', en: '2003 – 2008' },
    yearSort: 2008,
    location: { es: 'Distrito de Yinzhou, Ningbo, Zhejiang (China)', en: 'Yinzhou District, Ningbo, Zhejiang (China)' },
    country: { es: 'China', en: 'China' },
    countryCode: 'CN',
    city: { es: 'Ningbo', en: 'Ningbo' },
    lat: 29.8165,
    lng: 121.5471,
    coordinates: '29.8165° N, 121.5471° E',
    typology: {
      es: 'Museo regional contemporáneo en volumen pétreo fragmentado como montaña artificial urbana',
      en: 'Civic museum sculpted as a fragmented mountain volume clad in salvaged local masonry',
    },
    dimensions: {
      es: 'Superficie construida 30.000 m² · longitud 144 m · ancho 65 m · altura 24 m',
      en: 'Floor area 30,000 m² · length 144 m · width 65 m · height 24 m',
    },
    materials: {
      es: 'Más de un millón de ladrillos y tejas históricas recicladas (técnica wapan) y hormigón encofrado con cañas de bambú local',
      en: 'Over one million salvaged Ming/Qing bricks & tiles (traditional wapan) alongside split bamboo-formed concrete',
    },
    image: A + 'museo-ningbo.jpg',
    planImage: P + 'plan-museo-ningbo.svg',
    planCaption: {
      es: 'Base maciza horadada por patios y rampas que se fragmenta en la cubierta en pabellones autónomos dialogando con las montañas.',
      en: 'Monumental lower plinth hollowed by outdoor bamboo courts before splitting upstairs into village-like mountain volumes.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    summary: {
      es: 'Manifiesto de resistencia arquitectónica china frente a la tabula rasa inmobiliaria de principios del siglo XXI, clave en la concesión del Premio Pritzker 2012 a Wang Shu. Levantado sobre las ruinas arrasadas de decenas de aldeas rurales, recupera el sistema artesanal vernáculo *wapan* reutilizando millones de tejas y ladrillos centenarios junto a muros de hormigón encofrados con tallos partidos de bambú.',
      en: 'Masterwork of Chinese Critical Regionalism central to Wang Shu’s 2012 Pritzker Prize citation. Built amid rapid urbanization that erased historic rural villages, Amateur Architecture Studio salvaged millions of ceramic roof tiles, clay bricks and stone fragments from demolished homes—reviving historic *wapan* rubble craft alongside split-bamboo textured concrete walls.',
    },
    highlights: [
      {
        es: 'Fachadas ejecutadas íntegramente con la técnica artesanal wapan de reciclaje material tras demoliciones rurales.',
        en: 'Exterior elevations assembled hand-by-hand in *wapan* masonry from millions of salvaged village bricks and tiles.',
      },
      {
        es: 'Texturas de hormigón impreso con varas vivas de bambú partido que aportan calidez orgánica a los patios altos.',
        en: 'Exposed concrete cast against split native bamboo canes transferring living botanical grain onto structural walls.',
      },
      {
        es: 'La cubierta se divide en un archipiélago de terrazas y grietas abiertas a la luz que evocan la pintura shanshui.',
        en: 'Upper terrace splits into sunlit mountain crevices and bamboo courtyards evoking classical Chinese ink scroll.',
      },
    ],
    sources: [
      'The Pritzker Architecture Prize Jury Citation (2012) · Wang Shu',
      'Wang Shu — Imagining the House (Lars Müller Publishers)',
    ],
  },
];

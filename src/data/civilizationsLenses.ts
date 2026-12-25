import { MAPPED_WORKS, WORKS } from './catalog';
import { HARTE_CATALOG, type HarteItem } from './harteCatalog';
import { CODEX_DIRECTORY, type CodexDirectoryItem } from './codex';
import type { ArchiveWork, EraId, WorkItem } from '@/types/harq';
import type { HistoricalWorldId } from './moroccoWorld';

export interface ScientificLens {
  id: 'technique' | 'climate' | 'economy' | 'power';
  labelEs: string;
  labelEn: string;
  answerEs: string;
  answerEn: string;
  sourceEs: string;
  sourceEn: string;
  certainty: 'documentado' | 'inferido';
}

export interface CivilizationUnit {
  id: string;
  nameEs: string;
  nameEn: string;
  spanLabel: string;
  accent: string;
  heroImage: string;
  camera: { lng: number; lat: number; zoom: number };
  eraIds: EraId[];
  countryCodes?: string[];
  keywords?: RegExp;
  empireWorldId?: HistoricalWorldId;
  summaryEs: string;
  summaryEn: string;
  keyTechEs: string;
  keyTechEn: string;
  climateEs: string;
  climateEn: string;
  economyEs: string;
  economyEn: string;
  powerEs: string;
  powerEn: string;
}

export const CIVILIZATION_UNITS: CivilizationUnit[] = [
  {
    id: 'egipto',
    nameEs: 'Antiguo Egipto',
    nameEn: 'Ancient Egypt',
    spanLabel: '3100 – 30 a.C.',
    accent: '#e0b862',
    heroImage: 'assets/eras/era-maravillas.jpg',
    camera: { lng: 31.2, lat: 27.6, zoom: 4.9 },
    eraIds: ['antiguedad-oriental'],
    countryCodes: ['EG'],
    empireWorldId: 'egipto',
    summaryEs: 'Civilización axial articulada por la crecida anual del Nilo, canteras calizas y geometría solar.',
    summaryEn: 'Axial civilization shaped by Nile floods, limestone quarries, and solar geometry.',
    keyTechEs: 'Sillería monumental a hueso, rampas de tierra, dintel megalítico y columnas papiriformes.',
    keyTechEn: 'Monumental dry ashlar masonry, earthen ramps, megalithic lintels, and hypostyle halls.',
    climateEs: 'Desierto hiperárido con oasis fluvial: muros gruesos, patios interiores y mínima apertura solar.',
    climateEn: 'Hyper-arid climate around the Nile corridor: massive thermal walls and shaded courts.',
    economyEs: 'Excedente agrícola cerealista del Nilo y trabajo estacional organizado por el Estado faraónico.',
    economyEn: 'Agricultural surplus from Nile inundation funded monumental state construction.',
    powerEs: 'Teocracia faraónica: el templo y la tumba garantizan el orden cósmico (Maat).',
    powerEn: 'Divine kingship where temple and pyramid upheld cosmic order (Maat).',
  },
  {
    id: 'grecia',
    nameEs: 'Grecia Clásica y Helenística',
    nameEn: 'Classical & Hellenistic Greece',
    spanLabel: '800 – 30 a.C.',
    accent: '#5ea8dc',
    heroImage: 'assets/eras/era-grecia.jpg',
    camera: { lng: 23.7, lat: 37.9, zoom: 5.1 },
    eraIds: ['grecia'],
    countryCodes: ['GR'],
    empireWorldId: 'grecia',
    summaryEs: 'Poleis mediterráneas que perfeccionaron la proporción óptica, el teatro al aire libre y los órdenes clásicos.',
    summaryEn: 'Mediterranean poleis refining optical proportion, open-air theatres, and classical orders.',
    keyTechEs: 'Mármol pentélico con grapas metálicas, curvaturas ópticas y órdenes dórico, jónico y corintio.',
    keyTechEn: 'Pentelic marble with iron clamps, subtle optical refinements, and codified column orders.',
    climateEs: 'Clima mediterráneo seco: pórticos perimetrales (peristilo) para sombra y ventilación cruzada.',
    climateEn: 'Dry Mediterranean climate favoring shaded peristyles and open civic agoras.',
    economyEs: 'Comercio marítimo del Egeo, minería de plata de Laurión y tributo de la Liga de Delos.',
    economyEn: 'Aegean maritime commerce, Laurion silver mines, and Delian League treasury.',
    powerEs: 'Símbolo cívico y religioso de la polis democrática y santuarios panhelénicos.',
    powerEn: 'Civic identity of the democratic polis expressed through sacred acropolises.',
  },
  {
    id: 'roma',
    nameEs: 'Roma Imperial',
    nameEn: 'Imperial Rome',
    spanLabel: '509 a.C. – 476 d.C.',
    accent: '#d66872',
    heroImage: 'assets/eras/era-roma.jpg',
    camera: { lng: 12.5, lat: 41.9, zoom: 4.3 },
    eraIds: ['roma'],
    empireWorldId: 'roma',
    summaryEs: 'Revolución del espacio interior abovedado mediante opus caementicium, arcos, calzadas y acueductos.',
    summaryEn: 'Vaulted interior space mastered through Roman concrete, arches, roads, and aqueducts.',
    keyTechEs: 'Hormigón puzolánico (opus caementicium), bóvedas de cañón/arista y grandes cúpulas casetonadas.',
    keyTechEn: 'Pozzolanic concrete, barrel/groin vaults, and coffered monumental domes.',
    climateEs: 'Imperio tricontinental: hipocaustos en climas fríos y patios/termas con agua corriente en climas cálidos.',
    climateEn: 'Multi-climate engineering from hypocaust heating to shaded Mediterranean baths.',
    economyEs: 'Red de calzadas, puertos, impuestos provinciales y mano de obra especializada militar/civil.',
    economyEn: 'Integrated trade roads, provincial taxation, and standardized military logistics.',
    powerEs: 'Arquitectura como instrumento de Pax Romana, representación imperial y control urbano.',
    powerEn: 'Civic grandeur broadcasting imperial authority across three continents.',
  },
  {
    id: 'islam-andalus',
    nameEs: 'Islam y Al-Ándalus',
    nameEn: 'Islam & Al-Andalus',
    spanLabel: '711 – 1492',
    accent: '#38ba8a',
    heroImage: 'assets/works/mezquita-cordoba.jpg',
    camera: { lng: -4.8, lat: 37.9, zoom: 5.1 },
    eraIds: ['edad-media'],
    keywords: /(cordoba|córdoba|alhambra|giralda|medina|al-andalus|andalus|granada|sevilla|mezquita)/i,
    empireWorldId: 'al-andalus',
    summaryEs: 'Geometría fractal, luz tamizada, patios con agua y maestría en arcos bícromos, mocárabes y alicatados.',
    summaryEn: 'Water courts, filtered light, double-tiered arches, muqarnas, and geometric tiling.',
    keyTechEs: 'Arcos de herradura y polilobulados, bóvedas nervadas califales, yesería y azulejo zellige.',
    keyTechEn: 'Horseshoe & multifoil arches, ribbed caliphal vaults, carved stucco, and glazed tile.',
    climateEs: 'Veranos cálidos y secos: acequias, albercas, enfriamiento evaporativo y orientación de patios.',
    climateEn: 'Hot-dry summers mitigated by pools, evaporation, courtyards, and pierced screens.',
    economyEs: 'Irrigación agrícola, seda, papel y comercio mediterráneo entre Córdoba, Damasco y el Magreb.',
    economyEn: 'Irrigated agriculture, silk craft, and Mediterranean merchant networks.',
    powerEs: 'Legitimación califal y nazarí a través de la caligrafía coránica, la proporción y la hospitalidad palatina.',
    powerEn: 'Dynastic prestige articulated through calligraphy, gardens, and ceremonial halls.',
  },
  {
    id: 'magreb',
    nameEs: 'Magreb · Marruecos',
    nameEn: 'Maghreb · Morocco',
    spanLabel: '788 – 2026',
    accent: '#28a87e',
    heroImage: 'assets/works/hassan-ii.jpg',
    camera: { lng: -6.8, lat: 32.8, zoom: 4.8 },
    eraIds: ['edad-media', 'renacimiento', 'contemporanea'],
    countryCodes: ['MA'],
    empireWorldId: 'marruecos',
    summaryEs: 'Del tapial presahariano de Aït Benhaddou y la piedra almohade de la Kutubiyya hasta Hassan II.',
    summaryEn: 'From earthen ksars and Almohad stone minarets to modern Casablanca.',
    keyTechEs: 'Tapial encofrado, sillería de arenisca roja, cedro del Atlas tallado y zellige esmaltado.',
    keyTechEn: 'Rammed earth, carved red sandstone, Atlas cedar carpentry, and glazed zellige.',
    climateEs: 'Contraste Atlántico–Atlas–Sáhara: medinas compactas sombreadas, riads cerrados y torres de viento.',
    climateEn: 'Atlantic-to-Sahara gradients answered by shaded medinas and inward courtyard riads.',
    economyEs: 'Rutas caravaneras transaharianas (oro, sal, libros), puertos atlánticos y gremios artesanales.',
    economyEn: 'Trans-Saharan trade routes, Atlantic ports, and guild craftsmanship.',
    powerEs: 'Continuidad dinástica (Idrisí, Almorávide, Almohade, Meriní, Saadí y Alauí) reflejada en mezquitas y madrasas.',
    powerEn: 'Dynastic continuity materialized in mosques, gates, and madrasas across imperial capitals.',
  },
  {
    id: 'otomano',
    nameEs: 'Imperio Otomano',
    nameEn: 'Ottoman Empire',
    spanLabel: '1299 – 1922',
    accent: '#2ec4b6',
    heroImage: 'assets/works/mezquita-suleymaniye.jpg',
    camera: { lng: 28.98, lat: 41.0, zoom: 4.8 },
    eraIds: ['renacimiento', 'barroco'],
    countryCodes: ['TR'],
    empireWorldId: 'otomano',
    summaryEs: 'Síntesis clásica de la gran cúpula central rodeada de medias cúpulas escalonadas liderada por Mimar Sinan.',
    summaryEn: 'Classical synthesis of cascading semi-domes led by imperial architect Mimar Sinan.',
    keyTechEs: 'Cúpulas de ladrillo sobre pechinas/pilares octogonales, tensores de hierro y tinajas acústicas.',
    keyTechEn: 'Brick domes on octagonal piers, iron tie rods, and embedded acoustic resonator jars.',
    climateEs: 'Brisas del Bósforo y sismicidad alta: contrafuertes masivos, tirantes flexibles y patios de abluciones.',
    climateEn: 'High seismic resilience on the Bosphorus using buttressing cascades and flexible ties.',
    economyEs: 'Fundaciones waqf que financiaban complejos urbanos completos (mezquita, escuela, hospital, bazar).',
    economyEn: 'Waqf endowments financing full civic complexes (külliye).',
    powerEs: 'Proyección imperial sobre tres continentes encabezada por Estambul como sucesora del Bósforo.',
    powerEn: 'Imperial sovereignty crowned atop Istanbul’s seven hills.',
  },
  {
    id: 'europa-medieval',
    nameEs: 'Europa Medieval · Románico y Gótico',
    nameEn: 'Medieval Europe · Romanesque & Gothic',
    spanLabel: '1000 – 1450',
    accent: '#a78bfa',
    heroImage: 'assets/eras/era-edad-media.jpg',
    camera: { lng: 4.5, lat: 47.0, zoom: 4.1 },
    eraIds: ['edad-media'],
    keywords: /(catedral|abbey|abad|notre-dame|chartres|sainte-chapelle|burgos|leon|león|románic|gótic|lonja)/i,
    summaryEs: 'De la solidez mural románica a la desmaterialización luminosa de las catedrales góticas.',
    summaryEn: 'From thick Romanesque walls to soaring luminous Gothic cathedrals.',
    keyTechEs: 'Arco apuntado, bóveda de crucería, arbotante exterior y vidrieras de plomo.',
    keyTechEn: 'Pointed arches, ribbed vaults, external flying buttresses, and stained glass.',
    climateEs: 'Nieve y menor radiación solar en el norte europeo: cubiertas muy inclinadas y grandes ventanales.',
    climateEn: 'Steep snow-shedding roofs and maximized daylight glazing in northern Europe.',
    economyEs: 'Rutas de peregrinación, gremios de canteros, ferias urbanas y mecenazgo episcopal/real.',
    economyEn: 'Pilgrimage roads, mason lodges, urban guilds, and royal patronage.',
    powerEs: 'Catedral como símbolo de cristiandad, rivalidad cívica y legitimidad monárquica.',
    powerEn: 'Civic rivalry and royal legitimacy raised in stone vaults and spires.',
  },
  {
    id: 'renacimiento',
    nameEs: 'Renacimiento y Barroco',
    nameEn: 'Renaissance & Baroque',
    spanLabel: '1420 – 1780',
    accent: '#e09a56',
    heroImage: 'assets/eras/era-renacimiento.jpg',
    camera: { lng: 11.8, lat: 43.2, zoom: 4.5 },
    eraIds: ['renacimiento', 'barroco'],
    summaryEs: 'Recuperación humanista del tratado vitruviano, perspectiva cónica, cúpulas de doble casco y teatralidad barroca.',
    summaryEn: 'Humanist revival of Vitruvius, double-shell domes, and dynamic Baroque urbanism.',
    keyTechEs: 'Cúpula en espina de pez sin cimbra, perspectiva lineal, órdenes superpuestos y estuco escenográfico.',
    keyTechEn: 'Herringbone domes built without centering, linear perspective, and dramatic spatial curves.',
    climateEs: 'Clima templado mediterráneo y atlántico: villas suburbanas abiertas al paisaje y ejes urbanos soleados.',
    climateEn: 'Temperate European context shaping landscape villas and grand axial plazas.',
    economyEs: 'Banca mercantil (Médici), comercio ultramarino ibérico y mecenazgo papal/cortesano.',
    economyEn: 'Merchant banking, oceanic bullion trade, and papal/royal courts.',
    powerEs: 'El arquitecto emerge como intelectual de Estado; palacios y plazas representan el absolutismo y la Contrarreforma.',
    powerEn: 'Rise of the humanist architect serving city-states, papacy, and absolute crowns.',
  },
  {
    id: 'industrial',
    nameEs: 'Revolución Industrial y Vanguardias',
    nameEn: 'Industrial Age & Avant-Garde',
    spanLabel: '1850 – 1925',
    accent: '#7ca6d8',
    heroImage: 'assets/eras/era-industrial.jpg',
    camera: { lng: 2.3, lat: 48.9, zoom: 4.0 },
    eraIds: ['industrial-vanguardias'],
    empireWorldId: 'francia',
    summaryEs: 'Hierro fundido, acero laminado, vidrio plano y hormigón armado transforman la luz libre y la metrópoli.',
    summaryEn: 'Cast iron, steel, plate glass, and reinforced concrete reshape spans and cities.',
    keyTechEs: 'Estructuras metálicas roblonadas, prefabricación modular, ascensor y primeros pórticos de hormigón.',
    keyTechEn: 'Riveted iron skeletons, modular prefabrication, elevators, and early concrete frames.',
    climateEs: 'Crecimiento urbano denso: ventilación mecánica temprana, galerías acristaladas y ensanches higiénicos.',
    climateEn: 'Dense industrial cities addressed by glass arcades, hygienic grids, and ventilation.',
    economyEs: 'Capital industrial, ferrocarril, exposiciones universales y producción seriada.',
    economyEn: 'Industrial capital, rail networks, World Expositions, and mass production.',
    powerEs: 'Estados-nación y burguesía industrial muestran progreso técnico en estaciones, fábricas y torres.',
    powerEn: 'Nation-states showcased engineering prowess in towers, halls, and bridges.',
  },
  {
    id: 'moderno',
    nameEs: 'Movimiento Moderno y Contemporáneo',
    nameEn: 'Modern & Contemporary Era',
    spanLabel: '1920 – 2026',
    accent: '#9cd0ff',
    heroImage: 'assets/eras/era-moderno.jpg',
    camera: { lng: 8.5, lat: 46.8, zoom: 2.7 },
    eraIds: ['movimiento-moderno', 'contemporanea'],
    summaryEs: 'Planta libre, muro cortina, fachada independiente, racionalismo y arquitectura digital sostenible.',
    summaryEn: 'Free plan, curtain walls, functionalism, and contemporary digital sustainability.',
    keyTechEs: 'Pórticos de hormigón armado, acero inoxidable, vidrio estructural y diseño paramétrico/BIM.',
    keyTechEn: 'Reinforced concrete frames, structural glass, steel grids, and parametric BIM.',
    climateEs: 'Brise-soleil, fachada ventilada y eficiencia energética pasiva/activa a escala global.',
    climateEn: 'Brise-soleil shading, double skins, and low-carbon climatic adaptation.',
    economyEs: 'Vivienda social de posguerra, museos globales, infraestructuras culturales y sostenibilidad.',
    economyEn: 'Postwar housing, global cultural landmarks, and circular-economy architecture.',
    powerEs: 'Diplomacia cultural, estados de bienestar y ciudades sostenibles como identidad pública.',
    powerEn: 'Welfare states, civic museums, and sustainable cities expressing global identity.',
  },
];

export function getCivilizationBundle(civ: CivilizationUnit): {
  works: WorkItem[];
  cities: string[];
  harte: HarteItem[];
  figures: CodexDirectoryItem[];
} {
  const works = MAPPED_WORKS.filter((w) => {
    if (civ.countryCodes && civ.countryCodes.includes(w.countryCode.toUpperCase())) return true;
    if (civ.keywords && civ.keywords.test(`${w.title.es} ${w.city.es} ${w.id}`)) return true;
    if (!civ.countryCodes && !civ.keywords && civ.eraIds.includes(w.eraId)) return true;
    return false;
  });

  const cities = [...new Set(works.map((w) => w.city.es))].slice(0, 14);
  const workIds = new Set(works.map((w) => w.id));
  const harte = HARTE_CATALOG.filter(
    (h) => h.ubicacionOriginal.obraArquitecturaId && workIds.has(h.ubicacionOriginal.obraArquitecturaId),
  ).slice(0, 8);
  const authorIds = new Set(works.map((w) => w.architectId).filter(Boolean));
  const figures = CODEX_DIRECTORY.filter((a) => authorIds.has(a.id)).slice(0, 8);
  return { works, cities, harte, figures };
}

/**
 * Generates the 4 Scientific Lenses for ANY HARQ ArchiveWork strictly from real catalog fields
 * + linked civilization context — zero Wikipedia, zero invented claims, uncertainty explicitly tagged.
 */
export function computeWorkLenses(work: ArchiveWork): ScientificLens[] {
  const civ =
    CIVILIZATION_UNITS.find((c) => c.countryCodes?.includes(work.countryCode.toUpperCase())) ??
    CIVILIZATION_UNITS.find((c) => c.eraIds.includes(work.eraId)) ??
    CIVILIZATION_UNITS[CIVILIZATION_UNITS.length - 1];

  const hasMat = Boolean(work.materials?.es && work.materials.es.length > 8);
  const hasSys = Boolean(work.highlights?.[0]?.es && work.highlights[0].es.length > 8);
  const hasDim = Boolean(work.dimensions?.es && work.dimensions.es.length > 4);
  const srcEs = work.sources?.[0] ? `Archivo HARQ · ${work.sources[0]}` : 'Archivo HARQ · Catálogo verificado';
  const srcEn = work.sources?.[0] ? `HARQ Archive · ${work.sources[0]}` : 'HARQ Archive · Verified catalog';

  return [
    {
      id: 'technique',
      labelEs: 'Técnica y material',
      labelEn: 'Technique & material',
      answerEs: hasMat || hasSys
        ? `${work.materials?.es ?? ''} ${hasSys ? `Clave constructiva: ${work.highlights[0].es}.` : ''}${hasDim ? ` (${work.dimensions!.es}).` : ''}`.trim()
        : civ.keyTechEs,
      answerEn: hasMat || hasSys
        ? `${work.materials?.en ?? work.materials?.es ?? ''} ${hasSys ? `Key feature: ${work.highlights[0].en ?? work.highlights[0].es}.` : ''}`.trim()
        : civ.keyTechEn,
      sourceEs: srcEs,
      sourceEn: srcEn,
      certainty: hasMat || hasSys ? 'documentado' : 'inferido',
    },
    {
      id: 'climate',
      labelEs: 'Clima y territorio',
      labelEn: 'Climate & territory',
      answerEs: `Emplazada en ${work.city.es} (${work.country.es}). ${civ.climateEs}`,
      answerEn: `Located in ${work.city.en ?? work.city.es} (${work.country.en ?? work.country.es}). ${civ.climateEn}`,
      sourceEs: `Contexto geográfico · ${civ.nameEs}`,
      sourceEn: `Geographic context · ${civ.nameEn}`,
      certainty: 'inferido',
    },
    {
      id: 'economy',
      labelEs: 'Economía y recursos',
      labelEn: 'Economy & resources',
      answerEs: `${civ.economyEs}`,
      answerEn: `${civ.economyEn}`,
      sourceEs: `Síntesis histórica · ${civ.nameEs}`,
      sourceEn: `Historical synthesis · ${civ.nameEn}`,
      certainty: 'inferido',
    },
    {
      id: 'power',
      labelEs: 'Poder y religión',
      labelEn: 'Power & religion',
      answerEs: `${civ.powerEs}`,
      answerEn: `${civ.powerEn}`,
      sourceEs: `Marco cultural · ${civ.nameEs}`,
      sourceEn: `Cultural frame · ${civ.nameEn}`,
      certainty: 'inferido',
    },
  ];
}

export function getAllCatalogWorksCount(): number {
  return WORKS.length;
}

import { WorkItem } from '@/types/harq';

const A = 'assets/works/';
const P = 'assets/plans/';

/**
 * Iconic Monuments of Morocco across all architectural periods (9th – 21st centuries):
 * Idrisid, Almoravid, Almohad, Marinid, Portuguese Manueline, Saadian, Amazigh Earthen,
 * Alawite Imperial, Modern Movement (ATBAT-Afrique / Team 10), and Contemporary Architecture.
 * (Paired with Morocco's 3 Roman sites already in romanNorthAfrica.ts: Volubilis, Lixus & Chellah.)
 * Each monograph carries verified real photography as cover + a uniform HARQ CAD orthographic plan.
 */
export const MOROCCO_WORKS: WorkItem[] = [
  // ═══════════════════ I.3 · EDAD MEDIA (HISPANO-MAGREBÍ · s. IX – XIV) ═══════════════════
  {
    id: 'qarawiyyin',
    numberCode: 'MA01',
    title: {
      es: 'Mezquita y Universidad de al-Qarawiyyin',
      en: 'Al-Qarawiyyin Mosque & University',
    },
    architect: {
      es: 'Fundación de Fátima al-Fihri (859) · Ampliación Almorávide de Alí ibn Yúsuf (1134–1143)',
      en: 'Founded by Fatima al-Fihri (859) · Almoravid Expansion of Ali ibn Yusuf (1134–1143)',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Arquitectura Islámica Occidental · Raíz idrisí y bóvedas de mocárabes almorávides',
      en: 'Western Islamic Architecture · Idrisid foundation and Almoravid muqarnas vaults',
    },
    dateLabel: {
      es: '859 d.C. · ampliación almorávide 1134 – 1143 · pabellones saadíes s. XVI–XVII',
      en: '859 AD · Almoravid expansion 1134 – 1143 · Saadian pavilions 16th–17th c.',
    },
    yearSort: 859,
    location: { es: 'Medina de Fez el-Bali, Fez (Marruecos)', en: 'Medina of Fez el-Bali, Fez (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Fez', en: 'Fez' },
    lat: 34.0649,
    lng: -4.9735,
    coordinates: '34.0649° N, 4.9735° W',
    typology: {
      es: 'Gran mezquita hipóstila de naves transversales y centro universitario islámico',
      en: 'Transverse-aisled hypostyle congregational mosque and historic university complex',
    },
    dimensions: {
      es: 'Superficie ≈ 5.000 m² · 10 naves paralelas a la Qibla · 270 pilares · aforo ≈ 20.000 fieles · 14 puertas',
      en: 'Footprint ≈ 5,000 m² · 10 aisles parallel to Qibla · 270 piers · capacity ≈ 20,000 worshippers · 14 gates',
    },
    materials: {
      es: 'Ladrillo cocido encalado, piedra caliza, yesería tallada en muqarnas, madera de cedro del Atlas, zellige polícromo y mármol',
      en: 'Whitewashed brick masonry, limestone, carved plaster muqarnas, Atlas cedarwood, polychrome zellige and marble',
    },
    image: A + 'qarawiyyin.jpg',
    planImage: P + 'plan-qarawiyyin.svg',
    planCaption: {
      es: 'Planta hipóstila almorávide de naves paralelas a la Qibla, nave axial con cúpulas de mocárabes y patio con pabellones saadíes.',
      en: 'Almoravid hypostyle plan with transverse Qibla aisles, muqarnas axial nave and courtyard framed by Saadian pavilions.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1981,
    summary: {
      es: 'Fundada en el año 859 d.C. por Fátima al-Fihri y reconocida por la UNESCO como la institución universitaria en funcionamiento continuo más antigua del mundo. Su ampliación almorávide (1134–1143) inauguró el vocabulario arquitectónico marroquí-andalusí introduciendo las primeras bóvedas de mocárabes (muqarnas) conservadas del Occidente islámico a lo largo de la nave axial del mihrab, culminada siglos después con dos refinados pabellones saadíes en el patio inspirados en la Alhambra de Granada.',
      en: 'Founded in 859 AD by Fatima al-Fihri and recognized by UNESCO as the oldest continuously operating university in the world. Its Almoravid reconstruction (1134–1143) established the classical Hispano-Maghrebi architectural canon by introducing the earliest surviving muqarnas (honeycomb) vaults in the Islamic West along the axial nave, later enriched with twin Saadian courtyard pavilions echoing Granada’s Alhambra.',
    },
    highlights: [
      {
        es: 'Nave axial rematada por una secuencia de cúpulas de mocárabes de yeso (1135–1143), testimonio más temprano de esta geometría fractal en el Mediterráneo occidental.',
        en: 'Axial nave crowned by a sequence of carved plaster muqarnas domes (1135–1143), the earliest surviving examples in the Western Mediterranean.',
      },
      {
        es: 'Patio (sahn) pavimentado con zellige y flanqueado por dos pabellones saadíes (1587–1613) sobre columnas de mármol que trasladan el modelo del Patio de los Leones al Magreb.',
        en: 'Zellige-paved courtyard flanked by twin marble-columned Saadian pavilions (1587–1613) translating the Alhambra’s Court of the Lions to Fez.',
      },
      {
        es: 'Biblioteca histórica de al-Qarawiyyin (fundada en el s. XIV y restaurada en 2016 por Aziza Chaouni), custodia de manuscritos del siglo IX.',
        en: 'Historic Al-Qarawiyyin Library (founded 14th c., restored 2016 by Aziza Chaouni), safeguarding 9th-century manuscripts.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1981) · Medina of Fez',
      'Terrasse, H. — La Mosquée al-Qaraouiyin à Fès (Klincksieck)',
      'Bloom, J. M. — Architecture of the Islamic West (Yale University Press)',
    ],
  },
  {
    id: 'qubba-almoravide',
    numberCode: 'MA02',
    title: {
      es: 'Qubba Almorávide (Qubba Ba’adiyn)',
      en: 'Almoravid Koubba (Qubba Ba’adiyn)',
    },
    architect: {
      es: 'Maestros Almorávides · Sultán Alí ibn Yúsuf (1117–1125)',
      en: 'Almoravid Master Builders · Sultan Ali ibn Yusuf (1117–1125)',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Arquitectura Almorávide · Eslabón estructural entre Córdoba y el Magreb',
      en: 'Almoravid Architecture · Structural link between Cordoba and the Maghreb',
    },
    dateLabel: { es: 'c. 1117 – 1125 d.C.', en: 'c. 1117 – 1125 AD' },
    yearSort: 1117,
    location: { es: 'Medina de Marrakech (Marruecos)', en: 'Medina of Marrakech (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Marrakech', en: 'Marrakech' },
    lat: 31.6315,
    lng: -7.9872,
    coordinates: '31.6315° N, 7.9872° W',
    typology: {
      es: 'Pabellón abovedado de abluciones (mida’a) con cúpula de arcos entrecruzados y mocárabes',
      en: 'Domed ritual ablutions pavilion (mida’a) with intersecting ribbed cupola and muqarnas',
    },
    dimensions: {
      es: 'Planta rectangular ≈ 7,35 × 5,45 m · H ≈ 12 m · estanque central alimentado por khettara subterránea',
      en: 'Rectangular footprint ≈ 7.35 × 5.45 m · H ≈ 12 m · central water basin fed by subterranean khettara',
    },
    materials: {
      es: 'Piedra caliza, ladrillo cocido y yeso tallado de altísimo relieve (ataurique, veneras, piñas y epigrafía cúfica)',
      en: 'Dressed limestone, fired brick and deeply carved stucco (ataurique vegetal scroll, scallop shells, pinecones and Kufic epigraphy)',
    },
    image: A + 'qubba-almoravide.jpg',
    planImage: P + 'plan-qubba-almoravide.svg',
    planCaption: {
      es: 'Planta del pabellón con proyección cenital de la estrella octogonal de nervios entrecruzados y cúpula gallonada central.',
      en: 'Pavilion plan with overhead projection of the eight-pointed intersecting ribbed vault and central scalloped cupola.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1985,
    summary: {
      es: 'Único monumento almorávide conservado en pie en Marrakech (redescubierto en 1948 bajo varios metros de rellenos) y pieza fundamental para comprender la genealogía arquitectónica hispano-magrebí. Su interior resuelve la transición del rectángulo a la cúpula mediante un virtuosismo estructural excepcional: arcos polilobulados, trompas de mocárabes y una estrella de nervios entrecruzados que traduce directamente las bóvedas califales de la Mezquita de Córdoba al suelo africano.',
      en: 'The sole surviving Almoravid building in Marrakech (excavated in 1948 beneath centuries of fill) and the indispensable structural link between Al-Andalus and North Africa. Inside its compact ablutions pavilion, master builders combined polylobed arches, early muqarnas squinches, scalloped shells and an eight-pointed intersecting ribbed vault descended directly from the Great Mosque of Cordoba.',
    },
    highlights: [
      {
        es: 'Bóveda de nervios entrecruzados en estrella octogonal con casquete central gallonado, puente directo entre Córdoba (965) y la arquitectura meriní/nazarí.',
        en: 'Eight-pointed intersecting ribbed vault framing a scalloped central cupola, bridging 10th-century Cordoba with Marinid and Nasrid vaults.',
      },
      {
        es: 'Fusión de piedra y ladrillo coronada al exterior por merlones escalonados y arcos ciegos entrelazados en la cúpula.',
        en: 'Brick-and-stone masonry crowned externally by stepped crenellations and interlaced blind arches sheathing the dome.',
      },
      {
        es: 'Suministro hidráulico medieval mediante la red subterránea de khettaras (galerías filtrantes por gravedad desde el Atlas).',
        en: 'Medieval hydraulic supply linked to Marrakech’s gravity-fed underground khettara aqueduct galleries.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1985) · Medina of Marrakesh',
      'Meunié, J., Terrasse, H. & Deverdun, G. — Nouvelles recherches archéologiques à Marrakech',
    ],
  },
  {
    id: 'kutubiyya',
    numberCode: 'MA03',
    title: {
      es: 'Mezquita Kutubiyya',
      en: 'Koutoubia Mosque',
    },
    architect: {
      es: 'Arquitectura Imperial Almohade · Califas Abd al-Mumin y Yaqub al-Mansur',
      en: 'Almohad Imperial Architecture · Caliphs Abd al-Mu’min & Yaqub al-Mansur',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Arquitectura Almohade · El arquetipo del alminar magrebí-andalusí',
      en: 'Almohad Architecture · The archetype of the Maghrebi-Andalusian minaret',
    },
    dateLabel: { es: '1147 – 1195 d.C. (2.ª mezquita: 1158 – 1195)', en: '1147 – 1195 AD (2nd mosque: 1158 – 1195)' },
    yearSort: 1158,
    location: { es: 'Avenida Mohammed V, Medina de Marrakech (Marruecos)', en: 'Medina of Marrakech (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Marrakech', en: 'Marrakech' },
    lat: 31.6241,
    lng: -7.9935,
    coordinates: '31.6241° N, 7.9935° W',
    typology: {
      es: 'Gran mezquita aljama almohade en T (17 naves) con alminar prismático de rampa interior',
      en: 'Almohad T-plan hypostyle Friday mosque (17 naves) with square ramped-interior minaret',
    },
    dimensions: {
      es: 'Sala y patio 90 × 60 m (17 naves) · Alminar base 12,8 × 12,8 m × H 77 m (ratio 1:5 en fuste) · 6 cámaras superpuestas',
      en: 'Mosque footprint 90 × 60 m (17 naves) · Minaret 12.8 × 12.8 m base × H 77 m (1:5 shaft ratio) · 6 stacked chambers',
    },
    materials: {
      es: 'Mampostería de piedra arenisca rojiza de Gueliz y ladrillo cocido, originalmente estucados con policromía geométrica; friso superior en cerámica vidriada turquesa y remate en cobre dorado (jamur)',
      en: 'Reddish Gueliz sandstone rubble and fired brick (originally painted plaster), turquoise glazed ceramic frieze and gilded copper finial orbs (jamur)',
    },
    image: A + 'kutubiyya.jpg',
    planImage: P + 'plan-kutubiyya.svg',
    planCaption: {
      es: 'Planta almohade en T de 17 naves con 5 cúpulas en la nave de la Qibla, alminar con rampa helicoidal y vestigios de la 1.ª mezquita (1147).',
      en: '17-nave Almohad T-plan with 5 Qibla domes, spiral-ramp square minaret and northern ruins of the 1147 first mosque.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1985,
    summary: {
      es: 'Obra cumbre de la austeridad monumental almohade y modelo directo que inspiró la Giralda de Sevilla y la Torre Hassan de Rabat. Reconstruida desde 1158 para corregir la orientación de la Qibla respecto a la mezquita de 1147 (cuyas ruinas siguen visibles al norte), articula una sala hipóstila de 17 naves en esquema T con el imponente alminar de 77 metros, resuelto interiormente mediante seis cámaras abovedadas superpuestas envueltas por una rampa continua.',
      en: 'Crowning monument of Almohad architectural purity and the direct prototype for Seville’s Giralda and Rabat’s Hassan Tower. Rebuilt from 1158 to adjust the Qibla orientation of the 1147 first mosque (whose foundations remain exposed to the north), it pairs a 17-nave T-plan prayer hall with a soaring 77-meter square minaret containing six stacked vaulted chambers wrapped by an interior helical ramp.',
    },
    highlights: [
      {
        es: 'Proporción clásica del alminar (base 12,8 m × altura de cuerpo principal 64 m = relación exacta 1:5), rematado por linterna y tres esferas doradas (jamur).',
        en: 'Classical 1:5 minaret proportion (12.8 m square base to main parapet), crowned by a lantern cupola and three gilded copper spheres (jamur).',
      },
      {
        es: 'Composición diferente en cada una de las cuatro fachadas del alminar mediante arcos polilobulados, paños de sebka y friso cerámico azul-turquesa.',
        en: 'Each of the four minaret elevations displays a distinct rhythm of polylobed blind arches, carved sebka panels and turquoise tile frieze.',
      },
      {
        es: 'Rampa interior helicoidal sin escalones alrededor del núcleo de cámaras abovedadas, ingeniería adoptada inmediatamente en la Giralda de Sevilla (1184–1198).',
        en: 'Stepless helical interior ramp encircling six vaulted core chambers—structural engineering immediately exported to Seville’s Giralda.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1985) · Medina of Marrakesh',
      'Basset, H. & Terrasse, H. — Sanctuaires et forteresses almohades (Larose)',
      'Bloom, J. M. — The Minaret (Edinburgh University Press)',
    ],
  },
  {
    id: 'tinmel',
    numberCode: 'MA04',
    title: {
      es: 'Mezquita de Tinmel',
      en: 'Tinmel Mosque',
    },
    architect: {
      es: 'Arquitectura Almohade Fundacional · Califa Abd al-Mumin (1153–1154)',
      en: 'Foundational Almohad Architecture · Caliph Abd al-Mu’min (1153–1154)',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Arquitectura Almohade · Pureza espacial y alminar axial sobre el Mihrab',
      en: 'Almohad Architecture · Spatial purity and axial minaret over the Mihrab',
    },
    dateLabel: { es: '1153 – 1154 d.C. (en restauración tras el seísmo de 2023)', en: '1153 – 1154 AD (under restoration following 2023 earthquake)' },
    yearSort: 1153,
    location: { es: 'Valle del N’Fis, Alto Atlas (Marruecos)', en: 'N’Fis Valley, High Atlas (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Tinmel (Alto Atlas)', en: 'Tinmel (High Atlas)' },
    lat: 30.9848,
    lng: -8.2284,
    coordinates: '30.9848° N, 8.2284° W',
    typology: {
      es: 'Mezquita conmemorativa almohade de 9 naves en esquema T con torre-mihrab axial',
      en: '9-nave Almohad memorial T-plan mosque with unique axial mihrab-minaret tower',
    },
    dimensions: {
      es: 'Planta rectangular 48,1 × 43,6 m · 9 naves longitudinales × 5 tramos · 3 cúpulas de mocárabes en la nave de la Qibla',
      en: 'Rectangular plan 48.1 × 43.6 m · 9 longitudinal naves × 5 bays · 3 muqarnas domes along the Qibla aisle',
    },
    materials: {
      es: 'Tapial de tierra apisonada (pisé) en muros perimetrales fortificados, ladrillo cocido en pilares y arcos, yesería tallada en mihrab y cúpulas',
      en: 'Rammed-earth (pisé) fortified perimeter walls, fired brick piers and arches, finely carved stucco at mihrab and muqarnas cupolas',
    },
    image: A + 'tinmel.jpg',
    planImage: P + 'plan-tinmel.svg',
    planCaption: {
      es: 'Planta en T de 9 naves con la singular solución de Tinmel: el alminar prismático se integra directamente en el eje del mihrab.',
      en: 'Pure 9-nave T-plan highlighting Tinmel’s unique architectural signature: the square minaret centered directly behind the mihrab.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    conservationState: 'ruin',
    summary: {
      es: 'Erigida en 1153–1154 en el valle montañoso donde nació el movimiento almohade y reposó Ibn Tumart, la Mezquita de Tinmel representa la quintaesencia geométrica del arte almohade: nueve naves en planta T, arcos de herradura apuntados y angrelados de purísima estereotomía en ladrillo, tres cúpulas de mocárabes y una innovación única al situar el alminar directamente sobre el eje del mihrab. Gravemente afectada por el terremoto de Al Haouz en septiembre de 2023, se encuentra hoy en proceso integral de restauración científica.',
      en: 'Built in 1153–1154 in the High Atlas cradle of the Almohad movement as a memorial to Ibn Tumart, Tinmel Mosque embodies the purest geometric distillation of Almohad architecture: nine naves arranged in a crisp T-plan, pointed horseshoe and lambrequin brick arcades, three muqarnas domes and the extraordinary innovation of centering the square minaret directly behind the mihrab. Severely damaged in the September 2023 Al Haouz earthquake, it is currently undergoing careful scientific restoration.',
    },
    highlights: [
      {
        es: 'Solución tipológica irrepetible: el volumen del alminar se funde axialmente tras el nicho del mihrab en el centro del muro de la Qibla.',
        en: 'Singular typological innovation fusing the square minaret axially behind the mihrab chamber at the center of the Qibla wall.',
      },
      {
        es: 'Contraste sublime entre la severidad defensiva de los muros exteriores en tapial almenado y la delicadeza rítmica de las arquerías interiores en ladrillo.',
        en: 'Striking architectural contrast between fortress-like crenellated rammed-earth walls and rhythmic interior brick horseshoe arcades.',
      },
      {
        es: 'Incluida en la Lista Indicativa UNESCO y objeto de reconstrucción patrimonial rigurosa tras el seísmo del Alto Atlas de 2023.',
        en: 'Listed on Morocco’s UNESCO Tentative List and currently the focus of meticulous post-2023 earthquake heritage reconstruction.',
      },
    ],
    sources: [
      'Ewert, C. & Wisshak, J.-P. — Forschungen zur almohadischen Moschee: Die Moschee von Tinmal (DAI Madrid)',
      'UNESCO Tentative List · Mosquée de Tinmel',
    ],
  },
  {
    id: 'torre-hassan',
    numberCode: 'MA05',
    title: {
      es: 'Torre Hassan y Mezquita Inacabada',
      en: 'Hassan Tower & Unfinished Mosque',
    },
    architect: {
      es: 'Arquitectura Imperial Almohade · Califa Abu Yúsuf Yaqub al-Mansur',
      en: 'Almohad Imperial Architecture · Caliph Abu Yusuf Yaqub al-Mansur',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Arquitectura Almohade · Escala megalómana imperial en Rabat',
      en: 'Almohad Architecture · Imperial monumental scale in Rabat',
    },
    dateLabel: { es: '1195 – 1199 d.C. (inacabada)', en: '1195 – 1199 AD (unfinished)' },
    yearSort: 1195,
    location: { es: 'Promontorio sobre el río Bu Regreg, Rabat (Marruecos)', en: 'Bou Regreg promontory, Rabat (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Rabat', en: 'Rabat' },
    lat: 34.0242,
    lng: -6.8228,
    coordinates: '34.0242° N, 6.8228° W',
    typology: {
      es: 'Gran mezquita hipóstila imperial inacabada (19 naves, 3 patios) y alminar monumental truncado',
      en: 'Unfinished colossal imperial hypostyle mosque (19 naves, 3 courts) and truncated minaret',
    },
    dimensions: {
      es: 'Recinto 183 × 139 m (25.437 m² · proyectada como la mayor de Occidente) · Torre base 16,2 × 16,2 m × H actual 44 m (proyectada > 80 m) · ≈ 348 columnas',
      en: 'Precinct 183 × 139 m (25,437 m²) · Tower base 16.2 × 16.2 m × standing H 44 m (planned > 80 m) · ≈ 348 column stumps',
    },
    materials: {
      es: 'Sillería tallada de arenisca ocre-rojiza de Salé (con relieves profundos de sebka) y columnas cilíndricas en tambores de piedra y mármol',
      en: 'Carved reddish-ochre Salé sandstone ashlar with deep sebka relief panels and cylindrical stone/marble column drums',
    },
    image: A + 'torre-hassan.jpg',
    planImage: P + 'plan-torre-hassan.svg',
    planCaption: {
      es: 'Planta colosal de 183 × 139 m con 19 naves, tres patios (principal al norte y dos laterales de luz) y Torre Hassan centrada en el eje norte.',
      en: 'Colossal 183 × 139 m plan with 19 naves, three courtyards (main northern sahn plus two lateral light courts) and axial Hassan Tower.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 2012,
    conservationState: 'ruin',
    summary: {
      es: 'Concebida en 1195 por el califa almohade Yaqub al-Mansur para dotar a su nueva capital imperial de Ribat al-Fath de la mayor mezquita del mundo islámico occidental, las obras se detuvieron bruscamente a su muerte en 1199. La Torre Hassan (detenida a 44 m, la mitad de su altura proyectada) y el bosque rítmico de cientos de columnas truncadas ofrecen hoy una lectura a cielo abierto de una planta hipóstila monumental a escala 1:1.',
      en: 'Commissioned in 1195 by Almohad Caliph Yaqub al-Mansur to give his new imperial capital of Rabat the largest mosque in the Western Islamic world, construction halted abruptly upon his death in 1199. The truncated 44-meter sandstone minaret and rhythmic forest of stone column drums survive as an unforgettable open-air architectural diagram at 1:1 scale.',
    },
    highlights: [
      {
        es: 'Planta de 2,5 hectáreas con tres patios (uno principal al norte y dos patios laterales internos para iluminar y ventilar las 19 naves).',
        en: '2.5-hectare plan featuring three courtyards—a vast northern sahn plus two recessed lateral courts lighting the deep 19-nave hall.',
      },
      {
        es: 'Alminar de 16,2 m de lado en sillería de arenisca con muros de 2,5 m de espesor, rampa interior apta para caballería y cuatro fachadas de sebka diferenciadas.',
        en: '16.2 m-wide sandstone tower with 2.5 m-thick walls, wide interior helical ramp and four distinct carved sebka façades.',
      },
      {
        es: 'Diálogo contemporáneo directo en la misma explanada con el Mausoleo de Mohammed V (1961–1971, arquitecto Eric Vo Toan).',
        en: 'Direct modern architectural dialogue across the esplanade with the Mausoleum of Mohammed V (1961–1971, architect Eric Vo Toan).',
      },
    ],
    sources: [
      'UNESCO World Heritage List (2012) · Rabat, Modern Capital and Historic City',
      'Caillé, J. — La Mosquée de Hassan à Rabat (Institut des Hautes Études Marocaines)',
    ],
  },
  {
    id: 'bou-inania',
    numberCode: 'MA06',
    title: {
      es: 'Madrasa Bou Inania',
      en: 'Bou Inania Madrasa',
    },
    architect: {
      es: 'Arquitectura Meriní · Sultán Abu Inan Faris (1350–1357)',
      en: 'Marinid Architecture · Sultan Abu Inan Faris (1350–1357)',
    },
    volume: 'VOL1',
    eraId: 'edad-media',
    category: 'sacred',
    syllabusTopic: {
      es: 'Arquitectura Meriní · Apogeo ornamental del patio, zellige, estuco y cedro',
      en: 'Marinid Architecture · Ornamental pinnacle of courtyard, zellige, stucco and cedar',
    },
    dateLabel: { es: '1350 – 1357 d.C.', en: '1350 – 1357 AD' },
    yearSort: 1355,
    location: { es: 'Calle Talaa Kebira, Medina de Fez (Marruecos)', en: 'Talaa Kebira, Medina of Fez (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Fez', en: 'Fez' },
    lat: 34.0619,
    lng: -4.9828,
    coordinates: '34.0619° N, 4.9828° W',
    typology: {
      es: 'Madrasa-mezquita cruciforme meriní con patio de mármol, aulas laterales (iwans), celdas y alminar',
      en: 'Cruciform Marinid madrasa-mosque with marble court, lateral study iwans, student cells and minaret',
    },
    dimensions: {
      es: 'Superficie ≈ 1.500 m² · patio principal pavimentado en mármol y ónice · 2 niveles de celdas estudiantiles · alminar de cerámica verde',
      en: 'Footprint ≈ 1,500 m² · marble-and-onyx courtyard · two stories of student quarters · green-tiled square minaret',
    },
    materials: {
      es: 'Tripartición canónica marroquí: zócalo en zellige geométrico, cuerpo medio en estuco tallado (yesería caligráfica y ataurique) y coronación en madera de cedro del Atlas con teja verde',
      en: 'Canonical Moroccan tripartite material order: geometric zellige dado, carved calligraphic stucco middle band and Atlas cedarwood eaves under green tiles',
    },
    image: A + 'bou-inania.jpg',
    planImage: P + 'plan-bou-inania.svg',
    planCaption: {
      es: 'Planta cruciforme meriní: patio central atravesado por canal de agua, dos iwans laterales de estudio, sala de oración de doble nave y alminar.',
      en: 'Cruciform Marinid plan: central water-channeled courtyard, twin lateral study iwans, double-aisle prayer hall and corner minaret.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1981,
    summary: {
      es: 'Obra maestra absoluta de la dinastía meriní y contemporánea exacta de los Palacios Nazaríes de la Alhambra de Granada. Fundada por el sultán Abu Inan Faris entre 1350 y 1357, es la única madrasa de Marruecos que funcionó simultáneamente como mezquita aljama (con alminar revestido de cerámica verde y minbar). Su patio constituye la lección más refinada del sistema compositivo tripartito marroquí: zellige, estuco tallado y madera de cedro.',
      en: 'Supreme masterpiece of the Marinid dynasty and exact contemporary of Granada’s Nasrid Alhambra. Built by Sultan Abu Inan Faris between 1350 and 1357, it is Morocco’s only madrasa also granted Friday mosque status with its own green-tiled minaret and minbar. Its marble courtyard exemplifies the perfected tripartite Moroccan material hierarchy: zellige tilework, carved plaster and sculpted Atlas cedarwood.',
    },
    highlights: [
      {
        es: 'Rarísima planta cruciforme con dos salas de estudio laterales cubiertas con cúpulas de madera y un canal vivo del río Oued Fez separando patio y sala de oración.',
        en: 'Rare cruciform madrasa layout with timber-domed lateral study halls and a live water channel separating the courtyard from the prayer hall.',
      },
      {
        es: 'Frente a su entrada se conserva el célebre reloj de agua hidráulico medieval Dar al-Magana (1357), con 13 ménsulas talladas y cuencos de bronce.',
        en: 'Facing its portal stands the medieval Dar al-Magana hydraulic water clock (1357) with 13 carved brackets and bronze bowls.',
      },
      {
        es: 'Celosías de madera torneada (mashrabiya) y alero volado de cedro tallado con canecillos de gran vuelo que protegen la yesería de la lluvia.',
        en: 'Turned-wood mashrabiya screens and deeply projecting carved cedarwood eaves shielding the delicate stucco from rain.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1981) · Medina of Fez',
      'Marçais, G. — L’Architecture musulmane d’Occident (Arts et Métiers Graphiques)',
    ],
  },

  // ═══════════════════ I.4 · RENACIMIENTO Y MANIERISMO / SIGLO XVI ═══════════════════
  {
    id: 'cisterna-mazagan',
    numberCode: 'MA07',
    title: {
      es: 'Cisterna Portuguesa y Fortaleza de Mazagán',
      en: 'Portuguese Cistern & Fortress of Mazagan',
    },
    architect: {
      es: 'Ingeniería Militar Portuguesa · Miguel de Arruda, João Ribeiro y Benedetto da Ravenna (1514–1548)',
      en: 'Portuguese Military Engineering · Miguel de Arruda, João Ribeiro & Benedetto da Ravenna (1514–1548)',
    },
    volume: 'VOL1',
    eraId: 'renacimiento',
    category: 'civic',
    syllabusTopic: {
      es: 'Renacimiento y Manierismo · Arquitectura militar manuelina y espacio hipóstilo abovedado',
      en: 'Renaissance & Mannerism · Manueline military engineering and vaulted hypostyle space',
    },
    dateLabel: { es: '1514 – 1548 d.C. (Cisterna: c. 1514)', en: '1514 – 1548 AD (Cistern: c. 1514)' },
    yearSort: 1514,
    location: { es: 'Ciudad Portuguesa de El Jadida (Marruecos)', en: 'Portuguese City of El Jadida (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'El Jadida (Mazagán)', en: 'El Jadida (Mazagan)' },
    lat: 33.2566,
    lng: -8.5024,
    coordinates: '33.2566° N, 8.5024° W',
    typology: {
      es: 'Sala hipóstila abovedada (almacén/cisterna militar) en fortaleza abaluartada renacentista',
      en: 'Vaulted hypostyle chamber (military armory/cistern) inside star-bastioned Renaissance fortress',
    },
    dimensions: {
      es: 'Cámara cuadrada 34 × 33 m · 6 × 6 = 36 tramos de bóveda de crucería · 25 pilares y columnas · óculo cenital Ø ≈ 3,2 m',
      en: 'Square chamber 34 × 33 m · 6 × 6 = 36 groin-vaulted bays · 25 stone pillars & columns · central oculus Ø ≈ 3.2 m',
    },
    materials: {
      es: 'Sillería de piedra caliza costera y arenisca tallada en arcos fajones y bóvedas de arista/crucería gótico-manuelinas',
      en: 'Dressed coastal limestone ashlar and sandstone carved into late-Gothic/Manueline transverse arches and groin vaults',
    },
    image: A + 'cisterna-mazagan.jpg',
    planImage: P + 'plan-cisterna-mazagan.svg',
    planCaption: {
      es: 'Planta cuadrada exacta de 34 × 33 m: retícula hipóstila de 25 pilares, 36 bóvedas de crucería y óculo central sobre lámina de agua.',
      en: 'Exact 34 × 33 m square plan: 5 × 5 grid of 25 columns carrying 36 ribbed groin vaults illuminated by a single central oculus.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 2004,
    summary: {
      es: 'Enclavada en la plaza fortificada portuguesa de Mazagán (1514–1548, uno de los primeros ensayos de fortificación abaluartada renacentista europea en África), la Cisterna Portuguesa es uno de los espacios interiores más conmovedores de la historia de la arquitectura. Veinticinco pilares y columnas sostienen 36 bóvedas de crucería manuelinas sobre una fina lámina de agua que duplica infinitamente la arquitectura bajo el único haz de luz cenital de su óculo central.',
      en: 'Hidden within the fortified Portuguese Atlantic outpost of Mazagan (1514–1548, an early milestone of Renaissance bastioned fortification in Africa), the Portuguese Cistern is one of architectural history’s most haunting interior spaces. Twenty-five stone columns support 36 Gothic-Manueline groin vaults above a shallow mirror of water that doubles the entire perspective beneath a solitary central oculus.',
    },
    highlights: [
      {
        es: 'Retícula estructural pura de 5 × 5 apoyos (25 pilares/columnas) y 6 × 6 bóvedas de crucería en estilo tardogótico-manuelino de gran rigor estereotómico.',
        en: 'Pure 5 × 5 structural grid (25 columns/piers) carrying 36 Manueline groin-vaulted bays of remarkable stone stereotomy.',
      },
      {
        es: 'Arquitectura de la luz y el reflejo: un único óculo cenital transforma el depósito de agua en una cámara metafísica inmortalizada por Orson Welles en Otelo (1951).',
        en: 'Architecture of light and reflection: a single circular skylight transforms the reservoir into a luminous chamber filmed by Orson Welles in Othello (1951).',
      },
      {
        es: 'Rodeada por murallas abaluartadas de tipo italiano (traza de Benedetto da Ravenna y Miguel de Arruda, 1541) que anticiparon el urbanismo militar moderno.',
        en: 'Enclosed by early Italianate star-bastion ramparts (1541, Benedetto da Ravenna & Miguel de Arruda) pioneering modern military urbanism.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (2004) · Portuguese City of Mazagan (El Jadida)',
      'Moreira, R. — A Arquitectura Militar Portuguesa em Marrocos',
    ],
  },
  {
    id: 'ben-youssef',
    numberCode: 'MA08',
    title: {
      es: 'Madrasa de Ben Youssef',
      en: 'Ben Youssef Madrasa',
    },
    architect: {
      es: 'Arquitectura Islámica Saadí · Sultán Abdallah al-Ghalib (1564–1565)',
      en: 'Saadian Islamic Architecture · Sultan Abdallah al-Ghalib (1564–1565)',
    },
    volume: 'VOL1',
    eraId: 'renacimiento',
    category: 'sacred',
    syllabusTopic: {
      es: 'Arquitectura Islámica Saadí (s. XVI) · La mayor madrasa del Magreb',
      en: 'Saadian Islamic Architecture (16th c.) · The largest madrasa in the Maghreb',
    },
    dateLabel: { es: '1564 – 1565 d.C. (fundación meriní s. XIV)', en: '1564 – 1565 AD (Marinid foundation 14th c.)' },
    yearSort: 1565,
    location: { es: 'Medina de Marrakech (Marruecos)', en: 'Medina of Marrakech (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Marrakech', en: 'Marrakech' },
    lat: 31.6319,
    lng: -7.9862,
    coordinates: '31.6319° N, 7.9862° W',
    typology: {
      es: 'Colegio universitario islámico (madrasa) con patio de alberca, sala de oración y 130 celdas',
      en: 'Islamic residential college (madrasa) with reflecting-pool courtyard, prayer hall and 130 student cells',
    },
    dimensions: {
      es: 'Planta casi cuadrada 40 × 43 m (≈ 1.680 m²) · 130 celdas estudiantiles en 2 niveles (hasta 900 alumnos) · patio central de mármol y alberca',
      en: 'Nearly square plan 40 × 43 m (≈ 1,680 m²) · 130 student cells across 2 levels (up to 900 scholars) · marble reflecting-pool courtyard',
    },
    materials: {
      es: 'Mármol italiano de Carrara, madera de cedro tallado del Atlas, estuco de yesería caligráfica, cerámica zellige y bronce',
      en: 'Imported Carrara marble, carved Atlas cedarwood, calligraphic stucco plaster, geometric zellige tilework and bronze',
    },
    image: A + 'ben-youssef.jpg',
    planImage: P + 'plan-ben-youssef.svg',
    planCaption: {
      es: 'Planta saadí de 40 × 43 m: patio axial con alberca reflectante, sala de oración tripartita al sureste y claustros perimetrales con 130 celdas.',
      en: 'Saadian 40 × 43 m plan: axial courtyard with central reflecting pool, southeast prayer hall and perimeter dormitory clusters housing 130 cells.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1985,
    summary: {
      es: 'Reconstruida entre 1564 y 1565 por el sultán saadí Abdallah al-Ghalib, la Madrasa de Ben Youssef fue el mayor colegio teológico y jurídico del Norte de África. Su organización arquitectónica resuelve con brillante claridad la convivencia de hasta 900 estudiantes en 130 celdas agrupadas en torno a pequeños patios secundarios de luz, volcadas hacia el solemne patio central donde la lámina de agua duplica las galerías de estuco, zellige y madera de cedro.',
      en: 'Rebuilt in 1564–1565 by Saadian Sultan Abdallah al-Ghalib, the Ben Youssef Madrasa was the largest Islamic theological college in North Africa. Its ingenious plan organized 130 student dormitories around seven intimate secondary light courts while concentrating ceremonial majesty in the central marble courtyard, where a long reflecting pool mirrors towering galleries of zellige, carved stucco and Atlas cedarwood.',
    },
    highlights: [
      {
        es: 'Sistema celular ejemplar de vivienda estudiantil: siete patios interiores secundarios distribuyen luz, ventilación y silencio a las 130 celdas sin sobrecargar el patio ceremonial.',
        en: 'Exemplary cellular student-housing plan: seven secondary light courts bring air, daylight and quiet to 130 dormitory cells around the main court.',
      },
      {
        es: 'Sala de oración cubierta por una cúpula de madera de cedro tallado y mihrab de herradura en mármol de Carrara y estuco de mocárabes.',
        en: 'Prayer hall crowned by a sculpted cedarwood cupola and horseshoe mihrab framed in Carrara marble and muqarnas stucco.',
      },
      {
        es: 'Alberga una pila de abluciones de mármol califal andalusí del siglo XI traída desde Córdoba/Medina Azahara (el célebre «pilo de Almanzor»).',
        en: 'Preserved an 11th-century Andalusian marble ablutions basin brought from Cordoba/Madinat al-Zahra.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1985) · Medina of Marrakesh',
      'Deverdun, G. — Marrakech des origines à 1912',
    ],
  },
  {
    id: 'tumbas-saadies',
    numberCode: 'MA09',
    title: {
      es: 'Tumbas Saadíes (Sala de las Doce Columnas)',
      en: 'Saadian Tombs (Hall of Twelve Columns)',
    },
    architect: {
      es: 'Arquitectura Islámica Saadí · Sultán Ahmad al-Mansur al-Dhahabi (1557–1603)',
      en: 'Saadian Islamic Architecture · Sultan Ahmad al-Mansur al-Dhahabi (1557–1603)',
    },
    volume: 'VOL1',
    eraId: 'renacimiento',
    category: 'sacred',
    syllabusTopic: {
      es: 'Arquitectura Islámica Saadí (s. XVI) · Mausoleo dinástico de estirpe nazarí',
      en: 'Saadian Islamic Architecture (16th c.) · Dynastic mausoleum of Nasrid lineage',
    },
    dateLabel: { es: '1557 – 1603 d.C. (redescubiertas en 1917)', en: '1557 – 1603 AD (rediscovered in 1917)' },
    yearSort: 1590,
    location: { es: 'Kasbah de Marrakech, junto a la Mezquita Moulay el-Yazid (Marruecos)', en: 'Kasbah of Marrakech (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Marrakech', en: 'Marrakech' },
    lat: 31.6173,
    lng: -7.9887,
    coordinates: '31.6173° N, 7.9887° W',
    typology: {
      es: 'Mausoleo real islámico de tres cámaras abovedadas y jardín funerario cerrado',
      en: 'Royal Islamic mausoleum of three domed chambers and walled funerary garden',
    },
    dimensions: {
      es: 'Sala de las Doce Columnas ≈ 10 × 10 m · 12 columnas de mármol de Carrara dispuestas en 4 tríadas angulares · cúpula de madera de cedro dorada',
      en: 'Hall of Twelve Columns ≈ 10 × 10 m · 12 Carrara marble columns grouped in 4 corner triads · gilded cedarwood muqarnas cupola',
    },
    materials: {
      es: 'Mármol blanco de Carrara importado (pagado peso por peso con azúcar marroquí), madera de cedro dorada, yesería de mocárabes y zellige',
      en: 'Imported Carrara marble (traded weight-for-weight for Moroccan sugar), gilded Atlas cedarwood, carved muqarnas plaster and zellige',
    },
    image: A + 'tumbas-saadies.jpg',
    planImage: P + 'plan-tumbas-saadies.svg',
    planCaption: {
      es: 'Planta del mausoleo de Ahmad al-Mansur: Sala central de las Doce Columnas (4 tríadas), Sala del Mihrab y Sala de los Tres Nichos.',
      en: 'Plan of Ahmad al-Mansur’s mausoleum: central Hall of Twelve Columns (4 triads), Mihrab Chamber and Hall of Three Niches.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1985,
    summary: {
      es: 'Selladas durante más de dos siglos por Mulay Ismaíl y redescubiertas mediante fotografía aérea en 1917, las Tumbas Saadíes conservan intacta la máxima sofisticación ornamental del reinado de Ahmad al-Mansur. Su corazón espacial —la Sala de las Doce Columnas— organiza un baldaquino cuadrado sostenido por doce finísimas columnas de mármol de Carrara agrupadas de tres en tres en las esquinas, elevando una cúpula de cedro dorado y arcos de mocárabes de herencia directamente nazarí.',
      en: 'Walled off for over two centuries by Moulay Ismail and rediscovered by aerial survey in 1917, the Saadian Tombs preserve the zenith of 16th-century Moroccan royal craftsmanship. Its centerpiece—the Hall of Twelve Columns—suspends a gilded cedarwood cupola and lacy muqarnas arches above four corner triads of slender Carrara marble columns, directly echoing the Nasrid salons of Granada’s Alhambra.',
    },
    highlights: [
      {
        es: 'Composición estructural de la Sala de las Doce Columnas: cuatro tríadas de columnas de mármol de Carrara crean un templete central rodeado de deambulatorio perimetral.',
        en: 'Structural choreography of the Hall of Twelve Columns: four corner triads of Carrara marble shafts define a central domed baldachin within an ambulatory.',
      },
      {
        es: 'Intercambio comercial renacentista-saadí: el mármol italiano de Carrara fue importado desde Pisa y Livorno pagado al peso con azúcar de caña del valle del Sus.',
        en: 'Mediterranean economic history carved in stone: Carrara marble imported from Tuscany was famously paid weight-for-weight with Moroccan cane sugar.',
      },
      {
        es: 'Preservación intacta gracias a su aislamiento histórico hasta 1917, manteniendo las policromías y dorados originales en madera y estuco.',
        en: 'Extraordinary preservation of original gilding, stucco calligraphy and zellige thanks to two centuries of isolation until 1917.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1985) · Medina of Marrakesh',
      'Salmon, X. — Marrakech: Splendeurs saadiennes 1550–1650 (Lienart)',
    ],
  },

  // ═══════════════════ I.5 · BARROCO / SIGLOS XVII – XVIII ═══════════════════
  {
    id: 'ait-benhaddou',
    numberCode: 'MA10',
    title: {
      es: 'Ksar de Aït Benhaddou',
      en: 'Ksar of Ait Benhaddou',
    },
    architect: {
      es: 'Arquitectura Vernácula Amazigh Presahariana (Maestros constructores en tierra cruda)',
      en: 'Pre-Saharan Amazigh Vernacular Architecture (Master Earthen Builders)',
    },
    volume: 'VOL1',
    eraId: 'barroco',
    category: 'residential',
    syllabusTopic: {
      es: 'Arquitectura Vernácula de Tierra (s. XVII) · Ksar fortificado y kasbahs en pisé',
      en: 'Vernacular Earthen Architecture (17th c.) · Fortified ksar and rammed-earth kasbahs',
    },
    dateLabel: { es: 'siglo XVII (tradición constructiva presahariana)', en: '17th century (pre-Saharan earthen tradition)' },
    yearSort: 1650,
    location: { es: 'Valle del Ounila, provincia de Ouarzazate (Marruecos)', en: 'Ounila Valley, Ouarzazate Province (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Aït Benhaddou (Ouarzazate)', en: 'Ait Benhaddou (Ouarzazate)' },
    lat: 31.047,
    lng: -7.1319,
    coordinates: '31.0470° N, 7.1319° W',
    typology: {
      es: 'Aldea colectiva fortificada en tierra cruda (ksar) con casas-torre (tighremt) y granero colectivo (agadir)',
      en: 'Fortified earthen settlement (ksar) uniting corner-towered courtyard kasbahs (tighremt) and hilltop granary (agadir)',
    },
    dimensions: {
      es: 'Conjunto escalonado ≈ 3 ha sobre ladera rocosa · kasbahs de 3 a 4 plantas con torres en talud H 12–16 m · muralla perimetral con torres angulares',
      en: 'Terraced hillside settlement ≈ 3 ha · 3-to-4-story battered-wall kasbahs H 12–16 m · perimeter rampart with corner watchtowers',
    },
    materials: {
      es: 'Tapial de tierra cruda compactada con paja (pisé) en pisos bajos, ladrillo de adobe secado al sol en remates calados y forjados de vigas de palma/álamo y caña',
      en: 'Straw-reinforced rammed earth (pisé) lower walls, sun-dried adobe brick geometric upper reliefs and palm/poplar beam-and-reed floors',
    },
    image: A + 'ait-benhaddou.jpg',
    planImage: P + 'plan-ait-benhaddou.svg',
    planCaption: {
      es: 'Implantación topográfica del ksar: granero fortificado (agadir) en la cumbre, tejido de tighremts de 4 torres en ladera y muralla defensiva sobre el valle.',
      en: 'Topographic site plan: hilltop collective granary (agadir), clustered four-tower tighremt kasbahs stepping down the slope and perimeter ramparts.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1987,
    summary: {
      es: 'Referente mundial de la arquitectura bioclimática en tierra cruda. Situado en la antigua ruta caravanera entre el Sáhara y Marrakech, el Ksar de Aït Benhaddou demuestra cómo la técnica ancestral del tapial (pisé) y el adobe genera una morfología urbana de extraordinaria plasticidad escultórica y eficiencia térmica: viviendas colectivas compactas, casas-torre señoriales (tighremt) con cuatro torres angulares en talud, callejuelas sombreadas y el granero colectivo fortificado (agadir) coronando la colina.',
      en: 'World benchmark of vernacular bioclimatic earthen architecture. Positioned along the historic trans-Saharan caravan trail to Marrakech, the Ksar of Ait Benhaddou showcases the sculptural rigor and thermal efficiency of rammed earth (pisé) and sun-dried adobe: battered four-tower courtyard kasbahs (tighremt), shaded stepped lanes, communal mosque and a fortified collective granary (agadir) crowning the rocky crest.',
    },
    highlights: [
      {
        es: 'Bimetodología constructiva en tierra: tapial encofrado masivo (pisé) para inercia térmica y resistencia estructural en la base, y adobe fino para celosías y motivos geométricos amazigh en altura.',
        en: 'Dual earthen tectonics: massive formwork rammed earth (pisé) below for thermal mass and stability, topped by refined sun-dried adobe geometric reliefs.',
      },
      {
        es: 'Estabilidad sísmica y estructural natural mediante muros en talud (más anchos en la base y estrechados en altura) que reducen empujes y aligeran el peso superior.',
        en: 'Battered tapering wall profiles naturally lower the center of gravity and resist lateral thrust in unreinforced earthen construction.',
      },
      {
        es: 'Inspiración directa para la arquitectura sostenible contemporánea en tierra compactada y urbanismo climático en zonas áridas.',
        en: 'Direct touchstone for contemporary sustainable rammed-earth architecture and passive desert urbanism.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1987) · Ksar of Ait-Ben-Haddou',
      'Mimó, R. — Fortalezas de barro en el sur de Marruecos (Compañía Literaria)',
      'CRAterre / UNESCO — Earthen Architecture in Southern Morocco',
    ],
  },
  {
    id: 'bab-mansour',
    numberCode: 'MA11',
    title: {
      es: 'Bab Mansour al-Aleuj y Ciudad Imperial de Mequinez',
      en: 'Bab Mansour al-Aleuj & Imperial Meknes',
    },
    architect: {
      es: 'Arquitecto Mansour al-Alj · Sultanes Mulay Ismaíl y Mulay Abdallah (Dinastía Alauí)',
      en: 'Architect Mansour al-Alj · Sultans Moulay Ismail & Moulay Abdallah (Alawite Dynasty)',
    },
    volume: 'VOL1',
    eraId: 'barroco',
    category: 'palace',
    syllabusTopic: {
      es: 'Arquitectura Imperial Alauí (s. XVII–XVIII) · Escenografía urbana monumental',
      en: 'Alawite Imperial Architecture (17th–18th c.) · Monumental urban scenography',
    },
    dateLabel: { es: '1672 – 1732 d.C.', en: '1672 – 1732 AD' },
    yearSort: 1732,
    location: { es: 'Plaza El Hedim, Ciudad Histórica de Mequinez (Marruecos)', en: 'Place El Hedim, Historic City of Meknes (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Mequinez', en: 'Meknes' },
    lat: 33.8926,
    lng: -5.5646,
    coordinates: '33.8926° N, 5.5646° W',
    typology: {
      es: 'Puerta ceremonial imperial con torres avanzadas, pasaje en recodo y recinto palaciego-granero (Heri es-Souani)',
      en: 'Monumental imperial ceremonial gateway with twin projecting bastions, bent passage and vaulted granaries',
    },
    dimensions: {
      es: 'Bab Mansour H ≈ 16 m × frente 32 m · arco principal luz 8 m · recinto imperial de Mulay Ismaíl con ≈ 40 km de murallas',
      en: 'Bab Mansour H ≈ 16 m × width 32 m · main arch span 8 m · Moulay Ismail imperial enclosure ringed by ≈ 40 km of walls',
    },
    materials: {
      es: 'Tapial monumental y ladrillo, revestimiento integral de cerámica verde-esmeralda (zellige) y paños de sebka en relieve, columnas corintias de mármol reutilizadas de Volubilis',
      en: 'Monumental rammed earth and brick clad in emerald-green zellige tilework and carved sebka relief, framed by Roman Corinthian marble columns spoliated from Volubilis',
    },
    image: A + 'bab-mansour.jpg',
    planImage: P + 'plan-bab-mansour.svg',
    planCaption: {
      es: 'Planta de Bab Mansour: dos bastiones cuadrados avanzados sobre columnas de Volubilis flanqueando el gran arco de herradura y la cámara en recodo.',
      en: 'Plan of Bab Mansour: twin projecting square pavilions on reused Volubilis columns framing the recessed horseshoe portal and bent skifa hall.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1996,
    summary: {
      es: 'Contemporánea exacta del Versalles de Luis XIV, la ciudad imperial que el sultán alauí Mulay Ismaíl levantó en Mequinez (1672–1732) representa el apogeo escenográfico y territorial del urbanismo regio magrebí. Bab Mansour al-Aleuj —culminada en 1732 frente a la plaza El Hedim— despliega una fachada triunfal de 32 metros revestida de sebka en cerámica verde, flanqueada por dos torres salientes sobre columnas romanas de mármol traídas de la cercana Volubilis, en diálogo con los colosales graneros abovedados de Heri es-Souani.',
      en: 'An exact contemporary of Louis XIV’s Versailles, Sultan Moulay Ismail’s imperial capital of Meknes (1672–1732) represents the zenith of Alawite monumental urbanism. Bab Mansour al-Aleuj—completed in 1732 facing Place El Hedim—commands a 32-meter ceremonial façade clad in emerald-green zellige sebka relief and flanked by projecting arcaded bastions supported on Roman marble columns spoliated from nearby Volubilis, complemented by the vast vaulted granaries of Heri es-Souani.',
    },
    highlights: [
      {
        es: 'Diálogo histórico explícito con la Antigüedad: columnas y capiteles corintios romanos procedentes de Volubilis enmarcan las galerías inferiores de los bastiones.',
        en: 'Explicit architectural spolia dialogue with Antiquity: Roman Corinthian marble columns from Volubilis support the lower bastion arcades.',
      },
      {
        es: 'Friso epigráfico monumental en zellige negro sobre blanco coronando toda la fachada con la fecha de terminación (1144 H / 1732 d.C.) y alabanza a la puerta.',
        en: 'Continuous monumental calligraphic zellige frieze crowning the gate with its 1732 completion inscription.',
      },
      {
        es: 'Sistema constructivo bioclimático de Heri es-Souani (graneros y caballerizas reales): muros de tapial de 4 m de espesor, bóvedas seriadas y red de canales subterráneos refrigerantes.',
        en: 'Bioclimatic engineering of nearby Heri es-Souani (royal granaries & stables): 4-meter rammed-earth walls, vaulted bays and subfloor cooling channels.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1996) · Historic City of Meknes',
      'Barrucand, M. — Urbanisme princier en Islam: Meknès et les villes royales islamiques post-médiévales',
    ],
  },

  // ═══════════════════ II.1 · SIGLO XIX / TRANSICIÓN ═══════════════════
  {
    id: 'palacio-bahia',
    numberCode: 'MA12',
    title: {
      es: 'Palacio de la Bahía',
      en: 'Bahia Palace',
    },
    architect: {
      es: 'Maestro Arquitecto El Mekki · Visires Si Musa y Ba Ahmed (Dinastía Alauí)',
      en: 'Master Architect El Mekki · Grand Viziers Si Moussa & Ba Ahmed (Alawite Dynasty)',
    },
    volume: 'VOL2',
    eraId: 'industrial-vanguardias',
    category: 'palace',
    syllabusTopic: {
      es: 'Arquitectura Palaciega Alauí (s. XIX) · Secuencia orgánica de patios y artesonados zouak',
      en: '19th-Century Alawite Palace Architecture · Organic courtyard sequence and zouak ceilings',
    },
    dateLabel: { es: 'c. 1866 – 1900 d.C.', en: 'c. 1866 – 1900 AD' },
    yearSort: 1894,
    location: { es: 'Medina de Marrakech (Marruecos)', en: 'Medina of Marrakech (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Marrakech', en: 'Marrakech' },
    lat: 31.6216,
    lng: -7.9822,
    coordinates: '31.6216° N, 7.9822° W',
    typology: {
      es: 'Palacio urbano marroquí de crecimiento aditivo con patios porticados, riads ajardinados y salones de recepción',
      en: 'Additive Moroccan urban palace of porticoed marble courts, riad gardens and reception pavilions',
    },
    dimensions: {
      es: 'Extensión histórica ≈ 8 ha (≈ 150 estancias) · Gran Patio de Honor pavimentado en mármol de 50 × 30 m',
      en: 'Historic estate ≈ 8 ha (≈ 150 rooms) · Grand Marble Courtyard (Cour d’Honneur) measuring 50 × 30 m',
    },
    materials: {
      es: 'Mármol blanco de Carrara y Mequinez, zellige geométrico, yesería calada, madera de cedro pintada y dorada (zouak) y vidrieras emplomadas de color (iraqi)',
      en: 'Carrara and Meknes marble, geometric zellige, carved stucco, painted and gilded Atlas cedarwood ceilings (zouak) and stained glass',
    },
    image: A + 'palacio-bahia.jpg',
    planImage: P + 'plan-palacio-bahia.svg',
    planCaption: {
      es: 'Planta aditiva asimétrica: Gran Patio de Honor (50 × 30 m) enlazado en recodo con el Pequeño Riad, el Gran Riad y los salones perimetrales.',
      en: 'Organic additive palace plan linking the 50 × 30 m Grand Marble Court via staggered privacy passages to the Small and Large Riads.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    summary: {
      es: 'Concebido en dos grandes campañas entre 1866 y 1900 por el gran maestro constructor El Mekki para los visires Si Musa y Ba Ahmed, el Palacio de la Bahía sintetiza la cultura espacial doméstica y áulica marroquí del siglo XIX. Frente a la simetría axial europea, se organiza por adición orgánica de patios en recodo —Pequeño Riad, Gran Riad y Gran Patio de Honor de mármol (50 × 30 m)— donde cada estancia concentra el virtuosismo de los artesonados de cedro pintado (zouak), el zellige y las celosías.',
      en: 'Built in two major campaigns between 1866 and 1900 by master architect El Mekki for Grand Viziers Si Moussa and Ba Ahmed, the Bahia Palace distills 19th-century Moroccan palatial spatial culture. Rejecting rigid European axial symmetry, it unfolds through an additive labyrinth of staggered privacy passages connecting lush riad gardens and the 50 × 30 m Grand Marble Court, crowned by masterwork painted cedarwood zouak ceilings.',
    },
    highlights: [
      {
        es: 'Urbanismo interior introvertido: puertas desplazadas fuera de eje (chicane) garantizan privacidad absoluta al transitar entre patios públicos y privados.',
        en: 'Introverted spatial choreography: offset doorway chicanes preserve visual privacy across transitions between formal and intimate courtyards.',
      },
      {
        es: 'Gran Patio de Honor (50 × 30 m) pavimentado integralmente en mármol de Carrara y rodeado de galerías porticadas de pilares octogonales de madera pintada.',
        en: '50 × 30 m Grand Courtyard paved in Carrara marble and ringed by slender painted timber-column galleries.',
      },
      {
        es: 'Techumbres artesanales de madera de cedro en técnica zouak (lacerías estrelladas policromadas al temple) de extraordinaria conservación.',
        en: 'Exquisitely preserved painted Atlas cedarwood ceilings (zouak) displaying polychrome geometric star-strapwork.',
      },
    ],
    sources: [
      'Wilbaux, Q. — La Médina de Marrakech: Formation des espaces urbains d’une ancienne capitale du Maroc',
      'Revault, J. & Paccard, A. — Traditional Islamic Craft in Moroccan Architecture',
    ],
  },

  // ═══════════════════ II.2 · LOS MAESTROS DEL MOVIMIENTO MODERNO (1910 – 1965) ═══════════════════
  {
    id: 'nid-dabeille',
    numberCode: 'MA13',
    title: {
      es: 'Immeuble Nid d’Abeille y Sémiramis (Carrières Centrales)',
      en: 'Nid d’Abeille & Sémiramis Housing (Carrières Centrales)',
    },
    architect: {
      es: 'ATBAT-Afrique · Georges Candilis, Shadrach Woods y Vladimir Bodiansky',
      en: 'ATBAT-Afrique · Georges Candilis, Shadrach Woods & Vladimir Bodiansky',
    },
    volume: 'VOL2',
    eraId: 'movimiento-moderno',
    category: 'residential',
    syllabusTopic: {
      es: 'Movimiento Moderno · Hábitat para el Mayor Número, CIAM IX y nacimiento del Team 10',
      en: 'Modern Movement · Habitat for the Greatest Number, CIAM IX & birth of Team 10',
    },
    dateLabel: { es: '1952 – 1953', en: '1952 – 1953' },
    yearSort: 1953,
    location: { es: 'Hay Mohammadi (Carrières Centrales), Casablanca (Marruecos)', en: 'Hay Mohammadi (Carrières Centrales), Casablanca (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Casablanca', en: 'Casablanca' },
    lat: 33.583,
    lng: -7.564,
    coordinates: '33.5830° N, 7.5640° W',
    typology: {
      es: 'Bloque experimental de vivienda colectiva moderna con patios suspendidos en damero',
      en: 'Experimental modernist collective housing block with stacked checkerboard hanging patios',
    },
    dimensions: {
      es: 'Trama estructural modular 8 × 8 m (Trama Ecochard) · 5 plantas · patios suspendidos privados en doble altura alternada',
      en: '8 × 8 m modular concrete frame (Ecochard Grid) · 5 stories · staggered double-height private hanging patios',
    },
    materials: {
      es: 'Estructura porticada de hormigón armado, fábrica de bloque revocada y encalada en blanco, antepechos macizos de protección solar y privacidad',
      en: 'Reinforced concrete structural frame, whitewashed masonry infill and solid privacy/sun-shading parapet walls',
    },
    image: A + 'nid-dabeille.jpg',
    planImage: P + 'plan-nid-dabeille.svg',
    planCaption: {
      es: 'Planta tipo y alzado-sección en damero: galería exterior de acceso (coursive) y patios privados suspendidos alternados en altura.',
      en: 'Typical floor plan and checkerboard elevation-section showing exterior access galleries (coursives) and alternating hanging courtyards.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    docomomo: true,
    summary: {
      es: 'Uno de los edificios más decisivos de la historia de la arquitectura moderna del siglo XX. Proyectado en 1952–1953 en Casablanca por ATBAT-Afrique (Georges Candilis, Shadrach Woods y Vladimir Bodiansky) dentro del plan urbano de Michel Ecochard, el bloque Nid d’Abeille («Nido de Abeja») tradujo con genialidad la casa-patio tradicional marroquí a un edificio colectivo en altura mediante patios privados suspendidos alternados en damero. Su presentación en el CIAM IX (1953) revolucionó el urbanismo moderno y precipitó el nacimiento del Team 10.',
      en: 'One of the most influential works of 20th-century modern housing worldwide. Designed in 1952–1953 in Casablanca by ATBAT-Afrique (Georges Candilis, Shadrach Woods and Vladimir Bodiansky) within Michel Ecochard’s urban grid, the Nid d’Abeille (“Honeycomb”) translated the traditional inward-looking Moroccan courtyard house into a five-story collective apartment block through staggered double-height hanging patios. Presented at CIAM IX (1953), it catalyzed the shift from dogmatic functionalism to Team 10’s culturally rooted “Habitat”.',
    },
    highlights: [
      {
        es: 'Síntesis paradigmática entre modernidad y cultura local: fachadas en damero de patios abiertos a doble altura que ofrecen sombra, ventilación cruzada y privacidad doméstica.',
        en: 'Pioneering synthesis of modernism and local culture: checkerboard hanging courtyards delivering shade, cross-ventilation and domestic privacy.',
      },
      {
        es: 'Protagonista del histórico Congreso CIAM IX de Aix-en-Provence (1953), donde el «Grille GAMMA» de Casablanca inspiró a Alison y Peter Smithson y fundó el Team 10.',
        en: 'Centerpiece of the landmark 1953 CIAM IX Congress in Aix-en-Provence, where the Casablanca “GAMMA Grid” directly sparked Team 10.',
      },
      {
        es: 'Arquitectura evolutiva: décadas después sus propios habitantes apropiaron y cerraron muchos patios, convertida hoy en caso de estudio clave de arquitectura participativa y DOCOMOMO.',
        en: 'Studied globally as a living case of adaptive vernacular appropriation and documented in the DOCOMOMO International Modernist archive.',
      },
    ],
    sources: [
      'Cohen, J.-L. & Eleb, M. — Casablanca: Colonial Myths and Architectural Ventures (Monacelli Press)',
      'Avermaete, T. — Another Modern: The Post-War Architecture and Urbanism of Candilis-Josic-Woods',
      'DOCOMOMO International · Casablanca Modernist Heritage',
    ],
  },

  // ═══════════════════ II.3 · CRISIS DE LA MODERNIDAD Y PRESENTE (1960 – HOY) ═══════════════════
  {
    id: 'hassan-ii',
    numberCode: 'MA14',
    title: {
      es: 'Gran Mezquita Hassan II',
      en: 'Hassan II Mosque',
    },
    architect: {
      es: 'Michel Pinseau · Bouygues · 35.000 maestros artesanos marroquíes (maâlems)',
      en: 'Michel Pinseau · Bouygues · 35,000 Moroccan Master Artisans (Maâlems)',
    },
    volume: 'VOL2',
    eraId: 'contemporanea',
    category: 'sacred',
    syllabusTopic: {
      es: 'Arquitectura Contemporánea · Monumentalidad técnico-artesanal sobre el Atlántico',
      en: 'Contemporary Architecture · High-tech monumental engineering fused with traditional craft',
    },
    dateLabel: { es: '1986 – 1993', en: '1986 – 1993' },
    yearSort: 1993,
    location: { es: 'Corniche de Casablanca, sobre el océano Atlántico (Marruecos)', en: 'Atlantic Corniche, Casablanca (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Casablanca', en: 'Casablanca' },
    lat: 33.6085,
    lng: -7.6328,
    coordinates: '33.6085° N, 7.6328° W',
    typology: {
      es: 'Gran complejo religioso y cultural contemporáneo sobre dique marino con cubierta retráctil',
      en: 'Monumental seaside contemporary mosque & cultural complex with mechanized retractable roof',
    },
    dimensions: {
      es: 'Sala de oración 200 × 100 m × H 65 m (25.000 fieles) · Explanada 80.000 fieles · Alminar base 25 × 25 m × H 210 m · Cubierta retráctil 1.100 t',
      en: 'Prayer hall 200 × 100 m × H 65 m (25,000 inside) · Esplanade 80,000 outside · Minaret 25 × 25 m × H 210 m · Retractable roof 1,100 t',
    },
    materials: {
      es: 'Hormigón armado de ultra-alta resistencia marina, puertas de titanio y latón, mármol de Agadir, granito de Tafraout, madera de cedro del Atlas, yesería tallada y zellige',
      en: 'Marine-grade high-strength reinforced concrete, titanium-brass portals, Agadir marble, Tafraout granite, Atlas cedarwood, carved plaster and zellige',
    },
    image: A + 'hassan-ii.jpg',
    planImage: P + 'plan-hassan-ii.svg',
    planCaption: {
      es: 'Planta de conjunto sobre el dique atlántico: sala de 200 × 100 m con gran lucernario retráctil, alminar axial de 210 m y explanada porticada.',
      en: 'Atlantic seawall complex plan: 200 × 100 m prayer hall with central retractable roof bay, axial 210 m minaret and colonnaded esplanade.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    summary: {
      es: 'Proyectada por Michel Pinseau e inaugurada en 1993 sobre un promontorio ganado al océano Atlántico, la Gran Mezquita Hassan II constituye uno de los mayores ejercicios de síntesis entre ingeniería contemporánea de alta tecnología y oficios arquitectónicos tradicionales. Combina un alminar sísmico de 210 metros y una cubierta retráctil mecanizada de 1.100 toneladas (capaz de abrir la nave central al cielo en tres minutos) con el trabajo de 35.000 maestros artesanos marroquíes en piedra, cedro, estuco y zellige.',
      en: 'Designed by Michel Pinseau and inaugurated in 1993 atop a promontory reclaimed from the Atlantic Ocean, the Hassan II Mosque represents an extraordinary synthesis of advanced late-20th-century structural engineering and living Moroccan architectural craft. It fuses a seismically engineered 210-meter minaret and a 1,100-ton mechanized retractable roof (opening the central nave to the sky in three minutes) with the handiwork of 35,000 master artisans in stone, cedar, stucco and zellige.',
    },
    highlights: [
      {
        es: 'Alminar de 210 m (uno de los más altos del mundo) con estructura sísmica de hormigón de alta resistencia y rayo láser nocturno orientado hacia La Meca (30 km de alcance).',
        en: '210-meter seismically engineered concrete minaret (among the tallest on Earth) crowned by a nocturnal laser beacon oriented toward Mecca.',
      },
      {
        es: 'Cubierta retráctil móvil de 3.400 m² y 1.100 toneladas sobre la nave central, que transforma la sala hipóstila cerrada en un gran patio ceremonial al aire libre.',
        en: 'Mechanized 3,400 m², 1,100-ton sliding roof over the central nave transforming the enclosed prayer hall into an open-air courtyard in 3 minutes.',
      },
      {
        es: 'Suelos radiantes, puertas eléctricas de titanio resistente a la corrosión salina y grandes salas de abluciones hipóstilas en sótano.',
        en: 'Heated stone pavements, corrosion-resistant titanium portals engineered for Atlantic salt spray and monumental vaulted subterranean ablution halls.',
      },
    ],
    sources: [
      'Archnet (Aga Khan Documentation Center at MIT) · Hassan II Mosque',
      'Pinseau, M. — La Mosquée Hassan II à Casablanca',
    ],
  },
  {
    id: 'gran-teatro-rabat',
    numberCode: 'MA15',
    title: {
      es: 'Gran Teatro de Rabat',
      en: 'Grand Theatre of Rabat',
    },
    architect: {
      es: 'Zaha Hadid Architects (Zaha Hadid & Patrik Schumacher)',
      en: 'Zaha Hadid Architects (Zaha Hadid & Patrik Schumacher)',
    },
    architectId: 'hadid',
    volume: 'VOL2',
    eraId: 'contemporanea',
    category: 'spectacle',
    syllabusTopic: {
      es: 'Arquitectura Contemporánea y Paramétrica · Envolvente fluida y acústica inspirada en muqarnas',
      en: 'Contemporary & Parametric Architecture · Fluid concrete shell and muqarnas-inspired acoustics',
    },
    dateLabel: { es: '2014 – 2024', en: '2014 – 2024' },
    yearSort: 2024,
    location: { es: 'Valle del río Bu Regreg, Rabat (Marruecos)', en: 'Bou Regreg River Valley, Rabat (Morocco)' },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Rabat', en: 'Rabat' },
    lat: 34.0253,
    lng: -6.8148,
    coordinates: '34.0253° N, 6.8148° W',
    typology: {
      es: 'Centro escénico contemporáneo paramétrico: gran auditorio, sala experimental y anfiteatro abierto',
      en: 'Parametric contemporary performing-arts center: main auditorium, black-box studio and open-air amphitheatre',
    },
    dimensions: {
      es: 'Superficie construida 25.400 m² · Auditorio principal 1.800 plazas · Sala experimental 120 plazas · Anfiteatro exterior 7.000 plazas',
      en: 'Built area 25,400 m² · Main auditorium 1,800 seats · Experimental studio 120 seats · Open-air amphitheatre 7,000 seats',
    },
    materials: {
      es: 'Estructura de hormigón armado de doble curvatura y acero, piel exterior en paneles prefabricados de hormigón reforzado con fibra de vidrio (GRC) y revestimiento acústico interior facetado',
      en: 'Double-curved reinforced concrete and steel shell clad in prefabricated glass-fiber reinforced concrete (GRC) panels with faceted interior acoustic paneling',
    },
    image: A + 'gran-teatro-rabat.jpg',
    planImage: P + 'plan-gran-teatro-rabat.svg',
    planCaption: {
      es: 'Planta escultórica paramétrica a orillas del Bu Regreg: auditorio principal de 1.800 plazas, sala experimental y anfiteatro exterior de 7.000 plazas.',
      en: 'Parametric riverfront plan along the Bou Regreg: 1,800-seat main hall, black-box studio and 7,000-seat open-air amphitheatre.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    summary: {
      es: 'Uno de los últimos grandes proyectos culturales diseñados por Zaha Hadid (Premio Pritzker 2004), erigido a orillas del río Bu Regreg frente a la Torre Hassan y la Kasbah de los Udayas. Su envolvente escultural continua traduce la fluidez hidráulica del estuario y el trazo de la caligrafía árabe, mientras el gran auditorio de 1.800 plazas reinterpreta la geometría cristalina de los mocárabes (muqarnas) marroquíes como sistema contemporáneo de difusión acústica.',
      en: 'One of the final landmark cultural commissions conceived by Zaha Hadid (2004 Pritzker Laureate), poised along the Bou Regreg estuary in direct dialogue with the 12th-century Hassan Tower. Its fluid double-curved shell echoes the river’s movement and Arabic calligraphic sweep, while the 1,800-seat main auditorium reinterprets traditional Moroccan muqarnas geometry as a parametric acoustic ceiling system.',
    },
    highlights: [
      {
        es: 'Diálogo urbano milenario: situado a menos de 800 metros de la Torre Hassan (1195), conectando el patrimonio almohade con la arquitectura paramétrica del siglo XXI.',
        en: 'Millennial urban dialogue positioned 800 meters from the 1195 Hassan Tower, linking Almohad stone geometry with 21st-century parametric form.',
      },
      {
        es: 'Interior del gran auditorio modelado mediante planos cristalinos facetados inspirados en las bóvedas de mocárabes tradicionales para optimizar la reverberación sinfónica y operística.',
        en: 'Main auditorium sculpted with faceted crystalline surfaces inspired by historic Moroccan muqarnas vaults to tune acoustic diffusion.',
      },
      {
        es: 'Gran anfiteatro al aire libre de 7.000 plazas integrado orgánicamente en la cola descendente del edificio hacia el parque fluvial.',
        en: '7,000-seat open-air amphitheatre carved organically into the building’s tapering eastern tail overlooking the riverfront park.',
      },
    ],
    sources: [
      'Zaha Hadid Architects · Grand Theatre of Rabat Technical Monograph',
      'Pritzker Architecture Prize Archive · Zaha Hadid (2004)',
    ],
  },
];

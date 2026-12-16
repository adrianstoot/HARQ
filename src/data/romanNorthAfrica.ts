import { WorkItem } from '@/types/harq';

const A = 'assets/works/';

/**
 * Roman Architecture of North Africa (Africa Romana):
 * Mauretania Tingitana (Morocco), Mauretania Caesariensis & Numidia (Algeria),
 * Africa Proconsularis (Tunisia), and Tripolitania & Cyrenaica (Libya).
 * Documentary photographic monographs with exact GPS coordinates and UNESCO metadata (no 3D models yet).
 */
export const ROMAN_NORTH_AFRICA_WORKS: WorkItem[] = [
  // ═══════════════════ MARRUECOS · MAURETANIA TINGITANA ═══════════════════
  {
    id: 'volubilis',
    numberCode: 'NA01',
    title: {
      es: 'Volubilis — Basílica, Arco de Caracalla y Domus de Orfeo',
      en: 'Volubilis — Basilica, Arch of Caracalla & House of Orpheus',
    },
    architect: {
      es: 'Urbanismo Imperial Romano · Dinastía Severiana (Caracalla y Macrino)',
      en: 'Roman Imperial Urbanism · Severan Dynasty (Caracalla & Macrinus)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'civic',
    syllabusTopic: {
      es: 'Roma · Urbanismo provincial en Mauretania Tingitana',
      en: 'Rome · Provincial urbanism in Mauretania Tingitana',
    },
    dateLabel: {
      es: 'c. 40 – 285 d.C. (apogeo severiano 211 – 218 d.C.)',
      en: 'c. 40 – 285 AD (Severan zenith 211 – 218 AD)',
    },
    yearSort: 217,
    location: {
      es: 'Walili, cerca de Mequinez (Marruecos)',
      en: 'Walili, near Meknes (Morocco)',
    },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Volubilis (Mequinez)', en: 'Volubilis (Meknes)' },
    lat: 34.0739,
    lng: -5.5553,
    coordinates: '34.0739° N, 5.5553° W',
    typology: {
      es: 'Ciudad romana provincial con basílica civil, arco triunfal, capitolio y domus de peristilo',
      en: 'Provincial Roman city with civic basilica, triumphal arch, Capitolium and peristyle domus',
    },
    dimensions: {
      es: 'Recinto excavado 42 ha · muralla 2,6 km · Basílica 42,2 × 22,3 m · Arco de Caracalla ancho ≈ 20 m · Casa de Orfeo ≈ 2.000 m² (41 estancias)',
      en: 'Excavated zone 42 ha · 2.6 km ramparts · Basilica 42.2 × 22.3 m · Arch of Caracalla width ≈ 20 m · House of Orpheus ≈ 2,000 m² (41 rooms)',
    },
    materials: {
      es: 'Sillería de piedra caliza gris-azulada del monte Zerhoun, ladrillo cocido, opus caementicium y mosaicos polícromos en teselas de mármol y caliza',
      en: 'Blue-grey Zerhoun limestone ashlar, kiln-fired brick, opus caementicium and polychrome limestone-and-marble tessera mosaics',
    },
    image: A + 'volubilis.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1997,
    conservationState: 'ruin',
    summary: {
      es: 'Principal enclave romano conservado en Marruecos y centro administrativo del aceite de oliva y el trigo en Mauretania Tingitana. En época severiana se articuló un programa monumental de gran refinamiento: el Decumanus Maximus porticado rematado por el Arco de Caracalla (217 d.C.), la Basílica judicial de doble ábside, el Capitolio elevado sobre podio (217–218 d.C.) y un barrio señorial de domus de peristilo con mosaicos mitológicos in situ y prensas oleícolas integradas.',
      en: 'Foremost Roman archaeological city in Morocco and prosperous agricultural hub of Mauretania Tingitana. Under the Severans it received an ambitious monumental core: the colonnaded Decumanus Maximus anchored by the Arch of Caracalla (217 AD), a double-apsed civic Basilica, an elevated Capitoline Temple (217–218 AD) and aristocratic peristyle domus preserving in-situ mythological mosaics and private olive-oil presses.',
    },
    highlights: [
      {
        es: 'Basílica civil (42,2 × 22,3 m) de tres naves, arquerías de medio punto y doble ábside semicircular inspirada en el modelo severiano de Leptis Magna.',
        en: 'Three-aisled civic Basilica (42.2 × 22.3 m) with semicircular arcades and twin apses modeled after Severan Leptis Magna.',
      },
      {
        es: 'Arco de Caracalla (217 d.C.) en el encuentro entre el Decumanus Maximus y el foro, coronado originalmente por una carroza de bronce tirada por seis caballos.',
        en: 'Arch of Caracalla (217 AD) marking the junction of the Decumanus Maximus and forum, originally crowned by a bronze six-horse chariot.',
      },
      {
        es: 'Domus señoriales (Casa de Orfeo, Casa de Venus, Casa de los Trabajos de Hércules) con calefacción por hipocausto, acueducto urbano y más de 30 pavimentos musivos intactos.',
        en: 'Patrician domus (House of Orpheus, House of Venus, House of the Labors of Hercules) with hypocaust heating, aqueduct supply and over 30 intact mosaics.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1997) · Archaeological Site of Volubilis',
      'Thouvenot, R. — Volubilis (Les Belles Lettres)',
      'Étienne, R. — Le quartier nord-est de Volubilis',
    ],
  },
  {
    id: 'lixus',
    numberCode: 'NA02',
    title: {
      es: 'Lixus — Anfiteatro, Templos y Factoría de Garum',
      en: 'Lixus — Amphitheatre, Temples & Garum Factory',
    },
    architect: {
      es: 'Urbanismo Púnico-Mauritano y Colonia Romana (Emperador Claudio)',
      en: 'Punic-Mauretanian Urbanism & Roman Colony (Emperor Claudius)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'civic',
    syllabusTopic: {
      es: 'Roma · Arquitectura industrial y portuaria en el Atlántico',
      en: 'Rome · Industrial and maritime architecture on the Atlantic',
    },
    dateLabel: {
      es: 's. VIII a.C. (fenicia) · colonia romana c. 40 d.C. – s. VI d.C.',
      en: '8th c. BC (Phoenician) · Roman colony c. 40 AD – 6th c. AD',
    },
    yearSort: 45,
    location: {
      es: 'Estuario del río Lucos, Larache (Marruecos)',
      en: 'Loukkos River estuary, Larache (Morocco)',
    },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Larache (Lixus)', en: 'Larache (Lixus)' },
    lat: 35.1997,
    lng: -6.1109,
    coordinates: '35.1997° N, 6.1109° W',
    typology: {
      es: 'Acrópolis sagrada, anfiteatro-teatro en ladera, termas y complejo industrial salazonero romano',
      en: 'Sacred acropolis, hillside amphitheatre-theatre, thermae and Roman industrial fish-salting complex',
    },
    dimensions: {
      es: 'Zona arqueológica ≈ 62 ha · factoría de garum con 142 piletas (cetariae) y capacidad > 1.000 m³',
      en: 'Archaeological zone ≈ 62 ha · garum factory with 142 salting vats (cetariae) holding > 1,000 m³',
    },
    materials: {
      es: 'Sillería de arenisca costera, mampostería ligada con cal y revestimiento hidráulico impermeable en opus signinum',
      en: 'Coastal sandstone ashlar, lime-mortared rubble masonry and waterproof opus signinum hydraulic plaster',
    },
    image: A + 'lixus.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    conservationState: 'ruin',
    summary: {
      es: 'Una de las ciudades más antiguas del Occidente mediterráneo-atlántico, elevada a colonia romana por Claudio en el siglo I d.C. Su arquitectura conjuga una acrópolis de templos y palacios mauritano-romanos con el único anfiteatro romano documentado en Marruecos, termas pavimentadas con mosaicos marinos y la mayor factoría industrial de salazones y garum de la fachada atlántica imperial.',
      en: 'One of the oldest continuously inhabited cities of the Atlantic-Mediterranean world, elevated to a Roman colony under Claudius. Its terraced acropolis pairs Mauretanian-Roman temples and elite villas with Morocco’s sole documented Roman amphitheatre, Oceanus-mosaic baths and one of the largest Roman garum fish-salting industrial complexes in the Western Empire.',
    },
    highlights: [
      {
        es: 'Único anfiteatro romano identificado en Marruecos, tallado aprovechando la pendiente natural de la colina junto al conjunto termal.',
        en: 'Only known Roman amphitheatre in Morocco, carved directly into the hillside slope adjacent to the public baths.',
      },
      {
        es: 'Complejo industrial de 142 piletas de salazón impermeabilizadas con opus signinum (más de un millón de litros de capacidad) para exportar garum a Roma.',
        en: 'Industrial complex of 142 opus signinum-lined salting vats exceeding 1 million liters capacity for empire-wide garum exports.',
      },
      {
        es: 'Barrio residencial aristocrático (Casas de Helios y de Marte y Rea) y templos de tradición fenicio-romana en la acrópolis superior.',
        en: 'Elite residential terraces (Houses of Helios and Mars & Rhea) crowned by Phoenician-Roman sanctuary temples.',
      },
    ],
    sources: [
      'Aranegui Gascó, C. — Lixus: Colonia fenicia y ciudad púnico-mauritana / romana',
      'Ponsich, M. — Lixus: le quartier des temples (INSAP Rabat)',
    ],
  },
  {
    id: 'chellah-sala',
    numberCode: 'NA03',
    title: { es: 'Sala Colonia · Foro romano de Chellah', en: 'Sala Colonia · Roman Forum of Chellah' },
    architect: {
      es: 'Promotores y talleres de la Mauritania Tingitana',
      en: 'Local patrons and workshops of Mauretania Tingitana',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'civic',
    syllabusTopic: {
      es: 'Roma · Urbanismo de la frontera atlántica',
      en: 'Rome · Town planning on the Atlantic frontier',
    },
    dateLabel: {
      es: 'Siglo I a. C. · Monumentalización romana en los siglos I–II d. C.',
      en: '1st century BC · Roman monumental development in the 1st–2nd centuries AD',
    },
    yearSort: 144,
    location: {
      es: 'Margen izquierda del Bouregreg, Rabat (Marruecos)',
      en: 'Left bank of the Bouregreg, Rabat (Morocco)',
    },
    country: { es: 'Marruecos', en: 'Morocco' },
    countryCode: 'MA',
    city: { es: 'Rabat', en: 'Rabat' },
    lat: 34.00762,
    lng: -6.82013,
    coordinates: '34.00762° N, 6.82013° W',
    typology: {
      es: 'Centro cívico romano con foro, Capitolio, arco triunfal y termas',
      en: 'Roman civic centre with forum, Capitolium, triumphal arch and baths',
    },
    dimensions: {
      es: 'Capitolio de 46 × 26 m sobre dos terrazas · Nueve tiendas abovedadas junto al decumano',
      en: 'Capitolium measuring 46 × 26 m on two terraces · Nine vaulted shops on the decumanus',
    },
    materials: {
      es: 'Caliza local, mármol importado, ladrillo y mosaicos de pavimento',
      en: 'Local limestone, imported marble, brick and floor mosaics',
    },
    image: A + 'chellah-sala-foro.jpg',
    planImage: 'assets/plans/plan-chellah-sala.svg',
    planCaption: {
      es: 'Centro cívico antiguo. El decumano articula el foro y las terrazas del Capitolio, separado del templo de cinco cellas.',
      en: 'Ancient civic centre. The decumanus links the forum with the terraces of the Capitolium, separate from the five-cella temple.',
    },
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 2012,
    conservationState: 'ruin',
    summary: {
      es: 'En la ladera del Bouregreg, Sala aprovechó las terrazas de un asentamiento mauritano. Los romanos organizaron el centro cívico en torno a una calle pavimentada, el decumano. Las bóvedas de las tiendas que daban a esta calle sostenían el pórtico sur del Capitolio. Siglos después, los meriníes instalaron su necrópolis en otra parte de la misma ladera.',
      en: 'On the Bouregreg hillside, Sala reused the terraces of a Mauretanian settlement. The Romans organised the civic centre around a paved street, the decumanus. Vaulted shops opening onto this street supported the south portico of the Capitolium. Centuries later, the Marinids built their necropolis on another part of the same hillside.',
    },
    highlights: [
      {
        es: 'Un arco de tres vanos anunciaba el acceso al foro. Las inscripciones de las basas honoríficas permiten identificar a los benefactores de la ciudad.',
        en: 'A three-bay arch marked the entrance to the forum. Inscriptions on honorary statue bases help identify the city’s benefactors.',
      },
      {
        es: 'El templo mauritano de cinco cellas domina el foro desde su propia terraza. Jean Boube excavó el Capitolio romano entre 1961 y 1969.',
        en: 'The Mauretanian five-cella temple overlooks the forum from its own terrace. Jean Boube excavated the Roman Capitolium from 1961 to 1969.',
      },
      {
        es: 'La investigación de 2023 amplió el área conocida fuera de las murallas meriníes. El recinto restaurado reabrió al público en 2024.',
        en: 'The 2023 investigations extended the known site beyond the Marinid walls. The restored enclosure reopened in 2024.',
      },
    ],
    sources: [
      'UNESCO · Rabat · https://whc.unesco.org/fr/list/1401/',
      'Chellah · La cité antique · https://www.chellah.site/visiter-chellah/le-site/la-cite-antique/',
      'Chellah · L’histoire · https://www.chellah.site/visiter-chellah/histoire/',
      'N. Mugnai, fig. 6.1 (2016) · https://commons.wikimedia.org/wiki/File:Chellah_Roman_ruins_plan_edit4.png',
      'Tratado técnico-histórico de Rabat · cap. VII, pp. 19–21',
      'Carole Raddato · CC BY-SA 2.0 · https://commons.wikimedia.org/wiki/File:View_of_the_Forum_with_bases_of_honorary_inscriptions_dedicated_to_the_emperors_and_the_great_magistrates_of_the_city,_Sala_Colonia_(32143204794).jpg',
    ],
  },

  // ═══════════════════ ARGELIA · NUMIDIA Y MAURETANIA CAESARIENSIS ═══════════════════
  {
    id: 'timgad',
    numberCode: 'NA04',
    title: {
      es: 'Timgad (Thamugadi) — Ciudad Ortogonal y Arco de Trajano',
      en: 'Timgad (Thamugadi) — Orthogonal Roman City & Arch of Trajan',
    },
    architect: {
      es: 'Ingenieros militares de la Legio III Augusta · Emperador Trajano',
      en: 'Military Engineers of Legio III Augusta · Emperor Trajan',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'civic',
    syllabusTopic: {
      es: 'Roma · El canon absoluto del urbanismo hipodámico-castrense',
      en: 'Rome · The canonical model of orthogonal Roman colonial urbanism',
    },
    dateLabel: {
      es: 'Fundada en 100 d.C. · ampliaciones s. II – III d.C.',
      en: 'Founded 100 AD · 2nd – 3rd c. AD expansions',
    },
    yearSort: 100,
    location: {
      es: 'Vertiente norte de los montes Aurés, provincia de Batna (Argelia)',
      en: 'Northern slopes of the Aurès Mountains, Batna Province (Algeria)',
    },
    country: { es: 'Argelia', en: 'Algeria' },
    countryCode: 'DZ',
    city: { es: 'Timgad (Batna)', en: 'Timgad (Batna)' },
    lat: 35.485,
    lng: 6.4672,
    coordinates: '35.4850° N, 6.4672° E',
    typology: {
      es: 'Colonia romana ex nihilo en cuadrícula estricta con foro, teatro, biblioteca, termas y arco triunfal',
      en: 'Ex-nihilo grid-plan Roman colony with forum, theatre, public library, baths and triumphal arch',
    },
    dimensions: {
      es: 'Núcleo cuadrado fundacional ≈ 355 × 325 m (11,5 ha, 132 insulae) ampliado a > 50 ha · Arco de Trajano H 12 m · Teatro ≈ 3.500 espectadores',
      en: 'Original square grid ≈ 355 × 325 m (11.5 ha, 132 insulae) later quadrupled to > 50 ha · Arch of Trajan H 12 m · Theatre ≈ 3,500 seats',
    },
    materials: {
      es: 'Sillería de piedra caliza y arenisca dorada local, columnas monolíticas de mármol y caliza, ladrillo en termas y enlosado pétreo con alcantarillado subterráneo',
      en: 'Local golden sandstone and limestone ashlar, monolithic limestone and marble shafts, brick thermae and stone-paved streets over vaulted sewers',
    },
    image: A + 'timgad.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1982,
    conservationState: 'ruin',
    summary: {
      es: 'Fundada ex nihilo en el año 100 d.C. por el emperador Trajano para los veteranos de la Legio III Augusta, Colonia Marciana Traiana Thamugadi es el ejemplo más perfecto y legible de planificación urbana romana ortogonal conservado en el mundo. Su retícula rigurosa, articulada en torno al Cardo y Decumanus Maximus porticados, alberga el foro, el teatro, catorce complejos termales, la célebre Biblioteca Pública de Rogaciano y el icónico Arco de Trajano de triple vano.',
      en: 'Founded ex nihilo in 100 AD by Emperor Trajan for veterans of the Legio III Augusta, Colonia Marciana Traiana Thamugadi is the clearest surviving textbook example of Roman orthogonal grid urbanism. Organized around a colonnaded Cardo and Decumanus Maximus, it features a monumental forum, 3,500-seat theatre, fourteen bath complexes, the celebrated Library of Rogatianus and the triple-bay Arch of Trajan.',
    },
    highlights: [
      {
        es: 'Trazado hipodámico castrense de precisión geométrica: 132 manzanas cuadradas (insulae de 20 × 20 m) con red subterránea de saneamiento bajo cada calzada enlosada.',
        en: 'Castrum-inspired grid of 132 square insulae (20 × 20 m each) underlain by a complete vaulted drainage network beneath wheel-rutted stone avenues.',
      },
      {
        es: 'Arco de Trajano (H 12 m, finales s. II d.C.) con tres vanos, columnas corintias exentas sobre altos pedestales y frontones curvos barroquizantes.',
        en: 'Arch of Trajan (12 m high, late 2nd c. AD) with three vaulted bays, freestanding Corinthian columns on tall pedestals and dynamic curved pediments.',
      },
      {
        es: 'Biblioteca Pública de Julio Quintiano Flavio Rogaciano (s. III d.C.): rarísimo edificio bibliotecario romano de planta semicircular con nichos murales para rollos.',
        en: 'Public Library of Rogatianus (3rd c. AD): rare surviving Roman civic library featuring a semicircular reading apse with recessed scroll cabinets.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1982) · Timgad',
      'Courtois, C. — Timgad, antique Thamugadi',
      'Ward-Perkins, J. B. — Roman Imperial Architecture (Yale University Press)',
    ],
  },
  {
    id: 'djemila',
    numberCode: 'NA05',
    title: {
      es: 'Djémila (Cuicul) — Urbanismo de Montaña y Foro Severiano',
      en: 'Djemila (Cuicul) — Mountain Roman Urbanism & Severan Forum',
    },
    architect: {
      es: 'Colonia de Nerva y Programa Monumental Severiano (Caracalla, 216 d.C.)',
      en: 'Colony of Nerva & Severan Monumental Program (Caracalla, 216 AD)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'civic',
    syllabusTopic: {
      es: 'Roma · Adaptación del urbanismo clásico a la topografía montañosa',
      en: 'Rome · Adapting classical Roman urbanism to mountain topography',
    },
    dateLabel: {
      es: '96 – 97 d.C. (Nerva) · Foro Severiano 216 – 229 d.C. · s. IV – V d.C.',
      en: '96 – 97 AD (Nerva) · Severan Forum 216 – 229 AD · 4th – 5th c. AD',
    },
    yearSort: 216,
    location: {
      es: 'Espolón montañoso a 900 m de altitud, provincia de Sétif (Argelia)',
      en: 'Mountain spur at 900 m elevation, Sétif Province (Algeria)',
    },
    country: { es: 'Argelia', en: 'Algeria' },
    countryCode: 'DZ',
    city: { es: 'Djémila (Sétif)', en: 'Djemila (Sétif)' },
    lat: 36.3154,
    lng: 5.7352,
    coordinates: '36.3154° N, 5.7352° E',
    typology: {
      es: 'Ciudad romana de montaña con doble foro escalonado, templo severiano, arco, mercado, teatro y barrio cristiano',
      en: 'Hilltop Roman city with dual stepped forums, Severan temple, arch, macellum, theatre and Christian quarter',
    },
    dimensions: {
      es: 'Conjunto arqueológico 30,6 ha a 900 m de altitud · Plaza Severiana trapezoidal ≈ 60 × 44 m · Teatro ≈ 3.000 esp.',
      en: '30.6 ha archaeological zone at 900 m elevation · Trapezoidal Severan Plaza ≈ 60 × 44 m · Theatre ≈ 3,000 seats',
    },
    materials: {
      es: 'Sillería caliza local de tonos ocre-grisáceos, mármol en capiteles corintios, ladrillo en termas y mosaicos figurativos de extraordinaria conservación',
      en: 'Local ochre-grey limestone ashlar, carved marble Corinthian capitals, brick baths and remarkably preserved figurative mosaics',
    },
    image: A + 'djemila.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1982,
    conservationState: 'ruin',
    summary: {
      es: 'Si Timgad demuestra el rigor ortogonal sobre el llano, Djémila (antigua Cuicul) es la lección magistral de cómo la arquitectura romana doblega y esculpe una cresta montañosa entre dos barrancos. Al crecer fuera de su núcleo fundacional de Nerva, los arquitectos severianos diseñaron una espectacular plaza en abanico presidida por el Templo de la Gens Septimia (229 d.C.), el Arco de Caracalla (216 d.C.), el Mercado de los Cosinii y un barrio paleocristiano con basílicas y baptisterio abovedado.',
      en: 'Whereas Timgad exemplifies flat-plain grid planning, Djemila (ancient Cuicul) is Rome’s supreme masterclass in adapting classical urbanism to a dramatic 900-meter mountain ridge between two ravines. Expanding beyond Nerva’s original nucleus, Severan architects sculpted a sweeping trapezoidal plaza anchored by the Temple of the Gens Septimia (229 AD), the Arch of Caracalla (216 AD), the Market of the Cosinii and a late-antique Christian complex with vaulted baptistery.',
    },
    highlights: [
      {
        es: 'Templo de la Gens Septimia (229 d.C.) sobre altísimo podio escenográfico de 19 escalones cerrando visualmente la plaza severiana en perspectiva ascendente.',
        en: 'Temple of the Gens Septimia (229 AD) elevated on a dramatic 19-step podium anchoring the uphill perspective of the Severan plaza.',
      },
      {
        es: 'Mercado de los Cosinii (Macellum) con patio porticado, mesas de medidas oficiales (ponderarium) talladas en piedra y pabellón central.',
        en: 'Market of the Cosinii (Macellum) preserving its porticoed courtyard, stone standard-measure tables (ponderarium) and central tholos.',
      },
      {
        es: 'Barrio cristiano de los siglos IV–V con doble basílica y baptisterio circular cubierto por bóveda y rodeado de deambulatorio.',
        en: '4th–5th-century Christian quarter featuring twin basilicas and a vaulted circular baptistery ringed by an ambulatory.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1982) · Djémila',
      'Février, P.-A. — Djemila (Ministère de l’Information et de la Culture, Alger)',
      'MacDonald, W. L. — The Architecture of the Roman Empire, Vol. II: An Urban Appraisal',
    ],
  },
  {
    id: 'tipasa',
    numberCode: 'NA06',
    title: {
      es: 'Tipasa y Mausoleo Real de Mauritania',
      en: 'Tipasa & the Royal Mausoleum of Mauretania',
    },
    architect: {
      es: 'Colonia de Claudio · Dinastía de Juba II y Cleopatra Selene II · Basílicas Paleocristianas',
      en: 'Colony of Claudius · Dynasty of Juba II & Cleopatra Selene II · Early Christian Basilicas',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'civic',
    syllabusTopic: {
      es: 'Roma · Ciudad portuaria mediterránea, arquitectura funeraria real y basílica paleocristiana',
      en: 'Rome · Mediterranean port city, royal funerary architecture and early Christian basilica',
    },
    dateLabel: {
      es: 's. VI a.C. (púnica) · colonia romana s. I – IV d.C. (Mausoleo Real s. I a.C. – I d.C.)',
      en: '6th c. BC (Punic) · Roman colony 1st – 4th c. AD (Royal Mausoleum 1st c. BC – 1st c. AD)',
    },
    yearSort: 46,
    location: {
      es: 'Costa de Tipaza y monte Chenoua, 70 km al oeste de Argel (Argelia)',
      en: 'Tipaza coast & Mount Chenoua, 70 km west of Algiers (Algeria)',
    },
    country: { es: 'Argelia', en: 'Algeria' },
    countryCode: 'DZ',
    city: { es: 'Tipasa', en: 'Tipasa' },
    lat: 36.5919,
    lng: 2.4494,
    coordinates: '36.5919° N, 2.4494° E',
    typology: {
      es: 'Ciudad costera púnico-romana amurallada, gran basílica de 9 naves y mausoleo tumular real helenístico-bereber',
      en: 'Fortified coastal Punic-Roman city, nine-aisled early Christian basilica and royal Hellenistic-Berber tumulus mausoleum',
    },
    dimensions: {
      es: 'Parque arqueológico > 44 ha · muralla de 2.300 m · Gran Basílica 52 × 42 m (9 naves) · Mausoleo Real Ø 60 m × H 32 m',
      en: 'Archaeological park > 44 ha · 2,300 m ramparts · Great Basilica 52 × 42 m (9 aisles) · Royal Mausoleum Ø 60 m × H 32 m',
    },
    materials: {
      es: 'Sillería de piedra caliza y arenisca marítima, opus caementicium, columnas jónicas adosadas en sillería seca en el Mausoleo Real',
      en: 'Coastal limestone and sandstone ashlar, opus caementicium and dry-jointed dressed ashlar Ionic drum at the Royal Mausoleum',
    },
    image: A + 'tipasa.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1982,
    conservationState: 'ruin',
    summary: {
      es: 'Enclavada sobre promontorios cubiertos de pinos y olivos frente al Mediterráneo y el monte Chenoua, Tipasa concentra en un único paisaje la secuencia púnica, imperial romana y paleocristiana del Norte de África. Junto a su foro, teatro, anfiteatro, ninfeo y la colosal Basílica cristiana de nueve naves, domina el territorio vecino el Mausoleo Real de Mauritania (Kbor er Roumia), gigantesco túmulo real atribuido a Juba II y Cleopatra Selene II.',
      en: 'Poised on pine-clad promontories overlooking the Mediterranean and Mount Chenoua, Tipasa unites Punic, Roman Imperial and Early Christian layers in a single coastal landscape. Alongside its forum, theatre, amphitheatre, nymphaeum and monumental nine-aisled Christian Basilica, the nearby Royal Mausoleum of Mauretania (Kbor er Roumia) rises as a giant dynastic tumulus associated with Juba II and Cleopatra Selene II.',
    },
    highlights: [
      {
        es: 'Gran Basílica de Tipasa (s. IV d.C.): una de las mayores iglesias paleocristianas del Mediterráneo con nueve naves separadas por pilares y columnas.',
        en: 'Great Basilica of Tipasa (4th c. AD): one of the largest early Christian churches in the Mediterranean, spanning nine aisles.',
      },
      {
        es: 'Mausoleo Real de Mauritania (Ø 60 m, H 32 m): híbrido único entre túmulo real númida escalonado y peristilo helenístico de 60 columnas jónicas con cuatro puertas falsas.',
        en: 'Royal Mausoleum of Mauretania (60 m diameter, 32 m high): unique fusion of stepped Numidian royal tumulus and Hellenistic drum ringed by 60 engaged Ionic columns.',
      },
      {
        es: 'Integración paisajística excepcional entre arquitectura clásica (decumano porticado, termas y necrópolis) y la ensenada mediterránea.',
        en: 'Exceptional coastal choreography linking colonnaded decumanus, thermae and seafront necropolises directly to the Mediterranean cove.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1982) · Tipasa',
      'Lancel, S. — Tipasa de Maurétanie (Sous-direction des Beaux-Arts, Alger)',
    ],
  },
  {
    id: 'lambaesis',
    numberCode: 'NA07',
    title: {
      es: 'Lambaesis — Campamento de la Legio III Augusta y Praetorium',
      en: 'Lambaesis — Fortress of Legio III Augusta & Praetorium',
    },
    architect: {
      es: 'Ingeniería Militar Romana · Emperador Adriano (c. 120 d.C.) y Galieno (268 d.C.)',
      en: 'Roman Military Engineering · Emperor Hadrian (c. 120 AD) & Gallienus (268 AD)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'civic',
    syllabusTopic: {
      es: 'Roma · Arquitectura militar: el castrum legionario y el Praetorium',
      en: 'Rome · Military architecture: the legionary castrum and Praetorium',
    },
    dateLabel: {
      es: '81 d.C. · gran campamento c. 120 d.C. · Praetorium c. 268 d.C.',
      en: '81 AD · main fortress c. 120 AD · Praetorium c. 268 AD',
    },
    yearSort: 120,
    location: {
      es: 'Tazoult, provincia de Batna (Argelia)',
      en: 'Tazoult, Batna Province (Algeria)',
    },
    country: { es: 'Argelia', en: 'Algeria' },
    countryCode: 'DZ',
    city: { es: 'Tazoult (Lambaesis)', en: 'Tazoult (Lambaesis)' },
    lat: 35.4889,
    lng: 6.2558,
    coordinates: '35.4889° N, 6.2558° E',
    typology: {
      es: 'Campamento militar legionario permanente (castrum) con Principia / Praetorium monumental tetrástilo',
      en: 'Permanent Roman legionary fortress (castrum) with monumental tetrastyle Principia / Praetorium',
    },
    dimensions: {
      es: 'Campamento rectangular 550 × 450 m (≈ 24 ha) · Pabellón del Praetorium 28 × 20 m × H 15 m',
      en: 'Rectangular fortress 550 × 450 m (≈ 24 ha) · Praetorium / Groma hall 28 × 20 m × H 15 m',
    },
    materials: {
      es: 'Sillería monumental de piedra caliza dorada con almohadillado fino, órdenes corintios y jónicos adosados, bóvedas de medio cañón',
      en: 'Dressed golden limestone ashlar masonry, engaged Ionic and Corinthian orders and vaulted interior passages',
    },
    image: A + 'lambaesis.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    conservationState: 'ruin',
    summary: {
      es: 'Sede permanente de la Legio III Augusta y posterior capital provincial de Numidia. Lambaesis constituye el mejor testimonio conservado en todo el Imperio de la arquitectura monumental de un cuartel general legionario. En la intersección exacta entre la Via Praetoria y la Via Principalis se alza aún intacto el grandioso pabellón tetrástilo conocido como Praetorium (o Groma), acompañado por arcos triunfales, el Santuario de Esculapio, termas y el anfiteatro militar.',
      en: 'Permanent headquarters of the Legio III Augusta and later provincial capital of Numidia. Lambaesis preserves the most monumental surviving legionary headquarters building in the Roman Empire: at the exact crossing of the Via Praetoria and Via Principalis rises the towering tetrastyle pavilion known as the Praetorium (Groma), flanked by triumphal arches, the Sanctuary of Asclepius, legionary baths and amphitheatre.',
    },
    highlights: [
      {
        es: 'Praetorium / Groma (28 × 20 × 15 m): monumental arco-pabellón cuadrifronte de dos pisos que presidía el patio de armas de los Principia.',
        en: 'Praetorium / Groma (28 × 20 × 15 m): monumental two-story four-way pavilion presiding over the Principia parade courtyard.',
      },
      {
        es: 'Trazado ortogonal militar de 24 ha rodeado de muralla con torres defensivas, cuatro puertas axiales, barracones, armerías (armamentaria) y graneros.',
        en: '24-hectare orthogonal fortress enclosed by towered ramparts, four axial gates, barracks, armories (armamentaria) and granaries.',
      },
      {
        es: 'Célebre alocución epigráfica de Adriano (128 d.C.) inspeccionando las maniobras de la Legio III Augusta en el campo de entrenamiento.',
        en: 'Famous 128 AD Hadrianic inspection inscription recording Emperor Hadrian’s address to the Legio III Augusta.',
      },
    ],
    sources: [
      'Cagnat, R. — L’Armée romaine d’Afrique et l’occupation militaire de l’Afrique sous les empereurs',
      'Janon, M. — Recherches à Lambèse (Antiquités africaines)',
    ],
  },
  {
    id: 'cherchell',
    numberCode: 'NA08',
    title: {
      es: 'Cherchell (Caesarea Mauretaniae) — Capital Regia y Termas Occidentales',
      en: 'Cherchell (Caesarea Mauretaniae) — Royal Capital & West Baths',
    },
    architect: {
      es: 'Corte Helenística de Juba II y Cleopatra Selene II · Arquitectura Imperial de Mauretania Caesariensis',
      en: 'Hellenistic Court of Juba II & Cleopatra Selene II · Imperial Architecture of Mauretania Caesariensis',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'spectacle',
    syllabusTopic: {
      es: 'Roma · Capital helenístico-romana de Mauretania Caesariensis',
      en: 'Rome · Hellenistic-Roman capital of Mauretania Caesariensis',
    },
    dateLabel: {
      es: '25 a.C. (Juba II) · Termas Occidentales y programa imperial s. I – III d.C.',
      en: '25 BC (Juba II) · West Baths & imperial program 1st – 3rd c. AD',
    },
    yearSort: -25,
    location: {
      es: 'Costa mediterránea, provincia de Tipaza (Argelia)',
      en: 'Mediterranean coast, Tipaza Province (Algeria)',
    },
    country: { es: 'Argelia', en: 'Algeria' },
    countryCode: 'DZ',
    city: { es: 'Cherchell (Caesarea)', en: 'Cherchell (Caesarea)' },
    lat: 36.6075,
    lng: 2.19,
    coordinates: '36.6075° N, 2.1900° E',
    typology: {
      es: 'Capital real y provincial con grandes termas imperiales en ladrillo, teatro augusteo, anfiteatro, circo y acueducto',
      en: 'Royal and provincial capital with imperial brick thermae, Augustan theatre, amphitheatre, circus and aqueduct',
    },
    dimensions: {
      es: 'Recinto urbano antiguo ≈ 370 ha · Acueducto de Oued Bellah ≈ 45 km · Grandes Termas Occidentales s. II d.C. con eje simétrico monumental',
      en: 'Ancient walled area ≈ 370 ha · Oued Bellah aqueduct ≈ 45 km · 2nd-c. AD Great West Baths with monumental axial symmetry',
    },
    materials: {
      es: 'Opus latericium (ladrillo romano visto de gran calidad), opus caementicium, revestimientos originales de mármoles polícromos y mosaicos pavimentales',
      en: 'High-craft Roman opus latericium brickwork, opus caementicium vaults, original polychrome marble revetment and mosaic pavements',
    },
    image: A + 'cherchell.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    conservationState: 'ruin',
    summary: {
      es: 'Refundada como Caesarea por el erudito rey cliente Juba II y su esposa Cleopatra Selene II (hija de Marco Antonio y Cleopatra VII) en el 25 a.C., Cherchell fue una de las capitales culturales y arquitectónicas más refinadas del Mediterráneo augusteo. Conserva monumentales fábricas en ladrillo de las Grandes Termas Occidentales (s. II d.C.), un teatro de época augustea, restos del anfiteatro, el circo, un acueducto de 45 km y una colección escultórica grecorromana de primer orden.',
      en: 'Refounded as Caesarea in 25 BC by the scholar-king Juba II and Queen Cleopatra Selene II (daughter of Mark Antony and Cleopatra VII), Cherchell became one of the most cultivated Hellenistic-Roman capitals of the Augustan Mediterranean. It preserves massive brick masonry of the 2nd-century Great West Baths, an Augustan theatre, amphitheatre and circus remains, a 45 km aqueduct and an extraordinary corpus of classical sculpture.',
    },
    highlights: [
      {
        es: 'Grandes Termas Occidentales (s. II d.C.): arquitectura abovedada de gran escala en opus latericium revestida originalmente en mármoles importados.',
        en: 'Great West Baths (2nd c. AD): large-scale vaulted opus latericium brick architecture originally veneered in imported marbles.',
      },
      {
        es: 'Uno de los primeros teatros de piedra del Norte de África (época de Juba II, finales s. I a.C.), modelo directo de romanización augustea.',
        en: 'One of the earliest stone theatres in North Africa (reign of Juba II, late 1st c. BC), directly mirroring Augustan Rome.',
      },
      {
        es: 'Acueducto monumental de Oued Bellah (45 km) con arquerías de tres niveles para abastecer la capital provincial y sus baños.',
        en: 'Monumental 45 km Oued Bellah aqueduct featuring triple-tiered bridges supplying the provincial capital and its baths.',
      },
    ],
    sources: [
      'Leveau, P. — Caesarea de Maurétanie: une ville romaine et ses campagnes (École française de Rome)',
      'Roller, D. W. — The World of Juba II and Kleopatra Selene (Routledge)',
    ],
  },
  {
    id: 'tiddis',
    numberCode: 'NA09',
    title: {
      es: 'Tiddis (Castellum Tidditanorum) — Urbanismo Rupestre Aterrazado',
      en: 'Tiddis (Castellum Tidditanorum) — Terraced Mountain Castellum',
    },
    architect: {
      es: 'Urbanismo Númida-Romano · Dependencia de Cirta (Confederación Cirtense)',
      en: 'Numidian-Roman Urbanism · Cirta Confederation (Numidia)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'civic',
    syllabusTopic: {
      es: 'Roma · Arquitectura vernácula-romana de ladera y gestión hidráulica',
      en: 'Rome · Hillside Roman vernacular urbanism and rainwater harvesting',
    },
    dateLabel: {
      es: 'Núcleo númida s. III a.C. · desarrollo romano s. I – III d.C.',
      en: 'Numidian hilltop 3rd c. BC · Roman zenith 1st – 3rd c. AD',
    },
    yearSort: 150,
    location: {
      es: 'Gargantas del Rhumel, 30 km al noroeste de Constantina (Argelia)',
      en: 'Rhumel Gorges, 30 km northwest of Constantine (Algeria)',
    },
    country: { es: 'Argelia', en: 'Algeria' },
    countryCode: 'DZ',
    city: { es: 'Tiddis (Constantina)', en: 'Tiddis (Constantine)' },
    lat: 36.4633,
    lng: 6.4839,
    coordinates: '36.4633° N, 6.4839° E',
    typology: {
      es: 'Castellum romano escalonado en montaña con calles en zigzag, foro compacto, mitreo rupestre y cisternas',
      en: 'Stepped hilltop Roman castellum with switchback paved lanes, compact forum, rock-cut Mithraeum and cisterns',
    },
    dimensions: {
      es: 'Colina arqueológica ≈ 40 ha (≈ 7 ha excavadas) · desnivel topográfico severo con aterrazamientos continuos',
      en: 'Archaeological ridge ≈ 40 ha (≈ 7 ha excavated) · steep terraced cliffside topography',
    },
    materials: {
      es: 'Sillería megalítica de piedra caliza y arenisca rojiza local, muros ciclópeos de contención y roca madre tallada directamente',
      en: 'Local reddish sandstone and limestone megalithic ashlar, stepped retaining walls and directly carved bedrock',
    },
    image: A + 'tiddis.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    conservationState: 'ruin',
    summary: {
      es: 'Colgada sobre un promontorio de roca rojiza en las montañas de Constantina, Tiddis rompe por completo con la cuadrícula ortogonal de llanura para ofrecer un urbanismo orgánico aterrazado: calles escalonadas, puertas monumentales en sillería, el Arco de Memmio, un foro en miniatura, talleres alfareros, un santuario rupestre dedicado a Mitra y una ingeniosa red de cisternas escalonadas para recoger el agua de lluvia en ausencia de manantiales.',
      en: 'Clinging to a red-rock mountain spur above the Rhumel valley near Constantine, Tiddis abandons flat-grid orthodoxy for dramatic terraced hillside urbanism: stepped stone lanes, megalithic gateways, the Arch of Memmius, a miniature forum, pottery kilns, a rock-cut Mithraeum and a cascading cistern network engineered to harvest rainwater where no natural springs existed.',
    },
    highlights: [
      {
        es: 'Ingeniería hidráulica autónoma: ausencia total de manantiales resuelta mediante canales en roca y grandes cisternas públicas escalonadas (château d’eau).',
        en: 'Autonomous rainwater engineering: total absence of springs solved by rock-cut channels feeding tiered public storage cisterns.',
      },
      {
        es: 'Continuidad constructiva entre el sustrato líbico-númida (dólmenes y túmulos bazina), el urbanismo romano imperial y las basílicas tardoantiguas.',
        en: 'Continuous architectural stratigraphy from Numidian megalithic tombs to Roman municipal architecture and late-antique churches.',
      },
      {
        es: 'Cuna de Quinto Lolio Úrbico, gobernador romano de Britania y constructor del Muro de Antonino en Escocia (142 d.C.).',
        en: 'Birthplace of Quintus Lollius Urbicus, Roman Governor of Britain and builder of the Antonine Wall in Scotland (142 AD).',
      },
    ],
    sources: [
      'Berthier, A. — Tiddis, cité antique de Numidie (Académie des Inscriptions et Belles-Lettres)',
      'UNESCO Tentative List · Les itinéraires augustiniens en Algérie',
    ],
  },
  {
    id: 'hipona',
    numberCode: 'NA10',
    title: {
      es: 'Hipona (Hippo Regius) — Gran Foro y Barrio Cristiano de San Agustín',
      en: 'Hippo Regius (Hippone) — Great Forum & Quarter of St. Augustine',
    },
    architect: {
      es: 'Urbanismo Púnico-Romano · Basílica de la Paz (Episcopado de San Agustín, 396 – 430 d.C.)',
      en: 'Punic-Roman Urbanism · Basilica of Peace (Episcopate of St. Augustine, 396 – 430 AD)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'civic',
    syllabusTopic: {
      es: 'Roma · Ciudad portuaria tardoantigua y transición paleocristiana',
      en: 'Rome · Late-antique maritime city and early Christian architectural transition',
    },
    dateLabel: {
      es: 'Origen tirio s. XII a.C. · apogeo romano s. I – V d.C. (San Agustín 396 – 430 d.C.)',
      en: 'Tyrian foundation 12th c. BC · Roman zenith 1st – 5th c. AD (St. Augustine 396 – 430 AD)',
    },
    yearSort: 396,
    location: {
      es: 'Annaba, litoral noreste (Argelia)',
      en: 'Annaba, northeastern coast (Algeria)',
    },
    country: { es: 'Argelia', en: 'Algeria' },
    countryCode: 'DZ',
    city: { es: 'Annaba (Hipona)', en: 'Annaba (Hippo Regius)' },
    lat: 36.8825,
    lng: 7.75,
    coordinates: '36.8825° N, 7.7500° E',
    typology: {
      es: 'Urbe marítima romana con foro monumental, grandes termas, teatro, villas costeras y basílica paleocristiana',
      en: 'Maritime Roman city with monumental forum, northern thermae, theatre, waterfront villas and early Christian basilica',
    },
    dimensions: {
      es: 'Foro pavimentado ≈ 76 × 43 m (uno de los mayores de África) · Basílica de la Paz L ≈ 42 m',
      en: 'Paved Forum ≈ 76 × 43 m (among North Africa’s largest) · Basilica of Peace L ≈ 42 m',
    },
    materials: {
      es: 'Sillería de piedra caliza, columnas monolíticas de mármol de Chemtou y Filfila, ladrillo en termas y pavimentos musivos figurativos',
      en: 'Limestone ashlar, monolithic Chemtou and Filfila marble columns, brick bath masonry and rich figurative floor mosaics',
    },
    image: A + 'hipona.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    conservationState: 'ruin',
    summary: {
      es: 'Antigua residencia real númida y floreciente puerto de exportación agrícola de Roma, Hippo Regius ocupa un lugar inmortal en la historia cultural por haber sido la sede episcopal de San Agustín (396–430 d.C.). Su arquitectura abarca uno de los foros más amplios del Norte de África, grandes termas septentrionales, villas marítimas defendidas por diques púnico-romanos y un completo barrio cristiano vertebrado en torno a la Basílica de la Paz.',
      en: 'Former Numidian royal residence and major Roman maritime export port, Hippo Regius holds an enduring place in world history as the episcopal see of St. Augustine (396–430 AD). Its excavated urban fabric preserves one of North Africa’s largest paved forums, grand northern thermae, seafront villas behind monumental seawalls and a complete Christian quarter centered on the Basilica of Peace.',
    },
    highlights: [
      {
        es: 'Gran Foro porticado (76 × 43 m) de trazado monumental con inscripción fundacional en grandes letras de bronce encastradas en el pavimento.',
        en: 'Expansive colonnaded Forum (76 × 43 m) featuring a monumental bronze-inlaid dedicatory pavement inscription.',
      },
      {
        es: 'Barrio cristiano con la Basílica de la Paz (42 m de longitud), baptisterio, capilla absidal y dependencias episcopales de la época de San Agustín.',
        en: 'Early Christian complex with the 42-meter Basilica of Peace, baptistery, apsidal chapel and episcopal chambers from St. Augustine’s era.',
      },
      {
        es: 'Villas patricias del frente marítimo decoradas con célebres mosaicos de escenas cinegéticas, marinas y mitológicas.',
        en: 'Waterfront patrician villas richly paved with hunting, maritime and mythological mosaics.',
      },
    ],
    sources: [
      'Marec, E. — Monuments chrétiens d’Hippone, ville épiscopale de Saint Augustin',
      'Delestre, X. — Hippone (Édisud / INP Alger)',
    ],
  },

  // ═══════════════════ TÚNEZ · AFRICA PROCONSULARIS ═══════════════════
  {
    id: 'el-djem',
    numberCode: 'NA11',
    title: {
      es: 'Anfiteatro de El Djem (Thysdrus)',
      en: 'Amphitheatre of El Jem (Thysdrus)',
    },
    architect: {
      es: 'Arquitectura Imperial Romana en África · Procónsul / Emperador Gordiano (c. 238 d.C.)',
      en: 'Roman Imperial Architecture in Africa · Proconsul / Emperor Gordian (c. 238 AD)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'spectacle',
    syllabusTopic: {
      es: 'Roma · Tipología de anfiteatros: el coloso en sillería del Norte de África',
      en: 'Rome · Amphitheatre typology: North Africa’s freestanding ashlar colossus',
    },
    dateLabel: {
      es: 'c. 238 d.C. (siglo III d.C.)',
      en: 'c. 238 AD (3rd c. AD)',
    },
    yearSort: 238,
    location: {
      es: 'El Djem (antigua Thysdrus), Gobernación de Mahdia (Túnez)',
      en: 'El Jem (ancient Thysdrus), Mahdia Governorate (Tunisia)',
    },
    country: { es: 'Túnez', en: 'Tunisia' },
    countryCode: 'TN',
    city: { es: 'El Djem (Thysdrus)', en: 'El Jem (Thysdrus)' },
    lat: 35.2964,
    lng: 10.7069,
    coordinates: '35.2964° N, 10.7069° E',
    typology: {
      es: 'Anfiteatro elíptico exento de tres órdenes superpuestos con hipogeo subterráneo íntegro',
      en: 'Freestanding elliptical amphitheatre of three superimposed orders with intact subterranean hypogeum',
    },
    dimensions: {
      es: 'Ejes exteriores 148 × 122 m · Arena 65 × 39 m · H fachada 36 m · 64 arcadas por piso · aforo ≈ 35.000 espectadores',
      en: 'Outer axes 148 × 122 m · Arena 65 × 39 m · Façade H 36 m · 64 arches per tier · capacity ≈ 35,000 spectators',
    },
    materials: {
      es: 'Sillería autoportante integral de arenisca caliza dorada (sin núcleo de ladrillo), bóvedas de cañón en opus caementicium y travertino local',
      en: 'Entirely freestanding golden sandstone ashlar masonry (without brick core), opus caementicium annular vaults and dressed limestone',
    },
    image: A + 'el-djem.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1979,
    conservationState: 'ruin',
    summary: {
      es: 'El mayor anfiteatro romano de África y el mejor conservado fuera de Italia (cuarto en tamaño de todo el Imperio). Erigido hacia el 238 d.C. gracias a la inmensa prosperidad oleícola de Thysdrus, se levanta completamente exento sobre una llanura horizontal mediante tres cuerpos de 64 arcadas de órdenes corintio y compuesto, revelando una claridad estereotómica y una red de galerías subterráneas bajo la arena que compiten directamente con el Coliseo de Roma.',
      en: 'The largest Roman amphitheatre in Africa and the best preserved outside Italy (fourth largest in the entire Empire). Built around 238 AD on the olive-oil wealth of Thysdrus, it stands completely freestanding on flat ground with three stories of 64 arcades in Corinthian and Composite orders, showcasing extraordinary stone stereotomy and intact subterranean hypogeum galleries beneath the arena.',
    },
    highlights: [
      {
        es: 'A diferencia de muchos anfiteatros provinciales apoyados en colinas, se construye íntegramente exento en sillería fina de piedra arenisca dorada sobre suelo plano.',
        en: 'Unlike hillside provincial arenas, it rises completely freestanding on level terrain in fine golden sandstone ashlar.',
      },
      {
        es: 'Sistema subterráneo (hypogeum) visitable con dos galerías axiales en cruz de 3,9 m de profundidad, celdas para fieras y pozos para montacargas escénicos.',
        en: 'Remarkably intact subterranean hypogeum with intersecting 3.9 m-deep axial galleries, beast chambers and lift shafts.',
      },
      {
        es: 'Cuidada ingeniería de evacuación de aguas pluviales desde la cavea hacia cisternas perimetrales subterráneas.',
        en: 'Sophisticated rainwater-collection system channeling runoff from the tiered cavea into perimeter underground cisterns.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1979) · Amphitheatre of El Jem',
      'Golvin, J.-C. — L’Amphithéâtre romain: Essai sur la théorisation de sa forme et de ses fonctions',
      'Slim, H. — El Jem, l’antique Thysdrus',
    ],
  },
  {
    id: 'dougga',
    numberCode: 'NA12',
    title: {
      es: 'Dougga (Thugga) — Capitolio, Teatro y Mausoleo Líbico-Púnico',
      en: 'Dougga (Thugga) — Capitol, Theatre & Libyco-Punic Mausoleum',
    },
    architect: {
      es: 'Evergetismo Cívico Romano-Africano (Familia Marcia · Marco Aurelio y Lucio Vero)',
      en: 'Roman-African Civic Euergetism (Marcii Family · Marcus Aurelius & Lucius Verus)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'sacred',
    syllabusTopic: {
      es: 'Roma · El Capitolio corintio más íntegro del Norte de África y síntesis númida-romana',
      en: 'Rome · North Africa’s finest surviving Capitolium and Numidian-Roman urban synthesis',
    },
    dateLabel: {
      es: 'Núcleo númida s. VI a.C. · Capitolio 166 – 167 d.C. · Teatro 168 – 169 d.C.',
      en: 'Numidian town 6th c. BC · Capitol 166 – 167 AD · Theatre 168 – 169 AD',
    },
    yearSort: 167,
    location: {
      es: 'Meseta de Téboursouk, Gobernación de Béja (Túnez)',
      en: 'Téboursouk plateau, Béja Governorate (Tunisia)',
    },
    country: { es: 'Túnez', en: 'Tunisia' },
    countryCode: 'TN',
    city: { es: 'Dougga (Téboursouk)', en: 'Dougga (Téboursouk)' },
    lat: 36.4222,
    lng: 9.2183,
    coordinates: '36.4222° N, 9.2183° E',
    typology: {
      es: 'Ciudad romano-africana orgánica con Capitolio próstilo corintio, teatro en ladera, termas y mausoleo en torre',
      en: 'Organic Roman-African hilltop city with Corinthian prostyle Capitolium, hillside theatre, baths and tower mausoleum',
    },
    dimensions: {
      es: 'Sitio arqueológico 75 ha · Capitolio columnas H ≈ 8 m (tetrástilo próstilo) · Teatro Ø 63,5 m (≈ 3.500 esp.) · Mausoleo de Ateban H 21 m',
      en: '75 ha archaeological landscape · Capitolium 8 m fluted Corinthian columns · Theatre Ø 63.5 m (≈ 3,500 seats) · Mausoleum of Ateban H 21 m',
    },
    materials: {
      es: 'Sillería y opus africanum (pilares monolíticos de piedra trabados con mampostería), columnas monolíticas acanaladas de caliza ocre',
      en: 'Dressed ashlar and opus africanum (vertical stone piers bonded with rubble masonry), fluted monolithic ochre limestone shafts',
    },
    image: A + 'dougga.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1997,
    conservationState: 'ruin',
    summary: {
      es: 'Considerada por la UNESCO la pequeña ciudad romana mejor conservada del Norte de África, Dougga (Thugga) despliega 75 hectáreas sobre un promontorio que domina fértiles valles. Su joya arquitectónica es el Capitolio de 166–167 d.C. —con pórtico tetrástilo corintio, frontón esculpido con la apoteosis de Antonino Pío y muros en opus africanum—, acompañado por el Teatro (168–169 d.C.), las Termas Licinias, la Plaza de la Rosa de los Vientos y el célebre Mausoleo Líbico-Púnico de Ateban (s. II a.C.).',
      en: 'Recognized by UNESCO as the best-preserved Roman small town in North Africa, Dougga (Thugga) crowns a panoramic hilltop across 75 hectares. Its architectural centerpiece is the 166–167 AD Capitolium—with fluted Corinthian prostyle portico, sculpted pediment showing the apotheosis of Antoninus Pius and opus africanum walls—accompanied by the 168–169 AD Theatre, Licinian Baths, Plaza of the Wind Rose and the 2nd-century BC Libyco-Punic Mausoleum of Ateban.',
    },
    highlights: [
      {
        es: 'Uso paradigmático del opus africanum: técnica constructiva propia del África romana que combina cadenas verticales de grandes sillares con paños intermedios de mampostería.',
        en: 'Textbook showcase of opus africanum: distinctive North African masonry pairing vertical ashlar piers with coursed rubble infill.',
      },
      {
        es: 'Capitolio financiado por Lucio Marcio Simplex (166–167 d.C.): pórtico tetrástilo de seis columnas corintias de 8 m y frontón con el águila imperial íntegro.',
        en: 'Capitolium funded by L. Marcius Simplex (166–167 AD): prostyle portico of six 8-meter Corinthian columns and intact imperial eagle pediment.',
      },
      {
        es: 'Mausoleo Líbico-Púnico de Ateban (s. II a.C., H 21 m) con inscripción bilingüe que permitió descifrar la escritura líbica antigua.',
        en: '21-meter Libyco-Punic Mausoleum of Ateban (2nd c. BC), whose bilingual inscription unlocked decipherment of the ancient Numidian script.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1997) · Dougga / Thugga',
      'Khanoussi, M. — Dougga (Agence de Mise en Valeur du Patrimoine, Tunis)',
      'Poinssot, C. — Les ruines de Dougga',
    ],
  },
  {
    id: 'cartago-antonino',
    numberCode: 'NA13',
    title: {
      es: 'Cartago — Termas Imperiales de Antonino y Conjunto Romano',
      en: 'Carthage — Imperial Baths of Antoninus & Roman Quarter',
    },
    architect: {
      es: 'Arquitectura Imperial Antonina · Emperadores Adriano y Antonino Pío',
      en: 'Antonine Imperial Architecture · Emperors Hadrian & Antoninus Pius',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'spectacle',
    syllabusTopic: {
      es: 'Roma · Grandes termas imperiales simétricas y gran ingeniería hidráulica',
      en: 'Rome · Grand symmetrical imperial thermae and monumental aqueduct engineering',
    },
    dateLabel: {
      es: 'Fundación púnica 814 a.C. · Termas de Antonino 145 – 165 d.C.',
      en: 'Punic foundation 814 BC · Antonine Baths 145 – 165 AD',
    },
    yearSort: 162,
    location: {
      es: 'Frente marítimo de Cartago, Golfo de Túnez (Túnez)',
      en: 'Seafront of Carthage, Gulf of Tunis (Tunisia)',
    },
    country: { es: 'Túnez', en: 'Tunisia' },
    countryCode: 'TN',
    city: { es: 'Cartago (Túnez)', en: 'Carthage (Tunis)' },
    lat: 36.8543,
    lng: 10.3351,
    coordinates: '36.8543° N, 10.3351° E',
    typology: {
      es: 'Grandes termas imperiales marítimas de planta simétrica, acueducto territorial y cisternas monumentales',
      en: 'Monumental symmetrical seaside imperial thermae, territorial aqueduct and vaulted cistern complexes',
    },
    dimensions: {
      es: 'Frente costero termal > 300 m (≈ 3,5 ha) · Frigidarium 47 × 22 m con columnas monolíticas de granito H 15 m · Acueducto de Zaghouan 132 km · Zona UNESCO 498 ha',
      en: 'Seafront bath complex > 300 m (≈ 3.5 ha) · Frigidarium 47 × 22 m with 15 m monolithic granite columns · Zaghouan Aqueduct 132 km · UNESCO zone 498 ha',
    },
    materials: {
      es: 'Opus caementicium abovedado sobre subestructuras de sillería caliza, columnas monolíticas de granito gris egipcio y mármoles polícromos de Chemtou y Carrara',
      en: 'Vaulted opus caementicium atop limestone ashlar substructures, Egyptian granite monoliths and Chemtou/Carrara polychrome marbles',
    },
    image: A + 'cartago-antonino.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1979,
    conservationState: 'ruin',
    summary: {
      es: 'Refundada como Colonia Iulia Carthago por César y Augusto tras la destrucción de la Cartago púnica, se convirtió en la segunda metrópoli del Occidente romano. Sus Termas de Antonino (145–165 d.C.), levantadas al borde del mar, fueron las mayores de África y entre las tres más grandes del Imperio; su frigidarium se sostenía sobre ocho gigantescas columnas monolíticas de granito de 15 m (una de ellas anastilosada hoy), abastecidas por los 132 km del acueducto de Zaghouan y las cisternas de La Malga.',
      en: 'Refounded as Colonia Iulia Carthago under Caesar and Augustus, Carthage rose again as the second city of the Roman West. Its seaside Antonine Baths (145–165 AD) were the largest thermal complex in Africa and among the three grandest in the entire Empire; its vaulted frigidarium rested on eight colossal 15-meter monolithic granite columns (one re-erected today), fed by the 132 km Zaghouan Aqueduct and the monumental La Malga cisterns.',
    },
    highlights: [
      {
        es: 'Planta axial doble y simétrica al modo de las grandes termas imperiales de Roma (Trajano y Caracalla), con salas octogonales abovedadas y terrazas al Mediterráneo.',
        en: 'Grand double-symmetrical imperial bath plan rivaling Rome’s Baths of Trajan and Caracalla, featuring vaulted octagonal halls overlooking the sea.',
      },
      {
        es: 'Nivel completo de subestructuras de servicio abovedadas (hornos, praefurnia, galerías de esclavos y conductos hidráulicos) plenamente legible hoy.',
        en: 'Entire vaulted service-basement network (furnaces, hypocaust corridors and hydraulic galleries) preserved and legible in plan.',
      },
      {
        es: 'Infraestructura hidráulica titánica: Acueducto de Adriano/Zaghouan (132 km) y Cisternas de La Malga (50.000 m³ de almacenamiento).',
        en: 'Colossal water infrastructure combining the 132 km Zaghouan Aqueduct with the 50,000 m³ vaulted cisterns of La Malga.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1979) · Archaeological Site of Carthage',
      'Lézine, A. — Les Thermes d’Antonin à Carthage',
      'Gros, P. — L’Architecture romaine, Vol. 1: Les monuments publics (Picard)',
    ],
  },
  {
    id: 'bulla-regia',
    numberCode: 'NA14',
    title: {
      es: 'Bulla Regia — Domus Semisubterráneas Bioclimáticas',
      en: 'Bulla Regia — Bioclimatic Subterranean Roman Domus',
    },
    architect: {
      es: 'Arquitectura Doméstica Romano-Africana · Colonia de Adriano (s. II – III d.C.)',
      en: 'Roman-African Domestic Architecture · Colony of Hadrian (2nd – 3rd c. AD)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'residential',
    syllabusTopic: {
      es: 'Roma · Arquitectura doméstica bioclimática única: la domus hipogea',
      en: 'Rome · Unique bioclimatic domestic architecture: the subterranean domus',
    },
    dateLabel: {
      es: 'Origen númida · colonia bajo Adriano (s. II – IV d.C.)',
      en: 'Numidian origin · Hadrianic colony (2nd – 4th c. AD)',
    },
    yearSort: 130,
    location: {
      es: 'Valle del Medjerda, Gobernación de Jendouba (Túnez)',
      en: 'Medjerda Valley, Jendouba Governorate (Tunisia)',
    },
    country: { es: 'Túnez', en: 'Tunisia' },
    countryCode: 'TN',
    city: { es: 'Bulla Regia (Jendouba)', en: 'Bulla Regia (Jendouba)' },
    lat: 36.5596,
    lng: 8.7556,
    coordinates: '36.5596° N, 8.7556° E',
    typology: {
      es: 'Villas patricias romanas de doble nivel con planta residencial subterránea de refrigeración pasiva',
      en: 'Two-story patrician Roman domus featuring a sunken subterranean residential level for passive cooling',
    },
    dimensions: {
      es: 'Casas subterráneas (Caza, Anfítrite, Pesca) excavadas a −4 a −5 m bajo cota de calle · peristilos hipogeos completos de orden corintio',
      en: 'Subterranean villas (House of the Hunt, Amphitrite, Fishing) recessed 4 to 5 m below street grade with complete Corinthian peristyles',
    },
    materials: {
      es: 'Sillería caliza en dinteles adovelados, columnas corintias, bóvedas ligeras de tubos cerámicos encajables (tubi fittili) y mosaicos polícromos intactos',
      en: 'Flat-arch dressed limestone lintels, Corinthian columns, lightweight interlocking terracotta vaulting tubes (tubi fittili) and intact polychrome mosaics',
    },
    image: A + 'bulla-regia.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    conservationState: 'ruin',
    summary: {
      es: 'Un caso verdaderamente único en toda la historia de la arquitectura romana. Para combatir las temperaturas estivales extremas del valle interior del Medjerda (>45 °C), los arquitectos de Bulla Regia duplicaron la domus tradicional bajo tierra: excavaron un nivel completo inferior con peristilo porticado abierto a un pozo de luz, triclinium, dormitorios y mosaicos intactos (Casa de la Caza, Casa de Anfítrite), aprovechando la inercia térmica del terreno y las bóvedas ligeras de tubi fittili.',
      en: 'A singular phenomenon in Roman architectural history. To counter extreme inland summer heat (>45 °C) in the Medjerda Valley, Bulla Regia’s architects duplicated the patrician domus underground: excavating a complete subterranean floor with a sunken Corinthian peristyle open to a cool lightwell, triclinium, cubicula and intact mosaics (House of the Hunt, House of Amphitrite), harnessing earth thermal mass and lightweight tubi fittili terracotta vaults.',
    },
    highlights: [
      {
        es: 'Ingeniería bioclimática pasiva: el patio peristilo hundido actúa como pozo de aire fresco (chimenea térmica inversa), reduciendo la temperatura interior hasta 15 °C en verano.',
        en: 'Passive bioclimatic mastery: the sunken peristyle acts as a cool-air well, dropping indoor summer temperatures by up to 15 °C.',
      },
      {
        es: 'Bóvedas ligeras africanas de tubi fittili (cilindros cerámicos huecos encajados sin cimbra pesada), técnica norteafricana clave que influiría después en Rávena y Bizancio.',
        en: 'Lightweight North African tubi fittili vaults (interlocking hollow terracotta tubes built without heavy centering), later influential in Ravenna and Byzantium.',
      },
      {
        es: 'Conservación íntegra de pavimentos musivos originales (Venus/Anfítrite, escenas de caza) al quedar protegidos bajo tierra durante diecisiete siglos.',
        en: 'Exceptional preservation of in-situ floor mosaics (Amphitrite, Hunting scenes), shielded underground for seventeen centuries.',
      },
    ],
    sources: [
      'Beschaouch, A., Hanoune, R. & Thébert, Y. — Les ruines de Bulla Regia (École française de Rome)',
      'Wilson, R. J. A. — Terracotta Vaulting Tubes (Tubi Fittili): On Their Origin and Distribution (JRA)',
    ],
  },
  {
    id: 'sufetula',
    numberCode: 'NA15',
    title: {
      es: 'Sufetula (Sbeitla) — Capitolio Tripartito de Tres Templos Exentos',
      en: 'Sufetula (Sbeitla) — Tripartite Capitolium of Three Separate Temples',
    },
    architect: {
      es: 'Urbanismo Flavio-Antonino · Dinastía Antonina (Antonino Pío, c. 139 d.C.)',
      en: 'Flavian-Antonine Urbanism · Antonine Dynasty (Antoninus Pius, c. 139 AD)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'sacred',
    syllabusTopic: {
      es: 'Roma · Innovación tipológica del Capitolio tripartito en foro cerrado',
      en: 'Rome · Typological innovation of the three-temple tripartite Capitolium',
    },
    dateLabel: {
      es: 'Fundación último cuarto s. I d.C. · Foro y Capitolio c. 138 – 161 d.C. · s. IV – VI d.C.',
      en: 'Founded late 1st c. AD · Forum & Capitolium c. 138 – 161 AD · 4th – 6th c. AD',
    },
    yearSort: 145,
    location: {
      es: 'Sbeitla, Gobernación de Kasserine (Túnez)',
      en: 'Sbeitla, Kasserine Governorate (Tunisia)',
    },
    country: { es: 'Túnez', en: 'Tunisia' },
    countryCode: 'TN',
    city: { es: 'Sbeitla (Sufetula)', en: 'Sbeitla (Sufetula)' },
    lat: 35.2403,
    lng: 9.1197,
    coordinates: '35.2403° N, 9.1197° E',
    typology: {
      es: 'Foro enlosado cerrado con Capitolio único de tres templos paralelos independientes, arco monumental y basílicas bizantinas',
      en: 'Enclosed paved forum fronted by a unique Capitolium of three separate parallel temples, triumphal gateway and Byzantine basilicas',
    },
    dimensions: {
      es: 'Ciudad ortogonal ≈ 50 ha · Recinto del Foro 70 × 67 m · Tres templos paralelos de Júpiter (central, orden compuesto), Juno y Minerva (orden corintio)',
      en: 'Orthogonal city ≈ 50 ha · Forum precinct 70 × 67 m · Three parallel temples of Jupiter (center, Composite), Juno and Minerva (Corinthian)',
    },
    materials: {
      es: 'Sillería dorada de piedra caliza perfectamente aparejada en seco, columnas corintias y compuestas y enlosado integral del foro',
      en: 'Precision dry-jointed golden limestone ashlar, Composite and Corinthian columns and fully flagstone-paved forum plaza',
    },
    image: A + 'sufetula.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    conservationState: 'ruin',
    summary: {
      es: 'Fundada ex nihilo a finales del siglo I d.C. en las estepas centrales de Túnez, Sufetula alberga una de las soluciones arquitectónicas más originales del mundo romano: en lugar de alojar a la Tríada Capitolina en un solo templo con tres cellas, preside su foro monumental mediante tres templos exentos paralelos —Júpiter en el eje central (orden compuesto) flanqueado por Juno y Minerva (orden corintio)— enlazados mediante puentes de arco en sillería y precedidos por la puerta triunfal de Antonino Pío.',
      en: 'Founded ex nihilo in the late 1st century AD on Tunisia’s central steppe, Sufetula showcases one of the Roman world’s rarest architectural compositions: rather than housing the Capitoline Triad in a single triple-cella temple, its enclosed paved forum is dominated by three separate parallel temples—Jupiter at center (Composite order) flanked by Juno and Minerva (Corinthian)—linked by dressed stone bridging arches and entered through the Arch of Antoninus Pius.',
    },
    highlights: [
      {
        es: 'Capitolio tripartito prácticamente único en el Imperio (comparable solo con Baelo Claudia en Hispania), conservado en alzado hasta frontones y entablamentos.',
        en: 'Rare tripartite three-temple Capitolium (paralleled only at Baelo Claudia in Hispania), standing cleanly up to pediments and entablatures.',
      },
      {
        es: 'Jerarquía de órdenes clásica aplicada con rigor pedagógico: orden compuesto para Júpiter en el templo central más esbelto y corintio en los dos laterales.',
        en: 'Pedagogical hierarchy of classical orders: Composite order for the taller central Temple of Jupiter flanked by Corinthian temples for Juno and Minerva.',
      },
      {
        es: 'Arco de la Tetrarquía (c. 300 d.C.) y cinco basílicas paleocristiano-bizantinas con célebres pilas bautismales revestidas de mosaico.',
        en: 'Arch of the Tetrarchy (c. 300 AD) and five early Christian/Byzantine basilicas preserving mosaic-lined immersion baptisteries.',
      },
    ],
    sources: [
      'Duval, N. & Baratte, F. — Les ruines de Sufetula – Sbeïtla (STD Tunis)',
      'UNESCO Tentative List · Site archéologique de Sbeïtla',
    ],
  },

  // ═══════════════════ LIBIA · TRIPOLITANIA Y CIRENAICA ═══════════════════
  {
    id: 'leptis-magna',
    numberCode: 'NA16',
    title: {
      es: 'Leptis Magna — Foro Severiano, Basílica y Teatro Augusteo',
      en: 'Leptis Magna — Severan Forum, Basilica & Augustan Theatre',
    },
    architect: {
      es: 'Programa Imperial de Septimio Severo y Caracalla (talleres de mármol de Asia Menor y Roma)',
      en: 'Imperial Program of Septimius Severus & Caracalla (Asia Minor & Roman marble workshops)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'civic',
    syllabusTopic: {
      es: 'Roma · Cúspide de la arquitectura imperial severiana en el Mediterráneo',
      en: 'Rome · Pinnacle of Severan Imperial monumental architecture',
    },
    dateLabel: {
      es: 'Teatro 1 – 2 d.C. · Programa Severiano 193 – 217 d.C.',
      en: 'Theatre 1 – 2 AD · Severan Program 193 – 217 AD',
    },
    yearSort: 205,
    location: {
      es: 'Al-Khums, 110 km al este de Trípoli (Libia)',
      en: 'Al-Khums, 110 km east of Tripoli (Libya)',
    },
    country: { es: 'Libia', en: 'Libya' },
    countryCode: 'LY',
    city: { es: 'Leptis Magna (Al-Khums)', en: 'Leptis Magna (Al-Khums)' },
    lat: 32.6371,
    lng: 14.2936,
    coordinates: '32.6371° N, 14.2936° E',
    typology: {
      es: 'Metrópoli imperial severiana: foro columnado, basílica de doble ábside, arco cuadrifronte, vía porticada, termas y teatro',
      en: 'Severan imperial metropolis: colonnaded forum, double-apsed basilica, tetrapylon arch, colonnaded avenue, baths and theatre',
    },
    dimensions: {
      es: 'Basílica Severiana 95 × 35 m × H 30 m · Foro Severiano 100 × 60 m · Arco de Septimio Severo H 23 m × 25 m · Vía Columnada L 420 m · Teatro Ø 88,5 m (≈ 16.000 esp.)',
      en: 'Severan Basilica 95 × 35 m × H 30 m · Severan Forum 100 × 60 m · Arch of Septimius Severus 23 × 25 m · Colonnaded Street L 420 m · Theatre Ø 88.5 m (≈ 16,000 seats)',
    },
    materials: {
      es: 'Piedra caliza local, mármol pentélico y proconeso, granito rojo de Asuán, pórfido verde y cipollino de Eubea importados por vía marítima',
      en: 'Local limestone ashlar paired with imported Pentelic and Proconnesian marble, Aswan red granite, green porphyry and Euboean cipollino',
    },
    image: A + 'leptis-magna.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1982,
    conservationState: 'ruin',
    summary: {
      es: 'Ciudad natal del emperador Septimio Severo (193–211 d.C.), Leptis Magna fue transformada en una auténtica «Roma sobre el Mediterráneo africano». Protegida durante siglos bajo las dunas de arena, conserva una escala y un refinamiento marmóreo sin parangón: el Teatro augusteo frente al mar (1–2 d.C.), las Termas de Adriano, el Arco cuadrifronte de Septimio Severo (~203 d.C.), la gran Vía Columnada de 420 m con su Ninfeo monumental, y el conjunto del Foro y la Basílica Severiana (95 × 35 m).',
      en: 'Birthplace of Emperor Septimius Severus (193–211 AD), Leptis Magna was rebuilt into an imperial marble metropolis rivaling Rome itself. Shielded for centuries beneath coastal sand dunes, it preserves unmatched grandeur: the seaside Augustan Theatre (1–2 AD), Hadrianic Baths, tetrapylon Arch of Septimius Severus (~203 AD), 420-meter Colonnaded Street with monumental Nymphaeum, and the vast Severan Forum and double-apsed Basilica (95 × 35 m).',
    },
    highlights: [
      {
        es: 'Innovación estructural clave en el Foro Severiano: arcos volteados directamente sobre los capiteles de las columnas (arcada sobre columnas), anticipo directo de la arquitectura tardoantigua y medieval.',
        en: 'Pivotal structural innovation in the Severan Forum: arches springing directly from column capitals (columnar arcades), heralding late-antique and medieval architecture.',
      },
      {
        es: 'Basílica Severiana (95 × 35 m, H 30 m): tres naves sobre columnas colosales de granito rojo de Asuán y pilares de mármol tallados con los trabajos de Hércules y Dioniso.',
        en: 'Severan Basilica (95 × 35 m, 30 m high): three aisles carried on colossal Aswan red granite monoliths and richly carved Pentelic marble pilasters.',
      },
      {
        es: 'Teatro augusteo (1–2 d.C., financiado por el notable local Annobal Tapapius Rufus): uno de los teatros de piedra más tempranos y monumentales de todo el Occidente romano.',
        en: 'Augustan Theatre (1–2 AD, funded by local benefactor Annobal Rufus): one of the earliest and grandest stone theatres in the Western Roman Empire.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1982) · Archaeological Site of Leptis Magna',
      'Ward-Perkins, J. B. — The Severan Buildings of Lepcis Magna (Society for Libyan Studies)',
      'Bianchi Bandinelli, R. — Leptis Magna (Mondadori)',
    ],
  },
  {
    id: 'sabratha',
    numberCode: 'NA17',
    title: {
      es: 'Sabratha — Teatro Romano y Frente Escénico de Tres Órdenes',
      en: 'Sabratha — Roman Theatre & Three-Story Scaenae Frons',
    },
    architect: {
      es: 'Arquitectura Teatral Romano-Africana · Época Antonino-Severiana (restauración Guidi/Caputo)',
      en: 'Roman-African Theatrical Architecture · Antonine-Severan Period',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'spectacle',
    syllabusTopic: {
      es: 'Roma · El scaenae frons teatral más íntegro de todo el Mediterráneo',
      en: 'Rome · The most complete three-story Roman scaenae frons in the Mediterranean',
    },
    dateLabel: {
      es: 'Ciudad fenicio-romana s. V a.C. – IV d.C. · Teatro c. 175 – 200 d.C.',
      en: 'Phoenician-Roman city 5th c. BC – 4th c. AD · Theatre c. 175 – 200 AD',
    },
    yearSort: 190,
    location: {
      es: 'Sabratha, Distrito de Zawiya, 70 km al oeste de Trípoli (Libia)',
      en: 'Sabratha, Zawiya District, 70 km west of Tripoli (Libya)',
    },
    country: { es: 'Libia', en: 'Libya' },
    countryCode: 'LY',
    city: { es: 'Sabratha', en: 'Sabratha' },
    lat: 32.8053,
    lng: 12.485,
    coordinates: '32.8053° N, 12.4850° E',
    typology: {
      es: 'Teatro romano exento con frente escénico de tres cuerpos columnados (108 columnas corintias) y ciudad portuaria',
      en: 'Freestanding Roman theatre with three-tiered colonnaded scaenae frons (108 Corinthian columns) and port city',
    },
    dimensions: {
      es: 'Cavea Ø 92,6 m · Scaenae frons H 25 m con 108 columnas corintias en tres órdenes superpuestos · 25 vomitoria · aforo ≈ 5.000 – 6.400 espectadores',
      en: 'Cavea Ø 92.6 m · Scaenae frons H 25 m with 108 Corinthian columns across 3 tiers · 25 vomitoria · capacity ≈ 5,000 – 6,400 seats',
    },
    materials: {
      es: 'Sillería de arenisca caliza dorada (estucada originalmente en blanco), columnas monolíticas de mármoles polícromos (pavonazzetto, cipollino, granito) y mármol blanco en el pulpitum',
      en: 'Golden sandstone ashlar (originally stuccoed white), polychrome imported marble columns (pavonazzetto, cipollino, granite) and carved white marble pulpitum',
    },
    image: A + 'sabratha.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1982,
    conservationState: 'ruin',
    summary: {
      es: 'Junto a Leptis Magna y Oea, Sabratha conformó la próspera Tripolitania romana. Su Teatro (finales del siglo II d.C.) ofrece la visualización espacial más completa de cómo funcionaba la arquitectura escénica imperial: un monumental scaenae frons de 25 metros de altura organizado en tres grandes exedras semicirculares y 108 columnas corintias superpuestas en tres niveles, frente a un pulpitum esculpido en mármol con relieves teatrales y cívicos junto al mar.',
      en: 'Alongside Leptis Magna and Oea, Sabratha formed wealthy Roman Tripolitania. Its late-2nd-century AD Theatre offers the Roman world’s most vivid spatial demonstration of imperial stage architecture: a towering 25-meter scaenae frons articulated into three deep semicircular exedrae carried by 108 Corinthian columns across three superimposed tiers, facing a finely sculpted marble pulpitum overlooking the Mediterranean.',
    },
    highlights: [
      {
        es: 'Scaenae frons de tres niveles (H 25 m, 108 columnas) que demuestra el dinamismo cóncavo-convexo de la arquitectura teatral barroca imperial de los siglos II–III d.C.',
        en: 'Three-story scaenae frons (25 m high, 108 columns) illustrating the dynamic concave-convex spatial rhythm of 2nd–3rd-century Roman stage design.',
      },
      {
        es: 'Pulpitum (frente del escenario) esculpido en mármol con nichos curvos y rectangulares que representan las Nueve Musas, el Juicio de Paris y la Concordia entre Roma y Sabratha.',
        en: 'Carved marble pulpitum alternating curved and rectangular niches depicting the Nine Muses, Judgment of Paris and Concordia of Rome and Sabratha.',
      },
      {
        es: 'Conjunto urbano completo a orillas del mar con Foro, Capitolio, Templo de Antonino, Basílica de Justiniano (famosa por sus mosaicos bizantinos) y Mausoleo púnico de Bes.',
        en: 'Complete seaside urban ensemble including Forum, Capitolium, Temple of Antoninus, Justinian’s Basilica and the Punic Mausoleum of Bes.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1982) · Archaeological Site of Sabratha',
      'Caputo, G. — Il Teatro di Sabratha e l’architettura teatrale africana (L’Erma di Bretschneider)',
      'Kenrick, P. — Tripolitania (Libya Archaeological Guides)',
    ],
  },
  {
    id: 'cirene',
    numberCode: 'NA18',
    title: {
      es: 'Cirene — Templo de Zeus, Santuario de Apolo y Termas de Trajano',
      en: 'Cyrene — Temple of Zeus, Sanctuary of Apollo & Baths of Trajan',
    },
    architect: {
      es: 'Colonia Griega de Tera (631 a.C.) y Reconstrucción Imperial Romana (Trajano y Adriano)',
      en: 'Greek Colony of Thera (631 BC) & Roman Imperial Rebuilding (Trajan & Hadrian)',
    },
    volume: 'VOL1',
    eraId: 'roma',
    category: 'sacred',
    syllabusTopic: {
      es: 'Roma · Síntesis grecorromana en la provincia de Cirenaica',
      en: 'Rome · Graeco-Roman monumental synthesis in Cyrenaica',
    },
    dateLabel: {
      es: '631 a.C. (griega) · provincia romana 96/67 a.C. – s. IV d.C. (reconstrucción adrianea c. 117 – 138 d.C.)',
      en: '631 BC (Greek) · Roman province 96/67 BC – 4th c. AD (Hadrianic rebuilding c. 117 – 138 AD)',
    },
    yearSort: 125,
    location: {
      es: 'Meseta de Yebel Ajdar (Shahhat), Cirenaica (Libia)',
      en: 'Jabal al-Akhdar plateau (Shahhat), Cyrenaica (Libya)',
    },
    country: { es: 'Libia', en: 'Libya' },
    countryCode: 'LY',
    city: { es: 'Cirene (Shahhat)', en: 'Cyrene (Shahhat)' },
    lat: 32.825,
    lng: 21.8581,
    coordinates: '32.8250° N, 21.8581° E',
    typology: {
      es: 'Metrópoli grecorromana aterrazada: templo dórico colosal, santuario, Caesareum, termas imperiales, teatro y necrópolis rupestres',
      en: 'Terraced Graeco-Roman metropolis: colossal Doric temple, sanctuary, Caesareum, imperial baths, theatre and rock-cut necropolises',
    },
    dimensions: {
      es: 'Templo de Zeus 32 × 69 m (octástilo dórico, mayor en planta que el Partenón) · columnas H ≈ 9 m · Necrópolis extendidas a lo largo de varios kilómetros',
      en: 'Temple of Zeus 32 × 69 m (octastyle Doric, larger footprint than the Parthenon) · columns H ≈ 9 m · Multi-kilometer rock-cut necropolises',
    },
    materials: {
      es: 'Sillería monumental de piedra caliza dorada local (estucada originalmente en blanco), mármoles pentélicos importados en época imperial y roca caliza excavada',
      en: 'Monumental local golden limestone ashlar (originally stuccoed white), imported imperial Pentelic marble and carved limestone bedrock',
    },
    image: A + 'cirene.jpg',
    hasInteractive3D: false,
    hasFull3DStudio: false,
    unescoYear: 1982,
    conservationState: 'ruin',
    summary: {
      es: 'Fundada por colonos griegos de Tera en el 631 a.C. y convertida en gran centro provincial romano bajo Augusto, Trajano y Adriano, Cirene materializa el diálogo continuo entre la arquitectura griega clásica y la ingeniería imperial romana en el Norte de África. Destacan el colosal Templo dórico de Zeus (32 × 69 m, reconstruido en época romana), el Caesareum monumental, las Termas de Trajano, el Santuario de Apolo con su teatro convertido en anfiteatro romano y vastas necrópolis rupestres.',
      en: 'Founded by Greek colonists from Thera in 631 BC and rebuilt on a grand imperial scale under Augustus, Trajan and Hadrian, Cyrene embodies the unbroken dialogue between Classical Greek architecture and Roman engineering in North Africa. Its landmarks span the colossal Doric Temple of Zeus (32 × 69 m, restored in Roman times), the monumental Caesareum, the Baths of Trajan, the Sanctuary of Apollo with its Roman-adapted theatre-amphitheatre and vast rock-cut necropolises.',
    },
    highlights: [
      {
        es: 'Templo de Zeus (32 × 69 m, 8 × 17 columnas dóricas): supera en planta al Partenón de Atenas y fue reconstruido monumentalmente bajo los Antoninos.',
        en: 'Temple of Zeus (32 × 69 m, 8 × 17 Doric columns): exceeds the Parthenon’s footprint and underwent monumental Roman Imperial reconstruction.',
      },
      {
        es: 'Transformación romana de la polis griega: adición del Caesareum porticado (basílica y plaza imperial), Termas de Trajano (98 d.C.) y adaptación del teatro griego a anfiteatro.',
        en: 'Roman urban transformation of the Greek polis: insertion of the colonnaded Caesareum, Baths of Trajan (98 AD) and conversion of the Greek theatre into a Roman arena.',
      },
      {
        es: 'Necrópolis de Cirene: miles de tumbas rupestres y templos funerarios excavados en los acantilados calizos durante más de un milenio.',
        en: 'Necropolis of Cyrene: thousands of rock-cut chamber tombs and funerary façades carved into limestone terraces over a millennium.',
      },
    ],
    sources: [
      'UNESCO World Heritage List (1982) · Archaeological Site of Cyrene',
      'Stucchi, S. — Architettura Cirenaica (L’Erma di Bretschneider)',
      'Kenrick, P. — Cyrenaica (Libya Archaeological Guides)',
    ],
  },
];

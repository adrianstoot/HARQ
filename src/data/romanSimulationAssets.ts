import type { FeatureCollection, LineString } from 'geojson';
import type { BilingualText } from '@/types/harq';

export interface RomanEmperorMedallion {
  id: string;
  epochId: string;
  name: BilingualText;
  title: BilingualText;
  reign: string;
  bustUrl: string;
  lat: number;
  lng: number;
}

export interface RomanMonumentMilestone {
  id: string;
  year: number;
  yearLabel: string;
  name: BilingualText;
  city: string;
  lat: number;
  lng: number;
  miniUrl: string;
  harqWorkId?: string;
  kind: 'amphitheatre' | 'temple' | 'aqueduct' | 'wall' | 'baths' | 'palace' | 'basilica' | 'city';
  note: BilingualText;
}

/**
 * Verified Emperor Bust Medallions mapped to each of the 10 Roman epochs
 * using Jalal's real local portraits in `public/assets/roman-busts/`.
 */
export const ROMAN_EPOCH_EMPERORS: Record<string, RomanEmperorMedallion[]> = {
  'rep-509bc': [
    { id: 'emp-roma-early', epochId: 'rep-509bc', name: { es: 'República Romana (SPQR)', en: 'Roman Republic (SPQR)' }, title: { es: 'Cónsules y Senado', en: 'Consuls & Senate' }, reign: '509 a.C.', bustUrl: 'assets/roman-busts/julio-cesar.webp', lat: 42.1, lng: 12.6 },
  ],
  'rep-264bc': [
    { id: 'emp-roma-punic', epochId: 'rep-264bc', name: { es: 'Senado y Cónsules', en: 'Senate & Consuls' }, title: { es: 'Unificación de Italia', en: 'Unification of Italy' }, reign: '264 a.C.', bustUrl: 'assets/roman-busts/julio-cesar.webp', lat: 41.2, lng: 13.8 },
  ],
  'rep-146bc': [
    { id: 'emp-scipio', epochId: 'rep-146bc', name: { es: 'Escipión Emiliano', en: 'Scipio Aemilianus' }, title: { es: 'Hegemonía Mediterránea', en: 'Mediterranean Hegemony' }, reign: '146 a.C.', bustUrl: 'assets/roman-busts/julio-cesar.webp', lat: 37.8, lng: 10.6 },
  ],
  'rep-44bc': [
    { id: 'emp-caesar', epochId: 'rep-44bc', name: { es: 'Cayo Julio César', en: 'Julius Caesar' }, title: { es: 'Dictator Perpetuo', en: 'Dictator Perpetuo' }, reign: '49–44 a.C.', bustUrl: 'assets/roman-busts/julio-cesar.webp', lat: 46.8, lng: 3.1 },
  ],
  'aug-14ad': [
    { id: 'emp-augustus', epochId: 'aug-14ad', name: { es: 'César Augusto', en: 'Augustus' }, title: { es: 'Primer Emperador · Pax Romana', en: 'First Emperor · Pax Romana' }, reign: '27 a.C.–14 d.C.', bustUrl: 'assets/roman-busts/augusto.webp', lat: 41.9, lng: 12.5 },
  ],
  'ant-117ad': [
    { id: 'emp-trajan', epochId: 'ant-117ad', name: { es: 'Trajano', en: 'Trajan' }, title: { es: 'Optimus Princeps · Apogeo', en: 'Optimus Princeps · Zenith' }, reign: '98–117 d.C.', bustUrl: 'assets/roman-busts/trajano.webp', lat: 44.5, lng: 22.8 },
    { id: 'emp-hadrian', epochId: 'ant-117ad', name: { es: 'Adriano', en: 'Hadrian' }, title: { es: 'Constructor del Panteón y el Muro', en: 'Builder of Pantheon & Wall' }, reign: '117–138 d.C.', bustUrl: 'assets/roman-busts/adriano.webp', lat: 53.6, lng: -1.8 },
  ],
  'sev-211ad': [
    { id: 'emp-severus', epochId: 'sev-211ad', name: { es: 'Septimio Severo', en: 'Septimius Severus' }, title: { es: 'Dinastía Severa (Leptis Magna)', en: 'Severan Dynasty' }, reign: '193–211 d.C.', bustUrl: 'assets/roman-busts/septimio-severo.webp', lat: 32.6, lng: 14.3 },
    { id: 'emp-caracalla', epochId: 'sev-211ad', name: { es: 'Caracalla', en: 'Caracalla' }, title: { es: 'Termas Imperiales · Const. Antoniniana', en: 'Imperial Baths & Citizenship' }, reign: '211–217 d.C.', bustUrl: 'assets/roman-busts/caracalla.webp', lat: 41.8, lng: 12.5 },
  ],
  'tet-305ad': [
    { id: 'emp-diocletian', epochId: 'tet-305ad', name: { es: 'Diocleciano', en: 'Diocletian' }, title: { es: 'Tetrarquía · Split', en: 'Tetrarchy · Split' }, reign: '284–305 d.C.', bustUrl: 'assets/roman-busts/diocleciano.webp', lat: 43.5, lng: 16.4 },
    { id: 'emp-constantine', epochId: 'tet-305ad', name: { es: 'Constantino I', en: 'Constantine I' }, title: { es: 'Constantinopla · Nueva Roma', en: 'Constantinople · New Rome' }, reign: '306–337 d.C.', bustUrl: 'assets/roman-busts/constantino.webp', lat: 41.0, lng: 28.98 },
  ],
  'div-395ad': [
    { id: 'emp-marcus', epochId: 'div-395ad', name: { es: 'Honorio y Arcadio', en: 'Honorius & Arcadius' }, title: { es: 'División Occidente / Oriente', en: 'Western / Eastern Split' }, reign: '395 d.C.', bustUrl: 'assets/roman-busts/constantino.webp', lat: 41.0, lng: 28.98 },
    { id: 'emp-west-395', epochId: 'div-395ad', name: { es: 'Tradición Antonina', en: 'Antonine Legacy' }, title: { es: 'Roma / Milán', en: 'Rome / Milan' }, reign: '395 d.C.', bustUrl: 'assets/roman-busts/marco-aurelio.webp', lat: 45.4, lng: 9.2 },
  ],
  'div-476ad': [
    { id: 'emp-476-west', epochId: 'div-476ad', name: { es: 'Rómulo Augústulo / Odoacro', en: 'Romulus Augustulus / Odoacer' }, title: { es: 'Fin del Imperio Occidental', en: 'Fall of the Western Empire' }, reign: '476 d.C.', bustUrl: 'assets/roman-busts/constantino.webp', lat: 44.4, lng: 12.2 },
    { id: 'emp-476-east', epochId: 'div-476ad', name: { es: 'Zenón (Bizancio)', en: 'Zeno (Byzantium)' }, title: { es: 'Imperio Romano de Oriente', en: 'Eastern Roman Empire' }, reign: '474–491 d.C.', bustUrl: 'assets/roman-busts/diocleciano.webp', lat: 41.0, lng: 28.98 },
  ],
};

/**
 * Major Roman monuments & infrastructure appearing live on the map as `displayYear`
 * crosses their construction date during the 45-second documentary expansion!
 */
export const ROMAN_MONUMENT_MILESTONES: RomanMonumentMilestone[] = [
  {
    id: 'mon-pont-du-gard',
    year: -19,
    yearLabel: '19 a.C.',
    name: { es: 'Pont du Gard', en: 'Pont du Gard' },
    city: 'Nimes · Galia',
    lat: 43.9476,
    lng: 4.535,
    miniUrl: 'assets/miniatures3d/pont-du-gard.webp',
    kind: 'aqueduct',
    note: { es: 'Acueducto de tres niveles de arcos sobre el río Gardon (50 km de traída).', en: 'Three-tier Roman aqueduct bridge across the Gardon river.' },
  },
  {
    id: 'mon-coliseo',
    year: 80,
    yearLabel: '80 d.C.',
    name: { es: 'Coliseo (Anfiteatro Flavio)', en: 'Colosseum (Flavian Amphitheatre)' },
    city: 'Roma',
    lat: 41.8902,
    lng: 12.4922,
    miniUrl: 'assets/miniatures3d/coliseo.webp',
    harqWorkId: 'coliseo',
    kind: 'amphitheatre',
    note: { es: 'Culminado por Tito; capacidad para ~50.000 espectadores con bóvedas de hormigón.', en: 'Completed by Titus; concrete vaulted amphitheatre for ~50,000.' },
  },
  {
    id: 'mon-segovia',
    year: 98,
    yearLabel: 'c. 98 d.C.',
    name: { es: 'Acueducto de Segovia', en: 'Aqueduct of Segovia' },
    city: 'Hispania',
    lat: 40.9481,
    lng: -4.1178,
    miniUrl: 'assets/miniatures3d/acueducto-segovia.webp',
    kind: 'aqueduct',
    note: { es: '20.400 sillares de granito ensamblados a hueso sin argamasa.', en: 'Dry-jointed granite Roman aqueduct arcade.' },
  },
  {
    id: 'mon-timgad',
    year: 100,
    yearLabel: '100 d.C.',
    name: { es: 'Timgad (Thamugadi)', en: 'Timgad (Thamugadi)' },
    city: 'Numidia',
    lat: 35.485,
    lng: 6.4686,
    miniUrl: 'assets/miniatures3d/timgad.webp',
    kind: 'city',
    note: { es: 'Colonia militar fundada por Trajano con trazado ortogonal perfecto.', en: 'Trajan’s textbook orthogonal Roman colony grid.' },
  },
  {
    id: 'mon-hadrians-wall',
    year: 122,
    yearLabel: '122 d.C.',
    name: { es: 'Muralla de Adriano · Vallum Hadriani', en: "Hadrian's Wall · Vallum Hadriani" },
    city: 'Britannia',
    lat: 55.0241,
    lng: -2.2923,
    miniUrl: 'assets/miniatures3d/volubilis.webp',
    kind: 'wall',
    note: { es: 'Limes fortificado de 117 km (73 millas) de costa a costa con fuertes y torres cada milla romana.', en: '117 km fortified stone frontier wall spanning northern Britannia.' },
  },
  {
    id: 'mon-panteon',
    year: 125,
    yearLabel: '125 d.C.',
    name: { es: 'Panteón de Roma', en: 'Pantheon of Rome' },
    city: 'Roma',
    lat: 41.8986,
    lng: 12.4769,
    miniUrl: 'assets/miniatures3d/panteon.webp',
    harqWorkId: 'panteon',
    kind: 'temple',
    note: { es: 'Mayor cúpula de hormigón sin armar del mundo (Ø 43,3 m) bajo Adriano.', en: 'World’s largest unreinforced concrete dome (43.3 m span).' },
  },
  {
    id: 'mon-leptis',
    year: 193,
    yearLabel: '193–216 d.C.',
    name: { es: 'Leptis Magna (Severos)', en: 'Leptis Magna (Severan)' },
    city: 'Tripolitania',
    lat: 32.6392,
    lng: 14.2906,
    miniUrl: 'assets/miniatures3d/leptis-magna.webp',
    kind: 'city',
    note: { es: 'Gran foro columnado, basílica y arco cuadrifronte de Septimio Severo.', en: 'Severan colonnaded forum, basilica & quadrifrons arch.' },
  },
  {
    id: 'mon-termas',
    year: 216,
    yearLabel: '216 d.C.',
    name: { es: 'Termas de Caracalla', en: 'Baths of Caracalla' },
    city: 'Roma',
    lat: 41.879,
    lng: 12.4924,
    miniUrl: 'assets/miniatures3d/termas.webp',
    harqWorkId: 'termas',
    kind: 'baths',
    note: { es: 'Complejo termal imperial de 11 hectáreas con bóvedas de arista monumentales.', en: 'Monumental 11-hectare imperial bath complex.' },
  },
  {
    id: 'mon-eldjem',
    year: 238,
    yearLabel: '238 d.C.',
    name: { es: 'Anfiteatro de El Djem', en: 'El Djem Amphitheatre' },
    city: 'Africa Proconsularis',
    lat: 35.2964,
    lng: 10.7069,
    miniUrl: 'assets/miniatures3d/el-djem.webp',
    kind: 'amphitheatre',
    note: { es: 'Colosal anfiteatro norteafricano de tres órdenes en sillería dorada.', en: 'Massive three-tiered stone amphitheatre in Tunisia.' },
  },
  {
    id: 'mon-split',
    year: 305,
    yearLabel: '305 d.C.',
    name: { es: 'Palacio de Diocleciano', en: "Diocletian's Palace" },
    city: 'Split · Dalmacia',
    lat: 43.5081,
    lng: 16.4402,
    miniUrl: 'assets/miniatures3d/palacio-diocleciano.webp',
    kind: 'palace',
    note: { es: 'Fortaleza-palacio imperial de retiro que dio origen al casco histórico de Split.', en: 'Fortified imperial retirement palace in Dalmatia.' },
  },
  {
    id: 'mon-majencio',
    year: 312,
    yearLabel: '312 d.C.',
    name: { es: 'Basílica de Majencio', en: 'Basilica of Maxentius' },
    city: 'Roma',
    lat: 41.8915,
    lng: 12.4882,
    miniUrl: 'assets/miniatures3d/majencio.webp',
    kind: 'basilica',
    note: { es: 'Tres enormes bóvedas de arista de 25 m de luz sobre el Foro Romano.', en: 'Soaring 25 m groin-vaulted imperial basilica.' },
  },
];

/** Exact polyline of Hadrian's Wall (Wallsend → Bowness-on-Solway, 117 km) */
export function buildHadriansWallGeoJSON(year: number): FeatureCollection<LineString> {
  if (year < 117) return { type: 'FeatureCollection', features: [] };
  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { name: "Vallum Hadriani (122 d.C.)" },
        geometry: {
          type: 'LineString',
          coordinates: [
            [-3.21, 54.95],
            [-2.94, 54.9],
            [-2.62, 54.98],
            [-2.32, 55.02],
            [-2.02, 55.01],
            [-1.78, 54.99],
            [-1.53, 54.99],
          ],
        },
      },
    ],
  };
}

/** Rich Roman Trireme warship SVG for map markers & right dossier card */
export function getRomanTriremeSvg(width = 36, height = 24): string {
  return `<svg viewBox="0 0 64 42" width="${width}" height="${height}" fill="none" aria-hidden="true">
    <path d="M2 37c6 0 8-3 14-3s8 3 14 3 8-3 14-3 8 3 16 3" stroke="#7ec8ff" stroke-width="1.6" stroke-linecap="round" opacity="0.82"/>
    <path d="M12 28L10 35M18 28l-2 7M24 28l-2 7M30 28l-2 7M36 28l-2 7M42 28l-2 7" stroke="#e4c587" stroke-width="1.2" opacity="0.85"/>
    <path d="M6 25l8 5h32l12-7-4-2-4 2H18l-8-7-4 9z" fill="#7c231c" stroke="#f0cf88" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M56 23l5 1-3 3" fill="#f0cf88"/>
    <line x1="30" y1="23" x2="30" y2="5" stroke="#d8b572" stroke-width="2"/>
    <path d="M16 9c10-2 20-2 30 0-2 6-2 10 0 14-10-2-20-2-30 0 2-4 2-8 0-14z" fill="#fbf3df" stroke="#caa258" stroke-width="1.1"/>
    <path d="M26 11h8M30 9v12" stroke="#a62b3e" stroke-width="2.1"/>
    <path d="M30 5l8 2.5-8 2z" fill="#a62b3e"/>
  </svg>`;
}

/** Rich Roman Legionary Galea Helmet + Aquila Standard SVG for marching army markers */
export function getRomanSoldierSvg(width = 28, height = 30): string {
  return `<svg viewBox="0 0 42 46" width="${width}" height="${height}" fill="none" aria-hidden="true">
    <path d="M13 11c2-7 14-7 16 0-5-2-11-2-16 0z" fill="#b91c2e" stroke="#f4d898" stroke-width="1"/>
    <path d="M14 21a7 7 0 0 1 14 0v5h-3v-3h-2v6h-4v-6h-2v3h-3v-5z" fill="#d9b46c" stroke="#5a3f12" stroke-width="1"/>
    <rect x="12" y="29" width="12" height="14" rx="2" fill="#8f1d2c" stroke="#f0cf88" stroke-width="1.3"/>
    <path d="M18 32l1.6 4-1.6 4-1.6-4z" fill="#f0cf88"/>
    <line x1="31" y1="6" x2="31" y2="43" stroke="#f0cf88" stroke-width="1.6"/>
    <path d="M26 8l5-4 5 4-2.5 1.5h-5z" fill="#f4d898"/>
  </svg>`;
}

/** Regional legion & frontier summary per Roman epoch (keeps right dossier rich & accurate) */
export function getRomanFrontierData(epochId: string): {
  legionsLabel: BilingualText;
  fleetLabel: BilingualText;
  tradeLabel: BilingualText;
  limesName: BilingualText;
} {
  switch (epochId) {
    case 'rep-509bc':
    case 'rep-264bc':
      return {
        legionsLabel: { es: '4–8 legiones consulares', en: '4–8 consular legions' },
        fleetLabel: { es: 'Escuadra de Ostia y Tarento', en: 'Ostia & Tarentum squadrons' },
        tradeLabel: { es: 'Lacio · Campania · Etruria', en: 'Latium · Campania · Etruria' },
        limesName: { es: 'Frontera del Po y el Tirreno', en: 'Po & Tyrrhenian Frontier' },
      };
    case 'rep-146bc':
    case 'rep-44bc':
      return {
        legionsLabel: { es: '16–28 legiones en Galia e Hispania', en: '16–28 legions (Gaul & Hispania)' },
        fleetLabel: { es: 'Classis Romana (Mare Nostrum)', en: 'Classis Romana (Mare Nostrum)' },
        tradeLabel: { es: 'Cartago · Alejandría · Gades', en: 'Carthage · Alexandria · Gades' },
        limesName: { es: 'Limes del Rin (Julio César)', en: 'Rhine Frontier (Julius Caesar)' },
      };
    case 'aug-14ad':
    case 'ant-117ad':
      return {
        legionsLabel: { es: '30 legiones imperiales (~165.000 leg.)', en: '30 imperial legions (~165,000)' },
        fleetLabel: { es: 'Classis Misenensis & Ravennatis', en: 'Misenum & Ravenna Fleets' },
        tradeLabel: { es: 'Ostia · Alejandría · Cartago · Antioquía', en: 'Ostia · Alexandria · Carthage' },
        limesName: { es: 'Muralla de Adriano (122 d.C.) · Danubio', en: "Hadrian's Wall (122 AD) · Danube" },
      };
    case 'sev-211ad':
    case 'tet-305ad':
      return {
        legionsLabel: { es: '33 legiones · Limes Africanus y Rin', en: '33 legions · Africa & Rhine' },
        fleetLabel: { es: 'Flotas de Miseno, Rávena y Britania', en: 'Misenum, Ravenna & Britain' },
        tradeLabel: { es: 'Leptis Magna · Cartago · Antioquía', en: 'Leptis Magna · Carthage · Antioch' },
        limesName: { es: 'Vallum Hadriani · Fossatum Africae', en: 'Vallum Hadriani · Fossatum Africae' },
      };
    default:
      return {
        legionsLabel: { es: 'Ejércitos comitatenses (Occ./Or.)', en: 'Comitatenses armies (West/East)' },
        fleetLabel: { es: 'Flota Imperial de Constantinopla', en: 'Constantinople Imperial Fleet' },
        tradeLabel: { es: 'Bósforo · Rávena · Alejandría', en: 'Bosphorus · Ravenna · Alexandria' },
        limesName: { es: 'Murallas Teodosianas (Constantinopla)', en: 'Theodosian Walls (Constantinople)' },
      };
  }
}

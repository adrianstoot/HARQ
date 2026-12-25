import type { BilingualText } from '@/types/harq';
import type { HistoricalWorldId } from './moroccoWorld';

export interface TacticalBattle {
  id: string;
  worldId: HistoricalWorldId;
  minYear: number;
  maxYear: number;
  lat: number;
  lng: number;
  yearLabel: string;
  kind: 'land' | 'naval' | 'siege';
  name: BilingualText;
  belligerents: BilingualText;
  commanders: BilingualText;
  outcome: BilingualText;
  summary: BilingualText;
}

export interface TacticalUnitRoute {
  id: string;
  worldId: HistoricalWorldId;
  minYear: number;
  maxYear: number;
  kind: 'fleet' | 'army';
  label: BilingualText;
  color: string;
  coords: [number, number][];
}

export const TACTICAL_BATTLES: TacticalBattle[] = [
  // ═══ ROMA ═══
  {
    id: 'bat-zama',
    worldId: 'roma',
    minYear: -264,
    maxYear: -100,
    lat: 36.02,
    lng: 9.45,
    yearLabel: '202 a.C.',
    kind: 'land',
    name: { es: 'Batalla de Zama', en: 'Battle of Zama' },
    belligerents: { es: 'República Romana vs. Cartago', en: 'Roman Republic vs. Carthage' },
    commanders: { es: 'Escipión el Africano vs. Aníbal Barca', en: 'Scipio Africanus vs. Hannibal Barca' },
    outcome: { es: 'Victoria decisiva romana · Fin de la II Guerra Púnica', en: 'Decisive Roman victory · End of 2nd Punic War' },
    summary: { es: 'Aniquiló la hegemonía cartaginesa en el Mediterráneo occidental y abrió a Roma las puertas de Hispania y África.', en: 'Broke Carthaginian power in the Western Mediterranean, opening Hispania and Africa to Rome.' },
  },
  {
    id: 'bat-alesia',
    worldId: 'roma',
    minYear: -60,
    maxYear: 40,
    lat: 47.53,
    lng: 4.5,
    yearLabel: '52 a.C.',
    kind: 'siege',
    name: { es: 'Asedio de Alesia', en: 'Siege of Alesia' },
    belligerents: { es: 'Legiones de Julio César vs. Confederación Gala', en: 'Caesar’s Legions vs. Gallic Coalition' },
    commanders: { es: 'Julio César vs. Vercingétorix', en: 'Julius Caesar vs. Vercingetorix' },
    outcome: { es: 'Victoria romana · Anexión definitiva de la Galia', en: 'Roman victory · Full conquest of Gaul' },
    summary: { es: 'Obra maestra de ingeniería militar romana: doble anillo de circunvalación y contravalación de 38 km con torres y empalizadas.', en: 'Masterwork of Roman military engineering: twin circumvallation and contravallation fortifications.' },
  },
  {
    id: 'bat-actium',
    worldId: 'roma',
    minYear: -44,
    maxYear: 70,
    lat: 38.95,
    lng: 20.75,
    yearLabel: '31 a.C.',
    kind: 'naval',
    name: { es: 'Batalla Naval de Accio', en: 'Naval Battle of Actium' },
    belligerents: { es: 'Flota de Octavio (Agripa) vs. Marco Antonio y Cleopatra', en: 'Octavian & Agrippa vs. Mark Antony & Cleopatra' },
    commanders: { es: 'Marco Vipsanio Agripa vs. Marco Antonio', en: 'Marcus Agrippa vs. Mark Antony' },
    outcome: { es: 'Nacimiento del Principado de Augusto · Anexión de Egipto', en: 'Birth of Augustus’s Principate · Annexation of Egypt' },
    summary: { es: 'Más de 500 galeras decidieron el fin de la República e inauguraron la Pax Romana y el programa monumental de Augusto.', en: 'Over 500 warships ended the Republic and ushered in the Pax Romana.' },
  },
  {
    id: 'bat-sarmizegetusa',
    worldId: 'roma',
    minYear: 95,
    maxYear: 220,
    lat: 45.62,
    lng: 23.31,
    yearLabel: '106 d.C.',
    kind: 'siege',
    name: { es: 'Conquista de Dacia · Sarmizegetusa', en: 'Conquest of Dacia · Sarmizegetusa' },
    belligerents: { es: 'Imperio Romano vs. Reino Dacio', en: 'Roman Empire vs. Dacian Kingdom' },
    commanders: { es: 'Emperador Trajano vs. Decébalo', en: 'Emperor Trajan vs. Decebalus' },
    outcome: { es: 'Máxima expansión europea · Oro dacio financia el Foro de Trajano', en: 'European zenith · Dacian gold funds Trajan’s Forum' },
    summary: { es: 'Apolodoro de Damasco tendió el puente de piedra sobre el Danubio; la campaña quedó esculpida en la Columna de Trajano.', en: 'Apollodorus bridged the Danube; the campaign was immortalized on Trajan’s Column.' },
  },
  {
    id: 'bat-adrianople',
    worldId: 'roma',
    minYear: 350,
    maxYear: 480,
    lat: 41.67,
    lng: 26.55,
    yearLabel: '378 d.C.',
    kind: 'land',
    name: { es: 'Batalla de Adrianópolis', en: 'Battle of Adrianople' },
    belligerents: { es: 'Imperio Romano de Oriente vs. Godos', en: 'Eastern Roman Empire vs. Goths' },
    commanders: { es: 'Emperador Valente vs. Fritigerno', en: 'Emperor Valens vs. Fritigern' },
    outcome: { es: 'Derrota imperial · Ruptura definitiva del Limes del Danubio', en: 'Imperial defeat · Collapse of the Danube Limes' },
    summary: { es: 'La caballería pesada goda destrozó las legiones orientales, acelerando las migraciones y la división de 395 d.C.', en: 'Gothic heavy cavalry shattered Eastern legions, accelerating the 395 AD Empire split.' },
  },

  // ═══ MARRUECOS ═══
  {
    id: 'bat-sagrajas',
    worldId: 'marruecos',
    minYear: 1054,
    maxYear: 1150,
    lat: 38.92,
    lng: -6.9,
    yearLabel: '1086',
    kind: 'land',
    name: { es: 'Batalla de Sagrajas (Zallaqa)', en: 'Battle of Sagrajas (Zallaqa)' },
    belligerents: { es: 'Imperio Almorávide vs. Reino de León y Castilla', en: 'Almoravid Empire vs. León-Castile' },
    commanders: { es: 'Yusuf ibn Tasufin vs. Alfonso VI', en: 'Yusuf ibn Tashfin vs. Alfonso VI' },
    outcome: { es: 'Victoria almorávide · Unión del Magreb y al-Ándalus', en: 'Almoravid victory · Maghreb–Al-Andalus union' },
    summary: { es: 'El ejército almorávide cruzó el Estrecho desde Marruecos y frenó el avance castellano tras la caída de Toledo.', en: 'Almoravid forces crossed Gibraltar and halted Castilian expansion after Toledo’s fall.' },
  },
  {
    id: 'bat-alarcos',
    worldId: 'marruecos',
    minYear: 1147,
    maxYear: 1269,
    lat: 38.96,
    lng: -4.02,
    yearLabel: '1195',
    kind: 'land',
    name: { es: 'Batalla de Alarcos', en: 'Battle of Alarcos' },
    belligerents: { es: 'Califato Almohade vs. Reino de Castilla', en: 'Almohad Caliphate vs. Castile' },
    commanders: { es: 'Yaqub al-Mansur vs. Alfonso VIII', en: 'Yaqub al-Mansur vs. Alfonso VIII' },
    outcome: { es: 'Victoria almohade · Auge monumental de Rabat, Sevilla y Marrakech', en: 'Almohad victory · Peak building era of Rabat, Seville & Marrakech' },
    summary: { es: 'El triunfo impulsó el colosal proyecto de Ribat al-Fath (Torre Hassan) y la culminación de la Giralda y la Kutubiyya.', en: 'Victory funded the colossal Ribat al-Fath (Hassan Tower), Giralda, and Koutoubia.' },
  },
  {
    id: 'bat-alcazarquivir',
    worldId: 'marruecos',
    minYear: 1550,
    maxYear: 1660,
    lat: 35.01,
    lng: -5.9,
    yearLabel: '1578',
    kind: 'land',
    name: { es: 'Batalla de los Tres Reyes (Wadi al-Makhazin)', en: 'Battle of the Three Kings (Alcácer Quibir)' },
    belligerents: { es: 'Sultanato Saadí de Marruecos vs. Reino de Portugal', en: 'Saadian Morocco vs. Kingdom of Portugal' },
    commanders: { es: 'Abd al-Malik & Ahmad al-Mansur vs. Rey Sebastián I', en: 'Abd al-Malik & al-Mansur vs. King Sebastian I' },
    outcome: { es: 'Victoria saadí · Edad de Oro de Marrakech y el Palacio El Badi', en: 'Saadian triumph · Golden Age of Marrakech & El Badi Palace' },
    summary: { es: 'Aseguró la soberanía marroquí frente a Europa y propició la expedición transahariana hasta Tombuctú (1591).', en: 'Secured Moroccan sovereignty and inaugurated Ahmad al-Mansur’s golden era.' },
  },

  // ═══ ESPAÑA ═══
  {
    id: 'bat-granada',
    worldId: 'espana',
    minYear: 1470,
    maxYear: 1530,
    lat: 37.17,
    lng: -3.59,
    yearLabel: '1492',
    kind: 'siege',
    name: { es: 'Toma de Granada', en: 'Surrender of Granada' },
    belligerents: { es: 'Reyes Católicos vs. Emirato Nazarí', en: 'Catholic Monarchs vs. Nasrid Emirate' },
    commanders: { es: 'Isabel I y Fernando II vs. Boabdil', en: 'Isabella & Ferdinand vs. Boabdil' },
    outcome: { es: 'Fin de la Reconquista · Inicio de la proyección atlántica', en: 'End of Reconquista · Launch of Atlantic voyages' },
    summary: { es: 'La capitulación de la Alhambra en enero de 1492 precedió en pocos meses a la primera expedición de Cristóbal Colón.', en: 'The January 1492 capitulation preceded Columbus’s Atlantic voyage by months.' },
  },
  {
    id: 'bat-lepanto',
    worldId: 'espana',
    minYear: 1550,
    maxYear: 1650,
    lat: 38.2,
    lng: 21.3,
    yearLabel: '1571',
    kind: 'naval',
    name: { es: 'Batalla Naval de Lepanto', en: 'Naval Battle of Lepanto' },
    belligerents: { es: 'Liga Santa (Monarquía Hispánica) vs. Imperio Otomano', en: 'Holy League (Spain/Venice) vs. Ottoman Empire' },
    commanders: { es: 'Don Juan de Austria vs. Alí Pachá', en: 'John of Austria vs. Ali Pasha' },
    outcome: { es: 'Victoria naval hispánica · Equilibrio en el Mediterráneo', en: 'Holy League naval victory · Mediterranean balance' },
    summary: { es: 'La mayor batalla de galeras de la Edad Moderna detuvo la expansión naval otomana hacia el Mediterráneo occidental.', en: 'Largest galley battle of the early modern era, halting Ottoman naval advance west.' },
  },
  {
    id: 'bat-tenochtitlan',
    worldId: 'espana',
    minYear: 1515,
    maxYear: 1600,
    lat: 19.43,
    lng: -99.13,
    yearLabel: '1521',
    kind: 'siege',
    name: { es: 'Sitio de Tenochtitlan', en: 'Siege of Tenochtitlan' },
    belligerents: { es: 'Expedición de Cortés + aliados tlaxcaltecas vs. Imperio Mexica', en: 'Cortés & Tlaxcalan allies vs. Aztec Empire' },
    commanders: { es: 'Hernán Cortés vs. Cuauhtémoc', en: 'Hernán Cortés vs. Cuauhtémoc' },
    outcome: { es: 'Nacimiento del Virreinato de Nueva España', en: 'Birth of the Viceroyalty of New Spain' },
    summary: { es: 'Sobre el trazado lacustre mexica se levantó la Ciudad de México virreinal, corazón del comercio entre Sevilla y Manila.', en: 'Upon the island capital rose Viceregal Mexico City, linking Seville and Manila.' },
  },

  // ═══ REINO UNIDO ═══
  {
    id: 'bat-plassey',
    worldId: 'reino-unido',
    minYear: 1707,
    maxYear: 1810,
    lat: 23.8,
    lng: 88.25,
    yearLabel: '1757',
    kind: 'land',
    name: { es: 'Batalla de Plassey', en: 'Battle of Plassey' },
    belligerents: { es: 'East India Company vs. Nawab de Bengala y Francia', en: 'East India Company vs. Nawab of Bengal & France' },
    commanders: { es: 'Robert Clive vs. Siraj ud-Daulah', en: 'Robert Clive vs. Siraj ud-Daulah' },
    outcome: { es: 'Cimiento del dominio británico en la India', en: 'Foundation of British rule in India' },
    summary: { es: 'Entregó el control fiscal y militar de la riquísima Bengala a la Compañía de las Indias Orientales.', en: 'Handed fiscal and military control of Bengal to the East India Company.' },
  },
  {
    id: 'bat-quebec',
    worldId: 'reino-unido',
    minYear: 1707,
    maxYear: 1800,
    lat: 46.8,
    lng: -71.22,
    yearLabel: '1759',
    kind: 'land',
    name: { es: 'Llanuras de Abraham · Quebec', en: 'Plains of Abraham · Quebec' },
    belligerents: { es: 'Gran Bretaña vs. Nueva Francia', en: 'Great Britain vs. New France' },
    commanders: { es: 'General James Wolfe vs. Marqués de Montcalm', en: 'Gen. James Wolfe vs. Marquis de Montcalm' },
    outcome: { es: 'Caída de Quebec · Canadá pasa a soberanía británica (1763)', en: 'Fall of Quebec · Canada ceded to Britain (1763)' },
    summary: { es: 'Operación anfibia fluvial decisiva de la Guerra de los Siete Años que selló el destino de Norteamérica.', en: 'Decisive amphibious river assault sealing British control of Canada.' },
  },
  {
    id: 'bat-trafalgar',
    worldId: 'reino-unido',
    minYear: 1788,
    maxYear: 1890,
    lat: 36.18,
    lng: -6.03,
    yearLabel: '1805',
    kind: 'naval',
    name: { es: 'Batalla Naval de Trafalgar', en: 'Naval Battle of Trafalgar' },
    belligerents: { es: 'Royal Navy vs. Flota Combinada Franco-Española', en: 'Royal Navy vs. Franco-Spanish Fleet' },
    commanders: { es: 'Almirante Horatio Nelson vs. Villeneuve y Gravina', en: 'Admiral Nelson vs. Villeneuve & Gravina' },
    outcome: { es: 'Hegemonía oceánica británica durante un siglo (Pax Britannica)', en: 'A century of unchallenged Royal Navy supremacy' },
    summary: { es: 'La táctica de ruptura en dos columnas de Nelson garantizó la supremacía naval mundial del Imperio Británico.', en: 'Nelson’s two-column breakthrough ensured global British naval mastery.' },
  },

  // ═══ FRANCIA ═══
  {
    id: 'bat-austerlitz',
    worldId: 'francia',
    minYear: 1799,
    maxYear: 1850,
    lat: 49.13,
    lng: 16.76,
    yearLabel: '1805',
    kind: 'land',
    name: { es: 'Batalla de Austerlitz (Tres Emperadores)', en: 'Battle of Austerlitz' },
    belligerents: { es: 'Primer Imperio Francés vs. Rusia y Austria', en: 'First French Empire vs. Russia & Austria' },
    commanders: { es: 'Napoleón I vs. Alejandro I y Francisco II', en: 'Napoleon I vs. Tsar Alexander I & Francis II' },
    outcome: { es: 'Obra maestra táctica · Disolución del Sacro Imperio Romano Germánico', en: 'Tactical masterpiece · Dissolution of the Holy Roman Empire' },
    summary: { es: 'Napoleón atrajo al enemigo sobre los altos de Pratzen y partió en dos el ejército aliado, consolidando su dominio en Europa.', en: 'Napoleon seized Pratzen Heights, shattering the Third Coalition and reshaping Europe.' },
  },
  {
    id: 'bat-waterloo',
    worldId: 'francia',
    minYear: 1799,
    maxYear: 1850,
    lat: 50.68,
    lng: 4.41,
    yearLabel: '1815',
    kind: 'land',
    name: { es: 'Batalla de Waterloo', en: 'Battle of Waterloo' },
    belligerents: { es: 'Imperio Francés vs. Coalición Británico-Prusiana', en: 'French Empire vs. Anglo-Prussian Coalition' },
    commanders: { es: 'Napoleón I vs. Wellington y Blücher', en: 'Napoleon I vs. Wellington & Blücher' },
    outcome: { es: 'Fin definitivo del Primer Imperio Napoleónico', en: 'Final fall of the Napoleonic Empire' },
    summary: { es: 'La llegada de los prusianos de Blücher al flanco francés cerró el ciclo napoleónico e inauguró el orden del Congreso de Viena.', en: 'Blücher’s flank arrival sealed the end of Napoleonic Europe.' },
  },
  {
    id: 'bat-dienbienphu',
    worldId: 'francia',
    minYear: 1945,
    maxYear: 1975,
    lat: 21.38,
    lng: 103.02,
    yearLabel: '1954',
    kind: 'siege',
    name: { es: 'Batalla de Dien Bien Phu', en: 'Battle of Dien Bien Phu' },
    belligerents: { es: 'Unión Francesa vs. Viet Minh', en: 'French Union vs. Viet Minh' },
    commanders: { es: 'Gral. de Castries vs. Gral. Võ Nguyên Giáp', en: 'Gen. de Castries vs. Gen. Vo Nguyen Giap' },
    outcome: { es: 'Fin de la Indochina Francesa · Acuerdos de Ginebra', en: 'End of French Indochina · Geneva Accords' },
    summary: { es: 'El asedio artillero en el valle de Dien Bien Phu marcó el punto de inflexión de la descolonización francesa del siglo XX.', en: 'Decisive siege ending French colonial rule in Southeast Asia.' },
  },
];

export const TACTICAL_UNIT_ROUTES: TacticalUnitRoute[] = [
  // Roma (STRICTLY open-water naval routes — never cross land!)
  { id: 'u-rom-fleet1', worldId: 'roma', minYear: -264, maxYear: 120, kind: 'fleet', label: { es: 'Classis Romana (Flota Consular)', en: 'Classis Romana (War Fleet)' }, color: '#F59E0B', coords: [[11.8, 41.6], [11.2, 39.2], [11.1, 37.5], [10.45, 37.15]] },
  { id: 'u-rom-army1', worldId: 'roma', minYear: -60, maxYear: 150, kind: 'army', label: { es: 'Legio X · Galia y Britania', en: 'Legio X · Gaul & Britain' }, color: '#F43F5E', coords: [[12.5, 41.9], [5.4, 43.3], [4.5, 47.5], [2.3, 48.8], [-0.1, 51.5]] },
  { id: 'u-rom-fleet2', worldId: 'roma', minYear: -44, maxYear: 240, kind: 'fleet', label: { es: 'Flota Imperial · Mare Nostrum', en: 'Imperial Fleet · Mare Nostrum' }, color: '#F59E0B', coords: [[13.2, 40.6], [14.0, 39.2], [11.6, 38.4], [11.4, 37.5], [14.6, 35.4], [18.5, 36.0], [23.5, 34.0], [29.4, 31.6]] },

  // Marruecos (Atlantic → Strait of Gibraltar offshore, never touching Iberia land!)
  { id: 'u-ma-strait', worldId: 'marruecos', minYear: 1080, maxYear: 1269, kind: 'fleet', label: { es: 'Flota Almohade del Estrecho', en: 'Almohad Strait Fleet' }, color: '#34D399', coords: [[-7.3, 34.1], [-7.0, 35.4], [-5.85, 35.95], [-6.6, 36.4]] },
  { id: 'u-ma-sahara', worldId: 'marruecos', minYear: 1054, maxYear: 1890, kind: 'army', label: { es: 'Ruta Transahariana · Chinguetti y Tombuctú', en: 'Trans-Saharan Expedition' }, color: '#FBBF24', coords: [[-7.98, 31.63], [-8.2, 27.6], [-11.5, 22.8], [-12.36, 20.46], [-3.0, 16.77]] },

  // España (verified Atlantic & Mediterranean open-sea shipping corridors!)
  { id: 'u-es-flota', worldId: 'espana', minYear: 1492, maxYear: 1815, kind: 'fleet', label: { es: 'Flota de Indias', en: 'Spanish Treasure Fleet' }, color: '#F59E0B', coords: [[-7.2, 36.2], [-16.6, 27.6], [-40.0, 22.0], [-63.5, 19.6], [-72.0, 21.8], [-82.5, 23.6], [-94.8, 20.2]] },
  { id: 'u-es-galera', worldId: 'espana', minYear: 1520, maxYear: 1714, kind: 'fleet', label: { es: 'Armada Mediterránea · Lepanto', en: 'Mediterranean Armada' }, color: '#FB7185', coords: [[3.2, 41.0], [8.5, 38.0], [11.8, 37.8], [13.2, 35.5], [16.2, 36.2], [19.8, 37.8]] },
  { id: 'u-es-tercios', worldId: 'espana', minYear: 1525, maxYear: 1700, kind: 'army', label: { es: 'Camino Español · Tercios', en: 'Spanish Road · Tercios' }, color: '#EF4444', coords: [[9.2, 45.4], [7.5, 47.5], [5.8, 49.5], [4.35, 50.85]] },

  // Reino Unido (strictly open-ocean routes around Iberia, Gibraltar, Suez Canal, Sri Lanka & Malacca!)
  { id: 'u-uk-atl', worldId: 'reino-unido', minYear: 1607, maxYear: 1945, kind: 'fleet', label: { es: 'Royal Navy · Atlántico', en: 'Royal Navy · Atlantic' }, color: '#FDA4AF', coords: [[-6.5, 49.8], [-28.0, 48.0], [-48.0, 45.5], [-57.0, 43.0], [-64.0, 42.5], [-68.0, 41.0]] },
  { id: 'u-uk-india', worldId: 'reino-unido', minYear: 1608, maxYear: 1960, kind: 'fleet', label: { es: 'Royal Navy · Ruta Índica', en: 'Royal Navy · East Indies' }, color: '#FBBF24', coords: [[-5.8, 49.4], [-10.8, 41.5], [-9.8, 36.2], [-5.4, 35.95], [-1.8, 36.1], [1.5, 37.8], [6.5, 38.4], [11.4, 38.0], [14.0, 36.2], [29.5, 33.4], [32.35, 31.3], [32.56, 29.85], [32.75, 29.2], [33.8, 27.6], [38.5, 21.0], [43.4, 12.6], [56.0, 12.0], [71.0, 15.0], [79.5, 5.2], [93.5, 6.2], [98.5, 5.5], [102.0, 2.2]] },
  { id: 'u-uk-africa', worldId: 'reino-unido', minYear: 1880, maxYear: 1945, kind: 'army', label: { es: 'Eje El Cairo – El Cabo', en: 'Cairo – Cape Axis' }, color: '#FB7185', coords: [[31.2, 30.0], [32.5, 15.6], [36.8, -1.3], [18.4, -33.9]] },

  // Francia (strictly open-ocean routes!)
  { id: 'u-fr-grande', worldId: 'francia', minYear: 1799, maxYear: 1815, kind: 'army', label: { es: 'Grande Armée', en: 'Grande Armée' }, color: '#60A5FA', coords: [[2.35, 48.85], [11.6, 48.1], [16.8, 49.1], [21.0, 52.2], [37.6, 55.7]] },
  { id: 'u-fr-fleet-atl', worldId: 'francia', minYear: 1534, maxYear: 1763, kind: 'fleet', label: { es: 'Flota Real · Nueva Francia', en: 'Royal Fleet · New France' }, color: '#93C5FD', coords: [[-5.2, 48.2], [-28.0, 48.0], [-48.5, 45.2], [-59.0, 46.8], [-61.5, 48.4], [-63.2, 48.7], [-64.0, 49.6], [-66.5, 49.6]] },
  { id: 'u-fr-fleet-asia', worldId: 'francia', minYear: 1830, maxYear: 1962, kind: 'fleet', label: { es: 'Armada · Suez e Indochina', en: 'Navy · Suez & Indochina' }, color: '#38BDF8', coords: [[5.4, 42.5], [7.2, 40.5], [7.0, 38.6], [11.6, 37.8], [13.5, 35.4], [26.0, 33.8], [31.2, 32.1], [32.35, 31.3], [32.56, 29.85], [32.75, 29.2], [33.8, 27.6], [38.5, 21.0], [43.35, 12.6], [43.6, 12.0], [56.0, 12.0], [72.0, 10.0], [80.0, 5.2], [93.5, 6.2], [98.5, 5.0], [100.8, 2.8], [103.5, 1.15], [104.3, 1.2], [104.8, 1.6], [107.6, 9.2]] },
];

export function getActiveBattlesForWorldYear(worldId: HistoricalWorldId, year: number): TacticalBattle[] {
  return TACTICAL_BATTLES.filter((b) => b.worldId === worldId && year >= b.minYear && year <= b.maxYear);
}

export function getActiveUnitsForWorldYear(worldId: HistoricalWorldId, year: number): TacticalUnitRoute[] {
  return TACTICAL_UNIT_ROUTES.filter((u) => u.worldId === worldId && year >= u.minYear && year <= u.maxYear);
}

/** Interpolate [lng, lat] and heading angle along a polyline at t ∈ [0, 1] */
export function sampleRouteAt(coords: [number, number][], t01: number): { lng: number; lat: number; bearingDeg: number } {
  if (coords.length < 2) {
    return { lng: coords[0]?.[0] ?? 0, lat: coords[0]?.[1] ?? 0, bearingDeg: 0 };
  }
  const segLens: number[] = [];
  let total = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    const dx = coords[i + 1][0] - coords[i][0];
    const dy = coords[i + 1][1] - coords[i][1];
    const d = Math.hypot(dx, dy);
    segLens.push(d);
    total += d;
  }
  const target = Math.max(0, Math.min(1, t01)) * total;
  let acc = 0;
  for (let i = 0; i < segLens.length; i++) {
    const len = segLens[i] || 1e-6;
    if (acc + len >= target || i === segLens.length - 1) {
      const f = Math.max(0, Math.min(1, (target - acc) / len));
      const [x1, y1] = coords[i];
      const [x2, y2] = coords[i + 1];
      const angle = (Math.atan2(x2 - x1, y2 - y1) * 180) / Math.PI;
      return { lng: x1 + (x2 - x1) * f, lat: y1 + (y2 - y1) * f, bearingDeg: angle };
    }
    acc += len;
  }
  const last = coords[coords.length - 1];
  return { lng: last[0], lat: last[1], bearingDeg: 0 };
}

import type { BilingualText } from '@/types/harq';
import type { HistoricalWorldId } from '@/data/moroccoWorld';

export interface EmpireCapitalInfo {
  name: BilingualText;
  lat: number;
  lng: number;
  emblemKey: string;
  polityLabel?: BilingualText;
}

export interface WorldEraCityMarker {
  id: string;
  name: BilingualText;
  lat: number;
  lng: number;
  emblemKey: string;
  polity?: BilingualText;
}

/**
 * Verified historical capitals & heraldic emblem keys for every WORLD_ERA_SNAPSHOTS realm.
 * Used to render exact capital star pins and civilization flags/emblems on the Globe.
 */
export const WORLD_REALM_CAPITALS: Record<string, EmpireCapitalInfo> = {
  // 1950
  'w1950-ussr': { name: { es: 'Moscú', en: 'Moscow' }, lat: 55.7558, lng: 37.6173, emblemKey: 'ussr' },
  'w1950-usa': { name: { es: 'Washington D. C.', en: 'Washington, D.C.' }, lat: 38.9072, lng: -77.0369, emblemKey: 'usa' },
  'w1950-w-eu': { name: { es: 'París / Roma / Londres', en: 'Paris / Rome / London' }, lat: 48.8566, lng: 2.3522, emblemKey: 'w-eu' },
  'w1950-prc': { name: { es: 'Pekín', en: 'Beijing' }, lat: 39.9042, lng: 116.4074, emblemKey: 'prc' },
  'w1950-fr-af': { name: { es: 'Argel / Dakar', en: 'Algiers / Dakar' }, lat: 36.7538, lng: 3.0588, emblemKey: 'francia-mod' },
  'w1950-india': { name: { es: 'Nueva Delhi', en: 'New Delhi' }, lat: 28.6139, lng: 77.2090, emblemKey: 'india' },
  // 1900
  'w1900-uk': { name: { es: 'Londres', en: 'London' }, lat: 51.5074, lng: -0.1278, emblemKey: 'reino-unido' },
  'w1900-fr': { name: { es: 'París', en: 'Paris' }, lat: 48.8566, lng: 2.3522, emblemKey: 'francia-mod' },
  'w1900-rus': { name: { es: 'San Petersburgo', en: 'Saint Petersburg' }, lat: 59.9343, lng: 30.3351, emblemKey: 'rus' },
  'w1900-ott': { name: { es: 'Estambul', en: 'Constantinople / Istanbul' }, lat: 41.0082, lng: 28.9784, emblemKey: 'ott' },
  'w1900-qing': { name: { es: 'Pekín', en: 'Beijing' }, lat: 39.9042, lng: 116.4074, emblemKey: 'qing' },
  'w1900-ah': { name: { es: 'Viena / Berlín', en: 'Vienna / Berlin' }, lat: 48.2082, lng: 16.3738, emblemKey: 'ah' },
  // 1750
  'w1750-es': { name: { es: 'Madrid', en: 'Madrid' }, lat: 40.4168, lng: -3.7038, emblemKey: 'espana' },
  'w1750-pt': { name: { es: 'Lisboa', en: 'Lisbon' }, lat: 38.7223, lng: -9.1393, emblemKey: 'portugal' },
  'w1750-fr': { name: { es: 'París / Quebec', en: 'Paris / Quebec' }, lat: 48.8566, lng: 2.3522, emblemKey: 'francia' },
  'w1750-ott': { name: { es: 'Constantinopla', en: 'Constantinople' }, lat: 41.0082, lng: 28.9784, emblemKey: 'ott' },
  'w1750-qing': { name: { es: 'Pekín', en: 'Beijing' }, lat: 39.9042, lng: 116.4074, emblemKey: 'qing' },
  'w1750-ma': { name: { es: 'Mequinez / Marrakech', en: 'Meknes / Marrakech' }, lat: 33.8935, lng: -5.5473, emblemKey: 'marruecos' },
  // 1550
  'w1550-hab': { name: { es: 'Toledo / Valladolid', en: 'Toledo / Valladolid' }, lat: 39.8628, lng: -4.0273, emblemKey: 'espana' },
  'w1550-ott': { name: { es: 'Estambul', en: 'Istanbul' }, lat: 41.0082, lng: 28.9784, emblemKey: 'ott' },
  'w1550-saf': { name: { es: 'Qazvín / Isfahán', en: 'Qazvin / Isfahan' }, lat: 32.6546, lng: 51.6680, emblemKey: 'saf' },
  'w1550-mughal': { name: { es: 'Delhi / Agra', en: 'Delhi / Agra' }, lat: 27.1767, lng: 78.0081, emblemKey: 'mughal' },
  'w1550-ming': { name: { es: 'Pekín', en: 'Beijing' }, lat: 39.9042, lng: 116.4074, emblemKey: 'ming' },
  'w1550-saadi': { name: { es: 'Marrakech', en: 'Marrakech' }, lat: 31.6295, lng: -7.9811, emblemKey: 'marruecos' },
  // 1200
  'w1200-alm': { name: { es: 'Marrakech / Sevilla', en: 'Marrakech / Seville' }, lat: 31.6295, lng: -7.9811, emblemKey: 'marruecos' },
  'w1200-eu': { name: { es: 'París / Aquisgrán', en: 'Paris / Aachen' }, lat: 48.8566, lng: 2.3522, emblemKey: 'francia' },
  'w1200-byz': { name: { es: 'Constantinopla', en: 'Constantinople' }, lat: 41.0082, lng: 28.9784, emblemKey: 'byz' },
  'w1200-ayy': { name: { es: 'El Cairo', en: 'Cairo' }, lat: 30.0444, lng: 31.2357, emblemKey: 'ayy' },
  'w1200-song': { name: { es: 'Hangzhou', en: 'Hangzhou' }, lat: 30.2741, lng: 120.1551, emblemKey: 'song' },
  'w1200-khmer': { name: { es: 'Angkor', en: 'Angkor' }, lat: 13.4125, lng: 103.8670, emblemKey: 'khmer' },
  // 117 AD
  'w117-rom': { name: { es: 'Roma', en: 'Rome' }, lat: 41.9028, lng: 12.4964, emblemKey: 'roma', polityLabel: { es: 'Imperium Romanum', en: 'Roman Empire' } },
  'w117-par': { name: { es: 'Ctesifonte', en: 'Ctesiphon' }, lat: 33.0936, lng: 44.5806, emblemKey: 'par', polityLabel: { es: 'Imperio Parto', en: 'Parthian Empire' } },
  'w117-kush': { name: { es: 'Purushapura', en: 'Purushapura' }, lat: 34.0151, lng: 71.5249, emblemKey: 'kush', polityLabel: { es: 'Imperio Kushán', en: 'Kushan Empire' } },
  'w117-han': { name: { es: 'Luoyang', en: 'Luoyang' }, lat: 34.6197, lng: 112.4540, emblemKey: 'han', polityLabel: { es: 'Dinastía Han', en: 'Han Dynasty' } },
  // 400 BC
  'w-400-gr': { name: { es: 'Atenas', en: 'Athens' }, lat: 37.9838, lng: 23.7275, emblemKey: 'grecia', polityLabel: { es: 'Hellas · Polis', en: 'Classical Greece' } },
  'w-400-per': { name: { es: 'Persépolis', en: 'Persepolis' }, lat: 29.9352, lng: 52.8914, emblemKey: 'per', polityLabel: { es: 'Imperio Aqueménida', en: 'Achaemenid Empire' } },
  'w-400-car': { name: { es: 'Cartago', en: 'Carthage' }, lat: 36.8529, lng: 10.3233, emblemKey: 'car', polityLabel: { es: 'República Púnica', en: 'Carthage' } },
  'w-400-zh': { name: { es: 'Xianyang', en: 'Xianyang' }, lat: 34.3296, lng: 108.7090, emblemKey: 'zh', polityLabel: { es: 'Reinos Combatientes', en: 'Warring States' } },
};

/**
 * Historically documented major cities per WORLD_ERA_SNAPSHOTS ID, tagged with their era polity flag.
 * Shown ONLY when viewing that historical epoch (replacing modern capitals & flags completely).
 */
export const WORLD_ERA_CITIES: Record<string, WorldEraCityMarker[]> = {
  'y-400': [
    { id: 'c400-sparta', name: { es: 'Esparta', en: 'Sparta' }, lat: 37.0755, lng: 22.4303, emblemKey: 'grecia' },
    { id: 'c400-syracuse', name: { es: 'Siracusa', en: 'Syracuse' }, lat: 37.0755, lng: 15.2866, emblemKey: 'grecia' },
    { id: 'c400-miletus', name: { es: 'Mileto', en: 'Miletus' }, lat: 37.5306, lng: 27.2781, emblemKey: 'grecia' },
    { id: 'c400-babylon', name: { es: 'Babilonia', en: 'Babylon' }, lat: 32.5364, lng: 44.4208, emblemKey: 'per' },
    { id: 'c400-susa', name: { es: 'Susa', en: 'Susa' }, lat: 32.1892, lng: 48.2578, emblemKey: 'per' },
    { id: 'c400-memphis', name: { es: 'Menfis', en: 'Memphis' }, lat: 29.8447, lng: 31.2508, emblemKey: 'egipto' },
    { id: 'c400-thebes', name: { es: 'Tebas', en: 'Thebes' }, lat: 25.6872, lng: 32.6396, emblemKey: 'egipto' },
    { id: 'c400-tyre', name: { es: 'Tiro', en: 'Tyre' }, lat: 33.2705, lng: 35.1966, emblemKey: 'per' },
    { id: 'c400-gades', name: { es: 'Gades (Cádiz)', en: 'Gades' }, lat: 36.5298, lng: -6.2924, emblemKey: 'car' },
    { id: 'c400-linzi', name: { es: 'Linzi', en: 'Linzi' }, lat: 36.8206, lng: 118.3164, emblemKey: 'zh' },
  ],
  y117: [
    { id: 'c117-alex', name: { es: 'Alejandría', en: 'Alexandria' }, lat: 31.2001, lng: 29.9187, emblemKey: 'roma' },
    { id: 'c117-antioch', name: { es: 'Antioquía', en: 'Antioch' }, lat: 36.2021, lng: 36.1604, emblemKey: 'roma' },
    { id: 'c117-carthage', name: { es: 'Cartago', en: 'Carthage' }, lat: 36.8529, lng: 10.3233, emblemKey: 'roma' },
    { id: 'c117-ephesus', name: { es: 'Éfeso', en: 'Ephesus' }, lat: 37.9411, lng: 27.3419, emblemKey: 'roma' },
    { id: 'c117-athens', name: { es: 'Atenas', en: 'Athens' }, lat: 37.9838, lng: 23.7275, emblemKey: 'roma' },
    { id: 'c117-lugdunum', name: { es: 'Lugdunum', en: 'Lugdunum' }, lat: 45.764, lng: 4.8357, emblemKey: 'roma' },
    { id: 'c117-tarraco', name: { es: 'Tarraco', en: 'Tarraco' }, lat: 41.1189, lng: 1.2445, emblemKey: 'roma' },
    { id: 'c117-emerita', name: { es: 'Emerita Augusta', en: 'Emerita Augusta' }, lat: 38.9161, lng: -6.3437, emblemKey: 'roma' },
    { id: 'c117-londinium', name: { es: 'Londinium', en: 'Londinium' }, lat: 51.5074, lng: -0.1278, emblemKey: 'roma' },
    { id: 'c117-volubilis', name: { es: 'Volubilis', en: 'Volubilis' }, lat: 34.0729, lng: -5.5542, emblemKey: 'roma' },
    { id: 'c117-leptis', name: { es: 'Leptis Magna', en: 'Leptis Magna' }, lat: 32.6378, lng: 14.2906, emblemKey: 'roma' },
    { id: 'c117-petra', name: { es: 'Petra', en: 'Petra' }, lat: 30.3285, lng: 35.4444, emblemKey: 'roma' },
    { id: 'c117-ecbatana', name: { es: 'Ecbatana', en: 'Ecbatana' }, lat: 34.8065, lng: 48.5162, emblemKey: 'par' },
    { id: 'c117-changan', name: { es: 'Chang’an', en: 'Chang’an' }, lat: 34.3416, lng: 108.9398, emblemKey: 'han' },
  ],
  y1200: [
    { id: 'c1200-sev', name: { es: 'Sevilla (Ishbiliya)', en: 'Seville' }, lat: 37.3891, lng: -5.9845, emblemKey: 'almohad' },
    { id: 'c1200-rabat', name: { es: 'Rabat', en: 'Rabat' }, lat: 34.0209, lng: -6.8416, emblemKey: 'almohad' },
    { id: 'c1200-fez', name: { es: 'Fez', en: 'Fez' }, lat: 34.0331, lng: -5.0003, emblemKey: 'almohad' },
    { id: 'c1200-cord', name: { es: 'Córdoba', en: 'Córdoba' }, lat: 37.8882, lng: -4.7794, emblemKey: 'almohad' },
    { id: 'c1200-dam', name: { es: 'Damasco', en: 'Damascus' }, lat: 33.5138, lng: 36.2765, emblemKey: 'ayy' },
    { id: 'c1200-jer', name: { es: 'Jerusalén', en: 'Jerusalem' }, lat: 31.7683, lng: 35.2137, emblemKey: 'ayy' },
    { id: 'c1200-aachen', name: { es: 'Aquisgrán', en: 'Aachen' }, lat: 50.7753, lng: 6.0839, emblemKey: 'francia' },
    { id: 'c1200-venice', name: { es: 'Venecia', en: 'Venice' }, lat: 45.4408, lng: 12.3155, emblemKey: 'byz' },
    { id: 'c1200-chartres', name: { es: 'Chartres', en: 'Chartres' }, lat: 48.4469, lng: 1.4892, emblemKey: 'francia' },
    { id: 'c1200-baghdad', name: { es: 'Bagdad', en: 'Baghdad' }, lat: 33.3152, lng: 44.3661, emblemKey: 'ayy' },
  ],
  y1550: [
    { id: 'c1550-rome', name: { es: 'Roma (Estados Pontificios)', en: 'Rome' }, lat: 41.9028, lng: 12.4964, emblemKey: 'roma' },
    { id: 'c1550-florence', name: { es: 'Florencia', en: 'Florence' }, lat: 43.7696, lng: 11.2558, emblemKey: 'roma' },
    { id: 'c1550-venice', name: { es: 'Venecia', en: 'Venice' }, lat: 45.4408, lng: 12.3155, emblemKey: 'espana' },
    { id: 'c1550-sev', name: { es: 'Sevilla', en: 'Seville' }, lat: 37.3891, lng: -5.9845, emblemKey: 'espana' },
    { id: 'c1550-fez', name: { es: 'Fez', en: 'Fez' }, lat: 34.0331, lng: -5.0003, emblemKey: 'saadi' },
    { id: 'c1550-edirne', name: { es: 'Edirne', en: 'Edirne' }, lat: 41.6772, lng: 26.5557, emblemKey: 'ott' },
    { id: 'c1550-isfahan', name: { es: 'Isfahán', en: 'Isfahan' }, lat: 32.6546, lng: 51.668, emblemKey: 'saf' },
    { id: 'c1550-agra', name: { es: 'Agra', en: 'Agra' }, lat: 27.1767, lng: 78.0081, emblemKey: 'mughal' },
    { id: 'c1550-nanjing', name: { es: 'Nankín', en: 'Nanjing' }, lat: 32.0603, lng: 118.7969, emblemKey: 'ming' },
  ],
  y1750: [
    { id: 'c1750-versailles', name: { es: 'Versalles', en: 'Versailles' }, lat: 48.8014, lng: 2.1301, emblemKey: 'francia' },
    { id: 'c1750-mex', name: { es: 'México (Nueva España)', en: 'Mexico City' }, lat: 19.4326, lng: -99.1332, emblemKey: 'espana' },
    { id: 'c1750-lima', name: { es: 'Lima (Virreinato del Perú)', en: 'Lima' }, lat: -12.0464, lng: -77.0428, emblemKey: 'espana' },
    { id: 'c1750-marr', name: { es: 'Marrakech', en: 'Marrakech' }, lat: 31.6295, lng: -7.9811, emblemKey: 'marruecos' },
    { id: 'c1750-cairo', name: { es: 'El Cairo', en: 'Cairo' }, lat: 30.0444, lng: 31.2357, emblemKey: 'ott' },
    { id: 'c1750-bahia', name: { es: 'Bahía', en: 'Salvador da Bahia' }, lat: -12.9714, lng: -38.5014, emblemKey: 'portugal' },
    { id: 'c1750-quebec', name: { es: 'Quebec', en: 'Quebec' }, lat: 46.8139, lng: -71.208, emblemKey: 'francia' },
  ],
  y1900: [
    { id: 'c1900-calcutta', name: { es: 'Calcuta (Raj)', en: 'Calcutta' }, lat: 22.5726, lng: 88.3639, emblemKey: 'reino-unido' },
    { id: 'c1900-algiers', name: { es: 'Argel', en: 'Algiers' }, lat: 36.7538, lng: 3.0588, emblemKey: 'francia-mod' },
    { id: 'c1900-bcn', name: { es: 'Barcelona', en: 'Barcelona' }, lat: 41.3874, lng: 2.1686, emblemKey: 'espana' },
    { id: 'c1900-moscow', name: { es: 'Moscú', en: 'Moscow' }, lat: 55.7558, lng: 37.6173, emblemKey: 'rus' },
    { id: 'c1900-berlin', name: { es: 'Berlín', en: 'Berlin' }, lat: 52.52, lng: 13.405, emblemKey: 'ah' },
    { id: 'c1900-cairo', name: { es: 'El Cairo', en: 'Cairo' }, lat: 30.0444, lng: 31.2357, emblemKey: 'reino-unido' },
  ],
  y1950: [
    { id: 'c1950-berlin', name: { es: 'Berlín', en: 'Berlin' }, lat: 52.52, lng: 13.405, emblemKey: 'w-eu' },
    { id: 'c1950-leningrad', name: { es: 'Leningrado', en: 'Leningrad' }, lat: 59.9343, lng: 30.3351, emblemKey: 'ussr' },
    { id: 'c1950-nyc', name: { es: 'Nueva York', en: 'New York' }, lat: 40.7128, lng: -74.006, emblemKey: 'usa' },
    { id: 'c1950-chandigarh', name: { es: 'Chandigarh', en: 'Chandigarh' }, lat: 30.7333, lng: 76.7794, emblemKey: 'india' },
    { id: 'c1950-shanghai', name: { es: 'Shanghái', en: 'Shanghai' }, lat: 31.2304, lng: 121.4737, emblemKey: 'prc' },
  ],
};

/**
 * Primary capital marker for each of the 9 HISTORICAL_WORLDS, adapting by year when historical capitals moved.
 */
export function getHistoricalWorldCapital(worldId: HistoricalWorldId, year: number): EmpireCapitalInfo {
  switch (worldId) {
    case 'roma':
      if (year >= 402) return { name: { es: 'Rávena (Occ.) · Constantinopla (Or.)', en: 'Ravenna / Constantinople' }, lat: 44.4184, lng: 12.2035, emblemKey: 'roma' };
      if (year >= 330) return { name: { es: 'Constantinopla / Roma', en: 'Constantinople / Rome' }, lat: 41.0082, lng: 28.9784, emblemKey: 'byz' };
      return { name: { es: 'Roma', en: 'Rome' }, lat: 41.9028, lng: 12.4964, emblemKey: 'roma' };
    case 'marruecos':
      if (year < 1070) return { name: { es: 'Fez', en: 'Fez' }, lat: 34.0331, lng: -5.0003, emblemKey: 'marruecos' };
      if (year < 1269) return { name: { es: 'Marrakech', en: 'Marrakech' }, lat: 31.6295, lng: -7.9811, emblemKey: 'marruecos' };
      if (year < 1549) return { name: { es: 'Fez', en: 'Fez' }, lat: 34.0331, lng: -5.0003, emblemKey: 'marruecos' };
      if (year < 1672) return { name: { es: 'Marrakech', en: 'Marrakech' }, lat: 31.6295, lng: -7.9811, emblemKey: 'marruecos' };
      if (year < 1727) return { name: { es: 'Mequinez', en: 'Meknes' }, lat: 33.8935, lng: -5.5473, emblemKey: 'marruecos' };
      return { name: { es: 'Rabat', en: 'Rabat' }, lat: 34.0209, lng: -6.8416, emblemKey: 'marruecos' };
    case 'espana':
      if (year < 711) return { name: { es: 'Toledo', en: 'Toledo' }, lat: 39.8628, lng: -4.0273, emblemKey: 'espana' };
      if (year < 1031) return { name: { es: 'Córdoba', en: 'Córdoba' }, lat: 37.8882, lng: -4.7794, emblemKey: 'al-andalus' };
      if (year < 1561) return { name: { es: 'Toledo', en: 'Toledo' }, lat: 39.8628, lng: -4.0273, emblemKey: 'espana' };
      return { name: { es: 'Madrid', en: 'Madrid' }, lat: 40.4168, lng: -3.7038, emblemKey: 'espana' };
    case 'reino-unido':
      return { name: { es: 'Londres', en: 'London' }, lat: 51.5074, lng: -0.1278, emblemKey: 'reino-unido' };
    case 'francia':
      return { name: { es: 'París', en: 'Paris' }, lat: 48.8566, lng: 2.3522, emblemKey: year >= 1792 ? 'francia-mod' : 'francia' };
    case 'grecia':
      if (year <= -336) return { name: { es: 'Atenas', en: 'Athens' }, lat: 37.9838, lng: 23.7275, emblemKey: 'grecia' };
      return { name: { es: 'Pella / Alejandría', en: 'Pella / Alexandria' }, lat: 40.7600, lng: 22.5250, emblemKey: 'grecia' };
    case 'egipto':
      if (year < -1550) return { name: { es: 'Menfis', en: 'Memphis' }, lat: 29.8447, lng: 31.2508, emblemKey: 'egipto' };
      if (year < -332) return { name: { es: 'Tebas (Luxor)', en: 'Thebes (Luxor)' }, lat: 25.6872, lng: 32.6396, emblemKey: 'egipto' };
      return { name: { es: 'Alejandría', en: 'Alexandria' }, lat: 31.2001, lng: 29.9187, emblemKey: 'egipto' };
    case 'al-andalus':
      if (year < 1238) return { name: { es: 'Córdoba', en: 'Córdoba' }, lat: 37.8882, lng: -4.7794, emblemKey: 'al-andalus' };
      return { name: { es: 'Granada', en: 'Granada' }, lat: 37.1773, lng: -3.5986, emblemKey: 'al-andalus' };
    case 'portugal':
      return { name: { es: 'Lisboa', en: 'Lisbon' }, lat: 38.7223, lng: -9.1393, emblemKey: 'portugal' };
    case 'otomano':
      if (year < 1369) return { name: { es: 'Bursa', en: 'Bursa' }, lat: 40.1885, lng: 29.061, emblemKey: 'ott' };
      if (year < 1453) return { name: { es: 'Edirne', en: 'Edirne' }, lat: 41.6772, lng: 26.5557, emblemKey: 'ott' };
      return { name: { es: 'Estambul', en: 'Istanbul' }, lat: 41.0082, lng: 28.9784, emblemKey: 'ott' };
  }
}

/**
 * Pure local inline SVG heraldic flags & emblems (22x15 px). Zero external image requests.
 */
export function getEmpireFlagSvg(key: string, width = 20, height = 14): string {
  const wrap = (body: string) =>
    `<svg viewBox="0 0 24 16" width="${width}" height="${height}" style="display:block;flex-shrink:0;border-radius:2px;box-shadow:0 0 0 0.7px rgba(255,244,214,0.48),0 2px 6px rgba(0,0,0,0.45);" aria-hidden="true">${body}</svg>`;

  switch (key) {
    case 'roma':
      // Imperial SPQR Crimson banner with golden eagle-laurel wreath
      return wrap(`<rect width="24" height="16" fill="#8b1d2e"/><rect x="1" y="1" width="22" height="14" fill="none" stroke="#f0cf88" stroke-width="1"/><circle cx="12" cy="8" r="3.9" fill="none" stroke="#f0cf88" stroke-width="1.2"/><text x="12" y="9.8" text-anchor="middle" fill="#ffe7a6" font-size="4.4" font-family="serif" font-weight="700">SPQR</text>`);
    case 'almohad':
    case 'saadi':
      // Historic Almohad / Saadian banner (crimson & golden chessboard/eight-point emblem)
      return wrap(`<rect width="24" height="16" fill="#8f1d28"/><rect x="6" y="3" width="12" height="10" fill="none" stroke="#f3d286" stroke-width="1.1"/><rect x="9" y="5.5" width="3" height="2.5" fill="#f3d286"/><rect x="12" y="8" width="3" height="2.5" fill="#f3d286"/>`);
    case 'marruecos':
      return wrap(`<rect width="24" height="16" fill="#a8242e"/><path d="M12 3.4l1.1 3.2h3.4l-2.7 2 1 3.2-2.8-2-2.8 2 1-3.2-2.7-2h3.4z" fill="none" stroke="#188459" stroke-width="1.25"/>`);
    case 'espana':
      return wrap(`<rect width="24" height="16" fill="#f4efe0"/><path d="M2 2L22 14M22 2L2 14" stroke="#a61f2b" stroke-width="2.4"/><path d="M5 4l2-1m10 10l2-1M19 4l-2-1M7 13l-2-1" stroke="#a61f2b" stroke-width="1.4"/>`);
    case 'reino-unido':
      return wrap(`<rect width="24" height="16" fill="#183878"/><path d="M0 0L24 16M24 0L0 16" stroke="#f5f5f5" stroke-width="2.8"/><path d="M0 0L24 16M24 0L0 16" stroke="#c81e2c" stroke-width="1.2"/><path d="M12 0v16M0 8h24" stroke="#f5f5f5" stroke-width="4.2"/><path d="M12 0v16M0 8h24" stroke="#c81e2c" stroke-width="2.2"/>`);
    case 'francia-mod':
      return wrap(`<rect width="8" height="16" fill="#1c4494"/><rect x="8" width="8" height="16" fill="#f5f5f5"/><rect x="16" width="8" height="16" fill="#c92434"/>`);
    case 'francia':
      return wrap(`<rect width="24" height="16" fill="#1a3e8c"/><circle cx="12" cy="5.2" r="1.5" fill="#f0cf70"/><circle cx="8.8" cy="10.2" r="1.5" fill="#f0cf70"/><circle cx="15.2" cy="10.2" r="1.5" fill="#f0cf70"/><path d="M12 3.2v4.2M8.8 8.2v4M15.2 8.2v4" stroke="#f0cf70" stroke-width="0.9"/>`);
    case 'ott':
      return wrap(`<rect width="24" height="16" fill="#0f766e"/><circle cx="10.5" cy="8" r="4.2" fill="#f4df9e"/><circle cx="11.9" cy="8" r="3.4" fill="#0f766e"/><polygon points="15.5,5.8 16.2,7.6 18,7.6 16.5,8.6 17,10.3 15.5,9.3 14,10.3 14.5,8.6 13,7.6 14.8,7.6" fill="#f4df9e"/>`);
    case 'qing':
      return wrap(`<rect width="24" height="16" fill="#d8a21e"/><circle cx="12" cy="8" r="4.2" fill="none" stroke="#8b1d2e" stroke-width="1.3"/><circle cx="12" cy="8" r="1.7" fill="#1d4ed8"/>`);
    case 'ming':
      return wrap(`<rect width="24" height="16" fill="#b45309"/><circle cx="12" cy="8" r="4" fill="#fde68a"/><circle cx="12" cy="8" r="2.2" fill="#b91c1c"/>`);
    case 'song':
    case 'han':
    case 'zh':
      return wrap(`<rect width="24" height="16" fill="#991b1b"/><rect x="7.5" y="3.5" width="9" height="9" fill="none" stroke="#f6cf78" stroke-width="1.3"/><path d="M9.5 6.5h5M9.5 9.5h5M12 5v6" stroke="#f6cf78" stroke-width="1.1"/>`);
    case 'ussr':
    case 'prc':
      return wrap(`<rect width="24" height="16" fill="#b91c1c"/><polygon points="8,3.6 9.1,6.6 12.2,6.6 9.7,8.4 10.6,11.4 8,9.6 5.4,11.4 6.3,8.4 3.8,6.6 6.9,6.6" fill="#facc15"/>`);
    case 'usa':
      return wrap(`<rect width="24" height="16" fill="#f5f5f5"/><path d="M0 1h24M0 4h24M0 7h24M0 10h24M0 13h24M0 15.5h24" stroke="#b91c1c" stroke-width="1.6"/><rect width="10.5" height="8.5" fill="#1e3a8a"/><circle cx="3" cy="2.6" r="0.7" fill="#fff"/><circle cx="6.2" cy="2.6" r="0.7" fill="#fff"/><circle cx="4.6" cy="5.1" r="0.7" fill="#fff"/><circle cx="7.8" cy="5.1" r="0.7" fill="#fff"/>`);
    case 'w-eu':
      return wrap(`<rect width="24" height="16" fill="#1e40af"/><circle cx="12" cy="8" r="4.8" fill="none" stroke="#f6cf78" stroke-width="1.1" stroke-dasharray="1.1 1.6"/>`);
    case 'india':
      return wrap(`<rect width="24" height="5.3" fill="#e67e22"/><rect y="5.3" width="24" height="5.4" fill="#f8fafc"/><rect y="10.7" width="24" height="5.3" fill="#15803d"/><circle cx="12" cy="8" r="2.1" fill="none" stroke="#1e3a8a" stroke-width="1"/>`);
    case 'portugal':
      return wrap(`<rect width="9" height="16" fill="#15803d"/><rect x="9" width="15" height="16" fill="#b91c1c"/><circle cx="9" cy="8" r="3.4" fill="#facc15" stroke="#7f1d1d" stroke-width="0.6"/>`);
    case 'grecia':
      return wrap(`<rect width="24" height="16" fill="#1d4ed8"/><path d="M0 4h24M0 8h24M0 12h24" stroke="#f1f5f9" stroke-width="1.7"/><rect width="9" height="9" fill="#1d4ed8"/><path d="M4.5 0v9M0 4.5h9" stroke="#f1f5f9" stroke-width="2"/>`);
    case 'egipto':
      return wrap(`<rect width="24" height="16" fill="#b48a34"/><path d="M12 3L17 12H7z" fill="#fef3c7" stroke="#78350f" stroke-width="0.8"/><circle cx="12" cy="4.2" r="1.4" fill="#d97706"/>`);
    case 'al-andalus':
      return wrap(`<rect width="24" height="16" fill="#1c6b53"/><path d="M8 13V8a4 4 0 0 1 8 0v5" fill="none" stroke="#f4df9e" stroke-width="1.4"/><circle cx="12" cy="7.5" r="1.4" fill="#f4df9e"/>`);
    case 'byz':
      return wrap(`<rect width="24" height="16" fill="#92400e"/><path d="M12 2.2v11.6M6 8h12" stroke="#fde68a" stroke-width="2"/><circle cx="8.2" cy="5.1" r="1.1" fill="#fde68a"/><circle cx="15.8" cy="5.1" r="1.1" fill="#fde68a"/><circle cx="8.2" cy="10.9" r="1.1" fill="#fde68a"/><circle cx="15.8" cy="10.9" r="1.1" fill="#fde68a"/>`);
    case 'rus':
      return wrap(`<rect width="24" height="5.3" fill="#f8fafc"/><rect y="5.3" width="24" height="5.4" fill="#1d4ed8"/><rect y="10.7" width="24" height="5.3" fill="#15803d"/>`);
    case 'ah':
      return wrap(`<rect width="24" height="8" fill="#1e293b"/><rect y="8" width="24" height="8" fill="#d4a020"/><path d="M12 3.5l3 4.5-3 4.5-3-4.5z" fill="#f8fafc"/>`);
    case 'saf':
    case 'par':
    case 'per':
      return wrap(`<rect width="24" height="16" fill="#5b21b6"/><circle cx="12" cy="8" r="4" fill="none" stroke="#f4df9e" stroke-width="1.2"/><circle cx="12" cy="8" r="1.6" fill="#f4df9e"/>`);
    case 'mughal':
      return wrap(`<rect width="24" height="16" fill="#14532d"/><circle cx="12" cy="8" r="4.2" fill="#f59e0b"/><path d="M12 3.5v9M7.5 8h9" stroke="#fef3c7" stroke-width="0.9"/>`);
    case 'ayy':
      return wrap(`<rect width="24" height="16" fill="#0f766e"/><path d="M7 11l5-7 5 7z" fill="#fde68a"/>`);
    case 'khmer':
      return wrap(`<rect width="24" height="16" fill="#b45309"/><path d="M6 12h12l-1-3-2-4-1 2-2-3-2 3-1-2-2 4z" fill="#fef3c7"/>`);
    case 'car':
      return wrap(`<rect width="24" height="16" fill="#9a3412"/><circle cx="12" cy="5.5" r="2.1" fill="#fed7aa"/><path d="M7 9h10M12 7.5l3.5 5h-7z" fill="#fed7aa" stroke="#fed7aa" stroke-width="0.9"/>`);
    case 'kush':
      return wrap(`<rect width="24" height="16" fill="#92400e"/><circle cx="12" cy="8" r="3.6" fill="none" stroke="#fde68a" stroke-width="1.3"/><circle cx="12" cy="8" r="1.3" fill="#fde68a"/>`);
    default:
      return wrap(`<rect width="24" height="16" fill="#1f2937"/><circle cx="12" cy="8" r="3" fill="#e4c587"/>`);
  }
}

/** Infer an emblem key for contemporary powers from their label/id. */
export function inferEmblemKey(idOrLabel: string): string {
  const s = idOrLabel.toLowerCase();
  if (/rom|spqr|byz|bizant/.test(s)) return /byz|bizant/.test(s) ? 'byz' : 'roma';
  if (/marruec|almohad|almorav|idris|saad|alau|maghrib|marin/.test(s)) return 'marruecos';
  if (/andalus|cordob|granad|nazar|umayy|omeya/.test(s)) return 'al-andalus';
  if (/espa|hispan|castil|aragon|habsb|austria/.test(s)) return 'espana';
  if (/portug|lusit|braganz/.test(s)) return 'portugal';
  if (/brit|uk|inglat|englan|anglo/.test(s)) return 'reino-unido';
  if (/franc|galo|frank|caroling/.test(s)) return 'francia';
  if (/otoman|ottoman|turq|seljuk/.test(s)) return 'ott';
  if (/qing/.test(s)) return 'qing';
  if (/ming/.test(s)) return 'ming';
  if (/song/.test(s)) return 'song';
  if (/han|china|prc|tang/.test(s)) return 'han';
  if (/safav|pers|part|achaem|aquem|sasan/.test(s)) return 'per';
  if (/mughal|mogol|india|maurya|gupta/.test(s)) return 'mughal';
  if (/cartag|carthag|punic/.test(s)) return 'car';
  if (/egipt|egypt|ptolem|mamluk|ayub|ayyub/.test(s)) return 'egipto';
  if (/grec|greec|hellas|aten|athen|maced|spart/.test(s)) return 'grecia';
  if (/rus|ussr|soviet/.test(s)) return 'rus';
  if (/usa|estad|united states/.test(s)) return 'usa';
  if (/khmer|jemer|angkor/.test(s)) return 'khmer';
  if (/kush/.test(s)) return 'kush';
  return 'default';
}

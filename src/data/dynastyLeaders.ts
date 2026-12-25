import type { BilingualText } from '@/types/harq';
import type { HistoricalWorldId } from './moroccoWorld';
import { ROMAN_EPOCH_EMPERORS } from './romanSimulationAssets';

export interface DynastyLeaderEntry {
  id: string;
  name: BilingualText;
  title: BilingualText;
  dynasty: BilingualText;
  reign: string;
  lat: number;
  lng: number;
  monogram: string;
  primary: string;
  secondary: string;
  glyph: string;
  flagSvg: string;
  /** Optional authentic local portrait (used for Roman Emperors). */
  bustUrl?: string;
}

const fRect = (w: number, h: number, bg: string, inner: string) =>
  `<svg viewBox="0 0 36 24" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="36" height="24" fill="${bg}"/>${inner}<rect x="0.6" y="0.6" width="34.8" height="22.8" fill="none" stroke="rgba(244,216,152,0.55)" stroke-width="1"/></svg>`;

// Historically inspired heraldic SVG banners for every dynasty (crisp at any DPI, zero external URLs)
export const DYNASTY_FLAGS = {
  roma: fRect(30, 20, '#8C1D2D', '<path d="M10 17l8-11 8 11H10z" fill="none" stroke="#F0CF88" stroke-width="1.6"/><circle cx="18" cy="11" r="2.2" fill="#F6DE9A"/>'),
  idrisid: fRect(30, 20, '#F5EFE0', '<path d="M18 4l2.2 5.4L26 11l-5.8 1.6L18 18l-2.2-5.4L10 11l5.8-1.6z" fill="#186B4E"/>'),
  almoravid: fRect(30, 20, '#12151B', '<path d="M18 5l3 6 6 1-4.5 4 1 6L18 19l-5.5 3 1-6L9 12l6-1z" fill="none" stroke="#E5C06E" stroke-width="1.4"/>'),
  almohad: fRect(30, 20, '#A61E2E', '<rect x="11" y="5" width="14" height="14" fill="#FFFFFF" stroke="#E4C587" stroke-width="1"/><path d="M11 5h3.5v3.5H11zM18 5h3.5v3.5H18zM14.5 8.5H18V12h-3.5zM21.5 8.5H25V12h-3.5zM11 12h3.5v3.5H11zM18 12h3.5v3.5H18zM14.5 15.5H18V19h-3.5zM21.5 15.5H25V19h-3.5z" fill="#12151B"/>'),
  marinid: fRect(30, 20, '#A61E2E', '<polygon points="18,4 26,12 18,20 10,12" fill="none" stroke="#F4D898" stroke-width="1.6"/><polygon points="18,6.5 23.5,12 18,17.5 12.5,12" fill="#1B6B4F"/>'),
  wattasid: fRect(30, 20, '#8E1C2A', '<rect x="12" y="6" width="12" height="12" transform="rotate(45 18 12)" fill="none" stroke="#F4D898" stroke-width="1.4"/><circle cx="18" cy="12" r="2.2" fill="#F4D898"/>'),
  saadi: fRect(30, 20, '#146B4C', '<path d="M18 4l5 5v6l-5 5-5-5V9z" fill="none" stroke="#F3D487" stroke-width="1.6"/><circle cx="18" cy="12" r="2.6" fill="#F3D487"/>'),
  alaouite: fRect(30, 20, '#B51F2E', '<polygon points="18,5 20.5,12.8 14,8 22,8 15.5,12.8" transform="translate(0,2.2) scale(1.06)" transform-origin="18 12" fill="none" stroke="#18874F" stroke-width="1.5"/>'),
  hispania: fRect(30, 20, '#9B1C2E', '<path d="M7 5h22v14H7z" fill="none" stroke="#F1CE7C" stroke-width="1.4"/><path d="M13 12h10M18 7v10" stroke="#F1CE7C" stroke-width="1.8"/>'),
  burgundy: fRect(30, 20, '#F7F3E8', '<path d="M4 3l28 18M32 3L4 21" stroke="#A61E2E" stroke-width="4.2"/><path d="M9 6l2-3M14 9l2-3M22 15l2-3M27 18l2-3" stroke="#A61E2E" stroke-width="1.6"/>'),
  spain: fRect(30, 20, '#AA151B', '<rect y="6" width="36" height="12" fill="#F1BF00"/><circle cx="11" cy="12" r="2.6" fill="#AA151B"/>'),
  castile: fRect(30, 20, '#9B1C2E', '<path d="M12 17V9h2v2h2V8h4v3h2V9h2v8z" fill="#F0CF88"/>'),
  uk: fRect(30, 20, '#012169', '<path d="M0 0l36 24M36 0L0 24" stroke="#FFF" stroke-width="4.4"/><path d="M0 0l36 24M36 0L0 24" stroke="#C8102E" stroke-width="2"/><path d="M18 0v24M0 12h36" stroke="#FFF" stroke-width="6"/><path d="M18 0v24M0 12h36" stroke="#C8102E" stroke-width="3.4"/>'),
  frRoyal: fRect(30, 20, '#143B7E', '<path d="M18 4l2.2 5.2 2.8-1-1.2 4.6h3.2L22 15l-4 5-4-5-3-2.2h3.2L13 8.2l2.8 1z" fill="#F2D184"/>'),
  frEmpire: fRect(30, 20, '#002395', '<rect x="12" width="12" height="24" fill="#FFFFFF"/><rect x="24" width="12" height="24" fill="#ED2939"/><circle cx="18" cy="12" r="2.2" fill="#C9A23F"/>'),
  greece: fRect(30, 20, '#0D5EAF', '<rect y="4" width="36" height="3" fill="#FFF"/><rect y="10" width="36" height="3" fill="#FFF"/><rect y="16" width="36" height="3" fill="#FFF"/><rect width="14" height="13" fill="#0D5EAF"/><path d="M7 0v13M0 6.5h14" stroke="#FFF" stroke-width="2.6"/>'),
  egypt: fRect(30, 20, '#A57B26', '<polygon points="18,4 28,19 8,19" fill="#F5DF98" stroke="#4D350A" stroke-width="1"/><circle cx="18" cy="13" r="2.2" fill="#9E2A2B"/>'),
  andalus: fRect(30, 20, '#165F43', '<path d="M18 4a8 8 0 1 0 0 16 6 6 0 1 1 0-16z" fill="#F2D38B"/><circle cx="22" cy="12" r="1.8" fill="#F2D38B"/>'),
  portugal: fRect(30, 20, '#006600', '<rect width="14" height="24" fill="#006600"/><rect x="14" width="22" height="24" fill="#D80027"/><circle cx="14" cy="12" r="4.5" fill="none" stroke="#F4D378" stroke-width="1.6"/>'),
  ptCross: fRect(30, 20, '#F5F0E4', '<path d="M18 3v18M9 12h18" stroke="#B91C1C" stroke-width="4.4"/><path d="M18 5.5v13M11.5 12h13" stroke="#FFFFFF" stroke-width="1.4"/>'),
  ottoman: fRect(30, 20, '#A51926', '<path d="M16 5a7 7 0 1 0 0 14 5.4 5.4 0 1 1 0-14z" fill="#F8F2E4"/><polygon points="22,9.2 23.1,11.6 25.6,11.8 23.6,13.4 24.3,15.8 22,14.4 19.7,15.8 20.4,13.4 18.4,11.8 20.9,11.6" fill="#F8F2E4"/>'),
};

function makeLeader(
  id: string,
  nameEs: string,
  nameEn: string,
  titleEs: string,
  titleEn: string,
  dynEs: string,
  dynEn: string,
  reign: string,
  lat: number,
  lng: number,
  monogram: string,
  primary: string,
  secondary: string,
  glyph: string,
  flagSvg: string,
): DynastyLeaderEntry {
  return {
    id,
    name: { es: nameEs, en: nameEn },
    title: { es: titleEs, en: titleEn },
    dynasty: { es: dynEs, en: dynEn },
    reign,
    lat,
    lng,
    monogram,
    primary,
    secondary,
    glyph,
    flagSvg,
  };
}

/**
 * Rich Age-of-Empires-style ruler medallions + dynasty flags mapped across ALL 9 civilizations & epochs.
 * Rome uses authentic local bust portraits (`assets/roman-busts/*.webp`).
 */
export const DYNASTY_LEADERS_BY_EPOCH: Record<string, DynastyLeaderEntry[]> = {
  // ═══ MARRUECOS (9 stages) ═══
  'ma-idrisid-788': [
    makeLeader('ldr-idris', 'Idris I & Idris II', 'Idris I & Idris II', 'Fundadores de Fez', 'Founders of Fez', 'Dinastía Idrisí', 'Idrisid Dynasty', '788–828', 34.06, -4.97, 'ID', '#186B4E', '#F4D898', '✦', DYNASTY_FLAGS.idrisid),
  ],
  'ma-almoravid-1115': [
    makeLeader('ldr-yusuf', 'Yusuf ibn Tasufin', 'Yusuf ibn Tashfin', 'Emir de Marrakech y al-Ándalus', 'Emir of Marrakech & Al-Andalus', 'Imperio Almorávide', 'Almoravid Empire', '1061–1106', 31.63, -7.99, 'YT', '#14171E', '#E8C678', '⚔', DYNASTY_FLAGS.almoravid),
  ],
  'ma-almohad-1195': [
    makeLeader('ldr-mansur-alm', 'Yaqub al-Mansur', 'Yaqub al-Mansur', 'Califa · Kutubiyya y Torre Hassan', 'Caliph · Koutoubia & Hassan Tower', 'Califato Almohade', 'Almohad Caliphate', '1184–1199', 34.02, -6.82, 'YM', '#A61E2E', '#F3D792', '◈', DYNASTY_FLAGS.almohad),
  ],
  'ma-marinid-1350': [
    makeLeader('ldr-abu-inan', 'Abu Inan Faris', 'Abu Inan Faris', 'Sultán · Bou Inania y Chellah', 'Sultan · Bou Inania & Chellah', 'Sultanato Meriní', 'Marinid Sultanate', '1348–1358', 34.06, -5.0, 'AI', '#9E1B2B', '#F4D898', '❖', DYNASTY_FLAGS.marinid),
  ],
  'ma-wattasid-1505': [
    makeLeader('ldr-wattas', 'Muhammad al-Shaykh', 'Muhammad al-Shaykh', 'Defensa de Fez', 'Defender of Fez', 'Dinastía Wattasí', 'Wattasid Dynasty', '1472–1504', 34.06, -4.97, 'MW', '#8E1C2A', '#E8C678', '🛡', DYNASTY_FLAGS.wattasid),
  ],
  'ma-saadi-1591': [
    makeLeader('ldr-almansur', 'Ahmad al-Mansur «el Dorado»', 'Ahmad al-Mansur “the Golden”', 'Sultán · Sáhara, Chinguetti y Tombuctú', 'Sultan · Sahara, Chinguetti & Timbuktu', 'Dinastía Saadí', 'Saadian Dynasty', '1578–1603', 31.63, -7.99, 'AM', '#146B4C', '#F4D483', '♛', DYNASTY_FLAGS.saadi),
  ],
  'ma-alawi-1710': [
    makeLeader('ldr-ismail', 'Moulay Ismail', 'Moulay Ismail', 'Sultán · Mequinez, Sáhara y Senegal', 'Sultan · Meknes, Sahara & Senegal', 'Dinastía Alauí', 'Alawi Dynasty', '1672–1727', 33.89, -5.56, 'MI', '#B51F2E', '#F4D898', '★', DYNASTY_FLAGS.alaouite),
  ],
  'ma-protectorate-1935': [
    makeLeader('ldr-m5-prot', 'Sultán Mohammed V', 'Sultan Mohammed V', 'Soberanía y Modernidad Urbana', 'Sovereignty & Urban Modernity', 'Dinastía Alauí', 'Alawi Dynasty', '1927–1956', 34.02, -6.82, 'MV', '#B51F2E', '#18874F', '★', DYNASTY_FLAGS.alaouite),
  ],
  'ma-contemporary-2026': [
    makeLeader('ldr-m6', 'Hassan II · Mohammed VI', 'Hassan II · Mohammed VI', 'Reino de Marruecos (710 850 km²)', 'Kingdom of Morocco', 'Dinastía Alauí', 'Alawi Dynasty', '1961–2026', 34.02, -6.82, 'M6', '#B51F2E', '#18874F', '★', DYNASTY_FLAGS.alaouite),
  ],

  // ═══ ESPAÑA (11 stages) ═══
  'es-hispania-romana': [makeLeader('ldr-es-rom', 'Trajano & Adriano', 'Trajan & Hadrian', 'Emperadores de Itálica', 'Emperors of Italica', 'Hispania Romana', 'Roman Hispania', '98–138', 37.44, -6.04, 'TH', '#8C1D2D', '#F0CF88', '🏛', DYNASTY_FLAGS.roma)],
  'es-visigodo': [makeLeader('ldr-es-vis', 'Leovigildo & Recaredo', 'Leovigild & Reccared', 'Reyes en Toledo', 'Kings in Toledo', 'Reino Visigodo', 'Visigothic Kingdom', '569–601', 39.86, -4.02, 'LR', '#7C2D12', '#F0CF88', '♛', DYNASTY_FLAGS.hispania)],
  'es-asturias-cordoba': [makeLeader('ldr-es-ast', 'Alfonso III · Abd al-Rahmán III', 'Alfonso III · Abd al-Rahman III', 'Duero y Califato de Córdoba', 'Duero & Córdoba Caliphate', 'Asturias / Omeyas', 'Asturias / Umayyads', '866–961', 42.6, -5.57, 'AC', '#165F43', '#F0CF88', '☾', DYNASTY_FLAGS.andalus)],
  'es-taifas-tajo': [makeLeader('ldr-es-alf6', 'Alfonso VI & Alfonso VIII', 'Alfonso VI & Alfonso VIII', 'Toledo (1085) · Las Navas (1212)', 'Toledo · Las Navas', 'Casa de Borgoña', 'Castile & Aragon', '1065–1214', 40.41, -3.7, 'A8', '#9B1C2E', '#F0CF88', '⚔', DYNASTY_FLAGS.castile)],
  'es-reconquista-mediterraneo': [makeLeader('ldr-es-j1', 'Jaime I & Fernando III', 'James I & Ferdinand III', 'Valencia (1238) y Sevilla (1248)', 'Valencia & Seville', 'Coronas de Aragón y Castilla', 'Aragon & Castile', '1213–1276', 39.47, -0.37, 'JF', '#9B1C2E', '#F1BF00', '🏰', DYNASTY_FLAGS.castile)],
  'es-reyes-catolicos': [makeLeader('ldr-es-rc', 'Isabel I & Fernando II', 'Isabella I & Ferdinand II', 'Reyes Católicos · 1492', 'Catholic Monarchs · 1492', 'Trastámara', 'Trastámara', '1469–1516', 37.18, -3.59, 'IF', '#9B1C2E', '#F1BF00', '✠', DYNASTY_FLAGS.castile)],
  'es-austrias-global': [makeLeader('ldr-es-f2', 'Carlos V & Felipe II', 'Charles V & Philip II', 'Imperio Global · El Escorial', 'Global Empire · El Escorial', 'Casa de Austria', 'Habsburg Dynasty', '1516–1598', 40.41, -3.7, 'F2', '#A61E2E', '#F7F3E8', '✠', DYNASTY_FLAGS.burgundy)],
  'es-borbones-virreinatos': [makeLeader('ldr-es-c3', 'Carlos III de Borbón', 'Charles III of Bourbon', '4 Virreinatos y Reformas', '4 Viceroyalties & Reforms', 'Casa de Borbón', 'House of Bourbon', '1759–1788', 40.41, -3.7, 'C3', '#AA151B', '#F1BF00', '♛', DYNASTY_FLAGS.spain)],
  'es-emancipacion-ultramar-1898': [makeLeader('ldr-es-1898', 'Restauración Española', 'Spanish Restoration', 'Ultramar, Ensanches y Modernismo', 'Overseas & Modernisme', 'Casa de Borbón', 'House of Bourbon', '1874–1898', 40.41, -3.7, '19', '#AA151B', '#F1BF00', '🧭', DYNASTY_FLAGS.spain)],
  'es-protectorados-africa': [makeLeader('ldr-es-1946', 'Período 1912–1975', '1912–1975 Era', 'Protectorado Norte y Descolonización', 'Protectorate & Decolonization', 'España Contemporánea', 'Contemporary Spain', '1912–1975', 40.41, -3.7, 'XX', '#AA151B', '#F1BF00', '◈', DYNASTY_FLAGS.spain)],
  'es-contemporanea': [makeLeader('ldr-es-f6', 'Felipe VI · Autonomías', 'Felipe VI · EU Era', 'Reino de España (UE)', 'Kingdom of Spain (EU)', 'Casa de Borbón', 'House of Bourbon', '1978–2026', 40.41, -3.7, 'ES', '#AA151B', '#F1BF00', '♛', DYNASTY_FLAGS.spain)],

  // ═══ REINO UNIDO (7 stages) ═══
  'uk-1607': [makeLeader('ldr-uk-j1', 'Jacobo I · Isabel I', 'James I · Elizabeth I', 'Carta Real · East India Co.', 'Royal Charter · East India Co.', 'Tudor / Estuardo', 'Tudor / Stuart', '1558–1625', 51.5, -0.12, 'JE', '#012169', '#C8102E', '♛', DYNASTY_FLAGS.uk)],
  'uk-1763': [makeLeader('ldr-uk-g3', 'Jorge III · Robert Clive', 'George III · Robert Clive', 'Quebec (1759) y Bengala (1757)', 'Quebec & Bengal', 'Casa de Hannover', 'House of Hanover', '1760–1820', 51.5, -0.12, 'G3', '#012169', '#F0CF88', '⚓', DYNASTY_FLAGS.uk)],
  'uk-1815': [makeLeader('ldr-uk-nel', 'Almirante Nelson · Wellington', 'Nelson · Wellington', 'Trafalgar (1805) y Waterloo (1815)', 'Trafalgar & Waterloo', 'Imperio Británico', 'British Empire', '1805–1837', 51.5, -0.12, 'NW', '#012169', '#C8102E', '⚔', DYNASTY_FLAGS.uk)],
  'uk-1897': [makeLeader('ldr-uk-vic', 'Reina Victoria', 'Queen Victoria', 'Imperio de la India · Pax Britannica', 'Empress of India', 'Casa de Hannover', 'Victorian Era', '1837–1901', 51.5, -0.12, 'VR', '#8F1D32', '#F0CF88', '♛', DYNASTY_FLAGS.uk)],
  'uk-1922': [makeLeader('ldr-uk-g5', 'Jorge V', 'George V', 'Apogeo Territorial (35,5 M km²)', 'Territorial Zenith', 'Casa de Windsor', 'House of Windsor', '1910–1936', 51.5, -0.12, 'G5', '#012169', '#F0CF88', '♛', DYNASTY_FLAGS.uk)],
  'uk-1960': [makeLeader('ldr-uk-e2', 'Isabel II · Commonwealth', 'Elizabeth II · Commonwealth', 'Descolonización y Mancomunidad', 'Decolonization', 'Casa de Windsor', 'House of Windsor', '1952–1997', 51.5, -0.12, 'E2', '#012169', '#F0CF88', '♛', DYNASTY_FLAGS.uk)],
  'uk-2026': [makeLeader('ldr-uk-c3', 'Carlos III', 'Charles III', 'Reino Unido Contemporáneo', 'United Kingdom', 'Casa de Windsor', 'House of Windsor', '2022–2026', 51.5, -0.12, 'C3', '#012169', '#F0CF88', '♛', DYNASTY_FLAGS.uk)],

  // ═══ FRANCIA (6 stages) ═══
  'fr-1534': [makeLeader('ldr-fr-f1', 'Francisco I · Luis XIV', 'Francis I · Louis XIV', 'Nueva Francia y Versalles', 'New France & Versailles', 'Valois / Borbón', 'Valois / Bourbon', '1515–1715', 48.85, 2.35, 'L14', '#143B7E', '#F2D184', '⚜', DYNASTY_FLAGS.frRoyal)],
  'fr-1812': [makeLeader('ldr-fr-nap', 'Napoleón I Bonaparte', 'Napoleon Bonaparte', 'Primer Imperio · Grande Armée', 'First French Empire', 'Casa Bonaparte', 'Bonaparte', '1804–1815', 48.85, 2.35, 'NI', '#002395', '#F2D184', '🦅', DYNASTY_FLAGS.frEmpire)],
  'fr-1885': [makeLeader('ldr-fr-3r', 'III República · Jules Ferry', 'Third Republic', 'II Imperio Colonial y Torre Eiffel', 'Second Colonial Empire', 'III República', 'Third Republic', '1870–1914', 48.85, 2.35, 'RF', '#002395', '#ED2939', '⚜', DYNASTY_FLAGS.frEmpire)],
  'fr-1920': [makeLeader('ldr-fr-1920', 'República Francesa (Mandatos)', 'Interwar Republic', 'Apogeo Ultramarino', 'Overseas Peak', 'III República', 'Third Republic', '1918–1940', 48.85, 2.35, 'RF', '#002395', '#FFFFFF', '🏛', DYNASTY_FLAGS.frEmpire)],
  'fr-1962': [makeLeader('ldr-fr-dg', 'Charles de Gaulle', 'Charles de Gaulle', 'V República y Descolonización', 'Fifth Republic', 'V República', 'Fifth Republic', '1958–1969', 48.85, 2.35, 'DG', '#002395', '#ED2939', '🛡', DYNASTY_FLAGS.frEmpire)],
  'fr-2026': [makeLeader('ldr-fr-now', 'República Francesa (UE)', 'French Republic (EU)', 'Patrimonio y Arquitectura Contemporánea', 'Contemporary France', 'V República', 'Fifth Republic', '2026', 48.85, 2.35, 'FR', '#002395', '#ED2939', '⚜', DYNASTY_FLAGS.frEmpire)],

  // ═══ GRECIA (5 stages) ═══
  'grecia-st-0': [makeLeader('ldr-gr-0', 'Cultura Minoica y Micénica', 'Minoan & Mycenaean', 'Cnosos y Micenas', 'Knossos & Mycenae', 'Edad del Bronce', 'Bronze Age', 'c. 1600 a.C.', 37.73, 22.75, 'MY', '#1E5B94', '#F2E0AC', '🏛', DYNASTY_FLAGS.greece)],
  'grecia-st-1': [makeLeader('ldr-gr-1', 'Polis Arcaicas', 'Archaic Poleis', 'Atenas, Esparta y Colonias', 'Athens, Sparta & Colonies', 'Época Arcaica', 'Archaic Greece', 'c. 750–480 a.C.', 37.97, 23.72, 'PA', '#1E5B94', '#F2E0AC', '🦉', DYNASTY_FLAGS.greece)],
  'grecia-st-2': [makeLeader('ldr-gr-2', 'Pericles · Fidias', 'Pericles · Phidias', 'Siglo de Oro · Partenón', 'Golden Age · Parthenon', 'Grecia Clásica', 'Classical Athens', '461–429 a.C.', 37.97, 23.72, 'PE', '#0D5EAF', '#FFFFFF', '🦉', DYNASTY_FLAGS.greece)],
  'grecia-st-3': [makeLeader('ldr-gr-3', 'Alejandro Magno', 'Alexander the Great', 'Imperio Macedonio y Helénico', 'Macedonian Empire', 'Dinastía Argéada', 'Argead Dynasty', '336–323 a.C.', 40.6, 22.9, 'AM', '#0D5EAF', '#F3D792', '⚔', DYNASTY_FLAGS.greece)],
  'grecia-st-4': [makeLeader('ldr-gr-4', 'República Helénica', 'Hellenic Republic', 'Herencia Clásica y Contemporánea', 'Classical Heritage', 'Grecia Moderna', 'Modern Greece', '1830–2026', 37.97, 23.72, 'GR', '#0D5EAF', '#FFFFFF', '🏛', DYNASTY_FLAGS.greece)],

  // ═══ EGIPTO (6 stages) ═══
  'egipto-st-0': [makeLeader('ldr-eg-0', 'Narmer · Keops (Khufu)', 'Narmer · Khufu', 'Pirámides de Guiza', 'Great Pyramid of Giza', 'Reino Antiguo', 'Old Kingdom', 'c. 2686–2181 a.C.', 29.97, 31.13, 'KH', '#B58428', '#F6E09C', '▲', DYNASTY_FLAGS.egypt)],
  'egipto-st-1': [makeLeader('ldr-eg-1', 'Sesostris III', 'Senusret III', 'Reino Medio · Tebas', 'Middle Kingdom · Thebes', 'XII Dinastía', '12th Dynasty', 'c. 2055–1650 a.C.', 25.71, 32.65, 'S3', '#B58428', '#F6E09C', '☥', DYNASTY_FLAGS.egypt)],
  'egipto-st-2': [makeLeader('ldr-eg-2', 'Hatshepsut · Ramsés II', 'Hatshepsut · Ramesses II', 'Karnak, Abu Simbel y Tebas', 'Karnak & Abu Simbel', 'Reino Nuevo', 'New Kingdom', 'c. 1550–1069 a.C.', 25.71, 32.65, 'R2', '#B58428', '#F6E09C', '☀', DYNASTY_FLAGS.egypt)],
  'egipto-st-3': [makeLeader('ldr-eg-3', 'Ptolomeo I · Cleopatra VII', 'Ptolemy I · Cleopatra VII', 'Alejandría y Biblioteca', 'Alexandria & Pharos', 'Dinastía Ptolemaica', 'Ptolemaic Dynasty', '305–30 a.C.', 31.2, 29.9, 'PT', '#9B6F20', '#F6E09C', '☥', DYNASTY_FLAGS.egypt)],
  'egipto-st-4': [makeLeader('ldr-eg-4', 'Egipto Fatimí y Mameluco', 'Fatimid & Mamluk Egypt', 'El Cairo Histórico', 'Historic Cairo', 'Fatimíes / Mamelucos', 'Fatimid / Mamluk', '969–1517', 30.05, 31.25, 'FM', '#165F43', '#F6E09C', '☾', DYNASTY_FLAGS.egypt)],
  'egipto-st-5': [makeLeader('ldr-eg-5', 'Egipto Contemporáneo', 'Modern Egypt', 'Gran Museo Egipcio · El Cairo', 'Grand Egyptian Museum', 'República de Egipto', 'Modern Egypt', '1953–2026', 30.05, 31.25, 'EG', '#9B1C2E', '#F0CF88', '▲', DYNASTY_FLAGS.egypt)],

  // ═══ AL-ÁNDALUS (11 stages) ═══
  'al-andalus-st-0': [makeLeader('ldr-aa-0', 'Tariq ibn Ziyad · Waliato', 'Tariq ibn Ziyad', 'Llegada a Hispania', 'Arrival in Hispania', 'Omeyas de Damasco', 'Umayyad Damascus', '711–756', 36.14, -5.35, 'TZ', '#165F43', '#F2D38B', '☾', DYNASTY_FLAGS.andalus)],
  'al-andalus-st-1': [makeLeader('ldr-aa-1', 'Abd al-Rahmán I', 'Abd al-Rahman I', 'Emirato · Mezquita de Córdoba', 'Great Mosque of Córdoba', 'Omeyas de Córdoba', 'Umayyad Emirate', '756–788', 37.88, -4.78, 'A1', '#165F43', '#F2D38B', '☾', DYNASTY_FLAGS.andalus)],
  'al-andalus-st-2': [makeLeader('ldr-aa-2', 'Abd al-Rahmán III', 'Abd al-Rahman III', 'Califato · Madinat al-Zahra', 'Caliphate of Córdoba', 'Califato Omeya', 'Córdoba Caliphate', '929–961', 37.88, -4.78, 'A3', '#165F43', '#F5DF98', '✦', DYNASTY_FLAGS.andalus)],
  'al-andalus-st-3': [makeLeader('ldr-aa-3', 'Almanzor (Ibn Abi Amir)', 'Almanzor', 'Ampliación de Córdoba', 'Córdoba Expansion', 'Amiríes', 'Amirid Regency', '978–1002', 37.88, -4.78, 'AL', '#1F6E52', '#F2D38B', '⚔', DYNASTY_FLAGS.andalus)],
  'al-andalus-st-4': [makeLeader('ldr-aa-4', 'Reinos de Taifas', 'Taifa Kingdoms', 'Aljafería · Sevilla · Toledo', 'Aljafería & Seville', 'Taifas', 'Taifa Period', '1031–1086', 41.65, -0.88, 'TF', '#1F6E52', '#F2D38B', '◈', DYNASTY_FLAGS.andalus)],
  'al-andalus-st-5': [makeLeader('ldr-aa-5', 'Yusuf ibn Tasufin', 'Yusuf ibn Tashfin', 'Sagrajas (1086)', 'Almoravid Union', 'Almorávides', 'Almoravids', '1086–1147', 37.39, -5.99, 'YT', '#12151B', '#E5C06E', '⚔', DYNASTY_FLAGS.almoravid)],
  'al-andalus-st-6': [makeLeader('ldr-aa-6', 'Yaqub al-Mansur', 'Yaqub al-Mansur', 'Giralda y Torre del Oro', 'Giralda & Seville', 'Almohades', 'Almohads', '1184–1199', 37.39, -5.99, 'YM', '#A61E2E', '#F3D792', '◈', DYNASTY_FLAGS.almohad)],
  'al-andalus-st-7': [makeLeader('ldr-aa-7', 'Muhammad I al-Ahmar', 'Muhammad I', 'Fundación del Reino Nazarí', 'Nasrid Founding', 'Dinastía Nazarí', 'Nasrid Dynasty', '1238–1273', 37.18, -3.59, 'M1', '#165F43', '#F2D38B', '☾', DYNASTY_FLAGS.andalus)],
  'al-andalus-st-8': [makeLeader('ldr-aa-8', 'Yusuf I & Muhammad V', 'Yusuf I & Muhammad V', 'Alhambra · Comares y Leones', 'Alhambra Golden Age', 'Dinastía Nazarí', 'Nasrid Dynasty', '1333–1391', 37.18, -3.59, 'M5', '#165F43', '#F4D898', '✦', DYNASTY_FLAGS.andalus)],
  'al-andalus-st-9': [makeLeader('ldr-aa-9', 'Boabdil (Muhammad XII)', 'Boabdil', 'Entrega de Granada (1492)', '1492 Surrender', 'Dinastía Nazarí', 'Nasrid Dynasty', '1482–1492', 37.18, -3.59, 'B2', '#8E1C2A', '#F2D38B', '☾', DYNASTY_FLAGS.andalus)],
  'al-andalus-st-10': [makeLeader('ldr-aa-10', 'Legado Andalusí', 'Andalusi Legacy', 'Córdoba · Sevilla · Granada', 'UNESCO Heritage', 'Patrimonio Vivo', 'Shared Heritage', '1492–2026', 37.18, -3.59, 'AA', '#165F43', '#F2D38B', '🏛', DYNASTY_FLAGS.andalus)],

  // ═══ PORTUGAL (7 stages) ═══
  'portugal-st-0': [makeLeader('ldr-pt-0', 'Alfonso I Henriques', 'Afonso I Henriques', 'Tratado de Zamora (1143)', 'Kingdom Founding', 'Casa de Borgoña', 'House of Burgundy', '1139–1185', 40.2, -8.4, 'AI', '#143B7E', '#F0CF88', '🛡', DYNASTY_FLAGS.ptCross)],
  'portugal-st-1': [makeLeader('ldr-pt-1', 'Enrique el Navegante', 'Henry the Navigator', 'Ceuta (1415) y Carabelas', 'Ceuta & Caravels', 'Dinastía de Avís', 'House of Aviz', '1415–1460', 38.72, -9.14, 'HN', '#166534', '#F0CF88', '🧭', DYNASTY_FLAGS.ptCross)],
  'portugal-st-2': [makeLeader('ldr-pt-2', 'Manuel I · Vasco da Gama', 'Manuel I · Vasco da Gama', 'Ruta de la India (1498)', 'India Route (1498)', 'Dinastía de Avís', 'House of Aviz', '1495–1521', 38.72, -9.14, 'VG', '#006600', '#F4D378', '⊕', DYNASTY_FLAGS.portugal)],
  'portugal-st-3': [makeLeader('ldr-pt-3', 'Unión Ibérica', 'Iberian Union', 'Brasil y Feitorias', 'Brazil & Forts', 'Habsburgo', 'Iberian Union', '1580–1640', 38.72, -9.14, 'UI', '#A61E2E', '#F0CF88', '✠', DYNASTY_FLAGS.burgundy)],
  'portugal-st-4': [makeLeader('ldr-pt-4', 'Marqués de Pombal', 'Marquis of Pombal', 'Baixa Pombalina · Lisboa', 'Pombaline Lisbon', 'Casa de Braganza', 'House of Braganza', '1750–1777', 38.72, -9.14, 'MP', '#006600', '#F4D378', '🏛', DYNASTY_FLAGS.portugal)],
  'portugal-st-5': [makeLeader('ldr-pt-5', 'Imperio Africano', 'Late Empire', 'Angola y Mozambique', 'African Colonies', 'República / Estado Novo', '20th Century', '1910–1974', 38.72, -9.14, 'PT', '#006600', '#D80027', '⚓', DYNASTY_FLAGS.portugal)],
  'portugal-st-6': [makeLeader('ldr-pt-6', 'República Portuguesa', 'Portuguese Republic', 'Siza Vieira · UE', 'Contemporary Portugal', 'III República', 'EU Era', '1974–2026', 38.72, -9.14, 'PT', '#006600', '#D80027', '⊕', DYNASTY_FLAGS.portugal)],

  // ═══ OTTOMAN EMPIRE (4 stages) ═══
  'ot-bursa-1350': [makeLeader('ldr-ot-0', 'Orhan Ghazi', 'Orhan Ghazi', 'Bursa · Primera Capital', 'First Capital', 'Dinastía Osmanlí', 'House of Osman', '1324–1362', 40.19, 29.06, 'OG', '#0f766e', '#F4D898', '☾', DYNASTY_FLAGS.ottoman)],
  'ot-mehmed-1453': [makeLeader('ldr-ot-1', 'Mehmed II el Conquistador', 'Mehmed II', 'Estambul · Topkapı', 'Conquest of 1453', 'Dinastía Osmanlí', 'House of Osman', '1451–1481', 41.01, 28.98, 'M2', '#A51926', '#F4D898', '☪', DYNASTY_FLAGS.ottoman)],
  'ot-suleiman-1566': [makeLeader('ldr-ot-2', 'Solimán I · Mimar Sinan', 'Suleiman I · Sinan', 'Süleymaniye · Edad de Oro', 'Golden Age', 'Dinastía Osmanlí', 'House of Osman', '1520–1566', 41.01, 28.98, 'SI', '#0f766e', '#F8E2A6', '🕌', DYNASTY_FLAGS.ottoman)],
  'ot-tanzimat-1878': [makeLeader('ldr-ot-3', 'Abdülhamid II', 'Abdulhamid II', 'Tanzimat y Ferrocarril del Hiyaz', 'Late Reforms', 'Dinastía Osmanlí', 'House of Osman', '1876–1909', 41.01, 28.98, 'AH', '#A51926', '#F4D898', '☪', DYNASTY_FLAGS.ottoman)],
};

/** Unified getter returning dynasty leaders (and real bust portraits for Rome!) for ANY civilization epoch. */
export function getLeadersForWorldEpoch(worldId: HistoricalWorldId, epochId: string): DynastyLeaderEntry[] {
  if (worldId === 'roma') {
    const roms = ROMAN_EPOCH_EMPERORS[epochId] ?? [];
    return roms.map((emp) => ({
      id: emp.id,
      name: emp.name,
      title: emp.title,
      dynasty: { es: 'Imperio Romano', en: 'Roman Empire' },
      reign: emp.reign,
      lat: emp.lat,
      lng: emp.lng,
      monogram: emp.name.es.slice(0, 2).toUpperCase(),
      primary: '#8C1D2D',
      secondary: '#F2D38B',
      glyph: '🦅',
      flagSvg: DYNASTY_FLAGS.roma,
      bustUrl: emp.bustUrl,
    }));
  }
  return DYNASTY_LEADERS_BY_EPOCH[epochId] ?? [];
}

/** Ornate gilded SVG heraldic shield medallion for non-portrait dynasty leaders (Age-of-Empires feel). */
export function getLeaderMedallionInnerHtml(leader: DynastyLeaderEntry): string {
  if (leader.bustUrl) {
    return `<img src="${leader.bustUrl}" alt="${leader.name.es}" style="width:100%;height:100%;object-fit:cover;object-position:center 18%;border-radius:9999px;display:block;" />`;
  }
  return `<span style="
    width:100%;height:100%;border-radius:9999px;
    background:radial-gradient(circle at 35% 30%, ${leader.primary}, #090b10 92%);
    display:grid;place-items:center;
    font-family:Georgia,serif;color:${leader.secondary};
    font-size:15px;font-weight:700;text-shadow:0 1px 4px #000;
  ">${leader.glyph}</span>`;
}

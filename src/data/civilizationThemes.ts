import type { BilingualText } from '@/types/harq';
import type { HistoricalWorldId } from './moroccoWorld';

export interface CivMonumentPin {
  id: string;
  year: number;
  yearLabel: string;
  name: BilingualText;
  city: string;
  lat: number;
  lng: number;
  miniUrl: string;
  note: BilingualText;
  kind?: 'wall' | 'arch';
}

export interface CivThemeConfig {
  id: HistoricalWorldId;
  primary: string;
  gold: string;
  bgTint: string;
  heroTitle: BilingualText;
  heroSubtitle: BilingualText;
  heroImage: string;
  rings: [
    { label: BilingualText; value: string; pct: number },
    { label: BilingualText; value: string; pct: number },
    { label: BilingualText; value: string; pct: number },
  ];
  navalTitle: BilingualText;
  navalDetail: BilingualText;
  armyTitle: BilingualText;
  armyDetail: BilingualText;
  symbols: { label: BilingualText; glyph: string }[];
  compassPos: { lat: number; lng: number };
  monuments: CivMonumentPin[];
  supportsExplorers?: boolean;
}

/**
 * Free-floating illustrated SVG naval warships & cavalry/soldier pieces (ZERO black boxes!).
 * Designed to sit directly over ocean/terrain with soft drop-shadow & animated wake/march VFX.
 */
export function getCivShipSvg(worldId: HistoricalWorldId, width = 56, height = 42): string {
  const drop = 'filter:drop-shadow(0 8px 10px rgba(0,0,0,0.68)) drop-shadow(0 0 8px rgba(240,206,132,0.22));';
  switch (worldId) {
    case 'roma':
    case 'grecia': {
      const sailTint = worldId === 'grecia' ? '#dbeafe' : '#fbf3df';
      const emblem = worldId === 'grecia' ? '#1d4ed8' : '#a62b3e';
      return `<svg viewBox="0 0 72 52" width="${width}" height="${height}" style="${drop}" fill="none" aria-hidden="true">
        <path d="M4 44c8 0 10-3 17-3s9 3 17 3 9-3 17-3 7 3 13 3" stroke="#9cd6ff" stroke-width="1.7" stroke-linecap="round" opacity="0.88"/>
        <path d="M16 34l-3 9M22 34l-3 9M28 34l-3 9M34 34l-3 9M40 34l-3 9M46 34l-3 9" stroke="#e9c882" stroke-width="1.35"/>
        <path d="M8 31l10 6h36l13-9-5-2-5 3H21l-8-9-5 11z" fill="#7c281c" stroke="#f2d38f" stroke-width="1.35" stroke-linejoin="round"/>
        <path d="M62 28l7 1-4 4" fill="#f2d38f"/>
        <line x1="34" y1="29" x2="34" y2="5" stroke="#dbb46e" stroke-width="2.2"/>
        <path d="M16 11c12-3 24-3 36 0-3 7-3 12 0 17-12-3-24-3-36 0 3-5 3-10 0-17z" fill="${sailTint}" stroke="#c9a259" stroke-width="1.1"/>
        <path d="M29 14h10M34 11v15" stroke="${emblem}" stroke-width="2.5"/>
        <path d="M34 5l11 3-11 2.5z" fill="${emblem}"/>
      </svg>`;
    }
    case 'marruecos':
    case 'al-andalus':
      return `<svg viewBox="0 0 72 52" width="${width}" height="${height}" style="${drop}" fill="none" aria-hidden="true">
        <path d="M4 44c8 0 10-3 17-3s9 3 17 3 9-3 17-3 7 3 13 3" stroke="#9cd6ff" stroke-width="1.7" stroke-linecap="round" opacity="0.88"/>
        <path d="M10 34l9 5h33l12-8-6-2H21l-6-6-5 11z" fill="#6d3a20" stroke="#f2d38f" stroke-width="1.3"/>
        <line x1="32" y1="30" x2="32" y2="7" stroke="#d9b26a" stroke-width="2"/>
        <line x1="48" y1="31" x2="48" y2="14" stroke="#d9b26a" stroke-width="1.6"/>
        <path d="M14 29L36 6l12 23c-10-2-22-2-34 0z" fill="#faf2de" stroke="#c89e52" stroke-width="1.1"/>
        <path d="M40 30l12-16 8 16c-6-1-13-1-20 0z" fill="#f3e7cb" stroke="#c89e52" stroke-width="1"/>
        <path d="M32 7l10 2-10 3z" fill="#147a59"/>
      </svg>`;
    case 'reino-unido':
    case 'francia': {
      const flag = worldId === 'reino-unido' ? '#b91c2e' : '#1d4ed8';
      return `<svg viewBox="0 0 74 54" width="${width}" height="${height}" style="${drop}" fill="none" aria-hidden="true">
        <path d="M4 46c8 0 10-3 18-3s9 3 17 3 9-3 17-3 7 3 14 3" stroke="#9fd8ff" stroke-width="1.7" stroke-linecap="round" opacity="0.88"/>
        <path d="M11 33l8 9h36l11-9-4-4-7 2H19l-5-5-3 7z" fill="#4f2f19" stroke="#e9c882" stroke-width="1.3"/>
        <path d="M18 35h38" stroke="#f3d997" stroke-width="1.3" stroke-dasharray="3 3"/>
        <line x1="25" y1="31" x2="25" y2="11" stroke="#c9a259" stroke-width="1.8"/>
        <line x1="40" y1="31" x2="40" y2="6" stroke="#c9a259" stroke-width="2"/>
        <line x1="54" y1="31" x2="54" y2="14" stroke="#c9a259" stroke-width="1.6"/>
        <path d="M17 15h16c-1 5-1 8 0 12H17c1-4 1-7 0-12z" fill="#fcf8ed" stroke="#c09a54" stroke-width="0.9"/>
        <path d="M31 10h18c-2 6-2 11 0 18H31c2-7 2-12 0-18z" fill="#fcf8ed" stroke="#c09a54" stroke-width="0.9"/>
        <path d="M49 17h12c-1 4-1 7 0 10H49c1-3 1-6 0-10z" fill="#fcf8ed" stroke="#c09a54" stroke-width="0.9"/>
        <path d="M40 6l12 2.5-12 3z" fill="${flag}"/>
      </svg>`;
    }
    case 'egipto':
      return `<svg viewBox="0 0 72 52" width="${width}" height="${height}" style="${drop}" fill="none" aria-hidden="true">
        <path d="M4 44c8 0 10-3 17-3s9 3 17 3 9-3 17-3 7 3 13 3" stroke="#9cd6ff" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M8 24c4 14 14 18 28 18s24-4 28-18l-6 1c-5 8-12 11-22 11S19 33 14 25l-6-1z" fill="#c08a28" stroke="#fff0c0" stroke-width="1.3"/>
        <line x1="36" y1="36" x2="36" y2="8" stroke="#e9c882" stroke-width="2"/>
        <path d="M22 14h28c-2 6-2 10 0 15H22c2-5 2-9 0-15z" fill="#fef4d7" stroke="#c08a28" stroke-width="1.1"/>
        <circle cx="36" cy="21" r="4" fill="#d97706"/>
      </svg>`;
    default: {
      // Spanish Galleon / Portuguese Caravela with Red Cross on white billowing sails!
      const crossColor = worldId === 'portugal' ? '#b91c1c' : '#a61e2e';
      return `<svg viewBox="0 0 74 54" width="${width}" height="${height}" style="${drop}" fill="none" aria-hidden="true">
        <path d="M4 46c8 0 10-3 18-3s9 3 17 3 9-3 17-3 7 3 14 3" stroke="#9fd8ff" stroke-width="1.7" stroke-linecap="round" opacity="0.9"/>
        <path d="M12 34l9 8h33l11-9-5-4-6 3H20l-5-7-3 9z" fill="#5b3218" stroke="#f0cf88" stroke-width="1.3"/>
        <line x1="28" y1="31" x2="28" y2="9" stroke="#d9b26a" stroke-width="1.9"/>
        <line x1="46" y1="31" x2="46" y2="13" stroke="#d9b26a" stroke-width="1.7"/>
        <path d="M16 12c10-2 20-2 26 0-2 7-2 12 0 17-8-2-18-2-26 0 2-5 2-10 0-17z" fill="#fdf8ec" stroke="#c69e56" stroke-width="1"/>
        <path d="M22 15l13 11M35 15L22 26" stroke="${crossColor}" stroke-width="2.1"/>
        <path d="M41 16c6-1 13-1 18 0-1 5-1 8 0 12-6-1-12-1-18 0 1-4 1-7 0-12z" fill="#fdf8ec" stroke="#c69e56" stroke-width="0.9"/>
        <path d="M28 9l10 2.5-10 2.5z" fill="${crossColor}"/>
      </svg>`;
    }
  }
}

/**
 * Free-floating illustrated SVG army / cavalry pieces (ZERO black square frames!).
 */
export function getCivArmySvg(worldId: HistoricalWorldId, width = 46, height = 46): string {
  const drop = 'filter:drop-shadow(0 8px 10px rgba(0,0,0,0.72));';
  switch (worldId) {
    case 'marruecos':
    case 'al-andalus': {
      const banner = worldId === 'marruecos' ? '#b91c2e' : '#147a59';
      return `<svg viewBox="0 0 56 54" width="${width}" height="${height}" style="${drop}" fill="none" aria-hidden="true">
        <ellipse cx="27" cy="49" rx="16" ry="3.5" fill="rgba(0,0,0,0.45)"/>
        <path d="M12 40c2-8 6-12 16-12l11-6 6 2-3 5-5 1-2 10-4 7h-3l2-7h-9l-3 7h-3l2-8-6 1-1-3z" fill="#b47a44" stroke="#f0d296" stroke-width="1.2"/>
        <path d="M25 28v-8c0-3 2-5 5-5s4 2 4 5v8" fill="#f7f0de" stroke="#c99f54" stroke-width="1.1"/>
        <circle cx="30" cy="13" r="4" fill="#e9c882" stroke="#5b3d12" stroke-width="1"/>
        <line x1="36" y1="32" x2="40" y2="5" stroke="#f0cf88" stroke-width="1.8"/>
        <path d="M40 6l13 3-3 5-10-1z" fill="${banner}" stroke="#f7df9d" stroke-width="0.9"/>
      </svg>`;
    }
    case 'reino-unido':
    case 'francia': {
      const coat = worldId === 'reino-unido' ? '#b91c2e' : '#1d4ed8';
      return `<svg viewBox="0 0 52 54" width="${width}" height="${height}" style="${drop}" fill="none" aria-hidden="true">
        <ellipse cx="24" cy="49" rx="13" ry="3" fill="rgba(0,0,0,0.45)"/>
        <path d="M16 46v-13h10v13h-3v-7h-4v7h-3z" fill="#e5e7eb" stroke="#1e293b" stroke-width="1"/>
        <rect x="15" y="21" width="12" height="13" rx="2" fill="${coat}" stroke="#f4d898" stroke-width="1.2"/>
        <path d="M15 21l12 12M27 21L15 33" stroke="#f8fafc" stroke-width="1.4"/>
        <circle cx="21" cy="16" r="3.8" fill="#f3d2b0"/>
        <path d="M16 14c0-5 10-5 10 0H16z" fill="#18181b" stroke="#f0cf88" stroke-width="1"/>
        <line x1="33" y1="45" x2="33" y2="7" stroke="#f0cf88" stroke-width="1.8"/>
        <path d="M33 8h13v8H33z" fill="${coat}" stroke="#f8fafc" stroke-width="1"/>
      </svg>`;
    }
    case 'roma':
    case 'grecia': {
      const cape = worldId === 'grecia' ? '#1d4ed8' : '#a62b3e';
      return `<svg viewBox="0 0 52 54" width="${width}" height="${height}" style="${drop}" fill="none" aria-hidden="true">
        <ellipse cx="24" cy="49" rx="14" ry="3" fill="rgba(0,0,0,0.48)"/>
        <path d="M15 11c2-8 14-8 16 0-5-2-11-2-16 0z" fill="${cape}" stroke="#f5d996" stroke-width="1.2"/>
        <path d="M15 22a8 8 0 0 1 16 0v6h-3v-3h-3v6h-4v-6h-3v3h-3v-6z" fill="#dfb96d" stroke="#573a0d" stroke-width="1.2"/>
        <rect x="13" y="30" width="14" height="17" rx="3" fill="${cape}" stroke="#f4d898" stroke-width="1.5"/>
        <path d="M20 33l2.2 5.5-2.2 5.5-2.2-5.5z" fill="#f4d898"/>
        <line x1="37" y1="47" x2="37" y2="6" stroke="#f4d898" stroke-width="2"/>
        <path d="M30 10l7-5 7 5-3.5 2h-7z" fill="#fff0bd" stroke="#8a621c" stroke-width="0.9"/>
      </svg>`;
    }
    default: {
      // Conquistador / Tercio / Navigator standard
      return `<svg viewBox="0 0 52 54" width="${width}" height="${height}" style="${drop}" fill="none" aria-hidden="true">
        <ellipse cx="24" cy="49" rx="13" ry="3" fill="rgba(0,0,0,0.45)"/>
        <path d="M14 19c1-6 13-6 14 0l4 2-18 0z" fill="#94a3b8" stroke="#f0cf88" stroke-width="1.1"/>
        <circle cx="21" cy="23" r="3.6" fill="#e9c8a4"/>
        <path d="M15 27h12l2 12H13l2-12z" fill="#475569" stroke="#f0cf88" stroke-width="1.2"/>
        <path d="M17 39l-1 9M25 39l1 9" stroke="#1e293b" stroke-width="3"/>
        <line x1="34" y1="47" x2="34" y2="6" stroke="#f0cf88" stroke-width="1.8"/>
        <path d="M34 7h14v10H34z" fill="#f5f0e1" stroke="#a61e2e" stroke-width="1"/>
        <path d="M35 8l12 8M47 8L35 16" stroke="#a61e2e" stroke-width="2"/>
      </svg>`;
    }
  }
}

export const CIV_THEMES: Record<HistoricalWorldId, CivThemeConfig> = {
  roma: {
    id: 'roma',
    primary: '#A62B3E',
    gold: '#E8C678',
    bgTint: 'rgba(58, 16, 24, 0.56)',
    heroTitle: { es: 'IMPERIVM ROMANVM', en: 'ROMAN EMPIRE' },
    heroSubtitle: { es: 'Roma · Mare Nostrum · Limes Imperial', en: 'Rome · Mare Nostrum · Imperial Limes' },
    heroImage: 'assets/works/colosseum.jpg',
    rings: [
      { label: { es: 'Fundación', en: 'Founded' }, value: '753 a.C.', pct: 88 },
      { label: { es: 'Apogeo', en: 'Zenith' }, value: '5,0M km²', pct: 92 },
      { label: { es: 'Dominio', en: 'Control' }, value: 'Mare Nostrum', pct: 96 },
    ],
    navalTitle: { es: 'Classis Romana', en: 'Classis Romana' },
    navalDetail: { es: 'Flotas de Miseno, Rávena y Alejandría asegurando el comercio y las invasiones por mar.', en: 'Misenum, Ravenna & Alexandria fleets securing Mediterranean crossings.' },
    armyTitle: { es: 'Legiones Imperiales', en: 'Imperial Legions' },
    armyDetail: { es: '30–33 legiones, calzadas pétreas y el Limes fortificado (Muralla de Adriano, 122 d.C.).', en: '30–33 legions, paved viae and fortified Limes (Hadrian’s Wall, 122 AD).' },
    symbols: [
      { label: { es: 'Águila Aquila', en: 'Aquila Eagle' }, glyph: '🦅' },
      { label: { es: 'Gladius', en: 'Gladius' }, glyph: '⚔' },
      { label: { es: 'Trirreme', en: 'Trireme' }, glyph: '⛵' },
      { label: { es: 'Limes', en: 'Limes' }, glyph: '🏰' },
      { label: { es: 'Laurel', en: 'Laurel' }, glyph: '🏛' },
      { label: { es: 'SPQR', en: 'SPQR' }, glyph: '🛡' },
    ],
    compassPos: { lat: 35.0, lng: 18.2 },
    monuments: [
      { id: 'rom-pont', year: -19, yearLabel: '19 a.C.', name: { es: 'Pont du Gard', en: 'Pont du Gard' }, city: 'Nimes', lat: 43.9476, lng: 4.535, miniUrl: 'assets/miniatures3d/pont-du-gard.webp', note: { es: 'Acueducto de tres niveles sobre el Gardon.', en: 'Three-tier aqueduct bridge.' } },
      { id: 'rom-coliseo', year: 80, yearLabel: '80 d.C.', name: { es: 'Coliseo', en: 'Colosseum' }, city: 'Roma', lat: 41.8902, lng: 12.4922, miniUrl: 'assets/miniatures3d/coliseo.webp', note: { es: 'Anfiteatro Flavio (~50.000 espectadores).', en: 'Flavian Amphitheatre.' } },
      { id: 'rom-segovia', year: 98, yearLabel: '98 d.C.', name: { es: 'Acueducto de Segovia', en: 'Segovia Aqueduct' }, city: 'Hispania', lat: 40.9481, lng: -4.1178, miniUrl: 'assets/miniatures3d/acueducto-segovia.webp', note: { es: 'Sillares de granito sin argamasa.', en: 'Dry-jointed granite arcade.' } },
      { id: 'rom-timgad', year: 100, yearLabel: '100 d.C.', name: { es: 'Timgad', en: 'Timgad' }, city: 'Numidia', lat: 35.485, lng: 6.4686, miniUrl: 'assets/miniatures3d/timgad.webp', note: { es: 'Trazado ortogonal militar de Trajano.', en: 'Trajan’s orthogonal colony.' } },
      { id: 'rom-hadrian', year: 122, yearLabel: '122 d.C.', name: { es: 'Muralla de Adriano', en: "Hadrian's Wall" }, city: 'Britannia', lat: 55.0241, lng: -2.2923, miniUrl: 'assets/miniatures3d/volubilis.webp', kind: 'wall', note: { es: 'Limes de 117 km de costa a costa.', en: '117 km stone frontier wall.' } },
      { id: 'rom-panteon', year: 125, yearLabel: '125 d.C.', name: { es: 'Panteón', en: 'Pantheon' }, city: 'Roma', lat: 41.8986, lng: 12.4769, miniUrl: 'assets/miniatures3d/panteon.webp', note: { es: 'Cúpula de hormigón sin armar (43,3 m).', en: 'Unreinforced concrete dome.' } },
      { id: 'rom-leptis', year: 193, yearLabel: '193 d.C.', name: { es: 'Leptis Magna', en: 'Leptis Magna' }, city: 'Tripolitania', lat: 32.6392, lng: 14.2906, miniUrl: 'assets/miniatures3d/leptis-magna.webp', note: { es: 'Foro y basílica severianos.', en: 'Severan forum & basilica.' } },
      { id: 'rom-termas', year: 216, yearLabel: '216 d.C.', name: { es: 'Termas de Caracalla', en: 'Baths of Caracalla' }, city: 'Roma', lat: 41.879, lng: 12.4924, miniUrl: 'assets/miniatures3d/termas.webp', note: { es: 'Complejo termal de 11 hectáreas.', en: 'Monumental 11 ha bath complex.' } },
      { id: 'rom-eldjem', year: 238, yearLabel: '238 d.C.', name: { es: 'El Djem', en: 'El Djem' }, city: 'África', lat: 35.2964, lng: 10.7069, miniUrl: 'assets/miniatures3d/el-djem.webp', note: { es: 'Anfiteatro norteafricano de sillería.', en: 'Three-tier stone amphitheatre.' } },
      { id: 'rom-split', year: 305, yearLabel: '305 d.C.', name: { es: 'Palacio de Diocleciano', en: "Diocletian's Palace" }, city: 'Split', lat: 43.5081, lng: 16.4402, miniUrl: 'assets/miniatures3d/palacio-diocleciano.webp', note: { es: 'Fortaleza imperial de retiro.', en: 'Imperial retirement fortress.' } },
    ],
  },
  marruecos: {
    id: 'marruecos',
    primary: '#147A59',
    gold: '#DFC27C',
    bgTint: 'rgba(10, 44, 34, 0.56)',
    heroTitle: { es: 'AL-MAGHRIB · FEZ Y MARRAKECH', en: 'AL-MAGHRIB · FEZ & MARRAKECH' },
    heroSubtitle: { es: 'Capitales Imperiales · Almorávides, Almohades, Saadíes', en: 'Imperial Capitals · Almoravids, Almohads, Saadians' },
    heroImage: 'assets/works/kutubiyya.jpg',
    rings: [
      { label: { es: 'Fundación Fez', en: 'Fez Founded' }, value: '789 d.C.', pct: 84 },
      { label: { es: 'Apogeo', en: 'Peak' }, value: '2,0M km²', pct: 88 },
      { label: { es: 'Al-Qarawiyyin', en: 'Al-Qarawiyyin' }, value: '859 d.C.', pct: 95 },
    ],
    navalTitle: { es: 'Galera Magrebí del Estrecho', en: 'Maghrebi Strait Galley' },
    navalDetail: { es: 'Control del Estrecho de Gibraltar y rutas atlánticas hacia al-Ándalus.', en: 'Strait of Gibraltar crossings & Atlantic corridors.' },
    armyTitle: { es: 'Caballería Bereber y Eje Sahariano', en: 'Barb Cavalry & Saharan Axis' },
    armyDetail: { es: 'Jinetes con estandarte imperial enlazando Marrakech, Fez, Tlemcén y Tombuctú.', en: 'Mounted forces linking Marrakech, Fez, Seville & Timbuktu.' },
    symbols: [
      { label: { es: 'Estrella Zellij', en: 'Zellij Star' }, glyph: '✦' },
      { label: { es: 'Jambiyas', en: 'Crossed Blades' }, glyph: '⚔' },
      { label: { es: 'Alminar', en: 'Minaret' }, glyph: '🕌' },
      { label: { es: 'Galera', en: 'Galley' }, glyph: '⛵' },
      { label: { es: 'Caravana', en: 'Caravan' }, glyph: '🐪' },
      { label: { es: 'Sello Real', en: 'Royal Seal' }, glyph: '◈' },
    ],
    compassPos: { lat: 36.2, lng: -12.4 },
    monuments: [
      { id: 'ma-volubilis', year: 788, yearLabel: '788', name: { es: 'Volubilis / Walili', en: 'Volubilis' }, city: 'Mequinez', lat: 34.073, lng: -5.554, miniUrl: 'assets/miniatures3d/volubilis.webp', note: { es: 'Sede inicial idrisí junto a la urbe romana.', en: 'Early Idrisid seat.' } },
      { id: 'ma-kutubiyya', year: 1158, yearLabel: '1158', name: { es: 'Kutubiyya', en: 'Koutoubia' }, city: 'Marrakech', lat: 31.624, lng: -7.993, miniUrl: 'assets/miniatures3d/kutubiyya.webp', note: { es: 'Alminar almohade de 77 m.', en: 'Almohad landmark minaret.' } },
      { id: 'ma-hassan', year: 1199, yearLabel: '1199', name: { es: 'Torre Hassan', en: 'Hassan Tower' }, city: 'Rabat', lat: 34.024, lng: -6.822, miniUrl: 'assets/miniatures3d/torre-hassan.webp', note: { es: 'Gran mezquita monumental de Yaqub al-Mansur.', en: 'Ribat al-Fath monumental tower.' } },
      { id: 'ma-hassanii', year: 1993, yearLabel: '1993', name: { es: 'Hassan II', en: 'Hassan II' }, city: 'Casablanca', lat: 33.608, lng: -7.632, miniUrl: 'assets/miniatures3d/hassan-ii.webp', note: { es: 'Alminar contemporáneo de 210 m sobre el mar.', en: '210 m oceanfront minaret.' } },
    ],
  },
  espana: {
    id: 'espana',
    primary: '#9B1C2E',
    gold: '#ECC978',
    bgTint: 'rgba(54, 14, 22, 0.56)',
    heroTitle: { es: 'MONARQUÍA HISPÁNICA · CONQUISTADORES', en: 'SPANISH EMPIRE · CONQUISTADORES' },
    heroSubtitle: { es: 'De Toledo y Sevilla a América y el Pacífico (1492–1776)', en: 'From Toledo & Seville to the Americas & Pacific' },
    heroImage: 'assets/works/el-escorial.jpg',
    rings: [
      { label: { es: 'Unión / 1492', en: '1492' }, value: '1492', pct: 86 },
      { label: { es: 'Apogeo', en: 'Peak' }, value: '13,7M km²', pct: 95 },
      { label: { es: 'Expediciones', en: 'Routes' }, value: '27 rutas', pct: 90 },
    ],
    navalTitle: { es: 'Flota de Indias y Galeón de Manila', en: 'Treasure Fleet & Manila Galleon' },
    navalDetail: { es: 'Sevilla–Canarias–Veracruz–Cartagena y cruce del Pacífico hacia Filipinas.', en: 'Atlantic & Pacific trade networks across both hemispheres.' },
    armyTitle: { es: 'Tercios de Flandes y Expediciones', en: 'Tercios & Expeditions' },
    armyDetail: { es: 'Infantería de picas y mosquetes; consulta la pestaña Conquistadores para las 27 rutas documentadas.', en: 'Explore the Conquistadores tab for 27 verified routes & indigenous perspective.' },
    symbols: [
      { label: { es: 'Cruz Borgoña', en: 'Burgundy Cross' }, glyph: '✠' },
      { label: { es: 'Galeón', en: 'Galleon' }, glyph: '⛵' },
      { label: { es: 'Tercios', en: 'Tercios' }, glyph: '⚔' },
      { label: { es: 'El Escorial', en: 'El Escorial' }, glyph: '🏛' },
      { label: { es: 'Brújula', en: 'Compass' }, glyph: '🧭' },
      { label: { es: 'Plus Ultra', en: 'Plus Ultra' }, glyph: '🛡' },
    ],
    compassPos: { lat: 24.5, lng: -44.0 },
    supportsExplorers: true,
    monuments: [
      { id: 'es-cordoba', year: 785, yearLabel: '785', name: { es: 'Mezquita de Córdoba', en: 'Córdoba Mosque' }, city: 'Córdoba', lat: 37.878, lng: -4.779, miniUrl: 'assets/miniatures3d/mezquita-cordoba.webp', note: { es: 'Bosque de arcos bícromos.', en: 'Double-tier polychrome arches.' } },
      { id: 'es-alhambra', year: 1354, yearLabel: '1354', name: { es: 'Alhambra', en: 'Alhambra' }, city: 'Granada', lat: 37.176, lng: -3.588, miniUrl: 'assets/miniatures3d/alhambra.webp', note: { es: 'Palacios nazaríes y patios del agua.', en: 'Nasrid palace complex.' } },
      { id: 'es-escorial', year: 1584, yearLabel: '1584', name: { es: 'El Escorial', en: 'El Escorial' }, city: 'Madrid', lat: 40.589, lng: -4.147, miniUrl: 'assets/miniatures3d/el-escorial.webp', note: { es: 'Monasterio-palacio de Felipe II.', en: 'Philip II’s royal monastery.' } },
      { id: 'es-sagrada', year: 1882, yearLabel: '1882–', name: { es: 'Sagrada Familia', en: 'Sagrada Familia' }, city: 'Barcelona', lat: 41.403, lng: 2.174, miniUrl: 'assets/miniatures3d/sagrada-familia.webp', note: { es: 'Obra maestra de Antoni Gaudí.', en: 'Gaudí’s modernist basilica.' } },
    ],
  },
  'reino-unido': {
    id: 'reino-unido',
    primary: '#8F1D32',
    gold: '#E7C882',
    bgTint: 'rgba(18, 28, 46, 0.6)',
    heroTitle: { es: 'IMPERIO BRITÁNICO · LONDON', en: 'BRITISH EMPIRE · LONDON' },
    heroSubtitle: { es: 'Royal Navy, East India Company y Mancomunidad', en: 'Royal Navy, East India Company & Commonwealth' },
    heroImage: 'assets/works/big-ben.jpg',
    rings: [
      { label: { es: 'Londinium', en: 'Londinium' }, value: '43 d.C.', pct: 80 },
      { label: { es: 'Apogeo 1922', en: 'Peak 1922' }, value: '35,5M km²', pct: 100 },
      { label: { es: 'Flota', en: 'Naval' }, value: 'Royal Navy', pct: 98 },
    ],
    navalTitle: { es: 'Royal Navy · Navíos de Línea', en: 'Royal Navy · Ships of the Line' },
    navalDetail: { es: 'Escuadras del Atlántico, Índico y canal de Suez garantizando supremacía oceánica.', en: 'Atlantic, Indian Ocean & Suez naval squadrons.' },
    armyTitle: { es: 'Expediciones y Compañía de Indias', en: 'Expeditions & East India Co.' },
    armyDetail: { es: 'Rutas hacia Norteamérica, India, Australia y eje El Cairo–El Cabo.', en: 'Routes linking London, Quebec, Bengal, Cape Town & Sydney.' },
    symbols: [
      { label: { es: 'Corona', en: 'Crown' }, glyph: '♛' },
      { label: { es: 'Ancla', en: 'Anchor' }, glyph: '⚓' },
      { label: { es: 'Navío', en: 'Frigate' }, glyph: '⛵' },
      { label: { es: 'Sable', en: 'Sabre' }, glyph: '⚔' },
      { label: { es: 'Parlamento', en: 'Westminster' }, glyph: '🏛' },
      { label: { es: 'Union Jack', en: 'Union Jack' }, glyph: '🛡' },
    ],
    compassPos: { lat: 36.0, lng: -28.0 },
    supportsExplorers: true,
    monuments: [
      { id: 'uk-bigben', year: 1859, yearLabel: '1859', name: { es: 'Palacio de Westminster', en: 'Westminster' }, city: 'Londres', lat: 51.5, lng: -0.124, miniUrl: 'assets/miniatures3d/big-ben.webp', note: { es: 'Torre Isabel / Big Ben.', en: 'Gothic Revival Parliament.' } },
      { id: 'uk-sydney', year: 1973, yearLabel: '1973', name: { es: 'Ópera de Sídney', en: 'Sydney Opera House' }, city: 'Sídney', lat: -33.857, lng: 151.215, miniUrl: 'assets/miniatures3d/opera-sidney.webp', note: { es: 'Icono de la Commonwealth.', en: 'Utzon’s harbor shells.' } },
    ],
  },
  francia: {
    id: 'francia',
    primary: '#1E4E9C',
    gold: '#E9C982',
    bgTint: 'rgba(14, 24, 52, 0.58)',
    heroTitle: { es: 'EMPIRE FRANÇAIS · PARIS', en: 'FRENCH EMPIRE · PARIS' },
    heroSubtitle: { es: 'Nueva Francia, Grande Armée y Magreb–Indochina', en: 'New France, Grande Armée & Overseas Empire' },
    heroImage: 'assets/works/notre-dame.jpg',
    rings: [
      { label: { es: 'París', en: 'Paris' }, value: '987', pct: 85 },
      { label: { es: 'Apogeo', en: 'Peak' }, value: '11,5M km²', pct: 90 },
      { label: { es: 'Flota Real', en: 'Fleet' }, value: '2 océanos', pct: 88 },
    ],
    navalTitle: { es: 'Marine Royale · Expediciones', en: 'French Navy · Expeditions' },
    navalDetail: { es: 'Rutas hacia Quebec, Luisiana, Argel, Dakar e Indochina.', en: 'Atlantic, Mediterranean & Indochina maritime routes.' },
    armyTitle: { es: 'Grande Armée y Ejércitos', en: 'Grande Armée' },
    armyDetail: { es: 'Campañas continentales desde París hasta Austerlitz y Moscú.', en: 'Continental campaigns across Europe.' },
    symbols: [
      { label: { es: 'Flor de Lis', en: 'Fleur-de-lis' }, glyph: '⚜' },
      { label: { es: 'Navío Real', en: 'Man-of-War' }, glyph: '⛵' },
      { label: { es: 'Sable', en: 'Sabre' }, glyph: '⚔' },
      { label: { es: 'Notre-Dame', en: 'Notre-Dame' }, glyph: '⛪' },
      { label: { es: 'Arco', en: 'Triumph Arch' }, glyph: '🏛' },
      { label: { es: 'Tricolor', en: 'Tricolor' }, glyph: '🛡' },
    ],
    compassPos: { lat: 43.0, lng: -26.0 },
    supportsExplorers: true,
    monuments: [
      { id: 'fr-nd', year: 1163, yearLabel: '1163', name: { es: 'Notre-Dame', en: 'Notre-Dame' }, city: 'París', lat: 48.853, lng: 2.349, miniUrl: 'assets/miniatures3d/notre-dame.webp', note: { es: 'Catedral gótica de la Île de la Cité.', en: 'Gothic cathedral of Paris.' } },
      { id: 'fr-op', year: 1875, yearLabel: '1875', name: { es: 'Ópera Garnier', en: 'Palais Garnier' }, city: 'París', lat: 48.872, lng: 2.332, miniUrl: 'assets/miniatures3d/opera-garnier.webp', note: { es: 'Beaux-Arts del II Imperio.', en: 'Second Empire landmark.' } },
      { id: 'fr-eiffel', year: 1889, yearLabel: '1889', name: { es: 'Torre Eiffel', en: 'Eiffel Tower' }, city: 'París', lat: 48.858, lng: 2.294, miniUrl: 'assets/miniatures3d/torre-eiffel.webp', note: { es: 'Ingeniería en hierro pudelado.', en: '1889 Expo iron tower.' } },
    ],
  },
  grecia: {
    id: 'grecia',
    primary: '#1E5B94',
    gold: '#EFE2BC',
    bgTint: 'rgba(14, 30, 54, 0.56)',
    heroTitle: { es: 'HELLAS · ACRÓPOLIS Y EGEO', en: 'HELLAS · ACROPOLIS & AEGEAN' },
    heroSubtitle: { es: 'Polis clásicas y ligas marítimas del Egeo', en: 'Classical poleis & Aegean maritime leagues' },
    heroImage: 'assets/works/parthenon.jpg',
    rings: [
      { label: { es: 'Clasicismo', en: 'Classical' }, value: '447 a.C.', pct: 90 },
      { label: { es: 'Helénico', en: 'Hellenistic' }, value: '5,2M km²', pct: 86 },
      { label: { es: 'Polis', en: 'Poleis' }, value: 'Egeo', pct: 94 },
    ],
    navalTitle: { es: 'Trirremes Atenienses', en: 'Athenian Triremes' },
    navalDetail: { es: 'Dominio comercial y naval en el mar Egeo y el Mediterráneo oriental.', en: 'Aegean & Eastern Mediterranean sea routes.' },
    armyTitle: { es: 'Falange Hoplita', en: 'Hoplite Phalanx' },
    armyDetail: { es: 'Infantería de bronce y campañas macedonias hasta Persia e India.', en: 'Bronze phalanx and Hellenistic expansion.' },
    symbols: [
      { label: { es: 'Búho Atenea', en: 'Owl' }, glyph: '🦉' },
      { label: { es: 'Trirreme', en: 'Trireme' }, glyph: '⛵' },
      { label: { es: 'Lanza', en: 'Spear' }, glyph: '⚔' },
      { label: { es: 'Partenón', en: 'Parthenon' }, glyph: '🏛' },
      { label: { es: 'Laurel', en: 'Laurel' }, glyph: '✦' },
      { label: { es: 'Escudo', en: 'Hoplon' }, glyph: '🛡' },
    ],
    compassPos: { lat: 35.8, lng: 24.5 },
    monuments: [
      { id: 'gr-partenon', year: -438, yearLabel: '438 a.C.', name: { es: 'Partenón', en: 'Parthenon' }, city: 'Atenas', lat: 37.971, lng: 23.726, miniUrl: 'assets/miniatures3d/partenon.webp', note: { es: 'Templo dórico de mármol pentélico.', en: 'Pentelic marble Doric temple.' } },
    ],
  },
  egipto: {
    id: 'egipto',
    primary: '#B58428',
    gold: '#F6E09C',
    bgTint: 'rgba(42, 30, 12, 0.56)',
    heroTitle: { es: 'KEMET · VALLE DEL NILO', en: 'KEMET · NILE VALLEY' },
    heroSubtitle: { es: 'Reinos Antiguo, Medio, Nuevo y Ptolemaico', en: 'Old, Middle, New & Ptolemaic Kingdoms' },
    heroImage: 'assets/works/piramide-guiza.jpg',
    rings: [
      { label: { es: 'Guiza', en: 'Giza' }, value: '2570 a.C.', pct: 98 },
      { label: { es: 'Extensión', en: 'Extent' }, value: 'Nilo', pct: 86 },
      { label: { es: 'Dinastías', en: 'Dynasties' }, value: 'XXX+', pct: 94 },
    ],
    navalTitle: { es: 'Barcas Solares y del Nilo', en: 'Solar & Nile Barques' },
    navalDetail: { es: 'El Nilo como autopista fluvial unificando el Alto y Bajo Egipto.', en: 'Nile river trade linking Memphis, Thebes & Alexandria.' },
    armyTitle: { es: 'Carros Reales y Guarniciones', en: 'Royal Chariots' },
    armyDetail: { es: 'Fronteras del Levante, Sinaí y Nubia.', en: 'Levant, Sinai & Nubian garrisons.' },
    symbols: [
      { label: { es: 'Pirámide', en: 'Pyramid' }, glyph: '▲' },
      { label: { es: 'Barca', en: 'Barque' }, glyph: '⛵' },
      { label: { es: 'Sol Ra', en: 'Sun Disc' }, glyph: '☀' },
      { label: { es: 'Templo', en: 'Karnak' }, glyph: '🏛' },
      { label: { es: 'Ankh', en: 'Ankh' }, glyph: '☥' },
      { label: { es: 'Escudo', en: 'Shield' }, glyph: '🛡' },
    ],
    compassPos: { lat: 28.0, lng: 35.0 },
    monuments: [
      { id: 'eg-giza', year: -2570, yearLabel: '2570 a.C.', name: { es: 'Pirámide de Guiza', en: 'Great Pyramid' }, city: 'Guiza', lat: 29.979, lng: 31.134, miniUrl: 'assets/miniatures3d/piramide-guiza.webp', note: { es: 'Tumba de Keops.', en: 'Tomb of Khufu.' } },
      { id: 'eg-karnak', year: -1500, yearLabel: '1500 a.C.', name: { es: 'Templo de Karnak', en: 'Karnak' }, city: 'Luxor', lat: 25.718, lng: 32.657, miniUrl: 'assets/miniatures3d/templo-karnak.webp', note: { es: 'Sala hipóstila monumental.', en: 'Monumental hypostyle hall.' } },
    ],
  },
  'al-andalus': {
    id: 'al-andalus',
    primary: '#1F6E52',
    gold: '#E4C37A',
    bgTint: 'rgba(12, 42, 30, 0.56)',
    heroTitle: { es: 'AL-ÁNDALUS · CÓRDOBA Y GRANADA', en: 'AL-ANDALUS · CÓRDOBA & GRANADA' },
    heroSubtitle: { es: 'Emirato, Califato Omeya, Taifas y Reino Nazarí', en: 'Umayyad Caliphate, Taifas & Nasrid Granada' },
    heroImage: 'assets/works/alhambra.jpg',
    rings: [
      { label: { es: 'Califato', en: 'Caliphate' }, value: '929', pct: 90 },
      { label: { es: 'Córdoba', en: 'Córdoba' }, value: '785', pct: 92 },
      { label: { es: 'Granada', en: 'Granada' }, value: '1492', pct: 84 },
    ],
    navalTitle: { es: 'Flota de Pechina y Almería', en: 'Andalusian Fleet' },
    navalDetail: { es: 'Conexión marítima entre al-Ándalus, el Magreb y el Levante.', en: 'Mediterranean routes connecting Iberia & North Africa.' },
    armyTitle: { es: 'Aceifas y Fortalezas Andalusíes', en: 'Frontier Fortresses' },
    armyDetail: { es: 'Red de alcazabas, albarranas y murallas desde Lisboa hasta Almería.', en: 'Fortified alcazabas across the Iberian Peninsula.' },
    symbols: [
      { label: { es: 'Arco Herradura', en: 'Horseshoe Arch' }, glyph: '☾' },
      { label: { es: 'Estrella', en: 'Octagram' }, glyph: '✦' },
      { label: { es: 'Dromon', en: 'Galley' }, glyph: '⛵' },
      { label: { es: 'Mezquita', en: 'Mosque' }, glyph: '🕌' },
      { label: { es: 'Alcazaba', en: 'Alcazaba' }, glyph: '🏰' },
      { label: { es: 'Espada', en: 'Sword' }, glyph: '⚔' },
    ],
    compassPos: { lat: 35.4, lng: -2.0 },
    monuments: [
      { id: 'aa-cordoba', year: 785, yearLabel: '785', name: { es: 'Mezquita de Córdoba', en: 'Córdoba Mosque' }, city: 'Córdoba', lat: 37.878, lng: -4.779, miniUrl: 'assets/miniatures3d/mezquita-cordoba.webp', note: { es: 'Emblema del Califato de Córdoba.', en: 'Umayyad capital jewel.' } },
      { id: 'aa-alhambra', year: 1354, yearLabel: '1354', name: { es: 'Alhambra', en: 'Alhambra' }, city: 'Granada', lat: 37.176, lng: -3.588, miniUrl: 'assets/miniatures3d/alhambra.webp', note: { es: 'Último esplendor nazarí.', en: 'Nasrid palace city.' } },
    ],
  },
  portugal: {
    id: 'portugal',
    primary: '#166534',
    gold: '#ECC978',
    bgTint: 'rgba(12, 34, 24, 0.56)',
    heroTitle: { es: 'IMPÉRIO PORTUGUÊS · LISBOA', en: 'PORTUGUESE EMPIRE · LISBON' },
    heroSubtitle: { es: 'Era de los Descubrimientos · Atlántico e Índico', en: 'Age of Discovery · Atlantic & Indian Oceans' },
    heroImage: 'assets/works/el-escorial.jpg',
    rings: [
      { label: { es: 'Ceuta', en: 'Ceuta' }, value: '1415', pct: 80 },
      { label: { es: 'Apogeo', en: 'Peak' }, value: '10,4M km²', pct: 90 },
      { label: { es: 'Carabela', en: 'Caravel' }, value: 'Índico', pct: 95 },
    ],
    navalTitle: { es: 'Caravelas y Armadas de la India', en: 'Caravels & India Armadas' },
    navalDetail: { es: 'Ruta del Cabo hacia Goa, Malaca, Macao y Brasil.', en: 'Cape route linking Lisbon, Brazil, Goa & Macau.' },
    armyTitle: { es: 'Feitorias y Fortalezas Costeras', en: 'Coastal Fortresses' },
    armyDetail: { es: 'Red de plazas fuertes desde Mazagán y Ormuz hasta Malaca.', en: 'Fortified maritime ports across three oceans.' },
    symbols: [
      { label: { es: 'Esfera Armilar', en: 'Armillary' }, glyph: '⊕' },
      { label: { es: 'Carabela', en: 'Caravel' }, glyph: '⛵' },
      { label: { es: 'Cruz Orden', en: 'Order Cross' }, glyph: '✠' },
      { label: { es: 'Astrolabio', en: 'Astrolabe' }, glyph: '🧭' },
      { label: { es: 'Fortaleza', en: 'Fortress' }, glyph: '🏰' },
      { label: { es: 'Escudo', en: 'Shield' }, glyph: '🛡' },
    ],
    compassPos: { lat: 24.0, lng: -26.0 },
    supportsExplorers: true,
    monuments: [],
  },
  otomano: {
    id: 'otomano',
    primary: '#0f766e',
    gold: '#ECC978',
    bgTint: 'rgba(8, 34, 34, 0.56)',
    heroTitle: { es: 'OSMANLI İMPARATORLUĞU · ESTAMBUL', en: 'OTTOMAN EMPIRE · ISTANBUL' },
    heroSubtitle: { es: 'Cúpulas de Mimar Sinan · Tres continentes · 1299–1922', en: 'Domes of Mimar Sinan · Three continents · 1299–1922' },
    heroImage: 'assets/works/mezquita-suleymaniye.jpg',
    rings: [
      { label: { es: 'Estambul', en: 'Istanbul' }, value: '1453', pct: 88 },
      { label: { es: 'Apogeo', en: 'Peak' }, value: '5,2M km²', pct: 92 },
      { label: { es: 'Cúpula', en: 'Dome' }, value: 'Sinan', pct: 98 },
    ],
    navalTitle: { es: 'Armada Imperial Otomana', en: 'Imperial Ottoman Navy' },
    navalDetail: { es: 'Dominio naval entre el Bósforo, el Egeo, Alejandría y Argel.', en: 'Naval corridors linking Istanbul, Alexandria & Algiers.' },
    armyTitle: { es: 'Jenízaros y Artillería', en: 'Janissaries & Artillery' },
    armyDetail: { es: 'Red logística imperial de los Balcanes a Mesopotamia.', en: 'Imperial logistics across Anatolia, Balkans & Levant.' },
    symbols: [
      { label: { es: 'Tughra', en: 'Tughra' }, glyph: '☾' },
      { label: { es: 'Cúpula', en: 'Dome' }, glyph: '🕌' },
      { label: { es: 'Estrella', en: 'Star' }, glyph: '✦' },
      { label: { es: 'Galera', en: 'Galley' }, glyph: '⛵' },
      { label: { es: 'Fortaleza', en: 'Fortress' }, glyph: '🏰' },
      { label: { es: 'Media Luna', en: 'Crescent' }, glyph: '☪' },
    ],
    compassPos: { lat: 36.2, lng: 24.5 },
    monuments: [
      { id: 'ot-suleymaniye', year: 1557, yearLabel: '1557', name: { es: 'Mezquita de Süleymaniye', en: 'Süleymaniye Mosque' }, city: 'Estambul', lat: 41.0161, lng: 28.964, miniUrl: 'assets/works/mezquita-suleymaniye.jpg', note: { es: 'Obra maestra de Mimar Sinan bajo Solimán el Magnífico.', en: 'Masterwork of Mimar Sinan.' } },
    ],
  },
};

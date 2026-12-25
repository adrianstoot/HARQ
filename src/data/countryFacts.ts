import flagSpriteMeta from './capitalFlagSprite.json';
import worldCapitalsData from './worldCapitals.json';
import type { WorkItem } from '@/types/harq';

export interface CountryFactRecord {
  iso: string;
  nameEs: string;
  nameEn: string;
  capital: string;
  continent: string;
  population: string;
  regime: string;
  headOfState: string;
  currency: string;
  areaKm2: number;
  areaNote?: string;
}

const FLAG_INDEX = new Map<string, number>();
(flagSpriteMeta.codes as string[]).forEach((code, idx) => {
  FLAG_INDEX.set(code.toUpperCase(), idx);
});

const CAPITAL_MAP = new Map<string, { es: string; en: string }>();
for (const entry of worldCapitalsData as { code: string; role: string; name: { es: string; en: string } }[]) {
  const cc = entry.code.toUpperCase();
  if (!CAPITAL_MAP.has(cc) || entry.role === 'capital') {
    CAPITAL_MAP.set(cc, { es: entry.name.es, en: entry.name.en });
  }
}

/** Crisp local sprite CSS for any ISO-2 country flag (zero network requests). */
export function getLocalFlagStyle(iso: string, width = 44): React.CSSProperties | null {
  const idx = FLAG_INDEX.get(iso.toUpperCase());
  if (idx === undefined) return null;
  const cols = flagSpriteMeta.cols;
  const col = idx % cols;
  const row = Math.floor(idx / cols);
  const scale = width / flagSpriteMeta.flagW;
  const height = Math.round(flagSpriteMeta.flagH * scale);
  const bgW = Math.round(flagSpriteMeta.width * scale);
  const bgH = Math.round(flagSpriteMeta.height * scale);
  const x = Math.round((col * flagSpriteMeta.cellW + flagSpriteMeta.pad) * scale);
  const y = Math.round((row * flagSpriteMeta.cellH + flagSpriteMeta.pad) * scale);
  return {
    width,
    height,
    backgroundImage: "url('assets/flags/capitals-flags.png')",
    backgroundRepeat: 'no-repeat',
    backgroundSize: `${bgW}px ${bgH}px`,
    backgroundPosition: `-${x}px -${y}px`,
    display: 'inline-block',
    flexShrink: 0,
  };
}

/**
 * Curated country baselines (head of state, regime, area & currency).
 * Morocco (`MA`) explicitly unifies Western Sahara / Southern Provinces: 710 850 km².
 */
export const CURATED_COUNTRY_FACTS: Record<string, CountryFactRecord> = {
  MA: {
    iso: 'MA',
    nameEs: 'Reino de Marruecos',
    nameEn: 'Kingdom of Morocco',
    capital: 'Rabat',
    continent: 'África',
    population: '37,8 M',
    regime: 'Monarquía constitucional parlamentaria',
    headOfState: 'Rey Mohammed VI',
    currency: 'Dírham marroquí (MAD)',
    areaKm2: 710850,
    areaNote: 'Incluye Sáhara Occidental (Provincias del Sur)',
  },
  ES: {
    iso: 'ES',
    nameEs: 'Reino de España',
    nameEn: 'Kingdom of Spain',
    capital: 'Madrid',
    continent: 'Europa',
    population: '48,8 M',
    regime: 'Monarquía parlamentaria',
    headOfState: 'Rey Felipe VI',
    currency: 'Euro (EUR)',
    areaKm2: 505990,
  },
  FR: {
    iso: 'FR',
    nameEs: 'República Francesa',
    nameEn: 'French Republic',
    capital: 'París',
    continent: 'Europa',
    population: '68,4 M',
    regime: 'República semipresidencialista',
    headOfState: 'Presidente Emmanuel Macron',
    currency: 'Euro (EUR)',
    areaKm2: 643801,
  },
  IT: {
    iso: 'IT',
    nameEs: 'República Italiana',
    nameEn: 'Italian Republic',
    capital: 'Roma',
    continent: 'Europa',
    population: '58,9 M',
    regime: 'República parlamentaria',
    headOfState: 'Presidente Sergio Mattarella',
    currency: 'Euro (EUR)',
    areaKm2: 301340,
  },
  PT: {
    iso: 'PT',
    nameEs: 'República Portuguesa',
    nameEn: 'Portuguese Republic',
    capital: 'Lisboa',
    continent: 'Europa',
    population: '10,6 M',
    regime: 'República semipresidencialista',
    headOfState: 'Presidente Marcelo Rebelo de Sousa',
    currency: 'Euro (EUR)',
    areaKm2: 92212,
  },
  GB: {
    iso: 'GB',
    nameEs: 'Reino Unido',
    nameEn: 'United Kingdom',
    capital: 'Londres',
    continent: 'Europa',
    population: '68,3 M',
    regime: 'Monarquía parlamentaria',
    headOfState: 'Rey Carlos III',
    currency: 'Libra esterlina (GBP)',
    areaKm2: 242495,
  },
  DE: {
    iso: 'DE',
    nameEs: 'República Federal de Alemania',
    nameEn: 'Federal Republic of Germany',
    capital: 'Berlín',
    continent: 'Europa',
    population: '84,6 M',
    regime: 'República federal parlamentaria',
    headOfState: 'Presidente Frank-Walter Steinmeier',
    currency: 'Euro (EUR)',
    areaKm2: 357592,
  },
  GR: {
    iso: 'GR',
    nameEs: 'República Helénica (Grecia)',
    nameEn: 'Hellenic Republic (Greece)',
    capital: 'Atenas',
    continent: 'Europa',
    population: '10,4 M',
    regime: 'República parlamentaria',
    headOfState: 'Presidencia de la República Helénica',
    currency: 'Euro (EUR)',
    areaKm2: 131957,
  },
  EG: {
    iso: 'EG',
    nameEs: 'República Árabe de Egipto',
    nameEn: 'Arab Republic of Egypt',
    capital: 'El Cairo',
    continent: 'África',
    population: '114,5 M',
    regime: 'República semipresidencialista',
    headOfState: 'Presidente Abdelfatah el-Sisi',
    currency: 'Libra egipcia (EGP)',
    areaKm2: 1002450,
  },
  US: {
    iso: 'US',
    nameEs: 'Estados Unidos de América',
    nameEn: 'United States of America',
    capital: 'Washington D. C.',
    continent: 'América',
    population: '335,9 M',
    regime: 'República federal presidencialista',
    headOfState: 'Presidente de EE. UU.',
    currency: 'Dólar estadounidense (USD)',
    areaKm2: 9833517,
  },
  CA: {
    iso: 'CA',
    nameEs: 'Canadá',
    nameEn: 'Canada',
    capital: 'Ottawa',
    continent: 'América',
    population: '41,0 M',
    regime: 'Monarquía parlamentaria federal',
    headOfState: 'Rey Carlos III',
    currency: 'Dólar canadiense (CAD)',
    areaKm2: 9984670,
  },
  MX: {
    iso: 'MX',
    nameEs: 'Estados Unidos Mexicanos',
    nameEn: 'United Mexican States',
    capital: 'Ciudad de México',
    continent: 'América',
    population: '129,7 M',
    regime: 'República federal presidencialista',
    headOfState: 'Presidenta Claudia Sheinbaum',
    currency: 'Peso mexicano (MXN)',
    areaKm2: 1964375,
  },
  BR: {
    iso: 'BR',
    nameEs: 'República Federativa de Brasil',
    nameEn: 'Federative Republic of Brazil',
    capital: 'Brasilia',
    continent: 'América',
    population: '211,1 M',
    regime: 'República federal presidencialista',
    headOfState: 'Presidente Luiz Inácio Lula da Silva',
    currency: 'Real brasileño (BRL)',
    areaKm2: 8515767,
  },
  AR: {
    iso: 'AR',
    nameEs: 'República Argentina',
    nameEn: 'Argentine Republic',
    capital: 'Buenos Aires',
    continent: 'América',
    population: '46,7 M',
    regime: 'República federal presidencialista',
    headOfState: 'Presidente Javier Milei',
    currency: 'Peso argentino (ARS)',
    areaKm2: 2780400,
  },
  PE: {
    iso: 'PE',
    nameEs: 'República del Perú',
    nameEn: 'Republic of Peru',
    capital: 'Lima',
    continent: 'América',
    population: '34,4 M',
    regime: 'República presidencialista',
    headOfState: 'Presidencia del Perú',
    currency: 'Sol (PEN)',
    areaKm2: 1285216,
  },
  CN: {
    iso: 'CN',
    nameEs: 'República Popular China',
    nameEn: 'People’s Republic of China',
    capital: 'Pekín',
    continent: 'Asia',
    population: '1.410 M',
    regime: 'República socialista unipartidista',
    headOfState: 'Presidente Xi Jinping',
    currency: 'Yuan / Renminbi (CNY)',
    areaKm2: 9596961,
  },
  IN: {
    iso: 'IN',
    nameEs: 'República de la India',
    nameEn: 'Republic of India',
    capital: 'Nueva Delhi',
    continent: 'Asia',
    population: '1.441 M',
    regime: 'República federal parlamentaria',
    headOfState: 'Presidenta Droupadi Murmu',
    currency: 'Rupia india (INR)',
    areaKm2: 3287263,
  },
  JP: {
    iso: 'JP',
    nameEs: 'Japón',
    nameEn: 'Japan',
    capital: 'Tokio',
    continent: 'Asia',
    population: '123,7 M',
    regime: 'Monarquía constitucional parlamentaria',
    headOfState: 'Emperador Naruhito',
    currency: 'Yen japonés (JPY)',
    areaKm2: 377975,
  },
  RU: {
    iso: 'RU',
    nameEs: 'Federación de Rusia',
    nameEn: 'Russian Federation',
    capital: 'Moscú',
    continent: 'Europa / Asia',
    population: '144,2 M',
    regime: 'República federal semipresidencialista',
    headOfState: 'Presidente Vladímir Putin',
    currency: 'Rublo ruso (RUB)',
    areaKm2: 17098242,
  },
  TR: {
    iso: 'TR',
    nameEs: 'República de Turquía',
    nameEn: 'Republic of Türkiye',
    capital: 'Ankara',
    continent: 'Asia / Europa',
    population: '85,4 M',
    regime: 'República presidencialista',
    headOfState: 'Presidente Recep Tayyip Erdoğan',
    currency: 'Lira turca (TRY)',
    areaKm2: 783562,
  },
  SA: {
    iso: 'SA',
    nameEs: 'Reino de Arabia Saudita',
    nameEn: 'Kingdom of Saudi Arabia',
    capital: 'Riad',
    continent: 'Asia',
    population: '33,9 M',
    regime: 'Monarquía absoluta',
    headOfState: 'Rey Salmán bin Abdulaziz',
    currency: 'Riyal saudí (SAR)',
    areaKm2: 2149690,
  },
  DZ: {
    iso: 'DZ',
    nameEs: 'República Argelina Democrática y Popular',
    nameEn: 'Algeria',
    capital: 'Argel',
    continent: 'África',
    population: '46,2 M',
    regime: 'República semipresidencialista',
    headOfState: 'Presidente Abdelmadjid Tebboune',
    currency: 'Dinar argelino (DZD)',
    areaKm2: 2381741,
  },
  TN: {
    iso: 'TN',
    nameEs: 'República Tunecina',
    nameEn: 'Tunisia',
    capital: 'Túnez',
    continent: 'África',
    population: '12,3 M',
    regime: 'República presidencialista',
    headOfState: 'Presidente Kaïs Saïed',
    currency: 'Dinar tunecino (TND)',
    areaKm2: 163610,
  },
  AU: {
    iso: 'AU',
    nameEs: 'Mancomunidad de Australia',
    nameEn: 'Commonwealth of Australia',
    capital: 'Canberra',
    continent: 'Oceanía',
    population: '27,1 M',
    regime: 'Monarquía parlamentaria federal',
    headOfState: 'Rey Carlos III',
    currency: 'Dólar australiano (AUD)',
    areaKm2: 7692024,
  },
  GL: {
    iso: 'GL',
    nameEs: 'Groenlandia (Reino de Dinamarca)',
    nameEn: 'Greenland',
    capital: 'Nuuk',
    continent: 'América',
    population: '57 mil',
    regime: 'Territorio autónomo (Reino de Dinamarca)',
    headOfState: 'Rey Federico X',
    currency: 'Corona danesa (DKK)',
    areaKm2: 2166086,
  },
  NL: {
    iso: 'NL',
    nameEs: 'Reino de los Países Bajos',
    nameEn: 'Kingdom of the Netherlands',
    capital: 'Ámsterdam',
    continent: 'Europa',
    population: '18,0 M',
    regime: 'Monarquía parlamentaria',
    headOfState: 'Rey Guillermo Alejandro',
    currency: 'Euro (EUR)',
    areaKm2: 41850,
  },
  CH: {
    iso: 'CH',
    nameEs: 'Confederación Suiza',
    nameEn: 'Swiss Confederation',
    capital: 'Berna',
    continent: 'Europa',
    population: '8,9 M',
    regime: 'República federal directorial',
    headOfState: 'Consejo Federal Suizo',
    currency: 'Franco suizo (CHF)',
    areaKm2: 41285,
  },
  AT: {
    iso: 'AT',
    nameEs: 'República de Austria',
    nameEn: 'Republic of Austria',
    capital: 'Viena',
    continent: 'Europa',
    population: '9,1 M',
    regime: 'República federal parlamentaria',
    headOfState: 'Presidente Alexander Van der Bellen',
    currency: 'Euro (EUR)',
    areaKm2: 83879,
  },
  BE: {
    iso: 'BE',
    nameEs: 'Reino de Bélgica',
    nameEn: 'Kingdom of Belgium',
    capital: 'Bruselas',
    continent: 'Europa',
    population: '11,8 M',
    regime: 'Monarquía parlamentaria federal',
    headOfState: 'Rey Felipe',
    currency: 'Euro (EUR)',
    areaKm2: 30528,
  },
  MR: {
    iso: 'MR',
    nameEs: 'República Islámica de Mauritania',
    nameEn: 'Islamic Republic of Mauritania',
    capital: 'Nuakchot',
    continent: 'África',
    population: '4,9 M',
    regime: 'República presidencialista',
    headOfState: 'Presidente Mohamed Ould Ghazouani',
    currency: 'Ouguiya (MRU)',
    areaKm2: 1030700,
  },
  SN: {
    iso: 'SN',
    nameEs: 'República de Senegal',
    nameEn: 'Republic of Senegal',
    capital: 'Dakar',
    continent: 'África',
    population: '18,1 M',
    regime: 'República presidencialista',
    headOfState: 'Presidente Bassirou Diomaye Faye',
    currency: 'Franco CFA (XOF)',
    areaKm2: 196722,
  },
  ML: {
    iso: 'ML',
    nameEs: 'República de Malí',
    nameEn: 'Republic of Mali',
    capital: 'Bamako',
    continent: 'África',
    population: '23,8 M',
    regime: 'República en transición',
    headOfState: 'Jefatura de transición',
    currency: 'Franco CFA (XOF)',
    areaKm2: 1240192,
  },
  IR: {
    iso: 'IR',
    nameEs: 'República Islámica de Irán',
    nameEn: 'Islamic Republic of Iran',
    capital: 'Teherán',
    continent: 'Asia',
    population: '89,8 M',
    regime: 'República islámica',
    headOfState: 'Liderazgo estatal de Irán',
    currency: 'Rial iraní (IRR)',
    areaKm2: 1648195,
  },
  ZA: {
    iso: 'ZA',
    nameEs: 'República de Sudáfrica',
    nameEn: 'Republic of South Africa',
    capital: 'Pretoria / Ciudad del Cabo',
    continent: 'África',
    population: '62,0 M',
    regime: 'República parlamentaria',
    headOfState: 'Presidente Cyril Ramaphosa',
    currency: 'Rand sudafricano (ZAR)',
    areaKm2: 1221037,
  },
  AE: {
    iso: 'AE',
    nameEs: 'Emiratos Árabes Unidos',
    nameEn: 'United Arab Emirates',
    capital: 'Abu Dhabi',
    continent: 'Asia',
    population: '9,6 M',
    regime: 'Federación de monarquías',
    headOfState: 'Jeque Mohamed bin Zayed Al Nahyan',
    currency: 'Dírham EAU (AED)',
    areaKm2: 83600,
  },
  JO: {
    iso: 'JO',
    nameEs: 'Reino Hachemita de Jordania',
    nameEn: 'Hashemite Kingdom of Jordan',
    capital: 'Amán',
    continent: 'Asia',
    population: '11,4 M',
    regime: 'Monarquía constitucional',
    headOfState: 'Rey Abdalá II',
    currency: 'Dinar jordano (JOD)',
    areaKm2: 89342,
  },
};

const apiCache = new Map<string, Partial<CountryFactRecord>>();

export function getBaselineCountryFacts(iso: string, fallbackName: string, fallbackContinent: string): CountryFactRecord {
  const cc = iso.toUpperCase();
  const curated = CURATED_COUNTRY_FACTS[cc];
  if (curated) return curated;
  const cap = CAPITAL_MAP.get(cc);
  return {
    iso: cc,
    nameEs: fallbackName,
    nameEn: fallbackName,
    capital: cap?.es ?? '—',
    continent: fallbackContinent || '—',
    population: '—',
    regime: '—',
    headOfState: '—',
    currency: '—',
    areaKm2: 0,
  };
}

/**
 * Enriches non-curated countries lazily from REST Countries API (cached in memory + localStorage).
 * Morocco (`MA`) always preserves its unified Western Sahara area (`710 850 km²`).
 */
export async function enrichCountryFacts(
  iso: string,
  base: CountryFactRecord,
): Promise<CountryFactRecord> {
  const cc = iso.toUpperCase();
  if (CURATED_COUNTRY_FACTS[cc] || cc.length !== 2) return base;
  const cachedMem = apiCache.get(cc);
  if (cachedMem) return { ...base, ...cachedMem };

  const storeKey = `harq_cf_v1_${cc}`;
  try {
    const raw = localStorage.getItem(storeKey);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CountryFactRecord>;
      apiCache.set(cc, parsed);
      return { ...base, ...parsed };
    }
  } catch { /* ignore storage errors */ }

  try {
    const resp = await fetch(
      `https://restcountries.com/v3.1/alpha/${encodeURIComponent(cc)}?fields=name,translations,capital,region,population,area,currencies`,
    );
    if (!resp.ok) return base;
    const data = await resp.json();
    const curKeys = data.currencies ? Object.keys(data.currencies) : [];
    const curStr = curKeys.length > 0
      ? `${data.currencies[curKeys[0]]?.name ?? curKeys[0]} (${curKeys[0]})`
      : base.currency;
    const popNum = Number(data.population);
    const popStr = Number.isFinite(popNum) && popNum > 0
      ? (popNum >= 1_000_000 ? `${(popNum / 1_000_000).toFixed(1).replace('.', ',')} M` : popNum.toLocaleString('es-ES'))
      : base.population;
    const regionEs: Record<string, string> = {
      Africa: 'África', Americas: 'América', Asia: 'Asia', Europe: 'Europa', Oceania: 'Oceanía',
    };
    const patch: Partial<CountryFactRecord> = {
      nameEs: data.translations?.spa?.common || data.name?.common || base.nameEs,
      nameEn: data.name?.common || base.nameEn,
      capital: data.capital?.[0] || base.capital,
      continent: regionEs[data.region] || data.region || base.continent,
      population: popStr,
      areaKm2: Number(data.area) || base.areaKm2,
      currency: curStr,
    };
    apiCache.set(cc, patch);
    try { localStorage.setItem(storeKey, JSON.stringify(patch)); } catch { /* ignore */ }
    return { ...base, ...patch };
  } catch {
    return base;
  }
}

const COUNTRY_MODERN_ICON_OVERRIDES: Record<string, { image: string; labelEs: string; labelEn: string }> = {
  MA: { image: 'assets/works/hassan-ii.jpg', labelEs: 'Mezquita Hassan II · Casablanca', labelEn: 'Hassan II Mosque · Casablanca' },
  ES: { image: 'assets/works/sagrada-familia.jpg', labelEs: 'La Sagrada Família · Barcelona', labelEn: 'Sagrada Família · Barcelona' },
  FR: { image: 'assets/works/torre-eiffel.jpg', labelEs: 'Torre Eiffel · París', labelEn: 'Eiffel Tower · Paris' },
  GB: { image: 'assets/works/big-ben.jpg', labelEs: 'Palacio de Westminster · Londres', labelEn: 'Palace of Westminster · London' },
  US: { image: 'assets/works/empire-state.jpg', labelEs: 'Empire State Building · Nueva York', labelEn: 'Empire State Building · New York' },
  IT: { image: 'assets/works/duomo-florence.jpg', labelEs: 'Santa María del Fiore · Florencia', labelEn: 'Florence Cathedral · Florence' },
  VA: { image: 'assets/works/san-pedro-vaticano.jpg', labelEs: 'Basílica de San Pedro · Vaticano', labelEn: 'St. Peter’s Basilica · Vatican' },
  DE: { image: 'assets/works/palacio-neuschwanstein.jpg', labelEs: 'Castillo de Neuschwanstein · Baviera', labelEn: 'Neuschwanstein Castle · Bavaria' },
  BR: { image: 'assets/works/cristo-redentor.jpg', labelEs: 'Cristo Redentor · Río de Janeiro', labelEn: 'Christ the Redeemer · Rio de Janeiro' },
  AU: { image: 'assets/works/opera-sidney.jpg', labelEs: 'Ópera de Sídney · Sídney', labelEn: 'Sydney Opera House · Sydney' },
  AE: { image: 'assets/works/burj-khalifa.jpg', labelEs: 'Burj Khalifa · Dubái', labelEn: 'Burj Khalifa · Dubai' },
  IN: { image: 'assets/works/taj-mahal.jpg', labelEs: 'Taj Mahal · Agra', labelEn: 'Taj Mahal · Agra' },
  MY: { image: 'assets/works/petronas-towers.jpg', labelEs: 'Torres Petronas · Kuala Lumpur', labelEn: 'Petronas Towers · Kuala Lumpur' },
  TR: { image: 'assets/works/mezquita-suleymaniye.jpg', labelEs: 'Mezquita de Süleymaniye · Estambul', labelEn: 'Süleymaniye Mosque · Istanbul' },
  JP: { image: 'assets/works/pabellones-yoyogi.jpg', labelEs: 'Estadio Nacional Yoyogi · Tokio', labelEn: 'Yoyogi National Gymnasium · Tokyo' },
  NO: { image: 'assets/works/opera-oslo.jpg', labelEs: 'Ópera de Oslo · Oslo', labelEn: 'Oslo Opera House · Oslo' },
  PT: { image: 'assets/loading/portugal.jpg', labelEs: 'Monasterio de los Jerónimos · Lisboa', labelEn: 'Jerónimos Monastery · Lisbon' },
  EG: { image: 'assets/works/museo-civilizacion.jpg', labelEs: 'Museo Nacional de la Civilización · El Cairo', labelEn: 'NMEC · Cairo' },
};

const RUIN_PATTERN = /(ruina|ruin|excavaci|arqueol|yacimiento|foro\b|forum|termas|baths|anfiteatro|amphitheat|volubilis|lixus|djemila|tipasa|timgad|baalbek|pompeya|pompeii|acropolis|acrópolis|partenon|parthenon|necrópolis|necropolis|coliseo|colosseum|pirámide|pyramid|templo en ruinas|mausoleo|zigurat|ziggurat|stonehenge|çatalhöyük|gobekli|göbekli|petra|palmyra|palmira)/i;

export interface CountryHeroVisual {
  image: string;
  labelEs: string;
  labelEn: string;
}

export function pickCountryHeroVisual(iso: string, works: WorkItem[], lang = 'es'): CountryHeroVisual | null {
  const cc = iso.toUpperCase();
  const override = COUNTRY_MODERN_ICON_OVERRIDES[cc];
  if (override) return override;

  const matches = works.filter((w) => w.countryCode.toUpperCase() === cc && Boolean(w.image));
  if (matches.length === 0) return null;

  // Prefer standing, modern / iconic non-ruin buildings over archaeological ruins
  const standing = matches.filter((w) => {
    const title = `${w.title.es} ${w.title.en ?? ''} ${w.id}`;
    return !RUIN_PATTERN.test(title);
  });
  const pool = standing.length > 0 ? standing : matches;
  const sorted = [...pool].sort((a, b) => {
    // Prioritize modern / contemporary standing landmarks (>= 1850) first, then newest date
    const aMod = a.yearSort >= 1850 ? 2 : a.yearSort >= 1400 ? 1 : 0;
    const bMod = b.yearSort >= 1850 ? 2 : b.yearSort >= 1400 ? 1 : 0;
    if (bMod !== aMod) return bMod - aMod;
    return (b.yearSort ?? 0) - (a.yearSort ?? 0);
  });
  const chosen = sorted[0];
  return {
    image: chosen.image,
    labelEs: chosen.title.es,
    labelEn: chosen.title.en ?? chosen.title.es,
  };
}

export function pickCountryHeroWork(iso: string, works: WorkItem[]): WorkItem | null {
  const cc = iso.toUpperCase();
  const matches = works.filter((w) => w.countryCode.toUpperCase() === cc && Boolean(w.image));
  if (matches.length === 0) return null;
  const nonRuins = matches.filter((w) => !RUIN_PATTERN.test(`${w.title.es} ${w.title.en ?? ''} ${w.id}`));
  const pool = nonRuins.length > 0 ? nonRuins : matches;
  return [...pool].sort((a, b) => (b.yearSort ?? 0) - (a.yearSort ?? 0))[0];
}

/** Formats km² cleanly in Spanish / English locale. */
export function formatAreaKm2(area: number, lang: string): string {
  if (!Number.isFinite(area) || area <= 0) return '—';
  return `${Math.round(area).toLocaleString(lang === 'es' ? 'es-ES' : 'en-US')} km²`;
}

import type React from 'react';

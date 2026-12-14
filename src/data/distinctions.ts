import { BilingualText, ConservationState, WonderKind, WorkItem } from '@/types/harq';

export interface WorkDistinctionMeta {
  wonderKind?: WonderKind;
  unescoYear?: number;
  docomomo?: boolean;
  majorAward?: BilingualText;
  conservationState?: ConservationState;
}

/**
 * Verified Pritzker Architecture Prize Laureates present in the HARQ Codex.
 */
export const ARCHITECT_PRITZKER: Record<string, { year: number; note?: BilingualText }> = {
  tange: { year: 1987 },
  niemeyer: { year: 1988 },
  gehry: { year: 1989 },
  rossi: { year: 1990 },
  venturi: { year: 1991 },
  siza: { year: 1992 },
  moneo: { year: 1996 },
  'piano-rogers': {
    year: 1998,
    note: { es: 'Renzo Piano 1998 · Richard Rogers 2007', en: 'Renzo Piano 1998 · Richard Rogers 2007' },
  },
  foster: { year: 1999 },
  koolhaas: { year: 2000 },
  'herzog-de-meuron': { year: 2001 },
  utzon: { year: 2003 },
  hadid: { year: 2004 },
  zumthor: { year: 2009 },
  'tadao-ando': { year: 1995 },
  'wang-shu': { year: 2012 },
  'toyo-ito': { year: 2013 },
};

/**
 * Verified global architectural distinctions by work ID:
 * - UNESCO World Heritage inscription year
 * - World Wonders (Modern & Ancient)
 * - DOCOMOMO International Register of Modern Movement
 * - Prestigious built-work awards (RIBA Stirling, AIA 25-Year, etc.)
 * - Conservation status when ruined, lost or reconstructed
 */
export const WORK_DISTINCTIONS: Record<string, WorkDistinctionMeta> = {
  // ── MARAVILLAS DEL MUNDO ──
  coliseo: { wonderKind: 'modern', unescoYear: 1980 },
  'piramide-guiza': { wonderKind: 'both', unescoYear: 1979 },
  'gran-muralla': { wonderKind: 'modern', unescoYear: 1987 },
  petra: { wonderKind: 'modern', unescoYear: 1985, conservationState: 'ruin' },
  'machu-picchu': { wonderKind: 'modern', unescoYear: 1983, conservationState: 'ruin' },
  'chichen-itza': { wonderKind: 'modern', unescoYear: 1988, conservationState: 'ruin' },
  'taj-mahal': { wonderKind: 'modern', unescoYear: 1983 },
  'cristo-redentor': { wonderKind: 'modern', unescoYear: 2012 },
  'jardines-babilonia': { wonderKind: 'ancient', unescoYear: 2019, conservationState: 'lost' },
  'templo-artemisa': { wonderKind: 'ancient', unescoYear: 2015, conservationState: 'ruin' },
  'estatua-zeus-olimpia': { wonderKind: 'ancient', unescoYear: 1989, conservationState: 'lost' },
  'mausoleo-halicarnaso': { wonderKind: 'ancient', conservationState: 'ruin' },
  'coloso-rodas': { wonderKind: 'ancient', unescoYear: 1988, conservationState: 'lost' },
  'faro-alejandria': { wonderKind: 'ancient', conservationState: 'lost' },

  // ── VOL. I: GRECIA, ROMA, EDAD MEDIA, RENACIMIENTO, BARROCO ──
  partenon: { unescoYear: 1987 },
  erecteion: { unescoYear: 1987 },
  'atenea-nike': { unescoYear: 1987 },
  propileos: { unescoYear: 1987 },
  'teatro-epidauro': { unescoYear: 1988 },
  panteon: { unescoYear: 1980 },
  domus: { unescoYear: 1997, conservationState: 'ruin' },
  teatro: { unescoYear: 1993 },
  termas: { unescoYear: 1980, conservationState: 'ruin' },
  majencio: { unescoYear: 1980, conservationState: 'ruin' },
  // ── ROMA EN EL NORTE DE ÁFRICA (MAGREB Y CIRENAICA) ──
  volubilis: { unescoYear: 1997, conservationState: 'ruin' },
  lixus: { conservationState: 'ruin' },
  'chellah-sala': { unescoYear: 2012, conservationState: 'ruin' },
  timgad: { unescoYear: 1982, conservationState: 'ruin' },
  djemila: { unescoYear: 1982, conservationState: 'ruin' },
  tipasa: { unescoYear: 1982, conservationState: 'ruin' },
  lambaesis: { conservationState: 'ruin' },
  cherchell: { conservationState: 'ruin' },
  tiddis: { conservationState: 'ruin' },
  hipona: { conservationState: 'ruin' },
  'el-djem': { unescoYear: 1979, conservationState: 'ruin' },
  dougga: { unescoYear: 1997, conservationState: 'ruin' },
  'cartago-antonino': { unescoYear: 1979, conservationState: 'ruin' },
  'bulla-regia': { conservationState: 'ruin' },
  sufetula: { conservationState: 'ruin' },
  'leptis-magna': { unescoYear: 1982, conservationState: 'ruin' },
  sabratha: { unescoYear: 1982, conservationState: 'ruin' },
  cirene: { unescoYear: 1982, conservationState: 'ruin' },
  // ── ARQUITECTURA DE MARRUECOS (s. IX – XXI) ──
  qarawiyyin: { unescoYear: 1981 },
  'qubba-almoravide': { unescoYear: 1985 },
  kutubiyya: { unescoYear: 1985 },
  tinmel: { conservationState: 'ruin' },
  'torre-hassan': { unescoYear: 2012, conservationState: 'ruin' },
  'bou-inania': { unescoYear: 1981 },
  'cisterna-mazagan': { unescoYear: 2004 },
  'ben-youssef': { unescoYear: 1985 },
  'tumbas-saadies': { unescoYear: 1985 },
  'ait-benhaddou': { unescoYear: 1987 },
  'bab-mansour': { unescoYear: 1996 },
  'nid-dabeille': { docomomo: true },
  'primitiva-san-pedro': { conservationState: 'lost' },
  'santa-constanza': { unescoYear: 1980 },
  'santa-maria-mayor': { unescoYear: 1980 },
  'santa-sofia': { unescoYear: 1985 },
  'san-vital-ravena': { unescoYear: 1996 },
  'mezquita-cordoba': { unescoYear: 1984 },
  vezelay: { unescoYear: 1979 },
  'santiago-compostela': { unescoYear: 1985 },
  'notre-dame': { unescoYear: 1991 },
  'catedral-amiens': { unescoYear: 1981 },
  'sainte-chapelle': { unescoYear: 1991 },
  alhambra: { unescoYear: 1984 },
  'santa-maria-fiore': { unescoYear: 1982 },
  'hospital-inocentes': { unescoYear: 1982 },
  'san-andres-mantua': { unescoYear: 2008 },
  tempietto: { unescoYear: 1980 },
  'san-pedro-vaticano': { unescoYear: 1984 },
  'capilla-medicea': { unescoYear: 1982 },
  'biblioteca-laurenziana': { unescoYear: 1982 },
  capitolio: { unescoYear: 1980 },
  'basilica-vicenza': { unescoYear: 1994 },
  'villa-rotonda': { unescoYear: 1994 },
  'il-gesu': { unescoYear: 1980 },
  'plaza-san-pedro': { unescoYear: 1984 },
  'san-carlo': { unescoYear: 1980 },
  versalles: { unescoYear: 1979 },

  // ── VOL. II: INDUSTRIAL, VANGUARDIAS, MODERNO, CONTEMPORÁNEA ──
  'altes-museum': { unescoYear: 1999 },
  bauakademie: { conservationState: 'lost' },
  'crystal-palace': { conservationState: 'lost' },
  'casa-tassel': { unescoYear: 2000 },
  'sezession-viena': { unescoYear: 2001 },
  'caja-postal-viena': { unescoYear: 2001 },
  'casa-mila': { unescoYear: 1984 },
  'fabrica-aeg': { docomomo: true },
  'casa-steiner': { docomomo: true },
  'casa-muller': { docomomo: true },
  'pabellon-centenario-breslavia': { unescoYear: 2006, docomomo: true },
  'pabellon-vidrio-colonia': { conservationState: 'lost' },
  'torre-einstein': { unescoYear: 1990, docomomo: true },
  'casa-schroder': { unescoYear: 2000, docomomo: true },
  'bauhaus-dessau': { unescoYear: 1996, docomomo: true },
  'club-russakov': { docomomo: true },
  'fabrica-van-nelle': { unescoYear: 2014, docomomo: true },
  narkomfin: { docomomo: true },
  'casa-robie': { unescoYear: 2019, docomomo: true },
  taliesin: { unescoYear: 2019, docomomo: true },
  'casa-cascada': {
    unescoYear: 2019,
    docomomo: true,
    majorAward: { es: 'AIA «Obra maestra de EE.UU.»', en: 'AIA “Best All-Time US Work”' },
  },
  'sc-johnson': { docomomo: true },
  'guggenheim-ny': {
    unescoYear: 2019,
    docomomo: true,
    majorAward: { es: 'AIA 25-Year Award 1986', en: 'AIA 25-Year Award 1986' },
  },
  'weissenhof-mies': { docomomo: true },
  'pabellon-barcelona': { docomomo: true, conservationState: 'reconstructed' },
  'villa-tugendhat': { unescoYear: 2001, docomomo: true },
  'casa-farnsworth': {
    docomomo: true,
    majorAward: { es: 'AIA 25-Year Award 1981', en: 'AIA 25-Year Award 1981' },
  },
  'lake-shore-drive': { docomomo: true },
  'crown-hall-iit': {
    docomomo: true,
    majorAward: { es: 'National Historic Landmark EE.UU.', en: 'US National Historic Landmark' },
  },
  'seagram-building': {
    docomomo: true,
    majorAward: { es: 'AIA 25-Year Award 1984', en: 'AIA 25-Year Award 1984' },
  },
  'neue-nationalgalerie': { docomomo: true },
  'villa-savoye': { unescoYear: 2016, docomomo: true },
  'pabellon-suizo': { docomomo: true },
  'unite-marsella': { unescoYear: 2016, docomomo: true },
  ronchamp: { unescoYear: 2016, docomomo: true },
  'la-tourette': { unescoYear: 2016, docomomo: true },
  'chandigarh-asamblea': { unescoYear: 2016, docomomo: true },
  'sanatorio-paimio': { docomomo: true },
  'villa-mairea': { docomomo: true },
  'ayuntamiento-saynatsalo': { docomomo: true },
  'centro-civico-seinajoki': { docomomo: true },
  'mercado-algeciras': { docomomo: true },
  'hipodromo-zarzuela': { docomomo: true },
  'casa-bloc': { docomomo: true },
  'pabellon-republica': { docomomo: true, conservationState: 'reconstructed' },
  'ministerio-educacion-rio': { docomomo: true },
  'iglesia-pampulha': { unescoYear: 2016, docomomo: true },
  'catedral-brasilia': { unescoYear: 1987, docomomo: true },
  'mam-rio': { docomomo: true },
  'los-manantiales': { docomomo: true },
  'terminal-twa': { docomomo: true },
  'centro-paz-hiroshima': { unescoYear: 1996, docomomo: true },
  'pabellones-yoyogi': {
    docomomo: true,
    majorAward: { es: 'Premio Olímpico COI 1964', en: 'IOC Olympic Award 1964' },
  },
  'catedral-tokio': { docomomo: true },
  'opera-sidney': { unescoYear: 2007, docomomo: true },
  'torre-velasca': { docomomo: true },
  castelvecchio: { unescoYear: 2000 },
  'vanna-venturi': {
    docomomo: true,
    majorAward: { es: 'AIA 25-Year Award 1989', en: 'AIA 25-Year Award 1989' },
  },
  'piscinas-leca': { docomomo: true },
  'robin-hood-gardens': { docomomo: true, conservationState: 'lost' },
  'san-cataldo': { docomomo: true },
  'museo-merida': {
    majorAward: { es: 'Hito de la Arquitectura Contemporánea', en: 'Contemporary Architecture Landmark' },
  },
  'hsbc-hong-kong': {
    majorAward: { es: 'Premio Quaternario Internacional 1988', en: 'Quaternario International Award 1988' },
  },
  'tate-modern': {
    majorAward: { es: 'RIBA National Award 2001', en: 'RIBA National Award 2001' },
  },
  'pabellon-suizo-hannover': { conservationState: 'lost' },
  'casa-da-musica': {
    majorAward: { es: 'RIBA European Award 2007', en: 'RIBA European Award 2007' },
  },
  'museo-maxxi': {
    majorAward: { es: 'RIBA Stirling Prize 2010', en: 'RIBA Stirling Prize 2010' },
  },
  // ── ASIA: PERSIA / IRÁN, CHINA Y JAPÓN ──
  'chogha-zanbil': { unescoYear: 1979, conservationState: 'ruin' },
  pasargada: { unescoYear: 2004, conservationState: 'ruin' },
  persepolis: { unescoYear: 1979, conservationState: 'ruin' },
  dujiangyan: { unescoYear: 2000 },
  'taq-kasra': { conservationState: 'ruin' },
  'horyu-ji': { unescoYear: 1993 },
  'gran-pagoda-ganso': { unescoYear: 2014 },
  'todai-ji': { unescoYear: 1998 },
  'mezquita-viernes-isfahan': { unescoYear: 2012 },
  'templo-foguang': { unescoYear: 2009 },
  'gonbad-e-qabus': { unescoYear: 2012 },
  'kinkaku-ji': { unescoYear: 1994, conservationState: 'reconstructed' },
  'ciudad-prohibida': { unescoYear: 1987 },
  'templo-del-cielo': { unescoYear: 1998 },
  'ryoan-ji': { unescoYear: 1994 },
  'jardin-suzhou': { unescoYear: 1997 },
  'naqsh-e-jahan': { unescoYear: 1979 },
  'sheikh-lotfollah': { unescoYear: 1979 },
  'castillo-himeji': { unescoYear: 1993 },
  'palacio-potala': { unescoYear: 1994 },
  'nakagin-capsule': { docomomo: true, conservationState: 'lost' },
  'mediateca-sendai': {
    majorAward: { es: 'Good Design Gold Award 2001 · AIJ Prize 2003', en: 'Good Design Gold Award 2001 · AIJ Prize 2003' },
  },
};

/**
 * Enrich a WorkItem with verified UNESCO, Wonder, Pritzker, DOCOMOMO, Award, and Conservation fields.
 */
export function enrichWorkWithDistinctions(work: WorkItem): WorkItem {
  const meta = WORK_DISTINCTIONS[work.id];
  const pritzker = work.architectId ? ARCHITECT_PRITZKER[work.architectId] : undefined;
  return {
    ...work,
    wonderKind: work.wonderKind ?? meta?.wonderKind,
    unescoYear: work.unescoYear ?? meta?.unescoYear,
    pritzkerYear: work.pritzkerYear ?? pritzker?.year,
    docomomo: work.docomomo ?? meta?.docomomo,
    majorAward: work.majorAward ?? meta?.majorAward,
    conservationState: work.conservationState ?? meta?.conservationState,
  };
}

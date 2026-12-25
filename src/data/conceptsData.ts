import { WORKS } from './catalog';
import { getWorkHeightMeters } from './architecturalDrawings';
import type { ArchiveWork } from '@/types/harq';

export interface ScaleItem {
  id: string;
  labelEs: string;
  labelEn: string;
  heightM: number;
  image?: string;
  sourceEs: string;
  year: string;
}

export const CURATED_SCALE_WORKS: ScaleItem[] = [
  { id: 'human', labelEs: 'Figura humana', labelEn: 'Human scale', heightM: 1.75, sourceEs: 'Referencia antropométrica estándar', year: '—' },
  ...['partenon', 'panteon', 'coliseo', 'santa-sofia', 'hassan-ii', 'sagrada-familia', 'torre-eiffel', 'empire-state', 'burj-khalifa']
    .map((id) => {
      const w = WORKS.find((x) => x.id === id);
      if (!w) return null;
      return {
        id: w.id,
        labelEs: w.title.es.split('(')[0].trim(),
        labelEn: (w.title.en ?? w.title.es).split('(')[0].trim(),
        heightM: Math.max(4, getWorkHeightMeters(w)),
        image: w.image,
        sourceEs: w.sources?.[0] ?? 'Catálogo HARQ',
        year: w.dateLabel.es,
      };
    })
    .filter(Boolean) as ScaleItem[],
];

export interface MaterialRouteItem {
  id: string;
  materialEs: string;
  materialEn: string;
  workTitle: string;
  origin: { name: string; lng: number; lat: number };
  dest: { name: string; lng: number; lat: number };
  distanceKm: number;
  noteEs: string;
  sourceEs: string;
}

export const DOCUMENTED_MATERIAL_ROUTES: MaterialRouteItem[] = [
  {
    id: 'pentelic-marble',
    materialEs: 'Mármol pentélico',
    materialEn: 'Pentelic marble',
    workTitle: 'Partenón (Atenas)',
    origin: { name: 'Canteras del Monte Pentélico', lng: 23.88, lat: 38.08 },
    dest: { name: 'Acrópolis de Atenas', lng: 23.7267, lat: 37.9715 },
    distanceKm: 18,
    noteEs: 'Bloques transportados en carros de bueyes por una rampa pavimentada de mármol hasta el pie de la Acrópolis.',
    sourceEs: 'Archivo HARQ · Tema 1 Grecia Clásica',
  },
  {
    id: 'mons-claudianus',
    materialEs: 'Granito gris y rojo egipcio',
    materialEn: 'Egyptian granite',
    workTitle: 'Panteón (Roma)',
    origin: { name: 'Mons Claudianus / Asuán', lng: 33.48, lat: 26.81 },
    dest: { name: 'Panteón de Roma', lng: 12.4768, lat: 41.8986 },
    distanceKm: 2800,
    noteEs: 'Fustes monolíticos de 11,8 m arrastrados hasta el Nilo, embarcados por Alejandría hacia Ostia y remontando el Tíber.',
    sourceEs: 'Archivo HARQ · Tema 2 Arquitectura romana',
  },
  {
    id: 'gueliz-stone',
    materialEs: 'Arenisca roja de Guéliz',
    materialEn: 'Guéliz red sandstone',
    workTitle: 'Alminar de la Kutubiyya (Marrakech)',
    origin: { name: 'Colinas de Guéliz', lng: -8.02, lat: 31.64 },
    dest: { name: 'Kutubiyya · Marrakech', lng: -7.9936, lat: 31.624 },
    distanceKm: 4,
    noteEs: 'Cantería próxima tallada en sillares regulares con rampas interiores aptas para caballerías durante la obra.',
    sourceEs: 'Archivo HARQ · Catálogo Marruecos',
  },
  {
    id: 'lioz-limestone',
    materialEs: 'Caliza blanca de Lioz',
    materialEn: 'Lioz limestone',
    workTitle: 'Monasterio de los Jerónimos (Lisboa)',
    origin: { name: 'Canteras de Sintra / Pero Pinheiro', lng: -9.32, lat: 38.86 },
    dest: { name: 'Belém · Lisboa', lng: -9.2067, lat: 38.6979 },
    distanceKm: 21,
    noteEs: 'Caliza fosilífera resistente al ambiente salino del Tajo, ideal para la filigrana escultórica manuelina.',
    sourceEs: 'Archivo HARQ · Patrimonio Ibérico',
  },
];

export interface PatronageEntry {
  workId: string;
  titleEs: string;
  patronEs: string;
  category: 'imperio' | 'iglesia' | 'mecenas' | 'industria';
  noteEs: string;
  sourceEs: string;
}

export const PATRONAGE_ENTRIES: PatronageEntry[] = [
  { workId: 'panteon', titleEs: 'Panteón, Roma', patronEs: 'Emperador Adriano', category: 'imperio', noteEs: 'Financiación imperial romana manteniendo la inscripción original de Marco Agripa en el friso.', sourceEs: 'Archivo HARQ · Tema 2' },
  { workId: 'san-pedro-vaticano', titleEs: 'Basílica de San Pedro', patronEs: 'Papado (Julio II y sucesores)', category: 'iglesia', noteEs: 'Financiada durante más de un siglo por la Cámara Apostólica, indulgencias y mecenazgo papal.', sourceEs: 'Archivo HARQ · Renacimiento' },
  { workId: 'villa-rotonda', titleEs: 'Villa Rotonda', patronEs: 'Paolo Almerico', category: 'mecenas', noteEs: 'Residencia campestre encargada a Andrea Palladio tras retirarse de la curia romana.', sourceEs: 'Archivo HARQ · Manierismo' },
  { workId: 'torre-eiffel', titleEs: 'Torre Eiffel', patronEs: 'Gustave Eiffel + Estado francés', category: 'industria', noteEs: 'Financiación mixta para la Exposición Universal de 1889 con concesión de explotación de 20 años.', sourceEs: 'Archivo HARQ · Industrial' },
];

export interface SiteDiaryPhase {
  id: string;
  workTitle: string;
  span: string;
  phases: { step: string; year: string; text: string }[];
}

export const SITE_DIARIES: SiteDiaryPhase[] = [
  {
    id: 'fiore',
    workTitle: 'Cúpula de Santa María del Fiore (Florencia)',
    span: '1420 – 1436',
    phases: [
      { step: '01', year: '1418', text: 'Concurso de la Opera del Duomo: Brunelleschi propone doble cascarón autoportante sin cimbra de madera.' },
      { step: '02', year: '1420', text: 'Inicio del levante octogonal con cadenas de piedra y madera para absorber los empujes de tracción.' },
      { step: '03', year: '1426', text: 'Introducción del aparejo en espina de pez (spina di pesce) evitando el deslizamiento del ladrillo fresco.' },
      { step: '04', year: '1436', text: 'Cierre del anillo de compresión y consagración de la cúpula; linterna iniciada tras concurso póstumo.' },
    ],
  },
  {
    id: 'sagrada',
    workTitle: 'La Sagrada Família (Barcelona)',
    span: '1882 – 2026',
    phases: [
      { step: '01', year: '1882', text: 'Inicio neogótico por Francisco de Paula del Villar en la cripta.' },
      { step: '02', year: '1883', text: 'Gaudí asume la dirección y transforma el proyecto con superficies regladas y pilares arborescentes.' },
      { step: '03', year: '1926', text: 'Fallece Gaudí con la fachada del Nacimiento casi concluida; deja maquetas de yeso como guía geométrica.' },
      { step: '04', year: '2010–26', text: 'Bóvedas cerradas y avance de las torres centrales mediante sillería pretensada CNC fiel a los modelos originales.' },
    ],
  },
];

export interface FamousErrorEntry {
  id: string;
  titleEs: string;
  location: string;
  causeEs: string;
  lessonEs: string;
  sourceEs: string;
}

export const FAMOUS_ERRORS: FamousErrorEntry[] = [
  {
    id: 'pisa',
    titleEs: 'Campanario inclinado de Pisa',
    location: 'Pisa, Italia · 1173–1372',
    causeEs: 'Cimentación superficial de ~3 m sobre suelos arcillosos-arenosos blandos y nivel freático desigual.',
    lessonEs: 'El estudio geotécnico previo es inseparable del cálculo de la superestructura.',
    sourceEs: 'Archivo HARQ · Patologías históricas',
  },
  {
    id: 'hagia-dome',
    titleEs: 'Colapso parcial de la 1.ª cúpula de Santa Sofía',
    location: 'Estambul, Turquía · 558',
    causeEs: 'Primera cúpula demasiado rebajada (alto empuje lateral) agravada por terremotos en el Bósforo.',
    lessonEs: 'Isidoro el Joven la elevó ~6,2 m reduciendo drásticamente el empuje horizontal.',
    sourceEs: 'Archivo HARQ · Bizancio',
  },
  {
    id: 'beauvais',
    titleEs: 'Hundimiento del coro de Beauvais',
    location: 'Beauvais, Francia · 1284',
    causeEs: 'Búsqueda de récord de altura (48 m) con esbeltez extrema y vanos demasiado amplios bajo carga de viento.',
    lessonEs: 'La estabilidad lateral frente al viento y la rigidez de arbotantes limitan el gótico puro.',
    sourceEs: 'Archivo HARQ · Gótico',
  },
];

export interface BudgetChoice {
  id: string;
  labelEs: string;
  costK: number;
  months: number;
  durability: string;
  impactEs: string;
}

export const BUDGET_MATERIALS: BudgetChoice[] = [
  { id: 'adobe', labelEs: 'Tapial / Adobe tradicional', costK: 180, months: 8, durability: 'Media (mantenimiento anual)', impactEs: 'Muy baja huella de carbono e integración local, sensible a lluvia intensa.' },
  { id: 'silleria', labelEs: 'Sillería de piedra caliza', costK: 640, months: 22, durability: 'Alta (secular)', impactEs: 'Fidelidad histórica excelente y gran inercia térmica; requiere canteros especializados.' },
  { id: 'acero-vidrio', labelEs: 'Estructura reversible acero/vidrio', costK: 520, months: 11, durability: 'Alta (reversible)', impactEs: 'Distingue claramente obra contemporánea de preexistencia (criterio de restauración).' },
];

export function findComparisonPair(): [ArchiveWork | undefined, ArchiveWork | undefined] {
  return [WORKS.find((w) => w.id === 'panteon'), WORKS.find((w) => w.id === 'coliseo')];
}

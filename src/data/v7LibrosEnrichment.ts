import raw from './v7Libros143.json';

export interface V7LibroRef {
  titulo: string;
  paginas: string;
  rol: string;
  mencionesVerificadas?: number;
}

export type V7ElementoAspecto = 'concepto' | 'estructura' | 'dimensiones' | 'epoca' | 'sintesis';

export interface V7ElementoRef {
  fuente: string;
  aspecto: V7ElementoAspecto;
  texto: string;
}

export interface V7FiguraRef {
  fuente: string;
  tipo: string;
  paginas: string;
  modo: 'redibujo_harq';
}

export interface V7LibrosWorkEntry {
  workId: string;
  libros: V7LibroRef[];
  elementos: V7ElementoRef[];
  figuras: V7FiguraRef[];
  discrepancias?: string[];
}

export interface V7LibrosStats {
  version: string;
  fecha: string;
  obrasEvaluadas: number;
  obrasConMaterial: number;
  obrasSinMaterial: number;
  totalReferenciasLibros: number;
  totalElementosPropios: number;
  totalFigurasRedibujo: number;
  totalObrasConDiscrepancias: number;
  reglaEditorial: string;
}

interface V7LibrosDataset {
  meta: V7LibrosStats;
  obras: V7LibrosWorkEntry[];
}

const dataset = raw as V7LibrosDataset;

export const V7_LIBROS_STATS: Readonly<V7LibrosStats> = Object.freeze({ ...dataset.meta });

const BY_WORK_ID = new Map<string, V7LibrosWorkEntry>(
  dataset.obras.map((entry) => [entry.workId, entry]),
);

export const V7_LIBROS_ASPECTO_LABELS: Record<V7ElementoAspecto, { es: string; en: string }> = {
  concepto: { es: 'Concepto', en: 'Concept' },
  estructura: { es: 'Estructura y material', en: 'Structure & material' },
  dimensiones: { es: 'Dimensiones citadas', en: 'Cited dimensions' },
  epoca: { es: 'Época y contexto', en: 'Period & context' },
  sintesis: { es: 'Síntesis monográfica', en: 'Monograph synthesis' },
};

/**
 * Returns verified scholarly book references for a HARQ work ID,
 * or `undefined` when the work has no verified material in the v7 books corpus
 * (44 of the 143 mandatory works have no entry and remain honestly empty).
 */
export function getV7LibrosForWork(workId: string): V7LibrosWorkEntry | undefined {
  return BY_WORK_ID.get(workId);
}

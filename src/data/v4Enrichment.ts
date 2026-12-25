import type {
  ArchiveWork,
  ImagenCredito,
  InscripcionInfo,
  Modelo3DRegistro,
  RestauracionCita,
  ValenciaCapa,
  WorkItem,
} from '@/types/harq';
import raw from './v4EnrichmentData.json';

interface LotePatch {
  lote: string;
  titleEs: string;
  architectEs: string;
  dateLabelEs: string;
  summaryEs: string;
  highlightsEs: string[];
  materialsEs: string;
  dimensionsEs: string | null;
  estadoConservacionDetalle: string;
  inscripcion: InscripcionInfo;
  fuentes: string[];
}

interface ValenciaExistingPatch {
  valenciaCapa: ValenciaCapa;
  lat?: number;
  lng?: number;
  osm?: string;
  restauracion?: RestauracionCita[];
  secondaryImages?: string[];
  creditosImagen?: ImagenCredito[];
  discrepancias?: string[];
}

interface CacElementRaw {
  id: string;
  nombre: string;
  autor: string;
  apertura: number | string | null;
  coords: { lat: number; lon: number; fuente: string } | null;
  dimensiones: string;
  estructura: string;
  materiales: string | null;
  patologias_restauracion: string;
}

interface CacCreditRaw extends ImagenCredito {
  elemento: string;
}

export interface ValenciaPendingLayerItem {
  id: string;
  nombre: string;
  capa: ValenciaCapa;
  coordenadas: { lat: number; lon: number; fuente: string; osm?: string } | null;
  notaCoordenadas?: string;
  restauracion: RestauracionCita[];
  nota: string;
}

const lotePatches = raw.lotePatches as Record<string, LotePatch>;
const valenciaExistingPatches = raw.valenciaExistingPatches as Record<string, ValenciaExistingPatch>;
const modelMap = raw.modelMap as unknown as Record<string, Modelo3DRegistro[]>;
const cacElements = raw.cacElements as CacElementRaw[];
const cacCredits = raw.cacCredits as CacCreditRaw[];
const cacFuentes = raw.cacFuentes as { tipo: string; cita: string; url: string; nota?: string }[];
const cacDiscrepancias = raw.cacDiscrepancias as string[];

export const VALENCIA_PENDING_LAYER_ITEMS = raw.valenciaHistoricaPending as ValenciaPendingLayerItem[];

export const VALENCIA_UNBUILT_CAC = cacElements
  .filter((el) => el.coords === null)
  .map((el) => ({
    id: el.id,
    nombre: el.nombre,
    autor: el.autor,
    dimensiones: el.dimensiones,
    estructura: el.estructura,
    estado: el.patologias_restauracion,
  }));

export const VALENCIA_CAPA_LABELS: Record<ValenciaCapa, { es: string; en: string; color: string }> = {
  romana: { es: 'Romana', en: 'Roman', color: '#f59e0b' },
  arabe: { es: 'Árabe', en: 'Andalusian / Islamic', color: '#14b8a6' },
  gotica: { es: 'Gótica', en: 'Gothic', color: '#60a5fa' },
  barroca: { es: 'Barroca', en: 'Baroque', color: '#c084fc' },
  modernista: { es: 'Modernista', en: 'Modernisme', color: '#fb7185' },
  cac: { es: 'CAC', en: 'CAC', color: '#e4c587' },
  'no-construido': { es: 'No construido', en: 'Unbuilt', color: '#94a3b8' },
};

function dms(val: number, pos: string, neg: string): string {
  const abs = Math.abs(val);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60);
  return `${d}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″${val >= 0 ? pos : neg}`;
}

function yearFromApertura(ap: number | string | null): number {
  if (typeof ap === 'number') return ap;
  if (typeof ap === 'string') {
    const match = ap.match(/\b(19|20)\d{2}\b/);
    if (match) return Number(match[0]);
  }
  return 2000;
}

const CAC_SOURCES = cacFuentes.map((f) => `${f.cita} · ${f.url}`);

/**
 * 7 built elements of Ciutat de les Arts i les Ciències (Valencia) backed by
 * verified OSM coordinates, CSIC/official citations and 25 CC BY / BY-SA photos
 * in public/assets/valencia-v4/cac/ (ensemble keeps its own 3 conjunto photos).
 * Zero invented data; unbuilt proposals stay in VALENCIA_UNBUILT_CAC only.
 */
export const CAC_BUILT_WORKS: WorkItem[] = cacElements
  .filter((el): el is CacElementRaw & { coords: { lat: number; lon: number; fuente: string } } => el.coords !== null)
  .map((el, idx) => {
    const id = `valencia-cac-${el.id.replace(/_/g, '-')}`;
    const imgs = cacCredits.filter((c) => c.elemento === el.id);
    const localPaths = imgs.map((c) => `assets/valencia-v4/cac/${c.archivo}`);
    const year = yearFromApertura(el.apertura);
    const dateStr = el.apertura === null ? '—' : String(el.apertura);
    const discrepancyForEl = cacDiscrepancias.filter((d) =>
      d.toLowerCase().includes(el.id.split('_')[0].replace('agora', 'àgora').replace('museu', 'museo')),
    );

    return {
      id,
      numberCode: `CAC·${String(idx + 1).padStart(2, '0')}`,
      title: { es: el.nombre, en: el.nombre },
      architect: { es: el.autor, en: el.autor },
      volume: 'VOL2',
      eraId: 'contemporanea',
      category: el.id === 'pont_assut_or' ? 'civic' : el.id === 'palau_arts' ? 'spectacle' : 'civic',
      syllabusTopic: {
        es: 'Valencia · Capa contemporánea CAC',
        en: 'Valencia · Contemporary CAC layer',
      },
      dateLabel: { es: dateStr, en: dateStr },
      yearSort: year,
      location: {
        es: 'Ciutat de les Arts i les Ciències, cauce del Turia, Valencia, España',
        en: 'City of Arts and Sciences, Turia riverbed, Valencia, Spain',
      },
      country: { es: 'España', en: 'Spain' },
      countryCode: 'ES',
      city: { es: 'Valencia', en: 'Valencia' },
      lat: el.coords.lat,
      lng: el.coords.lon,
      coordinates: `${dms(el.coords.lat, 'N', 'S')} ${dms(el.coords.lon, 'E', 'O')}`,
      typology: {
        es: 'Arquitectura contemporánea · Complejo cultural y científico',
        en: 'Contemporary architecture · Cultural & scientific complex',
      },
      dimensions: { es: el.dimensiones, en: el.dimensiones },
      materials: { es: el.materiales ?? 'No especificado', en: el.materiales ?? 'Unspecified' },
      image: localPaths[0],
      secondaryImages: localPaths.slice(1),
      hasInteractive3D: false,
      isMandatoryRecognition: false,
      valenciaCapa: 'cac',
      estadoConservacionDetalle: el.patologias_restauracion,
      restauracion: [
        {
          cita: el.patologias_restauracion,
          url: el.id === 'palau_arts'
            ? 'https://arquitecturaviva.com/articulos/el-caso-de-santiago-calatrava'
            : el.id === 'agora'
              ? 'https://www.riarte.es/bitstream/handle/20.500.12251/2743/CERCHA%20154%20OCT-22.%20pp.%2062-68.%20CaixaForum%20Valencia.%20Arte%20dentro%20del%20arte.pdf?sequence=1&isAllowed=y'
              : 'https://informesdelaconstruccion.revistas.csic.es/index.php/informesdelaconstruccion/article/view/691',
        },
      ],
      creditosImagen: imgs.map(({ elemento: _e, ...rest }) => rest),
      discrepancias: discrepancyForEl.length ? discrepancyForEl : undefined,
      summary: { es: el.estructura, en: el.estructura },
      highlights: [
        { es: `Coordenadas verificadas (${el.coords.fuente}).`, en: `Verified coordinates (${el.coords.fuente}).` },
      ],
      sources: CAC_SOURCES,
    };
  });

/**
 * Applies Lotes 01 & 02 (verbatim), Valencia layers/restoration/licensed photos,
 * and audited 3D model registry metadata onto WORKS without modifying original
 * dataset files or inventing missing facts.
 */
export function applyV4Enrichment(works: ArchiveWork[]): ArchiveWork[] {
  return works.map((work) => {
    let next: ArchiveWork = work;

    const lote = lotePatches[work.id];
    if (lote) {
      const mergedSources = [...new Set([...next.sources, ...lote.fuentes])];
      next = {
        ...next,
        title: { ...next.title, es: lote.titleEs },
        architect: { ...next.architect, es: lote.architectEs },
        dateLabel: { ...next.dateLabel, es: lote.dateLabelEs },
        summary: { ...next.summary, es: lote.summaryEs },
        materials: { ...next.materials, es: lote.materialsEs },
        dimensions: lote.dimensionsEs
          ? { ...next.dimensions, es: lote.dimensionsEs }
          : next.dimensions,
        highlights: lote.highlightsEs.map((es, i) => ({
          es,
          en: next.highlights[i]?.en ?? '',
        })),
        estadoConservacionDetalle: lote.estadoConservacionDetalle,
        inscripcion: lote.inscripcion,
        sources: mergedSources,
      };
    }

    const valPatch = valenciaExistingPatches[work.id];
    if (valPatch) {
      const nextSec = valPatch.secondaryImages
        ? [...new Set([...(next.secondaryImages ?? []), ...valPatch.secondaryImages])].filter((s) => s !== next.image)
        : next.secondaryImages;
      const nextSources = valPatch.restauracion
        ? [...new Set([...next.sources, ...valPatch.restauracion.map((r) => `${r.cita} · ${r.url}`)])]
        : next.sources;
      const extraMeta = {
        valenciaCapa: valPatch.valenciaCapa,
        ...(valPatch.restauracion ? { restauracion: valPatch.restauracion } : {}),
        ...(nextSec ? { secondaryImages: nextSec } : {}),
        ...(valPatch.creditosImagen ? { creditosImagen: valPatch.creditosImagen } : {}),
        ...(valPatch.discrepancias ? { discrepancias: valPatch.discrepancias } : {}),
        sources: nextSources,
      };
      if (next.lat !== null && next.lng !== null && valPatch.lat !== undefined && valPatch.lng !== undefined) {
        next = {
          ...next,
          ...extraMeta,
          lat: valPatch.lat,
          lng: valPatch.lng,
          coordinates: `${dms(valPatch.lat, 'N', 'S')} ${dms(valPatch.lng, 'E', 'O')}`,
        };
      } else {
        next = { ...next, ...extraMeta };
      }
    }

    const models = modelMap[work.id];
    if (models && models.length > 0) {
      next = {
        ...next,
        modelo3d: [...(next.modelo3d ?? []), ...models],
      };
    }

    return next;
  });
}

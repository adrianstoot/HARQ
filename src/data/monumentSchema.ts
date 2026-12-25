import type { WorkItem } from '@/types/harq';

/**
 * Unified Monument Schema v1.0 for HARQ catalog interoperability, archaeological status rigor
 * (`original` | `reconstruccion` | `hipotesis`), and future Draco/KTX2 3D layer pipelines.
 */

export type ArchaeologicalStatus = 'original' | 'reconstruccion' | 'hipotesis';

export interface UnifiedMonumentLayer {
  id: string;
  order: number;
  label: string;
  meshName: string;
  material: string;
  status: ArchaeologicalStatus;
  description: string;
  tools: string[];
}

export interface UnifiedMonumentRecord {
  id: string;
  slug: string;
  name: string;
  location: {
    city: string;
    country: string;
    coordinates: { lat: number | null; lng: number | null };
  };
  chronology: {
    yearStart: number;
    eraId: WorkItem['eraId'];
    dateLabel: string;
    timelineRange: [number, number];
  };
  classification: {
    typology: string;
    materials: string[];
    category: WorkItem['category'];
    track: 'UNI' | 'GLOBAL';
    isMandatoryRecognition: boolean;
  };
  dimensionsLabel: string;
  assets: {
    thumbnail: string;
    hasInteractive3D: boolean;
  };
  layers?: UnifiedMonumentLayer[];
  sources: string[];
}

export interface UnifiedCatalogEnvelope {
  schemaVersion: '1.0';
  monuments: UnifiedMonumentRecord[];
}

/** Reference archaeological layer breakdown for the Pantheon pilot monument. */
export const PANTHEON_ARCHAEOLOGICAL_LAYERS: UnifiedMonumentLayer[] = [
  {
    id: 'cimentacion',
    order: 1,
    label: 'Cimentación',
    meshName: 'Layer_Foundation',
    material: 'opus-caementicium',
    status: 'original',
    description: 'Anillo circular de 4,5 m de profundidad y 7,3 m de ancho en hormigón puzolánico.',
    tools: ['groma', 'chorobates', 'fistuca'],
  },
  {
    id: 'muros',
    order: 2,
    label: 'Muros de la Rotunda',
    meshName: 'Layer_Rotunda_Walls',
    material: 'opus-testaceum',
    status: 'original',
    description: 'Tambor cilíndrico con arcos de descarga integrados para repartir cargas hacia los machones.',
    tools: ['truella', 'libella', 'perpendiculum'],
  },
  {
    id: 'cimbras',
    order: 3,
    label: 'Cimbras y Andamiaje',
    meshName: 'Layer_Centering',
    material: 'madera-roble',
    status: 'hipotesis',
    description: 'Hipótesis reconstructiva de la estructura temporal de madera de roble que sostuvo el encofrado hasta el fraguado.',
    tools: ['azuela', 'mazo', 'cunei'],
  },
  {
    id: 'cupula',
    order: 4,
    label: 'Cúpula y Óculo',
    meshName: 'Layer_Dome',
    material: 'opus-caementicium',
    status: 'original',
    description: 'Áridos aligerados progresivamente hacia el óculo abierto de 8,9 m (travertino → toba → piedra pómez).',
    tools: ['polyspaston', 'capacho'],
  },
  {
    id: 'acabados',
    order: 5,
    label: 'Mármoles Interiores',
    meshName: 'Layer_Marble_Cladding',
    material: 'marmol-giallo-antico',
    status: 'reconstruccion',
    description: 'Aplacado interior fijado con grapas de bronce y sellado con plomo (con sectores restaurados).',
    tools: ['cincel-bronce', 'libella'],
  },
];

export function toUnifiedMonumentRecord(w: WorkItem): UnifiedMonumentRecord {
  const matRaw = w.materials?.es ?? '';
  const materials = matRaw
    ? matRaw.split(/[,;·]/).map((s) => s.trim()).filter(Boolean)
    : [];
  return {
    id: w.id,
    slug: w.id,
    name: w.title.es,
    location: {
      city: w.city.es,
      country: w.country.es,
      coordinates: { lat: w.lat, lng: w.lng },
    },
    chronology: {
      yearStart: w.yearSort,
      eraId: w.eraId,
      dateLabel: w.dateLabel.es,
      timelineRange: [w.yearSort, 2026],
    },
    classification: {
      typology: w.typology.es,
      materials,
      category: w.category,
      track: w.isMandatoryRecognition ? 'UNI' : 'GLOBAL',
      isMandatoryRecognition: Boolean(w.isMandatoryRecognition),
    },
    dimensionsLabel: w.dimensions?.es ?? '',
    assets: {
      thumbnail: w.image,
      hasInteractive3D: Boolean(w.hasInteractive3D),
    },
    layers: w.id === 'panteon' ? PANTHEON_ARCHAEOLOGICAL_LAYERS : undefined,
    sources: w.sources ?? [],
  };
}

export function exportUnifiedCatalogEnvelope(works: WorkItem[]): UnifiedCatalogEnvelope {
  return {
    schemaVersion: '1.0',
    monuments: works.map(toUnifiedMonumentRecord),
  };
}

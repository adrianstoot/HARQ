import type { Feature, FeatureCollection, LineString } from 'geojson';
import type { ArchiveWork } from '@/types/harq';

/**
 * Architectural Influence Graph — Animated great-circle lineage arcs connecting
 * works sharing structural DNA chronologically across the 3D Globe.
 */

export interface InfluenceChain {
  id: string;
  labelEs: string;
  color: string;
  workIds: string[];
}

export const INFLUENCE_CHAINS: InfluenceChain[] = [
  {
    id: 'dome-concrete',
    labelEs: 'Cúpula y casetones',
    color: '#f0cf88',
    workIds: ['panteon', 'santa-sofia', 'santa-maria-fiore', 'san-pedro-vaticano', 'catedral-san-pablo-londres'],
  },
  {
    id: 'horseshoe-arch',
    labelEs: 'Arco de herradura y luz islámica',
    color: '#5eead4',
    workIds: ['mezquita-damasco', 'mezquita-cordoba', 'gran-mezquita-kairouan', 'qarawiyyin', 'sinagoga-santa-maria-blanca', 'alhambra'],
  },
  {
    id: 'gothic-rib',
    labelEs: 'Bóveda de crucería y arbotante',
    color: '#93c5fd',
    workIds: ['notre-dame', 'catedral-chartres', 'catedral-reims', 'catedral-amiens', 'catedral-burgos', 'catedral-leon', 'catedral-colonia', 'sagrada-familia'],
  },
  {
    id: 'reinforced-modern',
    labelEs: 'Hormigón armado y planta libre',
    color: '#fda4af',
    workIds: ['villa-savoye', 'pabellon-barcelona', 'casa-cascada', 'catedral-brasilia', 'guggenheim-bilbao'],
  },
  {
    id: 'stepped-sacred',
    labelEs: 'Montaña sagrada escalonada',
    color: '#fbbf24',
    workIds: ['piramide-guiza', 'borobudur', 'prambanan', 'angkor-wat', 'kandariya-mahadeva'],
  },
];

function greatCircleArc(a: [number, number], b: [number, number], steps = 28): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lng = a[0] + (b[0] - a[0]) * t;
    const lat = a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * Math.min(8, Math.abs(b[0] - a[0]) * 0.14);
    pts.push([lng, Math.max(-85, Math.min(85, lat))]);
  }
  return pts;
}

export function buildInfluenceGraphGeoJSON(works: ArchiveWork[]): FeatureCollection<LineString> {
  const byId = new Map(works.map((w) => [w.id, w]));
  const features: Feature<LineString>[] = [];

  for (const chain of INFLUENCE_CHAINS) {
    const resolved = chain.workIds
      .map((id) => byId.get(id))
      .filter((w): w is ArchiveWork => Boolean(w && w.lat !== null && w.lng !== null));

    for (let i = 0; i < resolved.length - 1; i++) {
      const a = resolved[i];
      const b = resolved[i + 1];
      features.push({
        type: 'Feature',
        properties: {
          chainId: chain.id,
          label: chain.labelEs,
          color: chain.color,
          from: a.title.es,
          to: b.title.es,
        },
        geometry: {
          type: 'LineString',
          coordinates: greatCircleArc([a.lng!, a.lat!], [b.lng!, b.lat!]),
        },
      });
    }
  }
  return { type: 'FeatureCollection', features };
}

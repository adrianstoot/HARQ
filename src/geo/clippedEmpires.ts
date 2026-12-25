import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import type { WorldEraSnapshotId } from '@/data/worldChronology';
import type { HistoricalWorldId } from '@/data/moroccoWorld';

export interface ClippedEpochData {
  territories: FeatureCollection<Polygon | MultiPolygon>;
  contemporaries: FeatureCollection<Polygon | MultiPolygon>;
}

const eraCache = new Map<WorldEraSnapshotId, FeatureCollection<Polygon | MultiPolygon>>();
const eraPending = new Map<WorldEraSnapshotId, Promise<FeatureCollection<Polygon | MultiPolygon>>>();

const worldCache = new Map<HistoricalWorldId, Record<string, ClippedEpochData>>();
const worldPending = new Map<HistoricalWorldId, Promise<Record<string, ClippedEpochData> | null>>();

export function getCachedClippedWorldEra(
  eraId: WorldEraSnapshotId,
): FeatureCollection<Polygon | MultiPolygon> | null {
  if (eraId === 'present') return { type: 'FeatureCollection', features: [] };
  return eraCache.get(eraId) ?? null;
}

export function loadClippedWorldEra(
  eraId: WorldEraSnapshotId,
): Promise<FeatureCollection<Polygon | MultiPolygon>> {
  if (eraId === 'present') return Promise.resolve({ type: 'FeatureCollection', features: [] });
  const hit = eraCache.get(eraId);
  if (hit) return Promise.resolve(hit);
  const inflight = eraPending.get(eraId);
  if (inflight) return inflight;
  const p = fetch(`assets/geo/clipped/era-${eraId}.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<FeatureCollection<Polygon | MultiPolygon>>;
    })
    .then((fc) => {
      eraCache.set(eraId, fc);
      eraPending.delete(eraId);
      return fc;
    })
    .catch(() => {
      eraPending.delete(eraId);
      return { type: 'FeatureCollection' as const, features: [] };
    });
  eraPending.set(eraId, p);
  return p;
}

export function getCachedClippedWorldEpoch(
  worldId: HistoricalWorldId,
  epochId: string,
): ClippedEpochData | null {
  return worldCache.get(worldId)?.[epochId] ?? null;
}

export function loadClippedWorld(
  worldId: HistoricalWorldId,
): Promise<Record<string, ClippedEpochData> | null> {
  const hit = worldCache.get(worldId);
  if (hit) return Promise.resolve(hit);
  const inflight = worldPending.get(worldId);
  if (inflight) return inflight;
  const p = fetch(`assets/geo/clipped/world-${worldId}.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<Record<string, ClippedEpochData>>;
    })
    .then((data) => {
      worldCache.set(worldId, data);
      worldPending.delete(worldId);
      return data;
    })
    .catch(() => {
      worldPending.delete(worldId);
      return null;
    });
  worldPending.set(worldId, p);
  return p;
}

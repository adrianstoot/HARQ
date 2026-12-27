import type { FeatureCollection, LineString } from 'geojson';
import geodesy from 'geographiclib-geodesic';
import type { ConqRoute, ConqWaypoint } from './explorersData';
import type { ArchiveWork } from '@/types/harq';
import lanes from './voyageLanes.json' with { type: 'json' };

type LL = [number, number];
type Stop = ConqWaypoint & { coordinates: LL };
type Leg = { points: LL[]; sea: boolean; km: number[]; begin: number; end: number };
const routes = lanes as unknown as Record<string, Record<number, LL[]>>;

function delta(a: number, b: number) { return ((b - a + 540) % 360) - 180; }
function point(a: LL, b: LL, p: number): LL {
  return [((a[0] + delta(a[0], b[0]) * p + 540) % 360) - 180, a[1] + (b[1] - a[1]) * p];
}

export function distanceKm(a: LL, b: LL): number {
  return (geodesy.Geodesic.WGS84.Inverse(a[1],a[0],b[1],b[0]).s12 ?? 0) / 1000;
}

/** Cumulative WGS84 distances along the displayed corridor, never elapsed voyage time. */
export function computeRouteStats(route: ConqRoute) {
  const validWps = route.waypoints.filter((w): w is Stop => !!w.coordinates && w.coordinates.every(Number.isFinite));
  const lane = routes[route.id];
  const legs: Leg[] = [];
  let totalKm = 0;
  const legKm = [0];
  const hasPartial = validWps.length < route.waypoints.length;
  for (let i=1; i<validWps.length; i++) {
    // At a coastline keep the vessel offshore. The historic marker stays at
    // the documented coordinates, which may be inland or a town centroid.
    const water = lane?.[i];
    const raw = water ?? [
      lane?.[i-1]?.slice(-1)[0] ?? validWps[i-1].coordinates,
      lane?.[i+1]?.[0] ?? validWps[i].coordinates,
    ];
    const begin = totalKm;
    const points = [raw[0]];
    const km = [begin];
    for (let j=1; j<raw.length; j++) {
      const a = raw[j-1], b = raw[j];
      // Subdivide along the verified connector. Curved splines could cut
      // through peninsulas. Short segments also limit Mercator chord error.
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(delta(a[0],b[0])),Math.abs(b[1]-a[1])) * 4));
      for (let k=1; k<=n; k++) {
        const xy = k === n ? b : point(a,b,k/n);
        totalKm += distanceKm(points[points.length-1], xy);
        points.push(xy);
        km.push(totalKm);
      }
    }
    legs.push({points, sea: !!water, km, begin, end: totalKm});
    legKm.push(Math.round(totalKm) - Math.round(begin));
  }
  const stopProgress = [0,...legs.map(l => l.end / (totalKm || 1))];
  // Estimate real voyage duration strictly from documented date range (YYYY-MM-DD/YYYY-MM-DD or YYYY-YYYY)
  let durationLabel = '—';
  const isoMatch = /(\d{4})-(\d{2})-(\d{2})\s*\/\s*(\d{4})-(\d{2})-(\d{2})/.exec(route.dates);
  if (isoMatch) {
    const start = Date.UTC(+isoMatch[1], +isoMatch[2] - 1, +isoMatch[3]);
    const end = Date.UTC(+isoMatch[4], +isoMatch[5] - 1, +isoMatch[6]);
    const days = Math.max(1, Math.round((end - start) / 86400000));
    durationLabel = days > 400 ? `${(days / 365.25).toFixed(1)} años` : `${days} días`;
  } else {
    const yrs = route.dates.match(/\d{4}/g);
    if (yrs && yrs.length >= 2) {
      const diff = Math.max(0, Number(yrs[1]) - Number(yrs[0]));
      durationLabel = diff === 0 ? '< 1 año' : `${diff} ${diff === 1 ? 'año' : 'años'}`;
    } else if (yrs && yrs.length === 1) {
      durationLabel = yrs[0];
    }
  }

  return {totalKm: Math.round(totalKm), distance: totalKm, legs, legKm, validWps,
    stopProgress, hasPartial, durationLabel, isMar: legs.some(l=>l.sea)};
}
type Stats = ReturnType<typeof computeRouteStats>;

/** Constant ground speed independent of waypoint density. */
export function positionAt(s: Stats, progress: number) {
  const d = s.distance * Math.max(0, Math.min(1,progress));
  const found = s.legs.findIndex(l=>l.end > d);
  const index = found < 0 ? s.legs.length - 1 : found;
  const leg = s.legs[index];
  if (!leg) return null;
  let j = 1;
  while (j < leg.km.length-1 && leg.km[j] < d) j++;
  const a = leg.points[j-1], b = leg.points[j];
  const xy = point(a,b,(d-leg.km[j-1]) / (leg.km[j]-leg.km[j-1] || 1));
  const headingDeg = Math.atan2(delta(a[0],b[0]) * Math.cos(xy[1] * Math.PI / 180), b[1]-a[1]) * 180/Math.PI;
  return {index, j, xy, headingDeg, sea: leg.sea};
}

/** End both sides of an antimeridian crossing at the same latitude. */
function split(points: LL[]): LL[][] {
  const result: LL[][] = [];
  let line: LL[] = [points[0]];
  for (let i=1; i<points.length; i++) {
    const a=points[i-1], b=points[i];
    if (Math.abs(b[0]-a[0]) > 180) {
      const edge = a[0]>0 ? 180 : -180;
      const lat = a[1] + (b[1]-a[1]) * (edge-a[0]) / (delta(a[0],b[0]) || 1);
      result.push([...line,[edge,lat]]);
      line = [[-edge,lat]];
    }
    line.push(b);
  }
  if (line.length>1) result.push(line);
  return result;
}

export function voyageLines(s: Stats, progress=1, year=Infinity): FeatureCollection<LineString> {
  const features: FeatureCollection<LineString>['features'] = [];
  const head = positionAt(s,progress);
  if (!head || progress<=0) return {type:'FeatureCollection', features};
  for (let i=0; i<=head.index; i++) {
    const l = s.legs[i];
    if (Number(s.validWps[i+1].date.slice(0,4)) > year) break;
    const points = i === head.index ? [...l.points.slice(0,head.j),head.xy] : l.points;
    for (const coordinates of split(points)) {
      features.push({type:'Feature', properties:{sea:l.sea}, geometry:{type:'LineString',coordinates}});
    }
  }
  return {type:'FeatureCollection',features};
}

/** Only claim nearby, already-built works. Use the end of explicit
 * construction ranges and avoid buildings lost, rebuilt or undated. */
export function arrivalWorks(works: ArchiveWork[], stop: Stop) {
  const year = Number(stop.date.slice(0,4));
  return works.flatMap(work => {
    if (work.lat == null || work.lng == null || !(work.yearSort < year)
      || (work.conservationState && work.conservationState !== 'standing')) return [];
    const label = work.dateLabel.es;
    const years = label.match(/\b\d{3,4}\b/g)?.map(Number) ?? [];
    if (!years.length || (work.yearSort > 0 && Math.max(...years) >= year)) return [];
    if (Math.abs(work.lat - stop.coordinates[1]) > 1) return [];
    const km = distanceKm(stop.coordinates,[work.lng,work.lat]);
    return km<=100 ? [{work,km:Math.round(km)}] : [];
  }).sort((a,b)=>a.km-b.km);
}

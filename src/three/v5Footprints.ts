import type { FeatureCollection, MultiPolygon, MultiLineString, Point } from 'geojson';
import type { Map as Atlas, PointLike, GeoJSONSource } from 'maplibre-gl';
import { CITY_LAYERS_V4 } from '@/data/cityLayersV4';

type Site = { qid: string; name: string; lat: number; lng: number; heading: number; height: number };
type FootprintAtlas = FeatureCollection<MultiPolygon, Site>;
type Tile = FeatureCollection<MultiPolygon | MultiLineString>;

const CLOSE_ZOOM = 14.5;
const SHAPES = 'v5-footprints';
const GROUND = 'v5-footprint-ground';
const LINE = 'v5-footprint-line';
const VOLUME = 'v5-footprint-volume';
const DETAIL = 'v5-footprint-detail';
const RELIEF = 'v5-footprint-relief';
const URBAN = 'v5-footprint-urban';
const POINTS = 'v5-footprint-points';
const NAMES = 'v5-footprint-names';
const credits = '© Álvaro C. Chulvi · Offlined Landmarks 3D · CC BY 4.0 · HARQ LOD · © OpenStreetMap';
const terrain = 'MDT05 © Instituto Geográfico Nacional de España · 3DEP data courtesy of the U.S. Geological Survey · Terrain Tiles: SRTM, GMTED2010 and 3DEP courtesy of the U.S. Geological Survey, ETOPO1 U.S. National Oceanic and Atmospheric Administration · EU-DEM produced using Copernicus data and information funded by the European Union';

async function localData<T>(path: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(import.meta.env.BASE_URL + 'assets/v5/' + path, { signal });
  if (!res.ok) throw new Error('Local footprint unavailable: ' + path);
  return res.json() as Promise<T>;
}

// Approximate apparent solar direction at this place and instant. Keep a weak,
// cool fill below the horizon so the night-time model remains legible.
export function solarLight(lat: number, lng: number, time = Date.now()) {
  const rad = Math.PI / 180;
  const day = time / 86400000 - 10957.5;
  const m = (357.5291 + .98560028 * day) * rad;
  const lambda = m + (1.9148 * Math.sin(m) + .02 * Math.sin(2*m) + .0003 * Math.sin(3*m) + 282.9372) * rad;
  const dec = Math.asin(Math.sin(lambda) * Math.sin(23.4397*rad));
  const ra = Math.atan2(Math.sin(lambda) * Math.cos(23.4397*rad), Math.cos(lambda));
  const hour = (280.16 + 360.9856235 * day + lng)*rad - ra;
  const phi = lat * rad;
  const altitude = Math.asin(Math.sin(phi)*Math.sin(dec) + Math.cos(phi)*Math.cos(dec)*Math.cos(hour))/rad;
  const azimuth = 180 + Math.atan2(Math.sin(hour), Math.cos(hour)*Math.sin(phi)-Math.tan(dec)*Math.cos(phi))/rad;
  return {
    anchor: 'map' as const,
    position: [1.5, azimuth, 90 - Math.max(12, altitude)] as [number, number, number],
    color: altitude < 0 ? '#c1d9ff' : altitude < 18 ? '#ffcb91' : '#fff3da',
    intensity: altitude < 0 ? .4 : .56,
  };
}

// The urban studies contain verified points, not building polygons. Preserve
// their survey type instead of inferring walls from a single coordinate.
function urbanSites(): FeatureCollection<Point> {
  const data: FeatureCollection<Point> = { type: 'FeatureCollection', features: [] };
  const seen = new Set<string>();
  for (const city of Object.values(CITY_LAYERS_V4)) {
    for (const stage of city.capas) for (const item of stage.elementos) {
      if (item.certeza !== 'verificada' || !item.coordenadas || !item.obraId || seen.has(item.obraId)) continue;
      seen.add(item.obraId);
      const [lat, lng] = item.coordenadas;
      data.features.push({
        type: 'Feature', properties: { workId: item.obraId, name: item.nombre },
        geometry: { type: 'Point', coordinates: [lng, lat] },
      });
    }
  }
  return data;
}

export class V5Footprints {
  private atlas?: FootprintAtlas;
  private loading = false;
  private readonly controller = new AbortController();
  private readonly tiles = new Map<string, Promise<Tile>>();
  private key = '';
  private revision = 0;
  private lighting = '';

  constructor(private map: Atlas) {}

  public update() {
    if (this.controller.signal.aborted || this.map.getZoom() < CLOSE_ZOOM) return;
    if (!this.atlas) {
      if (this.loading) return;
      this.loading = true;
      localData<FootprintAtlas>('offlined-footprints.geojson', this.controller.signal)
        .then(data => {
          this.atlas = data;
          if (this.map.getSource('v5-offlined-src')) this.update();
        })
        .catch(error => { if (!this.controller.signal.aborted) console.warn('[V5]', error); })
        .finally(() => { this.loading = false; });
      return;
    }
    const map = this.map;
    if (!map.getSource(SHAPES)) this.install(this.atlas);
    const center = map.getCenter().wrap();
    const lightKey = [center.lat.toFixed(1), center.lng.toFixed(1), Math.floor(Date.now()/60000)].join(':');
    if (lightKey !== this.lighting) {
      map.setLight(solarLight(center.lat, center.lng));
      this.lighting = lightKey;
    }

    // Only the nearest visible studies need their detailed silhouette and
    // topography. No parsing or fetches for the rest of the globe.
    const bounds = map.getBounds();
    const x = Math.cos(center.lat * Math.PI / 180);
    const visible = this.atlas.features.map(({ properties: p }) => ({
      qid: p.qid,
      distance: Math.hypot((p.lng-center.lng)*x, p.lat-center.lat),
      visible: bounds.contains([p.lng,p.lat]),
    })).filter(p => p.visible || p.distance < .012)
      .sort((a,b) => a.distance - b.distance).slice(0, 12);
    const key = visible.map(p => p.qid).sort().join('|');
    if (key === this.key) return;
    this.key = key;
    const token = ++this.revision;
    const promises = visible.map(({ qid }) => {
      if (!this.tiles.has(qid)) {
        const url = 'footprints/' + qid + '.geojson';
        this.tiles.set(qid, localData<Tile>(url, this.controller.signal).catch(error => {
          this.tiles.delete(qid);
          if (!this.controller.signal.aborted) console.warn('[V5]', error);
          this.key = '';
          return { type: 'FeatureCollection' as const, features: [] };
        }));
      }
      return this.tiles.get(qid)!;
    });
    void Promise.all(promises).then(data => {
      if (this.controller.signal.aborted || token !== this.revision) return;
      const src = map.getSource<GeoJSONSource>(DETAIL);
      src?.setData({ type: 'FeatureCollection', features: data.flatMap(d => d.features) });
    });
  }

  private install(atlas: FootprintAtlas) {
    const map = this.map;
    this.key = '';
    this.lighting = '';
    this.revision++;
    const before = map.getLayer('v5-offlined-clusters') ? 'v5-offlined-clusters' : undefined;
    map.addSource(SHAPES, { type: 'geojson', data: atlas, attribution: credits, tolerance: .15, maxzoom: 18 });
    map.addSource(DETAIL, { type: 'geojson', data: {type: 'FeatureCollection',features: []},
      attribution: terrain, tolerance: .15, maxzoom: 18 });
    map.addSource(URBAN, { type: 'geojson', data: urbanSites() });
    map.addLayer({
      id: RELIEF, source: DETAIL, type: 'line', minzoom: CLOSE_ZOOM,
      filter: ['==', ['get', 'kind'], 'relief'],
      paint: { 'line-width': .9, 'line-opacity': .32, 'line-color': '#f5d399' },
    }, before);
    map.addLayer({
      id: GROUND, source: SHAPES, type: 'fill', minzoom: CLOSE_ZOOM,
      paint: { 'fill-color': '#e0b266', 'fill-opacity': .16 },
    }, before);
    map.addLayer({
      id: LINE, source: SHAPES, type: 'line', minzoom: CLOSE_ZOOM,
      paint: { 'line-color': '#ffdf9a', 'line-width': ['interpolate',['linear'],['zoom'],14.5,1.15,18,2] },
    }, before);
    map.addLayer({
      id: VOLUME, source: DETAIL, type: 'fill-extrusion', minzoom: CLOSE_ZOOM,
      filter: ['==',['get','kind'],'volume'],
      paint: {
        'fill-extrusion-base': ['get','base'], 'fill-extrusion-height': ['get','height'],
        'fill-extrusion-color': ['interpolate',['linear'],['get','height'],0,'#ba8144',40,'#edc586',155,'#fff0c2'],
        'fill-extrusion-vertical-gradient': true,
        'fill-extrusion-opacity': ['interpolate',['linear'],['zoom'],14.5,.72,16.5,.94],
      },
    }, before);
    map.addLayer({
      id: POINTS, source: URBAN, type: 'circle', minzoom: CLOSE_ZOOM,
      paint: { 'circle-radius':4, 'circle-color':'#282115', 'circle-stroke-width':1.5, 'circle-stroke-color':'#ffd491' },
    }, before);
    map.addLayer({
      id: NAMES, source: URBAN, type: 'symbol', minzoom: 16,
      layout: { 'text-field':['get','name'], 'text-size':11, 'text-offset':[0,1.25] },
      paint: { 'text-color':'#ffe6b6', 'text-halo-color':'#101622', 'text-halo-width':1.5 },
    }, before);
  }

  public hit(point: PointLike) {
    if (this.map.getZoom() < CLOSE_ZOOM || !this.map.getLayer(VOLUME)) return;
    return this.map.queryRenderedFeatures(point, { layers: [VOLUME, GROUND, POINTS, NAMES] })[0]?.properties;
  }

  public dispose() {
    this.controller.abort();
    this.tiles.clear();
    for (const id of [NAMES, POINTS, VOLUME, LINE, GROUND, RELIEF]) if (this.map.getLayer(id)) this.map.removeLayer(id);
    for (const id of [URBAN, DETAIL, SHAPES]) if (this.map.getSource(id)) this.map.removeSource(id);
  }
}

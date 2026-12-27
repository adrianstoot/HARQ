import type * as maplibregl from 'maplibre-gl';
import type { V5OfflinedLandmark, V5WalkableCity } from '@/data/v5Data';

const OFF_SRC = 'v5-offlined-src';
const OFF_CLUSTER = 'v5-offlined-clusters';
const OFF_CLUSTER_COUNT = 'v5-offlined-cluster-count';
const OFF_PIN = 'v5-offlined-pins';

const CITY_SRC = 'v5-cities-src';
const CITY_RING = 'v5-cities-rings';
const CITY_LABEL = 'v5-cities-labels';

export interface V5GlobeLayerCallbacks {
  onSelectOfflined: (qid: string) => void;
  onSelectCity: (cityId: string) => void;
}

export class V5GlobeLayers {
  private map: maplibregl.Map;
  private cbs: V5GlobeLayerCallbacks;
  private bound = false;
  private disposed = false;
  private offlinedData: V5OfflinedLandmark[] = [];
  private citiesData: V5WalkableCity[] = [];
  private showOfflined = false;
  private showCities = true;

  constructor(map: maplibregl.Map, cbs: V5GlobeLayerCallbacks) {
    this.map = map;
    this.cbs = cbs;
  }

  public setData(offlined: V5OfflinedLandmark[], cities: V5WalkableCity[]) {
    this.offlinedData = offlined;
    this.citiesData = cities;
    this.sync();
  }

  public setVisibility(offlined: boolean, cities: boolean) {
    this.showOfflined = offlined;
    this.showCities = cities;
    this.sync();
  }

  public sync() {
    if (this.disposed || !this.map.isStyleLoaded()) return;
    try {
      this.ensureSourcesAndLayers();
      this.bindClicksOnce();

      const offSrc = this.map.getSource(OFF_SRC) as maplibregl.GeoJSONSource | undefined;
      if (offSrc) {
        offSrc.setData({
          type: 'FeatureCollection',
          features: this.offlinedData.map((m) => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [m.lng, m.lat] },
            properties: {
              qid: m.qid,
              name: m.name,
              hasHarq: m.harqWorkId ? 1 : 0,
              has3D: m.harqHas3D ? 1 : 0,
              protected: m.rightsStatus === 'protected' ? 1 : 0,
            },
          })),
        });
      }

      const citySrc = this.map.getSource(CITY_SRC) as maplibregl.GeoJSONSource | undefined;
      if (citySrc) {
        citySrc.setData({
          type: 'FeatureCollection',
          features: this.citiesData
            .filter((c) => c.ready)
            .map((c) => ({
              type: 'Feature',
              geometry: { type: 'Point', coordinates: [c.lng, c.lat] },
              properties: {
                id: c.id,
                name: c.name.es,
                year: c.year,
              },
            })),
        });
      }

      const offVis = this.showOfflined ? 'visible' : 'none';
      for (const id of [OFF_CLUSTER, OFF_CLUSTER_COUNT, OFF_PIN]) {
        if (this.map.getLayer(id)) this.map.setLayoutProperty(id, 'visibility', offVis);
      }
      const cityVis = this.showCities ? 'visible' : 'none';
      for (const id of [CITY_RING, CITY_LABEL]) {
        if (this.map.getLayer(id)) this.map.setLayoutProperty(id, 'visibility', cityVis);
      }
    } catch {
      // Guard against transient style reload states
    }
  }

  private ensureSourcesAndLayers() {
    if (!this.map.getSource(OFF_SRC)) {
      this.map.addSource(OFF_SRC, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
        cluster: true,
        clusterMaxZoom: 8,
        clusterRadius: 34,
      });
    }
    if (!this.map.getLayer(OFF_CLUSTER)) {
      this.map.addLayer({
        id: OFF_CLUSTER,
        type: 'circle',
        source: OFF_SRC,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': 'rgba(228, 197, 135, 0.28)',
          'circle-stroke-color': '#e4c587',
          'circle-stroke-width': 1.5,
          'circle-radius': ['step', ['get', 'point_count'], 13, 10, 17, 30, 22],
        },
      });
    }
    if (!this.map.getLayer(OFF_CLUSTER_COUNT)) {
      this.map.addLayer({
        id: OFF_CLUSTER_COUNT,
        type: 'symbol',
        source: OFF_SRC,
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-size': 11,
          'text-allow-overlap': true,
        },
        paint: {
          'text-color': '#f8edd2',
          'text-halo-color': 'rgba(8,12,18,0.85)',
          'text-halo-width': 1.2,
        },
      });
    }
    if (!this.map.getLayer(OFF_PIN)) {
      this.map.addLayer({
        id: OFF_PIN,
        type: 'circle',
        source: OFF_SRC,
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 2, 4, 10, 7, 15, 10],
          'circle-color': [
            'case',
            ['==', ['get', 'has3D'], 1],
            '#c48a5a',
            '#e4c587',
          ],
          'circle-stroke-color': '#0b0e14',
          'circle-stroke-width': 1.4,
        },
      });
    }

    if (!this.map.getSource(CITY_SRC)) {
      this.map.addSource(CITY_SRC, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
    }
    if (!this.map.getLayer(CITY_RING)) {
      this.map.addLayer({
        id: CITY_RING,
        type: 'circle',
        source: CITY_SRC,
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 1.5, 6, 8, 9, 15, 14],
          'circle-color': 'rgba(17, 19, 23, 0.72)',
          'circle-stroke-color': '#f0d48f',
          'circle-stroke-width': 2.2,
        },
      });
    }
    if (!this.map.getLayer(CITY_LABEL)) {
      this.map.addLayer({
        id: CITY_LABEL,
        type: 'symbol',
        source: CITY_SRC,
        minzoom: 3.5,
        layout: {
          'text-field': ['get', 'name'],
          'text-size': 11,
          'text-offset': [0, 1.45],
          'text-anchor': 'top',
        },
        paint: {
          'text-color': '#f5e2b5',
          'text-halo-color': 'rgba(6, 9, 14, 0.92)',
          'text-halo-width': 1.5,
        },
      });
    }
  }

  private bindClicksOnce() {
    if (this.bound) return;
    this.bound = true;

    this.map.on('click', OFF_PIN, (e) => {
      const qid = e.features?.[0]?.properties?.qid;
      if (typeof qid === 'string') this.cbs.onSelectOfflined(qid);
    });
    this.map.on('click', OFF_CLUSTER, (e) => {
      const feat = e.features?.[0];
      const cid = feat?.properties?.cluster_id;
      const src = this.map.getSource(OFF_SRC) as maplibregl.GeoJSONSource | undefined;
      if (src && typeof cid === 'number' && feat?.geometry.type === 'Point') {
        const coords = feat.geometry.coordinates as [number, number];
        src.getClusterExpansionZoom(cid).then((z) => {
          if (!this.disposed) this.map.easeTo({ center: coords, zoom: Math.min(z + 0.6, 15), duration: 600 });
        }).catch(() => {});
      }
    });
    this.map.on('click', CITY_RING, (e) => {
      const id = e.features?.[0]?.properties?.id;
      if (typeof id === 'string') this.cbs.onSelectCity(id);
    });
    for (const l of [OFF_PIN, OFF_CLUSTER, CITY_RING]) {
      this.map.on('mouseenter', l, () => {
        if (!this.disposed) this.map.getCanvas().style.cursor = 'pointer';
      });
      this.map.on('mouseleave', l, () => {
        if (!this.disposed) this.map.getCanvas().style.cursor = '';
      });
    }
  }

  public dispose() {
    this.disposed = true;
  }
}

import type { Feature, FeatureCollection, LineString, Point, Polygon } from 'geojson';
import type { Map as LibreMap } from 'maplibre-gl';
import * as maplibregl from 'maplibre-gl';
import type { Language } from '@/types/harq';
import {
  COUNTRY_GEOLOGY_PROFILES,
  MARITIME_ROUTES,
  WORLD_DESERTS,
  WORLD_MOUNTAIN_RANGES,
  WORLD_RIVERS,
} from '@/data/worldGeography';

function makeEllipseRing(lng: number, lat: number, rxDeg: number, ryDeg: number, steps = 32): [number, number][] {
  const ring: [number, number][] = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    ring.push([lng + Math.cos(a) * rxDeg, Math.max(-85, Math.min(85, lat + Math.sin(a) * ryDeg))]);
  }
  return ring;
}

function buildRiversGeoJSON(lang: Language): FeatureCollection<LineString> {
  return {
    type: 'FeatureCollection',
    features: WORLD_RIVERS.map((r) => ({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: r.coords },
      properties: {
        id: r.id,
        name: r.name[lang === 'en' ? 'en' : 'es'],
        lengthKm: r.lengthKm,
        basinKm2: r.basinKm2,
        source: r.source[lang === 'en' ? 'en' : 'es'],
        mouth: r.mouth[lang === 'en' ? 'en' : 'es'],
        cities: r.cities.join(' · '),
        note: r.archNote[lang === 'en' ? 'en' : 'es'],
      },
    })),
  };
}

function buildDesertsGeoJSON(lang: Language): FeatureCollection<Polygon> {
  return {
    type: 'FeatureCollection',
    features: WORLD_DESERTS.map((d) => ({
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [makeEllipseRing(d.center[0], d.center[1], d.rxDeg, d.ryDeg)] },
      properties: {
        id: d.id,
        name: d.name[lang === 'en' ? 'en' : 'es'],
        areaKm2: d.areaKm2,
        kind: d.kind[lang === 'en' ? 'en' : 'es'],
        maxTempC: d.maxTempC,
        note: d.archNote[lang === 'en' ? 'en' : 'es'],
      },
    })),
  };
}

function buildDesertLabelsGeoJSON(lang: Language): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: WORLD_DESERTS.map((d) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: d.center },
      properties: { label: d.name[lang === 'en' ? 'en' : 'es'] },
    })),
  };
}

function buildRangesGeoJSON(lang: Language): FeatureCollection<LineString> {
  return {
    type: 'FeatureCollection',
    features: WORLD_MOUNTAIN_RANGES.map((m) => ({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: m.coords },
      properties: {
        id: m.id,
        name: m.name[lang === 'en' ? 'en' : 'es'],
        peakName: m.peakName,
        maxElevM: m.maxElevM,
        period: m.period[lang === 'en' ? 'en' : 'es'],
      },
    })),
  };
}

function buildPassesGeoJSON(lang: Language): FeatureCollection<Point> {
  const feats: Feature<Point>[] = [];
  for (const m of WORLD_MOUNTAIN_RANGES) {
    for (const p of m.passes) {
      feats.push({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: p.coord },
        properties: {
          name: p.name,
          elevM: p.elevM,
          range: m.name[lang === 'en' ? 'en' : 'es'],
          note: p.note[lang === 'en' ? 'en' : 'es'],
        },
      });
    }
  }
  return { type: 'FeatureCollection', features: feats };
}

function buildMaritimeGeoJSON(lang: Language): FeatureCollection<LineString> {
  return {
    type: 'FeatureCollection',
    features: MARITIME_ROUTES.map((r) => ({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: r.coords },
      properties: {
        id: r.id,
        name: r.name[lang === 'en' ? 'en' : 'es'],
        era: r.era[lang === 'en' ? 'en' : 'es'],
        note: r.note[lang === 'en' ? 'en' : 'es'],
      },
    })),
  };
}

function buildPortsGeoJSON(): FeatureCollection<Point> {
  const feats: Feature<Point>[] = [];
  const seen = new Set<string>();
  for (const r of MARITIME_ROUTES) {
    for (const p of r.ports) {
      if (seen.has(p.name)) continue;
      seen.add(p.name);
      feats.push({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: p.coord },
        properties: { name: p.name },
      });
    }
  }
  return { type: 'FeatureCollection', features: feats };
}

function interpolatePolyline(coords: [number, number][], t: number): [number, number] {
  if (coords.length === 0) return [0, 0];
  if (coords.length === 1) return coords[0];
  const segCount = coords.length - 1;
  const scaled = Math.max(0, Math.min(0.9999, t)) * segCount;
  const idx = Math.floor(scaled);
  const f = scaled - idx;
  const a = coords[idx];
  const b = coords[idx + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

function buildShipsGeoJSON(phase: number): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: MARITIME_ROUTES.map((r, i) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: interpolatePolyline(r.coords, (phase + i * 0.23) % 1) },
      properties: { label: '⛵', name: r.name.es },
    })),
  };
}

export interface GeoLayerState {
  rivers: boolean;
  deserts: boolean;
  ranges: boolean;
  maritime: boolean;
  geology: boolean;
}

export class WorldGeographyLayerController {
  private map: LibreMap;
  private lang: Language;
  private popup: maplibregl.Popup | null = null;
  private animRaf = 0;
  private animBound = false;
  private handlersBound = false;
  private state: GeoLayerState = { rivers: false, deserts: false, ranges: false, maritime: false, geology: false };

  constructor(map: LibreMap, lang: Language) {
    this.map = map;
    this.lang = lang;
  }

  setLang(lang: Language) {
    this.lang = lang;
    if (!this.map.isStyleLoaded()) return;
    const set = (id: string, data: FeatureCollection) => {
      const s = this.map.getSource(id) as maplibregl.GeoJSONSource | undefined;
      if (s) s.setData(data);
    };
    set('harq-geo-rivers', buildRiversGeoJSON(lang));
    set('harq-geo-deserts', buildDesertsGeoJSON(lang));
    set('harq-geo-desert-labels', buildDesertLabelsGeoJSON(lang));
    set('harq-geo-ranges', buildRangesGeoJSON(lang));
    set('harq-geo-passes', buildPassesGeoJSON(lang));
    set('harq-geo-maritime', buildMaritimeGeoJSON(lang));
  }

  sync(next: Partial<GeoLayerState>) {
    this.state = { ...this.state, ...next };
    if (!this.map.isStyleLoaded()) return;
    this.ensureInstalled();
    this.applyVisibility();
    this.ensureAnimation();
  }

  reinstall() {
    if (!this.map.isStyleLoaded()) return;
    this.ensureInstalled();
    this.applyVisibility();
    this.ensureAnimation();
  }

  private ensureInstalled() {
    const map = this.map;
    if (!map.getSource('harq-geo-deserts')) {
      map.addSource('harq-geo-deserts', { type: 'geojson', data: buildDesertsGeoJSON(this.lang) });
      map.addSource('harq-geo-desert-labels', { type: 'geojson', data: buildDesertLabelsGeoJSON(this.lang) });
      // Insert deserts underneath borders/roads if possible so empires remain clearly readable
      const beforeId = map.getLayer('editorial-borders-line') ? 'editorial-borders-line' : undefined;
      map.addLayer(
        {
          id: 'harq-geo-deserts-fill',
          type: 'fill',
          source: 'harq-geo-deserts',
          layout: { visibility: 'none' },
          paint: { 'fill-color': '#d8a962', 'fill-opacity': 0.24 },
        },
        beforeId,
      );
      map.addLayer(
        {
          id: 'harq-geo-deserts-line',
          type: 'line',
          source: 'harq-geo-deserts',
          layout: { visibility: 'none' },
          paint: { 'line-color': '#f1c77d', 'line-width': 1.4, 'line-opacity': 0.78, 'line-dasharray': [3, 3] },
        },
        beforeId,
      );
      map.addLayer({
        id: 'harq-geo-deserts-label',
        type: 'symbol',
        source: 'harq-geo-desert-labels',
        layout: {
          visibility: 'none',
          'text-field': ['get', 'label'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 10,
          'text-allow-overlap': false,
        },
        paint: {
          'text-color': '#f5d89e',
          'text-halo-color': 'rgba(18, 12, 6, 0.85)',
          'text-halo-width': 1.2,
          'text-opacity': 0.88,
        },
      });
    }

    if (!map.getSource('harq-geo-rivers')) {
      map.addSource('harq-geo-rivers', { type: 'geojson', data: buildRiversGeoJSON(this.lang) });
      map.addLayer({
        id: 'harq-geo-rivers-glow',
        type: 'line',
        source: 'harq-geo-rivers',
        layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#38bdf8', 'line-width': ['interpolate', ['linear'], ['zoom'], 1.5, 4.5, 6, 9], 'line-opacity': 0.26, 'line-blur': 2.5 },
      });
      map.addLayer({
        id: 'harq-geo-rivers-core',
        type: 'line',
        source: 'harq-geo-rivers',
        layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#7dd3fc', 'line-width': ['interpolate', ['linear'], ['zoom'], 1.5, 1.8, 6, 3.2], 'line-opacity': 0.92 },
      });
      map.addLayer({
        id: 'harq-geo-rivers-flow',
        type: 'line',
        source: 'harq-geo-rivers',
        layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#e0f2fe', 'line-width': 1.6, 'line-opacity': 0.8, 'line-dasharray': [0.5, 3] },
      });
    }

    if (!map.getSource('harq-geo-ranges')) {
      map.addSource('harq-geo-ranges', { type: 'geojson', data: buildRangesGeoJSON(this.lang) });
      map.addSource('harq-geo-passes', { type: 'geojson', data: buildPassesGeoJSON(this.lang) });
      map.addLayer({
        id: 'harq-geo-ranges-glow',
        type: 'line',
        source: 'harq-geo-ranges',
        layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#d98a5f', 'line-width': ['interpolate', ['linear'], ['zoom'], 1.5, 5, 6, 10], 'line-opacity': 0.34, 'line-blur': 2.8 },
      });
      map.addLayer({
        id: 'harq-geo-ranges-line',
        type: 'line',
        source: 'harq-geo-ranges',
        layout: { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#ffae70', 'line-width': 2.8, 'line-opacity': 0.94, 'line-dasharray': [2.2, 1.3] },
      });
      map.addLayer({
        id: 'harq-geo-passes-dots',
        type: 'circle',
        source: 'harq-geo-passes',
        layout: { visibility: 'none' },
        paint: { 'circle-radius': 4.2, 'circle-color': '#f59e0b', 'circle-stroke-color': '#0b0f17', 'circle-stroke-width': 1.2 },
      });
    }

    if (!map.getSource('harq-geo-maritime')) {
      map.addSource('harq-geo-maritime', { type: 'geojson', data: buildMaritimeGeoJSON(this.lang) });
      map.addSource('harq-geo-ports', { type: 'geojson', data: buildPortsGeoJSON() });
      map.addSource('harq-geo-ships', { type: 'geojson', data: buildShipsGeoJSON(0) });
      map.addLayer({
        id: 'harq-geo-maritime-line',
        type: 'line',
        source: 'harq-geo-maritime',
        layout: { visibility: 'none', 'line-cap': 'round' },
        paint: { 'line-color': '#93c5fd', 'line-width': 1.8, 'line-opacity': 0.72, 'line-dasharray': [4, 3] },
      });
      map.addLayer({
        id: 'harq-geo-ports-dots',
        type: 'circle',
        source: 'harq-geo-ports',
        layout: { visibility: 'none' },
        paint: { 'circle-radius': 3.5, 'circle-color': '#e4c587', 'circle-stroke-color': '#07111e', 'circle-stroke-width': 1 },
      });
      map.addLayer({
        id: 'harq-geo-ships-pts',
        type: 'circle',
        source: 'harq-geo-ships',
        layout: { visibility: 'none' },
        paint: { 'circle-radius': 5.2, 'circle-color': '#fff4d6', 'circle-stroke-color': '#38bdf8', 'circle-stroke-width': 2 },
      });
    }

    if (!map.getSource('harq-geo-geology-tint') && map.getSource('country-pick')) {
      const matchExpr: (string | string[])[] = ['match', ['get', 'iso']];
      for (const p of COUNTRY_GEOLOGY_PROFILES) {
        matchExpr.push(p.iso, p.tint);
      }
      matchExpr.push('#4b5563');
      const beforeId = map.getLayer('editorial-borders-line') ? 'editorial-borders-line' : undefined;
      map.addLayer(
        {
          id: 'harq-geo-geology-fill',
          type: 'fill',
          source: 'country-pick',
          layout: { visibility: 'none' },
          paint: { 'fill-color': matchExpr as unknown as maplibregl.ExpressionSpecification, 'fill-opacity': 0.34 },
        },
        beforeId,
      );
      map.addSource('harq-geo-geology-tint', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    }

    if (!this.handlersBound) {
      this.handlersBound = true;
      const showPopup = (lngLat: maplibregl.LngLatLike, html: string) => {
        this.popup?.remove();
        this.popup = new maplibregl.Popup({ offset: 10, maxWidth: '280px' })
          .setLngLat(lngLat)
          .setHTML(`<div style="font-family:Manrope,system-ui,sans-serif;font-size:12px;line-height:1.45;color:#111827">${html}</div>`)
          .addTo(map);
      };
      map.on('click', 'harq-geo-rivers-core', (e) => {
        const p = e.features?.[0]?.properties;
        if (!p) return;
        showPopup(e.lngLat, `<strong>${p.name}</strong> · ${Number(p.lengthKm).toLocaleString()} km<br/><small>${p.source} → ${p.mouth}</small><br/><em>${p.cities}</em><p style="margin:4px 0 0">${p.note}</p>`);
      });
      map.on('click', 'harq-geo-deserts-fill', (e) => {
        const p = e.features?.[0]?.properties;
        if (!p) return;
        showPopup(e.lngLat, `<strong>${p.name}</strong> · ${Number(p.areaKm2).toLocaleString()} km²<br/><small>${p.kind} · máx. ${p.maxTempC}°C</small><p style="margin:4px 0 0">${p.note}</p>`);
      });
      map.on('click', 'harq-geo-passes-dots', (e) => {
        const p = e.features?.[0]?.properties;
        if (!p) return;
        showPopup(e.lngLat, `<strong>▲ ${p.name} (${Number(p.elevM).toLocaleString()} m)</strong><br/><small>${p.range}</small><p style="margin:4px 0 0">${p.note}</p>`);
      });
      map.on('click', 'harq-geo-maritime-line', (e) => {
        const p = e.features?.[0]?.properties;
        if (!p) return;
        showPopup(e.lngLat, `<strong>⛵ ${p.name}</strong><br/><small>${p.era}</small><p style="margin:4px 0 0">${p.note}</p>`);
      });
      for (const lid of ['harq-geo-rivers-core', 'harq-geo-deserts-fill', 'harq-geo-passes-dots', 'harq-geo-maritime-line']) {
        map.on('mouseenter', lid, () => { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', lid, () => { map.getCanvas().style.cursor = ''; });
      }
    }
  }

  private applyVisibility() {
    const map = this.map;
    const setVis = (ids: string[], on: boolean) => {
      for (const id of ids) {
        if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
      }
    };
    setVis(['harq-geo-rivers-glow', 'harq-geo-rivers-core', 'harq-geo-rivers-flow'], this.state.rivers);
    setVis(['harq-geo-deserts-fill', 'harq-geo-deserts-line', 'harq-geo-deserts-label'], this.state.deserts);
    setVis(['harq-geo-ranges-glow', 'harq-geo-ranges-line', 'harq-geo-passes-dots'], this.state.ranges);
    setVis(['harq-geo-maritime-line', 'harq-geo-ports-dots', 'harq-geo-ships-pts'], this.state.maritime);
    setVis(['harq-geo-geology-fill'], this.state.geology);
    if (!this.state.rivers && !this.state.deserts && !this.state.ranges && !this.state.maritime) {
      this.popup?.remove();
    }
  }

  private ensureAnimation() {
    const needsAnim = this.state.rivers || this.state.maritime;
    if (!needsAnim) {
      if (this.animRaf) cancelAnimationFrame(this.animRaf);
      this.animRaf = 0;
      this.animBound = false;
      return;
    }
    if (this.animBound) return;
    this.animBound = true;
    let lastShipUpdate = 0;
    let lastDashUpdate = 0;
    const step = (now: number) => {
      if (!this.animBound) return;
      try {
        if (this.map.isStyleLoaded()) {
          if (this.state.maritime && now - lastShipUpdate > 120) {
            lastShipUpdate = now;
            const src = this.map.getSource('harq-geo-ships') as maplibregl.GeoJSONSource | undefined;
            if (src) src.setData(buildShipsGeoJSON((now * 0.00004) % 1));
          }
          if (this.state.rivers && now - lastDashUpdate > 160 && this.map.getLayer('harq-geo-rivers-flow')) {
            lastDashUpdate = now;
            const dashPhase = (now * 0.0022) % 3.5;
            this.map.setPaintProperty('harq-geo-rivers-flow', 'line-dasharray', [0.5, 2.2 + Math.sin(dashPhase) * 0.6]);
          }
        }
      } catch {
        // Ignore transient style teardown errors during route switches
      }
      this.animRaf = requestAnimationFrame(step);
    };
    this.animRaf = requestAnimationFrame(step);
  }

  dispose() {
    this.animBound = false;
    if (this.animRaf) cancelAnimationFrame(this.animRaf);
    this.popup?.remove();
    this.popup = null;
  }
}

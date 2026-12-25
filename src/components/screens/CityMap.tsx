import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { Feature, FeatureCollection, LineString, Point, Polygon } from 'geojson';
import {
  Building2,
  Columns2,
  Compass,
  Crosshair,
  Factory,
  Landmark,
  Layers3,
  Map as MapIcon,
  Minus,
  Plus,
  Route,
  Satellite,
  Scan,
  Trees,
  X,
} from 'lucide-react';
import type { Language, WorkItem } from '@/types/harq';
import { L, t } from '@/data/translations';
import type { CityDistrict, CityStudy } from '@/data/cities';
import {
  CITY_URBAN_ANALYSIS,
  URBAN_LAYER_COLORS,
  type UrbanAnalysisLayerKind,
  type UrbanAnalysisZone,
  type UrbanRoadAxis,
} from '@/data/cityUrbanAnalysis';
import { epsg, toUTM } from '@/geo/coordinates';

export type CityBasemapId = 'editorial' | 'modern' | 'satellite';

interface MapProps {
  study: CityStudy;
  index: number;
  visible: WorkItem[];
  lang: Language;
  dark: boolean;
  active?: string;
  initialWork?: WorkItem;
  selectedDistrict: CityDistrict | null;
  onSelectDistrict: (d: CityDistrict | null) => void;
  inspect: (w: WorkItem) => void;
  onHover: (id?: string) => void;
  comparing: boolean;
  onCompare: () => void;
}

const ESRI_GLYPHS = 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf';

function buildBasemapStyle(mode: CityBasemapId, dark: boolean, showModernRef: boolean): maplibregl.StyleSpecification {
  if (mode === 'satellite') {
    const layers: maplibregl.LayerSpecification[] = [
      { id: 'sat-base', type: 'raster', source: 'esriSat', paint: { 'raster-brightness-max': 0.9, 'raster-contrast': 0.08 } },
    ];
    if (showModernRef) {
      layers.push({ id: 'sat-ref', type: 'raster', source: 'esriRef', paint: { 'raster-opacity': 0.85 } });
    }
    return {
      version: 8,
      glyphs: ESRI_GLYPHS,
      sources: {
        esriSat: {
          type: 'raster',
          tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
          tileSize: 256,
          maxzoom: 19,
          attribution: 'Esri World Imagery',
        },
        esriRef: {
          type: 'raster',
          tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'],
          tileSize: 256,
          maxzoom: 19,
          attribution: 'Esri',
        },
      },
      layers,
    };
  }

  if (mode === 'modern') {
    return {
      version: 8,
      glyphs: ESRI_GLYPHS,
      sources: {
        esriStreet: {
          type: 'raster',
          tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}'],
          tileSize: 256,
          maxzoom: 19,
          attribution: 'Esri World Street Map',
        },
      },
      layers: [
        {
          id: 'modern-base',
          type: 'raster',
          source: 'esriStreet',
          paint: dark
            ? { 'raster-brightness-max': 0.72, 'raster-saturation': -0.45, 'raster-contrast': 0.14 }
            : { 'raster-brightness-max': 0.98, 'raster-saturation': -0.18 },
        },
      ],
    };
  }

  const base = dark ? 'World_Dark_Gray_Base' : 'World_Light_Gray_Base';
  const ref = dark ? 'World_Dark_Gray_Reference' : 'World_Light_Gray_Reference';
  const layers: maplibregl.LayerSpecification[] = [
    {
      id: 'ed-base',
      type: 'raster',
      source: 'esriGray',
      paint: dark ? { 'raster-brightness-max': 0.96, 'raster-contrast': 0.1 } : { 'raster-brightness-max': 1.0 },
    },
  ];
  if (showModernRef) {
    layers.push({ id: 'ed-ref', type: 'raster', source: 'esriGrayRef', paint: { 'raster-opacity': 0.72 } });
  }
  return {
    version: 8,
    glyphs: ESRI_GLYPHS,
    sources: {
      esriGray: {
        type: 'raster',
        tiles: [`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/${base}/MapServer/tile/{z}/{y}/{x}`],
        tileSize: 256,
        maxzoom: 16,
        attribution: 'Esri Editorial Canvas',
      },
      esriGrayRef: {
        type: 'raster',
        tiles: [`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/${ref}/MapServer/tile/{z}/{y}/{x}`],
        tileSize: 256,
        maxzoom: 16,
        attribution: 'Esri',
      },
    },
    layers,
  };
}

function crispRing(ring: [number, number][]): [number, number][] {
  if (ring.length < 3) return ring;
  const f = ring[0];
  const l = ring[ring.length - 1];
  return f[0] === l[0] && f[1] === l[1] ? ring : [...ring, f];
}

let prepackedDistrictsPromise: Promise<Record<string, [number, number][]>> | null = null;

/**
 * Reject unvalidated OSM/Nominatim polygons: the prepacked file contains a
 * whole-municipality Salé boundary (~15x18 km), a Rabat medina polygon in
 * Tunisia and specks of a few dozen metres. A district polygon must be
 * district-sized and centred near the district it claims to describe;
 * otherwise the local polygon in cities.ts is used as fallback.
 */
function isPlausibleDistrictPolygon(poly: [number, number][], center: [number, number]): boolean {
  if (!Array.isArray(poly) || poly.length < 4) return false;
  let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
  let sumLng = 0, sumLat = 0;
  for (const [lng, lat] of poly) {
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return false;
    minLng = Math.min(minLng, lng); maxLng = Math.max(maxLng, lng);
    minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat);
    sumLng += lng; sumLat += lat;
  }
  const spanLng = maxLng - minLng;
  const spanLat = maxLat - minLat;
  if (spanLng < 0.0005 || spanLat < 0.0005) return false;
  if (spanLng > 0.12 || spanLat > 0.12) return false;
  const centroidLng = sumLng / poly.length;
  const centroidLat = sumLat / poly.length;
  return Math.hypot(centroidLng - center[0], centroidLat - center[1]) <= 0.06;
}

function loadPrepackedDistricts(): Promise<Record<string, [number, number][]>> {
  if (!prepackedDistrictsPromise) {
    prepackedDistrictsPromise = fetch('assets/gis/city-districts.json', { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? (res.json() as Promise<Record<string, [number, number][]>>) : {}))
      .catch(() => ({}));
  }
  return prepackedDistrictsPromise;
}

type GisSelection =
  | { type: 'zone'; zone: UrbanAnalysisZone }
  | { type: 'road'; road: UrbanRoadAxis }
  | null;

export function CityMap({
  study,
  index,
  visible,
  lang,
  dark,
  active,
  initialWork,
  selectedDistrict,
  onSelectDistrict,
  inspect,
  onHover,
  comparing,
  onCompare,
}: MapProps) {
  const es = lang === 'es';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const styleReadyRef = useRef(false);
  const workMarkersRef = useRef<maplibregl.Marker[]>([]);
  const selectedMarkerRef = useRef<maplibregl.Marker | null>(null);

  const [basemap, setBasemap] = useState<CityBasemapId>('editorial');
  const [previous, setPrevious] = useState(Math.max(0, index - 3));
  const [layers, setLayers] = useState({ districts: true, lines: true, labels: true, pins: true });
  const [showLayers, setShowLayers] = useState(false);
  const layerButtonRef = useRef<HTMLDivElement | null>(null);

  // Current-Era GIS / SRC Urban Analysis state (ONLY active on the final/current stage!)
  const isCurrentStage = index === study.periods.length - 1;
  const urbanAnalysis = CITY_URBAN_ANALYSIS[study.id];
  const canShowGis = Boolean(isCurrentStage && urbanAnalysis && !comparing);
  const [gisOpen, setGisOpen] = useState(false);
  const [gisLayers, setGisLayers] = useState<Record<UrbanAnalysisLayerKind, boolean>>({
    green: true,
    residential: true,
    industrial: true,
    roads: true,
    civic: true,
  });
  const [selectedGis, setSelectedGis] = useState<GisSelection>(null);
  const [osmPolys, setOsmPolys] = useState<Record<string, [number, number][]>>({});
  const [cursorPt, setCursorPt] = useState<{ lat: number; lng: number }>({
    lat: study.centre[1],
    lng: study.centre[0],
  });

  // Automatically clear GIS selection & close GIS mode if user scrubs to an older historical stage
  useEffect(() => {
    if (!canShowGis) {
      setSelectedGis(null);
    }
  }, [canShowGis]);

  useEffect(() => {
    setSelectedGis(null);
    setCursorPt({ lat: study.centre[1], lng: study.centre[0] });
  }, [study.id, study.centre]);

  const gisRenderActive = canShowGis && gisOpen;

  const showModernRef = index >= (study.modernFromIndex ?? 4);
  const styleKey = `${study.id}|${basemap}|${dark}|${showModernRef}`;
  const appliedStyleKeyRef = useRef<string>(styleKey);

  const before = previous === index ? (index === 0 ? 1 : Math.max(0, index - 1)) : previous;

  const activeDistricts = useMemo(
    () => study.districts.filter((d) => d.from <= index),
    [study.districts, index],
  );

  // Load real pre-packed municipal OSM district boundaries locally (zero HTTP 429 / CORS errors)
  useEffect(() => {
    let cancelled = false;
    loadPrepackedDistricts().then((dict) => {
      if (cancelled || !dict) return;
      const hydrated: Record<string, [number, number][]> = {};
      for (const d of study.districts) {
        const poly = dict[d.id];
        if (isPlausibleDistrictPolygon(poly, d.center)) hydrated[d.id] = poly;
      }
      if (Object.keys(hydrated).length) {
        setOsmPolys((prev) => ({ ...prev, ...hydrated }));
      }
    });
    return () => { cancelled = true; };
  }, [study.id, study.districts]);

  useEffect(() => {
    if (!showLayers) return;
    const close = (e: PointerEvent) => {
      if (!layerButtonRef.current?.contains(e.target as Node)) setShowLayers(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [showLayers]);

  // Smooth GeoJSON polygons for historical/modern neighborhoods (dimmed when GIS mode is active so GIS zoning stands out cleanly)
  const districtsGeoJSON = useMemo<FeatureCollection<Polygon>>(() => {
    const features: Feature<Polygon>[] = activeDistricts
      .filter((d) => Boolean(osmPolys[d.id] || d.polygon.length >= 4))
      .map((d) => {
      const isNew = comparing ? d.from > before : d.from === index;
      const isSelected = selectedDistrict?.id === d.id;
      const baseOp = isSelected ? 0.36 : isNew ? 0.22 : 0.12;
      return {
        type: 'Feature',
        properties: {
          id: d.id,
          name: d.name,
          color: comparing ? (isNew ? '#10b981' : '#64748b') : d.color,
          fillOpacity: gisRenderActive ? baseOp * 0.25 : baseOp,
          lineWidth: gisRenderActive ? 0.7 : isSelected ? 2.6 : isNew ? 1.8 : 1.0,
        },
        geometry: { type: 'Polygon', coordinates: [crispRing(osmPolys[d.id] ?? d.polygon)] },
      };
    });
    return { type: 'FeatureCollection', features };
  }, [activeDistricts, comparing, before, index, selectedDistrict, gisRenderActive, osmPolys]);

  const districtLabelsGeoJSON = useMemo<FeatureCollection<Point>>(() => {
    const features: Feature<Point>[] = activeDistricts.map((d) => {
      const shortName = d.name.split('·')[0].trim();
      const isSelected = selectedDistrict?.id === d.id;
      const isNew = comparing ? d.from > before : d.from === index;
      return {
        type: 'Feature',
        properties: {
          id: d.id,
          label: d.arabicName ? `${shortName.toUpperCase()}\n${d.arabicName}` : shortName.toUpperCase(),
          color: comparing ? (isNew ? '#34d399' : '#cbd5e1') : d.color,
          priority: isSelected ? 0 : isNew ? 1 : 2,
        },
        geometry: { type: 'Point', coordinates: d.center },
      };
    });
    return { type: 'FeatureCollection', features };
  }, [activeDistricts, comparing, before, index, selectedDistrict]);

  const linesGeoJSON = useMemo<FeatureCollection<LineString>>(() => {
    const features: Feature<LineString>[] = study.traces
      .filter((tr) => (tr.type === 'wall' || tr.type === 'axis') && index >= tr.from && (tr.through == null || index <= tr.through))
      .map((tr) => ({
        type: 'Feature',
        properties: {
          name: tr.name,
          kind: tr.type,
          focus: tr.from === index ? 1 : 0,
        },
        geometry: { type: 'LineString', coordinates: tr.points },
      }));
    return { type: 'FeatureCollection', features };
  }, [study.traces, index]);

  // GIS Urban Analysis GeoJSON (ONLY populated when gisRenderActive === true on current stage)
  const gisZonesGeoJSON = useMemo<FeatureCollection<Polygon>>(() => {
    if (!gisRenderActive || !urbanAnalysis) return { type: 'FeatureCollection', features: [] };
    const features: Feature<Polygon>[] = urbanAnalysis.zones
      .filter((z) => gisLayers[z.kind])
      .map((z) => ({
        type: 'Feature',
        properties: {
          id: z.id,
          kind: z.kind,
          color: URBAN_LAYER_COLORS[z.kind],
          fillOpacity: selectedGis?.type === 'zone' && selectedGis.zone.id === z.id ? 0.56 : z.kind === 'green' ? 0.36 : 0.28,
          lineWidth: selectedGis?.type === 'zone' && selectedGis.zone.id === z.id ? 3.2 : 2.0,
        },
        geometry: { type: 'Polygon', coordinates: [crispRing(z.polygon)] },
      }));
    return { type: 'FeatureCollection', features };
  }, [gisRenderActive, urbanAnalysis, gisLayers, selectedGis]);

  const gisZoneLabelsGeoJSON = useMemo<FeatureCollection<Point>>(() => {
    if (!gisRenderActive || !urbanAnalysis) return { type: 'FeatureCollection', features: [] };
    const features: Feature<Point>[] = urbanAnalysis.zones
      .filter((z) => gisLayers[z.kind])
      .map((z) => ({
        type: 'Feature',
        properties: {
          id: z.id,
          label: t(z.name, lang).split('(')[0].trim().toUpperCase(),
          color: URBAN_LAYER_COLORS[z.kind],
        },
        geometry: { type: 'Point', coordinates: z.center },
      }));
    return { type: 'FeatureCollection', features };
  }, [gisRenderActive, urbanAnalysis, gisLayers, lang]);

  const gisRoadsGeoJSON = useMemo<FeatureCollection<LineString>>(() => {
    if (!gisRenderActive || !urbanAnalysis || !gisLayers.roads) return { type: 'FeatureCollection', features: [] };
    const features: Feature<LineString>[] = urbanAnalysis.roads.map((r) => ({
      type: 'Feature',
      properties: {
        id: r.id,
        name: t(r.name, lang),
        category: r.category,
        color: r.category === 'ring' ? '#f97316' : r.category === 'highway' ? '#ef4444' : '#38bdf8',
        width: r.category === 'highway' ? 4.2 : r.category === 'ring' ? 3.6 : 3.0,
      },
      geometry: { type: 'LineString', coordinates: r.points },
    }));
    return { type: 'FeatureCollection', features };
  }, [gisRenderActive, urbanAnalysis, gisLayers.roads, lang]);

  const latestRef = useRef({
    districtsGeoJSON,
    districtLabelsGeoJSON,
    linesGeoJSON,
    gisZonesGeoJSON,
    gisZoneLabelsGeoJSON,
    gisRoadsGeoJSON,
    gisRenderActive,
    urbanAnalysis,
    layers,
    basemap,
    dark,
    study,
    onSelectDistrict,
  });
  latestRef.current = {
    districtsGeoJSON,
    districtLabelsGeoJSON,
    linesGeoJSON,
    gisZonesGeoJSON,
    gisZoneLabelsGeoJSON,
    gisRoadsGeoJSON,
    gisRenderActive,
    urbanAnalysis,
    layers,
    basemap,
    dark,
    study,
    onSelectDistrict,
  };

  const ensureVectorLayers = (map: maplibregl.Map) => {
    const cur = latestRef.current;
    if (!map.getSource('city-districts')) {
      map.addSource('city-districts', { type: 'geojson', data: cur.districtsGeoJSON });
      map.addLayer({
        id: 'city-districts-fill',
        type: 'fill',
        source: 'city-districts',
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': ['get', 'fillOpacity'],
        },
      });
      map.addLayer({
        id: 'city-districts-line',
        type: 'line',
        source: 'city-districts',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': ['get', 'lineWidth'],
          'line-opacity': 0.85,
        },
      });
      map.on('click', 'city-districts-fill', (ev: maplibregl.MapLayerMouseEvent) => {
        if (latestRef.current.gisRenderActive) return;
        const id = ev.features?.[0]?.properties?.id;
        if (!id) return;
        const found = latestRef.current.study.districts.find((d) => d.id === id) ?? null;
        if (found) latestRef.current.onSelectDistrict(found);
      });
      map.on('mouseenter', 'city-districts-fill', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'city-districts-fill', () => {
        map.getCanvas().style.cursor = '';
      });
    }

    if (!map.getSource('city-lines')) {
      map.addSource('city-lines', { type: 'geojson', data: cur.linesGeoJSON });
      map.addLayer({
        id: 'city-walls',
        type: 'line',
        source: 'city-lines',
        filter: ['==', ['get', 'kind'], 'wall'],
        paint: {
          'line-color': '#f59e0b',
          'line-width': 3.0,
          'line-dasharray': [2.5, 1.5],
          'line-opacity': 0.95,
        },
      });
      map.addLayer({
        id: 'city-axes',
        type: 'line',
        source: 'city-lines',
        filter: ['==', ['get', 'kind'], 'axis'],
        paint: {
          'line-color': '#9333ea',
          'line-width': 2.6,
          'line-opacity': 0.9,
        },
      });
    }

    // GIS Current-Era Urban Analysis Layers
    if (!map.getSource('city-gis-zones')) {
      map.addSource('city-gis-zones', { type: 'geojson', data: cur.gisZonesGeoJSON });
      map.addLayer({
        id: 'city-gis-zones-fill',
        type: 'fill',
        source: 'city-gis-zones',
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': ['get', 'fillOpacity'],
        },
      });
      map.addLayer({
        id: 'city-gis-zones-line',
        type: 'line',
        source: 'city-gis-zones',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': ['get', 'lineWidth'],
          'line-opacity': 0.95,
        },
      });
      map.on('click', 'city-gis-zones-fill', (ev: maplibregl.MapLayerMouseEvent) => {
        const id = ev.features?.[0]?.properties?.id;
        const zone = latestRef.current.urbanAnalysis?.zones.find((z) => z.id === id);
        if (zone) {
          latestRef.current.onSelectDistrict(null);
          setSelectedGis({ type: 'zone', zone });
        }
      });
      map.on('mouseenter', 'city-gis-zones-fill', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'city-gis-zones-fill', () => {
        map.getCanvas().style.cursor = '';
      });
    }

    if (!map.getSource('city-gis-roads')) {
      map.addSource('city-gis-roads', { type: 'geojson', data: cur.gisRoadsGeoJSON });
      map.addLayer({
        id: 'city-gis-roads-glow',
        type: 'line',
        source: 'city-gis-roads',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 9,
          'line-opacity': 0.24,
          'line-blur': 3,
        },
      });
      map.addLayer({
        id: 'city-gis-roads-line',
        type: 'line',
        source: 'city-gis-roads',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': ['get', 'width'],
          'line-opacity': 0.96,
        },
      });
      map.on('click', 'city-gis-roads-line', (ev: maplibregl.MapLayerMouseEvent) => {
        const id = ev.features?.[0]?.properties?.id;
        const road = latestRef.current.urbanAnalysis?.roads.find((r) => r.id === id);
        if (road) {
          latestRef.current.onSelectDistrict(null);
          setSelectedGis({ type: 'road', road });
        }
      });
      map.on('mouseenter', 'city-gis-roads-line', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'city-gis-roads-line', () => {
        map.getCanvas().style.cursor = '';
      });
    }

    if (!map.getSource('city-gis-zone-labels')) {
      map.addSource('city-gis-zone-labels', { type: 'geojson', data: cur.gisZoneLabelsGeoJSON });
      map.addLayer({
        id: 'city-gis-zone-symbols',
        type: 'symbol',
        source: 'city-gis-zone-labels',
        layout: {
          'text-field': ['get', 'label'],
          'text-font': ['Open Sans Semibold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 11, 9, 13, 11, 15, 12.5],
          'text-letter-spacing': 0.05,
          'text-padding': 6,
          'text-allow-overlap': false,
        },
        paint: {
          'text-color': '#f8fafc',
          'text-halo-color': 'rgba(7, 10, 16, 0.95)',
          'text-halo-width': 2.2,
        },
      });
    }

    if (!map.getSource('city-district-labels')) {
      map.addSource('city-district-labels', { type: 'geojson', data: cur.districtLabelsGeoJSON });
      map.addLayer({
        id: 'city-district-symbols',
        type: 'symbol',
        source: 'city-district-labels',
        layout: {
          'text-field': ['get', 'label'],
          'text-font': ['Open Sans Semibold'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 11, 9.5, 13, 11.5, 15, 13],
          'text-letter-spacing': 0.06,
          'text-line-height': 1.15,
          'text-padding': 6,
          'text-allow-overlap': false,
          'text-ignore-placement': false,
          'symbol-sort-key': ['get', 'priority'],
        },
        paint: {
          'text-color': cur.basemap === 'satellite' || (cur.basemap === 'editorial' && cur.dark) ? '#f8fafc' : '#0f172a',
          'text-halo-color': cur.basemap === 'satellite' || (cur.basemap === 'editorial' && cur.dark) ? 'rgba(9,13,20,0.92)' : 'rgba(255,255,255,0.94)',
          'text-halo-width': 2.2,
          'text-halo-blur': 0.4,
        },
      });
      map.on('click', 'city-district-symbols', (ev: maplibregl.MapLayerMouseEvent) => {
        if (latestRef.current.gisRenderActive) return;
        const id = ev.features?.[0]?.properties?.id;
        if (!id) return;
        const found = latestRef.current.study.districts.find((d) => d.id === id) ?? null;
        if (found) latestRef.current.onSelectDistrict(found);
      });
      map.on('mouseenter', 'city-district-symbols', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'city-district-symbols', () => {
        map.getCanvas().style.cursor = '';
      });
    }
  };

  useEffect(() => {
    if (!containerRef.current) return;
    const initCenter: [number, number] = initialWork ? [initialWork.lng, initialWork.lat] : study.centre;
    const initZoom = initialWork ? 14.5 : study.defaultZoom;

    appliedStyleKeyRef.current = styleKey;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildBasemapStyle(basemap, dark, showModernRef),
      center: initCenter,
      zoom: initZoom,
      minZoom: 10.6,
      maxZoom: 18,
      attributionControl: false,
    });
    mapRef.current = map;

    const syncLayersOnStyle = () => {
      styleReadyRef.current = true;
      const cur = latestRef.current;
      ensureVectorLayers(map);
      (map.getSource('city-districts') as maplibregl.GeoJSONSource | undefined)?.setData(cur.districtsGeoJSON);
      (map.getSource('city-district-labels') as maplibregl.GeoJSONSource | undefined)?.setData(cur.districtLabelsGeoJSON);
      (map.getSource('city-lines') as maplibregl.GeoJSONSource | undefined)?.setData(cur.linesGeoJSON);
      (map.getSource('city-gis-zones') as maplibregl.GeoJSONSource | undefined)?.setData(cur.gisZonesGeoJSON);
      (map.getSource('city-gis-zone-labels') as maplibregl.GeoJSONSource | undefined)?.setData(cur.gisZoneLabelsGeoJSON);
      (map.getSource('city-gis-roads') as maplibregl.GeoJSONSource | undefined)?.setData(cur.gisRoadsGeoJSON);
      map.setLayoutProperty('city-districts-fill', 'visibility', cur.layers.districts ? 'visible' : 'none');
      map.setLayoutProperty('city-districts-line', 'visibility', cur.layers.districts ? 'visible' : 'none');
      map.setLayoutProperty('city-district-symbols', 'visibility', cur.layers.labels && !cur.gisRenderActive ? 'visible' : 'none');
      map.setLayoutProperty('city-walls', 'visibility', cur.layers.lines && !cur.gisRenderActive ? 'visible' : 'none');
      map.setLayoutProperty('city-axes', 'visibility', cur.layers.lines && !cur.gisRenderActive ? 'visible' : 'none');
      const gisVis = cur.gisRenderActive ? 'visible' : 'none';
      map.setLayoutProperty('city-gis-zones-fill', 'visibility', gisVis);
      map.setLayoutProperty('city-gis-zones-line', 'visibility', gisVis);
      map.setLayoutProperty('city-gis-zone-symbols', 'visibility', gisVis);
      map.setLayoutProperty('city-gis-roads-glow', 'visibility', gisVis);
      map.setLayoutProperty('city-gis-roads-line', 'visibility', gisVis);
    };

    map.on('style.load', syncLayersOnStyle);
    map.on('load', () => {
      if (!styleReadyRef.current) syncLayersOnStyle();
    });
    map.on('mousemove', (ev) => {
      setCursorPt({ lat: ev.lngLat.lat, lng: ev.lngLat.lng });
    });

    return () => {
      workMarkersRef.current.forEach((m) => m.remove());
      selectedMarkerRef.current?.remove();
      workMarkersRef.current = [];
      selectedMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
      styleReadyRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [study.id]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (appliedStyleKeyRef.current === styleKey) return;
    appliedStyleKeyRef.current = styleKey;
    styleReadyRef.current = false;
    map.setStyle(buildBasemapStyle(basemap, dark, showModernRef));
  }, [styleKey, basemap, dark, showModernRef]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;
    ensureVectorLayers(map);
    (map.getSource('city-districts') as maplibregl.GeoJSONSource | undefined)?.setData(districtsGeoJSON);
    (map.getSource('city-district-labels') as maplibregl.GeoJSONSource | undefined)?.setData(districtLabelsGeoJSON);
    (map.getSource('city-lines') as maplibregl.GeoJSONSource | undefined)?.setData(linesGeoJSON);
    (map.getSource('city-gis-zones') as maplibregl.GeoJSONSource | undefined)?.setData(gisZonesGeoJSON);
    (map.getSource('city-gis-zone-labels') as maplibregl.GeoJSONSource | undefined)?.setData(gisZoneLabelsGeoJSON);
    (map.getSource('city-gis-roads') as maplibregl.GeoJSONSource | undefined)?.setData(gisRoadsGeoJSON);
    map.setLayoutProperty('city-districts-fill', 'visibility', layers.districts ? 'visible' : 'none');
    map.setLayoutProperty('city-districts-line', 'visibility', layers.districts ? 'visible' : 'none');
    map.setLayoutProperty('city-district-symbols', 'visibility', layers.labels && !gisRenderActive ? 'visible' : 'none');
    map.setLayoutProperty('city-walls', 'visibility', layers.lines && !gisRenderActive ? 'visible' : 'none');
    map.setLayoutProperty('city-axes', 'visibility', layers.lines && !gisRenderActive ? 'visible' : 'none');
    const gisVis = gisRenderActive ? 'visible' : 'none';
    map.setLayoutProperty('city-gis-zones-fill', 'visibility', gisVis);
    map.setLayoutProperty('city-gis-zones-line', 'visibility', gisVis);
    map.setLayoutProperty('city-gis-zone-symbols', 'visibility', gisVis);
    map.setLayoutProperty('city-gis-roads-glow', 'visibility', gisVis);
    map.setLayoutProperty('city-gis-roads-line', 'visibility', gisVis);
  }, [
    districtsGeoJSON,
    districtLabelsGeoJSON,
    linesGeoJSON,
    gisZonesGeoJSON,
    gisZoneLabelsGeoJSON,
    gisRoadsGeoJSON,
    gisRenderActive,
    layers.districts,
    layers.labels,
    layers.lines,
  ]);

  useEffect(() => {
    const map = mapRef.current;
    const cam = study.periods[index]?.camera;
    if (!map || !cam) return;
    map.easeTo({ center: [cam[0], cam[1]], zoom: cam[2], duration: 850 });
  }, [index, study.periods]);

  useEffect(() => {
    const map = mapRef.current;
    selectedMarkerRef.current?.remove();
    selectedMarkerRef.current = null;
    if (!map || !selectedDistrict) return;
    map.easeTo({ center: selectedDistrict.center, zoom: Math.max(map.getZoom(), 13.6), duration: 700 });

    const el = document.createElement('div');
    el.className = 'city-district-pill is-selected';
    el.style.setProperty('--dist-color', selectedDistrict.color);
    el.innerHTML = `<span class="cd-dot"></span><span class="cd-name">${selectedDistrict.name.split('·')[0].trim()}</span>${selectedDistrict.arabicName ? `<span class="cd-ar">${selectedDistrict.arabicName}</span>` : ''}`;
    selectedMarkerRef.current = new maplibregl.Marker({ element: el, anchor: 'center' })
      .setLngLat(selectedDistrict.center)
      .addTo(map);
  }, [selectedDistrict]);

  useEffect(() => {
    const map = mapRef.current;
    workMarkersRef.current.forEach((m) => m.remove());
    workMarkersRef.current = [];
    if (!map || !layers.pins || comparing) return;

    visible.forEach((work, n) => {
      const focused = work.id === active;
      const title = t(work.title, lang);
      const wrap = document.createElement('button');
      wrap.type = 'button';
      wrap.className = `city-ml-pin${focused ? ' is-active' : ''}`;
      wrap.title = title;
      wrap.innerHTML = `
        <span class="city-ml-pin-inner">
          <img alt="" draggable="false" src="assets/miniatures3d/${work.id}.webp" onerror="this.style.display='none'" />
          <b>${String(n + 1).padStart(2, '0')}</b>
          <span class="city-ml-pin-tip">${title.split('(')[0].trim()}</span>
        </span>
      `;
      wrap.onclick = (e) => {
        e.stopPropagation();
        inspect(work);
      };
      wrap.onmouseenter = () => onHover(work.id);
      wrap.onmouseleave = () => onHover(undefined);
      const marker = new maplibregl.Marker({ element: wrap, anchor: 'bottom' })
        .setLngLat([work.lng, work.lat])
        .addTo(map);
      workMarkersRef.current.push(marker);
    });

    return () => {
      workMarkersRef.current.forEach((m) => m.remove());
      workMarkersRef.current = [];
    };
  }, [visible, layers.pins, comparing, active, lang, inspect, onHover]);

  const layerNames = {
    districts: L(lang, { es: 'Polígonos de barrios', en: 'Neighborhood zones', fr: 'Quartiers', pt: 'Bairros', de: 'Stadtviertel', ar: 'الأحياء', zh: '街区范围' }),
    lines: L(lang, { es: 'Murallas y grandes ejes', en: 'Walls & urban axes', fr: 'Remparts et axes', pt: 'Muralhas e eixos', de: 'Mauern & Achsen', ar: 'الأسوار والمحاور', zh: '城墙与轴线' }),
    labels: L(lang, { es: 'Nombres de barrios', en: 'Neighborhood names', fr: 'Noms des quartiers', pt: 'Nomes dos bairros', de: 'Viertelnamen', ar: 'أسماء الأحياء', zh: '街区名称' }),
    pins: L(lang, { es: 'Monumentos HARQ', en: 'HARQ landmarks', fr: 'Monuments HARQ', pt: 'Monumentos HARQ', de: 'HARQ-Bauwerke', ar: 'المعالم', zh: '地标建筑' }),
  };

  const gisLayerMeta: { id: UrbanAnalysisLayerKind; label: string; icon: React.ComponentType<{ size?: number | string }> }[] = [
    { id: 'green', label: L(lang, { es: 'Zonas verdes', en: 'Green areas', fr: 'Espaces verts', pt: 'Zonas verdes', de: 'Grünflächen', ar: 'المساحات الخضراء', zh: '生态绿地' }), icon: Trees },
    { id: 'residential', label: L(lang, { es: 'Residencial', en: 'Residential', fr: 'Résidentiel', pt: 'Residencial', de: 'Wohngebiet', ar: 'سكني', zh: '居住区' }), icon: Building2 },
    { id: 'industrial', label: L(lang, { es: 'Industrial / Puerto', en: 'Industrial / Port', fr: 'Industrie / Port', pt: 'Industrial / Porto', de: 'Industrie / Hafen', ar: 'صناعي / ميناء', zh: '工业/港区' }), icon: Factory },
    { id: 'roads', label: L(lang, { es: 'Carreteras / Rondas', en: 'Highways / Rings', fr: 'Axes routiers', pt: 'Rodovias', de: 'Verkehrsachsen', ar: 'الطرق والمحاور', zh: '干道/环线' }), icon: Route },
    { id: 'civic', label: L(lang, { es: 'Equipamientos', en: 'Civic & Heritage', fr: 'Équipements', pt: 'Equipamentos', de: 'Kultur & Campus', ar: 'التجهيزات', zh: '公共与遗产' }), icon: Landmark },
  ];

  const liveUtm = useMemo(() => toUTM(cursorPt), [cursorPt]);

  return (
    <section className="city-map">
      <div ref={containerRef} className="city-ml-canvas" aria-label={es ? `Mapa interactivo de ${study.name}` : `Interactive map of ${study.name}`} />

      {/* Top-Left Tools: Basemap Switcher + GIS Current Analysis + Compare + Layers */}
      <div className="city-tools">
        <div className="city-basemap-switch" role="group" aria-label={es ? 'Mapa base' : 'Basemap'}>
          {(
            [
              { id: 'editorial', label: L(lang, { es: 'Editorial HARQ', en: 'Editorial', fr: 'Éditorial', pt: 'Editorial', de: 'Editorial', ar: 'خريطة HARQ', zh: '简约底图' }), icon: Compass },
              { id: 'modern', label: L(lang, { es: 'Mapa actual', en: 'Modern map', fr: 'Carte actuelle', pt: 'Mapa atual', de: 'Aktuelle Karte', ar: 'الخريطة الحالية', zh: '现代地图' }), icon: MapIcon },
              { id: 'satellite', label: L(lang, { es: 'Satélite', en: 'Satellite', fr: 'Satellite', pt: 'Satélite', de: 'Satellit', ar: 'قمر صناعي', zh: '卫星影像' }), icon: Satellite },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={basemap === id}
              onClick={() => setBasemap(id)}
            >
              <Icon size={13} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* GIS / SRC Urban Analysis toggle — STRICTLY available on current-era stage only */}
        {canShowGis && (
          <button
            type="button"
            className={`city-gis-btn${gisOpen ? ' is-active' : ''}`}
            aria-pressed={gisOpen}
            data-city-gis-toggle
            onClick={() => {
              setGisOpen((v) => !v);
              onSelectDistrict(null);
            }}
          >
            <Scan size={14} />
            <span>
              {L(lang, {
                es: 'Análisis GIS · SRC',
                en: 'GIS · SRC Analysis',
                fr: 'Analyse GIS · SRC',
                pt: 'Análise GIS · SRC',
                de: 'GIS · SRC Analyse',
                ar: 'تحليل GIS · SRC',
                zh: 'GIS · SRC 规划分析',
              })}
            </span>
          </button>
        )}

        <button type="button" aria-pressed={comparing} onClick={onCompare}>
          <Columns2 size={14} />
          <span>{L(lang, { es: 'Comparar', en: 'Compare', fr: 'Comparer', pt: 'Comparar', de: 'Vergleichen', ar: 'مقارنة', zh: '对比' })}</span>
        </button>

        <div ref={layerButtonRef} style={{ position: 'relative' }}>
          <button type="button" aria-expanded={showLayers} onClick={() => setShowLayers((v) => !v)}>
            <Layers3 size={14} />
            <span>{L(lang, { es: 'Capas', en: 'Layers', fr: 'Couches', pt: 'Camadas', de: 'Ebenen', ar: 'الطبقات', zh: '图层' })}</span>
          </button>
          {showLayers && (
            <div className="city-options">
              {(Object.keys(layers) as (keyof typeof layers)[]).map((k) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={layers[k]}
                    disabled={comparing && k === 'pins'}
                    onChange={() => setLayers((v) => ({ ...v, [k]: !v[k] }))}
                  />
                  <span>{layerNames[k]}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Current-Era GIS & SRC Urban Planning Panel (ONLY on final/current stage!) */}
      {gisRenderActive && urbanAnalysis && (
        <aside className="city-gis-panel" data-city-gis-panel aria-label="Análisis Urbanístico GIS">
          <div className="cgp-head">
            <div>
              <span className="cgp-kicker">GIS · SRC · {study.name.toUpperCase()} 2026</span>
              <strong>{es ? 'Análisis Urbanístico por Capas' : 'Urban Zoning & Network GIS'}</strong>
            </div>
            <button type="button" onClick={() => setGisOpen(false)} aria-label="Close">
              <X size={14} />
            </button>
          </div>
          <p className="cgp-summary">{t(urbanAnalysis.summary, lang)}</p>

          <div className="cgp-toggles">
            {gisLayerMeta.map(({ id, label, icon: Icon }) => {
              const activeChip = gisLayers[id];
              const color = URBAN_LAYER_COLORS[id];
              return (
                <button
                  key={id}
                  type="button"
                  className={`cgp-chip${activeChip ? ' is-on' : ''}`}
                  style={{ '--gis-color': color } as React.CSSProperties}
                  onClick={() => setGisLayers((prev) => ({ ...prev, [id]: !prev[id] }))}
                  data-gis-layer={id}
                >
                  <span className="cgp-dot" />
                  <Icon size={13} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="cgp-metrics">
            {urbanAnalysis.metrics.map((m, i) => (
              <div key={i} className="cgp-metric">
                <span style={{ color: URBAN_LAYER_COLORS[m.kind] }}>{m.value}</span>
                <small>{t(m.label, lang)}</small>
              </div>
            ))}
          </div>

          {/* Live SRC Coordinate Readout */}
          <div className="cgp-src">
            <span className="cgp-src-crs">{urbanAnalysis.crsLabel}</span>
            <div className="cgp-src-coords">
              <span>WGS84: {cursorPt.lat.toFixed(5)}°, {cursorPt.lng.toFixed(5)}°</span>
              {liveUtm && (
                <span>
                  {epsg(liveUtm)} · E {Math.round(liveUtm.east)} · N {Math.round(liveUtm.north)}
                </span>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* Top-Right Zoom & Reset Controls */}
      <div className="city-zoom">
        <div aria-hidden className="city-north">N<i /></div>
        <button type="button" onClick={() => mapRef.current?.zoomIn({ duration: 280 })} aria-label={es ? 'Acercar' : 'Zoom in'}>
          <Plus size={18} />
        </button>
        <button type="button" onClick={() => mapRef.current?.zoomOut({ duration: 280 })} aria-label={es ? 'Alejar' : 'Zoom out'}>
          <Minus size={18} />
        </button>
        <button
          type="button"
          onClick={() => {
            onSelectDistrict(null);
            setSelectedGis(null);
            mapRef.current?.easeTo({ center: study.centre, zoom: study.defaultZoom, duration: 650 });
          }}
          aria-label={es ? 'Ver toda la ciudad' : 'View entire city'}
          title={es ? `Ver toda ${study.name}` : `Reset full ${study.name} view`}
        >
          <Crosshair size={16} />
        </button>
      </div>

      {/* Floating Selected GIS Feature Detail Card */}
      {gisRenderActive && selectedGis && (
        <div className="city-district-card is-gis" data-harq-gis-card>
          <div className="cdc-head">
            <div>
              <span
                className="cdc-era"
                style={{
                  color: selectedGis.type === 'zone' ? URBAN_LAYER_COLORS[selectedGis.zone.kind] : URBAN_LAYER_COLORS.roads,
                }}
              >
                {selectedGis.type === 'zone'
                  ? `GIS · ${selectedGis.zone.kind.toUpperCase()}${selectedGis.zone.areaHa ? ` · ~${selectedGis.zone.areaHa} ha` : ''}`
                  : `GIS · RED VIARIA (${selectedGis.road.category.toUpperCase()})`}
              </span>
              <h3>
                {selectedGis.type === 'zone' ? t(selectedGis.zone.name, lang) : t(selectedGis.road.name, lang)}
              </h3>
            </div>
            <button type="button" onClick={() => setSelectedGis(null)} aria-label="Close">
              <X size={15} />
            </button>
          </div>
          <p>{selectedGis.type === 'zone' ? t(selectedGis.zone.detail, lang) : t(selectedGis.road.detail, lang)}</p>
        </div>
      )}

      {/* Floating Selected Neighborhood Detail Card */}
      {!gisRenderActive && selectedDistrict && (
        <div className="city-district-card" data-harq-district-card>
          <div className="cdc-head">
            <div>
              <span className="cdc-era" style={{ color: selectedDistrict.color }}>
                {t(selectedDistrict.eraTag, lang)}
              </span>
              <h3>
                {selectedDistrict.name}{' '}
                {selectedDistrict.arabicName && <span className="cdc-ar">{selectedDistrict.arabicName}</span>}
              </h3>
            </div>
            <button type="button" onClick={() => onSelectDistrict(null)} aria-label="Close">
              <X size={15} />
            </button>
          </div>
          <div className="cdc-char">{t(selectedDistrict.character, lang)}</div>
          <p>{t(selectedDistrict.summary, lang)}</p>
        </div>
      )}

      {/* Era Comparison Diff Selector */}
      {comparing && (
        <div className="city-pair">
          <span className="cp-dot cp-old" />
          <select aria-label={es ? 'Etapa base' : 'Base period'} value={before} onChange={(e) => setPrevious(Number(e.target.value))}>
            {study.periods.map((p, i) => (
              <option value={i} key={i} disabled={i >= index}>
                {t(p.short, lang)} · {t(p.date, lang)}
              </option>
            ))}
          </select>
          <span className="cp-arrow">→</span>
          <span className="cp-dot cp-new" />
          <span>{t(study.periods[index].short, lang)} ({t(study.periods[index].date, lang)})</span>
        </div>
      )}

      {/* Bottom-Left Compact Legend */}
      {!comparing && !gisRenderActive && (
        <div className="city-legend">
          <h3>{es ? `${study.name} · ${activeDistricts.length} barrios en esta etapa` : `${study.name} · ${activeDistricts.length} active neighborhoods`}</h3>
          {layers.districts && <span><i />{es ? 'Barrios (clicables)' : 'Neighborhoods (clickable)'}</span>}
          {layers.lines && (
            <>
              <span><i />{es ? 'Murallas históricas' : 'Historic walls'}</span>
              <span><i />{es ? 'Grandes ejes' : 'Urban axes'}</span>
            </>
          )}
        </div>
      )}
    </section>
  );
}

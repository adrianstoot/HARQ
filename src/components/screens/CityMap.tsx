import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { Feature, FeatureCollection, LineString, Point, Polygon } from 'geojson';
import { Columns2, Compass, Crosshair, Layers3, Map as MapIcon, Minus, Plus, Satellite, X } from 'lucide-react';
import type { Language, WorkItem } from '@/types/harq';
import { L, t } from '@/data/translations';
import type { CityDistrict, CityStudy } from '@/data/cities';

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

  // 'editorial' (default): Refined HARQ obsidian/ivory canvas — zero anachronistic modern labels in ancient eras!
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

/** Smoothly round a polygon's corners with Chaikin subdivision so neighborhood zones look organic, never boxy */
function smoothRing(ring: [number, number][], iterations = 2): [number, number][] {
  let pts = ring.slice(0, -1);
  for (let it = 0; it < iterations; it++) {
    const next: [number, number][] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    pts = next;
  }
  return [...pts, pts[0]];
}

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
  const showModernRef = index >= (study.modernFromIndex ?? 4);
  const styleKey = `${study.id}|${basemap}|${dark}|${showModernRef}`;
  const appliedStyleKeyRef = useRef<string>(styleKey);

  const before = previous === index ? (index === 0 ? 1 : Math.max(0, index - 1)) : previous;

  const activeDistricts = useMemo(
    () => study.districts.filter((d) => d.from <= index),
    [study.districts, index],
  );

  // Close layers dropdown on outside click
  useEffect(() => {
    if (!showLayers) return;
    const close = (e: PointerEvent) => {
      if (!layerButtonRef.current?.contains(e.target as Node)) setShowLayers(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [showLayers]);

  // Smooth GeoJSON polygons for neighborhoods
  const districtsGeoJSON = useMemo<FeatureCollection<Polygon>>(() => {
    const features: Feature<Polygon>[] = activeDistricts.map((d) => {
      const isNew = comparing ? d.from > before : d.from === index;
      const isSelected = selectedDistrict?.id === d.id;
      return {
        type: 'Feature',
        properties: {
          id: d.id,
          name: d.name,
          color: comparing ? (isNew ? '#10b981' : '#64748b') : d.color,
          fillOpacity: isSelected ? 0.36 : isNew ? 0.22 : 0.12,
          lineWidth: isSelected ? 2.6 : isNew ? 1.8 : 1.0,
        },
        geometry: { type: 'Polygon', coordinates: [smoothRing(d.polygon, 2)] },
      };
    });
    return { type: 'FeatureCollection', features };
  }, [activeDistricts, comparing, before, index, selectedDistrict]);

  // Collision-aware WebGL labels for every neighborhood (auto-decluttered by MapLibre!)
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

  // Keep fresh refs so style.load callbacks never read stale closures
  const latestRef = useRef({
    districtsGeoJSON,
    districtLabelsGeoJSON,
    linesGeoJSON,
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

  // Mount MapLibre GL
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
      map.setLayoutProperty('city-districts-fill', 'visibility', cur.layers.districts ? 'visible' : 'none');
      map.setLayoutProperty('city-districts-line', 'visibility', cur.layers.districts ? 'visible' : 'none');
      map.setLayoutProperty('city-district-symbols', 'visibility', cur.layers.labels ? 'visible' : 'none');
      map.setLayoutProperty('city-walls', 'visibility', cur.layers.lines ? 'visible' : 'none');
      map.setLayoutProperty('city-axes', 'visibility', cur.layers.lines ? 'visible' : 'none');
    };

    map.on('style.load', syncLayersOnStyle);
    map.on('load', () => {
      if (!styleReadyRef.current) syncLayersOnStyle();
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

  // Swap basemap / theme / historical vs modern reference layer cleanly ONLY when changed after mount
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (appliedStyleKeyRef.current === styleKey) return;
    appliedStyleKeyRef.current = styleKey;
    styleReadyRef.current = false;
    map.setStyle(buildBasemapStyle(basemap, dark, showModernRef));
  }, [styleKey, basemap, dark, showModernRef]);

  // Sync GeoJSON data & layer visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;
    ensureVectorLayers(map);
    (map.getSource('city-districts') as maplibregl.GeoJSONSource | undefined)?.setData(districtsGeoJSON);
    (map.getSource('city-district-labels') as maplibregl.GeoJSONSource | undefined)?.setData(districtLabelsGeoJSON);
    (map.getSource('city-lines') as maplibregl.GeoJSONSource | undefined)?.setData(linesGeoJSON);
    map.setLayoutProperty('city-districts-fill', 'visibility', layers.districts ? 'visible' : 'none');
    map.setLayoutProperty('city-districts-line', 'visibility', layers.districts ? 'visible' : 'none');
    map.setLayoutProperty('city-district-symbols', 'visibility', layers.labels ? 'visible' : 'none');
    map.setLayoutProperty('city-walls', 'visibility', layers.lines ? 'visible' : 'none');
    map.setLayoutProperty('city-axes', 'visibility', layers.lines ? 'visible' : 'none');
  }, [districtsGeoJSON, districtLabelsGeoJSON, linesGeoJSON, layers.districts, layers.labels, layers.lines]);

  // Gently adjust camera when changing urban period
  useEffect(() => {
    const map = mapRef.current;
    const cam = study.periods[index]?.camera;
    if (!map || !cam) return;
    map.easeTo({ center: [cam[0], cam[1]], zoom: cam[2], duration: 850 });
  }, [index, study.periods]);

  // Fly to selected district & show crisp single highlighted pill badge on it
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

  // Render 3D miniature monument pins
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
    labels: L(lang, { es: 'Nombres de barrios (ES/AR)', en: 'Neighborhood names', fr: 'Noms des quartiers', pt: 'Nomes dos bairros', de: 'Viertelnamen', ar: 'أسماء الأحياء', zh: '街区名称' }),
    pins: L(lang, { es: 'Monumentos HARQ', en: 'HARQ landmarks', fr: 'Monuments HARQ', pt: 'Monumentos HARQ', de: 'HARQ-Bauwerke', ar: 'المعالم', zh: '地标建筑' }),
  };

  return (
    <section className="city-map">
      <div ref={containerRef} className="city-ml-canvas" aria-label={es ? 'Mapa interactivo de Rabat y sus barrios' : 'Interactive map of Rabat & neighborhoods'} />

      {/* Top-Left Tools: Basemap Switcher + Compare + Layers */}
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
            mapRef.current?.easeTo({ center: study.centre, zoom: study.defaultZoom, duration: 650 });
          }}
          aria-label={es ? 'Ver toda la ciudad' : 'View entire city'}
          title={es ? 'Ver toda Rabat–Salé' : 'Reset full Rabat–Salé view'}
        >
          <Crosshair size={16} />
        </button>
      </div>

      {/* Floating Selected Neighborhood Detail Card */}
      {selectedDistrict && (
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
      {!comparing && (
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

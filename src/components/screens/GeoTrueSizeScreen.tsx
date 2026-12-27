import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ArrowLeft, Compass, RotateCcw, Search, Trash2, X } from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import { loadWorldCountriesPick } from '@/utils/countriesPickCache';

maplibregl.setWorkerUrl(maplibreWorkerUrl);
import {
  CURATED_COUNTRY_FACTS,
  formatAreaKm2,
  getLocalFlagStyle,
} from '@/data/countryFacts';
import './geoTrueSize.css';

interface RawCountryFeature {
  type: 'Feature';
  properties: {
    iso: string;
    name: string;
    continent: string;
    cLng: number;
    cLat: number;
  };
  geometry: {
    type: 'MultiPolygon';
    coordinates: [number, number][][][];
  };
}

interface PlacedCountry {
  uid: string;
  iso: string;
  name: string;
  color: string;
  originLng: number;
  originLat: number;
  targetLng: number;
  targetLat: number;
  bearingDeg: number;
  areaKm2: number;
  rings: [number, number][][][];
}

const PALETTE = ['#e4c587', '#38bdf8', '#f87171', '#34d399', '#a78bfa', '#fb923c'];
const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

/** Convert [lng, lat] degrees to unit sphere Cartesian [x, y, z]. */
function toVec3(lng: number, lat: number): [number, number, number] {
  const lon = lng * DEG;
  const phi = lat * DEG;
  const cp = Math.cos(phi);
  return [cp * Math.cos(lon), cp * Math.sin(lon), Math.sin(phi)];
}

/** Convert unit sphere Cartesian [x, y, z] back to [lng, lat] degrees. */
function fromVec3(x: number, y: number, z: number): [number, number] {
  const lat = Math.asin(Math.max(-1, Math.min(1, z))) * RAD;
  const lng = Math.atan2(y, x) * RAD;
  return [lng, Math.max(-84.5, Math.min(84.5, lat))];
}

/** Rotate vector v around unit axis k by angle theta (Rodrigues formula). */
function rotAxis(v: [number, number, number], k: [number, number, number], theta: number): [number, number, number] {
  if (Math.abs(theta) < 1e-8) return v;
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const dot = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
  const cx = k[1] * v[2] - k[2] * v[1];
  const cy = k[2] * v[0] - k[0] * v[2];
  const cz = k[0] * v[1] - k[1] * v[0];
  return [
    v[0] * c + cx * s + k[0] * dot * (1 - c),
    v[1] * c + cy * s + k[1] * dot * (1 - c),
    v[2] * c + cz * s + k[2] * dot * (1 - c),
  ];
}

/**
 * True geodesic spherical relocation matching thetruesize.com:
 * 1) Optional bearing rotation around origin centroid normal
 * 2) Latitude tilt (y-axis rotation in meridian plane aligned with originLng)
 * 3) Longitude shift to targetLng
 * Preserves exact spherical area while exhibiting authentic Mercator stretch at high latitudes!
 */
function transformSphericalPolygon(item: PlacedCountry): GeoJSON.Feature<GeoJSON.MultiPolygon> {
  const dLat = (item.targetLat - item.originLat) * DEG;
  const dLng = (item.targetLng - item.originLng) * DEG;
  const originNormal = toVec3(item.originLng, item.originLat);
  const tiltRad = item.bearingDeg * DEG;
  // Horizontal tangent axis at origin meridian (perpendicular to origin longitude meridian)
  const eastAxis: [number, number, number] = [
    -Math.sin(item.originLng * DEG),
    Math.cos(item.originLng * DEG),
    0,
  ];
  // Rotate vector so originLat tilts along meridian toward targetLat (sign flipped so +dLat moves north!)
  const cosL = Math.cos(dLng);
  const sinL = Math.sin(dLng);

  const coords = item.rings.map((poly) =>
    poly.map((ring) =>
      ring.map(([lng, lat]) => {
        let v = toVec3(lng, lat);
        if (Math.abs(tiltRad) > 1e-6) {
          v = rotAxis(v, originNormal, tiltRad);
        }
        v = rotAxis(v, eastAxis, -dLat);
        // Shift longitude around Earth's Z axis
        const vx = v[0] * cosL - v[1] * sinL;
        const vy = v[0] * sinL + v[1] * cosL;
        return fromVec3(vx, vy, v[2]);
      }),
    ),
  );

  return {
    type: 'Feature',
    properties: {
      uid: item.uid,
      iso: item.iso,
      name: item.name,
      color: item.color,
    },
    geometry: {
      type: 'MultiPolygon',
      coordinates: coords,
    },
  };
}

/** Approximate spherical polygon area (km²) fallback when country not in curated list. */
function estimateSphericalAreaKm2(rings: [number, number][][][]): number {
  const R2 = 6371 * 6371;
  let total = 0;
  for (const poly of rings) {
    const outer = poly[0];
    if (!outer || outer.length < 4) continue;
    let sum = 0;
    for (let i = 0; i < outer.length - 1; i++) {
      const [x1, y1] = outer[i];
      const [x2, y2] = outer[i + 1];
      sum += ((x2 - x1) * DEG) * (2 + Math.sin(y1 * DEG) + Math.sin(y2 * DEG));
    }
    total += Math.abs((sum * R2) / 2);
  }
  return Math.round(total);
}

const DEFAULT_PRELOAD: { iso: string; targetLng: number; targetLat: number }[] = [
  { iso: 'US', targetLng: 16.0, targetLat: 48.0 },
  { iso: 'IN', targetLng: 48.0, targetLat: 30.0 },
  { iso: 'CN', targetLng: 98.0, targetLat: 36.0 },
];

interface GeoTrueSizeScreenProps {
  settings: AppSettings;
  suspended: boolean;
  onBack: () => void;
}

export const GeoTrueSizeScreen: React.FC<GeoTrueSizeScreenProps> = ({
  settings,
  suspended,
  onBack,
}) => {
  const es = settings.lang === 'es';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const catalogRef = useRef<RawCountryFeature[]>([]);
  const placedRef = useRef<PlacedCountry[]>([]);
  const dragRef = useRef<{ uid: string; startLngLat: maplibregl.LngLat; origLng: number; origLat: number } | null>(null);
  const rafRef = useRef<number | null>(null);

  const [catalog, setCatalog] = useState<RawCountryFeature[]>([]);
  const [placed, setPlaced] = useState<PlacedCountry[]>([]);
  const [activeUid, setActiveUid] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const pushToMap = useCallback((items: PlacedCountry[]) => {
    const map = mapRef.current;
    if (!map) return;
    const src = map.getSource('truesize-placed') as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    src.setData({
      type: 'FeatureCollection',
      features: items.map(transformSphericalPolygon),
    });
  }, []);

  useEffect(() => {
    placedRef.current = placed;
    pushToMap(placed);
  }, [placed, pushToMap]);

  const spawnCountry = useCallback((
    isoCode: string,
    targetLng?: number,
    targetLat?: number,
    list?: RawCountryFeature[],
    existingCount?: number,
  ): PlacedCountry | null => {
    const source = list ?? catalogRef.current;
    const feat = source.find((f) => f.properties.iso.toUpperCase() === isoCode.toUpperCase());
    if (!feat) return null;
    const curated = CURATED_COUNTRY_FACTS[feat.properties.iso.toUpperCase()];
    const count = existingCount ?? placedRef.current.length;
    const areaKm2 = curated?.areaKm2 ?? estimateSphericalAreaKm2(feat.geometry.coordinates);
    // Keep US mainland-centered (~ -98, 39) for cleaner intuitive dragging
    const oLng = feat.properties.iso === 'US' ? -98.5 : feat.properties.cLng;
    const oLat = feat.properties.iso === 'US' ? 39.5 : feat.properties.cLat;
    return {
      uid: `${feat.properties.iso}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      iso: feat.properties.iso,
      name: curated ? (es ? curated.nameEs : curated.nameEn) : feat.properties.name,
      color: PALETTE[count % PALETTE.length],
      originLng: oLng,
      originLat: oLat,
      targetLng: targetLng ?? oLng,
      targetLat: targetLat ?? oLat,
      bearingDeg: 0,
      areaKm2,
      rings: feat.geometry.coordinates,
    };
  }, [es]);

  const resetDefaults = useCallback((list?: RawCountryFeature[]) => {
    const next: PlacedCountry[] = [];
    DEFAULT_PRELOAD.forEach((p, idx) => {
      const built = spawnCountry(p.iso, p.targetLng, p.targetLat, list, idx);
      if (built) next.push(built);
    });
    setPlaced(next);
    setActiveUid(next[0]?.uid ?? null);
  }, [spawnCountry]);

  useEffect(() => {
    if (!mountRef.current) return;
    const map = new maplibregl.Map({
      container: mountRef.current,
      style: {
        version: 8,
        projection: { type: 'mercator' },
        sources: {
          basemap: {
            type: 'raster',
            tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
            tileSize: 256,
            maxzoom: 12,
          },
          borders: {
            type: 'geojson',
            data: 'assets/geo/world-borders.geojson',
          },
        },
        layers: [
          { id: 'bg', type: 'background', paint: { 'background-color': '#060a12' } },
          {
            id: 'basemap-layer',
            type: 'raster',
            source: 'basemap',
            paint: {
              'raster-saturation': -0.58,
              'raster-brightness-max': 0.54,
              'raster-contrast': 0.14,
            },
          },
          {
            id: 'borders-layer',
            type: 'line',
            source: 'borders',
            paint: { 'line-color': '#e4c587', 'line-width': 0.65, 'line-opacity': 0.34 },
          },
        ],
      },
      center: [12, 30],
      zoom: 2.05,
      minZoom: 1.0,
      maxZoom: 8.0,
      renderWorldCopies: true,
      attributionControl: false,
      canvasContextAttributes: { antialias: false },
    });
    mapRef.current = map;

    map.on('load', () => {
      map.addSource('truesize-placed', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'truesize-fill',
        type: 'fill',
        source: 'truesize-placed',
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': 0.42,
        },
      });
      map.addLayer({
        id: 'truesize-line',
        type: 'line',
        source: 'truesize-placed',
        paint: {
          'line-color': '#fff5da',
          'line-width': 1.9,
          'line-opacity': 0.94,
        },
      });

      if (placedRef.current.length > 0) {
        pushToMap(placedRef.current);
      }
    });

    const onDown = (e: maplibregl.MapMouseEvent) => {
      if (!map.getLayer('truesize-fill')) return;
      const hits = map.queryRenderedFeatures(e.point, { layers: ['truesize-fill'] });
      if (!hits.length) return;
      const uid = String(hits[0].properties?.uid ?? '');
      const found = placedRef.current.find((p) => p.uid === uid);
      if (!found) return;
      e.preventDefault();
      setActiveUid(uid);
      dragRef.current = {
        uid,
        startLngLat: e.lngLat,
        origLng: found.targetLng,
        origLat: found.targetLat,
      };
      map.dragPan.disable();
      map.getCanvas().style.cursor = 'grabbing';
    };

    const onMove = (e: maplibregl.MapMouseEvent) => {
      const drag = dragRef.current;
      if (!drag) {
        if (map.getLayer('truesize-fill')) {
          const hits = map.queryRenderedFeatures(e.point, { layers: ['truesize-fill'] });
          map.getCanvas().style.cursor = hits.length ? 'grab' : '';
        }
        return;
      }
      const nextLng = drag.origLng + (e.lngLat.lng - drag.startLngLat.lng);
      const nextLat = Math.max(-72, Math.min(78, drag.origLat + (e.lngLat.lat - drag.startLngLat.lat)));
      const updated = placedRef.current.map((p) =>
        p.uid === drag.uid ? { ...p, targetLng: nextLng, targetLat: nextLat } : p,
      );
      placedRef.current = updated;
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(() => {
          rafRef.current = null;
          pushToMap(placedRef.current);
        });
      }
    };

    const onUp = () => {
      if (!dragRef.current) return;
      dragRef.current = null;
      map.dragPan.enable();
      map.getCanvas().style.cursor = 'grab';
      setPlaced([...placedRef.current]);
    };

    map.on('mousedown', onDown);
    map.on('mousemove', onMove);
    map.on('mouseup', onUp);
    window.addEventListener('mouseup', onUp);

    loadWorldCountriesPick()
      .then((fc) => {
        const list = ((fc?.features ?? []) as unknown as RawCountryFeature[]).sort((a, b) =>
          a.properties.name.localeCompare(b.properties.name),
        );
        catalogRef.current = list;
        setCatalog(list);
        resetDefaults(list);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    return () => {
      window.removeEventListener('mouseup', onUp);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      map.remove();
      mapRef.current = null;
    };
  }, [pushToMap, resetDefaults]);

  useEffect(() => {
    if (!suspended) mapRef.current?.resize();
  }, [suspended]);

  const activeItem = useMemo(
    () => placed.find((p) => p.uid === activeUid) ?? placed[0] ?? null,
    [placed, activeUid],
  );

  const searchMatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return catalog
      .filter((f) => {
        const curated = CURATED_COUNTRY_FACTS[f.properties.iso];
        const hay = `${f.properties.name} ${f.properties.iso} ${curated?.nameEs ?? ''}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 7);
  }, [catalog, search]);

  const handleAdd = (iso: string) => {
    const center = mapRef.current?.getCenter();
    const built = spawnCountry(iso, center?.lng, center?.lat);
    if (!built) return;
    setPlaced((prev) => [...prev, built]);
    setActiveUid(built.uid);
    setSearch('');
  };

  const mercatorFactorAt = (lat: number) => 1 / Math.max(0.14, Math.cos(lat * DEG));
  const originFactor = activeItem ? mercatorFactorAt(activeItem.originLat) : 1;
  const targetFactor = activeItem ? mercatorFactorAt(activeItem.targetLat) : 1;
  const apparentRatio = targetFactor / originFactor;

  return (
    <div className="hq-geo-screen" data-harq-geo-screen>
      <div ref={mountRef} className="hq-geo-map" />

      <div className="hq-geo-badge">
        {loading
          ? (es ? 'Cargando polígonos…' : 'Loading polygons…')
          : (es ? 'Arrastra cualquier país sobre el mapa Mercator' : 'Drag any country across the Mercator map')}
      </div>

      {/* Left Control Panel */}
      <aside className="hq-geo-panel-left">
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#e4c587]">
            <Compass size={13} />
            <span>GEO · TRUE SIZE</span>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 px-2 py-0.5 border border-[#e4c587]/35 text-[9.5px] font-mono text-[#f4dfae] hover:bg-[#e4c587]/20 cursor-pointer"
          >
            <ArrowLeft size={10} /> {es ? 'Globo' : 'Globe'}
          </button>
        </div>

        <p className="text-[10.5px] text-slate-300/80 leading-snug">
          {es
            ? 'Comparación esférica real (estilo thetruesize.com): arrastra países hacia el ecuador o los polos para revelar la distorsión Mercator. Marruecos incluye el Sáhara Occidental (710 850 km²).'
            : 'Real spherical relocation across latitudes revealing true Mercator scale distortion. Morocco includes Western Sahara (710,850 km²).'}
        </p>

        {/* Country Search */}
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-2.5 text-[#e4c587]/75" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={es ? 'Añadir país (Marruecos, Groenlandia…)' : 'Add country (Morocco, Greenland…)'}
            className="hq-geo-input"
          />
          {searchMatches.length > 0 && (
            <div className="absolute left-0 right-0 mt-1 z-30 bg-[#08101c] border border-[#e4c587]/45 shadow-xl">
              {searchMatches.map((f) => {
                const cur = CURATED_COUNTRY_FACTS[f.properties.iso];
                const fl = getLocalFlagStyle(f.properties.iso, 20);
                return (
                  <button
                    key={f.properties.iso}
                    type="button"
                    onClick={() => handleAdd(f.properties.iso)}
                    className="w-full px-2.5 py-1.5 flex items-center gap-2 text-left text-[11px] hover:bg-[#e4c587]/20 cursor-pointer border-b border-white/5 last:border-b-0"
                  >
                    {fl && <span style={fl} />}
                    <span className="truncate">{cur ? (es ? cur.nameEs : cur.nameEn) : f.properties.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Compare Presets */}
        <div className="grid grid-cols-3 gap-1">
          {([
            ['MA', es ? 'Marruecos' : 'Morocco'],
            ['GL', es ? 'Groenlandia' : 'Greenland'],
            ['ES', es ? 'España' : 'Spain'],
            ['RU', es ? 'Rusia' : 'Russia'],
            ['BR', es ? 'Brasil' : 'Brazil'],
            ['FR', es ? 'Francia' : 'France'],
          ] as const).map(([iso, lbl]) => (
            <button
              key={iso}
              type="button"
              onClick={() => handleAdd(iso)}
              className="hq-geo-quick-btn"
            >
              + {lbl}
            </button>
          ))}
        </div>

        {/* Active Countries List */}
        <div className="space-y-1 pt-1 border-t border-[#e4c587]/18">
          <div className="flex items-center justify-between font-mono text-[8.5px] uppercase tracking-wider text-slate-300/75">
            <span>{es ? 'Capas activas' : 'Active overlays'} ({placed.length})</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => resetDefaults()}
                className="text-[#9cd0ff] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                title={es ? 'Restaurar US / IN / CN' : 'Reset US / IN / CN'}
              >
                <RotateCcw size={9} /> Reset
              </button>
              <button
                type="button"
                onClick={() => { setPlaced([]); setActiveUid(null); }}
                className="text-rose-300 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <Trash2 size={9} /> {es ? 'Limpiar' : 'Clear'}
              </button>
            </div>
          </div>

          {placed.map((item) => {
            const fl = getLocalFlagStyle(item.iso, 22);
            return (
              <div
                key={item.uid}
                className={`hq-geo-chip ${item.uid === activeItem?.uid ? 'is-active' : ''}`}
                onClick={() => setActiveUid(item.uid)}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 shrink-0" style={{ background: item.color }} />
                  {fl && <span style={fl} />}
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold truncate text-[#fff3d2]">{item.name}</div>
                    <div className="font-mono text-[8.5px] text-slate-400">{formatAreaKm2(item.areaKm2, settings.lang)}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlaced((prev) => prev.filter((p) => p.uid !== item.uid));
                  }}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Remove"
                >
                  <X size={11} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Spherical Rotation Slider */}
        {activeItem && (
          <div className="pt-1.5 border-t border-[#e4c587]/18 space-y-1">
            <div className="flex items-center justify-between font-mono text-[9px] text-[#e4c587]">
              <span>{es ? 'Rotación esférica' : 'Spherical bearing'}</span>
              <span>{activeItem.bearingDeg}°</span>
            </div>
            <input
              type="range"
              min={-180}
              max={180}
              value={activeItem.bearingDeg}
              onChange={(e) => {
                const deg = Number(e.target.value);
                setPlaced((prev) => prev.map((p) => (p.uid === activeItem.uid ? { ...p, bearingDeg: deg } : p)));
              }}
              className="w-full accent-[#e4c587]"
            />
          </div>
        )}
      </aside>

      {/* Bottom-Right Live Mercator Distortion Readout */}
      {activeItem && (
        <div className="hq-geo-metrics" data-harq-geo-readout>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#9cd0ff]">
              {es ? 'Distorsión Mercator en vivo' : 'Live Mercator Scale'}
            </span>
            <span className="font-mono text-[9px] text-[#e4c587]">{activeItem.iso}</span>
          </div>
          <div className="font-serif text-[14px] font-semibold text-[#fff5dc] truncate">{activeItem.name}</div>
          <div className="grid grid-cols-2 gap-1.5 mt-2 text-[10px]">
            <div className="p-1.5 bg-white/[0.03] border border-[#e4c587]/18">
              <span className="block font-mono text-[7.5px] text-slate-400 uppercase">{es ? 'Área real' : 'True area'}</span>
              <strong className="text-[#fff3d2]">{formatAreaKm2(activeItem.areaKm2, settings.lang)}</strong>
            </div>
            <div className="p-1.5 bg-white/[0.03] border border-[#e4c587]/18">
              <span className="block font-mono text-[7.5px] text-slate-400 uppercase">{es ? 'Escala aparente' : 'Apparent scale'}</span>
              <strong className="text-[#9cd0ff]">{apparentRatio.toFixed(2)}×</strong>
            </div>
            <div className="p-1.5 bg-white/[0.03] border border-[#e4c587]/18">
              <span className="block font-mono text-[7.5px] text-slate-400 uppercase">{es ? 'Latitud origen' : 'Origin lat'}</span>
              <strong className="text-slate-200">{activeItem.originLat.toFixed(1)}°</strong>
            </div>
            <div className="p-1.5 bg-white/[0.03] border border-[#e4c587]/18">
              <span className="block font-mono text-[7.5px] text-slate-400 uppercase">{es ? 'Latitud actual' : 'Target lat'}</span>
              <strong className="text-[#e4c587]">{activeItem.targetLat.toFixed(1)}°</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

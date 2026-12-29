import { AtlasInstruments } from '../spatial/AtlasInstruments';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ArrowLeft, ArrowUpRight, Compass, Crown, Landmark, Palette, Pause, Play, Ship, Volume2, VolumeX, X } from 'lucide-react';
import type { AppSettings, ArchiveWork, WorkItem } from '@/types/harq';
import {
  formatTimelineYear,
  getSynchronizedSlice,
  TIMELINE_PRESETS,
} from '@/data/livingTimeline';
import { loadClippedWorldEra } from '@/geo/clippedEmpires';
import { loadSpainConquistadores, type ConqDataset } from '@/data/explorersData';
import { LivingLoadingScreen } from '@/components/ui/LivingLoadingScreen';
import { getLoadingConfig } from '@/data/loadingScreens';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import { GlobeThreeOverlay, inferMonumentKind, type OverlayMonumentInput } from '@/three/globe3d/GlobeThreeOverlay';
import { computeRouteStats, voyageLines } from '@/data/voyage';
import { voiceGuide } from '@/utils/voiceGuide';
import './livingTimeline.css';
import './voyageHud.css';
import { historicalStyle, paintCoast, duration, glide } from '@/geo/voyageAtlas';

interface LivingTimelineScreenProps {
  settings: AppSettings;
  suspended: boolean;
  onBack: () => void;
  onOpenRecord: (work: ArchiveWork) => void;
}

const MIN_Y = -3000;
const MAX_Y = 2026;
// Slower, cinematic history pacing so empires & architecture unfold smoothly
const SPEEDS = [1,4,16] as const;

export const LivingTimelineScreen: React.FC<LivingTimelineScreenProps> = ({
  settings,
  suspended,
  onBack,
  onOpenRecord,
}) => {
  const es = settings.lang === 'es';
  const [year, setYear] = useState<number>(117);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [conqData, setConqData] = useState<ConqDataset | null>(null);
  const [pickedWork, setPickedWork] = useState<WorkItem | null>(null);
  const [showLoader, setShowLoader] = useState(true);
  const [deckExpanded, setDeckExpanded] = useState(()=>window.innerWidth>1000);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareYear, setCompareYear] = useState<number>(1521);
  const [voiceOn, setVoiceOn] = useState(false);

  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const overlay3dRef = useRef<GlobeThreeOverlay | null>(null);
  const lastSnapIdRef = useRef<string>('');
  const syncDataRef = useRef<() => void>(() => {});
  const sliceRef = useRef<ReturnType<typeof getSynchronizedSlice> | null>(null);

  const speed = SPEEDS[speedIdx];
  const routes = useMemo(()=>conqData?.routes.map(computeRouteStats) ?? [],[conqData]);

  useEffect(()=>{
    if (showLoader || suspended) return;
    const shortcut=(e:KeyboardEvent)=>{
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || (e.target as HTMLElement)?.closest('button,input,textarea,select,[contenteditable],canvas')) return;
      if (e.key===' ') {
        e.preventDefault();
        if (!playing && year>=MAX_Y) setYear(MIN_Y);
        setPlaying(!playing);
      } else if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
        e.preventDefault();
        setPlaying(false);
        setYear(y=>Math.max(MIN_Y,Math.min(MAX_Y,y+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?10:1))));
      }
    };
    window.addEventListener('keydown',shortcut);
    return ()=>window.removeEventListener('keydown',shortcut);
  },[showLoader,suspended,playing,year]);

  useEffect(()=>{
    if (!pickedWork) return;
    mapRef.current?.flyTo({center:[pickedWork.lng,pickedWork.lat],zoom:4.6,easing:glide,duration:duration(1000)});
    setPlaying(false);
  },[pickedWork]);
  const slice = useMemo(
    () => getSynchronizedSlice(year, conqData?.routes ?? []),
    [year, conqData],
  );
  const compareSlice = useMemo(
    () => (compareOpen ? getSynchronizedSlice(compareYear, conqData?.routes ?? []) : null),
    [compareOpen, compareYear, conqData],
  );
  sliceRef.current = slice;

  useEffect(() => {
    void loadSpainConquistadores().then((d) => setConqData(d));
  }, []);

  // Gentle, unhurried historical progression timer (620ms tick)
  useEffect(() => {
    if (!playing || suspended || showLoader) return;
    const id = window.setInterval(() => {
      setYear((prev) => {
        const baseStep = prev < -500 ? 32 : prev < 1400 ? 14 : 4;
        const next = prev + Math.max(1, Math.round(baseStep * speed));
        if (next >= MAX_Y) {
          setPlaying(false);
          return MAX_Y;
        }
        return next;
      });
    }, 620);
    return () => window.clearInterval(id);
  }, [playing, speed, suspended, showLoader]);

  useEffect(() => {
    if (showLoader) return;
    if (year <= -500) ambientAudio.setScene('era-antiquity');
    else if (year <= 476) ambientAudio.setScene('era-classical');
    else if (year <= 1800) ambientAudio.setScene('era-medieval');
    else if (year <= 1970) ambientAudio.setScene('era-modern');
    else ambientAudio.setScene('era-contemporary');
  }, [year, showLoader]);

  // Mount TRUE 3D GLOBE with cosmic atmosphere & physical relief (real deserts visible!)
  useEffect(() => {
    if (!mapHostRef.current) return;
    const map = new maplibregl.Map({
      container: mapHostRef.current,
      style: historicalStyle(),
      center: [16, 28],
      zoom: 2.35,
      pitch: 22,
      bearing: 0,
      minZoom: 1.3,
      maxZoom: 8.5,
      attributionControl: false,
      canvasContextAttributes: { antialias: true },
    });
    mapRef.current = map;
    overlay3dRef.current = new GlobeThreeOverlay(map);

    map.on('load', () => {
      paintCoast(map);
      try {
        map.setSky({
          'sky-color': '#050d1d',
          'horizon-color': '#1a3b64',
          'atmosphere-blend': 0.65,
        } as Parameters<maplibregl.Map['setSky']>[0]);
      } catch { /* ignore older sky fallback */ }

      map.addSource('lt-empires', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('lt-empire-labels', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('lt-works', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('lt-conq', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });

      // Smooth feathered uncertainty zones (zero hard rectangle boxes)
      map.addLayer({
        id: 'lt-emp-glow',
        type: 'line',
        source: 'lt-empires',
        paint: { 'line-color': ['get', 'border'], 'line-width': 9, 'line-blur': 8, 'line-opacity': 0.34 },
      });
      map.addLayer({
        id: 'lt-emp-fill',
        type: 'fill',
        source: 'lt-empires',
        paint: { 'fill-color': ['get', 'fill'], 'fill-opacity': 0.32 },
      });
      map.addLayer({
        id: 'lt-emp-line',
        type: 'line',
        source: 'lt-empires',
        paint: { 'line-color': ['get', 'border'], 'line-width': 1.4, 'line-dasharray': [3, 2], 'line-opacity': 0.78 },
      });

      // Clean non-overlapping Empire Labels
      map.addLayer({
        id: 'lt-emp-lbl',
        type: 'symbol',
        source: 'lt-empire-labels',
        layout: {
          'text-field': ['get', 'name'],
          'text-size': 12,
          'text-letter-spacing': 0.14,
          'text-transform': 'uppercase',
          'text-max-width': 10,
          'text-allow-overlap': false,
        },
        paint: {
          'text-color': '#fff4da',
          'text-halo-color': 'rgba(4, 9, 18, 0.92)',
          'text-halo-width': 1.8,
        },
      });

      // Synchronized Conquistadores corridors
      map.addLayer({
        id: 'lt-conq-glow',
        type: 'line',
        source: 'lt-conq',
        paint: { 'line-color': '#f4cf7c', 'line-width': 4.5, 'line-blur': 3, 'line-opacity': 0.25 },
      });
      map.addLayer({
        id: 'lt-conq-line',
        type: 'line',
        source: 'lt-conq',
        paint: { 'line-color': '#ffe7a6', 'line-width': 1.8, 'line-dasharray': [2.5, 2], 'line-opacity': 0.85 },
      });

      // Built works luminous beacons + clean non-overlapping city/work labels
      map.addLayer({
        id: 'lt-works-halo',
        type: 'circle',
        source: 'lt-works',
        paint: {
          'circle-radius': ['case', ['==', ['get', 'recent'], 1], 11, 6.5],
          'circle-color': ['case', ['==', ['get', 'recent'], 1], '#ffe4a0', '#8ccaff'],
          'circle-opacity': 0.26,
          'circle-blur': 0.8,
        },
      });
      map.addLayer({
        id: 'lt-works-dot',
        type: 'circle',
        source: 'lt-works',
        paint: {
          'circle-radius': ['case', ['==', ['get', 'recent'], 1], 5.5, 3.6],
          'circle-color': ['case', ['==', ['get', 'recent'], 1], '#fff4cc', '#e4c587'],
          'circle-stroke-width': 1.2,
          'circle-stroke-color': '#0b1220',
          'circle-opacity': 0.95,
        },
      });
      map.addLayer({
        id: 'lt-works-lbl',
        type: 'symbol',
        source: 'lt-works',
        filter: ['==', ['get', 'recent'], 1],
        minzoom: 2.2,
        layout: {
          'text-field': ['get', 'city'],
          'text-size': 9.5,
          'text-offset': [0, 1.25],
          'text-allow-overlap': false,
        },
        paint: {
          'text-color': '#dbe9ff',
          'text-halo-color': 'rgba(4, 9, 18, 0.92)',
          'text-halo-width': 1.5,
        },
      });

      map.on('click', 'lt-works-dot', (e) => {
        const id = e.features?.[0]?.properties?.id;
        const found = sliceRef.current?.builtWorks.find((w) => w.id === id);
        if (found) setPickedWork(found);
      });

      syncDataRef.current();
    });

    return () => {
      voiceGuide.stop();
      overlay3dRef.current?.dispose();
      overlay3dRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pushLayersNow = useCallback(() => {
    const map = mapRef.current;
    if (!map || !map.getSource('lt-works')) return;

    const worksSrc = map.getSource('lt-works') as maplibregl.GeoJSONSource | undefined;
    if (worksSrc) {
      const recentCutoff = year - (year < -500 ? 400 : year < 1500 ? 120 : 40);
      worksSrc.setData({
        type: 'FeatureCollection',
        features: slice.builtWorks.map((w) => ({
          type: 'Feature',
          properties: {
            id: w.id,
            title: t(w.title, settings.lang),
            city: t(w.city, settings.lang).split('/')[0].trim(),
            recent: w.yearSort >= recentCutoff ? 1 : 0,
          },
          geometry: { type: 'Point', coordinates: [w.lng, w.lat] },
        })),
      });
    }

    const conqSrc = map.getSource('lt-conq') as maplibregl.GeoJSONSource | undefined;
    if (conqSrc && conqData) {
      if (year >= 1492 && year <= 1830) {
        conqSrc.setData({type:'FeatureCollection', features:routes.flatMap(route=>voyageLines(route,1,year).features)});
      } else {
        conqSrc.setData({ type: 'FeatureCollection', features: [] });
      }
    }

    // Update non-overlapping empire name labels cleanly from snapshot metadata
    const lblSrc = map.getSource('lt-empire-labels') as maplibregl.GeoJSONSource | undefined;
    if (lblSrc) {
      lblSrc.setData({
        type: 'FeatureCollection',
        features: (slice.snapshot.realms ?? []).map((r) => ({
          type: 'Feature',
          properties: { name: t(r.name, settings.lang) },
          geometry: { type: 'Point', coordinates: [r.labelLng, r.labelLat] },
        })),
      });
    }

    // Push TRUE 3D pop-up miniature monuments & active expedition vessels into Three.js overlay!
    const o3 = overlay3dRef.current;
    if (o3) {
      const miniList: OverlayMonumentInput[] = [];
      for (const w of slice.builtWorks) {
        if (miniList.length >= 22) break;
        const k = inferMonumentKind(`${w.id} ${t(w.title, settings.lang)}`);
        if (k) miniList.push({ id: w.id, lng: w.lng, lat: w.lat, kind: k, accent: '#e6c484', scale: 1.02 });
      }
      o3.setMonuments(miniList);
      if (year >= 1492 && year <= 1830 && slice.activeRoutes.length > 0) {
        const units = slice.activeRoutes.slice(0, 6).flatMap((r, idx) => {
          const pts = r.waypoints.filter((wp) => Array.isArray(wp.coordinates) && wp.coordinates.length === 2);
          if (pts.length === 0) return [];
          const pick = pts[Math.min(pts.length - 1, Math.floor(pts.length * 0.55))];
          const [lng, lat] = pick.coordinates as [number, number];
          return [{
            id: `lt-ship-${r.id}-${idx}`,
            kind: (r.type === 'terrestre' ? 'tercio' : 'galleon') as 'tercio' | 'galleon',
            lng,
            lat,
            scale: 1.05,
            accent: '#e6c484',
          }];
        });
        o3.setUnits(units);
      } else {
        o3.setUnits([]);
      }
    }

    if (lastSnapIdRef.current !== slice.snapshot.id) {
      lastSnapIdRef.current = slice.snapshot.id;
      const empSrc = map.getSource('lt-empires') as maplibregl.GeoJSONSource | undefined;
      if (slice.snapshot.id === 'present') {
        empSrc?.setData({ type: 'FeatureCollection', features: [] });
      } else {
        void loadClippedWorldEra(slice.snapshot.id).then((fc) => {
          if (lastSnapIdRef.current === slice.snapshot.id) {
            (mapRef.current?.getSource('lt-empires') as maplibregl.GeoJSONSource | undefined)?.setData(fc);
          }
        });
      }
    }
  }, [year, slice, conqData, routes, settings.lang]);

  useEffect(() => {
    syncDataRef.current = pushLayersNow;
    pushLayersNow();
  }, [pushLayersNow]);

  const pct = Math.max(0, Math.min(100, ((year - MIN_Y) / (MAX_Y - MIN_Y)) * 100));

  return (
    <div className="hq-lt2-shell" data-harq-living-timeline>
      <div ref={mapHostRef} className="hq-lt2-map" />

      {/* Top-Left Organic Glass Year & Era Telemetry Pet Palette */}
      <aside className="hq-lt2-year-pet">
        <div className="hq-lt2-rim" aria-hidden="true" />
        <div className="flex items-center justify-between gap-2 mb-1">
          <button type="button" className="hq-lt2-btn" onClick={onBack}>
            <ArrowLeft size={11} /> {es ? 'Volver' : 'Back'}
          </button>
          <div className="flex items-center gap-1.5">
            {voiceGuide.isSupported() && (
              <button
                type="button"
                className="hq-lt2-btn"
                title={es ? 'Narrador HARQ' : 'HARQ Voice Narrator'}
                onClick={() => {
                  if (voiceOn) {
                    voiceGuide.stop();
                    setVoiceOn(false);
                  } else {
                    const txt = `${formatTimelineYear(year, es)}. ${es ? slice.politics.labelEs : slice.politics.labelEn}. ${slice.builtWorks.length} ${es ? 'obras construidas en pie' : 'built works standing'}.`;
                    setVoiceOn(true);
                    voiceGuide.speak(txt, es ? 'es' : 'en');
                  }
                }}
              >
                {voiceOn ? <VolumeX size={11} /> : <Volume2 size={11} />}
              </button>
            )}
            <span className="hq-lt2-kicker" style={{ whiteSpace: 'nowrap' }}>
              <Compass size={11} /> {es ? 'TIEMPO 3D' : '3D TIME'}
            </span>
          </div>
        </div>
        <div className="hq-lt2-year" data-lt-year-display>{formatTimelineYear(year, es)}</div>
        <div className="hq-lt2-era">{es ? slice.politics.labelEs : slice.politics.labelEn}</div>
        <p className="hq-lt2-note">{es ? slice.politics.uncertaintyNoteEs : slice.politics.uncertaintyNoteEn}</p>
        <div className="hq-lt2-stats">
          <span><strong>{slice.builtWorks.length}</strong> {es ? 'obras' : 'works'}</span>
          <span><strong>{slice.harteItems.length}</strong> HARTE</span>
          <span><strong>{slice.activeRoutes.length}</strong> {es ? 'rutas' : 'routes'}</span>
        </div>
      </aside>

      {/* Work Inspector Pet Palette */}
      {pickedWork && (
        <aside className="hq-lt2-work-pet">
          <div className="hq-lt2-rim" aria-hidden="true" />
          <div className="relative h-32 overflow-hidden bg-black">
            <img src={pickedWork.image} alt={t(pickedWork.title, settings.lang)} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060c16] via-transparent to-transparent" />
            <button
              type="button"
              onClick={() => setPickedWork(null)}
              className="hq-lt2-close"
              aria-label={es ? 'Cerrar' : 'Close'}
            >
              <X size={12} />
            </button>
          </div>
          <div className="p-3 space-y-2">
            <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#8ccaff]">
              {t(pickedWork.city, settings.lang)} · {t(pickedWork.dateLabel, settings.lang)}
            </div>
            <h3 className="font-serif text-[16px] text-[#fff6e0] leading-tight m-0">{t(pickedWork.title, settings.lang)}</h3>
            <button type="button" onClick={() => onOpenRecord(pickedWork)} className="hq-lt2-cta w-full">
              {es ? 'Abrir ficha completa' : 'Open monograph'} <ArrowUpRight size={12} />
            </button>
          </div>
        </aside>
      )}

      {/* Optional A/B Dual-Year Comparative Panel */}
      {compareOpen && compareSlice && (
        <aside
          data-lt-ab-comparator
          className="hq-cad-frame"
          style={{
            position: 'fixed',
            top: 70,
            right: 16,
            width: 'min(336px, calc(100vw - 32px))',
            padding: '12px 14px',
            zIndex: 28,
            color: '#eae3d2',
          }}
        >
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[rgba(235,228,214,0.14)]">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#c48a5a]">
              {es ? 'Comparador A / B' : 'A / B Comparator'}
            </span>
            <button type="button" className="hq-lt2-btn" onClick={() => setCompareOpen(false)} aria-label={es ? 'Cerrar comparador' : 'Close comparator'}>
              <X size={11} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-[11px]">
            <div className="p-2 bg-black/35 border border-[rgba(235,228,214,0.12)]">
              <div className="font-mono text-[8.5px] uppercase text-[#c48a5a]">A · {formatTimelineYear(year, es)}</div>
              <div className="font-serif text-[13px] mt-0.5 leading-tight">{es ? slice.politics.labelEs : slice.politics.labelEn}</div>
              <div className="font-mono text-[9.5px] text-slate-300 mt-1.5 space-y-0.5">
                <div>{slice.builtWorks.length} {es ? 'obras' : 'works'}</div>
                <div>{slice.harteItems.length} HARTE · {slice.activeRoutes.length} {es ? 'rutas' : 'routes'}</div>
              </div>
            </div>
            <div className="p-2 bg-black/35 border border-[rgba(196,138,90,0.34)]">
              <div className="font-mono text-[8.5px] uppercase text-[#8ccaff]">B · {formatTimelineYear(compareYear, es)}</div>
              <div className="font-serif text-[13px] mt-0.5 leading-tight">{es ? compareSlice.politics.labelEs : compareSlice.politics.labelEn}</div>
              <div className="font-mono text-[9.5px] text-slate-300 mt-1.5 space-y-0.5">
                <div>{compareSlice.builtWorks.length} {es ? 'obras' : 'works'}</div>
                <div>{compareSlice.harteItems.length} HARTE · {compareSlice.activeRoutes.length} {es ? 'rutas' : 'routes'}</div>
              </div>
            </div>
          </div>
          <div className="font-mono text-[9.5px] text-[#eae3d2] mt-2 px-1">
            Δ {es ? 'obras acumuladas' : 'works delta'}:{' '}
            <strong style={{ color: '#c48a5a' }}>
              {compareSlice.builtWorks.length - slice.builtWorks.length >= 0 ? '+' : ''}
              {compareSlice.builtWorks.length - slice.builtWorks.length}
            </strong>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {[117, 929, 1492, 1521, 1929, 2026].map((yr) => (
              <button
                key={yr}
                type="button"
                className={`hq-lt2-btn ${compareYear === yr ? 'is-active' : ''}`}
                style={{ padding: '2px 6px', fontSize: 9 }}
                onClick={() => setCompareYear(yr)}
              >
                {yr}
              </button>
            ))}
          </div>
          <input
            type="range"
            min={MIN_Y}
            max={MAX_Y}
            step={1}
            value={compareYear}
            onChange={(e) => setCompareYear(Number(e.target.value))}
            aria-label={es ? 'Año B comparativo' : 'Comparison year B'}
            className="w-full accent-[#c48a5a] mt-2"
          />
          <button
            type="button"
            className="hq-lt2-cta w-full mt-2"
            onClick={() => {
              const prev = year;
              setYear(compareYear);
              setCompareYear(prev);
            }}
          >
            {es ? 'Intercambiar A ↔ B' : 'Swap A ↔ B'}
          </button>
        </aside>
      )}

      {/* Bottom Floating Organic Comparative Deck + Scrubber */}
      <div className="hq-lt2-dock">
        {deckExpanded && (
          <div className="hq-lt2-deck">
            <div className="hq-lt2-col">
              <div className="hq-lt2-col-hd">
                <span className="inline-flex items-center gap-1.5"><Crown size={12} /> {es ? 'Política e Imperios' : 'Politics & Empires'}</span>
              </div>
              <p className="hq-lt2-col-p">{es ? slice.politics.polityNoteEs : slice.politics.polityNoteEn}</p>
            </div>

            <div className="hq-lt2-col">
              <div className="hq-lt2-col-hd">
                <span className="inline-flex items-center gap-1.5"><Landmark size={12} /> {es ? 'Arquitectura' : 'Architecture'}</span>
                <em>{slice.contemporaryWorks.length}</em>
              </div>
              {slice.contemporaryWorks.length === 0 ? (
                <span className="hq-lt2-empty">{es ? 'Sin hitos cercanos' : 'No nearby milestones'}</span>
              ) : (
                slice.contemporaryWorks.slice(0, 4).map((w) => (
                  <button key={w.id} type="button" className="hq-lt2-item" onClick={() => setPickedWork(w)}>
                    <span className="truncate">{t(w.title, settings.lang)}</span>
                    <small>{w.yearSort < 0 ? `${Math.abs(w.yearSort)} a.C.` : w.yearSort}</small>
                  </button>
                ))
              )}
            </div>

            <div className="hq-lt2-col">
              <div className="hq-lt2-col-hd">
                <span className="inline-flex items-center gap-1.5"><Palette size={12} /> {es ? 'Arte · HARTE' : 'Art · HARTE'}</span>
                <em>{slice.harteItems.length}</em>
              </div>
              {slice.harteItems.length === 0 ? (
                <span className="hq-lt2-empty">{es ? 'Sin piezas en ventana' : 'No artworks in window'}</span>
              ) : (
                slice.harteItems.slice(0, 4).map((h) => (
                  <div key={h.id} className="hq-lt2-item is-static">
                    <span className="truncate">{es ? h.nombreEs : h.nombreEn}</span>
                    <small>{h.fechas.texto.slice(0, 11)}</small>
                  </div>
                ))
              )}
            </div>

            <div className="hq-lt2-col">
              <div className="hq-lt2-col-hd">
                <span className="inline-flex items-center gap-1.5"><Ship size={12} /> {es ? 'Expediciones' : 'Expeditions'}</span>
                <em>{slice.activeRoutes.length}</em>
              </div>
              {slice.activeRoutes.length === 0 ? (
                <span className="hq-lt2-empty">{es ? 'Activas 1492–1700' : 'Active 1492–1700'}</span>
              ) : (
                slice.activeRoutes.slice(0, 4).map((r) => (
                  <div key={r.id} className="hq-lt2-item is-static">
                    <span className="truncate">{r.title}</span>
                    <small>{r.dates.slice(0, 4)}</small>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <div className="hq-lt2-bar">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className={`hq-lt2-btn ${playing ? 'is-active' : ''}`}
                onClick={() => {
                  if (!playing && year >= MAX_Y) setYear(MIN_Y);
                  setPlaying((v) => !v);
                }}
              >
                {playing ? <Pause size={11} /> : <Play size={11} />}
                {playing ? (es ? 'Pausa' : 'Pause') : (es ? 'Play' : 'Play')}
              </button>
              {!suspended&&<AtlasInstruments es={es} camera={()=>mapRef.current} time={{year,min:MIN_Y,max:MAX_Y,change:y=>{setPlaying(false);setYear(y)}}}/>}
              <div className="voyage-speeds">
                {[0,...SPEEDS].map((rate,i)=><button type="button" key={rate}
                  aria-pressed={(playing?speed:0)===rate} onClick={()=>{
                    if (i) {
                      if (year>=MAX_Y) setYear(MIN_Y);
                      setSpeedIdx(i-1);
                    }
                    setPlaying(i>0);
                  }}>{rate}×</button>)}
              </div>
              <button
                type="button"
                className="hq-lt2-btn"
                onClick={() => setDeckExpanded((v) => !v)}
              >
                {deckExpanded ? (es ? 'Ocultar fichas' : 'Hide deck') : (es ? 'Comparativa' : 'Deck')}
              </button>
              <button
                type="button"
                data-lt-toggle-ab
                className={`hq-lt2-btn ${compareOpen ? 'is-active' : ''}`}
                onClick={() => setCompareOpen((v) => !v)}
              >
                {es ? 'Comparar A/B' : 'Compare A/B'}
              </button>
            </div>

            <div className="hq-lt2-presets">
              {TIMELINE_PRESETS.map((p) => (
                <button
                  key={p.year}
                  type="button"
                  data-lt-preset={p.year}
                  className={`hq-lt2-btn ${Math.abs(year - p.year) < 5 ? 'is-active' : ''}`}
                  onClick={() => {
                    setPlaying(false);
                    setYear(p.year);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="hq-lt2-track">
            <div className="hq-lt2-fill" style={{ width: `${pct}%` }} />
            <i className="hq-lt2-diamond" style={{ left: `${pct}%` }} aria-hidden="true" />
            <input
              type="range"
              min={MIN_Y}
              max={MAX_Y}
              step={1}
              value={year}
              onChange={(e) => {
                setPlaying(false);
                setYear(Number(e.target.value));
              }}
              aria-label={es ? 'Año en la línea de tiempo viva' : 'Living timeline year'}
              className="hq-lt2-range"
            />
          </div>
        </div>
      </div>

      {/* Living Cinematic Loading Screen on initial entry (skippable) */}
      {showLoader && (
        <LivingLoadingScreen
          config={getLoadingConfig('timeline')}
          lang={settings.lang}
          onComplete={() => setShowLoader(false)}
        />
      )}
    </div>
  );
};

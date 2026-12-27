import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileDown,
  MapPin,
  Pause,
  Play,
  Route,
  Ship,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppSettings, ArchiveWork } from '@/types/harq';
import { WORKS } from '@/data/catalog';
import { HARQ_WORLDS, type HarqWorldSlug } from '@/data/harqWorlds';
import { loadClippedWorld } from '@/geo/clippedEmpires';
import { buildConqGeoJSON, loadSpainConquistadores, parseStartYear, type ConqDataset, type ConqRoute } from '@/data/explorersData';
import { buildSeaSafeTrack, computeTrackDistanceKm, FLEET_METADATA } from '@/data/conqMaritimeFixes';
import { sampleRouteAt } from '@/data/tacticalInvasions';
import { GlobeThreeOverlay, inferMonumentKind, type OverlayMonumentInput } from '@/three/globe3d/GlobeThreeOverlay';
import { voiceGuide } from '@/utils/voiceGuide';
import { exportExpeditionDossierPdf } from '@/utils/exportDossierPdf';
import { LivingLoadingScreen } from '@/components/ui/LivingLoadingScreen';
import { MagicMouseHint } from '@/components/ui/MagicMouseHint';
import { OrbitalSpaceBackdrop, type OrbitalCameraState } from '@/components/ui/OrbitalSpaceBackdrop';
import { getLoadingConfig } from '@/data/loadingScreens';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import './worlds.css';

interface WorldsScreenProps {
  settings: AppSettings;
  initialWorldId?: HarqWorldSlug;
  onBack: () => void;
  onOpenRecord: (work: ArchiveWork) => void;
}

const WORLD_LOADERS: Record<HarqWorldSlug, string> = {
  'mundo-antiguo': 'grecia',
  mediterraneo: 'portugal',
  'nuevo-mundo': 'espana',
  'al-andalus-magreb': 'marruecos',
  'europa-moderna': 'francia',
};

/** Exact spherical great-circle Haversine distance in kilometers. */
function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[1] - a[1]) * Math.PI) / 180;
  const dLng = ((b[0] - a[0]) * Math.PI) / 180;
  const lat1 = (a[1] * Math.PI) / 180;
  const lat2 = (b[1] * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

function computeRouteStats(route: ConqRoute) {
  const validWps = route.waypoints.filter(
    (w): w is typeof w & { coordinates: [number, number] } =>
      Array.isArray(w.coordinates) && w.coordinates.length === 2,
  );
  const rawPts = validWps.map((w) => w.coordinates);
  const isMar = /mar|global/i.test(route.type);
  const seaTrack = buildSeaSafeTrack(rawPts, isMar);
  const totalKm = computeTrackDistanceKm(seaTrack);
  const legKm: number[] = [];
  for (let i = 0; i < validWps.length; i++) {
    if (i === 0) {
      legKm.push(0);
    } else {
      legKm.push(computeTrackDistanceKm(buildSeaSafeTrack([validWps[i - 1].coordinates, validWps[i].coordinates], isMar)));
    }
  }
  const hasPartial = validWps.length < route.waypoints.length;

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
  return {
    totalKm: Math.round(totalKm),
    legKm,
    validWps,
    seaTrack,
    isMar,
    hasPartial,
    durationLabel,
  };
}

function classifyMode(typeStr: string): 'maritima' | 'terrestre' | 'mixta' {
  const s = typeStr.toLowerCase();
  if (s.includes('mixt')) return 'mixta';
  if (s.includes('mar')) return 'maritima';
  return 'terrestre';
}

export const WorldsScreen: React.FC<WorldsScreenProps> = ({
  settings,
  initialWorldId,
  onBack,
  onOpenRecord,
}) => {
  const es = settings.lang === 'es';
  const [selectedSlug, setSelectedSlug] = useState<HarqWorldSlug | null>(initialWorldId ?? null);
  const [loadingSlug, setLoadingSlug] = useState<HarqWorldSlug | null>(initialWorldId ?? null);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [conqData, setConqData] = useState<ConqDataset | null>(null);
  const [activeConqId, setActiveConqId] = useState<string | null>(null);
  const [modeFilter, setModeFilter] = useState<'all' | 'maritima' | 'terrestre' | 'mixta'>('all');
  const [voyagePlaying, setVoyagePlaying] = useState(true);
  const [voyageSpeed, setVoyageSpeed] = useState<1 | 2 | 4>(1);
  const [voyageProgress, setVoyageProgress] = useState(0);
  const [followShip, setFollowShip] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);

  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const overlay3dRef = useRef<GlobeThreeOverlay | null>(null);
  const followShipRef = useRef(false);
  followShipRef.current = followShip;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const dragStartXRef = useRef<number | null>(null);
  const wheelLockRef = useRef<number>(0);
  const orbitalCamRef = useRef<OrbitalCameraState>({ lng: -40, lat: 20, zoom: 2.2, bearing: 0, pitch: 24 });

  // Keyboard navigation in gallery carousel or conquistadores carousel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selectedSlug) {
        if (e.key === 'ArrowLeft') setCarouselIdx((i) => (i - 1 + HARQ_WORLDS.length) % HARQ_WORLDS.length);
        if (e.key === 'ArrowRight') setCarouselIdx((i) => (i + 1) % HARQ_WORLDS.length);
      } else if (conqData && selectedSlug === 'nuevo-mundo') {
        const list = modeFilter === 'all' ? conqData.routes : conqData.routes.filter((r) => classifyMode(r.type) === modeFilter);
        if (!list.length) return;
        const idx = list.findIndex((r) => r.id === activeConqId);
        if (e.key === 'ArrowLeft') setActiveConqId(list[(idx - 1 + list.length) % list.length].id);
        if (e.key === 'ArrowRight') setActiveConqId(list[(idx + 1) % list.length].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedSlug, conqData, modeFilter, activeConqId]);

  const world = useMemo(
    () => HARQ_WORLDS.find((w) => w.id === selectedSlug) ?? null,
    [selectedSlug],
  );
  const chapter = world ? (world.chapters[chapterIdx] ?? world.chapters[0]) : null;
  const worksMap = useMemo(() => new Map(WORKS.map((w) => [w.id, w])), []);

  useEffect(() => {
    if (world?.hasConquistadores && !conqData) {
      void loadSpainConquistadores().then((d) => {
        setConqData(d);
        if (d?.routes[0]) setActiveConqId(d.routes[0].id);
      });
    }
  }, [world, conqData]);

  useEffect(() => {
    if (world && !loadingSlug) ambientAudio.setScene(world.audioScene);
  }, [world, loadingSlug]);

  const filteredRoutes = useMemo(() => {
    if (!conqData) return [];
    if (modeFilter === 'all') return conqData.routes;
    return conqData.routes.filter((r) => classifyMode(r.type) === modeFilter);
  }, [conqData, modeFilter]);

  const routeStatsMap = useMemo(() => {
    const m = new Map<string, ReturnType<typeof computeRouteStats>>();
    for (const r of conqData?.routes ?? []) m.set(r.id, computeRouteStats(r));
    return m;
  }, [conqData]);

  const activeConq = useMemo(
    () => conqData?.routes.find((r) => r.id === activeConqId) ?? null,
    [conqData, activeConqId],
  );
  const activeStats = activeConq ? (routeStatsMap.get(activeConq.id) ?? null) : null;

  // Scroll selected expedition card into view inside the bottom organic carousel
  useEffect(() => {
    if (!activeConqId || !trackRef.current) return;
    const node = trackRef.current.querySelector<HTMLElement>(`[data-conq-card="${activeConqId}"]`);
    node?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [activeConqId]);

  // Mount TRUE 3D GLOBE with atmospheric sky
  useEffect(() => {
    if (!world || !chapter || !mapHostRef.current) return;
    const map = new maplibregl.Map({
      container: mapHostRef.current,
      style: {
        version: 8,
        projection: { type: 'globe' },
        sources: {
          phys: {
            type: 'raster',
            tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}'],
            tileSize: 256,
            maxzoom: 8,
          },
        },
        layers: [
          { id: 'bg', type: 'background', paint: { 'background-color': 'rgba(3,8,18,0)' } },
          {
            id: 'phys-l',
            type: 'raster',
            source: 'phys',
            paint: { 'raster-saturation': -0.32, 'raster-brightness-max': 0.64, 'raster-contrast': 0.24 },
          },
        ],
      },
      center: [chapter.camera.lng, chapter.camera.lat],
      zoom: chapter.camera.zoom,
      pitch: chapter.camera.pitch,
      bearing: chapter.camera.bearing,
      attributionControl: false,
      canvasContextAttributes: { antialias: true },
    });
    mapRef.current = map;
    overlay3dRef.current = new GlobeThreeOverlay(map);
    map.on('dragstart', () => setFollowShip(false));

    map.on('move', () => {
      const c = map.getCenter();
      orbitalCamRef.current = { lng: c.lng, lat: c.lat, zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() };
    });
    map.on('moveend', () => {
      const c = map.getCenter();
      orbitalCamRef.current = { lng: c.lng, lat: c.lat, zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() };
    });

    map.on('load', () => {
      try {
        map.setSky({
          'sky-color': '#040a17',
          'horizon-color': '#1d4475',
          'atmosphere-blend': 0.68,
        } as Parameters<maplibregl.Map['setSky']>[0]);
      } catch { /* ignore */ }

      map.addSource('wd-emp', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'wd-emp-glow', type: 'line', source: 'wd-emp', paint: { 'line-color': ['get', 'border'], 'line-width': 8, 'line-blur': 7, 'line-opacity': 0.36 } });
      map.addLayer({ id: 'wd-emp-fill', type: 'fill', source: 'wd-emp', paint: { 'fill-color': ['get', 'fill'], 'fill-opacity': 0.34 } });
      map.addLayer({ id: 'wd-emp-line', type: 'line', source: 'wd-emp', paint: { 'line-color': ['get', 'border'], 'line-width': 1.8 } });

      // Planned full route (ultra-subtle hairline under 3D curved arc ribbon)
      map.addSource('wd-conq', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'wd-conq-glow', type: 'line', source: 'wd-conq', paint: { 'line-color': '#c48a5a', 'line-width': 3, 'line-blur': 4, 'line-opacity': 0.12 } });
      map.addLayer({ id: 'wd-conq-line', type: 'line', source: 'wd-conq', paint: { 'line-color': 'rgba(235,228,214,0.16)', 'line-width': 1.0 } });

      // Live subtle surface wake shadow beneath the 3D arc
      map.addSource('wd-conq-trail', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'wd-conq-trail-glow', type: 'line', source: 'wd-conq-trail', paint: { 'line-color': '#c48a5a', 'line-width': 5, 'line-blur': 5, 'line-opacity': 0.22 } });
      map.addLayer({ id: 'wd-conq-trail-core', type: 'line', source: 'wd-conq-trail', paint: { 'line-color': 'rgba(255,243,200,0.42)', 'line-width': 1.5 } });
    });

    return () => {
      voiceGuide.stop();
      overlay3dRef.current?.dispose();
      overlay3dRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world?.id]);

  // Sync camera framing, pulsing port beacons, empire polygons & smooth animated voyage wake trail
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !world || !chapter) return;

    const markers: maplibregl.Marker[] = [];
    const miniMonuments: OverlayMonumentInput[] = [];
    for (const wid of chapter.workIds) {
      const w = worksMap.get(wid);
      if (!w || w.lat === null || w.lng === null) continue;
      const miniKind = inferMonumentKind(`${w.id} ${t(w.title, settings.lang)}`);
      if (miniKind) {
        miniMonuments.push({ id: w.id, lng: w.lng, lat: w.lat, kind: miniKind, accent: world.accent, scale: 0.95 });
      }
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'hq-wd2-pin';
      el.style.borderColor = world.accent;
      el.textContent = t(w.title, settings.lang).split('(')[0].trim();
      el.onclick = () => onOpenRecord(w);
      markers.push(new maplibregl.Marker({ element: el, offset: [0, -8] }).setLngLat([w.lng, w.lat]).addTo(map));
    }
    overlay3dRef.current?.setMonuments(miniMonuments);

    // Pulsing origin / stop / destination beacons for active expedition
    if (chapter.showConquistadores && activeStats && activeStats.validWps.length > 0) {
      activeStats.validWps.forEach((wp, i) => {
        const isOrigin = i === 0;
        const isEnd = i === activeStats.validWps.length - 1;
        const el = document.createElement('button');
        el.type = 'button';
        el.className = `hq-wd3-wp ${isOrigin ? 'is-origin' : isEnd ? 'is-end' : ''}`;
        const dotSpan = document.createElement('span');
        dotSpan.className = 'hq-wd3-wp-dot';
        const lblSpan = document.createElement('span');
        lblSpan.className = 'hq-wd3-wp-lbl';
        lblSpan.textContent = wp.name_historic;
        el.append(dotSpan, lblSpan);
        el.onclick = () => map.flyTo({ center: wp.coordinates, zoom: Math.max(map.getZoom(), 4.8), duration: 950 });
        markers.push(new maplibregl.Marker({ element: el, anchor: 'left', offset: [-5, 0] }).setLngLat(wp.coordinates).addTo(map));
      });

      // Smoothly fit route — for global circumnavigations (>180° longitude span) frame Atlantic/Equator instead of Antarctica!
      if (activeStats.validWps.length >= 2) {
        const lngs = activeStats.validWps.map((wp) => wp.coordinates[0]);
        const spanLng = Math.max(...lngs) - Math.min(...lngs);
        if (spanLng > 180) {
          map.flyTo({ center: [-36, 12], zoom: 1.58, pitch: 18, bearing: 0, duration: 1150 });
        } else {
          const bounds = new maplibregl.LngLatBounds(activeStats.validWps[0].coordinates, activeStats.validWps[0].coordinates);
          activeStats.validWps.forEach((wp) => bounds.extend(wp.coordinates));
          map.fitBounds(bounds, {
            padding: { top: 96, bottom: 175, left: 325, right: 345 },
            maxZoom: 5.2,
            duration: 1150,
          });
        }
      }
    } else {
      map.flyTo({
        center: [chapter.camera.lng, chapter.camera.lat],
        zoom: chapter.camera.zoom,
        pitch: chapter.camera.pitch,
        bearing: chapter.camera.bearing,
        duration: 1150,
      });
    }

    const pushOverlays = () => {
      if (chapter.empireRef) {
        const ref = chapter.empireRef;
        void loadClippedWorld(ref.worldId).then((loaded) => {
          const ep = loaded?.[ref.epochId];
          if (ep && mapRef.current?.getSource('wd-emp')) {
            (mapRef.current.getSource('wd-emp') as maplibregl.GeoJSONSource).setData(ep.territories);
          }
        });
      } else {
        (map.getSource('wd-emp') as maplibregl.GeoJSONSource | undefined)?.setData({ type: 'FeatureCollection', features: [] });
      }

      if (chapter.showConquistadores && conqData && activeConq && activeStats) {
        const seaFeatures = activeStats.seaTrack.length >= 2
          ? {
              type: 'FeatureCollection' as const,
              features: [{ type: 'Feature' as const, properties: {}, geometry: { type: 'LineString' as const, coordinates: activeStats.seaTrack } }],
            }
          : buildConqGeoJSON([activeConq], 1825, activeConq.id).lines;
        (map.getSource('wd-conq') as maplibregl.GeoJSONSource | undefined)?.setData(seaFeatures);
      } else {
        (map.getSource('wd-conq') as maplibregl.GeoJSONSource | undefined)?.setData({ type: 'FeatureCollection', features: [] });
      }
    };

    if (map.isStyleLoaded()) pushOverlays();
    else map.once('load', pushOverlays);

    // Reset voyage playback to origin when switching expedition
    progressRef.current = 0;
    setVoyageProgress(0);

    return () => {
      markers.forEach((m) => m.remove());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world?.id, chapterIdx, conqData, activeConqId, settings.lang]);

  // Smooth 60 FPS TRUE 3D caravel/standard + elevated 3D glowing ocean arc + optional chase camera!
  useEffect(() => {
    const map = mapRef.current;
    const o3 = overlay3dRef.current;
    if (!map || !chapter?.showConquistadores || !activeStats || activeStats.validWps.length < 2) {
      o3?.setUnits([]);
      o3?.setArcs([]);
      o3?.setTradeWinds(false);
      return;
    }
    o3?.setTradeWinds(activeStats.isMar);
    const pts = activeStats.seaTrack;
    const isMar = activeStats.isMar;
    const routeId = activeConq?.id ?? 'active-voyage';

    let raf = 0;
    let last = performance.now();
    let uiTimer = 0;
    let camTimer = 0;

    const updateTrail = (p: number) => {
      const segs = Math.max(1, pts.length - 1);
      const scaled = p * segs;
      const whole = Math.min(segs - 1, Math.floor(scaled));
      const coords: [number, number][] = pts.slice(0, whole + 1);
      const head = sampleRouteAt(pts, p);
      const ahead = sampleRouteAt(pts, Math.min(1, p + 0.015));
      const headingDeg = (Math.atan2(ahead.lng - head.lng, ahead.lat - head.lat) * 180) / Math.PI;
      coords.push([head.lng, head.lat]);

      o3?.setUnits([{
        id: 'active-voyage',
        kind: isMar ? 'caravel' : 'legion',
        lng: head.lng,
        lat: head.lat,
        headingDeg,
        scale: isMar ? 1.25 : 1.0,
        accent: isMar ? '#d8a65a' : '#c44d3a',
      }]);
      o3?.setArcs([{
        id: routeId,
        coords: pts,
        progress: p,
        color: isMar ? '#d8a65a' : '#c44d3a',
        heightScale: isMar ? 34 : 15,
        isMaritime: isMar,
      }]);

      const src = map.getSource('wd-conq-trail') as maplibregl.GeoJSONSource | undefined;
      src?.setData({
        type: 'FeatureCollection',
        features: coords.length >= 2 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords } }] : [],
      });
      return head;
    };

    updateTrail(progressRef.current);

    const loop = (now: number) => {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      if (voyagePlaying) {
        progressRef.current = (progressRef.current + (dt * voyageSpeed) / 14) % 1;
        const head = updateTrail(progressRef.current);
        uiTimer += dt;
        camTimer += dt;
        if (uiTimer >= 0.14) {
          uiTimer = 0;
          setVoyageProgress(progressRef.current);
        }
        if (followShipRef.current && camTimer >= 0.24) {
          camTimer = 0;
          map.easeTo({
            center: [head.lng, head.lat],
            zoom: Math.max(map.getZoom(), isMar ? 3.2 : 4.2),
            pitch: 44,
            duration: 240,
            easing: (k) => k,
          });
        }
      }
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(raf);
      o3?.setUnits([]);
      o3?.setArcs([]);
      o3?.setTradeWinds(false);
    };
  }, [chapter?.showConquistadores, activeStats, activeConq?.id, voyagePlaying, voyageSpeed]);

  const enterWorld = (slug: HarqWorldSlug) => {
    setChapterIdx(0);
    setSelectedSlug(slug);
    setLoadingSlug(slug);
  };

  // ═══════════════════ WORLDS 3D CAROUSEL GALLERY ═══════════════════
  if (!world || !chapter) {
    const focused = HARQ_WORLDS[carouselIdx] ?? HARQ_WORLDS[0];
    return (
      <div className="hq-wd2-gallery" data-harq-worlds-gallery>
        <div className="hq-wd2-bg" aria-hidden="true">
          <img src={focused.heroImage} alt="" className="hq-wd2-bg-img" />
          <div className="hq-wd2-bg-aurora" />
        </div>

        <header className="hq-wd2-gal-top">
          <div>
            <div className="hq-wd2-kicker">HARQ · {es ? 'ATLAS POR CAPÍTULOS' : 'CHAPTERED WORLDS'}</div>
            <h1 className="hq-wd2-h1">{es ? 'Mundos HARQ' : 'HARQ Worlds'}</h1>
          </div>
          <button type="button" className="hq-wd2-btn" onClick={onBack}>
            <ArrowLeft size={12} /> {es ? 'Volver' : 'Back'}
          </button>
        </header>

        <div
          className="hq-wd2-carousel-stage"
          onWheel={(e) => {
            const now = Date.now();
            if (now - wheelLockRef.current < 260) return;
            const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            if (Math.abs(delta) < 12) return;
            wheelLockRef.current = now;
            setCarouselIdx((i) => (i + (delta > 0 ? 1 : -1) + HARQ_WORLDS.length) % HARQ_WORLDS.length);
          }}
          onPointerDown={(e) => { dragStartXRef.current = e.clientX; }}
          onPointerUp={(e) => {
            if (dragStartXRef.current === null) return;
            const dx = e.clientX - dragStartXRef.current;
            dragStartXRef.current = null;
            if (Math.abs(dx) > 48) setCarouselIdx((i) => (i + (dx < 0 ? 1 : -1) + HARQ_WORLDS.length) % HARQ_WORLDS.length);
          }}
        >
          <button
            type="button"
            className="hq-wd2-nav-arrow"
            aria-label={es ? 'Anterior' : 'Previous'}
            onClick={() => setCarouselIdx((i) => (i - 1 + HARQ_WORLDS.length) % HARQ_WORLDS.length)}
          >
            <ChevronLeft size={20} />
          </button>

          <div className="hq-wd2-orbit">
            {HARQ_WORLDS.map((w, idx) => {
              let delta = idx - carouselIdx;
              if (delta > HARQ_WORLDS.length / 2) delta -= HARQ_WORLDS.length;
              if (delta < -HARQ_WORLDS.length / 2) delta += HARQ_WORLDS.length;
              const isCenter = delta === 0;
              return (
                <button
                  key={w.id}
                  type="button"
                  data-world-card={w.id}
                  onClick={() => (isCenter ? enterWorld(w.id) : setCarouselIdx(idx))}
                  className={`hq-wd2-card ${isCenter ? 'is-center' : ''}`}
                  style={{
                    ['--wd-accent' as string]: w.accent,
                    transform: `translateX(${delta * 270}px) scale(${isCenter ? 1 : Math.max(0.76, 1 - Math.abs(delta) * 0.14)}) translateZ(${-Math.abs(delta) * 80}px)`,
                    zIndex: 10 - Math.abs(delta),
                    opacity: Math.abs(delta) > 2 ? 0 : isCenter ? 1 : 0.6,
                    filter: isCenter ? 'none' : 'grayscale(0.75) brightness(0.72)',
                  }}
                >
                  <img src={w.heroImage} alt={es ? w.titleEs : w.titleEn} className="hq-wd2-card-img" />
                  <div className="hq-wd2-card-scrim" />
                  <div className="hq-wd2-card-body">
                    <div className="hq-wd2-card-meta">
                      <span style={{ color: w.accent }}>{w.code}</span>
                      <span>{w.spanLabel}</span>
                    </div>
                    <h2>{es ? w.titleEs : w.titleEn}</h2>
                    <p>{es ? w.subtitleEs : w.subtitleEn}</p>
                    <div className="hq-wd2-card-foot">
                      <span>{w.chapters.length} {es ? 'capítulos' : 'chapters'}</span>
                      {w.hasConquistadores && <span className="text-[#f4cf7c]">{es ? '⛵ 27 rutas' : '⛵ 27 routes'}</span>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="hq-wd2-nav-arrow"
            aria-label={es ? 'Siguiente' : 'Next'}
            onClick={() => setCarouselIdx((i) => (i + 1) % HARQ_WORLDS.length)}
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="hq-wd2-gal-cta-row">
          <button type="button" className="hq-wd2-cta" onClick={() => enterWorld(focused.id)}>
            {es ? `Explorar ${focused.titleEs}` : `Explore ${focused.titleEn}`} <ArrowUpRight size={14} />
          </button>
          <div className="flex items-center gap-4">
            <div className="hq-wd2-dots">
              {HARQ_WORLDS.map((w, i) => (
                <button
                  key={w.id}
                  type="button"
                  aria-label={w.titleEs}
                  onClick={() => setCarouselIdx(i)}
                  className={i === carouselIdx ? 'is-active' : ''}
                />
              ))}
            </div>
            <MagicMouseHint mode="swipe" lang={settings.lang} />
          </div>
        </div>
      </div>
    );
  }

  const showConqDock = Boolean(world.hasConquistadores && conqData && chapter.showConquistadores);

  return (
    <div
      className="hq-wd2-shell"
      data-harq-world-active={world.id}
      style={{ ['--wd-accent' as string]: world.accent }}
    >
      {/* Orbital space starfield + atmospheric depth */}
      <OrbitalSpaceBackdrop cameraRef={orbitalCamRef} dark />

      {/* Subtle luminous orbital rings framing the 3D globe */}
      <div className="hq-wd3-rings" aria-hidden="true">
        <div className="hq-wd3-ring is-1" />
        <div className="hq-wd3-ring is-2" />
      </div>

      <div ref={mapHostRef} className="hq-wd2-map" />

      {/* ── Left Organic Chapter Narration Wing ── */}
      <aside className={`hq-wd2-left ${showConqDock ? '' : 'is-full'}`}>
        <div className="flex items-center justify-between gap-2">
          <button type="button" className="hq-wd2-btn" onClick={() => setSelectedSlug(null)}>
            <ArrowLeft size={11} /> {es ? 'Mundos' : 'Worlds'}
          </button>
          <div className="flex items-center gap-1.5">
            {voiceGuide.isSupported() && (
              <button
                type="button"
                className="hq-wd2-btn"
                title={es ? 'Narrador HARQ (voz del navegador)' : 'HARQ Voice Narrator'}
                onClick={() => {
                  if (voiceOn) {
                    voiceGuide.stop();
                    setVoiceOn(false);
                  } else {
                    const txt = activeConq
                      ? `${activeConq.title}. ${activeConq.summary}. ${activeConq.indigenous_perspective}`
                      : `${es ? chapter.titleEs : chapter.titleEn}. ${es ? chapter.narrationEs : chapter.narrationEn}`;
                    setVoiceOn(true);
                    voiceGuide.speak(txt, es ? 'es' : 'en');
                  }
                }}
              >
                {voiceOn ? <VolumeX size={11} /> : <Volume2 size={11} />}
                <span>{voiceOn ? (es ? 'Parar' : 'Stop') : (es ? 'Voz' : 'Voice')}</span>
              </button>
            )}
            <span className="font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: world.accent }}>
              {world.code}
            </span>
          </div>
        </div>

        <div>
          <h1 className="font-serif text-[24px] font-medium text-[#fff5dc] m-0">{es ? world.titleEs : world.titleEn}</h1>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {world.regionsEs.map((reg) => (
              <span key={reg} className="hq-wd2-chip">{reg}</span>
            ))}
          </div>
        </div>

        <div className="pt-2.5 border-t border-white/10 space-y-1.5">
          <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#8ccaff]">
            {es ? 'Capítulo' : 'Chapter'} {chapter.numeral} · {chapter.yearLabel}
          </div>
          <h2 className="font-serif text-[18px] text-[#fff4d8] m-0">{es ? chapter.titleEs : chapter.titleEn}</h2>
          <p className="text-[11.5px] text-slate-200/85 leading-relaxed">
            {es ? chapter.narrationEs : chapter.narrationEn}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            className="hq-wd2-btn"
            disabled={chapterIdx === 0}
            onClick={() => setChapterIdx((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft size={12} /> {es ? 'Anterior' : 'Prev'}
          </button>
          <span className="font-mono text-[10px] text-[#f0cf88] tabular-nums">{chapterIdx + 1} / {world.chapters.length}</span>
          <button
            type="button"
            className="hq-wd2-btn"
            disabled={chapterIdx >= world.chapters.length - 1}
            onClick={() => setChapterIdx((i) => Math.min(world.chapters.length - 1, i + 1))}
          >
            {es ? 'Siguiente' : 'Next'} <ChevronRight size={12} />
          </button>
        </div>

        {chapter.workIds.length > 0 && (
          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <div className="font-mono text-[8.5px] uppercase tracking-wider text-slate-400">
              {es ? 'Obras del capítulo' : 'Chapter works'}
            </div>
            {chapter.workIds.map((wid) => {
              const w = worksMap.get(wid);
              if (!w) return null;
              return (
                <button key={wid} type="button" onClick={() => onOpenRecord(w)} className="hq-wd2-work-row">
                  <span className="truncate">{t(w.title, settings.lang)}</span>
                  <ArrowUpRight size={11} className="text-[#f0cf88] shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </aside>

      {/* ── Right Organic Expedition Telemetry & Historical Dossier Wing ── */}
      {showConqDock && activeConq && activeStats && (
        <aside className="hq-wd2-right" data-harq-world-conquistadores>
          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-[#f4cf7c]">
            <span className="inline-flex items-center gap-1.5"><Compass size={12} /> {es ? 'EXPEDICIÓN ACTIVA' : 'ACTIVE VOYAGE'}</span>
            <span className="text-[#8ccaff]">{activeConq.type}</span>
          </div>

          <div>
            <div className="font-mono text-[9px] text-[#9ecaff]">{activeConq.dates}</div>
            <h2 className="font-serif text-[16.5px] text-[#fff5dc] m-0 mt-0.5 leading-snug">{activeConq.title}</h2>
            <div className="text-[10.5px] text-amber-200/80 mt-0.5">{activeConq.protagonists}</div>
          </div>

          {/* Real Haversine Distance & Duration KPI Strip */}
          <div className="hq-wd3-kpi-grid">
            <div className="hq-wd3-kpi">
              <small>{es ? 'Distancia' : 'Distance'}</small>
              <strong>
                {activeStats.totalKm > 0
                  ? `${activeStats.totalKm.toLocaleString('es-ES')} km`
                  : '—'}
              </strong>
            </div>
            <div className="hq-wd3-kpi">
              <small>{es ? 'Duración' : 'Duration'}</small>
              <strong>{activeStats.durationLabel}</strong>
            </div>
            <div className="hq-wd3-kpi">
              <small>{es ? 'Escalas' : 'Stops'}</small>
              <strong>{activeStats.validWps.length}/{activeConq.waypoints.length}</strong>
            </div>
          </div>

          {/* Voyage Simulation Playback & Scrubber */}
          <div className="hq-wd3-playbar">
            <button
              type="button"
              className="hq-wd2-btn"
              onClick={() => setVoyagePlaying((v) => !v)}
              aria-label={voyagePlaying ? 'Pausar viaje' : 'Simular viaje'}
              style={{ padding: '4px 8px' }}
            >
              {voyagePlaying ? <Pause size={11} /> : <Play size={11} />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(voyageProgress * 100)}
              className="hq-wd3-scrubber"
              aria-label="Progreso del viaje"
              onChange={(e) => {
                const v = Number(e.target.value) / 100;
                progressRef.current = v;
                setVoyageProgress(v);
              }}
            />
            <button
              type="button"
              className="hq-wd2-btn"
              onClick={() => setVoyageSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}
              style={{ padding: '4px 7px', minWidth: 32, justifyContent: 'center' }}
            >
              {voyageSpeed}x
            </button>
            <button
              type="button"
              className="hq-wd2-btn"
              title={es ? 'Diario de a bordo: seguir la nave 3D' : 'Chase camera behind 3D vessel'}
              aria-pressed={followShip}
              onClick={() => setFollowShip((f) => !f)}
              style={{
                padding: '4px 7px',
                borderColor: followShip ? '#c48a5a' : undefined,
                background: followShip ? 'rgba(196,138,90,0.28)' : undefined,
              }}
            >
              <Video size={11} />
            </button>
            <button
              type="button"
              className="hq-wd2-btn"
              title={es ? 'Exportar lámina PDF A4' : 'Export A4 PDF dossier'}
              onClick={() => {
                const fleet = FLEET_METADATA[activeConq.id];
                exportExpeditionDossierPdf({
                  route: activeConq,
                  totalKm: activeStats.totalKm,
                  durationLabel: activeStats.durationLabel,
                  fleetShips: fleet?.ships,
                  crewEstimate: fleet?.crewEstimate,
                  lang: es ? 'es' : 'en',
                });
              }}
              style={{ padding: '4px 7px' }}
            >
              <FileDown size={11} />
            </button>
          </div>

          <p className="text-[11px] text-slate-200/86 leading-relaxed m-0">{activeConq.summary}</p>

          {/* Documented fleet / crew & civilizations already standing on arrival */}
          {(() => {
            const fleet = FLEET_METADATA[activeConq.id];
            const yr = parseStartYear(activeConq.dates);
            const standing = WORKS.filter((w) => w.yearSort <= yr && w.lat !== null && Math.abs(w.lng ?? 0) > 55 && (w.lng ?? 0) < -30).slice(0, 4);
            return (
              <>
                {fleet && (
                  <div className="hq-wd2-conq-note" style={{ background: 'rgba(20,38,62,0.45)', border: '1px solid rgba(140,202,255,0.28)' }}>
                    <strong style={{ color: '#8ccaff' }}>{es ? 'Flota y tripulación' : 'Fleet & crew'}</strong>
                    <div>{fleet.ships}</div>
                    <div className="text-[9.5px] text-amber-200/90 mt-0.5">{fleet.crewEstimate} · {fleet.tonnageNote}</div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {fleet.regionCivs.map((cv) => (
                        <span key={cv} className="hq-wd2-chip">{cv}</span>
                      ))}
                    </div>
                  </div>
                )}
                {standing.length > 0 && (
                  <div className="hq-wd2-conq-note" style={{ background: 'rgba(38,28,16,0.45)', border: '1px solid rgba(240,207,136,0.28)' }}>
                    <strong style={{ color: '#f0cf88' }}>{es ? `Ya en pie en América (${yr})` : `Standing in ${yr}`}</strong>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {standing.map((sw) => (
                        <button key={sw.id} type="button" className="hq-wd2-chip" style={{ cursor: 'pointer' }} onClick={() => onOpenRecord(sw)}>
                          {t(sw.title, settings.lang).split('(')[0].trim()}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            );
          })()}

          <div className="hq-wd2-conq-note is-indig">
            <strong>{es ? 'Perspectiva indígena' : 'Indigenous perspective'}</strong>
            {activeConq.indigenous_perspective}
          </div>
          <div className="hq-wd2-conq-note is-cons">
            <strong>{es ? 'Consecuencias históricas' : 'Historical consequences'}</strong>
            {activeConq.violence_and_consequences}
          </div>

          {/* Leg-by-leg Waypoints Timeline with Exact km! */}
          <div className="pt-1.5 border-t border-white/10 space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[8.5px] uppercase tracking-wider text-[#9ecaff]">
              <span className="inline-flex items-center gap-1"><Route size={10} /> {es ? 'Itinerario por etapas' : 'Route legs'}</span>
              {activeStats.hasPartial && <span className="text-amber-300/80">{es ? 'parcial' : 'partial'}</span>}
            </div>
            <div className="hq-wd3-stops">
              {activeStats.validWps.map((wp, idx) => (
                <button
                  key={`${wp.name_historic}-${idx}`}
                  type="button"
                  className="hq-wd3-stop"
                  onClick={() => mapRef.current?.flyTo({ center: wp.coordinates, zoom: 5.2, duration: 900 })}
                >
                  <span className="hq-wd3-wp-dot" style={{ width: 8, height: 8, animation: 'none' }} />
                  <span className="min-w-0">
                    <div className="text-[10.5px] text-[#fff4dc] truncate">{wp.name_historic}</div>
                    <div className="font-mono text-[8.5px] text-slate-400 truncate">
                      {wp.name_modern} · {wp.date}
                    </div>
                  </span>
                  <span className="font-mono text-[8.5px] text-[#f0cf88] tabular-nums">
                    {idx === 0 ? (es ? 'Salida' : 'Start') : `+${activeStats.legKm[idx].toLocaleString('es-ES')} km`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {activeConq.foundations && activeConq.foundations.length > 0 && (
            <div className="pt-1.5 border-t border-white/10">
              <div className="font-mono text-[8.5px] uppercase tracking-wider text-slate-400 mb-1.5">
                {es ? 'Fundaciones' : 'Foundations'}
              </div>
              <div className="flex flex-wrap gap-1">
                {activeConq.foundations.slice(0, 6).map((f) => (
                  <span key={f} className="hq-wd2-chip"><MapPin size={8} style={{ display: 'inline', marginRight: 3 }} />{f}</span>
                ))}
              </div>
            </div>
          )}
        </aside>
      )}

      {/* ── Bottom Organic Interactive Conquistadores Carousel Dock ── */}
      {showConqDock && conqData && (
        <section className="hq-wd3-carousel-dock" aria-label="Carrusel de expediciones">
          <div className="hq-wd3-dock-head">
            <div className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#f4cf7c]">
              <Ship size={13} />
              <span>CONQUISTADORES · {filteredRoutes.length} {es ? 'rutas verificadas' : 'verified routes'}</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  ['all', es ? `Todas (${conqData.routes.length})` : `All (${conqData.routes.length})`],
                  ['maritima', es ? 'Marítimas' : 'Maritime'],
                  ['terrestre', es ? 'Terrestres' : 'Overland'],
                  ['mixta', es ? 'Mixtas' : 'Mixed'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className="hq-wd2-btn"
                  data-active={modeFilter === k}
                  onClick={() => {
                    setModeFilter(k);
                    const next = k === 'all' ? conqData.routes : conqData.routes.filter((r) => classifyMode(r.type) === k);
                    if (next[0] && !next.some((r) => r.id === activeConqId)) setActiveConqId(next[0].id);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="hq-wd3-strip-row">
            <button
              type="button"
              className="hq-wd2-btn"
              aria-label="Ruta anterior"
              onClick={() => trackRef.current?.scrollBy({ left: -460, behavior: 'smooth' })}
            >
              <ChevronLeft size={14} />
            </button>

            <div ref={trackRef} className="hq-wd3-track">
              {filteredRoutes.map((r, i) => {
                const st = routeStatsMap.get(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    data-conq-card={r.id}
                    onClick={() => setActiveConqId(r.id)}
                    className={`hq-wd3-rcard ${r.id === activeConqId ? 'is-active' : ''}`}
                  >
                    <div className="hq-wd3-rcard-top">
                      <span>{String(i + 1).padStart(2, '0')} · {r.type}</span>
                      <span className="text-[#ffe3a3]">{r.dates.slice(0, 4)}</span>
                    </div>
                    <div className="hq-wd3-rcard-title">{r.title}</div>
                    <div className="hq-wd3-rcard-meta">
                      <span>{st && st.totalKm > 0 ? `${st.totalKm.toLocaleString('es-ES')} km` : 'Sin coord.'}</span>
                      <span className="text-slate-300/80">{st?.validWps.length ?? 0} {es ? 'escalas' : 'stops'}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="hq-wd2-btn"
              aria-label="Siguiente ruta"
              onClick={() => trackRef.current?.scrollBy({ left: 460, behavior: 'smooth' })}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </section>
      )}

      {/* Living 6.2 s cinematic loading screen when entering any World */}
      {loadingSlug && (
        <LivingLoadingScreen
          config={getLoadingConfig(WORLD_LOADERS[loadingSlug])}
          lang={settings.lang}
          onComplete={() => setLoadingSlug(null)}
        />
      )}
    </div>
  );
};

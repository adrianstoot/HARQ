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
import { loadSpainConquistadores, type ConqDataset, type ConqRoute } from '@/data/explorersData';
import { FLEET_METADATA } from '@/data/conqMaritimeFixes';
import { arrivalWorks, computeRouteStats, voyageLines } from '@/data/voyage';
import { rates, useVoyage } from './useVoyage';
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
import './voyageHud.css';
import { historicalStyle, paintCoast, duration, glide, reducedMotion } from '@/geo/voyageAtlas';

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
  const [panel,setPanel] = useState<'chapter'|'route'|'map'>('route');
  const [voiceOn, setVoiceOn] = useState(false);

  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const overlay3dRef = useRef<GlobeThreeOverlay | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const wheelLockRef = useRef<number>(0);
  const orbitalCamRef = useRef<OrbitalCameraState>({ lng: -40, lat: 20, zoom: 2.2, bearing: 0, pitch: 24 });

  // Keyboard navigation in gallery carousel or conquistadores carousel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea, select, [contenteditable], .maplibregl-canvas') || e.defaultPrevented) return;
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
    node?.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth', inline: 'center', block: 'nearest' });
  }, [activeConqId]);

  // Mount TRUE 3D GLOBE with atmospheric sky
  useEffect(() => {
    if (!world || !chapter || !mapHostRef.current) return;
    const map = new maplibregl.Map({
      container: mapHostRef.current,
      style: historicalStyle(),
      center: [chapter.camera.lng, chapter.camera.lat],
      zoom: chapter.camera.zoom,
      pitch: chapter.camera.pitch,
      bearing: chapter.camera.bearing,
      attributionControl: false,
      canvasContextAttributes: { antialias: true },
    });
    mapRef.current = map;
    overlay3dRef.current = new GlobeThreeOverlay(map);
    map.on('dragstart', () => voyage.setFollow(false));

    map.on('move', () => {
      const c = map.getCenter();
      orbitalCamRef.current = { lng: c.lng, lat: c.lat, zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() };
    });
    map.on('moveend', () => {
      const c = map.getCenter();
      orbitalCamRef.current = { lng: c.lng, lat: c.lat, zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() };
    });

    map.on('load', () => {
      paintCoast(map);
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
      map.addLayer({ id: 'wd-conq-line', type: 'line', source: 'wd-conq', paint: { 'line-color': 'rgba(235,228,214,0.58)', 'line-width': 1.0 } });

      // Live subtle surface wake shadow beneath the 3D arc
      map.addSource('wd-conq-trail', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'wd-conq-trail-glow', type: 'line', source: 'wd-conq-trail', paint: { 'line-color': '#c48a5a', 'line-width': 5, 'line-blur': 5, 'line-opacity': 0.22 } });
      map.addLayer({ id: 'wd-conq-trail-core', type: 'line', source: 'wd-conq-trail', paint: { 'line-color': 'rgba(255,230,167,1)', 'line-width': 2.8 } });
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
        el.dataset.stop = String(i);
        el.ariaLabel = wp.name_historic + ' · ' + wp.date;
        el.onclick = () => voyage.visit(i);
        markers.push(new maplibregl.Marker({ element: el, anchor: 'left', offset: [-5, 0] }).setLngLat(wp.coordinates).addTo(map));
      });

    } else {
      map.flyTo({
        center: [chapter.camera.lng, chapter.camera.lat],
        zoom: chapter.camera.zoom,
        pitch: chapter.camera.pitch,
        bearing: chapter.camera.bearing,
        duration: duration(1150), easing: glide,
      });
    }

    let disposed = false;
    const pushOverlays = () => {
      if (disposed) return;
      (map.getSource('wd-conq-trail') as maplibregl.GeoJSONSource | undefined)?.setData({type:'FeatureCollection',features:[]});
      if (chapter.empireRef) {
        const ref = chapter.empireRef;
        void loadClippedWorld(ref.worldId).then((loaded) => {
          const ep = loaded?.[ref.epochId];
          if (!disposed && ep && mapRef.current?.getSource('wd-emp')) {
            (mapRef.current.getSource('wd-emp') as maplibregl.GeoJSONSource).setData(ep.territories);
          }
        });
      } else {
        (map.getSource('wd-emp') as maplibregl.GeoJSONSource | undefined)?.setData({ type: 'FeatureCollection', features: [] });
      }

      if (chapter.showConquistadores && conqData && activeConq && activeStats) {
        const seaFeatures = voyageLines(activeStats);
        (map.getSource('wd-conq') as maplibregl.GeoJSONSource | undefined)?.setData(seaFeatures);
      } else {
        (map.getSource('wd-conq') as maplibregl.GeoJSONSource | undefined)?.setData({ type: 'FeatureCollection', features: [] });
      }
    };

    if (map.getSource('wd-conq')) pushOverlays();
    else map.once('load', pushOverlays);

    return () => {
      disposed = true;
      map.off('load',pushOverlays);
      markers.forEach((m) => m.remove());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world?.id, chapterIdx, conqData, activeConqId, settings.lang]);

  // Keep the focus in the exposed part of the globe, including when a
  // touch user switches from a detail sheet to the unobstructed map.
  useEffect(()=>{
    const map=mapRef.current;
    if (!map || !chapter?.showConquistadores || !activeStats?.legs.length) return;
    const points=activeStats.legs.flatMap(leg=>leg.points);
    const bounds=new maplibregl.LngLatBounds(points[0],points[0]);
    points.forEach(p=>bounds.extend(p));
    const frame=()=>{
      const {clientWidth:w,clientHeight:h}=map.getContainer();
      const compact=w<=1000;
      const bottom=compact ? Math.min(h-170,180+(panel==='map'?0:window.innerHeight*.34)) : Math.min(185,h*.35);
      map.setPadding({left:0,right:0,top:compact?74:20,bottom:Math.max(0,bottom)});
      const focus={pitch:10,bearing:0,duration:duration(1020),easing:glide};
      if(bounds.getEast()-bounds.getWest()>180){
        map.flyTo({...focus,center:points[0],zoom:compact?1:1.75});
      }else{
        const margin=compact?33:Math.min(360, w*.33);
        map.fitBounds(bounds,{...focus,maxZoom:5.2,padding:{left:margin,right:margin,top:25,bottom:25}});
      }
    };
    frame();
    map.on('resize',frame);
    return ()=>{map.off('resize',frame);};
  },[activeStats,chapter,panel]);

  const voyage = useVoyage(chapter?.showConquistadores ? activeStats : null, Boolean(loadingSlug),mapRef,overlay3dRef);
  const arrival = activeStats?.validWps[voyage.stop];
  const standing = useMemo(()=>arrival ? arrivalWorks(WORKS,arrival) : [], [arrival]);
  const society = arrival?.indigenous_name_or_people || conqData?.empire_layers.find(layer =>
    layer.date_cutoff.startsWith(arrival?.date.slice(0,4) ?? '-') && layer.coordinates &&
    layer.coordinates[0]===arrival?.coordinates[0] && layer.coordinates[1]===arrival?.coordinates[1])?.name;

  useEffect(()=>{
    mapHostRef.current?.querySelectorAll<HTMLButtonElement>('[data-stop]').forEach(button=>{
      button.setAttribute('aria-current',String(Number(button.dataset.stop)===voyage.stop));
    });
  },[activeConqId,voyage.stop,chapterIdx]);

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

        <div className="hq-wd2-carousel-stage nm-worlds-stage"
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
          <div className="nm-worlds-ring-deck" aria-hidden="true">
            <div className="nm-worlds-ring-surface" />
            <button
              type="button"
              className="nm-knob nm-worlds-knob is-l"
              style={{ transform: `rotate(${carouselIdx * -45}deg)` }}
              tabIndex={-1}
              onClick={() => setCarouselIdx((i) => (i - 1 + HARQ_WORLDS.length) % HARQ_WORLDS.length)}
            />
            <button
              type="button"
              className="nm-knob nm-worlds-knob is-r"
              style={{ transform: `rotate(${carouselIdx * 45}deg)` }}
              tabIndex={-1}
              onClick={() => setCarouselIdx((i) => (i + 1) % HARQ_WORLDS.length)}
            />
          </div>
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
                    opacity: Math.abs(delta) > 2 ? 0 : isCenter ? 1 : 0.78,
                    filter: isCenter ? 'none' : 'brightness(0.76) saturate(0.82)',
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

        <div className="hq-wd2-gal-cta-row nm-worlds-dock">
          <button type="button" className="hq-wd2-cta" onClick={() => enterWorld(focused.id)}>
            {es ? `Explorar ${focused.titleEs}` : `Explore ${focused.titleEn}`} <ArrowUpRight size={14} />
          </button>
          <div className="nm-worlds-fader-row">
            <span className="nm-grille" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /></span>
            <input
              type="range"
              className="nm-deck-fader"
              min={0}
              max={HARQ_WORLDS.length - 1}
              value={carouselIdx}
              aria-label={es ? 'Seleccionar mundo' : 'Select world'}
              style={{ '--progress': `${(carouselIdx / Math.max(1, HARQ_WORLDS.length - 1)) * 100}%` } as React.CSSProperties}
              onChange={(e) => setCarouselIdx(Number(e.target.value))}
            />
            <span className="nm-worlds-drag-lbl">{es ? 'ARRASTRA O DESLIZA PARA EXPLORAR' : 'DRAG OR SCROLL TO BROWSE'}</span>
            <span className="nm-grille" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /></span>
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
      data-voyage-panel={showConqDock ? panel : 'chapter'}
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

      {showConqDock && (
        <nav className="voyage-switch" aria-label={es ? 'Vista' : 'View'}>
          {(['chapter','map','route'] as const).map((id,i)=>
            <button type="button" key={id} onClick={()=>setPanel(id)} aria-pressed={id===panel}>
              {(es?['Capítulo','Globo','Ruta']:['Chapter','Globe','Route'])[i]}
            </button>)}
        </nav>
      )}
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
        <aside className="hq-wd2-right" key={activeConq.id} data-harq-world-conquistadores>
          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-[#f4cf7c]">
            <span className="inline-flex items-center gap-1.5"><Compass size={12} /> {es ? 'EXPEDICIÓN ACTIVA' : 'ACTIVE VOYAGE'}</span>
            <span className="text-[#8ccaff]">{activeConq.type}</span>
          </div>

          <div>
            <div className="font-mono text-[9px] text-[#9ecaff]">{activeConq.dates}</div>
            <h2 className="font-serif text-[16.5px] text-[#fff5dc] m-0 mt-0.5 leading-snug">{activeConq.title}</h2>
            <div className="text-[10.5px] text-amber-200/80 mt-0.5">{activeConq.protagonists}</div>
          </div>

          {/* Voyage Simulation Playback & Scrubber */}
          <div className="hq-wd3-playbar">
            <button
              type="button"
              className="hq-wd2-btn"
              onClick={()=>voyage.play(voyage.speed ? 0 : 1)}
              aria-label={voyage.speed ? (es?'Pausar viaje':'Pause voyage') : (es?'Simular viaje':'Play voyage')}
            >
              {voyage.speed ? <Pause size={15}/> : <Play size={15}/>}
            </button>
            <input type="range" min={0} max={10000} value={Math.round(voyage.progress*10000)}
              className="hq-wd3-scrubber" aria-label={es?'Progreso del viaje':'Voyage progress'}
              aria-valuetext={Math.round(voyage.progress*activeStats.totalKm)+' km'}
              onChange={(e)=>voyage.seek(Number(e.target.value)/10000)} />
            <button type="button" className="hq-wd2-btn"
              aria-label={es?'Seguir expedición':'Follow expedition'}
              aria-pressed={voyage.follow} onClick={()=>voyage.setFollow(!voyage.follow)}>
              <Video size={15} />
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

          <div className="voyage-speeds">
            {rates.map(rate=><button type="button" key={rate} aria-pressed={voyage.speed===rate}
              onClick={()=>voyage.play(rate)}>{rate}×</button>)}
          </div>
          {arrival && (
            <section className="voyage-arrival">
              <div className="voyage-stop-controls">
                <button type="button" aria-label={es?'Escala anterior':'Previous stop'} disabled={voyage.stop===0}
                  onClick={()=>voyage.visit(voyage.stop-1)}><ChevronLeft size={17}/></button>
                <span aria-live="polite">
                  <small>{voyage.stop+1} / {activeStats.validWps.length} · {arrival.date}</small>
                  <strong>{arrival.name_historic}</strong>
                </span>
                <button type="button" aria-label={es?'Escala siguiente':'Next stop'} disabled={voyage.stop===activeStats.validWps.length-1}
                  onClick={()=>voyage.visit(voyage.stop+1)}><ChevronRight size={17}/></button>
              </div>
              <p>{arrival.event_type} · {arrival.certainty}</p>
              <p>{society || (es?'Pueblo local sin identificar en esta fuente.':'No local people identified in this record.')}</p>
              {arrival.notes && <p>{arrival.notes}</p>}
              <small>{es?'Obras anteriores · hasta 100 km':'Earlier buildings · within 100 km'}</small>
              {!standing.length && <p>{es?'Sin obras fechadas en el catálogo local.':'No dated works in the local archive.'}</p>}
              {standing.map(({work,km})=><button key={work.id} type="button" className="hq-wd2-work-row"
                onClick={()=>onOpenRecord(work)}>{t(work.title,settings.lang)} · {km} km</button>)}
            </section>
          )}
          <div className="voyage-km">
            <strong>{Math.round(voyage.progress*activeStats.totalKm).toLocaleString('es-ES')} / {activeStats.totalKm.toLocaleString('es-ES')} km</strong>
            <span>{activeStats.durationLabel}</span>
          </div>
          <small>{es?'Distancia del trazado aproximado · WGS84. Escalas ubicadas':'Approximate track distance · WGS84. Located stops'} {activeStats.validWps.length}/{activeConq.waypoints.length}. {activeStats.isMar && (es?'Fondeos mar adentro · Natural Earth 1:10M.':'Offshore anchorages · Natural Earth 1:10M.')}</small>
          <p className="text-[11px] text-slate-200/86 leading-relaxed m-0">{activeConq.summary}</p>

          {/* Documented fleet / crew & civilizations already standing on arrival */}
          {(() => {
            const fleet = FLEET_METADATA[activeConq.id];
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
                  aria-current={idx===voyage.stop}
                  onClick={() => voyage.visit(idx)}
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
            <span>CONQUISTADORES · {filteredRoutes.length} {es ? 'rutas documentadas' : 'documented routes'}</span>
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
              onClick={() => setActiveConqId(filteredRoutes[(filteredRoutes.findIndex(r=>r.id===activeConqId)+filteredRoutes.length-1)%filteredRoutes.length].id)}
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
              onClick={() => setActiveConqId(filteredRoutes[(filteredRoutes.findIndex(r=>r.id===activeConqId)+1)%filteredRoutes.length].id)}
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

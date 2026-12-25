import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  CalendarDays,
  Check,
  Compass,
  Copy,
  Flame,
  MapPin,
  RotateCcw,
  Ruler,
  Share2,
  Sparkles,
  Trophy,
  ZoomIn,
} from 'lucide-react';
import type { AppSettings, ArchiveWork } from '@/types/harq';
import {
  buildCityPinChallenge,
  buildConqChallenge,
  buildConstellationChallenge,
  buildEmpireBorderChallenge,
  buildScaleDuelChallenge,
  buildShareText,
  buildZoomChallenge,
  computeAchievements,
  DAILY_MODE_META,
  DAILY_MODE_ORDER,
  getModeForDate,
  getRecentDateKeys,
  getTodayDateKey,
  haversineKm,
  loadDailyState,
  recordDailyCompletion,
  type DailyCompletionEntry,
  type DailyLocalState,
  type DailyModeId,
} from '@/data/dailyChallenge';
import { loadSpainConquistadores, type ConqDataset } from '@/data/explorersData';
import { loadClippedWorld } from '@/geo/clippedEmpires';
import { getCivShipSvg } from '@/data/civilizationThemes';
import { sampleRouteAt } from '@/data/tacticalInvasions';
import { t } from '@/data/translations';
import { ambientAudio } from '@/utils/ambientAudio';
import './dailyChallenge.css';

interface DailyChallengeScreenProps {
  settings: AppSettings;
  suspended: boolean;
  onBack: () => void;
  onOpenRecord: (work: ArchiveWork) => void;
}

type ViewTab = 'play' | 'archive' | 'achievements' | 'ranking';

const MODE_ICONS: Record<DailyModeId, React.ReactNode> = {
  zoom: <ZoomIn size={13} />,
  'city-pin': <MapPin size={13} />,
  'empire-border': <Compass size={13} />,
  'conq-route': <Sparkles size={13} />,
  'scale-duel': <Ruler size={13} />,
  constellation: <Award size={13} />,
};

export const DailyChallengeScreen: React.FC<DailyChallengeScreenProps> = ({
  settings,
  onBack,
  onOpenRecord,
}) => {
  const es = settings.lang === 'es';
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [overrideMode, setOverrideMode] = useState<DailyModeId | null>(null);
  const [tab, setTab] = useState<ViewTab>('play');
  const [state, setState] = useState<DailyLocalState>(() => loadDailyState());
  const [conqData, setConqData] = useState<ConqDataset | null>(null);

  const [attempts, setAttempts] = useState(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [pinResult, setPinResult] = useState<{ lng: number; lat: number; km: number } | null>(null);
  const [finished, setFinished] = useState<DailyCompletionEntry | null>(null);
  const [copied, setCopied] = useState(false);

  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const shipMarkerRef = useRef<maplibregl.Marker | null>(null);
  const userPinRef = useRef<maplibregl.Marker | null>(null);

  const activeMode: DailyModeId = overrideMode ?? getModeForDate(selectedDate);
  const modeMeta = DAILY_MODE_META[activeMode];
  const isToday = selectedDate === todayKey;
  const archiveDates = useMemo(() => getRecentDateKeys(14), []);
  const achievements = useMemo(() => computeAchievements(state), [state]);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  useEffect(() => {
    if (activeMode === 'conq-route' && !conqData) {
      void loadSpainConquistadores().then((d) => setConqData(d));
    }
  }, [activeMode, conqData]);

  const zoomData = useMemo(() => buildZoomChallenge(selectedDate), [selectedDate]);
  const pinData = useMemo(() => buildCityPinChallenge(selectedDate), [selectedDate]);
  const empData = useMemo(() => buildEmpireBorderChallenge(selectedDate), [selectedDate]);
  const conqChallenge = useMemo(
    () => (conqData ? buildConqChallenge(selectedDate, conqData.routes) : null),
    [selectedDate, conqData],
  );
  const scaleData = useMemo(() => buildScaleDuelChallenge(selectedDate), [selectedDate]);
  const constData = useMemo(() => buildConstellationChallenge(selectedDate), [selectedDate]);

  useEffect(() => {
    setAttempts(0);
    setPickedOption(null);
    setPinResult(null);
    setFinished(
      state.history[selectedDate] && state.history[selectedDate].mode === activeMode
        ? state.history[selectedDate]
        : null,
    );
    setCopied(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, activeMode]);

  const finishChallenge = (
    token: DailyCompletionEntry['token'],
    titleSnapshot: string,
    usedAttempts: number,
    distanceKm?: number,
  ) => {
    const entry: DailyCompletionEntry = {
      date: selectedDate,
      mode: activeMode,
      completed: true,
      attemptsUsed: usedAttempts,
      distanceKm,
      token,
      titleSnapshot,
      timestamp: Date.now(),
    };
    const nextState = recordDailyCompletion(entry, isToday && overrideMode === null);
    setState(nextState);
    setFinished(entry);
    ambientAudio.playSfx(token === 'MAESTRIA' ? 'confirm' : 'click');
  };

  // Living blurred architectural backdrop image synchronized to active mode
  const backdropImg = useMemo(() => {
    if (activeMode === 'zoom') return zoomData.target.image;
    if (activeMode === 'scale-duel') return scaleData.left.image;
    if (activeMode === 'city-pin') return pinData.target.image;
    if (activeMode === 'constellation') return constData.target.image;
    if (activeMode === 'empire-border') return 'assets/eras/era-roma.jpg';
    return 'assets/loading/portugal.jpg';
  }, [activeMode, zoomData, scaleData, pinData, constData]);

  // 3D Globe / MapLibre mini-globe for city-pin, empire-border, conq-route & constellation
  useEffect(() => {
    if (tab !== 'play') return;
    if (!['city-pin', 'empire-border', 'conq-route', 'constellation'].includes(activeMode)) return;
    if (!mapHostRef.current) return;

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
          { id: 'bg', type: 'background', paint: { 'background-color': '#030812' } },
          {
            id: 'phys-l',
            type: 'raster',
            source: 'phys',
            paint: {
              'raster-saturation': -0.58,
              'raster-brightness-max': 0.5,
              'raster-contrast': 0.24,
            },
          },
        ],
      },
      center:
        activeMode === 'empire-border'
          ? [empData.center.lng, empData.center.lat]
          : activeMode === 'constellation'
            ? [constData.target.lng, constData.target.lat]
            : activeMode === 'conq-route'
              ? [-68, 12]
              : [10, 26],
      zoom:
        activeMode === 'empire-border'
          ? empData.center.zoom
          : activeMode === 'constellation'
            ? 3.7
            : activeMode === 'conq-route'
              ? 2.2
              : 1.85,
      attributionControl: false,
    });
    mapRef.current = map;

    let animRaf = 0;
    const markers: maplibregl.Marker[] = [];

    map.on('load', () => {
      try {
        map.setSky({
          'sky-color': '#071224',
          'horizon-color': '#1a3658',
          'atmosphere-blend': 0.55,
        } as Parameters<maplibregl.Map['setSky']>[0]);
      } catch { /* ignore older sky API */ }

      if (activeMode === 'empire-border') {
        void loadClippedWorld(empData.worldId).then((loaded) => {
          const ep = loaded?.[empData.epochId];
          if (!ep || !mapRef.current) return;
          map.addSource('dc-emp', { type: 'geojson', data: ep.territories });
          map.addLayer({ id: 'dc-emp-glow', type: 'line', source: 'dc-emp', paint: { 'line-color': '#f9e5aa', 'line-width': 7, 'line-blur': 6, 'line-opacity': 0.45 } });
          map.addLayer({ id: 'dc-emp-fill', type: 'fill', source: 'dc-emp', paint: { 'fill-color': '#e4c587', 'fill-opacity': 0.42 } });
          map.addLayer({ id: 'dc-emp-line', type: 'line', source: 'dc-emp', paint: { 'line-color': '#fff2c4', 'line-width': 2.0 } });
        });
      }

      if (activeMode === 'conq-route' && conqChallenge && conqChallenge.validCoords.length >= 2) {
        const line: GeoJSON.FeatureCollection<GeoJSON.LineString> = {
          type: 'FeatureCollection',
          features: [
            { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: conqChallenge.validCoords } },
          ],
        };
        map.addSource('dc-conq', { type: 'geojson', data: line });
        map.addLayer({ id: 'dc-conq-glow', type: 'line', source: 'dc-conq', paint: { 'line-color': '#f4cf7c', 'line-width': 6, 'line-blur': 4, 'line-opacity': 0.35 } });
        map.addLayer({ id: 'dc-conq-line', type: 'line', source: 'dc-conq', paint: { 'line-color': '#ffe7a6', 'line-width': 2.4, 'line-dasharray': [2.4, 2] } });

        const b = new maplibregl.LngLatBounds();
        conqChallenge.validCoords.forEach((c) => b.extend(c));
        map.fitBounds(b, { padding: 60, maxZoom: 4.5, duration: 800 });

        const shipEl = document.createElement('div');
        shipEl.innerHTML = getCivShipSvg('espana', 46, 34);
        const sm = new maplibregl.Marker({ element: shipEl, anchor: 'center' })
          .setLngLat(conqChallenge.validCoords[0])
          .addTo(map);
        shipMarkerRef.current = sm;

        const startT = performance.now();
        const loop = (now: number) => {
          const p = ((now - startT) / 11000) % 1;
          const pt = sampleRouteAt(conqChallenge.validCoords, p);
          sm.setLngLat([pt.lng, pt.lat]);
          animRaf = window.requestAnimationFrame(loop);
        };
        animRaf = window.requestAnimationFrame(loop);
      }

      if (activeMode === 'constellation') {
        const b = new maplibregl.LngLatBounds();
        for (const w of constData.points) {
          b.extend([w.lng, w.lat]);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'hq-dc2-beacon';
          btn.title = es ? 'Baliza de monumento' : 'Monument beacon';
          btn.onclick = (ev) => {
            ev.stopPropagation();
            if (finished) return;
            const used = attempts + 1;
            setAttempts(used);
            setPickedOption(w.id);
            if (w.id === constData.target.id) {
              finishChallenge(used === 1 ? 'MAESTRIA' : 'PRECISION', t(constData.target.title, settings.lang), used);
            } else if (used >= 3) {
              finishChallenge('EXPLORADO', t(constData.target.title, settings.lang), used);
            } else {
              ambientAudio.playSfx('error');
            }
          };
          markers.push(new maplibregl.Marker({ element: btn }).setLngLat([w.lng, w.lat]).addTo(map));
        }
        map.fitBounds(b, { padding: 72, maxZoom: 6.2, duration: 700 });
      }
    });

    if (activeMode === 'city-pin') {
      map.on('click', (e) => {
        if (finished) return;
        const { lng, lat } = e.lngLat.wrap();
        const km = haversineKm(lat, lng, pinData.target.lat, pinData.target.lng);
        setPinResult({ lng, lat, km });

        userPinRef.current?.remove();
        const el = document.createElement('div');
        el.style.cssText = 'width:13px;height:13px;border-radius:9999px;background:#7ec8ff;border:2px solid #fff;box-shadow:0 0 14px #7ec8ff;';
        userPinRef.current = new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);

        const trueEl = document.createElement('div');
        trueEl.style.cssText = 'width:15px;height:15px;border-radius:9999px;background:#f2cf7e;border:2px solid #fff;box-shadow:0 0 18px #f2cf7e;';
        markers.push(new maplibregl.Marker({ element: trueEl }).setLngLat([pinData.target.lng, pinData.target.lat]).addTo(map));

        map.flyTo({ center: [pinData.target.lng, pinData.target.lat], zoom: 4.5, duration: 950 });
        const token = km <= 180 ? 'MAESTRIA' : km <= 900 ? 'PRECISION' : 'EXPLORADO';
        finishChallenge(token, t(pinData.target.title, settings.lang), 1, km);
      });
    }

    return () => {
      if (animRaf) window.cancelAnimationFrame(animRaf);
      markers.forEach((m) => m.remove());
      shipMarkerRef.current?.remove();
      userPinRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, activeMode, selectedDate, conqChallenge?.target.id]);

  const zoomFactor = finished ? 1.0 : Math.max(1.25, 3.2 - attempts * 0.72);
  const maxDuelH = Math.max(scaleData.leftH, scaleData.rightH, 10);

  const handleCopyShare = async () => {
    if (!finished) return;
    const text = buildShareText(finished, state.currentStreak, es);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch { /* ignore */ }
  };

  const handleChoice = (pickedId: string, correctId: string, titleSnapshot: string) => {
    if (finished) return;
    const used = attempts + 1;
    setAttempts(used);
    setPickedOption(pickedId);
    if (pickedId === correctId) {
      finishChallenge(used === 1 ? 'MAESTRIA' : used === 2 ? 'PRECISION' : 'EXPLORADO', titleSnapshot, used);
    } else if (used >= 3) {
      finishChallenge('EXPLORADO', titleSnapshot, used);
    } else {
      ambientAudio.playSfx('error');
    }
  };

  const duelCards = [
    { w: scaleData.left, h: scaleData.leftH, side: 'A' },
    { w: scaleData.right, h: scaleData.rightH, side: 'B' },
  ];

  return (
    <div className="hq-dc2-shell" data-harq-daily-screen>
      {/* Living blurred atmospheric backdrop synchronized to challenge photography */}
      <div className="hq-dc2-bg" aria-hidden="true">
        <img src={backdropImg} alt="" className="hq-dc2-bg-img" />
        <div className="hq-dc2-bg-aurora" />
      </div>

      {/* Top Organic HUD Header */}
      <header className="hq-dc2-top">
        <div className="hq-dc2-top-left">
          <button type="button" className="hq-dc2-pill-btn" onClick={onBack}>
            <ArrowLeft size={12} /> {es ? 'Volver' : 'Back'}
          </button>
          <div className="min-w-0">
            <div className="hq-dc2-kicker">
              {modeMeta.code} · {selectedDate} {isToday ? (es ? '· HOY' : '· TODAY') : (es ? '· ARCHIVO' : '· ARCHIVE')}
            </div>
            <h1 className="hq-dc2-h1">{es ? 'Reto Diario HARQ' : 'HARQ Daily Challenge'}</h1>
          </div>
        </div>

        <div className="hq-dc2-top-right" role="tablist">
          <span className="hq-dc2-streak" data-harq-daily-streak>
            <Flame size={13} />
            <strong>{state.currentStreak}</strong>
            <span>{state.currentStreak === 1 ? (es ? 'día' : 'day') : (es ? 'días' : 'days')}</span>
            <small>{es ? 'récord' : 'best'} {state.bestStreak}</small>
          </span>

          {([
            ['play', es ? 'Arena' : 'Arena', RotateCcw],
            ['archive', es ? 'Archivo (14)' : 'Archive (14)', CalendarDays],
            ['achievements', `${es ? 'Logros' : 'Badges'} (${unlockedCount}/8)`, Award],
            ['ranking', es ? 'Top local' : 'Local top', Trophy],
          ] as const).map(([id, lbl, Icon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              data-daily-tab={id}
              onClick={() => setTab(id)}
              className={`hq-dc2-pill-btn ${tab === id ? 'is-active' : ''}`}
            >
              <Icon size={12} /> {lbl}
            </button>
          ))}
        </div>
      </header>

      {/* Curved Organic Mode Carousel Strip */}
      {tab === 'play' && (
        <nav className="hq-dc2-carousel" aria-label={es ? 'Modos del reto diario' : 'Daily challenge modes'}>
          {DAILY_MODE_ORDER.map((m) => {
            const meta = DAILY_MODE_META[m];
            const isActive = activeMode === m;
            const cleared = state.modesCleared.includes(m);
            const isTodayMode = getModeForDate(selectedDate) === m;
            return (
              <button
                key={m}
                type="button"
                data-daily-mode-btn={m}
                onClick={() => setOverrideMode(m)}
                className={`hq-dc2-mode-card ${isActive ? 'is-active' : ''} ${cleared ? 'is-cleared' : ''}`}
              >
                <span className="hq-dc2-mode-ico">{MODE_ICONS[m]}</span>
                <span className="hq-dc2-mode-txt">
                  <small>
                    {meta.code} {isTodayMode ? (es ? '· HOY' : '· TODAY') : ''}
                  </small>
                  <strong>{es ? meta.labelEs.split('·')[0].trim() : meta.labelEn.split('·')[0].trim()}</strong>
                </span>
                {cleared && <Check size={11} className="hq-dc2-mode-ok" />}
              </button>
            );
          })}
        </nav>
      )}

      {/* PLAY ARENA */}
      {tab === 'play' && (
        <div className="hq-dc2-arena">
          {/* LEFT: Immersive Photo / Scale Duel / 3D Globe Stage */}
          <section className="hq-dc2-stage">
            <span className="hq-dc2-stage-tag">
              {MODE_ICONS[activeMode]}
              <span>{es ? modeMeta.labelEs : modeMeta.labelEn}</span>
              {activeMode === 'zoom' && <em>{zoomFactor.toFixed(1)}×</em>}
            </span>

            {activeMode === 'zoom' && (
              <div className="hq-dc2-zoom-wrap">
                <img
                  src={zoomData.target.image}
                  alt={es ? 'Obra oculta' : 'Hidden work'}
                  className="hq-dc2-zoom-img"
                  style={{ transform: `scale(${zoomFactor})` }}
                />
                <div className="hq-dc2-stage-vignette" aria-hidden="true" />
              </div>
            )}

            {activeMode === 'scale-duel' && (
              <div className="hq-dc2-duel-grid">
                {duelCards.map(({ w, h, side }) => {
                  const pct = Math.max(18, Math.min(100, (h / maxDuelH) * 100));
                  const isWinner = Boolean(finished) && w.id === scaleData.tallerId;
                  const isPickedBad = Boolean(finished) && pickedOption === w.id && w.id !== scaleData.tallerId;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      disabled={Boolean(finished)}
                      onClick={() =>
                        handleChoice(
                          w.id,
                          scaleData.tallerId,
                          `${t(scaleData.left.title, settings.lang)} vs ${t(scaleData.right.title, settings.lang)}`,
                        )
                      }
                      className={`hq-dc2-duel-card ${isWinner ? 'is-winner' : ''} ${isPickedBad ? 'is-wrong' : ''}`}
                    >
                      <div className="hq-dc2-duel-photo-wrap">
                        <img src={w.image} alt={t(w.title, settings.lang)} className="hq-dc2-duel-photo" />
                        <div className="hq-dc2-duel-scrim" aria-hidden="true" />
                        <span className="hq-dc2-duel-badge">{side}</span>
                        {isWinner && (
                          <span className="hq-dc2-winner-pill">
                            ✦ {es ? 'MÁS ALTO' : 'TALLER'}
                          </span>
                        )}
                        <div className="hq-dc2-duel-caption">
                          <span className="hq-dc2-duel-loc">{t(w.city, settings.lang)} · {t(w.dateLabel, settings.lang)}</span>
                          <strong className="hq-dc2-duel-name">{t(w.title, settings.lang)}</strong>
                        </div>
                      </div>

                      {/* Real Animated Proportional Height Tower Gauge */}
                      <div className="hq-dc2-gauge">
                        <div className="hq-dc2-gauge-meta">
                          <span>{es ? 'Altura documentada' : 'Documented height'}</span>
                          <strong className={finished ? 'is-shown' : ''}>
                            {finished ? `${h.toFixed(1).replace('.', ',')} m` : '??? m'}
                          </strong>
                        </div>
                        <div className="hq-dc2-gauge-rail">
                          <div
                            className="hq-dc2-gauge-fill"
                            style={{ width: finished ? `${pct}%` : '44%' }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {['city-pin', 'empire-border', 'conq-route', 'constellation'].includes(activeMode) && (
              <div ref={mapHostRef} className="hq-dc2-map" />
            )}
          </section>

          {/* RIGHT: Organic Sculpted Interactive Pet Palette (ZERO dead void!) */}
          <aside className="hq-dc2-pet">
            <div className="hq-dc2-pet-rim" aria-hidden="true" />

            <div className="hq-dc2-pet-hd">
              <div className="flex items-center justify-between gap-2">
                <span className="hq-dc2-kicker">{modeMeta.code}</span>
                <div className="hq-dc2-orbs" aria-label={es ? 'Intentos restantes' : 'Remaining attempts'}>
                  {[0, 1, 2].map((idx) => (
                    <i key={idx} className={idx < attempts ? 'is-used' : 'is-ready'} />
                  ))}
                </div>
              </div>
              <h2 className="hq-dc2-prompt">
                {activeMode === 'zoom' && (es ? '¿Qué obra obligatoria aparece en el encuadre?' : 'Which mandatory work is shown?')}
                {activeMode === 'city-pin' && `${es ? 'Sitúa en el globo:' : 'Pin on the globe:'} ${t(pinData.target.title, settings.lang)}`}
                {activeMode === 'empire-border' && (es ? '¿Qué imperio y época dibuja esta frontera?' : 'Which empire & era forms this border?')}
                {activeMode === 'conq-route' && (es ? '¿A qué expedición pertenece esta travesía?' : 'Which expedition sails this path?')}
                {activeMode === 'scale-duel' && (es ? '¿Cuál de los dos edificios es más alto?' : 'Which of these two buildings is taller?')}
                {activeMode === 'constellation' && `${es ? 'Localiza la baliza de:' : 'Locate the beacon for:'} ${t(constData.target.title, settings.lang)}`}
              </h2>
              <p className="hq-dc2-sub">
                {es ? modeMeta.subtitleEs : modeMeta.subtitleEn}
              </p>
            </div>

            <div className="hq-dc2-pet-body">
              {activeMode === 'zoom' && (
                <div className="hq-dc2-opts">
                  {zoomData.options.map((opt, idx) => {
                    const isRight = finished && opt.id === zoomData.target.id;
                    const isBad = pickedOption === opt.id && opt.id !== zoomData.target.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(finished)}
                        onClick={() => handleChoice(opt.id, zoomData.target.id, t(zoomData.target.title, settings.lang))}
                        className={`hq-dc2-opt ${isRight ? 'is-ok' : isBad ? 'is-bad' : ''}`}
                      >
                        <span className="hq-dc2-opt-num">{idx + 1}</span>
                        <span className="min-w-0">
                          <strong>{t(opt.title, settings.lang)}</strong>
                          <small>{t(opt.city, settings.lang)} · {t(opt.dateLabel, settings.lang)}</small>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeMode === 'empire-border' && (
                <div className="hq-dc2-opts">
                  {empData.options.map((opt, idx) => {
                    const correctId = `${empData.worldId}:${empData.epochId}`;
                    const isRight = finished && opt.id === correctId;
                    const isBad = pickedOption === opt.id && opt.id !== correctId;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(finished)}
                        onClick={() => handleChoice(opt.id, correctId, empData.answerLabel)}
                        className={`hq-dc2-opt ${isRight ? 'is-ok' : isBad ? 'is-bad' : ''}`}
                      >
                        <span className="hq-dc2-opt-num">{idx + 1}</span>
                        <span>
                          <strong>{opt.label}</strong>
                          <small>{opt.period}</small>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeMode === 'conq-route' && conqChallenge && (
                <div className="hq-dc2-opts">
                  {conqChallenge.options.map((opt, idx) => {
                    const isRight = finished && opt.id === conqChallenge.target.id;
                    const isBad = pickedOption === opt.id && opt.id !== conqChallenge.target.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(finished)}
                        onClick={() => handleChoice(opt.id, conqChallenge.target.id, conqChallenge.target.title)}
                        className={`hq-dc2-opt ${isRight ? 'is-ok' : isBad ? 'is-bad' : ''}`}
                      >
                        <span className="hq-dc2-opt-num">{idx + 1}</span>
                        <span>
                          <strong>{opt.title}</strong>
                          <small>{opt.dates}</small>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeMode === 'scale-duel' && (
                <div className="hq-dc2-clues">
                  {duelCards.map(({ w, side }) => (
                    <div key={w.id} className="hq-dc2-clue-card">
                      <span className="hq-dc2-clue-side">{side}</span>
                      <div className="min-w-0">
                        <strong>{t(w.title, settings.lang)}</strong>
                        <small>{t(w.city, settings.lang)} · {t(w.dateLabel, settings.lang)}</small>
                        <p>{t(w.materials, settings.lang).slice(0, 72)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeMode === 'city-pin' && !finished && (
                <div className="hq-dc2-clue-card">
                  <MapPin size={15} className="text-[#7ec8ff] shrink-0 mt-0.5" />
                  <p>
                    {es
                      ? 'Gira el globo 3D y pulsa el punto exacto donde se alza este monumento. Las distancias menores a 180 km otorgan Maestría.'
                      : 'Orbit the 3D globe and click where this monument stands. Within 180 km awards Mastery.'}
                  </p>
                </div>
              )}

              {activeMode === 'constellation' && !finished && (
                <div className="hq-dc2-clue-card">
                  <Sparkles size={15} className="text-[#f2cf7e] shrink-0 mt-0.5" />
                  <p>
                    {es
                      ? 'Pulsa una de las 8 balizas doradas sobre el globo 3D para localizar el monumento solicitado.'
                      : 'Click one of the 8 glowing beacons on the 3D globe to locate the monument.'}
                  </p>
                </div>
              )}

              {finished && (
                <div className="hq-dc2-result" data-harq-daily-result>
                  <div className="flex items-center justify-between gap-2">
                    <span className="hq-dc2-result-badge">
                      {finished.token === 'MAESTRIA'
                        ? (es ? '✦ MAESTRÍA' : '✦ MASTERY')
                        : finished.token === 'PRECISION'
                          ? (es ? '◈ PRECISIÓN' : '◈ PRECISION')
                          : (es ? '◇ EXPLORADO' : '◇ EXPLORED')}
                    </span>
                    {pinResult && (
                      <span className="font-mono text-[10.5px] text-[#f4dfae]">
                        {pinResult.km.toLocaleString('es-ES')} km
                      </span>
                    )}
                  </div>
                  <div className="hq-dc2-result-title">{finished.titleSnapshot}</div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={handleCopyShare} className="hq-dc2-cta flex-1">
                      {copied ? <Check size={12} /> : <Share2 size={12} />}
                      <span>{copied ? (es ? 'Copiado' : 'Copied') : (es ? 'Compartir resultado' : 'Share result')}</span>
                      {!copied && <Copy size={11} className="opacity-70" />}
                    </button>
                    {(activeMode === 'zoom' || activeMode === 'city-pin' || activeMode === 'constellation' || activeMode === 'scale-duel') && (
                      <button
                        type="button"
                        className="hq-dc2-pill-btn"
                        onClick={() => {
                          const target: ArchiveWork =
                            activeMode === 'zoom'
                              ? zoomData.target
                              : activeMode === 'city-pin'
                                ? pinData.target
                                : activeMode === 'scale-duel'
                                  ? (scaleData.left.id === scaleData.tallerId ? scaleData.left : scaleData.right)
                                  : constData.target;
                          onOpenRecord(target);
                        }}
                      >
                        <ArrowUpRight size={12} /> {es ? 'Ficha' : 'Record'}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Progress Meter inside Pet Palette (zero dead empty bottom!) */}
            <div className="hq-dc2-pet-foot">
              <div className="flex items-center justify-between text-[9.5px] font-mono text-slate-300/80 mb-1.5">
                <span>{es ? 'PROGRESO ÁLBUM' : 'ALBUM PROGRESS'}</span>
                <strong className="text-[#f4d48c]">{unlockedCount} / 8</strong>
              </div>
              <div className="hq-dc2-mini-rail">
                <i style={{ width: `${(unlockedCount / 8) * 100}%` }} />
              </div>
              <div className="flex items-center justify-between text-[9.5px] font-mono text-slate-400 mt-1.5">
                <span>{es ? 'Modos superados' : 'Modes cleared'}</span>
                <span>{state.modesCleared.length} / 6</span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ARCHIVE TAB */}
      {tab === 'archive' && (
        <div className="hq-dc2-archive">
          {archiveDates.map((dk) => {
            const m = getModeForDate(dk);
            const done = state.history[dk];
            return (
              <button
                key={dk}
                type="button"
                onClick={() => {
                  setSelectedDate(dk);
                  setOverrideMode(null);
                  setTab('play');
                }}
                className={`hq-dc2-arch-card ${done ? 'is-done' : ''}`}
              >
                <span className="hq-dc2-arch-ico">{MODE_ICONS[m]}</span>
                <div className="font-mono text-[10px] text-[#8ecaff]">{dk}</div>
                <strong className="font-serif text-[14.5px] text-[#fff5dd] mt-1 block">
                  {es ? DAILY_MODE_META[m].labelEs : DAILY_MODE_META[m].labelEn}
                </strong>
                <span className="font-mono text-[9.5px] mt-2 inline-block text-[#f0cf88]">
                  {done ? `✓ ${done.token}` : (es ? 'Jugar →' : 'Play →')}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ACHIEVEMENTS ALBUM */}
      {tab === 'achievements' && (
        <div className="hq-dc2-album">
          {achievements.map((a) => (
            <div key={a.id} className={`hq-dc2-medal ${a.unlocked ? 'is-unlocked' : ''}`}>
              <span className="hq-dc2-medal-orb">{a.glyph}</span>
              <div>
                <strong className="font-serif text-[15.5px] text-[#fff5dd] block">{es ? a.titleEs : a.titleEn}</strong>
                <p className="text-[11px] text-slate-300/80 mt-0.5 leading-snug">{es ? a.descEs : a.descEn}</p>
                <span className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-[#f0cf88] block mt-1.5">
                  {a.unlocked ? (es ? '✦ Desbloqueado' : '✦ Unlocked') : (es ? 'Por conseguir' : 'Locked')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LOCAL RANKING */}
      {tab === 'ranking' && (
        <div className="hq-dc2-rank-wrap">
          <p className="text-[11.5px] text-slate-300/80 mb-3">
            {es
              ? 'Clasificación guardada localmente en este dispositivo (sin cuentas ni servidor).'
              : 'Local ranking persisted on this device (no accounts).'}
          </p>
          {state.localRanking.length === 0 ? (
            <div className="hq-dc2-clue-card">
              {es ? 'Completa tu primer reto para inaugurar el historial.' : 'Finish a challenge to populate your local log.'}
            </div>
          ) : (
            <div className="hq-dc2-opts">
              {state.localRanking.map((r, i) => (
                <div key={r.id} className="hq-dc2-opt" style={{ cursor: 'default' }}>
                  <span className="hq-dc2-opt-num">#{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <strong className="truncate">{r.label}</strong>
                    <small>{r.date} · {DAILY_MODE_META[r.mode].code}</small>
                  </span>
                  <span className="font-mono text-[11px] text-[#f4d48c] shrink-0">{r.score} pts</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

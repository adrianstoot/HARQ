import React, { useMemo, useState } from 'react';
import { ArrowRight, Compass, X } from 'lucide-react';
import type { Language } from '@/types/harq';
import {
  COUNTRY_GEOLOGY_PROFILES,
  GEO_QUIZ_ITEMS,
  GEOLOGY_STRATA,
  WORLD_RIVERS,
  computeClimateAndSolar,
} from '@/data/worldGeography';
import { ambientAudio } from '@/utils/ambientAudio';

export interface GeoLayersState {
  geoMode: boolean;
  hideWorksInGeo: boolean;
  rivers: boolean;
  deserts: boolean;
  ranges: boolean;
  peaks: boolean;
  maritime: boolean;
  geology: boolean;
}

interface GeoPetPaletteProps {
  open: boolean;
  lang: Language;
  layers: GeoLayersState;
  currentLat: number;
  onToggleOpen: () => void;
  onClose: () => void;
  onChangeLayers: (patch: Partial<GeoLayersState>) => void;
  onFlyTo: (lng: number, lat: number, zoom?: number) => void;
  onOpenTrueSize: () => void;
}

type GeoSubView = 'none' | 'layers' | 'geology' | 'climate' | 'game';

function GeoWingSvg() {
  const rim =
    'M 42 18 C 96 38, 184 36, 232 18 C 258 18, 272 54, 266 96 C 258 164, 258 456, 266 524 C 272 566, 258 602, 232 602 C 184 584, 96 582, 42 602 C 18 602, 8 566, 14 524 C 22 456, 22 164, 14 96 C 8 54, 18 18, 42 18 Z';
  return (
    <svg className="hq-gwing-svg" viewBox="0 0 280 620" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="hqWingGrad-geo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9cd0ff" stopOpacity="0.88" />
          <stop offset="48%" stopColor="#5a8fc8" stopOpacity="0.45" />
          <stop offset="86%" stopColor="#e8c882" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#9cd0ff" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id="hqWingFill-geo" cx="50%" cy="18%" r="82%">
          <stop offset="0%" stopColor="#162942" stopOpacity="0.6" />
          <stop offset="65%" stopColor="#0a1322" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#070d18" stopOpacity="0.66" />
        </radialGradient>
      </defs>
      <path d={rim} fill="url(#hqWingFill-geo)" stroke="url(#hqWingGrad-geo)" strokeWidth="1.4" />
      <path d={rim} fill="none" stroke="#9cd0ff" strokeOpacity="0.16" strokeWidth="6" />
    </svg>
  );
}

/**
 * Unified GEO Pet Palette — sculpted identically to the Time Travel organic wing.
 * Lives ABOVE Time Travel on the left side of the Globe.
 * Primary flow: [True Size] button + [Geography] button that reveals GIS layers on click.
 */
export const GeoPetPalette: React.FC<GeoPetPaletteProps> = ({
  open,
  lang,
  layers,
  currentLat,
  onToggleOpen,
  onClose,
  onChangeLayers,
  onFlyTo,
  onOpenTrueSize,
}) => {
  const es = lang === 'es';
  const [sub, setSub] = useState<GeoSubView>('none');
  const [selectedIso, setSelectedIso] = useState('ES');
  const [dayOfYear, setDayOfYear] = useState(172);
  const [solarHour, setSolarHour] = useState(12);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  const activeLayerCount =
    Number(layers.rivers) +
    Number(layers.deserts) +
    Number(layers.ranges) +
    Number(layers.peaks) +
    Number(layers.maritime) +
    Number(layers.geology);

  const selectedGeo = useMemo(
    () => COUNTRY_GEOLOGY_PROFILES.find((p) => p.iso === selectedIso) ?? COUNTRY_GEOLOGY_PROFILES[0],
    [selectedIso],
  );
  const climate = useMemo(
    () => computeClimateAndSolar(currentLat, dayOfYear, solarHour),
    [currentLat, dayOfYear, solarHour],
  );
  const quizItem = GEO_QUIZ_ITEMS[quizIdx % GEO_QUIZ_ITEMS.length];

  const toggle = (key: keyof GeoLayersState) => {
    ambientAudio.playSubtleClick();
    onChangeLayers({ [key]: !layers[key] });
  };

  // Collapsed state: matches exact Time Travel / Daily Challenge `.hq-pet-palette` silhouette
  if (!open) {
    return (
      <button
        type="button"
        data-harq-geo-toggle
        onClick={() => {
          ambientAudio.playSubtleClick();
          onToggleOpen();
        }}
        className="hq-pet-palette is-timeline"
      >
        <div className="hq-pet-top">
          <span className="hq-pet-kicker">
            <Compass size={12} className="hq-pet-ico" />
            <span>GEO</span>
          </span>
          <span className={`hq-pet-badge ${activeLayerCount > 0 ? 'is-done' : ''}`}>
            {activeLayerCount > 0
              ? `${activeLayerCount} ON`
              : (es ? 'Atlas' : 'Atlas')}
          </span>
        </div>
        <div className="hq-pet-title">
          {es ? 'True Size · Geografía' : 'True Size · Geography'}
        </div>
        <div className="hq-pet-foot">
          <span className="hq-pet-sub">
            {es ? 'Ríos · Relieve · Geología' : 'Rivers · Relief · Geology'}
          </span>
          <span className="hq-pet-go">
            {es ? 'Abrir' : 'Open'}
            <ArrowRight size={11} />
          </span>
        </div>
      </button>
    );
  }

  const monthNames = es
    ? ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabel = monthNames[Math.min(11, Math.floor(((dayOfYear - 1) / 365) * 12))];

  // Expanded state: 100% IDENTICAL `.hq-gwing.is-left` sculpted wing as Time Travel
  return (
    <aside
      data-harq-geo-palette
      aria-label={es ? 'Paleta GEO' : 'GEO Palette'}
      className="hq-gwing is-left"
    >
      <GeoWingSvg />
      <div className="hq-gwing-glass" aria-hidden="true" />

      <div className="hq-gwing-inner">
        <div className="hq-gwing-head-row">
          <span className="hq-gwing-label">
            {es ? 'GEO · Atlas físico' : 'GEO · Physical atlas'}
          </span>
          <button
            type="button"
            className="hq-gwing-collapse"
            onClick={onClose}
            aria-label={es ? 'Cerrar GEO' : 'Close GEO'}
          >
            <X size={12} />
          </button>
        </div>

        {/* Hero Readout matching `.hq-tt-hero` */}
        <div className="hq-tt-hero">
          <span
            style={{
              width: 28,
              height: 19,
              display: 'grid',
              placeItems: 'center',
              border: '1px solid rgba(240, 206, 132, 0.5)',
              background: 'rgba(228, 197, 135, 0.14)',
              color: '#f5d996',
              flexShrink: 0,
            }}
          >
            <Compass size={12} />
          </span>
          <div className="min-w-0">
            <div className="hq-tt-title">TERRA · GIS</div>
            <div className="hq-tt-meta truncate">
              {es
                ? `Mercator · ${activeLayerCount} capas activas`
                : `Mercator · ${activeLayerCount} active layers`}
            </div>
          </div>
        </div>

        {/* 1. Primary gold CTA: True Size of the Map (identical to Time Travel "Simular expansión") */}
        <div className="space-y-1.5 pt-1">
          <button
            type="button"
            data-geo-open-truesize
            onClick={() => {
              ambientAudio.playSubtleClick();
              onOpenTrueSize();
            }}
            className="hq-tt-cta"
          >
            <span>{es ? 'True Size del mapa' : 'True Size of the Map'}</span>
          </button>

          {/* 2. Geography button — reveals Geography & Geology controls on click */}
          <button
            type="button"
            data-geo-open-geography
            aria-pressed={sub !== 'none'}
            onClick={() => {
              ambientAudio.playSubtleClick();
              setSub((prev) => (prev === 'none' ? 'layers' : 'none'));
            }}
            className={`hq-gpill w-full py-1.5 text-center ${sub !== 'none' ? 'is-active' : ''}`}
          >
            {es ? 'Geografía' : 'Geography'}
          </button>
        </div>

        {/* Geography panel expands cleanly inside the same wing only when Geography is clicked */}
        {sub !== 'none' && (
          <>
            <div className="hq-gwing-rule my-1" />

            {/* Compact 4-tab strip matching `.hq-gpill` */}
            <div className="grid grid-cols-4 gap-1" role="tablist">
              {([
                { id: 'layers' as GeoSubView, label: es ? 'Capas' : 'Layers' },
                { id: 'geology' as GeoSubView, label: es ? 'Geol.' : 'Geol.' },
                { id: 'climate' as GeoSubView, label: es ? 'Clima' : 'Sun' },
                { id: 'game' as GeoSubView, label: es ? 'Juego' : 'Quiz' },
              ]).map((tb) => (
                <button
                  key={tb.id}
                  type="button"
                  role="tab"
                  aria-selected={sub === tb.id}
                  onClick={() => {
                    ambientAudio.playSubtleClick();
                    setSub(tb.id);
                  }}
                  className={`hq-gpill text-center ${sub === tb.id ? 'is-active' : ''}`}
                >
                  {tb.label}
                </button>
              ))}
            </div>

            {sub === 'layers' && (
              <div className="space-y-1.5 pt-0.5">
                <button
                  type="button"
                  data-geo-toggle-hide-works
                  aria-pressed={layers.hideWorksInGeo}
                  onClick={() => toggle('hideWorksInGeo')}
                  className={`hq-gpill w-full flex items-center justify-between ${layers.hideWorksInGeo ? 'is-active' : ''}`}
                >
                  <span>{es ? 'Solo Geografía (ocultar obras)' : 'Hide works (Geo only)'}</span>
                  <span>{layers.hideWorksInGeo ? 'ON' : 'OFF'}</span>
                </button>

                <div className="grid grid-cols-2 gap-1">
                  {([
                    { key: 'rivers' as const, label: es ? 'Ríos' : 'Rivers' },
                    { key: 'deserts' as const, label: es ? 'Desiertos' : 'Deserts' },
                    { key: 'ranges' as const, label: es ? 'Cordilleras' : 'Ranges' },
                    { key: 'peaks' as const, label: es ? 'Cumbres' : 'Peaks' },
                    { key: 'maritime' as const, label: es ? 'Marítimo' : 'Maritime' },
                    { key: 'geology' as const, label: es ? 'Geología' : 'Geology' },
                  ]).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      data-geo-layer={item.key}
                      aria-pressed={layers[item.key]}
                      onClick={() => toggle(item.key)}
                      className={`hq-gpill text-center ${layers[item.key] ? 'is-active' : ''}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1 pt-0.5">
                  {WORLD_RIVERS.slice(0, 6).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        onChangeLayers({ rivers: true });
                        const mid = r.coords[Math.floor(r.coords.length / 2)];
                        onFlyTo(mid[0], mid[1], 4.2);
                      }}
                      className="hq-gpill text-center truncate"
                    >
                      {r.name[es ? 'es' : 'en']}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sub === 'geology' && (
              <div className="space-y-1.5 pt-0.5">
                <select
                  value={selectedIso}
                  onChange={(e) => {
                    setSelectedIso(e.target.value);
                    onChangeLayers({ geology: true, peaks: true });
                  }}
                  aria-label={es ? 'Seleccionar país' : 'Select country'}
                  className="hq-gwing-select"
                >
                  {COUNTRY_GEOLOGY_PROFILES.map((p) => (
                    <option key={p.iso} value={p.iso} className="bg-[#09111e] text-white">
                      {p.name[es ? 'es' : 'en']} · {p.highestElevM.toLocaleString()} m
                    </option>
                  ))}
                </select>
                <div className="hq-tt-hero" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 3 }}>
                  <div className="hq-tt-meta" style={{ color: '#f5d996' }}>▲ {selectedGeo.highestPeak}</div>
                  <div className="text-[10px] leading-snug text-slate-200/85">{selectedGeo.dominantRock[es ? 'es' : 'en']}</div>
                  <div className="text-[10px] leading-snug text-amber-200/80">{selectedGeo.stoneArchitecture[es ? 'es' : 'en']}</div>
                </div>
                <div className="space-y-1">
                  {GEOLOGY_STRATA.slice(0, 4).map((st) => (
                    <div key={st.id} className="flex items-center gap-1.5 text-[9.5px] font-mono text-slate-200/80">
                      <span style={{ width: 8, height: 8, background: st.color, flexShrink: 0 }} aria-hidden="true" />
                      <span className="truncate flex-1">{st.period}</span>
                      <span className="opacity-60">{st.ageMa}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sub === 'climate' && (
              <div className="space-y-1.5 pt-0.5">
                <div className="hq-tt-hero" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                  <div className="hq-tt-title">☀ {climate.solarElevationDeg}° · {monthLabel} {String(solarHour).padStart(2, '0')}:00</div>
                  <div className="hq-tt-meta">{climate.zone[es ? 'es' : 'en']}</div>
                </div>
                <p className="text-[10px] leading-snug text-slate-300/82">{climate.archResponse[es ? 'es' : 'en']}</p>
                <label className="block text-[9.5px] font-mono text-amber-200/80">
                  {es ? `Mes (${monthLabel})` : `Month (${monthLabel})`}
                  <input type="range" min={1} max={365} value={dayOfYear} onChange={(e) => setDayOfYear(Number(e.target.value))} className="w-full accent-[#e4c587]" />
                </label>
                <label className="block text-[9.5px] font-mono text-sky-200/80">
                  {es ? `Hora solar (${solarHour}:00)` : `Solar hour (${solarHour}:00)`}
                  <input type="range" min={0} max={23} value={solarHour} onChange={(e) => setSolarHour(Number(e.target.value))} className="w-full accent-[#7dd3fc]" />
                </label>
              </div>
            )}

            {sub === 'game' && (
              <div className="space-y-1.5 pt-0.5">
                <div className="hq-gwing-head-row">
                  <span className="hq-gwing-label">{es ? 'Reto Geo' : 'Geo Quiz'}</span>
                  <span className="text-[9.5px] font-mono text-[#e4c587]">{quizScore} pts</span>
                </div>
                <p className="text-[10.5px] leading-snug text-slate-100/90">{quizItem.prompt[es ? 'es' : 'en']}</p>
                <div className="grid gap-1">
                  {quizItem.options.map((opt, idx) => {
                    const show = quizPicked !== null;
                    const isRight = idx === quizItem.correctIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={show}
                        onClick={() => {
                          setQuizPicked(idx);
                          if (isRight) setQuizScore((s) => s + 1);
                          onChangeLayers({
                            rivers: quizItem.kind === 'river' ? true : layers.rivers,
                            deserts: quizItem.kind === 'desert' ? true : layers.deserts,
                            ranges: quizItem.kind === 'range' ? true : layers.ranges,
                          });
                          onFlyTo(quizItem.flyTo[0], quizItem.flyTo[1], 4.2);
                        }}
                        className={`hq-gpill w-full text-left ${show && isRight ? 'is-active' : ''}`}
                        style={show && quizPicked === idx && !isRight ? { borderColor: '#f87171', color: '#fecaca' } : undefined}
                      >
                        {opt[es ? 'es' : 'en']}
                      </button>
                    );
                  })}
                </div>
                {quizPicked !== null && (
                  <button
                    type="button"
                    onClick={() => { setQuizIdx((i) => i + 1); setQuizPicked(null); }}
                    className="hq-tt-cta"
                  >
                    {es ? 'Siguiente →' : 'Next →'}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};

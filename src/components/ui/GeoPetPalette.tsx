import React, { useMemo, useState } from 'react';
import {
  Compass,
  Droplets,
  Gamepad2,
  Layers,
  Mountain,
  Navigation,
  Sun,
  X,
} from 'lucide-react';
import type { Language } from '@/types/harq';
import {
  COUNTRY_GEOLOGY_PROFILES,
  GEO_QUIZ_ITEMS,
  GEOLOGY_STRATA,
  WORLD_DESERTS,
  WORLD_RIVERS,
  computeClimateAndSolar,
} from '@/data/worldGeography';
import { WORLD_COUNTRY_PEAKS } from '@/three/worldPeaksLayer';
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
  onClose: () => void;
  onChangeLayers: (patch: Partial<GeoLayersState>) => void;
  onFlyTo: (lng: number, lat: number, zoom?: number) => void;
  onOpenTrueSize: () => void;
}

type GeoTab = 'layers' | 'geology' | 'climate' | 'game';

export const GeoPetPalette: React.FC<GeoPetPaletteProps> = ({
  open,
  lang,
  layers,
  currentLat,
  onClose,
  onChangeLayers,
  onFlyTo,
  onOpenTrueSize,
}) => {
  const es = lang === 'es';
  const [tab, setTab] = useState<GeoTab>('layers');
  const [selectedIso, setSelectedIso] = useState('ES');
  const [dayOfYear, setDayOfYear] = useState(172); // Summer solstice default
  const [solarHour, setSolarHour] = useState(12);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  const selectedGeo = useMemo(
    () => COUNTRY_GEOLOGY_PROFILES.find((p) => p.iso === selectedIso) ?? COUNTRY_GEOLOGY_PROFILES[0],
    [selectedIso],
  );
  const climate = useMemo(
    () => computeClimateAndSolar(currentLat, dayOfYear, solarHour),
    [currentLat, dayOfYear, solarHour],
  );
  const quizItem = GEO_QUIZ_ITEMS[quizIdx % GEO_QUIZ_ITEMS.length];

  if (!open) return null;

  const toggle = (key: keyof GeoLayersState) => {
    ambientAudio.playSubtleClick();
    onChangeLayers({ [key]: !layers[key] });
  };

  const monthNames = es
    ? ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabel = monthNames[Math.min(11, Math.floor(((dayOfYear - 1) / 365) * 12))];

  return (
    <aside
      data-harq-geo-palette
      aria-label={es ? 'Pet Palette Geografía y Geología' : 'Geography & Geology Pet Palette'}
      style={{
        position: 'fixed',
        top: 112,
        right: 16,
        bottom: 84,
        width: 'min(360px, calc(100vw - 24px))',
        zIndex: 48,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 22,
        background: 'linear-gradient(160deg, rgba(10, 17, 29, 0.9) 0%, rgba(7, 11, 19, 0.94) 100%)',
        border: '1px solid rgba(125, 211, 252, 0.34)',
        borderBottomColor: 'rgba(228, 197, 135, 0.55)',
        backdropFilter: 'blur(24px) saturate(140%)',
        WebkitBackdropFilter: 'blur(24px) saturate(140%)',
        boxShadow: '0 24px 64px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
        color: '#f2efe7',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid rgba(125,211,252,0.18)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 26, height: 26, borderRadius: 9999, display: 'grid', placeItems: 'center', background: 'rgba(56,189,248,0.16)', border: '1px solid rgba(125,211,252,0.45)', color: '#7dd3fc' }}>
            <Compass size={14} />
          </span>
          <div>
            <div style={{ fontFamily: 'var(--at-mono)', fontSize: 9.5, letterSpacing: '0.18em', color: '#7dd3fc', textTransform: 'uppercase' }}>
              {es ? 'GIS · RELIEVE · GEOLOGÍA' : 'GIS · RELIEF · GEOLOGY'}
            </div>
            <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 18, fontWeight: 600, lineHeight: 1.05, color: '#fff8ea' }}>
              {es ? 'Atlas Geográfico' : 'Geography Atlas'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={es ? 'Cerrar panel geográfico' : 'Close geography panel'}
          style={{ width: 32, height: 32, borderRadius: 9999, border: '1px solid rgba(255,255,255,0.16)', background: 'rgba(255,255,255,0.04)', color: '#e2e8f0', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
        >
          <X size={14} />
        </button>
      </div>

      {/* Tabs */}
      <div role="tablist" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        {([
          { id: 'layers' as GeoTab, icon: <Layers size={12} />, label: es ? 'Capas' : 'Layers' },
          { id: 'geology' as GeoTab, icon: <Mountain size={12} />, label: es ? 'Geología' : 'Geology' },
          { id: 'climate' as GeoTab, icon: <Sun size={12} />, label: es ? 'Clima' : 'Climate' },
          { id: 'game' as GeoTab, icon: <Gamepad2 size={12} />, label: es ? 'Juego' : 'Game' },
        ]).map((tb) => {
          const active = tab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => { ambientAudio.playSubtleClick(); setTab(tb.id); }}
              style={{
                minHeight: 34,
                borderRadius: 9999,
                border: `1px solid ${active ? 'rgba(228,197,135,0.75)' : 'rgba(255,255,255,0.12)'}`,
                background: active ? 'rgba(228,197,135,0.18)' : 'rgba(255,255,255,0.03)',
                color: active ? '#fff4d4' : '#cbd5e1',
                fontSize: 10.5,
                fontFamily: 'var(--at-mono)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                cursor: 'pointer',
              }}
            >
              {tb.icon}
              <span>{tb.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Body */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {tab === 'layers' && (
          <>
            {/* Master Geography Focus toggle (hides works when desired) */}
            <button
              type="button"
              data-geo-toggle-hide-works
              aria-pressed={layers.hideWorksInGeo}
              onClick={() => toggle('hideWorksInGeo')}
              style={{
                padding: '10px 12px',
                borderRadius: 14,
                border: `1px solid ${layers.hideWorksInGeo ? 'rgba(56,189,248,0.75)' : 'rgba(255,255,255,0.14)'}`,
                background: layers.hideWorksInGeo ? 'rgba(56,189,248,0.16)' : 'rgba(255,255,255,0.04)',
                color: '#f8fafc',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>
                  {es ? 'Despejar obras (solo Geografía)' : 'Hide works (Geography focus)'}
                </div>
                <div style={{ fontSize: 10.5, opacity: 0.72 }}>
                  {es ? 'Mantiene nombres de países y limpia el globo' : 'Keeps country labels & clears clutter'}
                </div>
              </div>
              <span style={{ fontFamily: 'var(--at-mono)', fontSize: 10, color: layers.hideWorksInGeo ? '#7dd3fc' : '#94a3b8' }}>
                {layers.hideWorksInGeo ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* Layer Toggle Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
              {([
                { key: 'rivers' as const, label: es ? 'Ríos animados' : 'Animated rivers', sub: `${WORLD_RIVERS.length} ${es ? 'cuencas' : 'basins'}`, accent: '#7dd3fc' },
                { key: 'ranges' as const, label: es ? 'Cordilleras' : 'Mountain ranges', sub: es ? 'crestas + pasos' : 'crests + passes', accent: '#f3c19e' },
                { key: 'peaks' as const, label: es ? 'Cumbres máx.' : 'Highest peaks', sub: `${WORLD_COUNTRY_PEAKS.length} ${es ? 'picos (m)' : 'peaks (m)'}`, accent: '#e4c587' },
                { key: 'deserts' as const, label: es ? 'Desiertos' : 'Deserts', sub: `${WORLD_DESERTS.length} ${es ? 'zonas' : 'zones'}`, accent: '#f1c77d' },
                { key: 'maritime' as const, label: es ? 'Rutas marítimas' : 'Sea routes', sub: es ? 'barcos + puertos' : 'ships + ports', accent: '#93c5fd' },
                { key: 'geology' as const, label: es ? 'Geología base' : 'Geology tint', sub: es ? 'litología país' : 'country lithology', accent: '#c084fc' },
              ]).map((item) => {
                const active = layers[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    data-geo-layer={item.key}
                    aria-pressed={active}
                    onClick={() => toggle(item.key)}
                    style={{
                      padding: '10px',
                      borderRadius: 14,
                      border: `1px solid ${active ? item.accent : 'rgba(255,255,255,0.12)'}`,
                      background: active ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)',
                      color: '#f4f1ea',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: active ? item.accent : '#f1f5f9' }}>{item.label}</div>
                    <div style={{ fontSize: 10, opacity: 0.68, fontFamily: 'var(--at-mono)' }}>{item.sub}</div>
                  </button>
                );
              })}
            </div>

            {/* True Size integrated launcher (replaces standalone GEO tab!) */}
            <button
              type="button"
              data-geo-open-truesize
              onClick={() => { ambientAudio.playSubtleClick(); onOpenTrueSize(); }}
              style={{
                minHeight: 42,
                padding: '0 14px',
                borderRadius: 14,
                border: '1px solid rgba(228,197,135,0.72)',
                background: 'linear-gradient(135deg, rgba(228,197,135,0.24), rgba(145,110,48,0.16))',
                color: '#fff4d4',
                fontSize: 12,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <span>{es ? 'True Size · Comparar áreas reales (Mercator)' : 'True Size · Real area comparison'}</span>
              <Navigation size={14} />
            </button>

            {/* Quick Rivers jump list */}
            <div>
              <div style={{ fontFamily: 'var(--at-mono)', fontSize: 9.5, letterSpacing: '0.14em', color: '#7dd3fc', marginBottom: 6 }}>
                <Droplets size={11} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
                {es ? 'VOLAR A RÍOS CLAVE' : 'FLY TO KEY RIVERS'}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {WORLD_RIVERS.slice(0, 8).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      onChangeLayers({ rivers: true });
                      const mid = r.coords[Math.floor(r.coords.length / 2)];
                      onFlyTo(mid[0], mid[1], 4.2);
                    }}
                    style={{
                      padding: '4px 9px',
                      borderRadius: 9999,
                      border: '1px solid rgba(125,211,252,0.28)',
                      background: 'rgba(12,24,38,0.72)',
                      color: '#bae6fd',
                      fontSize: 10.5,
                      cursor: 'pointer',
                    }}
                  >
                    {r.name[es ? 'es' : 'en']}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ fontSize: 10, lineHeight: 1.4, opacity: 0.62, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 8 }}>
              {es
                ? 'Referencias cartográficas (sin enlaces externos): Natural Earth, IGN Francia, MITECO/IGN España, USGS National Map y concepto estratigráfico BGS.'
                : 'Cartographic standards (no external links): Natural Earth, IGN France, MITECO/IGN Spain, USGS National Map & BGS stratigraphy concept.'}
            </div>
          </>
        )}

        {tab === 'geology' && (
          <>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'space-between' }}>
              <select
                value={selectedIso}
                onChange={(e) => {
                  setSelectedIso(e.target.value);
                  onChangeLayers({ geology: true, peaks: true });
                }}
                aria-label={es ? 'Seleccionar país para geología' : 'Select country geology'}
                style={{
                  flex: 1,
                  padding: '7px 10px',
                  borderRadius: 10,
                  border: '1px solid rgba(228,197,135,0.42)',
                  background: '#0d1522',
                  color: '#fff6de',
                  fontSize: 12,
                }}
              >
                {COUNTRY_GEOLOGY_PROFILES.map((p) => (
                  <option key={p.iso} value={p.iso}>
                    {p.name[es ? 'es' : 'en']} — {p.highestElevM.toLocaleString()} m
                  </option>
                ))}
              </select>
            </div>

            <div style={{ padding: 11, borderRadius: 14, border: `1px solid ${selectedGeo.tint}88`, background: 'rgba(255,255,255,0.04)', display: 'grid', gap: 5 }}>
              <div style={{ fontFamily: 'var(--at-mono)', fontSize: 10, color: '#e4c587' }}>
                ▲ {selectedGeo.highestPeak} · {selectedGeo.highestElevM.toLocaleString()} m
              </div>
              <div style={{ fontSize: 11.5 }}><strong>{es ? 'Roca dominante:' : 'Dominant rock:'}</strong> {selectedGeo.dominantRock[es ? 'es' : 'en']}</div>
              <div style={{ fontSize: 11.5 }}><strong>{es ? 'Tectónica:' : 'Tectonics:'}</strong> {selectedGeo.tectonicContext[es ? 'es' : 'en']}</div>
              <div style={{ fontSize: 11.5, color: '#d8e9fa' }}><strong>{es ? 'Uso arquitectónico:' : 'Architectural use:'}</strong> {selectedGeo.stoneArchitecture[es ? 'es' : 'en']}</div>
            </div>

            {/* BGS-inspired Stratigraphic Column */}
            <div style={{ fontFamily: 'var(--at-mono)', fontSize: 9.5, letterSpacing: '0.14em', color: '#e4c587' }}>
              {es ? 'COLUMNA ESTRATIGRÁFICA SIMPLIFICADA' : 'SIMPLIFIED STRATIGRAPHIC COLUMN'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {GEOLOGY_STRATA.map((st) => (
                <div key={st.id} style={{ display: 'grid', gridTemplateColumns: '14px 1fr', gap: 8, padding: '7px 9px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <span style={{ borderRadius: 4, background: st.color }} aria-hidden="true" />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 600 }}>
                      <span>{st.period}</span>
                      <span style={{ fontFamily: 'var(--at-mono)', fontSize: 9.5, opacity: 0.7 }}>{st.ageMa}</span>
                    </div>
                    <div style={{ fontSize: 10.5, opacity: 0.8 }}>{st.rock[es ? 'es' : 'en']}</div>
                    <div style={{ fontSize: 10, color: '#e4c587', opacity: 0.9 }}>{st.archUse[es ? 'es' : 'en']}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'climate' && (
          <>
            <div style={{ padding: 12, borderRadius: 14, border: '1px solid rgba(228,197,135,0.34)', background: `linear-gradient(160deg, ${climate.skyTintHex}cc, rgba(8,12,20,0.85))`, display: 'grid', gap: 6 }}>
              <div style={{ fontFamily: 'var(--at-mono)', fontSize: 10, color: '#f5d996', letterSpacing: '0.12em' }}>
                {es ? `LATITUD ACTUAL ${currentLat.toFixed(1)}°` : `CURRENT LATITUDE ${currentLat.toFixed(1)}°`}
              </div>
              <div style={{ fontSize: 22, fontFamily: 'var(--at-mono)', color: '#fff8ea' }}>
                ☀ {climate.solarElevationDeg}° · {monthLabel} {String(solarHour).padStart(2, '0')}:00
              </div>
              <div style={{ fontSize: 11.5, color: '#bae6fd' }}>{climate.daylightHint[es ? 'es' : 'en']}</div>
              <div style={{ fontSize: 11.5 }}><strong>{climate.zone[es ? 'es' : 'en']}</strong></div>
              <div style={{ fontSize: 11.5, lineHeight: 1.45, opacity: 0.9 }}>{climate.archResponse[es ? 'es' : 'en']}</div>
            </div>

            <label style={{ display: 'grid', gap: 4, fontSize: 11 }}>
              <span style={{ fontFamily: 'var(--at-mono)', color: '#e4c587' }}>{es ? `Día del año (${monthLabel} · #${dayOfYear})` : `Day of year (${monthLabel} · #${dayOfYear})`}</span>
              <input type="range" min={1} max={365} value={dayOfYear} onChange={(e) => setDayOfYear(Number(e.target.value))} style={{ accentColor: '#e4c587' }} />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 11 }}>
              <span style={{ fontFamily: 'var(--at-mono)', color: '#7dd3fc' }}>{es ? `Hora solar (${solarHour}:00)` : `Solar hour (${solarHour}:00)`}</span>
              <input type="range" min={0} max={23} value={solarHour} onChange={(e) => setSolarHour(Number(e.target.value))} style={{ accentColor: '#7dd3fc' }} />
            </label>
          </>
        )}

        {tab === 'game' && (
          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--at-mono)', fontSize: 10.5, color: '#e4c587' }}>
              <span>{es ? 'JUEGO GEOGRÁFICO' : 'GEOGRAPHY GAME'}</span>
              <span>{es ? `Puntos: ${quizScore}` : `Score: ${quizScore}`}</span>
            </div>
            <div style={{ padding: 12, borderRadius: 14, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', fontSize: 12.5, lineHeight: 1.45 }}>
              {quizItem.prompt[es ? 'es' : 'en']}
            </div>
            <div style={{ display: 'grid', gap: 6 }}>
              {quizItem.options.map((opt, idx) => {
                const picked = quizPicked === idx;
                const isRight = idx === quizItem.correctIdx;
                const show = quizPicked !== null;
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
                    style={{
                      minHeight: 38,
                      padding: '8px 12px',
                      borderRadius: 12,
                      border: `1px solid ${show ? (isRight ? '#34d399' : picked ? '#f87171' : 'rgba(255,255,255,0.1)') : 'rgba(255,255,255,0.16)'}`,
                      background: show && isRight ? 'rgba(52,211,153,0.18)' : show && picked ? 'rgba(248,113,113,0.18)' : 'rgba(255,255,255,0.04)',
                      color: '#f8fafc',
                      textAlign: 'left',
                      fontSize: 12,
                      cursor: show ? 'default' : 'pointer',
                    }}
                  >
                    {opt[es ? 'es' : 'en']}
                  </button>
                );
              })}
            </div>
            {quizPicked !== null && (
              <div style={{ padding: 10, borderRadius: 12, background: 'rgba(125,211,252,0.1)', border: '1px solid rgba(125,211,252,0.3)', fontSize: 11.5, display: 'grid', gap: 8 }}>
                <span>{quizItem.fact[es ? 'es' : 'en']}</span>
                <button
                  type="button"
                  onClick={() => { setQuizIdx((i) => i + 1); setQuizPicked(null); }}
                  style={{ minHeight: 34, borderRadius: 9999, border: '1px solid rgba(228,197,135,0.75)', background: 'rgba(228,197,135,0.18)', color: '#fff6de', fontSize: 11.5, cursor: 'pointer' }}
                >
                  {es ? 'Siguiente pregunta →' : 'Next question →'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};

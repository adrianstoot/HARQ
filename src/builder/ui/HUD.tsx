import React, { useState } from 'react';
import {
  BookOpen,
  CloudRain,
  Coins,
  Film,
  Pause,
  Play,
  SlidersHorizontal,
  Sun,
  Users,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import {
  BUILDER_PHASES,
  ROLES,
  TOOL_ORDER,
  type BuilderPhaseId,
  type BuilderSnapshot,
  type CinematicId,
  type CrewSpecialty,
  type GraphicsSettings,
  type ResourceKey,
  type SimSpeed,
  type ToolId,
  type UpgradeId,
} from '../types';
import { RESOURCE_CATALOG } from '../gameplay/EconomyManager';
import { CINEMATICS } from '../gameplay/Cinematics';
import './constructor.css';

interface HUDProps {
  snap: BuilderSnapshot;
  loading: boolean;
  loadProgress: number;
  loadLabel: string;
  tabulaeOpen: boolean;
  onToggleTabulae: (open?: boolean) => void;
  onSelectPhase: (p: BuilderPhaseId) => void;
  onSelectTool: (t: ToolId) => void;
  onSetSpeed: (s: SimSpeed) => void;
  onToggleSound: () => void;
  onTogglePause: () => void;
  onOrderResource: (r: ResourceKey) => void;
  onHire: (s: CrewSpecialty) => void;
  onFire: (s: CrewSpecialty) => void;
  onAssignCrew: (s: CrewSpecialty, p: BuilderPhaseId) => void;
  onBuyUpgrade: (u: UpgradeId) => void;
  onResolveInspection: () => void;
  onPlayCinematic: (id: CinematicId) => void;
  onStopCinematic: () => void;
  onStartTimelapse: () => void;
  onUpdateGraphics: (patch: Partial<GraphicsSettings>) => void;
  onOpenPantheonRecord: () => void;
  onBack: () => void;
  onCopyUe5Launcher: () => void;
  xrayActive: boolean;
  onToggleXRay: () => void;
  scaleVisible: boolean;
  onToggleScale: () => void;
  crewVisible: boolean;
  onToggleCrew: () => void;
  secBoxOpen: boolean;
  secBoxFull: { minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number };
  secBoxState: { enabled: boolean; inverted: boolean; minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number };
  onToggleSecBox: () => void;
  onChangeSecBox: (patch: Partial<{ minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number }>) => void;
  onInvertSecBox: () => void;
  onResetSecBox: () => void;
  onTestAcoustics: (preset: 'pantheon' | 'basilica' | 'plaza') => void;
}

type TabKey = 'planos' | 'economia' | 'plantilla' | 'campana' | 'cinematicas' | 'ajustes';

export const HUD: React.FC<HUDProps> = (props) => {
  const { snap, loading, loadProgress, loadLabel, tabulaeOpen } = props;
  const [tab, setTab] = useState<TabKey>('planos');
  const phase = BUILDER_PHASES[snap.phaseId];
  const role = ROLES[snap.roleId];
  const pad = snap.inputMode === 'gamepad';

  // Weather icon
  const WeatherIcon = snap.weather.id === 'pluvia' ? CloudRain : snap.weather.id === 'calidum' ? Wind : Sun;

  // Spirit bubble offset (0..100%, 50% = dead center)
  const bubbleLeft = Math.max(4, Math.min(96, 50 + snap.libellaOffsetMm * 8.5));

  return (
    <>
      {/* ── 1. Asynchronous Golden Blueprint Loading Screen ── */}
      {loading && (
        <div className="cb-loader" data-constructor-loader>
          <svg width="260" height="170" viewBox="0 0 260 170" fill="none" aria-hidden="true">
            <circle className="cb-bp-stroke" cx="130" cy="88" r="56" stroke="#e4c587" strokeWidth="1.5" />
            <circle className="cb-bp-stroke" cx="130" cy="88" r="44" stroke="#85baf0" strokeWidth="1" strokeDasharray="4 4" />
            <path className="cb-bp-stroke" d="M74 88 H186 M130 22 V154" stroke="#e4c587" strokeWidth="0.9" opacity="0.65" />
            <rect className="cb-bp-stroke" x="98" y="18" width="64" height="24" stroke="#e4c587" strokeWidth="1.3" />
            <circle className="cb-bp-stroke" cx="130" cy="88" r="9.5" stroke="#ffe7a6" strokeWidth="1.5" />
          </svg>
          <div className="cb-serif" style={{ fontSize: 18, color: '#f3dfb0' }}>
            CONSTRUCTOR HARQ · PANTEÓN (119 d.C.)
          </div>
          <div className="cb-mono" style={{ fontSize: 11, color: '#9cc7f5' }}>
            {loadLabel} · {Math.round(loadProgress * 100)} %
          </div>
          <div style={{ width: 280, height: 4, background: 'rgba(255,255,255,0.12)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ width: `${Math.round(loadProgress * 100)}%`, height: '100%', background: '#e4c587', transition: 'width 180ms ease' }} />
          </div>
          <p className="cb-serif" style={{ maxWidth: 480, fontSize: 12, color: 'rgba(244,232,204,0.74)', lineHeight: 1.6 }}>
            «Tres virtudes rigen toda edificación: solidez, utilidad y belleza.» — Marco Vitruvio Polión
          </p>
        </div>
      )}

      {/* ── 2. Top Phase 3 Compact Status Bar (Date, Season, Weather, Speed, HS, Crew) ── */}
      {!snap.cinematic && (
        <div className="cb-topstrip cb-glass cb-mono" data-cb-topstrip>
          <span className="cb-topstrip-seg" title="Fecha y hora romana">
            <span>{snap.time.formattedDate}</span>
            <span style={{ color: '#e4c587' }}>({snap.time.seasonLabelEs})</span>
          </span>
          <span className="cb-sep" />
          <span className="cb-topstrip-seg" title={snap.weather.labelEs}>
            <WeatherIcon size={13} color={snap.weather.id === 'pluvia' ? '#8ec5fc' : '#f4cf84'} />
            <span>{snap.weather.labelEs.split('·')[0].trim()}</span>
          </span>
          <span className="cb-sep" />
          <div className="cb-speed-group" role="group" aria-label="Velocidad de simulación">
            {([0, 1, 4, 16] as SimSpeed[]).map((spd) => (
              <button
                key={spd}
                type="button"
                className="cb-chip-btn"
                data-active={snap.time.speed === spd}
                onClick={() => props.onSetSpeed(spd)}
              >
                {spd === 0 ? '0x' : `${spd}x`}
              </button>
            ))}
          </div>
          <span className="cb-sep" />
          <span className="cb-topstrip-seg" title="Tesoro disponible en Sestercios">
            <Coins size={13} color="#e4c587" />
            <strong style={{ color: snap.economy.balanceHs < 10000 ? '#ff8b7b' : '#f6dfab' }}>
              {snap.economy.balanceHs.toLocaleString('es-ES')} HS
            </strong>
          </span>
          <span className="cb-sep" />
          <span className="cb-topstrip-seg" title="Obreros activos en obra">
            <Users size={13} color="#e4c587" />
            <span>{snap.workforce.totalWorkers}</span>
          </span>
          <span className="cb-sep" />
          <button type="button" className="cb-chip-btn" onClick={() => props.onToggleTabulae(true)} data-cb-open-tabulae>
            <BookOpen size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: '-1px' }} />
            Gestión [TAB]
          </button>
          <button type="button" className="cb-chip-btn" onClick={props.onTogglePause} aria-label="Pausa y ajustes">
            {snap.paused ? <Play size={11} /> : <Pause size={11} />}
          </button>
          <button type="button" className="cb-chip-btn" data-active={props.xrayActive} onClick={props.onToggleXRay} title="Escáner GLSL de compresión / tracción">
            Rayos X
          </button>
          <button type="button" className="cb-chip-btn" data-active={props.secBoxOpen} onClick={props.onToggleSecBox} title="Caja de sección libre (6 planos ±X/±Y/±Z)">
            Caja
          </button>
          <button type="button" className="cb-chip-btn" data-active={props.scaleVisible} onClick={props.onToggleScale} title="Silueta humana de escala universal (1,75 m)">
            1,75 m
          </button>
          <button type="button" className="cb-chip-btn" data-active={props.crewVisible} onClick={props.onToggleCrew} title="Mostrar u ocultar cuadrilla y carros de suministro">
            {props.crewVisible ? 'Obra viva' : 'Solo Panteón'}
          </button>
          <button type="button" className="cb-chip-btn" onClick={() => props.onTestAcoustics('pantheon')} title="Escuchar reverberación de la rotonda (Web Audio API)">
            Acústica
          </button>
          <button type="button" className="cb-chip-btn" onClick={props.onToggleSound} aria-label="Audio de obra">
            {snap.soundOn ? <Volume2 size={11} /> : <VolumeX size={11} />}
          </button>
        </div>
      )}

      {/* ── 3. Top-Center Blueprint Project Card ── */}
      {!snap.cinematic && (
        <div className="cb-project-card cb-glass">
          <div className="cb-blueprint-thumb">
            <img src={`${import.meta.env.BASE_URL}assets/works/pantheon-plan-plate.jpg`} alt="Plano técnico del Panteón" />
          </div>
          <div>
            <div className="cb-serif" style={{ fontSize: 12.5, color: '#f8e6be', fontWeight: 600 }}>
              PANTEÓN · FASE {phase.romanNum}: {phase.codeName}
            </div>
            <div className="cb-mono" style={{ fontSize: 10.5, color: 'rgba(236,226,208,0.8)', marginTop: 2 }}>
              {phase.titleEs} ({Math.round(snap.phaseProgress * 100)} %)
            </div>
            <div className="cb-prog-track">
              <div className="cb-prog-fill" style={{ width: `${Math.round(snap.phaseProgress * 100)}%` }} />
            </div>
            <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
              {BUILDER_PHASES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="cb-chip-btn cb-mono"
                  data-active={snap.phaseId === p.id}
                  onClick={() => props.onSelectPhase(p.id)}
                  style={{ padding: '2px 6px', fontSize: 9.5 }}
                >
                  {p.romanNum}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── 4. Top-Right Role Badge + Rotating Brass Compass ── */}
      {!snap.cinematic && (
        <div className="cb-role-card cb-glass">
          <img
            className="cb-role-portrait"
            src={`${import.meta.env.BASE_URL}${role.portrait}`}
            alt={role.esTitle}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="cb-serif" style={{ fontSize: 11, color: '#f3d896', fontWeight: 600 }}>
              {role.latinTitle} · NV {role.level}
            </div>
            <div className="cb-mono" style={{ fontSize: 10, color: '#dfd3be', lineHeight: 1.45, marginTop: 2 }}>
              Ladrillos: {snap.economy.stock.bricks} · Cal: {snap.economy.stock.lime} L<br />
              Mármol: {snap.economy.stock.marble} · Roble: {snap.economy.stock.timber}
            </div>
          </div>
          <svg className="cb-compass" viewBox="0 0 64 64" aria-label="Brújula">
            <circle cx="32" cy="32" r="28" fill="rgba(18,14,10,0.6)" stroke="rgba(228,197,135,0.65)" strokeWidth="1.2" />
            <g transform={`rotate(${-snap.compassDeg} 32 32)`}>
              <polygon points="32,8 36,32 32,29 28,32" fill="#e4c587" />
              <polygon points="32,56 36,32 32,35 28,32" fill="rgba(228,197,135,0.35)" />
            </g>
            <text x="32" y="13" textAnchor="middle" fill="#ffe6ae" fontSize="8" fontFamily="monospace">N</text>
            <text x="54" y="35" textAnchor="middle" fill="#d9cbb0" fontSize="7" fontFamily="monospace">E</text>
            <text x="32" y="57" textAnchor="middle" fill="#d9cbb0" fontSize="7" fontFamily="monospace">S</text>
            <text x="10" y="35" textAnchor="middle" fill="#d9cbb0" fontSize="7" fontFamily="monospace">O</text>
          </svg>
        </div>
      )}

      {/* ── 5. Floating Diegetic Telemetry Readout ── */}
      {!snap.cinematic && snap.alignment.visible && (
        <div className="cb-alignment-tag cb-mono">
          <div style={{ color: '#ffe3a3', fontWeight: 600, marginBottom: 3, fontSize: 10 }}>{snap.alignment.title}</div>
          {snap.alignment.rows.map((r) => (
            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
              <span style={{ color: 'rgba(232,222,204,0.78)' }}>{r.label}:</span>
              <span className={r.tone === 'ok' ? 'cb-align-ok' : r.tone === 'warn' ? 'cb-align-warn' : 'cb-align-gold'}>
                {r.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ── Free 6-Plane CAD Section Box Panel (+X/-X/+Y/-Y/+Z/-Z) ── */}
      {!snap.cinematic && props.secBoxOpen && (
        <aside className="hq-cad-frame hq-secbox-panel" data-section-box-panel aria-label="Caja de sección de 6 planos">
          <div className="hq-secbox-head">
            <span>+ Caja de sección (6 planos)</span>
            <button type="button" className="cb-chip-btn" onClick={props.onToggleSecBox} style={{ padding: '1px 5px' }}>×</button>
          </div>
          {([
            ['+X', 'maxX', props.secBoxFull.minX, props.secBoxFull.maxX, props.secBoxState.maxX],
            ['−X', 'minX', props.secBoxFull.minX, props.secBoxFull.maxX, props.secBoxState.minX],
            ['+Y', 'maxY', props.secBoxFull.minY, props.secBoxFull.maxY, props.secBoxState.maxY],
            ['−Y', 'minY', props.secBoxFull.minY, props.secBoxFull.maxY, props.secBoxState.minY],
            ['+Z', 'maxZ', props.secBoxFull.minZ, props.secBoxFull.maxZ, props.secBoxState.maxZ],
            ['−Z', 'minZ', props.secBoxFull.minZ, props.secBoxFull.maxZ, props.secBoxState.minZ],
          ] as const).map(([lbl, key, minV, maxV, val]) => (
            <label key={key} className="hq-secbox-row">
              <span>{lbl}</span>
              <input
                type="range"
                min={minV}
                max={maxV}
                step={0.5}
                value={val}
                onChange={(e) => props.onChangeSecBox({ [key]: Number(e.target.value) })}
              />
              <strong>{val.toFixed(1)}m</strong>
            </label>
          ))}
          <div className="hq-secbox-actions">
            <button type="button" className="hq-secbox-btn" data-active={props.secBoxState.inverted} onClick={props.onInvertSecBox}>
              {props.secBoxState.inverted ? 'Invertida' : 'Invertir'}
            </button>
            <button type="button" className="hq-secbox-btn" onClick={props.onResetSecBox}>
              Resetear
            </button>
          </div>
        </aside>
      )}

      {/* ── 6. Imperial Inspection Event Card ── */}
      {snap.campaign.activeInspection && !snap.cinematic && (
        <div className="cb-inspection cb-glass">
          <div className="cb-serif" style={{ fontSize: 12, color: snap.campaign.activeInspection.status === 'passed' ? '#8ff0a4' : '#f6b36b' }}>
            {snap.campaign.activeInspection.titleEs}
          </div>
          <p style={{ fontSize: 11, color: '#eadfce', margin: '5px 0 8px', lineHeight: 1.45 }}>
            {snap.campaign.activeInspection.bodyEs}
          </p>
          <button type="button" className="cb-chip-btn" data-active="true" onClick={props.onResolveInspection}>
            {snap.campaign.activeInspection.status === 'passed'
              ? `Aceptar (+${snap.campaign.activeInspection.rewardHs.toLocaleString('es-ES')} HS)`
              : `Asumir corrección (−${snap.campaign.activeInspection.penaltyHs.toLocaleString('es-ES')} HS)`}
          </button>
        </div>
      )}

      {/* ── 7. Bottom-Left Radial Tool Wheel + Hot-Swap Controls ── */}
      {!snap.cinematic && (
        <div className="cb-wheel-wrap">
          <div className="cb-hints cb-glass cb-mono">
            <div style={{ color: '#e4c587', marginBottom: 2 }}>
              {pad ? 'MANDO DETECTADO' : 'TECLADO + RATÓN'} · [Q] Herramienta
            </div>
            <div>{pad ? '[LB/RB] Alinear · [RT] Ejecutar' : '[Rueda] Alinear · [Click/E] Ejecutar'}</div>
            <div>{pad ? '[LS] Mover · [RS] Mirar' : '[WASD/Flechas] Mover · [Arrastrar] Mirar'}</div>
            <div>[X] Recortar · [R] Nivel · [G] Vuelo · [B] Freno</div>
          </div>
          <div className="cb-wheel" aria-label="Rueda de herramientas romanas">
            {TOOL_ORDER.map((tool, i) => {
              const ang = (i / TOOL_ORDER.length) * Math.PI * 2 - Math.PI / 2;
              const x = 56 + Math.cos(ang) * 41;
              const y = 56 + Math.sin(ang) * 41;
              return (
                <button
                  key={tool.id}
                  type="button"
                  className="cb-wheel-btn cb-mono"
                  data-active={snap.toolId === tool.id}
                  title={tool.labelEs}
                  style={{ left: x, top: y }}
                  onClick={() => props.onSelectTool(tool.id)}
                >
                  {tool.keyHint}
                </button>
              );
            })}
            <div className="cb-wheel-hub cb-mono">
              <strong style={{ fontSize: 8.5 }}>{TOOL_ORDER.find((t) => t.id === snap.toolId)?.short}</strong>
              <span style={{ opacity: 0.7 }}>{snap.fps} fps</span>
            </div>
          </div>
        </div>
      )}

      {/* ── 8. Bottom-Center Spirit Bubble Libella + Action Prompt ── */}
      {!snap.cinematic && (
        <div className="cb-bottom-center">
          <div className="cb-libella cb-glass cb-mono">
            <div style={{ fontSize: 9.5, color: snap.libellaLabel === 'DESVIADO' ? '#f6b36b' : '#8ff0a4' }}>
              LIBELLA: {snap.libellaLabel} · ±{snap.toleranceMm.toFixed(1)} mm
              {snap.phaseId === 1 ? ` · DENSIDAD ${snap.concreteDensity}%` : ''}
              {snap.phaseId === 3 ? ` · TENSIÓN ${snap.ropeTensionPct}%` : ''}
            </div>
            <div className="cb-libella-tube">
              <div className="cb-libella-marks" />
              <div className="cb-libella-bubble" style={{ left: `calc(${bubbleLeft}% - 12px)` }} />
            </div>
          </div>
          <div className="cb-prompt-bar cb-glass cb-mono">
            <strong style={{ color: '#ffe3a3' }}>{snap.activePrompt}</strong>
            {snap.secondaryPrompt && <span style={{ opacity: 0.8 }}> · {snap.secondaryPrompt}</span>}
          </div>
        </div>
      )}

      {/* ── 9. Bottom-Right Objectives Panel ── */}
      {!snap.cinematic && (
        <div className="cb-objectives cb-glass">
          <h4 className="cb-serif">OBJETIVOS ACTUALES</h4>
          <ul>
            {phase.objectivesEs.map((obj, idx) => (
              <li key={obj}>
                <span style={{ color: idx < snap.stepDone ? '#8ff0a4' : '#e4c587', marginRight: 6 }}>
                  {idx < snap.stepDone ? '✓' : '—'}
                </span>
                {obj}
              </li>
            ))}
          </ul>
          {snap.economy.stockHalted && (
            <div className="cb-mono" style={{ marginTop: 8, color: '#ff8b7b', fontSize: 10 }}>
              ¡Stock agotado! Pide material en Gestión [TAB].
            </div>
          )}
        </div>
      )}

      {/* ── 10. Toast Feedback ── */}
      {snap.toast && <div className="cb-toast cb-glass cb-mono">{snap.toast}</div>}

      {/* ── 11. Cinematic Letterbox ── */}
      {snap.cinematic && (
        <div className="cb-cine-bar cb-glass">
          <div className="cb-serif" style={{ fontSize: 12.5, color: '#ffe4a8', marginBottom: 4 }}>
            {CINEMATICS[snap.cinematic].titleEs}
          </div>
          <div style={{ fontSize: 12, color: '#f0e7d8', marginBottom: 8 }}>{snap.cinematicCaption}</div>
          <button type="button" className="cb-chip-btn" onClick={props.onStopCinematic}>
            Saltar cinemática [E / Esc]
          </button>
        </div>
      )}

      {/* ── 12. Paused Orbital Menu / Tabulae Constructionis ([TAB]) ── */}
      {(tabulaeOpen || snap.paused) && (
        <div className="cb-modal-backdrop" role="dialog" aria-modal="true" aria-label="Tabulae Constructionis">
          <div className="cb-tabulae">
            <div className="cb-tabulae-head">
              <div>
                <div className="cb-serif" style={{ fontSize: 17, color: '#f6dfb0' }}>
                  TABULAE CONSTRUCTIONIS · PANTEÓN (119–125 d.C.)
                </div>
                <div className="cb-mono" style={{ fontSize: 10.5, color: '#c6ba9f' }}>
                  {snap.economy.lastLedgerNote}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="cb-chip-btn" onClick={props.onOpenPantheonRecord}>
                  Ver Ficha Panteón
                </button>
                <button type="button" className="cb-chip-btn" onClick={props.onBack}>
                  Salir al Globo
                </button>
                <button
                  type="button"
                  className="cb-chip-btn"
                  data-active="true"
                  aria-label="Cerrar Gestión"
                  onClick={() => {
                    props.onToggleTabulae(false);
                    if (snap.paused) props.onTogglePause();
                  }}
                >
                  <X size={13} />
                </button>
              </div>
            </div>

            <div className="cb-tab-bar">
              {(
                [
                  ['planos', 'Planos y Fases'],
                  ['economia', 'Economía / Logística'],
                  ['plantilla', 'Plantilla y Mejoras'],
                  ['campana', 'Plazos e Inspecciones'],
                  ['cinematicas', 'Cinemáticas / Time-Lapse'],
                  ['ajustes', 'Ajustes Gráficos'],
                ] as Array<[TabKey, string]>
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className="cb-chip-btn cb-mono"
                  data-active={tab === k}
                  onClick={() => setTab(k)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="cb-tabulae-body">
              {tab === 'planos' && (
                <div className="cb-grid-2">
                  {BUILDER_PHASES.map((p) => (
                    <div key={p.id} className="cb-card">
                      <div className="cb-serif" style={{ fontSize: 13, color: '#f3d896' }}>
                        Fase {p.romanNum} · {p.titleEs}
                      </div>
                      <p style={{ fontSize: 11.5, color: '#ded4c2', margin: '6px 0' }}>{p.architectNoteEs}</p>
                      <div className="cb-mono" style={{ fontSize: 10, color: '#a89f8e', marginBottom: 8 }}>{p.sourceRef}</div>
                      <button
                        type="button"
                        className="cb-chip-btn"
                        data-active={snap.phaseId === p.id}
                        onClick={() => {
                          props.onSelectPhase(p.id);
                          props.onToggleTabulae(false);
                        }}
                      >
                        Desplazarse a Fase {p.romanNum}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'economia' && (
                <>
                  <div className="cb-card cb-mono" style={{ fontSize: 11.5, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                    <span>Saldo: <strong style={{ color: '#ffe3a3' }}>{snap.economy.balanceHs.toLocaleString('es-ES')} HS</strong></span>
                    <span>Tesoro total: {snap.economy.treasuryGrantHs.toLocaleString('es-ES')} HS</span>
                    <span>Gasto acumulado: {snap.economy.totalSpentHs.toLocaleString('es-ES')} HS</span>
                    <span>Salarios diarios: {snap.economy.dailyWagesHs.toLocaleString('es-ES')} HS/día</span>
                  </div>
                  <div className="cb-grid-2">
                    {(Object.keys(RESOURCE_CATALOG) as ResourceKey[]).map((rk) => {
                      const def = RESOURCE_CATALOG[rk];
                      const cost = Math.round(def.packSize * def.unitHs * 1.14);
                      return (
                        <div key={rk} className="cb-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                          <div className="cb-mono" style={{ fontSize: 11 }}>
                            <div style={{ color: '#f3e5c7', fontWeight: 600 }}>{def.labelEs}</div>
                            <div style={{ color: '#b4a994' }}>Stock: {snap.economy.stock[rk]} · Tránsito: {def.transitDays} días</div>
                          </div>
                          <button type="button" className="cb-chip-btn cb-mono" onClick={() => props.onOrderResource(rk)}>
                            +{def.packSize} ({cost.toLocaleString('es-ES')} HS)
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  {snap.economy.deliveries.length > 0 && (
                    <div className="cb-card cb-mono" style={{ fontSize: 11 }}>
                      <strong style={{ color: '#e4c587' }}>Carros en ruta ({snap.economy.deliveries.length}):</strong>
                      {snap.economy.deliveries.map((d) => (
                        <div key={d.id} style={{ marginTop: 4 }}>
                          #{d.id} · +{d.amount} {RESOURCE_CATALOG[d.resource].labelEs} — {Math.round(d.progress * 100)} %
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {tab === 'plantilla' && (
                <>
                  <div className="cb-grid-2">
                    {snap.workforce.crew.map((slot) => (
                      <div key={slot.specialty} className="cb-card cb-mono" style={{ fontSize: 11 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <strong style={{ color: '#f3d896' }}>{slot.latinPlural} ({slot.labelEs})</strong>
                          <span>{slot.count} activos · {slot.dailyWageHs} HS/día</span>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                          <button type="button" className="cb-chip-btn" onClick={() => props.onHire(slot.specialty)}>+ Contratar</button>
                          <button type="button" className="cb-chip-btn" onClick={() => props.onFire(slot.specialty)}>− Despedir</button>
                          <select
                            className="cb-chip-btn"
                            value={slot.assignedPhase}
                            onChange={(e) => props.onAssignCrew(slot.specialty, Number(e.target.value) as BuilderPhaseId)}
                          >
                            {BUILDER_PHASES.map((p) => (
                              <option key={p.id} value={p.id}>Fase {p.romanNum}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="cb-serif" style={{ fontSize: 12, color: '#e4c587', marginTop: 4 }}>MEJORAS DE OBRA</div>
                  <div className="cb-grid-2">
                    {snap.workforce.upgrades.map((u) => {
                      const cost = Math.round(u.costHs * (1 + u.level * 0.45));
                      return (
                        <div key={u.id} className="cb-card" style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                          <div>
                            <div style={{ fontSize: 11.5, color: '#f4e6c9', fontWeight: 600 }}>{u.labelEs} (Nv {u.level}/{u.maxLevel})</div>
                            <div style={{ fontSize: 10.5, color: '#bdb29c' }}>{u.effectEs}</div>
                          </div>
                          <button
                            type="button"
                            className="cb-chip-btn cb-mono"
                            disabled={u.level >= u.maxLevel}
                            onClick={() => props.onBuyUpgrade(u.id)}
                          >
                            {u.level >= u.maxLevel ? 'MÁX' : `${cost.toLocaleString('es-ES')} HS`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'campana' && (
                <div className="cb-grid-2">
                  {snap.campaign.deadlines.map((dl) => (
                    <div key={dl.phaseId} className="cb-card cb-mono" style={{ fontSize: 11 }}>
                      <div style={{ color: '#f4e4c1', fontWeight: 600 }}>{dl.labelEs}</div>
                      <div style={{ color: '#b4a994', marginTop: 4 }}>
                        Plazo imperial: mes {dl.dueMonth} / {dl.dueYearAd} d.C.
                      </div>
                      <div style={{ marginTop: 4, color: dl.completed ? (dl.onTime ? '#8ff0a4' : '#f6b36b') : '#e4c587' }}>
                        {dl.completed ? (dl.onTime ? 'Completada en plazo' : 'Retrasada') : 'En curso'}
                      </div>
                    </div>
                  ))}
                  <div className="cb-card cb-mono" style={{ fontSize: 11 }}>
                    <strong style={{ color: '#f3d896' }}>Métrica imperial</strong>
                    <div style={{ marginTop: 6 }}>Precisión media: ±{snap.campaign.avgPrecisionMm} mm</div>
                    <div>Reputación vitruviana: {snap.campaign.reputationPts} pts</div>
                    <div>Inspecciones resueltas: {snap.campaign.historyCount}</div>
                  </div>
                </div>
              )}

              {tab === 'cinematicas' && (
                <div className="cb-grid-2">
                  {(Object.keys(CINEMATICS) as CinematicId[]).map((cid) => (
                    <div key={cid} className="cb-card">
                      <div className="cb-serif" style={{ fontSize: 12.5, color: '#f3d896' }}>
                        <Film size={12} style={{ display: 'inline', marginRight: 5 }} />
                        {CINEMATICS[cid].titleEs}
                      </div>
                      <p style={{ fontSize: 11, color: '#d7cdb9', margin: '5px 0 8px' }}>{CINEMATICS[cid].captionEs}</p>
                      <button
                        type="button"
                        className="cb-chip-btn"
                        onClick={() => {
                          props.onToggleTabulae(false);
                          props.onPlayCinematic(cid);
                        }}
                      >
                        Reproducir
                      </button>
                    </div>
                  ))}
                  <div className="cb-card">
                    <div className="cb-serif" style={{ fontSize: 12.5, color: '#ffe3a3' }}>Time-Lapse Orbital</div>
                    <p style={{ fontSize: 11, color: '#d7cdb9', margin: '5px 0 8px' }}>
                      Reproduce el crecimiento registrado del Panteón desde el replanteo hasta la cúpula ({snap.time.timelapseFrames} hitos).
                    </p>
                    <button
                      type="button"
                      className="cb-chip-btn"
                      data-active="true"
                      onClick={() => {
                        props.onToggleTabulae(false);
                        props.onStartTimelapse();
                      }}
                    >
                      Iniciar Time-Lapse
                    </button>
                  </div>
                </div>
              )}

              {tab === 'ajustes' && (
                <div className="cb-grid-2">
                  <div className="cb-card cb-mono" style={{ fontSize: 11 }}>
                    <div style={{ color: '#f3d896', marginBottom: 6 }}>
                      <SlidersHorizontal size={12} style={{ display: 'inline', marginRight: 5 }} />
                      Sombras direccionales
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {(['high', 'medium', 'off'] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          className="cb-chip-btn"
                          data-active={snap.graphics.shadows === v}
                          onClick={() => props.onUpdateGraphics({ shadows: v })}
                        >
                          {v === 'high' ? 'Alta (4K)' : v === 'medium' ? 'Media (2K)' : 'Desactivadas'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="cb-card cb-mono" style={{ fontSize: 11 }}>
                    <div style={{ color: '#f3d896', marginBottom: 6 }}>Distancia LOD (3 niveles)</div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {(['ultra', 'balanced', 'performance'] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          className="cb-chip-btn"
                          data-active={snap.graphics.lod === v}
                          onClick={() => props.onUpdateGraphics({ lod: v })}
                        >
                          {v === 'ultra' ? 'Ultra' : v === 'balanced' ? 'Equilibrado' : 'Fluido'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="cb-card cb-mono" style={{ fontSize: 11 }}>
                    <div style={{ color: '#f3d896', marginBottom: 6 }}>Post-processing (Bloom + SMAA + Color)</div>
                    <button
                      type="button"
                      className="cb-chip-btn"
                      data-active={snap.graphics.postProcessing}
                      onClick={() => props.onUpdateGraphics({ postProcessing: !snap.graphics.postProcessing })}
                    >
                      {snap.graphics.postProcessing ? 'Activado' : 'Desactivado'}
                    </button>
                  </div>
                  <div className="cb-card cb-mono" style={{ fontSize: 11 }}>
                    <div style={{ color: '#f3d896', marginBottom: 6 }}>Versión local Unreal Engine 5.9</div>
                    <div style={{ color: '#b4a994', marginBottom: 6 }}>
                      Requiere Windows + GPU local (RX 6900 XT). Lanzador:
                    </div>
                    <button type="button" className="cb-chip-btn" onClick={props.onCopyUe5Launcher}>
                      Copiar ruta Abrir_HARQ_Builder_UE5.bat
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, AlertTriangle, BookOpen, Calculator, ChevronLeft, ChevronRight, Compass, Eye,
  Factory, FlaskConical, Hand, Layers, Pause, Play, RotateCcw, ShieldCheck, Sliders,
  Sparkles, UnfoldVertical,
} from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import {
  computeAbramsPhysics,
  INTERACTIVE_LAB_STEPS,
  MANUFACTURING_STAGES,
  STRUCTURAL_DETAILS,
  type ConcreteLabMode,
  type ManufacturingStageId,
  type StructuralDetailId,
} from '@/data/concreteSteelData';
import type { DosageInput, DosageResult } from '@/data/concreteCalculators';
import type { EtsieTestId } from '@/etsieLab/mountEtsieLab';
import { ConcreteLabEngine } from '@/three/concreteLab/ConcreteLabEngine';
import {
  INTERACTIVE_STATION_ORDER,
  type InteractiveStationId,
  type LabControlDescriptor,
  type LabRuntimeParams,
} from '@/three/concreteLab/types';
import { ambientAudio } from '@/utils/ambientAudio';
import { ConcreteCompendium } from './ConcreteCompendium';
import { ConcreteEngineeringBoard } from './ConcreteEngineeringBoard';
import { EtsieVirtualLab, type EtsieVirtualLabHandle } from './EtsieVirtualLab';
import './concreteSteel.css';

interface ConcreteSteelScreenProps {
  settings: AppSettings;
  suspended?: boolean;
}

const DEFAULT_LAB_PARAMS: LabRuntimeParams = {
  abrams: { wcRatio: 0.5, maxAggMm: 20, superplastPct: 0.4 },
  compression: { gradeFck: 30, ageDays: 28, ndtMode: false },
  steel: { subMode: 'traction', grade: 'B500SD', tempC: 20 },
  dosageKg: {
    cement: 350,
    water: 175,
    sand: 760,
    gravel: 1095,
    admixture: 2.1,
    wcRatio: 0.5,
    designation: 'HA-30/B/20/XC2',
  },
};

const ETSIE_QUICK_TESTS: { id: EtsieTestId; label: string }[] = [
  { id: 'H01', label: 'Compresión' },
  { id: 'H02', label: 'Flexión' },
  { id: 'H03', label: 'Brasileño' },
  { id: 'H04', label: 'Cono Abrams' },
  { id: 'A01', label: 'Pandeo' },
  { id: 'A02', label: 'Doblado' },
  { id: 'A03', label: 'Tracción' },
];

const INTERACTIVE_HOME_CAM: { pos: [number, number, number]; target: [number, number, number] } = {
  pos: [0.15, 4.35, 9.8],
  target: [0.0, 1.05, -0.35],
};

/* ─────────────────── LIVE SVG HYDRATION CHART (MANUFACTURING) ─────────────────── */

const HydrationStrengthChart: React.FC<{ activeStep: number }> = ({ activeStep }) => {
  const pts: [number, number][] = [
    [0, 0], [1, 10], [3, 18], [7, 27.5], [14, 33.4], [21, 36.2], [28, 38],
  ];
  const sx = (d: number) => 26 + (d / 28) * 248;
  const sy = (m: number) => 96 - (m / 42) * 80;
  const dPath = pts.map(([d, m], i) => `${i === 0 ? 'M' : 'L'} ${sx(d).toFixed(1)} ${sy(m).toFixed(1)}`).join(' ');
  const fillPath = `${dPath} L ${sx(28)} 96 L ${sx(0)} 96 Z`;

  return (
    <div className="hq-cs-chart-box">
      <div className="hq-cs-chart-head">
        <span>Evolución f_cm(t) · HA-30 (CEM 42,5 N)</span>
        <b>{activeStep === 6 ? 'Hidratación C-S-H activa' : 'Ref. 28d = 38 MPa'}</b>
      </div>
      <svg viewBox="0 0 290 112" className="hq-cs-svg-chart">
        <defs>
          <linearGradient id="hydrGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[10, 20, 30, 38].map((v) => (
          <g key={v}>
            <line x1="26" y1={sy(v)} x2="278" y2={sy(v)} stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 3" />
            <text x="22" y={sy(v) + 3} fontSize="7.5" textAnchor="end" fill="currentColor" fillOpacity="0.55">{v}</text>
          </g>
        ))}
        <path d={fillPath} fill="url(#hydrGrad)" />
        <path d={dPath} fill="none" stroke="#22d3ee" strokeWidth="2.2" />
        {[3, 7, 28].map((day) => {
          const found = pts.find((p) => p[0] === day)!;
          return (
            <g key={day}>
              <circle cx={sx(day)} cy={sy(found[1])} r="3.4" fill="#38bdf8" stroke="#0c0d10" strokeWidth="1.2" />
              <text x={sx(day)} y="108" fontSize="8" textAnchor="middle" fill="currentColor" fillOpacity="0.65">{day}d</text>
            </g>
          );
        })}
        <text x="150" y="108" fontSize="7.5" textAnchor="middle" fill="currentColor" fillOpacity="0.45">Edad (días) · MPa</text>
      </svg>
    </div>
  );
};

/* ─────────────────── MAIN SCREEN COMPONENT ─────────────────── */

export const ConcreteSteelScreen: React.FC<ConcreteSteelScreenProps> = ({ settings, suspended = false }) => {
  const dark = settings.theme === 'dark';
  const [mode, setMode] = useState<ConcreteLabMode>('etsie');
  const [etsieTestId, setEtsieTestId] = useState<EtsieTestId>('H04');
  const [stageId, setStageId] = useState<ManufacturingStageId>('fab-dosificacion');
  const [detailId, setDetailId] = useState<StructuralDetailId>('det-microestructura');
  const [hasOpenedSecondary3D, setHasOpenedSecondary3D] = useState(false);

  // Restored 8-step Interactive Guided 3D Lab state (ETSIE PBR graphics!)
  const [interactiveCompleted, setInteractiveCompleted] = useState(0);
  const [hoveredStation, setHoveredStation] = useState<InteractiveStationId | null>(null);
  const [labHint, setLabHint] = useState<string | null>(null);
  const [labParams, setLabParams] = useState<LabRuntimeParams>(DEFAULT_LAB_PARAMS);
  const interactiveCompletedRef = useRef(0);
  interactiveCompletedRef.current = interactiveCompleted;

  // Floating Collapsible Pet Palettes (for Lab Interactivo, Fabricación & Detalles 3D)
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  // Shared ETSIE PBR Studio Controls
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [xray, setXray] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [showForces, setShowForces] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [firstPerson, setFirstPerson] = useState(true);
  const [mfgControls, setMfgControls] = useState<LabControlDescriptor[]>([]);
  const [mfgControlState, setMfgControlState] = useState<Record<string, boolean>>({});

  const etsieRef = useRef<EtsieVirtualLabHandle>(null);
  const stageHostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ConcreteLabEngine | null>(null);

  const activeStage = MANUFACTURING_STAGES.find((s) => s.id === stageId) ?? MANUFACTURING_STAGES[0];
  const activeDetail = STRUCTURAL_DETAILS.find((d) => d.id === detailId) ?? STRUCTURAL_DETAILS[0];
  const currentGuidedStep =
    INTERACTIVE_LAB_STEPS[Math.min(INTERACTIVE_LAB_STEPS.length - 1, interactiveCompleted)];
  const abramsResult = useMemo(() => computeAbramsPhysics(labParams.abrams), [labParams.abrams]);
  const isSecondary3D = mode === 'interactive' || mode === 'manufacturing' || mode === 'details';

  useEffect(() => {
    if (isSecondary3D && !hasOpenedSecondary3D) {
      setHasOpenedSecondary3D(true);
    }
  }, [isSecondary3D, hasOpenedSecondary3D]);

  const advanceInteractiveStep = useCallback((stepIdx: number) => {
    const nextCount = Math.min(8, stepIdx + 1);
    setInteractiveCompleted(nextCount);
    setLabHint(null);
    const stepSfx = ['pour-cement', 'pour-sand', 'pour-gravel', 'pour-water', 'mixer-start', 'pour-gravel', 'vibrate', 'demold'] as const;
    ambientAudio.playSfx(stepSfx[Math.min(7, stepIdx)] ?? 'confirm');
    engineRef.current?.setInteractiveProgress(nextCount);
    const camSpec = INTERACTIVE_LAB_STEPS[Math.min(7, stepIdx)];
    if (camSpec) {
      engineRef.current?.focusCamera(camSpec.camera.pos, camSpec.camera.target);
    }
  }, []);

  const resetInteractiveLab = () => {
    setInteractiveCompleted(0);
    setLabHint(null);
    engineRef.current?.setInteractiveProgress(0);
    engineRef.current?.focusCamera(INTERACTIVE_HOME_CAM.pos, INTERACTIVE_HOME_CAM.target);
  };

  // Mount shared ETSIE HDRI + DoF WebGL Engine lazily once any of Lab Interactivo / Fabricación / Detalles 3D is opened
  useEffect(() => {
    if (!hasOpenedSecondary3D) return;
    const el = stageHostRef.current;
    if (!el || engineRef.current) return;
    const eng = new ConcreteLabEngine(el, dark, {
      onStationHover: (sid) => setHoveredStation(sid),
      onControlChange: (ctrls, st) => {
        setMfgControls(ctrls);
        setMfgControlState(st);
      },
      onStationClick: (sid) => {
        const done = interactiveCompletedRef.current;
        if (done >= 8) return;
        const expected = INTERACTIVE_STATION_ORDER[done];
        const matches = sid === expected || (expected === 'result' && sid === 'pour');
        if (matches) {
          advanceInteractiveStep(done);
        } else {
          const need = INTERACTIVE_LAB_STEPS[done];
          setLabHint(`Paso ${need.step}/8 pendiente: haz clic primero en "${need.machineLabel}".`);
        }
      },
    });
    engineRef.current = eng;
    return () => {
      eng.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasOpenedSecondary3D, advanceInteractiveStep]);

  // Sync theme, suspension, audio scene, active model & controls
  useEffect(() => { engineRef.current?.setTheme(dark); }, [dark]);
  useEffect(() => { engineRef.current?.setSuspended(suspended || !isSecondary3D); }, [suspended, isSecondary3D]);
  useEffect(() => {
    if (suspended) return;
    if (mode === 'etsie' || mode === 'interactive') ambientAudio.setScene('lab');
    else if (mode === 'manufacturing') ambientAudio.setScene('factory');
    else if (mode === 'details') ambientAudio.setScene('details');
    else ambientAudio.setScene('menu');
  }, [mode, suspended]);
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng || !isSecondary3D) return;
    if (mode === 'interactive') {
      eng.loadInteractiveLab(INTERACTIVE_HOME_CAM);
      eng.setInteractiveProgress(interactiveCompletedRef.current);
    } else if (mode === 'manufacturing') {
      eng.loadManufacturingStage(activeStage.id, activeStage.camera);
    } else if (mode === 'details') {
      eng.loadDetail(activeDetail.id, activeDetail.camera);
    }
  }, [hasOpenedSecondary3D, mode, isSecondary3D, activeStage, activeDetail]);

  useEffect(() => { engineRef.current?.setPlaying(playing); }, [playing]);
  useEffect(() => { engineRef.current?.setSpeed(speed); }, [speed]);
  useEffect(() => { engineRef.current?.setXray(xray); }, [xray]);
  useEffect(() => { engineRef.current?.setExploded(exploded); }, [exploded]);
  useEffect(() => { engineRef.current?.setShowForces(showForces); }, [showForces]);
  useEffect(() => { engineRef.current?.setAutoRotate(autoRotate); }, [autoRotate]);
  useEffect(() => { engineRef.current?.setFirstPerson(firstPerson); }, [firstPerson]);
  useEffect(() => { engineRef.current?.setParams(labParams); }, [labParams]);

  const selectEtsieTest = (id: EtsieTestId) => {
    setEtsieTestId(id);
    setMode('etsie');
    etsieRef.current?.selectTest(id);
  };

  // Sync calculated Bolomey recipe from Bloque B straight into BOTH Lab Interactivo & ETSIE H04 Abrams Cone
  const handleSyncDosageToLab = (res: DosageResult, inp: DosageInput) => {
    const wcClamped = Number(Math.max(0.32, Math.min(0.82, res.wcAdopted)).toFixed(2));
    setLabParams((prev) => ({
      ...prev,
      abrams: {
        wcRatio: Math.max(0.4, Math.min(0.65, wcClamped)),
        maxAggMm: (inp.dMaxMm <= 12 ? 12 : inp.dMaxMm <= 20 ? 20 : 32) as 12 | 20 | 32,
        superplastPct: Math.min(1.5, inp.superplastPct),
      },
      compression: {
        ...prev.compression,
        gradeFck: (res.fckEffective >= 50 ? 50 : res.fckEffective >= 40 ? 40 : res.fckEffective >= 35 ? 35 : res.fckEffective >= 30 ? 30 : 25) as 25 | 30 | 35 | 40 | 50,
      },
      dosageKg: {
        cement: res.cementKgM3,
        water: res.waterLitersM3,
        sand: res.sandKgM3,
        gravel: res.midGravelKgM3 + res.coarseGravelKgM3,
        admixture: res.admixtureKgM3,
        wcRatio: wcClamped,
        designation: res.designation,
      },
    }));
    setInteractiveCompleted(0);
    setMode('etsie');
    setEtsieTestId('H04');
    etsieRef.current?.selectTest('H04', {
      water: wcClamped,
      agg: Math.max(4, Math.min(40, Math.round(inp.dMaxMm))),
      additive: Number(Math.max(0, Math.min(2, inp.superplastPct)).toFixed(2)),
    });
  };

  const stepManufacturing = (delta: number) => {
    const idx = MANUFACTURING_STAGES.findIndex((s) => s.id === stageId);
    const next = (idx + delta + MANUFACTURING_STAGES.length) % MANUFACTURING_STAGES.length;
    setStageId(MANUFACTURING_STAGES[next].id);
  };

  const handleJumpFromCompendium = (targetMode: 'manufacturing' | 'details' | 'tests', targetId?: string) => {
    if (targetMode === 'tests') {
      const mapped: EtsieTestId =
        targetId === 'test-compresion' ? 'H01' : targetId === 'test-acero' ? 'A03' : 'H04';
      selectEtsieTest(mapped);
      return;
    }
    setMode(targetMode);
    if (targetMode === 'manufacturing' && targetId) setStageId(targetId as ManufacturingStageId);
    if (targetMode === 'details' && targetId) setDetailId(targetId as StructuralDetailId);
  };

  return (
    <div className={`hq-cs-root ${dark ? 'is-dark' : 'is-light'}`}>
      {/* Atmospheric architectural backdrop glow */}
      <div className="hq-cs-bg-glow-a" aria-hidden="true" />
      <div className="hq-cs-bg-glow-b" aria-hidden="true" />

      {/* ─── FLOATING SINGLE-ROW TOP MODE BAR ─── */}
      <div className="hq-cs-topbar">
        <div className="hq-cs-brand-pill">
          <span className="hq-cs-dot" />
          <div>
            <strong>HORMIGÓN Y ACERO</strong>
            <small>Lab ETSIE UPV · RD 470/2021</small>
          </div>
        </div>

        <div className="hq-cs-mode-pills" role="tablist">
          <button
            role="tab"
            aria-selected={mode === 'etsie'}
            className={mode === 'etsie' ? 'is-active' : ''}
            onClick={() => setMode('etsie')}
          >
            <FlaskConical size={14} />
            <span>Lab ETSIE 3D</span>
          </button>
          <button
            role="tab"
            aria-selected={mode === 'interactive'}
            className={mode === 'interactive' ? 'is-active' : ''}
            onClick={() => { setXray(false); setMode('interactive'); }}
          >
            <Hand size={14} />
            <span>Lab Interactivo</span>
          </button>
          <button
            role="tab"
            aria-selected={mode === 'manufacturing'}
            className={mode === 'manufacturing' ? 'is-active' : ''}
            onClick={() => setMode('manufacturing')}
          >
            <Factory size={14} />
            <span>Fabricación</span>
          </button>
          <button
            role="tab"
            aria-selected={mode === 'details'}
            className={mode === 'details' ? 'is-active' : ''}
            onClick={() => setMode('details')}
          >
            <Layers size={14} />
            <span>Detalles 3D</span>
          </button>
          <button
            role="tab"
            aria-selected={mode === 'calculo'}
            className={mode === 'calculo' ? 'is-active' : ''}
            onClick={() => setMode('calculo')}
          >
            <Calculator size={14} />
            <span>Cálculo</span>
          </button>
          <button
            role="tab"
            aria-selected={mode === 'calidad'}
            className={mode === 'calidad' ? 'is-active' : ''}
            onClick={() => setMode('calidad')}
          >
            <ShieldCheck size={14} />
            <span>Calidad</span>
          </button>
          <button
            role="tab"
            aria-selected={mode === 'compendium'}
            className={mode === 'compendium' ? 'is-active' : ''}
            onClick={() => setMode('compendium')}
          >
            <BookOpen size={14} />
            <span>Compendio</span>
          </button>
        </div>

        {mode === 'etsie' && (
          <div className="hq-cs-etsie-pills" role="group" aria-label="Ensayos rápidos ETSIE">
            {ETSIE_QUICK_TESTS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={etsieTestId === t.id ? 'is-on' : ''}
                onClick={() => selectEtsieTest(t.id)}
                title={`${t.id} · ${t.label}`}
              >
                {t.id}
              </button>
            ))}
          </div>
        )}

        {isSecondary3D && (
          <div className="hq-cs-quick-toggles">
            <button
              className={`hq-cs-icon-pill ${leftOpen ? 'is-on' : ''}`}
              onClick={() => setLeftOpen((v) => !v)}
              title="Mostrar/ocultar Pet Palette izquierdo"
            >
              <Sliders size={14} />
              <span>Selector</span>
            </button>
            <button
              className={`hq-cs-icon-pill ${rightOpen ? 'is-on' : ''}`}
              onClick={() => setRightOpen((v) => !v)}
              title="Mostrar/ocultar Ficha Científica desplegable"
            >
              <Activity size={14} />
              <span>Ficha</span>
            </button>
          </div>
        )}
      </div>

      {/* ─── FULL PHOTOREALISTIC ETSIE UPV 7-TEST 3D VIRTUAL LABORATORY ─── */}
      <EtsieVirtualLab
        ref={etsieRef}
        initialTestId="H04"
        suspended={suspended}
        hidden={mode !== 'etsie'}
        onTestChange={(id) => setEtsieTestId(id)}
      />

      {/* ─── UNIFIED ETSIE-GRAPHICS 3D STUDIO (LAB INTERACTIVO, FABRICACIÓN & DETALLES 3D) ─── */}
      {hasOpenedSecondary3D && (
        <div className="hq-cs-stage-wrap" data-hidden={!isSecondary3D}>
          <div ref={stageHostRef} className="hq-cs-canvas-host" />

          <div className="hq-cs-stage-watermark">
            <span>
              {mode === 'interactive'
                ? `LAB INTERACTIVO ETSIE 3D · ${labParams.dosageKg?.designation ?? 'HA-30/B/20/XC2'} · Paso ${Math.min(8, interactiveCompleted + 1)}/8`
                : mode === 'manufacturing'
                ? `${activeStage.code} · ${activeStage.title}`
                : `${activeDetail.code} · ${activeDetail.title}`}
            </span>
            <small>
              {mode === 'interactive'
                ? hoveredStation
                  ? `Estación 3D: ${INTERACTIVE_LAB_STEPS.find((s) => s.stationId === hoveredStation)?.machineLabel ?? ''} · Haz clic para operar`
                  : 'Haz clic en la máquina señalada con la baliza cian · Arrastra para orbitar'
                : 'Arrastra para orbitar 360° · Rueda para zoom · HDRI + DoF ETSIE'}
            </small>
          </div>

          {mode === 'interactive' && labHint && (
            <div className="hq-cs-floating-hint">
              <AlertTriangle size={14} />
              <span>{labHint}</span>
            </div>
          )}

          {/* ─── LEFT FLOATING COLLAPSIBLE PET PALETTE ─── */}
          <aside className={`hq-cs-pet-left ${leftOpen ? 'is-open' : 'is-collapsed'}`}>
            <button
              className="hq-cs-pet-handle"
              onClick={() => setLeftOpen((v) => !v)}
              title={leftOpen ? 'Plegar Pet Palette' : 'Desplegar Pet Palette'}
            >
              {leftOpen ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
            </button>

            {leftOpen && (
              <div className="hq-cs-pet-body">
                <div className="hq-cs-pet-label">
                  {mode === 'interactive'
                    ? 'SECUENCIA GUIADA (CLICA EN 3D)'
                    : mode === 'manufacturing'
                    ? 'CADENA DE FABRICACIÓN (6 FASES)'
                    : 'DETALLES MODELADOS 3D'}
                </div>

                <div className="hq-cs-selector-list">
                  {mode === 'interactive' &&
                    INTERACTIVE_LAB_STEPS.map((st, idx) => {
                      const isDone = idx < interactiveCompleted;
                      const isNext = idx === interactiveCompleted;
                      return (
                        <button
                          key={st.stationId}
                          className={`hq-cs-sel-item ${isNext ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                          onClick={() => {
                            if (isNext) advanceInteractiveStep(idx);
                            else if (isDone) engineRef.current?.replayInteractiveStep(idx);
                            else engineRef.current?.focusCamera(st.camera.pos, st.camera.target);
                          }}
                        >
                          <span className="hq-cs-sel-num">{isDone ? '✓' : `0${st.step}`}</span>
                          <div>
                            <strong>{st.actionVerb}</strong>
                            <small>{isNext ? '▶ CLICA AQUÍ O EN 3D' : isDone ? '↺ Repetir acción 1ª Persona' : st.machineLabel.slice(0, 34)}</small>
                          </div>
                        </button>
                      );
                    })}

                  {mode === 'manufacturing' &&
                    MANUFACTURING_STAGES.map((st) => (
                      <button
                        key={st.id}
                        className={`hq-cs-sel-item ${stageId === st.id ? 'is-active' : ''}`}
                        onClick={() => setStageId(st.id)}
                      >
                        <span className="hq-cs-sel-num">0{st.step}</span>
                        <div>
                          <strong>{st.shortTitle}</strong>
                          <small>{st.subtitle.slice(0, 44)}…</small>
                        </div>
                      </button>
                    ))}

                  {mode === 'details' &&
                    STRUCTURAL_DETAILS.map((dt) => (
                      <button
                        key={dt.id}
                        className={`hq-cs-sel-item ${detailId === dt.id ? 'is-active' : ''}`}
                        onClick={() => setDetailId(dt.id)}
                      >
                        <span className="hq-cs-sel-num">{dt.code.slice(-2)}</span>
                        <div>
                          <strong>{dt.shortTitle}</strong>
                          <small>{dt.category.toUpperCase()} · {dt.normRef.split('·')[0]}</small>
                        </div>
                      </button>
                    ))}
                </div>

                <div className="hq-cs-pet-divider" />
                <div className="hq-cs-pet-label">HERRAMIENTAS DE VISTA 3D</div>
                <div className="hq-cs-tool-grid">
                  <button className={xray ? 'is-on' : ''} onClick={() => setXray((v) => !v)} title="Transparencia hormigón (Rayos-X)">
                    <Eye size={14} /><span>Rayos-X</span>
                  </button>
                  <button className={exploded ? 'is-on' : ''} onClick={() => setExploded((v) => !v)} title="Despiece de capas constructivas">
                    <UnfoldVertical size={14} /><span>Despiece</span>
                  </button>
                  <button className={showForces ? 'is-on' : ''} onClick={() => setShowForces((v) => !v)} title="Vectores de carga y flujo">
                    <Activity size={14} /><span>Fuerzas</span>
                  </button>
                  <button className={autoRotate ? 'is-on' : ''} onClick={() => setAutoRotate((v) => !v)} title="Órbita automática 360°">
                    <Compass size={14} /><span>Órbita</span>
                  </button>
                  {mode === 'interactive' && (
                    <button
                      className={`is-span2 ${firstPerson ? 'is-on' : ''}`}
                      onClick={() => setFirstPerson((v) => !v)}
                      title="Seguimiento automático en 1ª persona con manos"
                    >
                      <Hand size={13} /><span>{firstPerson ? 'Cámara 1ª Persona: ACTIVA' : 'Activar Cámara 1ª Persona'}</span>
                    </button>
                  )}
                  <button className="is-span2" onClick={() => engineRef.current?.resetCamera()}>
                    <RotateCcw size={13} /><span>Centrar Cámara</span>
                  </button>
                </div>
              </div>
            )}
          </aside>

          {/* ─── RIGHT COLLAPSIBLE SCIENTIFIC INSPECTOR DRAWER ─── */}
          <aside className={`hq-cs-pet-right ${rightOpen ? 'is-open' : 'is-collapsed'}`}>
            <button
              className="hq-cs-pet-handle is-right"
              onClick={() => setRightOpen((v) => !v)}
              title={rightOpen ? 'Plegar ficha científica' : 'Desplegar ficha científica'}
            >
              {rightOpen ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>

            {rightOpen && (
              <div className="hq-cs-inspector-scroll">
                {mode === 'interactive' && (
                  <>
                    <div className="hq-cs-insp-badges">
                      <span className="hq-cs-tag">
                        {interactiveCompleted >= 8 ? 'COMPLETADO 8/8' : `PASO ${currentGuidedStep.step} DE 8`}
                      </span>
                      <span className="hq-cs-norm-chip"><ShieldCheck size={12} /> {currentGuidedStep.normRef}</span>
                    </div>
                    <h3>{interactiveCompleted >= 8 ? '¡Amasada y Probeta Completadas!' : currentGuidedStep.actionVerb}</h3>
                    <p className="hq-cs-insp-lead">
                      {interactiveCompleted >= 8
                        ? `Has fabricado, vibrado y desmoldado tu hormigón ${labParams.dosageKg?.designation ?? 'HA-30/B/20/XC2'} con asiento Abrams de ${(abramsResult.slumpMm / 10).toFixed(1)} cm (${abramsResult.classCode}). Ahora puedes ensayarlo en la prensa de 2.000 kN (H01) o repetir el Cono de Abrams oficial (H04) en Lab ETSIE 3D.`
                        : currentGuidedStep.instruction}
                    </p>

                    {interactiveCompleted < 8 ? (
                      <div className="hq-cs-guided-done-actions">
                        <button
                          type="button"
                          className="hq-cs-guided-action-btn"
                          onClick={() => advanceInteractiveStep(interactiveCompleted)}
                        >
                          <Hand size={15} />
                          <span>Ejecutar Paso {currentGuidedStep.step}: {currentGuidedStep.actionVerb}</span>
                        </button>
                        {interactiveCompleted > 0 && (
                          <button
                            type="button"
                            className="hq-cs-open-comp-btn"
                            onClick={() => engineRef.current?.replayInteractiveStep(interactiveCompleted - 1)}
                          >
                            <RotateCcw size={13} /> Repetir maniobra anterior (1ª Persona)
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="hq-cs-guided-done-actions">
                        <button
                          type="button"
                          className="hq-cs-guided-action-btn"
                          onClick={() => selectEtsieTest('H01')}
                        >
                          <FlaskConical size={15} /> Ensayar en Prensa 2000 kN (H01) →
                        </button>
                        <button type="button" className="hq-cs-open-comp-btn" onClick={resetInteractiveLab}>
                          <RotateCcw size={14} /> Nueva Amasada en Laboratorio
                        </button>
                      </div>
                    )}

                    <div className="hq-cs-section-title">RECETA ACTIVA EN BÁSCULA (POR 1 m³)</div>
                    <div className="hq-cs-kpi-grid">
                      <div className="hq-cs-kpi accent-gold"><small>Cemento</small><strong>{labParams.dosageKg?.cement ?? 350} <em>kg</em></strong></div>
                      <div className="hq-cs-kpi accent-cyan"><small>Agua · a/c</small><strong>{labParams.dosageKg?.water ?? 175} <em>L ({labParams.dosageKg?.wcRatio ?? 0.5})</em></strong></div>
                      <div className="hq-cs-kpi accent-amber"><small>Arena 0/4</small><strong>{labParams.dosageKg?.sand ?? 760} <em>kg</em></strong></div>
                      <div className="hq-cs-kpi accent-emerald"><small>Grava 4/20</small><strong>{labParams.dosageKg?.gravel ?? 1095} <em>kg</em></strong></div>
                    </div>

                    <div className="hq-cs-alert-box is-info">
                      <Sparkles size={14} />
                      <div>
                        <strong>Nota Científica · {currentGuidedStep.machineLabel}</strong>
                        <p>{currentGuidedStep.technicalTip}</p>
                      </div>
                    </div>

                    <button className="hq-cs-open-comp-btn" onClick={() => setMode('calculo')}>
                      <Calculator size={14} /> Personalizar Dosificación 2/3 Áridos →
                    </button>
                  </>
                )}

                {mode === 'manufacturing' && (
                  <>
                    <div className="hq-cs-insp-badges">
                      <span className="hq-cs-tag">{activeStage.code}</span>
                      <span className="hq-cs-norm-chip"><ShieldCheck size={12} /> {activeStage.normRef}</span>
                    </div>
                    <h3>{activeStage.title}</h3>
                    <p className="hq-cs-insp-lead">{activeStage.summary}</p>

                    {mfgControls.length > 0 && (
                      <>
                        <div className="hq-cs-section-title">INTERVENCIÓN EN DIRECTO (CLICA AQUÍ O EN 3D)</div>
                        <div className="hq-cs-live-ctrl-grid">
                          {mfgControls.map((ctrl) => {
                            const isOn = mfgControlState[ctrl.id] ?? ctrl.active;
                            return (
                              <button
                                key={ctrl.id}
                                type="button"
                                className={`hq-cs-live-ctrl accent-${ctrl.accent ?? 'orange'} ${isOn ? 'is-on' : ''}`}
                                onClick={() => {
                                  ambientAudio.playSubtleClick();
                                  engineRef.current?.triggerControl(ctrl.id);
                                }}
                              >
                                <span className="hq-cs-ctrl-dot" />
                                <span>{ctrl.label}</span>
                                <b>{isOn ? 'ON' : 'OFF'}</b>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}

                    <div className="hq-cs-kpi-grid">
                      {activeStage.metrics.map((m) => (
                        <div key={m.label} className={`hq-cs-kpi accent-${m.accent ?? 'gold'}`}>
                          <small>{m.label}</small>
                          <strong>{m.value} <em>{m.unit}</em></strong>
                        </div>
                      ))}
                    </div>

                    <HydrationStrengthChart activeStep={activeStage.step} />

                    <div className="hq-cs-section-title">PROTOCOLO TÉCNICO DE EJECUCIÓN</div>
                    <ul className="hq-cs-bullet-list">
                      {activeStage.technicalPoints.map((pt, i) => <li key={i}>{pt}</li>)}
                    </ul>

                    <div className="hq-cs-alert-box">
                      <AlertTriangle size={15} />
                      <div>
                        <strong>Regla Crítica Normativa</strong>
                        <p>{activeStage.criticalRule}</p>
                      </div>
                    </div>
                    <div className="hq-cs-equiv-foot">Equivalencia apuntes: {activeStage.eheEquiv}</div>
                  </>
                )}

                {mode === 'details' && (
                  <>
                    <div className="hq-cs-insp-badges">
                      <span className="hq-cs-tag">{activeDetail.code}</span>
                      <span className="hq-cs-norm-chip"><ShieldCheck size={12} /> {activeDetail.normRef}</span>
                    </div>
                    <h3>{activeDetail.title}</h3>
                    <p className="hq-cs-insp-lead">{activeDetail.summary}</p>

                    <div className="hq-cs-kpi-grid">
                      {activeDetail.keySpecs.map((m) => (
                        <div key={m.label} className={`hq-cs-kpi accent-${m.accent ?? 'gold'}`}>
                          <small>{m.label}</small>
                          <strong>{m.value} <em>{m.unit}</em></strong>
                        </div>
                      ))}
                    </div>

                    <div className="hq-cs-formula-pill">{activeDetail.designFormula}</div>

                    <div className="hq-cs-section-title">CAPAS Y ELEMENTOS MODELADOS</div>
                    <div className="hq-cs-layer-list">
                      {activeDetail.layers.map((ly) => (
                        <div key={ly.name} className="hq-cs-layer-row">
                          <span className="hq-cs-swatch" style={{ background: ly.color }} />
                          <div>
                            <strong>{ly.name}</strong>
                            <small>{ly.role}</small>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="hq-cs-section-title">CLAVES DE EJECUCIÓN EN OBRA</div>
                    <ul className="hq-cs-bullet-list">
                      {activeDetail.executionTips.map((tip, i) => <li key={i}>{tip}</li>)}
                    </ul>
                  </>
                )}

                <button className="hq-cs-open-comp-btn" onClick={() => setMode('etsie')}>
                  <FlaskConical size={14} /> Abrir Laboratorio Virtual ETSIE 3D →
                </button>
              </div>
            )}
          </aside>

          {/* ─── BOTTOM FLOATING PLAYBACK DOCK ─── */}
          <div className="hq-cs-bottom-dock">
            <div className="hq-cs-dock-controls">
              <button
                className="hq-cs-play-btn"
                onClick={() => setPlaying((v) => !v)}
                title={playing ? 'Pausar simulación 3D' : 'Reanudar simulación 3D'}
              >
                {playing ? <Pause size={15} /> : <Play size={15} />}
              </button>

              {mode === 'interactive' ? (
                <>
                  <button className="hq-cs-step-btn" onClick={resetInteractiveLab} title="Reiniciar laboratorio guiado">
                    <RotateCcw size={14} />
                  </button>
                  <div className="hq-cs-cycle-bar">
                    <div className="hq-cs-cycle-fill" style={{ width: `${Math.round((interactiveCompleted / 8) * 100)}%` }} />
                    <span>
                      {interactiveCompleted >= 8
                        ? `✓ Hormigón ${labParams.dosageKg?.designation ?? 'HA-30'} fabricado · Slump ${(abramsResult.slumpMm / 10).toFixed(1)} cm (${abramsResult.classCode})`
                        : `Paso ${currentGuidedStep.step}/8 · Clica en: ${currentGuidedStep.machineLabel}`}
                    </span>
                  </div>
                  {interactiveCompleted < 8 && (
                    <button
                      className="hq-cs-play-btn"
                      style={{ width: 'auto', padding: '0 14px', borderRadius: 0, fontSize: 11, fontWeight: 700, gap: 5 }}
                      onClick={() => advanceInteractiveStep(interactiveCompleted)}
                    >
                      <Hand size={13} /> <span>Actuar</span>
                    </button>
                  )}
                </>
              ) : mode === 'manufacturing' ? (
                <>
                  <button className="hq-cs-step-btn" onClick={() => stepManufacturing(-1)} title="Fase anterior">
                    <ChevronLeft size={15} />
                  </button>
                  <div className="hq-cs-stage-track">
                    {MANUFACTURING_STAGES.map((st) => (
                      <button
                        key={st.id}
                        className={`hq-cs-stage-node ${stageId === st.id ? 'is-active' : ''}`}
                        onClick={() => setStageId(st.id)}
                      >
                        <b>0{st.step}</b>
                        <span>{st.shortTitle}</span>
                      </button>
                    ))}
                  </div>
                  <button className="hq-cs-step-btn" onClick={() => stepManufacturing(1)} title="Siguiente fase">
                    <ChevronRight size={15} />
                  </button>
                </>
              ) : (
                <div className="hq-cs-detail-dock-caption">
                  <strong>{activeDetail.title}</strong>
                  <span>Activa <b>Rayos-X</b> o <b>Despiece</b> en el Pet Palette izquierdo para estudiar armaduras y capas</span>
                </div>
              )}

              <div className="hq-cs-speed-pills">
                {[0.5, 1, 1.5].map((sp) => (
                  <button key={sp} className={speed === sp ? 'is-on' : ''} onClick={() => setSpeed(sp)}>
                    {sp}×
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── SEPARATED CÁLCULO & CALIDAD ENGINEERING WORKSPACES ─── */}
      {(mode === 'calculo' || mode === 'calidad') && (
        <div className="hq-cs-compendium-scroll">
          <ConcreteEngineeringBoard
            dark={dark}
            section={mode}
            onSyncDosageToLab={handleSyncDosageToLab}
          />
        </div>
      )}

      {/* ─── SCIENTIFIC COMPENDIUM VIEW ─── */}
      {mode === 'compendium' && (
        <div className="hq-cs-compendium-scroll">
          <ConcreteCompendium onJumpTo3D={handleJumpFromCompendium} />
        </div>
      )}
    </div>
  );
};

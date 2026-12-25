import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SceneManager } from './engine/SceneManager';
import { createBuilderMaterials } from './engine/MaterialLibrary';
import { AssetBridge } from './engine/AssetBridge';
import { CampusMartius } from './world/CampusMartius';
import { PantheonBuilder } from './world/PantheonBuilder';
import { PlayerController } from './gameplay/PlayerController';
import { VFXSystem } from './gameplay/VFXSystem';
import { AudioEngine } from './gameplay/AudioEngine';
import { playAcousticClapTest } from './gameplay/AcousticsEngine';
import { CinematicDirector, CINEMATICS } from './gameplay/Cinematics';
import { PhysicsLoop } from './gameplay/PhysicsLoop';
import { TimeSystem } from './gameplay/TimeSystem';
import { WeatherSystem } from './gameplay/WeatherSystem';
import { EconomyManager } from './gameplay/EconomyManager';
import { WorkforceManager } from './gameplay/WorkforceManager';
import { CampaignManager } from './gameplay/CampaignManager';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { HUD } from './ui/HUD';
import {
  BUILDER_PHASES,
  type AlignmentReadout,
  type BuilderPhaseId,
  type BuilderSnapshot,
  type CinematicId,
  type CrewSpecialty,
  type GraphicsSettings,
  type ResourceKey,
  type SimSpeed,
  type ToolId,
  type UpgradeId,
} from './types';

interface ConstructorGameScreenProps {
  onBack: () => void;
  onOpenPantheonRecord: () => void;
}

const makeInitialSnap = (): BuilderSnapshot => ({
  phaseId: 0,
  phaseProgress: 0.25,
  overallProgress: 0.04,
  stepDone: 1,
  stepRequired: BUILDER_PHASES[0].stepsRequired,
  toolId: 'groma',
  roleId: 'architectus',
  timeOfDay: 'mane',
  zoneTitle: 'CAMPUS MARTIUS · NORTHERN PLAZA',
  zoneSubtitle: 'PANTHEON PRONAOS APPROACH',
  weatherLabel: 'Despejado · Clarius',
  fps: 60,
  compassDeg: 0,
  playerX: 6,
  playerY: 1.72,
  playerZ: 66,
  insideRotunda: false,
  flightMode: false,
  pointerLocked: false,
  gamepadConnected: false,
  inputMode: 'kbm',
  soundOn: false,
  paused: false,
  time: {
    day: 14, month: 4, monthRoman: 'Aprilis', yearAd: 119, hour: 8.4,
    season: 'ver', seasonLabelEs: 'Primavera', formattedDate: '14 Aprilis 119 d.C. · 08:24',
    speed: 1, isNight: false, totalDaysElapsed: 0, timelapseActive: false, timelapseProgress: 0, timelapseFrames: 1,
  },
  weather: {
    id: 'serenum', labelEs: 'Despejado · Clarius', season: 'ver',
    productivityFactor: 1, mortarCureRate: 1, mudDarkness: 1, adhesionPenalty: 0, dustMultiplier: 1, cloudCover: 0.32, rainIntensity: 0,
  },
  economy: {
    balanceHs: 148000, treasuryGrantHs: 180000, totalSpentHs: 32000, dailyWagesHs: 492,
    stock: { bricks: 480, lime: 320, pozzolana: 240, tuff: 280, travertine: 46, marble: 24, timber: 72 },
    deliveries: [], stockHalted: false, lastLedgerNote: 'Partida inicial del Tesoro Imperial (Adriano, 119 d.C.).',
  },
  workforce: { totalWorkers: 24, crew: [], upgrades: [], autoRateMultiplier: 1, precisionBonusMm: 0 },
  campaign: { deadlines: [], activeInspection: null, historyCount: 0, avgPrecisionMm: 1.1, reputationPts: 100, samplesRecorded: 0 },
  graphics: { shadows: 'high', lod: 'balanced', postProcessing: true },
  libellaOffsetMm: 0.4,
  libellaLabel: 'PERFECT',
  toleranceMm: 1.1,
  brickSubStep: 0,
  mortarBedReady: false,
  concreteDensity: 18,
  concreteMixMoisture: 52,
  ropeTensionPct: 72,
  craneLoadTons: 1.8,
  craneCapacityTons: 2.5,
  craneHeightPct: 42,
  craneRotationLocked: false,
  craneBoomDeg: 8,
  cableWearPct: 12,
  falseworkLoadTons: 3.4,
  falseworkStabilityPct: 84,
  marbleJointMm: 2.0,
  marbleAnchorsSet: 1,
  activePrompt: '[CLICK / E] Trazar eje norte–sur con groma',
  secondaryPrompt: '[TAB] Gestión de obra',
  alignment: { visible: false, title: '', rows: [] },
  stock: {
    bricksPlaced: 14, bricksTotal: 160, mortarLiters: 64, limeLiters: 30, tuffBlocks: 28,
    timberRibs: 18, timberTotal: 30, ironSpikes: 32, oakWedges: 14, hempRopeMeters: 85,
    gialloSlabs: 5, gialloTotal: 12, bronzeAnchors: 18, travertineBlocks: 16,
  },
  dialogue: null,
  cinematic: null,
  cinematicCaption: '',
  completedAll: false,
  toast: null,
});

export const ConstructorGameScreen: React.FC<ConstructorGameScreenProps> = ({
  onBack,
  onOpenPantheonRecord,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [snap, setSnap] = useState<BuilderSnapshot>(makeInitialSnap);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0.08);
  const [loadLabel, setLoadLabel] = useState('Inicializando motor Three.js PBR…');
  const [tabulaeOpen, setTabulaeOpen] = useState(false);
  const [xrayActive, setXrayActive] = useState(false);
  const [scaleVisible, setScaleVisible] = useState(false);
  const [crewVisible, setCrewVisible] = useState(false);
  const [secBoxOpen, setSecBoxOpen] = useState(false);
  const [secBoxFull, setSecBoxFull] = useState<SectionBoxBounds>({ minX: -30, maxX: 30, minY: -2, maxY: 46, minZ: -30, maxZ: 30 });
  const [secBoxState, setSecBoxState] = useState<SectionBoxState>({
    enabled: false, inverted: false, minX: -30, maxX: 30, minY: -2, maxY: 46, minZ: -30, maxZ: 30,
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const moveFadeTimerRef = useRef<number | null>(null);
  const secBoxOpenRef = useRef(false);
  secBoxOpenRef.current = secBoxOpen;

  // Imperative simulation refs (zero React re-renders per WebGL frame!)
  const stateRef = useRef({
    phaseId: 0 as BuilderPhaseId,
    phaseDone: [1, 0, 0, 0, 0, 0],
    brickSubStep: 0 as 0 | 1 | 2 | 3,
    mortarBedReady: false,
    marbleAnchorsSet: 1,
    toolId: 'groma' as ToolId,
    paused: false,
    tabulaeOpen: false,
    graphics: { shadows: 'high', lod: 'balanced', postProcessing: true } as GraphicsSettings,
    toast: null as string | null,
    toastUntil: 0,
    completedAll: false,
    autoAccum: [0, 0, 0, 0, 0, 0],
  });

  const engineRef = useRef<{
    sceneMgr: SceneManager;
    bridge: AssetBridge;
    campus: CampusMartius;
    builder: PantheonBuilder;
    player: PlayerController;
    vfx: VFXSystem;
    audio: AudioEngine;
    cine: CinematicDirector;
    physics: PhysicsLoop;
    time: TimeSystem;
    weather: WeatherSystem;
    economy: EconomyManager;
    workforce: WorkforceManager;
    campaign: CampaignManager;
    sectionBox: SectionBox;
  } | null>(null);

  const pushToast = useCallback((msg: string) => {
    stateRef.current.toast = msg;
    stateRef.current.toastUntil = performance.now() + 3400;
  }, []);

  const selectPhase = useCallback((p: BuilderPhaseId, glide = true) => {
    const eng = engineRef.current;
    const st = stateRef.current;
    const def = BUILDER_PHASES[p];
    st.phaseId = p;
    st.toolId = def.defaultTool;
    eng?.player.setActiveTool(def.defaultTool);
    if (eng) {
      if (glide && !eng.cine.isActive()) {
        eng.cine.playPhaseTransition(eng.sceneMgr.camera.position.clone(), def.spawnPos, def.lookAt, 1.35);
      } else {
        eng.player.placePose(def.spawnPos, def.lookAt);
      }
      const ratios = BUILDER_PHASES.map((bp, i) => Math.min(1, st.phaseDone[i] / bp.stepsRequired));
      eng.builder.applyPhaseVisibility(p, ratios, false);
    }
    pushToast(`Fase ${def.romanNum} · ${def.titleEs}`);
  }, [pushToast]);

  const handlePrimaryAction = useCallback(() => {
    const eng = engineRef.current;
    const st = stateRef.current;
    if (!eng || st.paused || st.tabulaeOpen) return;
    if (eng.cine.isActive()) {
      eng.cine.stop();
      return;
    }
    if (eng.economy.hasCriticalStockOut() && st.phaseId >= 1) {
      pushToast('Stock agotado en obra. Abre Gestión [TAB] → Economía para pedir carros.');
      return;
    }

    const p = st.phaseId;
    const def = BUILDER_PHASES[p];
    const tol = Math.max(0, eng.physics.getToleranceMm() - eng.workforce.getPrecisionBonusMm());
    const weatherSnap = eng.weather.getSnapshot(eng.time.getSeason());

    if (p === 0) {
      eng.audio.play(tol <= 1.2 ? 'perfect' : 'mallet');
      eng.player.triggerRecoil(0.9);
      eng.campaign.recordPrecisionSample(Math.max(0.2, tol * 0.5));
      st.phaseDone[0] = Math.min(def.stepsRequired, st.phaseDone[0] + 1);
      pushToast(`Piquete clavado · replanteo ±${tol.toFixed(1)} mm.`);
    } else if (p === 1) {
      eng.economy.consume('lime', 10);
      eng.economy.consume('pozzolana', 8);
      eng.economy.consume('tuff', 10);
      eng.physics.tampConcrete();
      eng.vfx.emitBurst(eng.builder.anchorFoundation, 'mortar', 28);
      eng.audio.play('tamp');
      eng.player.triggerRecoil(1.1);
      st.phaseDone[1] = Math.min(def.stepsRequired, st.phaseDone[1] + 1);
      pushToast(`Fistuca compacta opus caementicium · densidad ${eng.physics.state.concreteDensity}%.`);
    } else if (p === 2) {
      // 4-step Roman brick course: mortar bed -> place ghost -> align -> seat!
      if (st.brickSubStep === 0) {
        if (!eng.economy.consume('lime', 4)) {
          pushToast('Sin cal para extender mortero.');
          return;
        }
        st.mortarBedReady = true;
        st.brickSubStep = 1;
        st.toolId = 'bipedalis';
        eng.player.setActiveTool('bipedalis');
        eng.audio.play('mortar');
        eng.vfx.emitBurst(eng.builder.anchorBrick, 'mortar', 18);
        eng.player.triggerRecoil(0.85);
        pushToast('Mortero de 20 mm extendido. Alinea con rueda y asienta el bipedalis.');
      } else if (st.brickSubStep === 1 || st.brickSubStep === 2) {
        if (tol > 2.2) {
          eng.physics.adjustBrickYaw(eng.physics.state.brickYawErrorDeg * -0.55);
          pushToast(`Alineando… desviación actual ±${tol.toFixed(1)} mm (objetivo ≤ 2,0 mm).`);
          st.brickSubStep = 2;
          return;
        }
        eng.economy.consume('bricks', 6);
        eng.campaign.recordPrecisionSample(tol);
        eng.audio.play(tol <= 0.4 ? 'perfect' : 'brick');
        eng.vfx.emitBurst(eng.builder.anchorBrick, 'dust', 26);
        eng.player.triggerRecoil(1.0);
        st.mortarBedReady = false;
        st.brickSubStep = 0;
        st.toolId = 'truella';
        eng.player.setActiveTool('truella');
        st.phaseDone[2] = Math.min(def.stepsRequired, st.phaseDone[2] + 1);
        pushToast(tol <= 0.4 ? '¡Asentado perfecto ±0,0 mm!' : `Ladrillo bipedalis asentado (±${tol.toFixed(1)} mm).`);
      }
    } else if (p === 3) {
      eng.physics.adjustCraneHoist(0.24);
      eng.audio.play('creak');
      eng.player.triggerRecoil(0.8);
      if (eng.physics.state.craneHeight >= 0.72) {
        eng.economy.consume('travertine', 1);
        st.phaseDone[3] = Math.min(def.stepsRequired, st.phaseDone[3] + 1);
        eng.vfx.emitBurst(eng.builder.anchorCrane, 'dust', 24);
        eng.audio.play('brick');
        pushToast('Cornisa de travertino guiada sobre pernos de bronce.');
      } else {
        pushToast(`Izando sillar de 1,8 t… altura ${Math.round(eng.physics.state.craneHeight * 100)}%.`);
      }
    } else if (p === 4) {
      if (weatherSnap.rainIntensity > 0.5) {
        pushToast('Lluvia activa: la humedad reduce la adherencia en cimbras.');
      }
      eng.economy.consume('timber', 2);
      eng.vfx.emitBurst(eng.builder.anchorCentering, 'spark', 22);
      eng.audio.play('mallet');
      eng.player.triggerRecoil(1.2);
      st.phaseDone[4] = Math.min(def.stepsRequired, st.phaseDone[4] + 1);
      eng.physics.lockFalseworkStep(st.phaseDone[4], def.stepsRequired);
      pushToast(`Perno clavado en costilla de roble · estabilidad ${eng.physics.state.falseworkStabilityPct}%.`);
    } else if (p === 5) {
      const jointErr = Math.abs(eng.physics.state.marbleJointMm - 2.0);
      eng.economy.consume('marble', 1);
      eng.campaign.recordPrecisionSample(jointErr);
      eng.vfx.emitBurst(eng.builder.anchorMarble, 'spark', 18);
      eng.audio.play(jointErr <= 0.2 ? 'perfect' : 'anchor');
      eng.player.triggerRecoil(0.95);
      st.marbleAnchorsSet = Math.min(4, st.marbleAnchorsSet + 1);
      st.phaseDone[5] = Math.min(def.stepsRequired, st.phaseDone[5] + 1);
      pushToast(`Losa Giallo Antico fijada · junta ${eng.physics.state.marbleJointMm.toFixed(1)} mm.`);
    }

    // Check phase completion reward & Imperial deadlines!
    if (st.phaseDone[p] >= def.stepsRequired) {
      const res = eng.campaign.markPhaseCompleted(p, eng.time.getYearAd(), eng.time.getMonthIndex());
      if (res.bonusHs !== 0) {
        eng.economy.applyTreasuryDelta(res.bonusHs, res.msg);
        pushToast(res.msg);
        eng.audio.play('chime');
      }
      if (st.phaseDone.every((v, idx) => v >= BUILDER_PHASES[idx].stepsRequired)) {
        st.completedAll = true;
        eng.cine.play('descimbre');
      }
    }

    const ratios = BUILDER_PHASES.map((bp, i) => Math.min(1, st.phaseDone[i] / bp.stepsRequired));
    const overall = ratios.reduce((a, b) => a + b, 0) / ratios.length;
    eng.time.recordKeyframe(p, ratios, overall);
    eng.builder.applyPhaseVisibility(p, ratios, false);
  }, [pushToast]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;

    const sceneMgr = new SceneManager(canvas, 'mane');
    const mats = createBuilderMaterials();
    const bridge = new AssetBridge();
    const campus = new CampusMartius(mats);
    const builder = new PantheonBuilder(mats, bridge);
    const vfx = new VFXSystem(campus.kilnSmokeOrigins);
    const audio = new AudioEngine();
    const cine = new CinematicDirector();
    const physics = new PhysicsLoop();
    const time = new TimeSystem();
    const weather = new WeatherSystem();
    const economy = new EconomyManager();
    const workforce = new WorkforceManager();
    const campaign = new CampaignManager();

    sceneMgr.scene.add(campus.group, builder.group, vfx.group);

    const player = new PlayerController(sceneMgr.camera, canvas, mats, {
      onPrimaryAction: handlePrimaryAction,
      onSecondaryAction: () => {
        if (stateRef.current.phaseId === 3) {
          physics.adjustCraneHoist(-0.22);
          audio.play('creak');
        } else {
          physics.adjustBrickYaw(-0.4);
        }
      },
      onTrimAction: () => {
        audio.play('mortar');
        vfx.emitBurst(builder.anchorBrick, 'mortar', 14);
        pushToast('Rebabas recortadas con la truella (20 mm).');
      },
      onCheckAction: () => {
        physics.impulseLibella(2.2);
        pushToast(`Nivel Libella comprobado: ±${physics.getToleranceMm().toFixed(1)} mm.`);
      },
      onWheelAdjust: (delta) => {
        const p = stateRef.current.phaseId;
        if (p === 2 || p === 0) physics.adjustBrickYaw(delta * 0.55);
        else if (p === 3) physics.adjustCraneBoom(delta * 2.2);
        else if (p === 5) physics.adjustMarbleJoint(delta * 0.2);
        else physics.adjustMixMoisture(delta * 2.5);
      },
      onSelectTool: (t) => {
        stateRef.current.toolId = t;
        player.setActiveTool(t);
      },
      onToggleFlight: () => {
        pushToast(player.isFlightMode() ? 'Vuelo de andamio ACTIVADO (Espacio/Ctrl)' : 'Modo peatón activado');
      },
      onToggleTabulae: () => {
        stateRef.current.tabulaeOpen = !stateRef.current.tabulaeOpen;
        setTabulaeOpen(stateRef.current.tabulaeOpen);
        player.setEnabled(!stateRef.current.tabulaeOpen && !stateRef.current.paused);
      },
      onToggleBrake: () => {
        physics.state.craneBrakeLocked = !physics.state.craneBrakeLocked;
        pushToast(physics.state.craneBrakeLocked ? 'Freno de rueda BLOQUEADO' : 'Freno liberado');
      },
      onSetSpeed: (spd) => {
        time.setSpeed(spd);
        pushToast(spd === 0 ? 'Tiempo en pausa (0x)' : `Velocidad temporal: ${spd}x`);
      },
      onStepSound: () => audio.play('step'),
    });

    player.placePose(BUILDER_PHASES[0].spawnPos, BUILDER_PHASES[0].lookAt);

    const sectionBox = new SectionBox(builder.surveyed.root, sceneMgr.renderer);
    sceneMgr.scene.add(sectionBox.helperMesh);
    setSecBoxFull({ ...sectionBox.fullBounds });
    setSecBoxState(sectionBox.getState());

    engineRef.current = {
      sceneMgr, bridge, campus, builder, player, vfx, audio, cine,
      physics, time, weather, economy, workforce, campaign, sectionBox,
    };

    // Progressive async material upgrade from HARQ's real photo library!
    void bridge.enhanceMaterialsWithLibrary(mats, (ratio, label) => {
      if (disposed) return;
      setLoadProgress(Math.min(1, 0.12 + ratio * 0.88));
      setLoadLabel(label);
    }).then(() => {
      if (disposed) return;
      setLoadProgress(1);
      window.setTimeout(() => {
        if (!disposed) setLoading(false);
      }, 320);
    });

    const onResize = () => sceneMgr.resize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight);
    window.addEventListener('resize', onResize);
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (stateRef.current.tabulaeOpen || stateRef.current.paused || cine.isActive())) {
        e.preventDefault();
        if (cine.isActive()) cine.stop();
        stateRef.current.tabulaeOpen = false;
        stateRef.current.paused = false;
        setTabulaeOpen(false);
        player.setEnabled(true);
      }
    };
    window.addEventListener('keydown', onEscape);

    let rafId = 0;
    let lastMs = performance.now();
    let fpsFrames = 0;
    let fpsTimer = 0;
    let measuredFps = 60;
    let lowFpsStreak = 0;
    let lowFpsWarned = false;
    let uiTimer = 0;
    const elapsedStart = performance.now();

    const loop = (now: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) / 1000));
      lastMs = now;
      const elapsed = (now - elapsedStart) / 1000;

      fpsFrames += 1;
      fpsTimer += dt;
      if (fpsTimer >= 0.5) {
        measuredFps = Math.round(fpsFrames / fpsTimer);
        fpsFrames = 0;
        fpsTimer = 0;
        if (!lowFpsWarned && elapsed > 6 && measuredFps > 0 && measuredFps < 20) {
          lowFpsStreak += 1;
          if (lowFpsStreak >= 8) {
            lowFpsWarned = true;
            pushToast('GPU ajustada detectada (<20 fps). Usa [TAB] → Ajustes → Ligera.');
          }
        } else {
          lowFpsStreak = 0;
        }
      }

      const st = stateRef.current;

      // 1. Fixed 60 Hz physics simulation
      physics.step(dt);

      // 2. Roman calendar, seasonal weather, logistics & workforce automation
      const tRes = time.update(st.paused || st.tabulaeOpen ? 0 : dt);
      const wSnap = weather.update(dt, time.getSeason());
      const dailyWages = workforce.getDailyWages();
      const arrivals = economy.update(tRes.daysPassed, tRes.wholeDayTick, dailyWages, workforce.getCartSpeedMultiplier());
      if (arrivals.length) pushToast(arrivals[0]);

      // Assigned workers advance their phase slowly if stock exists!
      if (!st.paused && tRes.daysPassed > 0 && !economy.hasCriticalStockOut()) {
        for (const bp of BUILDER_PHASES) {
          const workers = workforce.getAssignedWorkersForPhase(bp.id);
          if (workers > 0 && st.phaseDone[bp.id] < bp.stepsRequired) {
            st.autoAccum[bp.id] += tRes.daysPassed * workers * 0.045 * workforce.getAutoRateMultiplier() * wSnap.productivityFactor;
            if (st.autoAccum[bp.id] >= 1) {
              st.autoAccum[bp.id] -= 1;
              st.phaseDone[bp.id] = Math.min(bp.stepsRequired, st.phaseDone[bp.id] + 1);
              if (bp.id === 2) economy.consume('bricks', 4);
              const ratiosNow = BUILDER_PHASES.map((x, i) => Math.min(1, st.phaseDone[i] / x.stepsRequired));
              builder.applyPhaseVisibility(st.phaseId, ratiosNow, false);
            }
          }
        }
      }

      // Check imperial inspection trigger
      const ratiosAll = BUILDER_PHASES.map((bp, i) => Math.min(1, st.phaseDone[i] / bp.stepsRequired));
      const overall = ratiosAll.reduce((a, b) => a + b, 0) / ratiosAll.length;
      campaign.checkInspection(time.getYearAd(), overall);

      // Time-lapse orbital override
      if (tRes.timelapseRatio !== null) {
        const a = tRes.timelapseRatio * Math.PI * 2;
        sceneMgr.camera.position.set(Math.sin(a) * 68, 28 + Math.sin(a * 0.5) * 14, 14 + Math.cos(a) * 68);
        sceneMgr.camera.lookAt(0, 12, 8);
        const simPhase = Math.min(5, Math.floor(tRes.timelapseRatio * 6)) as BuilderPhaseId;
        builder.applyPhaseVisibility(simPhase, ratiosAll.map((_, i) => (i <= simPhase ? 1 : 0.2)), tRes.timelapseRatio > 0.85);
      } else if (st.paused) {
        // Slow living orbital background when paused!
        const a = elapsed * 0.08;
        sceneMgr.camera.position.set(Math.sin(a) * 58, 24, 16 + Math.cos(a) * 58);
        sceneMgr.camera.lookAt(0, 10, 10);
      } else if (!cine.update(dt, sceneMgr.camera)) {
        player.update(dt, elapsed, true);
      }

      // 3. Apply solar day/night arc + weather + torches + LOD
      const { azimuthDeg, elevationDeg } = time.getSunAngles();
      sceneMgr.applySolarAngles(azimuthDeg, elevationDeg, wSnap.cloudCover, wSnap.rainIntensity);
      campus.applyEnvironmentState(time.isNight(), wSnap.mudDarkness, st.graphics.lod);
      campus.update(dt, elapsed, economy.getActiveDeliveryProgress());

      // 4. Interactive station visuals & VFX
      builder.updateInteractiveFeedback({
        elapsed,
        activePhase: st.phaseId,
        mortarBedReady: st.mortarBedReady,
        brickYawErrorDeg: physics.state.brickYawErrorDeg,
        craneHeight: physics.state.craneHeight,
        craneBoomDeg: physics.state.craneBoomDeg,
        ropeSwayDeg: physics.state.ropeSwayDeg,
        marbleJointMm: physics.state.marbleJointMm,
      });

      const sunDir = sceneMgr.getSunDirection();
      vfx.setGodRayOrientation(sunDir, st.phaseId === 5 || st.phaseId === 4 || overall > 0.85);
      vfx.setWeatherState(wSnap.rainIntensity, wSnap.dustMultiplier, sceneMgr.camera.position);
      vfx.update(dt, elapsed);

      sceneMgr.render(elapsed);

      // 5. Throttled HUD snapshot (~10 Hz)
      uiTimer += dt;
      if (uiTimer >= 0.1) {
        uiTimer = 0;
        const p = st.phaseId;
        const def = BUILDER_PHASES[p];
        const tolMm = Math.max(0, Number((physics.getToleranceMm() - workforce.getPrecisionBonusMm()).toFixed(1)));
        const libLabel = tolMm <= 0.6 ? 'PERFECT' : tolMm <= 2.0 ? 'ÓPTIMO' : 'DESVIADO';
        const fwd = new THREE.Vector3();
        sceneMgr.camera.getWorldDirection(fwd);
        const compassDeg = ((Math.atan2(fwd.x, -fwd.z) * 180) / Math.PI + 360) % 360;
        const distCenter = Math.hypot(sceneMgr.camera.position.x, sceneMgr.camera.position.z);
        // LOD interior culling: hide outer Campus Martius carts/LODs when strictly inside closed rotunda
        campus.setInteriorCulling(distCenter < 20.5 && p >= 3 && !secBoxOpenRef.current);

        let alignment: AlignmentReadout = { visible: false, title: '', rows: [] };
        let activePrompt = '[CLICK / E] Ejecutar acción de obra';
        let secondaryPrompt = '[TAB] Gestión · [Espacio] Pausa reloj';
        if (p === 0) {
          activePrompt = '[CLICK / E] Fijar piquete de perímetro (43,3 m)';
          alignment = {
            visible: true,
            title: 'REPLANTEO · GROMA & CHOROBATES',
            rows: [
              { label: 'DIÁMETRO', value: '43,30 m', tone: 'gold' },
              { label: 'DESVIACIÓN', value: `±${tolMm.toFixed(1)} mm`, tone: tolMm <= 2 ? 'ok' : 'warn' },
            ],
          };
        } else if (p === 1) {
          activePrompt = '[CLICK / E] Verter mortero y apisonar (Fistuca)';
          alignment = {
            visible: true,
            title: 'OPUS CAEMENTICIUM',
            rows: [
              { label: 'DENSIDAD', value: `${physics.state.concreteDensity} %`, tone: physics.state.concreteDensity >= 80 ? 'ok' : 'gold' },
              { label: 'HUMEDAD MEZCLA', value: `${Math.round(physics.state.concreteMixMoisture)} %`, tone: 'ok' },
            ],
          };
        } else if (p === 2) {
          activePrompt = st.brickSubStep === 0 ? '[CLICK / E] Extender mortero (20 mm)' : '[CLICK / E] Asentar ladrillo bipedalis';
          secondaryPrompt = '[Rueda/LB-RB] Alinear · [X] Recortar';
          alignment = {
            visible: true,
            title: `ALINEACIÓN: ${(100 - tolMm * 1.4).toFixed(1)} %`,
            rows: [
              { label: 'ESPESOR MORTERO', value: '20 mm', tone: 'gold' },
              { label: 'TOLERANCIA', value: `±${tolMm.toFixed(1)} mm`, tone: tolMm <= 2 ? 'ok' : 'warn' },
              { label: 'NIVEL', value: libLabel, tone: tolMm <= 2 ? 'ok' : 'warn' },
            ],
          };
        } else if (p === 3) {
          activePrompt = '[CLICK / E] Izar · [CLICK DER] Bajar cornisa';
          secondaryPrompt = '[Rueda] Girar pluma · [B] Freno';
          alignment = {
            visible: true,
            title: 'POLYSPASTON · CARGA 1,8 T',
            rows: [
              { label: 'TENSIÓN CABLE', value: `${physics.state.ropeTensionPct} %`, tone: physics.state.ropeTensionPct > 90 ? 'warn' : 'ok' },
              { label: 'PLUMA', value: `${Math.round(physics.state.craneBoomDeg)}°`, tone: 'gold' },
              { label: 'FRENO', value: physics.state.craneBrakeLocked ? 'BLOQUEADO' : 'LIBRE', tone: 'gold' },
            ],
          };
        } else if (p === 4) {
          activePrompt = '[CLICK / E] Clavar perno de hierro en cimbra';
          alignment = {
            visible: true,
            title: 'CIMBRA DE ROBLE · ARMATURA',
            rows: [
              { label: 'CARGA ESTRUCTURAL', value: `${physics.state.falseworkLoadTons} T`, tone: 'gold' },
              { label: 'ESTABILIDAD', value: `${physics.state.falseworkStabilityPct} %`, tone: physics.state.falseworkStabilityPct >= 92 ? 'ok' : 'warn' },
            ],
          };
        } else if (p === 5) {
          activePrompt = '[CLICK / E] Fijar losa Giallo Antico y grapa';
          secondaryPrompt = '[Rueda] Ajustar junta (2 mm)';
          alignment = {
            visible: true,
            title: 'APLACADO MÁRMOL INTERIOR',
            rows: [
              { label: 'JUNTA', value: `${physics.state.marbleJointMm.toFixed(1)} mm`, tone: Math.abs(physics.state.marbleJointMm - 2) <= 0.4 ? 'ok' : 'warn' },
              { label: 'GRAPAS BRONCE', value: `${st.marbleAnchorsSet}/4`, tone: 'gold' },
            ],
          };
        }

        if (st.toast && performance.now() > st.toastUntil) st.toast = null;

        setSnap({
          phaseId: p,
          phaseProgress: ratiosAll[p],
          overallProgress: overall,
          stepDone: st.phaseDone[p],
          stepRequired: def.stepsRequired,
          toolId: st.toolId,
          roleId: def.roleId,
          timeOfDay: time.getSnapshot().hour < 11 ? 'mane' : time.getSnapshot().hour < 17 ? 'meridies' : 'vesper',
          zoneTitle: distCenter < 22 ? 'ROTUNDA INTERIOR · 43,3 M' : 'CAMPUS MARTIUS · PRONAOS',
          zoneSubtitle: def.titleEs,
          weatherLabel: wSnap.labelEs,
          fps: measuredFps,
          compassDeg,
          playerX: sceneMgr.camera.position.x,
          playerY: sceneMgr.camera.position.y,
          playerZ: sceneMgr.camera.position.z,
          insideRotunda: distCenter < 22,
          flightMode: player.isFlightMode(),
          pointerLocked: player.isLocked(),
          gamepadConnected: player.hasGamepad(),
          inputMode: player.getInputMode(),
          soundOn: audio.isEnabled(),
          paused: st.paused,
          time: time.getSnapshot(),
          weather: wSnap,
          economy: economy.getSnapshot(dailyWages),
          workforce: workforce.getSnapshot(),
          campaign: campaign.getSnapshot(),
          graphics: st.graphics,
          libellaOffsetMm: physics.state.libellaAngleDeg,
          libellaLabel: libLabel,
          toleranceMm: tolMm,
          brickSubStep: st.brickSubStep,
          mortarBedReady: st.mortarBedReady,
          concreteDensity: physics.state.concreteDensity,
          concreteMixMoisture: Math.round(physics.state.concreteMixMoisture),
          ropeTensionPct: physics.state.ropeTensionPct,
          craneLoadTons: physics.state.craneLoadTons,
          craneCapacityTons: physics.state.craneCapacityTons,
          craneHeightPct: Math.round(physics.state.craneHeight * 100),
          craneRotationLocked: physics.state.craneBrakeLocked,
          craneBoomDeg: physics.state.craneBoomDeg,
          cableWearPct: Math.round(physics.state.cableWearPct),
          falseworkLoadTons: physics.state.falseworkLoadTons,
          falseworkStabilityPct: physics.state.falseworkStabilityPct,
          marbleJointMm: physics.state.marbleJointMm,
          marbleAnchorsSet: st.marbleAnchorsSet,
          activePrompt,
          secondaryPrompt,
          alignment,
          stock: {
            bricksPlaced: Math.round(14 + ratiosAll[2] * 146),
            bricksTotal: 160,
            mortarLiters: economy.stock.pozzolana,
            limeLiters: economy.stock.lime,
            tuffBlocks: economy.stock.tuff,
            timberRibs: Math.round(18 + ratiosAll[4] * 12),
            timberTotal: 30,
            ironSpikes: 32 - st.phaseDone[4] * 4,
            oakWedges: 14,
            hempRopeMeters: 85,
            gialloSlabs: Math.min(12, 5 + st.phaseDone[5]),
            gialloTotal: 12,
            bronzeAnchors: 18,
            travertineBlocks: economy.stock.travertine,
          },
          dialogue: null,
          cinematic: cine.getActive()?.id ?? null,
          cinematicCaption: cine.getActive()?.captionEs ?? '',
          completedAll: st.completedAll,
          toast: st.toast,
        });
      }
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onEscape);
      player.dispose();
      audio.dispose();
      vfx.dispose();
      sectionBox.dispose();
      campus.dispose();
      builder.dispose();
      bridge.dispose();
      mats.dispose();
      sceneMgr.dispose();
      engineRef.current = null;
    };
  }, [handlePrimaryAction, pushToast]);

  const triggerAutoFade = useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    el.classList.add('is-moving');
    if (moveFadeTimerRef.current !== null) window.clearTimeout(moveFadeTimerRef.current);
    moveFadeTimerRef.current = window.setTimeout(() => {
      el.classList.remove('is-moving');
    }, 650);
  }, []);

  return (
    <div
      ref={rootRef}
      className="cb-root"
      data-constructor-root
      onPointerMove={(e) => { if (e.buttons > 0) triggerAutoFade(); }}
      onKeyDown={(e) => {
        if (/^(Key[WASD]|Arrow)/.test(e.code)) triggerAutoFade();
      }}
    >
      <canvas ref={canvasRef} className="cb-canvas" />
      <HUD
        snap={snap}
        loading={loading}
        loadProgress={loadProgress}
        loadLabel={loadLabel}
        tabulaeOpen={tabulaeOpen}
        onToggleTabulae={(open) => {
          const next = open ?? !stateRef.current.tabulaeOpen;
          stateRef.current.tabulaeOpen = next;
          setTabulaeOpen(next);
          engineRef.current?.player.setEnabled(!next && !stateRef.current.paused);
        }}
        onSelectPhase={(p) => selectPhase(p, true)}
        onSelectTool={(t) => {
          stateRef.current.toolId = t;
          engineRef.current?.player.setActiveTool(t);
        }}
        onSetSpeed={(spd: SimSpeed) => {
          engineRef.current?.time.setSpeed(spd);
          pushToast(spd === 0 ? 'Reloj en pausa (0x)' : `Velocidad: ${spd}x`);
        }}
        onToggleSound={() => {
          const eng = engineRef.current;
          if (!eng) return;
          const next = !eng.audio.isEnabled();
          eng.audio.setEnabled(next);
          pushToast(next ? 'Audio de obra activado' : 'Audio silenciado');
        }}
        onTogglePause={() => {
          stateRef.current.paused = !stateRef.current.paused;
          engineRef.current?.player.setEnabled(!stateRef.current.paused && !stateRef.current.tabulaeOpen);
        }}
        onOrderResource={(rk: ResourceKey) => {
          const eng = engineRef.current;
          if (!eng) return;
          const r = eng.economy.orderResource(rk, eng.workforce.getCartSpeedMultiplier());
          pushToast(r.msg);
        }}
        onHire={(s: CrewSpecialty) => {
          const eng = engineRef.current;
          if (!eng) return;
          const fee = eng.workforce.hire(s);
          if (fee > 0) {
            eng.economy.applyTreasuryDelta(-fee, `Contratación de ${s} (−${fee} HS).`);
            pushToast(`+1 obrero contratado (−${fee} HS).`);
          }
        }}
        onFire={(s: CrewSpecialty) => {
          if (engineRef.current?.workforce.fire(s)) pushToast('Obrero retirado de la cuadrilla.');
        }}
        onAssignCrew={(s: CrewSpecialty, p: BuilderPhaseId) => {
          engineRef.current?.workforce.assignPhase(s, p);
          pushToast(`Cuadrilla asignada a Fase ${BUILDER_PHASES[p].romanNum}.`);
        }}
        onBuyUpgrade={(u: UpgradeId) => {
          const eng = engineRef.current;
          if (!eng) return;
          const res = eng.workforce.buyUpgrade(u, eng.economy.getBalance());
          if (res.ok) eng.economy.applyTreasuryDelta(-res.costHs, res.msg);
          pushToast(res.msg);
        }}
        onResolveInspection={() => {
          const eng = engineRef.current;
          if (!eng) return;
          const res = eng.campaign.resolveInspection();
          eng.economy.applyTreasuryDelta(res.deltaHs, res.passed ? 'Bonificación imperial recibida.' : 'Penalización de obra aplicada.');
          eng.audio.play(res.passed ? 'chime' : 'mallet');
          pushToast(res.passed ? `Bonificación +${res.deltaHs.toLocaleString('es-ES')} HS` : `Corrección ${res.deltaHs.toLocaleString('es-ES')} HS`);
        }}
        onPlayCinematic={(id: CinematicId) => {
          engineRef.current?.cine.play(id);
          pushToast(`Cinemática: ${CINEMATICS[id].titleEs}`);
        }}
        onStopCinematic={() => engineRef.current?.cine.stop()}
        onStartTimelapse={() => {
          engineRef.current?.time.startTimelapse();
          pushToast('Iniciando Time-Lapse orbital del Panteón…');
        }}
        onUpdateGraphics={(patch) => {
          stateRef.current.graphics = { ...stateRef.current.graphics, ...patch };
          engineRef.current?.sceneMgr.applyGraphicsSettings(
            stateRef.current.graphics.shadows,
            stateRef.current.graphics.postProcessing,
          );
          pushToast('Ajustes gráficos aplicados');
        }}
        onOpenPantheonRecord={onOpenPantheonRecord}
        onBack={onBack}
        onCopyUe5Launcher={() => {
          void navigator.clipboard?.writeText('D:\\JALAL\\ETSA\\HarqBuilder\\Abrir_HARQ_Builder_UE5.bat').catch(() => undefined);
          pushToast('Ruta UE 5.9 copiada al portapapeles.');
        }}
        xrayActive={xrayActive}
        onToggleXRay={() => {
          const next = !xrayActive;
          setXrayActive(next);
          engineRef.current?.builder.setStructuralXRay(next);
          engineRef.current?.sectionBox.reapplyToCurrentMaterials();
          pushToast(next ? 'Escáner GLSL activo: terracota=compresión · pizarra=cúpula · hueso=anillos (rejilla 2 m)' : 'Vista PBR restaurada');
        }}
        scaleVisible={scaleVisible}
        onToggleScale={() => {
          const next = !scaleVisible;
          setScaleVisible(next);
          engineRef.current?.builder.setScaleFigureVisible(next);
          pushToast(next ? 'Escala humana universal activa (1,75 m + regla métrica)' : 'Escala humana oculta');
        }}
        crewVisible={crewVisible}
        onToggleCrew={() => {
          const next = !crewVisible;
          setCrewVisible(next);
          engineRef.current?.campus.setCrewAndCartsVisible(next);
          pushToast(next ? 'Obra viva: cuadrilla y carros de suministro visibles' : 'Solo Panteón: entorno arquitectónico limpio');
        }}
        secBoxOpen={secBoxOpen}
        secBoxFull={secBoxFull}
        secBoxState={secBoxState}
        onToggleSecBox={() => {
          const sb = engineRef.current?.sectionBox;
          const next = !secBoxOpen;
          setSecBoxOpen(next);
          if (sb) {
            sb.setEnabled(next);
            setSecBoxState(sb.getState());
          }
        }}
        onChangeSecBox={(patch) => {
          const sb = engineRef.current?.sectionBox;
          if (!sb) return;
          sb.setBounds(patch);
          setSecBoxState(sb.getState());
        }}
        onInvertSecBox={() => {
          const sb = engineRef.current?.sectionBox;
          if (!sb) return;
          sb.setInverted(!sb.getState().inverted);
          setSecBoxState(sb.getState());
        }}
        onResetSecBox={() => {
          const sb = engineRef.current?.sectionBox;
          if (!sb) return;
          sb.reset();
          setSecBoxState(sb.getState());
        }}
        onTestAcoustics={(preset) => {
          playAcousticClapTest(preset);
          pushToast('Reverberación espacial simulada: rotonda de mármol (~5,8 s RT60)');
        }}
      />
    </div>
  );
};

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Keyboard,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import {
  createPresaEngine,
  PRESA_HELP_ROWS,
  PRESA_VIEWS,
  type PresaEngine,
  type PresaPose,
} from '@/three/presa/presaEngine';
import './presaVisit.css';

interface PresaVisit3DScreenProps {
  settings: AppSettings;
  onBackToRecord: () => void;
}

const EYE_H = (zone: number) => (zone === 1 ? 2.54 : 1.72);
const WALK_SPEED = 3.08;
const RUN_SPEED = 8.8;
const LOOK_SENS = 0.00255;

export const PresaVisit3DScreen: React.FC<PresaVisit3DScreenProps> = ({ settings, onBackToRecord }) => {
  const es = settings.lang === 'es';
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PresaEngine | null>(null);

  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [panel, setPanel] = useState<'none' | 'views' | 'help'>('none');
  const [soundOn, setSoundOn] = useState(false);
  const [showTips, setShowTips] = useState(false);

  const playingRef = useRef(false);
  const readyRef = useRef(false);
  const keysRef = useRef<Set<string>>(new Set());
  const touchMoveRef = useRef<{ fwd: number; side: number }>({ fwd: 0, side: 0 });
  const dragLookRef = useRef<{ active: boolean; lastX: number; lastY: number }>({ active: false, lastX: 0, lastY: 0 });
  const zoomOffsetRef = useRef(0);
  const velRef = useRef<[number, number]>([0, 0]);
  const dirtyRef = useRef(true);
  const poseRef = useRef<PresaPose>({
    x: PRESA_VIEWS[0].x,
    y: PRESA_VIEWS[0].y,
    z: 378.7,
    az: PRESA_VIEWS[0].az,
    pitch: PRESA_VIEWS[0].pitch,
    zone: PRESA_VIEWS[0].zone,
    fov: PRESA_VIEWS[0].fov,
    wide: PRESA_VIEWS[0].fov,
    index: 0,
  });
  const tipsTimerRef = useRef<number | null>(null);
  const lockingRef = useRef(false);
  const pixelRatioRef = useRef(1.12);

  const applyView = useCallback((idx: number) => {
    const v = PRESA_VIEWS[idx];
    const eng = engineRef.current;
    if (!v || !eng) return;
    const fz = eng.floor(v.zone, v.x, v.y);
    if (fz === null) return;
    poseRef.current = {
      x: v.x,
      y: v.y,
      z: fz + EYE_H(v.zone),
      az: v.az,
      pitch: v.pitch,
      zone: v.zone,
      fov: v.fov,
      wide: v.fov,
      index: idx,
    };
    zoomOffsetRef.current = 0;
    velRef.current = [0, 0];
    dirtyRef.current = true;
    eng.draw(poseRef.current, 0, true);
  }, []);

  const requestLock = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas?.requestPointerLock || lockingRef.current || document.pointerLockElement === canvas) return;
    lockingRef.current = true;
    try {
      await canvas.requestPointerLock();
    } catch { /* ignore pointer lock rejections */ } finally {
      lockingRef.current = false;
    }
  }, []);

  const exitWalk = useCallback(() => {
    if (!playingRef.current) return;
    playingRef.current = false;
    setPlaying(false);
    keysRef.current.clear();
    dragLookRef.current.active = false;
    touchMoveRef.current = { fwd: 0, side: 0 };
    velRef.current = [0, 0];
    setShowTips(false);
    if (document.pointerLockElement) {
      try { document.exitPointerLock(); } catch { /* ignore */ }
    }
  }, []);

  const enterWalk = useCallback(() => {
    if (!readyRef.current || playingRef.current) return;
    setPanel('none');
    playingRef.current = true;
    setPlaying(true);
    setHasEntered(true);
    setShowTips(true);
    if (tipsTimerRef.current) window.clearTimeout(tipsTimerRef.current);
    tipsTimerRef.current = window.setTimeout(() => setShowTips(false), 4200);
    dirtyRef.current = true;
    void requestLock();
  }, [requestLock]);

  const toggleSound = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const next = !eng.sound;
    eng.setSound(next);
    setSoundOn(next);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await rootRef.current?.requestFullscreen();
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    let cancelled = false;
    let rafId = 0;
    let lastTime = performance.now();

    const handleResize = () => {
      const eng = engineRef.current;
      if (!eng) return;
      const w = root.clientWidth || window.innerWidth;
      const h = root.clientHeight || window.innerHeight;
      pixelRatioRef.current = Math.min(1.5, (window.devicePixelRatio || 1) * 1.12, Math.sqrt(52e5 / Math.max(1, w * h)));
      eng.resize(pixelRatioRef.current, w, h);
      dirtyRef.current = true;
    };

    const down = (a: string, b?: string) => Number(keysRef.current.has(a) || (b ? keysRef.current.has(b) : false));

    const stepWalk = (dt: number) => {
      const eng = engineRef.current;
      if (!eng) return;
      const p = poseRef.current;
      const fwd = (down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown')) + touchMoveRef.current.fwd;
      const side = (down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')) + touchMoveRef.current.side;
      const speed = (down('ShiftLeft', 'ShiftRight') ? RUN_SPEED : WALK_SPEED) / Math.max(1, Math.hypot(fwd, side));
      const ca = Math.cos(p.az);
      const sa = Math.sin(p.az);
      const alpha = 1 - Math.exp(-dt * 15);
      velRef.current[0] += (speed * (ca * fwd + sa * side) - velRef.current[0]) * alpha;
      velRef.current[1] += (speed * (sa * fwd - ca * side) - velRef.current[1]) * alpha;

      if (Math.abs(velRef.current[0]) + Math.abs(velRef.current[1]) > 0.001) {
        dirtyRef.current = true;
        const steps = Math.max(1, Math.ceil((dt * Math.hypot(velRef.current[0], velRef.current[1])) / 0.043));
        const dx = (velRef.current[0] * dt) / steps;
        const dy = (velRef.current[1] * dt) / steps;
        for (let i = 0; i < steps; i++) {
          if (eng.allowed(p.zone, p.x + dx, p.y)) p.x += dx;
          if (eng.allowed(p.zone, p.x, p.y + dy)) p.y += dy;
        }
      }
      const floorZ = eng.floor(p.zone, p.x, p.y);
      if (floorZ !== null) {
        const targetZ = floorZ + EYE_H(p.zone);
        if (Math.abs(targetZ - p.z) > 0.001) dirtyRef.current = true;
        p.z += (targetZ - p.z) * (1 - Math.exp(-dt * 15));
      }
      const targetFov = Math.max(29, Math.min(100, p.wide - zoomOffsetRef.current));
      if (Math.abs(targetFov - p.fov) > 0.005) dirtyRef.current = true;
      p.fov += (targetFov - p.fov) * (1 - Math.exp(-dt * 10));
    };

    const tick = (now: number) => {
      if (cancelled) return;
      const eng = engineRef.current;
      const dt = Math.max(0.001, Math.min(0.072, (now - lastTime) / 1000));
      lastTime = now;
      if (eng) {
        if (playingRef.current) stepWalk(dt);
        // Animated traffic cars keep moving smoothly even on landing/menu view!
        eng.draw(poseRef.current, dt, dirtyRef.current && !playingRef.current);
        dirtyRef.current = false;
      }
      rafId = requestAnimationFrame(tick);
    };

    const onLockChange = () => {
      if (!document.pointerLockElement && playingRef.current) exitWalk();
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!playingRef.current) return;
      const p = poseRef.current;
      const sens = LOOK_SENS * (p.fov / 64);
      if (document.pointerLockElement === canvas) {
        if (Math.abs(e.movementX) < window.innerWidth * 0.42 && Math.abs(e.movementY) < window.innerHeight * 0.42) {
          p.az -= e.movementX * sens;
          p.pitch = Math.max(-1.543, Math.min(1.543, p.pitch - e.movementY * sens));
          dirtyRef.current = true;
        }
      } else if (dragLookRef.current.active) {
        const dx = e.clientX - dragLookRef.current.lastX;
        const dy = e.clientY - dragLookRef.current.lastY;
        dragLookRef.current.lastX = e.clientX;
        dragLookRef.current.lastY = e.clientY;
        p.az -= dx * sens * 1.4;
        p.pitch = Math.max(-1.543, Math.min(1.543, p.pitch - dy * sens * 1.4));
        dirtyRef.current = true;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!readyRef.current) return;
      setPanel('none');
      dragLookRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
      if (e.pointerType === 'mouse') {
        if (playingRef.current) void requestLock();
        else enterWalk();
      }
    };
    const onPointerUp = () => { dragLookRef.current.active = false; };
    const onWheel = (e: WheelEvent) => {
      if (!playingRef.current) return;
      zoomOffsetRef.current = Math.max(-16, Math.min(34, zoomOffsetRef.current - Math.sign(e.deltaY) * 4));
      dirtyRef.current = true;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.code === 'Escape') {
        e.stopPropagation();
        if (playingRef.current) exitWalk();
        else if (panel !== 'none') setPanel('none');
        else onBackToRecord();
        return;
      }
      if (e.code === 'KeyH') { exitWalk(); setPanel((p) => (p === 'help' ? 'none' : 'help')); return; }
      if (e.code === 'KeyM') { toggleSound(); return; }
      if (e.code === 'KeyF') { void toggleFullscreen(); return; }
      const n = Number(e.key) - 1;
      if (n >= 0 && n < PRESA_VIEWS.length) {
        applyView(n);
        enterWalk();
        return;
      }
      if (!playingRef.current && /^(Key[WASD]|Arrow.*)$/.test(e.code)) enterWalk();
      if (playingRef.current) keysRef.current.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => { keysRef.current.delete(e.code); };

    const onContextLost = (e: Event) => { e.preventDefault(); exitWalk(); };

    document.addEventListener('pointerlockchange', onLockChange);
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('webglcontextlost', onContextLost);

    createPresaEngine({
      canvas,
      onProgress: (pct) => { if (!cancelled) setProgress(pct); },
      isCancelled: () => cancelled,
    })
      .then((eng) => {
        if (!eng || cancelled) {
          eng?.dispose();
          return;
        }
        engineRef.current = eng;
        handleResize();
        applyView(0);
        readyRef.current = true;
        setReady(true);
        setProgress(100);
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('[Presa Hoover 3D]', err);
          setErrorMsg(
            es
              ? 'No se pudo iniciar la visita 3D. Comprueba WebGL 2 y vuelve a intentarlo.'
              : 'Could not launch 3D visit. Verify WebGL 2 support and try again.',
          );
        }
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (tipsTimerRef.current) window.clearTimeout(tipsTimerRef.current);
      if (document.pointerLockElement === canvas) {
        try { document.exitPointerLock(); } catch { /* ignore */ }
      }
      document.removeEventListener('pointerlockchange', onLockChange);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      engineRef.current?.dispose();
      engineRef.current = null;
      readyRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={rootRef} className={`pr-visit ${playing ? 'is-playing' : ''}`} data-presa-3d-screen>
      <canvas ref={canvasRef} className="pr-canvas" aria-label="Visita en primera persona de Presa Hoover" />

      {playing && (
        <div className="pr-play-bar">
          <button type="button" className="pr-back-btn" onClick={exitWalk}>
            <ArrowLeft size={14} />
            <span>{es ? 'Menú' : 'Menu'} (Esc)</span>
          </button>
          <button type="button" className="pr-back-btn" onClick={onBackToRecord}>
            <span>{es ? 'Volver a la ficha' : 'Back to record'}</span>
          </button>
        </div>
      )}

      {/* Atmospheric HARQ dark-gold overlay when in menu mode */}
      <div className="pr-layer">
        <header className="pr-header">
          <div className="pr-brand-wrap">
            <button type="button" className="pr-back-btn" data-presa-back onClick={onBackToRecord}>
              <ArrowLeft size={14} />
              <span>{es ? 'Volver a la ficha' : 'Back to record'}</span>
            </button>
            <div className="pr-brand hidden sm:flex">
              <svg viewBox="0 0 84 54" aria-hidden="true">
                <path d="M3 47h78M5 10q37 14 74 0v5q-37 14-74 0zM10 17l8 29m56-29-8 29M22 20v17h5V21m30 0v16h5V20M21 13V6h7v9m28 0V6h7v7M34 22l1 24m15-24-1 24M5 23v10l7 14m67-24v10l-7 14M19 41q5-2 10 0t10 0 10 0 10 0 9 0" />
              </svg>
              <span>Presa Hoover</span>
            </div>
          </div>

          <nav className="pr-tools" aria-label={es ? 'Opciones' : 'Options'}>
            <button
              type="button"
              className="pr-tool-btn"
              onClick={toggleSound}
              aria-pressed={soundOn}
              aria-label={es ? 'Sonido ambiental' : 'Ambient sound'}
              title={es ? 'Sonido (M)' : 'Sound (M)'}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            <button
              type="button"
              className="pr-tool-btn"
              onClick={() => setPanel((p) => (p === 'help' ? 'none' : 'help'))}
              aria-label={es ? 'Controles' : 'Controls'}
              title={es ? 'Controles (H)' : 'Controls (H)'}
            >
              <Keyboard size={17} />
            </button>
            <button
              type="button"
              className="pr-tool-btn"
              onClick={() => void toggleFullscreen()}
              aria-label={es ? 'Pantalla completa' : 'Fullscreen'}
              title={es ? 'Pantalla completa (F)' : 'Fullscreen (F)'}
            >
              <Maximize2 size={17} />
            </button>
          </nav>
        </header>

        <main className="pr-hero">
          <div className="pr-byline">
            {es ? 'Río Colorado · 1931–1936' : 'Colorado River · 1931–1936'}
          </div>
          <h1>Presa Hoover</h1>
          <div className="pr-actions">
            <button type="button" className="pr-enter" data-presa-enter onClick={enterWalk}>
              <span>{hasEntered ? (es ? 'Continuar visita' : 'Resume walk') : (es ? 'Explorar a pie' : 'Explore on foot')}</span>
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="pr-secondary"
              data-presa-views-btn
              onClick={() => setPanel((p) => (p === 'views' ? 'none' : 'views'))}
            >
              <MapIcon size={15} />
              <span>{es ? 'Vistas (1–5)' : 'Views (1–5)'}</span>
            </button>
          </div>
          <p className="pr-mobile-note">
            {es
              ? 'Experiencia óptima en escritorio (WASD + ratón). Táctil básico disponible.'
              : 'Best on desktop (WASD + mouse). Basic touch pad provided.'}
          </p>
        </main>

        <div className="pr-location">
          <MapPin size={14} className="text-[#e5ca93]" />
          <span>{es ? 'Nevada y Arizona, EE. UU. · 36,016° N, 114,738° O' : 'Nevada & Arizona, USA · 36.016° N, 114.738° W'}</span>
        </div>

        {panel !== 'none' && (
          <aside className="pr-panel" data-presa-panel={panel}>
            <div className="pr-panel-head">
              <h2>{panel === 'help' ? (es ? 'Controles' : 'Controls') : (es ? 'Vistas' : 'Views')}</h2>
              <button type="button" className="pr-tool-btn" onClick={() => setPanel('none')} aria-label={es ? 'Cerrar' : 'Close'}>
                <X size={15} />
              </button>
            </div>
            <div>
              {panel === 'help'
                ? PRESA_HELP_ROWS.map(([label, key]) => (
                    <div key={label} className="pr-row">
                      <span>{label}</span>
                      <kbd>{key}</kbd>
                    </div>
                  ))
                : PRESA_VIEWS.map((v, idx) => (
                    <button
                      key={v.label}
                      type="button"
                      data-presa-view={idx + 1}
                      className="pr-row"
                      onClick={() => {
                        applyView(idx);
                        setPanel('none');
                      }}
                    >
                      <span>{v.label}</span>
                      <kbd>{idx + 1}</kbd>
                    </button>
                  ))}
            </div>
          </aside>
        )}
      </div>

      {/* Transient keybind bar during walk mode */}
      <div className={`pr-tips ${showTips ? 'is-visible' : ''}`}>
        <span><b>W A S D</b> {es ? 'Caminar' : 'Walk'}</span>
        <span><b>{es ? 'Ratón' : 'Mouse'}</b> {es ? 'Mirar' : 'Look'}</span>
        <span><b>1–5</b> {es ? 'Vistas' : 'Views'}</span>
        <span><b>Esc</b> {es ? 'Menú' : 'Menu'}</span>
      </div>

      {/* Basic touch step pad for mobile / tablet users */}
      {playing && (
        <div className="pr-touch-pad" aria-label="Touch navigation">
          <span />
          <button
            type="button"
            className="pr-touch-btn"
            onPointerDown={() => { touchMoveRef.current.fwd = 1; }}
            onPointerUp={() => { touchMoveRef.current.fwd = 0; }}
            onPointerCancel={() => { touchMoveRef.current.fwd = 0; }}
          >
            <ChevronUp size={18} />
          </button>
          <span />
          <button
            type="button"
            className="pr-touch-btn"
            onPointerDown={() => { touchMoveRef.current.side = -1; }}
            onPointerUp={() => { touchMoveRef.current.side = 0; }}
            onPointerCancel={() => { touchMoveRef.current.side = 0; }}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="pr-touch-btn"
            onPointerDown={() => { touchMoveRef.current.fwd = -1; }}
            onPointerUp={() => { touchMoveRef.current.fwd = 0; }}
            onPointerCancel={() => { touchMoveRef.current.fwd = 0; }}
          >
            <ChevronDown size={18} />
          </button>
          <button
            type="button"
            className="pr-touch-btn"
            onPointerDown={() => { touchMoveRef.current.side = 1; }}
            onPointerUp={() => { touchMoveRef.current.side = 0; }}
            onPointerCancel={() => { touchMoveRef.current.side = 0; }}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Loading veil */}
      {!ready && (
        <div className="pr-loading">
          <div className="pr-loading-inner">
            <strong>Presa Hoover</strong>
            <small>{errorMsg ?? (es ? `Preparando la visita 3D · ${Math.round(progress)}%` : `Loading 3D visit · ${Math.round(progress)}%`)}</small>
            {!errorMsg && (
              <div className="pr-bar">
                <span style={{ width: `${Math.min(100, progress)}%` }} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

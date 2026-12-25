import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Keyboard,
  MapPin,
  Map as MapIcon,
  Maximize2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import {
  createRonchampEngine,
  RONCHAMP_VIEWS,
  type RonchampEngine,
  type RonchampPose,
} from '@/three/ronchamp/ronchampEngine';
import './ronchampVisit.css';

interface RonchampVisit3DScreenProps {
  settings: AppSettings;
  onBackToRecord: () => void;
}

const HELP_ROWS: [string, string][] = [
  ['Caminar', 'W A S D'],
  ['Mirar alrededor', 'Ratón'],
  ['Paso rápido', 'Mayús'],
  ['Acercar la vista', 'Rueda'],
  ['Cambiar de vista', '1 – 5'],
  ['Sonido ambiental', 'M'],
  ['Pantalla completa', 'F'],
  ['Menú / Salir', 'Esc'],
];

const EYE_H = 1.7;
const WALK_SPEED = 2.75;
const RUN_SPEED = 5.7;
const LOOK_SENS = 0.00275;

export const RonchampVisit3DScreen: React.FC<RonchampVisit3DScreenProps> = ({ settings, onBackToRecord }) => {
  const es = settings.lang === 'es';
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<RonchampEngine | null>(null);

  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [panel, setPanel] = useState<'none' | 'views' | 'help'>('none');
  const [soundOn, setSoundOn] = useState(false);
  const [showTips, setShowTips] = useState(false);

  // Imperative live simulation state inside refs for silky 60 fps loop
  const playingRef = useRef(false);
  const readyRef = useRef(false);
  const keysRef = useRef<Set<string>>(new Set());
  const touchMoveRef = useRef<{ fwd: number; side: number }>({ fwd: 0, side: 0 });
  const dragLookRef = useRef<{ active: boolean; lastX: number; lastY: number }>({ active: false, lastX: 0, lastY: 0 });
  const zoomOffsetRef = useRef(0);
  const velXRef = useRef(0);
  const velYRef = useRef(0);
  const poseRef = useRef<RonchampPose>({ x: -1.89, y: -10.5, z: 2.1, az: Math.PI / 2, pitch: 0.1, fov: 54 });
  const tipsTimerRef = useRef<number | null>(null);
  const lockingRef = useRef(false);
  const pixelRatioRef = useRef(1.2);

  const applyView = useCallback((idx: number) => {
    const v = RONCHAMP_VIEWS[idx];
    const eng = engineRef.current;
    if (!v || !eng) return;
    poseRef.current = {
      x: v.x,
      y: v.y,
      z: eng.surface(v.x, v.y) + EYE_H,
      az: v.az,
      pitch: v.pitch,
      fov: idx === 0 ? 58 : 54,
    };
    zoomOffsetRef.current = 0;
    velXRef.current = 0;
    velYRef.current = 0;
    eng.render(0, poseRef.current, true);
  }, []);

  const requestLock = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas?.requestPointerLock || lockingRef.current || document.pointerLockElement === canvas) return;
    lockingRef.current = true;
    try {
      await canvas.requestPointerLock();
    } catch {
      // ignore pointer lock denials on embedded or touch browsers
    } finally {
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
    velXRef.current = 0;
    velYRef.current = 0;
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
    tipsTimerRef.current = window.setTimeout(() => setShowTips(false), 4700);
    void requestLock();
  }, [requestLock]);

  const toggleSound = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const next = !eng.sound;
    eng.setSound(next);
    setSoundOn(eng.sound);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await rootRef.current?.requestFullscreen();
    } catch { /* ignore */ }
  }, []);

  // Boot & clean Three.js lifecycle with full GPU memory disposal
  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    let cancelled = false;
    let rafId = 0;
    let lastTime = performance.now();
    let frameCount = 0;
    let frameAccum = 0;

    const handleResize = () => {
      const eng = engineRef.current;
      if (!eng) return;
      const w = root.clientWidth || window.innerWidth;
      const h = root.clientHeight || window.innerHeight;
      pixelRatioRef.current = Math.min((window.devicePixelRatio || 1) * 1.12, 1.5, Math.sqrt(855e4 / Math.max(1, w * h)));
      eng.resize(w, h, pixelRatioRef.current);
    };

    const down = (a: string, b?: string) => Number(keysRef.current.has(a) || (b ? keysRef.current.has(b) : false));

    const stepWalk = (dt: number) => {
      const eng = engineRef.current;
      if (!eng) return;
      const fwd = (down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown')) + touchMoveRef.current.fwd;
      const side = (down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft')) + touchMoveRef.current.side;
      const speed = (down('ShiftLeft', 'ShiftRight') ? RUN_SPEED : WALK_SPEED) / Math.max(1, Math.hypot(fwd, side));
      const p = poseRef.current;
      const ca = Math.cos(p.az);
      const sa = Math.sin(p.az);
      const alpha = 1 - Math.exp(-dt * 13);
      velXRef.current += (speed * (ca * fwd + sa * side) - velXRef.current) * alpha;
      velYRef.current += (speed * (sa * fwd - ca * side) - velYRef.current) * alpha;

      const dist = dt * Math.hypot(velXRef.current, velYRef.current);
      const substeps = Math.max(1, Math.ceil(dist / 0.035));
      for (let i = 0; i < substeps; i++) {
        const dx = (velXRef.current * dt) / substeps;
        const dy = (velYRef.current * dt) / substeps;
        if (Math.abs(dx) > 1e-5 && eng.allowed(p.x + dx, p.y)) p.x += dx;
        if (Math.abs(dy) > 1e-5 && eng.allowed(p.x, p.y + dy)) p.y += dy;
      }
      p.z = eng.surface(p.x, p.y) + EYE_H;
      p.fov += (62 - zoomOffsetRef.current - p.fov) * (1 - Math.exp(-dt * 7));
    };

    const tick = (now: number) => {
      if (cancelled) return;
      const eng = engineRef.current;
      const dt = Math.max(0.001, Math.min(0.08, (now - lastTime) / 1000));
      lastTime = now;
      if (eng) {
        if (playingRef.current) stepWalk(dt);
        eng.render(dt, poseRef.current, false);
        if (playingRef.current) {
          frameCount++;
          frameAccum += dt;
          if (frameCount >= 80) {
            if (frameCount / frameAccum < 38 && pixelRatioRef.current > 0.755) {
              pixelRatioRef.current = Math.max(0.75, pixelRatioRef.current * 0.91);
              eng.resize(root.clientWidth || window.innerWidth, root.clientHeight || window.innerHeight, pixelRatioRef.current);
            }
            frameCount = 0;
            frameAccum = 0;
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const onLockChange = () => {
      if (!document.pointerLockElement && playingRef.current) {
        exitWalk();
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!playingRef.current) return;
      const p = poseRef.current;
      const sens = LOOK_SENS * (p.fov / 58);
      if (document.pointerLockElement === canvas) {
        p.az -= e.movementX * sens;
        p.pitch = Math.min(1.48, Math.max(-1.48, p.pitch - e.movementY * sens));
      } else if (dragLookRef.current.active) {
        const dx = e.clientX - dragLookRef.current.lastX;
        const dy = e.clientY - dragLookRef.current.lastY;
        dragLookRef.current.lastX = e.clientX;
        dragLookRef.current.lastY = e.clientY;
        p.az -= dx * sens * 1.4;
        p.pitch = Math.min(1.48, Math.max(-1.48, p.pitch - dy * sens * 1.4));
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
      zoomOffsetRef.current = Math.max(-17, Math.min(27, zoomOffsetRef.current - Math.sign(e.deltaY) * 3));
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!playingRef.current || !dragLookRef.current.active || e.touches.length !== 1) return;
      const t = e.touches[0];
      const p = poseRef.current;
      const sens = LOOK_SENS * 1.9 * (p.fov / 58);
      const dx = t.clientX - dragLookRef.current.lastX;
      const dy = t.clientY - dragLookRef.current.lastY;
      dragLookRef.current.lastX = t.clientX;
      dragLookRef.current.lastY = t.clientY;
      p.az -= dx * sens;
      p.pitch = Math.min(1.48, Math.max(-1.48, p.pitch - dy * sens));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey || !readyRef.current) return;
      const code = e.code;
      if (!e.repeat) {
        if (code === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          if (playingRef.current) exitWalk();
          else if (panel !== 'none') setPanel('none');
          else onBackToRecord();
          return;
        }
        if (code === 'KeyM') { toggleSound(); return; }
        if (code === 'KeyF') { void toggleFullscreen(); return; }
        if (code === 'KeyH') { exitWalk(); setPanel((p) => (p === 'help' ? 'none' : 'help')); return; }
        if (/^Digit[1-5]$/.test(code)) {
          applyView(Number(code.slice(-1)) - 1);
          enterWalk();
          return;
        }
        if (!playingRef.current && ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
          enterWalk();
        }
      }
      if (playingRef.current) keysRef.current.add(code);
    };

    const onKeyUp = (e: KeyboardEvent) => { keysRef.current.delete(e.code); };
    const onBlur = () => exitWalk();

    createRonchampEngine({
      canvas,
      assetBase: `${import.meta.env.BASE_URL}assets/ronchamp/datos/`,
      onProgress: (ratio) => { if (!cancelled) setProgress(ratio); },
      isCancelled: () => cancelled,
    })
      .then((eng) => {
        if (!eng || cancelled) return;
        engineRef.current = eng;
        handleResize();
        applyView(1); // Starts right before the South Door, exactly as original visita.js (`cg = 1`)
        readyRef.current = true;
        setReady(true);
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('[Ronchamp 3D]', err);
          setErrorMsg(
            es
              ? 'No se pudo iniciar la visita 3D. Verifica WebGL 2 en Chrome o Edge.'
              : 'Could not launch the 3D visit. Please verify WebGL 2 in Chrome or Edge.',
          );
        }
      });

    document.addEventListener('pointerlockchange', onLockChange);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (tipsTimerRef.current) window.clearTimeout(tipsTimerRef.current);
      if (document.pointerLockElement === canvas) {
        try { document.exitPointerLock(); } catch { /* ignore */ }
      }
      document.removeEventListener('pointerlockchange', onLockChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp);
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main
      ref={rootRef}
      className={`rc-visit${playing ? ' is-playing' : ''}`}
      data-harq-ronchamp-3d
    >
      <canvas
        ref={canvasRef}
        className="rc-canvas"
        aria-label={es ? 'Visita en primera persona de Notre-Dame du Haut' : 'First-person visit of Notre-Dame du Haut'}
      />

      {/* Active walk minimal escape/return bar */}
      {playing && (
        <div className="rc-play-bar">
          <button type="button" onClick={exitWalk}>
            <span>{es ? 'Menú (Esc)' : 'Menu (Esc)'}</span>
          </button>
          <button type="button" onClick={onBackToRecord} data-ronchamp-back>
            <ArrowLeft size={14} />
            <span>{es ? 'Volver a la ficha' : 'Back to record'}</span>
          </button>
        </div>
      )}

      {/* Touch step buttons shown only on touch devices while walking */}
      <div className="rc-touch-pad" aria-label={es ? 'Controles táctiles' : 'Touch controls'}>
        <button
          type="button"
          onPointerDown={() => { touchMoveRef.current.side = -1; }}
          onPointerUp={() => { touchMoveRef.current.side = 0; }}
          onPointerCancel={() => { touchMoveRef.current.side = 0; }}
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onPointerDown={() => { touchMoveRef.current.fwd = 1; }}
          onPointerUp={() => { touchMoveRef.current.fwd = 0; }}
          onPointerCancel={() => { touchMoveRef.current.fwd = 0; }}
        >
          <ChevronUp size={18} />
        </button>
        <button
          type="button"
          onPointerDown={() => { touchMoveRef.current.fwd = -1; }}
          onPointerUp={() => { touchMoveRef.current.fwd = 0; }}
          onPointerCancel={() => { touchMoveRef.current.fwd = 0; }}
        >
          <ChevronDown size={18} />
        </button>
        <button
          type="button"
          onPointerDown={() => { touchMoveRef.current.side = 1; }}
          onPointerUp={() => { touchMoveRef.current.side = 0; }}
          onPointerCancel={() => { touchMoveRef.current.side = 0; }}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* HARQ dark-gold framing layer */}
      <div className="rc-layer">
        <header className="rc-header">
          <div className="rc-brand-wrap">
            <button type="button" className="rc-back-btn" onClick={onBackToRecord} data-ronchamp-back>
              <ArrowLeft size={15} />
              <span>{es ? 'Volver a la ficha' : 'Back to record'}</span>
            </button>
            <div className="rc-brand">
              <svg viewBox="0 0 84 54" aria-hidden="true">
                <path d="M3 47h78M9 46V22c0-6 7-12 15-10l4 14M15 25q22 0 37-22 8 15 28 20v6q-15 1-28-14-12 15-37 14zM18 29v17m34-31v32m21-17v17M28 34v2m6 3v2m8-11v3m2 6v1M58 32h11m-5-5v12" />
              </svg>
              <span>Notre-Dame du Haut · HARQ</span>
            </div>
          </div>

          <nav className="rc-tools" aria-label={es ? 'Opciones' : 'Options'}>
            <button
              type="button"
              className="rc-tool-btn"
              title={es ? 'Sonido ambiental (M)' : 'Ambient sound (M)'}
              aria-pressed={soundOn}
              onClick={toggleSound}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            <button
              type="button"
              className="rc-tool-btn"
              title={es ? 'Controles (H)' : 'Controls (H)'}
              onClick={() => setPanel((p) => (p === 'help' ? 'none' : 'help'))}
            >
              <Keyboard size={17} />
            </button>
            <button
              type="button"
              className="rc-tool-btn"
              title={es ? 'Pantalla completa (F)' : 'Fullscreen (F)'}
              onClick={() => void toggleFullscreen()}
            >
              <Maximize2 size={17} />
            </button>
          </nav>
        </header>

        <section className="rc-hero">
          <div className="rc-byline">Le Corbusier · 1955 · UNESCO</div>
          <h1>Ronchamp</h1>
          <div className="rc-actions">
            <button type="button" className="rc-enter-btn" onClick={enterWalk} data-ronchamp-enter>
              <span>{hasEntered ? (es ? 'Continuar visita' : 'Resume visit') : (es ? 'Explorar a pie' : 'Walk inside')}</span>
              <ArrowRight size={17} />
            </button>
            <button
              type="button"
              className="rc-views-btn"
              onClick={() => setPanel((p) => (p === 'views' ? 'none' : 'views'))}
              data-ronchamp-views
            >
              <MapIcon size={16} />
              <span>{es ? 'Vistas (1–5)' : 'Views (1–5)'}</span>
            </button>
          </div>
          <p className="rc-mobile-note">
            {es
              ? 'Experiencia optimizada para escritorio (WASD + ratón). En móvil puedes arrastrar para mirar y usar los controles táctiles.'
              : 'Best experienced on desktop (WASD + mouse). On mobile, drag to look and use the touch buttons.'}
          </p>
        </section>

        <div className="rc-location">
          <MapPin size={14} />
          <span>47,7044° N, 6,6207° E · Haute-Saône, Francia</span>
        </div>

        {panel !== 'none' && (
          <aside className="rc-panel" data-ronchamp-panel={panel}>
            <div className="rc-panel-head">
              <h2>{panel === 'help' ? (es ? 'Controles' : 'Controls') : (es ? 'Vistas' : 'Views')}</h2>
              <button type="button" className="rc-panel-close" onClick={() => setPanel('none')} aria-label={es ? 'Cerrar' : 'Close'}>
                <X size={15} />
              </button>
            </div>
            {panel === 'help'
              ? HELP_ROWS.map(([label, key]) => (
                  <div key={label} className="rc-row">
                    <span>{label}</span>
                    <kbd>{key}</kbd>
                  </div>
                ))
              : RONCHAMP_VIEWS.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    className="rc-row"
                    onClick={() => {
                      applyView(idx);
                      enterWalk();
                    }}
                  >
                    <span>{v.label}</span>
                    <kbd>{idx + 1}</kbd>
                  </button>
                ))}
          </aside>
        )}
      </div>

      {/* Transient keybind toast */}
      <div className={`rc-tips${showTips ? ' is-visible' : ''}`}>
        <span><b>W A S D</b> {es ? 'Caminar' : 'Walk'}</span>
        <span><b>{es ? 'Ratón' : 'Mouse'}</b> {es ? 'Mirar' : 'Look'}</span>
        <span><b>1–5</b> {es ? 'Vistas' : 'Views'}</span>
        <span><b>Esc</b> {es ? 'Menú' : 'Menu'}</span>
      </div>

      {/* Progressive loading veil */}
      <div className={`rc-loading${ready && !errorMsg ? ' is-hidden' : ''}`} hidden={ready && !errorMsg}>
        <div className="rc-loading-box">
          <strong>Ronchamp</strong>
          <small>{errorMsg ?? (es ? 'Preparando la visita 3D…' : 'Preparing 3D visit…')}</small>
          <div className="rc-loading-track">
            <div className="rc-loading-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          {errorMsg && (
            <button type="button" className="rc-back-btn" style={{ marginTop: 18 }} onClick={onBackToRecord}>
              <ArrowLeft size={14} /> <span>{es ? 'Volver a la ficha' : 'Back to record'}</span>
            </button>
          )}
        </div>
      </div>
    </main>
  );
};

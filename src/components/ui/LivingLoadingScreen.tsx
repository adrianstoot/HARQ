import React, { useEffect, useRef, useState } from 'react';
import { SkipForward } from 'lucide-react';
import type { LoadingScreenConfig } from '@/data/loadingScreens';
import { ambientAudio } from '@/utils/ambientAudio';
import './livingLoading.css';

interface LivingLoadingScreenProps {
  config: LoadingScreenConfig;
  lang: string;
  onComplete: () => void;
}

/**
 * Full-screen living cinematic loading canvas (5 s default, guaranteed auto-enter):
 * - Uses wall-clock Date.now() + setInterval + hard safety timeout so heavy WebGL
 *   globe compilation NEVER stalls the bar at 0%.
 * - Keeps onComplete in a ref so parent re-renders never reset the countdown.
 */
export const LivingLoadingScreen: React.FC<LivingLoadingScreenProps> = ({
  config,
  lang,
  onComplete,
}) => {
  const es = lang === 'es';
  const [progress, setProgress] = useState(4);
  const [fadingOut, setFadingOut] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishNow = React.useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setProgress(100);
    setFadingOut(true);
    window.setTimeout(() => onCompleteRef.current(), 320);
  }, []);

  useEffect(() => {
    ambientAudio.setScene(config.audioScene);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finishNow();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [config.audioScene, finishNow]);

  // Guaranteed wall-clock 5 s progression (immune to rAF stalls during WebGL loads)
  useEffect(() => {
    const start = Date.now();
    const total = Math.min(config.durationMs || 5000, 5200);
    setProgress(4);

    const tick = () => {
      const elapsed = Date.now() - start;
      const t = Math.min(1, elapsed / total);
      const pct = Math.max(4, Math.min(100, Math.round(t * 100)));
      setProgress(pct);
      if (t >= 1) {
        window.clearInterval(intervalId);
        finishNow();
      }
    };

    const intervalId = window.setInterval(tick, 60);
    const hardStopId = window.setTimeout(() => finishNow(), total + 450);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(hardStopId);
    };
  }, [config.id, config.durationMs, finishNow]);

  // Lightweight atmospheric golden dust / sunbeam VFX canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const motes = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.9 + Math.random() * 2.1,
      vx: 0.16 + Math.random() * 0.4,
      vy: -0.07 - Math.random() * 0.25,
      alpha: 0.18 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    }));

    const render = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const sweepX = ((now * 0.055) % (canvas.width + 640)) - 320;
      const beam = ctx.createLinearGradient(sweepX - 180, 0, sweepX + 180, canvas.height);
      beam.addColorStop(0, 'rgba(255, 228, 168, 0)');
      beam.addColorStop(0.5, 'rgba(255, 234, 180, 0.07)');
      beam.addColorStop(1, 'rgba(255, 228, 168, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (const m of motes) {
        m.x += m.vx + Math.sin(now * 0.0008 + m.phase) * 0.12;
        m.y += m.vy;
        if (m.x > canvas.width + 10) m.x = -10;
        if (m.y < -10) {
          m.y = canvas.height + 10;
          m.x = Math.random() * canvas.width;
        }
        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.002 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(252, 226, 156, ${m.alpha * twinkle})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      className={`hq-load-overlay ${fadingOut ? 'is-fading' : ''} ${config.hasBakedFrame ? 'is-baked' : 'is-clean'}`}
      data-harq-living-loader={config.id}
      style={{ '--ld-accent': config.accent } as React.CSSProperties}
      role="status"
      aria-live="polite"
    >
      <div className="hq-load-stage">
        <img
          src={config.image}
          alt={es ? config.titleEs : config.titleEn}
          className="hq-load-img"
        />
        <div className="hq-load-vignette" aria-hidden="true" />
      </div>

      <canvas ref={canvasRef} className="hq-load-vfx" aria-hidden="true" />

      <button
        type="button"
        className="hq-load-skip"
        data-loading-skip
        onClick={finishNow}
      >
        <span>{es ? 'Saltar' : 'Skip'}</span>
        <SkipForward size={12} />
      </button>

      {!config.hasBakedFrame && (
        <div className="hq-load-center">
          <div className="hq-load-kicker">HARQ · {es ? 'RECONSTRUCCIÓN HISTÓRICA' : 'HISTORICAL RECONSTRUCTION'}</div>
          <h1 className="hq-load-title">{es ? config.titleEs : config.titleEn}</h1>
          <div className="hq-load-sub">{es ? config.subtitleEs : config.subtitleEn}</div>
          <p className="hq-load-tip">{es ? config.tipEs : config.tipEn}</p>
        </div>
      )}

      <div className="hq-load-bar-wrap">
        <div className="hq-load-status">
          <span className="hq-load-dot" />
          <span>{es ? config.titleEs : config.titleEn}</span>
          <span className="hq-load-pct">{progress}%</span>
        </div>
        <div className="hq-load-track">
          <div className="hq-load-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
};

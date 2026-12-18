import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Expand,
  Eye,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { ConstructionSimSpec } from '@/data/constructionSimulations';
import type { Language } from '@/types/harq';
import { L, t } from '@/data/translations';
import { ConstructionLabScene } from '@/three/constructionLab/ConstructionLabScene';
import type { EraCostumeId } from '@/three/constructionLab/npc';

interface Construction3DViewerProps {
  spec: ConstructionSimSpec;
  eraCode: string;
  itemName: string;
  itemDetail: string;
  accentHex: string;
  lang: Language;
  dark: boolean;
}

export const Construction3DViewer: React.FC<Construction3DViewerProps> = ({
  spec,
  eraCode,
  itemName,
  itemDetail,
  accentHex,
  lang,
  dark,
}) => {
  const es = lang === 'es';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ConstructionLabScene | null>(null);

  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [xray, setXray] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [showForces, setShowForces] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [activePhase, setActivePhase] = useState(0);
  const [progress, setProgress] = useState(0);

  // Mount Three.js PBR Construction Lab once
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new ConstructionLabScene(el, dark, {
      onPhaseChange: (phase, g) => {
        setActivePhase(phase);
        setProgress(g);
      },
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync theme
  useEffect(() => {
    engineRef.current?.setTheme(dark);
  }, [dark]);

  // Load new 3D model when selected tool/machine/system changes
  useEffect(() => {
    setActivePhase(0);
    setProgress(0);
    engineRef.current?.setModel(spec.modelId, accentHex, eraCode as EraCostumeId);
    engineRef.current?.setPlaying(playing);
    engineRef.current?.setSpeed(speed);
    engineRef.current?.setXray(xray);
    engineRef.current?.setExploded(exploded);
    engineRef.current?.setShowForces(showForces);
    engineRef.current?.setAutoRotate(autoRotate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec.modelId, eraCode, accentHex, itemName]);

  useEffect(() => { engineRef.current?.setPlaying(playing); }, [playing]);
  useEffect(() => { engineRef.current?.setSpeed(speed); }, [speed]);
  useEffect(() => { engineRef.current?.setXray(xray); }, [xray]);
  useEffect(() => { engineRef.current?.setExploded(exploded); }, [exploded]);
  useEffect(() => { engineRef.current?.setShowForces(showForces); }, [showForces]);
  useEffect(() => { engineRef.current?.setAutoRotate(autoRotate); }, [autoRotate]);

  const handleJumpPhase = (idx: number) => {
    setActivePhase(idx);
    engineRef.current?.jumpToPhase(idx);
  };

  const currentStep = spec.steps[activePhase] ?? spec.steps[0];

  return (
    <div className="hq-lab-stage" data-harq-3d-lab>
      {/* Left/Center: Interactive 3D Viewport with Assassin's Creed / Animus HUD Corners */}
      <div className="hq-lab-viewport">
        <span className="hq-corner tl" aria-hidden />
        <span className="hq-corner tr" aria-hidden />
        <span className="hq-corner bl" aria-hidden />
        <span className="hq-corner br" aria-hidden />

        {/* Top-left live model telemetry badge */}
        <div className="hq-lab-hud-top">
          <div className="hq-lab-badge">
            <Sparkles size={12} />
            <span>{t(spec.badge, lang)}</span>
          </div>
          <div className="hq-lab-orbit-hint">
            <Compass size={12} />
            <span>
              {L(lang, {
                es: 'Arrastra para orbitar 360° · Rueda para zoom',
                en: 'Drag to orbit 360° · Scroll to zoom',
                fr: 'Glisser pour orbiter 360° · Molette zoom',
                pt: 'Arraste para orbitar 360° · Roda para zoom',
                de: 'Ziehen für 360°-Orbit · Mausrad Zoom',
                ar: 'اسحب للتدوير 360° · التمرير للتقريب',
                zh: '拖拽 360° 旋转 · 滚轮缩放',
              })}
            </span>
          </div>
        </div>

        {/* Real Three.js PBR WebGL Canvas */}
        <div ref={mountRef} className="hq-lab-canvas" />

        {/* Live Synchronized Phase Subtitle Strip */}
        <div className="hq-lab-phase-banner">
          <div className="hq-lab-phase-progress">
            <div style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <div className="hq-lab-phase-copy">
            <span className="hq-lab-phase-tag">
              {es ? `FASE 0${activePhase + 1} / 04` : `PHASE 0${activePhase + 1} / 04`}
            </span>
            <strong>{t(currentStep.title, lang)}</strong>
            <span className="hq-lab-phase-sep">—</span>
            <p>{t(currentStep.detail, lang)}</p>
          </div>
        </div>

        {/* Floating Translucent Game Controls Bar */}
        <div className="hq-lab-toolbar">
          <div className="hq-lab-tb-group">
            <button
              type="button"
              className="hq-lab-btn is-primary"
              onClick={() => setPlaying((v) => !v)}
              title={playing ? (es ? 'Pausar simulación' : 'Pause simulation') : (es ? 'Reproducir simulación' : 'Play simulation')}
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
              <span>{playing ? (es ? 'Pausar' : 'Pause') : (es ? 'Simular' : 'Simulate')}</span>
            </button>

            <button
              type="button"
              className="hq-lab-btn"
              onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 0.5 : 1))}
              title={es ? 'Velocidad de simulación' : 'Simulation speed'}
            >
              <span>{speed}×</span>
            </button>
          </div>

          <div className="hq-lab-tb-group">
            <button
              type="button"
              className={`hq-lab-btn ${showForces ? 'is-active' : ''}`}
              onClick={() => setShowForces((v) => !v)}
              title={es ? 'Mostrar vectores de fuerza y empujes' : 'Toggle live force & thrust vectors'}
            >
              <Zap size={13} />
              <span>{es ? 'Fuerzas' : 'Forces'}</span>
            </button>

            <button
              type="button"
              className={`hq-lab-btn ${exploded ? 'is-active' : ''}`}
              onClick={() => setExploded((v) => !v)}
              title={es ? 'Despiece explosivo 3D' : '3D Exploded View'}
            >
              <Layers size={13} />
              <span>{es ? 'Despiece' : 'Explode'}</span>
            </button>

            <button
              type="button"
              className={`hq-lab-btn ${xray ? 'is-active' : ''}`}
              onClick={() => setXray((v) => !v)}
              title={es ? 'Modo esquema Rayos X' : 'Blueprint X-Ray Wireframe'}
            >
              <Eye size={13} />
              <span>{es ? 'Esquema' : 'X-Ray'}</span>
            </button>

            <button
              type="button"
              className={`hq-lab-btn ${autoRotate ? 'is-active' : ''}`}
              onClick={() => setAutoRotate((v) => !v)}
              title={es ? 'Órbita automática 360°' : 'Auto-orbit 360°'}
            >
              <Expand size={13} />
              <span>360°</span>
            </button>

            <button
              type="button"
              className="hq-lab-btn"
              onClick={() => engineRef.current?.resetCamera()}
              title={es ? 'Centrar cámara' : 'Reset camera'}
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Right: Translucent Glass Engineering Dossier & 4 Clickable Simulation Phases */}
      <aside className="hq-lab-dossier">
        <div className="hq-lab-dossier-head">
          <span className="hq-lab-kicker">{t(spec.badge, lang)}</span>
          <h3 className="hq-display">{itemName}</h3>
          <p className="hq-lab-sub">{itemDetail}</p>
        </div>

        {/* 3 Real Engineering Telemetry Metrics */}
        <div className="hq-lab-metrics">
          {spec.metrics.map((m) => (
            <div key={m.value} className="hq-lab-metric">
              <span>{t(m.label, lang)}</span>
              <strong>{m.value}</strong>
            </div>
          ))}
        </div>

        {/* Physical / Mechanical Principle */}
        <div className="hq-lab-principle">
          <h4>{es ? 'Principio Físico y Constructivo' : 'Engineering & Physical Principle'}</h4>
          <p>{t(spec.principle, lang)}</p>
          {showForces && (
            <div className="hq-lab-force-note">
              <Zap size={12} />
              <span>{t(spec.forceLegend, lang)}</span>
            </div>
          )}
        </div>

        {/* Interactive 4-Phase Process Stepper (click to jump the 3D rig!) */}
        <div className="hq-lab-steps">
          <h4>{es ? 'Proceso de Uso / Fabricación (haz clic en una fase)' : 'Use & Fabrication Sequence (click any phase)'}</h4>
          <ol>
            {spec.steps.map((st, idx) => {
              const active = idx === activePhase;
              return (
                <li key={idx}>
                  <button
                    type="button"
                    className={active ? 'is-active' : ''}
                    onClick={() => handleJumpPhase(idx)}
                  >
                    <span className="hq-step-idx">0{idx + 1}</span>
                    <div className="hq-step-copy">
                      <strong>{t(st.title, lang)}</strong>
                      <span>{t(st.detail, lang)}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>
    </div>
  );
};

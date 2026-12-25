import React, { useEffect, useState } from 'react';
import { Columns, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import type { ArchiveWork } from '@/types/harq';
import {
  CASOS_RESTAURACION_EXTERNOS,
  CORRIENTES_RESTAURACION,
  RESTAURACION_POR_OBRA,
  type CorrienteId,
} from '@/data/restorationData';

interface RestorationMissionProps {
  work: ArchiveWork;
  es: boolean;
  onClose: () => void;
}

/**
 * Comparador de corrientes de restauración + Misión Ruinas (transformación 7 s
 * + deslizador antes/después con capa hipotética rotulada explícitamente como fantasma).
 */
export const RestorationMission: React.FC<RestorationMissionProps> = ({ work, es, onClose }) => {
  const [leftId, setLeftId] = useState<CorrienteId>('estilistica');
  const [rightId, setRightId] = useState<CorrienteId>('romantica');
  const [missionId, setMissionId] = useState<CorrienteId>('estilistica');
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(100); // 0..100
  const [split, setSplit] = useState(50);

  const left = CORRIENTES_RESTAURACION.find((c) => c.id === leftId) ?? CORRIENTES_RESTAURACION[0];
  const right = CORRIENTES_RESTAURACION.find((c) => c.id === rightId) ?? CORRIENTES_RESTAURACION[1];
  const mission = CORRIENTES_RESTAURACION.find((c) => c.id === missionId) ?? CORRIENTES_RESTAURACION[0];
  const record = RESTAURACION_POR_OBRA[work.id];

  // Smooth 7-second transformation animation (within Jalal's 6–8 s spec)
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const start = performance.now();
    const duration = 7000;
    const tick = (now: number) => {
      const p = Math.min(100, ((now - start) / duration) * 100);
      setProgress(p);
      if (p < 100) raf = requestAnimationFrame(tick);
      else setRunning(false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const startMission = (id: CorrienteId) => {
    setMissionId(id);
    setProgress(0);
    setRunning(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={es ? 'Restauración y Misión Ruinas' : 'Restoration & Ruins Mission'}
      data-restoration-mission
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'rgba(6, 9, 14, 0.86)',
        backdropFilter: 'blur(14px)',
        display: 'grid',
        placeItems: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(1060px, 100%)',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 18,
          border: '1px solid rgba(228,197,135,0.42)',
          background: '#0d1118',
          color: '#f4efe3',
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <header style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: 10, letterSpacing: '0.18em', color: '#e4c587', textTransform: 'uppercase' }}>
              <Sparkles size={11} style={{ display: 'inline', marginRight: 5 }} />
              {es ? 'RESTAURACIÓN · COMPARADOR DE CORRIENTES & MISIÓN RUINAS' : 'RESTORATION · CURRENTS & RUINS MISSION'}
            </span>
            <h2 style={{ margin: '4px 0 0', fontSize: 22, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              {es ? work.title.es : work.title.en}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={es ? 'Cerrar' : 'Close'}
            style={{
              width: 34,
              height: 34,
              borderRadius: '9999px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.06)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </header>

        {/* MISIÓN RUINAS: 7s interactive transformation + before/after slider */}
        <section style={{ border: '1px solid rgba(228,197,135,0.26)', borderRadius: 14, padding: 14, background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <strong style={{ fontSize: 12.5 }}>
              {es ? 'Misión Ruinas · elige una corriente (transformación de 7 s)' : 'Ruins Mission · pick a current (7 s transform)'}
            </strong>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {CORRIENTES_RESTAURACION.slice(0, 4).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  data-mission-current={c.id}
                  onClick={() => startMission(c.id)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 9999,
                    border: missionId === c.id ? '1px solid #e4c587' : '1px solid rgba(255,255,255,0.18)',
                    background: missionId === c.id ? 'rgba(228,197,135,0.2)' : 'rgba(255,255,255,0.05)',
                    color: '#f5e4be',
                    fontSize: 11,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Play size={10} />
                  {c.nombre.split('/')[0].trim()}
                </button>
              ))}
              <button
                type="button"
                onClick={() => startMission(missionId)}
                style={{ padding: '5px 9px', borderRadius: 9999, border: '1px solid rgba(255,255,255,0.18)', background: 'transparent', color: '#fff', fontSize: 11, cursor: 'pointer' }}
                title={es ? 'Repetir 7 s' : 'Replay 7 s'}
              >
                <RotateCcw size={12} />
              </button>
            </div>
          </div>

          <div
            style={{
              position: 'relative',
              height: 280,
              borderRadius: 12,
              overflow: 'hidden',
              background: '#05070c',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            {/* BEFORE (actual state) */}
            <img
              src={work.image}
              alt=""
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
            {/* AFTER (simulated restoration approach clipped by slider, hypothetical overlay dashed!) */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                clipPath: `inset(0 0 0 ${split}%)`,
                transition: running ? 'none' : 'clip-path 0.08s linear',
              }}
            >
              <img
                src={work.image}
                alt=""
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: mission.simulacion.filtroCss,
                  opacity: Math.max(0.25, progress / 100),
                }}
              />
              {/* Translucent hypothetical ghost wireframe layer */}
              <div
                style={{
                  position: 'absolute',
                  inset: 14,
                  border: '2px dashed rgba(228,197,135,0.72)',
                  background: `linear-gradient(135deg, rgba(228,197,135,${(mission.simulacion.fantasmaOpacidad * (progress / 100) * 0.28).toFixed(3)}), transparent 65%)`,
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'flex-end',
                  padding: 10,
                }}
              >
                <span style={{ fontSize: 10, background: 'rgba(10,12,18,0.85)', border: '1px dashed rgba(228,197,135,0.7)', padding: '4px 8px', color: '#f6e2b4' }}>
                  {mission.simulacion.fantasmaEtiqueta} ({Math.round(progress)}%)
                </span>
              </div>
            </div>

            <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${split}%`, width: 2, background: '#e4c587', pointerEvents: 'none' }} />
            <span style={{ position: 'absolute', top: 10, left: 10, fontSize: 10, background: 'rgba(0,0,0,0.72)', padding: '3px 8px', borderRadius: 9999 }}>
              {es ? 'Antes · estado real' : 'Before · real state'}
            </span>
            <span style={{ position: 'absolute', top: 10, right: 10, fontSize: 10, background: 'rgba(0,0,0,0.72)', border: '1px dashed #e4c587', padding: '3px 8px', borderRadius: 9999, color: '#f6e2b4' }}>
              {mission.nombre} · {es ? 'Hipótesis fantasma' : 'Hypothetical ghost'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, fontSize: 11 }}>
            <span>{es ? 'Deslizador antes / después' : 'Before / after slider'}</span>
            <input
              type="range"
              min={5}
              max={95}
              value={split}
              onChange={(e) => setSplit(Number(e.target.value))}
              style={{ flex: 1, accentColor: '#e4c587' }}
            />
            <span style={{ color: '#e4c587', minWidth: 74, textAlign: 'right' }}>
              {running ? `${(progress * 0.07).toFixed(1)} / 7.0 s` : `${Math.round(progress)}%`}
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 11, opacity: 0.72 }}>
            {es
              ? 'Aviso científico: esta transformación es una simulación didáctica sobre la fotografía real; no es una foto de un estado reconstruido. Lo añadido se rotula siempre como hipótesis fantasma.'
              : 'Scientific note: didactic simulation over the real photo; additions are always labeled as hypothetical ghost overlays.'}
          </p>
        </section>

        {/* COMPARADOR DE CORRIENTES */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Columns size={14} color="#e4c587" />
            <strong style={{ fontSize: 12.5 }}>
              {es ? 'Comparar dos corrientes de restauración' : 'Compare two restoration currents'}
            </strong>
            <select
              value={leftId}
              onChange={(e) => setLeftId(e.target.value as CorrienteId)}
              style={{ marginLeft: 'auto', background: '#141925', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '5px 8px', fontSize: 11.5 }}
            >
              {CORRIENTES_RESTAURACION.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <span style={{ opacity: 0.6 }}>vs</span>
            <select
              value={rightId}
              onChange={(e) => setRightId(e.target.value as CorrienteId)}
              style={{ background: '#141925', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '5px 8px', fontSize: 11.5 }}
            >
              {CORRIENTES_RESTAURACION.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            {[left, right].map((c) => (
              <article key={c.id} style={{ border: '1px solid rgba(228,197,135,0.28)', borderRadius: 12, padding: 12, background: 'rgba(255,255,255,0.03)', fontSize: 11.5 }}>
                <span style={{ fontSize: 10, color: '#e4c587' }}>{c.periodo}</span>
                <h3 style={{ margin: '2px 0 6px', fontSize: 15 }}>{c.nombre}</h3>
                <p style={{ margin: '0 0 8px', opacity: 0.88 }}>{c.ideaCentral}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, opacity: 0.8 }}>
                  <div><strong>{es ? 'Referentes:' : 'Figures:'}</strong> {c.referentes.join(', ')}</div>
                  <div><strong>{es ? 'Distinguibilidad:' : 'Distinguishability:'}</strong> {c.distinguibilidad}</div>
                  <div><strong>{es ? 'Reversibilidad:' : 'Reversibility:'}</strong> {c.reversibilidad}</div>
                  <div><strong>{es ? 'Críticas:' : 'Critiques:'}</strong> {c.criticas}</div>
                  <div><strong>{es ? 'Cartas / textos:' : 'Charters:'}</strong> {c.cartasTextos.join(' · ')}</div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {record && (
          <section style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 12, fontSize: 11.5 }}>
            <strong style={{ color: '#e4c587' }}>
              {es ? 'Vida posterior documentada en esta obra' : 'Documented afterlife interventions'}
            </strong>
            {record.intervenciones.map((it, idx) => (
              <div key={idx} style={{ marginTop: 8, paddingLeft: 10, borderLeft: '2px solid #e4c587' }}>
                <strong>{it.fechas} · {it.autor}</strong> ({it.accion} · {it.corriente})
                <p style={{ margin: '3px 0', opacity: 0.86 }}>{it.descripcion}</p>
                {it.fuentes[0] && (
                  <a href={it.fuentes[0].url} target="_blank" rel="noreferrer" style={{ color: '#e4c587', textDecoration: 'underline' }}>
                    {it.fuentes[0].nombre} ↗
                  </a>
                )}
              </div>
            ))}
          </section>
        )}

        <footer style={{ fontSize: 10.5, opacity: 0.65, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 8 }}>
          {es ? 'Caso externo de referencia doctrinal: ' : 'External reference case: '}
          {CASOS_RESTAURACION_EXTERNOS[0].nombre} — {CASOS_RESTAURACION_EXTERNOS[0].autor} ({CASOS_RESTAURACION_EXTERNOS[0].fechas}).
        </footer>
      </div>
    </div>
  );
};

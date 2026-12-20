import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { EXPANDED_CONCRETE_TYPES, type ConcreteTypeSpec } from '@/data/concreteCalculators';
import { ambientAudio } from '@/utils/ambientAudio';

/** Bespoke architectural blueprint cross-section SVG for each of the 12 concrete typologies */
const ConcreteCrossSectionSvg: React.FC<{ id: string; accent: string }> = ({ id, accent }) => {
  return (
    <svg viewBox="0 0 260 150" className="hq-vtype-svg" role="img" aria-label={`Sección técnica ${id}`}>
      <defs>
        <pattern id={`grid-${id}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(56,189,248,0.12)" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="260" height="150" fill="#060c14" />
      <rect width="260" height="150" fill={`url(#grid-${id})`} />
      {/* Specimen cube / beam outline */}
      <rect x="44" y="24" width="172" height="102" fill="rgba(148,163,184,0.14)" stroke={accent} strokeWidth="1.5" />
      {/* Dimension ticks */}
      <line x1="44" y1="138" x2="216" y2="138" stroke="#7dd3fc" strokeWidth="0.8" />
      <line x1="44" y1="134" x2="44" y2="142" stroke="#7dd3fc" strokeWidth="0.8" />
      <line x1="216" y1="134" x2="216" y2="142" stroke="#7dd3fc" strokeWidth="0.8" />
      <text x="130" y="147" fontSize="8" textAnchor="middle" fill="#7dd3fc" fontFamily="monospace">ESCALA 1:5 · SECCIÓN TIPO</text>

      {/* Aggregates & internal structure tailored to each typology */}
      {id === 'hm' && (
        <g fill="#94a3b8" fillOpacity="0.65">
          {[[72,50,11],[122,68,14],[168,46,10],[96,96,13],[156,98,12],[192,74,9],[66,84,8]].map(([cx,cy,r],i)=>(
            <circle key={i} cx={cx} cy={cy} r={r} />
          ))}
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#cbd5e1" fontFamily="monospace">SIN ARMADURA ESTRUCTURAL</text>
        </g>
      )}
      {id === 'ha' && (
        <g>
          <rect x="58" y="38" width="144" height="74" fill="none" stroke="#22d3ee" strokeWidth="1.8" />
          {[76, 130, 184].map((x) => <circle key={x} cx={x} cy="100" r="6" fill="#38bdf8" stroke="#e0f6ff" strokeWidth="1" />)}
          {[76, 184].map((x) => <circle key={x} cx={x} cy="48" r="4.5" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="0.8" />)}
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#22d3ee" fontFamily="monospace">B500S/SD + ESTRIBOS Ø8</text>
        </g>
      )}
      {id === 'hp' && (
        <g>
          <path d="M 44 62 Q 130 118 216 62" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
          <path d="M 44 62 Q 130 118 216 62" fill="none" stroke="#e0f6ff" strokeWidth="1" strokeDasharray="4 3" />
          <rect x="34" y="54" width="10" height="16" fill="#22d3ee" />
          <rect x="216" y="54" width="10" height="16" fill="#22d3ee" />
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#38bdf8" fontFamily="monospace">VAINA POSTESADA Y1860S7</text>
        </g>
      )}
      {id === 'hac' && (
        <g>
          <rect x="52" y="32" width="156" height="86" fill="rgba(34,211,238,0.12)" stroke="#22d3ee" strokeDasharray="3 2" strokeWidth="1" />
          {[70, 95, 120, 145, 170, 195].map((x) => <circle key={x} cx={x} cy="96" r="4.2" fill="#e0f6ff" />)}
          {[70, 108, 152, 190].map((x) => <circle key={x} cx={x} cy="52" r="4.2" fill="#e0f6ff" />)}
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#67e8f9" fontFamily="monospace">AUTONIVELANTE · SF1–SF3</text>
        </g>
      )}
      {id === 'har' && (
        <g>
          {Array.from({ length: 28 }, (_, i) => (
            <circle key={i} cx={58 + (i * 47) % 144} cy={36 + (i * 31) % 78} r={2.5 + (i % 3) * 1.4} fill="#38bdf8" fillOpacity="0.65" />
          ))}
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#7dd3fc" fontFamily="monospace">MICROSÍLICE · a/c ≤ 0,35</text>
        </g>
      )}
      {id === 'uhpc' && (
        <g>
          {Array.from({ length: 24 }, (_, i) => {
            const x = 58 + (i * 39) % 144;
            const y = 38 + (i * 29) % 74;
            return <line key={i} x1={x - 7} y1={y - 3} x2={x + 7} y2={y + 3} stroke="#67e8f9" strokeWidth="1.2" />;
          })}
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#e0f6ff" fontFamily="monospace">SIN ÁRIDO GRUESO · 150 MPa</text>
        </g>
      )}
      {id === 'hrf' && (
        <g>
          {Array.from({ length: 18 }, (_, i) => {
            const x = 56 + (i * 41) % 142;
            const y = 38 + (i * 33) % 72;
            const ang = (i * 47) % 180;
            return <line key={i} x1={x} y1={y} x2={x + Math.cos(ang) * 16} y2={y + Math.sin(ang) * 16} stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />;
          })}
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#7dd3fc" fontFamily="monospace">FIBRAS ACERO / PP 3D</text>
        </g>
      )}
      {id === 'hl' && (
        <g>
          {[[72,48,12],[118,62,15],[172,54,13],[88,96,14],[150,94,16],[194,88,10]].map(([cx,cy,r],i)=>(
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill="rgba(52,211,153,0.22)" stroke="#34d399" strokeWidth="1" />
              <circle cx={cx - 3} cy={cy - 2} r={r * 0.25} fill="#060c14" />
              <circle cx={cx + 3} cy={cy + 2} r={r * 0.2} fill="#060c14" />
            </g>
          ))}
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#34d399" fontFamily="monospace">ARLITA EXPANDIDA · 1.600 kg/m³</text>
        </g>
      )}
      {id === 'proyectado' && (
        <g>
          <path d="M 44 24 Q 100 34 130 28 T 216 24 L 216 126 L 44 126 Z" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" strokeWidth="1.3" />
          <path d="M 70 74 L 180 74" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="6 3" />
          <polygon points="100,112 92,98 108,98" fill="#22d3ee" />
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#7dd3fc" fontFamily="monospace">PROYECCIÓN NEUMÁTICA · GUNITA</text>
        </g>
      )}
      {id === 'reciclado' && (
        <g fill="rgba(16,185,129,0.3)" stroke="#34d399" strokeWidth="1">
          <polygon points="62,48 86,42 94,68 70,74" />
          <polygon points="130,44 156,52 148,76 122,68" />
          <polygon points="88,88 118,86 112,114 82,110" />
          <polygon points="164,84 196,90 188,112 158,108" />
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#34d399" fontFamily="monospace" stroke="none">≤ 20 % ÁRIDO RCD RECICLADO</text>
        </g>
      )}
      {id === 'pesado' && (
        <g fill="#6366f1" fillOpacity="0.65" stroke="#a5b4fc" strokeWidth="0.9">
          {[[68,52,13],[110,48,11],[154,54,14],[194,48,10],[74,94,14],[124,96,15],[176,94,14]].map(([cx,cy,r],i)=>(
            <rect key={i} x={cx - r} y={cy - r * 0.7} width={r * 2} height={r * 1.4} />
          ))}
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#a5b4fc" fontFamily="monospace" stroke="none">BARITA / MAGNETITA · 4.200 kg/m³</text>
        </g>
      )}
      {id === 'drenante' && (
        <g>
          {Array.from({ length: 22 }, (_, i) => (
            <circle key={i} cx={62 + (i * 37) % 138} cy={38 + (i * 27) % 72} r={8.5} fill="#0b1524" stroke="#38bdf8" strokeWidth="1" />
          ))}
          <path d="M 92 26 V 124 M 168 26 V 124" stroke="#22d3ee" strokeWidth="1.4" strokeDasharray="3 3" />
          <text x="130" y="18" fontSize="8.5" textAnchor="middle" fill="#38bdf8" fontFamily="monospace">15–25 % HUECOS PERMEABLES</text>
        </g>
      )}
    </svg>
  );
};

export const ConcreteTypesVerticalDial: React.FC = () => {
  // Start centered strictly on HA (index 1 -> HM sits directly above, HP right below!)
  const [activeIdx, setActiveIdx] = useState<number>(1);
  const total = EXPANDED_CONCRETE_TYPES.length;
  const active: ConcreteTypeSpec = EXPANDED_CONCRETE_TYPES[activeIdx];

  const move = (delta: number) => {
    setActiveIdx((i) => (i + delta + total) % total);
    ambientAudio.playSfx('click');
  };

  const visibleOffsets = [-3, -2, -1, 0, 1, 2, 3];
  const orderedSlots = useMemo(
    () => visibleOffsets.map((off) => ({ off, item: EXPANDED_CONCRETE_TYPES[(activeIdx + off + total) % total] })),
    [activeIdx, total],
  );

  return (
    <div
      className="hq-vdial-wrap"
      onWheel={(e) => {
        e.preventDefault();
        move(e.deltaY > 0 ? 1 : -1);
      }}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
        if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      }}
    >
      {/* Vertical Kinetic Wheel (HM above · HA centered · HP below) */}
      <div className="hq-vdial-rail">
        <button type="button" className="hq-vdial-step" onClick={() => move(-1)} aria-label="Anterior tipología">
          <ChevronUp size={16} />
        </button>
        <div className="hq-vdial-stack">
          {orderedSlots.map(({ off, item }) => {
            const abs = Math.abs(off);
            const isCenter = off === 0;
            return (
              <button
                key={`${item.id}-${off}`}
                type="button"
                className={`hq-vdial-item ${isCenter ? 'is-center' : ''}`}
                style={{
                  opacity: isCenter ? 1 : Math.max(0.22, 0.85 - abs * 0.24),
                  transform: `translateX(${isCenter ? 10 : abs * -4}px) scale(${isCenter ? 1.04 : 1 - abs * 0.055})`,
                  borderLeftColor: isCenter ? '#22d3ee' : 'rgba(148,163,184,0.2)',
                }}
                onClick={() => move(off)}
              >
                <span className="hq-vdial-code">{item.code}</span>
                <strong>{item.name}</strong>
                <small>{item.strengthMpa}</small>
              </button>
            );
          })}
        </div>
        <button type="button" className="hq-vdial-step" onClick={() => move(1)} aria-label="Siguiente tipología">
          <ChevronDown size={16} />
        </button>
      </div>

      {/* Live Engineering Technical Drawing & Spec Sheet */}
      <div className="hq-vdial-detail" key={active.id}>
        <div className="hq-vdial-dhead">
          <div>
            <span className="hq-vdial-tag">{active.standardRef}</span>
            <h4><b>{active.code}</b> — {active.name}</h4>
          </div>
          <div className="hq-vdial-counter">{String(activeIdx + 1).padStart(2, '0')} / {total}</div>
        </div>
        <ConcreteCrossSectionSvg id={active.id} accent={active.accent} />
        <div className="hq-vdial-metrics">
          <div><small>DENSIDAD ρ</small><b>{active.densityKgM3} kg/m³</b></div>
          <div><small>RESISTENCIA f_ck</small><b>{active.strengthMpa}</b></div>
        </div>
        <div className="hq-vdial-copy">
          <p><b>COMPOSICIÓN:</b> {active.composition}</p>
          <p><b>APLICACIONES:</b> {active.applications}</p>
        </div>
      </div>
    </div>
  );
};

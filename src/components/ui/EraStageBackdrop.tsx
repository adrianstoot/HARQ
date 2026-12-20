import React from 'react';
import type { EraId } from '@/types/harq';

interface EraStageBackdropProps {
  eraId?: EraId;
  /** Stronger presence when inside an era's works gallery */
  immersive?: boolean;
}

/**
 * Full-bleed atmospheric architectural backdrop & epigraphic watermark rendered
 * behind the works carousel so each historical era breathes its own culture,
 * geometry, and typographic heritage (Greek colonnade & meander, Roman coffers
 * & arcades, Gothic rose/zellige, Vitruvian perspective, etc.).
 */
export const EraStageBackdrop: React.FC<EraStageBackdropProps> = ({ eraId, immersive = false }) => {
  if (!eraId) return null;

  return (
    <div
      className={`hq-era-backdrop${immersive ? ' is-immersive' : ''}`}
      data-backdrop-era={eraId}
      aria-hidden="true"
    >
      {eraId === 'grecia' && (
        <>
          <div className="hq-eb-epigraph hq-eb-greek">ΕΛΛΑΣ · ΚΛΑΣΙΚΗ · ΤΑΞΙΣ</div>
          <svg className="hq-eb-svg" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
            {/* Subtle Pentelic fluted Doric columns framing left and right */}
            <g stroke="currentColor" strokeWidth="1" fill="none" opacity="0.24">
              {[72, 136, 1304, 1368].map((x) => (
                <g key={x}>
                  <rect x={x - 22} y="92" width="44" height="14" />
                  <path d={`M${x - 28} 92 L${x + 28} 92 L${x + 22} 106 L${x - 22} 106 Z`} />
                  <line x1={x - 16} y1="106" x2={x - 19} y2="735" />
                  <line x1={x - 8} y1="106" x2={x - 9} y2="735" />
                  <line x1={x} y1="106" x2={x} y2="735" />
                  <line x1={x + 8} y1="106" x2={x + 9} y2="735" />
                  <line x1={x + 16} y1="106" x2={x + 19} y2="735" />
                  <line x1={x - 28} y1="735" x2={x + 28} y2="735" />
                  <line x1={x - 34} y1="748" x2={x + 34} y2="748" />
                </g>
              ))}
              {/* Pediment triangle horizon above carousel */}
              <path d="M240 120 L720 42 L1200 120" strokeWidth="1.2" opacity="0.55" />
              <line x1="210" y1="128" x2="1230" y2="128" strokeWidth="0.9" opacity="0.4" />
            </g>
            {/* Classical Greek Key / Meander frieze bottom band */}
            <pattern id="greek-meander-bg" width="48" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M0 20 H18 V6 H6 V14 H12 M24 20 V4 H44 V20 H30 V10 H38 V14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </pattern>
            <rect x="0" y="758" width="1440" height="24" fill="url(#greek-meander-bg)" opacity="0.22" />
          </svg>
        </>
      )}

      {eraId === 'roma' && (
        <>
          <div className="hq-eb-epigraph hq-eb-roman">IMPERIVM ROMANVM · SPQR</div>
          <svg className="hq-eb-svg" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
            {/* Pantheon Coffered Dome concentric oculus geometry behind carousel */}
            <g stroke="currentColor" fill="none" opacity="0.24">
              <circle cx="720" cy="410" r="110" strokeWidth="1.4" />
              <circle cx="720" cy="410" r="195" strokeWidth="0.9" strokeDasharray="6 6" />
              <circle cx="720" cy="410" r="290" strokeWidth="1.1" />
              <circle cx="720" cy="410" r="395" strokeWidth="0.8" />
              <circle cx="720" cy="410" r="500" strokeWidth="0.6" />
              {Array.from({ length: 16 }).map((_, i) => {
                const a = (i * Math.PI) / 8;
                return (
                  <line
                    key={i}
                    x1={720 + Math.cos(a) * 110}
                    y1={410 + Math.sin(a) * 110}
                    x2={720 + Math.cos(a) * 500}
                    y2={410 + Math.sin(a) * 500}
                    strokeWidth="0.7"
                  />
                );
              })}
              {/* Monumental Roman arcade arches left & right */}
              <path d="M24 740 V310 A72 72 0 0 1 168 310 V740" strokeWidth="1.4" />
              <path d="M1272 740 V310 A72 72 0 0 1 1416 310 V740" strokeWidth="1.4" />
              <line x1="0" y1="108" x2="1440" y2="108" strokeWidth="0.75" opacity="0.45" />
              <line x1="0" y1="114" x2="1440" y2="114" strokeWidth="0.5" opacity="0.3" />
            </g>
          </svg>
        </>
      )}

      {eraId === 'antiguedad-oriental' && (
        <>
          <div className="hq-eb-epigraph hq-eb-roman">MMDCC A.C. · ORIENTE ANTIGUO</div>
          <svg className="hq-eb-svg" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
            <g stroke="currentColor" fill="none" opacity="0.2">
              {/* Pyramid & stepped ziggurat geometry */}
              <path d="M180 760 L720 120 L1260 760" strokeWidth="1.1" />
              <path d="M360 760 H1080 M440 650 H1000 M520 540 H920 M600 430 H840" strokeWidth="0.8" />
              <circle cx="720" cy="180" r="46" strokeWidth="1" />
            </g>
          </svg>
        </>
      )}

      {eraId === 'edad-media' && (
        <>
          <div className="hq-eb-epigraph hq-eb-roman">LVX · GEOMETRIA SACRA</div>
          <svg className="hq-eb-svg" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
            <g stroke="currentColor" fill="none" opacity="0.22">
              {/* Rose window & Islamic 8-pointed star geometry */}
              <circle cx="720" cy="400" r="340" strokeWidth="1.1" />
              <circle cx="720" cy="400" r="245" strokeWidth="0.85" />
              <rect x="480" y="160" width="480" height="480" strokeWidth="0.8" />
              <rect x="480" y="160" width="480" height="480" transform="rotate(45 720 400)" strokeWidth="0.8" />
              {/* Pointed Gothic lancet silhouettes on edges */}
              <path d="M35 760 V360 Q110 210 185 360 V760" strokeWidth="1.1" />
              <path d="M1255 760 V360 Q1330 210 1405 360 V760" strokeWidth="1.1" />
            </g>
          </svg>
        </>
      )}

      {eraId === 'renacimiento' && (
        <>
          <div className="hq-eb-epigraph hq-eb-roman">PROPORTIO · PERSPECTIVA</div>
          <svg className="hq-eb-svg" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
            <g stroke="currentColor" fill="none" opacity="0.2">
              <circle cx="720" cy="410" r="300" strokeWidth="1.1" />
              <rect x="420" y="110" width="600" height="600" strokeWidth="0.9" />
              <line x1="0" y1="410" x2="1440" y2="410" strokeWidth="0.6" strokeDasharray="5 5" />
              <line x1="720" y1="0" x2="720" y2="820" strokeWidth="0.6" strokeDasharray="5 5" />
              <line x1="0" y1="820" x2="720" y2="410" strokeWidth="0.7" />
              <line x1="1440" y1="820" x2="720" y2="410" strokeWidth="0.7" />
              <line x1="0" y1="0" x2="720" y2="410" strokeWidth="0.7" />
              <line x1="1440" y1="0" x2="720" y2="410" strokeWidth="0.7" />
            </g>
          </svg>
        </>
      )}

      {eraId === 'barroco' && (
        <>
          <div className="hq-eb-epigraph hq-eb-roman">THEATRVM · ELLIPSIS</div>
          <svg className="hq-eb-svg" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
            <g stroke="currentColor" fill="none" opacity="0.22">
              <ellipse cx="720" cy="410" rx="520" ry="270" strokeWidth="1.1" />
              <ellipse cx="720" cy="410" rx="390" ry="190" strokeWidth="0.85" />
              <ellipse cx="720" cy="410" rx="260" ry="330" strokeWidth="0.75" strokeDasharray="4 6" />
            </g>
          </svg>
        </>
      )}

      {(eraId === 'industrial-vanguardias' || eraId === 'movimiento-moderno' || eraId === 'contemporanea' || eraId === 'maravillas') && (
        <>
          <div className="hq-eb-epigraph hq-eb-roman">
            {eraId === 'industrial-vanguardias' && 'FERRO · CRISTAL · 1851–1929'}
            {eraId === 'movimiento-moderno' && 'MODULOR · HORMIGÓN · 1920–1975'}
            {eraId === 'contemporanea' && 'PARAMETRIC · BIM · 1980–2026'}
            {eraId === 'maravillas' && 'VII · MIRABILIA MVNDI'}
          </div>
          <svg className="hq-eb-svg" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
          {eraId === 'industrial-vanguardias' && (
            <g stroke="currentColor" fill="none" opacity="0.18">
              <path d="M60 760 L210 120 M210 760 L60 120 M1230 760 L1380 120 M1380 760 L1230 120" strokeWidth="0.9" />
              <path d="M180 760 Q720 60 1260 760" strokeWidth="1.3" />
              <path d="M260 760 Q720 140 1180 760" strokeWidth="0.8" />
            </g>
          )}
          {eraId === 'movimiento-moderno' && (
            <g stroke="currentColor" fill="none" opacity="0.18">
              {[240, 480, 720, 960, 1200].map((x) => (
                <line key={x} x1={x} y1="60" x2={x} y2="760" strokeWidth="0.65" />
              ))}
              {[200, 410, 620].map((y) => (
                <line key={y} x1="80" y1={y} x2="1360" y2={y} strokeWidth="0.65" />
              ))}
              <line x1="80" y1="410" x2="360" y2="410" stroke="var(--era-accent-2)" strokeWidth="2" opacity="0.6" />
            </g>
          )}
          {eraId === 'contemporanea' && (
            <g stroke="currentColor" fill="none" opacity="0.2">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <path
                  key={i}
                  d={`M-40 ${250 + i * 62} C 360 ${120 + i * 48}, 740 ${540 - i * 32}, 1480 ${260 + i * 54}`}
                  strokeWidth="0.9"
                />
              ))}
            </g>
          )}
          {eraId === 'maravillas' && (
            <g stroke="currentColor" fill="none" opacity="0.22">
              <circle cx="720" cy="410" r="320" strokeWidth="1" />
              <ellipse cx="720" cy="410" rx="520" ry="150" transform="rotate(-14 720 410)" strokeWidth="0.85" />
              <ellipse cx="720" cy="410" rx="520" ry="150" transform="rotate(14 720 410)" strokeWidth="0.85" />
            </g>
          )}
          </svg>
        </>
      )}
    </div>
  );
};

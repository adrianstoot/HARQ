import React from 'react';
import type { EraId } from '@/types/harq';

interface EraBuildersBackdropProps {
  eraCode: string;
  eraId: EraId;
}

const ERA_PHOTO: Record<string, string> = {
  'I.1': 'assets/works/piramide-guiza.jpg',
  'I.2': 'assets/eras/era-grecia.jpg',
  'I.3': 'assets/eras/era-roma.jpg',
  'I.4': 'assets/eras/era-edad-media.jpg',
  'I.5': 'assets/eras/era-renacimiento.jpg',
  'I.6': 'assets/eras/era-barroco.jpg',
  'I.7': 'assets/eras/era-industrial.jpg',
  'I.8': 'assets/eras/era-moderno.jpg',
  'I.9': 'assets/eras/era-contemporanea.jpg',
};

const ERA_EPIGRAPH: Record<string, string> = {
  'I.1': 'OBREROS · CANTERAS DEL NILO · III MILENIO A.C.',
  'I.2': 'ΤΕΚΤΟΝΕΣ · CANTEROS DEL PENTÉLICO · S. V A.C.',
  'I.3': 'FABRI ET ARCHITECTI · VITRUVIUS X · IMPERIVM ROMANVM',
  'I.4': 'MAGISTRI LAPICIDAE · LOGIA CATEDRALICIA · S. XII–XIV',
  'I.5': 'INGEGNERI DEL RINASCIMENTO · BRUNELLESCHI · FONTANA',
  'I.6': 'THEATRUM MACHINARUM · FABBRICA DI SAN PIETRO',
  'I.7': 'INGENIERÍA DEL HIERRO · REMACHADORES Y CELOSÍAS',
  'I.8': 'HORMIGÓN ARMADO · TORRE GRÚA Y MOVIMIENTO MODERNO',
  'I.9': 'FABRICACIÓN ROBÓTICA · CLT · GEMELO DIGITAL BIM',
};

/**
 * Atmospheric Assassin's Creed Discovery Tour-style historical builders backdrop:
 * pairs monumental era photography in warm chiaroscuro grading with crisp
 * vector architectural & artisan silhouettes working with the tools of that era.
 */
export const EraBuildersBackdrop: React.FC<EraBuildersBackdropProps> = ({ eraCode, eraId }) => {
  const photo = ERA_PHOTO[eraCode] ?? 'assets/eras/era-roma.jpg';
  const epigraph = ERA_EPIGRAPH[eraCode] ?? 'ARCHITOOL · INGENIERÍA CONSTRUCTIVA';

  return (
    <div className="hq-builders-bg" data-era={eraId} aria-hidden="true">
      {/* Layer 1: Atmospheric chiaroscuro monumental photography */}
      <div className="hq-bb-photo" style={{ backgroundImage: `url("${photo}")` }} />

      {/* Layer 2: Volumetric golden light beam & Animus precision grid */}
      <div className="hq-bb-beam" />
      <div className="hq-bb-grid" />

      {/* Layer 3: Era-specific builders & workshop silhouettes working with era tools */}
      <svg className="hq-bb-mural" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="hqGoldRim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.42" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {eraCode === 'I.1' && (
          <g stroke="currentColor" fill="url(#hqGoldRim)" strokeWidth="1.2" opacity="0.34">
            {/* Pyramid slope & sledge hauling crew with water pourer */}
            <path d="M880 780 L1180 260 L1440 780 Z" fillOpacity="0.18" />
            <path d="M980 780 L1420 560" strokeDasharray="8 6" fill="none" />
            {/* Monolith on wooden sledge */}
            <rect x="190" y="615" width="135" height="92" />
            <path d="M165 712 H355 Q378 712 392 692" fill="none" strokeWidth="3" />
            {/* Hauling ropes & pulling workers silhouettes */}
            <line x1="340" y1="688" x2="690" y2="668" strokeWidth="1.8" />
            {[450, 520, 590, 660].map((x) => (
              <g key={x} transform={`translate(${x}, 630)`}>
                <circle cx="10" cy="12" r="9" />
                <path d="M10 22 L2 65 M10 34 L34 38 M2 65 L-12 105 M2 65 L18 105" fill="none" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            ))}
          </g>
        )}

        {eraCode === 'I.2' && (
          <g stroke="currentColor" fill="url(#hqGoldRim)" strokeWidth="1.2" opacity="0.32">
            {/* Rising Doric colonnade & A-frame trispastos crane hoisting capital */}
            {[110, 195, 280, 1260, 1345].map((x) => (
              <rect key={x} x={x} y="250" width="38" height="530" fillOpacity="0.16" />
            ))}
            <path d="M680 780 L835 285 L970 780" fill="none" strokeWidth="3" />
            <line x1="835" y1="285" x2="835" y2="495" strokeWidth="1.8" strokeDasharray="5 4" />
            <rect x="795" y="495" width="82" height="44" />
            {/* Stonemasons working at base */}
            {[560, 635, 1020].map((x) => (
              <g key={x} transform={`translate(${x}, 655)`}>
                <circle cx="0" cy="0" r="9" />
                <path d="M0 10 V54 M0 24 L26 12 M0 54 L-14 96 M0 54 L14 96" fill="none" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            ))}
          </g>
        )}

        {eraCode === 'I.3' && (
          <g stroke="currentColor" fill="url(#hqGoldRim)" strokeWidth="1.2" opacity="0.34">
            {/* Roman treadwheel crane (Polyspastos) + coffered arch centering */}
            <circle cx="320" cy="590" r="108" fill="none" strokeWidth="3.5" />
            <circle cx="320" cy="590" r="88" fill="none" strokeWidth="1.2" />
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (i * Math.PI) / 5;
              return <line key={i} x1={320} y1={590} x2={320 + Math.cos(a) * 108} y2={590 + Math.sin(a) * 108} />;
            })}
            <path d="M320 770 L320 290 L610 190" fill="none" strokeWidth="4" />
            <line x1="610" y1="190" x2="610" y2="430" strokeWidth="1.8" />
            <rect x="572" y="430" width="78" height="48" />
            {/* Roman arch vault right */}
            <path d="M980 780 V490 A170 170 0 0 1 1320 490 V780" fill="none" strokeWidth="3" />
          </g>
        )}

        {eraCode === 'I.4' && (
          <g stroke="currentColor" fill="url(#hqGoldRim)" strokeWidth="1.2" opacity="0.34">
            {/* Gothic pointed ribs, flying buttresses & cathedral wheel crane */}
            <path d="M160 780 V420 Q340 160 520 420 V780" fill="none" strokeWidth="2.8" />
            <path d="M920 780 V380 Q1120 120 1320 380 V780" fill="none" strokeWidth="2.8" />
            <path d="M520 450 Q640 360 760 440" fill="none" strokeWidth="2.5" />
            <circle cx="760" cy="340" r="78" fill="none" strokeWidth="2.4" />
            <line x1="760" y1="262" x2="760" y2="620" strokeDasharray="6 5" />
          </g>
        )}

        {(eraCode === 'I.5' || eraCode === 'I.6') && (
          <g stroke="currentColor" fill="url(#hqGoldRim)" strokeWidth="1.2" opacity="0.32">
            {/* Octagonal / Oval double-shell dome + timber Castello scaffolding */}
            <path d="M360 780 Q440 300 720 160 Q1000 300 1080 780" fill="none" strokeWidth="2.6" />
            <path d="M430 780 Q495 360 720 235 Q945 360 1010 780" fill="none" strokeWidth="1.4" strokeDasharray="8 6" />
            <rect x="678" y="105" width="84" height="58" fillOpacity="0.16" />
            {/* Scaffolding tiers */}
            {[460, 560, 660].map((y) => (
              <line key={y} x1="220" y1={y} x2="1220" y2={y} strokeWidth="1" opacity="0.45" />
            ))}
          </g>
        )}

        {eraCode === 'I.7' && (
          <g stroke="currentColor" fill="none" strokeWidth="1.6" opacity="0.34">
            {/* Riveted Eiffel iron lattice girders & climbing crane */}
            <path d="M140 780 Q290 480 410 120 M310 780 Q420 510 500 120" strokeWidth="3.2" />
            {[220, 340, 460, 580, 700].map((y) => (
              <g key={y}>
                <line x1={160 + (780 - y) * 0.36} y1={y} x2={330 + (780 - y) * 0.28} y2={y} />
                <line x1={160 + (780 - y) * 0.36} y1={y} x2={330 + (780 - y - 120) * 0.28} y2={y - 120} />
              </g>
            ))}
            <path d="M880 780 L1320 420 L1320 780" strokeWidth="2.2" />
          </g>
        )}

        {eraCode === 'I.8' && (
          <g stroke="currentColor" fill="none" strokeWidth="1.5" opacity="0.32">
            {/* Tower crane mast & Dom-Ino slabs / curtain-wall grid */}
            <line x1="280" y1="780" x2="280" y2="150" strokeWidth="4" />
            <line x1="110" y1="185" x2="940" y2="185" strokeWidth="3.5" />
            <line x1="280" y1="130" x2="940" y2="185" strokeWidth="1.4" />
            <line x1="780" y1="185" x2="780" y2="460" strokeDasharray="5 4" />
            {[460, 560, 660].map((y) => (
              <line key={y} x1="720" y1={y} x2="1320" y2={y} strokeWidth="3" />
            ))}
            {[780, 960, 1140, 1280].map((x) => (
              <line key={x} x1={x} y1="460" x2={x} y2="780" strokeWidth="2" />
            ))}
          </g>
        )}

        {eraCode === 'I.9' && (
          <g stroke="currentColor" fill="none" strokeWidth="1.6" opacity="0.34">
            {/* Parametric diagrid mesh & 6-axis industrial robotic arm silhouette */}
            <path d="M180 780 L280 510 L480 420 L620 495" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="280" cy="510" r="22" strokeWidth="3" />
            <circle cx="480" cy="420" r="18" strokeWidth="3" />
            <line x1="620" y1="495" x2="880" y2="620" strokeDasharray="4 4" strokeWidth="1.5" />
            {/* Diagrid lattice right */}
            {[940, 1080, 1220, 1360].map((x) => (
              <g key={x}>
                <line x1={x} y1="160" x2={x - 140} y2="780" opacity="0.55" />
                <line x1={x - 140} y1="160" x2={x} y2="780" opacity="0.55" />
              </g>
            ))}
          </g>
        )}
      </svg>

      {/* Layer 4: Subtle architectural epigraph watermark */}
      <div className="hq-bb-epigraph">{epigraph}</div>
    </div>
  );
};

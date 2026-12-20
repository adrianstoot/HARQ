import React from 'react';

export interface PlateHotspot {
  id: string;
  x: number;
  y: number;
  label: string;
  detail: string;
}

export interface ConceptPlate {
  id: string;
  era: string;
  culture: string;
  title: string;
  subtitle: string;
  spec: string;
  hotspots: PlateHotspot[];
  renderSvg: (activeId: string, onPick: (id: string) => void, xray: boolean) => React.ReactNode;
}

const Defs: React.FC = () => (
  <defs>
    <pattern id="bpGrid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M24 0H0V24" fill="none" stroke="rgba(56,189,248,0.09)" strokeWidth="0.7" />
    </pattern>
    <pattern id="bpHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(224,246,255,0.22)" strokeWidth="1" />
    </pattern>
    <linearGradient id="pbrStone" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stopColor="rgba(224,246,255,0.26)" />
      <stop offset="48%" stopColor="rgba(148,163,184,0.16)" />
      <stop offset="100%" stopColor="rgba(15,23,42,0.52)" />
    </linearGradient>
    <linearGradient id="pbrCyan" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor="rgba(34,211,238,0.34)" />
      <stop offset="100%" stopColor="rgba(2,132,199,0.08)" />
    </linearGradient>
    <linearGradient id="pbrSteel" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="rgba(226,232,240,0.42)" />
      <stop offset="50%" stopColor="rgba(100,116,139,0.25)" />
      <stop offset="100%" stopColor="rgba(226,232,240,0.32)" />
    </linearGradient>
    <filter id="glowCyan" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="2.6" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <marker id="arrForce" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185" />
    </marker>
    <marker id="arrSun" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
    </marker>
  </defs>
);

const Pins: React.FC<{ list: PlateHotspot[]; activeId: string; onPick: (id: string) => void }> = ({ list, activeId, onPick }) => (
  <>
    {list.map((h, i) => {
      const on = activeId === h.id;
      return (
        <g key={h.id} className="hq-ching-hotspot" onClick={() => onPick(h.id)}>
          {on && <circle cx={h.x} cy={h.y} r={18} fill="none" stroke="#22d3ee" strokeOpacity="0.45" strokeDasharray="3 3" />}
          <circle
            className="hs-ring"
            cx={h.x}
            cy={h.y}
            r={on ? 13 : 10.5}
            fill={on ? '#22d3ee' : 'rgba(5,10,20,0.9)'}
            stroke="#22d3ee"
            strokeWidth={on ? 2.2 : 1.6}
          />
          <text x={h.x} y={h.y + 3.8} fontSize="10" fontWeight="800" fill={on ? '#031018' : '#e0f6ff'} textAnchor="middle" fontFamily="monospace">
            {i + 1}
          </text>
        </g>
      );
    })}
  </>
);

const GroundLine: React.FC<{ y?: number; caption: string }> = ({ y = 250, caption }) => (
  <>
    <line x1="28" y1={y} x2="492" y2={y} stroke="#38bdf8" strokeOpacity="0.65" strokeWidth="1.4" />
    <rect x="28" y={y} width="464" height="9" fill="url(#bpHatch)" opacity="0.55" />
    <text x="260" y="284" fontSize="9.8" fill="#7dd3fc" textAnchor="middle" fontFamily="ui-monospace, monospace" letterSpacing="1.2">
      {caption}
    </text>
  </>
);

export const CONCEPT_PLATES: ConceptPlate[] = [
  {
    id: 'mass',
    era: '2500 a. C.',
    culture: 'Mesopotamia · Egipto · Andes',
    title: 'Masa Escalonada y Eje Ritual',
    subtitle: 'Zigurat de Ur · Pirámides de Giza · Caral-Supe',
    spec: 'CARGA AXIAL PURA · ÁNGULO REPOSO ~51°',
    hotspots: [
      { id: 'h1', x: 260, y: 74, label: 'Santuario / Cúspide', detail: 'Templo somital que corona el axis mundi y se percibe a kilómetros sobre la llanura.' },
      { id: 'h2', x: 168, y: 180, label: 'Rampa Axial Procesional', detail: 'Tres escalinatas convergentes ordenan el recorrido ritual en pendiente constante.' },
      { id: 'h3', x: 368, y: 215, label: 'Talud / Núcleo Shicra', detail: 'Estabilidad por gravedad en talud; en Caral bolsas de fibra vegetal disipan sismos.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <line x1="260" y1="24" x2="260" y2="260" stroke="#22d3ee" strokeOpacity="0.35" strokeDasharray="6 4" />
        <polygon points="80,250 118,176 402,176 440,250" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.6" />
        <polygon points="134,176 164,122 356,122 386,176" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.5" />
        <rect x="208" y="72" width="104" height="50" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.8" />
        <polygon points="142,250 214,176 238,176 184,250" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.3" />
        {x && <>
          {[190, 260, 330].map((lx) => <line key={lx} x1={lx} y1={130} x2={lx} y2={242} stroke="#fb7185" strokeWidth="2.2" markerEnd="url(#arrForce)" filter="url(#glowCyan)" />)}
          <line x1="406" y1="250" x2="386" y2="188" stroke="#38bdf8" strokeDasharray="3 3" strokeWidth="1.2" />
          <text x="430" y="218" fontSize="10" fill="#fb7185" fontFamily="monospace">51°–58°</text>
        </>}
        <GroundLine caption="EJE CARDINAL · ESTEREOTOMÍA MASIVA · SIN EMPUJES LATERALES" />
        <Pins list={CONCEPT_PLATES[0].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'hypostyle',
    era: '1500 a. C.',
    culture: 'Egipto · Imperio Nuevo',
    title: 'Sala Hipóstila y Clarestorio Solar',
    subtitle: 'Karnak · Hatshepsut · Amarna',
    spec: 'DINTEL PÉTREO · LUZ GRADUAL AXIAL',
    hotspots: [
      { id: 'h1', x: 260, y: 78, label: 'Clarestorio con Celosías', detail: 'Diferencia de altura entre columnas centrales y laterales para introducir luz rasante.' },
      { id: 'h2', x: 260, y: 158, label: 'Columna Papiriforme Abierta', detail: 'Mayor esbeltez y diámetro en el eje central para marcar la procesión solar.' },
      { id: 'h3', x: 112, y: 196, label: 'Naves Laterales en Penumbra', detail: 'Gradiente lumínico y térmico que desciende hacia el santuario interior oscuro.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        {/* Side roof slabs */}
        <rect x="64" y="138" width="118" height="16" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.4" />
        <rect x="338" y="138" width="118" height="16" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.4" />
        {/* High central roof */}
        <rect x="182" y="76" width="156" height="18" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.8" />
        {/* Clerestory grilles */}
        <rect x="182" y="94" width="8" height="44" fill="none" stroke="#22d3ee" strokeDasharray="3 3" strokeWidth="1.6" />
        <rect x="330" y="94" width="8" height="44" fill="none" stroke="#22d3ee" strokeDasharray="3 3" strokeWidth="1.6" />
        {/* Columns */}
        {[88, 138, 382, 432].map((cx) => <rect key={cx} x={cx - 8} y="154" width="16" height="96" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.2" />)}
        {[218, 302].map((cx) => <rect key={cx} x={cx - 12} y="94" width="24" height="156" fill="url(#pbrSteel)" stroke="#e0f6ff" strokeWidth="1.5" />)}
        {x && <>
          <polygon points="182,94 248,250 160,250" fill="rgba(56,189,248,0.14)" />
          <polygon points="338,94 360,250 272,250" fill="rgba(56,189,248,0.14)" />
          <line x1="140" y1="62" x2="210" y2="128" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#arrSun)" />
          <line x1="380" y1="62" x2="310" y2="128" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#arrSun)" />
        </>}
        <GroundLine caption="CORTE TRANSVERSAL · JERARQUÍA DE ALTURAS · CLARESTORIO CLIMÁTICO" />
        <Pins list={CONCEPT_PLATES[1].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'courtyard-axis',
    era: '800 a. C.',
    culture: 'Andes · China Zhou · Levante',
    title: 'Patio Ceremonial en U y Basamento',
    subtitle: 'Chavín de Huántar · Fengchu · Wangcheng',
    spec: 'ORDEN COSMOLÓGICO · PLANTA EN «U»',
    hotspots: [
      { id: 'h1', x: 260, y: 112, label: 'Pabellón / Templo Mayor', detail: 'Orientado cardinalmente al fondo de la secuencia patio-pórtico-santuario.' },
      { id: 'h2', x: 260, y: 186, label: 'Patio Hundido Central', detail: 'Microlima fresco, espejo de luz y recinto acústico para asambleas rituales.' },
      { id: 'h3', x: 140, y: 152, label: 'Alas Laterales Porticadas', detail: 'Enmarcan la perspectiva axial y segregan funciones sacras de las domésticas.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <rect x="96" y="48" width="328" height="190" fill="none" stroke="rgba(224,246,255,0.28)" strokeWidth="1.4" strokeDasharray="6 4" />
        {/* U-shaped compound plan */}
        <rect x="120" y="64" width="280" height="58" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.7" />
        <rect x="120" y="122" width="52" height="96" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.4" />
        <rect x="348" y="122" width="52" height="96" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.4" />
        <rect x="196" y="140" width="128" height="72" fill="rgba(2,132,199,0.14)" stroke="#38bdf8" strokeWidth="1.4" />
        {x && <>
          <line x1="260" y1="242" x2="260" y2="54" stroke="#fb7185" strokeWidth="2" markerEnd="url(#arrForce)" strokeDasharray="5 3" />
          <line x1="110" y1="174" x2="410" y2="174" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 3" />
        </>}
        <text x="260" y="282" fontSize="9.8" fill="#7dd3fc" textAnchor="middle" fontFamily="ui-monospace, monospace" letterSpacing="1.2">
          PLANTA AXIAL · UMBRAL → PATIO → CÁMARA INTERIOR (COSMOGRAMA)
        </text>
        <Pins list={CONCEPT_PLATES[2].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'trabeated',
    era: '400 a. C.',
    culture: 'Grecia Clásica',
    title: 'Sistema Dintelado y Correcciones Ópticas',
    subtitle: 'Partenón · Órdenes Dórico y Jónico',
    spec: 'RELACIÓN 8×17 · CURVATURA ~11 CM',
    hotspots: [
      { id: 'h1', x: 260, y: 66, label: 'Frontón y Entablamento', detail: 'Arquitrabe, friso rítmico (triglifos/metopas) y cornisa saliente.' },
      { id: 'h2', x: 184, y: 158, label: 'Éntasis e Inclinación Axial', detail: 'Curva convexa del fuste y convergencia hacia lo alto evitando aspecto cóncavo.' },
      { id: 'h3', x: 260, y: 232, label: 'Estilóbato Convexo', detail: 'Abombamiento central de 11 cm en 69 m para compensar la perspectiva humana.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <polygon points="84,96 260,38 436,96" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.8" />
        <rect x="96" y="96" width="328" height="28" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.5" />
        {[120, 184, 248, 312, 376].map((cx) => (
          <path key={cx} d={`M ${cx - 10},224 Q ${cx - 14},170 ${cx - 8},124 L ${cx + 8},124 Q ${cx + 14},170 ${cx + 10},224 Z`} fill="url(#pbrSteel)" stroke="#e0f6ff" strokeWidth="1.5" />
        ))}
        <path d="M 78,228 Q 260,214 442,228 L 448,250 Q 260,236 72,250 Z" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.8" />
        {x && <>
          <line x1="120" y1="224" x2="152" y2="20" stroke="#fb7185" strokeDasharray="3 4" strokeWidth="1.1" />
          <line x1="376" y1="224" x2="344" y2="20" stroke="#fb7185" strokeDasharray="3 4" strokeWidth="1.1" />
          <text x="260" y="25" fontSize="9.5" fill="#fb7185" textAnchor="middle" fontFamily="monospace">CONVERGENCIA DE EJES (~2.400 M)</text>
        </>}
        <GroundLine caption="CURVATURA ÓPTICA EXAGERADA ×8 · PROPORCIÓN DÓRICA CANÓNICA" />
        <Pins list={CONCEPT_PLATES[3].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'roman-arcade',
    era: 'Año 0',
    culture: 'Roma Imperial',
    title: 'Arco Radial y Órdenes Superpuestos',
    subtitle: 'Coliseo · Teatro de Marcelo · Acueductos',
    spec: 'TOscano → JÓNICO → CORINTIO → ÁTICO',
    hotspots: [
      { id: 'h1', x: 260, y: 80, label: 'Ático y Velarium', detail: 'Pilastras corintias ciegas y mástiles de madera que anclan el toldo textil.' },
      { id: 'h2', x: 184, y: 158, label: 'Arco de Medio Punto + Media Columna', detail: 'El arco soporta la carga real; el orden clásico articula y escala la fachada.' },
      { id: 'h3', x: 356, y: 204, label: 'Bóvedas Radiales (Vomitoria)', detail: 'Flujos anulares y radiales capaces de evacuar 50.000 espectadores en 15 minutos.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        {/* 3 stacked arcade bays + attic */}
        <rect x="92" y="54" width="336" height="44" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.4" />
        {[104, 172, 240, 308, 376].map((rx) => <rect key={rx} x={rx} y="66" width="14" height="20" fill="#05080f" stroke="#38bdf8" strokeWidth="1" />)}
        {[106, 158, 210].map((y, row) => (
          <g key={y}>
            <rect x="92" y={y} width="336" height="48" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.3" />
            {[124, 192, 260, 328, 396].map((cx) => (
              <path key={cx} d={`M ${cx - 16},${y + 46} L ${cx - 16},${y + 24} A 16,16 0 0,1 ${cx + 16},${y + 24} L ${cx + 16},${y + 46} Z`} fill="#05080f" stroke={row === 0 ? '#22d3ee' : '#7dd3fc'} strokeWidth="1.3" />
            ))}
          </g>
        ))}
        {x && <>
          <path d="M 192,162 Q 160,180 148,250" fill="none" stroke="#fb7185" strokeWidth="2.2" markerEnd="url(#arrForce)" />
          <path d="M 328,162 Q 360,180 372,250" fill="none" stroke="#fb7185" strokeWidth="2.2" markerEnd="url(#arrForce)" />
        </>}
        <GroundLine caption="SUPERPOSICIÓN DE ÓRDENES · ANFITEATRO 188 × 156 M · TRAVERTINO" />
        <Pins list={CONCEPT_PLATES[4].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'pantheon-dome',
    era: '200 d. C.',
    culture: 'Roma · Adriano',
    title: 'Cúpula Monolítica y Gradación de Áridos',
    subtitle: 'Panteón de Roma · Opus Caementicium',
    spec: 'Ø 43,3 M = H 43,3 M · ESFERA INSCRITA',
    hotspots: [
      { id: 'h1', x: 260, y: 54, label: 'Óculo Cenital (Ø 8,7 m)', detail: 'Anillo de compresión en ladrillo que elimina peso en clave e introduce luz solar rotatoria.' },
      { id: 'h2', x: 162, y: 120, label: 'Casetones y Piedra Pómez', detail: 'Aligeramiento progresivo hacia arriba: travertino → toba/ladrillo → escoria/pómez.' },
      { id: 'h3', x: 382, y: 196, label: 'Tambor 6,2 m + Arcos Descarga', detail: 'Siete anillos exteriores y nichos radiales contienen el empuje horizontal de la cáscara.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <circle cx="260" cy="154" r="96" fill="none" stroke="#22d3ee" strokeOpacity="0.4" strokeDasharray="5 5" strokeWidth="1.4" />
        <path d="M 136,250 L 136,154 A 124,124 0 0,1 384,154 L 384,250 L 356,250 L 356,154 A 96,96 0 0,0 164,154 L 164,250 Z" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.8" />
        <rect x="242" y="24" width="36" height="34" fill="#040912" />
        <line x1="242" y1="54" x2="278" y2="54" stroke="#22d3ee" strokeWidth="2.8" />
        <polygon points="242,54 278,54 338,250 182,250" fill="rgba(34,211,238,0.09)" />
        {x && <>
          <path d="M 220,76 Q 160,118 150,242" fill="none" stroke="#fb7185" strokeWidth="2.2" markerEnd="url(#arrForce)" />
          <path d="M 300,76 Q 360,118 370,242" fill="none" stroke="#fb7185" strokeWidth="2.2" markerEnd="url(#arrForce)" />
          <line x1="358" y1="154" x2="412" y2="154" stroke="#fb7185" strokeWidth="2" markerEnd="url(#arrForce)" />
        </>}
        <GroundLine caption="TRAVERTINO (BASE) → TOBA → LADRILLO → PÓMEZ (CLAVE)" />
        <Pins list={CONCEPT_PLATES[5].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'talud-tablero',
    era: '200 d. C.',
    culture: 'Mesoamérica · Teotihuacán',
    title: 'Sistema Talud-Tablero y Eje Urbano',
    subtitle: 'Teotihuacán · Calzada de los Muertos',
    spec: 'ALINEACIÓN 15,5° ESTE DEL NORTE',
    hotspots: [
      { id: 'h1', x: 260, y: 92, label: 'Tablero Enmarcado Vertical', detail: 'Panel horizontal en voladizo sobre ménsulas pétreas con relieve policromado.' },
      { id: 'h2', x: 356, y: 178, label: 'Talud Inclinado de Contención', detail: 'Muro ataludado que resiste la presión del núcleo de tepetate y adobe.' },
      { id: 'h3', x: 162, y: 158, label: 'Sombras Escalonadas Solares', detail: 'Alternancia luz-sombra muy nítida bajo el sol de altitud tropical (2.280 m).' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <polygon points="84,250 112,202 408,202 436,250" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.6" />
        <rect x="108" y="164" width="304" height="38" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.8" />
        <rect x="122" y="174" width="276" height="18" fill="#050b16" stroke="#38bdf8" strokeWidth="1" />
        <polygon points="134,164 156,120 364,120 386,164" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.6" />
        <rect x="152" y="84" width="216" height="36" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.8" />
        {x && <>
          <line x1="68" y1="60" x2="152" y2="112" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#arrSun)" />
          <line x1="260" y1="90" x2="260" y2="244" stroke="#fb7185" strokeWidth="2" markerEnd="url(#arrForce)" />
        </>}
        <GroundLine caption="PERFIL TALUD-TABLERO · PROPORCIÓN 1:3 · VOLADIZO LÍTICO" />
        <Pins list={CONCEPT_PLATES[6].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'basilica-truss',
    era: '400 d. C.',
    culture: 'Roma · Paleocristiano',
    title: 'Basílica Longitudinal y Cercha de Madera',
    subtitle: 'San Juan de Letrán · Antigua San Pedro',
    spec: 'NAVE CENTRAL + CLARESTORIO + ÁBSIDE',
    hotspots: [
      { id: 'h1', x: 260, y: 80, label: 'Cercha Triangulada de Madera', detail: 'Salva luces >24 m con bajo peso propio, permitiendo muros superiores delgados.' },
      { id: 'h2', x: 186, y: 128, label: 'Claristorio Continuo', detail: 'Banda de ventanas altas que dirige la mirada longitudinal hacia el ábside.' },
      { id: 'h3', x: 382, y: 196, label: 'Naves Laterales de Descarga', detail: 'Pórticos bajos que equilibran la escala humana y estabilizan la nave central.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <polygon points="172,102 260,52 348,102" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.8" />
        <line x1="260" y1="52" x2="260" y2="102" stroke="#e0f6ff" strokeWidth="1.2" />
        <line x1="216" y1="77" x2="260" y2="102" stroke="#e0f6ff" strokeWidth="1.2" />
        <line x1="304" y1="77" x2="260" y2="102" stroke="#e0f6ff" strokeWidth="1.2" />
        <polygon points="84,182 172,148 172,162 84,196" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.4" />
        <polygon points="436,182 348,148 348,162 436,196" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.4" />
        {[88, 172, 348, 432].map((cx) => <rect key={cx} x={cx - 6} y={cx === 88 || cx === 432 ? 182 : 102} width="12" height={cx === 88 || cx === 432 ? 68 : 148} fill="url(#pbrSteel)" stroke="#e0f6ff" strokeWidth="1.3" />)}
        <rect x="178" y="110" width="12" height="30" fill="#040912" stroke="#22d3ee" strokeWidth="1.2" />
        <rect x="330" y="110" width="12" height="30" fill="#040912" stroke="#22d3ee" strokeWidth="1.2" />
        {x && <>
          <line x1="178" y1="102" x2="178" y2="244" stroke="#fb7185" strokeWidth="2.1" markerEnd="url(#arrForce)" />
          <line x1="342" y1="102" x2="342" y2="244" stroke="#fb7185" strokeWidth="2.1" markerEnd="url(#arrForce)" />
        </>}
        <GroundLine caption="BASÍLICA DE 3/5 NAVES · LUZ DIRIGIDA AL ALTAR · CARGA VERTICAL" />
        <Pins list={CONCEPT_PLATES[7].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'pendentive',
    era: '600 d. C.',
    culture: 'Bizancio · Constantinopla',
    title: 'Cúpula sobre Pechinas y Semicúpulas',
    subtitle: 'Santa Sofía · Antemio e Isidoro',
    spec: 'Ø 31,8 M · 40 VENTANAS PERIMETRALES',
    hotspots: [
      { id: 'h1', x: 260, y: 80, label: 'Corona de 40 Ventanas', detail: 'Desmaterializa la línea de arranque haciendo que la cúpula parezca flotar.' },
      { id: 'h2', x: 190, y: 146, label: 'Pechina Esférica', detail: 'Triángulo esférico curvo que transfiere carga de círculo a 4 machones cuadrados.' },
      { id: 'h3', x: 382, y: 190, label: 'Semicúpulas Escalonadas', detail: 'Absorben el empuje longitudinal en cascada hacia exedras y contrafuertes.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <path d="M 180,126 A 80,80 0 0,1 340,126" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="2.2" />
        <path d="M 96,192 A 84,66 0 0,1 180,126 L 180,250 L 96,250 Z" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.4" />
        <path d="M 340,126 A 84,66 0 0,1 424,192 L 424,250 L 340,250 Z" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.4" />
        <path d="M 180,126 L 180,250 M 340,126 L 340,250" stroke="#e0f6ff" strokeWidth="2" />
        <path d="M 180,126 Q 220,174 260,126 Q 300,174 340,126" fill="none" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.4" />
        {x && <>
          <path d="M 210,80 Q 150,115 112,242" fill="none" stroke="#fb7185" strokeWidth="2.2" markerEnd="url(#arrForce)" />
          <path d="M 310,80 Q 370,115 408,242" fill="none" stroke="#fb7185" strokeWidth="2.2" markerEnd="url(#arrForce)" />
        </>}
        <GroundLine caption="TRANSICIÓN CUADRADO → CÍRCULO · LADRILLO LIGERO DE RODAS" />
        <Pins list={CONCEPT_PLATES[8].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'cordoba-arches',
    era: '800 d. C.',
    culture: 'al-Ándalus · Omeya',
    title: 'Arcos Dobles Bicromáticos y Sala Hipóstila',
    subtitle: 'Gran Mezquita de Córdoba · Damasco',
    spec: 'DOVELA PIEDRA / LADRILLO · ALTURA 9,8 M',
    hotspots: [
      { id: 'h1', x: 260, y: 88, label: 'Arco Superior de Medio Punto', detail: 'Soporta la cubierta y trabaja como entibo superior de la galería modulada.' },
      { id: 'h2', x: 260, y: 146, label: 'Arco de Herradura Inferior', detail: 'Actúa como tirante horizontal rigidiador entre columnas reutilizadas (spolia).' },
      { id: 'h3', x: 168, y: 204, label: 'Fuste Reutilizado y Cimacio', detail: 'Compensa alturas heterogéneas de capiteles romanos y visigodos.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        {[168, 260, 352].map((px) => (
          <g key={px}>
            <rect x={px - 7} y="168" width="14" height="82" fill="url(#pbrSteel)" stroke="#e0f6ff" strokeWidth="1.3" />
            <rect x={px - 11} y="102" width="22" height="66" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.3" />
          </g>
        ))}
        {/* Upper semicircular arches */}
        {[214, 306].map((ax) => (
          <g key={ax}>
            <path d={`M ${ax - 46},110 A 46,42 0 0,1 ${ax + 46},110`} fill="none" stroke="#22d3ee" strokeWidth="12" strokeDasharray="9 5" />
            <path d={`M ${ax - 46},158 A 40,36 0 1,1 ${ax + 46},158`} fill="none" stroke="#e0f6ff" strokeWidth="8" strokeDasharray="8 4" />
          </g>
        ))}
        {x && <>
          <line x1="170" y1="158" x2="350" y2="158" stroke="#fb7185" strokeWidth="1.8" strokeDasharray="4 3" />
          <text x="260" y="54" fontSize="9.5" fill="#fb7185" textAnchor="middle" fontFamily="monospace">DUPLICACIÓN VERTICAL SIN INCREMENTAR LUZ</text>
        </>}
        <GroundLine caption="SALÓN HIPÓSTILO INFINITO · RITMO BICROMÁTICO · LUZ TAMIZADA" />
        <Pins list={CONCEPT_PLATES[9].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'vastu-sikhara',
    era: '1000 d. C.',
    culture: 'India · Rajputs y Chandellas',
    title: 'Mandala Vastu y Torre Sikhara',
    subtitle: 'Khajuraho · Lingaraja · Modhera',
    spec: 'PROPORCIÓN FRACTAL · BÓVEDA POR APROXIMACIÓN',
    hotspots: [
      { id: 'h1', x: 260, y: 66, label: 'Amalaka y Kalasha', detail: 'Disco pétreo estriado coronado por vasija ritual que unifica las costillas curvas.' },
      { id: 'h2', x: 260, y: 138, label: 'Perfil Parabólico Sikhara', detail: 'Sucesión de hiladas en voladizo (falsa bóveda) evocando la montaña cósmica Meru.' },
      { id: 'h3', x: 356, y: 204, label: 'Eje Garbhagriha → Mandapa', detail: 'Secuencia de pabellones escalonados alineados sobre retícula sagrada Vastu.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        {/* Stepped base platform */}
        <rect x="86" y="218" width="348" height="32" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.5" />
        {/* Parabolic sikhara */}
        <path d="M 192,218 Q 198,118 242,66 L 278,66 Q 322,118 328,218 Z" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.8" />
        <ellipse cx="260" cy="62" rx="22" ry="8" fill="url(#pbrSteel)" stroke="#e0f6ff" strokeWidth="1.4" />
        {/* Secondary urushringa turrets */}
        <path d="M 150,218 Q 156,160 184,132 L 194,218 Z" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.2" />
        <path d="M 326,218 Q 332,160 360,132 L 370,218 Z" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.2" />
        {x && <>
          <line x1="260" y1="32" x2="260" y2="250" stroke="#fb7185" strokeDasharray="4 3" strokeWidth="1.6" />
          {[100, 130, 160, 190].map((ly) => <line key={ly} x1={260 - (ly - 66) * 0.42} y1={ly} x2={260 + (ly - 66) * 0.42} y2={ly} stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 2" />)}
        </>}
        <GroundLine caption="CORBELLADO EN PIEDRA · CARGAS VERTICALES · VASTU PURUSHA MANDALA" />
        <Pins list={CONCEPT_PLATES[10].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'muqarnas',
    era: '1000 d. C.',
    culture: 'Persia · Magreb · Selyúcidas',
    title: 'Muqarnas y Geometría de Mocárabes',
    subtitle: 'Mezquita de Isfahán · Alhambra · Fez',
    spec: 'PROYECCIÓN 2D → 3D · CELOSÍA FRACTAL',
    hotspots: [
      { id: 'h1', x: 260, y: 74, label: 'Estrella Octagonal Central', detail: 'Anillo geométrico que articula el giro simétrico en 8 o 16 ángulos.' },
      { id: 'h2', x: 260, y: 146, label: 'Celdas Prismáticas Escalonadas', detail: 'Nichos cóncavos en voladizo multiplican la refracción de luz natural.' },
      { id: 'h3', x: 162, y: 212, label: 'Peana de Transición Trompa', detail: 'Resuelve el paso cuadrado → octógono → círculo con riqueza estereotómica.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        {/* Stepped corbelled vault tiers */}
        <polygon points="260,46 318,76 346,120 374,168 398,224 122,224 146,168 174,120 202,76" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.6" />
        <polygon points="260,64 300,90 260,118 220,90" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.4" />
        <polygon points="202,118 242,146 202,174 162,146" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.2" />
        <polygon points="318,118 358,146 318,174 278,146" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.2" />
        <polygon points="260,126 300,158 260,192 220,158" fill="url(#pbrSteel)" stroke="#e0f6ff" strokeWidth="1.3" />
        {x && <>
          <circle cx="260" cy="146" r="68" fill="none" stroke="#38bdf8" strokeDasharray="4 3" strokeWidth="1.3" />
          <line x1="192" y1="78" x2="328" y2="214" stroke="#fb7185" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="328" y1="78" x2="192" y2="214" stroke="#fb7185" strokeWidth="1" strokeDasharray="3 3" />
        </>}
        <GroundLine y={224} caption="TRANSICIÓN ESTALACTÍTICA · DIFUSIÓN LUMÍNICA · TROMPAS ESCALONADAS" />
        <Pins list={CONCEPT_PLATES[11].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'dou-gong',
    era: '1200 d. C.',
    culture: 'China Song · Japón Kamakura',
    title: 'Ensambles de Madera Dou-Gong',
    subtitle: 'Yingzao Fashi · Pagoda de Yingxian',
    spec: 'SIN CLAVOS · DISIPADOR SÍSMICO',
    hotspots: [
      { id: 'h1', x: 260, y: 74, label: 'Alero en Voladizo Profundo', detail: 'Protege los cerramientos ligeros frente a lluvia monzónica y radiación estival.' },
      { id: 'h2', x: 260, y: 146, label: 'Ménsulas Escalonadas', detail: 'Uniones macho-hembra flexibles absorben energía sísmica por fricción controlada.' },
      { id: 'h3', x: 260, y: 218, label: 'Basa Pétrea Articulada', detail: 'Evita humedad ascendente y permite bascular sin fracturar el fuste de madera.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <path d="M 60,118 Q 160,92 260,52 Q 360,92 460,118" fill="none" stroke="#e0f6ff" strokeWidth="2.6" />
        <path d="M 80,128 Q 170,104 260,70 Q 350,104 440,128" fill="none" stroke="#22d3ee" strokeWidth="1.6" strokeDasharray="5 3" />
        <rect x="130" y="128" width="260" height="14" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.4" />
        <rect x="176" y="142" width="168" height="14" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.4" />
        <rect x="218" y="156" width="84" height="14" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.4" />
        <rect x="242" y="170" width="36" height="72" fill="url(#pbrSteel)" stroke="#e0f6ff" strokeWidth="1.8" />
        <rect x="218" y="242" width="84" height="10" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.5" />
        {x && <>
          <line x1="88" y1="150" x2="178" y2="150" stroke="#fb7185" strokeWidth="2" markerEnd="url(#arrForce)" />
          <line x1="432" y1="150" x2="342" y2="150" stroke="#fb7185" strokeWidth="2" markerEnd="url(#arrForce)" />
          <text x="260" y="42" fontSize="9.5" fill="#fb7185" textAnchor="middle" fontFamily="monospace">DESLIZAMIENTO CONTROLADO (AMORTIGUACIÓN)</text>
        </>}
        <GroundLine caption="MÓDULO «CAI-FEN» · ESTANDARIZACIÓN IMPERIAL SONG (1103)" />
        <Pins list={CONCEPT_PLATES[12].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'gothic-buttress',
    era: '1200 d. C.',
    culture: 'Europa · Alto Gótico',
    title: 'Bóveda de Crucería, Arbotante y Pináculo',
    subtitle: 'Chartres · Amiens · Beauvais',
    spec: 'DESMATERIALIZACIÓN DEL MURO · VIDRIERA',
    hotspots: [
      { id: 'h1', x: 248, y: 84, label: 'Clave y Nervio Ojival', detail: 'Canaliza los empujes de la bóveda cuatripartita hacia puntos precisos de apoyo.' },
      { id: 'h2', x: 356, y: 128, label: 'Arco Arbotante Exterior', detail: 'Puente inclinado que traslada el empuje oblicuo fuera de la nave iluminada.' },
      { id: 'h3', x: 404, y: 184, label: 'Pináculo Estabilizador', detail: 'Aporta carga vertical muerta para redirigir la resultante dentro del tercio central.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <path d="M 164,250 L 164,116 Q 214,68 248,68 Q 282,68 332,116 L 332,250" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.6" />
        {/* Buttresses + flying arches */}
        <path d="M 164,132 Q 130,118 106,154" fill="none" stroke="#22d3ee" strokeWidth="4" />
        <path d="M 332,132 Q 366,118 390,154" fill="none" stroke="#22d3ee" strokeWidth="4" />
        <rect x="86" y="138" width="24" height="112" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.5" />
        <rect x="386" y="138" width="24" height="112" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.5" />
        <polygon points="86,138 98,92 110,138" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.4" />
        <polygon points="386,138 398,92 410,138" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.4" />
        {x && <>
          <path d="M 248,74 Q 350,114 398,242" fill="none" stroke="#fb7185" strokeWidth="2.4" markerEnd="url(#arrForce)" filter="url(#glowCyan)" />
          <path d="M 248,74 Q 146,114 98,242" fill="none" stroke="#fb7185" strokeWidth="2.4" markerEnd="url(#arrForce)" filter="url(#glowCyan)" />
          <line x1="398" y1="86" x2="398" y2="152" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arrForce)" />
        </>}
        <GroundLine caption="RESULTANTE VECTORIAL ENCAPSULADA · ALTURA HASTA 48 M (BEAUVAIS)" />
        <Pins list={CONCEPT_PLATES[13].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'brunelleschi-dome',
    era: '1400',
    culture: 'Renacimiento · Florencia',
    title: 'Cúpula de Doble Cáscara en Espina de Pez',
    subtitle: 'Santa Maria del Fiore · Brunelleschi',
    spec: 'Ø 45,5 M · AUTOPORTANTE SIN CIMBRA TOTAL',
    hotspots: [
      { id: 'h1', x: 260, y: 60, label: 'Linterna de Mármol Compresiva', detail: 'Actúa como llave de compresión superior que cierra las 8 costillas principales.' },
      { id: 'h2', x: 184, y: 146, label: 'Doble Cáscara Ventilada', detail: 'Cúpula interna portante (2,2 m) + externa ligera de protección climática.' },
      { id: 'h3', x: 356, y: 196, label: 'Aparejo Spina di Pesce', detail: 'Ladrillos verticales traban hiladas horizontales evitando el deslizamiento al fraguar.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <rect x="242" y="34" width="36" height="30" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.6" />
        {/* Outer shell */}
        <path d="M 148,218 Q 160,82 246,62 L 274,62 Q 360,82 372,218" fill="none" stroke="#e0f6ff" strokeWidth="3.5" />
        {/* Inner structural shell */}
        <path d="M 166,218 Q 178,98 248,74 L 272,74 Q 342,98 354,218" fill="url(#pbrStone)" stroke="#22d3ee" strokeWidth="2" />
        {/* Octagonal drum */}
        <rect x="148" y="218" width="224" height="32" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.6" />
        {x && <>
          {[112, 152, 192].map((cy) => <ellipse key={cy} cx="260" cy={cy} rx={68 + (cy - 100) * 0.44} ry="7" fill="none" stroke="#fb7185" strokeWidth="1.6" strokeDasharray="5 3" />)}
          <text x="260" y="25" fontSize="9.5" fill="#fb7185" textAnchor="middle" fontFamily="monospace">ZUNCHOS DE TRACCIÓN EN PIEDRA Y CADENAS DE MADERA</text>
        </>}
        <GroundLine caption="PERFIL QUINTO ACUTO · 4 MILLONES DE LADRILLOS · SIN CIMBRA DE SUELO" />
        <Pins list={CONCEPT_PLATES[14].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'baroque-oval',
    era: '1600',
    culture: 'Barroco · Roma',
    title: 'Geometría Elíptica y Escenografía Dinámica',
    subtitle: 'San Carlo alle Quattro Fontane · San Pedro',
    spec: 'ÓVALO DE DOS FOCOS · FACHADA ONDULANTE',
    hotspots: [
      { id: 'h1', x: 260, y: 112, label: 'Cúpula Oval Casetonada', detail: 'Combina hexágonos, octógonos y cruces en perspectiva forzada ascendente.' },
      { id: 'h2', x: 184, y: 158, label: 'Foco Geométrico F₁ / F₂', detail: 'Dos triángulos equiláteros tangentes trazan con precisión los radios del muro.' },
      { id: 'h3', x: 336, y: 158, label: 'Muro Cóncavo-Convexo', detail: 'El espacio interior deja de ser estático y vibra bajo la luz lateral rasante.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <ellipse cx="260" cy="148" rx="152" ry="86" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="2" />
        <ellipse cx="260" cy="148" rx="116" ry="62" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="5 4" />
        <line x1="176" y1="148" x2="344" y2="148" stroke="#38bdf8" strokeWidth="1.2" />
        <circle cx="186" cy="148" r="4" fill="#fb7185" />
        <circle cx="334" cy="148" r="4" fill="#fb7185" />
        {x && <>
          <polygon points="186,148 260,64 334,148" fill="none" stroke="#fb7185" strokeWidth="1.5" strokeDasharray="4 3" />
          <polygon points="186,148 260,232 334,148" fill="none" stroke="#fb7185" strokeWidth="1.5" strokeDasharray="4 3" />
        </>}
        <text x="260" y="280" fontSize="9.8" fill="#7dd3fc" textAnchor="middle" fontFamily="ui-monospace, monospace" letterSpacing="1.2">
          PLANTA GENERADA POR DOS TRIÁNGULOS EQUILÁTEROS · BORROMINI (1638)
        </text>
        <Pins list={CONCEPT_PLATES[15].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'iron-truss',
    era: '1800',
    culture: 'Industrialización · Europa / EE. UU.',
    title: 'Cercha de Hierro, Acero y Muro Cortina',
    subtitle: 'Crystal Palace · Torre Eiffel · Escuela de Chicago',
    spec: 'PREFABRICACIÓN MODULAR · GRANDES LUCES',
    hotspots: [
      { id: 'h1', x: 260, y: 78, label: 'Celosía Metálica Triangulada', detail: 'Cordón superior comprimido, inferior traccionado y diagonales ligeras roblonadas.' },
      { id: 'h2', x: 132, y: 170, label: 'Pilar de Fundición / Acero', detail: 'Libera el plano de fachada permitiendo cerramientos integrales de vidrio plano.' },
      { id: 'h3', x: 382, y: 158, label: 'Piel de Vidrio Modular', detail: 'Estandarización en taller: el Crystal Palace (1851) se montó en solo 9 meses.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        {/* Arch truss */}
        <path d="M 88,162 Q 260,40 432,162" fill="none" stroke="#e0f6ff" strokeWidth="3" />
        <path d="M 88,184 Q 260,68 432,184" fill="none" stroke="#22d3ee" strokeWidth="2.2" />
        {[128, 172, 216, 260, 304, 348, 392].map((tx, i) => {
          const dy = Math.abs(i - 3) * 14;
          return <line key={tx} x1={tx} y1={96 + dy} x2={tx} y2={122 + dy} stroke="#38bdf8" strokeWidth="1.4" />;
        })}
        <rect x="82" y="162" width="12" height="88" fill="url(#pbrSteel)" stroke="#e0f6ff" strokeWidth="1.5" />
        <rect x="426" y="162" width="12" height="88" fill="url(#pbrSteel)" stroke="#e0f6ff" strokeWidth="1.5" />
        <rect x="94" y="168" width="332" height="82" fill="rgba(56,189,248,0.06)" stroke="rgba(56,189,248,0.28)" strokeDasharray="6 6" />
        {x && <>
          <line x1="120" y1="184" x2="400" y2="184" stroke="#fb7185" strokeWidth="2.2" strokeDasharray="4 3" />
          <text x="260" y="202" fontSize="9.5" fill="#fb7185" textAnchor="middle" fontFamily="monospace">TIRANTE DE TRACCIÓN + REACCIÓN VERTICAL PURA</text>
        </>}
        <GroundLine caption="ACERO LAMINADO · TRACCIÓN/COMPRESIÓN · MONTADO EN SECO" />
        <Pins list={CONCEPT_PLATES[16].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
  {
    id: 'modern-frame',
    era: '1900–1950',
    culture: 'Movimiento Moderno Internacional',
    title: 'Dom-Ino, Pilotis y Brise-Soleil Solar',
    subtitle: 'Villa Savoye · Chandigarh · Casa Curutchet',
    spec: 'CINCO PUNTOS · CONTROL SOLAR PASIVO',
    hotspots: [
      { id: 'h1', x: 260, y: 86, label: 'Cubierta-Jardín / Parasol', detail: 'Losa ventilada superior que sombra el edificio frente a sol directo y monzón.' },
      { id: 'h2', x: 382, y: 146, label: 'Fachada Libre + Brise-Soleil', detail: 'Voladizo y lamas calibradas al ángulo solar bloquean calor en verano y admiten sol en invierno.' },
      { id: 'h3', x: 162, y: 218, label: 'Pilotis Retranqueados', detail: 'El esqueleto de hormigón libera totalmente la planta baja para flujo peatonal y brisas.' },
    ],
    renderSvg: (a, p, x) => (
      <svg viewBox="0 0 520 300"><Defs />
        <rect width="520" height="300" fill="url(#bpGrid)" />
        <polygon points="104,88 396,88 424,102 132,102" fill="url(#pbrCyan)" stroke="#22d3ee" strokeWidth="1.8" />
        <polygon points="104,158 396,158 424,172 132,172" fill="url(#pbrStone)" stroke="#e0f6ff" strokeWidth="1.6" />
        {[162, 260, 358].map((cx) => <line key={cx} x1={cx} y1="102" x2={cx} y2="250" stroke="#22d3ee" strokeWidth="4" />)}
        {[106, 120, 134, 148].map((ly) => <line key={ly} x1="376" y1={ly} x2="414" y2={ly + 7} stroke="#e0f6ff" strokeWidth="2.2" />)}
        {x && <>
          <line x1="478" y1="38" x2="394" y2="118" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#arrSun)" />
          <line x1="484" y1="112" x2="396" y2="148" stroke="#fb7185" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#arrForce)" />
          <text x="458" y="32" fontSize="9" fill="#38bdf8" fontFamily="monospace">SOL VERANO</text>
          <text x="444" y="106" fontSize="9" fill="#fb7185" fontFamily="monospace">SOL INVIERNO</text>
        </>}
        <GroundLine caption="PLANTA LIBRE · RETÍCULA PUNTUAL HORMIGÓN · BRISOL BIOCLIMÁTICO" />
        <Pins list={CONCEPT_PLATES[17].hotspots} activeId={a} onPick={p} />
      </svg>
    ),
  },
];

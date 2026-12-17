import type { ArchiveWork } from '@/types/harq';

export interface ArchitecturalDrawing {
  id: string;
  heightMeters: number;
  spanMeters?: number;
  calloutTop?: string;
  calloutWidth?: string;
  heightLabelEs: string;
  heightLabelEn: string;
  /** ViewBox width & height in SVG user units where ground baseline is y = vbH - 8 and top of building is y = 8 */
  vbW: number;
  vbH: number;
  /** Fine hairline architectural cross-section / elevation SVG markup (paths/rects/lines/circles) */
  sectionSvg: string;
  /** Optional orthographic floor plan SVG markup in viewBox="0 0 220 150" */
  planSvg?: string;
}

/**
 * Shared architectural hairline vector library.
 * Single source of truth powering:
 *  1) Custom 3D Studio Loaders (7 flagship studios)
 *  2) 3D Studio "Planos" side-drawer tab
 *  3) Full-screen HARQ · COMPARADOR (exact same metric scale)
 */
export const ARCHITECTURAL_DRAWINGS: Record<string, ArchitecturalDrawing> = {
  panteon: {
    id: 'panteon',
    heightMeters: 43.3,
    spanMeters: 43.3,
    calloutTop: '8,90 m',
    calloutWidth: '43,30 m',
    heightLabelEs: 'Rotonda · 43,3 m',
    heightLabelEn: 'Rotunda · 43.3 m',
    vbW: 220,
    vbH: 140,
    sectionSvg: `
      <rect x="8" y="88" width="48" height="44" fill="currentColor" fill-opacity="0.06"/>
      <path d="M8 88 H56 M12 88 V132 M21 88 V132 M30 88 V132 M39 88 V132 M48 88 V132 M8 78 L34 65 L56 78 H8 Z"/>
      <path d="M56 132 V56 H64 V48 H74 V42 C88 22 108 12 124 10 M144 10 C160 12 180 22 194 42 H204 V48 H212 V132"/>
      <path d="M68 132 V68 C68 35 95 14 124 11 M144 11 C173 14 200 35 200 68 V132" stroke-width="1.35"/>
      <path d="M68 68 H200 M68 92 H200 M68 54 C84 48 184 48 200 54 M76 42 C96 36 172 36 192 42 M90 30 C106 25 162 25 178 30 M106 20 C118 17 150 17 162 20" opacity="0.72"/>
      <path d="M84 68 V28 M100 68 V20 M116 68 V14 M134 68 V12 M152 68 V14 M168 68 V20 M184 68 V28" opacity="0.58"/>
      <path d="M74 132 V96 H86 V132 M94 132 V96 H106 V132 M114 132 V96 H126 V132 M134 132 V96 H146 V132 M154 132 V96 H166 V132 M174 132 V96 H186 V132"/>
      <path d="M68 68 V132 H56 V56 Z M200 68 V132 H212 V48 Z" fill="currentColor" fill-opacity="0.16"/>
      <line x1="124" y1="8" x2="144" y2="8" stroke-dasharray="2 2"/>
    `,
    planSvg: `
      <rect x="26" y="42" width="54" height="66" fill="currentColor" fill-opacity="0.06"/>
      <g fill="currentColor">
        <circle cx="32" cy="48" r="2.2"/><circle cx="32" cy="59" r="2.2"/><circle cx="32" cy="70" r="2.2"/><circle cx="32" cy="81" r="2.2"/><circle cx="32" cy="92" r="2.2"/><circle cx="32" cy="102" r="2.2"/>
        <circle cx="48" cy="48" r="2.2"/><circle cx="48" cy="64" r="2.2"/><circle cx="48" cy="86" r="2.2"/><circle cx="48" cy="102" r="2.2"/>
        <circle cx="64" cy="48" r="2.2"/><circle cx="64" cy="64" r="2.2"/><circle cx="64" cy="86" r="2.2"/><circle cx="64" cy="102" r="2.2"/>
      </g>
      <circle cx="142" cy="75" r="52" fill="currentColor" fill-opacity="0.14" stroke-width="1.3"/>
      <circle cx="142" cy="75" r="39" fill="#0e0e11" stroke-width="1.2"/>
      <circle cx="142" cy="75" r="9" stroke-dasharray="3 2" opacity="0.75"/>
      <path d="M80 75 H204 M142 18 V132" stroke-dasharray="4 3" opacity="0.35"/>
      <path d="M80 65 H103 M80 85 H103" stroke-width="1.2"/>
    `,
  },

  partenon: {
    id: 'partenon',
    heightMeters: 13.4,
    spanMeters: 30.9,
    calloutTop: '13,40 m',
    calloutWidth: '30,88 m',
    heightLabelEs: 'Sala de la cella · 13,4 m',
    heightLabelEn: 'Cella & order · 13.4 m',
    vbW: 220,
    vbH: 102,
    sectionSvg: `
      <rect x="10" y="88" width="200" height="6" fill="currentColor" fill-opacity="0.16"/>
      <rect x="16" y="82" width="188" height="6" fill="currentColor" fill-opacity="0.10"/>
      <path d="M14 28 L110 8 L206 28 Z" fill="currentColor" fill-opacity="0.08" stroke-width="1.35"/>
      <path d="M24 26 L110 12 L196 26 Z" opacity="0.65"/>
      <rect x="16" y="28" width="188" height="10" fill="currentColor" fill-opacity="0.12"/>
      <path d="M24 28 V38 M42 28 V38 M60 28 V38 M78 28 V38 M96 28 V38 M114 28 V38 M132 28 V38 M150 28 V38 M168 28 V38 M186 28 V38 M196 28 V38" opacity="0.55"/>
      ${[22, 46, 70, 94, 126, 150, 174, 198].map((x) => `<rect x="${x - 4}" y="38" width="8" height="44" fill="currentColor" fill-opacity="0.12"/><line x1="${x - 1.5}" y1="40" x2="${x - 1.5}" y2="81" opacity="0.5"/><line x1="${x + 1.5}" y1="40" x2="${x + 1.5}" y2="81" opacity="0.5"/>`).join('')}
      <rect x="52" y="42" width="116" height="40" fill="none" stroke-dasharray="3 2" opacity="0.45"/>
    `,
    planSvg: `
      <rect x="20" y="28" width="180" height="94" fill="currentColor" fill-opacity="0.06"/>
      <rect x="46" y="46" width="128" height="58" fill="currentColor" fill-opacity="0.14" stroke-width="1.3"/>
      <line x1="136" y1="46" x2="136" y2="104" stroke-width="1.3"/>
      <rect x="58" y="57" width="68" height="36" fill="none" stroke-dasharray="2 2" opacity="0.7"/>
      <g fill="currentColor">
        ${Array.from({ length: 13 }, (_, i) => `<circle cx="${28 + i * 13.6}" cy="34" r="2"/><circle cx="${28 + i * 13.6}" cy="116" r="2"/>`).join('')}
        ${Array.from({ length: 6 }, (_, i) => `<circle cx="28" cy="${44 + i * 12}" r="2"/><circle cx="192" cy="${44 + i * 12}" r="2"/>`).join('')}
      </g>
    `,
  },

  coliseo: {
    id: 'coliseo',
    heightMeters: 48.5,
    spanMeters: 189.0,
    calloutTop: '48,50 m',
    calloutWidth: '189,0 m',
    heightLabelEs: 'Anillo exterior · 48,5 m',
    heightLabelEn: 'Outer ring · 48.5 m',
    vbW: 240,
    vbH: 112,
    sectionSvg: `
      <path d="M12 104 V14 H48 L78 82 H162 L192 14 H228 V104 Z" fill="currentColor" fill-opacity="0.12" stroke-width="1.35"/>
      <path d="M12 36 H54 M12 58 H64 M12 80 H74 M186 36 H228 M176 58 H228 M166 80 H228" opacity="0.75"/>
      <path d="M52 24 L82 82 M58 34 L88 82 M64 46 L94 82 M188 24 L158 82 M182 34 L152 82 M176 46 L146 82" opacity="0.55"/>
      <path d="M78 82 H162 V104 H78 Z" fill="currentColor" fill-opacity="0.06"/>
      <path d="M90 86 V104 M102 86 V104 M114 86 V104 M126 86 V104 M138 86 V104 M150 86 V104" opacity="0.65"/>
      ${[20, 32, 44, 196, 208, 220].map((x) => `<path d="M${x - 4} 104 V88 A4 4 0 0 1 ${x + 4} 88 V104 M${x - 4} 80 V66 A4 4 0 0 1 ${x + 4} 66 V80 M${x - 4} 58 V44 A4 4 0 0 1 ${x + 4} 44 V58"/>`).join('')}
      <path d="M12 14 L8 6 M228 14 L232 6" opacity="0.7"/>
    `,
    planSvg: `
      <ellipse cx="110" cy="75" rx="92" ry="62" fill="currentColor" fill-opacity="0.14" stroke-width="1.35"/>
      <ellipse cx="110" cy="75" rx="76" ry="50" fill="none" opacity="0.65"/>
      <ellipse cx="110" cy="75" rx="60" ry="38" fill="none" opacity="0.55"/>
      <ellipse cx="110" cy="75" rx="40" ry="24" fill="#0e0e11" stroke-width="1.25"/>
      <path d="M18 75 H202 M110 13 V137" stroke-dasharray="4 3" opacity="0.35"/>
    `,
  },

  domus: {
    id: 'domus',
    heightMeters: 9.2,
    spanMeters: 42.0,
    calloutTop: '9,20 m',
    calloutWidth: '42,0 m',
    heightLabelEs: 'Atrio y peristilo · 9,2 m',
    heightLabelEn: 'Atrium & peristyle · 9.2 m',
    vbW: 240,
    vbH: 82,
    sectionSvg: `
      <path d="M10 74 V26 L44 38 M66 38 L94 24 L132 34 V74" stroke-width="1.35"/>
      <path d="M132 34 H154 M154 74 V38 L168 32 H214 L230 40 V74" stroke-width="1.35"/>
      <rect x="44" y="68" width="22" height="6" fill="currentColor" fill-opacity="0.22"/>
      <path d="M44 38 V74 M66 38 V74 M94 24 V74 M132 34 V74 M168 34 V74 M186 34 V74 M204 34 V74" opacity="0.72"/>
      <path d="M10 26 H94 M10 74 H230" opacity="0.5"/>
      <rect x="10" y="42" width="28" height="32" fill="currentColor" fill-opacity="0.09"/>
      <rect x="94" y="42" width="38" height="32" fill="currentColor" fill-opacity="0.09"/>
    `,
    planSvg: `
      <rect x="18" y="26" width="184" height="98" fill="currentColor" fill-opacity="0.07" stroke-width="1.3"/>
      <rect x="44" y="44" width="44" height="62" fill="currentColor" fill-opacity="0.12"/>
      <rect x="58" y="64" width="16" height="22" fill="#0e0e11" stroke-width="1.2"/>
      <rect x="88" y="56" width="24" height="38" fill="none"/>
      <rect x="122" y="40" width="66" height="70" fill="currentColor" fill-opacity="0.12"/>
      <rect x="134" y="52" width="42" height="46" fill="#0e0e11" stroke-dasharray="3 2"/>
    `,
  },

  teatro: {
    id: 'teatro',
    heightMeters: 32.6,
    spanMeters: 129.8,
    calloutTop: '32,60 m',
    calloutWidth: '129,8 m',
    heightLabelEs: 'Cavea y scaenae frons · 32,6 m',
    heightLabelEn: 'Cavea & scaenae frons · 32.6 m',
    vbW: 230,
    vbH: 112,
    sectionSvg: `
      <path d="M14 104 V20 H36 L112 96 H156 V84 H182 V16 H214 V104 Z" fill="currentColor" fill-opacity="0.11" stroke-width="1.35"/>
      <path d="M36 20 L112 96 M36 42 H58 M36 66 H82 M36 88 H104" opacity="0.65"/>
      <path d="M182 38 H214 M182 60 H214 M182 82 H214 M192 16 V104 M204 16 V104" opacity="0.72"/>
      <path d="M182 16 L154 24 V32" opacity="0.6"/>
      <path d="M22 104 V86 A5 5 0 0 1 32 86 V104 M22 76 V58 A5 5 0 0 1 32 58 V76 M22 48 V30 A5 5 0 0 1 32 30 V48"/>
    `,
    planSvg: `
      <path d="M32 102 A78 78 0 0 1 188 102 Z" fill="currentColor" fill-opacity="0.12" stroke-width="1.3"/>
      <path d="M54 102 A56 56 0 0 1 166 102" fill="none" opacity="0.65"/>
      <path d="M76 102 A34 34 0 0 1 144 102" fill="#0e0e11" stroke-width="1.2"/>
      <rect x="32" y="102" width="156" height="24" fill="currentColor" fill-opacity="0.16" stroke-width="1.3"/>
      <line x1="110" y1="20" x2="110" y2="132" stroke-dasharray="4 3" opacity="0.35"/>
    `,
  },

  termas: {
    id: 'termas',
    heightMeters: 38.0,
    spanMeters: 214.0,
    calloutTop: '38,00 m',
    calloutWidth: '214,0 m',
    heightLabelEs: 'Bóvedas del frigidarium · 38,0 m',
    heightLabelEn: 'Frigidarium vaults · 38.0 m',
    vbW: 240,
    vbH: 112,
    sectionSvg: `
      <path d="M12 104 V56 H52 V32 C52 16 74 10 92 10 C110 10 132 16 132 32 V48 H164 V24 C172 14 198 14 206 24 V56 H228 V104 Z" fill="currentColor" fill-opacity="0.10" stroke-width="1.35"/>
      <path d="M52 56 C64 36 80 32 92 32 C104 32 120 36 132 56 M66 104 V56 M118 104 V56 M164 104 V48 M206 104 V56"/>
      <path d="M74 44 A18 12 0 0 1 110 44" stroke-dasharray="2 2" opacity="0.75"/>
      <rect x="16" y="88" width="32" height="16" fill="currentColor" fill-opacity="0.14"/>
      <path d="M16 96 H224" stroke-dasharray="3 2" opacity="0.45"/>
    `,
    planSvg: `
      <rect x="18" y="22" width="184" height="106" fill="currentColor" fill-opacity="0.07" stroke-width="1.3"/>
      <rect x="76" y="42" width="68" height="40" fill="currentColor" fill-opacity="0.16" stroke-width="1.25"/>
      <circle cx="110" cy="104" r="20" fill="currentColor" fill-opacity="0.16" stroke-width="1.3"/>
      <rect x="28" y="42" width="38" height="54" fill="none" stroke-dasharray="3 2"/>
      <rect x="154" y="42" width="38" height="54" fill="none" stroke-dasharray="3 2"/>
    `,
  },

  'santa-sofia': {
    id: 'santa-sofia',
    heightMeters: 55.6,
    spanMeters: 77.0,
    calloutTop: '55,60 m',
    calloutWidth: '77,0 m',
    heightLabelEs: 'Cúpula reconstruida · 55,6 m',
    heightLabelEn: 'Main dome · 55.6 m',
    vbW: 230,
    vbH: 148,
    sectionSvg: `
      <path d="M14 140 V92 C14 68 32 52 54 48 V40 C66 18 92 8 115 8 C138 8 164 18 176 40 V48 C198 52 216 68 216 92 V140 Z" fill="currentColor" fill-opacity="0.09" stroke-width="1.35"/>
      <path d="M58 46 C70 22 92 12 115 12 C138 12 160 22 172 46" stroke-width="1.4"/>
      ${[-42, -30, -18, -6, 6, 18, 30, 42].map((dx) => `<path d="M115 12 Q${115 + dx * 0.7} 28 ${115 + dx} 46" opacity="0.52"/>`).join('')}
      <path d="M54 48 H176 M54 58 H176 M22 92 H208 M54 58 V140 M176 58 V140" opacity="0.78"/>
      <path d="M64 140 V98 A10 10 0 0 1 84 98 V140 M88 140 V98 A10 10 0 0 1 108 98 V140 M112 140 V98 A10 10 0 0 1 132 98 V140 M136 140 V98 A10 10 0 0 1 156 98 V140" opacity="0.82"/>
      <path d="M54 48 V140 H44 V56 Z M176 48 V140 H186 V56 Z" fill="currentColor" fill-opacity="0.18"/>
    `,
    planSvg: `
      <rect x="26" y="24" width="168" height="102" fill="currentColor" fill-opacity="0.08" stroke-width="1.3"/>
      <circle cx="110" cy="75" r="32" fill="currentColor" fill-opacity="0.16" stroke-width="1.35"/>
      <path d="M78 43 A32 32 0 0 0 78 107 M142 43 A32 32 0 0 1 142 107" fill="currentColor" fill-opacity="0.10" stroke-width="1.2"/>
      <rect x="74" y="39" width="8" height="8" fill="currentColor"/><rect x="138" y="39" width="8" height="8" fill="currentColor"/>
      <rect x="74" y="103" width="8" height="8" fill="currentColor"/><rect x="138" y="103" width="8" height="8" fill="currentColor"/>
    `,
  },

  // --- Global Icons for HARQ · COMPARADOR ---
  'piramide-guiza': {
    id: 'piramide-guiza',
    heightMeters: 146.6,
    spanMeters: 230.4,
    heightLabelEs: 'Original · 146,6 m',
    heightLabelEn: 'Original · 146.6 m',
    vbW: 220,
    vbH: 140,
    sectionSvg: `
      <polygon points="10,132 110,10 210,132" fill="currentColor" fill-opacity="0.12" stroke-width="1.4"/>
      <path d="M78 96 L112 72 L134 72 V84 H116 M112 72 L112 96 H128 M56 106 L90 124 H114" stroke-dasharray="2 2" opacity="0.72"/>
    `,
  },
  'notre-dame': {
    id: 'notre-dame',
    heightMeters: 69.0,
    spanMeters: 48.0,
    heightLabelEs: 'Torres · 69,0 m (Aguja 96 m)',
    heightLabelEn: 'Towers · 69.0 m',
    vbW: 160,
    vbH: 150,
    sectionSvg: `
      <path d="M22 142 V18 H56 V56 H104 V18 H138 V142 Z" fill="currentColor" fill-opacity="0.12" stroke-width="1.35"/>
      <circle cx="80" cy="78" r="16" stroke-width="1.2"/>
      <path d="M22 56 H138 M22 98 H138 M44 142 V112 Q52 98 60 112 V142 M70 142 V108 Q80 94 90 108 V142 M100 142 V112 Q108 98 116 112 V142"/>
    `,
  },
  'santa-maria-fiore': {
    id: 'santa-maria-fiore',
    heightMeters: 114.5,
    spanMeters: 45.5,
    heightLabelEs: 'Cúpula y linterna · 114,5 m',
    heightLabelEn: 'Dome & lantern · 114.5 m',
    vbW: 180,
    vbH: 156,
    sectionSvg: `
      <path d="M28 148 V92 H42 V68 C48 38 72 22 90 18 C108 22 132 38 138 68 V92 H152 V148 Z" fill="currentColor" fill-opacity="0.12" stroke-width="1.35"/>
      <path d="M82 18 V8 H98 V18 M62 68 C66 44 80 28 90 22 C100 28 114 44 118 68" opacity="0.72"/>
      <circle cx="62" cy="80" r="5"/><circle cx="90" cy="80" r="5"/><circle cx="118" cy="80" r="5"/>
    `,
  },
  'san-pedro-vaticano': {
    id: 'san-pedro-vaticano',
    heightMeters: 136.6,
    spanMeters: 114.7,
    heightLabelEs: 'Cúpula · 136,6 m',
    heightLabelEn: 'Dome · 136.6 m',
    vbW: 190,
    vbH: 156,
    sectionSvg: `
      <path d="M16 148 V96 H56 V66 C60 36 76 20 95 16 C114 20 130 36 134 66 V96 H174 V148 Z" fill="currentColor" fill-opacity="0.12" stroke-width="1.35"/>
      <path d="M88 16 V6 H102 V16 M56 66 H134 M16 112 H174 M68 66 V96 M82 66 V96 M108 66 V96 M122 66 V96" opacity="0.72"/>
    `,
  },
  'taj-mahal': {
    id: 'taj-mahal',
    heightMeters: 73.0,
    spanMeters: 57.0,
    heightLabelEs: 'Cúpula bulbosa · 73,0 m',
    heightLabelEn: 'Onion dome · 73.0 m',
    vbW: 210,
    vbH: 140,
    sectionSvg: `
      <rect x="10" y="120" width="190" height="12" fill="currentColor" fill-opacity="0.15"/>
      <path d="M46 120 V68 H164 V120 Z" fill="currentColor" fill-opacity="0.11" stroke-width="1.3"/>
      <path d="M78 68 V54 C74 36 86 22 105 14 C124 22 136 36 132 54 V68" fill="currentColor" fill-opacity="0.16" stroke-width="1.35"/>
      <path d="M88 120 V86 Q105 70 122 86 V120 M24 120 V46 H30 V120 M180 120 V46 H186 V120"/>
    `,
  },
  'torre-eiffel': {
    id: 'torre-eiffel',
    heightMeters: 330.0,
    spanMeters: 125.0,
    heightLabelEs: 'Torre de hierro · 330,0 m',
    heightLabelEn: 'Iron tower · 330.0 m',
    vbW: 130,
    vbH: 170,
    sectionSvg: `
      <path d="M16 162 C38 118 52 72 60 12 H70 C78 72 92 118 114 162 H92 C82 136 74 124 65 124 C56 124 48 136 38 162 Z" fill="currentColor" fill-opacity="0.12" stroke-width="1.35"/>
      <path d="M36 122 H94 M48 92 H82 M58 34 H72 M65 12 V4" stroke-width="1.3"/>
    `,
  },
  'sagrada-familia': {
    id: 'sagrada-familia',
    heightMeters: 172.5,
    spanMeters: 60.0,
    heightLabelEs: 'Torre Jesucristo · 172,5 m',
    heightLabelEn: 'Jesus Tower · 172.5 m',
    vbW: 160,
    vbH: 168,
    sectionSvg: `
      <path d="M26 160 L36 52 L46 160 M50 160 L60 40 L70 160 M68 160 L80 10 L92 160 M90 160 L100 40 L110 160 M114 160 L124 52 L134 160" fill="currentColor" fill-opacity="0.12" stroke-width="1.25"/>
      <rect x="24" y="114" width="112" height="46" fill="currentColor" fill-opacity="0.14"/>
    `,
  },
  'burj-khalifa': {
    id: 'burj-khalifa',
    heightMeters: 828.0,
    spanMeters: 150.0,
    heightLabelEs: 'Megatall récord · 828,0 m',
    heightLabelEn: 'Record megatall · 828.0 m',
    vbW: 110,
    vbH: 176,
    sectionSvg: `
      <path d="M24 168 V140 H32 V114 H39 V88 H45 V62 H50 V34 H54 V8 H56 V34 H60 V62 H65 V88 H71 V114 H78 V140 H86 V168 Z" fill="currentColor" fill-opacity="0.14" stroke-width="1.3"/>
      <line x1="55" y1="8" x2="55" y2="168" opacity="0.45"/>
    `,
  },
  'hassan-ii': {
    id: 'hassan-ii',
    heightMeters: 210.0,
    spanMeters: 100.0,
    heightLabelEs: 'Alminar · 210,0 m',
    heightLabelEn: 'Minaret · 210.0 m',
    vbW: 180,
    vbH: 164,
    sectionSvg: `
      <path d="M18 156 V112 H108 V156 Z" fill="currentColor" fill-opacity="0.10" stroke-width="1.3"/>
      <path d="M116 156 V26 H146 V156 Z M123 26 V12 H139 V26 M131 12 V6" fill="currentColor" fill-opacity="0.16" stroke-width="1.35"/>
      <path d="M28 112 L63 96 L98 112" opacity="0.7"/>
    `,
  },
  'guggenheim-bilbao': {
    id: 'guggenheim-bilbao',
    heightMeters: 50.0,
    spanMeters: 130.0,
    heightLabelEs: 'Atrio de titanio · 50,0 m',
    heightLabelEn: 'Titanium atrium · 50.0 m',
    vbW: 220,
    vbH: 112,
    sectionSvg: `
      <path d="M12 104 C28 66 56 64 78 52 C92 14 128 10 144 48 C166 40 194 56 208 104 Z" fill="currentColor" fill-opacity="0.13" stroke-width="1.35"/>
      <path d="M68 104 C82 54 114 38 148 56 C168 68 184 82 198 104" opacity="0.65"/>
    `,
  },
  'villa-savoye': {
    id: 'villa-savoye',
    heightMeters: 9.4,
    spanMeters: 21.5,
    heightLabelEs: 'Villa sobre pilotis · 9,4 m',
    heightLabelEn: 'Villa on pilotis · 9.4 m',
    vbW: 200,
    vbH: 92,
    sectionSvg: `
      <rect x="20" y="32" width="160" height="28" fill="currentColor" fill-opacity="0.14" stroke-width="1.35"/>
      <rect x="24" y="40" width="152" height="10" fill="#0e0e11" opacity="0.85"/>
      <path d="M52 32 V14 C72 12 110 12 130 18 V32" fill="currentColor" fill-opacity="0.10"/>
      <path d="M28 60 V84 M64 60 V84 M100 60 V84 M136 60 V84 M172 60 V84" stroke-width="1.35"/>
      <rect x="64" y="60" width="72" height="24" fill="currentColor" fill-opacity="0.08"/>
    `,
  },
  'pabellon-barcelona': {
    id: 'pabellon-barcelona',
    heightMeters: 3.1,
    spanMeters: 53.6,
    heightLabelEs: 'Cubierta plana · 3,1 m',
    heightLabelEn: 'Floating roof · 3.1 m',
    vbW: 230,
    vbH: 64,
    sectionSvg: `
      <rect x="12" y="48" width="206" height="8" fill="currentColor" fill-opacity="0.18"/>
      <rect x="28" y="16" width="144" height="4" fill="currentColor" fill-opacity="0.28"/>
      <path d="M44 20 V48 M78 20 V48 M112 20 V48 M146 20 V48 M188 26 V48" stroke-width="1.3"/>
      <rect x="92" y="20" width="26" height="28" fill="currentColor" fill-opacity="0.12"/>
    `,
  },
  'empire-state': {
    id: 'empire-state',
    heightMeters: 381.0,
    spanMeters: 129.0,
    heightLabelEs: 'Azotea · 381,0 m (443 m)',
    heightLabelEn: 'Roof · 381.0 m',
    vbW: 110,
    vbH: 174,
    sectionSvg: `
      <path d="M18 166 V140 H30 V58 H40 V42 H48 V24 H54 V8 H56 V24 H62 V42 H70 V58 H80 V140 H92 V166 Z" fill="currentColor" fill-opacity="0.13" stroke-width="1.3"/>
    `,
  },
  'big-ben': {
    id: 'big-ben',
    heightMeters: 96.3,
    spanMeters: 12.2,
    heightLabelEs: 'Elizabeth Tower · 96,3 m',
    heightLabelEn: 'Elizabeth Tower · 96.3 m',
    vbW: 100,
    vbH: 168,
    sectionSvg: `
      <rect x="34" y="54" width="32" height="106" fill="currentColor" fill-opacity="0.13" stroke-width="1.3"/>
      <polygon points="34,54 50,10 66,54" fill="currentColor" fill-opacity="0.16" stroke-width="1.3"/>
      <circle cx="50" cy="70" r="9" fill="#0e0e11" stroke-width="1.2"/>
    `,
  },
  'torre-pisa': {
    id: 'torre-pisa',
    heightMeters: 56.7,
    spanMeters: 15.5,
    heightLabelEs: 'Campanario inclinado · 56,7 m',
    heightLabelEn: 'Leaning tower · 56.7 m',
    vbW: 110,
    vbH: 160,
    sectionSvg: `
      <g transform="rotate(4 55 152)">
        <rect x="36" y="34" width="38" height="118" fill="currentColor" fill-opacity="0.12" stroke-width="1.3"/>
        <rect x="42" y="16" width="26" height="18" fill="currentColor" fill-opacity="0.15"/>
        <path d="M36 52 H74 M36 70 H74 M36 88 H74 M36 106 H74 M36 124 H74" opacity="0.65"/>
      </g>
    `,
  },
};

/**
 * Extract realistic metric height in meters from any WorkItem's dimensions string
 * when a dedicated custom vector section isn't hand-authored yet.
 */
export function getWorkHeightMeters(work: ArchiveWork): number {
  const preset = ARCHITECTURAL_DRAWINGS[work.id];
  if (preset) return preset.heightMeters;
  const txt = `${work.dimensions.es} ${work.dimensions.en}`;
  const mH = txt.match(/\b(?:H|altura|height|torre|alminar|cúpula|dome)\s*(?:máx\.?|max\.?|aprox\.?|≈|~)?\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*m\b/i);
  if (mH) {
    const val = parseFloat(mH[1].replace(',', '.'));
    if (val >= 2 && val <= 900) return val;
  }
  const anyM = [...txt.matchAll(/(\d+(?:[.,]\d+)?)\s*m\b/gi)]
    .map((m) => parseFloat(m[1].replace(',', '.')))
    .filter((v) => v >= 3 && v <= 450);
  if (anyM.length) return Math.min(anyM[0], 180);
  // Category-based architectural default
  switch (work.category) {
    case 'sacred': return 32;
    case 'palace': return 24;
    case 'spectacle': return 36;
    case 'residential': return 11;
    default: return 28;
  }
}

/**
 * Resolve either a bespoke detailed architectural drawing or a crisp proportional
 * typological wireframe silhouette for ANY of the 333 works in HARQ.
 */
export function getDrawingForWork(work: ArchiveWork): ArchitecturalDrawing {
  if (ARCHITECTURAL_DRAWINGS[work.id]) return ARCHITECTURAL_DRAWINGS[work.id];
  const h = getWorkHeightMeters(work);
  const label = `${h.toFixed(1).replace('.', ',')} m`;
  const isTall = h > 65;
  const isSacred = work.category === 'sacred';
  const sectionSvg = isTall
    ? `<path d="M44 152 V46 H52 V24 H58 V8 H62 V24 H68 V46 H76 V152 Z" fill="currentColor" fill-opacity="0.12" stroke-width="1.3"/><path d="M44 68 H76 M44 92 H76 M44 116 H76 M44 138 H76" opacity="0.5"/>`
    : isSacred
      ? `<path d="M20 132 V72 H52 V48 C56 24 76 12 96 12 C116 12 136 24 140 48 V72 H172 V132 Z" fill="currentColor" fill-opacity="0.11" stroke-width="1.3"/><path d="M52 72 H140 M36 132 V88 H50 V132 M78 132 V84 H114 V132 M142 132 V88 H156 V132" opacity="0.65"/>`
      : `<rect x="18" y="42" width="164" height="86" fill="currentColor" fill-opacity="0.10" stroke-width="1.3"/><path d="M18 68 H182 M18 98 H182 M50 42 V128 M84 42 V128 M116 42 V128 M150 42 V128" opacity="0.55"/>`;

  return {
    id: work.id,
    heightMeters: h,
    heightLabelEs: `Escala estimada · ${label}`,
    heightLabelEn: `Metric scale · ${h.toFixed(1)} m`,
    vbW: isTall ? 120 : 200,
    vbH: isTall ? 160 : 140,
    sectionSvg,
  };
}

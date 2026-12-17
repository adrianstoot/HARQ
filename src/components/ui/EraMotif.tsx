import React from 'react';
import type { EraId, Language } from '@/types/harq';

/**
 * Whisper-quiet 1px hairline geometric architectural motif matched to each era.
 */
export const EraMotif: React.FC<{ eraId?: EraId | string; className?: string }> = ({ eraId, className }) => {
  const renderMark = () => {
    switch (eraId) {
      case 'antiguedad-oriental':
        // Solar horizon & stepped pylon silhouette
        return (
          <svg viewBox="0 0 84 14" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M1 12 L10 12 L14 3 L26 3 L30 12 L38 12" />
            <circle cx="48" cy="7" r="4" />
            <path d="M55 7 H83 M57 4 H76 M57 10 H76" opacity="0.7" />
          </svg>
        );
      case 'grecia':
        // Continuous Greek key / meander fret
        return (
          <svg viewBox="0 0 88 14" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M1 12 H11 V2 H5 V8 H8 M15 12 H25 V2 H19 V8 H22 M29 12 H39 V2 H33 V8 H36 M43 12 H53 V2 H47 V8 H50 M57 12 H87" />
          </svg>
        );
      case 'roma':
        // Double Imperial epigraphic fillet + coffered arches
        return (
          <svg viewBox="0 0 88 14" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M1 2 H87 M1 12 H87" opacity="0.55" />
            <path d="M8 12 V7 A4 4 0 0 1 16 7 V12 M22 12 V7 A4 4 0 0 1 30 7 V12 M36 12 V7 A4 4 0 0 1 44 7 V12" />
            <rect x="52" y="4.5" width="5" height="5" />
            <rect x="61" y="4.5" width="5" height="5" />
            <rect x="70" y="4.5" width="5" height="5" />
          </svg>
        );
      case 'edad-media':
        // Eight-point geometric star + pointed arch rhythm
        return (
          <svg viewBox="0 0 88 14" fill="none" stroke="currentColor" strokeWidth="1">
            <rect x="4" y="3" width="8" height="8" />
            <rect x="4" y="3" width="8" height="8" transform="rotate(45 8 7)" />
            <path d="M22 12 Q26 2 30 12 Q34 2 38 12 Q42 2 46 12" />
            <path d="M54 7 H87" opacity="0.55" />
          </svg>
        );
      case 'renacimiento':
        // Vitruvian circle inscribed in square + golden proportion bars
        return (
          <svg viewBox="0 0 88 14" fill="none" stroke="currentColor" strokeWidth="1">
            <rect x="2" y="2" width="10" height="10" />
            <circle cx="7" cy="7" r="5" />
            <path d="M18 7 H52 M35 2 V12 M58 4 H86 M58 10 H76" opacity="0.7" />
          </svg>
        );
      case 'barroco':
        // Interlocking dynamic elliptical curves
        return (
          <svg viewBox="0 0 88 14" fill="none" stroke="currentColor" strokeWidth="1">
            <ellipse cx="14" cy="7" rx="12" ry="5" />
            <ellipse cx="30" cy="7" rx="12" ry="5" opacity="0.7" />
            <path d="M46 7 Q58 1 70 7 T87 7" />
          </svg>
        );
      case 'industrial-vanguardias':
        // Riveted steel diagonal lattice truss
        return (
          <svg viewBox="0 0 88 14" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M1 2 H87 M1 12 H87" opacity="0.65" />
            <path d="M3 12 L13 2 L23 12 L33 2 L43 12 L53 2 L63 12" />
          </svg>
        );
      case 'movimiento-moderno':
        // Pure orthogonal modular Bauhaus grid
        return (
          <svg viewBox="0 0 88 14" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M1 7 H87 M14 1 V13 M28 1 V13 M42 1 V13" opacity="0.65" />
            <rect x="1" y="2" width="10" height="10" fill="currentColor" fillOpacity="0.18" />
          </svg>
        );
      case 'contemporanea':
        // Parametric continuous spline waves
        return (
          <svg viewBox="0 0 88 14" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M1 9 C14 1, 24 13, 38 7 C52 1, 64 12, 87 4" />
            <path d="M1 12 C18 4, 28 14, 44 9 C60 4, 70 13, 87 7" opacity="0.45" />
          </svg>
        );
      default:
        // Celestial compass star (Wonders / default)
        return (
          <svg viewBox="0 0 88 14" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M8 1 V13 M2 7 H14 M4 3 L12 11 M12 3 L4 11" />
            <path d="M22 7 H87" opacity="0.55" />
          </svg>
        );
    }
  };

  return (
    <div className={`hq-era-motif ${className ?? ''}`} aria-hidden="true">
      {renderMark()}
      <span className="hq-era-motif-line" />
    </div>
  );
};

interface SwatchSpec {
  id: string;
  label: { es: string; en: string };
  pattern: RegExp;
  gradient: string;
  grain?: string;
}

const MATERIAL_CATALOG: SwatchSpec[] = [
  {
    id: 'marble',
    label: { es: 'Mármol', en: 'Marble' },
    pattern: /m[aá]rmol|marble|carrara|pent[eé]lico|proconeso/i,
    gradient: 'linear-gradient(135deg, #ebe7df 0%, #d4cec2 48%, #f4f1ea 62%, #c2bab0 100%)',
  },
  {
    id: 'travertine',
    label: { es: 'Travertino', en: 'Travertine' },
    pattern: /travertin|toba|tufa|tufo/i,
    gradient: 'linear-gradient(180deg, #d7c7ad 0%, #c4b092 38%, #d3c2a6 68%, #b39d7e 100%)',
  },
  {
    id: 'limestone',
    label: { es: 'Caliza / Sillería', en: 'Limestone' },
    pattern: /caliza|limestone|siller[ií]a|ashlar|arenisca|sandstone|piedra blanca|piedra serena/i,
    gradient: 'linear-gradient(145deg, #d9ccb4 0%, #bfae91 55%, #a89577 100%)',
  },
  {
    id: 'granite',
    label: { es: 'Granito / Basalto', en: 'Granite / Basalt' },
    pattern: /granit|basalt|andesit|p[oó]rfido|porphyry|dolerit|volc[aá]nic|tezontle/i,
    gradient: 'radial-gradient(circle at 25% 25%, #8c8985, #575451 60%, #3d3b39 100%)',
  },
  {
    id: 'concrete',
    label: { es: 'Hormigón / Opus Caementicium', en: 'Concrete' },
    pattern: /hormig[oó]n|concrete|caementicium|b[eé]ton|gfrc|pretensado|postensado/i,
    gradient: 'linear-gradient(150deg, #a7a9a5 0%, #868986 52%, #6d706e 100%)',
  },
  {
    id: 'brick',
    label: { es: 'Ladrillo / Terracota', en: 'Brick / Terracotta' },
    pattern: /ladrillo|brick|terracota|terracotta|opus testaceum|lateric/i,
    gradient: 'linear-gradient(135deg, #b86748 0%, #944831 55%, #733322 100%)',
  },
  {
    id: 'earth',
    label: { es: 'Adobe / Tapial', en: 'Adobe / Rammed Earth' },
    pattern: /adobe|tapial|tierra|banco|mudbrick|rammed earth/i,
    gradient: 'linear-gradient(140deg, #c79a6b 0%, #a6784c 55%, #875e38 100%)',
  },
  {
    id: 'steel',
    label: { es: 'Acero / Hierro', en: 'Steel / Iron' },
    pattern: /acero|steel|hierro|iron|titanio|titanium|aluminio|aluminium|aluminum/i,
    gradient: 'linear-gradient(135deg, #b8c2cc 0%, #7d8792 46%, #d0d8e0 62%, #59626c 100%)',
  },
  {
    id: 'glass',
    label: { es: 'Vidrio / Vidriera', en: 'Glass / Glazing' },
    pattern: /vidrio|glass|cristal|vidriera|etfe/i,
    gradient: 'linear-gradient(135deg, #8ec5d6 0%, #3d6d82 52%, #b5e0ec 78%, #2a4c5e 100%)',
  },
  {
    id: 'wood',
    label: { es: 'Madera / Cedro', en: 'Timber / Wood' },
    pattern: /madera|timber|wood|cedro|cedar|roble|oak|pino|pine|cipr[eé]s|hinoki|bamb[uú]/i,
    gradient: 'linear-gradient(160deg, #a87a4e 0%, #7f5530 55%, #5b3b1e 100%)',
  },
  {
    id: 'copper',
    label: { es: 'Cobre / Bronce', en: 'Copper / Bronze' },
    pattern: /cobre|copper|bronce|bronze|plomo|lead|zinc/i,
    gradient: 'linear-gradient(135deg, #68a695 0%, #3d7567 50%, #9b734b 100%)',
  },
  {
    id: 'gold',
    label: { es: 'Oro / Mosaico', en: 'Gold / Mosaic' },
    pattern: /\boro\b|dorad|gold|mosaico|mosaic|tesela|pan de oro/i,
    gradient: 'linear-gradient(135deg, #f0cf7b 0%, #b88b32 52%, #f5df9e 75%, #8a641b 100%)',
  },
  {
    id: 'zellige',
    label: { es: 'Zellige / Azulejo esmaltado', en: 'Zellige / Glazed Tile' },
    pattern: /zellige|azulej|may[oó]lica|iznik|trencad[ií]s|esmaltad/i,
    gradient: 'linear-gradient(135deg, #3c8dad 0%, #1e5c78 52%, #5ab3c4 100%)',
  },
  {
    id: 'ceramic',
    label: { es: 'Cerámica estructural', en: 'Structural Ceramic' },
    pattern: /cer[aá]mic|tile/i,
    gradient: 'linear-gradient(135deg, #c77b54 0%, #9b5234 55%, #753922 100%)',
  },
  {
    id: 'slate',
    label: { es: 'Pizarra / Estuco', en: 'Slate / Stucco' },
    pattern: /pizarra|slate|estuco|stucco|yeser[ií]a|yeso|plaster/i,
    gradient: 'linear-gradient(140deg, #69707a 0%, #484e57 55%, #32363d 100%)',
  },
];

export function extractMaterialSwatches(materialsText: string, lang: Language) {
  const matched = MATERIAL_CATALOG.filter((spec) => spec.pattern.test(materialsText));
  const list = matched.length > 0 ? matched.slice(0, 6) : [MATERIAL_CATALOG[2]];
  return list.map((m) => ({
    id: m.id,
    label: lang === 'en' ? m.label.en : m.label.es,
    gradient: m.gradient,
  }));
}

import React from 'react';
import { WorkItem } from '@/types/harq';

export type ArchitecturalGlyphId =
  | 'temple'
  | 'dome'
  | 'amphitheatre'
  | 'theatre'
  | 'thermae'
  | 'basilica'
  | 'grid-city'
  | 'domus'
  | 'pyramid'
  | 'mosque'
  | 'cathedral'
  | 'fortress'
  | 'horseshoe-gate'
  | 'mausoleum'
  | 'lighthouse'
  | 'modern-frame'
  | 'parametric'
  | 'rock-terrace';

/**
 * Classifies works in HARQ into architectural archetype glyphs
 * based on exact work ID, typology text and era — zero generic fallback boxes.
 */
export function resolveArchitecturalGlyph(work: WorkItem): ArchitecturalGlyphId {
  const id = work.id.toLowerCase();
  const text = `${work.title.es} ${work.typology.es} ${work.typology.en}`.toLowerCase();

  // Exact landmark overrides for surgical accuracy
  if (['bab-oudaia', 'bab-el-had', 'bab-er-rouah'].includes(id)) return 'horseshoe-gate';
  if (['kasbah-udayas', 'muralla-andalusi'].includes(id)) return 'fortress';
  if (id === 'medina-rabat') return 'grid-city';
  if (id === 'mausoleo-mohammed-v') return 'mausoleum';
  if (id === 'chellah-merini') return 'mosque';
  if (['faro-alejandria', 'coloso-rodas', 'cristo-redentor', 'torre-einstein', 'torre-eiffel'].includes(id)) return 'lighthouse';
  if (['piramide-guiza', 'chichen-itza', 'mausoleo-halicarnaso', 'taj-mahal', 'tumbas-saadies'].includes(id)) return 'pyramid';
  if (['petra', 'machu-picchu', 'jardines-babilonia'].includes(id)) return 'rock-terrace';
  if (['coliseo', 'el-djem'].includes(id)) return 'amphitheatre';
  if (['teatro', 'teatro-epidauro', 'sabratha', 'leptis-magna'].includes(id)) return 'theatre';
  if (['gran-teatro-rabat', 'guggenheim-bilbao', 'opera-sidney', 'heydar-aliyev', 'museo-guggenheim-ny'].includes(id)) return 'parametric';
  if (['panteon', 'santa-sofia', 'santa-maria-fiore', 'san-pedro-vaticano', 'tempietto', 'santa-constanza', 'qubba-almoravide', 'villa-rotonda', 'san-carlo', 'san-vital-ravena'].includes(id)) return 'dome';
  if (['termas', 'cartago-antonino', 'cherchell', 'termas-vals'].includes(id)) return 'thermae';
  if (['timgad', 'djemila', 'lambaesis', 'tiddis', 'tipasa'].includes(id)) return 'grid-city';
  if (['domus', 'bulla-regia', 'palacio-bahia'].includes(id)) return 'domus';
  if (['qarawiyyin', 'kutubiyya', 'tinmel', 'torre-hassan', 'bou-inania', 'ben-youssef', 'hassan-ii', 'mezquita-cordoba'].includes(id)) return 'mosque';
  if (['ait-benhaddou', 'gran-muralla', 'alhambra', 'bab-mansour', 'versalles'].includes(id)) return 'fortress';
  if (['cisterna-mazagan', 'notre-dame', 'catedral-amiens', 'sainte-chapelle', 'santiago-compostela', 'vezelay'].includes(id)) return 'cathedral';
  if (['majencio', 'volubilis', 'hipona', 'chellah-sala', 'basilica-vicenza', 'primitiva-san-pedro', 'santa-maria-mayor'].includes(id)) return 'basilica';
  if (['partenon', 'erecteion', 'atenea-nike', 'propileos', 'dougga', 'sufetula', 'templo-artemisa', 'estatua-zeus-olimpia', 'cirene', 'altes-museum'].includes(id)) return 'temple';

  // Semantic typology classification for all remaining catalog works
  if (/(anfiteatro|amphitheatre)/.test(text)) return 'amphitheatre';
  if (/(teatro|theatre|auditorio|ópera|opera)/.test(text)) return 'theatre';
  if (/(terma|baño|bath|thermae)/.test(text)) return 'thermae';
  if (/(mezquita|madrasa|mosque|alminar|minaret)/.test(text)) return 'mosque';
  if (/(catedral|iglesia|abadía|capilla|cathedral|church|chapel|crucería|gótic)/.test(text)) return 'cathedral';
  if (/(cúpula|rotonda|dome|rotunda|panteón)/.test(text)) return 'dome';
  if (/(templo|capitolio|santuario|temple|sanctuary|acrópolis)/.test(text)) return 'temple';
  if (/(pirámide|mausoleo|tumba|pyramid|mausoleum|tomb)/.test(text)) return 'pyramid';
  if (/(faro|torre|rascacielos|tower|lighthouse|skyscraper|monumento)/.test(text)) return 'lighthouse';
  if (/(ksar|muralla|fortaleza|palacio|castillo|puerta|fortress|palace|wall|gate)/.test(text)) return 'fortress';
  if (/(ciudad|foro|urbanismo|plaza|castrum|city|forum|square)/.test(text)) return 'grid-city';
  if (/(basílica|basilica|lonja|mercado)/.test(text)) return 'basilica';
  if (/(paramétric|orgánic|deconstructiv|escultóric|parametric)/.test(text)) return 'parametric';
  if (/(vivienda|casa|villa|domus|residencia|house|housing|apartment|unit)/.test(text)) {
    return work.volume === 'VOL2' ? 'modern-frame' : 'domus';
  }
  return work.volume === 'VOL2' ? 'modern-frame' : 'basilica';
}

/**
 * Minimalist Apple-architectural hairline vector icon specialized for every architectural typology.
 */
export const WorkTypologyIcon: React.FC<{
  work: WorkItem;
  className?: string;
}> = ({ work, className = 'w-3.5 h-3.5' }) => {
  const glyph = resolveArchitecturalGlyph(work);

  switch (glyph) {
    case 'horseshoe-gate':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className={className} aria-hidden>
          <path d="M2 21V6h4v15zm16 0V6h4v15zM6 8V4h12v4M2 21h20" />
          <path d="M9 21v-4c-3-4 0-7 3-9 3 2 6 5 3 9v4M7 17h3m4 0h3" />
        </svg>
      );
    case 'mausoleum':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className={className} aria-hidden>
          <path d="M12 1v3L3 10h18l-9-6M5 10v10m14 0V10M2 21h20M8 20v-4q4-7 8 0v4" />
        </svg>
      );
    case 'temple':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M3 8.5L12 3.5l9 5H3Z" strokeLinejoin="round" />
          <path d="M5.5 11v7M9.8 11v7M14.2 11v7M18.5 11v7" strokeLinecap="round" />
          <path d="M2.5 20.5h19" strokeLinecap="round" />
        </svg>
      );
    case 'dome':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M12 3.5v2" strokeLinecap="round" />
          <path d="M4.5 13a7.5 7.5 0 0 1 15 0" />
          <path d="M3 13h18M5 13v7M19 13v7M9.5 20v-4a2.5 2.5 0 0 1 5 0v4M2.5 20h19" strokeLinecap="round" />
        </svg>
      );
    case 'amphitheatre':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <ellipse cx="12" cy="9" rx="9" ry="4" />
          <path d="M3 9v6c0 2.2 4 4 9 4s9-1.8 9-4V9" />
          <path d="M7.5 15.5v-2.2a1.2 1.2 0 0 1 2.4 0v2.6M14.1 15.9v-2.6a1.2 1.2 0 0 1 2.4 0v2.2" strokeLinecap="round" />
        </svg>
      );
    case 'theatre':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M3 16a9 9 0 0 1 18 0" />
          <path d="M6.5 16a5.5 5.5 0 0 1 11 0" />
          <path d="M10 16a2 2 0 0 1 4 0" />
          <path d="M3 18.5h18" strokeLinecap="round" />
        </svg>
      );
    case 'thermae':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M3.5 16V10a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2v6" />
          <path d="M3 19.5c1.8-1 3.2-1 5 0s3.2 1 5 0 3.2-1 5 0 2.2.8 3 .2" strokeLinecap="round" />
          <path d="M12 8v8" strokeLinecap="round" strokeDasharray="2 2" />
        </svg>
      );
    case 'basilica':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M3 20V11a3 3 0 0 1 6 0v9M9 20V9a3 3 0 0 1 6 0v11M15 20v-9a3 3 0 0 1 6 0v9" />
          <path d="M2.5 20h19M4 5.5h16" strokeLinecap="round" />
        </svg>
      );
    case 'grid-city':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <rect x="3.5" y="3.5" width="17" height="17" rx="1.5" />
          <path d="M12 3.5v17M3.5 12h17" />
          <path d="M7.75 3.5v17M16.25 3.5v17M3.5 7.75h17M3.5 16.25h17" strokeOpacity="0.45" />
        </svg>
      );
    case 'domus':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <rect x="3.5" y="4.5" width="17" height="15" rx="1" />
          <rect x="8.5" y="8.5" width="7" height="7" />
          <path d="M3.5 4.5l5 4M20.5 4.5l-5 4M3.5 19.5l5-4M20.5 19.5l-5-4" strokeOpacity="0.55" />
        </svg>
      );
    case 'pyramid':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M12 3.5L21 19.5H3L12 3.5Z" strokeLinejoin="round" />
          <path d="M12 3.5l3.5 16" strokeOpacity="0.55" />
          <path d="M7.5 12h9" strokeOpacity="0.4" />
        </svg>
      );
    case 'mosque':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M5 20V8h4v12M7 5v3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 12.5h11v7.5H9" />
          <path d="M12 20v-4.2a2.5 2.5 0 0 1 5 0V20" />
          <path d="M11 12.5a3.5 3.5 0 0 1 7 0" />
        </svg>
      );
    case 'cathedral':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M5 20V9l7-5.5L19 9v11" strokeLinejoin="round" />
          <path d="M9 20v-6c0-2.5 3-4.5 3-4.5s3 2 3 4.5v6" />
          <path d="M3 20h18" strokeLinecap="round" />
        </svg>
      );
    case 'fortress':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M4 20V7h3v3h3V7h4v3h3V7h3v13H4Z" strokeLinejoin="round" />
          <path d="M9.5 20v-5a2.5 2.5 0 0 1 5 0v5" />
        </svg>
      );
    case 'lighthouse':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M9 20l1.2-11h3.6L15 20M8 20h8M9.5 9h5V6.5L12 4.5 9.5 6.5V9Z" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M5 7l2 1M19 7l-2 1" strokeLinecap="round" />
        </svg>
      );
    case 'parametric':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M3 17.5C5 10 10 6 15.5 7.5c2.8.8 4.8 3.2 5.5 6.5-3.2 1.2-6 1-9.5 2.2-3.2 1.1-5.8 2-8.5 1.3Z" strokeLinejoin="round" />
          <path d="M6.5 14.5c3-3 7.5-3.8 11.5-2.5" strokeOpacity="0.55" strokeLinecap="round" />
        </svg>
      );
    case 'rock-terrace':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <path d="M3 19.5h18M5 19.5V15h14v4.5M7.5 15v-4h9v4M10 11V7h4v4" strokeLinejoin="round" />
          <path d="M12 4v3" strokeLinecap="round" />
        </svg>
      );
    case 'modern-frame':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden>
          <rect x="3.5" y="5" width="17" height="10" rx="1" />
          <path d="M6.5 15v5M12 15v5M17.5 15v5M3.5 10h17M10.5 5v10" strokeLinecap="round" />
        </svg>
      );
  }
};

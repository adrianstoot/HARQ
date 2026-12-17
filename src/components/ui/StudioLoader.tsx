import React, { useEffect, useState } from 'react';
import type { Language } from '@/types/harq';
import { ARCHITECTURAL_DRAWINGS } from '@/data/architecturalDrawings';

const FLAGSHIP_IDS = new Set([
  'panteon',
  'partenon',
  'coliseo',
  'domus',
  'teatro',
  'termas',
  'santa-sofia',
]);

const LOADING_LABEL: Record<Language, string> = {
  es: 'Iluminando el modelo...',
  en: 'Illuminating model...',
  fr: 'Éclairage du modèle...',
  pt: 'Iluminando o modelo...',
  de: 'Modell wird beleuchtet...',
  ar: 'جارٍ إضاءة النموذج...',
  zh: '正在点亮模型…',
};

/**
 * Architectural hairline loading curtain tailored to each of the 7 full 3D studios.
 * Renders the monument's exact metric cross-section in fine gold linework while the 3D scene warms up.
 */
export const StudioLoader: React.FC<{ workId: string; lang: Language; dark?: boolean }> = ({
  workId,
  lang,
  dark = true,
}) => {
  const [phase, setPhase] = useState<'show' | 'fade' | 'gone'>(() =>
    FLAGSHIP_IDS.has(workId) ? 'show' : 'gone'
  );

  useEffect(() => {
    if (!FLAGSHIP_IDS.has(workId)) {
      setPhase('gone');
      return;
    }
    setPhase('show');
    const t1 = window.setTimeout(() => setPhase('fade'), 950);
    const t2 = window.setTimeout(() => setPhase('gone'), 1380);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [workId]);

  if (phase === 'gone') return null;
  const drawing = ARCHITECTURAL_DRAWINGS[workId];
  if (!drawing) return null;

  return (
    <div
      className={`hq-studio-loader ${phase === 'fade' ? 'is-fading' : ''} ${dark ? 'is-dark' : 'is-light'}`}
      aria-live="polite"
    >
      <div className="hq-loader-inner">
        <div className="hq-loader-blueprint">
          {drawing.calloutTop && <span className="hq-loader-dim-top">{drawing.calloutTop}</span>}
          <svg
            viewBox={`0 0 ${drawing.vbW} ${drawing.vbH}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.05"
            strokeLinecap="round"
            strokeLinejoin="round"
            dangerouslySetInnerHTML={{ __html: drawing.sectionSvg }}
          />
          <span className="hq-loader-dim-side">{`${drawing.heightMeters.toFixed(2).replace('.', ',')} m`}</span>
          {drawing.calloutWidth && <span className="hq-loader-dim-bot">{drawing.calloutWidth}</span>}
        </div>
        <p className="hq-loader-caption">{LOADING_LABEL[lang]}</p>
        <div className="hq-loader-bar">
          <span />
        </div>
      </div>
    </div>
  );
};

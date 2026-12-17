import React from 'react';
import type { BilingualText, Language } from '@/types/harq';
import { t } from '@/data/translations';

export interface StudioInspectableElement {
  id: string;
  code: string;
  name: BilingualText;
  subtitle: BilingualText;
  dimensions: BilingualText;
  material: BilingualText;
  whatIsIt: BilingualText;
  howItWasBuilt: BilingualText;
  structuralRole: BilingualText;
}

interface StudioElementInspectorProps {
  elements: Record<string, StudioInspectableElement>;
  order: readonly string[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  lang: Language;
  extra?: React.ReactNode;
}

export const StudioElementInspector: React.FC<StudioElementInspectorProps> = ({
  elements,
  order,
  selectedId,
  onSelect,
  lang,
  extra,
}) => {
  const es = lang === 'es';
  const active = (selectedId && elements[selectedId]) || elements[order[0]];

  return (
    <div className="hq-s3d-inspector">
      <div className="hq-s3d-el-chips" role="listbox" aria-label={es ? 'Elementos constructivos' : 'Constructive elements'}>
        {order.map((id) => {
          const item = elements[id];
          if (!item) return null;
          const isSel = active?.id === id;
          return (
            <button
              key={id}
              type="button"
              role="option"
              aria-selected={isSel}
              className={`hq-s3d-el-chip ${isSel ? 'is-active' : ''}`}
              onClick={() => onSelect(id)}
            >
              <span>{item.code}</span>
              <em>{t(item.name, lang)}</em>
            </button>
          );
        })}
      </div>

      {active && (
        <article className="hq-s3d-el-card">
          <div className="hq-s3d-el-head">
            <span className="hq-s3d-el-code">{active.code}</span>
            <h4>{t(active.name, lang)}</h4>
            <p className="hq-s3d-el-sub">{t(active.subtitle, lang)}</p>
          </div>

          <dl className="hq-s3d-el-meta">
            <div>
              <dt>{es ? 'Cotas' : 'Dimensions'}</dt>
              <dd>{t(active.dimensions, lang)}</dd>
            </div>
            <div>
              <dt>{es ? 'Material' : 'Material'}</dt>
              <dd>{t(active.material, lang)}</dd>
            </div>
          </dl>

          <div className="hq-s3d-el-section">
            <h5>{es ? 'Qué es' : 'What it is'}</h5>
            <p>{t(active.whatIsIt, lang)}</p>
          </div>

          <div className="hq-s3d-el-section">
            <h5>{es ? 'Cómo se construyó' : 'How it was built'}</h5>
            <p>{t(active.howItWasBuilt, lang)}</p>
          </div>

          <div className="hq-s3d-el-section">
            <h5>{es ? 'Función estructural' : 'Structural role'}</h5>
            <p>{t(active.structuralRole, lang)}</p>
          </div>
        </article>
      )}

      {extra && <div className="hq-s3d-el-extra">{extra}</div>}
    </div>
  );
};

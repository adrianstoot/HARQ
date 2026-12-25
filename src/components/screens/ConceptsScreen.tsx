import React, { useMemo, useState } from 'react';
import { ArrowLeft, Compass, DollarSign, AlertTriangle, Hammer, Clock, Ruler, Layers } from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import {
  BUDGET_MATERIALS,
  CURATED_SCALE_WORKS,
  DOCUMENTED_MATERIAL_ROUTES,
  FAMOUS_ERRORS,
  PATRONAGE_ENTRIES,
  SITE_DIARIES,
} from '@/data/conceptsData';
import './concepts.css';

interface ConceptsScreenProps {
  settings: AppSettings;
  onBack: () => void;
}

type ConceptTab = 'scale' | 'twocenturies' | 'routes' | 'patron' | 'budget' | 'diary' | 'errors';

export const ConceptsScreen: React.FC<ConceptsScreenProps> = ({ settings, onBack }) => {
  const es = settings.lang === 'es';
  const [tab, setTab] = useState<ConceptTab>('scale');
  const [selectedIds, setSelectedIds] = useState<string[]>(['human', 'partenon', 'panteon', 'coliseo']);
  const [splitPct, setSplitPct] = useState(50);
  const [budgetId, setBudgetId] = useState(BUDGET_MATERIALS[1].id);
  const [activeDiaryIdx, setActiveDiaryIdx] = useState(0);

  const scaleWorks = useMemo(
    () => CURATED_SCALE_WORKS.filter((x) => selectedIds.includes(x.id)),
    [selectedIds],
  );
  const maxH = Math.max(...scaleWorks.map((x) => x.heightM), 10);
  const chosenMat = BUDGET_MATERIALS.find((m) => m.id === budgetId) ?? BUDGET_MATERIALS[0];
  const diary = SITE_DIARIES[activeDiaryIdx] ?? SITE_DIARIES[0];

  const tabs: { id: ConceptTab; label: string; icon: React.ReactNode }[] = [
    { id: 'scale', label: es ? 'Comparador de Escala' : 'Scale Comparator', icon: <Ruler size={12} /> },
    { id: 'twocenturies', label: es ? 'Mismo Lugar, Dos Siglos' : 'Two Centuries', icon: <Layers size={12} /> },
    { id: 'routes', label: es ? 'Ruta del Material' : 'Material Routes', icon: <Compass size={12} /> },
    { id: 'patron', label: es ? 'Quién lo Pagó' : 'Who Paid', icon: <DollarSign size={12} /> },
    { id: 'budget', label: es ? 'Reconstruye con Presupuesto' : 'Rebuild Budget', icon: <Hammer size={12} /> },
    { id: 'diary', label: es ? 'Diario de Obra' : 'Site Diary', icon: <Clock size={12} /> },
    { id: 'errors', label: es ? 'Errores Famosos' : 'Famous Errors', icon: <AlertTriangle size={12} /> },
  ];

  return (
    <div className="hq-con-shell" data-harq-concepts-screen>
      <header className="hq-con-top">
        <div className="flex items-center gap-3">
          <button type="button" className="hq-con-btn" onClick={onBack}>
            <ArrowLeft size={12} /> {es ? 'Volver' : 'Back'}
          </button>
          <div>
            <div className="hq-con-kicker">HARQ · {es ? 'LABORATORIO DE CONCEPTOS' : 'ARCHITECTURAL CONCEPTS LAB'}</div>
            <h1 className="hq-con-h1">{es ? '7 Conceptos Interactivos' : '7 Interactive Concepts'}</h1>
          </div>
        </div>

        <nav className="hq-con-tabs">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              data-concept-tab={t.id}
              onClick={() => setTab(t.id)}
              className={`hq-con-btn ${tab === t.id ? 'is-active' : ''}`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="hq-con-body">
        {tab === 'scale' && (
          <section className="hq-con-panel">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-xs text-slate-300/85 m-0">
                {es
                  ? 'Alturas documentadas alineadas sobre la misma cota base (incluyendo escala humana de 1,75 m).'
                  : 'Documented heights aligned on one datum line (including 1.75 m human reference).'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CURATED_SCALE_WORKS.map((item) => {
                  const on = selectedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`hq-con-btn ${on ? 'is-active' : ''}`}
                      onClick={() =>
                        setSelectedIds((cur) =>
                          cur.includes(item.id)
                            ? cur.length > 2 ? cur.filter((id) => id !== item.id) : cur
                            : [...cur, item.id],
                        )
                      }
                    >
                      {es ? item.labelEs : item.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="hq-con-scale-stage">
              {scaleWorks.map((item) => {
                const hPct = Math.max(4, (item.heightM / maxH) * 100);
                return (
                  <div key={item.id} className="hq-con-scale-col">
                    <div className="hq-con-scale-val">{item.heightM.toFixed(item.heightM < 5 ? 2 : 0)} m</div>
                    <div className="hq-con-scale-track">
                      <div className={`hq-con-scale-bar ${item.id === 'human' ? 'is-human' : ''}`} style={{ height: `${hPct}%` }}>
                        {item.image && <img src={item.image} alt="" />}
                      </div>
                    </div>
                    <strong className="hq-con-scale-name">{es ? item.labelEs : item.labelEn}</strong>
                    <small className="hq-con-scale-yr">{item.year}</small>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {tab === 'twocenturies' && (
          <section className="hq-con-panel">
            <div className="hq-con-kicker mb-2">ROMAN PINCIO / PALACIO / ESTADO · {es ? 'DESLIZADOR ANTES / DESPUÉS' : 'BEFORE / AFTER SLIDER'}</div>
            <div className="hq-con-compare">
              <img src="assets/loading/usa.jpg" alt={es ? 'Obra histórica en construcción' : 'Historical construction'} className="hq-con-cmp-img" />
              <div className="hq-con-cmp-overlay" style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}>
                <img src="assets/works/empire-state.jpg" alt={es ? 'Ciudad moderna' : 'Modern city'} className="hq-con-cmp-img" />
              </div>
              <div className="hq-con-cmp-divider" style={{ left: `${splitPct}%` }} />
              <input
                type="range"
                min={5}
                max={95}
                value={splitPct}
                onChange={(e) => setSplitPct(Number(e.target.value))}
                className="hq-con-cmp-range"
                aria-label="Before/after slider"
              />
              <span className="hq-con-cmp-badge is-l">1860s · {es ? 'Construcción histórica' : 'Historical build'}</span>
              <span className="hq-con-cmp-badge is-r">2026 · {es ? 'Referencia contemporánea' : 'Contemporary reference'}</span>
            </div>
            <p className="text-[11px] text-slate-300/75 mt-2">
              {es
                ? 'Ejemplo comparativo de lámina constructiva histórica frente a fotografía actual del catálogo HARQ.'
                : 'Illustrative historical plate vs. contemporary photograph from the local HARQ archive.'}
            </p>
          </section>
        )}

        {tab === 'routes' && (
          <div className="hq-con-grid">
            {DOCUMENTED_MATERIAL_ROUTES.map((r) => (
              <article key={r.id} className="hq-con-card">
                <div className="hq-con-kicker">{es ? r.materialEs : r.materialEn} · ~{r.distanceKm} km</div>
                <h3>{r.workTitle}</h3>
                <div className="font-mono text-[10px] text-[#8ccaff]">{r.origin.name} → {r.dest.name}</div>
                <p>{r.noteEs}</p>
                <small>{r.sourceEs}</small>
              </article>
            ))}
          </div>
        )}

        {tab === 'patron' && (
          <div className="hq-con-grid">
            {PATRONAGE_ENTRIES.map((p) => (
              <article key={p.workId} className="hq-con-card">
                <div className="hq-con-kicker">{p.category.toUpperCase()}</div>
                <h3>{p.titleEs}</h3>
                <div className="font-mono text-[10.5px] text-[#f4d48c]">{p.patronEs}</div>
                <p>{p.noteEs}</p>
                <small>{p.sourceEs}</small>
              </article>
            ))}
          </div>
        )}

        {tab === 'budget' && (
          <section className="hq-con-panel space-y-4">
            <div className="hq-con-kicker">
              {es ? 'SIMULADOR ORIENTATIVO (ESTIMACIÓN DIDÁCTICA, NO PRESUPUESTO REAL)' : 'ESTIMATE ONLY — DIDACTIC RESTORATION SIMULATOR'}
            </div>
            <div className="flex flex-wrap gap-2">
              {BUDGET_MATERIALS.map((m) => (
                <button key={m.id} type="button" onClick={() => setBudgetId(m.id)} className={`hq-con-btn ${budgetId === m.id ? 'is-active' : ''}`}>
                  {m.labelEs}
                </button>
              ))}
            </div>
            <div className="hq-con-grid">
              <div className="hq-con-card">
                <div className="hq-con-kicker">{es ? 'COSTE ESTIMADO' : 'ESTIMATED COST'}</div>
                <h3>~{chosenMat.costK}k €</h3>
                <small>{es ? 'Estimación pedagógica orientativa' : 'Educational estimate'}</small>
              </div>
              <div className="hq-con-card">
                <div className="hq-con-kicker">{es ? 'PLAZO ESTIMADO' : 'TIMELINE'}</div>
                <h3>~{chosenMat.months} {es ? 'meses' : 'months'}</h3>
                <small>{chosenMat.durability}</small>
              </div>
              <div className="hq-con-card">
                <div className="hq-con-kicker">{es ? 'CONSECUENCIA' : 'IMPACT'}</div>
                <p>{chosenMat.impactEs}</p>
              </div>
            </div>
          </section>
        )}

        {tab === 'diary' && (
          <section className="hq-con-panel space-y-3">
            <div className="flex gap-2">
              {SITE_DIARIES.map((d, i) => (
                <button key={d.id} type="button" onClick={() => setActiveDiaryIdx(i)} className={`hq-con-btn ${activeDiaryIdx === i ? 'is-active' : ''}`}>
                  {d.workTitle.split('(')[0].trim()}
                </button>
              ))}
            </div>
            <h2 className="font-serif text-[22px] text-[#fff6df] m-0">{diary.workTitle} · {diary.span}</h2>
            <div className="hq-con-grid">
              {diary.phases.map((ph) => (
                <div key={ph.step} className="hq-con-card">
                  <div className="hq-con-kicker">FASE {ph.step} · {ph.year}</div>
                  <p>{ph.text}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'errors' && (
          <div className="hq-con-grid">
            {FAMOUS_ERRORS.map((er) => (
              <article key={er.id} className="hq-con-card">
                <div className="hq-con-kicker">{er.location}</div>
                <h3>{er.titleEs}</h3>
                <p><strong>{es ? 'Causa:' : 'Cause:'}</strong> {er.causeEs}</p>
                <p style={{ color: '#9bf4cf' }}><strong>{es ? 'Lección:' : 'Lesson:'}</strong> {er.lessonEs}</p>
                <small>{er.sourceEs}</small>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

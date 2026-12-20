import React, { useState } from 'react';
import {
  Atom, BookOpen, CheckCircle2, Flame, Layers, ShieldCheck, Sparkles, Wrench,
} from 'lucide-react';
import {
  CONCRETE_DESIGNATION_PARTS,
  CONCRETE_HISTORY_TIMELINE,
  CONCRETE_SPECIAL_TYPES,
  ELU_ELS_SUMMARY_CARDS,
  QUALITY_DOCUMENTS_MATRIX,
  STEEL_US_TABLE,
} from '@/data/concreteSteelData';

interface ConcreteCompendiumProps {
  onJumpTo3D: (mode: 'manufacturing' | 'details' | 'tests', targetId?: string) => void;
}

type CompendiumSection = 'esencia' | 'designacion' | 'tipos' | 'acero' | 'calculo';

export const ConcreteCompendium: React.FC<ConcreteCompendiumProps> = ({ onJumpTo3D }) => {
  const [section, setSection] = useState<CompendiumSection>('esencia');
  const [selTipo, setSelTipo] = useState('HA');
  const [selRes, setSelRes] = useState('30');
  const [selCons, setSelCons] = useState('B');
  const [selTam, setSelTam] = useState('20');
  const [selAmb, setSelAmb] = useState('XC2');

  const tipoObj = CONCRETE_DESIGNATION_PARTS.tipos.find((x) => x.code === selTipo) ?? CONCRETE_DESIGNATION_PARTS.tipos[1];
  const resObj = CONCRETE_DESIGNATION_PARTS.resistencias.find((x) => x.code === selRes) ?? CONCRETE_DESIGNATION_PARTS.resistencias[2];
  const consObj = CONCRETE_DESIGNATION_PARTS.consistencias.find((x) => x.code === selCons) ?? CONCRETE_DESIGNATION_PARTS.consistencias[2];
  const tamObj = CONCRETE_DESIGNATION_PARTS.tamanos.find((x) => x.code === selTam) ?? CONCRETE_DESIGNATION_PARTS.tamanos[2];
  const ambObj = CONCRETE_DESIGNATION_PARTS.ambientes.find((x) => x.code === selAmb) ?? CONCRETE_DESIGNATION_PARTS.ambientes[2];

  const tabs: { id: CompendiumSection; label: string; icon: React.ReactNode }[] = [
    { id: 'esencia', label: 'Qué es · Historia y Microestructura', icon: <Atom size={14} /> },
    { id: 'designacion', label: 'Designación CE y Exposición X0–XM3', icon: <ShieldCheck size={14} /> },
    { id: 'tipos', label: 'Tipos y Hormigones Especiales', icon: <Layers size={14} /> },
    { id: 'acero', label: 'Acero Pasivo y Tabla Us', icon: <Wrench size={14} /> },
    { id: 'calculo', label: 'Cálculo ELU/ELS y Control de Calidad', icon: <BookOpen size={14} /> },
  ];

  return (
    <div className="hq-cs-compendium">
      <div className="hq-cs-comp-hero">
        <div>
          <span className="hq-cs-kicker">
            <Sparkles size={12} /> COMPENDIO CIENTÍFICO · CÓDIGO ESTRUCTURAL (RD 470/2021) + ETSA/ETSIE
          </span>
          <h2>Ciencia y Tecnología del Hormigón y del Acero</h2>
          <p>
            Síntesis técnica depurada de 75 fuentes procesadas (Código Estructural, CTE, LOE, Materiales II–III y Construcción III–V),
            con equivalencias automáticas desde EHE-08 y salto directo a modelos y ensayos 3D.
          </p>
        </div>
        <div className="hq-cs-comp-actions">
          <button className="hq-cs-cta" onClick={() => onJumpTo3D('manufacturing', 'fab-dosificacion')}>
            Ver Fabricación en 3D
          </button>
          <button className="hq-cs-cta is-ghost" onClick={() => onJumpTo3D('tests', 'test-abrams')}>
            Abrir Laboratorio de Ensayos
          </button>
        </div>
      </div>

      <div className="hq-cs-comp-tabs" role="tablist">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            role="tab"
            aria-selected={section === tb.id}
            className={`hq-cs-comp-tab ${section === tb.id ? 'is-active' : ''}`}
            onClick={() => setSection(tb.id)}
          >
            {tb.icon}
            <span>{tb.label}</span>
          </button>
        ))}
      </div>

      {/* ─── SECTION 1: QUÉ ES, COMPOSICIÓN E HISTORIA ─── */}
      {section === 'esencia' && (
        <div className="hq-cs-comp-grid">
          <article className="hq-cs-card is-wide">
            <div className="hq-cs-card-head">
              <span className="hq-cs-tag">NATURALEZA COMPUESTA</span>
              <button className="hq-cs-mini-link" onClick={() => onJumpTo3D('details', 'det-microestructura')}>
                Inspeccionar corte 3D →
              </button>
            </div>
            <h3>¿Qué es técnicamente el Hormigón?</h3>
            <p>
              Es una <strong>piedra artificial multifásica</strong> obtenida al mezclar un conglomerante hidráulico (cemento Portland),
              agua, áridos naturales o reciclados (arena 0–4 mm y grava 4–20/32 mm) y, en su caso, adiciones y aditivos químicos.
              Resiste excelentemente la <strong>compresión</strong> (25–100 MPa), mientras que su baja resistencia a tracción (~10 % de la compresión)
              se resuelve trabajando en simbiosis con barras corrugadas de <strong>acero pasivo</strong> (mismo coeficiente de dilatación térmica α ≈ 10⁻⁵ °C⁻¹
              y protección alcalina pH ≈ 13).
            </p>
            <div className="hq-cs-mix-bar" aria-label="Proporción volumétrica típica del hormigón">
              <div style={{ width: '43%', background: '#64748b' }}><span>Grava 43 %</span></div>
              <div style={{ width: '27%', background: '#b59c72' }}><span>Arena 27 %</span></div>
              <div style={{ width: '13%', background: '#d4af6a' }}><span>Cem. 13 %</span></div>
              <div style={{ width: '15%', background: '#38bdf8' }}><span>Agua 15 %</span></div>
              <div style={{ width: '2%', background: '#f43f5e' }} title="Aire ocluido 1-2%" />
            </div>
            <div className="hq-cs-four-cols">
              <div className="hq-cs-subbox">
                <strong>Cemento Portland</strong>
                <span>Clínker (C₃S, C₂S, C₃A, C₄AF) + yeso regulador. Al hidratarse crea gel C-S-H (resistencia) y Ca(OH)₂ (pasivación del acero).</span>
              </div>
              <div className="hq-cs-subbox">
                <strong>Agua de Amasado</strong>
                <span>Potable, pH ≥ 5, sulfatos ≤ 1 g/L, cloruros ≤ 1 g/L en HA. La relación a/c gobierna simultáneamente porosidad, resistencia y durabilidad.</span>
              </div>
              <div className="hq-cs-subbox">
                <strong>Áridos (Arena + Grava)</strong>
                <span>Esqueleto resistente (~70 % del volumen). Su granulometría continua (Fuller/Bolomey) minimiza huecos y consumo de pasta.</span>
              </div>
              <div className="hq-cs-subbox">
                <strong>Aditivos (Sika ViscoCrete)</strong>
                <span>Superplastificantes policarboxilato (≤ 5 % peso cemento): dispersan partículas, reducen agua hasta 30 % y permiten consistencias fluidas sin perder resistencia.</span>
              </div>
            </div>
          </article>

          <article className="hq-cs-card is-wide">
            <div className="hq-cs-card-head">
              <span className="hq-cs-tag">EVOLUCIÓN HISTÓRICA · UNIDAD 1.1</span>
              <span className="hq-cs-muted-tag">1756 — 2026</span>
            </div>
            <h3>Del Cemento Romano al Código Estructural</h3>
            <div className="hq-cs-timeline">
              {CONCRETE_HISTORY_TIMELINE.map((ev) => (
                <div key={ev.year} className="hq-cs-tl-item">
                  <span className="hq-cs-tl-year">{ev.year}</span>
                  <strong>{ev.milestone}</strong>
                  <p>{ev.detail}</p>
                </div>
              ))}
            </div>
          </article>
        </div>
      )}

      {/* ─── SECTION 2: DECODIFICADOR INTERACTIVO DE DESIGNACIÓN Y AMBIENTES ─── */}
      {section === 'designacion' && (
        <div className="hq-cs-comp-grid">
          <article className="hq-cs-card is-wide">
            <div className="hq-cs-card-head">
              <span className="hq-cs-tag">DECODIFICADOR INTERACTIVO · CÓDIGO ESTRUCTURAL ART. 33</span>
              <span className="hq-cs-muted-tag">Formato oficial T – R / C / TM / A</span>
            </div>
            <div className="hq-cs-code-banner">
              <span className="hq-cs-code-seg is-gold">{selTipo}</span>
              <span className="hq-cs-code-sep">-</span>
              <span className="hq-cs-code-seg is-cyan">{selRes}</span>
              <span className="hq-cs-code-sep">/</span>
              <span className="hq-cs-code-seg is-emerald">{selCons}</span>
              <span className="hq-cs-code-sep">/</span>
              <span className="hq-cs-code-seg is-amber">{selTam}</span>
              <span className="hq-cs-code-sep">/</span>
              <span className="hq-cs-code-seg is-rose">{selAmb}</span>
            </div>
            <div className="hq-cs-decoder-controls">
              <div>
                <label>T · Tipo</label>
                <div className="hq-cs-chip-row">
                  {CONCRETE_DESIGNATION_PARTS.tipos.map((x) => (
                    <button key={x.code} className={selTipo === x.code ? 'is-on' : ''} onClick={() => setSelTipo(x.code)}>{x.code}</button>
                  ))}
                </div>
                <small>{tipoObj.name}: {tipoObj.desc}</small>
              </div>
              <div>
                <label>R · Resistencia f_ck (MPa)</label>
                <div className="hq-cs-chip-row">
                  {CONCRETE_DESIGNATION_PARTS.resistencias.map((x) => (
                    <button key={x.code} className={selRes === x.code ? 'is-on' : ''} onClick={() => setSelRes(x.code)}>{x.code}</button>
                  ))}
                </div>
                <small>{resObj.desc}</small>
              </div>
              <div>
                <label>C · Consistencia (Abrams)</label>
                <div className="hq-cs-chip-row">
                  {CONCRETE_DESIGNATION_PARTS.consistencias.map((x) => (
                    <button key={x.code} className={selCons === x.code ? 'is-on' : ''} onClick={() => setSelCons(x.code)}>{x.code}</button>
                  ))}
                </div>
                <small>{consObj.desc}</small>
              </div>
              <div>
                <label>TM · Tamaño Máx. Árido (mm)</label>
                <div className="hq-cs-chip-row">
                  {CONCRETE_DESIGNATION_PARTS.tamanos.map((x) => (
                    <button key={x.code} className={selTam === x.code ? 'is-on' : ''} onClick={() => setSelTam(x.code)}>{x.code}</button>
                  ))}
                </div>
                <small>{tamObj.desc}</small>
              </div>
              <div className="is-full">
                <label>A · Clase de Exposición Ambiental (CE 2021 ↔ EHE-08)</label>
                <div className="hq-cs-chip-row">
                  {CONCRETE_DESIGNATION_PARTS.ambientes.map((x) => (
                    <button key={x.code} className={selAmb === x.code ? 'is-on' : ''} onClick={() => setSelAmb(x.code)}>
                      {x.code} <em>({x.ehe})</em>
                    </button>
                  ))}
                </div>
                <div className="hq-cs-amb-box">
                  <strong>{ambObj.code}</strong> (antes EHE-08: <code>{ambObj.ehe}</code>) — {ambObj.desc}
                  <span>a/c máx.: <b>{ambObj.acMax}</b> · Cemento mín.: <b>{ambObj.cemMin}</b> · Recubrimiento c_min: <b>{ambObj.cMin}</b></span>
                </div>
              </div>
            </div>
          </article>
        </div>
      )}

      {/* ─── SECTION 3: TIPOS Y HORMIGONES ESPECIALES ─── */}
      {section === 'tipos' && (
        <div className="hq-cs-comp-grid">
          {CONCRETE_SPECIAL_TYPES.map((sp) => (
            <article key={sp.name} className="hq-cs-card">
              <div className="hq-cs-card-head">
                <span className="hq-cs-tag">{sp.tag}</span>
              </div>
              <h3>{sp.name}</h3>
              <p>{sp.props}</p>
            </article>
          ))}
        </div>
      )}

      {/* ─── SECTION 4: ACERO PASIVO, CORRUGAS Y TABLA Us ─── */}
      {section === 'acero' && (
        <div className="hq-cs-comp-grid">
          <article className="hq-cs-card">
            <div className="hq-cs-card-head">
              <span className="hq-cs-tag">ARMADURAS PASIVAS · CE ART. 34 Y L4</span>
              <button className="hq-cs-mini-link" onClick={() => onJumpTo3D('details', 'det-armaduras-solape')}>
                Ver corrugas 3D →
              </button>
            </div>
            <h3>Aceros Soldables S vs. Ductilidad Especial SD</h3>
            <ul className="hq-cs-list">
              <li><strong>B 400 S / B 500 S:</strong> Soldables estándar (2 familias de corrugas distintas). f_s/f_y ≥ 1,05 · ε_max ≥ 5 %.</li>
              <li><strong>B 400 SD / B 500 SD:</strong> Ductilidad especial sísmica (2 familias de corrugas iguales). f_s/f_y ≥ 1,15 · ε_max ≥ 7,5 %.</li>
              <li><strong>Módulo elástico:</strong> E_s = 200.000 MPa · Coeficiente seguridad γ_s = 1,15.</li>
              <li><strong>Tope en compresión:</strong> f_yc,d ≤ 400 MPa (en pilares y zapatas rígidas el B500 se limita a 400 MPa).</li>
              <li><strong>Ensayos mecánicos:</strong> Tracción (ISO 6892-1), Doblado-Desdoblado, Resiliencia Charpy (K_V), Dureza (Brinell/Rockwell/Vickers) y Fatiga.</li>
            </ul>
          </article>

          <article className="hq-cs-card">
            <div className="hq-cs-card-head">
              <span className="hq-cs-tag">CAPACIDAD MECÁNICA Us = As · fyd (kN / 1 BARRA)</span>
              <button className="hq-cs-mini-link" onClick={() => onJumpTo3D('tests', 'test-acero')}>
                Ensayar acero 3D →
              </button>
            </div>
            <div className="hq-cs-table-wrap">
              <table className="hq-cs-table">
                <thead>
                  <tr>
                    <th>Ø (mm)</th>
                    <th>Área (mm²)</th>
                    <th>B400 (347,8)</th>
                    <th>B500 tracc. (434,8)</th>
                    <th>B500 compr. (400)</th>
                  </tr>
                </thead>
                <tbody>
                  {STEEL_US_TABLE.map((r) => (
                    <tr key={r.phi}>
                      <td><strong>Ø {r.phi}</strong></td>
                      <td>{r.areaMm2.toFixed(1)}</td>
                      <td>{r.b400.toFixed(1)} kN</td>
                      <td className="is-cyan">{r.b500t.toFixed(1)} kN</td>
                      <td className="is-gold">{r.b500c.toFixed(1)} kN</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </div>
      )}

      {/* ─── SECTION 5: CÁLCULO ELU/ELS Y CONTROL DE CALIDAD ─── */}
      {section === 'calculo' && (
        <div className="hq-cs-comp-grid">
          {ELU_ELS_SUMMARY_CARDS.map((card) => (
            <article key={card.code} className="hq-cs-card">
              <div className="hq-cs-card-head">
                <span className="hq-cs-tag">{card.code}</span>
              </div>
              <h3>{card.title}</h3>
              <div className="hq-cs-formula-pill">{card.formula}</div>
              <p>{card.notes}</p>
            </article>
          ))}

          <article className="hq-cs-card is-wide">
            <div className="hq-cs-card-head">
              <span className="hq-cs-tag">GESTIÓN DE CALIDAD EN OBRA · CTE ANEJO I + LOE</span>
              <span className="hq-cs-muted-tag"><CheckCircle2 size={12} /> Esquema Comparativo Oficial</span>
            </div>
            <h3>Plan de Calidad vs. Plan de Control de Calidad vs. Programación de CC</h3>
            <div className="hq-cs-table-wrap">
              <table className="hq-cs-table">
                <thead>
                  <tr>
                    <th>Criterio</th>
                    <th>Plan de Calidad</th>
                    <th>Plan de Control de Calidad (PCC)</th>
                    <th>Programación de Control de Calidad</th>
                  </tr>
                </thead>
                <tbody>
                  {QUALITY_DOCUMENTS_MATRIX.map((row) => (
                    <tr key={row.field}>
                      <td><strong>{row.field}</strong></td>
                      <td>{row.planCalidad}</td>
                      <td>{row.planCC}</td>
                      <td>{row.progCC}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="hq-cs-next-banner">
              <Flame size={15} />
              <span>
                <strong>Preparado para Bloque B:</strong> todas estas ecuaciones y tablas normativas están ya estructuradas para activar las calculadoras interactivas en tiempo real (Dosificación, Durabilidad, E.L.U. y Lotes de Control) y su integración con el Quizz.
              </span>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};

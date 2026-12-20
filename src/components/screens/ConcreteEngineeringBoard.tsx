import React, { useMemo, useState } from 'react';
import {
  AlertTriangle, ArrowRight, Calculator, CheckCircle2, ChevronLeft, ChevronRight,
  ClipboardCheck, Layers, Ruler, ShieldCheck, Sliders, Sparkles,
} from 'lucide-react';
import {
  CE_EXPOSURE_LIMITS,
  QUALITY_DOCS_MATRIX,
  solveBeamFlexure,
  solveBeamShear,
  solveColumnBuckling,
  solveConcreteDosage,
  solveIsolatedFooting,
  solveQualityControl,
  type AggregateShape,
  type CementClass,
  type ConsistencyCode,
  type DosageInput,
  type DosageResult,
  type ExposureClassCE,
  type QualityModalityCE,
} from '@/data/concreteCalculators';

import { ConcreteCalcTutor } from './ConcreteCalcTutor';
import { ConcreteTypesVerticalDial } from './ConcreteTypesVerticalDial';

type BoardSubTab = 'tutor' | 'dosage' | 'elu' | 'quality' | 'types';
type EluModule = 'flexure' | 'shear' | 'column' | 'footing';

interface ConcreteEngineeringBoardProps {
  dark: boolean;
  section?: 'calculo' | 'calidad';
  onSyncDosageToLab: (res: DosageResult, input: DosageInput) => void;
}

const EXPOSURE_KEYS = Object.keys(CE_EXPOSURE_LIMITS) as ExposureClassCE[];

/* ─────────────────── SVG ENGINEERING SCHEMATICS ─────────────────── */

const BolomeyChartSvg: React.FC<{ res: DosageResult; aggCount: 2 | 3 }> = ({ res, aggCount }) => {
  const pts = res.sieveCurve;
  const sx = (idx: number) => 36 + (idx / (pts.length - 1)) * 412;
  const sy = (pct: number) => 172 - (pct / 100) * 144;

  const mkPath = (pick: (p: typeof pts[number]) => number) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(i).toFixed(1)} ${sy(pick(p)).toFixed(1)}`).join(' ');

  return (
    <div className="hq-eb-svg-card">
      <div className="hq-eb-svg-head">
        <span>Curva Granulométrica · Parábola de Bolomey (a = {res.bolomeyParamA}) vs. Mezcla {aggCount} Áridos</span>
        <b>UNE-EN 933-1 · Ajuste óptimo</b>
      </div>
      <svg viewBox="0 0 470 202" className="hq-eng-svg">
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line x1="36" y1={sy(v)} x2="448" y2={sy(v)} stroke="currentColor" strokeOpacity="0.11" strokeDasharray="3 3" />
            <text x="30" y={sy(v) + 3} fontSize="8.5" textAnchor="end" fill="currentColor" fillOpacity="0.6">{v}%</text>
          </g>
        ))}
        {pts.map((p, i) => (
          <g key={p.sieveMm}>
            <line x1={sx(i)} y1="28" x2={sx(i)} y2="172" stroke="currentColor" strokeOpacity="0.06" />
            <text x={sx(i)} y="187" fontSize="8" textAnchor="middle" fill="currentColor" fillOpacity="0.65">{p.label}</text>
          </g>
        ))}
        <path d={mkPath((p) => p.sandPassing)} fill="none" stroke="#eab308" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 3" />
        {aggCount === 3 && (
          <path d={mkPath((p) => p.midPassing ?? 0)} fill="none" stroke="#a855f7" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="4 3" />
        )}
        <path d={mkPath((p) => p.coarsePassing)} fill="none" stroke="#94a3b8" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 3" />
        <path d={mkPath((p) => p.bolomeyIdeal)} fill="none" stroke="#d4af6a" strokeWidth="2.3" strokeDasharray="6 3" />
        <path d={mkPath((p) => p.mixPassing)} fill="none" stroke="#38bdf8" strokeWidth="2.8" />
        {pts.map((p, i) => (
          <circle key={p.sieveMm} cx={sx(i)} cy={sy(p.mixPassing)} r="3.1" fill="#38bdf8" stroke="#0c0f15" strokeWidth="1.2" />
        ))}
        <text x="242" y="199" fontSize="8" textAnchor="middle" fill="currentColor" fillOpacity="0.5">Tamices UNE (mm) · Dorado = Ideal Bolomey · Azul = Mezcla resultante</text>
      </svg>
    </div>
  );
};

const BeamFlexureSvg: React.FC<{ bCm: number; hCm: number; xCm: number; asComp: number; proposed: string }> = ({
  bCm, hCm, xCm, asComp, proposed,
}) => {
  const bx = 42;
  const by = 22;
  const bw = 96;
  const bh = 144;
  const xPx = Math.min(bh * 0.72, (xCm / hCm) * bh);
  const blockH = xPx * 0.8;

  return (
    <svg viewBox="0 0 430 194" className="hq-eng-svg">
      {/* Concrete Cross Section */}
      <rect x={bx} y={by} width={bw} height={bh} rx="3" fill="#475569" fillOpacity="0.28" stroke="#94a3b8" strokeWidth="1.6" />
      {/* Compression block */}
      <rect x={bx} y={by} width={bw} height={blockH} fill="#f43f5e" fillOpacity="0.22" />
      {/* Stirrup */}
      <rect x={bx + 10} y={by + 10} width={bw - 20} height={bh - 20} rx="4" fill="none" stroke="#d4af6a" strokeWidth="1.5" />
      {/* Neutral axis line */}
      <line x1={bx - 12} y1={by + xPx} x2={395} y2={by + xPx} stroke="#38bdf8" strokeWidth="1.1" strokeDasharray="4 3" />
      <text x={bx - 16} y={by + xPx + 3} fontSize="8.5" textAnchor="end" fill="#38bdf8">x={xCm}cm</text>
      {/* Top bars */}
      {[bx + 20, bx + bw - 20].map((cx) => (
        <circle key={cx} cx={cx} cy={by + 18} r={asComp > 0 ? 5.2 : 3.4} fill={asComp > 0 ? '#f43f5e' : '#94a3b8'} />
      ))}
      {/* Tension bottom bars */}
      {[bx + 20, bx + bw / 2, bx + bw - 20].map((cx) => (
        <circle key={cx} cx={cx} cy={by + bh - 18} r="5.5" fill="#38bdf8" stroke="#0c0f14" strokeWidth="1" />
      ))}
      <text x={bx + bw / 2} y={by - 6} fontSize="9.5" textAnchor="middle" fill="currentColor">b = {bCm} cm</text>
      <text x={bx + bw / 2} y={by + bh + 16} fontSize="9" textAnchor="middle" fill="#38bdf8" fontWeight="700">{proposed}</text>

      {/* Strain diagram (ε) */}
      <line x1="210" y1={by} x2="210" y2={by + bh} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
      <polygon points={`210,${by} 175,${by} 210,${by + xPx}`} fill="#f43f5e" fillOpacity="0.3" stroke="#f43f5e" strokeWidth="1.4" />
      <polygon points={`210,${by + xPx} 265,${by + bh - 18} 210,${by + bh - 18}`} fill="#38bdf8" fillOpacity="0.28" stroke="#38bdf8" strokeWidth="1.4" />
      <text x="192" y={by - 6} fontSize="8.5" textAnchor="middle" fill="#f43f5e">ε_cu=3,5‰</text>
      <text x="242" y={by + bh + 14} fontSize="8.5" textAnchor="middle" fill="#38bdf8">ε_s ≥ ε_yd</text>

      {/* Stress block (CE Anejo 19 rectangular block 0.8x) */}
      <line x1="316" y1={by} x2="316" y2={by + bh} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
      <rect x="316" y={by} width="54" height={blockH} fill="#f43f5e" fillOpacity="0.38" stroke="#f43f5e" strokeWidth="1.4" />
      <text x="343" y={by + blockH / 2 + 3} fontSize="8.5" textAnchor="middle" fill="#fff">f_cd</text>
      <line x1="316" y1={by + bh - 18} x2="386" y2={by + bh - 18} stroke="#38bdf8" strokeWidth="2.8" />
      <polygon points={`386,${by + bh - 18} 376,${by + bh - 23} 376,${by + bh - 13}`} fill="#38bdf8" />
      <text x="352" y={by + bh - 4} fontSize="8.5" textAnchor="middle" fill="#38bdf8">T_s = A_s·f_yd</text>
    </svg>
  );
};

const FootingDiagramSvg: React.FC<{ sideM: number; hCm: number; colCm: number; rigid: boolean }> = ({
  sideM, hCm, colCm, rigid,
}) => (
  <svg viewBox="0 0 430 185" className="hq-eng-svg">
    {/* Soil horizon */}
    <rect x="20" y="136" width="390" height="36" fill="#785e42" fillOpacity="0.22" />
    <line x1="20" y1="136" x2="410" y2="136" stroke="#d4af6a" strokeOpacity="0.5" strokeWidth="1.5" />
    {/* Lean concrete HL-150 */}
    <rect x="78" y="127" width="274" height="9" fill="#64748b" fillOpacity="0.55" />
    {/* Footing block */}
    <rect x="86" y="74" width="258" height="53" fill="#94a3b8" fillOpacity="0.26" stroke="#cbd5e1" strokeWidth="1.6" />
    {/* Column stub */}
    <rect x="190" y="16" width="50" height="58" fill="#94a3b8" fillOpacity="0.34" stroke="#cbd5e1" strokeWidth="1.6" />
    {/* Compression struts (bielas) */}
    <line x1="203" y1="54" x2="108" y2="117" stroke="#f43f5e" strokeWidth="2.2" strokeDasharray="5 3" />
    <line x1="227" y1="54" x2="322" y2="117" stroke="#f43f5e" strokeWidth="2.2" strokeDasharray="5 3" />
    {/* Bottom tension tie (parrilla) */}
    <line x1="94" y1="118" x2="336" y2="118" stroke="#38bdf8" strokeWidth="3" />
    <line x1="94" y1="104" x2="94" y2="118" stroke="#38bdf8" strokeWidth="3" />
    <line x1="336" y1="104" x2="336" y2="118" stroke="#38bdf8" strokeWidth="3" />
    {/* Upward soil reaction arrows */}
    {[106, 150, 194, 236, 280, 324].map((x) => (
      <g key={x}>
        <line x1={x} y1="164" x2={x} y2="140" stroke="#4ade80" strokeWidth="1.5" />
        <polygon points={`${x},138 ${x - 4},146 ${x + 4},146`} fill="#4ade80" />
      </g>
    ))}
    <text x="215" y="12" fontSize="9.5" textAnchor="middle" fill="#f43f5e" fontWeight="700">Pilar {colCm}×{colCm} cm ↓ N_d</text>
    <text x="356" y="104" fontSize="9" fill="#d4af6a">h={hCm}cm</text>
    <text x="215" y="179" fontSize="9.5" textAnchor="middle" fill="#4ade80">Zapata {sideM.toFixed(2)} × {sideM.toFixed(2)} m · {rigid ? 'Bielas y Tirantes (Rígida)' : 'Flexión (Flexible)'}</text>
  </svg>
);

export const ConcreteEngineeringBoard: React.FC<ConcreteEngineeringBoardProps> = ({
  dark,
  section = 'calculo',
  onSyncDosageToLab,
}) => {
  const [subTab, setSubTab] = useState<BoardSubTab>(section === 'calidad' ? 'quality' : 'tutor');
  React.useEffect(() => {
    setSubTab(section === 'calidad' ? 'quality' : 'tutor');
  }, [section]);
  const [eluMod, setEluMod] = useState<EluModule>('flexure');
  const [petOpen, setPetOpen] = useState(false);
  const [syncedFlash, setSyncedFlash] = useState(false);

  // 1. Dosage State (default: classic Spanish building column/slab HA-30/B/20/XC2 with 3 aggregates!)
  const [dosageInp, setDosageInp] = useState<DosageInput>({
    fck: 30,
    exposure: 'XC2',
    consistency: 'B',
    dMaxMm: 20,
    aggregateShape: 'machaqueo',
    cementClass: '42.5',
    aggregateCount: 3,
    superplastPct: 0.6,
    batchLiters: 50,
  });
  const dosageRes = useMemo(() => solveConcreteDosage(dosageInp), [dosageInp]);

  // 2. ELU State
  const [flexInp, setFlexInp] = useState({ bCm: 30, hCm: 50, coverCm: 3.5, fck: 30, fyk: 500 as 400 | 500, mEdKnm: 185 });
  const flexRes = useMemo(() => solveBeamFlexure(flexInp), [flexInp]);

  const [shearInp, setShearInp] = useState({ bwCm: 30, dCm: 45, fck: 30, fyk: 500 as 400 | 500, vEdKn: 165, aslCm2: 8.04, cotTheta: 1.5 });
  const shearRes = useMemo(() => solveBeamShear(shearInp), [shearInp]);

  const [colInp, setColInp] = useState({ bCm: 35, hCm: 35, heightM: 3.4, beta: 0.85, nEdKn: 1450, mEdKnm: 48, fck: 30, fyk: 500 as 400 | 500 });
  const colRes = useMemo(() => solveColumnBuckling(colInp), [colInp]);

  const [footInp, setFootInp] = useState({ nkKn: 1150, ndKn: 1580, sigmaAdmKpa: 220, colCm: 40, hCm: 65, fck: 30, fyk: 500 as 400 | 500 });
  const footRes = useMemo(() => solveIsolatedFooting(footInp), [footInp]);

  // 3. Quality Control State
  const [qcInp, setQcInp] = useState({
    modality: 'cert_disp' as QualityModalityCE,
    elementType: 'forjados' as 'pilares' | 'forjados' | 'cimentacion',
    volumeM3: 145,
    areaM2: 680,
    floors: 2,
    fck: 30,
    batchStr: '33.4, 31.8, 35.2',
    withinBatchRangePct: 6.5,
  });
  const qcRes = useMemo(() => {
    const nums = qcInp.batchStr.split(/[,;\s]+/).map((s) => Number(s.replace(',', '.'))).filter((n) => !Number.isNaN(n) && n > 0);
    return solveQualityControl({
      modality: qcInp.modality,
      elementType: qcInp.elementType,
      volumeM3: qcInp.volumeM3,
      areaM2: qcInp.areaM2,
      floors: qcInp.floors,
      fck: qcInp.fck,
      batchResultsMpa: nums.length ? nums : [32, 33, 34],
      withinBatchRangePct: qcInp.withinBatchRangePct,
    });
  }, [qcInp]);

  const handleSync = () => {
    onSyncDosageToLab(dosageRes, dosageInp);
    setSyncedFlash(true);
    window.setTimeout(() => setSyncedFlash(false), 1800);
  };

  return (
    <div className={`hq-eb-shell ${dark ? 'is-dark' : 'is-light'}`}>
      {/* Top Sub-Navigation Ribbon */}
      <div className="hq-eb-top">
        <div className="hq-eb-title">
          <span className="hq-eb-kicker">
            {section === 'calidad'
              ? 'CONTROL DE CALIDAD · LOE / CTE / CE RD 470/2021'
              : 'CÁLCULO ESTRUCTURAL Y DOSIFICACIÓN · CÓDIGO ESTRUCTURAL RD 470/2021'}
          </span>
          <h2>
            {section === 'calidad'
              ? 'Calidad de Edificación y 12 Tipologías de Hormigón'
              : 'Tutor Paso a Paso, Dosificación y Dimensionado ELU'}
          </h2>
        </div>
        <div className="hq-eb-tabs">
          {section === 'calculo' ? (
            <>
              <button type="button" className={subTab === 'tutor' ? 'is-active' : ''} onClick={() => setSubTab('tutor')}>
                <Sparkles size={14} /> Tutor Paso a Paso
              </button>
              <button type="button" className={subTab === 'dosage' ? 'is-active' : ''} onClick={() => setSubTab('dosage')}>
                <Sliders size={14} /> Dosificación (2/3 Áridos)
              </button>
              <button type="button" className={subTab === 'elu' ? 'is-active' : ''} onClick={() => setSubTab('elu')}>
                <Calculator size={14} /> Dimensionado ELU
              </button>
            </>
          ) : (
            <>
              <button type="button" className={subTab === 'quality' ? 'is-active' : ''} onClick={() => setSubTab('quality')}>
                <ClipboardCheck size={14} /> Calidad Edificación
              </button>
              <button type="button" className={subTab === 'types' ? 'is-active' : ''} onClick={() => setSubTab('types')}>
                <Layers size={14} /> 12 Tipologías (Dial Vertical)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Board Body + Collapsible Right Pet Palette */}
      <div className="hq-eb-body">
        <div className="hq-eb-main">
          {subTab === 'tutor' && <ConcreteCalcTutor />}

          {/* ==================== 1. DOSIFICATION 2 OR 3 AGGREGATES ==================== */}
          {subTab === 'dosage' && (
            <div className="hq-eb-grid">
              <div className="hq-eb-panel">
                <div className="hq-eb-panel-head">
                  <h3>Parámetros de Proyecto y Granulometría</h3>
                  <div className="hq-eb-seg">
                    <button type="button" className={dosageInp.aggregateCount === 2 ? 'is-active' : ''}
                      onClick={() => setDosageInp((p) => ({ ...p, aggregateCount: 2 }))}>
                      2 Áridos
                    </button>
                    <button type="button" className={dosageInp.aggregateCount === 3 ? 'is-active' : ''}
                      onClick={() => setDosageInp((p) => ({ ...p, aggregateCount: 3 }))}>
                      3 Áridos (Arena + Gravilla + Grava)
                    </button>
                  </div>
                </div>

                <div className="hq-eb-form-grid">
                  <label>
                    <span>f_ck Especificada (MPa)</span>
                    <select value={dosageInp.fck} onChange={(e) => setDosageInp((p) => ({ ...p, fck: Number(e.target.value) }))}>
                      {[25, 30, 35, 40, 45, 50].map((v) => <option key={v} value={v}>HA-{v} ({v} MPa)</option>)}
                    </select>
                  </label>
                  <label>
                    <span>Clase Exposición (CE Tabla 43.2.1.a)</span>
                    <select value={dosageInp.exposure} onChange={(e) => setDosageInp((p) => ({ ...p, exposure: e.target.value as ExposureClassCE }))}>
                      {EXPOSURE_KEYS.map((k) => (
                        <option key={k} value={k}>{k} ({CE_EXPOSURE_LIMITS[k].eheEquiv}) · a/c≤{CE_EXPOSURE_LIMITS[k].maxWC}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Consistencia (Cono Abrams)</span>
                    <select value={dosageInp.consistency} onChange={(e) => setDosageInp((p) => ({ ...p, consistency: e.target.value as ConsistencyCode }))}>
                      <option value="S">S — Seca (0–2 cm)</option>
                      <option value="P">P — Plástica (3–5 cm)</option>
                      <option value="B">B — Blanda (6–9 cm)</option>
                      <option value="F">F — Fluida (10–15 cm)</option>
                      <option value="L">L — Líquida (16–20 cm)</option>
                    </select>
                  </label>
                  <label>
                    <span>Tamaño Máximo Árido D_max</span>
                    <select value={dosageInp.dMaxMm} onChange={(e) => setDosageInp((p) => ({ ...p, dMaxMm: Number(e.target.value) as DosageInput['dMaxMm'] }))}>
                      {[12, 16, 20, 25, 32].map((d) => <option key={d} value={d}>{d} mm</option>)}
                    </select>
                  </label>
                  <label>
                    <span>Naturaleza del Árido</span>
                    <select value={dosageInp.aggregateShape} onChange={(e) => setDosageInp((p) => ({ ...p, aggregateShape: e.target.value as AggregateShape }))}>
                      <option value="machaqueo">Machaqueo calizo (angular)</option>
                      <option value="rodado">Rodado silíceo (canto rodado)</option>
                    </select>
                  </label>
                  <label>
                    <span>Categoría Cemento (UNE-EN 197)</span>
                    <select value={dosageInp.cementClass} onChange={(e) => setDosageInp((p) => ({ ...p, cementClass: e.target.value as CementClass }))}>
                      <option value="32.5">CEM II 32,5 N/R</option>
                      <option value="42.5">CEM II/A-L 42,5 R</option>
                      <option value="52.5">CEM I 52,5 R (Alta resist.)</option>
                    </select>
                  </label>
                </div>

                <div className="hq-eb-sliders">
                  <label>
                    <div><span>Superplastificante (Sika ViscoCrete)</span><b>{dosageInp.superplastPct.toFixed(2)} % s/cemento</b></div>
                    <input type="range" min={0} max={1.5} step={0.1} value={dosageInp.superplastPct}
                      onChange={(e) => setDosageInp((p) => ({ ...p, superplastPct: Number(e.target.value) }))} />
                  </label>
                  <label>
                    <div><span>Volumen Amasada de Laboratorio</span><b>{dosageInp.batchLiters} L</b></div>
                    <div className="hq-eb-chip-row">
                      {[25, 50, 100, 1000].map((l) => (
                        <button key={l} type="button" className={dosageInp.batchLiters === l ? 'is-active' : ''}
                          onClick={() => setDosageInp((p) => ({ ...p, batchLiters: l }))}>
                          {l === 1000 ? '1 m³ (1000 L)' : `${l} L`}
                        </button>
                      ))}
                    </div>
                  </label>
                </div>

                {dosageRes.warnings.length > 0 && (
                  <div className="hq-eb-alert">
                    <AlertTriangle size={15} />
                    <div>{dosageRes.warnings.map((w, i) => <p key={i}>{w}</p>)}</div>
                  </div>
                )}

                <button type="button" className="hq-eb-sync-btn" onClick={handleSync}>
                  <Sparkles size={15} />
                  {syncedFlash ? 'Dosificación sincronizada con el Laboratorio 3D ✓' : 'Enviar esta dosificación al Laboratorio Virtual 3D'}
                  <ArrowRight size={15} />
                </button>
              </div>

              <div className="hq-eb-panel">
                <div className="hq-eb-desig-bar">
                  <div>
                    <small>DESIGNACIÓN CÓDIGO ESTRUCTURAL</small>
                    <strong>{dosageRes.designation}</strong>
                  </div>
                  <span className={`hq-eb-badge ${dosageRes.compliant ? 'ok' : 'warn'}`}>
                    <CheckCircle2 size={14} /> {dosageRes.durabilityGoverns ? 'Rige Durabilidad' : 'Rige Resistencia'}
                  </span>
                </div>

                <div className="hq-eb-kpi-grid">
                  <div><small>f_cm objetivo</small><strong>{dosageRes.fcmTarget} MPa</strong></div>
                  <div><small>Relación a/c real</small><strong>{dosageRes.wcAdopted}</strong></div>
                  <div><small>Densidad fresca</small><strong>{dosageRes.freshDensityKgM3} kg/m³</strong></div>
                  <div><small>Aire ocluido</small><strong>{dosageRes.airPct} %</strong></div>
                </div>

                {/* Live Stacked Mass-Proportion Bar */}
                {(() => {
                  const total =
                    dosageRes.cementKgM3 +
                    dosageRes.waterLitersM3 +
                    dosageRes.sandKgM3 +
                    (dosageInp.aggregateCount === 3 ? dosageRes.midGravelKgM3 : 0) +
                    dosageRes.coarseGravelKgM3;
                  const pct = (v: number) => `${((v / (total || 1)) * 100).toFixed(1)}%`;
                  return (
                    <div className="hq-eb-mixwrap">
                      <div className="hq-eb-mixbar">
                        <span style={{ width: pct(dosageRes.cementKgM3), background: '#22d3ee' }} title={`Cemento ${pct(dosageRes.cementKgM3)}`} />
                        <span style={{ width: pct(dosageRes.waterLitersM3), background: '#3b82f6' }} title={`Agua ${pct(dosageRes.waterLitersM3)}`} />
                        <span style={{ width: pct(dosageRes.sandKgM3), background: '#94a3b8' }} title={`Arena ${pct(dosageRes.sandKgM3)}`} />
                        {dosageInp.aggregateCount === 3 && (
                          <span style={{ width: pct(dosageRes.midGravelKgM3), background: '#64748b' }} title={`Gravilla ${pct(dosageRes.midGravelKgM3)}`} />
                        )}
                        <span style={{ width: pct(dosageRes.coarseGravelKgM3), background: '#334155' }} title={`Grava ${pct(dosageRes.coarseGravelKgM3)}`} />
                      </div>
                      <div className="hq-eb-mixleg">
                        <span><i style={{ background: '#22d3ee' }} /> Cem {pct(dosageRes.cementKgM3)}</span>
                        <span><i style={{ background: '#3b82f6' }} /> Agua {pct(dosageRes.waterLitersM3)}</span>
                        <span><i style={{ background: '#94a3b8' }} /> Arena {pct(dosageRes.sandKgM3)}</span>
                        {dosageInp.aggregateCount === 3 && (
                          <span><i style={{ background: '#64748b' }} /> Gravilla {pct(dosageRes.midGravelKgM3)}</span>
                        )}
                        <span><i style={{ background: '#334155' }} /> Grava {pct(dosageRes.coarseGravelKgM3)}</span>
                      </div>
                    </div>
                  );
                })()}

                <table className="hq-eb-table">
                  <thead>
                    <tr>
                      <th>Componente</th>
                      <th>Proporción</th>
                      <th>Por 1 m³</th>
                      <th>Amasada ({dosageInp.batchLiters} L)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Cemento CEM {dosageInp.cementClass}</td>
                      <td>a/c = {dosageRes.wcAdopted}</td>
                      <td><b>{dosageRes.cementKgM3} kg</b></td>
                      <td>{dosageRes.batchScale.cementKg} kg</td>
                    </tr>
                    <tr>
                      <td>Agua efectiva</td>
                      <td>Red. {(Math.min(20, dosageInp.superplastPct * 12.5)).toFixed(0)} %</td>
                      <td><b>{dosageRes.waterLitersM3} L</b></td>
                      <td>{dosageRes.batchScale.waterL} L</td>
                    </tr>
                    <tr>
                      <td>Superplastificante</td>
                      <td>{dosageInp.superplastPct} % s/c</td>
                      <td><b>{dosageRes.admixtureKgM3} kg</b></td>
                      <td>{dosageRes.batchScale.admixtureG} g</td>
                    </tr>
                    <tr>
                      <td>Árido 1 · Arena 0/4 mm</td>
                      <td>{dosageRes.sandPct} % áridos</td>
                      <td><b>{dosageRes.sandKgM3} kg</b></td>
                      <td>{dosageRes.batchScale.sandKg} kg</td>
                    </tr>
                    {dosageInp.aggregateCount === 3 && (
                      <tr>
                        <td>Árido 2 · Gravilla 4/12 mm</td>
                        <td>{dosageRes.midGravelPct} % áridos</td>
                        <td><b>{dosageRes.midGravelKgM3} kg</b></td>
                        <td>{dosageRes.batchScale.midGravelKg} kg</td>
                      </tr>
                    )}
                    <tr>
                      <td>{dosageInp.aggregateCount === 3 ? 'Árido 3 · Grava 12/20 mm' : 'Árido 2 · Grava 4/20 mm'}</td>
                      <td>{dosageRes.coarseGravelPct} % áridos</td>
                      <td><b>{dosageRes.coarseGravelKgM3} kg</b></td>
                      <td>{dosageRes.batchScale.coarseGravelKg} kg</td>
                    </tr>
                  </tbody>
                </table>

                <BolomeyChartSvg res={dosageRes} aggCount={dosageInp.aggregateCount} />
              </div>
            </div>
          )}

          {/* ==================== 2. STRUCTURAL ELU EXERCISES ==================== */}
          {subTab === 'elu' && (
            <div className="hq-eb-elu-wrap">
              <div className="hq-eb-subchips">
                <button type="button" className={eluMod === 'flexure' ? 'is-active' : ''} onClick={() => setEluMod('flexure')}>
                  01 · Viga Flexión Simple (ELU)
                </button>
                <button type="button" className={eluMod === 'shear' ? 'is-active' : ''} onClick={() => setEluMod('shear')}>
                  02 · Viga a Cortante (CE Anejo 19)
                </button>
                <button type="button" className={eluMod === 'column' ? 'is-active' : ''} onClick={() => setEluMod('column')}>
                  03 · Pilar Compresión y Pandeo
                </button>
                <button type="button" className={eluMod === 'footing' ? 'is-active' : ''} onClick={() => setEluMod('footing')}>
                  04 · Zapata Aislada (DB-SE-C)
                </button>
              </div>

              {eluMod === 'flexure' && (
                <div className="hq-eb-grid">
                  <div className="hq-eb-panel">
                    <h3>Datos de Sección y Esfuerzo (Viga Rectangular)</h3>
                    <div className="hq-eb-sliders">
                      <label><div><span>Ancho b</span><b>{flexInp.bCm} cm</b></div>
                        <input type="range" min={20} max={60} step={5} value={flexInp.bCm} onChange={(e) => setFlexInp((p) => ({ ...p, bCm: Number(e.target.value) }))} /></label>
                      <label><div><span>Canto total h</span><b>{flexInp.hCm} cm</b></div>
                        <input type="range" min={25} max={90} step={5} value={flexInp.hCm} onChange={(e) => setFlexInp((p) => ({ ...p, hCm: Number(e.target.value) }))} /></label>
                      <label><div><span>Momento de cálculo M_Ed</span><b>{flexInp.mEdKnm} kN·m</b></div>
                        <input type="range" min={30} max={650} step={5} value={flexInp.mEdKnm} onChange={(e) => setFlexInp((p) => ({ ...p, mEdKnm: Number(e.target.value) }))} /></label>
                      <label><div><span>Recubrimiento c_nom</span><b>{flexInp.coverCm} cm</b></div>
                        <input type="range" min={2.5} max={5.5} step={0.5} value={flexInp.coverCm} onChange={(e) => setFlexInp((p) => ({ ...p, coverCm: Number(e.target.value) }))} /></label>
                    </div>
                    <div className="hq-eb-form-grid">
                      <label><span>Hormigón f_ck</span>
                        <select value={flexInp.fck} onChange={(e) => setFlexInp((p) => ({ ...p, fck: Number(e.target.value) }))}>
                          {[25, 30, 35, 40, 50].map((v) => <option key={v} value={v}>HA-{v}</option>)}
                        </select>
                      </label>
                      <label><span>Acero f_yk</span>
                        <select value={flexInp.fyk} onChange={(e) => setFlexInp((p) => ({ ...p, fyk: Number(e.target.value) as 400 | 500 }))}>
                          <option value={400}>B 400 S</option>
                          <option value={500}>B 500 S / SD</option>
                        </select>
                      </label>
                    </div>
                  </div>
                  <div className="hq-eb-panel">
                    <div className="hq-eb-desig-bar">
                      <div><small>ARMADO LONGITUDINAL PROPUESTO</small><strong>{flexRes.proposedBars}</strong></div>
                      <span className={`hq-eb-badge ${flexRes.compliant ? 'ok' : 'err'}`}>
                        {flexRes.compliant ? 'CUMPLE ELU' : 'SECCIÓN INSUFICIENTE'}
                      </span>
                    </div>
                    <div className="hq-eb-kpi-grid">
                      <div><small>Canto útil d</small><strong>{flexRes.dCm} cm</strong></div>
                      <div><small>Momento red. μ</small><strong>{flexRes.mu} (lim {flexRes.muLim})</strong></div>
                      <div><small>A_s necesaria</small><strong>{flexRes.asAdoptedCm2} cm²</strong></div>
                      <div><small>A_s' compresión</small><strong>{flexRes.asCompCm2} cm²</strong></div>
                    </div>
                    <p className="hq-eb-note">{flexRes.domain} · f_cd = {flexRes.fcdMpa} MPa · f_yd = {flexRes.fydMpa} MPa · A_s,min = {flexRes.asMinCm2} cm².</p>
                    <BeamFlexureSvg bCm={flexInp.bCm} hCm={flexInp.hCm} xCm={flexRes.xCm} asComp={flexRes.asCompCm2} proposed={flexRes.proposedBars} />
                  </div>
                </div>
              )}

              {eluMod === 'shear' && (
                <div className="hq-eb-grid">
                  <div className="hq-eb-panel">
                    <h3>Cortante en Vigas (Modelo de Celosía · EC2 / CE Anejo 19)</h3>
                    <div className="hq-eb-sliders">
                      <label><div><span>Ancho alma b_w</span><b>{shearInp.bwCm} cm</b></div>
                        <input type="range" min={20} max={60} step={5} value={shearInp.bwCm} onChange={(e) => setShearInp((p) => ({ ...p, bwCm: Number(e.target.value) }))} /></label>
                      <label><div><span>Canto útil d</span><b>{shearInp.dCm} cm</b></div>
                        <input type="range" min={25} max={85} step={5} value={shearInp.dCm} onChange={(e) => setShearInp((p) => ({ ...p, dCm: Number(e.target.value) }))} /></label>
                      <label><div><span>Cortante de cálculo V_Ed</span><b>{shearInp.vEdKn} kN</b></div>
                        <input type="range" min={30} max={600} step={5} value={shearInp.vEdKn} onChange={(e) => setShearInp((p) => ({ ...p, vEdKn: Number(e.target.value) }))} /></label>
                      <label><div><span>Inclinación biela cot θ (1,0–2,5)</span><b>{shearInp.cotTheta.toFixed(2)}</b></div>
                        <input type="range" min={1.0} max={2.5} step={0.1} value={shearInp.cotTheta} onChange={(e) => setShearInp((p) => ({ ...p, cotTheta: Number(e.target.value) }))} /></label>
                    </div>
                  </div>
                  <div className="hq-eb-panel">
                    <div className="hq-eb-desig-bar">
                      <div><small>ARMADO TRANSVERSAL (ESTRIBOS)</small><strong>{shearRes.stirrupProposal}</strong></div>
                      <span className={`hq-eb-badge ${shearRes.strutCompliant ? 'ok' : 'err'}`}>
                        {shearRes.strutCompliant ? 'BIELA OK' : 'APLASTAMIENTO BIELA'}
                      </span>
                    </div>
                    <div className="hq-eb-kpi-grid">
                      <div><small>V_Rd,c (sin estribos)</small><strong>{shearRes.vRdcKn} kN</strong></div>
                      <div><small>V_Rd,max (biela)</small><strong>{shearRes.vRdMaxKn} kN</strong></div>
                      <div><small>Cuantía A_sw/s</small><strong>{shearRes.aswOverSCm2m} cm²/m</strong></div>
                      <div><small>Sep. máx. 0,75·d</small><strong>{shearRes.sMaxCm} cm</strong></div>
                    </div>
                    <p className="hq-eb-note">
                      {shearRes.needsStirrupsCalc
                        ? 'V_Ed > V_Rd,c: según Código Estructural Anejo 19 (EC2), toda la fuerza cortante debe ser absorbida por la armadura transversal V_Rd,s (a diferencia de la derogada EHE-08, NO se suma V_cu).'
                        : 'V_Ed ≤ V_Rd,c: basta disponer armadura transversal mínima por cuantía geométrica y separación máxima reglamentaria.'}
                    </p>
                  </div>
                </div>
              )}

              {eluMod === 'column' && (
                <div className="hq-eb-grid">
                  <div className="hq-eb-panel">
                    <h3>Soporte de Hormigón Armado · Compresión y Pandeo</h3>
                    <div className="hq-eb-sliders">
                      <label><div><span>Sección soporte b × h</span><b>{colInp.bCm} × {colInp.hCm} cm</b></div>
                        <input type="range" min={25} max={65} step={5} value={colInp.bCm} onChange={(e) => { const v = Number(e.target.value); setColInp((p) => ({ ...p, bCm: v, hCm: v })); }} /></label>
                      <label><div><span>Altura libre L</span><b>{colInp.heightM.toFixed(1)} m</b></div>
                        <input type="range" min={2.5} max={7.0} step={0.1} value={colInp.heightM} onChange={(e) => setColInp((p) => ({ ...p, heightM: Number(e.target.value) }))} /></label>
                      <label><div><span>Axil de cálculo N_Ed</span><b>{colInp.nEdKn} kN</b></div>
                        <input type="range" min={250} max={4500} step={50} value={colInp.nEdKn} onChange={(e) => setColInp((p) => ({ ...p, nEdKn: Number(e.target.value) }))} /></label>
                      <label><div><span>Momento de 1er orden M_Ed</span><b>{colInp.mEdKnm} kN·m</b></div>
                        <input type="range" min={0} max={250} step={5} value={colInp.mEdKnm} onChange={(e) => setColInp((p) => ({ ...p, mEdKnm: Number(e.target.value) }))} /></label>
                    </div>
                  </div>
                  <div className="hq-eb-panel">
                    <div className="hq-eb-desig-bar">
                      <div><small>ARMADO DE PILAR PROPUESTO</small><strong>{colRes.proposedRebar} · {colRes.stirrups}</strong></div>
                      <span className={`hq-eb-badge ${colRes.compliant ? 'ok' : 'err'}`}>
                        Aprovechamiento {colRes.utilizationPct}%
                      </span>
                    </div>
                    <div className="hq-eb-kpi-grid">
                      <div><small>Long. pandeo l_0</small><strong>{colRes.l0M} m</strong></div>
                      <div><small>Esbeltez λ / λ_lim</small><strong>{colRes.slenderness} / {colRes.lambdaLim}</strong></div>
                      <div><small>Excentricidad total</small><strong>{colRes.eTotalCm} cm</strong></div>
                      <div><small>Momento total M_tot</small><strong>{colRes.mTotalKnm} kN·m</strong></div>
                    </div>
                    <p className="hq-eb-note">
                      {colRes.needsSecondOrder
                        ? 'Soporte ESBELTO (λ > λ_lim): se incorporan efectos de 2º orden (e_2) conforme a CE Anejo 19.'
                        : 'Soporte CORTO (λ ≤ λ_lim): no requiere amplificación por efectos de 2º orden; aplica excentricidad mínima geométrica e_min = máx(h/30, 2 cm).'}
                    </p>
                  </div>
                </div>
              )}

              {eluMod === 'footing' && (
                <div className="hq-eb-grid">
                  <div className="hq-eb-panel">
                    <h3>Zapata Aislada Centrada (CTE DB-SE-C + CE)</h3>
                    <div className="hq-eb-sliders">
                      <label><div><span>Axil servicio N_k</span><b>{footInp.nkKn} kN</b></div>
                        <input type="range" min={300} max={3200} step={50} value={footInp.nkKn}
                          onChange={(e) => { const nk = Number(e.target.value); setFootInp((p) => ({ ...p, nkKn: nk, ndKn: Math.round(nk * 1.38) })); }} /></label>
                      <label><div><span>Tensión admisible terreno σ_adm</span><b>{footInp.sigmaAdmKpa} kPa ({(footInp.sigmaAdmKpa / 100).toFixed(2)} kg/cm²)</b></div>
                        <input type="range" min={80} max={500} step={10} value={footInp.sigmaAdmKpa} onChange={(e) => setFootInp((p) => ({ ...p, sigmaAdmKpa: Number(e.target.value) }))} /></label>
                      <label><div><span>Canto zapata h</span><b>{footInp.hCm} cm</b></div>
                        <input type="range" min={40} max={120} step={5} value={footInp.hCm} onChange={(e) => setFootInp((p) => ({ ...p, hCm: Number(e.target.value) }))} /></label>
                      <label><div><span>Lado del pilar</span><b>{footInp.colCm} × {footInp.colCm} cm</b></div>
                        <input type="range" min={25} max={65} step={5} value={footInp.colCm} onChange={(e) => setFootInp((p) => ({ ...p, colCm: Number(e.target.value) }))} /></label>
                    </div>
                  </div>
                  <div className="hq-eb-panel">
                    <div className="hq-eb-desig-bar">
                      <div><small>DIMENSIÓN EN PLANTA Y PARRILLA</small><strong>{footRes.sideM.toFixed(2)} × {footRes.sideM.toFixed(2)} × {(footInp.hCm / 100).toFixed(2)} m</strong></div>
                      <span className={`hq-eb-badge ${footRes.compliant ? 'ok' : 'err'}`}>
                        σ = {footRes.sigmaActualKpa} kPa
                      </span>
                    </div>
                    <div className="hq-eb-kpi-grid">
                      <div><small>Vuelo v</small><strong>{footRes.overhangCm} cm</strong></div>
                      <div><small>Tracción tirante T_d</small><strong>{footRes.tensionTdKn} kN</strong></div>
                      <div><small>A_s necesaria</small><strong>{footRes.asReqCm2} cm²</strong></div>
                      <div><small>Armadura propuesta</small><strong>{footRes.rebarGrid.split('(')[0]}</strong></div>
                    </div>
                    <p className="hq-eb-note">{footRes.footingType} · {footRes.rebarGrid}. Sobre 10 cm de hormigón de limpieza HL-150 y recubrimiento mínimo 70 mm.</p>
                    <FootingDiagramSvg sideM={footRes.sideM} hCm={footInp.hCm} colCm={footInp.colCm} rigid={footRes.footingType.includes('Rígida')} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== 3. BUILDING QUALITY CONTROL ==================== */}
          {subTab === 'quality' && (
            <div className="hq-eb-quality-wrap">
              <div className="hq-eb-grid">
                <div className="hq-eb-panel">
                  <h3>Control Estadístico de Lotes · Código Estructural Cap. 13 (Art. 57)</h3>
                  <div className="hq-eb-form-grid">
                    <label><span>Modalidad de Control (Art. 57.5)</span>
                      <select value={qcInp.modality} onChange={(e) => setQcInp((p) => ({ ...p, modality: e.target.value as QualityModalityCE }))}>
                        <option value="dor">Modalidad 1 · Con Distintivo DOR (N=1)</option>
                        <option value="cert_disp">Modalidad 2 · Sin DOR c/ dispersión cert. (N=3)</option>
                        <option value="sin_distintivo">Modalidad 2 · Sin DOR estadístico (N≥6)</option>
                        <option value="cien_por_cien">Modalidad 3 · Control 100 % amasadas</option>
                      </select>
                    </label>
                    <label><span>Tipo de Elemento Estructural</span>
                      <select value={qcInp.elementType} onChange={(e) => setQcInp((p) => ({ ...p, elementType: e.target.value as 'pilares' | 'forjados' | 'cimentacion' }))}>
                        <option value="pilares">Elementos a compresión (Pilares / Muros)</option>
                        <option value="forjados">Elementos a flexión (Forjados / Vigas)</option>
                        <option value="cimentacion">Cimentaciones / Masivos</option>
                      </select>
                    </label>
                    <label><span>Volumen hormigonado (m³)</span>
                      <input type="number" value={qcInp.volumeM3} onChange={(e) => setQcInp((p) => ({ ...p, volumeM3: Math.max(1, Number(e.target.value)) }))} />
                    </label>
                    <label><span>Superficie construida (m²)</span>
                      <input type="number" value={qcInp.areaM2} onChange={(e) => setQcInp((p) => ({ ...p, areaM2: Math.max(1, Number(e.target.value)) }))} />
                    </label>
                    <label><span>Número de plantas</span>
                      <input type="number" value={qcInp.floors} onChange={(e) => setQcInp((p) => ({ ...p, floors: Math.max(1, Number(e.target.value)) }))} />
                    </label>
                    <label><span>f_ck Proyecto (MPa)</span>
                      <select value={qcInp.fck} onChange={(e) => setQcInp((p) => ({ ...p, fck: Number(e.target.value) }))}>
                        {[25, 30, 35, 40, 45, 50].map((v) => <option key={v} value={v}>{v} MPa</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="hq-eb-form-grid" style={{ marginTop: 10 }}>
                    <label><span>Resultados rotura a 28d (MPa, sep. por comas)</span>
                      <input type="text" value={qcInp.batchStr} onChange={(e) => setQcInp((p) => ({ ...p, batchStr: e.target.value }))} />
                    </label>
                    <label><span>Dispersión interna probetas r (%) · Lím ≤13%</span>
                      <input type="number" step="0.5" value={qcInp.withinBatchRangePct} onChange={(e) => setQcInp((p) => ({ ...p, withinBatchRangePct: Number(e.target.value) }))} />
                    </label>
                  </div>
                </div>

                <div className="hq-eb-panel">
                  <div className="hq-eb-desig-bar">
                    <div>
                      <small>VEREDICTO DE ACEPTACIÓN DEL LOTE</small>
                      <strong>f_est = {qcRes.fEstMpa} MPa (vs f_ck = {qcInp.fck} MPa)</strong>
                    </div>
                    <span className={`hq-eb-badge ${qcRes.accepted ? 'ok' : 'err'}`}>
                      <ShieldCheck size={14} /> {qcRes.accepted ? 'LOTE ACEPTADO' : 'NO CONFORME'}
                    </span>
                  </div>
                  <div className="hq-eb-kpi-grid">
                    <div><small>Nº Lotes obligatorios</small><strong>{qcRes.requiredLots} lotes</strong></div>
                    <div><small>Amasadas / lote</small><strong>{qcRes.batchesPerLot} amasadas</strong></div>
                    <div><small>Media / Mínima</small><strong>{qcRes.xMean} / {qcRes.xMin} MPa</strong></div>
                    <div><small>Validez dispersión</small><strong>{qcRes.dispersionValid ? 'OK (≤13%)' : 'INVALIDADA (>13%)'}</strong></div>
                  </div>
                  <p className="hq-eb-note"><b>{qcRes.ruleApplied}</b> — Límite lote: ≤{qcRes.maxVolPerLot} m³ · ≤{qcRes.maxAreaPerLot} m² · ≤{qcRes.maxFloorsPerLot} plantas.</p>
                  <div className={`hq-eb-verdict ${qcRes.accepted ? 'ok' : 'err'}`}>{qcRes.actionRequired}</div>
                </div>
              </div>

              {/* Exact ETSIE Quality Documentation Matrix */}
              <div className="hq-eb-panel" style={{ marginTop: 14 }}>
                <h3>Marco Documental de Calidad en Edificación (LOE · CTE · LC-91)</h3>
                <div className="hq-eb-table-scroll">
                  <table className="hq-eb-table">
                    <thead>
                      <tr>
                        <th style={{ width: '14%' }}>Criterio</th>
                        <th>Plan de Calidad</th>
                        <th>Plan de Control de Calidad</th>
                        <th>Programación de Control de Calidad</th>
                      </tr>
                    </thead>
                    <tbody>
                      {QUALITY_DOCS_MATRIX.map((r) => (
                        <tr key={r.question}>
                          <td><b>{r.question}</b></td>
                          <td>{r.planCalidad}</td>
                          <td>{r.planControlCalidad}</td>
                          <td>{r.programacionControlCalidad}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 4. 12 CONCRETE TYPES VERTICAL DIAL (HA CENTERED) ==================== */}
          {subTab === 'types' && <ConcreteTypesVerticalDial />}
        </div>

        {/* ==================== RIGHT COLLAPSIBLE FORMULA & TABLES PET PALETTE ==================== */}
        <aside className={`hq-eb-pet ${petOpen ? 'is-open' : 'is-collapsed'}`}>
          <button type="button" className="hq-eb-pet-toggle" onClick={() => setPetOpen((v) => !v)} title="Formulario y Tablas">
            {petOpen ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
          {petOpen && (
            <div className="hq-eb-pet-body">
              <div className="hq-eb-pet-kicker"><Ruler size={13} /> PET PALETTE · FORMULARIO Y TABLAS</div>
              <h4>Referencia Rápida CE / EHE-08</h4>

              <div className="hq-eb-formula-card">
                <small>PARÁBOLA DE BOLOMEY (DOSIFICACIÓN)</small>
                <code>y = a + (100 − a) · √(d / D_max)</code>
                <p>a = 8–10 (rodado) · 10–14 (machaqueo). C/A = K·f_cm + 0,5.</p>
              </div>

              <div className="hq-eb-formula-card">
                <small>FLEXIÓN ELU (BLOQUE RECTANGULAR EC2)</small>
                <code>μ = M_Ed / (b · d² · f_cd)</code>
                <code>A_s = M_Ed / [d · (1 − 0,4·ξ) · f_yd]</code>
                <p>f_cd = f_ck / 1,5 · f_yd = f_yk / 1,15 · ξ_lim = 0,45.</p>
              </div>

              <div className="hq-eb-formula-card">
                <small>CORTANTE ELU (CE ANEJO 19)</small>
                <code>V_Rd,s = (A_sw / s) · z · f_yd · cot θ</code>
                <p>1,0 ≤ cot θ ≤ 2,5 · s_max ≤ 0,75·d · V_Ed ≤ V_Rd,max.</p>
              </div>

              <div className="hq-eb-formula-card">
                <small>ZAPATA RÍGIDA (v ≤ 2h · BIELAS-TIRANTES)</small>
                <code>T_d = N_d · (A − a) / (8 · 0,85 · d)</code>
                <p>Recubrimiento mínimo 70 mm (contra terreno) o 50 mm sobre HL-150.</p>
              </div>

              <div className="hq-eb-formula-card">
                <small>EQUIVALENCIA EXPOSICIÓN EHE-08 → CE</small>
                <p>I → X0/XC1 · IIa → XC2/XC4 · IIb → XC3 · IIIa/b/c → XS1/XS2/XS3 · IV → XD1-3 · Qa/b/c → XA1-3.</p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

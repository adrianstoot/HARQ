import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, Play, RotateCcw, Table2 } from 'lucide-react';
import { CE_EXPOSURE_LIMITS, type ExposureClassCE } from '@/data/concreteCalculators';
import { ambientAudio } from '@/utils/ambientAudio';

type TutorModuleId = 'dosificacion' | 'flexion' | 'cortante' | 'zapata';

interface TutorStep {
  title: string;
  prompt: string;
  formula: string;
  expected: number;
  tol: number;
  unit: string;
  hint: string;
}

interface DosageExercise {
  id: string;
  label: string;
  fck: number;
  exposure: ExposureClassCE;
  consistency: 'S' | 'P' | 'B' | 'F';
  dMax: 12 | 16 | 20 | 32;
  shape: 'rodado' | 'machaqueo';
  cementClass: '32.5' | '42.5' | '52.5';
}

const DOSAGE_EXERCISES: DosageExercise[] = [
  { id: 'ex1', label: 'Ejercicio 1 · HA-30/B/20/XC2 (Pilar / Forjado UPV)', fck: 30, exposure: 'XC2', consistency: 'B', dMax: 20, shape: 'machaqueo', cementClass: '42.5' },
  { id: 'ex2', label: 'Ejercicio 2 · HA-35/P/16/XS2 (Ambiente Marino)', fck: 35, exposure: 'XS2', consistency: 'P', dMax: 16, shape: 'rodado', cementClass: '42.5' },
  { id: 'ex3', label: 'Ejercicio 3 · HA-25/B/20/XC1 (Interior Vivienda)', fck: 25, exposure: 'XC1', consistency: 'B', dMax: 20, shape: 'rodado', cementClass: '32.5' },
];

const BASE_WATER: Record<string, number> = { S: 162, P: 175, B: 190, F: 205 };
const DMAX_ADJ: Record<number, number> = { 12: 18, 16: 8, 20: 0, 32: -14 };

const MODULE_META: { id: TutorModuleId; label: string; kicker: string; heading: string; ref: string }[] = [
  {
    id: 'dosificacion',
    label: '01 · Dosificación',
    kicker: 'TUTOR GUIADO · MÉTODO PEÑA / JIMÉNEZ MONTOYA · CE RD 470/2021',
    heading: 'Metodología de Dosificación Paso a Paso',
    ref: 'HA / HM / HP',
  },
  {
    id: 'flexion',
    label: '02 · Flexión ELU',
    kicker: 'TUTOR GUIADO · FLEXIÓN SIMPLE · EC-2 / CE ART. 42 & ANEJO 19',
    heading: 'Viga HA-30 · 30×50 cm · M_Ed = 180 kN·m',
    ref: 'B 500 SD',
  },
  {
    id: 'cortante',
    label: '03 · Cortante ELU',
    kicker: 'TUTOR GUIADO · CELOSÍA RITTERS-MÖRSCH · CE ANEJO 19 §6.2',
    heading: 'Cercos Verticales · V_Ed = 165 kN · b_w = 30 cm',
    ref: 'cot θ = 1,0',
  },
  {
    id: 'zapata',
    label: '04 · Zapata Aislada',
    kicker: 'TUTOR GUIADO · BIELAS Y TIRANTES · CTE DB SE-C / CE',
    heading: 'Zapata Rígida · N_d = 1 150 kN · σ_adm = 250 kPa',
    ref: 'B × B cm',
  },
];

function buildDosageSteps(ex: DosageExercise): TutorStep[] {
  const exp = CE_EXPOSURE_LIMITS[ex.exposure];
  const fcm = +(ex.fck * 1.15 + 3.5).toFixed(1);
  const kBase = ex.cementClass === '32.5' ? 0.045 : ex.cementClass === '42.5' ? 0.036 : 0.031;
  const K = kBase * (ex.shape === 'machaqueo' ? 0.88 : 1.0);
  const wcRes = +(1 / (K * fcm + 0.5)).toFixed(3);
  const wcAdopt = Math.min(wcRes, exp.maxWC);
  const water = (BASE_WATER[ex.consistency] ?? 190) + (DMAX_ADJ[ex.dMax] ?? 0) + (ex.shape === 'machaqueo' ? 14 : 0);
  const cement = Math.max(exp.minCementKg, Math.round(water / wcAdopt));

  return [
    {
      title: '1. Resistencia media requerida f_cm (MPa)',
      prompt: `Partimos de f_ck = ${ex.fck} MPa (control estadístico habitual). Calcula f_cm objetivo.`,
      formula: 'f_cm = 1,15 · f_ck + 3,5',
      expected: fcm,
      tol: 1.5,
      unit: 'MPa',
      hint: `Multiplica ${ex.fck} × 1,15 = ${(ex.fck * 1.15).toFixed(1)} y suma 3,5 MPa.`,
    },
    {
      title: '2. Relación a/c por resistencia (Abrams / Jiménez Montoya)',
      prompt: `Con cemento CEM ${ex.cementClass} y árido ${ex.shape}, obtén K = ${K.toFixed(4)} y calcula a/c = 1 / (K · f_cm + 0,5).`,
      formula: 'a/c_res = 1 / (K · f_cm + 0,5)',
      expected: wcRes,
      tol: 0.04,
      unit: '—',
      hint: `K·f_cm = ${(K * fcm).toFixed(3)} → suma 0,5 = ${(K * fcm + 0.5).toFixed(3)} → haz la inversa.`,
    },
    {
      title: `3. Relación a/c adoptada (Durabilidad ${ex.exposure})`,
      prompt: `Consulta la tabla CE de la clase ${ex.exposure} (a/c máx = ${exp.maxWC.toFixed(2)}) y elige el valor MÁS RESTRICTIVO entre resistencia y durabilidad.`,
      formula: 'a/c = min(a/c_res, a/c_max_CE)',
      expected: wcAdopt,
      tol: 0.02,
      unit: '—',
      hint: 'Siempre manda el menor número para garantizar resistencia y durabilidad simultáneamente.',
    },
    {
      title: '4. Agua de amasado base A (L/m³)',
      prompt: `Consistencia ${ex.consistency}, D_max = ${ex.dMax} mm y árido ${ex.shape}. Obtén el agua de la tabla Peña-Jiménez Montoya.`,
      formula: 'A = A_base(cons) + ΔD_max + Δforma (+14 si machaqueo)',
      expected: water,
      tol: 8,
      unit: 'L/m³',
      hint: `Base (${ex.consistency}) = ${BASE_WATER[ex.consistency]} L · Ajuste D_max (${ex.dMax}) = ${DMAX_ADJ[ex.dMax] >= 0 ? '+' : ''}${DMAX_ADJ[ex.dMax]} L · Forma = ${ex.shape === 'machaqueo' ? '+14' : '0'} L.`,
    },
    {
      title: '5. Masa de cemento C (kg/m³)',
      prompt: `Calcula C = A / (a/c) y verifica el mínimo de durabilidad CE para ${ex.exposure} (${exp.minCementKg} kg/m³).`,
      formula: 'C = max(A / (a/c), C_min_CE)',
      expected: cement,
      tol: 18,
      unit: 'kg/m³',
      hint: `${water} / ${wcAdopt.toFixed(3)} = ${Math.round(water / wcAdopt)} kg/m³. Comprueba si supera ${exp.minCementKg} kg/m³.`,
    },
  ];
}

function buildFlexionSteps(): TutorStep[] {
  // Viga b=300mm, h=500mm, rec mecánico d'=50mm -> d=450mm, HA-30 (fcd=20 MPa), B500SD (fyd=434.8 MPa), M_Ed = 180 kN·m
  const b = 300;
  const d = 450;
  const fcd = +(30 / 1.5).toFixed(2); // 20 MPa
  const fyd = +(500 / 1.15).toFixed(1); // 434.8 MPa
  const mEdNmm = 180e6;
  const mu = +(mEdNmm / (b * d * d * fcd)).toFixed(3); // 0.148
  const omega = +(1 - Math.sqrt(1 - 2 * mu)).toFixed(3); // 0.161
  const asMm2 = Math.round((omega * b * d * fcd) / fyd); // ~1000 mm² = 10.00 cm²
  const asCm2 = +(asMm2 / 100).toFixed(2);

  return [
    {
      title: '1. Canto útil d (mm)',
      prompt: 'Viga rectangular b = 300 mm, h = 500 mm y recubrimiento mecánico al cdg de armadura d_r = 50 mm. Calcula el canto útil d.',
      formula: 'd = h − d_r',
      expected: d,
      tol: 5,
      unit: 'mm',
      hint: 'Resta 50 mm al canto total h = 500 mm.',
    },
    {
      title: '2. Resistencia de cálculo del hormigón f_cd (MPa)',
      prompt: 'Hormigón HA-30 (f_ck = 30 MPa) con α_cc = 1,00 y coeficiente parcial γ_c = 1,50 (situación persistente).',
      formula: 'f_cd = (α_cc · f_ck) / γ_c = 30 / 1,5',
      expected: fcd,
      tol: 0.5,
      unit: 'MPa',
      hint: '30 / 1,5 = 20,0 MPa (comprueba también si f_yd = 500 / 1,15 = 434,8 MPa).',
    },
    {
      title: '3. Resistencia de cálculo del acero f_yd (MPa)',
      prompt: 'Acero corrugado B 500 SD (f_yk = 500 MPa) con γ_s = 1,15.',
      formula: 'f_yd = f_yk / γ_s = 500 / 1,15',
      expected: fyd,
      tol: 3,
      unit: 'MPa',
      hint: 'Divide 500 entre 1,15 ≈ 434,8 MPa.',
    },
    {
      title: '4. Momento reducido adimensional μ',
      prompt: 'Para M_Ed = 180 kN·m (180×10⁶ N·mm), b = 300 mm, d = 450 mm y f_cd = 20 MPa. Calcula μ y verifica μ ≤ μ_lim = 0,296.',
      formula: 'μ = M_Ed / (b · d² · f_cd)',
      expected: mu,
      tol: 0.012,
      unit: '—',
      hint: `Denominador b·d²·f_cd = 300 × 450² × 20 = 1,215×10⁹ N·mm → μ ≈ ${mu.toFixed(3)}. Como μ < 0,296, NO requiere armadura de compresión.`,
    },
    {
      title: '5. Armadura longitudinal de tracción A_s (cm²)',
      prompt: `Con cuantía mecánica ω = 1 − √(1 − 2·μ) ≈ ${omega.toFixed(3)}, obtén el área de acero traccionado A_s en cm² (equivale a 4 Ø20 = 12,57 cm² o 5 Ø16 = 10,05 cm²).`,
      formula: 'A_s = ω · (b · d · f_cd) / f_yd',
      expected: asCm2,
      tol: 0.65,
      unit: 'cm²',
      hint: `ω·b·d·f_cd = ${(omega * b * d * fcd / 1000).toFixed(1)} kN → divide entre f_yd = 434,8 MPa → ${asMm2} mm² = ${asCm2} cm².`,
    },
  ];
}

function buildCortanteSteps(): TutorStep[] {
  // bw = 300 mm, d = 450 mm, HA-30 (fck=30 -> fcd=20), B500SD (fyk=500 -> fywd=400 capped / 434.8 CE), V_Ed = 165 kN, cot θ = 1.0, z = 0.9d = 405mm
  const bw = 300;
  const d = 450;
  const z = +(0.9 * d).toFixed(1); // 405 mm
  const fcd = 20;
  const nu1 = +(0.6 * (1 - 30 / 250)).toFixed(3); // 0.528
  // V_Rd,max = bw * z * nu1 * fcd / (cotθ + tanθ) with cotθ = 1 -> / 2
  const vRdMaxKn = Math.round((bw * z * nu1 * fcd) / 2 / 1000); // ~641 kN
  const fyd = 434.8; // CE Anejo 19 (or 400 MPa conservative EHE limit)
  const vEdN = 165e3;
  // A_sw / s = V_Ed / (z * f_ywd * cotθ) [mm²/mm -> * 1000 = mm²/m -> / 100 = cm²/m]
  const aswPerM = +((vEdN / (z * fyd)) * 1000 / 100).toFixed(2); // ~9.37 cm²/m
  const sMax = Math.round(0.75 * d); // 338 mm (o min(0.75d, 300))

  return [
    {
      title: '1. Brazo mecánico z (mm)',
      prompt: 'Para el cálculo a cortante con canto útil d = 450 mm, adopta la simplificación reglamentaria de brazo mecánico z.',
      formula: 'z = 0,9 · d',
      expected: z,
      tol: 5,
      unit: 'mm',
      hint: '0,9 × 450 = 405 mm.',
    },
    {
      title: '2. Factor de reducción ν₁ del hormigón fisurado',
      prompt: 'Hormigón HA-30 (f_ck = 30 MPa ≤ 60 MPa) según Eurocódigo 2 / Código Estructural.',
      formula: 'ν₁ = 0,6 · (1 − f_ck / 250)',
      expected: nu1,
      tol: 0.02,
      unit: '—',
      hint: `30 / 250 = 0,12 → 1 − 0,12 = 0,88 → 0,6 × 0,88 = ${nu1}.`,
    },
    {
      title: '3. Agotamiento de la biela comprimida V_Rd,max (kN)',
      prompt: `Con b_w = 300 mm, z = 405 mm, ν₁ = ${nu1}, f_cd = 20 MPa y θ = 45° (cot θ + tan θ = 2). Verifica V_Ed = 165 kN ≤ V_Rd,max.`,
      formula: 'V_Rd,max = (α_cw · b_w · z · ν₁ · f_cd) / (cot θ + tan θ)',
      expected: vRdMaxKn,
      tol: 28,
      unit: 'kN',
      hint: `300 × 405 × ${nu1} × 20 / 2 = ${Math.round(bw * z * nu1 * fcd / 2)} N ≈ ${vRdMaxKn} kN (cumple sobradamente).`,
    },
    {
      title: '4. Cuantía de cercos A_sw / s (cm²/m)',
      prompt: 'Para V_Ed = 165 kN, z = 405 mm, f_ywd = 434,8 MPa y θ = 45° (cot θ = 1). Expresa A_sw/s en cm² por metro de viga.',
      formula: 'A_sw / s = V_Ed / (z · f_ywd · cot θ)',
      expected: aswPerM,
      tol: 0.85,
      unit: 'cm²/m',
      hint: `165 000 / (405 × 434,8) = 0,937 mm²/mm = 937 mm²/m = ${aswPerM} cm²/m (con cercos 2r Ø8 = 1,01 cm² → s ≈ 10 cm).`,
    },
    {
      title: '5. Separación máxima longitudinal s_max (mm)',
      prompt: 'Comprueba la separación máxima reglamentaria entre cercos verticales según canto útil d = 450 mm (sin límite de torsión).',
      formula: 's_l,max = 0,75 · d · (1 + cot α)',
      expected: sMax,
      tol: 10,
      unit: 'mm',
      hint: 'Para cercos verticales (α = 90°, cot α = 0): 0,75 × 450 = 337,5 ≈ 338 mm.',
    },
  ];
}

function buildZapataSteps(): TutorStep[] {
  // Pilar 35×35 cm, N_servicio = 820 kN, N_d = 1150 kN, σ_adm = 250 kPa, peso propio +10% => 820*1.1 = 902 / 250 = 3.61 m² -> B = 1.90 m (adopta 200 cm)
  const areaReq = +(820 * 1.1 / 250).toFixed(2); // 3.61 m²
  const sideM = +(Math.sqrt(areaReq)).toFixed(2); // 1.90 m
  const adoptM = 2.0; // adoptamos 2.00 × 2.00 m
  const vCm = Math.round(((adoptM - 0.35) / 2) * 100); // 82.5 cm -> 83 cm
  const hMinCm = Math.round(vCm / 2 + 10); // criterio rigidez v ≤ 2h => h ≥ v/2 ≈ 42 -> 55 cm
  const hAdopt = 55;
  const dCm = 48; // h - 7 cm recubrimiento cimiento
  // Tracción tirante bielas-tirantes: T_d = N_d * (B - 0.7a) / (4 * d) (EHE-08 / CE)
  const tdKn = Math.round((1150 * (2.0 - 0.7 * 0.35)) / (4 * 0.48)); // ~1051 kN -> Wait: N_d*(B-a)/(8*d) for symmetric half = 1150*(1.65)/(8*0.48)=494 kN! Use EHE classic formula
  const tdEhe = Math.round((1150 * (2.0 - 0.35)) / (8 * 0.48)); // 494 kN -> Wait: T_d = (N_d / 8) * (B - 0.7a) / d? Exact EHE-08 Art. 58.4.1.2: T_d = (N_d * (B - 0.7a)) / (8 * d) -> 1150*(2-0.245)/(8*0.48) = 525 kN
  const tdExact = Math.round((1150 * (2.0 - 0.7 * 0.35)) / (8 * 0.48)); // 526 kN
  const asCm2 = +((tdExact * 1000) / (434.8 * 100)).toFixed(2); // 12.09 cm²

  // silence unused
  void tdKn;
  void tdEhe;

  return [
    {
      title: '1. Superficie necesaria de planta A_req (m²)',
      prompt: 'Pilar 35×35 cm con axil en servicio N_k = 820 kN (+10 % de peso propio zapata) y tensión admisible σ_adm = 250 kPa. Calcula el área mínima.',
      formula: 'A_req = (1,10 · N_k) / σ_adm',
      expected: areaReq,
      tol: 0.15,
      unit: 'm²',
      hint: `1,10 × 820 = 902 kN → divide entre 250 kN/m² = ${areaReq} m².`,
    },
    {
      title: '2. Lado teórico mínimo B_min (m)',
      prompt: `Para una zapata cuadrada, calcula B_min = √A_req (después adoptaremos múltiplo constructivo B = 2,00 m).`,
      formula: 'B_min = √A_req',
      expected: sideM,
      tol: 0.08,
      unit: 'm',
      hint: `√${areaReq} = ${sideM} m → adoptamos B = 2,00 m.`,
    },
    {
      title: '3. Vuelo constructivo v (cm)',
      prompt: `Adoptada zapata cuadrada B = 2,00 m con pilar centrado a = 0,35 m. Calcula el vuelo v en cm.`,
      formula: 'v = (B − a) / 2',
      expected: vCm,
      tol: 2,
      unit: 'cm',
      hint: `(200 − 35) / 2 = 82,5 ≈ ${vCm} cm.`,
    },
    {
      title: '4. Canto mínimo de zapata rígida h_rig (cm)',
      prompt: 'Para que trabaje en régimen de zapata rígida (bielas y tirantes sin punzonamiento crítico): v ≤ 2·h, más recubrimiento de cimiento.',
      formula: 'h_min ≈ v / 2 + 10 cm (canto adoptado: 55 cm · d = 48 cm)',
      expected: hMinCm,
      tol: 6,
      unit: 'cm',
      hint: `83 / 2 + 10 ≈ ${hMinCm} cm. Adoptamos h = ${hAdopt} cm (canto útil d = ${dCm} cm).`,
    },
    {
      title: '5. Armadura inferior por dirección A_s (cm²)',
      prompt: `Con N_d = 1 150 kN, B = 2,00 m, a = 0,35 m, d = 0,48 m: T_d = N_d·(B − 0,7a) / (8·d) = ${tdExact} kN. Obtén A_s para B 500 SD (f_yd = 434,8 MPa).`,
      formula: 'A_s = T_d / f_yd',
      expected: asCm2,
      tol: 0.9,
      unit: 'cm²',
      hint: `${tdExact} kN / 43,48 kN/cm² = ${asCm2} cm² (equivale a 8 Ø14 = 12,32 cm² c/25 cm en ambas direcciones).`,
    },
  ];
}

export const ConcreteCalcTutor: React.FC = () => {
  const [moduleId, setModuleId] = useState<TutorModuleId>('dosificacion');
  const [exId, setExId] = useState('ex1');
  const [stepIdx, setStepIdx] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showTables, setShowTables] = useState(true);
  const [solved, setSolved] = useState<number[]>([]);

  const ex = DOSAGE_EXERCISES.find((x) => x.id === exId) ?? DOSAGE_EXERCISES[0];
  const meta = MODULE_META.find((m) => m.id === moduleId) ?? MODULE_META[0];

  const steps = useMemo(() => {
    if (moduleId === 'flexion') return buildFlexionSteps();
    if (moduleId === 'cortante') return buildCortanteSteps();
    if (moduleId === 'zapata') return buildZapataSteps();
    return buildDosageSteps(ex);
  }, [moduleId, ex]);

  const current = steps[stepIdx] ?? steps[0];

  const resetProgress = () => {
    setStepIdx(0);
    setInputVal('');
    setFeedback(null);
    setShowHint(false);
    setSolved([]);
  };

  const handleSelectModule = (id: TutorModuleId) => {
    setModuleId(id);
    resetProgress();
  };

  const handleSelectEx = (id: string) => {
    setExId(id);
    resetProgress();
  };

  const checkAnswer = () => {
    const parsed = Number(inputVal.replace(',', '.'));
    if (!Number.isFinite(parsed) || inputVal.trim() === '') {
      ambientAudio.playSfx('error');
      setFeedback({ kind: 'err', msg: 'Introduce un número válido (usa punto o coma decimal).' });
      return;
    }
    const diff = Math.abs(parsed - current.expected);
    if (diff <= current.tol) {
      ambientAudio.playSfx('confirm');
      setSolved((p) => (p.includes(stepIdx) ? p : [...p, stepIdx]));
      setFeedback({
        kind: 'ok',
        msg: `CORRECTO · Valor exacto = ${current.expected} ${current.unit}. ${stepIdx < steps.length - 1 ? 'Avanza al siguiente paso.' : '¡Ejercicio completo!'}`,
      });
      if (stepIdx < steps.length - 1) {
        window.setTimeout(() => {
          setStepIdx((i) => Math.min(steps.length - 1, i + 1));
          setInputVal('');
          setShowHint(false);
        }, 650);
      }
    } else {
      ambientAudio.playSfx('error');
      const dir = parsed > current.expected ? 'demasiado ALTO' : 'demasiado BAJO';
      const pct = current.expected !== 0 ? Math.round((Math.abs(parsed - current.expected) / Math.abs(current.expected)) * 100) : 0;
      setFeedback({
        kind: 'err',
        msg: `ERROR (${pct}% desv.) · Tu valor (${parsed}) es ${dir}. Fórmula: ${current.formula}. Revisa la pista o consulta las tablas.`,
      });
      setShowHint(true);
    }
  };

  return (
    <div className="hq-tutor-wrap">
      {/* Module Switcher */}
      <div className="hq-tutor-modbar">
        {MODULE_META.map((m) => (
          <button
            key={m.id}
            type="button"
            className={moduleId === m.id ? 'is-on' : ''}
            onClick={() => handleSelectModule(m.id)}
          >
            <span>{m.label}</span>
            <small>{m.ref}</small>
          </button>
        ))}
      </div>

      <div className="hq-tutor-head">
        <div>
          <span className="hq-tutor-kicker">{meta.kicker}</span>
          <h3>{meta.heading}</h3>
        </div>
        <div className="hq-tutor-ex-row">
          {moduleId === 'dosificacion' && DOSAGE_EXERCISES.map((item) => (
            <button key={item.id} type="button" className={exId === item.id ? 'is-on' : ''} onClick={() => handleSelectEx(item.id)}>
              {item.id.toUpperCase()} · {item.exposure}
            </button>
          ))}
          <button type="button" className={showTables ? 'is-on' : ''} onClick={() => setShowTables((v) => !v)}>
            <Table2 size={14} /> {moduleId === 'dosificacion' ? 'Tablas CE' : 'Ábacos / Const.'}
          </button>
        </div>
      </div>

      <div className="hq-tutor-progress">
        {steps.map((st, idx) => (
          <button
            key={st.title}
            type="button"
            className={`${idx === stepIdx ? 'is-cur' : ''} ${solved.includes(idx) ? 'is-done' : ''}`}
            onClick={() => { setStepIdx(idx); setFeedback(null); setInputVal(''); setShowHint(false); }}
          >
            <span>0{idx + 1}</span>
            <small>{st.unit}</small>
          </button>
        ))}
      </div>

      <div className="hq-tutor-grid">
        <div className="hq-tutor-card">
          <div className="hq-tutor-badge">
            {moduleId === 'dosificacion' ? ex.label : `${meta.label} · ${meta.ref}`}
          </div>
          <h4>{current.title}</h4>
          <p>{current.prompt}</p>
          <code className="hq-tutor-formula">{current.formula}</code>

          <div className="hq-tutor-input-row">
            <input
              type="text"
              inputMode="decimal"
              placeholder={`Tu resultado (${current.unit})`}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') checkAnswer(); }}
            />
            <button type="button" className="hq-tutor-check" onClick={checkAnswer}>
              <Play size={14} /> Verificar
            </button>
            <button type="button" className="hq-tutor-ghost" onClick={() => setShowHint((v) => !v)}>
              <HelpCircle size={14} /> Pista
            </button>
            <button type="button" className="hq-tutor-ghost" onClick={() => { setInputVal(String(current.expected)); setFeedback(null); }}>
              Resolver
            </button>
            <button type="button" className="hq-tutor-ghost" onClick={resetProgress} title="Reiniciar ejercicio">
              <RotateCcw size={14} />
            </button>
          </div>

          {showHint && <div className="hq-tutor-hint"><b>PISTA:</b> {current.hint}</div>}
          {feedback && (
            <div className={`hq-tutor-fb ${feedback.kind === 'ok' ? 'is-ok' : 'is-err'}`}>
              {feedback.kind === 'ok' ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
              <span>{feedback.msg}</span>
            </div>
          )}
        </div>

        {showTables && (
          <div className="hq-tutor-tables">
            {moduleId === 'dosificacion' && (
              <>
                <div className="hq-tutor-tsec">
                  <b>TABLA 1 · Límites Durabilidad (CE Tabla 43.2.1.a)</b>
                  <table>
                    <thead><tr><th>Clase</th><th>EHE</th><th>a/c máx</th><th>C mín</th><th>f_ck mín</th></tr></thead>
                    <tbody>
                      {(['XC1', 'XC2', 'XC3', 'XC4', 'XS1', 'XS2', 'XA2'] as ExposureClassCE[]).map((code) => {
                        const row = CE_EXPOSURE_LIMITS[code];
                        return (
                          <tr key={code} className={ex.exposure === code ? 'is-hl' : ''}>
                            <td><b>{code}</b></td><td>{row.eheEquiv}</td><td>{row.maxWC.toFixed(2)}</td><td>{row.minCementKg}</td><td>{row.minFck}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="hq-tutor-tsec">
                  <b>TABLA 2 · Agua base (L/m³) · Peña / Jiménez Montoya</b>
                  <table>
                    <thead><tr><th>Consist.</th><th>Asiento</th><th>Base (rodado)</th><th>D12</th><th>D20</th><th>D32</th></tr></thead>
                    <tbody>
                      <tr><td>S (Seca)</td><td>0–2 cm</td><td>162</td><td>+18</td><td>0</td><td>−14</td></tr>
                      <tr><td>P (Plástica)</td><td>3–5 cm</td><td>175</td><td>+18</td><td>0</td><td>−14</td></tr>
                      <tr className={ex.consistency === 'B' ? 'is-hl' : ''}><td>B (Blanda)</td><td>6–9 cm</td><td>190</td><td>+18</td><td>0</td><td>−14</td></tr>
                      <tr><td>F (Fluida)</td><td>10–15 cm</td><td>205</td><td>+18</td><td>0</td><td>−14</td></tr>
                    </tbody>
                  </table>
                  <small>Árido de machaqueo: +14 L/m³ sobre rodado. Superplastificante: hasta −20 % de agua.</small>
                </div>
              </>
            )}

            {moduleId === 'flexion' && (
              <>
                <div className="hq-tutor-tsec">
                  <b>TABLA · Parámetros de Cálculo (CE-21 / EC-2)</b>
                  <table>
                    <thead><tr><th>Material</th><th>f_ck / f_yk</th><th>γ</th><th>f_d (MPa)</th></tr></thead>
                    <tbody>
                      <tr className="is-hl"><td><b>HA-30</b></td><td>30 MPa</td><td>1,50</td><td>20,0</td></tr>
                      <tr><td>HA-25</td><td>25 MPa</td><td>1,50</td><td>16,7</td></tr>
                      <tr><td>HA-35</td><td>35 MPa</td><td>1,50</td><td>23,3</td></tr>
                      <tr className="is-hl"><td><b>B 500 SD</b></td><td>500 MPa</td><td>1,15</td><td>434,8</td></tr>
                    </tbody>
                  </table>
                </div>
                <div className="hq-tutor-tsec">
                  <b>DOMINIOS · Momento reducido y áreas de redondos</b>
                  <table>
                    <thead><tr><th>Ø (mm)</th><th>2 barras</th><th>3 barras</th><th>4 barras</th><th>5 barras</th></tr></thead>
                    <tbody>
                      <tr><td>Ø12</td><td>2,26 cm²</td><td>3,39 cm²</td><td>4,52 cm²</td><td>5,65 cm²</td></tr>
                      <tr className="is-hl"><td><b>Ø16</b></td><td>4,02 cm²</td><td>6,03 cm²</td><td>8,04 cm²</td><td><b>10,05 cm²</b></td></tr>
                      <tr className="is-hl"><td><b>Ø20</b></td><td>6,28 cm²</td><td>9,42 cm²</td><td><b>12,57 cm²</b></td><td>15,71 cm²</td></tr>
                    </tbody>
                  </table>
                  <small>Límite dominio 3–4 (armadura simple dúctil): μ_lim = 0,296 · ω_lim = 0,372.</small>
                </div>
              </>
            )}

            {moduleId === 'cortante' && (
              <>
                <div className="hq-tutor-tsec">
                  <b>TABLA · Celosía a Cortante (cot θ = 1,0 · α = 90°)</b>
                  <table>
                    <thead><tr><th>Parámetro</th><th>Valor</th><th>Criterio</th></tr></thead>
                    <tbody>
                      <tr className="is-hl"><td>b_w × d</td><td>300 × 450 mm</td><td>z = 0,9·d = 405 mm</td></tr>
                      <tr><td>f_ck / ν₁</td><td>30 MPa / 0,528</td><td>0,6·(1 − f_ck/250)</td></tr>
                      <tr className="is-hl"><td>V_Ed / V_Rd,max</td><td>165 / 641 kN</td><td>Cumple biela (26%)</td></tr>
                      <tr><td>f_ywd (B500SD)</td><td>434,8 MPa</td><td>CE Anejo 19 §6.2.3</td></tr>
                    </tbody>
                  </table>
                </div>
                <div className="hq-tutor-tsec">
                  <b>ARMADURA TRANSVERSAL · Cercos 2 ramas</b>
                  <table>
                    <thead><tr><th>Estribo</th><th>s = 10 cm</th><th>s = 15 cm</th><th>s = 20 cm</th></tr></thead>
                    <tbody>
                      <tr className="is-hl"><td><b>2r Ø8 (1,01 cm²)</b></td><td><b>10,05 cm²/m</b></td><td>6,70 cm²/m</td><td>5,03 cm²/m</td></tr>
                      <tr><td>2r Ø10 (1,57 cm²)</td><td>15,71 cm²/m</td><td>10,47 cm²/m</td><td>7,85 cm²/m</td></tr>
                    </tbody>
                  </table>
                  <small>s_max longitudinal = min(0,75·d ; 300 mm cuando torsión/EHE).</small>
                </div>
              </>
            )}

            {moduleId === 'zapata' && (
              <>
                <div className="hq-tutor-tsec">
                  <b>TABLA · Zapata Rígida vs Flexible (CE / CTE DB SE-C)</b>
                  <table>
                    <thead><tr><th>Tipología</th><th>Relación v/h</th><th>Método</th></tr></thead>
                    <tbody>
                      <tr className="is-hl"><td><b>Rígida</b></td><td>v ≤ 2·h</td><td>Bielas y tirantes (T_d)</td></tr>
                      <tr><td>Flexible</td><td>v &gt; 2·h</td><td>Flexión en sección S₁ + punz.</td></tr>
                    </tbody>
                  </table>
                </div>
                <div className="hq-tutor-tsec">
                  <b>DATOS DE PROYECTO · Caso Base</b>
                  <table>
                    <thead><tr><th>Variable</th><th>Valor</th><th>Observación</th></tr></thead>
                    <tbody>
                      <tr className="is-hl"><td>N_k / N_d</td><td>820 / 1 150 kN</td><td>Pilar centrado 35×35 cm</td></tr>
                      <tr><td>σ_adm terreno</td><td>250 kPa</td><td>Grava-arena densa</td></tr>
                      <tr className="is-hl"><td>B × B · h (d)</td><td>2,00 × 2,00 · 0,55 m</td><td>d = 0,48 m · rec. 7 cm</td></tr>
                    </tbody>
                  </table>
                  <small>T_d = N_d·(B − 0,7·a)/(8·d). Disposición mínima Ø12 c/20–25 cm en parrilla.</small>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

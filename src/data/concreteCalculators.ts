/* ============================================================================
 * HARQ · BLOQUE B · STRUCTURAL CONCRETE & QUALITY ENGINEERING SOLVERS
 * Grounded in Código Estructural (RD 470/2021), EHE-08, CTE DB-SE-C, LOE and
 * ETSIE / UPV Material & Reinforced Concrete Calculation Courses.
 * ============================================================================ */

export type ExposureClassCE =
  | 'X0'
  | 'XC1'
  | 'XC2'
  | 'XC3'
  | 'XC4'
  | 'XS1'
  | 'XS2'
  | 'XS3'
  | 'XD1'
  | 'XD2'
  | 'XD3'
  | 'XA1'
  | 'XA2'
  | 'XA3';

export type ConsistencyCode = 'S' | 'P' | 'B' | 'F' | 'L';
export type AggregateShape = 'rodado' | 'machaqueo';
export type CementClass = '32.5' | '42.5' | '52.5';

export interface ExposureLimitSpec {
  code: ExposureClassCE;
  eheEquiv: string;
  label: string;
  maxWC: number;
  minCementKg: number;
  minFck: number;
  minCoverMm: number;
}

export const CE_EXPOSURE_LIMITS: Record<ExposureClassCE, ExposureLimitSpec> = {
  X0:  { code: 'X0',  eheEquiv: 'I (sin armar)', label: 'Sin riesgo corrosión (hormigón en masa)', maxWC: 0.65, minCementKg: 200, minFck: 20, minCoverMm: 20 },
  XC1: { code: 'XC1', eheEquiv: 'I / IIb', label: 'Seco o permanentemente húmedo (interiores)', maxWC: 0.60, minCementKg: 260, minFck: 25, minCoverMm: 25 },
  XC2: { code: 'XC2', eheEquiv: 'IIa', label: 'Húmedo, raramente seco (cimentaciones)', maxWC: 0.60, minCementKg: 280, minFck: 25, minCoverMm: 30 },
  XC3: { code: 'XC3', eheEquiv: 'IIb', label: 'Humedad moderada (exteriores protegidos)', maxWC: 0.55, minCementKg: 280, minFck: 30, minCoverMm: 30 },
  XC4: { code: 'XC4', eheEquiv: 'IIa', label: 'Ciclos humedad-secado (fachadas, cubiertas)', maxWC: 0.55, minCementKg: 300, minFck: 30, minCoverMm: 35 },
  XS1: { code: 'XS1', eheEquiv: 'IIIa', label: 'Ambiente marino aéreo (< 5 km costa)', maxWC: 0.50, minCementKg: 300, minFck: 30, minCoverMm: 40 },
  XS2: { code: 'XS2', eheEquiv: 'IIIb', label: 'Sumergido permanentemente en agua de mar', maxWC: 0.45, minCementKg: 325, minFck: 35, minCoverMm: 45 },
  XS3: { code: 'XS3', eheEquiv: 'IIIc', label: 'Zona de mareas y salpicaduras marinas', maxWC: 0.45, minCementKg: 350, minFck: 35, minCoverMm: 50 },
  XD1: { code: 'XD1', eheEquiv: 'IV', label: 'Cloruros no marinos, humedad moderada', maxWC: 0.50, minCementKg: 300, minFck: 30, minCoverMm: 40 },
  XD2: { code: 'XD2', eheEquiv: 'IV', label: 'Cloruros no marinos, húmedo (piscinas)', maxWC: 0.50, minCementKg: 325, minFck: 30, minCoverMm: 45 },
  XD3: { code: 'XD3', eheEquiv: 'IV', label: 'Cloruros no marinos, ciclos humedad-secado', maxWC: 0.45, minCementKg: 350, minFck: 35, minCoverMm: 50 },
  XA1: { code: 'XA1', eheEquiv: 'Qa', label: 'Ataque químico débil (sulfatos/suelos)', maxWC: 0.50, minCementKg: 300, minFck: 30, minCoverMm: 35 },
  XA2: { code: 'XA2', eheEquiv: 'Qb', label: 'Ataque químico medio (cemento SR)', maxWC: 0.50, minCementKg: 325, minFck: 35, minCoverMm: 40 },
  XA3: { code: 'XA3', eheEquiv: 'Qc', label: 'Ataque químico fuerte (cemento SR + baja a/c)', maxWC: 0.45, minCementKg: 350, minFck: 35, minCoverMm: 45 },
};

/* ============================================================================
 * 1. CONCRETE DOSAGE CALCULATOR — 2 OR 3 AGGREGATES (BOLOMEY / PEÑA-JIMÉNEZ MONTOYA)
 * ============================================================================ */

export interface DosageInput {
  fck: number;                     // 25..50 MPa
  exposure: ExposureClassCE;
  consistency: ConsistencyCode;
  dMaxMm: 12 | 16 | 20 | 25 | 32;
  aggregateShape: AggregateShape;
  cementClass: CementClass;
  aggregateCount: 2 | 3;           // 2 áridos (Arena 0/4 + Grava) ó 3 áridos (Arena 0/4 + Gravilla 4/12 + Grava 12/20)
  superplastPct: number;           // 0..1.5 % sobre peso cemento
  batchLiters: number;             // 25, 50, 100, 1000 (1 m³)
}

export interface SieveCurvePoint {
  sieveMm: number;
  label: string;
  bolomeyIdeal: number;
  mixPassing: number;
  sandPassing: number;
  midPassing?: number;
  coarsePassing: number;
}

export interface DosageResult {
  designation: string;
  fckEffective: number;
  fcmTarget: number;
  wcStrength: number;
  wcDurability: number;
  wcAdopted: number;
  durabilityGoverns: boolean;
  waterLitersM3: number;
  cementKgM3: number;
  admixtureKgM3: number;
  sandPct: number;
  midGravelPct: number;
  coarseGravelPct: number;
  sandKgM3: number;
  midGravelKgM3: number;
  coarseGravelKgM3: number;
  totalAggregateKgM3: number;
  freshDensityKgM3: number;
  airPct: number;
  bolomeyParamA: number;
  sieveCurve: SieveCurvePoint[];
  batchScale: {
    liters: number;
    cementKg: number;
    waterL: number;
    admixtureG: number;
    sandKg: number;
    midGravelKg: number;
    coarseGravelKg: number;
  };
  warnings: string[];
  compliant: boolean;
}

const STANDARD_SIEVES = [0.125, 0.25, 0.5, 1, 2, 4, 8, 12.5, 16, 20, 31.5];

// Typical Spanish quarry passing curves (% passing each UNE-EN 933-1 sieve)
const CURVE_SAND_0_4 =     [4, 12, 28, 52, 76, 97, 100, 100, 100, 100, 100];
const CURVE_GRAVILLA_4_12 = [0, 0,  0,  0,  2,  10, 56,  96,  100, 100, 100];
const CURVE_GRAVA_12_20 =   [0, 0,  0,  0,  0,  1,  5,   22,  64,  97,  100];
const CURVE_GRAVA_4_20 =    [0, 0,  0,  0,  1,  5,  26,  54,  78,  98,  100];

export function solveConcreteDosage(input: DosageInput): DosageResult {
  const exp = CE_EXPOSURE_LIMITS[input.exposure];
  const warnings: string[] = [];

  const fckEffective = Math.max(input.fck, exp.minFck);
  if (input.fck < exp.minFck) {
    warnings.push(`La exposición ${exp.code} exige f_ck ≥ ${exp.minFck} MPa (RD 470/2021 Tabla 43.2.1.a). Se ajusta a ${exp.minFck} MPa.`);
  }

  // Target mean strength f_cm (Jiménez Montoya / CE statistical margin)
  const fcmTarget = +(fckEffective * 1.15 + 3.5).toFixed(1);

  // Jiménez Montoya K coefficient (cement class + aggregate shape)
  const kBase = input.cementClass === '32.5' ? 0.045 : input.cementClass === '42.5' ? 0.036 : 0.031;
  const kShape = input.aggregateShape === 'machaqueo' ? 0.88 : 1.0;
  const K = kBase * kShape;

  // C/A = K * fcm + 0.5 => A/C = 1 / (K * fcm + 0.5)
  const wcStrength = +(1 / (K * fcmTarget + 0.5)).toFixed(3);
  const wcDurability = exp.maxWC;
  const wcAdopted = Math.max(0.32, Math.min(wcStrength, wcDurability));
  const durabilityGoverns = wcDurability < wcStrength;

  // Base mixing water (L/m³) per consistency & D_max (Peña-Jiménez Montoya table)
  const baseWaterByCons: Record<ConsistencyCode, number> = { S: 162, P: 175, B: 190, F: 205, L: 218 };
  const dMaxAdj: Record<number, number> = { 12: 18, 16: 8, 20: 0, 25: -7, 32: -14 };
  const shapeWaterAdj = input.aggregateShape === 'machaqueo' ? 14 : 0;
  const rawWater = baseWaterByCons[input.consistency] + (dMaxAdj[input.dMaxMm] ?? 0) + shapeWaterAdj;

  // Superplasticizer water reduction (up to 18% for 1.5% polycarboxylate Sika ViscoCrete)
  const waterReductionFactor = 1 - Math.min(0.20, input.superplastPct * 0.125);
  const waterLitersM3 = Math.round(rawWater * waterReductionFactor);

  // Cement mass (kg/m³), respecting minimum durability cement & practical upper cap 500 kg/m³
  let cementKgM3 = Math.round(waterLitersM3 / wcAdopted);
  if (cementKgM3 < exp.minCementKg) {
    cementKgM3 = exp.minCementKg;
    warnings.push(`Cemento incrementado al mínimo por durabilidad (${exp.minCementKg} kg/m³ para ${exp.code}).`);
  }
  const actualWC = +(waterLitersM3 / cementKgM3).toFixed(3);
  if (cementKgM3 > 460) {
    warnings.push(`Contenido de cemento elevado (${cementKgM3} kg/m³): riesgo de retracción térmica; se recomienda aumentar superplastificante.`);
  }

  const admixtureKgM3 = +((cementKgM3 * input.superplastPct) / 100).toFixed(2);

  // Absolute volumes (1000 L = V_cement + V_water + V_air + V_aggregates)
  const airPct = input.dMaxMm <= 12 ? 2.5 : input.dMaxMm <= 20 ? 1.8 : 1.3;
  const volAir = airPct * 10; // L
  const volCement = cementKgM3 / 3.12; // ρ_c ≈ 3.12 kg/L
  const volWater = waterLitersM3;
  const volAgg = Math.max(580, 1000 - volCement - volWater - volAir);

  // Bolomey parabola parameter 'a' (Jiménez Montoya)
  const aBase = input.consistency === 'S' ? 8 : input.consistency === 'P' ? 10 : input.consistency === 'B' ? 11 : 12;
  const bolomeyParamA = aBase + (input.aggregateShape === 'machaqueo' ? 2 : 0);

  // Ideal Bolomey curve including cement fines (adjusted to aggregate-only passing curve)
  const dMax = input.dMaxMm;
  const idealBolomey = STANDARD_SIEVES.map((d) => {
    if (d >= dMax) return 100;
    return Math.min(100, +(bolomeyParamA + (100 - bolomeyParamA) * Math.sqrt(d / dMax)).toFixed(1));
  });

  // Optimize aggregate proportions (2 or 3 fractions) to match Bolomey ideal curve via grid search least-squares
  let bestSand = 0.42;
  let bestMid = 0.0;
  let bestCoarse = 0.58;
  let bestErr = Infinity;

  if (input.aggregateCount === 2) {
    for (let s = 0.25; s <= 0.62; s += 0.01) {
      const c = 1 - s;
      let err = 0;
      for (let i = 0; i < STANDARD_SIEVES.length; i++) {
        if (STANDARD_SIEVES[i] > dMax) continue;
        const pass = s * CURVE_SAND_0_4[i] + c * CURVE_GRAVA_4_20[i];
        const diff = pass - idealBolomey[i];
        err += diff * diff;
      }
      if (err < bestErr) {
        bestErr = err;
        bestSand = s;
        bestMid = 0;
        bestCoarse = c;
      }
    }
  } else {
    for (let s = 0.28; s <= 0.56; s += 0.02) {
      for (let m = 0.14; m <= 0.45; m += 0.02) {
        const c = 1 - s - m;
        if (c < 0.14) continue;
        let err = 0;
        for (let i = 0; i < STANDARD_SIEVES.length; i++) {
          if (STANDARD_SIEVES[i] > dMax) continue;
          const pass = s * CURVE_SAND_0_4[i] + m * CURVE_GRAVILLA_4_12[i] + c * CURVE_GRAVA_12_20[i];
          const diff = pass - idealBolomey[i];
          err += diff * diff;
        }
        if (err < bestErr) {
          bestErr = err;
          bestSand = s;
          bestMid = m;
          bestCoarse = c;
        }
      }
    }
  }

  const rhoSand = 2.63;
  const rhoGravel = 2.68;
  const sandKgM3 = Math.round(volAgg * bestSand * rhoSand);
  const midGravelKgM3 = Math.round(volAgg * bestMid * rhoGravel);
  const coarseGravelKgM3 = Math.round(volAgg * bestCoarse * rhoGravel);
  const totalAggregateKgM3 = sandKgM3 + midGravelKgM3 + coarseGravelKgM3;
  const freshDensityKgM3 = Math.round(cementKgM3 + waterLitersM3 + totalAggregateKgM3 + admixtureKgM3);

  const sieveCurve: SieveCurvePoint[] = STANDARD_SIEVES.map((sieveMm, i) => {
    const mixPassing = input.aggregateCount === 2
      ? bestSand * CURVE_SAND_0_4[i] + bestCoarse * CURVE_GRAVA_4_20[i]
      : bestSand * CURVE_SAND_0_4[i] + bestMid * CURVE_GRAVILLA_4_12[i] + bestCoarse * CURVE_GRAVA_12_20[i];
    return {
      sieveMm,
      label: sieveMm < 1 ? `${sieveMm}` : `${sieveMm}`,
      bolomeyIdeal: idealBolomey[i],
      mixPassing: +mixPassing.toFixed(1),
      sandPassing: CURVE_SAND_0_4[i],
      midPassing: input.aggregateCount === 3 ? CURVE_GRAVILLA_4_12[i] : undefined,
      coarsePassing: input.aggregateCount === 2 ? CURVE_GRAVA_4_20[i] : CURVE_GRAVA_12_20[i],
    };
  });

  const scale = input.batchLiters / 1000;
  const prefix = input.exposure === 'X0' ? 'HM' : 'HA';
  const designation = `${prefix}-${fckEffective}/${input.consistency}/${input.dMaxMm}/${input.exposure}`;

  return {
    designation,
    fckEffective,
    fcmTarget,
    wcStrength,
    wcDurability,
    wcAdopted: actualWC,
    durabilityGoverns,
    waterLitersM3,
    cementKgM3,
    admixtureKgM3,
    sandPct: Math.round(bestSand * 100),
    midGravelPct: Math.round(bestMid * 100),
    coarseGravelPct: Math.round(bestCoarse * 100),
    sandKgM3,
    midGravelKgM3,
    coarseGravelKgM3,
    totalAggregateKgM3,
    freshDensityKgM3,
    airPct,
    bolomeyParamA,
    sieveCurve,
    batchScale: {
      liters: input.batchLiters,
      cementKg: +(cementKgM3 * scale).toFixed(2),
      waterL: +(waterLitersM3 * scale).toFixed(2),
      admixtureG: Math.round(admixtureKgM3 * scale * 1000),
      sandKg: +(sandKgM3 * scale).toFixed(2),
      midGravelKg: +(midGravelKgM3 * scale).toFixed(2),
      coarseGravelKg: +(coarseGravelKgM3 * scale).toFixed(2),
    },
    warnings,
    compliant: actualWC <= exp.maxWC && cementKgM3 >= exp.minCementKg && fckEffective >= exp.minFck,
  };
}

/* ============================================================================
 * 2. STRUCTURAL ELU SOLVERS (BEAM FLEXURE, BEAM SHEAR, COLUMN BUCKLING, FOOTING)
 * Código Estructural (RD 470/2021 Anejo 19 / EC2) & CTE DB-SE-C
 * ============================================================================ */

export interface BeamFlexureInput {
  bCm: number;
  hCm: number;
  coverCm: number;
  fck: number;
  fyk: 400 | 500;
  mEdKnm: number;
}

export interface BeamFlexureResult {
  dCm: number;
  fcdMpa: number;
  fydMpa: number;
  mu: number;
  muLim: number;
  xi: number;          // x / d
  xCm: number;
  domain: string;
  asReqCm2: number;
  asCompCm2: number;
  asMinCm2: number;
  asAdoptedCm2: number;
  proposedBars: string;
  needsCompressionSteel: boolean;
  compliant: boolean;
}

function proposeCommercialBars(areaCm2: number): { label: string; area: number } {
  const diams = [10, 12, 16, 20, 25];
  let best = { label: '2Ø12', area: 2.26 };
  let bestExcess = Infinity;
  for (const d of diams) {
    const a1 = (Math.PI * (d / 10) * (d / 10)) / 4;
    for (let n = 2; n <= 8; n++) {
      const tot = n * a1;
      if (tot >= areaCm2 && tot - areaCm2 < bestExcess) {
        bestExcess = tot - areaCm2;
        best = { label: `${n}Ø${d} (${tot.toFixed(2)} cm²)`, area: +tot.toFixed(2) };
      }
    }
  }
  return best;
}

export function solveBeamFlexure(inp: BeamFlexureInput): BeamFlexureResult {
  const dCm = Math.max(10, inp.hCm - inp.coverCm - 1.6); // cover + stirrup + 0.5*Ø
  const fcd = +(inp.fck / 1.5).toFixed(2);
  const fyd = +(inp.fyk / 1.15).toFixed(1);
  // Rectangular stress block (CE Anejo 19: λ = 0.8, η = 1.0 for fck <= 50)
  const bM = inp.bCm / 100;
  const dM = dCm / 100;
  const u0 = fcd * 1000 * bM * dM * dM; // kN·m reference capacity
  const mu = +(inp.mEdKnm / u0).toFixed(4);
  const xiLim = 0.45; // ductile limit EC2 / CE for redistribution
  const muLim = +(0.8 * xiLim * (1 - 0.4 * xiLim)).toFixed(4); // ~0.2952

  let xi = 0;
  let asReqCm2 = 0;
  let asCompCm2 = 0;
  const needsCompressionSteel = mu > muLim;

  if (!needsCompressionSteel) {
    const disc = Math.max(0.001, 1 - 2 * mu);
    const omega = 1 - Math.sqrt(disc);
    xi = +(omega / 0.8).toFixed(3);
    const zM = dM * (1 - 0.4 * xi);
    asReqCm2 = +((inp.mEdKnm / (zM * fyd * 1000)) * 10000).toFixed(2);
  } else {
    xi = xiLim;
    const mLim = muLim * u0;
    const zLim = dM * (1 - 0.4 * xiLim);
    const dPrimeM = (inp.coverCm + 1.6) / 100;
    const mExcess = inp.mEdKnm - mLim;
    asCompCm2 = +((mExcess / ((dM - dPrimeM) * fyd * 1000)) * 10000).toFixed(2);
    asReqCm2 = +(((mLim / (zLim * fyd * 1000)) * 10000) + asCompCm2).toFixed(2);
  }

  // Minimum geometric & mechanical tension reinforcement (CE Anejo 19)
  const fctm = 0.3 * Math.pow(inp.fck, 2 / 3);
  const asMinCm2 = +(Math.max(0.26 * (fctm / inp.fyk) * inp.bCm * dCm, 0.0013 * inp.bCm * dCm)).toFixed(2);
  const asAdoptedCm2 = Math.max(asReqCm2, asMinCm2);
  const proposed = proposeCommercialBars(asAdoptedCm2);

  let domain = 'Dominio 2 (Acero al 10‰ · Rotura muy dúctil)';
  if (xi > 0.259 && xi <= 0.45) domain = 'Dominio 3 dúctil (ε_c = 3,5‰ · Acero plastificado)';
  else if (xi > 0.45) domain = 'Límite dúctil excedido · Requiere armadura de compresión A_s\'';

  return {
    dCm: +dCm.toFixed(1),
    fcdMpa: fcd,
    fydMpa: fyd,
    mu,
    muLim,
    xi,
    xCm: +(xi * dCm).toFixed(1),
    domain,
    asReqCm2,
    asCompCm2,
    asMinCm2,
    asAdoptedCm2: +asAdoptedCm2.toFixed(2),
    proposedBars: proposed.label,
    needsCompressionSteel,
    compliant: mu <= 0.45, // excessive crushing if > 0.45
  };
}

export interface BeamShearInput {
  bwCm: number;
  dCm: number;
  fck: number;
  fyk: 400 | 500;
  vEdKn: number;
  aslCm2: number;
  cotTheta: number; // 1.0 .. 2.5 (CE Anejo 19)
}

export interface BeamShearResult {
  vRdcKn: number;
  vRdMaxKn: number;
  needsStirrupsCalc: boolean;
  aswOverSCm2m: number;
  stirrupProposal: string;
  sMaxCm: number;
  strutCompliant: boolean;
}

export function solveBeamShear(inp: BeamShearInput): BeamShearResult {
  const fcd = inp.fck / 1.5;
  const fyd = Math.min(400, inp.fyk / 1.15); // CE shear steel limit
  const dMm = inp.dCm * 10;
  const bwMm = inp.bwCm * 10;
  const k = Math.min(2.0, 1 + Math.sqrt(200 / dMm));
  const rhoL = Math.min(0.02, (inp.aslCm2 * 100) / (bwMm * dMm));
  const cRdc = 0.18 / 1.5;
  const vMin = 0.035 * Math.pow(k, 1.5) * Math.sqrt(inp.fck);
  const vRdcN = Math.max(cRdc * k * Math.pow(100 * rhoL * inp.fck, 1 / 3), vMin) * bwMm * dMm;
  const vRdcKn = +(vRdcN / 1000).toFixed(1);

  // Compression strut limit V_Rd,max
  const nu1 = 0.6 * (1 - inp.fck / 250);
  const zMm = 0.9 * dMm;
  const cotT = Math.max(1, Math.min(2.5, inp.cotTheta));
  const tanT = 1 / cotT;
  const vRdMaxKn = +(((bwMm * zMm * nu1 * fcd) / (cotT + tanT)) / 1000).toFixed(1);

  const strutCompliant = inp.vEdKn <= vRdMaxKn;
  const needsStirrupsCalc = inp.vEdKn > vRdcKn;
  const rhoWmin = (0.08 * Math.sqrt(inp.fck)) / inp.fyk;
  const aswMinCm2m = rhoWmin * inp.bwCm * 100;

  let aswReqCm2m = aswMinCm2m;
  if (needsStirrupsCalc) {
    // V_Rd,s = (A_sw/s) * z * f_yd * cot(theta)
    const aswMm2Mm = (inp.vEdKn * 1000) / (zMm * fyd * cotT);
    aswReqCm2m = Math.max(aswMinCm2m, aswMm2Mm * 10);
  }

  const sMaxCm = Math.min(30, Math.floor(0.75 * inp.dCm));
  // Propose 2-leg Ø6, Ø8 or Ø10 stirrups
  let stirrupProposal = `Ø8 c/${sMaxCm} cm (2 ramas)`;
  for (const diam of [6, 8, 10]) {
    const a2 = 2 * ((Math.PI * (diam / 10) * (diam / 10)) / 4);
    const sCalc = Math.floor((a2 / aswReqCm2m) * 100);
    const sUse = Math.min(sMaxCm, Math.max(7, sCalc));
    if (sCalc >= 10 || diam === 10) {
      stirrupProposal = `Ø${diam} c/${sUse} cm (2 ramas · ${((a2 / sUse) * 100).toFixed(2)} cm²/m)`;
      break;
    }
  }

  return {
    vRdcKn,
    vRdMaxKn,
    needsStirrupsCalc,
    aswOverSCm2m: +aswReqCm2m.toFixed(2),
    stirrupProposal,
    sMaxCm,
    strutCompliant,
  };
}

export interface ColumnBucklingInput {
  bCm: number;
  hCm: number;
  heightM: number;
  beta: number; // 0.7 empotrado-articulado, 1.0 biarticulado, 2.0 ménsula
  nEdKn: number;
  mEdKnm: number;
  fck: number;
  fyk: 400 | 500;
}

export interface ColumnBucklingResult {
  l0M: number;
  slenderness: number;
  lambdaLim: number;
  needsSecondOrder: boolean;
  eTotalCm: number;
  mTotalKnm: number;
  asReqCm2: number;
  asMinCm2: number;
  proposedRebar: string;
  stirrups: string;
  utilizationPct: number;
  compliant: boolean;
}

export function solveColumnBuckling(inp: ColumnBucklingInput): ColumnBucklingResult {
  const fcd = inp.fck / 1.5;
  const fyd = inp.fyk / 1.15;
  const acCm2 = inp.bCm * inp.hCm;
  const minDim = Math.min(inp.bCm, inp.hCm);
  const l0M = +(inp.heightM * inp.beta).toFixed(2);
  const iRadiusCm = minDim / Math.sqrt(12);
  const slenderness = +((l0M * 100) / iRadiusCm).toFixed(1);

  const nRel = (inp.nEdKn * 1000) / (acCm2 * 100 * fcd); // normalized axial load ν
  const lambdaLim = +(20 * 0.7 * 1.1 * 0.7 / Math.sqrt(Math.max(0.1, nRel))).toFixed(1);
  const needsSecondOrder = slenderness > lambdaLim;

  const e0Cm = (inp.mEdKnm / Math.max(1, inp.nEdKn)) * 100;
  const eMinCm = Math.max(2.0, minDim / 30);
  const e2Cm = needsSecondOrder ? +((0.004 * l0M * l0M * 100) / 10).toFixed(2) : 0;
  const eTotalCm = +(Math.max(e0Cm, eMinCm) + e2Cm).toFixed(2);
  const mTotalKnm = +((inp.nEdKn * eTotalCm) / 100).toFixed(1);

  // Simplified interaction estimation for symmetric reinforcement
  const nConcKn = (0.85 * acCm2 * 100 * fcd) / 1000;
  const dCm = inp.hCm - 4.5;
  const asAxial = Math.max(0, ((inp.nEdKn - nConcKn * 0.78) * 1000) / fyd / 100);
  const asBend = ((mTotalKnm * 1e6) / (0.8 * dCm * 10 * fyd)) / 100 * 2;
  const asMinCm2 = +(Math.max(0.004 * acCm2, (0.1 * inp.nEdKn * 1000) / fyd / 100)).toFixed(2);
  const asReqCm2 = +Math.max(asMinCm2, asAxial + asBend * 0.65).toFixed(2);

  const barOpts = [
    { n: 4, d: 12 }, { n: 4, d: 16 }, { n: 6, d: 16 }, { n: 8, d: 16 },
    { n: 8, d: 20 }, { n: 12, d: 20 }, { n: 12, d: 25 },
  ];
  let chosen = barOpts[barOpts.length - 1];
  for (const o of barOpts) {
    const area = o.n * Math.PI * Math.pow(o.d / 20, 2);
    if (area >= asReqCm2) { chosen = o; break; }
  }
  const chosenArea = +(chosen.n * Math.PI * Math.pow(chosen.d / 20, 2)).toFixed(2);
  const sCercos = Math.min(30, minDim, Math.round(15 * (chosen.d / 10)));
  const maxCapacityKn = (0.85 * acCm2 * 100 * fcd + chosenArea * 100 * fyd) / 1000;
  const utilizationPct = Math.round((inp.nEdKn / Math.max(1, maxCapacityKn)) * 100 + (mTotalKnm / Math.max(1, maxCapacityKn * (inp.hCm / 200))) * 35);

  return {
    l0M,
    slenderness,
    lambdaLim,
    needsSecondOrder,
    eTotalCm,
    mTotalKnm,
    asReqCm2,
    asMinCm2,
    proposedRebar: `${chosen.n}Ø${chosen.d} (${chosenArea} cm²)`,
    stirrups: `Ø${chosen.d >= 20 ? 8 : 6} c/${sCercos} cm`,
    utilizationPct: Math.min(180, utilizationPct),
    compliant: utilizationPct <= 100 && asReqCm2 <= 0.04 * acCm2,
  };
}

export interface FootingInput {
  nkKn: number;          // Carga característica servicio
  ndKn: number;          // Carga mayorada ELU
  sigmaAdmKpa: number;   // Tensión admisible terreno (kPa = kN/m²)
  colCm: number;         // Pilar cuadrado a x a (cm)
  hCm: number;           // Canto de la zapata (cm)
  fck: number;
  fyk: 400 | 500;
}

export interface FootingResult {
  sideM: number;
  overhangCm: number;
  footingType: 'Zapata Rígida (v ≤ 2h · Bielas y Tirantes)' | 'Zapata Flexible (v > 2h · Flexión)';
  sigmaActualKpa: number;
  tensionTdKn: number;
  asReqCm2: number;
  rebarGrid: string;
  compliant: boolean;
}

export function solveIsolatedFooting(inp: FootingInput): FootingResult {
  // Include ~8% self-weight for service check
  const reqAreaM2 = (inp.nkKn * 1.08) / Math.max(50, inp.sigmaAdmKpa);
  const sideM = +(Math.ceil(Math.sqrt(reqAreaM2) * 20) / 20).toFixed(2); // rounded to 5 cm
  const sigmaActualKpa = +((inp.nkKn * 1.08) / (sideM * sideM)).toFixed(1);
  const overhangCm = +(((sideM * 100) - inp.colCm) / 2).toFixed(1);
  const isRigid = overhangCm <= 2 * inp.hCm;
  const dCm = Math.max(25, inp.hCm - 7.5); // 7 cm cover on lean concrete

  const fyd = inp.fyk / 1.15;
  let tensionTdKn = 0;
  if (isRigid) {
    // CE / Jiménez Montoya strut-and-tie: T_d = N_d * (A - a) / (8 * 0.85 * d)
    tensionTdKn = +((inp.ndKn * (sideM * 100 - inp.colCm)) / (8 * 0.85 * dCm)).toFixed(1);
  } else {
    // Flexible footing bending at reference section 0.15*a inside column face
    const vRefM = (overhangCm + 0.15 * inp.colCm) / 100;
    const qEd = inp.ndKn / (sideM * sideM);
    const mEd = (qEd * sideM * vRefM * vRefM) / 2;
    tensionTdKn = +(mEd / (0.85 * (dCm / 100))).toFixed(1);
  }

  const asMinCm2 = +(0.0018 * (sideM * 100) * inp.hCm).toFixed(2);
  const asReqCm2 = +Math.max(asMinCm2, (tensionTdKn * 1000) / fyd / 100).toFixed(2);
  const asPerMeter = asReqCm2 / sideM;
  let rebarGrid = 'Ø12 c/15 cm en ambas direcciones';
  for (const d of [12, 16, 20]) {
    const a1 = (Math.PI * Math.pow(d / 10, 2)) / 4;
    const s = Math.min(25, Math.max(10, Math.floor((a1 / asPerMeter) * 100)));
    if (s >= 12 || d === 20) {
      rebarGrid = `Parrilla inferior Ø${d} c/${s} cm (ambas dir. · ${(a1 * (100 / s)).toFixed(2)} cm²/m)`;
      break;
    }
  }

  return {
    sideM,
    overhangCm,
    footingType: isRigid
      ? 'Zapata Rígida (v ≤ 2h · Bielas y Tirantes)'
      : 'Zapata Flexible (v > 2h · Flexión)',
    sigmaActualKpa,
    tensionTdKn,
    asReqCm2,
    rebarGrid,
    compliant: sigmaActualKpa <= inp.sigmaAdmKpa && inp.hCm >= 40,
  };
}

/* ============================================================================
 * 3. BUILDING QUALITY CONTROL (LOE · CTE · CÓDIGO ESTRUCTURAL CAP. 13 · EHE-08)
 * ============================================================================ */

export interface QualityDocumentCompareRow {
  question: string;
  planCalidad: string;
  planControlCalidad: string;
  programacionControlCalidad: string;
}

export const QUALITY_DOCS_MATRIX: QualityDocumentCompareRow[] = [
  {
    question: '¿QUÉ ES?',
    planCalidad: 'Documento que plasma la gestión de calidad conforme al Sistema de Gestión de Calidad (ISO 9001) de la empresa constructora para una obra concreta.',
    planControlCalidad: 'Documento que define las especificaciones, criterios y ensayos para el control de calidad dentro del proyecto.',
    programacionControlCalidad: 'Documento que programa el control real a ejecutar en obra según el planning del constructor, el Plan de Control y los suministradores contratados.',
  },
  {
    question: '¿QUIÉN LO HACE?',
    planCalidad: 'Personal responsable de Gestión de Calidad de la empresa constructora.',
    planControlCalidad: 'El Arquitecto Redactor del Proyecto (en obras de edificación).',
    programacionControlCalidad: 'El Director de Ejecución de Obra (D.E.O. / Arquitecto Técnico).',
  },
  {
    question: '¿CUÁNDO SE HACE?',
    planCalidad: 'Una vez firmado el contrato de obra, al planificar la obra en la constructora.',
    planControlCalidad: 'Durante la fase de redacción del Proyecto de Ejecución.',
    programacionControlCalidad: 'Antes del inicio de la obra (conociendo empresas, centrales y planning real).',
  },
  {
    question: '¿QUÉ CONTIENE?',
    planCalidad: 'Prácticas específicas, recursos y secuencia de actividades de gestión de calidad de la empresa.',
    planControlCalidad: 'Niveles de control, controles de materiales, unidades de ejecución, pruebas de servicio, criterios de aceptación/rechazo y valoración económica.',
    programacionControlCalidad: 'Prescripción de materiales, programación cuantificada de lotes y ensayos en obra, y valoración económica detallada.',
  },
  {
    question: '¿ES OBLIGATORIO?',
    planCalidad: 'Voluntario (lo exige el sistema de calidad propio de la empresa).',
    planControlCalidad: 'OBLIGATORIO (CTE Anejo I — contenido del Proyecto de Ejecución).',
    programacionControlCalidad: 'OBLIGATORIO (LOE Art. 13 + CE Cap. 13 + LC-91 / Decreto calidad autonómico).',
  },
  {
    question: '¿A QUÉ DOCUMENTO PERTENECE?',
    planCalidad: 'Formato / registro del Procedimiento de Planificación de la constructora.',
    planControlCalidad: 'Anejo a la Memoria del Proyecto de Ejecución.',
    programacionControlCalidad: 'Documento independiente (se adjunta al Libro de Control de Calidad de Obra).',
  },
];

export type QualityModalityCE = 'dor' | 'cert_disp' | 'sin_distintivo' | 'cien_por_cien';

export interface QualityControlInput {
  modality: QualityModalityCE;
  elementType: 'pilares' | 'forjados' | 'cimentacion';
  volumeM3: number;
  areaM2: number;
  floors: number;
  fck: number;
  batchResultsMpa: number[];     // Resistencia media de cada amasada del lote (ej. 3 ó 6 amasadas)
  withinBatchRangePct: number;   // Dispersión interna r entre probetas de la misma amasada (%)
}

export interface QualityControlResult {
  maxVolPerLot: number;
  maxAreaPerLot: number;
  maxFloorsPerLot: number;
  requiredLots: number;
  batchesPerLot: number;
  dispersionValid: boolean;
  xMean: number;
  xMin: number;
  fEstMpa: number;
  accepted: boolean;
  ruleApplied: string;
  actionRequired: string;
}

export function solveQualityControl(inp: QualityControlInput): QualityControlResult {
  // Código Estructural RD 470/2021 Art. 57.5.2 (tamaños máximos de lote según elemento y distintivo)
  const factorDOR = inp.modality === 'dor' ? 2 : 1; // Con DOR los límites se duplican en CE
  const limits = {
    pilares: { vol: 100 * factorDOR, area: 500 * factorDOR, floors: 2 * factorDOR },
    forjados: { vol: 100 * factorDOR, area: 1000 * factorDOR, floors: 2 * factorDOR },
    cimentacion: { vol: 100 * factorDOR, area: 1000 * factorDOR, floors: 4 * factorDOR },
  }[inp.elementType];

  const lotsByVol = Math.ceil(inp.volumeM3 / limits.vol);
  const lotsByArea = Math.ceil(inp.areaM2 / limits.area);
  const lotsByFloors = Math.ceil(inp.floors / limits.floors);
  const requiredLots = Math.max(1, lotsByVol, lotsByArea, lotsByFloors);

  const batchesPerLot =
    inp.modality === 'dor' ? 1
      : inp.modality === 'cert_disp' ? 3
        : inp.modality === 'sin_distintivo' ? 6
          : Math.max(1, Math.ceil(inp.volumeM3 / 8));

  const sorted = [...inp.batchResultsMpa].filter((v) => v > 0).sort((a, b) => a - b);
  const xMin = sorted[0] ?? inp.fck;
  const xMean = sorted.length ? +(sorted.reduce((a, b) => a + b, 0) / sorted.length).toFixed(2) : inp.fck;

  // Validez de amasada CE Art. 57.5.3: recorrido relativo r <= 13% (para 2 probetas) o 20% (3 probetas)
  const dispersionValid = inp.withinBatchRangePct <= 13;

  let fEstMpa = xMin;
  let accepted = false;
  let ruleApplied = '';

  if (inp.modality === 'dor') {
    // Modalidad 1 (Con Distintivo Oficialmente Reconocido): x_i >= f_ck
    fEstMpa = xMin;
    accepted = xMin >= inp.fck;
    ruleApplied = 'CE Art. 57.5.4.1 (Con DOR): Aceptación si x_i ≥ f_ck';
  } else if (inp.modality === 'cert_disp') {
    // Modalidad 2 (Sin DOR con dispersión certificada, N=3): f_est = x_medio - K_2 * r_c (>= f_ck) y x_min >= f_ck - 4
    const sCert = inp.fck * 0.08;
    fEstMpa = +(xMean - 1.645 * sCert).toFixed(2);
    accepted = fEstMpa >= inp.fck && xMin >= inp.fck - 4;
    ruleApplied = 'CE Art. 57.5.4.2 (N=3, dispersión cert.): f_est ≥ f_ck y x_(1) ≥ f_ck − 4 MPa';
  } else if (inp.modality === 'sin_distintivo') {
    // Modalidad 2 sin cert. (N>=6): f_est = x_1 (ó K_n·x_1) >= f_ck
    const kn = sorted.length >= 6 ? 1.02 : 0.92;
    fEstMpa = +(xMin * kn).toFixed(2);
    accepted = fEstMpa >= inp.fck && xMean >= inp.fck + 3;
    ruleApplied = 'CE Art. 57.5.4.2 (Control estadístico N≥6): f_est ≥ f_ck y x̄ ≥ f_ck + 3 MPa';
  } else {
    // Control 100%
    fEstMpa = xMin;
    accepted = xMin >= inp.fck;
    ruleApplied = 'CE Art. 57.5.4.3 (Control 100%): Todas las amasadas x_i ≥ f_ck';
  }

  let actionRequired = 'LOTE ACEPTADO · Conforme al Código Estructural RD 470/2021. Archivar en Libro de Control de Calidad.';
  if (!dispersionValid) {
    actionRequired = 'ALERTA DE DISPERSIÓN (>13%): Revisar ejecución de probetas / laboratorio antes de validar la amasada (Art. 57.5.3).';
  } else if (!accepted) {
    actionRequired = fEstMpa >= inp.fck * 0.9
      ? 'BAJA MODERADA (0,90·f_ck ≤ f_est < f_ck): Estudio de seguridad por Dirección Facultativa + ensayos de información (testigos UNE-EN 12504-1).'
      : 'RECHAZO GRAVE (f_est < 0,90·f_ck): Ensayos complementarios obligatorios (testigos + ultrasonidos), prueba de carga, refuerzo o demolición.';
  }

  return {
    maxVolPerLot: limits.vol,
    maxAreaPerLot: limits.area,
    maxFloorsPerLot: limits.floors,
    requiredLots,
    batchesPerLot,
    dispersionValid,
    xMean,
    xMin,
    fEstMpa,
    accepted: accepted && dispersionValid,
    ruleApplied,
    actionRequired,
  };
}

/* ============================================================================
 * 4. EXPANDED CONCRETE FAMILIES CATALOG (12 ARCHITECTURAL & STRUCTURAL TYPES)
 * ============================================================================ */

export interface ConcreteTypeSpec {
  id: string;
  code: string;
  name: string;
  densityKgM3: string;
  strengthMpa: string;
  standardRef: string;
  composition: string;
  applications: string;
  accent: string;
}

export const EXPANDED_CONCRETE_TYPES: ConcreteTypeSpec[] = [
  {
    id: 'hm', code: 'HM', name: 'Hormigón en Masa',
    densityKgM3: '2.300–2.400', strengthMpa: '20–30 MPa', standardRef: 'CE Art. 33 · X0',
    composition: 'Cemento + áridos + agua, sin armadura estructural.',
    applications: 'Hormigones de limpieza (HL-150), zapatas macizas, muros de gravedad y presas.',
    accent: '#94a3b8',
  },
  {
    id: 'ha', code: 'HA', name: 'Hormigón Armado',
    densityKgM3: '2.450–2.500', strengthMpa: '25–50 MPa', standardRef: 'CE Título 2 · Anejo 19',
    composition: 'Matriz de hormigón + barras corrugadas B400S / B500S / B500SD trabajando por adherencia.',
    applications: 'Pórticos, forjados reticulares/unidireccionales, muros de sótano, cimentaciones.',
    accent: '#d4af6a',
  },
  {
    id: 'hp', code: 'HP', name: 'Hormigón Pretensado y Postesado',
    densityKgM3: '2.500', strengthMpa: '35–60 MPa', standardRef: 'CE Art. 34 · Y1860S7',
    composition: 'Armaduras activas de alta resistencia (cordones 1860 MPa) tesadas antes o después del fraguado.',
    applications: 'Vigas de grandes luces, tableros de puentes, losas postesadas sin fisuración.',
    accent: '#38bdf8',
  },
  {
    id: 'hac', code: 'HAC', name: 'Hormigón Autocompactante',
    densityKgM3: '2.350–2.450', strengthMpa: '30–70 MPa', standardRef: 'CE Art. 33.6 · UNE-EN 12350-8',
    composition: 'Alto contenido de finos + superplastificante policarboxilato; fluye sin vibrado (escurrimiento SF1–SF3).',
    applications: 'Elementos muy densamente armados, prefabricación arquitectónica vista, rehabilitación.',
    accent: '#22d3ee',
  },
  {
    id: 'har', code: 'HAR', name: 'Hormigón de Alta Resistencia',
    densityKgM3: '2.450–2.550', strengthMpa: '55–100 MPa', standardRef: 'CE Art. 33 · a/c ≤ 0,35',
    composition: 'Humo de sílice (microsílice) + cemento CEM I 52,5 R + áridos machaqueo de alta dureza.',
    applications: 'Pilares esbeltos de rascacielos, arcos de puentes de gran luz, plataformas offshore.',
    accent: '#f59e0b',
  },
  {
    id: 'uhpc', code: 'UHPC', name: 'Hormigón de Ultra Alta Resistencia',
    densityKgM3: '2.500–2.600', strengthMpa: '120–180 MPa', standardRef: 'NF P18-470 / CE Fibras',
    composition: 'Sin árido grueso (cuarzo fino), humo de sílice, microfibras metálicas y relación a/c ≈ 0,20.',
    applications: 'Pasarelas ultradelgadas (3–5 cm), celosías tipo MuCEM Marsella, cubiertas laminares.',
    accent: '#a855f7',
  },
  {
    id: 'hrf', code: 'HRF', name: 'Hormigón Reforzado con Fibras',
    densityKgM3: '2.400–2.500', strengthMpa: '25–50 MPa', standardRef: 'CE Anejo 7 · UNE-EN 14889',
    composition: 'Fibras estructurales de acero (control fisuración/cortante) o polipropileno (fuego/retracción).',
    applications: 'Soleras industriales, dovelas de túneles, pavimentos aeroportuarios y losas sin mallazo.',
    accent: '#f97316',
  },
  {
    id: 'hl', code: 'HL', name: 'Hormigón Estructural Ligero',
    densityKgM3: '1.200–2.000', strengthMpa: '15–40 MPa', standardRef: 'CE Anejo 8 · Arlita',
    composition: 'Áridos ligeros artificiales (arcilla expandida / arlita) o naturales (pumita, puzolana).',
    applications: 'Rehabilitación de forjados antiguos, voladizos de gran vuelo, aislamiento térmico.',
    accent: '#34d399',
  },
  {
    id: 'proyectado', code: 'HP-G', name: 'Hormigón Proyectado (Gunita)',
    densityKgM3: '2.350', strengthMpa: '25–40 MPa', standardRef: 'CE Anejo 9 · UNE-EN 14487',
    composition: 'Proyección neumática a alta velocidad por vía seca o húmeda con acelerantes de fraguado.',
    applications: 'Sostenimiento de taludes y túneles, piscinas gunitadas, refuerzo estructural.',
    accent: '#ec4899',
  },
  {
    id: 'reciclado', code: 'HR', name: 'Hormigón con Árido Reciclado',
    densityKgM3: '2.250–2.380', strengthMpa: '25–40 MPa', standardRef: 'CE Anejo 15 / Cap. 8 (≤20% RCD)',
    composition: 'Sustitución hasta 20 % de árido grueso por árido procedente de machaqueo de hormigón reciclado.',
    applications: 'Edificación sostenible con índice ICES elevado y reducción de huella de carbono.',
    accent: '#10b981',
  },
  {
    id: 'pesado', code: 'HB', name: 'Hormigón Pesado (Blindaje)',
    densityKgM3: '3.200–4.800', strengthMpa: '30–45 MPa', standardRef: 'UNE / Protección Radiológica',
    composition: 'Áridos de alta densidad: barita, magnetita, hematites o granalla de acero.',
    applications: 'Búnkeres hospitalarios de radioterapia, centrales nucleares y contrapesos marítimos.',
    accent: '#6366f1',
  },
  {
    id: 'drenante', code: 'HD', name: 'Hormigón Poroso / Drenante',
    densityKgM3: '1.800–2.050', strengthMpa: '15–25 MPa', standardRef: 'SUDS · Drenaje Urbano',
    composition: 'Granulometría discontinua sin finos que deja 15–25 % de huecos interconectados.',
    applications: 'Pavimentos urbanos permeables, plazas y parques contra escorrentías pluviales.',
    accent: '#0ea5e9',
  },
];

import type {
  BuilderPhaseId,
  CampaignSnapshot,
  InspectionEvent,
  PhaseDeadline,
} from '../types';

/**
 * Historical Construction Calendar & Imperial Hadrianic Inspections.
 * Tracks phase deadlines (119–125 AD) and evaluates average placement precision (±mm).
 */

const INITIAL_DEADLINES: PhaseDeadline[] = [
  { phaseId: 0, labelEs: 'I · Replanteo 43,3 m', dueYearAd: 119, dueMonth: 8, completed: false, onTime: null },
  { phaseId: 1, labelEs: 'II · Cimentación anular', dueYearAd: 120, dueMonth: 9, completed: false, onTime: null },
  { phaseId: 2, labelEs: 'III · Muros rotonda', dueYearAd: 122, dueMonth: 4, completed: false, onTime: null },
  { phaseId: 3, labelEs: 'IV · Grúa / Pórtico', dueYearAd: 123, dueMonth: 6, completed: false, onTime: null },
  { phaseId: 4, labelEs: 'V · Cimbras / Cúpula', dueYearAd: 124, dueMonth: 9, completed: false, onTime: null },
  { phaseId: 5, labelEs: 'VI · Mármol interior', dueYearAd: 125, dueMonth: 10, completed: false, onTime: null },
];

export class CampaignManager {
  private deadlines: PhaseDeadline[] = INITIAL_DEADLINES.map((d) => ({ ...d }));
  private precisionSamples: number[] = [];
  private activeInspection: InspectionEvent | null = null;
  private historyCount = 0;
  private reputationPts = 100;
  private lastInspectionYear = 119;

  recordPrecisionSample(errorMm: number) {
    this.precisionSamples.push(errorMm);
    if (this.precisionSamples.length > 200) this.precisionSamples.shift();
  }

  getAveragePrecisionMm(): number {
    if (!this.precisionSamples.length) return 1.1;
    const sum = this.precisionSamples.reduce((a, b) => a + b, 0);
    return Number((sum / this.precisionSamples.length).toFixed(2));
  }

  markPhaseCompleted(phaseId: BuilderPhaseId, yearAd: number, monthIdx: number): { onTime: boolean; bonusHs: number; msg: string } {
    const dl = this.deadlines.find((d) => d.phaseId === phaseId);
    if (!dl || dl.completed) return { onTime: true, bonusHs: 0, msg: '' };
    dl.completed = true;
    const current = yearAd * 12 + (monthIdx + 1);
    const due = dl.dueYearAd * 12 + dl.dueMonth;
    const onTime = current <= due;
    dl.onTime = onTime;
    const avg = this.getAveragePrecisionMm();

    if (onTime && avg <= 2.0) {
      this.reputationPts += 35;
      const bonusHs = 12000;
      return { onTime: true, bonusHs, msg: `Inspección aprobada (±${avg} mm · en plazo): +12 000 HS del Tesoro.` };
    }
    if (onTime) {
      this.reputationPts += 15;
      return { onTime: true, bonusHs: 5000, msg: `Fase entregada en plazo (±${avg} mm): +5 000 HS.` };
    }
    this.reputationPts = Math.max(0, this.reputationPts - 15);
    return { onTime: false, bonusHs: -3500, msg: `Entrega fuera de plazo histórico: penalización imperial −3 500 HS.` };
  }

  /** Periodic imperial inspection triggered every ~6-12 Roman months as construction advances. */
  checkInspection(yearAd: number, overallProgress: number): InspectionEvent | null {
    if (this.activeInspection) return null;
    if (yearAd <= this.lastInspectionYear && overallProgress < 0.35) return null;
    if (this.historyCount >= 4) return null;
    if (yearAd > this.lastInspectionYear || (overallProgress >= 0.48 && this.historyCount === 0)) {
      this.lastInspectionYear = yearAd;
      const avg = this.getAveragePrecisionMm();
      const passed = avg <= 2.2;
      this.activeInspection = {
        id: `insp-${yearAd}-${this.historyCount}`,
        titleEs: passed ? 'Inspección de Apolodoro / Adriano' : 'Advertencia de Tolerancia de Obra',
        bodyEs: passed
          ? `La precisión media de replanteo y asentado es ±${avg} mm. El Tesoro Imperial aprueba la liberación de fondos.`
          : `Desviación media detectada (±${avg} mm > ±2,2 mm). Reajusta la libella antes del próximo tramo.`,
        inspectorEs: 'Procurator Operum Publicorum',
        status: passed ? 'passed' : 'warning',
        rewardHs: passed ? 18000 : 0,
        penaltyHs: passed ? 0 : 4000,
        avgPrecisionMm: avg,
      };
      return this.activeInspection;
    }
    return null;
  }

  resolveInspection(): { deltaHs: number; passed: boolean } {
    if (!this.activeInspection) return { deltaHs: 0, passed: true };
    const ev = this.activeInspection;
    this.activeInspection = null;
    this.historyCount += 1;
    const deltaHs = ev.status === 'passed' ? ev.rewardHs : -ev.penaltyHs;
    this.reputationPts = Math.max(0, this.reputationPts + (ev.status === 'passed' ? 20 : -12));
    return { deltaHs, passed: ev.status === 'passed' };
  }

  getSnapshot(): CampaignSnapshot {
    return {
      deadlines: this.deadlines.map((d) => ({ ...d })),
      activeInspection: this.activeInspection ? { ...this.activeInspection } : null,
      historyCount: this.historyCount,
      avgPrecisionMm: this.getAveragePrecisionMm(),
      reputationPts: this.reputationPts,
      samplesRecorded: this.precisionSamples.length,
    };
  }
}

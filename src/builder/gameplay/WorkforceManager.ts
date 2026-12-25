import type {
  BuilderPhaseId,
  CrewSlot,
  CrewSpecialty,
  UpgradeId,
  UpgradeState,
  WorkforceSnapshot,
} from '../types';

/**
 * Roman Construction Crew & Site Upgrades Manager.
 * Workers assigned to phases autonomously advance progress when materials are stocked.
 */

export class WorkforceManager {
  private crew: CrewSlot[] = [
    { specialty: 'caementarii', labelEs: 'Albañiles', latinPlural: 'Caementarii', count: 8, dailyWageHs: 18, assignedPhase: 2 },
    { specialty: 'carpentarii', labelEs: 'Carpinteros', latinPlural: 'Carpentarii', count: 5, dailyWageHs: 22, assignedPhase: 4 },
    { specialty: 'machinarii', labelEs: 'Operarios de grúa', latinPlural: 'Machinarii', count: 4, dailyWageHs: 24, assignedPhase: 3 },
    { specialty: 'marmorarii', labelEs: 'Marmolistas', latinPlural: 'Marmorarii', count: 4, dailyWageHs: 30, assignedPhase: 5 },
    { specialty: 'conductores', labelEs: 'Conductores de carros', latinPlural: 'Conductores', count: 3, dailyWageHs: 14, assignedPhase: 1 },
  ];

  private upgrades: UpgradeState[] = [
    { id: 'extra_crane', labelEs: 'Grúa Polyspaston adicional', effectEs: '+28 % velocidad en pórtico y cúpula', costHs: 18000, level: 0, maxLevel: 3 },
    { id: 'extra_carts', labelEs: 'Carros de bueyes reforzados', effectEs: '+35 % rapidez logística desde almacén', costHs: 12000, level: 0, maxLevel: 3 },
    { id: 'iron_tools', labelEs: 'Herramientas de hierro templado', effectEs: '+18 % rendimiento y −0,35 mm de error', costHs: 14500, level: 0, maxLevel: 3 },
    { id: 'crew_training', labelEs: 'Formación vitruviana de cuadrilla', effectEs: '+22 % ritmo global de obra', costHs: 16000, level: 0, maxLevel: 3 },
  ];

  hire(spec: CrewSpecialty): number {
    const slot = this.crew.find((c) => c.specialty === spec);
    if (!slot || slot.count >= 28) return 0;
    slot.count += 1;
    return slot.dailyWageHs * 4; // Signing fee
  }

  fire(spec: CrewSpecialty): boolean {
    const slot = this.crew.find((c) => c.specialty === spec);
    if (!slot || slot.count <= 0) return false;
    slot.count -= 1;
    return true;
  }

  assignPhase(spec: CrewSpecialty, phaseId: BuilderPhaseId) {
    const slot = this.crew.find((c) => c.specialty === spec);
    if (slot) slot.assignedPhase = phaseId;
  }

  buyUpgrade(id: UpgradeId, balanceHs: number): { ok: boolean; costHs: number; msg: string } {
    const u = this.upgrades.find((x) => x.id === id);
    if (!u || u.level >= u.maxLevel) return { ok: false, costHs: 0, msg: 'Mejora al nivel máximo.' };
    const cost = Math.round(u.costHs * (1 + u.level * 0.45));
    if (balanceHs < cost) return { ok: false, costHs: 0, msg: `Necesitas ${cost.toLocaleString('es-ES')} HS.` };
    u.level += 1;
    return { ok: true, costHs: cost, msg: `${u.labelEs} · Nivel ${u.level} activado.` };
  }

  getDailyWages(): number {
    return this.crew.reduce((sum, c) => sum + c.count * c.dailyWageHs, 0);
  }

  getTotalWorkers(): number {
    return this.crew.reduce((sum, c) => sum + c.count, 0);
  }

  getCartSpeedMultiplier(): number {
    const carts = this.upgrades.find((u) => u.id === 'extra_carts')?.level ?? 0;
    const drivers = this.crew.find((c) => c.specialty === 'conductores')?.count ?? 1;
    return 1 + carts * 0.35 + Math.min(0.6, drivers * 0.04);
  }

  getAutoRateMultiplier(): number {
    const crane = this.upgrades.find((u) => u.id === 'extra_crane')?.level ?? 0;
    const tools = this.upgrades.find((u) => u.id === 'iron_tools')?.level ?? 0;
    const train = this.upgrades.find((u) => u.id === 'crew_training')?.level ?? 0;
    return 1 + crane * 0.28 + tools * 0.18 + train * 0.22;
  }

  getPrecisionBonusMm(): number {
    const tools = this.upgrades.find((u) => u.id === 'iron_tools')?.level ?? 0;
    const train = this.upgrades.find((u) => u.id === 'crew_training')?.level ?? 0;
    return Number((tools * 0.35 + train * 0.2).toFixed(2));
  }

  getAssignedWorkersForPhase(phaseId: BuilderPhaseId): number {
    return this.crew.filter((c) => c.assignedPhase === phaseId).reduce((s, c) => s + c.count, 0);
  }

  getSnapshot(): WorkforceSnapshot {
    return {
      totalWorkers: this.getTotalWorkers(),
      crew: this.crew.map((c) => ({ ...c })),
      upgrades: this.upgrades.map((u) => ({ ...u })),
      autoRateMultiplier: Number(this.getAutoRateMultiplier().toFixed(2)),
      precisionBonusMm: this.getPrecisionBonusMm(),
    };
  }
}

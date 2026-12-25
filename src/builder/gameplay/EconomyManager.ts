import type { DeliveryOrder, EconomySnapshot, ResourceKey } from '../types';

/**
 * Imperial Treasury Economy & Ox-Cart Logistics Manager (Sestertii — HS).
 * Orders travel along Campus Martius warehouse splines; if active stock hits 0, building halts!
 */

export const RESOURCE_CATALOG: Record<ResourceKey, { labelEs: string; unitHs: number; packSize: number; transitDays: number }> = {
  bricks: { labelEs: 'Ladrillos bipedales', unitHs: 8, packSize: 120, transitDays: 1.4 },
  lime: { labelEs: 'Cal hidráulica (L)', unitHs: 4, packSize: 160, transitDays: 1.2 },
  pozzolana: { labelEs: 'Puzolana volcánica', unitHs: 6, packSize: 100, transitDays: 1.8 },
  tuff: { labelEs: 'Árido de toba', unitHs: 5, packSize: 120, transitDays: 1.5 },
  travertine: { labelEs: 'Sillares travertino', unitHs: 45, packSize: 16, transitDays: 2.2 },
  marble: { labelEs: 'Giallo Antico', unitHs: 95, packSize: 12, transitDays: 3.1 },
  timber: { labelEs: 'Roble para cimbras', unitHs: 26, packSize: 28, transitDays: 1.9 },
};

export class EconomyManager {
  private balanceHs = 148000;
  private treasuryGrantHs = 180000;
  private totalSpentHs = 32000;
  private nextOrderId = 1;
  private lastLedgerNote = 'Partida inicial del Tesoro Imperial (Adriano, 119 d.C.).';

  readonly stock: Record<ResourceKey, number> = {
    bricks: 480,
    lime: 320,
    pozzolana: 240,
    tuff: 280,
    travertine: 46,
    marble: 24,
    timber: 72,
  };

  private deliveries: DeliveryOrder[] = [];

  applyTreasuryDelta(deltaHs: number, note: string) {
    this.balanceHs += deltaHs;
    if (deltaHs > 0) this.treasuryGrantHs += deltaHs;
    else this.totalSpentHs += Math.abs(deltaHs);
    this.lastLedgerNote = note;
  }

  orderResource(resource: ResourceKey, speedBoost = 1.0): { ok: boolean; msg: string } {
    const def = RESOURCE_CATALOG[resource];
    const transportHs = Math.round(def.packSize * def.unitHs * 0.14);
    const totalHs = def.packSize * def.unitHs + transportHs;
    if (this.balanceHs < totalHs) {
      return { ok: false, msg: `Fondos insuficientes: necesitas ${totalHs.toLocaleString('es-ES')} HS.` };
    }
    this.balanceHs -= totalHs;
    this.totalSpentHs += totalHs;
    this.deliveries.push({
      id: this.nextOrderId++,
      resource,
      amount: def.packSize,
      costHs: totalHs,
      progress: 0,
      etaDays: Number((def.transitDays / speedBoost).toFixed(1)),
    });
    this.lastLedgerNote = `Pedido en carro: +${def.packSize} ${def.labelEs} (−${totalHs.toLocaleString('es-ES')} HS).`;
    return { ok: true, msg: this.lastLedgerNote };
  }

  consume(resource: ResourceKey, amount: number): boolean {
    if (this.stock[resource] < amount) {
      this.stock[resource] = 0;
      return false;
    }
    this.stock[resource] = Math.max(0, this.stock[resource] - amount);
    return true;
  }

  hasCriticalStockOut(): boolean {
    return this.stock.bricks <= 0 || this.stock.lime <= 0;
  }

  update(daysPassed: number, wholeDayTick: number, dailyWagesHs: number, cartSpeedMult: number): string[] {
    const arrivals: string[] = [];
    if (daysPassed > 0 && this.deliveries.length) {
      for (const order of this.deliveries) {
        order.progress += (daysPassed * cartSpeedMult) / Math.max(0.4, RESOURCE_CATALOG[order.resource].transitDays);
      }
      const done = this.deliveries.filter((o) => o.progress >= 1);
      this.deliveries = this.deliveries.filter((o) => o.progress < 1);
      for (const o of done) {
        this.stock[o.resource] += o.amount;
        const msg = `Carro descargado: +${o.amount} ${RESOURCE_CATALOG[o.resource].labelEs}.`;
        this.lastLedgerNote = msg;
        arrivals.push(msg);
      }
    }

    if (wholeDayTick > 0 && dailyWagesHs > 0) {
      const wageCost = dailyWagesHs * wholeDayTick;
      this.balanceHs = Math.max(-25000, this.balanceHs - wageCost);
      this.totalSpentHs += wageCost;
    }
    return arrivals;
  }

  getActiveDeliveryProgress(): number {
    return this.deliveries[0]?.progress ?? -1;
  }

  getBalance() {
    return this.balanceHs;
  }

  getSnapshot(dailyWagesHs: number): EconomySnapshot {
    return {
      balanceHs: Math.round(this.balanceHs),
      treasuryGrantHs: Math.round(this.treasuryGrantHs),
      totalSpentHs: Math.round(this.totalSpentHs),
      dailyWagesHs: Math.round(dailyWagesHs),
      stock: { ...this.stock },
      deliveries: this.deliveries.map((d) => ({ ...d, progress: Number(Math.min(1, d.progress).toFixed(2)) })),
      stockHalted: this.hasCriticalStockOut(),
      lastLedgerNote: this.lastLedgerNote,
    };
  }
}

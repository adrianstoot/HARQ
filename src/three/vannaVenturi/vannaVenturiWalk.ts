import * as THREE from 'three';
import { CHIM_X, CHIM_Z, FY, HOUSE_D, HOUSE_W } from './vannaVenturiConstants';

/**
 * Physical First-Person Walk Collision Engine for Vanna Venturi House (Chestnut Hill, Philadelphia):
 *  - Walks straight up the Millman Street axial driveway, climbs the front bluestone steps into the shadowed porch
 *  - Passes inside the double-height living hall before the live hearth, climbs the narrowing oak stair up to
 *    the 2nd-floor study beside the "Stair to Nowhere", and steps onto the rear Pennsylvania bluestone patio!
 */
export class VannaVenturiWalkEngine {
  readonly eyeHeight = 1.68;
  private readonly radius = 0.34;

  private readonly solidBoxes: [number, number, number, number][] = [
    // Monumental off-center chimney mass
    [CHIM_X - 1.2, CHIM_X + 1.2, CHIM_Z - 0.85, CHIM_Z + 0.85],
    // Side exterior walls
    [-HOUSE_W / 2 - 0.2, -HOUSE_W / 2 + 0.4, -HOUSE_D / 2, HOUSE_D / 2],
    [HOUSE_W / 2 - 0.4, HOUSE_W / 2 + 0.2, -HOUSE_D / 2, HOUSE_D / 2],
    // Front billboard wings flanking the recessed central porch
    [-HOUSE_W / 2, -2.15, HOUSE_D / 2 - 0.45, HOUSE_D / 2 + 0.1],
    [2.15, HOUSE_W / 2, HOUSE_D / 2 - 0.45, HOUSE_D / 2 + 0.1],
    // Rear solid piers flanking the wide French garden doors
    [-HOUSE_W / 2, -3.9, -HOUSE_D / 2 - 0.1, -HOUSE_D / 2 + 0.45],
    [3.9, HOUSE_W / 2, -HOUSE_D / 2 - 0.1, -HOUSE_D / 2 + 0.45],
  ];

  floorElevationAt(x: number, z: number): number {
    // Inside house footprint
    if (Math.abs(x) <= HOUSE_W / 2 && Math.abs(z) <= HOUSE_D / 2) {
      // Narrowing main oak staircase climbing South -> North along x ∈ [-2.2, -1.0], z ∈ [-2.0, +1.8]
      if (x >= -2.2 && x <= -0.95 && z >= -2.1 && z <= 1.8) {
        const t = Math.max(0, Math.min(1, (1.7 - z) / 3.6));
        return FY + t * 3.10;
      }
      return FY + 0.06;
    }
    // Front bluestone steps
    if (Math.abs(x) <= 2.4 && z > HOUSE_D / 2 && z <= HOUSE_D / 2 + 1.6) {
      const t = 1 - (z - HOUSE_D / 2) / 1.6;
      return Math.max(0.04, Math.min(FY, t * FY));
    }
    // Rear bluestone patio
    if (Math.abs(x) <= 5.6 && z < -HOUSE_D / 2 && z >= -HOUSE_D / 2 - 4.8) return 0.24;
    return 0.05;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    next.x = Math.max(-28, Math.min(28, next.x));
    next.z = Math.max(-24, Math.min(34, next.z));

    for (const [x0, x1, z0, z1] of this.solidBoxes) {
      const r = this.radius;
      if (next.x > x0 - r && next.x < x1 + r && next.z > z0 - r && next.z < z1 + r) {
        const dxL = Math.abs(next.x - (x0 - r));
        const dxR = Math.abs((x1 + r) - next.x);
        const dzN = Math.abs(next.z - (z0 - r));
        const dzS = Math.abs((z1 + r) - next.z);
        const m = Math.min(dxL, dxR, dzN, dzS);
        if (m === dxL) next.x = x0 - r;
        else if (m === dxR) next.x = x1 + r;
        else if (m === dzN) next.z = z0 - r;
        else next.z = z1 + r;
      }
    }

    next.y = this.floorElevationAt(next.x, next.z) + this.eyeHeight;
    return next;
  }
}

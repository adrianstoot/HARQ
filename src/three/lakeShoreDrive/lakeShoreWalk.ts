import * as THREE from 'three';
import { LSD_TOWERS, PY } from './lakeShoreConstants';

/**
 * Physical First-Person Walk Collision Engine for 860–880 North Lake Shore Drive:
 *  - Smoothly ascends the lakefront Roman travertine steps onto the trapezoidal unified plaza (y = 0.68 m)
 *  - Walks freely beneath the 6.4 m black steel pilotis, under the connecting steel canopy walkway,
 *    and right up to both crystal-clear brushed-stainless elevator cores!
 */
export class LakeShoreWalkEngine {
  readonly eyeHeight = 1.72;
  private readonly radius = 0.42;
  private readonly coreBoxes: [number, number, number, number][];

  constructor() {
    this.coreBoxes = LSD_TOWERS.map((tw) => {
      const hw = tw.nx * 6.4 * 0.22;
      const hd = tw.nz * 6.4 * 0.22;
      return [tw.cx - hw, tw.cx + hw, tw.cz - hd, tw.cz + hd] as [number, number, number, number];
    });
  }

  private insidePlaza(x: number, z: number): boolean {
    if (x < -19.2 || z < -38.5 || z > 32.5) return false;
    // Diagonal Lake Shore Drive East plaza boundary interpolating (+11.5, -38.5) → (+32.5, +32.5)
    const eastEdge = 11.5 + ((z + 38.5) / 71.0) * 21.0;
    return x <= eastEdge;
  }

  floorElevationAt(x: number, z: number): number {
    if (this.insidePlaza(x, z)) return PY;
    // Smooth lakefront steps transition along the diagonal East edge
    const eastEdge = 11.5 + ((z + 38.5) / 71.0) * 21.0;
    if (z >= -38.5 && z <= 32.5 && x > eastEdge && x <= eastEdge + 3.2) {
      const t = 1 - (x - eastEdge) / 3.2;
      return Math.max(0, Math.min(PY, t * PY));
    }
    return 0.06;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    next.x = Math.max(-24, Math.min(48, next.x));
    next.z = Math.max(-44, Math.min(42, next.z));

    for (const [x0, x1, z0, z1] of this.coreBoxes) {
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

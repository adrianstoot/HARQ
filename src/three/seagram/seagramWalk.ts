import * as THREE from 'three';
import { PY, TCZ } from './seagramConstants';

/**
 * Physical First-Person Walk Collision Engine for 375 Park Avenue (Seagram Building):
 *  - Smoothly ascends the 4 ceremonial pink-granite Park Avenue steps (Z ∈ [+42.0, +44.8]) from sidewalk (y = 0) onto the plaza (y = 1.08 m)
 *  - Prevents walking into the twin Verde Antique reflecting pools, perimeter bronze pilotis, or travertine elevator monoliths
 *  - Lets visitors walk freely across Park Ave Plaza, through the 3 bronze revolving doors into the Roman Travertine Lobby & Four Seasons Pool Room!
 */
export class SeagramWalkEngine {
  readonly eyeHeight = 1.72;
  private readonly radius = 0.42;

  private readonly solidBoxes: [number, number, number, number][] = [
    // Twin Reflecting Pools (keep pedestrian on pink-granite walkways & perimeter coping!)
    [-29.2, -10.0, 20.6, 41.2],
    [10.0, 29.2, 20.6, 41.2],
    // Twin Book-Matched Roman Travertine Elevator Banks inside lobby
    [-14.3, -2.9, TCZ - 6.8, TCZ + 3.8],
    [2.9, 14.3, TCZ - 6.8, TCZ + 3.8],
    // Ground-floor reception desk & Four Seasons marble pool
    [-2.4, 2.4, TCZ - 4.3, TCZ - 2.9],
    [-3.2, 3.2, TCZ - 21.8, TCZ - 15.2],
    // Side granite parapet walls along E 52nd & E 53rd Streets
    [-31.4, -30.2, -34.0, 42.2],
    [30.2, 31.4, -34.0, 42.2],
  ];

  floorElevationAt(x: number, z: number): number {
    // Full elevated pink-granite stylobate plaza
    if (x >= -31.0 && x <= 31.0 && z >= -34.0 && z <= 42.0) return PY;
    // Ceremonial full-width Park Avenue steps ramp (Z from +44.8 sidewalk up to +42.0 plaza!)
    if (Math.abs(x) <= 13.5 && z > 42.0 && z <= 45.0) {
      const t = 1 - (z - 42.0) / 3.0;
      return Math.max(0, Math.min(PY, t * PY));
    }
    return 0.08; // Park Avenue granite sidewalk level
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    // Keep within Park Avenue + Seagram block bounds
    next.x = Math.max(-52, Math.min(52, next.x));
    next.z = Math.max(-32, Math.min(72, next.z));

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

import * as THREE from 'three';
import { CUBE_D, CUBE_W, Y_BOUDOIR, Y_DINING, Y_LIVING } from './villaMullerConstants';

/**
 * Physical First-Person Walk & Multi-Level Raumplan Elevation Engine for Villa Müller (Prague):
 * - Smoothly climbs from Nad Hradním vodojemem street (+1.4 m) into the recessed travertine porch,
 *   up into the Grand Cipollino Living Hall (+2.6 m), up the short marble stair to the Mahogany
 *   Dining Gallery (+3.8 m), and up to the Lemonwood Boudoir (+5.2 m)!
 */
export class VillaMullerWalkEngine {
  floorHeightAt(x: number, z: number): number {
    // Inside Villa Müller multi-level Raumplan!
    if (Math.abs(x) < CUBE_W / 2 - 0.5 && Math.abs(z) < CUBE_D / 2 - 0.5) {
      // North-side Grand Cipollino Marble Living Hall (Z < +1.2)
      if (z < 1.2) return Y_LIVING;
      // South-East Raised Mahogany Dining Gallery (X > 0.6, Z >= 1.2)
      if (x > 0.6 && z >= 1.2) return Y_DINING;
      // South-West Elevated Lemonwood Boudoir (X < -1.2, Z >= 2.0)
      if (x < -1.2 && z >= 2.0) return Y_BOUDOIR;
      // Central transitional stair landing
      return (Y_LIVING + Y_DINING) * 0.5;
    }
    // Street arrival slope (+Z higher side) descending toward North garden (-Z)
    const slope = Math.max(0, Math.min(1.6, (z + 6.0) * 0.12));
    return slope;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    next.x = Math.max(-54, Math.min(54, next.x));
    next.z = Math.max(-54, Math.min(54, next.z));
    next.y = this.floorHeightAt(next.x, next.z) + 1.70;
    return next;
  }
}

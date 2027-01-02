import * as THREE from 'three';
import { MON_L, MON_W } from './monadnockConstants';

/**
 * Physical First-Person Walk & Collision Engine for the Monadnock Building (Chicago Loop):
 * - Allows walking seamlessly along Dearborn Street (-Z), Jackson Blvd (-X), under the
 *   Van Buren St Chicago "L" elevated tracks (+X), and straight through the 120 m interior
 *   Monadnock Arcade corridor (Z ∈ [-3.2, +3.2])!
 */
export class MonadnockWalkEngine {
  floorHeightAt(x: number, z: number): number {
    if (Math.abs(x) < MON_L / 2 - 0.5 && Math.abs(z) < 4.0) return 0.25;
    return 0.0;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    next.x = Math.max(-96, Math.min(92, next.x));
    next.z = Math.max(-34, Math.min(24, next.z));
    // Solid outer battered brick piers leaving central X arcade corridor (|z| < 3.4) open!
    const inX = Math.abs(next.x) < MON_L / 2 + 0.5;
    if (inX && Math.abs(next.z) < MON_W / 2 + 0.5 && Math.abs(next.z) > 3.2) {
      if (pos.z <= -MON_W / 2) next.z = -MON_W / 2 - 0.5;
      else if (pos.z >= MON_W / 2) next.z = MON_W / 2 + 0.5;
      else next.z = next.z > 0 ? 3.2 : -3.2;
    }
    next.y = this.floorHeightAt(next.x, next.z) + 1.72;
    return next;
  }
}

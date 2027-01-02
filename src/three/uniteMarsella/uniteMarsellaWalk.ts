import * as THREE from 'three';
import { ROOF_Y, SLAB_LEN, Z_EAST, Z_WEST } from './uniteMarsellaConstants';

/**
 * First-Person Physical Walk Engine for Le Corbusier's Unité d'Habitation (Marseille).
 * Supports both:
 *  - Ground Parkland & Undercroft among the 34 sculpted *béton brut* pilotis (`Y = 0.0`)
 *  - Iconic Rooftop *Toit-Terrasse* running track & sculptural plaza (`Y = ROOF_Y = 51.75 m`)!
 */
export class UniteMarsellaWalkEngine {
  private readonly eyeHeight = 1.70;

  getGroundY(x: number, z: number, currentY: number): number {
    if (currentY > ROOF_Y - 3.0 && Math.abs(x) < SLAB_LEN / 2 - 0.8 && z > Z_WEST + 0.8 && z < Z_EAST - 0.8) {
      return ROOF_Y;
    }
    return 0.0;
  }

  resolveMove(cur: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = cur.clone().add(delta);
    const onRoof = cur.y - this.eyeHeight > ROOF_Y - 3.0;
    if (onRoof) {
      next.x = Math.max(-SLAB_LEN / 2 + 1.4, Math.min(SLAB_LEN / 2 - 1.4, next.x));
      next.z = Math.max(Z_WEST + 1.4, Math.min(Z_EAST - 1.4, next.z));
      next.y = ROOF_Y + this.eyeHeight;
      return next;
    }
    next.x = Math.max(-140, Math.min(140, next.x));
    next.z = Math.max(-135, Math.min(125, next.z));
    next.y = this.eyeHeight;
    return next;
  }
}

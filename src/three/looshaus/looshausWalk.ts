import * as THREE from 'three';
import { LOOS_D, LOOS_W } from './looshausConstants';

interface Box2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Physical First-Person Walk & Collision Engine for the Looshaus (Michaelerplatz, Vienna):
 * - Smooth street-to-showroom entry through the 4 monolithic Cipollino Tuscan columns (+Z)
 *   into the open-span Goldman & Salatsch mahogany tailoring hall
 * - Solid wall collision preventing walkthrough of flanking marble piers & rear party walls
 */
export class LooshausWalkEngine {
  private readonly walls: Box2D[] = [
    // Front flanking marble piers leaving central Tuscan entrance portal (X ∈ [-5.8, +5.8]) open!
    { minX: -LOOS_W / 2 - 0.3, maxX: -5.8, minZ: LOOS_D / 2 - 0.8, maxZ: LOOS_D / 2 + 0.3 },
    { minX: 5.8, maxX: LOOS_W / 2 + 0.3, minZ: LOOS_D / 2 - 0.8, maxZ: LOOS_D / 2 + 0.3 },
    // Side & rear walls
    { minX: -LOOS_W / 2 - 0.3, maxX: -LOOS_W / 2 + 0.65, minZ: -LOOS_D / 2, maxZ: LOOS_D / 2 },
    { minX: LOOS_W / 2 - 0.65, maxX: LOOS_W / 2 + 0.3, minZ: -LOOS_D / 2, maxZ: LOOS_D / 2 },
    { minX: -LOOS_W / 2, maxX: LOOS_W / 2, minZ: -LOOS_D / 2 - 0.3, maxZ: -LOOS_D / 2 + 0.65 },
  ];

  floorHeightAt(x: number, z: number): number {
    if (Math.abs(x) < LOOS_W / 2 - 0.4 && Math.abs(z) < LOOS_D / 2 - 0.4) return 0.32;
    return 0.0;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    next.x = Math.max(-24, Math.min(28, next.x));
    next.z = Math.max(-10, Math.min(68, next.z));
    const r = 0.44;
    for (const w of this.walls) {
      if (next.x > w.minX - r && next.x < w.maxX + r && next.z > w.minZ - r && next.z < w.maxZ + r) {
        const dxL = Math.abs(next.x - (w.minX - r));
        const dxR = Math.abs(next.x - (w.maxX + r));
        const dzN = Math.abs(next.z - (w.minZ - r));
        const dzS = Math.abs(next.z - (w.maxZ + r));
        const m = Math.min(dxL, dxR, dzN, dzS);
        if (m === dxL) next.x = w.minX - r;
        else if (m === dxR) next.x = w.maxX + r;
        else if (m === dzN) next.z = w.minZ - r;
        else next.z = w.maxZ + r;
      }
    }
    next.y = this.floorHeightAt(next.x, next.z) + 1.72;
    return next;
  }
}

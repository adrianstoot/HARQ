import * as THREE from 'three';
import { BAY_W, CRYPT_Y, MAIN_Y, NAVE_AXIS_Z, NAVE_X_MAX, NAVE_X_MIN, southWallZ } from './museoMeridaConstants';

/**
 * First-Person Physical Walk Engine for Rafael Moneo's Museo Nacional de Arte Romano (Mérida).
 * Smoothly navigates:
 *  - Plaza del Museo / Calle José Ramón Mélida (`Y = 0.0`)
 *  - Main Basilica Nave spanning all 10 arched bays (`X ∈ [-69, -11], Z ∈ [-24, +6]`)
 *  - Archaeological Crypt descending via western/eastern ramp (`Y = -4.2`)
 */
export class MuseoMeridaWalkEngine {
  private readonly eyeHeight = 1.70;

  getGroundY(x: number, z: number, currentY: number): number {
    // Allow staying inside the Archaeological Crypt if already below Y = -1.5
    if (currentY < -1.0 && x >= NAVE_X_MIN + 1 && x <= NAVE_X_MAX - 1 && z >= -24 && z <= 6) {
      return CRYPT_Y;
    }
    return MAIN_Y;
  }

  resolveMove(cur: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = cur.clone().add(delta);
    // Keep strictly within the 145 m surveyed Mérida urban plaza & museum bounds
    next.x = Math.max(-92, Math.min(145, next.x));
    next.z = Math.max(-55, Math.min(90, next.z));

    // Gently steer away from the solid flank portions of the 11 diaphragm walls (leaving the central 11 m arched nave wide open!)
    if (next.x >= NAVE_X_MIN - 0.5 && next.x <= NAVE_X_MAX + 0.5 && next.z >= -24.5 && next.z <= southWallZ(next.x)) {
      const localBay = ((next.x - NAVE_X_MIN) % BAY_W + BAY_W) % BAY_W;
      const nearWall = localBay < 0.72 || localBay > BAY_W - 0.72;
      const inCentralArch = Math.abs(next.z - NAVE_AXIS_Z) < 5.1;
      const inSideArch = Math.abs(next.z - (NAVE_AXIS_Z - 9.8)) < 2.2 || Math.abs(next.z - (NAVE_AXIS_Z + 10.2)) < 2.2;
      if (nearWall && !inCentralArch && !inSideArch) {
        next.x = cur.x;
      }
    }

    const groundY = this.getGroundY(next.x, next.z, cur.y - this.eyeHeight);
    next.y = groundY + this.eyeHeight;
    return next;
  }
}

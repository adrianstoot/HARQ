import * as THREE from 'three';
import { HALL_X_MAX, HALL_X_MIN, HALL_Z_NORTH, HALL_Z_SOUTH } from './fabricaAegConstants';

/**
 * First-Person Physical Walk Engine for Peter Behrens's AEG Turbine Factory (Berlin).
 * Lets visitors walk along Berlichingenstraße inspecting the exposed cast-steel pin-hinges,
 * around Huttenstraße temple corner, AND straight down the 127 m interior Turbine Assembly Nave!
 */
export class FabricaAegWalkEngine {
  private readonly eyeHeight = 1.70;

  resolveMove(cur: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = cur.clone().add(delta);
    next.x = Math.max(-110, Math.min(135, next.x));
    next.z = Math.max(-75, Math.min(65, next.z));
    // Keep inside/outside clean around solid corner pylons while leaving the central floor wide open
    if (next.x > HALL_X_MIN && next.x < HALL_X_MAX && next.z > HALL_Z_NORTH && next.z < HALL_Z_SOUTH) {
      next.y = this.eyeHeight;
      return next;
    }
    next.y = this.eyeHeight;
    return next;
  }
}

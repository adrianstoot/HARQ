import * as THREE from 'three';

/**
 * First-Person Physical Walk Engine for Brinkman & Van der Vlugt's Van Nelle Factory (Rotterdam).
 * Smoothly walks down Fabrieksstraat directly beneath the 3 diagonal aerial glass conveyor bridges,
 * around the Curved Administration Office Wing, OR inside the 4th-floor mushroom-column production hall!
 */
export class FabricaVanNelleWalkEngine {
  private readonly eyeHeight = 1.70;

  resolveMove(cur: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = cur.clone().add(delta);
    next.x = Math.max(-165, Math.min(165, next.x));
    next.z = Math.max(-85, Math.min(122, next.z));
    if (cur.y > 10.0 && next.x > -75 && next.x < 18 && next.z > 0.8 && next.z < 19.2) {
      next.y = 12.9 + this.eyeHeight;
      return next;
    }
    next.y = this.eyeHeight;
    return next;
  }
}

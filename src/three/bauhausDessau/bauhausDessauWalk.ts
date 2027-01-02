import * as THREE from 'three';

/**
 * First-Person Physical Walk Engine for Walter Gropius's Bauhaus Dessau.
 * Navigates seamlessly along Bauhausstraße (straight beneath the Administration Bridge!),
 * across the green campus lawns, and into the ground-floor Entrance Hall & Festsaal!
 */
export class BauhausDessauWalkEngine {
  private readonly eyeHeight = 1.70;

  resolveMove(cur: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = cur.clone().add(delta);
    next.x = Math.max(-135, Math.min(135, next.x));
    next.z = Math.max(-125, Math.min(125, next.z));
    // Maintain current floor level if user entered 2nd-floor Workshop Studio (`Y ≈ 6.4`), else ground (`1.70 m`)
    if (cur.y > 4.8 && next.x > -11.5 && next.x < 34.5 && next.z > -2.5 && next.z < 17.5) {
      next.y = 4.6 + this.eyeHeight;
    } else {
      next.y = this.eyeHeight;
    }
    return next;
  }
}

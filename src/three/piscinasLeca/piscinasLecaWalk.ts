import * as THREE from 'three';
import { DECK_Y, PROMENADE_Y } from './piscinasLecaConstants';

/**
 * Physical First-Person Walk & Topographic Height Engine for Piscinas das Marés (Leça da Palmeira):
 * - Smoothly walks along the coastal Avenida da Liberdade promenade (+4.20 m),
 *   descends Siza's angled phenomenological concrete ramp down to the changing rooms & sunbathing decks (+1.25 m),
 *   and crosses the concrete footbridge around both tidal saltwater pools!
 */
export class PiscinasLecaWalkEngine {
  floorHeightAt(x: number, z: number): number {
    // Upper Avenida da Liberdade promenade & parapet walk (Z < -41)
    if (z <= -41.0) return PROMENADE_Y;
    // Phenomenological entry descent ramp (X ∈ [-52, -32], Z ∈ [-41, -30])
    if (x >= -54 && x <= -28 && z > -41.0 && z < -28.0) {
      const t = Math.max(0, Math.min(1, (-28.0 - z) / 13.0));
      return DECK_Y + t * (PROMENADE_Y - DECK_Y);
    }
    // Concrete decks, pavilion walkways & pool edges
    if (z >= -34.0 && z <= 36.0 && x >= -48 && x <= 32) return DECK_Y;
    return 0.45;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    next.x = Math.max(-72, Math.min(64, next.x));
    next.z = Math.max(-68, Math.min(36, next.z));
    // Prevent falling into the recessed 33 m Adults' Pool basin (X ∈ [-33, -3], Z ∈ [5, 33])
    if (next.x > -33.2 && next.x < -2.8 && next.z > 4.8 && next.z < 33.2) {
      const dL = Math.abs(next.x + 33.2);
      const dR = Math.abs(next.x + 2.8);
      const dN = Math.abs(next.z - 4.8);
      const dS = Math.abs(next.z - 33.2);
      const m = Math.min(dL, dR, dN, dS);
      if (m === dL) next.x = -33.2;
      else if (m === dR) next.x = -2.8;
      else if (m === dN) next.z = 4.8;
      else next.z = 33.2;
    }
    next.y = this.floorHeightAt(next.x, next.z) + 1.70;
    return next;
  }
}

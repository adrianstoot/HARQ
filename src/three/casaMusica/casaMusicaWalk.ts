import * as THREE from 'three';

/**
 * Physical First-Person Walk & Undulating Travertine Skate-Scape Elevation Engine for Casa da Música (Porto):
 * - Smoothly follows the exact undulating travertine dune plaza topography (`plazaHeightAt(x, z)`)
 * - Climbs cleanly up the monumental open diagonal entry staircase on the South-East cliff!
 */
export function plazaHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x * 0.85, z * 1.05);
  const t = Math.max(0, Math.min(1, (dist - 24) / 22));
  const wave = t * (Math.sin(x * 0.065) * 0.95 + Math.cos(z * 0.075) * 0.85 + 1.15);
  const edgeFade = 1 - Math.max(0, Math.min(1, (dist - 40) / 14));
  return 0.45 + wave * edgeFade;
}

export class CasaMusicaWalkEngine {
  floorHeightAt(x: number, z: number): number {
    // Monumental diagonal entry stair climbing from (16, 21.5) into the South-East cliff!
    if (x > 8.0 && x < 21.0 && z > 13.0 && z < 23.0) {
      const s = Math.max(0, Math.min(1, (22.0 - z) / 8.5));
      return 0.55 + s * 3.85;
    }
    if (Math.abs(x) < 52 && Math.abs(z) < 42) {
      return plazaHeightAt(x, z);
    }
    return 0.0;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    next.x = Math.max(-72, Math.min(115, next.x));
    next.z = Math.max(-56, Math.min(62, next.z));
    // Keep outside the solid concrete base plinth (X ∈ [-24, +24], Z ∈ [-14.5, +15.0])
    if (Math.abs(next.x) < 24.5 && next.z > -14.8 && next.z < 14.8) {
      const dL = Math.abs(next.x + 24.5);
      const dR = Math.abs(next.x - 24.5);
      const dN = Math.abs(next.z + 14.8);
      const dS = Math.abs(next.z - 14.8);
      const m = Math.min(dL, dR, dN, dS);
      if (m === dL) next.x = -24.5;
      else if (m === dR) next.x = 24.5;
      else if (m === dN) next.z = -14.8;
      else next.z = 14.8;
    }
    next.y = this.floorHeightAt(next.x, next.z) + 1.72;
    return next;
  }
}

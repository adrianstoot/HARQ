import * as THREE from 'three';

/**
 * Physical First-Person Walk Collision Engine for Pavillon Suisse (Cité Universitaire Paris):
 *  - Walks cleanly across the paved travertine porch underneath the 6 sculptural bone-shaped béton brut pilotis
 *  - Enters directly into the curved rubble-stone communal lounge facing Le Corbusier's curved polychrome mural
 *  - Strolls freely around the cylindrical Nevada glass-brick stair drum and North campus gardens!
 */
export class PavillonSuisseWalkEngine {
  readonly eyeHeight = 1.72;
  private readonly radius = 0.38;

  // 6 Bone-Shaped Pilotis + Stair Drum + LC2 Coffee Table collision bounds
  private readonly solidBoxes: [number, number, number, number][] = [
    // 3 transverse pairs of sculpted béton brut pilotis
    [-15.2, -13.8, -3.2, -1.3], [-15.2, -13.8, 1.3, 3.2],
    [-0.7, 0.7, -3.2, -1.3], [-0.7, 0.7, 1.3, 3.2],
    [13.8, 15.2, -3.2, -1.3], [13.8, 15.2, 1.3, 3.2],
    // Cylindrical vertical stair drum (X=+4.6, Z=-7.6)
    [1.4, 7.8, -10.8, -4.4],
    // Lounge travertine table & LC sofa
    [-15.6, -12.8, -10.1, -7.0],
  ];

  floorElevationAt(x: number, z: number): number {
    if (x >= -26 && x <= 26 && z >= -15 && z <= 7.2) return 0.20;
    return 0.06;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    next.x = Math.max(-44, Math.min(44, next.x));
    next.z = Math.max(-36, Math.min(34, next.z));

    for (const [x0, x1, z0, z1] of this.solidBoxes) {
      const r = this.radius;
      if (next.x > x0 - r && next.x < x1 + r && next.z > z0 - r && next.z < z1 + r) {
        const dxL = Math.abs(next.x - (x0 - r));
        const dxR = Math.abs((x1 + r) - next.x);
        const dzN = Math.abs(next.z - (z0 - r));
        const dzS = Math.abs((z1 + r) - next.z);
        const m = Math.min(dxL, dxR, dzN, dzS);
        if (m === dxL) next.x = x0 - r;
        else if (m === dxR) next.x = x1 + r;
        else if (m === dzN) next.z = z0 - r;
        else next.z = z1 + r;
      }
    }

    next.y = this.floorElevationAt(next.x, next.z) + this.eyeHeight;
    return next;
  }
}

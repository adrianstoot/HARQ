import * as THREE from 'three';
import { PAV_D, PAV_W, PAV_X, PAV_Z, PLINTH_Y } from './lafayetteConstants';

/**
 * Physical First-Person Walk Collision Engine for Lafayette Park, Detroit:
 *  - Walks car-free along Alfred Caldwell's prairie meadow & concrete spine walks (y = 0.08 m)
 *  - Crosses the concrete pedestrian bridge over Hilberseimer's sunken parking court (y = 0.22 m)
 *  - Ascends the South Roman travertine steps up onto The Pavilion's stylobate plinth (y = 0.72 m)
 *  - Prevents walking through the Pavilion elevator cores, 2-story townhouse rows, courtyard privacy walls, or falling into the sunken pit!
 */
export class LafayetteWalkEngine {
  readonly eyeHeight = 1.72;
  private readonly radius = 0.42;

  private readonly solidBoxes: [number, number, number, number][] = [
    // Twin Pavilion Stainless Elevator Cores
    [PAV_X - 17.6, PAV_X - 8.4, PAV_Z - 3.8, PAV_Z + 3.8],
    [PAV_X + 8.4, PAV_X + 17.6, PAV_Z - 3.8, PAV_Z + 3.8],
    // West & East 2-Story Townhouse Rows
    [-46.2, -1.8, 21.0, 31.0],
    [9.4, 42.6, 21.0, 31.0],
    // 3 Interlocking 1-Story Courtyard Houses (buff-brick perimeter walls)
    [8.8, 41.2, -9.5, 5.5],
    // Sunken parking pit drop-off (north & south of pedestrian bridge Z ∈ [-9.6, -6.4]!)
    [45.6, 66.4, -32.4, -9.6],
    [45.6, 66.4, -6.4, 16.4],
  ];

  floorElevationAt(x: number, z: number): number {
    // Pavilion Roman travertine plinth
    if (x >= PAV_X - PAV_W / 2 - 3.5 && x <= PAV_X + PAV_W / 2 + 3.5 && z >= PAV_Z - PAV_D / 2 - 3.2 && z <= PAV_Z + PAV_D / 2 + 3.2) {
      return PLINTH_Y;
    }
    // Wide South steps ramp ascending to The Pavilion plinth
    if (x >= PAV_X - 8.5 && x <= PAV_X + 8.5 && z > PAV_Z + PAV_D / 2 + 3.2 && z <= PAV_Z + PAV_D / 2 + 5.6) {
      const t = 1 - (z - (PAV_Z + PAV_D / 2 + 3.2)) / 2.4;
      return Math.max(0.06, Math.min(PLINTH_Y, t * PLINTH_Y));
    }
    // Pedestrian footbridge spanning the sunken parking court
    if (x >= 45.0 && x <= 67.0 && z >= -9.6 && z <= -6.4) return 0.22;
    return 0.08;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    next.x = Math.max(-72, Math.min(74, next.x));
    next.z = Math.max(-56, Math.min(58, next.z));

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

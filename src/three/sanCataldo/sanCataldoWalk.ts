import * as THREE from 'three';
import { BASE_Y, CONE_R_BOT, CONE_Z, CUBE_S, CUBE_T, CY0, CZ } from './sanCataldoConstants';

/**
 * Physical First-Person Walk Collision Engine for San Cataldo Cemetery, Modena:
 *  - Strolls freely down the axial stone promenade, under BOTH West & East De Chirico portico arcades,
 *    straight INSIDE the hollow Terracotta Ossuary Cube, AND climbs its axial galvanized-steel staircase
 *    up onto the 1st interior catwalk gallery (+5.20 m) overlooking the open sky void!
 */
export class SanCataldoWalkEngine {
  readonly eyeHeight = 1.72;
  private readonly radius = 0.40;

  private readonly solidWalls: [number, number, number, number][] = [
    // South boundary enclosure walls flanking the 14 m central entrance portal
    [-39.2, -9.0, 51.0, 52.0],
    [9.0, 39.2, 51.0, 52.0],
    // Outer solid back walls of West, East & North perimeter porticoes
    [-39.2, -38.0, -56.5, 51.5],
    [38.0, 39.2, -56.5, 51.5],
    [-39.2, 39.2, -59.0, -53.2],
    // Hollow Cube walls (leaving North & South axial portals X ∈ [-1.6, +1.6] wide open!)
    [-CUBE_S / 2, -1.65, CZ + CUBE_S / 2 - CUBE_T, CZ + CUBE_S / 2],
    [1.65, CUBE_S / 2, CZ + CUBE_S / 2 - CUBE_T, CZ + CUBE_S / 2],
    [-CUBE_S / 2, -1.65, CZ - CUBE_S / 2, CZ - CUBE_S / 2 + CUBE_T],
    [1.65, CUBE_S / 2, CZ - CUBE_S / 2, CZ - CUBE_S / 2 + CUBE_T],
    [-CUBE_S / 2, -CUBE_S / 2 + CUBE_T, CZ - CUBE_S / 2, CZ + CUBE_S / 2],
    [CUBE_S / 2 - CUBE_T, CUBE_S / 2, CZ - CUBE_S / 2, CZ + CUBE_S / 2],
    // Stepped Vertebrae Columbarium Ribs (leaving central 7.2 m sacred avenue open!)
    [-11.6, -3.5, -5.7, -2.3], [3.5, 11.6, -5.7, -2.3],
    [-14.6, -3.5, -12.2, -8.8], [3.5, 14.6, -12.2, -8.8],
    [-17.6, -3.5, -18.7, -15.3], [3.5, 17.6, -18.7, -15.3],
    [-20.6, -3.5, -25.2, -21.8], [3.5, 20.6, -25.2, -21.8],
    [-23.6, -3.5, -31.7, -28.3], [3.5, 23.6, -31.7, -28.3],
  ];

  floorElevationAt(x: number, z: number): number {
    // Inside the Ossuary Cube plinth & climbable axial galvanized-steel staircase!
    if (Math.abs(x) <= CUBE_S / 2 + 1.2 && Math.abs(z - CZ) <= CUBE_S / 2 + 1.2) {
      // Axial steel stair climbing South -> North (z from CZ+5.2 down to CZ-3.9 → rises from CY0 up to CY0 + 4.6 m!)
      if (Math.abs(x) <= 1.25 && z <= CZ + 5.4 && z >= CZ - 4.1) {
        const t = Math.max(0, Math.min(1, (CZ + 5.2 - z) / 9.1));
        return CY0 + t * 4.6;
      }
      return CY0;
    }
    return BASE_Y + 0.06;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    next.x = Math.max(-44, Math.min(44, next.x));
    next.z = Math.max(-52, Math.min(62, next.z));

    for (const [x0, x1, z0, z1] of this.solidWalls) {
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

    // Keep outside the 28 m Conical Monument brick shell (allow walking up to South portal!)
    const dxC = next.x;
    const dzC = next.z - CONE_Z;
    const distC = Math.hypot(dxC, dzC);
    if (distC < CONE_R_BOT + 0.65 && distC > 0.01) {
      const s = (CONE_R_BOT + 0.65) / distC;
      next.x = dxC * s;
      next.z = CONE_Z + dzC * s;
    }

    next.y = this.floorElevationAt(next.x, next.z) + this.eyeHeight;
    return next;
  }
}

import { FY, OCULUS_X, OCULUS_Z, ROT_R, ROT_X, ROT_Z } from './espritNouveauConstants';

/**
 * Physical Walk & Collision Engine for Le Corbusier's Pavillon de l'Esprit Nouveau.
 * - Allows walking across the Parisian park gravel & lawn (`y = 1.68 m`),
 *   stepping smoothly onto the raised tiled hanging-garden loggia (`y = FY + 0.14 + 1.68 m`)
 *   to stand directly beneath the circular roof oculus & living tree,
 *   and passing through the glass slider opening into the double-height Purist salon!
 * - Prevents clipping through exterior stucco walls, the tree planter, Lipchitz sculpture, and Diorama rotunda.
 */
export class EspritNouveauWalkEngine {
  readonly eyeHeight = 1.68;

  private isBlocked(x: number, z: number): boolean {
    if (Math.abs(x) > 58 || Math.abs(z) > 58) return true;
    // Tree planter cylinder inside hanging-garden loggia
    if (Math.hypot(x - OCULUS_X, z - OCULUS_Z) < 1.32) return true;
    // Curved Diorama Rotunda solid drum
    if (Math.hypot(x - ROT_X, z - ROT_Z) < ROT_R + 0.45) return true;
    // Connector bridge between loggia & rotunda
    if (x > -8.6 && x < -5.6 && z > -2.8 && z < 0.4) return true;
    // Plan Voisin outdoor model plinth (-9.6, +4.6)
    if (x > -11.6 && x < -7.6 && z > 3.1 && z < 6.1) return true;
    // Lipchitz sculpture pedestal (-6.2, +9.4)
    if (Math.hypot(x - (-6.2), z - 9.4) < 1.05) return true;
    // Pavilion solid perimeter walls:
    // North rear wall (Z = -5.06)
    if (x > -6.3 && x < 6.5 && z > -5.5 && z < -4.6) return true;
    // East solid wall (X = +6.06)
    if (x > 5.65 && x < 6.5 && z > -5.5 && z < 5.5) return true;
    // South front glass wall of East salon (X ∈ [0.0..+6.2], Z = +5.06)
    if (x > -0.2 && x < 6.5 && z > 4.65 && z < 5.95) return true;
    // West flank wall of loggia (X = -5.86)
    if (x > -6.3 && x < -5.45 && z > -5.4 && z < 5.4) return true;
    // Glass partition between loggia & salon (X = 0.0), leaving a clean 2.0 m open doorway at Z ∈ [1.2..3.2]!
    if (Math.abs(x) < 0.32 && z > -5.2 && z < 5.2 && !(z > 1.2 && z < 3.2)) return true;
    return false;
  }

  private getFloorHeight(x: number, z: number): number {
    if (x > -5.9 && x < 6.1 && z > -5.1 && z < 5.1) {
      return FY + 0.14;
    }
    return 0.0;
  }

  resolve(
    curX: number,
    curZ: number,
    nextX: number,
    nextZ: number,
    curEyeY: number,
  ): { x: number; y: number; z: number } {
    let x = curX;
    let z = curZ;
    if (!this.isBlocked(nextX, nextZ)) {
      x = nextX;
      z = nextZ;
    } else if (!this.isBlocked(nextX, curZ)) {
      x = nextX;
    } else if (!this.isBlocked(curX, nextZ)) {
      z = nextZ;
    }
    const targetY = this.getFloorHeight(x, z) + this.eyeHeight;
    const y = curEyeY + (targetY - curEyeY) * 0.25;
    return { x, y, z };
  }
}

import { SLAB_TOP } from './goetschWincklerConstants';

/**
 * Physical Walk & Collision Engine for Frank Lloyd Wright's Goetsch-Winckler House (1940).
 * - Allows walking across the Michigan gravel drive & lawn (`y = 1.66 m`),
 *   stepping smoothly under the 6.2 m cantilevered carport & onto the Cherokee Red concrete slab (`y = 0.24 + 1.66 m`),
 *   entering the sunlit Living/Art Studio beside the glowing red-brick hearth,
 *   and stepping straight out onto the wooded South garden lanai!
 */
export class GoetschWincklerWalkEngine {
  readonly eyeHeight = 1.66;

  private isBlocked(x: number, z: number): boolean {
    if (Math.abs(x) > 58 || Math.abs(z) > 58) return true;
    // Central red-brick hearth & chimney core (X ∈ [1.0..4.0], Z ∈ [-1.4..+2.0])
    if (x > 0.9 && x < 4.0 && z > -1.4 && z < 2.0) return true;
    // East red-brick carport storage/windbreak pier (X ∈ [4.0..7.8], Z ∈ [-1.0..+3.0])
    if (x > 4.0 && x < 7.8 && z > -1.0 && z < 3.0) return true;
    // North privacy board-and-batten timber wall (Z = +3.35, X ∈ [-12.1..-0.4])
    if (x > -12.3 && x < -0.3 && z > 2.95 && z < 3.75) return true;
    // West bedroom end wall (X = -11.9, Z ∈ [-4.0..+3.6])
    if (x > -12.3 && x < -11.5 && z > -4.0 && z < 3.6) return true;
    // South bedroom partial screen wall (Z = -3.75, X ∈ [-12.0..-7.0])
    if (x > -12.2 && x < -6.9 && z > -4.15 && z < -3.35) return true;
    // Far East carport screen wall (X = +12.6, Z ∈ [-5.4..+0.2])
    if (x > 12.2 && x < 13.0 && z > -5.5 && z < 0.3) return true;
    // Living-studio built-in banquette sofa & coffee table
    if (x > -5.4 && x < -1.4 && z > 1.8 && z < 3.1) return true;
    return false;
  }

  private getFloorHeight(x: number, z: number): number {
    if (x > -12.2 && x < 11.8 && z > -7.8 && z < 3.8) {
      return SLAB_TOP;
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

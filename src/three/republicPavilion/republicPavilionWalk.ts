import { F2 } from './republicPavilionConstants';

/**
 * Physical 3D Walk & Ramp-Elevation Engine for Sert & Lacasa's 1937 Spanish Republic Pavilion.
 * - Lets the visitor walk across the Barcelona esplanade (`y = 1.68 m`),
 *   enter the open pilotis porch right up to Picasso's Guernica & Calder's Mercury Fountain,
 *   stroll through the shaded Mediterranean patio-auditorium,
 *   AND walk smoothly up the sweeping cantilevered East exit ramp (`0.22 m -> 7.70 m`)!
 */
export class RepublicPavilionWalkEngine {
  readonly eyeHeight = 1.68;

  private getFloorHeight(x: number, z: number): number {
    // Sweeping cantilevered East exit ramp: X ∈ [14.0..16.3], Z ∈ [-4.2..+15.0]
    if (x > 13.9 && x < 16.4 && z > -4.4 && z < 15.2) {
      const t = (14.8 - z) / (14.8 - (-3.8));
      return 0.22 + Math.max(0, Math.min(1, t)) * (F2 - 0.16);
    }
    // Ground stone podium & patio plaza
    if (x > -14.2 && x < 14.2 && z > -5.8 && z < 18.2) {
      return 0.20;
    }
    return 0.0;
  }

  private isBlocked(x: number, z: number): boolean {
    if (Math.abs(x) > 68 || Math.abs(z) > 68) return true;
    // Calder Mercury Fountain basin (-2.2, +1.6, radius 1.75)
    if (Math.hypot(x - (-2.2), z - 1.6) < 2.15) return true;
    // Patio chestnut tree brick planter (-16.6, +15.2)
    if (Math.hypot(x - (-16.6), z - 15.2) < 1.55) return true;
    // Alberto Sánchez 12.5 m totem pedestal (+18.4, +19.6)
    if (Math.hypot(x - 18.4, z - 19.6) < 1.65) return true;
    // Julio González La Montserrat pedestal (+6.2, +3.2)
    if (Math.hypot(x - 6.2, z - 3.2) < 0.95) return true;
    // North Guernica solid rear wall (Z = -5.25, X ∈ [-10..+9])
    if (x > -14.2 && x < 14.2 && z > -5.75 && z < -4.75) return true;
    // Catalan brick West service core (X ∈ [-14.0..-8.4], Z ∈ [-5.4..+0.4])
    if (x > -14.2 && x < -8.3 && z > -5.6 && z < 0.6) return true;
    // Patio West & SW Catalan brick boundary walls
    if (x > -14.4 && x < -13.5 && z > 5.4 && z < 18.4) return true;
    if (x > -14.2 && x < -4.3 && z > 17.6 && z < 18.6) return true;
    return false;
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
    const y = curEyeY + (targetY - curEyeY) * 0.28;
    return { x, y, z };
  }
}

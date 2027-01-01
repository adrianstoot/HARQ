import { BLOCK_L, BLOCK_W } from './weissenhofConstants';

/**
 * Physical Walk & Collision Engine for Mies van der Rohe's 1927 Weissenhof Apartment Block.
 * - Lets the visitor stroll freely along the terraced South garden promenade, walk around both
 *   ends of the 72 m slab, and inspect all four numbered Am Weissenhof 14–20 North street portals!
 */
export class WeissenhofWalkEngine {
  readonly eyeHeight = 1.72;

  private isBlocked(x: number, z: number): boolean {
    if (Math.abs(x) > 88 || Math.abs(z) > 68) return true;
    // Solid 72.4 × 11.8 m apartment slab footprint + entry step margins
    const hx = BLOCK_L / 2 + 0.75;
    const hz = BLOCK_W / 2 + 0.75;
    if (Math.abs(x) < hx && Math.abs(z) < hz) return true;
    return false;
  }

  resolve(
    curX: number,
    curZ: number,
    nextX: number,
    nextZ: number,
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
    return { x, y: this.eyeHeight, z };
  }
}

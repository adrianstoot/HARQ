import { DIAG_ANG, H1, HX, HZ, PLINTH_H } from './sovietPavilionConstants';

const COS_D = Math.cos(-DIAG_ANG);
const SIN_D = Math.sin(-DIAG_ANG);

/**
 * Physical 3D Walk & Elevation Engine for Melnikov's 1925 USSR Pavilion.
 * - Lets the visitor walk freely along Cours-la-Reine at ground level (`y = 1.70 m`),
 *   climb straight up the SW bisecting diagonal grand staircase (`0.28 -> 4.53 m`),
 *   cross the open-air central skybridge beneath the 12 crisscrossing roof louvers,
 *   and descend the NE flight back out to the Paris promenade!
 * - Prevents walking through the outer glazed wedge walls and structural entrance tower piers.
 */
export class SovietPavilionWalkEngine {
  readonly eyeHeight = 1.70;

  /** Convert world (x, z) into local diagonal-stair coordinates (lx along stair axis, lz across stair width). */
  private toDiag(x: number, z: number): [number, number] {
    // Stair pivot has rotation.y = DIAG_ANG -> local +X points along (+cos(a), -sin(a))
    const c = Math.cos(DIAG_ANG);
    const s = Math.sin(DIAG_ANG);
    const lx = x * c - z * s;
    const lz = x * s + z * c;
    return [lx, lz];
  }

  /** Computes walkable floor elevation at (x, z). */
  getFloorHeight(x: number, z: number): number {
    const [lx, lz] = this.toDiag(x, z);
    // Inside open diagonal grand staircase corridor (width 2.65 m -> |lz| <= 1.38)
    if (Math.abs(lz) <= 1.42 && Math.abs(lx) <= 14.4) {
      if (Math.abs(lx) <= 3.1) {
        return PLINTH_H + H1; // Elevated central bridge landing
      }
      if (lx < -3.1 && lx >= -13.9) {
        const t = (lx - (-13.9)) / 10.8;
        return PLINTH_H + Math.max(0, Math.min(1, t)) * H1;
      }
      if (lx > 3.1 && lx <= 13.9) {
        const t = (13.9 - lx) / 10.8;
        return PLINTH_H + Math.max(0, Math.min(1, t)) * H1;
      }
      return PLINTH_H;
    }
    return 0.0;
  }

  private isBlocked(x: number, z: number): boolean {
    if (Math.abs(x) > 76 || Math.abs(z) > 64) return true;
    const [lx, lz] = this.toDiag(x, z);
    // Open diagonal staircase corridor is ALWAYS freely walkable end-to-end!
    if (Math.abs(lz) <= 1.18 && Math.abs(lx) <= 14.8) return false;
    // Block passing through the closed exterior glazed triangular exhibition wedges
    const pad = 0.55;
    if (Math.abs(x) < HX + pad && Math.abs(z) < HZ + pad) {
      // Allow stair apron entry/exit triangles outside the diagonal wall
      if (Math.abs(lz) <= 1.32) return false;
      return true;
    }
    // Block walking into the 15.6 m «СССР» entrance tower structural footprint (-10.8, +6.65)
    if (x > -12.4 && x < -9.2 && z > 5.3 && z < 8.0) return true;
    return false;
  }

  /** Resolves horizontal movement with axis-separated sliding & smooth stair elevation. */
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
    // Keep unused trig constants referenced clean without lint noise
    void COS_D;
    void SIN_D;
    return { x, y, z };
  }
}

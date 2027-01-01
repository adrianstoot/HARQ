import * as THREE from 'three';
import { PYLON_COORDS } from './wolkenbugelConstants';

/** Physical Walk Collision Engine for Wolkenbügel at street level (blocking the 3 massive 10 × 14 m concrete pylons). */
export class WolkenbugelWalkEngine {
  private readonly radius = 0.55;

  resolveMove(pos: THREE.Vector3, deltaX: number, deltaZ: number): { x: number; z: number } {
    let nx = THREE.MathUtils.clamp(pos.x + deltaX, -140, 140);
    let nz = THREE.MathUtils.clamp(pos.z + deltaZ, -140, 140);
    const r = this.radius;

    for (let pass = 0; pass < 2; pass++) {
      for (const p of PYLON_COORDS) {
        const minX = p.x - 5.9;
        const maxX = p.x + 5.9;
        const minZ = p.z - 7.8;
        const maxZ = p.z + 7.8;
        const cx = THREE.MathUtils.clamp(nx, minX, maxX);
        const cz = THREE.MathUtils.clamp(nz, minZ, maxZ);
        const dx = nx - cx;
        const dz = nz - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 < r * r) {
          if (d2 > 1e-6) {
            const d = Math.sqrt(d2);
            nx += (dx / d) * (r - d);
            nz += (dz / d) * (r - d);
          } else {
            nx = maxX + r;
          }
        }
      }
    }
    return { x: nx, z: nz };
  }
}

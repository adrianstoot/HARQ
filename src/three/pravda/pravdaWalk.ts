import * as THREE from 'three';

/** Physical Street-Level Walk Collision Engine for the 6 × 6 m Pravda Tower & External Glass Elevator Shaft. */
export class PravdaWalkEngine {
  private readonly radius = 0.45;
  private readonly boxes = [
    // Main 6 × 6 m glass tower footprint
    { minX: -3.25, maxX: 3.25, minZ: -3.25, maxZ: 3.25 },
    // External glazed elevator shaft on West flank (-4.25, +1.7, 2.3 × 2.3 m)
    { minX: -5.55, maxX: -3.0, minZ: 0.45, maxZ: 2.95 },
  ];

  resolveMove(pos: THREE.Vector3, deltaX: number, deltaZ: number): { x: number; z: number } {
    let nx = THREE.MathUtils.clamp(pos.x + deltaX, -95, 95);
    let nz = THREE.MathUtils.clamp(pos.z + deltaZ, -95, 95);
    const r = this.radius;

    for (let pass = 0; pass < 2; pass++) {
      for (const b of this.boxes) {
        const cx = THREE.MathUtils.clamp(nx, b.minX, b.maxX);
        const cz = THREE.MathUtils.clamp(nz, b.minZ, b.maxZ);
        const dx = nx - cx;
        const dz = nz - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 < r * r) {
          if (d2 > 1e-6) {
            const d = Math.sqrt(d2);
            nx += (dx / d) * (r - d);
            nz += (dz / d) * (r - d);
          } else {
            nx = b.maxX + r;
          }
        }
      }
    }
    return { x: nx, z: nz };
  }
}

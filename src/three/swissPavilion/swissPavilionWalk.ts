import * as THREE from 'three';
import {
  ELLIPTICAL_CORES,
  FLOOR_Y,
  PLINTH_SIZE,
  TIMBER_STACKS,
} from './swissPavilionConstants';

interface StackBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Physical Architectural Walk Collision Engine for Peter Zumthor's Swiss Sound Box:
 *  - Prevents walking through any of the 12 dry-stacked larch timber walls
 *  - Prevents clipping into any of the 3 elliptical charcoal service cores (exact transformed ellipse push-out!)
 *  - Smooth height step between the Expo 2000 plaza (0.02 m) and the 52.2 × 52.2 m mastic asphalt plinth (0.14 m)
 */
export class SwissPavilionWalkEngine {
  private readonly stackBoxes: StackBox[] = [];
  private readonly radius = 0.44;

  constructor() {
    for (const s of TIMBER_STACKS) {
      const hw = (s.axis === 'x' ? s.len : s.thick) / 2 + 0.08;
      const hd = (s.axis === 'z' ? s.len : s.thick) / 2 + 0.08;
      this.stackBoxes.push({
        minX: s.cx - hw,
        maxX: s.cx + hw,
        minZ: s.cz - hd,
        maxZ: s.cz + hd,
      });
    }
  }

  getFloorHeightAt(x: number, z: number): number {
    const half = PLINTH_SIZE / 2;
    if (Math.abs(x) <= half && Math.abs(z) <= half) return FLOOR_Y;
    return 0.02;
  }

  resolveMove(pos: THREE.Vector3, deltaX: number, deltaZ: number): { x: number; z: number } {
    let nx = THREE.MathUtils.clamp(pos.x + deltaX, -155, 155);
    let nz = THREE.MathUtils.clamp(pos.z + deltaZ, -155, 155);
    const r = this.radius;

    // Two-pass solver for silky wall sliding along timber corridors & curved elliptical cores
    for (let pass = 0; pass < 2; pass++) {
      // 1) 12 Timber Stack Batteries (AABB push-out)
      for (const b of this.stackBoxes) {
        const cx = THREE.MathUtils.clamp(nx, b.minX, b.maxX);
        const cz = THREE.MathUtils.clamp(nz, b.minZ, b.maxZ);
        const dx = nx - cx;
        const dz = nz - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 < r * r) {
          if (d2 > 1e-6) {
            const d = Math.sqrt(d2);
            const push = r - d;
            nx += (dx / d) * push;
            nz += (dz / d) * push;
          } else {
            const pL = Math.abs(nx - b.minX);
            const pR = Math.abs(b.maxX - nx);
            const pT = Math.abs(nz - b.minZ);
            const pB = Math.abs(b.maxZ - nz);
            const m = Math.min(pL, pR, pT, pB);
            if (m === pL) nx = b.minX - r;
            else if (m === pR) nx = b.maxX + r;
            else if (m === pT) nz = b.minZ - r;
            else nz = b.maxZ + r;
          }
        }
      }

      // 2) 3 Freestanding Elliptical Service Cores (local rotated ellipse push-out!)
      for (const core of ELLIPTICAL_CORES) {
        const cosA = Math.cos(-core.rotY);
        const sinA = Math.sin(-core.rotY);
        const rx = nx - core.cx;
        const rz = nz - core.cz;
        const lx = rx * cosA - rz * sinA;
        const lz = rx * sinA + rz * cosA;
        const ex = core.rx + r + (core.hasBar ? 0.35 : 0.08);
        const ez = core.rz + r + (core.hasBar ? 0.65 : 0.08);
        const normD2 = (lx * lx) / (ex * ex) + (lz * lz) / (ez * ez);
        if (normD2 < 1.0 && normD2 > 1e-6) {
          const scale = 1.0 / Math.sqrt(normD2);
          const nlx = lx * scale;
          const nlz = lz * scale;
          const wCos = Math.cos(core.rotY);
          const wSin = Math.sin(core.rotY);
          nx = core.cx + nlx * wCos - nlz * wSin;
          nz = core.cz + nlx * wSin + nlz * wCos;
        }
      }
    }

    return { x: nx, z: nz };
  }
}

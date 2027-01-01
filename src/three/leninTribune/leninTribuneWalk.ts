import * as THREE from 'three';
import { LOWER_DECK_Y, PLINTH_TOP_Y, PULPIT_Y } from './leninTribuneConstants';

interface Box2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
}

/**
 * Physical Collision & Climbable 3-Level Steel Stair Engine for El Lissitzky's Lenin Tribune:
 *  - Smooth walk across Red Square basalt cobbles (0.0 m) -> 3-step granite plinth (+0.72 m)
 *  - Climbable open-tread steel service stair rising cleanly from plinth (+0.72 m) -> press deck (+3.85 m) -> orator pulpit (+6.45 m)!
 *  - Physical collisions against the 5.6 m concrete counterweight cube, pulpit balustrades & lectern!
 */
export class LeninTribuneWalkEngine {
  private readonly colliders: Box2D[] = [];
  private readonly radius = 0.40;
  private elevated = false;

  constructor() {
    // 1) 5.6 × 5.6 × 5.4 m Concrete Counterweight Cube (X in [-5.4, +0.2], Z in [-2.8, +2.8])
    this.colliders.push({ minX: -5.45, maxX: 0.25, minZ: -2.85, maxZ: 2.85, minY: 0, maxY: 6.4 });

    // 2) Upper Cantilevered Orator Pulpit Guardrails (Y = 6.45 m, X in [2.1, 10.6], Z in [-1.56, +1.56])
    this.colliders.push({ minX: 2.0, maxX: 10.65, minZ: -1.66, maxZ: -1.46, minY: PULPIT_Y - 0.2, maxY: PULPIT_Y + 1.8 });
    this.colliders.push({ minX: 2.0, maxX: 10.65, minZ: 1.46, maxZ: 1.66, minY: PULPIT_Y - 0.2, maxY: PULPIT_Y + 1.8 });
    this.colliders.push({ minX: 10.45, maxX: 10.70, minZ: -1.66, maxZ: 1.66, minY: PULPIT_Y - 0.2, maxY: PULPIT_Y + 1.8 });
    // Vermilion Constructivist Orator Lectern at front nose (X ~ 9.95)
    this.colliders.push({ minX: 9.55, maxX: 10.35, minZ: -0.52, maxZ: 0.52, minY: PULPIT_Y - 0.1, maxY: PULPIT_Y + 1.6 });
  }

  syncElevationFromY(y: number) {
    this.elevated = y > 2.2;
  }

  getFloorHeightAt(x: number, z: number): number {
    // On the cantilevered upper orator pulpit deck (when elevated or at top of stairs)
    if (this.elevated && x >= 5.2 && x <= 10.55 && Math.abs(z) <= 1.54) {
      return PULPIT_Y + 0.08;
    }

    // Climbable open-tread steel service stair (X in [1.1, 7.45], |Z| <= 0.92)
    if (x >= 1.1 && x <= 7.45 && Math.abs(z) <= 0.92) {
      const f = THREE.MathUtils.clamp((x - 1.35) / 5.9, 0, 1);
      const h = THREE.MathUtils.lerp(PLINTH_TOP_Y, PULPIT_Y + 0.08, f);
      this.elevated = f > 0.55;
      return h;
    }

    // Lower delegates/press balcony (X in [1.1, 5.2], |Z| <= 1.44 when on mid-stair height)
    if (this.elevated && x >= 1.1 && x <= 5.2 && Math.abs(z) <= 1.44) {
      return LOWER_DECK_Y + 0.11;
    }

    this.elevated = false;

    // 3-step monumental granite plinth centered at (-1.6, 0)
    const dx = Math.abs(x - (-1.6));
    const dz = Math.abs(z);
    if (dx <= 5.1 && dz <= 4.5) return PLINTH_TOP_Y;
    if (dx <= 5.5 && dz <= 4.9) return 0.48;
    if (dx <= 5.9 && dz <= 5.3) return 0.24;

    return 0.02;
  }

  resolveMove(pos: THREE.Vector3, deltaX: number, deltaZ: number): { x: number; z: number } {
    let nx = THREE.MathUtils.clamp(pos.x + deltaX, -120, 120);
    let nz = THREE.MathUtils.clamp(pos.z + deltaZ, -140, 140);
    const feetY = pos.y - 1.65;
    const r = this.radius;

    // If standing high on the upper pulpit, prevent walking off left/right/front edges outside stair mouth
    if (this.elevated && feetY > 5.0) {
      nx = THREE.MathUtils.clamp(nx, 5.4, 10.15);
      nz = THREE.MathUtils.clamp(nz, -1.18, 1.18);
    }

    for (let pass = 0; pass < 2; pass++) {
      for (const b of this.colliders) {
        if (feetY + 1.5 < b.minY || feetY + 0.15 > b.maxY) continue;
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
    }
    return { x: nx, z: nz };
  }
}

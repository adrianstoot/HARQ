import * as THREE from 'three';
import {
  BASEMENT_Y,
  HALF_L,
  HALF_W,
  LOWER_STAIR_W,
  MAIN_Y,
  MOD,
  STAIRWELL_D,
  STAIRWELL_W,
  STAIRWELL_X,
  STAIRWELL_Z,
  TERRACE_D,
  TERRACE_W,
  TERRACE_Y,
  TERRACE_Z,
  UPPER_STAIR_W,
} from './crownHallConstants';

export interface ColliderBox2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
  /** Optional dynamic gate: when returning true, collider is bypassed (e.g., auto-opening entrance doors!). */
  isOpen?: () => boolean;
}

/**
 * Physical Architectural Collision & Multi-Level Elevation Engine for S. R. Crown Hall:
 *  - Prevents walking through exterior curtain-wall glass (requires passing through South/North auto-opening doors!)
 *  - Prevents clipping through the twin white-oak cores, critique partitions, vitrine & stairwell guardrails
 *  - Enables true 3-level exploration: Outdoor IIT Campus (0.04 m) -> Floating Travertine Stairs -> Universal Space (+1.83 m)
 *    -> Open Travertine Stairwells -> Illuminated Lower-Level Basement Workshop & Gallery (-1.55 m)!
 */
export class CrownHallWalkEngine {
  private colliders: ColliderBox2D[] = [];
  private level: 'campus' | 'main' | 'basement' = 'main';
  private readonly radius = 0.42;

  constructor(
    private isSouthDoorOpen: () => boolean,
    private isNorthDoorOpen: () => boolean,
  ) {
    this.buildColliders();
  }

  private addBox(minX: number, maxX: number, minZ: number, maxZ: number, minY: number, maxY: number, isOpen?: () => boolean) {
    this.colliders.push({ minX, maxX, minZ, maxZ, minY, maxY, isOpen });
  }

  private buildColliders() {
    const t = 0.22;
    const portalOuter = MOD - 0.14; // Two full 10-ft central bays: [-2.91..-0.14] and [+0.14..+2.91]
    const centerPier = 0.12;        // Real central steel I-mullion dividing left & right double-door sets

    // 1) Exterior Curtain Wall Glass Perimeter (South & North split around the TWO real stainless double-door bays!)
    // South wall (Z = +HALF_W)
    this.addBox(-HALF_L - t, -portalOuter, HALF_W - t, HALF_W + t, MAIN_Y - 0.5, MAIN_Y + 6.0);
    this.addBox(portalOuter, HALF_L + t, HALF_W - t, HALF_W + t, MAIN_Y - 0.5, MAIN_Y + 6.0);
    this.addBox(-centerPier, centerPier, HALF_W - 0.14, HALF_W + 0.14, MAIN_Y - 0.2, MAIN_Y + 3.0);
    // South auto-door colliders for BOTH left & right double-door bays!
    this.addBox(-portalOuter, -centerPier, HALF_W - 0.16, HALF_W + 0.16, MAIN_Y - 0.2, MAIN_Y + 2.6, this.isSouthDoorOpen);
    this.addBox(centerPier, portalOuter, HALF_W - 0.16, HALF_W + 0.16, MAIN_Y - 0.2, MAIN_Y + 2.6, this.isSouthDoorOpen);

    // North wall (Z = -HALF_W)
    this.addBox(-HALF_L - t, -portalOuter, -HALF_W - t, -HALF_W + t, MAIN_Y - 0.5, MAIN_Y + 6.0);
    this.addBox(portalOuter, HALF_L + t, -HALF_W - t, -HALF_W + t, MAIN_Y - 0.5, MAIN_Y + 6.0);
    this.addBox(-centerPier, centerPier, -HALF_W - 0.14, -HALF_W + 0.14, MAIN_Y - 0.2, MAIN_Y + 3.0);
    this.addBox(-portalOuter, -centerPier, -HALF_W - 0.16, -HALF_W + 0.16, MAIN_Y - 0.2, MAIN_Y + 2.6, this.isNorthDoorOpen);
    this.addBox(centerPier, portalOuter, -HALF_W - 0.16, -HALF_W + 0.16, MAIN_Y - 0.2, MAIN_Y + 2.6, this.isNorthDoorOpen);

    // East & West full curtain walls
    this.addBox(HALF_L - t, HALF_L + t, -HALF_W - t, HALF_W + t, MAIN_Y - 0.5, MAIN_Y + 6.0);
    this.addBox(-HALF_L - t, -HALF_L + t, -HALF_W - t, HALF_W + t, MAIN_Y - 0.5, MAIN_Y + 6.0);

    // Basement perimeter retaining walls (keep walker cleanly inside basement while downstairs!)
    const bRec = 0.62;
    this.addBox(-HALF_L, HALF_L, HALF_W - bRec - 0.3, HALF_W - bRec + 0.3, BASEMENT_Y - 0.5, MAIN_Y - 0.3);
    this.addBox(-HALF_L, HALF_L, -HALF_W + bRec - 0.3, -HALF_W + bRec + 0.3, BASEMENT_Y - 0.5, MAIN_Y - 0.3);
    this.addBox(HALF_L - bRec - 0.3, HALF_L - bRec + 0.3, -HALF_W, HALF_W, BASEMENT_Y - 0.5, MAIN_Y - 0.3);
    this.addBox(-HALF_L + bRec - 0.3, -HALF_L + bRec + 0.3, -HALF_W, HALF_W, BASEMENT_Y - 0.5, MAIN_Y - 0.3);

    // 2) Twin Quarter-Sawn White Oak Service Cores (X = ±12.8 m, Z = -3.6 m, 7.4 × 3.2 m)
    for (const side of [-1, 1]) {
      const cx = side * STAIRWELL_X;
      this.addBox(cx - 3.72, cx + 3.72, -3.6 - 1.62, -3.6 + 1.62, MAIN_Y - 0.2, MAIN_Y + 2.6);

      // 3 Guardrail sides around each open stairwell cutout (leaving the inner stair entry open for descending!)
      const stW = STAIRWELL_W;
      const stD = STAIRWELL_D;
      // North guardrail
      this.addBox(cx - stW / 2 - 0.08, cx + stW / 2 + 0.08, STAIRWELL_Z - stD / 2 - 0.08, STAIRWELL_Z - stD / 2 + 0.08, MAIN_Y - 0.2, MAIN_Y + 1.4);
      // South guardrail
      this.addBox(cx - stW / 2 - 0.08, cx + stW / 2 + 0.08, STAIRWELL_Z + stD / 2 - 0.08, STAIRWELL_Z + stD / 2 + 0.08, MAIN_Y - 0.2, MAIN_Y + 1.4);
      // Outer closed end guardrail (opposite the entry side!)
      const endX = cx + side * (stW / 2);
      this.addBox(endX - 0.08, endX + 0.08, STAIRWELL_Z - stD / 2 - 0.08, STAIRWELL_Z + stD / 2 + 0.08, MAIN_Y - 0.2, MAIN_Y + 1.4);
    }

    // 3) Interior Studio Partitions, North Critique Wall & Model Vitrine
    for (const wx of [-22.4, 22.4]) {
      this.addBox(wx - 0.16, wx + 0.16, -1.4 - 4.82, -1.4 + 4.82, MAIN_Y - 0.2, MAIN_Y + 2.6);
    }
    this.addBox(-3.95, 3.95, -10.98, -10.62, MAIN_Y - 0.2, MAIN_Y + 2.6);
    this.addBox(5.9 - 1.32, 5.9 + 1.32, 8.4 - 0.78, 8.4 + 0.78, MAIN_Y - 0.2, MAIN_Y + 1.8);

    // 4) Basement concrete columns (so walker collides physically when walking downstairs!)
    for (let ix = -27.43; ix <= 27.5; ix += 9.144) {
      for (const iz of [-12.2, -4.0, 4.0, 12.2]) {
        this.addBox(ix - 0.26, ix + 0.26, iz - 0.26, iz + 0.26, BASEMENT_Y - 0.2, MAIN_Y - 0.2);
      }
    }
  }

  /** Resets current floor state when entering walk mode at a specific position. */
  syncFloorFromY(y: number) {
    if (y < 0.1) this.level = 'basement';
    else if (y > 1.2) this.level = 'main';
    else this.level = 'campus';
  }

  /** Computes true continuous floor elevation across Campus, South/North Travertine Stairs, Universal Hall & Open Basement Stairs! */
  getFloorHeightAt(x: number, z: number): number {
    // Check if standing inside EITHER real interior open stairwell cutout (±12.8 m, Z = -7.7 m)
    for (const side of [-1, 1]) {
      const cx = side * STAIRWELL_X;
      const inWellZ = Math.abs(z - STAIRWELL_Z) <= STAIRWELL_D / 2 - 0.05;
      const runHalf = (STAIRWELL_W - 0.9) / 2;
      const inWellX = Math.abs(x - cx) <= STAIRWELL_W / 2 + 0.35;
      if (inWellZ && inWellX) {
        // Stairs descend from entry side (cx - side*runHalf at MAIN_Y) toward outer side (cx + side*runHalf at BASEMENT_Y)
        const startX = cx - side * runHalf;
        const endX = cx + side * runHalf;
        const f = THREE.MathUtils.clamp((x - startX) / (endX - startX), 0, 1);
        const h = THREE.MathUtils.lerp(MAIN_Y, BASEMENT_Y, f);
        if (f > 0.78) this.level = 'basement';
        else if (f < 0.22) this.level = 'main';
        return h;
      }
    }

    // Inside footprint of Crown Hall
    const insidePlan = Math.abs(x) <= HALF_L - 0.25 && Math.abs(z) <= HALF_W - 0.25;
    if (insidePlan) {
      return this.level === 'basement' ? BASEMENT_Y : MAIN_Y;
    }

    // Outside footprint -> transition smoothly to campus / exterior floating travertine stairs!
    this.level = 'campus';

    // South exterior floating travertine stairs & wide hovering terrace (Z > HALF_W)
    const terraceNorthZ = TERRACE_Z - TERRACE_D / 2;
    const terraceSouthZ = TERRACE_Z + TERRACE_D / 2;
    if (Math.abs(x) <= UPPER_STAIR_W / 2 + 0.15 && z > HALF_W - 0.3 && z <= terraceNorthZ + 0.08) {
      const f = THREE.MathUtils.clamp((z - HALF_W) / Math.max(0.5, terraceNorthZ - HALF_W), 0, 1);
      return THREE.MathUtils.lerp(MAIN_Y, TERRACE_Y, f);
    }
    if (Math.abs(x) <= TERRACE_W / 2 + 0.15 && z > terraceNorthZ && z <= terraceSouthZ + 0.08) return TERRACE_Y;
    if (Math.abs(x) <= LOWER_STAIR_W / 2 + 0.15 && z > terraceSouthZ && z <= terraceSouthZ + 2.75) {
      const f = THREE.MathUtils.clamp((z - terraceSouthZ) / 2.65, 0, 1);
      return THREE.MathUtils.lerp(TERRACE_Y, 0.04, f);
    }

    // North exterior floating travertine stairs & terrace (Z < -HALF_W)
    if (Math.abs(x) <= 3.6 && z < -HALF_W + 0.3 && z >= -HALF_W - 2.65) {
      const f = THREE.MathUtils.clamp((-HALF_W - z) / 2.6, 0, 1);
      return THREE.MathUtils.lerp(MAIN_Y, TERRACE_Y, f);
    }
    if (Math.abs(x) <= 4.8 && z < -HALF_W - 2.6 && z >= -HALF_W - 6.2) return TERRACE_Y;
    if (Math.abs(x) <= 3.6 && z < -HALF_W - 6.2 && z >= -HALF_W - 8.9) {
      const f = THREE.MathUtils.clamp((-HALF_W - 6.2 - z) / 2.6, 0, 1);
      return THREE.MathUtils.lerp(TERRACE_Y, 0.04, f);
    }

    return 0.04;
  }

  /**
   * Resolves horizontal walk movement with smooth wall-sliding collision detection
   * against curtain walls, closed/open doors, oak cores, partitions & guardrails.
   */
  resolveMove(pos: THREE.Vector3, deltaX: number, deltaZ: number): { x: number; z: number } {
    let nx = THREE.MathUtils.clamp(pos.x + deltaX, -180, 180);
    let nz = THREE.MathUtils.clamp(pos.z + deltaZ, -180, 180);
    const feetY = pos.y - 1.65;
    const r = this.radius;

    // Two-pass circle-vs-AABB push-out for silky smooth wall sliding at corners!
    for (let pass = 0; pass < 2; pass++) {
      for (const box of this.colliders) {
        if (box.isOpen && box.isOpen()) continue;
        if (feetY + 1.5 < box.minY || feetY + 0.15 > box.maxY) continue;

        const closestX = THREE.MathUtils.clamp(nx, box.minX, box.maxX);
        const closestZ = THREE.MathUtils.clamp(nz, box.minZ, box.maxZ);
        const dx = nx - closestX;
        const dz = nz - closestZ;
        const d2 = dx * dx + dz * dz;
        if (d2 < r * r) {
          if (d2 > 1e-6) {
            const d = Math.sqrt(d2);
            const push = r - d;
            nx += (dx / d) * push;
            nz += (dz / d) * push;
          } else {
            // Center fell strictly inside box: push out along nearest edge
            const penL = Math.abs(nx - box.minX);
            const penR = Math.abs(box.maxX - nx);
            const penT = Math.abs(nz - box.minZ);
            const penB = Math.abs(box.maxZ - nz);
            const m = Math.min(penL, penR, penT, penB);
            if (m === penL) nx = box.minX - r;
            else if (m === penR) nx = box.maxX + r;
            else if (m === penT) nz = box.minZ - r;
            else nz = box.maxZ + r;
          }
        }
      }
    }
    return { x: nx, z: nz };
  }
}

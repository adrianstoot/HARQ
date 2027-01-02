import * as THREE from 'three';
import { PY, VILLA_D, VILLA_W } from './villaKarmaConstants';

interface Box2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Physical First-Person Walk & Collision Engine for Villa Karma (Clarens, Lake Geneva):
 * - Smooth height elevation from Rue du Lac forecourt / lakeside circular lawn (0.0 m)
 *   up the Jura limestone steps onto the villa terrace (+0.85 m) and inside the oval foyer & music salon
 * - Solid wall collision keeping the visitor out of structural masonry piers, corner turrets & deep lake waters
 */
export class VillaKarmaWalkEngine {
  private readonly walls: Box2D[] = [
    // East front flanking walls leaving central Doric entrance doorway (X ∈ [-2.0, +2.0]) open!
    { minX: -VILLA_W / 2 - 0.2, maxX: -2.0, minZ: -VILLA_D / 2 - 0.2, maxZ: -VILLA_D / 2 + 0.65 },
    { minX: 2.0, maxX: VILLA_W / 2 + 0.2, minZ: -VILLA_D / 2 - 0.2, maxZ: -VILLA_D / 2 + 0.65 },
    // North (-X) & South (+X) massive side walls
    { minX: -VILLA_W / 2 - 0.2, maxX: -VILLA_W / 2 + 0.65, minZ: -VILLA_D / 2, maxZ: VILLA_D / 2 },
    { minX: VILLA_W / 2 - 0.65, maxX: VILLA_W / 2 + 0.2, minZ: -VILLA_D / 2, maxZ: VILLA_D / 2 },
    // Lakeside (+Z) piers flanking the wide veranda opening (X ∈ [-6.4, +6.4])
    { minX: -VILLA_W / 2, maxX: -6.4, minZ: VILLA_D / 2 - 0.65, maxZ: VILLA_D / 2 + 0.2 },
    { minX: 6.4, maxX: VILLA_W / 2, minZ: VILLA_D / 2 - 0.65, maxZ: VILLA_D / 2 + 0.2 },
    // South cylindrical turrets (+X corners)
    { minX: VILLA_W / 2 - 1.8, maxX: VILLA_W / 2 + 2.6, minZ: VILLA_D / 2 - 2.6, maxZ: VILLA_D / 2 + 2.6 },
    { minX: VILLA_W / 2 - 1.8, maxX: VILLA_W / 2 + 2.6, minZ: -VILLA_D / 2 - 2.6, maxZ: -VILLA_D / 2 + 2.6 },
  ];

  floorHeightAt(x: number, z: number): number {
    // Inside villa or limestone wrap-around terrace plinth
    if (Math.abs(x) <= 13.0 && Math.abs(z) <= 11.2) return PY;
    // East Doric Portico arrival steps (-Z ∈ [-13.5, -11.2])
    if (Math.abs(x) <= 5.5 && z < -11.2 && z >= -13.6) {
      return PY * Math.max(0, Math.min(1, (z + 13.6) / 2.4));
    }
    // South/Lakeside grand stepped terrace descending toward circular lawn (+Z ∈ [11.2, 16.0])
    if (Math.abs(x) <= 9.0 && z > 11.2 && z <= 16.0) {
      return PY * Math.max(0, Math.min(1, (16.0 - z) / 4.8));
    }
    return 0.0;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    // Keep within Clarens peninsula park & pier (prevent walking off seawall into deep lake)
    next.x = Math.max(-72, Math.min(72, next.x));
    next.z = Math.max(-52, Math.min(48, next.z));
    const r = 0.42;
    for (const w of this.walls) {
      if (next.x > w.minX - r && next.x < w.maxX + r && next.z > w.minZ - r && next.z < w.maxZ + r) {
        const dxL = Math.abs(next.x - (w.minX - r));
        const dxR = Math.abs(next.x - (w.maxX + r));
        const dzN = Math.abs(next.z - (w.minZ - r));
        const dzS = Math.abs(next.z - (w.maxZ + r));
        const m = Math.min(dxL, dxR, dzN, dzS);
        if (m === dxL) next.x = w.minX - r;
        else if (m === dxR) next.x = w.maxX + r;
        else if (m === dzN) next.z = w.minZ - r;
        else next.z = w.maxZ + r;
      }
    }
    next.y = this.floorHeightAt(next.x, next.z) + 1.72;
    return next;
  }
}

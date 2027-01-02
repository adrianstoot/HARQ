import * as THREE from 'three';
import { GALLERY_Y } from './kimbellConstants';

/**
 * Physical First-Person Walk & Topographic Height Engine for the Kimbell Art Museum (Fort Worth):
 * - Smoothly walks across the West lawn (0.0 m), enters the Yaupon Holly gravel grove between the twin reflecting pools,
 *   steps up the travertine podium (+1.20 m) beneath the open West cycloid porticos, and strolls freely through
 *   the luminous column-free galleries beneath the 16 cycloid vaults!
 */
export class KimbellWalkEngine {
  floorHeightAt(x: number, z: number): number {
    // Main museum podium & open West porticos (X ∈ [-50, +50], Z ∈ [-27, +27])
    if (Math.abs(x) <= 50.0 && Math.abs(z) <= 27.0) return GALLERY_Y;
    // West entrance steps ascending smoothly between the twin pools (X ∈ [-12, +12], Z ∈ [+27, +31])
    if (Math.abs(x) <= 13.0 && z > 27.0 && z <= 31.5) {
      return GALLERY_Y * Math.max(0, Math.min(1, (31.5 - z) / 4.5));
    }
    return 0.0;
  }

  resolveMove(pos: THREE.Vector3, delta: THREE.Vector3): THREE.Vector3 {
    const next = pos.clone().add(delta);
    next.x = Math.max(-78, Math.min(78, next.x));
    next.z = Math.max(-52, Math.min(68, next.z));
    // Prevent walking directly into the twin West reflecting pools (Z ∈ [28.2, 35.2], |X| ∈ [13.5, 53.0])
    if (next.z > 28.0 && next.z < 35.4 && Math.abs(next.x) > 13.2 && Math.abs(next.x) < 53.5) {
      if (Math.abs(pos.z - 28.0) < Math.abs(pos.z - 35.4)) next.z = 28.0;
      else next.z = 35.4;
    }
    next.y = this.floorHeightAt(next.x, next.z) + 1.70;
    return next;
  }
}

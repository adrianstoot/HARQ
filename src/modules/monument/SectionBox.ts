import * as THREE from 'three';

export interface SectionBoxBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface SectionBoxState extends SectionBoxBounds {
  enabled: boolean;
  inverted: boolean;
}

/**
 * Free 6-Plane Architectural Section Box (+X, -X, +Y, -Y, +Z, -Z):
 * - Calibrates automatically to any target object's real world BoundingBox.
 * - Uses renderer.localClippingEnabled = true & material.clipShadows = true.
 * - Never forces camera position or locks user orbit.
 */
export class SectionBox {
  readonly fullBounds: SectionBoxBounds;
  readonly planes: THREE.Plane[];
  private state: SectionBoxState;
  private origClips = new Map<THREE.Material, THREE.Plane[] | null>();
  private origClipShadows = new Map<THREE.Material, boolean>();
  private applied = false;

  // Wireframe CAD guide cube showing active section volume
  readonly helperMesh: THREE.LineSegments;

  constructor(private target: THREE.Object3D, private renderer: THREE.WebGLRenderer) {
    this.renderer.localClippingEnabled = true;

    const box = new THREE.Box3().setFromObject(this.target);
    const pad = 0.4;
    if (box.isEmpty()) {
      this.fullBounds = { minX: -30, maxX: 30, minY: -2, maxY: 46, minZ: -30, maxZ: 30 };
    } else {
      this.fullBounds = {
        minX: Math.floor((box.min.x - pad) * 10) / 10,
        maxX: Math.ceil((box.max.x + pad) * 10) / 10,
        minY: Math.floor((box.min.y - pad) * 10) / 10,
        maxY: Math.ceil((box.max.y + pad) * 10) / 10,
        minZ: Math.floor((box.min.z - pad) * 10) / 10,
        maxZ: Math.ceil((box.max.z + pad) * 10) / 10,
      };
    }

    this.state = { ...this.fullBounds, enabled: false, inverted: false };
    this.planes = [
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), this.state.maxX), // +X
      new THREE.Plane(new THREE.Vector3(1, 0, 0), -this.state.minX), // -X
      new THREE.Plane(new THREE.Vector3(0, -1, 0), this.state.maxY), // +Y
      new THREE.Plane(new THREE.Vector3(0, 1, 0), -this.state.minY), // -Y
      new THREE.Plane(new THREE.Vector3(0, 0, -1), this.state.maxZ), // +Z
      new THREE.Plane(new THREE.Vector3(0, 0, 1), -this.state.minZ), // -Z
    ];

    const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    const mat = new THREE.LineBasicMaterial({ color: 0xc48a5a, transparent: true, opacity: 0.72 });
    this.helperMesh = new THREE.LineSegments(geo, mat);
    this.helperMesh.visible = false;
    this.syncHelper();
  }

  getState(): SectionBoxState {
    return { ...this.state };
  }

  private syncPlanes() {
    const s = this.state;
    const inv = s.inverted ? -1 : 1;
    // Standard keeps interior inside box; inverted clips interior box out
    this.planes[0].set(new THREE.Vector3(-inv, 0, 0), inv * s.maxX);
    this.planes[1].set(new THREE.Vector3(inv, 0, 0), -inv * s.minX);
    this.planes[2].set(new THREE.Vector3(0, -inv, 0), inv * s.maxY);
    this.planes[3].set(new THREE.Vector3(0, inv, 0), -inv * s.minY);
    this.planes[4].set(new THREE.Vector3(0, 0, -inv), inv * s.maxZ);
    this.planes[5].set(new THREE.Vector3(0, 0, inv), -inv * s.minZ);
    this.syncHelper();
  }

  private syncHelper() {
    const s = this.state;
    const sx = Math.max(0.2, s.maxX - s.minX);
    const sy = Math.max(0.2, s.maxY - s.minY);
    const sz = Math.max(0.2, s.maxZ - s.minZ);
    this.helperMesh.scale.set(sx, sy, sz);
    this.helperMesh.position.set(
      (s.minX + s.maxX) * 0.5,
      (s.minY + s.maxY) * 0.5,
      (s.minZ + s.maxZ) * 0.5,
    );
    this.helperMesh.visible = s.enabled;
  }

  /** Re-applies active clipping planes across current materials on target (supports live PBR <-> Scan swaps). */
  reapplyToCurrentMaterials() {
    if (!this.state.enabled) return;
    this.target.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        if (!mat) continue;
        if (!this.origClips.has(mat)) {
          this.origClips.set(mat, mat.clippingPlanes);
          this.origClipShadows.set(mat, mat.clipShadows);
        }
        mat.clippingPlanes = this.planes;
        mat.clipShadows = true;
        mat.needsUpdate = true;
      }
    });
    this.applied = true;
  }

  setEnabled(enabled: boolean) {
    if (this.state.enabled === enabled) return;
    this.state.enabled = enabled;
    if (enabled) {
      this.syncPlanes();
      this.reapplyToCurrentMaterials();
    } else if (this.applied) {
      for (const [mat, orig] of this.origClips.entries()) {
        mat.clippingPlanes = orig;
        mat.clipShadows = this.origClipShadows.get(mat) ?? false;
        mat.needsUpdate = true;
      }
      this.origClips.clear();
      this.origClipShadows.clear();
      this.applied = false;
      this.syncHelper();
    }
  }

  setBounds(patch: Partial<SectionBoxBounds>) {
    this.state = {
      ...this.state,
      ...patch,
    };
    this.syncPlanes();
  }

  setInverted(inverted: boolean) {
    this.state.inverted = inverted;
    this.syncPlanes();
  }

  reset() {
    this.state = { ...this.fullBounds, enabled: this.state.enabled, inverted: false };
    this.syncPlanes();
  }

  dispose() {
    this.setEnabled(false);
    this.helperMesh.geometry.dispose();
    (this.helperMesh.material as THREE.Material).dispose();
  }
}

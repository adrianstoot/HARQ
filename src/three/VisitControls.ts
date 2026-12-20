import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class VisitControls {
  private keys = new Set<string>();
  private walking = false;
  private pointer: number | null = null;
  private last = 0;
  private phi = 0;
  private theta = 0;
  private limits: number[] = [];
  private code = new AbortController();
  private clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  private groundSampler: ((x: number, z: number) => number) | null = null;
  private eyeHeight = 1.75;
  private walkSpeed = 4.2;
  private sprintSpeed = 16.0;
  private followTerrain = false;
  private onWalkToggle?: (walking: boolean) => void;

  constructor(
    private renderer: THREE.WebGLRenderer,
    private camera: THREE.PerspectiveCamera,
    private controls: OrbitControls,
    private level: number,
    private changed: () => void,
  ) {
    const options = { signal: this.code.signal };
    const canvas = renderer.domElement;
    window.addEventListener(
      'keydown',
      (e) => {
        if (
          !this.walking ||
          e.ctrlKey ||
          e.altKey ||
          e.metaKey ||
          /INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement)?.tagName)
        )
          return;
        if (e.code === 'KeyF' && this.groundSampler) {
          this.followTerrain = !this.followTerrain;
          e.preventDefault();
          return;
        }
        if (e.code === 'Escape') {
          this.setWalking(false);
          this.onWalkToggle?.(false);
          return;
        }
        if (
          [
            'KeyW',
            'KeyS',
            'KeyA',
            'KeyD',
            'KeyQ',
            'KeyE',
            'KeyC',
            'Space',
            'ShiftLeft',
            'ShiftRight',
            'ArrowUp',
            'ArrowDown',
            'ArrowRight',
            'ArrowLeft',
          ].includes(e.code)
        ) {
          this.keys.add(e.code);
          e.preventDefault();
        }
      },
      options,
    );
    window.addEventListener('keyup', (e) => this.keys.delete(e.code), options);
    window.addEventListener('blur', () => this.keys.clear(), options);
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        if (!this.walking) return;
        this.pointer = e.pointerId;
        canvas.setPointerCapture(e.pointerId);
      },
      options,
    );
    canvas.addEventListener(
      'pointermove',
      (e) => {
        if (!this.walking || this.pointer !== e.pointerId) return;
        this.theta -= e.movementX * 0.0032;
        this.phi = THREE.MathUtils.clamp(this.phi - e.movementY * 0.0032, -1.47, 1.47);
        this.orient();
      },
      options,
    );
    canvas.addEventListener(
      'wheel',
      (e) => {
        if (!this.walking) return;
        e.preventDefault();
        const step = -Math.sign(e.deltaY) * (this.keys.has('ShiftLeft') ? 8.5 : 3.2);
        const dir = new THREE.Vector3(-Math.sin(this.theta), 0, -Math.cos(this.theta));
        this.camera.position.addScaledVector(dir, step);
        this.clampHeight();
        this.orient();
      },
      { ...options, passive: false },
    );
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      canvas.addEventListener(ev, () => (this.pointer = null), options);
    }
  }

  /** Optional terrain height sampler for large georeferenced sites (e.g. Acropolis of Athens). */
  configureTerrain(opts: {
    sampler: (x: number, z: number) => number;
    eyeHeight?: number;
    walkSpeed?: number;
    sprintSpeed?: number;
    followTerrain?: boolean;
    onWalkToggle?: (walking: boolean) => void;
  }) {
    this.groundSampler = opts.sampler;
    this.eyeHeight = opts.eyeHeight ?? 1.75;
    this.walkSpeed = opts.walkSpeed ?? 7.5;
    this.sprintSpeed = opts.sprintSpeed ?? 26.0;
    this.followTerrain = opts.followTerrain ?? true;
    this.onWalkToggle = opts.onWalkToggle;
  }

  setFollowTerrain(value: boolean) {
    this.followTerrain = value;
  }

  isWalking(): boolean {
    return this.walking;
  }

  setCut(amount: number | null) {
    this.clip.constant = (amount ?? 1) * this.level;
    this.renderer.clippingPlanes = amount === null ? [] : [this.clip];
    this.changed();
  }

  setWalking(value: boolean) {
    if (this.walking === value) return;
    const c = this.controls;
    this.walking = value;
    this.keys.clear();
    this.pointer = null;
    c.enabled = !value;
    if (value) {
      this.limits = [c.minDistance, c.maxPolarAngle, this.camera.fov, this.camera.near];
      c.minDistance = 0.02;
      c.maxPolarAngle = Math.PI;
      this.camera.fov = Math.max(this.camera.fov, 64);
      this.camera.near = 0.08;
      const dir = this.camera.getWorldDirection(new THREE.Vector3());
      this.phi = Math.asin(THREE.MathUtils.clamp(dir.y, -0.99, 0.99));
      this.theta = Math.atan2(-dir.x, -dir.z);
      this.last = performance.now();
      this.clampHeight();
      this.orient();
    } else {
      [c.minDistance, c.maxPolarAngle, this.camera.fov, this.camera.near] = this.limits;
      c.target
        .copy(this.camera.position)
        .addScaledVector(this.camera.getWorldDirection(new THREE.Vector3()), Math.max(c.minDistance, 4));
    }
    this.camera.updateProjectionMatrix();
    this.changed();
  }

  private clampHeight() {
    if (!this.groundSampler) {
      this.camera.position.y = Math.max(0.35, this.camera.position.y);
      return;
    }
    const groundY = this.groundSampler(this.camera.position.x, this.camera.position.z);
    if (this.followTerrain && !this.keys.has('KeyE') && !this.keys.has('Space') && !this.keys.has('KeyQ') && !this.keys.has('KeyC')) {
      const targetY = groundY + this.eyeHeight;
      this.camera.position.y += (targetY - this.camera.position.y) * 0.22;
    }
    this.camera.position.y = Math.max(groundY + 1.05, this.camera.position.y);
  }

  private orient() {
    const dx = Math.cos(this.phi);
    this.controls.target
      .set(-Math.sin(this.theta) * dx, Math.sin(this.phi), -Math.cos(this.theta) * dx)
      .add(this.camera.position);
    this.camera.lookAt(this.controls.target);
    this.controls.update();
  }

  tick() {
    if (!this.walking) return;
    const now = performance.now();
    const sprint = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const d = Math.min(0.06, (now - this.last) / 1000) * (sprint ? this.sprintSpeed : this.walkSpeed);
    this.last = now;
    if (!this.keys.size) return;
    const down = (key: string, alt = '') => Number(this.keys.has(key) || (alt && this.keys.has(alt)));
    const s = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
    const r = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
    const v = down('KeyE', 'Space') - down('KeyQ', 'KeyC');
    if (v !== 0) this.followTerrain = false;
    const x = Math.sin(this.theta);
    const z = Math.cos(this.theta);
    const move = new THREE.Vector3(r * z - s * x, v, -s * z - r * x);
    if (move.lengthSq() > 0) {
      move.normalize();
      this.camera.position.addScaledVector(move, d);
    }
    this.clampHeight();
    this.orient();
  }

  dispose() {
    this.code.abort();
  }
}

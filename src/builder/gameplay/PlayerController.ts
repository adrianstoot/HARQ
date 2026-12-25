import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import type { BuilderMaterials } from '../engine/MaterialLibrary';
import type { SimSpeed, ToolId } from '../types';

/**
 * First-person dual-input PlayerController (Keyboard+Mouse + Gamepad API)
 * with PointerLockControls + drag-to-look fallback, camera inertia, tool-weighted head-bobbing,
 * differentiated tool recoil, real-time kbm/gamepad hot-swap detection, and time speed hotkeys.
 */

export interface PlayerInputEvents {
  onPrimaryAction: () => void;
  onSecondaryAction: () => void;
  onTrimAction: () => void;
  onCheckAction: () => void;
  onWheelAdjust: (delta: number) => void;
  onSelectTool: (tool: ToolId) => void;
  onToggleFlight: () => void;
  onToggleTabulae: () => void;
  onToggleBrake: () => void;
  onSetSpeed: (speed: SimSpeed) => void;
  onStepSound: () => void;
}

const TOOL_WEIGHT: Record<ToolId, number> = {
  groma: 0.9,
  fistuca: 1.75,
  truella: 0.72,
  bipedalis: 1.48,
  mallet: 1.25,
  chisel: 0.95,
  libella: 0.85,
  rope: 1.15,
};

const TOOL_ORDER_LIST: ToolId[] = ['groma', 'fistuca', 'truella', 'bipedalis', 'mallet', 'chisel', 'libella', 'rope'];

export class PlayerController {
  readonly controls: PointerLockControls;
  readonly viewModelRoot = new THREE.Group();
  private toolGroups = new Map<ToolId, THREE.Group>();
  private activeTool: ToolId = 'groma';
  private keys = new Set<string>();
  private flightMode = false;
  private recoil = 0;
  private bobPhase = 0;
  private stepAccum = 0;
  private dragActive = false;
  private lastX = 0;
  private lastY = 0;
  private locked = false;
  private enabled = true;
  private prevGamepadBtn = false;
  private inputMode: 'kbm' | 'gamepad' = 'kbm';
  private moveVel = new THREE.Vector3();

  private readonly dom: HTMLCanvasElement;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly events: PlayerInputEvents;

  constructor(
    camera: THREE.PerspectiveCamera,
    dom: HTMLCanvasElement,
    mats: BuilderMaterials,
    events: PlayerInputEvents,
  ) {
    this.camera = camera;
    this.dom = dom;
    this.events = events;
    this.controls = new PointerLockControls(camera, dom);

    this.buildViewModel(mats);
    this.camera.add(this.viewModelRoot);
    this.setActiveTool('groma');

    this.controls.addEventListener('lock', () => {
      this.locked = true;
    });
    this.controls.addEventListener('unlock', () => {
      this.locked = false;
    });

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.dom.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    this.dom.addEventListener('wheel', this.onWheel, { passive: false });
    this.dom.addEventListener('contextmenu', this.onContextMenu);
  }

  private buildViewModel(mats: BuilderMaterials) {
    this.viewModelRoot.position.set(0, -0.18, -0.52);

    const makeForearm = (side: -1 | 1) => {
      const g = new THREE.Group();
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.34, 10), mats.skin);
      arm.rotation.x = Math.PI / 2.2;
      arm.rotation.z = side * -0.18;
      arm.position.set(side * 0.24, -0.15, 0.14);
      const wristBand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.042, 0.075, 10), mats.timberAged);
      wristBand.rotation.x = Math.PI / 2.2;
      wristBand.position.set(side * 0.23, -0.13, 0.08);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.043, 10, 8), mats.skin);
      hand.scale.set(0.95, 0.72, 1.15);
      hand.position.set(side * 0.20, -0.095, -0.02);
      g.add(arm, wristBand, hand);
      return g;
    };

    // Tool 1: Groma (bronze cross surveyor head)
    const groma = new THREE.Group();
    groma.add(makeForearm(1));
    const gStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.56, 8), mats.timberAged);
    gStaff.position.set(0.2, -0.12, -0.04);
    gStaff.rotation.x = -0.22;
    const gArmA = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.016, 0.018), mats.bronzeAged);
    gArmA.position.set(0.2, 0.14, -0.1);
    const gArmB = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.016, 0.26), mats.bronzeAged);
    gArmB.position.set(0.2, 0.14, -0.1);
    groma.add(gStaff, gArmA, gArmB);
    this.toolGroups.set('groma', groma);

    // Tool 2: Fistuca (heavy wooden rammer)
    const fistuca = new THREE.Group();
    fistuca.add(makeForearm(-1), makeForearm(1));
    const fBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.105, 0.34, 12), mats.timberAged);
    fBlock.position.set(0.0, -0.12, -0.06);
    const fRing = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.012, 8, 16), mats.ironForged);
    fRing.rotation.x = Math.PI / 2;
    fRing.position.set(0.0, -0.26, -0.06);
    fistuca.add(fBlock, fRing);
    this.toolGroups.set('fistuca', fistuca);

    // Tool 3: Truella (bricklayer steel trowel + wooden handle)
    const truella = new THREE.Group();
    truella.add(makeForearm(1));
    const tHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.14, 10), mats.timberFresh);
    tHandle.rotation.x = Math.PI / 2.2;
    tHandle.position.set(0.19, -0.08, -0.04);
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, -0.06);
    bladeShape.lineTo(0.065, -0.02);
    bladeShape.lineTo(0, 0.17);
    bladeShape.lineTo(-0.065, -0.02);
    bladeShape.closePath();
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: 0.005, bevelEnabled: false }), mats.steelTool);
    blade.rotation.x = -Math.PI / 2.15;
    blade.position.set(0.19, -0.08, -0.13);
    const mortarDab = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.032, 7), mats.wetMortar);
    mortarDab.position.set(0.19, -0.06, -0.18);
    truella.add(tHandle, blade, mortarDab);
    this.toolGroups.set('truella', truella);

    // Tool 4: Triangular Roman brick (sesquipedalis/bipedalis held with BOTH hands!)
    const bipedalis = new THREE.Group();
    bipedalis.add(makeForearm(-1), makeForearm(1));
    const tri = new THREE.Shape();
    tri.moveTo(-0.19, -0.09);
    tri.lineTo(0.19, -0.09);
    tri.lineTo(0.0, 0.16);
    tri.closePath();
    const brickGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.048, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 });
    const brickMesh = new THREE.Mesh(brickGeo, mats.opusTestaceumFine);
    brickMesh.rotation.x = -Math.PI / 2 + 0.25;
    brickMesh.position.set(0, -0.09, -0.04);
    const rightTrowel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.006, 0.11), mats.steelTool);
    rightTrowel.position.set(0.24, -0.04, -0.12);
    bipedalis.add(brickMesh, rightTrowel);
    this.toolGroups.set('bipedalis', bipedalis);

    // Tool 5: Wooden carpenter mallet + left hand iron spike
    const mallet = new THREE.Group();
    mallet.add(makeForearm(-1), makeForearm(1));
    const mHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.34, 10), mats.timberFresh);
    mHandle.position.set(0.20, -0.04, -0.04);
    mHandle.rotation.z = 0.28;
    const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.155), mats.timberAged);
    mHead.position.set(0.15, 0.12, -0.04);
    mHead.rotation.z = 0.28;
    const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.002, 0.18, 6), mats.ironForged);
    spike.rotation.z = -Math.PI / 2.2;
    spike.position.set(-0.12, -0.06, -0.05);
    const spikeHead = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.032, 0.032), mats.ironForged);
    spikeHead.position.set(-0.20, -0.075, -0.05);
    mallet.add(mHandle, mHead, spike, spikeHead);
    this.toolGroups.set('mallet', mallet);

    // Tool 6: Marble chisel + bronze wall clip
    const chisel = new THREE.Group();
    chisel.add(makeForearm(-1), makeForearm(1));
    const cShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.22, 8), mats.ironForged);
    cShaft.rotation.x = Math.PI / 2.2;
    cShaft.position.set(-0.15, -0.07, -0.06);
    const cMallet = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.075, 0.13), mats.timberAged);
    cMallet.position.set(0.17, 0.08, -0.04);
    const cH = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.28, 8), mats.timberFresh);
    cH.position.set(0.20, -0.05, -0.04);
    cH.rotation.z = 0.22;
    chisel.add(cShaft, cMallet, cH);
    this.toolGroups.set('chisel', chisel);

    // Tool 7: Libella wooden spirit level
    const libella = new THREE.Group();
    libella.add(makeForearm(-1), makeForearm(1));
    const lBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.045, 0.038), mats.timberAged);
    lBody.position.set(0, -0.07, -0.05);
    const lGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.09, 10),
      new THREE.MeshStandardMaterial({ color: 0x76e86b, emissive: 0x2f8822, emissiveIntensity: 0.6, roughness: 0.2 }),
    );
    lGlass.rotation.z = Math.PI / 2;
    lGlass.position.set(0, -0.045, -0.05);
    libella.add(lBody, lGlass);
    this.toolGroups.set('libella', libella);

    // Tool 8: Rope control / crane lever hands
    const rope = new THREE.Group();
    rope.add(makeForearm(-1), makeForearm(1));
    const rLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 10), mats.hempRope);
    rLeft.position.set(-0.2, -0.02, -0.04);
    rLeft.rotation.z = -0.18;
    const rHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 10), mats.timberAged);
    rHandle.position.set(0.22, -0.02, -0.04);
    rHandle.rotation.z = 0.16;
    rope.add(rLeft, rHandle);
    this.toolGroups.set('rope', rope);

    for (const g of this.toolGroups.values()) {
      g.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          o.castShadow = false;
          o.receiveShadow = false;
        }
      });
      this.viewModelRoot.add(g);
    }
  }

  setActiveTool(tool: ToolId) {
    this.activeTool = tool;
    for (const [id, g] of this.toolGroups.entries()) {
      g.visible = id === tool;
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) this.keys.clear();
  }

  triggerRecoil(strength = 1.0) {
    this.recoil = Math.min(1.4, Math.max(this.recoil, strength));
  }

  isLocked() {
    return this.locked;
  }

  isFlightMode() {
    return this.flightMode;
  }

  getInputMode(): 'kbm' | 'gamepad' {
    return this.inputMode;
  }

  setFlightMode(on: boolean) {
    this.flightMode = on;
  }

  isPrecisionHeld() {
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  hasGamepad() {
    const pads = navigator.getGamepads?.();
    if (!pads) return false;
    return Array.from(pads).some((p) => Boolean(p && p.connected));
  }

  placePose(pos: [number, number, number], lookAt: [number, number, number]) {
    this.camera.position.set(pos[0], pos[1], pos[2]);
    this.camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    this.inputMode = 'kbm';
    if (!this.enabled) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) {
      e.preventDefault();
    }
    this.keys.add(e.code);
    if (e.code === 'Space' && !this.flightMode) {
      this.events.onSetSpeed(0);
    } else if (e.code === 'Digit1') {
      this.events.onSetSpeed(1);
    } else if (e.code === 'Digit2') {
      this.events.onSetSpeed(4);
    } else if (e.code === 'Digit3') {
      this.events.onSetSpeed(16);
    } else if (e.code === 'KeyQ') {
      const idx = (TOOL_ORDER_LIST.indexOf(this.activeTool) + 1) % TOOL_ORDER_LIST.length;
      this.events.onSelectTool(TOOL_ORDER_LIST[idx]);
    } else if (e.code === 'KeyG') {
      this.flightMode = !this.flightMode;
      this.events.onToggleFlight();
    } else if (e.code === 'KeyE') {
      this.events.onPrimaryAction();
    } else if (e.code === 'KeyX') {
      this.events.onTrimAction();
    } else if (e.code === 'KeyR') {
      this.events.onCheckAction();
    } else if (e.code === 'Tab') {
      this.events.onToggleTabulae();
    } else if (e.code === 'KeyB') {
      this.events.onToggleBrake();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onMouseDown = (e: MouseEvent) => {
    if (!this.enabled) return;
    if (e.button === 0) {
      this.dragActive = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.events.onPrimaryAction();
    } else if (e.button === 2) {
      this.events.onSecondaryAction();
    }
  };

  private onMouseMove = (e: MouseEvent) => {
    if (!this.enabled || this.locked || !this.dragActive) return;
    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    const sens = this.isPrecisionHeld() ? 0.0014 : 0.0032;
    this.camera.rotation.y -= dx * sens;
    this.camera.rotation.x = THREE.MathUtils.clamp(this.camera.rotation.x - dy * sens, -1.42, 1.42);
  };

  private onMouseUp = () => {
    this.dragActive = false;
  };

  private onWheel = (e: WheelEvent) => {
    if (!this.enabled) return;
    e.preventDefault();
    this.events.onWheelAdjust(Math.sign(e.deltaY) * (this.isPrecisionHeld() ? 0.25 : 1.0));
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  update(dt: number, elapsed: number, allowViewModel = true) {
    this.viewModelRoot.visible = allowViewModel;
    if (!this.enabled) return;

    let fwd = 0;
    let strafe = 0;
    let vertical = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
    if (this.flightMode) {
      if (this.keys.has('Space')) vertical += 1;
      if (this.keys.has('ControlLeft') || this.keys.has('KeyC')) vertical -= 1;
    }

    // Gamepad API support with real-time hot-swap glyph tracking
    const pads = navigator.getGamepads?.();
    const pad = pads ? Array.from(pads).find((p) => p && p.connected) : null;
    if (pad) {
      const dead = (v: number) => (Math.abs(v) > 0.14 ? v : 0);
      const ax0 = dead(pad.axes[0] ?? 0);
      const ax1 = dead(pad.axes[1] ?? 0);
      const rx = dead(pad.axes[2] ?? 0);
      const ry = dead(pad.axes[3] ?? 0);
      if (ax0 || ax1 || rx || ry || pad.buttons.some((b) => b.pressed)) {
        this.inputMode = 'gamepad';
      }
      strafe += ax0;
      fwd -= ax1;
      if (rx || ry) {
        this.camera.rotation.y -= rx * 1.9 * dt;
        this.camera.rotation.x = THREE.MathUtils.clamp(this.camera.rotation.x - ry * 1.5 * dt, -1.42, 1.42);
      }
      const rtPressed = Boolean(pad.buttons[7]?.pressed || pad.buttons[0]?.pressed);
      if (rtPressed && !this.prevGamepadBtn) this.events.onPrimaryAction();
      this.prevGamepadBtn = rtPressed;
      if (pad.buttons[4]?.pressed) this.events.onWheelAdjust(-0.5 * dt * 10);
      if (pad.buttons[5]?.pressed) this.events.onWheelAdjust(0.5 * dt * 10);
    }

    const weight = TOOL_WEIGHT[this.activeTool] ?? 1.0;
    const baseSpeed = (this.isPrecisionHeld() ? 2.6 : this.flightMode ? 12.5 : 8.2) / (0.85 + weight * 0.15);
    const desiredVel = new THREE.Vector3();
    const movingInput = Math.hypot(fwd, strafe) > 0.05;
    if (movingInput) {
      const len = Math.hypot(fwd, strafe);
      const forwardDir = new THREE.Vector3();
      this.camera.getWorldDirection(forwardDir);
      forwardDir.y = 0;
      if (forwardDir.lengthSq() > 0.0001) forwardDir.normalize();
      const rightDir = new THREE.Vector3().crossVectors(forwardDir, THREE.Object3D.DEFAULT_UP).normalize();
      desiredVel.addScaledVector(forwardDir, (fwd / len) * baseSpeed);
      desiredVel.addScaledVector(rightDir, (strafe / len) * baseSpeed);
    }
    // Smooth first-person physical inertia (acceleration & braking curve)
    const accel = movingInput ? 10.5 : 8.2;
    this.moveVel.lerp(desiredVel, 1 - Math.exp(-accel * dt));
    this.camera.position.addScaledVector(this.moveVel, dt);
    const speedMag = Math.hypot(this.moveVel.x, this.moveVel.z);
    const moving = speedMag > 0.35;

    if (moving) {
      this.bobPhase += dt * (this.isPrecisionHeld() ? 5.2 : 8.8) * (speedMag / Math.max(1, baseSpeed));
      this.stepAccum += dt;
      if (!this.flightMode && this.stepAccum > 0.52) {
        this.stepAccum = 0;
        this.events.onStepSound();
      }
    } else {
      this.bobPhase += dt * 1.45;
    }

    if (this.flightMode && vertical !== 0) {
      this.camera.position.y += vertical * 9.5 * dt;
    }

    // Clamp to historic Campus Martius walkable bounds
    this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x, -110, 110);
    this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z, -85, 110);
    this.camera.position.y = THREE.MathUtils.clamp(this.camera.position.y, 1.45, 58);

    // Tool-weighted head-bobbing + differentiated recoil
    this.recoil = Math.max(0, this.recoil - dt * (this.activeTool === 'mallet' || this.activeTool === 'fistuca' ? 3.8 : 4.8));
    const bobAmt = (moving ? 0.014 : 0.0035) * weight;
    const hitDip = Math.sin(this.recoil * Math.PI) * 0.095;
    this.viewModelRoot.position.set(
      Math.sin(this.bobPhase * 0.5) * bobAmt + (this.activeTool === 'truella' ? hitDip * 0.65 : 0),
      -0.18 + Math.abs(Math.cos(this.bobPhase)) * bobAmt - hitDip * (this.activeTool === 'fistuca' ? 1.1 : 0.45),
      -0.52 + hitDip * (this.activeTool === 'truella' ? -0.55 : 0.7),
    );
    this.viewModelRoot.rotation.set(
      hitDip * (this.activeTool === 'mallet' ? 1.15 : 0.72) + Math.sin(elapsed * 1.1) * 0.008,
      Math.sin(this.bobPhase * 0.5) * 0.012 + (this.activeTool === 'truella' ? hitDip * 0.45 : 0),
      this.activeTool === 'mallet' ? hitDip * -1.4 : this.activeTool === 'rope' ? hitDip * 0.5 : 0,
    );
  }

  dispose() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.dom.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.dom.removeEventListener('wheel', this.onWheel);
    this.dom.removeEventListener('contextmenu', this.onContextMenu);
    this.controls.dispose();
    this.camera.remove(this.viewModelRoot);
    this.viewModelRoot.traverse((o) => {
      if ((o as THREE.Mesh).geometry) (o as THREE.Mesh).geometry.dispose();
    });
  }
}

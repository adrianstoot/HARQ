/**
 * Decoupled fixed-timestep 60 Hz simulation loop for the Pantheon Constructor.
 * Models:
 * - Opus caementicium compaction density (0..100%) and Calx:Pozzolana:Caementa mix moisture
 * - Polyspaston crane rope tension, load sway pendulum damping, winch cable wear & boom swing
 * - Libella spirit bubble oscillation & constructive tolerance (±mm)
 * - Falsework load & structural stability based on spikes/wedges locked
 */

export const FIXED_DT = 1 / 60;

export interface PhysicsState {
  // Foundation compaction
  concreteDensity: number;
  concreteMixMoisture: number; // ideal 42..62%
  // Masonry tolerance & Libella
  brickYawErrorDeg: number; // 0 = perfectly tangent to curved drum
  libellaAngleDeg: number; // dynamic pendulum bubble offset
  libellaVelDeg: number;
  libellaTargetDeg: number;
  // Polyspaston crane
  craneHeight: number; // 0..1 (1 = hoisted up to cornice bed)
  craneVel: number;
  craneBoomDeg: number;
  craneLoadTons: number;
  craneCapacityTons: number;
  craneBrakeLocked: boolean;
  ropeTensionPct: number;
  ropeSwayDeg: number;
  ropeSwayVel: number;
  cableWearPct: number;
  // Centering falsework
  falseworkLoadTons: number;
  falseworkStabilityPct: number;
  // Marble cladding
  marbleJointMm: number;
}

export class PhysicsLoop {
  private accumulator = 0;
  readonly state: PhysicsState = {
    concreteDensity: 18,
    concreteMixMoisture: 52,
    brickYawErrorDeg: 1.8,
    libellaAngleDeg: 0.4,
    libellaVelDeg: 0,
    libellaTargetDeg: 0,
    craneHeight: 0.42,
    craneVel: 0,
    craneBoomDeg: 8,
    craneLoadTons: 1.8,
    craneCapacityTons: 2.5,
    craneBrakeLocked: false,
    ropeTensionPct: 72,
    ropeSwayDeg: 0,
    ropeSwayVel: 0,
    cableWearPct: 12,
    falseworkLoadTons: 3.4,
    falseworkStabilityPct: 84,
    marbleJointMm: 2.0,
  };

  step(frameDt: number) {
    const clamped = Math.min(0.1, Math.max(0, frameDt));
    this.accumulator += clamped;
    while (this.accumulator >= FIXED_DT) {
      this.tick60Hz(FIXED_DT);
      this.accumulator -= FIXED_DT;
    }
  }

  private tick60Hz(dt: number) {
    const s = this.state;

    // 1. Libella spirit bubble spring-damper physics (smooth liquid inertia)
    s.libellaTargetDeg = s.brickYawErrorDeg * 0.48;
    const bubbleForce = (s.libellaTargetDeg - s.libellaAngleDeg) * 28.0 - s.libellaVelDeg * 6.5;
    s.libellaVelDeg += bubbleForce * dt;
    s.libellaAngleDeg += s.libellaVelDeg * dt;

    // 2. Polyspaston crane winch & pendulum sway damping
    if (!s.craneBrakeLocked && Math.abs(s.craneVel) > 0.0001) {
      s.craneHeight = Math.min(1, Math.max(0, s.craneHeight + s.craneVel * dt));
      s.ropeSwayVel += s.craneVel * 14.0 * dt;
      s.cableWearPct = Math.min(100, s.cableWearPct + Math.abs(s.craneVel) * 0.9 * dt);
      s.craneVel *= Math.pow(0.08, dt);
    }
    const swayAcc = -s.ropeSwayDeg * 14.5 - s.ropeSwayVel * 2.1;
    s.ropeSwayVel += swayAcc * dt;
    s.ropeSwayDeg += s.ropeSwayVel * dt;

    // Dynamic rope tension from static load + vertical acceleration impulse
    const loadRatio = s.craneLoadTons / s.craneCapacityTons;
    const dynamicSpike = Math.abs(s.craneVel) * 18 + Math.abs(s.ropeSwayDeg) * 0.65;
    s.ropeTensionPct = Math.min(100, Math.max(10, Math.round(loadRatio * 92 + dynamicSpike)));

    // 3. Subtle natural drying of fresh Roman mortar
    s.concreteMixMoisture = Math.max(24, Math.min(82, s.concreteMixMoisture - 0.04 * dt));
  }

  getToleranceMm(): number {
    return Number((Math.abs(this.state.brickYawErrorDeg) * 0.85).toFixed(1));
  }

  impulseLibella(deg: number) {
    this.state.libellaVelDeg += deg * 4.5;
  }

  tampConcrete() {
    const idealBoost = this.state.concreteMixMoisture >= 42 && this.state.concreteMixMoisture <= 64 ? 1.0 : 0.55;
    this.state.concreteDensity = Math.min(100, Math.round(this.state.concreteDensity + 20 * idealBoost));
    this.impulseLibella(1.4);
  }

  adjustMixMoisture(delta: number) {
    this.state.concreteMixMoisture = Math.max(24, Math.min(82, this.state.concreteMixMoisture + delta));
  }

  adjustBrickYaw(deltaDeg: number) {
    this.state.brickYawErrorDeg = Math.max(-9, Math.min(9, this.state.brickYawErrorDeg + deltaDeg));
    this.impulseLibella(deltaDeg * 0.45);
  }

  adjustCraneHoist(deltaVel: number) {
    if (this.state.craneBrakeLocked) return;
    this.state.craneVel = Math.max(-0.35, Math.min(0.35, this.state.craneVel + deltaVel));
  }

  adjustCraneBoom(deltaDeg: number) {
    if (this.state.craneBrakeLocked) return;
    this.state.craneBoomDeg = Math.max(-24, Math.min(24, this.state.craneBoomDeg + deltaDeg));
    this.state.ropeSwayVel += deltaDeg * 0.8;
  }

  lockFalseworkStep(done: number, total: number) {
    this.state.falseworkStabilityPct = Math.min(100, Math.round(80 + (done / Math.max(1, total)) * 20));
    this.state.falseworkLoadTons = Number((3.4 + (done / Math.max(1, total)) * 1.1).toFixed(1));
  }

  adjustMarbleJoint(deltaMm: number) {
    this.state.marbleJointMm = Math.max(0.5, Math.min(6.0, Number((this.state.marbleJointMm + deltaMm).toFixed(1))));
  }
}

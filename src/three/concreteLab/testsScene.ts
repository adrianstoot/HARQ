import * as THREE from 'three';
import {
  computeAbramsPhysics,
  computeCompressionPhysics,
  computeSteelPhysics,
  type LabTestId,
} from '@/data/concreteSteelData';
import { addMesh, createForceArrow, type ConcreteLabMats } from './materials';
import type { Concrete3DModel, ExplodableEntry, LabRuntimeParams } from './types';

/* ───────── LAB 01: CONO DE ABRAMS (UNE-EN 12350-2) ───────── */
function buildAbramsTest(mats: ConcreteLabMats): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  // Heavy steel rigid non-absorbent baseplate with concentric alignment circles
  addMesh(root, new THREE.BoxGeometry(3.2, 0.1, 2.5), mats.steelDark, [0, 0.05, 0]);
  addMesh(root, new THREE.RingGeometry(0.5, 0.54, 36), mats.brassGold, [0, 0.105, 0], [-Math.PI / 2, 0, 0], false);
  addMesh(root, new THREE.RingGeometry(0.85, 0.87, 36), mats.steelBrushed, [0, 0.105, 0], [-Math.PI / 2, 0, 0], false);

  // Standardized Steel Abrams Frustum Cone (Ø100 top, Ø200 bottom, h=300 mm -> scaled x5 = rTop 0.25, rBot 0.50, h 1.50)
  const coneGroup = new THREE.Group();
  coneGroup.position.set(0, 0.1, 0);
  const coneMat = mats.steelBrushed.clone();
  coneMat.side = THREE.DoubleSide;
  const frustum = addMesh(coneGroup, new THREE.CylinderGeometry(0.25, 0.5, 1.5, 36, 1, true), coneMat, [0, 0.75, 0]);
  // Rim rings + lifting handles + foot clamps
  addMesh(coneGroup, new THREE.TorusGeometry(0.255, 0.018, 8, 32), mats.brassGold, [0, 1.5, 0], [Math.PI / 2, 0, 0]);
  addMesh(coneGroup, new THREE.TorusGeometry(0.505, 0.022, 8, 32), mats.brassGold, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    addMesh(coneGroup, new THREE.BoxGeometry(0.26, 0.04, 0.14), mats.steelDark, [s * 0.62, 0.02, 0]); // foot stirrup
    addMesh(coneGroup, new THREE.BoxGeometry(0.22, 0.035, 0.05), mats.brassGold, [s * 0.42, 1.05, 0]); // handle
    addMesh(coneGroup, new THREE.BoxGeometry(0.035, 0.24, 0.05), mats.brassGold, [s * 0.52, 0.94, 0]);
  }
  root.add(coneGroup);
  explodables.push({ obj: coneGroup, basePos: coneGroup.position.clone(), offset: new THREE.Vector3(-0.9, 0.5, 0) });

  // Tamping Rod (barra compactadora Ø16 mm, 600 mm long)
  const rod = new THREE.Group();
  addMesh(rod, new THREE.CylinderGeometry(0.036, 0.036, 2.25, 14), mats.brassGold, [0, 0, 0]);
  addMesh(rod, new THREE.SphereGeometry(0.036, 12, 12), mats.brassGold, [0, -1.125, 0]);
  rod.position.set(0, 2.35, 0);
  root.add(rod);

  // Deformable Fresh Concrete Cone Mass (multi-ring lathe/cylinder deformed smoothly to exact slumpMm!)
  const massGeo = new THREE.CylinderGeometry(0.24, 0.485, 1.48, 32, 16);
  massGeo.translate(0, 0.74, 0);
  const concreteMass = addMesh(root, massGeo, mats.concreteFresh, [0, 0.1, 0]);
  concreteMeshes.push(concreteMass);

  // Horizontal measurement bar + laser slump caliper gauge on the right!
  const gaugeGroup = new THREE.Group();
  const bridgeBar = addMesh(gaugeGroup, new THREE.CylinderGeometry(0.02, 0.02, 1.55, 10), mats.brassGold, [-0.55, 1.62, 0], [0, 0, Math.PI / 2]);
  const rulerVert = addMesh(gaugeGroup, new THREE.BoxGeometry(0.04, 1.55, 0.08), mats.steelBrushed, [0.18, 0.88, 0]);
  const slumpLaser = addMesh(gaugeGroup, new THREE.CylinderGeometry(0.025, 0.025, 0.5, 10), mats.forceComp, [0.0, 1.35, 0]);
  root.add(gaugeGroup);
  void bridgeBar;
  void rulerVert;

  forceGroup.add(createForceArrow([0.85, 1.6, 0], [0.85, 1.05, 0], mats.forceComp, 0.026, 0.075, 0.18));

  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    update: (_t, _dt, progress, params: LabRuntimeParams) => {
      const res = computeAbramsPhysics(params.abrams);
      const slumpFrac = Math.min(0.67, res.slumpMm / 300); // 0..200mm out of 300mm cone height!
      const p = progress; // 0..1 repeating cycle

      if (p < 0.34) {
        // Phase 1: 3-layer tamping with Ø16 rod inside cone
        const u = p / 0.34;
        coneGroup.position.set(0, 0.1, 0);
        rod.visible = true;
        rod.position.set(Math.sin(u * Math.PI * 10) * 0.12, 1.55 + Math.abs(Math.sin(u * Math.PI * 16)) * 0.45, Math.cos(u * Math.PI * 10) * 0.12);
        concreteMass.scale.set(1, Math.max(0.15, u), 1);
        gaugeGroup.visible = false;
        frustum.visible = true;
      } else if (p < 0.62) {
        // Phase 2: Smooth vertical lift of Abrams frustum & relocation beside sample
        const u = (p - 0.34) / 0.28;
        rod.visible = false;
        const liftY = u < 0.55 ? (u / 0.55) * 1.75 : 1.75 - ((u - 0.55) / 0.45) * 1.75;
        const shiftX = u < 0.55 ? 0 : -((u - 0.55) / 0.45) * 1.15;
        coneGroup.position.set(shiftX, 0.1 + liftY, 0);
        const slumpProgress = Math.min(1, u * 1.3);
        const yScale = 1 - slumpFrac * slumpProgress;
        const xzScale = 1 + slumpFrac * 0.92 * slumpProgress; // volume conservation spread!
        concreteMass.scale.set(xzScale, yScale, xzScale);
        gaugeGroup.visible = false;
      } else {
        // Phase 3: Measurement of exact slump h (mm) between 300 mm reference & slumped concrete top!
        coneGroup.position.set(-1.15, 0.1, 0);
        rod.visible = false;
        const yScale = 1 - slumpFrac;
        const xzScale = 1 + slumpFrac * 0.92;
        concreteMass.scale.set(xzScale, yScale, xzScale);
        gaugeGroup.visible = true;
        const topY = 0.1 + 1.48 * yScale;
        const dropH = Math.max(0.04, 1.6 - topY);
        slumpLaser.scale.y = dropH / 0.5;
        slumpLaser.position.set(0, topY + dropH / 2, 0);
      }
    },
  };
}

/* ───────── LAB 02: PRENSA HIDRÁULICA DE COMPRESIÓN + NDT (UNE-EN 12390-3) ───────── */
function buildCompressionTest(mats: ConcreteLabMats): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  // Heavy 4-column steel hydraulic testing press frame
  const frame = new THREE.Group();
  addMesh(frame, new THREE.BoxGeometry(2.4, 0.32, 1.8), mats.steelDark, [0, 0.16, 0]);
  addMesh(frame, new THREE.BoxGeometry(2.4, 0.36, 1.8), mats.steelMachinery, [0, 3.25, 0]);
  for (const x of [-0.95, 0.95]) {
    for (const z of [-0.62, 0.62]) {
      addMesh(frame, new THREE.CylinderGeometry(0.085, 0.085, 2.95, 16), mats.steelBrushed, [x, 1.72, z]);
    }
  }
  // Hydraulic pressure gauge dial on top crosshead
  addMesh(frame, new THREE.CylinderGeometry(0.28, 0.28, 0.1, 24), mats.brassGold, [0, 3.28, 0.92], [Math.PI / 2, 0, 0]);
  const gaugeNeedle = addMesh(frame, new THREE.BoxGeometry(0.03, 0.22, 0.03), mats.forceComp, [0, 3.28, 0.99]);
  root.add(frame);

  // Lower hydraulic ram & platen + upper spherical-seated steel platen
  const lowerRam = new THREE.Group();
  addMesh(lowerRam, new THREE.CylinderGeometry(0.32, 0.34, 0.65, 20), mats.steelBrushed, [0, 0.55, 0]);
  addMesh(lowerRam, new THREE.CylinderGeometry(0.52, 0.52, 0.12, 24), mats.steelDark, [0, 0.9, 0]);
  root.add(lowerRam);

  const upperPlaten = new THREE.Group();
  addMesh(upperPlaten, new THREE.SphereGeometry(0.24, 18, 14), mats.brassGold, [0, 2.95, 0]);
  addMesh(upperPlaten, new THREE.CylinderGeometry(0.52, 0.52, 0.14, 24), mats.steelDark, [0, 2.68, 0]);
  root.add(upperPlaten);

  // Standardized cylindrical concrete specimen (Ø150 x 300 mm -> r=0.42, h=1.68)
  const specimenGroup = new THREE.Group();
  specimenGroup.position.set(0, 1.8, 0);
  const specMesh = addMesh(specimenGroup, new THREE.CylinderGeometry(0.42, 0.42, 1.66, 32), mats.concreteCutaway, [0, 0, 0]);
  concreteMeshes.push(specMesh);

  // Strain gauge collar rings + 45° hourglass shear failure fracture cracks (emerge near peak load!)
  addMesh(specimenGroup, new THREE.TorusGeometry(0.435, 0.014, 8, 28), mats.brassGold, [0, 0.32, 0], [Math.PI / 2, 0, 0]);
  addMesh(specimenGroup, new THREE.TorusGeometry(0.435, 0.014, 8, 28), mats.brassGold, [0, -0.32, 0], [Math.PI / 2, 0, 0]);

  const crackGroup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const crack = addMesh(
      crackGroup,
      new THREE.BoxGeometry(0.032, 1.05, 0.08),
      mats.forceComp,
      [Math.cos(a) * 0.425, 0, Math.sin(a) * 0.425],
      [0, -a, (i % 2 === 0 ? 1 : -1) * 0.42]
    );
    void crack;
  }
  crackGroup.visible = false;
  specimenGroup.add(crackGroup);
  root.add(specimenGroup);

  // Non-Destructive Testing (NDT) overlay: Schmidt Rebound Hammer + Ultrasonic Transducers (Práctica 4)
  const ndtGroup = new THREE.Group();
  // Schmidt Rebound Hammer on right side
  const hammer = new THREE.Group();
  hammer.position.set(1.05, 1.85, 0);
  addMesh(hammer, new THREE.CylinderGeometry(0.07, 0.07, 0.72, 16), mats.safetyAmber, [0.35, 0, 0], [0, 0, Math.PI / 2]);
  addMesh(hammer, new THREE.CylinderGeometry(0.025, 0.025, 0.45, 12), mats.steelBrushed, [-0.15, 0, 0], [0, 0, Math.PI / 2]);
  ndtGroup.add(hammer);
  // Ultrasonic transducers left/right + glowing pulse rings traveling through specimen
  addMesh(ndtGroup, new THREE.CylinderGeometry(0.11, 0.11, 0.14, 16), mats.forceTens, [-0.49, 1.5, 0], [0, 0, Math.PI / 2]);
  addMesh(ndtGroup, new THREE.CylinderGeometry(0.11, 0.11, 0.14, 16), mats.forceTens, [0.49, 1.5, 0], [0, 0, Math.PI / 2]);
  const ultraWaves: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const w = addMesh(ndtGroup, new THREE.TorusGeometry(0.14, 0.015, 8, 24), mats.forceTens, [0, 1.5, 0], [0, Math.PI / 2, 0], false);
    ultraWaves.push(w);
  }
  ndtGroup.visible = false;
  root.add(ndtGroup);

  // Axial compressive force vectors
  forceGroup.add(createForceArrow([0, 3.85, 0], [0, 3.05, 0], mats.forceComp, 0.05, 0.12, 0.25));
  forceGroup.add(createForceArrow([0, 0.15, 0], [0, 0.85, 0], mats.forceComp, 0.05, 0.12, 0.25));

  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    update: (t, _dt, progress, params: LabRuntimeParams) => {
      const res = computeCompressionPhysics(params.compression);
      ndtGroup.visible = params.compression.ndtMode;

      if (params.compression.ndtMode) {
        // Esclerómetro impact pulse + ultrasonic wave transit across diameter
        crackGroup.visible = false;
        specimenGroup.scale.set(1, 1, 1);
        lowerRam.position.y = 0;
        const strike = Math.abs(Math.sin(t * 2.5));
        hammer.position.x = 0.74 + strike * 0.28;
        ultraWaves.forEach((w, i) => {
          const u = (t * 1.4 + i / 3) % 1;
          w.position.x = -0.4 + u * 0.8;
          w.scale.setScalar(0.6 + u * 1.1);
        });
        gaugeNeedle.rotation.z = -((res.reboundIndex / 65) * 2.4);
      } else {
        // Standard destructive compression ramp 0 -> f_cm -> 45° cone shear failure!
        const loadRatio = Math.min(1, progress / 0.78);
        const fail = progress > 0.78;
        const squash = loadRatio * 0.06 + (fail ? (progress - 0.78) * 0.12 : 0);
        lowerRam.position.y = squash * 0.7;
        specimenGroup.scale.set(1 + squash * 0.65, 1 - squash, 1 + squash * 0.65);
        crackGroup.visible = loadRatio > 0.72;
        crackGroup.scale.setScalar(0.6 + Math.min(1, (progress - 0.56) * 2.5) * 0.55);
        gaugeNeedle.rotation.z = -(loadRatio * (res.fcmAge / 60) * 3.8);
      }
    },
  };
}

/* ───────── LAB 03: TRACCIÓN DE ACERO (ISO 6892-1) + PÉNDULO DE CHARPY (ISO 148-1) ───────── */
function buildSteelTest(mats: ConcreteLabMats): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  /* --- SUB-MODE A: SERVO-HYDRAULIC TENSILE MACHINE --- */
  const tractionGroup = new THREE.Group();
  addMesh(tractionGroup, new THREE.BoxGeometry(2.2, 0.28, 1.5), mats.steelDark, [0, 0.14, 0]);
  addMesh(tractionGroup, new THREE.BoxGeometry(2.2, 0.28, 1.5), mats.steelMachinery, [0, 3.35, 0]);
  for (const x of [-0.88, 0.88]) {
    addMesh(tractionGroup, new THREE.CylinderGeometry(0.08, 0.08, 3.15, 16), mats.steelBrushed, [x, 1.75, 0]);
  }
  // Fixed lower grip & rising upper hydraulic crosshead grip
  addMesh(tractionGroup, new THREE.BoxGeometry(0.55, 0.45, 0.45), mats.steelMachinery, [0, 0.52, 0]);
  const upperGrip = new THREE.Group();
  upperGrip.position.set(0, 2.55, 0);
  addMesh(upperGrip, new THREE.BoxGeometry(1.95, 0.24, 0.55), mats.safetyAmber, [0, 0.22, 0]);
  addMesh(upperGrip, new THREE.BoxGeometry(0.55, 0.45, 0.45), mats.steelMachinery, [0, -0.1, 0]);
  tractionGroup.add(upperGrip);

  // Two-half ribbed steel tensile specimen so it physically stretches, necks (estricción), and fractures!
  const lowerHalf = addMesh(tractionGroup, new THREE.CylinderGeometry(0.085, 0.085, 0.92, 18), mats.rebarPrimary, [0, 1.18, 0]);
  const upperHalf = addMesh(tractionGroup, new THREE.CylinderGeometry(0.085, 0.085, 0.92, 18), mats.rebarPrimary, [0, 2.08, 0]);
  const neckWaist = addMesh(tractionGroup, new THREE.CylinderGeometry(0.085, 0.085, 0.36, 18), mats.forceComp, [0, 1.63, 0]);
  // Clip-on extensometer
  const extensometer = addMesh(tractionGroup, new THREE.BoxGeometry(0.28, 0.48, 0.12), mats.brassGold, [0.24, 1.63, 0]);
  root.add(tractionGroup);

  /* --- SUB-MODE B: CHARPY IMPACT PENDULUM (ISO 148-1) --- */
  const charpyGroup = new THREE.Group();
  addMesh(charpyGroup, new THREE.BoxGeometry(2.6, 0.26, 1.6), mats.steelDark, [0, 0.13, 0]);
  for (const z of [-0.48, 0.48]) {
    addMesh(charpyGroup, new THREE.BoxGeometry(0.28, 2.85, 0.16), mats.steelMachinery, [0, 1.65, z]);
  }
  // Anvil + V-notched steel test bar (10x10x55 mm scaled)
  addMesh(charpyGroup, new THREE.BoxGeometry(0.32, 0.48, 0.72), mats.steelBrushed, [0, 0.5, 0]);
  const charpyLeft = addMesh(charpyGroup, new THREE.BoxGeometry(0.14, 0.14, 0.45), mats.rebarPrimary, [0, 0.8, -0.24]);
  const charpyRight = addMesh(charpyGroup, new THREE.BoxGeometry(0.14, 0.14, 0.45), mats.rebarPrimary, [0, 0.8, 0.24]);

  // Graduated semicircular dial (0–300 J)
  addMesh(charpyGroup, new THREE.RingGeometry(0.55, 0.72, 32, 1, Math.PI, Math.PI), mats.brassGold, [0, 2.72, 0.6], [0, 0, 0], false);
  const dialPointer = addMesh(charpyGroup, new THREE.BoxGeometry(0.03, 0.65, 0.03), mats.forceComp, [0, 2.72, 0.63]);

  // Swinging Pendulum Arm + Weighted U-Hammer
  const pendulumPivot = new THREE.Group();
  pendulumPivot.position.set(0, 2.72, 0);
  addMesh(pendulumPivot, new THREE.CylinderGeometry(0.08, 0.08, 1.15, 16), mats.brassGold, [0, 0, 0], [Math.PI / 2, 0, 0]);
  addMesh(pendulumPivot, new THREE.CylinderGeometry(0.045, 0.045, 1.92, 12), mats.steelBrushed, [0, -0.96, 0]);
  addMesh(pendulumPivot, new THREE.BoxGeometry(0.46, 0.36, 0.34), mats.safetyAmber, [0, -1.92, 0]); // hammer mass
  charpyGroup.add(pendulumPivot);
  charpyGroup.visible = false;
  root.add(charpyGroup);

  forceGroup.add(createForceArrow([0, 3.05, 0.48], [0, 3.72, 0.48], mats.forceTens, 0.04, 0.1, 0.22));
  forceGroup.add(createForceArrow([0, 0.55, 0.48], [0, 0.08, 0.48], mats.forceTens, 0.04, 0.1, 0.22));

  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    update: (_t, _dt, progress, params: LabRuntimeParams) => {
      const res = computeSteelPhysics(params.steel);
      const isCharpy = params.steel.subMode === 'charpy';
      tractionGroup.visible = !isCharpy;
      charpyGroup.visible = isCharpy;

      if (!isCharpy) {
        // Ductile tensile test: elastic -> yield -> hardening -> necking -> clean fracture!
        const ductFactor = res.epsMaxPct / 8.5;
        const fractured = progress > 0.78;
        const stretch = Math.min(0.48 * ductFactor, progress * 0.56 * ductFactor);
        upperGrip.position.y = 2.55 + stretch;
        upperHalf.position.y = 2.08 + stretch + (fractured ? 0.16 : 0);
        lowerHalf.position.y = 1.18;
        if (fractured) {
          neckWaist.visible = false;
        } else {
          neckWaist.visible = true;
          const necking = progress > 0.5 ? (progress - 0.5) / 0.28 : 0;
          const thin = Math.max(0.46, 1 - necking * 0.52);
          neckWaist.scale.set(thin, 1 + stretch * 1.4, thin);
          neckWaist.position.y = 1.63 + stretch * 0.5;
        }
        extensometer.position.y = 1.63 + stretch * 0.5;
      } else {
        // Charpy pendulum swing: start angle = -135°, strike at 0°, rise to residual angle proportional to (300 - Kv)/300!
        const startAng = -2.25;
        const maxRiseAng = 2.15 * Math.max(0.18, 1 - res.charpyKvJ / 220);
        let ang = startAng;
        if (progress < 0.22) {
          ang = startAng; // cocked & ready
        } else if (progress < 0.48) {
          const u = (progress - 0.22) / 0.26;
          ang = startAng * Math.cos(u * Math.PI * 0.5);
        } else if (progress < 0.78) {
          const u = (progress - 0.48) / 0.3;
          ang = maxRiseAng * Math.sin(u * Math.PI * 0.5);
        } else {
          ang = maxRiseAng * (1 - ((progress - 0.78) / 0.22) * 0.18);
        }
        pendulumPivot.rotation.z = ang;
        dialPointer.rotation.z = Math.max(0, ang);
        // Specimen fractures cleanly right at impact (progress >= 0.48)
        const hit = progress >= 0.48;
        const fly = hit ? Math.min(1, (progress - 0.48) / 0.28) : 0;
        charpyLeft.position.set(fly * 1.15, 0.8 + Math.sin(fly * Math.PI) * 0.35, -0.24 - fly * 0.22);
        charpyRight.position.set(fly * 1.15, 0.8 + Math.sin(fly * Math.PI) * 0.35, 0.24 + fly * 0.22);
        charpyLeft.rotation.set(fly * 2.2, fly * 1.5, fly * 1.8);
        charpyRight.rotation.set(-fly * 2.1, -fly * 1.4, fly * 1.7);
      }
    },
  };
}

export function buildLabTestModel(id: LabTestId, mats: ConcreteLabMats): Concrete3DModel {
  switch (id) {
    case 'test-abrams': return buildAbramsTest(mats);
    case 'test-compresion': return buildCompressionTest(mats);
    case 'test-acero': return buildSteelTest(mats);
  }
}

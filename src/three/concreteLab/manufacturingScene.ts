import * as THREE from 'three';
import type { ManufacturingStageId } from '@/data/concreteSteelData';
import {
  contactAO,
  eArrow,
  eCable,
  eCyl,
  eLabel,
  eStirrup,
  floorGrimePatch,
  hexBolt,
  makeRealisticSack,
  rBox,
  seededRand,
  type EtsiePbrKit,
} from './etsiePbrKit';
import type { Concrete3DModel, ExplodableEntry, LabControlDescriptor } from './types';

function tagControl(obj: THREE.Object3D, controlId: string) {
  obj.userData.controlId = controlId;
  obj.traverse((c) => {
    c.userData.controlId = controlId;
  });
}

function makeExplodable(
  list: ExplodableEntry[],
  obj: THREE.Object3D,
  offset: [number, number, number]
) {
  list.push({ obj, basePos: obj.position.clone(), offset: new THREE.Vector3(...offset) });
}

/* ───────── STAGE 1: CENTRAL DOSIFICADORA Y ACOPIO (ETSIE PBR) ───────── */
function buildDosificacion(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  // Heavy structural steel batching tower (beveled profiles, gusset flanges, hex bolts, orange collar)
  const tower = new THREE.Group();
  contactAO(tower, kit, 0, 0.004, 0, 3.6, 3.2);
  rBox(tower, 0, 0.03, 0, 2.25, 0.06, 2.05, kit.wornPlate, 0.012);
  for (const x of [-0.95, 0.95]) {
    for (const z of [-0.82, 0.82]) {
      rBox(tower, x, 2.05, z, 0.12, 4.05, 0.12, kit.dark, 0.012);
      rBox(tower, x, 0.08, z, 0.24, 0.04, 0.24, kit.iron, 0.006);
      hexBolt(tower, kit, x - 0.08, 0.1, z - 0.08, 0.018, 'y');
      hexBolt(tower, kit, x + 0.08, 0.1, z + 0.08, 0.018, 'y');
      hexBolt(tower, kit, x, 2.34, z + (z > 0 ? 0.07 : -0.07), 0.018, 'z');
    }
  }
  // Decks with safety toe-boards & orange guardrails
  rBox(tower, 0, 2.3, 0, 2.18, 0.11, 1.94, kit.dark, 0.015);
  rBox(tower, 0, 2.38, 0.96, 2.18, 0.045, 0.045, kit.paint, 0.006);
  rBox(tower, 0, 4.05, 0, 2.18, 0.11, 1.94, kit.iron, 0.015);
  // Cross bracing cables/struts
  for (const s of [-1, 1]) {
    rBox(tower, s * 0.95, 1.18, -0.82, 0.05, 2.25, 0.05, kit.iron, 0.006).rotation.x = 0.0;
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.58, 0.05), kit.dark);
    br.position.set(s * 0.95, 1.18, 0);
    br.rotation.x = 0.68;
    br.castShadow = true;
    tower.add(br);
  }
  // Signage plate on front deck beam
  eLabel(tower, kit, 0, 2.3, 0.98, 1.18, 0.18, 'BÁSCULA  ±1 %  ·  CE ART. 28', '#eef1ef', '#171b20', 0.52);
  eLabel(tower, kit, -0.82, 2.3, 0.98, 0.18, 0.16, '⚠', '#000', 'transparent');

  // Gravimetric weigh hopper (galvanized weathered cone + orange flange collar + load cells)
  eCyl(tower, 0, 3.16, 0, 0.78, 0.36, 1.18, kit.galvanized, 40);
  eCyl(tower, 0, 3.74, 0, 0.84, 0.84, 0.14, kit.paint, 40);
  eCyl(tower, 0, 2.58, 0, 0.42, 0.42, 0.07, kit.iron, 36);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    hexBolt(tower, kit, Math.cos(a) * 0.79, 3.82, Math.sin(a) * 0.79, 0.018, 'y');
  }
  // Discharge sleeve & hydraulic gate cables
  eCyl(tower, 0, 1.84, 0, 0.31, 0.44, 0.92, kit.dark, 36);
  eCyl(tower, 0, 2.28, 0, 0.35, 0.35, 0.08, kit.spindle, 32);
  for (const s of [-1, 1]) {
    eCable(tower, [[s * 0.38, 2.52, 0.1], [s * 0.65, 2.48, 0.2], [s * 0.82, 2.3, 0.55], [s * 0.88, 1.5, 0.75]], 0.018, kit.black);
    eCyl(tower, s * 0.39, 2.52, 0.1, 0.036, 0.036, 0.06, kit.brass, 6, 'x');
  }

  // Fresh poured concrete batch mound on steel test pan
  rBox(tower, 0, 0.07, 0, 1.55, 0.04, 1.4, kit.steel, 0.008);
  const batchBlock = eCyl(tower, 0, 0.39, 0, 0.62, 0.72, 0.62, kit.concreteFresh, 32);
  concreteMeshes.push(batchBlock);
  // Real faceted stones embedded on top of batch mound
  const pebbleGeo = new THREE.DodecahedronGeometry(0.036, 0);
  const rnd = seededRand(101);
  const batchPebbles = new THREE.InstancedMesh(pebbleGeo, kit.concreteMud, 90);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2;
    const rad = Math.sqrt(rnd()) * 0.58;
    dummy.position.set(Math.cos(a) * rad, 0.68 + (0.6 - rad) * 0.04, Math.sin(a) * rad);
    const sc = 0.6 + rnd() * 1.1;
    dummy.scale.set(sc, sc * 0.68, sc * 0.85);
    dummy.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
    dummy.updateMatrix();
    batchPebbles.setMatrixAt(i, dummy.matrix);
    batchPebbles.setColorAt(i, new THREE.Color().setScalar(0.6 + rnd() * 0.7));
  }
  batchPebbles.castShadow = true;
  tower.add(batchPebbles);
  root.add(tower);

  // Two welded industrial cement silos (galvanized/cream enamel + bolted rings + cyclone filters + screw augers)
  const silos = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const sx = -2.65 - i * 1.38;
    const sz = -0.58 + i * 0.44;
    contactAO(silos, kit, sx, 0.004, sz, 1.9, 1.9);
    for (let l = 0; l < 4; l++) {
      const a = (l / 4) * Math.PI * 2 + Math.PI / 4;
      eCyl(silos, sx + Math.cos(a) * 0.44, 0.88, sz + Math.sin(a) * 0.44, 0.045, 0.055, 1.76, kit.dark, 14);
      rBox(silos, sx + Math.cos(a) * 0.44, 0.03, sz + Math.sin(a) * 0.44, 0.16, 0.06, 0.16, kit.iron, 0.008);
    }
    eCyl(silos, sx, 1.66, sz, 0.56, 0.09, 0.78, kit.galvanized, 36);
    eCyl(silos, sx, 3.32, sz, 0.56, 0.56, 2.58, kit.cream, 36);
    // Welded flange rings + brand collar
    for (const ry of [2.05, 3.15, 4.18, 4.6]) {
      eCyl(silos, sx, ry, sz, 0.585, 0.585, ry === 4.18 ? 0.2 : 0.045, ry === 4.18 ? (i === 0 ? kit.paint : kit.yellow) : kit.iron, 36);
    }
    eLabel(silos, kit, sx, 3.65, sz + 0.568, 0.72, 0.2, i === 0 ? 'CEM II  42,5 R' : 'CEM I  52,5 R', '#fff', '#1a1e24', 0.54);
    // Cyclone filter + chrome vent pipe
    eCyl(silos, sx, 4.86, sz, 0.23, 0.23, 0.42, kit.dark, 24);
    eCyl(silos, sx + 0.34, 4.78, sz, 0.04, 0.04, 0.36, kit.chrome, 16);
    // Screw auger feeding weigh hopper
    const start = new THREE.Vector3(sx, 1.5, sz);
    const end = new THREE.Vector3(-0.42, 3.35, i === 0 ? -0.15 : 0.15);
    const dir = new THREE.Vector3().subVectors(end, start);
    const auger = eCyl(silos, (start.x + end.x) / 2, (start.y + end.y) / 2, (start.z + end.z) / 2, 0.085, 0.085, dir.length(), kit.steel, 20);
    auger.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    eCyl(silos, end.x, end.y, end.z, 0.11, 0.11, 0.12, kit.brass, 6);
  }
  root.add(silos);
  makeExplodable(explodables, silos, [-0.85, 0.15, 0]);

  // 3 Heavy steel aggregate storage bays with REAL instanced limestone stones & silica sand
  const aggGroup = new THREE.Group();
  const aggSpecs: { label: string; isSand: boolean; color: number }[] = [
    { label: 'ARENA 0/4', isSand: true, color: 0xcab087 },
    { label: 'GRAVA 4/12', isSand: false, color: 0x777b7f },
    { label: 'GRAVA 12/20', isSand: false, color: 0x5c6066 },
  ];
  aggSpecs.forEach((sp, i) => {
    const ax = 2.68;
    const az = -1.36 + i * 1.36;
    contactAO(aggGroup, kit, ax, 0.004, az, 1.6, 1.55);
    rBox(aggGroup, ax, 0.54, az, 1.2, 1.06, 1.2, kit.dark, 0.02);
    rBox(aggGroup, ax, 1.08, az, 1.26, 0.06, 1.26, kit.iron, 0.01);
    eLabel(aggGroup, kit, ax, 0.56, az + 0.61, 0.86, 0.18, sp.label, '#f2f4f5', '#23282e', 0.56);
    if (sp.isSand) {
      eCyl(aggGroup, ax, 1.32, az, 0.04, 0.56, 0.48, kit.sand, 28);
    } else {
      eCyl(aggGroup, ax, 1.26, az, 0.18, 0.56, 0.36, kit.gravel, 24);
      const count = 75;
      const inst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.052 + i * 0.012, 0), kit.concreteMud, count);
      const r2 = seededRand(400 + i * 77);
      for (let k = 0; k < count; k++) {
        const a = r2() * Math.PI * 2;
        const rad = Math.sqrt(r2()) * 0.49;
        const h = (1 - rad / 0.54) * 0.38;
        dummy.position.set(ax + Math.cos(a) * rad, 1.12 + h, az + Math.sin(a) * rad);
        const sc = 0.65 + r2() * 0.9;
        dummy.scale.set(sc, sc * 0.65, sc * 0.82);
        dummy.rotation.set(r2() * 6, r2() * 6, r2() * 6);
        dummy.updateMatrix();
        inst.setMatrixAt(k, dummy.matrix);
        inst.setColorAt(k, new THREE.Color(sp.color).multiplyScalar(0.75 + r2() * 0.5));
      }
      inst.castShadow = true;
      aggGroup.add(inst);
    }
  });

  // Inclined steel conveyor belt with rollers, orange side rails & dark rubber belt
  const belt = new THREE.Group();
  belt.position.set(1.66, 2.25, 0);
  belt.rotation.z = -0.58;
  rBox(belt, 0, -0.04, 0, 3.35, 0.11, 0.54, kit.dark, 0.012);
  rBox(belt, 0, 0.03, 0, 3.28, 0.035, 0.44, kit.black, 0.004);
  for (const sz of [-0.27, 0.27]) {
    rBox(belt, 0, 0.045, sz, 3.32, 0.12, 0.04, kit.paint, 0.006);
  }
  for (let x = -1.45; x <= 1.45; x += 0.48) {
    eCyl(belt, x, -0.03, 0, 0.048, 0.048, 0.58, kit.chrome, 16, 'z');
  }
  aggGroup.add(belt);
  root.add(aggGroup);
  makeExplodable(explodables, aggGroup, [0.85, 0.08, 0]);

  // Concrete splatters & Portland dust decals around silos, belt & weighing stand
  floorGrimePatch(root, kit, -2.95, 1.35, 2.2, 1.9, 'dust', 0.28, 0.58);
  floorGrimePatch(root, kit, 0.05, 0.15, 2.5, 2.2, 'stain', -0.35, 0.54);
  floorGrimePatch(root, kit, -0.1, 2.3, 2.1, 1.2, 'puddle', 0.15, 0.42);

  // Realistic Euro-pallet of slumped kraft cement sacks beside dosing stand
  const sackPallet = new THREE.Group();
  sackPallet.position.set(-2.95, 0, 1.48);
  contactAO(sackPallet, kit, 0, 0.004, 0, 1.65, 1.35);
  for (let i = 0; i < 5; i++) rBox(sackPallet, 0, 0.1, -0.36 + i * 0.18, 1.15, 0.03, 0.13, kit.wood, 0.005);
  for (const bx of [-0.44, 0, 0.44]) rBox(sackPallet, bx, 0.045, 0, 0.1, 0.085, 0.88, kit.wood, 0.005);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const sk = makeRealisticSack(kit, 0.46, 0.138, 0.68, 10 + r * 3 + c);
      sk.position.set(c === 0 ? -0.25 : 0.25, 0.185 + r * 0.135, (c - 0.5) * 0.02);
      sk.rotation.y = (r + c) % 2 === 0 ? 0.05 : -0.06;
      sackPallet.add(sk);
    }
  }
  const topSk = makeRealisticSack(kit, 0.46, 0.138, 0.68, 22);
  topSk.position.set(0.02, 0.455, 0.02);
  topSk.rotation.y = 0.14;
  sackPallet.add(topSk);
  root.add(sackPallet);

  // Moving aggregate stones on the conveyor belt (discharge cleanly INSIDE hopper rim!)
  const beltParticles: { mesh: THREE.Mesh; u: number; lat: number }[] = [];
  const stoneGeo = new THREE.DodecahedronGeometry(0.068, 0);
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(stoneGeo, i % 3 === 0 ? kit.sand : kit.concreteMud);
    m.rotation.set(i, i * 0.7, 0);
    m.scale.set(1, 0.65, 0.85);
    m.castShadow = true;
    root.add(m);
    beltParticles.push({ mesh: m, u: i / 20, lat: ((i % 5) - 2) * 0.075 });
  }

  // Interactive dust puff sprites when gate discharges
  const gateDust: THREE.Sprite[] = [];
  const dMat = new THREE.SpriteMaterial({ map: kit.dustPuffTex, color: 0xd0d2cc, transparent: true, opacity: 0.48, depthWrite: false });
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Sprite(dMat.clone());
    sp.visible = false;
    root.add(sp);
    gateDust.push(sp);
  }
  // Falling concrete/aggregate ribbon under gate when OPEN
  const gateStream = eCyl(tower, 0, 1.05, 0, 0.22, 0.34, 0.82, kit.concreteFresh, 20);
  gateStream.visible = false;

  // Stainless steel dosing stand with graduated water & amber Sika ViscoCrete cylinders
  const dosing = new THREE.Group();
  contactAO(dosing, kit, -0.05, 0.004, 2.25, 2.5, 1.3);
  rBox(dosing, -0.05, 0.04, 2.25, 2.0, 0.08, 0.96, kit.dark, 0.014);
  rBox(dosing, -0.05, 0.11, 2.25, 1.92, 0.06, 0.9, kit.wornPlate, 0.01);
  // Water column (borosilicate graduated cylinder with chrome rims & stainless lid)
  const waterCol = eCyl(dosing, -0.52, 0.68, 2.25, 0.305, 0.305, 1.04, kit.water, 32);
  eCyl(dosing, -0.52, 0.78, 2.25, 0.34, 0.34, 1.28, kit.gradGlass, 32, 'y', true);
  for (const ry of [0.155, 1.41]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.342, 0.014, 12, 36), kit.chrome);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-0.52, ry, 2.25);
    dosing.add(rim);
  }
  // Thin vertical steel tie-rods connecting base collar to lid so the glass cylinder reads unambiguously
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3 + 0.5;
    eCyl(dosing, -0.52 + Math.cos(ang) * 0.352, 0.79, 2.25 + Math.sin(ang) * 0.352, 0.01, 0.01, 1.28, kit.steel, 10);
  }
  eCyl(dosing, -0.52, 1.44, 2.25, 0.37, 0.37, 0.065, kit.steel, 32);
  eCyl(dosing, -0.52, 1.52, 2.25, 0.08, 0.08, 0.11, kit.brass, 6);
  // Sika ViscoCrete-3425 column (amber liquid inside clear glass with chrome rims)
  const sikaCol = eCyl(dosing, 0.44, 0.56, 2.25, 0.21, 0.21, 0.82, kit.sikaAmber, 28);
  eCyl(dosing, 0.44, 0.71, 2.25, 0.24, 0.24, 1.12, kit.clearGlass, 28, 'y', true);
  for (const ry of [0.155, 1.265]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.242, 0.012, 12, 32), kit.chrome);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0.44, ry, 2.25);
    dosing.add(rim);
  }
  eCyl(dosing, 0.44, 1.29, 2.25, 0.26, 0.26, 0.065, kit.brass, 28);
  eLabel(dosing, kit, -0.05, 0.06, 2.74, 1.25, 0.11, 'AGUA UNE-EN 1008  ·  SIKA VISCOCRETE-3425', '#eef1ef', '#171b20', 0.48);
  root.add(dosing);
  makeExplodable(explodables, dosing, [0, 0.15, 0.85]);

  // Tag clickable 3D industrial controls
  tagControl(tower, 'gate');
  tagControl(belt, 'belt');
  tagControl(dosing, 'waterValve');

  // Subtle calibrated flow arrows
  forceGroup.add(eArrow([-2.0, 3.05, -0.25], [-0.88, 3.38, 0], kit.forceNeutral, 0.022, 0.065, 0.18));
  forceGroup.add(eArrow([2.45, 2.02, 0.48], [1.0, 3.25, 0.48], kit.forceTens, 0.022, 0.065, 0.18));
  forceGroup.add(eArrow([0, 2.52, 0.92], [0, 1.18, 0.92], kit.forceComp, 0.025, 0.07, 0.18));

  const state = { gate: false, belt: true, waterValve: true };
  let beltClock = 0;
  const ctrlList = (): LabControlDescriptor[] => [
    { id: 'belt', label: 'Cinta transporte áridos', active: state.belt, accent: 'emerald' },
    { id: 'gate', label: 'Compuerta descarga báscula', active: state.gate, accent: 'orange' },
    { id: 'waterValve', label: 'Dosificación Agua + Sika', active: state.waterValve, accent: 'cyan' },
  ];

  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    controls: ctrlList(),
    getControlState: () => ({ ...state }),
    triggerControl: (id) => {
      if (id in state) state[id as keyof typeof state] = !state[id as keyof typeof state];
    },
    update: (t, dt) => {
      if (state.belt) beltClock += dt;
      const cosB = Math.cos(-0.58);
      const sinB = Math.sin(-0.58);
      const yOff = 0.085;
      for (const p of beltParticles) {
        const u = (p.u + beltClock * 0.28) % 1;
        // Exact transform of belt local coords (xL ∈ [+1.55..-1.55], yL = +0.085) into world space
        if (u < 0.88) {
          const b = u / 0.88;
          const xL = 1.55 - b * 3.1;
          p.mesh.position.set(
            1.66 + xL * cosB - yOff * sinB,
            2.25 + xL * sinB + yOff * cosB,
            p.lat
          );
        } else {
          const d = (u - 0.88) / 0.12;
          const xTop = 1.66 + -1.55 * cosB - yOff * sinB;
          const yTop = 2.25 + -1.55 * sinB + yOff * cosB;
          p.mesh.position.set(xTop - d * 0.24, yTop - d * d * 0.34, p.lat);
        }
        p.mesh.rotation.x = beltClock * 2.0 + p.u * 6;
      }
      gateStream.visible = state.gate;
      batchBlock.scale.y += ((state.gate ? 1.18 : 0.92) - batchBlock.scale.y) * Math.min(1, dt * 2.5);
      for (let i = 0; i < gateDust.length; i++) {
        const sp = gateDust[i];
        sp.visible = state.gate;
        if (state.gate) {
          const u = (t * 0.9 + i / gateDust.length) % 1;
          const a = i * 2.4 + t;
          sp.position.set(Math.cos(a) * (0.28 + u * 0.65), 0.72 + u * 0.55, Math.sin(a) * (0.28 + u * 0.65));
          const sc = 0.28 + u * 0.65;
          sp.scale.set(sc, sc, 1);
          (sp.material as THREE.SpriteMaterial).opacity = Math.sin(u * Math.PI) * 0.44;
        }
      }
      const pulse = state.waterValve ? 0.84 + 0.14 * Math.sin(t * 2.2) : 0.92;
      waterCol.scale.y = pulse;
      waterCol.position.y = 0.15 + 0.52 * pulse;
      const sPulse = state.waterValve ? 0.8 + 0.16 * Math.sin(t * 2.2 + 1.1) : 0.88;
      sikaCol.scale.y = sPulse;
      sikaCol.position.y = 0.15 + 0.41 * sPulse;
    },
  };
}

/* ───────── STAGE 2: AMASADO EN MEZCLADORA PLANETARIA (ETSIE PBR) ───────── */
function buildAmasado(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  contactAO(root, kit, 0, 0.004, 0, 5.2, 5.0);
  // Heavy bolted legs + flanged collar base
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lx = Math.cos(a) * 1.72;
    const lz = Math.sin(a) * 1.72;
    eCyl(root, lx, 0.6, lz, 0.12, 0.14, 1.16, kit.dark, 20);
    rBox(root, lx, 0.03, lz, 0.36, 0.06, 0.36, kit.iron, 0.01);
    hexBolt(root, kit, lx + 0.12, 0.07, lz + 0.12, 0.02, 'y');
  }
  eCyl(root, 0, 1.18, 0, 2.08, 2.08, 0.18, kit.dark, 48);
  eCyl(root, 0, 1.28, 0, 2.06, 2.06, 0.04, kit.spindle, 48);
  eCyl(root, 0, 2.6, 0, 2.06, 2.06, 0.09, kit.paint, 48);
  // Discharge chute under pan
  rBox(root, 0, 0.85, 1.05, 0.72, 0.42, 0.56, kit.galvanized, 0.02);
  eLabel(root, kit, 0, 0.85, 1.34, 0.62, 0.18, 'ETSIE  ·  90 s', '#eef1ef', '#171b20', 0.56);

  // Drum shell (weathered galvanized exterior + double-sided interior) + safety acrylic cutaway
  eCyl(root, 0, 1.92, 0, 2.0, 2.0, 1.34, kit.galvanized, 48, 'y', true);
  // Quick switch: hide front arc by using custom partial cylinder
  root.remove(root.children[root.children.length - 1]);
  const backDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(2.0, 2.0, 1.34, 48, 1, true, Math.PI * 0.42, Math.PI * 1.16),
    kit.galvanized
  );
  backDrum.position.set(0, 1.92, 0);
  backDrum.castShadow = true;
  backDrum.receiveShadow = true;
  root.add(backDrum);

  const frontWindow = new THREE.Mesh(
    new THREE.CylinderGeometry(2.01, 2.01, 1.3, 40, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
    kit.clearGlass
  );
  frontWindow.position.set(0, 1.92, 0);
  root.add(frontWindow);
  makeExplodable(explodables, frontWindow, [0, 0, 0.85]);

  // Top gearbox bridge (beveled orange + cast iron motor + brass oil sight + hydraulic cables)
  const topDrive = new THREE.Group();
  rBox(topDrive, 0, 2.76, 0, 4.4, 0.28, 0.72, kit.paint, 0.03);
  rBox(topDrive, 0, 2.61, 0, 4.24, 0.05, 0.64, kit.iron, 0.01);
  eCyl(topDrive, 0, 3.28, 0, 0.56, 0.64, 0.84, kit.dark, 36);
  for (let i = 0; i < 6; i++) {
    eCyl(topDrive, 0, 3.0 + i * 0.1, 0, 0.64, 0.64, 0.025, kit.iron, 36);
  }
  eCyl(topDrive, 0, 3.85, 0, 0.34, 0.34, 0.42, kit.brass, 28);
  eLabel(topDrive, kit, 0, 2.76, 0.37, 0.96, 0.16, 'AMASADORA  PLANETARIA', '#fff', '#161a1f', 0.48);
  eLabel(topDrive, kit, -1.65, 2.76, 0.37, 0.2, 0.18, '⚠', '#000', 'transparent');
  // Stainless water spray ring
  const spray = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.038, 12, 42), kit.chrome);
  spray.rotation.x = Math.PI / 2;
  spray.position.y = 2.52;
  topDrive.add(spray);
  for (let n = 0; n < 8; n++) {
    const a = (n / 8) * Math.PI * 2;
    eCyl(topDrive, Math.cos(a) * 1.18, 2.47, Math.sin(a) * 1.18, 0.025, 0.018, 0.06, kit.brass, 6);
  }
  eCable(topDrive, [[0.56, 3.2, 0], [1.2, 3.35, -0.2], [1.85, 2.76, -0.35], [2.05, 1.8, -0.45]], 0.028, kit.black);
  root.add(topDrive);
  makeExplodable(explodables, topDrive, [0, 1.0, 0]);

  // Wet fresh concrete mass (authentic gravel_embedded_concrete PBR)
  const mixMass = eCyl(root, 0, 1.62, 0, 1.93, 1.93, 0.72, kit.concreteFresh, 42);
  concreteMeshes.push(mixMass);

  // Machined planetary turret & forged mixing stars
  const turret = new THREE.Group();
  turret.position.set(0, 2.58, 0);
  eCyl(turret, 0, -0.34, 0, 0.38, 0.44, 0.7, kit.spindle, 28);
  const starArms: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.position.set(Math.cos(ang) * 0.92, -0.28, Math.sin(ang) * 0.92);
    eCyl(arm, 0, -0.24, 0, 0.11, 0.11, 0.76, kit.brass, 20);
    for (let b = 0; b < 2; b++) {
      const strut = new THREE.Group();
      strut.rotation.y = b * Math.PI;
      rBox(strut, 0.28, -0.44, 0, 0.56, 0.08, 0.08, kit.steel, 0.01);
      const blade = rBox(strut, 0.56, -0.68, 0, 0.09, 0.44, 0.34, kit.paint, 0.012);
      blade.rotation.y = 0.34;
      arm.add(strut);
    }
    turret.add(arm);
    starArms.push(arm);
  }
  root.add(turret);

  // 110 instanced tumbling real stone aggregates inside the wet mix
  const count = 110;
  const inst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.056, 0), kit.concreteMud, count);
  const r = seededRand(202);
  const swirlMeta: { rad: number; ang: number; y: number; spd: number; sc: number }[] = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const rad = 0.32 + r() * 1.48;
    const ang = r() * Math.PI * 2;
    const y = 1.96 + (r() - 0.5) * 0.16;
    swirlMeta.push({ rad, ang, y, spd: 0.9 + r() * 1.1, sc: 0.65 + r() * 0.85 });
    inst.setColorAt(i, new THREE.Color().setScalar(0.55 + r() * 0.75));
  }
  inst.castShadow = true;
  root.add(inst);

  floorGrimePatch(root, kit, 0, 0.1, 3.8, 3.6, 'stain', 0.2, 0.56);
  // Water mist spray drops from chrome ring
  const sprayInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.024, 6, 6), kit.water, 24);
  root.add(sprayInst);
  tagControl(topDrive, 'spray');
  tagControl(backDrum, 'mixRun');

  forceGroup.add(eArrow([-1.2, 2.38, 1.55], [1.2, 2.38, 1.55], kit.forceNeutral, 0.022, 0.068, 0.18));
  forceGroup.add(eArrow([1.65, 2.02, 0.55], [1.65, 2.02, -0.85], kit.forceTens, 0.022, 0.068, 0.18));

  const state = { mixRun: true, spray: false, turbo: false };
  let mixClock = 0;
  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    controls: [
      { id: 'mixRun', label: 'Amasadora ON / OFF', active: state.mixRun, accent: 'emerald' },
      { id: 'spray', label: 'Rociar agua (boquillas)', active: state.spray, accent: 'cyan' },
      { id: 'turbo', label: 'Velocidad turbo 90 s', active: state.turbo, accent: 'orange' },
    ],
    getControlState: () => ({ ...state }),
    triggerControl: (id) => {
      if (id in state) state[id as keyof typeof state] = !state[id as keyof typeof state];
    },
    update: (t, dt) => {
      const mul = state.mixRun ? (state.turbo ? 2.4 : 1.0) : 0.0;
      mixClock += dt * mul;
      turret.rotation.y = mixClock * 1.05;
      starArms.forEach((a, idx) => {
        a.rotation.y = -mixClock * 2.6 + idx;
      });
      mixMass.rotation.y = mixClock * 0.42;
      for (let i = 0; i < count; i++) {
        const s = swirlMeta[i];
        const a = s.ang + mixClock * s.spd;
        dummy.position.set(Math.cos(a) * s.rad, s.y + Math.sin(mixClock * 2.8 + s.ang) * 0.04, Math.sin(a) * s.rad);
        dummy.scale.set(s.sc, s.sc * 0.68, s.sc * 0.85);
        dummy.rotation.set(mixClock * 1.9 + i, a, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      sprayInst.visible = state.spray;
      if (state.spray) {
        for (let n = 0; n < 24; n++) {
          const u = (t * 2.0 + n / 24) % 1;
          const a = (n % 8) * (Math.PI / 4);
          dummy.position.set(Math.cos(a) * (1.18 - u * 0.14), 2.44 - u * 0.56, Math.sin(a) * (1.18 - u * 0.14));
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          sprayInst.setMatrixAt(n, dummy.matrix);
        }
        sprayInst.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

/* ───────── STAGE 3: TRANSPORTE EN CAMIÓN HORMIGONERA (ETSIE PBR) ───────── */
function buildTransporte(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  contactAO(root, kit, 0, 0.004, 0, 7.6, 3.2);
  const truck = new THREE.Group();
  root.add(truck);

  // Heavy welded twin-rail chassis
  for (const cz of [-0.52, 0.52]) {
    rBox(truck, 0, 0.72, cz, 5.85, 0.24, 0.14, kit.dark, 0.02);
  }
  rBox(truck, 0, 0.74, 0, 5.4, 0.12, 1.48, kit.iron, 0.014);
  // Front & rear steel bumpers + mudguards
  rBox(truck, 2.88, 0.66, 0, 0.36, 0.34, 1.88, kit.dark, 0.03);
  for (const s of [-0.72, 0.72]) {
    rBox(truck, 2.98, 0.66, s, 0.18, 0.14, 0.26, kit.cream, 0.01);
  }
  // Lateral fuel tank & wash water tank
  eCyl(truck, 0.62, 0.66, 0.86, 0.24, 0.24, 0.88, kit.steel, 24, 'z');
  eCyl(truck, 0.62, 0.66, 0.86, 0.25, 0.25, 0.04, kit.dark, 24, 'z');

  // Sculpted industrial cab (ETSIE cream enamel + dark grille + glass windshield + orange beacon)
  const cab = new THREE.Group();
  rBox(cab, 2.1, 1.62, 0, 1.54, 1.52, 1.76, kit.cream, 0.08);
  rBox(cab, 2.1, 1.02, 0, 1.58, 0.18, 1.82, kit.paint, 0.02);
  // Dark grille louvers
  rBox(cab, 2.88, 1.24, 0, 0.05, 0.54, 1.24, kit.black, 0.01);
  for (let i = 0; i < 4; i++) {
    rBox(cab, 2.91, 1.06 + i * 0.12, 0, 0.02, 0.035, 1.12, kit.steel);
  }
  // Windshield & side glass
  rBox(cab, 2.85, 1.9, 0, 0.06, 0.58, 1.52, kit.clearGlass, 0.01);
  rBox(cab, 2.24, 1.9, 0, 0.84, 0.52, 1.79, kit.dark, 0.01);
  // Warning beacon & roof visor
  rBox(cab, 2.86, 2.28, 0, 0.14, 0.09, 1.66, kit.dark, 0.01);
  eCyl(cab, 2.15, 2.48, 0, 0.09, 0.1, 0.16, kit.yellow, 20);
  eLabel(cab, kit, 2.12, 1.38, 0.89, 0.72, 0.2, 'ETSIE  ·  HARQ', '#1c2026', '#d8dddc', 0.52);
  truck.add(cab);
  makeExplodable(explodables, cab, [0.7, 0.25, 0]);

  // 3 Axles + 6 rubber tires with chrome bolt-circle hubs
  const wheels: THREE.Group[] = [];
  for (const wx of [-2.05, -0.95, 2.1]) {
    for (const wz of [-0.9, 0.9]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.48, wz);
      eCyl(wg, 0, 0, 0, 0.48, 0.48, 0.3, kit.black, 32, 'z');
      eCyl(wg, 0, 0, 0, 0.28, 0.28, 0.32, kit.steel, 24, 'z');
      eCyl(wg, 0, 0, 0, 0.13, 0.13, 0.35, kit.paint, 18, 'z');
      for (let b = 0; b < 6; b++) {
        const a = (b / 6) * Math.PI * 2;
        hexBolt(wg, kit, Math.cos(a) * 0.2, Math.sin(a) * 0.2, wz > 0 ? 0.16 : -0.16, 0.018, 'z');
      }
      truck.add(wg);
      wheels.push(wg);
    }
  }

  // Inclined rotating LatheGeometry drum with helical orange safety stripe
  const drumPivot = new THREE.Group();
  drumPivot.position.set(-0.72, 2.02, 0);
  drumPivot.rotation.z = 0.23;
  const drumSpin = new THREE.Group();
  drumPivot.add(drumSpin);

  const profile = [
    new THREE.Vector2(0.01, -2.08),
    new THREE.Vector2(0.62, -2.05),
    new THREE.Vector2(1.06, -1.0),
    new THREE.Vector2(1.06, 0.95),
    new THREE.Vector2(0.55, 1.98),
    new THREE.Vector2(0.01, 2.0),
  ];
  const drumGeo = new THREE.LatheGeometry(profile, 44);
  drumGeo.rotateZ(-Math.PI / 2);
  const drumMesh = new THREE.Mesh(drumGeo, kit.galvanized);
  drumMesh.castShadow = true;
  drumMesh.receiveShadow = true;
  drumSpin.add(drumMesh);
  concreteMeshes.push(drumMesh);

  // Roller flange ring
  eCyl(drumSpin, -0.82, 0, 0, 1.11, 1.11, 0.09, kit.spindle, 44, 'x');
  // Helical ETSIE orange identification band
  const helixPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 52; i++) {
    const u = i / 52;
    const x = -1.78 + u * 3.4;
    const ang = u * Math.PI * 4.5;
    const r = x < -0.95 ? 1.07 - ((-0.95 - x) * 0.36) : x > 0.95 ? 1.07 - ((x - 0.95) * 0.44) : 1.09;
    helixPts.push(new THREE.Vector3(x, Math.cos(ang) * r, Math.sin(ang) * r));
  }
  const helixMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 68, 0.055, 10, false), kit.paint);
  helixMesh.castShadow = true;
  drumSpin.add(helixMesh);

  // Internal wet concrete mass visible in X-Ray mode
  eCyl(drumSpin, 0, -0.2, 0, 0.72, 0.72, 2.1, kit.concreteFresh, 20, 'x');
  truck.add(drumPivot);
  makeExplodable(explodables, drumPivot, [0, 0.9, 0]);

  // Rear discharge pedestal, galvanized hopper & articulated steel chute
  const rear = new THREE.Group();
  rBox(rear, -2.56, 1.72, 0, 0.22, 1.85, 1.48, kit.dark, 0.02);
  eCyl(rear, -2.76, 2.58, 0, 0.44, 0.16, 0.65, kit.paint, 24);
  rBox(rear, -3.26, 1.56, 0, 1.42, 0.14, 0.36, kit.galvanized, 0.02).rotation.z = 0.42;
  truck.add(rear);
  makeExplodable(explodables, rear, [-0.8, 0.18, 0]);

  // Rear discharge floor skip bucket + floor splatters + pouring concrete ribbon
  floorGrimePatch(root, kit, -3.55, 0, 2.1, 1.6, 'stain', 0.4, 0.58);
  const skip = new THREE.Group();
  skip.position.set(-3.82, 0, 0);
  rBox(skip, 0, 0.34, 0, 0.92, 0.64, 0.82, kit.galvanized, 0.02);
  const skipFill = rBox(skip, 0, 0.25, 0, 0.82, 0.38, 0.72, kit.concreteFresh, 0.01);
  skipFill.scale.y = 0.08;
  root.add(skip);
  const chutePour = eCyl(root, -3.82, 0.88, 0, 0.11, 0.16, 0.95, kit.concreteFresh, 16);
  chutePour.visible = false;
  tagControl(rear, 'chuteOpen');
  tagControl(drumMesh, 'drumDir');

  // Brass alignment wheel tracks on floor
  rBox(root, 0, 0.01, 0.9, 7.6, 0.02, 0.16, kit.yellow);
  rBox(root, 0, 0.01, -0.9, 7.6, 0.02, 0.16, kit.yellow);

  forceGroup.add(eArrow([-0.72, 3.3, 0.75], [-0.72, 3.3, -0.75], kit.forceNeutral, 0.024, 0.072, 0.18));
  forceGroup.add(eArrow([2.9, 0.46, 1.38], [4.15, 0.46, 1.38], kit.forceTens, 0.024, 0.072, 0.18));

  const state = { drumDir: false, chuteOpen: false, beacon: true };
  let drumClock = 0;
  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    controls: [
      { id: 'drumDir', label: 'Invertir giro descarga', active: state.drumDir, accent: 'orange' },
      { id: 'chuteOpen', label: 'Abrir canaleta vertido', active: state.chuteOpen, accent: 'emerald' },
      { id: 'beacon', label: 'Baliza + agitación', active: state.beacon, accent: 'gold' },
    ],
    getControlState: () => ({ ...state }),
    triggerControl: (id) => {
      if (id in state) state[id as keyof typeof state] = !state[id as keyof typeof state];
    },
    update: (t, dt) => {
      drumClock += dt * (state.drumDir || state.chuteOpen ? -1.8 : 1.0);
      drumSpin.rotation.x = drumClock;
      wheels.forEach((w) => {
        w.rotation.z = state.chuteOpen ? 0 : -t * 1.4;
      });
      chutePour.visible = state.chuteOpen;
      const targetFill = state.chuteOpen ? 1.0 : 0.08;
      skipFill.scale.y += (targetFill - skipFill.scale.y) * Math.min(1, dt * 1.6);
      skipFill.position.y = 0.05 + 0.19 * skipFill.scale.y;
      truck.position.y = state.beacon ? Math.sin(t * 7.2) * 0.008 : 0;
    },
  };
}

/* ───────── STAGE 4: VERTIDO Y PUESTA EN OBRA (ETSIE PBR) ───────── */
function buildVertido(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  contactAO(root, kit, 0, 0.004, 0, 4.8, 2.8);
  // Heavy phenolic plywood formwork + galvanized edge framing + ETSIE orange steel soldiers
  const formwork = new THREE.Group();
  rBox(formwork, 0, 1.2, -0.62, 3.44, 2.4, 0.1, kit.phenolic, 0.01);
  rBox(formwork, -1.72, 1.2, 0, 0.1, 2.4, 1.36, kit.phenolic, 0.01);
  rBox(formwork, 1.72, 1.2, 0, 0.1, 2.4, 1.36, kit.phenolic, 0.01);
  for (const x of [-1.25, 0, 1.25]) {
    rBox(formwork, x, 1.26, -0.74, 0.11, 2.52, 0.14, kit.paint, 0.01);
    for (const ty of [0.55, 1.85]) {
      eCyl(formwork, x, ty, -0.82, 0.036, 0.036, 0.08, kit.chrome, 6, 'z');
    }
  }
  for (const ty of [0.55, 1.85]) {
    rBox(formwork, 0, ty, -0.79, 3.62, 0.08, 0.06, kit.steel, 0.008);
  }
  const frontGlass = rBox(formwork, 0, 1.2, 0.63, 3.36, 2.34, 0.04, kit.clearGlass);
  // Steel frame rails around glass cutaway
  for (const x of [-1.69, 1.69]) rBox(formwork, x, 1.2, 0.65, 0.07, 2.42, 0.07, kit.dark, 0.008);
  rBox(formwork, 0, 0.03, 0.65, 3.46, 0.06, 0.09, kit.dark, 0.008);
  eLabel(formwork, kit, -1.32, 2.22, 0.67, 0.18, 0.16, '⚠', '#000', 'transparent');
  root.add(formwork);
  makeExplodable(explodables, frontGlass, [0, 0, 0.95]);

  // Realistic deformed rebar cage inside formwork
  const cage = new THREE.Group();
  for (const x of [-1.35, -0.45, 0.45, 1.35]) {
    for (const z of [-0.36, 0.36]) {
      eCyl(cage, x, 1.4, z, 0.032, 0.032, 2.75, kit.rebarGunmetal, 14);
    }
  }
  for (let y = 0.25; y <= 2.15; y += 0.38) {
    const st = eStirrup(2.85, 0.82, 0.02, kit.rebarStirrup, 'xz');
    st.position.set(0, y, 0);
    cage.add(st);
  }
  root.add(cage);

  // 3 Rising fresh concrete lifts (gravel_embedded_concrete PBR)
  const layer1 = rBox(root, 0, 0.35, 0, 3.28, 0.68, 1.12, kit.concreteFresh, 0.015);
  const layer2 = rBox(root, 0, 1.03, 0, 3.28, 0.68, 1.12, kit.concreteFresh, 0.015);
  const layer3 = rBox(root, 0, 1.71, 0, 3.28, 0.68, 1.12, kit.concreteFresh, 0.015);
  concreteMeshes.push(layer1, layer2, layer3);

  // Articulated concrete pump boom + bolted elbow + rubber tremie hose
  const pump = new THREE.Group();
  const boomPipe = eCyl(pump, 1.9, 3.55, 0, 0.12, 0.12, 3.0, kit.paint, 24);
  boomPipe.rotation.z = 0.92;
  eCyl(pump, 0.55, 4.35, 0, 0.21, 0.21, 0.28, kit.dark, 24, 'z');
  eCyl(pump, 0.55, 4.35, 0, 0.14, 0.14, 0.34, kit.chrome, 20, 'z');
  const hoseGroup = new THREE.Group();
  hoseGroup.position.set(0, 4.3, 0);
  eCyl(hoseGroup, 0, -1.0, 0, 0.11, 0.11, 2.0, kit.black, 20);
  eCyl(hoseGroup, 0, -0.05, 0, 0.14, 0.14, 0.1, kit.brass, 16);
  const stream = eCyl(hoseGroup, 0, -2.55, 0, 0.082, 0.125, 1.8, kit.concreteFresh, 20);
  pump.add(hoseGroup);
  root.add(pump);
  makeExplodable(explodables, pump, [0, 0.85, 0]);

  floorGrimePatch(root, kit, 0, 0.15, 4.4, 2.5, 'stain', 0.1, 0.56);
  tagControl(pump, 'pumpOn');

  forceGroup.add(eArrow([2.15, 2.4, 0.55], [2.15, 0.18, 0.55], kit.forceComp, 0.024, 0.072, 0.18));
  forceGroup.add(eArrow([-2.15, 0.18, 0.55], [-2.15, 0.82, 0.55], kit.forceNeutral, 0.024, 0.072, 0.18));

  const state = { pumpOn: true, boomSwing: true, resetPour: false };
  let fillClock = 0;
  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    controls: [
      { id: 'pumpOn', label: 'Bomba hormigón ON/OFF', active: state.pumpOn, accent: 'emerald' },
      { id: 'boomSwing', label: 'Barrido longitudinal', active: state.boomSwing, accent: 'cyan' },
      { id: 'resetPour', label: 'Reiniciar 3 tongadas', active: false, accent: 'orange' },
    ],
    getControlState: () => ({ ...state }),
    triggerControl: (id) => {
      if (id === 'resetPour') { fillClock = 0; state.pumpOn = true; }
      else if (id in state) state[id as keyof typeof state] = !state[id as keyof typeof state];
    },
    update: (t, dt) => {
      if (state.pumpOn) fillClock += dt * 0.16;
      const cycle = fillClock % 1;
      if (state.boomSwing) hoseGroup.position.x = Math.sin(t * 1.4) * 1.05;
      stream.visible = state.pumpOn;
      const fill = Math.min(1, cycle * 1.15);
      const s1 = Math.max(0.02, Math.min(1, fill * 3));
      const s2 = Math.max(0.001, Math.min(1, (fill - 0.33) * 3));
      const s3 = Math.max(0.001, Math.min(1, (fill - 0.66) * 3));
      layer1.scale.y = s1;
      layer1.position.y = 0.02 + 0.34 * s1;
      layer2.visible = fill > 0.33;
      layer2.scale.y = s2;
      layer2.position.y = 0.7 + 0.34 * s2;
      layer3.visible = fill > 0.66;
      layer3.scale.y = s3;
      layer3.position.y = 1.38 + 0.34 * s3;
      const surfaceY = 0.04 + fill * 2.04;
      const streamLen = Math.max(0.15, 2.35 - surfaceY);
      stream.scale.y = streamLen / 1.8;
      stream.position.y = -2.0 - streamLen / 2;
    },
  };
}

/* ───────── STAGE 5: COMPACTACIÓN POR VIBRADO INTERNO (ETSIE PBR) ───────── */
function buildVibrado(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  contactAO(root, kit, 0.25, 0.004, 0, 5.4, 2.6);
  // Steel test mold base + bolted corner uprights + acrylic cutaway
  rBox(root, 0, 0.045, 0, 3.32, 0.09, 1.52, kit.dark, 0.015);
  const block = rBox(root, 0, 1.0, 0, 3.16, 1.9, 1.36, kit.concreteXray);
  concreteMeshes.push(block);
  for (const x of [-1.6, 1.6]) {
    for (const z of [-0.7, 0.7]) {
      eCyl(root, x, 1.02, z, 0.036, 0.036, 1.98, kit.spindle, 18);
      hexBolt(root, kit, x, 0.1, z, 0.022, 'y');
    }
  }

  // Deformed rebar cage with central 6cm vibrator window
  for (const x of [-1.25, -0.55, 0.55, 1.25]) {
    for (const z of [-0.45, 0.45]) {
      eCyl(root, x, 1.05, z, 0.034, 0.034, 2.1, kit.rebarOxide, 14);
    }
  }
  for (let y = 0.25; y <= 1.8; y += 0.45) {
    const st = eStirrup(2.7, 1.02, 0.02, kit.rebarStirrup, 'xz');
    st.position.set(0, y, 0);
    root.add(st);
  }

  // High-frequency converter box (ETSIE orange + cooling fins + handle + switchboard)
  const motor = new THREE.Group();
  rBox(motor, 2.48, 0.05, 0.35, 0.96, 0.08, 0.64, kit.dark, 0.012);
  rBox(motor, 2.48, 0.36, 0.35, 0.86, 0.52, 0.52, kit.paint, 0.03);
  eCyl(motor, 2.18, 0.36, 0.35, 0.16, 0.16, 0.48, kit.iron, 24, 'x');
  eLabel(motor, kit, 2.54, 0.4, 0.618, 0.54, 0.16, '12.000  vpm', '#fff', '#14171c', 0.56);
  eCable(motor, [[2.0, 0.36, 0.35], [1.6, 0.24, 0.35], [1.1, 1.5, 0.25], [0, 2.65, 0]], 0.026, kit.black);
  root.add(motor);

  // Machined chrome immersion needle poker + brass nose cone
  const pokerGroup = new THREE.Group();
  pokerGroup.position.set(0, 1.3, 0);
  eCyl(pokerGroup, 0, 0, 0, 0.068, 0.062, 0.85, kit.chrome, 28);
  eCyl(pokerGroup, 0, -0.44, 0, 0.062, 0.022, 0.11, kit.brass, 24);
  eCyl(pokerGroup, 0, 1.15, 0, 0.028, 0.028, 1.5, kit.black, 16);
  root.add(pokerGroup);

  const waveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ringMat = kit.forceTens.clone();
    ringMat.transparent = true;
    ringMat.opacity = 0.55;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25 + i * 0.22, 0.012, 8, 36), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.1;
    pokerGroup.add(ring);
    waveRings.push(ring);
  }

  // Rising air bubbles (instanced spheres)
  const bubbleCount = 64;
  const bubbleInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 12, 10), kit.water, bubbleCount);
  const bubbleMeta: { x: number; z: number; phase: number; spd: number }[] = [];
  const r = seededRand(505);
  for (let i = 0; i < bubbleCount; i++) {
    bubbleMeta.push({ x: (r() - 0.5) * 2.5, z: (r() - 0.5) * 1.0, phase: r(), spd: 0.22 + r() * 0.2 });
  }
  root.add(bubbleInst);

  floorGrimePatch(root, kit, 0, 0.1, 3.8, 2.2, 'puddle', 0.2, 0.38);
  tagControl(motor, 'vibratorOn');
  tagControl(pokerGroup, 'plunge');

  forceGroup.add(eArrow([0.92, 1.42, 0.85], [0.92, 2.2, 0.85], kit.forceTens, 0.022, 0.066, 0.18));
  forceGroup.add(eArrow([-0.92, 1.42, 0.85], [-0.92, 2.2, 0.85], kit.forceTens, 0.022, 0.066, 0.18));

  const state = { vibratorOn: true, plunge: true, boostFreq: false };
  let curY = 1.3;
  const dummy = new THREE.Object3D();
  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    controls: [
      { id: 'vibratorOn', label: 'Convertidor 12.000 vpm', active: state.vibratorOn, accent: 'emerald' },
      { id: 'plunge', label: 'Sumergir / Extraer aguja', active: state.plunge, accent: 'cyan' },
      { id: 'boostFreq', label: 'Alta frecuencia 18k', active: state.boostFreq, accent: 'orange' },
    ],
    getControlState: () => ({ ...state }),
    triggerControl: (id) => {
      if (id in state) state[id as keyof typeof state] = !state[id as keyof typeof state];
    },
    update: (t, dt) => {
      const targetY = state.plunge ? 0.78 : 2.15;
      curY += (targetY - curY) * Math.min(1, dt * 3.8);
      const activeBuzz = state.vibratorOn && curY < 1.55;
      const buzz = activeBuzz ? (state.boostFreq ? 0.032 : 0.02) : 0.0;
      pokerGroup.position.set(Math.sin(t * (state.boostFreq ? 88 : 58)) * buzz, curY, Math.cos(t * 52) * buzz);

      waveRings.forEach((ring, i) => {
        ring.visible = activeBuzz;
        if (activeBuzz) {
          const u = (t * (state.boostFreq ? 2.6 : 1.7) + i * 0.25) % 1;
          const sc = 0.4 + u * 3.0;
          ring.scale.set(sc, sc, 1);
          (ring.material as THREE.MeshStandardMaterial).opacity = (1 - u) * 0.62;
        }
      });
      bubbleInst.visible = activeBuzz;
      if (activeBuzz) {
        for (let i = 0; i < bubbleCount; i++) {
          const b = bubbleMeta[i];
          const u = (b.phase + t * b.spd * (state.boostFreq ? 1.6 : 1.0)) % 1;
          dummy.position.set(b.x + Math.sin(t * 5 + b.phase * 12) * 0.03, 0.15 + u * 1.78, b.z);
          dummy.scale.setScalar(0.55 + Math.sin(u * Math.PI) * 0.65);
          dummy.updateMatrix();
          bubbleInst.setMatrixAt(i, dummy.matrix);
        }
        bubbleInst.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

/* ───────── STAGE 6: HIDRATACIÓN C-S-H Y CURADO TÉCNICO (ETSIE PBR) ───────── */
function buildCurado(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  // Left: Real architectural concrete column on steel pedestal under chrome misting ring
  const colGroup = new THREE.Group();
  colGroup.position.set(-1.55, 0, 0);
  contactAO(colGroup, kit, 0, 0.004, 0, 2.2, 2.2);
  rBox(colGroup, 0, 0.05, 0, 1.45, 0.1, 1.45, kit.dark, 0.016);
  const colMesh = rBox(colGroup, 0, 1.46, 0, 1.04, 2.72, 1.04, kit.concreteRaw, 0.015);
  concreteMeshes.push(colMesh);
  for (const x of [-0.36, 0.36]) {
    for (const z of [-0.36, 0.36]) {
      eCyl(colGroup, x, 1.56, z, 0.032, 0.032, 2.95, kit.rebarOxide, 14);
    }
  }
  const mistRing = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.028, 12, 42), kit.chrome);
  mistRing.rotation.x = Math.PI / 2;
  mistRing.position.y = 2.76;
  colGroup.add(mistRing);
  const droplets: { mesh: THREE.Mesh; ang: number; phase: number }[] = [];
  const dGeo = new THREE.SphereGeometry(0.028, 8, 8);
  for (let i = 0; i < 28; i++) {
    const ang = (i / 28) * Math.PI * 2;
    const m = new THREE.Mesh(dGeo, kit.water);
    m.position.set(Math.cos(ang) * 0.78, 2.4, Math.sin(ang) * 0.78);
    colGroup.add(m);
    droplets.push({ mesh: m, ang, phase: (i * 0.17) % 1 });
  }
  eLabel(colGroup, kit, 0, 0.05, 0.735, 0.78, 0.08, 'CURADO  20 ± 2 °C  ·  HR ≥ 95 %', '#fff', '#171b20', 0.56);
  root.add(colGroup);
  makeExplodable(explodables, colGroup, [-0.55, 0, 0]);

  // Right: Machined brass & steel optical mount holding magnified C-S-H hydration crystals
  const microGroup = new THREE.Group();
  microGroup.position.set(1.5, 1.65, 0);
  contactAO(root, kit, 1.5, 0.004, 0, 2.2, 1.8);
  eCyl(root, 1.5, 0.18, 0, 0.12, 0.42, 0.36, kit.dark, 32);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.045, 16, 56), kit.brass);
  ring.rotation.y = 0.32;
  microGroup.add(ring);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.3, 32, 24), kit.clearGlass);
  microGroup.add(glass);

  const grainPositions: [number, number, number][] = [
    [0, 0, 0],
    [0.58, 0.35, 0.25],
    [-0.55, -0.32, 0.35],
    [-0.35, 0.55, -0.38],
    [0.42, -0.52, -0.35],
    [0.05, 0.12, -0.68],
  ];
  const needles: THREE.Mesh[] = [];
  const needleGeo = new THREE.ConeGeometry(0.026, 0.48, 8);
  needleGeo.translate(0, 0.24, 0);
  grainPositions.forEach((gp, idx) => {
    const g = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 - idx * 0.014, 1), kit.concreteCore);
    g.position.set(...gp);
    g.castShadow = true;
    microGroup.add(g);
    for (let n = 0; n < 12; n++) {
      const phi = Math.acos(1 - (2 * (n + 0.5)) / 12);
      const theta = Math.PI * (1 + Math.sqrt(5)) * n + idx;
      const dir = new THREE.Vector3(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
      const m = new THREE.Mesh(needleGeo, n % 3 === 0 ? kit.forceTens : kit.brass);
      m.position.set(...gp);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      microGroup.add(m);
      needles.push(m);
    }
  });
  root.add(microGroup);
  makeExplodable(explodables, microGroup, [0.65, 0.25, 0]);

  floorGrimePatch(root, kit, -1.55, 0, 2.5, 2.4, 'puddle', 0.5, 0.58);
  tagControl(mistRing, 'mistOn');
  tagControl(microGroup, 'spinMicro');

  forceGroup.add(eArrow([-0.88, 1.65, 0.2], [0.05, 1.65, 0.2], kit.forceNeutral, 0.022, 0.068, 0.18));
  // Glowing cyan process-flow directional guide arrows from silo -> weigh hopper -> mixer bay
  const flowArrowMat = new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.78, toneMapped: false });
  const flowGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const fc = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), flowArrowMat);
    fc.rotation.z = -Math.PI / 2;
    fc.position.set(-1.75 + i * 0.65, 1.25, 0.88);
    flowGroup.add(fc);
  }
  root.add(flowGroup);

  const state = { mistOn: true, fastAge: false, spinMicro: true };
  let ageClock = 0.6;
  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    controls: [
      { id: 'mistOn', label: 'Nebulización HR ≥ 95 %', active: state.mistOn, accent: 'cyan' },
      { id: 'fastAge', label: 'Ciclo acelerado 1 → 28d', active: state.fastAge, accent: 'gold' },
      { id: 'spinMicro', label: 'Rotar cristal C-S-H', active: state.spinMicro, accent: 'emerald' },
    ],
    getControlState: () => ({ ...state }),
    triggerControl: (id) => {
      if (id in state) state[id as keyof typeof state] = !state[id as keyof typeof state];
    },
    update: (t, dt) => {
      for (const d of droplets) {
        d.mesh.visible = state.mistOn;
        if (state.mistOn) {
          const u = (d.phase + t * 0.42) % 1;
          d.mesh.position.set(Math.cos(d.ang) * (0.82 - u * 0.14), 2.72 - u * 2.55, Math.sin(d.ang) * (0.82 - u * 0.14));
        }
      }
      ageClock += dt * (state.fastAge ? 0.55 : 0.1);
      const growth = state.mistOn ? 0.28 + 0.72 * (0.5 - 0.5 * Math.cos(ageClock * 2.2)) : 0.35;
      needles.forEach((n, idx) => {
        n.scale.set(1, Math.min(1.15, growth * (0.85 + (idx % 4) * 0.08)), 1);
      });
      if (state.spinMicro) microGroup.rotation.y += dt * 0.28;
    },
  };
}

export function buildManufacturingModel(
  stageId: ManufacturingStageId,
  kit: EtsiePbrKit
): Concrete3DModel {
  switch (stageId) {
    case 'fab-dosificacion':
      return buildDosificacion(kit);
    case 'fab-amasado':
      return buildAmasado(kit);
    case 'fab-transporte':
      return buildTransporte(kit);
    case 'fab-vertido':
      return buildVertido(kit);
    case 'fab-vibrado':
      return buildVibrado(kit);
    case 'fab-curado':
      return buildCurado(kit);
  }
}

import * as THREE from 'three';
import {
  animatePull, animateWalk, arrow, beam, box, chamferBox, cone, cyl, ease, extrude, group, helix,
  lerp, pointCloud, pulleyBlock, rivetRow, setBeam, sparkBurst, sph, timber, torus, V, wheel, win,
  worker, type Mats,
} from './kit';
import { makeModel, type LabBuilder } from './types';

/* ═══════════════════ HISTORICAL & MODERN LIFTING MACHINES (13 MODELS) ═══════════════════ */

export const wetSandSled: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  box(root, M.sand, 6.8, 0.08, 3.2, 0, 0.04, 0);
  const wetStrip = box(root, M.sandWet, 3.8, 0.02, 1.35, 0.8, 0.085, 0);
  const sled = group(root, -1.6, 0.09, 0);
  // Twin curved wooden runners
  [-0.5, 0.5].forEach((z) => {
    box(sled, M.woodDark, 2.0, 0.1, 0.14, 0, 0.05, z);
    const prow = box(sled, M.woodDark, 0.45, 0.1, 0.14, 1.15, 0.15, z);
    prow.rotation.z = 0.55;
  });
  [-0.75, 0, 0.75].forEach((x) => box(sled, M.wood, 0.16, 0.08, 1.2, x, 0.13, 0));
  const monolith = chamferBox(sled, M.limestone, 1.48, 1.28, 0.94, -0.05, 0.81, 0, 0.035);
  // Criss-cross hemp lashings
  [-0.45, 0.45].forEach((x) => {
    beam(sled, M.rope, V(x, 0.15, -0.52), V(x, 1.46, -0.48), 0.024);
    beam(sled, M.rope, V(x, 0.15, 0.52), V(x, 1.46, 0.48), 0.024);
    beam(sled, M.rope, V(x, 1.46, -0.48), V(x, 1.46, 0.48), 0.024);
  });
  const pourer = worker(sled, M, 0.95, 0.12, 0.0, Math.PI / 2, 0.50);
  cyl(pourer.armR, M.clay, 0.095, 0.065, 0.25, 0, -0.45, 0.16, 14).rotation.x = 1.1;
  const drops = sparkBurst(sled, 65, '#67e8f9', 0.036, 0.45, 2.8);
  const rearLever = timber(sled, M.woodLight, V(-1.45, 0.04, 0), V(-0.92, 0.22, 0), 0.065);
  const pullers = [
    worker(root, M, 0.6, 0.08, -0.42, Math.PI / 2, 0.52),
    worker(root, M, 0.6, 0.08, 0.42, Math.PI / 2, 0.52),
    worker(root, M, 1.45, 0.08, -0.42, Math.PI / 2, 0.52),
    worker(root, M, 1.45, 0.08, 0.42, Math.PI / 2, 0.52),
  ];
  const ropes = [
    beam(root, M.rope, V(-0.5, 0.3, -0.42), V(1.6, 0.72, -0.42), 0.018),
    beam(root, M.rope, V(-0.5, 0.3, 0.42), V(1.6, 0.72, 0.42), 0.018),
  ];
  ex(monolith, 0, 1.0, 0); ex(wetStrip, 0, -0.15, 0.6);
  const fPull = arrow(forces, V(0.0, 1.65, 0), V(1, 0, 0), 1.25, 0x22d3ee);
  const fDrag = arrow(forces, V(0.0, 0.25, 0.8), V(-1, 0, 0), 0.6, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [4.8, 3.0, 4.8], target: [0.1, 0.75, 0] },
    update: ({ t, phase, p }) => {
      const travel = phase <= 1 ? 0 : phase === 2 ? ease(p) * 0.35 : 0.35 + ease(p) * 1.45;
      sled.position.x = -1.6 + travel;
      wetStrip.visible = phase >= 1;
      wetStrip.scale.x = phase === 1 ? Math.max(0.05, ease(p)) : 1;
      drops.update(t, V(1.26, 0.55, 0), phase >= 1);
      pourer.armR.rotation.x = phase >= 1 ? -1.1 + Math.sin(t * 4) * 0.1 : -0.4;
      setBeam(rearLever, V(-1.45, 0.04 + (phase === 2 ? Math.sin(p * Math.PI) * 0.3 : 0), 0), V(-0.92, 0.2, 0));
      pullers.forEach((w, i) => {
        const bx = i < 2 ? 0.6 : 1.45;
        w.g.position.x = bx + travel;
        animatePull(w, phase >= 2 ? t * 1.4 : 0, 4);
      });
      setBeam(ropes[0], V(-0.55 + travel, 0.26, -0.42), V(1.55 + travel, 0.74, -0.42));
      setBeam(ropes[1], V(-0.55 + travel, 0.26, 0.42), V(1.55 + travel, 0.74, 0.42));
      fPull.visible = phase >= 2;
      fDrag.visible = phase >= 1;
      fDrag.scale.setScalar(phase >= 1 ? 0.55 : 1);
    },
  };
};

export const hatnubRampRocker: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Steep Hatnub ramp (>=20%) with flanking stairs & bollard posts
  extrude(root, M.limestone, [[-2.6, 0], [2.2, 0], [2.2, 1.35], [-2.6, 0.1]], 1.4, 0, 0, 0);
  // Side stepped staircases
  for (let i = 0; i < 10; i++) {
    const x = -2.2 + i * 0.44;
    const h = 0.12 + i * 0.125;
    box(root, M.stone, 0.42, h, 0.42, x, h / 2, 0.92);
    box(root, M.stone, 0.42, h, 0.42, x, h / 2, -0.92);
  }
  // Timber bollard posts at ramp crest
  const posts = [V(1.85, 1.35, 0.62), V(1.85, 1.35, -0.62)];
  posts.forEach((pt) => cyl(root, M.woodDark, 0.08, 0.08, 0.72, pt.x, pt.y + 0.32, pt.z, 12));
  // Sledge climbing ramp
  const sled = group(root, -1.6, 0.36, 0);
  sled.rotation.z = Math.atan2(1.25, 4.8);
  box(sled, M.wood, 1.15, 0.1, 0.82, 0, 0.05, 0);
  const block = box(sled, M.granite, 0.9, 0.62, 0.68, 0, 0.42, 0);
  // Semicircular Zimmer-Choisy rocking cradle on upper platform
  const cradleG = group(root, 2.2, 1.48, 0);
  const cradle = group(cradleG, 0, 0.25, 0);
  [-0.36, 0.36].forEach((z) => {
    const arc = torus(cradle, M.woodDark, 0.46, 0.055, 0, 0.18, z, Math.PI, 8, 28);
    arc.rotation.z = Math.PI;
  });
  box(cradle, M.limestone, 0.75, 0.45, 0.62, 0, 0.04, 0);
  const shims = [box(cradleG, M.woodLight, 0.24, 0.12, 0.78, -0.25, -0.06, 0), box(cradleG, M.woodLight, 0.24, 0.12, 0.78, 0.25, -0.06, 0)];
  // Looped hauling cables around bollards
  const r1 = beam(root, M.rope, V(-1.2, 0.55, 0.42), V(1.85, 1.65, 0.62), 0.018);
  const r2 = beam(root, M.rope, V(-1.2, 0.55, -0.42), V(1.85, 1.65, -0.62), 0.018);
  const rRet1 = beam(root, M.rope, V(1.85, 1.65, 0.62), V(0.5, 1.25, 0.92), 0.016);
  const rRet2 = beam(root, M.rope, V(1.85, 1.65, -0.62), V(0.5, 1.25, -0.92), 0.016);
  const team = [worker(root, M, 0.35, 0.85, 0.92, -Math.PI / 2, 0.46), worker(root, M, 0.35, 0.85, -0.92, -Math.PI / 2, 0.46)];
  ex(block, 0, 0.85, 0); ex(cradleG, 0.6, 0.7, 0);
  const fRope = arrow(forces, V(0.2, 1.45, 0.6), V(1, 0.26, 0), 1.0, 0x22d3ee);
  const fDown = arrow(forces, V(0.9, 1.5, 0.95), V(-1, -0.25, 0), 0.75, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [4.8, 3.4, 5.2], target: [0.1, 0.9, 0] },
    update: ({ t, phase, p }) => {
      const climb = phase === 0 ? 0.08 : phase === 1 ? lerp(0.08, 0.76, ease(p)) : 0.76;
      const sx = lerp(-2.0, 1.35, climb);
      const sy = lerp(0.25, 1.15, climb);
      sled.position.set(sx, sy, 0);
      setBeam(r1, V(sx + 0.45, sy + 0.28, 0.35), V(1.85, 1.68, 0.62));
      setBeam(r2, V(sx + 0.45, sy + 0.28, -0.35), V(1.85, 1.68, -0.62));
      cradleG.visible = phase >= 2;
      cradle.rotation.z = phase === 2 ? Math.sin(t * 4.5) * 0.26 : 0;
      const stepUp = phase === 2 ? ease(p) * 0.22 : phase === 3 ? 0.28 : 0;
      cradleG.position.y = 1.48 + stepUp;
      shims.forEach((s, i) => { s.visible = phase >= 2; s.scale.y = 1 + stepUp * 4 + (i === 0 ? 0 : 0); });
      if (phase === 3) cradleG.position.x = lerp(2.2, 2.75, ease(p)); else cradleG.position.x = 2.2;
      team.forEach((w) => animatePull(w, phase <= 1 ? t * 1.4 : 0, 4));
      void rRet1; void rRet2;
      fRope.visible = fDown.visible = phase <= 1;
    },
  };
};

export const nileBarge: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Canal water & limestone quay
  const water = box(root, M.water, 7.2, 0.22, 3.6, 0, 0.11, 0);
  box(root, M.limestone, 2.0, 0.48, 3.6, 2.7, 0.24, 0);
  box(root, M.sand, 2.0, 0.28, 3.6, -2.7, 0.14, 0);
  // Cedar sewn-plank barge
  const barge = group(root, -1.2, 0.22, 0);
  extrude(barge, M.wood, [[-1.65, 0.34], [-1.1, 0], [1.1, 0], [1.65, 0.34], [1.3, 0.42], [-1.3, 0.42]], 1.05, 0, 0, 0);
  // Curved lotus prow & stern posts
  cyl(barge, M.woodDark, 0.05, 0.08, 0.65, 1.65, 0.56, 0, 10).rotation.z = -0.35;
  cyl(barge, M.woodDark, 0.05, 0.08, 0.65, -1.65, 0.56, 0, 10).rotation.z = 0.35;
  // White Tura limestone cargo blocks
  const cargo = group(barge, 0, 0.42, 0);
  const blocks = [
    box(cargo, M.marble, 0.68, 0.46, 0.68, -0.45, 0.23, 0),
    box(cargo, M.marble, 0.68, 0.46, 0.68, 0.35, 0.23, 0),
    box(cargo, M.limestone, 0.68, 0.42, 0.62, -0.05, 0.67, 0),
  ];
  // Animated steering & rowing oars
  const oars = [-0.6, 0, 0.6].flatMap((x) => [
    timber(barge, M.woodLight, V(x, 0.38, 0.52), V(x - 0.15, -0.04, 1.35), 0.038),
    timber(barge, M.woodLight, V(x, 0.38, -0.52), V(x - 0.15, -0.04, -1.35), 0.038),
  ]);
  const crew = [worker(barge, M, -1.05, 0.4, 0, Math.PI / 2, 0.46), worker(barge, M, 0.95, 0.4, 0, Math.PI / 2, 0.46)];
  const unloadSled = group(root, 2.55, 0.52, 0);
  box(unloadSled, M.woodDark, 1.1, 0.08, 0.72, 0, 0, 0);
  const offBlock = box(unloadSled, M.marble, 0.68, 0.46, 0.62, 0, 0.27, 0);
  ex(cargo, 0, 0.95, 0); ex(barge, 0, 0.3, 0);
  const fBuoy = arrow(forces, V(0, 0.05, 0.7), V(0, 1, 0), 0.85, 0x22d3ee);
  const fThrust = arrow(forces, V(-0.4, 1.45, 0), V(1, 0, 0), 1.0, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.2, 4.8], target: [0.3, 0.65, 0] },
    update: ({ t, phase, p }) => {
      const bx = phase === 0 ? -1.4 : phase === 1 ? lerp(-1.4, 0.45, ease(p)) : 0.45;
      barge.position.x = bx;
      barge.position.y = 0.22 + Math.sin(t * 2.4) * 0.03;
      barge.rotation.z = Math.sin(t * 1.9) * 0.018;
      oars.forEach((o, i) => {
        const s = phase === 1 ? Math.sin(t * 4.5 + (i % 2) * 0.15) * 0.26 : 0;
        o.rotation.y = s;
      });
      blocks.forEach((b, i) => {
        b.visible = phase === 0 ? ease(p) > i * 0.28 : phase < 3 || i < 2;
      });
      offBlock.visible = phase === 3;
      unloadSled.position.x = phase === 3 ? lerp(2.2, 3.1, ease(p)) : 2.2;
      crew.forEach((w) => animatePull(w, phase === 1 ? t : 0, 3.5));
      void water;
      fBuoy.visible = fThrust.visible = phase >= 1;
    },
  };
};

export const greekTrispastos: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Rising Doric temple wall course (beveled Pentelic marble blocks)
  chamferBox(root, M.marble, 3.2, 1.35, 0.92, 1.25, 0.675, 0, 0.03);
  // Classical A-frame crane legs
  const boom = group(root, -0.3, 0, 0);
  timber(boom, M.wood, V(0, 0, -0.78), V(0.55, 3.45, 0), 0.13);
  timber(boom, M.wood, V(0, 0, 0.78), V(0.55, 3.45, 0), 0.13);
  timber(boom, M.woodDark, V(0.14, 0.95, -0.58), V(0.14, 0.95, 0.58), 0.09);
  timber(boom, M.woodDark, V(0.32, 2.05, -0.35), V(0.32, 2.05, 0.35), 0.08);
  // Windlass drum + crank bars
  const drum = group(boom, 0.14, 1.0, 0);
  cyl(drum, M.woodLight, 0.13, 0.13, 1.28, 0, 0, 0, 20).rotation.x = Math.PI / 2;
  [0, Math.PI / 2].forEach((a) => {
    const bar = cyl(drum, M.woodDark, 0.028, 0.028, 1.0, 0, 0, 0.72, 10);
    bar.rotation.z = a;
  });
  // Rear tension guy ropes to ground stakes
  cyl(root, M.woodDark, 0.055, 0.055, 0.44, -2.15, 0.22, -0.85, 10);
  cyl(root, M.woodDark, 0.055, 0.055, 0.44, -2.15, 0.22, 0.85, 10);
  const guy1 = beam(root, M.rope, V(-2.15, 0.34, -0.85), V(0.25, 3.45, 0), 0.022);
  const guy2 = beam(root, M.rope, V(-2.15, 0.34, 0.85), V(0.25, 3.45, 0), 0.022);
  // Real grooved multi-sheave upper & lower pulley blocks (Trispastos!)
  const topBlock = pulleyBlock(boom, M, 3, 0.11, 0.55, 3.16, 0);
  const hookG = group(root, 0.25, 1.05, 0);
  pulleyBlock(hookG, M, 2, 0.10, 0, 0.82, 0);
  // Forged iron scissor tongs (karkinoi) gripping Pentelic marble block
  beam(hookG, M.iron, V(0, 0.58, 0), V(-0.36, 0.22, 0), 0.026);
  beam(hookG, M.iron, V(0, 0.58, 0), V(0.36, 0.22, 0), 0.026);
  const ashlar = chamferBox(hookG, M.marble, 0.88, 0.54, 0.64, 0, 0.04, 0, 0.024);
  const falls = [-0.05, 0, 0.05].map((z) => beam(root, M.rope, V(0.25, 3.22, z), V(0.25, 1.85, z), 0.012));
  const haul = beam(root, M.rope, V(-0.16, 1.0, 0), V(0.25, 3.22, 0), 0.014);
  const op = worker(root, M, -0.6, 0, 1.0, Math.PI / 3, 0.58);
  ex(ashlar, 0, -0.4, 0.75); ex(topBlock, 0, 0.45, 0);
  const fLift = arrow(forces, V(0.25, 2.2, 0.45), V(0, 1, 0), 0.85, 0x22d3ee);
  const fComp = arrow(forces, V(-0.1, 2.2, 0.65), V(-0.2, -1, 0.22), 0.85, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.4, 5.2], target: [0.3, 1.6, 0] },
    update: ({ t, phase, p }) => {
      const lean = phase <= 1 ? 0 : phase === 2 ? ease(p) * 0.22 : 0.22;
      boom.rotation.z = -lean;
      const apex = V(-0.3 + 0.55 * Math.cos(lean) + 3.45 * Math.sin(lean), 3.45 * Math.cos(lean) - 0.55 * Math.sin(lean), 0);
      setBeam(guy1, V(-2.15, 0.34, -0.85), apex);
      setBeam(guy2, V(-2.15, 0.34, 0.85), apex);
      const liftY = phase === 0 ? 0.35 : phase === 1 ? lerp(0.35, 1.85, ease(p)) : phase === 2 ? 1.85 : lerp(1.85, 1.56, ease(p));
      hookG.position.set(apex.x, liftY, 0);
      falls.forEach((f, i) => setBeam(f, apex.clone().add(V(0, -0.22, (i - 1) * 0.045)), V(apex.x, liftY + 0.8, (i - 1) * 0.045)));
      setBeam(haul, V(-0.16, 1.0, 0), apex.clone().add(V(0, -0.22, 0)));
      drum.rotation.z = phase === 1 ? -t * 3.2 : 0;
      animatePull(op, phase === 1 ? t * 1.6 : 0, 4);
      fLift.visible = phase === 1 || phase === 2;
      fComp.visible = phase >= 1;
    },
  };
};

export const treadwheelCrane: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Heavy braced timber base & rising Roman/Gothic masonry wall
  box(root, M.woodDark, 2.4, 0.16, 2.2, -0.6, 0.08, 0);
  box(root, M.stone, 1.6, 2.15, 2.2, 2.0, 1.075, 0);
  // Central vertical mast + diagonal jib boom
  const craneG = group(root, -0.6, 0.16, 0);
  cyl(craneG, M.woodDark, 0.14, 0.16, 3.65, 0, 1.82, 0, 12);
  [-0.9, 0.9].forEach((z) => {
    timber(craneG, M.wood, V(0, 0, z), V(0, 1.45, 0), 0.1);
    timber(craneG, M.wood, V(-0.95, 0, 0), V(0, 1.45, 0), 0.1);
  });
  timber(craneG, M.wood, V(0, 1.75, 0), V(2.05, 3.65, 0), 0.13);
  timber(craneG, M.woodDark, V(0, 3.5, 0), V(2.05, 3.65, 0), 0.09);
  // Giant spoked wooden treadwheel (Magna Rota / Tympanum)
  const tw = wheel(craneG, M.woodLight, M.woodDark, 1.08, 0.56, 12, -0.45, 1.45, 0);
  const walker = worker(craneG, M, -0.45, 0.48, 0, Math.PI / 2, 0.44);
  // Winding cable + multi-sheave polyspastos pulley hoisting heavy beveled ashlar
  pulleyBlock(craneG, M, 3, 0.10, 2.05, 3.48, 0);
  const loadG = group(root, 1.45, 0.65, 0);
  pulleyBlock(loadG, M, 2, 0.10, 0, 0.62, 0);
  const stone = chamferBox(loadG, M.limestone, 0.96, 0.58, 0.70, 0, 0, 0, 0.025);
  const cTop = V(1.45, 3.78, 0);
  const ropes = [-0.05, 0, 0.05].map((z) => beam(root, M.rope, cTop.clone().setZ(z), V(1.45, 1.2, z), 0.013));
  const drumRope = beam(root, M.rope, V(-1.05, 1.61, 0), cTop, 0.016);
  ex(tw, -0.8, 0, 0.7); ex(stone, 0.6, 0, 0.5);
  const fTorque = arrow(forces, V(-1.55, 2.05, 0.45), V(0, -1, 0), 0.75, 0xffb347);
  const fHoist = arrow(forces, V(1.45, 2.45, 0.45), V(0, 1, 0), 0.95, 0x22d3ee);
  return {
    root, forces, explode,
    view: { pos: [4.8, 3.6, 5.4], target: [0.3, 1.85, 0] },
    update: ({ t, phase, p }) => {
      const spin = phase === 0 || phase === 1 || phase === 2;
      tw.rotation.z = spin ? -t * 1.15 : -2.4;
      animateWalk(walker, spin ? t * 1.3 : 0, 0.48, 5);
      const liftY = phase === 0 ? 0.45 : phase === 1 ? lerp(0.45, 1.45, ease(p)) : phase === 2 ? lerp(1.45, 2.65, ease(p)) : lerp(2.65, 2.43, ease(p));
      const swingX = phase === 3 ? lerp(1.45, 1.85, ease(p)) : 1.45;
      loadG.position.set(swingX, liftY, 0);
      const tip = V(swingX, 3.78, 0);
      ropes.forEach((r, i) => setBeam(r, tip.clone().setZ((i - 1) * 0.05), V(swingX, liftY + 0.6, (i - 1) * 0.05)));
      setBeam(drumRope, V(-1.05, 1.61, 0), tip);
      fTorque.visible = spin; fHoist.visible = phase >= 1;
    },
  };
};

export const archimedesScrew: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Lower flooded pit & upper aqueduct discharge launder
  box(root, M.stone, 1.8, 0.5, 1.6, -1.8, 0.25, 0);
  box(root, M.water, 1.65, 0.34, 1.45, -1.8, 0.34, 0);
  box(root, M.stone, 1.6, 1.65, 1.2, 1.95, 0.825, 0);
  box(root, M.water, 1.4, 0.14, 0.85, 1.95, 1.68, 0);
  // Tilted barrel assembly at 33 deg
  const tilt = group(root, 0, 1.08, 0);
  tilt.rotation.z = -0.58;
  const barrel = cyl(tilt, M.glass, 0.36, 0.36, 3.35, 0, 0, 0, 28, true);
  (barrel.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  // Iron hoops around barrel
  [-1.4, -0.7, 0, 0.7, 1.4].forEach((y) => {
    const h = torus(tilt, M.iron, 0.37, 0.02, 0, y, 0, Math.PI * 2, 8, 32);
    h.rotation.x = Math.PI / 2;
  });
  const rotor = group(tilt, 0, 0, 0);
  cyl(rotor, M.woodDark, 0.09, 0.09, 3.6, 0, 0, 0, 12);
  helix(rotor, M.bronze, 0.26, 3.1, 6, 0.07, 0, 0, 0);
  // Rising turquoise water pockets inside spiral
  const pockets = Array.from({ length: 12 }, () => sph(tilt, M.water, 0.085, 0, 0, 0, 12));
  const op = worker(root, M, 0.1, 0.05, 1.15, Math.PI, 0.56);
  ex(barrel, 0, 0.6, 0.75); ex(rotor, 0, 0.2, 0);
  const fFlow = arrow(forces, V(-0.9, 1.25, 0.55), V(0.84, 0.54, 0), 1.4, 0x22d3ee);
  return {
    root, forces, explode,
    view: { pos: [4.2, 3.0, 4.6], target: [0, 1.0, 0] },
    update: ({ t, phase }) => {
      const active = phase >= 1;
      rotor.rotation.y = active ? t * 4.2 : 0;
      pockets.forEach((pk, i) => {
        const u = ((i / 12) + (active ? t * 0.22 : 0)) % 1;
        const a = u * 6 * Math.PI * 2 + rotor.rotation.y;
        pk.position.set(Math.cos(a) * 0.22, u * 3.0 - 1.5, Math.sin(a) * 0.22);
        pk.visible = active;
      });
      animateWalk(op, active ? t : 0, 0.35, 4);
      fFlow.visible = active;
    },
  };
};

export const vaultCentering: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Masonry springer piers + putlog corbels
  box(root, M.stone, 0.85, 1.5, 1.2, -1.65, 0.75, 0);
  box(root, M.stone, 0.85, 1.5, 1.2, 1.65, 0.75, 0);
  // Double striking wedges on corbels
  const wedgeL = box(root, M.woodLight, 0.28, 0.12, 0.9, -1.12, 1.44, 0);
  const wedgeR = box(root, M.woodLight, 0.28, 0.12, 0.9, 1.12, 1.44, 0);
  // Triangulated timber centering arch (armatura)
  const cimbra = group(root, 0, 1.5, 0);
  const pts = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (1 - i / 10);
    return V(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0);
  });
  [-0.42, 0.42].forEach((z) => {
    pts.slice(0, -1).forEach((pt, i) => timber(cimbra, M.wood, pt.clone().setZ(z), pts[i + 1].clone().setZ(z), 0.065));
    timber(cimbra, M.woodDark, V(-1.18, 0, z), V(1.18, 0, z), 0.08);
    pts.forEach((pt, i) => { if (i > 0 && i < 10) timber(cimbra, M.woodLight, V(pt.x * 0.35, 0, z), pt.clone().setZ(z), 0.045); });
  });
  pts.forEach((pt) => timber(cimbra, M.wood, pt.clone().setZ(-0.48), pt.clone().setZ(0.48), 0.045));
  // 11 beveled stone voussoirs + sculpted keystone
  const n = 11;
  const vous: THREE.Mesh[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1 - (i + 0.5) / n);
    const isKey = i === 5;
    const v = chamferBox(root, isKey ? M.gold : M.limestone, 0.36, isKey ? 0.46 : 0.35, 1.04, Math.cos(a) * 1.42, 1.5 + Math.sin(a) * 1.42, 0, 0.018);
    v.rotation.z = a - Math.PI / 2;
    v.userData.home = v.position.clone();
    vous.push(v);
    ex(v, Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0);
  }
  worker(root, M, -2.25, 0, 0.75, Math.PI / 3, 0.56);
  const thrustArc = torus(forces, M.compression, 1.42, 0.032, 0, 1.5, 0.56, Math.PI, 8, 48);
  ex(cimbra, 0, -0.5, 1.1);
  return {
    root, forces, explode,
    view: { pos: [4.2, 3.0, 4.8], target: [0, 1.65, 0] },
    update: ({ phase, p }) => {
      cimbra.scale.setScalar(phase === 0 ? Math.max(0.05, ease(p)) : 1);
      const order = [0, 10, 1, 9, 2, 8, 3, 7, 4, 6, 5];
      const shown = phase === 0 ? 0 : phase === 1 ? Math.floor(ease(p) * 10) : 11;
      vous.forEach((v, i) => {
        const idx = order.indexOf(i);
        v.visible = idx < shown;
        const home = v.userData.home as THREE.Vector3;
        const keyDrop = phase === 2 && i === 5 ? (1 - ease(p)) * 0.85 : 0;
        v.position.set(home.x, home.y + keyDrop, home.z);
      });
      const strike = phase === 3 ? ease(p) : 0;
      wedgeL.position.x = -1.12 - strike * 0.25;
      wedgeR.position.x = 1.12 + strike * 0.25;
      cimbra.position.y = 1.5 - strike * 0.28;
      cimbra.position.z = strike * 0.75;
      thrustArc.visible = phase >= 2;
    },
  };
};

export const fontanaCastello: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Vatican pedestal with 4 bronze lions
  box(root, M.marble, 1.2, 0.55, 1.2, 0, 0.275, 0);
  [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].forEach(([x, z]) => box(root, M.bronze, 0.2, 0.14, 0.2, x, 0.62, z));
  // Braced timber Castello lifting tower
  const castello = group(root, 0, 0, 0);
  const cols: [number, number][] = [[-0.95, -0.95], [0.95, -0.95], [0.95, 0.95], [-0.95, 0.95]];
  cols.forEach(([x, z]) => timber(castello, M.woodDark, V(x, 0, z), V(x, 4.05, z), 0.12));
  [1.2, 2.5, 3.85].forEach((y) => {
    cols.forEach(([x, z], i) => {
      const [nx, nz] = cols[(i + 1) % 4];
      timber(castello, M.wood, V(x, y, z), V(nx, y, nz), 0.08);
      if (y < 3.8) timber(castello, M.woodLight, V(x, y - 1.2, z), V(nx, y, nz), 0.055);
    });
  });
  // Vatican red granite obelisk (tilts upright inside Castello)
  const obelisk = group(root, 0, 0.95, 0);
  cyl(obelisk, M.granite, 0.16, 0.28, 2.75, 0, 1.38, 0, 4).rotation.y = Math.PI / 4;
  cone(obelisk, M.granite, 0.22, 0.38, 0, 2.94, 0, 4).rotation.y = Math.PI / 4;
  // Iron banding & wooden protective casing
  [0.5, 1.4, 2.2].forEach((y) => box(obelisk, M.iron, 0.54, 0.08, 0.54, 0, y, 0));
  // 8 radial capstan winches (Argani) + converging cables
  const capstans: THREE.Group[] = [];
  const cables: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const cx = Math.cos(a) * 2.55; const cz = Math.sin(a) * 2.55;
    const cg = group(root, cx, 0, cz);
    cyl(cg, M.woodLight, 0.14, 0.16, 0.68, 0, 0.34, 0, 12);
    timber(cg, M.woodDark, V(-0.42, 0.58, 0), V(0.42, 0.58, 0), 0.045);
    capstans.push(cg);
    cables.push(beam(root, M.rope, V(cx, 0.45, cz), V(Math.cos(a) * 0.9, 3.85, Math.sin(a) * 0.9), 0.015));
  }
  ex(castello, 0, 0.5, 0); ex(obelisk, 0, 1.2, 0);
  const fUp = arrow(forces, V(0, 4.25, 0), V(0, 1, 0), 0.85, 0x22d3ee);
  return {
    root, forces, explode,
    view: { pos: [5.6, 4.2, 5.8], target: [0, 1.9, 0] },
    update: ({ t, phase, p }) => {
      const tilt = phase === 0 ? 1.15 : phase === 1 ? 1.15 : phase === 2 ? lerp(1.15, 0, ease(p)) : 0;
      obelisk.rotation.z = tilt;
      obelisk.position.y = phase === 3 ? lerp(0.95, 0.7, ease(p)) : 0.95;
      capstans.forEach((c) => {
        c.visible = phase >= 1;
        c.rotation.y = phase === 2 ? t * 2.4 : 0;
      });
      cables.forEach((c) => { c.visible = phase >= 1; });
      fUp.visible = phase >= 2;
    },
  };
};

export const leupoldScrewPulley: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Braced heavy Baroque tripod
  const legs = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
  legs.forEach((a) => timber(root, M.woodDark, V(Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45), V(0, 3.15, 0), 0.12));
  // Heavy bronze nut collar & threaded jackscrew
  cyl(root, M.bronze, 0.24, 0.24, 0.28, 0, 2.88, 0, 20);
  const leverG = group(root, 0, 2.88, 0);
  cyl(leverG, M.woodLight, 0.04, 0.04, 1.9, 0, 0, 0, 10).rotation.z = Math.PI / 2;
  const screwG = group(root, 0, 1.75, 0);
  cyl(screwG, M.iron, 0.08, 0.08, 2.2, 0, 0.45, 0, 16);
  helix(screwG, M.gold, 0.105, 1.95, 14, 0.022, 0.45, 0, 0);
  // Wait: helix centers on y, fix y=0.45 cleanly
  screwG.children[1].position.set(0, 0.45, 0);
  // Forged chains + marble pedestal lifted smoothly
  const hookY = -0.68;
  beam(screwG, M.iron, V(0, hookY, 0), V(-0.4, hookY - 0.55, 0), 0.024);
  beam(screwG, M.iron, V(0, hookY, 0), V(0.4, hookY - 0.55, 0), 0.024);
  const load = box(screwG, M.marble, 0.92, 0.62, 0.72, 0, hookY - 0.82, 0);
  ex(load, 0, -0.5, 0.8); ex(leverG, 0, 0.45, 0);
  const fUp = arrow(forces, V(0.42, 1.7, 0), V(0, 1, 0), 0.95, 0x22d3ee);
  const fRot = arrow(forces, V(0.85, 2.95, 0.25), V(0, 0, 1), 0.65, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [4.2, 3.2, 4.6], target: [0, 1.55, 0] },
    update: ({ t, phase, p }) => {
      const lift = phase <= 1 ? 0 : phase === 2 ? ease(p) * 0.95 : 0.95;
      leverG.rotation.y = phase === 2 ? t * 3.0 : 0;
      screwG.position.y = 1.75 + lift;
      fUp.visible = fRot.visible = phase >= 2;
    },
  };
};

export const eiffelClimbingCrane: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Inclined riveted wrought-iron Eiffel Tower leg
  const legG = group(root, -0.6, 0, 0);
  legG.rotation.z = -0.26;
  const corners: [number, number][] = [[-0.55, -0.55], [0.55, -0.55], [0.55, 0.55], [-0.55, 0.55]];
  corners.forEach(([x, z]) => timber(legG, M.iron, V(x, 0, z), V(x * 0.72, 4.2, z * 0.72), 0.09));
  for (let b = 0; b < 5; b++) {
    const y0 = b * 0.8; const y1 = (b + 1) * 0.8;
    const s0 = lerp(1, 0.72, b / 5); const s1 = lerp(1, 0.72, (b + 1) / 5);
    corners.forEach(([x, z], i) => {
      const [nx, nz] = corners[(i + 1) % 4];
      beam(legG, M.iron, V(x * s0, y0, z * s0), V(nx * s1, y1, nz * s1), 0.032);
      beam(legG, M.iron, V(nx * s0, y0, nz * s0), V(x * s1, y1, z * s1), 0.032);
    });
  }
  // Climbing steam lattice crane riding the elevator rails
  const climber = group(legG, 0, 1.2, 0);
  box(climber, M.steel, 0.95, 0.35, 0.95, 0, 0, 0);
  cyl(climber, M.iron, 0.14, 0.16, 0.7, -0.3, 0.45, 0, 12); // steam boiler
  const jib = group(climber, 0.1, 0.35, 0);
  timber(jib, M.robot, V(0, 0, 0), V(1.75, 1.25, 0), 0.08);
  timber(jib, M.robot, V(-0.35, 0.55, 0), V(1.75, 1.25, 0), 0.05);
  const cable = beam(jib, M.iron, V(1.75, 1.25, 0), V(1.75, 0.1, 0), 0.014);
  const girder = box(jib, M.bronze, 1.05, 0.24, 0.24, 1.75, -0.02, 0);
  ex(climber, 0.6, 0.4, 0.6); ex(girder, 0.8, 0, 0);
  const fClimb = arrow(forces, V(0.3, 2.2, 0.85), V(0.26, 0.96, 0), 1.0, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [5.0, 3.6, 5.4], target: [0.3, 2.0, 0] },
    update: ({ t, phase, p }) => {
      const climbY = phase === 3 ? lerp(1.6, 2.85, ease(p)) : 1.6;
      climber.position.y = climbY;
      jib.rotation.y = phase === 1 ? Math.sin(p * Math.PI) * 0.55 : phase === 2 ? 0.15 : 0;
      const drop = phase === 1 ? lerp(1.4, 0.25, ease(p)) : 0.25;
      setBeam(cable, V(1.75, 1.25, 0), V(1.75, 1.25 - drop, 0));
      girder.position.y = 1.25 - drop - 0.12;
      void t;
      fClimb.visible = phase >= 1;
    },
  };
};

export const hydraulicCaisson: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Translucent river water + bedrock seabed
  box(root, M.stoneDark, 5.4, 0.45, 3.4, 0, 0.225, 0);
  box(root, M.water, 5.4, 1.45, 3.4, 0, 1.18, 0);
  // Pneumatic bridge caisson cutaway
  const caisson = group(root, -0.35, 0.95, 0);
  box(caisson, M.iron, 2.35, 0.72, 1.65, 0, 0.36, 0).material = M.glass;
  box(caisson, M.iron, 2.42, 0.14, 1.72, 0, 0.74, 0); // working deck roof
  // Masonry bridge pier rising above river level
  const pier = box(caisson, M.stone, 2.15, 1.45, 1.45, 0, 1.52, 0);
  // Pressurized air supply shaft + air bubbles
  cyl(caisson, M.steel, 0.16, 0.16, 2.25, 0, 1.85, 0, 14);
  const airFill = box(caisson, M.concrete, 2.22, 0.64, 1.52, 0, 0.34, 0);
  const bubbles = pointCloud(caisson, 60, '#bae6fd', 0.04, () => V((Math.random() - 0.5) * 2.0, 0.1 + Math.random() * 0.55, (Math.random() - 0.5) * 1.3));
  // Hydraulic leveling jacks
  const jacks = [-0.85, 0.85].map((x) => cyl(caisson, M.robot, 0.12, 0.14, 0.42, x, 2.35, 0, 12));
  ex(pier, 0, 0.95, 0);
  const fAir = arrow(forces, V(-0.35, 1.15, 1.05), V(0, -1, 0), 0.65, 0x22d3ee);
  const fHydro = arrow(forces, V(1.35, 1.15, 0.9), V(-1, 0, 0), 0.75, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [4.8, 3.2, 5.0], target: [0, 1.5, 0] },
    update: ({ t, phase, p }) => {
      const sink = phase === 0 ? lerp(1.1, 0.48, ease(p)) : 0.48;
      caisson.position.y = sink;
      bubbles.visible = phase === 1;
      bubbles.position.y = Math.sin(t * 4) * 0.04;
      airFill.visible = phase >= 2;
      airFill.scale.y = phase === 2 ? Math.max(0.05, ease(p)) : 1;
      jacks.forEach((j) => { j.scale.y = phase === 3 ? 1 + ease(p) * 0.65 : 1; });
      fAir.visible = phase === 1; fHydro.visible = phase <= 1;
    },
  };
};

export const towerCraneSlipform: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Rising reinforced concrete skyscraper core + hydraulic slipform collar
  const core = box(root, M.concrete, 1.35, 2.35, 1.35, 0.95, 1.175, 0);
  const collar = group(root, 0.95, 0.85, 0);
  box(collar, M.robot, 1.52, 0.34, 1.52, 0, 0, 0);
  // Electric slewing tower crane
  const mast = group(root, -1.2, 0, 0);
  const corners: [number, number][] = [[-0.22, -0.22], [0.22, -0.22], [0.22, 0.22], [-0.22, 0.22]];
  corners.forEach(([x, z]) => timber(mast, M.robot, V(x, 0, z), V(x, 3.7, z), 0.045));
  for (let i = 0; i < 8; i++) {
    const y = i * 0.45;
    beam(mast, M.robot, V(-0.22, y, 0.22), V(0.22, y + 0.45, 0.22), 0.02);
    beam(mast, M.robot, V(0.22, y, -0.22), V(-0.22, y + 0.45, -0.22), 0.02);
  }
  const slew = group(mast, 0, 3.68, 0);
  chamferBox(slew, M.robot, 4.35, 0.24, 0.28, 0.85, 0, 0, 0.015); // jib + counterjib
  // Glazed operator cab beside slew ring + stacked concrete ballast slabs
  chamferBox(slew, M.steel, 0.42, 0.48, 0.38, 0.16, -0.26, 0.34, 0.016);
  box(slew, M.glass, 0.36, 0.30, 0.32, 0.22, -0.24, 0.38);
  chamferBox(slew, M.concrete, 0.78, 0.38, 0.48, -1.08, 0.18, 0, 0.02); // concrete counterweights
  rivetRow(slew, M.iron, 4, 0.56, 0.02, -1.08, 0.38, 0, 'x');
  beam(slew, M.steel, V(0, 0.62, 0), V(2.75, 0.1, 0), 0.02);
  beam(slew, M.steel, V(0, 0.62, 0), V(-1.18, 0.14, 0), 0.02);
  cyl(slew, M.robot, 0.08, 0.18, 0.66, 0, 0.34, 0, 4);
  worker(root, M, -0.25, 0, 1.15, Math.PI * 0.8, 0.56, 'clothDark', 'I.8');
  const trolley = group(slew, 2.05, -0.14, 0);
  box(trolley, M.steel, 0.28, 0.12, 0.28, 0, 0, 0);
  const cable = beam(trolley, M.iron, V(0, 0, 0), V(0, -1.45, 0), 0.012);
  const bucket = cyl(trolley, M.steel, 0.22, 0.1, 0.44, 0, -1.65, 0, 14);
  ex(collar, 0, 0.9, 0.7); ex(slew, 0, 0.65, 0);
  const fBal = arrow(forces, V(-2.2, 3.9, 0), V(0, -1, 0), 0.7, 0x22d3ee);
  const fLoad = arrow(forces, V(0.95, 3.3, 0), V(0, -1, 0), 0.7, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [5.4, 4.0, 5.8], target: [0.1, 2.0, 0] },
    update: ({ t, phase, p }) => {
      slew.rotation.y = phase === 0 ? Math.sin(t * 0.9) * 0.45 : phase === 3 ? lerp(0, 0.4, ease(p)) : 0;
      trolley.position.x = phase === 0 ? 1.65 + Math.sin(t * 1.4) * 0.55 : 2.15;
      const coreH = phase === 0 ? 0.9 : phase === 1 ? 1.15 : phase === 2 ? lerp(1.15, 2.45, ease(p)) : 2.45;
      core.scale.y = coreH / 2.35;
      core.position.y = coreH / 2;
      collar.position.y = coreH - 0.12;
      const drop = Math.max(0.45, 3.55 - coreH - 0.45);
      setBeam(cable, V(0, 0, 0), V(0, -drop, 0));
      bucket.position.y = -drop - 0.22;
      fBal.visible = fLoad.visible = true;
    },
  };
};

export const roboticArmClimber: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Digital assembly plinth + 6-axis robot + modern hi-vis safety engineer
  chamferBox(root, M.iron, 4.45, 0.14, 3.05, 0, 0.07, 0, 0.02);
  worker(root, M, -2.0, 0.14, 1.15, Math.PI / 3, 0.58, 'clothDark', 'I.9');
  const pedestal = cyl(root, M.rubber, 0.42, 0.48, 0.36, -0.95, 0.32, 0, 24);
  // 6-axis articulated industrial robotic arm
  const j1 = group(root, -0.95, 0.52, 0);
  cyl(j1, M.robot, 0.3, 0.34, 0.38, 0, 0.18, 0, 20);
  const j2 = group(j1, 0, 0.36, 0);
  box(j2, M.robot, 0.24, 1.38, 0.24, 0, 0.68, 0);
  cyl(j2, M.rubber, 0.22, 0.22, 0.34, 0, 0, 0, 16).rotation.x = Math.PI / 2;
  const j3 = group(j2, 0, 1.35, 0);
  cyl(j3, M.rubber, 0.18, 0.18, 0.3, 0, 0, 0, 16).rotation.x = Math.PI / 2;
  box(j3, M.steel, 1.28, 0.18, 0.18, 0.64, 0, 0);
  const wrist = group(j3, 1.28, 0, 0);
  sph(wrist, M.gold, 0.12, 0, 0, 0, 14);
  const gripper = box(wrist, M.rubber, 0.26, 0.1, 0.26, 0.16, -0.06, 0);
  const heldMod = box(wrist, M.clt, 0.56, 0.14, 0.36, 0.16, -0.18, 0);
  const laser = beam(wrist, M.laser, V(0.16, -0.12, 0), V(0.16, -1.0, 0), 0.01);
  // Assembled parametric wall array
  const modules: THREE.Mesh[] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const m = box(root, M.clt, 0.54, 0.14, 0.34, 0.72 + col * 0.58 + (row % 2) * 0.12, 0.22 + row * 0.155, (row - 1.5) * 0.08);
      m.rotation.y = (row - 1.5) * 0.09;
      modules.push(m);
    }
  }
  ex(j3, 0.5, 0.6, 0);
  const fPath = arrow(forces, V(0.25, 1.85, 0.5), V(1, -0.45, 0), 0.9, 0x22d3ee);
  void pedestal; void gripper;
  return {
    root, forces, explode,
    view: { pos: [4.2, 3.0, 4.6], target: [0.25, 1.0, 0] },
    update: ({ t, phase, p }) => {
      const cyc = Math.sin(t * 1.6);
      j1.rotation.y = phase === 0 ? 0.25 : phase === 1 ? lerp(-0.4, 0.35, ease(p)) : 0.15 + cyc * 0.28;
      j2.rotation.z = phase === 1 ? lerp(0.2, -0.35, ease(p)) : -0.22 + cyc * 0.14;
      j3.rotation.z = phase === 1 ? lerp(-0.4, 0.22, ease(p)) : 0.12 - cyc * 0.12;
      heldMod.visible = phase === 1 || phase === 2;
      laser.visible = phase === 2 || phase === 3;
      const shown = phase === 0 ? 3 : phase === 1 ? 6 : phase === 2 ? 9 : 9 + Math.ceil(ease(p) * 3);
      modules.forEach((m, i) => { m.visible = i < shown; });
      fPath.visible = phase >= 1;
    },
  };
};

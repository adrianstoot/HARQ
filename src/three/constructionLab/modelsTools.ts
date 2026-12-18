import * as THREE from 'three';
import {
  animatePull, animateStrike, animateWalk, arrow, beam, box, chamferBox, cone, cyl, ease, extrude,
  group, iBeam, lerp, pointCloud, rivetRow, setBeam, sparkBurst, sph, timber, torus, V, win, worker,
  type Mats,
} from './kit';
import { makeModel, type LabBuilder } from './types';

/* ═══════════════════ HAND TOOLS & DIGITAL INSTRUMENTS (15 REALISTIC PBR MODELS) ═══════════════════ */

export const doleritePounder: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Stepped Aswan rose-granite quarry outcrop with realistic beveled ledges
  chamferBox(root, M.granite, 5.4, 0.48, 3.3, 0, 0.24, 0, 0.05);
  chamferBox(root, M.granite, 4.9, 0.22, 1.0, 0, 0.56, -1.05, 0.04);
  chamferBox(root, M.granite, 4.9, 0.22, 0.9, 0, 0.56, 1.15, 0.04);

  // Unfinished royal obelisk shaft emerging from bedrock (tapered pyramidion tip!)
  const obeliskG = group(root, 0, 0.80, 0.05);
  chamferBox(obeliskG, M.granite, 3.2, 0.56, 0.72, -0.25, 0, 0, 0.035);
  const tip = cone(obeliskG, M.granite, 0.48, 0.65, 1.65, 0, 0, 4);
  tip.rotation.set(Math.PI / 4, 0, -Math.PI / 2);

  // Deep pounding trenches with concave scoop pockets & chalk layout cords
  const trenchL = chamferBox(root, M.stoneDark, 4.0, 0.04, 0.38, 0, 0.50, 0.62, 0.01);
  const trenchR = chamferBox(root, M.stoneDark, 4.0, 0.04, 0.38, 0, 0.50, -0.52, 0.01);
  const layout1 = beam(root, M.accent, V(-1.9, 1.11, 0.40), V(1.9, 1.11, 0.40), 0.01);
  const layout2 = beam(root, M.accent, V(-1.9, 1.11, -0.30), V(1.9, 1.11, -0.30), 0.01);

  // Wooden stakes + quarry tool basket
  [-1.9, 1.9].forEach((sx) => {
    cyl(root, M.woodDark, 0.03, 0.025, 0.42, sx, 0.92, 0.40, 8);
    cyl(root, M.woodDark, 0.03, 0.025, 0.42, sx, 0.92, -0.30, 8);
  });

  // 3 Egyptian quarrymen (dressed in shendyt kilt, usekh collar & linen headcloth via M.era = 'I.1')
  const crew = [-1.15, 0, 1.15].map((x) => worker(root, M, x, 0.67, 1.18, Math.PI, 0.54));
  const balls = crew.map((w) => sph(root, M.stoneDark, 0.135, w.g.position.x, 1.38, 0.65, 18));

  // Thermal-shock fire embers in rear trench + cedar prying levers with fulcrum stones
  const fire = group(root, 0, 0.56, -0.52);
  for (let i = 0; i < 6; i++) {
    chamferBox(fire, M.woodDark, 0.48, 0.06, 0.08, -1.4 + i * 0.56, 0.02, 0, 0.01).rotation.y = (i % 2 ? 0.3 : -0.3);
    sph(fire, M.glowFire, 0.12, -1.4 + i * 0.56, 0.09, 0, 10).scale.set(1.3, 0.7, 0.9);
  }
  chamferBox(root, M.stoneDark, 0.34, 0.24, 0.34, 1.55, 0.62, -0.82, 0.03);
  const lever = timber(root, M.woodDark, V(2.15, 0.72, -1.28), V(1.05, 0.66, -0.18), 0.085);
  const dust = sparkBurst(root, 75, '#e8d5b8', 0.038, 0.85, 2.2);

  ex(obeliskG, 0, 0.95, 0);
  const fImpact = arrow(forces, V(0, 1.85, 0.65), V(0, -1, 0), 0.75, 0xffb347);
  const fLever = arrow(forces, V(1.65, 0.55, -0.95), V(0, 1, 0), 0.68, 0x22d3ee);

  return {
    root, forces, explode,
    view: { pos: [4.7, 3.3, 5.1], target: [0, 0.82, 0.1] },
    update: ({ t, phase, p }) => {
      layout1.visible = layout2.visible = phase <= 1;
      const depth = phase === 0 ? 0.04 : phase === 1 ? lerp(0.04, 0.42, ease(p)) : 0.42;
      trenchL.scale.y = trenchR.scale.y = depth / 0.04;
      trenchL.position.y = trenchR.position.y = 0.50 + depth * 0.35;

      crew.forEach((w, i) => {
        const k = (t * 1.65 + i * 0.33) % 1;
        if (phase === 1) {
          animateStrike(w, k);
          balls[i].position.y = 0.78 + Math.abs(Math.sin(k * Math.PI)) * 0.82;
        } else {
          w.armL.rotation.x = w.armR.rotation.x = -0.38;
          balls[i].position.y = 0.78;
        }
      });
      dust.update(t, V(Math.sin(t * 2.5) * 1.1, 0.76, 0.62), phase === 1);
      fire.visible = phase === 2;
      fire.children.forEach((c, idx) => {
        if (idx % 2 === 1) c.scale.y = 0.6 + Math.sin(t * 16 + idx) * 0.25;
      });
      const lift = phase === 3 ? ease(p) * 0.28 : 0;
      obeliskG.position.y = 0.80 + lift;
      obeliskG.rotation.z = phase === 3 ? -ease(p) * 0.045 : 0;
      setBeam(lever, V(2.15, 0.72 + lift * 2.1, -1.28), V(1.05, 0.66 - lift * 0.35, -0.18));
      fImpact.visible = phase === 1;
      fLever.visible = phase === 3;
    },
  };
};

export const bronzeChisel: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Heavy mortised timber banker workbench
  chamferBox(root, M.woodDark, 2.5, 0.14, 1.55, 0, 0.62, 0, 0.02);
  [[-1.08, -0.62], [1.08, -0.62], [-1.08, 0.62], [1.08, 0.62]].forEach(([lx, lz]) => {
    chamferBox(root, M.wood, 0.13, 0.62, 0.13, lx, 0.31, lz, 0.015);
  });
  timber(root, M.woodDark, V(-1.08, 0.22, -0.62), V(1.08, 0.22, -0.62), 0.07);
  timber(root, M.woodDark, V(-1.08, 0.22, 0.62), V(1.08, 0.22, 0.62), 0.07);

  // Dressed Tura limestone ashlar block + rough central quarry boss being removed
  const block = chamferBox(root, M.limestone, 1.85, 0.82, 1.12, 0, 1.10, 0, 0.025);
  const boss = chamferBox(root, M.stone, 1.38, 0.20, 0.76, 0, 1.58, 0, 0.03);
  const margin = box(root, M.accent, 1.86, 0.014, 1.13, 0, 1.515, 0);

  // Forged ribbed bronze chisel (octagonal shank + flared bevel blade + mushroomed butt)
  const chisel = group(root, 0.25, 1.82, 0.12);
  const shank = cyl(chisel, M.bronze, 0.032, 0.036, 0.62, 0, 0.32, 0, 8);
  cyl(chisel, M.bronze, 0.046, 0.034, 0.06, 0, 0.64, 0, 8);
  const blade = cone(chisel, M.gold, 0.056, 0.14, 0, -0.04, 0, 4);
  blade.rotation.y = Math.PI / 4;
  blade.scale.set(1.4, 1, 0.45);
  chisel.rotation.z = 0.68;

  // Turned hardwood mason's mallet with sculpted cylindrical club head
  const mallet = group(root, 0.68, 2.26, 0.12);
  const mHead = cyl(mallet, M.woodLight, 0.115, 0.145, 0.34, 0, 0, 0, 20);
  mHead.rotation.z = Math.PI / 2;
  torus(mallet, M.bronze, 0.132, 0.012, -0.10, 0, 0, Math.PI * 2, 8, 24).rotation.y = Math.PI / 2;
  cyl(mallet, M.woodDark, 0.026, 0.032, 0.56, 0, -0.30, 0, 12);

  // Red-ochre testing straightedge & spare bronze chisels on bench
  const ruler = chamferBox(root, M.woodLight, 2.05, 0.045, 0.085, 0, 1.54, 0.85, 0.006);
  const ochre = box(root, M.compression, 1.84, 0.008, 0.07, 0, 1.515, 0);
  const chips = sparkBurst(root, 55, '#f4ebd4', 0.032, 0.9, 2.6);
  const mason = worker(root, M, 1.38, 0, 0.42, -Math.PI / 2.2, 0.62);

  ex(boss, 0, 0.65, 0); ex(block, 0, 0.25, 0);
  const fAxis = arrow(forces, V(0.88, 2.52, 0.12), V(-0.62, -0.78, 0), 0.72, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [3.2, 2.8, 3.8], target: [0.1, 1.25, 0] },
    update: ({ t, phase, p }) => {
      margin.visible = phase === 0;
      const k = (t * 2.2) % 1;
      const strike = Math.pow(Math.sin(k * Math.PI), 4);
      mallet.rotation.z = phase >= 1 && phase <= 2 ? -0.92 + strike * 1.12 : -0.35;
      mallet.position.y = 2.26 - (phase >= 1 && phase <= 2 ? strike * 0.16 : 0);
      const cx = phase === 1 ? lerp(0.55, -0.55, (t * 0.28) % 1) : 0.25;
      chisel.position.x = cx;
      const bossH = phase === 0 ? 0.20 : phase === 1 ? lerp(0.20, 0.025, ease(p)) : 0.02;
      boss.scale.y = bossH / 0.20;
      boss.position.y = 1.50 + bossH / 2;
      shank.material = phase === 2 && Math.sin(t * 12) > 0 ? M.glowHot : M.bronze;
      chips.update(t, V(cx - 0.15, 1.56, 0.12), phase === 1);
      ruler.position.z = phase === 3 ? lerp(0.85, -0.85, ease(p)) : 0.85;
      ruler.visible = phase === 3;
      ochre.visible = phase === 3;
      ochre.scale.z = phase === 3 ? Math.max(0.05, ease(p)) : 0.05;
      animateStrike(mason, phase >= 1 && phase <= 2 ? k : 0.78);
      fAxis.visible = phase === 1 || phase === 2;
    },
  };
};

export const tubularDrill: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Dressed granite sarcophagus block on timber skids
  chamferBox(root, M.woodDark, 2.7, 0.12, 0.24, 0, 0.06, 0.65, 0.015);
  chamferBox(root, M.woodDark, 2.7, 0.12, 0.24, 0, 0.06, -0.65, 0.015);
  chamferBox(root, M.granite, 2.45, 0.96, 1.75, 0, 0.60, 0, 0.03);

  // Copper tubular core drill with twin carved stone flyweights & wooden spindle
  const tubeG = group(root, 0, 1.08, 0);
  const tube = cyl(tubeG, M.copper, 0.32, 0.32, 1.08, 0, 0.54, 0, 44, true);
  (tube.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  torus(tubeG, M.copper, 0.32, 0.016, 0, 1.08, 0, Math.PI * 2, 8, 40).rotation.x = Math.PI / 2;
  cyl(tubeG, M.woodDark, 0.055, 0.065, 1.05, 0, 1.52, 0, 14);
  // Twin lashed granite balance weights
  sph(tubeG, M.stoneDark, 0.22, -0.34, 1.88, 0, 16);
  sph(tubeG, M.stoneDark, 0.22, 0.34, 1.88, 0, 16);
  timber(tubeG, M.woodLight, V(-0.38, 1.92, 0), V(0.38, 1.92, 0), 0.055);

  // Curved wooden bow-drill & braided bowstring
  const bow = group(root, 0, 1.92, 0);
  const bowStick = torus(bow, M.wood, 1.05, 0.036, 0, 0, 0.62, Math.PI * 0.52, 10, 28);
  bowStick.rotation.set(Math.PI / 2, 0, Math.PI * 0.74);
  beam(bow, M.rope, V(-0.72, 0, 0.32), V(0, 0, 0.065), 0.012);
  beam(bow, M.rope, V(0.72, 0, 0.32), V(0, 0, 0.065), 0.012);

  // Extracted cylindrical granite core with helical striations
  const core = cyl(root, M.granite, 0.285, 0.285, 0.74, 0, 0.72, 0, 36);
  const groove = torus(root, M.stoneDark, 0.32, 0.034, 0, 1.085, 0, Math.PI * 2, 8, 48);
  groove.rotation.x = Math.PI / 2;
  const sandSlurry = sparkBurst(root, 85, '#f2dfba', 0.028, 0.55, 2.2);
  const driller = worker(root, M, 1.48, 0, 0.22, -Math.PI / 2, 0.62);

  ex(tubeG, 0, 1.4, 0); ex(core, 0, 0.0, 1.55);
  const fDown = arrow(forces, V(0.58, 2.65, 0), V(0, -1, 0), 0.8, 0xef4444);
  const fRot = arrow(forces, V(0.45, 1.38, 0.45), V(-1, 0, 1), 0.55, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [3.4, 3.0, 3.8], target: [0, 1.15, 0] },
    update: ({ t, phase, p }) => {
      const depth = phase <= 1 ? (phase === 1 ? ease(p) * 0.35 : 0) : phase === 2 ? 0.35 + ease(p) * 0.4 : 0.75;
      const spinning = phase === 1 || phase === 2;
      tubeG.position.y = 1.08 - depth;
      tubeG.rotation.y = spinning ? Math.sin(t * 8) * 1.35 : 0;
      bow.position.y = 1.92 - depth + 0.15;
      bow.position.x = spinning ? Math.sin(t * 8) * 0.42 : 0;
      sandSlurry.update(t, V(0, 1.09, 0), spinning);
      groove.visible = phase >= 1;
      core.visible = phase === 3;
      core.position.y = phase === 3 ? 0.72 + ease(p) * 0.92 : 0.72;
      tubeG.visible = phase !== 3 || p < 0.25;
      animatePull(driller, spinning ? t * 2.2 : 0, 4);
      fDown.visible = spinning; fRot.visible = spinning;
    },
  };
};

export const carpenterAdze: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Heavy braced carpenter trestles
  [-1.15, 1.15].forEach((x) => {
    chamferBox(root, M.woodDark, 0.16, 0.14, 0.92, x, 0.74, 0, 0.012);
    timber(root, M.woodDark, V(x - 0.18, 0, 0.42), V(x, 0.74, 0.28), 0.075);
    timber(root, M.woodDark, V(x + 0.18, 0, 0.42), V(x, 0.74, 0.28), 0.075);
    timber(root, M.woodDark, V(x - 0.18, 0, -0.42), V(x, 0.74, -0.28), 0.075);
    timber(root, M.woodDark, V(x + 0.18, 0, -0.42), V(x, 0.74, -0.28), 0.075);
  });
  // Cedar of Lebanon timber beam with rough bark layer & red chalk layout line
  chamferBox(root, M.wood, 3.25, 0.36, 0.44, 0, 0.98, 0, 0.02);
  const sap = chamferBox(root, M.woodLight, 3.25, 0.09, 0.46, 0, 1.19, 0, 0.015);
  const chalk = box(root, M.compression, 3.26, 0.008, 0.014, 0, 1.24, 0.14);

  // Authentic Egyptian Hatshepsut curved wooden adze with leather lashing & forged bronze blade
  const adze = group(root, 0.4, 1.48, 0.5);
  timber(adze, M.woodDark, V(0, 0, 0), V(0.06, 0.68, 0), 0.052);
  timber(adze, M.woodDark, V(0, 0, 0), V(-0.22, -0.10, 0), 0.056);
  // Leather rawhide cross-lashing bands
  for (let i = 0; i < 4; i++) {
    torus(adze, M.rope, 0.052, 0.012, -0.05 - i * 0.03, -0.02 - i * 0.015, 0, Math.PI * 2, 6, 16);
  }
  chamferBox(adze, M.bronze, 0.22, 0.024, 0.13, -0.28, -0.13, 0, 0.006);

  // Bronze pull-saw with toothed spine & carved grip
  const saw = group(root, -0.4, 1.38, 0);
  chamferBox(saw, M.copper, 0.96, 0.14, 0.014, 0, 0, 0, 0.003);
  chamferBox(saw, M.woodDark, 0.20, 0.09, 0.055, 0.56, 0.02, 0, 0.01);

  const tenon = chamferBox(root, M.woodLight, 0.95, 0.36, 0.44, 2.25, 0.98, 0, 0.018);
  const mortise = box(root, M.woodDark, 0.22, 0.18, 0.22, 1.55, 0.98, 0);
  const shavings = sparkBurst(root, 65, '#f0ce93', 0.036, 0.95, 2.4);
  const carpenter = worker(root, M, 0.5, 0, 1.08, Math.PI, 0.62);

  ex(sap, 0, 0.62, 0); ex(tenon, 0.85, 0, 0);
  const fArc = arrow(forces, V(0.2, 1.68, 0.5), V(-1, -0.6, 0), 0.62, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [3.2, 2.6, 4.1], target: [0.2, 1.05, 0] },
    update: ({ t, phase, p }) => {
      chalk.visible = phase === 0;
      const k = (t * 1.8) % 1;
      adze.visible = phase === 1;
      adze.rotation.z = phase === 1 ? -0.8 + Math.sin(k * Math.PI * 2) * 0.78 : 0;
      const ax = phase === 1 ? lerp(1.2, -1.2, p) : 0.4;
      adze.position.x = ax;
      sap.scale.x = phase === 1 ? Math.max(0.01, 1 - ease(p)) : phase > 1 ? 0.001 : 1;
      sap.position.x = phase === 1 ? -1.6 * ease(p) : 0;
      shavings.update(t, V(ax - 0.15, 1.22, 0.15), phase === 1);
      saw.visible = phase === 2;
      saw.position.x = -0.4 + Math.sin(t * 6) * 0.25;
      saw.position.y = phase === 2 ? 1.38 - ease(p) * 0.25 : 1.38;
      mortise.visible = phase === 3;
      tenon.visible = phase === 3;
      tenon.position.x = phase === 3 ? lerp(2.45, 2.02, ease(p)) : 2.45;
      animateStrike(carpenter, phase === 1 ? k : 0.75);
      fArc.visible = phase === 1;
    },
  };
};

export const royalCubitLevel: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Dressed desert survey plateau
  chamferBox(root, M.sand, 5.8, 0.08, 4.4, 0, 0.04, 0, 0.02);
  // Limestone foundation datum course being leveled
  chamferBox(root, M.limestone, 2.6, 0.24, 0.85, -1.0, 0.20, 0.4, 0.02);

  // Authentic Egyptian A-frame plumb level (tomb of Sennedjem)
  const aFrame = group(root, -1.0, 0.32, 0.4);
  timber(aFrame, M.woodLight, V(-0.62, 0, 0), V(0, 1.22, 0), 0.055);
  timber(aFrame, M.woodLight, V(0.62, 0, 0), V(0, 1.22, 0), 0.055);
  timber(aFrame, M.woodLight, V(-0.34, 0.56, 0), V(0.34, 0.56, 0), 0.048);
  const notch = box(aFrame, M.accent, 0.025, 0.075, 0.065, 0, 0.56, 0.03);
  const plumb = group(aFrame, 0, 1.18, 0);
  beam(plumb, M.rope, V(0, 0, 0), V(0, -0.78, 0), 0.008);
  cone(plumb, M.bronze, 0.045, 0.11, 0, -0.84, 0, 16).rotation.x = Math.PI;

  // Graduated Royal Cubit rod (52.4 cm · 7 palms · 28 digits)
  const rod = group(root, 0.9, 0.14, 1.45);
  chamferBox(rod, M.woodDark, 1.34, 0.045, 0.075, 0, 0, 0, 0.006);
  for (let i = 0; i <= 28; i++) {
    box(rod, i % 4 === 0 ? M.gold : M.plaster, 0.007, 0.048, i % 4 === 0 ? 0.076 : 0.046, -0.65 + i * (1.30 / 28), 0.003, 0);
  }

  // Merkhet sighting instrument + star meridian beam
  const merkhet = group(root, 1.6, 0.08, -1.2);
  cyl(merkhet, M.woodDark, 0.026, 0.03, 1.32, 0, 0.66, 0, 10);
  beam(merkhet, M.rope, V(0.08, 1.32, 0), V(0.08, 0.6, 0), 0.006);
  const star = sph(root, M.accent, 0.09, 1.6, 3.6, -3.0, 16);
  const sight = beam(root, M.laser, V(1.6, 1.32, -1.2), V(1.6, 3.6, -3.0), 0.01);

  const corners = [V(-2.1, 0.11, -1.6), V(2.1, 0.11, -1.6), V(2.1, 0.11, 1.8), V(-2.1, 0.11, 1.8)];
  const cords = corners.map((c, i) => beam(root, M.rope, c, corners[(i + 1) % 4], 0.01));
  corners.forEach((c) => cyl(root, M.woodDark, 0.032, 0.028, 0.30, c.x, 0.18, c.z, 10));
  const surveyor = worker(root, M, 2.15, 0.08, -0.95, -Math.PI / 2, 0.6);

  ex(plumb, 0, 0.6, 0); ex(rod, 0, 0.55, 0);
  const fGrav = arrow(forces, V(-1.0, 1.38, 0.58), V(0, -1, 0), 0.6, 0x22d3ee);
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.8, 5.0], target: [0, 0.85, 0] },
    update: ({ t, phase, p }) => {
      star.visible = sight.visible = phase === 0;
      (star.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.5 + Math.sin(t * 4) * 0.6;
      cords.forEach((c, i) => {
        const k = phase === 1 ? win(p, i * 0.25, i * 0.25 + 0.25) : phase > 1 ? 1 : 0;
        const a = corners[i]; const b = corners[(i + 1) % 4];
        setBeam(c, a, a.clone().lerp(b, Math.max(0.001, k)));
        c.visible = k > 0.001;
      });
      plumb.rotation.z = phase === 2 ? Math.sin(t * 3) * 0.34 * (1 - ease(p)) : 0;
      (notch.material as THREE.MeshStandardMaterial).emissiveIntensity = phase === 2 && p > 0.85 ? 2.5 : 0.55;
      rod.position.x = phase === 3 ? lerp(0.9, -0.9, ease(p)) : 0.9;
      animateWalk(surveyor, phase === 3 ? t : 0, 0.3, 4);
      fGrav.visible = phase === 2;
    },
  };
};

export const brickMoldKiln: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  chamferBox(root, M.sand, 5.8, 0.06, 4.1, 0, 0.03, 0, 0.02);
  const heap = sph(root, M.clay, 0.65, -2.0, 0.04, 0.8, 22);
  heap.scale.set(1.15, 0.48, 1.0);
  const straw = pointCloud(root, 90, '#edd482', 0.032, () => V(-2.0 + (Math.random() - 0.5) * 0.95, 0.08 + Math.random() * 0.3, 0.8 + (Math.random() - 0.5) * 0.95));

  // Mortised wooden brick-making gavera mold with side handles
  const mold = group(root, -0.6, 0.12, 0.8);
  chamferBox(mold, M.woodDark, 0.44, 0.10, 0.04, 0, 0, 0.18, 0.008);
  chamferBox(mold, M.woodDark, 0.44, 0.10, 0.04, 0, 0, -0.18, 0.008);
  chamferBox(mold, M.woodDark, 0.04, 0.10, 0.38, 0.18, 0, 0, 0.008);
  chamferBox(mold, M.woodDark, 0.04, 0.10, 0.38, -0.18, 0, 0, 0.008);

  const bricks: THREE.Mesh[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      bricks.push(chamferBox(root, M.clay, 0.31, 0.085, 0.31, 0.12 + c * 0.37, 0.10, 0.22 + r * 0.37, 0.01));
    }
  }
  const stamp = group(root, 0.12, 0.52, 0.22);
  cyl(stamp, M.woodDark, 0.028, 0.035, 0.42, 0, 0.22, 0, 12);
  chamferBox(stamp, M.bronze, 0.16, 0.05, 0.16, 0, 0, 0, 0.008);

  // Mesopotamian beehive updraft brick kiln with arched firebox & flue chimney
  const kiln = group(root, 1.4, 0.06, -1.18);
  const domeGeo = new THREE.SphereGeometry(0.95, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const dome = new THREE.Mesh(domeGeo, M.brickDark);
  dome.castShadow = true; dome.receiveShadow = true;
  dome.scale.y = 0.92;
  kiln.add(dome);
  cyl(kiln, M.brickDark, 0.22, 0.26, 0.32, 0, 0.94, 0, 18);
  const mouth = chamferBox(kiln, M.glowFire, 0.42, 0.38, 0.12, 0, 0.20, 0.88, 0.02);
  const embers = sparkBurst(root, 50, '#ff8c2b', 0.036, 0.65, -0.8);

  const fired: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) fired.push(chamferBox(root, M.brick, 0.32, 0.085, 0.32, 2.55, 0.10 + i * 0.09, -0.35, 0.01));
  const molder = worker(root, M, -0.62, 0.06, 1.45, Math.PI, 0.6);

  ex(kiln, 0, 0, -1.2); ex(mold, 0, 0.62, 0);
  const fPress = arrow(forces, V(-0.6, 0.92, 0.8), V(0, -1, 0), 0.5, 0xef4444);
  const fHeat = arrow(forces, V(1.4, 1.35, -1.18), V(0, 1, 0), 0.65, 0xff7a1a);
  return {
    root, forces, explode,
    view: { pos: [3.7, 3.4, 4.6], target: [0.2, 0.48, 0] },
    update: ({ t, phase, p }) => {
      straw.visible = phase === 0;
      straw.rotation.y = phase === 0 ? t * 0.8 : 0;
      mold.position.y = phase === 1 ? 0.12 + Math.abs(Math.sin(t * 3)) * 0.12 : 0.12;
      const shown = phase === 0 ? 0 : phase === 1 ? Math.floor(ease(p) * bricks.length) : bricks.length;
      bricks.forEach((b, i) => {
        b.visible = i < shown;
        b.material = phase >= 2 ? M.sandWet : M.clay;
      });
      stamp.visible = phase === 2;
      const idx = Math.floor(p * bricks.length) % bricks.length;
      if (phase === 2) {
        stamp.position.set(bricks[idx].position.x, 0.22 + Math.abs(Math.sin(t * 8)) * 0.2, bricks[idx].position.z);
      }
      (mouth.material as THREE.MeshStandardMaterial).emissiveIntensity = phase === 3 ? 2.2 + Math.sin(t * 14) * 0.7 : 0.25;
      embers.update(t, V(1.4, 1.15, -1.18), phase === 3);
      fired.forEach((b, i) => { b.visible = phase === 3 && i < Math.ceil(ease(p) * 6); });
      animatePull(molder, phase === 1 ? t : 0, 3);
      fPress.visible = phase === 1; fHeat.visible = phase === 3;
    },
  };
};

export const quarryWedges: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Pentelic marble quarry terrace steps
  chamferBox(root, M.marble, 5.2, 0.58, 3.2, 0, 0.29, -0.15, 0.04);
  chamferBox(root, M.marble, 5.0, 0.38, 0.9, 0, 0.75, -1.2, 0.035);
  const block = chamferBox(root, M.marble, 2.85, 0.92, 1.24, 0, 1.05, 0.32, 0.03);
  const chanL = chamferBox(root, M.stoneDark, 0.14, 0.92, 1.32, -1.52, 1.05, 0.32, 0.01);
  const chanR = chamferBox(root, M.stoneDark, 0.14, 0.92, 1.32, 1.52, 1.05, 0.32, 0.01);

  const wedges: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const w = cone(root, M.iron, 0.065, 0.28, -1.2 + i * 0.3, 0.72, 0.96, 4);
    w.rotation.x = -Math.PI / 2;
    w.scale.set(1.2, 1, 0.55);
    wedges.push(w);
  }
  // Forged iron quarry sledgehammer
  const hammer = group(root, 0, 1.4, 1.25);
  chamferBox(hammer, M.iron, 0.20, 0.11, 0.11, 0, 0, 0, 0.015);
  cyl(hammer, M.woodDark, 0.024, 0.028, 0.54, 0, 0, 0.27, 10).rotation.x = Math.PI / 2;

  const crack = box(root, M.accent, 2.86, 0.016, 0.03, 0, 0.61, 0.95);
  const sparks = sparkBurst(root, 45, '#ffe8aa', 0.032, 0.85, 2.6);
  // Classical Greek quarryman (pilos felt cap, belted exomis tunic & beard via M.era = 'I.2')
  const mason = worker(root, M, 0, 0.58, 1.72, Math.PI, 0.62);

  ex(block, 0, 1.0, 0.65);
  const fT1 = arrow(forces, V(0, 0.62, 0.98), V(0, 1, 0), 0.58, 0x22d3ee);
  const fT2 = arrow(forces, V(0, 0.62, 0.98), V(0, -1, 0), 0.38, 0x22d3ee);
  return {
    root, forces, explode,
    view: { pos: [3.8, 3.0, 4.6], target: [0, 0.92, 0.3] },
    update: ({ t, phase, p }) => {
      chanL.scale.y = chanR.scale.y = phase === 0 ? Math.max(0.05, ease(p)) : 1;
      wedges.forEach((w, i) => {
        w.visible = phase >= 1;
        const set = phase === 1 ? win(p, i / 9, (i + 1) / 9) : 1;
        const tap = phase === 2 ? Math.max(0, Math.sin(t * 8 - i * 0.7)) * 0.05 : 0;
        w.position.z = 0.96 + (1 - set) * 0.38 + (phase >= 2 ? -0.06 * ease(phase === 2 ? p : 1) : 0) - tap;
      });
      const i = Math.floor((t * 1.6) % 9);
      const wx = -1.2 + i * 0.3;
      hammer.visible = phase === 2;
      hammer.position.set(wx, 0.78 + Math.abs(Math.sin(t * 8)) * 0.28, 1.28);
      sparks.update(t, V(wx, 0.72, 1.02), phase === 2);
      crack.visible = phase >= 2;
      crack.scale.x = phase === 2 ? Math.max(0.01, ease(p)) : 1;
      block.position.y = phase === 3 ? 1.05 + ease(p) * 0.18 : 1.05;
      block.position.z = phase === 3 ? 0.32 + ease(p) * 0.35 : 0.32;
      animateStrike(mason, phase === 2 ? (t * 1.6) % 1 : 0.78);
      fT1.visible = fT2.visible = phase === 2;
    },
  };
};

export const columnDrumLathe: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Stepped marble stylobate
  chamferBox(root, M.marble, 2.2, 0.14, 2.2, 0, 0.07, 0, 0.018);
  chamferBox(root, M.marble, 1.85, 0.14, 1.85, 0, 0.21, 0, 0.018);

  const drums: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const r0 = 0.50 - i * 0.022 + Math.sin((i / 5) * Math.PI) * 0.016;
    const d = group(root, 0, 0.28 + i * 0.42 + 0.21, 0);
    cyl(d, M.marble, r0 - 0.011, r0, 0.416, 0, 0, 0, 44);
    chamferBox(d, M.woodLight, 0.16, 0.06, 0.16, 0, 0.21, 0, 0.008);
    cyl(d, M.woodDark, 0.022, 0.022, 0.14, 0, 0.21, 0, 10);
    drums.push(d);
  }
  // Doric echinus & beveled abacus capital
  const capital = group(root, 0, 3.04, 0);
  cyl(capital, M.marble, 0.54, 0.38, 0.19, 0, 0, 0, 44);
  chamferBox(capital, M.marble, 1.14, 0.14, 1.14, 0, 0.16, 0, 0.016);

  const flutes = group(root, 0, 0, 0);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const f = box(flutes, M.stoneDark, 0.024, 2.52, 0.012, Math.cos(a) * 0.47, 1.54, Math.sin(a) * 0.47);
    f.rotation.y = -a + Math.PI / 2;
  }
  const template = chamferBox(root, M.accent, 0.025, 2.6, 0.07, 0.62, 1.56, 0, 0.005);
  const grit = sparkBurst(root, 55, '#f6f0e4', 0.024, 0.55, 1.8);
  const sculptor = worker(root, M, 1.25, 0, 0.6, -Math.PI / 2.2, 0.6);

  drums.forEach((d, i) => ex(d, 0, i * 0.35, 0));
  ex(capital, 0, 2.2, 0);
  const fAxis = arrow(forces, V(0, 3.52, 0), V(0, -1, 0), 0.65, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [3.2, 2.7, 3.4], target: [0, 1.55, 0] },
    update: ({ t, phase, p }) => {
      const visibleCount = phase <= 1 ? 2 : phase === 2 ? 2 + Math.ceil(ease(p) * 4) : 6;
      drums.forEach((d, i) => {
        d.visible = i < visibleCount;
        d.rotation.y = phase === 1 && i === 1 ? Math.sin(t * 4) * 0.9 : 0;
        (d.children[1] as THREE.Mesh).visible = phase === 0 || (phase === 1 && i <= 1);
      });
      capital.visible = phase === 3 || (phase === 2 && p > 0.95);
      grit.update(t, V(0, 0.70, 0.42), phase === 1);
      template.visible = phase === 2;
      flutes.visible = phase === 3;
      flutes.children.forEach((f, i) => { f.visible = phase === 3 && i < Math.ceil(ease(p) * 20); });
      animatePull(sculptor, phase === 1 ? t : 0, 3.5);
      fAxis.visible = phase >= 2;
    },
  };
};

export const romanGroma: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  chamferBox(root, M.sand, 6.2, 0.06, 4.4, 0, 0.03, 0, 0.02);
  // Roman groma brass-shod iron staff + offset arm + cross + 4 conical lead plumb bobs
  const groma = group(root, -1.6, 0.06, 0.6);
  cyl(groma, M.iron, 0.026, 0.03, 1.62, 0, 0.81, 0, 12);
  cyl(groma, M.bronze, 0.042, 0.042, 0.12, 0, 1.56, 0, 14);
  timber(groma, M.bronze, V(0, 1.56, 0), V(0.28, 1.56, 0), 0.042);
  const cross = group(groma, 0.28, 1.60, 0);
  timber(cross, M.woodLight, V(-0.48, 0, 0), V(0.48, 0, 0), 0.038);
  timber(cross, M.woodLight, V(0, 0, -0.48), V(0, 0, 0.48), 0.038);
  cyl(cross, M.bronze, 0.045, 0.045, 0.06, 0, 0, 0, 14);
  [[0.48, 0], [-0.48, 0], [0, 0.48], [0, -0.48]].forEach(([x, z]) => {
    beam(cross, M.rope, V(x, 0, z), V(x, -0.78, z), 0.006);
    cone(cross, M.bronze, 0.034, 0.095, x, -0.83, z, 14).rotation.x = Math.PI;
  });
  const sightX = beam(root, M.laser, V(-1.32, 1.60, 0.6), V(2.8, 1.60, 0.6), 0.01);
  const sightZ = beam(root, M.laser, V(-1.32, 1.60, 0.6), V(-1.32, 1.60, -2.0), 0.01);

  // Vitruvian Chorobates (6 m timber leveling bench with central water trough & twin diagonal braces)
  const chor = group(root, 1.0, 0.06, -1.0);
  chamferBox(chor, M.wood, 2.7, 0.12, 0.22, 0, 0.92, 0, 0.012);
  const water = box(chor, M.water, 2.3, 0.038, 0.09, 0, 0.99, 0);
  [-1.15, -0.42, 0.42, 1.15].forEach((x) => timber(chor, M.woodDark, V(x, 0, 0), V(x, 0.86, 0), 0.065));
  timber(chor, M.woodDark, V(-1.15, 0.22, 0), V(-0.42, 0.84, 0), 0.045);
  timber(chor, M.woodDark, V(1.15, 0.22, 0), V(0.42, 0.84, 0), 0.045);
  const plumbs = [-1.02, 1.02].map((x) => {
    const pg = group(chor, x, 0.82, 0.13);
    beam(pg, M.rope, V(0, 0, 0), V(0, -0.52, 0), 0.005);
    cone(pg, M.bronze, 0.028, 0.07, 0, -0.55, 0, 12).rotation.x = Math.PI;
    return pg;
  });
  const rodG = group(root, 2.75, 0.06, -1.0);
  for (let i = 0; i < 8; i++) chamferBox(rodG, i % 2 ? M.plaster : M.compression, 0.07, 0.2, 0.045, 0, 0.1 + i * 0.2, 0, 0.005);
  const levelLine = beam(root, M.tension, V(-0.3, 1.0, -1.0), V(2.75, 1.0, -1.0), 0.008);
  // Roman agrimensor in terracotta tunic (via M.era = 'I.3')
  const surveyor = worker(root, M, -2.25, 0.06, 0.6, Math.PI / 2, 0.62);

  ex(cross, 0, 0.65, 0); ex(water, 0, 0.4, 0);
  const fZ = arrow(forces, V(-1.32, 2.15, 0.6), V(1, 0, 0), 0.82, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.4, 4.8], target: [0.3, 0.92, -0.2] },
    update: ({ t, phase, p }) => {
      cross.rotation.y = phase === 0 ? (1 - ease(p)) * 1.2 + Math.sin(t * 2) * 0.03 * (1 - p) : 0;
      sightX.visible = sightZ.visible = phase >= 1;
      setBeam(sightX, V(-1.32, 1.60, 0.6), V(-1.32 + (phase === 1 ? ease(p) : 1) * 4.12, 1.60, 0.6));
      setBeam(sightZ, V(-1.32, 1.60, 0.6), V(-1.32, 1.60, 0.6 - (phase === 1 ? ease(p) : 1) * 2.6));
      water.rotation.z = phase === 2 ? Math.sin(t * 2) * 0.02 * (1 - ease(p)) : 0;
      plumbs.forEach((pl) => { pl.rotation.z = phase === 2 ? Math.sin(t * 3) * 0.25 * (1 - ease(p)) : 0; });
      levelLine.visible = phase === 3;
      setBeam(levelLine, V(-0.3, 1.0, -1.0), V(-0.3 + (phase === 3 ? ease(p) : 0.01) * 3.05, 1.0 - (phase === 3 ? ease(p) : 0) * 0.03, -1.0));
      animateWalk(surveyor, phase === 1 ? t : 0, 0.16, 3);
      fZ.visible = phase === 1;
    },
  };
};

export const stereotomyTemplate: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Full-scale plaster tracing floor (montea / chambre aux traits)
  chamferBox(root, M.plaster, 4.7, 0.06, 2.05, 0, 0.03, 1.0, 0.015);
  const trace = torus(root, M.accent, 1.2, 0.014, 0, 0.065, 1.0, Math.PI, 8, 64);
  trace.rotation.x = -Math.PI / 2;
  const trace2 = torus(root, M.accent, 0.8, 0.012, 0, 0.065, 1.0, Math.PI, 8, 64);
  trace2.rotation.x = -Math.PI / 2;

  // Wooden stereotomy template (plantilla) + brass dividers
  const tpl = group(root, -1.6, 0.08, 1.4);
  chamferBox(tpl, M.woodLight, 0.52, 0.025, 0.36, 0, 0, 0, 0.005);

  const piersG = group(root, 0, 0, -0.82);
  chamferBox(piersG, M.limestone, 0.56, 1.02, 0.56, -1.0, 0.51, 0, 0.022);
  chamferBox(piersG, M.limestone, 0.56, 1.02, 0.56, 1.0, 0.51, 0, 0.022);
  const centering = group(piersG, 0, 1.02, 0);
  const cPts = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - i / 8); return V(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0); });
  cPts.slice(0, -1).forEach((pt, i) => timber(centering, M.wood, pt, cPts[i + 1], 0.065));
  timber(centering, M.woodDark, V(-0.78, 0, 0), V(0.78, 0, 0), 0.068);
  cPts.forEach((pt) => timber(centering, M.woodDark, V(pt.x * 0.4, 0, 0), pt, 0.044));

  const vous: THREE.Mesh[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1 - (i + 0.5) / n);
    const v = chamferBox(piersG, i === 4 ? M.marble : M.limestone, 0.35, 0.27, 0.44, Math.cos(a) * 0.99, 1.02 + Math.sin(a) * 0.99, 0, 0.016);
    v.rotation.z = a - Math.PI / 2;
    v.userData.home = v.position.clone();
    vous.push(v);
  }
  const mason = worker(root, M, -2.0, 0.06, 1.82, Math.PI / 2, 0.62);
  vous.forEach((v, i) => ex(v, Math.cos(Math.PI * (1 - (i + 0.5) / n)) * 0.5, 0.4, 0.6));
  const fArch = arrow(forces, V(0, 2.45, -0.82), V(0, -1, 0), 0.52, 0xef4444);
  const fL = arrow(forces, V(-0.96, 1.22, -0.82), V(-0.4, -1, 0), 0.52, 0xef4444);
  const fR = arrow(forces, V(0.96, 1.22, -0.82), V(0.4, -1, 0), 0.52, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [3.4, 2.8, 4.5], target: [0, 0.95, 0] },
    update: ({ t, phase, p }) => {
      trace.scale.setScalar(phase === 0 ? Math.max(0.01, ease(p)) : 1);
      trace2.scale.setScalar(phase === 0 ? Math.max(0.01, ease(p)) : 1);
      tpl.visible = phase === 1 || phase === 2;
      tpl.position.set(lerp(-1.6, 0.8, phase === 1 ? ease(p) : 1), 0.08 + (phase === 2 ? Math.sin(t * 3) * 0.05 + 0.4 : 0), lerp(1.4, -0.4, phase === 2 ? ease(p) : 0));
      const shown = phase < 2 ? 0 : phase === 2 ? Math.floor(ease(p) * 4) : 4 + Math.ceil(ease(p) * 5);
      vous.forEach((v, i) => {
        const order = [0, 8, 1, 7, 2, 6, 3, 5, 4].indexOf(i);
        v.visible = order < shown;
        const home = v.userData.home as THREE.Vector3;
        const drop = phase === 3 && order === shown - 1 ? (1 - win(p, (order - 4) / 5, (order - 3) / 5)) * 0.6 : 0;
        v.position.set(home.x, home.y + drop, home.z);
      });
      animateWalk(mason, phase === 1 ? t : 0, 0.3, 4);
      fArch.visible = fL.visible = fR.visible = phase === 3 && p > 0.9;
    },
  };
};

export const baroqueSagoma: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Brick masonry wall with wooden timber scaffold platform
  chamferBox(root, M.brick, 3.8, 2.28, 0.44, 0, 1.14, -0.42, 0.02);
  chamferBox(root, M.wood, 3.8, 0.08, 0.9, 0, 0.45, 0.85, 0.012);
  [-1.6, 0, 1.6].forEach((sx) => {
    timber(root, M.woodDark, V(sx, 0, 0.48), V(sx, 0.45, 0.48), 0.08);
    timber(root, M.woodDark, V(sx, 0, 1.22), V(sx, 0.45, 1.22), 0.08);
  });

  const corbels: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) corbels.push(chamferBox(root, M.brickDark, 3.7, 0.12, 0.14 + i * 0.1, 0, 1.82 + i * 0.12, -0.14 + i * 0.05, 0.01));
  const rail = chamferBox(root, M.woodLight, 3.9, 0.048, 0.055, 0, 1.68, 0.4, 0.006);
  const profile: [number, number][] = [[0, 0], [0.12, 0], [0.12, 0.05], [0.2, 0.08], [0.28, 0.16], [0.34, 0.26], [0.36, 0.34], [0.42, 0.36], [0.42, 0.42], [0, 0.42]];
  const corniceG = group(root, -1.8, 1.72, -0.2);
  const cornice = extrude(corniceG, M.plaster, profile, 3.6, 0, 0, 0);
  cornice.rotation.y = Math.PI / 2;
  cornice.position.x = 1.8;

  const sagoma = group(root, -1.8, 1.7, 0.1);
  extrude(sagoma, M.woodDark, [[-0.05, -0.05], [0.5, -0.05], [0.5, 0.5], [-0.05, 0.5]], 0.032, 0, 0, 0).rotation.y = Math.PI / 2;
  extrude(sagoma, M.steel, profile.map(([a, b]) => [a - 0.01, b] as [number, number]), 0.038, 0, 0, 0).rotation.y = Math.PI / 2;

  const plasterer = worker(root, M, -1.4, 0.49, 0.88, Math.PI, 0.6);
  ex(corniceG, 0, 0.3, 0.9); corbels.forEach((c, i) => ex(c, 0, 0, 0.2 + i * 0.15));
  const fSweep = arrow(forces, V(-1.4, 2.55, 0.2), V(1, 0, 0), 1.0, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [2.9, 2.5, 4.3], target: [0, 1.65, 0] },
    update: ({ t, phase, p }) => {
      corbels.forEach((c, i) => { c.visible = phase > 0 || ease(p) > i / 3; });
      rail.visible = phase >= 1;
      rail.scale.x = phase === 1 ? Math.max(0.01, ease(p)) : 1;
      const sweep = phase === 2 ? (t * 0.35) % 1 : phase === 3 ? ease(p) : 0;
      sagoma.visible = phase >= 2;
      sagoma.position.x = -1.8 + sweep * 3.6;
      corniceG.visible = phase >= 2;
      corniceG.scale.x = phase === 2 ? Math.max(0.02, (t * 0.35) % 1) : 1;
      cornice.material = phase === 3 && p > 0.4 ? M.marble : M.plaster;
      plasterer.g.position.x = -1.4 + sweep * 2.8;
      animatePull(plasterer, phase >= 2 ? t : 0, 3);
      fSweep.visible = phase >= 2;
    },
  };
};

export const steamRiveter: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Eiffel-era riveted steel plate girder junction + pre-installed rivets
  const plateA = chamferBox(root, M.iron, 1.8, 0.065, 1.05, 0, 1.2, 0, 0.008);
  const plateB = chamferBox(root, M.steel, 1.65, 0.065, 1.02, 0.25, 1.265, 0.12, 0.008);
  const flange = chamferBox(root, M.iron, 1.8, 0.66, 0.065, 0, 0.88, -0.48, 0.008);
  rivetRow(root, M.iron, 6, 1.4, 0.026, 0.25, 1.305, -0.22, 'x');
  rivetRow(root, M.iron, 6, 1.4, 0.026, 0.25, 1.305, 0.44, 'x');
  timber(root, M.woodDark, V(-0.75, 0, 0), V(-0.75, 1.17, 0), 0.09);
  timber(root, M.woodDark, V(0.95, 0, 0), V(0.95, 1.17, 0), 0.09);

  // Portable Victorian iron rivet forge with glowing coal bed, bellows & chimney hood
  const forge = group(root, -2.0, 0, 0.78);
  chamferBox(forge, M.iron, 0.72, 0.22, 0.58, 0, 0.72, 0, 0.015);
  [[-0.3, -0.22], [0.3, -0.22], [-0.3, 0.22], [0.3, 0.22]].forEach(([fx, fz]) => {
    cyl(forge, M.iron, 0.028, 0.032, 0.72, fx, 0.36, fz, 8);
  });
  const coals = chamferBox(forge, M.glowHot, 0.58, 0.08, 0.44, 0, 0.85, 0, 0.015);
  const forgeSparks = sparkBurst(root, 55, '#ff8822', 0.038, 0.85, 1.4);

  const rivet = group(root, -2.0, 0.96, 0.78);
  const shank = cyl(rivet, M.glowHot, 0.042, 0.042, 0.24, 0, 0, 0, 14);
  const headTop = sph(rivet, M.glowHot, 0.066, 0, 0.12, 0, 14);
  const headBot = sph(root, M.glowHot, 0.066, 0.25, 1.16, 0.12, 14);

  // Pneumatic riveting gun with air hose & grip handle
  const gun = group(root, 0.25, 1.88, 0.12);
  cyl(gun, M.steel, 0.068, 0.052, 0.54, 0, 0, 0, 18);
  cyl(gun, M.iron, 0.085, 0.085, 0.14, 0, 0.22, 0, 18);
  cyl(gun, M.rubber, 0.026, 0.026, 0.48, 0.16, 0.28, 0, 10).rotation.z = 0.85;
  const rivetSparks = sparkBurst(root, 65, '#ffbb44', 0.04, 1.25, 3.0);

  // Victorian steelworkers (flat cap, suspenders, leather apron via M.era = 'I.7')
  const crew = [
    worker(root, M, -1.48, 0, 1.32, Math.PI / 1.4, 0.58),
    worker(root, M, 0.88, 1.30, 0.65, -Math.PI / 2, 0.54),
  ];

  ex(plateB, 0, 0.55, 0); ex(plateA, 0, 0, 0); ex(flange, 0, -0.35, -0.35);
  const fClamp1 = arrow(forces, V(0.25, 1.72, 0.12), V(0, -1, 0), 0.38, 0xef4444);
  const fClamp2 = arrow(forces, V(0.25, 0.72, 0.12), V(0, 1, 0), 0.38, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [3.1, 2.6, 3.6], target: [-0.25, 1.15, 0.2] },
    update: ({ t, phase, p }) => {
      (coals.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.8 + Math.sin(t * 14) * 0.6;
      forgeSparks.update(t, V(-2.0, 0.90, 0.78), phase <= 1);
      let pos = V(-2.0, 0.96, 0.78);
      if (phase === 1) {
        const k = ease(p);
        pos = V(lerp(-2.0, 0.25, k), lerp(0.96, 1.44, k) + Math.sin(k * Math.PI) * 0.82, lerp(0.78, 0.12, k));
      } else if (phase >= 2) pos = V(0.25, 1.36, 0.12);
      rivet.position.copy(pos);
      const coolK = phase === 3 ? ease(p) : 0;
      const mat = coolK > 0.6 ? M.iron : M.glowHot;
      shank.material = mat; headTop.material = mat; headBot.material = mat;
      headBot.visible = phase >= 2;
      headBot.scale.setScalar(phase === 2 ? Math.max(0.25, ease(p)) : 1);
      gun.visible = phase === 2;
      gun.position.y = 1.88 - Math.abs(Math.sin(t * 24)) * 0.06;
      rivetSparks.update(t, V(0.25, 1.32, 0.12), phase === 2);
      animatePull(crew[0], phase === 1 ? t * 2 : 0, 4);
      fClamp1.visible = fClamp2.visible = phase === 3;
    },
  };
};

/**
 * OVERHAULED 20th-Century Reinforced-Concrete Shuttering, Immersion Poker Vibrator & Structural Arc Welding.
 * Engineered steel-soldier formwork with tie rods & push-pull props, dense rebar cage,
 * concrete skip, wide-flange steel H-column with bolted splice, inverter welder, glowing sparks & modern hard-hat crew.
 */
export const weldingVibrator: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Cast foundation plinth slab
  chamferBox(root, M.concrete, 4.9, 0.12, 2.7, 0.35, 0.06, 0, 0.015);

  // Engineered shuttering formwork (rear phenolic panel + cutaway front frame + steel walers + tie-rods + props!)
  const form = group(root, -0.55, 0.12, 0);
  const wallBack = chamferBox(form, M.woodDark, 2.35, 1.48, 0.055, 0, 0.74, -0.40, 0.008);
  const wallFront = box(form, M.glass, 2.35, 1.48, 0.035, 0, 0.74, 0.40);
  // Steel horizontal soldier walers + tie rods with wing nuts
  [-0.95, -0.32, 0.32, 0.95].forEach((wx) => {
    box(form, M.robot, 0.055, 1.54, 0.06, wx, 0.77, -0.46);
    box(form, M.robot, 0.055, 1.54, 0.06, wx, 0.77, 0.46);
    // Horizontal steel tie-rod + wing nuts
    cyl(form, M.steel, 0.014, 0.014, 1.06, wx, 0.42, 0, 8).rotation.x = Math.PI / 2;
    cyl(form, M.steel, 0.014, 0.014, 1.06, wx, 1.12, 0, 8).rotation.x = Math.PI / 2;
    // Diagonal push-pull steel stabilizing props
    if (Math.abs(wx) > 0.5) {
      beam(form, M.steel, V(wx, 1.32, -0.48), V(wx, 0.02, -1.12), 0.022);
      chamferBox(form, M.iron, 0.14, 0.03, 0.14, wx, 0.02, -1.12, 0.005);
    }
  });
  box(form, M.iron, 2.48, 0.06, 0.06, 0, 0.42, -0.48);
  box(form, M.iron, 2.48, 0.06, 0.06, 0, 1.12, -0.48);

  // Dense structural steel rebar cage (longitudinal deformed bars + rectangular stirrups)
  const cage = group(root, -0.55, 0.12, 0);
  [-0.24, 0.24].forEach((rz) => {
    [0.18, 0.55, 0.92, 1.28].forEach((ry) => {
      beam(cage, M.iron, V(-1.12, ry, rz), V(1.12, ry, rz), 0.016);
    });
  });
  for (let i = 0; i < 10; i++) {
    const x = -1.08 + i * 0.24;
    beam(cage, M.iron, V(x, 0.14, -0.24), V(x, 1.44, -0.24), 0.011);
    beam(cage, M.iron, V(x, 0.14, 0.24), V(x, 1.44, 0.24), 0.011);
    beam(cage, M.iron, V(x, 1.28, -0.24), V(x, 1.28, 0.24), 0.011);
    beam(cage, M.iron, V(x, 0.18, -0.24), V(x, 0.18, 0.24), 0.011);
  }

  // Cast architectural board-formed concrete wall rising inside formwork
  const concrete = chamferBox(root, M.concrete, 2.28, 1.38, 0.72, -0.55, 0.81, 0, 0.012);

  // Realistic high-frequency immersion poker vibrator + power unit on slab
  const vibMotor = group(root, -2.05, 0.12, 0.65);
  chamferBox(vibMotor, M.robot, 0.36, 0.28, 0.24, 0, 0.16, 0, 0.018);
  cyl(vibMotor, M.iron, 0.09, 0.09, 0.12, 0.20, 0.16, 0, 14).rotation.z = Math.PI / 2;
  const poker = group(root, -0.35, 1.78, 0);
  cyl(poker, M.steel, 0.038, 0.042, 0.62, 0, 0, 0, 16);
  sph(poker, M.steel, 0.042, 0, -0.31, 0, 12);
  const hose = beam(root, M.rubber, V(-1.85, 0.28, 0.65), V(-0.35, 2.08, 0), 0.02);

  // Realistic flanged steel H-column splice + electric arc welding station
  const hcol = iBeam(root, M, 2.35, 0.34, 0.34, 0.032, 1.85, 0.12, -0.28);
  // Bolted flange splice plates
  chamferBox(hcol, M.iron, 0.36, 0.36, 0.024, 0, 1.40, 0.185, 0.005);
  rivetRow(hcol, M.steel, 4, 0.26, 0.015, 0, 1.50, 0.20, 'x');
  rivetRow(hcol, M.steel, 4, 0.26, 0.015, 0, 1.30, 0.20, 'x');
  const seam = box(hcol, M.glowHot, 0.35, 0.032, 0.36, 0, 1.40, 0);

  // Electric inverter welding machine + cables
  const inverter = group(root, 2.55, 0.12, 0.42);
  chamferBox(inverter, M.compression, 0.42, 0.46, 0.32, 0, 0.25, 0, 0.018);
  box(inverter, M.rubber, 0.34, 0.14, 0.02, 0, 0.34, 0.16);
  beam(root, M.rubber, V(2.38, 0.25, 0.42), V(1.85, 0.20, -0.15), 0.014);

  // Dynamic intense arc light + flying weld sparks!
  const weldLight = new THREE.PointLight(0x88ddff, 0, 4.5, 1.6);
  weldLight.position.set(1.85, 1.52, 0.05);
  root.add(weldLight);
  const sparks = sparkBurst(root, 110, '#fff0a6', 0.044, 1.55, 3.4);

  // 20th-century steelworker in denim overalls, yellow hard hat & welding shield!
  const welder = worker(root, M, 1.85, 0.12, 0.62, Math.PI, 0.62, 'clothDark', 'I.8');
  // Dark flip-down welding visor attached to worker's head
  const visor = chamferBox(welder.head, M.rubber, 0.24, 0.28, 0.06, 0, 0.17, 0.155, 0.01);
  box(visor, M.glass, 0.14, 0.065, 0.015, 0, 0.03, 0.032);
  // Welding electrode stinger in right hand
  beam(welder.armR, M.iron, V(0, -0.56, 0.05), V(0, -0.56, 0.48), 0.016);

  ex(wallFront, 0, 0, 0.85); ex(wallBack, 0, 0, -0.85); ex(hcol, 0.65, 0, 0);
  const fVib = arrow(forces, V(-0.45, 1.55, 0.58), V(0, -1, 0), 0.55, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [3.9, 2.75, 4.35], target: [0.45, 0.92, 0] },
    update: ({ t, phase, p }) => {
      const fill = phase <= 0 ? 0 : phase === 1 ? ease(p) * 0.72 : phase === 2 ? 0.72 + ease(p) * 0.28 : 1;
      concrete.visible = fill > 0.01;
      concrete.scale.y = Math.max(0.01, fill);
      concrete.position.y = 0.12 + (1.38 * Math.max(0.01, fill)) / 2;

      const welding = phase === 1;
      seam.visible = phase >= 1;
      seam.material = phase >= 2 ? M.steel : M.glowHot;
      weldLight.intensity = welding ? 3.5 + Math.sin(t * 55) * 2.0 : 0;
      sparks.update(t, V(1.85, 1.52, -0.10), welding);

      const vib = phase === 2;
      poker.visible = hose.visible = vib;
      if (vib) {
        const px = -0.55 + Math.sin(t * 0.9) * 0.78 + Math.sin(t * 60) * 0.012;
        const py = 1.42 - Math.abs(Math.sin(t * 1.25)) * 0.58;
        const pz = Math.sin(t * 55) * 0.012;
        poker.position.set(px, py, pz);
        setBeam(hose, V(-1.85, 0.28, 0.65), V(px, py + 0.34, pz));
      }
      wallFront.visible = wallBack.visible = !(phase === 3 && p > 0.45);
      cage.visible = phase <= 2;
      welder.armR.rotation.x = welding ? -1.35 + Math.sin(t * 5) * 0.12 : -0.45;
      welder.armL.rotation.x = welding ? -1.15 : -0.35;
      fVib.visible = vib;
    },
  };
};

/**
 * BRAND NEW FLAGSHIP SCENE FOR ERA I.9 TOOL 02:
 * "CNC, corte láser/plasma, soldadura robotizada" (5-Axis CNC Laser/Plasma Gantry + 6-Axis Industrial Robot + Hi-Vis Engineer!)
 */
export const cncLaserPlasma: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();

  // Industrial workshop safety floor mat with yellow hazard perimeter strips
  chamferBox(root, M.ground, 5.4, 0.06, 3.6, 0, 0.03, 0, 0.015);
  box(root, M.robot, 5.36, 0.01, 0.06, 0, 0.065, 1.75);
  box(root, M.robot, 5.36, 0.01, 0.06, 0, 0.065, -1.75);

  // ── LEFT/CENTER: PRECISION 5-AXIS CNC LASER / PLASMA CUTTING BED ──
  const cncTable = group(root, -0.78, 0.06, 0);
  // Heavy welded tubular frame legs + leveling pads
  [[-1.25, -0.78], [1.25, -0.78], [-1.25, 0.78], [1.25, 0.78]].forEach(([lx, lz]) => {
    chamferBox(cncTable, M.iron, 0.12, 0.68, 0.12, lx, 0.34, lz, 0.012);
    cyl(cncTable, M.rubber, 0.09, 0.09, 0.04, lx, 0.02, lz, 14);
  });
  chamferBox(cncTable, M.iron, 2.72, 0.14, 1.78, 0, 0.72, 0, 0.018);
  // Slotted sacrificial steel cutting slats across the bed
  for (let i = 0; i < 11; i++) {
    box(cncTable, M.steel, 0.025, 0.06, 1.56, -1.15 + i * 0.23, 0.81, 0);
  }
  // Brushed linear guide rails along front and rear edges
  cyl(cncTable, M.steel, 0.024, 0.024, 2.66, 0, 0.82, 0.82, 12).rotation.z = Math.PI / 2;
  cyl(cncTable, M.steel, 0.024, 0.024, 2.66, 0, 0.82, -0.82, 12).rotation.z = Math.PI / 2;

  // Thick structural steel gusset plate being cut + 4 precision hold-down clamps
  const steelBlank = chamferBox(cncTable, M.steel, 2.1, 0.055, 1.24, 0, 0.87, 0, 0.008);
  [[-0.95, -0.58], [0.95, -0.58], [-0.95, 0.58], [0.95, 0.58]].forEach(([cx, cz]) => {
    chamferBox(cncTable, M.compression, 0.14, 0.06, 0.08, cx, 0.91, cz, 0.008);
  });
  // Glowing kerf cut perimeter on plate + finished parametric DfMA node extracted in phase 4
  const kerf = torus(cncTable, M.glowHot, 0.42, 0.015, 0, 0.905, 0, Math.PI * 2, 8, 48);
  kerf.rotation.x = Math.PI / 2;
  const cutNode = group(cncTable, 0, 0.88, 0);
  chamferBox(cutNode, M.steel, 0.68, 0.065, 0.68, 0, 0, 0, 0.01);
  rivetRow(cutNode, M.iron, 4, 0.52, 0.018, 0, 0.036, 0.24, 'x');
  rivetRow(cutNode, M.iron, 4, 0.52, 0.018, 0, 0.036, -0.24, 'x');

  // Moving 5-Axis CNC Gantry Bridge + Laser/Plasma Optical Cutting Head
  const gantry = group(cncTable, 0, 0.82, 0);
  chamferBox(gantry, M.robot, 0.20, 0.92, 0.16, 0, 0.46, 0.86, 0.018);
  chamferBox(gantry, M.robot, 0.20, 0.92, 0.16, 0, 0.46, -0.86, 0.018);
  chamferBox(gantry, M.steel, 0.22, 0.22, 1.92, 0, 0.94, 0, 0.02);
  box(gantry, M.rubber, 0.08, 0.08, 1.72, -0.14, 1.04, 0); // cable energy chain
  const laserCarriage = group(gantry, 0, 0.82, 0);
  chamferBox(laserCarriage, M.iron, 0.24, 0.34, 0.24, 0, 0, 0, 0.016);
  cyl(laserCarriage, M.bronze, 0.055, 0.022, 0.24, 0, -0.28, 0, 16);
  const plasmaBeam = cyl(laserCarriage, M.laser, 0.018, 0.008, 0.44, 0, -0.58, 0, 12);
  const plasmaGlow = new THREE.PointLight(0x38e8ff, 0, 4.5, 1.6);
  plasmaGlow.position.set(0, -0.72, 0);
  laserCarriage.add(plasmaGlow);

  // ── RIGHT: 6-AXIS ARTICULATED INDUSTRIAL WELDING ROBOT ARM (KUKA / ABB STYLE) ──
  const robotBase = group(root, 1.72, 0.06, -0.15);
  cyl(robotBase, M.iron, 0.36, 0.42, 0.24, 0, 0.12, 0, 24);
  const turret = group(robotBase, 0, 0.24, 0);
  cyl(turret, M.robot, 0.26, 0.30, 0.28, 0, 0.14, 0, 20);
  // Shoulder joint + lower boom arm
  const shoulder = group(turret, 0, 0.30, 0.08);
  cyl(shoulder, M.rubber, 0.14, 0.14, 0.28, 0, 0, 0, 18).rotation.z = Math.PI / 2;
  chamferBox(shoulder, M.robot, 0.18, 0.92, 0.18, 0, 0.46, 0, 0.025);
  // Elbow joint + forearm + robotic welding torch
  const elbow = group(shoulder, 0, 0.92, 0);
  cyl(elbow, M.rubber, 0.11, 0.11, 0.24, 0, 0, 0, 16).rotation.z = Math.PI / 2;
  chamferBox(elbow, M.robot, 0.14, 0.78, 0.14, 0, 0.38, 0, 0.02);
  const wrist = group(elbow, 0, 0.78, 0);
  cyl(wrist, M.steel, 0.07, 0.07, 0.14, 0, 0.06, 0, 14);
  const torch = cyl(wrist, M.bronze, 0.024, 0.012, 0.28, 0, 0.22, 0.08, 12);
  torch.rotation.x = 0.55;

  // Welding jig & steel node beside robot
  const weldJig = group(root, 1.45, 0.06, 0.85);
  iBeam(weldJig, M, 0.88, 0.26, 0.26, 0.026, 0, 0, 0);
  const weldBead = box(weldJig, M.glowHot, 0.28, 0.028, 0.28, 0, 0.72, 0);

  // CNC Touchscreen Control Console + Modern 2026 Hi-Vis Safety Engineer!
  const consoleG = group(root, -1.95, 0.06, 1.25);
  chamferBox(consoleG, M.iron, 0.46, 0.98, 0.36, 0, 0.49, 0, 0.016);
  const screen = chamferBox(consoleG, M.rubber, 0.54, 0.38, 0.06, 0, 1.18, 0, 0.012);
  screen.rotation.x = -0.35;
  box(screen, M.laser, 0.46, 0.30, 0.012, 0, 0, 0.032);
  // Engineer dressed in 21st-c. hi-vis neon safety vest, ANSI white hard hat & safety glasses!
  const engineer = worker(root, M, -1.95, 0.06, 1.88, Math.PI, 0.62, 'clothDark', 'I.9');

  const cutSparks = sparkBurst(root, 110, '#67e8f9', 0.04, 1.35, 3.2);
  const weldSparks = sparkBurst(root, 95, '#ffbb55', 0.042, 1.45, 3.2);

  ex(gantry, 0, 0.85, 0); ex(cutNode, 0, 0.95, 0); ex(robotBase, 0.65, 0, -0.35);
  const fCut = arrow(forces, V(-0.78, 2.05, 0), V(0, -1, 0), 0.65, 0x22d3ee);
  const fWeld = arrow(forces, V(1.45, 1.55, 0.85), V(0, -1, 0), 0.55, 0xffb347);

  return {
    root, forces, explode,
    view: { pos: [4.3, 3.25, 4.9], target: [0.1, 0.95, 0.15] },
    update: ({ t, phase, p }) => {
      // Phase 0: optical zeroing · Phase 1: CNC laser/plasma cut · Phase 2: 6-axis robotic welding · Phase 3: DfMA extraction
      const cutting = phase === 1;
      const welding = phase === 2;
      const a = t * 1.9;
      const gx = cutting ? Math.cos(a) * 0.42 : phase === 0 ? lerp(-0.8, 0, ease(p)) : 0.72;
      const gz = cutting ? Math.sin(a) * 0.42 : 0;
      gantry.position.x = gx;
      laserCarriage.position.z = gz;
      plasmaBeam.visible = cutting || phase === 0;
      plasmaGlow.intensity = cutting ? 3.2 + Math.sin(t * 48) * 1.2 : phase === 0 ? 1.0 : 0;
      cutSparks.update(t, V(-0.78 + gx, 0.96, gz), cutting);
      kerf.visible = phase >= 1;
      (kerf.material as THREE.MeshStandardMaterial).emissiveIntensity = cutting ? 2.8 : 0.35;

      // Articulated 6-axis industrial robot kinematics
      turret.rotation.y = welding ? -0.35 + Math.sin(t * 2.2) * 0.25 : Math.sin(t * 0.6) * 0.25 - 0.8;
      shoulder.rotation.x = welding ? 0.52 + Math.sin(t * 2.2) * 0.08 : 0.22;
      elbow.rotation.x = welding ? 1.25 - Math.sin(t * 2.2) * 0.1 : 0.95;
      weldBead.visible = phase >= 2;
      weldBead.material = phase === 3 ? M.steel : M.glowHot;
      weldSparks.update(t, V(1.45 + Math.sin(t * 4) * 0.08, 0.82, 0.85), welding);

      // Phase 3: extracted DfMA node rises cleanly for inspection
      cutNode.visible = phase === 3;
      cutNode.position.y = phase === 3 ? 0.88 + Math.sin(ease(p) * Math.PI) * 0.75 : 0.88;
      cutNode.rotation.y = phase === 3 ? ease(p) * 0.8 : 0;

      // Engineer typing / monitoring CNC console
      engineer.armL.rotation.x = -0.85 + Math.sin(t * 3) * 0.06;
      engineer.armR.rotation.x = -0.85 - Math.sin(t * 3.5) * 0.08;
      engineer.head.rotation.y = cutting ? -0.35 : welding ? -0.65 : 0;
      fCut.visible = cutting;
      fWeld.visible = welding;
      void steelBlank;
    },
  };
};

/**
 * OVERHAULED Era I.9 Tool 01/03: Terrestrial LiDAR Scanner + Autonomous Quadcopter Survey Drone + BIM Digital Twin Point Cloud.
 */
export const digitalLidarCnc: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Surveyed architectural facade target (stone archway + contemporary steel frame)
  const targetBldg = group(root, 1.15, 0, -0.65);
  chamferBox(targetBldg, M.limestone, 2.3, 1.65, 0.26, 0, 0.825, 0, 0.025);
  chamferBox(targetBldg, M.stoneDark, 0.85, 1.12, 0.30, 0, 0.56, 0.02, 0.015);
  iBeam(targetBldg, M, 1.72, 0.16, 0.16, 0.018, -1.05, 0, 0.22);
  iBeam(targetBldg, M, 1.72, 0.16, 0.16, 0.018, 1.05, 0, 0.22);

  // Carbon-fiber terrestrial LiDAR tripod + dual-lens optical laser scanner
  const tri = group(root, -1.65, 0, 0.85);
  [0, 2.1, 4.2].forEach((a) => {
    beam(tri, M.rubber, V(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42), V(0, 1.12, 0), 0.022);
    cone(tri, M.steel, 0.028, 0.08, Math.cos(a) * 0.42, 0.04, Math.sin(a) * 0.42, 8).rotation.x = Math.PI;
  });
  cyl(tri, M.iron, 0.11, 0.12, 0.08, 0, 1.14, 0, 18);
  const head = group(tri, 0, 1.32, 0);
  chamferBox(head, M.robot, 0.22, 0.28, 0.16, 0, 0, 0, 0.02);
  cyl(head, M.rubber, 0.068, 0.068, 0.08, 0, 0.02, 0.08, 18).rotation.x = Math.PI / 2;
  sph(head, M.glass, 0.055, 0, 0.02, 0.11, 14);
  const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 2.8, 0.015, 40, 1, true, 0, 0.55), M.laser);
  fan.rotation.z = Math.PI / 2;
  head.add(fan);

  // Hovering 4-Rotor Photogrammetry Survey Drone with spinning rotors & optical gimbal!
  const drone = group(root, 0.2, 2.25, 0.9);
  chamferBox(drone, M.rubber, 0.26, 0.09, 0.26, 0, 0, 0, 0.02);
  sph(drone, M.glass, 0.055, 0, -0.07, 0.08, 12);
  const rotors: THREE.Object3D[] = [];
  [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]].forEach(([rx, rz]) => {
    beam(drone, M.steel, V(0, 0, 0), V(rx, 0.03, rz), 0.015);
    const rot = box(drone, M.accent, 0.26, 0.008, 0.028, rx, 0.06, rz);
    rotors.push(rot);
  });
  const droneBeam = cone(drone, M.laser, 0.65, 1.5, 0, -0.82, 0, 18);

  // Dense multi-color BIM 3D point cloud twin floating over target building
  const cloud = pointCloud(root, 1100, '#38e8ff', 0.03, (i) => {
    const r = i / 1100;
    if (r < 0.65) {
      return V(1.15 + (Math.random() - 0.5) * 2.4, 0.05 + Math.random() * 1.7, -0.65 + (Math.random() - 0.5) * 0.4);
    }
    return V((Math.random() - 0.5) * 3.8, 0.04, (Math.random() - 0.5) * 2.6);
  });

  // Modern 21st-c. BIM surveyor in hi-vis reflective vest & white hard hat holding rugged field tablet
  const surveyor = worker(root, M, -2.15, 0, 1.38, Math.PI / 3.2, 0.62, 'clothDark', 'I.9');
  chamferBox(surveyor.armR, M.rubber, 0.28, 0.20, 0.025, 0.14, -0.52, 0.12, 0.005).rotation.x = -0.65;

  ex(targetBldg, 0.6, 0, -0.5); ex(drone, 0, 0.7, 0);
  const fScan = arrow(forces, V(-1.65, 1.35, 0.85), V(1, -0.15, -0.55), 0.95, 0x22d3ee);
  return {
    root, forces, explode,
    view: { pos: [3.8, 3.0, 4.7], target: [0.05, 1.0, 0.1] },
    update: ({ t, phase, p }) => {
      head.rotation.y = phase <= 1 ? t * 2.4 : Math.sin(t * 0.8) * 0.5 - 0.6;
      fan.visible = phase === 0 || phase === 1;
      rotors.forEach((r, i) => { r.rotation.y = t * (i % 2 ? 32 : -32); });
      drone.position.set(
        0.5 + Math.sin(t * 0.85) * 1.15,
        2.15 + Math.sin(t * 2.4) * 0.12,
        0.45 + Math.cos(t * 0.85) * 0.65,
      );
      drone.rotation.y = -t * 0.85;
      droneBeam.visible = phase === 0 || phase === 1;

      cloud.visible = phase >= 0;
      const drawN = phase === 0 ? Math.floor(ease(p) * 1100) : 1100;
      cloud.geometry.setDrawRange(0, drawN);
      (cloud.material as THREE.PointsMaterial).color.set(phase === 2 ? '#fbbf24' : phase === 3 ? '#4ade80' : '#38e8ff');

      surveyor.armR.rotation.x = -0.82;
      surveyor.armL.rotation.x = -0.68;
      fScan.visible = phase <= 1;
    },
  };
};

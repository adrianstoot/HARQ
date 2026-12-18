import * as THREE from 'three';
import {
  animatePull, animateStrike, animateWalk, arrow, beam, box, cone, cyl, ease, extrude, group, lerp,
  pointCloud, setBeam, sph, timber, torus, V, win, worker, type Mats,
} from './kit';
import { makeModel, type LabBuilder } from './types';

/* ═══════════════════ HAND TOOLS & SURVEY INSTRUMENTS (14 MODELS) ═══════════════════ */

export const doleritePounder: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Granite bedrock with obelisk being freed by trenches
  box(root, M.granite, 5.2, 0.5, 3.0, 0, 0.25, 0);
  const obelisk = box(root, M.granite, 3.6, 0.55, 0.7, 0, 0.78, 0);
  const trenchL = box(root, M.stoneDark, 3.9, 0.02, 0.32, 0, 0.51, 0.55);
  const trenchR = box(root, M.stoneDark, 3.9, 0.02, 0.32, 0, 0.51, -0.55);
  const layout = box(root, M.accent, 3.7, 0.012, 0.012, 0, 1.07, 0.36);
  const layout2 = box(root, M.accent, 3.7, 0.012, 0.012, 0, 1.07, -0.36);
  const crew = [-1.2, 0, 1.2].map((x) => worker(root, M, x, 0.5, 1.05, Math.PI, 0.5));
  const balls = crew.map((w) => sph(root, M.stoneDark, 0.13, w.g.position.x, 1.3, 0.72, 14));
  const fire = box(root, M.glowFire, 3.6, 0.08, 0.2, 0, 0.56, -0.55);
  const lever = timber(root, M.woodDark, V(2.0, 0.55, -1.2), V(1.2, 0.6, -0.2), 0.08);
  const dust = pointCloud(root, 120, '#d9c4a8', 0.03, () => V((Math.random() - 0.5) * 3.6, 0.6 + Math.random() * 0.4, 0.55 + (Math.random() - 0.5) * 0.3));
  ex(obelisk, 0, 0.9, 0);
  const fImpact = arrow(forces, V(0, 1.6, 0.72), V(0, -1, 0), 0.7, 0xffb347);
  const fLever = arrow(forces, V(1.5, 0.4, -0.9), V(0, 1, 0), 0.6, 0x22d3ee);
  return {
    root, forces, explode,
    view: { pos: [4.8, 3.4, 5.2], target: [0, 0.7, 0] },
    update: ({ t, phase, p }) => {
      layout.visible = layout2.visible = phase === 0 || phase === 1;
      (layout.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + Math.sin(t * 5) * 0.3;
      const depth = phase === 0 ? 0.02 : phase === 1 ? lerp(0.02, 0.42, ease(p)) : 0.42;
      trenchL.scale.y = trenchR.scale.y = depth / 0.02;
      trenchL.position.y = trenchR.position.y = 0.52 + 0.01 - depth / 2 + 0.3;
      crew.forEach((w, i) => {
        const k = ((t * 1.6 + i * 0.33) % 1);
        if (phase === 1) {
          animateStrike(w, k);
          balls[i].position.y = 0.75 + Math.abs(Math.sin(k * Math.PI)) * 0.85;
        } else { w.armL.rotation.x = w.armR.rotation.x = -0.4; balls[i].position.y = 0.72; }
      });
      dust.visible = phase === 1;
      dust.rotation.y = Math.sin(t) * 0.02;
      fire.visible = phase === 2;
      (fire.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.2 + Math.sin(t * 18) * 0.6;
      const lift = phase === 3 ? ease(p) * 0.25 : 0;
      obelisk.position.y = 0.78 + lift;
      obelisk.rotation.z = phase === 3 ? -ease(p) * 0.04 : 0;
      setBeam(lever, V(2.1, 0.55 + lift * 2.4, -1.2), V(1.1, 0.6 - lift * 0.4, -0.2));
      fImpact.visible = phase === 1; fLever.visible = phase === 3;
    },
  };
};

export const bronzeChisel: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  box(root, M.woodDark, 2.2, 0.5, 1.4, 0, 0.25, 0);
  const block = box(root, M.limestone, 1.8, 0.9, 1.1, 0, 0.95, 0);
  const boss = box(root, M.limestone, 1.3, 0.22, 0.7, 0, 1.5, 0);
  const margin = box(root, M.accent, 1.8, 0.015, 1.1, 0, 1.405, 0);
  const chisel = group(root, 0.3, 1.75, 0.15);
  cyl(chisel, M.bronze, 0.035, 0.035, 0.6, 0, 0.3, 0, 12);
  cone(chisel, M.bronze, 0.05, 0.12, 0, -0.04, 0, 4).rotation.y = Math.PI / 4;
  chisel.rotation.z = 0.7;
  const mallet = group(root, 0.65, 2.15, 0.15);
  cyl(mallet, M.woodLight, 0.12, 0.14, 0.3, 0, 0, 0, 16).rotation.z = Math.PI / 2;
  cyl(mallet, M.woodDark, 0.025, 0.025, 0.55, 0.0, -0.3, 0, 8);
  const ruler = box(root, M.woodLight, 2.0, 0.04, 0.08, 0, 1.43, 0.9);
  const ochre = box(root, M.compression, 1.8, 0.005, 0.06, 0, 1.415, 0);
  const chips = pointCloud(root, 60, '#efe3c6', 0.035, () => V(0.2 + Math.random() * 0.6, 1.5 + Math.random() * 0.4, (Math.random() - 0.5) * 0.6));
  const mason = worker(root, M, 1.25, 0, 0.5, -Math.PI / 2.4, 0.62);
  ex(boss, 0, 0.6, 0);
  const fAxis = arrow(forces, V(0.85, 2.4, 0.15), V(-0.64, -0.77, 0), 0.7, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [3.2, 2.8, 3.6], target: [0, 1.2, 0] },
    update: ({ t, phase, p }) => {
      margin.visible = phase === 0;
      const k = (t * 2.2) % 1;
      const strike = Math.pow(Math.sin(k * Math.PI), 4);
      mallet.rotation.z = phase >= 1 && phase <= 2 ? -0.9 + strike * 1.1 : -0.3;
      mallet.position.y = 2.15 - (phase >= 1 && phase <= 2 ? strike * 0.15 : 0);
      chisel.position.x = phase === 1 ? lerp(0.5, -0.5, (t * 0.25) % 1) : 0.3;
      const bossH = phase === 0 ? 0.22 : phase === 1 ? lerp(0.22, 0.03, ease(p)) : 0.02;
      boss.scale.y = bossH / 0.22;
      boss.position.y = 1.4 + bossH / 2;
      (chisel.children[0] as THREE.Mesh).material = phase === 2 && Math.sin(t * 12) > 0 ? M.glowHot : M.bronze;
      chips.visible = phase === 1;
      ruler.position.z = phase === 3 ? lerp(0.9, -0.9, ease(p)) : 0.9;
      ruler.visible = phase === 3;
      ochre.visible = phase === 3;
      ochre.scale.z = phase === 3 ? ease(p) : 0;
      animateStrike(mason, phase >= 1 && phase <= 2 ? k : 0.75);
      fAxis.visible = phase === 1 || phase === 2;
    },
  };
};

export const tubularDrill: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  const block = box(root, M.granite, 2.4, 1.0, 1.8, 0, 0.5, 0);
  const tubeG = group(root, 0, 1.0, 0);
  const tube = cyl(tubeG, M.copper, 0.32, 0.32, 1.1, 0, 0.55, 0, 40, true);
  (tube.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  cyl(tubeG, M.woodDark, 0.05, 0.05, 0.9, 0, 1.5, 0, 10);
  const weight = box(tubeG, M.stoneDark, 0.55, 0.3, 0.55, 0, 2.0, 0);
  const bow = group(root, 0, 2.0, 0);
  const bowStick = torus(bow, M.woodDark, 1.0, 0.035, 0, 0, 0.6, Math.PI * 0.5, 8, 24);
  bowStick.rotation.set(Math.PI / 2, 0, Math.PI * 0.75);
  const str1 = beam(bow, M.rope, V(-0.7, 0, 0.3), V(0, 0, 0.06), 0.01);
  const str2 = beam(bow, M.rope, V(0.7, 0, 0.3), V(0, 0, 0.06), 0.01);
  const core = cyl(root, M.granite, 0.29, 0.29, 0.7, 0, 0.65, 0, 32);
  const sand = pointCloud(root, 140, '#f3e6c5', 0.025, (i) => { const a = (i / 140) * Math.PI * 2; return V(Math.cos(a) * 0.36, 1.02 + Math.random() * 0.05, Math.sin(a) * 0.36); });
  const groove = torus(root, M.stoneDark, 0.32, 0.03, 0, 1.005, 0, Math.PI * 2, 6, 48);
  groove.rotation.x = Math.PI / 2;
  const driller = worker(root, M, 1.4, 0, 0.2, -Math.PI / 2, 0.62);
  ex(tubeG, 0, 1.4, 0); ex(core, 0, 0.0, 1.6);
  const fDown = arrow(forces, V(0.55, 2.6, 0), V(0, -1, 0), 0.8, 0xef4444);
  const fRot = arrow(forces, V(0.45, 1.3, 0.45), V(-1, 0, 1), 0.5, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [3.4, 3.0, 3.6], target: [0, 1.1, 0] },
    update: ({ t, phase, p }) => {
      const depth = phase <= 1 ? (phase === 1 ? ease(p) * 0.35 : 0) : phase === 2 ? 0.35 + ease(p) * 0.4 : 0.75;
      const spinning = phase === 1 || phase === 2;
      tubeG.position.y = 1.0 - depth;
      tube.rotation.y = spinning ? Math.sin(t * 9) * 1.4 : 0;
      bow.position.y = 2.0 - depth + 0.2;
      bow.position.x = spinning ? Math.sin(t * 9) * 0.45 : 0;
      sand.visible = phase >= 0 && phase <= 2;
      sand.position.y = -depth * 0.2;
      groove.visible = phase >= 1;
      core.visible = phase === 3;
      core.position.y = phase === 3 ? 0.65 + ease(p) * 0.9 : 0.65;
      tubeG.visible = phase !== 3 || p < 0.25;
      animatePull(driller, spinning ? t * 2.2 : 0, 4);
      void block; void weight; void str1; void str2;
      fDown.visible = spinning; fRot.visible = spinning;
    },
  };
};

export const carpenterAdze: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  [-1.1, 1.1].forEach((x) => {
    timber(root, M.woodDark, V(x - 0.2, 0, 0.3), V(x, 0.7, 0), 0.07);
    timber(root, M.woodDark, V(x + 0.2, 0, -0.3), V(x, 0.7, 0), 0.07);
  });
  const beamLog = box(root, M.wood, 3.2, 0.36, 0.42, 0, 0.9, 0);
  const sap = box(root, M.woodLight, 3.2, 0.08, 0.44, 0, 1.11, 0);
  const chalk = box(root, M.compression, 3.2, 0.006, 0.01, 0, 1.152, 0.12);
  const adze = group(root, 0.4, 1.4, 0.5);
  timber(adze, M.woodDark, V(0, 0, 0), V(0, 0.7, 0.0), 0.05);
  timber(adze, M.woodDark, V(0, 0, 0), V(-0.2, -0.1, 0), 0.05);
  box(adze, M.bronze, 0.18, 0.03, 0.14, -0.27, -0.12, 0);
  const saw = group(root, -0.4, 1.3, 0);
  box(saw, M.copper, 0.9, 0.12, 0.01, 0, 0, 0);
  box(saw, M.woodDark, 0.18, 0.08, 0.05, 0.54, 0.02, 0);
  const tenon = box(root, M.woodLight, 0.9, 0.36, 0.42, 2.2, 0.9, 0);
  const mortise = box(root, M.woodDark, 0.2, 0.18, 0.2, 1.5, 0.9, 0);
  const shavings = pointCloud(root, 70, '#e8c48c', 0.04, () => V((Math.random() - 0.5) * 2.4, 1.15 + Math.random() * 0.3, 0.2 + Math.random() * 0.4));
  const carpenter = worker(root, M, 0.5, 0, 1.1, Math.PI, 0.62);
  ex(sap, 0, 0.6, 0); ex(tenon, 0.8, 0, 0);
  const fArc = arrow(forces, V(0.2, 1.6, 0.5), V(-1, -0.6, 0), 0.6, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [3.2, 2.6, 4.0], target: [0.2, 1.0, 0] },
    update: ({ t, phase, p }) => {
      chalk.visible = phase === 0;
      const k = (t * 1.8) % 1;
      adze.visible = phase === 1;
      adze.rotation.z = phase === 1 ? -0.8 + Math.sin(k * Math.PI * 2) * 0.8 : 0;
      adze.position.x = phase === 1 ? lerp(1.2, -1.2, p) : 0.4;
      sap.scale.x = phase === 1 ? 1 - ease(p) : phase > 1 ? 0.001 : 1;
      sap.position.x = phase === 1 ? -1.6 * ease(p) : 0;
      shavings.visible = phase === 1;
      saw.visible = phase === 2;
      saw.position.x = -0.4 + Math.sin(t * 6) * 0.25;
      saw.position.y = phase === 2 ? 1.3 - ease(p) * 0.25 : 1.3;
      mortise.visible = phase === 3;
      tenon.visible = phase === 3;
      tenon.position.x = phase === 3 ? lerp(2.4, 2.0, ease(p)) : 2.4;
      animateStrike(carpenter, phase === 1 ? k : 0.75);
      void beamLog;
      fArc.visible = phase === 1;
    },
  };
};

export const royalCubitLevel: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  box(root, M.sand, 6, 0.05, 4.5, 0, 0.025, 0);
  // A-frame level
  const aFrame = group(root, -1.2, 0.05, 0.4);
  timber(aFrame, M.woodLight, V(-0.6, 0, 0), V(0, 1.2, 0), 0.05);
  timber(aFrame, M.woodLight, V(0.6, 0, 0), V(0, 1.2, 0), 0.05);
  timber(aFrame, M.woodLight, V(-0.3, 0.6, 0), V(0.3, 0.6, 0), 0.04);
  const notch = box(aFrame, M.accent, 0.02, 0.06, 0.06, 0, 0.6, 0.03);
  const plumb = group(aFrame, 0, 1.18, 0);
  beam(plumb, M.rope, V(0, 0, 0), V(0, -0.8, 0), 0.006);
  cone(plumb, M.bronze, 0.04, 0.1, 0, -0.85, 0, 12).rotation.x = Math.PI;
  // Royal cubit rod
  const rod = group(root, 0.9, 0.1, 1.4);
  box(rod, M.woodDark, 0.524 * 2.5, 0.04, 0.06, 0, 0, 0);
  for (let i = 0; i <= 28; i++) box(rod, i % 4 === 0 ? M.gold : M.plaster, 0.006, 0.042, i % 4 === 0 ? 0.064 : 0.04, -0.655 + i * (1.31 / 28), 0.002, 0);
  // Merkhet sighting pair + star
  const merkhet = group(root, 1.6, 0.05, -1.2);
  cyl(merkhet, M.woodDark, 0.025, 0.025, 1.3, 0, 0.65, 0, 8);
  beam(merkhet, M.rope, V(0.08, 1.3, 0), V(0.08, 0.6, 0), 0.005);
  const star = sph(root, M.accent, 0.08, 1.6, 3.6, -3.0, 12);
  const sight = beam(root, M.laser, V(1.6, 1.25, -1.2), V(1.6, 3.6, -3.0), 0.008);
  // Cord layout square
  const corners = [V(-2, 0.07, -1.6), V(2, 0.07, -1.6), V(2, 0.07, 1.8), V(-2, 0.07, 1.8)];
  const cords = corners.map((c, i) => beam(root, M.rope, c, corners[(i + 1) % 4], 0.008));
  corners.forEach((c) => cyl(root, M.woodDark, 0.025, 0.025, 0.25, c.x, 0.15, c.z, 8));
  const surveyor = worker(root, M, 2.1, 0.05, -1.0, -Math.PI / 2, 0.6);
  ex(plumb, 0, 0.6, 0); ex(rod, 0, 0.5, 0);
  const fGrav = arrow(forces, V(-1.2, 1.1, 0.55), V(0, -1, 0), 0.55, 0x22d3ee);
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.8, 5.0], target: [0, 0.8, 0] },
    update: ({ t, phase, p }) => {
      star.visible = sight.visible = phase === 0;
      (star.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.4 + Math.sin(t * 4) * 0.6;
      cords.forEach((c, i) => {
        const k = phase === 1 ? win(p, i * 0.25, i * 0.25 + 0.25) : phase > 1 ? 1 : 0;
        const a = corners[i]; const b = corners[(i + 1) % 4];
        setBeam(c, a, a.clone().lerp(b, Math.max(0.001, k)));
        c.visible = k > 0.001;
      });
      const swing = phase === 2 ? Math.sin(t * 3) * 0.35 * (1 - ease(p)) : 0;
      plumb.rotation.z = swing;
      (notch.material as THREE.MeshStandardMaterial).emissiveIntensity = phase === 2 && p > 0.85 ? 2.4 : 0.55;
      rod.position.x = phase === 3 ? lerp(0.9, -0.9, ease(p)) : 0.9;
      animateWalk(surveyor, phase === 3 ? t : 0, 0.3, 4);
      fGrav.visible = phase === 2;
    },
  };
};

export const brickMoldKiln: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  box(root, M.sand, 6, 0.04, 4, 0, 0.02, 0);
  const heap = sph(root, M.clay, 0.6, -2.0, 0.0, 0.8, 18);
  heap.scale.y = 0.5;
  const straw = pointCloud(root, 80, '#e9cf7a', 0.03, () => V(-2.0 + (Math.random() - 0.5) * 0.9, 0.05 + Math.random() * 0.3, 0.8 + (Math.random() - 0.5) * 0.9));
  const mold = group(root, -0.6, 0.1, 0.8);
  box(mold, M.woodDark, 0.36, 0.1, 0.04, 0, 0, 0.18);
  box(mold, M.woodDark, 0.36, 0.1, 0.04, 0, 0, -0.18);
  box(mold, M.woodDark, 0.04, 0.1, 0.36, 0.18, 0, 0);
  box(mold, M.woodDark, 0.04, 0.1, 0.36, -0.18, 0, 0);
  const bricks: THREE.Mesh[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) bricks.push(box(root, M.clay, 0.32, 0.08, 0.32, 0.1 + c * 0.38, 0.08, 0.2 + r * 0.38));
  const stamp = group(root, 0.1, 0.5, 0.2);
  cyl(stamp, M.woodDark, 0.03, 0.03, 0.4, 0, 0.2, 0, 8);
  box(stamp, M.bronze, 0.14, 0.05, 0.14, 0, 0, 0);
  const kiln = group(root, 1.4, 0.04, -1.2);
  const dome = sph(kiln, M.brickDark, 0.9, 0, 0, 0, 24);
  dome.scale.y = 0.85;
  (dome.geometry as THREE.SphereGeometry).dispose();
  dome.geometry = new THREE.SphereGeometry(0.9, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const mouth = box(kiln, M.glowFire, 0.4, 0.35, 0.05, 0, 0.2, 0.86);
  const fired: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) fired.push(box(root, M.brick, 0.32, 0.08, 0.32, 2.6, 0.08 + i * 0.09, -0.3));
  const molder = worker(root, M, -0.6, 0.04, 1.4, Math.PI, 0.6);
  ex(kiln, 0, 0, -1.2); ex(mold, 0, 0.6, 0);
  const fPress = arrow(forces, V(-0.6, 0.9, 0.8), V(0, -1, 0), 0.5, 0xef4444);
  const fHeat = arrow(forces, V(1.4, 0.9, -1.2), V(0, 1, 0), 0.6, 0xff7a1a);
  return {
    root, forces, explode,
    view: { pos: [3.6, 3.4, 4.6], target: [0.2, 0.4, 0] },
    update: ({ t, phase, p, g }) => {
      straw.visible = phase === 0;
      straw.rotation.y = phase === 0 ? t * 0.8 : 0;
      mold.position.y = phase === 1 ? 0.1 + Math.abs(Math.sin(t * 3)) * 0.12 : 0.1;
      const shown = phase === 0 ? 0 : phase === 1 ? Math.floor(ease(p) * bricks.length) : bricks.length;
      bricks.forEach((b, i) => {
        b.visible = i < shown;
        b.material = phase >= 2 ? M.sandWet : M.clay;
      });
      stamp.visible = phase === 2;
      const idx = Math.floor(p * bricks.length) % bricks.length;
      if (phase === 2) {
        stamp.position.set(bricks[idx].position.x, 0.18 + Math.abs(Math.sin(t * 8)) * 0.2, bricks[idx].position.z);
      }
      kiln.visible = true;
      (mouth.material as THREE.MeshStandardMaterial).emissiveIntensity = phase === 3 ? 1.6 + Math.sin(t * 14) * 0.6 : 0.2;
      fired.forEach((b, i) => { b.visible = phase === 3 && i < Math.ceil(ease(p) * 5); });
      animatePull(molder, phase === 1 ? t : 0, 3);
      fPress.visible = phase === 1; fHeat.visible = phase === 3;
      void g;
    },
  };
};

export const quarryWedges: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  box(root, M.marble, 5, 0.6, 3, 0, 0.3, -0.2);
  const block = box(root, M.marble, 2.8, 0.9, 1.2, 0, 1.05, 0.3);
  const chanL = box(root, M.stoneDark, 0.12, 0.9, 1.3, -1.5, 1.05, 0.3);
  const chanR = box(root, M.stoneDark, 0.12, 0.9, 1.3, 1.5, 1.05, 0.3);
  const wedges: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const w = cone(root, M.iron, 0.07, 0.28, -1.2 + i * 0.3, 0.75, 0.92, 4);
    w.rotation.x = -Math.PI / 2;
    wedges.push(w);
  }
  const hammer = group(root, 0, 1.4, 1.2);
  box(hammer, M.iron, 0.18, 0.1, 0.1, 0, 0, 0);
  cyl(hammer, M.woodDark, 0.02, 0.02, 0.5, 0.0, -0.0, 0.25, 8).rotation.x = Math.PI / 2;
  const crack = box(root, M.accent, 2.8, 0.01, 0.02, 0, 0.62, 0.92);
  const mason = worker(root, M, 0, 0.6, 1.7, Math.PI, 0.6);
  ex(block, 0, 1.0, 0.6);
  const fT1 = arrow(forces, V(0, 0.62, 0.92), V(0, 1, 0), 0.55, 0x22d3ee);
  const fT2 = arrow(forces, V(0, 0.62, 0.92), V(0, -1, 0), 0.35, 0x22d3ee);
  return {
    root, forces, explode,
    view: { pos: [3.8, 3.0, 4.6], target: [0, 0.9, 0.3] },
    update: ({ t, phase, p }) => {
      chanL.visible = chanR.visible = true;
      chanL.scale.y = chanR.scale.y = phase === 0 ? Math.max(0.05, ease(p)) : 1;
      wedges.forEach((w, i) => {
        w.visible = phase >= 1;
        const set = phase === 1 ? win(p, i / 9, (i + 1) / 9) : 1;
        const tap = phase === 2 ? Math.max(0, Math.sin(t * 8 - i * 0.7)) * 0.05 : 0;
        w.position.z = 0.92 + (1 - set) * 0.4 + (phase >= 2 ? -0.06 * ease(phase === 2 ? p : 1) : 0) - tap;
      });
      const i = Math.floor((t * 1.6) % 9);
      hammer.visible = phase === 2;
      hammer.position.set(-1.2 + i * 0.3, 0.8 + Math.abs(Math.sin(t * 8)) * 0.3, 1.25);
      crack.visible = phase >= 2;
      crack.scale.x = phase === 2 ? Math.max(0.01, ease(p)) : 1;
      block.position.y = phase === 3 ? 1.05 + ease(p) * 0.18 : 1.05;
      block.position.z = phase === 3 ? 0.3 + ease(p) * 0.35 : 0.3;
      block.scale.set(phase === 3 ? 1 - ease(p) * 0.08 : 1, 1, phase === 3 ? 1 - ease(p) * 0.08 : 1);
      animateStrike(mason, phase === 2 ? (t * 1.6) % 1 : 0.75);
      fT1.visible = fT2.visible = phase === 2;
    },
  };
};

export const columnDrumLathe: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  box(root, M.marble, 1.8, 0.2, 1.8, 0, 0.1, 0);
  const drums: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const r0 = 0.5 - i * 0.022 + Math.sin((i / 5) * Math.PI) * 0.015;
    const d = group(root, 0, 0.2 + i * 0.42 + 0.21, 0);
    cyl(d, M.marble, r0 - 0.011, r0, 0.42, 0, 0, 0, 40);
    box(d, M.woodLight, 0.16, 0.06, 0.16, 0, 0.21, 0);
    cyl(d, M.woodDark, 0.02, 0.02, 0.14, 0, 0.21, 0, 8);
    drums.push(d);
  }
  const capital = group(root, 0, 2.95, 0);
  cyl(capital, M.marble, 0.52, 0.38, 0.18, 0, 0, 0, 40);
  box(capital, M.marble, 1.1, 0.12, 1.1, 0, 0.15, 0);
  const flutes = group(root, 0, 0, 0);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const f = box(flutes, M.stoneDark, 0.025, 2.5, 0.01, Math.cos(a) * 0.47, 1.47, Math.sin(a) * 0.47);
    f.rotation.y = -a + Math.PI / 2;
  }
  const template = box(root, M.accent, 0.02, 2.6, 0.06, 0.62, 1.5, 0);
  const grit = pointCloud(root, 80, '#f5f1e8', 0.02, (i) => { const a = (i / 80) * Math.PI * 2; return V(Math.cos(a) * 0.5, 0.62, Math.sin(a) * 0.5); });
  drums.forEach((d, i) => ex(d, 0, i * 0.35, 0));
  ex(capital, 0, 2.2, 0);
  const fAxis = arrow(forces, V(0, 3.4, 0), V(0, -1, 0), 0.6, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [3.0, 2.6, 3.2], target: [0, 1.5, 0] },
    update: ({ t, phase, p }) => {
      const visibleCount = phase <= 1 ? 2 : phase === 2 ? 2 + Math.ceil(ease(p) * 4) : 6;
      drums.forEach((d, i) => {
        d.visible = i < visibleCount;
        d.rotation.y = phase === 1 && i === 1 ? Math.sin(t * 4) * 0.9 : 0;
        (d.children[1] as THREE.Mesh).visible = phase === 0 || (phase === 1 && i <= 1);
      });
      capital.visible = phase === 3 || (phase === 2 && p > 0.95);
      grit.visible = phase === 1;
      template.visible = phase === 2;
      flutes.visible = phase === 3;
      flutes.children.forEach((f, i) => { f.visible = phase === 3 && i < Math.ceil(ease(p) * 20); });
      fAxis.visible = phase >= 2;
    },
  };
};

export const romanGroma: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  box(root, M.sand, 6.5, 0.04, 4.5, 0, 0.02, 0);
  const groma = group(root, -1.6, 0.04, 0.6);
  cyl(groma, M.iron, 0.025, 0.025, 1.6, 0, 0.8, 0, 8);
  timber(groma, M.woodDark, V(0, 1.55, 0), V(0.25, 1.55, 0), 0.04);
  const cross = group(groma, 0.25, 1.58, 0);
  timber(cross, M.woodLight, V(-0.45, 0, 0), V(0.45, 0, 0), 0.035);
  timber(cross, M.woodLight, V(0, 0, -0.45), V(0, 0, 0.45), 0.035);
  [[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].forEach(([x, z]) => {
    beam(cross, M.rope, V(x, 0, z), V(x, -0.75, z), 0.005);
    cone(cross, M.lead, 0.03, 0.08, x, -0.8, z, 10).rotation.x = Math.PI;
  });
  const sightX = beam(root, M.laser, V(-1.35, 1.58, 0.6), V(2.8, 1.58, 0.6), 0.008);
  const sightZ = beam(root, M.laser, V(-1.35, 1.58, 0.6), V(-1.35, 1.58, -2.0), 0.008);
  // Chorobates
  const chor = group(root, 1.0, 0.04, -1.0);
  box(chor, M.wood, 2.6, 0.1, 0.18, 0, 0.9, 0);
  const water = box(chor, M.water, 2.2, 0.03, 0.08, 0, 0.965, 0);
  [-1.1, -0.4, 0.4, 1.1].forEach((x) => timber(chor, M.woodDark, V(x, 0, 0), V(x, 0.85, 0), 0.06));
  const plumbs = [-1.0, 1.0].map((x) => { const pg = group(chor, x, 0.8, 0.12); beam(pg, M.rope, V(0, 0, 0), V(0, -0.5, 0), 0.004); sph(pg, M.lead, 0.025, 0, -0.52, 0, 8); return pg; });
  const rodG = group(root, 2.7, 0.04, -1.0);
  for (let i = 0; i < 8; i++) box(rodG, i % 2 ? M.plaster : M.compression, 0.06, 0.2, 0.04, 0, 0.1 + i * 0.2, 0);
  const levelLine = beam(root, M.tension, V(-0.3, 0.98, -1.0), V(2.7, 0.98, -1.0), 0.006);
  const surveyor = worker(root, M, -2.2, 0.04, 0.6, Math.PI / 2, 0.6);
  ex(cross, 0, 0.6, 0); ex(water, 0, 0.35, 0);
  const fZ = arrow(forces, V(-1.35, 2.1, 0.6), V(1, 0, 0), 0.8, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.4, 4.8], target: [0.3, 0.9, -0.2] },
    update: ({ t, phase, p }) => {
      cross.rotation.y = phase === 0 ? (1 - ease(p)) * 1.2 + Math.sin(t * 2) * 0.03 * (1 - p) : 0;
      sightX.visible = phase >= 1; sightZ.visible = phase >= 1;
      sightX.scale.y = phase === 1 ? Math.max(0.01, ease(p)) * 4.15 : 4.15;
      setBeam(sightX, V(-1.35, 1.58, 0.6), V(-1.35 + (phase === 1 ? ease(p) : 1) * 4.15, 1.58, 0.6));
      setBeam(sightZ, V(-1.35, 1.58, 0.6), V(-1.35, 1.58, 0.6 - (phase === 1 ? ease(p) : 1) * 2.6));
      water.scale.y = 1;
      water.rotation.z = phase === 2 ? Math.sin(t * 2) * 0.02 * (1 - ease(p)) : 0;
      plumbs.forEach((pl) => { pl.rotation.z = phase === 2 ? Math.sin(t * 3) * 0.25 * (1 - ease(p)) : 0; });
      levelLine.visible = phase === 3;
      setBeam(levelLine, V(-0.3, 0.98, -1.0), V(-0.3 + (phase === 3 ? ease(p) : 0.01) * 3.0, 0.98 - (phase === 3 ? ease(p) : 0) * 0.03, -1.0));
      animateWalk(surveyor, phase === 1 ? t : 0, 0.15, 3);
      fZ.visible = phase === 1;
    },
  };
};

export const stereotomyTemplate: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  const floor = box(root, M.plaster, 4.6, 0.04, 2.0, 0, 0.02, 1.0);
  const trace = torus(root, M.accent, 1.2, 0.012, 0, 0.05, 1.0, Math.PI, 6, 64);
  trace.rotation.x = -Math.PI / 2;
  const trace2 = torus(root, M.accent, 0.8, 0.01, 0, 0.05, 1.0, Math.PI, 6, 64);
  trace2.rotation.x = -Math.PI / 2;
  const tpl = group(root, -1.6, 0.06, 1.4);
  box(tpl, M.woodLight, 0.5, 0.02, 0.36, 0, 0, 0);
  // Centering + voussoirs (arch in XY at z = -0.8)
  const piersG = group(root, 0, 0, -0.8);
  box(piersG, M.limestone, 0.5, 1.0, 0.5, -1.0, 0.5, 0);
  box(piersG, M.limestone, 0.5, 1.0, 0.5, 1.0, 0.5, 0);
  const centering = group(piersG, 0, 1.0, 0);
  const cPts = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - i / 8); return V(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0); });
  cPts.slice(0, -1).forEach((pt, i) => timber(centering, M.wood, pt, cPts[i + 1], 0.06));
  timber(centering, M.woodDark, V(-0.78, 0, 0), V(0.78, 0, 0), 0.06);
  cPts.forEach((pt) => timber(centering, M.woodDark, V(pt.x * 0.4, 0, 0), pt, 0.04));
  const vous: THREE.Mesh[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1 - (i + 0.5) / n);
    const v = box(piersG, i === 4 ? M.marble : M.limestone, 0.36, 0.26, 0.42, Math.cos(a) * 0.98, 1.0 + Math.sin(a) * 0.98, 0);
    v.rotation.z = a - Math.PI / 2;
    v.userData.home = v.position.clone();
    vous.push(v);
  }
  const mason = worker(root, M, -2.0, 0.04, 1.8, Math.PI / 2, 0.6);
  vous.forEach((v, i) => ex(v, Math.cos(Math.PI * (1 - (i + 0.5) / n)) * 0.5, 0.4, 0.6));
  const fArch = arrow(forces, V(0, 2.4, -0.8), V(0, -1, 0), 0.5, 0xef4444);
  const fL = arrow(forces, V(-0.95, 1.2, -0.8), V(-0.4, -1, 0), 0.5, 0xef4444);
  const fR = arrow(forces, V(0.95, 1.2, -0.8), V(0.4, -1, 0), 0.5, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [3.4, 2.8, 4.4], target: [0, 0.9, 0] },
    update: ({ t, phase, p }) => {
      trace.scale.setScalar(phase === 0 ? Math.max(0.01, ease(p)) : 1);
      trace2.scale.setScalar(phase === 0 ? Math.max(0.01, ease(p)) : 1);
      tpl.visible = phase === 1 || phase === 2;
      tpl.position.set(lerp(-1.6, 0.8, phase === 1 ? ease(p) : 1), 0.06 + (phase === 2 ? Math.sin(t * 3) * 0.05 + 0.4 : 0), lerp(1.4, -0.4, phase === 2 ? ease(p) : 0));
      const shown = phase < 2 ? 0 : phase === 2 ? Math.floor(ease(p) * 4) : 4 + Math.ceil(ease(p) * 5);
      vous.forEach((v, i) => {
        const order = [0, 8, 1, 7, 2, 6, 3, 5, 4].indexOf(i);
        v.visible = order < shown;
        const home = v.userData.home as THREE.Vector3;
        const drop = phase === 3 && order === shown - 1 ? (1 - win(p, (order - 4) / 5, (order - 3) / 5)) * 0.6 : 0;
        v.position.set(home.x, home.y + drop, home.z);
      });
      animateWalk(mason, phase === 1 ? t : 0, 0.3, 4);
      void floor; void centering;
      fArch.visible = fL.visible = fR.visible = phase === 3 && p > 0.9;
    },
  };
};

export const baroqueSagoma: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  box(root, M.brick, 3.6, 2.2, 0.4, 0, 1.1, -0.4);
  const corbels: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) corbels.push(box(root, M.brickDark, 3.6, 0.12, 0.12 + i * 0.1, 0, 1.8 + i * 0.12, -0.14 + i * 0.05));
  const rail = box(root, M.woodLight, 3.8, 0.04, 0.05, 0, 1.68, 0.4);
  // Cornice profile (cyma + fillet) extruded along X
  const profile: [number, number][] = [[0, 0], [0.12, 0], [0.12, 0.05], [0.2, 0.08], [0.28, 0.16], [0.34, 0.26], [0.36, 0.34], [0.42, 0.36], [0.42, 0.42], [0, 0.42]];
  const corniceG = group(root, -1.8, 1.72, -0.2);
  const cornice = extrude(corniceG, M.plaster, profile, 3.6, 0, 0, 0);
  cornice.rotation.y = Math.PI / 2;
  cornice.position.x = 1.8;
  const sagoma = group(root, -1.8, 1.7, 0.1);
  extrude(sagoma, M.woodDark, [[-0.05, -0.05], [0.5, -0.05], [0.5, 0.5], [-0.05, 0.5]], 0.03, 0, 0, 0).rotation.y = Math.PI / 2;
  extrude(sagoma, M.steel, profile.map(([a, b]) => [a - 0.01, b] as [number, number]), 0.035, 0, 0.0, 0.0).rotation.y = Math.PI / 2;
  const plasterer = worker(root, M, -1.4, 0, 1.0, Math.PI, 0.6);
  ex(corniceG, 0, 0.3, 0.9); corbels.forEach((c, i) => ex(c, 0, 0, 0.2 + i * 0.15));
  const fSweep = arrow(forces, V(-1.4, 2.5, 0.2), V(1, 0, 0), 1.0, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [2.8, 2.4, 4.2], target: [0, 1.6, 0] },
    update: ({ t, phase, p }) => {
      corbels.forEach((c, i) => { c.visible = phase > 0 || ease(p) > i / 3; });
      rail.visible = phase >= 1;
      rail.scale.x = phase === 1 ? Math.max(0.01, ease(p)) : 1;
      const sweep = phase === 2 ? (t * 0.35) % 1 : phase === 3 ? ease(p) : 0;
      sagoma.visible = phase >= 2;
      sagoma.position.x = -1.8 + sweep * 3.6;
      corniceG.visible = phase >= 2;
      const grow = phase === 2 ? Math.max(0.02, (t * 0.35) % 1) : 1;
      corniceG.scale.x = phase === 2 ? grow : 1;
      cornice.material = phase === 3 && p > 0.4 ? M.marble : M.plaster;
      plasterer.g.position.x = -1.4 + sweep * 3.2;
      animatePull(plasterer, phase >= 2 ? t : 0, 3);
      fSweep.visible = phase >= 2;
    },
  };
};

export const steamRiveter: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  const plateA = box(root, M.iron, 1.6, 0.06, 1.0, 0, 1.2, 0);
  const plateB = box(root, M.iron, 1.6, 0.06, 1.0, 0.3, 1.26, 0.15);
  const flange = box(root, M.iron, 1.6, 0.6, 0.06, 0, 0.9, -0.47);
  timber(root, M.woodDark, V(-0.7, 0, 0), V(-0.7, 1.17, 0), 0.08);
  timber(root, M.woodDark, V(0.9, 0, 0), V(0.9, 1.17, 0), 0.08);
  const forge = group(root, -2.0, 0, 0.8);
  box(forge, M.iron, 0.6, 0.7, 0.5, 0, 0.35, 0);
  const coals = box(forge, M.glowHot, 0.5, 0.06, 0.4, 0, 0.72, 0);
  const rivet = group(root, -2.0, 0.85, 0.8);
  const shank = cyl(rivet, M.glowHot, 0.04, 0.04, 0.22, 0, 0, 0, 12);
  const headTop = sph(rivet, M.glowHot, 0.06, 0, 0.11, 0, 12);
  const headBot = sph(root, M.glowHot, 0.06, 0.3, 1.18, 0.15, 12);
  const gun = group(root, 0.3, 1.9, 0.15);
  cyl(gun, M.steel, 0.07, 0.07, 0.5, 0, 0, 0, 16);
  cyl(gun, M.rubber, 0.03, 0.03, 0.4, 0.12, 0.25, 0, 8).rotation.z = 0.8;
  const crew = [worker(root, M, -1.5, 0, 1.3, Math.PI / 1.4, 0.55), worker(root, M, 0.9, 1.29, 0.7, -Math.PI / 2, 0.5)];
  ex(plateB, 0, 0.5, 0); ex(plateA, 0, 0, 0); ex(flange, 0, -0.3, -0.3);
  const fClamp1 = arrow(forces, V(0.3, 1.7, 0.15), V(0, -1, 0), 0.35, 0xef4444);
  const fClamp2 = arrow(forces, V(0.3, 0.75, 0.15), V(0, 1, 0), 0.35, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [3.0, 2.6, 3.4], target: [-0.3, 1.1, 0.2] },
    update: ({ t, phase, p }) => {
      (coals.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.6 + Math.sin(t * 12) * 0.5;
      let pos = V(-2.0, 0.85, 0.8);
      if (phase === 1) {
        const k = ease(p);
        pos = V(lerp(-2.0, 0.3, k), lerp(0.85, 1.42, k) + Math.sin(k * Math.PI) * 0.8, lerp(0.8, 0.15, k));
      } else if (phase >= 2) pos = V(0.3, 1.42, 0.15);
      rivet.position.copy(pos);
      rivet.position.y = phase >= 2 ? 1.23 + 0.11 : pos.y;
      const coolK = phase === 3 ? ease(p) : 0;
      const mat = coolK > 0.6 ? M.iron : M.glowHot;
      shank.material = mat; headTop.material = mat; headBot.material = mat;
      headBot.visible = phase >= 2;
      headBot.scale.setScalar(phase === 2 ? Math.max(0.2, ease(p)) : 1);
      gun.visible = phase === 2;
      gun.position.y = 1.9 - Math.abs(Math.sin(t * 22)) * 0.06;
      animatePull(crew[0], phase === 1 ? t * 2 : 0, 4);
      fClamp1.visible = fClamp2.visible = phase === 3;
    },
  };
};

export const weldingVibrator: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  const form = group(root, 0, 0, 0);
  const wallA = box(form, M.woodLight, 2.4, 1.4, 0.04, 0, 0.7, 0.42);
  const wallB = box(form, M.woodLight, 2.4, 1.4, 0.04, 0, 0.7, -0.42);
  wallA.material = wallB.material = M.glass;
  const cage = group(root, 0, 0, 0);
  for (let i = 0; i < 4; i++) beam(cage, M.iron, V(-1.1, 0.25 + (i > 1 ? 0.9 : 0), i % 2 ? 0.25 : -0.25), V(1.1, 0.25 + (i > 1 ? 0.9 : 0), i % 2 ? 0.25 : -0.25), 0.02);
  for (let i = 0; i < 9; i++) {
    const x = -1.05 + i * 0.26;
    [[-0.25, 0.25], [0.25, 0.25]].forEach(() => null);
    beam(cage, M.iron, V(x, 0.25, -0.25), V(x, 1.15, -0.25), 0.01);
    beam(cage, M.iron, V(x, 0.25, 0.25), V(x, 1.15, 0.25), 0.01);
    beam(cage, M.iron, V(x, 1.15, -0.25), V(x, 1.15, 0.25), 0.01);
    beam(cage, M.iron, V(x, 0.25, -0.25), V(x, 0.25, 0.25), 0.01);
  }
  const concrete = box(root, M.concrete, 2.36, 1.3, 0.8, 0, 0.65, 0);
  const poker = group(root, 0.2, 1.6, 0);
  cyl(poker, M.steel, 0.04, 0.04, 0.7, 0, 0, 0, 12);
  cyl(poker, M.rubber, 0.015, 0.015, 0.8, 0, 0.7, 0, 6);
  // Steel H column with weld seam
  const hcol = group(root, 2.0, 0, -0.4);
  box(hcol, M.steel, 0.3, 2.2, 0.03, 0, 1.1, 0.14);
  box(hcol, M.steel, 0.3, 2.2, 0.03, 0, 1.1, -0.14);
  box(hcol, M.steel, 0.03, 2.2, 0.28, 0, 1.1, 0);
  const seam = box(hcol, M.glowHot, 0.32, 0.03, 0.32, 0, 1.4, 0);
  const spark = pointCloud(hcol, 60, '#fff2a8', 0.04, () => V((Math.random() - 0.5) * 0.5, 1.4 + (Math.random() - 0.5) * 0.4, 0.2 + Math.random() * 0.3));
  const welder = worker(root, M, 2.0, 0, 0.6, Math.PI, 0.6, 'clothDark');
  ex(form, 0, 0, 0); ex(wallA, 0, 0, 0.8); ex(wallB, 0, 0, -0.8); ex(hcol, 0.6, 0, 0);
  const fVib = arrow(forces, V(0.2, 1.3, 0.55), V(0, -1, 0), 0.5, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [3.6, 2.6, 3.8], target: [0.6, 0.8, 0] },
    update: ({ t, phase, p }) => {
      const fill = phase <= 0 ? 0 : phase === 1 ? ease(p) * 0.7 : phase === 2 ? 0.7 + ease(p) * 0.3 : 1;
      concrete.visible = fill > 0.01;
      concrete.scale.y = Math.max(0.01, fill);
      concrete.position.y = (1.3 * Math.max(0.01, fill)) / 2;
      seam.visible = phase === 1 || phase === 3;
      spark.visible = phase === 1;
      spark.rotation.y = t * 3;
      (seam.material as THREE.MeshStandardMaterial).emissiveIntensity = phase === 1 ? 2 + Math.sin(t * 40) : 0.3;
      seam.material = phase === 3 ? M.steel : M.glowHot;
      poker.visible = phase === 2;
      poker.position.set(0.2 + Math.sin(t * 0.8) * 0.8 + Math.sin(t * 60) * 0.01, 1.2 - Math.abs(Math.sin(t * 1.2)) * 0.6, Math.sin(t * 55) * 0.01);
      wallA.visible = wallB.visible = !(phase === 3 && p > 0.5);
      cage.visible = phase <= 2;
      fVib.visible = phase === 2;
      void welder;
    },
  };
};

export const digitalLidarCnc: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // LiDAR tripod
  const tri = group(root, -1.9, 0, 1.0);
  [0, 2.1, 4.2].forEach((a) => timber(tri, M.rubber, V(Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35), V(0, 1.1, 0), 0.03));
  const head = group(tri, 0, 1.2, 0);
  box(head, M.robot, 0.2, 0.22, 0.14, 0, 0, 0);
  sph(head, M.glass, 0.06, 0.0, 0.0, 0.09, 12);
  const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 2.6, 0.01, 40, 1, true, 0, 0.6), M.laser);
  fan.rotation.z = Math.PI / 2;
  head.add(fan);
  const cloud = pointCloud(root, 900, '#7dd3fc', 0.025, () => {
    const r = Math.random();
    if (r < 0.5) return V((Math.random() - 0.5) * 4, 0.02, (Math.random() - 0.5) * 3);
    return V((Math.random() - 0.5) * 3, Math.random() * 1.6, -1.4);
  });
  // CNC gantry over CLT panel
  const panel = box(root, M.clt, 2.2, 0.12, 1.2, 0.8, 0.5, 0.2);
  timber(root, M.steel, V(-0.4, 0, -0.6), V(-0.4, 0.44, -0.6), 0.08);
  timber(root, M.steel, V(2.0, 0, -0.6), V(2.0, 0.44, -0.6), 0.08);
  timber(root, M.steel, V(-0.4, 0, 1.0), V(-0.4, 0.44, 1.0), 0.08);
  timber(root, M.steel, V(2.0, 0, 1.0), V(2.0, 0.44, 1.0), 0.08);
  box(root, M.steel, 2.6, 0.06, 1.8, 0.8, 0.44, 0.2).material = M.iron;
  const gantry = group(root, 0.8, 0, 0.2);
  box(gantry, M.robot, 0.12, 1.0, 0.12, -1.3, 0.95, 0);
  box(gantry, M.robot, 0.12, 1.0, 0.12, 1.3, 0.95, 0);
  box(gantry, M.robot, 2.72, 0.14, 0.16, 0, 1.45, 0);
  const spindle = group(gantry, 0, 1.2, 0);
  box(spindle, M.steel, 0.16, 0.32, 0.16, 0, 0, 0);
  const bit = cyl(spindle, M.glowHot, 0.02, 0.02, 0.4, 0, -0.32, 0, 8);
  const path = box(root, M.accent, 1.6, 0.005, 0.04, 0.8, 0.565, 0.2);
  const piece = box(root, M.clt, 0.6, 0.12, 0.4, 0.8, 0.5, 0.2);
  ex(gantry, 0, 0.9, 0); ex(piece, 0, 1.0, 0);
  const fScan = arrow(forces, V(-1.9, 1.2, 1.0), V(1, -0.2, -1), 0.9, 0xff4a4a);
  return {
    root, forces, explode,
    view: { pos: [3.6, 3.0, 4.4], target: [0.2, 0.8, 0] },
    update: ({ t, phase, p }) => {
      head.rotation.y = t * 2.2;
      fan.visible = phase === 0;
      cloud.visible = phase <= 1;
      const drawN = phase === 0 ? Math.floor(ease(p) * 900) : 900;
      cloud.geometry.setDrawRange(0, drawN);
      (cloud.material as THREE.PointsMaterial).color.set(phase === 1 ? '#fbbf24' : '#7dd3fc');
      gantry.visible = phase >= 1;
      gantry.position.x = 0.8 + (phase === 2 ? Math.sin(t * 1.4) * 0.6 : 0);
      spindle.position.z = phase === 2 ? Math.cos(t * 2.1) * 0.4 : 0;
      spindle.position.y = phase === 2 ? 0.95 : 1.2;
      bit.rotation.y = t * 30;
      path.visible = phase === 1 || phase === 2;
      piece.visible = phase === 3;
      piece.position.y = phase === 3 ? 0.5 + Math.sin(ease(p) * Math.PI) * 0.6 : 0.5;
      piece.position.x = phase === 3 ? lerp(0.8, -0.6, ease(p)) : 0.8;
      fScan.visible = phase === 0;
      void panel;
    },
  };
};

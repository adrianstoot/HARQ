import * as THREE from 'three';
import {
  archTube, arrow, beam, box, chamferBox, cone, cyl, ease, group, lerp, rivetRow, setBeam, sph,
  timber, torus, V, worker, type Mats,
} from './kit';
import { makeModel, type LabBuilder } from './types';

/* ═══════════════════ ARCHITECTURAL STRUCTURAL SYSTEMS (11 MODELS) ═══════════════════ */

export const zigguratPyramidMasonry: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Stepped cutaway ziggurat / pyramid showing adobe+reed core, relieving chambers & outer skin
  const tiers: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const w = 3.8 - i * 0.78;
    const g = group(root, 0, 0.28 + i * 0.54, 0);
    box(g, M.clay, w * 0.88, 0.48, w * 0.88, 0, 0, 0); // adobe core
    box(g, M.woodLight, w * 0.91, 0.04, w * 0.91, 0, 0.25, 0); // reed mats
    box(g, M.brick, w, 0.48, 0.14, 0, 0, w / 2 - 0.07); // bitumen-fired outer skin front-back
    box(g, M.brick, w, 0.48, 0.14, 0, 0, -w / 2 + 0.07);
    box(g, M.brick, 0.14, 0.48, w, -w / 2 + 0.07, 0, 0);
    tiers.push(g);
    ex(g, 0, i * 0.48, 0);
  }
  // Cutaway granite chevron relieving chamber exposed on +X side
  const chamber = group(root, 0.65, 1.0, 0);
  box(chamber, M.granite, 0.88, 0.14, 0.76, 0, -0.35, 0);
  box(chamber, M.granite, 0.88, 0.14, 0.76, 0, 0.18, 0);
  timber(chamber, M.granite, V(-0.46, 0.24, 0), V(0, 0.75, 0), 0.18);
  timber(chamber, M.granite, V(0.46, 0.24, 0), V(0, 0.75, 0), 0.18);
  ex(chamber, 0.9, 0.4, 0);
  const f1 = arrow(forces, V(0, 2.75, 0), V(-0.42, -1, 0), 1.35, 0xef4444);
  const f2 = arrow(forces, V(0, 2.75, 0), V(0.42, -1, 0), 1.35, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [4.8, 3.6, 5.2], target: [0, 1.2, 0] },
    update: ({ phase, p }) => {
      const shown = phase === 0 ? 1 : phase === 1 ? 1 + Math.ceil(ease(p) * 2) : 4;
      tiers.forEach((tr, i) => { tr.visible = i < shown; });
      chamber.visible = phase >= 2;
      f1.visible = f2.visible = phase >= 2;
    },
  };
};

export const hypostyleLintel: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  box(root, M.stoneDark, 4.8, 0.16, 3.0, 0, 0.08, 0);
  const cols: THREE.Group[] = [];
  [-1.6, 0, 1.6].forEach((x) => {
    [-0.75, 0.75].forEach((z) => {
      const c = group(root, x, 0.16, z);
      cyl(c, M.limestone, 0.26, 0.3, 2.15, 0, 1.08, 0, 20);
      cyl(c, M.sand, 0.44, 0.26, 0.32, 0, 2.31, 0, 20); // papyrus capital
      box(c, M.limestone, 0.52, 0.16, 0.52, 0, 2.55, 0); // central bearing abacus
      cols.push(c);
    });
  });
  const lintels = [
    box(root, M.limestone, 1.65, 0.38, 0.48, -0.8, 2.98, -0.75),
    box(root, M.limestone, 1.65, 0.38, 0.48, 0.8, 2.98, -0.75),
    box(root, M.limestone, 1.65, 0.38, 0.48, -0.8, 2.98, 0.75),
    box(root, M.limestone, 1.65, 0.38, 0.48, 0.8, 2.98, 0.75),
  ];
  const roofSlabs = [-1.1, 0, 1.1].map((x) => box(root, M.sand, 0.92, 0.18, 1.98, x, 3.26, 0));
  lintels.forEach((l) => ex(l, 0, 0.65, 0));
  roofSlabs.forEach((s) => ex(s, 0, 1.25, 0));
  const fTop = arrow(forces, V(-0.4, 3.16, 1.05), V(-0.8, 0, 0), 0.75, 0xef4444);
  const fBot = arrow(forces, V(-0.8, 2.75, 1.05), V(1, 0, 0), 0.85, 0x22d3ee);
  const fCol = arrow(forces, V(0, 2.5, 1.08), V(0, -1, 0), 1.5, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [4.8, 3.4, 5.4], target: [0, 1.65, 0] },
    update: ({ phase, p }) => {
      cols.forEach((c) => {
        (c.children[1] as THREE.Mesh).visible = phase >= 1;
        (c.children[2] as THREE.Mesh).visible = phase >= 1;
      });
      lintels.forEach((l, i) => {
        l.visible = phase >= 2;
        l.position.y = phase === 2 ? lerp(3.65, 2.98, ease(Math.min(1, p * 1.4 - i * 0.1))) : 2.98;
      });
      roofSlabs.forEach((s, i) => { s.visible = phase === 3 && ease(p) > i * 0.25; });
      fTop.visible = fBot.visible = fCol.visible = phase >= 2;
    },
  };
};

export const greekAnathyrosisOrder: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Two dry-jointed Pentelic marble blocks showcasing anathyrosis band & double-T clamp in molten lead
  const bL = group(root, -0.88, 0.52, 0);
  chamferBox(bL, M.marble, 1.35, 0.92, 0.96, 0, 0, 0, 0.022);
  box(bL, M.stone, 0.03, 0.62, 0.66, 0.68, 0, 0); // recessed center
  box(bL, M.gold, 0.02, 0.92, 0.1, 0.68, 0, 0.43); // polished anathyrosis margin
  box(bL, M.gold, 0.02, 0.92, 0.1, 0.68, 0, -0.43);
  const bR = group(root, 0.88, 0.52, 0);
  chamferBox(bR, M.marble, 1.35, 0.92, 0.96, 0, 0, 0, 0.022);
  worker(root, M, -1.85, 0, 0.95, Math.PI / 3, 0.58);
  // Double-T iron clamp + molten lead casing dropping into mortise
  const clamp = group(root, 0, 1.02, 0);
  box(clamp, M.iron, 0.62, 0.05, 0.08, 0, 0, 0);
  box(clamp, M.iron, 0.08, 0.05, 0.34, -0.28, 0, 0);
  box(clamp, M.iron, 0.08, 0.05, 0.34, 0.28, 0, 0);
  const lead = box(root, M.lead, 0.7, 0.06, 0.42, 0, 0.97, 0);
  // Doric entablature (architrave + triglyph frieze + cornice) descending above
  const entab = group(root, 0, 1.65, 0);
  box(entab, M.marble, 2.9, 0.42, 0.98, 0, 0, 0);
  box(entab, M.marble, 2.9, 0.44, 0.94, 0, 0.43, 0);
  [-1.1, -0.36, 0.36, 1.1].forEach((x) => box(entab, M.stone, 0.24, 0.42, 0.98, x, 0.43, 0));
  box(entab, M.marble, 3.16, 0.18, 1.18, 0, 0.74, 0);
  ex(bL, -0.55, 0, 0); ex(bR, 0.55, 0, 0); ex(clamp, 0, 0.75, 0); ex(entab, 0, 1.1, 0);
  const fTieL = arrow(forces, V(-0.1, 1.2, 0.55), V(-1, 0, 0), 0.65, 0x22d3ee);
  const fTieR = arrow(forces, V(0.1, 1.2, 0.55), V(1, 0, 0), 0.65, 0x22d3ee);
  return {
    root, forces, explode,
    view: { pos: [3.8, 2.8, 4.4], target: [0, 1.1, 0] },
    update: ({ phase, p }) => {
      const gap = phase === 0 ? lerp(0.95, 0.68, ease(p)) : 0.68;
      bL.position.x = -gap; bR.position.x = gap;
      clamp.visible = phase >= 1;
      clamp.position.y = phase === 1 ? lerp(1.65, 1.0, ease(p)) : 1.0;
      lead.visible = phase >= 2;
      lead.material = phase === 2 && p < 0.6 ? M.glowHot : M.lead;
      entab.visible = phase === 3;
      entab.position.y = phase === 3 ? lerp(2.4, 1.19, ease(p)) : 1.65;
      fTieL.visible = fTieR.visible = phase >= 2;
    },
  };
};

export const romanConcreteDome: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Cutaway Pantheon rotunda & graded-aggregate coffered dome (half-section so interior coffers shine)
  const drum = group(root, 0, 0, 0);
  const wallOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 1.65, 36, 1, true, 0, Math.PI * 1.25), M.brick);
  wallOuter.position.y = 0.825;
  wallOuter.material.side = THREE.DoubleSide;
  drum.add(wallOuter);
  const wallCore = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.74, 1.62, 36, 1, false, 0, Math.PI * 1.25), M.concrete);
  wallCore.position.y = 0.81;
  drum.add(wallCore);
  // Embedded brick relieving arches on exterior drum
  const relArch = archTube(drum, M.brickDark, 1.1, 0.55, 0.05, false, 0, 0.72, 1.86);
  // Graded-density hemispherical dome shell (basalt -> tuff -> light volcanic pumice) + sunken coffers
  const domeG = group(root, 0, 1.62, 0);
  const bands = [
    { a0: 0.18, a1: 0.58, mat: M.stoneDark },
    { a0: 0.58, a1: 0.98, mat: M.concrete },
    { a0: 0.98, a1: 1.32, mat: M.limestone },
  ];
  bands.forEach((b, idx) => {
    const geo = new THREE.SphereGeometry(1.78, 36, 10, 0, Math.PI * 1.25, Math.PI / 2 - b.a1, b.a1 - b.a0);
    const mesh = new THREE.Mesh(geo, b.mat);
    mesh.material.side = THREE.DoubleSide;
    mesh.castShadow = true;
    domeG.add(mesh);
    ex(mesh, 0, 0.35 + idx * 0.42, 0);
  });
  // Glowing oculus compression ring + golden Pantheon sunbeam shaft + Roman master builder for scale
  const oculus = torus(domeG, M.gold, 0.44, 0.078, 0, 1.72, 0, Math.PI * 2, 14, 44);
  oculus.rotation.x = Math.PI / 2;
  const sunBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.78, 3.25, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }),
  );
  sunBeam.position.set(0.28, 0.25, 0.18);
  sunBeam.rotation.set(0.14, 0, -0.22);
  domeG.add(sunBeam);
  worker(root, M, -0.45, 0, 0.85, Math.PI / 5, 0.54);
  ex(oculus, 0, 1.6, 0);
  // Meridional compression & hoop arrows
  const fHoop = torus(forces, M.tension, 1.9, 0.025, 0, 1.65, 0, Math.PI * 1.25, 8, 40);
  fHoop.rotation.x = Math.PI / 2;
  const fComp = arrow(forces, V(0.55, 3.2, 0.55), V(0.6, -1, 0.6), 1.15, 0xef4444);
  void relArch;
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.4, 4.8], target: [0, 1.75, 0] },
    update: ({ phase, p }) => {
      wallCore.visible = phase >= 1;
      wallCore.scale.y = phase === 1 ? Math.max(0.05, ease(p)) : 1;
      domeG.children.forEach((ch, idx) => {
        if (idx < 3) ch.visible = phase >= 2 && (phase > 2 || ease(p) > idx * 0.3);
      });
      oculus.visible = phase === 3;
      fHoop.visible = fComp.visible = phase >= 2;
    },
  };
};

export const gothicFlyingButtress: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Nave clustered piers + side outer buttress piers weighted by pinnacles
  chamferBox(root, M.limestone, 0.44, 2.75, 0.44, -1.05, 1.375, 0, 0.022);
  chamferBox(root, M.limestone, 0.44, 2.75, 0.44, 1.05, 1.375, 0, 0.022);
  chamferBox(root, M.stone, 0.62, 2.55, 0.68, -2.55, 1.275, 0, 0.025);
  chamferBox(root, M.stone, 0.62, 2.55, 0.68, 2.55, 1.275, 0, 0.025);
  worker(root, M, 0, 0, 0.95, Math.PI, 0.56);
  // Pointed Gothic stone ribs + vault webbing
  const ribs = group(root, 0, 2.45, 0);
  archTube(ribs, M.marble, 2.1, 1.45, 0.08, true, 0, 0, 0);
  archTube(ribs, M.marble, 2.1, 1.45, 0.06, true, 0, 0, -0.75);
  archTube(ribs, M.marble, 2.1, 1.45, 0.06, true, 0, 0, 0.75);
  const web = archTube(ribs, M.limestone, 2.02, 1.38, 0.04, true, 0, 0, 0.35);
  // Double-tier flying buttresses bridging lateral thrust
  const flyers = group(root, 0, 0, 0);
  [[-1.08, -2.42], [1.08, 2.42]].forEach(([x0, x1]) => {
    beam(flyers, M.marble, V(x0, 2.85, 0), V(x1, 2.15, 0), 0.11);
    beam(flyers, M.marble, V(x0, 2.25, 0), V(x1, 1.55, 0), 0.09);
  });
  // Weighted stone pinnacles on outer buttresses
  const pins = [-2.55, 2.55].map((x) => cone(root, M.gold, 0.32, 1.15, x, 3.12, 0, 4));
  // Translucent stained-glass lancet wall liberated between piers
  const glass = box(root, M.glass, 0.05, 2.15, 1.25, -1.05, 1.3, 0);
  ex(ribs, 0, 0.85, 0); ex(flyers, 0, 0.35, 0.65); pins.forEach((p, i) => ex(p, i === 0 ? -0.5 : 0.5, 0.8, 0));
  // Live thrust line vectors flowing from vault -> flyer -> steepened by pinnacle into pier
  const fOutL = arrow(forces, V(-1.05, 2.95, 0.42), V(-1, -0.45, 0), 1.45, 0xef4444);
  const fOutR = arrow(forces, V(1.05, 2.95, 0.42), V(1, -0.45, 0), 1.45, 0xef4444);
  const fPinL = arrow(forces, V(-2.55, 3.65, 0.42), V(0, -1, 0), 0.95, 0xffb347);
  const fResL = arrow(forces, V(-2.55, 2.15, 0.42), V(-0.18, -1, 0), 1.65, 0x22d3ee);
  void web;
  return {
    root, forces, explode,
    view: { pos: [0.4, 3.0, 6.2], target: [0, 2.0, 0] },
    update: ({ phase, p }) => {
      ribs.visible = true;
      web.visible = phase >= 1;
      flyers.visible = phase >= 2;
      flyers.scale.setScalar(phase === 2 ? Math.max(0.05, ease(p)) : 1);
      pins.forEach((pin) => {
        pin.visible = phase === 3;
        pin.position.y = phase === 3 ? lerp(3.85, 3.12, ease(p)) : 3.12;
      });
      glass.visible = phase >= 2;
      fOutL.visible = fOutR.visible = phase >= 2;
      fPinL.visible = fResL.visible = phase === 3;
    },
  };
};

export const islamicTapialMuqarnas: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Left: Andalusian Tapial rammed-earth formwork (costales, agujas, lifts)
  const tapial = group(root, -1.35, 0, 0);
  const lifts = [0, 1, 2].map((i) => box(tapial, i % 2 ? M.clay : M.sandWet, 1.85, 0.46, 0.72, 0, 0.23 + i * 0.46, 0));
  const boards = group(tapial, 0, 1.15, 0);
  box(boards, M.wood, 2.05, 0.56, 0.06, 0, 0, 0.4);
  box(boards, M.wood, 2.05, 0.56, 0.06, 0, 0, -0.4);
  [-0.75, 0, 0.75].forEach((x) => {
    timber(boards, M.woodDark, V(x, -0.22, -0.58), V(x, -0.22, 0.58), 0.05); // agujas
    timber(boards, M.woodLight, V(x, -0.28, 0.45), V(x, 0.36, 0.45), 0.05); // costaleras
  });
  // Right: Modular corbeled Muqarnas stalactite dome transition + horseshoe arch
  const muq = group(root, 1.35, 0, 0);
  box(muq, M.brick, 0.36, 1.25, 0.36, -0.82, 0.625, -0.82);
  box(muq, M.brick, 0.36, 1.25, 0.36, 0.82, 0.625, -0.82);
  box(muq, M.brick, 0.36, 1.25, 0.36, -0.82, 0.625, 0.82);
  box(muq, M.brick, 0.36, 1.25, 0.36, 0.82, 0.625, 0.82);
  const tiers: THREE.Group[] = [];
  for (let t = 0; t < 4; t++) {
    const tg = group(muq, 0, 1.32 + t * 0.28, 0);
    const nCells = 12 - t * 2;
    const rad = 0.85 - t * 0.18;
    for (let k = 0; k < nCells; k++) {
      const a = (k / nCells) * Math.PI * 2;
      box(tg, t % 2 ? M.plaster : M.gold, 0.22, 0.28, 0.22, Math.cos(a) * rad, 0, Math.sin(a) * rad).rotation.y = -a;
    }
    tiers.push(tg);
    ex(tg, 0, t * 0.32, 0);
  }
  ex(boards, 0, 0.5, 0.7);
  const fRam = arrow(forces, V(-1.35, 2.05, 0), V(0, -1, 0), 0.7, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.2, 5.2], target: [0, 1.2, 0] },
    update: ({ t, phase, p }) => {
      boards.visible = phase <= 1;
      lifts.forEach((l, i) => { l.visible = phase > 0 || ease(p) > i * 0.3; });
      if (phase === 1) boards.position.y = 1.15 + Math.sin(t * 6) * 0.02;
      tiers.forEach((tg, i) => {
        tg.visible = phase >= 2 && (phase === 3 ? ease(p) > i * 0.22 : i < 2);
      });
      fRam.visible = phase === 1;
    },
  };
};

export const brunelleschiHerringbone: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Octagonal drum base
  cyl(root, M.marble, 1.75, 1.75, 0.85, 0, 0.425, 0, 8);
  // Double-shell octagonal masonry dome rising without centering
  const innerShell = group(root, 0, 0.85, 0);
  const outerShell = group(root, 0, 0.85, 0);
  const courses = 8;
  const courseMeshes: THREE.Group[] = [];
  for (let c = 0; c < courses; c++) {
    const u = c / courses;
    const r = lerp(1.62, 0.42, Math.pow(u, 1.35));
    const y = u * 2.15;
    const cg = group(innerShell, 0, y, 0);
    // Brick ring with vertical herringbone (spina pesce) locking bricks spiralling up
    const segs = 16;
    for (let s = 0; s < segs; s++) {
      const a = (s / segs) * Math.PI * 1.45; // cutaway section
      const isVertical = (s + c) % 4 === 0;
      const br = box(
        cg,
        isVertical ? M.gold : M.brick,
        isVertical ? 0.1 : 0.28,
        isVertical ? 0.26 : 0.12,
        0.24,
        Math.cos(a) * r,
        0,
        Math.sin(a) * r,
      );
      br.rotation.y = -a + Math.PI / 2;
    }
    courseMeshes.push(cg);
    ex(cg, 0, c * 0.16, 0);
  }
  // Outer protective shell ribs
  for (let r = 0; r < 5; r++) {
    const a = (r / 8) * Math.PI * 2;
    const rib = archTube(outerShell, M.marble, 3.65, 2.35, 0.075, true, 0, 0, 0);
    rib.rotation.y = a;
  }
  // Continuous stone & iron tension chains around lower haunch
  const chain1 = torus(root, M.iron, 1.78, 0.04, 0, 1.15, 0, Math.PI * 2, 8, 8);
  chain1.rotation.x = Math.PI / 2;
  const chain2 = torus(root, M.woodDark, 1.62, 0.045, 0, 1.65, 0, Math.PI * 2, 8, 8);
  chain2.rotation.x = Math.PI / 2;
  // Marble lantern locking the crown
  const lantern = group(root, 0, 3.05, 0);
  cyl(lantern, M.marble, 0.34, 0.38, 0.65, 0, 0.32, 0, 8);
  cone(lantern, M.gold, 0.32, 0.45, 0, 0.85, 0, 8);
  ex(lantern, 0, 1.15, 0);
  const fHoop = torus(forces, M.tension, 1.88, 0.025, 0, 1.25, 0, Math.PI * 2, 8, 32);
  fHoop.rotation.x = Math.PI / 2;
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.6, 5.2], target: [0, 1.85, 0] },
    update: ({ phase, p }) => {
      const shown = phase === 0 ? 3 : phase === 1 ? 5 : phase === 2 ? 5 + Math.ceil(ease(p) * 3) : courses;
      courseMeshes.forEach((cg, i) => { cg.visible = i < shown; });
      outerShell.visible = phase >= 1;
      chain1.visible = chain2.visible = phase >= 2;
      lantern.visible = phase === 3;
      lantern.position.y = phase === 3 ? lerp(3.75, 3.05, ease(p)) : 3.05;
      fHoop.visible = phase >= 2;
    },
  };
};

export const baroqueOvalDome: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Cutaway Wren triple dome & thin timbrel (tabicada) oval shell
  cyl(root, M.marble, 1.65, 1.65, 1.1, 0, 0.55, 0, 32, true).material.side = THREE.DoubleSide;
  // Inner masonry dome (leaf 1)
  const inner = new THREE.Mesh(new THREE.SphereGeometry(1.48, 32, 16, 0, Math.PI * 1.25, 0, Math.PI / 2), M.plaster);
  inner.position.y = 1.08;
  inner.scale.set(1.12, 0.92, 0.9);
  inner.material.side = THREE.DoubleSide;
  root.add(inner);
  // Hidden structural catenary brick cone carrying the lantern (Hooke / Wren)
  const catCone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 1.46, 1.92, 32, 1, true, 0, Math.PI * 1.25), M.brick);
  catCone.position.y = 2.02;
  catCone.scale.set(1.12, 1, 0.9);
  catCone.material.side = THREE.DoubleSide;
  root.add(catCone);
  // Outer lead-clad timber dome silhouette
  const outer = new THREE.Mesh(new THREE.SphereGeometry(1.66, 32, 16, 0, Math.PI * 1.15, 0, Math.PI / 2), M.lead);
  outer.position.y = 1.1;
  outer.scale.set(1.14, 1.28, 0.92);
  outer.material.side = THREE.DoubleSide;
  root.add(outer);
  const chain = torus(root, M.gold, 1.66, 0.045, 0, 1.14, 0, Math.PI * 2, 10, 48);
  chain.rotation.x = Math.PI / 2;
  chain.scale.set(1.13, 0.91, 1);
  const lantern = cyl(root, M.marble, 0.24, 0.3, 0.65, 0, 3.25, 0, 16);
  ex(inner, 0, 0, 0); ex(catCone, 0, 0.65, 0); ex(outer, 0, 1.35, 0); ex(lantern, 0, 2.0, 0);
  const fCone = arrow(forces, V(0.45, 3.05, 0), V(0.5, -1, 0), 1.55, 0xef4444);
  return {
    root, forces, explode,
    view: { pos: [4.8, 3.6, 5.2], target: [0, 1.85, 0] },
    update: ({ phase, p }) => {
      inner.visible = true;
      catCone.visible = phase >= 2;
      outer.visible = phase >= 1;
      chain.visible = phase === 3;
      lantern.visible = phase >= 2;
      lantern.position.y = phase === 2 ? lerp(3.8, 3.25, ease(p)) : 3.25;
      fCone.visible = phase >= 2;
    },
  };
};

export const ironSteelTruss: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Pratt / Warren riveted steel truss spanning two piers with color-coded compression/tension chords
  box(root, M.stone, 0.6, 1.25, 1.1, -2.35, 0.625, 0);
  box(root, M.stone, 0.6, 1.25, 1.1, 2.35, 0.625, 0);
  const truss = group(root, 0, 1.28, 0);
  const bays = 6;
  const span = 4.5;
  const topBars: THREE.Mesh[] = [];
  const botBars: THREE.Mesh[] = [];
  const diagBars: THREE.Mesh[] = [];
  [-0.36, 0.36].forEach((z) => {
    for (let i = 0; i < bays; i++) {
      const x0 = -span / 2 + (i / bays) * span;
      const x1 = -span / 2 + ((i + 1) / bays) * span;
      topBars.push(beam(truss, M.steel, V(x0, 0.92, z), V(x1, 0.92, z), 0.045));
      botBars.push(beam(truss, M.steel, V(x0, 0, z), V(x1, 0, z), 0.045));
      beam(truss, M.iron, V(x0, 0, z), V(x0, 0.92, z), 0.036);
      diagBars.push(beam(truss, M.iron, i < bays / 2 ? V(x0, 0, z) : V(x0, 0.92, z), i < bays / 2 ? V(x1, 0.92, z) : V(x1, 0, z), 0.032));
    }
    beam(truss, M.iron, V(span / 2, 0, z), V(span / 2, 0.92, z), 0.036);
  });
  // Overhead test load block + Hennebique RC beam cutaway below
  const testLoad = box(root, M.gold, 0.85, 0.45, 0.72, 0, 2.55, 0);
  const rcBeam = group(root, 0, 0.28, 1.35);
  box(rcBeam, M.glass, 2.6, 0.42, 0.46, 0, 0, 0);
  [-0.12, 0.12].forEach((z) => beam(rcBeam, M.tension, V(-1.22, -0.14, z), V(1.22, -0.14, z), 0.022));
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.26;
    beam(rcBeam, M.iron, V(x, -0.16, -0.14), V(x, 0.16, -0.14), 0.012);
    beam(rcBeam, M.iron, V(x, -0.16, 0.14), V(x, 0.16, 0.14), 0.012);
  }
  ex(rcBeam, 0, 0, 0.75); ex(testLoad, 0, 0.65, 0);
  const fDown = arrow(forces, V(0, 3.15, 0), V(0, -1, 0), 0.75, 0xffb347);
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.0, 5.4], target: [0, 1.35, 0.2] },
    update: ({ phase, p }) => {
      const stressOn = phase >= 2;
      topBars.forEach((b) => { b.material = stressOn ? M.compression : M.steel; });
      botBars.forEach((b) => { b.material = stressOn ? M.tension : M.steel; });
      diagBars.forEach((b) => { b.material = stressOn ? M.gold : M.iron; });
      testLoad.visible = stressOn;
      testLoad.position.y = phase === 2 ? lerp(3.05, 2.48, ease(p)) : 2.48;
      rcBeam.visible = phase === 3;
      fDown.visible = stressOn;
    },
  };
};

export const modernDominoCurtain: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Le Corbusier Maison Dom-Ino: 6 recessed pilotis + 3 beveled flat cantilevered slabs
  const slabs = [0.22, 1.42, 2.62].map((y, i) => {
    const s = chamferBox(root, M.concrete, 3.4, 0.15, 2.1, 0, y, 0, 0.015);
    ex(s, 0, i * 0.55, 0);
    return s;
  });
  worker(root, M, -1.95, 0, 1.25, Math.PI / 3.5, 0.56, 'clothDark', 'I.8');
  // 6 recessed slender pilotis (free facade cantilever!)
  const cols: THREE.Mesh[] = [];
  [-1.2, 0, 1.2].forEach((x) => [-0.62, 0.62].forEach((z) => cols.push(cyl(root, M.concrete, 0.08, 0.08, 2.42, x, 1.42, z, 14))));
  // Freyssinet parabolic prestressing steel tendons glowing inside mid-slab
  const tendonPts = Array.from({ length: 17 }, (_, i) => {
    const u = i / 16;
    const x = lerp(-1.62, 1.62, u);
    const y = 1.42 + Math.cos(u * Math.PI * 2) * 0.06;
    return V(x, y, 0);
  });
  const tendonGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tendonPts), 48, 0.022, 8, false);
  const tendon = new THREE.Mesh(tendonGeo, M.tension);
  root.add(tendon);
  // Hanging non-load-bearing glass & bronze curtain wall
  const curtain = group(root, 0, 1.45, 1.08);
  box(curtain, M.glass, 3.36, 2.38, 0.03, 0, 0, 0);
  [-1.65, -0.82, 0, 0.82, 1.65].forEach((x) => box(curtain, M.bronze, 0.04, 2.42, 0.06, x, 0, 0));
  [-1.18, 0, 1.18].forEach((y) => box(curtain, M.bronze, 3.38, 0.04, 0.06, 0, y, 0));
  // Roof garden terrace greenery strip
  const garden = box(root, M.accent, 2.6, 0.08, 1.5, 0, 2.74, 0);
  ex(curtain, 0, 0, 1.1); ex(garden, 0, 1.35, 0);
  const fCol = arrow(forces, V(1.2, 2.95, 0.62), V(0, -1, 0), 1.2, 0xef4444);
  const fPre = arrow(forces, V(-1.75, 1.45, 0.25), V(1, 0, 0), 0.65, 0x22d3ee);
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.2, 5.2], target: [0, 1.45, 0] },
    update: ({ phase, p }) => {
      slabs.forEach((s, i) => { s.visible = phase > 0 || ease(p) > i * 0.25; });
      cols.forEach((c) => { c.visible = true; });
      tendon.visible = phase >= 1;
      curtain.visible = phase >= 2;
      curtain.position.z = phase === 2 ? lerp(1.75, 1.08, ease(p)) : 1.08;
      garden.visible = phase === 3;
      fCol.visible = true; fPre.visible = phase >= 1;
    },
  };
};

export const cltDiagrid3dprint: LabBuilder = (M) => {
  const { root, forces, explode, ex } = makeModel();
  // Left: 5-ply Cross-Laminated Timber (CLT) panel stacking orthogonally (0 / 90 / 0 / 90 / 0 deg)
  const cltG = group(root, -1.25, 0.25, 0);
  const plies: THREE.Group[] = [];
  for (let l = 0; l < 5; l++) {
    const pg = group(cltG, 0, l * 0.14, 0);
    const ortho = l % 2 === 1;
    for (let k = -2; k <= 2; k++) {
      chamferBox(pg, ortho ? M.woodLight : M.clt, ortho ? 0.30 : 1.66, 0.118, ortho ? 1.66 : 0.30, ortho ? k * 0.33 : 0, 0, ortho ? 0 : k * 0.33, 0.008);
    }
    plies.push(pg);
    ex(pg, 0, l * 0.32, 0);
  }
  // Right: Triangulated steel Diagrid node + bolts + 3D concrete printing nozzle + 21st-c. hi-vis engineer
  const diag = group(root, 1.35, 0, 0);
  const node = sph(diag, M.steel, 0.17, 0, 1.2, 0, 20);
  rivetRow(diag, M.iron, 4, 0.24, 0.018, 0, 1.2, 0.17, 'x');
  worker(root, M, -0.05, 0, 1.55, Math.PI / 1.3, 0.58, 'clothDark', 'I.9');
  [V(-0.75, 0, -0.55), V(0.75, 0, -0.55), V(-0.75, 0, 0.55), V(0.75, 0, 0.55), V(-0.75, 2.4, 0), V(0.75, 2.4, 0)].forEach((pt) =>
    beam(diag, M.steel, V(0, 1.2, 0), pt, 0.055),
  );
  // 3D-printed concrete ribbed layers rising at front-right
  const printLayers = Array.from({ length: 8 }, (_, i) => {
    const r = torus(root, M.concrete, 0.52, 0.055, 1.35, 0.08 + i * 0.095, 1.35, Math.PI * 2, 8, 36);
    r.rotation.x = Math.PI / 2;
    return r;
  });
  const nozzle = cone(root, M.robot, 0.09, 0.28, 1.87, 0.95, 1.35, 12);
  nozzle.rotation.x = Math.PI;
  ex(diag, 0.75, 0.35, 0);
  const fOrtho1 = arrow(forces, V(-1.25, 1.15, 0), V(1, 0, 0), 0.75, 0x22d3ee);
  const fOrtho2 = arrow(forces, V(-1.25, 1.15, 0), V(0, 0, 1), 0.75, 0xffb347);
  void node;
  return {
    root, forces, explode,
    view: { pos: [4.6, 3.2, 5.2], target: [0.1, 1.0, 0.3] },
    update: ({ t, phase, p }) => {
      const plyCount = phase === 0 ? 1 : phase === 1 ? 1 + Math.ceil(ease(p) * 4) : 5;
      plies.forEach((pg, i) => {
        pg.visible = i < plyCount;
        const drop = phase === 1 && i === plyCount - 1 ? (1 - ((p * 4) % 1)) * 0.45 : 0;
        pg.position.y = i * 0.14 + drop;
      });
      diag.visible = phase >= 2;
      const layerN = phase < 2 ? 0 : phase === 2 ? Math.ceil(ease(p) * 5) : 5 + Math.ceil(ease(p) * 3);
      printLayers.forEach((l, i) => { l.visible = i < layerN; });
      nozzle.visible = phase >= 2;
      const a = t * 3.2;
      nozzle.position.set(1.35 + Math.cos(a) * 0.52, 0.26 + layerN * 0.095, 1.35 + Math.sin(a) * 0.52);
      fOrtho1.visible = fOrtho2.visible = phase >= 1;
    },
  };
};

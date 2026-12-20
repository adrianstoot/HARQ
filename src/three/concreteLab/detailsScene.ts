import * as THREE from 'three';
import type { StructuralDetailId } from '@/data/concreteSteelData';
import {
  contactAO,
  eArrow,
  eBentBar,
  eCyl,
  eLabel,
  eStirrup,
  hexBolt,
  rBox,
  seededRand,
  type EtsiePbrKit,
} from './etsiePbrKit';
import type { Concrete3DModel, ExplodableEntry } from './types';

function addExp(list: ExplodableEntry[], obj: THREE.Object3D, offset: [number, number, number]) {
  list.push({ obj, basePos: obj.position.clone(), offset: new THREE.Vector3(...offset) });
}

/** Realistic parametric ribbed steel bar (same spirit as ETSIE specimen.js) */
function makeMacroRibbedBar(
  length: number,
  radius: number,
  symmetricSD: boolean,
  mat: THREE.Material
): THREE.Mesh {
  const rings = 140;
  const segs = 36;
  const verts: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    const x = (t - 0.5) * length;
    for (let j = 0; j <= segs; j++) {
      const th = (j / segs) * Math.PI * 2;
      const y = Math.sin(th);
      const z = Math.cos(th);
      const phaseBase = symmetricSD
        ? (t * length) / (radius * 1.45) + z * 0.45
        : y > 0
          ? (t * length) / (radius * 1.45) + z * 0.52
          : (t * length) / (radius * 1.95) - z * 0.35;
      const rib = Math.max(0, Math.cos(phaseBase * Math.PI * 2)) ** 3 * (1 - z ** 16);
      const longRib = Math.max(0, Math.abs(z) - 0.94) * 0.4;
      const r = radius * (0.94 + 0.14 * rib + longRib);
      verts.push(x, r * y, r * z);
      uvs.push(j / segs, t * 8);
      if (i < rings && j < segs) {
        const k = i * (segs + 1) + j;
        idx.push(k, k + 1, k + segs + 1, k + 1, k + segs + 2, k + segs + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setIndex(idx);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* ───────── DET 01: MICROESTRUCTURA DEL HORMIGÓN ARMADO (ETSIE PBR) ───────── */
function buildMicroestructura(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  // Machined ETSIE steel display plinth
  contactAO(root, kit, 0, 0.004, 0, 4.2, 4.2);
  rBox(root, 0, 0.06, 0, 3.05, 0.12, 3.05, kit.dark, 0.018);
  rBox(root, 0, 0.135, 0, 2.86, 0.03, 2.86, kit.wornPlate, 0.008);
  for (const s of [-1.36, 1.36]) {
    for (const z of [-1.36, 1.36]) hexBolt(root, kit, s, 0.15, z, 0.022, 'y');
  }
  eLabel(root, kit, 0, 0.06, 1.535, 1.15, 0.085, 'ETSIE  /  DET · 01   ·   MICROESTRUCTURA  ITZ', '#fff', '#14171c', 0.56);

  // Precision L-cutout concrete specimen cube using real scanned rough_concrete PBR
  const matrix = new THREE.Group();
  matrix.position.y = 0.15;
  const baseSlab = rBox(matrix, 0, 0.62, 0, 2.52, 1.24, 2.52, kit.concreteRaw, 0.012);
  const backBlock = rBox(matrix, 0, 1.88, -0.63, 2.52, 1.3, 1.26, kit.concreteRaw, 0.012);
  const leftBlock = rBox(matrix, -0.63, 1.88, 0.63, 1.26, 1.3, 1.26, kit.concreteRaw, 0.012);
  // Rough exposed fracture interior plates (gravel_embedded_concrete PBR)
  rBox(matrix, 0.62, 1.255, 0.62, 1.24, 0.04, 1.24, kit.concreteCore);
  rBox(matrix, 0.62, 1.88, 0.005, 1.24, 1.26, 0.04, kit.concreteCore);
  rBox(matrix, 0.005, 1.88, 0.62, 0.04, 1.26, 1.24, kit.concreteCore);
  concreteMeshes.push(baseSlab, backBlock, leftBlock);
  root.add(matrix);

  // Realistic coarse crushed limestone & quartz aggregates with delicate ITZ water-film halos
  const aggLayer = new THREE.Group();
  const rnd = seededRand(711);
  const itzMat = kit.water.clone();
  itzMat.opacity = 0.1;
  const aggGeo = new THREE.DodecahedronGeometry(1, 0);
  const aggPos: [number, number, number, number][] = [
    [0.52, 1.62, 0.56, 0.25], [0.96, 1.54, 0.24, 0.2], [0.24, 1.58, 0.94, 0.22],
    [0.84, 2.02, 0.78, 0.22], [0.36, 2.22, 0.34, 0.2], [0.98, 2.34, 0.28, 0.17],
    [0.64, 1.68, 1.04, 0.17], [0.2, 1.92, 0.62, 0.19], [0.76, 2.36, 0.88, 0.16],
  ];
  aggPos.forEach(([x, y, z, r], i) => {
    const stone = new THREE.Mesh(aggGeo, kit.concreteCore);
    stone.position.set(x, y, z);
    stone.scale.set(r * (0.9 + rnd() * 0.25), r * 0.76, r * 0.92);
    stone.rotation.set(i * 0.8, i * 1.3, i * 0.5);
    stone.castShadow = true;
    stone.receiveShadow = true;
    aggLayer.add(stone);

    const halo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.15, 16, 12), itzMat);
    halo.position.set(x, y, z);
    aggLayer.add(halo);
  });
  for (let i = 0; i < 38; i++) {
    const sx = 0.08 + rnd() * 1.1;
    const sy = 1.42 + rnd() * 1.05;
    const sz = 0.08 + rnd() * 1.1;
    const sandG = new THREE.Mesh(new THREE.DodecahedronGeometry(0.032 + rnd() * 0.025, 0), kit.sand);
    sandG.position.set(sx, sy, sz);
    aggLayer.add(sandG);
  }
  root.add(aggLayer);
  addExp(explodables, aggLayer, [0.85, 0.6, 0.85]);

  // Real parametric ribbed reinforcing steel bar passing through concrete + oxide passive film
  const barGroup = new THREE.Group();
  const rebar = makeMacroRibbedBar(3.35, 0.115, true, kit.rebarOxide);
  rebar.position.set(0.48, 1.9, 0.48);
  barGroup.add(rebar);
  // Secondary perpendicular rebar + twisted annealed tie wire + concrete cover spacer wheel
  const crossBar = makeMacroRibbedBar(1.85, 0.068, false, kit.rebarOxide);
  crossBar.rotation.y = Math.PI / 2;
  crossBar.position.set(0.68, 1.72, 0.56);
  barGroup.add(crossBar);
  const tieLoop = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.012, 8, 22), kit.iron);
  tieLoop.position.set(0.68, 1.84, 0.51);
  tieLoop.rotation.set(Math.PI / 4, 0.35, 0.45);
  barGroup.add(tieLoop);
  const spacer = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.045, 20), kit.dark);
  spacer.rotation.z = Math.PI / 2;
  spacer.position.set(1.16, 1.9, 0.48);
  barGroup.add(spacer);
  const passiveHalo = eCyl(barGroup, 0.48, 1.9, 0.48, 0.17, 0.17, 2.25, itzMat, 24, 'x');
  passiveHalo.castShadow = false;
  root.add(barGroup);
  addExp(explodables, barGroup, [0.65, 0.85, 0]);

  forceGroup.add(eArrow([-1.85, 2.26, -0.6], [-1.3, 2.26, -0.6], kit.forceComp, 0.026, 0.072, 0.19));
  forceGroup.add(eArrow([1.85, 2.26, -0.6], [1.3, 2.26, -0.6], kit.forceComp, 0.026, 0.072, 0.19));
  forceGroup.add(eArrow([1.75, 1.9, 0.48], [2.52, 1.9, 0.48], kit.forceTens, 0.026, 0.072, 0.19));

  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    update: (t) => {
      itzMat.opacity = 0.08 + 0.05 * Math.sin(t * 2.2);
    },
  };
}

/* ───────── DET 02: NUDO EXTREMO VIGA–PILAR H.A. (ETSIE PBR) ───────── */
function buildNudoVigaPilar(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  contactAO(root, kit, 0, 0.004, 0, 5.2, 3.0);
  // Bolted steel baseplate
  rBox(root, -1.15, 0.04, 0, 1.48, 0.08, 1.82, kit.dark, 0.015);
  eLabel(root, kit, -1.15, 0.04, 0.92, 0.92, 0.065, 'NUDO  EXTREMO  VIGA–PILAR', '#fff', '#14171c', 0.56);

  const concGroup = new THREE.Group();
  const colConc = rBox(concGroup, -1.15, 1.98, 0, 1.1, 3.8, 1.45, kit.concreteXray);
  const beamConc = rBox(concGroup, 0.95, 2.43, 0, 3.2, 1.15, 1.65, kit.concreteXray);
  concreteMeshes.push(colConc, beamConc);
  root.add(concGroup);
  addExp(explodables, concGroup, [0, 0.45, -0.95]);

  // Column deformed steel cage
  const colCage = new THREE.Group();
  const colCoords: [number, number][] = [
    [-1.52, -0.56], [-1.52, 0], [-1.52, 0.56],
    [-0.78, -0.56], [-0.78, 0], [-0.78, 0.56],
    [-1.15, -0.56], [-1.15, 0.56],
  ];
  colCoords.forEach(([x, z]) => {
    eCyl(colCage, x, 2.04, z, 0.036, 0.036, 3.92, kit.rebarOxide, 14);
  });
  for (const y of [0.3, 0.64, 0.98, 1.28, 1.52, 1.72, 3.04, 3.24, 3.44, 3.7]) {
    const st = eStirrup(0.84, 1.22, 0.02, kit.rebarStirrup, 'xz');
    st.position.set(-1.15, y, 0);
    colCage.add(st);
  }
  root.add(colCage);
  addExp(explodables, colCage, [-0.5, 0, 0]);

  // Beam NEGATIVE top reinforcement with vertical anchorage hooks
  const negBars = new THREE.Group();
  for (const z of [-0.62, -0.24, 0.24, 0.62]) {
    negBars.add(eBentBar([[2.55, 2.84, z], [0.4, 2.84, z], [-1.34, 2.84, z], [-1.44, 2.74, z], [-1.44, 1.98, z]], 0.038, kit.rebarHighlight));
  }
  for (const z of [-0.42, 0.42]) {
    negBars.add(eBentBar([[1.35, 2.82, z], [-1.3, 2.82, z], [-1.38, 2.72, z], [-1.38, 2.12, z]], 0.032, kit.rebarHighlight));
  }
  root.add(negBars);
  addExp(explodables, negBars, [0.35, 0.65, 0]);

  // Beam POSITIVE bottom reinforcement
  const posBars = new THREE.Group();
  for (const z of [-0.62, -0.24, 0.24, 0.62]) {
    posBars.add(eBentBar([[2.55, 2.02, z], [0.3, 2.02, z], [-1.3, 2.02, z], [-1.38, 2.12, z], [-1.38, 2.5, z]], 0.034, kit.rebarSecondary));
  }
  root.add(posBars);
  addExp(explodables, posBars, [0.35, -0.55, 0]);

  // 4-leg shear stirrups
  const beamStirrups = new THREE.Group();
  for (const x of [-0.35, -0.05, 0.25, 0.55, 0.85, 1.25, 1.7, 2.15]) {
    const outer = eStirrup(1.36, 0.92, 0.02, kit.rebarStirrup, 'yz');
    outer.position.set(x, 2.43, 0);
    beamStirrups.add(outer);
    const inner = eStirrup(0.56, 0.92, 0.018, kit.rebarStirrup, 'yz');
    inner.position.set(x, 2.43, 0);
    beamStirrups.add(inner);
  }
  root.add(beamStirrups);
  addExp(explodables, beamStirrups, [0.55, 0, 0.55]);

  forceGroup.add(eArrow([1.0, 3.12, 0], [2.25, 3.12, 0], kit.forceTens, 0.03, 0.08, 0.2));
  forceGroup.add(eArrow([2.25, 1.68, 0], [1.0, 1.68, 0], kit.forceComp, 0.03, 0.08, 0.2));
  forceGroup.add(eArrow([-0.1, 3.45, 0.85], [-0.1, 2.62, 0.85], kit.forceNeutral, 0.028, 0.075, 0.19));

  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    update: (t) => {
      forceGroup.position.y = Math.sin(t * 2.1) * 0.025;
    },
  };
}

/* ───────── DET 03: BARRAS CORRUGADAS S vs SD Y SOLAPE (ETSIE PBR) ───────── */
function buildArmadurasSolape(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  contactAO(root, kit, 0, 0.004, 0, 5.2, 3.0);
  // Machined steel exhibition rack behind splice beam supporting B500S & B500SD hero bars
  for (const x of [-1.45, 1.45]) {
    rBox(root, x, 1.38, -0.78, 0.11, 2.76, 0.14, kit.dark, 0.015);
    rBox(root, x, 0.04, -0.78, 0.34, 0.08, 0.44, kit.iron, 0.01);
    for (const y of [1.85, 2.45]) {
      rBox(root, x, y - 0.16, -0.78, 0.14, 0.08, 0.24, kit.brass, 0.01);
    }
  }
  eLabel(root, kit, 0, 2.76, -0.7, 1.25, 0.16, 'UNE  36068 / 36065  ·  CORRUGAS', '#fff', '#14171c', 0.56);

  // Real parametric ribbed macro bar B 500 S (2 unequal rib families)
  const barS = new THREE.Group();
  barS.position.set(0, 2.45, -0.75);
  barS.add(makeMacroRibbedBar(3.85, 0.14, false, kit.rebarGunmetal));
  eLabel(barS, kit, -1.65, 0.28, 0.1, 0.65, 0.13, 'B 500 S', '#eef1ef', '#20242a', 0.62);
  root.add(barS);
  addExp(explodables, barS, [0, 0.55, -0.45]);

  // Real parametric ribbed macro bar B 500 SD (symmetric equal ribs — seismic ductility)
  const barSD = new THREE.Group();
  barSD.position.set(0, 1.85, -0.75);
  barSD.add(makeMacroRibbedBar(3.85, 0.14, true, kit.rebarOxide));
  eLabel(barSD, kit, -1.65, 0.28, 0.1, 0.72, 0.13, 'B 500 SD', '#17191b', '#ff782f', 0.62);
  root.add(barSD);
  addExp(explodables, barSD, [0, 0.22, -0.45]);

  // Foreground lapped splice concrete specimen on dark steel saddles
  const spliceGroup = new THREE.Group();
  spliceGroup.position.set(0, 0.78, 0.62);
  for (const sx of [-1.45, 1.45]) {
    rBox(root, sx, 0.16, 0.62, 0.28, 0.32, 0.92, kit.dark, 0.015);
  }
  const concSleeve = rBox(spliceGroup, 0, 0, 0, 4.2, 0.92, 0.96, kit.concreteXray);
  concreteMeshes.push(concSleeve);
  for (const [y, z] of [[-0.28, -0.28], [-0.28, 0.28], [0.28, -0.28], [0.28, 0.28]]) {
    eCyl(spliceGroup, -0.62, y, z, 0.042, 0.042, 3.05, kit.rebarOxide, 14, 'x');
    eCyl(spliceGroup, 0.62, y, z + (z > 0 ? -0.095 : 0.095), 0.042, 0.042, 3.05, kit.rebarSecondary, 14, 'x');
  }
  for (const x of [-1.22, -0.92, -0.68, -0.44, 0.44, 0.68, 0.92, 1.22]) {
    const isOuterExtra = Math.abs(x) > 1.1;
    const st = eStirrup(0.76, 0.72, 0.022, isOuterExtra ? kit.rebarHighlight : kit.rebarStirrup, 'yz');
    st.position.set(x, 0, 0);
    spliceGroup.add(st);
  }
  root.add(spliceGroup);
  addExp(explodables, spliceGroup, [0, -0.32, 0.55]);

  forceGroup.add(eArrow([-2.25, 0.78, 1.25], [-1.25, 0.78, 1.25], kit.forceTens, 0.026, 0.072, 0.19));
  forceGroup.add(eArrow([1.25, 0.78, 1.25], [2.25, 0.78, 1.25], kit.forceTens, 0.026, 0.072, 0.19));
  forceGroup.add(eArrow([-0.92, 1.42, 0.62], [0.92, 1.42, 0.62], kit.forceNeutral, 0.022, 0.065, 0.18));

  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    update: (t) => {
      barS.rotation.x = Math.sin(t * 0.7) * 0.35;
      barSD.rotation.x = Math.sin(t * 0.7 + 1.2) * 0.35;
    },
  };
}

/* ───────── DET 04: FORJADO RETICULAR (ETSIE PBR) ───────── */
function buildForjadoReticular(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  contactAO(root, kit, 0, 0.004, 0, 4.6, 4.4);
  const shoring = new THREE.Group();
  for (const x of [-1.45, 0, 1.45]) {
    for (const z of [-1.35, 1.35]) {
      rBox(shoring, x, 0.02, z, 0.24, 0.04, 0.24, kit.dark, 0.006);
      eCyl(shoring, x, 0.54, z, 0.052, 0.052, 1.04, kit.paint, 20);
      eCyl(shoring, x, 1.08, z, 0.074, 0.074, 0.1, kit.iron, 16);
      eCyl(shoring, x, 1.4, z, 0.04, 0.04, 0.68, kit.chrome, 18);
      rBox(shoring, x, 1.76, z, 0.26, 0.14, 0.22, kit.yellow, 0.012);
    }
    rBox(shoring, x, 1.92, 0, 0.17, 0.21, 3.32, kit.phenolic, 0.012);
  }
  root.add(shoring);
  addExp(explodables, shoring, [0, -0.7, 0]);

  const cassettes = new THREE.Group();
  for (const cx of [-0.72, 0.72]) {
    for (const cz of [-0.72, 0.72]) {
      const dome = eCyl(cassettes, cx, 2.24, cz, 0.45, 0.61, 0.42, kit.wafflePoly, 4);
      dome.rotation.y = Math.PI / 4;
      const rim = rBox(cassettes, cx, 2.04, cz, 0.94, 0.03, 0.94, kit.wafflePoly, 0.006);
      cassettes.add(rim);
    }
  }
  root.add(cassettes);
  addExp(explodables, cassettes, [0, 0.15, 0]);

  const rebarLayer = new THREE.Group();
  for (const line of [-1.45, 0, 1.45]) {
    eCyl(rebarLayer, line - 0.04, 2.12, 0, 0.025, 0.025, 3.25, kit.rebarSecondary, 12, 'z');
    eCyl(rebarLayer, line + 0.04, 2.12, 0, 0.025, 0.025, 3.25, kit.rebarSecondary, 12, 'z');
    eCyl(rebarLayer, line, 2.48, 0, 0.024, 0.024, 3.25, kit.rebarHighlight, 12, 'z');
    eCyl(rebarLayer, 0, 2.16, line, 0.025, 0.025, 3.25, kit.rebarOxide, 12, 'x');
    eCyl(rebarLayer, 0, 2.52, line, 0.024, 0.024, 3.25, kit.rebarHighlight, 12, 'x');
  }
  for (let k = -1.5; k <= 1.5; k += 0.375) {
    eCyl(rebarLayer, k, 2.66, 0, 0.012, 0.012, 3.15, kit.rebarStirrup, 8, 'z');
    eCyl(rebarLayer, 0, 2.68, k, 0.012, 0.012, 3.15, kit.rebarStirrup, 8, 'x');
  }
  root.add(rebarLayer);
  addExp(explodables, rebarLayer, [0, 0.68, 0]);

  const slabGroup = new THREE.Group();
  const topSlab = rBox(slabGroup, 0, 2.66, 0, 3.25, 0.22, 3.25, kit.concreteXray);
  concreteMeshes.push(topSlab);
  root.add(slabGroup);
  addExp(explodables, slabGroup, [0, 1.3, 0]);

  forceGroup.add(eArrow([0, 3.45, 0], [0, 2.84, 0], kit.forceComp));
  forceGroup.add(eArrow([-1.45, 3.45, 0], [-1.45, 2.84, 0], kit.forceComp));
  forceGroup.add(eArrow([1.45, 3.45, 0], [1.45, 2.84, 0], kit.forceComp));

  return { root, concreteMeshes, forceGroup, explodables, update: () => {} };
}

/* ───────── DET 05: ZAPATA RÍGIDA Y MURO DE SÓTANO (ETSIE PBR) ───────── */
function buildZapataMuro(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  contactAO(root, kit, 0, 0.004, 0, 7.2, 4.0);
  // Geotechnical soil strata box framed in chamfered dark steel
  rBox(root, 0, 0.16, 0, 6.24, 0.32, 3.12, kit.soil, 0.015);
  rBox(root, 0, 0.02, 0, 6.32, 0.04, 3.2, kit.dark, 0.008);
  rBox(root, -1.45, 0.37, 0, 2.62, 0.1, 2.62, kit.concreteLean, 0.008);

  const zapata = new THREE.Group();
  zapata.position.set(-1.45, 0.42, 0);
  const footBlock = rBox(zapata, 0, 0.36, 0, 2.35, 0.72, 2.35, kit.concreteXray);
  const colStub = rBox(zapata, 0, 1.52, 0, 0.58, 1.65, 0.58, kit.concreteXray);
  concreteMeshes.push(footBlock, colStub);

  const matSteel = new THREE.Group();
  for (let i = -0.95; i <= 0.96; i += 0.24) {
    matSteel.add(eBentBar([[-1.04, 0.32, i], [-1.04, 0.12, i], [1.04, 0.12, i], [1.04, 0.32, i]], 0.024, kit.rebarSecondary));
    matSteel.add(eBentBar([[i, 0.35, -1.04], [i, 0.17, -1.04], [i, 0.17, 1.04], [i, 0.35, 1.04]], 0.024, kit.rebarOxide));
  }
  for (const [cx, cz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) {
    matSteel.add(eBentBar([[cx, 2.4, cz], [cx, 0.24, cz], [cx * 2.4, 0.24, cz * 2.4]], 0.028, kit.rebarHighlight));
  }
  zapata.add(matSteel);
  root.add(zapata);
  addExp(explodables, zapata, [-0.5, 0.35, 0]);

  forceGroup.add(eArrow([-1.45, 2.85, 0], [-1.45, 1.95, 0], kit.forceComp, 0.04, 0.1, 0.22));
  forceGroup.add(eArrow([-1.55, 1.15, 0], [-2.18, 0.58, 0], kit.forceComp, 0.032, 0.082, 0.19));
  forceGroup.add(eArrow([-1.35, 1.15, 0], [-0.72, 0.58, 0], kit.forceComp, 0.032, 0.082, 0.19));
  forceGroup.add(eArrow([-2.2, 0.54, 0.2], [-0.7, 0.54, 0.2], kit.forceTens, 0.028, 0.075, 0.18));

  const wall = new THREE.Group();
  wall.position.set(1.65, 0.32, 0);
  const wFoot = rBox(wall, 0, 0.26, 0, 1.5, 0.52, 2.3, kit.concreteRaw, 0.012);
  const wStem = rBox(wall, -0.22, 1.72, 0, 0.42, 2.45, 2.3, kit.concreteXray);
  const wSlab = rBox(wall, -0.6, 2.82, 0, 1.15, 0.28, 2.3, kit.concreteRaw, 0.012);
  concreteMeshes.push(wFoot, wStem, wSlab);
  for (let z = -0.95; z <= 0.96; z += 0.38) {
    eCyl(wall, -0.34, 1.65, z, 0.02, 0.02, 2.55, kit.rebarOxide, 10);
    eCyl(wall, -0.1, 1.65, z, 0.02, 0.02, 2.55, kit.rebarSecondary, 10);
  }
  for (let y = 0.72; y <= 2.75; y += 0.34) {
    eCyl(wall, -0.36, y, 0, 0.022, 0.022, 2.1, kit.rebarHighlight, 10, 'z');
    eCyl(wall, -0.08, y, 0, 0.018, 0.018, 2.1, kit.rebarStirrup, 10, 'z');
  }
  root.add(wall);
  addExp(explodables, wall, [0.55, 0.25, 0]);

  for (let i = 0; i < 5; i++) {
    const y = 0.85 + i * 0.44;
    const len = 1.05 - i * 0.16;
    forceGroup.add(eArrow([1.85 + len, y, 0.5], [1.82, y, 0.5], kit.forceNeutral, 0.024, 0.068, 0.17));
  }

  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables,
    update: (t) => {
      forceGroup.children.forEach((ch, idx) => {
        if (idx >= 4) ch.position.x = Math.sin(t * 2.5 + idx * 0.4) * 0.035;
      });
    },
  };
}

/* ───────── DET 06: ENCEPADO RÍGIDO SOBRE 4 PILOTES (ETSIE PBR) ───────── */
function buildEncepadoPilotes(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  const explodables: ExplodableEntry[] = [];
  root.add(forceGroup);

  contactAO(root, kit, 0, 0.004, 0, 6.4, 6.4);
  const soilMat = kit.soil.clone();
  soilMat.transparent = true;
  soilMat.opacity = 0.34;
  const soilCyl = eCyl(root, 0, 0.82, 0, 2.86, 2.94, 1.64, soilMat, 40);
  soilCyl.castShadow = false;
  eCyl(root, 0, 0.03, 0, 2.98, 2.98, 0.06, kit.dark, 48);

  const pileCoords: [number, number][] = [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]];
  const pilesGroup = new THREE.Group();
  pileCoords.forEach(([px, pz]) => {
    const pConc = eCyl(pilesGroup, px, 1.02, pz, 0.34, 0.34, 2.04, kit.concreteXray, 28);
    pConc.castShadow = false;
    concreteMeshes.push(pConc);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      eCyl(pilesGroup, px + Math.cos(a) * 0.24, 1.24, pz + Math.sin(a) * 0.24, 0.022, 0.022, 2.48, kit.rebarOxide, 10);
    }
    const spPts: THREE.Vector3[] = [];
    for (let s = 0; s <= 44; s++) {
      const u = s / 44;
      const ang = u * Math.PI * 10;
      spPts.push(new THREE.Vector3(px + Math.cos(ang) * 0.26, 0.15 + u * 1.85, pz + Math.sin(ang) * 0.26));
    }
    const spiral = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spPts), 64, 0.015, 8, false), kit.rebarStirrup);
    spiral.castShadow = true;
    pilesGroup.add(spiral);
  });
  root.add(pilesGroup);
  addExp(explodables, pilesGroup, [0, -0.62, 0]);

  const capGroup = new THREE.Group();
  capGroup.position.set(0, 1.88, 0);
  const capConc = rBox(capGroup, 0, 0.46, 0, 2.86, 0.92, 2.86, kit.concreteXray);
  const colConc = rBox(capGroup, 0, 1.54, 0, 0.76, 1.24, 0.76, kit.concreteRaw, 0.015);
  rBox(capGroup, 0, 0.93, 0, 0.9, 0.04, 0.9, kit.iron, 0.008);
  concreteMeshes.push(capConc, colConc);
  for (const band of [-0.95, 0.95]) {
    for (const off of [-0.14, 0, 0.14]) {
      capGroup.add(eBentBar([[-1.3, 0.55, band + off], [-1.3, 0.16, band + off], [1.3, 0.16, band + off], [1.3, 0.55, band + off]], 0.026, kit.rebarSecondary));
      capGroup.add(eBentBar([[band + off, 0.58, -1.3], [band + off, 0.21, -1.3], [band + off, 0.21, 1.3], [band + off, 0.58, 1.3]], 0.026, kit.rebarSecondary));
    }
  }
  for (const y of [0.32, 0.56, 0.78]) {
    const cerco = eStirrup(2.62, 2.62, 0.022, kit.rebarStirrup, 'xz');
    cerco.position.set(0, y, 0);
    capGroup.add(cerco);
  }
  root.add(capGroup);
  addExp(explodables, capGroup, [0, 0.62, 0]);

  forceGroup.add(eArrow([0, 3.8, 0], [0, 3.12, 0], kit.forceComp, 0.042, 0.1, 0.22));
  pileCoords.forEach(([px, pz]) => {
    forceGroup.add(eArrow([px * 0.18, 2.75, pz * 0.18], [px, 1.98, pz], kit.forceComp, 0.032, 0.08, 0.19));
  });
  forceGroup.add(eArrow([-0.92, 2.02, 0.95], [0.92, 2.02, 0.95], kit.forceTens, 0.028, 0.075, 0.18));

  return { root, concreteMeshes, forceGroup, explodables, update: () => {} };
}

export function buildDetailModel(id: StructuralDetailId, kit: EtsiePbrKit): Concrete3DModel {
  switch (id) {
    case 'det-microestructura':
      return buildMicroestructura(kit);
    case 'det-nudo-viga-pilar':
      return buildNudoVigaPilar(kit);
    case 'det-armaduras-solape':
      return buildArmadurasSolape(kit);
    case 'det-forjado-reticular':
      return buildForjadoReticular(kit);
    case 'det-zapata-muro':
      return buildZapataMuro(kit);
    case 'det-encepado-pilotes':
      return buildEncepadoPilotes(kit);
  }
}

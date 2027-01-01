import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { CHIM_X, CHIM_Z, EAVE_H, FY, HOUSE_D, HOUSE_W, PEAK_H, WALL_T } from './vannaVenturiConstants';

export interface VannaVenturiMaterials {
  sageStucco: THREE.MeshStandardMaterial;
  whiteTrim: THREE.MeshStandardMaterial;
  interiorPlaster: THREE.MeshStandardMaterial;
  roofShingle: THREE.MeshStandardMaterial;
  bluestone: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  darkTrim: THREE.MeshStandardMaterial;
  hearthStone: THREE.MeshStandardMaterial;
  darkPorch: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  emberMat: THREE.MeshStandardMaterial;
  flameMat: THREE.MeshBasicMaterial;
  sofaMat: THREE.MeshStandardMaterial;
}

export interface VannaVenturiArchResult {
  interiorLights: THREE.PointLight[];
  flameGroup: THREE.Group;
  hearthLight: THREE.PointLight;
}

/**
 * Builds Layers 2–7 of Robert Venturi's Vanna Venturi House ("Mother's House", 1962–1964):
 *  - Foundation plinth, bluestone front entry steps & rear Pennsylvania bluestone garden patio
 *  - Iconic pale sage-green stucco Front "Billboard" Split-Gable Screen Facade with applied segmental arch,
 *    continuous dado molding, 5-pane modern ribbon window (left) vs. traditional 4-pane square window (right)
 *  - Monumental off-center chimney mass with TRUE 3D recessed limestone hearth, charred oak logs & live flickering flame!
 *  - Competing narrowing oak staircase + Venturi's famous 2nd-floor "Stair to Nowhere" climbing to a blank wall!
 *  - Rear garden elevation with tall French doors & giant semicircular Palladian/Diocletian lunette clerestory!
 */
export function buildVannaVenturiArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: VannaVenturiMaterials,
): VannaVenturiArchResult {
  const interiorLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: PLINTH — FOUNDATION SLAB, PORCH STEPS & REAR BLUESTONE PATIO
  // =========================================================================
  const plinth = layers.plinth;
  addBeveledBox(plinth, HOUSE_W + 0.3, FY, HOUSE_D + 0.3, 0, FY / 2, 0, mats.concrete, { radius: 0.015 });
  addBeveledBox(plinth, 4.6, 0.21, 1.55, 0, 0.105, HOUSE_D / 2 + 0.77, mats.bluestone, { radius: 0.012 });
  addBeveledBox(plinth, 4.6, 0.21, 0.88, 0, 0.315, HOUSE_D / 2 + 0.44, mats.bluestone, { radius: 0.012 });
  addBeveledBox(plinth, 11.4, 0.24, 4.8, 0, 0.12, -HOUSE_D / 2 - 2.3, mats.bluestone, { radius: 0.015, cast: false });

  // =========================================================================
  // LAYER 3: STRUCTURE — SIDE STUCCO WALLS, OAK MEZZANINE & SPLIT ROOF SLOPES
  // =========================================================================
  const struct = layers.structure;
  addSharpBox(struct, WALL_T, EAVE_H, HOUSE_D - 0.5, -HOUSE_W / 2 + WALL_T / 2, FY + EAVE_H / 2, 0, mats.sageStucco);
  addSharpBox(struct, WALL_T, EAVE_H, HOUSE_D - 0.5, HOUSE_W / 2 - WALL_T / 2, FY + EAVE_H / 2, 0, mats.sageStucco);

  // Side functional windows with crisp white wood frames
  addSharpBox(struct, 0.42, 1.25, 2.2, -HOUSE_W / 2 + 0.14, FY + 2.1, -1.0, mats.whiteTrim);
  addSharpBox(struct, 0.44, 1.08, 2.0, -HOUSE_W / 2 + 0.14, FY + 2.1, -1.0, mats.clearGlass, false, false);
  addSharpBox(struct, 0.42, 1.65, 1.4, HOUSE_W / 2 - 0.14, FY + 2.2, -0.8, mats.whiteTrim);
  addSharpBox(struct, 0.44, 1.48, 1.2, HOUSE_W / 2 - 0.14, FY + 2.2, -0.8, mats.clearGlass, false, false);

  // Second-floor oak studio mezzanine slab + crisp white plaster ceiling undersides
  addSharpBox(struct, HOUSE_W - 0.8, 0.26, 4.4, 0, FY + 3.10, -1.8, mats.oak);
  addSharpBox(struct, HOUSE_W - 0.85, 0.04, 4.35, 0, FY + 2.95, -1.8, mats.interiorPlaster, false, true);
  addSharpBox(struct, 4.6, 0.26, 3.6, -4.4, FY + 3.10, 2.0, mats.oak);
  addSharpBox(struct, 4.6, 0.26, 3.6, 4.4, FY + 3.10, 2.0, mats.oak);

  // Iconic Split-Gable Pitched Roof Slopes leaving the dramatic central cleft open!
  const buildRoofSlope = (side: -1 | 1) => {
    const dx = HOUSE_W / 2 - 0.95;
    const dy = PEAK_H - EAVE_H;
    const slopeLen = Math.hypot(dx, dy) + 0.36;
    const ang = Math.atan2(dy, dx);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.28, HOUSE_D + 0.24), mats.roofShingle);
    mesh.position.set(side * (0.95 + dx / 2), FY + EAVE_H + dy / 2, -0.08);
    mesh.rotation.z = -side * ang;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    struct.add(mesh);
  };
  buildRoofSlope(-1);
  buildRoofSlope(1);

  // =========================================================================
  // LAYER 4: ICONIC FRONT "BILLBOARD" SPLIT-GABLE SCREEN FACADE (+Z)
  // =========================================================================
  const bill = layers.billboard;
  const FZ = HOUSE_D / 2 - WALL_T / 2;
  const PORCH_HW = 2.15;
  const CLEFT_HW = 0.98;

  // Left Wing with genuine 5-pane horizontal modernist ribbon window opening!
  addSharpBox(bill, 4.95, 1.55, WALL_T, -4.625, FY + 0.775, FZ, mats.sageStucco);
  addSharpBox(bill, 4.95, 2.45, WALL_T, -4.625, FY + 2.70 + 1.225, FZ, mats.sageStucco);
  addSharpBox(bill, 0.75, 1.15, WALL_T, -6.725, FY + 2.125, FZ, mats.sageStucco);
  addSharpBox(bill, 0.60, 1.15, WALL_T, -2.45, FY + 2.125, FZ, mats.sageStucco);
  addSharpBox(bill, 3.60, 1.15, 0.06, -4.55, FY + 2.125, FZ, mats.clearGlass, false, false);
  addSharpBox(bill, 3.68, 0.09, 0.24, -4.55, FY + 1.58, FZ + 0.04, mats.whiteTrim);
  addSharpBox(bill, 3.68, 0.09, 0.24, -4.55, FY + 2.68, FZ + 0.04, mats.whiteTrim);
  for (let i = 0; i <= 5; i++) {
    addSharpBox(bill, 0.07, 1.15, 0.20, -6.35 + (i * 3.60) / 5, FY + 2.125, FZ + 0.04, mats.whiteTrim);
  }

  // Right Wing with genuine oversized traditional 4-pane square sash window!
  addSharpBox(bill, 4.95, 1.05, WALL_T, 4.625, FY + 0.525, FZ, mats.sageStucco);
  addSharpBox(bill, 4.95, 2.00, WALL_T, 4.625, FY + 3.15 + 1.00, FZ, mats.sageStucco);
  addSharpBox(bill, 1.40, 2.10, WALL_T, 2.85, FY + 2.10, FZ, mats.sageStucco);
  addSharpBox(bill, 1.45, 2.10, WALL_T, 6.375, FY + 2.10, FZ, mats.sageStucco);
  addSharpBox(bill, 2.10, 2.10, 0.06, 4.60, FY + 2.10, FZ, mats.clearGlass, false, false);
  addSharpBox(bill, 2.18, 0.10, 0.24, 4.60, FY + 1.08, FZ + 0.04, mats.whiteTrim);
  addSharpBox(bill, 2.18, 0.10, 0.24, 4.60, FY + 3.12, FZ + 0.04, mats.whiteTrim);
  addSharpBox(bill, 0.10, 2.14, 0.24, 3.55, FY + 2.10, FZ + 0.04, mats.whiteTrim);
  addSharpBox(bill, 0.10, 2.14, 0.24, 5.65, FY + 2.10, FZ + 0.04, mats.whiteTrim);
  addSharpBox(bill, 0.08, 2.08, 0.18, 4.60, FY + 2.10, FZ + 0.04, mats.whiteTrim);
  addSharpBox(bill, 2.08, 0.08, 0.18, 4.60, FY + 2.10, FZ + 0.04, mats.whiteTrim);

  // Horizontal Porch Lintel & Deep Shadowed Recessed Entry Porch Pocket
  addSharpBox(bill, PORCH_HW * 2 + 0.2, 2.00, WALL_T, 0, FY + 4.15, FZ, mats.sageStucco);
  addSharpBox(bill, 0.26, 3.18, 2.0, -PORCH_HW, FY + 1.59, FZ - 1.0, mats.sageStucco);
  addSharpBox(bill, 0.26, 3.18, 2.0, PORCH_HW, FY + 1.59, FZ - 1.0, mats.sageStucco);
  addSharpBox(bill, PORCH_HW * 2 + 0.2, 0.22, 2.1, 0, FY + 3.18, FZ - 1.0, mats.darkPorch);
  addSharpBox(bill, PORCH_HW * 2, 3.15, 0.26, 0, FY + 1.575, FZ - 2.0, mats.darkPorch);
  // Crisp glazed entry door with brass handle & tall sidelight inside the porch recess
  addBeveledBox(bill, 1.02, 2.34, 0.12, -0.78, FY + 1.18, FZ - 1.84, mats.whiteTrim, { radius: 0.01 });
  addSharpBox(bill, 0.72, 1.10, 0.14, -0.78, FY + 1.62, FZ - 1.84, mats.clearGlass, false, false);
  addSharpBox(bill, 0.85, 2.34, 0.06, 0.45, FY + 1.18, FZ - 1.84, mats.clearGlass, false, false);

  // Iconic Split-Gable Triangular Pediment Halves framing the central cleft!
  const buildGableHalf = (side: -1 | 1) => {
    const s = new THREE.Shape();
    s.moveTo(side * (HOUSE_W / 2), 0);
    s.lineTo(side * CLEFT_HW, 0);
    s.lineTo(side * CLEFT_HW, PEAK_H - EAVE_H);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: WALL_T, bevelEnabled: false });
    const m = new THREE.Mesh(geo, mats.sageStucco);
    m.position.set(0, FY + EAVE_H, FZ - WALL_T / 2);
    m.castShadow = true;
    m.receiveShadow = true;
    bill.add(m);
  };
  buildGableHalf(-1);
  buildGableHalf(1);

  // SIGNATURE VENTURI APPLIED MANNERIST ORNAMENT: Thin Horizontal Dado Rail + Applied Segmental Arch!
  addBeveledBox(bill, HOUSE_W + 0.14, 0.13, 0.13, 0, FY + 3.22, FZ + WALL_T / 2 + 0.05, mats.whiteTrim, { radius: 0.01 });
  const archPts: THREE.Vector3[] = [];
  const archR = 3.1;
  const archSpan = 0.72;
  for (let i = 0; i <= 28; i++) {
    const t = -archSpan + (i / 28) * archSpan * 2;
    archPts.push(new THREE.Vector3(Math.sin(t) * archR, Math.cos(t) * archR - Math.cos(archSpan) * archR, 0));
  }
  const archMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts), 32, 0.075, 10, false), mats.whiteTrim);
  archMesh.position.set(0, FY + 3.30, FZ + WALL_T / 2 + 0.06);
  archMesh.castShadow = true;
  bill.add(archMesh);

  // =========================================================================
  // LAYER 5: COMPETING CENTRAL CORE — OFF-CENTER CHIMNEY, LIVE HEARTH & STAIRS!
  // =========================================================================
  const core = layers.coreStair;
  // Oversized monumental chimney mass shifted deliberately +0.34 m off-axis behind the cleft!
  addBeveledBox(core, 2.35, 10.2, 1.55, CHIM_X, FY + 5.1, CHIM_Z, mats.sageStucco, { radius: 0.015 });
  addBeveledBox(core, 2.50, 0.18, 1.70, CHIM_X, FY + 10.25, CHIM_Z, mats.darkTrim, { radius: 0.015 });

  // TRUE 3D RECESSED LIMESTONE FIREPLACE HEARTH SURROUND with charred logs, glowing embers & live flame!
  const hearthZ = CHIM_Z - 0.80;
  addBeveledBox(core, 2.24, 0.14, 0.72, CHIM_X, FY + 0.07, hearthZ - 0.18, mats.hearthStone, { radius: 0.015 });
  addBeveledBox(core, 0.44, 1.25, 0.46, CHIM_X - 0.88, FY + 0.76, hearthZ - 0.08, mats.hearthStone, { radius: 0.01 });
  addBeveledBox(core, 0.44, 1.25, 0.46, CHIM_X + 0.88, FY + 0.76, hearthZ - 0.08, mats.hearthStone, { radius: 0.01 });
  addBeveledBox(core, 2.20, 0.36, 0.48, CHIM_X, FY + 1.48, hearthZ - 0.08, mats.hearthStone, { radius: 0.012 });
  // Dark soot-lined recessed firebox back wall + proud charred firewood logs & glowing live flame!
  addSharpBox(core, 1.32, 1.18, 0.10, CHIM_X, FY + 0.72, hearthZ + 0.04, mats.darkPorch, false, false);
  const logMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#2b1e16', roughness: 0.92 }));
  for (const [lx, ly, lz, ry] of [[-0.22, 0.22, -0.08, 0.25], [0.20, 0.22, -0.10, -0.32], [0.0, 0.30, -0.12, 0.08]] as const) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.62, 8), logMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = ry;
    log.position.set(CHIM_X + lx, FY + ly, hearthZ + lz);
    core.add(log);
  }
  addSharpBox(core, 0.78, 0.10, 0.26, CHIM_X, FY + 0.16, hearthZ - 0.10, mats.emberMat, false, false);
  const flameGroup = new THREE.Group();
  flameGroup.position.set(CHIM_X, FY + 0.36, hearthZ - 0.12);
  for (const [fx, fs, fh] of [[-0.14, 0.12, 0.38], [0.02, 0.15, 0.48], [0.16, 0.11, 0.34]] as const) {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(fs, fh, 7), mats.flameMat);
    fl.position.set(fx, fh * 0.45, 0);
    flameGroup.add(fl);
  }
  core.add(flameGroup);
  const hearthLight = new THREE.PointLight('#ff923a', 5.5, 9.0, 1.8);
  hearthLight.position.set(CHIM_X, FY + 0.72, hearthZ - 0.55);
  core.add(hearthLight);

  // Main Competing Narrowing Oak Staircase wrapping tightly past the chimney mass up to the 2nd-floor study!
  for (let s = 0; s < 14; s++) {
    const sy = FY + 0.22 + s * 0.22;
    const sx = -1.65 + (s < 7 ? 0 : (s - 7) * 0.12);
    const sz = 1.65 - s * 0.26;
    const wStep = s < 6 ? 1.15 : 0.88; // Venturi's celebrated narrowing tread!
    addBeveledBox(core, wStep, 0.12, 0.28, sx, sy, sz, mats.oak, { radius: 0.008 });
  }
  // THE FAMOUS "STAIR TO NOWHERE" (2nd-floor dead-end flight climbing straight into a blank upper stucco wall!)
  for (let s = 0; s < 9; s++) {
    const sy = FY + 3.30 + s * 0.23;
    const sx = 1.35;
    const sz = 0.25 - s * 0.26;
    addBeveledBox(core, 0.92, 0.12, 0.28, sx, sy, sz, mats.oak, { radius: 0.008 });
  }
  addBeveledBox(core, 0.12, 2.22, 2.35, 0.88, FY + 4.32, -0.85, mats.whiteTrim, { radius: 0.01 });

  // =========================================================================
  // LAYER 6: REAR GARDEN FACADE (-Z) & GIANT SEMICIRCULAR DIOCLETIAN LUNETTE!
  // =========================================================================
  const rear = layers.rearLunette;
  const RZ = -HOUSE_D / 2 + WALL_T / 2;
  addSharpBox(rear, 3.2, 3.15, WALL_T, -5.5, FY + 1.575, RZ, mats.sageStucco);
  addSharpBox(rear, 3.2, 3.15, WALL_T, 5.5, FY + 1.575, RZ, mats.sageStucco);
  addSharpBox(rear, 7.8, 3.10, 0.06, 0, FY + 1.55, RZ, mats.clearGlass, false, false);
  for (let rx = -3.8; rx <= 3.85; rx += 1.52) {
    addSharpBox(rear, 0.09, 3.12, 0.20, rx, FY + 1.56, RZ, mats.whiteTrim);
  }

  addSharpBox(rear, HOUSE_W, 0.72, WALL_T, 0, FY + 3.46, RZ, mats.sageStucco);
  const upperRearShape = new THREE.Shape();
  const lunBase = 3.78;
  const lunR = 2.55;
  upperRearShape.moveTo(-HOUSE_W / 2, 0);
  upperRearShape.lineTo(-lunR, 0);
  for (let i = 0; i <= 28; i++) {
    const a = Math.PI - (i / 28) * Math.PI;
    upperRearShape.lineTo(Math.cos(a) * lunR, Math.sin(a) * lunR);
  }
  upperRearShape.lineTo(HOUSE_W / 2, 0);
  upperRearShape.lineTo(HOUSE_W / 2, EAVE_H - lunBase);
  upperRearShape.lineTo(0, PEAK_H - lunBase - 0.12);
  upperRearShape.lineTo(-HOUSE_W / 2, EAVE_H - lunBase);
  upperRearShape.closePath();
  const rearUpperMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(upperRearShape, { depth: WALL_T, bevelEnabled: false }),
    mats.sageStucco,
  );
  rearUpperMesh.position.set(0, FY + lunBase, RZ - WALL_T / 2);
  rearUpperMesh.castShadow = true;
  rearUpperMesh.receiveShadow = true;
  rear.add(rearUpperMesh);

  const lunetteShape = new THREE.Shape();
  lunetteShape.absarc(0, 0, lunR, 0, Math.PI, false);
  lunetteShape.closePath();
  const lunetteGlass = new THREE.Mesh(new THREE.ShapeGeometry(lunetteShape, 32), mats.clearGlass);
  lunetteGlass.position.set(0, FY + lunBase, RZ);
  lunetteGlass.rotation.y = Math.PI;
  rear.add(lunetteGlass);

  const lunArcPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI;
    lunArcPts.push(new THREE.Vector3(Math.cos(a) * (lunR + 0.02), Math.sin(a) * (lunR + 0.02), 0));
  }
  const lunFrame = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lunArcPts), 32, 0.10, 10, false), mats.whiteTrim);
  lunFrame.position.set(0, FY + lunBase, RZ - 0.06);
  rear.add(lunFrame);
  addSharpBox(rear, lunR * 2 + 0.14, 0.12, 0.24, 0, FY + lunBase + 0.02, RZ - 0.04, mats.whiteTrim);
  addSharpBox(rear, 0.10, 2.38, 0.20, -0.88, FY + lunBase + 1.19, RZ - 0.04, mats.whiteTrim);
  addSharpBox(rear, 0.10, 2.38, 0.20, 0.88, FY + lunBase + 1.19, RZ - 0.04, mats.whiteTrim);

  // =========================================================================
  // LAYER 7: INTERIOR — DOUBLE-HEIGHT LIVING HALL, CURVED DINING WALL & LIGHT
  // =========================================================================
  const intGrp = layers.interior;
  addSharpBox(intGrp, HOUSE_W - 0.8, 0.08, HOUSE_D - 0.8, 0, FY + 0.04, 0, mats.oak, false, true);
  // Venturi's playful curved plaster dining partition wall
  const diningCurve = new THREE.Mesh(
    new THREE.CylinderGeometry(2.0, 2.0, 3.0, 24, 1, true, Math.PI * 0.2, Math.PI * 0.55),
    mats.interiorPlaster,
  );
  diningCurve.material.side = THREE.DoubleSide;
  diningCurve.position.set(-4.6, FY + 1.5, -1.6);
  intGrp.add(diningCurve);

  // Domestic Living Sofa, Woven Rug, Oak Dining Table & Built-In Bookcase
  const rugMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#c4b89f', roughness: 0.92 }));
  addSharpBox(intGrp, 3.2, 0.02, 2.4, -0.8, FY + 0.09, -2.0, rugMat, false, true);
  addBeveledBox(intGrp, 2.2, 0.44, 0.90, -2.4, FY + 0.26, -2.4, mats.sofaMat, { radius: 0.04 });
  addBeveledBox(intGrp, 2.2, 0.42, 0.22, -2.4, FY + 0.62, -2.75, mats.sofaMat, { radius: 0.04 });
  addBeveledBox(intGrp, 1.5, 0.08, 0.96, -5.2, FY + 0.74, 1.2, mats.oak, { radius: 0.01 });
  for (const [lx, lz] of [[-5.8, 0.8], [-4.6, 0.8], [-5.8, 1.6], [-4.6, 1.6]] as const) {
    addSharpBox(intGrp, 0.06, 0.70, 0.06, lx, FY + 0.36, lz, mats.darkTrim);
  }
  addBeveledBox(intGrp, 2.4, 2.2, 0.34, 4.4, FY + 1.15, -3.7, mats.oak, { radius: 0.01 });

  const plMain = new THREE.PointLight('#ffe2ac', 9.5, 18, 1.7);
  plMain.position.set(-1.5, FY + 3.6, -1.8);
  intGrp.add(plMain);
  interiorLights.push(plMain);

  const plUpper = new THREE.PointLight('#ffe6ba', 7.5, 15, 1.7);
  plUpper.position.set(0.2, FY + 5.6, -1.6);
  intGrp.add(plUpper);
  interiorLights.push(plUpper);

  return { interiorLights, flameGroup, hearthLight };
}

import * as THREE from 'three';
import { computeAbramsPhysics } from '@/data/concreteSteelData';
import {
  contactAO,
  eCable,
  eCyl,
  eLabel,
  floorGrimePatch,
  hexBolt,
  makeCanvasTex,
  makeRealisticSack,
  rBox,
  seededRand,
  type EtsiePbrKit,
} from './etsiePbrKit';
import {
  INTERACTIVE_STATION_ORDER,
  type Concrete3DModel,
  type InteractiveStationId,
  type LabRuntimeParams,
} from './types';

/* ============================================================================
 * HARQ · INTERACTIVE GUIDED 3D CONCRETE LAB — FIRST-PERSON ETSIE EDITION
 * Real-world carry-and-pour operations with articulated gloved technician hands:
 *  0. Cemento CEM II/A-L 42,5 R (pick slumped kraft sack -> scale -> mixer mouth + dust plume)
 *  1. Tolva Arena Silícea 0/4 mm (welded legs + lever -> steel bucket -> mixer mouth)
 *  2. Tolva Grava Caliza 4/20 mm (welded legs + lever -> steel skip -> mixer mouth)
 *  3. Agua + Sika ViscoCrete-3425 (graduated pitcher -> mixer mouth + splash)
 *  4. Amasadora Basculante ETSIE (hand presses green START -> continuous spin & tumbling mix)
 *  5. Vertido Real (hand turns wheel -> drum pours into steel tub -> scoop fills molds)
 *  6. Aguja Vibradora 12.000 vpm (hand plunges needle -> ripples & air-bubble expulsion)
 *  7. Desmoldeo Abrams (both hands grip chrome handles -> vertical lift -> yellow ruler slump)
 * ============================================================================ */

function tagStation(obj: THREE.Object3D, id: InteractiveStationId) {
  obj.userData.stationId = id;
  obj.traverse((child) => {
    child.userData.stationId = id;
  });
}

function smooth01(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

function makeDynamicScaleLcd(): {
  tex: THREE.CanvasTexture;
  draw: (kg: number, label: string) => void;
} {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  let last = '';
  const draw = (kg: number, label: string) => {
    const key = `${Math.round(kg)}|${label}`;
    if (key === last) return;
    last = key;
    ctx.fillStyle = '#081216';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = kg > 0 ? '#ff782f' : '#334155';
    ctx.lineWidth = 4;
    ctx.strokeRect(5, 5, 246, 118);
    ctx.fillStyle = kg > 0 ? '#ff9952' : '#64748b';
    ctx.font = 'bold 42px monospace';
    ctx.fillText(`${Math.round(kg)} kg`, 22, 68);
    ctx.fillStyle = '#9fe2bf';
    ctx.font = '600 15px monospace';
    ctx.fillText(label, 22, 102);
    tex.needsUpdate = true;
  };
  draw(0, 'BÁSCULA UNE ±1 g');
  return { tex, draw };
}

function makeDaqScreenTex(): {
  tex: THREE.CanvasTexture;
  draw: (step: number, designation: string, cement: number, water: number, wc: number, slumpMm: number) => void;
} {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  let lastSig = '';
  const draw = (step: number, designation: string, cement: number, water: number, wc: number, slumpMm: number) => {
    const sig = `${step}|${designation}|${cement}|${water}|${wc.toFixed(2)}|${slumpMm}`;
    if (sig === lastSig) return;
    lastSig = sig;
    ctx.fillStyle = '#0c161f';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#243445';
    ctx.fillRect(0, 0, 512, 42);
    ctx.fillStyle = '#f3f5f7';
    ctx.font = 'bold 18px Arial';
    ctx.fillText('ETSIE  /  LAB INTERACTIVO', 16, 28);
    ctx.fillStyle = '#8fd4ff';
    ctx.font = '600 18px monospace';
    ctx.fillText(`PASO ${Math.min(8, step + 1)}/8`, 392, 28);

    ctx.fillStyle = '#67daa8';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(step >= 8 ? 'AMASADA COMPLETADA' : designation, 18, 78);

    ctx.fillStyle = '#ff822f';
    ctx.font = 'bold 42px monospace';
    ctx.fillText(step >= 8 ? `${slumpMm} mm` : `${cement} kg`, 18, 134);
    ctx.fillStyle = '#a9b6c4';
    ctx.font = '600 15px monospace';
    ctx.fillText(step >= 8 ? 'ASIENTO CONO ABRAMS' : 'CEMENTO CEM II 42,5 R', 18, 160);

    ctx.fillStyle = '#dde5ed';
    ctx.font = '600 20px monospace';
    ctx.fillText(`Agua: ${water} L   a/c: ${wc.toFixed(2)}`, 18, 206);
    ctx.fillStyle = '#8fd4ff';
    ctx.font = '600 18px monospace';
    ctx.fillText(`Slump est.: ${slumpMm} mm`, 18, 240);

    ctx.fillStyle = '#1f2b38';
    ctx.fillRect(18, 268, 476, 24);
    ctx.fillStyle = '#ff782f';
    ctx.fillRect(18, 268, Math.round(476 * Math.min(1, step / 8)), 24);
    ctx.strokeStyle = '#384c60';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 268, 476, 24);
    tex.needsUpdate = true;
  };
  return { tex, draw };
}

/** Articulated shoulder -> upper arm -> elbow -> forearm sleeve + industrial leather work glove */
function buildSingleHand(kit: EtsiePbrKit, side: -1 | 1): THREE.Group {
  const arm = new THREE.Group();
  // Upper arm extending backward & slightly outward from shoulder socket
  const upper = eCyl(arm, side * 0.08, -0.05, 0.56, 0.062, 0.068, 0.36, kit.sleeveMat, 16, 'z');
  upper.rotation.y = side * -0.18;
  upper.rotation.x = 0.14;
  // Elbow crease cuff
  eCyl(arm, side * 0.045, -0.032, 0.39, 0.056, 0.058, 0.075, kit.dark, 14, 'z');
  // Lab coat forearm sleeve extending smoothly forward from elbow to wrist
  const fore = eCyl(arm, side * 0.015, -0.02, 0.23, 0.048, 0.056, 0.32, kit.sleeveMat, 16, 'z');
  fore.rotation.y = side * 0.1;
  // Hi-vis reflective cuff band
  eCyl(arm, 0, -0.015, 0.092, 0.047, 0.048, 0.018, kit.spindle, 14, 'z');
  // Inner cuff + wrist skin
  eCyl(arm, 0, -0.015, 0.078, 0.043, 0.045, 0.028, kit.dark, 14, 'z');
  eCyl(arm, 0, -0.015, 0.056, 0.038, 0.04, 0.032, kit.skinMat, 14, 'z');
  // Textured work glove palm + dorsal guard
  rBox(arm, 0, -0.01, -0.02, 0.096, 0.044, 0.112, kit.gloveMat, 0.016);
  rBox(arm, 0, 0.012, -0.015, 0.082, 0.012, 0.068, kit.dark, 0.004);
  // 4 curled gripping fingers
  for (let i = 0; i < 4; i++) {
    const fx = (i - 1.5) * 0.021;
    const f1 = rBox(arm, fx, -0.016, -0.085, 0.018, 0.02, 0.052, kit.gloveMat, 0.007);
    f1.rotation.x = 0.48;
    const f2 = rBox(arm, fx, -0.042, -0.105, 0.016, 0.018, 0.04, kit.gloveMat, 0.006);
    f2.rotation.x = 1.05;
  }
  // Opposable thumb gripping side
  const thumb = rBox(arm, -side * 0.052, -0.02, -0.038, 0.024, 0.022, 0.06, kit.gloveMat, 0.008);
  thumb.rotation.y = side * 0.42;
  thumb.rotation.x = 0.25;
  return arm;
}

/** Realistic technician shoulder/torso anchor so arms are never floating disembodied stumps */
function buildOperatorTorso(kit: EtsiePbrKit): THREE.Group {
  const body = new THREE.Group();
  // Chest / lab coat upper torso
  rBox(body, 0, -0.26, 0.68, 0.46, 0.46, 0.24, kit.sleeveMat, 0.04);
  // Shoulders collar & reflective safety vest stripes
  rBox(body, 0, -0.04, 0.68, 0.52, 0.09, 0.25, kit.sleeveMat, 0.035);
  rBox(body, -0.14, -0.24, 0.556, 0.042, 0.42, 0.012, kit.spindle, 0.003);
  rBox(body, 0.14, -0.24, 0.556, 0.042, 0.42, 0.012, kit.spindle, 0.003);
  rBox(body, 0, -0.34, 0.556, 0.44, 0.032, 0.012, kit.spindle, 0.003);
  // Shoulder ball caps seamlessly connecting both upper arms
  for (const sx of [-0.26, 0.26]) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 12), kit.sleeveMat);
    sh.position.set(sx, -0.055, 0.68);
    sh.castShadow = true;
    body.add(sh);
  }
  // Neck + collared lab shirt opening
  eCyl(body, 0, 0.03, 0.68, 0.068, 0.076, 0.11, kit.skinMat, 14);
  eCyl(body, 0, -0.005, 0.68, 0.09, 0.1, 0.045, kit.dark, 16);
  // Subtle lower waist anchor + dark belt
  rBox(body, 0, -0.52, 0.69, 0.42, 0.08, 0.22, kit.dark, 0.02);
  return body;
}

/** Realistic steel galvanized hopper with legs welded cleanly to the rim collar corners */
function buildWeldedHopper(
  kit: EtsiePbrKit,
  opts: {
    rimW: number;
    rimY: number;
    funnelH: number;
    label: string;
    rimMat: THREE.Material;
    binBottomR: number;
  }
): { group: THREE.Group; lever: THREE.Group } {
  const g = new THREE.Group();
  const { rimW, rimY, funnelH, label, rimMat, binBottomR } = opts;
  const legOff = rimW * 0.5 - 0.04;
  const topR = (rimW * Math.SQRT2) / 2 - 0.01;
  const funnelMidY = rimY - funnelH / 2 - 0.02;

  // Welded structural legs spanning FULL height from bolted floor plate straight up into rim flange
  for (const lx of [-legOff, legOff]) {
    for (const lz of [-legOff, legOff]) {
      rBox(g, lx, rimY / 2, lz, 0.068, rimY, 0.068, kit.dark, 0.008);
      rBox(g, lx, 0.022, lz, 0.15, 0.044, 0.15, kit.iron, 0.006);
      hexBolt(g, kit, lx + (lx > 0 ? 0.04 : -0.04), 0.048, lz + (lz > 0 ? 0.04 : -0.04), 0.012, 'y');
      // Corner gusset bracket right under top flange
      hexBolt(g, kit, lx, rimY - 0.06, lz + (lz > 0 ? 0.036 : -0.036), 0.014, 'z');
    }
  }
  // Horizontal mid-frame steel cross braces binding all 4 legs solidly
  const braceY = rimY - funnelH - 0.04;
  for (const s of [-1, 1]) {
    rBox(g, 0, braceY, s * legOff, legOff * 2, 0.048, 0.048, kit.iron, 0.005);
    rBox(g, s * legOff, braceY, 0, 0.048, 0.048, legOff * 2, kit.iron, 0.005);
    rBox(g, 0, 0.34, s * legOff, legOff * 2, 0.036, 0.036, kit.dark, 0.004);
  }
  // Square pyramidal galvanized funnel seated tightly inside the welded steel frame
  const bin = eCyl(g, 0, funnelMidY, 0, topR, binBottomR, funnelH, kit.galvanized, 4);
  bin.rotation.y = Math.PI / 4;
  // Welded heavy steel collar flange around top rim
  rBox(g, 0, rimY + 0.02, 0, rimW + 0.06, 0.085, rimW + 0.06, rimMat, 0.012);
  // Crisp front plate label attached flush to sloping front face
  const faceZ = (topR + binBottomR) * 0.36;
  const lbl = eLabel(g, kit, 0, funnelMidY + 0.04, faceZ + 0.02, rimW * 0.56, 0.115, label, '#fff', '#171b20', 0.58);
  lbl.rotation.x = 0.32;

  // Tapered steel bottom discharge sleeve + side guillotine gate lever
  eCyl(g, 0, braceY - 0.08, 0, binBottomR * 0.68, binBottomR * 0.58, 0.16, kit.dark, 16);
  const lever = new THREE.Group();
  lever.position.set(binBottomR * 0.72, braceY - 0.08, 0.12);
  rBox(lever, 0.18, 0, 0, 0.38, 0.028, 0.032, kit.steel, 0.004);
  eCyl(lever, 0.36, 0, 0, 0.028, 0.028, 0.11, kit.paint, 12, 'x');
  g.add(lever);

  return { group: g, lever };
}

/** Realistic galvanized steel bucket with wire bail handle & optional aggregate/sand fill */
function makeSteelBucket(kit: EtsiePbrKit, fillMat: THREE.Material | null): THREE.Group {
  const b = new THREE.Group();
  eCyl(b, 0, 0.16, 0, 0.155, 0.125, 0.32, kit.galvanized, 24, 'y', true);
  eCyl(b, 0, 0.008, 0, 0.125, 0.125, 0.016, kit.dark, 24);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.156, 0.008, 10, 28), kit.chrome);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.318;
  b.add(rim);
  if (fillMat) {
    eCyl(b, 0, 0.25, 0, 0.145, 0.12, 0.1, fillMat, 20);
  }
  return b;
}

export function buildInteractiveConcreteLab(kit: EtsiePbrKit): Concrete3DModel {
  const root = new THREE.Group();
  const concreteMeshes: THREE.Mesh[] = [];
  const forceGroup = new THREE.Group();
  root.add(forceGroup);

  const stations = new Map<InteractiveStationId, THREE.Object3D>();
  const stationPositions = new Map<InteractiveStationId, THREE.Vector3>();

  // Local dust & splatter decals right beneath working stations
  floorGrimePatch(root, kit, -3.15, 1.32, 1.9, 1.65, 'dust', 0.35, 0.62);
  floorGrimePatch(root, kit, -0.1, 0.12, 2.3, 1.9, 'stain', 0.7, 0.56);
  floorGrimePatch(root, kit, 1.05, 0.06, 1.2, 1.05, 'stain', -0.4, 0.52);

  const chromeTorus = (parent: THREE.Object3D, y: number, r: number, t: number, mat: THREE.Material) => {
    const o = new THREE.Mesh(new THREE.TorusGeometry(r, t, 12, 64), mat);
    o.rotation.x = Math.PI / 2;
    o.position.y = y;
    o.castShadow = true;
    parent.add(o);
    return o;
  };

  // =========================================================================
  // STATION 0: CEMENTO CEM II/A-L 42,5 R (EURO-PALLET + REALISTIC SACKS + SCALE)
  // =========================================================================
  const cementStation = new THREE.Group();
  cementStation.position.set(-3.15, 0, 1.32);
  contactAO(cementStation, kit, 0.32, 0.004, 0.06, 2.75, 1.85);
  // Euro-pallet with realistic wood grain
  for (let i = 0; i < 5; i++) {
    rBox(cementStation, 0, 0.11, -0.4 + i * 0.2, 1.22, 0.032, 0.145, kit.wood, 0.006);
  }
  for (const bx of [-0.46, 0, 0.46]) {
    rBox(cementStation, bx, 0.045, 0, 0.105, 0.09, 0.96, kit.wood, 0.006);
  }
  // 6 organic slumped, wrinkled, pinched-corner kraft cement sacks
  const sackStackSpecs: [number, number, number, number, number][] = [
    [-0.27, 0.195, -0.02, 0.05, 1],
    [0.26, 0.195, 0.02, -0.07, 2],
    [-0.25, 0.335, 0.01, -0.04, 3],
    [0.27, 0.335, -0.02, 0.08, 4],
    [-0.14, 0.475, 0.02, 0.16, 5],
  ];
  const topPalletSack = makeRealisticSack(kit, 0.48, 0.142, 0.72, 6);
  topPalletSack.position.set(0.24, 0.475, -0.01);
  topPalletSack.rotation.y = -0.14;
  cementStation.add(topPalletSack);
  sackStackSpecs.forEach(([x, y, z, ry, seed]) => {
    const s = makeRealisticSack(kit, 0.48, 0.142, 0.72, seed);
    s.position.set(x, y, z);
    s.rotation.y = ry;
    cementStation.add(s);
  });

  // Precision stainless digital scale beside Euro-pallet
  rBox(cementStation, 0.92, 0.04, 0.18, 0.58, 0.08, 0.54, kit.dark, 0.012);
  rBox(cementStation, 0.92, 0.1, 0.18, 0.52, 0.03, 0.48, kit.spindle, 0.008);
  eCyl(cementStation, 0.92, 0.42, -0.06, 0.022, 0.022, 0.72, kit.chrome, 18);
  const scaleHead = rBox(cementStation, 0.92, 0.82, -0.04, 0.34, 0.19, 0.07, kit.dark, 0.012);
  scaleHead.rotation.x = -0.25;
  const scaleLcd = makeDynamicScaleLcd();
  const scaleScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.14),
    new THREE.MeshBasicMaterial({ map: scaleLcd.tex, toneMapped: false })
  );
  scaleScreen.position.set(0.92, 0.826, -0.001);
  scaleScreen.rotation.x = -0.25;
  cementStation.add(scaleScreen);
  hexBolt(cementStation, kit, 0.68, 0.09, 0.4, 0.014, 'y');
  hexBolt(cementStation, kit, 1.16, 0.09, 0.4, 0.014, 'y');
  tagStation(cementStation, 'cement');
  root.add(cementStation);
  stations.set('cement', cementStation);
  stationPositions.set('cement', new THREE.Vector3(-2.92, 1.15, 1.32));

  // =========================================================================
  // STATION 1: TOLVA DE ARENA SILÍCEA 0/4 mm (FIXED WELDED LEGS + BUCKET)
  // =========================================================================
  const sandStation = new THREE.Group();
  sandStation.position.set(-2.92, 0, -1.52);
  contactAO(sandStation, kit, 0, 0.004, 0, 2.0, 1.9);
  const sandHopper = buildWeldedHopper(kit, {
    rimW: 1.08,
    rimY: 1.66,
    funnelH: 0.86,
    label: 'ARENA  0/4',
    rimMat: kit.paint,
    binBottomR: 0.22,
  });
  sandStation.add(sandHopper.group);
  eCyl(sandStation, 0, 1.76, 0, 0.04, 0.48, 0.34, kit.sand, 28);
  const sandWaitingBucket = makeSteelBucket(kit, kit.sand);
  sandWaitingBucket.position.set(0, 0, 0.0);
  sandStation.add(sandWaitingBucket);
  tagStation(sandStation, 'sand');
  root.add(sandStation);
  stations.set('sand', sandStation);
  stationPositions.set('sand', new THREE.Vector3(-2.92, 2.18, -1.52));

  // =========================================================================
  // STATION 2: TOLVA DE GRAVA CALIZA 4/20 mm (FIXED WELDED LEGS + BUCKET)
  // =========================================================================
  const gravelStation = new THREE.Group();
  gravelStation.position.set(-0.9, 0, -2.35);
  contactAO(gravelStation, kit, 0, 0.004, 0, 2.2, 2.0);
  const gravelHopper = buildWeldedHopper(kit, {
    rimW: 1.2,
    rimY: 1.82,
    funnelH: 0.94,
    label: 'GRAVA  4/20',
    rimMat: kit.iron,
    binBottomR: 0.24,
  });
  gravelStation.add(gravelHopper.group);
  const stoneInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.06, 0), kit.concreteMud, 58);
  const rGravel = seededRand(612);
  const dStone = new THREE.Object3D();
  for (let i = 0; i < 58; i++) {
    const a = (i * 2.3999) % (Math.PI * 2);
    const rad = 0.06 + rGravel() * 0.44;
    dStone.position.set(Math.cos(a) * rad, 1.88 + (0.48 - rad) * 0.42, Math.sin(a) * rad);
    dStone.scale.set(0.75 + rGravel() * 0.72, 0.6 + rGravel() * 0.48, 0.78 + rGravel() * 0.5);
    dStone.rotation.set(rGravel() * 6, rGravel() * 6, rGravel() * 6);
    dStone.updateMatrix();
    stoneInst.setMatrixAt(i, dStone.matrix);
    stoneInst.setColorAt(i, new THREE.Color().setScalar(0.55 + rGravel() * 0.8));
  }
  stoneInst.castShadow = true;
  gravelStation.add(stoneInst);
  const gravelWaitingBucket = makeSteelBucket(kit, kit.gravel);
  gravelWaitingBucket.position.set(0, 0, 0);
  gravelStation.add(gravelWaitingBucket);
  tagStation(gravelStation, 'gravel');
  root.add(gravelStation);
  stations.set('gravel', gravelStation);
  stationPositions.set('gravel', new THREE.Vector3(-0.9, 2.38, -2.35));

  // =========================================================================
  // STATION 3: AGUA + SIKA VISCOCRETE-3425 (BOROSILICATE BENCH)
  // =========================================================================
  const waterStation = new THREE.Group();
  waterStation.position.set(1.45, 0, -2.1);
  contactAO(waterStation, kit, 0, 0.004, 0, 1.9, 1.35);
  rBox(waterStation, 0, 0.92, 0, 1.32, 0.06, 0.82, kit.cream, 0.012);
  rBox(waterStation, 0, 0.88, 0, 1.28, 0.035, 0.78, kit.iron);
  for (const lx of [-0.58, 0.58]) {
    for (const lz of [-0.34, 0.34]) {
      rBox(waterStation, lx, 0.44, lz, 0.055, 0.88, 0.055, kit.dark, 0.006);
      eCyl(waterStation, lx, 0.02, lz, 0.042, 0.042, 0.04, kit.black, 16);
    }
  }
  eLabel(waterStation, kit, 0, 0.91, 0.42, 0.74, 0.075, 'AGUA  +  SIKA VISCOCRETE', '#eef1ef', '#171b20', 0.52);
  const benchPitcher = new THREE.Group();
  benchPitcher.position.set(-0.24, 0.95, 0);
  const waterCol = eCyl(benchPitcher, 0, 0.36, 0, 0.168, 0.168, 0.68, kit.water, 28);
  eCyl(benchPitcher, 0, 0.43, 0, 0.19, 0.19, 0.86, kit.gradGlass, 32, 'y', true);
  chromeTorus(benchPitcher, 0.01, 0.192, 0.008, kit.chrome);
  chromeTorus(benchPitcher, 0.855, 0.192, 0.008, kit.chrome);
  eCyl(benchPitcher, 0, 0.012, 0, 0.22, 0.23, 0.028, kit.spindle, 32);
  waterStation.add(benchPitcher);

  // Sika ViscoCrete amber bottle + brass pump nozzle
  eCyl(waterStation, 0.3, 1.13, 0.04, 0.098, 0.098, 0.34, kit.sikaAmber, 22);
  eCyl(waterStation, 0.3, 1.19, 0.04, 0.11, 0.11, 0.46, kit.clearGlass, 24, 'y', true);
  chromeTorus(waterStation, 1.415, 0.112, 0.007, kit.chrome);
  eCyl(waterStation, 0.3, 1.46, 0.04, 0.052, 0.058, 0.085, kit.brass, 18);
  eCable(waterStation, [[0.3, 1.5, 0.04], [0.3, 1.62, 0.04], [0.14, 1.62, 0.08]], 0.014, kit.chrome);
  tagStation(waterStation, 'water');
  root.add(waterStation);
  stations.set('water', waterStation);
  stationPositions.set('water', new THREE.Vector3(1.45, 2.04, -2.1));

  // =========================================================================
  // STATION 4: AMASADORA INDUSTRIAL (LIVE MOUTH ANCHOR + ALWAYS SPINNING)
  // =========================================================================
  const mixerStation = new THREE.Group();
  mixerStation.position.set(-0.1, 0, 0.05);
  contactAO(mixerStation, kit, 0, 0.004, 0, 2.5, 2.0);
  rBox(mixerStation, 0, 0.26, 0, 1.54, 0.09, 1.06, kit.dark, 0.018);
  for (const wz of [-0.56, 0.56]) {
    eCyl(mixerStation, -0.56, 0.24, wz, 0.24, 0.24, 0.11, kit.black, 32, 'z');
    eCyl(mixerStation, -0.56, 0.24, wz, 0.12, 0.12, 0.125, kit.steel, 24, 'z');
    eCyl(mixerStation, -0.56, 0.24, wz, 0.05, 0.05, 0.135, kit.paint, 16, 'z');
  }
  for (const lz of [-0.42, 0.42]) {
    eCyl(mixerStation, 0.62, 0.13, lz, 0.045, 0.055, 0.26, kit.dark, 16);
    rBox(mixerStation, 0.62, 0.02, lz, 0.12, 0.04, 0.12, kit.black, 0.006);
  }
  for (const tz of [-0.54, 0.54]) {
    rBox(mixerStation, 0, 0.78, tz, 0.13, 1.06, 0.095, kit.dark, 0.012);
    hexBolt(mixerStation, kit, 0, 1.24, tz + (tz > 0 ? 0.055 : -0.055), 0.022, 'z');
  }
  // Motor enclosure with pushbuttons & power cable
  rBox(mixerStation, -0.48, 0.56, 0, 0.54, 0.48, 0.46, kit.cream, 0.025);
  for (let i = 0; i < 4; i++) {
    rBox(mixerStation, -0.48, 0.42 + i * 0.075, -0.236, 0.34, 0.02, 0.016, kit.iron);
  }
  eLabel(mixerStation, kit, -0.66, 0.65, 0.235, 0.12, 0.11, '⚠', '#000', 'transparent');
  const startLedMat = new THREE.MeshBasicMaterial({ color: '#15803d', toneMapped: false });
  const startBtn = eCyl(mixerStation, -0.42, 0.62, 0.24, 0.032, 0.032, 0.034, startLedMat, 16, 'z');
  eCyl(mixerStation, -0.54, 0.62, 0.24, 0.032, 0.032, 0.034, kit.red, 16, 'z');
  eCable(mixerStation, [[-0.48, 0.42, -0.24], [-0.85, 0.16, -0.4], [-1.35, 0.02, -0.55]], 0.016, kit.black);

  // Spoked tilting handwheel
  const tiltWheel = new THREE.Group();
  tiltWheel.position.set(0, 1.24, 0.66);
  const wRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 12, 36), kit.dark);
  wRim.castShadow = true;
  tiltWheel.add(wRim);
  for (let s = 0; s < 4; s++) {
    const spoke = eCyl(tiltWheel, 0, 0, 0, 0.014, 0.014, 0.54, kit.iron, 10);
    spoke.rotation.z = (s * Math.PI) / 4;
  }
  mixerStation.add(tiltWheel);

  // Rotating hollow orange LatheGeometry drum + exact live mouth/inner anchors
  const mixerTiltPivot = new THREE.Group();
  mixerTiltPivot.position.set(0, 1.24, 0);
  mixerTiltPivot.rotation.z = -0.44;
  mixerStation.add(mixerTiltPivot);
  const drumSpinGroup = new THREE.Group();
  mixerTiltPivot.add(drumSpinGroup);
  const drumProfile = [
    new THREE.Vector2(0.0, -0.58),
    new THREE.Vector2(0.46, -0.56),
    new THREE.Vector2(0.66, -0.26),
    new THREE.Vector2(0.68, 0.14),
    new THREE.Vector2(0.44, 0.56),
    new THREE.Vector2(0.39, 0.72),
    new THREE.Vector2(0.43, 0.74),
    new THREE.Vector2(0.35, 0.74),
    new THREE.Vector2(0.38, 0.54),
    new THREE.Vector2(0.62, 0.12),
    new THREE.Vector2(0.6, -0.24),
    new THREE.Vector2(0.42, -0.51),
    new THREE.Vector2(0.0, -0.52),
  ];
  const drumMesh = new THREE.Mesh(new THREE.LatheGeometry(drumProfile, 44), kit.paint);
  drumMesh.castShadow = true;
  drumMesh.receiveShadow = true;
  drumSpinGroup.add(drumMesh);
  chromeTorus(drumSpinGroup, -0.08, 0.685, 0.036, kit.dark);
  chromeTorus(drumSpinGroup, 0.72, 0.4, 0.02, kit.chrome);
  for (let b = 0; b < 3; b++) {
    const ang = (b * Math.PI * 2) / 3;
    const blade = rBox(drumSpinGroup, Math.cos(ang) * 0.48, 0.05, Math.sin(ang) * 0.48, 0.11, 0.74, 0.024, kit.steel, 0.004);
    blade.rotation.y = -ang + 0.35;
    blade.rotation.z = 0.25;
  }
  const mouthAnchor = new THREE.Object3D();
  mouthAnchor.position.set(0, 0.74, 0);
  mixerTiltPivot.add(mouthAnchor);
  const innerAnchor = new THREE.Object3D();
  innerAnchor.position.set(0, 0.08, 0);
  mixerTiltPivot.add(innerAnchor);

  const drumFillMat = kit.concreteFresh.clone();
  const drumFill = eCyl(drumSpinGroup, 0, -0.24, 0, 0.54, 0.4, 0.44, drumFillMat, 28);
  drumFill.scale.set(1, 0.02, 1);
  drumFill.visible = false;

  tagStation(mixerStation, 'mixer');
  root.add(mixerStation);
  stations.set('mixer', mixerStation);
  stationPositions.set('mixer', new THREE.Vector3(0.22, 2.25, 0.05));

  // Galvanized steel discharge mortar tub sitting right in front of the mixer mouth for Step 6!
  const pourTub = new THREE.Group();
  pourTub.position.set(1.06, 0, 0.06);
  contactAO(pourTub, kit, 0, 0.004, 0, 1.0, 0.85);
  rBox(pourTub, 0, 0.22, 0, 0.76, 0.42, 0.56, kit.galvanized, 0.02);
  rBox(pourTub, 0, 0.43, 0, 0.82, 0.036, 0.62, kit.iron, 0.008);
  const tubConcrete = rBox(pourTub, 0, 0.14, 0, 0.7, 0.22, 0.5, kit.concreteFresh, 0.01);
  tubConcrete.scale.y = 0.02;
  tubConcrete.visible = false;
  root.add(pourTub);

  // =========================================================================
  // STATION 5 & 7: MESA DE MOLDEO + EXACT ETSIE CONO DE ABRAMS + DAQ MONITOR
  // =========================================================================
  const castStation = new THREE.Group();
  castStation.position.set(2.48, 0, 0.78);
  contactAO(castStation, kit, 0, 0.004, 0, 2.8, 2.0);
  rBox(castStation, 0, 0.74, 0, 1.88, 0.036, 1.18, kit.steel, 0.012);
  rBox(castStation, 0, 0.69, 0, 1.84, 0.068, 1.15, kit.dark, 0.012);
  rBox(castStation, 0, 0.65, 0, 1.8, 0.018, 1.12, kit.paint, 0.006);
  for (const lx of [-0.84, 0.84]) {
    for (const lz of [-0.49, 0.49]) {
      rBox(castStation, lx, 0.34, lz, 0.075, 0.68, 0.075, kit.dark, 0.008);
      eCyl(castStation, lx, 0.018, lz, 0.06, 0.06, 0.036, kit.black, 20);
    }
  }
  rBox(castStation, 0, 0.14, -0.49, 1.62, 0.06, 0.06, kit.dark, 0.006);
  rBox(castStation, 0, 0.14, 0.49, 1.62, 0.06, 0.06, kit.dark, 0.006);
  eLabel(castStation, kit, 0, 0.69, 0.585, 0.68, 0.056, 'ETSIE  /  HORMIGÓN  FRESCO', '#eef1ef', '#171b20', 0.56);
  rBox(castStation, 0.42, 0.764, 0.02, 0.78, 0.012, 0.76, kit.wornPlate, 0.004);
  for (const s of [-1, 1]) {
    eCable(
      castStation,
      [
        [s * 0.82, 0.76, 0.14],
        [s * 0.86, 0.81, 0.12],
        [s * 0.86, 0.81, -0.12],
        [s * 0.82, 0.76, -0.14],
      ],
      0.012,
      kit.chrome
    );
  }

  // Split-steel cylinder mold Ø150×300 mm
  const moldGroup = new THREE.Group();
  moldGroup.position.set(-0.44, 0.765, 0.0);
  castStation.add(moldGroup);
  const moldHalfLeft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.62, 32, 1, true, 0, Math.PI),
    kit.galvanized
  );
  moldHalfLeft.position.y = 0.31;
  moldHalfLeft.castShadow = true;
  moldGroup.add(moldHalfLeft);
  const moldHalfRight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.62, 32, 1, true, Math.PI, Math.PI),
    kit.galvanized
  );
  moldHalfRight.position.y = 0.31;
  moldHalfRight.castShadow = true;
  moldGroup.add(moldHalfRight);
  eCyl(moldGroup, 0, 0.015, 0, 0.24, 0.24, 0.03, kit.dark, 32);
  const moldedSpec = eCyl(moldGroup, 0, 0.03, 0, 0.175, 0.175, 0.59, kit.concreteRaw, 32);
  moldedSpec.scale.y = 0.01;
  moldedSpec.visible = false;
  concreteMeshes.push(moldedSpec);

  // Exact ETSIE Abrams cone with handles
  const abramsGroup = new THREE.Group();
  abramsGroup.position.set(0.42, 0.77, 0.02);
  castStation.add(abramsGroup);
  const coneAssembly = new THREE.Group();
  abramsGroup.add(coneAssembly);
  const coneShell = eCyl(coneAssembly, 0, 0.3, 0, 0.1, 0.2, 0.6, kit.galvanized, 48, 'y', true);
  coneShell.castShadow = true;
  chromeTorus(coneAssembly, 0.008, 0.203, 0.008, kit.chrome);
  chromeTorus(coneAssembly, 0.592, 0.103, 0.008, kit.chrome);
  for (const s of [-1, 1]) {
    const foot = new THREE.Group();
    foot.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    rBox(foot, 0, 0.006, 0.26, 0.13, 0.012, 0.15, kit.galvanized, 0.004);
    eCable(
      foot,
      [
        [0, 0.24, 0.16],
        [0, 0.23, 0.22],
        [0, 0.28, 0.24],
        [0, 0.39, 0.22],
        [0, 0.42, 0.14],
      ],
      0.01,
      kit.chrome
    );
    coneAssembly.add(foot);
  }
  const plaque = new THREE.Group();
  plaque.position.set(0, 0.36, 0.148);
  plaque.rotation.x = -0.165;
  rBox(plaque, 0, 0, 0, 0.13, 0.082, 0.008, kit.black, 0.004);
  eLabel(plaque, kit, 0, 0.012, 0.005, 0.115, 0.036, 'ETSIE / UPV', '#fff', '#282c2f', 0.58);
  eLabel(plaque, kit, 0, -0.018, 0.005, 0.115, 0.022, 'H04 · 300 mm', '#15181d', '#fe7625', 0.65);
  coneAssembly.add(plaque);

  // Slumped concrete inside cone with embedded pebbles
  const abramsConcreteGroup = new THREE.Group();
  abramsConcreteGroup.visible = false;
  const slumpGeo = new THREE.CylinderGeometry(0.098, 0.195, 0.56, 36, 12);
  const abramsConcrete = new THREE.Mesh(slumpGeo, kit.concreteFresh);
  abramsConcrete.position.y = 0.28;
  abramsConcrete.castShadow = true;
  abramsConcrete.receiveShadow = true;
  abramsConcreteGroup.add(abramsConcrete);

  const pebCount = 150;
  const pebInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.011, 0), kit.concreteMud, pebCount);
  const rPeb = seededRand(818);
  const dPeb = new THREE.Object3D();
  for (let i = 0; i < pebCount; i++) {
    const t = rPeb();
    const ang = rPeb() * Math.PI * 2;
    const rad = (0.195 - 0.095 * t) * 0.92;
    dPeb.position.set(Math.cos(ang) * rad, t * 0.54, Math.sin(ang) * rad);
    const sc = 0.6 + rPeb() * 1.1;
    dPeb.scale.set(sc, sc * 0.68, sc * 0.85);
    dPeb.rotation.set(rPeb() * 6, rPeb() * 6, rPeb() * 6);
    dPeb.updateMatrix();
    pebInst.setMatrixAt(i, dPeb.matrix);
    pebInst.setColorAt(i, new THREE.Color().setScalar(0.5 + rPeb() * 0.8));
  }
  abramsConcreteGroup.add(pebInst);
  abramsGroup.add(abramsConcreteGroup);

  // Yellow ETSIE graduated slump ruler
  const rulerGroup = new THREE.Group();
  rulerGroup.position.set(0.32, 0.0, 0.02);
  rBox(rulerGroup, 0, 0.31, 0, 0.056, 0.62, 0.01, kit.steel, 0.002);
  const rFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.052, 0.6),
    new THREE.MeshStandardMaterial({ map: kit.rulerTex, roughness: 0.44, metalness: 0.06 })
  );
  rFace.position.set(0, 0.3, 0.006);
  rulerGroup.add(rFace);
  rBox(rulerGroup, 0, 0.006, 0, 0.09, 0.012, 0.05, kit.iron, 0.002);
  const rulerPointer = new THREE.Group();
  rulerPointer.position.y = 0.6;
  rBox(rulerPointer, 0, 0, 0.008, 0.072, 0.009, 0.012, kit.paint);
  rBox(rulerPointer, -0.15, 0.002, -0.012, 0.3, 0.005, 0.02, kit.steel);
  rulerGroup.add(rulerPointer);
  abramsGroup.add(rulerGroup);

  // Live DAQ console
  const daq = new THREE.Group();
  daq.position.set(3.78, 0, -0.08);
  daq.rotation.y = -0.52;
  contactAO(daq, kit, 0, 0.004, 0, 1.0, 0.8);
  rBox(daq, 0, 0.56, 0, 0.48, 1.12, 0.42, kit.dark, 0.018);
  rBox(daq, 0, 1.08, 0, 0.54, 0.04, 0.48, kit.cream, 0.01);
  eCyl(daq, 0, 1.24, 0, 0.036, 0.036, 0.32, kit.iron, 18);
  rBox(daq, 0, 1.48, 0, 0.72, 0.46, 0.07, kit.black, 0.016);
  const daqData = makeDaqScreenTex();
  const daqScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.41),
    new THREE.MeshBasicMaterial({ map: daqData.tex, toneMapped: false })
  );
  daqScreen.position.set(0, 1.48, 0.038);
  daq.add(daqScreen);
  eCyl(daq, -0.14, 0.92, 0.22, 0.036, 0.036, 0.04, kit.paint, 20, 'z');
  eCyl(daq, -0.04, 0.92, 0.22, 0.036, 0.036, 0.04, kit.steel, 20, 'z');
  eCyl(daq, 0.12, 0.92, 0.23, 0.045, 0.045, 0.05, kit.red, 20, 'z');
  root.add(daq);

  tagStation(castStation, 'pour');
  root.add(castStation);
  stations.set('pour', castStation);
  stations.set('result', castStation);
  stationPositions.set('pour', new THREE.Vector3(2.48, 1.8, 0.78));
  stationPositions.set('result', new THREE.Vector3(2.9, 1.9, 0.78));

  // =========================================================================
  // STATION 6: AGUJA VIBRADORA DE INMERSIÓN (12.000 vpm)
  // =========================================================================
  const vibratorStation = new THREE.Group();
  vibratorStation.position.set(2.55, 0, -1.15);
  contactAO(vibratorStation, kit, 0, 0.004, 0, 1.3, 1.0);
  rBox(vibratorStation, 0, 0.025, 0, 0.64, 0.05, 0.48, kit.dark, 0.01);
  rBox(vibratorStation, 0, 0.27, 0, 0.56, 0.42, 0.42, kit.paint, 0.024);
  eLabel(vibratorStation, kit, 0, 0.3, 0.215, 0.38, 0.12, '12.000 vpm', '#fff', '#14171c', 0.56);
  const pokerArm = new THREE.Group();
  pokerArm.position.set(-0.22, 1.15, 0.25);
  eCyl(pokerArm, 0, 0, 0, 0.042, 0.038, 0.52, kit.chrome, 24);
  eCyl(pokerArm, 0, -0.3, 0, 0.038, 0.014, 0.085, kit.brass, 20);
  eCyl(pokerArm, 0, 0.6, 0, 0.022, 0.022, 0.72, kit.black, 14);
  vibratorStation.add(pokerArm);
  tagStation(vibratorStation, 'vibrate');
  root.add(vibratorStation);
  stations.set('vibrate', vibratorStation);
  stationPositions.set('vibrate', new THREE.Vector3(2.55, 1.78, -1.15));

  // =========================================================================
  // REALISTIC ENRICHED ETSIE LAB FURNITURE & EQUIPMENT (COHERENT BAY)
  // =========================================================================
  const labProps = new THREE.Group();
  // 1. Glass-door Curing Humidity Cabinet (20°C / 96% HR) back-left
  const curingCab = new THREE.Group();
  curingCab.position.set(-4.35, 0, -2.55);
  curingCab.rotation.y = 0.35;
  contactAO(curingCab, kit, 0, 0.004, 0, 1.55, 0.95);
  rBox(curingCab, 0, 1.02, 0, 1.28, 2.04, 0.72, kit.dark, 0.02);
  rBox(curingCab, 0, 1.02, 0.355, 1.12, 1.62, 0.025, kit.clearGlass, 0.005);
  eLabel(curingCab, kit, 0, 1.92, 0.37, 0.96, 0.14, 'CÁMARA HÚMEDA · 20°C · 96% HR', '#000', '#0ea5e9', 0.56);
  for (const sy of [0.46, 0.96, 1.46]) {
    rBox(curingCab, 0, sy, 0.02, 1.14, 0.03, 0.56, kit.spindle);
    for (const cx of [-0.36, 0, 0.36]) {
      eCyl(curingCab, cx, sy + 0.16, 0.04, 0.075, 0.075, 0.28, kit.concreteRaw, 18);
    }
  }
  labProps.add(curingCab);

  // 2. UNE-EN 933-1 Stainless Sieve Shaker Stack near gravel hopper
  const sieveStack = new THREE.Group();
  sieveStack.position.set(-1.92, 0, -2.95);
  contactAO(sieveStack, kit, 0, 0.004, 0, 0.85, 0.85);
  rBox(sieveStack, 0, 0.42, 0, 0.54, 0.84, 0.54, kit.iron, 0.015);
  rBox(sieveStack, 0, 0.87, 0, 0.58, 0.06, 0.58, kit.dark, 0.01);
  for (let i = 0; i < 6; i++) {
    eCyl(sieveStack, 0, 0.96 + i * 0.078, 0, 0.16, 0.16, 0.068, i % 2 ? kit.chrome : kit.spindle, 24);
    eCyl(sieveStack, 0, 0.995 + i * 0.078, 0, 0.166, 0.166, 0.01, kit.brass, 24);
  }
  eLabel(sieveStack, kit, 0, 0.52, 0.275, 0.44, 0.12, 'TAMICES UNE 933', '#fff', '#141923', 0.52);
  labProps.add(sieveStack);

  // 3. Industrial Tool Chest (right rear beside vibrator bay)
  const toolChest = new THREE.Group();
  toolChest.position.set(3.45, 0, -2.35);
  toolChest.rotation.y = -0.35;
  contactAO(toolChest, kit, 0, 0.004, 0, 1.35, 0.72);
  rBox(toolChest, 0, 0.48, 0, 1.12, 0.96, 0.56, kit.dark, 0.018);
  rBox(toolChest, 0, 0.98, 0, 1.16, 0.04, 0.6, kit.spindle, 0.008);
  for (let i = 0; i < 5; i++) {
    const dy = 0.16 + i * 0.165;
    rBox(toolChest, 0, dy, 0.285, 0.98, 0.135, 0.02, i === 4 ? kit.red : kit.iron, 0.005);
    rBox(toolChest, 0, dy + 0.02, 0.305, 0.42, 0.016, 0.018, kit.chrome, 0.004);
  }
  // Small caliper + trowel + hardhat resting on chest top
  rBox(toolChest, -0.25, 1.015, 0, 0.22, 0.02, 0.11, kit.chrome, 0.004);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), kit.yellow);
  hat.position.set(0.28, 1.0, 0.02);
  hat.castShadow = true;
  toolChest.add(hat);
  eCyl(toolChest, 0.28, 1.005, 0.02, 0.155, 0.155, 0.015, kit.yellow, 20);
  labProps.add(toolChest);

  // 4. Ground cable conduit from mixer motor to DAQ + safety bollards
  eCable(labProps, [[-0.55, 0.04, 0.35], [-0.55, 0.025, 1.45], [3.55, 0.025, 1.45], [3.75, 0.15, 0.05]], 0.024, kit.black);
  for (const [bx, bz] of [[-4.1, 2.35], [4.35, 2.1], [4.2, -1.65]]) {
    eCyl(labProps, bx, 0.02, bz, 0.11, 0.11, 0.04, kit.iron, 16);
    eCyl(labProps, bx, 0.48, bz, 0.052, 0.052, 0.9, kit.yellow, 18);
    eCyl(labProps, bx, 0.72, bz, 0.055, 0.055, 0.1, kit.black, 18);
  }
  root.add(labProps);

  const handsRig = new THREE.Group();
  handsRig.visible = false;
  const operatorBody = buildOperatorTorso(kit);
  operatorBody.visible = false;
  handsRig.add(operatorBody);
  const handLeft = buildSingleHand(kit, -1);
  const handRight = buildSingleHand(kit, 1);
  handLeft.visible = false;
  handRight.visible = false;
  handLeft.position.set(-0.24, -0.02, 0.08);
  handRight.position.set(0.24, -0.02, 0.08);
  handsRig.add(handLeft, handRight);

  // Carried prop sub-groups attached squarely between the two hands
  const carriedSack = makeRealisticSack(kit, 0.42, 0.135, 0.62, 42);
  carriedSack.position.set(0, 0.04, -0.14);
  carriedSack.visible = false;
  handsRig.add(carriedSack);

  const carriedSandBucket = makeSteelBucket(kit, kit.sand);
  carriedSandBucket.position.set(0, -0.15, -0.14);
  carriedSandBucket.visible = false;
  handsRig.add(carriedSandBucket);

  const carriedGravelBucket = makeSteelBucket(kit, kit.gravel);
  carriedGravelBucket.position.set(0, -0.15, -0.14);
  carriedGravelBucket.visible = false;
  handsRig.add(carriedGravelBucket);

  const carriedPitcher = new THREE.Group();
  carriedPitcher.position.set(0, -0.14, -0.14);
  eCyl(carriedPitcher, 0, 0.14, 0, 0.125, 0.115, 0.28, kit.water, 22);
  eCyl(carriedPitcher, 0, 0.18, 0, 0.138, 0.122, 0.36, kit.gradGlass, 24, 'y', true);
  chromeTorus(carriedPitcher, 0.355, 0.138, 0.008, kit.chrome);
  // Small amber Sika dose bottle beside pitcher
  eCyl(carriedPitcher, 0.16, 0.1, 0.02, 0.042, 0.042, 0.16, kit.sikaAmber, 16);
  eCyl(carriedPitcher, 0.16, 0.12, 0.02, 0.048, 0.048, 0.2, kit.clearGlass, 16, 'y', true);
  carriedPitcher.visible = false;
  handsRig.add(carriedPitcher);

  // Galvanized steel pouring scoop for transferring concrete from tub to Abrams cone & cylinder mold
  const carriedScoop = new THREE.Group();
  carriedScoop.position.set(0, -0.02, -0.18);
  const scoopPan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.09, 0.24, 16, 1, false, 0, Math.PI),
    kit.galvanized
  );
  scoopPan.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  carriedScoop.add(scoopPan);
  rBox(carriedScoop, 0, 0.02, -0.02, 0.16, 0.06, 0.18, kit.concreteFresh, 0.02);
  eCyl(carriedScoop, 0, 0.01, 0.18, 0.022, 0.022, 0.18, kit.wood, 12, 'z');
  carriedScoop.visible = false;
  handsRig.add(carriedScoop);

  root.add(handsRig);

  // =========================================================================
  // HIGH-DETAIL PARTICLE VFX (FINE STREAM + CRUSHED GRAVEL + WATER RIBBON + DUST)
  // =========================================================================
  const streamCount = 190;
  const streamMat = new THREE.MeshStandardMaterial({ color: '#c8c4bc', roughness: 0.72 });
  const streamInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.03, 0), streamMat, streamCount);
  streamInst.visible = false;
  root.add(streamInst);

  // Shimmering translucent liquid arc used when pouring water + ViscoCrete
  const waterArcMat = new THREE.MeshPhysicalMaterial({
    color: '#38bdf8', transparent: true, opacity: 0.78, roughness: 0.08, transmission: 0.45,
  });
  const waterArc = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.052, 1.0, 14, 1, true), waterArcMat);
  waterArc.visible = false;
  root.add(waterArc);

  // Dense billowing volumetric dust / mist cloud sprites
  const dustCount = 42;
  const dustMat = new THREE.SpriteMaterial({
    map: kit.dustPuffTex,
    color: 0xd9dad4,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  const dustSprites: THREE.Sprite[] = [];
  for (let i = 0; i < dustCount; i++) {
    const sp = new THREE.Sprite(dustMat.clone());
    sp.visible = false;
    root.add(sp);
    dustSprites.push(sp);
  }

  // Trapped air bubbles during immersion vibration
  const bubbleCount = 72;
  const bubbleInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 10, 10), kit.water, bubbleCount);
  bubbleInst.visible = false;
  root.add(bubbleInst);

  // Surface vibration ripple rings around poker needle
  const vibRing = new THREE.Mesh(
    new THREE.RingGeometry(0.05, 0.12, 32),
    new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  vibRing.rotation.x = -Math.PI / 2;
  vibRing.visible = false;
  root.add(vibRing);

  // Futuristic holographic cyan objective beacon above next station
  const beaconGroup = new THREE.Group();
  const beaconRingMat = new THREE.MeshBasicMaterial({
    color: '#22d3ee',
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const beaconRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.30, 42), beaconRingMat);
  beaconRing.rotation.x = -Math.PI / 2;
  beaconGroup.add(beaconRing);
  const beaconOuter = new THREE.Mesh(
    new THREE.RingGeometry(0.36, 0.39, 4),
    new THREE.MeshBasicMaterial({ color: '#67e8f9', transparent: true, opacity: 0.68, side: THREE.DoubleSide, toneMapped: false })
  );
  beaconOuter.rotation.x = -Math.PI / 2;
  beaconGroup.add(beaconOuter);
  const beaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.22, 1.35, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })
  );
  beaconBeam.position.y = 0.68;
  beaconGroup.add(beaconBeam);
  const beaconArrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.24, 4),
    new THREE.MeshBasicMaterial({ color: '#67e8f9', toneMapped: false })
  );
  beaconArrow.rotation.x = Math.PI;
  beaconArrow.position.y = 0.34;
  beaconGroup.add(beaconArrow);
  root.add(beaconGroup);

  let completedSteps = 0;
  let stepAnimClock = 99;
  let activeAnimStep = -1;
  let hoveredId: InteractiveStationId | null = null;
  const dummy = new THREE.Object3D();

  // Live world coordinates of the real rotating mixer opening
  const liveMouthWorld = new THREE.Vector3();
  const liveInnerWorld = new THREE.Vector3();
  const liveMouthNormal = new THREE.Vector3();
  const liveCameraRig: { pos: THREE.Vector3; target: THREE.Vector3 } = {
    pos: new THREE.Vector3(),
    target: new THREE.Vector3(),
  };
  let cameraRigActive = false;

  const setInteractiveStep = (nextCompletedCount: number) => {
    const clamped = Math.max(0, Math.min(8, nextCompletedCount));
    if (clamped > completedSteps) {
      activeAnimStep = clamped - 1;
      stepAnimClock = 0;
    } else if (clamped === 0) {
      activeAnimStep = -1;
      stepAnimClock = 99;
      scaleLcd.draw(0, 'BÁSCULA UNE ±1 g');
    }
    completedSteps = clamped;
  };

  const replayInteractiveStep = (stepIdx: number) => {
    if (stepIdx < 0 || stepIdx > 7) return;
    activeAnimStep = stepIdx;
    stepAnimClock = 0;
  };

  const setHoveredStation = (id: InteractiveStationId | null) => {
    hoveredId = id;
  };

  const hideAllCarried = () => {
    carriedSack.visible = false;
    carriedSandBucket.visible = false;
    carriedGravelBucket.visible = false;
    carriedPitcher.visible = false;
    carriedScoop.visible = false;
    handLeft.position.set(-0.24, -0.02, 0.08);
    handRight.position.set(0.24, -0.02, 0.08);
    handLeft.rotation.set(0, 0, 0);
    handRight.rotation.set(0, 0, 0);
  };

  const update = (t: number, dt: number, _phaseProgress: number, params: LabRuntimeParams) => {
    stepAnimClock += dt;
    const abramsPhys = computeAbramsPhysics(params.abrams);
    const des = params.dosageKg?.designation ?? 'HA-30/B/20/XC2';
    const cementKg = params.dosageKg?.cement ?? 350;
    const waterL = params.dosageKg?.water ?? 175;
    daqData.draw(completedSteps, des, cementKg, waterL, params.dosageKg?.wcRatio ?? params.abrams.wcRatio, abramsPhys.slumpMm);

    // 1. Live world-space position & outward normal of the REAL drum mouth
    mixerStation.updateMatrixWorld(true);
    mouthAnchor.getWorldPosition(liveMouthWorld);
    innerAnchor.getWorldPosition(liveInnerWorld);
    liveMouthNormal.copy(liveMouthWorld).sub(liveInnerWorld).normalize();

    // 2. Guidance beacon
    const nextIdx = Math.min(7, completedSteps);
    const nextId = INTERACTIVE_STATION_ORDER[nextIdx];
    const targetPos = stationPositions.get(nextId);
    if (targetPos && completedSteps < 8) {
      beaconGroup.visible = true;
      beaconGroup.position.set(targetPos.x, targetPos.y + Math.sin(t * 3.8) * 0.09, targetPos.z);
      const pulse = 1 + 0.14 * Math.sin(t * 4.5);
      beaconRing.scale.set(pulse, pulse, 1);
      beaconArrow.rotation.y = t * 2.4;
      beaconOuter.rotation.z = -t * 1.4;
      beaconRingMat.color.set(hoveredId === nextId ? '#e0f6ff' : '#22d3ee');
    } else {
      beaconGroup.visible = false;
    }

    // Subtle lift on hovered station
    stations.forEach((obj, id) => {
      if (id === 'result') return;
      const isHovered = hoveredId === id || (id === 'pour' && hoveredId === 'result');
      const targetY = isHovered ? 0.032 : 0;
      obj.position.y += (targetY - obj.position.y) * Math.min(1, dt * 10);
    });

    // 3. Mixer rotation — continuously spinning across ALL phases (faster when receiving or mixing!)
    const isMixing = activeAnimStep === 4 && stepAnimClock < 4.2;
    const isReceiving = activeAnimStep >= 0 && activeAnimStep <= 3 && stepAnimClock > 2.2 && stepAnimClock < 4.2;
    const isPouringTub = activeAnimStep === 5 && stepAnimClock >= 0.45 && stepAnimClock < 2.5;
    const drumSpeed = isMixing ? 4.8 : isPouringTub ? 1.45 : isReceiving ? 1.15 : completedSteps >= 1 ? 0.62 : 0.38;
    drumSpinGroup.rotation.y += dt * drumSpeed;
    startLedMat.color.set(isMixing || completedSteps >= 5 ? '#4ade80' : '#166534');
    startBtn.position.z = isMixing && stepAnimClock < 1.1 ? 0.228 : 0.24;

    const desiredTilt = isPouringTub ? -1.36 : -0.44;
    mixerTiltPivot.rotation.z += (desiredTilt - mixerTiltPivot.rotation.z) * Math.min(1, dt * 3.8);
    tiltWheel.rotation.z = mixerTiltPivot.rotation.z * 2.2;

    // Update mouth world coords AFTER tilting for zero-lag pouring accuracy
    mixerStation.updateMatrixWorld(true);
    mouthAnchor.getWorldPosition(liveMouthWorld);
    innerAnchor.getWorldPosition(liveInnerWorld);
    liveMouthNormal.copy(liveMouthWorld).sub(liveInnerWorld).normalize();

    // 4. Drum fill color & level
    if (completedSteps >= 1) {
      drumFill.visible = true;
      const fillH = Math.min(1.0, 0.25 * Math.min(completedSteps, 4));
      const targetScaleY = completedSteps >= 6 ? 0.16 : fillH;
      drumFill.scale.y += (targetScaleY - drumFill.scale.y) * Math.min(1, dt * 3.5);
      if (completedSteps === 1) { drumFillMat.color.set('#b8b5ae'); drumFillMat.roughness = 0.94; }
      else if (completedSteps === 2) { drumFillMat.color.set('#c4b08b'); drumFillMat.roughness = 0.92; }
      else if (completedSteps === 3) { drumFillMat.color.set('#96938c'); drumFillMat.roughness = 0.88; }
      else if (completedSteps === 4) { drumFillMat.color.set('#7a7e82'); drumFillMat.roughness = 0.46; }
      else { drumFillMat.color.set('#6b7074'); drumFillMat.roughness = 0.34; }
    } else {
      drumFill.visible = false;
    }

    // Water cylinder lowers when poured
    const targetWaterScale = completedSteps >= 4 ? 0.22 : 1.0;
    waterCol.scale.y += (targetWaterScale - waterCol.scale.y) * Math.min(1, dt * 3.5);
    waterCol.position.y = 0.02 + 0.34 * waterCol.scale.y;

    // Discharge tub fill in step 6
    if (completedSteps >= 6) {
      tubConcrete.visible = true;
      const targetTubY = isPouringTub ? 1.0 : 0.72;
      tubConcrete.scale.y += (targetTubY - tubConcrete.scale.y) * Math.min(1, dt * 2.4);
      tubConcrete.position.y = 0.04 + 0.11 * tubConcrete.scale.y;
    } else {
      tubConcrete.visible = false;
      tubConcrete.scale.y = 0.02;
    }

    // Hopper levers animate open during sand/gravel pickup
    sandHopper.lever.rotation.z = activeAnimStep === 1 && stepAnimClock < 1.3 ? -0.55 : 0;
    gravelHopper.lever.rotation.z = activeAnimStep === 2 && stepAnimClock < 1.3 ? -0.55 : 0;

    // 5. FIRST-PERSON GLOVED HANDS CHOREOGRAPHY (0..4.5 s per step)
    const ACTION_DUR = 4.5;
    let streamActive = false;
    const streamStart = new THREE.Vector3();
    const streamEnd = new THREE.Vector3();
    let streamSpread = 0.04;
    let streamScale = 0.9;
    let dustActive = false;
    let dustColor = 0xd2d4ce;
    let dustOrigin = new THREE.Vector3();
    let dustOpacity = 0.5;
    cameraRigActive = false;

    const pourAboveMouth = new THREE.Vector3()
      .copy(liveMouthWorld)
      .addScaledVector(liveMouthNormal, 0.32);
    pourAboveMouth.y = Math.max(pourAboveMouth.y, liveMouthWorld.y + 0.34);

    if (activeAnimStep >= 0 && stepAnimClock < ACTION_DUR) {
      handsRig.visible = true;
      hideAllCarried();
      // Clean industrial automated choreography — zero distracting floating arms/hands!
      operatorBody.visible = false;
      handLeft.visible = false;
      handRight.visible = false;
      const s = stepAnimClock;

      if (activeAnimStep === 0) {
        // STEP 1: Pick sack from pallet -> place on digital scale (ticks kg live!) -> carry to mouth -> tip & shake inside
        const pPallet = new THREE.Vector3(-2.91, 0.72, 1.32);
        const pScale = new THREE.Vector3(-2.23, 0.36, 1.50);
        const pCarry = new THREE.Vector3().copy(pourAboveMouth).add(new THREE.Vector3(0.08, 0.14, 0.18));
        carriedSack.visible = true;
        topPalletSack.visible = false;

        if (s < 1.0) {
          const u = smooth01(s / 1.0);
          handsRig.position.lerpVectors(pPallet, pScale, u);
          handsRig.position.y += Math.sin(u * Math.PI) * 0.25;
          handsRig.rotation.set(0, -0.3 * u, 0);
          scaleLcd.draw(u * cementKg * 0.35, 'PESANDO...');
        } else if (s < 1.65) {
          const u = smooth01((s - 1.0) / 0.65);
          handsRig.position.copy(pScale);
          handsRig.rotation.set(0, -0.25, 0);
          scaleLcd.draw(cementKg * (0.35 + 0.65 * u), 'OK · UNE ±1%');
        } else if (s < 2.65) {
          const u = smooth01((s - 1.65) / 1.0);
          handsRig.position.lerpVectors(pScale, pCarry, u);
          handsRig.position.y += Math.sin(u * Math.PI) * 0.22;
          handsRig.rotation.set(-0.15 * u, -0.25 + 1.05 * u, 0);
        } else {
          const u = smooth01((s - 2.65) / 0.55);
          const shake = s > 3.0 ? Math.sin(t * 28) * 0.045 : 0;
          handsRig.position.copy(pCarry);
          handsRig.position.y += shake;
          handsRig.rotation.set(-0.95 * u + shake, 0.85, 0.25 * u);
          if (s > 2.8 && s < 4.25) {
            streamActive = true;
            streamStart.copy(liveMouthWorld).addScaledVector(liveMouthNormal, 0.14);
            streamStart.y = liveMouthWorld.y + 0.26;
            streamEnd.copy(liveInnerWorld);
            streamMat.color.set('#c4c2ba');
            streamSpread = 0.06;
            streamScale = 0.8;
            dustActive = true;
            dustColor = 0xcfd1cb;
            dustOrigin.copy(liveMouthWorld);
            dustOpacity = 0.56;
          }
        }
        // First-person 3/4 operator viewpoint high enough that the orange drum never occludes the pouring sack
        liveCameraRig.pos.copy(s > 2.0 ? liveMouthWorld : handsRig.position).add(new THREE.Vector3(1.12, 1.05, 1.88));
        liveCameraRig.target.copy(s > 2.0 ? liveMouthWorld : handsRig.position);
        cameraRigActive = true;
      } else if (activeAnimStep === 1 || activeAnimStep === 2) {
        // STEP 2/3: Grab bucket under Sand / Gravel hopper -> carry right above live mouth -> tip straight inside!
        const isSand = activeAnimStep === 1;
        const pHopper = isSand ? new THREE.Vector3(-2.92, 0.42, -1.18) : new THREE.Vector3(-0.9, 0.42, -1.95);
        const pCarry = new THREE.Vector3().copy(pourAboveMouth).add(new THREE.Vector3(0.14, 0.12, 0.2));
        if (isSand) {
          carriedSandBucket.visible = true;
          sandWaitingBucket.visible = false;
        } else {
          carriedGravelBucket.visible = true;
          gravelWaitingBucket.visible = false;
        }
        handLeft.position.set(-0.155, -0.02, 0.02);
        handRight.position.set(0.155, -0.02, 0.02);

        if (s < 1.1) {
          const u = smooth01(s / 1.1);
          handsRig.position.copy(pHopper);
          handsRig.position.y += u * 0.35;
          handsRig.rotation.set(0, 0, 0);
        } else if (s < 2.3) {
          const u = smooth01((s - 1.1) / 1.2);
          handsRig.position.lerpVectors(
            new THREE.Vector3(pHopper.x, pHopper.y + 0.35, pHopper.z),
            pCarry,
            u
          );
          handsRig.position.y += Math.sin(u * Math.PI) * 0.28;
          handsRig.rotation.set(0, isSand ? 0.8 : 0.35, 0);
        } else {
          const u = smooth01((s - 2.3) / 0.55);
          handsRig.position.copy(pCarry);
          handsRig.rotation.set(-1.1 * u, 0.9, 0.2 * u);
          if (s > 2.45 && s < 4.2) {
            streamActive = true;
            streamStart.copy(liveMouthWorld).addScaledVector(liveMouthNormal, 0.15);
            streamStart.y = liveMouthWorld.y + 0.28;
            streamEnd.copy(liveInnerWorld);
            streamMat.color.set(isSand ? '#d2b278' : '#6f747b');
            streamSpread = isSand ? 0.05 : 0.075;
            streamScale = isSand ? 0.72 : 1.5;
            dustActive = isSand;
            dustColor = 0xcbb894;
            dustOrigin.copy(liveMouthWorld);
            dustOpacity = 0.42;
          }
        }
        liveCameraRig.pos.copy(s > 1.8 ? liveMouthWorld : handsRig.position).add(new THREE.Vector3(1.08, 1.02, 1.82));
        liveCameraRig.target.copy(s > 1.8 ? liveMouthWorld : handsRig.position);
        cameraRigActive = true;
      } else if (activeAnimStep === 3) {
        // STEP 4: Carry graduated borosilicate water pitcher + Sika bottle -> pour glossy arc straight into mouth
        const pBench = new THREE.Vector3(1.22, 1.32, -1.95);
        const pCarry = new THREE.Vector3().copy(pourAboveMouth).add(new THREE.Vector3(0.16, 0.14, 0.18));
        carriedPitcher.visible = true;
        benchPitcher.visible = false;

        if (s < 1.9) {
          const u = smooth01(s / 1.9);
          handsRig.position.lerpVectors(pBench, pCarry, u);
          handsRig.position.y += Math.sin(u * Math.PI) * 0.25;
          handsRig.rotation.set(0, -0.5 + 1.15 * u, 0);
        } else {
          const u = smooth01((s - 1.9) / 0.55);
          handsRig.position.copy(pCarry);
          handsRig.rotation.set(-0.98 * u, 0.85, 0);
          if (s > 2.05 && s < 4.15) {
            streamActive = true;
            streamStart.copy(liveMouthWorld).addScaledVector(liveMouthNormal, 0.14);
            streamStart.y = liveMouthWorld.y + 0.26;
            streamEnd.copy(liveInnerWorld);
            streamMat.color.set('#58bef0');
            streamSpread = 0.025;
            streamScale = 0.85;
            dustActive = true;
            dustColor = 0xdff4ff;
            dustOrigin.copy(liveMouthWorld);
            dustOpacity = 0.34;
          }
        }
        liveCameraRig.pos.copy(s > 1.3 ? liveMouthWorld : handsRig.position).add(new THREE.Vector3(1.05, 0.98, 1.78));
        liveCameraRig.target.copy(s > 1.3 ? liveMouthWorld : handsRig.position);
        cameraRigActive = true;
      } else if (activeAnimStep === 4) {
        // STEP 5: Operator hand reaches right onto green START pushbutton -> depresses it -> watches vigorous mix
        const pButton = new THREE.Vector3(-0.52, 0.62, 0.44);
        // Keep hands hidden for clean automated industrial rig motion
        handLeft.visible = false;
        handRight.visible = false;
        if (s < 1.15) {
          const u = smooth01(s / 1.15);
          handsRig.position.lerpVectors(new THREE.Vector3(-0.7, 0.72, 0.92), pButton, u);
          handsRig.rotation.set(-0.15, 0.05, 0);
        } else {
          handsRig.visible = false;
        }
        liveCameraRig.pos.set(1.18, 2.38, 1.95);
        liveCameraRig.target.copy(liveMouthWorld);
        cameraRigActive = true;
      } else if (activeAnimStep === 5) {
        // STEP 6: Part A (0..2.4s) Drum tilts forward pouring concrete straight into steel tub!
        //         Part B (2.4..4.5s) Operator scoops concrete straight from tub into Abrams cone & cylinder mold!
        // Keep hands hidden for clean automated concrete pour & scoop
        if (s < 2.4) {
          handsRig.position.set(-0.1, 1.24, 0.84);
          handsRig.rotation.set(0, 0, Math.sin(s * 3.5) * 0.6);
          handLeft.visible = false;
          if (s > 0.65 && s < 2.35) {
            streamActive = true;
            streamStart.copy(liveMouthWorld);
            streamEnd.set(1.06, 0.34, 0.06);
            streamMat.color.set('#74777a');
            streamSpread = 0.055;
            streamScale = 1.4;
          }
          liveCameraRig.pos.set(1.85, 2.05, 2.25);
          liveCameraRig.target.set(0.62, 1.02, 0.06);
        } else {
          handLeft.visible = false;
          carriedScoop.visible = true;
          const u = smooth01((s - 2.4) / 1.1);
          const pTub = new THREE.Vector3(1.06, 0.72, 0.25);
          const pCone = new THREE.Vector3(2.90, 1.56, 0.82);
          handsRig.position.lerpVectors(pTub, pCone, u);
          handsRig.position.y += Math.sin(u * Math.PI) * 0.28;
          handsRig.rotation.set(s > 3.5 ? -0.95 * smooth01((s - 3.5) / 0.45) : 0, -0.4, 0);
          if (s > 3.45 && s < 4.35) {
            streamActive = true;
            streamStart.set(2.90, 1.48, 0.80);
            streamEnd.set(2.90, 1.06, 0.80);
            streamMat.color.set('#74777a');
            streamSpread = 0.035;
            streamScale = 1.05;
          }
          liveCameraRig.pos.set(2.42, 2.25, 2.75);
          liveCameraRig.target.set(2.65, 1.15, 0.8);
        }
        cameraRigActive = true;
      } else if (activeAnimStep === 6) {
        // STEP 7: Poker needle plunges cleanly into cylinder mold (hands hidden!)
        handLeft.visible = false;
        handRight.visible = false;
        handsRig.position.set(2.04, 1.72 + Math.sin(t * 5) * 0.1 + (Math.sin(t * 65) * 0.009), 0.78);
        handsRig.rotation.set(0.25, -0.4, 0);
        liveCameraRig.pos.set(1.92, 2.18, 2.52);
        liveCameraRig.target.set(2.12, 1.24, 0.78);
        cameraRigActive = true;
      } else if (activeAnimStep === 7) {
        // STEP 8: Automated vertical Abrams cone lift (hands hidden!)
        handLeft.visible = false;
        handRight.visible = false;
        const liftY = 1.18 + Math.min(0.72, smooth01(s / 2.2) * 0.72);
        const shiftX = s > 2.2 ? -0.32 * smooth01((s - 2.2) / 1.2) : 0;
        handsRig.position.set(2.90 + shiftX, liftY, 0.88);
        handsRig.rotation.set(0, 0, 0);
        handLeft.position.set(-0.28, -0.02, -0.04);
        handRight.position.set(0.28, -0.02, -0.04);
        liveCameraRig.pos.set(2.92, 1.92, 2.48);
        liveCameraRig.target.set(2.86, 1.12, 0.78);
        cameraRigActive = true;
      }
    } else {
      handsRig.visible = false;
      topPalletSack.visible = completedSteps === 0;
      sandWaitingBucket.visible = true;
      gravelWaitingBucket.visible = true;
      benchPitcher.visible = true;
      if (completedSteps >= 1) scaleLcd.draw(cementKg, 'DOSIFICADO OK');
    }

    // 6. Concrete mold & Abrams cone fill
    if (completedSteps >= 6) {
      moldedSpec.visible = true;
      abramsConcreteGroup.visible = true;
      moldedSpec.scale.y += (1.0 - moldedSpec.scale.y) * Math.min(1, dt * 2.4);
      moldedSpec.position.y = 0.03 + 0.295 * moldedSpec.scale.y;
    } else {
      moldedSpec.visible = false;
      moldedSpec.scale.y = 0.01;
      abramsConcreteGroup.visible = false;
    }

    // 7. Immersion vibrator needle + ripple + air-bubble expulsion
    const isVibrating = activeAnimStep === 6 && stepAnimClock < 4.2;
    const moldRelX = castStation.position.x + moldGroup.position.x - vibratorStation.position.x;
    const moldRelZ = castStation.position.z + moldGroup.position.z - vibratorStation.position.z;
    const targetPokerPos = isVibrating
      ? new THREE.Vector3(moldRelX, 1.18 + Math.sin(t * 5) * 0.1, moldRelZ)
      : new THREE.Vector3(-0.22, 1.15, 0.25);
    pokerArm.position.lerp(targetPokerPos, Math.min(1, dt * 5.2));
    if (isVibrating) {
      pokerArm.position.x += Math.sin(t * 72) * 0.012;
      pokerArm.position.z += Math.cos(t * 68) * 0.012;
      vibRing.visible = true;
      const ru = (t * 2.2) % 1;
      vibRing.position.set(castStation.position.x + moldGroup.position.x, 1.38, castStation.position.z + moldGroup.position.z);
      vibRing.scale.setScalar(0.5 + ru * 1.45);
      (vibRing.material as THREE.MeshBasicMaterial).opacity = (1 - ru) * 0.65;
      bubbleInst.visible = true;
      for (let i = 0; i < bubbleCount; i++) {
        const phase = (t * 1.4 + i * 0.17) % 1;
        const ang = i * 2.3999 + t * 2.5;
        const r = 0.03 + (i % 7) * 0.019;
        dummy.position.set(
          castStation.position.x + moldGroup.position.x + Math.cos(ang) * r,
          0.95 + phase * 0.56,
          castStation.position.z + moldGroup.position.z + Math.sin(ang) * r
        );
        dummy.scale.setScalar(Math.sin(phase * Math.PI) * (0.65 + (i % 3) * 0.35));
        dummy.updateMatrix();
        bubbleInst.setMatrixAt(i, dummy.matrix);
      }
      bubbleInst.instanceMatrix.needsUpdate = true;
    } else {
      vibRing.visible = false;
      bubbleInst.visible = false;
    }

    // 8. Step 8: Lift cone smoothly, slump concrete to exact Bolomey slumpMm, slide ruler pointer
    const slumpFrac = Math.min(0.74, abramsPhys.slumpMm / 300);
    const targetConeY = completedSteps >= 8 ? 0.72 : 0;
    const targetConeX = completedSteps >= 8 ? -0.32 : 0;
    coneAssembly.position.y += (targetConeY - coneAssembly.position.y) * Math.min(1, dt * 3.0);
    coneAssembly.position.x += (targetConeX - coneAssembly.position.x) * Math.min(1, dt * 2.4);
    const targetSplit = completedSteps >= 8 ? 0.13 : 0;
    moldHalfLeft.position.x += (-targetSplit - moldHalfLeft.position.x) * Math.min(1, dt * 3.5);
    moldHalfRight.position.x += (targetSplit - moldHalfRight.position.x) * Math.min(1, dt * 3.5);
    rulerGroup.visible = completedSteps >= 8;

    if (completedSteps >= 8) {
      const targetScaleY = 1 - slumpFrac * 0.78;
      const targetSpread = 1 + slumpFrac * 0.52;
      abramsConcreteGroup.scale.y += (targetScaleY - abramsConcreteGroup.scale.y) * Math.min(1, dt * 3.0);
      abramsConcreteGroup.scale.x += (targetSpread - abramsConcreteGroup.scale.x) * Math.min(1, dt * 3.0);
      abramsConcreteGroup.scale.z += (targetSpread - abramsConcreteGroup.scale.z) * Math.min(1, dt * 3.0);
      rulerPointer.position.y += (0.6 * (1 - slumpFrac) - rulerPointer.position.y) * Math.min(1, dt * 3.0);
    } else {
      abramsConcreteGroup.scale.set(1, 1, 1);
      rulerPointer.position.y = 0.6;
    }

    // 9. Physics-aligned gravity pour stream (straight into real drum mouth — ZERO clipping!)
    if (streamActive) {
      streamInst.visible = true;
      const isWaterPour = activeAnimStep === 3;
      if (isWaterPour) {
        waterArc.visible = true;
        const mid = new THREE.Vector3().addVectors(streamStart, streamEnd).multiplyScalar(0.5);
        const dir = new THREE.Vector3().subVectors(streamEnd, streamStart);
        waterArc.position.copy(mid);
        waterArc.scale.set(1, Math.max(0.1, dir.length()), 1);
        waterArc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      } else {
        waterArc.visible = false;
      }
      for (let i = 0; i < streamCount; i++) {
        const u = (t * 2.35 + i / streamCount) % 1;
        const gCurve = u * u; // Natural gravity acceleration
        const px = THREE.MathUtils.lerp(streamStart.x, streamEnd.x, u) + Math.sin(i * 1.7 + t * 9) * streamSpread * u;
        const pz = THREE.MathUtils.lerp(streamStart.z, streamEnd.z, u) + Math.cos(i * 1.3 + t * 9) * streamSpread * u;
        const py = THREE.MathUtils.lerp(streamStart.y, streamEnd.y, gCurve);
        dummy.position.set(px, py, pz);
        dummy.scale.setScalar(streamScale * (0.58 + (i % 4) * 0.22));
        dummy.rotation.set(t * 7 + i, i * 1.3, 0);
        dummy.updateMatrix();
        streamInst.setMatrixAt(i, dummy.matrix);
      }
      streamInst.instanceMatrix.needsUpdate = true;
    } else {
      streamInst.visible = false;
      waterArc.visible = false;
    }

    // 10. Volumetric billowing dust / mist puffs right out of the drum opening
    if (dustActive) {
      for (let i = 0; i < dustCount; i++) {
        const sp = dustSprites[i];
        sp.visible = true;
        const u = (t * 0.85 + i / dustCount) % 1;
        const ang = i * 2.3999 + t * 0.6;
        const rad = 0.08 + u * 0.52;
        sp.position.set(
          dustOrigin.x + Math.cos(ang) * rad,
          dustOrigin.y + u * 0.62 + Math.sin(i) * 0.06,
          dustOrigin.z + Math.sin(ang) * rad
        );
        const sSize = 0.22 + u * 0.72;
        sp.scale.set(sSize, sSize, 1);
        const m = sp.material as THREE.SpriteMaterial;
        m.color.setHex(dustColor);
        m.opacity = Math.sin(u * Math.PI) * dustOpacity;
      }
    } else {
      for (let i = 0; i < dustCount; i++) dustSprites[i].visible = false;
    }
  };

  return {
    root,
    concreteMeshes,
    forceGroup,
    explodables: [],
    interactiveStations: stations,
    setInteractiveStep,
    replayInteractiveStep,
    setHoveredStation,
    getCameraRig: () => (cameraRigActive ? liveCameraRig : null),
    update,
  };
}

import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  BAY_LEN,
  BAYS,
  HALF_N,
  HALF_Z,
  LOWER_DECK_Y,
  PLINTH_TOP_Y,
  PULPIT_Y,
} from './leninTribuneConstants';

export interface LeninTribuneMaterials {
  granitePlinth: THREE.MeshStandardMaterial;
  concreteCube: THREE.MeshStandardMaterial;
  rivetedSteel: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  brushedSteel: THREE.MeshStandardMaterial;
  steelGrate: THREE.MeshStandardMaterial;
  vermilion: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  screen: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  beamCone: THREE.MeshBasicMaterial;
}

export interface LeninTribuneArchResult {
  spotLights: THREE.PointLight[];
  elevatorCab: THREE.Group;
  sheaveWheel: THREE.Mesh;
  elevatorOrigin: THREE.Vector3;
  elevatorDir: THREE.Vector3;
}

/** Authentic 1924 El Lissitzky Tretyakov Constructivist Slogan & Cinema Projection Screen Canvas */
export function createProletariiScreenTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 680;
  const ctx = c.getContext('2d')!;

  // Warm archival stretched linen projection screen
  ctx.fillStyle = '#efe7d6';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle woven linen canvas grain
  ctx.fillStyle = 'rgba(110,98,82,0.06)';
  for (let y = 0; y < c.height; y += 5) ctx.fillRect(0, y, c.width, 1.5);

  // Crisp Constructivist black framing bands (Proun 85 syntax)
  ctx.fillStyle = '#17191c';
  ctx.fillRect(36, 36, c.width - 72, 26);
  ctx.fillRect(36, c.height - 62, c.width - 72, 26);

  // Vermilion Suprematist square & kinetic bar
  ctx.fillStyle = '#bd251a';
  ctx.fillRect(36, 78, 134, 134);
  ctx.fillRect(190, 520, c.width - 226, 44);

  // Black geometric counterweight accent top-right
  ctx.fillStyle = '#17191c';
  ctx.fillRect(c.width - 154, 78, 118, 42);

  // Monumental Cyrillic slogan: ПРОЛЕТАРИИ
  ctx.fillStyle = '#141618';
  ctx.font = '900 124px "Arial Black", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ПРОЛЕТАРИИ', c.width * 0.52, c.height * 0.50);

  ctx.fillStyle = '#efe7d6';
  ctx.font = '700 28px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('UNOVIS · 1920–1924 · PROUN 85', 214, 543);

  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Builds Layers 2–7 of El Lissitzky & Ilya Chashnik's Lenin Tribune («Tribuna para Lenin», 1920–1924)
 * with real CC0 photographic granite/concrete/steel PBR, instanced rivet studs on gusset plates,
 * live animated funicular elevator + pulley wheel, walkable stairs/pulpit & glowing cinema projector!
 */
export function buildLeninTribuneArchitecture(
  layers: Record<string, THREE.Group>,
  mats: LeninTribuneMaterials,
): LeninTribuneArchResult {
  const spotLights: THREE.PointLight[] = [];
  const upY = new THREE.Vector3(0, 1, 0);

  const addStrut = (
    grp: THREE.Group,
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    sw: number,
    sd: number,
    mat: THREE.Material,
  ) => {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    if (len < 0.01) return;
    const m = new THREE.Mesh(new THREE.BoxGeometry(sw, len, sd), mat);
    m.position.copy(p1).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(upY, dir.normalize());
    m.castShadow = true;
    m.receiveShadow = true;
    grp.add(m);
  };

  // =========================================================================
  // LAYER 2: PLINTH — 3-STEP GRANITE BASE & 5.6 m CONCRETE COUNTERWEIGHT CUBE
  // =========================================================================
  const plinth = layers.plinth;
  addBeveledBox(plinth, 11.8, 0.24, 10.6, -1.6, 0.12, 0, mats.granitePlinth, { radius: 0.018 });
  addBeveledBox(plinth, 11.0, 0.24, 9.8, -1.6, 0.36, 0, mats.granitePlinth, { radius: 0.018 });
  addBeveledBox(plinth, 10.2, 0.24, 9.0, -1.6, 0.60, 0, mats.granitePlinth, { radius: 0.018 });

  // Massive Board-Formed Concrete Counterweight Cube (5.6 × 5.6 × 5.4 m, X ∈ [-5.4, +0.2])
  addBeveledBox(plinth, 5.6, 5.4, 5.6, -2.6, PLINTH_TOP_Y + 2.7, 0, mats.concreteCube, { radius: 0.03 });
  // Horizontal cast-concrete formwork reveal grooves wrapping all 4 cube faces!
  for (let fy = PLINTH_TOP_Y + 1.05; fy < PLINTH_TOP_Y + 5.1; fy += 1.08) {
    addSharpBox(plinth, 5.63, 0.03, 5.63, -2.6, fy, 0, mats.steelDark, false, false);
  }
  // Crisp steel roof parapet drip flashing
  addBeveledBox(plinth, 5.74, 0.11, 5.74, -2.6, 6.17, 0, mats.rivetedSteel, { radius: 0.01 });

  // Steel machinery-room service door + riveted frame recessed on South face of cube
  addBeveledBox(plinth, 1.38, 2.38, 0.14, -3.5, 1.92, 2.81, mats.rivetedSteel, { radius: 0.01 });
  addSharpBox(plinth, 1.16, 2.16, 0.08, -3.5, 1.92, 2.85, mats.steelGrate, false, true);
  addSharpBox(plinth, 0.06, 0.24, 0.08, -3.02, 1.82, 2.90, mats.brass, false, false);

  // Heavy cast-steel structural anchor shoes bolted to concrete cube & granite plinth
  for (const sz of [-1.25, 1.25]) {
    addBeveledBox(plinth, 0.78, 0.58, 0.64, 0.16, 4.35, sz, mats.rivetedSteel, { radius: 0.015 });
    addBeveledBox(plinth, 0.88, 0.38, 0.70, 1.25, 0.90, sz, mats.rivetedSteel, { radius: 0.015 });
    addBeveledBox(plinth, 0.78, 0.34, 0.60, 0.15, 0.88, sz, mats.rivetedSteel, { radius: 0.015 });
  }

  // =========================================================================
  // LAYER 3: TRUSS — 45° OPEN RIVETED STEEL SPATIAL LATTICE MAST + RIVET STUDS
  // =========================================================================
  const truss = layers.truss;
  const c45 = Math.SQRT1_2;
  const spineO = new THREE.Vector3(-0.3, 2.1, 0);
  const U = new THREE.Vector3(c45, c45, 0);
  const N = new THREE.Vector3(-c45, c45, 0);
  const Z = new THREE.Vector3(0, 0, 1);

  const pt = (s: number, n: number, z: number) =>
    spineO.clone().addScaledVector(U, s).addScaledVector(N, n).addScaledVector(Z, z);

  // 4 Continuous Built-Up Riveted Double-Angle Corner Chords
  const corners: [number, number][] = [
    [-HALF_N, -HALF_Z], [-HALF_N, HALF_Z],
    [HALF_N, -HALF_Z], [HALF_N, HALF_Z],
  ];
  for (const [cn, cz] of corners) {
    addStrut(truss, pt(-0.6, cn, cz), pt(BAYS * BAY_LEN + 0.35, cn, cz), 0.22, 0.22, mats.rivetedSteel);
    addStrut(truss, pt(-0.6, cn * 0.91, cz), pt(BAYS * BAY_LEN + 0.35, cn * 0.91, cz), 0.14, 0.28, mats.steelDark);
  }

  // Collect gusset rivet stud positions for a single crisp GPU InstancedMesh!
  const rivetPos: THREE.Vector3[] = [];
  for (let i = 0; i <= BAYS; i++) {
    const s = i * BAY_LEN;
    const p00 = pt(s, -HALF_N, -HALF_Z);
    const p01 = pt(s, -HALF_N, HALF_Z);
    const p10 = pt(s, HALF_N, -HALF_Z);
    const p11 = pt(s, HALF_N, HALF_Z);

    // Transverse square diaphragm frame
    addStrut(truss, p00, p01, 0.13, 0.13, mats.rivetedSteel);
    addStrut(truss, p10, p11, 0.13, 0.13, mats.rivetedSteel);
    addStrut(truss, p00, p10, 0.13, 0.13, mats.rivetedSteel);
    addStrut(truss, p01, p11, 0.13, 0.13, mats.rivetedSteel);

    // Heavy bolted steel gusset plates + 4 corner rivet heads at every truss node!
    for (const jp of [p00, p01, p10, p11]) {
      const g = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.065), mats.rivetedSteel);
      g.position.copy(jp);
      g.rotation.z = Math.PI / 4;
      g.castShadow = true;
      truss.add(g);
      const outZ = jp.z > 0 ? 0.042 : -0.042;
      for (const [rx, ry] of [[-0.12, 0], [0.12, 0], [0, -0.12], [0, 0.12]] as const) {
        rivetPos.push(new THREE.Vector3(jp.x + rx, jp.y + ry, jp.z + outZ));
      }
    }

    if (i < BAYS) {
      const sNext = (i + 1) * BAY_LEN;
      const q00 = pt(sNext, -HALF_N, -HALF_Z);
      const q01 = pt(sNext, -HALF_N, HALF_Z);
      const q10 = pt(sNext, HALF_N, -HALF_Z);
      const q11 = pt(sNext, HALF_N, HALF_Z);

      // Full X-braced side faces + alternating Warren top/bottom faces
      addStrut(truss, p00, q10, 0.11, 0.09, mats.rivetedSteel);
      addStrut(truss, p10, q00, 0.11, 0.09, mats.rivetedSteel);
      addStrut(truss, p01, q11, 0.11, 0.09, mats.rivetedSteel);
      addStrut(truss, p11, q01, 0.11, 0.09, mats.rivetedSteel);

      if (i % 2 === 0) {
        addStrut(truss, p00, q01, 0.10, 0.08, mats.steelDark);
        addStrut(truss, p10, q11, 0.10, 0.08, mats.steelDark);
      } else {
        addStrut(truss, p01, q00, 0.10, 0.08, mats.steelDark);
        addStrut(truss, p11, q10, 0.10, 0.08, mats.steelDark);
      }
    }
  }

  const rivetInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.024, 6, 6), mats.brushedSteel, rivetPos.length);
  const rDummy = new THREE.Object3D();
  rivetPos.forEach((p, idx) => {
    rDummy.position.copy(p);
    rDummy.updateMatrix();
    rivetInst.setMatrixAt(idx, rDummy.matrix);
  });
  rivetInst.instanceMatrix.needsUpdate = true;
  truss.add(rivetInst);

  // Primary Diagonal Knee-Brace Struts transferring pulpit cantilever back to granite plinth!
  for (const sz of [-1.25, 1.25]) {
    addStrut(truss, new THREE.Vector3(1.25, 0.90, sz), new THREE.Vector3(7.6, 6.28, sz), 0.24, 0.20, mats.rivetedSteel);
    addStrut(truss, new THREE.Vector3(2.8, 2.25, sz), new THREE.Vector3(3.8, 4.95, sz), 0.14, 0.12, mats.steelDark);
    addStrut(truss, new THREE.Vector3(4.5, 3.65, sz), new THREE.Vector3(5.6, 6.28, sz), 0.14, 0.12, mats.steelDark);
    addStrut(truss, new THREE.Vector3(-0.2, 5.85, sz), pt(3.2, HALF_N, sz), 0.18, 0.18, mats.rivetedSteel);
  }

  // =========================================================================
  // LAYER 4: ELEVATOR — LIVE ANIMATED INCLINED FUNICULAR LIFT & CLIMBABLE STAIR
  // =========================================================================
  const elev = layers.elevator;
  for (const rz of [-0.62, 0.62]) {
    addStrut(elev, pt(0.0, -0.55, rz), pt(BAYS * BAY_LEN - 0.6, -0.55, rz), 0.08, 0.08, mats.brushedSteel);
    addStrut(elev, pt(0.2, 0.45, rz * 0.45), pt(BAYS * BAY_LEN - 0.4, 0.45, rz * 0.45), 0.024, 0.024, mats.brushedSteel);
  }

  // Overhead Rotating Vermilion Pulley Sheave Wheel with 6 structural spokes!
  const apexSheavePos = pt(BAYS * BAY_LEN - 0.5, 0.35, 0);
  const sheaveWheel = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.065, 10, 24), mats.vermilion);
  sheaveWheel.position.copy(apexSheavePos);
  sheaveWheel.castShadow = true;
  for (let k = 0; k < 3; k++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.055, 0.055), mats.vermilion);
    spoke.rotation.z = (k / 3) * Math.PI;
    sheaveWheel.add(spoke);
  }
  elev.add(sheaveWheel);
  const sheaveHub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.38, 16), mats.brushedSteel);
  sheaveHub.rotation.x = Math.PI / 2;
  sheaveHub.position.copy(apexSheavePos);
  elev.add(sheaveHub);

  // LIVE ANIMATED GLAZED CONSTRUCTIVIST FUNICULAR ELEVATOR CARRIAGE!
  const elevatorOrigin = pt(0, -0.05, 0);
  const elevatorCab = new THREE.Group();
  elevatorCab.position.copy(pt(4.6, -0.05, 0));
  addBeveledBox(elevatorCab, 1.50, 0.14, 1.26, 0, -0.95, 0, mats.rivetedSteel, { radius: 0.01 });
  addBeveledBox(elevatorCab, 1.50, 0.12, 1.26, 0, 1.02, 0, mats.rivetedSteel, { radius: 0.01 });
  for (const cx of [-0.68, 0.68]) {
    for (const cz of [-0.56, 0.56]) {
      addSharpBox(elevatorCab, 0.08, 1.98, 0.08, cx, 0.04, cz, mats.rivetedSteel);
    }
  }
  addSharpBox(elevatorCab, 1.32, 1.82, 0.04, 0, 0.04, 0.56, mats.glass, false, false);
  addSharpBox(elevatorCab, 1.32, 1.82, 0.04, 0, 0.04, -0.56, mats.glass, false, false);
  addBeveledBox(elevatorCab, 1.38, 0.44, 1.20, 0, -0.72, 0, mats.vermilion, { radius: 0.01 });
  // Interior warm cabin ceiling lamp
  addSharpBox(elevatorCab, 0.36, 0.06, 0.36, 0, 0.92, 0, mats.lampGlow, false, false);
  elev.add(elevatorCab);

  // Climbable Open-Tread Steel Service Stair rising cleanly beneath the diagonal knee-brace!
  const stairSteps = 22;
  for (let st = 0; st < stairSteps; st++) {
    const f = st / (stairSteps - 1);
    const sx = 1.45 + f * 5.8;
    const sy = 0.88 + f * 5.52;
    addBeveledBox(elev, 0.34, 0.052, 1.65, sx, sy, 0, mats.steelGrate, { radius: 0.006 });
  }
  for (const sz of [-0.88, 0.88]) {
    addStrut(elev, new THREE.Vector3(1.3, 0.78, sz), new THREE.Vector3(7.35, 6.38, sz), 0.16, 0.06, mats.rivetedSteel);
    // Stair safety handrail
    addStrut(elev, new THREE.Vector3(1.3, 1.72, sz), new THREE.Vector3(7.35, 7.32, sz), 0.04, 0.04, mats.rivetedSteel);
  }

  // =========================================================================
  // LAYER 5: BALCONIES — CANTILEVERED ORATOR PULPIT (+6.45 m) & PRESS DECK (+3.85 m)
  // =========================================================================
  const balc = layers.balconies;
  const PY = PULPIT_Y;
  for (const gz of [-1.25, 1.25]) {
    addSharpBox(balc, 8.8, 0.42, 0.16, 6.2, PY - 0.24, gz, mats.rivetedSteel);
    addBeveledBox(balc, 8.8, 0.075, 0.32, 6.2, PY - 0.04, gz, mats.rivetedSteel, { radius: 0.008 });
    addBeveledBox(balc, 8.8, 0.075, 0.32, 6.2, PY - 0.44, gz, mats.rivetedSteel, { radius: 0.008 });
  }
  addBeveledBox(balc, 8.9, 0.11, 3.26, 6.2, PY + 0.04, 0, mats.steelGrate, { radius: 0.01 });

  // Industrial 2-rail tubular perimeter balustrade around cantilevered orator pulpit
  const railH = 1.08;
  for (const px of [2.2, 3.8, 5.4, 7.0, 8.6, 10.55]) {
    for (const pz of [-1.56, 1.56]) {
      addSharpBox(balc, 0.055, railH, 0.055, px, PY + railH / 2 + 0.06, pz, mats.rivetedSteel);
    }
  }
  for (const pz of [-1.56, 1.56]) {
    addSharpBox(balc, 8.45, 0.055, 0.055, 6.38, PY + railH + 0.06, pz, mats.rivetedSteel);
    addSharpBox(balc, 8.45, 0.04, 0.04, 6.38, PY + railH * 0.52 + 0.06, pz, mats.rivetedSteel);
    addSharpBox(balc, 8.45, 0.12, 0.03, 6.38, PY + 0.14, pz, mats.rivetedSteel);
  }
  addSharpBox(balc, 0.055, 0.055, 3.16, 10.55, PY + railH + 0.06, 0, mats.rivetedSteel);
  addSharpBox(balc, 0.04, 0.04, 3.16, 10.55, PY + railH * 0.52 + 0.06, 0, mats.rivetedSteel);
  addSharpBox(balc, 0.055, railH, 0.055, 10.55, PY + railH / 2 + 0.06, 0, mats.rivetedSteel);

  // Iconic Vermilion Constructivist Orator's Rostrum & Twin Brass Acoustic Horn Microphones!
  addBeveledBox(balc, 0.64, 1.24, 0.98, 9.95, PY + 0.70, 0, mats.vermilion, { radius: 0.015 });
  const desk = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.06, 1.08), mats.rivetedSteel);
  desk.position.set(9.92, PY + 1.34, 0);
  desk.rotation.z = 0.22;
  desk.castShadow = true;
  balc.add(desk);
  for (const mz of [-0.24, 0.24]) {
    const mStand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.34, 10), mats.brass);
    mStand.position.set(10.06, PY + 1.50, mz);
    balc.add(mStand);
    const mHead = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.03, 0.11, 12), mats.brass);
    mHead.rotation.z = -Math.PI / 2.2;
    mHead.position.set(10.02, PY + 1.66, mz);
    balc.add(mHead);
  }

  // Lower Delegates & Press Balcony (+3.85 m)
  addBeveledBox(balc, 4.2, 0.22, 3.0, 3.2, LOWER_DECK_Y, 0, mats.steelGrate, { radius: 0.01 });
  for (const pz of [-1.46, 1.46]) {
    addSharpBox(balc, 4.2, 0.045, 0.045, 3.2, LOWER_DECK_Y + 1.05, pz, mats.rivetedSteel);
    addSharpBox(balc, 4.2, 0.035, 0.035, 3.2, LOWER_DECK_Y + 0.56, pz, mats.rivetedSteel);
    for (const px of [1.15, 3.2, 5.22]) {
      addSharpBox(balc, 0.05, 1.0, 0.05, px, LOWER_DECK_Y + 0.55, pz, mats.rivetedSteel);
    }
  }

  // =========================================================================
  // LAYER 6: SCREEN — CROWNING «ПРОЛЕТАРИИ» BILLBOARD, CINEMA BEAM & RADIO MAST
  // =========================================================================
  const screenGrp = layers.screen;
  const scrPivot = new THREE.Group();
  scrPivot.position.set(11.35, 14.45, 0);
  scrPivot.rotation.set(0, 0, -0.30);

  addBeveledBox(scrPivot, 0.36, 4.18, 6.28, 0, 0, 0, mats.rivetedSteel, { radius: 0.015 });
  const frontCanvas = new THREE.Mesh(new THREE.PlaneGeometry(5.92, 3.84), mats.screen);
  frontCanvas.rotation.y = Math.PI / 2;
  frontCanvas.position.set(0.19, 0, 0);
  scrPivot.add(frontCanvas);
  const backCanvas = new THREE.Mesh(new THREE.PlaneGeometry(5.92, 3.84), mats.screen);
  backCanvas.rotation.y = -Math.PI / 2;
  backCanvas.position.set(-0.19, 0, 0);
  scrPivot.add(backCanvas);
  for (const rz of [-2.4, -0.8, 0.8, 2.4]) {
    addSharpBox(scrPivot, 0.28, 4.05, 0.08, -0.26, 0, rz, mats.rivetedSteel);
  }
  screenGrp.add(scrPivot);

  for (const rz of [-1.25, 1.25]) {
    addStrut(screenGrp, pt(BAYS * BAY_LEN - 0.1, HALF_N, rz), new THREE.Vector3(10.55, 15.65, rz * 1.45), 0.14, 0.14, mats.rivetedSteel);
    addStrut(screenGrp, pt(BAYS * BAY_LEN - 0.1, -HALF_N, rz), new THREE.Vector3(11.35, 12.65, rz * 1.45), 0.14, 0.14, mats.rivetedSteel);
  }

  // Arc-Lamp Cinema Projector Cabin + Volumetric Cinema Beam Cone aimed onto rear screen!
  const projPos = pt(BAYS * BAY_LEN - 1.8, HALF_N + 0.58, 0);
  addBeveledBox(screenGrp, 1.28, 1.16, 1.16, projPos.x, projPos.y, 0, mats.rivetedSteel, { radius: 0.02 });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.42, 16), mats.brass);
  lens.rotation.z = -Math.PI / 2;
  lens.position.set(projPos.x + 0.72, projPos.y, 0);
  screenGrp.add(lens);

  const beamCone = new THREE.Mesh(new THREE.ConeGeometry(1.55, 3.6, 20, 1, true), mats.beamCone);
  beamCone.rotation.z = Math.PI / 2 + 0.24;
  beamCone.position.set(projPos.x + 2.35, projPos.y + 0.42, 0);
  screenGrp.add(beamCone);

  // Tall Radio Broadcast Mast & Cross-Dipole Antenna rising behind the screen apex
  const mastX = 9.45;
  const mastBaseY = 13.4;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.085, 6.4, 10), mats.rivetedSteel);
  mast.position.set(mastX, mastBaseY + 3.2, 0);
  mast.castShadow = true;
  screenGrp.add(mast);
  addSharpBox(screenGrp, 0.04, 0.04, 2.5, mastX, mastBaseY + 5.7, 0, mats.brushedSteel);
  addSharpBox(screenGrp, 1.8, 0.04, 0.04, mastX, mastBaseY + 5.0, 0, mats.brushedSteel);

  // =========================================================================
  // LAYER 7: GRAPHICS — SUPREMATIST RED VECTOR SLABS, MEGAPHONES & FLOODLIGHTS
  // =========================================================================
  const gfx = layers.graphics;
  addBeveledBox(gfx, 0.14, 3.84, 3.84, -5.46, 3.55, 0, mats.vermilion, { radius: 0.01 });
  addBeveledBox(gfx, 4.64, 0.42, 0.14, -2.5, 5.45, 2.86, mats.vermilion, { radius: 0.01 });
  addBeveledBox(gfx, 4.64, 0.42, 0.14, -2.5, 5.45, -2.86, mats.vermilion, { radius: 0.01 });

  // 4 Iconic Vermilion Conical Public-Address Acoustic Megaphone Horns
  for (const mz of [-1.62, 1.62]) {
    for (const sOff of [5.8, 8.2]) {
      const anchor = pt(sOff, -HALF_N, mz > 0 ? HALF_Z : -HALF_Z);
      const hp = pt(sOff, -HALF_N - 0.08, mz);
      addStrut(gfx, anchor, hp, 0.06, 0.06, mats.rivetedSteel);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.58, 18, 1, true), mats.vermilion);
      horn.rotation.z = -Math.PI / 2.2;
      horn.position.copy(hp);
      horn.castShadow = true;
      gfx.add(horn);
    }
  }

  // Gooseneck Industrial Enamel Floodlights at the Orator Pulpit corners
  for (const lz of [-1.56, 1.56]) {
    addSharpBox(gfx, 0.045, 1.25, 0.045, 10.55, PY + 1.72, lz, mats.rivetedSteel);
    addStrut(gfx, new THREE.Vector3(10.55, PY + 2.32, lz), new THREE.Vector3(10.12, PY + 2.18, lz * 0.86), 0.035, 0.035, mats.rivetedSteel);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 14), mats.rivetedSteel);
    shade.position.set(10.08, PY + 2.12, lz * 0.86);
    shade.rotation.z = 0.28;
    gfx.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), mats.lampGlow);
    bulb.position.set(10.04, PY + 2.02, lz * 0.86);
    gfx.add(bulb);
  }
  const pulpitLight = new THREE.PointLight('#ffd48d', 6.5, 18, 1.7);
  pulpitLight.position.set(9.6, PY + 2.4, 0);
  gfx.add(pulpitLight);
  const screenLight = new THREE.PointLight('#ffe2a8', 6.0, 22, 1.7);
  screenLight.position.set(13.2, 13.6, 0);
  gfx.add(screenLight);
  spotLights.push(pulpitLight, screenLight);

  return { spotLights, elevatorCab, sheaveWheel, elevatorOrigin, elevatorDir: U };
}

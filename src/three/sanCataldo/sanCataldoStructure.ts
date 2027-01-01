import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  BASE_Y,
  CONE_H,
  CONE_R_BOT,
  CONE_R_TOP,
  CONE_Z,
  CUBE_S,
  CUBE_T,
  CY0,
  CZ,
  PORT_H,
  PORT_LEN,
  PORT_W,
} from './sanCataldoConstants';

export interface SanCataldoMaterials {
  cubeTerracotta: THREE.MeshStandardMaterial;
  coneBrick: THREE.MeshStandardMaterial;
  porticoCream: THREE.MeshStandardMaterial;
  ribOchre: THREE.MeshStandardMaterial;
  blueRoof: THREE.MeshStandardMaterial;
  steelGalv: THREE.MeshPhysicalMaterial;
  gravelCourt: THREE.MeshStandardMaterial;
  stonePath: THREE.MeshStandardMaterial;
  shadowRecess: THREE.MeshStandardMaterial;
}

/** Extruded Standing-Seam Steel-Blue Gable Roof Helper (Rossi's Iconic Modena Metal Roofs!) */
export function addRossiGableRoof(
  grp: THREE.Group,
  widthW: number,
  ridgeH: number,
  lengthL: number,
  x: number,
  baseY: number,
  z: number,
  blueRoofMat: THREE.Material,
  alongX = false,
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-widthW / 2 - 0.36, 0);
  shape.lineTo(widthW / 2 + 0.36, 0);
  shape.lineTo(0, ridgeH);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: lengthL, bevelEnabled: false });
  geo.translate(0, 0, -lengthL / 2);

  // Planar roof-slope UVs so standing-seam metal ribs run cleanly from ridge down to eave!
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getZ(i) * 0.24, (Math.abs(pos.getX(i)) + pos.getY(i)) * 0.35);
  }
  const mesh = new THREE.Mesh(geo, blueRoofMat);
  if (alongX) mesh.rotation.y = Math.PI / 2;
  mesh.position.set(x, baseY, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  grp.add(mesh);
  return mesh;
}

/**
 * Builds Layers 2–7 of Aldo Rossi & Gianni Braghieri's San Cataldo Cemetery (Modena, 1971–1984):
 *  - Crushed-limestone ceremonial gravel precinct (78 × 114 m) & stone axial promenades
 *  - Perimeter 3-story colonnaded columbarium porticoes with De Chirico square-pier arcades & steel-blue metal roofs
 *  - Hollow 20 × 20 × 20 m Terracotta-Rose Ossuary Cube with TRUE 3D perforated 4×4 unglazed square openings & roofless sky void
 *  - 4 interior tiers of galvanized-steel catwalk galleries, vertical steel columns, balustrades & climbable axial staircase!
 *  - 5 paired stepped gabled columbarium vertebrae forming Rossi's triangular axial spine
 *  - 28 m hollow truncated brick Conical Common Grave monument with circular open sky oculus & monumental stone portal!
 */
export function buildSanCataldoArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: SanCataldoMaterials,
): void {
  // =========================================================================
  // LAYER 2: ENCLOSURE — WHITE GRAVEL PRECINCT & CEREMONIAL STONE AXES
  // =========================================================================
  const enc = layers.enclosure;
  addBeveledBox(enc, 78.0, BASE_Y, 114.0, 0, BASE_Y / 2, -5.0, mats.gravelCourt, { radius: 0.02, cast: false });
  // Low perimeter cemetery boundary wall closing the South entrance apron (with 14 m central portal)
  addBeveledBox(enc, 30.0, 3.2, 0.78, -24.0, BASE_Y + 1.6, 51.5, mats.porticoCream, { radius: 0.015 });
  addBeveledBox(enc, 30.0, 3.2, 0.78, 24.0, BASE_Y + 1.6, 51.5, mats.porticoCream, { radius: 0.015 });
  // Crisp travertine coping caps along South cemetery walls
  addSharpBox(enc, 30.2, 0.14, 0.90, -24.0, BASE_Y + 3.26, 51.5, mats.stonePath);
  addSharpBox(enc, 30.2, 0.14, 0.90, 24.0, BASE_Y + 3.26, 51.5, mats.stonePath);
  // Axial stone promenade linking South Gate -> Cube (z=+16) -> Stepped Ribs -> Cone (z=-41.5)!
  addSharpBox(enc, 5.4, 0.08, 102.0, 0, BASE_Y + 0.04, 1.0, mats.stonePath, false, true);
  addSharpBox(enc, 68.0, 0.08, 4.0, 0, BASE_Y + 0.04, 16.0, mats.stonePath, false, true);

  // =========================================================================
  // LAYER 3: PERIMETER COLONNADED COLUMBARIUM PORTICOES & STEEL-BLUE ROOFS
  // =========================================================================
  const port = layers.porticoes;
  const buildLongPortico = (px: number, inwardSign: number) => {
    const bayCount = 26;
    const bayStep = PORT_LEN / bayCount; // 4.0 m crisp De Chirico colonnade rhythm!
    for (let i = 0; i <= bayCount; i++) {
      const pz = -54 + i * bayStep;
      addBeveledBox(port, 0.68, 3.9, 0.68, px + inwardSign * (PORT_W / 2 - 0.36), BASE_Y + 1.95, pz, mats.porticoCream, { radius: 0.015 });
    }
    // Solid outer wall & recessed ground-arcade inner shadow back wall
    addSharpBox(port, 0.80, PORT_H, PORT_LEN, px - inwardSign * (PORT_W / 2 - 0.40), BASE_Y + PORT_H / 2, -2.0, mats.porticoCream);
    // Upper 2 columbarium stories spanning continuously above the square-pier arcade
    addSharpBox(port, PORT_W, PORT_H - 3.9, PORT_LEN, px, BASE_Y + 3.9 + (PORT_H - 3.9) / 2, -2.0, mats.porticoCream);
    // Crisp continuous cornice band beneath the pitched steel-blue roof
    addSharpBox(port, PORT_W + 0.28, 0.28, PORT_LEN + 0.2, px, BASE_Y + PORT_H - 0.14, -2.0, mats.stonePath);

    // Instanced strict Rossi square columbarium apertures along BOTH upper floors facing the courtyard!
    const winGeo = new THREE.BoxGeometry(0.18, 1.38, 1.38);
    const winInst = new THREE.InstancedMesh(winGeo, mats.shadowRecess, bayCount * 2);
    const dm = new THREE.Object3D();
    const winFaceX = px + inwardSign * (PORT_W / 2 + 0.02);
    let idx = 0;
    for (let i = 0; i < bayCount; i++) {
      const wz = -54 + (i + 0.5) * bayStep;
      for (const wy of [BASE_Y + 5.7, BASE_Y + 9.1]) {
        dm.position.set(winFaceX, wy, wz);
        dm.updateMatrix();
        winInst.setMatrixAt(idx++, dm.matrix);
      }
    }
    winInst.instanceMatrix.needsUpdate = true;
    port.add(winInst);

    // Iconic Steel-Blue Standing-Seam Pitched Metal Roof crowning the 104 m gallery!
    addRossiGableRoof(port, PORT_W + 0.4, 2.35, PORT_LEN + 0.6, px, BASE_Y + PORT_H, -2.0, mats.blueRoof, false);
  };
  buildLongPortico(-36.0, 1); // West Portico Colonnade
  buildLongPortico(36.0, -1); // East Portico Colonnade

  // North Cross Portico Wall closing the cemetery behind the Cone (Z = -56 m)
  addSharpBox(port, 77.6, PORT_H, 5.6, 0, BASE_Y + PORT_H / 2, -56.0, mats.porticoCream);
  addSharpBox(port, 78.0, 0.28, 5.9, 0, BASE_Y + PORT_H - 0.14, -56.0, mats.stonePath);
  for (let wx = -30; wx <= 30; wx += 4.0) {
    addSharpBox(port, 1.38, 1.38, 0.18, wx, BASE_Y + 5.7, -53.16, mats.shadowRecess, false, false);
    addSharpBox(port, 1.38, 1.38, 0.18, wx, BASE_Y + 9.1, -53.16, mats.shadowRecess, false, false);
  }
  addRossiGableRoof(port, 6.0, 2.35, 78.2, 0, BASE_Y + PORT_H, -56.0, mats.blueRoof, true);

  // =========================================================================
  // LAYER 4: THE HOLLOW TERRACOTTA OSSUARY CUBE (20 × 20 × 20 m, TRUE HOLES!)
  // =========================================================================
  const cubeGrp = layers.cube;
  addBeveledBox(cubeGrp, CUBE_S + 2.4, 0.36, CUBE_S + 2.4, 0, BASE_Y + 0.18, CZ, mats.stonePath, { radius: 0.02 });

  const hBands: [number, number][] = [
    [0.0, 1.2], [3.6, 5.8], [8.2, 10.4], [12.8, 15.0], [17.4, 20.0],
  ];
  const winRows: [number, number][] = [
    [1.2, 3.6], [5.8, 8.2], [10.4, 12.8], [15.0, 17.4],
  ];
  const piers: [number, number][] = [
    [-8.9, 2.2], [-4.4, 2.0], [0.0, 2.0], [4.4, 2.0], [8.9, 2.2],
  ];

  const buildPerforatedCubeWall = (side: 'N' | 'S' | 'E' | 'W') => {
    const isNS = side === 'N' || side === 'S';
    const hasDoor = isNS; // Monumental axial portal open on North & South faces!
    const posFixed = side === 'S' ? CZ + CUBE_S / 2 - CUBE_T / 2
      : side === 'N' ? CZ - CUBE_S / 2 + CUBE_T / 2
        : side === 'E' ? CUBE_S / 2 - CUBE_T / 2
          : -CUBE_S / 2 + CUBE_T / 2;

    const placeSeg = (uCenter: number, uLen: number, y0: number, y1: number) => {
      const bh = y1 - y0;
      const ym = CY0 + (y0 + y1) / 2;
      if (isNS) {
        addSharpBox(cubeGrp, uLen, bh, CUBE_T, uCenter, ym, posFixed, mats.cubeTerracotta);
      } else {
        addSharpBox(cubeGrp, CUBE_T, bh, uLen, posFixed, ym, CZ + uCenter, mats.cubeTerracotta);
      }
    };

    for (let bi = 0; bi < hBands.length; bi++) {
      const [y0, y1] = hBands[bi];
      if (hasDoor && bi === 0) {
        placeSeg(-5.8, 8.4, y0, y1);
        placeSeg(5.8, 8.4, y0, y1);
      } else {
        placeSeg(0, CUBE_S, y0, y1);
      }
    }
    for (let ri = 0; ri < winRows.length; ri++) {
      const [y0, y1] = winRows[ri];
      for (let pi = 0; pi < piers.length; pi++) {
        if (hasDoor && ri === 0 && pi === 2) continue;
        const [pc, pw] = piers[pi];
        placeSeg(pc, pw, y0, y1);
      }
    }
  };
  buildPerforatedCubeWall('S');
  buildPerforatedCubeWall('N');
  buildPerforatedCubeWall('E');
  buildPerforatedCubeWall('W');

  // Crisp stone parapet coping ringing the roofless top rim of the 20 m Terracotta Cube!
  addSharpBox(cubeGrp, CUBE_S + 0.16, 0.18, CUBE_T + 0.12, 0, CY0 + 20.08, CZ + CUBE_S / 2 - CUBE_T / 2, mats.stonePath);
  addSharpBox(cubeGrp, CUBE_S + 0.16, 0.18, CUBE_T + 0.12, 0, CY0 + 20.08, CZ - CUBE_S / 2 + CUBE_T / 2, mats.stonePath);
  addSharpBox(cubeGrp, CUBE_T + 0.12, 0.18, CUBE_S - CUBE_T * 2, CUBE_S / 2 - CUBE_T / 2, CY0 + 20.08, CZ, mats.stonePath);
  addSharpBox(cubeGrp, CUBE_T + 0.12, 0.18, CUBE_S - CUBE_T * 2, -CUBE_S / 2 + CUBE_T / 2, CY0 + 20.08, CZ, mats.stonePath);

  // =========================================================================
  // LAYER 5: CUBE INTERIOR — 4 TIERS OF GALVANIZED-STEEL GALLERIES & STAIR!
  // =========================================================================
  const cubeInt = layers.cubeInterior;
  const IN_S = CUBE_S - CUBE_T * 2; // 17.7 m clear interior sunlit void
  const WALK_W = 1.65;
  const R = IN_S / 2 - WALK_W;

  // Vertical galvanized-steel corner & mid-span gallery support posts rising cleanly from stone floor to Tier 3!
  for (const sx of [-R, 0, R]) {
    for (const sz of [-R, 0, R]) {
      if (sx === 0 && sz === 0) continue;
      if (sx === 0 && sz === R) continue; // Keep axial South entry view completely clean
      addSharpBox(cubeInt, 0.12, 13.9, 0.12, sx, CY0 + 6.95, CZ + sz, mats.steelGalv);
    }
  }

  for (let tier = 1; tier <= 3; tier++) {
    const gy = CY0 + tier * 4.6;
    addSharpBox(cubeInt, IN_S, 0.18, WALK_W, 0, gy, CZ - IN_S / 2 + WALK_W / 2, mats.steelGalv);
    addSharpBox(cubeInt, IN_S, 0.18, WALK_W, 0, gy, CZ + IN_S / 2 - WALK_W / 2, mats.steelGalv);
    addSharpBox(cubeInt, WALK_W, 0.18, IN_S - WALK_W * 2, -IN_S / 2 + WALK_W / 2, gy, CZ, mats.steelGalv);
    addSharpBox(cubeInt, WALK_W, 0.18, IN_S - WALK_W * 2, IN_S / 2 - WALK_W / 2, gy, CZ, mats.steelGalv);
    // Double-rail galvanized steel safety balustrades + vertical stanchions overlooking the open sky void!
    for (const rh of [0.52, 1.02]) {
      addSharpBox(cubeInt, R * 2, 0.045, 0.045, 0, gy + rh, CZ - R, mats.steelGalv);
      addSharpBox(cubeInt, R * 2, 0.045, 0.045, 0, gy + rh, CZ + R, mats.steelGalv);
      addSharpBox(cubeInt, 0.045, 0.045, R * 2, -R, gy + rh, CZ, mats.steelGalv);
      addSharpBox(cubeInt, 0.045, 0.045, R * 2, R, gy + rh, CZ, mats.steelGalv);
    }
    for (let u = -R + 1.8; u <= R - 1.7; u += 1.8) {
      addSharpBox(cubeInt, 0.036, 1.02, 0.036, u, gy + 0.51, CZ - R, mats.steelGalv, false, false);
      addSharpBox(cubeInt, 0.036, 1.02, 0.036, u, gy + 0.51, CZ + R, mats.steelGalv, false, false);
      addSharpBox(cubeInt, 0.036, 1.02, 0.036, -R, gy + 0.51, CZ + u, mats.steelGalv, false, false);
      addSharpBox(cubeInt, 0.036, 1.02, 0.036, R, gy + 0.51, CZ + u, mats.steelGalv, false, false);
    }
  }
  // Monumental Stepped Axial Galvanized-Steel Stair with side stringers climbing cleanly into the sunlit void!
  const stairSteps = 24;
  for (let s = 0; s < stairSteps; s++) {
    const sy = CY0 + 0.22 + s * 0.19;
    const sz = CZ + 5.2 - s * 0.38;
    addSharpBox(cubeInt, 2.2, 0.14, 0.42, 0, sy, sz, mats.steelGalv);
  }
  // Sloped twin steel stair stringer rails flanking the 24 treads
  const stairLen = Math.hypot(9.1, 4.56);
  const stairPitch = Math.atan2(4.56, 9.1);
  for (const sx of [-1.14, 1.14]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, stairLen), mats.steelGalv);
    rail.position.set(sx, CY0 + 2.42, CZ + 0.75);
    rail.rotation.x = stairPitch;
    cubeInt.add(rail);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, stairLen), mats.steelGalv);
    hand.position.set(sx, CY0 + 3.32, CZ + 0.75);
    hand.rotation.x = stairPitch;
    cubeInt.add(hand);
  }

  // =========================================================================
  // LAYER 6: STEPPED VERTEBRAE COLUMBARIUM SPINE (5 PAIRED GABLED RIBS!)
  // =========================================================================
  const ribsGrp = layers.ribs;
  const ribSpecs = [
    { z: -4.0, halfSpan: 11.5, h: 5.4 },
    { z: -10.5, halfSpan: 14.5, h: 6.2 },
    { z: -17.0, halfSpan: 17.5, h: 7.0 },
    { z: -23.5, halfSpan: 20.5, h: 7.8 },
    { z: -30.0, halfSpan: 23.5, h: 8.6 },
  ];
  for (const rib of ribSpecs) {
    const wingLen = rib.halfSpan - 3.6;
    const wingD = 3.2;
    for (const side of [-1, 1]) {
      const cx = side * (3.6 + wingLen / 2);
      addBeveledBox(ribsGrp, wingLen, rib.h, wingD, cx, BASE_Y + rib.h / 2, rib.z, mats.ribOchre, { radius: 0.015 });
      const nWin = Math.max(2, Math.floor(wingLen / 3.0));
      for (let w = 0; w < nWin; w++) {
        const wx = cx - wingLen / 2 + 1.5 + w * ((wingLen - 3.0) / Math.max(1, nWin - 1));
        addSharpBox(ribsGrp, 0.96, 0.96, 0.14, wx, BASE_Y + rib.h * 0.62, rib.z + wingD / 2 + 0.03, mats.shadowRecess, false, false);
        addSharpBox(ribsGrp, 0.96, 0.96, 0.14, wx, BASE_Y + rib.h * 0.62, rib.z - wingD / 2 - 0.03, mats.shadowRecess, false, false);
      }
      addRossiGableRoof(ribsGrp, wingD + 0.25, 1.55, wingLen + 0.4, cx, BASE_Y + rib.h, rib.z, mats.blueRoof, true);
    }
  }

  // =========================================================================
  // LAYER 7: MONUMENTAL TRUNCATED CONICAL COMMON GRAVE (H = 28 m, HOLLOW!)
  // =========================================================================
  const coneGrp = layers.cone;
  const coneBase = new THREE.Mesh(new THREE.CylinderGeometry(CONE_R_BOT + 1.2, CONE_R_BOT + 1.45, 0.56, 40), mats.stonePath);
  coneBase.position.set(0, BASE_Y + 0.28, CONE_Z);
  coneBase.receiveShadow = true;
  coneGrp.add(coneBase);

  const coneOuter = new THREE.Mesh(new THREE.CylinderGeometry(CONE_R_TOP, CONE_R_BOT, CONE_H, 44, 1, true), mats.coneBrick);
  coneOuter.position.set(0, BASE_Y + 0.56 + CONE_H / 2, CONE_Z);
  coneOuter.castShadow = true;
  coneOuter.receiveShadow = true;
  coneGrp.add(coneOuter);

  const coneInnerMat = pbr.trackMaterial(mats.coneBrick.clone());
  coneInnerMat.side = THREE.BackSide;
  const coneInner = new THREE.Mesh(new THREE.CylinderGeometry(CONE_R_TOP - 0.55, CONE_R_BOT - 0.75, CONE_H, 44, 1, true), coneInnerMat);
  coneInner.position.set(0, BASE_Y + 0.56 + CONE_H / 2, CONE_Z);
  coneGrp.add(coneInner);

  const topRim = new THREE.Mesh(new THREE.TorusGeometry(CONE_R_TOP - 0.28, 0.30, 12, 44), mats.stonePath);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.set(0, BASE_Y + 0.56 + CONE_H, CONE_Z);
  coneGrp.add(topRim);

  // Monumental axial limestone South portal frame carved into the base of the 28 m Conical Monument
  addBeveledBox(coneGrp, 4.3, 4.9, 1.85, 0, BASE_Y + 0.56 + 2.45, CONE_Z + CONE_R_BOT - 0.4, mats.stonePath, { radius: 0.02 });
  addSharpBox(coneGrp, 2.45, 3.85, 2.05, 0, BASE_Y + 0.56 + 1.92, CONE_Z + CONE_R_BOT - 0.35, mats.shadowRecess, false, false);
}

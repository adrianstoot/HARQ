import * as THREE from 'three';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { BASEMENT_Y, MAIN_Y, STAIRWELL_D, STAIRWELL_W, STAIRWELL_X, STAIRWELL_Z } from './crownHallConstants';
import type { CrownHallMaterials } from './crownHallStructure';

/**
 * Builds Layer 7 of S. R. Crown Hall — Photo-Matched Universal Space Interior:
 *  - Twin radiant golden-honey 2K Quarter-Sawn White Oak freestanding 8 ft cores with fine wood plank grooves & flush oak doors
 *  - Twin REAL OPEN STAIRWELLS descending cleanly through the perforated floor slab into the lit lower IIT gallery
 *    with floating travertine treads, black steel stringers & iconic slender vertical black-steel picket railings!
 *  - Museum-grade Mies Barcelona curved flat-bar chrome X-frame chairs, tufted leather cushions & coffee table
 *  - Crisp white architectural critique exhibition partitions with real CAD drawings & active IIT studio drafting tables
 */
export function buildCrownHallInterior(
  interior: THREE.Group,
  mats: CrownHallMaterials,
) {
  const coreH = 2.44; // Strictly 8 ft — stops 3.05 m BELOW the seamless white acoustic ceiling!
  const coreY = MAIN_Y + coreH / 2;
  const dm = new THREE.Object3D();

  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff4dc',
    emissive: new THREE.Color('#ffd38a'),
    emissiveIntensity: 0.95,
    roughness: 0.35,
  });
  const basswoodMat = new THREE.MeshStandardMaterial({
    color: '#e5d4b3',
    roughness: 0.72,
    metalness: 0.0,
  });
  const blueprintMat = new THREE.MeshStandardMaterial({
    color: '#ede7db',
    roughness: 0.88,
  });

  // Synthesize crisp architectural CAD presentation drawings on cream vellum for the North critique board
  const makePinupMat = (variant: number) => {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 356;
    const ctx = cv.getContext('2d')!;
    ctx.fillStyle = '#f3eee3';
    ctx.fillRect(0, 0, 512, 356);
    ctx.strokeStyle = 'rgba(42,38,34,0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(18, 18, 476, 320);
    ctx.strokeStyle = '#2d2b28';
    ctx.lineWidth = 2;
    if (variant === 0) {
      ctx.fillStyle = 'rgba(35,38,44,0.85)';
      ctx.fillRect(54, 108, 404, 16);
      ctx.fillRect(54, 212, 404, 12);
      for (let x = 54; x <= 458; x += 22) { ctx.beginPath(); ctx.moveTo(x, 124); ctx.lineTo(x, 212); ctx.stroke(); }
      for (const gx of [106, 204, 308, 406]) { ctx.fillRect(gx - 5, 76, 10, 148); }
    } else if (variant === 1) {
      ctx.strokeStyle = 'rgba(60,55,50,0.35)';
      ctx.lineWidth = 1;
      for (let x = 56; x <= 456; x += 20) { ctx.beginPath(); ctx.moveTo(x, 70); ctx.lineTo(x, 270); ctx.stroke(); }
      for (let y = 70; y <= 270; y += 20) { ctx.beginPath(); ctx.moveTo(56, y); ctx.lineTo(456, y); ctx.stroke(); }
      ctx.fillStyle = '#a8763e';
      ctx.fillRect(142, 134, 68, 34);
      ctx.fillRect(302, 134, 68, 34);
      ctx.strokeStyle = '#1f2226'; ctx.lineWidth = 2.5;
      ctx.strokeRect(56, 70, 400, 200);
    } else if (variant === 2) {
      ctx.fillStyle = '#252930';
      ctx.fillRect(68, 86, 376, 28);
      ctx.fillRect(68, 114, 12, 148);
      ctx.fillRect(432, 114, 12, 148);
      ctx.fillStyle = 'rgba(196,138,90,0.30)';
      ctx.fillRect(80, 214, 352, 24);
      ctx.strokeStyle = '#252930'; ctx.lineWidth = 1.5;
      for (let x = 96; x < 430; x += 26) { ctx.beginPath(); ctx.moveTo(x, 86); ctx.lineTo(x, 114); ctx.stroke(); }
    } else {
      ctx.fillStyle = '#333840';
      ctx.fillRect(140, 142, 175, 92);
      ctx.fillStyle = '#b49f79';
      ctx.fillRect(84, 52, 130, 56);
      ctx.fillRect(240, 52, 105, 56);
      ctx.strokeStyle = '#40454d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(378, 30); ctx.lineTo(378, 325); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(418, 30); ctx.lineTo(418, 325); ctx.stroke();
    }
    ctx.fillStyle = '#48453f';
    ctx.fillRect(34, 302, 140, 4);
    ctx.fillRect(34, 312, 88, 3);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.86 });
  };

  // =========================================================================
  // 1) TWIN RADIANT GOLDEN-HONEY QUARTER-SAWN WHITE OAK SERVICE CORES
  // =========================================================================
  for (const side of [-1, 1]) {
    const cx = side * STAIRWELL_X;
    const cz = -3.6;
    const cW = 7.4;
    const cD = 3.2;

    // Recessed matte-black shadow-gap baseboard + warm honey oak monolith
    addSharpBox(interior, cW - 0.14, 0.10, cD - 0.14, cx, MAIN_Y + 0.05, cz, mats.steelDark);
    addBeveledBox(interior, cW, coreH - 0.12, cD, cx, coreY + 0.05, cz, mats.whiteOak, { radius: 0.010 });
    // Ultra-slim dark hairline cap channel along top of freestanding oak core
    addBeveledBox(interior, cW + 0.02, 0.028, cD + 0.02, cx, MAIN_Y + coreH + 0.006, cz, mats.steelDark, { radius: 0.004 });

    // Fine vertical architectural oak-veneer plank shadow grooves every 0.60 m (subtle dark wood reveal, not heavy black bars!)
    for (let vx = -cW / 2 + 0.60; vx < cW / 2 - 0.2; vx += 0.60) {
      for (const fz of [-1, 1]) {
        addSharpBox(interior, 0.008, coreH - 0.14, 0.010, cx + vx, coreY + 0.05, cz + fz * (cD / 2 + 0.003), mats.oakReveal, false, false);
      }
    }
    for (let vz = -cD / 2 + 0.64; vz < cD / 2 - 0.2; vz += 0.64) {
      for (const fx of [-1, 1]) {
        addSharpBox(interior, 0.010, coreH - 0.14, 0.008, cx + fx * (cW / 2 + 0.003), coreY + 0.05, cz + vz, mats.oakReveal, false, false);
      }
    }

    // Flush recessed quarter-sawn white oak access door + slender chrome lever on South face
    const doorX = cx - side * 1.85;
    addSharpBox(interior, 0.96, 2.18, 0.016, doorX, MAIN_Y + 1.14, cz + cD / 2 + 0.006, mats.oakReveal, false, false);
    addBeveledBox(interior, 0.92, 2.14, 0.024, doorX, MAIN_Y + 1.14, cz + cD / 2 + 0.012, mats.whiteOak, { radius: 0.004 });
    addSharpBox(interior, 0.12, 0.022, 0.065, doorX + side * 0.34, MAIN_Y + 1.04, cz + cD / 2 + 0.042, mats.chrome, false, false);

    // =========================================================================
    // TRUE OPEN STAIRWELL DESCENDING THROUGH THE FLOOR SLAB CUTOUT TO BASEMENT!
    // Matches real Crown Hall interior stairs (Row 2 Col 10 & Row 5 Col 7):
    // open black-steel stringers, floating travertine treads & slender vertical steel pickets!
    // =========================================================================
    const stX = side * STAIRWELL_X;
    const stZ = STAIRWELL_Z;
    const stW = STAIRWELL_W;
    const stD = STAIRWELL_D;

    // Crisp black-steel perimeter edge liner wrapping the real cutout hole in the terrazzo slab
    addSharpBox(interior, stW + 0.12, 0.34, 0.06, stX, MAIN_Y - 0.13, stZ - stD / 2 - 0.02, mats.steelDark);
    addSharpBox(interior, stW + 0.12, 0.34, 0.06, stX, MAIN_Y - 0.13, stZ + stD / 2 + 0.02, mats.steelDark);
    addSharpBox(interior, 0.06, 0.34, stD + 0.12, stX - stW / 2 - 0.02, MAIN_Y - 0.13, stZ, mats.steelDark);
    addSharpBox(interior, 0.06, 0.34, stD + 0.12, stX + stW / 2 + 0.02, MAIN_Y - 0.13, stZ, mats.steelDark);

    // Open-riser floating travertine stair flight descending from MAIN_Y (+1.83 m) all the way to BASEMENT_Y (-1.55 m)!
    const stepCount = 14;
    const totalDrop = MAIN_Y - BASEMENT_Y;
    const runLen = stW - 0.9;
    const stepDx = runLen / stepCount;
    const stepDy = totalDrop / stepCount;
    const strLen = Math.hypot(runLen, totalDrop);
    const strPitch = Math.atan2(totalDrop, runLen);
    // Twin angled black steel stringer beams descending left-to-right (towards outer side)
    for (const oz of [-0.72, 0.72]) {
      const str = new THREE.Mesh(new THREE.BoxGeometry(strLen, 0.18, 0.08), mats.steelDark);
      str.position.set(stX, (MAIN_Y + BASEMENT_Y) / 2 - 0.14, stZ + oz);
      str.rotation.z = -side * strPitch;
      str.castShadow = true;
      interior.add(str);
    }
    for (let s = 1; s <= stepCount; s++) {
      const tx = stX - side * (runLen / 2) + side * (s - 0.5) * stepDx;
      const ty = MAIN_Y - s * stepDy + 0.03;
      addBeveledBox(interior, 0.34, 0.068, stD - 0.24, tx, ty, stZ, mats.travertine, { radius: 0.008, cast: false });
    }

    // Iconic Mies slender matte-black vertical picket guardrail wrapping 3 sides of the open stairwell!
    const railH = 1.02;
    // North long guardrail
    addBeveledBox(interior, stW + 0.08, 0.036, 0.042, stX, MAIN_Y + railH, stZ - stD / 2, mats.steel, { radius: 0.004 });
    addSharpBox(interior, stW + 0.08, 0.028, 0.032, stX, MAIN_Y + 0.09, stZ - stD / 2, mats.steelDark);
    for (let rx = -stW / 2; rx <= stW / 2 + 0.01; rx += 0.22) {
      addSharpBox(interior, 0.016, railH, 0.016, stX + rx, MAIN_Y + railH / 2, stZ - stD / 2, mats.steelDark, false, false);
    }
    // South long guardrail (facing oak core)
    addBeveledBox(interior, stW + 0.08, 0.036, 0.042, stX, MAIN_Y + railH, stZ + stD / 2, mats.steel, { radius: 0.004 });
    for (let rx = -stW / 2; rx <= stW / 2 + 0.01; rx += 0.22) {
      addSharpBox(interior, 0.016, railH, 0.016, stX + rx, MAIN_Y + railH / 2, stZ + stD / 2, mats.steelDark, false, false);
    }
    // Closed end guardrail (opposite entry end of stair)
    const closedEndX = stX + side * (stW / 2);
    addBeveledBox(interior, 0.042, 0.036, stD + 0.08, closedEndX, MAIN_Y + railH, stZ, mats.steel, { radius: 0.004 });
    for (let rz = -stD / 2; rz <= stD / 2 + 0.01; rz += 0.22) {
      addSharpBox(interior, 0.016, railH, 0.016, closedEndX, MAIN_Y + railH / 2, stZ + rz, mats.steelDark, false, false);
    }
  }

  // =========================================================================
  // 2) CRISP WHITE & HONEY OAK FREESTANDING CRITIQUE PARTITIONS
  // =========================================================================
  for (const wx of [-22.4, 22.4]) {
    addSharpBox(interior, 0.14, 0.09, 9.5, wx, MAIN_Y + 0.045, -1.4, mats.steelDark);
    addBeveledBox(interior, 0.18, coreH - 0.11, 9.6, wx, coreY + 0.045, -1.4, mats.boardWhite, { radius: 0.01 });
    addBeveledBox(interior, 0.20, 0.032, 9.66, wx, MAIN_Y + coreH + 0.008, -1.4, mats.steelDark, { radius: 0.004 });
  }

  // North Central Pin-Up Critique Exhibition Wall
  addSharpBox(interior, 7.6, 0.09, 0.16, 0, MAIN_Y + 0.045, -10.8, mats.steelDark);
  addBeveledBox(interior, 7.8, coreH - 0.11, 0.20, 0, coreY + 0.045, -10.8, mats.boardWhite, { radius: 0.01 });
  addBeveledBox(interior, 7.86, 0.038, 0.24, 0, MAIN_Y + coreH + 0.008, -10.8, mats.steelDark, { radius: 0.005 });

  const pinupSpecs: [number, number, number, number][] = [
    [-2.45, 1.48, 1.38, 0.96],
    [-0.76, 1.50, 1.52, 1.04],
    [1.04, 1.48, 1.46, 0.98],
    [2.64, 1.50, 1.24, 0.90],
  ];
  pinupSpecs.forEach(([bx, by, bw, bh], i) => {
    addSharpBox(interior, bw, bh, 0.016, bx, MAIN_Y + by, -10.69, blueprintMat, false, true);
    addSharpBox(interior, bw - 0.04, bh - 0.04, 0.008, bx, MAIN_Y + by, -10.678, makePinupMat(i), false, false);
  });

  // =========================================================================
  // 3) MUSEUM-GRADE MIES BARCELONA LOUNGE (CURVED CHROME X-FRAMES + TUFTED LEATHER!)
  // =========================================================================
  const legFrontCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.015, 0.34),
    new THREE.Vector3(0, 0.26, 0.18),
    new THREE.Vector3(0, 0.44, -0.02),
    new THREE.Vector3(0, 0.64, -0.22),
    new THREE.Vector3(0, 0.78, -0.34),
  ]);
  const legBackCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.015, -0.34),
    new THREE.Vector3(0, 0.22, -0.14),
    new THREE.Vector3(0, 0.37, 0.12),
    new THREE.Vector3(0, 0.40, 0.35),
  ]);
  const legFrontGeo = new THREE.TubeGeometry(legFrontCurve, 22, 0.018, 8, false);
  const legBackGeo = new THREE.TubeGeometry(legBackCurve, 20, 0.018, 8, false);

  const addBarcelonaChair = (x: number, z: number, rotY: number) => {
    const ch = new THREE.Group();
    ch.position.set(x, MAIN_Y + 0.02, z);
    ch.rotation.y = rotY;
    for (const sx of [-0.36, 0.36]) {
      const lf = new THREE.Mesh(legFrontGeo, mats.chrome);
      lf.position.x = sx;
      lf.scale.set(0.65, 1, 1.35);
      lf.castShadow = true;
      const lb = new THREE.Mesh(legBackGeo, mats.chrome);
      lb.position.x = sx;
      lb.scale.set(0.65, 1, 1.35);
      lb.castShadow = true;
      ch.add(lf, lb);
    }
    for (const [cy, cz] of [[0.38, 0.33], [0.32, 0.0], [0.76, -0.33]] as const) {
      addBeveledBox(ch, 0.74, 0.022, 0.028, 0, cy, cz, mats.chrome, { radius: 0.004 });
    }
    const seat = addBeveledBox(ch, 0.75, 0.125, 0.60, 0, 0.445, 0.08, mats.leather, { radius: 0.042, segments: 3 });
    seat.rotation.x = -0.14;
    const back = addBeveledBox(ch, 0.75, 0.50, 0.12, 0, 0.64, -0.22, mats.leather, { radius: 0.040, segments: 3 });
    back.rotation.x = -0.38;
    interior.add(ch);
  };

  addBarcelonaChair(-2.25, 2.3, Math.PI * 0.25);
  addBarcelonaChair(2.25, 2.3, -Math.PI * 0.25);
  addBarcelonaChair(-2.25, -1.7, Math.PI * 0.75);
  addBarcelonaChair(2.25, -1.7, -Math.PI * 0.75);

  addBeveledBox(interior, 1.18, 0.026, 1.18, 0, MAIN_Y + 0.45, 0.3, mats.clearGlass, { radius: 0.005, cast: false, recv: false });
  addBeveledBox(interior, 1.06, 0.028, 0.036, 0, MAIN_Y + 0.42, 0.3, mats.chrome, { radius: 0.005 });
  addBeveledBox(interior, 0.036, 0.028, 1.06, 0, MAIN_Y + 0.42, 0.3, mats.chrome, { radius: 0.005 });
  for (const [lx, lz] of [[-0.48, -0.18], [0.48, -0.18], [-0.48, 0.78], [0.48, 0.78]] as const) {
    addBeveledBox(interior, 0.028, 0.42, 0.028, lx, MAIN_Y + 0.22, lz, mats.chrome, { radius: 0.005 });
  }

  // Scale IIT Campus Architectural Model Vitrine
  const vx = 5.9, vz = 8.4;
  addBeveledBox(interior, 2.55, 0.90, 1.50, vx, MAIN_Y + 0.45, vz, mats.boardWhite, { radius: 0.015 });
  addSharpBox(interior, 2.42, 0.08, 1.38, vx, MAIN_Y + 0.04, vz, mats.steelDark);
  addSharpBox(interior, 2.30, 0.04, 1.28, vx, MAIN_Y + 0.92, vz, basswoodMat, true, true);
  addSharpBox(interior, 0.92, 0.14, 0.50, vx, MAIN_Y + 1.01, vz + 0.06, mats.steel, true, true);
  addSharpBox(interior, 0.55, 0.18, 0.28, vx - 0.68, MAIN_Y + 1.03, vz - 0.32, basswoodMat, true, true);
  addSharpBox(interior, 0.46, 0.18, 0.28, vx + 0.62, MAIN_Y + 1.03, vz - 0.32, basswoodMat, true, true);
  addSharpBox(interior, 2.46, 0.62, 1.42, vx, MAIN_Y + 1.22, vz, mats.clearGlass, false, false);

  // =========================================================================
  // 4) ACTIVE IIT ARCHITECTURE STUDIO DRAFTING TABLES, BASSWOOD MODELS & LAMPS
  // =========================================================================
  const deskCoords: [number, number][] = [];
  for (const wingSign of [-1, 1]) {
    for (const rx of [18.4, 25.4, 29.2]) {
      for (const rz of [-13.4, -9.2, -5.0, 2.2, 6.4, 10.6, 13.8]) {
        if (Math.abs(rx - 22.4) < 1.2) continue;
        deskCoords.push([wingSign * rx, rz]);
      }
    }
  }

  const N = deskCoords.length;
  const deskTopInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.82, 0.048, 0.98), mats.boardWhite, N);
  const deskLegL = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, 0.78, 0.84), mats.steelDark, N);
  const deskLegR = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, 0.78, 0.84), mats.steelDark, N);
  const deskCross = new THREE.InstancedMesh(new THREE.BoxGeometry(1.66, 0.045, 0.045), mats.steelDark, N);
  const paperInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.16, 0.012, 0.72), blueprintMat, N);
  const lampClampInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.08, 0.07), mats.steelDark, N);
  const lampLowerArmInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.010, 0.010, 0.34, 6), mats.steel, N);
  const lampUpperArmInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.009, 0.009, 0.32, 6), mats.steel, N);
  const lampHeadInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.048, 0.095, 0.115, 10), mats.steelDark, N);
  const lampGlowInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.072, 0.084, 0.032, 10), lampGlowMat, N);
  const stoolSeatInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.17, 0.045, 12), mats.whiteOak, N);
  const stoolStemInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.032, 0.18, 0.58, 8), mats.steelDark, N);

  deskTopInst.castShadow = true; deskTopInst.receiveShadow = true;
  deskLegL.castShadow = true; deskLegR.castShadow = true;
  stoolSeatInst.castShadow = true;

  deskCoords.forEach(([dx, dz], idx) => {
    const tilt = 0.075;
    dm.position.set(dx, MAIN_Y + 0.83, dz);
    dm.rotation.set(tilt, 0, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    deskTopInst.setMatrixAt(idx, dm.matrix);

    dm.rotation.set(0, 0, 0);
    dm.position.set(dx - 0.78, MAIN_Y + 0.40, dz);
    dm.updateMatrix();
    deskLegL.setMatrixAt(idx, dm.matrix);

    dm.position.set(dx + 0.78, MAIN_Y + 0.40, dz);
    dm.updateMatrix();
    deskLegR.setMatrixAt(idx, dm.matrix);

    dm.position.set(dx, MAIN_Y + 0.24, dz);
    dm.updateMatrix();
    deskCross.setMatrixAt(idx, dm.matrix);

    dm.position.set(dx - 0.08, MAIN_Y + 0.862, dz + 0.02);
    dm.rotation.set(tilt, ((idx % 5) - 2) * 0.03, 0);
    dm.updateMatrix();
    paperInst.setMatrixAt(idx, dm.matrix);

    dm.rotation.set(0, 0, 0);
    dm.position.set(dx + 0.78, MAIN_Y + 0.87, dz - 0.42);
    dm.updateMatrix();
    lampClampInst.setMatrixAt(idx, dm.matrix);

    dm.position.set(dx + 0.75, MAIN_Y + 1.04, dz - 0.40);
    dm.rotation.set(0.18, 0, 0.22);
    dm.updateMatrix();
    lampLowerArmInst.setMatrixAt(idx, dm.matrix);

    dm.position.set(dx + 0.67, MAIN_Y + 1.24, dz - 0.32);
    dm.rotation.set(0.45, 0, 0.55);
    dm.updateMatrix();
    lampUpperArmInst.setMatrixAt(idx, dm.matrix);

    dm.position.set(dx + 0.58, MAIN_Y + 1.25, dz - 0.24);
    dm.rotation.set(0.28, 0, 0.25);
    dm.updateMatrix();
    lampHeadInst.setMatrixAt(idx, dm.matrix);

    dm.position.set(dx + 0.57, MAIN_Y + 1.20, dz - 0.23);
    dm.updateMatrix();
    lampGlowInst.setMatrixAt(idx, dm.matrix);

    const stoolOffX = ((idx % 3) - 1) * 0.16;
    dm.rotation.set(0, 0, 0);
    dm.position.set(dx + stoolOffX, MAIN_Y + 0.62, dz + 0.76);
    dm.updateMatrix();
    stoolSeatInst.setMatrixAt(idx, dm.matrix);

    dm.position.set(dx + stoolOffX, MAIN_Y + 0.31, dz + 0.76);
    dm.updateMatrix();
    stoolStemInst.setMatrixAt(idx, dm.matrix);

    if (idx % 3 === 0) {
      addSharpBox(interior, 0.38, 0.02, 0.28, dx + 0.45, MAIN_Y + 0.87, dz + 0.14, basswoodMat, true, true);
      addSharpBox(interior, 0.20, 0.14, 0.14, dx + 0.45, MAIN_Y + 0.95, dz + 0.14, mats.boardWhite, true, true);
    }
  });

  for (const inst of [
    deskTopInst, deskLegL, deskLegR, deskCross, paperInst,
    lampClampInst, lampLowerArmInst, lampUpperArmInst, lampHeadInst, lampGlowInst,
    stoolSeatInst, stoolStemInst,
  ]) {
    inst.instanceMatrix.needsUpdate = true;
    interior.add(inst);
  }

  // =========================================================================
  // 5) WALKABLE LOWER-LEVEL BASEMENT EXHIBITION GALLERY & WOODSHOP (-1.55 m)
  // Visible straight down through the real floor cutouts AND fully explorable in 1.70 m Walk Mode!
  // =========================================================================
  for (const side of [-1, 1]) {
    const sx = side * STAIRWELL_X;
    // Lower exhibition critique panels mounted along the illuminated basement hallway walls
    for (let px = -3.0; px <= 3.0; px += 2.0) {
      addSharpBox(interior, 1.32, 0.88, 0.02, sx + px, BASEMENT_Y + 1.55, STAIRWELL_Z - 2.28, makePinupMat((Math.abs(px) | 0) % 4), false, true);
    }
    // Lower-level fabrication woodshop workbenches with timber cutting tops & basswood strips
    for (const bz of [4.8, 9.6]) {
      addBeveledBox(interior, 3.2, 0.08, 1.15, sx, BASEMENT_Y + 0.90, bz, mats.birchTop, { radius: 0.01 });
      addSharpBox(interior, 3.0, 0.86, 0.06, sx, BASEMENT_Y + 0.43, bz - 0.48, mats.steelDark);
      addSharpBox(interior, 3.0, 0.86, 0.06, sx, BASEMENT_Y + 0.43, bz + 0.48, mats.steelDark);
      addSharpBox(interior, 0.65, 0.16, 0.42, sx - 0.6, BASEMENT_Y + 1.02, bz, basswoodMat, true, true);
    }
  }
  // Subtle glowing lower-level architectural workshop lights
  for (const lx of [-13.5, 0, 13.5]) {
    const bLight = new THREE.PointLight('#fff0d2', 5.2, 22, 1.65);
    bLight.position.set(lx, BASEMENT_Y + 2.85, STAIRWELL_Z);
    interior.add(bLight);
  }
}

import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { BASE_Y, BLOCK_L, BLOCK_W, CORE_XS, FL_H, FLOORS, ROOF_Y } from './weissenhofConstants';

export interface WeissenhofMaterials {
  whiteStucco: THREE.MeshStandardMaterial;
  concreteDeck: THREE.MeshStandardMaterial;
  steelFrame: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  stonePlinth: THREE.MeshStandardMaterial;
  plywood: THREE.MeshStandardMaterial;
  leatherDark: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  glowMat: THREE.MeshStandardMaterial;
}

export interface WeissenhofArchResult {
  flatLights: THREE.PointLight[];
}

/** Modernist 1927 Werkbund House Number Plaque (Am Weissenhof 14 · 16 · 18 · 20) */
function createHouseNumberMat(pbr: ArchvizPhotoPbrLibrary, num: string): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1b2028';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#ece6d8';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 228, 228);
  ctx.fillStyle = '#f2ede0';
  ctx.font = '800 132px "Helvetica Neue", "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(num, 128, 136);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.10 }));
}

/** Builds a true 1927 Mies van der Rohe MR10 Tubular Chrome Cantilever Chair (*Freischwinger*)! */
function addMR10Chair(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  faceZ: number, // +1 faces +Z, -1 faces -Z
  chromeMat: THREE.Material,
  leatherMat: THREE.Material,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (faceZ < 0) g.rotation.y = Math.PI;
  // Tubular chrome semicircular cantilevered front spring legs (signature MR10 curve!)
  for (const sx of [-0.22, 0.22]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 8, 18, Math.PI), chromeMat);
    loop.rotation.y = Math.PI / 2;
    loop.rotation.z = Math.PI / 2;
    loop.position.set(sx, 0.24, 0.02);
    g.add(loop);
    // Floor runner + seat support tube + upright backrest tube
    addSharpBox(g, 0.026, 0.026, 0.46, sx, 0.02, -0.02, chromeMat);
    addSharpBox(g, 0.026, 0.026, 0.42, sx, 0.46, -0.02, chromeMat);
    addSharpBox(g, 0.026, 0.44, 0.026, sx, 0.68, -0.22, chromeMat);
  }
  // Crossbar + taut black leather seat & backrest slings
  addSharpBox(g, 0.46, 0.024, 0.024, 0, 0.88, -0.22, chromeMat);
  addBeveledBox(g, 0.45, 0.032, 0.40, 0, 0.47, -0.02, leatherMat, { radius: 0.008 });
  addBeveledBox(g, 0.45, 0.36, 0.032, 0, 0.70, -0.22, leatherMat, { radius: 0.008 });
  parent.add(g);
}

/**
 * Builds Layers 2–7 of Ludwig Mies van der Rohe's 1927 Weissenhof Apartment Block (Stuttgart):
 *  - Independent 72.0 × 11.4 × 13.45 m prefabricated rolled-steel cage (57 instanced columns, 19 bays @ 4.0 m)
 *  - Four fixed Zweispänner vertical stair cores with interior landings visible through full-height North glazing
 *  - Non-load-bearing Villa Savoye-grade white lime stucco spandrel ribbons & continuous 72 m horizontal windows
 *  - Flexible open-plan apartments with movable oak-veneer partitions & furnished 2nd-floor showpiece with MR10 chairs!
 *  - Communal rooftop terrace (+13.45 m) with twin laundry penthouses, steel drying pergola & chrome stanchion ship rails
 *  - Recessed South corner loggias + 4 numbered Am Weissenhof 14 · 16 · 18 · 20 street entry portals!
 */
export function buildWeissenhofArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: WeissenhofMaterials,
): WeissenhofArchResult {
  const flatLights: THREE.PointLight[] = [];
  const dm = new THREE.Object3D();

  // =========================================================================
  // LAYER 2: SKELETON — PREFABRICATED 72 × 11.4 m STEEL CAGE & 4 STAIR CORES
  // =========================================================================
  const skel = layers.skeleton;
  addBeveledBox(skel, BLOCK_L + 0.45, BASE_Y, BLOCK_W + 0.45, 0, BASE_Y / 2, 0, mats.stonePlinth, { radius: 0.02 });

  // 57 Instanced Hot-Rolled Steel Columns (19 bays along X × 3 rows along Z)
  const colGeo = new THREE.BoxGeometry(0.22, FLOORS * FL_H, 0.22);
  const colPts: [number, number][] = [];
  for (let i = 0; i <= 18; i++) {
    const cx = -36 + i * 4.0;
    for (const cz of [-5.2, 0.0, 5.2]) colPts.push([cx, cz]);
  }
  const colInst = new THREE.InstancedMesh(colGeo, mats.steelFrame, colPts.length);
  colInst.castShadow = true;
  colPts.forEach(([cx, cz], idx) => {
    dm.position.set(cx, BASE_Y + (FLOORS * FL_H) / 2, cz);
    dm.updateMatrix();
    colInst.setMatrixAt(idx, dm.matrix);
  });
  colInst.instanceMatrix.needsUpdate = true;
  skel.add(colInst);

  // Continuous Steel Longitudinal Floor Girders, Concrete Floor Slabs & Crisp White Plaster Interior Ceilings (Levels 0–4)
  for (let f = 0; f <= FLOORS; f++) {
    const fy = BASE_Y + f * FL_H;
    addSharpBox(skel, BLOCK_L, 0.20, BLOCK_W - 0.16, 0, fy, 0, mats.concreteDeck, true, true);
    if (f > 0) {
      // Smooth matte white Bauhaus lime-plaster interior ceiling soffit underneath each apartment slab!
      addSharpBox(skel, BLOCK_L - 0.4, 0.04, BLOCK_W - 0.44, 0, fy - 0.12, 0, mats.whiteStucco, false, true);
    }
    for (const gz of [-5.2, 0, 5.2]) {
      addSharpBox(skel, BLOCK_L, 0.24, 0.20, 0, fy - 0.14, gz, mats.steelFrame);
    }
  }

  // 4 Fixed Zweispänner Stairwell & Wet Cores (Am Weissenhof 14, 16, 18, 20)
  for (const cx of CORE_XS) {
    addSharpBox(skel, 0.22, FLOORS * FL_H, 4.6, cx - 1.65, BASE_Y + (FLOORS * FL_H) / 2, -3.2, mats.concreteDeck);
    addSharpBox(skel, 0.22, FLOORS * FL_H, 4.6, cx + 1.65, BASE_Y + (FLOORS * FL_H) / 2, -3.2, mats.concreteDeck);
    for (let f = 0; f < FLOORS; f++) {
      // Mid-story stair landings & crisp diagonal stair flights visible through North glass slots!
      addSharpBox(skel, 3.1, 0.16, 1.8, cx, BASE_Y + f * FL_H + 1.55, -4.4, mats.concreteDeck);
      addSharpBox(skel, 1.35, 0.10, 2.4, cx - 0.72, BASE_Y + f * FL_H + 0.85, -3.2, mats.stonePlinth);
    }
  }

  // =========================================================================
  // LAYER 3: ENVELOPE — CRISP WHITE LIME STUCCO INFILL SKIN & PARAPETS
  // =========================================================================
  const envGrp = layers.envelope;
  const spandrelH = 1.32;
  const nSegs: [number, number][] = [[-36, -28.6], [-25.4, -10.6], [-7.4, 7.4], [10.6, 25.4], [28.6, 36]];

  for (let f = 0; f < FLOORS; f++) {
    const fy = BASE_Y + f * FL_H;
    // Continuous South panoramic white stucco spandrel band (between corner loggias)
    addBeveledBox(envGrp, BLOCK_L - 12.0, spandrelH, 0.22, 0, fy + spandrelH / 2, 5.62, mats.whiteStucco, { radius: 0.01 });
    // North street white stucco spandrels framing the 4 vertical glass stairwells
    for (const [x0, x1] of nSegs) {
      addBeveledBox(envGrp, x1 - x0, spandrelH, 0.22, (x0 + x1) / 2, fy + spandrelH / 2, -5.62, mats.whiteStucco, { radius: 0.01 });
    }
  }
  // Crisp continuous roof parapet wall + metallic coping trim wrapping the 72 m slab
  addBeveledBox(envGrp, BLOCK_L + 0.12, 1.04, 0.24, 0, ROOF_Y + 0.52, 5.62, mats.whiteStucco, { radius: 0.01 });
  addBeveledBox(envGrp, BLOCK_L + 0.12, 1.04, 0.24, 0, ROOF_Y + 0.52, -5.62, mats.whiteStucco, { radius: 0.01 });
  addBeveledBox(envGrp, 0.24, 1.04, BLOCK_W, -36.0, ROOF_Y + 0.52, 0, mats.whiteStucco, { radius: 0.01 });
  addBeveledBox(envGrp, 0.24, 1.04, BLOCK_W, 36.0, ROOF_Y + 0.52, 0, mats.whiteStucco, { radius: 0.01 });
  // East & West crisp end walls
  addBeveledBox(envGrp, 0.26, FLOORS * FL_H, BLOCK_W - 2.6, -35.95, BASE_Y + (FLOORS * FL_H) / 2, -1.3, mats.whiteStucco, { radius: 0.012 });
  addBeveledBox(envGrp, 0.26, FLOORS * FL_H, BLOCK_W - 2.6, 35.95, BASE_Y + (FLOORS * FL_H) / 2, -1.3, mats.whiteStucco, { radius: 0.012 });

  // =========================================================================
  // LAYER 4: WINDOWS — CONTINUOUS 72 m HORIZONTAL RIBBON GLAZING & STAIR SLOTS
  // =========================================================================
  const winGrp = layers.windows;
  const winH = FL_H - spandrelH; // 1.83 m crisp horizontal ribbon glass

  for (let f = 0; f < FLOORS; f++) {
    const wy = BASE_Y + f * FL_H + spandrelH + winH / 2;
    addSharpBox(winGrp, BLOCK_L - 12.0, winH, 0.05, 0, wy, 5.52, mats.glass, false, false);
    addSharpBox(winGrp, BLOCK_L - 11.9, 0.08, 0.18, 0, BASE_Y + f * FL_H + spandrelH, 5.58, mats.steelFrame);
    addSharpBox(winGrp, BLOCK_L - 11.9, 0.075, 0.14, 0, BASE_Y + (f + 1) * FL_H - 0.04, 5.56, mats.steelFrame);

    for (const [x0, x1] of nSegs) {
      addSharpBox(winGrp, x1 - x0, winH, 0.05, (x0 + x1) / 2, wy, -5.52, mats.glass, false, false);
      addSharpBox(winGrp, x1 - x0, 0.07, 0.16, (x0 + x1) / 2, BASE_Y + f * FL_H + spandrelH, -5.58, mats.steelFrame);
    }
  }

  // Instanced Modular 2.0 m Vertical Dark-Steel Window Mullions across BOTH 72 m facades!
  const mGeo = new THREE.BoxGeometry(0.055, winH, 0.10);
  const mPts: [number, number, number][] = [];
  for (let f = 0; f < FLOORS; f++) {
    const wy = BASE_Y + f * FL_H + spandrelH + winH / 2;
    for (let x = -30; x <= 30; x += 2.0) mPts.push([x, wy, 5.56]);
    for (let x = -34; x <= 34; x += 2.0) {
      if (CORE_XS.some((cx) => Math.abs(x - cx) < 1.7)) continue;
      mPts.push([x, wy, -5.56]);
    }
  }
  const mInst = new THREE.InstancedMesh(mGeo, mats.steelFrame, mPts.length);
  mPts.forEach(([mx, my, mz], idx) => {
    dm.position.set(mx, my, mz);
    dm.updateMatrix();
    mInst.setMatrixAt(idx, dm.matrix);
  });
  mInst.instanceMatrix.needsUpdate = true;
  winGrp.add(mInst);

  // 4 Full-Height Recessed Vertical Glazed Stairwell Slots on Am Weissenhof North Street Facade!
  for (const cx of CORE_XS) {
    addSharpBox(winGrp, 3.1, FLOORS * FL_H - 0.3, 0.05, cx, BASE_Y + (FLOORS * FL_H) / 2, -5.42, mats.glass, false, false);
    addSharpBox(winGrp, 0.075, FLOORS * FL_H, 0.12, cx - 1.55, BASE_Y + (FLOORS * FL_H) / 2, -5.46, mats.steelFrame);
    addSharpBox(winGrp, 0.075, FLOORS * FL_H, 0.12, cx + 1.55, BASE_Y + (FLOORS * FL_H) / 2, -5.46, mats.steelFrame);
    addSharpBox(winGrp, 0.055, FLOORS * FL_H, 0.10, cx, BASE_Y + (FLOORS * FL_H) / 2, -5.46, mats.steelFrame);
    for (let y = BASE_Y + 1.6; y < ROOF_Y; y += 1.6) {
      addSharpBox(winGrp, 3.15, 0.05, 0.10, cx, y, -5.46, mats.steelFrame);
    }
  }

  // =========================================================================
  // LAYER 5: PARTITIONS — FLEXIBLE OPEN PLAN, MOVABLE WALLS & 1927 MR10 CHAIRS
  // =========================================================================
  const part = layers.partitions;
  for (let f = 0; f < FLOORS; f++) {
    const fy = BASE_Y + f * FL_H;
    const offsetShift = (f % 2) * 1.4 - 0.7;
    for (const px of [-31, -18, -1.5, 16, 31]) {
      addBeveledBox(part, 0.14, FL_H - 0.24, 6.4, px + offsetShift, fy + FL_H / 2, 1.4, mats.plywood, { radius: 0.008 });
    }
    for (const lx of [-22, -6, 10, 24]) {
      // Bauhaus cylindrical opal-glass pendant globe on a slim chrome stem rod
      addSharpBox(part, 0.025, 0.34, 0.025, lx, fy + FL_H - 0.30, 1.8, mats.chrome, false, false);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mats.glowMat);
      globe.position.set(lx, fy + FL_H - 0.52, 1.8);
      part.add(globe);
    }
  }

  // Showpiece Furnished 2nd-Floor Apartment (X ∈ [-16..-5]) where Mies debuted the tubular MR10 chairs!
  const demoY = BASE_Y + 1 * FL_H + 0.12;
  addBeveledBox(part, 2.25, 0.06, 1.08, -9.2, demoY + 0.76, 1.2, mats.plywood, { radius: 0.01 });
  for (const [lx, lz] of [[-10.2, 0.74], [-8.2, 0.74], [-10.2, 1.66], [-8.2, 1.66]] as const) {
    addSharpBox(part, 0.036, 0.72, 0.036, lx, demoY + 0.38, lz, mats.chrome);
  }
  addMR10Chair(part, -9.75, demoY, 0.32, 1, mats.chrome, mats.leatherDark);
  addMR10Chair(part, -8.65, demoY, 0.32, 1, mats.chrome, mats.leatherDark);
  addMR10Chair(part, -9.75, demoY, 2.08, -1, mats.chrome, mats.leatherDark);
  addMR10Chair(part, -8.65, demoY, 2.08, -1, mats.chrome, mats.leatherDark);

  const demoLight = new THREE.PointLight('#ffe0a4', 7.5, 18, 1.8);
  demoLight.position.set(-9.5, demoY + 2.35, 1.2);
  part.add(demoLight);
  flatLights.push(demoLight);

  // =========================================================================
  // LAYER 6: ROOFTOP — COMMUNAL TERRACE, LAUNDRY PAVILIONS & SHIP RAILINGS
  // =========================================================================
  const roof = layers.rooftop;
  const darkRecessMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#1b222a', roughness: 0.85, metalness: 0.08 }));
  for (const px of [-18.5, 18.5]) {
    addBeveledBox(roof, 14.5, 2.95, 5.4, px, ROOF_Y + 1.5, -2.4, mats.whiteStucco, { radius: 0.015 });
    // True recessed dark interior cavity + steel mullions behind translucent laundry ribbon glass!
    addSharpBox(roof, 11.2, 1.05, 0.04, px, ROOF_Y + 1.85, 0.29, darkRecessMat, false, false);
    addSharpBox(roof, 11.2, 1.05, 0.05, px, ROOF_Y + 1.85, 0.34, mats.glass, false, false);
    addSharpBox(roof, 11.3, 0.06, 0.12, px, ROOF_Y + 1.32, 0.34, mats.steelFrame);
    addSharpBox(roof, 11.3, 0.06, 0.12, px, ROOF_Y + 2.38, 0.34, mats.steelFrame);
    for (let mx = -5.6; mx <= 5.65; mx += 1.86) {
      addSharpBox(roof, 0.05, 1.06, 0.10, px + mx, ROOF_Y + 1.85, 0.34, mats.steelFrame);
    }
  }
  // Open steel-tube rooftop drying pergola connecting both pavilions
  for (let px = -10; px <= 10; px += 4.0) {
    addSharpBox(roof, 0.09, 2.65, 0.09, px, ROOF_Y + 1.32, -4.6, mats.steelFrame);
    addSharpBox(roof, 0.09, 0.09, 4.4, px, ROOF_Y + 2.62, -2.4, mats.steelFrame);
  }
  addSharpBox(roof, 20.5, 0.09, 0.09, 0, ROOF_Y + 2.62, -4.6, mats.steelFrame);
  addSharpBox(roof, 20.5, 0.09, 0.09, 0, ROOF_Y + 2.62, -0.2, mats.steelFrame);

  // Nautical chrome tubular rooftop safety rails WITH vertical chrome stanchions anchored into the parapet!
  for (const rz of [-5.62, 5.62]) {
    addSharpBox(roof, BLOCK_L - 0.4, 0.045, 0.045, 0, ROOF_Y + 1.30, rz, mats.chrome);
    for (let sx = -35.0; sx <= 35.1; sx += 3.5) {
      addSharpBox(roof, 0.036, 0.30, 0.036, sx, ROOF_Y + 1.15, rz, mats.chrome);
    }
  }
  // Wooden rooftop sun-terrace benches overlooking Stuttgart valley
  for (const bx of [-6.0, 0.0, 6.0]) {
    addBeveledBox(roof, 2.6, 0.42, 0.56, bx, ROOF_Y + 0.34, 3.2, mats.plywood, { radius: 0.01 });
  }

  // =========================================================================
  // LAYER 7: BALCONIES — RECESSED SOUTH CORNER LOGGIAS & NUMBERED PORTALS 14–20
  // =========================================================================
  const balc = layers.balconies;
  for (const side of [-1, 1]) {
    const lx = side * 32.9;
    for (let f = 0; f < FLOORS; f++) {
      const fy = BASE_Y + f * FL_H;
      addBeveledBox(balc, 5.8, 1.04, 0.16, lx, fy + 0.56, 5.62, mats.whiteStucco, { radius: 0.01 });
      addSharpBox(balc, 5.8, 0.04, 0.04, lx, fy + 1.18, 5.62, mats.chrome);
      for (const ox of [-2.4, 0, 2.4]) addSharpBox(balc, 0.03, 0.16, 0.03, lx + ox, fy + 1.10, 5.62, mats.chrome);
      addSharpBox(balc, 5.6, FL_H - 0.2, 0.05, lx, fy + FL_H / 2, 3.2, mats.glass, false, false);
    }
  }
  // 4 Sleek Cantilevered Street Entry Canopies, Glazed Steel Doors & Bauhaus House Numbers (14, 16, 18, 20)!
  const houseNums = ['14', '16', '18', '20'];
  CORE_XS.forEach((cx, idx) => {
    addBeveledBox(balc, 4.3, 0.18, 1.92, cx, BASE_Y + 2.86, -6.54, mats.whiteStucco, { radius: 0.01 });
    addBeveledBox(balc, 3.5, 0.42, 1.45, cx, 0.22, -6.42, mats.stonePlinth, { radius: 0.015 });
    addBeveledBox(balc, 3.5, 0.42, 0.92, cx, 0.64, -6.12, mats.stonePlinth, { radius: 0.015 });
    // Glazed double lobby door with chrome vertical push bars
    addSharpBox(balc, 1.75, 2.45, 0.08, cx, BASE_Y + 1.24, -5.56, mats.steelFrame);
    addSharpBox(balc, 1.54, 2.24, 0.09, cx, BASE_Y + 1.26, -5.56, mats.glass, false, false);
    addSharpBox(balc, 0.04, 0.72, 0.04, cx - 0.12, BASE_Y + 1.15, -5.66, mats.chrome);
    addSharpBox(balc, 0.04, 0.72, 0.04, cx + 0.12, BASE_Y + 1.15, -5.66, mats.chrome);
    // Crisp Bauhaus modernist address plaque beside each Am Weissenhof entrance!
    const numMat = createHouseNumberMat(pbr, houseNums[idx]);
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), numMat);
    plaque.rotation.y = Math.PI;
    plaque.position.set(cx - 1.95, BASE_Y + 1.85, -5.76);
    balc.add(plaque);
  });

  return { flatLights };
}

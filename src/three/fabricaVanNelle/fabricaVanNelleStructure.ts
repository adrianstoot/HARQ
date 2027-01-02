import * as THREE from 'three';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  COFFEE_H,
  COFFEE_X_MAX,
  FLOOR_H,
  MAIN_ZC,
  MAIN_Z_NORTH,
  MAIN_Z_SOUTH,
  TEA_H,
  TEA_X_MAX,
  TOBACCO_H,
  TOBACCO_X_MAX,
  TOBACCO_X_MIN,
} from './fabricaVanNelleConstants';

export interface VanNelleMaterials {
  whiteConcrete: THREE.MeshStandardMaterial;
  silverSteel: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  spandrelAlum: THREE.MeshStandardMaterial;
  curtainGlass: THREE.MeshPhysicalMaterial;
  bridgeGlass: THREE.MeshPhysicalMaterial;
  bitumenRoof: THREE.MeshStandardMaterial;
  terrazzoFloor: THREE.MeshStandardMaterial;
  dutchBrick: THREE.MeshStandardMaterial;
  steelTable: THREE.MeshStandardMaterial;
  vanNelleSign: THREE.MeshStandardMaterial;
}

export interface VanNelleArchResult {
  interiorLights: THREE.PointLight[];
}

/**
 * Helper to build one elevated Glazed Aerial Conveyor Bridge Tube connecting the Main Production Slab
 * straight across Fabrieksstraat into the Dispatch & Packing Hall!
 */
function buildAerialBridge(
  parent: THREE.Object3D,
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  mats: VanNelleMaterials,
) {
  const dir = p1.clone().sub(p0);
  const len = dir.length();
  const mid = p0.clone().add(p1).multiplyScalar(0.5);

  const g = new THREE.Group();
  g.position.copy(mid);
  g.lookAt(p1);

  // Structural steel floor & roof truss deck + translucent glass side walls + exterior silver steel ring frames!
  addBeveledBox(g, 3.4, 0.34, len, 0, -1.55, 0, mats.silverSteel, { radius: 0.02 });
  addBeveledBox(g, 3.4, 0.28, len, 0, 1.55, 0, mats.silverSteel, { radius: 0.02 });
  addSharpBox(g, 0.08, 2.85, len, -1.64, 0, 0, mats.bridgeGlass, false, false);
  addSharpBox(g, 0.08, 2.85, len, 1.64, 0, 0, mats.bridgeGlass, false, false);
  // Rhythmic structural silver-steel portal rings & diagonal truss chords wrapping the flying glass bridge!
  const rings = Math.max(4, Math.round(len / 3.2));
  for (let i = 0; i <= rings; i++) {
    const rz = -len / 2 + (i / rings) * len;
    addSharpBox(g, 3.55, 0.12, 0.14, 0, 1.62, rz, mats.darkSteel, false, false);
    addSharpBox(g, 3.55, 0.12, 0.14, 0, -1.62, rz, mats.darkSteel, false, false);
    addSharpBox(g, 0.14, 3.25, 0.14, -1.70, 0, rz, mats.darkSteel, false, false);
    addSharpBox(g, 0.14, 3.25, 0.14, 1.70, 0, rz, mats.darkSteel, false, false);
  }
  parent.add(g);
}

/**
 * Builds Layers 2–5 of Brinkman, Van der Vlugt & Mart Stam's Van Nelle Factory (1925–1931 · UNESCO):
 *  - Layer 2: Recessed Octagonal Reinforced-Concrete Mushroom Columns (`InstancedMesh`!) & Cantilevered Floor Slabs
 *  - Layer 3: Seamless 232 m Silver-Steel & Glass Curtain Wall across the 3 Stepped Factories (Tobacco 8f, Coffee 6f, Tea 4f)
 *             + Iconic 360° Circular Panoramic Rooftop Tearoom (*Theekoepel*) + Diagonal Rooftop Sawtooth Skylights
 *  - Layer 4: 3 Legendary Diagonal & Perpendicular Glazed Aerial Conveyor Bridges + Dispatch Packing Hall
 *  - Layer 5: Sweeping Curved Administration Office Wing with `VAN NELLE` Signage + Boiler House & 54 m Smokestack Chimney!
 */
export function buildFabricaVanNelleArchitecture(
  layers: Record<string, THREE.Group>,
  mats: VanNelleMaterials,
): VanNelleArchResult {
  const interiorLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: RECESSED OCTAGONAL CONCRETE MUSHROOM COLUMNS & CANTILEVERED SLABS!
  // =========================================================================
  const frame = layers.mushroomFrame;

  // Beamless cantilevered floor slabs stepping gracefully down: 8 stories (Tobacco), 6 (Coffee), 4 (Tea)!
  for (let fl = 0; fl <= 8; fl++) {
    const sy = fl * FLOOR_H;
    const xMax = fl <= 4 ? TEA_X_MAX : fl <= 6 ? COFFEE_X_MAX : TOBACCO_X_MAX;
    const len = xMax - TOBACCO_X_MIN;
    const cx = (TOBACCO_X_MIN + xMax) * 0.5;
    addSharpBox(frame, len - 0.2, 0.30, 19.6, cx, sy + 0.15, MAIN_ZC, mats.terrazzoFloor, true, true);
  }

  // Ultra-fast Instanced Octagonal Recessed Mushroom Columns (`3` longitudinal rows inset 2.4 m from glass!)
  const shaftGeo = new THREE.CylinderGeometry(0.32, 0.36, FLOOR_H - 0.85, 8);
  const capGeo = new THREE.CylinderGeometry(1.18, 0.34, 0.68, 8);
  const colPositions: [number, number, number][] = [];
  for (let fl = 0; fl < 8; fl++) {
    const xEnd = fl < 4 ? TEA_X_MAX - 3.0 : fl < 6 ? COFFEE_X_MAX - 3.0 : TOBACCO_X_MAX - 3.0;
    for (let cx = TOBACCO_X_MIN + 4.0; cx <= xEnd; cx += 6.4) {
      for (const cz of [MAIN_Z_NORTH + 2.6, MAIN_ZC, MAIN_Z_SOUTH - 2.6]) {
        colPositions.push([cx, fl * FLOOR_H, cz]);
      }
    }
  }
  const shaftInst = new THREE.InstancedMesh(shaftGeo, mats.whiteConcrete, colPositions.length);
  const capInst = new THREE.InstancedMesh(capGeo, mats.whiteConcrete, colPositions.length);
  shaftInst.castShadow = true;
  shaftInst.receiveShadow = true;
  capInst.receiveShadow = true;
  const dm = new THREE.Object3D();
  colPositions.forEach(([x, y, z], i) => {
    dm.position.set(x, y + (FLOOR_H - 0.85) / 2 + 0.25, z);
    dm.rotation.set(0, 0, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    shaftInst.setMatrixAt(i, dm.matrix);

    dm.position.set(x, y + FLOOR_H - 0.36, z);
    dm.updateMatrix();
    capInst.setMatrixAt(i, dm.matrix);
  });
  shaftInst.instanceMatrix.needsUpdate = true;
  capInst.instanceMatrix.needsUpdate = true;
  frame.add(shaftInst);
  frame.add(capInst);

  // Stainless steel production sorting tables centered strictly in the OPEN south aisle (`Z = 13.7`, clear of columns at Z=10.0 & Z=17.4!)
  const f4Y = 3 * FLOOR_H + 0.30; // 13.20 m
  for (let i = 0; i < 6; i++) {
    const tx = -42.0 + i * 9.6;
    addBeveledBox(frame, 4.2, 0.08, 1.55, tx, f4Y + 0.88, 13.7, mats.steelTable, { radius: 0.01 });
    for (const lx of [-1.85, 1.85]) {
      for (const lz of [-0.65, 0.65]) {
        addSharpBox(frame, 0.06, 0.86, 0.06, tx + lx, f4Y + 0.43, 13.7 + lz, mats.darkSteel);
      }
    }
  }

  // =========================================================================
  // LAYER 3: 232 m SEAMLESS CURTAIN WALL, ROOFTOP ROTONDA TEAROOM & SAWTOOTH SKYLIGHTS!
  // =========================================================================
  const cw = layers.curtainWall;

  // Build alternating horizontal silver-aluminum spandrel bands & crystal-clear continuous ribbon glass across all 3 stepped blocks!
  const addSteppedCurtainBlock = (x0: number, x1: number, stories: number) => {
    const len = x1 - x0;
    const cx = (x0 + x1) * 0.5;
    const totalH = stories * FLOOR_H;
    // Continuous outer crystal glass wrap on North (`Z = 0.0`) & South (`Z = +20.0`) facades!
    for (const fz of [MAIN_Z_NORTH, MAIN_Z_SOUTH] as const) {
      addSharpBox(cw, len, totalH, 0.06, cx, totalH / 2, fz, mats.curtainGlass, false, false);
      // Horizontal silver-painted steel spandrel ribbons wrapping smoothly past the recessed columns!
      for (let fl = 0; fl <= stories; fl++) {
        const sy = fl * FLOOR_H;
        const bh = fl === stories ? 1.15 : 1.05;
        addSharpBox(cw, len + 0.12, bh, 0.18, cx, sy + (fl === stories ? 0.45 : 0.35), fz, mats.spandrelAlum, true, true);
      }
      // Fine rhythmic silver-steel vertical window mullions (`3.2 m` spacing)
      const cols = Math.round(len / 3.2);
      for (let c = 0; c <= cols; c++) {
        const mx = x0 + (c / cols) * len;
        addSharpBox(cw, 0.07, totalH, 0.14, mx, totalH / 2, fz, mats.silverSteel, false, false);
      }
    }
    // Roof membrane + parapet
    addSharpBox(cw, len - 0.3, 0.14, 19.6, cx, totalH + 0.25, MAIN_ZC, mats.bitumenRoof, false, true);
  };

  addSteppedCurtainBlock(TOBACCO_X_MIN, TOBACCO_X_MAX, 8);
  addSteppedCurtainBlock(TOBACCO_X_MAX, COFFEE_X_MAX, 6);
  addSteppedCurtainBlock(COFFEE_X_MAX, TEA_X_MAX, 4);

  // Glazed West End Wall (`X = -76.0`, Tobacco) & East End Wall (`X = +156.0`, Tea) + stepped gable steps!
  addSharpBox(cw, 0.10, TOBACCO_H, 20.0, TOBACCO_X_MIN, TOBACCO_H / 2, MAIN_ZC, mats.curtainGlass, false, false);
  for (let fl = 0; fl <= 8; fl++) addSharpBox(cw, 0.20, 1.05, 20.1, TOBACCO_X_MIN, fl * FLOOR_H + 0.35, MAIN_ZC, mats.spandrelAlum);
  addSharpBox(cw, 0.10, TEA_H, 20.0, TEA_X_MAX, TEA_H / 2, MAIN_ZC, mats.curtainGlass, false, false);
  for (let fl = 0; fl <= 4; fl++) addSharpBox(cw, 0.20, 1.05, 20.1, TEA_X_MAX, fl * FLOOR_H + 0.35, MAIN_ZC, mats.spandrelAlum);
  // Step closure walls between 8→6 stories (`X = +20`) & 6→4 stories (`X = +90`)
  addBeveledBox(cw, 0.45, TOBACCO_H - COFFEE_H, 20.0, TOBACCO_X_MAX, COFFEE_H + (TOBACCO_H - COFFEE_H) / 2, MAIN_ZC, mats.whiteConcrete, { radius: 0.02 });
  addBeveledBox(cw, 0.45, COFFEE_H - TEA_H, 20.0, COFFEE_X_MAX, TEA_H + (COFFEE_H - TEA_H) / 2, MAIN_ZC, mats.whiteConcrete, { radius: 0.02 });

  // Iconic Diagonal Roof Sawtooth Skylight Ridges atop the 6-Story Coffee Factory (`X ∈ [+24, +86]`, EXACT match to `vannelle_grid.png`!)
  for (let sx = 28.0; sx <= 84.0; sx += 7.0) {
    const sk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 16.5), mats.curtainGlass);
    sk.position.set(sx, COFFEE_H + 1.15, MAIN_ZC);
    sk.rotation.y = 0.42;
    cw.add(sk);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 16.7), mats.silverSteel);
    cap.position.set(sx, COFFEE_H + 2.30, MAIN_ZC);
    cap.rotation.y = 0.42;
    cw.add(cap);
  }

  // THE LEGENDARY 360° CIRCULAR ROOFTOP PANORAMIC TEAROOM (*THEEKOEPEL*, `X = -68.0, Z = +10.0, Y = 34.4..41.6 m`)!
  const rot = new THREE.Group();
  rot.position.set(-68.0, TOBACCO_H + 0.3, MAIN_ZC);
  // Concrete drum pedestal + projecting circular observation terrace deck!
  const drumBase = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 1.35, 32), mats.whiteConcrete);
  drumBase.position.y = 0.68;
  drumBase.castShadow = true;
  rot.add(drumBase);
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 9.2, 0.32, 36), mats.whiteConcrete);
  deck.position.y = 1.50;
  deck.castShadow = true;
  rot.add(deck);
  // Outer panoramic circular steel handrail ring + mid-rail + 24 vertical stanchions grounded solidly into the terrace deck!
  const railRing = new THREE.Mesh(new THREE.TorusGeometry(9.0, 0.065, 8, 36), mats.darkSteel);
  railRing.rotation.x = Math.PI / 2;
  railRing.position.y = 2.60;
  rot.add(railRing);
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(9.0, 0.04, 8, 36), mats.darkSteel);
  midRing.rotation.x = Math.PI / 2;
  midRing.position.y = 2.08;
  rot.add(midRing);
  for (let s = 0; s < 24; s++) {
    const a = (s / 24) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.05, 6), mats.darkSteel);
    post.position.set(Math.cos(a) * 9.0, 2.08, Math.sin(a) * 9.0);
    rot.add(post);
  }
  // 360° Transparent Glass Drum + slender vertical silver mullions!
  const glassDrum = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 6.8, 4.4, 32, 1, true), mats.curtainGlass);
  glassDrum.position.y = 3.85;
  rot.add(glassDrum);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const mul = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.4, 0.12), mats.silverSteel);
    mul.position.set(Math.cos(a) * 6.82, 3.85, Math.sin(a) * 6.82);
    mul.rotation.y = -a;
    rot.add(mul);
  }
  // Iconic cantilevered circular concrete saucer roof disc hovering atop the glass drum!
  const roofDisc = new THREE.Mesh(new THREE.CylinderGeometry(8.9, 8.6, 0.48, 36), mats.whiteConcrete);
  roofDisc.position.y = 6.25;
  roofDisc.castShadow = true;
  rot.add(roofDisc);
  // Adjacent curved glazed stair & elevator headhouse tower hugging the East edge of the Rotonda
  addBeveledBox(rot, 4.2, 5.8, 4.8, 7.6, 2.9, 2.4, mats.whiteConcrete, { radius: 0.04 });
  cw.add(rot);

  // =========================================================================
  // LAYER 4: 3 ELEVATED DIAGONAL GLAZED AERIAL BRIDGES & DISPATCH PACKING HALL!
  // =========================================================================
  const bd = layers.bridgesDispatch;

  // 1) THE WORLD-FAMOUS LONG DIAGONAL AERIAL CONVEYOR BRIDGE (`X = -10, Y = 22.8, Z = +20` -> `X = +36, Y = 11.4, Z = +49`!)
  buildAerialBridge(
    bd,
    new THREE.Vector3(-10.0, 22.8, MAIN_Z_SOUTH - 0.5),
    new THREE.Vector3(36.0, 11.4, 49.5),
    mats,
  );
  // 2) Twin Parallel Elevated Conveyor Bridges from Coffee Factory into Dispatch Hall (`X = +48` & `X = +70`)!
  buildAerialBridge(
    bd,
    new THREE.Vector3(48.0, 13.8, MAIN_Z_SOUTH - 0.5),
    new THREE.Vector3(48.0, 11.4, 49.5),
    mats,
  );
  buildAerialBridge(
    bd,
    new THREE.Vector3(70.0, 13.8, MAIN_Z_SOUTH - 0.5),
    new THREE.Vector3(70.0, 11.4, 49.5),
    mats,
  );

  // 3) DISPATCH & PACKING HALL (*EXPEDITIEGEBOUW*, `X ∈ [+22, +78], Z ∈ [+49, +77.5], H = 13.8 m`)!
  const dW = 56.0;
  const dD = 28.5;
  const dCx = 50.0;
  const dCz = 63.25;
  addBeveledBox(bd, dW, 13.8, dD, dCx, 6.9, dCz, mats.whiteConcrete, { radius: 0.03 });
  addSharpBox(bd, dW - 0.4, 0.14, dD - 0.4, dCx, 13.85, dCz, mats.bitumenRoof, false, true);
  // Continuous modernist horizontal steel-framed ribbon windows (dark recessed interior backing + reflective glass + mullions!)
  for (const wy of [4.2, 8.4, 11.8] as const) {
    addSharpBox(bd, dW - 1.6, 2.25, 0.14, dCx, wy, 49.0 - 0.03, mats.darkSteel, false, false);
    addSharpBox(bd, dW - 1.8, 2.05, 0.18, dCx, wy, 49.0 - 0.06, mats.curtainGlass, false, false);
    addSharpBox(bd, dW - 1.6, 2.25, 0.14, dCx, wy, 77.5 + 0.03, mats.darkSteel, false, false);
    addSharpBox(bd, dW - 1.8, 2.05, 0.18, dCx, wy, 77.5 + 0.06, mats.curtainGlass, false, false);
    for (let mx = 24.0; mx <= 76.0; mx += 4.0) {
      addSharpBox(bd, 0.09, 2.28, 0.24, mx, wy, 49.0 - 0.06, mats.darkSteel, false, false);
      addSharpBox(bd, 0.09, 2.28, 0.24, mx, wy, 77.5 + 0.06, mats.darkSteel, false, false);
    }
  }

  // =========================================================================
  // LAYER 5: CURVED ADMINISTRATION OFFICE WING, BOILER HOUSE & 54 m CHIMNEY!
  // =========================================================================
  const off = layers.curvedOffice;

  // 1) Straight Northern Administration Bar (`X ∈ [-104, -86], Z ∈ [-35, +14], H = 12.8 m`) with `VAN NELLE` bold roof lettering!
  addBeveledBox(off, 18.0, 12.8, 49.0, -95.0, 6.4, -10.5, mats.whiteConcrete, { radius: 0.03 });
  addSharpBox(off, 17.4, 0.14, 48.4, -95.0, 12.85, -10.5, mats.bitumenRoof, false, true);
  // Iconic bold rooftop/parapet `VAN NELLE` signage visible from aerial & street!
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(34.0, 6.2), mats.vanNelleSign);
  signMesh.rotation.x = -Math.PI / 2;
  signMesh.rotation.z = -Math.PI / 2;
  signMesh.position.set(-99.5, 13.02, -12.0);
  off.add(signMesh);
  // Continuous crisp ribbon windows on both East & West facades of the straight office bar (dark steel interior backing + glass!)
  for (const wy of [2.6, 6.4, 10.2] as const) {
    for (const fx of [-104.04, -85.96] as const) {
      const sign = fx < -95 ? -1 : 1;
      addSharpBox(off, 0.14, 2.15, 46.5, fx, wy, -10.5, mats.darkSteel, false, false);
      addSharpBox(off, 0.12, 1.95, 46.2, fx + sign * 0.06, wy, -10.5, mats.curtainGlass, false, false);
      for (let mz = -32.0; mz <= 12.0; mz += 4.0) {
        addSharpBox(off, 0.24, 2.2, 0.09, fx + sign * 0.04, wy, mz, mats.darkSteel, false, false);
      }
    }
  }

  // 2) SWEEPING CURVED CRESCENT OFFICE ARC (`X = -136..-95, Z = +14..+38`, crisp high-contrast ribbon windows!)
  const arcSegs = 9;
  const arcCx = -95.0;
  const arcCz = 68.0;
  const arcR = 54.0;
  for (let i = 0; i < arcSegs; i++) {
    const a0 = -Math.PI * 0.50 - (i / arcSegs) * 0.86;
    const a1 = -Math.PI * 0.50 - ((i + 1) / arcSegs) * 0.86;
    const am = (a0 + a1) * 0.5;
    const segLen = arcR * Math.abs(a1 - a0) + 0.6;
    const sx = arcCx + Math.cos(am) * arcR;
    const sz = arcCz + Math.sin(am) * arcR;
    const seg = new THREE.Group();
    seg.position.set(sx, 0, sz);
    seg.rotation.y = -am + Math.PI / 2;
    addBeveledBox(seg, segLen, 12.6, 13.5, 0, 6.3, 0, mats.whiteConcrete, { radius: 0.02 });
    addSharpBox(seg, segLen - 0.1, 0.14, 13.0, 0, 12.65, 0, mats.bitumenRoof, false, true);
    for (const wy of [2.6, 6.4, 10.2] as const) {
      for (const fz of [-6.78, 6.78] as const) {
        const sgn = fz > 0 ? 1 : -1;
        addSharpBox(seg, segLen + 0.06, 2.15, 0.14, 0, wy, fz, mats.darkSteel, false, false);
        addSharpBox(seg, segLen + 0.02, 1.92, 0.12, 0, wy, fz + sgn * 0.06, mats.curtainGlass, false, false);
        for (let mx = -segLen / 2 + 1.5; mx <= segLen / 2 - 1.2; mx += 2.6) {
          addSharpBox(seg, 0.09, 2.2, 0.24, mx, wy, fz + sgn * 0.04, mats.darkSteel, false, false);
        }
      }
    }
    off.add(seg);
  }
  // Elevated glazed pedestrian office link bridge anchored solidly inside BOTH the Straight Admin Wing (`X = -88`) AND the Tobacco Factory (`X = -75`)!
  buildAerialBridge(
    off,
    new THREE.Vector3(-88.0, 9.8, 11.5),
    new THREE.Vector3(TOBACCO_X_MIN + 1.0, 9.8, 11.5),
    mats,
  );

  // 3) BOILER HOUSE (with authentic tall vertical industrial windows!) & MONUMENTAL 54 m SMOKESTACK CHIMNEY (`X ∈ [-30, +8], Z ∈ [+48, +76]`)!
  addBeveledBox(off, 38.0, 11.4, 28.0, -11.0, 5.7, 62.0, mats.dutchBrick, { radius: 0.03 });
  addSharpBox(off, 37.4, 0.14, 27.4, -11.0, 11.45, 62.0, mats.bitumenRoof, false, true);
  for (let bx = -25.0; bx <= 3.5; bx += 5.6) {
    addSharpBox(off, 3.2, 6.4, 0.16, bx, 6.2, 47.96, mats.darkSteel, false, false);
    addSharpBox(off, 2.8, 6.0, 0.18, bx, 6.2, 47.92, mats.curtainGlass, false, false);
    addSharpBox(off, 3.2, 6.4, 0.16, bx, 6.2, 76.04, mats.darkSteel, false, false);
    addSharpBox(off, 2.8, 6.0, 0.18, bx, 6.2, 76.08, mats.curtainGlass, false, false);
  }
  // Tall tapered industrial smokestack chimney anchoring the Van Nelle silhouette from Rotterdam!
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 2.15, 54.0, 20), mats.dutchBrick);
  chimney.position.set(-28.0, 27.0, 50.0);
  chimney.castShadow = true;
  chimney.receiveShadow = true;
  off.add(chimney);
  const chimCap = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.20, 1.1, 20), mats.whiteConcrete);
  chimCap.position.set(-28.0, 54.2, 50.0);
  off.add(chimCap);

  // Luminous interior daylight illumination down the 4th-floor Mushroom-Column Hall (Point `05`)!
  for (const lx of [-58, -32, -6, 16]) {
    const pl = new THREE.PointLight('#fff6e6', 18.0, 36, 1.4);
    pl.position.set(lx, f4Y + 3.2, MAIN_ZC);
    frame.add(pl);
    interiorLights.push(pl);
  }

  return { interiorLights };
}

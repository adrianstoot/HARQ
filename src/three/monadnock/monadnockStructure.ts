import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { BASE_H, CROWN_Y, MON_H, MON_L, MON_W } from './monadnockConstants';

export interface MonadnockMaterials {
  brickDark: THREE.MeshStandardMaterial;
  granitePlinth: THREE.MeshStandardMaterial;
  castIron: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  mahogany: THREE.MeshStandardMaterial;
  mosaicFloor: THREE.MeshStandardMaterial;
  plasterCeiling: THREE.MeshStandardMaterial;
  chicagoGlass: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  roofTar: THREE.MeshStandardMaterial;
}

export interface MonadnockArchResult {
  interiorLights: THREE.PointLight[];
}

/**
 * Builds Layers 2–7 of Burnham & Root's Monadnock Building (Chicago Loop, 1889–1893):
 *  - Battered 6-foot (1.83 m) thick load-bearing purple-brown brick base & deeply splayed portals
 *  - Internal cast/wrought-iron column skeleton, floor plates & diagonal wind-bracing X-frames
 *  - 16-story dark purple-brown pressed brick masonry monolith with sculptural chamfered corners
 *  - 10 continuous vertical projecting trapezoidal oriel bay windows on BOTH Dearborn (-Z) & Federal (+Z) faces
 *  - Sculptural outward-flaring Egyptian cavetto brick parapet crown (+65.5 m) & rooftop penthouses
 *  - 120 m Monadnock Ground-Floor Arcade Lobby in marble mosaic, glossy mahogany & open cast-iron staircases
 */
export function buildMonadnockArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: MonadnockMaterials,
): MonadnockArchResult {
  const interiorLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: BATTERED LOAD-BEARING BRICK BASE (Y ∈ [0, 8.8 m], 1.83 m WALLS!)
  // =========================================================================
  const base = layers.batteredBase;
  // Dark Lake Superior granite street water-table plinth (stepped around full 121 × 20.4 m block)
  addBeveledBox(base, MON_L + 1.4, 1.35, MON_W + 1.4, 0, 0.675, 0, mats.granitePlinth, { radius: 0.02 });
  // Sculptural inward-battering stepped masonry base courses (dramatically tapering 1.1 m inward as it climbs!)
  const batterSteps = [
    { y0: 1.35, h: 2.55, extra: 1.10 },
    { y0: 3.90, h: 2.45, extra: 0.72 },
    { y0: 6.35, h: 2.45, extra: 0.36 },
  ];
  for (const st of batterSteps) {
    // North (-Z Dearborn) & South (+Z Federal) massive 1.83 m thick battered masonry flanks
    addBeveledBox(base, MON_L + st.extra, st.h, 6.2 + st.extra * 0.5, 0, st.y0 + st.h / 2, -(MON_W / 2 - 3.1), mats.brickDark, { radius: 0.02 });
    addBeveledBox(base, MON_L + st.extra, st.h, 6.2 + st.extra * 0.5, 0, st.y0 + st.h / 2, MON_W / 2 - 3.1, mats.brickDark, { radius: 0.02 });
  }
  // Upper portal lintels bridging the central X-axis Monadnock Arcade entrances on Jackson Blvd (-X) & Van Buren St (+X)!
  for (const endX of [-MON_L / 2 + 1.1, MON_L / 2 - 1.1]) {
    addBeveledBox(base, 2.2, 4.3, 8.2, endX, 6.65, 0, mats.brickDark, { radius: 0.02 });
    // Deeply splayed 1.83 m granite-and-iron entrance portal frame showcasing wall thickness!
    addBeveledBox(base, 2.35, 0.42, 7.6, endX, 4.48, 0, mats.granitePlinth, { radius: 0.015 });
    addSharpBox(base, 0.14, 4.2, 6.8, endX, 2.35, 0, mats.clearGlass, false, false);
    for (const pz of [-2.2, 0.0, 2.2]) {
      addSharpBox(base, 0.24, 4.2, 0.16, endX, 2.35, pz, mats.castIron);
    }
  }
  // Deeply recessed ground-floor shopfront & mezzanine arcade openings along Dearborn St (-Z) & Federal St (+Z)
  for (let i = 0; i < 10; i++) {
    const bx = -51.5 + i * 11.45;
    for (const side of [-1, 1] as const) {
      const bz = side * (MON_W / 2 + 0.36);
      addSharpBox(base, 7.4, 3.6, 0.46, bx, 3.25, bz, mats.chicagoGlass, false, false);
      addSharpBox(base, 7.6, 0.18, 0.56, bx, 5.10, bz, mats.castIron);
      addSharpBox(base, 7.4, 2.2, 0.42, bx, 6.75, bz - side * 0.22, mats.chicagoGlass, false, false);
      for (const mx of [-2.4, 0.0, 2.4]) {
        addSharpBox(base, 0.12, 3.6, 0.52, bx + mx, 3.25, bz, mats.castIron);
      }
    }
  }

  // =========================================================================
  // LAYER 3: INTERNAL CAST/WROUGHT-IRON SKELETON & DIAGONAL WIND BRACING
  // =========================================================================
  const skel = layers.ironSkeleton;
  for (let f = 1; f <= 15; f++) {
    addSharpBox(skel, MON_L - 3.6, 0.26, MON_W - 3.6, 0, 4.6 + f * 3.66, 0, mats.plasterCeiling, false, false);
  }
  for (let cx = -54; cx <= 54.5; cx += 12.0) {
    for (const cz of [-6.4, 0.0, 6.4]) {
      addSharpBox(skel, 0.42, MON_H - 4.0, 0.42, cx, MON_H / 2 + 1.0, cz, mats.castIron, false, false);
    }
    // Diagonal wrought-iron portal wind-bracing X-bars every 3 bays!
    if (Math.abs(cx) < 45) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.24, 14.0, 0.24), mats.castIron);
      brace.position.set(cx, 26.0, 0);
      brace.rotation.x = 0.58;
      skel.add(brace);
    }
  }

  // =========================================================================
  // LAYER 4: 16-STORY DARK PURPLE-BROWN PRESSED BRICK SHAFT & CHAMFERED CORNERS
  // =========================================================================
  const shaft = layers.masonryShaft;
  const shaftH = CROWN_Y - BASE_H; // 50.7 m (stories 3–15!)
  // Sculptural octagonal-chamfered brick slab via ExtrudeGeometry (Root's signature chamfered shaft corners!)
  const ch = 1.45; // Crisp 1.45 m corner chamfer along the 14-story shaft!
  const hw = MON_L / 2;
  const hd = MON_W / 2;
  const shaftShape = new THREE.Shape();
  shaftShape.moveTo(-hw + ch, -hd);
  shaftShape.lineTo(hw - ch, -hd);
  shaftShape.lineTo(hw, -hd + ch);
  shaftShape.lineTo(hw, hd - ch);
  shaftShape.lineTo(hw - ch, hd);
  shaftShape.lineTo(-hw + ch, hd);
  shaftShape.lineTo(-hw, hd - ch);
  shaftShape.lineTo(-hw, -hd + ch);
  shaftShape.closePath();

  const shaftGeo = new THREE.ExtrudeGeometry(shaftShape, { depth: shaftH, bevelEnabled: false });
  shaftGeo.rotateX(-Math.PI / 2);
  // Crisp world-space brick UV mapping so brick courses stay uniform & razor-sharp across every face & chamfer!
  const pos = shaftGeo.attributes.position;
  const norm = shaftGeo.attributes.normal;
  const uv = shaftGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const horiz = Math.abs(norm.getX(i)) > Math.abs(norm.getZ(i)) ? pos.getZ(i) : pos.getX(i);
    uv.setXY(i, horiz / 8.5, pos.getY(i) / 6.5);
  }
  const shaftMesh = new THREE.Mesh(shaftGeo, mats.brickDark);
  shaftMesh.position.y = BASE_H;
  shaftMesh.castShadow = true;
  shaftMesh.receiveShadow = true;
  shaft.add(shaftMesh);

  // Subtle vertical brick relief seam marking the historic 1891 Burnham & Root / 1893 Holabird & Roche join at X = +0.5!
  addSharpBox(shaft, 0.36, shaftH, MON_W + 0.16, 0.5, BASE_H + shaftH / 2, 0, mats.granitePlinth);

  // Recessed flat Chicago office windows punched between the projecting oriel bays (stories 3–15!)
  const winGeoFlat = new THREE.BoxGeometry(2.15, 2.35, 0.18);
  const winGeoEnd = new THREE.BoxGeometry(0.18, 2.35, 2.15);
  const flatMatrices: THREE.Matrix4[] = [];
  const endMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  for (let fl = 0; fl < 13; fl++) {
    const wy = BASE_H + 1.85 + fl * 3.85;
    // Recessed wall windows between the 10 projecting bays along Dearborn (-Z) & Federal (+Z)
    for (let i = 0; i < 9; i++) {
      const wx = -45.78 + i * 11.45;
      for (const side of [-1, 1] as const) {
        dummy.position.set(wx, wy, side * (hd + 0.02));
        dummy.updateMatrix();
        flatMatrices.push(dummy.matrix.clone());
      }
    }
    // End elevation recessed windows on Jackson Blvd (-X) & Van Buren St (+X)
    for (const wz of [-6.4, 0.0, 6.4]) {
      for (const endSide of [-1, 1] as const) {
        dummy.position.set(endSide * (hw + 0.02), wy, wz);
        dummy.updateMatrix();
        endMatrices.push(dummy.matrix.clone());
      }
    }
  }
  const flatInst = new THREE.InstancedMesh(winGeoFlat, mats.chicagoGlass, flatMatrices.length);
  flatMatrices.forEach((m, idx) => flatInst.setMatrixAt(idx, m));
  shaft.add(flatInst);
  const endInst = new THREE.InstancedMesh(winGeoEnd, mats.chicagoGlass, endMatrices.length);
  endMatrices.forEach((m, idx) => endInst.setMatrixAt(idx, m));
  shaft.add(endInst);

  // =========================================================================
  // LAYER 5: RHYTHMIC PROJECTING VERTICAL ORIEL BAY WINDOWS (SIGNATURE ROOT!)
  //   10 continuous 14-story trapezoidal projecting bays along BOTH Dearborn (-Z) & Federal (+Z)
  //   + Twin projecting oriel bays on Jackson Blvd (-X) & Van Buren St (+X)!
  // =========================================================================
  const bays = layers.bayWindows;
  const bayH = CROWN_Y - BASE_H - 0.6;
  const bayY0 = BASE_H + 0.3;

  // Extruded trapezoidal bay-window masonry + glazed pier profile (1.35 m deep projection!)
  const makeBayMesh = (w: number, proj: number, h: number, mat: THREE.Material) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(-w * 0.34, proj);
    s.lineTo(w * 0.34, proj);
    s.lineTo(w / 2, 0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return new THREE.Mesh(g, mat);
  };

  // Build 10 rhythmic undulating bay columns on Dearborn (-Z) & 10 on Federal (+Z)!
  for (let i = 0; i < 10; i++) {
    const bx = -51.5 + i * 11.45;
    for (const side of [-1, 1] as const) {
      // Sculptural corbeled brick base bracket launching the bay cleanly out of the wall
      const bayShell = makeBayMesh(4.8, 1.35, bayH, mats.brickDark);
      bayShell.position.set(bx, bayY0, side * hd);
      if (side === -1) bayShell.rotation.y = Math.PI;
      bayShell.castShadow = true;
      bayShell.receiveShadow = true;
      bays.add(bayShell);

      // Continuous recessed dark-iron & Chicago-window vertical glazing strips across the 13 bay stories!
      for (let fl = 0; fl < 13; fl++) {
        const wy = BASE_H + 1.85 + fl * 3.85;
        addSharpBox(bays, 2.85, 2.35, 0.16, bx, wy, side * (hd + 1.36), mats.chicagoGlass, false, false);
        addSharpBox(bays, 0.10, 2.38, 0.22, bx - 0.85, wy, side * (hd + 1.38), mats.castIron);
        addSharpBox(bays, 0.10, 2.38, 0.22, bx + 0.85, wy, side * (hd + 1.38), mats.castIron);
      }
    }
  }
  // Twin dramatic vertical oriel bays anchoring the Jackson Blvd (-X) & Van Buren St (+X) ends!
  for (const endSide of [-1, 1] as const) {
    for (const bz of [-3.4, 3.4]) {
      const endBay = makeBayMesh(4.4, 1.25, bayH, mats.brickDark);
      endBay.position.set(endSide * hw, bayY0, bz);
      endBay.rotation.y = endSide === 1 ? Math.PI / 2 : -Math.PI / 2;
      endBay.castShadow = true;
      endBay.receiveShadow = true;
      bays.add(endBay);
      for (let fl = 0; fl < 13; fl++) {
        const wy = BASE_H + 1.85 + fl * 3.85;
        addSharpBox(bays, 0.16, 2.35, 2.55, endSide * (hw + 1.26), wy, bz, mats.chicagoGlass, false, false);
      }
    }
  }

  // =========================================================================
  // LAYER 6: OUTWARD-FLARING EGYPTIAN CAVETTO PARAPET CROWN (+59.5 .. +65.5 m)
  // =========================================================================
  const crown = layers.cavettoCrown;
  // 16th-story attic band + multi-tiered sculptural outward-flaring Egyptian cavetto curve!
  const cavettoTiers = [
    { y0: CROWN_Y, h: 2.8, extra: 0.24 },
    { y0: CROWN_Y + 2.8, h: 1.0, extra: 0.65 },
    { y0: CROWN_Y + 3.8, h: 0.9, extra: 1.25 },
    { y0: CROWN_Y + 4.7, h: 0.8, extra: 1.95 },
    { y0: CROWN_Y + 5.5, h: 0.5, extra: 2.35 },
  ];
  for (const ct of cavettoTiers) {
    addBeveledBox(crown, MON_L + ct.extra, ct.h, MON_W + ct.extra, 0, ct.y0 + ct.h / 2, 0, mats.brickDark, { radius: 0.03 });
  }
  // 16th-story top attic punch windows tucked cleanly under the cavetto flare
  for (let i = 0; i < 19; i++) {
    const wx = -54.0 + i * 6.0;
    addSharpBox(crown, 2.2, 1.9, 0.18, wx, CROWN_Y + 1.5, -(hd + 0.15), mats.chicagoGlass, false, false);
    addSharpBox(crown, 2.2, 1.9, 0.18, wx, CROWN_Y + 1.5, hd + 0.15, mats.chicagoGlass, false, false);
  }
  // Flat Chicago tar-and-gravel roof deck + historic elevator machinery penthouses & rooftop skylights
  addSharpBox(crown, MON_L - 0.6, 0.20, MON_W - 0.6, 0, MON_H - 0.35, 0, mats.roofTar, false, true);
  addBeveledBox(crown, 14.0, 3.6, 8.2, -32.0, MON_H + 1.6, 0, mats.brickDark, { radius: 0.02 });
  addBeveledBox(crown, 14.0, 3.6, 8.2, 30.0, MON_H + 1.6, 0, mats.brickDark, { radius: 0.02 });

  // =========================================================================
  // LAYER 7: 120 m MONADNOCK ARCADE LOBBY (MOSAIC, MAHOGANY & CAST IRON!)
  // =========================================================================
  const lob = layers.lobbyInterior;
  // Continuous 120 m marble mosaic shopping & office corridor running straight West-to-East!
  addSharpBox(lob, MON_L - 2.4, 0.16, 7.6, 0, 0.17, 0, mats.mosaicFloor, false, true);
  addSharpBox(lob, MON_L - 2.4, 0.18, 7.6, 0, 4.42, 0, mats.plasterCeiling);
  // Glossy mahogany Victorian shopfront vitrines lining both sides of the Monadnock Arcade!
  for (const side of [-1, 1] as const) {
    addBeveledBox(lob, MON_L - 6.0, 4.15, 0.42, 0, 2.32, side * 3.85, mats.mahogany, { radius: 0.015 });
    for (let sx = -50; sx <= 50; sx += 10.0) {
      addSharpBox(lob, 6.4, 2.75, 0.48, sx, 2.15, side * 3.85, mats.chicagoGlass, false, false);
      addSharpBox(lob, 6.6, 0.08, 0.54, sx, 0.78, side * 3.85, mats.brass);
      addSharpBox(lob, 6.6, 0.08, 0.54, sx, 3.55, side * 3.85, mats.brass);
    }
  }
  // Historic Open Ornamental Cast-Iron & Marble Staircases + Milk-Glass Pendant Globes!
  const globeMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#fff6e0',
    emissive: new THREE.Color('#ffda92'),
    emissiveIntensity: 1.4,
    roughness: 0.2,
  }));
  for (const gx of [-42, -24, -6, 12, 30, 46]) {
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), globeMat);
    globe.position.set(gx, 3.88, 0);
    lob.add(globe);
  }
  for (let s = 0; s < 14; s++) {
    addBeveledBox(lob, 2.2, 0.14, 0.30, -28.0, 0.40 + s * 0.28, -2.8 + s * 0.14, mats.castIron, { radius: 0.008 });
  }
  for (const lx of [-34, -8, 18, 42]) {
    const pl = new THREE.PointLight('#ffe0a2', 11.5, 26, 1.55);
    pl.position.set(lx, 3.65, 0);
    lob.add(pl);
    interiorLights.push(pl);
  }

  return { interiorLights };
}

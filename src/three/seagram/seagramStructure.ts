import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  BUSTLE_H,
  CROWN_H,
  FL_H,
  LOBBY_H,
  OFFICE_FLOORS,
  PLAZA_CZ,
  PLAZA_D,
  PLAZA_W,
  PY,
  SHAFT_TOP,
  TCZ,
  TD,
  TOTAL_TOP,
  TW,
} from './seagramConstants';

export interface SeagramMaterials {
  granitePlaza: THREE.MeshStandardMaterial;
  verdeMarble: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial;
  darkBronze: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  concreteCore: THREE.MeshStandardMaterial;
  amberGlass: THREE.MeshPhysicalMaterial;
  clearLobbyGlass: THREE.MeshPhysicalMaterial;
  mirrorWater: THREE.MeshPhysicalMaterial;
  waterNormTex: THREE.CanvasTexture;
  ceilingGlow: THREE.MeshStandardMaterial;
  officeGlow: THREE.MeshStandardMaterial;
  blindMat: THREE.MeshStandardMaterial;
}

export interface SeagramArchResult {
  lobbyLights: THREE.PointLight[];
  fountainJets: THREE.Mesh[];
}

/** Crisp brushed-bronze 375 PARK AVENUE address fascia graphic */
function createAddressPlaqueMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#251a13';
  ctx.fillRect(0, 0, 1024, 160);
  ctx.fillStyle = '#d4ba96';
  ctx.font = '600 62px "Helvetica Neue", "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('3 7 5   P A R K   A V E N U E', 512, 82);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.36, metalness: 0.72 }));
}

/**
 * Builds Layers 2–7 of the Seagram Building (375 Park Avenue, Mies van der Rohe & Philip Johnson, 1954–1958):
 *  - Elevated pink-granite stylobate plaza (33 m setback), ceremonial Park Ave steps, twin Verde Antique marble pools & animated jets
 *  - Freestanding perimeter bronze-clad pilotis, concrete structural shear core & 10-story rear Four Seasons bustle wing
 *  - InstancedMesh extruded dark-bronze vertical I-beam mullions + true Miesian re-entrant L-corners soaring 148.5 m
 *  - Warm amber-grey reflective curtain glass, Mies's famous 3-position Venetian blinds (InstancedMesh!), & 3-story louvered crown
 *  - Double-height book-matched Roman travertine lobby, 3 bronze revolving doors with 4-wing vanes, reception & Four Seasons pool
 *  - Richard Kelly continuous luminous lobby soffit & warm dusk-reactive perimeter office glow bands!
 */
export function buildSeagramArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: SeagramMaterials,
): SeagramArchResult {
  const lobbyLights: THREE.PointLight[] = [];
  const fountainJets: THREE.Mesh[] = [];
  const dm = new THREE.Object3D();

  // =========================================================================
  // LAYER 2: PLAZA — 33 m ELEVATED PINK-GRANITE STYLOBATE & TWIN MIRROR POOLS
  // =========================================================================
  const plaza = layers.plaza;
  addBeveledBox(plaza, PLAZA_W, PY, PLAZA_D, 0, PY / 2, PLAZA_CZ, mats.granitePlaza, { radius: 0.025 });

  // Ceremonial full-width Park Avenue pink-granite steps (Z ∈ [+42.0, +44.8])
  const steps = [
    { h: 0.27, d: 2.8, y: 0.135, z: 43.40 },
    { h: 0.27, d: 2.1, y: 0.405, z: 43.05 },
    { h: 0.27, d: 1.4, y: 0.675, z: 42.70 },
    { h: 0.27, d: 0.7, y: 0.945, z: 42.35 },
  ];
  for (const st of steps) {
    addBeveledBox(plaza, 26.5, st.h, st.d, 0, st.y, st.z, mats.granitePlaza, { radius: 0.012 });
  }
  // Low bronze tubular step handrails flanking the ceremonial entry axis
  for (const hx of [-13.1, -6.5, 6.5, 13.1]) {
    addSharpBox(plaza, 0.05, 0.05, 2.9, hx, PY + 0.42, 43.2, mats.bronze);
    addSharpBox(plaza, 0.045, 0.90, 0.045, hx, PY + 0.45, 42.1, mats.bronze);
    addSharpBox(plaza, 0.045, 0.90, 0.045, hx, 0.45, 44.5, mats.bronze);
  }

  // Symmetrical Twin Rectangular Reflecting Pools framed in polished Verde Antique serpentine marble!
  const basinDarkMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#0f161a', roughness: 0.65, metalness: 0.05 }));
  const foamMat = pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
    color: '#dce8ee',
    transparent: true,
    opacity: 0.44,
    roughness: 0.18,
    metalness: 0.02,
    depthWrite: false,
  }));
  const rippleRingMat = pbr.trackMaterial(new THREE.MeshBasicMaterial({
    color: '#c8dce6',
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  }));
  for (const side of [-1, 1]) {
    const px = side * 19.6;
    const pz = 30.8;
    // Four polished Verde Antique marble coping rims (famous Midtown seating ledges)
    addBeveledBox(plaza, 18.8, 0.54, 0.72, px, PY + 0.27, pz + 9.94, mats.verdeMarble, { radius: 0.02 });
    addBeveledBox(plaza, 18.8, 0.54, 0.72, px, PY + 0.27, pz - 9.94, mats.verdeMarble, { radius: 0.02 });
    addBeveledBox(plaza, 0.72, 0.54, 19.2, px - 9.04, PY + 0.27, pz, mats.verdeMarble, { radius: 0.02 });
    addBeveledBox(plaza, 0.72, 0.54, 19.2, px + 9.04, PY + 0.27, pz, mats.verdeMarble, { radius: 0.02 });
    // Deep black stone basin bed + shimmering mirror water surface with live normal ripples
    addSharpBox(plaza, 17.5, 0.12, 19.3, px, PY + 0.10, pz, basinDarkMat, false, true);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 19.3), mats.mirrorWater);
    water.rotation.x = -Math.PI / 2;
    water.position.set(px, PY + 0.44, pz);
    water.receiveShadow = true;
    plaza.add(water);
    // Delicate translucent aerated fountain plumes + concentric splash rings in each pool!
    for (const fz of [pz - 4.0, pz + 4.0]) {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.18, 12), mats.bronze);
      nozzle.position.set(px, PY + 0.46, fz);
      plaza.add(nozzle);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.78, 20), rippleRingMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(px, PY + 0.455, fz);
      plaza.add(ring);
      const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.07, 1.95, 14, 1, true), foamMat);
      jet.position.set(px, PY + 1.42, fz);
      plaza.add(jet);
      fountainJets.push(jet);
    }
  }

  // Low granite plaza boundary ledges along E 52nd & E 53rd Streets + Twin 18 m bronze flagpoles!
  addBeveledBox(plaza, 0.58, 0.58, 56, -30.71, PY + 0.29, 14.0, mats.granitePlaza, { radius: 0.02 });
  addBeveledBox(plaza, 0.58, 0.58, 56, 30.71, PY + 0.29, 14.0, mats.granitePlaza, { radius: 0.02 });
  for (const fx of [-27.8, 27.8]) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.40, 0.55, 16), mats.darkBronze);
    base.position.set(fx, PY + 0.28, 40.2);
    plaza.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.13, 18.0, 14), mats.bronze);
    pole.position.set(fx, PY + 9.25, 40.2);
    pole.castShadow = true;
    plaza.add(pole);
  }

  // =========================================================================
  // LAYER 3: STRUCTURE — BRONZE PILOTIS, STRUCTURAL CORE & 10-STORY BUSTLE
  // =========================================================================
  const struct = layers.structure;
  const colXs = [-TW / 2, -TW * 0.3, -TW * 0.1, TW * 0.1, TW * 0.3, TW / 2];
  const colZs = [TCZ - TD / 2, TCZ - TD / 6, TCZ + TD / 6, TCZ + TD / 2];

  // Freestanding Bronze-Clad Steel Perimeter Pilotis (5×3 Miesian structural grid lifting the 38-story tower!)
  for (const cx of colXs) {
    for (const cz of colZs) {
      const isPerim = Math.abs(cx) > TW * 0.45 || Math.abs(cz - TCZ) > TD * 0.45;
      if (!isPerim) continue;
      addBeveledBox(struct, 0.94, LOBBY_H + 0.35, 0.94, cx, PY + LOBBY_H / 2, cz, mats.bronze, { radius: 0.025 });
      // Crisp dark-bronze column base reveal shadow collar
      addSharpBox(struct, 1.02, 0.16, 1.02, cx, PY + 0.08, cz, mats.darkBronze);
    }
  }
  // Structural concrete elevator & wind-bracing core rising through all 38 floors
  addSharpBox(struct, 23.6, TOTAL_TOP - PY - 2.2, 11.2, 0, PY + (TOTAL_TOP - PY - 2.2) / 2, TCZ - 3.8, mats.concreteCore);

  // Authentic 10-Story Rear "Bustle" Wing (housing the Four Seasons Restaurant & executive dining toward Lexington Ave!)
  const bustleW = 33.8;
  const bustleD = 16.4;
  const bustleCZ = TCZ - TD / 2 - bustleD / 2;
  addSharpBox(struct, bustleW, BUSTLE_H, bustleD, 0, PY + BUSTLE_H / 2, bustleCZ, mats.darkBronze);
  // Subtle horizontal bronze spandrels & glass ribbons on the rear bustle wing!
  for (let f = 1; f <= 9; f++) {
    addSharpBox(struct, bustleW + 0.24, 0.92, bustleD + 0.24, 0, PY + LOBBY_H + (f - 1) * FL_H, bustleCZ, mats.bronze);
  }
  // Low 4-story rear service wings flanking the bustle along 52nd & 53rd Streets
  for (const side of [-1, 1]) {
    addSharpBox(struct, 8.8, LOBBY_H + 3 * FL_H, 14.0, side * (bustleW / 2 + 4.4), PY + (LOBBY_H + 3 * FL_H) / 2, bustleCZ + 1.2, mats.darkBronze);
  }

  // =========================================================================
  // LAYER 4: BRONZE — 38-STORY EXTRUDED BRONZE I-BEAM CURTAIN WALL
  // =========================================================================
  const bronzeGrp = layers.bronze;
  const shaftH = OFFICE_FLOORS * FL_H;
  const fullBronzeH = shaftH + CROWN_H;
  const fullBronzeMidY = PY + LOBBY_H + fullBronzeH / 2;

  // 1) Crisp Dark-Bronze Horizontal Spandrel Bands across all 36 floor plates (InstancedMesh!)
  const spandrelGeo = new THREE.BoxGeometry(TW + 0.14, 1.06, TD + 0.14);
  const spandrelInst = new THREE.InstancedMesh(spandrelGeo, mats.darkBronze, OFFICE_FLOORS + 1);
  spandrelInst.castShadow = true;
  spandrelInst.receiveShadow = true;
  for (let f = 0; f <= OFFICE_FLOORS; f++) {
    dm.position.set(0, PY + LOBBY_H + f * FL_H, TCZ);
    dm.rotation.set(0, 0, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    spandrelInst.setMatrixAt(f, dm.matrix);
  }
  spandrelInst.instanceMatrix.needsUpdate = true;
  bronzeGrp.add(spandrelInst);

  // 2) Signature Extruded Bronze Vertical I-Beam Mullions (6 subdivisions per 8.46 m structural bay!)
  // Modeled with proud projecting flange depth (0.28 m) catching raking Manhattan sunlight!
  const mulPts: [number, number, boolean, boolean][] = []; // [x, z, isStructuralCol, isFrontOrBack]
  for (let i = 0; i <= 30; i++) {
    const mx = -TW / 2 + (i / 30) * TW;
    const isCol = i % 6 === 0;
    mulPts.push([mx, TCZ + TD / 2 + 0.18, isCol, true]);
    mulPts.push([mx, TCZ - TD / 2 - 0.18, isCol, true]);
  }
  for (let j = 1; j < 18; j++) {
    const mz = TCZ - TD / 2 + (j / 18) * TD;
    const isCol = j % 6 === 0;
    mulPts.push([TW / 2 + 0.18, mz, isCol, false]);
    mulPts.push([-TW / 2 - 0.18, mz, isCol, false]);
  }

  const mulGeo = new THREE.BoxGeometry(0.16, fullBronzeH, 0.30);
  const mulInst = new THREE.InstancedMesh(mulGeo, mats.bronze, mulPts.length);
  mulInst.castShadow = true;
  mulInst.receiveShadow = true;
  mulPts.forEach(([mx, mz, isCol, isFB], idx) => {
    dm.position.set(mx, fullBronzeMidY, mz);
    dm.rotation.set(0, isFB ? 0 : Math.PI / 2, 0);
    dm.scale.set(isCol ? 2.8 : 1.0, 1.0, isCol ? 1.55 : 1.0);
    dm.updateMatrix();
    mulInst.setMatrixAt(idx, dm.matrix);
  });
  mulInst.instanceMatrix.needsUpdate = true;
  bronzeGrp.add(mulInst);

  // Authentic Miesian Re-Entrant Bronze Corner Detail (recessed shadow notch flanked by twin angle flanges!)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * (TW / 2 + 0.06);
      const cz = TCZ + sz * (TD / 2 + 0.06);
      addSharpBox(bronzeGrp, 0.72, fullBronzeH, 0.72, cx - sx * 0.18, fullBronzeMidY, cz - sz * 0.18, mats.darkBronze);
      addSharpBox(bronzeGrp, 0.24, fullBronzeH, 0.88, cx + sx * 0.12, fullBronzeMidY, cz - sz * 0.14, mats.bronze);
      addSharpBox(bronzeGrp, 0.88, fullBronzeH, 0.24, cx - sx * 0.14, fullBronzeMidY, cz + sz * 0.12, mats.bronze);
    }
  }

  // Deep Bronze Fascia Lintels framing the 7.35 m ground colonnade + crisp "375 PARK AVENUE" entrance plaque
  addBeveledBox(bronzeGrp, TW + 0.4, 0.78, TD + 0.4, 0, PY + LOBBY_H + 0.18, TCZ, mats.bronze, { radius: 0.02 });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.82), createAddressPlaqueMat(pbr));
  plaque.position.set(0, PY + 4.35, TCZ + TD / 2 - 4.02);
  bronzeGrp.add(plaque);

  // =========================================================================
  // LAYER 5: GLAZING — AMBER-GREY GLASS, 3-POSITION BLINDS & LOUVERED CROWN
  // =========================================================================
  const glaz = layers.glazing;
  const shaftMidY = PY + LOBBY_H + shaftH / 2;

  // Continuous warm amber-grey tinted curtain glass prism across Floors 2–36
  addSharpBox(glaz, TW - 0.14, shaftH, TD - 0.14, 0, shaftMidY, TCZ, mats.amberGlass, false, false);

  // Mies's Legendary 3-Position Venetian Blinds (open / half-drawn / closed!) instanced just inside the amber glass!
  const blindGeo = new THREE.BoxGeometry(1.24, 1.0, 0.06);
  const blindItems: [number, number, number, number, number][] = []; // [x, y, z, rotY, hScale]
  let bSeed = 1958;
  const bRnd = () => {
    bSeed = (bSeed * 1664525 + 1013904223) >>> 0;
    return bSeed / 4294967296;
  };
  for (let f = 0; f < OFFICE_FLOORS; f++) {
    const winTop = PY + LOBBY_H + f * FL_H + FL_H - 0.54;
    // Front (+Z) & Rear (-Z) bays
    for (let i = 0; i < 30; i++) {
      const r = bRnd();
      if (r < 0.34) continue; // Open
      const bh = r < 0.72 ? 1.15 : 2.35; // Half-down or fully drawn!
      const mx = -TW / 2 + (i + 0.5) * (TW / 30);
      blindItems.push([mx, winTop - bh / 2, TCZ + TD / 2 - 0.28, 0, bh]);
      if (bRnd() > 0.38) blindItems.push([mx, winTop - bh / 2, TCZ - TD / 2 + 0.28, 0, bh]);
    }
    // East & West bays
    for (let j = 0; j < 18; j++) {
      const r = bRnd();
      if (r < 0.36) continue;
      const bh = r < 0.72 ? 1.15 : 2.35;
      const mz = TCZ - TD / 2 + (j + 0.5) * (TD / 18);
      blindItems.push([TW / 2 - 0.28, winTop - bh / 2, mz, Math.PI / 2, bh]);
      blindItems.push([-TW / 2 + 0.28, winTop - bh / 2, mz, Math.PI / 2, bh]);
    }
  }
  const blindInst = new THREE.InstancedMesh(blindGeo, mats.blindMat, blindItems.length);
  blindItems.forEach(([bx, by, bz, ry, bh], idx) => {
    dm.position.set(bx, by, bz);
    dm.rotation.set(0, ry, 0);
    dm.scale.set(1, bh, 1);
    dm.updateMatrix();
    blindInst.setMatrixAt(idx, dm.matrix);
  });
  blindInst.instanceMatrix.needsUpdate = true;
  glaz.add(blindInst);

  // Recessed Transparent Double-Height Lobby Curtain Wall (set back 4.1 m inside perimeter pilotis!)
  const lobbyWallZ = TCZ + TD / 2 - 4.1;
  addSharpBox(glaz, TW - 8.4, LOBBY_H - 0.25, TD - 8.2, 0, PY + LOBBY_H / 2, TCZ, mats.clearLobbyGlass, false, false);
  for (let lx = -16.8; lx <= 16.85; lx += 2.8) {
    addSharpBox(glaz, 0.08, LOBBY_H, 0.14, lx, PY + LOBBY_H / 2, lobbyWallZ, mats.bronze);
  }
  addSharpBox(glaz, TW - 8.4, 0.12, 0.16, 0, PY + 3.05, lobbyWallZ, mats.bronze);

  // 3 Iconic Seagram Park Avenue Statuary-Bronze Revolving Doors (warm bronze mullions & drum caps!)
  for (const dx of [-5.6, 0, 5.6]) {
    const revCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 2.85, 22, 1, true), mats.clearLobbyGlass);
    revCyl.position.set(dx, PY + 1.44, lobbyWallZ);
    glaz.add(revCyl);
    const revCap = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.20, 22), mats.bronze);
    revCap.position.set(dx, PY + 2.94, lobbyWallZ);
    glaz.add(revCap);
    // Warm statuary-bronze curved enclosure stiles + 4-wing interior cruciform door frames
    for (const a of [0.4, 2.74, -0.4, -2.74]) {
      addSharpBox(glaz, 0.08, 2.85, 0.08, dx + Math.cos(a) * 1.16, PY + 1.44, lobbyWallZ + Math.sin(a) * 1.16, mats.bronze);
    }
    addSharpBox(glaz, 2.24, 2.76, 0.07, dx, PY + 1.40, lobbyWallZ, mats.bronze);
    addSharpBox(glaz, 0.07, 2.76, 2.24, dx, PY + 1.40, lobbyWallZ, mats.bronze);
  }

  // Crowning 3-Story Louvered Bronze Mechanical Capital (+143.18 m to +156.68 m)
  addSharpBox(glaz, TW - 0.18, CROWN_H, TD - 0.18, 0, SHAFT_TOP + CROWN_H / 2, TCZ, mats.darkBronze);
  for (let ly = SHAFT_TOP + 1.05; ly < TOTAL_TOP - 0.7; ly += 1.15) {
    addSharpBox(glaz, TW + 0.24, 0.20, TD + 0.24, 0, ly, TCZ, mats.bronze);
  }
  addBeveledBox(glaz, TW + 0.56, 0.72, TD + 0.56, 0, TOTAL_TOP + 0.30, TCZ, mats.bronze, { radius: 0.03 });
  // Authentic recessed rooftop cooling-tower penthouse screened cleanly behind parapet
  addSharpBox(glaz, 24.0, 4.2, 13.5, 0, TOTAL_TOP + 2.1, TCZ - 1.5, mats.darkBronze);

  // =========================================================================
  // LAYER 6: LOBBY — BOOK-MATCHED ROMAN TRAVERTINE CORES & FOUR SEASONS POOL
  // =========================================================================
  const lobby = layers.lobby;
  // Twin Monumental Roman Travertine Elevator Bank Monoliths flanking the central concourse
  addBeveledBox(lobby, 11.2, LOBBY_H - 0.16, 10.4, -8.6, PY + LOBBY_H / 2, TCZ - 1.5, mats.travertine, { radius: 0.02 });
  addBeveledBox(lobby, 11.2, LOBBY_H - 0.16, 10.4, 8.6, PY + LOBBY_H / 2, TCZ - 1.5, mats.travertine, { radius: 0.02 });
  // Flush architectural bronze elevator portals & illuminated floor indicators recessed into both travertine banks
  for (const bx of [-11.6, -8.6, -5.6, 5.6, 8.6, 11.6]) {
    addSharpBox(lobby, 1.42, 2.65, 0.10, bx, PY + 1.34, TCZ + 3.74, mats.darkBronze);
    addSharpBox(lobby, 1.24, 2.50, 0.12, bx, PY + 1.32, TCZ + 3.76, mats.bronze);
    addSharpBox(lobby, 0.52, 0.14, 0.06, bx, PY + 2.86, TCZ + 3.76, mats.ceilingGlow, false, false);
  }
  // Travertine concierge desk + Four Seasons Pool Room marble pool & bronze chain-curtain backdrop
  addBeveledBox(lobby, 4.6, 1.06, 0.96, 0, PY + 0.54, TCZ - 3.6, mats.travertine, { radius: 0.015 });
  addBeveledBox(lobby, 6.8, 0.52, 6.8, 0, PY + 0.26, TCZ - 18.5, mats.travertine, { radius: 0.02 });
  const fsWater = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 5.8), mats.mirrorWater);
  fsWater.rotation.x = -Math.PI / 2;
  fsWater.position.set(0, PY + 0.53, TCZ - 18.5);
  lobby.add(fsWater);

  // =========================================================================
  // LAYER 7: LIGHTING — RICHARD KELLY LUMINOUS CEILING & PERIMETER GLOW BANDS
  // =========================================================================
  const lighting = layers.lighting;
  // Continuous glowing translucent white-acrylic Richard Kelly soffit clearly BELOW Level 2 spandrel (-0.58 m)!
  const soffitY = PY + LOBBY_H - 0.58;
  addSharpBox(lighting, TW - 0.7, 0.14, TD - 0.7, 0, soffitY, TCZ, mats.ceilingGlow, false, false);
  // Crisp slender bronze ceiling mullion grid subdividing Richard Kelly's luminous soffit!
  for (let gx = -18; gx <= 18; gx += 4.5) {
    addSharpBox(lighting, 0.06, 0.16, TD - 0.8, gx, soffitY - 0.03, TCZ, mats.bronze, false, false);
  }
  for (let gz = TCZ - 10; gz <= TCZ + 10; gz += 4.0) {
    addSharpBox(lighting, TW - 0.8, 0.16, 0.06, 0, soffitY - 0.03, gz, mats.bronze, false, false);
  }
  for (const [lx, lz, inten] of [[0, TCZ + 7.2, 16.0], [-14, TCZ + 7.2, 13.0], [14, TCZ + 7.2, 13.0]] as const) {
    const pl = new THREE.PointLight('#ffe2a8', inten, 44, 1.7);
    pl.position.set(lx, PY + 5.6, lz);
    lighting.add(pl);
    lobbyLights.push(pl);
  }

  // Subtle warm perimeter ceiling light bands visible behind the amber-grey glass (Mies & Kelly's iconic nighttime glow!)
  const bandGeo = new THREE.BoxGeometry(TW - 2.2, 0.42, TD - 2.2);
  const bandInst = new THREE.InstancedMesh(bandGeo, mats.officeGlow, 18);
  for (let k = 0; k < 18; k++) {
    dm.position.set(0, PY + LOBBY_H + k * 2 * FL_H + 2.75, TCZ);
    dm.rotation.set(0, 0, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    bandInst.setMatrixAt(k, dm.matrix);
  }
  bandInst.instanceMatrix.needsUpdate = true;
  lighting.add(bandInst);

  return { lobbyLights, fountainJets };
}

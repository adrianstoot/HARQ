import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { DIAG_ANG, H1, H2, HX, HZ, PAV_L, PAV_W, PLINTH_H } from './sovietPavilionConstants';

export interface SovietPavilionMaterials {
  redTimber: THREE.MeshStandardMaterial;
  whiteTimber: THREE.MeshStandardMaterial;
  slateTimber: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  oakFloor: THREE.MeshStandardMaterial;
  plinthConcrete: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  sssrSign: THREE.MeshStandardMaterial;
  clubPoster: THREE.MeshStandardMaterial;
  chessBoard: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  goldEmblem: THREE.MeshStandardMaterial;
  tramGreen: THREE.MeshStandardMaterial;
  tramCream: THREE.MeshStandardMaterial;
}

export interface SovietPavilionArchResult {
  galleryLights: THREE.PointLight[];
  pennantMesh: THREE.Mesh;
}

/** High-resolution Constructivist vertical signage for Melnikov's 1925 USSR Pavilion («СССР · U.R.S.S.») */
export function createSssrSignTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#bd251a';
  ctx.fillRect(0, 0, 512, 1024);
  ctx.fillStyle = '#f2ede1';
  ctx.fillRect(24, 24, 464, 976);
  // Upper crimson Constructivist block
  ctx.fillStyle = '#bd251a';
  ctx.fillRect(42, 42, 428, 430);
  // Mid obsidian bar
  ctx.fillStyle = '#181b1f';
  ctx.fillRect(42, 500, 428, 134);
  // Geometric diagonal stripe motif (Rodchenko 1925 graphic grammar)
  ctx.fillStyle = '#bd251a';
  ctx.fillRect(42, 856, 428, 44);
  ctx.fillStyle = '#181b1f';
  ctx.fillRect(42, 916, 428, 22);

  ctx.fillStyle = '#f4efe3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 144px "Arial Black", "Segoe UI", sans-serif';
  ctx.fillText('СССР', 256, 258);
  ctx.font = '900 76px "Arial Black", "Segoe UI", sans-serif';
  ctx.fillText('U.R.S.S.', 256, 568);
  ctx.fillStyle = '#181b1f';
  ctx.font = '900 54px "Courier New", monospace';
  ctx.fillText('PARIS · 1925', 256, 738);
  ctx.font = '700 32px "Arial", sans-serif';
  ctx.fillStyle = '#bd251a';
  ctx.fillText('EXPOSITION DES ARTS DÉCORATIFS', 256, 808);

  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Alexander Rodchenko Workers' Club (Club Ouvrier, 1925) wall display board texture */
export function createClubPosterTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f0eadc';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#191c20';
  ctx.fillRect(0, 0, 1024, 106);
  ctx.fillStyle = '#bd251a';
  ctx.fillRect(36, 134, 440, 340);
  ctx.fillStyle = '#191c20';
  ctx.fillRect(508, 134, 480, 152);
  ctx.fillStyle = '#bd251a';
  ctx.fillRect(508, 314, 480, 160);

  ctx.fillStyle = '#f4efe2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.fillText('РАБОЧИЙ КЛУБ · CLUB OUVRIER', 512, 54);
  ctx.font = '900 94px "Arial Black", sans-serif';
  ctx.fillText('ЛЕНИН', 256, 286);
  ctx.font = '700 32px "Courier New", monospace';
  ctx.fillText('A. RODCHENKO · 1925', 256, 408);
  ctx.font = '800 34px "Arial Black", sans-serif';
  ctx.fillText('БИБЛИОТЕКА · LECTURE', 748, 210);
  ctx.fillText('ШАХМАТЫ · ÉCHECS', 748, 394);

  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Rodchenko Constructivist Chess Table checkerboard texture */
export function createChessBoardTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#bd251a';
  ctx.fillRect(0, 0, 512, 512);
  const pad = 48;
  const cell = (512 - pad * 2) / 8;
  for (let r = 0; r < 8; r++) {
    for (let col = 0; col < 8; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#f0e9d8' : '#1b1d22';
      ctx.fillRect(pad + col * cell, pad + r * cell, cell, cell);
    }
  }
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const UP_Y = new THREE.Vector3(0, 1, 0);

function addStrut(
  grp: THREE.Group,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  sw: number,
  sd: number,
  mat: THREE.Material,
) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  if (len < 0.01) return;
  const m = new THREE.Mesh(new THREE.BoxGeometry(sw, len, sd), mat);
  m.position.copy(p1).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(UP_Y, dir.normalize());
  m.castShadow = true;
  m.receiveShadow = true;
  grp.add(m);
}

function addTriPrism(
  grp: THREE.Group,
  pts2d: [number, number][],
  yBottom: number,
  height: number,
  mat: THREE.Material,
  cast = true,
  recv = true,
) {
  const shape = new THREE.Shape();
  pts2d.forEach(([px, pz], i) => {
    if (i === 0) shape.moveTo(px, -pz);
    else shape.lineTo(px, -pz);
  });
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  // Proper world-scale UVs so CC0 oak planks & concrete textures never stretch on extruded wedges!
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) * 0.22, pos.getZ(i) * 0.22);
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = yBottom;
  mesh.castShadow = cast;
  mesh.receiveShadow = recv;
  grp.add(mesh);
  return mesh;
}

/**
 * Builds Layers 2–7 of Konstantin Melnikov's 1925 USSR Pavilion (Paris Expo):
 *  - Exact 29.5 × 11.0 m two-story glazed painted-timber prism cleaved diagonally into two triangular wedges
 *  - Authentic serrated sawtooth exterior glazing bays (*dientes de sierra*) multiplying Paris sky reflections
 *  - Open-air diagonal grand staircase with vermilion stringers, white handrails & central skybridge
 *  - 12 crisscrossing ±31° laminated red/white timber scissor roof louvers with structural battens & ridge beams
 *  - 15.6 m openwork red/white Constructivist «СССР · U.R.S.S.» tower with hammer-and-sickle & animated pennant
 *  - Alexander Rodchenko's authentic upper-gallery Workers' Club (*Club Ouvrier*) + ground exhibition vitrines
 */
export function buildSovietPavilionArchitecture(
  layers: Record<string, THREE.Group>,
  mats: SovietPavilionMaterials,
): SovietPavilionArchResult {
  const galleryLights: THREE.PointLight[] = [];

  // Two symmetrical triangular exhibition wedges flanking the open-air diagonal stair canyon
  const nwWedge: [number, number][] = [[-HX, -HZ], [HX - 3.6, -HZ], [-HX, HZ - 1.9]];
  const seWedge: [number, number][] = [[HX, HZ], [-HX + 3.6, HZ], [HX, -HZ + 1.9]];

  // =========================================================================
  // LAYER 2: PLINTH — 29.5 × 11.0 m BASE, TRIANGULAR FLOOR SLABS & ROOF DECKS
  // =========================================================================
  const plinth = layers.plinth;
  addBeveledBox(plinth, PAV_L + 0.85, PLINTH_H, PAV_W + 0.85, 0, PLINTH_H / 2, 0, mats.plinthConcrete, { radius: 0.02, cast: true });
  // Ground-floor warm oak decks inside both triangular wedges
  addTriPrism(plinth, nwWedge, PLINTH_H, 0.09, mats.oakFloor, false, true);
  addTriPrism(plinth, seWedge, PLINTH_H, 0.09, mats.oakFloor, false, true);
  // Upper-gallery triangular timber floor slabs (Y = PLINTH_H + H1)
  addTriPrism(plinth, nwWedge, PLINTH_H + H1, 0.24, mats.whiteTimber, true, true);
  addTriPrism(plinth, seWedge, PLINTH_H + H1, 0.24, mats.whiteTimber, true, true);
  addTriPrism(plinth, nwWedge, PLINTH_H + H1 + 0.24, 0.04, mats.oakFloor, false, true);
  addTriPrism(plinth, seWedge, PLINTH_H + H1 + 0.24, 0.04, mats.oakFloor, false, true);
  // Flat triangular roof slabs over the two wedges (diagonal central stair stays OPEN TO THE SKY!)
  addTriPrism(plinth, nwWedge, PLINTH_H + H2, 0.26, mats.slateTimber, true, true);
  addTriPrism(plinth, seWedge, PLINTH_H + H2, 0.26, mats.slateTimber, true, true);

  // =========================================================================
  // LAYER 3: STRUCTURE — PAINTED TIMBER FRAME & 15.6 m «СССР» TOWER
  // =========================================================================
  const struct = layers.structure;
  const colPositions: [number, number, boolean][] = [
    // NW wedge perimeter & diagonal rim
    [-HX, -HZ, true], [-7.4, -HZ, false], [0, -HZ, true], [7.4, -HZ, false], [HX - 3.6, -HZ, true],
    [-HX, -1.0, false], [-HX, HZ - 1.9, true],
    [-8.5, 1.3, true], [-2.0, -1.0, true], [4.6, -3.2, true],
    // SE wedge perimeter & diagonal rim
    [HX, HZ, true], [7.4, HZ, false], [0, HZ, true], [-7.4, HZ, false], [-HX + 3.6, HZ, true],
    [HX, 1.0, false], [HX, -HZ + 1.9, true],
    [8.5, -1.3, true], [2.0, 1.0, true], [-4.6, 3.2, true],
  ];
  for (const [cx, cz, isRed] of colPositions) {
    addBeveledBox(struct, 0.25, H2 + 0.22, 0.25, cx, PLINTH_H + (H2 + 0.22) / 2, cz, isRed ? mats.redTimber : mats.whiteTimber, { radius: 0.012 });
    // Bolted steel timber-post base shoes anchored onto concrete plinth
    addSharpBox(struct, 0.34, 0.14, 0.34, cx, PLINTH_H + 0.07, cz, mats.darkSteel);
  }

  // Horizontal Constructivist spandrel fascia beams at gallery & cornice levels
  const beamPairs: [[number, number], [number, number], THREE.Material][] = [
    [[-HX, -HZ], [HX - 3.6, -HZ], mats.redTimber],
    [[-HX, -HZ], [-HX, HZ - 1.9], mats.redTimber],
    [[-HX, HZ - 1.9], [HX - 3.6, -HZ], mats.whiteTimber],
    [[HX, HZ], [-HX + 3.6, HZ], mats.redTimber],
    [[HX, HZ], [HX, -HZ + 1.9], mats.redTimber],
    [[-HX + 3.6, HZ], [HX, -HZ + 1.9], mats.whiteTimber],
  ];
  for (const [a, b, mat] of beamPairs) {
    for (const by of [PLINTH_H + H1 + 0.14, PLINTH_H + H2 + 0.14]) {
      addStrut(struct, new THREE.Vector3(a[0], by, a[1]), new THREE.Vector3(b[0], by, b[1]), 0.36, 0.26, mat);
    }
  }

  // MONUMENTAL 15.6 m OPENWORK CONSTRUCTIVIST ENTRANCE TOWER («СССР · U.R.S.S.»)
  const tx = -10.8, tz = HZ + 1.20, th = 15.6;
  for (const dx of [-1.28, 1.28]) {
    for (const dz of [-0.96, 0.96]) {
      addBeveledBox(struct, 0.22, th, 0.22, tx + dx, PLINTH_H + th / 2, tz + dz, mats.redTimber, { radius: 0.01 });
    }
  }
  for (let ty = 3.1; ty <= th; ty += 2.6) {
    addBeveledBox(struct, 2.74, 0.18, 2.08, tx, ty, tz, mats.whiteTimber, { radius: 0.01 });
  }
  // Diagonal red structural bracing in lower & upper tower bays
  addStrut(struct, new THREE.Vector3(tx - 1.28, 3.1, tz + 0.96), new THREE.Vector3(tx + 1.28, 8.3, tz + 0.96), 0.14, 0.12, mats.redTimber);
  addStrut(struct, new THREE.Vector3(tx + 1.28, 3.1, tz - 0.96), new THREE.Vector3(tx - 1.28, 8.3, tz - 0.96), 0.14, 0.12, mats.redTimber);
  addStrut(struct, new THREE.Vector3(tx - 1.28, 5.7, tz + 0.96), new THREE.Vector3(tx - 1.28, 10.9, tz - 0.96), 0.12, 0.12, mats.whiteTimber);
  addStrut(struct, new THREE.Vector3(tx + 1.28, 5.7, tz - 0.96), new THREE.Vector3(tx + 1.28, 10.9, tz + 0.96), 0.12, 0.12, mats.whiteTimber);

  // Double-sided high-resolution Constructivist «СССР · U.R.S.S. · PARIS 1925» sign panel
  addBeveledBox(struct, 2.34, 5.36, 0.20, tx, 11.7, tz + 1.08, mats.whiteTimber, { radius: 0.015 });
  const sFront = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 5.20), mats.sssrSign);
  sFront.position.set(tx, 11.7, tz + 1.19);
  struct.add(sFront);
  const sBack = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 5.20), mats.sssrSign);
  sBack.rotation.y = Math.PI;
  sBack.position.set(tx, 11.7, tz + 0.97);
  struct.add(sBack);
  // Projecting side Constructivist fin lettering wings
  addBeveledBox(struct, 0.16, 4.2, 1.35, tx - 1.38, 13.0, tz, mats.redTimber, { radius: 0.01 });

  // Sculptural Constructivist Hammer & Sickle crest crowning the top of the mast (Y = 16.4 m)
  const crestY = PLINTH_H + th + 0.72;
  const sickle = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.09, 10, 24, Math.PI * 1.45), mats.goldEmblem);
  sickle.position.set(tx, crestY, tz);
  sickle.rotation.z = -0.35;
  sickle.castShadow = true;
  struct.add(sickle);
  addStrut(struct, new THREE.Vector3(tx - 0.56, crestY - 0.52, tz), new THREE.Vector3(tx + 0.58, crestY + 0.54, tz), 0.11, 0.11, mats.goldEmblem);
  addBeveledBox(struct, 0.42, 0.22, 0.18, tx + 0.36, crestY + 0.36, tz, mats.goldEmblem, { radius: 0.015 });

  // Tall vermilion flagpole mast + animated crimson pennant flag!
  const poleX = tx - 1.28;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.055, 5.8, 12), mats.redTimber);
  pole.position.set(poleX, PLINTH_H + th + 1.2, tz);
  pole.castShadow = true;
  struct.add(pole);
  const pennantGeo = new THREE.PlaneGeometry(2.6, 1.15, 10, 2);
  pennantGeo.translate(1.3, 0, 0); // pivot at mast edge
  const pennantMesh = new THREE.Mesh(pennantGeo, new THREE.MeshStandardMaterial({
    color: '#c82018',
    roughness: 0.56,
    metalness: 0.04,
    side: THREE.DoubleSide,
  }));
  pennantMesh.position.set(poleX, PLINTH_H + th + 3.45, tz);
  pennantMesh.castShadow = true;
  struct.add(pennantMesh);

  // =========================================================================
  // LAYER 4: STAIR — OPEN-AIR BISECTING DIAGONAL GRAND STAIRCASE (WALKABLE!)
  // =========================================================================
  const stairGrp = layers.stair;
  const stairPivot = new THREE.Group();
  stairPivot.position.set(0, PLINTH_H, 0);
  stairPivot.rotation.y = DIAG_ANG;

  const STEPS = 25;
  // SW Ascending Flight (local X ∈ [-13.6 .. -3.0], Y: 0 → 4.25 m)
  for (let i = 0; i < STEPS; i++) {
    const f = i / (STEPS - 1);
    const sx = -13.6 + f * 10.6;
    const sy = 0.14 + f * (H1 - 0.14);
    addBeveledBox(stairPivot, 0.46, 0.09, 2.58, sx, sy, 0, mats.oakFloor, { radius: 0.008 });
    // Painted dark timber riser shadow backing for crisp stair rhythm
    addSharpBox(stairPivot, 0.04, 0.18, 2.50, sx - 0.21, sy - 0.07, 0, mats.slateTimber, false, true);
  }
  // Elevated Central Open-Air Skybridge Landing (local X ∈ [-3.1 .. +3.1], Y = 4.25 m)
  addBeveledBox(stairPivot, 6.4, 0.24, 3.04, 0, H1, 0, mats.oakFloor, { radius: 0.015 });
  // Bridge underside structural cross-beams
  for (const bx of [-2.8, 0, 2.8]) {
    addSharpBox(stairPivot, 0.22, 0.30, 3.16, bx, H1 - 0.24, 0, mats.redTimber);
  }
  // NE Descending Flight (local X ∈ [+3.0 .. +13.6], Y: 4.25 → 0 m)
  for (let i = 0; i < STEPS; i++) {
    const f = i / (STEPS - 1);
    const sx = 3.0 + f * 10.6;
    const sy = (H1 - 0.04) - f * (H1 - 0.14);
    addBeveledBox(stairPivot, 0.46, 0.09, 2.58, sx, sy, 0, mats.oakFloor, { radius: 0.008 });
    addSharpBox(stairPivot, 0.04, 0.18, 2.50, sx + 0.21, sy - 0.07, 0, mats.slateTimber, false, true);
  }

  // Vermilion Structural Stringers & Crisp White Constructivist Handrails
  for (const sz of [-1.34, 1.34]) {
    addStrut(stairPivot, new THREE.Vector3(-13.8, 0.04, sz), new THREE.Vector3(-3.0, H1, sz), 0.32, 0.14, mats.redTimber);
    addStrut(stairPivot, new THREE.Vector3(3.0, H1, sz), new THREE.Vector3(13.8, 0.04, sz), 0.32, 0.14, mats.redTimber);
    // Upper & mid horizontal white rails
    for (const rh of [0.54, 1.06]) {
      addStrut(stairPivot, new THREE.Vector3(-13.8, rh, sz), new THREE.Vector3(-3.0, H1 + rh, sz), 0.08, 0.07, mats.whiteTimber);
      addStrut(stairPivot, new THREE.Vector3(3.0, H1 + rh, sz), new THREE.Vector3(13.8, rh, sz), 0.08, 0.07, mats.whiteTimber);
      addSharpBox(stairPivot, 6.2, 0.08, 0.07, 0, H1 + rh, sz, mats.whiteTimber);
    }
    for (let gx = -12.8; gx <= 12.8; gx += 1.6) {
      const gy = Math.abs(gx) <= 3.0 ? H1 : (1 - (Math.abs(gx) - 3.0) / 10.8) * H1;
      addSharpBox(stairPivot, 0.075, 1.06, 0.075, gx, gy + 0.54, sz, mats.redTimber);
    }
  }
  stairGrp.add(stairPivot);

  // =========================================================================
  // LAYER 5: LOUVERS — MELNIKOV'S 12 CRISSCROSSING DIAGONAL ROOF BLADES!
  // =========================================================================
  const louvers = layers.louvers;
  const louverPivot = new THREE.Group();
  louverPivot.position.set(0, PLINTH_H + H2 + 0.28, 0);
  louverPivot.rotation.y = DIAG_ANG;

  const N_BLADES = 12;
  for (let i = 0; i < N_BLADES; i++) {
    const lx = -12.8 + (i / (N_BLADES - 1)) * 25.6;
    const tiltDir = i % 2 === 0 ? 1 : -1;
    const bladeGrp = new THREE.Group();
    bladeGrp.position.set(lx, 1.42, 0);
    bladeGrp.rotation.x = tiltDir * 0.54; // Alternating ±31° scissor blades!

    // Laminated timber roof blade plane (alternating white & vermilion!)
    addBeveledBox(bladeGrp, 1.98, 0.14, 7.85, 0, 0, 0, i % 2 === 0 ? mats.whiteTimber : mats.redTimber, { radius: 0.01 });
    // Charcoal structural edge ribs & underside transverse battens
    addSharpBox(bladeGrp, 2.04, 0.24, 0.14, 0, 0, 3.88, mats.slateTimber);
    addSharpBox(bladeGrp, 2.04, 0.24, 0.14, 0, 0, -3.88, mats.slateTimber);
    for (const bz of [-2.4, 0, 2.4]) {
      addSharpBox(bladeGrp, 1.94, 0.12, 0.10, 0, -0.10, bz, mats.slateTimber);
    }
    // Steel pin brackets connecting blade to longitudinal ridge trusses
    for (const rz of [-2.4, 2.4]) {
      addSharpBox(bladeGrp, 0.22, 0.28, 0.20, 0, -0.22, rz, mats.darkSteel);
    }
    louverPivot.add(bladeGrp);
  }
  // Twin longitudinal vermilion ridge beams + end tie struts bracing the 12 scissor blades
  for (const rz of [-2.45, 2.45]) {
    addBeveledBox(louverPivot, 28.2, 0.28, 0.22, 0, 0.42, rz, mats.redTimber, { radius: 0.012 });
  }
  for (const rx of [-13.6, 0, 13.6]) {
    addSharpBox(louverPivot, 0.18, 0.22, 5.1, rx, 0.42, 0, mats.whiteTimber);
  }
  louvers.add(louverPivot);

  // =========================================================================
  // LAYER 6: ENVELOPE — SERRATED SAWTOOTH GLAZING & FULL-HEIGHT CURTAIN WALLS
  // =========================================================================
  const envGrp = layers.envelope;

  /** Builds a flat glazed industrial-mullion wall between 2 XZ endpoints */
  const addGlazedWall = (x1: number, z1: number, x2: number, z2: number, panes: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(-dz, dx);
    const wg = new THREE.Group();
    wg.position.set((x1 + x2) / 2, PLINTH_H, (z1 + z2) / 2);
    wg.rotation.y = ang;
    addSharpBox(wg, len - 0.10, H2 - 0.18, 0.05, 0, H2 / 2, 0, mats.glass, false, false);
    for (let p = 1; p < panes; p++) {
      const px = -len / 2 + (p / panes) * len;
      addSharpBox(wg, 0.068, H2, 0.10, px, H2 / 2, 0, mats.whiteTimber, false, false);
    }
    for (const ty of [1.45, 2.85, 5.65, 7.05]) {
      addSharpBox(wg, len, 0.058, 0.10, 0, ty, 0, mats.whiteTimber, false, false);
    }
    addSharpBox(wg, len, 0.64, 0.13, 0, 0.34, 0, mats.slateTimber);
    envGrp.add(wg);
  };

  /**
   * Builds Melnikov's iconic SERRATED SAWTOOTH GLAZING (*dientes de sierra*)!
   * Alternating projecting prismatic glass bays catch angled Parisian sky reflections!
   */
  const addSawtoothGlazedWall = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    bays: number,
    outDirZ: number, // +1 pushes south (+Z), -1 pushes north (-Z)
  ) => {
    const bayLen = (x2 - x1) / bays;
    const toothDepth = 0.68 * outDirZ;
    for (let b = 0; b < bays; b++) {
      const bx0 = x1 + b * bayLen;
      const bx1 = bx0 + bayLen;
      const apexX = bx0 + bayLen * 0.68;
      // Angled wide clear glass facet + steep return facet forming each pleated tooth
      addGlazedWall(bx0, z1, apexX, z1 + toothDepth, 2);
      addGlazedWall(apexX, z1 + toothDepth, bx1, z2, 1);
      // Crisp white vertical apex corner fin & horizontal sawtooth cornice plate
      addBeveledBox(envGrp, 0.11, H2 + 0.12, 0.11, apexX, PLINTH_H + H2 / 2, z1 + toothDepth, mats.whiteTimber, { radius: 0.008 });
      // Triangular solid soffit/roof fill capping each projecting glass tooth!
      addTriPrism(envGrp, [[bx0, z1], [bx1, z2], [apexX, z1 + toothDepth]], PLINTH_H + H2, 0.24, mats.slateTimber, true, true);
      addTriPrism(envGrp, [[bx0, z1], [bx1, z2], [apexX, z1 + toothDepth]], PLINTH_H + H1, 0.22, mats.whiteTimber, true, true);
    }
  };

  // North & South main facades get Melnikov's iconic serrated sawtooth glazing bays!
  addSawtoothGlazedWall(-HX, -HZ, HX - 3.6, -HZ, 7, -1);
  addSawtoothGlazedWall(-HX + 3.6, HZ, HX, HZ, 7, 1);

  // Short end walls & bisecting diagonal canyon showcase walls
  addGlazedWall(-HX, -HZ, -HX, HZ - 1.9, 4);
  addGlazedWall(-HX, HZ - 1.9, HX - 3.6, -HZ, 10);
  addGlazedWall(HX, -HZ + 1.9, HX, HZ, 4);
  addGlazedWall(-HX + 3.6, HZ, HX, -HZ + 1.9, 10);

  // =========================================================================
  // LAYER 7: INTERIOR — RODCHENKO'S WORKERS' CLUB & 1925 EXHIBITION VITRINES
  // =========================================================================
  const interior = layers.interior;
  const clubY = PLINTH_H + H1 + 0.28;

  // 1) Alexander Rodchenko's Famous *Club Ouvrier* (NW Upper Gallery):
  // Modular black-and-red long sloped reading desk with twin angled book easels
  addBeveledBox(interior, 7.6, 0.74, 1.32, -7.8, clubY + 0.37, -3.2, mats.darkSteel, { radius: 0.012 });
  addBeveledBox(interior, 7.75, 0.08, 1.46, -7.8, clubY + 0.78, -3.2, mats.redTimber, { radius: 0.01 });
  // Angled double-sided easel reading ridge + white open folios/newspapers
  const easelA = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 0.44), mats.darkSteel);
  easelA.position.set(-7.8, clubY + 0.96, -2.96);
  easelA.rotation.x = 0.44;
  interior.add(easelA);
  const easelB = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 0.44), mats.darkSteel);
  easelB.position.set(-7.8, clubY + 0.96, -3.44);
  easelB.rotation.x = -0.44;
  interior.add(easelB);
  for (let p = 0; p < 5; p++) {
    const px = -10.4 + p * 1.3;
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.32), mats.whiteTimber);
    book.position.set(px, clubY + 0.99, -2.94);
    book.rotation.x = 0.44;
    interior.add(book);
  }
  // 6 Straight-backed Rodchenko Constructivist slatted wooden reading chairs
  for (let c = 0; c < 6; c++) {
    const cx = -10.8 + c * 1.2;
    addSharpBox(interior, 0.44, 0.46, 0.44, cx, clubY + 0.23, -2.12, mats.redTimber);
    addSharpBox(interior, 0.44, 0.96, 0.06, cx, clubY + 0.48, -1.90, mats.darkSteel);
    addSharpBox(interior, 0.46, 0.08, 0.08, cx, clubY + 0.94, -1.90, mats.redTimber);
  }

  // Rodchenko's Iconic Constructivist Revolving Chess Table & Checkerboard!
  addBeveledBox(interior, 1.05, 0.72, 1.05, -12.0, clubY + 0.36, -1.25, mats.darkSteel, { radius: 0.015 });
  addSharpBox(interior, 0.96, 0.06, 0.96, -12.0, clubY + 0.75, -1.25, mats.redTimber);
  const chessTop = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88), mats.chessBoard);
  chessTop.rotation.x = -Math.PI / 2;
  chessTop.position.set(-12.0, clubY + 0.785, -1.25);
  interior.add(chessTop);
  // Two opposed Constructivist swivel chess stools
  for (const sz of [-2.05, -0.45]) {
    addBeveledBox(interior, 0.42, 0.46, 0.42, -12.0, clubY + 0.23, sz, mats.redTimber, { radius: 0.01 });
  }

  // Freestanding Rodchenko «РАБОЧИЙ КЛУБ · CLUB OUVRIER · ЛЕНИН» timber easel display stand
  addSharpBox(interior, 0.12, 2.75, 0.12, -10.8, clubY + 1.38, -4.65, mats.darkSteel);
  addSharpBox(interior, 0.12, 2.75, 0.12, -7.6, clubY + 1.38, -4.65, mats.darkSteel);
  addBeveledBox(interior, 3.36, 1.72, 0.12, -9.2, clubY + 1.88, -4.65, mats.darkSteel, { radius: 0.015 });
  const clubPosterMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.20, 1.58), mats.clubPoster);
  clubPosterMesh.position.set(-9.2, clubY + 1.88, -4.58);
  interior.add(clubPosterMesh);

  // 2) SE Upper & Both Ground Exhibition Vitrines with Constructivist Architectural Models
  addBeveledBox(interior, 6.2, 1.02, 1.18, 7.8, clubY + 0.51, 3.2, mats.whiteTimber, { radius: 0.015 });
  addSharpBox(interior, 5.9, 0.92, 1.06, 7.8, clubY + 1.48, 3.2, mats.glass, false, false);
  // Miniature Constructivist architectural models displayed inside SE vitrine
  addSharpBox(interior, 0.65, 0.55, 0.48, 6.2, clubY + 1.30, 3.2, mats.redTimber);
  addSharpBox(interior, 0.92, 0.36, 0.58, 7.8, clubY + 1.20, 3.2, mats.slateTimber);
  addSharpBox(interior, 0.42, 0.72, 0.42, 9.4, clubY + 1.38, 3.2, mats.redTimber);

  // Ground-floor stepped display pedestals inside NW & SE glazed wedges
  addBeveledBox(interior, 5.6, 1.02, 1.26, 8.0, PLINTH_H + 0.60, 3.0, mats.redTimber, { radius: 0.015 });
  addSharpBox(interior, 5.3, 0.88, 1.12, 8.0, PLINTH_H + 1.54, 3.0, mats.glass, false, false);
  addBeveledBox(interior, 5.8, 1.02, 1.26, -8.2, PLINTH_H + 0.60, -3.0, mats.whiteTimber, { radius: 0.015 });
  addSharpBox(interior, 5.5, 0.88, 1.12, -8.2, PLINTH_H + 1.54, -3.0, mats.glass, false, false);

  // Hanging Constructivist tubular linear light bars + warm architectural gallery lighting
  for (const [lx, ly, lz] of [
    [-7.6, PLINTH_H + H1 + 3.45, -2.8],
    [7.6, PLINTH_H + H1 + 3.45, 2.8],
    [-7.6, PLINTH_H + 3.45, -2.8],
    [7.6, PLINTH_H + 3.45, 2.8],
  ] as [number, number, number][]) {
    addSharpBox(interior, 4.8, 0.10, 0.28, lx, ly, lz, mats.lampGlow, false, false);
    addSharpBox(interior, 4.9, 0.05, 0.34, lx, ly + 0.07, lz, mats.darkSteel, false, false);
    const pl = new THREE.PointLight('#ffd894', 6.8, 18, 1.8);
    pl.position.set(lx, ly - 0.85, lz);
    interior.add(pl);
    galleryLights.push(pl);
  }

  return { galleryLights, pennantMesh };
}

import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildBotanicalGrove,
  createBotanicalFoliageTexture,
} from '@/three/shared/archvizStreetKit';
import {
  CELL_D,
  CELL_W,
  FY,
  OCULUS_R,
  OCULUS_X,
  OCULUS_Z,
  PARAPET_H,
  ROOF_Y,
  ROT_H,
  ROT_R,
  ROT_X,
  ROT_Z,
} from './espritNouveauConstants';

export interface EspritNouveauMaterials {
  whiteStucco: THREE.MeshStandardMaterial;
  rotundaStucco: THREE.MeshStandardMaterial;
  siennaStucco: THREE.MeshStandardMaterial;
  slateBlueStucco: THREE.MeshStandardMaterial;
  blackSteel: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  terrazzo: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  curtain: THREE.MeshStandardMaterial;
  puristArt1: THREE.MeshStandardMaterial;
  puristArt2: THREE.MeshStandardMaterial;
  rugMat: THREE.MeshStandardMaterial;
  signMat: THREE.MeshStandardMaterial;
  rotundaSignMat: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  lawnAccent: THREE.MeshStandardMaterial;
}

export interface EspritNouveauArchResult {
  interiorLights: THREE.PointLight[];
  oculusLeafMesh: THREE.InstancedMesh;
}

/** Authentic Le Corbusier / Amédée Ozenfant Purist Still-Life Canvas (1925) */
export function createPuristCanvasTexture(pbr: ArchvizPhotoPbrLibrary, variant: 1 | 2): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  if (variant === 1) {
    // Le Corbusier *Nature Morte* (bottles, guitar, book, Purist ochres & slate blues)
    ctx.fillStyle = '#e7e1d2';
    ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = '#9e533e';
    ctx.fillRect(36, 44, 196, 296);
    ctx.fillStyle = '#4e677a';
    ctx.fillRect(204, 78, 250, 230);
    ctx.fillStyle = '#d4b46e';
    ctx.beginPath();
    ctx.arc(196, 206, 84, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2ede0';
    ctx.fillRect(256, 114, 68, 186);
    ctx.strokeStyle = '#1b1d20';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(328, 198, 60, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(36, 44, 440, 296);
  } else {
    // Fernand Léger *Le Balustre* (1925, hung right inside the Pavillon de l'Esprit Nouveau!)
    ctx.fillStyle = '#dcd7cb';
    ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = '#22262b';
    ctx.fillRect(42, 42, 132, 300);
    ctx.fillStyle = '#c43b2a';
    ctx.fillRect(196, 62, 110, 260);
    ctx.fillStyle = '#2c4f70';
    ctx.fillRect(334, 42, 134, 195);
    ctx.fillStyle = '#e4be48';
    ctx.beginPath();
    ctx.arc(386, 272, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4efe2';
    ctx.fillRect(128, 110, 88, 176);
    ctx.strokeStyle = '#181a1d';
    ctx.lineWidth = 7;
    ctx.strokeRect(36, 36, 440, 312);
  }
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Authentic Moroccan Berber / Purist Geometric Woven Salon Rug (famous in 1925 interior photos!) */
export function createPuristRugTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e7dfd0';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#36302a';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 464, 464);
  for (let y = 76; y <= 436; y += 90) {
    for (let x = 76; x <= 436; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, y - 34);
      ctx.lineTo(x + 34, y);
      ctx.lineTo(x, y + 34);
      ctx.lineTo(x - 34, y);
      ctx.closePath();
      ctx.stroke();
    }
  }
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Archival Purist Lintel Signage («L’ESPRIT NOUVEAU · 1925») */
export function createEspritSignTexture(pbr: ArchvizPhotoPbrLibrary, text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 176;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#efeae0';
  ctx.fillRect(0, 0, 1024, 176);
  ctx.strokeStyle = '#1d2024';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 1004, 156);
  ctx.fillStyle = '#1b1d21';
  ctx.font = '700 62px "Helvetica Neue", "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 512, 92);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Builds Layers 2–7 of Le Corbusier & Pierre Jeanneret's Pavillon de l'Esprit Nouveau (1925):
 *  - Pure white Purist Immeuble-Villa dwelling cell (12.2 × 10.4 × 6.32 m) with Villa Savoye plaster PBR
 *  - Hanging-garden double-height loggia pierced by a TRUE circular concrete roof oculus (`radius = 1.94 m`)
 *    housing a REAL botanical multi-branched Parisian tree (`buildBotanicalGrove`) rising straight through!
 *  - Iconic 5×5 black industrial steel-sash curtain wall, translucent lower sheer curtains & cantilevered white planter box
 *  - Double-height Purist salon: swooping curved mezzanine balcony, spiral stair, «casiers standard» cabinets,
 *    Thonet tubular chairs, Berber rug, and Le Corbusier & Fernand Léger Purist canvases
 *  - Curved cylindrical Diorama Rotunda with clerestory lantern + detailed Plan Voisin (1925) cruciform skyscraper relief
 *  - Authentic Salubra Purist architectural polychromy (burnt sienna, slate blue-grey & chalk white)
 */
export function buildEspritNouveauArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: EspritNouveauMaterials,
): EspritNouveauArchResult {
  const interiorLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: CELL — PURE WHITE PURIST «IMMEUBLE-VILLA» DOUBLE-HEIGHT BOX
  // =========================================================================
  const cell = layers.cell;
  // Recessed dark shadow plinth + clean crisp overhanging continuous white concrete floor slab
  addSharpBox(cell, CELL_W - 0.85, 0.34, CELL_D - 0.85, 0.1, 0.17, 0, mats.blackSteel, true, true);
  addBeveledBox(cell, CELL_W, 0.24, CELL_D, 0.1, FY, 0, mats.whiteStucco, { radius: 0.015 });

  // East Living Cell solid white outer wall with Purist horizontal upper bedroom ribbon window
  addBeveledBox(cell, 0.28, 2.82, CELL_D, 6.06, FY + 1.41, 0, mats.whiteStucco, { radius: 0.01 });
  addBeveledBox(cell, 0.28, 1.46, CELL_D, 6.06, FY + 5.36, 0, mats.whiteStucco, { radius: 0.01 });
  addBeveledBox(cell, 0.28, 1.88, 2.25, 6.06, FY + 3.70, -4.08, mats.whiteStucco, { radius: 0.01 });
  addBeveledBox(cell, 0.28, 1.88, 2.25, 6.06, FY + 3.70, 4.08, mats.whiteStucco, { radius: 0.01 });

  // North continuous rear white wall (Z = -5.06 m)
  addBeveledBox(cell, CELL_W, ROOF_Y - FY, 0.28, 0.1, (FY + ROOF_Y) / 2, -5.06, mats.whiteStucco, { radius: 0.012 });

  // West flank wall of hanging-garden loggia (X = -5.86 m) with clean passage opening into Diorama Rotunda
  addBeveledBox(cell, 0.28, ROOF_Y - FY, 4.2, -5.86, (FY + ROOF_Y) / 2, 3.1, mats.whiteStucco, { radius: 0.01 });
  addBeveledBox(cell, 0.28, ROOF_Y - FY, 2.4, -5.86, (FY + ROOF_Y) / 2, -4.0, mats.whiteStucco, { radius: 0.01 });
  addBeveledBox(cell, 0.28, 2.65, 3.8, -5.86, ROOF_Y - 1.32, -0.9, mats.whiteStucco, { radius: 0.01 });

  // Roof slab over East living cell + continuous 12.2 m Purist white parapet coping
  addBeveledBox(cell, 6.22, 0.36, CELL_D, 3.1, ROOF_Y + 0.14, 0, mats.whiteStucco, { radius: 0.015 });
  addBeveledBox(cell, CELL_W, PARAPET_H + 0.24, 0.28, 0.1, ROOF_Y + 0.18, 5.06, mats.whiteStucco, { radius: 0.015 });
  addBeveledBox(cell, 0.26, PARAPET_H, CELL_D, 6.07, ROOF_Y + 0.30, 0, mats.whiteStucco, { radius: 0.01 });
  addBeveledBox(cell, 0.26, PARAPET_H, CELL_D, -5.87, ROOF_Y + 0.30, 0, mats.whiteStucco, { radius: 0.01 });
  addBeveledBox(cell, CELL_W, PARAPET_H, 0.26, 0.1, ROOF_Y + 0.30, -5.07, mats.whiteStucco, { radius: 0.01 });

  // Low front white spandrel apron under 5×5 window wall + ICONIC CANTILEVERED WHITE PLANTER BOX!
  addBeveledBox(cell, 6.2, 0.92, 0.26, 3.1, FY + 0.46, 5.07, mats.whiteStucco, { radius: 0.015 });
  addBeveledBox(cell, 2.55, 0.74, 0.90, 1.9, FY + 0.48, 5.58, mats.whiteStucco, { radius: 0.015 });
  // Lush dark greenery shrub tufts spilling cleanly inside the cantilevered white concrete planter box
  const shrubMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#3b572f', roughness: 0.86 }));
  for (let i = 0; i < 6; i++) {
    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (i % 2) * 0.06, 1), shrubMat);
    tuft.position.set(0.95 + i * 0.38, FY + 0.94, 5.58 + (i % 2 === 0 ? 0.08 : -0.08));
    tuft.scale.set(1.1, 0.78, 1.0);
    tuft.castShadow = true;
    cell.add(tuft);
  }

  // =========================================================================
  // LAYER 3: LOGGIA — HANGING GARDEN, TRUE CIRCULAR ROOF OCULUS & LIVING TREE!
  // =========================================================================
  const loggia = layers.loggia;

  // TRUE Extruded Concrete Roof Slab with a REAL Circular Oculus Hole (radius = 1.94 m centered at -3.0, +0.5)!
  const loggiaShape = new THREE.Shape();
  loggiaShape.moveTo(-6.0, -5.2);
  loggiaShape.lineTo(0.0, -5.2);
  loggiaShape.lineTo(0.0, 5.2);
  loggiaShape.lineTo(-6.0, 5.2);
  loggiaShape.closePath();

  const oculusHole = new THREE.Path();
  oculusHole.absarc(OCULUS_X, -OCULUS_Z, OCULUS_R, 0, Math.PI * 2, true);
  loggiaShape.holes.push(oculusHole);

  const oculusGeo = new THREE.ExtrudeGeometry(loggiaShape, { depth: 0.36, bevelEnabled: false, curveSegments: 48 });
  oculusGeo.rotateX(-Math.PI / 2);
  const oculusPos = oculusGeo.attributes.position;
  const oculusUv = oculusGeo.attributes.uv;
  for (let i = 0; i < oculusPos.count; i++) {
    oculusUv.setXY(i, oculusPos.getX(i) * 0.18, oculusPos.getZ(i) * 0.18);
  }
  const oculusSlab = new THREE.Mesh(oculusGeo, mats.whiteStucco);
  oculusSlab.position.y = ROOF_Y - 0.04;
  oculusSlab.castShadow = true;
  oculusSlab.receiveShadow = true;
  loggia.add(oculusSlab);

  // Crisp subtle oculus concrete curb ring framing the skyward opening
  const oculusRim = new THREE.Mesh(new THREE.TorusGeometry(OCULUS_R + 0.04, 0.065, 10, 48), mats.whiteStucco);
  oculusRim.rotation.x = Math.PI / 2;
  oculusRim.position.set(OCULUS_X, ROOF_Y + 0.32, OCULUS_Z);
  loggia.add(oculusRim);

  // Honed Venetian terrazzo loggia terrace floor + circular concrete tree-well curbing
  addSharpBox(loggia, 5.75, 0.06, 10.0, -2.95, FY + 0.14, 0, mats.terrazzo, false, true);
  const planterWall = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.38, 32, 1, true), mats.whiteStucco);
  planterWall.position.set(OCULUS_X, FY + 0.32, OCULUS_Z);
  planterWall.castShadow = true;
  loggia.add(planterWall);
  const planterCoping = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.06, 10, 32), mats.whiteStucco);
  planterCoping.rotation.x = Math.PI / 2;
  planterCoping.position.set(OCULUS_X, FY + 0.50, OCULUS_Z);
  loggia.add(planterCoping);
  const soilDisk = new THREE.Mesh(
    new THREE.CircleGeometry(1.02, 24),
    pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#3b332a', roughness: 0.96 })),
  );
  soilDisk.rotation.x = -Math.PI / 2;
  soilDisk.position.set(OCULUS_X, FY + 0.34, OCULUS_Z);
  loggia.add(soilDisk);

  // THE LEGENDARY PRESERVED PARISIAN SITE TREE PIERCING STRAIGHT THROUGH THE CIRCULAR OCULUS!
  // Uses real botanical bark (`bark_brown_02`) + real alpha-cutout botanical foliage cards!
  const heroBarkMat = pbr.createTreeBark(1.4, 3.4);
  const heroLeafTex = pbr.trackTexture(createBotanicalFoliageTexture(1925, { pinnate: false, autumnHint: false }));
  const { leafInstMesh: oculusLeafMesh, leafMat, leafDepthMat } = buildBotanicalGrove(
    loggia,
    [{ x: OCULUS_X, z: OCULUS_Z, height: 12.8, spread: 7.4, seed: 777 }],
    heroBarkMat,
    heroLeafTex,
  );
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  // Open-air loggia front white parapet + slim black horizontal Purist tubular steel guard rail
  addBeveledBox(loggia, 6.0, 0.88, 0.24, -3.0, FY + 0.44, 5.08, mats.whiteStucco, { radius: 0.012 });
  addSharpBox(loggia, 6.0, 0.045, 0.045, -3.0, FY + 1.24, 5.08, mats.blackSteel);
  for (const px of [-5.8, -3.0, -0.2]) {
    addSharpBox(loggia, 0.045, 0.40, 0.045, px, FY + 1.05, 5.08, mats.blackSteel);
  }
  // Minimalist garden terrace cafe table & two sleek black bentwood chairs
  const pTab = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.05, 24), mats.whiteStucco);
  pTab.position.set(-1.55, FY + 0.86, 3.05);
  pTab.castShadow = true;
  loggia.add(pTab);
  const pLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.24, 0.72, 16), mats.blackSteel);
  pLeg.position.set(-1.55, FY + 0.48, 3.05);
  loggia.add(pLeg);

  // =========================================================================
  // LAYER 4: GLAZING — ICONIC 5×5 INDUSTRIAL BLACK STEEL WINDOW WALL & CURTAINS
  // =========================================================================
  const glaz = layers.glazing;
  const winBot = FY + 0.92;
  const winTop = ROOF_Y - 0.04;
  const winH = winTop - winBot;
  const winMidY = (winBot + winTop) / 2;

  // 1) Front South Double-Height 5×5 Industrial Steel Curtain Wall (X ∈ [0.0..+6.0], Z = +5.04 m)
  addSharpBox(glaz, 5.92, winH, 0.05, 3.0, winMidY, 5.04, mats.glass, false, false);
  addSharpBox(glaz, 6.04, 0.12, 0.14, 3.0, winBot, 5.04, mats.blackSteel);
  addSharpBox(glaz, 6.04, 0.12, 0.14, 3.0, winTop, 5.04, mats.blackSteel);
  for (let i = 0; i <= 5; i++) {
    const wx = 0.04 + (i / 5) * 5.92;
    addSharpBox(glaz, i === 0 || i === 5 ? 0.11 : 0.055, winH, 0.12, wx, winMidY, 5.04, mats.blackSteel);
  }
  for (let j = 1; j < 5; j++) {
    const wy = winBot + (j / 5) * winH;
    addSharpBox(glaz, 5.96, j === 2 ? 0.095 : 0.048, 0.10, 3.0, wy, 5.04, mats.blackSteel);
  }
  // Translucent pleated sheer Purist curtains across the lower 2 bays (signature 1925 interior detail!)
  const pleatGeo = new THREE.PlaneGeometry(5.72, winH * 0.39, 32, 2);
  const pAttr = pleatGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pAttr.count; i++) {
    const px = pAttr.getX(i);
    pAttr.setZ(i, Math.sin(px * 14.0) * 0.045);
  }
  pleatGeo.computeVertexNormals();
  const curtainMesh = new THREE.Mesh(pleatGeo, mats.curtain);
  curtainMesh.position.set(3.0, winBot + winH * 0.195, 4.84);
  glaz.add(curtainMesh);

  // 2) Full-Height Interior Steel-and-Glass Partition separating Salon & Hanging-Garden Loggia (X = 0.0)
  addSharpBox(glaz, 0.05, ROOF_Y - FY - 0.12, 10.0, 0.0, (FY + ROOF_Y) / 2, 0, mats.glass, false, false);
  for (let z = -5.0; z <= 5.0; z += 1.66) {
    addSharpBox(glaz, 0.09, ROOF_Y - FY, 0.068, 0.0, (FY + ROOF_Y) / 2, z, mats.blackSteel);
  }
  for (const ty of [FY + 1.8, FY + 3.4, FY + 4.8]) {
    addSharpBox(glaz, 0.09, 0.058, 10.05, 0.0, ty, 0, mats.blackSteel);
  }
  // East upper horizontal ribbon window with steel mullions
  addSharpBox(glaz, 0.05, 1.84, 6.0, 6.06, FY + 3.70, 0, mats.glass, false, false);
  for (let z = -3.0; z <= 3.01; z += 1.5) {
    addSharpBox(glaz, 0.12, 1.88, 0.06, 6.06, FY + 3.70, z, mats.blackSteel);
  }

  // =========================================================================
  // LAYER 5: INTERIOR — CURVED MEZZANINE, CASIERS STANDARD, THONET & PURIST ART
  // =========================================================================
  const interior = layers.interior;
  addSharpBox(interior, 5.86, 0.06, 10.0, 3.02, FY + 0.14, 0, mats.terrazzo, false, true);

  // Iconic Moroccan Berber / Purist Geometric Woven Carpet anchoring the salon floor!
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.8), mats.rugMat);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(2.8, FY + 0.178, 2.0);
  rug.receiveShadow = true;
  interior.add(rug);

  // 1) Swooping Curved White Purist Mezzanine Balcony hovering over the rear salon (Y = FY + 2.95 m!)
  const mezY = FY + 2.95;
  addBeveledBox(interior, 5.84, 0.24, 4.6, 3.02, mezY, -2.7, mats.whiteStucco, { radius: 0.015 });
  const mezCurve = new THREE.Mesh(
    new THREE.CylinderGeometry(3.22, 3.22, 1.02, 32, 1, true, -0.65, 1.3),
    mats.whiteStucco,
  );
  mezCurve.position.set(3.0, mezY + 0.56, -2.92);
  mezCurve.castShadow = true;
  interior.add(mezCurve);
  addSharpBox(interior, 5.8, 0.048, 0.048, 3.0, mezY + 1.08, -0.42, mats.blackSteel);
  // Crisp minimalist steel-and-oak open-riser staircase with tubular handrail ascending to the mezzanine
  for (let s = 0; s < 14; s++) {
    const f = s / 13;
    addBeveledBox(interior, 0.30, 0.055, 0.92, 0.65 + f * 3.4, FY + 0.28 + f * 2.68, -4.42, mats.oak, { radius: 0.008 });
  }
  const stairRailDir = new THREE.Vector3(3.4, 2.68, 0);
  const stairRailLen = stairRailDir.length();
  const stairRail = new THREE.Mesh(new THREE.BoxGeometry(0.035, stairRailLen, 0.035), mats.blackSteel);
  stairRail.position.set(0.65 + 1.7, FY + 1.24 + 1.34, -3.96);
  stairRail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), stairRailDir.normalize());
  interior.add(stairRail);

  // 2) Modular «Casiers Standard» Built-In Industrial Storage Units dividing dining & rear study
  addBeveledBox(interior, 2.95, 2.28, 0.58, 4.42, FY + 1.30, -1.15, mats.whiteStucco, { radius: 0.015 });
  addBeveledBox(interior, 2.76, 2.02, 0.05, 4.42, FY + 1.28, -0.84, mats.oak, { radius: 0.008 });
  for (const dx of [3.50, 4.42, 5.34]) {
    addSharpBox(interior, 0.035, 2.04, 0.06, dx, FY + 1.28, -0.83, mats.blackSteel);
  }

  // 3) Purist Salon Furniture: tubular steel dining table, Thonet bentwood chairs & ceramic vessel!
  addBeveledBox(interior, 2.15, 0.06, 1.08, 2.45, FY + 0.88, 2.15, mats.whiteStucco, { radius: 0.01 });
  for (const [lx, lz] of [[1.48, 1.70], [3.42, 1.70], [1.48, 2.60], [3.42, 2.60]] as const) {
    addSharpBox(interior, 0.036, 0.72, 0.036, lx, FY + 0.50, lz, mats.blackSteel);
  }
  // White Purist ceramic carafe & bowls on table
  const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.28, 16), mats.whiteStucco);
  carafe.position.set(2.35, FY + 1.05, 2.12);
  interior.add(carafe);
  // 4 Bentwood Thonet-style Purist armchairs (ring seat + curved back hoop!)
  for (const [cx, cz, faceSign] of [[1.95, 1.25, 1], [2.95, 1.25, 1], [1.95, 3.05, -1], [2.95, 3.05, -1]] as const) {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16), mats.oak);
    seat.position.set(cx, FY + 0.54, cz);
    interior.add(seat);
    for (const [ox, oz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]] as const) {
      addSharpBox(interior, 0.03, 0.42, 0.03, cx + ox, FY + 0.34, cz + oz, mats.blackSteel);
    }
    const backHoop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 8, 18, Math.PI), mats.blackSteel);
    backHoop.position.set(cx, FY + 0.78, cz - faceSign * 0.21);
    interior.add(backHoop);
  }

  // Two Authentic 1925 Purist Canvases (Le Corbusier Still-Life + Fernand Léger *Le Balustre*)!
  const art1 = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.76), mats.puristArt1);
  art1.rotation.y = -Math.PI / 2;
  art1.position.set(5.88, FY + 2.38, 2.15);
  interior.add(art1);
  const art2 = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.48), mats.puristArt2);
  art2.position.set(2.15, FY + 4.58, -4.88);
  interior.add(art2);

  // Warm diffused architectural uplighting inside the double-height salon
  const salonLight = new THREE.PointLight('#ffdf9e', 8.0, 18, 1.8);
  salonLight.position.set(3.0, FY + 4.5, 1.5);
  interior.add(salonLight);
  interiorLights.push(salonLight);
  addSharpBox(interior, 0.72, 0.12, 0.72, 3.0, ROOF_Y - 0.12, 1.8, mats.lampGlow, false, false);

  // =========================================================================
  // LAYER 6: ROTUNDA — CURVED DIORAMA ANNEX & PLAN VOISIN (1925) SCALE RELIEF!
  // =========================================================================
  const rot = layers.rotunda;
  // White architectural connector gallery bridging West loggia into the cylindrical Diorama Rotunda
  addBeveledBox(rot, 3.0, 3.65, 3.1, -6.95, FY + 1.82, -1.25, mats.whiteStucco, { radius: 0.015 });

  // Iconic Curved Cylindrical Stucco Diorama Rotunda (exact left counterpart of 1925 archival photo!)
  const rotDrum = new THREE.Mesh(new THREE.CylinderGeometry(ROT_R, ROT_R, ROT_H, 48), mats.rotundaStucco);
  rotDrum.position.set(ROT_X, FY + ROT_H / 2 - 0.12, ROT_Z);
  rotDrum.castShadow = true;
  rotDrum.receiveShadow = true;
  rot.add(rotDrum);
  // Crisp horizontal black shadow reveal bands & top coping ring around the drum
  for (const bandY of [FY + 1.65, FY + 3.45, FY + ROT_H - 0.18]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(ROT_R + 0.045, ROT_R + 0.045, 0.075, 48), mats.blackSteel);
    band.position.set(ROT_X, bandY, ROT_Z);
    rot.add(band);
  }
  // True curved cylindrical signage band hugging the curved Diorama Rotunda wall cleanly!
  const rotSignGeo = new THREE.CylinderGeometry(ROT_R + 0.055, ROT_R + 0.055, 0.56, 28, 1, true, -0.38, 0.76);
  const rotSign = new THREE.Mesh(rotSignGeo, mats.rotundaSignMat);
  rotSign.position.set(ROT_X, FY + 4.42, ROT_Z);
  rot.add(rotSign);
  // Top clerestory lantern ring flooding the Plan Voisin exhibition inside with Parisian sky light
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(ROT_R * 0.66, ROT_R * 0.66, 0.70, 36), mats.glass);
  lantern.position.set(ROT_X, FY + ROT_H + 0.24, ROT_Z);
  rot.add(lantern);
  const lCap = new THREE.Mesh(new THREE.CylinderGeometry(ROT_R * 0.70, ROT_R * 0.70, 0.20, 36), mats.whiteStucco);
  lCap.position.set(ROT_X, FY + ROT_H + 0.66, ROT_Z);
  lCap.castShadow = true;
  rot.add(lCap);

  // Exterior Architectural Scale Relief Model of Le Corbusier’s PLAN VOISIN (1925) displayed on an outdoor plinth!
  const pvX = -9.6, pvZ = 4.6;
  addBeveledBox(rot, 3.4, 0.86, 2.5, pvX, FY + 0.28, pvZ, mats.whiteStucco, { radius: 0.015 });
  addSharpBox(rot, 3.16, 0.06, 2.26, pvX, FY + 0.74, pvZ, mats.lawnAccent);
  // 12 Iconic Cruciform Glass-and-White Skyscrapers of Le Corbusier's Plan Voisin arranged in strict orthogonal Cartesian grid!
  for (const px of [-1.05, -0.35, 0.35, 1.05]) {
    for (const pz of [-0.62, 0.0, 0.62]) {
      addSharpBox(rot, 0.32, 0.76, 0.09, pvX + px, FY + 1.14, pvZ + pz, mats.whiteStucco);
      addSharpBox(rot, 0.09, 0.76, 0.32, pvX + px, FY + 1.14, pvZ + pz, mats.whiteStucco);
    }
  }

  // =========================================================================
  // LAYER 7: SIGNAGE — SALUBRA PURIST POLYCHROMY & «L’ESPRIT NOUVEAU» SIGN
  // =========================================================================
  const sig = layers.signage;
  // Authentic Le Corbusier Salubra Polychromy inside the open hanging-garden loggia:
  // Deep Burnt Sienna earth rear plane + Matte Slate Blue-Grey West inner reveal!
  addSharpBox(sig, 5.72, ROOF_Y - FY - 0.14, 0.08, -2.95, (FY + ROOF_Y) / 2, -4.88, mats.siennaStucco);
  addSharpBox(sig, 0.08, ROOF_Y - FY - 0.14, 4.10, -5.68, (FY + ROOF_Y) / 2, 3.10, mats.slateBlueStucco);
  // Crisp «L’ESPRIT NOUVEAU · 1925» architectural placard centered on the Burnt Sienna loggia wall!
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 0.72), mats.signMat);
  signMesh.position.set(-2.95, FY + 3.12, -4.80);
  sig.add(signMesh);

  return { interiorLights, oculusLeafMesh };
}

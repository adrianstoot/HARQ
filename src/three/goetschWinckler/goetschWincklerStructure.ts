import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { HIGH_Y, LOW_Y, SLAB_TOP, USONIAN_MOD } from './goetschWincklerConstants';

export interface GoetschWincklerMaterials {
  cherokeeSlab: THREE.MeshStandardMaterial;
  redwoodWall: THREE.MeshStandardMaterial;
  redwoodTrim: THREE.MeshStandardMaterial;
  plywoodCeil: THREE.MeshStandardMaterial;
  redBrick: THREE.MeshStandardMaterial;
  roofTar: THREE.MeshStandardMaterial;
  gravel: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  fabric: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  hearthGlow: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  easelArt: THREE.MeshStandardMaterial;
}

export interface GoetschWincklerArchResult {
  warmLights: THREE.PointLight[];
  hearthLight: THREE.PointLight;
  flameMesh: THREE.Mesh;
}

/** Authentic Frank Lloyd Wright Pigmented "Cherokee Red" 4×4 ft Scored Radiant Concrete Slab Texture */
export function createCherokeeRedTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#823b2e';
  ctx.fillRect(0, 0, S, S);

  // Subtle hand-troweled mineral mottling
  let seed = 9103;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 180; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const r = 24 + rnd() * 88;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(164,84,66,0.14)' : 'rgba(66,26,20,0.14)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  // Crisp 4×4 ft (1.22 m) Usonian recessed unit module score lines (4×4 grid per tile!)
  const step = S / 4;
  ctx.strokeStyle = 'rgba(42,18,14,0.72)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 4; i++) {
    const p = i * step;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(S, p); ctx.stroke();
  }
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 2);
  tex.anisotropy = 8;
  return tex;
}

/** Authentic 1940s Michigan Abstract Modernist Painting for Professors Goetsch & Winckler's Studio Easel */
export function createStudioEaselArtTexture(pbr: ArchvizPhotoPbrLibrary): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e5dcc8';
  ctx.fillRect(0, 0, 512, 384);
  // Warm Midwestern Prairie geometric abstraction (ochre, terracotta, sage & pine)
  ctx.fillStyle = '#5c724d';
  ctx.fillRect(28, 195, 456, 160);
  ctx.fillStyle = '#b45a3c';
  ctx.fillRect(58, 130, 260, 118);
  ctx.fillStyle = '#d9a444';
  ctx.beginPath();
  ctx.arc(368, 128, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3d46';
  ctx.fillRect(190, 96, 110, 180);
  ctx.strokeStyle = '#2b221c';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 344);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Helper building an authentic Usonian horizontal board-and-batten timber wall with real 3D recessed shadow reveals! */
function addBoardAndBattenWall(
  grp: THREE.Group,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  boardMat: THREE.Material,
  battenMat: THREE.Material,
) {
  // Solid recessed dark batten core
  addSharpBox(grp, w, h, d, x, y, z, battenMat, true, true);
  // True 3D projecting horizontal redwood/cypress boards (32 cm courses with 3 cm recessed shadow joints!)
  const courseH = 0.31;
  const nCourses = Math.max(2, Math.round(h / courseH));
  const stepH = h / nCourses;
  const alongX = w >= d;
  for (let i = 0; i < nCourses; i++) {
    const cy = y - h / 2 + (i + 0.5) * stepH;
    if (alongX) {
      addBeveledBox(grp, w + 0.01, stepH - 0.038, d + 0.036, x, cy, z, boardMat, { radius: 0.006 });
    } else {
      addBeveledBox(grp, w + 0.036, stepH - 0.038, d + 0.01, x, cy, z, boardMat, { radius: 0.006 });
    }
  }
}

/**
 * Builds Layers 2–7 of Frank Lloyd Wright's Goetsch-Winckler House (1940, Okemos, Michigan):
 *  - Continuous Cherokee Red scored 4×4 ft radiant-heated concrete mat + sunlit South woodland lanai
 *  - Monumental red common-brick hearth chimney (4.60 m), live flickering fireplace & brick carport windbreak
 *  - True 3D horizontal board-and-batten redwood/cypress sandwich walls with real recessed shadow joints
 *  - Two-tier stepped cantilevered flat roofs with authentic 3-step Wright fascia & 6.2 m unsupported carport
 *  - Continuous 87 cm clerestory glass ribbons & full-height South French glass doors onto the ravine
 *  - Complete Usonian art-professor interior: cantilevered dining table, 4 origami plywood chairs, built-in
 *    redwood banquette, professors' studio easel & painting, and 4×4 ft gridded plywood ceiling!
 */
export function buildGoetschWincklerArchitecture(
  layers: Record<string, THREE.Group>,
  mats: GoetschWincklerMaterials,
): GoetschWincklerArchResult {
  const warmLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: SLAB — CHEROKEE RED RADIANT CONCRETE MAT (4×4 ft MODULE!)
  // =========================================================================
  const slab = layers.slab;
  addBeveledBox(slab, 23.8, SLAB_TOP, 7.8, -0.3, SLAB_TOP / 2, -0.3, mats.cherokeeSlab, { radius: 0.015 });
  // Sunlit South outdoor garden lanai extending seamlessly from the Living/Art Studio!
  addBeveledBox(slab, 11.4, 0.20, 3.9, -4.6, 0.10, -5.85, mats.cherokeeSlab, { radius: 0.015 });
  // Flushed crushed-gravel carport apron on East end (X ∈ [+5.2..+12.0])
  addSharpBox(slab, 6.9, 0.16, 7.6, 8.6, 0.08, -0.2, mats.gravel, false, true);

  // =========================================================================
  // LAYER 3: BRICK — CENTRAL HEARTH CHIMNEY, WORKSPACE CORE & CARPORT PIER
  // =========================================================================
  const brick = layers.brick;
  // 1) Monumental Central Red-Brick Hearth & Chimney Stack (X ∈ [+1.2..+3.8], Z ∈ [-1.2..+1.8], Y = 4.62 m!)
  addBeveledBox(brick, 2.6, 4.46, 2.9, 2.5, 2.40, 0.35, mats.redBrick, { radius: 0.015 });
  // Limestone chimney coping cap sealing the masonry stack cleanly
  addBeveledBox(brick, 2.74, 0.12, 3.04, 2.5, 4.66, 0.35, mats.gravel, { radius: 0.015 });
  // True 3D Recessed Brick Firebox Opening facing West straight into the Living/Art Studio!
  // Soot-black fireback recess + projecting brick firebox cheeks & lintel framing the open hearth
  addSharpBox(brick, 0.06, 1.14, 1.50, 1.19, 0.92, 0.2, mats.roofTar);
  addBeveledBox(brick, 0.26, 1.24, 0.24, 1.08, 0.94, -0.62, mats.redBrick, { radius: 0.01 });
  addBeveledBox(brick, 0.26, 1.24, 0.24, 1.08, 0.94, 1.02, mats.redBrick, { radius: 0.01 });
  addBeveledBox(brick, 0.28, 0.22, 1.88, 1.08, 1.56, 0.2, mats.redBrick, { radius: 0.01 });
  // Visible charred oak firewood logs, glowing red-amber ember bed & LIVE flickering flames!
  addSharpBox(brick, 0.22, 0.08, 1.10, 1.06, 0.48, 0.2, mats.hearthGlow, false, false);
  for (const [lz, rotZ] of [[-0.24, 0.14], [0.02, -0.08], [0.26, 0.18]] as const) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.68, 10), mats.darkSteel);
    log.rotation.x = Math.PI / 2;
    log.rotation.z = rotZ;
    log.position.set(1.06, 0.56, 0.2 + lz);
    brick.add(log);
  }
  const flameMesh = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 8), mats.hearthGlow);
  flameMesh.position.set(1.06, 0.80, 0.2);
  flameMesh.scale.set(0.65, 1.0, 2.0);
  brick.add(flameMesh);
  // Raised red-brick hearth ledge projecting smoothly into the living room
  addBeveledBox(brick, 0.78, 0.22, 2.25, 0.90, SLAB_TOP + 0.11, 0.2, mats.redBrick, { radius: 0.012 });

  // 2) Solid Red-Brick Carport Storage Utility & Windbreak Pier (X ∈ [+4.2..+7.6], Z ∈ [-0.8..+2.8])
  addBeveledBox(brick, 3.4, 2.46, 3.4, 5.9, 1.44, 1.0, mats.redBrick, { radius: 0.015 });
  // Low red-brick planter retaining wall beneath the North bedroom wing & along entry drive!
  addBeveledBox(brick, 7.2, 0.62, 0.42, -5.8, 0.48, 3.42, mats.redBrick, { radius: 0.012 });
  addBeveledBox(brick, 6.2, 0.54, 0.34, -2.5, 0.24, 5.65, mats.redBrick, { radius: 0.012 });

  // =========================================================================
  // LAYER 4: CYPRESS — TRUE 3D HORIZONTAL BOARD-AND-BATTEN REDWOOD WALLS!
  // =========================================================================
  const cypress = layers.cypress;
  // North street-facing privacy wall (stopped at Y = 2.10 m for continuous privacy clerestory above!)
  addBoardAndBattenWall(cypress, 11.4, 1.86, 0.24, -6.2, 1.17, 3.35, mats.redwoodWall, mats.redwoodTrim);
  // Freestanding redwood privacy baffle screen flanking the entrance walk
  addBoardAndBattenWall(cypress, 1.50, 2.16, 0.24, 0.45, 1.24, 4.45, mats.redwoodWall, mats.redwoodTrim);
  // West Bedroom Wing end wall & South partial bedroom wall
  addBoardAndBattenWall(cypress, 0.24, 2.44, 7.2, -11.9, 1.46, -0.2, mats.redwoodWall, mats.redwoodTrim);
  addBoardAndBattenWall(cypress, 4.8, 1.86, 0.24, -9.5, 1.17, -3.75, mats.redwoodWall, mats.redwoodTrim);
  // Far East Carport Garden Screen Wall seated solidly on a grounded brick foundation curb!
  addBeveledBox(cypress, 0.34, 0.32, 5.5, 12.6, 0.10, -2.6, mats.redBrick, { radius: 0.01 });
  addBoardAndBattenWall(cypress, 0.24, 2.48, 5.4, 12.6, 1.44, -2.6, mats.redwoodWall, mats.redwoodTrim);
  // Interior Workspace / Bedroom Wing Cypress Partitions
  addBoardAndBattenWall(cypress, 0.20, 2.44, 5.2, -6.6, 1.46, 0.6, mats.redwoodWall, mats.redwoodTrim);
  addBoardAndBattenWall(cypress, 5.2, 2.44, 0.20, -9.2, 1.46, 0.4, mats.redwoodWall, mats.redwoodTrim);

  // =========================================================================
  // LAYER 5: ROOF — TWO-TIER STEPPED FLAT ROOFS (3-STEP WRIGHT FASCIA!) & CARPORT
  // =========================================================================
  const roof = layers.roof;
  /** Helper adding a Wright Usonian 3-step horizontal laminated redwood fascia + 4 ft gridded plywood soffit! */
  const addUsonianRoofPlane = (w: number, d: number, cx: number, ySoffit: number, cz: number) => {
    // Warm 4×4 ft plywood underside soffit
    addSharpBox(roof, w, 0.16, d, cx, ySoffit + 0.08, cz, mats.plywoodCeil, true, true);
    // Authentic Wright 3-step terraced redwood edge fascia (horizontal shadow reveals!)
    addBeveledBox(roof, w + 0.12, 0.11, d + 0.12, cx, ySoffit + 0.16, cz, mats.redwoodWall, { radius: 0.008 });
    addBeveledBox(roof, w + 0.24, 0.10, d + 0.24, cx, ySoffit + 0.26, cz, mats.redwoodTrim, { radius: 0.008 });
    addBeveledBox(roof, w + 0.34, 0.09, d + 0.34, cx, ySoffit + 0.35, cz, mats.redwoodWall, { radius: 0.008 });
    // Built-up dark tar-and-gravel roof deck
    addSharpBox(roof, w - 0.12, 0.06, d - 0.12, cx, ySoffit + 0.41, cz, mats.roofTar, false, true);
    // Crisp 4 ft (1.22 m) recessed ceiling batten lines running underneath the soffit!
    const nX = Math.floor(w / USONIAN_MOD);
    for (let i = 1; i < nX; i++) {
      const bx = cx - w / 2 + i * USONIAN_MOD;
      addSharpBox(roof, 0.04, 0.03, d - 0.2, bx, ySoffit - 0.01, cz, mats.redwoodTrim, false, false);
    }
  };

  // 1) Dramatic 6.2 m Unsupported Cantilevered Carport Canopy (East) + West Bedroom Wing Flat Roof (Y = LOW_Y = 2.68 m)
  addUsonianRoofPlane(10.4, 8.8, 8.5, LOW_Y, 1.1);
  addUsonianRoofPlane(8.0, 10.2, -9.7, LOW_Y, -0.1);
  // 2) Soaring Living/Art-Studio & Workspace Flat Roof (Y = HIGH_Y = 3.55 m, 87 cm clerestory step!)
  addUsonianRoofPlane(12.8, 10.8, -0.9, HIGH_Y, -0.4);

  // =========================================================================
  // LAYER 6: GLAZING — CONTINUOUS CLERESTORY RIBBONS & SOUTH FRENCH DOORS
  // =========================================================================
  const glaz = layers.glazing;
  // 1) Continuous 87 cm Upper Clerestory Ribbon Windows wrapping beneath the High Living-Studio Roof!
  addSharpBox(glaz, 10.4, 0.86, 0.045, -1.2, 3.11, 3.35, mats.glass, false, false);
  addSharpBox(glaz, 10.4, 0.86, 0.045, -1.2, 3.11, -3.75, mats.glass, false, false);
  addSharpBox(glaz, 0.045, 0.86, 7.1, -6.5, 3.11, -0.2, mats.glass, false, false);
  for (let cx = -6.2; cx <= 3.85; cx += 0.92) {
    addSharpBox(glaz, 0.06, 0.88, 0.11, cx, 3.11, 3.35, mats.redwoodTrim);
    addSharpBox(glaz, 0.06, 0.88, 0.11, cx, 3.11, -3.75, mats.redwoodTrim);
  }
  // Lower North Bedroom-Wing Privacy Clerestory Strip (Y = 2.10 -> 2.68 m)
  addSharpBox(glaz, 10.8, 0.58, 0.045, -6.2, 2.39, 3.35, mats.glass, false, false);
  for (let cx = -11.4; cx <= -1.2; cx += 0.85) {
    addSharpBox(glaz, 0.05, 0.60, 0.09, cx, 2.39, 3.35, mats.redwoodTrim);
  }

  // 2) Full-Height South Floor-to-Ceiling French Glass Doors opening the Living/Art Studio onto the wooded lanai!
  addSharpBox(glaz, 10.2, 2.52, 0.045, -1.5, 1.48, -3.75, mats.glass, false, false);
  for (let dx = -6.6; dx <= 3.62; dx += 1.275) {
    addSharpBox(glaz, 0.08, 2.56, 0.13, dx, 1.48, -3.75, mats.redwoodTrim);
  }
  addSharpBox(glaz, 10.3, 0.075, 0.13, -1.5, 2.68, -3.75, mats.redwoodTrim);
  // 3) Glazed Usonian Redwood Entry Door & Sidelight enclosing the foyer between brick hearth & North privacy wall!
  addSharpBox(glaz, 0.045, 2.44, 1.60, 1.22, 1.46, 2.55, mats.glass, false, false);
  addSharpBox(glaz, 0.08, 2.48, 0.08, 1.22, 1.46, 1.78, mats.redwoodTrim);
  addSharpBox(glaz, 0.08, 2.48, 0.08, 1.22, 1.46, 2.58, mats.redwoodTrim);
  addSharpBox(glaz, 0.08, 2.48, 0.08, 1.22, 1.46, 3.35, mats.redwoodTrim);
  addSharpBox(glaz, 0.08, 0.08, 1.62, 1.22, 2.66, 2.55, mats.redwoodTrim);
  addSharpBox(glaz, 0.08, 0.42, 1.62, 1.22, 0.45, 2.55, mats.redwoodWall);

  // =========================================================================
  // LAYER 7: INTERIOR — LIVING/ART STUDIO, BUILT-IN BANQUETTE, TABLE & EASEL!
  // =========================================================================
  const interior = layers.interior;

  // 1) Wright’s Iconic Cantilevered Built-In Plywood Dining Table projecting right from the Brick Hearth Pier!
  addBeveledBox(interior, 2.48, 0.075, 1.06, 0.15, 0.96, -1.85, mats.plywoodCeil, { radius: 0.01 });
  addBeveledBox(interior, 0.14, 0.72, 0.84, 0.85, 0.60, -1.85, mats.redwoodTrim, { radius: 0.01 });
  // 4 Origami-inspired Usonian Plywood Dining Chairs
  for (const [cx, cz] of [[-0.5, -1.15], [0.5, -1.15], [-0.5, -2.55], [0.5, -2.55]] as const) {
    addBeveledBox(interior, 0.44, 0.44, 0.44, cx, 0.46, cz, mats.redwoodTrim, { radius: 0.008 });
    addBeveledBox(interior, 0.44, 0.86, 0.06, cx, 0.68, cz + (cz < -1.8 ? -0.2 : 0.2), mats.redwoodTrim, { radius: 0.008 });
  }

  // 2) Built-In L-Shaped Redwood Living Banquette, Warm Cushions & Low Usonian Coffee Table facing the Hearth!
  addBeveledBox(interior, 3.85, 0.42, 0.94, -3.4, 0.45, 2.45, mats.redwoodTrim, { radius: 0.012 });
  addBeveledBox(interior, 3.74, 0.16, 0.84, -3.4, 0.74, 2.45, mats.fabric, { radius: 0.025 });
  addBeveledBox(interior, 3.74, 0.46, 0.15, -3.4, 0.96, 2.84, mats.fabric, { radius: 0.025 });
  addBeveledBox(interior, 1.85, 0.36, 0.96, -3.2, 0.42, 0.65, mats.plywoodCeil, { radius: 0.01 });

  // 3) Professors Goetsch & Winckler's Art Studio Worktable & Wooden Painter's Easel with Modernist Canvas!
  addBeveledBox(interior, 2.15, 0.07, 0.98, -4.9, 0.96, -2.4, mats.plywoodCeil, { radius: 0.01 });
  for (const [lx, lz] of [[-5.85, -1.96], [-3.95, -1.96], [-5.85, -2.84], [-3.95, -2.84]] as const) {
    addSharpBox(interior, 0.06, 0.72, 0.06, lx, 0.60, lz, mats.redwoodTrim);
  }
  // Wooden artist's easel in sunlit SW studio bay displaying a modernist canvas
  const easelGrp = new THREE.Group();
  easelGrp.position.set(-5.8, SLAB_TOP, -0.6);
  easelGrp.rotation.y = 0.68;
  addSharpBox(easelGrp, 0.05, 1.65, 0.05, -0.32, 0.82, 0, mats.redwoodTrim);
  addSharpBox(easelGrp, 0.05, 1.65, 0.05, 0.32, 0.82, 0, mats.redwoodTrim);
  addSharpBox(easelGrp, 0.90, 0.05, 0.08, 0, 0.76, 0.04, mats.redwoodTrim);
  const artCanvas = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.68), mats.easelArt);
  artCanvas.position.set(0, 1.14, 0.06);
  easelGrp.add(artCanvas);
  interior.add(easelGrp);

  // 4) Warm Recessed Usonian Plywood Light Deck & Cozy Live Flickering Fireplace Glow!
  addSharpBox(interior, 5.4, 0.06, 0.52, -2.2, HIGH_Y - 0.06, 0.4, mats.lampGlow, false, false);
  const hearthLight = new THREE.PointLight('#ff923c', 7.5, 15, 1.8);
  hearthLight.position.set(0.35, 1.15, 0.2);
  interior.add(hearthLight);
  const studioLight = new THREE.PointLight('#ffe0a4', 6.5, 18, 1.8);
  studioLight.position.set(-3.2, 2.75, -0.4);
  interior.add(studioLight);
  warmLights.push(hearthLight, studioLight);

  return { warmLights, hearthLight, flameMesh };
}

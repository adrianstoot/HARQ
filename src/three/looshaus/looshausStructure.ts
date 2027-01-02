import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { BASE_H, LOOS_D, LOOS_W, ROOF_H, SHAFT_H, WALL_T } from './looshausConstants';

export interface LooshausMaterials {
  whiteStucco: THREE.MeshStandardMaterial;
  cipollinoBase: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  mahogany: THREE.MeshStandardMaterial;
  marbleFloor: THREE.MeshStandardMaterial;
  whiteMullion: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  darkGlass: THREE.MeshStandardMaterial;
  foliageGreen: THREE.MeshStandardMaterial;
}

export interface LooshausArchResult {
  interiorLights: THREE.PointLight[];
}

/**
 * Builds Layers 2–7 of Adolf Loos's Looshaus — Goldman & Salatsch Building (Michaelerplatz 3, Vienna, 1909–1911):
 *  - Pioneering Viennese reinforced-concrete internal skeleton & open-span tailoring floor slabs
 *  - Monumental two-story Euboean green Cipollino marble base with recessed entry loggia & 4 monolithic Tuscan columns
 *  - Prominent patinated copper-clad steel lintel & 5 projecting English multi-pane mezzanine bow bay windows
 *  - Stark unornamented white residential shaft ("Das Haus ohne Augenbrauen") with flush windows & bronze flower boxes
 *  - Patinated verdigris copper Viennese mansard roof with standing seams & dormers
 *  - Goldman & Salatsch bespoke tailoring salon in glossy mahogany, checkerboard marble, brass & split-level stairs
 */
export function buildLooshausArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: LooshausMaterials,
): LooshausArchResult {
  const interiorLights: THREE.PointLight[] = [];
  const FZ = LOOS_D / 2;

  // =========================================================================
  // LAYER 2: PIONEERING REINFORCED-CONCRETE INTERNAL SKELETON (EISENBETON)
  // =========================================================================
  const str = layers.structure;
  // Ground podium slab (+0.32 m) + Mezzanine slab (leaving front display atrium open!) + 4 residential slabs
  addSharpBox(str, LOOS_W - 0.4, 0.32, LOOS_D - 0.4, 0, 0.16, 0, mats.concrete);
  addSharpBox(str, LOOS_W - 1.0, 0.28, 12.6, 0, 4.72, -4.0, mats.concrete);
  addSharpBox(str, LOOS_W - 0.6, 0.32, LOOS_D - 0.6, 0, BASE_H - 0.16, 0, mats.concrete);
  for (let f = 1; f <= 4; f++) {
    addSharpBox(str, LOOS_W - 0.8, 0.28, LOOS_D - 0.8, 0, BASE_H + f * 3.5, 0, mats.concrete);
  }
  // Internal reinforced-concrete structural column grid carrying all 4 residential stories!
  for (const cx of [-8.2, -2.8, 2.8, 8.2]) {
    for (const cz of [-6.8, 0.2, 6.4]) {
      addSharpBox(str, 0.48, BASE_H + SHAFT_H - 0.4, 0.48, cx, (BASE_H + SHAFT_H) / 2, cz, mats.concrete);
    }
  }

  // =========================================================================
  // LAYER 3: EUBOEAN GREEN CIPOLLINO MARBLE BASE & 4 TUSCAN MONOLITH COLUMNS
  // =========================================================================
  const base = layers.cipollinoBase;
  // Dark bronze-granite plinth band grounding the marble base
  addBeveledBox(base, LOOS_W + 0.24, 0.56, LOOS_D + 0.24, 0, 0.28, 0, mats.bronze, { radius: 0.015 });

  // Front Michaelerplatz Cipollino Facade (+Z) — Deep recessed entry loggia X ∈ [-6.2, +6.2], H = 4.65 m!
  addSharpBox(base, 5.8, BASE_H, WALL_T, -9.1, BASE_H / 2, FZ - WALL_T / 2, mats.cipollinoBase);
  addSharpBox(base, 5.8, BASE_H, WALL_T, 9.1, BASE_H / 2, FZ - WALL_T / 2, mats.cipollinoBase);
  addSharpBox(base, 12.4, BASE_H - 4.75, WALL_T, 0, 4.75 + (BASE_H - 4.75) / 2, FZ - WALL_T / 2, mats.cipollinoBase);
  // Recessed loggia marble cheek walls & dark bronze recessed showcase portals
  addSharpBox(base, 0.36, 4.75, 2.8, -6.15, 2.375, FZ - 1.4, mats.cipollinoBase);
  addSharpBox(base, 0.36, 4.75, 2.8, 6.15, 2.375, FZ - 1.4, mats.cipollinoBase);
  addSharpBox(base, 12.4, 0.24, 2.8, 0, 4.75, FZ - 1.4, mats.cipollinoBase);
  // Glazed brass-framed Goldman & Salatsch shopfront doors recessed behind the colonnade
  addSharpBox(base, 12.0, 4.45, 0.08, 0, 2.55, FZ - 2.65, mats.clearGlass, false, false);
  for (let dx = -5.6; dx <= 5.65; dx += 2.24) {
    addSharpBox(base, 0.10, 4.45, 0.18, dx, 2.55, FZ - 2.65, mats.bronze);
  }
  // Flanking ground-floor marble-framed tailor display windows on Michaelerplatz
  for (const sx of [-9.1, 9.1]) {
    addBeveledBox(base, 3.2, 3.45, 0.56, sx, 2.45, FZ - WALL_T / 2, mats.bronze, { radius: 0.015 });
    addSharpBox(base, 2.85, 3.10, 0.60, sx, 2.45, FZ - WALL_T / 2, mats.darkGlass, false, false);
  }

  // FOUR MONUMENTAL UNFLUTED MONOLITHIC EUBOEAN CIPOLLINO TUSCAN COLUMNS!
  for (const cx of [-4.5, -1.5, 1.5, 4.5]) {
    addBeveledBox(base, 0.94, 0.44, 0.94, cx, 0.52, FZ - 0.55, mats.bronze, { radius: 0.015 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.37, 3.55, 24), mats.cipollinoBase);
    shaft.position.set(cx, 0.74 + 1.775, FZ - 0.55);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    base.add(shaft);
    const ech = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.33, 0.22, 24), mats.cipollinoBase);
    ech.position.set(cx, 4.40, FZ - 0.55);
    base.add(ech);
    addBeveledBox(base, 0.92, 0.16, 0.92, cx, 4.58, FZ - 0.55, mats.cipollinoBase, { radius: 0.01 });
  }

  // Herrengasse (-X), Kohlmarkt (+X) & Rear (-Z) Cipollino Marble Base Walls + Shopfront Windows
  addSharpBox(base, WALL_T, BASE_H, LOOS_D, -LOOS_W / 2 + WALL_T / 2, BASE_H / 2, 0, mats.cipollinoBase);
  addSharpBox(base, WALL_T, BASE_H, LOOS_D, LOOS_W / 2 - WALL_T / 2, BASE_H / 2, 0, mats.cipollinoBase);
  addSharpBox(base, LOOS_W, BASE_H, WALL_T, 0, BASE_H / 2, -FZ + WALL_T / 2, mats.cipollinoBase);
  for (const side of [-1, 1] as const) {
    const sx = side * (LOOS_W / 2 - WALL_T / 2);
    for (const wz of [-6.4, -1.6, 3.2, 7.6]) {
      addBeveledBox(base, 0.56, 3.45, 2.8, sx, 2.45, wz, mats.bronze, { radius: 0.015 });
      addSharpBox(base, 0.60, 3.10, 2.48, sx, 2.45, wz, mats.darkGlass, false, false);
    }
  }

  // Crisp Gilded Brass "GOLDMAN & SALATSCH" Frieze Signboard Plaque centered above the Tuscan portico!
  const signCv = document.createElement('canvas');
  signCv.width = 1024;
  signCv.height = 160;
  const sctx = signCv.getContext('2d')!;
  sctx.fillStyle = '#243a2e';
  sctx.fillRect(0, 0, 1024, 160);
  sctx.strokeStyle = '#caa24e';
  sctx.lineWidth = 6;
  sctx.strokeRect(10, 10, 1004, 140);
  sctx.fillStyle = '#e8cf86';
  sctx.font = '600 66px Georgia, serif';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillText('GOLDMAN & SALATSCH', 512, 84);
  const signTex = pbr.trackTexture(new THREE.CanvasTexture(signCv));
  signTex.colorSpace = THREE.SRGBColorSpace;
  const signMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.32, metalness: 0.55 }));
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.05), signMat);
  signMesh.position.set(0, 4.96, FZ + 0.14);
  base.add(signMesh);

  // =========================================================================
  // LAYER 4: COPPER-CLAD STEEL CROSSBEAM & ENGLISH MEZZANINE BOW BAY WINDOWS
  // =========================================================================
  const mezz = layers.mezzanineBays;
  // Iconic Horizontal Patinated Verdigris Copper-Clad Structural Crossbeam spanning the entire commercial base!
  addBeveledBox(mezz, LOOS_W + 0.34, 0.52, LOOS_D + 0.34, 0, 4.96, 0, mats.copper, { radius: 0.015 });
  // Crisp Cipollino Marble Belt Cornice separating commercial base from white residential shaft (+8.40 m)
  addBeveledBox(mezz, LOOS_W + 0.42, 0.38, LOOS_D + 0.42, 0, BASE_H, 0, mats.cipollinoBase, { radius: 0.015 });

  // Build authentic projecting English multi-pane bow/oriel bay windows along the Mezzanine (Y ∈ [5.30, 8.15])!
  const addEnglishBay = (x: number, z: number, w: number, alongX: boolean, sign: 1 | -1) => {
    const h = 2.65;
    const proj = 0.72;
    const y = 6.72;
    if (alongX) {
      // Top copper hood & bottom sill + recessed glowing glass + fine white multi-pane grid
      addBeveledBox(mezz, w + 0.24, 0.16, proj + 0.18, x, y + h / 2 + 0.08, z + sign * (proj / 2), mats.copper, { radius: 0.01 });
      addBeveledBox(mezz, w + 0.20, 0.14, proj + 0.12, x, y - h / 2 - 0.07, z + sign * (proj / 2), mats.cipollinoBase, { radius: 0.01 });
      addSharpBox(mezz, w, h, proj, x, y, z + sign * (proj / 2), mats.darkGlass, false, false);
      // White English bow-window glazing bars (4 cols × 3 rows)
      for (let i = 0; i <= 4; i++) {
        addSharpBox(mezz, 0.055, h, 0.06, x - w / 2 + (i * w) / 4, y, z + sign * (proj + 0.01), mats.whiteMullion);
      }
      for (let r = 0; r <= 3; r++) {
        addSharpBox(mezz, w + 0.04, 0.055, 0.06, x, y - h / 2 + (r * h) / 3, z + sign * (proj + 0.01), mats.whiteMullion);
      }
    } else {
      addBeveledBox(mezz, proj + 0.18, 0.16, w + 0.24, x + sign * (proj / 2), y + h / 2 + 0.08, z, mats.copper, { radius: 0.01 });
      addBeveledBox(mezz, proj + 0.12, 0.14, w + 0.20, x + sign * (proj / 2), y - h / 2 - 0.07, z, mats.cipollinoBase, { radius: 0.01 });
      addSharpBox(mezz, proj, h, w, x + sign * (proj / 2), y, z, mats.darkGlass, false, false);
      for (let i = 0; i <= 4; i++) {
        addSharpBox(mezz, 0.06, h, 0.055, x + sign * (proj + 0.01), y, z - w / 2 + (i * w) / 4, mats.whiteMullion);
      }
      for (let r = 0; r <= 3; r++) {
        addSharpBox(mezz, 0.06, 0.055, w + 0.04, x + sign * (proj + 0.01), y - h / 2 + (r * h) / 3, z, mats.whiteMullion);
      }
    }
  };
  // 5 Iconic Front Michaelerplatz Mezzanine Bow Windows (+Z) + Herrengasse (-X) & Kohlmarkt (+X) Bays!
  for (const bx of [-8.8, -4.4, 0.0, 4.4, 8.8]) addEnglishBay(bx, FZ, 3.05, true, 1);
  for (const bz of [-6.4, -1.6, 3.2, 7.6]) {
    addEnglishBay(-LOOS_W / 2, bz, 2.75, false, -1);
    addEnglishBay(LOOS_W / 2, bz, 2.75, false, 1);
  }

  // =========================================================================
  // LAYER 5: UNORNAMENTED WHITE RESIDENTIAL SHAFT ("NO EYEBROWS") & FLOWER BOXES
  // =========================================================================
  const shaft = layers.whiteShaft;
  // Pure, stark, smooth white Viennese plaster shaft (ZERO Baroque pediments or moldings!)
  addSharpBox(shaft, LOOS_W, SHAFT_H, WALL_T, 0, BASE_H + SHAFT_H / 2, FZ - WALL_T / 2, mats.whiteStucco);
  addSharpBox(shaft, LOOS_W, SHAFT_H, WALL_T, 0, BASE_H + SHAFT_H / 2, -FZ + WALL_T / 2, mats.whiteStucco);
  addSharpBox(shaft, WALL_T, SHAFT_H, LOOS_D, -LOOS_W / 2 + WALL_T / 2, BASE_H + SHAFT_H / 2, 0, mats.whiteStucco);
  addSharpBox(shaft, WALL_T, SHAFT_H, LOOS_D, LOOS_W / 2 - WALL_T / 2, BASE_H + SHAFT_H / 2, 0, mats.whiteStucco);

  // Flush-punched rectangular residential windows (7 bays front × 4 floors) + Compromise Bronze Flower Boxes!
  const addFlushWindow = (x: number, y: number, z: number, alongX: boolean, sign: 1 | -1, withFlowerBox: boolean) => {
    const ww = 1.62;
    const wh = 2.08;
    if (alongX) {
      addSharpBox(shaft, ww, wh, 0.14, x, y, z + sign * 0.02, mats.darkGlass, false, false);
      // Thin flush white Viennese casement crossbars (NO moldings or "eyebrows"!)
      addSharpBox(shaft, 0.055, wh, 0.18, x, y, z + sign * 0.03, mats.whiteMullion);
      addSharpBox(shaft, ww, 0.055, 0.18, x, y + 0.34, z + sign * 0.03, mats.whiteMullion);
      if (withFlowerBox) {
        addBeveledBox(shaft, ww + 0.24, 0.26, 0.32, x, y - wh / 2 - 0.12, z + sign * 0.20, mats.bronze, { radius: 0.01 });
        addBeveledBox(shaft, ww + 0.08, 0.20, 0.22, x, y - wh / 2 + 0.06, z + sign * 0.20, mats.foliageGreen, { radius: 0.04 });
      }
    } else {
      addSharpBox(shaft, 0.14, wh, ww, x + sign * 0.02, y, z, mats.darkGlass, false, false);
      addSharpBox(shaft, 0.18, wh, 0.055, x + sign * 0.03, y, z, mats.whiteMullion);
      addSharpBox(shaft, 0.18, 0.055, ww, x + sign * 0.03, y + 0.34, z, mats.whiteMullion);
      if (withFlowerBox) {
        addBeveledBox(shaft, 0.32, 0.26, ww + 0.24, x + sign * 0.20, y - wh / 2 - 0.12, z, mats.bronze, { radius: 0.01 });
        addBeveledBox(shaft, 0.22, 0.20, ww + 0.08, x + sign * 0.20, y - wh / 2 + 0.06, z, mats.foliageGreen, { radius: 0.04 });
      }
    }
  };

  for (let floor = 0; floor < 4; floor++) {
    const wy = BASE_H + 1.85 + floor * 3.45;
    const hasBox = floor === 0 || floor === 1;
    // Michaelerplatz (+Z) & Rear (-Z)
    for (let i = 0; i < 7; i++) {
      const wx = -9.6 + i * 3.2;
      addFlushWindow(wx, wy, FZ, true, 1, hasBox);
      addFlushWindow(wx, wy, -FZ, true, -1, false);
    }
    // Herrengasse (-X) & Kohlmarkt (+X)
    for (let i = 0; i < 6; i++) {
      const wz = -8.0 + i * 3.2;
      addFlushWindow(-LOOS_W / 2, wy, wz, false, -1, hasBox);
      addFlushWindow(LOOS_W / 2, wy, wz, false, 1, hasBox);
    }
  }

  // =========================================================================
  // LAYER 6: PATINATED VERDIGRIS COPPER VIENNESE MANSARD ROOF & DORMERS
  // =========================================================================
  const roof = layers.copperRoof;
  const RY = BASE_H + SHAFT_H;
  // Crisp Classical Stone Roof Cornice aligning with historic Innere Stadt palaces
  addBeveledBox(roof, LOOS_W + 0.95, 0.54, LOOS_D + 0.95, 0, RY + 0.22, 0, mats.whiteStucco, { radius: 0.02 });
  // Truncated 4-sided Patinated Green Copper Mansard Pyramid!
  const mansardGeo = new THREE.CylinderGeometry(1.0, 1.18, ROOF_H, 4, 1);
  mansardGeo.rotateY(Math.PI / 4);
  const mansard = new THREE.Mesh(mansardGeo, mats.copper);
  mansard.scale.set(LOOS_W * 0.60, 1.0, LOOS_D * 0.60);
  mansard.position.set(0, RY + 0.45 + ROOF_H / 2, 0);
  mansard.castShadow = true;
  mansard.receiveShadow = true;
  roof.add(mansard);
  // Crisp Bronze-Trimmed Viennese Attic Dormer Windows along Michaelerplatz & Herrengasse
  for (const dx of [-6.4, 0.0, 6.4]) {
    addBeveledBox(roof, 1.9, 1.75, 1.4, dx, RY + 2.0, FZ - 1.1, mats.copper, { radius: 0.015 });
    addSharpBox(roof, 1.4, 1.25, 0.16, dx, RY + 1.95, FZ - 0.36, mats.darkGlass, false, false);
  }
  for (const dz of [-4.5, 4.5]) {
    addBeveledBox(roof, 1.4, 1.75, 1.9, -LOOS_W / 2 + 1.1, RY + 2.0, dz, mats.copper, { radius: 0.015 });
    addBeveledBox(roof, 1.4, 1.75, 1.9, LOOS_W / 2 - 1.1, RY + 2.0, dz, mats.copper, { radius: 0.015 });
  }

  // =========================================================================
  // LAYER 7: GOLDMAN & SALATSCH TAILORING SALON (MAHOGANY, BRASS & STAIR!)
  // =========================================================================
  const shop = layers.tailorInterior;
  // Checkerboard marble showroom paving across the open-span ground floor
  addSharpBox(shop, LOOS_W - 1.2, 0.06, LOOS_D - 1.2, 0, 0.35, 0, mats.marbleFloor, false, true);
  // Glossy Dark Honduran Mahogany Bespoke Tailoring Cabinetry, Fabric Counters & Mirrors!
  addBeveledBox(shop, 0.72, 3.6, 15.0, -10.8, 2.15, -1.5, mats.mahogany, { radius: 0.015 });
  addBeveledBox(shop, 0.72, 3.6, 15.0, 10.8, 2.15, -1.5, mats.mahogany, { radius: 0.015 });
  addBeveledBox(shop, 19.6, 3.6, 0.72, 0, 2.15, -9.8, mats.mahogany, { radius: 0.015 });
  // Tailor cutting & cloth-bolt counters with brass rail trim
  for (const cx of [-5.4, 5.4]) {
    addBeveledBox(shop, 3.8, 0.92, 1.05, cx, 0.80, 1.8, mats.mahogany, { radius: 0.015 });
    addSharpBox(shop, 3.84, 0.05, 1.09, cx, 1.28, 1.8, mats.brass);
  }
  // Sweeping Central Mahogany & Brass Staircase rising up to the Bespoke Fitting Mezzanine (+4.72 m)!
  for (let s = 0; s < 16; s++) {
    addBeveledBox(shop, 2.6, 0.16, 0.34, 0, 0.48 + s * 0.27, -2.0 - s * 0.36, mats.mahogany, { radius: 0.01 });
  }
  // Mezzanine mahogany gallery railing overlooking the showroom
  addBeveledBox(shop, LOOS_W - 2.2, 1.02, 0.18, 0, 5.38, 2.2, mats.mahogany, { radius: 0.01 });
  addSharpBox(shop, LOOS_W - 2.2, 0.06, 0.24, 0, 5.92, 2.2, mats.brass);
  // Warm golden showroom chandelier illumination
  const pl1 = new THREE.PointLight('#ffe2a8', 14.0, 24, 1.55);
  pl1.position.set(0, 3.9, 3.5);
  shop.add(pl1);
  interiorLights.push(pl1);
  const pl2 = new THREE.PointLight('#ffe0a4', 12.0, 22, 1.55);
  pl2.position.set(0, 3.9, -4.5);
  shop.add(pl2);
  interiorLights.push(pl2);

  return { interiorLights };
}

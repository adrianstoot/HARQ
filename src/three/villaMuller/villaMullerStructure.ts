import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { CUBE_D, CUBE_H, CUBE_W, WALL_T, Y_BOUDOIR, Y_DINING, Y_LIVING, Y_ROOF } from './villaMullerConstants';

export interface VillaMullerMaterials {
  whiteStucco: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  ochreFrame: THREE.MeshStandardMaterial;
  cobaltTile: THREE.MeshStandardMaterial;
  cipollinoMarble: THREE.MeshStandardMaterial;
  mahogany: THREE.MeshStandardMaterial;
  lemonwood: THREE.MeshStandardMaterial;
  parquetOak: THREE.MeshStandardMaterial;
  darkLeather: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  darkGlass: THREE.MeshStandardMaterial;
  roofTile: THREE.MeshStandardMaterial;
}

export interface VillaMullerArchResult {
  interiorLights: THREE.PointLight[];
}

/**
 * Builds Layers 2–7 of Adolf Loos & Karel Lhota's Villa Müller (Prague, 1928–1930) — Ultimate Raumplan Manifesto:
 *  - Stepped Střešovice hillside plinth, recessed Roman travertine street entry niche & cobalt-blue vestibule
 *  - Austere mute white concrete cube (15.6 × 14.4 × 12.6 m) with projecting cubic Lady's Boudoir bay & ochre-yellow timber windows
 *  - True Interlocking 3D Raumplan Volumes:
 *      • Grand Greek Cipollino Marble Living Hall (+2.60 m, 4.60 m double-height ceiling!)
 *      • Raised Honduran Mahogany Dining Gallery (+3.80 m, coffered ceiling & open Durchblick balustrade!)
 *      • Honey Lemonwood Lady's Boudoir (+5.20 m, interior viewing window peering straight down into the living hall!)
 *  - Accessible Rooftop Sun Terrace (+12.60 m) crowned by Loos's iconic freestanding white picture-frame wall toward Prague!
 */
export function buildVillaMullerArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: VillaMullerMaterials,
): VillaMullerArchResult {
  const interiorLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: HILLSIDE PLINTH, RECESSED TRAVERTINE STREET ENTRY & COBALT FOYER
  // =========================================================================
  const pl = layers.plinth;
  // Stepped hillside base supporting the cube across the Střešovice slope
  addBeveledBox(pl, CUBE_W + 1.8, 1.35, CUBE_D + 1.8, 0, 0.675, 0, mats.travertine, { radius: 0.02 });
  // South-East street terrace apron & garden retaining wall along Nad Hradním vodojemem (+Z)
  addBeveledBox(pl, 24.0, 1.45, 5.2, 0, 0.725, CUBE_D / 2 + 2.8, mats.travertine, { radius: 0.02, cast: false });
  addBeveledBox(pl, 24.2, 0.95, 0.36, 0, 1.85, CUBE_D / 2 + 5.2, mats.whiteStucco, { radius: 0.015 });
  // North garden stepped terrace descending into the Střešovice garden (-Z)
  addBeveledBox(pl, 14.0, 0.45, 4.6, 0, 0.225, -CUBE_D / 2 - 2.6, mats.travertine, { radius: 0.015, cast: false });

  // ICONIC RECESSED ROMAN TRAVERTINE STREET ENTRANCE NICHE (+Z, X ∈ [-3.2, +0.6])
  const entZ = CUBE_D / 2 - 0.85;
  addBeveledBox(pl, 3.8, 0.24, 2.2, -1.3, 1.42, entZ + 0.1, mats.travertine, { radius: 0.01 });
  addSharpBox(pl, 0.32, 3.05, 2.2, -3.2, 2.88, entZ + 0.1, mats.travertine);
  addSharpBox(pl, 0.32, 3.05, 2.2, 0.6, 2.88, entZ + 0.1, mats.travertine);
  addSharpBox(pl, 4.1, 0.26, 2.2, -1.3, 4.42, entZ + 0.1, mats.travertine);
  // Built-in travertine bench & lacquered oak recessed entrance door
  addBeveledBox(pl, 0.56, 0.52, 1.8, -2.75, 1.80, entZ + 0.1, mats.travertine, { radius: 0.012 });
  addBeveledBox(pl, 1.25, 2.45, 0.14, -1.1, 2.75, entZ - 0.85, mats.mahogany, { radius: 0.01 });
  // Compressed low Cobalt-Blue Glazed Ceramic Tile Entry Vestibule just inside!
  addSharpBox(pl, 4.6, 0.12, 3.4, -1.1, 1.44, entZ - 2.4, mats.cobaltTile, false, true);
  addSharpBox(pl, 4.6, 2.45, 0.14, -1.1, 2.68, entZ - 4.05, mats.cobaltTile);
  addSharpBox(pl, 0.14, 2.45, 3.4, -3.35, 2.68, entZ - 2.4, mats.cobaltTile);

  // =========================================================================
  // LAYER 3: SILENT WHITE CUBIC SHELL (15.6 × 14.4 × 12.6 m) & OCHRE WINDOWS
  // =========================================================================
  const cube = layers.cubeShell;
  const addOchreWindow = (
    parent: THREE.Group,
    x: number, y: number, z: number,
    w: number, h: number,
    alongX: boolean,
    panes = 2,
  ) => {
    const fD = 0.48;
    const gD = 0.52;
    if (alongX) {
      addBeveledBox(parent, w + 0.20, h + 0.20, fD, x, y, z, mats.ochreFrame, { radius: 0.01 });
      addSharpBox(parent, w, h, gD, x, y, z, mats.darkGlass, false, false);
      for (let i = 1; i < panes; i++) {
        addSharpBox(parent, 0.06, h, gD + 0.03, x - w / 2 + (i * w) / panes, y, z, mats.ochreFrame, false, false);
      }
      addSharpBox(parent, w, 0.06, gD + 0.03, x, y + h * 0.15, z, mats.ochreFrame, false, false);
    } else {
      addBeveledBox(parent, fD, h + 0.20, w + 0.20, x, y, z, mats.ochreFrame, { radius: 0.01 });
      addSharpBox(parent, gD, h, w, x, y, z, mats.darkGlass, false, false);
      for (let i = 1; i < panes; i++) {
        addSharpBox(parent, gD + 0.03, h, 0.06, x, y, z - w / 2 + (i * w) / panes, mats.ochreFrame, false, false);
      }
      addSharpBox(parent, gD + 0.03, 0.06, w, x, y + h * 0.15, z, mats.ochreFrame, false, false);
    }
  };

  // SOUTH-EAST STREET FACADE (+Z) — Iconic Asymmetric Loos Composition + Recessed Entry Opening!
  const FZ = CUBE_D / 2 - WALL_T / 2;
  addSharpBox(cube, 4.6, CUBE_H, WALL_T, -5.5, CUBE_H / 2, FZ, mats.whiteStucco);
  addSharpBox(cube, 7.2, CUBE_H, WALL_T, 4.2, CUBE_H / 2, FZ, mats.whiteStucco);
  addSharpBox(cube, 3.8, CUBE_H - 4.45, WALL_T, -1.3, 4.45 + (CUBE_H - 4.45) / 2, FZ, mats.whiteStucco);
  // Signature Projecting Cubic Bay Window of the Lady's Boudoir cantilevered on the street facade!
  addBeveledBox(cube, 3.6, 2.75, 1.35, -5.1, Y_BOUDOIR + 1.45, FZ + 0.72, mats.whiteStucco, { radius: 0.02 });
  addOchreWindow(cube, -5.1, Y_BOUDOIR + 1.55, FZ + 1.24, 2.45, 1.55, true, 3);
  // Asymmetric street windows framed in Loos's authentic ochre-yellow wood!
  addOchreWindow(cube, 4.2, Y_DINING + 1.5, FZ, 3.4, 1.85, true, 3);
  addOchreWindow(cube, 4.2, 9.65, FZ, 2.8, 1.75, true, 3);
  addOchreWindow(cube, -1.2, 9.65, FZ, 2.2, 1.75, true, 2);
  addOchreWindow(cube, -5.2, 9.65, FZ, 1.9, 1.75, true, 2);

  // NORTH-WEST GARDEN FACADE (-Z) — Tall 4-Level Elevation with Wide Panoramic Living-Hall Glazing!
  const BZ = -CUBE_D / 2 + WALL_T / 2;
  // Solid piers & spandrels framing the TRUE transparent 7.4 × 3.2 m Cipollino Living Hall opening!
  addSharpBox(cube, CUBE_W, Y_LIVING + 0.65, WALL_T, 0, (Y_LIVING + 0.65) / 2, BZ, mats.whiteStucco);
  addSharpBox(cube, 4.1, 3.65, WALL_T, -5.75, Y_LIVING + 0.65 + 1.825, BZ, mats.whiteStucco);
  addSharpBox(cube, 4.1, 3.65, WALL_T, 5.75, Y_LIVING + 0.65 + 1.825, BZ, mats.whiteStucco);
  addSharpBox(cube, CUBE_W, CUBE_H - (Y_LIVING + 4.30), WALL_T, 0, (Y_LIVING + 4.30) + (CUBE_H - (Y_LIVING + 4.30)) / 2, BZ, mats.whiteStucco);
  // Genuine clear panoramic living-hall glass window & ochre-yellow mullions!
  addSharpBox(cube, 7.4, 3.55, 0.08, 0, Y_LIVING + 2.45, BZ, mats.clearGlass, false, false);
  for (let mx = -3.7; mx <= 3.75; mx += 1.85) {
    addSharpBox(cube, 0.09, 3.60, 0.24, mx, Y_LIVING + 2.45, BZ, mats.ochreFrame);
  }
  addSharpBox(cube, 7.55, 0.11, 0.28, 0, Y_LIVING + 0.68, BZ, mats.ochreFrame);
  addSharpBox(cube, 7.55, 0.11, 0.28, 0, Y_LIVING + 4.25, BZ, mats.ochreFrame);
  // Cantilevered white concrete garden balcony terrace outside the living hall (-Z)
  addBeveledBox(cube, 8.2, 0.28, 2.35, 0, Y_LIVING - 0.08, BZ - 1.25, mats.whiteStucco, { radius: 0.015 });
  addBeveledBox(cube, 8.2, 0.96, 0.22, 0, Y_LIVING + 0.44, BZ - 2.32, mats.whiteStucco, { radius: 0.012 });
  // Upper bedroom & lower garden windows on North facade
  for (const wx of [-4.8, 0.0, 4.8]) {
    addOchreWindow(cube, wx, 9.65, BZ, 2.4, 1.80, true, 3);
  }
  addOchreWindow(cube, -4.6, 1.55, BZ, 2.2, 1.45, true, 2);
  addOchreWindow(cube, 4.6, 1.55, BZ, 2.2, 1.45, true, 2);

  // EAST (+X) & WEST (-X) FLANK WALLS with staggered asymmetric Raumplan window heights!
  addSharpBox(cube, WALL_T, CUBE_H, CUBE_D, CUBE_W / 2 - WALL_T / 2, CUBE_H / 2, 0, mats.whiteStucco);
  addSharpBox(cube, WALL_T, CUBE_H, CUBE_D, -CUBE_W / 2 + WALL_T / 2, CUBE_H / 2, 0, mats.whiteStucco);
  addOchreWindow(cube, CUBE_W / 2 - WALL_T / 2, Y_DINING + 1.45, 3.6, 2.4, 1.75, false, 2);
  addOchreWindow(cube, CUBE_W / 2 - WALL_T / 2, Y_LIVING + 2.35, -3.4, 2.8, 2.35, false, 3);
  addOchreWindow(cube, CUBE_W / 2 - WALL_T / 2, 9.65, 0.0, 2.6, 1.75, false, 3);
  addOchreWindow(cube, -CUBE_W / 2 + WALL_T / 2, Y_BOUDOIR + 1.45, 3.8, 2.2, 1.55, false, 2);
  addOchreWindow(cube, -CUBE_W / 2 + WALL_T / 2, Y_LIVING + 2.35, -3.4, 2.8, 2.35, false, 3);
  addOchreWindow(cube, -CUBE_W / 2 + WALL_T / 2, 9.65, -1.2, 2.4, 1.75, false, 2);

  // Upper bedroom floor plate (+8.0 m) & main roof structural slab (+12.4 m)
  addSharpBox(cube, CUBE_W - 0.6, 0.30, CUBE_D - 0.6, 0, 8.15, 0, mats.whiteStucco);
  addSharpBox(cube, CUBE_W - 0.2, 0.36, CUBE_D - 0.2, 0, Y_ROOF - 0.18, 0, mats.whiteStucco);

  // =========================================================================
  // LAYER 4: RAUMPLAN HEART — GRAND CIPOLLINO MARBLE LIVING HALL (+2.6 m · H 4.6 m)
  //   Occupies the entire sweeping North-facing half (X ∈ [-7.3, +7.3], Z ∈ [-6.7, +1.0])
  // =========================================================================
  const hall = layers.cipollinoHall;
  addSharpBox(hall, 14.6, 0.14, 8.0, 0, Y_LIVING - 0.07, -2.8, mats.parquetOak, false, true);
  // Sweeping Greek Green Cipollino Marble Full-Height Wall Cladding & Monolithic Square Columns!
  addSharpBox(hall, 0.18, 4.65, 8.0, -7.25, Y_LIVING + 2.32, -2.8, mats.cipollinoMarble);
  addSharpBox(hall, 0.18, 4.65, 8.0, 7.25, Y_LIVING + 2.32, -2.8, mats.cipollinoMarble);
  addSharpBox(hall, 14.6, 1.35, 0.24, 0, Y_LIVING + 0.68, 1.15, mats.cipollinoMarble); // Low retaining wall under raised dining!
  // Iconic Twin Monolithic Square Cipollino Columns framing the open Durchblick toward the Dining Gallery!
  for (const cx of [-2.4, 2.4]) {
    addBeveledBox(hall, 0.54, 4.85, 0.54, cx, Y_LIVING + 2.42, 1.10, mats.cipollinoMarble, { radius: 0.012 });
  }
  // White coffered ceiling beams spanning 4.6 m above the Cipollino Hall
  addSharpBox(hall, 14.6, 0.16, 8.0, 0, Y_LIVING + 4.72, -2.8, mats.whiteStucco);
  for (let bx = -5.6; bx <= 5.65; bx += 2.8) {
    addSharpBox(hall, 0.24, 0.32, 8.0, bx, Y_LIVING + 4.52, -2.8, mats.whiteStucco);
  }
  // Cipollino Marble Fireplace Hearth + Woven Cream Carpet + Dark-Leather Loos Club Lounge Suite!
  addBeveledBox(hall, 2.6, 1.85, 0.64, -6.82, Y_LIVING + 0.92, -2.8, mats.cipollinoMarble, { radius: 0.015 });
  addSharpBox(hall, 1.25, 1.05, 0.68, -6.80, Y_LIVING + 0.55, -2.8, mats.darkLeather, false, false);
  const rugMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#d4cab4', roughness: 0.92 }));
  addSharpBox(hall, 4.6, 0.03, 3.6, -1.6, Y_LIVING + 0.02, -3.2, rugMat, false, true);
  // Dark leather club sofa & coffee table
  addBeveledBox(hall, 2.6, 0.44, 0.96, -1.6, Y_LIVING + 0.26, -4.4, mats.darkLeather, { radius: 0.04 });
  addBeveledBox(hall, 2.6, 0.42, 0.24, -1.6, Y_LIVING + 0.64, -4.78, mats.darkLeather, { radius: 0.04 });
  addBeveledBox(hall, 1.3, 0.42, 0.78, -1.6, Y_LIVING + 0.24, -2.9, mats.mahogany, { radius: 0.015 });
  const hallPl = new THREE.PointLight('#ffe5b4', 13.5, 22, 1.55);
  hallPl.position.set(0.0, Y_LIVING + 3.85, -2.6);
  hall.add(hallPl);
  interiorLights.push(hallPl);

  // =========================================================================
  // LAYER 5: RAUMPLAN RAISED MAHOGANY DINING GALLERY (+3.80 m · DURCHBLICK!)
  //   Perched +1.20 m above the Living Hall on South-East quadrant (X ∈ [+0.2, +7.3], Z ∈ [+1.1, +6.8])
  // =========================================================================
  const din = layers.mahoganyDining;
  addSharpBox(din, 7.2, 0.22, 5.8, 3.7, Y_DINING - 0.11, 4.0, mats.parquetOak);
  // Glossy Honduran Mahogany Wall Paneling & Deep Coffered Mahogany Ceiling Beams!
  addSharpBox(din, 0.16, 3.35, 5.8, 7.22, Y_DINING + 1.68, 4.0, mats.mahogany);
  addSharpBox(din, 7.2, 3.35, 0.16, 3.7, Y_DINING + 1.68, 6.72, mats.mahogany);
  for (let dx = 1.0; dx <= 6.8; dx += 1.45) {
    addSharpBox(din, 0.18, 0.28, 5.7, dx, Y_DINING + 3.32, 4.0, mats.mahogany);
  }
  for (let dz = 1.6; dz <= 6.4; dz += 1.55) {
    addSharpBox(din, 7.1, 0.28, 0.18, 3.7, Y_DINING + 3.32, dz, mats.mahogany);
  }
  // Open Cipollino Marble Durchblick Balustrade looking straight down into the Living Hall!
  addBeveledBox(din, 4.4, 0.88, 0.22, 4.6, Y_DINING + 0.44, 1.18, mats.cipollinoMarble, { radius: 0.012 });
  // Circular Mahogany Dining Table, Chairs & Gilded Brass Pendant Globe!
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.09, 28), mats.mahogany);
  tableTop.position.set(3.8, Y_DINING + 0.76, 4.0);
  tableTop.castShadow = true;
  din.add(tableTop);
  const tablePed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 0.74, 16), mats.mahogany);
  tablePed.position.set(3.8, Y_DINING + 0.37, 4.0);
  din.add(tablePed);
  const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), mats.brass);
  pendant.position.set(3.8, Y_DINING + 2.35, 4.0);
  din.add(pendant);
  const dinPl = new THREE.PointLight('#ffdf9e', 11.5, 16, 1.6);
  dinPl.position.set(3.8, Y_DINING + 2.15, 4.0);
  din.add(dinPl);
  interiorLights.push(dinPl);

  // =========================================================================
  // LAYER 6: RAUMPLAN LADY'S BOUDOIR IN HONEY LEMONWOOD (+5.20 m) & SPLIT STAIRS
  //   Perched on South-West quadrant (X ∈ [-7.3, -0.4], Z ∈ [+1.1, +6.8]) peering down into the Hall!
  // =========================================================================
  const bou = layers.boudoir;
  addSharpBox(bou, 7.0, 0.22, 5.8, -3.8, Y_BOUDOIR - 0.11, 4.0, mats.parquetOak);
  // Warm Honey-Gold Lemonwood (Citronnier) Wall Paneling & Built-in Banquette!
  addSharpBox(bou, 0.16, 2.75, 5.8, -7.22, Y_BOUDOIR + 1.38, 4.0, mats.lemonwood);
  addSharpBox(bou, 7.0, 2.75, 0.16, -3.8, Y_BOUDOIR + 1.38, 6.72, mats.lemonwood);
  addSharpBox(bou, 0.16, 2.75, 5.8, -0.38, Y_BOUDOIR + 1.38, 4.0, mats.lemonwood);
  // Celebrated Interior "Durchblick" Balcony Aperture Wall facing North (-Z) right over the Cipollino Hall!
  addSharpBox(bou, 7.0, 0.96, 0.22, -3.8, Y_BOUDOIR + 0.48, 1.18, mats.lemonwood);
  addSharpBox(bou, 1.6, 1.85, 0.22, -6.4, Y_BOUDOIR + 1.85, 1.18, mats.lemonwood);
  addSharpBox(bou, 1.6, 1.85, 0.22, -1.2, Y_BOUDOIR + 1.85, 1.18, mats.lemonwood);
  addBeveledBox(bou, 3.8, 0.12, 0.34, -3.8, Y_BOUDOIR + 0.98, 1.18, mats.lemonwood, { radius: 0.01 });
  // Built-in Upholstered Banquette & Lemonwood Writing Desk
  addBeveledBox(bou, 2.8, 0.48, 0.84, -5.2, Y_BOUDOIR + 0.24, 6.1, mats.darkLeather, { radius: 0.03 });
  addBeveledBox(bou, 1.5, 0.08, 0.78, -2.2, Y_BOUDOIR + 0.74, 5.4, mats.lemonwood, { radius: 0.01 });
  // Interlocking Raumplan Marble & Oak Split-Level Connecting Stairs (Living +2.6 → Dining +3.8 → Boudoir +5.2!)
  for (let s = 0; s < 6; s++) {
    addBeveledBox(bou, 1.65, 0.18, 0.30, 1.2, Y_LIVING + 0.12 + s * 0.20, 0.4 + s * 0.28, mats.cipollinoMarble, { radius: 0.008 });
  }
  for (let s = 0; s < 7; s++) {
    addBeveledBox(bou, 1.25, 0.16, 0.28, 0.0, Y_DINING + 0.12 + s * 0.20, 2.4 + s * 0.28, mats.parquetOak, { radius: 0.008 });
  }
  const bouPl = new THREE.PointLight('#ffe8b8', 9.5, 14, 1.6);
  bouPl.position.set(-3.8, Y_BOUDOIR + 2.15, 4.0);
  bou.add(bouPl);
  interiorLights.push(bouPl);

  // =========================================================================
  // LAYER 7: ACCESSIBLE ROOFTOP SUN TERRACE (+12.6 m) & PICTURE-FRAME WALL!
  // =========================================================================
  const roof = layers.roofTerrace;
  addSharpBox(roof, CUBE_W - 0.8, 0.08, CUBE_D - 0.8, 0, Y_ROOF + 0.04, 0, mats.roofTile, false, true);
  // Crisp white perimeter rooftop terrace parapets
  addBeveledBox(roof, CUBE_W, 1.15, 0.32, 0, Y_ROOF + 0.58, CUBE_D / 2 - 0.16, mats.whiteStucco, { radius: 0.015 });
  addBeveledBox(roof, 0.32, 1.15, CUBE_D, CUBE_W / 2 - 0.16, Y_ROOF + 0.58, 0, mats.whiteStucco, { radius: 0.015 });
  addBeveledBox(roof, 0.32, 1.15, CUBE_D, -CUBE_W / 2 + 0.16, Y_ROOF + 0.58, 0, mats.whiteStucco, { radius: 0.015 });
  // ICONIC FREESTANDING WHITE STUCCO PICTURE-FRAME WALL ON NORTH EDGE (-Z) FRAMING PRAGUE CASTLE!
  const NZ = -CUBE_D / 2 + 0.22;
  addSharpBox(roof, CUBE_W, 1.05, 0.36, 0, Y_ROOF + 0.525, NZ, mats.whiteStucco);
  addSharpBox(roof, 5.2, 2.35, 0.36, -5.2, Y_ROOF + 1.05 + 1.175, NZ, mats.whiteStucco);
  addSharpBox(roof, 5.2, 2.35, 0.36, 5.2, Y_ROOF + 1.05 + 1.175, NZ, mats.whiteStucco);
  addBeveledBox(roof, CUBE_W, 0.52, 0.38, 0, Y_ROOF + 3.62, NZ, mats.whiteStucco, { radius: 0.015 });
  // Rooftop stair bulkhead & timber sun pergola
  addBeveledBox(roof, 3.6, 2.55, 4.2, 4.8, Y_ROOF + 1.28, 3.6, mats.whiteStucco, { radius: 0.015 });
  addBeveledBox(roof, 3.2, 0.45, 1.1, -3.6, Y_ROOF + 0.225, 4.2, mats.travertine, { radius: 0.015 });

  return { interiorLights };
}

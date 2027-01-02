import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { PY, TURRET_R, VILLA_D, VILLA_H, VILLA_W, WALL_T } from './villaKarmaConstants';

export interface VillaKarmaMaterials {
  whiteStucco: THREE.MeshStandardMaterial;
  limestone: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  darkOak: THREE.MeshStandardMaterial;
  mahogany: THREE.MeshStandardMaterial;
  ochreMarble: THREE.MeshStandardMaterial;
  blackMarble: THREE.MeshStandardMaterial;
  whiteCarrara: THREE.MeshStandardMaterial;
  checkerMarble: THREE.MeshStandardMaterial;
  goldMosaic: THREE.MeshStandardMaterial;
  whiteTrim: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  darkGlass: THREE.MeshStandardMaterial;
  poolWater: THREE.MeshStandardMaterial;
}

export interface VillaKarmaArchResult {
  interiorLights: THREE.PointLight[];
  poolWaterTex: THREE.Texture | null;
}

/**
 * Builds Layers 2–7 of Adolf Loos & Hugo Ehrlich's Villa Karma (1903–1912, Clarens / Lake Geneva):
 *  - Jura limestone plinth, lakeside terrace steps, Hugo Ehrlich South reflecting-pool walled garden & North pergola wing
 *  - Austere white-plastered 19.8 × 15.6 m cubic shell with twin cylindrical South corner turrets & verdigris copper trim
 *  - Monumental Tetrastyle Fluted Doric Entrance Portico (-Z facing Rue du Lac) & glazed lakeside loggia (+Z facing Lake Geneva)
 *  - Double-height Oval Entrance Hall in rose-ochre marble, black-and-white checkerboard marble & gilded gold-mosaic dome vault
 *  - Coffered dark-oak music salon & varnished Honduran mahogany library overlooking Lake Geneva
 *  - Celebrated upper-floor Monochrome Black Belgian Marble & White Carrara Marble Bathrooms (Loos Cladding Theory climax!)
 */
export function buildVillaKarmaArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: VillaKarmaMaterials,
): VillaKarmaArchResult {
  const interiorLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: TERRACES — LIMESTONE PLINTH, SOUTH REFLECTING POOL & NORTH WING
  // =========================================================================
  const ter = layers.terraces;
  // Main wrap-around Jura limestone villa podium (25.4 × 21.8 m)
  addBeveledBox(ter, 25.4, PY, 21.8, 0, PY / 2, 0.2, mats.limestone, { radius: 0.02 });
  // Broad lakeside limestone staircase descending toward the real circular lawn (+Z)
  addBeveledBox(ter, 15.4, 0.56, 2.2, 0, 0.28, 12.1, mats.limestone, { radius: 0.015 });
  addBeveledBox(ter, 13.6, 0.28, 2.4, 0, 0.14, 14.3, mats.limestone, { radius: 0.015 });
  // Stepped limestone garden parapet flanking the lakeside terrace
  addBeveledBox(ter, 5.2, 0.72, 0.42, -9.8, PY + 0.36, 10.9, mats.limestone, { radius: 0.015 });
  addBeveledBox(ter, 5.2, 0.72, 0.42, 9.8, PY + 0.36, 10.9, mats.limestone, { radius: 0.015 });

  // SOUTH REFLECTING POOL & WALLED GARDEN COURT (+X, matching real aerial orthophoto 1:1!)
  // Perimeter courtyard deck & crisp white-stucco enclosing low garden walls (X ∈ [+12.6, +36.8], Z ∈ [-6.4, +6.4])
  addBeveledBox(ter, 24.2, 0.58, 12.8, 24.7, 0.29, 0.0, mats.limestone, { radius: 0.02, cast: true });
  // Sunken rectangular pool basin rim + glistening emerald-turquoise reflecting water (X ∈ [+16.6, +32.8], Z ∈ [-3.2, +3.2])
  addBeveledBox(ter, 16.8, 0.16, 0.45, 24.7, 0.64, -3.35, mats.limestone, { radius: 0.015 });
  addBeveledBox(ter, 16.8, 0.16, 0.45, 24.7, 0.64, 3.35, mats.limestone, { radius: 0.015 });
  addBeveledBox(ter, 0.45, 0.16, 7.1, 16.4, 0.64, 0.0, mats.limestone, { radius: 0.015 });
  addBeveledBox(ter, 0.45, 0.16, 7.1, 33.0, 0.64, 0.0, mats.limestone, { radius: 0.015 });
  const poolPlane = new THREE.Mesh(new THREE.PlaneGeometry(16.1, 6.25), mats.poolWater);
  poolPlane.rotation.x = -Math.PI / 2;
  poolPlane.position.set(24.7, 0.62, 0.0);
  poolPlane.receiveShadow = true;
  ter.add(poolPlane);
  // Crisp white walled garden enclosure framing the reflecting court on North (-Z) & South (+X)
  addBeveledBox(ter, 24.4, 2.35, 0.42, 24.7, 1.46, -6.2, mats.whiteStucco, { radius: 0.015 });
  addBeveledBox(ter, 0.42, 2.35, 12.8, 36.7, 1.46, 0.0, mats.whiteStucco, { radius: 0.015 });
  addBeveledBox(ter, 24.4, 0.95, 0.42, 24.7, 0.88, 6.2, mats.whiteStucco, { radius: 0.015 });

  // NORTH GARDEN GALLERY / CARRIAGE WING (-X ∈ [-28.5, -12.6], Z ∈ [-10.2, -4.8], matching real ortho!)
  addBeveledBox(ter, 15.8, 3.4, 5.2, -20.6, 1.7, -7.5, mats.whiteStucco, { radius: 0.02 });
  addBeveledBox(ter, 16.1, 0.28, 5.5, -20.6, 3.52, -7.5, mats.copper, { radius: 0.015 });
  for (let gx = -26.5; gx <= -14.5; gx += 3.0) {
    addSharpBox(ter, 1.85, 2.25, 0.22, gx, 1.65, -4.95, mats.darkGlass, false, false);
  }

  // =========================================================================
  // LAYER 3: AUSTERE WHITE CUBIC SHELL (19.8 × 15.6 m) & SOUTH CORNER TURRETS
  // =========================================================================
  const shell = layers.exteriorShell;
  // Ground & Upper Floor Plates — leaving TRUE double-height oval foyer void completely clear!
  addSharpBox(shell, VILLA_W - 0.6, 0.30, 7.2, 0, PY + 4.20, 4.0, mats.whiteStucco);
  addSharpBox(shell, 5.4, 0.30, 7.6, -6.9, PY + 4.20, -3.8, mats.whiteStucco);
  addSharpBox(shell, 5.4, 0.30, 7.6, 6.9, PY + 4.20, -3.8, mats.whiteStucco);
  // 2nd Floor Plate & Flat Roof Slab + Recessed Attic Penthouse Terrace (authentic Hugo Ehrlich / Loos crown!)
  addSharpBox(shell, VILLA_W - 0.5, 0.30, VILLA_D - 0.5, 0, PY + 7.75, 0, mats.whiteStucco);
  addBeveledBox(shell, VILLA_W + 0.16, 0.42, VILLA_D + 0.16, 0, PY + VILLA_H, 0, mats.whiteStucco, { radius: 0.02 });
  // Verdigris Patinated Copper Roof Fascia & Parapet Coping
  addBeveledBox(shell, VILLA_W + 0.46, 0.44, VILLA_D + 0.46, 0, PY + VILLA_H + 0.36, 0, mats.copper, { radius: 0.015 });
  // Recessed roof pergola / attic skylight belvedere visible in real Clarens aerial orthophoto!
  addBeveledBox(shell, 11.4, 1.85, 8.2, -0.6, PY + VILLA_H + 1.12, -0.4, mats.whiteStucco, { radius: 0.02 });
  addBeveledBox(shell, 11.7, 0.24, 8.5, -0.6, PY + VILLA_H + 2.12, -0.4, mats.copper, { radius: 0.012 });

  const addLoosWindow = (
    parent: THREE.Group,
    x: number, y: number, z: number,
    w: number, h: number,
    alongX: boolean,
  ) => {
    const dFrame = 0.52;
    const dGlass = 0.55;
    if (alongX) {
      addSharpBox(parent, w + 0.18, h + 0.18, dFrame, x, y, z, mats.whiteTrim);
      addSharpBox(parent, w, h, dGlass, x, y, z, mats.darkGlass, false, false);
      // Crisp 6-pane Loos wooden muntin crossbars
      addSharpBox(parent, 0.055, h, dGlass + 0.02, x, y, z, mats.whiteTrim, false, false);
      addSharpBox(parent, w, 0.055, dGlass + 0.02, x, y + h * 0.16, z, mats.whiteTrim, false, false);
      addSharpBox(parent, w, 0.055, dGlass + 0.02, x, y - h * 0.16, z, mats.whiteTrim, false, false);
    } else {
      addSharpBox(parent, dFrame, h + 0.18, w + 0.18, x, y, z, mats.whiteTrim);
      addSharpBox(parent, dGlass, h, w, x, y, z, mats.darkGlass, false, false);
      addSharpBox(parent, dGlass + 0.02, h, 0.055, x, y, z, mats.whiteTrim, false, false);
      addSharpBox(parent, dGlass + 0.02, 0.055, w, x, y + h * 0.16, z, mats.whiteTrim, false, false);
      addSharpBox(parent, dGlass + 0.02, 0.055, w, x, y - h * 0.16, z, mats.whiteTrim, false, false);
    }
  };

  // EAST ARRIVAL FACADE (-Z, facing Rue du Lac & Doric Portico) — central entry opening X ∈ [-2.0, +2.0], Y ∈ [0, 3.65]
  addSharpBox(shell, 7.9, VILLA_H, WALL_T, -5.95, PY + VILLA_H / 2, -VILLA_D / 2 + WALL_T / 2, mats.whiteStucco);
  addSharpBox(shell, 7.9, VILLA_H, WALL_T, 5.95, PY + VILLA_H / 2, -VILLA_D / 2 + WALL_T / 2, mats.whiteStucco);
  addSharpBox(shell, 4.0, VILLA_H - 3.65, WALL_T, 0, PY + 3.65 + (VILLA_H - 3.65) / 2, -VILLA_D / 2 + WALL_T / 2, mats.whiteStucco);
  for (const wx of [-6.0, 0.0, 6.0]) {
    addLoosWindow(shell, wx, PY + 6.0, -VILLA_D / 2 + WALL_T / 2, 1.55, 1.95, true);
    addLoosWindow(shell, wx, PY + 9.15, -VILLA_D / 2 + WALL_T / 2, 1.45, 1.35, true);
  }
  for (const wx of [-6.0, 6.0]) {
    addLoosWindow(shell, wx, PY + 2.2, -VILLA_D / 2 + WALL_T / 2, 1.55, 1.85, true);
  }

  // WEST LAKESIDE FACADE (+Z, facing Lake Geneva & circular lawn) — wide ground veranda X ∈ [-6.4, +6.4]
  addSharpBox(shell, 3.5, VILLA_H, WALL_T, -8.15, PY + VILLA_H / 2, VILLA_D / 2 - WALL_T / 2, mats.whiteStucco);
  addSharpBox(shell, 3.5, VILLA_H, WALL_T, 8.15, PY + VILLA_H / 2, VILLA_D / 2 - WALL_T / 2, mats.whiteStucco);
  addSharpBox(shell, 12.8, VILLA_H - 3.95, WALL_T, 0, PY + 3.95 + (VILLA_H - 3.95) / 2, VILLA_D / 2 - WALL_T / 2, mats.whiteStucco);
  for (const wx of [-5.4, -1.8, 1.8, 5.4]) {
    addLoosWindow(shell, wx, PY + 5.95, VILLA_D / 2 - WALL_T / 2, 1.65, 2.05, true);
    addLoosWindow(shell, wx, PY + 9.15, VILLA_D / 2 - WALL_T / 2, 1.55, 1.35, true);
  }

  // NORTH FLANK WALL (-X, facing arrival drive turnaround)
  addSharpBox(shell, WALL_T, VILLA_H, VILLA_D, -VILLA_W / 2 + WALL_T / 2, PY + VILLA_H / 2, 0, mats.whiteStucco);
  for (const wz of [-3.6, 0.0, 3.6]) {
    addLoosWindow(shell, -VILLA_W / 2 + WALL_T / 2, PY + 2.2, wz, 1.50, 1.85, false);
    addLoosWindow(shell, -VILLA_W / 2 + WALL_T / 2, PY + 5.95, wz, 1.50, 1.95, false);
    addLoosWindow(shell, -VILLA_W / 2 + WALL_T / 2, PY + 9.15, wz, 1.45, 1.30, false);
  }

  // SOUTH FLANK WALL (+X, facing Hugo Ehrlich's reflecting pool court!)
  addSharpBox(shell, WALL_T, VILLA_H, VILLA_D, VILLA_W / 2 - WALL_T / 2, PY + VILLA_H / 2, 0, mats.whiteStucco);
  for (const wz of [-2.0, 2.0]) {
    addLoosWindow(shell, VILLA_W / 2 - WALL_T / 2, PY + 2.2, wz, 1.55, 1.95, false);
    addLoosWindow(shell, VILLA_W / 2 - WALL_T / 2, PY + 5.95, wz, 1.55, 1.95, false);
    addLoosWindow(shell, VILLA_W / 2 - WALL_T / 2, PY + 9.15, wz, 1.45, 1.30, false);
  }

  // ICONIC TWIN CYLINDRICAL SOUTH CORNER TURRETS (+X, +Z and +X, -Z — exact match to real Clarens aerial photo!)
  for (const tz of [VILLA_D / 2 - 0.35, -VILLA_D / 2 + 0.35]) {
    const tx = VILLA_W / 2 - 0.35;
    const tur = new THREE.Mesh(new THREE.CylinderGeometry(TURRET_R, TURRET_R, VILLA_H + 0.65, 36), mats.whiteStucco);
    tur.position.set(tx, PY + (VILLA_H + 0.65) / 2, tz);
    tur.castShadow = true;
    tur.receiveShadow = true;
    shell.add(tur);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(TURRET_R + 0.16, TURRET_R + 0.16, 0.44, 36), mats.copper);
    cap.position.set(tx, PY + VILLA_H + 0.78, tz);
    cap.castShadow = true;
    shell.add(cap);
    // Curved panoramic turret window band overlooking Lake Geneva / reflecting pool!
    const winArc = new THREE.Mesh(
      new THREE.CylinderGeometry(TURRET_R + 0.04, TURRET_R + 0.04, 1.75, 20, 1, true, Math.PI * 0.15, Math.PI * 0.7),
      mats.darkGlass,
    );
    winArc.position.set(tx, PY + 5.95, tz);
    shell.add(winArc);
  }

  // =========================================================================
  // LAYER 4: EAST TETRASTYLE DORIC PORTICO (-Z) & LAKESIDE DORIC LOGGIA (+Z)
  // =========================================================================
  const port = layers.doricPortico;
  const PORT_Z = -VILLA_D / 2 - 2.35;
  // Projecting limestone portico podium + 3 broad ceremonial arrival steps facing Rue du Lac (-Z)
  addBeveledBox(port, 9.6, PY, 3.6, 0, PY / 2, -VILLA_D / 2 - 1.5, mats.limestone, { radius: 0.015 });
  addBeveledBox(port, 7.8, 0.28, 1.15, 0, 0.14, -VILLA_D / 2 - 3.85, mats.limestone, { radius: 0.012 });
  addBeveledBox(port, 7.8, 0.28, 0.60, 0, 0.42, -VILLA_D / 2 - 3.55, mats.limestone, { radius: 0.012 });
  // 4 Monumental Tapered Fluted Jura Limestone Doric Columns (Loos's classical anchor!)
  for (const cx of [-3.6, -1.2, 1.2, 3.6]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.35, 3.70, 20), mats.limestone);
    col.position.set(cx, PY + 1.85, PORT_Z);
    col.castShadow = true;
    col.receiveShadow = true;
    port.add(col);
    const ech = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.30, 0.18, 20), mats.limestone);
    ech.position.set(cx, PY + 3.78, PORT_Z);
    port.add(ech);
    addBeveledBox(port, 0.86, 0.16, 0.86, cx, PY + 3.94, PORT_Z, mats.limestone, { radius: 0.01 });
  }
  // Unornamented Doric architrave & upper balcony parapet over the entrance portico
  addBeveledBox(port, 9.5, 0.68, 3.8, 0, PY + 4.36, -VILLA_D / 2 - 1.45, mats.limestone, { radius: 0.015 });
  addBeveledBox(port, 9.3, 0.94, 0.24, 0, PY + 5.14, -VILLA_D / 2 - 3.22, mats.whiteStucco, { radius: 0.012 });
  addBeveledBox(port, 0.24, 0.94, 3.4, -4.55, PY + 5.14, -VILLA_D / 2 - 1.55, mats.whiteStucco, { radius: 0.012 });
  addBeveledBox(port, 0.24, 0.94, 3.4, 4.55, PY + 5.14, -VILLA_D / 2 - 1.55, mats.whiteStucco, { radius: 0.012 });

  // WEST LAKESIDE GLAZED VERANDA & DORIC LOGGIA COLONNADE (+Z facing Lake Geneva!)
  addSharpBox(port, 12.8, 3.92, 0.08, 0, PY + 1.96, VILLA_D / 2 - 1.55, mats.clearGlass, false, false);
  for (let mx = -6.2; mx <= 6.25; mx += 2.06) {
    addSharpBox(port, 0.08, 3.92, 0.18, mx, PY + 1.96, VILLA_D / 2 - 1.55, mats.whiteTrim);
  }
  for (const vx of [-4.2, -1.4, 1.4, 4.2]) {
    const lCol = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.30, 3.92, 18), mats.limestone);
    lCol.position.set(vx, PY + 1.96, VILLA_D / 2 - 0.35);
    lCol.castShadow = true;
    lCol.receiveShadow = true;
    port.add(lCol);
  }

  // =========================================================================
  // LAYER 5: DOUBLE-HEIGHT OVAL ENTRANCE FOYER (OCHRE MARBLE + GOLD MOSAIC!)
  //   Immediately inside the East Doric Entrance (-Z), center (0, -3.4)
  // =========================================================================
  const foyer = layers.ovalFoyer;
  const ovalWall = new THREE.Mesh(
    new THREE.CylinderGeometry(3.35, 3.35, 5.15, 36, 1, true, Math.PI * 0.22, Math.PI * 1.56),
    mats.ochreMarble,
  );
  ovalWall.material.side = THREE.DoubleSide;
  ovalWall.scale.set(1.18, 1.0, 0.92);
  ovalWall.rotation.y = Math.PI; // Open toward East (-Z) entry doorway!
  ovalWall.position.set(0, PY + 2.575, -3.4);
  foyer.add(ovalWall);
  // Gilded Gold-Mosaic Domed Vault crowning the double-height oval foyer!
  const goldVault = new THREE.Mesh(
    new THREE.SphereGeometry(3.36, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.48),
    mats.goldMosaic,
  );
  goldVault.material.side = THREE.BackSide;
  goldVault.scale.set(1.18, 0.48, 0.92);
  goldVault.position.set(0, PY + 4.95, -3.4);
  foyer.add(goldVault);
  // Signature Loosian Black-and-White Checkerboard Marble Foyer Floor!
  addSharpBox(foyer, 7.8, 0.08, 6.4, 0, PY + 0.04, -3.4, mats.checkerMarble, false, true);
  // Classical ochre-marble plinth ring & warm gilded dome chandelier light
  const foyerPl = new THREE.PointLight('#ffdf9c', 12.0, 16, 1.55);
  foyerPl.position.set(0, PY + 5.2, -3.4);
  foyer.add(foyerPl);
  interiorLights.push(foyerPl);

  // =========================================================================
  // LAYER 6: COFFERED DARK-OAK MUSIC SALON & MAHOGANY LIBRARY (+Z Lakeside Wing)
  // =========================================================================
  const sal = layers.salons;
  // Dark-oak parquet floor & glossy mahogany lower wainscoting (X ∈ [-9.2, +9.2], Z ∈ [+0.2, +7.2])
  addSharpBox(sal, 18.4, 0.08, 7.0, 0, PY + 0.04, 3.7, mats.darkOak, false, true);
  addSharpBox(sal, 0.16, 2.55, 7.0, -9.1, PY + 1.28, 3.7, mats.mahogany);
  addSharpBox(sal, 0.16, 2.55, 7.0, 9.1, PY + 1.28, 3.7, mats.mahogany);
  addSharpBox(sal, 18.4, 2.55, 0.16, 0, PY + 1.28, 0.28, mats.mahogany);
  // Deep Coffered Dark-Oak Ceiling Beam Grid (signature Adolf Loos tactile warmth!)
  for (let cx = -8.4; cx <= 8.45; cx += 2.4) {
    addSharpBox(sal, 0.24, 0.34, 6.9, cx, PY + 3.88, 3.7, mats.darkOak);
  }
  for (let cz = 1.0; cz <= 6.2; cz += 2.4) {
    addSharpBox(sal, 18.2, 0.34, 0.24, 0, PY + 3.88, cz, mats.darkOak);
  }
  // Ochre-marble fireplace inglenook + grand concert piano silhouette + woven rug
  addBeveledBox(sal, 2.8, 2.1, 0.72, -3.4, PY + 1.05, 0.68, mats.ochreMarble, { radius: 0.015 });
  addSharpBox(sal, 1.35, 1.15, 0.76, -3.4, PY + 0.62, 0.70, mats.blackMarble, false, false);
  // Polished mahogany table & lakeside salon armchairs
  addBeveledBox(sal, 2.6, 0.09, 1.25, 2.4, PY + 0.76, 3.8, mats.mahogany, { radius: 0.015 });
  for (const [lx, lz] of [[1.3, 3.3], [3.5, 3.3], [1.3, 4.3], [3.5, 4.3]] as const) {
    addSharpBox(sal, 0.08, 0.72, 0.08, lx, PY + 0.38, lz, mats.darkOak);
  }
  const salPl = new THREE.PointLight('#ffe0a8', 11.5, 20, 1.6);
  salPl.position.set(0, PY + 3.2, 3.8);
  sal.add(salPl);
  interiorLights.push(salPl);

  // =========================================================================
  // LAYER 7: CELEBRATED MONOCHROME MARBLE BATHROOMS (BLACK BELGIAN & CARRARA!)
  //   Upper Level (Y = PY + 4.35 m), Flanking the Oval Foyer on +X (Black) & -X (White)!
  // =========================================================================
  const bath = layers.marbleBath;
  const BY = PY + 4.35;

  // BLACK BELGIAN MARBLE BATHROOM (X ∈ [+3.8, +9.2], Z ∈ [-7.2, -0.6])
  addSharpBox(bath, 5.4, 0.08, 6.6, 6.5, BY + 0.04, -3.9, mats.blackMarble, false, true);
  addSharpBox(bath, 5.4, 3.30, 0.16, 6.5, BY + 1.65, -7.12, mats.blackMarble);
  addSharpBox(bath, 0.16, 3.30, 6.6, 3.88, BY + 1.65, -3.9, mats.blackMarble);
  addSharpBox(bath, 0.16, 3.30, 6.6, 9.12, BY + 1.65, -3.9, mats.blackMarble);
  // Monolithic Sunken Black Belgian Marble Tub (true recessed inner basin rim!) + Brass Hardware & Gilded Mirror!
  addBeveledBox(bath, 2.65, 0.68, 0.18, 5.6, BY + 0.34, -5.22, mats.blackMarble, { radius: 0.015 });
  addBeveledBox(bath, 2.65, 0.68, 0.18, 5.6, BY + 0.34, -6.48, mats.blackMarble, { radius: 0.015 });
  addBeveledBox(bath, 0.18, 0.68, 1.44, 4.36, BY + 0.34, -5.85, mats.blackMarble, { radius: 0.015 });
  addBeveledBox(bath, 0.18, 0.68, 1.44, 6.84, BY + 0.34, -5.85, mats.blackMarble, { radius: 0.015 });
  addSharpBox(bath, 2.34, 0.14, 1.12, 5.6, BY + 0.12, -5.85, mats.blackMarble, false, true);
  const tubWater = new THREE.Mesh(new THREE.PlaneGeometry(2.30, 1.08), mats.poolWater);
  tubWater.rotation.x = -Math.PI / 2;
  tubWater.position.set(5.6, BY + 0.54, -5.85);
  bath.add(tubWater);
  addSharpBox(bath, 0.08, 0.44, 0.24, 6.75, BY + 0.88, -5.85, mats.brass);
  addBeveledBox(bath, 1.75, 1.45, 0.08, 5.6, BY + 1.92, -6.98, mats.brass, { radius: 0.012 });
  addSharpBox(bath, 1.56, 1.26, 0.10, 5.6, BY + 1.92, -6.96, mats.darkGlass, false, false);
  // Marble vanity console & brass sconces
  addBeveledBox(bath, 1.4, 0.86, 0.62, 7.8, BY + 0.43, -4.2, mats.blackMarble, { radius: 0.015 });
  const bathPl = new THREE.PointLight('#fff0d4', 10.5, 13, 1.55);
  bathPl.position.set(6.4, BY + 2.85, -4.2);
  bath.add(bathPl);
  interiorLights.push(bathPl);

  // WHITE CARRARA MARBLE BATHROOM (X ∈ [-9.2, -3.8], Z ∈ [-7.2, -0.6])
  addSharpBox(bath, 5.4, 0.08, 6.6, -6.5, BY + 0.04, -3.9, mats.whiteCarrara, false, true);
  addSharpBox(bath, 5.4, 3.30, 0.16, -6.5, BY + 1.65, -7.12, mats.whiteCarrara);
  addSharpBox(bath, 0.16, 3.30, 6.6, -3.88, BY + 1.65, -3.9, mats.whiteCarrara);
  addBeveledBox(bath, 2.45, 0.64, 1.26, -5.6, BY + 0.32, -5.8, mats.whiteCarrara, { radius: 0.02 });
  addSharpBox(bath, 2.05, 0.50, 0.92, -5.6, BY + 0.41, -5.8, mats.poolWater, false, false);

  return { interiorLights, poolWaterTex: mats.poolWater.normalMap ?? null };
}

import * as THREE from 'three';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  BAY_COUNT,
  BAY_W,
  FLOOR_H,
  PILOTI_TOP_Y,
  ROOF_Y,
  RUE_STORY_IDX,
  SLAB_LEN,
  SLAB_W,
  STORY_COUNT,
  TRANSFER_TOP_Y,
  Z_CENTER,
  Z_EAST,
  Z_WEST,
} from './uniteMarsellaConstants';

export interface UniteMaterials {
  betonBrut: THREE.MeshStandardMaterial;
  betonBrutDark: THREE.MeshStandardMaterial;
  betonRoof: THREE.MeshStandardMaterial;
  trackPaving: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  oakTimber: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  polyRed: THREE.MeshStandardMaterial;
  polyYellow: THREE.MeshStandardMaterial;
  polyBlue: THREE.MeshStandardMaterial;
  polyGreen: THREE.MeshStandardMaterial;
  polyWhite: THREE.MeshStandardMaterial;
  poolWater: THREE.MeshStandardMaterial;
  modulorStele: THREE.MeshStandardMaterial;
}

export interface UniteArchResult {
  interiorLights: THREE.PointLight[];
}

/**
 * Builds ONE sculptural tapered Le Corbusier *Béton Brut* Pilotis Pair + Transverse Transfer Beam!
 * Exact trapezoidal muscle-leg silhouette tapering gracefully from the broad top haunch down to the ground plinth!
 */
function buildSculptedPilotiGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Cross-section in Z–Y plane (single muscular tapered concrete leg `3.2 m` wide at top, `1.7 m` at ground!)
  shape.moveTo(-0.85, 0);
  shape.lineTo(0.85, 0);
  shape.lineTo(1.75, PILOTI_TOP_Y);
  shape.lineTo(-1.75, PILOTI_TOP_Y);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.45, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 });
  geo.rotateY(-Math.PI / 2);
  geo.translate(0.725, 0, 0);
  return geo;
}

/**
 * Builds Layers 2–6 of Le Corbusier's Unité d'Habitation de Marsella (1945–1952):
 *  - Layer 2: 34 Sculpted Tapered *Béton Brut* Pilotis (`17 pairs`), Hollow Artificial Ground Transfer Slab,
 *             Monumental Glazed Entry Lobby, Angled Park Canopy & Board-Formed Modulor Stele
 *  - Layer 3: Full 18-Story Concrete Structural Grid, Blind North Mistral Wind-Wall + Cylindrical Fire-Escape Stair Tower,
 *             Deep East/West/South *Brise-Soleil* Loggia Grid & Precast Slatted Concrete Balustrades
 *  - Layer 4: Authentic Le Corbusier **Salubra Polychromy** (Red, Yellow, Cobalt Blue, Emerald Green recessed loggia reveals
 *             via ultra-fast `InstancedMesh`!) + Double-Height 7th–8th Floor *Rue Intérieure* Vertical Louvered Band
 *  - Layer 5: Detailed Walk-In **Double-Height Model L-Duplex Apartment** (Level 4–5, `X ≈ -11.8 m`) with open-tread Prouvé stair,
 *             mezzanine bedroom, timber *pan de verre* window wall & Perriand kitchen counter!
 *  - Layer 6: **THE LEGENDARY SCULPTURAL *TOIT-TERRASSE* (`Y = 51.75 m`)**: 1.65 m horizon parapet, 300 m running track,
 *             boat-hull vaulted concrete Gymnasium (*MaMo*), twin conical ocean-liner ventilation funnels, lift tower,
 *             sculpted concrete ramp, nursery, open-air theatre & turquoise children's paddling pool!
 */
export function buildUniteMarsellaArchitecture(
  layers: Record<string, THREE.Group>,
  mats: UniteMaterials,
): UniteArchResult {
  const interiorLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: 34 SCULPTED PILOTIS, ARTIFICIAL GROUND, ENTRY CANOPY & MODULOR STELE
  // =========================================================================
  const pil = layers.pilotis;
  const pilotiGeo = buildSculptedPilotiGeo();

  for (let i = 0; i < BAY_COUNT; i++) {
    const px = -SLAB_LEN / 2 + (i + 0.5) * BAY_W;
    // Twin muscular tapered concrete pilotis flanking the central longitudinal service spine!
    for (const side of [-1, 1] as const) {
      const leg = new THREE.Mesh(pilotiGeo, mats.betonBrut);
      leg.position.set(px, 0, Z_CENTER + side * 6.4);
      leg.castShadow = true;
      leg.receiveShadow = true;
      pil.add(leg);
    }
    // Deep haunched transverse transfer cross-beam uniting each pilotis pair
    addBeveledBox(pil, 1.55, 1.55, SLAB_W - 1.2, px, PILOTI_TOP_Y + 0.55, Z_CENTER, mats.betonBrut, { radius: 0.04 });
  }
  // Massive Hollow-Box Artificial Ground Transfer Deck (*Sol Artificiel*, `Y = 7.6..9.6 m`)!
  addBeveledBox(pil, SLAB_LEN + 0.4, 2.0, SLAB_W + 0.2, 0, PILOTI_TOP_Y + 1.0, Z_CENTER, mats.betonBrut, { radius: 0.04 });

  // Ground-Level Glazed Entrance Hall & Elevator Core rising through the pilotis (`X ∈ [-4, +14]`)
  addBeveledBox(pil, 17.5, PILOTI_TOP_Y, 11.5, 4.5, PILOTI_TOP_Y / 2, Z_CENTER + 0.8, mats.betonBrutDark, { radius: 0.03 });
  addSharpBox(pil, 14.5, PILOTI_TOP_Y - 0.8, 0.14, 4.5, PILOTI_TOP_Y / 2, Z_CENTER - 4.95, mats.clearGlass, false, false);
  addSharpBox(pil, 14.5, PILOTI_TOP_Y - 0.8, 0.14, 4.5, PILOTI_TOP_Y / 2, Z_CENTER + 6.55, mats.clearGlass, false, false);
  // Iconic Angled Sculpted Concrete Entrance Canopy projecting into the wooded East Park (`+Z = +8.5..+22.5`)!
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.42, 14.2), mats.betonBrut);
  canopy.position.set(4.5, 4.6, Z_EAST + 6.8);
  canopy.rotation.x = -0.14;
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  pil.add(canopy);
  addBeveledBox(pil, 0.55, 4.4, 0.55, 1.4, 2.2, Z_EAST + 12.2, mats.betonBrutDark, { radius: 0.02 });
  addBeveledBox(pil, 0.55, 4.4, 0.55, 7.6, 2.2, Z_EAST + 12.2, mats.betonBrutDark, { radius: 0.02 });

  // Iconic Freestanding Board-Formed Concrete MODULOR STELE on the West Forecourt (`X = +10.5, Z = -22.5`) — graphic ONLY on front/back faces!
  const steleMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 3.2, 0.46),
    [mats.betonBrut, mats.betonBrut, mats.betonBrut, mats.betonBrut, mats.modulorStele, mats.modulorStele],
  );
  steleMesh.position.set(10.5, 1.6, Z_WEST - 7.0);
  steleMesh.castShadow = true;
  steleMesh.receiveShadow = true;
  pil.add(steleMesh);

  // =========================================================================
  // LAYER 3: 18-STORY BÉTON BRUT STRUCTURAL FRAME, BLIND MISTRAL WALL & BRISE-SOLEIL
  // =========================================================================
  const frame = layers.concreteFrame;
  const bodyH = ROOF_Y - TRANSFER_TOP_Y; // 42.15 m
  const MOD_COUNT = 34;
  const MOD_W = SLAB_LEN / MOD_COUNT; // 3.97 m exact Modulor apartment bay!
  // Exact 1-bay Model Duplex opening between structural party fins m=13 (-15.88 m) and m=14 (-11.91 m)!
  const dupXMin = -SLAB_LEN / 2 + 13 * MOD_W + 0.14;
  const dupXMax = -SLAB_LEN / 2 + 14 * MOD_W - 0.14;
  const dupX = (dupXMin + dupXMax) * 0.5; // -13.90 m
  const dupW = dupXMax - dupXMin;         // 3.69 m (authentic 3.66 m Modulor width!)
  const dupY = TRANSFER_TOP_Y + 3 * FLOOR_H; // 18.03 m
  const dupH = FLOOR_H * 2;                  // 5.62 m double-height living bay!

  // Recessed dark interior architectural core volume — CLEANLY CARVED OUT around the Model Duplex so Point 04 is 100% open!
  const coreZ = Z_CENTER;
  const coreD = SLAB_W - 4.8;
  const lowerH = dupY - TRANSFER_TOP_Y;
  const upperH = ROOF_Y - (dupY + dupH);
  addSharpBox(frame, SLAB_LEN - 1.2, lowerH, coreD, 0, TRANSFER_TOP_Y + lowerH / 2, coreZ, mats.betonBrutDark, true, true);
  addSharpBox(frame, SLAB_LEN - 1.2, upperH, coreD, 0, dupY + dupH + upperH / 2, coreZ, mats.betonBrutDark, true, true);
  // Mid-band core blocks flanking Left, Right & Behind the carved-out Model Duplex bay!
  const leftW = dupXMin - (-SLAB_LEN / 2 + 0.6);
  addSharpBox(frame, leftW, dupH, coreD, -SLAB_LEN / 2 + 0.6 + leftW / 2, dupY + dupH / 2, coreZ, mats.betonBrutDark, true, true);
  const rightW = (SLAB_LEN / 2 - 0.6) - dupXMax;
  addSharpBox(frame, rightW, dupH, coreD, dupXMax + rightW / 2, dupY + dupH / 2, coreZ, mats.betonBrutDark, true, true);
  // Rear wall closing the back of the Model Duplex (East half of slab behind Z = Z_WEST + 12.2)
  const backD = (Z_EAST - 2.4) - (Z_WEST + 12.2);
  addSharpBox(frame, dupW + 0.2, dupH, backD, dupX, dupY + dupH / 2, Z_WEST + 12.2 + backD / 2, mats.betonBrutDark, true, true);

  // Reflective dark-framed *pan de verre* window glass bands across both long recessed facades!
  for (const side of [-1, 1] as const) {
    const gz = Z_CENTER + side * (SLAB_W / 2 - 2.32);
    addSharpBox(frame, SLAB_LEN - 1.6, bodyH - 0.6, 0.08, 0, TRANSFER_TOP_Y + bodyH / 2, gz, mats.clearGlass, false, false);
  }

  // ICONIC BLIND SCULPTURAL NORTH END WALL (`X = -67.5`) shielding the Cité Radieuse from Marseille's Mistral wind!
  addBeveledBox(frame, 1.2, bodyH + 1.8, SLAB_W + 0.2, -SLAB_LEN / 2 + 0.5, TRANSFER_TOP_Y + bodyH / 2 + 0.5, Z_CENTER, mats.betonBrut, { radius: 0.04 });
  // Sculptural freestanding cylindrical concrete Fire-Escape Stair Tower hugging the North-East corner!
  const stairCyl = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, bodyH + 4.0, 20), mats.betonBrut);
  stairCyl.position.set(-SLAB_LEN / 2 - 1.9, TRANSFER_TOP_Y + bodyH / 2 - 1.2, Z_EAST - 2.8);
  stairCyl.castShadow = true;
  stairCyl.receiveShadow = true;
  frame.add(stairCyl);
  // Horizontal concrete footbridges tying the fire stair tower cleanly to every 3rd *rue intérieure* floor!
  for (let s = 1; s < STORY_COUNT; s += 3) {
    addBeveledBox(frame, 2.2, 2.35, 2.0, -SLAB_LEN / 2 - 0.8, TRANSFER_TOP_Y + s * FLOOR_H + 1.15, Z_EAST - 2.8, mats.betonBrutDark, { radius: 0.02 });
  }

  // CONTINUOUS HORIZONTAL FLOOR SLABS & VERTICAL STRUCTURAL BRISE-SOLEIL FINS (East, West & South facades!)
  for (let s = 0; s <= STORY_COUNT; s++) {
    const sy = TRANSFER_TOP_Y + s * FLOOR_H;
    if (s === RUE_STORY_IDX + 1) continue;
    if (s === 4) {
      // Split Level-4 slab cleanly around the double-height living room of the Model Duplex (`X ∈ [dupXMin, dupXMax], Z ∈ [Z_WEST, Z_WEST + 7.2]`)!
      addSharpBox(frame, leftW + 0.6, 0.28, SLAB_W + 0.2, -SLAB_LEN / 2 + (leftW + 0.6) / 2, sy, Z_CENTER, mats.betonBrut, true, true);
      addSharpBox(frame, rightW + 0.6, 0.28, SLAB_W + 0.2, dupXMax + (rightW + 0.6) / 2, sy, Z_CENTER, mats.betonBrut, true, true);
      addSharpBox(frame, dupW + 0.2, 0.28, SLAB_W - 7.0, dupX, sy, Z_WEST + 7.2 + (SLAB_W - 7.0) / 2, mats.betonBrut, true, true);
      continue;
    }
    addSharpBox(frame, SLAB_LEN + 0.2, 0.28, SLAB_W + 0.2, 0, sy, Z_CENTER, mats.betonBrut, true, true);
  }

  // Vertical structural *brise-soleil* party fins (`35` modular fins = 2 apartments per structural bay = `3.97 m` Modulor width!)
  const finGeo = new THREE.BoxGeometry(0.24, bodyH, 2.45);
  const finInst = new THREE.InstancedMesh(finGeo, mats.betonBrut, (MOD_COUNT + 1) * 2);
  finInst.castShadow = true;
  finInst.receiveShadow = true;
  const dm = new THREE.Object3D();
  let fIdx = 0;
  for (let m = 0; m <= MOD_COUNT; m++) {
    const fx = -SLAB_LEN / 2 + m * MOD_W;
    for (const side of [-1, 1] as const) {
      dm.position.set(fx, TRANSFER_TOP_Y + bodyH / 2, Z_CENTER + side * (SLAB_W / 2 - 1.18));
      dm.rotation.set(0, 0, 0);
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      finInst.setMatrixAt(fIdx++, dm.matrix);
    }
  }
  finInst.instanceMatrix.needsUpdate = true;
  frame.add(finInst);

  // Iconic Precast Concrete *Claustra* Balcony Railings across ALL 34 × 13 × 2 East/West loggias (ultra-fast InstancedMesh!)
  const railGeo = new THREE.BoxGeometry(MOD_W - 0.34, 1.02, 0.14);
  const railPositions: [number, number, number][] = [];
  for (let s = 0; s < STORY_COUNT; s++) {
    if (s === RUE_STORY_IDX || s === RUE_STORY_IDX + 1) continue; // Rue Intérieure gets tall vertical louvers instead!
    const ry = TRANSFER_TOP_Y + s * FLOOR_H + 0.54;
    for (let m = 0; m < MOD_COUNT; m++) {
      const mx = -SLAB_LEN / 2 + (m + 0.5) * MOD_W;
      for (const side of [-1, 1] as const) {
        if (s === 4 && m === 13 && side === -1) continue; // Open 2-story double-height loggia of the Model Duplex!
        railPositions.push([mx, ry, Z_CENTER + side * (SLAB_W / 2 - 0.08)]);
      }
    }
  }
  const railInst = new THREE.InstancedMesh(railGeo, mats.betonBrut, railPositions.length);
  railInst.castShadow = true;
  railInst.receiveShadow = true;
  railPositions.forEach(([x, y, z], idx) => {
    dm.position.set(x, y, z);
    dm.rotation.set(0, 0, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    railInst.setMatrixAt(idx, dm.matrix);
  });
  railInst.instanceMatrix.needsUpdate = true;
  frame.add(railInst);

  // Open Sunlit South End Facade (`X = +67.5`) deep *brise-soleil* balconies (6 bays across 24 m!)
  for (let sb = 0; sb <= 6; sb++) {
    const sz = Z_WEST + sb * (SLAB_W / 6);
    addSharpBox(frame, 2.5, bodyH, 0.28, SLAB_LEN / 2 - 1.15, TRANSFER_TOP_Y + bodyH / 2, sz, mats.betonBrut);
  }
  for (let s = 0; s < STORY_COUNT; s++) {
    if (s === RUE_STORY_IDX + 1) continue;
    addSharpBox(frame, 0.16, 1.02, SLAB_W - 0.4, SLAB_LEN / 2 + 0.02, TRANSFER_TOP_Y + s * FLOOR_H + 0.54, Z_CENTER, mats.betonBrut);
  }

  // =========================================================================
  // LAYER 4: AUTHENTIC LE CORBUSIER SALUBRA POLYCHROMY & 7TH–8TH FLOOR RUE INTÉRIEURE!
  // =========================================================================
  const poly = layers.polychromy;

  // 1) Iconic Double-Height 7th–8th Floor *Rue Intérieure* (Hotel, Restaurant & Shops!) vertical concrete brise-soleil blades!
  const rueY = TRANSFER_TOP_Y + RUE_STORY_IDX * FLOOR_H;
  const rueH = FLOOR_H * 2;
  const bladeGeo = new THREE.BoxGeometry(0.16, rueH - 0.2, 1.65);
  const bladeCount = 136; // 68 vertical blades per side!
  const bladeInst = new THREE.InstancedMesh(bladeGeo, mats.betonBrut, bladeCount);
  bladeInst.castShadow = true;
  bladeInst.receiveShadow = true;
  let bIdx = 0;
  for (let k = 0; k < 68; k++) {
    const bx = -SLAB_LEN / 2 + 1.0 + k * ((SLAB_LEN - 2.0) / 67);
    for (const side of [-1, 1] as const) {
      dm.position.set(bx, rueY + rueH / 2, Z_CENTER + side * (SLAB_W / 2 - 0.85));
      dm.rotation.set(0, 0, 0);
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      bladeInst.setMatrixAt(bIdx++, dm.matrix);
    }
  }
  bladeInst.instanceMatrix.needsUpdate = true;
  poly.add(bladeInst);
  // Warm interior hotel/gallery glow backing the 7th–8th floor Rue Intérieure
  for (const side of [-1, 1] as const) {
    addSharpBox(poly, SLAB_LEN - 2.0, rueH - 0.4, 0.12, 0, rueY + rueH / 2, Z_CENTER + side * (SLAB_W / 2 - 2.0), mats.polyYellow, false, false);
  }

  // 2) SALUBRA POLYCHROME LOGGIA REVEALS (Red, Yellow, Ultramarine Blue, Emerald Green, Warm White!)
  // Authentic Le Corbusier color-rhythm painting the inner side walls & ceiling soffits of every loggia bay!
  const colorMats = [mats.polyRed, mats.polyYellow, mats.polyBlue, mats.polyGreen, mats.polyWhite];
  const colorBuckets: [number, number, number, boolean][][] = [[], [], [], [], []];
  for (let s = 0; s < STORY_COUNT; s++) {
    if (s === RUE_STORY_IDX || s === RUE_STORY_IDX + 1) continue;
    const cy = TRANSFER_TOP_Y + s * FLOOR_H + FLOOR_H * 0.5;
    for (let m = 0; m < MOD_COUNT; m++) {
      const mx = -SLAB_LEN / 2 + (m + 0.5) * MOD_W;
      // Deterministic Salubra architectural color composition (pairs & rhythmic primary blocks like the real Unité!)
      const cCode = (Math.floor(m / 2) * 3 + s * 5 + (m % 2)) % 9;
      const matIdx = cCode < 2 ? 0 : cCode < 4 ? 1 : cCode < 6 ? 2 : cCode < 7 ? 3 : 4;
      for (const side of [-1, 1] as const) {
        const cz = Z_CENTER + side * (SLAB_W / 2 - 1.18);
        // Left & right inner jamb cheek planes inside the loggia!
        colorBuckets[matIdx].push([mx - MOD_W / 2 + 0.14, cy, cz, false]);
        colorBuckets[matIdx].push([mx + MOD_W / 2 - 0.14, cy, cz, false]);
        // Painted soffit accent strip (skip mid-height soffit inside the open 2-story Model Duplex loggia!)
        if (!(s === 3 && m === 13 && side === -1)) {
          colorBuckets[matIdx].push([mx, cy + FLOOR_H * 0.44, cz, true]);
        }
      }
    }
  }
  const cheekGeo = new THREE.BoxGeometry(0.05, FLOOR_H - 0.34, 2.22);
  const soffitGeo = new THREE.BoxGeometry(MOD_W - 0.34, 0.05, 2.22);
  colorBuckets.forEach((items, cIdx) => {
    const cheeks = items.filter((it) => !it[3]);
    const soffits = items.filter((it) => it[3]);
    if (cheeks.length > 0) {
      const cInst = new THREE.InstancedMesh(cheekGeo, colorMats[cIdx], cheeks.length);
      cheeks.forEach(([x, y, z], i) => {
        dm.position.set(x, y, z);
        dm.rotation.set(0, 0, 0);
        dm.scale.set(1, 1, 1);
        dm.updateMatrix();
        cInst.setMatrixAt(i, dm.matrix);
      });
      cInst.instanceMatrix.needsUpdate = true;
      poly.add(cInst);
    }
    if (soffits.length > 0) {
      const sInst = new THREE.InstancedMesh(soffitGeo, colorMats[cIdx], soffits.length);
      soffits.forEach(([x, y, z], i) => {
        dm.position.set(x, y, z);
        dm.rotation.set(0, 0, 0);
        dm.scale.set(1, 1, 1);
        dm.updateMatrix();
        sInst.setMatrixAt(i, dm.matrix);
      });
      sInst.instanceMatrix.needsUpdate = true;
      poly.add(sInst);
    }
  });

  // =========================================================================
  // LAYER 5: DETAILED WALK-IN MODEL MODULOR L-DUPLEX APARTMENT (`dupX = -13.90`, `3.69 m × 5.62 m` exact Modulor bay!)
  // =========================================================================
  const dup = layers.duplexInterior;
  // Warm oak living room floor + white plaster ceiling + painted party walls (left cream-white, right cobalt blue!)
  addSharpBox(dup, dupW, 0.14, 10.2, dupX, dupY + 0.18, Z_WEST + 7.2, mats.oakTimber, false, true);
  addSharpBox(dup, dupW, 0.12, 10.2, dupX, dupY + dupH - 0.18, Z_WEST + 7.2, mats.polyWhite, false, true);
  addSharpBox(dup, 0.10, dupH - 0.28, 10.2, dupXMin + 0.06, dupY + dupH / 2, Z_WEST + 7.2, mats.polyWhite, false, true);
  addSharpBox(dup, 0.10, dupH - 0.28, 10.2, dupXMax - 0.06, dupY + dupH / 2, Z_WEST + 7.2, mats.polyBlue, false, true);
  // Cantilevered Mezzanine Bedroom Slab overlooking the double-height living room (`Z ∈ [Z_WEST + 7.2, Z_WEST + 12.2]`)!
  addBeveledBox(dup, dupW - 0.16, 0.22, 4.9, dupX, dupY + FLOOR_H + 0.10, Z_WEST + 9.7, mats.oakTimber, { radius: 0.015 });
  addSharpBox(dup, dupW - 0.16, 0.06, 0.06, dupX, dupY + FLOOR_H + 1.02, Z_WEST + 7.3, mats.darkSteel, false, false);
  addSharpBox(dup, dupW - 0.16, 0.04, 0.04, dupX, dupY + FLOOR_H + 0.54, Z_WEST + 7.3, mats.darkSteel, false, false);
  // Iconic Jean Prouvé Open-Tread Cantilevered Oak & Black-Steel Duplex Staircase climbing cleanly clear of the window frame + handrail!
  for (let st = 0; st < 11; st++) {
    addBeveledBox(dup, 0.86, 0.055, 0.25, dupXMin + 0.56, dupY + 0.34 + st * 0.24, Z_WEST + 4.8 + st * 0.24, mats.oakTimber, { radius: 0.006 });
  }
  const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 3.6), mats.darkSteel);
  stringer.position.set(dupXMin + 0.56, dupY + 1.55, Z_WEST + 6.0);
  stringer.rotation.x = -0.78;
  dup.add(stringer);
  const stairRail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 3.6), mats.darkSteel);
  stairRail.position.set(dupXMin + 0.98, dupY + 2.45, Z_WEST + 6.0);
  stairRail.rotation.x = -0.78;
  dup.add(stairRail);
  for (let p = 0; p < 4; p++) {
    addSharpBox(dup, 0.03, 0.95, 0.03, dupXMin + 0.98, dupY + 0.92 + p * 0.72, Z_WEST + 4.9 + p * 0.72, mats.darkSteel, false, false);
  }
  // Charlotte Perriand Oak Dining Table (real tabletop + 4 slender black-steel legs!) & Color-Blocked Kitchenette!
  addBeveledBox(dup, 1.85, 0.92, 0.72, dupX + 0.72, dupY + 0.70, Z_WEST + 8.0, mats.polyYellow, { radius: 0.015 });
  addBeveledBox(dup, 1.48, 0.06, 0.86, dupX + 0.62, dupY + 0.96, Z_WEST + 4.9, mats.oakTimber, { radius: 0.01 });
  for (const lx of [-0.64, 0.64]) {
    for (const lz of [-0.36, 0.36]) {
      addSharpBox(dup, 0.045, 0.76, 0.045, dupX + 0.62 + lx, dupY + 0.58, Z_WEST + 4.9 + lz, mats.darkSteel);
    }
  }
  // Full-Height Timber & Black-Steel *Pan de Verre* Window Wall opening onto the Polychrome Loggia (`Z = Z_WEST + 2.35 m`)!
  for (const mx of [-1.2, 0, 1.2]) {
    addSharpBox(dup, 0.07, dupH - 0.3, 0.10, dupX + mx, dupY + dupH / 2, Z_WEST + 2.35, mats.oakTimber);
  }
  addSharpBox(dup, dupW - 0.24, 0.10, 0.12, dupX, dupY + FLOOR_H, Z_WEST + 2.35, mats.oakTimber);
  // Warm interior architectural lighting inside the double-height model duplex
  const dupLight = new THREE.PointLight('#fff0d2', 16.0, 22, 1.4);
  dupLight.position.set(dupX, dupY + dupH - 0.9, Z_WEST + 5.5);
  dup.add(dupLight);
  interiorLights.push(dupLight);

  // =========================================================================
  // LAYER 6: THE LEGENDARY SCULPTURAL *TOIT-TERRASSE* (`Y = 51.75 m`) — 1:1 TO `unite_grid.png`!
  // =========================================================================
  const roof = layers.rooftop;
  // Main Roof Concrete Deck sitting flush above Layer 3's top slab (`ROOF_Y + 0.145 m`)!
  addSharpBox(roof, SLAB_LEN, 0.22, SLAB_W, 0, ROOF_Y + 0.04, Z_CENTER, mats.betonRoof, false, true);
  // Iconic Terracotta-Ochre 300 m Perimeter Running Track ribbon looping visibly above the roof deck (`ROOF_Y + 0.18 m`)!
  addSharpBox(roof, SLAB_LEN - 3.6, 0.05, 2.35, 0, ROOF_Y + 0.175, Z_WEST + 2.25, mats.trackPaving, false, true);
  addSharpBox(roof, SLAB_LEN - 3.6, 0.05, 2.35, 0, ROOF_Y + 0.175, Z_EAST - 2.25, mats.trackPaving, false, true);
  addSharpBox(roof, 2.35, 0.05, SLAB_W - 6.8, -SLAB_LEN / 2 + 2.9, ROOF_Y + 0.175, Z_CENTER, mats.trackPaving, false, true);
  addSharpBox(roof, 2.35, 0.05, SLAB_W - 6.8, SLAB_LEN / 2 - 2.9, ROOF_Y + 0.175, Z_CENTER, mats.trackPaving, false, true);

  // Iconic `1.65 m` High Raw Concrete Horizon-Framing Parapet Wall around all 4 edges!
  addBeveledBox(roof, SLAB_LEN + 0.2, 1.65, 0.36, 0, ROOF_Y + 0.82, Z_WEST + 0.18, mats.betonBrut, { radius: 0.02 });
  addBeveledBox(roof, SLAB_LEN + 0.2, 1.65, 0.36, 0, ROOF_Y + 0.82, Z_EAST - 0.18, mats.betonBrut, { radius: 0.02 });
  addBeveledBox(roof, 0.36, 1.65, SLAB_W, -SLAB_LEN / 2 + 0.18, ROOF_Y + 0.82, Z_CENTER, mats.betonBrut, { radius: 0.02 });
  addBeveledBox(roof, 0.36, 1.65, SLAB_W, SLAB_LEN / 2 - 0.18, ROOF_Y + 0.82, Z_CENTER, mats.betonBrut, { radius: 0.02 });

  // 1) ICONIC VAULTED CONCRETE GYMNASIUM (*Gymnase / MaMo*, `X ∈ [-16, +12]`) — upturned ocean-liner hull vault!
  const gymShape = new THREE.Shape();
  gymShape.moveTo(-6.2, 0);
  gymShape.lineTo(6.2, 0);
  gymShape.lineTo(6.2, 4.2);
  gymShape.quadraticCurveTo(0, 8.2, -6.2, 4.2);
  gymShape.closePath();
  const gymGeo = new THREE.ExtrudeGeometry(gymShape, { depth: 27.5, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
  gymGeo.rotateY(-Math.PI / 2);
  gymGeo.translate(12.0, ROOF_Y, Z_CENTER - 0.8);
  const gymMesh = new THREE.Mesh(gymGeo, mats.betonBrut);
  gymMesh.castShadow = true;
  gymMesh.receiveShadow = true;
  roof.add(gymMesh);
  // Clerestory glazing band slicing cleanly along both flanks of the gymnasium
  addSharpBox(roof, 24.5, 1.25, 12.6, -1.75, ROOF_Y + 3.4, Z_CENTER - 0.8, mats.clearGlass, false, false);
  // Exterior cantilevered concrete entrance stair into the Gymnasium
  addBeveledBox(roof, 4.8, 1.8, 2.6, 13.8, ROOF_Y + 0.9, Z_CENTER - 0.8, mats.betonBrutDark, { radius: 0.02 });

  // 2) TWO MONUMENTAL SCULPTURAL CONICAL VENTILATION FUNNELS (*Cheminées*, `X = -26.5` & `X = +42.5`)!
  for (const [fx, fz] of [[-26.5, Z_CENTER + 2.2], [42.5, Z_CENTER + 2.6]] as const) {
    // Sculpted flared base pedestal
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.2, 2.6, 20), mats.betonBrut);
    ped.position.set(fx, ROOF_Y + 1.3, fz);
    ped.castShadow = true;
    ped.receiveShadow = true;
    roof.add(ped);
    // Iconic trumpet-flared ocean-liner concrete chimney stack!
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 1.55, 5.4, 24), mats.betonBrut);
    stack.position.set(fx, ROOF_Y + 5.1, fz);
    stack.castShadow = true;
    stack.receiveShadow = true;
    roof.add(stack);
    // Deep recessed dark exhaust throat inside the funnel rim
    const throat = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.3, 0.4, 20), mats.darkSteel);
    throat.position.set(fx, ROOF_Y + 7.72, fz);
    roof.add(throat);
  }

  // 3) ELEVATOR MACHINE TOWER & SCULPTED ROOFTOP STAIR PAVILION (`X = +23.5, Z = Z_CENTER - 1.5`)
  addBeveledBox(roof, 9.5, 7.6, 8.8, 23.5, ROOF_Y + 3.8, Z_CENTER - 1.5, mats.betonBrut, { radius: 0.04 });
  addBeveledBox(roof, 4.6, 3.8, 6.2, 30.2, ROOF_Y + 1.9, Z_CENTER - 2.2, mats.betonBrutDark, { radius: 0.03 });
  // Sculptural curved concrete rooftop ramp leading up to the observation solarium
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.36, 2.2), mats.betonBrut);
  ramp.position.set(34.5, ROOF_Y + 1.85, Z_CENTER - 4.8);
  ramp.rotation.z = -0.26;
  ramp.castShadow = true;
  roof.add(ramp);

  // 4) KINDERGARTEN NURSERY, ARTIFICIAL CONCRETE PLAY MOUNTAIN & TURQUOISE PADDLING POOL (`X = +48..+63`)!
  addBeveledBox(roof, 10.5, 3.8, 12.2, 51.5, ROOF_Y + 1.9, Z_CENTER - 1.5, mats.betonBrut, { radius: 0.03 });
  addSharpBox(roof, 9.4, 2.6, 12.4, 51.5, ROOF_Y + 1.7, Z_CENTER - 1.5, mats.clearGlass, false, false);
  // Hollow white stepped coping rim & shimmering turquoise water of Le Corbusier's rooftop children's paddling pool (`X ∈ [56.0, 63.8]`)!
  const px = 59.8;
  const pz = Z_CENTER - 0.8;
  addBeveledBox(roof, 7.6, 0.62, 0.48, px, ROOF_Y + 0.42, pz - 4.9, mats.polyWhite, { radius: 0.02 });
  addBeveledBox(roof, 7.6, 0.62, 0.48, px, ROOF_Y + 0.42, pz + 4.9, mats.polyWhite, { radius: 0.02 });
  addBeveledBox(roof, 0.48, 0.62, 9.4, px - 3.56, ROOF_Y + 0.42, pz, mats.polyWhite, { radius: 0.02 });
  addBeveledBox(roof, 0.48, 0.62, 9.4, px + 3.56, ROOF_Y + 0.42, pz, mats.polyWhite, { radius: 0.02 });
  // Turquoise tiled basin floor + shimmering animated water surface clearly visible from deck & sky!
  addSharpBox(roof, 6.7, 0.14, 9.3, px, ROOF_Y + 0.22, pz, mats.polyBlue, false, true);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(6.65, 9.25), mats.poolWater);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(px, ROOF_Y + 0.56, pz);
  roof.add(pool);
  // Sculptural concrete play wall with geometric punch-outs bordering the paddling pool
  addBeveledBox(roof, 0.48, 2.8, 8.6, 64.6, ROOF_Y + 1.5, pz, mats.betonBrut, { radius: 0.02 });

  // 5) NORTH OPEN-AIR AMPHITHEATRE STAGE & CURVED MISTRAL WINDBREAK SCREEN (`X = -52..-38`)!
  addBeveledBox(roof, 10.5, 4.4, 0.52, -48.0, ROOF_Y + 2.2, Z_WEST + 4.8, mats.betonBrut, { radius: 0.03 });
  addBeveledBox(roof, 0.52, 4.4, 11.5, -53.2, ROOF_Y + 2.2, Z_CENTER, mats.betonBrut, { radius: 0.03 });
  for (let t = 0; t < 4; t++) {
    addBeveledBox(roof, 1.15, 0.45 + t * 0.42, 11.0, -40.0 + t * 1.25, ROOF_Y + (0.45 + t * 0.42) / 2, Z_CENTER, mats.betonBrutDark, { radius: 0.02 });
  }

  return { interiorLights };
}

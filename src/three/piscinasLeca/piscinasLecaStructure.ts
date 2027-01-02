import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { DECK_Y, POOL_WATER_Y, PROMENADE_Y } from './piscinasLecaConstants';

export interface PiscinasLecaMaterials {
  boardConcrete: THREE.MeshStandardMaterial;
  deckConcrete: THREE.MeshStandardMaterial;
  darkBalticPine: THREE.MeshStandardMaterial;
  copperRoof: THREE.MeshStandardMaterial;
  graniteRock: THREE.MeshStandardMaterial;
  poolWater: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  sandBeach: THREE.MeshStandardMaterial;
}

/** Sculptural faceted Atlantic granite coastal outcrop boulder */
function addGraniteBoulder(
  parent: THREE.Group,
  x: number, y: number, z: number,
  sx: number, sy: number, sz: number,
  rotY: number,
  mat: THREE.Material,
  seed: number,
) {
  const geo = new THREE.DodecahedronGeometry(1.0, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n = 1.0 + 0.18 * Math.sin(vx * 4.1 + seed) * Math.cos(vz * 3.7 - seed * 0.6) + 0.10 * Math.cos(vy * 5.3 + seed);
    pos.setXYZ(i, vx * sx * n, vy * sy * (vy < 0 ? 0.55 : n), vz * sz * n);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
}

/**
 * Builds Layers 2–7 of Álvaro Siza Vieira's Piscinas das Marés (Leça da Palmeira, 1961–1966):
 *  - Natural weathered dark Atlantic granite outcrops preserved untouched around & INSIDE both saltwater pools!
 *  - Coastal Avenida da Liberdade retaining parapet (+4.20 m) & angled 30° phenomenological concrete entry ramps
 *  - Semi-buried board-formed concrete changing pavilions, showers & café with dark Baltic pine & patinated copper roofs
 *  - Iconic 33 m Rectangular Saltwater Adults' Tidal Pool (X ∈ [-34, -2], Z ∈ [+4, +34]) slicing straight into the reef!
 *  - Sheltered Curvilinear Children's Saltwater Pool (center (+14, -9)) & Siza's crisp concrete footbridge!
 */
export function buildPiscinasLecaArchitecture(
  layers: Record<string, THREE.Group>,
  _pbr: ArchvizPhotoPbrLibrary,
  mats: PiscinasLecaMaterials,
) {
  // =========================================================================
  // LAYER 2: NATURAL DARK ATLANTIC GRANITE REEF OUTCROPS IN SITU
  //   Matching exact dark rocky promontories visible on `piscinas_leca_ortho_2k.webp`!
  // =========================================================================
  const reef = layers.graniteReef;
  const rockSpecs: [number, number, number, number, number, number, number, number][] = [
    // Massive Western & Southern Atlantic surf reef framing the 33 m Adults' Pool!
    [-46, 0.3, 18, 9.5, 2.2, 11.0, 0.3, 1],
    [-39, 0.5, 34, 8.2, 2.0, 9.5, 1.1, 2],
    [-26, 0.4, 42, 11.0, 2.3, 8.6, 0.6, 3],
    [-8, 0.3, 40, 10.5, 2.1, 9.2, 2.1, 4],
    [6, 0.4, 30, 8.8, 1.9, 10.4, 0.9, 5],
    [16, 0.3, 20, 7.6, 1.8, 8.2, 1.6, 6],
    [-58, 0.4, 32, 12.0, 2.4, 14.0, 0.4, 7],
    [-76, 0.5, 28, 14.0, 2.5, 12.0, 1.9, 8],
    [48, 0.4, 24, 10.5, 2.1, 9.5, 0.7, 9],
    [68, 0.3, 30, 12.0, 2.2, 10.5, 1.4, 10],
    // Signature untouched granite boulders rising naturally INSIDE the seaward corner of the Adults' Pool!
    [-32.0, 0.45, 29.5, 4.4, 1.55, 4.8, 0.5, 11],
    [-24.5, 0.35, 32.5, 5.2, 1.35, 3.6, 1.8, 12],
    [-5.5, 0.40, 31.2, 3.8, 1.45, 4.2, 0.2, 13],
    // Protective coastal granite outcrops sheltering the curved Children's Pool (+14, -9)!
    [25.0, 0.65, -8.0, 6.2, 2.0, 7.4, 0.8, 14],
    [18.0, 0.55, 4.0, 5.6, 1.75, 5.2, 1.3, 15],
    [-42.0, 0.75, -8.0, 6.4, 2.1, 7.2, 2.4, 16],
  ];
  for (const [x, y, z, sx, sy, sz, ry, sd] of rockSpecs) {
    addGraniteBoulder(reef, x, y, z, sx, sy, sz, ry, mats.graniteRock, sd);
  }

  // =========================================================================
  // LAYER 3: AVENIDA DA LIBERDADE PARAPET (+4.2 m) & PHENOMENOLOGICAL RAMPS
  // =========================================================================
  const ramps = layers.rampsWalls;
  // Continuous coastal Avenida da Liberdade retaining seawall & sidewalk parapet (Y = +4.20 m, Z = -42.5 m!)
  addBeveledBox(ramps, 210.0, PROMENADE_Y, 1.4, 0, PROMENADE_Y / 2, -43.2, mats.boardConcrete, { radius: 0.02 });
  addBeveledBox(ramps, 210.0, 0.92, 0.42, 0, PROMENADE_Y + 0.46, -42.6, mats.boardConcrete, { radius: 0.015 });
  // Elevated Avenida da Liberdade pedestrian promenade strip behind the parapet (Z ∈ [-54, -43])
  addSharpBox(ramps, 210.0, 0.40, 12.0, 0, PROMENADE_Y - 0.20, -49.2, mats.deckConcrete, false, true);

  // SIZA'S ICONIC ANGLED 30° PHENOMENOLOGICAL ENTRY RAMP DESCENDING FROM +4.20 m TO +1.25 m!
  const rampLen = 22.0;
  const rampMesh = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.26, 3.2), mats.deckConcrete);
  rampMesh.position.set(-40.0, (PROMENADE_Y + DECK_Y) * 0.5, -36.5);
  rampMesh.rotation.z = -Math.atan2(PROMENADE_Y - DECK_Y, rampLen);
  rampMesh.castShadow = true;
  rampMesh.receiveShadow = true;
  ramps.add(rampMesh);
  // Parallel windowless board-formed concrete labyrinth walls cutting off traffic & sightlines during entry!
  addBeveledBox(ramps, 28.0, 3.45, 0.34, -36.0, DECK_Y + 1.72, -39.2, mats.boardConcrete, { radius: 0.015 });
  addBeveledBox(ramps, 24.0, 2.75, 0.34, -38.0, DECK_Y + 1.38, -33.6, mats.boardConcrete, { radius: 0.015 });
  // Iconic 30° diagonal solarium triangular terrace wall on West flank (clearly visible on `piscinas_leca_ortho_2k.webp`!)
  const diagWall = new THREE.Mesh(new THREE.BoxGeometry(19.0, 1.35, 0.36), mats.boardConcrete);
  diagWall.position.set(-54.0, DECK_Y + 0.42, -23.0);
  diagWall.rotation.y = -0.68;
  diagWall.castShadow = true;
  diagWall.receiveShadow = true;
  ramps.add(diagWall);

  // =========================================================================
  // LAYER 4: SEMI-BURIED CHANGING PAVILIONS & CAFÉ (STRICTLY < +4.20 m!!)
  //   X ∈ [-48, +12], Z ∈ [-40, -27] — matching real building strip on `piscinas_leca_ortho_2k.webp`!
  // =========================================================================
  const pav = layers.changingPavilions;
  // Low concrete & dark Baltic pine changing rooms (Men's, Women's, Showers, Café) tucked beneath promenade height!
  const pavBlocks: [number, number, number, number][] = [
    [-38.0, -30.5, 16.0, 6.2], // West café & bar pavilion
    [-19.5, -31.0, 18.0, 6.8], // Central men's & women's changing wing
    [1.0, -31.2, 16.0, 6.4],   // East shower & locker suite
  ];
  for (const [px, pz, pw, pd] of pavBlocks) {
    // Board-formed concrete perimeter spine walls (H = 2.65 m → top at 3.90 m, strictly BELOW +4.20 m street parapet!)
    addBeveledBox(pav, pw, 2.65, 0.34, px, DECK_Y + 1.325, pz - pd / 2, mats.boardConcrete, { radius: 0.015 });
    addBeveledBox(pav, 0.34, 2.65, pd, px - pw / 2, DECK_Y + 1.325, pz, mats.boardConcrete, { radius: 0.015 });
    addBeveledBox(pav, 0.34, 2.65, pd, px + pw / 2, DECK_Y + 1.325, pz, mats.boardConcrete, { radius: 0.015 });
    // Deep linseed-oiled dark Baltic pine (madeira de riga) recessed slatted changing doors & partitions!
    addBeveledBox(pav, pw - 0.8, 2.38, 0.16, px, DECK_Y + 1.22, pz + pd / 2 - 0.45, mats.darkBalticPine, { radius: 0.01 });
    for (let sx = -pw / 2 + 1.6; sx < pw / 2 - 1.0; sx += 2.2) {
      addSharpBox(pav, 0.12, 2.45, pd - 1.2, px + sx, DECK_Y + 1.24, pz, mats.darkBalticPine);
    }
    // Single-pitch weathered patinated copper roof slab sloping gently toward the Atlantic (top ≤ 4.02 m!)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.8, 0.18, pd + 1.1), mats.copperRoof);
    roof.position.set(px, DECK_Y + 2.70, pz);
    roof.rotation.x = 0.07; // Gentle coastal drip pitch seaward
    roof.castShadow = true;
    roof.receiveShadow = true;
    pav.add(roof);
  }

  // =========================================================================
  // LAYER 5: ICONIC 33 m SALTWATER ADULTS' TIDAL POOL (X ∈ [-34, -2], Z ∈ [+4, +34])
  //   Locked 1:1 to the exact emerald rectangular pool on `piscinas_leca_ortho_2k.webp`!
  // =========================================================================
  const adult = layers.adultPool;
  // Crisp board-formed concrete pool floor & razor-sharp perimeter coping walls slicing cleanly into the reef!
  const poolFloorMat = mats.deckConcrete;
  addSharpBox(adult, 32.0, 0.35, 30.0, -18.0, -0.35, 19.0, poolFloorMat, false, true);
  // North inland wall (Z = +4), East deck wall (X = -2), West ocean wall (X = -34), South angled reef wall (Z = +34)!
  addBeveledBox(adult, 33.4, 1.65, 0.72, -18.0, 0.50, 4.0, mats.boardConcrete, { radius: 0.018 });
  addBeveledBox(adult, 0.72, 1.65, 31.2, -2.0, 0.50, 19.0, mats.boardConcrete, { radius: 0.018 });
  addBeveledBox(adult, 0.76, 1.85, 31.2, -34.0, 0.42, 19.0, mats.boardConcrete, { radius: 0.018 });
  addBeveledBox(adult, 33.4, 1.75, 0.76, -18.0, 0.36, 34.0, mats.boardConcrete, { radius: 0.018 });
  // Tranquil Emerald-Teal Saltwater Basin Surface (`POOL_WATER_Y = 0.86 m`)!
  const adultWater = new THREE.Mesh(new THREE.PlaneGeometry(31.4, 29.4), mats.poolWater);
  adultWater.rotation.x = -Math.PI / 2;
  adultWater.position.set(-18.0, POOL_WATER_Y, 19.0);
  adultWater.receiveShadow = true;
  adult.add(adultWater);
  // Crisp concrete pool steps descending into the inland NE corner of the Adults' Pool
  for (let s = 0; s < 4; s++) {
    addBeveledBox(adult, 4.4, 0.24, 0.38, -5.2, DECK_Y - 0.16 - s * 0.24, 4.6 + s * 0.38, mats.deckConcrete, { radius: 0.01 });
  }

  // =========================================================================
  // LAYER 6: SHELTERED CURVED CHILDREN'S POOL (center +14, -9) & FOOTBRIDGE
  //   Locked 1:1 to the real emerald crescent children's pool on `piscinas_leca_ortho_2k.webp`!
  // =========================================================================
  const child = layers.childPool;
  const childRing = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.4, 1.35, 32, 1, true),
    mats.boardConcrete,
  );
  childRing.material.side = THREE.DoubleSide;
  childRing.position.set(14.0, 0.58, -9.0);
  childRing.castShadow = true;
  childRing.receiveShadow = true;
  child.add(childRing);
  const childWater = new THREE.Mesh(new THREE.CircleGeometry(7.05, 32), mats.poolWater);
  childWater.rotation.x = -Math.PI / 2;
  childWater.position.set(14.0, POOL_WATER_Y + 0.04, -9.0);
  childWater.receiveShadow = true;
  child.add(childWater);
  // Siza's crisp low concrete pedestrian footbridge & diving terrace linking the two pools!
  addBeveledBox(child, 14.5, 0.24, 2.4, 13.5, DECK_Y + 0.16, -2.2, mats.boardConcrete, { radius: 0.015 });
  addBeveledBox(child, 14.5, 0.06, 0.08, 13.5, DECK_Y + 1.04, -1.08, mats.darkSteel, { radius: 0.008 });
  for (let px = 7.0; px <= 20.0; px += 2.6) {
    addSharpBox(child, 0.06, 0.85, 0.06, px, DECK_Y + 0.62, -1.08, mats.darkSteel);
  }

  // =========================================================================
  // LAYER 7: SUNBATHING CONCRETE DECKS, STEPPED TERRACES & TIMBER BENCHES
  // =========================================================================
  const decks = layers.decks;
  // Main concrete sunbathing plateau connecting changing rooms (Z = -27) cleanly down to Adults' & Children's Pools!
  addBeveledBox(decks, 72.0, 0.42, 14.5, -16.0, DECK_Y - 0.21, -20.5, mats.deckConcrete, { radius: 0.02, cast: false });
  addBeveledBox(decks, 36.0, 0.42, 17.5, -18.0, DECK_Y - 0.21, -4.5, mats.deckConcrete, { radius: 0.02, cast: false });
  addBeveledBox(decks, 9.5, 0.42, 32.0, 3.0, DECK_Y - 0.21, 18.0, mats.deckConcrete, { radius: 0.02, cast: false });
  // Dark-oiled Baltic pine architectural benches & lifeguard deck details
  for (const [bx, bz] of [[-26, -15], [-10, -15], [4, -14], [3.5, 14]] as const) {
    addBeveledBox(decks, 3.4, 0.12, 0.56, bx, DECK_Y + 0.44, bz, mats.darkBalticPine, { radius: 0.01 });
    addSharpBox(decks, 0.22, 0.40, 0.46, bx - 1.2, DECK_Y + 0.20, bz, mats.boardConcrete);
    addSharpBox(decks, 0.22, 0.40, 0.46, bx + 1.2, DECK_Y + 0.20, bz, mats.boardConcrete);
  }
}

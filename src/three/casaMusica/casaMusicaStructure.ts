import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { HALL_HW, HALL_Y0, HALL_Y1, SHELL_LEN } from './casaMusicaConstants';
import { plazaHeightAt } from './casaMusicaWalk';

export interface CasaMusicaMaterials {
  whiteConcrete: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  goldWood: THREE.MeshStandardMaterial;
  azulejo: THREE.MeshStandardMaterial;
  stageOak: THREE.MeshStandardMaterial;
  seatCrimson: THREE.MeshStandardMaterial;
  aluminum: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  corrGlass: THREE.MeshPhysicalMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  glowMat: THREE.MeshStandardMaterial;
  organGold: THREE.MeshStandardMaterial;
}

export interface CasaMusicaArchResult {
  hallLights: THREE.PointLight[];
}

/** Build a True 3D Sinusoidal Corrugated Acoustic Glass Curtain Wall (Spanning widthZ × heightY at plane xPos!) */
function createCorrugatedGlassWall(
  widthZ: number,
  heightY: number,
  xPos: number,
  yCenter: number,
  mat: THREE.Material,
): THREE.Mesh {
  const segs = 48;
  const geo = new THREE.PlaneGeometry(widthZ, heightY, segs, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i);
    // Bold signature OMA sinusoidal glass corrugations (amplitude 0.44 m!)
    pos.setZ(i, Math.sin((u / widthZ) * Math.PI * 16) * 0.44);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.y = Math.PI / 2;
  mesh.position.set(xPos, yCenter, 0);
  return mesh;
}

/**
 * Builds Layers 2–7 of OMA / Rem Koolhaas & Cecil Balmond's Casa da Música (Porto, 1999–2005):
 *  - Sculpted undulating Roman Travertine public skate-scape plateau (104 × 84 m) & grand open entry stair
 *  - Self-supporting 40 cm white architectural-concrete asymmetric 7-sided folded polyhedron (51 × 44 × 39.5 m)
 *    with the colossal 21.6 × 16.2 m through-pierced Sala Suggia auditorium cutout carved end-to-end!
 *  - Twin opposing 3D sinusoidal corrugated acoustic glass walls + faceted triangular lobby windows
 *  - 1,238-seat Sala Suggia lined in giant gold-leaf embossed wood-grain acoustic panels, raked crimson tiers,
 *    blonde-oak symphony stage, golden pipe organ & suspended acoustic canopy
 *  - Celebrated hand-painted cobalt-blue Portuguese Azulejo VIP Room overlooking the hall
 *  - Spiraling public foyer promenade, brushed-aluminum escalators & glowing diagonal lobbies
 */
export function buildCasaMusicaArchitecture(
  layers: Record<string, THREE.Group>,
  _pbr: ArchvizPhotoPbrLibrary,
  mats: CasaMusicaMaterials,
): CasaMusicaArchResult {
  const hallLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: UNDULATING ROMAN TRAVERTINE PUBLIC SKATE-SCAPE PLAZA & ENTRY STAIR
  // =========================================================================
  const plaza = layers.travertinePlaza;
  const pGeo = new THREE.PlaneGeometry(104, 84, 48, 38);
  pGeo.rotateX(-Math.PI / 2);
  const pPos = pGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    pPos.setY(i, plazaHeightAt(pPos.getX(i), pPos.getZ(i)));
  }
  pGeo.computeVertexNormals();
  const plazaMesh = new THREE.Mesh(pGeo, mats.travertine);
  plazaMesh.receiveShadow = true;
  plazaMesh.castShadow = true;
  plaza.add(plazaMesh);
  addSharpBox(plaza, 104.2, 0.50, 84.2, 0, 0.16, 0, mats.travertine, false, true);

  // Monumental Open Diagonal Travertine Entry Staircase climbing dramatically into the South-East cliff!
  for (let s = 0; s < 16; s++) {
    addBeveledBox(plaza, 7.8, 0.24, 0.58, 15.8 - s * 0.28, 0.58 + s * 0.24, 21.8 - s * 0.48, mats.travertine, { radius: 0.012 });
  }
  // Brushed aluminum architectural handrails flanking the ceremonial entry stair
  const railLen = 9.4;
  for (const ox of [-3.7, 3.7]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, railLen), mats.aluminum);
    rail.position.set(13.6 + ox, 2.85, 18.0);
    rail.rotation.y = 0.52;
    rail.rotation.x = 0.42;
    plaza.add(rail);
  }

  // =========================================================================
  // LAYER 3: SELF-SUPPORTING 40 CM WHITE-CONCRETE FOLDED POLYHEDRON SHELL!
  //   True 7-sided asymmetric faceted silhouette extruded along X ∈ [-25.5, +25.5]
  //   with the 21.6 × 16.2 m Sala Suggia shoebox hole pierced cleanly right through!
  // =========================================================================
  const shell = layers.facetedShell;
  const outerPoly: [number, number][] = [
    [-14.5, 0.4],   // North-base pinch touching travertine plaza
    [-21.5, 13.5],  // Dramatic cantilevered North belly facet
    [-18.2, 29.8],  // Upper angled North shoulder facet
    [-4.2, 39.2],   // Sharp asymmetric crystalline diamond apex!
    [14.8, 34.4],   // Sloping South-East high roof ridge
    [22.4, 21.0],   // Dramatic overhanging South-East faceted cliff!
    [15.2, 0.4],    // South-base pinch touching travertine plaza
  ];

  const shellShape = new THREE.Shape();
  shellShape.moveTo(outerPoly[0][0], outerPoly[0][1]);
  for (let i = 1; i < outerPoly.length; i++) shellShape.lineTo(outerPoly[i][0], outerPoly[i][1]);
  shellShape.closePath();

  // Carve the colossal 21.6 × 16.2 m through-pierced Sala Suggia auditorium opening!
  const hallHole = new THREE.Path();
  hallHole.moveTo(-HALL_HW, HALL_Y0);
  hallHole.lineTo(HALL_HW, HALL_Y0);
  hallHole.lineTo(HALL_HW, HALL_Y1);
  hallHole.lineTo(-HALL_HW, HALL_Y1);
  hallHole.closePath();
  shellShape.holes.push(hallHole);

  const shellGeo = new THREE.ExtrudeGeometry(shellShape, { depth: SHELL_LEN, bevelEnabled: false });
  // Rotate so 2D shape (Z, Y) extrudes symmetrically along X ∈ [-25.5, +25.5]!
  shellGeo.rotateY(Math.PI / 2);
  shellGeo.translate(-SHELL_LEN / 2, 0, 0);
  // Crisp world-space planar UV projection for architectural board-tie white concrete!
  const sPos = shellGeo.attributes.position;
  const sNorm = shellGeo.attributes.normal;
  const sUv = shellGeo.attributes.uv;
  for (let i = 0; i < sPos.count; i++) {
    if (Math.abs(sNorm.getX(i)) > 0.6) {
      sUv.setXY(i, sPos.getZ(i) / 14.0, sPos.getY(i) / 14.0);
    } else {
      sUv.setXY(i, sPos.getX(i) / 14.0, (sPos.getY(i) + sPos.getZ(i) * 0.5) / 14.0);
    }
  }
  const shellMesh = new THREE.Mesh(shellGeo, mats.whiteConcrete);
  shellMesh.castShadow = true;
  shellMesh.receiveShadow = true;
  shell.add(shellMesh);

  // Sculptural inclined East & West prow concrete nose facets & rooftop skylight frames!
  for (const endSide of [-1, 1] as const) {
    const ex = endSide * (SHELL_LEN / 2);
    // Bold crisp architectural window surround framing the giant 21.6 × 16.2 m corrugated glass opening!
    addBeveledBox(shell, 0.72, 0.65, HALL_HW * 2 + 1.1, ex, HALL_Y0 - 0.15, 0, mats.darkSteel, { radius: 0.02 });
    addBeveledBox(shell, 0.72, 0.65, HALL_HW * 2 + 1.1, ex, HALL_Y1 + 0.15, 0, mats.darkSteel, { radius: 0.02 });
    addBeveledBox(shell, 0.72, HALL_Y1 - HALL_Y0 + 0.8, 0.65, ex, (HALL_Y0 + HALL_Y1) / 2, -HALL_HW - 0.2, mats.darkSteel, { radius: 0.02 });
    addBeveledBox(shell, 0.72, HALL_Y1 - HALL_Y0 + 0.8, 0.65, ex, (HALL_Y0 + HALL_Y1) / 2, HALL_HW + 0.2, mats.darkSteel, { radius: 0.02 });
  }
  // Signature rooftop terrace skylight boxes visible on `casa_musica_ortho_2k.webp`!
  addBeveledBox(shell, 11.5, 0.85, 7.6, -8.5, 36.8, -4.5, mats.darkSteel, { radius: 0.02 });
  addSharpBox(shell, 10.6, 0.90, 6.8, -8.5, 36.85, -4.5, mats.clearGlass, false, false);
  addBeveledBox(shell, 9.2, 0.80, 5.4, 9.0, 34.8, 4.2, mats.darkSteel, { radius: 0.02 });
  addSharpBox(shell, 8.4, 0.86, 4.6, 9.0, 34.85, 4.2, mats.clearGlass, false, false);

  // =========================================================================
  // LAYER 4: TWIN OPPOSING 3D SINUSOIDAL CORRUGATED ACOUSTIC GLASS WALLS!
  // =========================================================================
  const glass = layers.corrugatedGlass;
  const hallH = HALL_Y1 - HALL_Y0;
  const hallCY = (HALL_Y0 + HALL_Y1) / 2;
  for (const gx of [-SHELL_LEN / 2 + 0.12, SHELL_LEN / 2 - 0.12]) {
    glass.add(createCorrugatedGlassWall(HALL_HW * 2, hallH, gx, hallCY, mats.corrGlass));
    // Slender horizontal aluminum wind-girts spanning across the sinusoidal glass waves
    for (let gy = HALL_Y0 + 3.2; gy < HALL_Y1 - 1.5; gy += 3.25) {
      addSharpBox(glass, 0.14, 0.12, HALL_HW * 2, gx, gy, 0, mats.aluminum, false, false);
    }
  }
  // Dramatic faceted polygonal skylights & flank lobby windows sliced into the South-East cliff (+Z)
  for (const [wx, wy, ww, wh] of [
    [-11.0, 12.5, 11.5, 5.2],
    [10.5, 29.0, 12.0, 4.6],
    [13.0, 7.2, 9.2, 4.8],
  ] as const) {
    addBeveledBox(glass, ww + 0.4, wh + 0.4, 0.55, wx, wy, 19.2, mats.darkSteel, { radius: 0.02 });
    addSharpBox(glass, ww, wh, 0.62, wx, wy, 19.2, mats.clearGlass, false, false);
  }

  // =========================================================================
  // LAYER 5: SALA SUGGIA (1,238 SEATS) — GOLD-LEAF WOOD, ORGAN & STAGE!
  //   X ∈ [-24.5, +24.5], Z ∈ [-10.7, +10.7], Y ∈ [10.0, 26.2]
  // =========================================================================
  const hall = layers.suggiaHall;
  // Acoustic blonde-oak floor slab & suspended faceted white acoustic canopy
  addSharpBox(hall, SHELL_LEN - 1.4, 0.28, HALL_HW * 2 - 0.2, 0, HALL_Y0 + 0.14, 0, mats.stageOak, false, true);
  addSharpBox(hall, SHELL_LEN - 2.0, 0.24, HALL_HW * 2 - 0.4, 0, HALL_Y1 - 0.24, 0, mats.whiteConcrete);
  // Giant Gold-Leaf Embossed Wood-Grain Acoustic Plywood Flank Walls (North -Z & South +Z)!
  addSharpBox(hall, SHELL_LEN - 1.6, hallH - 0.6, 0.26, 0, hallCY, -HALL_HW + 0.15, mats.goldWood);
  addSharpBox(hall, SHELL_LEN - 1.6, hallH - 0.6, 0.26, 0, hallCY, HALL_HW - 0.15, mats.goldWood);
  // Elevated Symphony Orchestra Stage on East half (X ∈ [+8.5, +23.5]) framed against the Rotunda corrugated glass!
  addBeveledBox(hall, 14.8, 1.15, HALL_HW * 2 - 0.8, 16.0, HALL_Y0 + 0.72, 0, mats.stageOak, { radius: 0.02 });
  // Concert Grand Piano silhouette & choir risers on the blonde-oak stage
  addBeveledBox(hall, 2.5, 0.92, 1.6, 13.5, HALL_Y0 + 1.78, -1.8, mats.darkSteel, { radius: 0.04 });
  // Iconic Asymmetric Golden Pipe Organ mounted high on the North golden acoustic wall!
  for (let p = 0; p < 16; p++) {
    const ph = 3.2 + Math.sin(p * 0.42) * 2.1 + (p % 3) * 0.4;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, ph, 10), mats.organGold);
    pipe.position.set(11.0 + p * 0.48, HALL_Y0 + 7.2 + ph * 0.5, -HALL_HW + 0.55);
    hall.add(pipe);
  }
  // Raked Crimson-Velvet Symphony Seating Tiers rising smoothly toward West glass wall (X ∈ [-23.5, +6.5])!
  for (let r = 0; r < 18; r++) {
    const rx = 5.5 - r * 1.62;
    const ry = HALL_Y0 + 0.45 + r * 0.34;
    addSharpBox(hall, 1.48, 0.36, HALL_HW * 2 - 2.6, rx, ry, 0, mats.stageOak, false, true);
    addBeveledBox(hall, 0.78, 0.72, HALL_HW * 2 - 3.6, rx - 0.18, ry + 0.52, 0, mats.seatCrimson, { radius: 0.03 });
  }
  // Suspended geometric acoustic cloud baffles & warm symphonic stage spotlights!
  for (const bx of [-12, 0, 12]) {
    addBeveledBox(hall, 8.2, 0.24, 15.6, bx, HALL_Y1 - 1.65, 0, mats.whiteConcrete, { radius: 0.02 });
    addSharpBox(hall, 6.8, 0.08, 12.2, bx, HALL_Y1 - 1.80, 0, mats.glowMat, false, false);
  }
  for (const lx of [-14, 0, 14]) {
    const pl = new THREE.PointLight('#ffe5ad', 18.0, 44, 1.45);
    pl.position.set(lx, HALL_Y1 - 2.4, 0);
    hall.add(pl);
    hallLights.push(pl);
  }

  // =========================================================================
  // LAYER 6: CELEBRATED PORTUGUESE BLUE-AND-WHITE AZULEJO VIP ROOM!
  //   Perched along North upper flank (X ∈ [-10, +10], Z ∈ [-18.2, -11.0], Y ∈ [18.0, 24.8])
  // =========================================================================
  const vip = layers.azulejoRoom;
  addSharpBox(vip, 19.6, 0.22, 7.2, 0, 18.0, -14.6, mats.travertine, false, true);
  addSharpBox(vip, 19.6, 6.4, 0.22, 0, 21.2, -18.0, mats.azulejo);
  addSharpBox(vip, 0.22, 6.4, 7.2, -9.7, 21.2, -14.6, mats.azulejo);
  addSharpBox(vip, 0.22, 6.4, 7.2, 9.7, 21.2, -14.6, mats.azulejo);
  addSharpBox(vip, 19.6, 0.22, 7.2, 0, 24.4, -14.6, mats.whiteConcrete);
  // Panoramic interior VIP viewing window looking straight from the blue azulejo room into golden Sala Suggia!
  addSharpBox(vip, 12.0, 3.6, 0.08, 0, 20.6, -11.1, mats.clearGlass, false, false);
  addBeveledBox(vip, 19.6, 1.15, 0.28, 0, 18.6, -11.1, mats.azulejo, { radius: 0.015 });
  const vipPl = new THREE.PointLight('#eef6ff', 12.0, 18, 1.5);
  vipPl.position.set(0, 23.2, -14.6);
  vip.add(vipPl);
  hallLights.push(vipPl);

  // =========================================================================
  // LAYER 7: SPIRALING PUBLIC FOYER PROMENADE, ESCALATORS & ANGULAR LOBBIES
  // =========================================================================
  const prom = layers.promenade;
  // Ground-floor hollowed travertine entrance foyer under Sala Suggia (Y ∈ [0.5, 9.8])
  addSharpBox(prom, 44.0, 0.24, 24.0, 0, 0.65, 0, mats.travertine, false, true);
  // Brushed-aluminum diagonal escalators & cantilevered foyer landings rising around the auditorium box!
  const esc = new THREE.Mesh(new THREE.BoxGeometry(14.5, 1.1, 2.6), mats.aluminum);
  esc.position.set(-2.0, 5.2, 13.6);
  esc.rotation.z = 0.44;
  prom.add(esc);
  addBeveledBox(prom, 16.0, 0.34, 6.2, 8.0, 9.6, 14.2, mats.travertine, { radius: 0.02 });
  addSharpBox(prom, 16.0, 1.05, 0.08, 8.0, 10.3, 11.2, mats.clearGlass, false, false);
  const foyPl = new THREE.PointLight('#ffe8bc', 14.0, 32, 1.5);
  foyPl.position.set(4.0, 7.6, 12.0);
  prom.add(foyPl);
  hallLights.push(foyPl);

  return { hallLights };
}

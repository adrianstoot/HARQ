import * as THREE from 'three';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  BRIDGE_CLEAR_Y,
  BRIDGE_TOP_Y,
  BRIDGE_X_MAX,
  BRIDGE_X_MIN,
  BRIDGE_Z_MAX,
  BRIDGE_Z_MIN,
  HALL_H,
  HALL_X_MAX,
  HALL_X_MIN,
  HALL_Z_MAX,
  HALL_Z_MIN,
  PRELLER_H,
  PRELLER_X_MAX,
  PRELLER_X_MIN,
  PRELLER_Z_MAX,
  PRELLER_Z_MIN,
  SCHOOL_X_MAX,
  SCHOOL_X_MIN,
  SCHOOL_Z_MAX,
  SCHOOL_Z_MIN,
  WORK_H,
  WORK_X_MAX,
  WORK_X_MIN,
  WORK_Z_MAX,
  WORK_Z_MIN,
} from './bauhausDessauConstants';

export interface BauhausMaterials {
  whiteStucco: THREE.MeshStandardMaterial;
  greyPlinth: THREE.MeshStandardMaterial;
  concreteSlab: THREE.MeshStandardMaterial;
  bitumenRoof: THREE.MeshStandardMaterial;
  steelFrame: THREE.MeshStandardMaterial;
  chromeTube: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  curtainGlass: THREE.MeshPhysicalMaterial;
  bauhausRed: THREE.MeshStandardMaterial;
  bauhausYellow: THREE.MeshStandardMaterial;
  bauhausBlue: THREE.MeshStandardMaterial;
  oakTimber: THREE.MeshStandardMaterial;
  terrazzoFloor: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  bauhausSign: THREE.MeshStandardMaterial;
}

export interface BauhausArchResult {
  interiorLights: THREE.PointLight[];
}

/**
 * Helper to build a crisp multi-pane industrial steel-framed Bauhaus curtain wall or ribbon window
 * with fine vertical steel mullions (`mullionStep`) and horizontal transoms!
 */
function addSteelWindowGrid(
  parent: THREE.Object3D,
  len: number,
  h: number,
  cx: number,
  cy: number,
  cz: number,
  alongX: boolean,
  mullionStep: number,
  transomRows: number,
  glassMat: THREE.Material,
  steelMat: THREE.Material,
) {
  const g = new THREE.Group();
  g.position.set(cx, cy, cz);
  if (!alongX) g.rotation.y = Math.PI / 2;

  // Transparent glass sheet
  const pane = new THREE.Mesh(new THREE.BoxGeometry(len, h, 0.04), glassMat);
  g.add(pane);

  // Outer perimeter steel frame
  addSharpBox(g, len + 0.04, 0.09, 0.14, 0, h / 2, 0, steelMat, false, false);
  addSharpBox(g, len + 0.04, 0.09, 0.14, 0, -h / 2, 0, steelMat, false, false);

  // Rhythmic slender vertical steel mullions
  const cols = Math.max(2, Math.round(len / mullionStep));
  const step = len / cols;
  for (let c = 0; c <= cols; c++) {
    const x = -len / 2 + c * step;
    const isMajor = c % 3 === 0 || c === 0 || c === cols;
    addSharpBox(g, isMajor ? 0.075 : 0.038, h, isMajor ? 0.16 : 0.10, x, 0, 0, steelMat, false, false);
  }
  // Horizontal steel transoms
  for (let r = 1; r < transomRows; r++) {
    const y = -h / 2 + (r / transomRows) * h;
    addSharpBox(g, len, 0.045, 0.11, 0, y, 0, steelMat, false, false);
  }
  parent.add(g);
}

/**
 * Builds Layers 2–6 of Walter Gropius's Bauhaus Dessau (1925–1926 · UNESCO):
 *  - Layer 2: 3-Story Glass Curtain-Wall Workshop Wing (*Werkstattgebäude*) with 2 m recessed structural grid,
 *             cantilevered concrete slabs, column-free glass corners & Herbert Bayer's vertical `BAUHAUS` pier!
 *  - Layer 3: 2-Story Administration Bridge (*Brücke*) spanning straight across Bauhausstraße + 3-Story Vocational School (*Berufsschule*)
 *  - Layer 4: Low Glazed *Festsaal / Mensa* Auditorium & Canteen with two-sided stage & Marcel Breuer tubular steel seats!
 *  - Layer 5: 6-Story *Prellerhaus* Studio Dormitory Tower (*Atelierhaus*) with 28 floating cantilevered white concrete balconies!
 *  - Layer 6: Iconic Bauhaus Interiors (Grand 3-Story Entrance Staircase with red doors, 2nd-floor Workshop Studio workbenches & Brandt/Wagenfeld globe lamps!)
 */
export function buildBauhausDessauArchitecture(
  layers: Record<string, THREE.Group>,
  mats: BauhausMaterials,
): BauhausArchResult {
  const interiorLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: WORKSHOP WING (*WERKSTATTGEBÄUDE*) — 3-STORY GLASS CURTAIN WALL!
  // =========================================================================
  const work = layers.workshop;
  const wW = WORK_X_MAX - WORK_X_MIN; // 47.0 m (`X ∈ [-12, +35]`)
  const wD = WORK_Z_MAX - WORK_Z_MIN; // 21.0 m (`Z ∈ [-3, +18]`)
  const wCx = (WORK_X_MIN + WORK_X_MAX) * 0.5; // +11.5 m
  const wCz = (WORK_Z_MIN + WORK_Z_MAX) * 0.5; // +7.5 m

  // Recessed dark-grey mineral basement plinth (`Y = 0..1.45 m`) grounding the floating glass box!
  addBeveledBox(work, wW - 0.6, 1.45, wD - 0.6, wCx, 0.725, wCz, mats.greyPlinth, { radius: 0.02 });
  // Four cantilevered reinforced-concrete floor & roof slabs (`Y = 1.45, 4.60, 8.60, 12.60 m`) + sleek white roof parapet (`12.6..13.4 m`)!
  for (const sy of [1.45, 4.60, 8.60, 12.60] as const) {
    addSharpBox(work, wW - 0.25, 0.30, wD - 0.25, wCx, sy, wCz, mats.concreteSlab, true, true);
  }
  addBeveledBox(work, wW + 0.1, 0.85, wD + 0.1, wCx, 13.02, wCz, mats.whiteStucco, { radius: 0.02 });
  addSharpBox(work, wW - 0.4, 0.12, wD - 0.4, wCx, 13.42, wCz, mats.bitumenRoof, false, true);

  // RECESSED REINFORCED-CONCRETE STRUCTURAL MUSHROOM COLUMNS (`2.4 m` inset from the glass curtain wall — ZERO corner columns!)
  for (let cx = WORK_X_MIN + 4.5; cx <= WORK_X_MAX - 2.6; cx += 6.2) {
    for (const cz of [WORK_Z_MIN + 2.6, wCz, WORK_Z_MAX - 2.6]) {
      addBeveledBox(work, 0.46, 11.4, 0.46, cx, 7.1, cz, mats.concreteSlab, { radius: 0.02 });
      // Subtle splayed mushroom capital flare under each concrete floor slab!
      for (const fy of [4.32, 8.32, 12.32] as const) {
        addSharpBox(work, 0.88, 0.24, 0.88, cx, fy, cz, mats.concreteSlab, false, true);
      }
    }
  }

  // ICONIC WHITE-STUCCO SW CORNER PIER (`X ∈ [-12.0, -7.2]`) CARRYING HERBERT BAYER'S VERTICAL `BAUHAUS` LETTERING!
  const signPierW = 4.8;
  addBeveledBox(work, signPierW, WORK_H, 1.2, WORK_X_MIN + signPierW / 2, WORK_H / 2, WORK_Z_MAX - 0.4, mats.whiteStucco, { radius: 0.02 });
  // Vertical `BAUHAUS` signage plane mounted crisp & flush on the South white corner pier facing Gropiusallee!
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 9.8), mats.bauhausSign);
  signMesh.position.set(WORK_X_MIN + signPierW / 2, 7.1, WORK_Z_MAX + 0.22);
  work.add(signMesh);

  // CONTINUOUS 3-STORY STEEL-AND-GLASS CURTAIN WALL (`Y = 1.45..12.60 m`, H = `11.15 m`) wrapping around South, East & North corners!
  const cwH = 11.15;
  const cwY = 1.45 + cwH / 2;
  // South curtain wall (`X ∈ [-7.2, +35.0]`, length `42.2 m`, Z = `+18.0 m`)
  addSteelWindowGrid(work, 42.2, cwH, 13.9, cwY, WORK_Z_MAX, true, 1.4, 9, mats.curtainGlass, mats.steelFrame);
  // East curtain wall (`Z ∈ [-3.0, +18.0]`, length `21.0 m`, X = `+35.0 m`) — meeting South wall in a 100% column-free glass corner!
  addSteelWindowGrid(work, wD, cwH, WORK_X_MAX, cwY, wCz, false, 1.4, 9, mats.curtainGlass, mats.steelFrame);
  // North curtain wall (`X ∈ [+8.0, +35.0]`, length `27.0 m`, Z = `-3.0 m`) overlooking the sunlit Bauhaus lawn!
  addSteelWindowGrid(work, 27.0, cwH, 21.5, cwY, WORK_Z_MIN, true, 1.4, 9, mats.curtainGlass, mats.steelFrame);
  // West stucco side wall returning cleanly to the Main Entrance Hall (`X = -12.0 m`, `Z ∈ [-3.0, +18.0]`)
  addBeveledBox(work, 0.55, WORK_H, wD, WORK_X_MIN + 0.28, WORK_H / 2, wCz, mats.whiteStucco, { radius: 0.02 });
  // Iconic 3-Story Glazed Main Entrance Hall & Grand Bauhaus Staircase Connector (`X ∈ [-12.0, +8.0], Z ∈ [-17.0, -3.0]`)!
  addBeveledBox(work, 20.0, WORK_H, 14.0, -2.0, WORK_H / 2, -10.0, mats.whiteStucco, { radius: 0.02 });
  addSharpBox(work, 19.4, 0.12, 13.4, -2.0, WORK_H + 0.02, -10.0, mats.bitumenRoof, false, true);
  // Famous 3-story recessed glazed Staircase Landing Curtain Wall + 3 Red Bauhaus Entrance Doors (`X = +8.0`, facing East plaza!)
  addSteelWindowGrid(work, 9.6, 10.2, 8.05, 7.6, -10.0, false, 1.6, 6, mats.clearGlass, mats.steelFrame);
  // Ceremonial granite steps & iconic Bauhaus Red Triple Entrance Doors (`X = +8.2, Z ∈ [-13..-7]`)!
  for (let d = 0; d < 3; d++) {
    addBeveledBox(work, 0.18, 2.55, 1.45, 8.05, 1.55, -12.0 + d * 2.0, mats.bauhausRed, { radius: 0.01 });
  }
  addBeveledBox(work, 2.6, 0.24, 7.2, 9.1, 3.15, -10.0, mats.whiteStucco, { radius: 0.015 }); // Sleek flat entry canopy!
  for (let s = 0; s < 4; s++) {
    addBeveledBox(work, 0.45, 0.18, 7.2, 8.4 + s * 0.44, 0.09 + (3 - s) * 0.14, -10.0, mats.terrazzoFloor, { radius: 0.01 });
  }

  // =========================================================================
  // LAYER 3: 2-STORY ADMINISTRATION BRIDGE & 3-STORY VOCATIONAL SCHOOL WING
  // =========================================================================
  const bs = layers.bridgeSchool;
  const brW = BRIDGE_X_MAX - BRIDGE_X_MIN; // 24.0 m (`X ∈ [-36, -12]`)
  const brD = BRIDGE_Z_MAX - BRIDGE_Z_MIN; // 13.0 m (`Z ∈ [-17, -4]`)
  const brCx = (BRIDGE_X_MIN + BRIDGE_X_MAX) * 0.5; // -24.0 m
  const brCz = (BRIDGE_Z_MIN + BRIDGE_Z_MAX) * 0.5; // -10.5 m
  const brH = BRIDGE_TOP_Y - BRIDGE_CLEAR_Y; // 8.2 m

  // 4 structural concrete bridge piers straddling Bauhausstraße cleanly (`X = -31.5` & `-16.5`, leaving 14 m wide clear roadway!)
  for (const px of [-31.8, -16.2] as const) {
    for (const pz of [BRIDGE_Z_MIN + 1.4, BRIDGE_Z_MAX - 1.4]) {
      addBeveledBox(bs, 0.85, BRIDGE_CLEAR_Y + 0.3, 0.85, px, BRIDGE_CLEAR_Y / 2, pz, mats.whiteStucco, { radius: 0.02 });
    }
  }
  // Elevated 2-Story Administration Bridge hovering cleanly above the road (`Y = 4.8..13.0 m`, Walter Gropius's Director Office!)
  addBeveledBox(bs, brW + 0.2, 1.35, brD, brCx, BRIDGE_CLEAR_Y + 0.68, brCz, mats.whiteStucco, { radius: 0.02 });
  addBeveledBox(bs, brW + 0.2, 1.35, brD, brCx, BRIDGE_CLEAR_Y + 4.10, brCz, mats.whiteStucco, { radius: 0.02 });
  addBeveledBox(bs, brW + 0.2, 1.45, brD, brCx, BRIDGE_TOP_Y - 0.72, brCz, mats.whiteStucco, { radius: 0.02 });
  addSharpBox(bs, brW - 0.2, 0.12, brD - 0.4, brCx, BRIDGE_TOP_Y + 0.04, brCz, mats.bitumenRoof, false, true);
  // Recessed dark interior bridge volume behind the continuous horizontal ribbon windows!
  addSharpBox(bs, brW - 0.4, brH - 0.8, brD - 1.0, brCx, BRIDGE_CLEAR_Y + brH / 2, brCz, mats.greyPlinth, true, true);
  // Continuous horizontal ribbon windows on BOTH South & North facades of the Administration Bridge!
  for (const bz of [BRIDGE_Z_MIN - 0.02, BRIDGE_Z_MAX + 0.02] as const) {
    addSteelWindowGrid(bs, brW - 0.4, 2.05, brCx, BRIDGE_CLEAR_Y + 2.38, bz, true, 1.5, 2, mats.clearGlass, mats.steelFrame);
    addSteelWindowGrid(bs, brW - 0.4, 2.05, brCx, BRIDGE_CLEAR_Y + 5.82, bz, true, 1.5, 2, mats.clearGlass, mats.steelFrame);
  }

  // 3-STORY VOCATIONAL SCHOOL WING (*BERUFSSCHULE*, `X ∈ [-55, -36]`, `Z ∈ [-17, +25]`, `19 × 42 m`, H = `13.0 m`)!
  const scW = SCHOOL_X_MAX - SCHOOL_X_MIN; // 19.0 m
  const scD = SCHOOL_Z_MAX - SCHOOL_Z_MIN; // 42.0 m
  const scCx = (SCHOOL_X_MIN + SCHOOL_X_MAX) * 0.5; // -45.5 m
  const scCz = (SCHOOL_Z_MIN + SCHOOL_Z_MAX) * 0.5; // +4.0 m
  // Dark mineral plinth + horizontal white spandrel bands separated by continuous 3-story classroom ribbon windows!
  addBeveledBox(bs, scW, 1.35, scD, scCx, 0.675, scCz, mats.greyPlinth, { radius: 0.02 });
  addSharpBox(bs, scW - 1.0, 11.4, scD - 1.0, scCx, 7.0, scCz, mats.greyPlinth, true, true);
  for (const sy of [1.85, 5.45, 9.05, 12.40] as const) {
    addBeveledBox(bs, scW + 0.1, 1.25, scD + 0.1, scCx, sy, scCz, mats.whiteStucco, { radius: 0.02 });
  }
  addSharpBox(bs, scW - 0.4, 0.12, scD - 0.4, scCx, 13.05, scCz, mats.bitumenRoof, false, true);
  // Crisp ribbon windows wrapping West, East & South elevations of the Vocational School!
  for (const wy of [3.65, 7.25, 10.75] as const) {
    addSteelWindowGrid(bs, scD - 1.2, 2.35, SCHOOL_X_MIN - 0.02, wy, scCz, false, 1.8, 2, mats.clearGlass, mats.steelFrame);
    addSteelWindowGrid(bs, scD - 1.2, 2.35, SCHOOL_X_MAX + 0.02, wy, scCz, false, 1.8, 2, mats.clearGlass, mats.steelFrame);
    addSteelWindowGrid(bs, scW - 1.2, 2.35, scCx, wy, SCHOOL_Z_MAX + 0.02, true, 1.8, 2, mats.clearGlass, mats.steelFrame);
  }

  // =========================================================================
  // LAYER 4: FESTSAAL & MENSA — AUDITORIUM, STAGE & BREUER TUBULAR SEATING!
  // =========================================================================
  const hall = layers.festsaal;
  const hW = HALL_X_MAX - HALL_X_MIN; // 18.0 m (`X ∈ [-10, +8]`)
  const hD = HALL_Z_MAX - HALL_Z_MIN; // 21.0 m (`Z ∈ [-38, -17]`)
  const hCx = (HALL_X_MIN + HALL_X_MAX) * 0.5; // -1.0 m
  const hCz = (HALL_Z_MIN + HALL_Z_MAX) * 0.5; // -27.5 m

  // Ground floor terrazzo deck + flat concrete roof slab & white stucco cornice (`Y = 5.4 m`)
  addSharpBox(hall, hW, 0.35, hD, hCx, 0.175, hCz, mats.terrazzoFloor, false, true);
  addBeveledBox(hall, hW + 0.3, 0.85, hD + 0.3, hCx, HALL_H - 0.35, hCz, mats.whiteStucco, { radius: 0.02 });
  addSharpBox(hall, hW - 0.4, 0.12, hD - 0.4, hCx, HALL_H + 0.10, hCz, mats.bitumenRoof, false, true);
  // Open floor-to-ceiling East & West glazed walls flooding the Festsaal with daylight!
  addSteelWindowGrid(hall, hD - 0.8, HALL_H - 1.1, HALL_X_MAX, (HALL_H - 0.4) / 2, hCz, false, 2.0, 3, mats.clearGlass, mats.steelFrame);
  addSteelWindowGrid(hall, hD - 0.8, HALL_H - 1.1, HALL_X_MIN, (HALL_H - 0.4) / 2, hCz, false, 2.0, 3, mats.clearGlass, mats.steelFrame);
  // Iconic elevated oak-decked Bauhaus Two-Sided Stage (`Z ∈ [-36.5, -31.0]`, connecting Festsaal & Mensa!)
  addBeveledBox(hall, 12.6, 0.92, 5.4, hCx, 0.46, -33.6, mats.oakTimber, { radius: 0.02 });
  // Stage proscenium wall & sleek Bauhaus crimson theatrical backdrop curtain!
  addBeveledBox(hall, 2.6, HALL_H - 0.6, 0.45, HALL_X_MIN + 1.4, HALL_H / 2, -31.0, mats.whiteStucco, { radius: 0.015 });
  addBeveledBox(hall, 2.6, HALL_H - 0.6, 0.45, HALL_X_MAX - 1.4, HALL_H / 2, -31.0, mats.whiteStucco, { radius: 0.015 });
  addSharpBox(hall, 10.4, 3.6, 0.14, hCx, 2.75, -36.2, mats.bauhausRed, false, true);
  // Iconic geometric suspended fluorescent/incandescent Bauhaus ceiling tube fixtures (Marianne Brandt!)
  for (let lz = -29.2; lz <= -20.0; lz += 2.8) {
    addSharpBox(hall, 9.5, 0.08, 0.12, hCx, HALL_H - 1.05, lz, mats.lampGlow, false, false);
  }
  // ROWS OF MARCEL BREUER CHROME TUBULAR-STEEL & BLACK-CANVAS AUDITORIUM SEATS!
  for (let row = 0; row < 5; row++) {
    const rz = -28.8 + row * 1.45;
    // Continuous chrome tubular row frames + individual seat/backrest pads (clean & lightweight!)
    addSharpBox(hall, 11.4, 0.05, 0.05, hCx, 0.46, rz, mats.chromeTube, false, false);
    addSharpBox(hall, 11.4, 0.05, 0.05, hCx, 0.84, rz + 0.24, mats.chromeTube, false, false);
    for (let seat = -5; seat <= 5; seat++) {
      const sx = hCx + seat * 1.02;
      addSharpBox(hall, 0.56, 0.06, 0.44, sx, 0.48, rz, mats.steelFrame, false, true);
      addSharpBox(hall, 0.54, 0.34, 0.05, sx, 0.72, rz + 0.22, mats.steelFrame, false, true);
    }
  }
  const hallLight = new THREE.PointLight('#fff4df', 15.0, 26, 1.45);
  hallLight.position.set(hCx, HALL_H - 1.2, -26.5);
  hall.add(hallLight);
  interiorLights.push(hallLight);

  // =========================================================================
  // LAYER 5: 6-STORY PRELLERHAUS STUDIO DORMITORY TOWER (*ATELIERHAUS*)
  // =========================================================================
  const prel = layers.prellerhaus;
  const pW = PRELLER_X_MAX - PRELLER_X_MIN; // 18.0 m (`X ∈ [-12, +6]`)
  const pD = PRELLER_Z_MAX - PRELLER_Z_MIN; // 14.0 m (`Z ∈ [-52, -38]`)
  const pCx = (PRELLER_X_MIN + PRELLER_X_MAX) * 0.5; // -3.0 m
  const pCz = (PRELLER_Z_MIN + PRELLER_Z_MAX) * 0.5; // -45.0 m

  // Luminous white-stucco 6-story studio slab + dark grey plinth + crisp roof terrace parapet!
  addBeveledBox(prel, pW, 1.5, pD, pCx, 0.75, pCz, mats.greyPlinth, { radius: 0.02 });
  addBeveledBox(prel, pW, PRELLER_H - 1.5, pD, pCx, 1.5 + (PRELLER_H - 1.5) / 2, pCz, mats.whiteStucco, { radius: 0.03 });
  addSharpBox(prel, pW - 0.5, 0.14, pD - 0.5, pCx, PRELLER_H + 0.02, pCz, mats.bitumenRoof, false, true);

  // THE WORLD-FAMOUS CANTILEVERED PRELLERHAUS STUDENT BALCONIES (5 upper levels × 4 columns on East & West facades!)
  const balconyColors = [mats.bauhausRed, mats.bauhausYellow, mats.bauhausBlue, mats.steelFrame];
  for (let fl = 1; fl <= 5; fl++) {
    const by = 1.6 + fl * 3.15;
    for (let col = 0; col < 4; col++) {
      const bz = PRELLER_Z_MIN + 2.1 + col * 3.25;
      // East facade (`X = +6.0`, the legendary photograph overlooking the green Bauhaus lawn!)
      for (const side of [-1, 1] as const) {
        const faceX = side === 1 ? PRELLER_X_MAX : PRELLER_X_MIN;
        // Cantilevered white concrete balcony slab (`1.25 m` projection!)
        addBeveledBox(prel, 1.25, 0.18, 2.25, faceX + side * 0.62, by, bz, mats.whiteStucco, { radius: 0.015 });
        // Crisp tubular steel corner stanchions & continuous horizontal railings (open airy Bauhaus balustrade!)
        addSharpBox(prel, 0.045, 0.98, 0.045, faceX + side * 1.20, by + 0.56, bz - 1.10, mats.steelFrame, false, false);
        addSharpBox(prel, 0.045, 0.98, 0.045, faceX + side * 1.20, by + 0.56, bz + 1.10, mats.steelFrame, false, false);
        addSharpBox(prel, 1.22, 0.045, 0.045, faceX + side * 0.60, by + 1.02, bz - 1.10, mats.steelFrame, false, false);
        addSharpBox(prel, 1.22, 0.045, 0.045, faceX + side * 0.60, by + 1.02, bz + 1.10, mats.steelFrame, false, false);
        addSharpBox(prel, 0.045, 0.045, 2.25, faceX + side * 1.20, by + 1.02, bz, mats.steelFrame, false, false);
        addSharpBox(prel, 0.035, 0.035, 2.25, faceX + side * 1.20, by + 0.56, bz, mats.steelFrame, false, false);
        // Dark steel studio terrace door & window + Bauhaus primary-colored studio door panel (cleanly offset proud of glass -> ZERO z-fighting!)
        addSharpBox(prel, 0.10, 2.35, 1.85, faceX + side * 0.02, by + 1.22, bz, mats.steelFrame, false, false);
        addSharpBox(prel, 0.04, 2.15, 1.18, faceX + side * 0.08, by + 1.22, bz + 0.22, mats.clearGlass, false, false);
        addSharpBox(prel, 0.06, 2.15, 0.46, faceX + side * 0.11, by + 1.22, bz - 0.60, balconyColors[(fl + col) % 4], false, false);
      }
    }
    // North End Wall (`Z = -52.0`) continuous horizontal studio ribbon windows!
    addSteelWindowGrid(prel, pW - 2.4, 1.65, pCx, by + 1.35, PRELLER_Z_MIN - 0.02, true, 1.8, 2, mats.clearGlass, mats.steelFrame);
  }

  // =========================================================================
  // LAYER 6: BAUHAUS WORKSHOP INTERIORS — WORKBENCHES, DRAFTING TABLES & GLOBE LAMPS!
  // =========================================================================
  const intr = layers.interiors;
  // 2nd-floor (`Y = 4.75 m`) sunlit Workshop Studio furniture visible BOTH through the exterior curtain wall AND in Point `05`!
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 5; col++) {
      const tx = 4.0 + col * 5.8;
      const tz = 3.2 + row * 8.6;
      // Modernist Bauhaus drafting workbench (oak tabletop + sleek black-steel legs!)
      addBeveledBox(intr, 2.8, 0.07, 1.35, tx, 4.75 + 0.82, tz, mats.oakTimber, { radius: 0.01 });
      for (const lx of [-1.25, 1.25]) {
        for (const lz of [-0.56, 0.56]) {
          addSharpBox(intr, 0.05, 0.80, 0.05, tx + lx, 4.75 + 0.40, tz + lz, mats.steelFrame);
        }
      }
      // Iconic Marianne Brandt / Wilhelm Wagenfeld spherical opaline glass pendant lamp hanging from the concrete ceiling!
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.05, 6), mats.chromeTube);
      rod.position.set(tx, 7.95, tz);
      intr.add(rod);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), mats.lampGlow);
      globe.position.set(tx, 7.35, tz);
      intr.add(globe);
    }
  }
  // Warm interior studio lighting illuminating the Workshop Wing from within so the glass curtain wall glows authentically!
  for (const [lx, ly, lz] of [[10, 7.2, 8], [26, 7.2, 8], [18, 11.2, 8]] as const) {
    const wl = new THREE.PointLight('#fff4de', 16.0, 28, 1.45);
    wl.position.set(lx, ly, lz);
    intr.add(wl);
    interiorLights.push(wl);
  }

  return { interiorLights };
}

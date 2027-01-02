import * as THREE from 'three';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  ANNEX_H,
  ANNEX_Z_SOUTH,
  BAY_COUNT,
  BAY_W,
  CROWN_Y,
  EAVES_Y,
  HALL_LEN,
  HALL_W,
  HALL_X_MAX,
  HALL_X_MIN,
  HALL_ZC,
  HALL_Z_NORTH,
  HALL_Z_SOUTH,
  KNUCKLE_Y,
  LANTERN_Y,
} from './fabricaAegConstants';

export interface AegMaterials {
  rivetedSteel: THREE.MeshStandardMaterial;
  castIronHinge: THREE.MeshStandardMaterial;
  ribbedConcrete: THREE.MeshStandardMaterial;
  pedimentConcrete: THREE.MeshStandardMaterial;
  aegEmblem: THREE.MeshStandardMaterial;
  zincRoof: THREE.MeshStandardMaterial;
  industrialGlass: THREE.MeshPhysicalMaterial;
  skylightGlass: THREE.MeshStandardMaterial;
  concreteFloor: THREE.MeshStandardMaterial;
  craneYellow: THREE.MeshStandardMaterial;
  copperCoil: THREE.MeshStandardMaterial;
  annexBrick: THREE.MeshStandardMaterial;
}

export interface AegArchResult {
  interiorLights: THREE.PointLight[];
}

/**
 * Computes the EXACT 7-Segment Polygonal Behrens/Bernhard Roof Profile in local (zOff, y) coordinates!
 *   zOff ∈ [-13.0, +13.0] (`HALL_W = 26.0 m`)
 */
function polygonalRoofPts(): [number, number][] {
  const hw = HALL_W / 2; // 13.0 m
  return [
    [-hw, EAVES_Y],
    [-hw * 0.72, KNUCKLE_Y],
    [-hw * 0.34, CROWN_Y - 0.55],
    [0, CROWN_Y],
    [hw * 0.34, CROWN_Y - 0.55],
    [hw * 0.72, KNUCKLE_Y],
    [hw, EAVES_Y],
  ];
}

/**
 * Builds ONE Monumental Karl Bernhard Three-Hinged Riveted Steel Arch Portal Frame (`span = 26.0 m, H = 25.0 m`)
 * complete with exposed base cast-steel Pin-Hinge Shoes (*Kippgelenke*) on granite pedestals!
 */
function buildThreeHingedPortal(mats: AegMaterials): THREE.Group {
  const g = new THREE.Group();
  const hw = HALL_W / 2; // 13.0 m

  // 1) Exposed Sidewalk Granite Plinth & Sculpted Cast-Steel Pin-Hinge Shoe (*Kippgelenk*) on North flank!
  for (const side of [-1, 1] as const) {
    const pz = side * hw;
    addBeveledBox(g, 1.45, 1.05, 1.45, 0, 0.525, pz, mats.pedimentConcrete, { radius: 0.02 });
    // Sculpted bolted steel anchor bedplate + trapezoidal saddle + protruding machined steel cylindrical hinge pin!
    addBeveledBox(g, 1.18, 0.24, 1.18, 0, 1.16, pz, mats.castIronHinge, { radius: 0.015 });
    addBeveledBox(g, 0.78, 0.68, 0.96, 0, 1.62, pz, mats.castIronHinge, { radius: 0.02 });
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.38, 16), mats.zincRoof);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(0, 1.92, pz);
    g.add(pin);
    // Heavy riveted tapered box-I steel vertical portal pier rising cleanly off the pin-hinge (`Y = 2.05..17.2 m`)!
    addBeveledBox(g, 0.72, EAVES_Y - 2.05, 0.95, 0, 2.05 + (EAVES_Y - 2.05) / 2, pz, mats.rivetedSteel, { radius: 0.015 });
    // Crane-runway haunch bracket projecting inward at `Y = 13.8 m` to carry the 50-ton overhead crane!
    addBeveledBox(g, 0.62, 1.15, 1.85, 0, 13.8, pz - side * 1.15, mats.rivetedSteel, { radius: 0.015 });
  }

  // 2) Polygonal Three-Hinged Steel Arch Truss Spanning 26 m overhead!
  const pts = polygonalRoofPts();
  for (let i = 0; i < pts.length - 1; i++) {
    const [z0, y0] = pts[i];
    const [z1, y1] = pts[i + 1];
    const len = Math.hypot(z1 - z0, y1 - y0);
    const ang = Math.atan2(y1 - y0, z1 - z0);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.18, len + 0.25), mats.rivetedSteel);
    seg.position.set(0, (y0 + y1) * 0.5 - 0.55, (z0 + z1) * 0.5);
    seg.rotation.x = -ang;
    seg.castShadow = true;
    g.add(seg);
  }
  // Crown central pin-hinge gusset plate at `Y = CROWN_Y - 0.6`
  addBeveledBox(g, 0.72, 1.25, 1.25, 0, CROWN_Y - 0.65, 0, mats.castIronHinge, { radius: 0.02 });
  return g;
}

/**
 * Builds Layers 2–5 of Peter Behrens & Karl Bernhard's AEG Turbine Factory (1908–1909, Berlin):
 *  - Layer 2: 15 Three-Hinged Riveted Steel Portals + Exposed Sidewalk Pin-Hinges (*Kippgelenke*) & Crane Runways
 *  - Layer 3: Monumental Huttenstraße Temple Front (7-Facet Polygonal Pediment, Hexagonal `A·E·G TURBINENFABRIK` Emblem,
 *             Battered Horizontally-Ribbed Concrete Corner Pylons & Giant Faceted Multi-Pane Glass Curtain!)
 *  - Layer 4: Inclined Berlichingenstraße Glass Bays, Polygonal Zinc Roof Shell, Continuous Ridge Lantern & 2-Story South Side Annex with 4 Monitors
 *  - Layer 5: Column-Free Interior Assembly Floor, Twin 50-Ton Overhead Bridge Cranes (`Laufkrane`) & Giant Steam Turbine Generator Stators!
 */
export function buildFabricaAegArchitecture(
  layers: Record<string, THREE.Group>,
  mats: AegMaterials,
): AegArchResult {
  const interiorLights: THREE.PointLight[] = [];
  const hallCx = (HALL_X_MIN + HALL_X_MAX) * 0.5; // +9.25 m
  const hw = HALL_W / 2; // 13.0 m

  // =========================================================================
  // LAYER 2: 15 THREE-HINGED STEEL PORTALS, PIN-HINGES & CRANE RUNWAY GIRDERS
  // =========================================================================
  const portals = layers.steelPortals;
  for (let i = 0; i <= BAY_COUNT; i++) {
    const px = HALL_X_MIN + i * BAY_W;
    const frame = buildThreeHingedPortal(mats);
    frame.position.set(px, 0, HALL_ZC);
    portals.add(frame);
  }
  // Heavy riveted continuous steel longitudinal eaves girders & 50-ton crane runway rails running all 127.5 m!
  for (const side of [-1, 1] as const) {
    addSharpBox(portals, HALL_LEN, 1.35, 0.72, hallCx, EAVES_Y - 0.55, HALL_ZC + side * hw, mats.rivetedSteel);
    addSharpBox(portals, HALL_LEN - 1.2, 1.15, 0.58, hallCx, 14.55, HALL_ZC + side * (hw - 1.55), mats.rivetedSteel);
  }

  // =========================================================================
  // LAYER 3: HUTTENSTRASSE TEMPLE FRONT — POLYGONAL PEDIMENT, RIBBED PYLONS & AEG EMBLEM!
  // =========================================================================
  const front = layers.templeFront;

  // 1) Monumental 7-Facet Polygonal Solid Concrete Pediment Gable (`X = HALL_X_MAX = +73.0 m` AND West Rear Gable `X = -54.5 m`)!
  const pedShape = new THREE.Shape();
  const rPts = polygonalRoofPts();
  pedShape.moveTo(rPts[0][0] - 0.45, EAVES_Y - 0.5);
  for (const [z, y] of rPts) pedShape.lineTo(z * 1.03, y + 0.55);
  pedShape.lineTo(rPts[rPts.length - 1][0] + 0.45, EAVES_Y - 0.5);
  pedShape.closePath();
  const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: 1.55, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
  pedGeo.rotateY(-Math.PI / 2);
  pedGeo.translate(0.775, 0, 0);

  for (const gx of [HALL_X_MAX + 0.15, HALL_X_MIN - 0.15] as const) {
    const ped = new THREE.Mesh(pedGeo, mats.pedimentConcrete);
    ped.position.set(gx, 0, HALL_ZC);
    ped.castShadow = true;
    ped.receiveShadow = true;
    front.add(ped);
  }

  // PETER BEHRENS'S ICONIC HEXAGONAL `A·E·G TURBINENFABRIK` EMBOSSED INSCRIPTION ON THE EAST PEDIMENT (`X = +73.95`)!
  const emblem = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 4.4), mats.aegEmblem);
  emblem.rotation.y = Math.PI / 2;
  emblem.position.set(HALL_X_MAX + 1.04, EAVES_Y + 3.45, HALL_ZC);
  front.add(emblem);

  // 2) TWO MASSIVE BATTERED HORIZONTALLY-RIBBED CONCRETE CORNER PYLONS flanking the Huttenstraße glass facade!
  // Tapered trapezoidal profile (`4.4 m` wide at base, tapering inward to `3.6 m` at eaves!) with crisp horizontal dark-iron grooves!
  for (const side of [-1, 1] as const) {
    const pz = HALL_ZC + side * (hw - 1.9);
    // Main corner concrete pylon mass (`X = HALL_X_MAX - 1.2..+73.7`)
    const pyShape = new THREE.Shape();
    pyShape.moveTo(-2.35, 0);
    pyShape.lineTo(2.35, 0);
    pyShape.lineTo(1.85, EAVES_Y + 0.2);
    pyShape.lineTo(-1.85, EAVES_Y + 0.2);
    pyShape.closePath();
    const pyGeo = new THREE.ExtrudeGeometry(pyShape, { depth: 4.8, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 });
    pyGeo.rotateY(-Math.PI / 2);
    pyGeo.translate(2.4, 0, 0);
    const pylon = new THREE.Mesh(pyGeo, mats.ribbedConcrete);
    pylon.position.set(HALL_X_MAX - 1.4, 0, pz);
    pylon.castShadow = true;
    pylon.receiveShadow = true;
    front.add(pylon);
    // Recessed horizontal dark-iron rustication bands scoring the corner pylon!
    for (let gy = 2.0; gy < EAVES_Y - 0.5; gy += 1.65) {
      addSharpBox(front, 5.05, 0.14, 4.1, HALL_X_MAX - 1.4, gy, pz, mats.rivetedSteel, false, false);
    }
  }

  // 3) GIANT 17 m × 18 m MULTI-PANE STEEL-AND-GLASS TEMPLE CURTAIN WALL between the battered corner pylons (`X = +73.4 m`)!
  const gW = HALL_W - 8.4; // 17.6 m clear glazed width
  const gH = EAVES_Y - 1.6; // 15.6 m soaring glass wall!
  addSharpBox(front, 0.12, gH, gW, HALL_X_MAX + 0.2, 1.6 + gH / 2, HALL_ZC, mats.industrialGlass, false, false);
  // Prominent vertical steel mullions & horizontal transoms forming Behrens's monumental industrial window grid!
  for (let m = -4; m <= 4; m++) {
    const mz = HALL_ZC + m * (gW / 8);
    const heavy = m % 2 === 0;
    addSharpBox(front, heavy ? 0.36 : 0.18, gH, heavy ? 0.22 : 0.10, HALL_X_MAX + 0.25, 1.6 + gH / 2, mz, mats.rivetedSteel, false, false);
  }
  for (let r = 0; r <= 7; r++) {
    const ry = 1.6 + r * (gH / 7);
    addSharpBox(front, 0.28, 0.14, gW, HALL_X_MAX + 0.24, ry, HALL_ZC, mats.rivetedSteel, false, false);
  }
  // Monumental lower granite plinth & detailed double steel-and-glass rail entry doors under the giant Huttenstraße window!
  addBeveledBox(front, 1.4, 1.65, gW + 0.6, HALL_X_MAX, 0.825, HALL_ZC, mats.pedimentConcrete, { radius: 0.02 });
  addBeveledBox(front, 0.42, 5.4, 6.4, HALL_X_MAX + 0.34, 2.7, HALL_ZC, mats.rivetedSteel, { radius: 0.02 });
  // Recessed industrial double steel door leaves with upper glazed transoms & crisp center stile
  for (const ds of [-1, 1] as const) {
    addBeveledBox(front, 0.18, 4.9, 2.75, HALL_X_MAX + 0.54, 2.55, HALL_ZC + ds * 1.48, mats.zincRoof, { radius: 0.015 });
    addSharpBox(front, 0.12, 1.85, 2.25, HALL_X_MAX + 0.60, 3.85, HALL_ZC + ds * 1.48, mats.industrialGlass, false, false);
  }

  // COMPLETE WEST REAR GABLE END WALL (`X = HALL_X_MIN = -54.5 m`): concrete corner piers, masonry sill, steel mullions & industrial glass!
  for (const side of [-1, 1] as const) {
    addBeveledBox(front, 1.6, EAVES_Y, 3.6, HALL_X_MIN, EAVES_Y / 2, HALL_ZC + side * (hw - 1.8), mats.pedimentConcrete, { radius: 0.02 });
  }
  addBeveledBox(front, 0.9, 3.2, HALL_W - 6.8, HALL_X_MIN, 1.6, HALL_ZC, mats.pedimentConcrete, { radius: 0.02 });
  addSharpBox(front, 0.12, EAVES_Y - 3.2, HALL_W - 7.0, HALL_X_MIN, 3.2 + (EAVES_Y - 3.2) / 2, HALL_ZC, mats.industrialGlass, false, false);
  for (let m = -4; m <= 4; m++) {
    addSharpBox(front, 0.24, EAVES_Y - 3.2, 0.14, HALL_X_MIN, 3.2 + (EAVES_Y - 3.2) / 2, HALL_ZC + m * ((HALL_W - 7.2) / 8), mats.rivetedSteel, false, false);
  }
  for (let r = 1; r <= 6; r++) {
    addSharpBox(front, 0.20, 0.14, HALL_W - 7.0, HALL_X_MIN, 3.2 + r * ((EAVES_Y - 3.2) / 7), HALL_ZC, mats.rivetedSteel, false, false);
  }

  // =========================================================================
  // LAYER 4: INCLINED BERLICHINGENSTRASSE GLASS, POLYGONAL ROOF, LANTERN & SIDE ANNEX
  // =========================================================================
  const env = layers.envelope;

  // 1) Iconic INWARD-SLOPING CONTINUOUS INDUSTRIAL GLASS CURTAIN WALL along North Berlichingenstraße (`Z = HALL_Z_NORTH`)!
  // Recessed cleanly between all 15 exposed steel portal piers so the riveted piers & pin-hinges stand proud!
  for (let i = 0; i < BAY_COUNT; i++) {
    const bx = HALL_X_MIN + (i + 0.5) * BAY_W;
    // Lower masonry/concrete factory sill wall (`Y = 0..2.2 m`)
    addBeveledBox(env, BAY_W - 0.8, 2.2, 0.45, bx, 1.1, HALL_Z_NORTH + 0.45, mats.pedimentConcrete, { radius: 0.015 });
    // Gently inward-tilting giant glazed bay (`Y = 2.2..16.5 m`)
    const bayGrp = new THREE.Group();
    bayGrp.position.set(bx, 9.35, HALL_Z_NORTH + 0.62);
    bayGrp.rotation.x = 0.045; // Authentic Behrens subtle inward batter!
    addSharpBox(bayGrp, BAY_W - 0.9, 14.2, 0.08, 0, 0, 0, mats.industrialGlass, false, false);
    for (let s = -2; s <= 2; s++) {
      addSharpBox(bayGrp, 0.08, 14.2, 0.16, s * ((BAY_W - 1.1) / 5), 0, 0, mats.rivetedSteel, false, false);
    }
    for (let r = -3; r <= 3; r++) {
      addSharpBox(bayGrp, BAY_W - 0.9, 0.08, 0.14, 0, r * 2.0, 0, mats.rivetedSteel, false, false);
    }
    env.add(bayGrp);
  }
  // Upper South clerestory glass band above the 2-story side annex (`Y = ANNEX_H..EAVES_Y`) WITH full steel mullions & transoms!
  const clH = EAVES_Y - ANNEX_H;
  const clY = ANNEX_H + clH / 2;
  addSharpBox(env, HALL_LEN - 1.2, clH, 0.10, hallCx, clY, HALL_Z_SOUTH - 0.18, mats.industrialGlass, false, false);
  addSharpBox(env, HALL_LEN - 1.2, 0.14, 0.20, hallCx, clY, HALL_Z_SOUTH - 0.18, mats.rivetedSteel, false, false);
  for (let cx = HALL_X_MIN + 2.2; cx <= HALL_X_MAX - 2.0; cx += 3.04) {
    addSharpBox(env, 0.09, clH, 0.18, cx, clY, HALL_Z_SOUTH - 0.18, mats.rivetedSteel, false, false);
  }

  // 2) 7-FACET POLYGONAL ZINC ROOF SHELL spanning all 127.5 m + CONTINUOUS RAISED GLAZED RIDGE LANTERN!
  for (let i = 0; i < rPts.length - 1; i++) {
    const [z0, y0] = rPts[i];
    const [z1, y1] = rPts[i + 1];
    // Leave open crown slot for the continuous raised ridge glass lantern on the center 2 roof facets!
    const isCrown = i === 2 || i === 3;
    const len = Math.hypot(z1 - z0, y1 - y0);
    const ang = Math.atan2(y1 - y0, z1 - z0);
    const roofPlate = new THREE.Mesh(
      new THREE.BoxGeometry(HALL_LEN + 0.6, 0.34, len + 0.18),
      isCrown ? mats.skylightGlass : mats.zincRoof,
    );
    roofPlate.position.set(hallCx, (y0 + y1) * 0.5 + 0.18, HALL_ZC + (z0 + z1) * 0.5);
    roofPlate.rotation.x = -ang;
    roofPlate.castShadow = !isCrown;
    roofPlate.receiveShadow = true;
    env.add(roofPlate);
  }
  // Continuous Raised Longitudinal Skylight Lantern Monitor (`X ∈ [-54, +62]`, matching `aeg_grid.png` 1:1!)
  const lanLen = 114.0;
  const lanCx = 3.5;
  addBeveledBox(env, lanLen, 0.28, 7.6, lanCx, LANTERN_Y, HALL_ZC, mats.zincRoof, { radius: 0.02 });
  for (const side of [-1, 1] as const) {
    addSharpBox(env, lanLen - 0.4, LANTERN_Y - CROWN_Y + 0.4, 0.10, lanCx, CROWN_Y + (LANTERN_Y - CROWN_Y) / 2 - 0.1, HALL_ZC + side * 3.65, mats.skylightGlass, false, false);
  }

  // 3) 2-STORY FLAT-ROOFED SOUTH SIDE ANNEX (`X ∈ [-54.5, +67.2]`, recessed 5.8 m clear of Huttenstraße corner & neighboring GIS annex!)
  const annLen = 121.7;
  const annCx = -54.5 + annLen / 2;
  const annW = ANNEX_Z_SOUTH - HALL_Z_SOUTH; // 13.0 m
  const annZc = (HALL_Z_SOUTH + ANNEX_Z_SOUTH) * 0.5; // +11.0 m
  addBeveledBox(env, annLen, ANNEX_H, annW, annCx, ANNEX_H / 2, annZc, mats.annexBrick, { radius: 0.03 });
  addSharpBox(env, annLen - 0.4, 0.14, annW - 0.4, annCx, ANNEX_H + 0.04, annZc, mats.zincRoof, false, true);
  // Crisp framed multi-pane dark industrial windows along South facade (`Z = +17.5`) AND East Huttenstraße end wall (`X = +67.2`)!
  for (const wy of [4.2, 9.2] as const) {
    addSharpBox(env, annLen - 4.0, 2.75, 0.14, annCx, wy, ANNEX_Z_SOUTH + 0.04, mats.rivetedSteel, false, false);
    addSharpBox(env, annLen - 4.4, 2.55, 0.16, annCx, wy, ANNEX_Z_SOUTH + 0.06, mats.industrialGlass, false, false);
    addSharpBox(env, annLen - 4.0, 0.08, 0.20, annCx, wy, ANNEX_Z_SOUTH + 0.08, mats.rivetedSteel, false, false);
    for (let mx = HALL_X_MIN + 2.5; mx <= 65.0; mx += 3.8) {
      addSharpBox(env, 0.10, 2.8, 0.22, mx, wy, ANNEX_Z_SOUTH + 0.08, mats.rivetedSteel, false, false);
    }
    // East Huttenstraße Annex windows (visible cleanly left of the ribbed concrete pylon in Point 02!)
    addSharpBox(env, 0.16, 2.6, 8.6, 67.2 + 0.05, wy, annZc, mats.rivetedSteel, false, false);
    addSharpBox(env, 0.18, 2.35, 8.2, 67.2 + 0.08, wy, annZc, mats.industrialGlass, false, false);
    for (const mz of [-2.8, 0, 2.8]) {
      addSharpBox(env, 0.22, 2.6, 0.12, 67.2 + 0.09, wy, annZc + mz, mats.rivetedSteel, false, false);
    }
  }
  // 4 Glazed Industrial Roof Skylight Monitors with crisp steel mullion ribs sitting cleanly atop the South Annex (`X = -35, -8, +21, +48`)!
  for (const mx of [-35.0, -8.0, 21.0, 48.0] as const) {
    addBeveledBox(env, 19.2, 2.25, 5.8, mx, ANNEX_H + 1.15, annZc, mats.industrialGlass, { radius: 0.02 });
    addBeveledBox(env, 19.8, 0.28, 6.4, mx, ANNEX_H + 2.40, annZc, mats.zincRoof, { radius: 0.02 });
    for (let r = -3; r <= 3; r++) {
      addSharpBox(env, 0.12, 2.3, 6.0, mx + r * 3.0, ANNEX_H + 1.15, annZc, mats.rivetedSteel, false, false);
    }
  }

  // =========================================================================
  // LAYER 5: INTERIOR ASSEMBLY FLOOR, TWIN 50-TON OVERHEAD CRANES & STEAM TURBINES!
  // =========================================================================
  const ind = layers.cranesTurbines;
  // Concrete industrial assembly hall floor with recessed heavy-duty steel floor rail tracks!
  addSharpBox(ind, HALL_LEN - 0.8, 0.24, HALL_W - 0.6, hallCx, 0.12, HALL_ZC, mats.concreteFloor, false, true);
  for (const rz of [-1.8, 1.8] as const) {
    addSharpBox(ind, HALL_LEN - 4.0, 0.06, 0.16, hallCx, 0.26, HALL_ZC + rz, mats.castIronHinge, false, false);
  }

  // TWIN MONUMENTAL 50-TON OVERHEAD BRIDGE TRAVELING CRANES (`Laufkrane` riding on `Y = 15.1 m` steel runway girders!)
  for (const cx of [-22.0, 28.0] as const) {
    const cr = new THREE.Group();
    cr.position.set(cx, 15.15, HALL_ZC);
    // Double box-girder steel crane bridge spanning 22.8 m across the Turbine Hall!
    addBeveledBox(cr, 0.85, 1.55, HALL_W - 3.0, -1.25, 0.85, 0, mats.craneYellow, { radius: 0.02 });
    addBeveledBox(cr, 0.85, 1.55, HALL_W - 3.0, 1.25, 0.85, 0, mats.craneYellow, { radius: 0.02 });
    // End wheeled carriage trucks resting cleanly on the steel crane runways
    for (const side of [-1, 1] as const) {
      addBeveledBox(cr, 4.2, 0.85, 0.95, 0, 0.42, side * (hw - 1.55), mats.rivetedSteel, { radius: 0.02 });
    }
    // Suspended hoist trolley carriage, steel cable drum & operator's steel control cab!
    const trolleyZ = cx < 0 ? -2.2 : 1.8;
    addBeveledBox(cr, 3.2, 1.2, 2.8, 0, 1.8, trolleyZ, mats.rivetedSteel, { radius: 0.02 });
    addBeveledBox(cr, 1.8, 2.1, 1.6, 0, -1.4, -hw + 3.4, mats.rivetedSteel, { radius: 0.02 });
    // Twin vertical hoist wire cables & heavy steel lifting block descending toward the turbines below!
    for (const czOff of [-0.45, 0.45]) {
      addSharpBox(cr, 0.05, 6.2, 0.05, 0, -2.5, trolleyZ + czOff, mats.castIronHinge, false, false);
    }
    addBeveledBox(cr, 0.85, 1.05, 1.35, 0, -5.8, trolleyZ, mats.craneYellow, { radius: 0.02 });
    ind.add(cr);
  }

  // THREE MONUMENTAL AEG STEAM TURBINE GENERATOR STATORS & COPPER-WOUND ROTORS ON THE ASSEMBLY FLOOR!
  for (const [tx, tz, scale] of [[-22.0, HALL_ZC - 1.8, 1.0], [4.0, HALL_ZC + 0.8, 1.15], [30.0, HALL_ZC - 1.0, 0.95]] as const) {
    const turb = new THREE.Group();
    turb.position.set(tx, 0.24, tz);
    // Heavy cast-iron turbine bedplate cradle
    addBeveledBox(turb, 7.6 * scale, 0.95, 4.4 * scale, 0, 0.475, 0, mats.castIronHinge, { radius: 0.03 });
    // Giant cylindrical ribbed turbine stator casing
    const stator = new THREE.Mesh(new THREE.CylinderGeometry(1.75 * scale, 1.75 * scale, 5.2 * scale, 20), mats.rivetedSteel);
    stator.rotation.z = Math.PI / 2;
    stator.position.set(0, 2.4 * scale, 0);
    stator.castShadow = true;
    turb.add(stator);
    // Copper-wound generator rotor core & heavy steel shaft emerging from both ends!
    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(1.18 * scale, 1.18 * scale, 6.4 * scale, 18), mats.copperCoil);
    rotor.rotation.z = Math.PI / 2;
    rotor.position.set(0, 2.4 * scale, 0);
    turb.add(rotor);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.36 * scale, 0.36 * scale, 8.6 * scale, 12), mats.castIronHinge);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0, 2.4 * scale, 0);
    turb.add(shaft);
    ind.add(turb);
  }

  // Luminous zenithal daylight & warm industrial high-bay lamps down the 127.5 m hall
  for (const lx of [-38, -12, 14, 40, 60]) {
    const pl = new THREE.PointLight('#fff4df', 24.0, 48, 1.35);
    pl.position.set(lx, 20.5, HALL_ZC);
    ind.add(pl);
    interiorLights.push(pl);
  }

  return { interiorLights };
}

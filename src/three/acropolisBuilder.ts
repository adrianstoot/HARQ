import * as THREE from 'three';
import type { AcropolisTextureLibrary } from './acropolisTextures';
import type { ParthenonTextureLibrary } from './parthenonTextures';
import { ACROPOLIS_RIM_POLY, evalAcropolisHeight } from './acropolisTerrain';

export interface AcropolisContextGroups {
  root: THREE.Group;
  walls: THREE.Group;
  erechtheion: THREE.Group;
  propylaea: THREE.Group;
  athenaNike: THREE.Group;
  southSlope: THREE.Group;
  sacredWay: THREE.Group;
  ruins: THREE.Group;
  flora: THREE.Group;
  athensContext: THREE.Group;
}

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  name: string,
  cast = true,
) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.name = name;
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function createIonicColumn(h: number, rBot: number, rTop: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  // Attic base (plinth + torus)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(rBot * 2.55, h * 0.04, rBot * 2.55), mat);
  plinth.position.y = h * 0.02;
  const torus = new THREE.Mesh(new THREE.CylinderGeometry(rBot * 1.18, rBot * 1.25, h * 0.045, 16), mat);
  torus.position.y = h * 0.06;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h * 0.84, 18), mat);
  shaft.position.y = h * 0.5;
  // Simplified crisp Ionic volute capital
  const echinus = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 1.28, rTop, h * 0.04, 14), mat);
  echinus.position.y = h * 0.935;
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(rTop * 2.85, h * 0.055, rTop * 1.65), mat);
  pillow.position.y = h * 0.968;
  [-1, 1].forEach((side) => {
    const vol = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 0.42, rTop * 0.42, rTop * 1.75, 12), mat);
    vol.rotation.x = Math.PI / 2;
    vol.position.set(side * rTop * 1.25, h * 0.96, 0);
    g.add(vol);
  });
  g.add(plinth, torus, shaft, echinus, pillow);
  g.traverse((o) => {
    if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; }
  });
  return g;
}

function createDoricColumn(h: number, rBot: number, rTop: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h * 0.89, 16), mat);
  shaft.position.y = h * 0.445;
  const ech = new THREE.Mesh(new THREE.CylinderGeometry(rBot * 1.28, rTop, h * 0.065, 16), mat);
  ech.position.y = h * 0.92;
  const abacus = new THREE.Mesh(new THREE.BoxGeometry(rBot * 2.5, h * 0.048, rBot * 2.5), mat);
  abacus.position.y = h * 0.976;
  g.add(shaft, ech, abacus);
  g.traverse((o) => {
    if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; }
  });
  return g;
}

function createPediment(spanZ: number, height: number, depthX: number, mat: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-spanZ / 2, 0);
  shape.lineTo(spanZ / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: depthX, bevelEnabled: false });
  geo.rotateY(Math.PI / 2);
  geo.translate(-depthX / 2, 0, 0);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Sculpted draped Caryatid maiden figure (Porch of the Caryatids, Erechtheion) */
function createCaryatid(h: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  // Draped fluted peplos skirt (slightly tapering upward)
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.22, h * 0.36),
    new THREE.Vector2(0.20, h * 0.56),
    new THREE.Vector2(0.24, h * 0.68), // chest/drapery fold
    new THREE.Vector2(0.18, h * 0.78), // shoulders
    new THREE.Vector2(0.08, h * 0.81), // neck
    new THREE.Vector2(0.125, h * 0.87), // head
    new THREE.Vector2(0.105, h * 0.93),
    new THREE.Vector2(0.175, h * 0.96), // kalathos capital cushion
    new THREE.Vector2(0.21, h),
    new THREE.Vector2(0.0, h),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), mat);
  body.castShadow = true;
  body.receiveShadow = true;
  const abac = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), mat);
  abac.position.y = h + 0.04;
  abac.castShadow = true;
  g.add(body, abac);
  return g;
}

/**
 * Builds the entire surveyed Acropolis of Athens archaeological landscape & monuments
 * surrounding the existing Parthenon (`0,0,0`), organized in clean semantic IFC4 groups.
 */
export function buildAcropolisContext(
  acTex: AcropolisTextureLibrary,
  parTex: ParthenonTextureLibrary,
): AcropolisContextGroups {
  const root = new THREE.Group();
  root.name = 'IfcSite_AcropolisOfAthens';

  const mkGroup = (name: string, ifcClass: string) => {
    const g = new THREE.Group();
    g.name = name;
    g.userData.ifcClass = ifcClass;
    root.add(g);
    return g;
  };

  const walls = mkGroup('IfcWall_FortificationWalls', 'IfcWall');
  const erechtheion = mkGroup('IfcBuilding_Erechtheion', 'IfcBuilding');
  const propylaea = mkGroup('IfcBuilding_Propylaea', 'IfcBuilding');
  const athenaNike = mkGroup('IfcBuilding_AthenaNike', 'IfcBuilding');
  const southSlope = mkGroup('IfcBuilding_SouthSlopeMonuments', 'IfcBuilding');
  const sacredWay = mkGroup('IfcCivilElement_SacredWay', 'IfcCivilElement');
  const ruins = mkGroup('IfcBuildingElementProxy_ArchaeologicalRuins', 'IfcBuildingElementProxy');
  const flora = mkGroup('IfcSite_MediterraneanFlora', 'IfcGeographicElement');
  const athensContext = mkGroup('IfcBuilding_AthensContext', 'IfcBuilding');

  // Shared faithful materials aligned to the Parthenon's sunlit Pentelic marble & warm Attica limestone
  const pentelic = new THREE.MeshStandardMaterial({
    color: 0xf6eedc,
    map: parTex.pentelicWall.map,
    bumpMap: parTex.pentelicWall.bumpMap,
    bumpScale: 0.045,
    roughness: 0.58,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const pentelicWeathered = new THREE.MeshStandardMaterial({
    color: 0xe6dac4,
    map: parTex.pentelicWall.map,
    bumpMap: parTex.pentelicWall.bumpMap,
    bumpScale: 0.055,
    roughness: 0.68,
    side: THREE.DoubleSide,
  });
  const roofTile = new THREE.MeshStandardMaterial({
    color: 0xe9ddc8,
    map: parTex.marbleRoofTiles.map,
    bumpMap: parTex.marbleRoofTiles.bumpMap,
    bumpScale: 0.05,
    roughness: 0.64,
    side: THREE.DoubleSide,
  });
  const fortificationMat = new THREE.MeshStandardMaterial({
    color: 0xd4c6ae,
    map: acTex.ashlarWall.map,
    normalMap: acTex.ashlarWall.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: acTex.ashlarWall.roughnessMap,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });
  const porosRuin = new THREE.MeshStandardMaterial({
    color: 0xcec0a8,
    map: parTex.porosLimestone.map,
    bumpMap: parTex.porosLimestone.bumpMap,
    bumpScale: 0.08,
    roughness: 0.90,
    side: THREE.DoubleSide,
  });
  const romanBrick = new THREE.MeshStandardMaterial({
    color: 0xd2ad8d,
    map: acTex.ashlarWall.map,
    normalMap: acTex.ashlarWall.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.86,
    side: THREE.DoubleSide,
  });
  const darkRecess = new THREE.MeshStandardMaterial({ color: 0x2a241f, roughness: 0.95 });
  const bronze = new THREE.MeshStandardMaterial({ color: 0x5c6850, metalness: 0.65, roughness: 0.42 });

  // ─── 1. THEMISTOCLEAN NORTH & CIMONIAN SOUTH FORTIFICATION WALLS ───
  const poly = ACROPOLIS_RIM_POLY;
  for (let i = 0; i < poly.length; i++) {
    const [x0, z0] = poly[i];
    const [x1, z1] = poly[(i + 1) % poly.length];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const mx = (x0 + x1) / 2;
    const mz = (z0 + z1) / 2;
    const ang = Math.atan2(z1 - z0, x1 - x0);
    const yTop = Math.max(evalAcropolisHeight(x0, z0), evalAcropolisHeight(x1, z1)) + 1.4;
    const wallH = z0 > 10 || z1 > 10 ? 19.5 : 15.0; // massive battered Cimonian South wall!
    const seg = addBox(walls, len + 2.2, wallH, 3.6, mx, yTop - wallH / 2, mz, fortificationMat, `AcropolisWall_${i}`);
    seg.rotation.y = -ang;

    // Periodic stone buttresses along the imposing South Wall (Cimonian reinforcement)
    if (z0 > 20 && len > 28) {
      const steps = Math.max(1, Math.floor(len / 26));
      for (let b = 1; b < steps; b++) {
        const f = b / steps;
        const bx = x0 + (x1 - x0) * f;
        const bz = z0 + (z1 - z0) * f;
        const bt = addBox(walls, 2.8, wallH * 0.9, 5.2, bx, yTop - wallH * 0.48, bz + 1.5, fortificationMat, `Buttress_${i}_${b}`);
        bt.rotation.y = -ang;
      }
    }
    // Iconic embedded Pre-Parthenon column drum spoils in the North Themistoclean wall!
    if (z0 < -75 && z1 < -75 && len > 30) {
      for (let d = 0; d < 12; d++) {
        const f = 0.1 + (d / 12) * 0.8;
        const dx = x0 + (x1 - x0) * f;
        const dz = z0 + (z1 - z0) * f - 1.9;
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.9, 12), pentelicWeathered);
        drum.rotation.x = Math.PI / 2;
        drum.position.set(dx, yTop - 3.6, dz);
        drum.castShadow = true;
        drum.receiveShadow = true;
        walls.add(drum);
      }
    }
  }
  // Belvedere NE lookout bastion prow
  addBox(walls, 22, 18, 16, 134, evalAcropolisHeight(134, -22) - 7.5, -22, fortificationMat, 'BelvedereBastion');
  // Beulé Gate (Roman flanked twin-tower entrance below Propylaea ramp)
  const bgY = evalAcropolisHeight(-188, -46);
  addBox(walls, 7.5, 11.5, 5.2, -188, bgY + 4.0, -56, fortificationMat, 'BeuleTowerN');
  addBox(walls, 7.5, 11.5, 5.2, -188, bgY + 4.0, -36, fortificationMat, 'BeuleTowerS');
  addBox(walls, 5.0, 4.2, 14.5, -188, bgY + 7.2, -46, fortificationMat, 'BeuleArchLintel');

  // ─── 2. ERECHTHEION (-13.1, y, -68.0) — WITH PORCH OF THE CARYATIDS! ───
  const erY = evalAcropolisHeight(-13.1, -68.0);
  erechtheion.position.set(-13.1, erY, -68.0);
  // Multi-level stepped marble podium
  addBox(erechtheion, 23.0, 1.4, 13.0, 0, 0.7, 0, pentelicWeathered, 'ErechtheionKrepis');
  // Main naos ashlar core — closed tightly flush up to entablature & gabled roof (zero floating gap!)
  addBox(erechtheion, 17.8, 7.75, 10.6, -1.2, 5.275, 0, pentelic, 'ErechtheionCella');
  // Continuous perimeter Ionic entablature band sealing cella top flush under roof eaves
  addBox(erechtheion, 21.0, 0.75, 11.4, 0.15, 8.85, 0, pentelic, 'ErechtheionMainEntab');
  // Dark interior doorway shadow on North & East
  addBox(erechtheion, 0.3, 4.6, 2.2, 7.75, 3.7, 0, darkRecess, 'ErechtheionEastDoor', false);
  // East Hexastyle Ionic Porch (6 slender Ionic columns!)
  for (let i = 0; i < 6; i++) {
    const cz = -4.6 + (i / 5) * 9.2;
    const c = createIonicColumn(6.6, 0.36, 0.30, pentelic);
    c.position.set(10.0, 1.4, cz);
    erechtheion.add(c);
  }
  addBox(erechtheion, 3.4, 1.15, 11.4, 9.2, 8.55, 0, pentelic, 'ErechtheionEastEntab');
  const erPedE = createPediment(11.6, 1.85, 0.9, pentelic);
  erPedE.position.set(10.35, 9.15, 0);
  erechtheion.add(erPedE);
  const erPedW = createPediment(11.6, 1.85, 0.9, pentelic);
  erPedW.position.set(-9.95, 9.15, 0);
  erechtheion.add(erPedW);
  // Gabled Pentelic marble roof resting snugly on continuous entablature eaves
  const rSlope = Math.atan2(1.85, 5.75);
  [-1, 1].forEach((side) => {
    const rp = addBox(erechtheion, 21.4, 0.32, 6.2, 0.25, 10.02, side * 2.85, roofTile, `ErechtheionRoof_${side}`);
    rp.rotation.x = side * rSlope;
  });
  // Solid marble ridge beam cap
  addBox(erechtheion, 21.5, 0.32, 0.55, 0.25, 10.95, 0, pentelic, 'ErechtheionRidge');
  // Monumental North Ionic Porch (offset projecting North!)
  addBox(erechtheion, 10.6, 2.2, 6.8, -6.2, 0.3, -8.4, pentelicWeathered, 'ErechtheionNorthBase');
  for (let i = 0; i < 4; i++) {
    const c = createIonicColumn(7.4, 0.40, 0.34, pentelic);
    c.position.set(-10.2 + (i / 3) * 8.0, 1.4, -10.8);
    erechtheion.add(c);
  }
  [-10.2, -2.2].forEach((cx) => {
    const c = createIonicColumn(7.4, 0.40, 0.34, pentelic);
    c.position.set(cx, 1.4, -7.8);
    erechtheion.add(c);
  });
  addBox(erechtheion, 10.2, 1.15, 6.2, -6.2, 9.3, -8.4, pentelic, 'ErechtheionNorthEntab');
  // Iconic PORCH OF THE CARYATIDS (South facing Parthenon — 6 sculpted maidens on high podium!)
  addBox(erechtheion, 4.9, 2.5, 3.3, -6.3, 2.4, 6.7, pentelic, 'CaryatidPodium');
  for (let i = 0; i < 4; i++) {
    const maiden = createCaryatid(2.3, pentelic);
    maiden.position.set(-8.1 + (i / 3) * 3.6, 3.65, 7.9);
    erechtheion.add(maiden);
  }
  [-8.1, -4.5].forEach((mx) => {
    const maiden = createCaryatid(2.3, pentelic);
    maiden.position.set(mx, 3.65, 6.2);
    erechtheion.add(maiden);
  });
  addBox(erechtheion, 5.1, 0.85, 3.5, -6.3, 6.45, 6.7, pentelic, 'CaryatidCanopy');
  // Pandroseion low wall & sacred olive tree enclosure just West of Erechtheion
  addBox(erechtheion, 10.5, 1.5, 0.6, -15.6, 0.9, -2.0, pentelicWeathered, 'PandroseionWallN');
  addBox(erechtheion, 0.6, 1.5, 9.5, -20.6, 0.9, 2.5, pentelicWeathered, 'PandroseionWallW');

  // ─── 3. PROPYLAEA (-134.3, y, -50.4) — MONUMENTAL WESTERN GATEWAY ───
  const prY = evalAcropolisHeight(-134.3, -50.4);
  propylaea.position.set(-134.3, prY, -50.4);
  propylaea.rotation.y = 0.08;
  // Grand stepped foundation terrace
  addBox(propylaea, 25.0, 2.8, 22.0, 0, -0.4, 0, pentelicWeathered, 'PropylaeaPlatform');
  // Central Doric hexastyle West & East gateways (wider Panathenaic middle bay!)
  const pColZ = [-9.4, -6.2, -3.0, 3.0, 6.2, 9.4];
  [-11.0, 11.0].forEach((cx) => {
    pColZ.forEach((cz) => {
      const col = createDoricColumn(8.8, 0.78, 0.62, pentelic);
      col.position.set(cx, 1.0, cz);
      propylaea.add(col);
    });
    addBox(propylaea, 2.0, 2.1, 21.2, cx, 10.85, 0, pentelic, `PropylaeaEntab_${cx}`);
    const ped = createPediment(21.4, 2.55, 1.3, pentelic);
    ped.position.set(cx, 11.9, 0);
    propylaea.add(ped);
  });
  // Flanking side walls & 6 interior Ionic columns flanking Sacred Way ramp
  [-10.4, 10.4].forEach((wz) => addBox(propylaea, 22.0, 9.4, 1.25, 0, 5.7, wz, pentelic, `PropylaeaSideWall_${wz}`));
  [-5.2, 0.0, 5.2].forEach((ix) => {
    [-2.5, 2.5].forEach((iz) => {
      const ic = createIonicColumn(9.6, 0.50, 0.42, pentelic);
      ic.position.set(ix, 1.0, iz);
      propylaea.add(ic);
    });
  });
  // Coffered roof covering central hall
  addBox(propylaea, 23.2, 0.65, 21.8, 0, 12.15, 0, roofTile, 'PropylaeaCentralRoof');
  // North Pinakotheke Wing (art gallery!)
  addBox(propylaea, 13.5, 8.8, 11.5, -13.0, 4.4, -15.8, pentelic, 'PinakothekeWing');
  for (let i = 0; i < 3; i++) {
    const pc = createDoricColumn(5.8, 0.52, 0.42, pentelic);
    pc.position.set(-15.5 + i * 2.8, 1.0, -9.8);
    propylaea.add(pc);
  }
  addBox(propylaea, 14.2, 0.85, 12.2, -13.0, 9.2, -15.8, roofTile, 'PinakothekeRoof');
  // South Wing flanking Athena Nike
  addBox(propylaea, 10.0, 7.6, 7.8, -11.5, 3.8, 14.8, pentelicWeathered, 'PropylaeaSouthWing');
  // Wide stepped marble grand staircase ascending West side
  for (let s = 0; s < 14; s++) {
    addBox(propylaea, 1.15, 0.48, 16.5, -13.0 - s * 1.1, 0.8 - s * 0.42, 0, pentelicWeathered, `PropylaeaStep_${s}`);
  }

  // ─── 4. TEMPLE OF ATHENA NIKE (-156.4, y, -32.7) — ON PROJECTING SW BASTION ───
  const anY = evalAcropolisHeight(-156.4, -32.7);
  athenaNike.position.set(-156.4, anY, -32.7);
  athenaNike.rotation.y = 0.24;
  // Projecting massive limestone Mycenaean Pyrgos bastion
  addBox(athenaNike, 14.5, 18.0, 10.5, 0, -9.0, 0, fortificationMat, 'AthenaNikeBastion');
  // 3-step marble crepidoma
  addBox(athenaNike, 8.8, 0.85, 6.2, 0, 0.42, 0, pentelic, 'NikeCrepidoma');
  // Cella & 4+4 amphiprostyle Ionic columns
  addBox(athenaNike, 4.1, 4.1, 4.2, 0, 2.9, 0, pentelic, 'NikeCella');
  [-3.6, 3.6].forEach((nx) => {
    for (let i = 0; i < 4; i++) {
      const nz = -2.1 + (i / 3) * 4.2;
      const ic = createIonicColumn(4.06, 0.26, 0.22, pentelic);
      ic.position.set(nx, 0.85, nz);
      athenaNike.add(ic);
    }
  });
  addBox(athenaNike, 8.2, 0.88, 5.6, 0, 5.35, 0, pentelic, 'NikeEntablature');
  const nPedE = createPediment(5.8, 0.92, 0.6, pentelic); nPedE.position.set(3.8, 5.78, 0);
  const nPedW = createPediment(5.8, 0.92, 0.6, pentelic); nPedW.position.set(-3.8, 5.78, 0);
  athenaNike.add(nPedE, nPedW);
  addBox(athenaNike, 8.3, 0.25, 5.8, 0, 5.9, 0, roofTile, 'NikeRoof');

  // ─── 5. SOUTH SLOPE: ODEON OF HERODES ATTICUS, STOA OF EUMENES & THEATRE OF DIONYSUS ───
  // 5a) Odeon of Herodes Atticus (-208.1, -49.5, +35.1) — 3-story Roman arched facade + marble cavea!
  const odeon = new THREE.Group();
  odeon.name = 'IfcBuilding_OdeonHerodesAtticus';
  odeon.position.set(-208.1, -49.5, 35.1);
  odeon.rotation.y = 0.08;
  // Imposing 3-tier arched limestone scaenae frons facade (88 m wide × 24 m tall)
  const oW = 86;
  addBox(odeon, oW, 24.0, 4.2, 0, 12.0, 26.0, romanBrick, 'OdeonFacadeWall');
  // Recessed dark Roman arched portals (3 tiers!)
  for (let tier = 0; tier < 3; tier++) {
    const ty = 4.2 + tier * 7.2;
    const arches = tier === 0 ? 11 : 13;
    for (let a = 0; a < arches; a++) {
      const ax = -oW * 0.43 + (a / (arches - 1)) * oW * 0.86;
      const archVoid = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 4.45, 12), darkRecess);
      archVoid.rotation.x = Math.PI / 2;
      archVoid.position.set(ax, ty + 1.1, 26.0);
      odeon.add(archVoid);
      addBox(odeon, 3.3, 2.4, 4.42, ax, ty - 0.1, 26.0, darkRecess, `OdeonArch_${tier}_${a}`, false);
    }
  }
  // Semicircular 30-tier Pentelic marble cavea curving NORTH into the Acropolis cliff behind scaenae frons!
  const odOrch = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.5, 0.35, 32, 1, false, Math.PI * 0.5, Math.PI), pentelicWeathered);
  odOrch.position.set(0, 0.22, 23.0);
  odeon.add(odOrch);
  for (let t = 0; t < 18; t++) {
    const r = 11.5 + t * 1.55;
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(r + 1.2, r + 1.2, 1.15, 36, 1, true, Math.PI * 0.5, Math.PI),
      pentelic,
    );
    ring.position.set(0, 1.0 + t * 0.95, 23.0);
    ring.castShadow = true;
    ring.receiveShadow = true;
    odeon.add(ring);
    const stepTop = new THREE.Mesh(new THREE.RingGeometry(r, r + 1.55, 36, 1, 0, Math.PI), pentelicWeathered);
    stepTop.rotation.x = -Math.PI / 2;
    stepTop.position.set(0, 1.58 + t * 0.95, 23.0);
    stepTop.receiveShadow = true;
    odeon.add(stepTop);
  }
  southSlope.add(odeon);

  // 5b) Stoa of Eumenes (-57.9, -51.0, +86.9) — rhythmic vaulted retaining arcade connecting Odeon & Theatre!
  const stoa = new THREE.Group();
  stoa.name = 'IfcBuilding_StoaEumenes';
  stoa.position.set(-57.9, -51.0, 86.9);
  stoa.rotation.y = 0.04;
  addBox(stoa, 158, 12.5, 5.2, 0, 6.25, -4.0, fortificationMat, 'StoaRetainingWall');
  for (let a = 0; a < 24; a++) {
    const ax = -74 + a * 6.4;
    addBox(stoa, 1.6, 8.2, 2.2, ax, 4.1, -1.0, fortificationMat, `StoaPier_${a}`);
    const archDark = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.2, 0.5), darkRecess);
    archDark.position.set(ax + 3.2, 3.0, -1.4);
    stoa.add(archDark);
  }
  addBox(stoa, 158, 0.8, 16.0, 0, 0.4, 4.0, porosRuin, 'StoaPromenadeSlab');
  southSlope.add(stoa);

  // 5c) Theatre of Dionysus (+92.3, -52.5, +138.6) — crisp Pentelic marble cavea tucked into SE slope!
  const th = new THREE.Group();
  th.name = 'IfcBuilding_TheatreDionysus';
  th.position.set(92.3, -51.4, 138.6);
  th.rotation.y = -0.18;
  const thOrch = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.2, 0.55, 32), pentelicWeathered);
  thOrch.position.y = 0.28;
  th.add(thOrch);
  for (let t = 0; t < 18; t++) {
    const r = 13.0 + t * 2.15;
    const seat = new THREE.Mesh(new THREE.RingGeometry(r, r + 2.1, 36, 1, -0.18, Math.PI + 0.36), pentelic);
    seat.rotation.x = -Math.PI / 2;
    seat.position.set(0, 1.35 + t * 1.15, 0);
    seat.receiveShadow = true;
    th.add(seat);
  }
  // Ruined Skene foundations south of orchestra
  addBox(th, 38, 2.2, 5.5, 0, 1.1, 16.5, porosRuin, 'DionysusSkene');
  southSlope.add(th);

  // ─── 6. SACRED WAY (HIERA HODOS) & ATHENA PROMACHOS PEDESTAL ───
  const wayPts = [
    new THREE.Vector3(-232, evalAcropolisHeight(-232, -55) + 0.25, -55),
    new THREE.Vector3(-188, evalAcropolisHeight(-188, -46) + 0.25, -46),
    new THREE.Vector3(-148, evalAcropolisHeight(-148, -50) + 0.35, -50),
    new THREE.Vector3(-120, evalAcropolisHeight(-120, -48) + 0.35, -48),
    new THREE.Vector3(-82,  evalAcropolisHeight(-82, -39)  + 0.32, -39),
    new THREE.Vector3(-42,  evalAcropolisHeight(-42, -34)  + 0.30, -34),
    new THREE.Vector3( 12,  evalAcropolisHeight(12, -32)   + 0.30, -32),
    new THREE.Vector3( 46,  evalAcropolisHeight(46, -12)   + 0.30, -12),
    new THREE.Vector3( 66,  evalAcropolisHeight(66, 2)     + 0.25,   2),
  ];
  const wayCurve = new THREE.CatmullRomCurve3(wayPts);
  const segs = 48;
  for (let i = 0; i < segs; i++) {
    const p0 = wayCurve.getPoint(i / segs);
    const p1 = wayCurve.getPoint((i + 1) / segs);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const len = p0.distanceTo(p1) + 0.6;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(len, 0.24, 6.2), pentelicWeathered);
    slab.position.copy(mid);
    slab.lookAt(p1);
    slab.rotateY(Math.PI / 2);
    slab.receiveShadow = true;
    sacredWay.add(slab);
  }
  // Colossal Athena Promachos stepped pedestal + bronze sentinel silhouette
  const pmX = -96, pmZ = -42, pmY = evalAcropolisHeight(pmX, pmZ);
  addBox(sacredWay, 6.4, 2.2, 6.4, pmX, pmY + 1.1, pmZ, pentelic, 'PromachosPedestal');
  const promBody = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.95, 7.6, 12), bronze);
  promBody.position.set(pmX, pmY + 6.0, pmZ);
  const promHead = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 12), bronze);
  promHead.position.set(pmX, pmY + 10.2, pmZ);
  const promSpear = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 10.5, 6), bronze);
  promSpear.position.set(pmX + 0.75, pmY + 7.2, pmZ - 0.5);
  sacredWay.add(promBody, promHead, promSpear);

  // ─── 7. ARCHAEOLOGICAL RUINS (ROME & AUGUSTUS, CHALKOTHEKE, BRAURONION, OLD TEMPLE, BLOCKS) ───
  // Circular Temple of Rome and Augustus (+50.8, y, +6.0)
  const trY = evalAcropolisHeight(50.8, 6.0);
  const trRing = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.6, 0.75, 24), pentelicWeathered);
  trRing.position.set(50.8, trY + 0.37, 6.0);
  trRing.receiveShadow = true;
  ruins.add(trRing);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const h = i % 2 === 0 ? 3.2 : 1.4;
    const colStump = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, h, 14), pentelic);
    colStump.position.set(50.8 + Math.cos(a) * 3.6, trY + 0.75 + h / 2, 6.0 + Math.sin(a) * 3.6);
    colStump.castShadow = true;
    ruins.add(colStump);
  }
  // Chalkotheke & Sanctuary of Artemis Brauronia footings along South Wall
  addBox(ruins, 42, 1.3, 14, -68, evalAcropolisHeight(-68, 28) + 0.4, 28, porosRuin, 'ChalkothekeRuins');
  addBox(ruins, 26, 1.2, 16, -106, evalAcropolisHeight(-106, 18) + 0.4, 18, porosRuin, 'BrauronionRuins');
  // Old Temple of Athena (Archaios Naos) low limestone foundation between Parthenon & Erechtheion
  addBox(ruins, 38, 0.75, 18, -28, evalAcropolisHeight(-28, -42) + 0.3, -42, porosRuin, 'OldTempleFoundations');
  // Old Acropolis Museum low recessed terrace SE
  addBox(ruins, 44, 3.6, 19, 102, evalAcropolisHeight(102, 42) + 1.1, 42, pentelicWeathered, 'OldAcropolisMuseum');

  // Authentic scattered Pentelic marble anastylosis blocks & fallen fluted drums
  const rndR = seededRand(438);
  for (let i = 0; i < 55; i++) {
    const rx = -115 + rndR() * 215;
    const rz = -62 + rndR() * 102;
    // Keep clear of Parthenon footprint & main Sacred Way
    if (Math.abs(rx) < 42 && Math.abs(rz) < 23) continue;
    const ry = evalAcropolisHeight(rx, rz);
    if (ry < -14) continue;
    if (rndR() > 0.45) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.65 + rndR() * 0.3, 0.68 + rndR() * 0.3, 0.65 + rndR() * 0.4, 12), pentelicWeathered);
      drum.position.set(rx, ry + 0.38, rz);
      drum.rotation.set(rndR() > 0.5 ? Math.PI / 2 : 0, rndR() * Math.PI, 0);
      drum.castShadow = true; drum.receiveShadow = true;
      ruins.add(drum);
    } else {
      const blk = addBox(ruins, 1.1 + rndR() * 1.4, 0.65 + rndR() * 0.5, 0.8 + rndR() * 0.9, rx, ry + 0.35, rz, pentelicWeathered, `MarbleBlock_${i}`);
      blk.rotation.y = rndR() * Math.PI;
    }
  }

  // ─── 8. MEDITERRANEAN FLORA: GNARLED OLIVE TREES & SLENDER ATTIC CYPRESSES ───
  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x766858,
    map: acTex.bark.map,
    normalMap: acTex.bark.normalMap,
    roughness: 0.96,
  });
  const oliveMat = new THREE.MeshStandardMaterial({
    map: acTex.oliveCard, alphaTest: 0.32, side: THREE.DoubleSide, roughness: 0.88,
  });
  const cypressMat = new THREE.MeshStandardMaterial({
    map: acTex.cypressCard, alphaTest: 0.32, side: THREE.DoubleSide, roughness: 0.90,
  });
  const rndF = seededRand(447);
  const oliveTrunks: THREE.Matrix4[] = [];
  const oliveCards: THREE.Matrix4[] = [];
  const cypressCards: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  const placeOlive = (tx: number, tz: number, sc: number) => {
    const ty = evalAcropolisHeight(tx, tz);
    // Gnarled trunk
    dummy.position.set(tx, ty + 1.5 * sc, tz);
    dummy.rotation.set((rndF() - 0.5) * 0.25, rndF() * Math.PI, (rndF() - 0.5) * 0.25);
    dummy.scale.set(0.32 * sc, 3.2 * sc, 0.32 * sc);
    dummy.updateMatrix();
    oliveTrunks.push(dummy.matrix.clone());
    // 6 overlapping silvery-green olive foliage sprays
    for (let c = 0; c < 6; c++) {
      const a = (c / 6) * Math.PI * 2 + rndF();
      dummy.position.set(tx + Math.cos(a) * 1.15 * sc, ty + (3.2 + rndF() * 1.2) * sc, tz + Math.sin(a) * 1.15 * sc);
      dummy.rotation.set((rndF() - 0.5) * 0.65, a + rndF() * 0.8, (rndF() - 0.5) * 0.55);
      const sz = (3.4 + rndF() * 1.6) * sc;
      dummy.scale.set(sz, sz * 0.85, sz);
      dummy.updateMatrix();
      oliveCards.push(dummy.matrix.clone());
    }
  };
  const placeCypress = (tx: number, tz: number, h: number) => {
    const ty = evalAcropolisHeight(tx, tz);
    for (let k = 0; k < 2; k++) {
      dummy.position.set(tx, ty + h * 0.48, tz);
      dummy.rotation.set(0, k * Math.PI * 0.5 + rndF() * 0.5, 0);
      dummy.scale.set(h * 0.32, h, h * 0.32);
      dummy.updateMatrix();
      cypressCards.push(dummy.matrix.clone());
    }
  };

  // Sacred Olive Tree of Athena right in Pandroseion west of Erechtheion!
  placeOlive(-30, -68, 1.35);
  // Dense natural Mediterranean groves along West/South/North slopes, Odeon & Theatre aprons
  for (let i = 0; i < 290; i++) {
    const ang = rndF() * Math.PI * 2;
    const rad = 144 + rndF() * 190;
    const tx = Math.cos(ang) * rad * 1.15 - 25;
    const tz = Math.sin(ang) * rad * 0.85 + 15;
    const ty = evalAcropolisHeight(tx, tz);
    if (ty > -12.5 || ty < -58.5) continue;
    if (Math.hypot(tx + 208, tz - 35) < 48 || Math.hypot(tx - 92, tz - 138) < 46) continue;
    if (rndF() > 0.30) placeOlive(tx, tz, 1.05 + rndF() * 0.95);
    else placeCypress(tx, tz, 10.5 + rndF() * 7.5);
  }
  // Cypresses framing Sacred Way approach below Propylaea & Beulé Gate
  [[-198, -68], [-206, -32], [-222, -72], [-238, -38], [-178, 12], [-152, 62]].forEach(([x, z]) => placeCypress(x, z, 11.5));

  const trunkGeo = new THREE.CylinderGeometry(0.55, 1.0, 1.0, 7);
  const trInst = new THREE.InstancedMesh(trunkGeo, barkMat, oliveTrunks.length);
  oliveTrunks.forEach((m, i) => trInst.setMatrixAt(i, m));
  trInst.castShadow = true; trInst.receiveShadow = true; trInst.frustumCulled = false;
  flora.add(trInst);

  const olGeo = new THREE.PlaneGeometry(1, 1);
  const olInst = new THREE.InstancedMesh(olGeo, oliveMat, oliveCards.length);
  oliveCards.forEach((m, i) => olInst.setMatrixAt(i, m));
  olInst.castShadow = true; olInst.receiveShadow = true; olInst.frustumCulled = false;
  flora.add(olInst);

  const cyGeo = new THREE.PlaneGeometry(1, 1);
  const cyInst = new THREE.InstancedMesh(cyGeo, cypressMat, cypressCards.length);
  cypressCards.forEach((m, i) => cyInst.setMatrixAt(i, m));
  cyInst.castShadow = true; cyInst.receiveShadow = true; cyInst.frustumCulled = false;
  flora.add(cyInst);

  // ─── 9. DENSE LOW-RISE ATHENS CITY BLOCKS (PLAKA / MAKRYGIANNI) HARMONIZED WITH ESRI BASE ───
  const facadeCv = document.createElement('canvas');
  facadeCv.width = 64; facadeCv.height = 64;
  const fctx = facadeCv.getContext('2d')!;
  fctx.fillStyle = '#e5dccf';
  fctx.fillRect(0, 0, 64, 64);
  fctx.fillStyle = 'rgba(72,66,58,0.42)';
  for (let r = 8; r < 58; r += 16) {
    for (let c = 6; c < 58; c += 14) fctx.fillRect(c, r, 7, 9);
  }
  const cityTex = new THREE.CanvasTexture(facadeCv);
  cityTex.colorSpace = THREE.SRGBColorSpace;
  const cityMat = new THREE.MeshStandardMaterial({
    color: 0xeae2d6, map: cityTex, roughness: 0.92, metalness: 0.0,
  });
  const cityCount = 1250;
  const cityBox = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cityMat, cityCount);
  const rndC = seededRand(1834);
  const cCol = new THREE.Color();
  let placed = 0;
  for (let i = 0; i < 1900 && placed < cityCount; i++) {
    const a = rndC() * Math.PI * 2;
    const r = 278 + rndC() * 520;
    const cx = Math.cos(a) * r;
    const cz = Math.sin(a) * r;
    if (Math.hypot(cx + 267, cz + 138) < 92) continue;
    if (Math.hypot((cx + 35) / 305, (cz - 20) / 235) < 1.0) continue;
    const w = 9 + rndC() * 14;
    const d = 9 + rndC() * 13;
    const h = 5.5 + rndC() * 8.5; // realistic low-profile Plaka / neoclassical urban fabric
    dummy.position.set(cx, -61.8 + h / 2, cz);
    dummy.rotation.set(0, (Math.floor(rndC() * 4) * Math.PI) / 8 + rndC() * 0.12, 0);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    cityBox.setMatrixAt(placed, dummy.matrix);
    const v = 0.80 + rndC() * 0.20;
    cCol.setRGB(v, v * (0.95 + rndC() * 0.04), v * (0.87 + rndC() * 0.06));
    cityBox.setColorAt(placed, cCol);
    placed++;
  }
  cityBox.count = placed;
  cityBox.instanceMatrix.needsUpdate = true;
  if (cityBox.instanceColor) cityBox.instanceColor.needsUpdate = true;
  cityBox.receiveShadow = true;
  athensContext.add(cityBox);

  return { root, walls, erechtheion, propylaea, athenaNike, southSlope, sacredWay, ruins, flora, athensContext };
}

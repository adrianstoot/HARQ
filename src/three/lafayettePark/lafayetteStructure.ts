import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  FL_H,
  LOBBY_H,
  PAV_BAY,
  PAV_D,
  PAV_NX,
  PAV_NZ,
  PAV_W,
  PAV_X,
  PAV_Z,
  PLINTH_Y,
  RES_FLOORS,
  SHAFT_H,
  TOP_Y,
} from './lafayetteConstants';

export interface LafayetteMaterials {
  silverAlum: THREE.MeshPhysicalMaterial;
  darkAlum: THREE.MeshStandardMaterial;
  blackSteel: THREE.MeshStandardMaterial;
  buffBrick: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  concreteWalk: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  courtLawn: THREE.MeshStandardMaterial;
  pavilionGlass: THREE.MeshPhysicalMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  drapeMat: THREE.MeshStandardMaterial;
  interiorPlaster: THREE.MeshStandardMaterial;
  oakFloor: THREE.MeshStandardMaterial;
  lobbyGlow: THREE.MeshStandardMaterial;
  unitGlow: THREE.MeshStandardMaterial;
}

export interface LafayetteArchResult {
  interiorLights: THREE.PointLight[];
}

/** Crisp Miesian Stainless/Black Plaque ("1 LAFAYETTE PLAISANCE · THE PAVILION") */
function createPavilionSignMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1e2228';
  ctx.fillRect(0, 0, 768, 144);
  ctx.fillStyle = '#e0e4ea';
  ctx.font = '600 46px "Helvetica Neue", "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1  LAFAYETTE  PLAISANCE', 384, 74);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.65 }));
}

/** Sculpted Mid-Century Detroit Sedan parked cleanly inside Hilberseimer's -1.25 m sunken parking court */
function addParkedDetroitSedan(parent: THREE.Group, pbr: ArchvizPhotoPbrLibrary, x: number, y: number, z: number, rotY: number, hex: string) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const bodyMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.32, metalness: 0.42 }));
  const glassMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#18212b', roughness: 0.14, metalness: 0.45 }));
  const tireMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#1a1b1f', roughness: 0.88 }));
  addBeveledBox(g, 4.6, 0.70, 1.88, 0, 0.54, 0, bodyMat, { radius: 0.08 });
  addBeveledBox(g, 2.3, 0.54, 1.66, -0.18, 1.14, 0, bodyMat, { radius: 0.06 });
  addSharpBox(g, 2.08, 0.40, 1.70, -0.18, 1.14, 0, glassMat, false, false);
  for (const [wx, wz] of [[-1.4, -0.9], [-1.4, 0.9], [1.4, -0.9], [1.4, 0.9]] as const) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12), tireMat);
    wh.rotation.x = Math.PI / 2;
    wh.position.set(wx, 0.32, wz);
    g.add(wh);
  }
  parent.add(g);
}

/**
 * Builds Layers 2–7 of Lafayette Park, Detroit (Mies van der Rohe, Hilberseimer & Caldwell, 1955–1963):
 *  - Hilberseimer's pedestrian superblock spine walks, depressed -1.25 m sunken parking court with parked Detroit cars & footbridge
 *  - The Pavilion Apartments (22-story silver-anodized aluminum & glass slab over Roman travertine plinth & pilotis + uniform drapes!)
 *  - Two-Story Miesian Townhouse Rows (matte-black steel curtain walls, oak floors, interior walls & warm Detroit buff-brick gables)
 *  - One-Story Courtyard (Atrium) Houses (glass pavilions framed by 2.15 m buff-brick garden privacy walls & private green lawns)
 */
export function buildLafayetteArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: LafayetteMaterials,
): LafayetteArchResult {
  const interiorLights: THREE.PointLight[] = [];
  const dm = new THREE.Object3D();

  // =========================================================================
  // LAYER 2: URBANISM — HILBERSEIMER SUPERBLOCK WALKS & SUNKEN PARKING COURT
  // =========================================================================
  const urb = layers.urbanism;
  // Depressed Sunken Automobile Court (X ∈ [46, 66], Z ∈ [-32, +16], floor y = -1.25 m!)
  addSharpBox(urb, 20.4, 0.24, 48.4, 56, -1.36, -8, mats.asphalt, false, true);
  // Crisp Architectural Concrete Retaining Walls enclosing the sunken pit (top y = +0.24 m!)
  addBeveledBox(urb, 0.56, 1.62, 48.6, 46.0, -0.55, -8, mats.concreteWalk, { radius: 0.02 });
  addBeveledBox(urb, 0.56, 1.62, 48.6, 66.0, -0.55, -8, mats.concreteWalk, { radius: 0.02 });
  addBeveledBox(urb, 20.6, 1.62, 0.56, 56.0, -0.55, -32.0, mats.concreteWalk, { radius: 0.02 });
  addBeveledBox(urb, 20.6, 1.62, 0.56, 56.0, -0.55, 16.0, mats.concreteWalk, { radius: 0.02 });

  const stripeMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#dddad0', roughness: 0.88 }));
  for (let z = -28; z <= 12; z += 4.0) {
    addSharpBox(urb, 4.6, 0.03, 0.14, 49.0, -1.22, z, stripeMat, false, true);
    addSharpBox(urb, 4.6, 0.03, 0.14, 63.0, -1.22, z, stripeMat, false, true);
  }
  // Mid-century Detroit sedans tucked unobtrusively down inside Hilberseimer's sunken court!
  addParkedDetroitSedan(urb, pbr, 49.0, -1.22, -22.0, 0, '#475c6e');
  addParkedDetroitSedan(urb, pbr, 49.0, -1.22, -14.0, 0, '#9e4338');
  addParkedDetroitSedan(urb, pbr, 49.0, -1.22, 2.0, 0, '#c8c0ad');
  addParkedDetroitSedan(urb, pbr, 63.0, -1.22, -26.0, Math.PI, '#30473f');
  addParkedDetroitSedan(urb, pbr, 63.0, -1.22, 6.0, Math.PI, '#c99c30');
  addParkedDetroitSedan(urb, pbr, 63.0, -1.22, -2.0, Math.PI, '#484d56');

  // Pedestrian Concrete Spine Walks linking Pavilion, Courtyard Houses & Townhouse Rows car-free!
  addBeveledBox(urb, 3.4, 0.12, 84.0, 2.0, 0.04, 2.0, mats.concreteWalk, { radius: 0.015, cast: false });
  addBeveledBox(urb, 98.0, 0.12, 3.2, -2.0, 0.04, 12.5, mats.concreteWalk, { radius: 0.015, cast: false });
  addBeveledBox(urb, 34.0, 0.12, 2.8, 29.0, 0.04, -14.0, mats.concreteWalk, { radius: 0.015, cast: false });

  // Sleek Concrete Pedestrian Footbridge spanning the sunken parking court at Z = -8 with crisp black steel rails!
  addBeveledBox(urb, 22.0, 0.28, 3.2, 56.0, 0.08, -8.0, mats.concreteWalk, { radius: 0.02 });
  for (const rz of [-9.48, -6.52]) {
    addSharpBox(urb, 21.6, 0.06, 0.06, 56.0, 1.06, rz, mats.blackSteel);
    addSharpBox(urb, 21.6, 0.04, 0.04, 56.0, 0.62, rz, mats.blackSteel, false, false);
    for (let bx = 46.2; bx <= 65.8; bx += 2.45) {
      addSharpBox(urb, 0.05, 0.92, 0.05, bx, 0.60, rz, mats.blackSteel, false, false);
    }
  }

  // =========================================================================
  // LAYERS 3 & 4: THE PAVILION APARTMENTS (22 STORIES, SILVER ANODIZED ALUMINUM)
  // =========================================================================
  const pStruct = layers.pavilionStruct;
  const pSkin = layers.pavilionSkin;
  const intGrp = layers.interior;

  // Raised Roman Travertine Stylobate Plinth + Wide South Entry Steps facing Plaisance Park!
  addBeveledBox(pStruct, PAV_W + 7.0, PLINTH_Y, PAV_D + 6.4, PAV_X, PLINTH_Y / 2, PAV_Z, mats.travertine, { radius: 0.025 });
  addBeveledBox(pStruct, 16.5, 0.24, 2.3, PAV_X, 0.12, PAV_Z + PAV_D / 2 + 4.35, mats.travertine, { radius: 0.01 });
  addBeveledBox(pStruct, 16.5, 0.24, 1.5, PAV_X, 0.36, PAV_Z + PAV_D / 2 + 3.95, mats.travertine, { radius: 0.01 });
  addBeveledBox(pStruct, 16.5, 0.24, 0.75, PAV_X, 0.60, PAV_Z + PAV_D / 2 + 3.55, mats.travertine, { radius: 0.01 });

  // 10×3 Grid Perimeter Pilotis (dark anodized steel columns supporting the silver slab)
  for (let ix = 0; ix <= PAV_NX; ix++) {
    for (let iz = 0; iz <= PAV_NZ; iz++) {
      if (ix !== 0 && ix !== PAV_NX && iz !== 0 && iz !== PAV_NZ) continue;
      const cx = PAV_X - PAV_W / 2 + ix * PAV_BAY;
      const cz = PAV_Z - PAV_D / 2 + iz * PAV_BAY;
      addBeveledBox(pStruct, 0.64, LOBBY_H + 0.3, 0.64, cx, PLINTH_Y + LOBBY_H / 2, cz, mats.darkAlum, { radius: 0.02 });
    }
  }
  // Twin internal structural elevator & stair cores
  addSharpBox(pStruct, 9.6, SHAFT_H - 1.2, 7.6, PAV_X - 13.0, PLINTH_Y + LOBBY_H + SHAFT_H / 2, PAV_Z, mats.concreteWalk);
  addSharpBox(pStruct, 9.6, SHAFT_H - 1.2, 7.6, PAV_X + 13.0, PLINTH_Y + LOBBY_H + SHAFT_H / 2, PAV_Z, mats.concreteWalk);

  // InstancedMesh Silver-Anodized Aluminum Curtain Wall + Uniform Pleated Curtains!
  const spandrelMats: THREE.Matrix4[] = [];
  const mulMatrices: THREE.Matrix4[] = [];
  const drapeMatrices: THREE.Matrix4[] = [];
  const unitGlowMatrices: THREE.Matrix4[] = [];

  for (let f = 0; f <= RES_FLOORS; f++) {
    const fy = PLINTH_Y + LOBBY_H + f * FL_H;
    dm.position.set(PAV_X, fy, PAV_Z);
    dm.rotation.set(0, 0, 0);
    dm.scale.set(PAV_W + 0.16, 0.70, PAV_D + 0.16);
    dm.updateMatrix();
    spandrelMats.push(dm.matrix.clone());
  }

  const subX = PAV_NX * 4;
  const subZ = PAV_NZ * 4;
  const midY = PLINTH_Y + LOBBY_H + SHAFT_H / 2;
  for (let i = 0; i <= subX; i++) {
    const mx = PAV_X - PAV_W / 2 + (i / subX) * PAV_W;
    const isCol = i % 4 === 0;
    for (const side of [-1, 1]) {
      dm.position.set(mx, midY, PAV_Z + side * (PAV_D / 2 + 0.12));
      dm.rotation.set(0, 0, 0);
      dm.scale.set(isCol ? 0.44 : 0.14, SHAFT_H + 0.7, isCol ? 0.44 : 0.24);
      dm.updateMatrix();
      mulMatrices.push(dm.matrix.clone());
    }
  }
  for (let j = 1; j < subZ; j++) {
    const mz = PAV_Z - PAV_D / 2 + (j / subZ) * PAV_D;
    const isCol = j % 4 === 0;
    for (const side of [-1, 1]) {
      dm.position.set(PAV_X + side * (PAV_W / 2 + 0.12), midY, mz);
      dm.rotation.set(0, 0, 0);
      dm.scale.set(isCol ? 0.44 : 0.24, SHAFT_H + 0.7, isCol ? 0.44 : 0.14);
      dm.updateMatrix();
      mulMatrices.push(dm.matrix.clone());
    }
  }

  let dSeed = 1958;
  const dRnd = () => {
    dSeed = (dSeed * 1664525 + 1013904223) >>> 0;
    return dSeed / 4294967296;
  };
  for (let f = 0; f < RES_FLOORS; f++) {
    const fy = PLINTH_Y + LOBBY_H + f * FL_H + FL_H * 0.52;
    for (let i = 0; i < subX; i++) {
      for (const side of [-1, 1]) {
        const r = dRnd();
        if (r < 0.34) continue;
        const dw = r < 0.70 ? 0.65 : 1.32;
        const mx = PAV_X - PAV_W / 2 + (i + 0.5) * (PAV_W / subX);
        dm.position.set(mx, fy, PAV_Z + side * (PAV_D / 2 - 0.24));
        dm.rotation.set(0, 0, 0);
        dm.scale.set(dw, FL_H - 0.80, 0.05);
        dm.updateMatrix();
        drapeMatrices.push(dm.matrix.clone());
      }
    }
    if (f % 2 === 1) {
      dm.position.set(PAV_X, PLINTH_Y + LOBBY_H + f * FL_H + 1.85, PAV_Z);
      dm.rotation.set(0, 0, 0);
      dm.scale.set(PAV_W - 2.0, 0.34, PAV_D - 2.0);
      dm.updateMatrix();
      unitGlowMatrices.push(dm.matrix.clone());
    }
  }

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const spandrelInst = new THREE.InstancedMesh(unitBox, mats.silverAlum, spandrelMats.length);
  spandrelInst.castShadow = true;
  spandrelInst.receiveShadow = true;
  spandrelMats.forEach((m, i) => spandrelInst.setMatrixAt(i, m));
  spandrelInst.instanceMatrix.needsUpdate = true;
  pSkin.add(spandrelInst);

  const mulInst = new THREE.InstancedMesh(unitBox, mats.silverAlum, mulMatrices.length);
  mulInst.castShadow = true;
  mulInst.receiveShadow = true;
  mulMatrices.forEach((m, i) => mulInst.setMatrixAt(i, m));
  mulInst.instanceMatrix.needsUpdate = true;
  pSkin.add(mulInst);

  const drapeInst = new THREE.InstancedMesh(unitBox, mats.drapeMat, drapeMatrices.length);
  drapeMatrices.forEach((m, i) => drapeInst.setMatrixAt(i, m));
  drapeInst.instanceMatrix.needsUpdate = true;
  pSkin.add(drapeInst);

  const glowInst = new THREE.InstancedMesh(unitBox, mats.unitGlow, unitGlowMatrices.length);
  unitGlowMatrices.forEach((m, i) => glowInst.setMatrixAt(i, m));
  glowInst.instanceMatrix.needsUpdate = true;
  intGrp.add(glowInst);

  // Pavilion Continuous Reflective Glazing + Recessed Double-Height Lobby Glass + Roof Penthouse
  addSharpBox(pSkin, PAV_W - 0.16, SHAFT_H, PAV_D - 0.16, PAV_X, midY, PAV_Z, mats.pavilionGlass, false, false);
  const lW = PAV_W - 5.4;
  const lD = PAV_D - 4.8;
  addSharpBox(pSkin, lW, LOBBY_H - 0.2, lD, PAV_X, PLINTH_Y + LOBBY_H / 2, PAV_Z, mats.clearGlass, false, false);
  for (let x = -lW / 2; x <= lW / 2 + 0.05; x += 2.8) {
    addSharpBox(pSkin, 0.06, LOBBY_H - 0.2, 0.08, PAV_X + x, PLINTH_Y + LOBBY_H / 2, PAV_Z + lD / 2, mats.silverAlum);
    addSharpBox(pSkin, 0.06, LOBBY_H - 0.2, 0.08, PAV_X + x, PLINTH_Y + LOBBY_H / 2, PAV_Z - lD / 2, mats.silverAlum);
  }
  addBeveledBox(pSkin, PAV_W + 0.40, 0.58, PAV_D + 0.40, PAV_X, TOP_Y + 0.25, PAV_Z, mats.silverAlum, { radius: 0.025 });
  addSharpBox(pSkin, PAV_W * 0.42, 3.4, PAV_D * 0.46, PAV_X, TOP_Y + 1.95, PAV_Z, mats.silverAlum);

  // Pavilion Interior Recessed Lobby: Twin Brushed-Aluminum Elevator Cores + Doors + Glowing Soffit (cleanly BELOW Level 2 spandrel!)
  for (const cx of [PAV_X - 13.0, PAV_X + 13.0]) {
    addBeveledBox(intGrp, 8.8, LOBBY_H - 0.46, 7.2, cx, PLINTH_Y + (LOBBY_H - 0.46) / 2, PAV_Z, mats.silverAlum, { radius: 0.02 });
    for (const dx of [-2.2, 0, 2.2]) {
      addSharpBox(intGrp, 1.15, 2.38, 0.08, cx + dx, PLINTH_Y + 1.20, PAV_Z + 3.63, mats.darkAlum);
      addSharpBox(intGrp, 0.40, 0.12, 0.05, cx + dx, PLINTH_Y + 2.58, PAV_Z + 3.64, mats.lobbyGlow, false, false);
    }
  }
  addSharpBox(intGrp, PAV_W - 0.8, 0.12, PAV_D - 0.8, PAV_X, PLINTH_Y + LOBBY_H - 0.44, PAV_Z, mats.lobbyGlow, false, false);
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.72), createPavilionSignMat(pbr));
  plaque.position.set(PAV_X, PLINTH_Y + 3.15, PAV_Z + lD / 2 + 0.06);
  intGrp.add(plaque);

  for (const lx of [PAV_X - 18, PAV_X, PAV_X + 18]) {
    const pl = new THREE.PointLight('#ffe4ae', 11.5, 32, 1.7);
    pl.position.set(lx, PLINTH_Y + 4.4, PAV_Z + 5.2);
    intGrp.add(pl);
    interiorLights.push(pl);
  }

  // =========================================================================
  // LAYER 5: TWO-STORY MIESIAN TOWNHOUSE ROWS (MATTE-BLACK STEEL + BUFF BRICK!)
  // =========================================================================
  const thGrp = layers.townhouses;
  const buildTownhouseRow = (cx: number, cz: number, units: number, unitW = 5.4, depth = 9.4) => {
    const totalW = units * unitW;
    const H = 6.1;
    addBeveledBox(thGrp, totalW + 1.2, 0.34, depth + 4.4, cx, 0.17, cz, mats.concreteWalk, { radius: 0.015 });
    // Warm Detroit Buff-Brick Solid End Gable Walls (classic Miesian masonry anchor!)
    addBeveledBox(thGrp, 0.44, H, depth + 0.12, cx - totalW / 2 - 0.22, 0.34 + H / 2, cz, mats.buffBrick, { radius: 0.012 });
    addBeveledBox(thGrp, 0.44, H, depth + 0.12, cx + totalW / 2 + 0.22, 0.34 + H / 2, cz, mats.buffBrick, { radius: 0.012 });
    // Matte-black steel horizontal roof fascia, intermediate floor band & base sill
    addSharpBox(thGrp, totalW + 0.92, 0.34, depth + 0.36, cx, 0.34 + H + 0.12, cz, mats.blackSteel);
    addSharpBox(thGrp, totalW + 0.3, 0.38, depth + 0.24, cx, 0.34 + 3.02, cz, mats.blackSteel);
    addSharpBox(thGrp, totalW + 0.3, 0.18, depth + 0.24, cx, 0.42, cz, mats.blackSteel);
    // Floor-to-ceiling clear plate glass curtain walls on North & South facades
    addSharpBox(thGrp, totalW - 0.1, H - 0.15, depth - 0.18, cx, 0.34 + H / 2, cz, mats.clearGlass, false, false);
    // Warm hardwood oak floors inside both residential levels!
    addSharpBox(intGrp, totalW - 0.4, 0.12, depth - 0.6, cx, 0.40, cz, mats.oakFloor, false, true);
    addSharpBox(intGrp, totalW - 0.4, 0.12, depth - 0.6, cx, 0.34 + 3.04, cz, mats.oakFloor, false, true);

    for (let u = 0; u <= units; u++) {
      const ux = cx - totalW / 2 + u * unitW;
      for (const side of [-1, 1]) {
        addSharpBox(thGrp, 0.16, H, 0.20, ux, 0.34 + H / 2, cz + side * (depth / 2 + 0.04), mats.blackSteel);
      }
      if (u > 0 && u < units) {
        addSharpBox(intGrp, 0.22, H - 0.2, depth - 0.6, ux, 0.34 + H / 2, cz, mats.interiorPlaster);
      }
      if (u < units) {
        for (let sub = 1; sub <= 2; sub++) {
          const mx = ux + (sub * unitW) / 3;
          for (const side of [-1, 1]) {
            addSharpBox(thGrp, 0.09, H, 0.14, mx, 0.34 + H / 2, cz + side * (depth / 2 + 0.04), mats.blackSteel);
          }
        }
        // Subtle interior pleated curtains & warm ceiling soffits inside every townhouse!
        if (u % 2 === 0) {
          addSharpBox(thGrp, 1.5, 2.5, 0.05, ux + 0.9, 0.34 + 4.5, cz + depth / 2 - 0.24, mats.drapeMat, false, false);
          addSharpBox(thGrp, 1.4, 2.5, 0.05, ux + unitW - 0.9, 0.34 + 1.6, cz + depth / 2 - 0.24, mats.drapeMat, false, false);
        }
        addSharpBox(intGrp, unitW - 0.5, 0.10, depth - 1.2, ux + unitW / 2, 0.34 + 2.86, cz, mats.unitGlow, false, false);
        addSharpBox(intGrp, unitW - 0.5, 0.10, depth - 1.2, ux + unitW / 2, 0.34 + H - 0.16, cz, mats.unitGlow, false, false);
      }
    }
  };
  buildTownhouseRow(-24.0, 26.0, 8, 5.4, 9.4); // West Plaisance 2-Story Townhouse Row (43.2 m)
  buildTownhouseRow(26.0, 26.0, 6, 5.4, 9.4);  // East Plaisance 2-Story Townhouse Row (32.4 m)

  // =========================================================================
  // LAYER 6: ONE-STORY COURTYARD (ATRIUM) HOUSES — BUFF-BRICK GARDEN COURTS!
  // =========================================================================
  const chGrp = layers.courthouses;
  const buildCourtyardCluster = (cx: number, cz: number, count: number) => {
    const wUnit = 10.6;
    const dTotal = 14.4;
    const totalW = count * wUnit;
    const wallH = 2.15;
    const pavH = 3.25;
    addBeveledBox(chGrp, totalW + 0.6, 0.24, dTotal + 0.6, cx, 0.12, cz, mats.travertine, { radius: 0.015 });
    // Perimeter 2.15 m Warm Detroit Buff-Brick Garden Enclosure Walls + crisp stone coping caps!
    addBeveledBox(chGrp, totalW + 0.4, wallH, 0.32, cx, 0.24 + wallH / 2, cz + dTotal / 2, mats.buffBrick, { radius: 0.01 });
    addSharpBox(chGrp, totalW + 0.46, 0.08, 0.38, cx, 0.24 + wallH + 0.04, cz + dTotal / 2, mats.concreteWalk);
    addBeveledBox(chGrp, 0.32, wallH, dTotal, cx - totalW / 2, 0.24 + wallH / 2, cz, mats.buffBrick, { radius: 0.01 });
    addBeveledBox(chGrp, 0.32, wallH, dTotal, cx + totalW / 2, 0.24 + wallH / 2, cz, mats.buffBrick, { radius: 0.01 });

    for (let i = 0; i < count; i++) {
      const ux = cx - totalW / 2 + (i + 0.5) * wUnit;
      if (i > 0) {
        addBeveledBox(chGrp, 0.30, wallH, dTotal, cx - totalW / 2 + i * wUnit, 0.24 + wallH / 2, cz, mats.buffBrick, { radius: 0.01 });
      }
      // North half: single-story Miesian glass-and-black-steel living pavilion (10.2 × 6.8 m)
      const pz = cz - dTotal / 2 + 3.5;
      addBeveledBox(chGrp, wUnit - 0.15, 0.28, 7.0, ux, 0.24 + pavH, pz, mats.blackSteel, { radius: 0.012 });
      addSharpBox(chGrp, wUnit - 0.4, pavH - 0.1, 6.6, ux, 0.24 + pavH / 2, pz, mats.clearGlass, false, false);
      addSharpBox(intGrp, wUnit - 0.6, 0.08, 6.2, ux, 0.28, pz, mats.oakFloor, false, true);
      for (let m = 0; m <= 3; m++) {
        const mx = ux - (wUnit - 0.3) / 2 + (m / 3) * (wUnit - 0.3);
        addSharpBox(chGrp, 0.11, pavH, 0.14, mx, 0.24 + pavH / 2, pz + 3.35, mats.blackSteel);
        addSharpBox(chGrp, 0.11, pavH, 0.14, mx, 0.24 + pavH / 2, pz - 3.35, mats.blackSteel);
      }
      // Manicured private green garden courtyard lawn square on South half of each atrium house!
      addSharpBox(chGrp, wUnit - 2.6, 0.08, 4.8, ux, 0.26, cz + 3.6, mats.courtLawn, false, true);
      addSharpBox(intGrp, wUnit - 1.2, 0.10, 5.8, ux, 0.24 + pavH - 0.20, pz, mats.unitGlow, false, false);
    }
  };
  buildCourtyardCluster(25.0, -2.0, 3); // 3 Interlocking One-Story Courtyard Houses facing Lafayette Plaisance!

  return { interiorLights };
}

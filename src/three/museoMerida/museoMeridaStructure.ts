import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  BALCONY1_Y,
  BALCONY2_Y,
  BAY_COUNT,
  BAY_W,
  CRYPT_Y,
  MAIN_Y,
  NAVE_AXIS_Z,
  NAVE_X_MAX,
  NAVE_X_MIN,
  NAVE_Z_NORTH,
  RIDGE_Y,
  SPINE_Z_NORTH,
  WALL_THICK,
  WALL_TOP_Y,
  southWallZ,
} from './museoMeridaConstants';

export interface MeridaMaterials {
  romanBrick: THREE.MeshStandardMaterial;
  romanBrickDark: THREE.MeshStandardMaterial;
  exposedConcrete: THREE.MeshStandardMaterial;
  graniteFloor: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  blackSteel: THREE.MeshStandardMaterial;
  bronzeMetal: THREE.MeshStandardMaterial;
  zincRoof: THREE.MeshStandardMaterial;
  skylightGlass: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  whiteMarble: THREE.MeshStandardMaterial;
  basaltRoad: THREE.MeshStandardMaterial;
  mosaicPanel: THREE.MeshStandardMaterial;
}

export interface MeridaArchResult {
  interiorLights: THREE.PointLight[];
}

/** World-space UV-normalized Roman brick box so EVERY wall, buttress & wing has 100% uniform brick scale! */
function addBrickBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    if (ny > 0.5) {
      uv.setXY(i, (pos.getX(i) + w * 0.5) / 4.2, (pos.getZ(i) + d * 0.5) / 4.2);
    } else if (nx > 0.5) {
      uv.setXY(i, (pos.getZ(i) + d * 0.5) / 4.2, (pos.getY(i) + h * 0.5) / 2.8);
    } else {
      uv.setXY(i, (pos.getX(i) + w * 0.5) / 4.2, (pos.getY(i) + h * 0.5) / 2.8);
    }
  }
  uv.needsUpdate = true;
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Builds ONE Monumental Rafael Moneo Roman-Brick Diaphragm Wall pierced by:
 *  1) Central Trajan-Scale Semicircular Arch (`span = 11.4 m`, springing `Y = 6.0 m`, crown `Y = 11.7 m`)
 *  2) North & South Side-Aisle Stacked Arches at Main Floor, Level 1 & Level 2
 *  3) Subterranean Crypt Semicircular Arch (`Y = -4.2 m → -0.70 m`) staying cleanly BELOW the main slab (`Y = -0.36 m`) with ZERO hole overlap!
 */
function buildDiaphragmWallMesh(
  zSouth: number,
  mat: THREE.Material,
  pierced: boolean,
): THREE.Mesh {
  const zN = NAVE_Z_NORTH;
  const zS = zSouth;
  const yBot = CRYPT_Y;
  const yTop = WALL_TOP_Y;

  const shape = new THREE.Shape();
  shape.moveTo(zN, yBot);
  shape.lineTo(zS, yBot);
  shape.lineTo(zS, yTop);
  shape.lineTo(zN, yTop);
  shape.closePath();

  const addArchHole = (zc: number, yFloor: number, halfSpan: number, springH: number) => {
    const hole = new THREE.Path();
    hole.moveTo(zc - halfSpan, yFloor);
    hole.lineTo(zc + halfSpan, yFloor);
    hole.lineTo(zc + halfSpan, yFloor + springH);
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI;
      hole.lineTo(zc + Math.cos(a) * halfSpan, yFloor + springH + Math.sin(a) * halfSpan);
    }
    hole.lineTo(zc - halfSpan, yFloor);
    hole.closePath();
    shape.holes.push(hole);
  };

  if (pierced) {
    // 1) Monumental Central Trajan-Scale Nave Arch (`Y = +0.02..+11.7 m`, strictly separated from Crypt arch!)
    addArchHole(NAVE_AXIS_Z, MAIN_Y + 0.02, 5.70, 5.98);
    // 2) North Side-Aisle Stacked Arches (strictly separated between floor slabs!)
    addArchHole(NAVE_AXIS_Z - 10.6, MAIN_Y + 0.02, 2.40, 1.85);
    addArchHole(NAVE_AXIS_Z - 10.6, BALCONY1_Y + 0.02, 2.30, 1.85);
    addArchHole(NAVE_AXIS_Z - 10.6, BALCONY2_Y + 0.02, 2.20, 1.85);
    // 3) South Side-Aisle Stacked Arches (adapting cleanly to stepped street boundary!)
    const southCenter = NAVE_AXIS_Z + 10.6;
    if (zS - southCenter > 3.2) {
      addArchHole(southCenter, MAIN_Y + 0.02, 2.40, 1.85);
      addArchHole(southCenter, BALCONY1_Y + 0.02, 2.30, 1.85);
      addArchHole(southCenter, BALCONY2_Y + 0.02, 2.20, 1.85);
    }
    // 4) Subterranean Archaeological Crypt Arches (`Y = -4.2.. -0.75 m`, crown sits cleanly BELOW the Y=-0.36 main floor slab!)
    addArchHole(NAVE_AXIS_Z, CRYPT_Y + 0.04, 2.95, 0.45);
    addArchHole(NAVE_AXIS_Z - 10.6, CRYPT_Y + 0.04, 2.05, 0.85);
  }

  const geo = new THREE.ExtrudeGeometry(shape, { depth: WALL_THICK, bevelEnabled: false, curveSegments: 24 });
  // rotateY(-PI/2) maps (shapeX=Z, shapeY=Y, depth=0..W) -> (-depth, Y, +Z) so Z stays 100% unflipped!
  geo.rotateY(-Math.PI / 2);
  geo.translate(WALL_THICK / 2, 0, 0);

  // World-space architectural Roman-brick UV normalization (1 tile = 4.2 m × 2.8 m)
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const horiz = Math.abs(norm.getX(i)) > 0.5 ? pos.getZ(i) : pos.getX(i);
    uv.setXY(i, horiz / 4.2, pos.getY(i) / 2.8);
  }
  uv.needsUpdate = true;

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Builds a classical Roman Togate Marble Statue on a Travertine Plinth */
function buildRomanStatue(parent: THREE.Object3D, x: number, y: number, z: number, rotY: number, mats: MeridaMaterials) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  // Stepped classical granite & travertine pedestal
  addBeveledBox(g, 1.05, 0.22, 1.05, 0, 0.11, 0, mats.travertine, { radius: 0.015 });
  addBeveledBox(g, 0.82, 1.15, 0.82, 0, 0.78, 0, mats.travertine, { radius: 0.012 });
  addBeveledBox(g, 0.96, 0.14, 0.96, 0, 1.42, 0, mats.travertine, { radius: 0.012 });
  // Sculpted classical marble figure (draped toga torso, contrapposto stance, shoulder fold & portrait head)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.95, 14), mats.whiteMarble);
  base.position.y = 1.96;
  base.castShadow = true;
  g.add(base);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.72, 14), mats.whiteMarble);
  torso.position.y = 2.75;
  torso.scale.set(1.18, 1.0, 0.78);
  torso.castShadow = true;
  g.add(torso);
  const toga = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.075, 10, 18), mats.whiteMarble);
  toga.position.set(0.02, 2.74, 0.04);
  toga.rotation.set(0.55, 0.15, 0.65);
  g.add(toga);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), mats.whiteMarble);
  head.position.y = 3.28;
  head.scale.set(0.92, 1.12, 0.98);
  head.castShadow = true;
  g.add(head);
  parent.add(g);
}

/**
 * Builds Layers 2–7 of Rafael Moneo's Museo Nacional de Arte Romano de Mérida (1980–1986):
 *  - Layer 2: In-Situ Archaeological Roman Crypt (basalt Roman road, excavated domus masonry, polychrome mosaic, brick pillars)
 *  - Layer 3: 11 Parallel Roman-Brick Diaphragm Walls (`opus caementicium`) with 10 monumental semicircular arches + stepped street buttresses + North service spine
 *  - Layer 4: 10 Continuous Sawtooth Zenithal Skylight Roof Bays & louvered sun baffles
 *  - Layer 5: Cantilevered Upper Concrete/Granite Gallery Balconies (`+4.6 m`, `+9.2 m`), perimeter light reveals & slender steel railings
 *  - Layer 6: North-East Administration/Library Wing, Sunken Archaeological Courtyard, Elevated Glazed Bridge & Trapezoidal Entrance Pavilion with grand brick portal arch
 *  - Layer 7: Curated Roman Collection (Imperial marble statues lining the arched nave, hung polychrome mosaic panels & granite epigraphy)
 */
export function buildMuseoMeridaArchitecture(
  layers: Record<string, THREE.Group>,
  mats: MeridaMaterials,
): MeridaArchResult {
  const interiorLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: IN-SITU ARCHAEOLOGICAL ROMAN CRYPT (Y = -4.2 m)
  // =========================================================================
  const crypt = layers.crypt;
  // Excavated earth & lime mortar crypt subfloor beneath the entire 10-bay nave
  addSharpBox(crypt, 62.0, 0.35, 36.0, -40.0, CRYPT_Y - 0.18, -8.0, mats.graniteFloor, false, true);
  // Real Emerita Augusta Roman Calzada (Polygonal Basalt Flagstone Road!) running straight beneath the central crypt arches!
  const road = new THREE.Mesh(new THREE.BoxGeometry(56.0, 0.22, 3.8), mats.basaltRoad);
  road.position.set(-40.0, CRYPT_Y + 0.11, NAVE_AXIS_Z);
  road.receiveShadow = true;
  crypt.add(road);
  // Curbstones flanking the ancient Roman street
  for (const side of [-1, 1] as const) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(56.0, 0.34, 0.38), mats.travertine);
    curb.position.set(-40.0, CRYPT_Y + 0.17, NAVE_AXIS_Z + side * 2.08);
    curb.receiveShadow = true;
    crypt.add(curb);
  }
  // Excavated Roman Domus low opus incertum brick ruins flanking the calzada
  for (let i = 0; i < 8; i++) {
    const rx = -65.0 + i * 7.2;
    addBrickBox(crypt, 4.4, 1.15 + (i % 3) * 0.35, 0.62, rx, CRYPT_Y + 0.62, NAVE_AXIS_Z - 5.2, mats.romanBrickDark);
    addBrickBox(crypt, 0.62, 1.05, 3.0, rx + 1.9, CRYPT_Y + 0.52, NAVE_AXIS_Z - 3.9, mats.romanBrickDark);
    addBrickBox(crypt, 4.0, 1.0 + ((i + 1) % 2) * 0.4, 0.62, rx + 1.0, CRYPT_Y + 0.52, NAVE_AXIS_Z + 5.2, mats.romanBrickDark);
  }
  // Polychrome Roman Floor Mosaic preserved in situ in the crypt!
  const cryptMosaic = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.2), mats.mosaicPanel);
  cryptMosaic.rotation.x = -Math.PI / 2;
  cryptMosaic.position.set(-37.0, CRYPT_Y + 0.06, NAVE_AXIS_Z - 11.2);
  cryptMosaic.receiveShadow = true;
  crypt.add(cryptMosaic);
  // Subtle museum catwalk steel walkway hovering cleanly over the archaeological ruins
  addSharpBox(crypt, 56.0, 0.14, 1.65, -40.0, CRYPT_Y + 0.42, NAVE_AXIS_Z - 2.6, mats.exposedConcrete, false, true);

  // =========================================================================
  // LAYER 3: 11 PARALLEL ROMAN-BRICK DIAPHRAGM WALLS & MONUMENTAL ARCHES
  // =========================================================================
  const walls = layers.diaphragmWalls;
  for (let i = 0; i <= BAY_COUNT; i++) {
    const wx = NAVE_X_MIN + i * BAY_W;
    const zS = southWallZ(wx);
    // Outer West wall (`i = 0`) is solid monumental brick closure; inner 9 walls & East entrance wall (`i = 1..10`) are pierced by the famous arches!
    const pierced = i > 0 && i < BAY_COUNT;
    const wallMesh = buildDiaphragmWallMesh(zS, mats.romanBrick, pierced);
    wallMesh.position.x = wx;
    walls.add(wallMesh);

    // Sculpted terracotta archivolts / brick-ring extrados accent around the central Trajan arch on every pierced wall!
    if (pierced) {
      const archRing = new THREE.Mesh(
        new THREE.TorusGeometry(5.76, 0.16, 10, 32, Math.PI),
        mats.romanBrickDark,
      );
      archRing.rotation.y = Math.PI / 2;
      archRing.position.set(wx, MAIN_Y + 6.0, NAVE_AXIS_Z);
      walls.add(archRing);
    }

    // Iconic projecting tapered brick Street Buttress along Calle José Ramón Mélida (`+Z` South elevation!) — world-UV normalized!
    addBrickBox(walls, WALL_THICK + 0.24, WALL_TOP_Y + 0.4, 1.55, wx, (WALL_TOP_Y + 0.4) / 2, zS + 0.65, mats.romanBrick);
    // Continuous recessed brick curtain wall between consecutive street buttresses (world-UV normalized!)
    if (i < BAY_COUNT) {
      const midX = wx + BAY_W * 0.5;
      const zSNext = southWallZ(wx + BAY_W);
      const midZ = (zS + zSNext) * 0.5;
      const ang = Math.atan2(zSNext - zS, BAY_W);
      const segLen = Math.hypot(BAY_W, zSNext - zS);
      const sWall = new THREE.Group();
      sWall.position.set(midX, 0, midZ);
      sWall.rotation.y = -ang;
      addBrickBox(sWall, segLen - 0.5, 11.4, 0.55, 0, 5.7, 0, mats.romanBrick);
      addBeveledBox(sWall, segLen - 0.3, 0.38, 0.72, 0, 11.55, 0.05, mats.exposedConcrete, { radius: 0.01 });
      addSharpBox(sWall, segLen - 0.8, 1.45, 0.14, 0, 12.45, -0.1, mats.clearGlass, false, false);
      addBrickBox(sWall, segLen - 0.5, 2.6, 0.55, 0, 14.5, 0, mats.romanBrick);
      walls.add(sWall);
    }
  }

  // East closure wall of Nave (`i = 10`, `X = -10.0`): Bridge entrance frame & dark glazed doorway strictly on the COURTYARD side (`X > -9.58`) so nothing pokes into Point 02 nave!
  addBeveledBox(walls, 0.45, 4.5, 5.3, NAVE_X_MAX + 0.64, BALCONY1_Y + 2.15, -3.5, mats.exposedConcrete, { radius: 0.02 });
  addSharpBox(walls, 0.22, 3.6, 4.1, NAVE_X_MAX + 0.80, BALCONY1_Y + 1.85, -3.5, mats.blackSteel, false, false);
  addSharpBox(walls, 0.16, 3.2, 3.6, NAVE_X_MAX + 0.88, BALCONY1_Y + 1.75, -3.5, mats.clearGlass, false, false);

  // North Service & Exhibition Spine (`X ∈ [-70, -10], Z ∈ [-35, -25]`) with world-mapped Roman brickwork!
  addBrickBox(walls, 60.8, WALL_TOP_Y - 1.2, 10.0, -40.0, (WALL_TOP_Y - 1.2) / 2, -30.0, mats.romanBrick);
  for (let i = 0; i <= BAY_COUNT; i++) {
    const wx = NAVE_X_MIN + i * BAY_W;
    addBrickBox(walls, 0.92, WALL_TOP_Y - 0.4, 0.85, wx, (WALL_TOP_Y - 0.4) / 2, SPINE_Z_NORTH - 0.25, mats.romanBrickDark);
    if (i < BAY_COUNT) {
      addBeveledBox(walls, 3.2, 1.8, 2.2, wx + BAY_W * 0.5, WALL_TOP_Y - 0.3, -29.8, mats.exposedConcrete, { radius: 0.02 });
    }
  }

  // =========================================================================
  // LAYER 4: 10 CONTINUOUS SAWTOOTH ZENITHAL SKYLIGHT ROOF BAYS
  // =========================================================================
  const sky = layers.skylights;
  for (let i = 0; i < BAY_COUNT; i++) {
    const bx = NAVE_X_MIN + i * BAY_W + BAY_W * 0.5;
    const zS = southWallZ(bx);
    const lenZ = zS - NAVE_Z_NORTH;
    const midZ = (NAVE_Z_NORTH + zS) * 0.5;

    // Pitched standing-seam zinc roof halves rising from the brick walls toward the continuous longitudinal skylight lantern!
    for (const side of [-1, 1] as const) {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.24, lenZ + 0.2), mats.zincRoof);
      slope.position.set(bx + side * 1.98, WALL_TOP_Y + 0.85, midZ);
      slope.rotation.z = -side * 0.38;
      slope.castShadow = true;
      slope.receiveShadow = true;
      sky.add(slope);
    }
    // Luminous continuous glass skylight crown ridge + structural concrete transverse baffles diffusing direct Extremadura sun!
    addSharpBox(sky, 1.95, 0.16, lenZ - 0.6, bx, RIDGE_Y - 1.05, midZ, mats.skylightGlass, false, false);
    addBeveledBox(sky, 2.15, 0.22, lenZ, bx, RIDGE_Y - 0.18, midZ, mats.zincRoof, { radius: 0.01 });
    for (let rz = NAVE_Z_NORTH + 2.2; rz <= zS - 2.0; rz += 3.8) {
      addSharpBox(sky, 2.1, 0.85, 0.16, bx, WALL_TOP_Y + 0.9, rz, mats.exposedConcrete, false, true);
    }
    // Subtle dark steel glazing louvers lining both skylight flanks
    for (const side of [-1, 1] as const) {
      addSharpBox(sky, 0.12, 1.05, lenZ - 0.4, bx + side * 0.98, RIDGE_Y - 0.65, midZ, mats.blackSteel, false, false);
    }
  }

  // =========================================================================
  // LAYER 5: MAIN GRANITE FLOOR, CANTILEVERED BALCONIES & STEEL RAILINGS
  // =========================================================================
  const gal = layers.galleries;
  // Main Museum Ground Floor Slab (`Y = -0.36..0.0`, matte concrete soffit below for Crypt!)
  addSharpBox(gal, 59.0, 0.36, 33.0, -40.0, MAIN_Y - 0.18, -8.5, mats.graniteFloor, false, true);
  addSharpBox(gal, 58.6, 0.06, 32.0, -40.0, MAIN_Y - 0.39, -8.5, mats.exposedConcrete, false, true);

  // Iconic Level-1 (`Y = 4.6 m`) & Level-2 (`Y = 9.2 m`) Cantilevered North & South Exhibition Galleries!
  for (const levelY of [BALCONY1_Y, BALCONY2_Y] as const) {
    // North Side Gallery (`Z ∈ [-24.4, -14.3]`, tucked cleanly inside walls so ZERO z-fighting!)
    addSharpBox(gal, 58.8, 0.34, 10.0, -40.0, levelY - 0.17, -19.4, mats.graniteFloor, false, true);
    addSharpBox(gal, 58.8, 0.12, 0.18, -40.0, levelY - 0.06, -14.3, mats.exposedConcrete);
    addSharpBox(gal, 58.8, 0.06, 0.07, -40.0, levelY + 1.02, -14.36, mats.blackSteel);
    addSharpBox(gal, 58.8, 0.04, 0.05, -40.0, levelY + 0.54, -14.36, mats.blackSteel);
    for (let px = NAVE_X_MIN + 1.2; px <= NAVE_X_MAX - 1.0; px += 2.0) {
      addSharpBox(gal, 0.045, 1.02, 0.045, px, levelY + 0.51, -14.36, mats.blackSteel, false, false);
    }

    // South Side Gallery (`Z ∈ [-1.9, +6.8]`)
    addSharpBox(gal, 58.8, 0.34, 8.6, -40.0, levelY - 0.17, 2.4, mats.graniteFloor, false, true);
    addSharpBox(gal, 58.8, 0.12, 0.18, -40.0, levelY - 0.06, -1.9, mats.exposedConcrete);
    addSharpBox(gal, 58.8, 0.06, 0.07, -40.0, levelY + 1.02, -1.84, mats.blackSteel);
    addSharpBox(gal, 58.8, 0.04, 0.05, -40.0, levelY + 0.54, -1.84, mats.blackSteel);
    for (let px = NAVE_X_MIN + 1.2; px <= NAVE_X_MAX - 1.0; px += 2.0) {
      addSharpBox(gal, 0.045, 1.02, 0.045, px, levelY + 0.51, -1.84, mats.blackSteel, false, false);
    }
  }

  // Monumental Zenithal Warm Extremadura Light Pool down the Great Arched Nave & Soft Warm Crypt Illumination!
  for (const lx of [-61, -49, -37, -25, -13]) {
    const naveLight = new THREE.PointLight('#fff3dc', 18.0, 34, 1.45);
    naveLight.position.set(lx, 13.8, NAVE_AXIS_Z);
    gal.add(naveLight);
    interiorLights.push(naveLight);

    const cryptLight = new THREE.PointLight('#ffdfae', 6.5, 20, 1.65);
    cryptLight.position.set(lx, CRYPT_Y + 1.9, NAVE_AXIS_Z);
    crypt.add(cryptLight);
    interiorLights.push(cryptLight);
  }

  // =========================================================================
  // LAYER 6: NORTH-EAST ADMIN/LIBRARY WING, SUNKEN PATIO, BRIDGE & ENTRANCE PAVILION
  // =========================================================================
  const wing = layers.entranceWing;

  // 1) North-East Administration, Library & Conservation Wing (`X ∈ [-10.0, +20.0], Z ∈ [-35.0, -18.5]`) — world-mapped Roman brick!
  addBrickBox(wing, 30.2, 15.2, 16.5, 5.0, 7.6, -26.75, mats.romanBrick);
  addBeveledBox(wing, 30.6, 0.55, 17.0, 5.0, 15.4, -26.75, mats.zincRoof, { radius: 0.02 });
  // Deep vertical architectural recessed window loggias on the courtyard face (`Z = -18.5`)
  for (let wx = -5.5; wx <= 15.5; wx += 4.2) {
    addBeveledBox(wing, 1.45, 9.8, 0.65, wx, 8.2, -18.4, mats.blackSteel, { radius: 0.01 });
    addSharpBox(wing, 1.25, 9.4, 0.20, wx, 8.2, -18.55, mats.clearGlass, false, false);
  }

  // 2) Open Sunken Archaeological Courtyard (`X ∈ [-9.5, +8.5], Z ∈ [-18.5, +16.0]`) + Real Excavated Roman Ruins visible beneath the Bridge!
  addSharpBox(wing, 18.0, 0.3, 34.5, -0.5, -1.35, -1.25, mats.graniteFloor, false, true);
  // Excavated Emerita Augusta stone masonry walls, basalt road segment & fallen Roman column drums inside the sunlit courtyard!
  addBrickBox(wing, 7.2, 1.15, 0.68, -2.6, -0.62, -9.5, mats.romanBrickDark);
  addBrickBox(wing, 0.68, 0.95, 6.4, 1.0, -0.72, -6.6, mats.romanBrickDark);
  addBrickBox(wing, 6.0, 0.85, 0.68, 2.2, -0.78, 3.2, mats.romanBrickDark);
  addSharpBox(wing, 5.8, 0.16, 8.5, -3.5, -1.12, 2.5, mats.basaltRoad, false, true);
  const patioCol = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.40, 2.6, 14), mats.travertine);
  patioCol.rotation.z = Math.PI / 2;
  patioCol.rotation.y = 0.42;
  patioCol.position.set(2.4, -0.82, -1.0);
  patioCol.castShadow = true;
  wing.add(patioCol);
  // Retaining wall along South perimeter of courtyard (world-mapped brick!)
  addBrickBox(wing, 19.5, 4.2, 0.8, -0.5, 2.1, 15.8, mats.romanBrick);
  // Iconic Elevated Glazed & Concrete Connecting Bridge (`Z ∈ [-6.0, -1.2]`, `Y = 4.5 m`) crossing the patio!
  addBeveledBox(wing, 18.6, 0.55, 4.8, -0.5, BALCONY1_Y - 0.15, -3.5, mats.exposedConcrete, { radius: 0.02 });
  addBeveledBox(wing, 18.6, 0.45, 4.8, -0.5, BALCONY1_Y + 3.85, -3.5, mats.exposedConcrete, { radius: 0.02 });
  addSharpBox(wing, 18.2, 3.6, 0.10, -0.5, BALCONY1_Y + 1.85, -5.8, mats.clearGlass, false, false);
  addSharpBox(wing, 18.2, 3.6, 0.10, -0.5, BALCONY1_Y + 1.85, -1.2, mats.clearGlass, false, false);
  for (let bx = -8.5; bx <= 7.5; bx += 2.65) {
    addSharpBox(wing, 0.10, 3.6, 0.16, bx, BALCONY1_Y + 1.85, -5.8, mats.blackSteel);
    addSharpBox(wing, 0.10, 3.6, 0.16, bx, BALCONY1_Y + 1.85, -1.2, mats.blackSteel);
  }
  // Twin slim concrete bridge support piers down into the sunken courtyard
  addBeveledBox(wing, 0.65, 5.8, 3.6, -0.5, 1.5, -3.5, mats.exposedConcrete, { radius: 0.015 });

  // 3) South-East Trapezoidal Entrance Hall, Auditorium & Portal Wing (`X ∈ [+8.2, +23.2], Z ∈ [-12.0, +23.2]`)!
  // Negate Z in 2D shape so rotateX(-PI/2) maps (x, -z, depth) -> (x, +depth, +z) accurately!
  const entShape = new THREE.Shape();
  entShape.moveTo(8.2, 10.0);
  entShape.lineTo(22.6, 12.0);
  entShape.lineTo(23.2, -23.2);
  entShape.lineTo(8.2, -18.2);
  entShape.closePath();
  const entGeo = new THREE.ExtrudeGeometry(entShape, { depth: 14.8, bevelEnabled: false });
  entGeo.rotateX(-Math.PI / 2);
  // World-space Roman-brick UVs on trapezoidal entrance block
  const ePos = entGeo.attributes.position;
  const eNorm = entGeo.attributes.normal;
  const eUv = entGeo.attributes.uv;
  for (let i = 0; i < ePos.count; i++) {
    const horiz = Math.abs(eNorm.getX(i)) > Math.abs(eNorm.getZ(i)) ? ePos.getZ(i) : ePos.getX(i);
    eUv.setXY(i, horiz / 4.2, ePos.getY(i) / 2.8);
  }
  eUv.needsUpdate = true;
  const entMesh = new THREE.Mesh(entGeo, [mats.zincRoof, mats.romanBrick]);
  entMesh.castShadow = true;
  entMesh.receiveShadow = true;
  wing.add(entMesh);

  // Rhythmic Monumental East Façade Brick Buttresses facing Emerita Augusta's Roman Amphitheatre (`X ≈ +23.4`) — world-mapped brick!
  for (let bz = -8.0; bz <= 20.5; bz += 5.6) {
    addBrickBox(wing, 1.55, 14.8, 0.92, 23.5, 7.4, bz, mats.romanBrick);
  }
  // MONUMENTAL ARCHED ENTRANCE PORTAL & GRANITE STEPS on the South-East Corner facing Plaza del Museo!
  addBrickBox(wing, 8.6, 8.8, 1.4, 15.8, 4.4, 21.8, mats.romanBrickDark);
  // Deep recessed bronze & glass museum entry threshold framed by concrete lintel + semi-circular relieving arch!
  addSharpBox(wing, 5.4, 5.2, 0.65, 15.8, 2.7, 22.3, mats.blackSteel, false, false);
  addSharpBox(wing, 4.6, 4.6, 0.20, 15.8, 2.4, 22.58, mats.clearGlass, false, false);
  const portalArch = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.28, 10, 24, Math.PI), mats.exposedConcrete);
  portalArch.position.set(15.8, 5.3, 22.5);
  wing.add(portalArch);
  // Wide ceremonial Extremadura granite entry steps descending to Calle José Ramón Mélida
  for (let s = 0; s < 5; s++) {
    addBeveledBox(wing, 10.6 + s * 0.4, 0.20, 0.48, 15.8, 0.10 + (4 - s) * 0.18, 23.2 + s * 0.46, mats.graniteFloor, { radius: 0.01 });
  }
  // Subtle bronze museum signage frieze over the portal
  addBeveledBox(wing, 6.2, 0.42, 0.18, 15.8, 8.3, 22.6, mats.bronzeMetal, { radius: 0.01 });

  // =========================================================================
  // LAYER 7: CURATED ROMAN COLLECTION (IMPERIAL MARBLE STATUES, MOSAICS & EPIGRAPHY)
  // =========================================================================
  const col = layers.collection;
  // Classical Roman marble imperial & civic sculptures flanking the monumental arched nave (`Z = NAVE_AXIS_Z ± 4.1 m`)!
  for (let i = 0; i < 8; i++) {
    const sx = -61.0 + i * 6.0;
    buildRomanStatue(col, sx, MAIN_Y, NAVE_AXIS_Z - 4.15, 0, mats);
    buildRomanStatue(col, sx + 3.0, MAIN_Y, NAVE_AXIS_Z + 4.15, Math.PI, mats);
  }
  // Monumental Roman Polychrome Mosaic Panels mounted vertically against the soaring diaphragm walls!
  for (let i = 1; i <= 7; i += 2) {
    const wx = NAVE_X_MIN + i * BAY_W;
    addBeveledBox(col, 0.14, 3.6, 4.4, wx + WALL_THICK * 0.5 + 0.12, 3.4, NAVE_AXIS_Z - 16.5, mats.travertine, { radius: 0.015 });
    const mos = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.2), mats.mosaicPanel);
    mos.rotation.y = Math.PI / 2;
    mos.position.set(wx + WALL_THICK * 0.5 + 0.21, 3.4, NAVE_AXIS_Z - 16.5);
    col.add(mos);
  }
  // Classical Roman fluted marble column drum & Corinthian fragments displayed along the North gallery
  for (let i = 0; i < 5; i++) {
    const cx = -61.0 + i * 12.0;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 1.55, 16), mats.whiteMarble);
    drum.position.set(cx, MAIN_Y + 0.775, -18.5);
    drum.castShadow = true;
    col.add(drum);
  }

  return { interiorLights };
}

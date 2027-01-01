import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import { DECK_Y, FL_H, FLOORS, PAV_H, PIL_H, SLAB_D, SLAB_H, SLAB_W, TABLE_H, TOP_Y } from './pavillonSuisseConstants';

export interface PavillonSuisseMaterials {
  betonBrut: THREE.MeshStandardMaterial;
  cleanConcrete: THREE.MeshStandardMaterial;
  moellons: THREE.MeshStandardMaterial;
  northStone: THREE.MeshStandardMaterial;
  glassBrick: THREE.MeshPhysicalMaterial;
  mural: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  chrome: THREE.MeshPhysicalMaterial;
  leather: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  whitePlaster: THREE.MeshStandardMaterial;
  southGlass: THREE.MeshPhysicalMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  glowMat: THREE.MeshStandardMaterial;
}

export interface PavillonSuisseArchResult {
  loungeLights: THREE.PointLight[];
}

/** Crisp Modernist "FONDATION SUISSE · LE CORBUSIER" Entrance Plaque */
function createFondationSignMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#20242a';
  ctx.fillRect(0, 0, 768, 144);
  ctx.fillStyle = '#eae5d8';
  ctx.font = '600 50px "Helvetica Neue", "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FONDATION  SUISSE', 384, 74);
  const tex = pbr.trackTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.36, metalness: 0.50 }));
}

/** Iconic Le Corbusier / Charlotte Perriand LC2 Tubular Chrome & Black Leather Lounge Chair */
function addLC2Armchair(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  rotY: number,
  chromeMat: THREE.Material,
  leatherMat: THREE.Material,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  // External tubular chrome exoskeleton cage
  for (const sx of [-0.42, 0.42]) {
    addSharpBox(g, 0.028, 0.66, 0.028, sx, 0.36, -0.36, chromeMat);
    addSharpBox(g, 0.028, 0.66, 0.028, sx, 0.36, 0.36, chromeMat);
    addSharpBox(g, 0.028, 0.028, 0.75, sx, 0.69, 0, chromeMat);
    addSharpBox(g, 0.028, 0.028, 0.75, sx, 0.14, 0, chromeMat);
  }
  addSharpBox(g, 0.86, 0.028, 0.028, 0, 0.69, -0.36, chromeMat);
  addSharpBox(g, 0.86, 0.028, 0.028, 0, 0.14, 0.36, chromeMat);
  // Plump dark-leather loose box cushions inside the chrome cage
  addBeveledBox(g, 0.76, 0.24, 0.68, 0, 0.28, 0.02, leatherMat, { radius: 0.03 });
  addBeveledBox(g, 0.76, 0.36, 0.18, 0, 0.54, -0.24, leatherMat, { radius: 0.03 });
  addBeveledBox(g, 0.15, 0.30, 0.66, -0.33, 0.50, 0, leatherMat, { radius: 0.025 });
  addBeveledBox(g, 0.15, 0.30, 0.66, 0.33, 0.50, 0, leatherMat, { radius: 0.025 });
  parent.add(g);
}

/**
 * Builds Layers 2–7 of Le Corbusier & Pierre Jeanneret's Pavillon Suisse (Paris, 1930–1933):
 *  - 6 monumental dog-bone sculpted béton brut pilotis + cantilevered 0.85 m concrete transfer table
 *  - Curved ground-floor communal pavilion wrapped in tactile French quarry rubble masonry (*mur en moellons*)
 *  - Projecting cylindrical vertical stair drum with glowing translucent Nevada glass-brick light strips
 *  - 4-story elevated dormitory slab (49 × 9.2 m): North reconstituted-stone ashlar wall + South continuous steel *pan de verre*
 *  - Curved Le Corbusier abstract polychrome mural, chrome LC2 lounge armchairs, 45 polychrome-blind student rooms & curved rooftop solarium!
 */
export function buildPavillonSuisseArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: PavillonSuisseMaterials,
): PavillonSuisseArchResult {
  const loungeLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: 6 SCULPTURAL BONE-SHAPED BÉTON BRUT PILOTIS & TRANSFER TABLE
  // =========================================================================
  const pilGrp = layers.pilotis;
  addBeveledBox(pilGrp, SLAB_W + 4.4, 0.18, SLAB_D + 5.6, 0, 0.09, 0, mats.travertine, { radius: 0.02, cast: false });

  // Authentic Le Corbusier "dog-bone" flared sculptural béton brut pilotis profile!
  const boneShape = new THREE.Shape();
  boneShape.moveTo(-0.54, -0.78);
  boneShape.quadraticCurveTo(0, -0.94, 0.54, -0.78);
  boneShape.quadraticCurveTo(0.32, 0, 0.54, 0.78);
  boneShape.quadraticCurveTo(0, 0.94, -0.54, 0.78);
  boneShape.quadraticCurveTo(-0.32, 0, -0.54, -0.78);

  const pilGeo = new THREE.ExtrudeGeometry(boneShape, {
    depth: PIL_H,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.12,
  });
  pilGeo.rotateX(-Math.PI / 2);

  for (const px of [-14.5, 0.0, 14.5]) {
    for (const pz of [-2.25, 2.25]) {
      const pil = new THREE.Mesh(pilGeo, mats.betonBrut);
      pil.position.set(px, 0.16, pz);
      pil.castShadow = true;
      pil.receiveShadow = true;
      pilGrp.add(pil);
      // Flared concrete haunch capital merging smoothly into the transfer rib!
      addBeveledBox(pilGrp, 1.40, 0.68, 2.22, px, PIL_H - 0.14, pz, mats.betonBrut, { radius: 0.04 });
    }
    // Deep transverse béton brut beam uniting each pair of bone-shaped pilotis across the 9.2 m slab!
    addBeveledBox(pilGrp, 1.18, 0.76, SLAB_D - 0.4, px, PIL_H + 0.12, 0, mats.betonBrut, { radius: 0.025 });
  }
  // Monumental 49.0 × 9.2 × 0.85 m cantilevered béton brut transfer table!
  addBeveledBox(pilGrp, SLAB_W, TABLE_H, SLAB_D, 0, PIL_H + TABLE_H / 2, 0, mats.betonBrut, { radius: 0.025 });

  // =========================================================================
  // LAYER 3: CURVED GROUND-FLOOR RUBBLE-STONE PAVILION ("MUR EN MOELLONS")
  // =========================================================================
  const stoneGrp = layers.stonePavilion;
  const curvePts: THREE.Vector2[] = [
    new THREE.Vector2(-24.2, -4.4),
    new THREE.Vector2(-24.6, -9.8),
    new THREE.Vector2(-21.8, -13.6),
    new THREE.Vector2(-15.5, -15.0),
    new THREE.Vector2(-7.8, -13.8),
    new THREE.Vector2(-2.2, -10.8),
    new THREE.Vector2(1.2, -9.2),
    new THREE.Vector2(1.2, -4.4),
  ];
  const pavShape = new THREE.Shape(curvePts);
  const pavFloorGeo = new THREE.ExtrudeGeometry(pavShape, { depth: 0.24, bevelEnabled: false });
  pavFloorGeo.rotateX(Math.PI / 2);
  const pfPos = pavFloorGeo.attributes.position;
  const pfUv = pavFloorGeo.attributes.uv;
  for (let i = 0; i < pfPos.count; i++) pfUv.setXY(i, pfPos.getX(i) * 0.18, pfPos.getZ(i) * 0.18);
  const pavFloor = new THREE.Mesh(pavFloorGeo, mats.travertine);
  pavFloor.position.y = 0.24;
  pavFloor.receiveShadow = true;
  stoneGrp.add(pavFloor);

  const pavRoofGeo = new THREE.ExtrudeGeometry(pavShape, { depth: 0.36, bevelEnabled: false });
  pavRoofGeo.rotateX(Math.PI / 2);
  const pavRoof = new THREE.Mesh(pavRoofGeo, mats.cleanConcrete);
  pavRoof.position.y = 0.24 + PAV_H + 0.36;
  pavRoof.castShadow = true;
  pavRoof.receiveShadow = true;
  stoneGrp.add(pavRoof);

  // Curved French quarry rubble masonry ("mur en moellons") segments smoothly sweeping along the North-West curve!
  const smoothCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-24.1, 0, -4.6),
    new THREE.Vector3(-24.4, 0, -9.8),
    new THREE.Vector3(-21.5, 0, -13.5),
    new THREE.Vector3(-15.2, 0, -14.8),
    new THREE.Vector3(-7.6, 0, -13.5),
    new THREE.Vector3(-2.4, 0, -10.6),
  ]);
  const segs = 28;
  const pts = smoothCurve.getPoints(segs);
  for (let i = 0; i < segs; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const len = p0.distanceTo(p1);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const ang = Math.atan2(p1.z - p0.z, p1.x - p0.x);
    if (i >= 19 && i <= 24) {
      const lowM = new THREE.Mesh(new THREE.BoxGeometry(len + 0.08, 1.05, 0.56), mats.moellons);
      lowM.position.set(mid.x, 0.24 + 0.525, mid.z);
      lowM.rotation.y = -ang;
      lowM.castShadow = true;
      lowM.receiveShadow = true;
      stoneGrp.add(lowM);
      const topM = new THREE.Mesh(new THREE.BoxGeometry(len + 0.08, 0.72, 0.56), mats.moellons);
      topM.position.set(mid.x, 0.24 + PAV_H - 0.36, mid.z);
      topM.rotation.y = -ang;
      stoneGrp.add(topM);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(len + 0.02, PAV_H - 1.77, 0.08), mats.clearGlass);
      gl.position.set(mid.x, 0.24 + 1.05 + (PAV_H - 1.77) / 2, mid.z);
      gl.rotation.y = -ang;
      stoneGrp.add(gl);
    } else {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(len + 0.10, PAV_H, 0.58), mats.moellons);
      wall.position.set(mid.x, 0.24 + PAV_H / 2, mid.z);
      wall.rotation.y = -ang;
      wall.castShadow = true;
      wall.receiveShadow = true;
      stoneGrp.add(wall);
    }
  }
  // South-facing glazed lounge wall & entrance portal opening cleanly to the pilotis porch!
  addSharpBox(stoneGrp, 24.4, PAV_H, 0.08, -11.8, 0.24 + PAV_H / 2, -4.55, mats.clearGlass, false, false);
  for (let mx = -23.5; mx <= 0.5; mx += 3.0) {
    addSharpBox(stoneGrp, 0.10, PAV_H, 0.16, mx, 0.24 + PAV_H / 2, -4.55, mats.darkSteel);
  }
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.56), createFondationSignMat(pbr));
  plaque.position.set(-4.0, 0.24 + 3.25, -4.40);
  stoneGrp.add(plaque);

  // =========================================================================
  // LAYER 4: PROJECTING CYLINDRICAL STAIR TOWER & NEVADA GLASS-BRICK STRIPS
  // =========================================================================
  const stairGrp = layers.stairTower;
  const STAIR_X = 4.6;
  const STAIR_Z = -7.6;
  const STAIR_H = 19.8;
  addBeveledBox(stairGrp, 6.2, STAIR_H, 4.6, STAIR_X, STAIR_H / 2, -5.8, mats.cleanConcrete, { radius: 0.025 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.15, STAIR_H, 32), mats.cleanConcrete);
  drum.position.set(STAIR_X, STAIR_H / 2, STAIR_Z);
  drum.castShadow = true;
  drum.receiveShadow = true;
  stairGrp.add(drum);
  const gbArc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.22, 3.22, STAIR_H - 2.2, 22, 1, true, Math.PI * 0.72, Math.PI * 0.56),
    mats.glassBrick,
  );
  gbArc.position.set(STAIR_X, STAIR_H / 2 + 0.4, STAIR_Z);
  stairGrp.add(gbArc);
  addSharpBox(stairGrp, 0.16, STAIR_H - 2.4, 2.2, STAIR_X + 3.16, STAIR_H / 2 + 0.4, -6.0, mats.glassBrick, false, false);
  addSharpBox(stairGrp, 0.16, STAIR_H - 2.4, 2.2, STAIR_X - 3.16, STAIR_H / 2 + 0.4, -6.0, mats.glassBrick, false, false);

  // =========================================================================
  // LAYER 5: 4-STORY STEEL FRAME (49 × 9.2 m) & RECONSTITUTED-STONE NORTH WALL
  // =========================================================================
  const structGrp = layers.structure;
  for (let f = 1; f <= FLOORS; f++) {
    addSharpBox(structGrp, SLAB_W - 0.15, 0.28, SLAB_D - 0.20, 0, DECK_Y + f * FL_H, 0, mats.cleanConcrete);
  }
  addBeveledBox(structGrp, 0.48, SLAB_H + 0.4, SLAB_D, -SLAB_W / 2 + 0.24, DECK_Y + SLAB_H / 2, 0, mats.northStone, { radius: 0.015 });
  addBeveledBox(structGrp, 0.48, SLAB_H + 0.4, SLAB_D, SLAB_W / 2 - 0.24, DECK_Y + SLAB_H / 2, 0, mats.northStone, { radius: 0.015 });

  const northZ = -SLAB_D / 2 + 0.22;
  for (let f = 0; f < FLOORS; f++) {
    const fy = DECK_Y + f * FL_H;
    addSharpBox(structGrp, SLAB_W, 1.45, 0.44, 0, fy + 0.725, northZ, mats.northStone);
    addSharpBox(structGrp, SLAB_W, 0.68, 0.44, 0, fy + FL_H - 0.34, northZ, mats.northStone);
    for (const px of [-24.0, -14.5, -5.0, 4.5, 14.5, 24.0]) {
      addSharpBox(structGrp, 1.8, 0.96, 0.46, px, fy + 1.93, northZ, mats.northStone);
    }
    addSharpBox(structGrp, SLAB_W - 1.2, 0.95, 0.08, 0, fy + 1.93, northZ + 0.04, mats.southGlass, false, false);
    addSharpBox(structGrp, SLAB_W - 1.1, 0.06, 0.16, 0, fy + 1.46, northZ - 0.18, mats.darkSteel);
  }

  // =========================================================================
  // LAYER 6: SOUTH CONTINUOUS GLASS CURTAIN WALL ("PAN DE VERRE", 45 ROOMS!)
  // =========================================================================
  const cwGrp = layers.curtainWall;
  const southZ = SLAB_D / 2 - 0.08;
  addSharpBox(cwGrp, SLAB_W - 0.6, SLAB_H - 0.1, 0.08, 0, DECK_Y + SLAB_H / 2, southZ, mats.southGlass, false, false);

  const roomBays = 15;
  const bayW = (SLAB_W - 0.9) / roomBays;
  for (let i = 0; i <= roomBays; i++) {
    const mx = -(SLAB_W - 0.9) / 2 + i * bayW;
    addSharpBox(cwGrp, 0.14, SLAB_H + 0.15, 0.22, mx, DECK_Y + SLAB_H / 2, southZ + 0.06, mats.darkSteel);
    if (i < roomBays) {
      addSharpBox(cwGrp, 0.07, SLAB_H, 0.14, mx + bayW * 0.5, DECK_Y + SLAB_H / 2, southZ + 0.04, mats.darkSteel);
    }
  }
  for (let f = 0; f <= FLOORS; f++) {
    const fy = DECK_Y + f * FL_H;
    addSharpBox(cwGrp, SLAB_W - 0.2, 0.34, 0.24, 0, fy, southZ + 0.06, mats.darkSteel);
    if (f < FLOORS) {
      addSharpBox(cwGrp, SLAB_W - 0.6, 0.08, 0.14, 0, fy + 1.05, southZ + 0.05, mats.darkSteel);
      addSharpBox(cwGrp, SLAB_W - 0.6, 0.08, 0.14, 0, fy + 2.35, southZ + 0.05, mats.darkSteel);
    }
  }

  // =========================================================================
  // LAYER 7: INTERIOR — CURVED MURAL SALON, LC2 LOUNGE & ROOFTOP SOLARIUM
  // =========================================================================
  const intGrp = layers.interior;
  // Curved Le Corbusier Polychrome Mural hugging the concave NW interior salon wall!
  const muralArc = new THREE.Mesh(
    new THREE.CylinderGeometry(4.6, 4.6, 3.55, 32, 1, true, Math.PI * 0.92, Math.PI * 0.62),
    mats.mural,
  );
  muralArc.position.set(-14.6, 0.24 + 1.88, -9.2);
  intGrp.add(muralArc);

  // Authentic LC2 Tubular Chrome & Black Leather Lounge Seating + Travertine Coffee Table facing the mural!
  addBeveledBox(intGrp, 2.4, 0.09, 1.15, -13.6, 0.62, -9.2, mats.travertine, { radius: 0.015 });
  for (const [lx, lz] of [[-14.6, -9.65], [-12.6, -9.65], [-14.6, -8.75], [-12.6, -8.75]] as const) {
    addSharpBox(intGrp, 0.04, 0.38, 0.04, lx, 0.42, lz, mats.chrome);
  }
  addLC2Armchair(intGrp, -14.2, 0.24, -7.4, Math.PI, mats.chrome, mats.leather);
  addLC2Armchair(intGrp, -12.6, 0.24, -7.4, Math.PI, mats.chrome, mats.leather);
  addLC2Armchair(intGrp, -11.6, 0.24, -9.2, -Math.PI / 2, mats.chrome, mats.leather);

  // White luminous salon soffit & warm architectural point light
  addSharpBox(intGrp, 14.0, 0.10, 4.2, -13.0, 0.24 + PAV_H - 0.12, -9.2, mats.glowMat, false, false);
  const loungePl = new THREE.PointLight('#ffe5b4', 12.0, 24, 1.7);
  loungePl.position.set(-12.5, 3.4, -8.8);
  intGrp.add(loungePl);
  loungeLights.push(loungePl);

  // Student dormitory partitions & Salubra polychrome interior roller blinds behind the South pan de verre!
  const blindMats = ['#e8e0cf', '#c97e56', '#7490a3', '#d8ba78'].map((hex) =>
    pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.84 })),
  );
  for (let f = 0; f < FLOORS; f++) {
    const fy = DECK_Y + f * FL_H;
    for (let i = 1; i < roomBays; i++) {
      const px = -(SLAB_W - 0.9) / 2 + i * bayW;
      addSharpBox(intGrp, 0.14, FL_H - 0.3, SLAB_D - 2.6, px, fy + FL_H / 2, 0.6, mats.whitePlaster, false, true);
    }
    for (let i = 0; i < roomBays; i++) {
      if ((i + f * 3) % 2 === 0) continue;
      const bx = -(SLAB_W - 0.9) / 2 + (i + 0.5) * bayW;
      addSharpBox(
        intGrp,
        bayW - 0.36,
        1.05 + ((i * 7 + f) % 3) * 0.45,
        0.05,
        bx,
        fy + FL_H - 0.85,
        southZ - 0.28,
        blindMats[(i + f) % blindMats.length],
        false,
        false,
      );
    }
  }

  // Recessed Rooftop Solarium Penthouse & Sculptural Curved Concrete Windbreak Screen (Le Corbusier 5th Point!)
  addBeveledBox(intGrp, 18.0, 2.85, 5.4, -8.0, TOP_Y + 1.45, -1.2, mats.whitePlaster, { radius: 0.015 });
  addBeveledBox(intGrp, 18.8, 0.28, 6.4, -8.0, TOP_Y + 2.98, -1.0, mats.cleanConcrete, { radius: 0.015 });
  addSharpBox(intGrp, 17.6, 2.35, 0.08, -8.0, TOP_Y + 1.40, 1.55, mats.clearGlass, false, false);
  // Sculptural curved concrete rooftop windbreak on the East terrace!
  const windCurve = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.2, 2.45, 22, 1, true, -Math.PI * 0.25, Math.PI * 0.65),
    mats.whitePlaster,
  );
  windCurve.material.side = THREE.DoubleSide;
  windCurve.position.set(12.5, TOP_Y + 1.25, -0.5);
  windCurve.castShadow = true;
  intGrp.add(windCurve);

  // Crisp parapet walls & chrome handrail crowning the 49 m rooftop terrace
  addBeveledBox(intGrp, SLAB_W, 1.05, 0.26, 0, TOP_Y + 0.52, SLAB_D / 2 - 0.13, mats.cleanConcrete, { radius: 0.015 });
  addBeveledBox(intGrp, SLAB_W, 1.05, 0.26, 0, TOP_Y + 0.52, -SLAB_D / 2 + 0.13, mats.cleanConcrete, { radius: 0.015 });

  return { loungeLights };
}

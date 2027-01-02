import * as THREE from 'three';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  APEX_Y,
  BAY_PITCH,
  GALLERY_Y,
  SERVICE_W,
  SPRING_Y,
  VAULT_LEN,
  VAULT_RISE,
  VAULT_SPAN,
  WING_DX,
} from './kimbellConstants';

export interface KimbellMaterials {
  kahnConcrete: THREE.MeshStandardMaterial;
  leadCopper: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  whiteOak: THREE.MeshStandardMaterial;
  stainless: THREE.MeshStandardMaterial;
  reflectorAlum: THREE.MeshStandardMaterial;
  reflectorGlow: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  skylightAcrylic: THREE.MeshStandardMaterial;
  poolWater: THREE.MeshStandardMaterial;
  gravel: THREE.MeshStandardMaterial;
}

export interface KimbellArchResult {
  interiorLights: THREE.PointLight[];
}

/**
 * Computes exact parametric Louis Kahn / August Komendant Cycloid coordinates:
 *   span = 2*pi*a = VAULT_SPAN (6.70 m), rise = 2*a = VAULT_RISE (2.13 m)
 *   u in [0..1] => theta in [0..2*pi]
 */
function cycloidPoint(u: number): [number, number] {
  const theta = u * Math.PI * 2;
  const a = VAULT_SPAN / (Math.PI * 2);
  const z = a * (theta - Math.sin(theta)) - VAULT_SPAN / 2;
  const y = a * (1 - Math.cos(theta));
  return [z, y];
}

/**
 * Builds ONE authentic 100 ft (30.5 m) post-tensioned Cycloid Concrete Vault Shell
 * with optional 2'-6" (0.76 m) central crown skylight slit (galleries = open slit; open West porticos = solid shell!),
 * exterior lead-coated copper sheet roofing, and pale smooth architectural concrete interior!
 */
function buildCycloidVaultShell(
  lengthX: number,
  hasSlit: boolean,
  concreteMat: THREE.Material,
  copperMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const thick = 0.14; // 4–5 inch post-tensioned concrete shell thickness

  const buildArcHalf = (uStart: number, uEnd: number, steps: number) => {
    const shape = new THREE.Shape();
    for (let i = 0; i <= steps; i++) {
      const u = uStart + (i / steps) * (uEnd - uStart);
      const [z, y] = cycloidPoint(u);
      if (i === 0) shape.moveTo(z, y);
      else shape.lineTo(z, y);
    }
    for (let i = steps; i >= 0; i--) {
      const u = uStart + (i / steps) * (uEnd - uStart);
      const [z, y] = cycloidPoint(u);
      shape.lineTo(z, y + thick);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: lengthX, bevelEnabled: false });
    // Extrude along X centered at 0!
    geo.rotateY(Math.PI / 2);
    geo.translate(-lengthX / 2, 0, 0);
    const mesh = new THREE.Mesh(geo, concreteMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);

    // Thin exterior lead-coated copper weather skin riding cleanly atop the concrete cycloid!
    const roofShape = new THREE.Shape();
    for (let i = 0; i <= steps; i++) {
      const u = uStart + (i / steps) * (uEnd - uStart);
      const [z, y] = cycloidPoint(u);
      if (i === 0) roofShape.moveTo(z, y + thick + 0.01);
      else roofShape.lineTo(z, y + thick + 0.01);
    }
    for (let i = steps; i >= 0; i--) {
      const u = uStart + (i / steps) * (uEnd - uStart);
      const [z, y] = cycloidPoint(u);
      roofShape.lineTo(z, y + thick + 0.07);
    }
    roofShape.closePath();
    const rGeo = new THREE.ExtrudeGeometry(roofShape, { depth: lengthX + 0.06, bevelEnabled: false });
    rGeo.rotateY(Math.PI / 2);
    rGeo.translate(-(lengthX + 0.06) / 2, 0, 0);
    const rMesh = new THREE.Mesh(rGeo, copperMat);
    rMesh.castShadow = true;
    rMesh.receiveShadow = true;
    g.add(rMesh);
  };

  if (hasSlit) {
    // Authentic 2'-6" (0.76 m) open skylight slit down the crown of every gallery vault (silky 36-seg curve!)
    buildArcHalf(0.02, 0.455, 36);
    buildArcHalf(0.545, 0.98, 36);
  } else {
    // Continuous solid silky 56-seg cycloid shell for the 3 open West entrance porticos!
    buildArcHalf(0.02, 0.98, 56);
  }

  // Deep concrete edge tie-beams along both springing margins (carrying post-tensioning tendons!)
  for (const side of [-1, 1] as const) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(lengthX, 0.46, 0.34), concreteMat);
    beam.position.set(0, -0.14, side * (VAULT_SPAN / 2 - 0.14));
    beam.castShadow = true;
    beam.receiveShadow = true;
    g.add(beam);
  }

  return g;
}

/**
 * Builds Louis Kahn's iconic Wing-Shaped Perforated Aluminum Natural-Light Reflector
 * suspended directly beneath the crown skylight slit of every enclosed gallery vault!
 */
function buildLightReflector(lengthX: number, mats: KimbellMaterials): THREE.Group {
  const g = new THREE.Group();
  // Low, flat segmental Plexiglas skylight bubble nestled flush inside the 76 cm roof slot (recessed 1.2 m from gable ends!)
  const hoodLen = Math.max(2.0, lengthX - 2.4);
  const hoodShape = new THREE.Shape();
  hoodShape.absarc(0, 0, 0.40, 0, Math.PI, false);
  hoodShape.absarc(0, 0, 0.36, Math.PI, 0, true);
  hoodShape.closePath();
  const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, { depth: hoodLen, bevelEnabled: false });
  hoodGeo.rotateY(Math.PI / 2);
  hoodGeo.scale(1, 0.36, 1);
  hoodGeo.translate(-hoodLen / 2, VAULT_RISE + 0.14, 0);
  const hood = new THREE.Mesh(hoodGeo, mats.skylightAcrylic);
  g.add(hood);

  // Double-winged gullwing perforated aluminum reflector hanging 0.56 m below the slit
  for (const side of [-1, 1] as const) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(lengthX - 2.2, 0.04, 0.50), mats.reflectorAlum);
    wing.position.set(0, VAULT_RISE - 0.46, side * 0.25);
    wing.rotation.x = side * 0.28;
    g.add(wing);
  }
  const bounce = new THREE.Mesh(new THREE.BoxGeometry(lengthX - 2.4, 0.05, 0.30), mats.reflectorGlow);
  bounce.position.set(0, VAULT_RISE - 0.38, 0);
  g.add(bounce);

  for (let hx = -lengthX / 2 + 2.8; hx <= lengthX / 2 - 2.6; hx += 5.0) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.60, 6), mats.stainless);
    rod.position.set(hx, VAULT_RISE - 0.16, 0);
    g.add(rod);
  }
  return g;
}

/**
 * Builds Layers 2–7 of Louis I. Kahn & August Komendant's Kimbell Art Museum (1966–1972, Fort Worth, Texas):
 *  - Travertine podium, twin long West reflecting pools with spillover weirs & Central Yaupon Holly entrance grove
 *  - 16 exact post-tensioned parametric Cycloid Concrete Vaults (`6 North + 4 Center + 6 South`),
 *    supported only on 2×2 ft corner concrete piers and clad externally in lead-coated copper
 *  - Non-load-bearing Bagni di Tivoli Travertine infill walls separated by crescent-shaped clear glass lunettes
 *  - Longitudinal crown skylight slits + wing-shaped perforated aluminum "silvery light" reflectors
 *  - White-oak gallery floors, 7 ft brushed stainless service channels, 3 glass-walled interior courtyards
 *  - Curated Old Master paintings, travertine sculpture pedestals & monumental travertine/black-steel staircase
 */
export function buildKimbellArchitecture(
  layers: Record<string, THREE.Group>,
  pbr: ArchvizPhotoPbrLibrary,
  mats: KimbellMaterials,
): KimbellArchResult {
  const interiorLights: THREE.PointLight[] = [];

  // Exact 16-Vault Layout Matrix matching `kimbell_ortho_2k.webp` 1:1!
  // Rows r = 0..5 run from East (-Z = -22.10 m) to West (+Z = +22.10 m) with BAY_PITCH = 8.84 m
  const rowZ = (r: number) => -22.10 + r * BAY_PITCH;
  interface VaultCell {
    wing: -1 | 0 | 1;
    row: number;
    openPortico: boolean;
    hasCourt?: 'north' | 'south1' | 'south2';
  }
  const VAULTS: VaultCell[] = [
    // North Wing (-32.2 m): 6 parallel vaults (Row 5 = Open West Portico; Row 2 has North Courtyard!)
    { wing: -1, row: 0, openPortico: false },
    { wing: -1, row: 1, openPortico: false },
    { wing: -1, row: 2, openPortico: false, hasCourt: 'north' },
    { wing: -1, row: 3, openPortico: false },
    { wing: -1, row: 4, openPortico: false },
    { wing: -1, row: 5, openPortico: true },
    // Center Spine (0.0 m): 4 parallel vaults (recessed by 2 rows for C-shaped Entrance Court; Row 3 = Central Entry Portico!)
    { wing: 0, row: 0, openPortico: false },
    { wing: 0, row: 1, openPortico: false },
    { wing: 0, row: 2, openPortico: false },
    { wing: 0, row: 3, openPortico: true },
    // South Wing (+32.2 m): 6 parallel vaults (Row 5 = Open West Portico; Row 1 & Row 3 have intimate South Light Courts!)
    { wing: 1, row: 0, openPortico: false },
    { wing: 1, row: 1, openPortico: false, hasCourt: 'south1' },
    { wing: 1, row: 2, openPortico: false },
    { wing: 1, row: 3, openPortico: false, hasCourt: 'south2' },
    { wing: 1, row: 4, openPortico: false },
    { wing: 1, row: 5, openPortico: true },
  ];

  // =========================================================================
  // LAYER 2: TRAVERTINE PODIUM, TWIN REFLECTING POOLS & YAUPON ENTRANCE GROVE
  // =========================================================================
  const water = layers.waterGarden;
  // Main travertine podium supporting North & South Wings + recessed Center Spine (forming true C-plan!)
  addBeveledBox(water, 33.4, GALLERY_Y, 54.4, -WING_DX, GALLERY_Y / 2, 0, mats.travertine, { radius: 0.02 });
  addBeveledBox(water, 33.4, GALLERY_Y, 54.4, WING_DX, GALLERY_Y / 2, 0, mats.travertine, { radius: 0.02 });
  addBeveledBox(water, 33.4, GALLERY_Y, 37.6, 0, GALLERY_Y / 2, -8.4, mats.travertine, { radius: 0.02 });
  // Lower Central Yaupon Holly Gravel Entrance Courtyard nestled between the North & South Wings (X ∈ [-15.5, +15.5], Z ∈ [+10.5, +35])!
  addBeveledBox(water, 31.0, 0.36, 26.0, 0, 0.18, 23.2, mats.gravel, { radius: 0.02, cast: false });
  // Broad ceremonial Italian travertine steps ascending into the Central Entrance Portico (Z ≈ +9.2 m)
  for (let s = 0; s < 5; s++) {
    addBeveledBox(water, 14.5, 0.22, 0.55, 0, 0.28 + s * 0.20, 12.2 - s * 0.52, mats.travertine, { radius: 0.01 });
  }
  // TWIN LONG STEPPED TRAVERTINE REFLECTING POOLS directly in front of the North & South Open Porticos (+Z ≈ +31.8 m)!
  for (const side of [-1, 1] as const) {
    const px = side * 33.5;
    addBeveledBox(water, 38.6, 0.92, 0.55, px, 0.46, 28.4, mats.travertine, { radius: 0.015 });
    addBeveledBox(water, 38.6, 0.65, 0.55, px, 0.325, 35.0, mats.travertine, { radius: 0.015 });
    addBeveledBox(water, 0.55, 0.92, 7.2, px - 19.0, 0.46, 31.7, mats.travertine, { radius: 0.015 });
    addBeveledBox(water, 0.55, 0.92, 7.2, px + 19.0, 0.46, 31.7, mats.travertine, { radius: 0.015 });
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(37.6, 6.1), mats.poolWater);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(px, 0.78, 31.7);
    pool.receiveShadow = true;
    water.add(pool);
  }
  // Monumental Travertine Retaining Wall & Lawn Sculpture Terrace on South Flank (+X ∈ [+50, +82], visible on ortho!)
  addBeveledBox(water, 28.0, 0.65, 36.0, 65.0, 0.325, -4.0, mats.travertine, { radius: 0.02, cast: false });

  // =========================================================================
  // LAYER 3: 16 POST-TENSIONED CONCRETE CYCLOID VAULTS & 2×2 FT CORNER PIERS
  // =========================================================================
  const struct = layers.structure;
  for (const v of VAULTS) {
    const vx = v.wing * WING_DX;
    const vz = rowZ(v.row);

    // 4 crisp 2×2 ft (0.61 × 0.61 m) pale board-formed concrete columns carrying the 100 ft span cleanly at the 4 corners!
    for (const dx of [-VAULT_LEN / 2 + 0.35, VAULT_LEN / 2 - 0.35]) {
      for (const dz of [-VAULT_SPAN / 2 + 0.30, VAULT_SPAN / 2 - 0.30]) {
        addBeveledBox(struct, 0.61, SPRING_Y, 0.61, vx + dx, GALLERY_Y + SPRING_Y / 2, vz + dz, mats.kahnConcrete, { radius: 0.012 });
      }
    }

    if (v.hasCourt === 'north') {
      // North Wing Row 2 splits cleanly around the 9.5 m open glass-walled North Tree Courtyard!
      const leftShell = buildCycloidVaultShell(10.4, true, mats.kahnConcrete, mats.leadCopper);
      leftShell.position.set(vx - 10.05, GALLERY_Y + SPRING_Y, vz);
      struct.add(leftShell);
      const rightShell = buildCycloidVaultShell(10.4, true, mats.kahnConcrete, mats.leadCopper);
      rightShell.position.set(vx + 10.05, GALLERY_Y + SPRING_Y, vz);
      struct.add(rightShell);
    } else if (v.hasCourt === 'south1' || v.hasCourt === 'south2') {
      // South Wing courtyards open cleanly to the Texas sky between split vault segments!
      const leftShell = buildCycloidVaultShell(11.0, true, mats.kahnConcrete, mats.leadCopper);
      leftShell.position.set(vx - 9.75, GALLERY_Y + SPRING_Y, vz);
      struct.add(leftShell);
      const rightShell = buildCycloidVaultShell(11.0, true, mats.kahnConcrete, mats.leadCopper);
      rightShell.position.set(vx + 9.75, GALLERY_Y + SPRING_Y, vz);
      struct.add(rightShell);
    } else {
      const shell = buildCycloidVaultShell(VAULT_LEN, !v.openPortico, mats.kahnConcrete, mats.leadCopper);
      shell.position.set(vx, GALLERY_Y + SPRING_Y, vz);
      struct.add(shell);
    }
  }

  // Flat 7-foot (2.14 m) concrete & brushed-stainless mechanical service channels linking all parallel vaults!
  for (const wing of [-1, 0, 1] as const) {
    const vx = wing * WING_DX;
    const maxR = wing === 0 ? 3 : 5;
    for (let r = 0; r < maxR; r++) {
      const cz = rowZ(r) + BAY_PITCH / 2;
      addSharpBox(struct, VAULT_LEN, 0.36, SERVICE_W + 0.12, vx, GALLERY_Y + SPRING_Y - 0.18, cz, mats.kahnConcrete);
      // Iconic brushed stainless-steel mechanical diffuser soffit lining the underside of every 7-foot channel!
      addSharpBox(struct, VAULT_LEN - 0.6, 0.06, SERVICE_W - 0.25, vx, GALLERY_Y + SPRING_Y - 0.38, cz, mats.stainless, false, true);
    }
  }

  // =========================================================================
  // LAYER 4: NON-LOAD-BEARING TIVOLI TRAVERTINE WALLS & CRESCENT GLASS LUNETTES
  // =========================================================================
  const env = layers.travertineEnvelope;
  // AUTHENTIC KAHNIAN GABLE TYMPANUM:
  // Travertine rises in a flat-topped chord inside the cycloid arch up to (VAULT_RISE - 0.46 m),
  // leaving a crisp thin CRESCENT GLASS LUNETTE band + blackened-steel mullion ring tracing the shell!
  const innerTympShape = new THREE.Shape();
  for (let i = 0; i <= 28; i++) {
    const [z, y] = cycloidPoint(0.08 + (i / 28) * 0.84);
    const ty = Math.max(0, y - 0.42);
    if (i === 0) innerTympShape.moveTo(z * 0.90, 0);
    innerTympShape.lineTo(z * 0.90, ty);
  }
  innerTympShape.lineTo(VAULT_SPAN * 0.45, 0);
  innerTympShape.closePath();
  const innerTympGeo = new THREE.ExtrudeGeometry(innerTympShape, { depth: 0.36, bevelEnabled: false });
  innerTympGeo.rotateY(Math.PI / 2);
  innerTympGeo.translate(-0.18, 0, 0);
  // Normalize extruded tympanum UVs to match the lower travertine wall's exact BoxGeometry ashlar course density!
  const tUv = innerTympGeo.attributes.uv;
  const tPos = innerTympGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    tUv.setXY(i, (tPos.getZ(i) + VAULT_SPAN * 0.5) / (VAULT_SPAN - 0.92), tPos.getY(i) / SPRING_Y);
  }
  tUv.needsUpdate = true;

  // Outer clear glass crescent lunette filling the 0.42 m tectonic reveal between travertine & concrete arch!
  const lunetteShape = new THREE.Shape();
  for (let i = 0; i <= 32; i++) {
    const [z, y] = cycloidPoint(0.02 + (i / 32) * 0.96);
    if (i === 0) lunetteShape.moveTo(z, y);
    else lunetteShape.lineTo(z, y);
  }
  lunetteShape.closePath();
  const lunetteGeo = new THREE.ShapeGeometry(lunetteShape);
  lunetteGeo.rotateY(Math.PI / 2);

  // Crisp blackened-steel lunette frame tracing the cycloid curve & travertine crescent top!
  const lunFramePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 28; i++) {
    const [z, y] = cycloidPoint(0.08 + (i / 28) * 0.84);
    lunFramePts.push(new THREE.Vector3(0, Math.max(0, y - 0.42), z * 0.90));
  }
  const lunFrameGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lunFramePts), 32, 0.045, 8, false);

  for (const v of VAULTS) {
    if (v.openPortico) continue;
    const vx = v.wing * WING_DX;
    const vz = rowZ(v.row);

    if (v.wing === -1 || v.wing === 1) {
      // Place authentic Kahn travertine gable + arched tympanum + crescent glass lunette on outer ends,
      // AND on the inner courtyard-facing gable ends of Row 4 (which flank the C-shaped Yaupon Entrance Court!)
      const gableXs: number[] = [
        v.wing === -1 ? vx - VAULT_LEN / 2 + 0.22 : vx + VAULT_LEN / 2 - 0.22,
      ];
      if (v.row === 4) {
        gableXs.push(v.wing === -1 ? vx + VAULT_LEN / 2 - 0.22 : vx - VAULT_LEN / 2 + 0.22);
      }
      for (const endX of gableXs) {
        addBeveledBox(env, 0.36, SPRING_Y, VAULT_SPAN - 0.92, endX, GALLERY_Y + SPRING_Y / 2, vz, mats.travertine, { radius: 0.012 });
        const tymp = new THREE.Mesh(innerTympGeo, mats.travertine);
        tymp.position.set(endX, GALLERY_Y + SPRING_Y - 0.02, vz);
        tymp.castShadow = true;
        tymp.receiveShadow = true;
        env.add(tymp);
        addSharpBox(env, 0.08, SPRING_Y - 0.05, 0.24, endX, GALLERY_Y + SPRING_Y / 2, vz - VAULT_SPAN / 2 + 0.56, mats.clearGlass, false, false);
        addSharpBox(env, 0.08, SPRING_Y - 0.05, 0.24, endX, GALLERY_Y + SPRING_Y / 2, vz + VAULT_SPAN / 2 - 0.56, mats.clearGlass, false, false);
        const lun = new THREE.Mesh(lunetteGeo, mats.clearGlass);
        lun.position.set(endX, GALLERY_Y + SPRING_Y, vz);
        env.add(lun);
        const frame = new THREE.Mesh(lunFrameGeo, mats.darkSteel);
        frame.position.set(endX, GALLERY_Y + SPRING_Y, vz);
        env.add(frame);
        if (v.row < 5 && endX === gableXs[0]) {
          addBeveledBox(env, 0.36, SPRING_Y, SERVICE_W + 0.2, endX, GALLERY_Y + SPRING_Y / 2, vz + BAY_PITCH / 2, mats.travertine, { radius: 0.01 });
        }
      }
    }

    // East Rear Facade (-Z = -25.45) travertine walls (Row 0)
    if (v.row === 0) {
      addBeveledBox(env, VAULT_LEN - 0.4, SPRING_Y, 0.38, vx, GALLERY_Y + SPRING_Y / 2, vz - VAULT_SPAN / 2 + 0.18, mats.travertine, { radius: 0.012 });
    }
    // Glazed West Gallery Wall behind the Open West Porticos (Row 4 on North/South wings; Row 2 on Center Spine!)
    if ((v.wing !== 0 && v.row === 4) || (v.wing === 0 && v.row === 2)) {
      const gz = vz + VAULT_SPAN / 2 - 0.12;
      addSharpBox(env, VAULT_LEN - 1.2, SPRING_Y - 0.12, 0.08, vx, GALLERY_Y + SPRING_Y / 2, gz, mats.clearGlass, false, false);
      for (let mx = -VAULT_LEN / 2 + 2.5; mx <= VAULT_LEN / 2 - 2.4; mx += 4.2) {
        addSharpBox(env, 0.08, SPRING_Y - 0.1, 0.18, vx + mx, GALLERY_Y + SPRING_Y / 2, gz, mats.darkSteel);
      }
    }
  }

  // =========================================================================
  // LAYER 5: CROWN SKYLIGHT SLITS & PERFORATED ALUMINUM "SILVER LIGHT" REFLECTORS
  // =========================================================================
  const lightsGrp = layers.lightFixtures;
  for (const v of VAULTS) {
    if (v.openPortico) continue;
    const vx = v.wing * WING_DX;
    const vz = rowZ(v.row);
    if (v.hasCourt) {
      const lRef = buildLightReflector(9.6, mats);
      lRef.position.set(vx - 10.0, GALLERY_Y + SPRING_Y, vz);
      lightsGrp.add(lRef);
      const rRef = buildLightReflector(9.6, mats);
      rRef.position.set(vx + 10.0, GALLERY_Y + SPRING_Y, vz);
      lightsGrp.add(rRef);
    } else {
      const ref = buildLightReflector(VAULT_LEN - 0.4, mats);
      ref.position.set(vx, GALLERY_Y + SPRING_Y, vz);
      lightsGrp.add(ref);
    }
  }

  // =========================================================================
  // LAYER 6: WHITE-OAK GALLERIES & GLASS-WALLED INTERIOR LIGHT COURTYARDS
  // =========================================================================
  const gal = layers.galleries;
  // Quarter-sawn white-oak parquet flooring across all interior gallery bays!
  addSharpBox(gal, 30.2, 0.08, 43.2, -WING_DX, GALLERY_Y + 0.04, -4.4, mats.whiteOak, false, true);
  addSharpBox(gal, 30.2, 0.08, 43.2, WING_DX, GALLERY_Y + 0.04, -4.4, mats.whiteOak, false, true);
  addSharpBox(gal, 32.8, 0.08, 25.4, 0, GALLERY_Y + 0.04, -13.2, mats.whiteOak, false, true);

  // THREE GLASS-WALLED INTERIOR LIGHT COURTYARDS (North, South-1, South-2) — real botanical trees placed via buildBotanicalGrove!
  for (const [cx, cz, cw, cd] of [
    [-WING_DX, rowZ(2), 9.4, 6.4],
    [WING_DX, rowZ(1), 8.2, 6.4],
    [WING_DX, rowZ(3), 8.2, 6.4],
  ] as const) {
    addSharpBox(gal, cw, SPRING_Y, 0.06, cx, GALLERY_Y + SPRING_Y / 2, cz - cd / 2, mats.clearGlass, false, false);
    addSharpBox(gal, cw, SPRING_Y, 0.06, cx, GALLERY_Y + SPRING_Y / 2, cz + cd / 2, mats.clearGlass, false, false);
    addSharpBox(gal, 0.06, SPRING_Y, cd, cx - cw / 2, GALLERY_Y + SPRING_Y / 2, cz, mats.clearGlass, false, false);
    addSharpBox(gal, 0.06, SPRING_Y, cd, cx + cw / 2, GALLERY_Y + SPRING_Y / 2, cz, mats.clearGlass, false, false);
    addSharpBox(gal, cw - 0.1, 0.14, cd - 0.1, cx, GALLERY_Y + 0.07, cz, mats.gravel, false, true);
    // Low travertine courtyard fountain basin & stone bench
    addBeveledBox(gal, 2.4, 0.34, 1.8, cx, GALLERY_Y + 0.22, cz, mats.travertine, { radius: 0.015 });
    const fWater = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.4), mats.poolWater);
    fWater.rotation.x = -Math.PI / 2;
    fWater.position.set(cx, GALLERY_Y + 0.36, cz);
    gal.add(fWater);
  }

  // Calm silvery-warm gallery interior illumination
  for (const [lx, lz] of [
    [-WING_DX, rowZ(4)],
    [-WING_DX, rowZ(1)],
    [0, rowZ(1)],
    [WING_DX, rowZ(4)],
    [WING_DX, rowZ(2)],
  ] as const) {
    const pl = new THREE.PointLight('#fff4de', 14.0, 32, 1.55);
    pl.position.set(lx, GALLERY_Y + APEX_Y - 1.2, lz);
    gal.add(pl);
    interiorLights.push(pl);
  }

  // =========================================================================
  // LAYER 7: CURATED MUSEUM ARTWORK INSTALLATION, PARTITIONS & GRAND STAIR
  // =========================================================================
  const art = layers.artCollection;
  const frameGold = pbr.createPaintedSteel('#b89242', { roughness: 0.30, metalness: 0.82, cacheId: 'kb-frame-gold' });
  const canvasMatA = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#4c382c', roughness: 0.65 }));
  const canvasMatB = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#33485c', roughness: 0.65 }));
  const bronzeSculpt = pbr.createPaintedSteel('#34302c', { roughness: 0.32, metalness: 0.84, cacheId: 'kb-bronze' });

  // Freestanding travertine demountable museum exhibition walls — placed strictly ALONG flank margins so Point 03 gallery vista is 100% OPEN!
  for (const [px, pz, rotY] of [
    [-WING_DX - 3.0, rowZ(4) - 2.65, 0],
    [-WING_DX + 7.5, rowZ(4) - 2.65, 0],
    [0, rowZ(2) - 2.4, 0],
    [WING_DX - 4.0, rowZ(4) - 2.65, 0],
    [WING_DX + 5.0, rowZ(2), 0],
  ] as const) {
    const wall = new THREE.Group();
    wall.position.set(px, GALLERY_Y, pz);
    wall.rotation.y = rotY;
    addBeveledBox(wall, 5.2, 2.95, 0.24, 0, 1.475, 0, mats.travertine, { radius: 0.01 });
    addBeveledBox(wall, 1.65, 1.25, 0.08, 0, 1.68, 0.15, frameGold, { radius: 0.01 });
    addSharpBox(wall, 1.45, 1.05, 0.10, 0, 1.68, 0.16, px < 0 ? canvasMatA : canvasMatB, false, false);
    art.add(wall);
  }
  // Travertine sculpture pedestals centered gracefully in gallery vistas!
  for (const [sx, sz] of [[-WING_DX + 4.0, rowZ(4)], [0, rowZ(1)], [WING_DX, rowZ(4)]] as const) {
    addBeveledBox(art, 1.1, 1.05, 1.1, sx, GALLERY_Y + 0.525, sz, mats.travertine, { radius: 0.015 });
    const fig = new THREE.Mesh(new THREE.TorusKnotGeometry(0.32, 0.10, 32, 8), bronzeSculpt);
    fig.position.set(sx, GALLERY_Y + 1.52, sz);
    fig.castShadow = true;
    art.add(fig);
  }
  // Iconic Travertine & Blackened-Steel Kahn Grand Staircase in the Center Lobby connecting to East lower entry!
  for (let s = 0; s < 10; s++) {
    addBeveledBox(art, 2.8, 0.16, 0.34, -8.0, GALLERY_Y - 1.5 + s * 0.16, rowZ(1) - 1.5 + s * 0.34, mats.travertine, { radius: 0.008 });
  }

  return { interiorLights };
}

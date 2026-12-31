import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { addBeveledBox, addSharpBox } from '@/three/shared/archvizStreetKit';
import {
  BASEMENT_Y,
  CEIL_Y,
  GIRDER_H,
  HALF_L,
  HALF_W,
  L,
  MAIN_Y,
  MOD,
  PORTAL_XS,
  ROOF_Y,
  STAIRWELL_D,
  STAIRWELL_W,
  STAIRWELL_X,
  STAIRWELL_Z,
  TERRACE_D,
  TERRACE_W,
  TERRACE_Y,
  TERRACE_Z,
  TRANSOM_Y,
  W,
} from './crownHallConstants';

export interface CrownHallMaterials {
  steel: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  terrazzo: THREE.MeshStandardMaterial;
  brassInlay: THREE.MeshStandardMaterial;
  whiteOak: THREE.MeshStandardMaterial;
  oakReveal: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  roofBallast: THREE.MeshStandardMaterial;
  acousticCeiling: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  frostedGlass: THREE.MeshPhysicalMaterial;
  basementGlass: THREE.MeshPhysicalMaterial;
  chrome: THREE.MeshStandardMaterial;
  leather: THREE.MeshStandardMaterial;
  birchTop: THREE.MeshStandardMaterial;
  boardWhite: THREE.MeshStandardMaterial;
  troffer: THREE.MeshStandardMaterial;
  basementWall: THREE.MeshStandardMaterial;
  basementGlow: THREE.MeshStandardMaterial;
  darkVoid: THREE.MeshStandardMaterial;
}

/**
 * Custom linear-space Fresnel transparent planar reflection shader for Crown Hall's
 * mirror-polished Venetian terrazzo floor (integrates cleanly into PantheonOptics without double-tonemapping!).
 */
const TERRAZZO_REFLECTOR_SHADER = {
  name: 'HarqTerrazzoReflectorShader',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorldPos;
    void main() {
      vUv = textureMatrix * vec4( position, 1.0 );
      vec4 wp = modelMatrix * vec4( position, 1.0 );
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    varying vec4 vUv;
    varying vec3 vWorldPos;
    void main() {
      vec3 viewDir = normalize( cameraPosition - vWorldPos );
      float ndotv = clamp( abs( viewDir.y ), 0.0, 1.0 );
      // Schlick Fresnel grazing polish: subtle 10% looking straight down, glossy 30% across the Universal Space!
      float fresnel = mix( 0.30, 0.09, pow( ndotv, 0.65 ) );
      vec4 refl = texture2DProj( tDiffuse, vUv );
      // Clamp super-hot outdoor HDRI sky reflections so ceiling lights & oak cores reflect softly without burning white
      vec3 softRefl = min( refl.rgb, vec3( 1.35 ) ) * color;
      gl_FragColor = vec4( softRefl, fresnel );
    }
  `,
};

/**
 * Builds a horizontal slab with TWO REAL RECTANGULAR STAIRWELL CUTOUT HOLES
 * at (±STAIRWELL_X, STAIRWELL_Z) so the interior open staircases truly descend into the lit lower level!
 */
function buildPerforatedFloorGeo(width: number, depth: number, thickness: number, uvScale = 0.08): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hd = depth / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.closePath();

  // Note: shape will be rotated -PI/2 around X, so shape Y maps to -Z!
  // Therefore world Z = STAIRWELL_Z corresponds to shape Y = -STAIRWELL_Z!
  const holeY = -STAIRWELL_Z;
  const hsw = STAIRWELL_W / 2;
  const hsd = STAIRWELL_D / 2;
  for (const sx of [-1, 1]) {
    const hx = sx * STAIRWELL_X;
    const hole = new THREE.Path();
    hole.moveTo(hx - hsw, holeY - hsd);
    hole.lineTo(hx + hsw, holeY - hsd);
    hole.lineTo(hx + hsw, holeY + hsd);
    hole.lineTo(hx - hsw, holeY + hsd);
    hole.closePath();
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  // World-scaled planar UVs for crisp tile & terrazzo repeat
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) * uvScale, pos.getZ(i) * uvScale);
  }
  return geo;
}

/**
 * Builds Layers 2–6 of S. R. Crown Hall matched directly to real IIT photography:
 *  - Layer 2: Deeply recessed shadowed basement clerestory band + crisp grey concrete foundation plinth + lit lower gallery
 *  - Layer 3: Perforated Venetian terrazzo deck WITH REAL STAIRWELL CUTOUTS + live Fresnel planar floor reflection + pure floating Roman travertine stairs
 *  - Layer 4: 4 Monumental 120 ft welded steel plate girders with T-stiffeners + 8 exterior wide-flange H-columns
 *  - Layer 5: Suspended cool silver-grey roof deck & PURE CONTINUOUS SEAMLESS WHITE ACOUSTIC PLASTER CEILING with architectural downlights!
 *  - Layer 6: True I-section curtain wall mullions, smooth-outer/frosted-inner lower glass, sky-mirror upper glass & serrated Mies corners
 */
export function buildCrownHallArchitecture(
  layers: Record<string, THREE.Group>,
  mats: CrownHallMaterials,
): { interiorLights: THREE.PointLight[]; floorReflector: Reflector } {
  const dm = new THREE.Object3D();
  const interiorLights: THREE.PointLight[] = [];

  // =========================================================================
  // LAYER 2: BASEMENT — SHADOWED CLERESTORY BAND & ILLUMINATED LOWER GALLERY
  // =========================================================================
  const basement = layers.basement;

  // Lower workshop & gallery floor slab (terrazzo/concrete visible straight down through the two open stairwells!)
  addSharpBox(basement, L - 0.5, 0.36, W - 0.5, 0, BASEMENT_Y - 0.18, 0, mats.concrete, false, true);

  // Crisp poured grey concrete exterior foundation plinth wall up to basement sill (Y = +0.46 m)
  const wallH = 0.46 - BASEMENT_Y;
  const wallMidY = BASEMENT_Y + wallH / 2;
  const recess = 0.62; // Deep Miesian shadow overhang beneath the main floor steel fascia!
  addSharpBox(basement, L - recess * 2, wallH, 0.38, 0, wallMidY, HALF_W - recess, mats.concrete);
  addSharpBox(basement, L - recess * 2, wallH, 0.38, 0, wallMidY, -HALF_W + recess, mats.concrete);
  addSharpBox(basement, 0.38, wallH, W - recess * 2, HALF_L - recess, wallMidY, 0, mats.concrete);
  addSharpBox(basement, 0.38, wallH, W - recess * 2, -HALF_L + recess, wallMidY, 0, mats.concrete);

  // Crisp concrete perimeter foundation curb visible right above the perimeter sidewalk
  addBeveledBox(basement, L - recess * 2 + 0.16, 0.10, 0.46, 0, 0.48, HALF_W - recess, mats.concrete, { radius: 0.012 });
  addBeveledBox(basement, L - recess * 2 + 0.16, 0.10, 0.46, 0, 0.48, -HALF_W + recess, mats.concrete, { radius: 0.012 });
  addBeveledBox(basement, 0.46, 0.10, W - recess * 2 + 0.16, HALF_L - recess, 0.48, 0, mats.concrete, { radius: 0.012 });
  addBeveledBox(basement, 0.46, 0.10, W - recess * 2 + 0.16, -HALF_L + recess, 0.48, 0, mats.concrete, { radius: 0.012 });

  // Deeply shadowed recessed basement clerestory dark-tinted glazing (Y = +0.52 to +1.50 m)
  const clH = 0.98;
  const clY = 0.52 + clH / 2;
  addSharpBox(basement, L - recess * 2 - 0.1, clH, 0.04, 0, clY, HALF_W - recess - 0.04, mats.basementGlass, false, false);
  addSharpBox(basement, L - recess * 2 - 0.1, clH, 0.04, 0, clY, -HALF_W + recess + 0.04, mats.basementGlass, false, false);
  addSharpBox(basement, 0.04, clH, W - recess * 2 - 0.1, HALF_L - recess - 0.04, clY, 0, mats.basementGlass, false, false);
  addSharpBox(basement, 0.04, clH, W - recess * 2 - 0.1, -HALF_L + recess + 0.04, clY, 0, mats.basementGlass, false, false);

  // Horizontal steel basement frame rails & instanced mullions every 5 ft
  for (const hy of [0.54, 1.01, 1.49]) {
    addSharpBox(basement, L - recess * 2, 0.05, 0.14, 0, hy, HALF_W - recess, mats.steelDark);
    addSharpBox(basement, L - recess * 2, 0.05, 0.14, 0, hy, -HALF_W + recess, mats.steelDark);
    addSharpBox(basement, 0.14, 0.05, W - recess * 2, HALF_L - recess, hy, 0, mats.steelDark);
    addSharpBox(basement, 0.14, 0.05, W - recess * 2, -HALF_L + recess, hy, 0, mats.steelDark);
  }
  const bMullPos: { x: number; z: number; rotY: number }[] = [];
  for (let i = 0; i <= 44; i++) {
    const mx = -HALF_L + i * (MOD * 0.5);
    if (Math.abs(mx) > HALF_L - recess - 0.1) continue;
    bMullPos.push({ x: mx, z: HALF_W - recess, rotY: 0 });
    bMullPos.push({ x: mx, z: -HALF_W + recess, rotY: 0 });
  }
  for (let j = 1; j < 24; j++) {
    const mz = -HALF_W + j * (MOD * 0.5);
    if (Math.abs(mz) > HALF_W - recess - 0.1) continue;
    bMullPos.push({ x: HALF_L - recess, z: mz, rotY: Math.PI / 2 });
    bMullPos.push({ x: -HALF_L + recess, z: mz, rotY: Math.PI / 2 });
  }
  const bMullInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, clH + 0.04, 0.14), mats.steelDark, bMullPos.length);
  bMullInst.castShadow = true;
  bMullPos.forEach((p, idx) => {
    dm.position.set(p.x, clY, p.z);
    dm.rotation.set(0, p.rotY, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    bMullInst.setMatrixAt(idx, dm.matrix);
  });
  bMullInst.instanceMatrix.needsUpdate = true;
  basement.add(bMullInst);

  // Lower-level concrete column grid + illuminated lower exhibition gallery walls visible through the open stairwells!
  for (let ix = -27.43; ix <= 27.5; ix += 9.144) {
    for (const iz of [-12.2, -4.0, 4.0, 12.2]) {
      addBeveledBox(basement, 0.44, MAIN_Y - BASEMENT_Y - 0.25, 0.44, ix, (BASEMENT_Y + MAIN_Y) / 2 - 0.1, iz, mats.concrete, { radius: 0.02 });
    }
  }
  // Warm bright lower-level gallery corridors & glowing ceiling cove strips right beneath both open stairwells!
  for (const side of [-1, 1]) {
    const sx = side * STAIRWELL_X;
    addSharpBox(basement, 10.5, 3.1, 0.20, sx, BASEMENT_Y + 1.55, STAIRWELL_Z - 2.4, mats.basementWall, false, true);
    addSharpBox(basement, 10.5, 3.1, 0.20, sx, BASEMENT_Y + 1.55, STAIRWELL_Z + 2.4, mats.basementWall, false, true);
    addSharpBox(basement, 6.2, 0.06, 0.45, sx, MAIN_Y - 0.34, STAIRWELL_Z, mats.troffer, false, false);
  }
  // Subtle warm workshop interior light band inside perimeter
  addSharpBox(basement, L - 8.0, 0.35, W - 8.0, 0, BASEMENT_Y + 2.4, 0, mats.basementGlow, false, false);

  // =========================================================================
  // LAYER 3: PLINTH — PERFORATED MIRROR TERRAZZO DECK & FLOATING TRAVERTINE STAIRS
  // =========================================================================
  const plinth = layers.plinth;

  // Structural concrete sub-slab WITH TWO TRUE STAIRWELL CUTOUT HOLES
  const subSlabGeo = buildPerforatedFloorGeo(L - 0.10, W - 0.10, 0.28, 0.08);
  const subSlabMesh = new THREE.Mesh(subSlabGeo, mats.concrete);
  subSlabMesh.position.set(0, MAIN_Y - 0.28, 0);
  subSlabMesh.castShadow = true;
  subSlabMesh.receiveShadow = true;
  plinth.add(subSlabMesh);

  // 2K Photographic Pale Venetian Terrazzo floor WITH TWO TRUE STAIRWELL CUTOUT HOLES
  const terrazzoGeo = buildPerforatedFloorGeo(L - 0.20, W - 0.20, 0.036, 0.14);
  const terrazzoMesh = new THREE.Mesh(terrazzoGeo, mats.terrazzo);
  terrazzoMesh.position.set(0, MAIN_Y - 0.014, 0);
  terrazzoMesh.receiveShadow = true;
  plinth.add(terrazzoMesh);

  // LIVE REAL-TIME FRESNEL PLANAR MIRROR REFLECTION LAYER OVER VENETIAN TERRAZZO!
  // Reflects the golden oak cores, black mullions, Barcelona chairs, white acoustic ceiling & exterior trees!
  const reflShape = new THREE.Shape();
  const rhw = (L - 0.30) / 2;
  const rhd = (W - 0.30) / 2;
  reflShape.moveTo(-rhw, -rhd);
  reflShape.lineTo(rhw, -rhd);
  reflShape.lineTo(rhw, rhd);
  reflShape.lineTo(-rhw, rhd);
  reflShape.closePath();
  for (const sx of [-1, 1]) {
    const hx = sx * STAIRWELL_X;
    const hole = new THREE.Path();
    hole.moveTo(hx - STAIRWELL_W / 2, -STAIRWELL_Z - STAIRWELL_D / 2);
    hole.lineTo(hx + STAIRWELL_W / 2, -STAIRWELL_Z - STAIRWELL_D / 2);
    hole.lineTo(hx + STAIRWELL_W / 2, -STAIRWELL_Z + STAIRWELL_D / 2);
    hole.lineTo(hx - STAIRWELL_W / 2, -STAIRWELL_Z + STAIRWELL_D / 2);
    hole.closePath();
    reflShape.holes.push(hole);
  }
  const reflGeo = new THREE.ShapeGeometry(reflShape);
  const floorReflector = new Reflector(reflGeo, {
    clipBias: 0.004,
    textureWidth: 512,
    textureHeight: 512,
    color: 0xe6e1d6,
    multisample: 2,
    shader: TERRAZZO_REFLECTOR_SHADER,
  });
  floorReflector.rotation.x = -Math.PI / 2;
  floorReflector.position.set(0, MAIN_Y + 0.025, 0);
  floorReflector.renderOrder = 2;
  if (floorReflector.material instanceof THREE.ShaderMaterial) {
    floorReflector.material.transparent = true;
    floorReflector.material.depthWrite = false;
  }
  plinth.add(floorReflector);

  // Subtle inlaid brass 10 ft × 10 ft (3.048 m) terrazzo divider joints (skipping across the two real stairwell cutouts!)
  for (let i = 1; i < 22; i++) {
    const gx = -HALF_L + i * MOD;
    if (Math.abs(Math.abs(gx) - STAIRWELL_X) < STAIRWELL_W / 2 + 0.1) {
      // Split strip north & south of the real stairwell void
      const northLen = HALF_W - (-STAIRWELL_Z + STAIRWELL_D / 2) - 0.2;
      const southLen = HALF_W + (STAIRWELL_Z - STAIRWELL_D / 2) - 0.2;
      if (northLen > 0.3) addSharpBox(plinth, 0.014, 0.005, northLen, gx, MAIN_Y + 0.023, -HALF_W + northLen / 2 + 0.15, mats.brassInlay, false, false);
      if (southLen > 0.3) addSharpBox(plinth, 0.014, 0.005, southLen, gx, MAIN_Y + 0.023, HALF_W - southLen / 2 - 0.15, mats.brassInlay, false, false);
    } else {
      addSharpBox(plinth, 0.014, 0.005, W - 0.34, gx, MAIN_Y + 0.023, 0, mats.brassInlay, false, false);
    }
  }
  for (let j = 1; j < 12; j++) {
    const gz = -HALF_W + j * MOD;
    if (Math.abs(gz - STAIRWELL_Z) < STAIRWELL_D / 2 + 0.1) continue;
    addSharpBox(plinth, L - 0.34, 0.005, 0.014, 0, MAIN_Y + 0.023, gz, mats.brassInlay, false, false);
  }

  // Welded C15 perimeter black-steel floor fascia channel (beveled crisp architectural overhang over basement recess!)
  const fasciaY = MAIN_Y - 0.15;
  for (const side of [-1, 1]) {
    addBeveledBox(plinth, L + 0.20, 0.38, 0.10, 0, fasciaY, side * (HALF_W + 0.03), mats.steel, { radius: 0.01 });
    addSharpBox(plinth, L + 0.24, 0.045, 0.16, 0, fasciaY + 0.175, side * (HALF_W + 0.05), mats.steelDark);
    addSharpBox(plinth, L + 0.24, 0.045, 0.16, 0, fasciaY - 0.175, side * (HALF_W + 0.05), mats.steelDark);
    // Dark soffit plate closing the 0.62 m overhang cleanly under the main floor slab!
    addSharpBox(plinth, L, 0.04, recess + 0.1, 0, MAIN_Y - 0.31, side * (HALF_W - recess / 2), mats.steelDark, true, true);
  }
  for (const side of [-1, 1]) {
    addBeveledBox(plinth, 0.10, 0.38, W + 0.20, side * (HALF_L + 0.03), fasciaY, 0, mats.steel, { radius: 0.01 });
    addSharpBox(plinth, 0.16, 0.045, W + 0.24, side * (HALF_L + 0.05), fasciaY + 0.175, 0, mats.steelDark);
    addSharpBox(plinth, 0.16, 0.045, W + 0.24, side * (HALF_L + 0.05), fasciaY - 0.175, 0, mats.steelDark);
    addSharpBox(plinth, recess + 0.1, 0.04, W, side * (HALF_L - recess / 2), MAIN_Y - 0.31, 0, mats.steelDark, true, true);
  }

  // =========================================================================
  // PURE FLOATING MONOLITHIC ROMAN TRAVERTINE STAIRCASES (PHOTO-MATCHED!)
  // Thick cantilevered cream travertine slabs hovering cleanly over deeply recessed dark steel stringers — ZERO cluttered rails!
  // =========================================================================
  const buildFloatingFlight = (
    startZ: number,
    dirZ: number,
    startY: number,
    endY: number,
    steps: number,
    width: number,
  ) => {
    const stepH = (endY - startY) / steps;
    const run = 0.43;
    const totalRun = steps * run;
    const beamLen = Math.hypot(totalRun, endY - startY);
    const pitch = Math.atan2(endY - startY, totalRun);
    const beamRotX = dirZ < 0 ? pitch : -pitch;

    // Two deeply recessed matte-black steel carriage beams (set far inward so treads visibly cantilever left & right!)
    for (const sx of [-width * 0.30, width * 0.30]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, beamLen - 0.20), mats.steelDark);
      beam.position.set(sx, (startY + endY) / 2 - 0.21, startZ + dirZ * (totalRun / 2));
      beam.rotation.x = beamRotX;
      beam.castShadow = true;
      beam.receiveShadow = true;
      plinth.add(beam);
    }

    // Thick monolithic honed Roman Travertine floating treads (13.5 cm thick with crisp chamfered bullnose!)
    for (let s = 1; s <= steps; s++) {
      const ty = startY + s * stepH - 0.068;
      const tz = startZ + dirZ * ((s - 0.5) * run);
      addBeveledBox(plinth, width, 0.135, 0.46, 0, ty, tz, mats.travertine, { radius: 0.016 });
      // Subtle recessed black-steel structural saddle hidden beneath each slab
      addSharpBox(plinth, width * 0.64, 0.032, 0.24, 0, ty - 0.082, tz, mats.steelDark, true, false);
    }
  };

  // Monumental Hovering Intermediate Roman Travertine Terrace (14.4 m × 6.8 m × 0.26 m thick monolith!)
  addBeveledBox(plinth, TERRACE_W, 0.26, TERRACE_D, 0, TERRACE_Y - 0.13, TERRACE_Z, mats.travertine, { radius: 0.018 });
  // Authentic honed stone slab joint lines across the hovering travertine deck
  for (let tx = -TERRACE_W / 2 + 1.80; tx < TERRACE_W / 2 - 0.5; tx += 1.80) {
    addSharpBox(plinth, 0.010, 0.005, TERRACE_D - 0.14, tx, TERRACE_Y + 0.002, TERRACE_Z, mats.steelDark, false, false);
  }
  for (let tz = TERRACE_Z - TERRACE_D / 2 + 1.70; tz < TERRACE_Z + TERRACE_D / 2 - 0.5; tz += 1.70) {
    addSharpBox(plinth, TERRACE_W - 0.14, 0.005, 0.010, 0, TERRACE_Y + 0.002, tz, mats.steelDark, false, false);
  }
  // Thin black-steel shadow reveal trim tucked neatly underneath the overhanging travertine edge!
  addSharpBox(plinth, TERRACE_W - 0.16, 0.06, TERRACE_D - 0.16, 0, TERRACE_Y - 0.28, TERRACE_Z, mats.steelDark, true, false);
  // Deeply recessed dark structural shadow plinth underneath terrace (so the entire stone monolith hovers cleanly!)
  addSharpBox(plinth, TERRACE_W - 3.6, TERRACE_Y - 0.28, TERRACE_D - 2.6, 0, (TERRACE_Y - 0.28) / 2, TERRACE_Z, mats.darkVoid, true, true);

  // Lower flight rising North (-Z) from brushed concrete entrance plaza to hovering travertine terrace
  buildFloatingFlight(TERRACE_Z + TERRACE_D / 2 + 2.58, -1, 0.04, TERRACE_Y, 6, 8.6);
  // Upper flight rising North (-Z) from hovering travertine terrace to Crown Hall main South portal
  buildFloatingFlight(TERRACE_Z - TERRACE_D / 2, -1, TERRACE_Y, MAIN_Y, 6, 8.6);

  // South & North Entrance Travertine Threshold Slabs + recessed entrance architectural floor grille
  addBeveledBox(plinth, 9.6, 0.045, 1.55, 0, MAIN_Y + 0.018, HALF_W - 0.55, mats.travertine, { radius: 0.008, cast: false });
  addSharpBox(plinth, 3.2, 0.010, 0.95, 0, MAIN_Y + 0.042, HALF_W - 0.55, mats.steelDark, false, true);

  // North Rear Floating Travertine Staircase (towards Siegel / Wishnick / Perlstein quad)
  const northTerraceZ = -HALF_W - 4.2;
  addBeveledBox(plinth, 9.4, 0.24, 3.8, 0, TERRACE_Y - 0.12, northTerraceZ, mats.travertine, { radius: 0.016 });
  addSharpBox(plinth, 6.4, TERRACE_Y - 0.24, 2.0, 0, (TERRACE_Y - 0.24) / 2, northTerraceZ, mats.darkVoid, true, true);
  buildFloatingFlight(northTerraceZ - 1.9 - 2.58, 1, 0.04, TERRACE_Y, 6, 6.8);
  buildFloatingFlight(northTerraceZ + 1.9, 1, TERRACE_Y, MAIN_Y, 6, 6.8);

  // =========================================================================
  // LAYER 4: PORTALS — 4 MONUMENTAL WELDED PLATE GIRDERS + 8 H-COLUMNS
  // =========================================================================
  const portals = layers.portals;
  const colZ = HALF_W + 0.28; // Exterior wide-flange columns stand proudly OUTSIDE the glass skin!

  for (const px of PORTAL_XS) {
    const girderSpan = W + 1.06;
    const gBotY = ROOF_Y - 0.02;
    const gTopY = gBotY + GIRDER_H;
    const gMidY = (gBotY + gTopY) / 2;

    // Central steel web plate (recessed deep between heavy top/bottom flanges!)
    addSharpBox(portals, 0.055, GIRDER_H - 0.14, girderSpan, px, gMidY, 0, mats.steelDark);
    // Heavy beveled top & bottom welded flanges (0.52 m wide × 0.078 m thick)
    addBeveledBox(portals, 0.52, 0.078, girderSpan + 0.10, px, gTopY - 0.039, 0, mats.steel, { radius: 0.012 });
    addBeveledBox(portals, 0.52, 0.078, girderSpan + 0.10, px, gBotY + 0.039, 0, mats.steel, { radius: 0.012 });
    addBeveledBox(portals, 0.44, 0.032, girderSpan * 0.62, px, gTopY + 0.014, 0, mats.steelDark, { radius: 0.006 });

    // Paired vertical steel web stiffener ribs spaced every 10 ft (3.048 m) on BOTH faces of the web!
    for (let j = 0; j <= 12; j++) {
      const sz = -HALF_W + j * MOD;
      addBeveledBox(portals, 0.48, GIRDER_H - 0.14, 0.042, px, gMidY, sz, mats.steel, { radius: 0.006 });
    }
    for (const spz of [-6.096, 6.096]) {
      addSharpBox(portals, 0.10, GIRDER_H - 0.22, 0.46, px, gMidY, spz, mats.steel);
    }
    for (const side of [-1, 1]) {
      addBeveledBox(portals, 0.52, GIRDER_H, 0.06, px, gMidY, side * (girderSpan / 2), mats.steel, { radius: 0.01 });
    }

    // Twin Exterior Wide-Flange H-Columns (W14×142 TRUE H-SECTION PROFILE!)
    const colBot = BASEMENT_Y;
    const colTop = gBotY + 0.06;
    const colH = colTop - colBot;
    const colMidY = (colBot + colTop) / 2;
    for (const side of [-1, 1]) {
      const cz = side * colZ;
      addBeveledBox(portals, 0.44, colH, 0.052, px, colMidY, cz + side * 0.19, mats.steel, { radius: 0.008 });
      addBeveledBox(portals, 0.44, colH, 0.052, px, colMidY, cz - side * 0.19, mats.steel, { radius: 0.008 });
      addSharpBox(portals, 0.048, colH, 0.36, px, colMidY, cz, mats.steelDark);
      addBeveledBox(portals, 0.50, 0.10, 0.50, px, gBotY - 0.02, cz, mats.steel, { radius: 0.008 });
      addSharpBox(portals, 0.44, 0.05, 0.44, px, MAIN_Y - 0.14, cz, mats.steelDark);
      addBeveledBox(portals, 0.62, 0.10, 0.62, px, 0.06, cz, mats.steelDark, { radius: 0.01 });
      addBeveledBox(portals, 0.92, 0.46, 0.92, px, -0.22, cz, mats.concrete, { radius: 0.025 });
    }
  }

  for (let j = 1; j < 12; j++) {
    const pz = -HALF_W + j * MOD;
    addSharpBox(portals, L - 0.35, 0.24, 0.12, 0, ROOF_Y - 0.16, pz, mats.steelDark, true, false);
  }

  // =========================================================================
  // LAYER 5: ROOF — SUSPENDED FLAT DECK & SEAMLESS PURE-WHITE ACOUSTIC CEILING
  // =========================================================================
  const roof = layers.roof;

  addSharpBox(roof, L - 0.14, 0.24, W - 0.14, 0, ROOF_Y - 0.12, 0, mats.roofBallast, true, true);

  // Welded perimeter black-steel roof fascia (0.44 m tall)
  const fY = ROOF_Y - 0.13;
  for (const side of [-1, 1]) {
    addBeveledBox(roof, L + 0.24, 0.44, 0.11, 0, fY, side * (HALF_W + 0.04), mats.steel, { radius: 0.01 });
    addSharpBox(roof, L + 0.28, 0.045, 0.16, 0, fY + 0.215, side * (HALF_W + 0.05), mats.steelDark);
    addSharpBox(roof, L + 0.28, 0.04, 0.16, 0, fY - 0.21, side * (HALF_W + 0.05), mats.steelDark);
  }
  for (const side of [-1, 1]) {
    addBeveledBox(roof, 0.11, 0.44, W + 0.24, side * (HALF_L + 0.04), fY, 0, mats.steel, { radius: 0.01 });
    addSharpBox(roof, 0.16, 0.045, W + 0.28, side * (HALF_L + 0.05), fY + 0.215, 0, mats.steelDark);
    addSharpBox(roof, 0.16, 0.04, W + 0.28, side * (HALF_L + 0.05), fY - 0.21, 0, mats.steelDark);
  }

  // AUTHENTIC REAL CROWN HALL SEAMLESS LUMINOUS WHITE SPRAYED ACOUSTIC PLASTER CEILING!
  // ZERO fake black grid bars across the plaster — pure luminous white canopy pierced ONLY by architectural lighting!
  const ceilPlane = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.28, W - 0.28), mats.acousticCeiling);
  ceilPlane.rotation.x = Math.PI / 2;
  ceilPlane.position.set(0, CEIL_Y, 0);
  ceilPlane.receiveShadow = true;
  roof.add(ceilPlane);

  // Subtle recessed architectural air-supply linear shadow slots (hairline 3 cm slots aligned with the 4 structural portals)
  for (const px of PORTAL_XS) {
    addSharpBox(roof, 0.04, 0.015, W - 2.4, px, CEIL_Y - 0.006, 0, mats.steelDark, false, false);
  }

  // Authentic Crown Hall Ceiling Lighting Matrix:
  // Crisp rows of recessed glowing architectural square/circular luminous ceiling fixtures (110 fixtures across the 220×120 ft hall!)
  const fixtureCoords: [number, number][] = [];
  for (let ix = -9.5; ix <= 9.5; ix += 1.9) {
    for (let iz = -4.8; iz <= 4.8; iz += 1.6) {
      fixtureCoords.push([ix * MOD, iz * MOD]);
    }
  }
  const fixBezel = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.025, 16), mats.steelDark, fixtureCoords.length);
  const fixLens = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.20, 0.20, 0.028, 16), mats.troffer, fixtureCoords.length);
  fixtureCoords.forEach(([tx, tz], idx) => {
    dm.position.set(tx, CEIL_Y - 0.008, tz);
    dm.rotation.set(0, 0, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    fixBezel.setMatrixAt(idx, dm.matrix);
    dm.position.set(tx, CEIL_Y - 0.014, tz);
    dm.updateMatrix();
    fixLens.setMatrixAt(idx, dm.matrix);
  });
  fixBezel.instanceMatrix.needsUpdate = true;
  fixLens.instanceMatrix.needsUpdate = true;
  roof.add(fixBezel, fixLens);

  // Warm radiant interior studio lighting — gives Crown Hall's famous warm golden interior glow through the glass even in daylight!
  for (const [lx, lz] of [[-22, 0], [-7.5, 4.5], [7.5, -4.5], [22, 0], [0, -9.0], [0, 9.0]]) {
    const pl = new THREE.PointLight('#fff1d4', 9.2, 34, 1.55);
    pl.position.set(lx, MAIN_Y + 4.45, lz);
    roof.add(pl);
    interiorLights.push(pl);
  }

  // =========================================================================
  // LAYER 6: CURTAIN WALL — TRUE I-MULLIONS, DUAL SPECULAR GLASS & SERRATED CORNERS
  // =========================================================================
  const cw = layers.curtainwall;
  const cwH = CEIL_Y - MAIN_Y;       // 5.49 m (18 ft)
  const cwMidY = (MAIN_Y + CEIL_Y) / 2;
  const lowerH = TRANSOM_Y - MAIN_Y; // 2.44 m (8 ft frosted-inner / glossy-outer glass)
  const upperH = CEIL_Y - TRANSOM_Y; // 3.05 m (10 ft sky-mirror clear plate glass)

  for (const side of [-1, 1]) {
    const gz = side * (HALF_W - 0.03);
    const wingLen = HALF_L - MOD;
    for (const sx of [-1, 1]) {
      const wx = sx * (MOD + wingLen / 2);
      addSharpBox(cw, wingLen, lowerH, 0.028, wx, MAIN_Y + lowerH / 2, gz, mats.frostedGlass, false, false);
      addSharpBox(cw, wingLen, upperH, 0.028, wx, TRANSOM_Y + upperH / 2, gz, mats.clearGlass, false, false);
    }
    // Central 20 ft clear glazed entrance bay & paired stainless double doors
    addSharpBox(cw, 2 * MOD, upperH, 0.028, 0, TRANSOM_Y + upperH / 2, gz, mats.clearGlass, false, false);
    addSharpBox(cw, 2 * MOD, lowerH, 0.028, 0, MAIN_Y + lowerH / 2, gz, mats.clearGlass, false, false);
    for (const dx of [-MOD + 0.05, -1.52, -0.04, 0.04, 1.52, MOD - 0.05]) {
      addBeveledBox(cw, 0.075, lowerH, 0.11, dx, MAIN_Y + lowerH / 2, gz, mats.steelDark, { radius: 0.006 });
    }
    addSharpBox(cw, 3.04, 0.22, 0.10, 0, MAIN_Y + 0.11, gz, mats.steelDark);
    addSharpBox(cw, 3.04, 0.11, 0.12, 0, TRANSOM_Y - 0.055, gz, mats.steelDark);
    for (const px of [-0.18, 0.18]) {
      for (const face of [-1, 1]) {
        const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.72, 12), mats.chrome);
        hBar.position.set(px, MAIN_Y + 1.15, gz + face * 0.09);
        cw.add(hBar);
        for (const hy of [-0.30, 0.30]) {
          addSharpBox(cw, 0.028, 0.028, 0.09, px, MAIN_Y + 1.15 + hy, gz + face * 0.045, mats.chrome, false, false);
        }
      }
    }
  }
  for (const side of [-1, 1]) {
    const gx = side * (HALF_L - 0.03);
    addSharpBox(cw, 0.028, lowerH, W - 0.06, gx, MAIN_Y + lowerH / 2, 0, mats.frostedGlass, false, false);
    addSharpBox(cw, 0.028, upperH, W - 0.06, gx, TRANSOM_Y + upperH / 2, 0, mats.clearGlass, false, false);
  }

  // Protruding 8WF exterior steel I-beam mullions every 10 ft (true outer flange + recessed web + inner stop!)
  const primaryPos: { x: number; z: number; rotY: number }[] = [];
  for (let i = 1; i < 22; i++) {
    const x = -HALF_L + i * MOD;
    primaryPos.push({ x, z: HALF_W + 0.05, rotY: 0 });
    primaryPos.push({ x, z: -HALF_W - 0.05, rotY: 0 });
  }
  for (let j = 1; j < 12; j++) {
    const z = -HALF_W + j * MOD;
    primaryPos.push({ x: HALF_L + 0.05, z, rotY: Math.PI / 2 });
    primaryPos.push({ x: -HALF_L - 0.05, z, rotY: Math.PI / 2 });
  }
  const mullOuterFlange = new THREE.InstancedMesh(new THREE.BoxGeometry(0.135, cwH, 0.032), mats.steel, primaryPos.length);
  const mullWeb = new THREE.InstancedMesh(new THREE.BoxGeometry(0.032, cwH, 0.21), mats.steelDark, primaryPos.length);
  const mullInnerFlange = new THREE.InstancedMesh(new THREE.BoxGeometry(0.135, cwH, 0.032), mats.steel, primaryPos.length);
  mullOuterFlange.castShadow = true; mullOuterFlange.receiveShadow = true;
  mullWeb.castShadow = true; mullWeb.receiveShadow = true;

  primaryPos.forEach((p, idx) => {
    const fwdX = Math.sin(p.rotY);
    const fwdZ = Math.cos(p.rotY);
    const outSign = (p.rotY === 0 ? Math.sign(p.z) : Math.sign(p.x));

    dm.position.set(p.x, cwMidY, p.z);
    dm.rotation.set(0, p.rotY, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    mullWeb.setMatrixAt(idx, dm.matrix);

    dm.position.set(p.x + fwdX * outSign * 0.095, cwMidY, p.z + fwdZ * outSign * 0.095);
    dm.updateMatrix();
    mullOuterFlange.setMatrixAt(idx, dm.matrix);

    dm.position.set(p.x - fwdX * outSign * 0.095, cwMidY, p.z - fwdZ * outSign * 0.095);
    dm.updateMatrix();
    mullInnerFlange.setMatrixAt(idx, dm.matrix);
  });
  for (const inst of [mullOuterFlange, mullWeb, mullInnerFlange]) {
    inst.instanceMatrix.needsUpdate = true;
    cw.add(inst);
  }

  // Slim 5 ft intermediate glazing bar mullions
  const secPos: { x: number; z: number; rotY: number }[] = [];
  for (let i = 0; i < 22; i++) {
    const x = -HALF_L + (i + 0.5) * MOD;
    secPos.push({ x, z: HALF_W - 0.01, rotY: 0 });
    secPos.push({ x, z: -HALF_W + 0.01, rotY: 0 });
  }
  for (let j = 0; j < 12; j++) {
    const z = -HALF_W + (j + 0.5) * MOD;
    secPos.push({ x: HALF_L - 0.01, z, rotY: Math.PI / 2 });
    secPos.push({ x: -HALF_L + 0.01, z, rotY: Math.PI / 2 });
  }
  const secInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.046, cwH, 0.105), mats.steelDark, secPos.length);
  secInst.castShadow = true;
  secPos.forEach((p, idx) => {
    dm.position.set(p.x, cwMidY, p.z);
    dm.rotation.set(0, p.rotY, 0);
    dm.scale.set(1, 1, 1);
    dm.updateMatrix();
    secInst.setMatrixAt(idx, dm.matrix);
  });
  secInst.instanceMatrix.needsUpdate = true;
  cw.add(secInst);

  // Horizontal Steel Transoms (sill, operable hopper-vent rail at +0.66 m, heavy 8 ft transom, ceiling head rail)
  for (const [ty, th, td] of [
    [MAIN_Y + 0.045, 0.08, 0.16],
    [MAIN_Y + 0.66, 0.065, 0.15],
    [TRANSOM_Y, 0.145, 0.18],
    [CEIL_Y - 0.05, 0.09, 0.17],
  ] as const) {
    addBeveledBox(cw, L + 0.16, th, td, 0, ty, HALF_W, mats.steel, { radius: 0.006 });
    addBeveledBox(cw, L + 0.16, th, td, 0, ty, -HALF_W, mats.steel, { radius: 0.006 });
    addBeveledBox(cw, td, th, W + 0.16, HALF_L, ty, 0, mats.steel, { radius: 0.006 });
    addBeveledBox(cw, td, th, W + 0.16, -HALF_L, ty, 0, mats.steel, { radius: 0.006 });
  }

  // Four Iconic Mies Serrated Re-Entrant Steel Corner Assemblies
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * HALF_L;
      const cz = sz * HALF_W;
      addBeveledBox(cw, 0.22, cwH + 0.12, 0.22, cx, cwMidY, cz, mats.steelDark, { radius: 0.008 });
      addBeveledBox(cw, 0.09, cwH + 0.06, 0.36, cx + sx * 0.09, cwMidY, cz - sz * 0.06, mats.steel, { radius: 0.006 });
      addBeveledBox(cw, 0.36, cwH + 0.06, 0.09, cx - sx * 0.06, cwMidY, cz + sz * 0.09, mats.steel, { radius: 0.006 });
      addSharpBox(cw, 0.06, cwH, 0.14, cx - sx * 0.24, cwMidY, cz + sz * 0.02, mats.steelDark);
      addSharpBox(cw, 0.14, cwH, 0.06, cx + sx * 0.02, cwMidY, cz - sz * 0.24, mats.steelDark);
    }
  }

  return { interiorLights, floorReflector };
}

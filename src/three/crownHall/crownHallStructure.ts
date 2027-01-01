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
  LOWER_STAIR_W,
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
  UPPER_STAIR_W,
  W,
} from './crownHallConstants';

export interface CrownHallDoorPair {
  leftPivot: THREE.Group;
  rightPivot: THREE.Group;
}

export interface CrownHallDoorHandle {
  portal: 'south' | 'north';
  pairs: CrownHallDoorPair[];
  /** Outward swing sign (+1 for south +Z, -1 for north -Z). */
  sideSign: 1 | -1;
  progress: number;
  manualLatch: boolean;
}

export interface CrownHallArchResult {
  interiorLights: THREE.PointLight[];
  floorReflector: Reflector;
  doors: CrownHallDoorHandle[];
  doorPickables: THREE.Object3D[];
}
export interface CrownHallMaterials {
  steel: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  stainless: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  terrazzo: THREE.MeshStandardMaterial;
  brassInlay: THREE.MeshStandardMaterial;
  whiteOak: THREE.MeshStandardMaterial;
  oakReveal: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  roofBallast: THREE.MeshStandardMaterial;
  roofMembrane: THREE.MeshStandardMaterial;
  solarPanel: THREE.MeshStandardMaterial;
  venetianBlinds: THREE.MeshStandardMaterial;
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
): CrownHallArchResult {
  const dm = new THREE.Object3D();
  const interiorLights: THREE.PointLight[] = [];
  const doors: CrownHallDoorHandle[] = [];
  const doorPickables: THREE.Object3D[] = [];

  // =========================================================================
  // LAYER 2: BASEMENT — SHADOWED CLERESTORY BAND & ILLUMINATED LOWER GALLERY
  // =========================================================================
  const basement = layers.basement;

  // Lower workshop & gallery floor slab (terrazzo/concrete visible straight down through the two open stairwells!)
  addSharpBox(basement, L - 0.5, 0.36, W - 0.5, 0, BASEMENT_Y - 0.18, 0, mats.concrete, false, true);

  // Crisp poured grey concrete retaining wall below grade up to low basement sill (Y = +0.16 m)
  const wallH = 0.16 - BASEMENT_Y;
  const wallMidY = BASEMENT_Y + wallH / 2;
  const recess = 0.42; // Crisp Miesian reveal beneath the main floor steel fascia matching real Crown Hall!
  addSharpBox(basement, L - recess * 2, wallH, 0.36, 0, wallMidY, HALF_W - recess, mats.concrete);
  addSharpBox(basement, L - recess * 2, wallH, 0.36, 0, wallMidY, -HALF_W + recess, mats.concrete);
  addSharpBox(basement, 0.36, wallH, W - recess * 2, HALF_L - recess, wallMidY, 0, mats.concrete);
  addSharpBox(basement, 0.36, wallH, W - recess * 2, -HALF_L + recess, wallMidY, 0, mats.concrete);

  // Low perimeter concrete foundation sill right above campus grade
  addBeveledBox(basement, L - recess * 2 + 0.14, 0.08, 0.44, 0, 0.17, HALF_W - recess, mats.concrete, { radius: 0.01 });
  addBeveledBox(basement, L - recess * 2 + 0.14, 0.08, 0.44, 0, 0.17, -HALF_W + recess, mats.concrete, { radius: 0.01 });
  addBeveledBox(basement, 0.44, 0.08, W - recess * 2 + 0.14, HALF_L - recess, 0.17, 0, mats.concrete, { radius: 0.01 });
  addBeveledBox(basement, 0.44, 0.08, W - recess * 2 + 0.14, -HALF_L + recess, 0.17, 0, mats.concrete, { radius: 0.01 });

  // Authentic full-height translucent frosted basement clerestory ribbon (Y = +0.22 to +1.50 m, matching real photos!)
  const clH = 1.28;
  const clY = 0.22 + clH / 2;
  addSharpBox(basement, L - recess * 2 - 0.08, clH, 0.036, 0, clY, HALF_W - recess - 0.03, mats.frostedGlass, false, false);
  addSharpBox(basement, L - recess * 2 - 0.08, clH, 0.036, 0, clY, -HALF_W + recess + 0.03, mats.frostedGlass, false, false);
  addSharpBox(basement, 0.036, clH, W - recess * 2 - 0.08, HALF_L - recess - 0.03, clY, 0, mats.frostedGlass, false, false);
  addSharpBox(basement, 0.036, clH, W - recess * 2 - 0.08, -HALF_L + recess + 0.03, clY, 0, mats.frostedGlass, false, false);

  // Horizontal steel basement frame rails & instanced mullions every 5 ft
  for (const hy of [0.23, 1.49]) {
    addSharpBox(basement, L - recess * 2, 0.06, 0.14, 0, hy, HALF_W - recess, mats.steelDark);
    addSharpBox(basement, L - recess * 2, 0.06, 0.14, 0, hy, -HALF_W + recess, mats.steelDark);
    addSharpBox(basement, 0.14, 0.06, W - recess * 2, HALF_L - recess, hy, 0, mats.steelDark);
    addSharpBox(basement, 0.14, 0.06, W - recess * 2, -HALF_L + recess, hy, 0, mats.steelDark);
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

  // Real Crown Hall Detail: Continuous Recessed Perimeter Floor Convector Radiator Grilles inside the curtain wall!
  const grilleWingLen = HALF_L - MOD - 0.35;
  const grilleWingX = MOD + grilleWingLen / 2;
  for (const side of [-1, 1]) {
    addSharpBox(plinth, grilleWingLen, 0.012, 0.28, -grilleWingX, MAIN_Y + 0.022, side * (HALF_W - 0.34), mats.steelDark, false, true);
    addSharpBox(plinth, grilleWingLen, 0.012, 0.28, grilleWingX, MAIN_Y + 0.022, side * (HALF_W - 0.34), mats.steelDark, false, true);
    addSharpBox(plinth, 0.28, 0.012, W - 0.72, side * (HALF_L - 0.34), MAIN_Y + 0.022, 0, mats.steelDark, false, true);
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
  // AUTHENTIC REAL CROWN HALL WIDE HOVERING TERRACE, OPEN-RISER PALE TRAVERTINE STAIRS & ULTRA-SLIM BLACK HANDRAILS!
  // Matched directly to real IIT photography (`media_1798801451391`, `media_1798801460291`, `media_1798801470984`):
  //  - Wide 22.4 m × 6.2 m floating terrace framed in DARK CHARCOAL STEEL FASCIA (0.36 m tall) topped with pale travertine slabs!
  //  - Crisp 6.5 cm PALE SILVER-CREAM TRAVERTINE open-riser treads over dark shadowed steel stringers (zebra tread contrast!)
  //  - Ultra-slender matte-black minimalist steel handrails (22 mm square posts + fine horizontal rails) along stair flanks & terrace wings!
  // =========================================================================
  const buildMinimalHandrailRun = (
    p0: THREE.Vector3,
    p1: THREE.Vector3,
    railHeight = 0.96,
    postCount = 4,
  ) => {
    const dir = p1.clone().sub(p0);
    const len = dir.length();
    if (len < 0.1) return;
    const upVec = new THREE.Vector3(0, 1, 0);
    // Vertical slim steel posts
    for (let i = 0; i <= postCount; i++) {
      const t = i / postCount;
      const px = THREE.MathUtils.lerp(p0.x, p1.x, t);
      const py = THREE.MathUtils.lerp(p0.y, p1.y, t);
      const pz = THREE.MathUtils.lerp(p0.z, p1.z, t);
      addSharpBox(plinth, 0.024, railHeight, 0.024, px, py + railHeight / 2, pz, mats.steelDark, true, false);
    }
    // Top flat handrail bar + 3 ultra-fine horizontal mid-bars
    for (const [frac, thick] of [[1.0, 0.028], [0.72, 0.012], [0.46, 0.012], [0.22, 0.012]] as const) {
      const a = p0.clone().add(new THREE.Vector3(0, railHeight * frac, 0));
      const b = p1.clone().add(new THREE.Vector3(0, railHeight * frac, 0));
      const seg = b.clone().sub(a);
      const segLen = seg.length();
      const bar = new THREE.Mesh(new THREE.BoxGeometry(thick, thick, segLen), mats.steelDark);
      bar.position.copy(a).add(b).multiplyScalar(0.5);
      bar.lookAt(b);
      bar.castShadow = false;
      plinth.add(bar);
    }
    void upVec;
  };

  const buildFloatingFlight = (
    startZ: number,
    dirZ: number,
    startY: number,
    endY: number,
    steps: number,
    width: number,
    withRails = true,
  ) => {
    const stepH = (endY - startY) / steps;
    const run = 0.43;
    const totalRun = steps * run;
    const beamLen = Math.hypot(totalRun, endY - startY);
    const pitch = Math.atan2(endY - startY, totalRun);
    const beamRotX = dirZ < 0 ? pitch : -pitch;

    // Three recessed matte-black steel carriage beams (deep dark shadow cavity under pale treads!)
    for (const sx of [-width * 0.34, 0, width * 0.34]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, beamLen - 0.16), mats.steelDark);
      beam.position.set(sx, (startY + endY) / 2 - 0.19, startZ + dirZ * (totalRun / 2));
      beam.rotation.x = beamRotX;
      beam.castShadow = true;
      beam.receiveShadow = true;
      plinth.add(beam);
    }

    // Crisp bright pale silver-cream Roman Travertine treads (7.2 cm crisp slab) + recessed dark shadow riser bar!
    for (let s = 1; s <= steps; s++) {
      const ty = startY + s * stepH - 0.036;
      const tz = startZ + dirZ * ((s - 0.5) * run);
      addBeveledBox(plinth, width, 0.072, 0.45, 0, ty, tz, mats.travertine, { radius: 0.008 });
      // Deep dark shadowed under-tread riser fascia giving Crown Hall's signature crisp horizontal light/dark step rhythm!
      addSharpBox(plinth, width - 0.08, stepH - 0.075, 0.34, 0, ty - stepH * 0.5, tz + dirZ * 0.04, mats.darkVoid, true, false);
    }

    if (withRails) {
      for (const sx of [-width / 2 + 0.14, width / 2 - 0.14]) {
        buildMinimalHandrailRun(
          new THREE.Vector3(sx, startY + 0.04, startZ),
          new THREE.Vector3(sx, endY + 0.02, startZ + dirZ * totalRun),
          0.94,
          3,
        );
      }
      // Subtle single center handrail on wide South stair flights (seen in `media_1798801451391` & `media_1798801470984`!)
      if (width >= 9.0) {
        buildMinimalHandrailRun(
          new THREE.Vector3(0, startY + 0.04, startZ),
          new THREE.Vector3(0, endY + 0.02, startZ + dirZ * totalRun),
          0.94,
          3,
        );
      }
    }
  };

  // Monumental Wide Hovering Intermediate Terrace (22.4 m × 6.2 m!)
  // Pale cool Roman travertine stone paving deck sitting flush inside a crisp 38 cm DARK CHARCOAL STEEL PERIMETER FASCIA!
  addBeveledBox(plinth, TERRACE_W - 0.16, 0.08, TERRACE_D - 0.16, 0, TERRACE_Y - 0.04, TERRACE_Z, mats.travertine, { radius: 0.01 });
  // Crisp dark charcoal-black welded steel C-channel perimeter fascia wrapping all 4 edges of the hovering terrace!
  addBeveledBox(plinth, TERRACE_W, 0.38, 0.10, 0, TERRACE_Y - 0.19, TERRACE_Z + TERRACE_D / 2 - 0.04, mats.steelDark, { radius: 0.008 });
  addBeveledBox(plinth, TERRACE_W, 0.38, 0.10, 0, TERRACE_Y - 0.19, TERRACE_Z - TERRACE_D / 2 + 0.04, mats.steelDark, { radius: 0.008 });
  addBeveledBox(plinth, 0.10, 0.38, TERRACE_D, -TERRACE_W / 2 + 0.04, TERRACE_Y - 0.19, TERRACE_Z, mats.steelDark, { radius: 0.008 });
  addBeveledBox(plinth, 0.10, 0.38, TERRACE_D, TERRACE_W / 2 - 0.04, TERRACE_Y - 0.19, TERRACE_Z, mats.steelDark, { radius: 0.008 });
  // Authentic honed stone slab joint lines across the wide hovering travertine deck
  for (let tx = -TERRACE_W / 2 + 1.86; tx < TERRACE_W / 2 - 0.4; tx += 1.86) {
    addSharpBox(plinth, 0.010, 0.005, TERRACE_D - 0.22, tx, TERRACE_Y + 0.002, TERRACE_Z, mats.steelDark, false, false);
  }
  for (let tz = TERRACE_Z - TERRACE_D / 2 + 1.55; tz < TERRACE_Z + TERRACE_D / 2 - 0.4; tz += 1.55) {
    addSharpBox(plinth, TERRACE_W - 0.22, 0.005, 0.010, 0, TERRACE_Y + 0.002, tz, mats.steelDark, false, false);
  }
  // Deeply recessed dark structural shadow plinth underneath terrace (so the entire 22.4 m deck visibly cantilevers & floats!)
  addSharpBox(plinth, TERRACE_W - 4.4, TERRACE_Y - 0.36, TERRACE_D - 2.4, 0, (TERRACE_Y - 0.36) / 2, TERRACE_Z, mats.darkVoid, true, true);

  // Ultra-slim black perimeter guardrails along the outer left & right wings of the wide hovering terrace (matching real photos!)
  const tFrontZ = TERRACE_Z + TERRACE_D / 2 - 0.14;
  const tBackZ = TERRACE_Z - TERRACE_D / 2 + 0.14;
  for (const sx of [-1, 1]) {
    const outerX = sx * (TERRACE_W / 2 - 0.14);
    const lowStairX = sx * (LOWER_STAIR_W / 2 - 0.14);
    const upStairX = sx * (UPPER_STAIR_W / 2 - 0.14);
    // Outer side edge rail (front -> back)
    buildMinimalHandrailRun(new THREE.Vector3(outerX, TERRACE_Y, tFrontZ), new THREE.Vector3(outerX, TERRACE_Y, tBackZ), 0.96, 3);
    // South front wing rail (outer edge -> lower stair rail)
    buildMinimalHandrailRun(new THREE.Vector3(outerX, TERRACE_Y, tFrontZ), new THREE.Vector3(lowStairX, TERRACE_Y, tFrontZ), 0.96, 3);
    // North back wing rail (outer edge -> upper stair rail)
    buildMinimalHandrailRun(new THREE.Vector3(outerX, TERRACE_Y, tBackZ), new THREE.Vector3(upStairX, TERRACE_Y, tBackZ), 0.96, 3);
  }

  // Lower flight rising North (-Z) from brushed concrete promenade to hovering terrace (12.2 m wide!)
  buildFloatingFlight(TERRACE_Z + TERRACE_D / 2 + 2.58, -1, 0.04, TERRACE_Y, 6, LOWER_STAIR_W, true);
  // Upper flight rising North (-Z) from hovering terrace to Crown Hall main South twin stainless portals (9.4 m wide!)
  buildFloatingFlight(TERRACE_Z - TERRACE_D / 2, -1, TERRACE_Y, MAIN_Y, 6, UPPER_STAIR_W, true);

  // South & North Entrance Travertine Threshold Slabs + twin recessed entrance floor grilles
  addBeveledBox(plinth, 10.4, 0.045, 1.55, 0, MAIN_Y + 0.018, HALF_W - 0.55, mats.travertine, { radius: 0.008, cast: false });
  addSharpBox(plinth, 2.6, 0.010, 0.92, -MOD * 0.5, MAIN_Y + 0.042, HALF_W - 0.55, mats.steelDark, false, true);
  addSharpBox(plinth, 2.6, 0.010, 0.92, MOD * 0.5, MAIN_Y + 0.042, HALF_W - 0.55, mats.steelDark, false, true);

  // North Rear Floating Travertine Staircase (towards Siegel / Wishnick / Perlstein quad)
  const northTerraceZ = -HALF_W - 4.2;
  addBeveledBox(plinth, 11.4, 0.08, 3.8, 0, TERRACE_Y - 0.04, northTerraceZ, mats.travertine, { radius: 0.01 });
  addBeveledBox(plinth, 11.5, 0.34, 3.9, 0, TERRACE_Y - 0.21, northTerraceZ, mats.steelDark, { radius: 0.008 });
  addSharpBox(plinth, 7.6, TERRACE_Y - 0.34, 2.0, 0, (TERRACE_Y - 0.34) / 2, northTerraceZ, mats.darkVoid, true, true);
  buildFloatingFlight(northTerraceZ - 1.9 - 2.58, 1, 0.04, TERRACE_Y, 6, 7.4, true);
  buildFloatingFlight(northTerraceZ + 1.9, 1, TERRACE_Y, MAIN_Y, 6, 7.4, true);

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
  // LAYER 5: ROOF — PALE WEATHERED MEMBRANE, CENTRAL SKYLIGHT MONITOR, REAL IIT SOLAR ARRAYS & SEAMLESS WHITE CEILING!
  // Matched directly to real Google Earth Aerial (`media_1798801373427_34785c7b.jpg`)!
  // =========================================================================
  const roof = layers.roof;

  addSharpBox(roof, L - 0.14, 0.24, W - 0.14, 0, ROOF_Y - 0.12, 0, mats.roofMembrane, true, true);

  // Authentic Central Raised Skylight / Mechanical Monitor Penthouse centered between the two middle plate girders!
  addBeveledBox(roof, 13.4, 1.32, 10.6, 0, ROOF_Y + 0.66, -1.2, mats.concrete, { radius: 0.03 });
  addBeveledBox(roof, 13.7, 0.14, 10.9, 0, ROOF_Y + 1.34, -1.2, mats.roofMembrane, { radius: 0.02 });
  addSharpBox(roof, 13.5, 0.22, 10.7, 0, ROOF_Y + 1.05, -1.2, mats.steelDark, true, true);

  // Real IIT Rooftop Photovoltaic Solar Panel Arrays (West bay, Center-South bay & East bay — visible on Google Earth!)
  const solarRows: { x: number; w: number; zs: number[] }[] = [
    { x: -18.3, w: 12.6, zs: [-12.6, -9.2, -5.8, -2.4, 1.0, 4.4, 7.8, 11.2] },
    { x: 0.0, w: 12.4, zs: [7.6, 10.6, 13.6] },
    { x: 18.3, w: 12.6, zs: [-12.6, -9.2, -5.8, -2.4, 1.0, 4.4, 7.8, 11.2] },
  ];
  for (const bay of solarRows) {
    for (const sz of bay.zs) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(bay.w, 0.06, 1.85), mats.solarPanel);
      panel.position.set(bay.x, ROOF_Y + 0.36, sz);
      panel.rotation.x = 0.22; // tilted South (+Z) toward Chicago winter/summer sun!
      panel.castShadow = true;
      panel.receiveShadow = true;
      roof.add(panel);
      // Aluminum support legs
      for (const lx of [-bay.w * 0.38, 0, bay.w * 0.38]) {
        addSharpBox(roof, 0.08, 0.44, 0.08, bay.x + lx, ROOF_Y + 0.20, sz - 0.55, mats.stainless, false, false);
      }
    }
  }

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
  // LAYER 6: CURTAIN WALL — TRUE 6-BAY CLEAR CENTER, TWIN BRUSHED-STAINLESS DOUBLE DOORS & WHITE VENETIAN BLINDS!
  // Matched directly to real Crown Hall photographs (`media_1798801440739`, `1451391`, `1460291`, `1470984`):
  //  - Central 6 bays ([-9.144..+9.144], between middle portals): CRYSTAL CLEAR LOWER & UPPER PLATE GLASS!
  //  - Central 2 bays ([-3.048..0] & [0..+3.048]): TWO SEPARATE PAIRS OF BRUSHED STAINLESS-STEEL DOUBLE DOORS straddling central I-mullion!
  //  - Outer wings (|x| > 9.144 on South/North, plus East/West): SANDBLASTED LOWER GLASS + WHITE HORIZONTAL VENETIAN BLINDS behind upper glass!
  // =========================================================================
  const cw = layers.curtainwall;
  const cwH = CEIL_Y - MAIN_Y;       // 5.49 m (18 ft)
  const cwMidY = (MAIN_Y + CEIL_Y) / 2;
  const lowerH = TRANSOM_Y - MAIN_Y; // 2.44 m (8 ft)
  const upperH = CEIL_Y - TRANSOM_Y; // 3.05 m (10 ft)
  const centerSpanHalf = 3 * MOD;    // 9.144 m (exact middle portal X!)

  for (const side of [-1, 1]) {
    const gz = side * (HALF_W - 0.03);
    const outerWingLen = HALF_L - centerSpanHalf; // 24.384 m (8 outer bays each side)
    const sideClearLen = centerSpanHalf - MOD;    // 6.096 m (2 clear lower flank bays each side of the twin door bays!)

    for (const sx of [-1, 1]) {
      // 1) Outer wings (|x| > 9.144): sandblasted lower glass + clear upper glass backed by crisp white Venetian blinds!
      const outerX = sx * (centerSpanHalf + outerWingLen / 2);
      addSharpBox(cw, outerWingLen, lowerH, 0.028, outerX, MAIN_Y + lowerH / 2, gz, mats.frostedGlass, false, false);
      addSharpBox(cw, outerWingLen, upperH, 0.028, outerX, TRANSOM_Y + upperH / 2, gz, mats.clearGlass, false, false);
      // White horizontal Venetian blinds mounted cleanly 14 cm INSIDE the outer upper clear plate glass!
      addSharpBox(cw, outerWingLen - 0.16, upperH - 0.10, 0.024, outerX, TRANSOM_Y + upperH / 2, gz - side * 0.14, mats.venetianBlinds, false, true);

      // 2) Inner clear flanking bays ([-9.144..-3.048] & [+3.048..+9.144]): CRYSTAL CLEAR LOWER + UPPER GLASS (zero frosting!)
      const innerClearX = sx * (MOD + sideClearLen / 2);
      addSharpBox(cw, sideClearLen, lowerH, 0.028, innerClearX, MAIN_Y + lowerH / 2, gz, mats.clearGlass, false, false);
    }

    // Central 6-bay upper sky-mirror clear plate glass spanning straight between the middle portals ([-9.144..+9.144])
    addSharpBox(cw, centerSpanHalf * 2, upperH, 0.028, 0, TRANSOM_Y + upperH / 2, gz, mats.clearGlass, false, false);

    // TWO REAL BRUSHED-STAINLESS DOUBLE-DOOR PORTALS occupying bay [-3.048..0] AND bay [0..+3.048]!
    const portalName: 'south' | 'north' = side > 0 ? 'south' : 'north';
    const portalPairs: CrownHallDoorPair[] = [];

    for (const baySign of [-1, 1] as const) {
      const bayCenterX = baySign * (MOD * 0.5); // ±1.524 m
      const frameW = MOD - 0.18;                // 2.868 m brushed stainless frame nested inside the 10-ft bay!
      const frameH = lowerH - 0.06;
      const leafW = (frameW - 0.14) / 2;        // 1.364 m per stainless glass leaf
      const leafH = frameH - 0.09;

      // Brushed stainless-steel outer perimeter door portal casing (jambs + header) matching `media_1798801451391`!
      addBeveledBox(cw, 0.072, frameH, 0.115, bayCenterX - frameW / 2 + 0.036, MAIN_Y + frameH / 2, gz, mats.stainless, { radius: 0.005 });
      addBeveledBox(cw, 0.072, frameH, 0.115, bayCenterX + frameW / 2 - 0.036, MAIN_Y + frameH / 2, gz, mats.stainless, { radius: 0.005 });
      addBeveledBox(cw, frameW, 0.088, 0.125, bayCenterX, MAIN_Y + frameH - 0.044, gz, mats.stainless, { radius: 0.005 });

      const buildStainlessLeaf = (hingeSign: -1 | 1): THREE.Group => {
        const pivot = new THREE.Group();
        pivot.position.set(bayCenterX + hingeSign * (frameW / 2 - 0.07), MAIN_Y + 0.02, gz);
        const cx = -hingeSign * (leafW / 2);
        // Brushed stainless-steel door stiles, top rail, bottom kickplate & mid-height push bar!
        addBeveledBox(pivot, 0.078, leafH, 0.056, -hingeSign * 0.039, leafH / 2, 0, mats.stainless, { radius: 0.004 });
        addBeveledBox(pivot, 0.078, leafH, 0.056, -hingeSign * (leafW - 0.039), leafH / 2, 0, mats.stainless, { radius: 0.004 });
        addSharpBox(pivot, leafW, 0.095, 0.056, cx, leafH - 0.048, 0, mats.stainless);
        addSharpBox(pivot, leafW, 0.23, 0.058, cx, 0.115, 0, mats.stainless);
        // Crystal clear glass pane inside stainless door leaf
        addSharpBox(pivot, leafW - 0.14, leafH - 0.30, 0.022, cx, 0.23 + (leafH - 0.30) / 2, 0, mats.clearGlass, false, false);
        // Overhead stainless door closer arm
        addSharpBox(pivot, 0.34, 0.042, 0.048, -hingeSign * 0.26, leafH - 0.10, -side * 0.042, mats.stainless, false, false);
        // Signature horizontal + vertical brushed-stainless pull/push bars on BOTH faces (matching `media_1798801451391`)!
        const handleX = -hingeSign * (leafW - 0.17);
        for (const face of [-1, 1]) {
          addSharpBox(pivot, leafW * 0.72, 0.032, 0.024, cx, 1.05, face * 0.064, mats.stainless, false, false);
          const vBar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 10), mats.chrome);
          vBar.position.set(handleX, 1.12, face * 0.078);
          pivot.add(vBar);
          for (const hy of [-0.24, 0.24]) {
            addSharpBox(pivot, 0.024, 0.024, 0.078, handleX, 1.12 + hy, face * 0.039, mats.stainless, false, false);
          }
        }
        pivot.traverse((obj) => { obj.userData.crownDoorPortal = portalName; });
        cw.add(pivot);
        doorPickables.push(pivot);
        return pivot;
      };

      portalPairs.push({
        leftPivot: buildStainlessLeaf(-1),
        rightPivot: buildStainlessLeaf(1),
      });
    }

    doors.push({
      portal: portalName,
      pairs: portalPairs,
      sideSign: side > 0 ? 1 : -1,
      progress: 0,
      manualLatch: false,
    });

    // Subtle real architectural detail: tilted-open lower operable hopper ventilation sashes on outer bays
    for (const bayIdx of [-8, -5, 5, 8]) {
      const bx = bayIdx * MOD + MOD * 0.5;
      const vent = new THREE.Group();
      vent.position.set(bx, MAIN_Y + 0.64, gz);
      vent.rotation.x = side * 0.20;
      addSharpBox(vent, MOD - 0.18, 0.54, 0.032, 0, -0.27, 0, mats.frostedGlass, false, false);
      addSharpBox(vent, MOD - 0.14, 0.035, 0.055, 0, -0.54, 0, mats.steelDark);
      cw.add(vent);
    }
  }
  for (const side of [-1, 1]) {
    const gx = side * (HALF_L - 0.03);
    addSharpBox(cw, 0.028, lowerH, W - 0.06, gx, MAIN_Y + lowerH / 2, 0, mats.frostedGlass, false, false);
    addSharpBox(cw, 0.028, upperH, W - 0.06, gx, TRANSOM_Y + upperH / 2, 0, mats.clearGlass, false, false);
    // Crisp white Venetian blinds inside East & West upper glazing bays
    addSharpBox(cw, 0.024, upperH - 0.10, W - 0.40, gx - side * 0.14, TRANSOM_Y + upperH / 2, 0, mats.venetianBlinds, false, true);
  }

  // Protruding 8WF exterior steel I-beam mullions every 10 ft — INCLUDING the true full-height central I-mullion at x = 0 separating the two stainless double-door portals!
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

  // Slim 5 ft intermediate glazing bar mullions (SKIP across the two central stainless double-door bays [-3.048..+3.048]!)
  const secPos: { x: number; z: number; rotY: number }[] = [];
  for (let i = 0; i < 22; i++) {
    const x = -HALF_L + (i + 0.5) * MOD;
    if (Math.abs(x) < MOD) continue; // keep both stainless double-door bays unobstructed!
    secPos.push({ x, z: HALF_W - 0.01, rotY: 0 });
    secPos.push({ x, z: -HALF_W + 0.01, rotY: 0 });
  }
  // Upper-only slim 5 ft mullions above the twin stainless double-door bays (TRANSOM_Y -> CEIL_Y)
  for (const side of [-1, 1]) {
    for (const sx of [-MOD * 0.5, MOD * 0.5]) {
      addSharpBox(cw, 0.046, upperH, 0.105, sx, TRANSOM_Y + upperH / 2, side * (HALF_W - 0.01), mats.steelDark);
    }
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

  // Horizontal Steel Transoms (sill, operable hopper-vent rail at +0.66 m ONLY on outer wings, heavy 8 ft transom, ceiling head rail)
  // Split lower sill & +0.66 m rail cleanly around BOTH stainless double-door bays ([-MOD..+MOD])!
  const sideWingLen = HALF_L - MOD + 0.08;
  const sideWingX = MOD + sideWingLen / 2 - 0.04;
  for (const [ty, th, td] of [
    [MAIN_Y + 0.045, 0.08, 0.16],
    [MAIN_Y + 0.66, 0.065, 0.15],
    [TRANSOM_Y, 0.145, 0.18],
    [CEIL_Y - 0.05, 0.09, 0.17],
  ] as const) {
    const isDoorCut = ty < TRANSOM_Y - 0.1;
    if (isDoorCut) {
      // Hopper vent rail (+0.66 m) sits on the outer frosted wings (|x| > 9.144) while sill runs up to ±MOD!
      const cutHalf = ty > MAIN_Y + 0.3 ? centerSpanHalf : MOD;
      const cutWingLen = HALF_L - cutHalf + 0.08;
      const cutWingX = cutHalf + cutWingLen / 2 - 0.04;
      for (const sz of [-HALF_W, HALF_W]) {
        addBeveledBox(cw, cutWingLen, th, td, -cutWingX, ty, sz, mats.steel, { radius: 0.006 });
        addBeveledBox(cw, cutWingLen, th, td, cutWingX, ty, sz, mats.steel, { radius: 0.006 });
      }
    } else {
      addBeveledBox(cw, L + 0.16, th, td, 0, ty, HALF_W, mats.steel, { radius: 0.006 });
      addBeveledBox(cw, L + 0.16, th, td, 0, ty, -HALF_W, mats.steel, { radius: 0.006 });
    }
    addBeveledBox(cw, td, th, W + 0.16, HALF_L, ty, 0, mats.steel, { radius: 0.006 });
    addBeveledBox(cw, td, th, W + 0.16, -HALF_L, ty, 0, mats.steel, { radius: 0.006 });
  }
  void sideWingLen;
  void sideWingX;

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

  return { interiorLights, floorReflector, doors, doorPickables };
}

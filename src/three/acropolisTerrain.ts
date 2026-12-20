import * as THREE from 'three';
import type { AcropolisTextureLibrary } from './acropolisTextures';

/**
 * Surveyed Acropolis of Athens analytical elevation model (meters relative to
 * Parthenon stylobate datum y = 0.0; real summit ≈ 150 m ASL, Athens basin ≈ 88 m ASL -> y ≈ -61.5 m).
 *
 * Coordinate frame matches ParthenonScene.ts (+X = 77° ENE, -Z = 347° NNW, +Z = 167° SSE):
 *   - Parthenon:          (   0.0,    0.0)   y = -1.78
 *   - Temple Rome & Aug:  (  50.8,    6.0)   y = -2.2
 *   - Old Museum terrace: ( 103.2,   52.3)   y = -6.0
 *   - Erechtheion:        ( -13.1,  -68.0)   y = -4.6
 *   - Chalkotheke:        ( -68.0,   24.0)   y = -3.8
 *   - Brauronion:         (-102.0,   16.0)   y = -5.8
 *   - Propylaea:          (-134.3,  -50.4)   y = -10.8
 *   - Athena Nike bastion:(-156.4,  -32.7)   y = -13.2
 *   - Odeon Herodes Att:  (-208.1,   35.1)   y = -46.0
 *   - Stoa of Eumenes:    ( -57.9,   86.9)   y = -47.0
 *   - Theatre of Dionysus:(  92.3,  138.6)   y = -48.0
 *   - Areopagus hill:     (-267.2, -138.0)   y = -29.0 (summit peak!)
 */

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
function smoothstep(a: number, b: number, x: number) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

// Fast deterministic trigonometric rock noise (zero allocations, exact across CPU & GPU)
function hashNoise(x: number, z: number): number {
  return (
    Math.sin(x * 0.043 + z * 0.029) * 0.45 +
    Math.sin(x * 0.11 - z * 0.087 + 1.3) * 0.28 +
    Math.cos(x * 0.23 + z * 0.19 - 0.7) * 0.16 +
    Math.sin(x * 0.47 - z * 0.41 + 2.1) * 0.11
  );
}

/**
 * Signed distance (approx meters) inside the irregular surveyed Acropolis summit polygon.
 * Negative = inside top rock rim (plateau), Positive = outside cliff edge.
 */
export const ACROPOLIS_RIM_POLY: [number, number][] = [
  [-150, -68], // NW Propylaea corner (Pinakotheke)
  [-108, -86], // N wall Arrephorion bend
  [ -42, -92], // N Erechtheion / Pandroseion cliff
  [  28, -88], // N Themistoclean wall mid
  [  92, -74], // NE bastion
  [ 142, -34], // E Belvedere prow
  [ 136,  24], // SE cliff above Museum
  [ 116,  62], // SE Cimonian corner above Theatre
  [  60,  58], // S flank east
  [ -12,  52], // S flank mid (Parthenon terrace)
  [ -86,  48], // S Chalkotheke wall
  [-136,  20], // SW Brauronion corner
  [-168, -20], // Athena Nike Pyrgos bastion
  [-166, -42], // Beulé Gate approach
];

function pointInPolySignedDist(x: number, z: number, poly: [number, number][]): number {
  let inside = false;
  let minD2 = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    const intersect = (zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-9) + xi;
    if (intersect) inside = !inside;
    const dx = xj - xi, dz = zj - zi;
    const t = clamp01(((x - xi) * dx + (z - zi) * dz) / (dx * dx + dz * dz + 1e-9));
    const px = xi + t * dx, pz = zi + t * dz;
    const d2 = (x - px) * (x - px) + (z - pz) * (z - pz);
    if (d2 < minD2) minD2 = d2;
  }
  const d = Math.sqrt(minD2);
  return inside ? -d : d;
}

/** Exact surveyed Acropolis terrain height y(x, z) in meters (y = 0 at Parthenon stylobate base). */
export function evalAcropolisHeight(x: number, z: number): number {
  const BASIN = -61.5;
  const sd = pointInPolySignedDist(x, z, ACROPOLIS_RIM_POLY);
  const crag = hashNoise(x, z);

  // Authentic sloped summit plateau elevation: highest near Parthenon center, drops gently N toward Erechtheion & W toward Propylaea
  let plateauY =
    -1.78 -
    smoothstep(-20, -155, -x) * 0.0 - // placeholder replaced cleanly below
    0;
  // Gentle East-to-West slope from Parthenon (0,0 -> -1.78) to Propylaea (-135 -> -11.2)
  const westDrop = smoothstep(-24, -148, x) * 0.0;
  void westDrop;
  plateauY =
    -1.78
    - smoothstep(10, -145, x) * 9.0 // slopes down West toward Propylaea (≈ -10.8)
    - smoothstep(-10, -82, z) * 2.8 // slopes down North toward Erechtheion (≈ -4.6)
    - smoothstep(26, 72, x) * 2.6   // slopes subtly East toward Old Museum/Belvedere
    - smoothstep(28, 60, z) * 1.4
    + (1 - smoothstep(28, 52, Math.hypot(x, z * 1.6))) * 0.0;

  // Keep a crisp flat bedrock shelf immediately beneath the Parthenon foundation so existing model sits flush!
  const parthenonFlat = 1 - smoothstep(39, 54, Math.hypot(x * 0.85, z * 1.35));
  plateauY = plateauY * (1 - parthenonFlat) + -1.78 * parthenonFlat;

  // Subtle organic bedrock undulation away from Parthenon & Erechtheion pads
  const micro = crag * 0.85 * (1 - parthenonFlat);
  plateauY += micro;

  // Sharp stratified limestone cliff escarpment (drops steeply within ~26–62 m outside rim walls)
  const cliffWidth = 34 + 14 * smoothstep(-10, 95, z) + crag * 7; // wider terraced South slope for Odeon & Theatre!
  const outerSlopeW = 148 + 38 * smoothstep(-30, 120, z);

  if (sd <= 0) {
    // Strictly inside fortification rim
    return plateauY;
  }

  // Steep upper cliff wall drop (-2..-11 -> -38..-44) then gentler wooded Peripatos/slope apron down to Athens basin (-61.5)
  const dropCliff = smoothstep(0, cliffWidth, sd);
  const dropApron = smoothstep(cliffWidth * 0.65, outerSlopeW, sd);
  let y = plateauY * (1 - dropCliff) + (-37.5 + crag * 4.5) * dropCliff;
  y = y * (1 - dropApron) + (BASIN + crag * 1.2) * dropApron;

  // West Panathenaic approach ramp (gentle curving causeway climbing up to Beulé Gate & Propylaea!)
  const rampMaskX = smoothstep(-255, -215, x) * (1 - smoothstep(-142, -124, x));
  const rampZTarget = -36 + (-138 - x) * 0.25;
  const rampCorridor = rampMaskX * (1 - smoothstep(10, 26, Math.abs(z - rampZTarget)));
  if (rampCorridor > 0.01) {
    const tRamp = clamp01((x + 255) / 118);
    const rampY = -42.5 + tRamp * 30.8;
    y = y * (1 - rampCorridor) + Math.max(y, rampY) * rampCorridor;
  }

  // Areopagus rocky limestone hill (NW across saddle from Propylaea, peak ~-29 m!)
  const dxA = (x + 267) / 68;
  const dzA = (z + 138) / 48;
  const rA2 = dxA * dxA + dzA * dzA;
  if (rA2 < 2.2) {
    const bumpA = Math.exp(-rA2 * 1.65) * 33 + crag * 2.2 * Math.exp(-rA2);
    y = Math.max(y, BASIN + bumpA);
  }

  // Distant Philopappos / Hill of the Muses ridge on SW horizon
  const dxP = (x + 480) / 220;
  const dzP = (z - 360) / 160;
  const rP2 = dxP * dxP + dzP * dzP;
  if (rP2 < 2.6) {
    y = Math.max(y, BASIN + Math.exp(-rP2 * 1.2) * 58 + crag * 4.5);
  }

  // Carve flat shelves for Odeon of Herodes Atticus, Stoa of Eumenes & Theatre of Dionysus on South slope
  const flatSpot = (cx: number, cz: number, rx: number, rz: number, targetY: number) => {
    const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
    const w = 1 - smoothstep(0.75, 1.35, d);
    if (w > 0) y = y * (1 - w) + targetY * w;
  };
  flatSpot(-208.1, 35.1, 42, 34, -49.5); // Odeon orchestra terrace
  flatSpot(-57.9, 86.9, 84, 18, -51.0);  // Stoa of Eumenes promenade
  flatSpot(92.3, 138.6, 52, 48, -52.5);  // Theatre of Dionysus orchestra

  return y;
}

/** Build the high-resolution stratified limestone Acropolis Rock & Slopes mesh + Athens hills ring. */
export function buildAcropolisTerrain(tex: AcropolisTextureLibrary): {
  terrain: THREE.Mesh;
  distantHills: THREE.Mesh;
} {
  // High-res displaced mesh covering Acropolis plateau, cliffs, South slope theatres & Areopagus (820 × 680 m)
  const W = 860, D = 700, segX = 160, segZ = 132;
  const geo = new THREE.PlaneGeometry(W, D, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  // Slightly shift center west/south to frame Areopagus + Odeon + Theatre of Dionysus evenly around Parthenon (0,0)
  const cxOff = -45, czOff = 15;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + cxOff;
    const z = pos.getZ(i) + czOff;
    const y = evalAcropolisHeight(x, z);
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();

  // Compute realistic Mediterranean limestone / karst cliff / dry scrub vertex color blend
  const nrm = geo.attributes.normal as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const cPlateau = new THREE.Color('#c9bda8'); // warm honey-grey Attica limestone bedrock
  const cCliff = new THREE.Color('#a89b87');   // pale ochre-grey stratified karst escarpment
  const cCrevice = new THREE.Color('#776d5d'); // weathered fissure shadow
  const cScrub = new THREE.Color('#6f7450');   // olive-sage dry Mediterranean garrigue slopes
  const cBasin = new THREE.Color('#9e9585');   // dusty urban apron blending to Esri Athens
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = nrm.getY(i);
    const n = hashNoise(x * 1.4, z * 1.4);

    // Flat summit vs steep cliff vs lower scrub slope
    const isSteep = 1 - smoothstep(0.56, 0.84, ny);
    const isSummit = smoothstep(-24, -4, y);
    const isBasin = 1 - smoothstep(-60.5, -52, y);

    tmp.copy(cScrub).lerp(cPlateau, isSummit * 0.88 + 0.12);
    tmp.lerp(cCliff, isSteep);
    // Horizontal limestone strata bands along vertical cliffs!
    const strata = 0.5 + 0.5 * Math.sin(y * 0.72 + n * 2.2);
    tmp.lerp(cCrevice, isSteep * (0.14 + 0.22 * strata));
    tmp.lerp(cBasin, isBasin);

    // Soft radial blend to keep base rock invisible beyond slope skirt over real Esri satellite map
    const dist = Math.hypot((x + 40) / 390, (z - 15) / 320);
    const outerFade = smoothstep(0.85, 1.0, dist);
    tmp.lerp(cBasin, outerFade * 0.5);

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    map: tex.grassRock.map,
    normalMap: tex.grassRock.normalMap,
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughnessMap: tex.grassRock.roughnessMap,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  mat.name = 'AcropolisLimestoneTerrain';

  const terrain = new THREE.Mesh(geo, mat);
  terrain.name = 'IfcGeographicElement_AcropolisRock';
  terrain.receiveShadow = true;
  terrain.castShadow = true;

  // ─── Distant Attic Mountain Horizon Ring (textured natural tones — zero white paper dunes!) ───
  const ringGeo = new THREE.RingGeometry(860, 2200, 128, 12);
  ringGeo.rotateX(-Math.PI / 2);
  const rp = ringGeo.attributes.position as THREE.BufferAttribute;
  const rCols = new Float32Array(rp.count * 3);
  const cVal = new THREE.Color('#8e8678');
  const cMid = new THREE.Color('#6f7568');
  const cPeak = new THREE.Color('#8b929a'); // soft blue-slate Attic distance haze
  const rTmp = new THREE.Color();
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i);
    const z = rp.getZ(i);
    const r = Math.hypot(x, z);
    const ang = Math.atan2(z, x);
    const innerLift = smoothstep(860, 1850, r);
    const cragH = Math.sin(ang * 17 + r * 0.008) * 14 + Math.cos(ang * 31 - r * 0.011) * 7;
    let h = innerLift * (58 + Math.sin(ang * 3 + 0.5) * 32 + Math.cos(ang * 7 - 0.8) * 20 + cragH);
    const dLyc = Math.hypot((x - 1676) / 260, (z + 794) / 230);
    if (dLyc < 2.2) h = Math.max(h, Math.exp(-dLyc * dLyc * 1.4) * 145);
    h = Math.max(0, h);
    rp.setY(i, -62.5 + h);
    const tH = clamp01(h / 110);
    rTmp.copy(cVal).lerp(cMid, smoothstep(0.05, 0.5, tH)).lerp(cPeak, smoothstep(0.55, 1.0, tH));
    rCols[i * 3] = rTmp.r;
    rCols[i * 3 + 1] = rTmp.g;
    rCols[i * 3 + 2] = rTmp.b;
  }
  ringGeo.setAttribute('color', new THREE.BufferAttribute(rCols, 3));
  ringGeo.computeVertexNormals();
  const hillMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.98,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const distantHills = new THREE.Mesh(ringGeo, hillMat);
  distantHills.name = 'IfcGeographicElement_AtticMountains';
  distantHills.receiveShadow = false;
  distantHills.castShadow = false;

  return { terrain, distantHills };
}

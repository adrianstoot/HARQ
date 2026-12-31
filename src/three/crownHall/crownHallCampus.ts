import * as THREE from 'three';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import {
  addBeveledBox,
  addSharpBox,
  buildArchitecturalSedan,
  buildArticulatedMiesHall,
  buildBotanicalGrove,
  buildChicagoElViaduct,
  buildChicagoStreetlamp,
  createBotanicalFoliageTexture,
  type TreeSpec,
} from '@/three/shared/archvizStreetKit';
import { HALF_L, HALF_W, L, W } from './crownHallConstants';
import type { CrownHallMaterials } from './crownHallStructure';

export interface CrownHallCampusResult {
  lawnMesh: THREE.Mesh;
  leafInstMesh: THREE.InstancedMesh;
  shrubInstMesh: THREE.InstancedMesh;
}

/**
 * Builds Layer 1 of S. R. Crown Hall — Photo-Matched 3360 S. State Street, Chicago (IIT Mies Campus):
 *  - Sunlit emerald-olive Chicago quad turf with real concrete perimeter sidewalk apron hugging all 4 sides!
 *  - Wide brushed-concrete South arrival plaza (22 m wide) with crisp modular scoring joints & dark-edged shrub beds
 *  - Towering 14–19 m mature Chicago American Elm & Honey Locust trees framing the West, East & NW facades
 *  - Real South State Street & West 34th Street with photographic asphalt, crosswalks, cobra lamps & sedans
 *  - Elevated CTA Green Line "L" open-web steel truss viaduct with 2-car stainless rapid transit train
 *  - Articulated neighboring Mies van der Rohe campus buildings (Siegel, Perlstein & Alumni Memorial Hall)
 */
export function buildCrownHallCampus(
  scene: THREE.Scene,
  site: THREE.Group,
  pbr: ArchvizPhotoPbrLibrary,
  mats: CrownHallMaterials,
): CrownHallCampusResult {
  // 1) Georeferenced Esri World Imagery Satellite Base Plane beneath the campus
  const satBase = attachGeoreferencedBasePlane(scene, 'crown-hall-iit');
  if (satBase) site.add(satBase);

  // 2) Photographic Sunlit IIT Campus Lawn with excavation hole + feathered radial outer fade!
  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = 512;
  alphaCanvas.height = 512;
  const actx = alphaCanvas.getContext('2d')!;
  const ag = actx.createRadialGradient(256, 256, 145, 256, 256, 254);
  ag.addColorStop(0.0, '#ffffff');
  ag.addColorStop(0.74, '#ffffff');
  ag.addColorStop(1.0, '#000000');
  actx.fillStyle = ag;
  actx.fillRect(0, 0, 512, 512);
  const lawnAlpha = pbr.trackTexture(new THREE.CanvasTexture(alphaCanvas));

  const lawnMat = pbr.createCampusLawn(1.0, 1.0, lawnAlpha);
  lawnMat.color = new THREE.Color('#7ca25c'); // vibrant sunlit summer Chicago campus turf!
  const lawnShape = new THREE.Shape();
  lawnShape.moveTo(-115, -108);
  lawnShape.lineTo(132, -108);
  lawnShape.lineTo(132, 98);
  lawnShape.lineTo(-115, 98);
  lawnShape.closePath();

  const excHole = new THREE.Path();
  excHole.moveTo(-HALF_L - 0.14, -HALF_W - 0.14);
  excHole.lineTo(HALF_L + 0.14, -HALF_W - 0.14);
  excHole.lineTo(HALF_L + 0.14, HALF_W + 0.14);
  excHole.lineTo(-HALF_L - 0.14, HALF_W + 0.14);
  excHole.closePath();
  lawnShape.holes.push(excHole);

  const lawnGeo = new THREE.ShapeGeometry(lawnShape);
  lawnGeo.rotateX(-Math.PI / 2);
  const posAttr = lawnGeo.attributes.position;
  const uvAttr = lawnGeo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    uvAttr.setXY(i, (posAttr.getX(i) + 115) / 247, (posAttr.getZ(i) + 108) / 206);
  }
  if (lawnMat.map) lawnMat.map.repeat.set(34, 30);
  if (lawnMat.normalMap) lawnMat.normalMap.repeat.set(34, 30);
  if (lawnMat.roughnessMap) lawnMat.roughnessMap.repeat.set(34, 30);

  const lawnMesh = new THREE.Mesh(lawnGeo, lawnMat);
  lawnMesh.position.y = -0.015;
  lawnMesh.receiveShadow = true;
  lawnMesh.castShadow = false;
  site.add(lawnMesh);

  // Site Photographic PBR Materials
  const sidewalkMat = pbr.createSidewalkConcrete(14, 14, '#d8d4cb');
  const graniteCurbMat = pbr.createGranite(10, 1, '#b8b4ac');
  const asphaltMat = pbr.createAsphalt(3, 18, '#666b72');
  const buffBrickMat = pbr.createBuffBrick(9, 3);
  const neighborGlassMat = pbr.createReflectiveWindowGlass('#1a2a38');
  const neighborDarkBack = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#13181e', roughness: 0.92 }));
  const tieWoodMat = pbr.createWhiteOak(2, 1, '#6c533c');
  const mulchSoilMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#3b3227', roughness: 0.98 }));
  const roadYellow = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#d7a538', roughness: 0.78 }));
  const roadWhite = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#e2dfd8', roughness: 0.78 }));
  const lampGlow = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    color: '#fff4da',
    emissive: new THREE.Color('#ffd082'),
    emissiveIntensity: 1.15,
    roughness: 0.25,
  }));

  // 3) REAL CONTINUOUS BRUSHED-CONCRETE PERIMETER SIDEWALK APRON HUGGING ALL 4 SIDES OF CROWN HALL!
  // Matches Row 1 Col 9, Row 2 Col 2, Row 3 Col 2 & Row 3 Col 3 of Jalal's real IIT photographs!
  const apronW = 2.4;
  addBeveledBox(site, L + apronW * 2, 0.08, apronW, 0, 0.02, HALF_W + apronW / 2 - 0.15, sidewalkMat, { radius: 0.01, cast: false });
  addBeveledBox(site, L + apronW * 2, 0.08, apronW, 0, 0.02, -HALF_W - apronW / 2 + 0.15, sidewalkMat, { radius: 0.01, cast: false });
  addBeveledBox(site, apronW, 0.08, W + 0.4, HALF_L + apronW / 2 - 0.15, 0.02, 0, sidewalkMat, { radius: 0.01, cast: false });
  addBeveledBox(site, apronW, 0.08, W + 0.4, -HALF_L - apronW / 2 + 0.15, 0.02, 0, sidewalkMat, { radius: 0.01, cast: false });

  // Wide Brushed-Concrete South Entrance Plaza (22 m wide!) + Orthogonal IIT Quad Walkways
  addBeveledBox(site, 22.0, 0.08, 22.5, 0, 0.022, HALF_W + 14.5, sidewalkMat, { radius: 0.012, cast: false });
  addBeveledBox(site, 118, 0.08, 4.2, 4, 0.02, HALF_W + 25.8, sidewalkMat, { radius: 0.012, cast: false });
  addBeveledBox(site, 12.6, 0.08, 21.0, 0, 0.02, -HALF_W - 13.5, sidewalkMat, { radius: 0.012, cast: false });
  addBeveledBox(site, 112, 0.08, 3.4, -2, 0.02, -HALF_W - 23.6, sidewalkMat, { radius: 0.012, cast: false });
  addBeveledBox(site, 4.0, 0.08, 186, 48.6, 0.02, -4, sidewalkMat, { radius: 0.012, cast: false });

  // Crisp modular expansion joint grooves across the wide brushed-concrete South arrival plaza
  for (let fx = -9.144; fx <= 9.2; fx += 3.048) {
    addSharpBox(site, 0.016, 0.006, 22.2, fx, 0.064, HALF_W + 14.5, mats.steelDark, false, false);
  }
  for (let fz = HALF_W + 3.6; fz <= HALF_W + 25.5; fz += 3.048) {
    addSharpBox(site, 21.8, 0.006, 0.016, 0, 0.064, fz, mats.steelDark, false, false);
  }

  // Dark-edged landscaped ornamental shrub & groundcover beds hugging the South plaza wings (real Crown Hall landscaping!)
  const shrubLeafTex = pbr.trackTexture(createBotanicalFoliageTexture(4099, { pinnate: false, autumnHint: false }));
  const shrubMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map: shrubLeafTex,
    alphaTest: 0.30,
    side: THREE.DoubleSide,
    color: '#5a7e44',
    roughness: 0.90,
  }));
  const shrubSpots: [number, number, number][] = [];
  for (const sx of [-1, 1]) {
    // Low dark steel bed edging + rich mulch bed flanking South plaza & stairs
    const bx = sx * 13.8;
    const bz = HALF_W + 6.4;
    addSharpBox(site, 5.2, 0.07, 7.6, bx, 0.03, bz, mulchSoilMat, false, true);
    addSharpBox(site, 5.28, 0.10, 0.06, bx, 0.05, bz + 3.8, mats.steelDark);
    addSharpBox(site, 5.28, 0.10, 0.06, bx, 0.05, bz - 3.8, mats.steelDark);
    addSharpBox(site, 0.06, 0.10, 7.68, bx + sx * 2.6, 0.05, bz, mats.steelDark);
    for (let u = -2.1; u <= 2.1; u += 0.70) {
      for (let v = -3.2; v <= 3.2; v += 0.75) {
        shrubSpots.push([bx + u, bz + v, 0.65 + ((Math.abs(u * 3 + v) % 3) * 0.18)]);
      }
    }
  }
  const shrubGeo = new THREE.PlaneGeometry(1, 1);
  const shrubInstMesh = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubSpots.length * 2);
  shrubInstMesh.castShadow = true;
  shrubInstMesh.receiveShadow = true;
  const sDummy = new THREE.Object3D();
  let sIdx = 0;
  for (const [x, z, sc] of shrubSpots) {
    for (let k = 0; k < 2; k++) {
      sDummy.position.set(x + (k ? 0.12 : -0.10), sc * 0.42, z + (k ? -0.10 : 0.12));
      sDummy.rotation.set(-0.18, k * Math.PI * 0.52 + (x + z) * 0.7, 0);
      sDummy.scale.set(sc * 1.15, sc * 0.85, 1);
      sDummy.updateMatrix();
      shrubInstMesh.setMatrixAt(sIdx++, sDummy.matrix);
    }
  }
  shrubInstMesh.instanceMatrix.needsUpdate = true;
  site.add(shrubInstMesh);

  // Subtle Mies Campus Travertine Benches flanking the South Arrival Plaza
  for (const bx of [-13.2, 13.2]) {
    addBeveledBox(site, 2.8, 0.11, 0.58, bx, 0.46, HALF_W + 20.6, mats.travertine, { radius: 0.015 });
    for (const lx of [-1.0, 1.0]) {
      addBeveledBox(site, 0.12, 0.42, 0.44, bx + lx, 0.21, HALF_W + 20.6, mats.steelDark, { radius: 0.01 });
    }
  }

  // 4) Real South State Street (East, N–S) & West 34th Street (South, E–W)
  addSharpBox(site, 14.6, 0.06, 204, 58.2, -0.02, -4, asphaltMat, false, true);
  addSharpBox(site, 0.15, 0.07, 198, 58.0, -0.01, -4, roadYellow, false, false);
  addSharpBox(site, 0.15, 0.07, 198, 58.4, -0.01, -4, roadYellow, false, false);
  addBeveledBox(site, 0.32, 0.20, 204, 50.7, 0.05, -4, graniteCurbMat, { radius: 0.02 });
  addBeveledBox(site, 0.32, 0.20, 204, 65.7, 0.05, -4, graniteCurbMat, { radius: 0.02 });
  addBeveledBox(site, 3.6, 0.08, 204, 67.6, 0.02, -4, sidewalkMat, { radius: 0.012, cast: false });

  addSharpBox(site, 212, 0.06, 11.4, 12, -0.02, 52.4, asphaltMat, false, true);
  addBeveledBox(site, 134, 0.20, 0.30, -17, 0.05, 46.6, graniteCurbMat, { radius: 0.02 });
  addBeveledBox(site, 212, 0.20, 0.30, 12, 0.05, 58.2, graniteCurbMat, { radius: 0.02 });
  for (let x = -80; x <= 104; x += 7.5) {
    if (Math.abs(x - 58.2) < 9) continue;
    addSharpBox(site, 3.1, 0.07, 0.15, x, -0.01, 52.4, roadWhite, false, false);
  }
  for (let cw = -5.2; cw <= 5.2; cw += 1.3) {
    addSharpBox(site, 0.55, 0.07, 2.8, 58.2 + cw, -0.008, 45.2, roadWhite, false, false);
    addSharpBox(site, 2.8, 0.07, 0.55, 49.0, -0.008, 52.4 + cw * 0.72, roadWhite, false, false);
  }

  for (let lz = -62; lz <= 62; lz += 25) {
    buildChicagoStreetlamp(site, 50.1, lz, 0, mats.steelDark, lampGlow);
    buildChicagoStreetlamp(site, 66.3, lz + 12, Math.PI, mats.steelDark, lampGlow);
  }
  for (const lx of [-34, -8, 37]) {
    buildChicagoStreetlamp(site, lx, 46.1, -Math.PI / 2, mats.steelDark, lampGlow);
  }

  const carSlate = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#39414a', roughness: 0.28, metalness: 0.55 }));
  const carSilver = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9ea5ac', roughness: 0.25, metalness: 0.65 }));
  const carGraphite = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#24282e', roughness: 0.30, metalness: 0.52 }));
  const tireMat = pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#17191c', roughness: 0.90 }));

  buildArchitecturalSedan(site, 53.6, 22.0, 0, carSlate, neighborGlassMat, tireMat, mats.chrome);
  buildArchitecturalSedan(site, 53.6, -16.0, 0, carSilver, neighborGlassMat, tireMat, mats.chrome);
  buildArchitecturalSedan(site, 62.2, 6.0, Math.PI, carGraphite, neighborGlassMat, tireMat, mats.chrome);
  buildArchitecturalSedan(site, -14.0, 49.4, Math.PI / 2, carSilver, neighborGlassMat, tireMat, mats.chrome);

  // 5) Authentic Elevated CTA Green Line "L" Steel Truss Viaduct + 2-Car Stainless Train
  buildChicagoElViaduct(site, {
    x: 80.5,
    zMin: -98,
    zMax: 92,
    steelMat: mats.steel,
    steelDarkMat: mats.steelDark,
    concreteMat: mats.concrete,
    woodMat: tieWoodMat,
    chromeMat: mats.chrome,
    glassMat: neighborGlassMat,
    glowMat: lampGlow,
  });

  // 6) Articulated Neighboring Mies van der Rohe IIT Campus Halls
  buildArticulatedMiesHall(site, {
    x: -29, z: -74, width: 52, depth: 23, floors: 3, floorHeight: 3.8,
    brickMat: buffBrickMat, steelMat: mats.steel, steelDarkMat: mats.steelDark,
    glassMat: neighborGlassMat, roofMat: mats.roofBallast, interiorBackMat: neighborDarkBack,
  });
  buildArticulatedMiesHall(site, {
    x: 26, z: -74, width: 38, depth: 23, floors: 3, floorHeight: 3.8,
    brickMat: buffBrickMat, steelMat: mats.steel, steelDarkMat: mats.steelDark,
    glassMat: neighborGlassMat, roofMat: mats.roofBallast, interiorBackMat: neighborDarkBack,
  });
  buildArticulatedMiesHall(site, {
    x: 108, z: 8, width: 25, depth: 56, floors: 3, floorHeight: 3.9,
    brickMat: buffBrickMat, steelMat: mats.steel, steelDarkMat: mats.steelDark,
    glassMat: neighborGlassMat, roofMat: mats.roofBallast, interiorBackMat: neighborDarkBack,
  });

  // 7) LUSH MATURE 14–18 m ALFRED CALDWELL CHICAGO TREES FRAMING CROWN HALL (PHOTO-MATCHED!)
  // Massive sculptural American Elms & Honey Locusts flanking West, East & North lawns while keeping the South approach open!
  const treeSpecs: TreeSpec[] = [
    // Iconic framing canopy trees right off the SW & SE flanks (clear of Shot 03 corner camera!)
    { x: -45.5, z: 24.5, height: 15.8, spread: 10.4, seed: 901 },
    { x: -27.0, z: 33.0, height: 13.4, spread: 8.8,  seed: 902 },
    { x: 39.0,  z: 21.5, height: 15.2, spread: 10.2, seed: 905 },
    { x: 43.5,  z: 7.5,  height: 16.0, spread: 10.4, seed: 906 },
    // Tall canopy grove along West & East edges & North quad
    { x: -45.0, z: 4.5,   height: 16.8, spread: 11.0, seed: 907 },
    { x: -44.5, z: -14.5, height: 15.4, spread: 10.0, seed: 908 },
    { x: -39.0, z: -31.0, height: 14.8, spread: 9.6,  seed: 909 },
    { x: 43.0,  z: -13.5, height: 15.6, spread: 10.2, seed: 910 },
    { x: 40.5,  z: -30.0, height: 14.4, spread: 9.4,  seed: 911 },
    { x: -21.0, z: -35.5, height: 15.2, spread: 9.8,  seed: 912 },
    { x: 21.0,  z: -35.0, height: 14.8, spread: 9.6,  seed: 913 },
    { x: -57.0, z: 21.0,  height: 16.5, spread: 10.8, seed: 914 },
    { x: -56.5, z: -21.0, height: 15.8, spread: 10.4, seed: 915 },
    { x: 70.5,  z: 32.0,  height: 14.0, spread: 9.0,  seed: 916 },
    { x: 70.5,  z: -24.0, height: 14.4, spread: 9.2,  seed: 917 },
  ];

  const barkMat = pbr.createTreeBark(1.4, 3.2);
  const leafTex = pbr.trackTexture(createBotanicalFoliageTexture(1956, { pinnate: true, autumnHint: true }));
  const { leafInstMesh, leafMat, leafDepthMat } = buildBotanicalGrove(site, treeSpecs, barkMat, leafTex);
  pbr.trackMaterial(leafMat);
  pbr.trackMaterial(leafDepthMat);

  return { lawnMesh, leafInstMesh, shrubInstMesh };
}

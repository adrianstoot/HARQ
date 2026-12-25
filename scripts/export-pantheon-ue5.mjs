import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';

const harqRoot = 'd:/JALAL/ETSA/HARQ';
const outDir = 'd:/JALAL/ETSA/HarqBuilder/Content/HarqBuilder/Geometry/Pantheon';
mkdirSync(outDir, { recursive: true });

// Bundle a self-contained Node runner that mocks minimal DOM canvas/image ONLY for texture creation
// so buildPantheonPortico / Interior / Pavement / Piazza run cleanly and output pure surveyed geometries!
const entryCode = `
(globalThis as any).Path2D = class Path2D {};
(globalThis as any).document = {
  createElement: () => ({
    width: 64, height: 64,
    getContext: () => new Proxy({
      fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: '',
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
      getImageData: () => ({ data: new Uint8ClampedArray(64*64*4) }),
      measureText: () => ({ width: 10 }),
    }, {
      get: (target, prop) => (prop in target ? (target as any)[prop] : () => {}),
      set: (target, prop, val) => { (target as any)[prop] = val; return true; },
    }),
  }),
};
import * as THREE from 'three';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  SURVEY,
  createCarvedLowerDrumGeometry,
  createAtticDrumGeometry,
  createCarvedCofferedDomeGeometry,
  createExteriorDomeAndStepRings,
} from '@/three/pantheonGeometry';
import { buildRotundaWall, buildBrickArches } from '@/three/pantheonDome';
import { buildPantheonPortico, buildPantheonRoof } from '@/three/pantheonPortico';
import { buildPantheonInterior } from '@/three/pantheonInterior';
import { buildPantheonPavement } from '@/three/pantheonPavement';
import { buildPantheonPiazza } from '@/three/pantheonPiazza';

const OUT = ${JSON.stringify(outDir)};
const exporter = new OBJExporter();

// Helper: export Three.js Object3D scaled 1 m -> 100 cm, Z-up rotated for Unreal Engine 5!
function exportObj(filename, obj) {
  const wrap = new THREE.Group();
  wrap.add(obj);
  wrap.scale.set(100, 100, 100);
  wrap.rotation.x = Math.PI / 2;
  wrap.updateMatrixWorld(true);
  const text = exporter.parse(wrap);
  const fp = join(OUT, filename);
  writeFileSync(fp, text, 'utf8');
  console.log('EXPORTED', filename, (text.length / 1024).toFixed(1) + ' KB');
}

// Dummy flat white PBR set so builders run cleanly without canvas/DOM
const dummyTex = new THREE.Texture();
const dummySet = { map: dummyTex, bumpMap: dummyTex, roughnessMap: dummyTex };
const texLib = {
  opusTestaceum: dummySet, travertine: dummySet, graniteGrey: dummySet, granitePink: dummySet,
  marbleWhite: dummySet, gialloAntico: dummySet, pavonazzetto: dummySet, porphyry: dummySet,
  serpentino: dummySet, concreteStucco: dummySet, leadRoof: dummySet, bronzeAged: dummySet,
  terracottaTile: dummySet, timberCedar: dummySet, rossoAntico: dummySet, breccia: dummySet,
  neroAntico: dummySet, sanpietrini: dummySet, erodedBrick: dummySet,
  portraits: {}, patina: dummyTex, weather: dummyTex,
  ready: Promise.resolve(), friezeInscription: dummyTex, concreteStratigraphy: dummyTex,
  dispose() {},
};
const pbrMat = () => new THREE.MeshStandardMaterial({ color: 0xffffff });
const tag = (o) => o;

// 1. Surveyed Foundation Ring (7.3 m wide x 4.5 m deep below y=0)
const fShape = new THREE.Shape();
fShape.absarc(0, 0, SURVEY.rOut + 0.55, 0, Math.PI * 2, false);
const fHole = new THREE.Path();
fHole.absarc(0, 0, SURVEY.rOut + 0.55 - SURVEY.foundationW, 0, Math.PI * 2, true);
fShape.holes.push(fHole);
const fGeo = new THREE.ExtrudeGeometry(fShape, { depth: SURVEY.foundationD, bevelEnabled: false, curveSegments: 96 });
fGeo.rotateX(-Math.PI / 2);
fGeo.translate(0, -SURVEY.foundationD, 0);
exportObj('PANTHEON_FOUNDATION_RING.obj', new THREE.Mesh(fGeo, pbrMat()));

// 2. Rotunda Drum Walls & Cornices
const lowerGeo = createCarvedLowerDrumGeometry();
const upperGeo = createAtticDrumGeometry();
const { facade, cornices } = buildRotundaWall(SURVEY, lowerGeo, upperGeo);
const drumG = new THREE.Group();
drumG.add(new THREE.Mesh(lowerGeo, pbrMat()), new THREE.Mesh(upperGeo, pbrMat()), new THREE.Mesh(facade, pbrMat()), new THREE.Mesh(cornices, pbrMat()));
exportObj('PANTHEON_DRUM_WALLS.obj', drumG);

// 3. Relieving Brick Arches
exportObj('PANTHEON_RELIEVING_ARCHES.obj', new THREE.Mesh(buildBrickArches(SURVEY), pbrMat()));

// 4. Dome Intrados Coffers & Exterior Step Rings + Oculus
const { ribsAndCrownGeo, cofferStepsGeo } = createCarvedCofferedDomeGeometry();
const coffersG = new THREE.Group();
coffersG.add(new THREE.Mesh(ribsAndCrownGeo, pbrMat()), new THREE.Mesh(cofferStepsGeo, pbrMat()));
exportObj('PANTHEON_DOME_COFFERS.obj', coffersG);

const { stepRingsGeo, risersGeo, leadSaucerGeo, oculusMetalGeo, oculusRevealGeo } = createExteriorDomeAndStepRings();
const extDomeG = new THREE.Group();
extDomeG.add(
  new THREE.Mesh(stepRingsGeo, pbrMat()),
  new THREE.Mesh(risersGeo, pbrMat()),
  new THREE.Mesh(leadSaucerGeo, pbrMat()),
  new THREE.Mesh(oculusMetalGeo, pbrMat()),
  new THREE.Mesh(oculusRevealGeo, pbrMat()),
);
exportObj('PANTHEON_DOME_EXTERIOR.obj', extDomeG);

// 5. Portico (16 granite columns, Corinthian capitals, entablature, pediment) + Roof
const layers = {
  roofTiles: new THREE.Group(), roofBattens: new THREE.Group(), roofTrusses: new THREE.Group(),
  porticoOrder: new THREE.Group(), drumWalls: new THREE.Group(), interiorOrder: new THREE.Group(),
  relievingArches: new THREE.Group(), domeShell: new THREE.Group(), domeCoffers: new THREE.Group(),
  floorPlan: new THREE.Group(), analyticSphere: new THREE.Group(),
};
buildPantheonPortico(layers, texLib, pbrMat, tag);
exportObj('PANTHEON_PORTICO.obj', layers.porticoOrder);

buildPantheonRoof(layers, texLib, pbrMat, tag);
const roofG = new THREE.Group();
roofG.add(layers.roofTrusses, layers.roofBattens, layers.roofTiles);
exportObj('PANTHEON_ROOF.obj', roofG);

// 6. Interior Order + Marble Pavement
const atticH = new THREE.Group();
const atticB = new THREE.Group();
buildPantheonInterior(layers.interiorOrder, atticH, atticB, texLib, pbrMat, tag);
exportObj('PANTHEON_INTERIOR.obj', layers.interiorOrder);

buildPantheonPavement(layers.floorPlan, texLib, pbrMat, tag);
exportObj('PANTHEON_PAVEMENT.obj', layers.floorPlan);

// 7. Piazza della Rotonda Context Buildings
const piazza = buildPantheonPiazza(texLib);
exportObj('PANTHEON_PIAZZA.obj', piazza);
`;

const tmpEntry = join(harqRoot, 'node_modules/.cache/export-pantheon-entry.ts');
const tmpBundle = join(harqRoot, 'node_modules/.cache/export-pantheon-bundle.mjs');
mkdirSync(join(harqRoot, 'node_modules/.cache'), { recursive: true });
writeFileSync(tmpEntry, entryCode, 'utf8');

await build({
  entryPoints: [tmpEntry],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: tmpBundle,
  alias: { '@': join(harqRoot, 'src') },
  logLevel: 'silent',
});

await import('file:///' + tmpBundle.replace(/\\/g, '/'));
console.log('ALL PANTHEON UE5 OBJ LAYERS EXPORTED TO:', outDir);

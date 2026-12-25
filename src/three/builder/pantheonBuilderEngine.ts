import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import type { PantheonLayerKey } from '@/types/harq';
import type { BuilderPhaseId, BuilderRoleId, WheelElementId } from '@/data/pantheonBuilderData';
import {
  createAtticDrumGeometry,
  createCarvedCofferedDomeGeometry,
  createCarvedLowerDrumGeometry,
  createExteriorDomeAndStepRings,
  SURVEY,
} from '@/three/pantheonGeometry';
import { buildBrickArches, buildRotundaWall } from '@/three/pantheonDome';
import { buildPantheonPortico, buildPantheonRoof, COL_X, ROW_Z } from '@/three/pantheonPortico';
import { buildPantheonInterior } from '@/three/pantheonInterior';
import { buildPantheonPavement } from '@/three/pantheonPavement';
import { buildPantheonPiazza } from '@/three/pantheonPiazza';
import { createPantheonTextureLibrary, finishSurface, type PantheonTextureLibrary, type PBRTextureSet } from '@/three/pantheonTextures';
import { batchPantheon } from '@/three/pantheonDetails';
import {
  buildAmphoraCluster,
  buildColumnStagingYard,
  buildLimeMortarPit,
  buildRomanHumanoid,
  type ArticulatedRomanNPC,
  type RomanRoleProp,
} from './romanSiteProps';

export interface BuilderTelemetry {
  x: number;
  z: number;
  az: number;
  fps: number;
  rendererLabel: string;
  webgpuAvailable: boolean;
  insideRotunda: boolean;
  hoveredTarget: string | null;
}

export interface BuilderEngine {
  render: (dt: number, pose: { x: number; y: number; z: number; az: number; pitch: number; fov: number }) => void;
  resize: (width: number, height: number) => void;
  setPhaseState: (
    phase: BuilderPhaseId,
    stepRatio: number,
    mistakeActive: boolean,
    focusElement: WheelElementId | null,
    activeRole: BuilderRoleId,
  ) => void;
  setCraneHoist: (t: number) => void;
  triggerBuildBurst: (phase: BuilderPhaseId) => void;
  getTelemetry: () => BuilderTelemetry;
  dispose: () => void;
}

const R_IN = SURVEY.rIn;
const R_OUT = SURVEY.rOut;

/**
 * Cohesive high-craft Three.js Roman Construction Simulator Engine.
 * - Real HARQ Pantheon surveyed builders (1:1 m scale)
 * - Real Piazza della Rotonda multi-storey architectural surroundings (`buildPantheonPiazza`)
 * - Real Mediterranean HDRI sky & PBR reflections (`kloofendal_48d_partly_cloudy_puresky.hdr`)
 * - 100% volumetric 3D articulated Roman NPCs grounded strictly at y = 0 (zero 2D standees!)
 * - Real site props (amphorae, lime-mortar pit, marble column staging on rollers, benches, ox-cart)
 * - Interactive crane hoist control, raycast center target detection, ghost sockets, particles
 */
export async function createPantheonBuilderEngine(
  canvas: HTMLCanvasElement,
  onProgress?: (pct: number) => void,
): Promise<BuilderEngine> {
  onProgress?.(10);

  const webgpuAvailable = typeof navigator !== 'undefined' && 'gpu' in navigator;
  const rendererLabel = webgpuAvailable
    ? 'WebGPU-ready · WebGL2 PBR HDRI'
    : 'WebGL2 · PBR HDRI';

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x90b6d3);
  scene.fog = new THREE.FogExp2(0xd0c4ae, 0.0028);

  const camera = new THREE.PerspectiveCamera(
    52,
    (canvas.clientWidth || window.innerWidth) / Math.max(1, canvas.clientHeight || window.innerHeight),
    0.15,
    520,
  );
  camera.rotation.order = 'YXZ';

  // Golden-hour Roman lighting rig matching Work3DScreen Pantheon quality
  const hemi = new THREE.HemisphereLight(0xdaeeff, 0x876f4e, 0.88);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe7bd, 2.8);
  sun.position.set(56, 70, 56);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 14;
  sun.shadow.camera.far = 220;
  sun.shadow.camera.left = -74;
  sun.shadow.camera.right = 74;
  sun.shadow.camera.top = 74;
  sun.shadow.camera.bottom = -74;
  sun.shadow.bias = -0.00045;
  scene.add(sun);

  const fillLight = new THREE.DirectionalLight(0x9fc4e8, 0.68);
  fillLight.position.set(-48, 28, -42);
  scene.add(fillLight);

  const oculusPoint = new THREE.PointLight(0xffefd0, 110, 76, 1.35);
  oculusPoint.position.set(0, 39, 0);
  scene.add(oculusPoint);

  const interiorBounce = new THREE.PointLight(0xf6dfba, 48, 58, 1.4);
  interiorBounce.position.set(0, 8.5, 0);
  scene.add(interiorBounce);

  let disposed = false;
  let envTex: THREE.Texture | null = null;
  let skyTex: THREE.Texture | null = null;
  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader().load(
    'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    (hdr) => {
      if (disposed || !hdr || !hdr.image) { hdr?.dispose?.(); return; }
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      envTex = pmrem.fromEquirectangular(hdr).texture;
      skyTex = hdr;
      scene.environment = envTex;
      scene.environmentIntensity = 0.54;
      scene.background = hdr;
    },
    undefined,
    () => undefined,
  );

  onProgress?.(24);
  const textures: PantheonTextureLibrary = createPantheonTextureLibrary();

  const pbrMat = (
    _id: string,
    texSet: PBRTextureSet | null,
    opts: { color?: number; roughness?: number; metalness?: number; bumpScale?: number; side?: THREE.Side; map?: THREE.Texture } = {},
  ) =>
    new THREE.MeshStandardMaterial({
      color: opts.color ?? 0xffffff,
      roughness: opts.roughness ?? 0.72,
      metalness: opts.metalness ?? 0,
      map: opts.map ?? texSet?.map ?? null,
      bumpMap: texSet?.bumpMap ?? null,
      bumpScale: opts.bumpScale ?? 0.025,
      roughnessMap: texSet?.roughnessMap ?? null,
      side: opts.side ?? THREE.FrontSide,
    });

  const tag = <T extends THREE.Object3D>(obj: T, id: string, cast = true, receive = true): T => {
    obj.traverse((o) => {
      o.userData.elementId = id;
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = cast;
        o.receiveShadow = receive;
      }
    });
    return obj;
  };

  // ── 1. REAL SANPIETRINI PLAZA GROUND + REAL PIAZZA DELLA ROTONDA PALAZZI! ──
  const stones = textures.sanpietrini;
  const plazaMat = new THREE.MeshStandardMaterial({
    map: stones.map,
    bumpMap: stones.bumpMap,
    bumpScale: 0.24,
    roughness: 0.56,
  });
  finishSurface(plazaMat, stones, textures);
  const plazaGeo = new THREE.PlaneGeometry(520, 520);
  const puv = plazaGeo.attributes.uv;
  for (let i = 0; i < puv.count; i++) puv.setXY(i, puv.getX(i) * 190, puv.getY(i) * 190);
  const ground = new THREE.Mesh(plazaGeo, plazaMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  scene.add(ground);

  // Subtle excavated earth pad inside the active rotunda footprint (visible in phases 0-1)
  const earthMat = pbrMat('earth', textures.erodedBrick, { color: 0x9c8260, roughness: 0.96, bumpScale: 0.12 });
  const earthPad = new THREE.Mesh(new THREE.CircleGeometry(R_OUT + 3.8, 72), earthMat);
  earthPad.rotation.x = -Math.PI / 2;
  earthPad.position.y = 0.004;
  earthPad.receiveShadow = true;
  scene.add(earthPad);

  // Real multi-storey Piazza della Rotonda architectural context (replaces crude boxes!)
  const piazza = buildPantheonPiazza(textures);
  scene.add(piazza);

  onProgress?.(46);

  // ── 2. VERIFIED HARQ PANTHEON 3D BUILDERS (1:1 METER SCALE) ──
  const layers: Record<PantheonLayerKey, THREE.Group> = {
    roofTiles: new THREE.Group(),
    roofBattens: new THREE.Group(),
    roofTrusses: new THREE.Group(),
    porticoOrder: new THREE.Group(),
    drumWalls: new THREE.Group(),
    interiorOrder: new THREE.Group(),
    relievingArches: new THREE.Group(),
    domeShell: new THREE.Group(),
    domeCoffers: new THREE.Group(),
    floorPlan: new THREE.Group(),
    analyticSphere: new THREE.Group(),
  };
  const pantheonRoot = new THREE.Group();
  Object.values(layers).forEach((g) => pantheonRoot.add(g));
  scene.add(pantheonRoot);

  const drumClip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.1);
  const domeClip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 21.65);

  const brickMat = pbrMat('drum', textures.opusTestaceum, { roughness: 0.92, bumpScale: 0.032 });
  const travMat = pbrMat('drum', textures.travertine, { roughness: 0.82, bumpScale: 0.02, color: 0xd9c7ad });
  brickMat.vertexColors = travMat.vertexColors = true;
  brickMat.clippingPlanes = [drumClip];
  travMat.clippingPlanes = [drumClip];

  const lowerGeo = createCarvedLowerDrumGeometry();
  const upperGeo = createAtticDrumGeometry();
  const { facade, cornices } = buildRotundaWall(SURVEY, lowerGeo, upperGeo);
  for (const geo of [lowerGeo, upperGeo, facade]) {
    layers.drumWalls.add(tag(new THREE.Mesh(geo, brickMat), 'Muros opus latericium'));
  }
  layers.drumWalls.add(tag(new THREE.Mesh(cornices, travMat), 'Cornisa de travertino'));

  const archMat = pbrMat('arches', textures.erodedBrick, { color: 0xe6cbb5, roughness: 0.94, bumpScale: 0.028 });
  archMat.vertexColors = true;
  archMat.clippingPlanes = [drumClip];
  layers.relievingArches.add(tag(new THREE.Mesh(buildBrickArches(SURVEY), archMat), 'Arcos de descarga'));

  const intradosMat = pbrMat('dome', textures.concreteStucco, { color: 0xddd4c6, roughness: 0.82, bumpScale: 0.024 });
  const extradosMat = pbrMat('dome', textures.concreteStucco, { color: 0xbcb3a4, roughness: 0.88, bumpScale: 0.03 });
  const leadMat = pbrMat('dome', textures.leadRoof, { color: 0x8f949a, roughness: 0.52, metalness: 0.5 });
  const oculusBronzeMat = pbrMat('dome', textures.bronzeAged, { color: 0xb39154, roughness: 0.34, metalness: 0.82 });
  intradosMat.vertexColors = extradosMat.vertexColors = true;
  [intradosMat, extradosMat, leadMat, oculusBronzeMat].forEach((m) => { m.clippingPlanes = [domeClip]; });

  const { ribsAndCrownGeo, cofferStepsGeo } = createCarvedCofferedDomeGeometry();
  layers.domeCoffers.add(tag(new THREE.Mesh(ribsAndCrownGeo, intradosMat), 'Casetones de cúpula'));
  layers.domeCoffers.add(tag(new THREE.Mesh(cofferStepsGeo, intradosMat), 'Casetones de cúpula'));
  const { stepRingsGeo, risersGeo, leadSaucerGeo, oculusMetalGeo, oculusRevealGeo } = createExteriorDomeAndStepRings();
  layers.domeShell.add(tag(new THREE.Mesh(stepRingsGeo, extradosMat), 'Anillos de compresión'));
  layers.domeShell.add(tag(new THREE.Mesh(risersGeo, extradosMat), 'Anillos de compresión'));
  layers.domeShell.add(tag(new THREE.Mesh(leadSaucerGeo, leadMat), 'Cubierta de plomo'));
  layers.domeShell.add(tag(new THREE.Mesh(oculusMetalGeo, oculusBronzeMat), 'Óculo de bronce (8,90 m)'));
  layers.domeShell.add(tag(new THREE.Mesh(oculusRevealGeo, extradosMat), 'Óculo'));

  onProgress?.(66);

  const atticHadrianic = new THREE.Group();
  const atticBaroque = new THREE.Group();
  atticBaroque.visible = false;
  buildPantheonInterior(layers.interiorOrder, atticHadrianic, atticBaroque, textures, pbrMat, tag);
  buildPantheonPavement(layers.floorPlan, textures, pbrMat, tag);
  buildPantheonPortico(layers, textures, pbrMat, tag);
  buildPantheonRoof(layers, textures, pbrMat, tag);
  const keepSeparate = new Set<THREE.Object3D>([atticHadrianic, atticBaroque]);
  Object.values(layers).forEach((l) => batchPantheon(l, keepSeparate));

  // Shared PBR prop materials
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.timberCedar.map, bumpMap: textures.timberCedar.bumpMap, bumpScale: 0.04, roughness: 0.86, color: 0xa4774a });
  const darkWoodMat = new THREE.MeshStandardMaterial({ map: textures.timberCedar.map, roughness: 0.9, color: 0x6b4b2f });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xc29c57, roughness: 0.34, metalness: 0.8 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x45494f, roughness: 0.45, metalness: 0.78 });
  const marbleMat = pbrMat('marble', textures.marbleWhite, { roughness: 0.36, metalness: 0.05 });
  const limeMat = new THREE.MeshStandardMaterial({ color: 0xe5dfd0, roughness: 0.25, metalness: 0.08 });

  const interactables: THREE.Object3D[] = [];

  // ── 3. SURVEY TOOLS: GROMA, CHOROBATES & LIME CORDS ──
  const surveyGroup = new THREE.Group();
  const ringPts: THREE.Vector3[] = [];
  const outRingPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(Math.sin(a) * R_IN, 0.16, Math.cos(a) * R_IN));
    outRingPts.push(new THREE.Vector3(Math.sin(a) * R_OUT, 0.16, Math.cos(a) * R_OUT));
  }
  surveyGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts), new THREE.LineBasicMaterial({ color: 0xf4e3b8 })));
  surveyGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(outRingPts), new THREE.LineBasicMaterial({ color: 0xf4e3b8 })));
  surveyGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.22, -36), new THREE.Vector3(0, 0.22, 62)]), new THREE.LineBasicMaterial({ color: 0xe6a853 })));
  surveyGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-36, 0.22, 0), new THREE.Vector3(36, 0.22, 0)]), new THREE.LineBasicMaterial({ color: 0xe6a853 })));

  const groma = new THREE.Group();
  const gPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 2.25, 10), woodMat);
  gPole.position.y = 1.12;
  groma.add(gPole);
  const arm1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.055, 0.055), bronzeMat);
  arm1.position.y = 2.18;
  const arm2 = arm1.clone();
  arm2.rotation.y = Math.PI / 2;
  groma.add(arm1, arm2);
  for (const [dx, dz] of [[0.68, 0], [-0.68, 0], [0, 0.68], [0, -0.68]]) {
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(dx, 2.18, dz), new THREE.Vector3(dx, 1.05, dz)]), new THREE.LineBasicMaterial({ color: 0x2a221b }));
    const plumb = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 8), bronzeMat);
    plumb.position.set(dx, 1.0, dz);
    plumb.rotation.x = Math.PI;
    groma.add(line, plumb);
  }
  groma.position.set(4.2, 0, 53.0);
  tag(groma, 'Groma de replanteo [E]');
  surveyGroup.add(groma);
  interactables.push(groma);

  const choro = new THREE.Group();
  const cBeam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.18, 0.22), woodMat);
  cBeam.position.y = 1.1;
  choro.add(cBeam);
  for (const lx of [-2.4, 2.4]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.18), darkWoodMat);
    leg.position.set(lx, 0.55, 0);
    choro.add(leg);
  }
  const waterChannel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 0.1), new THREE.MeshStandardMaterial({ color: 0x5aa8cf, roughness: 0.08, metalness: 0.25 }));
  waterChannel.position.y = 1.21;
  choro.add(waterChannel);
  choro.position.set(-6.5, 0, 50.5);
  choro.rotation.y = 0.24;
  tag(choro, 'Chorobates de nivelación');
  surveyGroup.add(choro);
  scene.add(surveyGroup);

  // ── 4. FOUNDATION, SHUTTERING & SCAFFOLDING ──
  const foundGroup = new THREE.Group();
  const fShape = new THREE.Shape();
  fShape.absarc(0, 0, R_OUT + 0.55, 0, Math.PI * 2, false);
  const fHole = new THREE.Path();
  fHole.absarc(0, 0, R_OUT + 0.55 - SURVEY.foundationW, 0, Math.PI * 2, true);
  fShape.holes.push(fHole);
  const foundGeo = new THREE.ExtrudeGeometry(fShape, { depth: 1.0, bevelEnabled: false, curveSegments: 96 });
  foundGeo.rotateX(-Math.PI / 2);
  const foundMesh = new THREE.Mesh(foundGeo, pbrMat('foundation', textures.travertine, { color: 0x998e7b, roughness: 0.96, bumpScale: 0.06 }));
  foundMesh.receiveShadow = true;
  foundGroup.add(foundMesh);

  const shutters = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 1.35, 0.14), woodMat, 56);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * Math.PI * 2;
    dummy.position.set(Math.sin(a) * (R_OUT + 0.9), 0.58, Math.cos(a) * (R_OUT + 0.9));
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    shutters.setMatrixAt(i, dummy.matrix);
  }
  shutters.instanceMatrix.needsUpdate = true;
  foundGroup.add(shutters);
  scene.add(foundGroup);

  const scaffoldGroup = new THREE.Group();
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.13, 24, 6), darkWoodMat, 96);
  let pi = 0;
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    if (Math.abs(Math.sin(a)) < 0.36 && Math.cos(a) > 0) continue;
    for (const rOff of [R_OUT + 1.5, R_OUT + 3.6]) {
      dummy.position.set(Math.sin(a) * rOff, 12, Math.cos(a) * rOff);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      poles.setMatrixAt(pi++, dummy.matrix);
    }
  }
  poles.count = pi;
  poles.instanceMatrix.needsUpdate = true;
  poles.castShadow = true;
  scaffoldGroup.add(poles);

  const planks = new THREE.InstancedMesh(new THREE.BoxGeometry(3.8, 0.14, 1.9), woodMat, 144);
  let pli = 0;
  for (let lvl = 1; lvl <= 3; lvl++) {
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      if (Math.abs(Math.sin(a)) < 0.36 && Math.cos(a) > 0) continue;
      dummy.position.set(Math.sin(a) * (R_OUT + 2.55), lvl * 6.2, Math.cos(a) * (R_OUT + 2.55));
      dummy.rotation.set(0, a, 0);
      dummy.updateMatrix();
      planks.setMatrixAt(pli++, dummy.matrix);
    }
  }
  planks.count = pli;
  planks.instanceMatrix.needsUpdate = true;
  scaffoldGroup.add(planks);
  scene.add(scaffoldGroup);

  // ── 5. PROGRESSIVE TIMBER CENTERING (CIMBRA — HYPOTHESIS!) ──
  const cimbraGroup = new THREE.Group();
  const cimbraMat = new THREE.MeshStandardMaterial({ map: textures.timberCedar.map, color: 0xc29356, roughness: 0.86, transparent: true, opacity: 0.88 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const ribArc = new THREE.Mesh(new THREE.TorusGeometry(R_IN - 0.55, 0.22, 6, 36, Math.PI * 0.44), cimbraMat);
    ribArc.position.set(0, 21.65, 0);
    ribArc.rotation.y = a;
    cimbraGroup.add(ribArc);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 23.0, 6), cimbraMat);
    post.position.set(Math.sin(a) * (R_IN - 5.2), 11.5, Math.cos(a) * (R_IN - 5.2));
    cimbraGroup.add(post);
  }
  for (const h of [12, 18, 25, 31, 36]) {
    const r = h <= 21.65 ? R_IN - 5.2 : Math.sqrt(Math.max(4, R_IN * R_IN - Math.pow(h - 21.65, 2))) - 0.65;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.18, 6, 48), cimbraMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = h;
    cimbraGroup.add(ring);
  }
  scene.add(cimbraGroup);

  // ── 6. ANIMATED ROMAN TREADWHEEL CRANE (INTERACTIVE HOIST!) ──
  const craneGroup = new THREE.Group();
  const cMast = new THREE.Mesh(new THREE.BoxGeometry(0.45, 21, 0.45), darkWoodMat);
  cMast.position.set(-2.4, 10.5, 0);
  cMast.rotation.z = -0.14;
  const cMast2 = cMast.clone();
  cMast2.position.x = 2.4;
  cMast2.rotation.z = 0.14;
  const jibPivot = new THREE.Group();
  jibPivot.position.set(0, 19.6, 0);
  const cBoom = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 15.5), woodMat);
  cBoom.position.set(0, 0, -4.5);
  cBoom.rotation.x = -0.22;
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 14, 6), new THREE.MeshStandardMaterial({ color: 0xc8b288, roughness: 0.95 }));
  const hoistedShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.73, 11.4, 20), pbrMat('column', textures.graniteGrey, { roughness: 0.4 }));
  hoistedShaft.rotation.z = Math.PI / 2;
  hoistedShaft.castShadow = true;
  const slingRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.08, 8, 24), bronzeMat);
  slingRing.rotation.y = Math.PI / 2;
  hoistedShaft.add(slingRing);
  jibPivot.add(cBoom, rope, hoistedShaft);
  craneGroup.add(cMast, cMast2, jibPivot);

  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(0, 3.6, 3.2);
  const wRim1 = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.18, 6, 24), woodMat);
  wRim1.rotation.y = Math.PI / 2;
  wRim1.position.x = -0.75;
  const wRim2 = wRim1.clone();
  wRim2.position.x = 0.75;
  wheelPivot.add(wRim1, wRim2);
  for (let s = 0; s < 8; s++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), darkWoodMat);
    const ang = (s / 8) * Math.PI * 2;
    sp.position.set(0, Math.sin(ang) * 2.75, Math.cos(ang) * 2.75);
    wheelPivot.add(sp);
  }
  craneGroup.add(wheelPivot);
  craneGroup.position.set(27, 0, 52);
  craneGroup.rotation.y = 0.72;
  tag(craneGroup, 'Grúa polyspastos [Gruista]');
  scene.add(craneGroup);
  interactables.push(craneGroup);

  // ── 7. REAL ROMAN SITE PROPS (AMPHORAE, LIME PIT, COLUMN STAGING, BENCHES, CART) ──
  const amphorae1 = buildAmphoraCluster(textures);
  amphorae1.position.set(-12.8, 0, 51.4);
  scene.add(amphorae1);
  const amphorae2 = buildAmphoraCluster(textures);
  amphorae2.position.set(13.5, 0, 52.8);
  amphorae2.rotation.y = 1.4;
  scene.add(amphorae2);

  const limePit = buildLimeMortarPit(woodMat, limeMat);
  limePit.position.set(-18.5, 0, 44.5);
  limePit.rotation.y = 0.18;
  tag(limePit, 'Balsa de cal y puzolana');
  scene.add(limePit);

  const colYard = buildColumnStagingYard(marbleMat, travMat, woodMat);
  colYard.position.set(19.5, 0, 62.5);
  colYard.rotation.y = -0.45;
  tag(colYard, 'Fuste de granito sobre rodillos');
  scene.add(colYard);

  // Sculptor & Artisan workbenches
  const sculptorBench = new THREE.Group();
  const sTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 1.4), woodMat);
  sTop.position.y = 0.92;
  const sBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.72, 14), marbleMat);
  sBlock.position.set(0, 1.38, 0);
  sculptorBench.add(sTop, sBlock);
  for (const [lx, lz] of [[-1.1, -0.5], [1.1, -0.5], [-1.1, 0.5], [1.1, 0.5]]) {
    const lg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.16), darkWoodMat);
    lg.position.set(lx, 0.45, lz);
    sculptorBench.add(lg);
  }
  sculptorBench.position.set(10, 0, 48);
  sculptorBench.rotation.y = -0.35;
  tag(sculptorBench, 'Banco de escultura [Fabricar]');
  scene.add(sculptorBench);
  interactables.push(sculptorBench);

  const artisanBench = new THREE.Group();
  const aTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 1.2), darkWoodMat);
  aTop.position.y = 0.88;
  const timberLog = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 2.8, 10), woodMat);
  timberLog.rotation.z = Math.PI / 2;
  timberLog.position.set(0, 1.15, 0);
  artisanBench.add(aTop, timberLog);
  artisanBench.position.set(-10, 0, 48);
  artisanBench.rotation.y = 0.32;
  tag(artisanBench, 'Banco de carpintería [Cimbra]');
  scene.add(artisanBench);
  interactables.push(artisanBench);

  const cartGroup = new THREE.Group();
  const cBed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 4.4), woodMat);
  cBed.position.y = 0.95;
  cartGroup.add(cBed);
  for (const [wx, wz] of [[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.16, 18), darkWoodMat);
    wh.rotation.z = Math.PI / 2;
    wh.position.set(wx, 0.7, wz);
    cartGroup.add(wh);
  }
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 2.2), travMat);
  cargo.position.set(0, 1.5, 0);
  cartGroup.add(cargo);
  cartGroup.position.set(-16, 0, 56);
  cartGroup.rotation.y = 0.45;
  tag(cartGroup, 'Plaustrum [Abastecer]');
  scene.add(cartGroup);
  interactables.push(cartGroup);

  const pallets = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 1.15, 2.2), pbrMat('bricks', textures.opusTestaceum, { roughness: 0.92 }), 10);
  [[-22, 46], [-25, 42], [-20, 40], [24, 44], [27, 40], [-12, 60], [16, 60], [31, 26], [-30, 22], [26, -28]].forEach(([px, pz], idx) => {
    dummy.position.set(px, 0.58, pz);
    dummy.rotation.set(0, idx * 0.4, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pallets.setMatrixAt(idx, dummy.matrix);
  });
  pallets.instanceMatrix.needsUpdate = true;
  pallets.castShadow = true;
  scene.add(pallets);

  onProgress?.(82);

  // ── 8. REAL 3D ARTICULATED ROMAN HUMANOIDS (ZERO 2D CARDBOARD!) ──
  const sharedNpcMats = { wood: woodMat, darkWood: darkWoodMat, bronze: bronzeMat, marble: marbleMat, iron: ironMat };
  const npcs: ArticulatedRomanNPC[] = [];
  const addNpc = (role: RomanRoleProp, x: number, z: number, ry = 0, radius = 0, angle = 0, speed = 0) => {
    const npc = buildRomanHumanoid(role, npcs.length, sharedNpcMats);
    npc.group.position.set(x, 0, z);
    npc.group.rotation.y = ry;
    npc.radius = radius;
    npc.angle = angle;
    npc.speed = speed;
    scene.add(npc.group);
    npcs.push(npc);
  };

  // Specialists standing grounded at real tools & benches
  addNpc('architect', 2.4, 54.0, 0);             // Apolodoro (facing player)
  addNpc('surveyor', 5.2, 52.8, -0.8);           // Mensor at Groma
  addNpc('surveyor', -5.6, 50.6, 1.1);           // Leveler at Chorobates
  addNpc('crane', 23.8, 53.0, -0.7);             // Crane man beside polyspastos
  addNpc('sculptor', 9.2, 48.6, 0.9);            // Sculptor tapping marble block
  addNpc('carpenter', -9.2, 48.8, -0.9);         // Carpenter at timber bench
  addNpc('mason', -16.8, 46.2, 0.4);             // Mason at lime pit
  addNpc('citizen', -14.2, 55.6, 0.6);           // Supplier beside ox-cart

  // 14 animated walking workers carrying timber beams & stone baskets around plaza
  const walkRoles: RomanRoleProp[] = [
    'carrierBeam', 'carrierBasket', 'citizen', 'carrierBasket', 'carrierBeam', 'mason',
    'carrierBeam', 'citizen', 'carrierBasket', 'carrierBeam', 'citizen', 'carrierBasket',
  ];
  walkRoles.forEach((wr, idx) => {
    const r = 34 + (idx % 3) * 4.5;
    const ang = (idx / walkRoles.length) * Math.PI * 2;
    const spd = (idx % 2 === 0 ? 1 : -1) * (0.045 + (idx % 4) * 0.01);
    const n = buildRomanHumanoid(wr, idx + 12, sharedNpcMats);
    n.walking = true;
    n.radius = r;
    n.angle = ang;
    n.speed = spd;
    n.group.position.set(Math.sin(ang) * r, 0, Math.cos(ang) * r);
    scene.add(n.group);
    npcs.push(n);
  });

  // ── 9. GHOST SOCKET BLUEPRINTS, OCULUS SHAFT, DUST MOTES & BURST VFX ──
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, wireframe: true, transparent: true, opacity: 0.36 });
  const ghostRing = new THREE.Mesh(new THREE.TorusGeometry(R_OUT - 3.0, 1.4, 8, 48), ghostMat);
  ghostRing.rotation.x = Math.PI / 2;
  ghostRing.position.y = 1.6;
  scene.add(ghostRing);

  const shaftMat = new THREE.MeshBasicMaterial({
    color: 0xffe6b3, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const oculusShaft = new THREE.Mesh(new THREE.CylinderGeometry(4.35, 11.8, 43.3, 32, 1, true), shaftMat);
  oculusShaft.position.set(1.4, 21.65, -2.2);
  oculusShaft.rotation.z = -0.14;
  oculusShaft.rotation.x = -0.09;
  scene.add(oculusShaft);

  const moteCount = 160;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const rad = Math.random() * 14;
    const ang = Math.random() * Math.PI * 2;
    motePos[i * 3] = Math.cos(ang) * rad;
    motePos[i * 3 + 1] = 2 + Math.random() * 38;
    motePos[i * 3 + 2] = Math.sin(ang) * rad;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const dustMotes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: 0xffe8b8, size: 0.2, transparent: true, opacity: 0.62, depthWrite: false }));
  scene.add(dustMotes);

  const burstCount = 52;
  const burstPos = new Float32Array(burstCount * 3);
  const burstVel: THREE.Vector3[] = Array.from({ length: burstCount }, () => new THREE.Vector3());
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  const burstMat = new THREE.PointsMaterial({ color: 0xf4cf84, size: 0.44, transparent: true, opacity: 0, depthWrite: false });
  scene.add(new THREE.Points(burstGeo, burstMat));
  let burstLife = 0;

  const triggerBuildBurst = (phase: BuilderPhaseId) => {
    const origins: Record<BuilderPhaseId, [number, number, number]> = {
      0: [4.2, 1.5, 53.0], 1: [0, 1.2, R_OUT], 2: [0, 11, R_OUT], 3: [COL_X[2], 12, ROW_Z[0]], 4: [0, 32, 0], 5: [0, 5, 22],
    };
    const [ox, oy, oz] = origins[phase];
    for (let i = 0; i < burstCount; i++) {
      burstPos[i * 3] = ox + (Math.random() - 0.5) * 4;
      burstPos[i * 3 + 1] = oy + (Math.random() - 0.5) * 2;
      burstPos[i * 3 + 2] = oz + (Math.random() - 0.5) * 4;
      burstVel[i].set((Math.random() - 0.5) * 9, 2.5 + Math.random() * 6, (Math.random() - 0.5) * 9);
    }
    burstGeo.attributes.position.needsUpdate = true;
    burstLife = 1.0;
  };

  const mistakeRing = new THREE.Mesh(
    new THREE.TorusGeometry(R_IN + 1.8, 0.72, 10, 64),
    new THREE.MeshBasicMaterial({ color: 0xff4545, transparent: true, opacity: 0.0 }),
  );
  mistakeRing.rotation.x = Math.PI / 2;
  mistakeRing.position.y = 26;
  scene.add(mistakeRing);

  const focusBeacon = new THREE.Mesh(
    new THREE.TorusGeometry(1.9, 0.08, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0xf4cf84, transparent: true, opacity: 0.7 }),
  );
  focusBeacon.rotation.x = Math.PI / 2;
  scene.add(focusBeacon);

  const raycaster = new THREE.Raycaster();
  let curPhase: BuilderPhaseId = 0;
  let curMistake = false;
  let craneHoistT = 0.25;
  let time = 0;
  let fpsSmooth = 60;
  let lastHovered: string | null = null;
  let lastPose = { x: 2.2, y: 1.72, z: 60.5, az: 0.02, pitch: 0.04, fov: 52 };

  const setCraneHoist = (t: number) => {
    craneHoistT = THREE.MathUtils.clamp(t, 0, 1);
  };

  const setPhaseState = (
    phase: BuilderPhaseId,
    stepRatio: number,
    mistakeActive: boolean,
    focusElement: WheelElementId | null,
    activeRole: BuilderRoleId,
  ) => {
    curPhase = phase;
    const clamped = THREE.MathUtils.clamp(stepRatio, 0, 1);
    curMistake = mistakeActive;

    surveyGroup.visible = phase <= 1;
    earthPad.visible = phase <= 1;
    foundGroup.visible = phase >= 1 && phase <= 4;
    foundMesh.scale.y = phase === 1 ? Math.max(0.18, clamped) : 1.0;

    drumClip.constant = phase < 2 ? -0.5 : phase === 2 ? 2.5 + clamped * 24.5 : 32;
    layers.drumWalls.visible = phase >= 2;
    layers.relievingArches.visible = phase >= 2;
    layers.interiorOrder.visible = phase >= 5 || (phase >= 2 && clamped > 0.5);

    layers.porticoOrder.visible = phase >= 3;
    layers.porticoOrder.position.y = phase === 3 ? -8 * (1 - clamped) : 0;
    layers.roofTrusses.visible = phase >= 4 || (phase === 3 && clamped > 0.7);
    layers.roofBattens.visible = phase >= 5;
    layers.roofTiles.visible = phase >= 5;

    layers.domeShell.visible = phase >= 4;
    layers.domeCoffers.visible = phase >= 4;
    domeClip.constant = phase < 4 ? 20 : phase === 4 ? 22 + clamped * 23.5 : 46;
    cimbraGroup.visible = phase === 4;
    cimbraMat.opacity = phase === 4 ? 0.85 - clamped * 0.22 : 0;

    layers.floorPlan.visible = phase >= 5;
    oculusShaft.visible = phase >= 4;
    dustMotes.visible = phase >= 4;
    shaftMat.opacity = phase >= 5 ? 0.14 : 0.08;

    scaffoldGroup.visible = phase >= 1 && phase <= 4;
    craneGroup.visible = phase >= 1 && phase <= 4;
    cartGroup.visible = phase <= 4;
    pallets.visible = phase <= 4;
    colYard.visible = phase <= 3;

    ghostRing.visible = clamped < 1;
    if (phase === 0) { ghostRing.position.set(0, 0.4, 0); ghostRing.scale.set(0.86, 0.86, 0.35); }
    else if (phase === 1) { ghostRing.position.set(0, 1.3, 0); ghostRing.scale.set(1.0, 1.0, 0.8); }
    else if (phase === 2) { ghostRing.position.set(0, 4 + clamped * 16, 0); ghostRing.scale.set(1.0, 1.0, 1.4); }
    else if (phase === 3) { ghostRing.position.set(0, 10, ROW_Z[0]); ghostRing.scale.set(0.32, 0.32, 2.0); }
    else if (phase === 4) { ghostRing.position.set(0, 25 + clamped * 15, 0); ghostRing.scale.set(0.75 - clamped * 0.4, 0.75 - clamped * 0.4, 1.0); }
    else { ghostRing.position.set(0, 0.8, 36); ghostRing.scale.set(0.45, 0.45, 0.35); }

    const roleBeacons: Record<BuilderRoleId, [number, number, number]> = {
      constructor: [2.4, 0.05, 54], proveedor: [-16, 0.05, 56], artesano: [-10, 0.05, 48], gruista: [27, 0.05, 52], escultor: [10, 0.05, 48],
    };
    const wheelBeacons: Record<WheelElementId, [number, number, number]> = {
      groma: [4.2, 0.05, 53.0], ladrillo: [-22, 0.05, 46], columna: [COL_X[2], 0.05, ROW_Z[0]], capitel: [0, 14.5, ROW_Z[0]], cimbra: [0, 21.8, 0], grua: [27, 0.05, 52], carro: [-16, 0.05, 56],
    };
    const target = focusElement ? wheelBeacons[focusElement] : roleBeacons[activeRole];
    focusBeacon.position.set(target[0], target[1], target[2]);
    mistakeRing.position.y = phase === 1 ? 1.2 : phase === 2 ? 12.5 : 27.5;
  };

  setPhaseState(0, 0, false, null, 'constructor');
  onProgress?.(100);

  let rayTick = 0;

  const render = (dt: number, pose: { x: number; y: number; z: number; az: number; pitch: number; fov: number }) => {
    if (disposed) return;
    const step = Math.min(dt, 0.05);
    time += step;
    if (step > 0.001) fpsSmooth = fpsSmooth * 0.92 + (1 / step) * 0.08;
    lastPose = pose;

    camera.position.set(pose.x, pose.y, pose.z);
    camera.rotation.set(pose.pitch, pose.az, 0);
    if (Math.abs(camera.fov - pose.fov) > 0.05) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }

    // Center-screen raycast tooltip (every ~0.12s for silky performance)
    rayTick += step;
    if (rayTick > 0.12) {
      rayTick = 0;
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
      const hits = raycaster.intersectObjects(interactables, true);
      lastHovered = hits.length > 0 && hits[0].distance < 36 ? (hits[0].object.userData.elementId as string ?? null) : null;
    }

    // Interactive treadwheel crane hoist animation
    if (craneGroup.visible) {
      wheelPivot.rotation.x += step * (curPhase === 3 ? 0.65 : 0.18);
      const shaftY = 2.4 + craneHoistT * 11.2 + Math.sin(time * 0.85) * 0.25;
      hoistedShaft.position.set(0, shaftY - 19.6, -10.5);
      hoistedShaft.rotation.y = Math.sin(time * 0.55) * 0.08;
      jibPivot.rotation.y = (craneHoistT - 0.3) * 0.45;
      const ropeLen = Math.max(1.5, 19.6 - shaftY);
      rope.scale.y = ropeLen / 14;
      rope.position.set(0, -ropeLen / 2, -10.5);
    }

    // Animate all articulated 3D Roman NPCs (real leg/arm stride, sculpting hammer, talk!)
    for (const npc of npcs) {
      if (npc.walking) {
        npc.angle += npc.speed * step;
        const wx = Math.sin(npc.angle) * npc.radius;
        const wz = Math.cos(npc.angle) * npc.radius;
        const stride = Math.sin(time * 5.2 + npc.phase);
        const bob = Math.abs(stride) * 0.045;
        npc.group.position.set(wx, bob, wz);
        npc.group.rotation.y = npc.angle + (npc.speed > 0 ? Math.PI / 2 : -Math.PI / 2);
        npc.leftLeg.rotation.x = stride * 0.44;
        npc.rightLeg.rotation.x = -stride * 0.44;
        npc.leftArm.rotation.x = -stride * 0.28 - 0.35;
      } else if (npc.workAnim === 'hammer') {
        npc.rightArm.rotation.x = -0.85 + Math.sin(time * 6.5 + npc.phase) * 0.42;
      } else if (npc.workAnim === 'talk') {
        npc.group.rotation.y = Math.atan2(pose.x - npc.group.position.x, pose.z - npc.group.position.z);
        npc.headGroup.rotation.x = Math.sin(time * 1.4) * 0.06;
        npc.rightArm.rotation.x = -0.62 + Math.sin(time * 2.1) * 0.14;
      }
    }

    if (dustMotes.visible) dustMotes.rotation.y += step * 0.035;
    if (ghostRing.visible) ghostMat.opacity = 0.22 + Math.sin(time * 3.1) * 0.13;
    const s = 1 + Math.sin(time * 4.0) * 0.07;
    focusBeacon.scale.set(s, s, 1);
    (mistakeRing.material as THREE.MeshBasicMaterial).opacity = curMistake ? 0.38 + Math.sin(time * 6.5) * 0.24 : 0;

    if (burstLife > 0) {
      burstLife = Math.max(0, burstLife - step * 1.15);
      for (let i = 0; i < burstCount; i++) {
        burstPos[i * 3] += burstVel[i].x * step;
        burstPos[i * 3 + 1] += burstVel[i].y * step;
        burstPos[i * 3 + 2] += burstVel[i].z * step;
        burstVel[i].y -= 9.5 * step;
      }
      burstGeo.attributes.position.needsUpdate = true;
      burstMat.opacity = burstLife;
    }

    renderer.render(scene, camera);
  };

  const resize = (w: number, h: number) => {
    if (disposed || w < 10 || h < 10) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const getTelemetry = (): BuilderTelemetry => ({
    x: lastPose.x,
    z: lastPose.z,
    az: lastPose.az,
    fps: Math.round(fpsSmooth),
    rendererLabel,
    webgpuAvailable,
    insideRotunda: Math.hypot(lastPose.x, lastPose.z) < R_IN - 0.5,
    hoveredTarget: lastHovered,
  });

  const dispose = () => {
    disposed = true;
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mat) => mat?.dispose?.());
      }
    });
    textures.dispose();
    if (envTex) envTex.dispose();
    if (skyTex) skyTex.dispose();
    pmrem.dispose();
    renderer.dispose();
  };

  return { render, resize, setPhaseState, setCraneHoist, triggerBuildBurst, getTelemetry, dispose };
}

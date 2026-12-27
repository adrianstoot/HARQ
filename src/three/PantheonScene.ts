import { VisitControls } from './VisitControls';
import { attachGeoreferencedBasePlane } from './shared/georeferencedBasePlane';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { buildPantheonInterior } from './pantheonInterior';
import { buildPantheonPavement } from './pantheonPavement';
import { buildPantheonPiazza } from './pantheonPiazza';
import { batchPantheon } from './pantheonDetails';
import { PantheonOptics } from './pantheonOptics';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { AtticEraMode, PantheonCameraPreset, PantheonLayerKey } from '@/types/harq';
import { PANTHEON_ELEMENTS } from '@/data/pantheon';
import { createPantheonTextureLibrary, finishSurface, PantheonTextureLibrary, PBRTextureSet } from './pantheonTextures';
import {
  createAtticDrumGeometry,
  createCarvedCofferedDomeGeometry,
  createCarvedLowerDrumGeometry,
  createExteriorDomeAndStepRings,
  lowerDrumPlan,
  SURVEY,
} from './pantheonGeometry';
import { buildRotundaWall, buildBrickArches, getDomeSection } from './pantheonDome';

export type RenderMode = 'material' | 'maqueta';

export interface PantheonSceneOptions {
  theme: 'dark' | 'light';
  quality: 'ultra' | 'balanced';
  onReady?: () => void;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
}

const R_IN = SURVEY.rIn;
const R_OUT = SURVEY.rOut;
const H_ORD = SURVEY.hOrder;
const H_SPR = SURVEY.hSpringing;
const R_OC = SURVEY.rOculus;
const PODIUM = SURVEY.podiumH;

import { buildPantheonPortico, buildPantheonRoof, COL_X, ROW_Z } from './pantheonPortico';

const SELECT_COLOR = new THREE.Color(0xcbd5e1);

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class PantheonScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private labelRenderer: CSS2DRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private downPos = { x: 0, y: 0 };
  private opts: PantheonSceneOptions;

  private textures: PantheonTextureLibrary;
  private sky?: THREE.DataTexture;
  private skyReady: Promise<void>;
  private reflection = new THREE.WebGLRenderTarget(1024, 576, {
    type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter,
  });
  private mirror = { value: this.reflection.texture };
  private mirrorIntensity = { value: 0 };
  private reflectCam = new THREE.PerspectiveCamera();
  private dirty = true;
  private ready = false;
  private materialMode = true;
  private inside = false;
  private photo = false;
  private preset: PantheonCameraPreset = 'orbit';
  private lastPick = 0;
  private motionEnd = 0;
  private firstFrame = true;

  private root = new THREE.Group();
  private layers: Record<PantheonLayerKey, THREE.Group> = {} as Record<PantheonLayerKey, THREE.Group>;
  private pickables: THREE.Object3D[] = [];
  private elementMaterials = new Map<string, THREE.MeshStandardMaterial[]>();
  private originalMatProps = new Map<
    THREE.MeshStandardMaterial,
    { color: number; map: THREE.Texture | null; bumpMap: THREE.Texture | null; roughnessMap: THREE.Texture | null; roughness: number; metalness: number }
  >();

  private atticHadrianicGroup = new THREE.Group();
  private atticBaroqueGroup = new THREE.Group();
  private foundationMesh!: THREE.Mesh;

  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private interiorOculusLight: THREE.PointLight;
  private interiorBounceLight: THREE.PointLight;
  private porticoFillLight: THREE.PointLight;
  private optics: PantheonOptics | null;
  private grid: THREE.Group;
  private planDrawing: THREE.Group;
  private planMass = new THREE.Group();
  private piazza: THREE.Group;
  private dimsGroup = new THREE.Group();
  private pocheGroup = new THREE.Group();
  private ground: THREE.Mesh;

  private clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  private planPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1.4);
  private planCut = false;
  private lensFov = 39;
  private sectionOn = false;
  private extrusion = 1;
  private hovered: string | null = null;
  private selected: string | null = null;
  private tween: { from: THREE.Vector3; to: THREE.Vector3; tFrom: THREE.Vector3; tTo: THREE.Vector3; start: number; dur: number } | null = null;
  private resizeObs: ResizeObserver;
  private disposed = false;
  public readonly visit: VisitControls;

  constructor(container: HTMLElement, opts: PantheonSceneOptions) {
    this.container = container;
    this.opts = opts;

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 600;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.localClippingEnabled = true;
    this.optics = this.renderer.extensions.has('EXT_color_buffer_float') ?
      new PantheonOptics(opts.quality === 'ultra') : null;
    container.appendChild(this.renderer.domElement);

    this.skyReady = new RGBELoader().loadAsync('assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr')
      .then(sky => {
        if (this.disposed) { sky.dispose(); return; }
        sky.mapping = THREE.EquirectangularReflectionMapping;
        this.sky = sky;
        this.scene.environment = sky;
        this.scene.environmentIntensity = .38;
        this.setTheme(this.opts.theme);
      }).catch(e => console.warn('Pantheon HDR', e));

    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(w, h);
    Object.assign(this.labelRenderer.domElement.style, { position: 'absolute', top: '0', left: '0', pointerEvents: 'none' });
    container.appendChild(this.labelRenderer.domElement);

    this.camera = new THREE.PerspectiveCamera(39, w / h, .08, 650);
    this.camera.position.set(63, 37, 100);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 17.6, 9);
    this.controls.addEventListener('change', this.invalidate);
    this.controls.addEventListener('start', this.cancelTween);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 300;
    this.controls.maxPolarAngle = Math.PI * 0.495;

    // ─── LIGHTING RIG (Exterior Sun + Realistic Interior Indirect Bounce + Portico Fill) ───
    this.hemi = new THREE.HemisphereLight(0xeef2f8, 0x4b433b, 0.65);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff8ee, 2.7);
    this.sun.castShadow = true;
    const sc = this.sun.shadow.camera as THREE.OrthographicCamera;
    sc.left = -48; sc.right = 48; sc.top = 53; sc.bottom = -48; sc.near = 70; sc.far = 245;
    this.sun.shadow.mapSize.set(opts.quality === 'ultra' ? 4096 : 2048, opts.quality === 'ultra' ? 4096 : 2048);
    this.sun.shadow.bias = -0.00007;
    this.sun.shadow.normalBias = 0.018;
    this.scene.add(this.sun, this.sun.target);
    this.sun.target.position.set(0, 0, 12);

    // Interior Zenithal Sky Light (physically calibrated for crisp chiaroscuro without overexposure!)
    this.interiorOculusLight = new THREE.PointLight(0xeef4ff, 78, 72, 1.35);
    this.interiorOculusLight.position.set(0, 36.5, 0);
    this.scene.add(this.interiorOculusLight);

    // Interior Marble Floor Bounce Light (subtle warm-neutral diffuse fill on lower order & aediculae)
    this.interiorBounceLight = new THREE.PointLight(0xfff1dc, 48, 58, 1.45);
    this.interiorBounceLight.position.set(0, 8.2, 0);
    this.scene.add(this.interiorBounceLight);

    const sanctuary = new THREE.PointLight(0xffcc88, 42, 12, 1.55);
    sanctuary.position.set(-1.9, 6.7, -19.3);
    const altar = new THREE.PointLight(0xffe6bb, 14, 6, 1.72);
    altar.position.set(1.3, 5.2, -23.6);
    this.scene.add(sanctuary, altar);

    // Soft Portico Under-Ceiling Fill
    this.porticoFillLight = new THREE.PointLight(0xffebcc, 84, 36, 1.42);
    this.porticoFillLight.position.set(-6, 11.5, 60);
    this.scene.add(this.porticoFillLight);

    this.textures = createPantheonTextureLibrary();
    Promise.all([this.skyReady, this.textures.ready]).then(() => {
      if (!this.disposed) {
        this.ready = true;
        this.relight();
      }
    });

    // Piazza ground plane
    const stones = this.textures.sanpietrini;
    const plaza = new THREE.MeshStandardMaterial({ map: stones.map, bumpMap: stones.bumpMap, bumpScale: .26, roughness: .51 });
    finishSurface(plaza, stones, this.textures);
    plaza.transparent = true;
    const plane = new THREE.PlaneGeometry(1100, 1100);
    const uv = plane.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 428, uv.getY(i) * 428);
    this.ground = new THREE.Mesh(plane, plaza);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -0.10;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);
    this.piazza = buildPantheonPiazza(this.textures);
    this.scene.add(this.piazza);

    this.grid = this.buildGrid();
    this.scene.add(this.grid);

    this.scene.add(this.root);
    this.buildAllLayers();
    const separate = new Set<THREE.Object3D>([this.atticHadrianicGroup, this.atticBaroqueGroup, this.foundationMesh]);
    Object.values(this.layers).forEach(layer => batchPantheon(layer, separate));
    batchPantheon(this.atticHadrianicGroup, new Set());
    batchPantheon(this.atticBaroqueGroup, new Set());
    this.pickables = [];
    this.root.traverse(o => {
      if (o instanceof THREE.Mesh && o.userData.elementId) this.pickables.push(o);
    });

    this.planDrawing = this.buildPlanDrawing();
    this.scene.add(this.planDrawing);
    const fill = new THREE.MeshBasicMaterial({ color:0x967353, side:THREE.DoubleSide });
    const plan = new THREE.ShapeGeometry(lowerDrumPlan()).rotateX(-Math.PI/2);
    this.planMass.add(new THREE.Mesh(plan, fill));
    const shaft = new THREE.CircleGeometry(.74, 48).rotateX(-Math.PI/2);
    ROW_Z.forEach((z,i) => {
      for (const x of i===0 ? COL_X : [COL_X[0],COL_X[2],COL_X[5],COL_X[7]]) {
        const disc = new THREE.Mesh(shaft,fill);
        disc.position.set(x,0,z);
        this.planMass.add(disc);
      }
    });
    this.scene.add(this.planMass);

    this.buildStratifiedSectionPoche();
    this.pocheGroup.visible = false;
    this.scene.add(this.pocheGroup);

    this.buildDimensions();
    this.scene.add(this.dimsGroup);

    this.setTheme(opts.theme);
    this.setSunHour(11.5);
    this.setExtrusion(1);
    this.setAtticEra('baroque18');
    this.setLayerVisible('analyticSphere', false);
    this.setCameraPreset('facade');
    this.camera.position.copy(this.tween!.to);
    this.controls.target.copy(this.tween!.tTo);
    this.tween = null;
    this.controls.update();

    // Events
    const el = this.renderer.domElement;
    el.addEventListener('pointermove', this.onPointerMove);
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointerup', this.onPointerUp);

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);

    this.visit = new VisitControls(this.renderer,this.camera,this.controls,45,()=>this.relight());
    this.renderer.setAnimationLoop(this.loop);
  }

  // ───────────────────────────── PBR MATERIAL FACTORY ─────────────────────────────
  private pbrMat(
    elementId: string,
    texSet: PBRTextureSet | null,
    opts: {
      color?: number;
      roughness?: number;
      metalness?: number;
      bumpScale?: number;
      side?: THREE.Side;
      map?: THREE.Texture;
    } = {},
  ): THREE.MeshStandardMaterial {
    const color = opts.color ?? 0xffffff;
    const roughness = opts.roughness ?? 0.65;
    const metalness = opts.metalness ?? 0.0;
    const map = opts.map ?? texSet?.map ?? null;
    const bumpMap = texSet?.bumpMap ?? null;
    const roughnessMap = texSet?.roughnessMap ?? null;

    const m = new THREE.MeshStandardMaterial({
      color,
      map,
      bumpMap,
      bumpScale: opts.bumpScale ?? 0.08,
      roughnessMap,
      roughness,
      metalness,
      side: opts.side ?? THREE.DoubleSide,
    });

    const list = this.elementMaterials.get(elementId) ?? [];
    if (texSet) {
      const mirror = elementId === 'floor';
      finishSurface(m, texSet, this.textures, mirror ? this.mirror : undefined, mirror ? this.mirrorIntensity : undefined);
    }
    list.push(m);
    this.elementMaterials.set(elementId, list);
    this.originalMatProps.set(m, { color, map, bumpMap, roughnessMap, roughness, metalness });
    return m;
  }

  private tag<T extends THREE.Object3D>(obj: T, elementId: string, cast = true, receive = true): T {
    obj.traverse((o) => {
      o.userData.elementId = elementId;
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = cast;
        o.receiveShadow = receive;
      }
    });
    this.pickables.push(obj);
    return obj;
  }

  // ───────────────────────────── BUILD ALL LAYERS ─────────────────────────────
  private buildAllLayers() {
    const keys: PantheonLayerKey[] = [
      'roofTiles',
      'roofBattens',
      'roofTrusses',
      'porticoOrder',
      'drumWalls',
      'interiorOrder',
      'relievingArches',
      'domeShell',
      'domeCoffers',
      'floorPlan',
      'analyticSphere',
    ];
    keys.forEach((k) => {
      const g = new THREE.Group();
      g.name = k;
      this.layers[k] = g;
      this.root.add(g);
    });

    this.buildDrumAndFoundation();
    this.buildInteriorOrderAndAttic();
    this.buildThreeTierRelievingArches();
    this.buildDomeAndCarvedCoffers();
    this.buildFloorAndSphere();
    this.buildPorticoAndIntermediateBlock();
    this.buildDetailedPorticoRoof();
    attachGeoreferencedBasePlane(this.scene, 'panteon');
  }

  // ─── 1. CARVED ROTUNDA DRUM, EXTERIOR CORNICES & ANNULAR FOUNDATION ───
  private buildDrumAndFoundation() {
    const L = this.layers.drumWalls;
    const brickMat = this.pbrMat('drum', this.textures.opusTestaceum, { roughness: 0.94, bumpScale: 0.026 });
    const travMat = this.pbrMat('drum', this.textures.travertine, { roughness: 0.83, bumpScale: 0.016, color: 0xd7c6af });
    brickMat.vertexColors = travMat.vertexColors = true;

    const lower = createCarvedLowerDrumGeometry();
    const upper = createAtticDrumGeometry();
    const { facade, cornices } = buildRotundaWall(SURVEY, lower, upper);
    for (const geo of [lower, upper, facade]) L.add(this.tag(new THREE.Mesh(geo, brickMat), 'drum'));
    L.add(this.tag(new THREE.Mesh(cornices, travMat), 'drum'));

    // Annular Concrete Foundation Ring (7.3 m wide × 4.5 m deep below y=0, shown in Section Cut / Foundation study)
    const foundShape = new THREE.Shape();
    foundShape.absarc(0, 0, R_OUT + 0.55, 0, Math.PI * 2, false);
    const foundHole = new THREE.Path();
    foundHole.absarc(0, 0, R_OUT + 0.55 - SURVEY.foundationW, 0, Math.PI * 2, true);
    foundShape.holes.push(foundHole);
    const foundGeo = new THREE.ExtrudeGeometry(foundShape, { depth: SURVEY.foundationD, bevelEnabled: false, curveSegments: 96 });
    foundGeo.rotateX(-Math.PI / 2);
    foundGeo.translate(0, -SURVEY.foundationD, 0);
    const foundMat = this.pbrMat('drum', this.textures.travertine, { color: 0x9b9286, roughness: 0.94 });
    this.foundationMesh = new THREE.Mesh(foundGeo, foundMat);
    this.foundationMesh.visible = false; // Automatically revealed in Section Cut mode!
    L.add(this.tag(this.foundationMesh, 'drum'));
  }

  // ─── 2. TRUE INTERIOR ORDER: 7 EXEDRAE, FLUTED COLUMNS, 8 AEDICULAE & DUAL-ERA ATTIC ───
  private buildInteriorOrderAndAttic() {
    this.atticHadrianicGroup.name = 'atticHadrianic';
    this.atticBaroqueGroup.name = 'atticBaroque';
    buildPantheonInterior(this.layers.interiorOrder, this.atticHadrianicGroup, this.atticBaroqueGroup,
      this.textures, this.pbrMat.bind(this), this.tag.bind(this));
  }

  // ─── 3. TRUE 3-TIER STRUCTURAL BRICK RELIEVING ARCHES (PENETRATING THE 6.2M WALL!) ───
  private buildThreeTierRelievingArches() {
    const mat = this.pbrMat('arches', this.textures.erodedBrick, {
      color: 0xe7d2c2, roughness: 0.95, bumpScale: 0.025,
    });
    mat.vertexColors = true;
    const arches = new THREE.Mesh(buildBrickArches(SURVEY), mat);
    this.layers.relievingArches.add(this.tag(arches, 'arches'));
  }

  private buildDomeAndCarvedCoffers() {
    const shell = this.layers.domeShell;
    const stucco = this.pbrMat('dome', this.textures.concreteStucco, { roughness: 0.94, bumpScale: 0.024 });
    const coffer = this.pbrMat('coffers', this.textures.concreteStucco, { roughness: 0.94, bumpScale: 0.024 });
    const stone = this.pbrMat('steps', this.textures.travertine, { color: 0xbeb3a4, roughness: 0.9, bumpScale: 0.018 });
    const brick = this.pbrMat('steps', this.textures.erodedBrick, { roughness: 0.94, bumpScale: 0.022 });
    const lead = this.pbrMat('dome', this.textures.leadRoof, { roughness: 0.88, metalness: 0.27, bumpScale: 0.02 });
    const bronze = this.pbrMat('oculus', this.textures.bronzeAged, { roughness: 0.41, metalness: 0.67, bumpScale: 0.009 });
    const liner = this.pbrMat('oculus', this.textures.opusTestaceum, { roughness: 0.9, bumpScale: 0.018 });
    for (const m of [stucco, coffer, stone, brick, lead, bronze, liner]) m.vertexColors = true;

    const { ribsAndCrownGeo, cofferStepsGeo } = createCarvedCofferedDomeGeometry();
    shell.add(this.tag(new THREE.Mesh(ribsAndCrownGeo, stucco), 'dome'));
    this.layers.domeCoffers.add(this.tag(new THREE.Mesh(cofferStepsGeo, coffer), 'coffers'));

    const roof = createExteriorDomeAndStepRings();
    shell.add(
      this.tag(new THREE.Mesh(roof.stepRingsGeo, stone), 'steps'),
      this.tag(new THREE.Mesh(roof.risersGeo, brick), 'steps'),
      this.tag(new THREE.Mesh(roof.leadSaucerGeo, lead), 'dome'),
      this.tag(new THREE.Mesh(roof.oculusMetalGeo, bronze), 'oculus'),
      this.tag(new THREE.Mesh(roof.oculusRevealGeo, liner), 'oculus'),
    );
  }

  // ─── 5. OPUS SECTILE PAVEMENT & INSCRIBED SPHERE ───
  private buildFloorAndSphere() {
    buildPantheonPavement(this.layers.floorPlan, this.textures, this.pbrMat.bind(this), this.tag.bind(this));

    // Analytic Inscribed 43.30 m Sphere (Ø = H)
    const sph = new THREE.Mesh(
      new THREE.SphereGeometry(R_IN - 0.08, 48, 28),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true, transparent: true, opacity: 0.24 }),
    );
    sph.position.y = H_SPR;
    sph.userData.elementId = 'sphere';
    this.pickables.push(sph);
    this.layers.analyticSphere.add(sph);
  }

  // ─── 6. OCTASTYLE PORTICO, SCULPTED CORINTHIAN CAPITALS, INTERMEDIATE BLOCK & BRONZE PORTAL ───
  private buildPorticoAndIntermediateBlock() {
    buildPantheonPortico(this.layers, this.textures, this.pbrMat.bind(this), this.tag.bind(this));
  }

  private buildDetailedPorticoRoof() {
    buildPantheonRoof(this.layers, this.textures, this.pbrMat.bind(this), this.tag.bind(this));
  }

  // ─── 8. STRATIFIED AXIAL SECTION POCHÉ (LYNNE LANCASTER'S 6 CONCRETE STRATA!) ───
  private buildStratifiedSectionPoche() {
    const stratMat = new THREE.MeshBasicMaterial({
      map: this.textures.concreteStratigraphy,
      side: THREE.DoubleSide,
    });

    const addStratifiedPolygon = (pts: [number, number][]) => {
      // pts are [worldZ, worldY] on the axial section cut x = 0
      const sh = new THREE.Shape();
      pts.forEach(([z, y], i) => (i === 0 ? sh.moveTo(z, y) : sh.lineTo(z, y)));
      sh.closePath();
      const geo = new THREE.ShapeGeometry(sh);
      // Map UV.y strictly to world elevation [-4.5 .. 44.5] so all 6 strata align across every wall!
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const wz = pos.getX(i);
        const wy = pos.getY(i);
        uv.setXY(i, (wz + 40) / 80, (wy + 4.5) / 49.0);
      }
      uv.needsUpdate = true;
      const mesh = new THREE.Mesh(geo, stratMat);
      mesh.rotation.y = -Math.PI / 2; // maps shape (x=worldZ, y=worldY) -> world (0, worldY, worldZ)
      mesh.position.x = -0.025;
      this.pocheGroup.add(mesh);
    };

    const outerFoot = R_OUT + 0.55;
    const innerFoot = outerFoot - SURVEY.foundationW;
    const depth = SURVEY.foundationD;

    // Follow the conch of the apse and cut the central coffer of each row.
    const south: [number, number][] = [
      [-outerFoot, -depth], [-innerFoot, -depth], [-innerFoot, 0],
      [-25.89, 0], [-25.89, H_ORD],
    ];
    for (let i = 1; i <= 24; ++i) {
      const a = i * Math.PI / 48;
      south.push([-21.64 - 4.25 * Math.cos(a), H_ORD + 4.25 * Math.sin(a)]);
    }
    south.push([-R_IN, H_SPR], ...getDomeSection(SURVEY, -1), [-R_OUT, 0], [-outerFoot, 0]);
    addStratifiedPolygon(south);
    addStratifiedPolygon([[innerFoot, -depth], [outerFoot, -depth], [outerFoot, 0], [innerFoot, 0]]);

    // Keep the passage open all the way through to the bronze doors.
    addStratifiedPolygon([
      [R_IN, 16.35], [R_IN, H_SPR], ...getDomeSection(SURVEY, 1),
      [R_OUT, 28.9], [31.50, 28.9], [31.50, 12.70], [R_OUT, 12.70], [R_OUT, 16.35],
    ]);
    addStratifiedPolygon([[outerFoot, -0.18], [48.15, -0.18], [48.15, 0], [outerFoot, 0]]);
  }

  // ───────────────────────────── CAD HELPERS (GRID, 2D PLAN, OCULUS BEAM, DIMENSIONS) ─────────────────────────────
  private buildGrid() {
    const g = new THREE.Group();
    const fine = new THREE.GridHelper(170, 170, 0x000000, 0x000000);
    (fine.material as THREE.LineBasicMaterial).transparent = true;
    (fine.material as THREE.LineBasicMaterial).opacity = 0.045;
    const major = new THREE.GridHelper(170, 34, 0x000000, 0x000000);
    (major.material as THREE.LineBasicMaterial).transparent = true;
    (major.material as THREE.LineBasicMaterial).opacity = 0.11;
    fine.position.y = major.position.y = -.09;
    g.add(fine, major);

    const axMat = new THREE.LineDashedMaterial({ color: 0x94a3b8, dashSize: 1.4, gapSize: 0.9, transparent: true, opacity: 0.45 });
    const ax1 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-80, 0.02, 0), new THREE.Vector3(80, 0.02, 0)]), axMat);
    const ax2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.02, -80), new THREE.Vector3(0, 0.02, 80)]), axMat);
    ax1.computeLineDistances();
    ax2.computeLineDistances();
    ax1.position.y = ax2.position.y = -.105;
    g.add(ax1, ax2);
    return g;
  }

  private buildPlanDrawing() {
    const g = new THREE.Group();
    const mat = new THREE.LineBasicMaterial({ color: 0x111111 });
    const y = 0.08;
    const circle = (r: number, cx = 0, cz = 0, n = 128) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        pts.push(new THREE.Vector3(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r));
      }
      return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
    };
    const rect = (x0: number, z0: number, x1: number, z1: number) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(x0, y, z0),
          new THREE.Vector3(x1, y, z0),
          new THREE.Vector3(x1, y, z1),
          new THREE.Vector3(x0, y, z1),
          new THREE.Vector3(x0, y, z0),
        ]),
        mat,
      );
    g.add(circle(R_IN), circle(R_OUT), circle(R_OC, 0, 0, 64));
    g.add(rect(-17.1, 22, 17.1, 31.5), rect(-17.1, 31.5, 17.1, 48.15));
    COL_X.forEach((x) => g.add(circle(0.74, x, ROW_Z[0], 24)));
    [ROW_Z[1], ROW_Z[2]].forEach((z) => [COL_X[0], COL_X[2], COL_X[5], COL_X[7]].forEach((x) => g.add(circle(0.74, x, z, 24))));
    return g;
  }

  // Dimension annotations stay outside the WebGL export.

  private label(text: string, pos: THREE.Vector3) {
    const div = document.createElement('div');
    div.className = 'harq-dim-label';
    div.textContent = text;
    const obj = new CSS2DObject(div);
    obj.position.copy(pos);
    return obj;
  }

  private dimLine(a: THREE.Vector3, b: THREE.Vector3, text: string, labelOffset = new THREE.Vector3()) {
    const mat = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.72, depthTest: false });
    const dir = b.clone().sub(a).normalize();
    const perp = new THREE.Vector3(-dir.y, dir.x, 0).multiplyScalar(0.8);
    if (Math.abs(dir.y) < 0.01 && Math.abs(dir.x) < 0.01) perp.set(0.8, 0, 0);
    const pts = [a, b, a.clone().add(perp), a.clone().sub(perp), b.clone().add(perp), b.clone().sub(perp)];
    const seg = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), mat);
    seg.renderOrder = 10;
    this.dimsGroup.add(seg);
    this.dimsGroup.add(this.label(text, a.clone().add(b).multiplyScalar(0.5).add(labelOffset)));
  }

  private buildDimensions() {
    const en = typeof document !== 'undefined' && document.documentElement.lang === 'en';
    this.dimLine(new THREE.Vector3(-R_IN, 49, 0), new THREE.Vector3(R_IN, 49, 0), en ? 'Ø int. 43.30 m' : 'Ø int. 43,30 m', new THREE.Vector3(0, 1.4, 0));
    this.dimLine(new THREE.Vector3(-33.5, 0, 0), new THREE.Vector3(-33.5, 2 * R_IN, 0), en ? 'H 43.30 m' : 'H 43,30 m', new THREE.Vector3(-1.8, 0, 0));
    this.dimLine(new THREE.Vector3(-R_OC, 46.6, 0), new THREE.Vector3(R_OC, 46.6, 0), en ? 'Oculus Ø 8.90 m' : 'Óculo Ø 8,90 m', new THREE.Vector3(0, 1.3, 0));
    this.dimLine(new THREE.Vector3(19.6, PODIUM + SURVEY.colBaseH, ROW_Z[0]), new THREE.Vector3(19.6, PODIUM + SURVEY.colBaseH + SURVEY.colShaftH, ROW_Z[0]), en ? 'Shaft 11.70 m' : 'Fuste 11,70 m', new THREE.Vector3(2.5, 0, 0));
    this.dimLine(new THREE.Vector3(-17.1, 0, 51.8), new THREE.Vector3(17.1, 0, 51.8), en ? 'Portico 34.20 m' : 'Pórtico 34,20 m', new THREE.Vector3(0, 1.2, 0));
  }

  // ───────────────────────────── INTERACTION & SELECTION ─────────────────────────────
  private pick(ev: PointerEvent): string | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const visiblePickables = this.pickables.filter((o) => {
      let p: THREE.Object3D | null = o;
      while (p) {
        if (!p.visible) return false;
        p = p.parent;
      }
      return true;
    });
    const hits = this.raycaster.intersectObjects(visiblePickables, true);
    for (const h of hits) {
      if (this.sectionOn && this.clipPlane.distanceToPoint(h.point) < 0) continue;
      if (this.planCut && this.planPlane.distanceToPoint(h.point) < 0) continue;
      const id = h.object.userData.elementId as string | undefined;
      if (id) return id;
    }
    return null;
  }

  private onPointerMove = (ev: PointerEvent) => {
    if (ev.buttons !== 0 || this.tween || performance.now() - this.lastPick < 90) return;
    this.lastPick = performance.now();
    const id = this.pick(ev);
    if (id !== this.hovered) {
      this.hovered = id;
      this.renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
      this.refreshHighlights();
      this.opts.onHover(id);
    }
  };

  private onPointerDown = (ev: PointerEvent) => {
    this.downPos = { x: ev.clientX, y: ev.clientY };
  };

  private onPointerUp = (ev: PointerEvent) => {
    if (Math.hypot(ev.clientX - this.downPos.x, ev.clientY - this.downPos.y) > 5) return;
    const id = this.pick(ev);
    this.select(id);
    this.opts.onSelect(id);
  };

  public select(id: string | null) {
    this.selected = id;
    this.refreshHighlights();
  }

  private refreshHighlights() {
    this.dirty = true;
    this.elementMaterials.forEach((mats, id) => {
      const intensity = this.photo ? 0 : id === this.selected ? 0.041 : id === this.hovered ? 0.025 : 0;
      mats.forEach((m) => {
        if (!m.userData.emission) m.userData.emission = m.emissive.clone().multiplyScalar(m.emissiveIntensity);
        m.emissive.copy(SELECT_COLOR).multiplyScalar(intensity).add(m.userData.emission);
        m.emissiveIntensity = 1;
      });
    });
  }

  // ───────────────────────────── PUBLIC STUDIO API ─────────────────────────────
  public setLayerVisible(layer: PantheonLayerKey, visible: boolean) {
    this.layers[layer].visible = visible;
    this.relight();
  }

  public setAtticEra(mode: AtticEraMode) {
    this.atticHadrianicGroup.visible = mode === 'hadrianic';
    this.atticBaroqueGroup.visible = mode === 'baroque18';
    this.relight();
  }

  public getExportRoot(): THREE.Object3D { return this.root; }

  public setExploded(v: number) {
    const offsets: Partial<Record<PantheonLayerKey, number>> = {
      roofTiles: 16,
      roofBattens: 10.5,
      roofTrusses: 5.2,
      domeShell: 24,
      domeCoffers: 12,
      relievingArches: 3.5,
    };
    (Object.keys(offsets) as PantheonLayerKey[]).forEach((k) => {
      this.layers[k].position.y = (offsets[k] ?? 0) * v;
    });
    this.relight();
  }

  public setExtrusion(v: number) {
    this.extrusion = v;
    this.root.scale.y = Math.max(0.002, v);
    this.pocheGroup.scale.y = this.root.scale.y;
    this.planDrawing.visible = v < 0.995;
    this.planPlane.constant = this.root.scale.y * 1.42;
    this.planMass.position.y = this.planPlane.constant + .001;
    if (this.planCut !== (v < .2)) {
      this.planCut = v < .2;
      this.updateClipping();
    }
    this.updateGuides();
    this.relight();
  }

  public setSection(on: boolean) {
    if (this.sectionOn === on) return;
    this.sectionOn = on;
    this.updateClipping();
    this.pocheGroup.visible = on;
    this.foundationMesh.visible = on;
    this.ground.visible = !on;
    this.setTheme(this.opts.theme);
    this.relight();
  }

  private updateClipping() {
    const cuts: THREE.Plane[] = [];
    if (this.sectionOn) cuts.push(this.clipPlane);
    if (this.planCut) cuts.push(this.planPlane);
    this.elementMaterials.forEach(mats => mats.forEach(m => {
      m.clippingPlanes = cuts;
      m.clipShadows = cuts.length > 0;
      m.needsUpdate = true;
    }));
  }

  public setSunHour(hour: number) {
    const t = (hour - 7) / 12;
    const el = THREE.MathUtils.degToRad(16 + 56 * Math.sin(Math.PI * t));
    const az = THREE.MathUtils.degToRad(-100 + 200 * t);
    // Portico faces north (+Z): South is -Z, East is +X
    const dir = new THREE.Vector3(Math.sin(-az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
    this.sun.position.copy(dir).multiplyScalar(160).add(new THREE.Vector3(0, 0, 12));
    this.sun.target.position.set(0, 0, 12);

    const daylight = 0.55 + 0.45 * Math.sin(Math.PI * t);
    this.sun.intensity = 2.4 + 2.2 * Math.sin(Math.PI * t);
    this.sun.color.set(0xffcc92).lerp(new THREE.Color(0xfff3d9), Math.sin(Math.PI * t));
    this.interiorOculusLight.intensity = 93 * daylight;
    this.interiorBounceLight.intensity = 54 * daylight;
    this.interiorBounceLight.position.set(-dir.x * 17, 6.8, -dir.z * 17);
    this.relight();
  }

  public setRenderMode(mode: RenderMode) {
    this.materialMode = mode === 'material';
    this.elementMaterials.forEach((mats) =>
      mats.forEach((m) => {
        const orig = this.originalMatProps.get(m);
        if (!orig) return;
        if (orig.map === this.textures.friezeInscription) m.visible = this.materialMode;
        if (mode === 'maqueta') {
          m.map = null;
          m.bumpMap = null;
          m.roughnessMap = null;
          m.color.set(0xf0efec);
          m.roughness = 0.85;
          m.metalness = 0.02;
        } else {
          m.map = orig.map;
          m.bumpMap = orig.bumpMap;
          m.roughnessMap = orig.roughnessMap;
          m.color.set(orig.color);
          m.roughness = orig.roughness;
          m.metalness = orig.metalness;
        }
        m.needsUpdate = true;
      }),
    );
    this.setTheme(this.opts.theme);
    this.relight();
  }

  public setTheme(theme: 'dark' | 'light') {
    this.opts.theme = theme;
    const bg = theme === 'dark' ? 0x0b0b0e : 0xe9ebef;
    const natural = this.materialMode && this.preset !== 'plan2d' && !this.sectionOn;
    this.scene.background = natural && this.sky ? this.sky : new THREE.Color(bg);
    this.scene.backgroundIntensity = this.inside ? 4.1 : .73;
    this.scene.fog = new THREE.Fog(natural ? 0xabafbb : bg, 164, 490);
    const plaza = this.ground.material as THREE.MeshStandardMaterial;
    plaza.color.set(natural ? 0xffffff : theme === 'dark' ? 0x222227 : 0xd6d5d0);
    plaza.map = natural ? this.textures.sanpietrini.map : null;
    plaza.bumpMap = natural ? this.textures.sanpietrini.bumpMap : null;
    plaza.needsUpdate = true;
    this.grid.children.forEach((c) => {
      if ((c as THREE.LineSegments).material) {
        const m = (c as THREE.LineSegments).material as THREE.LineBasicMaterial;
        if (!(m instanceof THREE.LineDashedMaterial)) m.color.set(theme === 'dark' ? 0xffffff : 0x000000);
      }
    });
    this.planDrawing.children.forEach((c) => ((c as THREE.Line).material as THREE.LineBasicMaterial).color.set(theme === 'dark' ? 0xe8e8ea : 0x111111));
    this.hemi.intensity = this.materialMode ? .57 : .88;
    this.dirty = true;
  }

  public setGridVisible(v: boolean) {
    this.grid.userData.enabled = v;
    this.updateGuides();
  }

  public setDimensionsVisible(v: boolean) {
    this.dimsGroup.userData.enabled = v;
    this.updateGuides();
  }

  private updateGuides() {
    const guides = !this.photo && !this.inside && !['facade', 'porticoDetail'].includes(this.preset);
    this.grid.visible = this.grid.userData.enabled !== false && guides;
    this.dimsGroup.visible = this.dimsGroup.userData.enabled !== false && guides && this.extrusion > .98 &&
      !['facade', 'porticoDetail'].includes(this.preset);
    this.dirty = true;
  }

  public setCameraPreset(preset: PantheonCameraPreset) {
    const presets: Record<PantheonCameraPreset, [THREE.Vector3, THREE.Vector3, number, number, number, number]> = {
      orbit: [new THREE.Vector3(63, 37, 100), new THREE.Vector3(0, 17.6, 9), 4, 300, Math.PI * 0.495, 39],
      interior: [new THREE.Vector3(0, 1.56, 13.8), new THREE.Vector3(0, 10.77, -15.5), .5, 48, Math.PI * .99, 66],
      domeUp: [new THREE.Vector3(0, 1.9, 1.5), new THREE.Vector3(0, 40, -.25), .5, 45, Math.PI * .999, 94],
      pavement: [new THREE.Vector3(1.7, 4.4, 11.5), new THREE.Vector3(-.25, .48, -.82), .4, 36, Math.PI * .99, 65],
      madonna: [new THREE.Vector3(-14.89, 2.77, -5.68), new THREE.Vector3(-18.99, 4.54, -7.86), .24, 42, Math.PI * .99, 50],
      facade: [new THREE.Vector3(-20.2, 2.26, 79), new THREE.Vector3(-2.51, 12.63, 39), 2, 160, Math.PI * .92, 47.8],
      porticoDetail: [new THREE.Vector3(-10, 8.5, 57), new THREE.Vector3(-4, 13.1, 46.5), 1.0, 160, Math.PI * .95, 49],
      section: [new THREE.Vector3(96, 20, 8), new THREE.Vector3(0, 18.5, 8), 6, 300, Math.PI * 0.52, 38],
      plan2d: [new THREE.Vector3(0, 145, 10.01), new THREE.Vector3(0, 0, 10), 20, 320, Math.PI * 0.495, 36],
      elevation: [new THREE.Vector3(0, 18, 142), new THREE.Vector3(0, 18, 0), 6, 300, Math.PI * 0.495, 38],
    };
    const [pos, target, minD, maxD, maxPolar, fov] = presets[preset];
    this.lensFov = fov;
    this.controls.minDistance = minD;
    this.controls.maxDistance = maxD;
    this.controls.maxPolarAngle = maxPolar;
    this.inside = ['interior', 'domeUp', 'pavement', 'madonna'].includes(preset);
    this.preset = preset;
    this.fitLens();
    this.setTheme(this.opts.theme);
    this.updateGuides();
    this.tween = {
      from: this.camera.position.clone(),
      to: pos,
      tFrom: this.controls.target.clone(),
      tTo: target,
      start: performance.now(),
      dur: 950,
    };
  }

  private fitLens() {
    this.camera.near = this.preset === 'plan2d' ? 8 : .08;
    const width = this.preset === 'facade' ? 1.56 : this.preset === 'section' ? 1.42 :
      this.preset === 'orbit' ? 1.24 : this.preset === 'plan2d' ? .74 : .85;
    const half = THREE.MathUtils.degToRad(this.lensFov / 2);
    this.camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(half) * Math.max(1,width/this.camera.aspect)));
    this.camera.updateProjectionMatrix();
  }

  private resize() {
    if (this.disposed) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.fitLens();
    this.renderer.setSize(w, h);
    this.labelRenderer.setSize(w, h);
    this.dirty = true;
  }

  private invalidate = () => {
    this.dirty = true;
    this.motionEnd = performance.now() + 105;
  };

  private cancelTween = () => { this.tween = null; };

  private relight() {
    this.dirty = true;
    this.renderer.shadowMap.needsUpdate = true;
  }

  private renderView(quality: boolean) {
    const { camera, renderer, scene, layers } = this;
    this.planMass.visible = this.planCut && !this.sectionOn;
    this.planMass.children[0].visible = layers.drumWalls.visible;
    for (let i=1;i<this.planMass.children.length;i++) this.planMass.children[i].visible = layers.porticoOrder.visible;
    const showPiazza = this.materialMode && ['facade','porticoDetail'].includes(this.preset) &&
      camera.position.z > 30 && Math.abs(camera.position.x)<32 && camera.position.y<23 && this.extrusion>.99 && !this.sectionOn;
    if (showPiazza !== this.piazza.visible) {
      this.piazza.visible = showPiazza;
      renderer.shadowMap.needsUpdate = true;
    }
    const inside = camera.position.length() < 26 && camera.position.y >= .1;
    this.renderer.toneMappingExposure = inside && this.materialMode ? 1.16 : .96;
    const beam = this.materialMode && layers.domeShell.position.y < .1 && layers.domeShell.visible
      && this.extrusion > .98 && inside;
    this.mirrorIntensity.value = 0;
    if (inside && this.materialMode && layers.floorPlan.visible && this.preset !== 'domeUp' &&
        !this.sectionOn && quality && this.extrusion > .98) {
      // Reflect the actual interior, including the moving sun patch, in a
      // lower-resolution HDR pass. Mip sampling approximates honed stone.
      const cam = this.reflectCam;
      cam.copy(camera);
      cam.position.y = .12 - camera.position.y;
      cam.up.set(0, -1, 0);
      const dir = camera.getWorldDirection(new THREE.Vector3());
      dir.y *= -1;
      cam.lookAt(cam.position.clone().add(dir));
      const omit = [layers.floorPlan, this.grid, this.ground, this.dimsGroup];
      const saved = omit.map(o => o.visible);
      try {
        omit.forEach(o => o.visible = false);
        renderer.setRenderTarget(this.reflection);
        renderer.render(scene, cam);
      } finally {
        renderer.setRenderTarget(null);
        omit.forEach((o, i) => o.visible = saved[i]);
      }
      this.mirrorIntensity.value = 1;
    }
    if (this.optics && this.materialMode && this.extrusion > .98) {
      this.optics.render(renderer, scene, camera, this.sun, inside, beam, quality);
    } else renderer.render(scene, camera);
  }

  private loop = (now: number) => {
    this.visit.tick();
    if (!this.ready || this.disposed) return;
    if (this.tween) {
      const k = THREE.MathUtils.clamp((now - this.tween.start) / this.tween.dur, 0, 1);
      const e = easeInOutCubic(k);
      this.camera.position.lerpVectors(this.tween.from, this.tween.to, e);
      this.controls.target.lerpVectors(this.tween.tFrom, this.tween.tTo, e);
      if (k >= 1) this.tween = null;
    }
    this.controls.update();
    if (this.motionEnd && now >= this.motionEnd) { this.motionEnd = 0; this.dirty = true; }
    if (!this.dirty) return;
    this.dirty = false;
    // Supersample a still Ultra view within an eight-megapixel budget.
    // Keep controls responsive on the lower interactive buffer.
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (w < 1 || h < 1) return;
    const ultra = this.opts.quality === 'ultra' && this.optics;
    const ratio = ultra && !this.motionEnd
      ? Math.min(3, Math.sqrt(3840 * 2160 / (w * h)), 4096 / w, 4096 / h)
      : Math.min(window.devicePixelRatio, 1.35);
    if (Math.abs(ratio - this.renderer.getPixelRatio()) > .01) {
      this.renderer.setDrawingBufferSize(w, h, ratio);
    }
    this.renderView(!this.motionEnd);
    this.labelRenderer.render(this.scene, this.camera);
    if (this.firstFrame) {
      this.firstFrame = false;
      this.renderer.domElement.dataset.studioReady='true';
      this.opts.onReady?.();
    }
  };

  public async capture4K(): Promise<Blob> {
    await Promise.all([this.skyReady, this.textures.ready]);
    if (this.disposed) throw new Error('View closed');
    if (this.tween) {
      this.camera.position.copy(this.tween.to);
      this.controls.target.copy(this.tween.tTo);
      this.tween = null;
      this.controls.update();
    }
    const { renderer, camera } = this;
    const size = renderer.getSize(new THREE.Vector2());
    const dpr = renderer.getPixelRatio();
    const aspect = camera.aspect;
    let png: Promise<Blob>;
    this.photo = true;
    this.refreshHighlights();
    this.updateGuides();
    try {
      camera.aspect = 3840 / 2160;
      this.fitLens();
      renderer.setDrawingBufferSize(3840, 2160, 1);
      this.renderView(true);
      if (renderer.getContext().isContextLost()) throw new Error('WebGL context lost');
      png = new Promise((resolve, reject) => renderer.domElement.toBlob(b => {
        if (b) resolve(b);
        else reject(new Error('PNG encoding failed'));
      }, 'image/png'));
    } finally {
      renderer.setDrawingBufferSize(size.x, size.y, dpr);
      camera.aspect = aspect;
      this.fitLens();
      this.photo = false;
      this.refreshHighlights();
      this.updateGuides();
      this.dirty = true;
    }
    return png;
  }

  public dispose() {
    this.disposed = true;
    this.visit.dispose();
    this.renderer.setAnimationLoop(null);
    this.resizeObs.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener('pointermove', this.onPointerMove);
    el.removeEventListener('pointerdown', this.onPointerDown);
    el.removeEventListener('pointerup', this.onPointerUp);
    this.controls.dispose();
    this.textures.dispose();
    this.sky?.dispose();
    this.reflection.dispose();
    this.optics?.dispose();
    this.sun.shadow.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m instanceof THREE.InstancedMesh) m.dispose();
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else if (mat) mat.dispose();
    });
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    el.remove();
    this.labelRenderer.domElement.remove();
  }

  public static elementExists(id: string) {
    return Boolean(PANTHEON_ELEMENTS[id]);
  }
}

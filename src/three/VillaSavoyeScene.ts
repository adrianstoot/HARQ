import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import {
  applySavoyeWeathering,
  createVillaSavoyeTextures,
  type PBRMapSet,
  type VillaSavoyeTextures,
} from './villaSavoyeTextures';
import { StudioSky } from './StudioSky';
import { PantheonOptics } from './pantheonOptics';
import { attachGeoreferencedBasePlane } from './shared/georeferencedBasePlane';
import { VisitControls } from './VisitControls';

export type SavoyeLayerKey =
  | 'pilotisGrid'
  | 'groundCurve'
  | 'rampAndStair'
  | 'floorSlabs'
  | 'pianoNobileWalls'
  | 'ribbonWindows'
  | 'solariumWalls'
  | 'doorsOperable'
  | 'interiorsFurniture'
  | 'poissySite';

export type SavoyeCameraPreset =
  | 'hero'
  | 'north'
  | 'south'
  | 'east'
  | 'west'
  | 'planPB'
  | 'planP1'
  | 'planRoof'
  | 'rampInterior'
  | 'bathroomTurquoise'
  | 'salonTerrace'
  | 'salonRoseWall'
  | 'solarium'
  | 'aerialPoissy'
  | 'pilotisClose';

export interface SectionBoxState {
  enabled: boolean;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface SavoyeDoorState {
  id: string;
  label: string;
  kind: 'swing' | 'slide';
  open: boolean;
}

export interface SavoyeElementInfo {
  id: string;
  name: string;
  pointTag: string;
  material: string;
  functionText: string;
  dimensions: string;
}

export const SAVOYE_ELEMENT_INFO: Record<string, SavoyeElementInfo> = {
  pilotis: {
    id: 'pilotis',
    name: 'Pilotis de Hormigón Armado',
    pointTag: '1.er Punto · Pilotis',
    material: 'Hormigón armado encofrado liso Ø 0,30 m con collarín de zócalo',
    functionText: 'Elevan el volumen principal 3,20 m sobre el prado de Poissy, liberando la planta baja para la circulación del automóvil y devolviendo el suelo verde al parque.',
    dimensions: 'Retícula estructural 4,75 × 4,75 m (5 × 5 crujías)',
  },
  groundCurve: {
    id: 'groundCurve',
    name: 'Curva de Planta Baja (Giro Citroën)',
    pointTag: 'Planta Libre · Rez-de-Chaussée',
    material: 'Revoco verde salvia histórico y carpintería curva de acero negro',
    functionText: 'Su radio (~4,75 m) nace del radio de giro mínimo de un Citroën de 1929. Aloja el vestíbulo acristalado con lavabo ritual, garaje para 3 vehículos y estancias de servicio.',
    dimensions: 'Radio exterior ~4,75 m · Altura libre 3,10 m',
  },
  ramp: {
    id: 'ramp',
    name: 'Rampa Central · Promenade Architecturale',
    pointTag: 'Eje Vertical · 0,08 → 6,70 m',
    material: 'Losa inclinada con pavimento gris pizarra, peto blanco y barandilla tubular',
    functionText: 'Columna vertebral espacial: enlaza de manera continua vestíbulo, Piano Nobile, Terrasse Suspendue y solárium flanqueada por cristalera horizontal de acero.',
    dimensions: '2 tramos dobles en U · Pendiente ~16% · Ancho 1,38 m',
  },
  stair: {
    id: 'stair',
    name: 'Escalera Helicoidal Escultórica',
    pointTag: 'Circulación Rápida · Contraste Plástico',
    material: 'Cinta helicoidal de hormigón blanco, rodapié gris y pasamanos negro',
    functionText: 'Contrapunto ágil frente al ascenso pausado de la rampa: su hélice blanca se recorta a través del gran paño acristalado con barrotes horizontales.',
    dimensions: 'Diámetro ~2,60 m · Conecta PB → P1 → Cubierta',
  },
  slabs: {
    id: 'slabs',
    name: 'Forjados y Planta Libre (Dom-Ino)',
    pointTag: '2.º Punto · Planta Libre',
    material: 'Losas continuas de hormigón armado con voladizo perimetral',
    functionText: 'Al asumir los pilares toda la carga vertical, los tabiques interiores dejan de ser portantes y se disponen libremente según la secuencia doméstica.',
    dimensions: 'Prisma flotante 21,5 × 19,0 m · Espesor losa 0,25 m',
  },
  facade: {
    id: 'facade',
    name: 'Fachada Libre Estucada con Pátina',
    pointTag: '3.er Punto · Fachada Libre',
    material: 'Revoco de cal blanco purista, albardilla de zinc y vierteaguas metálico',
    functionText: 'Los voladizos permiten colgar la envolvente exterior sin muros de carga, generando un prisma depurado suspendido sobre el prado húmedo de Poissy.',
    dimensions: 'Voladizo E/O 1,25 m · Peto continuo con remate de zinc',
  },
  ribbonWindow: {
    id: 'ribbonWindow',
    name: 'Ventana Corrida (Fenêtre en Bandeau)',
    pointTag: '4.º Punto · Ventana Corrida',
    material: 'Carpintería de acero pintado negro, hojas correderas blancas y vidrio plano',
    functionText: 'Recorre las cuatro fachadas con mocheta real de 0,22 m, vierteaguas y repisa-radiador continua interior, unificando luz panorámica y reflejos exteriores.',
    dimensions: 'Banda continua H 1,24 m · Antepecho 1,05 m',
  },
  terrace: {
    id: 'terrace',
    name: 'Terrasse Suspendue y Jardín Elevado',
    pointTag: '5.º Punto · Cubierta-Jardín',
    material: 'Losas cuadradas de hormigón envejecido (80×80 cm), jardinera y alberca',
    functionText: 'Vacía una tercera parte del Piano Nobile para convertir el aire libre en corazón doméstico, unido al salón mediante la gran corredera con barra horizontal negra.',
    dimensions: 'Área abierta ≈ 85 m² con alberca y vegetación',
  },
  solarium: {
    id: 'solarium',
    name: 'Solárium Curvo y Chimenea Cilíndrica',
    pointTag: '5.º Punto · Remate Escultórico',
    material: 'Pantallas curvas de hormigón estucado (blanco, salmón y azul celeste)',
    functionText: 'Protege del viento predominante del oeste en cubierta y enmarca el valle del Sena junto al tiro vertical cilíndrico de la chimenea.',
    dimensions: 'Coronación H = 9,45 m · Chimenea H = 11,4 m',
  },
  bath: {
    id: 'bath',
    name: 'Baño Turquesa y Diván de Mosaico',
    pointTag: 'Interior Icónico · Chambre Madame',
    material: 'Mosaico vítreo turquesa 5×5 cm, azulejo blanco esmaltado y lucernario',
    functionText: 'Obra maestra del siglo XX: chaise-longue anatómica integrada en la bañera hundida bajo lucernario cenital, cortina de lino en barra de latón y mueble de nichos blanco.',
    dimensions: 'Luz cenital directa · Pavimento parqué/cerámica',
  },
  salon: {
    id: 'salon',
    name: 'Salón Principal, Pared Salmón y Luminaria Cromada',
    pointTag: 'Piano Nobile · Espacio Social',
    material: 'Gres cuadrado ocre, chimenea de ladrillo y acero, tubo cromado suspendido',
    functionText: 'Sala diáfana con la icónica pared rosa-salmón purista, reflector longitudinal cromado suspendido, chimenea vista de ladrillo y mobiliario LC4 / LC2.',
    dimensions: '≈ 85 m² · Altura libre 3,00 m',
  },
  door: {
    id: 'door',
    name: 'Carpintería y Puerta Interactiva',
    pointTag: 'Elemento Operable',
    material: 'Acero laminado lacado carbón / madera de roble interior',
    functionText: 'Haz clic directamente sobre esta puerta (o desde el panel Puertas) para abrirla o cerrarla con animación fluida y recorrer el interior.',
    dimensions: 'Animación continua en tiempo real',
  },
  site: {
    id: 'site',
    name: 'Prado de Poissy, Banco Curvo y Arbolado (SRC)',
    pointTag: 'Emplazamiento Georreferenciado',
    material: 'Prado natural, grava caliza, banco de hormigón curvo y seto recortado',
    functionText: 'Emplazamiento real en 82 Rue de Villiers, Poissy (48,9244° N, 2,0283° E), integrado sobre fotografía satelital Esri World Imagery.',
    dimensions: 'Parcela SRC real · Arbolado caducifolio multi-rama',
  },
};

interface AnimDoor {
  id: string;
  label: string;
  kind: 'swing' | 'slide';
  group: THREE.Object3D;
  open: boolean;
  progress: number;
  closedVal: number;
  openVal: number;
}

interface VillaSavoyeOptions {
  theme: 'dark' | 'light';
  onPickElement?: (info: SavoyeElementInfo | null) => void;
  onDoorsChange?: (doors: SavoyeDoorState[]) => void;
  onWalkChange?: (walking: boolean) => void;
}

const DEFAULT_SECTION: SectionBoxState = {
  enabled: false,
  minX: -12.0,
  maxX: 12.0,
  minY: -0.2,
  maxY: 12.0,
  minZ: -11.0,
  maxZ: 11.0,
};

const PRESETS: Record<SavoyeCameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  // Exact Photo #1 low wide 3/4 framing (white curved bench in left foreground + full villa + trees!)
  hero:              { pos: [24.2, 3.10, 27.2],  target: [0.2, 3.45, 0.5] },
  north:             { pos: [0, 3.8, -32],       target: [0, 4.3, 0] },
  south:             { pos: [0, 3.8, 32],        target: [0, 4.3, 0] },
  east:              { pos: [34, 3.8, 0],        target: [0, 4.3, 0] },
  west:              { pos: [-34, 3.8, 0],       target: [0, 4.3, 0] },
  planPB:            { pos: [0, 32, 0.2],        target: [0, 1.5, 0] },
  planP1:            { pos: [0, 30, 0.2],        target: [0, 4.8, 0] },
  planRoof:          { pos: [0, 30, 0.2],        target: [0, 7.2, 0] },
  // Photo #4: Hall with spiral stair on left + ramp horizontal-barred glazing on right
  rampInterior:      { pos: [-1.1, 1.95, 6.9],   target: [-0.45, 2.15, -2.5] },
  // Photo #6: Cabinet framing left edge -> full turquoise S-curve chaise, tub, skylight, sink & radiator!
  bathroomTurquoise: { pos: [-5.1, 4.95, 2.35],  target: [-8.9, 4.25, 0.90] },
  // Photo #2: Clear Salon ochre floor -> LC4 chaise -> black waist rail -> Terrasse Suspendue & ramp!
  salonTerrace:      { pos: [7.6, 4.68, 3.7],    target: [3.2, 4.60, -4.6] },
  // Photo #5: Wide Salon view capturing salmon wall, suspended chrome light, brick fireplace, radiator shelf & LC2/LC3
  salonRoseWall:     { pos: [2.8, 4.90, 7.6],    target: [9.8, 4.70, 3.6] },
  solarium:          { pos: [9.2, 8.9, 8.8],     target: [-1.8, 7.5, -1.5] },
  aerialPoissy:      { pos: [36, 28, 38],        target: [0, 2.5, 0] },
  pilotisClose:      { pos: [12.8, 2.0, 14.5],   target: [1.2, 2.1, 2.5] },
};

// Exact Villa Savoye metric constants (in meters)
const W = 21.5;      // X total width (-10.75..+10.75)
const D = 19.0;      // Z total depth (-9.50..+9.50)
const Y_PB = 0.08;   // Ground floor slab top
const Y_P1_B = 3.20; // Piano Nobile slab bottom
const Y_P1 = 3.45;   // Piano Nobile finished floor
const Y_RF_B = 6.45; // Roof slab bottom
const Y_RF = 6.70;   // Roof terrace finished floor
const Y_TOP = 9.45;  // Solarium screen crown

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export class VillaSavoyeScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private visit: VisitControls;
  private textures: VillaSavoyeTextures;
  private skyAtlas: StudioSky;
  private optics: PantheonOptics | null;
  private skyEnv?: THREE.DataTexture;
  private lawnMesh!: THREE.Mesh;
  private leafInstMesh: THREE.InstancedMesh | null = null;
  private lastAtmosKey = '';
  private root = new THREE.Group();
  private layers: Record<SavoyeLayerKey, THREE.Group>;
  private doors: AnimDoor[] = [];
  private pickables: THREE.Object3D[] = [];
  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private sectionPlanes: THREE.Plane[];
  private sectionHelper: THREE.LineSegments;
  private sectionState: SectionBoxState = { ...DEFAULT_SECTION };
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private downPos = { x: 0, y: 0 };
  private tween: { fromP: THREE.Vector3; toP: THREE.Vector3; fromT: THREE.Vector3; toT: THREE.Vector3; t: number } | null = null;
  private promenadeCurve: THREE.CatmullRomCurve3;
  private promenadeLook: THREE.CatmullRomCurve3;
  private promenadeActive = false;
  private promenadeT = 0;
  private walking = false;
  private themeMode: 'dark' | 'light';
  private movingUntil = 0;
  private skyDirty = true;
  private raf = 0;
  private lastTime = 0;
  private disposed = false;
  private resizeObs: ResizeObserver;
  private opts: VillaSavoyeOptions;

  constructor(container: HTMLElement, opts: VillaSavoyeOptions) {
    this.container = container;
    this.opts = opts;
    this.themeMode = opts.theme;
    this.scene = new THREE.Scene();

    const w = container.clientWidth || 1280;
    const h = container.clientHeight || 720;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.localClippingEnabled = true;
    container.appendChild(this.renderer.domElement);

    // Pantheon-benchmark optics (36-sample contact AO + micro-contrast sharpening + optical vignette)
    this.optics = this.renderer.extensions.has('EXT_color_buffer_float')
      ? new PantheonOptics(true)
      : null;

    // Pantheon-benchmark 12-view solid-angle sky-occlusion depth atlas
    this.skyAtlas = new StudioSky(44, false);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.14, 720);
    this.camera.position.set(...PRESETS.hero.pos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.068;
    this.controls.maxDistance = 155;
    this.controls.minDistance = 1.4;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.target.set(...PRESETS.hero.target);
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.tween = null; this.promenadeActive = false; });
    this.controls.update();

    this.visit = new VisitControls(this.renderer, this.camera, this.controls, 11, () => {
      this.movingUntil = performance.now() + 180;
    });

    // Real Poly Haven partly-cloudy European sky HDRI (identical lighting mood to Photo #1!)
    this.scene.environment = null;
    new RGBELoader().loadAsync('assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr')
      .then((hdr) => {
        if (this.disposed) { hdr.dispose(); return; }
        hdr.mapping = THREE.EquirectangularReflectionMapping;
        this.skyEnv = hdr;
        this.scene.environment = hdr;
        this.scene.environmentIntensity = 0.58;
        this.applyAtmosphere(true);
        this.renderer.shadowMap.needsUpdate = true;
      })
      .catch((e) => console.warn('Savoye HDRI fallback', e));

    // Physically grounded sunlight & luminous sky/ground bounce for crisp bright Poissy architecture
    this.hemi = new THREE.HemisphereLight(0xedf2f8, 0x5c644e, 0.72);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff6e8, 2.65);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.radius = 2.4;
    const sc = this.sun.shadow.camera;
    sc.left = -36; sc.right = 36; sc.top = 34; sc.bottom = -34; sc.near = 6; sc.far = 140;
    this.sun.shadow.bias = -0.00018;
    this.sun.shadow.normalBias = 0.024;
    this.scene.add(this.sun, this.sun.target);
    this.sun.target.position.set(0, 3.5, 0);

    // Restrained daylight interior bounce fills (preserves tile grout, mosaic highlights & soft chiaroscuro!)
    const salonBounce = new THREE.PointLight(0xfff0d6, 9.5, 20, 1.45);
    salonBounce.position.set(6.2, 5.75, 3.5);
    const bathSky = new THREE.PointLight(0xecf7ff, 12.5, 14, 1.35);
    bathSky.position.set(-7.8, 6.08, 1.05);
    const hallBounce = new THREE.PointLight(0xfff8ef, 8.2, 17, 1.45);
    hallBounce.position.set(-0.9, 2.75, 2.8);
    const terrFill = new THREE.PointLight(0xeef6ff, 6.5, 14, 1.45);
    terrFill.position.set(5.5, 5.5, -4.5);
    this.scene.add(salonBounce, bathSky, hallBounce, terrFill);

    // 6 real GPU section clipping planes — start UNCLIPPED (constant = 999) until user activates Caja 6D!
    // (Prevents clipping foreground curved bench, driveway loop, property wall & oak trunks beyond ±12m!)
    this.sectionPlanes = [
      new THREE.Plane(new THREE.Vector3(1, 0, 0), 999),
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), 999),
      new THREE.Plane(new THREE.Vector3(0, 1, 0), 999),
      new THREE.Plane(new THREE.Vector3(0, -1, 0), 999),
      new THREE.Plane(new THREE.Vector3(0, 0, 1), 999),
      new THREE.Plane(new THREE.Vector3(0, 0, -1), 999),
    ];

    const helperGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    const helperMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.78 });
    this.sectionHelper = new THREE.LineSegments(helperGeo, helperMat);
    this.sectionHelper.visible = false;
    this.scene.add(this.sectionHelper);

    this.textures = createVillaSavoyeTextures(() => {
      this.renderer.shadowMap.needsUpdate = true;
    });

    this.layers = {
      pilotisGrid: new THREE.Group(),
      groundCurve: new THREE.Group(),
      rampAndStair: new THREE.Group(),
      floorSlabs: new THREE.Group(),
      pianoNobileWalls: new THREE.Group(),
      ribbonWindows: new THREE.Group(),
      solariumWalls: new THREE.Group(),
      doorsOperable: new THREE.Group(),
      interiorsFurniture: new THREE.Group(),
      poissySite: new THREE.Group(),
    };
    Object.entries(this.layers).forEach(([k, g]) => {
      g.name = k;
      this.root.add(g);
    });
    this.root.name = 'VillaSavoyeRoot';
    this.scene.add(this.root);

    this.setSunHour(14.5);
    this.applyAtmosphere();

    // Build full architectural & landscape scene
    this.buildPoissySiteAndWoodland();
    this.buildPilotisGrid();
    this.buildGroundCurveAndVestibule();
    this.buildFloorSlabs();
    this.buildRampAndHelicalStair();
    this.buildPianoNobileEnvelopeAndRooms();
    this.buildRibbonWindowsAndRampGlazing();
    this.buildSolariumAndChimney();
    this.buildOperableDoors();
    this.buildInteriorsFurnitureAndBath();

    // Georeferenced Poissy Esri World Imagery aerial perimeter (soft transition outside treeline!)
    attachGeoreferencedBasePlane(this.scene, 'villa-savoye');

    this.renderer.shadowMap.needsUpdate = true;

    // Guided Promenade Architecturale spline
    this.promenadeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.72, 16.5),
      new THREE.Vector3(0.0, 1.72, 10.6),
      new THREE.Vector3(0.0, 1.72, 6.2),
      new THREE.Vector3(0.75, 2.35, 2.4),
      new THREE.Vector3(0.75, 3.35, -3.8),
      new THREE.Vector3(-0.75, 3.65, -4.4),
      new THREE.Vector3(-0.75, 4.95, 1.6),
      new THREE.Vector3(4.2, 4.90, 4.0),
      new THREE.Vector3(3.8, 4.95, -2.5),
      new THREE.Vector3(0.85, 6.25, -4.6),
      new THREE.Vector3(-0.6, 8.15, 2.0),
      new THREE.Vector3(-2.6, 8.20, 6.4),
    ]);
    this.promenadeLook = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 2.8, 0.0),
      new THREE.Vector3(0.0, 2.2, 4.0),
      new THREE.Vector3(0.75, 2.7, -1.0),
      new THREE.Vector3(0.75, 3.8, -6.5),
      new THREE.Vector3(-0.75, 4.0, -6.0),
      new THREE.Vector3(-0.75, 5.2, 4.5),
      new THREE.Vector3(6.8, 4.8, 2.2),
      new THREE.Vector3(1.8, 5.0, -5.0),
      new THREE.Vector3(-1.0, 7.6, -2.0),
      new THREE.Vector3(-3.0, 8.0, 5.5),
      new THREE.Vector3(-6.0, 8.1, 10.0),
      new THREE.Vector3(-12.0, 7.8, 18.0),
    ]);

    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointerup', this.onPointerUp);

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);

    this.opts.onDoorsChange?.(this.getDoorsState());
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private applyAtmosphere(force = false) {
    const dark = this.themeMode === 'dark';
    const isAerial = this.camera.position.y > 18;
    const key = `${dark ? 'd' : 'l'}-${isAerial ? 'a' : 'g'}-${this.skyEnv ? 'h' : 'n'}`;
    if (!force && key === this.lastAtmosKey) return;
    this.lastAtmosKey = key;

    const bgHex = dark ? 0x26313d : 0xd2dbe3;
    if (this.skyEnv && !isAerial) {
      this.scene.background = this.skyEnv;
      this.scene.backgroundIntensity = dark ? 0.68 : 0.96;
    } else {
      this.scene.background = new THREE.Color(bgHex);
    }
    this.scene.fog = new THREE.Fog(dark ? 0x2c3844 : 0xd7dfe6, 110, 310);
  }

  // ─── MATERIAL FACTORIES ───
  private pbr(set: PBRMapSet, opts: THREE.MeshStandardMaterialParameters = {}, weather?: Parameters<typeof applySavoyeWeathering>[4]) {
    const m = new THREE.MeshStandardMaterial({
      map: set.map,
      normalMap: set.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      bumpMap: set.bumpMap,
      bumpScale: opts.bumpScale ?? 0.015,
      roughnessMap: set.roughnessMap,
      roughness: opts.roughness ?? 0.88,
      metalness: opts.metalness ?? 0.0,
      clippingPlanes: this.sectionPlanes,
      clipShadows: true,
      ...opts,
    });
    if (weather) {
      applySavoyeWeathering(m, this.textures.weatherNoise, this.textures.weatherCoarse, this.skyAtlas, weather);
    }
    return m;
  }

  /** Pure architectural pigment fused with real Poly Haven normal/roughness PBR + world-space patina (zero UV stretching!) */
  private pigment(
    hex: number,
    set: PBRMapSet,
    opts: THREE.MeshStandardMaterialParameters = {},
    weather?: Parameters<typeof applySavoyeWeathering>[4],
  ) {
    const m = new THREE.MeshStandardMaterial({
      color: hex,
      normalMap: set.normalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughnessMap: set.roughnessMap,
      roughness: opts.roughness ?? 0.84,
      metalness: opts.metalness ?? 0.0,
      clippingPlanes: this.sectionPlanes,
      clipShadows: true,
      ...opts,
    });
    if (weather) {
      applySavoyeWeathering(m, this.textures.weatherNoise, this.textures.weatherCoarse, this.skyAtlas, weather);
    }
    return m;
  }

  private glassMat(opacity = 0.28, tint = 0xa9c0cc) {
    return new THREE.MeshPhysicalMaterial({
      color: tint,
      transparent: true,
      opacity,
      roughness: 0.04,
      metalness: 0.14,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.65,
      depthWrite: false,
      side: THREE.DoubleSide,
      clippingPlanes: this.sectionPlanes,
    });
  }

  private steelMat(hex = 0x1a1f24, rough = 0.34, metal = 0.78) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: rough,
      metalness: metal,
      clippingPlanes: this.sectionPlanes,
      clipShadows: true,
    });
  }

  private tag<T extends THREE.Object3D>(obj: T, elementId: string, doorId?: string, castShadow = true): T {
    obj.traverse((o) => {
      o.userData.elementId = elementId;
      if (doorId) o.userData.doorId = doorId;
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = castShadow && elementId !== 'site' && elementId !== 'ribbonWindow';
        o.receiveShadow = true;
      }
    });
    this.pickables.push(obj);
    return obj;
  }

  private box(w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material, parent: THREE.Group, id: string, cast = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    parent.add(m);
    this.tag(m, id, undefined, cast);
    return m;
  }

  // ─── 1. POISSY MEADOW, GRAVEL APRON, CURVED BENCH, BOXWOOD HEDGE & REAL BRANCHING WOODLAND ───
  private buildPoissySiteAndWoodland() {
    const L = this.layers.poissySite;

    // Soft radial feathered lawn blending cleanly into surrounding Esri Poissy imagery
    const alphaCv = document.createElement('canvas');
    alphaCv.width = 512; alphaCv.height = 512;
    const actx = alphaCv.getContext('2d')!;
    const ag = actx.createRadialGradient(256, 256, 130, 256, 256, 252);
    ag.addColorStop(0.0, '#ffffff');
    ag.addColorStop(0.76, '#ffffff');
    ag.addColorStop(1.0, '#000000');
    actx.fillStyle = ag;
    actx.fillRect(0, 0, 512, 512);
    const lawnAlpha = new THREE.CanvasTexture(alphaCv);

    const lawnMat = new THREE.MeshStandardMaterial({
      map: this.textures.meadowGrass.map,
      normalMap: this.textures.meadowGrass.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: this.textures.meadowGrass.roughnessMap,
      roughness: 0.96,
      color: 0x8fa17b, // realistic damp Île-de-France moss-olive meadow (not neon green!)
      alphaMap: lawnAlpha,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(118, 118), lawnMat);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = -0.008;
    lawn.receiveShadow = true;
    lawn.castShadow = false;
    this.lawnMesh = lawn;
    L.add(lawn);
    this.tag(lawn, 'site', undefined, false);

    // Subtle bright architectural pigment + real Poly Haven normal/roughness PBR + world-space patina
    // (Never multiply dark photographic diffuse maps on painted Purist walls — eliminates brown UV stretching!)
    const pigment = (
      hex: number,
      set: PBRMapSet,
      opts: THREE.MeshStandardMaterialParameters = {},
      weather?: Parameters<typeof applySavoyeWeathering>[4],
    ) => {
      const m = new THREE.MeshStandardMaterial({
        color: hex,
        normalMap: set.normalMap,
        normalScale: new THREE.Vector2(0.18, 0.18),
        roughnessMap: set.roughnessMap,
        roughness: opts.roughness ?? 0.84,
        metalness: opts.metalness ?? 0.0,
        clippingPlanes: this.sectionPlanes,
        clipShadows: true,
        ...opts,
      });
      if (weather) {
        applySavoyeWeathering(m, this.textures.weatherNoise, this.textures.weatherCoarse, this.skyAtlas, weather);
      }
      return m;
    };

    const gravelMat = new THREE.MeshStandardMaterial({
      color: 0xbcb6aa, // crisp cool limestone gravel pebbles with rich normal relief (Photo #1!)
      normalMap: this.textures.gravelRoad.normalMap,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughnessMap: this.textures.gravelRoad.roughnessMap,
      roughness: 0.96,
      clippingPlanes: this.sectionPlanes,
      clipShadows: true,
    });
    this.box(24.0, 0.032, 21.8, 0, 0.008, 0.2, gravelMat, L, 'site', false);

    const curbMat = pigment(0xb7b3aa, this.textures.concreteWall, { roughness: 0.9 }, { scale: 0.4, amount: 0.14, streakAmount: 0, baseDirtStrength: 0.18, cacheId: 'sav-curb' });
    this.box(24.24, 0.075, 0.14, 0, 0.025, 11.15, curbMat, L, 'site', true);
    this.box(24.24, 0.075, 0.14, 0, 0.025, -10.75, curbMat, L, 'site', true);
    this.box(0.14, 0.075, 22.0, 12.05, 0.025, 0.2, curbMat, L, 'site', true);
    this.box(0.14, 0.075, 22.0, -12.05, 0.025, 0.2, curbMat, L, 'site', true);

    const driveShape = new THREE.Shape();
    driveShape.absellipse(0, 0, 12.8, 12.2, -0.35, Math.PI + 0.35, false, 0);
    const driveHole = new THREE.Path();
    driveHole.absellipse(0, 0, 9.6, 9.0, -0.35, Math.PI + 0.35, true, 0);
    driveShape.holes.push(driveHole);
    const drive = new THREE.Mesh(new THREE.ShapeGeometry(driveShape, 48), gravelMat);
    drive.rotation.x = -Math.PI / 2;
    drive.position.set(0, 0.011, 2.6);
    L.add(drive);
    this.tag(drive, 'site', undefined, false);

    // ICONIC FOREGROUND SCULPTED WHITE CURVED CONCRETE BENCH (DoubleSide + unmistakable placement in Photo #1!)
    const benchMat = pigment(0xe8e5de, this.textures.concreteWall, {
      roughness: 0.84, normalScale: new THREE.Vector2(0.18, 0.18), side: THREE.DoubleSide,
    }, { scale: 0.55, amount: 0.14, streakAmount: 0.08, baseDirtHeight: 0.22, baseDirtStrength: 0.28, cacheId: 'sav-bench' });
    const benchCurve = new THREE.Shape();
    const bR1 = 2.65, bR2 = 2.15;
    benchCurve.moveTo(bR1 * Math.cos(-0.2), bR1 * Math.sin(-0.2));
    benchCurve.absarc(0, 0, bR1, -0.2, Math.PI * 0.72, false);
    const ex = bR1 * Math.cos(Math.PI * 0.72);
    const ez = bR1 * Math.sin(Math.PI * 0.72);
    benchCurve.lineTo(ex - 2.35, ez + 1.75);
    benchCurve.lineTo(ex - 2.75, ez + 1.32);
    benchCurve.absarc(0, 0, bR2, Math.PI * 0.72, -0.2, true);
    benchCurve.closePath();
    const benchGeo = new THREE.ExtrudeGeometry(benchCurve, {
      depth: 0.50, curveSegments: 36, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2,
    });
    benchGeo.rotateX(-Math.PI / 2);
    benchGeo.computeBoundingBox();
    const bb = benchGeo.boundingBox!;
    benchGeo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.set(5.2, 0.0, 16.8);
    bench.rotation.y = 0.42;
    L.add(bench);
    this.tag(bench, 'site', undefined, true);

    // Subtle worn dirt/soil patch around bench feet (Photo #1 detail!)
    const soilGeo = new THREE.CircleGeometry(3.2, 24);
    soilGeo.rotateX(-Math.PI / 2);
    const soilMat = new THREE.MeshStandardMaterial({
      color: 0x4b4233, roughness: 1.0, transparent: true, opacity: 0.28, depthWrite: false,
    });
    const soilPatch = new THREE.Mesh(soilGeo, soilMat);
    soilPatch.position.set(5.2, 0.002, 16.8);
    soilPatch.scale.set(1.25, 1, 0.72);
    soilPatch.rotation.y = 0.42;
    L.add(soilPatch);

    // Low manicured French boxwood hedge built solely from layered organic leafy cards (no rigid dark block!)
    const hedgeCardMat = new THREE.MeshStandardMaterial({
      map: this.textures.shrubClusterMap, alphaTest: 0.30, side: THREE.DoubleSide, color: 0x7e9669, roughness: 0.92,
    });
    for (let hz = -4.5; hz <= 7.8; hz += 0.65) {
      for (let layer = 0; layer < 2; layer++) {
        const hc = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.78), hedgeCardMat);
        hc.position.set(18.2 + (hz - 1.5) * 0.06 + (layer ? 0.22 : -0.18), 0.32 + (hz % 2) * 0.05, hz);
        hc.rotation.y = Math.PI * 0.45 + (hz % 3) * 0.38;
        hc.castShadow = true;
        hc.receiveShadow = true;
        L.add(hc);
      }
    }

    // Distant stone Poissy property wall running along park perimeter
    const wallMat = pigment(0x9a9488, this.textures.concreteWall, { roughness: 0.94 }, { scale: 0.25, amount: 0.25, streakAmount: 0.16, baseDirtHeight: 0.7, baseDirtStrength: 0.32, cacheId: 'sav-parkwall' });
    this.box(88, 2.2, 0.35, 0, 1.1, -36, wallMat, L, 'site', false);
    this.box(0.35, 2.2, 74, 34, 1.1, -1, wallMat, L, 'site', false);

    // ─── REALISTIC MULTI-BRANCHING POISSY WOODLAND (STURDY BARK TRUNKS + GROUNDED CANOPIES!) ───
    const barkMat = this.pigment(0x6f6153, this.textures.bark, { roughness: 0.94, normalScale: new THREE.Vector2(0.85, 0.85) });
    const leafCardMat = new THREE.MeshStandardMaterial({
      map: this.textures.leafClusterMap,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      roughness: 0.86,
      metalness: 0.0,
    });
    // Custom depth material so crossed leaf-cards cast REAL dappled leaf shadows across the lawn & bench!
    const leafDepthMat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.textures.leafClusterMap,
      alphaTest: 0.36,
    });

    const rnd = seededRand(1929);
    // Natural perimeter tree placements matching Photo #1 (clear lawn foreground + towering backdrop forest!)
    const trees: [number, number, number][] = [
      // Left framing oak/chestnuts (casting long dappled shadows across bench & facade!)
      [-21, 13, 1.48], [-25, 2, 1.35], [-22, -10, 1.42], [-27, -21, 1.55], [-17, 22, 1.32],
      // Rear dense forest curtain behind Villa Savoye
      [-14, -27, 1.52], [-6, -29, 1.40], [3, -28, 1.48], [11, -27, 1.38], [19, -24, 1.45],
      [-2, -34, 1.65], [14, -33, 1.58], [-19, -32, 1.60],
      // Right woodland treeline flanking the open lawn (Photo #1 right side!)
      [25, -16, 1.46], [28, -6, 1.38], [30, 5, 1.44], [29, 15, 1.32], [25, 24, 1.25],
      // Outer woodland depth layer
      [-34, -6, 1.55], [-33, 10, 1.45], [37, -14, 1.5], [38, 2, 1.48], [36, 18, 1.36],
      [-8, -38, 1.72], [8, -37, 1.68], [24, -32, 1.6], [-29, -26, 1.65],
    ];

    // Collect all instanced foliage card transforms + wood cylinders for crisp GPU batching!
    const leafMatrices: THREE.Matrix4[] = [];
    const leafColors: THREE.Color[] = [];
    const trunkMats: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    const addBranch = (origin: THREE.Vector3, dir: THREE.Vector3, len: number, rBot: number, depth: number) => {
      const end = origin.clone().addScaledVector(dir, len);
      const mid = origin.clone().add(end).multiplyScalar(0.5);
      dummy.position.copy(mid);
      dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      dummy.scale.set(rBot, len, rBot);
      dummy.updateMatrix();
      trunkMats.push(dummy.matrix.clone());

      if (depth <= 1) {
        const cards = depth === 0 ? 5 : 2;
        for (let c = 0; c < cards; c++) {
          const spreadR = depth === 0 ? 0.95 : 0.6;
          const offset = new THREE.Vector3((rnd() - 0.5) * spreadR, (rnd() - 0.35) * 0.85, (rnd() - 0.5) * spreadR);
          dummy.position.copy(end).add(offset);
          dummy.rotation.set((rnd() - 0.5) * 0.85, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.65);
          const sz = depth === 0 ? 2.5 + rnd() * 1.5 : 2.1 + rnd() * 1.2;
          dummy.scale.set(sz, sz * (0.88 + rnd() * 0.24), sz);
          dummy.updateMatrix();
          leafMatrices.push(dummy.matrix.clone());
          const tint = new THREE.Color().setHSL(0.24 + (rnd() - 0.5) * 0.08, 0.14 + rnd() * 0.15, 0.78 + rnd() * 0.28);
          leafColors.push(tint);
        }
      }
      if (depth <= 0) return;

      const subCount = depth === 2 ? 3 + (rnd() > 0.5 ? 1 : 0) : 2 + (rnd() > 0.45 ? 1 : 0);
      for (let i = 0; i < subCount; i++) {
        const az = (i / subCount) * Math.PI * 2 + rnd() * 1.1;
        const spread = depth === 2 ? 0.52 + rnd() * 0.28 : 0.48 + rnd() * 0.34;
        const subDir = dir.clone().multiplyScalar(0.75)
          .add(new THREE.Vector3(Math.cos(az) * spread, 0.38 + rnd() * 0.25, Math.sin(az) * spread))
          .normalize();
        addBranch(end, subDir, len * (0.64 + rnd() * 0.16), rBot * 0.62, depth - 1);
      }
    };

    trees.forEach(([tx, tz, sc]) => {
      const start = new THREE.Vector3(tx, 0, tz);
      const lean = new THREE.Vector3((rnd() - 0.5) * 0.08, 1, (rnd() - 0.5) * 0.08).normalize();
      addBranch(start, lean, (3.8 + rnd() * 1.8) * sc, 0.56 * sc, 2);
    });

    // Instanced tree trunks/boughs/limbs
    const cylGeo = new THREE.CylinderGeometry(0.68, 1.0, 1.0, 7);
    const woodInst = new THREE.InstancedMesh(cylGeo, barkMat, trunkMats.length);
    woodInst.frustumCulled = false;
    woodInst.castShadow = true;
    woodInst.receiveShadow = true;
    trunkMats.forEach((m, i) => woodInst.setMatrixAt(i, m));
    woodInst.instanceMatrix.needsUpdate = true;
    L.add(woodInst);

    // Instanced alpha-cutout leaf cluster cards
    const cardGeo = new THREE.PlaneGeometry(1, 1);
    const leafInst = new THREE.InstancedMesh(cardGeo, leafCardMat, leafMatrices.length);
    leafInst.frustumCulled = false;
    leafInst.customDepthMaterial = leafDepthMat;
    leafInst.castShadow = true;
    leafInst.receiveShadow = true;
    leafMatrices.forEach((m, i) => {
      leafInst.setMatrixAt(i, m);
      leafInst.setColorAt(i, leafColors[i]);
    });
    leafInst.instanceMatrix.needsUpdate = true;
    if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
    this.leafInstMesh = leafInst;
    L.add(leafInst);
  }

    // ─── 2. EXACT 5×5 PILOTIS GRID (BRIGHT CHALK CONCRETE + GREY BASE COLLARS — PHOTOS #1, #2 & #4!) ───
  private buildPilotisGrid() {
    const L = this.layers.pilotisGrid;
    const pilMat = this.pigment(0xeeede7, this.textures.concreteWall, {
      roughness: 0.78, normalScale: new THREE.Vector2(0.14, 0.14),
    }, { scale: 0.55, amount: 0.10, streakAmount: 0.06, baseDirtHeight: 0.45, baseDirtStrength: 0.24, skyBounce: 0.55, cacheId: 'sav-pilotis' });
    const collarMat = this.pigment(0xa9a69f, this.textures.concreteWall, {
      roughness: 0.88,
    }, { scale: 0.8, amount: 0.14, streakAmount: 0, baseDirtHeight: 0.18, baseDirtStrength: 0.22, cacheId: 'sav-collar' });

    const xs = [-9.5, -4.75, 0, 4.75, 9.5];
    const zs = [-9.5, -4.75, 0, 4.75, 9.5];

    xs.forEach((x) => {
      zs.forEach((z) => {
        if (Math.abs(x) < 0.2 && Math.abs(z) < 0.2) return;
        const isPerimeter = Math.abs(x) >= 9.4 || Math.abs(z) >= 9.4;
        const h = isPerimeter ? Y_P1_B : Y_RF_B;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.162, h, 24), pilMat);
        col.position.set(x, h / 2, z);
        L.add(col);
        this.tag(col, 'pilotis');

        // Authentic chamfered grey concrete collar at floor datum (Photo #2 & #4!)
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.215, 0.13, 24), collarMat);
        collar.position.set(x, 0.065, z);
        L.add(collar);
        this.tag(collar, 'pilotis');

        // Piano Nobile interior pilotis collar ring
        if (!isPerimeter) {
          const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.11, 24), collarMat);
          c2.position.set(x, Y_P1 + 0.055, z);
          L.add(c2);
          this.tag(c2, 'pilotis');
        }
      });
    });
  }

  // ─── 3. CURVED REZ-DE-CHAUSSÉE (MUTED SAGE-TEAL STUCCO — PHOTO #1!) ───
  private buildGroundCurveAndVestibule() {
    const L = this.layers.groundCurve;
    const oliveMat = this.pigment(0x5d8276, this.textures.oliveStucco, {
      roughness: 0.70, normalScale: new THREE.Vector2(0.16, 0.16),
    }, { scale: 0.35, amount: 0.14, streakAmount: 0.10, baseDirtHeight: 0.55, baseDirtStrength: 0.24, skyBounce: 0.35, cacheId: 'sav-olive' });
    const steel = this.steelMat(0x161a1e, 0.32, 0.8);
    const gMat = this.glassMat(0.32, 0x9ab3c0);
    const white = this.pigment(0xf3f1eb, this.textures.whiteStucco, { roughness: 0.82 }, { scale: 0.4, amount: 0.08, streakAmount: 0, baseDirtStrength: 0, skyBounce: 0.0, cacheId: 'sav-inwhite' });
    const porc = new THREE.MeshPhysicalMaterial({ color: 0xf0eee9, roughness: 0.14, clearcoat: 0.9, clippingPlanes: this.sectionPlanes });

    // North curved steel-mullioned glazed vestibule facing Citroën drive (+Z)
    const curveR = 4.75;
    const arcSegs = 28;
    for (let i = 0; i < arcSegs; i++) {
      const a0 = -Math.PI * 0.44 + (i / arcSegs) * Math.PI * 0.88;
      const a1 = -Math.PI * 0.44 + ((i + 1) / arcSegs) * Math.PI * 0.88;
      const am = (a0 + a1) / 2;
      const segW = 2 * curveR * Math.sin((a1 - a0) / 2) + 0.015;
      const px = Math.sin(am) * curveR;
      const pz = 4.5 + Math.cos(am) * curveR;

      if (i === 13 || i === 14) {
        const tr = this.box(segW, 0.72, 0.12, px, 2.84, pz, steel, L, 'groundCurve');
        tr.rotation.y = am;
        continue;
      }

      // Low plinth curb + reflective glass pane + dense horizontal factory muntin bars (Photo #1!)
      const curb = this.box(segW, 0.28, 0.16, px, 0.18, pz, oliveMat, L, 'groundCurve');
      curb.rotation.y = am;
      const pane = this.box(segW - 0.03, 2.66, 0.03, px, 1.65, pz, gMat, L, 'groundCurve', false);
      pane.rotation.y = am;
      const mull = this.box(0.048, Y_P1_B - 0.06, 0.11, px - Math.cos(am) * (segW / 2), 1.64, pz + Math.sin(am) * (segW / 2), steel, L, 'groundCurve');
      mull.rotation.y = am;
      // 4 crisp horizontal steel transoms wrapping the curved entry glazing
      [0.85, 1.55, 2.25, 2.95].forEach((hy) => {
        const bar = this.box(segW, 0.032, 0.075, px, hy, pz, steel, L, 'groundCurve');
        bar.rotation.y = am;
      });
    }

    // Muted sage-teal solid ground volume wrapping East/South/West service rooms & garage (Photo #1 right!)
    this.box(0.24, Y_P1_B, 9.8, 4.75, Y_P1_B / 2, -0.3, oliveMat, L, 'groundCurve');
    this.box(0.24, Y_P1_B, 9.8, -4.75, Y_P1_B / 2, -0.3, oliveMat, L, 'groundCurve');
    this.box(9.5, Y_P1_B, 0.24, 0, Y_P1_B / 2, -5.2, oliveMat, L, 'groundCurve');
    this.box(4.2, Y_P1_B, 0.24, -6.8, Y_P1_B / 2, -5.2, oliveMat, L, 'groundCurve');
    this.box(0.24, Y_P1_B, 4.8, -8.8, Y_P1_B / 2, -2.8, oliveMat, L, 'groundCurve');
    // Subtle recessed expansion seams along the teal side facade (Photo #1 vertical lines!)
    [-2.5, 0.0, 2.5].forEach((sz) => {
      this.box(0.035, Y_P1_B - 0.1, 0.035, 4.88, Y_P1_B / 2, sz, this.steelMat(0x2d3f39, 0.85, 0.1), L, 'groundCurve', false);
    });
    // Lintel above 3-bay garage doors
    this.box(0.32, 0.65, 6.2, -4.75, 2.88, 2.4, oliveMat, L, 'groundCurve');
    // Vestibule steel overhang drip canopy
    this.box(3.1, 0.09, 1.35, 0, 2.98, 9.3, steel, L, 'groundCurve');

    // Iconic freestanding ritual washbasin inside curved entrance vestibule (Photo #4 detail!)
    const basinPed = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.78, 16), porc);
    basinPed.position.set(1.9, Y_PB + 0.39, 6.4);
    const basinBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.14, 0.18, 20), porc);
    basinBowl.position.set(1.9, Y_PB + 0.82, 6.4);
    L.add(basinPed, basinBowl);
    this.tag(basinPed, 'groundCurve');
    this.tag(basinBowl, 'groundCurve');

    // Doormat inside main entry + light switch plate on hall wall (Photo #4!)
    const matMesh = this.box(1.15, 0.02, 0.65, 0, Y_PB + 0.01, 7.6, this.steelMat(0x3a3733, 0.98, 0.0), L, 'groundCurve', false);
    void matMesh;
    this.box(0.09, 0.16, 0.03, 1.68, 1.35, 5.2, white, L, 'groundCurve', false);

    // Dark-umber rear corridor accent wall (Photo #4 background!)
    this.box(2.2, Y_P1_B - 0.1, 0.18, -3.4, Y_P1_B / 2, -2.5, this.steelMat(0x3c2c24, 0.9, 0.0), L, 'groundCurve');
  }

  // ─── 4. FLOOR SLABS (LUMINOUS OCHRE SALON, CREAM HALL, CONCRETE PAVERS TERRACE!) ───
  private buildFloorSlabs() {
    const L = this.layers.floorSlabs;
    const soffitMat = this.pigment(0xeeece6, this.textures.whiteStucco, {
      roughness: 0.86, normalScale: new THREE.Vector2(0.12, 0.12),
    }, { scale: 0.3, amount: 0.08, streakAmount: 0, baseDirtStrength: 0, skyBounce: 0.35, cacheId: 'sav-soffit' });
    const hallTiles = this.pigment(0xdcd8ce, this.textures.hallWhiteTiles, {
      roughness: 0.36, normalScale: new THREE.Vector2(0.85, 0.85),
    });
    const ochreTiles = this.pigment(0xc99642, this.textures.salonOchreTiles, {
      roughness: 0.28, metalness: 0.03, normalScale: new THREE.Vector2(0.82, 0.82),
    });
    const pavers = this.pigment(0xd4cfc4, this.textures.concretePavers, {
      roughness: 0.86, normalScale: new THREE.Vector2(0.75, 0.75),
    }, { scale: 0.3, amount: 0.16, streakAmount: 0, baseDirtStrength: 0.08, skyBounce: 0.5, cacheId: 'sav-pavers' });
    const parquetMat = this.pbr(this.textures.parquet, {
      color: 0xe6c89d, roughness: 0.38, normalScale: new THREE.Vector2(0.42, 0.42),
    });

    // Rez-de-chaussée cream ceramic tiled plinth (Photo #4!)
    this.box(16.0, 0.16, 15.6, -1.2, Y_PB - 0.08, 1.2, hallTiles, L, 'slabs');

    // Piano Nobile Slab (split cleanly around central ramp well X:-1.55..+1.55, Z:-4.6..+4.0)
    this.box(9.2, 0.25, D, -6.15, Y_P1 - 0.125, 0, soffitMat, L, 'slabs');
    // Dressing / bedrooms oak parquet + bath wet tile floor
    this.box(9.1, 0.035, 13.6, -6.15, Y_P1 + 0.018, -2.5, parquetMat, L, 'slabs');
    this.box(9.1, 0.035, 5.2, -6.15, Y_P1 + 0.018, 6.7, hallTiles, L, 'slabs');

    // East wing: Salon honey-ochre tile floor (Photo #2 & #5!) + Terrasse Suspendue weathered concrete pavers (Photo #2 & #3!)
    this.box(9.2, 0.25, D, 6.15, Y_P1 - 0.125, 0, soffitMat, L, 'slabs');
    this.box(9.1, 0.035, 10.6, 6.15, Y_P1 + 0.018, 4.1, ochreTiles, L, 'salon');
    this.box(9.1, 0.035, 8.0, 6.15, Y_P1 + 0.018, -5.4, pavers, L, 'terrace');

    // Hall bridges around ramp opening
    this.box(3.1, 0.25, 5.5, 0, Y_P1 - 0.125, 6.75, soffitMat, L, 'slabs');
    this.box(3.1, 0.035, 5.5, 0, Y_P1 + 0.018, 6.75, hallTiles, L, 'slabs');
    this.box(3.1, 0.25, 4.9, 0, Y_P1 - 0.125, -7.05, soffitMat, L, 'slabs');

    // Roof / Toit-Terrasse Slab — OPEN sky cutout above Terrasse Suspendue!
    this.box(12.3, 0.25, D, -4.6, Y_RF - 0.125, 0, soffitMat, L, 'slabs');
    this.box(9.2, 0.25, 10.6, 6.15, Y_RF - 0.125, 4.2, soffitMat, L, 'slabs');
    // Weathered concrete paver deck finish on roof terrace (Photo #3!)
    this.box(11.8, 0.035, D - 0.6, -4.6, Y_RF + 0.018, 0, pavers, L, 'terrace');
    this.box(8.8, 0.035, 10.0, 6.15, Y_RF + 0.018, 4.2, pavers, L, 'terrace');

    // Carved skylight aperture frame over Madame's turquoise bathroom (Photo #6!)
    const skFrame = this.steelMat(0x2a2f34, 0.4, 0.72);
    this.box(1.5, 0.34, 0.08, -7.8, Y_RF - 0.08, 0.25, skFrame, L, 'bath');
    this.box(1.5, 0.34, 0.08, -7.8, Y_RF - 0.08, 1.85, skFrame, L, 'bath');
    this.box(0.08, 0.34, 1.6, -8.55, Y_RF - 0.08, 1.05, skFrame, L, 'bath');
    this.box(0.08, 0.34, 1.6, -7.05, Y_RF - 0.08, 1.05, skFrame, L, 'bath');
    this.box(1.42, 0.04, 1.52, -7.8, Y_RF + 0.10, 1.05, this.glassMat(0.24, 0xe8f6ff), L, 'bath', false);
  }

  // ─── 5. DOUBLE-FLIGHT PROMENADE RAMP (ZERO Z-FIGHTING + CRISP WHITE STUCCO!) ───
  private buildRampAndHelicalStair() {
    const L = this.layers.rampAndStair;
    const white = this.pigment(0xf4f2ec, this.textures.whiteStucco, {
      roughness: 0.80, normalScale: new THREE.Vector2(0.12, 0.12),
    }, { scale: 0.4, amount: 0.07, streakAmount: 0.06, baseDirtHeight: 0.28, baseDirtStrength: 0.14, skyBounce: 0.25, cacheId: 'sav-ramp' });
    const slateTread = new THREE.MeshStandardMaterial({
      color: 0x3b4046, roughness: 0.68, metalness: 0.04, clippingPlanes: this.sectionPlanes,
    });
    const whiteRail = new THREE.MeshStandardMaterial({
      color: 0xf1f1ec, roughness: 0.32, metalness: 0.35, clippingPlanes: this.sectionPlanes,
    });
    const blackRail = this.steelMat(0x16191c, 0.34, 0.72);
    const skirtMat = this.pigment(0x9b9993, this.textures.concreteWall, { roughness: 0.88 });

    const makeRampFlight = (x: number, z0: number, y0: number, z1: number, y1: number, w = 1.38, doubleWhiteTop = false) => {
      const dz = z1 - z0;
      const dy = y1 - y0;
      const len = Math.hypot(dz, dy);
      const ang = Math.atan2(dy, dz);
      const grp = new THREE.Group();
      grp.position.set(x, (y0 + y1) / 2, (z0 + z1) / 2);
      grp.rotation.x = -ang;

      // Structural slab cleanly BELOW dark slate tread (prevents z-fighting!)
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, len), white);
      slab.position.set(0, -0.11, 0);
      grp.add(slab);
      const tread = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.032, len), slateTread);
      tread.position.set(0, 0.012, 0);
      grp.add(tread);

      [-w / 2 - 0.06, w / 2 + 0.06].forEach((ox) => {
        if (doubleWhiteTop) {
          // Authentic upper terrace double-rail white tubular steel balustrade (Photo #2 & #3!)
          const curb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, len), white);
          curb.position.set(ox, 0.07, 0);
          grp.add(curb);
          [0.52, 0.96].forEach((ry) => {
            const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 10), whiteRail);
            pipe.rotation.x = Math.PI / 2;
            pipe.position.set(ox, ry, 0);
            grp.add(pipe);
          });
          for (let pz = -len / 2 + 0.3; pz <= len / 2 - 0.2; pz += 1.6) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.96, 8), whiteRail);
            post.position.set(ox, 0.48, pz);
            grp.add(post);
          }
        } else {
          // Solid white Purist parapet wall with crisp dark steel top rail (Photo #2 & #3!)
          const par = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.96, len), white);
          par.position.set(ox, 0.45, 0);
          grp.add(par);
          const coping = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.035, len), skirtMat);
          coping.position.set(ox, 0.945, 0);
          grp.add(coping);
        }
      });
      L.add(grp);
      this.tag(grp, 'ramp');
    };

    // Lower interior double-flight ramp (PB → Landing → P1)
    makeRampFlight(0.75, 4.0, Y_PB, -4.4, 1.78, 1.38, false);
    this.box(2.9, 0.20, 1.55, 0, 1.70, -4.95, slateTread, L, 'ramp');
    makeRampFlight(-0.75, -4.2, 1.78, 3.8, Y_P1, 1.38, false);

    // Upper Terrasse Suspendue exterior ramp (STRICTLY outside Salon glass Z: -1.6..-8.4 — exact Photo #2!)
    makeRampFlight(2.55, -1.65, Y_P1, -7.8, 5.08, 1.32, false);
    this.box(2.9, 0.20, 1.35, 1.7, 5.0, -8.45, white, L, 'ramp');
    makeRampFlight(0.85, -7.8, 5.08, -1.65, Y_RF, 1.32, true);

    // ─── HELICAL SCULPTURAL WHITE STAIRCASE (Photo #4 exact ribbon geometry + black rail!) ───
    const stX = -2.85, stZ = 2.1, rIn = 0.22, rOut = 1.24;
    const steps = 38;
    for (let i = 0; i < steps; i++) {
      const f = i / steps;
      const ang = f * Math.PI * 3.1;
      const sy = Y_PB + f * (Y_RF - Y_PB);
      const tread = new THREE.Mesh(new THREE.BoxGeometry(rOut - rIn, 0.13, 0.30), white);
      tread.position.set(stX + Math.cos(ang) * ((rIn + rOut) / 2), sy, stZ + Math.sin(ang) * ((rIn + rOut) / 2));
      tread.rotation.y = -ang;
      L.add(tread);
      this.tag(tread, 'stair');
    }
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, Y_RF - Y_PB, 20), white);
    core.position.set(stX, (Y_RF + Y_PB) / 2, stZ);
    L.add(core);
    this.tag(core, 'stair');

    // Continuous smooth curved white ribbon balustrade wall + grey concrete baseboard skirting (Photo #4!)
    const ribPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const f = i / 48;
      const a = 0.4 + f * Math.PI * 2.15;
      ribPts.push(new THREE.Vector3(stX + Math.cos(a) * rOut, Y_PB + 0.96 + f * (Y_P1 - Y_PB), stZ + Math.sin(a) * rOut));
    }
    const ribCurve = new THREE.CatmullRomCurve3(ribPts);
    const railTube = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 72, 0.025, 10, false), blackRail);
    L.add(railTube);
    this.tag(railTube, 'stair');
    // Vertical black-steel stanchion posts connecting curved handrail down to ribbon balustrade / treads
    for (let si = 0; si <= 10; si++) {
      const rp = ribCurve.getPoint(si / 10);
      const postH = 0.65;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, postH, 8), blackRail);
      post.position.set(rp.x, rp.y - postH / 2, rp.z);
      L.add(post);
      this.tag(post, 'stair');
    }

    // Solid curved sculptural guard drum (with double-sided material + grey base plinth ring!)
    const drumRibMat = white.clone();
    drumRibMat.side = THREE.DoubleSide;
    const lowerRib = new THREE.Mesh(new THREE.CylinderGeometry(rOut, rOut, 1.15, 42, 1, true, 0.35, Math.PI * 1.48), drumRibMat);
    lowerRib.position.set(stX, Y_PB + 0.58, stZ);
    L.add(lowerRib);
    this.tag(lowerRib, 'stair');
    const skirtRib = new THREE.Mesh(new THREE.CylinderGeometry(rOut + 0.015, rOut + 0.015, 0.12, 42, 1, true, 0.35, Math.PI * 1.48), skirtMat);
    skirtRib.position.set(stX, Y_PB + 0.06, stZ);
    L.add(skirtRib);
    const upperRib = new THREE.Mesh(new THREE.CylinderGeometry(rOut, rOut, 1.25, 42, 1, true, 2.2, Math.PI * 1.55), drumRibMat);
    upperRib.position.set(stX, Y_P1 + 0.62, stZ);
    L.add(upperRib);
    this.tag(upperRib, 'stair');
  }

  // ─── 6. PIANO NOBILE ENVELOPE (LUMINOUS CHALK-WHITE PURIST STUCCO — PHOTO #1!) ───
  private buildPianoNobileEnvelopeAndRooms() {
    const L = this.layers.pianoNobileWalls;
    const white = this.pigment(0xf5f3ed, this.textures.whiteStucco, {
      roughness: 0.84, normalScale: new THREE.Vector2(0.14, 0.14),
    }, { scale: 0.28, amount: 0.10, streakAmount: 0.09, baseDirtHeight: 0.4, baseDirtStrength: 0.08, skyBounce: 0.72, cacheId: 'sav-facade' });
    const roseWall = this.pigment(0xeab49a, this.textures.oliveStucco, {
      roughness: 0.82, normalScale: new THREE.Vector2(0.16, 0.16),
    }, { scale: 0.4, amount: 0.06, streakAmount: 0, baseDirtStrength: 0, skyBounce: 0.0, cacheId: 'sav-rose' });
    // Crisp glossy off-white rectangular ceramic bathroom tiles (Photo #6!)
    const bathTileWall = new THREE.MeshPhysicalMaterial({
      color: 0xf4f4ef,
      normalMap: this.textures.bathWallTiles.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: this.textures.bathWallTiles.roughnessMap,
      roughness: 0.18,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      clippingPlanes: this.sectionPlanes,
      clipShadows: true,
    });
    const turq = this.pbr(this.textures.turquoiseMosaic, {
      roughness: 0.14, metalness: 0.05, bumpScale: 0.018,
    });
    const zinc = this.steelMat(0xadb4b8, 0.36, 0.78);

    const hBandLow = 1.05;
    const hBandHigh = 0.72;
    const yLow = Y_P1 + hBandLow / 2;
    const yHigh = Y_RF_B - hBandHigh / 2;
    const tWall = 0.26;

    // 4 Continuous Cantilevered Facades (Photo #1 exact horizontal box!)
    [D / 2 - tWall / 2, -D / 2 + tWall / 2].forEach((fz) => {
      this.box(W, hBandLow, tWall, 0, yLow, fz, white, L, 'facade');
      this.box(W, hBandHigh, tWall, 0, yHigh, fz, white, L, 'facade');
    });
    [W / 2 - tWall / 2, -W / 2 + tWall / 2].forEach((fx) => {
      this.box(tWall, hBandLow, D, fx, yLow, 0, white, L, 'facade');
      this.box(tWall, hBandHigh, D, fx, yHigh, 0, white, L, 'facade');
    });

    // Corner solid piers cleanly framing ribbon windows (Photo #1 corners!)
    [[-10.12, 9.37], [10.12, 9.37], [-10.12, -9.37], [10.12, -9.37]].forEach(([px, pz]) => {
      this.box(1.26, Y_RF_B - Y_P1, 0.28, px, (Y_P1 + Y_RF_B) / 2, pz, white, L, 'facade');
    });
    [[-10.62, 8.85], [10.62, 8.85], [-10.62, -8.85], [10.62, -8.85]].forEach(([px, pz]) => {
      this.box(0.28, Y_RF_B - Y_P1, 1.26, px, (Y_P1 + Y_RF_B) / 2, pz, white, L, 'facade');
    });

    // Roof Parapet coping wall + galvanized zinc cap flashing rim
    const pH = 0.88;
    [D / 2 - 0.13, -D / 2 + 0.13].forEach((fz) => {
      this.box(W, pH, 0.26, 0, Y_RF + pH / 2, fz, white, L, 'facade');
      this.box(W + 0.04, 0.045, 0.30, 0, Y_RF + pH + 0.02, fz, zinc, L, 'facade', false);
    });
    [W / 2 - 0.13, -W / 2 + 0.13].forEach((fx) => {
      this.box(0.26, pH, D, fx, Y_RF + pH / 2, 0, white, L, 'facade');
      this.box(0.30, 0.045, D + 0.04, fx, Y_RF + pH + 0.02, 0, zinc, L, 'facade', false);
    });

    // Interior Partitions — Piano Nobile (free-plan non-loadbearing!)
    const hIn = Y_RF_B - Y_P1;
    const yIn = Y_P1 + hIn / 2;

    // Salon iconic pale peach / salmon-rose far end wall (Photo #5!)
    this.box(0.18, hIn, 7.6, 10.42, yIn, 3.0, roseWall, L, 'salon');
    // Salon -> Terrasse wall pier beside giant sliding window
    this.box(3.4, hIn, 0.18, 9.0, yIn, -1.35, white, L, 'salon');
    // Chambre Madame / Turquoise Bathroom glazed rectangular ceramic walls (Photo #6!)
    this.box(0.14, hIn, 7.4, -3.5, yIn, 5.2, white, L, 'bath');
    this.box(6.8, hIn, 0.14, -7.1, yIn, 3.8, white, L, 'bath');
    // Glossy white rectangular ceramic tile liner + turquoise splash zone (Photo #6!)
    this.box(0.08, hIn - 0.08, 4.5, -10.46, yIn, 1.5, bathTileWall, L, 'bath');
    this.box(4.7, hIn - 0.08, 0.08, -8.15, yIn, -0.68, bathTileWall, L, 'bath');
    this.box(0.06, 1.15, 2.3, -10.42, Y_P1 + 0.58, 0.85, turq, L, 'bath');
    // Chambre Monsieur / Fils
    this.box(6.6, hIn, 0.14, -7.1, yIn, -3.6, white, L, 'facade');
    this.box(0.14, hIn, 5.6, -4.4, yIn, -6.4, white, L, 'facade');
    // Solid masonry pier between Terrasse Suspendue and Ramp glazing with dark exterior door opening
    this.box(0.20, hIn, 2.2, 1.65, yIn, -7.8, white, L, 'terrace');
  }

  // ─── 7. RECESSED RIBBON WINDOWS + DENSE HORIZONTAL-BAR RAMP CURTAIN GLAZING (PHOTOS #1–#4!) ───
  private buildRibbonWindowsAndRampGlazing() {
    const L = this.layers.ribbonWindows;
    const blackSteel = this.steelMat(0x161a1e, 0.30, 0.82);
    const whiteSash = new THREE.MeshStandardMaterial({ color: 0xe6e4dd, roughness: 0.42, metalness: 0.25, clippingPlanes: this.sectionPlanes });
    const glass = this.glassMat(0.32, 0x99b6c7);
    const sillZinc = this.steelMat(0x9ca4aa, 0.38, 0.72);

    const winY = 5.11;
    const winH = 1.24;

    // North (+Z) continuous recessed glazed ribbon window (Photo #1 front-left!)
    this.box(19.0, 0.04, 0.34, 0, winY - winH / 2 + 0.01, D / 2 - 0.13, sillZinc, L, 'ribbonWindow');
    this.box(19.0, winH, 0.03, 0, winY, D / 2 - 0.18, glass, L, 'ribbonWindow', false);
    for (let x = -9.4; x <= 9.4; x += 1.18) {
      this.box(0.046, winH, 0.11, x, winY, D / 2 - 0.18, blackSteel, L, 'ribbonWindow');
      // Subtle white inner sliding sash vertical divider (Photo #5!)
      if (Math.abs(Math.round(x)) % 2 === 0) {
        this.box(0.025, winH - 0.06, 0.06, x + 0.06, winY, D / 2 - 0.20, whiteSash, L, 'ribbonWindow', false);
      }
    }
    this.box(19.1, 0.055, 0.12, 0, winY + winH / 2, D / 2 - 0.17, blackSteel, L, 'ribbonWindow');
    this.box(19.1, 0.055, 0.12, 0, winY - winH / 2, D / 2 - 0.17, blackSteel, L, 'ribbonWindow');
    // Continuous horizontal glazing transom bar mid-height for crisp architectural shadow
    this.box(19.1, 0.028, 0.06, 0, winY - 0.12, D / 2 - 0.18, blackSteel, L, 'ribbonWindow', false);

    // South (-Z) ribbon window (open-air unglazed right section overlooking Terrasse Suspendue!)
    this.box(12.2, 0.04, 0.34, -3.6, winY - winH / 2 + 0.01, -D / 2 + 0.13, sillZinc, L, 'ribbonWindow');
    this.box(12.2, winH, 0.03, -3.6, winY, -D / 2 + 0.18, glass, L, 'ribbonWindow', false);
    for (let x = -9.4; x <= 2.4; x += 1.18) {
      this.box(0.046, winH, 0.11, x, winY, -D / 2 + 0.18, blackSteel, L, 'ribbonWindow');
    }
    this.box(12.2, 0.055, 0.12, -3.6, winY + winH / 2, -D / 2 + 0.17, blackSteel, L, 'ribbonWindow');
    this.box(12.2, 0.055, 0.12, -3.6, winY - winH / 2, -D / 2 + 0.17, blackSteel, L, 'ribbonWindow');

    // East (+X) — Photo #1 RIGHT side: left bay glazed, right bays OPEN directly into Terrasse Suspendue!
    this.box(0.34, 0.04, 18.8, W / 2 - 0.13, winY - winH / 2 + 0.01, 0, sillZinc, L, 'ribbonWindow');
    this.box(0.03, winH, 9.8, W / 2 - 0.18, winY, 4.1, glass, L, 'ribbonWindow', false);
    for (let z = -0.6; z <= 8.6; z += 1.18) {
      this.box(0.11, winH, 0.046, W / 2 - 0.18, winY, z, blackSteel, L, 'ribbonWindow');
    }
    this.box(0.12, 0.055, 9.8, W / 2 - 0.17, winY + winH / 2, 4.1, blackSteel, L, 'ribbonWindow');
    this.box(0.12, 0.055, 9.8, W / 2 - 0.17, winY - winH / 2, 4.1, blackSteel, L, 'ribbonWindow');

    // West (-X) ribbon window
    this.box(0.34, 0.04, 18.8, -W / 2 + 0.13, winY - winH / 2 + 0.01, 0, sillZinc, L, 'ribbonWindow');
    this.box(0.03, winH, 16.8, -W / 2 + 0.18, winY, 0, glass, L, 'ribbonWindow', false);
    for (let z = -8.4; z <= 8.4; z += 1.18) {
      this.box(0.11, winH, 0.046, -W / 2 + 0.18, winY, z, blackSteel, L, 'ribbonWindow');
    }

    // ─── ICONIC TRAPEZOIDAL HORIZONTAL-BARRED RAMP CURTAIN WALL (EXACT PHOTOS #2, #3, #4!) ───
    const rWallX = 1.65;
    const zStart = -7.8, zEnd = -1.6;
    const rLen = zEnd - zStart;
    this.box(0.03, 2.9, rLen, rWallX, Y_P1 + 1.45, (zStart + zEnd) / 2, glass, L, 'ribbonWindow', false);
    for (let b = 0; b <= 11; b++) {
      const by = Y_P1 + 0.08 + (b / 11) * 2.82;
      this.box(0.085, 0.028, rLen, rWallX, by, (zStart + zEnd) / 2, blackSteel, L, 'ribbonWindow');
    }
    [zStart, -5.7, -3.6, zEnd].forEach((pz) => {
      this.box(0.09, 2.95, 0.055, rWallX, Y_P1 + 1.47, pz, blackSteel, L, 'ribbonWindow');
    });
  }

  // ─── 8. ROOF SOLARIUM CURVED PURIST SCREENS + TALL CYLINDRICAL CHIMNEY FLUE (PHOTOS #1 & #3!) ───
  private buildSolariumAndChimney() {
    const L = this.layers.solariumWalls;
    const white = this.pigment(0xf5f3ed, this.textures.whiteStucco, {
      roughness: 0.84, normalScale: new THREE.Vector2(0.14, 0.14),
    }, { scale: 0.28, amount: 0.10, streakAmount: 0.11, baseDirtHeight: 0.35, baseDirtStrength: 0.10, skyBounce: 0.65, cacheId: 'sav-sol' });
    const rose = this.pigment(0xd89c8a, this.textures.oliveStucco, { roughness: 0.82 }, { scale: 0.35, amount: 0.08, streakAmount: 0.06, baseDirtStrength: 0.06, skyBounce: 0.4, cacheId: 'sav-solrose' });
    const sky = this.pigment(0x98bdd4, this.textures.oliveStucco, { roughness: 0.82 }, { scale: 0.35, amount: 0.08, streakAmount: 0.06, baseDirtStrength: 0.06, skyBounce: 0.4, cacheId: 'sav-solsky' });
    const zinc = this.steelMat(0xb2b8bc, 0.36, 0.78);

    const sH = Y_TOP - Y_RF;
    const makeCurve = (pts: [number, number][], height: number, mat: THREE.Material) => {
      const curvePts = pts.map(([x, z]) => new THREE.Vector2(x, z));
      const innerPts = pts.map(([x, z]) => new THREE.Vector2(x * 0.955, z - 0.26)).reverse();
      const shape = new THREE.Shape();
      shape.moveTo(curvePts[0].x, curvePts[0].y);
      shape.splineThru(curvePts.slice(1));
      shape.lineTo(innerPts[0].x, innerPts[0].y);
      shape.splineThru(innerPts.slice(1));
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: height, curveSegments: 42, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 2 });
      const m = new THREE.Mesh(geo, mat);
      m.rotation.x = -Math.PI / 2;
      m.position.y = Y_RF;
      L.add(m);
      this.tag(m, 'solarium');
    };

    // Main outer curved Purist white solarium wind-break drum (Photo #1 silhouette!)
    makeCurve([[-5.8, -0.5], [-4.8, 3.2], [-2.0, 5.4], [1.6, 5.6], [4.2, 3.6], [4.8, 0.2]], sH, white);
    // Secondary rear curved shell matching Photo #1 twin-drum roof skyline!
    makeCurve([[-7.6, -5.2], [-5.2, -3.2], [-2.0, -3.4], [0.5, -5.0]], sH * 0.94, white);
    // Inner Purist terracotta-rose accent screen
    makeCurve([[-4.2, -1.6], [-2.8, 0.8], [-0.4, 1.5], [1.9, 0.8]], sH * 0.86, rose);
    // Sky-blue baffle screen near ramp head
    this.box(0.24, sH * 0.92, 3.6, -5.8, Y_RF + sH * 0.46, -3.2, sky, L, 'solarium');
    // Framed Seine picture-window opening (Photo #1 rectangular niche!)
    this.box(2.4, 0.24, 0.34, -2.6, Y_RF + sH - 0.12, 6.2, white, L, 'solarium');
    this.box(2.44, 0.04, 0.38, -2.6, Y_RF + sH + 0.02, 6.2, zinc, L, 'solarium', false);
    this.box(0.26, sH, 0.34, -3.8, Y_RF + sH / 2, 6.2, white, L, 'solarium');
    this.box(0.26, sH, 0.34, -1.4, Y_RF + sH / 2, 6.2, white, L, 'solarium');

    // Tall cylindrical white concrete chimney flue rising behind ramp glazing (Photo #3!)
    const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 4.9, 24), white);
    chim.position.set(1.35, Y_RF + 2.45, -1.65);
    L.add(chim);
    this.tag(chim, 'solarium');
    const chimCap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 24), zinc);
    chimCap.position.set(1.35, Y_RF + 4.92, -1.65);
    L.add(chimCap);
  }

  // ─── 9. CLICKABLE ANIMATED DOORS (SWING & SLIDE — SIGNATURE BLACK WAIST BAR ON PHOTO #2!) ───
  private buildOperableDoors() {
    const L = this.layers.doorsOperable;
    const steel = this.steelMat(0x161a1e, 0.30, 0.80);
    const glass = this.glassMat(0.32, 0x99b6c7);
    const oak = this.pbr(this.textures.parquet, { color: 0xa47b50, roughness: 0.56 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xe6ebf0, metalness: 0.94, roughness: 0.14, clippingPlanes: this.sectionPlanes });

    // 1. Main Glazed Steel Entry Door (curved RDC vestibule front)
    const entryPivot = new THREE.Group();
    entryPivot.position.set(-0.62, Y_PB, 9.25);
    const eLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.24, 2.42, 0.08), steel);
    eLeaf.position.set(0.62, 1.21, 0);
    const eGlass = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.02, 0.10), glass);
    eGlass.position.set(0.62, 1.25, 0);
    const eBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 10), chrome);
    eBar.rotation.z = Math.PI / 2;
    eBar.position.set(0.62, 1.05, 0.08);
    entryPivot.add(eLeaf, eGlass, eBar);
    L.add(entryPivot);
    this.tag(entryPivot, 'door', 'door-main-entry');
    this.doors.push({ id: 'door-main-entry', label: 'Entrada Principal (Vestíbulo)', kind: 'swing', group: entryPivot, open: false, progress: 0, closedVal: 0, openVal: -1.42 });

    // 2. Giant Panoramic Sliding Glass Door (Salon <-> Terrasse Suspendue) WITH SIGNATURE BLACK WAIST BAR (Photo #2!)
    const salonSlide = new THREE.Group();
    salonSlide.position.set(5.4, Y_P1, -1.35);
    const sFrameTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.09, 0.10), steel);
    sFrameTop.position.set(0, 2.86, 0);
    const sFrameBot = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.07, 0.10), steel);
    sFrameBot.position.set(0, 0.035, 0);
    const sGlass = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.80, 0.035), glass);
    sGlass.position.set(0, 1.44, 0);
    // Signature horizontal black steel waist rail across glass wall (Photo #2!)
    const sWaist = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.11, 0.11), steel);
    sWaist.position.set(0, 0.65, 0.01);
    [-2.75, 0, 2.75].forEach((mx) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.9, 0.10), steel);
      m.position.set(mx, 1.45, 0);
      salonSlide.add(m);
    });
    salonSlide.add(sFrameTop, sFrameBot, sGlass, sWaist);
    L.add(salonSlide);
    this.tag(salonSlide, 'door', 'door-salon-terrace', false);
    this.doors.push({ id: 'door-salon-terrace', label: 'Cristalera Corredera (Salón → Terraza)', kind: 'slide', group: salonSlide, open: false, progress: 0, closedVal: 5.4, openVal: 2.0 });

    // 3. Tall Dark Charcoal Exterior Door on Terrasse Suspendue (Photos #2 & #3 left of ramp!)
    const terrDoor = new THREE.Group();
    terrDoor.position.set(1.65, Y_P1, -6.1);
    const tLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.38, 0.96), steel);
    tLeaf.position.set(0, 1.19, 0.48);
    const tHandle = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), chrome);
    tHandle.position.set(0.07, 1.05, 0.85);
    terrDoor.add(tLeaf, tHandle);
    L.add(terrDoor);
    this.tag(terrDoor, 'door', 'door-terrace-ext');
    this.doors.push({ id: 'door-terrace-ext', label: 'Puerta Exterior (Terraza Suspendida)', kind: 'swing', group: terrDoor, open: false, progress: 0, closedVal: 0, openVal: 1.45 });

    // 4. 3-Bay Garage Swing Doors (West RDC)
    [0.6, 2.4, 4.2].forEach((gz, idx) => {
      const gp = new THREE.Group();
      gp.position.set(-4.75, Y_PB, gz - 0.78);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.45, 1.54), oak);
      gl.position.set(0, 1.225, 0.77);
      const gh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.05), chrome);
      gh.position.set(-0.07, 1.15, 1.38);
      gp.add(gl, gh);
      L.add(gp);
      const did = `door-garage-${idx + 1}`;
      this.tag(gp, 'door', did);
      this.doors.push({ id: did, label: `Puerta Garaje ${idx + 1} (Citroën)`, kind: 'swing', group: gp, open: false, progress: 0, closedVal: 0, openVal: 1.45 });
    });

    // 5. Madame's Bathroom White Lacquered Door (Photo #6!)
    const bathPivot = new THREE.Group();
    bathPivot.position.set(-5.8, Y_P1, 3.8);
    const bLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.25, 0.07), new THREE.MeshStandardMaterial({ color: 0xeae8e2, roughness: 0.48, clippingPlanes: this.sectionPlanes }));
    bLeaf.position.set(0.475, 1.125, 0);
    const bKnob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), chrome);
    bKnob.position.set(0.84, 1.05, 0.08);
    bathPivot.add(bLeaf, bKnob);
    L.add(bathPivot);
    this.tag(bathPivot, 'door', 'door-bath');
    this.doors.push({ id: 'door-bath', label: 'Puerta Baño Turquesa (Madame)', kind: 'swing', group: bathPivot, open: false, progress: 0, closedVal: 0, openVal: -1.45 });
  }

  // ─── 10. PHOTO-EXACT INTERIORS (PHOTOS #2, #5 & #6!) ───
  private buildInteriorsFurnitureAndBath() {
    const L = this.layers.interiorsFurniture;
    const turq = this.pbr(this.textures.turquoiseMosaic, { roughness: 0.14, metalness: 0.06, bumpScale: 0.018 });
    const white = new THREE.MeshStandardMaterial({ color: 0xe9e7e0, roughness: 0.72, clippingPlanes: this.sectionPlanes });
    const porc = new THREE.MeshPhysicalMaterial({ color: 0xf2f0eb, roughness: 0.12, clearcoat: 0.92, clippingPlanes: this.sectionPlanes });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xe9edf2, metalness: 0.96, roughness: 0.11, envMapIntensity: 1.85, clippingPlanes: this.sectionPlanes });
    const brass = new THREE.MeshStandardMaterial({ color: 0x9c845a, metalness: 0.85, roughness: 0.28, clippingPlanes: this.sectionPlanes });
    const leather = new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: 0.36, metalness: 0.06, clippingPlanes: this.sectionPlanes });
    const cognac = new THREE.MeshStandardMaterial({ color: 0x6f4328, roughness: 0.42, metalness: 0.04, clippingPlanes: this.sectionPlanes });
    const black = this.steelMat(0x16191d, 0.42, 0.6);
    const brick = this.pbr(this.textures.fireplaceBrick, { color: 0xc2937c, roughness: 0.92 });
    const linen = new THREE.MeshStandardMaterial({
      map: this.textures.linenFabric.map,
      bumpMap: this.textures.linenFabric.bumpMap,
      bumpScale: 0.045,
      roughness: 0.96,
      side: THREE.DoubleSide,
      clippingPlanes: this.sectionPlanes,
    });
    const soil = new THREE.MeshStandardMaterial({ color: 0x3b2f23, roughness: 1.0, clippingPlanes: this.sectionPlanes });
    const shrubMat = new THREE.MeshStandardMaterial({
      map: this.textures.shrubClusterMap,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.88,
      clippingPlanes: this.sectionPlanes,
    });
    const water = new THREE.MeshPhysicalMaterial({
      color: 0x4b747a, roughness: 0.05, metalness: 0.15, reflectivity: 1.0, clearcoat: 1.0, transparent: true, opacity: 0.82, clippingPlanes: this.sectionPlanes,
    });

    // ─── PHOTO #6: MADAME'S ICONIC TURQUOISE MOSAIC BATHROOM ───
    // Sunken rectangular mosaic bathtub (hollowed turquoise rim framing recessed porcelain basin!)
    this.box(2.15, 0.56, 0.16, -8.8, Y_P1 + 0.28, 0.175, turq, L, 'bath');
    this.box(2.15, 0.56, 0.16, -8.8, Y_P1 + 0.28, 1.265, turq, L, 'bath');
    this.box(0.16, 0.56, 1.25, -9.795, Y_P1 + 0.28, 0.72, turq, L, 'bath');
    this.box(0.16, 0.56, 1.25, -7.805, Y_P1 + 0.28, 0.72, turq, L, 'bath');
    this.box(1.86, 0.16, 0.96, -8.8, Y_P1 + 0.18, 0.72, porc, L, 'bath');
    this.box(1.82, 0.04, 0.92, -8.8, Y_P1 + 0.27, 0.72, water, L, 'bath', false);
    // Chrome deck-mount faucets
    [-9.52, -9.28].forEach((fx) => {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 10), chrome);
      f.position.set(fx, Y_P1 + 0.65, 0.28);
      L.add(f);
    });
    // Sculpted S-curved chaise-longue lounger seamlessly joined to tub (Photo #6!)
    const chaiseShape = new THREE.Shape();
    chaiseShape.moveTo(0, 0);
    chaiseShape.lineTo(1.92, 0);
    chaiseShape.lineTo(1.92, 0.28);
    chaiseShape.bezierCurveTo(1.55, 0.50, 1.22, 0.50, 0.92, 0.32);
    chaiseShape.bezierCurveTo(0.55, 0.14, 0.22, 0.48, 0.08, 0.58);
    chaiseShape.lineTo(0, 0.58);
    chaiseShape.closePath();
    const chaise = new THREE.Mesh(new THREE.ExtrudeGeometry(chaiseShape, { depth: 0.74, curveSegments: 24, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02 }), turq);
    chaise.position.set(-9.5, Y_P1, 1.38);
    L.add(chaise);
    this.tag(chaise, 'bath');

    // Hollowed built-in white wooden shelving niche cabinet framing left edge of Photo #6!
    const cabX = -7.0, cabZ = 2.65;
    this.box(0.06, 2.22, 0.44, cabX - 0.42, Y_P1 + 1.11, cabZ, white, L, 'bath'); // left side
    this.box(0.06, 2.22, 0.44, cabX + 0.42, Y_P1 + 1.11, cabZ, white, L, 'bath'); // right side
    this.box(0.90, 0.06, 0.44, cabX, Y_P1 + 2.19, cabZ, white, L, 'bath'); // top cap
    this.box(0.90, 0.08, 0.44, cabX, Y_P1 + 0.04, cabZ, white, L, 'bath'); // plinth
    this.box(0.90, 0.06, 0.44, cabX, Y_P1 + 0.96, cabZ, white, L, 'bath'); // mid divider shelf
    this.box(0.84, 0.04, 0.42, cabX, Y_P1 + 0.50, cabZ, white, L, 'bath'); // lower shelf
    this.box(0.86, 2.18, 0.04, cabX, Y_P1 + 1.11, cabZ - 0.20, new THREE.MeshStandardMaterial({ color: 0xd5d1c8, roughness: 0.85, clippingPlanes: this.sectionPlanes }), L, 'bath'); // recessed back panel

    // Brass shower curtain rod spanning cabinet-to-wall + pleated cream linen curtain pulled clear of chaise (Photo #6!)
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.95, 12), brass);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(-8.9, Y_P1 + 2.18, 1.88);
    L.add(rod);
    const curtainGeo = new THREE.PlaneGeometry(0.68, 2.08, 20, 2);
    const cpos = curtainGeo.attributes.position;
    for (let i = 0; i < cpos.count; i++) {
      cpos.setZ(i, Math.sin(cpos.getX(i) * 28.0) * 0.052);
    }
    curtainGeo.computeVertexNormals();
    const curtain = new THREE.Mesh(curtainGeo, linen);
    curtain.position.set(-10.02, Y_P1 + 1.12, 1.88);
    L.add(curtain);
    this.tag(curtain, 'bath');

    // Detailed pedestal porcelain sink + toilet cistern + cast-iron ribbed radiator (Photo #6!)
    const sinkPed = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.76, 16), porc);
    sinkPed.position.set(-8.0, Y_P1 + 0.38, -0.15);
    const sinkBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 0.14, 24), porc);
    sinkBowl.position.set(-8.0, Y_P1 + 0.81, -0.15);
    const sinkRim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.025, 10, 24), porc);
    sinkRim.rotation.x = Math.PI / 2; sinkRim.position.set(-8.0, Y_P1 + 0.88, -0.15);
    const sinkFaucet = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 8), chrome);
    sinkFaucet.position.set(-8.0, Y_P1 + 0.93, -0.36);
    const toiletBase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.20, 0.40, 18), porc);
    toiletBase.position.set(-6.9, Y_P1 + 0.20, -0.12);
    const toiletSeat = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 10, 20), porc);
    toiletSeat.rotation.x = Math.PI / 2; toiletSeat.position.set(-6.9, Y_P1 + 0.42, -0.12);
    this.box(0.36, 0.42, 0.18, -6.9, Y_P1 + 0.62, -0.44, porc, L, 'bath');
    L.add(sinkPed, sinkBowl, sinkRim, sinkFaucet, toiletBase, toiletSeat);
    for (let ri = 0; ri < 10; ri++) {
      this.box(0.035, 0.56, 0.16, -6.2 + ri * 0.06, Y_P1 + 0.34, -0.52, white, L, 'bath');
    }

    // ─── PHOTO #5: SALON SUSPENDED CHROME LIGHTING TROUGH, BRICK FIREPLACE & RADIATOR SHELF ───
    // Iconic suspended polished-chrome linear lighting trough down Salon centerline (Photo #5!)
    const trough = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 7.6, 16, 1, false, Math.PI, Math.PI), chrome);
    trough.rotation.z = Math.PI / 2;
    trough.rotation.y = Math.PI / 2;
    trough.position.set(6.4, Y_RF_B - 0.52, 3.0);
    L.add(trough);
    [0.8, 5.2].forEach((rz) => {
      const rodS = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.52, 8), chrome);
      rodS.position.set(6.4, Y_RF_B - 0.26, rz);
      L.add(rodS);
    });

    // Dark timber/black horizontal shelf & ribbed radiator enclosure beneath Salon ribbon window (Photo #5!)
    this.box(7.8, 0.05, 0.42, 6.4, Y_P1 + 0.94, 9.1, black, L, 'salon');
    this.box(3.2, 0.78, 0.26, 6.4, Y_P1 + 0.46, 9.16, black, L, 'salon');

    // Minimalist red-brick & black-steel fireplace with OPEN dark hearth cavity (Photo #5 lower-right!)
    this.box(0.75, 0.12, 1.48, 9.95, Y_P1 + 0.06, 5.5, black, L, 'salon'); // hearth base
    this.box(0.16, 0.82, 1.42, 10.24, Y_P1 + 0.52, 5.5, brick, L, 'salon'); // exposed rear brickwork
    this.box(0.72, 0.82, 0.16, 9.95, Y_P1 + 0.52, 4.86, brick, L, 'salon'); // brick cheek N
    this.box(0.72, 0.82, 0.16, 9.95, Y_P1 + 0.52, 6.14, brick, L, 'salon'); // brick cheek S
    this.box(0.84, 0.09, 1.54, 9.92, Y_P1 + 0.96, 5.5, black, L, 'salon'); // dark steel mantel slab
    this.box(0.12, 0.82, 0.16, 9.60, Y_P1 + 0.52, 4.86, black, L, 'salon'); // steel edge trim N
    this.box(0.12, 0.82, 0.16, 9.60, Y_P1 + 0.52, 6.14, black, L, 'salon'); // steel edge trim S

    // ─── PHOTO #2: ICONIC LC4 CHAISE LONGUE (continuous smooth extruded leather pad + chrome legs!) ───
    const lc4 = new THREE.Group();
    const lc4ArcPts = [
      new THREE.Vector3(-0.78, 0.44, 0),
      new THREE.Vector3(-0.35, 0.28, 0),
      new THREE.Vector3(0.18, 0.46, 0),
      new THREE.Vector3(0.68, 0.56, 0),
      new THREE.Vector3(0.88, 0.34, 0),
    ];
    const lc4Curve = new THREE.CatmullRomCurve3(lc4ArcPts);
    [-0.24, 0.24].forEach((oz) => {
      const rail = new THREE.Mesh(new THREE.TubeGeometry(lc4Curve, 32, 0.016, 10, false), chrome);
      rail.position.z = oz;
      lc4.add(rail);
      // Connecting legs down to steel H-base!
      [[-0.36, 0.05, -0.36, 0.29], [0.38, 0.05, 0.38, 0.49]].forEach(([x0, y0, x1, y1]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, y1 - y0, 8), black);
        leg.position.set(x0, (y0 + y1) / 2, oz);
        lc4.add(leg);
      });
    });
    // Smooth continuous curved leather pad (zero segmented gaps!)
    const padSamples = lc4Curve.getPoints(32);
    const padShape = new THREE.Shape();
    padShape.moveTo(padSamples[0].x, padSamples[0].y + 0.02);
    padSamples.slice(1).forEach((p) => padShape.lineTo(p.x, p.y + 0.02));
    padSamples.slice().reverse().forEach((p) => padShape.lineTo(p.x, p.y + 0.072));
    padShape.closePath();
    const padGeo = new THREE.ExtrudeGeometry(padShape, { depth: 0.48, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.01, bevelSegments: 2 });
    padGeo.translate(0, 0, -0.24);
    lc4.add(new THREE.Mesh(padGeo, leather));
    const headrest = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.48, 16), leather);
    headrest.rotation.x = Math.PI / 2;
    headrest.position.set(-0.72, 0.56, 0);
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.055, 0.055), black);
    base1.position.set(0.01, 0.03, -0.24);
    const base2 = base1.clone(); base2.position.z = 0.24;
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 0.48), black);
    crossBar.position.set(0.01, 0.03, 0);
    lc4.add(headrest, base1, base2, crossBar);
    lc4.position.set(5.6, Y_P1, 0.4);
    lc4.rotation.y = 0.42;
    L.add(lc4);
    this.tag(lc4, 'salon');

    // LC2 tubular chrome + black leather sofa (Photo #5!)
    const makeSofa = (w: number, x: number, z: number, ry: number, matCushion: THREE.Material) => {
      const sofa = new THREE.Group();
      const cb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, 0.72), matCushion); cb.position.y = 0.24;
      const back = new THREE.Mesh(new THREE.BoxGeometry(w, 0.38, 0.20), matCushion); back.position.set(0, 0.54, -0.26);
      const al = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.72), matCushion); al.position.set(-w / 2 + 0.08, 0.46, 0);
      const ar = al.clone(); ar.position.x = w / 2 - 0.08;
      const addT = (p0: [number, number, number], p1: [number, number, number]) => {
        const a = new THREE.Vector3(...p0), b = new THREE.Vector3(...p1);
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, a.distanceTo(b), 8), chrome);
        t.position.copy(a).add(b).multiplyScalar(0.5);
        t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        sofa.add(t);
      };
      const sx = w / 2 + 0.03, sz = 0.39, y0 = 0.04, y1 = 0.66;
      [[-sx, -sz], [sx, -sz], [-sx, sz], [sx, sz]].forEach(([cx, cz]) => addT([cx, y0, cz], [cx, y1, cz]));
      [y0, y1].forEach((cy) => {
        addT([-sx, cy, -sz], [sx, cy, -sz]);
        addT([-sx, cy, sz], [sx, cy, sz]);
        addT([-sx, cy, -sz], [-sx, cy, sz]);
        addT([sx, cy, -sz], [sx, cy, sz]);
      });
      sofa.add(cb, back, al, ar);
      sofa.position.set(x, Y_P1, z);
      sofa.rotation.y = ry;
      L.add(sofa);
      this.tag(sofa, 'salon');
    };
    makeSofa(1.86, 6.2, 4.1, 0, leather);
    makeSofa(0.92, 8.3, 6.9, -Math.PI * 0.6, cognac); // warm cognac LC3 armchair (Photo #5!)

    // ─── PHOTO #2 & #3: TERRASSE SUSPENDUE PLANTER BOXES, REFLECTING POOL & SHRUBS ───
    // Concrete planter curb + dark soil + lush alpha-cutout shrubs + rectangular water basin
    this.box(2.2, 0.42, 1.8, 3.8, Y_P1 + 0.21, -2.9, white, L, 'terrace');
    this.box(1.9, 0.04, 1.5, 3.8, Y_P1 + 0.39, -2.9, soil, L, 'terrace', false);
    this.box(1.8, 0.42, 1.3, 6.2, Y_P1 + 0.21, -2.9, white, L, 'terrace');
    this.box(1.5, 0.03, 1.0, 6.2, Y_P1 + 0.37, -2.9, water, L, 'terrace', false); // reflecting pool (Photo #2!)
    this.box(1.5, 0.38, 1.5, 8.4, Y_P1 + 0.19, -6.2, white, L, 'terrace');
    this.box(1.25, 0.04, 1.25, 8.4, Y_P1 + 0.35, -6.2, soil, L, 'terrace', false);

    // Real branching shrub sprays inside planter boxes (Photo #2 & #3!)
    const placeShrub = (sx: number, sy: number, sz: number, scale: number) => {
      for (let k = 0; k < 5; k++) {
        const card = new THREE.Mesh(new THREE.PlaneGeometry(scale, scale), shrubMat);
        card.position.set(sx + (k - 2) * 0.18, sy + scale * 0.38, sz + ((k % 2) - 0.5) * 0.22);
        card.rotation.y = (k / 5) * Math.PI + 0.25;
        L.add(card);
      }
    };
    placeShrub(3.8, Y_P1 + 0.38, -2.9, 1.15);
    placeShrub(8.4, Y_P1 + 0.35, -6.2, 0.95);

    // Outdoor concrete terrace table
    this.box(2.2, 0.09, 1.0, 6.4, Y_P1 + 0.76, -5.2, white, L, 'terrace');
    this.box(0.14, 0.74, 0.8, 5.55, Y_P1 + 0.37, -5.2, white, L, 'terrace');
    this.box(0.14, 0.74, 0.8, 7.25, Y_P1 + 0.37, -5.2, white, L, 'terrace');
  }

  // ─── PUBLIC API ───
  public setTheme(theme: 'dark' | 'light') {
    this.themeMode = theme;
    this.applyAtmosphere(true);
    this.skyDirty = true;
  }

  public setSunHour(hour: number) {
    const t = THREE.MathUtils.clamp((hour - 6) / 14, 0, 1);
    const az = THREE.MathUtils.lerp(-Math.PI * 0.68, Math.PI * 0.68, t);
    const el = Math.sin(t * Math.PI) * 0.86 + 0.20;
    const R = 52;
    this.sun.position.set(Math.sin(az) * Math.cos(el) * R, Math.sin(el) * R, Math.cos(az) * Math.cos(el) * R);
    this.sun.color.setHex(t < 0.2 || t > 0.82 ? 0xffc79a : 0xfff5e4);
    this.sun.intensity = 1.65 + Math.sin(t * Math.PI) * 1.45;
    this.renderer.shadowMap.needsUpdate = true;
  }

  public setLayerVisible(key: SavoyeLayerKey, visible: boolean) {
    this.layers[key].visible = visible;
    this.skyDirty = true;
    this.renderer.shadowMap.needsUpdate = true;
  }

  public setCameraPreset(preset: SavoyeCameraPreset) {
    this.promenadeActive = false;
    this.walking = false;
    this.visit.setWalking(false);
    this.opts.onWalkChange?.(false);
    const p = PRESETS[preset];
    this.tween = {
      fromP: this.camera.position.clone(),
      toP: new THREE.Vector3(...p.pos),
      fromT: this.controls.target.clone(),
      toT: new THREE.Vector3(...p.target),
      t: 0,
    };
    this.movingUntil = performance.now() + 900;
  }

  public setSectionBox(next: SectionBoxState) {
    this.sectionState = { ...next };
    if (!next.enabled) {
      this.sectionPlanes.forEach((p) => { p.constant = 999; });
      this.sectionHelper.visible = false;
      this.skyDirty = true;
      this.renderer.shadowMap.needsUpdate = true;
      return;
    }
    this.sectionPlanes[0].constant = -next.minX;
    this.sectionPlanes[1].constant = next.maxX;
    this.sectionPlanes[2].constant = -next.minY;
    this.sectionPlanes[3].constant = next.maxY;
    this.sectionPlanes[4].constant = -next.minZ;
    this.sectionPlanes[5].constant = next.maxZ;
    this.sectionHelper.scale.set(
      Math.max(0.2, next.maxX - next.minX),
      Math.max(0.2, next.maxY - next.minY),
      Math.max(0.2, next.maxZ - next.minZ),
    );
    this.sectionHelper.position.set(
      (next.minX + next.maxX) / 2,
      (next.minY + next.maxY) / 2,
      (next.minZ + next.maxZ) / 2,
    );
    this.sectionHelper.visible = true;
    this.renderer.shadowMap.needsUpdate = true;
  }

  public toggleDoor(id: string) {
    const d = this.doors.find((x) => x.id === id);
    if (!d) return;
    d.open = !d.open;
    this.opts.onDoorsChange?.(this.getDoorsState());
    this.renderer.shadowMap.needsUpdate = true;
  }

  public setAllDoors(open: boolean) {
    this.doors.forEach((d) => { d.open = open; });
    this.opts.onDoorsChange?.(this.getDoorsState());
    this.renderer.shadowMap.needsUpdate = true;
  }

  public getDoorsState(): SavoyeDoorState[] {
    return this.doors.map(({ id, label, kind, open }) => ({ id, label, kind, open }));
  }

  public startPromenade() {
    this.walking = false;
    this.visit.setWalking(false);
    this.opts.onWalkChange?.(false);
    this.setAllDoors(true);
    this.promenadeT = 0;
    this.promenadeActive = true;
    this.tween = null;
  }

  public stopPromenade() {
    this.promenadeActive = false;
  }

  public toggleWalk(): boolean {
    this.promenadeActive = false;
    const next = !this.walking;
    this.walking = next;
    this.visit.setWalking(next);
    this.opts.onWalkChange?.(next);
    return next;
  }

  public getExportRoot(): THREE.Object3D {
    return this.root;
  }

  private onPointerDown = (e: PointerEvent) => {
    this.downPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerUp = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) > 5) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, true);
    const hit = hits.find((h) => h.object.visible && h.object.userData.elementId);
    if (!hit) {
      this.opts.onPickElement?.(null);
      return;
    }
    const { doorId, elementId } = hit.object.userData;
    if (doorId) this.toggleDoor(doorId);
    const info = SAVOYE_ELEMENT_INFO[elementId];
    if (info) this.opts.onPickElement?.(info);
  };

  private resize() {
    const w = this.container.clientWidth || 1280;
    const h = this.container.clientHeight || 720;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private isInsideHouse(): boolean {
    const p = this.camera.position;
    return Math.abs(p.x) < 10.6 && Math.abs(p.z) < 9.4 && p.y > 0.1 && p.y < 6.6;
  }

  private loop = (now: number) => {
    if (this.disposed) return;
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    // Smoothly animate operable doors (update shadows only while swinging/sliding!)
    let doorsMoving = false;
    for (const d of this.doors) {
      const target = d.open ? 1 : 0;
      if (Math.abs(target - d.progress) > 0.002) {
        doorsMoving = true;
        d.progress += (target - d.progress) * Math.min(1, dt * 6.5);
        const val = THREE.MathUtils.lerp(d.closedVal, d.openVal, d.progress);
        if (d.kind === 'swing') d.group.rotation.y = val;
        else d.group.position.x = val;
      }
    }
    if (doorsMoving) this.renderer.shadowMap.needsUpdate = true;

    if (this.tween) {
      this.tween.t = Math.min(1, this.tween.t + dt * 1.35);
      const e = 1 - Math.pow(1 - this.tween.t, 3);
      this.camera.position.lerpVectors(this.tween.fromP, this.tween.toP, e);
      this.controls.target.lerpVectors(this.tween.fromT, this.tween.toT, e);
      if (this.tween.t >= 1) this.tween = null;
    }

    if (this.promenadeActive) {
      this.promenadeT += dt * 0.045;
      if (this.promenadeT >= 1) this.promenadeActive = false;
      else {
        this.camera.position.copy(this.promenadeCurve.getPointAt(this.promenadeT));
        this.controls.target.copy(this.promenadeLook.getPointAt(this.promenadeT));
      }
    }

    this.visit.tick();
    this.controls.update();

    // Swap sky HDRI background cleanly vs clean aerial slate fog when high overhead
    this.applyAtmosphere();

    // Update 12-view solid-angle sky-occlusion atlas only when dirty & uncut
    // Hide alpha-cutout leaf cards during depth projection so they don't occlude as solid squares
    if (this.skyDirty) {
      this.skyDirty = false;
      const leafPrev = this.leafInstMesh?.visible ?? false;
      if (this.leafInstMesh) this.leafInstMesh.visible = false;
      this.skyAtlas.update(this.renderer, this.scene, this.lawnMesh, !this.sectionState.enabled);
      if (this.leafInstMesh) this.leafInstMesh.visible = leafPrev;
    }

    const moving = now < this.movingUntil || !!this.tween || this.promenadeActive || doorsMoving || this.walking;
    if (this.optics) {
      this.optics.render(this.renderer, this.scene, this.camera, this.sun, this.isInsideHouse(), false, !moving);
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    this.raf = requestAnimationFrame(this.loop);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObs.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.onPointerDown);
    el.removeEventListener('pointerup', this.onPointerUp);
    this.visit.dispose();
    this.controls.dispose();
    this.optics?.dispose();
    this.skyAtlas.dispose();
    this.skyEnv?.dispose();
    this.textures.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    if (el.parentNode === this.container) this.container.removeChild(el);
  }
}

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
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
import { SavoyeWalk, decodePoissy, tourPose, tourDuration, type TourState, type Wall } from './savoyeVisit';
import { doors as doorPlan, floors } from './savoyePlan';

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
  | 'bedroom' | 'kitchen' | 'garage' | 'terrace'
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
  kitchen: {
    id:'kitchen', name:'Cocina', pointTag:'Planta noble · Servicio',
    material:'Acero, esmalte y cerámica', dimensions:'Equipamiento interpretativo',
    functionText:'La encimera se sitúa bajo la ventana corrida. La isla central deja un paso a ambos lados entre la entrada de servicio y el comedor.',
  },
  bedroom: {
    id:'bedroom', name:'Dormitorios', pointTag:'Planta noble · Zona privada',
    material:'Parqué, madera y tejidos', dimensions:'Mobiliario interpretativo',
    functionText:'Las habitaciones se distribuyen en torno al núcleo de circulación. La luz lateral de la ventana corrida contrasta con la luz cenital del baño.',
  },
  car: {
    id:'car', name:'Citroën 2 CV', pointTag:'Ambientación posterior a 1931',
    material:'Chapa pintada, capota de lona y cromados',
    functionText:'El automóvil permite leer la escala de los pilotis y el acceso al garaje. Es una recreación posterior a la construcción de la casa.',
    dimensions:'Modelo interpretativo',
  },
  pilotis: {
    id: 'pilotis',
    name: 'Pilotis de Hormigón Armado',
    pointTag: '1.er Punto · Pilotis',
    material: 'Hormigón armado encofrado liso Ø 0,30 m con collarín de zócalo',
    functionText: 'Elevan el volumen principal 3,20 m sobre el prado de Poissy, liberando la planta baja para la circulación del automóvil y devolviendo el suelo verde al parque.',
    dimensions: 'Retícula estructural 4,75 × 4,75 m (4 × 4 crujías)',
  },
  groundCurve: {
    id: 'groundCurve',
    name: 'Entrada curva y garaje',
    pointTag: 'Planta Libre · Rez-de-Chaussée',
    material: 'Revoco verde salvia histórico y carpintería curva de acero negro',
    functionText: 'La entrada curva sigue el movimiento del automóvil. Aloja el vestíbulo acristalado con lavabo ritual, garaje para 3 vehículos y estancias de servicio.',
    dimensions: 'Garaje de tres plazas · Altura libre 3,10 m',
  },
  ramp: {
    id: 'ramp',
    name: 'Rampa Central · Promenade Architecturale',
    pointTag: 'Eje Vertical · 0,08 → 6,70 m',
    material: 'Losa inclinada con pavimento gris pizarra, peto blanco y barandilla tubular',
    functionText: 'Columna vertebral espacial: enlaza de manera continua vestíbulo, Piano Nobile, Terrasse Suspendue y solárium flanqueada por cristalera horizontal de acero.',
    dimensions: '2 tramos dobles en U · Pendientes del modelo entre el 16,8 y el 17,5 %',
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
    dimensions: 'Voladizo de 1,25 m · Peto continuo con remate de zinc',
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
  onTourChange?: (state: TourState) => void;
  onProgress?: (progress: number) => void;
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
  hero:              { pos: [17.3, 3.24, 31.4],  target: [0.2, 3.45, 0.5] },
  north:             { pos: [0, 3.8, -32],       target: [0, 4.3, 0] },
  south:             { pos: [0, 3.8, 32],        target: [0, 4.3, 0] },
  east:              { pos: [34, 3.8, 0],        target: [0, 4.3, 0] },
  west:              { pos: [-34, 3.8, 0],       target: [0, 4.3, 0] },
  planPB:            { pos: [0, 32, 0.2],        target: [0, 1.5, 0] },
  planP1:            { pos: [0, 30, 0.2],        target: [0, 4.8, 0] },
  planRoof:          { pos: [0, 30, 0.2],        target: [0, 7.2, 0] },
  rampInterior:      { pos: [.6,1.68,6.35], target: [.5,2.1,0] },
  bathroomTurquoise: { pos: [-3.9,5.04,-2.53], target: [-3.27,4.14,-4.41] },
  salonTerrace:      { pos: [7.95,5.04,9.45], target: [3.1,4.88,3.2] },
  salonRoseWall:     { pos: [1.1,5,7.7], target: [8.8,4.7,7.2] },
  solarium:          { pos: [-.75,8.29,3.38], target: [-.75,8.3,9.15] },
  bedroom:           { pos: [-4.65,5,-6.32], target: [-2.65,4.36,-9.6] },
  kitchen:           { pos: [-5.5,5,5.35], target: [-7.46,4.66,9.4] },
  garage:            { pos: [9.16,1.35,8.35], target: [7.93,.84,3.8] },
  terrace:           { pos: [8.3,5.04,2.52], target: [0,5.23,-1] },
  aerialPoissy:      { pos: [36, 28, 38],        target: [0, 2.5, 0] },
  pilotisClose:      { pos: [12.8, 2.0, 14.5],   target: [1.2, 2.1, 2.5] },
};

const Y_P1 = floors[1], Y_RF_B = floors[2] - .25;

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
  private visit: SavoyeWalk;
  public readonly ready: Promise<void>;
  private tourPaused = false;
  private textures: VillaSavoyeTextures;
  private skyAtlas: StudioSky;
  private optics: PantheonOptics | null;
  private forestMap?: THREE.Texture;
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
  private promenadeActive = false;
  private promenadeT = 0;
  private walking = false;
  private themeMode: 'dark' | 'light';
  private movingUntil = 0;
  private refresh = true;
  private aerialMap?: THREE.Mesh | null;
  private mapVisible = false;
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

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.045, 720);
    this.camera.position.set(...PRESETS.hero.pos);
    this.camera.fov = this.viewFov(40);
    this.camera.updateProjectionMatrix();

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.068;
    this.controls.maxDistance = 155;
    this.controls.minDistance = .25;
    this.controls.maxPolarAngle = Math.PI * .96;
    this.controls.target.set(...PRESETS.hero.target);
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.tween = null; this.stopPromenade(); });
    this.controls.update();

    this.visit = new SavoyeWalk(this.renderer.domElement, this.camera, () =>
      this.doors.map((d,i) => {
        const a = d.group.rotation.y, {x,y,z} = d.group.position;
        return [x,z,x+Math.cos(a)*doorPlan[i].w,z-Math.sin(a)*doorPlan[i].w,y,y+2.35,.04] as Wall;
      }), () => this.toggleWalk());

    // Real Poly Haven partly-cloudy European sky HDRI (identical lighting mood to Photo #1!)
    this.scene.environment = null;
    new RGBELoader().loadAsync('assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr')
      .then((hdr) => {
        if (this.disposed) { hdr.dispose(); return; }
        hdr.mapping = THREE.EquirectangularReflectionMapping;
        this.skyEnv = hdr;
        this.scene.environment = hdr;
        this.scene.environmentIntensity = 0.25;
        this.applyAtmosphere(true);
        this.renderer.shadowMap.needsUpdate = true;
      })
      .catch((e) => console.warn('Savoye HDRI fallback', e));

    // Physically grounded sunlight & luminous sky/ground bounce for crisp bright Poissy architecture
    this.hemi = new THREE.HemisphereLight(0xedf2f8, 0x5c644e, 0.46);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff6e8, 2.65);
    this.sun.castShadow = true;
    const resolution = w < 850 ? 1536 : w < 1400 ? 2048 : 4096;
    this.sun.shadow.mapSize.set(resolution, resolution);
    this.sun.shadow.radius = 2.4;
    const sc = this.sun.shadow.camera;
    sc.left = -36; sc.right = 36; sc.top = 34; sc.bottom = -34; sc.near = 6; sc.far = 140;
    this.sun.shadow.bias = -0.00018;
    this.sun.shadow.normalBias = 0.012;
    this.scene.add(this.sun, this.sun.target);
    this.sun.target.position.set(0, 3.5, 0);

    // Restrained daylight interior bounce fills (preserves tile grout, mosaic highlights & soft chiaroscuro!)
    const salonBounce = new THREE.PointLight(0xfff0d6, 9.5, 20, 1.45);
    salonBounce.position.set(4.4, 5.75, 7.5);
    const bathSky = new THREE.PointLight(0xecf7ff, 12.5, 14, 1.35);
    bathSky.position.set(-3.22, 6.08, -3.88);
    const hallBounce = new THREE.PointLight(0xfff8ef, 8.2, 17, 1.45);
    hallBounce.position.set(-0.9, 2.75, 2.8);
    const kitchenFill = new THREE.PointLight(0xfff6e5, 5, 6, 1.65);
    kitchenFill.position.set(-7.12,5.85,8.48);
    this.scene.add(kitchenFill);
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

    this.buildPoissySiteAndWoodland();
    this.buildOperableDoors();
    this.buildInteriorsFurnitureAndBath();
    this.aerialMap = attachGeoreferencedBasePlane(this.scene, 'villa-savoye');
    this.ready = Promise.resolve().then(() => !this.disposed ? this.loadPoissy() : undefined);

    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointerup', this.onPointerUp);

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);

    this.opts.onDoorsChange?.(this.getDoorsState());
    this.lastTime = performance.now();
    void this.ready.then(() => this.loop(performance.now()), () => {});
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
      color: 0x85a278, // realistic damp Île-de-France moss-olive meadow (not neon green!)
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
      color: 0xc3b9ab, // crisp cool limestone gravel pebbles with rich normal relief (Photo #1!)
      normalMap: this.textures.gravelRoad.normalMap,
      normalScale: new THREE.Vector2(.56, .56),
      roughnessMap: this.textures.gravelRoad.roughnessMap,
      roughness: 0.96,
      clippingPlanes: this.sectionPlanes,
      clipShadows: true,
    });
    // Retain photographic grain while taking the red cast out of the drive.
    gravelMat.map = this.textures.gravelRoad.map;
    gravelMat.onBeforeCompile = shader => {
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        float pebble=dot(texture2D(map,vMapUv).rgb,vec3(.299,.587,.114));
        diffuseColor.rgb *= clamp(.37+pebble*1.65,.4,1.0);
      `);
    };
    this.box(24.0, 0.032, 21.8, 0, 0.008, 0.2, gravelMat, L, 'site', false);

    const curbMat = pigment(0xb7b3aa, this.textures.concreteWall, { roughness: 0.9 }, { scale: 0.4, amount: 0.14, streakAmount: 0, baseDirtStrength: 0.18, cacheId: 'sav-curb' });
    this.box(24.24, 0.075, 0.14, 0, 0.025, 11.15, curbMat, L, 'site', true);
    this.box(24.24, 0.075, 0.14, 0, 0.025, -10.75, curbMat, L, 'site', true);
    this.box(0.14, 0.075, 22.0, 12.05, 0.025, 0.2, curbMat, L, 'site', true);
    this.box(0.14, 0.075, 22.0, -12.05, 0.025, 0.2, curbMat, L, 'site', true);

    // Continuation of the access road toward the edge of the clearing.
    this.box(3.85,.024,23,9.58,.003,-22.3,gravelMat,L,'site',false);
    this.box(3.85,.024,23,-9.58,.003,-22.3,gravelMat,L,'site',false);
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

    // Reuse the local distant tree atlas from the Ronchamp visit. Each tree
    // faces the clearing. Only the near edge needs individual branches.
    const forest = new THREE.TextureLoader().load('assets/ronchamp/datos/forest.webp', () => {
      this.renderer.shadowMap.needsUpdate = true;
    });
    this.forestMap = forest;
    forest.colorSpace = THREE.SRGBColorSpace;
    const forestMat = new THREE.MeshBasicMaterial({
      map:forest, vertexColors:true, alphaTest:.39, side:THREE.DoubleSide, toneMapped:false
    });
    const pos:number[]=[], uv:number[]=[], colors:number[]=[], ids:number[]=[];
    for (let i=0;i<190;i++) {
      const a=i*2.39996, c=Math.cos(a), s=Math.sin(a);
      const dist=33+rnd()*23, size=9+rnd()*15, shade=.52+rnd()*.44;
      const col=i%4, row=Math.floor(rnd()*3);
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        pos.push(c*dist-s*(u-.5)*size,(v-.095)*size,s*dist+c*(u-.5)*size);
        uv.push((col+.008+u*.984)/4,(row+.008+v*.984)/3);
        colors.push(shade*.94,shade,shade*.82);
      }
      const k=i*4;
      ids.push(k,k+1,k+2,k,k+2,k+3);
    }
    const belt = new THREE.BufferGeometry();
    belt.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    belt.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    belt.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    belt.setIndex(ids);
    L.add(new THREE.Mesh(belt,forestMat));

    // Tufts along the gravel edge and out into the meadow.
    const blades = new THREE.BufferGeometry();
    blades.setAttribute('position',new THREE.Float32BufferAttribute([-.012,0,0,.012,0,0,.035,.095,0,0,0,-.013,0,0,.013,-.012,.077,.034],3));
    blades.computeVertexNormals();
    const grass = new THREE.InstancedMesh(blades,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),16000);
    const tuft = new THREE.Object3D();
    for(let i=0;i<grass.count;i++){
      const side=i%4;
      const x=(rnd()-.5)*42, z=12.4+Math.pow(rnd(),2)*9;
      tuft.position.set(side===0?z:side===1?-z:x,-.01,side===2?z:side===3?-z:x);
      if(tuft.position.z < -10.6 && Math.abs(Math.abs(tuft.position.x)-9.58)<1.95)tuft.position.x+=4;
      tuft.rotation.y=rnd()*Math.PI*2;
      tuft.scale.setScalar(.5+rnd()*.91);
      tuft.updateMatrix();
      grass.setMatrixAt(i,tuft.matrix);
      grass.setColorAt(i,new THREE.Color().setHSL(.19+rnd()*.05,.44,.10+.17*rnd()));
    }
    grass.receiveShadow = true;
    L.add(grass);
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
          const spreadR = depth === 0 ? 2.9 : 2.55;
          const offset = new THREE.Vector3((rnd() - 0.5) * spreadR, (rnd() - 0.8) * 3.75, (rnd() - 0.5) * spreadR);
          dummy.position.copy(end).add(offset);
          dummy.rotation.set((rnd() - 0.5) * 0.85, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.65);
          const sz = depth === 0 ? 5.3 + rnd() * 3.2 : 5.2 + rnd() * 2.8;
          dummy.scale.set(sz, sz * (0.88 + rnd() * 0.24), sz);
          dummy.updateMatrix();
          leafMatrices.push(dummy.matrix.clone());
          const tint = new THREE.Color().setHSL(0.24 + (rnd() - 0.5) * 0.08, 0.14 + rnd() * 0.15, 0.54 + rnd() * 0.34);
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
      addBranch(start, lean, (2.45 + rnd() * 2.25) * sc, 0.23 * sc, 2);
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

  private async loadPoissy() {
    const response = await fetch('assets/savoye/poissy.bin');
    if (!response.ok) throw Error('Villa Savoye · ' + response.status);
    const data = await response.arrayBuffer();
    if (this.disposed) return;
    const {batches, blocks} = decodePoissy(data);
    this.visit.walls = blocks;
    const t = this.textures;
    for (const set of [t.whiteStucco,t.oliveStucco,t.concretePavers,t.salonOchreTiles,t.hallWhiteTiles,t.parquet]) {
      for (const tex of Object.values(set)) if (tex instanceof THREE.Texture) tex.repeat.set(.5,.5);
    }
    const palette:Record<string,THREE.MeshStandardMaterial> = {
      chalk:this.pigment(0xf7f5eb,t.whiteStucco,{}, {scale:.45,amount:.085,streakAmount:.04,baseDirtStrength:.12,cacheId:'poissy-render'}),
      sage:this.pigment(0x647e6b,t.oliveStucco),
      rose:this.pigment(0xd29182,t.whiteStucco),
      blue:this.pigment(0x749eae,t.whiteStucco),
      zinc:this.steelMat(0x939998,.43,.48), iron:this.steelMat(0x242827,.42,.46),
      chrome:this.steelMat(0xc8cccf,.16,.94), china:this.steelMat(0xfbf9f1,.16,0),
      glass:this.glassMat(.17), smoke:this.glassMat(.43,0x40525b),
      tile:this.pbr(t.hallWhiteTiles,{roughness:.36}),
      ochre:this.pbr(t.salonOchreTiles,{roughness:.43}),
      oak:this.pbr(t.parquet,{roughness:.51}), walnut:this.pbr(t.parquet,{color:0x9d6943}),
      paving:this.pigment(0xbab5a8,t.concreteWall), slate:this.pigment(0x616362,t.concreteWall),
      enamel:this.steelMat(0xece7db,.32,.1), linen:this.pbr(t.linenFabric),
      canvas:this.pbr(t.linenFabric,{color:0x7496a0}), rust:this.steelMat(0xae4928,.64,0),
      soil:this.steelMat(0x40342c,.96,0), rubber:this.steelMat(0x1e2022,.85,0),
      paint:this.steelMat(0x426e78,.23,.42), softTop:this.pbr(t.linenFabric,{color:0x333333}),
      lamp:this.steelMat(0xfde5b1,.16,.27),
    };
    // World-scale paving joints across the terrace, ramps and landings.
    palette.paving.onBeforeCompile = shader => {
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 coord = vNormalMapUv / vec2(1.6,1.44);
        vec2 edge = abs(fract(coord - .5) - .5);
        vec2 aa = max(fwidth(coord),vec2(.0001));
        vec2 joint = smoothstep(vec2(.002),vec2(.002)+aa,edge);
        diffuseColor.rgb *= 1.0 - .52 * (1.0 - min(joint.x,joint.y)) * min(1.0,.008/max(aa.x,aa.y));
      `);
    };
    for (const {geometry,layer,element,material} of batches) {
      const mat = palette[material];
      mat.vertexColors = true;
      mat.side = THREE.DoubleSide;
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.name = element + ' · ' + material;
      this.layers[layer as SavoyeLayerKey].add(this.tag(mesh,element,undefined,!mat.transparent));
    }
    this.skyDirty = this.renderer.shadowMap.needsUpdate = true;
  }

  private buildOperableDoors() {
    const metal = this.steelMat(0x242b2d,.36,.48), handle = this.steelMat(0xc5c9cc,.17,.85);
    const wood = this.steelMat(0xe6e1d3,.54,0), sage = this.steelMat(0x526d61,.43,.16);
    const glass = this.glassMat(.22);
    for (const spec of doorPlan) {
      const {id,label,x,y,z,w,angle,travel} = spec;
      const slide = id==='salon-terrace', garage = id.startsWith('garage');
      const glazed = slide || id==='main-entry';
      const h = slide ? 3 : garage ? 2.45 : glazed ? 2.4 : 2.21;
      const group = new THREE.Group();
      group.name = label;
      group.position.set(x,floors[y],z);
      group.rotation.y = angle;
      function part(width:number,height:number,depth:number,u:number,v:number,d:number,mat:THREE.Material) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),mat);
        panel.position.set(u,v,d);
        group.add(panel);
      }
      const frame = glazed ? metal : garage ? sage : wood;
      part(w-.104,h-.108,glazed?.014:.047,w/2,h/2,0,glazed?glass:frame);
      for (const u of [.027,w-.027]) part(.052,h,.068,u,h/2,0,frame);
      for (const v of [.028,h-.028]) part(w-.104,.056,.067,w/2,v,0,frame);
      if (glazed) part(w,.048,.07,w/2,.97,0,metal);
      if (garage) for(let j=1;j<15;j++) part(.014,h-.108,.064,w*j/15,h/2,0,sage);
      for(const sign of [-1,1]){
        const u=slide?.065:w-.065;
        part(.035,.05,.06,u,1,sign*.057,metal);
        part(.18,.024,.024,u+(slide?.075:-.075),1,sign*.09,handle);
      }
      if(!slide) for(const v of [.23,h-.23]){
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(.017,.017,.14,12),handle);
        pin.position.set(0,v,0);
        group.add(pin);
      }
      this.layers.doorsOperable.add(this.tag(group,'door',id));
      group.children.forEach(o=>{if((o as THREE.Mesh).material===glass)o.castShadow=false});
      const closedVal = slide ? x : angle;
      this.doors.push({id,label,group,kind:slide?'slide':'swing',open:false,progress:0,closedVal,openVal:closedVal+travel});
    }
  }

  private buildInteriorsFurnitureAndBath() {
    let L = new THREE.Group();
    this.layers.interiorsFurniture.add(L);
    L.position.set(3.65,0,-4.95);
    L.scale.set(.79,1,.87);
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
    const water = this.glassMat(.6,0x68a7a5);
    const shrubMat = new THREE.MeshStandardMaterial({
      map: this.textures.shrubClusterMap,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      roughness: 0.88,
      clippingPlanes: this.sectionPlanes,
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
    const cabX = -7.23, cabZ = 2.65;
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
      this.box(0.035, 0.56, 0.16, -7.34 + ri * 0.06, Y_P1 + 0.34, -0.52, white, L, 'bath');
    }

    L = new THREE.Group();
    this.layers.interiorsFurniture.add(L);
    L.position.set(-1.28,0,1.3);
    // ─── PHOTO #5: SALON SUSPENDED CHROME LIGHTING TROUGH, BRICK FIREPLACE & RADIATOR SHELF ───
    // Iconic suspended polished-chrome linear lighting trough down Salon centerline (Photo #5!)
    const trough = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 7.6, 16, 1, false, Math.PI, Math.PI), chrome);
    trough.rotation.z = Math.PI / 2;

    trough.position.set(4, Y_RF_B - 0.52, 6.8);
    L.add(trough);
    [0.8, 5.2].forEach((rz) => {
      const rodS = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.52, 8), chrome);
      rodS.position.set(rz+1, Y_RF_B - 0.26, 6.8);
      L.add(rodS);
    });

    // Dark timber/black horizontal shelf & ribbed radiator enclosure beneath Salon ribbon window (Photo #5!)
    this.box(7.8, 0.05, 0.42, 6.4, Y_P1 + 0.94, 8.94, black, L, 'salon');
    this.box(3.2, 0.78, 0.26, 6.4, Y_P1 + 0.46, 8.96, black, L, 'salon');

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
    lc4.position.set(5.6, Y_P1, 4.52);
    lc4.rotation.y = 0.42;
    L.add(lc4);
    this.tag(lc4, 'salon');

    // LC2 tubular chrome + black leather sofa (Photo #5!)
    const makeSofa = (w: number, x: number, z: number, ry: number, matCushion: THREE.Material) => {
      const sofa = new THREE.Group();
      const cb = new THREE.Mesh(new RoundedBoxGeometry(w, .34, .72, 3, .058), matCushion); cb.position.y = 0.24;
      const back = new THREE.Mesh(new RoundedBoxGeometry(w, .38, .20, 3, .046), matCushion); back.position.set(0, 0.54, -0.26);
      const al = new THREE.Mesh(new RoundedBoxGeometry(.16, .34, .72, 3, .048), matCushion); al.position.set(-w / 2 + 0.08, 0.46, 0);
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
    makeSofa(1.86, 6.2, 6, 0, leather);
    makeSofa(0.92, 8.3, 7.9, -Math.PI * 0.6, cognac); // warm cognac LC3 armchair (Photo #5!)

    L = this.layers.interiorsFurniture;
    const placeShrub = (sx: number, sy: number, sz: number, scale: number) => {
      for (let k = 0; k < 5; k++) {
        const card = new THREE.Mesh(new THREE.PlaneGeometry(scale, scale), shrubMat);
        card.position.set(sx + (k - 2) * 0.18, sy + scale * 0.38, sz + ((k % 2) - 0.5) * 0.22);
        card.rotation.y = (k / 5) * Math.PI + 0.25;
        L.add(card);
      }
    };
    placeShrub(3.12,Y_P1+.55,-3.85,1.22);
    placeShrub(4.01,Y_P1+.55,-3.64,.88);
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

  private viewFov(degrees:number) {
    // Preserve horizontal framing on portrait screens.
    const extra = Math.max(1,1.15/this.camera.aspect);
    return Math.min(98,2*THREE.MathUtils.radToDeg(Math.atan(extra*Math.tan(THREE.MathUtils.degToRad(degrees/2)))));
  }

  public setCameraPreset(preset: SavoyeCameraPreset) {
    this.stopPromenade();
    this.controls.enabled = true;
    const inside = ['bedroom','garage','kitchen','terrace','rampInterior','salonTerrace','salonRoseWall','bathroomTurquoise','solarium'].includes(preset);
    this.camera.fov = this.viewFov(inside ? 66 : 40);
    this.camera.updateProjectionMatrix();
    this.walking = false;
    this.visit.setWalking(false);
    this.opts.onWalkChange?.(false);
    const p = PRESETS[preset];
    if (inside || this.isInsideHouse()) {
      this.tween = null;
      this.camera.position.set(...p.pos);
      this.controls.target.set(...p.target);
      this.controls.update();
      this.refresh = true;
      return;
    }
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
    this.tween = null;
    this.controls.enabled = false;
    this.camera.fov = this.viewFov(68);
    this.camera.updateProjectionMatrix();
    this.promenadeActive = true;
    this.tourPaused = false;
    if (!this.doors[0].open) this.toggleDoor('main-entry');
    this.seekPromenade(0);
    this.opts.onTourChange?.('playing');
  }

  public seekPromenade(progress: number) {
    this.refresh = true;
    this.promenadeT = progress;
    const {position,target} = tourPose(progress);
    this.camera.position.copy(position);
    this.controls.target.copy(target);
    this.camera.lookAt(target);
    this.opts.onProgress?.(progress);
  }

  public pausePromenade() {
    this.tourPaused = !this.tourPaused;
    this.opts.onTourChange?.(this.tourPaused ? 'paused' : 'playing');
  }

  public stopPromenade() {
    if (!this.promenadeActive) return;
    this.promenadeActive = false;
    this.controls.enabled = true;
    this.opts.onTourChange?.('idle');
  }

  public move(side:number,forward:number) {
    this.visit.move(side,forward);
  }

  public toggleWalk(): boolean {
    this.stopPromenade();
    this.tween = null;
    this.walking = !this.walking;
    this.controls.enabled = !this.walking;
    this.camera.fov = this.viewFov(68);
    this.camera.updateProjectionMatrix();
    this.visit.setWalking(this.walking);
    if (!this.walking) this.controls.target.copy(this.camera.position).addScaledVector(this.camera.getWorldDirection(new THREE.Vector3()),2);
    this.opts.onWalkChange?.(this.walking);
    return this.walking;
  }

  public getExportRoot(): THREE.Object3D {
    return this.root;
  }

  private onPointerDown = (e: PointerEvent) => {
    this.downPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.promenadeActive) return;
    if (Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) > 5) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, true);
    const hit = hits.find(({object}) => {
      for (let o: THREE.Object3D | null = object; o; o = o.parent) if (!o.visible) return false;
      return object.userData.elementId;
    });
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
    this.refresh = true;
    const inside = this.camera.fov > this.viewFov(40)+1;
    this.camera.aspect = w / h;
    this.camera.fov = this.viewFov(inside ? 68 : 40);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private isInsideHouse(): boolean {
    const p = this.camera.position;
    return Math.abs(p.x) < 10.6 && Math.abs(p.z) < 9.4 && p.y > 0.1 && p.y < 6.6;
  }

  private loop = (now: number) => {
    if (this.disposed) return;
    const dt = Math.min(.1, (now - this.lastTime) / 1000);
    const mapVisible = !!this.aerialMap?.visible;
    const redraw = this.refresh || mapVisible!==this.mapVisible || this.renderer.shadowMap.needsUpdate || this.skyDirty;
    this.mapVisible = mapVisible;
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
      if (!this.tourPaused) this.seekPromenade(Math.min(1,this.promenadeT + dt/tourDuration));
      if (this.promenadeT >= 1) this.stopPromenade();
    } else if (this.walking) this.visit.tick(dt);
    else this.controls.update();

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

    const moving = now < this.movingUntil || !!this.tween || (this.promenadeActive && !this.tourPaused) || doorsMoving || this.walking;
    this.raf = requestAnimationFrame(this.loop);
    if (!moving && !redraw && !this.refresh) return;
    this.refresh = moving;
    if (this.optics) {
      this.optics.render(this.renderer, this.scene, this.camera, this.sun, this.isInsideHouse(), false, !moving);
    } else {
      this.renderer.render(this.scene, this.camera);
    }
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
    this.forestMap?.dispose();
    if (this.lawnMesh.material instanceof THREE.MeshStandardMaterial) this.lawnMesh.material.alphaMap?.dispose();
    if (this.aerialMap?.material instanceof THREE.MeshBasicMaterial) {
      this.aerialMap.material.alphaMap?.dispose();
      this.aerialMap.material.map?.dispose();
    }
    this.leafInstMesh?.customDepthMaterial?.dispose();
    this.skyEnv?.dispose();
    this.textures.dispose();
    const resources = new Set<THREE.BufferGeometry | THREE.Material>();
    this.scene.traverse(obj => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
        resources.add(obj.geometry);
        for (const mat of [obj.material].flat()) resources.add(mat);
        if (obj instanceof THREE.InstancedMesh) obj.dispose();
      }
    });
    resources.forEach(resource => resource.dispose());
    this.sun.shadow.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    if (el.parentNode === this.container) this.container.removeChild(el);
  }
}

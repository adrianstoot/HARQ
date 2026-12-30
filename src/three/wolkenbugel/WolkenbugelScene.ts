import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { setupPhysicalEnvironment, type EnvironmentHandle } from '@/core/EnvironmentSetup';
import { createPostFX, type PostFXHandle } from '@/core/PostFX';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { buildSkyDome, createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import {
  createCaldwellHoneyLocust,
  pbrArchConcrete,
  pbrClearPlateGlass,
  pbrMiesSteel,
  pbrRomanTravertine,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Estribanubes / Wolkenbügel («Cloud Iron» · Horizontal Skyscraper)
 * Architects: El Lissitzky & Emil Roth · 1924–1925 · Nikitskiye Vorota, Moscow Boulevard Ring
 *
 * Authentic Constructivist Structural & Urban Megastructure Reconstruction:
 * - Sited directly over a historic Moscow Boulevard Ring cobblestone crossroads with grooved
 *   dual tram tracks, vintage 1920s Moscow electric tramcars & neoclassical perimeter street blocks.
 * - Three massive 10 × 14 m vertical transport pylons lifting the entire building 50 m clear
 *   above the intersection (preserving Moscow's historic street fabric below!).
 * - One pylon plunges directly into a subterranean Metro concourse while glazed vertical shafts
 *   expose twin lifts & cantilevered interior stairs.
 * - Elevated 3-story L-shaped horizontal office slab (Y = 50 m to 64 m; 134 m main span × 70 m
 *   return wing) suspended inside giant riveted steel X-braced bridge trusses & coffered soffits.
 * - Expansive industrial steel-and-glass curtain walls, 3 illuminated office plates & rooftop decks.
 */

export const WOLKENBUGEL_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Cruce Nikitskiye Vorota (Moscú) y tejido clásico', en: '01 · Nikitskiye Vorota crossroads & Moscow urban fabric' },
  { key: 'transit', es: '02 · Tranvías, catenarias y acceso subterráneo al Metro', en: '02 · Tramways, overhead wires & subterranean Metro core' },
  { key: 'pylons', es: '03 · 3 Pilonos verticales de 50 m (hormigón y ascensores)', en: '03 · 3 Vertical 50 m transport pylons (concrete & lifts)' },
  { key: 'structure', es: '04 · Megacelosía horizontal en L (Y = +50 a +64 m)', en: '04 · Elevated L-shaped steel bridge trusses (+50 to +64 m)' },
  { key: 'envelope', es: '05 · Muro cortina acristalado de 3 plantas y cubierta', en: '05 · 3-story steel-and-glass curtain wall & roof deck' },
  { key: 'interior', es: '06 · Forjados de oficinas, núcleos y luz interior', en: '06 · Suspended office floor plates, stairs & lighting' },
  { key: 'graphics', es: '07 · Remates constructivistas, balizas y señalización', en: '07 · Constructivist accents, beacons & rooftop supergraphics' },
];

export const WOLKENBUGEL_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Rascacielos horizontal sobre Moscú (vista 3/4)',
    labelEn: 'Horizontal skyscraper hovering over Moscow (3/4 view)',
    pos: [92, 46, 118],
    lookAt: [-6, 36, 4],
    detailEs: 'Frente a la torre vertical capitalista, Lissitzky eleva 3 plantas horizontales a 50 m de altura sobre 3 pilonos de transporte, liberando la calle histórica.',
    detailEn: 'Rejecting the American vertical tower, Lissitzky lifts a 3-story horizontal bridge slab 50 m above the crossroads on three slender transit pylons.',
  },
  {
    id: 'street-eye',
    labelEs: 'Cruce peatonal y tranvías bajo la losa (1,70 m)',
    labelEn: 'Street-level tramway crossing beneath the slab (1.70 m)',
    pos: [18, 2.2, 44],
    lookAt: [-12, 32, -8],
    detailEs: 'Desde el nivel de los tranvías y los adoquines, el retículo metálico inferior de 50 m de altura actúa como un arco triunfal constructivista sobre el Anillo de Bulevares.',
    detailEn: 'From the cobblestone tramways below, the coffered steel soffit hovering 50 m overhead forms a Constructivist infrastructural gateway over the Boulevard Ring.',
  },
  {
    id: 'cantilever',
    labelEs: 'Gran voladizo metálico en celosía (34 m de vuelo)',
    labelEn: 'Monumental 34 m cantilevered steel truss nose',
    pos: [-96, 56, 36],
    lookAt: [-42, 55, -12],
    detailEs: 'Vigas puente roblonadas con cruces de San Andrés en los tres niveles permiten volar más de 30 metros más allá del pilono sin apoyos intermedios.',
    detailEn: 'Full-height riveted X-braced steel bridge trusses allow the three-story office bar to cantilever over 30 m beyond its concrete elevator pier.',
  },
  {
    id: 'pylon-detail',
    labelEs: 'Pilono de comunicaciones y caja acristalada de ascensores',
    labelEn: 'Vertical transit pylon & exposed glazed lift shaft',
    pos: [6, 26, 22],
    lookAt: [-30, 26, -14],
    detailEs: 'Pilas estructurales de 10 × 14 m que enlazan directamente el metro subterráneo y las paradas de tranvía con las oficinas aéreas mediante ascensores visibles.',
    detailEn: '10 × 14 m vertical shafts plugging directly into subterranean Moscow Metro platforms and street tram stops via fully glazed elevator & stair cores.',
  },
  {
    id: 'sky-office',
    labelEs: 'Interior de las oficinas suspendidas (cota +55 m)',
    labelEn: 'Suspended horizontal office deck (+55 m interior)',
    pos: [24, 57.5, -14],
    lookAt: [-24, 56.0, -16],
    detailEs: 'Circulación horizontal ergonómica a través de 134 m de longitud bañada por luz natural bilateral y vistas panorámicas de todo Moscú.',
    detailEn: 'Ergonomic horizontal office circulation stretching 134 m through daylight-flooded steel-and-glass bays overlooking the Moscow skyline.',
  },
  {
    id: 'roof-deck',
    labelEs: 'Cubierta transitable y torreones de maquinaria (+64 m)',
    labelEn: 'Rooftop terrace & elevator machine penthouses (+64 m)',
    pos: [62, 78, 52],
    lookAt: [-12, 62, 0],
    detailEs: 'Las tres torres de ascensores emergen sobre la terraza superior articulando la planta en L y rematando la silueta constructivista con señalética aérea.',
    detailEn: 'The three vertical lift penthouses break cleanly through the +64 m roof terrace, anchoring the L-shaped horizontal plan.',
  },
  {
    id: 'plan-ring',
    labelEs: 'Implantación en el Anillo de Bulevares (planta cenital)',
    labelEn: 'Boulevard Ring urban siting (aerial overview)',
    pos: [12, 168, 96],
    lookAt: [-8, 22, 4],
    detailEs: 'Ocho Estribanubes idénticos debían marcar las puertas radiales del Anillo de Bulevares de Moscú como nodos modernos sin demoler la ciudad histórica.',
    detailEn: 'Eight identical Wolkenbügel slabs were envisioned at the radial intersections of Moscow’s Boulevard Ring as elevated transit-office landmarks.',
  },
];

/** Historic Moscow granite cobblestone & tram avenue PBR */
function createBoulevardCobblePbr(): THREE.MeshStandardMaterial {
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5e5a54';
  ctx.fillRect(0, 0, S, S);
  let seed = 8811;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const rows = 32, cols = 18;
  const rh = S / rows, cw = S / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const tone = 102 + Math.floor(rnd() * 38);
      const warm = Math.floor((rnd() - 0.4) * 12);
      ctx.fillStyle = `rgb(${tone + warm},${tone + Math.floor(warm * 0.4)},${tone - warm})`;
      ctx.fillRect(k * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(28, 28);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.85, metalness: 0.04 });
}

/** Historic 1920s Moscow 3-story neoclassical street façade texture */
function createMoscowStreetFacade(tint: string): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#ada08d';
  ctx.fillRect(0, 356, 1024, 156);
  ctx.fillStyle = '#e5dcc8';
  ctx.fillRect(0, 18, 1024, 22);
  ctx.fillRect(0, 348, 1024, 12);
  const rowsY = [74, 200, 382];
  const rowH = [86, 94, 96];
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 12; i++) {
      const wx = 24 + i * 83;
      const wy = rowsY[r];
      const wh = rowH[r];
      ctx.fillStyle = '#e7dfd0';
      ctx.fillRect(wx - 4, wy - 7, 50, wh + 12);
      ctx.fillStyle = '#242931';
      ctx.fillRect(wx, wy, 42, wh);
      ctx.fillStyle = '#d3cbb8';
      ctx.fillRect(wx + 20, wy, 2, wh);
      ctx.fillRect(wx, wy + wh * 0.35, 42, 2);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.02 });
}

/** Constructivist rooftop sign banner ("ВОЛКЕНБЮГЕЛЬ · 1925") */
function createBannerTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#181a1d';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.fillStyle = '#b9261c';
  ctx.fillRect(0, 0, 148, 192);
  ctx.fillStyle = '#efe8d8';
  ctx.font = '900 84px "Arial Black", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ВОЛКЕНБЮГЕЛЬ', 586, 98);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export class WolkenbugelScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;
  private env: EnvironmentHandle;
  private postFX: PostFXHandle;
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private officeLights: THREE.PointLight[] = [];
  private glowStripMat!: THREE.MeshStandardMaterial;
  private beaconMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 72, THREE.FrontSide);
  private scanOrig = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private scanActive = false;
  private walking = false;
  private keys = new Set<string>();
  private touchMove = { x: 0, y: 0 };
  private raf = 0;
  private clock = new THREE.Clock();
  private disposed = false;
  private camGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;

  constructor(private container: HTMLElement) {
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#202938');
    this.scene.fog = new THREE.FogExp2('#b6c2ce', 0.00145);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.25, 760);
    this.camera.position.set(92, 46, 118);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(-6, 36, 4);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 4.0;
    this.controls.maxDistance = 320;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.65,
      envIntensity: 0.64,
    });
    // Crisp Moscow morning/afternoon sun raking across the 50 m tall concrete pylons & X-braced steel sky-bridge!
    this.env.sunLight.position.set(110, 88, 95);
    this.env.sunLight.shadow.camera.left = -95;
    this.env.sunLight.shadow.camera.right = 95;
    this.env.sunLight.shadow.camera.top = 95;
    this.env.sunLight.shadow.camera.bottom = -95;
    this.env.sunLight.shadow.camera.far = 360;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of WOLKENBUGEL_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res 1024px Procedural PBR Materials
    const cobbleMat = createBoulevardCobblePbr();
    const concreteMat = pbrArchConcrete({ base: '#a5a198', repeatX: 2, repeatY: 6, roughness: 0.84, tieHoles: true, seed: 401 });
    const deckConcreteMat = pbrArchConcrete({ base: '#8e8a82', repeatX: 12, repeatY: 4, roughness: 0.86, tieHoles: false, seed: 402 });
    const darkSteelMat = pbrMiesSteel({ color: '#24272c', repeatX: 3, repeatY: 2, roughness: 0.40, metalness: 0.78, seed: 403 });
    const railSteelMat = pbrMiesSteel({ color: '#788088', repeatX: 1, repeatY: 8, roughness: 0.34, metalness: 0.86, seed: 404 });
    const stoneTrimMat = pbrRomanTravertine({ repeatX: 4, repeatY: 1, seed: 405 });
    stoneTrimMat.color = new THREE.Color('#c2baaa');
    const glassMat = pbrClearPlateGlass();
    const vermilionMat = new THREE.MeshStandardMaterial({ color: '#b9261c', roughness: 0.38, metalness: 0.14 });
    const tramCreamMat = new THREE.MeshStandardMaterial({ color: '#dfd6c2', roughness: 0.48, metalness: 0.08 });
    const tramRedMat = new THREE.MeshStandardMaterial({ color: '#8f261e', roughness: 0.44, metalness: 0.12 });
    const bannerMat = new THREE.MeshStandardMaterial({ map: createBannerTex(), roughness: 0.55, metalness: 0.1 });
    this.glowStripMat = new THREE.MeshStandardMaterial({
      color: '#fff2d2',
      emissive: new THREE.Color('#ffd48a'),
      emissiveIntensity: 0.85,
      roughness: 0.32,
    });
    this.beaconMat = new THREE.MeshStandardMaterial({
      color: '#ff4838',
      emissive: new THREE.Color('#ff2e1f'),
      emissiveIntensity: 2.0,
      roughness: 0.25,
    });

    const addBox = (
      grp: THREE.Group,
      bw: number, bh: number, bd: number,
      x: number, y: number, z: number,
      mat: THREE.Material,
      cast = true, recv = true,
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = recv;
      grp.add(m);
      return m;
    };

    const upY = new THREE.Vector3(0, 1, 0);
    const addStrut = (
      grp: THREE.Group,
      p1: THREE.Vector3,
      p2: THREE.Vector3,
      sw: number,
      sd: number,
      mat: THREE.Material,
    ) => {
      const dir = new THREE.Vector3().subVectors(p2, p1);
      const len = dir.length();
      if (len < 0.01) return;
      const m = new THREE.Mesh(new THREE.BoxGeometry(sw, len, sd), mat);
      m.position.copy(p1).addScaledVector(dir, 0.5);
      m.quaternion.setFromUnitVectors(upY, dir.normalize());
      m.castShadow = true;
      m.receiveShadow = true;
      grp.add(m);
      return m;
    };

    // =========================================================================
    // LAYER 1: SITE — NIKITSKIYE VOROTA CROSSROADS & HISTORIC MOSCOW FABRIC
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'estribanubes');
    if (satBase) site.add(satBase);

    // Wide cobblestone Boulevard Ring plaza & intersecting avenues
    addBox(site, 310, 0.28, 310, 0, -0.16, 0, cobbleMat, false, true);
    // Raised granite pedestrian sidewalks at the 4 historic street quadrants (keeping avenues clear: X ∈ [-24, 24], Z ∈ [-24, 24])
    const quadrants: [number, number][] = [[-78, -68], [78, -68], [-78, 72], [78, 72]];
    for (const [qx, qz] of quadrants) {
      addBox(site, 108, 0.22, 92, qx, 0.09, qz, stoneTrimMat, false, true);
    }

    // Historic 1920s Moscow 3-story neoclassical corner buildings (14–16 m tall — dramatically dwarfed by the 50 m Wolkenbügel!)
    const ochreMat = createMoscowStreetFacade('#cbb690');
    const sageMat = createMoscowStreetFacade('#b3b9a4');
    const terraMat = createMoscowStreetFacade('#c29c82');
    const slateMat = pbrMiesSteel({ color: '#474e52', repeatX: 4, repeatY: 2, roughness: 0.65, metalness: 0.3, seed: 409 });

    const addCornerBlock = (bx: number, bz: number, bw: number, bh: number, bd: number, mat: THREE.Material) => {
      addBox(site, bw, bh, bd, bx, bh / 2 + 0.18, bz, mat, true, true);
      addBox(site, bw + 0.6, 0.6, bd + 0.6, bx, bh + 0.45, bz, stoneTrimMat, true, true);
      addBox(site, bw - 1.2, 1.0, bd - 1.2, bx, bh + 1.2, bz, slateMat, true, true);
    };
    addCornerBlock(-78, -72, 54, 15.0, 38, ochreMat);
    addCornerBlock(76, -70, 56, 16.5, 36, sageMat);
    addCornerBlock(-82, 76, 52, 14.5, 40, terraMat);
    addCornerBlock(76, 74, 58, 15.8, 38, ochreMat);
    // Mid-boulevard secondary historic blocks further down the radial avenues
    addCornerBlock(-112, -16, 26, 14.0, 44, sageMat);
    addCornerBlock(114, 14, 26, 15.2, 46, terraMat);

    // Boulevard trees planted along historic sidewalks (completely clear of the 3 pylons & tram tracks!)
    const streetTrees: [number, number, number, number][] = [
      [-46, -42, 11.5, 451], [48, -42, 11.0, 452], [-48, 48, 12.0, 453], [48, 46, 11.2, 454],
      [-74, -36, 10.6, 455], [74, -36, 10.8, 456], [76, 38, 11.4, 457], [-76, 42, 10.4, 458],
    ];
    for (const [tx, tz, th, sd] of streetTrees) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: TRANSIT — GROOVED TRAM TRACKS, 1920s TRAMCARS & METRO ENTRY
    // =========================================================================
    const transit = this.layerGroups.transit;
    // East–West & North–South dual grooved steel tramway tracks crossing beneath the 50 m Wolkenbügel!
    for (const off of [-3.2, -1.7, 1.7, 3.2]) {
      addBox(transit, 240, 0.05, 0.14, 0, 0.025, off + 6, railSteelMat, false, true);
      addBox(transit, 0.14, 0.05, 240, off + 2, 0.025, 0, railSteelMat, false, true);
    }

    // Authentic Vintage 1920s Moscow Electric Tramcar Builder (giving unmistakable human/urban scale!)
    const addMoscowTram = (tx: number, tz: number, rotY: number) => {
      const tg = new THREE.Group();
      tg.position.set(tx, 0.08, tz);
      tg.rotation.y = rotY;
      // Bogie undercarriage & dark steel chassis
      addBox(tg, 11.2, 0.72, 2.35, 0, 0.56, 0, darkSteelMat);
      // Lower crimson/burgundy tram skirt
      addBox(tg, 11.6, 1.15, 2.52, 0, 1.38, 0, tramRedMat);
      // Upper cream windowed cabin with 6 glazed bays
      addBox(tg, 11.4, 1.25, 2.46, 0, 2.54, 0, tramCreamMat);
      addBox(tg, 10.6, 0.96, 2.50, 0, 2.54, 0, glassMat, false, false);
      for (let w = -4.5; w <= 4.5; w += 1.5) {
        addBox(tg, 0.12, 1.15, 2.52, w, 2.54, 0, tramCreamMat);
      }
      // Clerestory arched wooden roof & steel bow pantograph touching overhead wire
      addBox(tg, 11.8, 0.28, 2.58, 0, 3.28, 0, darkSteelMat);
      addBox(tg, 7.6, 0.24, 1.45, 0, 3.52, 0, tramCreamMat);
      addStrut(tg, new THREE.Vector3(0, 3.62, 0), new THREE.Vector3(0.8, 5.15, 0), 0.05, 0.05, railSteelMat);
      addStrut(tg, new THREE.Vector3(0, 3.62, 0), new THREE.Vector3(-0.8, 5.15, 0), 0.05, 0.05, railSteelMat);
      addBox(tg, 0.08, 0.06, 1.6, 0, 5.18, 0, railSteelMat);
      // Warm brass headlight
      addBox(tg, 0.12, 0.34, 0.34, 5.82, 1.32, 0, this.glowStripMat, false, false);
      transit.add(tg);
    };
    addMoscowTram(-18, 8.45, 0);
    addMoscowTram(26, 3.55, Math.PI);
    addMoscowTram(4.45, 34, -Math.PI / 2);

    // Overhead catenary poles & steel power wires along the avenue
    for (const px of [-46, -12, 22, 56]) {
      addBox(transit, 0.22, 7.2, 0.22, px, 3.6, 13.5, darkSteelMat);
      addBox(transit, 0.12, 0.12, 14.5, px, 6.2, 6.5, darkSteelMat);
    }
    addBox(transit, 180, 0.04, 0.04, 0, 5.45, 8.45, darkSteelMat, false, false);
    addBox(transit, 180, 0.04, 0.04, 0, 5.45, 3.55, darkSteelMat, false, false);

    // Subterranean Moscow Metro Entry Canopy integrated into Pylon A base (-32, -16)!
    addBox(transit, 12.6, 0.32, 5.2, -32, 4.4, -7.2, darkSteelMat);
    addBox(transit, 11.4, 0.22, 3.6, -32, 0.14, -7.2, deckConcreteMat, false, true);
    addBox(transit, 3.2, 0.85, 0.18, -32, 4.95, -4.65, vermilionMat);

    // =========================================================================
    // LAYER 3: PYLONS — 3 MASSIVE 50 m VERTICAL TRANSPORT PIERS (10 × 14 m)
    // =========================================================================
    const pylons = this.layerGroups.pylons;
    const SLAB_Y = 50.0; // Exact 50.0 m clear soffit height above Moscow street!
    const SLAB_H = 14.0; // 3 full stories (Y = 50.0 to 64.0 m)!
    const PENT_H = 5.6;  // Lift motor penthouse crowning each pylon (+64 to +69.6 m)!

    const pylonCoords: { x: number; z: number; subMetro?: boolean }[] = [
      { x: -32, z: -16, subMetro: true }, // Pylon A: Main NW Junction & Metro Core
      { x: 32,  z: -16 },                 // Pylon B: East Boulevard Pier
      { x: -32, z: 32 },                  // Pylon C: South Cross-Wing Pier
    ];

    for (const p of pylonCoords) {
      const totalH = SLAB_Y + SLAB_H + PENT_H;
      // Street-level granite plinth collar
      addBox(pylons, 11.4, 1.4, 15.2, p.x, 0.7, p.z, stoneTrimMat);

      // 4 Massive Structural Reinforced-Concrete Corner Shear Fins (framing transparent glazed elevator core!)
      for (const fx of [-4.1, 4.1]) {
        for (const fz of [-5.8, 5.8]) {
          addBox(pylons, 2.2, totalH, 2.6, p.x + fx, totalH / 2, p.z + fz, concreteMat);
        }
      }
      // Solid concrete central shear spine between dual elevator wells
      addBox(pylons, 2.6, totalH, 6.2, p.x, totalH / 2, p.z, concreteMat);

      // Exposed Full-Height Glazed Elevator & Stair Curtain Wall on East/West & North/South slots!
      addBox(pylons, 5.8, SLAB_Y + SLAB_H, 13.8, p.x, (SLAB_Y + SLAB_H) / 2, p.z, glassMat, false, false);
      addBox(pylons, 9.8, SLAB_Y + SLAB_H, 9.0, p.x, (SLAB_Y + SLAB_H) / 2, p.z, glassMat, false, false);

      // Steel horizontal floor-landing transoms every 4.2 m up the 50 m glazed shafts + vertical steel lift guides!
      for (let ly = 4.2; ly < SLAB_Y; ly += 4.2) {
        addBox(pylons, 10.4, 0.24, 14.2, p.x, ly, p.z, darkSteelMat);
      }
      // Twin illuminated glazed elevator cabs caught mid-ascent inside the transparent shaft!
      const cabY = p.subMetro ? 26.5 : (p.x > 0 ? 38.0 : 18.5);
      addBox(pylons, 2.2, 3.2, 2.2, p.x, cabY, p.z + 4.4, vermilionMat);
      addBox(pylons, 2.0, 2.4, 2.32, p.x, cabY + 0.1, p.z + 4.4, this.glowStripMat, false, false);

      // Crowning Mechanical Lift-Motor Penthouse capping each pylon cleanly above +64 m roof!
      addBox(pylons, 10.6, PENT_H, 14.4, p.x, SLAB_Y + SLAB_H + PENT_H / 2, p.z, concreteMat);
      addBox(pylons, 11.0, 0.45, 14.8, p.x, totalH + 0.2, p.z, darkSteelMat);
    }

    // =========================================================================
    // LAYER 4: STRUCTURE — ELEVATED L-SHAPED STEEL BRIDGE TRUSSES (+50 TO +64 m)
    // =========================================================================
    const struct = this.layerGroups.structure;

    /** Helper to build a monumental 3-story X-braced steel bridge-truss bar! */
    const buildTrussBar = (
      x0: number, x1: number,
      z0: number, z1: number,
      axis: 'x' | 'z',
      bayCount: number,
    ) => {
      const len = axis === 'x' ? x1 - x0 : z1 - z0;
      const wid = axis === 'x' ? z1 - z0 : x1 - x0;
      const cx = (x0 + x1) / 2;
      const cz = (z0 + z1) / 2;
      const yBot = SLAB_Y;
      const yTop = SLAB_Y + SLAB_H;
      const yMid1 = SLAB_Y + SLAB_H / 3;
      const yMid2 = SLAB_Y + (SLAB_H * 2) / 3;

      // Top & Bottom Heavy Riveted Chord Box-Girders along BOTH outer faces
      for (const side of [-wid / 2, wid / 2]) {
        for (const cy of [yBot, yTop]) {
          if (axis === 'x') addBox(struct, len + 0.8, 0.95, 0.95, cx, cy, cz + side, darkSteelMat);
          else addBox(struct, 0.95, 0.95, len + 0.8, cx + side, cy, cz, darkSteelMat);
        }
        // Intermediate floor spandrel I-beams (at +54.7 m and +59.3 m)
        for (const cy of [yMid1, yMid2]) {
          if (axis === 'x') addBox(struct, len, 0.45, 0.55, cx, cy, cz + side, darkSteelMat);
          else addBox(struct, 0.55, 0.45, len, cx + side, cy, cz, darkSteelMat);
        }
      }

      // Vertical Box Columns + Monumental Full-Height X-Braced Bridge Truss Diagonals on BOTH faces!
      const bayLen = len / bayCount;
      for (let i = 0; i <= bayCount; i++) {
        const s = (axis === 'x' ? x0 : z0) + i * bayLen;
        for (const side of [-wid / 2, wid / 2]) {
          if (axis === 'x') addBox(struct, 0.72, SLAB_H, 0.72, s, (yBot + yTop) / 2, cz + side, darkSteelMat);
          else addBox(struct, 0.72, SLAB_H, 0.72, cx + side, (yBot + yTop) / 2, s, darkSteelMat);
        }
        // Transverse underside coffered steel cross-girder every bay (dramatic view from Moscow street below!)
        if (axis === 'x') addBox(struct, 0.65, 0.88, wid, s, yBot, cz, darkSteelMat);
        else addBox(struct, wid, 0.88, 0.65, cx, yBot, s, darkSteelMat);

        if (i < bayCount) {
          const sNext = s + bayLen;
          for (const side of [-wid / 2, wid / 2]) {
            const p00 = axis === 'x' ? new THREE.Vector3(s, yBot, cz + side) : new THREE.Vector3(cx + side, yBot, s);
            const p01 = axis === 'x' ? new THREE.Vector3(sNext, yBot, cz + side) : new THREE.Vector3(cx + side, yBot, sNext);
            const p10 = axis === 'x' ? new THREE.Vector3(s, yTop, cz + side) : new THREE.Vector3(cx + side, yTop, s);
            const p11 = axis === 'x' ? new THREE.Vector3(sNext, yTop, cz + side) : new THREE.Vector3(cx + side, yTop, sNext);
            addStrut(struct, p00, p11, 0.42, 0.36, darkSteelMat);
            addStrut(struct, p10, p01, 0.42, 0.36, darkSteelMat);
          }
          // Underside horizontal wind-bracing X-diagonals visible from street level!
          const u00 = axis === 'x' ? new THREE.Vector3(s, yBot - 0.1, cz - wid / 2) : new THREE.Vector3(cx - wid / 2, yBot - 0.1, s);
          const u01 = axis === 'x' ? new THREE.Vector3(sNext, yBot - 0.1, cz + wid / 2) : new THREE.Vector3(cx + wid / 2, yBot - 0.1, sNext);
          const u10 = axis === 'x' ? new THREE.Vector3(s, yBot - 0.1, cz + wid / 2) : new THREE.Vector3(cx + wid / 2, yBot - 0.1, s);
          const u11 = axis === 'x' ? new THREE.Vector3(sNext, yBot - 0.1, cz - wid / 2) : new THREE.Vector3(cx - wid / 2, yBot - 0.1, sNext);
          addStrut(struct, u00, u01, 0.28, 0.28, darkSteelMat);
          addStrut(struct, u10, u11, 0.28, 0.28, darkSteelMat);
        }
      }
      // End-wall cantilever X-truss closure frames
      for (const endS of [axis === 'x' ? x0 : z0, axis === 'x' ? x1 : z1]) {
        const e00 = axis === 'x' ? new THREE.Vector3(endS, yBot, cz - wid / 2) : new THREE.Vector3(cx - wid / 2, yBot, endS);
        const e01 = axis === 'x' ? new THREE.Vector3(endS, yBot, cz + wid / 2) : new THREE.Vector3(cx + wid / 2, yBot, endS);
        const e10 = axis === 'x' ? new THREE.Vector3(endS, yTop, cz - wid / 2) : new THREE.Vector3(cx - wid / 2, yTop, endS);
        const e11 = axis === 'x' ? new THREE.Vector3(endS, yTop, cz + wid / 2) : new THREE.Vector3(cx + wid / 2, yTop, endS);
        addStrut(struct, e00, e11, 0.36, 0.36, darkSteelMat);
        addStrut(struct, e10, e01, 0.36, 0.36, darkSteelMat);
      }
    };

    // 1) Primary East–West Horizontal Skyscraper Main Bar: X ∈ [-68, +66] (134 m span!), Z ∈ [-25, -7] (18 m wide)
    buildTrussBar(-68, 66, -25, -7, 'x', 11);
    // 2) Secondary North–South Return Wing: X ∈ [-41, -23] (18 m wide), Z ∈ [-7, +55] (62 m span across Pylon C!)
    buildTrussBar(-41, -23, -7, 55, 'z', 5);

    // =========================================================================
    // LAYER 5: ENVELOPE — 3-STORY INDUSTRIAL CURTAIN-WALL GLAZING & ROOF DECK
    // =========================================================================
    const envGrp = this.layerGroups.envelope;
    // Recessed plate-glass curtain walls tucked cleanly 0.35 m behind the monumental steel X-trusses!
    addBox(envGrp, 133.2, SLAB_H - 1.1, 17.2, -1, SLAB_Y + SLAB_H / 2, -16, glassMat, false, false);
    addBox(envGrp, 17.2, SLAB_H - 1.1, 61.6, -32, SLAB_Y + SLAB_H / 2, 24, glassMat, false, false);

    // Fine vertical industrial window mullions (3 sub-mullions per structural bay)
    const mullionGeo = new THREE.BoxGeometry(0.14, SLAB_H - 1.0, 0.14);
    const mullPos: [number, number][] = [];
    for (let x = -66; x <= 64; x += 3.05) {
      mullPos.push([x, -24.6], [x, -7.4]);
    }
    for (let z = -5; z <= 53; z += 3.1) {
      mullPos.push([-40.6, z], [-23.4, z]);
    }
    const mullInst = new THREE.InstancedMesh(mullionGeo, darkSteelMat, mullPos.length);
    const dm = new THREE.Object3D();
    mullPos.forEach(([mx, mz], idx) => {
      dm.position.set(mx, SLAB_Y + SLAB_H / 2, mz);
      dm.updateMatrix();
      mullInst.setMatrixAt(idx, dm.matrix);
    });
    mullInst.instanceMatrix.needsUpdate = true;
    envGrp.add(mullInst);

    // Roof Terrace Deck & Perimeter Tubular Safety Balustrade (+64.0 m)
    addBox(envGrp, 134.2, 0.42, 18.2, -1, SLAB_Y + SLAB_H + 0.18, -16, deckConcreteMat, true, true);
    addBox(envGrp, 18.2, 0.42, 62.2, -32, SLAB_Y + SLAB_H + 0.18, 24, deckConcreteMat, true, true);
    // Crisp dark steel rooftop railing perimeter
    const rY = SLAB_Y + SLAB_H + 1.35;
    addBox(envGrp, 134.0, 0.10, 0.10, -1, rY, -24.9, darkSteelMat);
    addBox(envGrp, 134.0, 0.10, 0.10, -1, rY, -7.1, darkSteelMat);
    addBox(envGrp, 0.10, 0.10, 18.0, -67.9, rY, -16, darkSteelMat);
    addBox(envGrp, 0.10, 0.10, 18.0, 65.9, rY, -16, darkSteelMat);
    addBox(envGrp, 0.10, 0.10, 62.0, -40.9, rY, 24, darkSteelMat);
    addBox(envGrp, 0.10, 0.10, 62.0, -23.1, rY, 24, darkSteelMat);
    addBox(envGrp, 18.0, 0.10, 0.10, -32, rY, 54.9, darkSteelMat);

    // =========================================================================
    // LAYER 6: INTERIOR — 3 SUSPENDED OFFICE FLOOR PLATES & LUMINOUS BAYS
    // =========================================================================
    const interior = this.layerGroups.interior;
    // 3 Continuous Structural Concrete Floor Slabs visible through the transparent bridge glazing!
    const floors = [SLAB_Y + 0.45, SLAB_Y + SLAB_H / 3 + 0.1, SLAB_Y + (SLAB_H * 2) / 3 + 0.1];
    for (const fy of floors) {
      addBox(interior, 132.8, 0.36, 16.8, -1, fy, -16, deckConcreteMat, true, true);
      addBox(interior, 16.8, 0.36, 61.2, -32, fy, 24, deckConcreteMat, true, true);
      // Warm luminous linear ceiling cove strips inside the drafting halls (restrained architectural glow!)
      addBox(interior, 124.0, 0.12, 1.4, -1, fy + 3.85, -16, this.glowStripMat, false, false);
      addBox(interior, 1.4, 0.12, 54.0, -32, fy + 3.85, 24, this.glowStripMat, false, false);
    }
    // Interior open-plan partition cores & long drafting tables visible through the curtain wall
    for (const xPart of [-52, -12, 12, 48]) {
      addBox(interior, 0.24, 3.8, 9.5, xPart, SLAB_Y + 6.8, -16, stoneTrimMat);
    }
    for (const lx of [-48, 0, 48]) {
      const pl = new THREE.PointLight('#ffdf9e', 14.0, 52, 1.65);
      pl.position.set(lx, SLAB_Y + 7.2, -16);
      interior.add(pl);
      this.officeLights.push(pl);
    }

    // =========================================================================
    // LAYER 7: GRAPHICS — CONSTRUCTIVIST ROOFTOP SIGNAGE & AVIATION BEACONS
    // =========================================================================
    const gfx = this.layerGroups.graphics;
    // Bold Constructivist rooftop signboard facing South toward Nikitskiye Vorota crossroads!
    addBox(gfx, 36.0, 4.4, 0.45, 0, SLAB_Y + SLAB_H + 3.2, -7.4, darkSteelMat);
    const signFace = new THREE.Mesh(new THREE.PlaneGeometry(35.2, 3.9), bannerMat);
    signFace.position.set(0, SLAB_Y + SLAB_H + 3.2, -7.15);
    gfx.add(signFace);
    const signBack = new THREE.Mesh(new THREE.PlaneGeometry(35.2, 3.9), bannerMat);
    signBack.rotation.y = Math.PI;
    signBack.position.set(0, SLAB_Y + SLAB_H + 3.2, -7.65);
    gfx.add(signBack);

    // Vermilion Suprematist corner signal bands & rooftop red aviation masts on the 3 elevator penthouses
    for (const p of pylonCoords) {
      const topY = SLAB_Y + SLAB_H + PENT_H;
      addBox(gfx, 10.9, 0.85, 14.7, p.x, topY - 1.1, p.z, vermilionMat);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 7.5, 10), darkSteelMat);
      mast.position.set(p.x, topY + 3.75, p.z);
      gfx.add(mast);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), this.beaconMat);
      beacon.position.set(p.x, topY + 7.65, p.z);
      gfx.add(beacon);
    }

    // Separate monument layers from the 310 m Moscow site plane so SectionBox wraps ONLY the Wolkenbügel!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'wolkenbugel-megastructure';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on the Moscow boulevard near Pylon A Metro canopy (dramatic scale contrast!)
    this.scaleFigure = createHumanScaleFigure(-22, 0.0, 14.0);
    this.root.add(this.scaleFigure);
    this.scene.add(this.root);

    this.sectionBox = new SectionBox(this.monumentGroup, this.renderer);
    this.scene.add(this.sectionBox.helperMesh);

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.loop();
  }

  setLayerVisible(key: string, visible: boolean) {
    if (this.layerGroups[key]) this.layerGroups[key].visible = visible;
  }

  /** Architectural Tectonic Exploded View: transit → 50 m pylons → L-shaped steel truss → floor plates → glazing → rooftop graphics! */
  setExploded(v: number) {
    this.layerGroups.transit.position.y = 0;
    this.layerGroups.pylons.position.y = v * 2.0;
    this.layerGroups.structure.position.y = v * 12.0;
    this.layerGroups.interior.position.y = v * 22.0;
    this.layerGroups.envelope.position.y = v * 32.0;
    this.layerGroups.graphics.position.y = v * 42.0;
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      // Begin walk at street level looking up under the 50 m cantilevered steel sky-bridge & tramcars!
      this.camera.position.set(16, 1.8, 36);
      this.controls.target.set(-16, 26, -12);
      this.controls.update();
    } else {
      this.resetView();
    }
  }

  setTouchMove(x: number, y: number) {
    this.touchMove = { x, y };
  }

  setScanXRay(active: boolean) {
    if (this.scanActive === active) return;
    this.scanActive = active;
    if (active) {
      this.monumentGroup.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh || m.name.startsWith('georef-base-')) return;
        this.scanOrig.set(m, m.material);
        m.material = this.scanMat;
      });
    } else {
      for (const [m, orig] of this.scanOrig.entries()) m.material = orig;
      this.scanOrig.clear();
    }
    this.sectionBox.reapplyToCurrentMaterials();
  }

  setSectionEnabled(on: boolean) { this.sectionBox.setEnabled(on); }
  setSectionBounds(patch: Partial<SectionBoxBounds>) { this.sectionBox.setBounds(patch); }
  setSectionInverted(inv: boolean) { this.sectionBox.setInverted(inv); }
  resetSection() { this.sectionBox.reset(); }
  getSectionState(): SectionBoxState { return this.sectionBox.getState(); }

  focusHotspot(pos: [number, number, number], target?: [number, number, number]) {
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [-6, 36, 4])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowStripMat.emissiveIntensity = 0.8 + dusk * 2.2;
    this.beaconMat.emissiveIntensity = 1.8 + dusk * 2.4;
    for (const pl of this.officeLights) {
      pl.intensity = 12.0 + dusk * 26.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(92, 46, 118),
      target: new THREE.Vector3(-6, 36, 4),
    };
  }

  private onKeyDown = (e: KeyboardEvent) => { this.keys.add(e.code); };
  private onKeyUp = (e: KeyboardEvent) => { this.keys.delete(e.code); };

  private onResize = () => {
    if (this.disposed) return;
    const w = Math.max(320, this.container.clientWidth || window.innerWidth);
    const h = Math.max(240, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.postFX.resize(w, h);
  };

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    if (this.scanActive) this.scanMat.uniforms.uTime.value = this.clock.elapsedTime;

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-5.2 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.08) this.camGoal = null;
    }

    if (this.walking) {
      let fwd = 0;
      let strafe = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
      fwd += this.touchMove.y;
      strafe += this.touchMove.x;
      if (fwd !== 0 || strafe !== 0) {
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        dir.y = 0;
        dir.normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        const move = new THREE.Vector3()
          .addScaledVector(dir, fwd * 9.0 * dt)
          .addScaledVector(right, strafe * 9.0 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.8;
      }
    }

    this.controls.update();
    this.postFX.composer.render();
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.setScanXRay(false);
    this.scanMat.dispose();
    this.sectionBox.dispose();
    disposeObject(this.root);
    this.controls.dispose();
    this.postFX.dispose();
    this.env.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

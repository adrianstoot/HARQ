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
  pbrChicagoAsphalt,
  pbrMiesSteel,
  pbrPrairieLawn,
  pbrWhiteOakPanel,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Swiss Sound Box Pavilion («Klangkörper» · Pabellón Suizo Expo 2000)
 * Architect: Peter Zumthor · Hannover, Germany · 2000 (52.3183° N, 9.8112° E)
 *
 * Authentic structural & tectonic model:
 * - Footprint: 51.0 m × 51.0 m × 9.0 m height (open-air demountable timber labyrinth).
 * - 12 dry-stacked Swiss larch & Douglas fir batteries ("Batterien") built with real
 *   InstancedMesh 20 × 10 cm horizontal beams + transverse air-drying cross-spacers
 *   so sunlight slices physically through the 9 m walls with zero glue or nails.
 * - Vertical galvanized post-tensioning rods + top steel anchor plates & compression springs
 *   every ~3.0 m absorbing six months of natural wood shrinkage.
 * - Folded galvanized-steel rainwater gutters cantilevering over walking corridors.
 * - 3 freestanding elliptical charcoal-clad service cores (Wine Bar, Gastronomy, Musicians)
 *   alternating with 3 open-air acoustic courtyards & concert platforms.
 * - Georeferenced Expo 2000 Hannover plaza context.
 */

export const SWISS_PAVILION_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Explanada Expo 2000 Hannover', en: '01 · Expo 2000 Hannover plaza & context' },
  { key: 'slab', es: '02 · Solera asfalto fundido y drenajes', en: '02 · Mastic asphalt floor & drainage channels' },
  { key: 'stacks', es: '03 · 12 Muros-pila de alerce (vigas en seco)', en: '03 · 12 Dry-stacked larch timber walls' },
  { key: 'tension', es: '04 · Tensores de acero y muelles helicoidales', en: '04 · Steel tension rods & coil springs' },
  { key: 'gutters', es: '05 · Canales galvanizados de cubierta abierta', en: '05 · Galvanized rainwater roof channels' },
  { key: 'cores', es: '06 · 3 Núcleos elípticos (Bar y Gastronomía)', en: '06 · 3 Elliptical black service cores' },
  { key: 'interior', es: '07 · Tarimas acústicas, bancos e iluminación', en: '07 · Acoustic stages, benches & lighting' },
];

export const SWISS_PAVILION_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Volumen poroso 51 × 51 × 9 m (vista 3/4)',
    labelEn: 'Porous 51 × 51 × 9 m timber labyrinth (3/4 view)',
    pos: [44, 15.5, 48],
    lookAt: [0, 4.2, 0],
    detailEs: 'Doce muros apilados en seco de madera de alerce y pino suizo sin un solo clavo ni cola. La estructura actúa como un secadero de madera gigante y caja de resonancia acústica.',
    detailEn: 'Twelve dry-stacked walls of unglued Swiss larch and Douglas fir acting simultaneously as a giant air-drying lumberyard and acoustic chamber.',
  },
  {
    id: 'corridor',
    labelEs: 'Corredor sensorial (1,70 m · luz rasante)',
    labelEn: 'Sensory timber corridor (1.70 m eye level)',
    pos: [-6.5, 1.72, 22.5],
    lookAt: [-6.5, 3.8, -6],
    detailEs: 'Cañones estrechos de 9 m de altura donde el sol penetra horizontalmente entre las rendijas de los tablones, impregnando el paso de aroma a resina y sombra filtrada.',
    detailEn: 'Narrow 9 m canyons where daylight filters horizontally through stacked timber courses, creating shifting stripes of shadow and larch scent.',
  },
  {
    id: 'springs',
    labelEs: 'Detalle tectónico: tensores y muelles de compresión',
    labelEn: 'Tectonic detail: post-tensioning rods & steel springs',
    pos: [12.5, 11.4, 14.5],
    lookAt: [6.8, 8.9, 6.2],
    detailEs: 'Varillas roscadas cada 3 m atraviesan verticalmente las pilas de 9 m y se rematan con placas de acero y muelles helicoidales calibrados que absorben la retracción natural de la madera.',
    detailEn: 'Vertical steel tension rods spaced every 3 m topped with anchor plates and calibrated coil springs continuously compress the shrinking timber stacks.',
  },
  {
    id: 'courtyard',
    labelEs: 'Patio acústico central y tarima de músicos',
    labelEn: 'Central open-air acoustic courtyard & stage',
    pos: [2.4, 3.2, 11.5],
    lookAt: [-3.2, 2.4, 1.5],
    detailEs: 'Tres patios abiertos al cielo alternan con los corredores cubiertos por canales de lluvia, acogiendo interpretaciones en vivo de acordeón, dulcémele y cuerda.',
    detailEn: 'Three sky-lit courtyards alternate with sheltered timber passages, hosting live acoustic performances amidst raw resonant wood walls.',
  },
  {
    id: 'cores',
    labelEs: 'Núcleos elípticos negros (Bar y Gastronomía)',
    labelEn: 'Elliptical charcoal service cores (Bar & Dining)',
    pos: [11.0, 2.5, 4.8],
    lookAt: [9.6, 2.1, -4.5],
    detailEs: 'Tres volúmenes elípticos exentos de madera carbonizada/acero oscuro (3,8 m de altura) albergan barra de vinos suizos, cocina y vestuarios sin interrumpir el techo de 9 m.',
    detailEn: 'Three freestanding 3.8 m tall elliptical dark-clad cores house the Swiss wine bar, gastronomy counter, and musician rooms inside the 9 m tall labyrinth.',
  },
  {
    id: 'gutters',
    labelEs: 'Canales de lluvia galvanizados en cubierta',
    labelEn: 'Overhead galvanized steel rainwater gutters',
    pos: [-22, 12.6, -18],
    lookAt: [-4, 8.4, 0],
    detailEs: 'Artesas plegadas de acero galvanizado en voladizo recogen la lluvia sobre los pasillos y la conducen hasta las rejillas lineales del suelo de asfalto fundido.',
    detailEn: 'Cantilevered folded galvanized-steel roof troughs collect rainfall over pedestrian passages and discharge into linear floor drainage channels.',
  },
  {
    id: 'plan-expo',
    labelEs: 'Planta cenital del laberinto y Expo 2000',
    labelEn: 'Overhead labyrinth plan & Expo 2000 site',
    pos: [0, 74, 24],
    lookAt: [0, 0, 0],
    detailEs: 'Lectura clara del tejido en molinete de 12 baterías de madera, 3 patios abiertos, 3 núcleos elípticos y permeabilidad total desde los cuatro frentes de la plaza de Hannover.',
    detailEn: 'Clear reading of the 12 staggered timber batteries, 3 open courtyards, 3 elliptical cores, and full four-sided permeability onto the Expo 2000 plaza.',
  },
];

interface StackDef {
  cx: number;
  cz: number;
  len: number;
  thick: number;
  axis: 'x' | 'z'; // orientation of main longitudinal beams
}

// Authentic 12-stack pinwheel labyrinth layout (51 × 51 m footprint, creating 3 courtyards + 3 elliptical core pockets!)
const STACKS: StackDef[] = [
  // Outer North–South perimeter & inner longitudinal batteries (axis 'z')
  { cx: -23.6, cz: -7.5,  len: 33.0, thick: 1.45, axis: 'z' }, // 01 West outer N
  { cx: -23.6, cz: 17.5,  len: 12.0, thick: 1.45, axis: 'z' }, // 02 West outer S
  { cx: -14.2, cz: 5.5,   len: 34.0, thick: 1.45, axis: 'z' }, // 03 West inner
  { cx: -4.2,  cz: -13.0, len: 22.0, thick: 1.45, axis: 'z' }, // 04 Center-W north
  { cx: 5.6,   cz: 11.8,  len: 23.0, thick: 1.45, axis: 'z' }, // 05 Center-E south
  { cx: 15.2,  cz: -4.5,  len: 33.0, thick: 1.45, axis: 'z' }, // 06 East inner
  { cx: 23.6,  cz: 7.5,   len: 33.0, thick: 1.45, axis: 'z' }, // 07 East outer S
  { cx: 23.6,  cz: -17.5, len: 12.0, thick: 1.45, axis: 'z' }, // 08 East outer N
  // East–West interlocking cross batteries (axis 'x')
  { cx: -7.5,  cz: -23.6, len: 30.0, thick: 1.45, axis: 'x' }, // 09 North outer W
  { cx: 8.5,   cz: 23.6,  len: 28.0, thick: 1.45, axis: 'x' }, // 10 South outer E
  { cx: -11.5, cz: 23.6,  len: 9.0,  thick: 1.45, axis: 'x' }, // 11 South entrance wing W
  { cx: 6.2,   cz: -14.8, len: 16.5, thick: 1.45, axis: 'x' }, // 12 North-East inner divider
];

const STACK_H = 9.0; // Exact 9.0 m height

export class SwissPavilionScene implements ArchvizSceneController {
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
  private stageLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 11, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#1a2433');
    this.scene.fog = new THREE.FogExp2('#9eadbe', 0.0021);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.16, 520);
    this.camera.position.set(44, 15.5, 48);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 4.2, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 175;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.65,
      envIntensity: 0.64,
    });
    // Low crisp late-afternoon Hannover sun slicing horizontally through the 9 m larch timber slats!
    this.env.sunLight.position.set(62, 34, 48);
    this.env.sunLight.shadow.camera.left = -46;
    this.env.sunLight.shadow.camera.right = 46;
    this.env.sunLight.shadow.camera.top = 46;
    this.env.sunLight.shadow.camera.bottom = -46;
    this.env.sunLight.shadow.camera.far = 220;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of SWISS_PAVILION_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res 1024px Procedural PBR Materials
    const larchMat = pbrWhiteOakPanel({ repeatX: 3, repeatY: 1, panelsX: 3, tint: '#cfa067', seed: 901 });
    larchMat.roughness = 0.72;
    const spacerWoodMat = pbrWhiteOakPanel({ repeatX: 1, repeatY: 1, panelsX: 2, tint: '#b4834e', seed: 902 });
    spacerWoodMat.roughness = 0.78;
    const galvSteelMat = pbrMiesSteel({ color: '#9ea5ab', repeatX: 2, repeatY: 2, roughness: 0.36, metalness: 0.78, seed: 903 });
    const springSteelMat = pbrMiesSteel({ color: '#464d55', repeatX: 1, repeatY: 1, roughness: 0.32, metalness: 0.82, seed: 904 });
    const charcoalCoreMat = pbrMiesSteel({ color: '#1b1d20', repeatX: 3, repeatY: 1, roughness: 0.54, metalness: 0.24, seed: 905 });
    const asphaltFloorMat = pbrChicagoAsphalt({ repeatX: 10, repeatY: 10, seed: 906 });
    asphaltFloorMat.color = new THREE.Color('#2c2e32');
    asphaltFloorMat.roughness = 0.72;
    const plazaMat = pbrArchConcrete({ base: '#b9b5ac', repeatX: 18, repeatY: 18, roughness: 0.86, tieHoles: false, seed: 907 });
    const darkOakStageMat = pbrWhiteOakPanel({ repeatX: 2, repeatY: 2, panelsX: 4, tint: '#6f5034', seed: 908 });
    const lawnMat = pbrPrairieLawn({ repeatX: 14, repeatY: 14, seed: 909 });
    const swissRedMat = new THREE.MeshStandardMaterial({ color: '#b52323', roughness: 0.45, metalness: 0.08 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e6ea', metalness: 0.92, roughness: 0.16 });
    this.glowMat = new THREE.MeshStandardMaterial({
      color: '#ffefd0',
      emissive: new THREE.Color('#ffd38b'),
      emissiveIntensity: 1.4,
      roughness: 0.3,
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

    // =========================================================================
    // LAYER 1: SITE — EXPO 2000 HANNOVER PLAZA & NEIGHBORING PAVILION CONTEXT
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'pabellon-suizo-hannover');
    if (satBase) site.add(satBase);

    // Expo 2000 Paved Esplanade + Bordering Green Strips
    addBox(site, 165, 0.24, 165, 0, -0.14, 0, plazaMat, false, true);
    addBox(site, 165, 0.08, 22, 0, -0.01, -68, lawnMat, false, true);
    addBox(site, 22, 0.08, 120, -68, -0.01, 0, lawnMat, false, true);

    // Neighboring Expo 2000 European Pavilion Volumes (subtle architectural massing along the boulevard)
    const addExpoNeighbor = (nx: number, nz: number, nw: number, nh: number, nd: number) => {
      addBox(site, nw, nh, nd, nx, nh / 2, nz, plazaMat, true, true);
      addBox(site, nw + 0.3, 0.35, nd + 0.3, nx, nh, nz, galvSteelMat, true, true);
      addBox(site, nw * 0.84, nh * 0.45, nd + 0.14, nx, nh * 0.52, nz, charcoalCoreMat, false, false);
    };
    addExpoNeighbor(-68, -58, 38, 10.5, 22);
    addExpoNeighbor(66, -42, 24, 11.2, 42);
    addExpoNeighbor(68, 42, 22, 9.8, 34);

    // Expo Boulevard Trees (keeping South-East 3/4 approach crisp and clear)
    const expoTrees: [number, number, number, number][] = [
      [-42, -40, 10.5, 951], [-22, -44, 10.0, 952], [4, -44, 11.0, 953], [32, -42, 10.4, 954],
      [-44, -14, 10.8, 955], [-44, 16, 10.2, 956], [-38, 38, 10.6, 957],
      [42, -16, 10.4, 958], [44, 18, 11.2, 959],
    ];
    for (const [tx, tz, th, sd] of expoTrees) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: SLAB — MASTIC ASPHALT FLOOR (51.6 × 51.6 m) & DRAINAGE CHANNELS
    // =========================================================================
    const slab = this.layerGroups.slab;
    addBox(slab, 51.6, 0.14, 51.6, 0, 0.05, 0, asphaltFloorMat, false, true);
    // Crisp galvanized steel perimeter curb around the 51.6 × 51.6 m Gussasphalt plinth
    addBox(slab, 51.8, 0.16, 0.12, 0, 0.06, 25.85, galvSteelMat);
    addBox(slab, 51.8, 0.16, 0.12, 0, 0.06, -25.85, galvSteelMat);
    addBox(slab, 0.12, 0.16, 51.8, 25.85, 0.06, 0, galvSteelMat);
    addBox(slab, 0.12, 0.16, 51.8, -25.85, 0.06, 0, galvSteelMat);
    // Precast concrete sleeper footings + linear galvanized floor drainage slots alongside every battery
    for (const s of STACKS) {
      const bw = s.axis === 'x' ? s.len + 0.2 : s.thick + 0.18;
      const bd = s.axis === 'x' ? s.thick + 0.18 : s.len + 0.2;
      addBox(slab, bw, 0.18, bd, s.cx, 0.14, s.cz, plazaMat, true, true);
      // Linear galvanized rain drainage channel running parallel along corridor edge
      const gx = s.axis === 'z' ? s.cx + (s.cx < 0 ? 1.4 : -1.4) : s.cx;
      const gz = s.axis === 'x' ? s.cz + (s.cz < 0 ? 1.4 : -1.4) : s.cz;
      addBox(slab, s.axis === 'x' ? s.len : 0.16, 0.03, s.axis === 'z' ? s.len : 0.16, gx, 0.125, gz, galvSteelMat, false, true);
    }

    // =========================================================================
    // LAYER 3: STACKS — 12 DRY-STACKED SWISS LARCH TIMBER WALLS (InstancedMesh!)
    // =========================================================================
    const stacksGrp = this.layerGroups.stacks;
    // Each stack rises from Y = 0.23 m to Y = 9.00 m in 34 crisp courses of 20×10 cm timber
    // with real 11.5 cm open air-gaps & transverse cross-spacer sticks every 2.0 m!
    const COURSES = 34;
    const BEAM_H = 0.145;
    const GAP_H = 0.112;
    const PITCH = BEAM_H + GAP_H; // 0.257 m -> 34 courses = 8.74 m + base 0.23 m = 8.97 m!

    // Count exact longitudinal beam instances (3 parallel rows across the 1.45 m stack thickness!)
    type BeamInst = { x: number; y: number; z: number; sx: number; sy: number; sz: number; tone: number };
    const beamList: BeamInst[] = [];
    const spacerList: BeamInst[] = [];

    for (let si = 0; si < STACKS.length; si++) {
      const s = STACKS[si];
      for (let c = 0; c < COURSES; c++) {
        const cy = 0.24 + c * PITCH + BEAM_H / 2;
        // 3 parallel timber rows across the 1.45 m wall thickness (outer, middle, inner)
        for (const off of [-0.48, 0, 0.48]) {
          // Slight natural end stagger (Zumthor's authentic lumberyard cribbing!)
          const jitter = ((si * 17 + c * 31 + Math.round(off * 10)) % 5 - 2) * 0.04;
          const tone = 0.88 + (((si * 13 + c * 7 + Math.round(off * 5)) % 9) / 34);
          if (s.axis === 'z') {
            beamList.push({ x: s.cx + off, y: cy, z: s.cz + jitter, sx: 0.26, sy: BEAM_H, sz: s.len, tone });
          } else {
            beamList.push({ x: s.cx + jitter, y: cy, z: s.cz + off, sx: s.len, sy: BEAM_H, sz: 0.26, tone });
          }
        }
        // Transverse cross-spacer sticks ("Stapelleisten") sitting physically inside every air gap!
        if (c < COURSES - 1) {
          const sy = cy + BEAM_H / 2 + GAP_H / 2;
          const nSpacers = Math.max(4, Math.floor(s.len / 2.6));
          for (let k = 0; k <= nSpacers; k++) {
            const along = -s.len / 2 + 0.45 + (k / nSpacers) * (s.len - 0.9);
            if (s.axis === 'z') {
              spacerList.push({ x: s.cx, y: sy, z: s.cz + along, sx: s.thick + 0.04, sy: GAP_H, sz: 0.14, tone: 0.92 });
            } else {
              spacerList.push({ x: s.cx + along, y: sy, z: s.cz, sx: 0.14, sy: GAP_H, sz: s.thick + 0.04, tone: 0.92 });
            }
          }
        }
      }
    }

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const dm = new THREE.Object3D();
    const tmpCol = new THREE.Color();

    const beamMesh = new THREE.InstancedMesh(unitBox, larchMat, beamList.length);
    beamMesh.castShadow = true;
    beamMesh.receiveShadow = true;
    beamList.forEach((b, idx) => {
      dm.position.set(b.x, b.y, b.z);
      dm.rotation.set(0, 0, 0);
      dm.scale.set(b.sx, b.sy, b.sz);
      dm.updateMatrix();
      beamMesh.setMatrixAt(idx, dm.matrix);
      tmpCol.setRGB(b.tone, b.tone * 0.97, b.tone * 0.92);
      beamMesh.setColorAt(idx, tmpCol);
    });
    beamMesh.instanceMatrix.needsUpdate = true;
    if (beamMesh.instanceColor) beamMesh.instanceColor.needsUpdate = true;
    stacksGrp.add(beamMesh);

    const spacerMesh = new THREE.InstancedMesh(unitBox, spacerWoodMat, spacerList.length);
    spacerMesh.castShadow = true;
    spacerMesh.receiveShadow = true;
    spacerList.forEach((sp, idx) => {
      dm.position.set(sp.x, sp.y, sp.z);
      dm.rotation.set(0, 0, 0);
      dm.scale.set(sp.sx, sp.sy, sp.sz);
      dm.updateMatrix();
      spacerMesh.setMatrixAt(idx, dm.matrix);
    });
    spacerMesh.instanceMatrix.needsUpdate = true;
    stacksGrp.add(spacerMesh);

    // =========================================================================
    // LAYER 4: TENSION — VERTICAL POST-TENSIONING RODS, ANCHOR PLATES & SPRINGS
    // =========================================================================
    const tensionGrp = this.layerGroups.tension;
    const rodPositions: { x: number; z: number; axis: 'x' | 'z' }[] = [];
    for (const s of STACKS) {
      const nRods = Math.max(3, Math.floor(s.len / 3.4));
      for (let k = 0; k <= nRods; k++) {
        const along = -s.len / 2 + 0.6 + (k / nRods) * (s.len - 1.2);
        rodPositions.push({
          x: s.axis === 'x' ? s.cx + along : s.cx,
          z: s.axis === 'z' ? s.cz + along : s.cz,
          axis: s.axis,
        });
      }
    }

    // Twin vertical galvanized threaded tension rods flanking each stack + top compression channel + helical springs!
    const rodGeo = new THREE.CylinderGeometry(0.024, 0.024, STACK_H + 0.35, 8);
    const springGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.44, 12);
    const plateGeo = new THREE.BoxGeometry(1.75, 0.09, 0.24);
    const rodInst = new THREE.InstancedMesh(rodGeo, galvSteelMat, rodPositions.length * 2);
    const springInst = new THREE.InstancedMesh(springGeo, springSteelMat, rodPositions.length * 2);
    const plateInst = new THREE.InstancedMesh(plateGeo, galvSteelMat, rodPositions.length);
    rodInst.castShadow = true;
    plateInst.castShadow = true;
    springInst.castShadow = true;

    rodPositions.forEach((rp, i) => {
      // Top steel cross-plate spanning across the 1.45 m stack width at Y = 9.04 m
      dm.position.set(rp.x, STACK_H + 0.04, rp.z);
      dm.rotation.set(0, rp.axis === 'x' ? Math.PI / 2 : 0, 0);
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      plateInst.setMatrixAt(i, dm.matrix);

      // Pair of vertical steel tension rods & top compression coil springs
      for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
        const side = sideIdx === 0 ? -0.78 : 0.78;
        const rx = rp.axis === 'z' ? rp.x + side : rp.x;
        const rz = rp.axis === 'x' ? rp.z + side : rp.z;
        dm.position.set(rx, STACK_H / 2 + 0.14, rz);
        dm.rotation.set(0, 0, 0);
        dm.scale.set(1, 1, 1);
        dm.updateMatrix();
        rodInst.setMatrixAt(i * 2 + sideIdx, dm.matrix);

        // Preloaded steel helical spring cylinder seated right on top of the compression channel!
        dm.position.set(rx, STACK_H + 0.30, rz);
        dm.updateMatrix();
        springInst.setMatrixAt(i * 2 + sideIdx, dm.matrix);
      }
    });
    for (const inst of [rodInst, springInst, plateInst]) {
      inst.instanceMatrix.needsUpdate = true;
      tensionGrp.add(inst);
    }

    // =========================================================================
    // LAYER 5: GUTTERS — CANTILEVERED GALVANIZED RAINWATER TROUGHS & DOWNSPOUTS
    // =========================================================================
    const gutters = this.layerGroups.gutters;
    for (const s of STACKS) {
      // Folded U-section galvanized rainwater channels projecting 1.05 m over each corridor
      const gh = STACK_H - 0.18;
      if (s.axis === 'z') {
        for (const side of [-1, 1]) {
          const gx = s.cx + side * 1.15;
          addBox(gutters, 0.85, 0.05, s.len, gx, gh, s.cz, galvSteelMat);
          addBox(gutters, 0.05, 0.22, s.len, gx + side * 0.42, gh + 0.11, s.cz, galvSteelMat);
        }
        // Vertical galvanized rain downspout pipe at end of each gutter
        const dsX = s.cx + (s.cx < 0 ? 1.4 : -1.4);
        const dsZ = s.cz + s.len / 2 - 0.4;
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, gh, 10), galvSteelMat);
        pipe.position.set(dsX, gh / 2, dsZ);
        pipe.castShadow = true;
        gutters.add(pipe);
      } else {
        for (const side of [-1, 1]) {
          const gz = s.cz + side * 1.15;
          addBox(gutters, s.len, 0.05, 0.85, s.cx, gh, gz, galvSteelMat);
          addBox(gutters, s.len, 0.22, 0.05, s.cx, gh + 0.11, gz + side * 0.42, galvSteelMat);
        }
      }
    }

    // =========================================================================
    // LAYER 6: CORES — 3 FREESTANDING ELLIPTICAL CHARCOAL SERVICE CORES (3.8 m)
    // =========================================================================
    const cores = this.layerGroups.cores;
    const addEllipticalCore = (cx: number, cz: number, rx: number, rz: number, h: number, rotY: number, hasBar: boolean) => {
      const grp = new THREE.Group();
      grp.position.set(cx, 0.12, cz);
      grp.rotation.y = rotY;
      // Smooth elliptical charcoal-clad drum
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, h, 36), charcoalCoreMat);
      drum.scale.set(rx, 1, rz);
      drum.position.y = h / 2;
      drum.castShadow = true;
      drum.receiveShadow = true;
      grp.add(drum);
      // Galvanized steel roof coping rim on top of the 3.8 m elliptical pavilion
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.12, 36), galvSteelMat);
      cap.scale.set(rx, 1, rz);
      cap.position.y = h + 0.04;
      grp.add(cap);

      if (hasBar) {
        // Architectural serving portal box projecting cleanly from the front of the elliptical core
        const bw = rx * 1.18;
        const fz = rz * 0.96;
        // Dark steel surround frame & soffit hood
        addBox(grp, bw + 0.24, 1.56, 0.36, 0, 1.82, fz, charcoalCoreMat, true, true);
        // Warm illuminated Swiss bar interior backdrop
        addBox(grp, bw, 1.28, 0.08, 0, 1.78, fz + 0.16, this.glowMat, false, false);
        // Slim vertical architectural mullions subdividing the bar aperture
        for (const mx of [-bw * 0.25, bw * 0.25]) {
          addBox(grp, 0.05, 1.32, 0.12, mx, 1.78, fz + 0.19, charcoalCoreMat, false, false);
        }
        // Brushed stainless steel cantilevered service counter
        addBox(grp, bw + 0.22, 0.08, 0.64, 0, 1.06, fz + 0.26, chromeMat, true, true);
        // Crisp Swiss red graphic badge
        addBox(grp, 0.44, 0.44, 0.05, rx * 0.56, 2.95, fz + 0.05, swissRedMat);
        // 5 Bar stools
        for (let b = -2; b <= 2; b++) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.74, 12), chromeMat);
          st.position.set(b * 0.78, 0.37, fz + 0.92);
          st.castShadow = true;
          grp.add(st);
        }
      }
      cores.add(grp);
    };
    // 1) East-North Wine Bar & Swiss Gastronomy Core
    addEllipticalCore(9.6, -7.2, 3.1, 4.4, 3.85, 0.18, true);
    // 2) West-South Visitor & Alpine Tasting Core
    addEllipticalCore(-19.0, 7.2, 2.5, 4.0, 3.85, -0.12, true);
    // 3) North-West Musicians' Cloakroom & Acoustic Technical Core
    addEllipticalCore(-18.6, -15.5, 2.6, 3.6, 3.85, 0.25, false);

    // =========================================================================
    // LAYER 7: INTERIOR — 3 OPEN-AIR COURTYARD STAGES, BENCHES & POETIC LIGHT
    // =========================================================================
    const interior = this.layerGroups.interior;
    const courtyards: [number, number][] = [
      [-2.2, 2.5],    // Central Main Acoustic Courtyard
      [-9.2, -12.5],  // North-West Chamber Courtyard
      [14.2, 14.2],   // South-East Gastronomy Courtyard
    ];
    for (const [cx, cz] of courtyards) {
      // Elevated dark-oak acoustic musician platform
      addBox(interior, 4.4, 0.32, 3.2, cx, 0.28, cz, darkOakStageMat, true, true);
      // 2 Minimalist music stands & acoustic wooden benches
      for (const bx of [-1.2, 1.2]) {
        addBox(interior, 0.04, 1.15, 0.04, cx + bx, 1.0, cz - 0.5, charcoalCoreMat);
        addBox(interior, 0.45, 0.32, 0.04, cx + bx, 1.52, cz - 0.5, darkOakStageMat);
      }
      for (const bz of [3.2, 4.6]) {
        addBox(interior, 3.6, 0.46, 0.48, cx, 0.35, cz + bz, larchMat, true, true);
      }
      // Subtle floor uplight glowing warmly up the 9 m larch stacks (Zumthor's poetic calligraphy glow!)
      addBox(interior, 0.55, 0.06, 0.22, cx, 0.16, cz - 1.8, this.glowMat, false, false);
      const pl = new THREE.PointLight('#ffcf86', 7.5, 24, 1.75);
      pl.position.set(cx, 2.6, cz);
      interior.add(pl);
      this.stageLights.push(pl);
    }

    // Separate building from 420 m site plane so SectionBox fits tightly to the 51 × 51 × 9.5 m pavilion!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'swiss-pavilion-building';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(-6.5, 0.12, 18.0);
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

  /** Architectural Tectonic Exploded View: slab → cores/interior → timber stacks → gutters → post-tensioning rods & springs! */
  setExploded(v: number) {
    this.layerGroups.slab.position.y = 0;
    this.layerGroups.interior.position.y = v * 1.4;
    this.layerGroups.cores.position.y = v * 3.0;
    this.layerGroups.stacks.position.y = v * 5.8;
    this.layerGroups.gutters.position.y = v * 10.2;
    this.layerGroups.tension.position.y = v * 14.0;
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      // Begin walk inside the sunlit South-West timber corridor looking toward the central acoustic courtyard
      this.camera.position.set(-6.5, 1.82, 22.0);
      this.controls.target.set(-4.5, 2.2, 6.0);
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
      target: new THREE.Vector3(...(target ?? [0, 4.2, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowMat.emissiveIntensity = 1.2 + dusk * 1.8;
    for (const pl of this.stageLights) {
      pl.intensity = 6.5 + dusk * 14.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(44, 15.5, 48),
      target: new THREE.Vector3(0, 4.2, 0),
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
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.06) this.camGoal = null;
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
          .addScaledVector(dir, fwd * 6.0 * dt)
          .addScaledVector(right, strafe * 6.0 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.82;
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

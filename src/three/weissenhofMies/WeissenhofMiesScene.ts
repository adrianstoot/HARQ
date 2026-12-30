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
  pbrClearPlateGlass,
  pbrMiesSteel,
  pbrPrairieLawn,
  pbrRomanTravertine,
  pbrWhiteOakPanel,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Weissenhof Estate Apartment Block (Bloque de Viviendas de la Weissenhofsiedlung)
 * Architect: Ludwig Mies van der Rohe · 1927 · Am Weissenhof 14–20, Stuttgart (48.8002° N, 9.1778° E)
 *
 * Authentic International Style Collective Housing Reconstruction:
 * - Linear 72.0 m × 11.4 m × 13.4 m 4-story apartment slab crowning the Killesberg hillside in Stuttgart.
 * - Prefabricated hot-rolled steel skeleton (19 structural bays @ 4.0 m) separating structural loads from
 *   non-load-bearing white stucco infill walls and movable plywood/pumice interior partitions!
 * - Four fixed Zweispänner vertical stair & plumbing cores serving 24 flexible apartments in 18 varied layouts.
 * - Continuous 72 m horizontal ribbon windows across the South valley facade & recessed vertical stair glazing
 *   on the North Am Weissenhof street elevation.
 * - Accessible communal rooftop garden terrace with white laundry pavilions, tubular steel ship railings &
 *   Stuttgart hillside terrace context with neighboring 1927 Werkbund white modernist villas.
 */

export const WEISSENHOF_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Ladera de Stuttgart (Weissenhof) y villas vecinas', en: '01 · Stuttgart Killesberg hillside & 1927 Werkbund context' },
  { key: 'skeleton', es: '02 · Esqueleto metálico modular (19 crujías · 4 núcleos)', en: '02 · Prefabricated steel skeleton (19 bays · 4 stair cores)' },
  { key: 'envelope', es: '03 · Cerramiento ligero blanco y 4 portales de acceso', en: '03 · Non-load-bearing white stucco skin & 4 entry portals' },
  { key: 'windows', es: '04 · Ventanas corridas horizontales de 72 m y lucernarios', en: '04 · Continuous 72 m horizontal ribbon windows & stair glass' },
  { key: 'partitions', es: '05 · Planta libre flexible: 24 viviendas y tabiquería móvil', en: '05 · Flexible open plan: 24 apartments & movable partitions' },
  { key: 'rooftop', es: '06 · Terraza comunitaria en azotea, lavaderos y barandillas', en: '06 · Communal rooftop terrace, laundry pavilions & rails' },
  { key: 'balconies', es: '07 · Logias sur retranqueadas y marquesinas de entrada', en: '07 · Recessed South corner loggias & entry canopies' },
];

export const WEISSENHOF_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Bloque lineal blanco de 72 m sobre la ladera (vista sur 3/4)',
    labelEn: '72 m white modernist slab on Stuttgart hill (South 3/4 view)',
    pos: [52, 14.5, 44],
    lookAt: [0, 6.8, 0],
    detailEs: 'Pieza coronadora de la exposición Die Wohnung (1927): volumen prismático horizontal de 72 m revocado en blanco con ventanas corridas ininterrumpidas mirando al valle de Stuttgart.',
    detailEn: 'Crowning slab of the 1927 Werkbund Exhibition: a crisp 72 m white stucco horizontal prism with continuous ribbon windows overlooking the Stuttgart valley.',
  },
  {
    id: 'north-entries',
    labelEs: 'Fachada norte (Am Weissenhof 14–20): 4 núcleos de escalera',
    labelEn: 'North street facade (Am Weissenhof 14–20): 4 stair cores',
    pos: [-36, 9.2, -36],
    lookAt: [-4, 6.5, -5.5],
    detailEs: 'Tipología Zweispänner: cuatro portales con marquesinas planas y rasgaduras verticales acristaladas señalan los núcleos fijos de escalera y húmedos.',
    detailEn: 'Zweispänner collective housing logic: four street canopies and full-height vertical stair windows mark the fixed vertical circulation and wet cores.',
  },
  {
    id: 'ribbon-detail',
    labelEs: 'Detalle tectónico: banda continua de ventanas y esqueleto',
    labelEn: 'Tectonic detail: horizontal ribbon glazing & steel frame',
    pos: [18.5, 6.8, 17.5],
    lookAt: [6.0, 6.8, 5.2],
    detailEs: 'El esqueleto metálico independiente libera el muro exterior de toda carga, permitiendo rasgar horizontalmente el vidrio de fachada a fachada sin machones pesados.',
    detailEn: 'The independent steel cage frees the facade from structural loads, allowing taut horizontal glass ribbons regulated strictly by the 4 m bay module.',
  },
  {
    id: 'flexible-flat',
    labelEs: 'Interior de vivienda flexible y sillas MR10 (1,70 m)',
    labelEn: 'Flexible open-plan apartment & MR10 cantilever chairs (1.70 m)',
    pos: [-14.0, 5.65, 1.8],
    lookAt: [-4.5, 5.45, -1.5],
    detailEs: 'Tabiques desmontables de contrachapado y piedra pómez permiten configurar 18 distribuciones distintas en 24 viviendas; aquí debutaron las sillas tubulares MR10 de Mies.',
    detailEn: 'Demountable plywood and pumice partitions yield 18 distinct floor layouts across 24 units—where Mies van der Rohe debuted his tubular steel MR10 chairs.',
  },
  {
    id: 'rooftop',
    labelEs: 'Terraza-jardín en azotea (+13,4 m) y pabellones de lavadero',
    labelEn: 'Communal rooftop terrace (+13.4 m) & laundry pavilions',
    pos: [28.0, 17.8, 16.5],
    lookAt: [-6.0, 14.0, 0],
    detailEs: 'La cubierta plana sustituye el tejado inclinado tradicional por una terraza colectiva con barandillas náuticas tubulares, solárium y lavaderos panorámicos.',
    detailEn: 'A flat communal roof deck replaces the traditional pitched attic with tubular ship-style railings, sun decks, and crisp white laundry pavilions.',
  },
  {
    id: 'terrace-eye',
    labelEs: 'Escala peatonal desde el jardín sur (1,70 m)',
    labelEn: 'Pedestrian scale from the terraced South lawn (1.70 m)',
    pos: [-22.0, 1.85, 22.0],
    lookAt: [2.0, 6.8, 0],
    detailEs: 'Desde la pradera ajardinada escalonada, el basamento de piedra y la nitidez horizontal del bloque instauran el canon del Estilo Internacional europeo.',
    detailEn: 'From the sloped Werkbund lawn below, the stone plinth and serene horizontal banding establish the blueprint of the European International Style.',
  },
  {
    id: 'plan-estate',
    labelEs: 'Planta cenital: bloque director y trazado de la Weissenhofsiedlung',
    labelEn: 'Aerial view: crowning block & Weissenhof hillside site',
    pos: [0, 68, 42],
    lookAt: [0, 4, 0],
    detailEs: 'Mies situó su gran bloque lineal en la cota alta de la colina como espina dorsal que ordena las viviendas unifamiliares de Le Corbusier, Gropius, Oud y Scharoun.',
    detailEn: 'Mies anchored his 72 m linear block along the ridge to unify the hillside ensemble of experimental houses by Le Corbusier, Gropius, Oud, and Scharoun.',
  },
];

export class WeissenhofMiesScene implements ArchvizSceneController {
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
  private flatLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 18, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#202b38');
    this.scene.fog = new THREE.FogExp2('#b6c5d2', 0.0018);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.16, 560);
    this.camera.position.set(52, 14.5, 44);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 6.8, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 190;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.65,
      envIntensity: 0.66,
    });
    this.env.sunLight.position.set(64, 52, 48);
    this.env.sunLight.shadow.camera.left = -56;
    this.env.sunLight.shadow.camera.right = 56;
    this.env.sunLight.shadow.camera.top = 42;
    this.env.sunLight.shadow.camera.bottom = -42;
    this.env.sunLight.shadow.camera.far = 220;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of WEISSENHOF_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res 1024px Procedural PBR Materials
    const whiteStuccoMat = pbrArchConcrete({ base: '#f0ece2', repeatX: 12, repeatY: 3, roughness: 0.72, tieHoles: false, seed: 1001 });
    const concreteDeckMat = pbrArchConcrete({ base: '#b5b0a6', repeatX: 14, repeatY: 3, roughness: 0.84, tieHoles: false, seed: 1002 });
    const steelFrameMat = pbrMiesSteel({ color: '#262a30', repeatX: 2, repeatY: 4, roughness: 0.38, metalness: 0.82, seed: 1003 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e6ea', metalness: 0.92, roughness: 0.16 });
    const stonePlinthMat = pbrRomanTravertine({ repeatX: 16, repeatY: 2, seed: 1004 });
    stonePlinthMat.color = new THREE.Color('#bab3a4');
    const plywoodPartMat = pbrWhiteOakPanel({ repeatX: 2, repeatY: 1, panelsX: 3, tint: '#bf986a', seed: 1005 });
    const asphaltMat = pbrChicagoAsphalt({ repeatX: 16, repeatY: 4, seed: 1006 });
    const lawnMat = pbrPrairieLawn({ repeatX: 18, repeatY: 18, seed: 1007 });
    const glassMat = pbrClearPlateGlass();
    this.glowMat = new THREE.MeshStandardMaterial({
      color: '#fff2d0',
      emissive: new THREE.Color('#ffd484'),
      emissiveIntensity: 1.2,
      roughness: 0.28,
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
    // LAYER 1: SITE — STUTTGART KILLESBERG HILLSIDE & WERKBUND MODERNIST CONTEXT
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'weissenhof-mies');
    if (satBase) site.add(satBase);

    // Terraced Stuttgart green lawn & Am Weissenhof street along North elevation (Z = -18 m)
    addBox(site, 210, 0.28, 210, 0, -0.16, 0, lawnMat, false, true);
    addBox(site, 200, 0.14, 10.5, 0, 0.04, -18.5, asphaltMat, false, true);
    addBox(site, 200, 0.18, 3.2, 0, 0.08, -11.8, stonePlinthMat, false, true);
    // Low landscaped garden terrace retaining wall on South valley slope (Z = +16.5 m)
    addBox(site, 86, 0.65, 0.55, 0, 0.30, 16.5, stonePlinthMat, true, true);
    addBox(site, 84, 0.12, 10.8, 0, 0.05, 11.2, stonePlinthMat, false, true);

    // Neighboring 1927 Weissenhofsiedlung White Modernist Villas (echoing Le Corbusier, Oud & Gropius down the hill!)
    const addWerkbundVilla = (vx: number, vz: number, vw: number, vh: number, vd: number) => {
      addBox(site, vw, vh, vd, vx, vh / 2, vz, whiteStuccoMat, true, true);
      addBox(site, vw * 0.78, 1.35, vd + 0.10, vx, vh * 0.62, vz, glassMat, false, false);
      addBox(site, vw + 0.2, 0.18, vd + 0.2, vx, vh + 0.08, vz, concreteDeckMat);
    };
    addWerkbundVilla(-52, 34, 15, 7.6, 9.5);  // Le Corbusier double-house homage
    addWerkbundVilla(44, 38, 18, 7.0, 9.0);   // J. J. P. Oud rowhouse homage
    addWerkbundVilla(-58, -36, 13, 6.8, 10.5); // Gropius/Scharoun ridge villa homage
    addWerkbundVilla(56, -34, 14, 7.2, 10.0);

    // Swabian hillside trees (leaving the sweeping 72 m South panorama crystal clear!)
    for (const [tx, tz, th, sd] of [
      [-48, -10, 11.5, 1051], [-46, 14, 10.8, 1052], [48, -8, 11.2, 1053], [50, 16, 10.6, 1054],
      [-24, -30, 12.0, 1055], [14, -32, 11.6, 1056], [36, -28, 11.0, 1057],
    ] as [number, number, number, number][]) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: SKELETON — PREFABRICATED 72 × 11.4 m STEEL CAGE & 4 STAIR CORES!
    // =========================================================================
    const skel = this.layerGroups.skeleton;
    const L = 72.0;    // Exact 72.0 m length (18 bays × 4.0 m)
    const W = 11.4;    // 11.4 m depth
    const BASE_Y = 0.85;
    const FL_H = 3.15; // 4 stories × 3.15 m = 12.6 m -> Roof deck at Y = 13.45 m!
    const FLOORS = 4;
    const ROOF_Y = BASE_Y + FLOORS * FL_H; // 13.45 m

    // Stone hillside base foundation plinth (72.4 × 11.8 m)
    addBox(skel, L + 0.4, BASE_Y, W + 0.4, 0, BASE_Y / 2, 0, stonePlinthMat, true, true);

    // Instanced Hot-Rolled Steel Column Grid (19 bays along X × 3 column lines along Z = 57 columns!)
    const colGeo = new THREE.BoxGeometry(0.22, FLOORS * FL_H, 0.22);
    const colPts: [number, number][] = [];
    for (let i = 0; i <= 18; i++) {
      const cx = -36 + i * 4.0;
      for (const cz of [-5.2, 0.0, 5.2]) colPts.push([cx, cz]);
    }
    const colInst = new THREE.InstancedMesh(colGeo, steelFrameMat, colPts.length);
    colInst.castShadow = true;
    const dm = new THREE.Object3D();
    colPts.forEach(([cx, cz], idx) => {
      dm.position.set(cx, BASE_Y + (FLOORS * FL_H) / 2, cz);
      dm.updateMatrix();
      colInst.setMatrixAt(idx, dm.matrix);
    });
    colInst.instanceMatrix.needsUpdate = true;
    skel.add(colInst);

    // Continuous Steel Longitudinal Floor Girders & Reinforced Concrete Floor Plates across all 4 levels + Roof!
    for (let f = 0; f <= FLOORS; f++) {
      const fy = BASE_Y + f * FL_H;
      addBox(skel, L, 0.22, W - 0.16, 0, fy, 0, concreteDeckMat, true, true);
      for (const gz of [-5.2, 0, 5.2]) {
        addBox(skel, L, 0.28, 0.20, 0, fy - 0.10, gz, steelFrameMat);
      }
    }

    // 4 Fixed Zweispänner Stairwell & Plumbing Cores (at X = -27, -9, +9, +27 m along North side!)
    const coreXs = [-27, -9, 9, 27];
    for (const cx of coreXs) {
      // Stairwell concrete shear walls enclosing flights + wet plumbing stack
      addBox(skel, 0.22, FLOORS * FL_H, 4.6, cx - 1.65, BASE_Y + (FLOORS * FL_H) / 2, -3.2, concreteDeckMat);
      addBox(skel, 0.22, FLOORS * FL_H, 4.6, cx + 1.65, BASE_Y + (FLOORS * FL_H) / 2, -3.2, concreteDeckMat);
      // Visible internal stair landings inside each core
      for (let f = 0; f < FLOORS; f++) {
        addBox(skel, 3.1, 0.16, 1.8, cx, BASE_Y + f * FL_H + 1.55, -4.4, concreteDeckMat);
      }
    }

    // =========================================================================
    // LAYER 3: ENVELOPE — WHITE STUCCO NON-LOAD-BEARING INFILL SKIN & PORTALS
    // =========================================================================
    const envGrp = this.layerGroups.envelope;
    const spandrelH = 1.32; // Smooth white plaster horizontal spandrel bands separating the 1.83 m ribbon windows!

    // South Panoramic Valley Facade (Z = +5.62 m) & North Street Facade (Z = -5.62 m):
    // Crisp horizontal white stucco spandrel ribbons across the full 72 m length!
    for (let f = 0; f < FLOORS; f++) {
      const fy = BASE_Y + f * FL_H;
      // Continuous horizontal South spandrel apron (recessed cleanly at ends for corner loggias)
      addBox(envGrp, L - 12.0, spandrelH, 0.22, 0, fy + spandrelH / 2, 5.62, whiteStuccoMat, true, true);
      // Continuous horizontal North street spandrel broken cleanly at the 4 vertical glass stair slots!
      const nSegs: [number, number][] = [[-36, -28.6], [-25.4, -10.6], [-7.4, 7.4], [10.6, 25.4], [28.6, 36]];
      for (const [x0, x1] of nSegs) {
        addBox(envGrp, x1 - x0, spandrelH, 0.22, (x0 + x1) / 2, fy + spandrelH / 2, -5.62, whiteStuccoMat, true, true);
      }
    }
    // Crisp continuous roof parapet wall wrapping the top of the 72 m slab (+13.45 to +14.55 m)
    addBox(envGrp, L + 0.1, 1.05, 0.24, 0, ROOF_Y + 0.52, 5.62, whiteStuccoMat, true, true);
    addBox(envGrp, L + 0.1, 1.05, 0.24, 0, ROOF_Y + 0.52, -5.62, whiteStuccoMat, true, true);
    addBox(envGrp, 0.24, 1.05, W, -36.0, ROOF_Y + 0.52, 0, whiteStuccoMat, true, true);
    addBox(envGrp, 0.24, 1.05, W, 36.0, ROOF_Y + 0.52, 0, whiteStuccoMat, true, true);

    // Solid white East & West end gable walls with crisp horizontal shadow band
    addBox(envGrp, 0.26, FLOORS * FL_H, W - 2.6, -35.95, BASE_Y + (FLOORS * FL_H) / 2, -1.3, whiteStuccoMat, true, true);
    addBox(envGrp, 0.26, FLOORS * FL_H, W - 2.6, 35.95, BASE_Y + (FLOORS * FL_H) / 2, -1.3, whiteStuccoMat, true, true);

    // =========================================================================
    // LAYER 4: WINDOWS — CONTINUOUS 72 m HORIZONTAL RIBBON WINDOWS & STAIR GLASS
    // =========================================================================
    const winGrp = this.layerGroups.windows;
    const winH = FL_H - spandrelH; // 1.83 m tall ribbon glass band!

    for (let f = 0; f < FLOORS; f++) {
      const wy = BASE_Y + f * FL_H + spandrelH + winH / 2;
      // Continuous panoramic South horizontal ribbon glass!
      addBox(winGrp, L - 12.0, winH, 0.06, 0, wy, 5.52, glassMat, false, false);
      // Horizontal aluminum window sill & head rails
      addBox(winGrp, L - 11.9, 0.08, 0.18, 0, BASE_Y + f * FL_H + spandrelH, 5.58, steelFrameMat);
      addBox(winGrp, L - 11.9, 0.08, 0.14, 0, BASE_Y + (f + 1) * FL_H - 0.04, 5.56, steelFrameMat);

      // North street horizontal ribbon glass segments between the 4 vertical stair slots
      const nSegs: [number, number][] = [[-36, -28.6], [-25.4, -10.6], [-7.4, 7.4], [10.6, 25.4], [28.6, 36]];
      for (const [x0, x1] of nSegs) {
        addBox(winGrp, x1 - x0, winH, 0.06, (x0 + x1) / 2, wy, -5.52, glassMat, false, false);
      }
    }

    // Crisp Modular Vertical Steel Window Mullions aligned every 2.0 m along BOTH 72 m facades (InstancedMesh!)
    const mGeo = new THREE.BoxGeometry(0.06, winH, 0.10);
    const mPts: [number, number, number][] = [];
    for (let f = 0; f < FLOORS; f++) {
      const wy = BASE_Y + f * FL_H + spandrelH + winH / 2;
      for (let x = -30; x <= 30; x += 2.0) mPts.push([x, wy, 5.56]);
      for (let x = -34; x <= 34; x += 2.0) {
        if (coreXs.some((cx) => Math.abs(x - cx) < 1.7)) continue;
        mPts.push([x, wy, -5.56]);
      }
    }
    const mInst = new THREE.InstancedMesh(mGeo, steelFrameMat, mPts.length);
    mPts.forEach(([mx, my, mz], idx) => {
      dm.position.set(mx, my, mz);
      dm.updateMatrix();
      mInst.setMatrixAt(idx, dm.matrix);
    });
    mInst.instanceMatrix.needsUpdate = true;
    winGrp.add(mInst);

    // 4 Full-Height Recessed Vertical Glazed Stairwell Slots on North Street Facade (signature Mies Weissenhof detail!)
    for (const cx of coreXs) {
      addBox(winGrp, 3.1, FLOORS * FL_H - 0.3, 0.06, cx, BASE_Y + (FLOORS * FL_H) / 2, -5.42, glassMat, false, false);
      addBox(winGrp, 0.07, FLOORS * FL_H, 0.12, cx - 1.55, BASE_Y + (FLOORS * FL_H) / 2, -5.46, steelFrameMat);
      addBox(winGrp, 0.07, FLOORS * FL_H, 0.12, cx + 1.55, BASE_Y + (FLOORS * FL_H) / 2, -5.46, steelFrameMat);
      addBox(winGrp, 0.06, FLOORS * FL_H, 0.10, cx, BASE_Y + (FLOORS * FL_H) / 2, -5.46, steelFrameMat);
      for (let y = BASE_Y + 1.6; y < ROOF_Y; y += 1.6) {
        addBox(winGrp, 3.15, 0.05, 0.10, cx, y, -5.46, steelFrameMat);
      }
    }

    // =========================================================================
    // LAYER 5: PARTITIONS — FLEXIBLE OPEN PLAN, 24 APARTMENTS & MR10 CHAIRS
    // =========================================================================
    const part = this.layerGroups.partitions;
    // Varying demountable plywood/plaster apartment partitions across the 4 stories (proving flexible open plan!)
    for (let f = 0; f < FLOORS; f++) {
      const fy = BASE_Y + f * FL_H;
      const offsetShift = (f % 2) * 1.4 - 0.7; // Every floor shows a different flexible room partition layout!
      for (const px of [-31, -18, -1.5, 16, 31]) {
        addBox(part, 0.14, FL_H - 0.24, 6.4, px + offsetShift, fy + FL_H / 2, 1.4, plywoodPartMat, true, true);
      }
      // Subtle interior warm residential lights illuminating apartments through the 72 m ribbon windows
      for (const lx of [-22, -6, 10, 24]) {
        addBox(part, 2.2, 0.06, 0.24, lx, fy + FL_H - 0.18, 2.0, this.glowMat, false, false);
      }
    }

    // Showpiece Furnished Flexible Apartment (2nd Floor, X ∈ [-17, -4]) with Mies’s 1927 MR10 Tubular Steel Chairs!
    const demoY = BASE_Y + 1 * FL_H + 0.12;
    addBox(part, 2.2, 0.06, 1.05, -9.2, demoY + 0.76, 1.2, plywoodPartMat);
    for (const [lx, lz] of [[-10.2, 0.75], [-8.2, 0.75], [-10.2, 1.65], [-8.2, 1.65]]) {
      addBox(part, 0.04, 0.72, 0.04, lx, demoY + 0.38, lz, chromeMat);
    }
    // 4 Iconic MR10 Tubular Chrome Cantilever Chairs (debuted right here in Stuttgart 1927!)
    for (const [cx, cz] of [[-9.7, 0.25], [-8.7, 0.25], [-9.7, 2.15], [-8.7, 2.15]]) {
      addBox(part, 0.48, 0.04, 0.46, cx, demoY + 0.46, cz, steelFrameMat);
      addBox(part, 0.04, 0.46, 0.46, cx - 0.22, demoY + 0.24, cz, chromeMat);
      addBox(part, 0.04, 0.46, 0.46, cx + 0.22, demoY + 0.24, cz, chromeMat);
      addBox(part, 0.46, 0.40, 0.04, cx, demoY + 0.66, cz + (cz > 1.2 ? 0.22 : -0.22), steelFrameMat);
    }
    const demoLight = new THREE.PointLight('#ffe0a4', 6.5, 18, 1.8);
    demoLight.position.set(-9.5, demoY + 2.3, 1.2);
    part.add(demoLight);
    this.flatLights.push(demoLight);

    // =========================================================================
    // LAYER 6: ROOFTOP — COMMUNAL TERRACE, LAUNDRY PAVILIONS & SHIP RAILINGS
    // =========================================================================
    const roof = this.layerGroups.rooftop;
    // Two Asymmetric White Modernist Rooftop Utility/Laundry & Stair Penthouse Pavilions (+13.45 to +16.45 m)
    addBox(roof, 14.5, 2.95, 5.4, -18.5, ROOF_Y + 1.5, -2.4, whiteStuccoMat, true, true);
    addBox(roof, 14.5, 2.95, 5.4, 18.5, ROOF_Y + 1.5, -2.4, whiteStuccoMat, true, true);
    // Horizontal strip windows on rooftop laundry pavilions
    addBox(roof, 11.2, 1.05, 0.06, -18.5, ROOF_Y + 1.85, 0.34, glassMat, false, false);
    addBox(roof, 11.2, 1.05, 0.06, 18.5, ROOF_Y + 1.85, 0.34, glassMat, false, false);
    // Open steel-tube rooftop drying pergola connecting the two pavilions
    for (let px = -10; px <= 10; px += 4.0) {
      addBox(roof, 0.09, 2.65, 0.09, px, ROOF_Y + 1.32, -4.6, steelFrameMat);
      addBox(roof, 0.09, 0.09, 4.4, px, ROOF_Y + 2.62, -2.4, steelFrameMat);
    }
    addBox(roof, 20.5, 0.09, 0.09, 0, ROOF_Y + 2.62, -4.6, steelFrameMat);
    addBox(roof, 20.5, 0.09, 0.09, 0, ROOF_Y + 2.62, -0.2, steelFrameMat);
    // Nautical tubular chrome safety railing crowning the parapet edge
    addBox(roof, L - 0.4, 0.05, 0.05, 0, ROOF_Y + 1.25, 5.62, chromeMat);
    addBox(roof, L - 0.4, 0.05, 0.05, 0, ROOF_Y + 1.25, -5.62, chromeMat);

    // =========================================================================
    // LAYER 7: BALCONIES — RECESSED SOUTH CORNER LOGGIAS & ENTRY CANOPIES
    // =========================================================================
    const balc = this.layerGroups.balconies;
    // Recessed open-air corner loggia balconies at East & West ends of South elevation (X ∈ [-35.8, -30] & [+30, +35.8])
    for (const side of [-1, 1]) {
      const lx = side * 32.9;
      for (let f = 0; f < FLOORS; f++) {
        const fy = BASE_Y + f * FL_H;
        // Solid white balcony parapet + slim chrome top rail framing the recessed loggia
        addBox(balc, 5.8, 1.05, 0.16, lx, fy + 0.56, 5.62, whiteStuccoMat);
        addBox(balc, 5.8, 0.04, 0.04, lx, fy + 1.15, 5.62, chromeMat);
        // Recessed glazed balcony door wall tucked 2.4 m inside the open loggia!
        addBox(balc, 5.6, FL_H - 0.2, 0.06, lx, fy + FL_H / 2, 3.2, glassMat, false, false);
      }
    }
    // 4 Sleek Cantilevered Street Entrance Canopies & Granite Steps along Am Weissenhof (North street front!)
    for (const cx of coreXs) {
      addBox(balc, 4.2, 0.18, 1.85, cx, BASE_Y + 2.85, -6.5, whiteStuccoMat, true, true);
      addBox(balc, 3.4, 0.42, 1.4, cx, 0.22, -6.4, stonePlinthMat, true, true);
      addBox(balc, 3.4, 0.42, 0.9, cx, 0.64, -6.1, stonePlinthMat, true, true);
    }

    // Separate housing slab from 210 m Stuttgart hillside so SectionBox wraps ONLY the 72 m Weissenhof block!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'weissenhof-mies-block';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on the South terraced garden lawn
    this.scaleFigure = createHumanScaleFigure(-8.5, 0.12, 12.5);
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

  /** Tectonic Exploded View: steel skeleton → movable interior partitions → white stucco skin → 72 m ribbon glass → balconies → roof terrace! */
  setExploded(v: number) {
    this.layerGroups.skeleton.position.set(0, 0, 0);
    this.layerGroups.partitions.position.set(0, v * 1.6, 0);
    this.layerGroups.envelope.position.set(0, v * 3.8, -v * 2.4);
    this.layerGroups.windows.position.set(0, v * 2.2, v * 4.8);
    this.layerGroups.balconies.position.set(v * 3.2, v * 2.8, v * 2.2);
    this.layerGroups.rooftop.position.set(0, v * 8.4, 0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(-22.0, 1.85, 19.0);
      this.controls.target.set(2.0, 6.2, 0);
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
      target: new THREE.Vector3(...(target ?? [0, 6.8, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowMat.emissiveIntensity = 1.2 + dusk * 2.2;
    for (const pl of this.flatLights) {
      pl.intensity = 6.0 + dusk * 14.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(52, 14.5, 44),
      target: new THREE.Vector3(0, 6.8, 0),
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
          .addScaledVector(dir, fwd * 6.2 * dt)
          .addScaledVector(right, strafe * 6.2 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.85;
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

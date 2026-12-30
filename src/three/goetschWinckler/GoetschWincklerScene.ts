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
  pbrChicagoBuffBrick,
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
 * Goetsch-Winckler House (Usonian In-Line Prototype)
 * Architect: Frank Lloyd Wright · 1939–1940 · 2410 Hulett Rd, Okemos, Michigan (42.7115° N, -84.4265° W)
 *
 * Authentic Usonian Organic Architecture Reconstruction:
 * - Linear "in-line" Usonian plan (~24.4 m × 7.8 m) anchored to a wooded Michigan ravine site.
 * - Pigmented "Cherokee Red" radiant-heated concrete gravity slab scored on a strict 4 × 4 ft (1.22 m)
 *   Usonian unit grid extending seamlessly onto the outdoor garden lanai & carport apron.
 * - Central Midwestern red-brown common brick mass housing the monumental sunken hearth, chimney stack
 *   (4.55 m) & raised-ceiling "workspace" (kitchen), plus solid brick carport shelter wall.
 * - Horizontal Usonian sandwich walls of reddish-brown board-and-batten cypress with deep recessed horizontal
 *   shadow reveals emphasizing low horizontal harmony with the Midwestern landscape.
 * - Two-tier stepped flat cantilevered roof: lower 2.68 m plane shooting out 6.2 m as an unsupported
 *   carport canopy; higher 3.55 m living-studio roof liberating a continuous band of clerestory windows.
 * - Full-height mitered glass doors opening the Living/Art Studio onto the wooded ravine, plus built-in
 *   cypress banquette, cantilevered dining table & warm Usonian plywood ceiling module.
 */

export const GOETSCH_WINCKLER_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Claro boscoso de Okemos (Míchigan) y grava', en: '01 · Wooded Okemos ravine clearing & gravel drive' },
  { key: 'slab', es: '02 · Losa radiante «Cherokee Red» (retícula 1,22 m)', en: '02 · Radiant «Cherokee Red» concrete mat (4 ft grid)' },
  { key: 'brick', es: '03 · Núcleo de ladrillo visto: chimenea y «workspace»', en: '03 · Common-brick core: hearth chimney & workspace' },
  { key: 'cypress', es: '04 · Muros sandwich de ciprés (tablas y listones)', en: '04 · Horizontal board-and-batten cypress wood walls' },
  { key: 'roof', es: '05 · Cubierta plana escalonada y gran «carport» volado', en: '05 · Stepped flat roof planes & cantilevered carport' },
  { key: 'glazing', es: '06 · Banda continua de lucernarios y puertas de vidrio', en: '06 · Continuous clerestory ribbon & garden glass doors' },
  { key: 'interior', es: '07 · Salón-estudio de arte, mobiliario integrado y hogar', en: '07 · Living/art studio, built-in furniture & hearth' },
];

export const GOETSCH_WINCKLER_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Voladizo del carport y fachada de acceso (vista 3/4)',
    labelEn: 'Cantilevered carport & entrance approach (3/4 view)',
    pos: [16.5, 3.6, 17.8],
    lookAt: [1.5, 2.1, -0.5],
    detailEs: 'Considerada por Wright su «pequeña casa favorita»: la cubierta plana del carport vuela más de 6 m sin pilar de esquina, comprimiendo el acceso antes de abrirse al salón-estudio.',
    detailEn: 'Called by Wright his “favorite small house”: the flat carport roof cantilevers over 6 m without a corner post, compressing arrival before expanding into the studio.',
  },
  {
    id: 'garden-glass',
    labelEs: 'Frente sur acristalado y terraza-lanai hacia el bosque',
    labelEn: 'South floor-to-ceiling garden glazing & wooded lanai',
    pos: [-13.5, 2.8, -14.8],
    lookAt: [-1.5, 2.1, 0],
    detailEs: 'Puertas francesas de suelo a techo y la losa radiante rojo Cherokee que se prolonga hacia la pradera disuelven por completo la caja muraria tradicional.',
    detailEn: 'Floor-to-ceiling French doors and the Cherokee-red concrete slab extending straight into the garden dissolve the traditional enclosed box.',
  },
  {
    id: 'living-studio',
    labelEs: 'Interior: salón-estudio, hogar de ladrillo y mesa volada (1,70 m)',
    labelEn: 'Interior: living/art studio, brick hearth & cantilevered table (1.70 m)',
    pos: [-5.4, 1.72, -2.4],
    lookAt: [1.2, 1.45, 0.2],
    detailEs: 'Espacio principal concebido como vivienda y taller de arte para dos profesoras universitarias: chimenea de ladrillo, mesa comedor volada, sofás integrados y techo de contrachapado.',
    detailEn: 'Dual living room and art studio for two MSU art professors: monumental red-brick hearth, cantilevered plywood dining table, built-in cypress seating, and radiant floor.',
  },
  {
    id: 'clerestory',
    labelEs: 'Escalón de cubiertas y banda continua de lucernarios',
    labelEn: 'Stepped roof planes & continuous clerestory ribbon',
    pos: [2.2, 4.4, 11.2],
    lookAt: [-2.5, 3.0, -0.5],
    detailEs: 'El desfase de 87 cm entre la cubierta baja de dormitorios/carport y la alta del salón-estudio introduce una franja continua de luz rasante sobre el techo de madera.',
    detailEn: 'An 87 cm vertical step between the low carport/bedroom roof and the high living-studio roof unlocks a continuous clerestory band washing the ceiling in daylight.',
  },
  {
    id: 'carport-detail',
    labelEs: 'Detalle constructivo: ladrillo, ciprés horizontal y voladizo',
    labelEn: 'Tectonic detail: brick pier, board-and-batten cypress & eave',
    pos: [9.5, 2.0, 7.6],
    lookAt: [3.2, 2.0, 1.0],
    detailEs: 'Los muros sandwich prefabricados de tablas horizontales de ciprés con listones rehundidos acentúan la horizontalidad orgánica y reducen el coste de obra.',
    detailEn: 'Prefabricated horizontal board-and-batten cypress sandwich walls with recessed shadow joints accentuate organic horizontality while slashing construction cost.',
  },
  {
    id: 'bedroom-wing',
    labelEs: 'Ala lineal de dormitorios y fachada norte protegida',
    labelEn: 'Linear bedroom wing & sheltered north elevation',
    pos: [-18.5, 3.2, 9.5],
    lookAt: [-6.0, 2.0, 0.5],
    detailEs: 'Planta lineal «in-line»: dos dormitorios compactos con armarios integrados y baño compartido se alinean al oeste protegidos por muros ciegos de ciprés y lucernarios altos.',
    detailEn: 'Pure Usonian “in-line” plan: two compact bedrooms and shared bath align to the west behind sheltering cypress walls topped by privacy clerestory glass.',
  },
  {
    id: 'plan-usonian',
    labelEs: 'Planta cenital: esquema lineal «in-line» y losa modulada',
    labelEn: 'Aerial view: linear «in-line» Usonian scheme & 4 ft grid',
    pos: [0, 32, 18],
    lookAt: [-1.0, 1.5, 0],
    detailEs: 'Lectura clara del eje único este-oeste: carport en voladizo → núcleo de ladrillo y workspace → salón-estudio con terraza → ala lineal de dormitorios.',
    detailEn: 'Clear reading of the unified east-west axis: cantilevered carport → brick hearth & workspace core → glass living-studio → linear bedroom wing.',
  },
];

/** Authentic Frank Lloyd Wright Pigmented Cherokee Red Scored 4×4 ft Concrete Slab PBR */
function createCherokeeSlabPbr(): THREE.MeshStandardMaterial {
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const h = document.createElement('canvas'); h.width = S; h.height = S;
  const hCtx = h.getContext('2d')!;

  ctx.fillStyle = '#7e3c30';
  ctx.fillRect(0, 0, S, S);
  hCtx.fillStyle = '#d4d4d4';
  hCtx.fillRect(0, 0, S, S);

  let seed = 9103;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  // Warm hand-troweled mineral variation
  for (let i = 0; i < 160; i++) {
    const x = rnd() * S, y = rnd() * S, r = 24 + rnd() * 90;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rnd() > 0.5 ? 'rgba(155,82,66,0.14)' : 'rgba(72,28,22,0.14)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  // Crisp 4×4 ft (1.22 m) Usonian recessed unit module score lines (4×4 grid per tile!)
  const step = S / 4;
  ctx.strokeStyle = 'rgba(46,20,16,0.72)';
  ctx.lineWidth = 4;
  hCtx.strokeStyle = '#383838';
  hCtx.lineWidth = 5;
  for (let i = 0; i <= 4; i++) {
    const p = i * step;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(S, p); ctx.stroke();
    hCtx.beginPath(); hCtx.moveTo(p, 0); hCtx.lineTo(p, S); hCtx.stroke();
    hCtx.beginPath(); hCtx.moveTo(0, p); hCtx.lineTo(S, p); hCtx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 2.5);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bump = new THREE.CanvasTexture(h);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(6, 2.5);

  return new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.03,
    roughness: 0.44,
    metalness: 0.06,
  });
}

/** Authentic Frank Lloyd Wright Horizontal Board-and-Batten Cypress Wood PBR (deep horizontal shadow bands!) */
function createUsonianCypressPbr(repeatX = 3, repeatY = 1): THREE.MeshStandardMaterial {
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const h = document.createElement('canvas'); h.width = S; h.height = S;
  const hCtx = h.getContext('2d')!;

  ctx.fillStyle = '#6c4936';
  ctx.fillRect(0, 0, S, S);
  hCtx.fillStyle = '#d0d0d0';
  hCtx.fillRect(0, 0, S, S);

  let seed = 9204;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  // 8 horizontal Usonian wide cypress boards separated by recessed narrow horizontal shadow battens!
  const boards = 8;
  const bh = S / boards;
  for (let b = 0; b < boards; b++) {
    const y0 = b * bh;
    const tone = (rnd() - 0.5) * 18;
    ctx.fillStyle = `rgb(${Math.round(112 + tone)},${Math.round(74 + tone * 0.7)},${Math.round(52 + tone * 0.5)})`;
    ctx.fillRect(0, y0, S, bh - 16);
    // Fine horizontal cypress wood grain lines
    for (let gy = 2; gy < bh - 18; gy += 3) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(210,165,125,0.06)' : 'rgba(38,20,12,0.09)';
      ctx.fillRect(0, y0 + gy, S, 2);
    }
    // Deep horizontal recessed batten shadow reveal (Wright's horizontal banding signature!)
    ctx.fillStyle = '#382218';
    ctx.fillRect(0, y0 + bh - 16, S, 16);
    hCtx.fillStyle = '#303030';
    hCtx.fillRect(0, y0 + bh - 16, S, 16);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bump = new THREE.CanvasTexture(h);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(repeatX, repeatY);

  return new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.08,
    roughness: 0.70,
    metalness: 0.03,
  });
}

export class GoetschWincklerScene implements ArchvizSceneController {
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
  private warmLights: THREE.PointLight[] = [];
  private hearthGlowMat!: THREE.MeshStandardMaterial;
  private lampGlowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 6, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#202b36');
    this.scene.fog = new THREE.FogExp2('#b5c4cd', 0.0024);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.12, 420);
    this.camera.position.set(16.5, 3.6, 17.8);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(1.5, 2.1, -0.5);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 115;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.6,
      envIntensity: 0.65,
    });
    this.env.sunLight.position.set(34, 32, 26);
    this.env.sunLight.shadow.camera.left = -26;
    this.env.sunLight.shadow.camera.right = 26;
    this.env.sunLight.shadow.camera.top = 24;
    this.env.sunLight.shadow.camera.bottom = -24;
    this.env.sunLight.shadow.camera.far = 140;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of GOETSCH_WINCKLER_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res 1024px Procedural PBR Materials (Authentic Usonian Palette!)
    const cherokeeSlabMat = createCherokeeSlabPbr();
    const cypressMat = createUsonianCypressPbr(3, 1);
    const cypressTrimMat = createUsonianCypressPbr(1, 1);
    const plywoodCeilMat = pbrWhiteOakPanel({ repeatX: 6, repeatY: 3, panelsX: 6, tint: '#c59d6c', seed: 910 });
    const redBrickMat = pbrChicagoBuffBrick({ repeatX: 3, repeatY: 2, seed: 911 });
    redBrickMat.color = new THREE.Color('#9e5742');
    const roofTarMat = pbrMiesSteel({ color: '#383633', repeatX: 6, repeatY: 3, roughness: 0.88, metalness: 0.06, seed: 912 });
    const gravelMat = pbrRomanTravertine({ repeatX: 14, repeatY: 14, seed: 913 });
    gravelMat.color = new THREE.Color('#b6aba0');
    gravelMat.roughness = 0.92;
    const lawnMat = pbrPrairieLawn({ repeatX: 14, repeatY: 14, seed: 914 });
    const glassMat = pbrClearPlateGlass();
    const fabricMat = new THREE.MeshStandardMaterial({ color: '#9c7853', roughness: 0.86 });
    this.hearthGlowMat = new THREE.MeshStandardMaterial({
      color: '#ff9442',
      emissive: new THREE.Color('#ff6b1a'),
      emissiveIntensity: 2.2,
      roughness: 0.35,
    });
    this.lampGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffefd0',
      emissive: new THREE.Color('#ffd07a'),
      emissiveIntensity: 1.4,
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

    // =========================================================================
    // LAYER 1: SITE — WOODED OKEMOS MICHIGAN RAVINE CLEARING & GRAVEL DRIVE
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'casa-winkler-goetsch');
    if (satBase) site.add(satBase);

    // Wooded Midwestern grassy meadow & gravel drive curving cleanly into the East carport!
    addBox(site, 140, 0.22, 140, 0, -0.14, 0, lawnMat, false, true);
    addBox(site, 16.5, 0.08, 34.0, 9.5, 0.0, 12.0, gravelMat, false, true);
    // Low brick garden retaining border along the approach drive (exact detail from photo!)
    addBox(site, 6.2, 0.55, 0.32, -2.5, 0.24, 5.6, redBrickMat, true, true);

    // Lush Michigan Oak / Maple Ravine Woodland encircling the site (keeping approach & South lawn crisp!)
    const woods: [number, number, number, number][] = [
      [-18, -14, 13.0, 961], [-8, -22, 14.0, 962], [6, -20, 13.2, 963], [18, -16, 12.8, 964],
      [-24, 0, 13.5, 965], [-20, 14, 12.6, 966], [-6, 18, 12.4, 967],
      [22, -4, 13.0, 968], [24, 12, 12.2, 969],
    ];
    for (const [tx, tz, th, sd] of woods) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: SLAB — CHEROKEE RED RADIANT CONCRETE MAT (4×4 ft MODULE!)
    // =========================================================================
    const slab = this.layerGroups.slab;
    // Main continuous in-line mat slab (X ∈ [-12.2, +11.6], Z ∈ [-4.2, +3.6]) + South garden lanai apron!
    addBox(slab, 23.8, 0.24, 7.8, -0.3, 0.12, -0.3, cherokeeSlabMat, true, true);
    // Sunlit South outdoor lanai terrace extending seamlessly from the Living/Art Studio!
    addBox(slab, 11.4, 0.20, 3.8, -4.6, 0.10, -5.8, cherokeeSlabMat, true, true);
    // Concrete carport apron flush with the gravel driveway on the East end (X ∈ [+5.2, +11.8])
    addBox(slab, 6.8, 0.18, 7.6, 8.6, 0.09, -0.2, gravelMat, false, true);

    // =========================================================================
    // LAYER 3: BRICK — CENTRAL HEARTH CHIMNEY, WORKSPACE CORE & CARPORT PIER
    // =========================================================================
    const brick = this.layerGroups.brick;
    // 1) Monumental Central Red-Brick Hearth & Chimney Stack (X ∈ [+1.2, +3.8], Z ∈ [-1.2, +1.8], rising to Y = 4.55 m!)
    addBox(brick, 2.6, 4.45, 2.9, 2.5, 2.38, 0.35, redBrickMat, true, true);
    // Recessed dark firebox niche facing West straight into the Living/Art Studio!
    addBox(brick, 0.45, 1.15, 1.55, 1.18, 0.92, 0.2, roofTarMat);
    addBox(brick, 0.28, 0.28, 1.15, 1.24, 0.56, 0.2, this.hearthGlowMat, false, false);
    // Raised brick hearth ledge extending into the studio
    addBox(brick, 0.65, 0.22, 2.2, 0.95, 0.34, 0.2, redBrickMat);

    // 2) Solid Red-Brick Carport Windbreak & Storage Utility Pier (East side of entry, X ∈ [+4.2, +7.6], Z ∈ [-0.8, +2.8]!)
    addBox(brick, 3.4, 2.48, 3.4, 5.9, 1.44, 1.0, redBrickMat, true, true);
    // Low brick planter foundation wall under the North cypress bedroom wall (matching photo!)
    addBox(brick, 7.2, 0.62, 0.42, -5.8, 0.48, 3.42, redBrickMat, true, true);

    // =========================================================================
    // LAYER 4: CYPRESS — HORIZONTAL BOARD-AND-BATTEN USONIAN WOOD WALLS
    // =========================================================================
    const cypress = this.layerGroups.cypress;
    // North street-facing privacy walls (stopped at Y = 2.08 m so continuous clerestory windows wrap cleanly above!)
    addBox(cypress, 11.4, 1.88, 0.26, -6.2, 1.18, 3.35, cypressMat, true, true);
    // Sculptural freestanding cypress privacy screen flanking the entrance walk (exact detail from photo!)
    addBox(cypress, 1.45, 2.15, 0.26, 0.45, 1.22, 4.45, cypressMat, true, true);
    // West Bedroom Wing End Wall (X = -11.9 m) & South Bedroom Wing Partial Screen Wall!
    addBox(cypress, 0.26, 2.45, 7.2, -11.9, 1.44, -0.2, cypressMat, true, true);
    addBox(cypress, 4.8, 1.88, 0.26, -9.5, 1.18, -3.75, cypressMat, true, true);
    // Far East Carport End Garden Screen Wall extending low into the woods (matching photo right edge!)
    addBox(cypress, 0.26, 2.35, 5.4, 12.6, 1.38, -2.6, cypressMat, true, true);
    // Interior Workspace / Bedroom Wing Cypress Partition Wall & Built-in Hallway Shelving
    addBox(cypress, 0.22, 2.45, 5.2, -6.6, 1.44, 0.6, cypressMat, true, true);
    addBox(cypress, 5.2, 2.45, 0.22, -9.2, 1.44, 0.4, cypressMat, true, true);

    // =========================================================================
    // LAYER 5: ROOF — TWO-TIER STEPPED FLAT CANTILEVERED ROOF & CARPORT
    // =========================================================================
    const roof = this.layerGroups.roof;
    const LOW_Y = 2.68;  // Carport + Entrance Gallery + West Bedroom Wing roof soffit!
    const HIGH_Y = 3.55; // Soaring Living/Art Studio + Workspace roof soffit (87 cm clerestory step!)

    // 1) LOWER STEPPED CANTILEVERED ROOF PLANE:
    //    - Dramatic 6.2 m Unsupported Cantilevered Carport Canopy on the East (X ∈ [+3.5, +13.6], Z ∈ [-3.2, +5.4])!
    addBox(roof, 10.4, 0.26, 8.8, 8.5, LOW_Y + 0.14, 1.1, plywoodCeilMat, true, true);
    addBox(roof, 10.6, 0.24, 9.0, 8.5, LOW_Y + 0.24, 1.1, cypressTrimMat, true, true); // crisp Wright 3-step fascia!
    addBox(roof, 10.2, 0.08, 8.6, 8.5, LOW_Y + 0.36, 1.1, roofTarMat, false, true);

    //    - West Bedroom Wing Flat Cantilevered Roof (X ∈ [-13.6, -5.8], Z ∈ [-5.2, +5.0])!
    addBox(roof, 8.0, 0.26, 10.2, -9.7, LOW_Y + 0.14, -0.1, plywoodCeilMat, true, true);
    addBox(roof, 8.2, 0.24, 10.4, -9.7, LOW_Y + 0.24, -0.1, cypressTrimMat, true, true);
    addBox(roof, 7.8, 0.08, 10.0, -9.7, LOW_Y + 0.36, -0.1, roofTarMat, false, true);

    // 2) HIGHER LIVING/ART-STUDIO & WORKSPACE FLAT ROOF PLANE (Y = 3.55 m, floating over the clerestory band!)
    //    X ∈ [-7.2, +5.4] (12.6 m sweeping span with generous 1.8 m South & North overhangs!)
    addBox(roof, 12.8, 0.28, 10.8, -0.9, HIGH_Y + 0.14, -0.4, plywoodCeilMat, true, true);
    addBox(roof, 13.0, 0.26, 11.0, -0.9, HIGH_Y + 0.24, -0.4, cypressTrimMat, true, true);
    addBox(roof, 12.6, 0.08, 10.6, -0.9, HIGH_Y + 0.38, -0.4, roofTarMat, false, true);

    // =========================================================================
    // LAYER 6: GLAZING — CONTINUOUS CLERESTORY RIBBONS & SOUTH GLASS DOORS
    // =========================================================================
    const glaz = this.layerGroups.glazing;

    // 1) Continuous Upper Clerestory Ribbon Windows wrapping beneath the High Living-Studio Roof (Y = 2.68 to 3.55 m!)
    //    North Clerestory (Z = +3.35 m) & South Clerestory (Z = -3.75 m) & West Clerestory (X = -6.5 m)
    addBox(glaz, 10.4, 0.85, 0.05, -1.2, 3.10, 3.35, glassMat, false, false);
    addBox(glaz, 10.4, 0.85, 0.05, -1.2, 3.10, -3.75, glassMat, false, false);
    addBox(glaz, 0.05, 0.85, 7.1, -6.5, 3.10, -0.2, glassMat, false, false);
    // Rhythmic Usonian Cypress Clerestory Mullions every 0.92 m!
    for (let cx = -6.2; cx <= 3.8; cx += 0.92) {
      addBox(glaz, 0.06, 0.88, 0.10, cx, 3.10, 3.35, cypressTrimMat);
      addBox(glaz, 0.06, 0.88, 0.10, cx, 3.10, -3.75, cypressTrimMat);
    }
    // Lower North Bedroom-Wing Privacy Clerestory Strip (Y = 2.10 to 2.68 m — matching photo left side!)
    addBox(glaz, 10.8, 0.58, 0.05, -6.2, 2.39, 3.35, glassMat, false, false);
    for (let cx = -11.4; cx <= -1.2; cx += 0.85) {
      addBox(glaz, 0.05, 0.60, 0.09, cx, 2.39, 3.35, cypressTrimMat);
    }

    // 2) Full-Height South Floor-to-Ceiling French Glass Doors opening the Living/Art Studio onto the wooded lanai!
    //    X ∈ [-6.6, +3.6], Z = -3.75 m, Y = 0.24 to 2.75 m!
    addBox(glaz, 10.2, 2.52, 0.05, -1.5, 1.48, -3.75, glassMat, false, false);
    for (let dx = -6.6; dx <= 3.6; dx += 1.275) {
      addBox(glaz, 0.08, 2.56, 0.12, dx, 1.48, -3.75, cypressTrimMat);
    }
    // Horizontal French door transoms
    addBox(glaz, 10.3, 0.07, 0.12, -1.5, 2.68, -3.75, cypressTrimMat);
    addBox(glaz, 10.3, 0.05, 0.10, -1.5, 1.98, -3.75, cypressTrimMat);

    // =========================================================================
    // LAYER 7: INTERIOR — LIVING/ART STUDIO, BUILT-IN BANQUETTE & DINING TABLE
    // =========================================================================
    const interior = this.layerGroups.interior;

    // 1) Wright’s Iconic Cantilevered Built-In Dining Table projecting straight from the Brick Hearth Pier!
    addBox(interior, 2.45, 0.08, 1.05, 0.15, 0.96, -1.85, plywoodCeilMat, true, true);
    addBox(interior, 0.14, 0.72, 0.82, 0.85, 0.60, -1.85, cypressTrimMat);
    // 4 Origami-inspired Usonian Plywood Dining Chairs
    for (const [cx, cz] of [[-0.5, -1.15], [0.5, -1.15], [-0.5, -2.55], [0.5, -2.55]]) {
      addBox(interior, 0.44, 0.44, 0.44, cx, 0.46, cz, cypressTrimMat);
      addBox(interior, 0.44, 0.86, 0.06, cx, 0.68, cz + (cz < -1.8 ? -0.2 : 0.2), cypressTrimMat);
    }

    // 2) Built-In L-Shaped Cypress Living Room Banquette & Low Usonian Coffee Table facing the Brick Hearth!
    addBox(interior, 3.8, 0.42, 0.92, -3.4, 0.45, 2.45, cypressTrimMat, true, true);
    addBox(interior, 3.7, 0.16, 0.84, -3.4, 0.74, 2.45, fabricMat);
    addBox(interior, 3.7, 0.46, 0.14, -3.4, 0.96, 2.84, fabricMat);
    addBox(interior, 1.8, 0.36, 0.95, -3.2, 0.42, 0.65, plywoodCeilMat, true, true);

    // 3) Professors’ Art Studio Worktable & Wooden Easel positioned in the sunlit South-West corner!
    addBox(interior, 2.2, 0.07, 1.0, -5.0, 0.98, -2.3, plywoodCeilMat);
    for (const [lx, lz] of [[-5.95, -1.85], [-4.05, -1.85], [-5.95, -2.75], [-4.05, -2.75]]) {
      addBox(interior, 0.06, 0.72, 0.06, lx, 0.60, lz, cypressTrimMat);
    }

    // 4) Warm Usonian Recessed Plywood Light Deck & Cozy Fireplace Glow
    addBox(interior, 5.2, 0.06, 0.52, -2.2, HIGH_Y - 0.06, 0.4, this.lampGlowMat, false, false);
    const hearthLight = new THREE.PointLight('#ff9a4c', 6.5, 14, 1.85);
    hearthLight.position.set(0.4, 1.2, 0.2);
    interior.add(hearthLight);
    const studioLight = new THREE.PointLight('#ffe0a2', 6.0, 18, 1.8);
    studioLight.position.set(-3.2, 2.7, -0.4);
    interior.add(studioLight);
    this.warmLights.push(hearthLight, studioLight);

    // Separate Usonian house from the 140 m woodland clearing so SectionBox wraps ONLY the house!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'goetsch-winckler-house';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing under the cantilevered carport beside the brick entrance
    this.scaleFigure = createHumanScaleFigure(6.2, 0.20, 4.4);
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

  /** Usonian Tectonic Exploded View: Cherokee Red slab → brick core → cypress sandwich walls → interior → glazing → stepped flat roofs! */
  setExploded(v: number) {
    this.layerGroups.slab.position.y = 0;
    this.layerGroups.brick.position.y = v * 0.8;
    this.layerGroups.interior.position.y = v * 1.4;
    this.layerGroups.cypress.position.y = v * 2.6;
    this.layerGroups.glazing.position.set(0, v * 3.8, -v * 1.6);
    this.layerGroups.roof.position.y = v * 6.2;
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      // Begin walk inside the sunlit Living/Art Studio facing Wright's red-brick hearth!
      this.camera.position.set(-5.4, 1.72, -2.4);
      this.controls.target.set(1.2, 1.45, 0.2);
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
      target: new THREE.Vector3(...(target ?? [1.5, 2.1, -0.5])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.hearthGlowMat.emissiveIntensity = 2.0 + dusk * 2.4;
    this.lampGlowMat.emissiveIntensity = 1.3 + dusk * 2.0;
    for (const pl of this.warmLights) {
      pl.intensity = 6.0 + dusk * 14.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(16.5, 3.6, 17.8),
      target: new THREE.Vector3(1.5, 2.1, -0.5),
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
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.05) this.camGoal = null;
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
          .addScaledVector(dir, fwd * 4.8 * dt)
          .addScaledVector(right, strafe * 4.8 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.72;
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

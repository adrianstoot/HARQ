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
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * 860–880 Lake Shore Drive Apartments (Chicago, 1948–1951)
 * Architect: Ludwig Mies van der Rohe · Site: Chicago Lakefront (41.8989° N, -87.6186° W)
 *
 * Authentic "Skin and Bones" High-Rise Prototype Reconstruction:
 * - Twin identical 26-story rectangular steel-and-glass towers (32.0 × 19.2 × 82.0 m each)
 *   governed by a strict 21 ft (6.4 m) square structural grid (5 × 3 bays).
 * - Arranged perpendicularly in Mies’s iconic orthogonal L-plan over a unified Roman travertine
 *   plaza podium so every apartment captures uninterrupted views of Lake Michigan & the city.
 * - Raised cleanly on 6.4 m tall double-height perimeter black-steel pilotis enclosing recessed
 *   crystal-clear glass lobbies, brushed aluminum/stainless elevator cores & connecting plaza canopy.
 * - InstancedMesh black-painted exterior rolled-steel I-beam mullions welded across all 26 stories
 *   to express the fireproofed structural skeleton behind, paired with reflective clear glazing.
 * - Real Chicago Lakefront context: Lake Shore Drive boulevard, shoreline lawn promenade, shimmering
 *   Lake Michigan stretching to the East horizon & Streeterville/Gold Coast urban blocks to the West.
 */

export const LAKE_SHORE_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Lake Shore Drive, Lago Míchigan y Gold Coast (Chicago)', en: '01 · Lake Shore Drive, Lake Michigan & Chicago lakefront' },
  { key: 'plaza', es: '02 · Plaza elevada de travertino y zócalo perimetral', en: '02 · Unified Roman travertine plaza podium & steps' },
  { key: 'structure', es: '03 · Retícula 6,4 × 6,4 m (5×3 crujías), pilotes y núcleos', en: '03 · 6.4 × 6.4 m steel grid (5×3 bays), pilotis & cores' },
  { key: 'curtainwall', es: '04 · «Piel y huesos»: perfiles I de acero negro (26 plantas)', en: '04 · «Skin and bones» black steel I-beam curtain wall (26 stories)' },
  { key: 'glazing', es: '05 · Acristalamiento continuo y vestíbulos transparentes', en: '05 · Continuous residential glass & recessed lobby glazing' },
  { key: 'lobbies', es: '06 · Vestíbulos en travertino/acero y marquesina de unión', en: '06 · Travertine/steel lobbies & connecting plaza canopy' },
  { key: 'interior', es: '07 · Forjados modulados, luz nocturna y remates técnicos', en: '07 · Modulated residential floors, lighting & roof penthouses' },
];

export const LAKE_SHORE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Torres gemelas ortogonales en L frente al Lago Míchigan (3/4)',
    labelEn: 'Perpendicular twin towers in L-plan facing Lake Michigan (3/4)',
    pos: [126, 54, -96],
    lookAt: [-2, 38, -5],
    detailEs: 'Prototipo definitivo del rascacielos de acero y vidrio del siglo XX: dos prismas de 26 plantas dispuestos a 90° sobre una plaza de travertino para abrir vistas diagonales al Lago Míchigan.',
    detailEn: 'Definitive prototype of the modern glass-and-steel high-rise: twin 26-story prisms rotated 90° on a shared travertine plinth to frame dynamic views of Lake Michigan.',
  },
  {
    id: 'plaza-canopy',
    labelEs: 'Plaza de travertino, pilotes negros y paso cubierto (1,70 m)',
    labelEn: 'Travertine plaza, black-steel pilotis & connecting canopy (1.70 m)',
    pos: [-26, 2.8, 30],
    lookAt: [2, 5.5, -4],
    detailEs: 'Al elevar ambas torres sobre pilotes metálicos de 6,4 m, la plaza de travertino fluye libremente bajo los vestíbulos acristalados unidos por una marquesina metálica mínima.',
    detailEn: 'Lifting both towers onto 6.4 m black steel pilotis lets the travertine plaza flow uninterrupted beneath recessed glass lobbies linked by a sleek steel canopy.',
  },
  {
    id: 'corner-detail',
    labelEs: 'Detalle maestro: esquina miesiana y montantes I soldados',
    labelEn: 'Iconic Miesian corner detail & welded steel I-beam mullions',
    pos: [34, 34, 34],
    lookAt: [14, 34, 14],
    detailEs: 'Sobre el acero estructural ignifugado, Mies suelda perfiles I laminados en negro mate que ritman la fachada cada 1,6 m y definen la célebre esquina miesiana en L.',
    detailEn: 'Welded matte-black I-beam mullions modulate the curtain wall every 1.6 m, expressing the concealed fireproofed structural frame with razor tectonic clarity.',
  },
  {
    id: 'lobby-860',
    labelEs: 'Vestíbulo transparente de la Torre 860 (travertino y acero)',
    labelEn: 'Tower 860 recessed glass lobby (travertine & stainless steel)',
    pos: [30, 2.6, 16],
    lookAt: [12.5, 3.5, 6.5],
    detailEs: 'Cerramiento totalmente transparente retranqueado respecto a la línea de pilares perimetrales, exhibiendo el núcleo de ascensores en acero cepillado y suelos de travertino.',
    detailEn: 'Crystal-clear lobby glazing recessed cleanly behind the outer column perimeter, revealing brushed stainless elevator cores and Roman travertine paving.',
  },
  {
    id: 'lakefront',
    labelEs: 'Diálogo con Lake Shore Drive y el horizonte del Lago Míchigan',
    labelEn: 'Dialogue with Lake Shore Drive & Lake Michigan horizon',
    pos: [-72, 46, 86],
    lookAt: [4, 34, -4],
    detailEs: 'Desde el oeste urbano de Chicago, la disposición en L escalona las dos torres negras contra el espejo azul del Lago Míchigan sin formar un muro opaco.',
    detailEn: 'From Chicago’s Streeterville blocks to the west, the perpendicular L-plan staggers the twin dark prisms cleanly against the luminous expanse of Lake Michigan.',
  },
  {
    id: 'crown',
    labelEs: 'Remate prismático puro y retícula de 26 plantas (+82 m)',
    labelEn: 'Pure prismatic crown & 26-story structural grid (+82 m)',
    pos: [58, 92, 54],
    lookAt: [-2, 74, -4],
    detailEs: 'Ausencia total de cornisas ornamentales o escalonamientos historicistas: la retícula modular de 5×3 crujías concluye con una banda técnica limpia.',
    detailEn: 'Free of historicist setbacks or applied ornament, the crisp 5×3 steel bay system terminates in a taut, unembellished rectangular parapet.',
  },
  {
    id: 'plan-l',
    labelEs: 'Planta cenital: composición ortogonal en L (860 y 880)',
    labelEn: 'Aerial view: orthogonal L-plan twin-tower composition',
    pos: [6, 152, 82],
    lookAt: [-2, 16, -2],
    detailEs: 'Lectura geométrica exacta de la rotación a 90° entre 860 Lake Shore Drive (eje norte-sur) y 880 Lake Shore Drive (eje este-oeste) sobre su plataforma de travertino.',
    detailEn: 'Clear geometric reading of the 90° rotation between 860 Lake Shore Drive (N–S axis) and 880 Lake Shore Drive (E–W axis) across the unified travertine plaza.',
  },
];

/** Chicago Streeterville Neighboring Residential Tower Facade Texture */
function createChicagoNeighborMat(tint: string): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 512, 1024);
  for (let r = 0; r < 18; r++) {
    const wy = 20 + r * 55;
    for (let col = 0; col < 7; col++) {
      const wx = 20 + col * 68;
      ctx.fillStyle = '#242b34';
      ctx.fillRect(wx, wy, 42, 34);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.76, metalness: 0.08 });
}

export class LakeShoreDriveScene implements ArchvizSceneController {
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
  private lobbyLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;
  private unitGlowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 88, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#1d2838');
    this.scene.fog = new THREE.FogExp2('#aebfce', 0.00115);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.25, 860);
    this.camera.position.set(126, 54, -96);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(-2, 38, -5);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 340;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.7,
      envIntensity: 0.68,
    });
    this.env.sunLight.position.set(95, 110, 82);
    this.env.sunLight.shadow.camera.left = -78;
    this.env.sunLight.shadow.camera.right = 78;
    this.env.sunLight.shadow.camera.top = 115;
    this.env.sunLight.shadow.camera.bottom = -45;
    this.env.sunLight.shadow.camera.far = 360;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of LAKE_SHORE_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res 1024px Procedural PBR Materials (Authentic Chicago Black Steel, Travertine & Lake Michigan!)
    const miesBlackMat = pbrMiesSteel({ color: '#1b1d21', repeatX: 2, repeatY: 6, roughness: 0.38, metalness: 0.78, seed: 1201 });
    const steelCoreMat = pbrMiesSteel({ color: '#bfc5cc', repeatX: 2, repeatY: 2, roughness: 0.24, metalness: 0.90, seed: 1202 });
    const travertineMat = pbrRomanTravertine({ repeatX: 16, repeatY: 16, seed: 1203 });
    const concreteMat = pbrArchConcrete({ base: '#9e9b95', repeatX: 4, repeatY: 8, roughness: 0.84, tieHoles: false, seed: 1204 });
    const asphaltMat = pbrChicagoAsphalt({ repeatX: 20, repeatY: 20, seed: 1205 });
    const lawnMat = pbrPrairieLawn({ repeatX: 14, repeatY: 14, seed: 1206 });
    const clearGlassMat = pbrClearPlateGlass();
    const towerGlassMat = new THREE.MeshStandardMaterial({
      color: '#6b7e8f',
      roughness: 0.14,
      metalness: 0.42,
      transparent: true,
      opacity: 0.68,
      envMapIntensity: 1.5,
    });
    const lakeWaterMat = new THREE.MeshStandardMaterial({
      color: '#2c4c68',
      roughness: 0.12,
      metalness: 0.72,
      envMapIntensity: 1.55,
    });
    this.glowMat = new THREE.MeshStandardMaterial({
      color: '#fff4d6',
      emissive: new THREE.Color('#ffd88e'),
      emissiveIntensity: 1.5,
      roughness: 0.25,
    });
    this.unitGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffeac2',
      emissive: new THREE.Color('#ffcf82'),
      emissiveIntensity: 0.42,
      roughness: 0.4,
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
    // LAYER 1: SITE — LAKE SHORE DRIVE, LAKE MICHIGAN & CHICAGO GOLD COAST
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'lake-shore-drive');
    if (satBase) site.add(satBase);

    // Chicago street grid base (West of Lake Shore Drive)
    addBox(site, 240, 0.28, 340, -68, -0.16, 0, asphaltMat, false, true);
    // Lake Shore Drive 6-lane lakefront parkway (X ∈ [+42, +64]) & shoreline lawn park (X ∈ [+64, +96])!
    addBox(site, 24, 0.12, 340, 53, 0.01, 0, asphaltMat, false, true);
    addBox(site, 34, 0.18, 340, 82, 0.04, 0, lawnMat, false, true);
    addBox(site, 2.2, 0.36, 340, 99, 0.12, 0, concreteMat, false, true); // Chicago concrete lakeshore seawall!
    // Shimmering Lake Michigan stretching smoothly East to the horizon (X > +100)!
    addBox(site, 260, 0.14, 380, 230, -0.08, 0, lakeWaterMat, false, true);

    // Neighboring Streeterville / Gold Coast Chicago Buildings (West & South)
    const chicagoBrickMat = createChicagoNeighborMat('#a78a78');
    const chicagoStoneMat = createChicagoNeighborMat('#b9b4a8');
    addBox(site, 34, 48, 42, -74, 24, -18, chicagoStoneMat, true, true);
    addBox(site, 36, 62, 38, -76, 31, 46, chicagoBrickMat, true, true);
    addBox(site, 44, 44, 32, -8, 22, -78, chicagoStoneMat, true, true);
    addBox(site, 42, 54, 32, -6, 27, 82, chicagoBrickMat, true, true);

    // Lakefront Parkway Trees along the Lake Shore Drive green strip & cross streets
    for (const [tx, tz, th, sd] of [
      [74, -42, 11.2, 1251], [74, -14, 10.6, 1252], [74, 18, 11.4, 1253], [74, 46, 10.8, 1254],
      [-42, 38, 10.5, 1255], [-44, -42, 11.0, 1256],
    ] as [number, number, number, number][]) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: PLAZA — UNIFIED ROMAN TRAVERTINE PODIUM (74 × 66 m)
    // =========================================================================
    const plaza = this.layerGroups.plaza;
    const PY = 0.65;
    // Elevated travertine urban stylobate unifying both orthogonal towers cleanly off Lake Shore Drive!
    addBox(plaza, 72.0, PY, 64.0, -2.0, PY / 2, -2.0, travertineMat, true, true);
    // Crisp black steel perimeter shadow base reveal underneath the travertine slab (never overlapping top!)
    addBox(plaza, 72.5, 0.24, 64.5, -2.0, 0.14, -2.0, miesBlackMat, false, true);
    addBox(plaza, 3.0, 0.22, 22.0, 35.2, 0.11, 4.0, travertineMat, true, true);
    addBox(plaza, 1.8, 0.22, 22.0, 34.6, 0.33, 4.0, travertineMat, true, true);
    addBox(plaza, 0.9, 0.22, 22.0, 34.15, 0.55, 4.0, travertineMat, true, true);

    // =========================================================================
    // TWIN ORTHOGONAL L-PLAN GEOMETRY PARAMS (EXACT 21 ft = 6.4 m MODULE!)
    //   Tower 860 (SE, N–S axis parallel to Lake Michigan): 19.2 m (3 bays X) × 32.0 m (5 bays Z) at (12.5, +6.5)
    //   Tower 880 (NW, E–W axis perpendicular in L-plan):   32.0 m (5 bays X) × 19.2 m (3 bays Z) at (-14.5, -16.5)
    // =========================================================================
    const BAY = 6.4;
    const LOBBY_H = 6.4; // Towering double-height 21 ft clear lobby!
    const FL_H = 2.98;   // 25 residential floors above lobby -> 25 * 2.98 = 74.5 m + 6.4 + 0.65 = 81.55 m (~82 m exact!)
    const RES_FLOORS = 25;
    const SHAFT_H = RES_FLOORS * FL_H;
    const TOP_Y = PY + LOBBY_H + SHAFT_H; // 81.55 m!

    interface TowerSpec { cx: number; cz: number; nx: number; nz: number }
    const TOWERS: TowerSpec[] = [
      { cx: 12.5,  cz: 6.5,   nx: 3, nz: 5 }, // 860 Lake Shore Drive (19.2 × 32.0 m)
      { cx: -14.5, cz: -16.5, nx: 5, nz: 3 }, // 880 Lake Shore Drive (32.0 × 19.2 m)
    ];

    const struct = this.layerGroups.structure;
    const cwGrp = this.layerGroups.curtainwall;
    const glazGrp = this.layerGroups.glazing;
    const lobbyGrp = this.layerGroups.lobbies;
    const intGrp = this.layerGroups.interior;

    const dm = new THREE.Object3D();
    // Collect InstancedMesh arrays across BOTH towers for blistering 60 FPS!
    const spandrelMats: THREE.Matrix4[] = [];
    const mulMatrices: THREE.Matrix4[] = [];
    const unitGlowMatrices: THREE.Matrix4[] = [];

    for (const tw of TOWERS) {
      const twW = tw.nx * BAY;
      const twD = tw.nz * BAY;

      // LAYER 3: STRUCTURE — 6.4 m Perimeter Black-Steel Pilotis & Concrete Elevator Core!
      for (let ix = 0; ix <= tw.nx; ix++) {
        for (let iz = 0; iz <= tw.nz; iz++) {
          const isPerim = ix === 0 || ix === tw.nx || iz === 0 || iz === tw.nz;
          if (!isPerim) continue;
          const px = tw.cx - twW / 2 + ix * BAY;
          const pz = tw.cz - twD / 2 + iz * BAY;
          addBox(struct, 0.72, LOBBY_H + 0.3, 0.72, px, PY + LOBBY_H / 2, pz, miesBlackMat, true, true);
        }
      }
      // Internal vertical reinforced-concrete core
      addBox(struct, twW * 0.44, SHAFT_H - 1.5, twD * 0.44, tw.cx, PY + LOBBY_H + SHAFT_H / 2, tw.cz, concreteMat, true, true);

      // LAYER 4: CURTAIN WALL — Horizontal Steel Spandrel Plates & Vertical Welded Steel I-Beam Mullions!
      for (let f = 0; f <= RES_FLOORS; f++) {
        const fy = PY + LOBBY_H + f * FL_H;
        dm.position.set(tw.cx, fy, tw.cz);
        dm.rotation.set(0, 0, 0);
        dm.scale.set(twW + 0.14, 0.76, twD + 0.14);
        dm.updateMatrix();
        spandrelMats.push(dm.matrix.clone());
      }
      // Vertical matte-black I-beam mullions (4 subdivisions per 6.4 m bay = every 1.6 m!)
      const subX = tw.nx * 4;
      const subZ = tw.nz * 4;
      const midY = PY + LOBBY_H + SHAFT_H / 2;
      for (let i = 0; i <= subX; i++) {
        const mx = tw.cx - twW / 2 + (i / subX) * twW;
        const isCol = i % 4 === 0;
        for (const side of [-1, 1]) {
          dm.position.set(mx, midY, tw.cz + side * (twD / 2 + 0.12));
          dm.scale.set(isCol ? 0.52 : 0.18, SHAFT_H + 0.8, isCol ? 0.52 : 0.24);
          dm.updateMatrix();
          mulMatrices.push(dm.matrix.clone());
        }
      }
      for (let j = 1; j < subZ; j++) {
        const mz = tw.cz - twD / 2 + (j / subZ) * twD;
        const isCol = j % 4 === 0;
        for (const side of [-1, 1]) {
          dm.position.set(tw.cx + side * (twW / 2 + 0.12), midY, mz);
          dm.scale.set(isCol ? 0.52 : 0.24, SHAFT_H + 0.8, isCol ? 0.52 : 0.18);
          dm.updateMatrix();
          mulMatrices.push(dm.matrix.clone());
        }
      }

      // LAYER 5: GLAZING — Continuous Reflective Residential Glass & Recessed Double-Height Lobby Glass!
      addBox(glazGrp, twW - 0.14, SHAFT_H, twD - 0.14, tw.cx, midY, tw.cz, towerGlassMat, false, false);
      // Recessed crystal-clear ground-floor lobby glass envelope (inset 2.6 m inside outer pilotis!)
      addBox(glazGrp, twW - 5.2, LOBBY_H - 0.18, twD - 5.2, tw.cx, PY + LOBBY_H / 2, tw.cz, clearGlassMat, false, false);

      // LAYER 6: LOBBIES — Travertine Floors, Brushed Stainless-Steel Elevator Cores & Luminous Lobby Ceilings!
      addBox(lobbyGrp, twW * 0.42, LOBBY_H - 0.15, twD * 0.42, tw.cx, PY + LOBBY_H / 2, tw.cz, steelCoreMat, true, true);
      addBox(lobbyGrp, twW - 0.6, 0.14, twD - 0.6, tw.cx, PY + LOBBY_H - 0.16, tw.cz, this.glowMat, false, false);
      const pl = new THREE.PointLight('#ffe2a8', 11.0, 34, 1.75);
      pl.position.set(tw.cx, PY + 4.8, tw.cz + twD * 0.28);
      lobbyGrp.add(pl);
      this.lobbyLights.push(pl);

      // LAYER 7: INTERIOR — Warm Illuminated Residential Floor Plates & Clean Recessed Rooftop Mechanical Penthouse!
      for (let f = 1; f < RES_FLOORS; f += 2) {
        dm.position.set(tw.cx, PY + LOBBY_H + f * FL_H + 2.0, tw.cz);
        dm.scale.set(twW - 2.0, 0.42, twD - 2.0);
        dm.updateMatrix();
        unitGlowMatrices.push(dm.matrix.clone());
      }
      // Crisp dark-steel roof slab coping & inset mechanical penthouse
      addBox(intGrp, twW + 0.3, 0.55, twD + 0.3, tw.cx, TOP_Y + 0.25, tw.cz, miesBlackMat);
      addBox(intGrp, twW * 0.52, 3.6, twD * 0.52, tw.cx, TOP_Y + 2.2, tw.cz, miesBlackMat);
    }

    // Commit InstancedMeshes for blazingly sharp 60 FPS curtain-wall rendering!
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const spandrelInst = new THREE.InstancedMesh(unitBox, miesBlackMat, spandrelMats.length);
    spandrelMats.forEach((m, i) => spandrelInst.setMatrixAt(i, m));
    spandrelInst.instanceMatrix.needsUpdate = true;
    cwGrp.add(spandrelInst);

    const mulInst = new THREE.InstancedMesh(unitBox, miesBlackMat, mulMatrices.length);
    mulInst.castShadow = true;
    mulMatrices.forEach((m, i) => mulInst.setMatrixAt(i, m));
    mulInst.instanceMatrix.needsUpdate = true;
    cwGrp.add(mulInst);

    const glowInst = new THREE.InstancedMesh(unitBox, this.unitGlowMat, unitGlowMatrices.length);
    unitGlowMatrices.forEach((m, i) => glowInst.setMatrixAt(i, m));
    glowInst.instanceMatrix.needsUpdate = true;
    intGrp.add(glowInst);

    // Sleek Low Black-Steel Connecting Canopy Walkway bridging Tower 860 and Tower 880 across the plaza!
    addBox(lobbyGrp, 18.0, 0.18, 4.2, -1.0, PY + 3.4, -7.8, miesBlackMat, true, true);
    for (const cx of [-8.0, -1.0, 6.0]) {
      for (const cz of [-9.6, -6.0]) {
        addBox(lobbyGrp, 0.14, 3.4, 0.14, cx, PY + 1.7, cz, miesBlackMat);
      }
    }

    // Separate Twin Towers + Plaza from the Lake Michigan site so SectionBox wraps ONLY 860–880 Lake Shore Drive!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'lake-shore-drive-twins';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on the travertine plaza between Tower 860 and Tower 880
    this.scaleFigure = createHumanScaleFigure(6.0, PY, -4.5);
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

  /** Tectonic Exploded View: travertine plaza → steel pilotis/cores → lobbies → glass skin → black I-beam mullions → floors/penthouses! */
  setExploded(v: number) {
    this.layerGroups.plaza.position.set(0, 0, 0);
    this.layerGroups.structure.position.set(0, 0, 0);
    this.layerGroups.lobbies.position.set(0, v * 2.0, v * 8.0);
    this.layerGroups.glazing.position.set(0, v * 6.0, v * 14.0);
    this.layerGroups.curtainwall.position.set(v * 18.0, v * 4.0, 0);
    this.layerGroups.interior.position.set(-v * 14.0, v * 10.0, 0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(22, 2.4, 24);
      this.controls.target.set(-6, 12, -8);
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
      target: new THREE.Vector3(...(target ?? [-2, 36, -4])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowMat.emissiveIntensity = 1.4 + dusk * 2.4;
    this.unitGlowMat.emissiveIntensity = 0.4 + dusk * 1.8;
    for (const pl of this.lobbyLights) {
      pl.intensity = 10.0 + dusk * 22.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(126, 54, -96),
      target: new THREE.Vector3(-2, 38, -5),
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
      const k = 1 - Math.exp(-7.5 * dt);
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
          .addScaledVector(dir, fwd * 7.5 * dt)
          .addScaledVector(right, strafe * 7.5 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 2.4;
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

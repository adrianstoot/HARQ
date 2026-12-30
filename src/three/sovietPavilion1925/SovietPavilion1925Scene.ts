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
  pbrPrairieLawn,
  pbrRomanTravertine,
  pbrWhiteOakPanel,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * USSR Pavilion — Exposition Internationale des Arts Décoratifs, Paris 1925
 * Architect: Konstantin Melnikov · Interior & Graphics: Alexander Rodchenko
 * Site: Cours-la-Reine, Paris (48.8648° N, 2.3135° E)
 *
 * Authentic Constructivist Timber & Glass Architecture Reconstruction:
 * - Tight 29.5 m × 11.0 m rectangular plot alongside an active Paris Cours-la-Reine tramway line.
 * - Entire glazed rectangular volume sliced cleanly corner-to-corner along a 20.5° diagonal by an
 *   open-air monumental timber staircase inviting passersby straight through the building.
 * - Two triangular two-story timber-and-glass wedges painted in Melnikov & Rodchenko's iconic
 *   vermilion red, crisp white, and slate-grey Constructivist palette.
 * - Iconic overhead crown of 12 crisscrossing diagonal timber roof louvers shielding the open stair
 *   from rain from any angle while flooding it with daylight and fresh Parisian air.
 * - Towering 14.8 m open red-and-white Constructivist entrance tower bearing «СССР · URSS».
 * - Upper glazed gallery displaying Rodchenko's Workers' Club (red/black modular reading & chess tables).
 */

export const SOVIET_1925_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Cours-la-Reine (París 1925), tranvía y alameda', en: '01 · Cours-la-Reine (Paris 1925), tramway & promenade' },
  { key: 'plinth', es: '02 · Basamento 29,5 × 11 m y partición diagonal', en: '02 · 29.5 × 11 m timber plinth & diagonal bisection' },
  { key: 'structure', es: '03 · Esqueleto de madera (rojo, blanco y gris) + torre', en: '03 · Red/white/grey timber frame & 14.8 m «СССР» tower' },
  { key: 'stair', es: '04 · Gran escalera diagonal abierta (corte espacial)', en: '04 · Open-air bisecting diagonal grand staircase' },
  { key: 'louvers', es: '05 · Cubierta de planos cruzados inclinados (aletas)', en: '05 · Intersecting crossed diagonal timber roof louvers' },
  { key: 'envelope', es: '06 · Piel acristalada continua y dientes de sierra', en: '06 · Transparent curtain walls & sawtooth glazing' },
  { key: 'interior', es: '07 · Club Obrero de Ródchenko y vitrinas expositivas', en: '07 · Rodchenko Workers’ Club & exhibition vitrines' },
];

export const SOVIET_1925_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Pabellón 29,5 × 11 m y torre «СССР» (vista 3/4)',
    labelEn: '29.5 × 11 m pavilion & «СССР» tower (3/4 view)',
    pos: [-31.0, 12.2, 27.5],
    lookAt: [-1.0, 5.8, 0],
    detailEs: 'En una parcela estrecha atravesada por un tranvía, Melnikov construye un prisma económico de madera pintada (rojo, blanco y gris) y vidrio que eclipsó al lujo Art Déco.',
    detailEn: 'On a tight plot skirted by an active tram line, Melnikov’s painted red, white, and grey timber-and-glass prism upstaged the opulent Art Deco Expo.',
  },
  {
    id: 'diagonal-stair',
    labelEs: 'Escalera diagonal abierta atravesando el volumen (1,70 m)',
    labelEn: 'Open-air bisecting diagonal staircase (1.70 m eye level)',
    pos: [-16.0, 2.0, 6.0],
    lookAt: [4.5, 5.4, -1.8],
    detailEs: 'La escalera sale al encuentro de la multitud y corta limpiamente el rectángulo en dos cuñas triangulares acristaladas, convirtiendo el recorrido en espectáculo público.',
    detailEn: 'The open staircase slices diagonally corner-to-corner through the volume, dividing it into two transparent triangular exhibition wedges.',
  },
  {
    id: 'crossed-louvers',
    labelEs: 'Cubierta de planos cruzados inclinados (aletas de lluvia)',
    labelEn: 'Crisscrossing diagonal timber roof louvers',
    pos: [-8.5, 13.8, 12.2],
    lookAt: [0.5, 9.6, 0],
    detailEs: 'Doce vigas-aleta diagonales entrecruzadas en tijera cubren la escalera al aire libre desviando la lluvia desde cualquier ángulo mientras permiten entrar el sol y la brisa del Sena.',
    detailEn: 'Twelve alternating diagonal timber roof blades crisscross above the open stair, deflecting rain while letting sunlight and Paris air pour straight through.',
  },
  {
    id: 'tower',
    labelEs: 'Torre-reclamo constructivista «СССР · URSS» (14,8 m)',
    labelEn: '14.8 m Constructivist «СССР · URSS» entry tower',
    pos: [-19.5, 9.8, 19.5],
    lookAt: [-10.8, 9.0, 6.4],
    detailEs: 'Pórtico vertical de carpintería roja y blanca con tipografía constructivista diseñada junto a Ródchenko para anunciar el acceso al pabellón sobre la alameda de Cours-la-Reine.',
    detailEn: 'Open red-and-white timber mast crowned with Constructivist Cyrillic & French signage announcing the entrance along Cours-la-Reine.',
  },
  {
    id: 'workers-club',
    labelEs: 'Galería superior: Club Obrero de Ródchenko',
    labelEn: 'Upper glazed gallery: Rodchenko’s Workers’ Club',
    pos: [-2.8, 6.1, -3.5],
    lookAt: [-9.4, 5.2, -2.5],
    detailEs: 'A través de los paños continuos de vidrio se exhiben las mesas plegables rojas y negras, los pupitres de lectura y la mesa de ajedrez diseñados por Aleksandr Ródchenko.',
    detailEn: 'Visible straight through the floor-to-ceiling glass skin, Alexander Rodchenko’s red-and-black folding reading tables and Constructivist chess station.',
  },
  {
    id: 'sawtooth',
    labelEs: 'Fachada acristalada en dientes de sierra y tranvía',
    labelEn: 'Sawtooth glazed bays & Cours-la-Reine tramway',
    pos: [22.0, 6.5, 16.5],
    lookAt: [1.5, 4.4, 0],
    detailEs: 'Los testeros facetados en vidrio eliminan el muro opaco tradicional, iluminando naturalmente las salas sin coste eléctrico y exhibiendo la arquitectura desde el tranvía.',
    detailEn: 'Faceted sawtooth glass walls banish heavy masonry, flooding exhibits with daylight while putting the interior on display to passing Parisian trams.',
  },
  {
    id: 'plan-diagonal',
    labelEs: 'Planta cenital: rectángulo escindido en dos cuñas',
    labelEn: 'Aerial plan: rectangle split into two triangular wedges',
    pos: [0, 44, 16],
    lookAt: [0, 2, 0],
    detailEs: 'Lectura inequívoca del partido geométrico de Melnikov: un solar de 29,5 × 11 m dividido por una diagonal activa bajo el ritmo en tijera de la cubierta.',
    detailEn: 'Crystal-clear reading of Melnikov’s geometric parti: a 29.5 × 11 m plot cleaved diagonally beneath the rhythmic scissor roof louvers.',
  },
];

/** Constructivist Vertical Tower Signage Texture («СССР · URSS · 1925») */
function createSssrSignTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 1024;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#b9261c';
  ctx.fillRect(0, 0, 512, 1024);
  ctx.fillStyle = '#f2ede2';
  ctx.fillRect(28, 28, 456, 968);
  ctx.fillStyle = '#b9261c';
  ctx.fillRect(46, 46, 420, 440);
  ctx.fillStyle = '#1b1d21';
  ctx.fillRect(46, 516, 420, 120);
  ctx.fillStyle = '#f2ede2';
  ctx.font = '900 132px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('СССР', 256, 266);
  ctx.font = '900 72px "Arial Black", sans-serif';
  ctx.fillText('U.R.S.S.', 256, 578);
  ctx.fillStyle = '#1b1d21';
  ctx.font = '800 54px "Courier New", monospace';
  ctx.fillText('PARIS · 1925', 256, 770);
  ctx.fillStyle = '#b9261c';
  ctx.fillRect(86, 850, 340, 44);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Parisian Beaux-Arts limestone façade texture for distant Expo 1925 pavilions */
function createParisBeauxArtsMat(): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d9d1c0';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#eae3d4';
  ctx.fillRect(0, 16, 1024, 28);
  ctx.fillRect(0, 268, 1024, 18);
  // Classical tall arched / tall French windows
  for (let i = 0; i < 8; i++) {
    const x = 44 + i * 122;
    ctx.fillStyle = '#2d333c';
    ctx.fillRect(x, 78, 56, 156);
    ctx.fillRect(x, 316, 56, 148);
    ctx.fillStyle = '#e8e0cf';
    ctx.fillRect(x + 27, 78, 2, 156);
    ctx.fillRect(x + 27, 316, 2, 148);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.82, metalness: 0.02 });
}

export class SovietPavilion1925Scene implements ArchvizSceneController {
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
  private galleryLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 16, THREE.FrontSide);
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
    this.scene.fog = new THREE.FogExp2('#b5c3d1', 0.0022);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.14, 480);
    this.camera.position.set(-31.0, 12.2, 27.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(-1.0, 5.8, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 155;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.65,
      envIntensity: 0.66,
    });
    this.env.sunLight.position.set(-46, 38, 42);
    this.env.sunLight.shadow.camera.left = -36;
    this.env.sunLight.shadow.camera.right = 36;
    this.env.sunLight.shadow.camera.top = 36;
    this.env.sunLight.shadow.camera.bottom = -28;
    this.env.sunLight.shadow.camera.far = 175;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of SOVIET_1925_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res 1024px Procedural PBR Materials (Melnikov & Rodchenko Red / White / Grey Timber Palette!)
    const redTimberMat = pbrWhiteOakPanel({ repeatX: 2, repeatY: 1, panelsX: 3, tint: '#bd2c20', seed: 601 });
    redTimberMat.roughness = 0.50;
    const whiteTimberMat = pbrArchConcrete({ base: '#ede8dd', repeatX: 4, repeatY: 2, roughness: 0.68, tieHoles: false, seed: 602 });
    const slateGreyMat = pbrMiesSteel({ color: '#4d535c', repeatX: 2, repeatY: 2, roughness: 0.52, metalness: 0.25, seed: 603 });
    const darkSteelMat = pbrMiesSteel({ color: '#22262b', repeatX: 2, repeatY: 2, roughness: 0.42, metalness: 0.72, seed: 604 });
    const oakFloorMat = pbrWhiteOakPanel({ repeatX: 6, repeatY: 3, panelsX: 6, tint: '#b08654', seed: 605 });
    const parisGravelMat = pbrRomanTravertine({ repeatX: 18, repeatY: 18, seed: 606 });
    parisGravelMat.color = new THREE.Color('#c9c0ad');
    parisGravelMat.roughness = 0.88;
    const lawnMat = pbrPrairieLawn({ repeatX: 14, repeatY: 14, seed: 607 });
    const glassMat = pbrClearPlateGlass();
    const sssrMat = new THREE.MeshStandardMaterial({ map: createSssrSignTex(), roughness: 0.46, metalness: 0.04 });
    const parisNeighborMat = createParisBeauxArtsMat();
    this.glowMat = new THREE.MeshStandardMaterial({
      color: '#fff1cc',
      emissive: new THREE.Color('#ffd380'),
      emissiveIntensity: 1.25,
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

    /** Helper to create extruded triangular wedge geometry for Melnikov's diagonally-bisected halves! */
    const addTriPrism = (
      grp: THREE.Group,
      pts2d: [number, number][], // [x, z] in world XZ
      yBottom: number,
      height: number,
      mat: THREE.Material,
      cast = true,
      recv = true,
    ) => {
      const shape = new THREE.Shape();
      // Shape is in XY; after rotateX(-PI/2), shape (x, y) maps to world (x, 0, -y) -> so pass (x, -z)!
      pts2d.forEach(([px, pz], i) => {
        if (i === 0) shape.moveTo(px, -pz);
        else shape.lineTo(px, -pz);
      });
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = yBottom;
      mesh.castShadow = cast;
      mesh.receiveShadow = recv;
      grp.add(mesh);
      return mesh;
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
    // LAYER 1: SITE — COURS-LA-REINE (PARIS 1925), TRAMWAY & BEAUX-ARTS CONTEXT
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'pabellon-sovietico-1925');
    if (satBase) site.add(satBase);

    // Cours-la-Reine Parisian limestone gravel promenade & garden lawns
    addBox(site, 175, 0.24, 175, 0, -0.14, 0, parisGravelMat, false, true);
    addBox(site, 175, 0.06, 26, 0, -0.01, -38, lawnMat, false, true);
    addBox(site, 175, 0.06, 22, 0, -0.01, 42, lawnMat, false, true);

    // Active Paris Cours-la-Reine Tramway Rails skirting the exact South-East boundary (Z = +9.4 m!)
    for (const tz of [8.8, 10.2]) {
      addBox(site, 165, 0.04, 0.12, 0, 0.02, tz, darkSteelMat, false, true);
    }
    // Parisian Beaux-Arts limestone neighboring Expo pavilions / Grand Palais fringe across the allee
    const addParisNeighbor = (nx: number, nz: number, nw: number, nh: number, nd: number) => {
      addBox(site, nw, nh, nd, nx, nh / 2, nz, parisNeighborMat, true, true);
      addBox(site, nw + 0.6, 0.6, nd + 0.6, nx, nh + 0.3, nz, whiteTimberMat, true, true);
      addBox(site, nw - 1.4, 1.4, nd - 1.4, nx, nh + 1.2, nz, slateGreyMat, true, true);
    };
    addParisNeighbor(-46, -42, 46, 13.5, 22);
    addParisNeighbor(36, -44, 52, 14.5, 22);
    addParisNeighbor(56, 18, 22, 12.0, 38);

    // Mature Parisian Chestnut trees along Cours-la-Reine (clear of the South-West 3/4 view!)
    for (const [tx, tz, th, sd] of [
      [-32, -22, 11.2, 651], [-8, -24, 10.6, 652], [18, -24, 11.5, 653],
      [34, -18, 10.8, 654], [32, 22, 10.4, 655],
    ] as [number, number, number, number][]) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // GEOMETRY PARAMS — EXACT 29.5 m × 11.0 m PLOT SLICED ALONG 20.5° DIAGONAL!
    // =========================================================================
    const L = 29.5;
    const W = 11.0;
    const HX = L / 2; // 14.75 m
    const HZ = W / 2; // 5.50 m
    const H1 = 4.25;  // Upper gallery floor height
    const H2 = 8.45;  // Main pavilion cornice height
    // Diagonal corridor runs from SW (-14.75, +5.5) to NE (+14.75, -5.5); corridor half-width ≈ 1.45 m
    // North-West Triangular Wedge (NW): (-14.75, -5.5) -> (+11.2, -5.5) -> (-14.75, +3.6)
    const nwWedge: [number, number][] = [[-HX, -HZ], [HX - 3.6, -HZ], [-HX, HZ - 1.9]];
    // South-East Triangular Wedge (SE): (+14.75, +5.5) -> (-11.2, +5.5) -> (+14.75, -3.6)
    const seWedge: [number, number][] = [[HX, HZ], [-HX + 3.6, HZ], [HX, -HZ + 1.9]];

    // =========================================================================
    // LAYER 2: PLINTH — 29.5 × 11.0 m TIMBER PLATFORM & DIAGONAL CHANNEL
    // =========================================================================
    const plinth = this.layerGroups.plinth;
    addBox(plinth, L + 0.6, 0.24, W + 0.6, 0, 0.12, 0, slateGreyMat, true, true);
    // Warm timber exhibition decks on the two triangular wedges
    addTriPrism(plinth, nwWedge, 0.24, 0.10, oakFloorMat, false, true);
    addTriPrism(plinth, seWedge, 0.24, 0.10, oakFloorMat, false, true);
    // Upper Gallery Triangular Floor Slabs at Y = H1 (4.25 m)
    addTriPrism(plinth, nwWedge, H1, 0.24, whiteTimberMat, true, true);
    addTriPrism(plinth, seWedge, H1, 0.24, whiteTimberMat, true, true);
    // Flat Roof Slabs over the two triangular wedges (leaving the central diagonal stair OPEN TO THE SKY!)
    addTriPrism(plinth, nwWedge, H2, 0.24, slateGreyMat, true, true);
    addTriPrism(plinth, seWedge, H2, 0.24, slateGreyMat, true, true);

    // =========================================================================
    // LAYER 3: STRUCTURE — PAINTED TIMBER FRAME (RED/WHITE/GREY) & «СССР» TOWER
    // =========================================================================
    const struct = this.layerGroups.structure;

    // Perimeter painted timber columns along all outer edges & along the diagonal chasm edge!
    const colPositions: [number, number, boolean][] = [
      // NW wedge perimeter (red primary structural posts!)
      [-HX, -HZ, true], [-7.4, -HZ, false], [0, -HZ, true], [7.4, -HZ, false], [HX - 3.6, -HZ, true],
      [-HX, -1.0, false], [-HX, HZ - 1.9, true],
      // Diagonal NW edge
      [-8.5, 1.3, true], [-2.0, -1.0, true], [4.6, -3.2, true],
      // SE wedge perimeter
      [HX, HZ, true], [7.4, HZ, false], [0, HZ, true], [-7.4, HZ, false], [-HX + 3.6, HZ, true],
      [HX, 1.0, false], [HX, -HZ + 1.9, true],
      // Diagonal SE edge
      [8.5, -1.3, true], [2.0, 1.0, true], [-4.6, 3.2, true],
    ];
    for (const [cx, cz, isRed] of colPositions) {
      addBox(struct, 0.24, H2 + 0.15, 0.24, cx, 0.24 + H2 / 2, cz, isRed ? redTimberMat : whiteTimberMat);
    }

    // Crisp horizontal Constructivist painted spandrel beams at mid-level (H1) & cornice (H2)!
    const beamPairs: [[number, number], [number, number], THREE.Material][] = [
      // NW wedge outer & diagonal edge beams
      [[-HX, -HZ], [HX - 3.6, -HZ], redTimberMat],
      [[-HX, -HZ], [-HX, HZ - 1.9], redTimberMat],
      [[-HX, HZ - 1.9], [HX - 3.6, -HZ], whiteTimberMat],
      // SE wedge outer & diagonal edge beams
      [[HX, HZ], [-HX + 3.6, HZ], redTimberMat],
      [[HX, HZ], [HX, -HZ + 1.9], redTimberMat],
      [[-HX + 3.6, HZ], [HX, -HZ + 1.9], whiteTimberMat],
    ];
    for (const [a, b, mat] of beamPairs) {
      for (const by of [H1 + 0.12, H2 + 0.12]) {
        addStrut(struct, new THREE.Vector3(a[0], by, a[1]), new THREE.Vector3(b[0], by, b[1]), 0.34, 0.24, mat);
      }
    }

    // Monumental 14.8 m Open Red-and-White Constructivist Entrance Tower («СССР · U.R.S.S.») flanking the SW stair mouth!
    const tx = -10.8, tz = HZ + 1.15, th = 14.8;
    for (const dx of [-1.25, 1.25]) {
      for (const dz of [-0.95, 0.95]) {
        addBox(struct, 0.22, th, 0.22, tx + dx, th / 2 + 0.2, tz + dz, redTimberMat);
      }
    }
    for (let ty = 3.2; ty <= th; ty += 2.8) {
      addBox(struct, 2.6, 0.18, 2.0, tx, ty, tz, whiteTimberMat);
    }
    // Diagonal red timber tower bracing + bold vertical «СССР · U.R.S.S.» sign panel!
    addStrut(struct, new THREE.Vector3(tx - 1.25, 3.2, tz + 0.95), new THREE.Vector3(tx + 1.25, 8.8, tz + 0.95), 0.14, 0.12, redTimberMat);
    addBox(struct, 2.15, 5.2, 0.18, tx, 11.4, tz + 1.05, whiteTimberMat);
    const sFace = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 5.05), sssrMat);
    sFace.position.set(tx, 11.4, tz + 1.16);
    struct.add(sFace);
    const sBack = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 5.05), sssrMat);
    sBack.rotation.y = Math.PI;
    sBack.position.set(tx, 11.4, tz + 0.94);
    struct.add(sBack);
    // Flanking Constructivist cantilevered red flagpole spar jutting skyward!
    addStrut(struct, new THREE.Vector3(tx - 1.25, 12.2, tz), new THREE.Vector3(tx - 1.25, 18.2, tz), 0.08, 0.08, redTimberMat);

    // =========================================================================
    // LAYER 4: STAIR — OPEN-AIR BISECTING DIAGONAL GRAND STAIRCASE
    // =========================================================================
    const stairGrp = this.layerGroups.stair;
    // Diagonal axis unit vector from SW (-14.75, +5.5) toward NE (+14.75, -5.5)
    const diagStart = new THREE.Vector3(-HX + 0.8, 0.24, HZ - 0.3);
    const diagEnd = new THREE.Vector3(HX - 0.8, 0.24, -HZ + 0.3);
    const diagVec = new THREE.Vector3().subVectors(diagEnd, diagStart);
    const diagAngY = Math.atan2(-diagVec.z, diagVec.x); // rotation around Y aligning local +X with diagonal!

    const stairPivot = new THREE.Group();
    stairPivot.position.set(0, 0.24, 0);
    stairPivot.rotation.y = diagAngY;

    // 1) Ascending SW Flight (local X ∈ [-13.6, -2.6], climbing Y = 0 → 4.15 m)
    const STEPS = 24;
    for (let i = 0; i < STEPS; i++) {
      const f = i / (STEPS - 1);
      const sx = -13.6 + f * 10.6;
      const sy = 0.14 + f * (H1 - 0.18);
      addBox(stairPivot, 0.48, 0.10, 2.55, sx, sy, 0, oakFloorMat, true, true);
    }
    // 2) Central Elevated Bridge Landing linking the NW & SE Upper Galleries (local X ∈ [-3.0, +3.0], Y = 4.25 m)
    addBox(stairPivot, 6.2, 0.22, 3.0, 0, H1, 0, oakFloorMat, true, true);
    // 3) Descending NE Flight (local X ∈ [+3.0, +13.6], descending Y = 4.15 → 0 m)
    for (let i = 0; i < STEPS; i++) {
      const f = i / (STEPS - 1);
      const sx = 3.0 + f * 10.6;
      const sy = (H1 - 0.04) - f * (H1 - 0.18);
      addBox(stairPivot, 0.48, 0.10, 2.55, sx, sy, 0, oakFloorMat, true, true);
    }

    // Bold Vermilion Constructivist Stringers & Geometric Guardrails flanking the diagonal promenade!
    for (const sz of [-1.32, 1.32]) {
      addStrut(stairPivot, new THREE.Vector3(-13.8, 0.05, sz), new THREE.Vector3(-2.9, H1, sz), 0.30, 0.12, redTimberMat);
      addStrut(stairPivot, new THREE.Vector3(2.9, H1, sz), new THREE.Vector3(13.8, 0.05, sz), 0.30, 0.12, redTimberMat);
      // Handrails parallel to flights + central bridge parapet
      addStrut(stairPivot, new THREE.Vector3(-13.8, 1.05, sz), new THREE.Vector3(-2.9, H1 + 1.05, sz), 0.10, 0.08, whiteTimberMat);
      addStrut(stairPivot, new THREE.Vector3(2.9, H1 + 1.05, sz), new THREE.Vector3(13.8, 1.05, sz), 0.10, 0.08, whiteTimberMat);
      addBox(stairPivot, 6.0, 0.10, 0.08, 0, H1 + 1.05, sz, whiteTimberMat);
      for (let gx = -12; gx <= 12; gx += 2.4) {
        const gy = Math.abs(gx) <= 3.0 ? H1 : (1 - (Math.abs(gx) - 3.0) / 10.8) * H1;
        addBox(stairPivot, 0.08, 1.02, 0.08, gx, gy + 0.52, sz, redTimberMat);
      }
    }
    stairGrp.add(stairPivot);

    // =========================================================================
    // LAYER 5: LOUVERS — MELNIKOV'S ICONIC CROSSED DIAGONAL ROOF BLADES!
    // =========================================================================
    const louvers = this.layerGroups.louvers;
    const louverPivot = new THREE.Group();
    louverPivot.position.set(0, H2 + 0.28, 0);
    louverPivot.rotation.y = diagAngY;

    // 12 Alternating Crisscrossing Timber Blade Planes ("aletas en tijera") spanning diagonally over the open stair!
    const N_BLADES = 12;
    for (let i = 0; i < N_BLADES; i++) {
      const lx = -12.6 + (i / (N_BLADES - 1)) * 25.2;
      const tiltDir = i % 2 === 0 ? 1 : -1;
      const bladeGrp = new THREE.Group();
      bladeGrp.position.set(lx, 1.35, 0);
      // Alternating ±32° scissor pitch across the open diagonal canyon!
      bladeGrp.rotation.x = tiltDir * 0.54;
      // Main crisp white-and-red laminated timber louver blade (7.2 m wide × 2.15 m chord × 0.16 m thick!)
      addBox(bladeGrp, 1.95, 0.14, 7.6, 0, 0, 0, i % 2 === 0 ? whiteTimberMat : redTimberMat, true, true);
      // Dark structural timber edge ribs stiffening each aerodynamic roof blade
      addBox(bladeGrp, 2.02, 0.22, 0.14, 0, 0, 3.76, slateGreyMat);
      addBox(bladeGrp, 2.02, 0.22, 0.14, 0, 0, -3.76, slateGreyMat);
      louverPivot.add(bladeGrp);
    }
    // Twin longitudinal steel/timber ridge tension beams tying all 12 crossed scissor blades together!
    for (const rz of [-2.4, 2.4]) {
      addBox(louverPivot, 27.6, 0.24, 0.20, 0, 0.45, rz, redTimberMat);
    }
    louvers.add(louverPivot);

    // =========================================================================
    // LAYER 6: ENVELOPE — TRANSPARENT CURTAIN WALLS & SAWTOOTH GLAZING
    // =========================================================================
    const envGrp = this.layerGroups.envelope;
    // Helper to build a glazed industrial timber-mullioned facade wall between 2 XZ points
    const addGlazedWall = (x1: number, z1: number, x2: number, z2: number, panes: number) => {
      const dx = x2 - x1, dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const ang = Math.atan2(-dz, dx);
      const wg = new THREE.Group();
      wg.position.set((x1 + x2) / 2, 0.24, (z1 + z2) / 2);
      wg.rotation.y = ang;
      // Continuous floor-to-ceiling clear plate glass
      addBox(wg, len - 0.12, H2 - 0.2, 0.06, 0, H2 / 2, 0, glassMat, false, false);
      // Fine white vertical mullions & horizontal industrial transoms
      for (let p = 1; p < panes; p++) {
        const px = -len / 2 + (p / panes) * len;
        addBox(wg, 0.07, H2, 0.10, px, H2 / 2, 0, whiteTimberMat, false, false);
      }
      for (const ty of [1.45, 2.9, 5.65, 7.1]) {
        addBox(wg, len, 0.06, 0.10, 0, ty, 0, whiteTimberMat, false, false);
      }
      // Low slate-grey wooden kickplate wainscot at floor edges
      addBox(wg, len, 0.65, 0.12, 0, 0.34, 0, slateGreyMat);
      envGrp.add(wg);
    };

    // Wrap BOTH triangular exhibition wedges in full-height transparent glass!
    // NW Wedge outer + diagonal interior faces
    addGlazedWall(-HX, -HZ, HX - 3.6, -HZ, 10);
    addGlazedWall(-HX, -HZ, -HX, HZ - 1.9, 4);
    addGlazedWall(-HX, HZ - 1.9, HX - 3.6, -HZ, 10);
    // SE Wedge outer + diagonal interior faces
    addGlazedWall(-HX + 3.6, HZ, HX, HZ, 10);
    addGlazedWall(HX, -HZ + 1.9, HX, HZ, 4);
    addGlazedWall(-HX + 3.6, HZ, HX, -HZ + 1.9, 10);

    // =========================================================================
    // LAYER 7: INTERIOR — RODCHENKO'S WORKERS' CLUB & EXHIBITION VITRINES
    // =========================================================================
    const interior = this.layerGroups.interior;

    // 1) Rodchenko's Famous Workers' Club (NW Upper Gallery, Y = H1 + 0.24 m):
    // Iconic red-and-black long angled reading table + Constructivist geometric chairs!
    const clubY = H1 + 0.26;
    addBox(interior, 7.6, 0.78, 1.35, -7.8, clubY + 0.39, -3.2, darkSteelMat);
    addBox(interior, 7.7, 0.08, 1.42, -7.8, clubY + 0.80, -3.2, redTimberMat);
    // 6 Geometric Rodchenko straight-backed wooden reading chairs flanking the table
    for (let c = 0; c < 6; c++) {
      const cx = -10.8 + c * 1.2;
      addBox(interior, 0.44, 0.46, 0.44, cx, clubY + 0.23, -2.1, redTimberMat);
      addBox(interior, 0.44, 0.92, 0.06, cx, clubY + 0.46, -1.88, darkSteelMat);
    }
    // Rodchenko's Iconic Constructivist Chess Table & Revolving Red/Black Pedestal!
    addBox(interior, 1.1, 0.74, 1.1, -11.6, clubY + 0.37, -1.2, darkSteelMat);
    addBox(interior, 0.95, 0.06, 0.95, -11.6, clubY + 0.76, -1.2, whiteTimberMat);

    // 2) SE Gallery Exhibition Display Vitrines, Soviet Industrial Models & Warm Gallery Lighting!
    addBox(interior, 6.2, 1.05, 1.15, 7.8, clubY + 0.52, 3.2, whiteTimberMat);
    addBox(interior, 6.0, 0.95, 1.05, 7.8, clubY + 1.52, 3.2, glassMat, false, false);
    addBox(interior, 5.4, 1.05, 1.25, 8.2, 0.85, 3.0, redTimberMat);
    addBox(interior, 5.6, 1.05, 1.25, -8.2, 0.85, -3.0, whiteTimberMat);

    // Warm architectural pendant light rails glowing softly inside both glazed wedges
    for (const [lx, ly, lz] of [[-7.5, H1 + 3.4, -2.8], [7.5, H1 + 3.4, 2.8], [-7.5, 3.4, -2.8], [7.5, 3.4, 2.8]] as [number, number, number][]) {
      addBox(interior, 4.6, 0.10, 0.32, lx, ly, lz, this.glowMat, false, false);
      const pl = new THREE.PointLight('#ffd994', 6.5, 18, 1.8);
      pl.position.set(lx, ly - 0.8, lz);
      interior.add(pl);
      this.galleryLights.push(pl);
    }

    // Separate pavilion layers from the 175 m Paris site plane so SectionBox wraps ONLY the 29.5×11 m Pavilion!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'soviet-pavilion-1925-building';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing right at the foot of the SW open diagonal staircase
    this.scaleFigure = createHumanScaleFigure(-15.5, 0.0, 5.8);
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

  /** Constructivist Tectonic Exploded View: plinth → timber frame → diagonal stair → glazing → interior → crossed scissor louvers! */
  setExploded(v: number) {
    this.layerGroups.plinth.position.y = 0;
    this.layerGroups.interior.position.y = v * 1.4;
    this.layerGroups.structure.position.y = v * 3.0;
    this.layerGroups.stair.position.set(0, v * 5.2, 0);
    this.layerGroups.envelope.position.set(0, v * 2.2, v * 4.2);
    this.layerGroups.louvers.position.y = v * 8.6;
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      // Begin walk right at the SW foot of Melnikov's bisecting diagonal grand staircase!
      this.camera.position.set(-15.2, 1.9, 6.0);
      this.controls.target.set(4.5, 4.8, -1.8);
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
      target: new THREE.Vector3(...(target ?? [-1.0, 5.2, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowMat.emissiveIntensity = 1.2 + dusk * 2.0;
    for (const pl of this.galleryLights) {
      pl.intensity = 6.0 + dusk * 14.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(-31.0, 12.2, 27.5),
      target: new THREE.Vector3(-1.0, 5.8, 0),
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
          .addScaledVector(dir, fwd * 5.8 * dt)
          .addScaledVector(right, strafe * 5.8 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.9;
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

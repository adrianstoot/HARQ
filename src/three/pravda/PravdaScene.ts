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
  pbrChicagoBuffBrick,
  pbrClearPlateGlass,
  pbrMiesSteel,
  pbrRomanTravertine,
  pbrWhiteOakPanel,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Leningradskaya Pravda Newspaper Building (Sede del diario Pravda)
 * Architects: Vesnin Brothers (Aleksandr, Víktor & Leonid Vesnin) · 1924 · Strastnaya Square, Moscow
 *
 * Authentic Constructivist Micro-Tower & Media Machine Reconstruction:
 * - Exact 6.0 m × 6.0 m corner plot rising 6 stories (21.6 m) + steel radio lattice mast to 34.5 m.
 * - Exposed riveted steel structural skeleton with diagonal X-bracing, cantilevered 4th-floor press
 *   balcony & 6th-floor wrap-around broadcast gallery.
 * - Externalized transparent glazed panoramic elevator tower (2.2 × 2.2 × 24.8 m) exposing moving cab
 *   & cables alongside an internal open-riser steel staircase visible through floor-to-ceiling glazing.
 * - Vertical programmatic stratification: street-level newsstand kiosk, 2nd-floor public library,
 *   3rd–5th floor glowing editorial & telegraph rooms, 6th-floor communications deck.
 * - Integrated Constructivist media apparatus: illuminated «ЛЕНИНГРАДСКАЯ ПРАВДА» signboard, public
 *   circular clock dial (1.75 m), rotating rooftop bulletin frame, sky searchlight & lattice radio mast.
 */

export const PRAVDA_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Plaza Strastnaya (Moscú), tranvía y manzanas', en: '01 · Strastnaya Square (Moscow), tramway & corner blocks' },
  { key: 'structure', es: '02 · Esqueleto metálico 6 × 6 m (6 plantas y balcones)', en: '02 · 6 × 6 m exposed steel skeleton (6 stories & balconies)' },
  { key: 'elevator', es: '03 · Torre acristalada del ascensor y escalera abierta', en: '03 · External glazed elevator shaft & open steel stair' },
  { key: 'envelope', es: '04 · Carpintería industrial, vidrio continuo y quiosco', en: '04 · Industrial steel-sash glazing & street newsstand' },
  { key: 'interior', es: '05 · Programa vertical: hemeroteca, redacción y luz', en: '05 · Vertical program: library, newsrooms & lighting' },
  { key: 'media', es: '06 · Rótulo «ЛЕНИНГРАДСКАЯ ПРАВДА» y reloj público', en: '06 · «ЛЕНИНГРАДСКАЯ ПРАВДА» fascia sign & public clock' },
  { key: 'crown', es: '07 · Mástil de radio en celosía, reflector y megafonía', en: '07 · Lattice radio mast, searchlight & loudspeakers' },
];

export const PRAVDA_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Torre-máquina constructivista 6 × 6 m (vista 3/4)',
    labelEn: '6 × 6 m Constructivist media micro-tower (3/4 view)',
    pos: [29.5, 16.5, 33.0],
    lookAt: [-0.4, 15.8, 0],
    detailEs: 'En un solar mínimo de 6 × 6 metros, los hermanos Vesnin condensan quiosco, hemeroteca, redacción, ascensor panorámico, reloj, reflector y torre de radio en un manifiesto tectónico.',
    detailEn: 'On a tiny 6 × 6 m corner plot, the Vesnin Brothers stack newsstand, library, editorial floors, glazed lift, clock, searchlight, and radio mast into one transparent machine.',
  },
  {
    id: 'kiosk',
    labelEs: 'Planta baja: quiosco de prensa y acceso (1,70 m)',
    labelEn: 'Ground floor: street newsstand & corner entry (1.70 m)',
    pos: [9.2, 1.85, 10.6],
    lookAt: [0, 3.6, 0],
    detailEs: 'La fachada de planta baja se abre directamente a la acera con marquesina metálica, vitrinas iluminadas de periódicos y acceso inmediato al ascensor acristalado.',
    detailEn: 'The street level engages Moscow pedestrians directly through a cantilevered steel awning, glowing newspaper vitrines, and immediate access to the glass lift.',
  },
  {
    id: 'elevator',
    labelEs: 'Torre exterior acristalada del ascensor panorámico',
    labelEn: 'Externalized transparent elevator shaft & mechanics',
    pos: [-13.5, 12.2, 11.5],
    lookAt: [-3.8, 12.5, 0],
    detailEs: 'Frente a la ocultación clásica de las instalaciones, el movimiento mecánico de la cabina bermellón y sus contrapesos se exhibe como fachada dinámica hacia la calle.',
    detailEn: 'Turning vertical circulation into kinetic architecture, the fully glazed 24.8 m shaft exhibits the moving vermilion lift cab and cables to the city square.',
  },
  {
    id: 'media-crown',
    labelEs: 'Coronación mediática: rótulo, reloj y reflector',
    labelEn: 'Media crown: news signboard, public clock & searchlight',
    pos: [15.5, 25.0, 17.5],
    lookAt: [0.0, 22.8, 0],
    detailEs: 'Reloj circular público de 1,75 m, marquesina luminosa «ЛЕНИНГРАДСКАЯ ПРАВДА», reflector nocturno orientable y celosía de radiotelegrafía integrados en la estructura.',
    detailEn: 'A 1.75 m circular station clock, illuminated «ЛЕНИНГРАДСКАЯ ПРАВДА» fascia sign, rooftop sky searchlight, and radio lattice mast fused seamlessly with the frame.',
  },
  {
    id: 'newsroom',
    labelEs: 'Interior transparente: hemeroteca y salas de redacción',
    labelEn: 'Transparent interior: library shelves & editorial rooms',
    pos: [7.8, 9.2, 8.6],
    lookAt: [0, 8.8, 0],
    detailEs: 'Los cruces metálicos en diagonal y las mesas de redacción iluminadas convierten todo el edificio en un escaparate nocturno de la prensa moderna.',
    detailEn: 'Exposed diagonal steel wind bracing, library bookshelves, and warm editorial desks turn the entire 6-story glass prism into an illuminated news showcase.',
  },
  {
    id: 'street-corner',
    labelEs: 'Escala urbana frente a la Moscú neoclásica y el tranvía',
    labelEn: 'Urban scale against neoclassical Moscow & tramway',
    pos: [-16.0, 2.2, 24.0],
    lookAt: [0, 12.0, 0],
    detailEs: 'Contraste radical entre las fachadas históricas de ladrillo y estuco de tres pisos y la ligereza industrial de acero, vidrio y señalética de 1924.',
    detailEn: 'Radical dialogue between historic 3-story Moscow stucco and brick blocks and the lightweight 1924 Constructivist steel-and-glass urban infill.',
  },
  {
    id: 'plan-corner',
    labelEs: 'Planta cenital del solar de 6 × 6 m en esquina',
    labelEn: 'Aerial view of the tight 6 × 6 m corner plot',
    pos: [8, 52, 26],
    lookAt: [0, 6, 0],
    detailEs: 'Muestra la extrema compacidad del solar cuadrangular de 36 m² multiplicado verticalmente en seis niveles funcionales y una azotea de comunicaciones.',
    detailEn: 'Demonstrates the extreme compactness of the 36 m² corner site multiplied vertically into six glass levels and a telecommunications roof deck.',
  },
];

/** Constructivist Cyrillic Newspaper Signboard Texture («ЛЕНИНГРАДСКАЯ ПРАВДА») */
function createPravdaSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#14161a';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = '#d8d1c2';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 1008, 176);
  ctx.fillStyle = '#b9261c';
  ctx.fillRect(16, 16, 54, 160);
  ctx.fillStyle = '#f2ead9';
  ctx.font = '900 56px "Arial Black", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ЛЕНИНГРАДСКАЯ ПРАВДА', 540, 98);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Public Station Clock Dial Texture (1.75 m circular clock on 6th floor) */
function createClockDialTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const R = S / 2;
  ctx.fillStyle = '#f3ecdc';
  ctx.beginPath(); ctx.arc(R, R, R - 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1c1e22';
  ctx.lineWidth = 18;
  ctx.beginPath(); ctx.arc(R, R, R - 14, 0, Math.PI * 2); ctx.stroke();

  // Bold Constructivist radial hour ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const isCard = i % 3 === 0;
    const r0 = isCard ? R - 76 : R - 56;
    const r1 = R - 26;
    ctx.strokeStyle = isCard ? '#b9261c' : '#1c1e22';
    ctx.lineWidth = isCard ? 16 : 9;
    ctx.beginPath();
    ctx.moveTo(R + Math.cos(a) * r0, R + Math.sin(a) * r0);
    ctx.lineTo(R + Math.cos(a) * r1, R + Math.sin(a) * r1);
    ctx.stroke();
  }
  // Clock hands set cleanly to 10:10
  ctx.strokeStyle = '#16181c';
  ctx.lineCap = 'round';
  ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(R, R); ctx.lineTo(R - 92, R - 64); ctx.stroke();
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(R, R); ctx.lineTo(R + 132, R - 82); ctx.stroke();
  ctx.fillStyle = '#b9261c';
  ctx.beginPath(); ctx.arc(R, R, 18, 0, Math.PI * 2); ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Cobblestone street PBR for Moscow Strastnaya Square */
function createCornerCobblePbr(): THREE.MeshStandardMaterial {
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5c5954';
  ctx.fillRect(0, 0, S, S);
  let seed = 6214;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const rows = 30, cols = 18;
  const rh = S / rows, cw = S / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const t = 104 + Math.floor(rnd() * 38);
      ctx.fillStyle = `rgb(${t + 3},${t},${t - 3})`;
      ctx.fillRect(k * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(22, 22);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.85, metalness: 0.04 });
}

/** Historic 1920s Moscow 3-story stucco/brick neighbor façade */
function createNeighborFacade(wallHex: string, trimHex: string): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 16, 1024, 22);
  ctx.fillRect(0, 344, 1024, 12);
  const rowsY = [72, 198, 378];
  const rowH = [86, 94, 96];
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 12; i++) {
      const wx = 24 + i * 83;
      const wy = rowsY[r];
      const wh = rowH[r];
      ctx.fillStyle = trimHex;
      ctx.fillRect(wx - 4, wy - 7, 50, wh + 12);
      ctx.fillStyle = '#252a32';
      ctx.fillRect(wx, wy, 42, wh);
      ctx.fillStyle = '#d4ccb8';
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

export class PravdaScene implements ArchvizSceneController {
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
  private roomLights: THREE.PointLight[] = [];
  private signMat!: THREE.MeshStandardMaterial;
  private clockMat!: THREE.MeshStandardMaterial;
  private lampGlowMat!: THREE.MeshStandardMaterial;
  private searchLensMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 35, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#1f2836');
    this.scene.fog = new THREE.FogExp2('#b6c2cf', 0.0022);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.14, 520);
    this.camera.position.set(29.5, 16.5, 33.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(-0.4, 15.8, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 160;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.65,
      envIntensity: 0.65,
    });
    this.env.sunLight.position.set(44, 48, 38);
    this.env.sunLight.shadow.camera.left = -36;
    this.env.sunLight.shadow.camera.right = 36;
    this.env.sunLight.shadow.camera.top = 38;
    this.env.sunLight.shadow.camera.bottom = -20;
    this.env.sunLight.shadow.camera.far = 180;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of PRAVDA_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res 1024px Procedural PBR Materials
    const cobbleMat = createCornerCobblePbr();
    const steelMat = pbrMiesSteel({ color: '#24282e', repeatX: 2, repeatY: 4, roughness: 0.38, metalness: 0.80, seed: 501 });
    const lightSteelMat = pbrMiesSteel({ color: '#8f98a2', repeatX: 1, repeatY: 4, roughness: 0.32, metalness: 0.86, seed: 502 });
    const slabMat = pbrArchConcrete({ base: '#a6a298', repeatX: 2, repeatY: 2, roughness: 0.84, tieHoles: false, seed: 503 });
    const stoneCurbMat = pbrRomanTravertine({ repeatX: 4, repeatY: 1, seed: 504 });
    stoneCurbMat.color = new THREE.Color('#beb6a6');
    const oakMat = pbrWhiteOakPanel({ repeatX: 2, repeatY: 1, panelsX: 4, tint: '#9e754a', seed: 505 });
    const brickMat = pbrChicagoBuffBrick({ repeatX: 6, repeatY: 4, seed: 506 });
    brickMat.color = new THREE.Color('#9e684e');
    const glassMat = pbrClearPlateGlass();
    const vermilionMat = new THREE.MeshStandardMaterial({ color: '#b9261c', roughness: 0.38, metalness: 0.14 });
    const tramCreamMat = new THREE.MeshStandardMaterial({ color: '#dfd6c2', roughness: 0.48, metalness: 0.08 });
    const tramRedMat = new THREE.MeshStandardMaterial({ color: '#8f261e', roughness: 0.44, metalness: 0.12 });

    const signTex = createPravdaSignTexture();
    this.signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: new THREE.Color('#ffe8be'),
      emissiveIntensity: 0.22,
      roughness: 0.48,
      metalness: 0.06,
    });
    const clockTex = createClockDialTexture();
    this.clockMat = new THREE.MeshStandardMaterial({
      map: clockTex,
      emissiveMap: clockTex,
      emissive: new THREE.Color('#fff2d2'),
      emissiveIntensity: 0.26,
      roughness: 0.42,
    });
    this.lampGlowMat = new THREE.MeshStandardMaterial({
      color: '#fff1cc',
      emissive: new THREE.Color('#ffd380'),
      emissiveIntensity: 1.35,
      roughness: 0.25,
    });
    this.searchLensMat = new THREE.MeshStandardMaterial({
      color: '#fff8e2',
      emissive: new THREE.Color('#ffe6a6'),
      emissiveIntensity: 2.2,
      roughness: 0.15,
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
    // LAYER 1: SITE — STRASTNAYA SQUARE CORNER, TRAMWAY & MOSCOW NEIGHBORS
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'sede-pravda');
    if (satBase) site.add(satBase);

    // Moscow cobblestone avenue & corner sidewalk platform
    addBox(site, 180, 0.24, 180, 0, -0.14, 0, cobbleMat, false, true);
    // Corner pedestrian sidewalk island supporting the 6×6 m plot + neighboring historic yards
    addBox(site, 96, 0.20, 72, -6, 0.08, -32, stoneCurbMat, false, true);

    // Grooved East–West tram tracks passing cleanly along the South street front (Z = +12.5 m)
    for (const tz of [10.8, 12.3, 14.8, 16.3]) {
      addBox(site, 165, 0.04, 0.12, 0, 0.02, tz, lightSteelMat, false, true);
    }
    // Vintage 1920s Moscow electric tram gliding past the Pravda newsstand!
    const tram = new THREE.Group();
    tram.position.set(16.5, 0.06, 15.55);
    addBox(tram, 10.6, 0.65, 2.25, 0, 0.52, 0, steelMat);
    addBox(tram, 11.0, 1.05, 2.40, 0, 1.30, 0, tramRedMat);
    addBox(tram, 10.8, 1.15, 2.34, 0, 2.38, 0, tramCreamMat);
    addBox(tram, 10.0, 0.90, 2.38, 0, 2.38, 0, glassMat, false, false);
    addBox(tram, 11.2, 0.24, 2.46, 0, 3.08, 0, steelMat);
    addStrut(tram, new THREE.Vector3(0, 3.2, 0), new THREE.Vector3(0.6, 4.75, 0), 0.04, 0.04, lightSteelMat);
    addStrut(tram, new THREE.Vector3(0, 3.2, 0), new THREE.Vector3(-0.6, 4.75, 0), 0.04, 0.04, lightSteelMat);
    addBox(tram, 0.06, 0.05, 1.4, 0, 4.78, 0, lightSteelMat);
    site.add(tram);

    // Flanking Historic Moscow Neoclassical & Red-Brick Street Blocks (leaving clean iron-gate courtyards!)
    const ochreBlockMat = createNeighborFacade('#cbb996', '#e6decb');
    const brickBlockMat = createNeighborFacade('#94624c', '#c7baa6');
    const slateRoofMat = pbrMiesSteel({ color: '#454d52', repeatX: 4, repeatY: 2, roughness: 0.64, metalness: 0.3, seed: 509 });

    const addStreetNeighbor = (bx: number, bz: number, bw: number, bh: number, bd: number, mat: THREE.Material) => {
      addBox(site, bw, bh, bd, bx, bh / 2 + 0.16, bz, mat, true, true);
      addBox(site, bw + 0.6, 0.55, bd + 0.6, bx, bh + 0.42, bz, stoneCurbMat, true, true);
      addBox(site, bw - 1.2, 0.95, bd - 1.2, bx, bh + 1.15, bz, slateRoofMat, true, true);
    };
    // West neoclassical block behind the glazed elevator flank
    addStreetNeighbor(-30, -14, 34, 14.2, 18, ochreBlockMat);
    // East historic Moscow red-brick block across the narrow side lane
    addStreetNeighbor(28, -14, 32, 14.8, 18, brickBlockMat);
    // Distant background block across the North courtyard
    addStreetNeighbor(0, -52, 62, 15.5, 20, ochreBlockMat);
    // Historic stone gate piers linking the Pravda infill to its neighbors
    for (const gx of [-11.5, -7.2, 7.6, 11.4]) {
      addBox(site, 0.72, 3.4, 0.72, gx, 1.85, -3.5, stoneCurbMat);
      addBox(site, 0.86, 0.24, 0.86, gx, 3.65, -3.5, stoneCurbMat);
    }
    addBox(site, 3.8, 2.4, 0.10, -9.35, 1.4, -3.5, steelMat);
    addBox(site, 3.4, 2.4, 0.10, 9.5, 1.4, -3.5, steelMat);

    // Street trees behind the corner courtyards (keeping the 6×6 m tower silhouette razor-clear!)
    for (const [tx, tz, th, sd] of [[-12, -26, 10.2, 551], [14, -26, 10.6, 552], [-42, 6, 11.0, 553]] as [number, number, number, number][]) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: STRUCTURE — EXACT 6.0 × 6.0 m EXPOSED STEEL SKELETON (6 STORIES)
    // =========================================================================
    const struct = this.layerGroups.structure;
    const W = 6.0;
    const HALF = W / 2; // ±3.0 m
    const FL_H = 3.55;
    const FLOORS = 6;
    const ROOF_Y = FLOORS * FL_H; // 21.30 m main cornice + 3.2 m open roof gantry = 24.5 m!

    // Granite foundation plinth (6.4 × 6.4 m)
    addBox(struct, 6.4, 0.30, 6.4, 0, 0.15, 0, stoneCurbMat, true, true);

    // 4 Corner H-Columns + 4 Mid-Span Perimeter Columns rising full height + rooftop open gantry!
    const colPts: [number, number][] = [
      [-HALF, -HALF], [0, -HALF], [HALF, -HALF],
      [-HALF, 0],                 [HALF, 0],
      [-HALF, HALF],  [0, HALF],  [HALF, HALF],
    ];
    for (const [cx, cz] of colPts) {
      const isCorner = Math.abs(cx) === HALF && Math.abs(cz) === HALF;
      const hCol = isCorner ? ROOF_Y + 3.4 : ROOF_Y;
      addBox(struct, isCorner ? 0.28 : 0.20, hCol, isCorner ? 0.28 : 0.20, cx, 0.28 + hCol / 2, cz, steelMat);
    }

    // 6 Horizontal Perimeter Floor Spandrel I-Beams + Open Roof Gantry Frame!
    for (let f = 1; f <= FLOORS; f++) {
      const fy = 0.28 + f * FL_H;
      addBox(struct, W + 0.24, 0.32, 0.26, 0, fy, HALF, steelMat);
      addBox(struct, W + 0.24, 0.32, 0.26, 0, fy, -HALF, steelMat);
      addBox(struct, 0.26, 0.32, W + 0.24, HALF, fy, 0, steelMat);
      addBox(struct, 0.26, 0.32, W + 0.24, -HALF, fy, 0, steelMat);
    }
    // Open Rooftop Steel Portal Gantry (+24.7 m) carrying radio mast, searchlight & rotating board!
    const gantryY = 0.28 + ROOF_Y + 3.4;
    addBox(struct, W + 0.26, 0.28, 0.26, 0, gantryY, HALF, steelMat);
    addBox(struct, W + 0.26, 0.28, 0.26, 0, gantryY, -HALF, steelMat);
    addBox(struct, 0.26, 0.28, W + 0.26, HALF, gantryY, 0, steelMat);
    addBox(struct, 0.26, 0.28, W + 0.26, -HALF, gantryY, 0, steelMat);

    // Diagonal Steel Wind-Bracing X-Straps in the South-West and North-East bays (authentic Vesnin drawing!)
    for (let f = 1; f < FLOORS - 1; f++) {
      const y0 = 0.28 + f * FL_H;
      const y1 = y0 + FL_H;
      addStrut(struct, new THREE.Vector3(-HALF + 0.1, y0, HALF - 0.18), new THREE.Vector3(0, y1, HALF - 0.18), 0.11, 0.08, steelMat);
      addStrut(struct, new THREE.Vector3(0, y0, HALF - 0.18), new THREE.Vector3(-HALF + 0.1, y1, HALF - 0.18), 0.11, 0.08, steelMat);
    }

    // Cantilevered 4th-Floor Press Balcony (projecting East at Y = 0.28 + 4 * FL_H = 14.48 m)
    const b4Y = 0.28 + 4 * FL_H;
    addBox(struct, 2.2, 0.20, 3.4, HALF + 1.05, b4Y, 1.3, steelMat);
    addBox(struct, 2.2, 0.05, 0.05, HALF + 1.05, b4Y + 1.05, 2.96, steelMat);
    addBox(struct, 2.2, 0.05, 0.05, HALF + 1.05, b4Y + 1.05, -0.36, steelMat);
    addBox(struct, 0.05, 0.05, 3.36, HALF + 2.12, b4Y + 1.05, 1.3, steelMat);
    for (const bz of [-0.36, 1.3, 2.96]) {
      addBox(struct, 0.05, 1.05, 0.05, HALF + 2.12, b4Y + 0.52, bz, steelMat);
    }

    // 6th-Floor Wrap-Around Steel Broadcast Gallery (projecting South & East at Y = 0.28 + 5 * FL_H = 18.03 m)
    const b5Y = 0.28 + 5 * FL_H;
    addBox(struct, W + 2.6, 0.22, 1.55, 0.5, b5Y, HALF + 0.72, steelMat);
    addBox(struct, 1.55, 0.22, W + 1.55, HALF + 0.72, b5Y, 0.0, steelMat);
    // Gallery tubular guardrail
    addBox(struct, W + 2.6, 0.05, 0.05, 0.5, b5Y + 1.08, HALF + 1.46, steelMat);
    addBox(struct, W + 2.6, 0.04, 0.04, 0.5, b5Y + 0.56, HALF + 1.46, steelMat);
    addBox(struct, 0.05, 0.05, W + 2.2, HALF + 1.46, b5Y + 1.08, 0.35, steelMat);
    for (let px = -2.8; px <= 4.4; px += 1.44) {
      addBox(struct, 0.05, 1.08, 0.05, px, b5Y + 0.54, HALF + 1.46, steelMat);
    }

    // =========================================================================
    // LAYER 3: ELEVATOR — EXTERNALIZED PANORAMIC GLAZED LIFT TOWER & OPEN STAIR
    // =========================================================================
    const elev = this.layerGroups.elevator;
    // Attached cleanly to the West flank (X = -4.25 m, Z = +1.7 m, footprint 2.3 × 2.3 m, rising to Y = 24.9 m!)
    const ex = -4.25, ez = 1.7, ew = 2.3, eh = 24.8;
    // 4 Corner Steel Cage Columns + Horizontal Shaft Collars every 2.4 m
    for (const dx of [-ew / 2, ew / 2]) {
      for (const dz of [-ew / 2, ew / 2]) {
        addBox(elev, 0.16, eh, 0.16, ex + dx, 0.28 + eh / 2, ez + dz, steelMat);
      }
    }
    for (let sy = 2.6; sy <= eh; sy += 2.6) {
      addBox(elev, ew + 0.08, 0.12, 0.12, ex, sy, ez + ew / 2, steelMat);
      addBox(elev, ew + 0.08, 0.12, 0.12, ex, sy, ez - ew / 2, steelMat);
      addBox(elev, 0.12, 0.12, ew + 0.08, ex - ew / 2, sy, ez, steelMat);
    }
    // Full-Height Panoramic Glass Elevator Enclosure + Top Machine Hood
    addBox(elev, ew - 0.12, eh - 0.4, ew - 0.12, ex, 0.28 + eh / 2, ez, glassMat, false, false);
    addBox(elev, ew + 0.2, 0.45, ew + 0.2, ex, 0.28 + eh + 0.2, ez, steelMat);
    // Twin Steel Lift Guide Rails + Hoist Cables + Illuminated Vermilion Lift Cab at Floor 3 (Y = 11.4 m)!
    addBox(elev, 0.08, eh - 0.6, 0.08, ex, 0.28 + eh / 2, ez - 0.85, lightSteelMat);
    addBox(elev, 0.08, eh - 0.6, 0.08, ex, 0.28 + eh / 2, ez + 0.85, lightSteelMat);
    addBox(elev, 1.75, 2.45, 1.75, ex, 11.4, ez, vermilionMat);
    addBox(elev, 1.55, 1.55, 1.82, ex, 11.55, ez, this.lampGlowMat, false, false);

    // Internal Open-Riser Diagonal Steel Staircase zig-zagging across all 6 stories inside the glass prism!
    for (let f = 0; f < FLOORS - 1; f++) {
      const yBase = 0.30 + f * FL_H;
      const even = f % 2 === 0;
      const steps = 14;
      for (let st = 0; st < steps; st++) {
        const t = st / (steps - 1);
        const sx = even ? -2.2 + t * 3.6 : 1.4 - t * 3.6;
        const sy = yBase + 0.22 + t * (FL_H - 0.32);
        addBox(elev, 0.28, 0.05, 1.15, sx, sy, -1.75, steelMat, true, true);
      }
      addStrut(
        elev,
        new THREE.Vector3(even ? -2.25 : 1.45, yBase + 0.15, -1.18),
        new THREE.Vector3(even ? 1.45 : -2.25, yBase + FL_H - 0.1, -1.18),
        0.12, 0.05, steelMat,
      );
    }

    // =========================================================================
    // LAYER 4: ENVELOPE — INDUSTRIAL STEEL-SASH CURTAIN GLAZING & NEWSSTAND
    // =========================================================================
    const envGrp = this.layerGroups.envelope;
    // Continuous recessed plate glass wrapping all 6 stories (X, Z = ±2.88 m)
    addBox(envGrp, W - 0.24, ROOF_Y - 0.3, W - 0.24, 0, 0.28 + ROOF_Y / 2, 0, glassMat, false, false);

    // Fine horizontal window transoms & vertical industrial steel mullions on all 4 facades (InstancedMesh!)
    const mulGeo = new THREE.BoxGeometry(0.055, ROOF_Y - 0.4, 0.055);
    const mulPts: [number, number][] = [];
    for (const m of [-2.0, -1.0, 1.0, 2.0]) {
      mulPts.push([m, HALF - 0.08], [m, -HALF + 0.08], [HALF - 0.08, m], [-HALF + 0.08, m]);
    }
    const mulInst = new THREE.InstancedMesh(mulGeo, steelMat, mulPts.length);
    const dm = new THREE.Object3D();
    mulPts.forEach(([mx, mz], idx) => {
      dm.position.set(mx, 0.28 + ROOF_Y / 2, mz);
      dm.updateMatrix();
      mulInst.setMatrixAt(idx, dm.matrix);
    });
    mulInst.instanceMatrix.needsUpdate = true;
    envGrp.add(mulInst);

    // Horizontal glazing transoms at mid-window height on each floor
    for (let f = 0; f < FLOORS; f++) {
      for (const hFrac of [0.34, 0.68]) {
        const ty = 0.28 + (f + hFrac) * FL_H;
        addBox(envGrp, W - 0.1, 0.05, 0.06, 0, ty, HALF - 0.08, steelMat, false, false);
        addBox(envGrp, W - 0.1, 0.05, 0.06, 0, ty, -HALF + 0.08, steelMat, false, false);
        addBox(envGrp, 0.06, 0.05, W - 0.1, HALF - 0.08, ty, 0, steelMat, false, false);
        addBox(envGrp, 0.06, 0.05, W - 0.1, -HALF + 0.08, ty, 0, steelMat, false, false);
      }
    }

    // Ground-Floor Street Newsstand Canopy & Recessed Corner Entrance Portal
    addBox(envGrp, 3.8, 0.16, 1.45, 1.2, 3.35, HALF + 0.72, steelMat);
    addBox(envGrp, 1.45, 0.16, 3.4, HALF + 0.72, 3.35, 1.2, steelMat);
    addBox(envGrp, 1.4, 2.55, 0.10, 1.85, 1.56, HALF + 0.04, steelMat);

    // =========================================================================
    // LAYER 5: INTERIOR — VERTICAL PROGRAM: KIOSK, LIBRARY & EDITORIAL FLOORS
    // =========================================================================
    const interior = this.layerGroups.interior;
    // 6 Concrete Structural Floor Plates + Roof Deck
    for (let f = 0; f <= FLOORS; f++) {
      const fy = 0.30 + f * FL_H;
      addBox(interior, W - 0.28, 0.22, W - 0.28, 0, fy, 0, slabMat, true, true);
    }

    // Floor 1 (Ground): Newspaper Kiosk Display Rack & Street Counter
    addBox(interior, 3.6, 1.05, 0.85, -0.4, 0.92, 1.75, oakMat);
    addBox(interior, 3.2, 0.45, 0.42, -0.4, 1.65, 1.85, this.lampGlowMat, false, false);

    // Floor 2: Public Reading Room & Press Library (bookshelves + reading table)
    const f2Y = 0.30 + FL_H;
    addBox(interior, 4.6, 2.6, 0.45, 0, f2Y + 1.4, -2.55, oakMat);
    addBox(interior, 3.4, 0.78, 1.25, 0.2, f2Y + 0.48, 0.8, oakMat);

    // Floors 3–5: Editorial & Telegraph Rooms (desks, drafting tables & suspended editorial lamps)
    for (const fl of [2, 3, 4]) {
      const fy = 0.30 + fl * FL_H;
      addBox(interior, 3.8, 0.76, 1.15, 0.2, fy + 0.48, 1.1, oakMat);
      addBox(interior, 2.8, 0.76, 0.95, 0.6, fy + 0.48, -0.4, oakMat);
      // Warm glowing ceiling strip inside each editorial floor
      addBox(interior, 3.8, 0.08, 0.55, 0, fy + FL_H - 0.24, 0.5, this.lampGlowMat, false, false);
      const pl = new THREE.PointLight('#ffd58c', 5.5, 14, 1.85);
      pl.position.set(0.2, fy + 2.3, 0.4);
      interior.add(pl);
      this.roomLights.push(pl);
    }

    // Floor 6: Enclosed Radio & Editorial Dispatch Cabin set back behind the wrap-around gallery
    const f5Y = 0.30 + 5 * FL_H;
    addBox(interior, 4.4, FL_H - 0.2, 4.4, -0.5, f5Y + FL_H / 2, -0.5, brickMat);

    // =========================================================================
    // LAYER 6: MEDIA — «ЛЕНИНГРАДСКАЯ ПРАВДА» SIGNBOARD & PUBLIC STATION CLOCK
    // =========================================================================
    const media = this.layerGroups.media;

    // 1) Illuminated Cyrillic Fascia Signboard wrapping the 6th-Floor Gallery Front (South & East faces!)
    const signY = b5Y + 0.45;
    // South-facing main banner (6.8 m wide × 1.18 m tall)
    addBox(media, 6.9, 1.24, 0.16, 0.5, signY, HALF + 1.56, steelMat);
    const sFace = new THREE.Mesh(new THREE.PlaneGeometry(6.72, 1.10), this.signMat);
    sFace.position.set(0.5, signY, HALF + 1.66);
    media.add(sFace);
    // East-facing secondary banner (6.4 m wide × 1.18 m tall)
    addBox(media, 0.16, 1.24, 6.5, HALF + 1.56, signY, 0.2, steelMat);
    const eFace = new THREE.Mesh(new THREE.PlaneGeometry(6.32, 1.10), this.signMat);
    eFace.rotation.y = Math.PI / 2;
    eFace.position.set(HALF + 1.66, signY, 0.2);
    media.add(eFace);

    // 2) Authentic 1.75 m Circular Public Station Clock mounted on the 6th-Floor South Facade!
    const clockY = b5Y + 2.35;
    const clockDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.28, 32), steelMat);
    clockDrum.rotation.x = Math.PI / 2;
    clockDrum.position.set(-1.35, clockY, HALF + 0.25);
    clockDrum.castShadow = true;
    media.add(clockDrum);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.86, 32), this.clockMat);
    clockFace.position.set(-1.35, clockY, HALF + 0.40);
    media.add(clockFace);

    // 3) Rotating Constructivist Agitprop Bulletin Frame on Rooftop Gantry (West-North side)
    addBox(media, 0.14, 3.8, 0.14, -1.6, 0.28 + ROOF_Y + 1.8, -1.4, lightSteelMat);
    addBox(media, 2.8, 1.9, 0.12, -1.6, 0.28 + ROOF_Y + 2.2, -1.4, vermilionMat);

    // =========================================================================
    // LAYER 7: CROWN — LATTICE RADIO MAST, SKY SEARCHLIGHT & LOUDSPEAKERS
    // =========================================================================
    const crown = this.layerGroups.crown;

    // 1) Tapered Riveted Steel Lattice Radio Tower rising from Roof Gantry (+24.7 m) up to +35.2 m!
    const mBaseY = gantryY;
    const mH = 10.4;
    const mBays = 6;
    const mBayH = mH / mBays;
    const mCx = -0.6, mCz = -0.4;
    const mastPt = (lvl: number, sx: number, sz: number) => {
      const f = lvl / mBays;
      const r = 1.05 * (1 - f * 0.72);
      return new THREE.Vector3(mCx + sx * r, mBaseY + lvl * mBayH, mCz + sz * r);
    };
    const mCorners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const [sx, sz] of mCorners) {
      addStrut(crown, mastPt(0, sx, sz), mastPt(mBays, sx, sz), 0.11, 0.11, steelMat);
    }
    for (let l = 0; l < mBays; l++) {
      for (let c = 0; c < 4; c++) {
        const [sx0, sz0] = mCorners[c];
        const [sx1, sz1] = mCorners[(c + 1) % 4];
        const a0 = mastPt(l, sx0, sz0), b0 = mastPt(l, sx1, sz1);
        const a1 = mastPt(l + 1, sx0, sz0), b1 = mastPt(l + 1, sx1, sz1);
        addStrut(crown, a0, b0, 0.07, 0.07, steelMat);
        addStrut(crown, a0, b1, 0.06, 0.06, steelMat);
        addStrut(crown, b0, a1, 0.06, 0.06, steelMat);
      }
    }
    // Apex cross-yardarms & red aviation warning beacon
    addBox(crown, 3.6, 0.06, 0.06, mCx, mBaseY + mH - 0.8, mCz, lightSteelMat);
    addBox(crown, 0.06, 0.06, 2.8, mCx, mBaseY + mH - 1.6, mCz, lightSteelMat);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 2.2, 8), lightSteelMat);
    spire.position.set(mCx, mBaseY + mH + 1.1, mCz);
    crown.add(spire);

    // 2) Iconic Constructivist Rooftop Sky Searchlight Drum on Swivel Yoke (SE corner of gantry!)
    const slX = 1.9, slY = gantryY + 0.14, slZ = 1.9;
    addBox(crown, 0.9, 0.35, 0.9, slX, slY + 0.18, slZ, steelMat);
    addBox(crown, 0.12, 1.15, 0.12, slX - 0.52, slY + 0.85, slZ, steelMat);
    addBox(crown, 0.12, 1.15, 0.12, slX + 0.52, slY + 0.85, slZ, steelMat);
    const slDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.95, 24), steelMat);
    slDrum.position.set(slX, slY + 1.32, slZ);
    slDrum.rotation.set(0.65, 0.45, 0);
    slDrum.castShadow = true;
    crown.add(slDrum);
    const slLens = new THREE.Mesh(new THREE.CircleGeometry(0.60, 24), this.searchLensMat);
    slLens.position.set(slX + 0.18, slY + 1.68, slZ + 0.38);
    slLens.lookAt(slX + 5, slY + 9, slZ + 10);
    crown.add(slLens);

    // 3) Pair of Constructivist Acoustic Broadcast Loudspeakers on the 6th-Floor Gallery Corner
    for (const ang of [0.35, 1.15]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 16, 1, true), vermilionMat);
      horn.position.set(HALF + 1.38, b5Y + 1.38, HALF + 1.38);
      horn.rotation.set(Math.PI / 2.2, 0, -ang);
      crown.add(horn);
    }

    // Separate tower from 180 m site plane so SectionBox wraps ONLY the 6×6 m Pravda Tower!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'pravda-tower-building';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on the corner sidewalk beside the street newsstand
    this.scaleFigure = createHumanScaleFigure(4.2, 0.18, 5.4);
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

  /** Constructivist Tectonic Exploded View: steel skeleton → interior plates → glazing → elevator tower → media signs → radio crown! */
  setExploded(v: number) {
    this.layerGroups.structure.position.set(0, 0, 0);
    this.layerGroups.interior.position.set(0, v * 2.2, 0);
    this.layerGroups.envelope.position.set(v * 3.8, v * 1.4, v * 3.8);
    this.layerGroups.elevator.position.set(-v * 5.2, v * 2.0, 0);
    this.layerGroups.media.position.set(v * 2.4, v * 6.0, v * 4.5);
    this.layerGroups.crown.position.set(0, v * 9.5, 0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(8.5, 1.82, 11.2);
      this.controls.target.set(-0.5, 6.2, 0);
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
      target: new THREE.Vector3(...(target ?? [-0.5, 13.5, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.signMat.emissiveIntensity = 0.22 + dusk * 1.15;
    this.clockMat.emissiveIntensity = 0.26 + dusk * 1.1;
    this.lampGlowMat.emissiveIntensity = 1.3 + dusk * 2.0;
    this.searchLensMat.emissiveIntensity = 2.0 + dusk * 3.0;
    for (const pl of this.roomLights) {
      pl.intensity = 5.0 + dusk * 13.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(29.5, 16.5, 33.0),
      target: new THREE.Vector3(-0.4, 15.8, 0),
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

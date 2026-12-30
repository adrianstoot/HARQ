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
 * Lenin Tribune (Tribuna para Lenin · Proun 85)
 * Architect: El Lissitzky · 1920–1924 (UNOVIS / VKhUTEMAS · Moscow proposal)
 *
 * Authentic Constructivist Structural & Engineering Reconstruction:
 * - Monumental 3-step granite plinth + 5.6 × 5.6 × 5.4 m board-formed concrete counterweight cube.
 * - 45°-inclined open riveted steel spatial lattice truss (4 heavy corner chords, cross-braced
 *   Pratt/Warren diagonals on all 4 faces, bolted steel gusset plates & internal frame rings).
 * - Diagonal mechanical lift guide rails, glazed steel elevator carriage, overhead pulley sheave
 *   & wire hoist cables running along the structural spine + steel service stair beneath.
 * - Cantilevered upper orator pulpit (Y = 6.45 m) with twin riveted plate girders, knee-brace struts,
 *   tubular balustrade & crimson-lacquered Constructivist lectern + lower delegates/press balcony.
 * - Crowning cantilevered projection & slogan screen ("ПРОЛЕТАРИИ" · daytime banner / nighttime cinema)
 *   with rear wind-bracing truss, projector cabin & steel radio mast.
 * - Historic Moscow cobblestone civic square framed by neoclassical stucco blocks.
 */

export const LENIN_TRIBUNE_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Plaza adoquinada moscovita y entorno', en: '01 · Moscow cobblestone square & context' },
  { key: 'plinth', es: '02 · Basamento escalonado y cubo contrapeso', en: '02 · Stepped plinth & concrete counterweight cube' },
  { key: 'truss', es: '03 · Mástil metálico en celosía a 45° (roblonado)', en: '03 · 45° riveted steel spatial lattice truss' },
  { key: 'elevator', es: '04 · Guías de ascensor, cabina mecánica y escalera', en: '04 · Inclined elevator rails, cab & steel stair' },
  { key: 'balconies', es: '05 · Púlpito en voladizo del orador y balcón inferior', en: '05 · Cantilevered orator pulpit & lower balcony' },
  { key: 'screen', es: '06 · Pantalla cenital «ПРОЛЕТАРИИ» y proyector', en: '06 · Crowning «ПРОЛЕТАРИИ» screen & projector' },
  { key: 'graphics', es: '07 · Señalética suprematista, megafonía y focos', en: '07 · Suprematist accents, megaphones & floodlights' },
];

export const LENIN_TRIBUNE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Composición diagonal constructivista (vista 3/4)',
    labelEn: 'Constructivist 45° diagonal composition (3/4 view)',
    pos: [23.5, 10.6, 26.5],
    lookAt: [3.4, 8.2, 0],
    detailEs: 'Equilibrio dinámico entre el cubo masivo de hormigón visto que ancla el vuelco y la celosía metálica inclinada a 45° que lanza al orador sobre la plaza.',
    detailEn: 'Dynamic equilibrium between the massive board-formed concrete counterweight cube and the 45° riveted steel lattice thrusting the speaker over the square.',
  },
  {
    id: 'counterweight',
    labelEs: 'Cubo contrapeso de hormigón y zapatas de anclaje',
    labelEn: 'Concrete counterweight cube & cast-steel anchor shoes',
    pos: [-11.5, 4.8, 12.0],
    lookAt: [-2.2, 3.6, 0],
    detailEs: 'Bloque cúbico de 5,6 m de arista en hormigón armado con juntas de encofrado y anclajes metálicos pesados que absorben el momento flector del mástil en voladizo.',
    detailEn: '5.6 m board-formed concrete counterweight anchoring the tensile pull and overturning moment of the inclined steel lattice via heavy bolted base plates.',
  },
  {
    id: 'pulpit',
    labelEs: 'Púlpito en voladizo del orador (cota +6,45 m)',
    labelEn: 'Cantilevered orator pulpit (+6.45 m deck)',
    pos: [16.2, 8.4, 8.2],
    lookAt: [6.8, 6.7, 0],
    detailEs: 'Plataforma suspendida sobre vigas roblonadas y jabalcones diagonales con atril constructivista bermellón, micrófonos de bocina y barandilla industrial tubular.',
    detailEn: 'Cantilevered deck supported by riveted plate girders and diagonal knee struts, terminating in a vermilion Constructivist lectern and acoustic horn microphones.',
  },
  {
    id: 'truss-detail',
    labelEs: 'Detalle tectónico: celosía espacial y ascensor',
    labelEn: 'Tectonic detail: riveted truss & inclined elevator',
    pos: [6.4, 10.6, 10.8],
    lookAt: [3.6, 8.2, 0],
    detailEs: 'Cuatro cordones de acero en ángulo rigidizados mediante diagonales cruzadas, cartelas roblonadas y doble raíl central por el que asciende la cabina mecánica.',
    detailEn: 'Four corner steel chords braced by Pratt/Warren diagonals, gusset plates, and twin central guide rails hoisting the glazed Constructivist lift carriage.',
  },
  {
    id: 'screen',
    labelEs: 'Pantalla cenital «ПРОЛЕТАРИИ» y cine nocturno',
    labelEn: 'Crowning «ПРОЛЕТАРИИ» slogan & projection screen',
    pos: [20.5, 16.8, 13.5],
    lookAt: [11.2, 14.5, 0],
    detailEs: 'Gran panel inclinado en la coronación: soporte de consignas gráficas de día y pantalla de proyección cinematográfica iluminada desde la cabina trasera de noche.',
    detailEn: 'Cantilevered apex billboard serving as a bold Constructivist slogan panel by day and an illuminated cinema projection screen by night.',
  },
  {
    id: 'under-cantilever',
    labelEs: 'Perspectiva peatonal bajo el voladizo (1,70 m)',
    labelEn: 'Eye-level perspective beneath cantilever (1.70 m)',
    pos: [8.6, 1.85, 8.4],
    lookAt: [2.8, 5.4, 0],
    detailEs: 'Escala real desde los adoquines de la plaza: la máquina arquitectónica se eleva sobre la multitud eliminando toda masa cerrada tradicional.',
    detailEn: 'Human-scale plaza view showing the open mechanical truss soaring above the crowd as an anti-monumental communication machine.',
  },
  {
    id: 'plan-square',
    labelEs: 'Implantación urbana en la plaza cívica',
    labelEn: 'Urban siting in the Moscow civic square',
    pos: [0, 40, 28],
    lookAt: [2.2, 2.0, 0],
    detailEs: 'Artefacto móvil-modular concebido para ocupar el vacío de las grandes plazas históricas de Moscú o Vítebsk y activar el espacio público.',
    detailEn: 'Modular urban communication machine sited in the center of a historic cobblestone Russian civic plaza framed by neoclassical façades.',
  },
];

/** High-resolution 1024px granite sett cobblestone PBR for historic Moscow plaza */
function createMoscowCobblePbr(): THREE.MeshStandardMaterial {
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  const h = document.createElement('canvas'); h.width = S; h.height = S;
  const hCtx = h.getContext('2d')!;

  ctx.fillStyle = '#5c5852';
  ctx.fillRect(0, 0, S, S);
  hCtx.fillStyle = '#383838';
  hCtx.fillRect(0, 0, S, S);

  let seed = 4123;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  const rows = 28;
  const cols = 16;
  const rh = S / rows;
  const cw = S / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let k = -1; k <= cols; k++) {
      const x = k * cw + off + 2.5;
      const y = r * rh + 2.5;
      const w = cw - 5;
      const ht = rh - 5;
      const tone = 105 + Math.floor(rnd() * 42);
      const warm = Math.floor((rnd() - 0.4) * 14);
      ctx.fillStyle = `rgb(${tone + warm},${tone + Math.floor(warm * 0.5)},${tone - warm})`;
      ctx.fillRect(x, y, w, ht);
      const hv = 175 + Math.floor(rnd() * 55);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(x + 1, y + 1, w - 2, ht - 2);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(22, 22);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bump = new THREE.CanvasTexture(h);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(22, 22);
  bump.anisotropy = 8;

  return new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.08,
    roughness: 0.84,
    metalness: 0.04,
  });
}

/** Authentic 1924 El Lissitzky Tretyakov Constructivist Slogan & Projection Screen Texture */
function createProletariiScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 680;
  const ctx = c.getContext('2d')!;

  // Warm off-white archival linen projection canvas
  ctx.fillStyle = '#efe8d8';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle fabric weave grain
  ctx.fillStyle = 'rgba(120,108,92,0.06)';
  for (let y = 0; y < c.height; y += 6) ctx.fillRect(0, y, c.width, 2);

  // Bold Constructivist graphic bars (El Lissitzky Proun syntax)
  ctx.fillStyle = '#18191b';
  ctx.fillRect(36, 36, c.width - 72, 26);
  ctx.fillRect(36, c.height - 62, c.width - 72, 26);

  // Vermilion Suprematist rectangle & horizontal vector accent
  ctx.fillStyle = '#b9261c';
  ctx.fillRect(36, 78, 130, 130);
  ctx.fillRect(190, 520, c.width - 226, 44);

  // Constructivist black geometric square counterweight motif
  ctx.fillStyle = '#18191b';
  ctx.fillRect(c.width - 150, 78, 114, 42);

  // Primary bold Cyrillic banner: ПРОЛЕТАРИИ
  ctx.fillStyle = '#151618';
  ctx.font = '900 124px "Arial Black", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ПРОЛЕТАРИИ', c.width * 0.52, c.height * 0.50);

  // Secondary Constructivist sub-caption bar
  ctx.fillStyle = '#efe8d8';
  ctx.font = '700 28px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('UNOVIS · 1920–1924 · PROUN 85', 214, 543);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Neoclassical Moscow stucco façade texture for square perimeter blocks */
function createMoscowFacadeTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  // Historic Moscow ochre plaster
  ctx.fillStyle = '#c8b38f';
  ctx.fillRect(0, 0, 1024, 512);
  // Rusticated limestone ground base
  ctx.fillStyle = '#b4a58d';
  ctx.fillRect(0, 360, 1024, 152);
  // Horizontal stringcourses & cornice
  ctx.fillStyle = '#e4dac4';
  ctx.fillRect(0, 18, 1024, 24);
  ctx.fillRect(0, 352, 1024, 14);
  // Rhythmic tall recessed windows across 3 stories
  const rowsY = [78, 206, 386];
  const rowH = [88, 96, 98];
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 12; i++) {
      const wx = 26 + i * 83;
      const wy = rowsY[r];
      const wh = rowH[r];
      // White classical surround & pediment lintel
      ctx.fillStyle = '#e6decb';
      ctx.fillRect(wx - 5, wy - 8, 52, wh + 14);
      // Dark glazed sash opening
      ctx.fillStyle = '#252a32';
      ctx.fillRect(wx, wy, 42, wh);
      // Fine white sash muntins
      ctx.fillStyle = '#d5ccb8';
      ctx.fillRect(wx + 20, wy, 2, wh);
      ctx.fillRect(wx, wy + wh * 0.34, 42, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class LeninTribuneScene implements ArchvizSceneController {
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
  private spotLights: THREE.PointLight[] = [];
  private screenMat!: THREE.MeshStandardMaterial;
  private lampGlowMat!: THREE.MeshStandardMaterial;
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
    this.scene.background = new THREE.Color('#222a36');
    this.scene.fog = new THREE.FogExp2('#c3b8a8', 0.0024);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.14, 480);
    this.camera.position.set(23.5, 10.6, 26.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(3.4, 8.2, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 140;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.7,
      envIntensity: 0.65,
    });
    // Low golden Russian late-afternoon sun raking across the concrete cube & throwing sharp lattice shadows!
    this.env.sunLight.position.set(-42, 26, 38);
    this.env.sunLight.shadow.camera.left = -28;
    this.env.sunLight.shadow.camera.right = 28;
    this.env.sunLight.shadow.camera.top = 28;
    this.env.sunLight.shadow.camera.bottom = -28;
    this.env.sunLight.shadow.camera.far = 160;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of LENIN_TRIBUNE_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res 1024px Procedural PBR Materials
    const cobbleMat = createMoscowCobblePbr();
    const concreteCubeMat = pbrArchConcrete({ base: '#9e998f', repeatX: 2, repeatY: 2, roughness: 0.86, tieHoles: true, seed: 301 });
    const plinthStoneMat = pbrRomanTravertine({ repeatX: 4, repeatY: 1, seed: 302 });
    plinthStoneMat.color = new THREE.Color('#b8b2a6');
    plinthStoneMat.roughness = 0.78;
    const rivetedSteelMat = pbrMiesSteel({ color: '#24272b', repeatX: 2, repeatY: 2, roughness: 0.42, metalness: 0.78, seed: 303 });
    const brushedRailMat = pbrMiesSteel({ color: '#9ca3aa', repeatX: 1, repeatY: 4, roughness: 0.30, metalness: 0.88, seed: 304 });
    const steelGrateMat = pbrMiesSteel({ color: '#34383d', repeatX: 4, repeatY: 4, roughness: 0.56, metalness: 0.65, seed: 305 });
    const vermilionMat = new THREE.MeshStandardMaterial({ color: '#b9261c', roughness: 0.38, metalness: 0.14 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#c49d56', roughness: 0.28, metalness: 0.86 });
    const glassMat = pbrClearPlateGlass();
    const screenTex = createProletariiScreenTexture();
    this.screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color('#fff2d6'),
      emissiveIntensity: 0.12,
      roughness: 0.62,
      metalness: 0.02,
    });
    this.lampGlowMat = new THREE.MeshStandardMaterial({
      color: '#fff4d6',
      emissive: new THREE.Color('#ffd382'),
      emissiveIntensity: 1.5,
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

    /** Precision 3D oriented steel strut connecting two exact 3D joints */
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
    // LAYER 1: SITE — HISTORIC MOSCOW COBBLESTONE SQUARE & NEOCLASSICAL BLOCKS
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'tribuna-lenin');
    if (satBase) site.add(satBase);

    // Cobblestone civic plaza
    addBox(site, 165, 0.24, 165, 0, -0.14, 0, cobbleMat, false, true);

    // Historic 1920s Moscow Neoclassical perimeter blocks framing the square (~64 m back)
    const facadeMat = new THREE.MeshStandardMaterial({ map: createMoscowFacadeTex(), roughness: 0.84, metalness: 0.02 });
    const slateRoofMat = pbrMiesSteel({ color: '#42494d', repeatX: 6, repeatY: 2, roughness: 0.62, metalness: 0.35, seed: 309 });
    const addMoscowBlock = (bx: number, bz: number, bw: number, bh: number, bd: number) => {
      addBox(site, bw, bh, bd, bx, bh / 2, bz, facadeMat, true, true);
      addBox(site, bw + 0.7, 0.65, bd + 0.7, bx, bh + 0.30, bz, plinthStoneMat, true, true);
      // Classical neoclassical attic parapet & shallow recessed slate roof (no floating overhangs!)
      addBox(site, bw - 0.8, 1.35, bd - 0.8, bx, bh + 1.25, bz, plinthStoneMat, true, true);
      addBox(site, bw - 1.6, 0.9, bd - 1.6, bx, bh + 2.25, bz, slateRoofMat, true, true);
    };
    addMoscowBlock(-56, -56, 52, 16.0, 22);
    addMoscowBlock(16, -64, 58, 17.5, 22);
    addMoscowBlock(66, -42, 22, 15.5, 48);
    addMoscowBlock(-68, 12, 22, 16.5, 52);

    // Moscow boulevard trees along perimeter (keeping foreground square wide open!)
    const trees: [number, number, number, number][] = [
      [-36, -40, 11.0, 351], [-14, -44, 10.2, 352], [22, -44, 11.4, 353],
      [44, -36, 10.6, 354], [-46, -12, 10.8, 355], [-46, 22, 10.0, 356],
    ];
    for (const [tx, tz, th, sd] of trees) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: PLINTH — 3-STEP GRANITE BASE & 5.6 m CONCRETE COUNTERWEIGHT CUBE
    // =========================================================================
    const plinth = this.layerGroups.plinth;
    // 3-step monumental granite base (Y = 0 to 0.72 m)
    addBox(plinth, 11.8, 0.24, 10.6, -1.6, 0.12, 0, plinthStoneMat, true, true);
    addBox(plinth, 11.0, 0.24, 9.8, -1.6, 0.36, 0, plinthStoneMat, true, true);
    addBox(plinth, 10.2, 0.24, 9.0, -1.6, 0.60, 0, plinthStoneMat, true, true);

    // Massive Board-Formed Concrete Counterweight Cube (5.6 × 5.6 × 5.4 m, X ∈ [-5.4, +0.2])
    addBox(plinth, 5.6, 5.4, 5.6, -2.6, 0.72 + 2.7, 0, concreteCubeMat, true, true);
    // Crisp cast-concrete roof parapet drip flashing
    addBox(plinth, 5.72, 0.10, 5.72, -2.6, 6.17, 0, rivetedSteelMat, true, true);

    // Steel machinery-room service door recessed on South-West face of the cube
    addBox(plinth, 1.35, 2.35, 0.12, -3.5, 1.92, 2.81, rivetedSteelMat, true, true);
    addBox(plinth, 1.15, 2.15, 0.08, -3.5, 1.92, 2.84, steelGrateMat, false, true);

    // Heavy cast-steel structural anchor shoes bolted to concrete cube & plinth
    for (const sz of [-1.25, 1.25]) {
      // Rear/upper chord anchor shoes embedded into East/top face of the cube
      addBox(plinth, 0.75, 0.55, 0.62, 0.15, 4.35, sz, rivetedSteelMat);
      // Lower plinth compression shoes anchored at Y = 0.72 m
      addBox(plinth, 0.85, 0.38, 0.68, 1.25, 0.90, sz, rivetedSteelMat);
      addBox(plinth, 0.75, 0.34, 0.58, 0.15, 0.88, sz, rivetedSteelMat);
    }

    // =========================================================================
    // LAYER 3: TRUSS — 45° OPEN RIVETED STEEL SPATIAL LATTICE MAST
    // =========================================================================
    const truss = this.layerGroups.truss;
    // Parametric 45° spine axis:
    // Origin O at (0.6, 1.8, 0), unit axis U = (cos45, sin45, 0), perpendicular normal N = (-sin45, cos45, 0)
    const c45 = Math.SQRT1_2;
    const spineO = new THREE.Vector3(-0.3, 2.1, 0);
    const U = new THREE.Vector3(c45, c45, 0);
    const N = new THREE.Vector3(-c45, c45, 0);
    const Z = new THREE.Vector3(0, 0, 1);

    // Helper: get 3D world point in inclined lattice local coordinates (s along mast, n depth, z width)
    const pt = (s: number, n: number, z: number) =>
      spineO.clone().addScaledVector(U, s).addScaledVector(N, n).addScaledVector(Z, z);

    const BAYS = 8;
    const BAY_LEN = 1.72; // Total inclined length = 13.76 m → ends cleanly behind the crowning billboard!
    const HALF_N = 1.32;  // 2.64 m deep truss profile
    const HALF_Z = 1.25;  // 2.50 m wide spatial lattice

    // 4 Continuous Heavy Corner Riveted Steel Chords
    const corners: [number, number][] = [
      [-HALF_N, -HALF_Z], [-HALF_N, HALF_Z],
      [HALF_N, -HALF_Z], [HALF_N, HALF_Z],
    ];
    for (const [cn, cz] of corners) {
      addStrut(truss, pt(-0.6, cn, cz), pt(BAYS * BAY_LEN + 0.35, cn, cz), 0.22, 0.22, rivetedSteelMat);
      // Secondary parallel flange strip for realistic built-up I/L angle chord depth
      addStrut(truss, pt(-0.6, cn * 0.92, cz), pt(BAYS * BAY_LEN + 0.35, cn * 0.92, cz), 0.14, 0.26, rivetedSteelMat);
    }

    // Spatial Lattice Bays: Transverse Ring Frames, X/Warren Diagonals on ALL 4 Faces + Gusset Plates!
    for (let i = 0; i <= BAYS; i++) {
      const s = i * BAY_LEN;
      const p00 = pt(s, -HALF_N, -HALF_Z);
      const p01 = pt(s, -HALF_N, HALF_Z);
      const p10 = pt(s, HALF_N, -HALF_Z);
      const p11 = pt(s, HALF_N, HALF_Z);

      // Transverse square stiffening diaphragm frame
      addStrut(truss, p00, p01, 0.13, 0.13, rivetedSteelMat);
      addStrut(truss, p10, p11, 0.13, 0.13, rivetedSteelMat);
      addStrut(truss, p00, p10, 0.13, 0.13, rivetedSteelMat);
      addStrut(truss, p01, p11, 0.13, 0.13, rivetedSteelMat);

      // Bolted steel gusset plates at all 4 joints
      for (const jp of [p00, p01, p10, p11]) {
        const g = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.06), rivetedSteelMat);
        g.position.copy(jp);
        g.rotation.z = Math.PI / 4;
        g.castShadow = true;
        truss.add(g);
      }

      if (i < BAYS) {
        const sNext = (i + 1) * BAY_LEN;
        const q00 = pt(sNext, -HALF_N, -HALF_Z);
        const q01 = pt(sNext, -HALF_N, HALF_Z);
        const q10 = pt(sNext, HALF_N, -HALF_Z);
        const q11 = pt(sNext, HALF_N, HALF_Z);

        // Front & Back side faces (Z = ±HALF_Z): Full X-braced riveted diagonals!
        addStrut(truss, p00, q10, 0.11, 0.09, rivetedSteelMat);
        addStrut(truss, p10, q00, 0.11, 0.09, rivetedSteelMat);
        addStrut(truss, p01, q11, 0.11, 0.09, rivetedSteelMat);
        addStrut(truss, p11, q01, 0.11, 0.09, rivetedSteelMat);

        // Top & Bottom faces (N = ±HALF_N): Alternating Warren diagonals
        if (i % 2 === 0) {
          addStrut(truss, p00, q01, 0.10, 0.08, rivetedSteelMat);
          addStrut(truss, p10, q11, 0.10, 0.08, rivetedSteelMat);
        } else {
          addStrut(truss, p01, q00, 0.10, 0.08, rivetedSteelMat);
          addStrut(truss, p11, q10, 0.10, 0.08, rivetedSteelMat);
        }
      }
    }

    // Primary Diagonal Knee-Brace Struts transferring the cantilevered pulpit load back to the plinth!
    for (const sz of [-1.25, 1.25]) {
      const foot = new THREE.Vector3(1.25, 0.90, sz);
      const tip = new THREE.Vector3(7.6, 6.28, sz);
      addStrut(truss, foot, tip, 0.24, 0.20, rivetedSteelMat);
      // Secondary lower brace web linking main lattice to knee strut
      addStrut(truss, new THREE.Vector3(2.8, 2.25, sz), new THREE.Vector3(3.8, 4.95, sz), 0.14, 0.12, rivetedSteelMat);
      addStrut(truss, new THREE.Vector3(4.5, 3.65, sz), new THREE.Vector3(5.6, 6.28, sz), 0.14, 0.12, rivetedSteelMat);
      // Heavy tie-back anchor struts tying top of concrete cube into the upper chord
      addStrut(truss, new THREE.Vector3(-0.2, 5.85, sz), pt(3.2, HALF_N, sz), 0.18, 0.18, rivetedSteelMat);
    }

    // =========================================================================
    // LAYER 4: ELEVATOR — INCLINED GUIDE RAILS, CONSTRUCTIVIST CAB & STEEL STAIR
    // =========================================================================
    const elev = this.layerGroups.elevator;
    // Twin bright machined steel elevator guide rails inside the 45° truss spine
    for (const rz of [-0.62, 0.62]) {
      addStrut(elev, pt(0.0, -0.55, rz), pt(BAYS * BAY_LEN - 0.6, -0.55, rz), 0.08, 0.08, brushedRailMat);
      // Hoist steel cables running from winch drum to apex sheave wheel
      addStrut(elev, pt(0.2, 0.45, rz * 0.45), pt(BAYS * BAY_LEN - 0.4, 0.45, rz * 0.45), 0.024, 0.024, brushedRailMat);
    }
    // Overhead Pulley Sheave Drum & Steel Winch Wheel at the top of the truss
    const apexSheavePos = pt(BAYS * BAY_LEN - 0.5, 0.35, 0);
    const sheave = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 24), vermilionMat);
    sheave.rotation.x = Math.PI / 2;
    sheave.position.copy(apexSheavePos);
    sheave.castShadow = true;
    elev.add(sheave);
    const sheaveHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.35, 16), brushedRailMat);
    sheaveHub.rotation.x = Math.PI / 2;
    sheaveHub.position.copy(apexSheavePos);
    elev.add(sheaveHub);

    // Glazed & Riveted Constructivist Mechanical Lift Cabin resting halfway up toward the orator pulpit!
    const cabPos = pt(4.6, -0.05, 0);
    const cabGrp = new THREE.Group();
    cabGrp.position.copy(cabPos);
    // Horizontal steel floor carriage leveled horizontally (true inclined funicular lift!)
    addBox(cabGrp, 1.48, 0.14, 1.24, 0, -0.95, 0, rivetedSteelMat);
    addBox(cabGrp, 1.48, 0.12, 1.24, 0, 1.02, 0, rivetedSteelMat);
    // 4 Corner steel uprights + glazed cabin panels + crimson Constructivist accent door frame
    for (const cx of [-0.68, 0.68]) {
      for (const cz of [-0.56, 0.56]) {
        addBox(cabGrp, 0.08, 1.98, 0.08, cx, 0.04, cz, rivetedSteelMat);
      }
    }
    addBox(cabGrp, 1.32, 1.82, 0.04, 0, 0.04, 0.56, glassMat, false, false);
    addBox(cabGrp, 1.32, 1.82, 0.04, 0, 0.04, -0.56, glassMat, false, false);
    addBox(cabGrp, 1.36, 0.42, 1.18, 0, -0.72, 0, vermilionMat);
    elev.add(cabGrp);

    // Auxiliary Open-Tread Steel Service Stair climbing beneath the diagonal knee-brace to lower & upper decks
    const stairSteps = 22;
    for (let st = 0; st < stairSteps; st++) {
      const f = st / (stairSteps - 1);
      const sx = 1.45 + f * 5.8;
      const sy = 0.88 + f * 5.32;
      addBox(elev, 0.34, 0.05, 1.65, sx, sy, 0, steelGrateMat, true, true);
    }
    // Side stair stringers
    for (const sz of [-0.88, 0.88]) {
      addStrut(elev, new THREE.Vector3(1.3, 0.78, sz), new THREE.Vector3(7.35, 6.18, sz), 0.16, 0.06, rivetedSteelMat);
    }

    // =========================================================================
    // LAYER 5: BALCONIES — CANTILEVERED ORATOR PULPIT (+6.45 m) & LOWER DECK
    // =========================================================================
    const balc = this.layerGroups.balconies;

    // 1) UPPER CANTILEVERED ORATOR PULPIT (Y = 6.45 m, X ∈ [1.8, 10.6], width 3.3 m)
    const PY = 6.45;
    // Twin primary cantilevered steel plate girders (Z = ±1.25 m)
    for (const gz of [-1.25, 1.25]) {
      addBox(balc, 8.8, 0.42, 0.16, 6.2, PY - 0.24, gz, rivetedSteelMat);
      addBox(balc, 8.8, 0.07, 0.30, 6.2, PY - 0.04, gz, rivetedSteelMat);
      addBox(balc, 8.8, 0.07, 0.30, 6.2, PY - 0.44, gz, rivetedSteelMat);
    }
    // Ribbed steel floor deck plating
    addBox(balc, 8.9, 0.10, 3.24, 6.2, PY + 0.04, 0, steelGrateMat, true, true);

    // Industrial 2-rail tubular perimeter balustrade around the cantilevered orator deck (1.08 m high)
    const railH = 1.08;
    const postXs = [2.2, 3.8, 5.4, 7.0, 8.6, 10.55];
    for (const px of postXs) {
      for (const pz of [-1.56, 1.56]) {
        addBox(balc, 0.055, railH, 0.055, px, PY + railH / 2 + 0.06, pz, rivetedSteelMat);
      }
    }
    for (const pz of [-1.56, 1.56]) {
      addBox(balc, 8.45, 0.055, 0.055, 6.38, PY + railH + 0.06, pz, rivetedSteelMat);
      addBox(balc, 8.45, 0.04, 0.04, 6.38, PY + railH * 0.52 + 0.06, pz, rivetedSteelMat);
      addBox(balc, 8.45, 0.12, 0.03, 6.38, PY + 0.14, pz, rivetedSteelMat); // steel kickplate
    }
    // Front cantilevered nose rail (at X = 10.55 m)
    addBox(balc, 0.055, 0.055, 3.16, 10.55, PY + railH + 0.06, 0, rivetedSteelMat);
    addBox(balc, 0.04, 0.04, 3.16, 10.55, PY + railH * 0.52 + 0.06, 0, rivetedSteelMat);
    addBox(balc, 0.055, railH, 0.055, 10.55, PY + railH / 2 + 0.06, 0, rivetedSteelMat);

    // Iconic Constructivist Orator's Lectern / Rostrum at the extreme cantilevered nose (X = 10.05 m)!
    addBox(balc, 0.62, 1.24, 0.96, 9.95, PY + 0.70, 0, vermilionMat);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 1.06), rivetedSteelMat);
    desk.position.set(9.92, PY + 1.34, 0);
    desk.rotation.z = 0.22;
    desk.castShadow = true;
    balc.add(desk);
    // Twin brass microphone stands on the lectern
    for (const mz of [-0.24, 0.24]) {
      const mStand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.34, 10), brassMat);
      mStand.position.set(10.06, PY + 1.50, mz);
      balc.add(mStand);
      const mHead = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 0.10, 12), brassMat);
      mHead.rotation.z = -Math.PI / 2.2;
      mHead.position.set(10.02, PY + 1.66, mz);
      balc.add(mHead);
    }

    // 2) LOWER DELEGATES / PRESS BALCONY (Y = 3.85 m, X ∈ [1.1, 5.2], cantilevered on South/North flank)
    const LY = 3.85;
    addBox(balc, 4.2, 0.22, 3.0, 3.2, LY, 0, steelGrateMat, true, true);
    for (const pz of [-1.46, 1.46]) {
      addBox(balc, 4.2, 0.045, 0.045, 3.2, LY + 1.05, pz, rivetedSteelMat);
      addBox(balc, 4.2, 0.035, 0.035, 3.2, LY + 0.56, pz, rivetedSteelMat);
      for (const px of [1.15, 3.2, 5.22]) {
        addBox(balc, 0.05, 1.0, 0.05, px, LY + 0.55, pz, rivetedSteelMat);
      }
    }

    // =========================================================================
    // LAYER 6: SCREEN — CROWNING «ПРОЛЕТАРИИ» BILLBOARD, WIND TRUSS & PROJECTOR
    // =========================================================================
    const screenGrp = this.layerGroups.screen;
    // Anchored cleanly IN FRONT OF & ABOVE the 45° truss apex (s = 13.76 m → X ≈ 9.4, Y ≈ 11.8) so ZERO struts clip the face!
    const scrPivot = new THREE.Group();
    scrPivot.position.set(11.35, 14.45, 0);
    // Tilt forward slightly toward the square so the crowd sees the wide 6.0×3.9 m Constructivist billboard cleanly
    scrPivot.rotation.set(0, 0, -0.30);

    // Massive dark riveted steel structural chassis framing the 6.0 × 3.9 m screen
    addBox(scrPivot, 0.36, 4.16, 6.26, 0, 0, 0, rivetedSteelMat, true, true);
    // Front high-resolution Constructivist projection canvas facing +X (toward crowd & 3/4 view!)
    const frontCanvas = new THREE.Mesh(new THREE.PlaneGeometry(5.92, 3.84), this.screenMat);
    frontCanvas.rotation.y = Math.PI / 2;
    frontCanvas.position.set(0.19, 0, 0);
    scrPivot.add(frontCanvas);
    // Reverse projection canvas on back face so the iconic graphic reads from every orbital angle!
    const backCanvas = new THREE.Mesh(new THREE.PlaneGeometry(5.92, 3.84), this.screenMat);
    backCanvas.rotation.y = -Math.PI / 2;
    backCanvas.position.set(-0.19, 0, 0);
    scrPivot.add(backCanvas);
    // Rear structural steel wind-bracing ribs behind the billboard
    for (const rz of [-2.4, -0.8, 0.8, 2.4]) {
      addBox(scrPivot, 0.28, 4.05, 0.08, -0.26, 0, rz, rivetedSteelMat);
    }
    screenGrp.add(scrPivot);

    // Diagonal rear brace struts locking the crowning billboard cleanly onto the rear of the billboard frame
    for (const rz of [-1.25, 1.25]) {
      addStrut(screenGrp, pt(BAYS * BAY_LEN - 0.1, HALF_N, rz), new THREE.Vector3(10.55, 15.65, rz * 1.45), 0.14, 0.14, rivetedSteelMat);
      addStrut(screenGrp, pt(BAYS * BAY_LEN - 0.1, -HALF_N, rz), new THREE.Vector3(11.35, 12.65, rz * 1.45), 0.14, 0.14, rivetedSteelMat);
    }

    // Cinema Arc-Lamp Projector Cabin suspended on the upper chord behind the screen + Radio Mast!
    const projPos = pt(BAYS * BAY_LEN - 1.8, HALF_N + 0.58, 0);
    addBox(screenGrp, 1.25, 1.15, 1.15, projPos.x, projPos.y, 0, rivetedSteelMat);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.42, 16), brassMat);
    lens.rotation.z = -Math.PI / 2;
    lens.position.set(projPos.x + 0.72, projPos.y, 0);
    screenGrp.add(lens);

    // Slender vertical steel radio broadcast mast & cross-antenna rising behind the screen apex
    const mastX = 9.45;
    const mastBaseY = 13.4;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.08, 6.2, 10), rivetedSteelMat);
    mast.position.set(mastX, mastBaseY + 3.1, 0);
    mast.castShadow = true;
    screenGrp.add(mast);
    addBox(screenGrp, 0.04, 0.04, 2.4, mastX, mastBaseY + 5.6, 0, brushedRailMat);
    addBox(screenGrp, 1.7, 0.04, 0.04, mastX, mastBaseY + 4.9, 0, brushedRailMat);

    // =========================================================================
    // LAYER 7: GRAPHICS — SUPREMATIST ACCENTS, ACOUSTIC MEGAPHONES & FLOODLIGHTS
    // =========================================================================
    const gfx = this.layerGroups.graphics;

    // Iconic Constructivist vermilion architectural vector slab slicing the concrete counterweight cube!
    addBox(gfx, 0.12, 3.8, 3.8, -5.45, 3.55, 0, vermilionMat);
    addBox(gfx, 4.6, 0.42, 0.14, -2.5, 5.45, 2.86, vermilionMat);
    addBox(gfx, 4.6, 0.42, 0.14, -2.5, 5.45, -2.86, vermilionMat);

    // 4 Sleek Conical Constructivist Public-Address Megaphone Horns mounted on steel outrigger brackets!
    for (const mz of [-1.62, 1.62]) {
      for (const sOff of [5.8, 8.2]) {
        const anchor = pt(sOff, -HALF_N, mz > 0 ? HALF_Z : -HALF_Z);
        const hp = pt(sOff, -HALF_N - 0.08, mz);
        addStrut(gfx, anchor, hp, 0.06, 0.06, rivetedSteelMat);
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 18, 1, true), vermilionMat);
        horn.rotation.z = -Math.PI / 2.2;
        horn.position.copy(hp);
        horn.castShadow = true;
        gfx.add(horn);
      }
    }

    // Industrial Enamel Floodlights mounted on real steel gooseneck posts at the Orator Pulpit corners!
    const pulpitLampZ = [-1.56, 1.56];
    for (const lz of pulpitLampZ) {
      // Vertical steel lamp standard extending smoothly from the front balustrade corner post (X = 10.55)
      addBox(gfx, 0.045, 1.25, 0.045, 10.55, PY + 1.72, lz, rivetedSteelMat);
      // Angled cantilever arm aiming the enamel shade back over the lectern
      addStrut(gfx, new THREE.Vector3(10.55, PY + 2.32, lz), new THREE.Vector3(10.12, PY + 2.18, lz * 0.86), 0.035, 0.035, rivetedSteelMat);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 14), rivetedSteelMat);
      shade.position.set(10.08, PY + 2.12, lz * 0.86);
      shade.rotation.z = 0.28;
      gfx.add(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), this.lampGlowMat);
      bulb.position.set(10.04, PY + 2.02, lz * 0.86);
      gfx.add(bulb);
    }
    const pulpitLight = new THREE.PointLight('#ffd48d', 6.0, 18, 1.8);
    pulpitLight.position.set(9.6, PY + 2.4, 0);
    gfx.add(pulpitLight);
    const screenLight = new THREE.PointLight('#ffe2a8', 5.5, 22, 1.8);
    screenLight.position.set(13.2, 13.6, 0);
    gfx.add(screenLight);
    this.spotLights.push(pulpitLight, screenLight);

    // Separate monument layers from 165 m site plane so SectionBox wraps ONLY the Lenin Tribune tightly!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'lenin-tribune-monument';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on the cobblestone plaza near the front of the cantilevered pulpit
    this.scaleFigure = createHumanScaleFigure(9.2, 0.0, 3.8);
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

  /** Constructivist Tectonic Exploded View: concrete base → 45° steel truss → lift/stair → balconies → crowning screen → Suprematist accents! */
  setExploded(v: number) {
    this.layerGroups.plinth.position.set(0, 0, 0);
    this.layerGroups.truss.position.set(v * 2.2, v * 2.2, 0);
    this.layerGroups.elevator.position.set(v * 3.4, v * 3.4, v * 2.4);
    this.layerGroups.balconies.position.set(v * 5.2, v * 3.8, 0);
    this.layerGroups.screen.position.set(v * 6.5, v * 6.5, 0);
    this.layerGroups.graphics.position.set(v * 2.8, v * 5.2, v * -2.2);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      // Begin walk at 1.70 m eye level across the Moscow cobblestones beneath the cantilevered steel pulpit!
      this.camera.position.set(11.5, 1.72, 10.5);
      this.controls.target.set(3.2, 4.8, 0);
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
      target: new THREE.Vector3(...(target ?? [2.8, 7.0, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.screenMat.emissiveIntensity = 0.12 + dusk * 0.95;
    this.lampGlowMat.emissiveIntensity = 1.4 + dusk * 2.2;
    for (const pl of this.spotLights) {
      pl.intensity = 5.5 + dusk * 16.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(23.5, 10.6, 26.5),
      target: new THREE.Vector3(3.4, 8.2, 0),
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
          .addScaledVector(dir, fwd * 5.6 * dt)
          .addScaledVector(right, strafe * 5.6 * dt);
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

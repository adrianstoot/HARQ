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
 * Seagram Building — 375 Park Avenue, New York City (1954–1958)
 * Architects: Ludwig Mies van der Rohe & Philip Johnson · Lighting: Richard Kelly
 * Site: Park Avenue between E 52nd & E 53rd St, Manhattan (40.7585° N, -73.9720° W)
 *
 * Authentic International Style Skyscraper & Urban Plaza Reconstruction:
 * - 38-story bronze-and-glass tower (157 m tall · 44 × 27 m main shaft + 10-story rear bustle wing)
 *   set back 27 m (90 ft) from Park Avenue behind an elevated pink-granite public stylobate plaza.
 * - Symmetrical twin rectangular reflecting pools with dark mirror water, low granite parapet seating
 *   & ceremonial full-width Park Avenue steps.
 * - Tripartite classical tectonic expression:
 *   · Base: 7.3 m double-height recessed glazed lobby on freestanding bronze-clad perimeter pilotis.
 *   · Shaft: InstancedMesh curtain wall of extruded weathered-bronze vertical I-beam mullions, recessed
 *     bronze spandrels & warm amber-grey tinted reflective glazing across all 38 floors.
 *   · Capital: 3-story louvered bronze mechanical penthouse crown (+144 to +157 m).
 * - Book-matched Roman travertine elevator core walls & Philip Johnson / Richard Kelly luminous ceiling.
 * - Real Park Avenue Manhattan streetscape featuring planted center median malls, Racquet & Tennis Club
 *   (370 Park Ave opposite) & Lever House (390 Park Ave diagonally north-west).
 */

export const SEAGRAM_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Park Avenue (52nd–53rd St), Racquet Club y Lever House', en: '01 · Park Avenue (52nd–53rd St), Racquet Club & Lever House' },
  { key: 'plaza', es: '02 · Plaza de granito rosa (27 m) y 2 estanques espejo', en: '02 · Recessed pink-granite plaza (27 m) & twin reflecting pools' },
  { key: 'structure', es: '03 · Pilotes de bronce, núcleo central y volumen posterior', en: '03 · Bronze-clad perimeter pilotis, core & 10-story rear bustle' },
  { key: 'bronze', es: '04 · Muro cortina de perfiles I de bronce extruido (38 pl.)', en: '04 · Extruded bronze vertical I-beam curtain wall (38 stories)' },
  { key: 'glazing', es: '05 · Vidrio tintado ámbar-gris y capitel de lamas mecánicas', en: '05 · Amber-grey tinted glass & louvered mechanical crown' },
  { key: 'lobby', es: '06 · Vestíbulo en travertino romano, puertas y Four Seasons', en: '06 · Double-height Roman travertine lobby & Four Seasons wing' },
  { key: 'lighting', es: '07 · Techo luminoso de Richard Kelly y franjas de oficina', en: '07 · Richard Kelly luminous ceiling & perimeter lighting bands' },
];

export const SEAGRAM_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Torre de bronce de 157 m y plaza de Park Avenue (vista 3/4)',
    labelEn: '157 m bronze tower & recessed Park Avenue plaza (3/4 view)',
    pos: [118, 66, 224],
    lookAt: [0, 72, 10],
    detailEs: 'Mies renuncia a edificar hasta la línea de calle para regalar a Manhattan una plaza pública elevada de 27 m con dos estanques simétricos que inspiró la ordenanza de Nueva York de 1961.',
    detailEn: 'Setting the 38-story bronze prism back 90 feet from Park Avenue, Mies gifted Manhattan a serene granite plaza with twin reflecting pools that reshaped NYC zoning.',
  },
  {
    id: 'plaza-eye',
    labelEs: 'Acceso peatonal desde Park Avenue y estanques (1,70 m)',
    labelEn: 'Pedestrian arrival from Park Avenue & reflecting pools (1.70 m)',
    pos: [24, 4.8, 56],
    lookAt: [0, 6.2, 18],
    detailEs: 'Al ascender los peldaños de granito rosa entre los dos espejos de agua, el vestíbulo retranqueado de 7,3 m de altura libre hace flotar el prisma de 38 plantas sobre pilotis de bronce.',
    detailEn: 'Ascending the pink-granite steps between twin mirror pools, the deeply recessed 7.3 m glass lobby lifts the 38-story bronze shaft cleanly off the plaza.',
  },
  {
    id: 'lobby',
    labelEs: 'Vestíbulo de doble altura en travertino romano y techo luminoso',
    labelEn: 'Double-height Roman travertine lobby & luminous ceiling',
    pos: [16, 3.2, 22],
    lookAt: [0, 3.6, -4],
    detailEs: 'Travertino romano, puertas giratorias de bronce y el techo luminoso continuo diseñado por Philip Johnson y Richard Kelly convierten la base en una linterna urbana.',
    detailEn: 'Roman travertine core walls, bronze revolving doors, and Philip Johnson & Richard Kelly’s continuous luminous ceiling transform the base into an urban jewel box.',
  },
  {
    id: 'bronze-detail',
    labelEs: 'Detalle tectónico: perfiles I de bronce extruido y esquina miesiana',
    labelEn: 'Tectonic detail: extruded bronze I-beams & Miesian corner',
    pos: [38, 48, 36],
    lookAt: [21, 46, 5],
    detailEs: 'Al estar el acero portante revestido de hormigón ignífugo por normativa, Mies suelda perfiles I de bronce extruido en el exterior que expresan con nitidez clásica la verticalidad del rascacielos.',
    detailEn: 'Since NYC code hid structural steel in fireproofing, Mies welded non-structural extruded bronze I-beams across the curtain wall to articulate classical verticality.',
  },
  {
    id: 'crown',
    labelEs: 'Capitel mecánico de 3 plantas en lamas de bronce (+157 m)',
    labelEn: '3-story louvered bronze mechanical capital (+157 m)',
    pos: [64, 154, 62],
    lookAt: [0, 144, -8],
    detailEs: 'Como un templo clásico vertical, la torre remata con una planta técnica de triple altura revestida en lamas horizontales de bronce oscuro sin retranqueos escalonados.',
    detailEn: 'Completing the classical column analogy (base, shaft, capital), the top three floors house mechanical equipment behind crisp dark-bronze horizontal louvers.',
  },
  {
    id: 'park-avenue',
    labelEs: 'Diálogo urbano: Seagram frente al Racquet Club y Lever House',
    labelEn: 'Urban dialogue: Seagram facing Racquet Club & Lever House',
    pos: [-86, 58, 92],
    lookAt: [4, 38, 12],
    detailEs: 'Eje simétrico perfecto con el neorrenacentista Racquet & Tennis Club (1918) al otro lado de Park Avenue y diálogo moderno con la torre acristalada Lever House (1952).',
    detailEn: 'Aligned on a formal axis with McKim, Mead & White’s 1918 Racquet & Tennis Club across Park Avenue and conversing with SOM’s 1952 Lever House to the northwest.',
  },
  {
    id: 'plan-plaza',
    labelEs: 'Planta cenital: retranqueo de 27 m, estanques y volumen posterior',
    labelEn: 'Aerial view: 27 m plaza setback, pools & rear bustle wing',
    pos: [0, 225, 118],
    lookAt: [0, 24, 0],
    detailEs: 'Muestra la proporción exacta entre la plaza cívica delantera, el prisma principal de 5×3 crujías y el volumen bajo posterior de 10 plantas hacia Lexington Avenue.',
    detailEn: 'Reveals the exact geometric balance between the Park Avenue civic plaza, the 5×3-bay main tower slab, and the 10-story rear bustle housing the Four Seasons.',
  },
];

/** Warm Pink-Grey Manhattan Granite Plaza Paving PBR */
function createSeagramGranitePbr(): THREE.MeshStandardMaterial {
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#aba19c';
  ctx.fillRect(0, 0, S, S);
  let seed = 1104;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  // Fine pink-quartz granite mineral speckle
  for (let i = 0; i < 16000; i++) {
    const pick = rnd();
    ctx.fillStyle = pick > 0.66 ? 'rgba(218,196,190,0.34)' : pick > 0.33 ? 'rgba(84,76,74,0.28)' : 'rgba(154,132,126,0.30)';
    ctx.fillRect(rnd() * S, rnd() * S, 2.5, 2.5);
  }
  // Crisp modular granite paver joints (4×4 grid)
  ctx.strokeStyle = 'rgba(58,52,50,0.45)';
  ctx.lineWidth = 3;
  const step = S / 4;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(i * step, 0); ctx.lineTo(i * step, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * step); ctx.lineTo(S, i * step); ctx.stroke();
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(14, 10);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.68, metalness: 0.08 });
}

/** Classical Limestone Manhattan Façade for Racquet & Tennis Club across Park Ave */
function createRacquetClubMat(): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c8bfb0';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#b4ab9c';
  ctx.fillRect(0, 320, 1024, 192);
  // Palazzo Renaissance arched arcade & upper windows
  for (let i = 0; i < 7; i++) {
    const x = 44 + i * 138;
    ctx.fillStyle = '#262930';
    ctx.fillRect(x, 345, 76, 136);
    ctx.beginPath(); ctx.arc(x + 38, 345, 38, Math.PI, 0); ctx.fill();
    ctx.fillRect(x + 12, 165, 52, 118);
    ctx.fillRect(x + 16, 62, 44, 62);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.80, metalness: 0.03 });
}

/** Midtown Manhattan Limestone & Curtain-Wall Neighbor Tower Facade Texture */
function createMidtownNeighborMat(stoneHex: string): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = stoneHex;
  ctx.fillRect(0, 0, 512, 1024);
  for (let row = 0; row < 20; row++) {
    const wy = 18 + row * 50;
    for (let col = 0; col < 8; col++) {
      const wx = 18 + col * 61;
      ctx.fillStyle = '#252c36';
      ctx.fillRect(wx, wy, 36, 30);
      ctx.fillStyle = 'rgba(215,228,242,0.16)';
      ctx.fillRect(wx + 2, wy + 2, 15, 26);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.72, metalness: 0.10 });
}

export class SeagramScene implements ArchvizSceneController {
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
  private ceilingGlowMat!: THREE.MeshStandardMaterial;
  private officeGlowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 160, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#1d2736');
    this.scene.fog = new THREE.FogExp2('#a9bac9', 0.00105);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.35, 960);
    this.camera.position.set(118, 66, 224);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 72, 10);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 4.0;
    this.controls.maxDistance = 420;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.7,
      envIntensity: 0.68,
    });
    this.env.sunLight.position.set(130, 155, 115);
    this.env.sunLight.shadow.camera.left = -95;
    this.env.sunLight.shadow.camera.right = 95;
    this.env.sunLight.shadow.camera.top = 175;
    this.env.sunLight.shadow.camera.bottom = -45;
    this.env.sunLight.shadow.camera.far = 480;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of SEAGRAM_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res 1024px Procedural PBR Materials (Authentic Seagram Architectural Bronze, Pink Granite & Travertine!)
    const granitePlazaMat = createSeagramGranitePbr();
    const bronzeMat = pbrMiesSteel({ color: '#3b2b20', repeatX: 2, repeatY: 8, roughness: 0.34, metalness: 0.84, seed: 1101 });
    const darkBronzeMat = pbrMiesSteel({ color: '#271c15', repeatX: 2, repeatY: 6, roughness: 0.40, metalness: 0.82, seed: 1102 });
    const travertineMat = pbrRomanTravertine({ repeatX: 4, repeatY: 2, seed: 1103 });
    const asphaltMat = pbrChicagoAsphalt({ repeatX: 22, repeatY: 22, seed: 1105 });
    const concreteMat = pbrArchConcrete({ base: '#9e9b94', repeatX: 6, repeatY: 12, roughness: 0.82, tieHoles: false, seed: 1106 });
    const lawnMat = pbrPrairieLawn({ repeatX: 8, repeatY: 8, seed: 1107 });
    const clearLobbyGlassMat = pbrClearPlateGlass();
    // Signature Seagram Warm Amber-Grey Tinted Reflective Glass!
    const amberGlassMat = new THREE.MeshStandardMaterial({
      color: '#4f463d',
      roughness: 0.14,
      metalness: 0.45,
      transparent: true,
      opacity: 0.72,
      envMapIntensity: 1.55,
    });
    // Lever House iconic sea-green glass tribute across Park Ave!
    const leverGreenGlassMat = new THREE.MeshStandardMaterial({
      color: '#6e9a96',
      roughness: 0.14,
      metalness: 0.38,
      envMapIntensity: 1.35,
    });
    const mirrorWaterMat = new THREE.MeshStandardMaterial({
      color: '#18242e',
      roughness: 0.06,
      metalness: 0.88,
      envMapIntensity: 1.65,
    });
    this.ceilingGlowMat = new THREE.MeshStandardMaterial({
      color: '#fff4d6',
      emissive: new THREE.Color('#ffd994'),
      emissiveIntensity: 1.65,
      roughness: 0.24,
    });
    this.officeGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffe8b8',
      emissive: new THREE.Color('#ffc978'),
      emissiveIntensity: 0.45,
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
    // LAYER 1: SITE — PARK AVENUE (52ND–53RD ST), RACQUET CLUB & LEVER HOUSE!
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'seagram-building');
    if (satBase) site.add(satBase);

    // Manhattan Street Asphalt + Park Avenue Central Planted Malls (Park Ave runs along X at Z = +64 m!)
    addBox(site, 360, 0.28, 360, 0, -0.16, 0, asphaltMat, false, true);
    addBox(site, 260, 0.26, 5.4, 0, 0.09, 64, granitePlazaMat, false, true);
    addBox(site, 64, 0.30, 3.8, 0, 0.12, 64, lawnMat, false, true);
    addBox(site, 64, 0.30, 3.8, -86, 0.12, 64, lawnMat, false, true);
    addBox(site, 64, 0.30, 3.8, 86, 0.12, 64, lawnMat, false, true);

    // 1) McKim, Mead & White’s RACQUET AND TENNIS CLUB (370 Park Ave, directly opposite across Park Ave at Z = +106 m!)
    const racquetMat = createRacquetClubMat();
    addBox(site, 58, 28, 32, 0, 14, 108, racquetMat, true, true);
    addBox(site, 60, 1.4, 34, 0, 28.6, 108, concreteMat, true, true);

    // 2) SOM / Gordon Bunshaft’s LEVER HOUSE (390 Park Ave, diagonally North-West across Park Ave & 53rd St!)
    // Iconic horizontal 2-story floating courtyard podium + slender 21-story sea-green glass slab!
    addBox(site, 52, 8.5, 36, -84, 7.5, 112, leverGreenGlassMat, true, true);
    addBox(site, 16, 86, 48, -98, 46, 108, leverGreenGlassMat, true, true);
    addBox(site, 16.6, 1.0, 48.6, -98, 89.5, 108, concreteMat);

    // Neighboring Midtown Manhattan Park Avenue Towers flanking E 52nd & E 53rd Streets (real Manhattan window grids!)
    const midtownWarmMat = createMidtownNeighborMat('#bfb6a7');
    const midtownCoolMat = createMidtownNeighborMat('#9ea7b0');
    addBox(site, 44, 78, 48, 86, 39, -12, midtownWarmMat, true, true);
    addBox(site, 44, 96, 48, -86, 48, -14, midtownCoolMat, true, true);
    addBox(site, 64, 68, 36, 0, 34, -86, midtownWarmMat, true, true);

    // Park Avenue Median & Plaza Sidewalk Trees (completely clear of Seagram Plaza!)
    for (const [tx, tz, th, sd] of [
      [-22, 64, 9.5, 1151], [22, 64, 9.5, 1152], [-46, 36, 10.2, 1153], [46, 36, 10.2, 1154],
    ] as [number, number, number, number][]) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: PLAZA — 27 m RECESSED PINK-GRANITE STYLOBATE & TWIN MIRROR POOLS
    // =========================================================================
    const plaza = this.layerGroups.plaza;
    // Full-block elevated pink-granite stylobate (X ∈ [-31, +31] = 62 m wide along Park Ave, Z ∈ [-32, +44] = 76 m deep!)
    // Raised +1.05 m above Park Avenue sidewalk so visitors ascend Mies's broad ceremonial steps!
    const PY = 1.05;
    addBox(plaza, 62.0, PY, 76.0, 0, PY / 2, 6.0, granitePlazaMat, true, true);
    // Ceremonial full-width Park Avenue granite entrance stairs (Z ∈ [+44, +46.4])
    addBox(plaza, 24.0, 0.26, 2.6, 0, 0.13, 45.3, granitePlazaMat, true, true);
    addBox(plaza, 24.0, 0.26, 1.9, 0, 0.39, 44.95, granitePlazaMat, true, true);
    addBox(plaza, 24.0, 0.26, 1.2, 0, 0.65, 44.6, granitePlazaMat, true, true);
    addBox(plaza, 24.0, 0.26, 0.6, 0, 0.91, 44.3, granitePlazaMat, true, true);

    // Symmetrical Twin Rectangular Reflecting Pools flanking the Park Avenue forecourt (Z ∈ [+20, +41.5])!
    for (const side of [-1, 1]) {
      const px = side * 19.6;
      // Sleek Verde Antique dark-marble/granite coping ledge (doubles as beloved public seating!)
      addBox(plaza, 18.6, 0.52, 20.6, px, PY + 0.26, 31.2, darkBronzeMat, true, true);
      // Shimmering mirror water surface flush inside the basin
      addBox(plaza, 17.6, 0.10, 19.6, px, PY + 0.48, 31.2, mirrorWaterMat, false, true);
      // Subtle twin bronze water fountain jets in the middle of each reflecting basin
      for (const fz of [27.5, 34.8]) {
        const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 1.4, 12), clearLobbyGlassMat);
        jet.position.set(px, PY + 1.15, fz);
        plaza.add(jet);
      }
    }
    // Iconic low granite parapet ledges bounding the plaza along 52nd & 53rd Streets
    addBox(plaza, 0.55, 0.62, 54, -30.7, PY + 0.31, 16, granitePlazaMat);
    addBox(plaza, 0.55, 0.62, 54, 30.7, PY + 0.31, 16, granitePlazaMat);
    // Two slender bronze flagpoles rising cleanly at the South-East & South-West front corners of the plaza!
    for (const fx of [-27.5, 27.5]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 16.5, 12), bronzeMat);
      pole.position.set(fx, PY + 8.25, 42.5);
      plaza.add(pole);
    }

    // =========================================================================
    // LAYER 3: STRUCTURE — BRONZE PILOTIS, STRUCTURAL CORE & 10-STORY BUSTLE
    // =========================================================================
    const struct = this.layerGroups.structure;
    const TW = 43.2;     // Exact 5 structural bays × 8.64 m along Park Ave!
    const TD = 26.0;     // Exact 3 structural bays × 8.66 m deep!
    const TCZ = -2.0;    // Tower center Z → front Park Ave face sits at Z = +11.0 m (leaving 33 m open plaza!)
    const LOBBY_H = 7.3; // Towering 24-ft (7.3 m) double-height glass lobby!
    const FL_H = 3.85;   // Standard office floor-to-floor height
    const OFFICE_FLOORS = 35; // Levels 2 to 36 (35 floors × 3.85 m = 134.75 m)
    const CROWN_H = 13.5; // Top 3 mechanical stories -> Total height = 1.05 + 7.3 + 134.75 + 13.5 = 156.6 m (EXACT 157 m!)
    const SHAFT_TOP = PY + LOBBY_H + OFFICE_FLOORS * FL_H; // 143.1 m
    const TOTAL_TOP = SHAFT_TOP + CROWN_H;                 // 156.6 m

    // 1) Perimeter Bronze-Clad Steel Pilotis lifting the entire 38-story tower off the plaza (5×3 Miesian grid)!
    const colXs = [-21.6, -12.96, -4.32, 4.32, 12.96, 21.6];
    const colZs = [TCZ - 13.0, TCZ - 4.33, TCZ + 4.33, TCZ + 13.0];
    for (const cx of colXs) {
      for (const cz of colZs) {
        const isPerim = Math.abs(cx) > 20 || Math.abs(cz - TCZ) > 12;
        if (isPerim) {
          addBox(struct, 0.92, LOBBY_H + 0.4, 0.92, cx, PY + LOBBY_H / 2, cz, bronzeMat, true, true);
        }
      }
    }
    // 2) Central Concrete Elevator & Shear Core Spine (spanning Levels 1–38!)
    addBox(struct, 24.0, TOTAL_TOP - PY - 2.0, 11.5, 0, PY + (TOTAL_TOP - PY - 2.0) / 2, TCZ - 4.2, concreteMat, true, true);

    // 3) Seagram's Real 10-Story Rear "Bustle" Wing (housing the Four Seasons Restaurant & executive offices toward Lexington Ave!)
    const bustleH = LOBBY_H + 9 * FL_H; // ~42 m tall rear spine
    addBox(struct, 34.5, bustleH, 16.5, 0, PY + bustleH / 2, TCZ - TD / 2 - 8.2, darkBronzeMat, true, true);

    // =========================================================================
    // LAYER 4: BRONZE — 38-STORY EXTRUDED BRONZE I-BEAM CURTAIN WALL (InstancedMesh!)
    // =========================================================================
    const bronzeGrp = this.layerGroups.bronze;
    const shaftMidY = PY + LOBBY_H + (OFFICE_FLOORS * FL_H) / 2;
    const shaftH = OFFICE_FLOORS * FL_H;

    // 1) Recessed Dark-Bronze Horizontal Spandrel Bands across all 35 office floors!
    const spandrelGeo = new THREE.BoxGeometry(TW + 0.16, 1.12, TD + 0.16);
    const spandrelInst = new THREE.InstancedMesh(spandrelGeo, darkBronzeMat, OFFICE_FLOORS + 1);
    const dm = new THREE.Object3D();
    for (let f = 0; f <= OFFICE_FLOORS; f++) {
      dm.position.set(0, PY + LOBBY_H + f * FL_H, TCZ);
      dm.rotation.set(0, 0, 0);
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      spandrelInst.setMatrixAt(f, dm.matrix);
    }
    spandrelInst.instanceMatrix.needsUpdate = true;
    bronzeGrp.add(spandrelInst);

    // 2) Signature Extruded Bronze Vertical I-Beam Mullions (6 subdivisions per 8.64 m bay = 31 mullions on front & back + 19 on each side!)
    const mulPts: [number, number, boolean][] = [];
    // Front (+Z) & Rear (-Z) facades
    for (let i = 0; i <= 30; i++) {
      const mx = -TW / 2 + (i / 30) * TW;
      const isCol = i % 6 === 0;
      mulPts.push([mx, TCZ + TD / 2 + 0.16, isCol]);
      mulPts.push([mx, TCZ - TD / 2 - 0.16, isCol]);
    }
    // East (+X) & West (-X) side facades
    for (let j = 1; j < 18; j++) {
      const mz = TCZ - TD / 2 + (j / 18) * TD;
      const isCol = j % 6 === 0;
      mulPts.push([TW / 2 + 0.16, mz, isCol]);
      mulPts.push([-TW / 2 - 0.16, mz, isCol]);
    }

    // Instanced Vertical Extruded Bronze I-Beams soaring unbroken 148.5 m from Level 2 to Top of Crown!
    const fullBronzeH = shaftH + CROWN_H;
    const fullBronzeMidY = PY + LOBBY_H + fullBronzeH / 2;
    const mulGeo = new THREE.BoxGeometry(0.24, fullBronzeH, 0.24);
    const mulInst = new THREE.InstancedMesh(mulGeo, bronzeMat, mulPts.length);
    mulInst.castShadow = true;
    mulPts.forEach(([mx, mz, isCol], idx) => {
      dm.position.set(mx, fullBronzeMidY, mz);
      dm.scale.set(isCol ? 2.4 : 1.0, 1.0, isCol ? 2.4 : 1.0);
      dm.updateMatrix();
      mulInst.setMatrixAt(idx, dm.matrix);
    });
    mulInst.instanceMatrix.needsUpdate = true;
    bronzeGrp.add(mulInst);

    // 4 Crisp Re-entrant Miesian Bronze Corner Column Fins (classic L-detail!)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addBox(bronzeGrp, 0.85, fullBronzeH, 0.85, sx * (TW / 2 + 0.05), fullBronzeMidY, TCZ + sz * (TD / 2 + 0.05), bronzeMat);
      }
    }

    // =========================================================================
    // LAYER 5: GLAZING — AMBER-GREY TINTED CURTAIN GLASS & LOUVERED CROWN
    // =========================================================================
    const glaz = this.layerGroups.glazing;
    // Continuous warm amber-grey tinted curtain glass prism wrapping Levels 2–36!
    addBox(glaz, TW - 0.16, shaftH, TD - 0.16, 0, shaftMidY, TCZ, amberGlassMat, false, false);
    // Recessed transparent double-height lobby glass wall (set back 3.8 m inside the bronze perimeter pilotis!)
    addBox(glaz, TW - 8.2, LOBBY_H - 0.2, TD - 7.6, 0, PY + LOBBY_H / 2, TCZ, clearLobbyGlassMat, false, false);
    // Slim bronze lobby glass mullions + 3 Iconic Park Avenue Bronze Revolving Doors!
    for (let lx = -16.8; lx <= 16.8; lx += 2.8) {
      addBox(glaz, 0.09, LOBBY_H, 0.14, lx, PY + LOBBY_H / 2, TCZ + TD / 2 - 3.75, bronzeMat);
    }
    for (const dx of [-5.6, 0, 5.6]) {
      const revDoor = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.75, 20), clearLobbyGlassMat);
      revDoor.position.set(dx, PY + 1.4, TCZ + TD / 2 - 3.75);
      glaz.add(revDoor);
      const revCap = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.16, 20), bronzeMat);
      revCap.position.set(dx, PY + 2.82, TCZ + TD / 2 - 3.75);
      glaz.add(revCap);
    }

    // Crowning 3-Story Louvered Bronze Mechanical Capital (+143.1 to +156.6 m)
    addBox(glaz, TW - 0.2, CROWN_H, TD - 0.2, 0, SHAFT_TOP + CROWN_H / 2, TCZ, darkBronzeMat, true, true);
    // Crisp horizontal bronze mechanical intake louvers wrapping the top 3 floors!
    for (let ly = SHAFT_TOP + 1.2; ly < TOTAL_TOP - 0.8; ly += 1.35) {
      addBox(glaz, TW + 0.26, 0.24, TD + 0.26, 0, ly, TCZ, bronzeMat);
    }
    // Crisp crowning roof parapet coping
    addBox(glaz, TW + 0.5, 0.65, TD + 0.5, 0, TOTAL_TOP + 0.25, TCZ, bronzeMat);

    // =========================================================================
    // LAYER 6: LOBBY — ROMAN TRAVERTINE ELEVATOR CORES & FOUR SEASONS GLIMPSE
    // =========================================================================
    const lobby = this.layerGroups.lobby;
    // Twin massive book-matched Roman Travertine elevator bank monoliths flanking the central axis!
    addBox(lobby, 11.2, LOBBY_H - 0.15, 10.6, -8.6, PY + LOBBY_H / 2, TCZ - 1.5, travertineMat, true, true);
    addBox(lobby, 11.2, LOBBY_H - 0.15, 10.6, 8.6, PY + LOBBY_H / 2, TCZ - 1.5, travertineMat, true, true);
    // Flush bronze elevator doors recessed neatly into the travertine elevator shafts
    for (const bx of [-11.5, -8.6, -5.7, 5.7, 8.6, 11.5]) {
      addBox(lobby, 1.35, 2.55, 0.12, bx, PY + 1.3, TCZ + 3.82, bronzeMat);
    }
    // Ground-floor travertine reception desk & Four Seasons Pool Room marble pool glimpsed in the rear wing!
    addBox(lobby, 4.4, 1.05, 0.95, 0, PY + 0.55, TCZ - 3.6, travertineMat);
    addBox(lobby, 6.2, 0.45, 6.2, 0, PY + 0.25, TCZ - 18.5, mirrorWaterMat);

    // =========================================================================
    // LAYER 7: LIGHTING — RICHARD KELLY LUMINOUS LOBBY CEILING & OFFICE BANDS
    // =========================================================================
    const lighting = this.layerGroups.lighting;
    // Continuous glowing white-diffused soffit ceiling wrapping the entire double-height colonnade & lobby!
    addBox(lighting, TW - 0.8, 0.16, TD - 0.8, 0, PY + LOBBY_H - 0.18, TCZ, this.ceilingGlowMat, false, false);
    const lLight1 = new THREE.PointLight('#ffe0a2', 14.0, 42, 1.7);
    lLight1.position.set(0, PY + 5.6, TCZ + 7.5);
    const lLight2 = new THREE.PointLight('#ffe0a2', 12.0, 38, 1.7);
    lLight2.position.set(-14, PY + 5.6, TCZ + 7.5);
    const lLight3 = new THREE.PointLight('#ffe0a2', 12.0, 38, 1.7);
    lLight3.position.set(14, PY + 5.6, TCZ + 7.5);
    lighting.add(lLight1, lLight2, lLight3);
    this.lobbyLights.push(lLight1, lLight2, lLight3);

    // Warm architectural perimeter office light bands visible subtly through the amber glass across 35 floors!
    const bandGeo = new THREE.BoxGeometry(TW - 2.4, 0.55, TD - 2.4);
    const bandInst = new THREE.InstancedMesh(bandGeo, this.officeGlowMat, 18);
    for (let k = 0; k < 18; k++) {
      const fl = k * 2;
      dm.position.set(0, PY + LOBBY_H + fl * FL_H + 2.6, TCZ);
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      bandInst.setMatrixAt(k, dm.matrix);
    }
    bandInst.instanceMatrix.needsUpdate = true;
    lighting.add(bandInst);

    // Separate Seagram Building + Plaza from the 360 m Park Ave Manhattan site so SectionBox wraps ONLY Seagram!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'seagram-building-375-park';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on the pink-granite Seagram Plaza between the two reflecting pools!
    this.scaleFigure = createHumanScaleFigure(4.5, PY, 32.0);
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

  /** Skyscraper Tectonic Exploded View: plaza → core/pilotis → travertine lobby → amber glass → bronze I-beam skin → lighting! */
  setExploded(v: number) {
    this.layerGroups.plaza.position.set(0, 0, 0);
    this.layerGroups.structure.position.set(0, 0, 0);
    this.layerGroups.lobby.position.set(0, v * 2.5, v * 12.0);
    this.layerGroups.glazing.position.set(0, v * 10.0, v * 16.0);
    this.layerGroups.bronze.position.set(v * 24.0, v * 6.0, 0);
    this.layerGroups.lighting.position.set(-v * 18.0, v * 8.0, 0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(6.0, 2.8, 38.0);
      this.controls.target.set(0, 6.0, 4.0);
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
      target: new THREE.Vector3(...(target ?? [0, 62, -6])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.ceilingGlowMat.emissiveIntensity = 1.6 + dusk * 2.6;
    this.officeGlowMat.emissiveIntensity = 0.45 + dusk * 1.85;
    for (const pl of this.lobbyLights) {
      pl.intensity = 12.0 + dusk * 26.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(118, 66, 224),
      target: new THREE.Vector3(0, 72, 10),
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
          .addScaledVector(dir, fwd * 8.0 * dt)
          .addScaledVector(right, strafe * 8.0 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 2.8;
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

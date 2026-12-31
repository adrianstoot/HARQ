import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { setupPhysicalEnvironment, type EnvironmentHandle } from '@/core/EnvironmentSetup';
import { createPostFX, type PostFXHandle } from '@/core/PostFX';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { buildSkyDome, createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import {
  pbrArchConcrete,
  pbrChicagoAsphalt,
  pbrMiesSteel,
  pbrRomanTravertine,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Piscinas das Marés — Tidal Swimming Pools (Leça da Palmeira, Matosinhos, 1961–1966)
 * Architect: Álvaro Siza Vieira · Site: Avenida da Liberdade, Matosinhos/Porto (41.1927° N, -8.7073° W)
 *
 * Authentic Critical Regionalism Masterpiece (Kenneth Frampton Landmark):
 * - Tucked strictly below the +4.2 m parapet of coastal Avenida da Liberdade so street passers-by
 *   retain a completely uninterrupted view of the Atlantic Ocean horizon.
 * - Phenomenological entry sequence: angled board-formed raw concrete ramps and parallel windowless
 *   labyrinth walls cut off coastal traffic noise and visual noise before releasing bathers onto the
 *   sunlit concrete decks and the roar of the Atlantic surf.
 * - Low changing pavilions, showers & café built from weathered board-formed concrete walls, dark
 *   linseed-oiled Baltic pine (madeira de riga) stall partitions, and low single-pitch patinated copper roofs.
 * - Two saltwater tidal pools woven directly into the rugged dark Atlantic granite outcrops:
 *   1) 33 m Adults’ Pool extending razor-sharp concrete basin walls straight into the Atlantic waves
 *      while leaving massive natural granite boulders untouched as living edges inside the water.
 *   2) Sheltered curvilinear Children’s Pool bridged by Siza’s crisp low concrete walkway.
 */

export const PISCINAS_LECA_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Costa de Leça da Palmeira, Av. da Liberdade, arena y Atlántico', en: '01 · Leça da Palmeira coast, Av. da Liberdade, beach & Atlantic Ocean' },
  { key: 'graniteReef', es: '02 · Arrecife natural de rocas graníticas atlánticas in situ', en: '02 · Natural Atlantic dark-granite coastal outcrops preserved in situ' },
  { key: 'rampsWalls', es: '03 · Secuencia de acceso: rampas quebradas y muros de hormigón visto', en: '03 · Phenomenological entry ramps & board-formed concrete walls' },
  { key: 'changingPavilions', es: '04 · Vestuarios y café semienterrados (madera de riga y cobre)', en: '04 · Semi-buried changing pavilions & café (dark Baltic pine & copper)' },
  { key: 'adultPool', es: '05 · Piscina oceánica de adultos (33 m) engarzada en la roca', en: '05 · 33 m saltwater Adults’ Tidal Pool woven into the Atlantic reef' },
  { key: 'childPool', es: '06 · Piscina infantil curva protegida y puente peatonal de hormigón', en: '06 · Sheltered curved Children’s Pool & low concrete footbridge' },
  { key: 'decks', es: '07 · Terrazas solárium, escaleras al agua y carpintería oscura', en: '07 · Concrete sunbathing decks, pool steps & dark timber benches' },
];

export const PISCINAS_LECA_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'ocean-overview',
    labelEs: 'Diálogo entre geometría y océano: las dos piscinas en la roca (3/4)',
    labelEn: 'Geometry meets Atlantic reef: tidal pools & changing pavilions (3/4)',
    pos: [-38, 17.5, 36],
    lookAt: [-4, 1.8, 0],
    detailEs: 'Emblema universal del Regionalismo Crítico (Kenneth Frampton): Álvaro Siza dibuja muros bajos de hormigón visto que se funden con las rocas graníticas negras sin superar nunca la cota del paseo marítimo.',
    detailEn: 'Universal icon of Critical Regionalism (Kenneth Frampton): Álvaro Siza weaves raw concrete walls between untouched black Atlantic boulders while keeping every roof below street parapet height.',
  },
  {
    id: 'adult-pool-horizon',
    labelEs: 'Piscina de adultos (33 m): fusión óptica con el horizonte atlántico',
    labelEn: '33 m Adults’ Pool: optical merger with the open Atlantic horizon',
    pos: [-4.5, 2.5, 16.5],
    lookAt: [-19.5, 1.2, -12.0],
    detailEs: 'Dos líneas rectas impecables de hormigón encofrado recortan el agua salada contra las rocas naturales del arrecife, confundiendo la lámina tranquila de la piscina con el océano abierto.',
    detailEn: 'Razor-sharp board-formed concrete walls frame tranquil saltwater directly against jagged dark granite outcrops, merging the pool surface seamlessly into the Atlantic horizon.',
  },
  {
    id: 'entry-ramp',
    labelEs: 'Ritual fenomenológico de acceso: rampa quebrada entre muros (1,70 m)',
    labelEn: 'Phenomenological descent: angled concrete entry ramp (1.70 m)',
    pos: [17.8, 4.3, 18.5],
    lookAt: [13.2, 2.6, -4.0],
    detailEs: 'Al descender desde la Avenida da Liberdade entre muros ciegos de hormigón, el visitante pierde temporalmente la vista del mar y la ciudad para percibir primero el olor salino y el estruendo de las olas.',
    detailEn: 'Descending from Avenida da Liberdade between windowless raw-concrete walls momentarily removes city and sea from view, heightening salt air and surf sound before revealing the pools.',
  },
  {
    id: 'changing-rooms',
    labelEs: 'Vestuarios bajo el paseo: hormigón visto, madera de riga y cobre',
    labelEn: 'Changing pavilions: board-formed concrete, dark pine & copper roofs',
    pos: [2.5, 3.2, -8.5],
    lookAt: [14.5, 2.4, -2.0],
    detailEs: 'Bajos pabellones de vestuarios, duchas y café cubiertos con faldones inclinados de cobre patinado y particiones de pino de Riga tratado con aceite quemado que resisten la salinidad atlántica.',
    detailEn: 'Low changing suites, showers and café sheltered beneath single-pitch patinated copper roofs with linseed-oiled Baltic pine partitions built to weather harsh Atlantic spray.',
  },
  {
    id: 'child-pool-bridge',
    labelEs: 'Piscina infantil curva, rocas protectoras y puente de hormigón',
    labelEn: 'Curved Children’s Pool, protective boulders & concrete footbridge',
    pos: [6.5, 5.2, 32.5],
    lookAt: [-4.5, 1.4, 20.0],
    detailEs: 'Resguardada tierra adentro por grandes bloques de granito y un muro curvo de hormigón, la piscina infantil articula un recinto tranquilo cruzado por un ligero puente peatonal.',
    detailEn: 'Shielded inland from Atlantic swells by massive granite outcrops and a sweeping curvilinear concrete wall, crossed cleanly by Siza’s low pedestrian footbridge.',
  },
  {
    id: 'street-horizon',
    labelEs: 'Respeto topográfico desde la Avenida da Liberdade (cota +4,2 m)',
    labelEn: 'Topographic humility from Avenida da Liberdade coastal road (+4.2 m)',
    pos: [30.0, 6.2, 6.0],
    lookAt: [-16.0, 1.8, 0.0],
    detailEs: 'Decisión urbana maestra de Siza: ningún volumen de los vestuarios sobrepasa el murete de la avenida costera, preservando intacta la mirada pública hacia el Atlántico desde Matosinhos.',
    detailEn: 'Siza’s master civic gesture: not a single pavilion roof rises above the coastal road wall, safeguarding the uninterrupted ocean view for everyone walking Avenida da Liberdade.',
  },
  {
    id: 'aerial-plan',
    labelEs: 'Planta cenital: trazado geométrico de Siza sobre el arrecife',
    labelEn: 'Aerial plan: Siza’s crisp concrete lines locked into the rock reef',
    pos: [-6, 56, 28],
    lookAt: [-2, 1.0, 2],
    detailEs: 'Lectura íntegra en planta de la obra más celebrada del joven Álvaro Siza: muros paralelos, ángulos quebrados de 30°, piscina oceánica de 33 m y piscina circular infantil.',
    detailEn: 'Complete overhead reading of young Álvaro Siza’s masterpiece: parallel service walls, angled 30° descent corridors, 33 m ocean pool and curved children’s basin.',
  },
];

/** 1024px Weathered Dark Atlantic Granite Reef PBR (Leça da Palmeira Coast!) */
function createAtlanticGranitePbr(): THREE.MeshStandardMaterial {
  let a = 2101 >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3c3a37';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 220; i++) {
    const x = rnd() * S, y = rnd() * S, r = 18 + rnd() * 76;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rnd() > 0.45 ? 'rgba(110,104,92,0.18)' : 'rgba(22,22,20,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  for (let i = 0; i < 14000; i++) {
    const v = 35 + Math.floor(rnd() * 88);
    ctx.fillStyle = `rgb(${v},${v - 2},${v - 4})`;
    ctx.fillRect(rnd() * S, rnd() * S, 2.5, 2.5);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0.06 });
}

/** Natural Golden Matosinhos Atlantic Beach Sand PBR */
function createAtlanticSandPbr(): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cdb892';
  ctx.fillRect(0, 0, S, S);
  let a = 2102 >>> 0;
  for (let i = 0; i < 16000; i++) {
    a = (a + 0x6d2b79f5) | 0;
    const v = ((a ^ (a >>> 15)) & 31) - 15;
    ctx.fillStyle = `rgb(${205 + v},${184 + v},${146 + v})`;
    ctx.fillRect((i * 73) % S, (i * 197) % S, 2, 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(16, 18);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.94, metalness: 0.02 });
}

/** Organic Jagged Sculpted Atlantic Granite Outcrop Builder (Seeded Deterministic Displacement!) */
function createGraniteOutcrop(
  x: number, y: number, z: number,
  rx: number, ry: number, rz: number,
  mat: THREE.Material,
  seed: number,
): THREE.Mesh {
  const geo = new THREE.IcosahedronGeometry(1.0, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    const n =
      Math.sin(vx * 3.1 + seed) * 0.16 +
      Math.cos(vy * 4.3 + seed * 1.7) * 0.14 +
      Math.sin(vz * 2.9 - seed * 0.9) * 0.16;
    // Flatten underside softly while keeping craggy faceted Atlantic basalt ridges above!
    const s = 1.0 + n;
    pos.setXYZ(i, vx * rx * s, vy * ry * (vy < 0 ? 0.55 : s), vz * rz * s);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export class PiscinasLecaScene implements ArchvizSceneController {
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
  private oceanMesh!: THREE.Mesh;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, -1, 8, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#274159');
    this.scene.fog = new THREE.FogExp2('#c6d6e2', 0.0014);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.2, 720);
    this.camera.position.set(-38, 17.5, 36);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(-4, 1.8, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 180;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.98,
      shadowMapSize: 2048,
      sunIntensity: 3.0,
      envIntensity: 0.74,
    });
    this.env.sunLight.position.set(-55, 58, 48);
    this.env.sunLight.shadow.camera.left = -46;
    this.env.sunLight.shadow.camera.right = 46;
    this.env.sunLight.shadow.camera.top = 46;
    this.env.sunLight.shadow.camera.bottom = -46;
    this.env.sunLight.shadow.camera.far = 210;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of PISCINAS_LECA_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // Authentic Siza Coastal Materials (Weathered Board-Formed Concrete, Dark Oiled Baltic Pine, Patinated Copper, Granite Reef, Atlantic Ocean!)
    const sizaConcreteMat = pbrArchConcrete({ base: '#b5afa4', repeatX: 5, repeatY: 2, roughness: 0.86, tieHoles: true, seed: 2103 });
    const deckConcreteMat = pbrArchConcrete({ base: '#c4beb2', repeatX: 8, repeatY: 8, roughness: 0.82, tieHoles: false, seed: 2104 });
    const darkPineMat = new THREE.MeshStandardMaterial({ color: '#331f14', roughness: 0.62, metalness: 0.04 });
    const copperRoofMat = pbrMiesSteel({ color: '#456a5d', repeatX: 4, repeatY: 2, roughness: 0.38, metalness: 0.70, seed: 2105 });
    const graniteMat = createAtlanticGranitePbr();
    const sandMat = createAtlanticSandPbr();
    const roadMat = pbrChicagoAsphalt({ repeatX: 4, repeatY: 18, seed: 2106 });
    const sidewalkMat = pbrRomanTravertine({ repeatX: 4, repeatY: 20, seed: 2107 });
    const oceanWaterMat = new THREE.MeshStandardMaterial({
      color: '#1b4764',
      roughness: 0.14,
      metalness: 0.68,
      envMapIntensity: 1.6,
    });
    const poolWaterMat = new THREE.MeshStandardMaterial({
      color: '#257c8c',
      roughness: 0.08,
      metalness: 0.56,
      transparent: true,
      opacity: 0.84,
      envMapIntensity: 1.65,
    });
    const surfFoamMat = new THREE.MeshStandardMaterial({
      color: '#e5eff2',
      roughness: 0.65,
      transparent: true,
      opacity: 0.52,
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
    // LAYER 1: SITE — AV. DA LIBERDADE SEAWALL (+4.2 m), BEACH & ATLANTIC OCEAN
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'piscinas-leca');
    if (satBase) site.add(satBase);

    // Coastal Avenue da Liberdade elevated plateau on East (+X >= 22, y = +4.2 m!)
    addBox(site, 84, 4.4, 240, 64, 2.0, 0, roadMat, false, true);
    addBox(site, 6.2, 4.5, 240, 23.0, 2.05, 0, sidewalkMat, true, true);
    // Crisp low coastal street parapet wall (top y = +4.95 m — ZERO Siza roofs rise above this line!)
    addBox(site, 0.45, 0.85, 240, 20.1, 4.65, 0, sizaConcreteMat, true, true);
    // Sloped golden Atlantic beach sand apron beneath the pools & rocks
    const sandSlope = new THREE.Mesh(new THREE.BoxGeometry(46, 0.45, 240), sandMat);
    sandSlope.position.set(-2.0, 0.12, 0);
    sandSlope.rotation.z = 0.045;
    sandSlope.receiveShadow = true;
    site.add(sandSlope);
    // Vast Atlantic Ocean stretching West (-X) to the horizon (animated gently in loop!)
    this.oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(340, 340, 18, 18), oceanWaterMat);
    this.oceanMesh.rotation.x = -Math.PI / 2;
    this.oceanMesh.position.set(-165, 0.18, 0);
    this.oceanMesh.receiveShadow = true;
    site.add(this.oceanMesh);
    // Subtle translucent coastal surf foam band along the rocky edge
    addBox(site, 3.2, 0.04, 140, -25.5, 0.22, 0, surfFoamMat, false, false);

    // =========================================================================
    // LAYER 2: NATURAL ATLANTIC DARK-GRANITE REEF PRESERVED IN SITU!
    //   Massive jagged outcrops weaving straight through the Adults' & Children's pools!
    // =========================================================================
    const reef = this.layerGroups.graniteReef;
    const boulders: [number, number, number, number, number, number, number][] = [
      // Huge northern Atlantic headland boulders framing the North edge of the 33 m Adult Pool!
      [-18.0, 0.6, -24.5, 6.2, 2.6, 5.4, 11],
      [-10.0, 0.8, -22.5, 5.4, 2.4, 4.8, 12],
      [-2.5, 1.0, -24.0, 5.0, 2.2, 4.5, 13],
      // Natural living rock boulders jutting RIGHT INTO the Adult Pool basin (iconic Siza gesture!)
      [-9.5, 0.4, -14.0, 3.6, 1.5, 3.2, 14],
      [-8.2, 0.5, -5.5, 3.2, 1.4, 2.8, 15],
      [-11.8, 0.3, 6.5, 2.8, 1.2, 2.6, 16],
      // Seaward wave-breaker boulders off the West concrete wall of the Adult Pool
      [-28.5, 0.3, -10.0, 4.5, 1.8, 4.2, 17],
      [-27.5, 0.2, 4.0, 4.2, 1.6, 3.8, 18],
      [-26.0, 0.4, 15.5, 5.0, 2.1, 4.6, 19],
      // Protective boulder cluster shielding the Children's Pool on the South-West flank!
      [-14.5, 0.7, 21.0, 4.8, 2.3, 4.4, 20],
      [-10.5, 0.8, 28.0, 5.2, 2.2, 4.8, 21],
      [-2.5, 0.9, 30.5, 4.4, 1.9, 4.0, 22],
      // Scattered low coastal reef rocks north & south along Leça beach
      [-18.0, 0.3, -36.0, 5.8, 1.9, 5.0, 23],
      [-16.0, 0.3, 38.0, 5.5, 1.8, 5.2, 24],
    ];
    for (const [bx, by, bz, rx, ry, rz, sd] of boulders) {
      reef.add(createGraniteOutcrop(bx, by, bz, rx, ry, rz, graniteMat, sd));
    }

    // =========================================================================
    // LAYER 3: PHENOMENOLOGICAL ENTRY RAMPS & BOARD-FORMED CONCRETE WALLS
    //   Long angled descent tucked cleanly below the +4.2 m Av. da Liberdade coastal seawall!
    // =========================================================================
    const ramps = this.layerGroups.rampsWalls;
    // Main Upper Retaining Wall backing the entire complex against Avenida da Liberdade (X = +19.8)
    addBox(ramps, 0.55, 4.4, 62.0, 19.8, 2.15, 0, sizaConcreteMat, true, true);
    // Iconic Angled Entry Ramp descending gently from Street (+4.2 m at Z=+22) down to Deck (+1.45 m at Z=+2)!
    const rampLen = 22.0;
    const rampMesh = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, rampLen), deckConcreteMat);
    rampMesh.position.set(17.8, 2.75, 11.5);
    rampMesh.rotation.x = 0.125; // Smooth ~7° phenomenological slope!
    rampMesh.castShadow = true; rampMesh.receiveShadow = true;
    ramps.add(rampMesh);
    // Parallel Windowless Board-Formed Screen Wall cutting off horizon sightline during the descent!
    addBox(ramps, 0.34, 3.0, 23.0, 16.3, 2.95, 11.2, sizaConcreteMat, true, true);
    // Signature Siza 30°-angled turning baffle wall guiding bathers out toward the sunlit decks & pools!
    const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 2.75, 14.0), sizaConcreteMat);
    baffle.position.set(10.5, 2.55, 12.5);
    baffle.rotation.y = Math.PI / 6;
    baffle.castShadow = true; baffle.receiveShadow = true;
    ramps.add(baffle);

    // =========================================================================
    // LAYER 4: SEMI-BURIED CHANGING PAVILIONS, SHOWERS & CAFÉ (PINE + COPPER!)
    //   All roofs stay cleanly BELOW y = +4.15 m (preserving the street's Atlantic horizon!)
    // =========================================================================
    const pav = this.layerGroups.changingPavilions;
    const PAVY0 = 1.40;
    const PAVH = 2.45; // Top wall y = 3.85 m < 4.20 m coastal street datum!
    // Men's & Women's Changing Rooms + Shower Courts arrayed linearly beneath the street seawall (X ∈ [11.5, 19.6], Z ∈ [-22, +6])
    addBox(pav, 8.2, 0.24, 30.0, 15.5, PAVY0, -8.0, deckConcreteMat, true, true);
    // Longitudinal board-formed concrete walls framing the changing bays
    addBox(pav, 0.32, PAVH, 28.0, 11.6, PAVY0 + PAVH / 2, -8.0, sizaConcreteMat, true, true);
    for (const wz of [-22.0, -14.5, -7.5, -0.5, 6.5]) {
      addBox(pav, 8.0, PAVH, 0.28, 15.6, PAVY0 + PAVH / 2, wz, sizaConcreteMat, true, true);
    }
    // Dark linseed-oiled Baltic pine (madeira de riga) changing-stall doors & slatted benches
    for (let sz = -20.5; sz <= 4.5; sz += 2.2) {
      addBox(pav, 0.10, 2.05, 1.35, 13.8, PAVY0 + 1.05, sz, darkPineMat, true, true);
    }
    // Signature Siza Single-Pitch Overhanging Patinated Copper Roof Slabs (sloping subtly seaward, max y = 4.12 m!)
    const mainCopperRoof = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.16, 29.8), copperRoofMat);
    mainCopperRoof.position.set(15.3, PAVY0 + PAVH + 0.18, -8.0);
    mainCopperRoof.rotation.z = 0.045;
    mainCopperRoof.castShadow = true; mainCopperRoof.receiveShadow = true;
    pav.add(mainCopperRoof);
    // Dark timber fascia soffit beneath the overhanging copper roof edge
    addBox(pav, 0.24, 0.24, 29.8, 10.8, PAVY0 + PAVH - 0.04, -8.0, darkPineMat);

    // Southern Bar / Café Pavilion with deep shaded porch overlooking the Children's Pool (Z ∈ [16, 27])
    addBox(pav, 6.8, PAVH, 0.28, 14.8, PAVY0 + PAVH / 2, 26.5, sizaConcreteMat, true, true);
    addBox(pav, 0.30, PAVH, 9.5, 11.5, PAVY0 + PAVH / 2, 22.0, sizaConcreteMat, true, true);
    const cafeRoof = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.16, 11.4), copperRoofMat);
    cafeRoof.position.set(14.5, PAVY0 + PAVH + 0.18, 22.0);
    cafeRoof.rotation.z = 0.04;
    cafeRoof.castShadow = true;
    pav.add(cafeRoof);
    addBox(pav, 2.4, 0.95, 4.8, 14.2, PAVY0 + 0.55, 22.2, darkPineMat, true, true);

    // =========================================================================
    // LAYER 5: 33-METER SALTWATER ADULTS' TIDAL POOL WOVEN INTO THE REEF!
    //   Basin footprint: X ∈ [-24.0, -7.2], Z ∈ [-21.0, +12.0] (exact 33.0 m length!)
    // =========================================================================
    const adult = this.layerGroups.adultPool;
    const POOL_TOP = 1.05;
    // Submerged concrete pool floor + crisp West & South geometric board-formed sea walls slicing into the Atlantic!
    addBox(adult, 16.8, 0.35, 33.0, -15.6, -0.35, -4.5, deckConcreteMat, false, true);
    // Razor-sharp 33 m West Ocean Retaining Wall + overhanging coping edge facing the waves!
    addBox(adult, 0.68, 1.55, 33.4, -23.8, 0.32, -4.5, sizaConcreteMat, true, true);
    // Crisp South Transverse Basin Wall (17.2 m) separating the Adult Pool from the rocky cove
    addBox(adult, 17.4, 1.55, 0.68, -15.4, 0.32, 12.0, sizaConcreteMat, true, true);
    // Short East Concrete Edge Segments meeting the natural Atlantic boulders cleanly
    addBox(adult, 0.62, 1.45, 11.0, -7.2, 0.32, 6.5, sizaConcreteMat, true, true);
    // Turquoise-emerald sunlit saltwater surface aligned visually with the Atlantic Ocean horizon!
    addBox(adult, 16.2, 0.14, 32.2, -15.6, 0.88, -4.5, poolWaterMat, false, true);

    // =========================================================================
    // LAYER 6: SHELTERED CURVED CHILDREN'S POOL & CONCRETE FOOTBRIDGE!
    //   Centered at (-4.8, 0, +21.5), R = 6.2 m — nestled behind protective granite outcrops!
    // =========================================================================
    const child = this.layerGroups.childPool;
    const CX = -4.8, CZ = 21.5, CR = 6.2;
    // Circular concrete basin floor & protective curved seaward concrete wall arc
    const childFloor = new THREE.Mesh(new THREE.CylinderGeometry(CR, CR, 0.32, 32), deckConcreteMat);
    childFloor.position.set(CX, 0.25, CZ);
    childFloor.receiveShadow = true;
    child.add(childFloor);
    const childWall = new THREE.Mesh(
      new THREE.CylinderGeometry(CR + 0.42, CR + 0.48, 1.25, 32, 1, true, Math.PI * 0.72, Math.PI * 1.15),
      sizaConcreteMat,
    );
    childWall.material.side = THREE.DoubleSide;
    childWall.position.set(CX, 0.75, CZ);
    childWall.castShadow = true; childWall.receiveShadow = true;
    child.add(childWall);
    // Shallow shimmering turquoise saltwater mirror in the Children's Pool
    const childWater = new THREE.Mesh(new THREE.CylinderGeometry(CR - 0.1, CR - 0.1, 0.12, 32), poolWaterMat);
    childWater.position.set(CX, 0.96, CZ);
    child.add(childWater);
    // ICONIC SIZA LOW CONCRETE FOOTBRIDGE spanning diagonally across the Children's Pool!
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.26, 1.85), deckConcreteMat);
    bridge.position.set(CX + 0.4, 1.48, CZ - 1.2);
    bridge.rotation.y = -0.32;
    bridge.castShadow = true; bridge.receiveShadow = true;
    child.add(bridge);
    const brParapet = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.55, 0.16), sizaConcreteMat);
    brParapet.position.set(CX + 0.15, 1.82, CZ - 2.02);
    brParapet.rotation.y = -0.32;
    brParapet.castShadow = true;
    child.add(brParapet);

    // =========================================================================
    // LAYER 7: SUNBATHING CONCRETE DECKS, POOL STEPS & DARK PINE BENCHES
    // =========================================================================
    const decks = this.layerGroups.decks;
    // Broad geometric sunbathing solarium terrace linking the changing rooms to both pools!
    addBox(decks, 17.5, 0.42, 34.0, 2.2, 1.22, -4.0, deckConcreteMat, true, true);
    addBox(decks, 14.0, 0.42, 16.0, 4.5, 1.22, 20.0, deckConcreteMat, true, true);
    // Narrow cantilevered concrete sunbathing pier hugging the South rim of the 33 m Adult Pool!
    addBox(decks, 16.8, 0.34, 2.6, -15.4, POOL_TOP, 13.4, deckConcreteMat, true, true);
    // Stepped broad concrete staircase descending gently into the Adults' Pool!
    for (let s = 0; s < 5; s++) {
      addBox(decks, 0.55, 0.20, 4.8, -6.9 - s * 0.45, 1.08 - s * 0.22, 3.0, deckConcreteMat, true, true);
    }
    // Minimal dark Baltic pine sunbathing benches along the main solarium deck
    for (const bz of [-16.0, -7.0, 2.0, 11.0]) {
      addBox(decks, 0.72, 0.42, 3.2, 8.8, 1.62, bz, darkPineMat, true, true);
    }

    // Separate Site (Road, Beach, Ocean) from Siza's Architecture + Reef so SectionBox tightly frames the pools!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'piscinas-leca-complex';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on the sunlit concrete solarium terrace overlooking the 33 m ocean pool (1.75 m)
    this.scaleFigure = createHumanScaleFigure(-4.2, 1.43, 13.0);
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

  setExploded(v: number) {
    this.layerGroups.graniteReef.position.set(0, 0, 0);
    this.layerGroups.adultPool.position.set(-v * 6.0, v * 1.5, 0);
    this.layerGroups.childPool.position.set(0, v * 2.0, v * 6.0);
    this.layerGroups.decks.position.set(0, v * 3.5, 0);
    this.layerGroups.rampsWalls.position.set(v * 5.0, v * 4.5, 0);
    this.layerGroups.changingPavilions.position.set(v * 8.0, v * 7.5, 0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(2.0, 3.1, 12.0);
      this.controls.target.set(-14.0, 1.6, -6.0);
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
      target: new THREE.Vector3(...(target ?? [-4, 1.8, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(-38, 17.5, 36),
      target: new THREE.Vector3(-4, 1.8, 0),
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
    const t = this.clock.elapsedTime;
    if (this.scanActive) this.scanMat.uniforms.uTime.value = t;
    // Gentle Atlantic Ocean tidal breath
    if (this.oceanMesh) this.oceanMesh.position.y = 0.16 + Math.sin(t * 0.85) * 0.08;

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-7.5 * dt);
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
          .addScaledVector(dir, fwd * 5.5 * dt)
          .addScaledVector(right, strafe * 5.5 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 3.1;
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

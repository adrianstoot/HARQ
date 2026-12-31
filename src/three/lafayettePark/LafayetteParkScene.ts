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
  pbrChicagoBuffBrick,
  pbrClearPlateGlass,
  pbrMiesSteel,
  pbrPrairieLawn,
  pbrRomanTravertine,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Lafayette Park (Detroit, Michigan, 1955–1963)
 * Architects: Ludwig Mies van der Rohe, Ludwig Hilberseimer (Urbanism) & Alfred Caldwell (Landscape)
 * Site: 1 Lafayette Plaisance, Detroit (42.3408° N, -83.0309° W)
 *
 * Authentic Post-War Modernist Superblock & Landscape Urbanism Reconstruction:
 * - Traffic-free 78-acre pedestrian superblock centered on the 13-acre Lafayette Plaisance Park,
 *   separating automobiles into depressed sunken parking courts (-1.25 m below lawn grade).
 * - The Pavilion Apartments (1958): 22-story (66.2 m) silver-anodized aluminum & tinted-glass slab
 *   (62.0 × 18.6 m, 10×3 bays on a 6.2 m structural module) lifted on recessed travertine-plinth pilotis.
 * - Two-story Miesian Townhouse Rows: matte-black steel framing, continuous floor-to-ceiling glass
 *   and warm buff-brick solid end walls framing private terraces along the shared meadow.
 * - One-story Courtyard (Atrium) Houses: transparent glass living pavilions wrapped by 2.15 m buff-brick
 *   privacy garden walls directly realizing Mies’s 1930s Court House research.
 * - Alfred Caldwell Midwest Prairie Landscape: sculptural honey-locust groves, sweeping lawns and
 *   uninterrupted pedestrian walks integrated with the real Detroit georeferenced site.
 */

export const LAFAYETTE_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Parque Lafayette Plaisance (Alfred Caldwell) y Detroit', en: '01 · Lafayette Plaisance Park (Alfred Caldwell) & Detroit' },
  { key: 'urbanism', es: '02 · Superbloque peatonal (Hilberseimer) y aparcamiento hundido', en: '02 · Pedestrian superblock (Hilberseimer) & sunken parking' },
  { key: 'pavilionStruct', es: '03 · Torre Pavilion (22 plantas): pilotes, retícula y zócalo', en: '03 · Pavilion Tower (22 stories): pilotis, grid & plinth' },
  { key: 'pavilionSkin', es: '04 · Muro cortina en aluminio anodizado plata y vidrio (Pavilion)', en: '04 · Silver-anodized aluminum & glass curtain wall (Pavilion)' },
  { key: 'townhouses', es: '05 · Hileras de townhouses (2 plantas): acero negro y ladrillo', en: '05 · Two-story townhouse rows: black steel, glass & buff brick' },
  { key: 'courthouses', es: '06 · Casas-patio (1 planta) con muros de privacidad en ladrillo', en: '06 · One-story courtyard houses with buff-brick garden walls' },
  { key: 'interior', es: '07 · Vestíbulo transparente del Pavilion e interiores domésticos', en: '07 · Pavilion recessed lobby, residential interiors & lighting' },
];

export const LAFAYETTE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Conjunto integral: Torre Pavilion, townhouses y parque (3/4)',
    labelEn: 'Full ensemble: Pavilion Tower, townhouses & Plaisance park (3/4)',
    pos: [86, 36, 92],
    lookAt: [-2, 20, -4],
    detailEs: 'Síntesis ejemplar de Mies van der Rohe, Ludwig Hilberseimer y Alfred Caldwell: una torre laminar de aluminio plata convive con viviendas bajas de vidrio y ladrillo dentro de un gran parque sin coches.',
    detailEn: 'Exemplary synthesis by Mies van der Rohe, Ludwig Hilberseimer and Alfred Caldwell uniting a 22-story silver aluminum slab with low-rise glass-and-brick housing in a traffic-free park.',
  },
  {
    id: 'plaisance-park',
    labelEs: 'Parque Lafayette Plaisance y arboleda de Caldwell (1,70 m)',
    labelEn: 'Lafayette Plaisance Park & Caldwell honey-locust groves (1.70 m)',
    pos: [2, 2.6, 12],
    lookAt: [-16, 16, -24],
    detailEs: 'Desde la pradera peatonal diseñada por Alfred Caldwell, las copas ligeras de las acacias filtran la luz sobre la retícula plateada de 22 plantas de The Pavilion Apartments.',
    detailEn: 'From Alfred Caldwell’s traffic-free prairie meadow, airy honey-locust canopies filter daylight across the gleaming 22-story silver aluminum grid of The Pavilion.',
  },
  {
    id: 'townhouse-row',
    labelEs: 'Townhouses de 2 plantas: acero negro, vidrio y ladrillo ocre',
    labelEn: 'Two-story townhouses: matte-black steel, glass & buff brick',
    pos: [-4, 3.4, 44],
    lookAt: [-22, 3.4, 24],
    detailEs: 'Hileras residenciales bajas de transparencia continua hacia el parque, rematadas por testeros ciegos de ladrillo claro y carpintería de acero negro pintado a módulo exacto.',
    detailEn: 'Low-rise residential rows pairing continuous floor-to-ceiling glazing toward the lawn with crisp matte-black steel frames and solid buff-brick end walls.',
  },
  {
    id: 'courtyard-houses',
    labelEs: 'Casas-patio de 1 planta (herencia de las Court Houses de Mies)',
    labelEn: 'One-story courtyard houses (realizing Mies’s Court House studies)',
    pos: [45, 12.0, 12],
    lookAt: [24, 1.6, -2],
    detailEs: 'Pabellones acristalados de una sola altura envueltos por muros de ladrillo de 2,15 m que crean jardines privados cerrados al exterior y abiertos enteramente a la luz cenital.',
    detailEn: 'Single-story transparent pavilions wrapped in 2.15 m buff-brick privacy walls forming serene private garden courts directly derived from Mies’s 1930s studies.',
  },
  {
    id: 'pavilion-lobby',
    labelEs: 'Vestíbulo transparente y basamento de travertino del Pavilion',
    labelEn: 'Pavilion recessed transparent lobby & travertine podium',
    pos: [-4, 2.7, -4],
    lookAt: [-16, 3.4, -22],
    detailEs: 'Al igual que en Lake Shore Drive, la planta baja se retrae tras una columnata perimetral sobre travertino romano, permitiendo que el paisaje verde atraviese visualmente la torre.',
    detailEn: 'Recessing the clear glass lobby behind perimeter pilotis over a Roman travertine plinth allows the park landscape to flow visually right through the tower base.',
  },
  {
    id: 'sunken-parking',
    labelEs: 'Separación tráfico-peatón: aparcamiento hundido de Hilberseimer',
    labelEn: 'Hilberseimer traffic separation: sunken automobile court',
    pos: [74, 15, 20],
    lookAt: [52, 0.2, -2],
    detailEs: 'Los automóviles se ocultan 1,25 m por debajo de la cota del césped tras muros de hormigón limpio, liberando la totalidad del parque central para el paseo seguro.',
    detailEn: 'Automobiles are depressed 1.25 m below lawn datum behind crisp concrete retaining walls, keeping the entire 13-acre central park completely car-free.',
  },
  {
    id: 'superblock-plan',
    labelEs: 'Planta urbana cenital: superbloque moderno (Mies + Hilberseimer)',
    labelEn: 'Aerial masterplan: modern superblock (Mies + Hilberseimer)',
    pos: [10, 128, 76],
    lookAt: [0, 8, 2],
    detailEs: 'Lectura ortogonal del mayor conjunto residencial de Mies van der Rohe en el mundo: equilibrio de densidad entre torre laminar, hileras de dos plantas, casas-patio y pradera común.',
    detailEn: 'Orthogonal masterplan reading of the world’s largest collection of Mies van der Rohe housing: high-rise slab, low-rise rows, court houses and shared meadow.',
  },
];

function createDetroitContextMat(tint: string): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 10; r++) {
    for (let col = 0; col < 8; col++) {
      ctx.fillStyle = '#252b34';
      ctx.fillRect(18 + col * 60, 18 + r * 48, 34, 28);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.8, metalness: 0.06 });
}

export class LafayetteParkScene implements ArchvizSceneController {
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
  private interiorLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;
  private unitGlowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, -2, 72, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#233042');
    this.scene.fog = new THREE.FogExp2('#b6c5d2', 0.00115);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.25, 860);
    this.camera.position.set(86, 36, 92);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(-2, 20, -4);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.8;
    this.controls.maxDistance = 320;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.96,
      shadowMapSize: 2048,
      sunIntensity: 2.75,
      envIntensity: 0.72,
    });
    this.env.sunLight.position.set(88, 96, 78);
    this.env.sunLight.shadow.camera.left = -82;
    this.env.sunLight.shadow.camera.right = 82;
    this.env.sunLight.shadow.camera.top = 92;
    this.env.sunLight.shadow.camera.bottom = -58;
    this.env.sunLight.shadow.camera.far = 340;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of LAFAYETTE_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // Authentic 1024px Procedural PBR Materials (Silver Anodized Aluminum, Black Steel, Buff Brick, Travertine & Prairie Lawn!)
    const silverAlumMat = pbrMiesSteel({ color: '#cfd5db', repeatX: 2, repeatY: 6, roughness: 0.26, metalness: 0.86, seed: 1301 });
    const darkAlumMat = pbrMiesSteel({ color: '#2b2f35', repeatX: 2, repeatY: 4, roughness: 0.36, metalness: 0.76, seed: 1302 });
    const blackSteelMat = pbrMiesSteel({ color: '#1b1d21', repeatX: 2, repeatY: 2, roughness: 0.38, metalness: 0.78, seed: 1303 });
    const buffBrickMat = pbrChicagoBuffBrick({ repeatX: 6, repeatY: 2, seed: 1304 });
    const wallBrickMat = pbrChicagoBuffBrick({ repeatX: 5, repeatY: 1, seed: 1305 });
    const travertineMat = pbrRomanTravertine({ repeatX: 14, repeatY: 8, seed: 1306 });
    const concreteMat = pbrArchConcrete({ base: '#bab6ae', repeatX: 6, repeatY: 2, roughness: 0.84, tieHoles: false, seed: 1307 });
    const asphaltMat = pbrChicagoAsphalt({ repeatX: 12, repeatY: 16, seed: 1308 });
    const lawnMat = pbrPrairieLawn({ repeatX: 18, repeatY: 18, seed: 1309 });
    const clearGlassMat = pbrClearPlateGlass();
    const pavilionGlassMat = new THREE.MeshStandardMaterial({
      color: '#5b7285',
      roughness: 0.14,
      metalness: 0.44,
      transparent: true,
      opacity: 0.68,
      envMapIntensity: 1.55,
    });
    const interiorPlasterMat = new THREE.MeshStandardMaterial({ color: '#e8e2d5', roughness: 0.85, metalness: 0.02 });
    this.glowMat = new THREE.MeshStandardMaterial({
      color: '#fff4d6',
      emissive: new THREE.Color('#ffd890'),
      emissiveIntensity: 1.45,
      roughness: 0.25,
    });
    this.unitGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffeac4',
      emissive: new THREE.Color('#ffcf84'),
      emissiveIntensity: 0.38,
      roughness: 0.42,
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
    // LAYER 1: SITE — LAFAYETTE PLAISANCE PARK (CALDWELL) & DETROIT CONTEXT
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'lafayette-park');
    if (satBase) site.add(satBase);

    // Non-overlapping Midwest prairie lawn plates cleanly framing the sunken parking court (X ∈ [46, 66], Z ∈ [-32, +16])!
    addBox(site, 166, 0.32, 220, -37, -0.16, 0, lawnMat, false, true);    // West & Central Park (X ∈ [-120, +46])
    addBox(site, 54, 0.32, 220, 93, -0.16, 0, lawnMat, false, true);      // Far East Strip (X ∈ [+66, +120])
    addBox(site, 20, 0.32, 78, 56, -0.16, -71, lawnMat, false, true);     // North of parking (Z ∈ [-110, -32])
    addBox(site, 20, 0.32, 94, 56, -0.16, 63, lawnMat, false, true);      // South of parking (Z ∈ [+16, +110])

    // Perimeter Detroit Streets (E. Lafayette St South, Rivard St West, Orleans St East, Antietam Ave North)
    addBox(site, 260, 0.14, 16, 0, -0.02, 72, asphaltMat, false, true);
    addBox(site, 260, 0.14, 16, 0, -0.02, -74, asphaltMat, false, true);
    addBox(site, 16, 0.14, 240, -82, -0.02, 0, asphaltMat, false, true);
    addBox(site, 16, 0.14, 240, 82, -0.02, 0, asphaltMat, false, true);

    // Distant Detroit urban fabric (Lafayette Towers / Eastern Market brick & stone blocks outside superblock)
    const detBrickMat = createDetroitContextMat('#9f7c6c');
    const detStoneMat = createDetroitContextMat('#aeb3b8');
    addBox(site, 36, 42, 26, -112, 21, -28, detStoneMat, true, true);
    addBox(site, 28, 28, 44, -114, 14, 34, detBrickMat, true, true);
    addBox(site, 44, 22, 26, -34, 11, -104, detBrickMat, true, true);
    addBox(site, 38, 34, 24, 36, 17, -104, detStoneMat, true, true);

    // Alfred Caldwell Honey-Locust Groves across Lafayette Plaisance (carefully preserving camera corridors!)
    for (const [tx, tz, th, sd] of [
      [-52, -4, 10.6, 1320], [-44, 10, 9.8, 1321], [-34, 2, 11.0, 1322],
      [-22, 6, 9.4, 1323], [-10, -2, 10.2, 1324], [-6, 18, 9.0, 1325],
      [6, -14, 10.4, 1326], [8, 12, 9.6, 1327], [16, -24, 10.8, 1328],
      [34, -26, 9.5, 1329], [42, 34, 10.0, 1330], [-48, 38, 10.4, 1331],
      [-14, 48, 9.2, 1332], [22, 46, 9.8, 1333], [70, -18, 10.6, 1334],
      [70, 24, 10.2, 1335],
    ] as [number, number, number, number][]) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: URBANISM — HILBERSEIMER SUPERBLOCK WALKS & SUNKEN PARKING COURT
    // =========================================================================
    const urb = this.layerGroups.urbanism;
    // Depressed Sunken Automobile Court (X ∈ [46, 66], Z ∈ [-32, +16], floor y = -1.25 m!)
    addBox(urb, 20.4, 0.24, 48.4, 56, -1.36, -8, asphaltMat, false, true);
    // Crisp Architectural Concrete Retaining Walls around the Sunken Court (top y = +0.22 m!)
    addBox(urb, 0.55, 1.58, 48.6, 46.0, -0.56, -8, concreteMat, true, true);
    addBox(urb, 0.55, 1.58, 48.6, 66.0, -0.56, -8, concreteMat, true, true);
    addBox(urb, 20.6, 1.58, 0.55, 56.0, -0.56, -32.0, concreteMat, true, true);
    addBox(urb, 20.6, 1.58, 0.55, 56.0, -0.56, 16.0, concreteMat, true, true);
    // Parking bay striping & gentle entry ramp from Orleans Street East
    const lineMat = new THREE.MeshStandardMaterial({ color: '#d8d5cc', roughness: 0.9 });
    for (let z = -28; z <= 12; z += 4.0) {
      addBox(urb, 4.6, 0.03, 0.14, 49.0, -1.23, z, lineMat, false, true);
      addBox(urb, 4.6, 0.03, 0.14, 63.0, -1.23, z, lineMat, false, true);
    }
    // Pedestrian Concrete Spine Walks linking Pavilion, Courtyard Houses & Townhouse Rows car-free!
    addBox(urb, 3.4, 0.12, 86.0, 2.0, 0.04, 2.0, concreteMat, false, true);
    addBox(urb, 102.0, 0.12, 3.2, -2.0, 0.04, 12.5, concreteMat, false, true);
    addBox(urb, 34.0, 0.12, 2.8, 29.0, 0.04, -14.0, concreteMat, false, true);
    // Concrete pedestrian bridge spanning cleanly across the sunken parking court at Z = -8 with light open steel railings!
    addBox(urb, 22.0, 0.28, 3.2, 56.0, 0.08, -8.0, concreteMat, true, true);
    for (const rz of [-9.48, -6.52]) {
      addBox(urb, 21.6, 0.06, 0.06, 56.0, 1.06, rz, blackSteelMat, true, false);
      addBox(urb, 21.6, 0.04, 0.04, 56.0, 0.62, rz, blackSteelMat, false, false);
      for (let bx = 46.2; bx <= 65.8; bx += 2.45) {
        addBox(urb, 0.05, 0.92, 0.05, bx, 0.60, rz, blackSteelMat, false, false);
      }
    }

    // =========================================================================
    // LAYER 3 & 4: THE PAVILION APARTMENTS (22 STORIES, SILVER ANODIZED ALUMINUM)
    //   Center (-16, -24) · 10 × 3 bays @ 6.2 m = 62.0 × 18.6 m · Total height = 66.2 m
    // =========================================================================
    const pStruct = this.layerGroups.pavilionStruct;
    const pSkin = this.layerGroups.pavilionSkin;
    const intGrp = this.layerGroups.interior;

    const PX = -16.0, PZ = -24.0;
    const BAY = 6.2;
    const NX = 10, NZ = 3;
    const PW = NX * BAY; // 62.0 m
    const PD = NZ * BAY; // 18.6 m
    const PLINTH_Y = 0.72;
    const LOBBY_H = 5.8;
    const FL_H = 2.84;
    const RES_FLOORS = 21;
    const SHAFT_H = RES_FLOORS * FL_H; // 59.64 m
    const TOP_Y = PLINTH_Y + LOBBY_H + SHAFT_H; // 66.16 m

    // Raised Roman Travertine Stylobate Plinth + Wide South Entry Steps facing Plaisance Park
    addBox(pStruct, PW + 7.0, PLINTH_Y, PD + 6.4, PX, PLINTH_Y / 2, PZ, travertineMat, true, true);
    addBox(pStruct, 16.0, 0.24, 2.2, PX, 0.12, PZ + PD / 2 + 4.1, travertineMat, true, true);
    addBox(pStruct, 16.0, 0.24, 1.4, PX, 0.36, PZ + PD / 2 + 3.7, travertineMat, true, true);
    addBox(pStruct, 16.0, 0.24, 0.7, PX, 0.60, PZ + PD / 2 + 3.35, travertineMat, true, true);

    // 10×3 Grid Perimeter Pilotis (dark-charcoal/anodized steel columns supporting the elevated slab)
    for (let ix = 0; ix <= NX; ix++) {
      for (let iz = 0; iz <= NZ; iz++) {
        if (ix !== 0 && ix !== NX && iz !== 0 && iz !== NZ) continue;
        const cx = PX - PW / 2 + ix * BAY;
        const cz = PZ - PD / 2 + iz * BAY;
        addBox(pStruct, 0.62, LOBBY_H + 0.3, 0.62, cx, PLINTH_Y + LOBBY_H / 2, cz, darkAlumMat, true, true);
      }
    }
    // Twin internal concrete structural elevator & stair cores
    addBox(pStruct, 9.6, SHAFT_H - 1.2, 7.6, PX - 13.0, PLINTH_Y + LOBBY_H + SHAFT_H / 2, PZ, concreteMat, true, true);
    addBox(pStruct, 9.6, SHAFT_H - 1.2, 7.6, PX + 13.0, PLINTH_Y + LOBBY_H + SHAFT_H / 2, PZ, concreteMat, true, true);

    // InstancedMesh Silver-Anodized Aluminum Curtain Wall (Spandrel Bands + 1.55 m Mullions!)
    const dm = new THREE.Object3D();
    const spandrelMats: THREE.Matrix4[] = [];
    const mulMatrices: THREE.Matrix4[] = [];
    const unitGlowMatrices: THREE.Matrix4[] = [];

    for (let f = 0; f <= RES_FLOORS; f++) {
      const fy = PLINTH_Y + LOBBY_H + f * FL_H;
      dm.position.set(PX, fy, PZ);
      dm.rotation.set(0, 0, 0);
      dm.scale.set(PW + 0.16, 0.72, PD + 0.16);
      dm.updateMatrix();
      spandrelMats.push(dm.matrix.clone());
    }
    const subX = NX * 4;
    const subZ = NZ * 4;
    const midY = PLINTH_Y + LOBBY_H + SHAFT_H / 2;
    for (let i = 0; i <= subX; i++) {
      const mx = PX - PW / 2 + (i / subX) * PW;
      const isCol = i % 4 === 0;
      for (const side of [-1, 1]) {
        dm.position.set(mx, midY, PZ + side * (PD / 2 + 0.10));
        dm.scale.set(isCol ? 0.44 : 0.14, SHAFT_H + 0.7, isCol ? 0.44 : 0.20);
        dm.updateMatrix();
        mulMatrices.push(dm.matrix.clone());
      }
    }
    for (let j = 1; j < subZ; j++) {
      const mz = PZ - PD / 2 + (j / subZ) * PD;
      const isCol = j % 4 === 0;
      for (const side of [-1, 1]) {
        dm.position.set(PX + side * (PW / 2 + 0.10), midY, mz);
        dm.scale.set(isCol ? 0.44 : 0.20, SHAFT_H + 0.7, isCol ? 0.44 : 0.14);
        dm.updateMatrix();
        mulMatrices.push(dm.matrix.clone());
      }
    }
    for (let f = 1; f < RES_FLOORS; f += 2) {
      dm.position.set(PX, PLINTH_Y + LOBBY_H + f * FL_H + 1.85, PZ);
      dm.scale.set(PW - 2.0, 0.36, PD - 2.0);
      dm.updateMatrix();
      unitGlowMatrices.push(dm.matrix.clone());
    }

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const spandrelInst = new THREE.InstancedMesh(unitBox, silverAlumMat, spandrelMats.length);
    spandrelMats.forEach((m, i) => spandrelInst.setMatrixAt(i, m));
    spandrelInst.instanceMatrix.needsUpdate = true;
    pSkin.add(spandrelInst);

    const mulInst = new THREE.InstancedMesh(unitBox, silverAlumMat, mulMatrices.length);
    mulInst.castShadow = true;
    mulMatrices.forEach((m, i) => mulInst.setMatrixAt(i, m));
    mulInst.instanceMatrix.needsUpdate = true;
    pSkin.add(mulInst);

    const glowInst = new THREE.InstancedMesh(unitBox, this.unitGlowMat, unitGlowMatrices.length);
    unitGlowMatrices.forEach((m, i) => glowInst.setMatrixAt(i, m));
    glowInst.instanceMatrix.needsUpdate = true;
    intGrp.add(glowInst);

    // Pavilion Continuous Reflective Glazing + Recessed Double-Height Lobby Glass + Roof Penthouse
    addBox(pSkin, PW - 0.16, SHAFT_H, PD - 0.16, PX, midY, PZ, pavilionGlassMat, false, false);
    addBox(pSkin, PW - 5.4, LOBBY_H - 0.18, PD - 4.8, PX, PLINTH_Y + LOBBY_H / 2, PZ, clearGlassMat, false, false);
    addBox(pSkin, PW + 0.35, 0.55, PD + 0.35, PX, TOP_Y + 0.25, PZ, silverAlumMat);
    addBox(pSkin, PW * 0.42, 3.2, PD * 0.46, PX, TOP_Y + 1.9, PZ, silverAlumMat);

    // Pavilion Interior Recessed Lobby (Twin Brushed Stainless Cores + Luminous Ceiling + Warm Point Lights)
    addBox(intGrp, 8.8, LOBBY_H - 0.15, 7.2, PX - 13.0, PLINTH_Y + LOBBY_H / 2, PZ, silverAlumMat, true, true);
    addBox(intGrp, 8.8, LOBBY_H - 0.15, 7.2, PX + 13.0, PLINTH_Y + LOBBY_H / 2, PZ, silverAlumMat, true, true);
    addBox(intGrp, PW - 0.8, 0.14, PD - 0.8, PX, PLINTH_Y + LOBBY_H - 0.15, PZ, this.glowMat, false, false);
    for (const lx of [PX - 18, PX, PX + 18]) {
      const pl = new THREE.PointLight('#ffe4ae', 9.0, 28, 1.75);
      pl.position.set(lx, PLINTH_Y + 4.4, PZ + 5.0);
      intGrp.add(pl);
      this.interiorLights.push(pl);
    }

    // =========================================================================
    // LAYER 5: TWO-STORY MIESIAN TOWNHOUSE ROWS (STEEL, GLASS & BUFF BRICK!)
    // =========================================================================
    const thGrp = this.layerGroups.townhouses;
    const buildTownhouseRow = (cx: number, cz: number, units: number, unitW = 5.4, depth = 9.4) => {
      const totalW = units * unitW;
      const H = 6.1;
      // Low travertine/concrete base plinth & garden terrace apron
      addBox(thGrp, totalW + 1.2, 0.34, depth + 4.4, cx, 0.17, cz, concreteMat, true, true);
      // Warm Detroit buff-brick solid end gable walls (classic Miesian masonry anchor!)
      addBox(thGrp, 0.42, H, depth + 0.1, cx - totalW / 2 - 0.21, 0.34 + H / 2, cz, buffBrickMat, true, true);
      addBox(thGrp, 0.42, H, depth + 0.1, cx + totalW / 2 + 0.21, 0.34 + H / 2, cz, buffBrickMat, true, true);
      // Matte-black steel horizontal roof fascia, intermediate floor band & base channel
      addBox(thGrp, totalW + 0.88, 0.34, depth + 0.36, cx, 0.34 + H + 0.12, cz, blackSteelMat, true, true);
      addBox(thGrp, totalW + 0.3, 0.38, depth + 0.24, cx, 0.34 + 3.02, cz, blackSteelMat, true, true);
      addBox(thGrp, totalW + 0.3, 0.18, depth + 0.24, cx, 0.42, cz, blackSteelMat, true, true);
      // Continuous floor-to-ceiling clear plate glass curtain walls on North & South facades
      addBox(thGrp, totalW - 0.1, H - 0.15, depth - 0.18, cx, 0.34 + H / 2, cz, clearGlassMat, false, false);
      // Rhythmic matte-black steel mullions (every 1.8 m) + interior unit party walls & glowing ceilings
      for (let u = 0; u <= units; u++) {
        const ux = cx - totalW / 2 + u * unitW;
        for (const side of [-1, 1]) {
          addBox(thGrp, 0.16, H, 0.20, ux, 0.34 + H / 2, cz + side * (depth / 2 + 0.04), blackSteelMat, true, true);
        }
        if (u > 0 && u < units) {
          addBox(intGrp, 0.24, H - 0.2, depth - 0.6, ux, 0.34 + H / 2, cz, interiorPlasterMat, true, true);
        }
        if (u < units) {
          for (let sub = 1; sub <= 2; sub++) {
            const mx = ux + (sub * unitW) / 3;
            for (const side of [-1, 1]) {
              addBox(thGrp, 0.09, H, 0.14, mx, 0.34 + H / 2, cz + side * (depth / 2 + 0.04), blackSteelMat);
            }
          }
          // Warm interior floor/ceiling glow for inhabited architectural depth
          addBox(intGrp, unitW - 0.5, 0.12, depth - 1.2, ux + unitW / 2, 0.34 + 2.86, cz, this.unitGlowMat, false, false);
          addBox(intGrp, unitW - 0.5, 0.12, depth - 1.2, ux + unitW / 2, 0.34 + H - 0.14, cz, this.unitGlowMat, false, false);
        }
      }
    };
    buildTownhouseRow(-24.0, 26.0, 8, 5.4, 9.4);  // West Plaisance 2-Story Townhouse Row (43.2 m)
    buildTownhouseRow(26.0, 26.0, 6, 5.4, 9.4);   // East Plaisance 2-Story Townhouse Row (32.4 m)

    // =========================================================================
    // LAYER 6: ONE-STORY COURTYARD (ATRIUM) HOUSES — BRICK GARDEN WALLS + GLASS!
    // =========================================================================
    const chGrp = this.layerGroups.courthouses;
    const buildCourtyardCluster = (cx: number, cz: number, count: number) => {
      const wUnit = 10.6;
      const dTotal = 14.4;
      const totalW = count * wUnit;
      const wallH = 2.15;
      const pavH = 3.25;
      // Continuous travertine patio base under courtyard cluster
      addBox(chGrp, totalW + 0.6, 0.24, dTotal + 0.6, cx, 0.12, cz, travertineMat, true, true);
      // Perimeter 2.15 m warm buff-brick garden enclosure walls
      addBox(chGrp, totalW + 0.4, wallH, 0.32, cx, 0.24 + wallH / 2, cz + dTotal / 2, wallBrickMat, true, true);
      addBox(chGrp, 0.32, wallH, dTotal, cx - totalW / 2, 0.24 + wallH / 2, cz, wallBrickMat, true, true);
      addBox(chGrp, 0.32, wallH, dTotal, cx + totalW / 2, 0.24 + wallH / 2, cz, wallBrickMat, true, true);

      for (let i = 0; i < count; i++) {
        const ux = cx - totalW / 2 + (i + 0.5) * wUnit;
        if (i > 0) {
          addBox(chGrp, 0.30, wallH, dTotal, cx - totalW / 2 + i * wUnit, 0.24 + wallH / 2, cz, wallBrickMat, true, true);
        }
        // North half: single-story Miesian glass-and-black-steel living pavilion (10.2 × 6.8 m)
        const pz = cz - dTotal / 2 + 3.5;
        addBox(chGrp, wUnit - 0.15, 0.28, 7.0, ux, 0.24 + pavH, pz, blackSteelMat, true, true);
        addBox(chGrp, wUnit - 0.4, pavH - 0.1, 6.6, ux, 0.24 + pavH / 2, pz, clearGlassMat, false, false);
        for (let m = 0; m <= 3; m++) {
          const mx = ux - (wUnit - 0.3) / 2 + (m / 3) * (wUnit - 0.3);
          addBox(chGrp, 0.11, pavH, 0.14, mx, 0.24 + pavH / 2, pz + 3.35, blackSteelMat);
          addBox(chGrp, 0.11, pavH, 0.14, mx, 0.24 + pavH / 2, pz - 3.35, blackSteelMat);
        }
        // Private garden courtyard lawn square on the South half of each atrium house
        addBox(chGrp, wUnit - 2.6, 0.08, 4.8, ux, 0.26, cz + 3.6, lawnMat, false, true);
        addBox(intGrp, wUnit - 1.2, 0.10, 5.8, ux, 0.24 + pavH - 0.18, pz, this.unitGlowMat, false, false);
      }
    };
    buildCourtyardCluster(25.0, -2.0, 3); // 3 Interlocking One-Story Courtyard Houses facing the Plaisance!

    // Separate Site (Caldwell Park & Detroit Context) from Architecture so SectionBox bounds ONLY Lafayette Park buildings!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'lafayette-park-ensemble';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure strolling the central Lafayette Plaisance walk (1.75 m)
    this.scaleFigure = createHumanScaleFigure(2.0, 0.10, 8.0);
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
    this.layerGroups.urbanism.position.set(0, 0, 0);
    this.layerGroups.pavilionStruct.position.set(0, 0, 0);
    this.layerGroups.pavilionSkin.position.set(0, v * 10.0, -v * 14.0);
    this.layerGroups.townhouses.position.set(0, v * 4.0, v * 12.0);
    this.layerGroups.courthouses.position.set(v * 14.0, v * 3.0, 0);
    this.layerGroups.interior.position.set(-v * 10.0, v * 6.0, 0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(2, 1.75, 16);
      this.controls.target.set(-14, 12, -20);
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
      target: new THREE.Vector3(...(target ?? [-2, 18, -4])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowMat.emissiveIntensity = 1.4 + dusk * 2.4;
    this.unitGlowMat.emissiveIntensity = 0.36 + dusk * 1.9;
    for (const pl of this.interiorLights) {
      pl.intensity = 9.0 + dusk * 20.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(86, 36, 92),
      target: new THREE.Vector3(-2, 20, -4),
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
          .addScaledVector(dir, fwd * 7.0 * dt)
          .addScaledVector(right, strafe * 7.0 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.75;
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

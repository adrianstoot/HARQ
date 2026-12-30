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
  pbrAcousticCeiling,
  pbrArchConcrete,
  pbrChicagoAsphalt,
  pbrChicagoBuffBrick,
  pbrClearPlateGlass,
  pbrMiesSteel,
  pbrPrairieLawn,
  pbrRomanTravertine,
  pbrSandblastedGlass,
  pbrVenetianTerrazzo,
  pbrWhiteOakPanel,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * S. R. Crown Hall — IIT College of Architecture (Ludwig Mies van der Rohe, 1950–1956)
 * Location: 3360 S. State Street, Chicago, IL (41.83318° N, 87.62728° W)
 *
 * Surveyed HABS IL-1105 dimensions:
 * - Footprint: 220 ft × 120 ft (67.056 m E–W × 36.576 m N–S)
 * - Strict planning module: 10 ft × 10 ft (3.048 m × 3.048 m) -> 22 × 12 bays
 * - Main universal floor: +6 ft (+1.83 m) above grade, clear ceiling height 18 ft (5.49 m)
 * - 4 external welded plate girders (6 ft / 1.83 m deep) at 60 ft (18.288 m) spacing,
 *   with 20 ft (6.096 m) cantilevers at East & West ends, resting on 8 exterior H-columns.
 * - Semi-sunken lower workshop level (-1.55 m to +1.83 m) lit by continuous perimeter clerestory.
 * - Two freestanding 8 ft (2.44 m) quarter-sawn white oak service/stair cores stopping 3.05 m below ceiling.
 * - Real immediate IIT campus context: Alfred Caldwell lawn, South State St, elevated CTA Green Line "L",
 *   and neighboring Mies campus halls (Perlstein, Wishnick, Siegel).
 */

export const CROWN_HALL_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Campus IIT, State St y viaducto "L"', en: '01 · IIT Campus, State St & "L" viaduct' },
  { key: 'basement', es: '02 · Cimentación y semisótano iluminado', en: '02 · Foundation & daylight lower level' },
  { key: 'plinth', es: '03 · Plataforma terrazo y escalinata travertino', en: '03 · Terrazzo deck & floating travertine stair' },
  { key: 'portals', es: '04 · 4 Pórticos exteriores de acero (36,6 m)', en: '04 · 4 External steel plate-girder portals' },
  { key: 'roof', es: '05 · Cubierta suspendida y techo acústico', en: '05 · Suspended roof & luminous acoustic ceiling' },
  { key: 'curtainwall', es: '06 · Muro cortina modular y esquinas dentadas', en: '06 · Modular curtain wall & serrated corners' },
  { key: 'interior', es: '07 · Núcleos de roble (2,44 m) y Aula IIT', en: '07 · Oak cores (8 ft) & IIT Architecture Studio' },
];

export const CROWN_HALL_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'south-facade',
    labelEs: 'Fachada sur y escalinata flotante de travertino',
    labelEn: 'South façade & floating travertine stair',
    pos: [28, 8.2, 46],
    lookAt: [0, 4.6, 4],
    detailEs: 'Acceso ceremonial elevado +1,83 m sobre el césped del campus mediante dos tramos flotantes y meseta intermedia de travertino romano en herencia directa de Schinkel.',
    detailEn: 'Ceremonial approach raised +6 ft above campus lawn via twin floating travertine flights and an intermediate hovering terrace.',
  },
  {
    id: 'portal-girder',
    labelEs: 'Pórtico exterior de acero (viga de 1,83 m · luz 36,6 m)',
    labelEn: 'External steel plate-girder portal (120 ft clear span)',
    pos: [24, 12.2, 27.5],
    lookAt: [9.14, 7.9, 13],
    detailEs: 'Cuatro grandes vigas armadas en I de 1,83 m de canto con rigidizadores cada 3,05 m salvan 36,6 m sin pilares interiores; la cubierta cuelga limpia bajo sus alas inferiores.',
    detailEn: 'Four 6 ft deep welded plate girders with vertical web stiffeners every 10 ft span 120 ft column-free, suspending the flat roof deck underneath.',
  },
  {
    id: 'serrated-corner',
    labelEs: 'Esquina dentada miesiana y doble vidrio',
    labelEn: 'Miesian serrated steel corner & dual glazing',
    pos: [-42, 5.2, 25.5],
    lookAt: [-33.5, 4.5, 18.2],
    detailEs: 'Encuentro constructivo de perfiles laminados en L e I en esquina; vidrio inferior arenado translúcido (hasta +2,44 m) para evitar distracciones y vidrio superior transparente.',
    detailEn: 'Compound nested steel corner assembly separating the primary frame from the curtain wall; sandblasted lower panes (8 ft) filter street views while upper plate glass opens to the canopy.',
  },
  {
    id: 'universal-hall',
    labelEs: 'Interior diáfano · Espacio Universal (1,70 m)',
    labelEn: 'Column-free Universal Space interior (eye level)',
    pos: [0, 3.53, 14.5],
    lookAt: [0, 3.8, -8],
    detailEs: 'Aula única de 2.450 m² y 5,49 m de altura libre sin un solo pilar interior: los dos núcleos de roble blanco se detienen a 2,44 m para dejar fluir el techo continuo.',
    detailEn: '26,400 sq ft clear-span studio hall with 18 ft ceiling height: freestanding 8 ft white-oak cores stop 10 ft short of the suspended luminous ceiling.',
  },
  {
    id: 'oak-cores',
    labelEs: 'Núcleos de roble blanco y bajada al semisótano',
    labelEn: 'Quarter-sawn white oak cores & lower-level stair',
    pos: [-19, 4.1, 7.5],
    lookAt: [-12.5, 3.0, -3.5],
    detailEs: 'Dos núcleos simétricos chapados en roble blanco cortado a cuartos albergan los conductos y enmarcan las escaleras abiertas hacia los talleres y aulas del semisótano.',
    detailEn: 'Twin symmetrical quarter-sawn white oak service cores house shafts and frame open stairs descending to lower fabrication workshops.',
  },
  {
    id: 'cantilever-west',
    labelEs: 'Voladizo lateral de 6,10 m (20 ft)',
    labelEn: '20 ft (6.10 m) lateral roof & floor cantilever',
    pos: [-48, 9.5, -14],
    lookAt: [-31, 5.2, 0],
    detailEs: 'Más allá del primer y cuarto pórtico de acero, tanto el forjado como la cubierta vuelan 6,10 m en los extremos este y oeste, equilibrando los momentos flectores de la estructura.',
    detailEn: 'Beyond the outer steel portals, both roof and floor slabs cantilever 20 ft east and west, balancing bending moments and expressing structural lightness.',
  },
  {
    id: 'campus-context',
    labelEs: 'Emplazamiento Campus IIT, State St y línea "L"',
    labelEn: 'IIT Campus context, State St & CTA "L" viaduct',
    pos: [86, 46, 78],
    lookAt: [12, 4, -6],
    detailEs: '3360 S. State Street (Chicago): pradera de Alfred Caldwell con acacias, edificio alineado a la retícula de Mies junto a Perlstein, Wishnick, Siegel Hall y el viaducto elevado del metro.',
    detailEn: '3360 S. State Street, Chicago: Alfred Caldwell honey-locust lawn, orthogonal Mies campus neighbors (Perlstein, Wishnick, Siegel), State Street and the elevated CTA Green Line viaduct.',
  },
];

// Exact HABS IL-1105 metric constants
const MOD = 3.048;        // 10 ft module
const L = 22 * MOD;       // 67.056 m (220 ft, East–West X)
const W = 12 * MOD;       // 36.576 m (120 ft, North–South Z)
const HALF_L = L / 2;     // 33.528 m
const HALF_W = W / 2;     // 18.288 m
const BASEMENT_Y = -1.55; // Lower level slab
const MAIN_Y = 1.83;      // +6 ft elevated main floor
const TRANSOM_Y = 4.27;   // +6 ft + 8 ft frosted transom (2.44 m above main floor)
const CEIL_Y = 7.32;      // +6 ft + 18 ft clear ceiling (5.49 m above main floor)
const ROOF_Y = 7.62;      // Top of suspended roof deck
const GIRDER_H = 1.83;    // 6 ft exterior welded plate girder depth
const PORTAL_XS = [-27.432, -9.144, 9.144, 27.432]; // 60 ft (18.288 m) spacing, 20 ft (6.096 m) cantilevers

export class CrownHallScene implements ArchvizSceneController {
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
  private trofferMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, -2, 12, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#182334');
    this.scene.fog = new THREE.FogExp2('#96a8be', 0.0022);

    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.18, 600);
    this.camera.position.set(34, 9.2, 48);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 4.4, 2);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 195;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.55,
      envIntensity: 0.68,
    });
    // Late-afternoon golden Chicago sun raking across the South façade and steel plate girders
    this.env.sunLight.position.set(58, 42, 66);
    this.env.sunLight.shadow.camera.left = -58;
    this.env.sunLight.shadow.camera.right = 58;
    this.env.sunLight.shadow.camera.top = 58;
    this.env.sunLight.shadow.camera.bottom = -58;
    this.env.sunLight.shadow.camera.far = 240;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    // Initialize 7 architectural layers
    for (const def of CROWN_HALL_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // Shared High-Res 1024px–2048px PBR Materials
    const steelMat = pbrMiesSteel({ color: '#1e2227', repeatX: 2, repeatY: 2, roughness: 0.42, metalness: 0.56, seed: 801 });
    const steelDarkMat = pbrMiesSteel({ color: '#15181c', repeatX: 1, repeatY: 1, roughness: 0.46, metalness: 0.52, seed: 802 });
    const travertineMat = pbrRomanTravertine({ repeatX: 4, repeatY: 2, slabsX: 3, slabsY: 4, seed: 803 });
    const terrazzoMat = pbrVenetianTerrazzo({ repeatX: 22, repeatY: 12, seed: 804 });
    const whiteOakMat = pbrWhiteOakPanel({ repeatX: 2, repeatY: 1, panelsX: 5, tint: '#b68959', seed: 805 });
    const concreteMat = pbrArchConcrete({ base: '#b5b1a8', repeatX: 8, repeatY: 2, seed: 806 });
    const concreteWalkMat = pbrArchConcrete({ base: '#c5c1b8', repeatX: 12, repeatY: 12, roughness: 0.88, seed: 807 });
    // Fine gravel-ballast roof membrane (zero concrete tie-rod dots!)
    const roofGravelMat = pbrChicagoAsphalt({ repeatX: 12, repeatY: 7, seed: 808 });
    roofGravelMat.color = new THREE.Color('#64666a');
    roofGravelMat.roughness = 0.94;
    const buffBrickMat = pbrChicagoBuffBrick({ repeatX: 8, repeatY: 3, seed: 809 });
    const neighborGlassMat = new THREE.MeshStandardMaterial({ color: '#273544', roughness: 0.14, metalness: 0.65, envMapIntensity: 1.3 });
    const asphaltMat = pbrChicagoAsphalt({ repeatX: 3, repeatY: 18, seed: 810 });
    const lawnMat = pbrPrairieLawn({ repeatX: 18, repeatY: 18, seed: 811 });
    const clearGlassMat = pbrClearPlateGlass();
    const frostedGlassMat = pbrSandblastedGlass();
    const ceilingMat = pbrAcousticCeiling(22, 12);
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#dfe4ea', metalness: 0.94, roughness: 0.14, envMapIntensity: 1.5 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: '#1a1919', roughness: 0.36, metalness: 0.08 });
    const birchTopMat = new THREE.MeshStandardMaterial({ color: '#d7be94', roughness: 0.56, metalness: 0.02 });
    const boardWhiteMat = new THREE.MeshStandardMaterial({ color: '#eee9df', roughness: 0.86 });
    const roadLineYellow = new THREE.MeshStandardMaterial({ color: '#d9a73a', roughness: 0.75 });
    const roadLineWhite = new THREE.MeshStandardMaterial({ color: '#e5e3dc', roughness: 0.75 });
    this.trofferMat = new THREE.MeshStandardMaterial({
      color: '#fff6e4',
      emissive: new THREE.Color('#ffdfa8'),
      emissiveIntensity: 1.35,
      roughness: 0.25,
    });
    const basementGlowMat = new THREE.MeshStandardMaterial({
      color: '#e8d7b8',
      emissive: new THREE.Color('#ffd392'),
      emissiveIntensity: 0.55,
      roughness: 0.7,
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
    // LAYER 1: SITE — REAL IIT CAMPUS (3360 S State St, Chicago)
    // =========================================================================
    const site = this.layerGroups.site;
    // Georeferenced Esri World Imagery satellite base plane around campus
    const satBase = attachGeoreferencedBasePlane(this.scene, 'crown-hall-iit');
    if (satBase) site.add(satBase);

    // Campus lawn sculpted around basement excavation hole (so basement never clips turf!)
    const lawnShape = new THREE.Shape();
    lawnShape.moveTo(-110, -105);
    lawnShape.lineTo(135, -105);
    lawnShape.lineTo(135, 95);
    lawnShape.lineTo(-110, 95);
    lawnShape.closePath();
    const excHole = new THREE.Path();
    excHole.moveTo(-HALF_L - 0.1, -HALF_W - 0.1);
    excHole.lineTo(HALF_L + 0.1, -HALF_W - 0.1);
    excHole.lineTo(HALF_L + 0.1, HALF_W + 0.1);
    excHole.lineTo(-HALF_L - 0.1, HALF_W + 0.1);
    excHole.closePath();
    lawnShape.holes.push(excHole);
    const lawnGeo = new THREE.ShapeGeometry(lawnShape);
    lawnGeo.rotateX(-Math.PI / 2);
    // Planar UV scaling for crisp turf
    const luv = lawnGeo.attributes.uv;
    for (let i = 0; i < luv.count; i++) {
      luv.setXY(i, luv.getX(i) * 0.012, luv.getY(i) * 0.012);
    }
    const lawnMesh = new THREE.Mesh(lawnGeo, lawnMat);
    lawnMesh.position.y = -0.02;
    lawnMesh.receiveShadow = true;
    site.add(lawnMesh);

    // Orthogonal Miesian IIT Concrete Walkways & South Arrival Forecourt
    addBox(site, 16.0, 0.08, 17.5, 0, 0.02, HALF_W + 17.5, concreteWalkMat, false, true); // South approach walk
    addBox(site, 118, 0.08, 3.8, 4, 0.02, HALF_W + 25.0, concreteWalkMat, false, true);   // East-West 34th St campus walk
    addBox(site, 10.5, 0.08, 19.0, 0, 0.02, -HALF_W - 14.0, concreteWalkMat, false, true); // North quad path
    addBox(site, 112, 0.08, 3.2, -2, 0.02, -HALF_W - 23.0, concreteWalkMat, false, true); // North quad cross-walk
    addBox(site, 3.6, 0.08, 180, 48.5, 0.02, -5, concreteWalkMat, false, true);           // West sidewalk along S. State St

    // Real South State Street (East of Crown Hall, running North-South)
    addBox(site, 14.5, 0.06, 200, 58.0, -0.02, -5, asphaltMat, false, true);
    addBox(site, 0.16, 0.07, 198, 57.8, -0.01, -5, roadLineYellow, false, false);
    addBox(site, 0.16, 0.07, 198, 58.2, -0.01, -5, roadLineYellow, false, false);
    addBox(site, 0.35, 0.18, 200, 50.6, 0.05, -5, concreteMat, true, true); // West curb
    addBox(site, 0.35, 0.18, 200, 65.4, 0.05, -5, concreteMat, true, true); // East curb
    addBox(site, 3.4, 0.08, 200, 67.3, 0.02, -5, concreteWalkMat, false, true); // East sidewalk

    // West 34th Street (South of Crown Hall, running East-West)
    addBox(site, 210, 0.06, 11.0, 12, -0.02, 52.0, asphaltMat, false, true);
    for (let x = -80; x <= 105; x += 7.5) {
      addBox(site, 3.2, 0.07, 0.15, x, -0.01, 52.0, roadLineWhite, false, false);
    }

    // Iconic Elevated CTA Green Line "L" Steel Viaduct (just East of South State St!)
    const elX = 80.5;
    addBox(site, 8.6, 0.55, 200, elX, 6.25, -5, steelDarkMat, true, true); // Twin-track deck stringers
    for (const gx of [-4.2, 4.2]) {
      addBox(site, 0.22, 1.35, 200, elX + gx, 6.85, -5, steelMat, true, true); // Side riveted truss plate girders
    }
    for (const rx of [-2.4, -1.0, 1.0, 2.4]) {
      addBox(site, 0.10, 0.14, 200, elX + rx, 6.62, -5, chromeMat, false, false); // Steel rails
    }
    for (let pz = -90; pz <= 86; pz += 14.0) {
      for (const cx of [-3.4, 3.4]) {
        addBox(site, 0.55, 6.2, 0.55, elX + cx, 3.1, pz, steelDarkMat, true, true);
        addBox(site, 1.1, 0.45, 1.1, elX + cx, 0.22, pz, concreteMat, true, true);
      }
      addBox(site, 7.6, 0.72, 0.48, elX, 5.75, pz, steelDarkMat, true, true); // Transverse bent girder
    }

    // Neighboring Mies van der Rohe IIT Campus Buildings (authentic steel frame + Chicago buff brick + dark ribbon glazing!)
    const addMiesCampusNeighbor = (cx: number, cz: number, nw: number, nh: number, nd: number, floors: number) => {
      const grp = new THREE.Group();
      grp.position.set(cx, 0, cz);
      const fh = nh / floors;
      // Solid buff-brick structural volume + dark gravel roof cap
      addBox(grp, nw, nh, nd, 0, nh / 2, 0, buffBrickMat, true, true);
      addBox(grp, nw + 0.16, 0.25, nd + 0.16, 0, nh + 0.05, 0, steelDarkMat, true, true);
      // Signature Mies horizontal black steel floor spandrels + upper-half dark reflective strip windows
      for (let f = 0; f <= floors; f++) {
        const fy = f * fh;
        addBox(grp, nw + 0.26, 0.30, nd + 0.26, 0, fy, 0, steelMat, true, true);
        if (f < floors) {
          const winH = fh * 0.46;
          addBox(grp, nw + 0.10, winH, nd + 0.10, 0, fy + fh - winH / 2 - 0.18, 0, neighborGlassMat, false, false);
        }
      }
      const baysX = Math.max(4, Math.round(nw / 7.3));
      for (let i = 0; i <= baysX; i++) {
        const mx = -nw / 2 + (i / baysX) * nw;
        addBox(grp, 0.26, nh, nd + 0.28, mx, nh / 2, 0, steelMat, true, true);
      }
      site.add(grp);
    };
    // Perlstein Hall (NW across quad), Wishnick Hall (NE across quad), Siegel Hall (SE across State St)
    addMiesCampusNeighbor(-28, -74, 52, 11.4, 24, 3);
    addMiesCampusNeighbor(26, -74, 38, 11.4, 24, 3);
    addMiesCampusNeighbor(108, 10, 26, 12.0, 56, 3);

    // Chicago Streetlamps along South State St
    for (let lz = -65; lz <= 65; lz += 26) {
      addBox(site, 0.16, 7.8, 0.16, 49.8, 3.9, lz, steelDarkMat, true, false);
      addBox(site, 2.2, 0.12, 0.12, 50.9, 7.75, lz, steelDarkMat, false, false);
      addBox(site, 0.48, 0.14, 0.26, 51.9, 7.68, lz, this.trofferMat, false, false);
    }

    // Alfred Caldwell Honey Locust Groves (authentic campus siting — keeping South facade & travertine stair 100% unobstructed!)
    const trees: [number, number, number, number][] = [
      [-44, 28, 11.2, 901], [-30, 35, 9.8, 902],
      [41, 25, 10.6, 905], [45, 11, 11.0, 906],
      [-46, 8, 11.8, 907], [-46, -12, 10.8, 908], [-42, -31, 10.4, 909],
      [44, -12, 11.2, 910], [42, -29, 10.0, 911], [-22, -36, 10.8, 912],
      [21, -36, 10.6, 913], [-58, 22, 12.0, 914], [-58, -22, 11.6, 915],
    ];
    for (const [tx, tz, th, sd] of trees) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: BASEMENT — SEMI-SUNKEN LOWER WORKSHOP LEVEL (-1.55 m to +1.83 m)
    // =========================================================================
    const basement = this.layerGroups.basement;
    // Lower floor slab & foundation footing
    addBox(basement, L - 0.3, 0.35, W - 0.3, 0, BASEMENT_Y - 0.175, 0, concreteMat, false, true);
    // Concrete perimeter retaining wall up to basement clerestory sill (Y = +0.52 m)
    const wallH = 0.52 - BASEMENT_Y;
    const wallMidY = BASEMENT_Y + wallH / 2;
    addBox(basement, L - 0.3, wallH, 0.38, 0, wallMidY, HALF_W - 0.34, concreteMat);
    addBox(basement, L - 0.3, wallH, 0.38, 0, wallMidY, -HALF_W + 0.34, concreteMat);
    addBox(basement, 0.38, wallH, W - 1.0, HALF_L - 0.34, wallMidY, 0, concreteMat);
    addBox(basement, 0.38, wallH, W - 1.0, -HALF_L + 0.34, wallMidY, 0, concreteMat);

    // Continuous recessed basement clerestory windows (Y = +0.52 to +1.50 m) with warm workshop interior glow
    const clH = 0.96;
    const clY = 0.52 + clH / 2;
    addBox(basement, L - 0.8, clH, 0.06, 0, clY, HALF_W - 0.36, frostedGlassMat, false, false);
    addBox(basement, L - 0.8, clH, 0.06, 0, clY, -HALF_W + 0.36, frostedGlassMat, false, false);
    addBox(basement, 0.06, clH, W - 0.8, HALF_L - 0.36, clY, 0, frostedGlassMat, false, false);
    addBox(basement, 0.06, clH, W - 0.8, -HALF_L + 0.36, clY, 0, frostedGlassMat, false, false);
    // Recessed dark-steel basement clerestory mullions aligned to the 10 ft module
    for (let i = 0; i <= 22; i++) {
      const mx = -HALF_L + i * MOD;
      for (const side of [-1, 1]) {
        addBox(basement, 0.08, clH + 0.08, 0.16, mx, clY, side * (HALF_W - 0.32), steelDarkMat);
      }
    }
    for (let j = 1; j < 12; j++) {
      const mz = -HALF_W + j * MOD;
      for (const side of [-1, 1]) {
        addBox(basement, 0.16, clH + 0.08, 0.08, side * (HALF_L - 0.32), clY, mz, steelDarkMat);
      }
    }
    // Basement interior concrete columns (6.10 m sub-grid supporting the main universal slab) + glowing workshop core
    for (let ix = -27.43; ix <= 27.5; ix += 9.144) {
      for (const iz of [-12.2, -4.0, 4.0, 12.2]) {
        addBox(basement, 0.42, MAIN_Y - BASEMENT_Y - 0.25, 0.42, ix, (BASEMENT_Y + MAIN_Y) / 2 - 0.1, iz, concreteMat);
      }
    }
    // Subtle luminous lower-level studio walls visible through basement clerestories
    addBox(basement, L - 5.5, 2.2, W - 5.5, 0, BASEMENT_Y + 1.25, 0, basementGlowMat, false, false);

    // =========================================================================
    // LAYER 3: PLINTH — ELEVATED TERRAZZO DECK & FLOATING TRAVERTINE STAIRS
    // =========================================================================
    const plinth = this.layerGroups.plinth;
    // Main elevated floor slab at Y = +1.83 m (6 ft) with perimeter black steel C15 fascia channel
    addBox(plinth, L, 0.28, W, 0, MAIN_Y - 0.14, 0, concreteMat, true, true);
    // Venetian Terrazzo top surface (modular 10x10 ft brass divider grid!)
    const terrazzoSlab = new THREE.Mesh(new THREE.BoxGeometry(L - 0.16, 0.04, W - 0.16), terrazzoMat);
    terrazzoSlab.position.set(0, MAIN_Y + 0.01, 0);
    terrazzoSlab.receiveShadow = true;
    plinth.add(terrazzoSlab);

    // Welded perimeter black-steel floor fascia channel (C15, 0.36 m tall)
    addBox(plinth, L + 0.14, 0.36, 0.12, 0, MAIN_Y - 0.14, HALF_W + 0.02, steelMat);
    addBox(plinth, L + 0.14, 0.36, 0.12, 0, MAIN_Y - 0.14, -HALF_W - 0.02, steelMat);
    addBox(plinth, 0.12, 0.36, W + 0.14, HALF_L + 0.02, MAIN_Y - 0.14, 0, steelMat);
    addBox(plinth, 0.12, 0.36, W + 0.14, -HALF_L - 0.02, MAIN_Y - 0.14, 0, steelMat);

    // ICONIC SOUTH FLOATING TRAVERTINE TWO-FLIGHT STAIRCASE & INTERMEDIATE TERRACE
    const buildFloatingFlight = (
      startZ: number,
      dirZ: number,
      startY: number,
      endY: number,
      steps: number,
      width: number,
    ) => {
      const stepH = (endY - startY) / steps;
      const run = 0.40;
      const totalRun = steps * run;
      // Recessed matte-black twin steel carriage beams (angled beneath the floating travertine treads)
      const beamLen = Math.hypot(totalRun, endY - startY);
      const pitch = Math.atan2(endY - startY, totalRun);
      for (const sx of [-width * 0.36, 0, width * 0.36]) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, beamLen), steelDarkMat);
        beam.position.set(sx, (startY + endY) / 2 - 0.14, startZ + dirZ * (totalRun / 2));
        beam.rotation.x = dirZ > 0 ? pitch : -pitch;
        beam.castShadow = true;
        plinth.add(beam);
      }
      // Floating honed travertine treads (zero risers so sunlight passes between steps!)
      for (let s = 1; s <= steps; s++) {
        const ty = startY + s * stepH - 0.045;
        const tz = startZ + dirZ * ((s - 0.5) * run);
        addBox(plinth, width, 0.09, 0.42, 0, ty, tz, travertineMat, true, true);
      }
      // Slender matte-black Mies steel bar handrails on outer edges
      for (const hx of [-width / 2 + 0.12, width / 2 - 0.12]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, beamLen + 0.3), steelMat);
        rail.position.set(hx, (startY + endY) / 2 + 0.92, startZ + dirZ * (totalRun / 2));
        rail.rotation.x = dirZ > 0 ? pitch : -pitch;
        rail.castShadow = true;
        plinth.add(rail);
        for (const f of [0.08, 0.5, 0.92]) {
          addBox(plinth, 0.04, 0.96, 0.04, hx, startY + (endY - startY) * f + 0.46, startZ + dirZ * (totalRun * f), steelMat);
        }
      }
    };

    // South Terrace (floating travertine platform at Y = +0.92 m, Z = +20.8 to +27.0 m)
    const terraceY = 0.92;
    const terraceW = 12.6;
    const terraceD = 6.2;
    const terraceZ = HALF_W + 5.6; // 23.89 m
    addBox(plinth, terraceW, 0.20, terraceD, 0, terraceY - 0.10, terraceZ, travertineMat, true, true);
    // Steel edge channel + recessed dark steel support piers so terrace visibly floats!
    addBox(plinth, terraceW + 0.08, 0.22, 0.08, 0, terraceY - 0.10, terraceZ + terraceD / 2, steelMat);
    addBox(plinth, terraceW + 0.08, 0.22, 0.08, 0, terraceY - 0.10, terraceZ - terraceD / 2, steelMat);
    addBox(plinth, 0.08, 0.22, terraceD + 0.08, terraceW / 2, terraceY - 0.10, terraceZ, steelMat);
    addBox(plinth, 0.08, 0.22, terraceD + 0.08, -terraceW / 2, terraceY - 0.10, terraceZ, steelMat);
    for (const px of [-4.2, 4.2]) {
      for (const pz of [terraceZ - 2.0, terraceZ + 2.0]) {
        addBox(plinth, 0.22, terraceY - 0.18, 0.22, px, (terraceY - 0.18) / 2, pz, steelDarkMat);
      }
    }
    // Lower flight rising North (-Z) from lawn walk to floating terrace
    buildFloatingFlight(terraceZ + terraceD / 2 + 2.4, -1, 0.04, terraceY, 6, 7.6);
    // Upper flight rising North (-Z) from floating terrace to main South entrance deck
    buildFloatingFlight(terraceZ - terraceD / 2, -1, terraceY, MAIN_Y, 6, 7.6);
    // South travertine entrance threshold mat
    addBox(plinth, 9.2, 0.05, 1.4, 0, MAIN_Y + 0.015, HALF_W - 0.45, travertineMat, false, true);

    // North Rear Travertine Staircase (towards Wishnick / Perlstein quad)
    const northTerraceZ = -HALF_W - 3.6;
    addBox(plinth, 8.6, 0.18, 3.2, 0, terraceY - 0.09, northTerraceZ, travertineMat, true, true);
    buildFloatingFlight(northTerraceZ - 1.6 - 2.4, 1, 0.04, terraceY, 6, 6.2);
    buildFloatingFlight(northTerraceZ + 1.6, 1, terraceY, MAIN_Y, 6, 6.2);

    // =========================================================================
    // LAYER 4: PORTALS — 4 EXTERNAL WELDED PLATE GIRDERS + 8 H-COLUMNS + PURLINS
    // =========================================================================
    const portals = this.layerGroups.portals;
    const colZ = HALF_W + 0.24; // Exterior columns stand proudly OUTSIDE the curtain wall!

    for (const px of PORTAL_XS) {
      // 1) Massive Exterior Welded Steel Plate Girder (1.83 m deep, 36.96 m long, TRUE I-PROFILE!)
      const girderSpan = W + 0.96;
      const gBotY = ROOF_Y - 0.02;
      const gTopY = gBotY + GIRDER_H;
      const gMidY = (gBotY + gTopY) / 2;
      // Central steel web plate
      addBox(portals, 0.06, GIRDER_H - 0.12, girderSpan, px, gMidY, 0, steelMat);
      // Heavy top & bottom welded flanges (0.48 m wide × 0.07 m thick)
      addBox(portals, 0.48, 0.07, girderSpan + 0.08, px, gTopY - 0.035, 0, steelMat);
      addBox(portals, 0.48, 0.07, girderSpan + 0.08, px, gBotY + 0.035, 0, steelMat);
      // Vertical web stiffener ribs spaced every 10 ft (3.048 m) on BOTH faces of the web!
      for (let j = 0; j <= 12; j++) {
        const sz = -HALF_W + j * MOD;
        addBox(portals, 0.44, GIRDER_H - 0.12, 0.036, px, gMidY, sz, steelMat);
      }
      // End closing plates where girder meets exterior columns
      for (const side of [-1, 1]) {
        addBox(portals, 0.48, GIRDER_H, 0.05, px, gMidY, side * (girderSpan / 2), steelMat);
      }

      // 2) Twin Exterior Wide-Flange H-Columns (W14×142 true H-section profile!)
      const colBot = BASEMENT_Y;
      const colTop = gBotY + 0.08;
      const colH = colTop - colBot;
      const colMidY = (colBot + colTop) / 2;
      for (const side of [-1, 1]) {
        const cz = side * colZ;
        // True H-section: outer flange, inner flange, connecting web
        addBox(portals, 0.42, colH, 0.048, px, colMidY, cz + side * 0.18, steelMat);
        addBox(portals, 0.42, colH, 0.048, px, colMidY, cz - side * 0.18, steelMat);
        addBox(portals, 0.045, colH, 0.36, px, colMidY, cz, steelMat);
        // Welded column-to-girder haunch gusset & base anchor plate
        addBox(portals, 0.56, 0.14, 0.56, px, 0.05, cz, steelDarkMat);
        addBox(portals, 0.85, 0.45, 0.85, px, -0.22, cz, concreteMat);
      }
    }

    // Longitudinal Secondary Steel Roof Purlins (W12 channels running E–W suspended from girders)
    for (let j = 1; j < 12; j++) {
      const pz = -HALF_W + j * MOD;
      addBox(portals, L - 0.4, 0.24, 0.10, 0, ROOF_Y - 0.16, pz, steelDarkMat, true, false);
    }

    // =========================================================================
    // LAYER 5: ROOF — SUSPENDED FLAT DECK, FASCIA & LUMINOUS ACOUSTIC CEILING
    // =========================================================================
    const roof = this.layerGroups.roof;
    // Flat suspended steel-and-concrete roof slab with dark gravel ballast
    addBox(roof, L - 0.12, 0.24, W - 0.12, 0, ROOF_Y - 0.12, 0, roofGravelMat, true, true);
    // Crisp welded perimeter steel roof fascia (0.42 m tall) overhanging slightly
    const fY = ROOF_Y - 0.14;
    addBox(roof, L + 0.18, 0.42, 0.12, 0, fY, HALF_W + 0.02, steelMat);
    addBox(roof, L + 0.18, 0.42, 0.12, 0, fY, -HALF_W - 0.02, steelMat);
    addBox(roof, 0.12, 0.42, W + 0.18, HALF_L + 0.02, fY, 0, steelMat);
    addBox(roof, 0.12, 0.42, W + 0.18, -HALF_L - 0.02, fY, 0, steelMat);

    // Suspended Modular Acoustic Plaster Ceiling Plane (Y = +7.32 m)
    const ceilPlane = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.4, W - 0.4), ceilingMat);
    ceilPlane.rotation.x = Math.PI / 2;
    ceilPlane.position.set(0, CEIL_Y, 0);
    ceilPlane.receiveShadow = true;
    roof.add(ceilPlane);

    // 60 Recessed Linear Studio Fluorescent Light Troffers (InstancedMesh for crisp architectural rhythm)
    const trofferGeo = new THREE.BoxGeometry(2.15, 0.04, 0.42);
    const trofferCoords: [number, number][] = [];
    for (let ix = -9; ix <= 9; ix += 2) {
      for (let iz = -4.5; iz <= 4.5; iz += 1.8) {
        trofferCoords.push([ix * MOD, iz * MOD]);
      }
    }
    const troffers = new THREE.InstancedMesh(trofferGeo, this.trofferMat, trofferCoords.length);
    const dm = new THREE.Object3D();
    trofferCoords.forEach(([tx, tz], idx) => {
      dm.position.set(tx, CEIL_Y - 0.015, tz);
      dm.rotation.set(0, 0, 0);
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      troffers.setMatrixAt(idx, dm.matrix);
    });
    troffers.instanceMatrix.needsUpdate = true;
    roof.add(troffers);

    // Gentle warm interior fill pools positioned at mid-hall height (never burning specular spots onto the ceiling or roof girders!)
    for (const lx of [-21, 0, 21]) {
      const pl = new THREE.PointLight('#ffe8c8', 5.2, 26, 1.85);
      pl.position.set(lx, MAIN_Y + 2.9, 0);
      roof.add(pl);
      this.interiorLights.push(pl);
    }

    // =========================================================================
    // LAYER 6: CURTAIN WALL — MODULAR I-MULLIONS, DUAL GLAZING & SERRATED CORNERS
    // =========================================================================
    const cw = this.layerGroups.curtainwall;
    const cwH = CEIL_Y - MAIN_Y; // 5.49 m (18 ft)
    const cwMidY = (MAIN_Y + CEIL_Y) / 2;
    const lowerH = TRANSOM_Y - MAIN_Y; // 2.44 m (8 ft frosted glass)
    const upperH = CEIL_Y - TRANSOM_Y; // 3.05 m (10 ft clear glass)

    // 1) Perimeter Dual Glazing (Lower Frosted Sandblasted + Upper Crystal Clear Plate Glass)
    // South & North façades (with central entrance doorway cutouts at X = -3.048 to +3.048)
    for (const side of [-1, 1]) {
      const gz = side * (HALF_W - 0.02);
      const wingLen = HALF_L - MOD; // 30.48 m each side of 6.10 m entrance bay
      for (const sx of [-1, 1]) {
        const wx = sx * (MOD + wingLen / 2);
        addBox(cw, wingLen, lowerH, 0.035, wx, MAIN_Y + lowerH / 2, gz, frostedGlassMat, false, false);
        addBox(cw, wingLen, upperH, 0.035, wx, TRANSOM_Y + upperH / 2, gz, clearGlassMat, false, false);
      }
      // Entrance bay glazing (clear transom above + paired glazed double doors below!)
      addBox(cw, 2 * MOD, upperH, 0.035, 0, TRANSOM_Y + upperH / 2, gz, clearGlassMat, false, false);
      addBox(cw, 2 * MOD, lowerH, 0.035, 0, MAIN_Y + lowerH / 2, gz, clearGlassMat, false, false);
      // Paired recessed stainless-steel entrance door stiles & vertical push/pull bars
      for (const dx of [-1.52, -0.05, 0.05, 1.52]) {
        addBox(cw, 0.07, lowerH, 0.09, dx, MAIN_Y + lowerH / 2, gz, steelDarkMat);
      }
      for (const px of [-0.18, 0.18]) {
        addBox(cw, 0.03, 0.65, 0.16, px, MAIN_Y + 1.15, gz + side * 0.04, chromeMat);
      }
    }
    // East & West façades (full 12-bay continuous dual glazing)
    for (const side of [-1, 1]) {
      const gx = side * (HALF_L - 0.02);
      addBox(cw, 0.035, lowerH, W, gx, MAIN_Y + lowerH / 2, 0, frostedGlassMat, false, false);
      addBox(cw, 0.035, upperH, W, gx, TRANSOM_Y + upperH / 2, 0, clearGlassMat, false, false);
    }

    // 2) Exterior Protruding Steel I-Beam Mullions (every 10 ft = 3.048 m, InstancedMesh!)
    const primaryMullionPos: { x: number; z: number; rotY: number }[] = [];
    for (let i = 1; i < 22; i++) {
      const x = -HALF_L + i * MOD;
      primaryMullionPos.push({ x, z: HALF_W + 0.04, rotY: 0 });
      primaryMullionPos.push({ x, z: -HALF_W - 0.04, rotY: 0 });
    }
    for (let j = 1; j < 12; j++) {
      const z = -HALF_W + j * MOD;
      primaryMullionPos.push({ x: HALF_L + 0.04, z, rotY: Math.PI / 2 });
      primaryMullionPos.push({ x: -HALF_L - 0.04, z, rotY: Math.PI / 2 });
    }
    // Primary I-flange fin + web
    const mullionFin = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, cwH, 0.20), steelMat, primaryMullionPos.length);
    mullionFin.castShadow = true;
    mullionFin.receiveShadow = true;
    primaryMullionPos.forEach((p, idx) => {
      dm.position.set(p.x, cwMidY, p.z);
      dm.rotation.set(0, p.rotY, 0);
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      mullionFin.setMatrixAt(idx, dm.matrix);
    });
    mullionFin.instanceMatrix.needsUpdate = true;
    cw.add(mullionFin);

    // Secondary intermediate window mullions (every 5 ft = 1.524 m inside each 10 ft bay)
    const secMullions: { x: number; z: number; rotY: number }[] = [];
    for (let i = 0; i < 22; i++) {
      const x = -HALF_L + (i + 0.5) * MOD;
      secMullions.push({ x, z: HALF_W, rotY: 0 });
      secMullions.push({ x, z: -HALF_W, rotY: 0 });
    }
    for (let j = 0; j < 12; j++) {
      const z = -HALF_W + (j + 0.5) * MOD;
      secMullions.push({ x: HALF_L, z, rotY: Math.PI / 2 });
      secMullions.push({ x: -HALF_L, z, rotY: Math.PI / 2 });
    }
    const secInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.055, cwH, 0.11), steelDarkMat, secMullions.length);
    secInst.castShadow = true;
    secMullions.forEach((p, idx) => {
      dm.position.set(p.x, cwMidY, p.z);
      dm.rotation.set(0, p.rotY, 0);
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      secInst.setMatrixAt(idx, dm.matrix);
    });
    secInst.instanceMatrix.needsUpdate = true;
    cw.add(secInst);

    // Horizontal Steel Transoms (sill, lower hopper-vent rail at +0.62 m, 8 ft main transom, ceiling head rail)
    for (const ty of [MAIN_Y + 0.04, MAIN_Y + 0.64, TRANSOM_Y, CEIL_Y - 0.05]) {
      const th = ty === TRANSOM_Y ? 0.13 : 0.075;
      addBox(cw, L + 0.12, th, 0.16, 0, ty, HALF_W, steelMat);
      addBox(cw, L + 0.12, th, 0.16, 0, ty, -HALF_W, steelMat);
      addBox(cw, 0.16, th, W + 0.12, HALF_L, ty, 0, steelMat);
      addBox(cw, 0.16, th, W + 0.12, -HALF_L, ty, 0, steelMat);
    }

    // 4 Iconic Mies Serrated Corner Assemblies (stepped welded steel angles + outer corner posts)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const cx = sx * HALF_L;
        const cz = sz * HALF_W;
        addBox(cw, 0.24, cwH + 0.12, 0.24, cx, cwMidY, cz, steelMat);
        addBox(cw, 0.12, cwH, 0.34, cx - sx * 0.18, cwMidY, cz + sz * 0.04, steelDarkMat);
        addBox(cw, 0.34, cwH, 0.12, cx + sx * 0.04, cwMidY, cz - sz * 0.18, steelDarkMat);
      }
    }

    // =========================================================================
    // LAYER 7: INTERIOR — FREESTANDING 8-FT WHITE OAK CORES & IIT STUDIO HALL
    // =========================================================================
    const interior = this.layerGroups.interior;
    const coreH = 2.44; // Strictly 8 ft — stops 3.05 m BELOW the 5.49 m ceiling!
    const coreY = MAIN_Y + coreH / 2;

    // 1) Twin Symmetrical Quarter-Sawn White Oak Service Cores (X = ±12.8 m, Z = -3.6 m)
    for (const side of [-1, 1]) {
      const cx = side * 12.8;
      const cz = -3.6;
      // Recessed matte-black shadow-gap baseboard + quarter-sawn oak volume
      addBox(interior, 6.95, 0.12, 2.95, cx, MAIN_Y + 0.06, cz, steelDarkMat);
      addBox(interior, 7.2, coreH - 0.12, 3.2, cx, coreY + 0.06, cz, whiteOakMat, true, true);
      // Crisp black steel cap channel along top of freestanding oak core
      addBox(interior, 7.24, 0.045, 3.24, cx, MAIN_Y + coreH + 0.015, cz, steelDarkMat);

      // Adjacent Open Stairwell to Lower Level (black steel balustrade + descending steps)
      const stX = side * 12.8;
      const stZ = -7.6;
      addBox(interior, 5.2, 0.04, 2.1, stX, MAIN_Y + 0.025, stZ, steelDarkMat, false, true); // Stairwell pit frame
      for (let s = 1; s <= 7; s++) {
        addBox(interior, 0.34, 0.06, 1.85, stX - 2.2 + s * 0.36, MAIN_Y - s * 0.24, stZ, travertineMat, false, true);
      }
      // Minimalist steel & glass stairwell guardrails
      addBox(interior, 5.3, 0.04, 0.04, stX, MAIN_Y + 1.02, stZ - 1.05, steelMat);
      addBox(interior, 5.3, 0.92, 0.025, stX, MAIN_Y + 0.52, stZ - 1.05, clearGlassMat, false, false);
      addBox(interior, 0.04, 1.02, 2.14, stX + side * 2.62, MAIN_Y + 0.51, stZ, steelMat);
    }

    // 2) Low Freestanding White Oak Critique Partition Walls (East & West studio dividers, 2.44 m tall)
    for (const wx of [-22.5, 22.5]) {
      addBox(interior, 0.16, coreH, 9.6, wx, coreY, -1.5, whiteOakMat, true, true);
      addBox(interior, 0.18, 0.04, 9.64, wx, MAIN_Y + coreH + 0.01, -1.5, steelDarkMat);
    }
    // Pin-up exhibition display wall framing the North end of the central hall (leaving South entry -> Barcelona lounge 100% open!)
    addBox(interior, 7.6, coreH, 0.18, 0, coreY, -10.8, boardWhiteMat, true, true);
    addBox(interior, 7.66, 0.05, 0.22, 0, MAIN_Y + coreH, -10.8, steelDarkMat);
    addBox(interior, 7.66, 0.08, 0.22, 0, MAIN_Y + 0.04, -10.8, steelDarkMat);

    // 3) Central Exhibition Hall — Iconic Mies Barcelona Chairs, Table & Architectural Model Plinth
    const addBarcelonaChair = (x: number, z: number, rotY: number) => {
      const ch = new THREE.Group();
      ch.position.set(x, MAIN_Y, z);
      ch.rotation.y = rotY;
      // Curved chrome X-frame legs
      for (const sx of [-0.36, 0.36]) {
        const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.72, 0.04), chromeMat);
        leg1.position.set(sx, 0.32, 0); leg1.rotation.x = 0.56; ch.add(leg1);
        const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.72, 0.04), chromeMat);
        leg2.position.set(sx, 0.32, 0); leg2.rotation.x = -0.56; ch.add(leg2);
      }
      // Tufted black leather seat & angled backrest
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.11, 0.62), leatherMat);
      seat.position.set(0, 0.43, 0.06); seat.rotation.x = -0.14; seat.castShadow = true; ch.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.54, 0.11), leatherMat);
      back.position.set(0, 0.66, -0.24); back.rotation.x = -0.34; back.castShadow = true; ch.add(back);
      interior.add(ch);
    };
    addBarcelonaChair(-2.2, 2.2, Math.PI * 0.25);
    addBarcelonaChair(2.2, 2.2, -Math.PI * 0.25);
    addBarcelonaChair(-2.2, -1.6, Math.PI * 0.75);
    addBarcelonaChair(2.2, -1.6, -Math.PI * 0.75);
    // Barcelona Glass & Chrome Coffee Table
    addBox(interior, 1.15, 0.03, 1.15, 0, MAIN_Y + 0.44, 0.3, clearGlassMat, false, false);
    addBox(interior, 1.05, 0.03, 0.04, 0, MAIN_Y + 0.41, 0.3, chromeMat);
    addBox(interior, 0.04, 0.03, 1.05, 0, MAIN_Y + 0.41, 0.3, chromeMat);
    for (const [lx, lz] of [[-0.48, -0.18], [0.48, -0.18], [-0.48, 0.78], [0.48, 0.78]]) {
      addBox(interior, 0.03, 0.42, 0.03, lx, MAIN_Y + 0.21, lz, chromeMat);
    }
    // Scale-Model Architectural Vitrine placed neatly off-axis (East-center exhibition alcove)
    addBox(interior, 2.4, 0.92, 1.4, 5.8, MAIN_Y + 0.46, 8.8, boardWhiteMat, true, true);
    addBox(interior, 1.65, 0.22, 0.92, 5.8, MAIN_Y + 1.03, 8.8, steelMat, true, true); // Mini architectural massing model
    addBox(interior, 2.34, 0.62, 1.34, 5.8, MAIN_Y + 1.23, 8.8, clearGlassMat, false, false);

    // 4) IIT Architecture Studio Drafting Tables & Stools (InstancedMesh — 48 studio desks!)
    const deskCoords: [number, number][] = [];
    // West studio bays (-30.5 m to -18 m) & East studio bays (+18 m to +30.5 m)
    for (const wingSign of [-1, 1]) {
      for (const rx of [18.4, 25.4, 29.2]) {
        for (const rz of [-13.4, -9.2, -5.0, 2.2, 6.4, 10.6, 13.8]) {
          if (Math.abs(rx - 22.5) < 1.2) continue;
          deskCoords.push([wingSign * rx, rz]);
        }
      }
    }
    const deskTopInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.75, 0.05, 0.95), birchTopMat, deskCoords.length);
    const deskFrameInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.68, 0.78, 0.86), steelDarkMat, deskCoords.length);
    const paperInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.12, 0.015, 0.68), boardWhiteMat, deskCoords.length);
    const stoolInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.20, 0.62, 10), steelDarkMat, deskCoords.length);
    deskTopInst.castShadow = true; deskTopInst.receiveShadow = true;
    deskFrameInst.castShadow = true;
    deskCoords.forEach(([dx, dz], idx) => {
      dm.position.set(dx, MAIN_Y + 0.82, dz);
      dm.rotation.set(0.08, 0, 0);
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      deskTopInst.setMatrixAt(idx, dm.matrix);

      dm.position.set(dx, MAIN_Y + 0.39, dz);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      deskFrameInst.setMatrixAt(idx, dm.matrix);

      dm.position.set(dx, MAIN_Y + 0.855, dz);
      dm.rotation.set(0.08, 0.04 * (idx % 3 - 1), 0);
      dm.updateMatrix();
      paperInst.setMatrixAt(idx, dm.matrix);

      dm.position.set(dx, MAIN_Y + 0.31, dz + 0.76);
      dm.rotation.set(0, 0, 0);
      dm.updateMatrix();
      stoolInst.setMatrixAt(idx, dm.matrix);
    });
    for (const inst of [deskTopInst, deskFrameInst, paperInst, stoolInst]) {
      inst.instanceMatrix.needsUpdate = true;
      interior.add(inst);
    }

    // Assemble Monument Hierarchy: keep building volume separate from 420 m campus site
    // so SectionBox auto-calibrates tightly to Crown Hall's exact 67.1 × 36.6 × 9.5 m bounding box!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'crown-hall-building';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(4.2, terraceY, terraceZ + 0.6);
    this.root.add(this.scaleFigure);
    this.scene.add(this.root);

    // Calibrated Free 6-Plane CAD Section Box covering the building volume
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

  /** Architectural Tectonic Exploded View (clean vertical separation of Mies's structural stack). */
  setExploded(v: number) {
    this.layerGroups.basement.position.y = -v * 3.2;
    this.layerGroups.plinth.position.y = 0;
    this.layerGroups.interior.position.y = v * 2.2;
    this.layerGroups.curtainwall.position.y = v * 5.4;
    this.layerGroups.roof.position.y = v * 9.2;
    this.layerGroups.portals.position.y = v * 13.8;
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  /** Smooth ground/terrace/hall elevation lookup so 1.70 m Walk Mode ascends the South travertine stairs naturally! */
  private getFloorHeightAt(x: number, z: number): number {
    // Inside main universal hall
    if (Math.abs(x) <= HALF_L - 0.3 && Math.abs(z) <= HALF_W - 0.3) return MAIN_Y;
    // South upper flight (z from 18.288 to 20.79)
    if (Math.abs(x) <= 4.2 && z > HALF_W - 0.3 && z <= HALF_W + 2.55) {
      const f = THREE.MathUtils.clamp((z - HALF_W) / 2.5, 0, 1);
      return THREE.MathUtils.lerp(MAIN_Y, 0.92, f);
    }
    // South floating travertine intermediate terrace (z from 20.79 to 27.0)
    if (Math.abs(x) <= 6.4 && z > HALF_W + 2.5 && z <= HALF_W + 8.75) return 0.92;
    // South lower flight (z from 27.0 to 29.4)
    if (Math.abs(x) <= 4.2 && z > HALF_W + 8.75 && z <= HALF_W + 11.2) {
      const f = THREE.MathUtils.clamp((z - (HALF_W + 8.75)) / 2.4, 0, 1);
      return THREE.MathUtils.lerp(0.92, 0.04, f);
    }
    return 0.04;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      // Begin architectural walk right inside the Universal Space at 1.70 m eye height above terrazzo floor
      this.camera.position.set(0, MAIN_Y + 1.70, 14.5);
      this.controls.target.set(0, MAIN_Y + 1.70, 4.0);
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
      target: new THREE.Vector3(...(target ?? [0, 4.6, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    // Boost warm interior fluorescent troffer glow naturally at dawn / dusk (classic Mies glass lantern effect!)
    const duskFactor = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.trofferMat.emissiveIntensity = 1.05 + duskFactor * 1.45;
    for (const pl of this.interiorLights) {
      pl.intensity = 4.5 + duskFactor * 10.5;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(34, 9.2, 48),
      target: new THREE.Vector3(0, 4.4, 2),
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
          .addScaledVector(dir, fwd * 6.5 * dt)
          .addScaledVector(right, strafe * 6.5 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        const floorY = this.getFloorHeightAt(this.camera.position.x, this.camera.position.z);
        const targetEyeY = floorY + 1.70;
        const dy = (targetEyeY - this.camera.position.y) * Math.min(1, dt * 10);
        this.camera.position.y += dy;
        this.controls.target.y += dy;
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

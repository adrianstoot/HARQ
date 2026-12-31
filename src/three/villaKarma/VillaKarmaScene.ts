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
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Villa Karma (Clarens-Montreux, Lake Geneva, Switzerland, 1903–1906)
 * Architect: Adolf Loos (completed by Hugo Ehrlich) · Site: Rue du Lac, Clarens (46.4436° N, 6.8902° E)
 *
 * Authentic Early Manifesto of Loos’s Cladding Theory (Verkleidungstheorie) & Proto-Raumplan:
 * - Radical white-plastered 21.5 × 15.0 m cubic expansion encasing the older 14.5 × 11.5 m country
 *   house on three sides with a 3.5 m deep ring, bold cylindrical lakeside corner turrets and flat
 *   copper-trimmed roof terraces—strictly stripped of Secessionist exterior ornament.
 * - Monumental tetrastyle fluted Doric portico anchoring the East arrival facade (+X) and deep
 *   colonnaded lakeside veranda/loggia facing Lake Geneva (+Z).
 * - Rich interior material matrix inside the "silent" white shell: double-height oval entrance hall
 *   clad in yellow-ochre marble under a golden mosaic vault, dark coffered-oak & mahogany living/music
 *   salons, and Adolf Loos’s legendary Black Belgian Marble & White Carrara Marble bathrooms.
 * - Terraced Lake Geneva lakeside gardens descending to a private stone jetty against the Alpine horizon.
 */

export const VILLA_KARMA_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Orilla del Lago Lemán (Clarens), parque y horizonte alpino', en: '01 · Lake Geneva shore (Clarens), lakeside park & Alpine horizon' },
  { key: 'terraces', es: '02 · Zócalo pétreo, terrazas escalonadas al lago y embarcadero', en: '02 · Limestone plinth, terraced lakeside gardens & stone jetty' },
  { key: 'exteriorShell', es: '03 · Envolvente blanca desornamentada (21,5×15 m) y torreones', en: '03 · Unornamented white cubic shell (21.5×15 m) & corner turrets' },
  { key: 'doricPortico', es: '04 · Pórtico tetrástilo dórico este y loggia hacia el lago', en: '04 · East tetrastyle Doric portico & lakeside loggia' },
  { key: 'ovalFoyer', es: '05 · Vestíbulo ovalado en mármol ocre y bóveda de mosaico oro', en: '05 · Double-height oval foyer in ochre marble & gold mosaic vault' },
  { key: 'salons', es: '06 · Salón artesonado en roble oscuro, caoba y terraza acristalada', en: '06 · Coffered dark-oak salon, mahogany library & glazed veranda' },
  { key: 'marbleBath', es: '07 · Baños monocromos en mármol negro belga y Carrara blanco', en: '07 · Monochrome Black Belgian & White Carrara marble bathrooms' },
];

export const VILLA_KARMA_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'lakeside-exterior',
    labelEs: 'Alzado al Lago Lemán: cubo blanco, torreones y pórtico dórico (3/4)',
    labelEn: 'Lake Geneva elevation: austere white cube, turrets & Doric portico (3/4)',
    pos: [26, 12.5, 30],
    lookAt: [0, 5.6, 0],
    detailEs: '«La casa no tiene nada que contar al exterior; toda su riqueza debe manifestarse dentro»: muros blancos despojados, torreones cilíndricos rotundos y pórtico dórico clásico.',
    detailEn: '“The house need tell nothing to the exterior; all its wealth must reveal itself inside”: stark white plastered planes, circular corner bastions and classical Doric poise.',
  },
  {
    id: 'doric-portico',
    labelEs: 'Pórtico tetrástilo dórico de acceso (tensión clásico-moderna)',
    labelEn: 'East tetrastyle Doric entrance portico (classical-modern tension)',
    pos: [24.5, 3.6, 4.5],
    lookAt: [10.5, 3.6, 0],
    detailEs: 'Cuatro columnas dóricas acanaladas en piedra caliza sostienen un arquitrabe liso sin ornamento sobre la entrada principal, afirmando la permanencia clásica frente al Art Nouveau.',
    detailEn: 'Four fluted limestone Doric columns carry a crisp unornamented entablature over the eastern entry, opposing timeless classical tectonic clarity to fin-de-siècle ornament.',
  },
  {
    id: 'oval-foyer',
    labelEs: 'Vestíbulo ovalado: mármol amarillo y cúpula de mosaico dorado',
    labelEn: 'Oval entrance foyer: yellow marble & gilded gold-mosaic vault',
    pos: [7.8, 2.1, 0.0],
    lookAt: [3.4, 5.2, 0.0],
    detailEs: 'Contraste teatral de la Teoría del Revestimiento (Verkleidungstheorie): tras el pórtico sobrio se abre un vestíbulo elíptico revestido de mármoles policromos bajo bóveda de mosaico de oro.',
    detailEn: 'Theatrical heart of Loos’s Cladding Theory: stepping past the austere white shell reveals an elliptical hall lined in ochre-veined marble beneath a luminous gold-mosaic vault.',
  },
  {
    id: 'oak-salon',
    labelEs: 'Salón de música y biblioteca: artesonado en roble oscuro y caoba',
    labelEn: 'Music salon & library: coffered dark oak ceiling & mahogany walls',
    pos: [-6.8, 2.5, 4.2],
    lookAt: [-1.5, 2.6, -2.5],
    detailEs: 'Riqueza táctil interior propia del confort burgués loosiano: vigas artesonadas de roble macizo, revestimientos de caoba barnizada y amplios huecos hacia el Lago Lemán.',
    detailEn: 'Tactile domestic comfort central to Loos’s theory: deeply coffered dark-oak ceiling beams, polished mahogany wainscoting and wide glazed openings toward Lake Geneva.',
  },
  {
    id: 'black-marble-bath',
    labelEs: 'El célebre baño de mármol negro belga (obra maestra de revestimiento)',
    labelEn: 'The celebrated Black Belgian Marble bathroom (cladding masterpiece)',
    pos: [5.4, 6.2, -3.2],
    lookAt: [1.8, 5.4, -4.6],
    detailEs: 'Una de las estancias más audaces de 1904: suelos, muros y bañera monolítica excavada enteramente en mármol negro veteado reflejando la luz filtrada sobre latón bruñido.',
    detailEn: 'One of 1904’s boldest interior spaces: floor, walls and sunken monolithic tub carved in gleaming black Belgian marble accented by warm brushed brass.',
  },
  {
    id: 'lakeside-terraces',
    labelEs: 'Terrazas hacia el Lago Lemán y torreta circular suroeste',
    labelEn: 'Terraced gardens descending to Lake Geneva & SW corner turret',
    pos: [-24, 9.5, 28],
    lookAt: [0, 4.5, 2],
    detailEs: 'La villa se asienta sobre un basamento escalonado en la pendiente de Clarens que conduce desde la veranda acristalada hasta el embarcadero privado sobre el lago.',
    detailEn: 'Perched on stepped limestone terraces sloping down to Clarens shore, guiding residents from the glazed veranda straight down to the private Lake Geneva pier.',
  },
  {
    id: 'aerial-roof',
    labelEs: 'Vista aérea: cubiertas planas con reborde de cobre y parque lacustre',
    labelEn: 'Aerial view: copper-trimmed flat roof terraces & lakeside park',
    pos: [24, 34, 32],
    lookAt: [0, 4.0, 4],
    detailEs: 'Sustitución radical del tejado inclinado tradicional de La Maladaire por cubiertas terraza planas rematadas con chapa de cobre patinado frente al espejo azul del Lago Lemán.',
    detailEn: 'Radical replacement of the historic pitched roof with crisp flat roof terraces trimmed in patinated copper overlooking the deep Alpine blue of Lake Geneva.',
  },
];

/** 1024px Veined Polychrome Marble PBR Material (Ochre, Black Belgian, or White Carrara!) */
function createLoosMarblePbr(
  baseHex: string,
  veinHex: string,
  seed: number,
  roughness = 0.16,
  repeat = 2,
): THREE.MeshStandardMaterial {
  let a = seed >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, S, S);
  // Sweeping mineral veins & crystalline cloudy strata
  for (let i = 0; i < 42; i++) {
    ctx.strokeStyle = veinHex;
    ctx.globalAlpha = 0.12 + rnd() * 0.28;
    ctx.lineWidth = 1.5 + rnd() * 8;
    ctx.beginPath();
    let x = rnd() * S;
    let y = 0;
    ctx.moveTo(x, y);
    for (let s = 1; s <= 12; s++) {
      x += (rnd() - 0.45) * 140;
      y = (s / 12) * S;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return new THREE.MeshStandardMaterial({ map, roughness, metalness: 0.08, envMapIntensity: 1.3 });
}

/** 1024px Gold Leaf Tesserae Mosaic PBR (Villa Karma Oval Foyer Vault!) */
function createGoldMosaicPbr(): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#a87d28';
  ctx.fillRect(0, 0, S, S);
  const n = 32, sz = S / n;
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      const sh = ((r * 17 + col * 31) % 7) * 9 - 24;
      ctx.fillStyle = `rgb(${214 + sh},${168 + sh},${68 + Math.round(sh * 0.5)})`;
      ctx.fillRect(col * sz + 1.5, r * sz + 1.5, sz - 3, sz - 3);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({
    map,
    roughness: 0.24,
    metalness: 0.86,
    emissive: new THREE.Color('#6b4d12'),
    emissiveIntensity: 0.35,
  });
}

export class VillaKarmaScene implements ArchvizSceneController {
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
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, -2, 16, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#23384f');
    this.scene.fog = new THREE.FogExp2('#c2d3e2', 0.0014);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.2, 680);
    this.camera.position.set(26, 12.5, 30);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 5.6, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 180;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.96,
      shadowMapSize: 2048,
      sunIntensity: 2.9,
      envIntensity: 0.72,
    });
    this.env.sunLight.position.set(48, 52, 46);
    this.env.sunLight.shadow.camera.left = -38;
    this.env.sunLight.shadow.camera.right = 38;
    this.env.sunLight.shadow.camera.top = 34;
    this.env.sunLight.shadow.camera.bottom = -34;
    this.env.sunLight.shadow.camera.far = 190;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of VILLA_KARMA_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // Authentic Adolf Loos Material Palette (White Lime Render, Jura Limestone, Patinated Copper, Polychrome Marbles, Mahogany, Dark Oak!)
    const whitePlasterMat = pbrArchConcrete({ base: '#ece8df', repeatX: 4, repeatY: 3, roughness: 0.84, tieHoles: false, seed: 1701 });
    const limestoneMat = pbrRomanTravertine({ repeatX: 10, repeatY: 6, seed: 1702 });
    const copperMat = pbrMiesSteel({ color: '#4d6f62', repeatX: 4, repeatY: 2, roughness: 0.36, metalness: 0.72, seed: 1703 });
    const brassMat = pbrMiesSteel({ color: '#c49d4d', repeatX: 1, repeatY: 1, roughness: 0.24, metalness: 0.88, seed: 1704 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#462c1c', roughness: 0.44, metalness: 0.06 });
    const mahoganyMat = new THREE.MeshStandardMaterial({ color: '#5c2419', roughness: 0.34, metalness: 0.08 });
    const ochreMarbleMat = createLoosMarblePbr('#d8b16a', '#8c5328', 1705, 0.16, 2);
    const blackMarbleMat = createLoosMarblePbr('#17191d', '#d9d8d0', 1706, 0.12, 2);
    const whiteCarraraMat = createLoosMarblePbr('#ecebe7', '#8b8d92', 1707, 0.14, 2);
    const goldMosaicMat = createGoldMosaicPbr();
    const lawnMat = pbrPrairieLawn({ repeatX: 18, repeatY: 14, seed: 1708 });
    const clearGlassMat = pbrClearPlateGlass();
    const darkWinGlassMat = new THREE.MeshStandardMaterial({
      color: '#344656',
      roughness: 0.14,
      metalness: 0.48,
      transparent: true,
      opacity: 0.84,
      envMapIntensity: 1.5,
    });
    const lakeWaterMat = new THREE.MeshStandardMaterial({
      color: '#21486b',
      roughness: 0.10,
      metalness: 0.74,
      envMapIntensity: 1.6,
    });
    const whiteTrimMat = new THREE.MeshStandardMaterial({ color: '#f3f0e8', roughness: 0.62 });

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
    // LAYER 1: SITE — LAKE GENEVA SHORE (CLARENS), LAKESIDE PARK & SAVOY ALPS
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'villa-karma');
    if (satBase) site.add(satBase);

    // Lakeside sloped park plateau North of the shoreline (Z ∈ [-120, +24])
    addBox(site, 240, 0.40, 144, 0, -0.20, -48, lawnMat, false, true);
    // Crisp Jura stone lakeshore seawall along Z = +24
    addBox(site, 240, 1.4, 1.8, 0, -0.65, 24.4, limestoneMat, true, true);
    // Deep Alpine blue Lake Geneva stretching South to the horizon (Z > +25)!
    addBox(site, 360, 0.24, 240, 0, -1.25, 145, lakeWaterMat, false, true);
    // Distant Savoy Alps silhouette rising gently across Lake Geneva!
    const alpMat = new THREE.MeshStandardMaterial({ color: '#5c6f84', roughness: 0.94, metalness: 0.02 });
    for (const [ax, aw, ah, az] of [
      [-110, 95, 28, 225], [-35, 110, 38, 232], [45, 120, 34, 228], [130, 95, 26, 224],
    ] as [number, number, number, number][]) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(aw * 0.55, ah, 5), alpMat);
      peak.position.set(ax, ah / 2 - 2, az);
      site.add(peak);
    }

    // Lush Swiss lakeside park trees flanking the East & West lawns (clear of lakeside & portico camera cones!)
    for (const [tx, tz, th, sd] of [
      [-24, -8, 12.2, 1721], [-28, 8, 11.4, 1722], [-18, -22, 12.6, 1723],
      [28, -14, 12.0, 1724], [32, -2, 11.2, 1725], [16, -24, 11.8, 1726],
      [-36, 18, 10.6, 1727], [36, 16, 10.8, 1728],
    ] as [number, number, number, number][]) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: TERRACES — LIMESTONE PLINTH, LAKESIDE STEPS & STONE BOAT JETTY
    // =========================================================================
    const ter = this.layerGroups.terraces;
    const PY = 0.85;
    // Upper stone villa plinth & wrap-around terrace platform (27 × 20 m)
    addBox(ter, 27.0, PY, 20.0, 0, PY / 2, 0.5, limestoneMat, true, true);
    // Broad terraced limestone steps descending South toward the Lake Geneva lawn & private pier!
    addBox(ter, 16.0, 0.42, 4.4, 0, 0.21, 12.6, limestoneMat, true, true);
    addBox(ter, 12.0, 0.20, 3.2, 0, 0.10, 16.2, limestoneMat, true, true);
    // Private stone lakeside pier jutting out into Lake Geneva (+Z)
    addBox(ter, 3.6, 0.85, 16.0, 0, -0.78, 31.0, limestoneMat, true, true);
    // Arrival gravel courtyard East of the Doric Portico (+X)
    addBox(ter, 14.0, 0.12, 14.0, 20.5, 0.06, 0, limestoneMat, false, true);

    // =========================================================================
    // LAYER 3: AUSTERE WHITE CUBIC SHELL (21.5 × 15.0 m) & CORNER TURRETS
    //   Exact Loos footprint: W = 21.5 m (X ∈ [-10.75, +10.75]), D = 15.0 m (Z ∈ [-7.5, +7.5]), H = 10.4 m
    // =========================================================================
    const shell = this.layerGroups.exteriorShell;
    const W = 21.5;
    const D = 15.0;
    const H = 10.4;
    const WT = 0.44;

    // 3 structural floor plates — 1st floor leaves TRUE double-height oval foyer void open at X ∈ [0.8, 8.8], Z ∈ [-3.2, +3.2]!
    addBox(shell, 11.4, 0.28, D - 0.4, -4.9, PY + 4.1, 0, whitePlasterMat, true, true);
    addBox(shell, 9.7, 0.28, 4.1, 5.65, PY + 4.1, -5.25, whitePlasterMat, true, true);
    addBox(shell, 9.7, 0.28, 4.1, 5.65, PY + 4.1, 5.25, whitePlasterMat, true, true);
    addBox(shell, 1.7, 0.28, 6.4, 9.65, PY + 4.1, 0, whitePlasterMat, true, true);
    addBox(shell, W - 0.4, 0.28, D - 0.4, 0, PY + 7.8, 0, whitePlasterMat, true, true);
    addBox(shell, W + 0.2, 0.36, D + 0.2, 0, PY + H, 0, whitePlasterMat, true, true);
    // Patinated copper roof cornice fascia & parapet coping (Hugo Ehrlich / Loos finish!)
    addBox(shell, W + 0.45, 0.42, D + 0.45, 0, PY + H + 0.32, 0, copperMat, true, true);

    // North Back Wall (-Z) with strict unornamented punched square Loos windows
    addBox(shell, W, H, WT, 0, PY + H / 2, -D / 2 + WT / 2, whitePlasterMat, true, true);
    for (const wx of [-6.8, -2.2, 2.2, 6.8]) {
      for (const wy of [PY + 2.2, PY + 5.9, PY + 9.0]) {
        addBox(shell, 1.5, 1.5, 0.50, wx, wy, -D / 2 + WT / 2, whiteTrimMat);
        addBox(shell, 1.32, 1.32, 0.54, wx, wy, -D / 2 + WT / 2, darkWinGlassMat, false, false);
      }
    }

    // West Flank Wall (-X) with crisp punched windows
    addBox(shell, WT, H, D, -W / 2 + WT / 2, PY + H / 2, 0, whitePlasterMat, true, true);
    for (const wz of [-3.2, 2.6]) {
      for (const wy of [PY + 2.2, PY + 5.9, PY + 9.0]) {
        addBox(shell, 0.50, 1.6, 1.5, -W / 2 + WT / 2, wy, wz, whiteTrimMat);
        addBox(shell, 0.54, 1.4, 1.3, -W / 2 + WT / 2, wy, wz, darkWinGlassMat, false, false);
      }
    }

    // East Entrance Facade (+X) flanking the Doric Portico & central entry doorway (Z ∈ [-2.0, +2.0], Y ∈ [0, 3.6])
    addBox(shell, WT, H, 5.5, W / 2 - WT / 2, PY + H / 2, -4.75, whitePlasterMat, true, true);
    addBox(shell, WT, H, 5.5, W / 2 - WT / 2, PY + H / 2, 4.75, whitePlasterMat, true, true);
    addBox(shell, WT, H - 3.6, 4.0, W / 2 - WT / 2, PY + 3.6 + (H - 3.6) / 2, 0, whitePlasterMat, true, true);
    for (const wz of [-4.8, 0, 4.8]) {
      addBox(shell, 0.50, 1.8, 1.4, W / 2 - WT / 2, PY + 5.9, wz, whiteTrimMat);
      addBox(shell, 0.54, 1.6, 1.2, W / 2 - WT / 2, PY + 5.9, wz, darkWinGlassMat, false, false);
      addBox(shell, 0.50, 1.3, 1.4, W / 2 - WT / 2, PY + 9.0, wz, whiteTrimMat);
      addBox(shell, 0.54, 1.1, 1.2, W / 2 - WT / 2, PY + 9.0, wz, darkWinGlassMat, false, false);
    }

    // South Lakeside Facade (+Z) with deep wide ground veranda opening (X ∈ [-7.2, +6.2]) & upper floor windows!
    addBox(shell, 3.6, H, WT, -8.95, PY + H / 2, D / 2 - WT / 2, whitePlasterMat, true, true);
    addBox(shell, 4.6, H, WT, 8.45, PY + H / 2, D / 2 - WT / 2, whitePlasterMat, true, true);
    addBox(shell, 13.4, H - 3.9, WT, -0.5, PY + 3.9 + (H - 3.9) / 2, D / 2 - WT / 2, whitePlasterMat, true, true);
    // Upper lakeside punched windows + central glazed balcony doors facing Lake Geneva
    for (const wx of [-5.2, -1.6, 2.0, 5.4]) {
      addBox(shell, 1.65, 2.05, 0.50, wx, PY + 5.8, D / 2 - WT / 2, whiteTrimMat);
      addBox(shell, 1.45, 1.85, 0.54, wx, PY + 5.8, D / 2 - WT / 2, darkWinGlassMat, false, false);
      addBox(shell, 1.55, 1.35, 0.50, wx, PY + 9.0, D / 2 - WT / 2, whiteTrimMat);
      addBox(shell, 1.35, 1.15, 0.54, wx, PY + 9.0, D / 2 - WT / 2, darkWinGlassMat, false, false);
    }

    // ICONIC CYLINDRICAL CORNER TURRETS (SW & NW Lakeside Bastions — Signature Villa Karma Silhouette!)
    for (const [tx, tz] of [[-W / 2 + 0.4, D / 2 - 0.4], [-W / 2 + 0.4, -D / 2 + 0.4]] as [number, number][]) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, H + 0.6, 32), whitePlasterMat);
      tur.position.set(tx, PY + (H + 0.6) / 2, tz);
      tur.castShadow = true;
      tur.receiveShadow = true;
      shell.add(tur);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.72, 2.72, 0.42, 32), copperMat);
      cap.position.set(tx, PY + H + 0.72, tz);
      cap.castShadow = true;
      shell.add(cap);
    }

    // =========================================================================
    // LAYER 4: EAST TETRASTYLE DORIC PORTICO & LAKESIDE COLONNADED LOGGIA
    // =========================================================================
    const port = this.layerGroups.doricPortico;
    const PORT_X = W / 2 + 2.4;
    // Projecting limestone portico podium + 3 arrival steps
    addBox(port, 3.8, PY, 9.6, W / 2 + 1.4, PY / 2, 0, limestoneMat, true, true);
    addBox(port, 1.2, 0.28, 7.6, W / 2 + 3.8, 0.14, 0, limestoneMat, true, true);
    addBox(port, 0.6, 0.28, 7.6, W / 2 + 3.5, 0.42, 0, limestoneMat, true, true);
    // 4 Monumental Fluted Doric Columns with tapered shafts, neckings, echinus & square abacus!
    for (const cz of [-3.6, -1.2, 1.2, 3.6]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, 3.65, 20), limestoneMat);
      col.position.set(PORT_X, PY + 1.825, cz);
      col.castShadow = true; col.receiveShadow = true;
      port.add(col);
      const ech = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.31, 0.18, 20), limestoneMat);
      ech.position.set(PORT_X, PY + 3.72, cz);
      port.add(ech);
      addBox(port, 0.88, 0.16, 0.88, PORT_X, PY + 3.88, cz, limestoneMat, true, true);
    }
    // Crisp unornamented Doric architrave & flat upper balcony slab over the East portico
    addBox(port, 3.8, 0.68, 9.4, W / 2 + 1.4, PY + 4.30, 0, limestoneMat, true, true);
    // Minimalist white balcony parapet atop the Doric portico
    addBox(port, 0.22, 0.92, 9.2, W / 2 + 3.2, PY + 5.08, 0, whitePlasterMat, true, true);

    // South Lakeside Glazed Veranda & Pair of Doric Loggia Columns facing Lake Geneva (+Z)!
    addBox(port, 13.4, 3.85, 0.10, -0.5, PY + 1.925, D / 2 - 1.4, clearGlassMat, false, false);
    for (const vx of [-4.2, -0.5, 3.2]) {
      const lCol = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.31, 3.85, 18), limestoneMat);
      lCol.position.set(vx, PY + 1.925, D / 2 - 0.35);
      lCol.castShadow = true; lCol.receiveShadow = true;
      port.add(lCol);
    }

    // =========================================================================
    // LAYER 5: DOUBLE-HEIGHT OVAL ENTRANCE FOYER (OCHRE MARBLE + GOLD MOSAIC!)
    // =========================================================================
    const foyer = this.layerGroups.ovalFoyer;
    // Elliptical polychrome ochre-marble foyer ring rising cleanly inside the East entrance (center X=+4.8, Z=0)!
    const ovalWall = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.4, 6.8, 32, 1, true, Math.PI * 0.22, Math.PI * 1.56),
      ochreMarbleMat,
    );
    ovalWall.material.side = THREE.DoubleSide;
    ovalWall.scale.set(1.22, 1.0, 0.88);
    ovalWall.position.set(4.8, PY + 3.4, 0);
    foyer.add(ovalWall);
    // Luminous Gilded Gold-Mosaic Domed Vault crowning the double-height oval hall!
    const goldVault = new THREE.Mesh(
      new THREE.SphereGeometry(3.4, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
      goldMosaicMat,
    );
    goldVault.material.side = THREE.BackSide;
    goldVault.scale.set(1.22, 0.45, 0.88);
    goldVault.position.set(4.8, PY + 6.4, 0);
    foyer.add(goldVault);
    // Checkerboard marble foyer floor & warm golden pendant illumination
    addBox(foyer, 8.2, 0.08, 6.4, 4.8, PY + 0.04, 0, whiteCarraraMat, false, true);
    const foyerPl = new THREE.PointLight('#ffe09e', 11.0, 16, 1.6);
    foyerPl.position.set(4.8, PY + 5.2, 0);
    foyer.add(foyerPl);
    this.interiorLights.push(foyerPl);

    // =========================================================================
    // LAYER 6: COFFERED DARK-OAK MUSIC SALON & MAHOGANY LIBRARY
    // =========================================================================
    const sal = this.layerGroups.salons;
    // Rich dark-oak floor & mahogany lower wall wainscoting across the West lakeside salon (X ∈ [-9.8, +0.4])
    addBox(sal, 10.2, 0.08, 12.6, -4.7, PY + 0.04, 0, darkWoodMat, false, true);
    addBox(sal, 10.2, 2.4, 0.16, -4.7, PY + 1.2, -6.4, mahoganyMat, true, true);
    addBox(sal, 0.16, 2.4, 12.6, -9.8, PY + 1.2, 0, mahoganyMat, true, true);
    // Deep Coffered Dark-Oak Ceiling Beam Grid (signature Adolf Loos domestic warmth!)
    for (let cx = -9.0; cx <= -0.5; cx += 2.1) {
      addBox(sal, 0.24, 0.34, 12.6, cx, PY + 3.82, 0, darkWoodMat, true, true);
    }
    for (let cz = -5.6; cz <= 5.6; cz += 2.2) {
      addBox(sal, 10.2, 0.34, 0.24, -4.7, PY + 3.82, cz, darkWoodMat, true, true);
    }
    // Mahogany library fireplace inglenook & warm brass-lamp salon lighting
    addBox(sal, 2.6, 2.1, 0.72, -4.7, PY + 1.05, -6.0, ochreMarbleMat, true, true);
    addBox(sal, 1.3, 1.1, 0.76, -4.7, PY + 0.60, -5.96, blackMarbleMat, false, false);
    const salPl = new THREE.PointLight('#ffdfaa', 10.0, 18, 1.65);
    salPl.position.set(-4.5, PY + 3.1, 0.5);
    sal.add(salPl);
    this.interiorLights.push(salPl);

    // =========================================================================
    // LAYER 7: ICONIC MONOCHROME MARBLE BATHROOMS (BLACK BELGIAN & CARRARA!)
    //   Upper Level (Y = PY + 4.24 m), North-East Quadrant (X ∈ [-1.0, +7.2], Z ∈ [-6.8, -1.8])
    // =========================================================================
    const bath = this.layerGroups.marbleBath;
    const BY = PY + 4.24;
    // Black Belgian Marble Bathroom (X ∈ [0.2, 6.2], Z ∈ [-6.8, -2.0]) — Cladding Theory Icon!
    addBox(bath, 6.0, 0.10, 4.8, 3.2, BY + 0.05, -4.4, blackMarbleMat, false, true);
    addBox(bath, 6.0, 3.35, 0.16, 3.2, BY + 1.68, -6.72, blackMarbleMat, true, true);
    addBox(bath, 0.16, 3.35, 4.8, 0.28, BY + 1.68, -4.4, blackMarbleMat, true, true);
    // Sunken monolithic Black Belgian Marble soaking tub + brushed brass faucet & mirror frame!
    addBox(bath, 2.6, 0.68, 1.35, 2.2, BY + 0.34, -5.4, blackMarbleMat, true, true);
    addBox(bath, 2.2, 0.56, 0.98, 2.2, BY + 0.42, -5.4, new THREE.MeshStandardMaterial({ color: '#1e4254', roughness: 0.12, metalness: 0.55 }), false, false);
    addBox(bath, 0.08, 0.42, 0.24, 3.3, BY + 0.84, -5.4, brassMat);
    addBox(bath, 1.6, 1.4, 0.08, 2.2, BY + 1.95, -6.58, brassMat);
    const bathPl = new THREE.PointLight('#fff1d6', 9.0, 12, 1.6);
    bathPl.position.set(3.4, BY + 2.8, -4.2);
    bath.add(bathPl);
    this.interiorLights.push(bathPl);

    // Adjacent White Carrara Marble Bathroom (X ∈ [-5.6, +0.1], Z ∈ [-6.8, -2.0])
    addBox(bath, 5.6, 0.10, 4.8, -2.7, BY + 0.05, -4.4, whiteCarraraMat, false, true);
    addBox(bath, 5.6, 3.35, 0.16, -2.7, BY + 1.68, -6.72, whiteCarraraMat, true, true);
    addBox(bath, 2.3, 0.62, 1.20, -2.7, BY + 0.31, -5.4, whiteCarraraMat, true, true);

    // Separate Site from Villa Karma so SectionBox tightly frames ONLY Loos's villa & plinth!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'villa-karma-building';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing beside the East Doric entrance portico (1.75 m)
    this.scaleFigure = createHumanScaleFigure(15.2, 0.12, 3.2);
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
    this.layerGroups.terraces.position.set(0, 0, 0);
    this.layerGroups.exteriorShell.position.set(0, v * 7.0, 0);
    this.layerGroups.doricPortico.position.set(v * 6.0, 0, 0);
    this.layerGroups.ovalFoyer.position.set(v * 2.0, v * 1.5, 0);
    this.layerGroups.salons.position.set(-v * 4.0, v * 1.0, 0);
    this.layerGroups.marbleBath.position.set(0, v * 4.5, -v * 5.0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(17.5, 2.0, 0.0);
      this.controls.target.set(6.0, 2.4, 0.0);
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
      target: new THREE.Vector3(...(target ?? [0, 5.6, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    for (const pl of this.interiorLights) pl.intensity = 9.5 + dusk * 16.0;
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(26, 12.5, 30),
      target: new THREE.Vector3(0, 5.6, 0),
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
          .addScaledVector(dir, fwd * 5.0 * dt)
          .addScaledVector(right, strafe * 5.0 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 2.0;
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

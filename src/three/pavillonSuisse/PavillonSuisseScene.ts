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
 * Pavillon Suisse — Cité Internationale Universitaire de Paris (1930–1933)
 * Architects: Le Corbusier & Pierre Jeanneret · Site: 7 Boulevard Jourdan, Paris (48.8184° N, 2.3435° E)
 *
 * Authentic Turning-Point Reconstruction (Purism → Brutalist Materiality):
 * - 6 monumental bone-shaped sculpted raw-concrete (béton brut) pilotis arranged in 3 transverse pairs
 *   supporting a deep 0.85 m cantilevered concrete transfer table 4.6 m clear above the campus lawn.
 * - Elevated 4-story steel-framed dormitory slab (49.0 × 9.2 m, 45 south-facing student rooms):
 *   taut continuous glass curtain wall ("pan de verre") on the sunny South facade contrasting sharply
 *   with pale reconstituted-stone panel cladding and crisp strip windows on the North face.
 * - Curved ground-floor communal pavilion wrapped in rough-hewn French quarry rubble masonry
 *   ("mur en moellons"), containing the entrance hall, curved Le Corbusier abstract mural & lounge.
 * - Projecting cylindrical/curved vertical stair & service tower on the North face articulated with
 *   tall translucent Nevada glass-brick light strips bridging the stone pavilion and hovering slab.
 * - Recessed rooftop penthouse solarium & sculptural concrete windbreak crowning the 4-story prism.
 */

export const PAVILLON_SUISSE_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Cité Universitaire de París, pradera sur y Bvd. Jourdan', en: '01 · Cité Universitaire Paris, south lawn & Boulevard Jourdan' },
  { key: 'pilotis', es: '02 · 6 pilotes escultóricos (béton brut) y losa de transferencia', en: '02 · 6 sculptural béton brut pilotis & transfer slab table' },
  { key: 'stonePavilion', es: '03 · Volumen curvo de acceso en mampostería rústica (moellons)', en: '03 · Curved ground-floor rubble-stone lounge (mur en moellons)' },
  { key: 'stairTower', es: '04 · Torre cilíndrica de escaleras y paños de pavés de vidrio', en: '04 · Cylindrical vertical stair tower & Nevada glass-brick strips' },
  { key: 'structure', es: '05 · Esqueleto metálico (49×9,2 m) y fachada norte de piedra', en: '05 · 4-story steel frame (49×9.2 m) & reconstituted-stone north wall' },
  { key: 'curtainWall', es: '06 · Muro cortina continuo sur (pan de verre) y carpinterías', en: '06 · Continuous south glass curtain wall (pan de verre) & mullions' },
  { key: 'interior', es: '07 · Salón con mural curvo, células estudiantiles y solárium', en: '07 · Curved mural lounge, student cells & rooftop solarium' },
];

export const PAVILLON_SUISSE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior-south',
    labelEs: 'Alzado sur: muro cortina sobre 6 pilotes escultóricos (3/4)',
    labelEn: 'South elevation: continuous curtain wall on 6 sculptural pilotis (3/4)',
    pos: [38, 16, 44],
    lookAt: [0, 9.5, 0],
    detailEs: 'Imagen icónica del giro matérico de Le Corbusier: un prisma ligero de acero y vidrio de 49 m flota impecablemente sobre seis poderosos pilotes orgánicos de hormigón encofrado.',
    detailEn: 'Iconic emblem of Le Corbusier’s material turn: a taut 49 m steel-and-glass slab floats cleanly atop six muscular bone-shaped exposed-concrete pilotis.',
  },
  {
    id: 'north-rubble',
    labelEs: 'Fachada norte: muro curvo de piedra rústica y torre de escalera',
    labelEn: 'North entry: curved rubble-stone wall & cylindrical stair tower',
    pos: [-36, 12, -34],
    lookAt: [-4, 7.0, -6],
    detailEs: 'Ruptura deliberada con la asepsia purista de los años 20: el cuerpo bajo de acceso adopta una curva libre en mampostería de piedra meulière rústica adosada a la torre de escalera.',
    detailEn: 'Deliberate break from 1920s white machine aesthetics: a free-flowing curved rubble-stone wall anchors the north entrance beside the vertical stair drum.',
  },
  {
    id: 'pilotis-under',
    labelEs: 'Bajo el pórtico: pilotes en forma de hueso y losa tabla (1,70 m)',
    labelEn: 'Beneath the slab: bone-shaped béton brut pilotis & soffit (1.70 m)',
    pos: [22, 2.0, 9.5],
    lookAt: [-4, 3.2, -1.0],
    detailEs: 'Debido a las antiguas canteras subterráneas, toda la carga del bloque se concentra en tres parejas de pilotes esculpidos que transmiten los esfuerzos hacia los pozos profundos.',
    detailEn: 'Bridging deep underground quarry voids, all structural loads funnel into three pairs of tapered raw-concrete pilotis flaring smoothly into the concrete transfer slab.',
  },
  {
    id: 'curved-lounge',
    labelEs: 'Salón comunitario: muro curvo y mural polícromo de Le Corbusier',
    labelEn: 'Communal lounge: curved wall & Le Corbusier polychrome mural',
    pos: [-10.2, 2.1, -6.2],
    lookAt: [-17.4, 2.1, -11.8],
    detailEs: 'Espacio de encuentro estudiantil iluminado por amplios ventanales hacia el jardín y presidido por el célebre mural curvo pintado por Le Corbusier en tonos tierra, ocre y azul.',
    detailEn: 'Daylit student social hall opening to the campus gardens, anchored by Le Corbusier’s celebrated curved abstract mural in warm earth, ochre and sky tones.',
  },
  {
    id: 'curtain-wall',
    labelEs: 'Detalle del pan de verre sur: 45 habitaciones soleadas',
    labelEn: 'South pan de verre detail: 45 sun-drenched student rooms',
    pos: [12, 11.5, 22],
    lookAt: [0, 11.2, 4.5],
    detailEs: 'Cuatro niveles de acristalamiento continuo de suelo a techo modulados en acero oscuro con estores interiores que regulan el soleamiento sur y anticipan la Unité de Marsella.',
    detailEn: 'Four continuous levels of floor-to-ceiling steel-framed glazing fitted with interior solar blinds, directly anticipating the Marseille Unité d’Habitation.',
  },
  {
    id: 'rooftop-solarium',
    labelEs: 'Cubierta terraza: solárium escultórico y vistas de París',
    labelEn: 'Roof garden: sculptural solarium pavilion & Paris campus views',
    pos: [-32, 23, 20],
    lookAt: [2, 17.5, -2],
    detailEs: 'Quinto punto de la arquitectura moderna reinterpretado con plasticidad libre: un pabellón retranqueado y pantallas curvas de hormigón coronan el bloque residencial.',
    detailEn: 'The fifth point of modern architecture reimagined with free plasticity: a recessed rooftop penthouse and curved concrete windbreaks crown the slab.',
  },
  {
    id: 'aerial-site',
    labelEs: 'Vista aérea: contrapunto entre prisma ortogonal y curva libre',
    labelEn: 'Aerial view: counterpoint of orthogonal slab & freeform curve',
    pos: [-38, 46, -42],
    lookAt: [-2, 8, -2],
    detailEs: 'Desde el norte se lee la magistral articulación tripartita de Le Corbusier: el pabellón curvo de piedra, el cilindro vertical de comunicaciones y el prisma laminar acristalado.',
    detailEn: 'From above the north flank, Le Corbusier’s tripartite composition reads with total clarity: curved stone lounge, vertical stair cylinder and crisp elevated slab.',
  },
];

/** 1024px Rough-Hewn French Quarry Rubble Stone PBR ("Mur en Moellons" — Pavillon Suisse!) */
function createRubbleMoellonsPbr(): THREE.MeshStandardMaterial {
  let a = 1501 >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  // Deep recessed lime-sand mortar bed
  ctx.fillStyle = '#6f695e';
  ctx.fillRect(0, 0, S, S);
  const rows = 14;
  const rh = S / rows;
  for (let r = 0; r < rows; r++) {
    let x = -20;
    while (x < S + 20) {
      const sw = 48 + rnd() * 92;
      const sh = rh * (0.76 + rnd() * 0.22);
      const y = r * rh + (rh - sh) * 0.5;
      const v = rnd();
      const R = Math.round(145 + v * 48);
      const G = Math.round(134 + v * 44);
      const B = Math.round(114 + v * 36);
      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.beginPath();
      ctx.moveTo(x + 4 + rnd() * 5, y + 3 + rnd() * 4);
      ctx.lineTo(x + sw - 5 - rnd() * 5, y + 2 + rnd() * 5);
      ctx.lineTo(x + sw - 3, y + sh - 3 - rnd() * 4);
      ctx.lineTo(x + 3 + rnd() * 4, y + sh - 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(42,38,32,0.55)';
      ctx.lineWidth = 3;
      ctx.stroke();
      x += sw + 2;
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(0.45, 1.0);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.92, metalness: 0.02 });
}

/** Reconstituted Stone Ashlar Panels (Pavillon Suisse North Facade!) */
function createReconstitutedStonePbr(): THREE.MeshStandardMaterial {
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d4cec2';
  ctx.fillRect(0, 0, S, S);
  const cols = 6, rows = 8;
  const pw = S / cols, ph = S / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const shade = ((r * 7 + col * 13) % 5) * 4 - 8;
      ctx.fillStyle = `rgb(${212 + shade},${206 + shade},${194 + shade})`;
      ctx.fillRect(col * pw + 2, r * ph + 2, pw - 4, ph - 4);
      ctx.strokeStyle = 'rgba(92,88,80,0.42)';
      ctx.lineWidth = 2;
      ctx.strokeRect(col * pw + 1, r * ph + 1, pw - 2, ph - 2);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.80, metalness: 0.02 });
}

/** Translucent Nevada Glass-Brick Texture (Pavillon Suisse Vertical Stair Tower!) */
function createGlassBrickMat(): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#b4c6ce';
  ctx.fillRect(0, 0, S, S);
  const n = 8, sz = S / n;
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      ctx.fillStyle = 'rgba(235,248,255,0.55)';
      ctx.fillRect(col * sz + 4, r * sz + 4, sz - 8, sz - 8);
      ctx.strokeStyle = 'rgba(72,88,98,0.65)';
      ctx.lineWidth = 3;
      ctx.strokeRect(col * sz + 2, r * sz + 2, sz - 4, sz - 4);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 6);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({
    map,
    roughness: 0.18,
    metalness: 0.25,
    transparent: true,
    opacity: 0.82,
    envMapIntensity: 1.4,
  });
}

/** Abstract Polychrome Mural Texture inspired by Le Corbusier's Pavillon Suisse Salon Mural */
function createCorbuMuralMat(): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e5dccb';
  ctx.fillRect(0, 0, 1024, 512);
  // Warm Purist / Organic color fields (ochre, terracotta, ultramarine, deep charcoal lines)
  ctx.fillStyle = '#c47b47'; ctx.fillRect(60, 70, 290, 360);
  ctx.fillStyle = '#486882'; ctx.beginPath(); ctx.arc(540, 250, 170, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8b468'; ctx.fillRect(680, 110, 260, 290);
  ctx.fillStyle = '#a84e3d'; ctx.beginPath(); ctx.ellipse(360, 310, 140, 95, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1e1d1b'; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(90, 380); ctx.bezierCurveTo(280, 90, 520, 420, 780, 140); ctx.lineTo(940, 290);
  ctx.stroke();
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.78, metalness: 0.02 });
}

export class PavillonSuisseScene implements ArchvizSceneController {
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
  private loungeLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 24, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#27374b');
    this.scene.fog = new THREE.FogExp2('#c2d0dc', 0.0014);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.25, 680);
    this.camera.position.set(38, 16, 44);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 9.5, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 220;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.96,
      shadowMapSize: 2048,
      sunIntensity: 2.85,
      envIntensity: 0.72,
    });
    this.env.sunLight.position.set(62, 68, 56);
    this.env.sunLight.shadow.camera.left = -48;
    this.env.sunLight.shadow.camera.right = 48;
    this.env.sunLight.shadow.camera.top = 44;
    this.env.sunLight.shadow.camera.bottom = -38;
    this.env.sunLight.shadow.camera.far = 220;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of PAVILLON_SUISSE_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res Procedural PBR Materials (Board-Formed Béton Brut, Moellons Rubble Stone, Ashlar Panels, Dark Steel, Nevada Glass Brick!)
    const betonBrutMat = pbrArchConcrete({ base: '#9b978e', repeatX: 3, repeatY: 2, roughness: 0.86, tieHoles: true, seed: 1502 });
    const cleanConcreteMat = pbrArchConcrete({ base: '#bab6ae', repeatX: 5, repeatY: 2, roughness: 0.82, tieHoles: false, seed: 1503 });
    const moellonsMat = createRubbleMoellonsPbr();
    const northStoneMat = createReconstitutedStonePbr();
    const glassBrickMat = createGlassBrickMat();
    const muralMat = createCorbuMuralMat();
    const darkSteelMat = pbrMiesSteel({ color: '#26292e', repeatX: 2, repeatY: 2, roughness: 0.36, metalness: 0.78, seed: 1504 });
    const travertineMat = pbrRomanTravertine({ repeatX: 12, repeatY: 6, seed: 1505 });
    const asphaltMat = pbrChicagoAsphalt({ repeatX: 14, repeatY: 4, seed: 1506 });
    const lawnMat = pbrPrairieLawn({ repeatX: 18, repeatY: 18, seed: 1507 });
    const clearGlassMat = pbrClearPlateGlass();
    const southGlassMat = new THREE.MeshStandardMaterial({
      color: '#5a7486',
      roughness: 0.14,
      metalness: 0.38,
      transparent: true,
      opacity: 0.60,
      envMapIntensity: 1.5,
    });
    const whitePlasterMat = new THREE.MeshStandardMaterial({ color: '#ece7dc', roughness: 0.84, metalness: 0.02 });
    this.glowMat = new THREE.MeshStandardMaterial({
      color: '#fff4d8',
      emissive: new THREE.Color('#ffd892'),
      emissiveIntensity: 1.25,
      roughness: 0.3,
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
    // LAYER 1: SITE — CITÉ UNIVERSITAIRE DE PARIS PARK & BOULEVARD JOURDAN
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'pabellon-suizo');
    if (satBase) site.add(satBase);

    // Sweeping Cité Universitaire Campus Lawn
    addBox(site, 260, 0.32, 260, 0, -0.16, 0, lawnMat, false, true);
    // Boulevard Jourdan along North edge (Z = -42) + gravel campus promenade paths
    addBox(site, 260, 0.12, 16, 0, -0.02, -44, asphaltMat, false, true);
    addBox(site, 84, 0.10, 6.2, -4, 0.04, -22, cleanConcreteMat, false, true);
    addBox(site, 14, 0.10, 26, -6, 0.04, -14, cleanConcreteMat, false, true);
    addBox(site, 72, 0.10, 4.4, 0, 0.04, 18, cleanConcreteMat, false, true);

    // Neighboring Cité Universitaire pavilions in soft distance (Maison du Brésil / Collège Néerlandais)
    const campusNeighborMat = pbrArchConcrete({ base: '#c5bfb3', repeatX: 6, repeatY: 3, roughness: 0.85, tieHoles: false, seed: 1509 });
    addBox(site, 42, 16, 14, -76, 8, -14, campusNeighborMat, true, true);
    addBox(site, 46, 15, 16, 78, 7.5, -10, campusNeighborMat, true, true);

    // Mature Parisian park trees flanking the South lawn & Boulevard Jourdan (preserving South & North views!)
    for (const [tx, tz, th, sd] of [
      [-38, 12, 11.2, 1521], [-32, 26, 10.6, 1522], [36, 14, 11.4, 1523], [42, -8, 10.8, 1524],
      [-42, -26, 11.6, 1525], [-16, -33, 10.4, 1526], [14, -33, 10.8, 1527], [34, -32, 11.2, 1528],
    ] as [number, number, number, number][]) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: 6 SCULPTURAL BONE-SHAPED BÉTON BRUT PILOTIS & TRANSFER TABLE
    //   Slab dimensions: 49.0 × 9.2 m centered at (0, 0) · Clear soffit height = 4.65 m!
    // =========================================================================
    const pilGrp = this.layerGroups.pilotis;
    const SLAB_W = 49.0;
    const SLAB_D = 9.2;
    const PIL_H = 4.55;
    const TABLE_H = 0.85;
    const DECK_Y = PIL_H + TABLE_H; // 5.40 m (bottom of 4-story dormitory block!)

    // Paved travertine & concrete apron beneath the elevated slab
    addBox(pilGrp, SLAB_W + 4.0, 0.16, SLAB_D + 5.0, 0, 0.08, 0, travertineMat, false, true);

    // Build authentic Le Corbusier "dog-bone" flared organic béton brut pilotis (3 pairs along X = -14.5, 0, +14.5)!
    const makeBoneShape = () => {
      const s = new THREE.Shape();
      s.moveTo(-0.52, -0.75);
      s.quadraticCurveTo(0, -0.92, 0.52, -0.75);
      s.quadraticCurveTo(0.32, 0, 0.52, 0.75);
      s.quadraticCurveTo(0, 0.92, -0.52, 0.75);
      s.quadraticCurveTo(-0.32, 0, -0.52, -0.75);
      return s;
    };
    const pilGeo = new THREE.ExtrudeGeometry(makeBoneShape(), {
      depth: PIL_H,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.12,
    });
    pilGeo.rotateX(-Math.PI / 2);

    for (const px of [-14.5, 0.0, 14.5]) {
      for (const pz of [-2.25, 2.25]) {
        const pil = new THREE.Mesh(pilGeo, betonBrutMat);
        pil.position.set(px, 0.14, pz);
        pil.castShadow = true;
        pil.receiveShadow = true;
        pilGrp.add(pil);
        // Sculpted flared haunch capital widening gracefully into the concrete transfer beam!
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.65, 2.15), betonBrutMat);
        cap.position.set(px, PIL_H - 0.18, pz);
        cap.castShadow = true;
        cap.receiveShadow = true;
        pilGrp.add(cap);
      }
      // Transverse deep concrete rib linking each pair of pilotis across the 9.2 m slab!
      addBox(pilGrp, 1.15, 0.75, SLAB_D - 0.4, px, PIL_H + 0.10, 0, betonBrutMat, true, true);
    }

    // Thick monumental cantilevered Béton Brut Concrete Transfer Table (49.0 × 9.2 × 0.85 m)
    addBox(pilGrp, SLAB_W, TABLE_H, SLAB_D, 0, PIL_H + TABLE_H / 2, 0, betonBrutMat, true, true);

    // =========================================================================
    // LAYER 3: CURVED GROUND-FLOOR RUBBLE-STONE PAVILION ("MUR EN MOELLONS")
    //   Sweeping organic curve on North-West flank (X ∈ [-24.5, +1.5], Z ∈ [-15.2, -4.4])!
    // =========================================================================
    const stoneGrp = this.layerGroups.stonePavilion;
    const PAV_H = 4.25;
    // Build authentic curved footprint shape for floor, roof, and exterior rubble-stone curve!
    const curvePts: THREE.Vector2[] = [
      new THREE.Vector2(-24.2, -4.4),
      new THREE.Vector2(-24.6, -9.8),
      new THREE.Vector2(-21.8, -13.6),
      new THREE.Vector2(-15.5, -15.0),
      new THREE.Vector2(-7.8, -13.8),
      new THREE.Vector2(-2.2, -10.8),
      new THREE.Vector2(1.2, -9.2),
      new THREE.Vector2(1.2, -4.4),
    ];
    const pavShape = new THREE.Shape(curvePts);
    const pavFloorGeo = new THREE.ExtrudeGeometry(pavShape, { depth: 0.24, bevelEnabled: false });
    pavFloorGeo.rotateX(Math.PI / 2);
    const pavFloor = new THREE.Mesh(pavFloorGeo, travertineMat);
    pavFloor.position.y = 0.24;
    pavFloor.receiveShadow = true;
    stoneGrp.add(pavFloor);

    // Flat overhanging raw-concrete roof deck capping the curved stone pavilion
    const pavRoofGeo = new THREE.ExtrudeGeometry(pavShape, { depth: 0.36, bevelEnabled: false });
    pavRoofGeo.rotateX(Math.PI / 2);
    const pavRoof = new THREE.Mesh(pavRoofGeo, cleanConcreteMat);
    pavRoof.position.y = 0.24 + PAV_H + 0.36;
    pavRoof.castShadow = true;
    pavRoof.receiveShadow = true;
    stoneGrp.add(pavRoof);

    // Build curved rubble-stone ("moellons") exterior wall segments smoothly following the northern perimeter!
    const smoothCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-24.1, 0, -4.6),
      new THREE.Vector3(-24.4, 0, -9.8),
      new THREE.Vector3(-21.5, 0, -13.5),
      new THREE.Vector3(-15.2, 0, -14.8),
      new THREE.Vector3(-7.6, 0, -13.5),
      new THREE.Vector3(-2.4, 0, -10.6),
    ]);
    const segs = 28;
    const pts = smoothCurve.getPoints(segs);
    for (let i = 0; i < segs; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const len = p0.distanceTo(p1);
      const mid = p0.clone().add(p1).multiplyScalar(0.5);
      const ang = Math.atan2(p1.z - p0.z, p1.x - p0.x);
      // Leave crisp tall panoramic horizontal lounge window slot along mid-curve segments (i ∈ [18..24])!
      if (i >= 19 && i <= 24) {
        // Low stone parapet + glass + top stone lintel for entry & salon daylight!
        const lowM = new THREE.Mesh(new THREE.BoxGeometry(len + 0.08, 1.05, 0.54), moellonsMat);
        lowM.position.set(mid.x, 0.24 + 0.525, mid.z);
        lowM.rotation.y = -ang;
        lowM.castShadow = true; lowM.receiveShadow = true;
        stoneGrp.add(lowM);
        const topM = new THREE.Mesh(new THREE.BoxGeometry(len + 0.08, 0.72, 0.54), moellonsMat);
        topM.position.set(mid.x, 0.24 + PAV_H - 0.36, mid.z);
        topM.rotation.y = -ang;
        stoneGrp.add(topM);
        const gl = new THREE.Mesh(new THREE.BoxGeometry(len + 0.02, PAV_H - 1.77, 0.08), clearGlassMat);
        gl.position.set(mid.x, 0.24 + 1.05 + (PAV_H - 1.77) / 2, mid.z);
        gl.rotation.y = -ang;
        stoneGrp.add(gl);
      } else {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(len + 0.10, PAV_H, 0.56), moellonsMat);
        wall.position.set(mid.x, 0.24 + PAV_H / 2, mid.z);
        wall.rotation.y = -ang;
        wall.castShadow = true; wall.receiveShadow = true;
        stoneGrp.add(wall);
      }
    }
    // South-facing glazed entrance hall wall under the slab connecting lounge cleanly to the pilotis porch!
    addBox(stoneGrp, 24.4, PAV_H, 0.10, -11.8, 0.24 + PAV_H / 2, -4.55, clearGlassMat, false, false);
    for (let mx = -23.5; mx <= 0.5; mx += 3.0) {
      addBox(stoneGrp, 0.10, PAV_H, 0.16, mx, 0.24 + PAV_H / 2, -4.55, darkSteelMat);
    }

    // =========================================================================
    // LAYER 4: PROJECTING CYLINDRICAL STAIR TOWER & NEVADA GLASS-BRICK STRIPS
    // =========================================================================
    const stairGrp = this.layerGroups.stairTower;
    const STAIR_X = 4.6;
    const STAIR_Z = -7.6;
    const STAIR_H = 19.8;
    // Connecting concrete bridge neck + semi-cylindrical vertical drum rising above the dormitory roofline!
    addBox(stairGrp, 6.2, STAIR_H, 4.6, STAIR_X, STAIR_H / 2, -5.8, cleanConcreteMat, true, true);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.15, STAIR_H, 28), cleanConcreteMat);
    drum.position.set(STAIR_X, STAIR_H / 2, STAIR_Z);
    drum.castShadow = true;
    drum.receiveShadow = true;
    stairGrp.add(drum);
    // Tall iconic translucent Nevada glass-brick vertical light panels illuminating every landing!
    const gbArc = new THREE.Mesh(new THREE.CylinderGeometry(3.22, 3.22, STAIR_H - 2.2, 18, 1, true, Math.PI * 0.72, Math.PI * 0.56), glassBrickMat);
    gbArc.position.set(STAIR_X, STAIR_H / 2 + 0.4, STAIR_Z);
    stairGrp.add(gbArc);
    addBox(stairGrp, 0.16, STAIR_H - 2.4, 2.2, STAIR_X + 3.16, STAIR_H / 2 + 0.4, -6.0, glassBrickMat, false, false);
    addBox(stairGrp, 0.16, STAIR_H - 2.4, 2.2, STAIR_X - 3.16, STAIR_H / 2 + 0.4, -6.0, glassBrickMat, false, false);

    // =========================================================================
    // LAYER 5: 4-STORY STEEL FRAME (49 × 9.2 m) & NORTH STONE PANEL FACADE
    // =========================================================================
    const structGrp = this.layerGroups.structure;
    const FL_H = 3.08;
    const FLOORS = 4;
    const SLAB_H = FLOORS * FL_H; // 12.32 m (Top = 5.40 + 12.32 = 17.72 m)
    const TOP_Y = DECK_Y + SLAB_H;

    // 4 interior structural concrete/steel floor slabs & crisp white roof coping
    for (let f = 1; f <= FLOORS; f++) {
      addBox(structGrp, SLAB_W - 0.15, 0.28, SLAB_D - 0.20, 0, DECK_Y + f * FL_H, 0, cleanConcreteMat, true, true);
    }
    // East & West solid reconstituted-stone gable end walls
    addBox(structGrp, 0.46, SLAB_H + 0.4, SLAB_D, -SLAB_W / 2 + 0.23, DECK_Y + SLAB_H / 2, 0, northStoneMat, true, true);
    addBox(structGrp, 0.46, SLAB_H + 0.4, SLAB_D, SLAB_W / 2 - 0.23, DECK_Y + SLAB_H / 2, 0, northStoneMat, true, true);
    // North Reconstituted-Stone Ashlar Wall punctuated by crisp Le Corbusier horizontal strip windows!
    const northZ = -SLAB_D / 2 + 0.22;
    for (let f = 0; f < FLOORS; f++) {
      const fy = DECK_Y + f * FL_H;
      // Spandrel stone band below & above the narrow North corridor strip windows
      addBox(structGrp, SLAB_W, 1.45, 0.42, 0, fy + 0.725, northZ, northStoneMat, true, true);
      addBox(structGrp, SLAB_W, 0.68, 0.42, 0, fy + FL_H - 0.34, northZ, northStoneMat, true, true);
      // Solid piers dividing the North corridor ribbon glazing cleanly
      for (const px of [-24.0, -14.5, -5.0, 4.5, 14.5, 24.0]) {
        addBox(structGrp, 1.8, 0.96, 0.44, px, fy + 1.93, northZ, northStoneMat, true, true);
      }
      // Crisp dark-framed horizontal corridor glass strip on North face
      addBox(structGrp, SLAB_W - 1.2, 0.95, 0.10, 0, fy + 1.93, northZ + 0.04, southGlassMat, false, false);
    }

    // =========================================================================
    // LAYER 6: SOUTH CONTINUOUS GLASS CURTAIN WALL ("PAN DE VERRE", 45 ROOMS!)
    // =========================================================================
    const cwGrp = this.layerGroups.curtainWall;
    const southZ = SLAB_D / 2 - 0.08;
    // Continuous 4-story reflective curtain wall glass plane
    addBox(cwGrp, SLAB_W - 0.6, SLAB_H - 0.1, 0.10, 0, DECK_Y + SLAB_H / 2, southZ, southGlassMat, false, false);
    // Crisp dark steel mullions framing 15 room modules × 3 subdivisions = 45 vertical panes!
    const roomBays = 15;
    const bayW = (SLAB_W - 0.9) / roomBays;
    for (let i = 0; i <= roomBays; i++) {
      const mx = -(SLAB_W - 0.9) / 2 + i * bayW;
      addBox(cwGrp, 0.14, SLAB_H + 0.15, 0.22, mx, DECK_Y + SLAB_H / 2, southZ + 0.06, darkSteelMat, true, true);
      if (i < roomBays) {
        addBox(cwGrp, 0.07, SLAB_H, 0.14, mx + bayW * 0.5, DECK_Y + SLAB_H / 2, southZ + 0.04, darkSteelMat);
      }
    }
    // Horizontal dark-steel transom rails & floor spandrel fascias across the 49 m South facade
    for (let f = 0; f <= FLOORS; f++) {
      const fy = DECK_Y + f * FL_H;
      addBox(cwGrp, SLAB_W - 0.2, 0.34, 0.24, 0, fy, southZ + 0.06, darkSteelMat, true, true);
      if (f < FLOORS) {
        addBox(cwGrp, SLAB_W - 0.6, 0.08, 0.14, 0, fy + 1.05, southZ + 0.05, darkSteelMat);
        addBox(cwGrp, SLAB_W - 0.6, 0.08, 0.14, 0, fy + 2.35, southZ + 0.05, darkSteelMat);
      }
    }

    // =========================================================================
    // LAYER 7: INTERIOR — CURVED MURAL SALON, STUDENT ROOMS & ROOFTOP SOLARIUM
    // =========================================================================
    const intGrp = this.layerGroups.interior;
    // Curved Le Corbusier Polychrome Mural hugging the concave North-West interior salon wall!
    const muralArc = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 4.6, 3.55, 28, 1, true, Math.PI * 0.92, Math.PI * 0.62),
      muralMat,
    );
    muralArc.material.side = THREE.DoubleSide;
    muralArc.position.set(-14.6, 0.24 + 1.88, -9.2);
    intGrp.add(muralArc);

    // Minimalist LC-inspired modernist lounge seating & travertine coffee table before the mural
    const leatherMat = new THREE.MeshStandardMaterial({ color: '#2b221c', roughness: 0.48, metalness: 0.08 });
    addBox(intGrp, 2.6, 0.10, 1.2, -14.2, 0.68, -9.4, travertineMat, true, true);
    addBox(intGrp, 2.4, 0.42, 0.85, -14.2, 0.50, -7.6, leatherMat, true, true);
    addBox(intGrp, 2.4, 0.48, 0.18, -14.2, 0.82, -7.25, leatherMat, true, true);

    // Lounge luminous ceiling strips, modern tubular seating & warm gallery point light
    addBox(intGrp, 14.0, 0.10, 4.2, -13.0, 0.24 + PAV_H - 0.12, -9.2, this.glowMat, false, false);
    const loungePl = new THREE.PointLight('#ffe5b4', 10.0, 22, 1.7);
    loungePl.position.set(-12.5, 3.4, -8.8);
    intGrp.add(loungePl);
    this.loungeLights.push(loungePl);

    // Student dormitory room partitions & polychrome interior roller blinds behind South pan de verre!
    const blindColors = ['#e8e0cf', '#c97e56', '#7490a3', '#d8ba78'];
    for (let f = 0; f < FLOORS; f++) {
      const fy = DECK_Y + f * FL_H;
      for (let i = 1; i < roomBays; i++) {
        const px = -(SLAB_W - 0.9) / 2 + i * bayW;
        addBox(intGrp, 0.14, FL_H - 0.3, SLAB_D - 2.6, px, fy + FL_H / 2, 0.6, whitePlasterMat, false, true);
      }
      // Subtle varied interior blinds giving architectural life to the 45 south student cells
      for (let i = 0; i < roomBays; i++) {
        if ((i + f * 3) % 2 === 0) continue;
        const bx = -(SLAB_W - 0.9) / 2 + (i + 0.5) * bayW;
        const bMat = new THREE.MeshStandardMaterial({ color: blindColors[(i + f) % blindColors.length], roughness: 0.85 });
        addBox(intGrp, bayW - 0.35, 1.1 + ((i * 7 + f) % 3) * 0.45, 0.06, bx, fy + FL_H - 0.85, southZ - 0.28, bMat, false, false);
      }
    }

    // Recessed Rooftop Solarium Penthouse & Sculptural Concrete Windbreak Wall (Le Corbusier 5th Point!)
    addBox(intGrp, 18.0, 2.85, 5.4, -8.0, TOP_Y + 1.45, -1.2, whitePlasterMat, true, true);
    addBox(intGrp, 18.8, 0.28, 6.4, -8.0, TOP_Y + 2.98, -1.0, cleanConcreteMat, true, true);
    addBox(intGrp, 17.6, 2.35, 0.10, -8.0, TOP_Y + 1.40, 1.55, clearGlassMat, false, false);
    // Low crisp parapet wrapping the rooftop garden terrace
    addBox(intGrp, SLAB_W, 1.05, 0.26, 0, TOP_Y + 0.52, SLAB_D / 2 - 0.13, cleanConcreteMat, true, true);
    addBox(intGrp, SLAB_W, 1.05, 0.26, 0, TOP_Y + 0.52, -SLAB_D / 2 + 0.13, cleanConcreteMat, true, true);

    // Separate Site from Pavillon Suisse so SectionBox tightly frames ONLY Le Corbusier's building!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'pavillon-suisse-building';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing beside the monumental béton brut pilotis (1.75 m)
    this.scaleFigure = createHumanScaleFigure(6.2, 0.16, 4.8);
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
    this.layerGroups.pilotis.position.set(0, 0, 0);
    this.layerGroups.stonePavilion.position.set(-v * 6.0, 0, -v * 8.0);
    this.layerGroups.stairTower.position.set(v * 4.0, v * 3.0, -v * 8.0);
    this.layerGroups.structure.position.set(0, v * 5.0, 0);
    this.layerGroups.curtainWall.position.set(0, v * 5.0, v * 10.0);
    this.layerGroups.interior.position.set(0, v * 10.0, 0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(18, 1.85, 8.5);
      this.controls.target.set(-4, 2.8, -1.5);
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
      target: new THREE.Vector3(...(target ?? [0, 9.5, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowMat.emissiveIntensity = 1.2 + dusk * 2.2;
    for (const pl of this.loungeLights) pl.intensity = 10.0 + dusk * 18.0;
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(38, 16, 44),
      target: new THREE.Vector3(0, 9.5, 0),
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
          .addScaledVector(dir, fwd * 6.0 * dt)
          .addScaledVector(right, strafe * 6.0 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 1.85;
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

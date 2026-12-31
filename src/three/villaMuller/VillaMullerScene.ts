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
 * Villa Müller (Prague, Střešovice, 1928–1930)
 * Architects: Adolf Loos & Karel Lhota · Site: Nad Hradním vodojemem 14, Prague (50.0925° N, 14.3785° E)
 *
 * Ultimate Built Manifesto of Adolf Loos’s "Raumplan" (Three-Dimensional Spatial Plan):
 * - Austere, "dumb" white-rendered reinforced-concrete hillside cube (15.6 × 14.4 × 12.6 m) punctuated
 *   by asymmetric functional windows in authentic ochre-yellow wooden frames, a recessed travertine
 *   street entrance niche and the projecting cubic bay of the Lady’s Boudoir.
 * - True Interlocking Multi-Level Raumplan Interior (abolishing uniform stacked floor plates):
 *   * Entry & Cloakroom (+0.0 m, compressed low cobalt-blue glazed tile hall)
 *   * Grand Cipollino Marble Living Hall (+2.6 m, soaring 4.6 m double-height volume with monolithic
 *     green-veined Greek Cipollino marble walls & columns)
 *   * Raised Mahogany Dining Gallery (+3.8 m, perched 1.2 m above & overlooking the Living Hall across
 *     a marble balustrade, paneled in glossy Honduran mahogany with coffered wood ceiling)
 *   * Lemonwood Lady’s Boudoir (+5.2 m, intimate honey-gold citronnier room with interior viewing
 *     aperture—"Durchblick"—peering down into the main living hall)
 * - Stepped Rooftop Garden Terrace (+12.6 m) enclosed by Loos’s white picture-frame wall with a crisp
 *   square aperture framing the panoramic silhouette of Prague Castle & St. Vitus Cathedral.
 */

export const VILLA_MULLER_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Ladera de Střešovice (Praga), jardín y horizonte de Hradčany', en: '01 · Střešovice hillside (Prague), terraced garden & Castle horizon' },
  { key: 'plinth', es: '02 · Basamento en pendiente y acceso retranqueado en travertino', en: '02 · Hillside plinth & recessed travertine street entrance' },
  { key: 'cubeShell', es: '03 · Cubo blanco silencioso (15,6×14,4 m) y ventanas amarillas', en: '03 · Silent white cubic shell (15.6×14.4 m) & ochre-yellow frames' },
  { key: 'cipollinoHall', es: '04 · Raumplan · Salón en mármol Cipollino verde (+2,6 m · H 4,6 m)', en: '04 · Raumplan · Grand Cipollino Marble Living Hall (+2.6 m · H 4.6 m)' },
  { key: 'mahoganyDining', es: '05 · Raumplan · Comedor elevado de caoba (+3,8 m · Durchblick)', en: '05 · Raumplan · Raised Mahogany Dining Gallery (+3.8 m · Durchblick)' },
  { key: 'boudoir', es: '06 · Raumplan · Boudoir en madera de limonero (+5,2 m) y escaleras', en: '06 · Raumplan · Lemonwood Lady’s Boudoir (+5.2 m) & split stairs' },
  { key: 'roofTerrace', es: '07 · Terraza-jardín de cubierta y muro-ventana hacia Praga', en: '07 · Stepped rooftop terrace & picture-frame wall overlooking Prague' },
];

export const VILLA_MULLER_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'street-cube',
    labelEs: 'Cubo blanco silencioso y mirador de la calle (3/4)',
    labelEn: 'Silent white street cube & projecting bay window (3/4)',
    pos: [20.5, 11.0, 23.5],
    lookAt: [0, 6.2, 0],
    detailEs: 'Obra cumbre de Adolf Loos y Karel Lhota: exterior puramente cúbico, blanco y mudo con ventanas asimétricas en madera amarillo ocre dictadas estrictamente por los desniveles del Raumplan interior.',
    detailEn: 'Pinnacle of Adolf Loos & Karel Lhota: a stark, mute white cube with asymmetric ochre-yellow framed windows placed strictly according to the interlocking Raumplan levels within.',
  },
  {
    id: 'cipollino-hall',
    labelEs: 'Raumplan: Salón principal en mármol Cipollino verde (1,70 m)',
    labelEn: 'Raumplan: Grand Living Hall in green Cipollino marble (1.70 m)',
    pos: [-5.4, 4.4, -4.6],
    lookAt: [1.5, 5.2, 1.8],
    detailEs: 'Corazón de doble altura (4,6 m) revestido íntegramente con placas y columnas monolíticas de mármol Cipollino griego verde-blanco, abierto visualmente hacia el comedor elevado en caoba.',
    detailEn: 'Soaring 4.6 m double-height heart clad in sweeping green-and-white veined Greek Cipollino marble walls and monolith piers, looking straight up into the raised mahogany dining gallery.',
  },
  {
    id: 'mahogany-dining',
    labelEs: 'Comedor elevado de caoba (+3,8 m) y mirada cruzada (Durchblick)',
    labelEn: 'Raised Mahogany Dining Gallery (+3.8 m) & Durchblick sightline',
    pos: [5.2, 5.6, 4.4],
    lookAt: [-2.8, 4.6, -1.8],
    detailEs: 'Elevado 1,2 m sobre el salón y enmarcado por un artesonado de caoba oscura, el comedor ejemplifica el «Durchblick»: conexión visual diagonal entre estancias a distinta cota sin tabiques cerrados.',
    detailEn: 'Perched 1.2 m above the living room inside glossy dark Honduran mahogany paneling and coffered wood beams, exemplifying Loos’s diagonal “Durchblick” across interlocking room elevations.',
  },
  {
    id: 'lemonwood-boudoir',
    labelEs: 'Boudoir de la señora en madera de limonero (+5,2 m)',
    labelEn: 'Lady’s Boudoir in honey lemonwood (+5.2 m) overlooking the hall',
    pos: [-5.2, 6.9, 4.6],
    lookAt: [-0.8, 6.2, -1.6],
    detailEs: 'Estancia íntima revestida en cálida madera de limonero (citronnier) ubicada sobre un desnivel privado con una ventana interior que domina teatralmente todo el salón de mármol inferior.',
    detailEn: 'Intimate elevated sanctuary lined in honey-gold lemonwood paneling with an interior framed balcony aperture looking straight down across the green Cipollino living hall.',
  },
  {
    id: 'roof-terrace',
    labelEs: 'Terraza de cubierta: muro-cuadro abierto hacia el Castillo de Praga',
    labelEn: 'Rooftop terrace: white picture-frame wall framing Prague Castle',
    pos: [4.2, 14.3, 4.8],
    lookAt: [-2.0, 14.2, -6.5],
    detailEs: 'Habitación al aire libre diseñada por Loos en lo alto del cubo: una pantalla blanca de estuco recorta un cuadro geométrico exacto sobre el horizonte de Praga y la catedral de San Vito.',
    detailEn: 'Outdoor rooftop room crowning the cube: a freestanding white stucco screen cuts an exact geometric picture frame overlooking Prague and St. Vitus Cathedral.',
  },
  {
    id: 'garden-north',
    labelEs: 'Alzado norte al jardín en pendiente (4 niveles visibles)',
    labelEn: 'North garden hillside facade revealing 4 split-level storeys',
    pos: [-20.0, 9.0, -23.0],
    lookAt: [0, 6.4, 0],
    detailEs: 'Aprovechando el fuerte desnivel de Střešovice, la fachada hacia el jardín despliega la altura total del cubo blanco con amplios ventanales del salón y terrazas escalonadas.',
    detailEn: 'Stepping down the Střešovice hillside, the garden elevation reveals the full vertical poise of the white cube with grand living-hall glazing and cantilevered terraces.',
  },
  {
    id: 'raumplan-axon',
    labelEs: 'Vista axonométrica: activa «Caja» o «Despiece» para leer el Raumplan',
    labelEn: 'Axonometric view: toggle Section Box or Exploded View for Raumplan',
    pos: [24, 24, -22],
    lookAt: [0, 6.5, 0],
    detailEs: 'Usa el despiece o la caja de sección libre para abrir el cubo silencioso y estudiar cómo encajan tridimensionalmente las cuatro cotas del Raumplan (vestíbulo, salón, comedor y boudoir).',
    detailEn: 'Use Exploded View or Section Box to slice open the austere white exterior and study how the four interlocking Raumplan volumes pack together in three dimensions.',
  },
];

/** 1024px Authentic Greek Green Cipollino Marble PBR (Villa Müller Grand Living Hall!) */
function createCipollinoMarblePbr(): THREE.MeshStandardMaterial {
  let a = 1801 >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  // Cream-sage base with undulating horizontal/diagonal emerald-green & silver-grey Cipollino strata!
  ctx.fillStyle = '#d3dbd0';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 65; i++) {
    const y0 = rnd() * S;
    const isDark = rnd() > 0.35;
    ctx.strokeStyle = isDark ? 'rgba(54,94,68,0.34)' : 'rgba(240,245,238,0.42)';
    ctx.lineWidth = 4 + rnd() * 18;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= S; x += 64) {
      const wave = Math.sin(x * 0.011 + i * 0.7) * (16 + rnd() * 24) + Math.cos(x * 0.025 - i) * 8;
      ctx.lineTo(x, y0 + wave);
    }
    ctx.stroke();
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1.5);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.14, metalness: 0.08, envMapIntensity: 1.4 });
}

/** Exotic Wood Paneling PBR (Honduran Mahogany or Honey Lemonwood Citronnier!) */
function createLoosWoodPbr(baseHex: string, grainHex: string, roughness = 0.28): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = grainHex;
    ctx.globalAlpha = 0.12 + (i % 4) * 0.04;
    ctx.fillRect(0, (i / 180) * S, S, 1.8);
  }
  ctx.globalAlpha = 1;
  // Crisp architectural paneling vertical joints
  ctx.strokeStyle = 'rgba(20,10,6,0.38)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= S; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke();
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1.5);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness, metalness: 0.08 });
}

export class VillaMullerScene implements ArchvizSceneController {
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
    this.scene.background = new THREE.Color('#27374b');
    this.scene.fog = new THREE.FogExp2('#c6d2dc', 0.0016);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.2, 540);
    this.camera.position.set(20.5, 11.0, 23.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 6.2, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 150;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.96,
      shadowMapSize: 2048,
      sunIntensity: 2.85,
      envIntensity: 0.72,
    });
    this.env.sunLight.position.set(38, 46, 36);
    this.env.sunLight.shadow.camera.left = -28;
    this.env.sunLight.shadow.camera.right = 28;
    this.env.sunLight.shadow.camera.top = 28;
    this.env.sunLight.shadow.camera.bottom = -28;
    this.env.sunLight.shadow.camera.far = 160;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of VILLA_MULLER_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // Authentic Villa Müller Materials (Creamy Prague Render, Ochre-Yellow Window Frames, Green Cipollino Marble, Honduran Mahogany, Honey Lemonwood!)
    const whiteStuccoMat = pbrArchConcrete({ base: '#f0ece3', repeatX: 4, repeatY: 3, roughness: 0.85, tieHoles: false, seed: 1802 });
    const ochreFrameMat = new THREE.MeshStandardMaterial({ color: '#c89b3b', roughness: 0.48, metalness: 0.08 });
    const travertineMat = pbrRomanTravertine({ repeatX: 8, repeatY: 8, seed: 1803 });
    const cipollinoMat = createCipollinoMarblePbr();
    const mahoganyMat = createLoosWoodPbr('#592218', '#33100a', 0.28);
    const lemonwoodMat = createLoosWoodPbr('#d8a852', '#a87628', 0.34);
    const oakFloorMat = createLoosWoodPbr('#9c7448', '#6e4e2a', 0.46);
    const cobaltTileMat = new THREE.MeshStandardMaterial({ color: '#244672', roughness: 0.22, metalness: 0.14 });
    const brassMat = pbrMiesSteel({ color: '#cca452', repeatX: 1, repeatY: 1, roughness: 0.24, metalness: 0.88, seed: 1804 });
    const asphaltMat = pbrChicagoAsphalt({ repeatX: 12, repeatY: 4, seed: 1805 });
    const lawnMat = pbrPrairieLawn({ repeatX: 16, repeatY: 16, seed: 1806 });
    const clearGlassMat = pbrClearPlateGlass();
    const darkWinGlassMat = new THREE.MeshStandardMaterial({
      color: '#2e3f4e',
      roughness: 0.14,
      metalness: 0.48,
      transparent: true,
      opacity: 0.82,
      envMapIntensity: 1.5,
    });
    const creamPlasterMat = new THREE.MeshStandardMaterial({ color: '#eeeae0', roughness: 0.86 });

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
    // LAYER 1: SITE — STŘEŠOVICE HILLSIDE (PRAGUE) & DISTANT HRADČANY SILHOUETTE
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'casa-muller');
    if (satBase) site.add(satBase);

    // Lower North Garden Datum (y = 0) & Upper South Street Plateau (y = +2.6 m, Z > +8.0!)
    addBox(site, 210, 0.35, 130, 0, -0.18, -56, lawnMat, false, true);
    addBox(site, 210, 2.8, 90, 0, 1.2, 54, lawnMat, false, true);
    // Retaining stone wall along the Střešovice slope transition flanking the villa
    addBox(site, 90, 2.8, 1.2, -54, 1.2, 8.6, travertineMat, true, true);
    addBox(site, 90, 2.8, 1.2, 54, 1.2, 8.6, travertineMat, true, true);
    // Upper street Nad Hradním vodojemem along South (+Z)
    addBox(site, 210, 0.14, 10.0, 0, 2.62, 17.5, asphaltMat, false, true);
    addBox(site, 4.4, 0.16, 6.2, 0, 2.64, 10.5, travertineMat, false, true);

    // Prague residential garden trees framing the Střešovice hillside
    for (const [tx, tz, th, sd] of [
      [-18, -10, 11.4, 1821], [-22, 2, 12.2, 1822], [-14, -22, 11.8, 1823],
      [18, -12, 12.0, 1824], [22, 4, 11.2, 1825], [14, -24, 11.6, 1826],
      [-24, 24, 11.8, 1827], [24, 26, 11.5, 1828],
    ] as [number, number, number, number][]) {
      const tree = createCaldwellHoneyLocust(tx, tz, th, sd);
      if (tz > 9) tree.position.y = 2.6;
      site.add(tree);
    }

    // =========================================================================
    // LAYER 2: PLINTH — HILLSIDE BASE & RECESSED TRAVERTINE STREET ENTRANCE
    // =========================================================================
    const plinth = this.layerGroups.plinth;
    const W = 15.6; // X ∈ [-7.8, +7.8]
    const D = 14.4; // Z ∈ [-7.2, +7.2]
    const H = 12.6; // Total height from lower garden y=0 to roof terrace y=12.6!
    const WT = 0.42;

    // Lower service plinth & travertine garden terrace on the North slope (y = 0)
    addBox(plinth, W + 0.4, 0.36, D + 0.4, 0, 0.18, 0, travertineMat, true, true);
    addBox(plinth, 11.0, 0.24, 5.0, 0, 0.12, -D / 2 - 2.4, travertineMat, true, true);
    // Recessed Travertine-Lined Street Entrance Niche on South (+Z, y ∈ [2.6, 5.4]) + Cobalt-Blue Vestibule!
    addBox(plinth, 4.4, 0.26, 2.8, 0, 2.72, D / 2 - 1.1, travertineMat, true, true);
    addBox(plinth, 4.2, 2.65, 2.6, 0, 4.15, D / 2 - 2.5, cobaltTileMat, true, true); // Compressed low entry hall!

    // =========================================================================
    // LAYER 3: "SILENT" STARK WHITE CUBIC EXTERIOR & OCHRE-YELLOW WINDOWS
    // =========================================================================
    const shell = this.layerGroups.cubeShell;
    const addYellowWindow = (
      x: number, y: number, z: number,
      ww: number, wh: number,
      axis: 'Z' | 'X',
      paneCols = 2,
    ) => {
      const th = WT + 0.08;
      if (axis === 'Z') {
        addBox(shell, ww, wh, 0.08, x, y, z, darkWinGlassMat, false, false);
        addBox(shell, ww + 0.12, 0.10, th, x, y - wh / 2, z, ochreFrameMat);
        addBox(shell, ww + 0.12, 0.10, th, x, y + wh / 2, z, ochreFrameMat);
        for (let i = 0; i <= paneCols; i++) {
          addBox(shell, 0.09, wh, th, x - ww / 2 + (i * ww) / paneCols, y, z, ochreFrameMat);
        }
      } else {
        addBox(shell, 0.08, wh, ww, x, y, z, darkWinGlassMat, false, false);
        addBox(shell, th, 0.10, ww + 0.12, x, y - wh / 2, z, ochreFrameMat);
        addBox(shell, th, 0.10, ww + 0.12, x, y + wh / 2, z, ochreFrameMat);
        for (let i = 0; i <= paneCols; i++) {
          addBox(shell, th, wh, 0.09, x, y, z - ww / 2 + (i * ww) / paneCols, ochreFrameMat);
        }
      }
    };

    // South Street Facade (+Z) — Iconic recessed entry, projecting Boudoir Bay Window & asymmetric yellow frames!
    const SZ = D / 2 - WT / 2;
    addBox(shell, 5.8, H, WT, -4.9, H / 2, SZ, whiteStuccoMat, true, true);
    addBox(shell, 5.8, H, WT, 4.9, H / 2, SZ, whiteStuccoMat, true, true);
    addBox(shell, 4.2, 2.7, WT, 0, 1.35, SZ, whiteStuccoMat, true, true);
    addBox(shell, 4.2, H - 5.4, WT, 0, 5.4 + (H - 5.4) / 2, SZ, whiteStuccoMat, true, true);
    // Iconic Projecting Cubic Bay Window of the Lady's Boudoir on the South street facade!
    addBox(shell, 3.6, 2.5, 1.15, -3.4, 7.6, SZ + 0.65, whiteStuccoMat, true, true);
    addYellowWindow(-3.4, 7.6, SZ + 1.12, 2.6, 1.45, 'Z', 3);
    addYellowWindow(4.6, 7.2, SZ, 2.4, 1.55, 'Z', 2);
    addYellowWindow(-4.8, 10.6, SZ, 1.8, 1.35, 'Z', 2);
    addYellowWindow(0.4, 10.6, SZ, 2.2, 1.35, 'Z', 2);
    addYellowWindow(4.8, 10.6, SZ, 1.8, 1.35, 'Z', 2);

    // North Garden Facade (-Z) — Grand double-height Cipollino Hall panoramic window & upper terrace windows!
    const NZ = -D / 2 + WT / 2;
    addBox(shell, 3.6, H, WT, -6.0, H / 2, NZ, whiteStuccoMat, true, true);
    addBox(shell, 4.4, H, WT, 5.6, H / 2, NZ, whiteStuccoMat, true, true);
    addBox(shell, 7.6, 3.0, WT, -0.4, 1.5, NZ, whiteStuccoMat, true, true);
    addBox(shell, 7.6, H - 6.8, WT, -0.4, 6.8 + (H - 6.8) / 2, NZ, whiteStuccoMat, true, true);
    // Huge panoramic triple-bay ochre-framed window flooding the Cipollino Marble Living Hall!
    addBox(shell, 7.6, 3.8, 0.08, -0.4, 4.9, NZ, clearGlassMat, false, false);
    addBox(shell, 7.7, 0.12, WT + 0.08, -0.4, 3.0, NZ, ochreFrameMat);
    addBox(shell, 7.7, 0.12, WT + 0.08, -0.4, 6.8, NZ, ochreFrameMat);
    for (const mx of [-4.2, -1.65, 0.85, 3.4]) {
      addBox(shell, 0.11, 3.8, WT + 0.06, mx, 4.9, NZ, ochreFrameMat);
    }
    addYellowWindow(-4.8, 9.8, NZ, 2.6, 1.65, 'Z', 3);
    addYellowWindow(0.4, 9.8, NZ, 2.4, 1.65, 'Z', 2);
    addYellowWindow(5.2, 9.8, NZ, 2.0, 1.65, 'Z', 2);

    // East & West Flank Walls with asymmetric staggered Raumplan yellow-framed windows
    addBox(shell, WT, H, D, -W / 2 + WT / 2, H / 2, 0, whiteStuccoMat, true, true);
    addBox(shell, WT, H, D, W / 2 - WT / 2, H / 2, 0, whiteStuccoMat, true, true);
    addYellowWindow(-W / 2 + WT / 2, 4.8, -2.0, 2.6, 1.85, 'X', 2);
    addYellowWindow(-W / 2 + WT / 2, 7.6, 2.8, 1.8, 1.45, 'X', 2);
    addYellowWindow(-W / 2 + WT / 2, 10.4, -1.4, 2.2, 1.45, 'X', 2);
    addYellowWindow(W / 2 - WT / 2, 5.4, 2.2, 2.4, 1.65, 'X', 2);
    addYellowWindow(W / 2 - WT / 2, 8.6, -2.4, 2.2, 1.55, 'X', 2);
    addYellowWindow(W / 2 - WT / 2, 10.5, 2.4, 1.8, 1.35, 'X', 2);

    // Upper bedroom floor plate (y = 8.4 m) & Main Rooftop Deck Slab (y = 12.4 m)
    addBox(shell, W - 0.6, 0.28, D - 0.6, 0, 8.4, 0, creamPlasterMat, true, true);
    addBox(shell, W + 0.1, 0.34, D + 0.1, 0, H - 0.17, 0, whiteStuccoMat, true, true);

    // =========================================================================
    // LAYER 4: RAUMPLAN I — GRAND CIPOLLINO MARBLE LIVING HALL (Y = +2.6 m, H = 4.6 m!)
    //   Occupies the grand North-West double-height quadrant (X ∈ [-7.3, +1.8], Z ∈ [-6.7, +1.6])!
    // =========================================================================
    const hall = this.layerGroups.cipollinoHall;
    const HY = 2.60;
    addBox(hall, 9.2, 0.24, 8.4, -2.7, HY, -2.5, oakFloorMat, true, true);
    // Monolithic Greek Green-Veined Cipollino Marble Walls & 4 Iconic Freestanding Square Cipollino Piers!
    addBox(hall, 0.22, 4.65, 8.4, -7.25, HY + 2.35, -2.5, cipollinoMat, true, true);
    addBox(hall, 9.2, 0.22, 8.4, -2.7, HY + 4.72, -2.5, creamPlasterMat, true, true); // Crisp white ceiling 4.6 m high!
    for (const [px, pz] of [[-4.8, 1.2], [-0.4, 1.2], [1.6, -1.0], [1.6, -4.6]] as [number, number][]) {
      addBox(hall, 0.56, 4.65, 0.56, px, HY + 2.35, pz, cipollinoMat, true, true);
    }
    // Low Cipollino Marble Parapet & Short Ceremonial Marble Steps rising +1.2 m into the Mahogany Dining Gallery!
    addBox(hall, 0.32, 1.85, 4.8, 1.65, HY + 0.95, -2.8, cipollinoMat, true, true);
    for (let s = 0; s < 6; s++) {
      addBox(hall, 0.32, 0.20, 1.8, 1.55 + s * 0.28, HY + 0.14 + s * 0.20, 0.7, travertineMat, true, true);
    }
    // Built-in Loos Fireplace Inglenook & Pale Velvet Sofa inside the Cipollino Hall
    addBox(hall, 2.6, 1.85, 0.65, -2.8, HY + 1.0, 1.4, cipollinoMat, true, true);
    addBox(hall, 1.25, 0.95, 0.68, -2.8, HY + 0.62, 1.38, new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.9 }), false, false);
    const sofaMat = new THREE.MeshStandardMaterial({ color: '#c4b89e', roughness: 0.82 });
    addBox(hall, 3.0, 0.44, 0.96, -5.2, HY + 0.34, -2.6, sofaMat, true, true);
    const hallPl = new THREE.PointLight('#fff1d2', 11.0, 16, 1.6);
    hallPl.position.set(-2.5, HY + 4.1, -2.4);
    hall.add(hallPl);
    this.interiorLights.push(hallPl);

    // =========================================================================
    // LAYER 5: RAUMPLAN II — RAISED MAHOGANY DINING GALLERY (Y = +3.8 m, +1.2 m ABOVE HALL!)
    //   Occupies East-South split-level (X ∈ [+1.8, +7.3], Z ∈ [-2.0, +6.6]) with open Durchblick into the Hall!
    // =========================================================================
    const din = this.layerGroups.mahoganyDining;
    const DY = 3.80;
    addBox(din, 5.6, 0.24, 8.6, 4.55, DY, 2.2, oakFloorMat, true, true);
    // Floor-to-ceiling glossy dark Honduran Mahogany Wall Paneling & Coffered Mahogany Ceiling!
    addBox(din, 0.20, 3.4, 8.6, 7.25, DY + 1.75, 2.2, mahoganyMat, true, true);
    addBox(din, 5.6, 3.4, 0.20, 4.55, DY + 1.75, 6.45, mahoganyMat, true, true);
    addBox(din, 5.6, 0.18, 8.6, 4.55, DY + 3.45, 2.2, mahoganyMat, true, true);
    for (let bz = -1.2; bz <= 5.4; bz += 1.65) {
      addBox(din, 5.5, 0.26, 0.22, 4.55, DY + 3.26, bz, mahoganyMat);
    }
    // Iconic Circular Mahogany Dining Table & Warm Brass Ring Chandelier overlooking the Cipollino Hall!
    const table = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.08, 28), mahoganyMat);
    table.position.set(4.4, DY + 0.86, 1.4);
    table.castShadow = true;
    din.add(table);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.72, 16), mahoganyMat);
    ped.position.set(4.4, DY + 0.48, 1.4);
    din.add(ped);
    const chRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 10, 28), brassMat);
    chRing.rotation.x = Math.PI / 2;
    chRing.position.set(4.4, DY + 2.45, 1.4);
    din.add(chRing);
    const dinPl = new THREE.PointLight('#ffdf9e', 10.0, 14, 1.6);
    dinPl.position.set(4.4, DY + 2.4, 1.4);
    din.add(dinPl);
    this.interiorLights.push(dinPl);

    // =========================================================================
    // LAYER 6: RAUMPLAN III — LEMONWOOD LADY'S BOUDOIR (Y = +5.2 m, +1.4 m ABOVE DINING!)
    //   Perched intimately in South-West split level (X ∈ [-7.3, -0.4], Z ∈ [+1.8, +6.6]) with interior Durchblick!
    // =========================================================================
    const boud = this.layerGroups.boudoir;
    const BY = 5.20;
    addBox(boud, 6.9, 0.22, 4.8, -3.85, BY, 4.2, oakFloorMat, true, true);
    // Honey-Gold Lemonwood (Citronnier) Paneling lining the intimate boudoir & built-in corner bay sofa!
    addBox(boud, 0.18, 2.95, 4.8, -7.25, BY + 1.55, 4.2, lemonwoodMat, true, true);
    addBox(boud, 6.9, 2.95, 0.18, -3.85, BY + 1.55, 6.55, lemonwoodMat, true, true);
    addBox(boud, 6.9, 0.18, 4.8, -3.85, BY + 3.05, 4.2, lemonwoodMat, true, true);
    // Framed Interior "Durchblick" Balcony Aperture peering straight down into the Cipollino Marble Living Hall!
    addBox(boud, 2.2, 2.95, 0.22, -6.2, BY + 1.55, 1.85, lemonwoodMat, true, true);
    addBox(boud, 1.6, 2.95, 0.22, -1.2, BY + 1.55, 1.85, lemonwoodMat, true, true);
    addBox(boud, 3.4, 0.92, 0.24, -3.6, BY + 0.56, 1.85, lemonwoodMat, true, true); // Low wooden parapet sill!
    // Built-in Lemonwood Corner Bench + Short Interior Stair ascending from Dining (+3.8 m) to Boudoir (+5.2 m)
    addBox(boud, 2.8, 0.44, 0.85, -3.6, BY + 0.34, 5.8, sofaMat, true, true);
    for (let s = 0; s < 7; s++) {
      addBox(boud, 1.25, 0.18, 0.28, 0.55, DY + 0.22 + s * 0.20, 2.2 + s * 0.28, oakFloorMat, true, true);
    }
    const boudPl = new THREE.PointLight('#ffe5aa', 9.0, 12, 1.6);
    boudPl.position.set(-3.8, BY + 2.4, 4.2);
    boud.add(boudPl);
    this.interiorLights.push(boudPl);

    // =========================================================================
    // LAYER 7: STEPPED ROOFTOP GARDEN TERRACE & PRAGUE CASTLE PICTURE-FRAME WALL!
    // =========================================================================
    const roof = this.layerGroups.roofTerrace;
    const RY = H; // 12.60 m
    // Travertine outdoor rooftop summer dining deck + low perimeter white parapet walls
    addBox(roof, W - 0.6, 0.12, D - 0.6, 0, RY + 0.06, 0, travertineMat, false, true);
    addBox(roof, W, 1.05, 0.32, 0, RY + 0.525, D / 2 - 0.16, whiteStuccoMat, true, true);
    addBox(roof, 0.32, 1.05, D, W / 2 - 0.16, RY + 0.525, 0, whiteStuccoMat, true, true);
    addBox(roof, 0.32, 1.05, D, -W / 2 + 0.16, RY + 0.525, 0, whiteStuccoMat, true, true);

    // ICONIC LOOS ROOFTOP PICTURE-FRAME SCREEN WALL ON NORTH EDGE (-Z) FRAMING PRAGUE CASTLE!
    //   Tall white screen wall (H = 3.2 m) with a crisp 3.4 × 1.85 m square panoramic picture cutout!
    const RNZ = -D / 2 + 0.22;
    addBox(roof, 6.1, 3.2, 0.34, -4.75, RY + 1.6, RNZ, whiteStuccoMat, true, true); // Left wing
    addBox(roof, 6.1, 3.2, 0.34, 4.75, RY + 1.6, RNZ, whiteStuccoMat, true, true);  // Right wing
    addBox(roof, 3.5, 0.92, 0.34, 0, RY + 0.46, RNZ, whiteStuccoMat, true, true);   // Sill below frame
    addBox(roof, 3.5, 0.48, 0.34, 0, RY + 2.96, RNZ, whiteStuccoMat, true, true);   // Lintel above frame
    // Outdoor rooftop garden timber pergola & built-in white bench facing the framed view of Prague!
    addBox(roof, 5.2, 0.52, 0.65, -2.5, RY + 0.28, 3.8, travertineMat, true, true);
    for (const px of [-5.8, -1.2]) {
      addBox(roof, 0.18, 2.75, 0.18, px, RY + 1.38, 1.2, mahoganyMat, true, true);
      addBox(roof, 0.18, 2.75, 0.18, px, RY + 1.38, 5.2, mahoganyMat, true, true);
    }
    for (let pz = 1.2; pz <= 5.2; pz += 0.8) {
      addBox(roof, 5.0, 0.12, 0.10, -3.5, RY + 2.78, pz, mahoganyMat, true, true);
    }

    // Separate Site from Villa Müller so SectionBox slices ONLY Loos's Raumplan Cube cleanly!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'villa-muller-raumplan';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on the street arrival path before the white cube (1.75 m)
    this.scaleFigure = createHumanScaleFigure(2.6, 2.66, 9.2);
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

  /** Dramatic 3D Raumplan Exploded View separating the 4 interlocking interior levels outside the white cube! */
  setExploded(v: number) {
    this.layerGroups.plinth.position.set(0, 0, 0);
    this.layerGroups.cubeShell.position.set(0, v * 11.0, 0);
    this.layerGroups.roofTerrace.position.set(0, v * 16.0, 0);
    this.layerGroups.cipollinoHall.position.set(-v * 5.0, v * 1.5, -v * 5.0);
    this.layerGroups.mahoganyDining.position.set(v * 6.0, v * 3.5, v * 2.0);
    this.layerGroups.boudoir.position.set(-v * 4.0, v * 6.5, v * 6.0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(-4.8, 4.35, -4.4);
      this.controls.target.set(2.0, 4.8, 1.5);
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
      target: new THREE.Vector3(...(target ?? [0, 6.2, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    for (const pl of this.interiorLights) pl.intensity = 9.5 + dusk * 16.0;
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(20.5, 11.0, 23.5),
      target: new THREE.Vector3(0, 6.2, 0),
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
          .addScaledVector(dir, fwd * 4.5 * dt)
          .addScaledVector(right, strafe * 4.5 * dt);
        this.camera.position.add(move);
        this.controls.target.add(move);
        this.camera.position.y = 4.35;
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

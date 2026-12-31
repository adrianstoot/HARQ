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
  pbrMiesSteel,
  pbrPrairieLawn,
  pbrRomanTravertine,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * San Cataldo Cemetery, Modena (1971–1984)
 * Architects: Aldo Rossi & Gianni Braghieri · Site: Modena, Emilia-Romagna (44.6634° N, 10.8920° E)
 *
 * Authentic Metaphysical Typological Reconstruction ("La Città Analoga"):
 * - The Hollow Terracotta-Red Ossuary Cube (20 × 20 × 20 m): genuine deep perforated walls with
 *   4×4 regular unglazed square apertures on every facade, monumental axial portals, completely
 *   roofless to the Emilian sky, containing 4 interior tiers of galvanized-steel columbarium galleries
 *   and an open central stair flight.
 * - Perimeter Colonnaded Columbarium Porticoes: 3-story pale stucco/concrete galleries supported by
 *   rhythmic square piers, perforated by strict square apertures and crowned by Rossi’s unmistakable
 *   steely blue-grey standing-seam pitched metal roofs.
 * - Stepped Vertebrae Columbarium Spine: 5 paired gabled parallel galleries stepping down in triangular
 *   plan along the central axis toward the communal cone.
 * - Truncated Conical Common Grave (H = 28 m): monumental hollow brick/terracotta cone echoing
 *   Emilian industrial chimneys, open to the sky at its summit with a crisp axial base entry.
 * - Flat Po-Valley Emilian Plain with slender Italian cypresses, crushed limestone gravel court,
 *   and the adjacent 1858 Cesare Costa Neoclassical Cemetery wall along the East flank.
 */

export const SAN_CATALDO_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Llanura emiliana (Módena), cipreses y C. de Cesare Costa', en: '01 · Emilian plain (Modena), cypresses & Cesare Costa Cemetery' },
  { key: 'enclosure', es: '02 · Recinto ceremonial, grava blanca y ejes de piedra', en: '02 · Ceremonial precinct, white gravel court & stone axes' },
  { key: 'porticoes', es: '03 · Pórticos columbarios perimetrales y cubiertas azul-acero', en: '03 · Perimeter columbarium porticoes & steel-blue gable roofs' },
  { key: 'cube', es: '04 · El Cubo Osario hueco (20×20×20 m) en estuco terracota', en: '04 · Hollow 20×20×20 m terracotta ossuary cube (roofless)' },
  { key: 'cubeInterior', es: '05 · Galerías metálicas interiores (4 niveles) y escalera', en: '05 · Interior galvanized-steel galleries (4 tiers) & central stair' },
  { key: 'ribs', es: '06 · Espina vertebral de columbarios escalonados a dos aguas', en: '06 · Stepped triangular spine of gabled columbarium galleries' },
  { key: 'cone', es: '07 · Monumento cónico truncado de la fosa común (H 28 m)', en: '07 · Truncated conical communal grave monument (H 28 m)' },
];

export const SAN_CATALDO_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Ciudad Análoga: Cubo Osario, pórticos y Cono (3/4)',
    labelEn: 'Analogous City: Terracotta Cube, porticoes & Conical Monument (3/4)',
    pos: [52, 26, 62],
    lookAt: [0, 10, -4],
    detailEs: 'Composición metafísica de arquetipos puros de Aldo Rossi: el cubo rojo perforado sin techo ni ventanas, los pórticos azules y el gran cono truncado fijan la permanencia tipológica de la «ciudad de los muertos».',
    detailEn: 'Aldo Rossi’s metaphysical composition of primary archetypes: the roofless perforated terracotta cube, steel-blue porticoes and monumental cone anchor the silent “city of the dead.”',
  },
  {
    id: 'cube-facade',
    labelEs: 'El Cubo Osario (20×20×20 m): casa sin techo ni vidrios',
    labelEn: 'The Ossuary Cube (20×20×20 m): roofless, unglazed house archetype',
    pos: [24, 9.5, 42],
    lookAt: [0, 10.5, 16],
    detailEs: 'Cuadrícula absoluta de huecos estrictamente cuadrados en muros profundos de estuco terracota emiliano: la arquitectura despojada de lo doméstico se convierte en monumento atemporal.',
    detailEn: 'Strict grid of unglazed square apertures carved into deep Emilian terracotta-stucco walls strips the domestic house down to a timeless silent archetype.',
  },
  {
    id: 'cube-interior',
    labelEs: 'Interior del Cubo: pasarelas metálicas hacia el cielo (1,70 m)',
    labelEn: 'Inside the Cube: 4-tier steel galleries open to the sky (1.70 m)',
    pos: [0, 2.2, 23.5],
    lookAt: [0, 11.5, 10],
    detailEs: 'En el vacío interior sin cubierta, cuatro niveles de pasarelas metálicas de acero galvanizado recorren el perímetro en torno a una escalera axial bañada por la luz cenital directa.',
    detailEn: 'Inside the roofless void, four tiers of galvanized-steel catwalk galleries wrap the perforated walls around an axial stair bathed in direct zenithal daylight.',
  },
  {
    id: 'portico-walk',
    labelEs: 'Pórtico metafísico de pilares cuadrados (eco de De Chirico)',
    labelEn: 'Metaphysical square-pier colonnade (echoing Giorgio de Chirico)',
    pos: [-35.2, 2.0, 32],
    lookAt: [-34.6, 2.1, -36],
    detailEs: 'Larga perspectiva rítmica de pilares prismáticos y sombras largas rasantes en clara deuda pictórica con las plazas metafísicas de Giorgio de Chirico.',
    detailEn: 'Deep rhythmic perspective of square stone piers and raking shadows paying unmistakable homage to Giorgio de Chirico’s metaphysical piazzas.',
  },
  {
    id: 'stepped-ribs',
    labelEs: 'Espina vertebral de columbarios y cubiertas metálicas azul-acero',
    labelEn: 'Stepped columbarium spine & steel-blue standing-seam roofs',
    pos: [28, 15, 2],
    lookAt: [-2, 6, -22],
    detailEs: 'Secuencia escalonada de pabellones paralelos en planta triangular que conducen la mirada axialmente desde el Cubo rojo hacia el monumento cónico de la fosa común.',
    detailEn: 'Stepped sequence of parallel gabled galleries forming a triangular vertebra plan that guides the axis from the red Cube toward the conical common grave.',
  },
  {
    id: 'conical-monument',
    labelEs: 'Fosa común: el gran cono truncado (H 28 m)',
    labelEn: 'Communal grave: monumental truncated brick cone (H 28 m)',
    pos: [24, 13.0, -4],
    lookAt: [0, 14.5, -41.5],
    detailEs: 'Inspirado en las chimeneas industriales lombardo-emilianas y los monumentos revolucionarios de Boullée, el cono hueco de 28 m culmina el eje sagrado con un óculo abierto al cielo.',
    detailEn: 'Inspired by Po-Valley brick chimneys and Boullée’s cenotaphs, the hollow 28 m cone terminates the sacred axis with a circular oculus open to the sky.',
  },
  {
    id: 'axial-plan',
    labelEs: 'Planta cenital: simetría axial y diálogo con el cementerio de 1858',
    labelEn: 'Aerial view: axial symmetry & dialogue with the 1858 Costa cemetery',
    pos: [0, 128, 56],
    lookAt: [0, 4, -8],
    detailEs: 'Lectura íntegra de la planta de Rossi y Braghieri: recinto porticado rectangular, Cubo Osario, espina triangular de columbarios y Cono alineados en eje perfecto.',
    detailEn: 'Complete plan reading of Rossi & Braghieri’s design: rectangular portico enclosure, Ossuary Cube, triangular spine of galleries and Cone locked on a single sacred axis.',
  },
];

/** 1024px Emilian Terracotta-Rose Plaster PBR Material (Aldo Rossi San Cataldo Cube!) */
function createRossiStuccoPbr(baseHex: string, seed: number, repeat = 3): THREE.MeshStandardMaterial {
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
  // Warm Mediterranean lime-plaster trowel mottling & vertical rain-wash patina
  for (let i = 0; i < 180; i++) {
    const x = rnd() * S, y = rnd() * S, r = 24 + rnd() * 96;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rnd() > 0.45 ? 'rgba(255,235,210,0.09)' : 'rgba(65,24,18,0.09)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  for (let i = 0; i < 9000; i++) {
    const v = rnd() > 0.5 ? 248 : 42;
    ctx.fillStyle = `rgba(${v},${v},${v},0.032)`;
    ctx.fillRect(rnd() * S, rnd() * S, 2, 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0.02 });
}

/** 1024px Steely Blue Standing-Seam Metal Roof PBR Material (Iconic Rossi Modena Roofs!) */
function createRossiBlueRoofPbr(): THREE.MeshStandardMaterial {
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3f5870';
  ctx.fillRect(0, 0, S, S);
  const ribs = 24;
  const rw = S / ribs;
  for (let i = 0; i < ribs; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(12,22,34,0.05)';
    ctx.fillRect(i * rw, 0, rw, S);
    ctx.fillStyle = 'rgba(16,28,40,0.48)';
    ctx.fillRect(i * rw, 0, 3, S);
    ctx.fillStyle = 'rgba(180,208,232,0.22)';
    ctx.fillRect(i * rw + 3, 0, 2, S);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.44, metalness: 0.62 });
}

/** Slender Mediterranean Italian Cypress Tree (Architectural Metaphysical Silhouette) */
function createItalianCypress(x: number, z: number, height: number): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#473629', roughness: 0.92 });
  const folMat = new THREE.MeshStandardMaterial({ color: '#243c26', roughness: 0.88 });
  const folDarkMat = new THREE.MeshStandardMaterial({ color: '#1b301d', roughness: 0.90 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, height * 0.24, 7), trunkMat);
  trunk.position.y = height * 0.12;
  trunk.castShadow = true;
  g.add(trunk);

  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const r = (0.78 - t * 0.46) * (height / 10.5);
    const h = height * 0.28;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), i % 2 === 0 ? folMat : folDarkMat);
    cone.position.y = height * (0.26 + t * 0.56);
    cone.castShadow = true;
    cone.receiveShadow = true;
    g.add(cone);
  }
  g.position.set(x, 0, z);
  return g;
}

export class SanCataldoScene implements ArchvizSceneController {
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
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 32, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#2d3e52');
    this.scene.fog = new THREE.FogExp2('#cfd8e0', 0.0012);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.25, 760);
    this.camera.position.set(52, 26, 62);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 10, -4);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 260;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.98,
      shadowMapSize: 2048,
      sunIntensity: 3.0,
      envIntensity: 0.68,
    });
    // Crisp raking Emilian afternoon sun casting long metaphysical shadows!
    this.env.sunLight.position.set(78, 62, 54);
    this.env.sunLight.shadow.camera.left = -74;
    this.env.sunLight.shadow.camera.right = 74;
    this.env.sunLight.shadow.camera.top = 74;
    this.env.sunLight.shadow.camera.bottom = -74;
    this.env.sunLight.shadow.camera.far = 260;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of SAN_CATALDO_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // Authentic Emilian Materials (Terracotta-Rose Stucco, Pale Cream Plaster, Steel-Blue Standing-Seam Metal, Travertine Gravel!)
    const cubeTerracottaMat = createRossiStuccoPbr('#c86b58', 1401, 2);
    const coneBrickMat = createRossiStuccoPbr('#ad5745', 1402, 3);
    const porticoCreamMat = createRossiStuccoPbr('#e6ddd0', 1403, 3);
    const ribOchreMat = createRossiStuccoPbr('#dcc7af', 1404, 2);
    const blueRoofMat = createRossiBlueRoofPbr();
    const steelGalvMat = pbrMiesSteel({ color: '#9ca4ac', repeatX: 2, repeatY: 2, roughness: 0.34, metalness: 0.84, seed: 1405 });
    const gravelMat = pbrRomanTravertine({ repeatX: 24, repeatY: 28, seed: 1406 });
    const stonePathMat = pbrArchConcrete({ base: '#d6d1c6', repeatX: 4, repeatY: 16, roughness: 0.78, tieHoles: false, seed: 1407 });
    const lawnMat = pbrPrairieLawn({ repeatX: 24, repeatY: 24, seed: 1408 });
    const shadowRecessMat = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.94 });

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

    /** Extruded Gable Roof Helper (Prism spanning along lengthL with widthW and ridge height ridgeH) */
    const addGableRoof = (
      grp: THREE.Group,
      widthW: number, ridgeH: number, lengthL: number,
      x: number, baseY: number, z: number,
      alongX = false,
    ) => {
      const shape = new THREE.Shape();
      shape.moveTo(-widthW / 2 - 0.35, 0);
      shape.lineTo(widthW / 2 + 0.35, 0);
      shape.lineTo(0, ridgeH);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: lengthL, bevelEnabled: false });
      geo.translate(0, 0, -lengthL / 2);
      const mesh = new THREE.Mesh(geo, blueRoofMat);
      if (alongX) mesh.rotation.y = Math.PI / 2;
      mesh.position.set(x, baseY, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      grp.add(mesh);
      return mesh;
    };

    // =========================================================================
    // LAYER 1: SITE — EMILIAN PLAIN, CYPRESSES & CESARE COSTA CEMETERY (1858)
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'san-cataldo');
    if (satBase) site.add(satBase);

    addBox(site, 360, 0.30, 360, 0, -0.18, 0, lawnMat, false, true);

    // Adjacent 1858 Cesare Costa Neoclassical Cemetery Precinct Wall & Entrance Pavilion on East Flank (+X)
    const costaCream = createRossiStuccoPbr('#ddd2be', 1410, 4);
    addBox(site, 4.0, 7.5, 118, 72, 3.75, -6, costaCream, true, true);
    addBox(site, 22.0, 11.0, 16.0, 82, 5.5, 36, costaCream, true, true);
    addGableRoof(site, 23.0, 3.6, 16.5, 82, 11.0, 36, false);

    // Slender Italian Cypress rows lining the sacred perimeter & Emilian avenues
    for (let z = -56; z <= 48; z += 13) {
      site.add(createItalianCypress(-46, z, 11.2 + ((Math.abs(z) % 3) * 0.7)));
      site.add(createItalianCypress(46, z, 11.0 + ((Math.abs(z + 5) % 3) * 0.7)));
    }
    for (const [cx, cz] of [[-26, 56], [-14, 56], [14, 56], [26, 56], [-22, -62], [22, -62]]) {
      site.add(createItalianCypress(cx, cz, 12.2));
    }

    // =========================================================================
    // LAYER 2: ENCLOSURE — WHITE GRAVEL PRECINCT & CEREMONIAL STONE AXES
    // =========================================================================
    const enc = this.layerGroups.enclosure;
    // Crushed Po-Valley pale gravel sacred court (78 × 114 m)
    addBox(enc, 78.0, 0.24, 114.0, 0, 0.12, -5.0, gravelMat, false, true);
    // Low perimeter cemetery boundary wall closing the South entrance apron (with 14 m central portal)
    addBox(enc, 30.0, 3.2, 0.75, -24.0, 1.84, 51.5, porticoCreamMat, true, true);
    addBox(enc, 30.0, 3.2, 0.75, 24.0, 1.84, 51.5, porticoCreamMat, true, true);
    // Crisp stone axial promenade connecting South Gate -> Cube (z=16) -> Stepped Ribs -> Cone (z=-40)!
    addBox(enc, 5.4, 0.10, 102.0, 0, 0.26, 1.0, stonePathMat, false, true);
    addBox(enc, 68.0, 0.10, 4.0, 0, 0.26, 16.0, stonePathMat, false, true);

    // =========================================================================
    // LAYER 3: PERIMETER COLONNADED COLUMBARIUM PORTICOES & STEEL-BLUE ROOFS
    // =========================================================================
    const port = this.layerGroups.porticoes;
    const PORT_H = 11.4;
    const PORT_W = 5.6;
    const PORT_LEN = 104.0; // Z ∈ [-54, +50]
    const buildLongPortico = (px: number, inwardSign: number) => {
      // Ground-level square pier arcade (3.8 m tall) facing the inner court + solid rear outer gallery wall
      const bayCount = 26;
      const bayStep = PORT_LEN / bayCount; // 4.0 m rhythm!
      for (let i = 0; i <= bayCount; i++) {
        const pz = -54 + i * bayStep;
        addBox(port, 0.65, 3.9, 0.65, px + inwardSign * (PORT_W / 2 - 0.35), 0.24 + 1.95, pz, porticoCreamMat, true, true);
      }
      // Solid outer enclosure wall along ground floor & upper gallery wall
      addBox(port, 0.8, PORT_H, PORT_LEN, px - inwardSign * (PORT_W / 2 - 0.4), 0.24 + PORT_H / 2, -2.0, porticoCreamMat, true, true);
      // Upper 2 columbarium stories resting cleanly over the ground arcade (y ∈ [4.14, 11.64])
      addBox(port, PORT_W, PORT_H - 3.9, PORT_LEN, px, 0.24 + 3.9 + (PORT_H - 3.9) / 2, -2.0, porticoCreamMat, true, true);
      // Strict Rossi grid of uniform square window recesses along the upper 2 stories facing the courtyard!
      const winFaceX = px + inwardSign * (PORT_W / 2 + 0.04);
      for (let i = 0; i < bayCount; i++) {
        const wz = -54 + (i + 0.5) * bayStep;
        addBox(port, 0.14, 1.35, 1.35, winFaceX, 0.24 + 5.7, wz, shadowRecessMat, false, false);
        addBox(port, 0.14, 1.35, 1.35, winFaceX, 0.24 + 9.1, wz, shadowRecessMat, false, false);
      }
      // Iconic Steel-Blue Standing-Seam Pitched Metal Roof crowning the entire 104 m portico!
      addGableRoof(port, PORT_W + 0.4, 2.35, PORT_LEN + 0.6, px, 0.24 + PORT_H, -2.0, false);
    };
    buildLongPortico(-36.0, 1);  // West Portico Colonnade
    buildLongPortico(36.0, -1);  // East Portico Colonnade

    // North Cross Portico Wall closing the cemetery behind the Cone (Z = -56, spanning X ∈ [-36, +36])
    addBox(port, 77.6, PORT_H, 5.6, 0, 0.24 + PORT_H / 2, -56.0, porticoCreamMat, true, true);
    for (let wx = -30; wx <= 30; wx += 4.0) {
      addBox(port, 1.35, 1.35, 0.16, wx, 0.24 + 5.7, -53.15, shadowRecessMat, false, false);
      addBox(port, 1.35, 1.35, 0.16, wx, 0.24 + 9.1, -53.15, shadowRecessMat, false, false);
    }
    addGableRoof(port, 6.0, 2.35, 78.2, 0, 0.24 + PORT_H, -56.0, true);

    // =========================================================================
    // LAYER 4: THE HOLLOW TERRACOTTA OSSUARY CUBE (20 × 20 × 20 m, TRUE HOLES!)
    //   Centered at (0, 0.24, +16) · 4 tiers × 4 bays of genuine open 2.2 × 2.2 m square apertures!
    // =========================================================================
    const cubeGrp = this.layerGroups.cube;
    const CZ = 16.0;
    const CUBE_S = 20.0;
    const CUBE_T = 1.15; // Deep monumental 1.15 m wall thickness!
    const BASE_Y = 0.24;

    // Raised stone plinth pad beneath the Cube
    addBox(cubeGrp, CUBE_S + 2.4, 0.36, CUBE_S + 2.4, 0, BASE_Y + 0.18, CZ, stonePathMat, true, true);
    const CY0 = BASE_Y + 0.36;

    // Build each of the 4 perforated faces using exact horizontal bands & vertical piers so every square window is a REAL 3D opening!
    // Vertical rhythm (total 20.0 m):
    //   Base band [0, 1.2], Row 1 win [1.2, 3.6], Band [3.6, 5.8], Row 2 win [5.8, 8.2],
    //   Band [8.2, 10.4], Row 3 win [10.4, 12.8], Band [12.8, 15.0], Row 4 win [15.0, 17.4], Top parapet [17.4, 20.0]
    const hBands: [number, number][] = [
      [0.0, 1.2], [3.6, 5.8], [8.2, 10.4], [12.8, 15.0], [17.4, 20.0],
    ];
    const winRows: [number, number][] = [
      [1.2, 3.6], [5.8, 8.2], [10.4, 12.8], [15.0, 17.4],
    ];
    // Horizontal rhythm along 20.0 m face (5 piers flanking 4 open 2.4 m square apertures!):
    //   Piers centered at: -8.9 (w=2.2), -4.4 (w=2.0), 0.0 (w=2.0), +4.4 (w=2.0), +8.9 (w=2.2)
    //   Openings in between: [-7.8,-5.4], [-3.4,-1.0], [+1.0,+3.4], [+5.4,+7.8] -> exact 2.4 × 2.4 m squares!!
    const piers: [number, number][] = [
      [-8.9, 2.2], [-4.4, 2.0], [0.0, 2.0], [4.4, 2.0], [8.9, 2.2],
    ];

    const buildPerforatedCubeWall = (side: 'N' | 'S' | 'E' | 'W') => {
      const isNS = side === 'N' || side === 'S';
      const hasDoor = isNS; // Monumental 3.6 m tall × 2.8 m wide axial portal on North & South faces!
      const posFixed = side === 'S' ? CZ + CUBE_S / 2 - CUBE_T / 2
        : side === 'N' ? CZ - CUBE_S / 2 + CUBE_T / 2
        : side === 'E' ? CUBE_S / 2 - CUBE_T / 2
        : -CUBE_S / 2 + CUBE_T / 2;

      const placeSeg = (uCenter: number, uLen: number, y0: number, y1: number) => {
        const bh = y1 - y0;
        const ym = CY0 + (y0 + y1) / 2;
        if (isNS) {
          addBox(cubeGrp, uLen, bh, CUBE_T, uCenter, ym, posFixed, cubeTerracottaMat, true, true);
        } else {
          addBox(cubeGrp, CUBE_T, bh, uLen, posFixed, ym, CZ + uCenter, cubeTerracottaMat, true, true);
        }
      };

      // Horizontal continuous bands (split ground band on N/S for open axial portal [-1.6, +1.6]!)
      for (let bi = 0; bi < hBands.length; bi++) {
        const [y0, y1] = hBands[bi];
        if (hasDoor && bi === 0) {
          placeSeg(-5.8, 8.4, y0, y1);
          placeSeg(5.8, 8.4, y0, y1);
        } else {
          placeSeg(0, CUBE_S, y0, y1);
        }
      }
      // Vertical piers between the 4 rows of open square windows (omit center pier at row 0 on N/S for axial portal!)
      for (let ri = 0; ri < winRows.length; ri++) {
        const [y0, y1] = winRows[ri];
        for (let pi = 0; pi < piers.length; pi++) {
          if (hasDoor && ri === 0 && pi === 2) continue;
          const [pc, pw] = piers[pi];
          placeSeg(pc, pw, y0, y1);
        }
      }
    };
    buildPerforatedCubeWall('S');
    buildPerforatedCubeWall('N');
    buildPerforatedCubeWall('E');
    buildPerforatedCubeWall('W');

    // =========================================================================
    // LAYER 5: CUBE INTERIOR — 4 TIERS OF GALVANIZED-STEEL GALLERIES & STAIR!
    // =========================================================================
    const cubeInt = this.layerGroups.cubeInterior;
    const IN_S = CUBE_S - CUBE_T * 2; // 17.7 m clear interior void
    const WALK_W = 1.65;
    for (let tier = 1; tier <= 3; tier++) {
      const gy = CY0 + tier * 4.6;
      // Perimeter galvanized-steel catwalk balconies around all 4 inner walls leaving a dramatic open central sky shaft!
      addBox(cubeInt, IN_S, 0.18, WALK_W, 0, gy, CZ - IN_S / 2 + WALK_W / 2, steelGalvMat, true, true);
      addBox(cubeInt, IN_S, 0.18, WALK_W, 0, gy, CZ + IN_S / 2 - WALK_W / 2, steelGalvMat, true, true);
      addBox(cubeInt, WALK_W, 0.18, IN_S - WALK_W * 2, -IN_S / 2 + WALK_W / 2, gy, CZ, steelGalvMat, true, true);
      addBox(cubeInt, WALK_W, 0.18, IN_S - WALK_W * 2, IN_S / 2 - WALK_W / 2, gy, CZ, steelGalvMat, true, true);
      // Slim metallic balustrades overlooking the sunlit central void
      const R = IN_S / 2 - WALK_W;
      addBox(cubeInt, R * 2, 0.06, 0.06, 0, gy + 1.0, CZ - R, steelGalvMat);
      addBox(cubeInt, R * 2, 0.06, 0.06, 0, gy + 1.0, CZ + R, steelGalvMat);
      addBox(cubeInt, 0.06, 0.06, R * 2, -R, gy + 1.0, CZ, steelGalvMat);
      addBox(cubeInt, 0.06, 0.06, R * 2, R, gy + 1.0, CZ, steelGalvMat);
    }
    // Monumental Stepped Axial Galvanized-Steel Stair climbing across the Cube interior void!
    const stairSteps = 24;
    for (let s = 0; s < stairSteps; s++) {
      const sy = CY0 + 0.25 + s * 0.19;
      const sz = CZ + 5.2 - s * 0.38;
      addBox(cubeInt, 2.2, 0.14, 0.42, 0, sy, sz, steelGalvMat, true, true);
    }

    // =========================================================================
    // LAYER 6: STEPPED VERTEBRAE COLUMBARIUM SPINE (5 PAIRED GABLED RIBS!)
    //   Stepping progressively wider from South (near Cube) to North (near Cone) in triangular plan!
    // =========================================================================
    const ribsGrp = this.layerGroups.ribs;
    const ribSpecs = [
      { z: -4.0,  halfSpan: 11.5, h: 5.4 },
      { z: -10.5, halfSpan: 14.5, h: 6.2 },
      { z: -17.0, halfSpan: 17.5, h: 7.0 },
      { z: -23.5, halfSpan: 20.5, h: 7.8 },
      { z: -30.0, halfSpan: 23.5, h: 8.6 },
    ];
    for (const rib of ribSpecs) {
      const wingLen = rib.halfSpan - 3.6; // Leaves the central 7.2 m sacred ceremonial avenue open!
      const wingD = 3.2;
      for (const side of [-1, 1]) {
        const cx = side * (3.6 + wingLen / 2);
        addBox(ribsGrp, wingLen, rib.h, wingD, cx, BASE_Y + rib.h / 2, rib.z, ribOchreMat, true, true);
        // Uniform square columbarium apertures along both long walls of each stepped vertebra
        const nWin = Math.max(2, Math.floor(wingLen / 3.0));
        for (let w = 0; w < nWin; w++) {
          const wx = cx - wingLen / 2 + 1.5 + w * ((wingLen - 3.0) / Math.max(1, nWin - 1));
          addBox(ribsGrp, 0.95, 0.95, 0.12, wx, BASE_Y + rib.h * 0.62, rib.z + wingD / 2 + 0.04, shadowRecessMat, false, false);
          addBox(ribsGrp, 0.95, 0.95, 0.12, wx, BASE_Y + rib.h * 0.62, rib.z - wingD / 2 - 0.04, shadowRecessMat, false, false);
        }
        // Crisp metallic steel-blue gable roof topping every vertebra!
        addGableRoof(ribsGrp, wingD + 0.25, 1.55, wingLen + 0.4, cx, BASE_Y + rib.h, rib.z, true);
      }
    }

    // =========================================================================
    // LAYER 7: MONUMENTAL TRUNCATED CONICAL COMMON GRAVE (H = 28 m, HOLLOW!)
    // =========================================================================
    const coneGrp = this.layerGroups.cone;
    const CONE_Z = -41.5;
    const CONE_H = 28.0;
    const CONE_R_BOT = 7.4;
    const CONE_R_TOP = 2.6;

    // Circular stone drum plinth under the Cone
    const coneBase = new THREE.Mesh(new THREE.CylinderGeometry(CONE_R_BOT + 1.2, CONE_R_BOT + 1.4, 0.55, 36), stonePathMat);
    coneBase.position.set(0, BASE_Y + 0.275, CONE_Z);
    coneBase.receiveShadow = true;
    coneGrp.add(coneBase);

    // Outer & inner hollow truncated cone shells (open circular oculus to the sky!)
    const coneOuter = new THREE.Mesh(new THREE.CylinderGeometry(CONE_R_TOP, CONE_R_BOT, CONE_H, 40, 1, true), coneBrickMat);
    coneOuter.position.set(0, BASE_Y + 0.55 + CONE_H / 2, CONE_Z);
    coneOuter.castShadow = true;
    coneOuter.receiveShadow = true;
    coneGrp.add(coneOuter);

    const coneInnerMat = coneBrickMat.clone();
    coneInnerMat.side = THREE.BackSide;
    const coneInner = new THREE.Mesh(new THREE.CylinderGeometry(CONE_R_TOP - 0.55, CONE_R_BOT - 0.75, CONE_H, 40, 1, true), coneInnerMat);
    coneInner.position.set(0, BASE_Y + 0.55 + CONE_H / 2, CONE_Z);
    coneGrp.add(coneInner);

    // Top ring rim closing the wall thickness around the 4.1 m open oculus
    const topRim = new THREE.Mesh(new THREE.TorusGeometry(CONE_R_TOP - 0.28, 0.30, 10, 40), stonePathMat);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.set(0, BASE_Y + 0.55 + CONE_H, CONE_Z);
    coneGrp.add(topRim);

    // Axial monumental South portal surround carved into the base of the Cone
    addBox(coneGrp, 4.2, 4.8, 1.8, 0, BASE_Y + 0.55 + 2.4, CONE_Z + CONE_R_BOT - 0.4, stonePathMat, true, true);
    addBox(coneGrp, 2.4, 3.8, 2.0, 0, BASE_Y + 0.55 + 1.9, CONE_Z + CONE_R_BOT - 0.35, shadowRecessMat, false, false);

    // Separate Site from Monument so SectionBox wraps ONLY Aldo Rossi's San Cataldo Cemetery!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'san-cataldo-monument';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on the central stone axis before the great terracotta Cube
    this.scaleFigure = createHumanScaleFigure(2.4, BASE_Y + 0.05, 31.0);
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
    this.layerGroups.enclosure.position.set(0, 0, 0);
    this.layerGroups.porticoes.position.set(0, v * 4.0, 0);
    this.layerGroups.cube.position.set(0, v * 9.0, v * 6.0);
    this.layerGroups.cubeInterior.position.set(0, v * 16.0, v * 6.0);
    this.layerGroups.ribs.position.set(0, v * 6.0, -v * 4.0);
    this.layerGroups.cone.position.set(0, v * 12.0, -v * 10.0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 2.0, 34);
      this.controls.target.set(0, 8.0, 16);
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
      target: new THREE.Vector3(...(target ?? [0, 10, -4])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(52, 26, 62),
      target: new THREE.Vector3(0, 10, -4),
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
          .addScaledVector(dir, fwd * 6.5 * dt)
          .addScaledVector(right, strafe * 6.5 * dt);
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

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
  pbrPrairieLawn,
  pbrRomanTravertine,
  pbrWhiteOakPanel,
} from '@/three/shared/archvizPbr4K';
import { attachGeoreferencedBasePlane } from '@/three/shared/georeferencedBasePlane';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Architectural Studio:
 * Spanish Republic Pavilion (Pabellón de la República Española · Paris Expo 1937 / Barcelona 1992)
 * Architects: Josep Lluís Sert & Luis Lacasa · Site: 41.4388° N, 2.1489° E (1992 1:1 reconstruction)
 *
 * Authentic Rationalist Dry-Construction & Avant-Garde Art Synthesis:
 * - 3-story prefabricated painted red-oxide steel frame (28 × 11.2 × 11.2 m) raised on slender
 *   pilotis creating a shaded, open-air Mediterranean porch below.
 * - Corrugated off-white fibro-cement cladding, continuous glass galleries & Josep Renau’s bold
 *   Constructivist Republican photomural façade grid («ESPAÑA · 1937»).
 * - Adjacent open-air Mediterranean patio-auditorium shaded by a tensioned cream canvas awning on
 *   steel cables, woven around a preserved mature chestnut tree.
 * - Continuous external architectural promenade: cantilevered SW exhibition stair + long sloping
 *   external exit ramp descending smoothly back to the plaza.
 * - Exact architectural placement of the 1937 masterpieces:
 *   · Pablo Picasso’s Guernica (exact 7.77 × 3.49 m proportion) anchoring the ground porch wall.
 *   · Alexander Calder’s Mercury Fountain (circular basin, dark cascading trays, silver mercury & mobile).
 *   · Joan Miró’s The Reaper mural in the upper stairwell & Julio González’s Montserrat sculpture.
 *   · Alberto Sánchez’s 12.5 m vertical Surrealist totem outside the main entrance.
 */

export const REPUBLIC_PAVILION_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Plaza, jardín y tótem de Alberto Sánchez (12,5 m)', en: '01 · Plaza, garden & Alberto Sánchez 12.5 m totem' },
  { key: 'structure', es: '02 · Estructura metálica rojo óxido y planta sobre pilotes', en: '02 · Red-oxide steel portal frame & pilotis ground floor' },
  { key: 'envelope', es: '03 · Fibrocemento, acristalamiento y fotomural de Renau', en: '03 · Fibro-cement panels, glazing & Renau photomural' },
  { key: 'patio', es: '04 · Patio-auditorio con toldo tensado y castaño vivo', en: '04 · Patio-auditorium, tensioned canvas awning & tree' },
  { key: 'circulation', es: '05 · Escalera exterior en voladizo y rampa de salida', en: '05 · Cantilevered exterior staircase & exit ramp' },
  { key: 'artworks', es: '06 · Guernica (7,77 m), Fuente de Mercurio, Miró y González', en: '06 · Guernica (7.77 m), Calder Mercury Fountain, Miró & González' },
  { key: 'interior', es: '07 · Galerías de 1.ª y 2.ª planta, paneles e iluminación', en: '07 · 1st & 2nd floor galleries, partitions & lighting' },
];

export const REPUBLIC_PAVILION_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'exterior',
    labelEs: 'Fachada racionalista, fotomural y tótem (vista 3/4)',
    labelEn: 'Rationalist façade, photomural & totem (3/4 view)',
    pos: [14.5, 8.8, 34.5],
    lookAt: [0.5, 5.2, 2.5],
    detailEs: 'Frente a la monumentalidad totalitaria de 1937, Sert y Lacasa oponen un contenedor metálico ligero, desmontable y abierto sobre pilotes precedido por el tótem de 12,5 m de Alberto Sánchez.',
    detailEn: 'Opposing 1937 totalitarian monumentality, Sert & Lacasa built a light, demountable red-steel frame on pilotis heralded by Alberto Sánchez’s 12.5 m totem.',
  },
  {
    id: 'guernica-calder',
    labelEs: 'Porche abierto: Guernica (7,77 m) y Fuente de Mercurio (1,70 m)',
    labelEn: 'Open porch: Guernica (7.77 m) & Calder Mercury Fountain (1.70 m)',
    pos: [5.5, 1.85, 7.6],
    lookAt: [-4.5, 2.2, -1.8],
    detailEs: 'En la planta baja porticada, el Guernica de Picasso (7,77 × 3,49 m) dialoga directamente con el flujo brillante de la Fuente de Mercurio de Alexander Calder.',
    detailEn: 'In the open pilotis porch, Picasso’s Guernica (7.77 × 3.49 m) stands in direct visual dialogue with Alexander Calder’s shimmering Mercury Fountain.',
  },
  {
    id: 'patio',
    labelEs: 'Patio-auditorio mediterráneo con toldo tensado y castaño',
    labelEn: 'Mediterranean patio-auditorium with tensioned awning & tree',
    pos: [-11.6, 3.4, 15.2],
    lookAt: [-1.2, 2.6, 3.5],
    detailEs: 'Un gran toldo corredizo de lona sobre cables metálicos sombrea el patio de actos y cine popular, integrando el castaño preexistente sin talarlo.',
    detailEn: 'A retractable canvas awning strung on steel cables shades the outdoor auditorium and popular cinema courtyard, preserving the mature site tree.',
  },
  {
    id: 'ramp',
    labelEs: 'Rampa exterior continua de descenso y estructura roja',
    labelEn: 'Continuous exterior exit ramp & red-oxide steel frame',
    pos: [22.5, 6.2, -10.5],
    lookAt: [9.5, 4.6, -2.0],
    detailEs: 'El recorrido expositivo culmina descendiendo serenamente al jardín mediante una rampa exterior exenta que articula el volumen prismático principal.',
    detailEn: 'The exhibition promenade concludes via a sweeping cantilevered exterior exit ramp guiding visitors smoothly back down to the garden plaza.',
  },
  {
    id: 'miro-stair',
    labelEs: 'Escalera exterior y mural «El Segador» de Joan Miró',
    labelEn: 'Exterior stair landing & Joan Miró’s «The Reaper» mural',
    pos: [-18.2, 7.2, 4.2],
    lookAt: [-10.8, 7.2, -0.5],
    detailEs: 'La caja abierta de escaleras exhibe el gran mural de Joan Miró junto a los paneles estadísticos y fotomontajes de las Misiones Pedagógicas.',
    detailEn: 'The open stair hall showcases Joan Miró’s monumental Catalan peasant mural alongside statistical and cultural exhibition panels.',
  },
  {
    id: 'renau-facade',
    labelEs: 'Fotomural de Josep Renau y cierre de fibrocemento',
    labelEn: 'Josep Renau photomural & prefabricated fibro-cement skin',
    pos: [4.5, 7.6, 20.5],
    lookAt: [0.5, 7.2, 4.2],
    detailEs: 'Construcción en seco de rápida ejecución: placas onduladas de fibrocemento y paneles gráficos de Josep Renau fijados directamente sobre el pórtico de acero.',
    detailEn: 'Rapid dry-construction assembly: corrugated fibro-cement sheets and bold graphic photomural panels by Josep Renau clipped directly to the steel skeleton.',
  },
  {
    id: 'plan-pavilion',
    labelEs: 'Planta cenital: bloque expositivo, patio-toldo y rampa',
    labelEn: 'Aerial view: exhibition block, shaded patio & exterior ramp',
    pos: [0, 44, 24],
    lookAt: [0, 2, 2],
    detailEs: 'Claridad funcional absoluta entre el volumen prismático de 3 niveles, el patio-auditorio cubierto por lona, la rampa lateral y el tótem de acceso.',
    detailEn: 'Crisp functional organization separating the 3-level rationalist block, awning-shaded courtyard, external ramp, and entrance sculpture plaza.',
  },
];

/** Josep Renau 1937 Republican Graphic Photomural Facade Texture */
function createRenauFacadeTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d')!;
  // Off-white corrugated fibro-cement base
  ctx.fillStyle = '#e7e2d5';
  ctx.fillRect(0, 0, 1024, 512);
  // Subtle vertical corrugation ribs
  ctx.fillStyle = 'rgba(95,90,82,0.08)';
  for (let x = 0; x < 1024; x += 12) ctx.fillRect(x, 0, 4, 512);
  // Bold 1937 Spanish Republic banner & Josep Renau Constructivist montage panels
  ctx.fillStyle = '#9c2820';
  ctx.fillRect(36, 42, 430, 152);
  ctx.fillStyle = '#d4a63e';
  ctx.fillRect(36, 194, 430, 22);
  ctx.fillStyle = '#4c3266';
  ctx.fillRect(36, 216, 430, 22);
  ctx.fillStyle = '#f2ede0';
  ctx.font = '900 88px "Arial Black", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ESPAÑA', 251, 118);

  // Documentary graphic collage panels on right side (education, agriculture, culture)
  const panels = [
    { x: 500, y: 42, w: 230, h: 196, col: '#2a2d32', txt: 'CULTURA' },
    { x: 754, y: 42, w: 234, h: 196, col: '#8f2820', txt: '1937' },
    { x: 500, y: 266, w: 488, h: 198, col: '#23272c', txt: 'REPÚBLICA ESPAÑOLA' },
  ];
  for (const p of panels) {
    ctx.fillStyle = p.col;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#ece6d8';
    ctx.font = '800 34px "Helvetica Neue", sans-serif';
    ctx.fillText(p.txt, p.x + p.w / 2, p.y + p.h / 2);
  }
  // Fine architectural structural joint grid
  ctx.strokeStyle = 'rgba(40,42,46,0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 1000, 488);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Respectful Monochrome Cubist Architectural Study Tribute for Picasso’s Guernica (exact 7.77 × 3.49 m proportion) */
function createGuernicaStudyTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 460;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#191a1c';
  ctx.fillRect(0, 0, 1024, 460);

  // Iconic triangular central composition & fractured monochrome light planes
  ctx.fillStyle = '#d8d5cc';
  ctx.beginPath();
  ctx.moveTo(512, 34); ctx.lineTo(790, 430); ctx.lineTo(250, 430);
  ctx.closePath(); ctx.fill();

  // Overlapping fractured charcoal, mid-grey & chalk-white cubist planes
  const polys: { col: string; pts: [number, number][] }[] = [
    { col: '#2c2e31', pts: [[40, 40], [270, 50], [220, 420], [35, 420]] },
    { col: '#7c7e80', pts: [[260, 110], [490, 68], [460, 340], [220, 310]] },
    { col: '#eae6dc', pts: [[430, 88], [585, 88], [560, 210], [420, 225]] },
    { col: '#3a3d42', pts: [[560, 150], [740, 105], [760, 380], [530, 390]] },
    { col: '#b8b6ae', pts: [[745, 70], [980, 60], [960, 340], [755, 310]] },
    { col: '#16171a', pts: [[340, 260], [520, 215], [610, 415], [310, 425]] },
  ];
  for (const p of polys) {
    ctx.fillStyle = p.col;
    ctx.beginPath();
    p.pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath(); ctx.fill();
  }
  // Radiant upper eye-lamp motif at top center-left
  ctx.fillStyle = '#f5f2e8';
  ctx.beginPath(); ctx.ellipse(425, 82, 56, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#191a1c';
  ctx.beginPath(); ctx.arc(425, 82, 12, 0, Math.PI * 2); ctx.fill();
  // Crisp cubist black contour lines unifying the mural
  ctx.strokeStyle = '#111214';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(120, 380); ctx.lineTo(425, 82); ctx.lineTo(860, 390);
  ctx.moveTo(220, 160); ctx.lineTo(760, 240);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Joan Miró «El Segador» (1937) Bold Catalan Primary-Color Mural Study */
function createMiroReaperTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 768;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d8cfb8';
  ctx.fillRect(0, 0, 512, 768);
  ctx.fillStyle = '#24528a';
  ctx.fillRect(28, 36, 456, 260);
  ctx.fillStyle = '#c42b22';
  ctx.beginPath(); ctx.arc(256, 360, 145, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e0b238';
  ctx.beginPath(); ctx.arc(345, 170, 72, 0, Math.PI * 2); ctx.fill();
  // Bold organic black calligraphic gestures
  ctx.strokeStyle = '#141518';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(110, 660); ctx.quadraticCurveTo(256, 320, 400, 650);
  ctx.moveTo(150, 240); ctx.quadraticCurveTo(260, 120, 380, 290);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class RepublicPavilionScene implements ArchvizSceneController {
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
  private porchLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 14, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#202b38');
    this.scene.fog = new THREE.FogExp2('#b6c3cf', 0.0021);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.14, 480);
    this.camera.position.set(14.5, 8.8, 34.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0.5, 5.2, 2.5);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 155;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.94,
      shadowMapSize: 2048,
      sunIntensity: 2.7,
      envIntensity: 0.66,
    });
    this.env.sunLight.position.set(46, 42, 36);
    this.env.sunLight.shadow.camera.left = -36;
    this.env.sunLight.shadow.camera.right = 36;
    this.env.sunLight.shadow.camera.top = 36;
    this.env.sunLight.shadow.camera.bottom = -28;
    this.env.sunLight.shadow.camera.far = 175;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of REPUBLIC_PAVILION_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // High-Res 1024px Procedural PBR Materials
    const redSteelMat = pbrMiesSteel({ color: '#8f2920', repeatX: 2, repeatY: 2, roughness: 0.44, metalness: 0.68, seed: 801 });
    const darkIronMat = pbrMiesSteel({ color: '#24272c', repeatX: 2, repeatY: 2, roughness: 0.40, metalness: 0.78, seed: 802 });
    const fibroWhiteMat = pbrArchConcrete({ base: '#ebe6da', repeatX: 4, repeatY: 2, roughness: 0.74, tieHoles: false, seed: 803 });
    const plasterWarmMat = pbrArchConcrete({ base: '#ded6c4', repeatX: 4, repeatY: 2, roughness: 0.80, tieHoles: false, seed: 804 });
    const catalanBrickMat = pbrChicagoBuffBrick({ repeatX: 6, repeatY: 3, seed: 805 });
    catalanBrickMat.color = new THREE.Color('#a45f46');
    const stonePlazaMat = pbrRomanTravertine({ repeatX: 16, repeatY: 16, seed: 806 });
    stonePlazaMat.color = new THREE.Color('#c8c1b2');
    const oakMat = pbrWhiteOakPanel({ repeatX: 3, repeatY: 1, panelsX: 4, tint: '#ad8352', seed: 807 });
    const lawnMat = pbrPrairieLawn({ repeatX: 12, repeatY: 12, seed: 808 });
    const glassMat = pbrClearPlateGlass();
    const canvasAwningMat = new THREE.MeshStandardMaterial({
      color: '#eee7d6',
      roughness: 0.84,
      side: THREE.DoubleSide,
    });
    const mercuryMat = new THREE.MeshStandardMaterial({
      color: '#e6ecf2',
      metalness: 0.98,
      roughness: 0.06,
      envMapIntensity: 1.5,
    });
    const renauMat = new THREE.MeshStandardMaterial({ map: createRenauFacadeTex(), roughness: 0.62 });
    const guernicaMat = new THREE.MeshStandardMaterial({ map: createGuernicaStudyTex(), roughness: 0.66 });
    const miroMat = new THREE.MeshStandardMaterial({ map: createMiroReaperTex(), roughness: 0.62, side: THREE.DoubleSide });
    this.glowMat = new THREE.MeshStandardMaterial({
      color: '#fff2d0',
      emissive: new THREE.Color('#ffd380'),
      emissiveIntensity: 1.3,
      roughness: 0.28,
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
    // LAYER 1: SITE — PLAZA, MEDITERRANEAN GARDEN & ALBERTO SÁNCHEZ 12.5 m TOTEM
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'pabellon-republica');
    if (satBase) site.add(satBase);

    // Wide stone esplanade + surrounding Barcelona/Paris park greenery
    addBox(site, 165, 0.24, 165, 0, -0.14, 0, stonePlazaMat, false, true);
    addBox(site, 165, 0.08, 36, 0, -0.01, -44, lawnMat, false, true);
    addBox(site, 34, 0.08, 120, -48, -0.01, 0, lawnMat, false, true);
    addBox(site, 34, 0.08, 120, 52, -0.01, 0, lawnMat, false, true);

    // Alberto Sánchez’s Legendary 12.5-meter Surrealist Monolith Totem outside the main SE entrance!
    // («El pueblo español tiene un camino que conduce a una estrella»)
    const totX = 15.8, totZ = 18.2;
    addBox(site, 2.2, 0.55, 2.2, totX, 0.28, totZ, stonePlazaMat);
    // Tapered organic faceted abstract column rising to 12.5 m with sculptural projections & apex star!
    const segs: [number, number, number, number, number][] = [
      [1.25, 2.6, 1.05, 0, 1.85],
      [1.05, 2.8, 0.88, 0.14, 4.5],
      [0.86, 2.6, 0.72, -0.12, 7.1],
      [0.64, 2.4, 0.56, 0.10, 9.5],
      [0.42, 1.8, 0.38, -0.06, 11.5],
    ];
    for (const [tw, th, td, ox, ty] of segs) {
      addBox(site, tw, th, td, totX + ox, ty, totZ, plasterWarmMat);
    }
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), redSteelMat);
    star.position.set(totX, 12.65, totZ);
    star.castShadow = true;
    site.add(star);

    // Park trees framing the background (keeping the main entrance & patio 100% open!)
    for (const [tx, tz, th, sd] of [
      [-28, -22, 11.5, 851], [-8, -26, 12.0, 852], [16, -24, 11.2, 853],
      [34, -14, 10.8, 854], [-34, 12, 11.6, 855],
    ] as [number, number, number, number][]) {
      site.add(createCaldwellHoneyLocust(tx, tz, th, sd));
    }

    // =========================================================================
    // LAYER 2: STRUCTURE — RED-OXIDE EXPOSED STEEL FRAME & OPEN PILOTIS PORCH
    // =========================================================================
    const struct = this.layerGroups.structure;
    // Main 3-story rationalist block: X ∈ [-14.0, +14.0] (28.0 m), Z ∈ [-5.6, +5.6] (11.2 m), Y = 0 to 11.2 m!
    const L = 28.0, W = 11.2;
    const F1 = 4.2;  // Clear 4.2 m height of open pilotis porch (comfortably frames the 3.49 m tall Guernica!)
    const F2 = 7.7;  // 2nd exhibition floor
    const ROOF = 11.2;

    // Ground stone podium floor spanning main block + open porch
    addBox(struct, L + 0.6, 0.22, W + 0.6, 0, 0.11, 0, stonePlazaMat, false, true);

    // 7 × 3 Grid of Exposed Red-Oxide Structural Steel Columns (spacing every 4.66 m!)
    const colXs = [-13.8, -9.2, -4.6, 0, 4.6, 9.2, 13.8];
    const colZs = [-5.4, 0, 5.4];
    for (const cx of colXs) {
      for (const cz of colZs) {
        addBox(struct, 0.22, ROOF, 0.22, cx, ROOF / 2 + 0.18, cz, redSteelMat);
      }
    }
    // Primary Longitudinal & Transverse Red-Oxide Steel Perimeter I-Beams at F1, F2, ROOF!
    for (const fy of [F1, F2, ROOF]) {
      addBox(struct, L + 0.3, 0.34, 0.24, 0, fy, 5.4, redSteelMat);
      addBox(struct, L + 0.3, 0.34, 0.24, 0, fy, -5.4, redSteelMat);
      addBox(struct, 0.24, 0.34, W + 0.2, -13.8, fy, 0, redSteelMat);
      addBox(struct, 0.24, 0.34, W + 0.2, 13.8, fy, 0, redSteelMat);
    }
    // Cantilevered steel roof overhang shading the South porch entrance & balcony
    addBox(struct, L + 1.4, 0.26, W + 2.4, 0, ROOF + 0.14, 0.6, fibroWhiteMat, true, true);
    addBox(struct, L + 1.5, 0.16, 0.14, 0, ROOF + 0.26, 6.9, redSteelMat);

    // Structural Floor Slabs for Level 1 (+4.2 m) & Level 2 (+7.7 m)
    addBox(struct, L, 0.24, W, 0, F1 + 0.12, 0, fibroWhiteMat, true, true);
    addBox(struct, L, 0.24, W, 0, F2 + 0.12, 0, fibroWhiteMat, true, true);

    // =========================================================================
    // LAYER 3: ENVELOPE — FIBRO-CEMENT PANELS, GLAZING & RENAU PHOTOMURAL
    // =========================================================================
    const envGrp = this.layerGroups.envelope;

    // Ground Floor Open Pilotis Porch: completely open on South & East! Only the solid rear North wall
    // (hosting Picasso's Guernica!) and Catalan brick West service core enclose the porch!
    addBox(envGrp, 18.6, F1 - 0.1, 0.32, -0.5, F1 / 2 + 0.15, -5.25, fibroWhiteMat, true, true);
    addBox(envGrp, 5.2, F1 - 0.1, 5.6, -11.2, F1 / 2 + 0.15, -2.5, catalanBrickMat, true, true);

    // Upper Two Stories (Y = F1 to ROOF): Prefabricated Corrugated Fibro-Cement Enclosure + Continuous Ribbon Windows!
    // South Main Street Facade (Z = +5.38 m):
    // Left half (X ∈ [-13.8, +2.0]) features Josep Renau’s bold Graphic Photomural billboard panel!
    addBox(envGrp, 16.0, ROOF - F1 - 0.2, 0.18, -5.8, (F1 + ROOF) / 2, 5.42, fibroWhiteMat);
    const renauMesh = new THREE.Mesh(new THREE.PlaneGeometry(15.2, 6.2), renauMat);
    renauMesh.position.set(-5.8, (F1 + ROOF) / 2, 5.54);
    envGrp.add(renauMesh);

    // Right half of South Facade (X ∈ [+2.2, +13.8]): Crisp Horizontal Ribbon Windows on Floor 1 & 2!
    addBox(envGrp, 11.6, 1.15, 0.18, 8.0, F1 + 0.65, 5.38, fibroWhiteMat);
    addBox(envGrp, 11.6, 1.25, 0.18, 8.0, F2 + 0.55, 5.38, fibroWhiteMat);
    addBox(envGrp, 11.4, 2.25, 0.06, 8.0, F1 + 2.38, 5.36, glassMat, false, false);
    addBox(envGrp, 11.4, 2.25, 0.06, 8.0, F2 + 2.30, 5.36, glassMat, false, false);
    for (let mx = 3.2; mx <= 13.4; mx += 1.7) {
      addBox(envGrp, 0.06, 2.3, 0.09, mx, F1 + 2.38, 5.38, darkIronMat);
      addBox(envGrp, 0.06, 2.3, 0.09, mx, F2 + 2.30, 5.38, darkIronMat);
    }

    // North Rear Wall & East/West End Walls on Upper 2 Floors
    addBox(envGrp, L, ROOF - F1, 0.22, 0, (F1 + ROOF) / 2, -5.38, fibroWhiteMat);
    addBox(envGrp, 0.22, ROOF - F1, W, 13.88, (F1 + ROOF) / 2, 0, fibroWhiteMat);
    // West flank glazed stairwell wall revealing Joan Miró's towering mural from outside!
    addBox(envGrp, 0.06, ROOF - F1 - 0.2, W - 0.4, -13.82, (F1 + ROOF) / 2, 0, glassMat, false, false);

    // =========================================================================
    // LAYER 4: PATIO — MEDITERRANEAN AUDITORIUM, TENSIONED AWNING & CHESTNUT TREE
    // =========================================================================
    const patio = this.layerGroups.patio;
    // Open-air Courtyard Plaza directly in front of the South Pilotis Porch (X ∈ [-14.0, +4.0], Z ∈ [+5.6, +18.2])
    addBox(patio, 18.4, 0.16, 12.6, -5.0, 0.08, 11.9, stonePlazaMat, false, true);
    // Low Catalan Brick Perimeter Wall framing the West & South-West edge of the Mediterranean patio!
    addBox(patio, 0.36, 2.6, 12.8, -14.0, 1.35, 11.8, catalanBrickMat, true, true);
    addBox(patio, 9.6, 1.4, 0.36, -9.2, 0.75, 18.1, catalanBrickMat, true, true);

    // Elevated Wooden Popular-Cinema / Cultural Stage & 4 Rows of Rationalist Patio Auditorium Benches!
    addBox(patio, 7.6, 0.48, 3.2, -9.2, 0.36, 16.0, oakMat, true, true);
    for (let r = 0; r < 4; r++) {
      addBox(patio, 8.8, 0.44, 0.45, -5.5, 0.34, 8.8 + r * 1.45, oakMat, true, true);
    }

    // Iconic Retractable Cream-Canvas Awning suspended on Red Steel Masts & Tension Cables over the Patio!
    const mastZ = 17.8;
    for (const mx of [-13.6, -6.5, 0.6]) {
      addBox(patio, 0.16, 6.2, 0.16, mx, 3.1, mastZ, redSteelMat);
      // Overhead steel tension cable connecting main building fascia (Z = 5.4, Y = 6.0) to patio mast top!
      addStrut(patio, new THREE.Vector3(mx, 6.1, 5.5), new THREE.Vector3(mx, 6.0, mastZ), 0.035, 0.035, darkIronMat);
    }
    // 5 Draped Canvas Awning Strips filtering Mediterranean/Parisian sunlight softly into the courtyard!
    for (let s = 0; s < 5; s++) {
      const sz = 7.0 + s * 2.15;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.06, 1.65), canvasAwningMat);
      strip.position.set(-6.5, 5.92, sz);
      strip.rotation.x = 0.08;
      strip.castShadow = true;
      strip.receiveShadow = true;
      patio.add(strip);
    }

    // The Preserved Mature Chestnut Tree woven gracefully into the East edge of the Patio!
    const treeRing = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.32, 20), catalanBrickMat);
    treeRing.position.set(2.8, 0.24, 13.8);
    patio.add(treeRing);
    patio.add(createCaldwellHoneyLocust(2.8, 13.8, 10.6, 877));

    // =========================================================================
    // LAYER 5: CIRCULATION — CANTILEVERED SW EXTERIOR STAIR & EAST EXIT RAMP!
    // =========================================================================
    const circ = this.layerGroups.circulation;

    // 1) Open Exterior Staircase climbing along the West flank up to Floor 1 (+4.2 m)
    const nSt = 20;
    for (let i = 0; i < nSt; i++) {
      const t = i / (nSt - 1);
      addBox(circ, 1.85, 0.08, 0.32, -15.2, 0.25 + t * (F1 - 0.25), 5.0 - t * 8.2, oakMat, true, true);
    }
    addStrut(circ, new THREE.Vector3(-16.1, 0.2, 5.0), new THREE.Vector3(-16.1, F1, -3.2), 0.22, 0.08, redSteelMat);
    addStrut(circ, new THREE.Vector3(-16.1, 1.25, 5.0), new THREE.Vector3(-16.1, F1 + 1.05, -3.2), 0.05, 0.05, darkIronMat);
    // Landing platform linking stair into Floor 1 gallery
    addBox(circ, 2.4, 0.20, 2.8, -15.1, F1 + 0.08, -4.4, fibroWhiteMat);

    // 2) Sweeping Exterior Cantilevered Exit Ramp descending smoothly from Level 2 (+7.7 m) along East flank!
    // Upper deck landing at (X = +15.2, Y = 7.7, Z = -3.8) descending gently southward to (X = +15.2, Y = 0.2, Z = +14.8)!
    const rampStart = new THREE.Vector3(15.2, F2 + 0.05, -3.8);
    const rampEnd = new THREE.Vector3(15.2, 0.22, 14.8);
    addStrut(circ, rampStart, rampEnd, 2.1, 0.24, fibroWhiteMat);
    // Slender red-oxide steel support stanchions + sleek white-and-steel ramp parapet rail!
    for (const frac of [0.25, 0.55, 0.82]) {
      const pt = new THREE.Vector3().lerpVectors(rampStart, rampEnd, frac);
      addBox(circ, 0.16, pt.y, 0.16, pt.x + 0.85, pt.y / 2, pt.z, redSteelMat);
    }
    addStrut(
      circ,
      rampStart.clone().add(new THREE.Vector3(1.02, 1.02, 0)),
      rampEnd.clone().add(new THREE.Vector3(1.02, 1.02, 0)),
      0.06, 0.06, darkIronMat,
    );
    addStrut(
      circ,
      rampStart.clone().add(new THREE.Vector3(-1.02, 1.02, 0)),
      rampEnd.clone().add(new THREE.Vector3(-1.02, 1.02, 0)),
      0.06, 0.06, darkIronMat,
    );

    // =========================================================================
    // LAYER 6: ARTWORKS — GUERNICA, CALDER MERCURY FOUNTAIN, MIRÓ & GONZÁLEZ!
    // =========================================================================
    const art = this.layerGroups.artworks;

    // 1) PABLO PICASSO’S GUERNICA (EXACT REAL SCALE: 7.77 m × 3.49 m!) anchoring the ground porch North wall!
    addBox(art, 7.95, 3.64, 0.10, -2.2, 2.22, -5.02, darkIronMat);
    const guernicaMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.77, 3.49), guernicaMat);
    guernicaMesh.position.set(-2.2, 2.22, -4.95);
    art.add(guernicaMesh);
    // Dedicated overhead museum track spotlight lighting Guernica gently
    const gLight = new THREE.PointLight('#fff0d2', 7.5, 16, 1.8);
    gLight.position.set(-2.2, 3.6, -2.6);
    art.add(gLight);
    this.porchLights.push(gLight);

    // 2) ALEXANDER CALDER’S MERCURY FOUNTAIN (directly in front of Guernica in the open porch!)
    const cx = -2.2, cz = 1.6;
    // Circular white concrete basin + shimmering liquid silver mercury mirror pool!
    const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.56, 36), fibroWhiteMat);
    basinOuter.position.set(cx, 0.42, cz);
    basinOuter.castShadow = true;
    basinOuter.receiveShadow = true;
    art.add(basinOuter);
    const mercuryPool = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.56, 0.10, 36), mercuryMat);
    mercuryPool.position.set(cx, 0.68, cz);
    art.add(mercuryPool);
    // Sculptural dark-iron vertical spout column + 3 cascading offset mercury trays + kinetic crimson paddle!
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.35, 14), darkIronMat);
    spout.position.set(cx - 0.55, 1.65, cz - 0.2);
    art.add(spout);
    for (let t = 0; t < 3; t++) {
      const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.52 - t * 0.08, 0.36, 0.12, 20), darkIronMat);
      tray.position.set(cx - 0.25 + t * 0.35, 2.25 - t * 0.52, cz);
      tray.rotation.z = -0.22;
      art.add(tray);
      // Liquid silver mercury ribbon falling into next basin
      addBox(art, 0.07, 0.58, 0.07, cx - 0.05 + t * 0.35, 1.92 - t * 0.52, cz, mercuryMat, false, false);
    }
    // Delicate suspended red-iron Calder mobile balancing rod & abstract blade!
    addStrut(art, new THREE.Vector3(cx - 0.55, 2.75, cz - 0.2), new THREE.Vector3(cx + 0.95, 2.62, cz + 0.35), 0.03, 0.03, darkIronMat);
    const paddle = new THREE.Mesh(new THREE.CircleGeometry(0.32, 16), redSteelMat);
    paddle.material.side = THREE.DoubleSide;
    paddle.position.set(cx + 0.95, 2.42, cz + 0.35);
    art.add(paddle);

    // 3) JOAN MIRÓ’S «EL SEGADOR» (THE REAPER) monumental mural facing West through the glazed stairwell!
    const miroMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 5.4), miroMat);
    miroMesh.rotation.y = -Math.PI / 2;
    miroMesh.position.set(-11.4, F1 + 3.4, -0.5);
    art.add(miroMesh);

    // 4) JULIO GONZÁLEZ’S «LA MONTSERRAT» iron sculpture guarding the East porch entry!
    const gx = 6.2, gz = 3.2;
    addBox(art, 0.9, 0.72, 0.9, gx, 0.56, gz, stonePlazaMat);
    addBox(art, 0.42, 1.48, 0.36, gx, 1.66, gz, darkIronMat);
    const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), darkIronMat);
    gHead.position.set(gx, 2.52, gz);
    art.add(gHead);

    // =========================================================================
    // LAYER 7: INTERIOR — 1ST & 2ND FLOOR GALLERIES, PARTITIONS & LIGHTING
    // =========================================================================
    const interior = this.layerGroups.interior;
    // Movable exhibition partitions & vitrines across Levels 1 & 2
    for (const fy of [F1 + 0.24, F2 + 0.24]) {
      for (const px of [-6.5, 0.5, 7.5]) {
        addBox(interior, 0.16, 2.8, 5.8, px, fy + 1.4, -0.6, fibroWhiteMat, true, true);
      }
      addBox(interior, 16.0, 0.10, 0.45, 2.0, fy + 3.15, 1.2, this.glowMat, false, false);
      const pl = new THREE.PointLight('#ffe0a2', 6.5, 22, 1.8);
      pl.position.set(4.0, fy + 2.5, 1.2);
      interior.add(pl);
      this.porchLights.push(pl);
    }

    // Separate pavilion layers from the 165 m site plane so SectionBox wraps ONLY the Republic Pavilion!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'republic-pavilion-1937-building';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing inside the shaded porch observing Guernica & Calder's Mercury Fountain
    this.scaleFigure = createHumanScaleFigure(1.8, 0.22, 2.4);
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

  /** Rationalist Tectonic Exploded View: patio → red steel skeleton → artworks → interior → exterior stair/ramp → fibro-cement & Renau facade! */
  setExploded(v: number) {
    this.layerGroups.patio.position.set(0, 0, v * 3.2);
    this.layerGroups.structure.position.set(0, 0, 0);
    this.layerGroups.artworks.position.set(0, v * 1.4, 0);
    this.layerGroups.interior.position.set(0, v * 3.8, 0);
    this.layerGroups.circulation.position.set(v * 3.5, v * 2.2, 0);
    this.layerGroups.envelope.position.set(0, v * 6.8, v * 2.0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      // Begin walk inside the shaded pilotis porch facing Guernica & Calder's Mercury Fountain!
      this.camera.position.set(5.5, 1.82, 7.2);
      this.controls.target.set(-2.5, 2.1, -2.5);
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
      target: new THREE.Vector3(...(target ?? [-1.5, 4.8, 1.5])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowMat.emissiveIntensity = 1.2 + dusk * 2.0;
    for (const pl of this.porchLights) {
      pl.intensity = 6.5 + dusk * 14.0;
    }
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(14.5, 8.8, 34.5),
      target: new THREE.Vector3(0.5, 5.2, 2.5),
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

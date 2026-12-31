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
 * Casa da Música, Porto (1999–2005)
 * Architects: Rem Koolhaas / OMA · Structural Engineer: Cecil Balmond / Arup
 * Site: Avenida da Boavista 604–610, Rotunda da Boavista, Porto (41.1589° N, -8.6307° W)
 *
 * Authentic Crystalline Folded-Plate Polyhedron & Through-Pierced Concert Hall Reconstruction:
 * - Sculptural self-supporting 40 cm white architectural-concrete polyhedron (52 × 42 × 39.5 m)
 *   poised like a crystalline meteorite atop a vast undulating Roman travertine public plateau.
 * - Monumental 1,238-seat shoebox Grand Auditorium (Sala Suggia) slicing straight through the
 *   faceted concrete shell from East to West, closed at both opposing ends by colossal 3D sinusoidal
 *   corrugated acoustic glass walls that visually fuse symphonic concerts with Porto’s urban skyline.
 * - Surreal Sala Suggia interior walls clad in giant gold-leaf embossed wood-grain acoustic plywood,
 *   raked auditorium seating tiers, warm blonde-wood symphony stage & suspended acoustic canopy.
 * - Spiraling public foyer promenade climbing the triangular voids between the angled shell and the
 *   auditorium box, plus the celebrated hand-painted blue-and-white Portuguese Azulejo VIP Room.
 * - Rotunda da Boavista circular park & Peninsular War obelisk monument directly East of the plaza.
 */

export const CASA_MUSICA_LAYERS: ArchvizLayerDef[] = [
  { key: 'site', es: '01 · Rotunda da Boavista, Monumento Peninsular y Oporto', en: '01 · Rotunda da Boavista, Peninsular War Column & Porto context' },
  { key: 'travertinePlaza', es: '02 · Plaza urbana ondulada en travertino romano y escalinata', en: '02 · Undulating Roman travertine urban plaza & grand entry stair' },
  { key: 'facetedShell', es: '03 · Cáscara portante poliedro en hormigón blanco (40 cm · Arup)', en: '03 · Load-bearing 40 cm white-concrete folded polyhedron (Arup)' },
  { key: 'corrugatedGlass', es: '04 · Grandes ventanales pasantes de vidrio ondulado acústico', en: '04 · Giant opposing 3D sinusoidal corrugated acoustic glass walls' },
  { key: 'suggiaHall', es: '05 · Sala Suggia (1.238 plazas): madera en pan de oro y escenario', en: '05 · Sala Suggia (1,238 seats): gold-leaf wood-grain walls & stage' },
  { key: 'azulejoRoom', es: '06 · Sala VIP en azulejos portugueses azules y cubiertas interiores', en: '06 · Portuguese blue-and-white Azulejo VIP Room & upper lounges' },
  { key: 'promenade', es: '07 · Recorrido público en espiral, escaleras y vestíbulos angulares', en: '07 · Spiraling public foyer stairs, balconies & angular lobbies' },
];

export const CASA_MUSICA_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'boavista-meteorite',
    labelEs: 'El poliedro blanco sobre la plaza ondulada de travertino (3/4)',
    labelEn: 'White concrete polyhedron on its undulating travertine plaza (3/4)',
    pos: [64, 24, 58],
    lookAt: [0, 17, 0],
    detailEs: 'Obra icónica de Rem Koolhaas (OMA) y Cecil Balmond (Arup): una cáscara monolítica facetada de hormigón blanco de 40 cm posada como un meteorito cristalino sobre el travertino ondulado de Boavista.',
    detailEn: 'Landmark by Rem Koolhaas (OMA) & Cecil Balmond (Arup): a folded 40 cm white-concrete polyhedron poised like a crystalline meteorite atop Boavista’s undulating travertine landscape.',
  },
  {
    id: 'corrugated-window',
    labelEs: 'Gran ventanal de vidrio ondulado hacia la Rotunda da Boavista',
    labelEn: 'Colossal corrugated acoustic glass window facing Rotunda da Boavista',
    pos: [48, 19, 10],
    lookAt: [4, 18.5, 0],
    detailEs: 'Rompiendo el hermetismo de la sala sinfónica tradicional, la caja acústica perfora el poliedro de extremo a extremo cerrándose con gigantescas láminas de vidrio ondulado que conectan música y ciudad.',
    detailEn: 'Breaking the closed concert-hall bunker tradition, the rectangular shoebox auditorium pierces end-to-end through the shell behind towering sinusoidal corrugated acoustic glass.',
  },
  {
    id: 'suggia-interior',
    labelEs: 'Sala Suggia: pan de oro sobre veta de madera y doble ventana urbana',
    labelEn: 'Sala Suggia interior: gold-leaf embossed wood walls & city backdrop',
    pos: [-18.5, 17.2, 0.0],
    lookAt: [14.0, 15.6, 0.0],
    detailEs: 'Auditorio principal de 1.238 plazas con acústica de «caja de zapatos» clásica: sus muros laterales exhiben un bajorrelieve gigante de veta de madera revestido en pan de oro frente al ventanal de Boavista.',
    detailEn: '1,238-seat classic shoebox concert hall whose flanks feature surreal super-scaled wood-grain relief plywood embossed in gold leaf, opening straight onto the city horizon.',
  },
  {
    id: 'entry-stair',
    labelEs: 'Gran escalinata ceremonial y voladizo escultórico de hormigón (1,70 m)',
    labelEn: 'Grand travertine entry stair beneath the concrete overhang (1.70 m)',
    pos: [22, 3.8, 36],
    lookAt: [4, 10.5, 8],
    detailEs: 'Desde la plaza pública ondulada de travertino, una escalinata monumental asciende bajo los pliegues inclinados de hormigón blanco hacia el vestíbulo excavado en el corazón del volumen.',
    detailEn: 'Rising cleanly off the undulating public travertine plaza, a monumental open staircase ascends beneath the cantilevered white-concrete cliffs straight into the building’s core.',
  },
  {
    id: 'azulejo-vip',
    labelEs: 'Sala VIP: azulejos tradicionales portugueses azul cobalto sobre la sala',
    labelEn: 'VIP Room: traditional cobalt-blue Portuguese azulejos overlooking the hall',
    pos: [-4.5, 22.8, -14.8],
    lookAt: [4.5, 18.8, -10.0],
    detailEs: 'Diálogo irónico y afectuoso de OMA con la memoria local de Oporto: la Sala VIP reviste todas sus paredes de azulejos cerámicos pintados a mano en azul y blanco mirando hacia la Sala Suggia.',
    detailEn: 'OMA’s witty homage to Porto’s craft heritage: the elevated VIP lounge wraps its faceted walls in hand-painted cobalt-blue and white Portuguese azulejo tiles peering into Sala Suggia.',
  },
  {
    id: 'west-cliff',
    labelEs: 'Fachada oeste: equilibrio estructural y segundo gran ventanal pasante',
    labelEn: 'West faceted facade: structural cantilever & opposing glazed window',
    pos: [-64, 22, -46],
    lookAt: [0, 17, 0],
    detailEs: 'En el alzado posterior, los pliegues inclinados del poliedro trabajan como una viga-cáscara tridimensional sin pilares intermedios, abriendo la segunda gran ventana ondulada hacia el Atlántico.',
    detailEn: 'On the rear elevation, the tilted concrete facets act as a column-free 3D folded structural shell opening the opposing corrugated glass window toward western Porto.',
  },
  {
    id: 'aerial-boavista',
    labelEs: 'Vista aérea: diálogo del poliedro con la Rotunda da Boavista',
    labelEn: 'Aerial view: dialogue between the polyhedron & Rotunda da Boavista',
    pos: [58, 72, 74],
    lookAt: [12, 12, 0],
    detailEs: 'En vez de imitar el anillo neoclásico de la Rotunda da Boavista, Rem Koolhaas planta un objeto autónomo exento sobre una plaza peatonal que cose el parque circular con el barrio vecino.',
    detailEn: 'Rather than closing the historic ring of Rotunda da Boavista, Rem Koolhaas anchors a solitary autonomous polyhedron on a continuous travertine stage bridging park and city.',
  },
];

/** 1024px Giant Gold-Leaf Embossed Wood-Grain Acoustic Plywood PBR (Signature Sala Suggia Walls!) */
function createGoldWoodAcousticPbr(): THREE.MeshStandardMaterial {
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  // Rich burnished architectural gold-leaf base
  ctx.fillStyle = '#c89e42';
  ctx.fillRect(0, 0, S, S);
  // Oversized surreal undulating wood-grain growth rings embossed across the gold plywood!
  for (let i = 0; i < 48; i++) {
    const y0 = (i / 48) * S;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(116,74,18,0.48)' : 'rgba(255,236,162,0.34)';
    ctx.lineWidth = 5 + (i % 4) * 3;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 0; x <= S; x += 32) {
      const wave =
        Math.sin(x * 0.008 + i * 0.28) * 38 +
        Math.cos(x * 0.017 - i * 0.14) * 18;
      ctx.lineTo(x, y0 + wave);
    }
    ctx.stroke();
  }
  // Vertical acoustic plywood panel joints
  ctx.strokeStyle = 'rgba(72,44,10,0.45)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= S; x += 256) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke();
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1.5);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.30, metalness: 0.72, envMapIntensity: 1.4 });
}

/** 1024px Hand-Painted Cobalt-Blue & White Portuguese Azulejos PBR (Casa da Música VIP Room!) */
function createPortugueseAzulejoPbr(): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f2f4f7';
  ctx.fillRect(0, 0, S, S);
  const n = 8, sz = S / n;
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      const x = col * sz, y = r * sz;
      // Traditional Baroque Porto blue-and-white floral/diamond rosette motif per tile!
      ctx.strokeStyle = '#1e4b8f';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 2, y + 2, sz - 4, sz - 4);
      ctx.beginPath();
      ctx.arc(x + sz / 2, y + sz / 2, sz * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(30,75,143,0.45)';
      ctx.beginPath();
      ctx.moveTo(x + sz / 2, y + 8);
      ctx.lineTo(x + sz - 8, y + sz / 2);
      ctx.lineTo(x + sz / 2, y + sz - 8);
      ctx.lineTo(x + 8, y + sz / 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1a3f7a';
      ctx.beginPath(); ctx.arc(x + sz / 2, y + sz / 2, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.16, metalness: 0.10, envMapIntensity: 1.35 });
}

/** Build a True 3D Sinusoidal Corrugated Acoustic Glass Curtain Wall (Spanning widthZ × heightY at plane x!) */
function createCorrugatedGlassWall(
  widthZ: number,
  heightY: number,
  xPos: number,
  mat: THREE.Material,
): THREE.Mesh {
  const segs = 44;
  const geo = new THREE.PlaneGeometry(widthZ, heightY, segs, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i);
    // Bold rhythmic 3D architectural glass corrugation waves (amplitude 0.42 m!)
    pos.setZ(i, Math.sin((u / widthZ) * Math.PI * 16) * 0.42);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.y = Math.PI / 2;
  mesh.position.set(xPos, heightY / 2, 0);
  return mesh;
}

export class CasaMusicaScene implements ArchvizSceneController {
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
  private hallLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 44, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#25364a');
    this.scene.fog = new THREE.FogExp2('#c4d2de', 0.0012);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.25, 760);
    this.camera.position.set(64, 24, 58);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 17, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 240;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.96,
      shadowMapSize: 2048,
      sunIntensity: 2.95,
      envIntensity: 0.74,
    });
    this.env.sunLight.position.set(68, 84, 62);
    this.env.sunLight.shadow.camera.left = -66;
    this.env.sunLight.shadow.camera.right = 66;
    this.env.sunLight.shadow.camera.top = 62;
    this.env.sunLight.shadow.camera.bottom = -46;
    this.env.sunLight.shadow.camera.far = 260;
    this.env.sunLight.shadow.camera.updateProjectionMatrix();

    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);
    this.scene.add(buildSkyDome('berlin-morning'));

    for (const def of CASA_MUSICA_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // Authentic Porto OMA Material Palette (Bright White Concrete, Undulating Roman Travertine, Gold-Leaf Wood, Corrugated Glass, Cobalt Azulejos!)
    const whiteConcreteMat = pbrArchConcrete({ base: '#eeebe4', repeatX: 4, repeatY: 3, roughness: 0.76, tieHoles: true, seed: 2201 });
    const travertineMat = pbrRomanTravertine({ repeatX: 20, repeatY: 16, seed: 2202 });
    const goldWoodMat = createGoldWoodAcousticPbr();
    const azulejoMat = createPortugueseAzulejoPbr();
    const stageWoodMat = new THREE.MeshStandardMaterial({ color: '#c49d68', roughness: 0.44, metalness: 0.05 });
    const seatCrimsonMat = new THREE.MeshStandardMaterial({ color: '#6b2226', roughness: 0.82 });
    const alumMat = pbrMiesSteel({ color: '#c2c8ce', repeatX: 2, repeatY: 2, roughness: 0.28, metalness: 0.86, seed: 2203 });
    const darkSteelMat = pbrMiesSteel({ color: '#22262b', repeatX: 2, repeatY: 2, roughness: 0.36, metalness: 0.78, seed: 2204 });
    const asphaltMat = pbrChicagoAsphalt({ repeatX: 18, repeatY: 18, seed: 2205 });
    const lawnMat = pbrPrairieLawn({ repeatX: 14, repeatY: 14, seed: 2206 });
    const clearGlassMat = pbrClearPlateGlass();
    const corrGlassMat = new THREE.MeshStandardMaterial({
      color: '#9ec4ce',
      roughness: 0.12,
      metalness: 0.32,
      transparent: true,
      opacity: 0.46,
      side: THREE.DoubleSide,
      envMapIntensity: 1.65,
    });
    this.glowMat = new THREE.MeshStandardMaterial({
      color: '#fff4d4',
      emissive: new THREE.Color('#ffd688'),
      emissiveIntensity: 1.5,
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

    // =========================================================================
    // LAYER 1: SITE — ROTUNDA DA BOAVISTA, PENINSULAR WAR COLUMN & PORTO FABRIC
    // =========================================================================
    const site = this.layerGroups.site;
    const satBase = attachGeoreferencedBasePlane(this.scene, 'casa-da-musica');
    if (satBase) site.add(satBase);

    // Avenida da Boavista & Porto urban asphalt plateau
    addBox(site, 320, 0.30, 320, 0, -0.18, 0, asphaltMat, false, true);

    // ICONIC ROTUNDA DA BOAVISTA CIRCULAR PARK directly East (+X = +108 m)!
    const rotLawn = new THREE.Mesh(new THREE.CylinderGeometry(42, 42, 0.28, 40), lawnMat);
    rotLawn.position.set(108, 0.04, 0);
    rotLawn.receiveShadow = true;
    site.add(rotLawn);
    // Monumento aos Heróis da Guerra Peninsular rising 45 m in the heart of Rotunda da Boavista!
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 7.2, 6.0, 12), travertineMat);
    ped.position.set(108, 3.0, 0);
    site.add(ped);
    const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.5, 34.0, 12), travertineMat);
    obelisk.position.set(108, 22.0, 0);
    obelisk.castShadow = true;
    site.add(obelisk);
    const lionTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 2.0), darkSteelMat);
    lionTop.position.set(108, 40.2, 0);
    site.add(lionTop);

    // Radial park trees ringing Rotunda da Boavista & flanking Avenida da Boavista
    for (let a = 0; a < 10; a++) {
      const ang = (a / 10) * Math.PI * 2;
      site.add(createCaldwellHoneyLocust(108 + Math.cos(ang) * 32, Math.sin(ang) * 32, 11.4, 2230 + a));
    }

    // Surrounding Porto Boavista Urban Residential Blocks (kept far back beyond the plaza!)
    const portoBlockMat = pbrArchConcrete({ base: '#c9c2b6', repeatX: 6, repeatY: 4, roughness: 0.85, tieHoles: false, seed: 2210 });
    addBox(site, 44, 26, 26, -24, 13, -84, portoBlockMat, true, true);
    addBox(site, 42, 28, 26, 36, 14, -84, portoBlockMat, true, true);
    addBox(site, 46, 24, 26, -18, 12, 86, portoBlockMat, true, true);
    addBox(site, 36, 22, 48, -96, 11, -12, portoBlockMat, true, true);

    // =========================================================================
    // LAYER 2: UNDULATING ROMAN TRAVERTINE PUBLIC PLAZA & GRAND ENTRY STAIR!
    // =========================================================================
    const plaza = this.layerGroups.travertinePlaza;
    // Sculpted undulating Roman travertine plateau (106 × 86 m) curving smoothly up along its edges like a stone dune!
    const pGeo = new THREE.PlaneGeometry(106, 86, 44, 36);
    pGeo.rotateX(-Math.PI / 2);
    const pPos = pGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const px = pPos.getX(i), pz = pPos.getZ(i);
      const dist = Math.hypot(px * 0.85, pz * 1.05);
      // Flat central crystalline datum under Casa da Música (r < 26 m), smoothly sweeping into skateable Boavista dunes outside!
      const t = Math.max(0, Math.min(1, (dist - 24) / 22));
      const wave = t * (Math.sin(px * 0.065) * 0.95 + Math.cos(pz * 0.075) * 0.85 + 1.15);
      // Taper cleanly back down to street datum at outer border (dist > 44)
      const edgeFade = 1 - Math.max(0, Math.min(1, (dist - 40) / 14));
      pPos.setY(i, 0.45 + wave * edgeFade);
    }
    pGeo.computeVertexNormals();
    const plazaMesh = new THREE.Mesh(pGeo, travertineMat);
    plazaMesh.receiveShadow = true;
    plazaMesh.castShadow = true;
    plaza.add(plazaMesh);

    // Crisp travertine base slab edge & Monumental Open Diagonal Entry Staircase climbing into the East-South cliff!
    addBox(plaza, 106.2, 0.55, 86.2, 0, 0.16, 0, travertineMat, false, true);
    for (let s = 0; s < 16; s++) {
      addBox(plaza, 7.6, 0.24, 0.55, 16.0 - s * 0.30, 0.58 + s * 0.24, 21.5 - s * 0.48, travertineMat, true, true);
    }

    // =========================================================================
    // LAYER 3: LOAD-BEARING 40 CM WHITE-CONCRETE FOLDED POLYHEDRON SHELL (OMA / ARUP!)
    //   True asymmetric faceted crystalline cross-section in Y-Z extruded along X ∈ [-25.5, +25.5] (51.0 m)
    //   WITH THE HUGE 21.6 × 16.2 m THROUGH-PIERCED SHOEBOX AUDITORIUM CUTOUT CARVED RIGHT THROUGH IT!!
    // =========================================================================
    const shell = this.layerGroups.facetedShell;
    const SHELL_LEN = 51.0; // X ∈ [-25.5, +25.5]

    // 1) Define the iconic asymmetric Casa da Música faceted polygon silhouette in the Z–Y plane (Width ~43 m, Height ~39.5 m)!
    //    Pinched base touching the travertine plaza -> dramatically overhanging faceted flanks -> folded pitched diamond crown!
    const outerPoly: [number, number][] = [
      [-14.5, 0.4],   // Bottom North-base pinch
      [-21.5, 13.5],  // Dramatic cantilevered North belly facet
      [-18.2, 29.8],  // Upper angled North shoulder facet
      [-4.2, 39.2],   // Sharp asymmetric folded crystalline apex!
      [14.8, 34.4],   // Sloping South-East high roof ridge
      [22.4, 21.0],   // Dramatic overhanging South-East faceted cliff!
      [15.2, 0.4],    // Bottom South-base pinch
    ];

    // 2) Carve the HUGE THROUGH-PIERCED SHOEBOX GRAND AUDITORIUM HOLE (Z ∈ [-10.8, +10.8], Y ∈ [10.0, 26.2]) cleanly out of the cross-section!
    const shellShape = new THREE.Shape();
    shellShape.moveTo(outerPoly[0][0], outerPoly[0][1]);
    for (let i = 1; i < outerPoly.length; i++) {
      shellShape.lineTo(outerPoly[i][0], outerPoly[i][1]);
    }
    shellShape.closePath();

    const hallHole = new THREE.Path();
    hallHole.moveTo(-10.8, 10.0);
    hallHole.lineTo(10.8, 10.0);
    hallHole.lineTo(10.8, 26.2);
    hallHole.lineTo(-10.8, 26.2);
    hallHole.closePath();
    shellShape.holes.push(hallHole);

    // Extrude the sculpted crystalline folded shell cleanly along X (with flat faceted shading for razor OMA creases!)
    const shellGeo = new THREE.ExtrudeGeometry(shellShape, {
      depth: SHELL_LEN,
      bevelEnabled: false,
    });
    // Rotate so cross-section is in Z-Y plane and extrusion runs along X ∈ [-25.5, +25.5]!
    shellGeo.translate(0, 0, -SHELL_LEN / 2);
    shellGeo.rotateY(Math.PI / 2);
    shellGeo.computeVertexNormals();
    const shellMesh = new THREE.Mesh(shellGeo, whiteConcreteMat);
    shellMesh.castShadow = true;
    shellMesh.receiveShadow = true;
    shell.add(shellMesh);

    // 3) Crisp Architectural Recessed Faceted Foyer & Restaurant Glazed Apertures aligned cleanly to the folded white-concrete facets!
    //    South lower facet: (15.2, 0.4) -> (22.4, 21.0) => dx_z = +7.2, dy = +20.6 => tilt angle = +atan2(7.2, 20.6) = +0.336 rad!
    //    South upper facet: (22.4, 21.0) -> (14.8, 34.4) => dx_z = -7.6, dy = +13.4 => tilt angle = -atan2(7.6, 13.4) = -0.516 rad!
    //    North upper facet: (-21.5, 13.5) -> (-18.2, 29.8) => dx_z = +3.3, dy = +16.3 => tilt angle = +atan2(3.3, 16.3) = +0.200 rad!
    for (const [wx, wy, wz, ww, wh, rotX] of [
      [-10.0, 26.8, 19.0, 11.2, 5.4, -0.516],
      [9.5, 12.6, 19.4, 10.4, 5.2, 0.336],
      [-8.0, 22.0, -19.8, 11.0, 5.6, 0.200],
      [10.0, 16.0, -20.8, 9.6, 4.8, 0.200],
    ] as [number, number, number, number, number, number][]) {
      const fWin = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, 0.55), darkSteelMat);
      fWin.position.set(wx, wy, wz);
      fWin.rotation.x = rotX;
      shell.add(fWin);
      const fGl = new THREE.Mesh(new THREE.BoxGeometry(ww - 0.36, wh - 0.36, 0.62), clearGlassMat);
      fGl.position.set(wx, wy, wz);
      fGl.rotation.x = rotX;
      shell.add(fGl);
    }

    // =========================================================================
    // LAYER 4: GIANT OPPOSING 3D SINUSOIDAL CORRUGATED ACOUSTIC GLASS WALLS!
    //   Closing BOTH opposing 21.6 × 16.2 m ends of Sala Suggia (X = +25.0 & X = -25.0)!
    // =========================================================================
    const cgGrp = this.layerGroups.corrugatedGlass;
    for (const side of [-1, 1]) {
      const gx = side * (SHELL_LEN / 2 - 0.6);
      const waveWall = createCorrugatedGlassWall(21.5, 16.1, gx, corrGlassMat);
      waveWall.position.y = 10.0 + 16.1 / 2;
      cgGrp.add(waveWall);
      // Slim tensioned brushed-aluminum horizontal wind-girts bracing the giant corrugated glass sheets!
      for (const ty of [13.2, 16.8, 20.4, 23.8]) {
        addBox(cgGrp, 0.24, 0.14, 21.6, gx, ty, 0, alumMat, true, false);
      }
      // Crisp dark perimeter frame collar sealing the glass into the 40 cm white-concrete portal
      addBox(cgGrp, 0.48, 0.28, 21.8, gx, 10.05, 0, darkSteelMat);
      addBox(cgGrp, 0.48, 0.28, 21.8, gx, 26.15, 0, darkSteelMat);
      addBox(cgGrp, 0.48, 16.2, 0.28, gx, 18.1, -10.8, darkSteelMat);
      addBox(cgGrp, 0.48, 16.2, 0.28, gx, 18.1, 10.8, darkSteelMat);
    }

    // =========================================================================
    // LAYER 5: SALA SUGGIA GRAND AUDITORIUM (1,238 SEATS — GOLD-LEAF WOOD WALLS!)
    //   Piercing right through the heart of the polyhedron (X ∈ [-24.5, +24.5], Z ∈ [-10.7, +10.7], Y ∈ [10.0, 26.2])!
    // =========================================================================
    const hall = this.layerGroups.suggiaHall;
    // Surreal Oversized Gold-Leaf Wood-Grain Acoustic Plywood Side Walls (North Z=-10.6 & South Z=+10.6)!
    addBox(hall, SHELL_LEN - 1.4, 15.9, 0.24, 0, 18.1, -10.62, goldWoodMat, true, true);
    addBox(hall, SHELL_LEN - 1.4, 15.9, 0.24, 0, 18.1, 10.62, goldWoodMat, true, true);
    // Warm blonde-wood Symphony Orchestra Stage Deck at the East Rotunda da Boavista end (X ∈ [+8.0, +23.5])!
    addBox(hall, 16.0, 1.15, 20.8, 15.8, 10.62, 0, stageWoodMat, true, true);
    // Terraced Raked Auditorium Seating Tiers climbing cleanly toward the West window (1,238-seat shoebox profile!)
    for (let row = 0; row < 18; row++) {
      const rx = 5.5 - row * 1.62;
      const ry = 10.45 + row * 0.34;
      addBox(hall, 1.55, 0.32, 19.6, rx, ry, 0, stageWoodMat, true, true);
      addBox(hall, 0.72, 0.62, 18.4, rx - 0.15, ry + 0.45, 0, seatCrimsonMat, true, true);
    }
    // Iconic Sculptural Pipe Organ Arrays mounted symmetrically high on both gold-leaf side walls!
    for (const side of [-1, 1]) {
      addBox(hall, 9.6, 5.4, 0.95, 13.5, 19.8, side * 10.0, alumMat, true, true);
      for (let p = 0; p < 14; p++) {
        const pipeH = 2.8 + Math.sin((p / 13) * Math.PI) * 2.2;
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, pipeH, 10), alumMat);
        pipe.position.set(9.4 + p * 0.62, 19.8, side * 9.45);
        hall.add(pipe);
      }
    }
    // Suspended Floating Acoustic Ceiling Canopy Clouds & Warm Symphonic Concert Lighting!
    for (const cx of [-14, -2, 10, 20]) {
      addBox(hall, 9.2, 0.24, 15.5, cx, 24.4, 0, alumMat, false, true);
      addBox(hall, 8.6, 0.10, 14.8, cx, 24.22, 0, this.glowMat, false, false);
    }
    for (const lx of [-14, 0, 14]) {
      const pl = new THREE.PointLight('#ffe2a2', 16.0, 36, 1.6);
      pl.position.set(lx, 21.8, 0);
      hall.add(pl);
      this.hallLights.push(pl);
    }

    // =========================================================================
    // LAYER 6: PORTUGUESE COBALT-BLUE AZULEJO VIP ROOM OVERLOOKING SALA SUGGIA!
    //   Nestled in the upper North triangular void (Z ∈ [-17.5, -10.8], Y ∈ [19.5, 25.5])!
    // =========================================================================
    const vip = this.layerGroups.azulejoRoom;
    // Traditional hand-painted cobalt-blue & white Portuguese Azulejo tiled walls & floor!
    addBox(vip, 16.0, 0.22, 6.4, 0, 19.6, -14.2, travertineMat, true, true);
    addBox(vip, 16.0, 5.4, 0.20, 0, 22.3, -17.3, azulejoMat, true, true);
    addBox(vip, 0.20, 5.4, 6.4, -7.9, 22.3, -14.2, azulejoMat, true, true);
    addBox(vip, 0.20, 5.4, 6.4, 7.9, 22.3, -14.2, azulejoMat, true, true);
    // Interior panoramic glass slot peering straight from the Azulejo VIP Room into gold-leaf Sala Suggia!
    addBox(vip, 12.0, 3.8, 0.14, 0, 21.8, -10.85, clearGlassMat, false, false);
    const vipPl = new THREE.PointLight('#e8f0ff', 10.0, 16, 1.6);
    vipPl.position.set(0, 24.4, -14.2);
    vip.add(vipPl);
    this.hallLights.push(vipPl);

    // =========================================================================
    // LAYER 7: SPIRALING PUBLIC FOYER PROMENADE & BRUSHED-ALUMINUM STAIRS
    // =========================================================================
    const prom = this.layerGroups.promenade;
    // Main Lower Foyer Lobby Floor beneath Sala Suggia (Y = 4.6 m, connecting the grand entry stair!)
    addBox(prom, 38.0, 0.28, 28.0, 0, 4.6, 0, travertineMat, true, true);
    // Dramatic Brushed-Aluminum & Travertine Spiral Promenade Flights wrapping up South & North voids!
    for (let s = 0; s < 18; s++) {
      addBox(prom, 3.2, 0.18, 0.45, -14.0 + s * 0.55, 5.0 + s * 0.45, 13.5, alumMat, true, true);
      addBox(prom, 3.2, 0.18, 0.45, 14.0 - s * 0.55, 12.0 + s * 0.45, -13.5, alumMat, true, true);
    }
    // Lower Foyer Reception Counter & Warm Architectural Wash Light
    addBox(prom, 8.0, 1.05, 1.4, 4.0, 5.25, 4.0, alumMat, true, true);
    const foyPl = new THREE.PointLight('#ffe8be', 12.0, 26, 1.65);
    foyPl.position.set(2.0, 8.6, 4.0);
    prom.add(foyPl);
    this.hallLights.push(foyPl);

    // Separate Rotunda da Boavista Site from Casa da Música + Travertine Plaza so SectionBox slices ONLY OMA's monument!
    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'casa-da-musica-porto';
    for (const [key, g] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(g);
      else buildingGroup.add(g);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    // Human scale figure standing on the undulating Roman travertine plaza before the grand entry stair (1.75 m)
    this.scaleFigure = createHumanScaleFigure(20.5, 0.65, 25.0);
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

  /** Dramatic OMA Diagrammatic Exploded View separating the faceted white concrete shell from the gold shoebox auditorium! */
  setExploded(v: number) {
    this.layerGroups.travertinePlaza.position.set(0, 0, 0);
    this.layerGroups.facetedShell.position.set(0, v * 16.0, 0);
    this.layerGroups.corrugatedGlass.position.set(v * 14.0, v * 4.0, 0);
    this.layerGroups.suggiaHall.position.set(0, v * 4.0, 0);
    this.layerGroups.azulejoRoom.position.set(0, v * 8.0, -v * 14.0);
    this.layerGroups.promenade.position.set(0, 0, v * 12.0);
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(24, 2.5, 32);
      this.controls.target.set(0, 14, 0);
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
      target: new THREE.Vector3(...(target ?? [0, 17, 0])),
    };
  }

  setSunAngle(hourNorm: number) {
    this.env.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowMat.emissiveIntensity = 1.45 + dusk * 2.4;
    for (const pl of this.hallLights) pl.intensity = 14.0 + dusk * 22.0;
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(64, 24, 58),
      target: new THREE.Vector3(0, 17, 0),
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
        this.camera.position.y = 2.5;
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

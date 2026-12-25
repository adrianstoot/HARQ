import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { setupPhysicalEnvironment, type EnvironmentHandle } from '@/core/EnvironmentSetup';
import { createPostFX, type PostFXHandle } from '@/core/PostFX';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import {
  buildSkyDome,
  createHorizonApron,
  createHumanScaleFigure,
  pbrGildedGold,
  pbrGranite,
  pbrSandstone,
  pbrStonePlaza,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Sainte-Chapelle, Paris (attr. Pierre de Montreuil, 1242–1248).
 * Rayonnant Gothic jewel-box reliquary (36 × 17 m · upper chapel H = 20.5 m · 618 m² stained glass):
 *  - Lower vaulted limestone chapel (Chapelle Basse) & double-tier west porch
 *  - Soaring upper stained-glass cage (ruby, sapphire & gold lancets + stone bar tracery)
 *  - Slender stepped exterior buttresses crowned with Gothic pinnacles (no heavy flying buttresses!)
 *  - Glowing Flamboyant West Rose Window (Ø 9 m) framed between twin octagonal spire turrets
 *  - Steep dark Parisian slate roof, golden cresting ridge & needle spire Flèche
 */

export const SAINTE_CHAPELLE_LAYERS: ArchvizLayerDef[] = [
  { key: 'plaza', es: 'Cour du Palais (Île de la Cité)', en: 'Cour du Palais forecourt' },
  { key: 'lower', es: 'Capilla Baja (Chapelle Basse)', en: 'Lower chapel base' },
  { key: 'glass', es: 'Caja de vidrieras (618 m²)', en: 'Stained-glass cage (618 m²)' },
  { key: 'buttresses', es: 'Contrafuertes y pináculos', en: 'Buttresses & pinnacles' },
  { key: 'west_front', es: 'Fachada oeste y rosetón', en: 'West front & rose window' },
  { key: 'roof_fleche', es: 'Cubierta de pizarra y aguja', en: 'Slate roof & gilded flèche' },
];

export const SAINTE_CHAPELLE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'glass_cage',
    labelEs: 'Muro desmaterializado (618 m² vidrio)',
    labelEn: 'Dematerialized glass wall (618 m²)',
    pos: [28, 16, 16],
    lookAt: [0, 12.5, -2],
    detailEs: 'Quince ventanales de 15 m sustituyen casi por completo el muro portante convirtiendo la capilla superior regia en un relicario luminoso.',
    detailEn: 'Fifteen 15 m tall stained-glass lancets turn the upper royal chapel into a luminous jewel-box.',
  },
  {
    id: 'rose',
    labelEs: 'Rosetón occidental flamígero',
    labelEn: 'West Flamboyant rose window',
    pos: [0, 16, 39],
    lookAt: [0, 15.2, 14.5],
    detailEs: 'Gran rosetón gótico enmarcado entre las dos torres octogonales con tracería dorada filtrando la luz del atardecer hacia la nave alta.',
    detailEn: 'Soaring West rose window framed by twin octagonal spire turrets glowing toward the nave.',
  },
  {
    id: 'buttresses',
    labelEs: 'Contrafuertes sin arbotantes',
    labelEn: 'Slender buttresses & iron tie-chains',
    pos: [-26, 14, 4],
    lookAt: [-7.2, 10.5, -2],
    detailEs: 'Cadenas y tirantes de hierro ocultos en la piedra permiten contener los empujes sin pesados arbotantes exteriores, conservando un prisma puro.',
    detailEn: 'Concealed iron tie-chains embedded in stone eliminate heavy flying buttresses.',
  },
  {
    id: 'fleche',
    labelEs: 'Aguja (Flèche) dorada y crestería',
    labelEn: 'Gilded flèche needle & cresting',
    pos: [26, 36, -12],
    lookAt: [0, 32, -3],
    detailEs: 'Cubierta empinada de pizarra oscura coronada por crestería dorada de flores de lis y la esbelta aguja gótica de Viollet-le-Duc.',
    detailEn: 'Steep slate roof crowned with golden fleur-de-lis cresting and the slender flèche spire.',
  },
  {
    id: 'lower',
    labelEs: 'Doble capilla palatina superpuesta',
    labelEn: 'Superimposed dual royal chapel',
    pos: [16, 5.2, 27],
    lookAt: [0, 3.8, 12],
    detailEs: 'Nivel inferior de servicio palatino abovedado en piedra caliza de París que sirve de poderoso basamento estructural para el santuario superior.',
    detailEn: 'Vaulted limestone lower chapel providing a sturdy plinth for the soaring royal upper nave.',
  },
];

function createLancetGlassTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#c82a38');
  g.addColorStop(0.28, '#234a9e');
  g.addColorStop(0.55, '#a82234');
  g.addColorStop(0.82, '#1f4596');
  g.addColorStop(1, '#c8912a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 1024);

  // Jewel-box diamond leaded stained glass medallions
  for (let y = 32; y < 1000; y += 64) {
    for (let x = 32; x < 500; x += 64) {
      ctx.fillStyle = (x + y) % 128 === 0 ? 'rgba(240,185,68,0.82)' : (x % 128 === 32 ? 'rgba(220,56,74,0.8)' : 'rgba(64,126,232,0.82)');
      ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(24,18,16,0.92)'; ctx.lineWidth = 4; ctx.stroke();
    }
  }
  // Vertical limestone bar tracery mullions
  ctx.fillStyle = '#5a534a';
  [0, 124, 250, 376, 500].forEach((mx) => ctx.fillRect(mx, 0, 14, 1024));
  // Subtle quatrefoil head rings near top
  for (let cx of [68, 192, 318, 444]) {
    ctx.strokeStyle = '#5a534a'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, 120, 44, 0, Math.PI * 2); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoseTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#141926';
  ctx.fillRect(0, 0, 512, 512);
  ctx.translate(256, 256);
  const bg = ctx.createRadialGradient(0, 0, 20, 0, 0, 240);
  bg.addColorStop(0, '#f4ca5c');
  bg.addColorStop(0.35, '#cc2c3c');
  bg.addColorStop(0.7, '#224da8');
  bg.addColorStop(1, '#5a1e2e');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.arc(0, 0, 236, 0, Math.PI * 2); ctx.fill();

  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    ctx.strokeStyle = '#2d2925'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 236, Math.sin(a) * 236); ctx.stroke();
    ctx.fillStyle = i % 2 === 0 ? '#f6d46b' : '#df3c4c';
    ctx.beginPath(); ctx.arc(Math.cos(a + Math.PI / 16) * 165, Math.sin(a + Math.PI / 16) * 165, 22, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#5a534a'; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.arc(0, 0, 236, 0, Math.PI * 2); ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class SainteChapelleScene implements ArchvizSceneController {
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
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 38, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#2a3b58');
    this.scene.fog = new THREE.FogExp2('#4b5870', 0.0038);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.3, 420);
    this.camera.position.set(58, 26, 72);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 21.5, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 6.0;
    this.controls.maxDistance = 175;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.9,
      shadowMapSize: 2048,
      sunIntensity: 1.9,
    });
    this.env.sunLight.position.set(38, 32, 32);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('mediterranean-dusk'));

    const lime = pbrSandstone({ base: '#d2c7b1', repeatX: 3, repeatY: 3, seed: 1201 });
    const limeDark = pbrSandstone({ base: '#b0a58e', repeatX: 2, repeatY: 2, seed: 1202 });
    const slate = pbrGranite({ base: '#303642', repeatX: 4, repeatY: 2, roughness: 0.46, seed: 1203 });
    const plaza = pbrStonePlaza({ base: '#69645b', repeatX: 12, repeatY: 12, seed: 1204 });
    const gold = pbrGildedGold(0xdfba58);
    const lancetTex = createLancetGlassTexture();
    const roseTex = createRoseTexture();
    const roseMat = new THREE.MeshStandardMaterial({
      map: roseTex,
      emissiveMap: roseTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    const darkDoor = new THREE.MeshStandardMaterial({ color: 0x2a1d14, roughness: 0.72 });

    for (const def of SAINTE_CHAPELLE_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    const addBox = (grp: THREE.Group, w0: number, h0: number, d0: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w0, h0, d0), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m;
    };

    // 1. Cour du Palais cobblestone forecourt + soft atmospheric horizon apron
    addBox(this.layerGroups.plaza, 110, 0.5, 110, 0, -0.25, 0, plaza);
    this.layerGroups.plaza.add(createHorizonApron(0x636e82, -0.32, 200));
    // Four Parisian Cour du Palais wrought-iron pedestal lanterns framing approach axis
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1c2026, metalness: 0.78, roughness: 0.38 });
    const lampGlass = new THREE.MeshStandardMaterial({ color: 0xffe4ad, emissive: 0xffc468, emissiveIntensity: 0.65, roughness: 0.25 });
    for (const [lx, lz] of [[-9.5, 22], [9.5, 22], [-9.5, 32], [9.5, 32]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 3.6, 8), ironMat);
      post.position.set(lx, 1.8, lz); post.castShadow = true;
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.55, 6), lampGlass);
      head.position.set(lx, 3.85, lz);
      const capL = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.32, 6), ironMat);
      capL.position.set(lx, 4.25, lz);
      this.layerGroups.plaza.add(post, head, capL);
    }

    // 2. Lower vaulted limestone chapel base (Chapelle Basse: 13.5 m wide × 28 m nave + polygonal apse)
    const naveW = 13.2;
    const naveL = 28.0;
    const lowerH = 6.6;
    addBox(this.layerGroups.lower, naveW, lowerH, naveL, 0, lowerH / 2, 0, limeDark);
    // Lower-chapel recessed trefoil dark-leaded window bays between the flank buttresses
    const lowerPaneMat = new THREE.MeshStandardMaterial({ color: 0x1c2638, metalness: 0.35, roughness: 0.28 });
    for (const sx of [-1, 1]) {
      for (const bz of [-8.6, -2.8, 3.0, 8.8]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 3.2, 2.3), lime);
        frame.position.set(sx * (naveW / 2 + 0.08), 3.45, bz);
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.65, 1.75), lowerPaneMat);
        pane.position.set(sx * (naveW / 2 + 0.09), 3.4, bz);
        this.layerGroups.lower.add(frame, pane);
      }
    }
    const apseLower = new THREE.Mesh(new THREE.CylinderGeometry(naveW / 2, naveW / 2, lowerH, 7), limeDark);
    apseLower.position.set(0, lowerH / 2, -naveL / 2); apseLower.castShadow = true;
    this.layerGroups.lower.add(apseLower);
    // Stone belt gallery cornice separating Lower & Upper Chapels
    addBox(this.layerGroups.lower, naveW + 0.8, 0.65, naveL + 0.6, 0, lowerH + 0.32, 0, lime);

    // 3. Soaring Upper Stained-Glass Cage (15 m tall luminous lancet walls — hollow DoubleSide for real interior walkthrough!)
    const upperY = lowerH + 0.65;
    const upperH = 14.2;
    const glassInteriorMat = new THREE.MeshStandardMaterial({
      map: lancetTex,
      emissiveMap: lancetTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.78,
      roughness: 0.2,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    // Four perimeter stained-glass planes (leaving real hollow nave inside!)
    const gSideGeo = new THREE.PlaneGeometry(naveL - 0.5, upperH);
    for (const sx of [-1, 1]) {
      const sidePane = new THREE.Mesh(gSideGeo, glassInteriorMat);
      sidePane.rotation.y = Math.PI / 2;
      sidePane.position.set(sx * (naveW / 2 - 0.3), upperY + upperH / 2, 0);
      this.layerGroups.glass.add(sidePane);
    }
    const apseUpper = new THREE.Mesh(
      new THREE.CylinderGeometry(naveW / 2 - 0.3, naveW / 2 - 0.3, upperH, 7, 1, true, Math.PI * 0.5, Math.PI),
      glassInteriorMat,
    );
    apseUpper.position.set(0, upperY + upperH / 2, -naveL / 2);
    this.layerGroups.glass.add(apseUpper);

    // Real Gothic Upper Chapel Interior: royal blue & gold star-vaulted ceiling, floor mosaic, clustered piers & stained-glass floor pools!
    const vaultC = document.createElement('canvas'); vaultC.width = 256; vaultC.height = 256;
    const vCtx = vaultC.getContext('2d')!;
    vCtx.fillStyle = '#14295e'; vCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i++) {
      const sx = (i * 59) % 256, sy = (i * 97) % 256;
      vCtx.fillStyle = '#e8c45a';
      vCtx.beginPath(); vCtx.arc(sx, sy, (i % 3) + 1.5, 0, Math.PI * 2); vCtx.fill();
    }
    const vaultTex = new THREE.CanvasTexture(vaultC);
    vaultTex.colorSpace = THREE.SRGBColorSpace;
    vaultTex.wrapS = vaultTex.wrapT = THREE.RepeatWrapping; vaultTex.repeat.set(4, 2);
    const starryVaultMat = new THREE.MeshStandardMaterial({ map: vaultTex, roughness: 0.72, side: THREE.DoubleSide });
    const vaultArch = new THREE.Mesh(new THREE.CylinderGeometry(naveW / 2 - 0.5, naveW / 2 - 0.5, naveL - 0.8, 16, 1, true, 0, Math.PI), starryVaultMat);
    vaultArch.rotation.z = Math.PI / 2; vaultArch.rotation.y = Math.PI / 2;
    // Euler XYZ: local X -> world Y (vault rise), local Y -> world Z (nave length), local Z -> world X (width)
    vaultArch.scale.set(0.68, 1.0, 1.0);
    vaultArch.position.set(0, upperY + upperH - 0.35, 0);
    this.layerGroups.glass.add(vaultArch);
    // Interior stone floor & glowing ruby/sapphire projected light pools across the nave
    const innerFloor = new THREE.Mesh(new THREE.BoxGeometry(naveW - 0.7, 0.28, naveL - 0.8), lime);
    innerFloor.position.set(0, upperY + 0.14, 0); innerFloor.receiveShadow = true;
    this.layerGroups.glass.add(innerFloor);
    for (let bz = -10; bz <= 10; bz += 5) {
      const poolCol = Math.abs(bz) % 10 === 0 ? 0xe03a52 : 0x3a70f0;
      const pool = new THREE.Mesh(
        new THREE.PlaneGeometry(5.6, 2.2),
        new THREE.MeshBasicMaterial({ color: poolCol, transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(bz % 10 === 0 ? -1.4 : 1.4, upperY + 0.3, bz);
      this.layerGroups.glass.add(pool);
      // Interior slender gilded rib arches framing every bay (matching vaultArch rise)
      const rib = new THREE.Mesh(new THREE.TorusGeometry(naveW / 2 - 0.56, 0.15, 6, 24, Math.PI), gold);
      rib.scale.set(1.0, 0.68, 1.0);
      rib.position.set(0, upperY + upperH - 0.35, bz);
      this.layerGroups.glass.add(rib);
    }
    const innerGlow = new THREE.PointLight(0xffb470, 26, 36, 1.3);
    innerGlow.position.set(0, upperY + 7.5, 0);
    this.layerGroups.glass.add(innerGlow);

    // Upper stone parapet gallery & delicate crowning cornice
    addBox(this.layerGroups.lower, naveW + 0.9, 1.35, naveL + 0.8, 0, upperY + upperH + 0.68, 0, lime);

    // 4. Slender Stepped Exterior Limestone Buttresses crowned with carved Gothic Spire Pinnacles
    const addButtress = (x: number, z: number, ry: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z); g.rotation.y = ry;
      const lowerB = new THREE.Mesh(new THREE.BoxGeometry(1.15, lowerH + 1.2, 2.2), lime);
      lowerB.position.set(0, (lowerH + 1.2) / 2, 0); lowerB.castShadow = true;
      const upperB = new THREE.Mesh(new THREE.BoxGeometry(0.92, upperH + 1.6, 1.45), lime);
      upperB.position.set(0, upperY + upperH / 2, -0.2); upperB.castShadow = true;
      const pinBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.8, 0.86), lime);
      pinBase.position.set(0, upperY + upperH + 2.4, -0.2);
      const pinSpire = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.8, 4), lime);
      pinSpire.rotation.y = Math.PI / 4;
      pinSpire.position.set(0, upperY + upperH + 5.2, -0.2); pinSpire.castShadow = true;
      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), gold);
      finial.position.set(0, upperY + upperH + 7.25, -0.2);
      g.add(lowerB, upperB, pinBase, pinSpire, finial);
      this.layerGroups.buttresses.add(g);
    };
    // 5 buttress bays down each flank
    for (let i = 0; i < 5; i++) {
      const bz = -11.5 + i * 5.8;
      addButtress(-naveW / 2 - 0.55, bz, -Math.PI / 2);
      addButtress(naveW / 2 + 0.55, bz, Math.PI / 2);
    }
    // Radial apse buttresses
    for (let i = 0; i < 5; i++) {
      const ang = Math.PI + ((i - 2) * Math.PI) / 4.2;
      addButtress(Math.sin(ang) * (naveW / 2 + 0.55), -naveL / 2 + Math.cos(ang) * (naveW / 2 + 0.55), ang);
    }

    // 5. West Entrance Porch Facade: twin octagonal spire turrets + triangular gable + Flamboyant Rose Window
    addBox(this.layerGroups.west_front, naveW + 0.8, 22.8, 2.2, 0, 11.4, naveL / 2 + 0.8, lime);
    // Double-tier recessed entrance porch portal with pointed archivolt & gilded tympanum
    addBox(this.layerGroups.west_front, 5.2, 5.6, 1.4, 0, 2.8, naveL / 2 + 2.0, limeDark);
    addBox(this.layerGroups.west_front, 3.2, 4.4, 0.35, 0, 2.2, naveL / 2 + 2.75, darkDoor);
    const tymp = new THREE.Mesh(new THREE.CircleGeometry(1.65, 20, 0, Math.PI), gold);
    tymp.position.set(0, 4.35, naveL / 2 + 2.78);
    const archRing = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.22, 8, 24, Math.PI), lime);
    archRing.position.set(0, 4.35, naveL / 2 + 2.78);
    this.layerGroups.west_front.add(tymp, archRing);
    // Glowing West Flamboyant Rose Window (Ø 7.8 m!)
    const rose = new THREE.Mesh(new THREE.CircleGeometry(3.85, 32), roseMat);
    rose.position.set(0, 15.2, naveL / 2 + 1.98);
    this.layerGroups.west_front.add(rose);
    // West facade sharp triangular stone gable (world-meter UV scale matching ashlar courses!)
    const limeGable = pbrSandstone({ base: '#d2c7b1', repeatX: 0.22, repeatY: 0.22, seed: 1201 });
    const wGable = new THREE.Shape();
    wGable.moveTo(-naveW / 2 - 0.5, 0); wGable.lineTo(naveW / 2 + 0.5, 0); wGable.lineTo(0, 9.2); wGable.closePath();
    const gMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(wGable, { depth: 1.4, bevelEnabled: false }), limeGable);
    gMesh.position.set(0, 22.8, naveL / 2 + 0.1);
    this.layerGroups.west_front.add(gMesh);
    // Twin octagonal spire turrets flanking West facade
    for (const sx of [-naveW / 2 - 0.55, naveW / 2 + 0.55]) {
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 25.5, 8), lime);
      tur.position.set(sx, 12.75, naveL / 2 + 0.85); tur.castShadow = true;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(1.22, 8.8, 8), lime);
      spire.position.set(sx, 29.8, naveL / 2 + 0.85); spire.castShadow = true;
      const cross = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), gold);
      cross.position.set(sx, 34.4, naveL / 2 + 0.85);
      this.layerGroups.west_front.add(tur, spire, cross);
    }

    // 6. Steep Parisian Slate Roof, Golden Fleur-de-lis Ridge Cresting & Slender Flèche Needle Spire
    const rY = upperY + upperH + 1.2;
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-naveW / 2 - 0.35, 0);
    roofShape.lineTo(naveW / 2 + 0.35, 0);
    roofShape.lineTo(0, 9.6);
    roofShape.closePath();
    const roofMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: naveL + 0.6, bevelEnabled: false }), slate);
    roofMesh.position.set(0, rY, -naveL / 2 - 0.2); roofMesh.castShadow = true;
    // Apse polygonal conical slate cap
    const apseCap = new THREE.Mesh(new THREE.ConeGeometry(naveW / 2 + 0.3, 9.6, 7), slate);
    apseCap.position.set(0, rY + 4.8, -naveL / 2); apseCap.castShadow = true;
    // Golden ridge cresting along roof peak
    addBox(this.layerGroups.roof_fleche, 0.24, 0.72, naveL + 0.6, 0, rY + 9.9, 0, gold);
    // Soaring gilded Flèche needle spire at eastern sanctuary crossing
    const flecheBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.35, 3.8, 8), gold);
    flecheBase.position.set(0, rY + 11.2, -5.5);
    const flecheNeedle = new THREE.Mesh(new THREE.ConeGeometry(0.75, 13.5, 8), slate);
    flecheNeedle.position.set(0, rY + 19.6, -5.5); flecheNeedle.castShadow = true;
    const flecheCross = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), gold);
    flecheCross.position.set(0, rY + 26.8, -5.5);
    this.layerGroups.roof_fleche.add(roofMesh, apseCap, flecheBase, flecheNeedle, flecheCross);

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(6.2, 0, naveL / 2 + 5.8);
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
    this.layerGroups.west_front.position.z = v * 8.0;
    this.layerGroups.buttresses.position.y = v * 2.5;
    this.layerGroups.glass.position.y = v * 5.0;
    this.layerGroups.roof_fleche.position.y = v * 12.0;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 1.72, 26);
      this.controls.target.set(0, 14, 0);
      this.controls.update();
    } else {
      this.resetView();
    }
  }

  setTouchMove(x: number, y: number) { this.touchMove = { x, y }; }

  setScanXRay(active: boolean) {
    if (this.scanActive === active) return;
    this.scanActive = active;
    if (active) {
      this.monumentGroup.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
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
    this.camGoal = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target ?? [0, 14.5, 0])) };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(58, 26, 72), target: new THREE.Vector3(0, 21.5, 0) };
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
      const k = 1 - Math.exp(-5 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.08) this.camGoal = null;
    }

    if (this.walking) {
      let fwd = 0, strafe = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
      fwd += this.touchMove.y; strafe += this.touchMove.x;
      if (fwd !== 0 || strafe !== 0) {
        const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir); dir.y = 0; dir.normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        const move = new THREE.Vector3().addScaledVector(dir, fwd * 6.5 * dt).addScaledVector(right, strafe * 6.5 * dt);
        this.camera.position.add(move); this.controls.target.add(move);
        this.camera.position.y = 1.72;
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

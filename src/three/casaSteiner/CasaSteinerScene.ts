import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { setupPhysicalEnvironment, type EnvironmentHandle } from '@/core/EnvironmentSetup';
import { createPostFX, type PostFXHandle } from '@/core/PostFX';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import {
  buildSkyDome,
  createHumanScaleFigure,
  createRecessedWindow,
  createTree,
  pbrCastIron,
  pbrCopperPatina,
  pbrGlass,
  pbrStonePlaza,
  pbrStucco,
  pbrTimber,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Steiner House (Adolf Loos, Vienna, 1910).
 * Exact realization of "Ornament and Crime" & Vienna zoning law hack:
 *  - Sweeping quarter-barrel curved zinc/sheet-metal roof descending from 3 garden storeys to 1 street storey
 *  - Stark unornamented pure white stucco prism with zero decorative moldings
 *  - Symmetrical rear garden façade with projecting end wings & recessed terrace stair
 *  - Warm oak interior floor planes visible through deep punched windows
 */

export const STEINER_LAYERS: ArchvizLayerDef[] = [
  { key: 'garden', es: 'Jardín vienés y acera', en: 'Viennese garden & street' },
  { key: 'shell', es: 'Prisma blanco sin ornamento', en: 'Bare white stucco shell' },
  { key: 'curved_roof', es: 'Cubierta curva de chapa (zinc)', en: 'Curved zinc barrel roof' },
  { key: 'windows', es: 'Huecos enrasados y accesos', en: 'Punched frameless windows' },
  { key: 'interior', es: 'Forjados y salón de roble', en: 'Warm oak interior levels' },
  { key: 'terrace', es: 'Terraza y escalinata jardín', en: 'Garden terrace & stair' },
];

export const STEINER_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'roof_curve',
    labelEs: 'Cubierta curva de chapa (ordenanza 1910)',
    labelEn: 'Curved sheet-metal roof (zoning hack)',
    pos: [18, 9.2, 16],
    lookAt: [0, 6.2, 0.5],
    detailEs: 'Para respetar el límite municipal de una sola planta a calle, Loos curva el tejado metálico en cuarto de cilindro pasando de 1 planta (calle) a 3 (jardín).',
    detailEn: 'A sweeping quarter-cylinder metal roof lets Loos fit 3 garden storeys behind a 1-storey street front.',
  },
  {
    id: 'garden_facade',
    labelEs: 'Fachada lisa simétrica al jardín',
    labelEn: 'Stark symmetrical garden façade',
    pos: [12, 5.2, -22],
    lookAt: [0, 4.8, -5.6],
    detailEs: 'Superficie blanca completamente desnuda sin cornisas ni molduras: pura abstracción geométrica que conmocionó la arquitectura europea de 1910.',
    detailEn: 'Totally bare white plaster elevation stripped of moldings—an icon of early modernism.',
  },
  {
    id: 'street_facade',
    labelEs: 'Frente silencioso de 1 planta a calle',
    labelEn: 'Quiet 1-storey street front',
    pos: [-10, 3.8, 19],
    lookAt: [0, 3.2, 5.6],
    detailEs: 'La casa guarda el anonimato urbano mediante un zócalo reservado y una gran buhardilla curva de chapa acristalada hacia St.-Veit-Gasse.',
    detailEn: 'The street face maintains austere civic anonymity under the curved zinc sheet dormer.',
  },
  {
    id: 'interior',
    labelEs: 'Dualidad exterior frío / interior cálido',
    labelEn: 'Austere exterior / warm oak interior',
    pos: [-12, 6.4, -12],
    lookAt: [0, 4.2, -2.5],
    detailEs: 'Frente a la pureza blanca exterior, los espacios interiores en roble, piedra y latón anticipan la complejidad espacial del Raumplan.',
    detailEn: 'Behind the bare white shell lie tactile oak floors and warm domestic rooms.',
  },
  {
    id: 'terrace',
    labelEs: 'Terraza elevada hacia el jardín',
    labelEn: 'Elevated garden terrace',
    pos: [-9, 2.8, -16],
    lookAt: [0, 1.4, -6.8],
    detailEs: 'El salón principal se abre simétricamente entre los dos pabellones laterales hacia una terraza de piedra y dos tramos de escalera.',
    detailEn: 'The main salon opens symmetrically onto a raised stone terrace between flanking wings.',
  },
];

export class CasaSteinerScene implements ArchvizSceneController {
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
    this.scene.background = new THREE.Color('#131926');
    this.scene.fog = new THREE.FogExp2('#1c2434', 0.0072);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 240);
    // Side-front 3/4 view immediately revealing Loos's dramatic curved zinc roof profile!
    this.camera.position.set(20.5, 8.2, 14.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 4.4, -0.5);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 58;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.82,
      shadowMapSize: 2048,
      sunIntensity: 2.25,
    });
    this.env.sunLight.position.set(26, 20, 12);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('mediterranean-dusk'));

    const white = pbrStucco({ color: '#ece8df', repeatX: 3, repeatY: 2, roughness: 0.8, seed: 1101 });
    const zinc = pbrCopperPatina(0x636c73);
    zinc.roughness = 0.42; zinc.metalness = 0.68;
    const frameMat = pbrCastIron(0x2d2926);
    const glass = pbrGlass(0x7aa0b8, 0.5);
    const oak = pbrTimber('#86623d', 2, 2, 1102);
    const plaza = pbrStonePlaza({ base: '#757065', repeatX: 8, repeatY: 8, seed: 1103 });
    const grass = new THREE.MeshStandardMaterial({ color: 0x415636, roughness: 0.96 });
    const hedge = new THREE.MeshStandardMaterial({ color: 0x354a2c, roughness: 0.92 });

    for (const def of STEINER_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    const addBox = (grp: THREE.Group, w0: number, h0: number, d0: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w0, h0, d0), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m;
    };

    // 1. Site: quiet Hietzing lawn garden, street sidewalk (+Z) & low perimeter hedges
    addBox(this.layerGroups.garden, 62, 0.4, 62, 0, -0.2, 0, grass);
    addBox(this.layerGroups.garden, 62, 0.14, 14, 0, 0.05, 16, plaza);
    addBox(this.layerGroups.garden, 20, 1.05, 0.55, 0, 0.52, 8.8, hedge);
    [[-16, -8, 9.2, 12], [-15, 6, 8.4, 24], [15, -12, 9.8, 36], [22, -4, 7.6, 48]].forEach(
      ([tx, tz, th, sd]) => this.layerGroups.garden.add(createTree(tx, tz, th, sd, 0x3b5033)),
    );

    // 2. Iconic Cross-Section Profile Extruded along X (13.4 m wide × 11.2 m deep)
    // With rotation.y = -Math.PI/2, shape +X maps to world +Z (street: 3.55 m) & -X maps to -Z (garden: 9.5 m)!
    const prof = new THREE.Shape();
    prof.moveTo(-5.6, 0);
    prof.lineTo(5.6, 0);
    prof.lineTo(5.6, 3.55);
    prof.quadraticCurveTo(5.6, 9.5, -0.2, 9.5);
    prof.lineTo(-5.6, 9.5);
    prof.closePath();

    const mainMass = new THREE.Mesh(
      new THREE.ExtrudeGeometry(prof, { depth: 13.4, bevelEnabled: false, curveSegments: 28 }),
      white,
    );
    mainMass.rotation.y = -Math.PI / 2;
    mainMass.position.set(6.7, 0, 0);
    mainMass.castShadow = true; mainMass.receiveShadow = true;
    this.layerGroups.shell.add(mainMass);

    // Projecting symmetric flanking end bays on the rear garden side (-Z)
    addBox(this.layerGroups.shell, 2.8, 9.5, 1.4, -5.3, 4.75, -6.2, white);
    addBox(this.layerGroups.shell, 2.8, 9.5, 1.4, 5.3, 4.75, -6.2, white);

    // 3. Sweeping Curved Zinc Sheet-Metal Roof Skin over the curved vault & flat rear parapet
    const roofSkin = new THREE.Shape();
    roofSkin.moveTo(5.68, 3.5);
    roofSkin.quadraticCurveTo(5.72, 9.64, -0.25, 9.64);
    roofSkin.lineTo(-5.68, 9.64);
    roofSkin.lineTo(-5.68, 9.48);
    roofSkin.lineTo(-0.2, 9.48);
    roofSkin.quadraticCurveTo(5.5, 9.48, 5.5, 3.5);
    roofSkin.closePath();
    const zincMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roofSkin, { depth: 13.7, bevelEnabled: false, curveSegments: 32 }),
      zinc,
    );
    zincMesh.rotation.y = -Math.PI / 2;
    zincMesh.position.set(6.85, 0, 0);
    zincMesh.castShadow = true; zincMesh.receiveShadow = true;
    this.layerGroups.curved_roof.add(zincMesh);

    // Street-facing central sheet-metal dormer box cutting smoothly through the curved roof!
    addBox(this.layerGroups.curved_roof, 4.4, 2.75, 2.2, 0, 6.2, 3.85, zinc);
    const dormerWin = createRecessedWindow(3.2, 1.75, 0.16, frameMat, glass, 3, 2);
    dormerWin.position.set(0, 6.2, 5.06);
    this.layerGroups.windows.add(dormerWin);

    // 4. Bare punched unornamented windows sitting proudly outside stucco faces (dark interior backing!)
    const placeWin = (w0: number, h0: number, x: number, y: number, z: number, ry: number, mx = 2, my = 2) => {
      const win = createRecessedWindow(w0, h0, 0.14, frameMat, glass, mx, my);
      win.position.set(x, y, z); win.rotation.y = ry;
      this.layerGroups.windows.add(win);
    };
    // Street (+Z = +5.6): austere 1-storey front with recessed wooden entry door
    addBox(this.layerGroups.windows, 1.35, 2.25, 0.2, -3.8, 1.15, 5.66, oak);
    placeWin(2.2, 1.5, 0.0, 2.0, 5.72, 0, 3, 1);
    placeWin(2.2, 1.5, 3.8, 2.0, 5.72, 0, 3, 1);
    // East & West side profiles (±X = ±6.7)
    for (const sx of [-6.84, 6.84]) {
      const ry = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      placeWin(1.5, 1.6, sx, 2.1, -2.5, ry, 2, 2);
      placeWin(2.1, 1.7, sx, 5.0, -2.5, ry, 3, 2);
      placeWin(1.8, 1.4, sx, 7.6, -2.6, ry, 2, 1);
      placeWin(1.4, 1.5, sx, 2.1, 2.2, ry, 2, 2);
    }
    // Symmetrical 3-storey garden elevation (-Z)
    for (const wx of [-5.3, 0, 5.3]) {
      const zFace = wx === 0 ? -5.74 : -7.02;
      placeWin(wx === 0 ? 3.8 : 1.7, 2.0, wx, 4.8, zFace, Math.PI, wx === 0 ? 4 : 2, 2);
      placeWin(wx === 0 ? 3.2 : 1.5, 1.4, wx, 7.8, zFace, Math.PI, wx === 0 ? 3 : 2, 1);
    }
    placeWin(3.2, 2.3, 0, 1.8, -5.74, Math.PI, 3, 2);

    // 5. Warm Oak Interior Floor Planes (Raumplan glimpse visible inside SectionBox!)
    addBox(this.layerGroups.interior, 12.6, 0.24, 10.4, 0, 0.2, 0, oak);
    addBox(this.layerGroups.interior, 12.6, 0.24, 9.8, 0, 3.25, -0.4, oak);
    addBox(this.layerGroups.interior, 12.6, 0.24, 7.6, 0, 6.45, -1.6, oak);

    // 6. Raised Stone Garden Terrace & Symmetrical Steps (-Z)
    addBox(this.layerGroups.terrace, 7.8, 0.65, 3.4, 0, 0.325, -7.2, plaza);
    for (let s = 0; s < 3; s++) {
      addBox(this.layerGroups.terrace, 4.6, 0.22, 0.65, 0, 0.11 + s * 0.22, -9.8 + s * 0.6, plaza);
    }

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(7.8, 0, 8.2);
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
    this.layerGroups.curved_roof.position.y = v * 4.5;
    this.layerGroups.interior.position.y = v * 2.2;
    this.layerGroups.windows.position.z = v * 2.0;
    this.layerGroups.terrace.position.z = -v * 3.0;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(11.5, 1.72, 12.2);
      this.controls.target.set(0, 3.8, 0);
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
    this.camGoal = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target ?? [0, 4.4, -0.5])) };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(20.5, 8.2, 14.5), target: new THREE.Vector3(0, 4.4, -0.5) };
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
        const move = new THREE.Vector3().addScaledVector(dir, fwd * 4.5 * dt).addScaledVector(right, strafe * 4.5 * dt);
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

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
  pbrBrick,
  pbrGlass,
  pbrStonePlaza,
  pbrStucco,
  pbrTimber,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Red House (Philip Webb & William Morris, Bexleyheath, 1859–1860).
 * Founding Arts & Crafts manifesto planned "from the inside out":
 *  - Asymmetric L-shaped unrendered red-brick manor wrapping an orchard court
 *  - Steep pitched clay tile roofs intersecting at a gabled dormer junction
 *  - Towering red-brick chimney stacks articulating interior hearths
 *  - Conical shingled courtyard well-house inside the elbow of the L
 *  - Irregular white-mullion casement & circular bullseye stair windows
 */

export const RED_HOUSE_LAYERS: ArchvizLayerDef[] = [
  { key: 'garden', es: 'Jardín, huerto y sendero', en: 'Orchard garden & lawn' },
  { key: 'walls', es: 'Alas en L de ladrillo visto', en: 'L-plan red brick wings' },
  { key: 'windows', es: 'Ventanas asimétricas y óculos', en: 'Asymmetric casements & oculus' },
  { key: 'roofs', es: 'Cubiertas empinadas de teja', en: 'Steep clay tile roofs' },
  { key: 'chimneys', es: 'Chimeneas y aguja de escalera', en: 'Tall chimneys & stair turret' },
  { key: 'wellhouse', es: 'Pozo del patio (well-court)', en: 'Courtyard well-house' },
];

export const RED_HOUSE_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'lplan',
    labelEs: 'Planta libre asimétrica en L',
    labelEn: 'Asymmetric L-shaped plan',
    pos: [24, 15, 24],
    lookAt: [0, 4.2, 0],
    detailEs: 'Dos alas perpendiculares abrazan el huerto y el patio del pozo rompiendo radicalmente la caja neoclásica simétrica.',
    detailEn: 'Two perpendicular brick wings embrace the orchard well-court, rejecting classical symmetry.',
  },
  {
    id: 'well',
    labelEs: 'Pozo con cubierta cónica',
    labelEn: 'Conical-roofed courtyard well-house',
    pos: [10.5, 4.2, 12.2],
    lookAt: [2.2, 2.2, 2.6],
    detailEs: 'Corazón doméstico del patio formado por un brocal de ladrillo bajo tejado cónico de teja cerámica inspirado en el medioevo inglés.',
    detailEn: 'Medieval-inspired brick well-head sheltered under a steep conical shingled roof.',
  },
  {
    id: 'chimneys',
    labelEs: 'Chimeneas escultóricas de ladrillo',
    labelEn: 'Sculptural red-brick chimney stacks',
    pos: [-16, 14.5, 16],
    lookAt: [-4.5, 9.8, -3.5],
    detailEs: 'Altos tiros escalonados expresan al exterior la posición real de los hogares interiores proyectados «desde dentro hacia fuera».',
    detailEn: 'Stepped tall stacks express interior hearth positions openly across the roofline.',
  },
  {
    id: 'windows',
    labelEs: 'Huecos funcionales sin eje rígido',
    labelEn: 'Functional asymmetric windows',
    pos: [14, 5.2, 16],
    lookAt: [-1.5, 4.2, -0.5],
    detailEs: 'Cada ventana adopta tamaño, dintel y altura según la estancia interior (salón, galería o escalera con óculo circular).',
    detailEn: 'Each opening takes its size and height from its interior room rather than an academic grid.',
  },
  {
    id: 'brick',
    labelEs: 'Honestidad del ladrillo rojo visto',
    labelEn: 'Unrendered red-brick honesty',
    pos: [-10, 6.2, -16],
    lookAt: [-3.0, 4.8, -4.5],
    detailEs: 'Webb prescinde de todo estuco victoriano mostrando el aparejo rojo local, arcos apuntados y roble artesanal sin disfraz.',
    detailEn: 'Exposed local Kentish red brick and oak joinery reject Victorian stucco veneer.',
  },
];

export class RedHouseScene implements ArchvizSceneController {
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
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 18, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#131b26');
    this.scene.fog = new THREE.FogExp2('#1d2532', 0.0068);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 260);
    this.camera.position.set(-20.5, 10.2, 24.8);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0.5, 4.2, 0.2);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 68;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.85,
      shadowMapSize: 2048,
      sunIntensity: 2.25,
    });
    this.env.sunLight.position.set(28, 22, 20);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('modern-overcast'));

    const brick = pbrBrick({ base: '#9e3b2e', mortar: '#b8aa96', repeatX: 4, repeatY: 2.5, seed: 1001 });
    const brickDark = pbrBrick({ base: '#812e23', mortar: '#9e9280', repeatX: 1, repeatY: 3, seed: 1002 });
    const roofTile = pbrBrick({ base: '#7c3424', mortar: '#562216', repeatX: 5, repeatY: 4, seed: 1003 });
    const whiteTrim = pbrStucco({ color: '#ede8de', roughness: 0.68, seed: 1004 });
    const oak = pbrTimber('#583d28', 2, 2, 1005);
    const glass = pbrGlass(0x7ca2ba, 0.56);
    const grass = new THREE.MeshStandardMaterial({ color: 0x455c37, roughness: 0.96 });
    const pathMat = pbrStonePlaza({ base: '#8c816f', repeatX: 6, repeatY: 6, seed: 1006 });

    for (const def of RED_HOUSE_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    const addBox = (grp: THREE.Group, w0: number, h0: number, d0: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w0, h0, d0), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m;
    };

    // 1. Kentish orchard lawn, paved well-court & English oak/apple trees
    addBox(this.layerGroups.garden, 76, 0.4, 76, 0, -0.2, 0, grass);
    addBox(this.layerGroups.garden, 12.5, 0.08, 12.5, 2.8, 0.04, 3.2, pathMat);
    [[-24, -4, 9.2, 11], [-14, -15, 10.5, 21], [17, -10, 8.8, 31], [19, 10, 8.4, 41]].forEach(
      ([tx, tz, th, sd]) => this.layerGroups.garden.add(createTree(tx, tz, th, sd, 0x3b5331)),
    );

    // 2. Asymmetric L-shaped unrendered red-brick manor wings
    // Wing A (main north block running along X)
    addBox(this.layerGroups.walls, 16.5, 6.8, 7.6, -1.8, 3.4, -4.2, brick);
    // Wing B (east gallery wing extending forward along +Z)
    addBox(this.layerGroups.walls, 6.8, 6.8, 10.6, 5.2, 3.4, 4.4, brick);
    // Slightly projecting stair porch block inside L corner
    addBox(this.layerGroups.walls, 3.8, 7.8, 3.8, -1.4, 3.9, 0.4, brick);
    // Recessed Gothic-inspired oak main entry door
    addBox(this.layerGroups.walls, 1.55, 2.75, 0.25, -1.4, 1.38, 2.34, oak);

    // 3. Asymmetric white-mullion casement & oculus stair windows ("from the inside out")
    const placeWin = (w0: number, h0: number, x: number, y: number, z: number, ry: number, mx = 2, my = 2) => {
      const win = createRecessedWindow(w0, h0, 0.24, whiteTrim, glass, mx, my);
      win.position.set(x, y, z); win.rotation.y = ry;
      this.layerGroups.windows.add(win);
    };
    // Courtyard-facing main wing facade (+Z)
    placeWin(1.5, 2.1, -6.2, 1.9, -0.32, 0, 2, 2);
    placeWin(2.2, 2.3, -6.2, 4.8, -0.32, 0, 3, 2);
    placeWin(1.1, 1.6, -3.5, 4.9, -0.32, 0, 1, 2);
    // Circular bullseye window on stair porch
    const oculus = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.1, 8, 24), whiteTrim);
    oculus.position.set(-1.4, 5.1, 2.36);
    const ocGlass = new THREE.Mesh(new THREE.CircleGeometry(0.58, 24), glass);
    ocGlass.position.set(-1.4, 5.1, 2.35);
    this.layerGroups.windows.add(oculus, ocGlass);
    // East wing courtyard face (-X)
    placeWin(1.9, 2.2, 1.72, 1.9, 2.4, -Math.PI / 2, 2, 2);
    placeWin(2.4, 2.1, 1.72, 4.8, 3.0, -Math.PI / 2, 3, 2);
    placeWin(1.2, 1.8, 1.72, 4.8, 6.8, -Math.PI / 2, 1, 2);
    // East wing outer face (+X)
    placeWin(1.8, 2.2, 8.68, 1.9, 2.2, Math.PI / 2, 2, 2);
    placeWin(2.6, 2.2, 8.68, 4.8, 5.2, Math.PI / 2, 3, 2);
    placeWin(1.5, 1.9, 8.68, 1.9, 7.2, Math.PI / 2, 2, 2);
    // Gable south face (+Z)
    placeWin(2.2, 2.3, 5.2, 4.7, 9.78, 0, 2, 2);
    placeWin(1.4, 1.8, 5.2, 1.9, 9.78, 0, 2, 2);

    // 4. Steep Kentish Clay Tile Gabled Roofs + Stair Porch Hip
    const mainRoofShape = new THREE.Shape();
    mainRoofShape.moveTo(-4.35, 0); mainRoofShape.lineTo(4.35, 0); mainRoofShape.lineTo(0, 4.5); mainRoofShape.closePath();
    const rA = new THREE.Mesh(new THREE.ExtrudeGeometry(mainRoofShape, { depth: 17.6, bevelEnabled: false }), roofTile);
    rA.rotation.y = Math.PI / 2; rA.position.set(-10.6, 6.8, -4.2);
    rA.castShadow = true; rA.receiveShadow = true;

    const wingRoofShape = new THREE.Shape();
    wingRoofShape.moveTo(-3.95, 0); wingRoofShape.lineTo(3.95, 0); wingRoofShape.lineTo(0, 4.35); wingRoofShape.closePath();
    const rB = new THREE.Mesh(new THREE.ExtrudeGeometry(wingRoofShape, { depth: 13.8, bevelEnabled: false }), roofTile);
    rB.position.set(5.2, 6.8, -3.6);
    rB.castShadow = true; rB.receiveShadow = true;
    this.layerGroups.roofs.add(rA, rB);

    // Steep conical/hipped stair turret spire roof
    const turretRoof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 4.4, 4), roofTile);
    turretRoof.rotation.y = Math.PI / 4;
    turretRoof.position.set(-1.4, 10.0, 0.4); turretRoof.castShadow = true;
    this.layerGroups.chimneys.add(turretRoof);

    // 5. Towering Stepped Brick Chimney Stacks expressing interior hearths
    const chimneys: Array<[number, number, number, number]> = [
      [-8.4, 9.2, -4.2, 5.4],
      [-2.8, 9.8, -7.8, 6.2],
      [8.2, 9.6, 3.6, 5.8],
      [5.2, 9.0, -7.8, 5.2],
    ];
    for (const [cx, cy, cz, ch] of chimneys) {
      addBox(this.layerGroups.chimneys, 1.35, ch, 1.35, cx, cy, cz, brickDark);
      addBox(this.layerGroups.chimneys, 1.68, 0.28, 1.68, cx, cy + ch / 2 + 0.1, cz, brickDark);
      addBox(this.layerGroups.chimneys, 0.28, 0.72, 0.28, cx - 0.28, cy + ch / 2 + 0.52, cz, brick);
      addBox(this.layerGroups.chimneys, 0.28, 0.72, 0.28, cx + 0.28, cy + ch / 2 + 0.52, cz, brick);
    }

    // 6. Iconic Courtyard Well-House with brick base, oak posts & steep conical tile roof
    const wellX = -3.4, wellZ = 5.4;
    const wellDrum = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.15, 18), brickDark);
    wellDrum.position.set(wellX, 0.58, wellZ); wellDrum.castShadow = true;
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + Math.PI / 4;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.0, 8), oak);
      post.position.set(wellX + Math.cos(ang) * 0.95, 2.0, wellZ + Math.sin(ang) * 0.95);
      this.layerGroups.wellhouse.add(post);
    }
    const wellCap = new THREE.Mesh(new THREE.ConeGeometry(1.68, 2.25, 12), roofTile);
    wellCap.position.set(wellX, 4.05, wellZ); wellCap.castShadow = true;
    this.layerGroups.wellhouse.add(wellDrum, wellCap);

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(-0.2, 0, 8.8);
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
    this.layerGroups.wellhouse.position.z = v * 3.5;
    this.layerGroups.roofs.position.y = v * 4.5;
    this.layerGroups.chimneys.position.y = v * 7.5;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(-4.5, 1.72, 13.5);
      this.controls.target.set(0, 3.2, 0);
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
    this.camGoal = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target ?? [-0.8, 4.4, -0.5])) };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(-20.5, 10.2, 24.8), target: new THREE.Vector3(0.5, 4.2, 0.2) };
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
        const move = new THREE.Vector3().addScaledVector(dir, fwd * 4.8 * dt).addScaledVector(right, strafe * 4.8 * dt);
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

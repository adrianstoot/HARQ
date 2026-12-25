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
  createIonicColumn,
  createTree,
  pbrBronze,
  pbrCopperPatina,
  pbrGlass,
  pbrGranite,
  pbrSandstone,
  pbrStonePlaza,
} from '@/three/shared/archvizMaterials';
import type { ArchvizHotspot, ArchvizLayerDef, ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';

/**
 * ArchViz Pro 3D Studio: Altes Museum (Karl Friedrich Schinkel, Berlin, 1822–1830).
 * Surveyed exact footprint: 87 × 55 m raised plinth, 18 fluted giant Ionic columns across
 * the Lustgarten stoa, open recessed double-flight stair gallery & central Ø 22 m rotunda cube.
 */

export const ALTES_LAYERS: ArchvizLayerDef[] = [
  { key: 'plaza', es: 'Lustgarten y gran escalinata', en: 'Lustgarten & grand stairs' },
  { key: 'plinth', es: 'Basamento y muros laterales', en: 'Plinth & gallery wings' },
  { key: 'stoa', es: 'Stoa de 18 columnas jónicas', en: '18-column Ionic stoa' },
  { key: 'vestibule', es: 'Escalera espacial y fondo', en: 'Open stair vestibule' },
  { key: 'entablature', es: 'Entablamento y acróteras', en: 'Entablature & acroteria' },
  { key: 'rotunda', es: 'Rotonda central (Ø 22 m)', en: 'Central rotunda drum' },
];

export const ALTES_HOTSPOTS: ArchvizHotspot[] = [
  {
    id: 'stoa',
    labelEs: 'Stoa monumental de 18 columnas jónicas',
    labelEn: '18-column giant Ionic stoa',
    pos: [48, 16, 62],
    lookAt: [0, 9.5, 22],
    detailEs: 'Ocho decenas de metros de columnata jónica continua entre pilones de esquina que define el modelo universal del museo público ilustrado.',
    detailEn: '87 m continuous Ionic colonnade between solid corner antae piers facing the Lustgarten.',
  },
  {
    id: 'vestibule',
    labelEs: 'Escalera abierta en doble plano',
    labelEn: 'Open double-flight vestibule stair',
    pos: [14, 11.5, 42],
    lookAt: [0, 9.0, 21.5],
    detailEs: 'Tras las columnas se abre una gran logia pintada con escalinata simétrica que convierte la subida al museo en mirador sobre Berlín.',
    detailEn: 'Recessed open stair loggia transforming museum ascent into an elevated civic belvedere.',
  },
  {
    id: 'rotunda',
    labelEs: 'Rotonda central inspirada en el Panteón',
    labelEn: 'Pantheon-inspired central rotunda',
    pos: [28, 36, 36],
    lookAt: [0, 22, 0],
    detailEs: 'Prisma cúbico elevado que alberga la sala circular de esculturas de Ø 22 m con cúpula artesonada y óculo superior cenital.',
    detailEn: 'Elevated attic cube housing the Ø 22 m coffered sculpture rotunda with top oculus.',
  },
  {
    id: 'stairs',
    labelEs: 'Gran escalinata y pedestales de bronce',
    labelEn: 'Grand stair & bronze pedestals',
    pos: [-18, 7.5, 52],
    lookAt: [0, 3.2, 29.5],
    detailEs: 'Podio de arenisca y granito con dos pedestales laterales que flanquean la subida ceremonial desde la explanada del Lustgarten.',
    detailEn: 'Elevated plinth stair flanked by bronze sculptural pedestals greeting visitors from Lustgarten.',
  },
  {
    id: 'wings',
    labelEs: 'Alas perimetrales y dos patios interiores',
    labelEn: 'Perimeter wings & twin light courts',
    pos: [-64, 24, 12],
    lookAt: [-24, 11, 0],
    detailEs: 'La retícula neoclásica de galerías envuelve dos patios simétricos para garantizar iluminación natural pareja en toda la colección.',
    detailEn: 'Modular perimeter galleries frame twin symmetrical interior light courts.',
  },
];

export class AltesMuseumScene implements ArchvizSceneController {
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
  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 30, THREE.FrontSide);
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
    this.scene.background = new THREE.Color('#131b29');
    this.scene.fog = new THREE.FogExp2('#1c2636', 0.0036);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.3, 460);
    this.camera.position.set(66, 26, 94);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 11.5, 0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 6.0;
    this.controls.maxDistance = 185;
    this.controls.update();

    this.env = setupPhysicalEnvironment(this.renderer, this.scene, {
      exposure: 0.84,
      shadowMapSize: 2048,
      sunIntensity: 2.35,
    });
    this.env.sunLight.position.set(82, 54, 72);
    this.postFX = createPostFX(this.renderer, this.scene, this.camera, w, h);

    this.scene.add(buildSkyDome('berlin-morning'));

    const sandstone = pbrSandstone({ base: '#cbb896', repeatX: 6, repeatY: 2, seed: 501 });
    const sandstoneDark = pbrSandstone({ base: '#b5a07d', repeatX: 4, repeatY: 2, seed: 502 });
    const granite = pbrGranite({ base: '#4c4844', repeatX: 4, repeatY: 2, seed: 503 });
    const plaza = pbrStonePlaza({ base: '#726d64', repeatX: 18, repeatY: 18, seed: 504 });
    const bronze = pbrBronze(0x4b3f30, 0.34);
    const copper = pbrCopperPatina(0x52786a);
    const glass = pbrGlass(0x8bb0c6, 0.48);
    const frescoWarm = new THREE.MeshStandardMaterial({ color: 0xa46244, roughness: 0.84 });
    const darkWin = new THREE.MeshBasicMaterial({ color: 0x13171e });
    const grass = new THREE.MeshStandardMaterial({ color: 0x435739, roughness: 0.96 });

    for (const def of ALTES_LAYERS) this.layerGroups[def.key] = new THREE.Group();

    const addBox = (grp: THREE.Group, w0: number, h0: number, d0: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w0, h0, d0), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m;
    };

    const W = 87;
    const D = 55;
    const plinthH = 3.2;
    const mainH = 17.5;

    // 1. Lustgarten plaza, central lawn parterres, wide ceremonial granite stair & sculpture pedestals
    addBox(this.layerGroups.plaza, 220, 0.8, 190, 0, -0.4, 0, plaza);
    for (const lx of [-48, 48]) addBox(this.layerGroups.plaza, 34, 0.16, 42, lx, 0.08, 48, grass);
    // Wide central staircase rising up the 3.2 m plinth
    for (let i = 0; i < 8; i++) {
      addBox(this.layerGroups.plaza, 24.5, 0.4, 1.4, 0, 0.2 + i * 0.4, D / 2 + 5.8 - i * 0.72, granite);
    }
    // Flanking monumental bronze sculpture pedestals
    for (const px of [-14.2, 14.2]) {
      addBox(this.layerGroups.plaza, 3.8, 3.2, 5.2, px, 1.6, D / 2 + 3.6, granite);
      const fig = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 3.6, 12), bronze);
      fig.position.set(px, 4.9, D / 2 + 3.6); fig.castShadow = true;
      this.layerGroups.plaza.add(fig);
    }
    [[-58, 22, 12, 5], [-60, -18, 11.5, 9], [58, 22, 12.2, 13], [60, -18, 11.8, 17]].forEach(
      ([tx, tz, th, sd]) => this.layerGroups.plaza.add(createTree(tx, tz, th, sd, 0x3e5235)),
    );

    // 2. Massive raised sandstone plinth + perimeter gallery walls with window cadence
    addBox(this.layerGroups.plinth, W + 2.2, plinthH, D + 2.2, 0, plinthH / 2, 0, sandstoneDark);
    const wingY = plinthH + mainH / 2;
    // Main recessed gallery body behind the front Ionic stoa (recessed 7 m back!)
    addBox(this.layerGroups.plinth, W - 0.6, mainH, D - 7.5, 0, wingY, -3.75, sandstone);
    // Corner projecting antae piers framing the 18-column stoa
    addBox(this.layerGroups.plinth, 4.2, mainH, 8.2, -W / 2 + 2.1, wingY, D / 2 - 4.1, sandstone);
    addBox(this.layerGroups.plinth, 4.2, mainH, 8.2, W / 2 - 2.1, wingY, D / 2 - 4.1, sandstone);

    // Rhythmic side/rear classical windows (2 tiers) via InstancedMesh
    const winGeo = new THREE.BoxGeometry(2.1, 3.8, 0.25);
    const sideCount = 10 * 2 * 2 + 16 * 2;
    const winIM = new THREE.InstancedMesh(winGeo, darkWin, sideCount);
    const frameIM = new THREE.InstancedMesh(new THREE.BoxGeometry(2.45, 4.15, 0.16), sandstoneDark, sideCount);
    const dummy = new THREE.Object3D();
    let wi = 0;
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        const wz = -22 + i * 4.5;
        for (const wy of [plinthH + 4.8, plinthH + 11.4]) {
          dummy.position.set(sx * (W / 2 - 0.22), wy, wz);
          dummy.rotation.set(0, Math.PI / 2, 0);
          dummy.updateMatrix();
          winIM.setMatrixAt(wi, dummy.matrix);
          frameIM.setMatrixAt(wi++, dummy.matrix);
        }
      }
    }
    for (let i = 0; i < 16; i++) {
      const wx = -35 + i * 4.65;
      for (const wy of [plinthH + 4.8, plinthH + 11.4]) {
        dummy.position.set(wx, wy, -D / 2 - 0.08);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        winIM.setMatrixAt(wi, dummy.matrix);
        frameIM.setMatrixAt(wi++, dummy.matrix);
      }
    }
    winIM.instanceMatrix.needsUpdate = true;
    frameIM.instanceMatrix.needsUpdate = true;
    this.layerGroups.plinth.add(winIM, frameIM);

    // 3. Monumental South Stoa: 18 Fluted Giant Ionic Columns marching 74 m between antae!
    const colH = 15.6;
    const colStart = -36.55;
    const colStep = (73.1) / 17;
    for (let i = 0; i < 18; i++) {
      const cx = colStart + i * colStep;
      const col = createIonicColumn(colH, 0.86, 0.72, sandstone);
      col.position.set(cx, plinthH, D / 2 - 1.5);
      this.layerGroups.stoa.add(col);
    }
    // Stoa deep ceiling soffit
    addBox(this.layerGroups.stoa, W - 0.4, 0.8, 8.6, 0, plinthH + colH + 0.4, D / 2 - 4.3, sandstoneDark);

    // 4. Open Recessed Vestibule & Iconic Warm Painted Wall + Double-Flight Staircase
    addBox(this.layerGroups.vestibule, 56, 13.8, 0.35, 0, plinthH + 6.9, D / 2 - 7.65, frescoWarm);
    // Double symmetrical exterior-visible stair flights ascending left & right
    addBox(this.layerGroups.vestibule, 18, 5.4, 3.2, -13, plinthH + 2.7, D / 2 - 5.6, sandstone);
    addBox(this.layerGroups.vestibule, 18, 5.4, 3.2, 13, plinthH + 2.7, D / 2 - 5.6, sandstone);
    // Grand central recessed upper loggia portal
    addBox(this.layerGroups.vestibule, 9.2, 9.8, 0.5, 0, plinthH + 6.2, D / 2 - 7.55, darkWin);
    addBox(this.layerGroups.vestibule, 10.6, 10.6, 0.25, 0, plinthH + 6.2, D / 2 - 7.65, sandstoneDark);

    // 5. Continuous Ionic Entablature, Inscription Frieze & Corner Eagle Acroteria
    const entY = plinthH + mainH;
    addBox(this.layerGroups.entablature, W + 1.4, 1.45, D + 1.4, 0, entY + 0.72, 0, sandstone);
    addBox(this.layerGroups.entablature, W + 2.6, 0.65, D + 2.6, 0, entY + 1.75, 0, sandstoneDark);
    for (const ax of [-W / 2, W / 2]) {
      for (const az of [-D / 2, D / 2]) {
        const acro = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), bronze);
        acro.position.set(ax, entY + 2.8, az); acro.castShadow = true;
        this.layerGroups.entablature.add(acro);
      }
    }

    // 6. Elevated Central Pantheon Rotunda Cube (Ø 22 m hidden drum + glass skylight oculus)
    addBox(this.layerGroups.rotunda, 28, 8.8, 28, 0, entY + 4.4, -2, sandstone);
    addBox(this.layerGroups.rotunda, 29.4, 0.9, 29.4, 0, entY + 9.1, -2, sandstoneDark);
    const domeRing = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 11.6, 2.2, 32), copper);
    domeRing.position.set(0, entY + 9.6, -2);
    const oculus = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.6, 28), glass);
    oculus.position.set(0, entY + 10.8, -2);
    // Low bronze sculpture accents flanking attic cornice
    for (const bx of [-12, -4, 4, 12]) {
      const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 1.5, 10), bronze);
      urn.position.set(bx, entY + 10.2, 12.2);
      this.layerGroups.rotunda.add(urn);
    }
    this.layerGroups.rotunda.add(domeRing, oculus);

    Object.values(this.layerGroups).forEach((g) => this.monumentGroup.add(g));
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(18.5, 0, 38.0);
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
    this.layerGroups.stoa.position.z = v * 9.5;
    this.layerGroups.vestibule.position.z = v * 4.2;
    this.layerGroups.entablature.position.y = v * 6.5;
    this.layerGroups.rotunda.position.y = v * 12.0;
  }

  setScaleVisible(v: boolean) { this.scaleFigure.visible = v; }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.position.set(0, 1.72, 46);
      this.controls.target.set(0, 9.5, 10);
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
    this.camGoal = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target ?? [0, 11.5, 0])) };
  }

  setSunAngle(hourNorm: number) { this.env.setSunAngle(hourNorm); }

  resetView() {
    this.camGoal = { pos: new THREE.Vector3(66, 26, 94), target: new THREE.Vector3(0, 11.5, 0) };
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
        const move = new THREE.Vector3().addScaledVector(dir, fwd * 9.0 * dt).addScaledVector(right, strafe * 9.0 * dt);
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

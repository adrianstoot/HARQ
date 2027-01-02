import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { BAUHAUS_HOTSPOTS, BAUHAUS_LAYERS, WORK_X_MAX, WORK_X_MIN, WORK_Z_MAX, WORK_Z_MIN } from './bauhausDessauConstants';
import { buildBauhausDessauArchitecture, type BauhausMaterials } from './bauhausDessauStructure';
import { buildBauhausDessauCampus } from './bauhausDessauCampus';
import { BauhausDessauWalkEngine } from './bauhausDessauWalk';

export { BAUHAUS_HOTSPOTS, BAUHAUS_LAYERS };

/**
 * Generates Herbert Bayer's Iconic Vertical `B A U H A U S` Typography Texture
 * mounted on the luminous white-stucco SW corner pier of the Workshop Wing!
 */
function createBauhausSignMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const W = 256;
  const H = 1024;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#ece9e1';
  ctx.fillRect(0, 0, W, H);
  // Crisp geometric sans-serif vertical lettering: B A U H A U S
  const letters = ['B', 'A', 'U', 'H', 'A', 'U', 'S'];
  ctx.fillStyle = '#181a1c';
  ctx.font = 'bold 116px "Arial", "Helvetica", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  letters.forEach((ch, idx) => {
    const y = 96 + idx * 136;
    // Subtle dark architectural shadow behind the raised steel relief letter!
    ctx.fillStyle = 'rgba(20,22,26,0.22)';
    ctx.fillText(ch, W / 2 + 5, y + 5);
    ctx.fillStyle = '#1a1c20';
    ctx.fillText(ch, W / 2, y);
  });

  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    roughness: 0.78,
    metalness: 0.04,
  }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio (#26 · Level 2):
 * Sede de la Bauhaus en Dessau (1925–1926, UNESCO) — Walter Gropius
 */
export class BauhausDessauScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new BauhausDessauWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private interiorLights: THREE.PointLight[] = [];

  private scanMat = createArchitecturalScanMaterial('#4aa8d8', 0.65, 0, 24, THREE.FrontSide);
  private scanOrig = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private scanActive = false;
  private walking = false;
  private keys = new Set<string>();
  private touchMove = { x: 0, y: 0 };
  private movingUntil = 0;
  private raf = 0;
  private clock = new THREE.Clock();
  private disposed = false;
  private camGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;

  constructor(private container: HTMLElement) {
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || window.innerHeight);

    this.engine = new ArchvizPhotorealEngine(container, {
      skySpan: 185,
      exposure: 1.00,
      shadowExtent: 98,
      sunIntensity: 3.55,
      envIntensity: 0.72,
      initialSunNorm: 0.42, // Crisp Saxony morning sunlight raking cleanly across the glass curtain wall & Prellerhaus balconies!
      fogNear: 300,
      fogFar: 1020,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.16, 1500);
    this.camera.position.set(54.0, 14.5, 48.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(4.0, 7.2, 4.0);
    this.controls.maxPolarAngle = Math.PI * 0.85;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 340;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    for (const def of BAUHAUS_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildBauhausDessauCampus(this.layerGroups.site, this.pbr);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const mats: BauhausMaterials = {
      whiteStucco: this.pbr.createPigmentMaterial(
        '#ece9e1',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        5, 4,
        { roughness: 0.78, metalness: 0.01, normalScale: new THREE.Vector2(0.24, 0.24) },
        { scale: 0.14, amount: 0.06, streakAmount: 0.04, baseDirtHeight: 0.5, baseDirtStrength: 0.12, skyBounce: 0.96, cacheId: 'bh-white-stucco' },
      ),
      greyPlinth: this.pbr.createPigmentMaterial(
        '#6e7072',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        5, 3,
        { roughness: 0.84, metalness: 0.02, normalScale: new THREE.Vector2(0.30, 0.30) },
        { scale: 0.18, amount: 0.08, streakAmount: 0.03, baseDirtHeight: 0.4, baseDirtStrength: 0.15, skyBounce: 0.92, cacheId: 'bh-grey-plinth' },
      ),
      concreteSlab: this.pbr.createPigmentMaterial(
        '#c7c4bc',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        6, 4,
        { roughness: 0.76, metalness: 0.02, normalScale: new THREE.Vector2(0.22, 0.22) },
        { scale: 0.16, amount: 0.07, streakAmount: 0.02, baseDirtHeight: 0.2, baseDirtStrength: 0.06, skyBounce: 0.95, cacheId: 'bh-conc-slab' },
      ),
      bitumenRoof: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#4c5054', roughness: 0.92, metalness: 0.04 })),
      steelFrame: this.pbr.createPaintedSteel('#212428', { roughness: 0.34, metalness: 0.82, cacheId: 'bh-steel' }),
      chromeTube: this.pbr.createPaintedSteel('#d6dce0', { roughness: 0.16, metalness: 0.94, cacheId: 'bh-chrome' }),
      clearGlass: this.pbr.createClearPlateGlass({ opacity: 0.28, color: '#9ab9ca' }),
      curtainGlass: this.pbr.createClearPlateGlass({ opacity: 0.22, color: '#a2c2d4' }),
      bauhausRed: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#b92e24', roughness: 0.56, metalness: 0.08 })),
      bauhausYellow: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#d9a826', roughness: 0.58, metalness: 0.06 })),
      bauhausBlue: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#22528e', roughness: 0.58, metalness: 0.06 })),
      oakTimber: this.pbr.createWhiteOak(5, 3, '#bf9662'),
      terrazzoFloor: this.pbr.createVenetianTerrazzo(8, 6),
      lampGlow: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#fffbf2',
        emissive: new THREE.Color('#ffefc8'),
        emissiveIntensity: 1.15,
        roughness: 0.20,
      })),
      bauhausSign: createBauhausSignMat(this.pbr),
    };

    const archRes = buildBauhausDessauArchitecture(this.layerGroups, mats);
    this.interiorLights = archRes.interiorLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'bauhaus-dessau-complex';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(11.5, 0.0, -10.0);
    this.root.add(this.scaleFigure);
    this.scene.add(this.root);

    this.sectionBox = new SectionBox(this.monumentGroup, this.renderer);
    this.scene.add(this.sectionBox.helperMesh);

    this.engine.markDirty();
    window.addEventListener('resize', this.onResize);
    document.addEventListener('keydown', this.onKeyDown, { capture: true });
    document.addEventListener('keyup', this.onKeyUp, { capture: true });
    this.loop();
  }

  setLayerVisible(key: string, visible: boolean) {
    if (this.layerGroups[key]) {
      this.layerGroups[key].visible = visible;
      this.engine.markDirty();
    }
  }

  setExploded(v: number) {
    this.layerGroups.workshop.position.set(v * 8.0, 0, v * 6.0);
    this.layerGroups.bridgeSchool.position.set(-v * 10.0, v * 2.0, 0);
    this.layerGroups.festsaal.position.set(0, v * 3.0, -v * 6.0);
    this.layerGroups.prellerhaus.position.set(0, v * 6.0, -v * 14.0);
    this.layerGroups.interiors.position.set(v * 8.0, v * 9.0, v * 6.0);
    this.engine.markDirty();
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
    this.engine.markDirty();
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      const start = this.walkEngine.resolveMove(new THREE.Vector3(-24.0, 1.70, 26.0), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(-24.0, 4.0, -10.0);
      this.controls.update();
    } else {
      this.resetView();
    }
    this.engine.markDirty();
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
        if (!m.isMesh) return;
        this.scanOrig.set(m, m.material);
        m.material = this.scanMat;
      });
    } else {
      for (const [m, orig] of this.scanOrig.entries()) m.material = orig;
      this.scanOrig.clear();
    }
    this.sectionBox.reapplyToCurrentMaterials();
    this.engine.markDirty();
  }

  setSectionEnabled(on: boolean) { this.sectionBox.setEnabled(on); this.engine.markDirty(); }
  setSectionBounds(patch: Partial<SectionBoxBounds>) { this.sectionBox.setBounds(patch); this.engine.markDirty(); }
  setSectionInverted(inv: boolean) { this.sectionBox.setInverted(inv); this.engine.markDirty(); }
  resetSection() { this.sectionBox.reset(); this.engine.markDirty(); }
  getSectionState(): SectionBoxState { return this.sectionBox.getState(); }

  focusHotspot(pos: [number, number, number], target?: [number, number, number]) {
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [4.0, 7.2, 4.0])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    for (const pl of this.interiorLights) pl.intensity = 15.0 + dusk * 22.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(54.0, 14.5, 48.0),
      target: new THREE.Vector3(4.0, 7.2, 4.0),
    };
    this.engine.markDirty();
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.walking && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    this.keys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onResize = () => {
    if (this.disposed) return;
    const w = Math.max(320, this.container.clientWidth || window.innerWidth);
    const h = Math.max(240, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.engine.resize(w, h);
  };

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const rawDt = this.clock.getDelta();
    const dt = Math.min(0.05, rawDt);
    const camDt = Math.min(0.45, rawDt);
    let moved = false;

    if (this.scanActive) this.scanMat.uniforms.uTime.value = this.clock.elapsedTime;

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-8.5 * camDt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      this.camera.lookAt(this.controls.target);
      moved = true;
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.05 && this.controls.target.distanceTo(this.camGoal.target) < 0.05) {
        this.camera.position.copy(this.camGoal.pos);
        this.controls.target.copy(this.camGoal.target);
        this.camGoal = null;
        this.controls.update();
      }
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
        const delta = new THREE.Vector3()
          .addScaledVector(dir, fwd * 5.4 * dt)
          .addScaledVector(right, strafe * 5.4 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (this.camera.position.y < 1.1) this.camera.position.y = 1.1;

    if (!this.camGoal) this.controls.update();
    const inWork = this.camera.position.x > WORK_X_MIN && this.camera.position.x < WORK_X_MAX && this.camera.position.z > WORK_Z_MIN && this.camera.position.z < WORK_Z_MAX && this.camera.position.y < 13.0;
    const inHall = this.camera.position.x > -10 && this.camera.position.x < 8 && this.camera.position.z > -38 && this.camera.position.z < -17 && this.camera.position.y < 5.2;
    this.engine.render(this.camera, {
      groundMesh: this.groundMesh,
      sectionActive: this.sectionBox.getState().enabled,
      scanActive: this.scanActive,
      inside: inWork || inHall,
      moving: moved || performance.now() < this.movingUntil,
      hideDuringSkyBake: [this.leafInstMesh],
    });
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('keydown', this.onKeyDown, { capture: true });
    document.removeEventListener('keyup', this.onKeyUp, { capture: true });
    this.setScanXRay(false);
    this.scanMat.dispose();
    this.sectionBox.dispose();
    disposeObject(this.root);
    this.pbr.dispose();
    this.controls.dispose();
    this.engine.dispose();
  }
}

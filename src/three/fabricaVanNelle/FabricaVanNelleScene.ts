import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { MAIN_Z_NORTH, MAIN_Z_SOUTH, TOBACCO_X_MAX, TOBACCO_X_MIN, VANNELLE_HOTSPOTS, VANNELLE_LAYERS } from './fabricaVanNelleConstants';
import { buildFabricaVanNelleArchitecture, type VanNelleMaterials } from './fabricaVanNelleStructure';
import { buildFabricaVanNelleCampus } from './fabricaVanNelleCampus';
import { FabricaVanNelleWalkEngine } from './fabricaVanNelleWalk';

export { VANNELLE_HOTSPOTS, VANNELLE_LAYERS };

/** Bold Historic Modernist `VAN NELLE` Rooftop Signage Graphic (exact match to Rotterdam aerial!) */
function createVanNelleSignMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const W = 1024;
  const H = 256;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#4c5256';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ece9e1';
  ctx.font = 'bold 148px "Arial Black", "Helvetica", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VAN NELLE', W / 2, H / 2 + 6);
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.88, metalness: 0.04 }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio (#28 · Level 2):
 * Fábrica Van Nelle (1925–1931 · UNESCO) — Brinkman, Van der Vlugt & Mart Stam · Róterdam
 */
export class FabricaVanNelleScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new FabricaVanNelleWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private waterNormalMap!: THREE.Texture;
  private interiorLights: THREE.PointLight[] = [];

  private scanMat = createArchitecturalScanMaterial('#58c4e4', 0.65, 0, 44, THREE.FrontSide);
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
      skySpan: 215,
      exposure: 1.00,
      shadowExtent: 125,
      sunIntensity: 3.55,
      envIntensity: 0.72,
      initialSunNorm: 0.42, // Crisp Dutch coastal light gleaming across the 232 m glass curtain wall & diagonal conveyor bridges!
      fogNear: 340,
      fogFar: 1200,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 1800);
    this.camera.position.set(-118.0, 28.0, 82.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(4.0, 20.0, 16.0);
    this.controls.maxPolarAngle = Math.PI * 0.85;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 420;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    for (const def of VANNELLE_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildFabricaVanNelleCampus(this.layerGroups.site, this.pbr);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;
    this.waterNormalMap = campusRes.waterNormalMap;

    const mats: VanNelleMaterials = {
      whiteConcrete: this.pbr.createPigmentMaterial(
        '#e6e3db',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        6, 4,
        { roughness: 0.76, metalness: 0.02, normalScale: new THREE.Vector2(0.24, 0.24) },
        { scale: 0.14, amount: 0.06, streakAmount: 0.04, baseDirtHeight: 0.6, baseDirtStrength: 0.12, skyBounce: 0.96, cacheId: 'vn-white-conc' },
      ),
      silverSteel: this.pbr.createPaintedSteel('#aeb6bc', { roughness: 0.34, metalness: 0.76, cacheId: 'vn-silver-steel' }),
      darkSteel: this.pbr.createPaintedSteel('#2b3136', { roughness: 0.36, metalness: 0.80, cacheId: 'vn-dark-steel' }),
      spandrelAlum: this.pbr.createPaintedSteel('#cfd5d8', { roughness: 0.38, metalness: 0.66, cacheId: 'vn-spandrel' }),
      curtainGlass: this.pbr.createClearPlateGlass({ opacity: 0.24, color: '#9abecd' }),
      bridgeGlass: this.pbr.createClearPlateGlass({ opacity: 0.34, color: '#a8cad8' }),
      bitumenRoof: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#4a4f54', roughness: 0.92, metalness: 0.04 })),
      terrazzoFloor: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#dcd9d0', roughness: 0.90, metalness: 0.02 })),
      dutchBrick: this.pbr.createPigmentMaterial(
        '#8c4f3c',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        8, 4,
        { roughness: 0.86, metalness: 0.02, normalScale: new THREE.Vector2(0.34, 0.34) },
        { scale: 0.18, amount: 0.09, streakAmount: 0.04, baseDirtHeight: 0.6, baseDirtStrength: 0.15, skyBounce: 0.90, cacheId: 'vn-brick' },
      ),
      steelTable: this.pbr.createPaintedSteel('#bfc6ca', { roughness: 0.26, metalness: 0.86, cacheId: 'vn-table' }),
      vanNelleSign: createVanNelleSignMat(this.pbr),
    };

    const archRes = buildFabricaVanNelleArchitecture(this.layerGroups, mats);
    this.interiorLights = archRes.interiorLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'van-nelle-factory';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(-42.0, 0.0, 34.0);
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
    this.layerGroups.mushroomFrame.position.set(0, 0, 0);
    this.layerGroups.curtainWall.position.set(0, v * 8.0, -v * 12.0);
    this.layerGroups.bridgesDispatch.position.set(0, v * 4.0, v * 14.0);
    this.layerGroups.curvedOffice.position.set(-v * 16.0, 0, 0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(-48.0, 1.70, 36.0), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(20.0, 8.0, 32.0);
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
      target: new THREE.Vector3(...(target ?? [-6.0, 18.0, 20.0])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    for (const pl of this.interiorLights) pl.intensity = 16.0 + dusk * 22.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(-118.0, 28.0, 82.0),
      target: new THREE.Vector3(4.0, 20.0, 16.0),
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

    this.waterNormalMap.offset.x += dt * 0.024;
    this.waterNormalMap.offset.y += dt * 0.010;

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
          .addScaledVector(dir, fwd * 6.0 * dt)
          .addScaledVector(right, strafe * 6.0 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (this.camera.position.y < 1.1) this.camera.position.y = 1.1;

    if (!this.camGoal) this.controls.update();
    const inside = this.camera.position.x > TOBACCO_X_MIN && this.camera.position.x < TOBACCO_X_MAX && this.camera.position.z > MAIN_Z_NORTH && this.camera.position.z < MAIN_Z_SOUTH && this.camera.position.y < 34.0;
    this.engine.render(this.camera, {
      groundMesh: this.groundMesh,
      sectionActive: this.sectionBox.getState().enabled,
      scanActive: this.scanActive,
      inside,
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

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { VANNA_VENTURI_HOTSPOTS, VANNA_VENTURI_LAYERS } from './vannaVenturiConstants';
import { buildVannaVenturiArchitecture, type VannaVenturiMaterials } from './vannaVenturiStructure';
import { buildVannaVenturiCampus } from './vannaVenturiCampus';
import { VannaVenturiWalkEngine } from './vannaVenturiWalk';

export { VANNA_VENTURI_HOTSPOTS, VANNA_VENTURI_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Vanna Venturi House ("Mother's House") — 8330 Millman Street, Chestnut Hill, Philadelphia (1962–1964)
 * Architect: Robert Venturi
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Pale sage-green Chestnut Hill lime stucco (`white_plaster_02` pigmented `#a6b19e`),
 *    Pennsylvania bluestone patio & steps, American white oak floors & stairs (`oak_veneer_01`), limestone fireplace
 *    hearth with charred logs & live flickering flame, dark asphalt shingle split-gable roof & 2K Chestnut Hill lawn
 *  - Real Surveyed Chestnut Hill Philadelphia GIS Context (59 neighboring homes over 0.00°-aligned 2K orthophoto!)
 *    + Autumn-hint Pennsylvania woodland (`buildBotanicalGrove`) + Physical stair-climbing First-Person Walk Engine!
 */
export class VannaVenturiScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new VannaVenturiWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private interiorLights: THREE.PointLight[] = [];
  private flameGroup!: THREE.Group;
  private hearthLight!: THREE.PointLight;
  private emberMat!: THREE.MeshStandardMaterial;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 12, THREE.FrontSide);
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
      skySpan: 95,
      exposure: 1.00,
      shadowExtent: 42,
      sunIntensity: 3.40,
      envIntensity: 0.62,
      initialSunNorm: 0.37, // Crisp SE Pennsylvania sunlight casting crisp applied-arch & split-gable shadows!
      fogNear: 220,
      fogFar: 640,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.14, 920);
    this.camera.position.set(12.5, 5.0, 20.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(0, 4.1, 0);
    this.controls.maxPolarAngle = Math.PI * 0.84;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 200;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    this.emberMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#ff8a30',
      emissive: new THREE.Color('#ff5410'),
      emissiveIntensity: 2.2,
      roughness: 0.4,
    }));

    const mats: VannaVenturiMaterials = {
      sageStucco: this.pbr.createPigmentMaterial(
        '#a5b09d',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        4, 2,
        { roughness: 0.78, metalness: 0.0, normalScale: new THREE.Vector2(0.36, 0.36) },
        { scale: 0.24, amount: 0.10, streakAmount: 0.05, baseDirtHeight: 0.42, baseDirtStrength: 0.14, skyBounce: 0.92, cacheId: 'vv-sage-stucco' },
      ),
      whiteTrim: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#f2efe7', roughness: 0.56, metalness: 0.04 })),
      interiorPlaster: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#eee9df', roughness: 0.84 })),
      roofShingle: this.pbr.createAsphalt(6, 4),
      bluestone: this.pbr.createSidewalkConcrete(5, 4, '#6d7882'),
      concrete: this.pbr.createVenetianTerrazzo(4, 2),
      oak: this.pbr.createWhiteOak(4, 3, '#b88c5c'),
      darkTrim: this.pbr.createPaintedSteel('#282b30', { roughness: 0.40, metalness: 0.65, cacheId: 'vv-dark-trim' }),
      hearthStone: this.pbr.createRomanTravertine(2, 2),
      darkPorch: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#262b27', roughness: 0.88 })),
      clearGlass: this.pbr.createClearPlateGlass({ opacity: 0.26, color: '#9ab6c6' }),
      emberMat: this.emberMat,
      flameMat: this.pbr.trackMaterial(new THREE.MeshBasicMaterial({ color: '#ffae38', transparent: true, opacity: 0.88 })),
      sofaMat: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#6b5a4d', roughness: 0.82 })),
    };

    for (const def of VANNA_VENTURI_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildVannaVenturiCampus(this.layerGroups.site, this.pbr);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const archRes = buildVannaVenturiArchitecture(this.layerGroups, this.pbr, mats);
    this.interiorLights = archRes.interiorLights;
    this.flameGroup = archRes.flameGroup;
    this.hearthLight = archRes.hearthLight;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'vanna-venturi-house';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(3.4, 0.05, 6.4);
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
    this.layerGroups.plinth.position.set(0, 0, 0);
    this.layerGroups.structure.position.set(0, v * 3.5, 0);
    this.layerGroups.billboard.position.set(0, v * 1.5, v * 6.5);
    this.layerGroups.coreStair.position.set(0, v * 5.0, 0);
    this.layerGroups.rearLunette.position.set(0, v * 1.5, -v * 6.5);
    this.layerGroups.interior.position.set(0, v * 0.5, 0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(0, 1.75, 11.5), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(0, 3.0, 2.0);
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

  setSectionEnabled(on: boolean) {
    this.sectionBox.setEnabled(on);
    this.engine.markDirty();
  }

  setSectionBounds(patch: Partial<SectionBoxBounds>) {
    this.sectionBox.setBounds(patch);
    this.engine.markDirty();
  }

  setSectionInverted(inv: boolean) {
    this.sectionBox.setInverted(inv);
    this.engine.markDirty();
  }

  resetSection() {
    this.sectionBox.reset();
    this.engine.markDirty();
  }

  getSectionState(): SectionBoxState {
    return this.sectionBox.getState();
  }

  focusHotspot(pos: [number, number, number], target?: [number, number, number]) {
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [0, 4.1, 0])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.emberMat.emissiveIntensity = 2.0 + dusk * 2.2;
    for (const pl of this.interiorLights) pl.intensity = 9.0 + dusk * 16.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(12.5, 5.0, 20.5),
      target: new THREE.Vector3(0, 4.1, 0),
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
    const t = this.clock.elapsedTime;
    let moved = false;

    if (this.scanActive) this.scanMat.uniforms.uTime.value = t;

    // Live subtle domestic hearth fire flicker inside the competing central fireplace!
    const flicker = 0.90 + Math.sin(t * 7.8) * 0.12 + Math.cos(t * 13.4) * 0.06;
    this.flameGroup.scale.set(1, flicker, 1);
    this.hearthLight.intensity = 5.2 * flicker;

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
          .addScaledVector(dir, fwd * 4.5 * dt)
          .addScaledVector(right, strafe * 4.5 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (this.camera.position.y < 1.1) this.camera.position.y = 1.1;

    if (!this.camGoal) this.controls.update();
    const inside = Math.abs(this.camera.position.x) < 6.8 && Math.abs(this.camera.position.z) < 4.0 && this.camera.position.y < 8.2;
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

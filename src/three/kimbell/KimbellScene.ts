import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { KIMBELL_HOTSPOTS, KIMBELL_LAYERS } from './kimbellConstants';
import { buildKimbellArchitecture, type KimbellMaterials } from './kimbellStructure';
import { buildKimbellCampus } from './kimbellCampus';
import { KimbellWalkEngine } from './kimbellWalk';

export { KIMBELL_HOTSPOTS, KIMBELL_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio (#23 · Level 2 Kickoff!):
 * Kimbell Art Museum — 3333 Camp Bowie Blvd, Fort Worth, Texas (1966–1972)
 * Architect: Louis I. Kahn · Structural Engineer: August Komendant
 *
 * Full Photoreal ArchViz Pro Implementation:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Pale silky architectural concrete cycloid vaults (`white_plaster_02`), lead-coated
 *    copper vault roofing, warm unfilled Italian Bagni di Tivoli Roman travertine (`roman_travertine`), quarter-sawn
 *    American white oak gallery floors (`oak_veneer_01`), brushed stainless service channels & perforated aluminum
 *    natural-light reflectors creating Kahn's celebrated "silvery glow" across all 16 vaults!
 *  - Real Surveyed Fort Worth Cultural District GIS Context (27 buildings including Renzo Piano's 2013 Pavilion &
 *    Tadao Ando's Modern Art Museum aligned 0.00° over 2K orthophoto!) + Twin Animated Reflecting Pools + Walk Engine!
 */
export class KimbellScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new KimbellWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private waterNormalMap!: THREE.Texture;
  private interiorLights: THREE.PointLight[] = [];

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
      skySpan: 175,
      exposure: 1.00,
      shadowExtent: 74,
      sunIntensity: 3.55,
      envIntensity: 0.68,
      initialSunNorm: 0.40, // Warm bright Texas sunlight casting crisp portico shadows across the reflecting pools!
      fogNear: 280,
      fogFar: 980,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.16, 1500);
    this.camera.position.set(46.0, 12.5, 58.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(0.0, 4.2, 8.0);
    this.controls.maxPolarAngle = Math.PI * 0.84;
    this.controls.minDistance = 1.8;
    this.controls.maxDistance = 320;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    for (const def of KIMBELL_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildKimbellCampus(this.layerGroups.site, this.pbr);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;
    this.waterNormalMap = campusRes.waterNormalMap;

    const mats: KimbellMaterials = {
      kahnConcrete: this.pbr.createPigmentMaterial(
        '#d7d4cc',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        5, 3,
        { roughness: 0.68, metalness: 0.02, normalScale: new THREE.Vector2(0.26, 0.26) },
        { scale: 0.16, amount: 0.08, streakAmount: 0.04, baseDirtHeight: 0.5, baseDirtStrength: 0.12, skyBounce: 0.96, cacheId: 'kb-concrete' },
      ),
      leadCopper: this.pbr.createPaintedSteel('#7a7d79', { roughness: 0.44, metalness: 0.62, cacheId: 'kb-lead-copper' }),
      travertine: this.pbr.createRomanTravertine(6, 4),
      whiteOak: this.pbr.createWhiteOak(8, 6, '#c7a474'),
      stainless: this.pbr.createPaintedSteel('#c6ccd0', { roughness: 0.28, metalness: 0.88, cacheId: 'kb-stainless' }),
      reflectorAlum: this.pbr.createPaintedSteel('#dde2e6', { roughness: 0.24, metalness: 0.82, cacheId: 'kb-reflector' }),
      reflectorGlow: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#f5f8fa',
        emissive: new THREE.Color('#dce8f2'),
        emissiveIntensity: 0.85,
        roughness: 0.3,
      })),
      darkSteel: this.pbr.createPaintedSteel('#24272b', { roughness: 0.36, metalness: 0.78, cacheId: 'kb-dark-steel' }),
      clearGlass: this.pbr.createClearPlateGlass({ opacity: 0.24, color: '#9ab9ca' }),
      skylightAcrylic: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#eff6fa',
        emissive: new THREE.Color('#ddebf4'),
        emissiveIntensity: 0.55,
        roughness: 0.22,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      })),
      poolWater: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#1e4856',
        roughness: 0.08,
        metalness: 0.46,
        normalMap: this.waterNormalMap,
        normalScale: new THREE.Vector2(0.24, 0.24),
        envMapIntensity: 1.65,
      })),
      gravel: this.pbr.createVenetianTerrazzo(10, 8),
    };

    const archRes = buildKimbellArchitecture(this.layerGroups, this.pbr, mats);
    this.interiorLights = archRes.interiorLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'kimbell-art-museum';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(3.2, 0.36, 22.0);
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
    this.layerGroups.waterGarden.position.set(0, 0, 0);
    this.layerGroups.structure.position.set(0, v * 8.5, 0);
    this.layerGroups.travertineEnvelope.position.set(0, v * 2.0, -v * 6.0);
    this.layerGroups.lightFixtures.position.set(0, v * 14.0, 0);
    this.layerGroups.galleries.position.set(0, v * 0.8, 0);
    this.layerGroups.artCollection.position.set(0, v * 3.5, v * 4.0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(0.0, 1.70, 36.0), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(0.0, 3.0, 8.0);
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
      target: new THREE.Vector3(...(target ?? [0.0, 4.2, 8.0])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    for (const pl of this.interiorLights) pl.intensity = 12.5 + dusk * 18.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(46.0, 12.5, 58.0),
      target: new THREE.Vector3(0.0, 4.2, 8.0),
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

    // Gentle breeze ripple across the twin West reflecting pools
    this.waterNormalMap.offset.x += dt * 0.022;
    this.waterNormalMap.offset.y += dt * 0.012;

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
          .addScaledVector(dir, fwd * 5.2 * dt)
          .addScaledVector(right, strafe * 5.2 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (this.camera.position.y < 1.1) this.camera.position.y = 1.1;

    if (!this.camGoal) this.controls.update();
    const inside = Math.abs(this.camera.position.x) < 47.0 && Math.abs(this.camera.position.z) < 25.0 && this.camera.position.y < 7.2;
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

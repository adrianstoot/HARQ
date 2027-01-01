import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { PRAVDA_HOTSPOTS, PRAVDA_LAYERS } from './pravdaConstants';
import {
  buildPravdaArchitecture,
  createAgitpropBoardTexture,
  createClockDialTexture,
  createPravdaSignTexture,
  createSearchlightBeamAlpha,
  type PravdaMaterials,
} from './pravdaStructure';
import { buildPravdaCampus } from './pravdaCampus';
import { PravdaWalkEngine } from './pravdaWalk';

export { PRAVDA_HOTSPOTS, PRAVDA_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Studio:
 * Leningradskaya Pravda Newspaper Building (Sede del diario Pravda)
 * Architects: Vesnin Brothers (Aleksandr, Víktor & Leonid Vesnin) · 1924 · Strastnaya Square, Moscow
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: `granite_2k`, `concrete_floor_02`, `oak_veneer_01`, `red_brick_03`, `stone_tiles_02` & rolled structural steel
 *  - Live Kinetic Constructivist Machine: Animated panoramic glazed elevator cab, live 3D public station clock hands,
 *    rotating rooftop agitprop bulletin board, gently sweeping sky searchlight with volumetric cone & moving 1920s Moscow tramcar!
 *  - Real Surveyed Moscow Strastnaya / Pushkinskaya Square GIS Context (49 real buildings over 2K orthophoto!)
 *  - Physical Walk Collisions blocking the 6×6 m tower & external elevator shaft
 */
export class PravdaScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new PravdaWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private tramGroup!: THREE.Group;
  private roomLights: THREE.PointLight[] = [];
  private elevatorCab!: THREE.Group;
  private rotatingBoard!: THREE.Group;
  private searchlightHead!: THREE.Group;
  private clockMinuteHand!: THREE.Object3D;
  private signMat!: THREE.MeshStandardMaterial;
  private clockMat!: THREE.MeshStandardMaterial;
  private lampGlowMat!: THREE.MeshStandardMaterial;
  private searchLensMat!: THREE.MeshStandardMaterial;
  private searchBeamMat!: THREE.MeshBasicMaterial;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 35, THREE.FrontSide);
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
      skySpan: 98,
      exposure: 1.02,
      shadowExtent: 46,
      sunIntensity: 3.40,
      envIntensity: 0.54,
      initialSunNorm: 0.36, // Warm SE sunlight catching the South & East glass facades, «ЛЕНИНГРАДСКАЯ ПРАВДА» sign & clock!
      fogNear: 245,
      fogFar: 640,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.14, 900);
    this.camera.position.set(39.0, 17.5, 43.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(-0.4, 15.8, 0.0);
    this.controls.maxPolarAngle = Math.PI * 0.82;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 240;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    const signTex = createPravdaSignTexture(this.pbr);
    this.signMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: new THREE.Color('#ffe8be'),
      emissiveIntensity: 0.24,
      roughness: 0.44,
      metalness: 0.06,
    }));
    const clockTex = createClockDialTexture(this.pbr);
    this.clockMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      map: clockTex,
      emissiveMap: clockTex,
      emissive: new THREE.Color('#fff2d2'),
      emissiveIntensity: 0.26,
      roughness: 0.40,
    }));
    this.lampGlowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff1cc',
      emissive: new THREE.Color('#ffd380'),
      emissiveIntensity: 1.45,
      roughness: 0.25,
    }));
    this.searchLensMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff8e2',
      emissive: new THREE.Color('#ffe6a6'),
      emissiveIntensity: 2.2,
      roughness: 0.14,
    }));
    this.searchBeamMat = this.pbr.trackMaterial(new THREE.MeshBasicMaterial({
      color: '#ffecc0',
      alphaMap: createSearchlightBeamAlpha(this.pbr),
      transparent: true,
      opacity: 0.03,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }));
    const agitpropTex = createAgitpropBoardTexture(this.pbr);
    const agitpropMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      map: agitpropTex,
      roughness: 0.44,
      metalness: 0.06,
    }));

    const mats: PravdaMaterials = {
      steel: this.pbr.createPaintedSteel('#38404a', { roughness: 0.36, metalness: 0.70, cacheId: 'pr-steel' }),
      lightSteel: this.pbr.createPigmentMaterial(
        '#9ea6b0',
        'assets/v6/kamakura/surfaces/metal-n.webp',
        'assets/v6/kamakura/surfaces/metal-r.webp',
        1, 4,
        { roughness: 0.28, metalness: 0.86, envMapIntensity: 1.6 },
      ),
      slab: this.pbr.createSidewalkConcrete(2, 2, '#b6b2a8'),
      graniteCurb: this.pbr.createSidewalkConcrete(6, 5, '#bcb6aa'),
      oak: this.pbr.createWhiteOak(2, 1, '#d4aa74'),
      brick: this.pbr.createRedBrick(4, 2),
      glass: this.pbr.createClearPlateGlass({ opacity: 0.30, color: '#8eb4c8' }),
      vermilion: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#c42419', roughness: 0.36, metalness: 0.14 })),
      sign: this.signMat,
      agitprop: agitpropMat,
      clockFace: this.clockMat,
      lampGlow: this.lampGlowMat,
      searchLens: this.searchLensMat,
      searchBeam: this.searchBeamMat,
      tramCream: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#e4dbc7', roughness: 0.44, metalness: 0.08 })),
      tramRed: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9c281e', roughness: 0.40, metalness: 0.12 })),
    };

    for (const def of PRAVDA_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildPravdaCampus(this.layerGroups.site, this.pbr, mats);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;
    this.tramGroup = campusRes.tramGroup;

    const archRes = buildPravdaArchitecture(this.layerGroups, mats);
    this.roomLights = archRes.roomLights;
    this.elevatorCab = archRes.elevatorCab;
    this.rotatingBoard = archRes.rotatingBoard;
    this.searchlightHead = archRes.searchlightHead;
    this.clockMinuteHand = archRes.clockMinuteHand;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'pravda-tower-building';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(4.2, 0.14, 5.4);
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
    this.layerGroups.structure.position.set(0, 0, 0);
    this.layerGroups.interior.position.set(0, v * 2.2, 0);
    this.layerGroups.envelope.position.set(v * 3.8, v * 1.4, v * 3.8);
    this.layerGroups.elevator.position.set(-v * 5.2, v * 2.0, 0);
    this.layerGroups.media.position.set(v * 2.4, v * 6.0, v * 4.5);
    this.layerGroups.crown.position.set(0, v * 9.5, 0);
    this.engine.markDirty();
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      this.camera.fov = 56;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.85;
      this.controls.minDistance = 0.5;
      this.camera.position.set(8.8, 1.82, 11.4);
      this.controls.target.set(-0.4, 6.2, 0.0);
      this.controls.update();
      (document.activeElement as HTMLElement | null)?.blur?.();
    } else {
      this.camera.fov = 38;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.82;
      this.controls.minDistance = 2.4;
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

  setSectionEnabled(on: boolean) {
    this.sectionBox.setEnabled(on);
    this.engine.markDirty();
  }
  setSectionBounds(patch: Partial<SectionBoxBounds>) { this.sectionBox.setBounds(patch); }
  setSectionInverted(inv: boolean) { this.sectionBox.setInverted(inv); }
  resetSection() {
    this.sectionBox.reset();
    this.engine.markDirty();
  }
  getSectionState(): SectionBoxState { return this.sectionBox.getState(); }

  focusHotspot(pos: [number, number, number], target?: [number, number, number]) {
    this.camera.fov = 38;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [-0.4, 16.2, 0])),
    };
    this.movingUntil = performance.now() + 900;
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dayArc = Math.sin(THREE.MathUtils.clamp(hourNorm, 0.05, 0.95) * Math.PI);
    const dusk = Math.max(0, 1 - dayArc * 1.15);
    this.signMat.emissiveIntensity = 0.24 + dusk * 1.6;
    this.clockMat.emissiveIntensity = 0.26 + dusk * 1.4;
    this.lampGlowMat.emissiveIntensity = 1.4 + dusk * 2.0;
    this.searchLensMat.emissiveIntensity = 2.0 + dusk * 3.0;
    this.searchBeamMat.opacity = 0.025 + dusk * 0.26;
    for (const pl of this.roomLights) {
      pl.intensity = 5.5 + dusk * 14.0;
    }
  }

  resetView() {
    this.camera.fov = 38;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(39.0, 17.5, 43.5),
      target: new THREE.Vector3(-0.4, 15.8, 0.0),
    };
    this.movingUntil = performance.now() + 900;
  }

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.code);
    if (e.key) this.keys.add(e.key.toLowerCase());
    if (this.walking && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
  };
  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
    if (e.key) this.keys.delete(e.key.toLowerCase());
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
    const now = performance.now();
    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;
    if (this.scanActive) this.scanMat.uniforms.uTime.value = t;

    // 1) Live Animated Panoramic Vermilion Glass Elevator Cab gliding from Floor 1 to Floor 6!
    this.elevatorCab.position.y = THREE.MathUtils.lerp(2.4, 21.8, 0.5 + 0.5 * Math.sin(t * 0.45));
    // 2) Live Rotating Rooftop Agitprop Bulletin Board & Sweeping Sky Searchlight!
    this.rotatingBoard.rotation.y = t * 0.45;
    this.searchlightHead.rotation.y = Math.sin(t * 0.55) * 0.65 + 0.45;
    // 3) Live Moving Public Station Clock Hand!
    this.clockMinuteHand.rotation.z = -t * 0.12 - 0.9;
    // 4) Vintage 1920s Moscow Tramcar gliding along Strastnaya Square!
    const span = 140;
    this.tramGroup.position.x = (((16.5 + t * 3.8 + span / 2) % span) + span) % span - span / 2;

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-5.4 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      this.movingUntil = now + 120;
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.06) this.camGoal = null;
    }

    if (this.walking) {
      let fwd = 0;
      let strafe = 0;
      if (this.keys.has('KeyW') || this.keys.has('w') || this.keys.has('ArrowUp')) fwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('s') || this.keys.has('ArrowDown')) fwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('d') || this.keys.has('ArrowRight')) strafe += 1;
      if (this.keys.has('KeyA') || this.keys.has('a') || this.keys.has('ArrowLeft')) strafe -= 1;
      fwd += this.touchMove.y;
      strafe += this.touchMove.x;
      if (fwd !== 0 || strafe !== 0) {
        this.movingUntil = now + 140;
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        dir.y = 0;
        dir.normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        const speed = 5.5 * dt;
        const solved = this.walkEngine.resolveMove(
          this.camera.position,
          (dir.x * fwd + right.x * strafe) * speed,
          (dir.z * fwd + right.z * strafe) * speed,
        );
        const adx = solved.x - this.camera.position.x;
        const adz = solved.z - this.camera.position.z;
        this.camera.position.x = solved.x;
        this.camera.position.z = solved.z;
        this.controls.target.x += adx;
        this.controls.target.z += adz;
        this.camera.position.y = 1.82;
      }
    }

    this.controls.update();
    if (this.camera.position.y < 1.3) this.camera.position.y = 1.3;

    const moving = now < this.movingUntil || !!this.camGoal || this.walking;
    this.engine.render(this.camera, {
      groundMesh: this.groundMesh,
      sectionActive: this.sectionBox.getState().enabled,
      scanActive: this.scanActive,
      inside: false,
      moving,
      hideDuringSkyBake: [this.leafInstMesh, this.sectionBox.helperMesh],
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

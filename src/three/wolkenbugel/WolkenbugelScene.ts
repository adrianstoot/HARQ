import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import {
  SLAB_Y,
  WOLKENBUGEL_HOTSPOTS,
  WOLKENBUGEL_LAYERS,
} from './wolkenbugelConstants';
import {
  buildWolkenbugelArchitecture,
  createWolkenBannerTexture,
  type WolkenbugelArchResult,
  type WolkenbugelMaterials,
} from './wolkenbugelStructure';
import { buildWolkenbugelCampus } from './wolkenbugelCampus';
import { WolkenbugelWalkEngine } from './wolkenbugelWalk';

export { WOLKENBUGEL_HOTSPOTS, WOLKENBUGEL_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Studio:
 * Estribanubes / Wolkenbügel («Cloud Iron» · Horizontal Skyscraper)
 * Architects: El Lissitzky & Emil Roth · 1924–1925 · Nikitsky Gate Square, Moscow Boulevard Ring
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: `concrete_wall_006`, `granite_2k`, `stone_tiles_02`, `concrete_floor_02` & rolled structural steel
 *  - Real Surveyed Nikitsky Gate Square Moscow GIS Context (72 real Moscow Boulevard Ring blocks + TASS + Great Ascension Church over 2K orthophoto!)
 *  - Live Animated 6 Glazed Constructivist Lifts inside the 50 m Piers + Live Vintage 1920s Moscow Electric Tramcars gliding underneath!
 *  - Physical Street-Level Walk Collisions blocking the 3 concrete elevator piers
 */
export class WolkenbugelScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new WolkenbugelWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private officeLights: THREE.PointLight[] = [];
  private elevatorCabs: WolkenbugelArchResult['elevatorCabs'] = [];
  private movingTrams: WolkenbugelArchResult['movingTrams'] = [];
  private glowStripMat!: THREE.MeshStandardMaterial;
  private beaconMat!: THREE.MeshStandardMaterial;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 72, THREE.FrontSide);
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
      skySpan: 138,
      exposure: 1.02,
      shadowExtent: 108,
      sunIntensity: 3.40,
      envIntensity: 0.52,
      initialSunNorm: 0.36, // Warm SE sunlight catching the 50 m piers, X-trusses & «ВОЛКЕНБЮГЕЛЬ» sign!
      fogNear: 280,
      fogFar: 740,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.25, 1100);
    this.camera.position.set(104, 46, 128);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(-6, 35, 4);
    this.controls.maxPolarAngle = Math.PI * 0.85;
    this.controls.minDistance = 4.0;
    this.controls.maxDistance = 360;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();
    if (this.camera.position.y < 1.4) this.camera.position.y = 1.4;

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    this.glowStripMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff2d2',
      emissive: new THREE.Color('#ffd48a'),
      emissiveIntensity: 0.95,
      roughness: 0.28,
    }));
    this.beaconMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#ff4838',
      emissive: new THREE.Color('#ff2e1f'),
      emissiveIntensity: 2.0,
      roughness: 0.24,
    }));

    const mats: WolkenbugelMaterials = {
      concrete: this.pbr.createSidewalkConcrete(2, 6, '#cbc9c2'),
      deckConcrete: this.pbr.createSidewalkConcrete(8, 8, '#b6b4ad'),
      darkSteel: this.pbr.createPaintedSteel('#363d47', { roughness: 0.36, metalness: 0.68, cacheId: 'wb-steel' }),
      railSteel: this.pbr.createPigmentMaterial(
        '#98a0a8',
        'assets/v6/kamakura/surfaces/metal-n.webp',
        'assets/v6/kamakura/surfaces/metal-r.webp',
        1, 8,
        { roughness: 0.28, metalness: 0.86, envMapIntensity: 1.55 },
      ),
      graniteTrim: this.pbr.createGranite(4, 1, '#c2baac'),
      glass: this.pbr.createClearPlateGlass({ opacity: 0.32, color: '#8db2c6' }),
      vermilion: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#c42419', roughness: 0.36, metalness: 0.14 })),
      tramCream: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#e4dbc7', roughness: 0.44, metalness: 0.08 })),
      tramRed: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#9c281e', roughness: 0.40, metalness: 0.12 })),
      banner: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: createWolkenBannerTexture(this.pbr), roughness: 0.52, metalness: 0.08 })),
      glowStrip: this.glowStripMat,
      beacon: this.beaconMat,
    };

    for (const def of WOLKENBUGEL_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildWolkenbugelCampus(this.layerGroups.site, this.pbr, mats);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const archRes = buildWolkenbugelArchitecture(this.layerGroups, mats);
    this.officeLights = archRes.officeLights;
    this.elevatorCabs = archRes.elevatorCabs;
    this.movingTrams = archRes.movingTrams;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'wolkenbugel-megastructure';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(-22, 0.0, 14.0);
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
    this.layerGroups.transit.position.y = 0;
    this.layerGroups.pylons.position.y = v * 2.0;
    this.layerGroups.structure.position.y = v * 12.0;
    this.layerGroups.interior.position.y = v * 22.0;
    this.layerGroups.envelope.position.y = v * 32.0;
    this.layerGroups.graphics.position.y = v * 42.0;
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
      this.controls.minDistance = 0.6;
      this.camera.position.set(16, 1.8, 36);
      this.controls.target.set(-16, 24, -12);
      this.controls.update();
    if (this.camera.position.y < 1.4) this.camera.position.y = 1.4;
      (document.activeElement as HTMLElement | null)?.blur?.();
    } else {
      this.camera.fov = 38;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.494;
      this.controls.minDistance = 4.0;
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
      target: new THREE.Vector3(...(target ?? [-6, 35, 4])),
    };
    this.movingUntil = performance.now() + 900;
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dayArc = Math.sin(THREE.MathUtils.clamp(hourNorm, 0.05, 0.95) * Math.PI);
    const dusk = Math.max(0, 1 - dayArc * 1.15);
    this.glowStripMat.emissiveIntensity = 0.85 + dusk * 2.3;
    this.beaconMat.emissiveIntensity = 1.8 + dusk * 2.5;
    for (const pl of this.officeLights) {
      pl.intensity = 12.0 + dusk * 28.0;
    }
  }

  resetView() {
    this.camera.fov = 38;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(104, 46, 128),
      target: new THREE.Vector3(-6, 35, 4),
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

    // 1) Live Animated Glazed Constructivist Lifts inside all 3 50 m Piers!
    for (const cab of this.elevatorCabs) {
      const f = 0.5 + 0.5 * Math.sin(t * 0.34 + cab.phase);
      cab.mesh.position.y = THREE.MathUtils.lerp(4.0, SLAB_Y + 9.0, f);
    }

    // 2) Vintage 1920s Moscow Electric Tramcars gliding peacefully underneath the 50 m skybridge!
    for (const tr of this.movingTrams) {
      const span = 150;
      const raw = ((tr.baseOffset + tr.dir * t * tr.speed + span / 2) % span + span) % span - span / 2;
      if (tr.axis === 'x') tr.grp.position.x = raw;
      else tr.grp.position.z = raw;
    }

    // 3) Subtle Aviation Beacon Pulse
    this.beaconMat.emissiveIntensity = 1.6 + 1.1 * (0.5 + 0.5 * Math.sin(t * 3.2));

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-5.4 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      this.movingUntil = now + 120;
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.08) this.camGoal = null;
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
        const speed = 8.5 * dt;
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
        this.camera.position.y = 1.8;
      }
    }

    this.controls.update();
    if (this.camera.position.y < 1.4) this.camera.position.y = 1.4;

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

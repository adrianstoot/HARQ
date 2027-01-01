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
  FLOOR_Y,
  SWISS_PAVILION_HOTSPOTS,
  SWISS_PAVILION_LAYERS,
} from './swissPavilionConstants';
import {
  buildSwissPavilionArchitecture,
  type SwissPavilionMaterials,
} from './swissPavilionStructure';
import { buildSwissPavilionCampus } from './swissPavilionCampus';
import { SwissPavilionWalkEngine } from './swissPavilionWalk';

export { SWISS_PAVILION_HOTSPOTS, SWISS_PAVILION_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Studio:
 * Swiss Sound Box Pavilion («Klangkörper Schweiz» · Pabellón Suizo Expo 2000)
 * Architect: Peter Zumthor · Structural Engineer: Jürg Conzett · Hannover, Germany · 2000
 *
 * Upgraded to Full Photoreal ArchViz Pro Standard:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Poly Haven `larch_timber`, `asphalt_02`, `concrete_floor_02`, `oak_veneer_01`, AmbientCG 2K `clean_cut_grass`
 *  - 12 Dry-Stacked Swiss Larch & Douglas Fir Batteries (38 courses + Querlatten air-drying spacers + Wortkörper light calligraphy!)
 *  - True 3D Helical Spiral Steel Coil Springs (TubeGeometry) + Threaded Tension Rods + Folded Galvanized Rainwater Channels
 *  - 3 Freestanding Elliptical Charcoal Service Cores with Illuminated Swiss Wine Bar & Bottle Shelving
 *  - Real Surveyed Expo 2000 Hannover GIS Context (30 real buildings over 2K orthophoto, MVRDV Netherlands Pavilion with animated wind turbines, UK Pavilion, German Pavilion & 115 surveyed trees!)
 *  - Physical Walk Collision Engine preventing wall/core clipping while weaving through the 9 m sunlit timber canyons
 */
export class SwissPavilionScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new SwissPavilionWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private windTurbineRotors: THREE.Group[] = [];
  private stageLights: THREE.PointLight[] = [];
  private wortkoerperMats: THREE.MeshBasicMaterial[] = [];
  private glowMat!: THREE.MeshStandardMaterial;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 11, THREE.FrontSide);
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

    // 1) Photorealistic Hannover Expo 2000 Daylight Sky + PantheonOptics + StudioSky!
    // initialSunNorm: 0.38 places the sun cleanly in South-East so the Hero facade & timber slats glow in golden sunlight!
    this.engine = new ArchvizPhotorealEngine(container, {
      skySpan: 94,
      exposure: 1.04,
      shadowExtent: 64,
      sunIntensity: 3.45,
      envIntensity: 0.56,
      initialSunNorm: 0.38,
      fogNear: 245,
      fogFar: 640,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    // 2) Architectural Hero Camera along Boulevard der EU looking NW across the porous 51×51×9 m labyrinth
    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.14, 900);
    this.camera.position.set(41.5, 9.8, 44.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(-2.0, 4.3, 0.0);
    this.controls.maxPolarAngle = Math.PI * 0.494;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 265;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    // 3) Real Photographic CC0 PBR Material Library
    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    this.glowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff4dc',
      emissive: new THREE.Color('#ffd38a'),
      emissiveIntensity: 1.55,
      roughness: 0.24,
    }));

    const mats: SwissPavilionMaterials = {
      larch: this.pbr.createLarchTimber(5, 1, '#f0d4a0'),
      larchSpacer: this.pbr.createLarchTimber(1, 1, '#d8b47c'),
      galvSteel: this.pbr.createPigmentMaterial(
        '#aeb6be',
        'assets/v6/kamakura/surfaces/metal-n.webp',
        'assets/v6/kamakura/surfaces/metal-r.webp',
        3, 3,
        { roughness: 0.34, metalness: 0.80, envMapIntensity: 1.55 },
      ),
      springSteel: this.pbr.createPaintedSteel('#3c434c', { roughness: 0.32, metalness: 0.84, cacheId: 'sp-spring' }),
      charcoalCore: this.pbr.createPaintedSteel('#1e2126', { roughness: 0.56, metalness: 0.26, cacheId: 'sp-core' }),
      asphaltFloor: this.pbr.createAsphalt(12, 12, '#3a3e44'),
      concrete: this.pbr.createConcrete(6, 2, '#c6c2b8'),
      darkOakStage: this.pbr.createWhiteOak(2, 2, '#9a7149'),
      swissRed: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#c42222', roughness: 0.44, metalness: 0.06 })),
      chrome: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#e6ecf2', metalness: 0.94, roughness: 0.14, envMapIntensity: 1.85 })),
      leather: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#1b1918', roughness: 0.36, metalness: 0.06 })),
      wineBottleGreen: this.pbr.trackMaterial(new THREE.MeshPhysicalMaterial({ color: '#1f4a28', roughness: 0.08, metalness: 0.05, clearcoat: 1.0, reflectivity: 0.9 })),
      wineBottleAmber: this.pbr.trackMaterial(new THREE.MeshPhysicalMaterial({ color: '#7a4514', roughness: 0.08, metalness: 0.05, clearcoat: 1.0, reflectivity: 0.9 })),
      barGlass: this.pbr.createClearPlateGlass({ opacity: 0.34, color: '#9ab6c6' }),
      glow: this.glowMat,
      darkVoid: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#121518', roughness: 0.96 })),
    };

    // 4) Initialize all 7 tectonic layers
    for (const def of SWISS_PAVILION_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // 5) Build Real Expo 2000 Hannover GIS Context + Zumthor's Tectonic Timber Sound Box!
    const campusRes = buildSwissPavilionCampus(this.layerGroups.site, this.pbr, mats);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;
    this.windTurbineRotors = campusRes.windTurbineRotors;

    const archRes = buildSwissPavilionArchitecture(this.layerGroups, this.pbr, mats);
    this.stageLights = archRes.stageLights;
    this.wortkoerperMats = archRes.wortkoerperMats;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'swiss-pavilion-building';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(-1.4, FLOOR_Y, 17.5);
    this.root.add(this.scaleFigure);
    this.scene.add(this.root);

    // 6) Calibrated Free 6-Plane CAD Section Box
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

  /** Architectural Tectonic Exploded View: slab -> interior/cores -> 12 stacked larch batteries -> gutters -> tension rods & 3D springs! */
  setExploded(v: number) {
    this.layerGroups.slab.position.y = 0;
    this.layerGroups.interior.position.y = v * 1.5;
    this.layerGroups.cores.position.y = v * 3.2;
    this.layerGroups.stacks.position.y = v * 6.0;
    this.layerGroups.gutters.position.y = v * 10.6;
    this.layerGroups.tension.position.y = v * 14.5;
    this.engine.markDirty();
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      // Spawn cleanly inside the sunlit South entrance timber canyon facing the central acoustic courtyard & Wortkörper walls!
      this.camera.fov = 56;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.85;
      this.controls.minDistance = 0.4;
      this.camera.position.set(-1.4, FLOOR_Y + 1.70, 22.8);
      this.controls.target.set(-1.8, FLOOR_Y + 1.95, 16.0);
      this.controls.update();
      (document.activeElement as HTMLElement | null)?.blur?.();
    } else {
      this.camera.fov = 38;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.494;
      this.controls.minDistance = 1.6;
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
    const insideCorridor = Math.abs(pos[0]) < 24.5 && Math.abs(pos[2]) < 24.5 && pos[1] < 8.5;
    this.camera.fov = insideCorridor ? 54 : 38;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [0, 4.2, 0])),
    };
    this.movingUntil = performance.now() + 900;
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dayArc = Math.sin(THREE.MathUtils.clamp(hourNorm, 0.05, 0.95) * Math.PI);
    const dusk = Math.max(0, 1 - dayArc * 1.15);
    this.glowMat.emissiveIntensity = 1.4 + dusk * 2.1;
    for (const pl of this.stageLights) {
      pl.intensity = 7.5 + dusk * 15.0;
    }
    for (const wm of this.wortkoerperMats) {
      wm.opacity = 0.52 + dusk * 0.44;
    }
  }

  resetView() {
    this.camera.fov = 38;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(41.5, 9.8, 44.5),
      target: new THREE.Vector3(-2.0, 4.3, 0.0),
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
    if (this.scanActive) this.scanMat.uniforms.uTime.value = this.clock.elapsedTime;

    // Gentle real-time wind turbine rotation atop MVRDV's Netherlands Pavilion across Boulevard der EU!
    for (let i = 0; i < this.windTurbineRotors.length; i++) {
      this.windTurbineRotors[i].rotation.z -= dt * (0.85 + i * 0.14);
    }

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-5.4 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      this.movingUntil = now + 120;
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.05) this.camGoal = null;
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
        const speed = 5.4 * dt;
        const reqDx = (dir.x * fwd + right.x * strafe) * speed;
        const reqDz = (dir.z * fwd + right.z * strafe) * speed;

        const solved = this.walkEngine.resolveMove(this.camera.position, reqDx, reqDz);
        const appliedDx = solved.x - this.camera.position.x;
        const appliedDz = solved.z - this.camera.position.z;
        this.camera.position.x = solved.x;
        this.camera.position.z = solved.z;
        this.controls.target.x += appliedDx;
        this.controls.target.z += appliedDz;

        const floorY = this.walkEngine.getFloorHeightAt(this.camera.position.x, this.camera.position.z);
        const targetEyeY = floorY + 1.70;
        const dy = (targetEyeY - this.camera.position.y) * Math.min(1, dt * 10);
        this.camera.position.y += dy;
        this.controls.target.y += dy;
      }
    }

    this.controls.update();

    const inside = Math.abs(this.camera.position.x) < 25.5 && Math.abs(this.camera.position.z) < 25.5 && this.camera.position.y < 9.2;
    const moving = now < this.movingUntil || !!this.camGoal || this.walking;
    this.engine.render(this.camera, {
      groundMesh: this.groundMesh,
      sectionActive: this.sectionBox.getState().enabled,
      scanActive: this.scanActive,
      inside,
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

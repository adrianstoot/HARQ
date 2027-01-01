import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { WEISSENHOF_HOTSPOTS, WEISSENHOF_LAYERS } from './weissenhofConstants';
import { buildWeissenhofArchitecture, type WeissenhofMaterials } from './weissenhofStructure';
import { buildWeissenhofCampus } from './weissenhofCampus';
import { WeissenhofWalkEngine } from './weissenhofWalk';

export { WEISSENHOF_HOTSPOTS, WEISSENHOF_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Weissenhof Estate Apartment Block (Bloque de Viviendas de la Weissenhofsiedlung)
 * Architect: Ludwig Mies van der Rohe · 1927 · Am Weissenhof 14–20, Stuttgart (48.80025° N, 9.17742° E)
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Villa Savoye-grade white lime plaster (`white_plaster_02`), rolled structural steel,
 *    tubular chrome, `concrete_floor_02` hillside plinth, `oak_veneer_01` movable partitions, 2K `clean_cut_grass` & `asphalt_02`
 *  - Authentic 1927 International Style Tectonics: 57 instanced steel columns (19 bays @ 4 m), 4 Zweispänner stair cores,
 *    72 m continuous horizontal ribbon glazing, numbered Am Weissenhof 14–20 portals, 2nd-floor showpiece with
 *    sculpted tubular chrome MR10 cantilever chairs, & communal rooftop terrace with laundry pavilions!
 *  - Real Surveyed Stuttgart Weissenhofsiedlung GIS Context (64 real Werkbund & hillside buildings over 0°-aligned 2K orthophoto!)
 */
export class WeissenhofMiesScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new WeissenhofWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private flatLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 18, THREE.FrontSide);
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
      skySpan: 108,
      exposure: 1.00,
      shadowExtent: 58,
      sunIntensity: 3.35,
      envIntensity: 0.56,
      initialSunNorm: 0.37, // Crisp SE Stuttgart sunlight grazing the 72 m white stucco slab & continuous ribbon glazing!
      fogNear: 245,
      fogFar: 640,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(39, w / h, 0.16, 950);
    this.camera.position.set(50, 14.5, 45);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(0, 6.8, 0);
    this.controls.maxPolarAngle = Math.PI * 0.78;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 240;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    this.glowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff2d0',
      emissive: new THREE.Color('#ffd484'),
      emissiveIntensity: 1.35,
      roughness: 0.26,
    }));

    const mats: WeissenhofMaterials = {
      whiteStucco: this.pbr.createPigmentMaterial(
        '#efebe2',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        8, 2,
        { roughness: 0.74, metalness: 0.0, normalScale: new THREE.Vector2(0.30, 0.30) },
        { scale: 0.24, amount: 0.08, streakAmount: 0.04, baseDirtHeight: 0.45, baseDirtStrength: 0.12, skyBounce: 0.94, cacheId: 'wh-white-plaster' },
      ),
      concreteDeck: this.pbr.createVenetianTerrazzo(12, 3),
      steelFrame: this.pbr.createPaintedSteel('#262b32', { roughness: 0.36, metalness: 0.76, cacheId: 'wh-steel' }),
      chrome: this.pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
        color: '#e6eaee',
        metalness: 0.96,
        roughness: 0.10,
        clearcoat: 0.9,
        envMapIntensity: 2.0,
      })),
      stonePlinth: this.pbr.createVenetianTerrazzo(18, 3),
      plywood: this.pbr.createWhiteOak(2, 1, '#c69d6d'),
      leatherDark: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#1c1d20', roughness: 0.42, metalness: 0.08 })),
      glass: this.pbr.createClearPlateGlass({ opacity: 0.28, color: '#92b6c8' }),
      glowMat: this.glowMat,
    };

    for (const def of WEISSENHOF_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildWeissenhofCampus(this.layerGroups.site, this.pbr, mats);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const archRes = buildWeissenhofArchitecture(this.layerGroups, this.pbr, mats);
    this.flatLights = archRes.flatLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'weissenhof-mies-block';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(-8.5, 0.10, 12.2);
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
    this.layerGroups.skeleton.position.set(0, 0, 0);
    this.layerGroups.partitions.position.set(0, v * 1.6, 0);
    this.layerGroups.envelope.position.set(0, v * 3.8, -v * 2.4);
    this.layerGroups.windows.position.set(0, v * 2.2, v * 4.8);
    this.layerGroups.balconies.position.set(v * 3.2, v * 2.8, v * 2.2);
    this.layerGroups.rooftop.position.set(0, v * 8.4, 0);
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
      this.controls.maxPolarAngle = Math.PI * 0.84;
      this.controls.minDistance = 0.5;
      this.camera.position.set(-22.0, 1.85, 19.0);
      this.controls.target.set(2.0, 6.2, 0);
      this.controls.update();
      (document.activeElement as HTMLElement | null)?.blur?.();
    } else {
      this.camera.fov = 39;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.78;
      this.controls.minDistance = 2.2;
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
    this.camera.fov = 39;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [0, 6.8, 0])),
    };
    this.movingUntil = performance.now() + 900;
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dayArc = Math.sin(THREE.MathUtils.clamp(hourNorm, 0.05, 0.95) * Math.PI);
    const dusk = Math.max(0, 1 - dayArc * 1.15);
    this.glowMat.emissiveIntensity = 1.3 + dusk * 2.2;
    for (const pl of this.flatLights) {
      pl.intensity = 7.0 + dusk * 14.0;
    }
  }

  resetView() {
    this.camera.fov = 39;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(50, 14.5, 45),
      target: new THREE.Vector3(0, 6.8, 0),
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
    const dt = Math.min(0.05, this.clock.getDelta());
    if (this.scanActive) this.scanMat.uniforms.uTime.value = this.clock.elapsedTime;

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-5.4 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.06) this.camGoal = null;
    }

    if (this.walking) {
      let fwd = 0;
      let strafe = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.keys.has('w')) fwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.keys.has('s')) fwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.keys.has('d')) strafe += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.keys.has('a')) strafe -= 1;
      fwd += this.touchMove.y;
      strafe += this.touchMove.x;
      if (fwd !== 0 || strafe !== 0) {
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        dir.y = 0;
        dir.normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        const nextX = this.camera.position.x + (dir.x * fwd + right.x * strafe) * 5.2 * dt;
        const nextZ = this.camera.position.z + (dir.z * fwd + right.z * strafe) * 5.2 * dt;
        const res = this.walkEngine.resolve(this.camera.position.x, this.camera.position.z, nextX, nextZ);
        const dx = res.x - this.camera.position.x;
        const dz = res.z - this.camera.position.z;
        this.camera.position.set(res.x, res.y, res.z);
        this.controls.target.x += dx;
        this.controls.target.z += dz;
        this.movingUntil = performance.now() + 180;
      }
    } else if (this.camera.position.y < 1.2) {
      this.camera.position.y = 1.2;
    }

    this.controls.update();
    const moving = performance.now() < this.movingUntil || !!this.camGoal || this.walking;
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

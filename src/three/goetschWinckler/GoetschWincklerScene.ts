import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { GOETSCH_WINCKLER_HOTSPOTS, GOETSCH_WINCKLER_LAYERS } from './goetschWincklerConstants';
import {
  buildGoetschWincklerArchitecture,
  createCherokeeRedTexture,
  createStudioEaselArtTexture,
  type GoetschWincklerMaterials,
} from './goetschWincklerStructure';
import { buildGoetschWincklerCampus } from './goetschWincklerCampus';
import { GoetschWincklerWalkEngine } from './goetschWincklerWalk';

export { GOETSCH_WINCKLER_HOTSPOTS, GOETSCH_WINCKLER_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Goetsch-Winckler House (Usonian In-Line Prototype)
 * Architect: Frank Lloyd Wright · 1939–1940 · 2410 Hulett Rd, Okemos, Michigan (42.70806° N, -84.43917° W)
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: `red_brick_03` Midwestern common brick, true 3D horizontal board-and-batten redwood/cypress
 *    (`oak_veneer_01` normals/roughness), pigmented Cherokee Red 4×4 ft radiant slab (`concrete_floor_02`),
 *    4×4 ft plywood coffered ceiling, 2K `clean_cut_grass` & crushed gravel drive
 *  - Live Flickering Usonian Hearth Fireplace + Art Professors' Studio Interior (cantilevered table, origami chairs,
 *    built-in redwood banquette, wooden easel with modernist canvas)
 *  - Real Surveyed Okemos, Michigan Wooded Ravine Context (34 neighboring GIS homes over aligned 2K orthophoto
 *    + autumn-hinted Michigan oak & maple woodland!)
 *  - Physical Walk Collision Engine (`GoetschWincklerWalkEngine`) stepping under the 6.2 m carport into the studio!
 */
export class GoetschWincklerScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new GoetschWincklerWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private warmLights: THREE.PointLight[] = [];
  private hearthLight!: THREE.PointLight;
  private flameMesh!: THREE.Mesh;
  private hearthGlowMat!: THREE.MeshStandardMaterial;
  private lampGlowMat!: THREE.MeshStandardMaterial;
  private duskFactor = 0;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 6, THREE.FrontSide);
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
      skySpan: 76,
      exposure: 1.00,
      shadowExtent: 40,
      sunIntensity: 3.35,
      envIntensity: 0.56,
      initialSunNorm: 0.36, // Warm golden SE Michigan morning sun bathing the cantilevered carport, brick pier & redwood bands!
      fogNear: 215,
      fogFar: 580,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(39, w / h, 0.12, 850);
    this.camera.position.set(17.8, 3.6, 18.2);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(1.5, 2.0, -0.4);
    this.controls.maxPolarAngle = Math.PI * 0.76;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 175;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    this.hearthGlowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#ff9642',
      emissive: new THREE.Color('#ff6614'),
      emissiveIntensity: 2.4,
      roughness: 0.30,
    }));
    this.lampGlowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#ffefd0',
      emissive: new THREE.Color('#ffd07a'),
      emissiveIntensity: 1.45,
      roughness: 0.25,
    }));

    const cherokeeSet = this.pbr.loadCc0Set('concrete_floor_02', 5, 2);
    const cherokeeSlab = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      map: createCherokeeRedTexture(this.pbr),
      normalMap: cherokeeSet.normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: cherokeeSet.roughnessMap,
      roughness: 0.46,
      metalness: 0.04,
      envMapIntensity: 0.65,
    }));

    const mats: GoetschWincklerMaterials = {
      cherokeeSlab,
      redwoodWall: this.pbr.createPigmentMaterial(
        '#8c5338',
        'assets/pbr_cc0/oak_veneer_01_nor_gl.webp',
        'assets/pbr_cc0/oak_veneer_01_Rough.webp',
        4, 1,
        { roughness: 0.62, metalness: 0.02, normalScale: new THREE.Vector2(0.42, 0.42) },
        { scale: 0.35, amount: 0.10, streakAmount: 0.05, baseDirtHeight: 0.40, baseDirtStrength: 0.14, skyBounce: 0.90, cacheId: 'gw-redwood' },
      ),
      redwoodTrim: this.pbr.createPigmentMaterial(
        '#563120',
        'assets/pbr_cc0/oak_veneer_01_nor_gl.webp',
        'assets/pbr_cc0/oak_veneer_01_Rough.webp',
        2, 1,
        { roughness: 0.68, metalness: 0.02, normalScale: new THREE.Vector2(0.38, 0.38) },
      ),
      plywoodCeil: this.pbr.createWhiteOak(4, 2, '#d2a874'),
      redBrick: this.pbr.createRedBrick(4, 2),
      roofTar: this.pbr.createSidewalkConcrete(6, 3, '#3c3936'),
      gravel: this.pbr.createSidewalkConcrete(10, 10, '#c0b7ac'),
      glass: this.pbr.createClearPlateGlass({ opacity: 0.28, color: '#94b6c6' }),
      fabric: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#a8845a', roughness: 0.90 })),
      darkSteel: this.pbr.createPaintedSteel('#222428', { roughness: 0.55, metalness: 0.55, cacheId: 'gw-dark' }),
      hearthGlow: this.hearthGlowMat,
      lampGlow: this.lampGlowMat,
      easelArt: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: createStudioEaselArtTexture(this.pbr), roughness: 0.65 })),
    };

    for (const def of GOETSCH_WINCKLER_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildGoetschWincklerCampus(this.layerGroups.site, this.pbr, mats);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const archRes = buildGoetschWincklerArchitecture(this.layerGroups, mats);
    this.warmLights = archRes.warmLights;
    this.hearthLight = archRes.hearthLight;
    this.flameMesh = archRes.flameMesh;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'goetsch-winckler-house';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(6.2, 0.20, 4.6);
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
    this.layerGroups.slab.position.y = 0;
    this.layerGroups.brick.position.y = v * 0.85;
    this.layerGroups.interior.position.y = v * 1.5;
    this.layerGroups.cypress.position.y = v * 2.8;
    this.layerGroups.glazing.position.set(0, v * 4.0, -v * 1.6);
    this.layerGroups.roof.position.y = v * 6.5;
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
      this.camera.position.set(-5.2, 1.90, -2.0);
      this.controls.target.set(1.0, 1.40, -0.2);
      this.controls.update();
      (document.activeElement as HTMLElement | null)?.blur?.();
    } else {
      this.camera.fov = 39;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.76;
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
    this.camera.fov = 39;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [1.5, 2.0, -0.4])),
    };
    this.movingUntil = performance.now() + 900;
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dayArc = Math.sin(THREE.MathUtils.clamp(hourNorm, 0.05, 0.95) * Math.PI);
    this.duskFactor = Math.max(0, 1 - dayArc * 1.15);
    this.hearthGlowMat.emissiveIntensity = 2.2 + this.duskFactor * 2.5;
    this.lampGlowMat.emissiveIntensity = 1.4 + this.duskFactor * 2.0;
    for (const pl of this.warmLights) {
      pl.intensity = 6.5 + this.duskFactor * 14.0;
    }
  }

  resetView() {
    this.camera.fov = 39;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(17.8, 3.6, 18.2),
      target: new THREE.Vector3(1.5, 2.0, -0.4),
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
    const t = this.clock.elapsedTime;
    if (this.scanActive) this.scanMat.uniforms.uTime.value = t;

    // Live gentle flickering Usonian red-brick fireplace!
    const flicker = 1.0 + 0.14 * Math.sin(t * 7.3) + 0.08 * Math.sin(t * 13.7);
    if (this.hearthLight) {
      this.hearthLight.intensity = (7.2 + this.duskFactor * 14.0) * flicker;
    }
    if (this.flameMesh) {
      this.flameMesh.scale.set(0.78 + 0.08 * Math.sin(t * 9.1), 0.92 + 0.18 * Math.sin(t * 11.4), 1.8);
    }

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-5.4 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.05) this.camGoal = null;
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
        const nextX = this.camera.position.x + (dir.x * fwd + right.x * strafe) * 4.4 * dt;
        const nextZ = this.camera.position.z + (dir.z * fwd + right.z * strafe) * 4.4 * dt;
        const res = this.walkEngine.resolve(this.camera.position.x, this.camera.position.z, nextX, nextZ, this.camera.position.y);
        const dx = res.x - this.camera.position.x;
        const dy = res.y - this.camera.position.y;
        const dz = res.z - this.camera.position.z;
        this.camera.position.set(res.x, res.y, res.z);
        this.controls.target.x += dx;
        this.controls.target.y += dy;
        this.controls.target.z += dz;
        this.movingUntil = performance.now() + 180;
      }
    } else if (this.camera.position.y < 1.0) {
      this.camera.position.y = 1.0;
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

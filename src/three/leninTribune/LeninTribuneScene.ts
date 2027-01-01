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
  LENIN_TRIBUNE_HOTSPOTS,
  LENIN_TRIBUNE_LAYERS,
  PLINTH_TOP_Y,
} from './leninTribuneConstants';
import {
  buildLeninTribuneArchitecture,
  createProletariiScreenTexture,
  type LeninTribuneMaterials,
} from './leninTribuneStructure';
import { buildLeninTribuneCampus } from './leninTribuneCampus';
import { LeninTribuneWalkEngine } from './leninTribuneWalk';

export { LENIN_TRIBUNE_HOTSPOTS, LENIN_TRIBUNE_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Studio:
 * Lenin Tribune («Tribuna para Lenin» · Proun 85)
 * Architects: El Lissitzky & Ilya Chashnik · UNOVIS / VKhUTEMAS · 1920–1924
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: `granite_2k`, `concrete_wall_006`, `stone_tiles_02` basalt cobbles, `red_brick_03` Kremlin masonry & rolled structural steel
 *  - Live Animated Inclined Funicular Elevator Carriage + Synchronized Rotating Vermilion Sheave Wheel + Cinema Projector Light Cone
 *  - Real Surveyed Moscow Red Square GIS Context (80 surveyed landmarks over rotated 2K Red Square orthophoto: Kremlin Wall & Spasskaya/Senatskaya/Nikolskaya Towers, GUM Arcade, State Historical Museum & St. Basil's Cathedral!)
 *  - Climbable 3-Level Physical Walk Mode (Red Square cobbles -> Granite Plinth -> Open-Tread Steel Stair -> Press Balcony -> Cantilevered Orator Pulpit +6.45 m!)
 */
export class LeninTribuneScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new LeninTribuneWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private cobbleMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private spotLights: THREE.PointLight[] = [];
  private elevatorCab!: THREE.Group;
  private sheaveWheel!: THREE.Mesh;
  private elevatorOrigin!: THREE.Vector3;
  private elevatorDir!: THREE.Vector3;
  private screenMat!: THREE.MeshStandardMaterial;
  private lampGlowMat!: THREE.MeshStandardMaterial;
  private beamConeMat!: THREE.MeshBasicMaterial;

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

    // 1) Crisp Moscow Daylight HDRI Sky + PantheonOptics + StudioSky!
    // initialSunNorm 0.36 puts warm sun in SE so the 3/4 Hero view of the 45° steel truss & «ПРОЛЕТАРИИ» screen glows dramatically!
    this.engine = new ArchvizPhotorealEngine(container, {
      skySpan: 92,
      exposure: 1.02,
      shadowExtent: 46,
      sunIntensity: 3.45,
      envIntensity: 0.54,
      initialSunNorm: 0.36,
      fogNear: 245,
      fogFar: 640,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    // 2) Architectural 3/4 Hero Camera on Red Square (clean headroom below top bar!)
    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.14, 900);
    this.camera.position.set(26.8, 9.4, 30.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(3.2, 8.2, 0.0);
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

    const screenTex = createProletariiScreenTexture(this.pbr);
    this.screenMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color('#fff2d6'),
      emissiveIntensity: 0.14,
      roughness: 0.62,
      metalness: 0.02,
    }));
    this.lampGlowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff4d6',
      emissive: new THREE.Color('#ffd382'),
      emissiveIntensity: 1.55,
      roughness: 0.24,
    }));
    this.beamConeMat = this.pbr.trackMaterial(new THREE.MeshBasicMaterial({
      color: '#ffe6b0',
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }));

    const mats: LeninTribuneMaterials = {
      granitePlinth: this.pbr.createGranite(4, 1, '#b8b2a8'),
      concreteCube: this.pbr.createConcrete(2, 2, '#b4aea4'),
      rivetedSteel: this.pbr.createPaintedSteel('#3e4652', { roughness: 0.36, metalness: 0.66, cacheId: 'lt-steel-v2' }),
      steelDark: this.pbr.createPaintedSteel('#2b313a', { roughness: 0.42, metalness: 0.60, cacheId: 'lt-steel-dark-v2' }),
      brushedSteel: this.pbr.createPigmentMaterial(
        '#aeb6be',
        'assets/v6/kamakura/surfaces/metal-n.webp',
        'assets/v6/kamakura/surfaces/metal-r.webp',
        2, 4,
        { roughness: 0.26, metalness: 0.88, envMapIntensity: 1.65 },
      ),
      steelGrate: this.pbr.createPaintedSteel('#383d45', { roughness: 0.56, metalness: 0.62, cacheId: 'lt-grate' }),
      vermilion: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#c42419', roughness: 0.36, metalness: 0.14 })),
      brass: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#cfa558', roughness: 0.24, metalness: 0.88, envMapIntensity: 1.6 })),
      glass: this.pbr.createClearPlateGlass({ opacity: 0.34, color: '#9ab8c8' }),
      screen: this.screenMat,
      lampGlow: this.lampGlowMat,
      beamCone: this.beamConeMat,
    };

    for (const def of LENIN_TRIBUNE_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    // 4) Build Real Moscow Red Square GIS Campus + Constructivist Monument
    const campusRes = buildLeninTribuneCampus(this.layerGroups.site, this.pbr, mats);
    this.cobbleMesh = campusRes.cobbleMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const archRes = buildLeninTribuneArchitecture(this.layerGroups, mats);
    this.spotLights = archRes.spotLights;
    this.elevatorCab = archRes.elevatorCab;
    this.sheaveWheel = archRes.sheaveWheel;
    this.elevatorOrigin = archRes.elevatorOrigin;
    this.elevatorDir = archRes.elevatorDir;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'lenin-tribune-monument';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(9.2, 0.0, 3.8);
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
    this.layerGroups.truss.position.set(v * 2.2, v * 2.2, 0);
    this.layerGroups.elevator.position.set(v * 3.4, v * 3.4, v * 2.4);
    this.layerGroups.balconies.position.set(v * 5.2, v * 3.8, 0);
    this.layerGroups.screen.position.set(v * 6.5, v * 6.5, 0);
    this.layerGroups.graphics.position.set(v * 1.4, v * 4.4, -v * 2.2);
    this.engine.markDirty();
  }

  setScaleVisible(v: boolean) {
    this.scaleFigure.visible = v;
  }

  setWalking(v: boolean) {
    this.walking = v;
    this.camGoal = null;
    if (v) {
      // Spawn cleanly at the base of the climbable steel service stair on the granite plinth looking up toward the Orator Pulpit!
      this.camera.fov = 56;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.85;
      this.controls.minDistance = 0.4;
      this.camera.position.set(0.8, PLINTH_TOP_Y + 1.70, 0.0);
      this.controls.target.set(6.8, PLINTH_TOP_Y + 4.4, 0.0);
      this.walkEngine.syncElevationFromY(PLINTH_TOP_Y);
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
    this.camera.fov = 38;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [3.2, 7.8, 0])),
    };
    this.movingUntil = performance.now() + 900;
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dayArc = Math.sin(THREE.MathUtils.clamp(hourNorm, 0.05, 0.95) * Math.PI);
    const dusk = Math.max(0, 1 - dayArc * 1.15);
    this.screenMat.emissiveIntensity = 0.14 + dusk * 1.35;
    this.lampGlowMat.emissiveIntensity = 1.45 + dusk * 2.2;
    this.beamConeMat.opacity = 0.06 + dusk * 0.24;
    for (const pl of this.spotLights) {
      pl.intensity = 6.0 + dusk * 14.5;
    }
  }

  resetView() {
    this.camera.fov = 38;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(26.8, 9.4, 30.5),
      target: new THREE.Vector3(3.2, 8.2, 0.0),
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

    // Live Kinetic Constructivist Funicular Lift: glides smoothly along the 45° rails (s = 1.6..6.4 m) & turns overhead pulley!
    const liftPhase = 0.5 + 0.5 * Math.sin(t * 0.42);
    const sPos = THREE.MathUtils.lerp(1.6, 6.4, liftPhase);
    this.elevatorCab.position.copy(this.elevatorOrigin).addScaledVector(this.elevatorDir, sPos);
    this.sheaveWheel.rotation.z = -sPos / 0.44;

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
        const speed = 5.0 * dt;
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

    const moving = now < this.movingUntil || !!this.camGoal || this.walking;
    this.engine.render(this.camera, {
      groundMesh: this.cobbleMesh,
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

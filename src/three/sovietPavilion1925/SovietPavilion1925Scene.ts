import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { SOVIET_1925_HOTSPOTS, SOVIET_1925_LAYERS } from './sovietPavilionConstants';
import {
  buildSovietPavilionArchitecture,
  createChessBoardTexture,
  createClubPosterTexture,
  createSssrSignTexture,
  type SovietPavilionMaterials,
} from './sovietPavilionStructure';
import { buildSovietPavilionCampus } from './sovietPavilionCampus';
import { SovietPavilionWalkEngine } from './sovietPavilionWalk';

export { SOVIET_1925_HOTSPOTS, SOVIET_1925_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * USSR Pavilion — Exposition Internationale des Arts Décoratifs, Paris 1925
 * Architect: Konstantin Melnikov · Interior & Graphics: Alexander Rodchenko
 * Real Site: Cours-la-Reine (between Grand Palais & the Seine), Paris (48.86445° N, 2.31255° E)
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: painted planed timber (`oak_veneer_01` micro-grain normals), white oak stair/floor decks,
 *    Savoye `gravel_road` Cours-la-Reine promenade, `concrete_floor_02` plinth & high-clearcoat Paris sky-mirror glazing
 *  - Authentic Constructivist Tectonics: serrated sawtooth exterior glass bays, 12 crisscrossing ±31° scissor roof louvers,
 *    15.6 m openwork «СССР · U.R.S.S.» tower with hammer-and-sickle & live fluttering pennant, Rodchenko's Workers' Club
 *  - Real Surveyed Paris GIS Context (37 real landmarks: Grand Palais glass vault, Pont Alexandre III gilded pylons,
 *    Seine riverboats, 115 Cours-la-Reine trees & animated 1925 Paris STCRP green-and-cream electric tramcar!)
 *  - Climbable Open-Air Diagonal Grand Staircase Walk Collision Engine (`SovietPavilionWalkEngine`)
 */
export class SovietPavilion1925Scene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new SovietPavilionWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private tramGroup!: THREE.Group;
  private pennantMesh!: THREE.Mesh;
  private pennantBasePos!: Float32Array;
  private galleryLights: THREE.PointLight[] = [];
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
      skySpan: 92,
      exposure: 1.00,
      shadowExtent: 46,
      sunIntensity: 3.35,
      envIntensity: 0.56,
      initialSunNorm: 0.64, // Warm Parisian afternoon SW sunlight illuminating the SW Hero entrance, tower & diagonal stair!
      fogNear: 235,
      fogFar: 620,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(39, w / h, 0.14, 900);
    this.camera.position.set(-35.5, 12.8, 31.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(-1.0, 6.2, -0.5);
    this.controls.maxPolarAngle = Math.PI * 0.78;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 220;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    this.glowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff1cc',
      emissive: new THREE.Color('#ffd380'),
      emissiveIntensity: 1.35,
      roughness: 0.25,
    }));

    const mats: SovietPavilionMaterials = {
      redTimber: this.pbr.createPigmentMaterial(
        '#bf281d',
        'assets/pbr_cc0/oak_veneer_01_nor_gl.webp',
        'assets/pbr_cc0/oak_veneer_01_Rough.webp',
        2, 2,
        { roughness: 0.46, metalness: 0.04, normalScale: new THREE.Vector2(0.32, 0.32) },
        { scale: 0.35, amount: 0.08, streakAmount: 0.04, baseDirtHeight: 0.45, baseDirtStrength: 0.14, skyBounce: 0.9, cacheId: 'sov-red-timber' },
      ),
      whiteTimber: this.pbr.createPigmentMaterial(
        '#ece6da',
        'assets/pbr_cc0/oak_veneer_01_nor_gl.webp',
        'assets/pbr_cc0/oak_veneer_01_Rough.webp',
        2, 2,
        { roughness: 0.56, metalness: 0.02, normalScale: new THREE.Vector2(0.24, 0.24) },
        { scale: 0.32, amount: 0.07, streakAmount: 0.04, baseDirtHeight: 0.45, baseDirtStrength: 0.12, skyBounce: 0.92, cacheId: 'sov-white-timber' },
      ),
      slateTimber: this.pbr.createPigmentMaterial(
        '#434a54',
        'assets/pbr_cc0/oak_veneer_01_nor_gl.webp',
        'assets/pbr_cc0/oak_veneer_01_Rough.webp',
        2, 2,
        { roughness: 0.54, metalness: 0.10, normalScale: new THREE.Vector2(0.28, 0.28) },
        { scale: 0.35, amount: 0.10, streakAmount: 0.05, baseDirtHeight: 0.5, baseDirtStrength: 0.16, skyBounce: 0.9, cacheId: 'sov-slate-timber' },
      ),
      darkSteel: this.pbr.createPaintedSteel('#282e36', { roughness: 0.38, metalness: 0.68, cacheId: 'sov-steel' }),
      oakFloor: this.pbr.createWhiteOak(4, 2, '#c89b64'),
      plinthConcrete: this.pbr.createSidewalkConcrete(4, 2, '#c2bbb0'),
      glass: this.pbr.createClearPlateGlass({ opacity: 0.28, color: '#94b8cc' }),
      sssrSign: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        map: createSssrSignTexture(this.pbr),
        roughness: 0.44,
        metalness: 0.05,
      })),
      clubPoster: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        map: createClubPosterTexture(this.pbr),
        roughness: 0.48,
        metalness: 0.04,
      })),
      chessBoard: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        map: createChessBoardTexture(this.pbr),
        roughness: 0.36,
        metalness: 0.08,
      })),
      lampGlow: this.glowMat,
      goldEmblem: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#d4ab4e',
        roughness: 0.30,
        metalness: 0.78,
        envMapIntensity: 1.5,
      })),
      tramGreen: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#24523b', roughness: 0.40, metalness: 0.12 })),
      tramCream: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#e6dec9', roughness: 0.44, metalness: 0.08 })),
    };

    for (const def of SOVIET_1925_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildSovietPavilionCampus(this.layerGroups.site, this.pbr, mats);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;
    this.tramGroup = campusRes.tramGroup;

    const archRes = buildSovietPavilionArchitecture(this.layerGroups, mats);
    this.galleryLights = archRes.galleryLights;
    this.pennantMesh = archRes.pennantMesh;
    this.pennantBasePos = new Float32Array((this.pennantMesh.geometry.attributes.position as THREE.BufferAttribute).array);

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'soviet-pavilion-1925-building';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(-15.8, 0.0, 6.2);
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
    this.layerGroups.plinth.position.y = 0;
    this.layerGroups.interior.position.y = v * 1.6;
    this.layerGroups.structure.position.y = v * 3.2;
    this.layerGroups.stair.position.set(0, v * 5.6, 0);
    this.layerGroups.envelope.position.set(0, v * 2.4, v * 4.6);
    this.layerGroups.louvers.position.y = v * 9.0;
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
      // Start right at the SW foot of Melnikov's open-air diagonal grand staircase!
      this.camera.position.set(-15.4, 1.98, 5.8);
      this.controls.target.set(3.0, 5.0, -1.2);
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
      target: new THREE.Vector3(...(target ?? [-0.8, 5.4, -0.5])),
    };
    this.movingUntil = performance.now() + 900;
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dayArc = Math.sin(THREE.MathUtils.clamp(hourNorm, 0.05, 0.95) * Math.PI);
    const dusk = Math.max(0, 1 - dayArc * 1.15);
    this.glowMat.emissiveIntensity = 1.3 + dusk * 2.1;
    for (const pl of this.galleryLights) {
      pl.intensity = 6.5 + dusk * 14.0;
    }
  }

  resetView() {
    this.camera.fov = 39;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(-35.5, 12.8, 31.5),
      target: new THREE.Vector3(-1.0, 6.2, -0.5),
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

    // 1) Animated 1925 Parisian STCRP electric tramcar gliding along Cours-la-Reine!
    if (this.tramGroup) {
      this.tramGroup.position.x = 58 - ((t * 5.2 + 42) % 116);
    }

    // 2) Gently fluttering Constructivist crimson pennant flag atop Melnikov's 15.6 m tower!
    if (this.pennantMesh && this.pennantBasePos) {
      const posAttr = this.pennantMesh.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = this.pennantBasePos[i * 3];
        const by = this.pennantBasePos[i * 3 + 1];
        const wave = Math.sin(t * 4.2 - bx * 2.4) * 0.14 * (bx / 2.6);
        posAttr.setXYZ(i, bx, by + wave * 0.25, wave);
      }
      posAttr.needsUpdate = true;
    }

    // 3) Smooth hotspot camera transitions
    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-5.4 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.06) this.camGoal = null;
    }

    // 4) Climbable diagonal staircase walking engine!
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
        const nextX = this.camera.position.x + (dir.x * fwd + right.x * strafe) * 4.8 * dt;
        const nextZ = this.camera.position.z + (dir.z * fwd + right.z * strafe) * 4.8 * dt;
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

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { REPUBLIC_PAVILION_HOTSPOTS, REPUBLIC_PAVILION_LAYERS } from './republicPavilionConstants';
import {
  buildRepublicPavilionArchitecture,
  createGuernicaStudyTexture,
  createMiroReaperTexture,
  createRenauFacadeTexture,
  type RepublicPavilionMaterials,
} from './republicPavilionStructure';
import { buildRepublicPavilionCampus } from './republicPavilionCampus';
import { RepublicPavilionWalkEngine } from './republicPavilionWalk';

export { REPUBLIC_PAVILION_HOTSPOTS, REPUBLIC_PAVILION_LAYERS };

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Spanish Republic Pavilion (Pabellón de la República Española · Paris 1937 / Barcelona 1992)
 * Architects: Josep Lluís Sert & Luis Lacasa · Vall d'Hebron, Barcelona (41.43064° N, 2.15122° E)
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: painted red-oxide structural steel, corrugated off-white fibro-cement (`white_plaster_02`),
 *    Catalan red brick (`red_brick_03`), Barcelona limestone esplanade (`concrete_floor_02`), white oak, & catenary canvas
 *  - Exact 1937 Art Synthesis: Picasso's Guernica (exact 7.77 × 3.49 m), live animated kinetic Calder Mercury Fountain,
 *    Joan Miró's «El Segador» mural, Julio González's «La Montserrat», Josep Renau photomural & Alberto Sánchez 12.5 m totem
 *  - Real Surveyed Barcelona Vall d'Hebron GIS Context (52 real buildings millimeter-aligned over 2K orthophoto!)
 *  - Physical Walk & Ramp-Elevation Engine (`RepublicPavilionWalkEngine`) climbing the East cantilevered exit ramp!
 */
export class RepublicPavilionScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new RepublicPavilionWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private patioLeafMesh!: THREE.InstancedMesh;
  private calderMobilePivot!: THREE.Group;
  private porchLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 14, THREE.FrontSide);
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
      shadowExtent: 48,
      sunIntensity: 3.45,
      envIntensity: 0.56,
      initialSunNorm: 0.37, // Warm Mediterranean SE sunlight bathing the Renau photomural, totem & shaded canvas patio!
      fogNear: 235,
      fogFar: 620,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(39, w / h, 0.14, 900);
    this.camera.position.set(16.5, 10.6, 42.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(-0.5, 5.8, 3.0);
    this.controls.maxPolarAngle = Math.PI * 0.78;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 210;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    this.glowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff2d0',
      emissive: new THREE.Color('#ffd380'),
      emissiveIntensity: 1.35,
      roughness: 0.25,
    }));

    const mats: RepublicPavilionMaterials = {
      redSteel: this.pbr.createPaintedSteel('#922b20', { roughness: 0.40, metalness: 0.64, cacheId: 'rep-red-steel' }),
      darkIron: this.pbr.createPaintedSteel('#22262c', { roughness: 0.36, metalness: 0.76, cacheId: 'rep-dark-iron' }),
      fibroWhite: this.pbr.createPigmentMaterial(
        '#ece7dc',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        4, 2,
        { roughness: 0.76, metalness: 0.0, normalScale: new THREE.Vector2(0.32, 0.32) },
        { scale: 0.26, amount: 0.08, streakAmount: 0.04, baseDirtHeight: 0.45, baseDirtStrength: 0.12, skyBounce: 0.94, cacheId: 'rep-fibro' },
      ),
      plasterWarm: this.pbr.createPigmentMaterial(
        '#ddd4c0',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        2, 3,
        { roughness: 0.82, metalness: 0.0, normalScale: new THREE.Vector2(0.42, 0.42) },
        { scale: 0.30, amount: 0.10, streakAmount: 0.05, baseDirtHeight: 0.50, baseDirtStrength: 0.15, skyBounce: 0.92, cacheId: 'rep-totem' },
      ),
      catalanBrick: this.pbr.createRedBrick(5, 2),
      stonePlaza: this.pbr.createSidewalkConcrete(8, 6, '#ccc5b8'),
      oak: this.pbr.createWhiteOak(3, 1, '#c69962'),
      glass: this.pbr.createClearPlateGlass({ opacity: 0.28, color: '#90b4c6' }),
      canvasAwning: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#f0e9d9',
        roughness: 0.88,
        metalness: 0.0,
        side: THREE.DoubleSide,
      })),
      mercury: this.pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
        color: '#e6edf4',
        metalness: 0.99,
        roughness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        envMapIntensity: 2.35,
      })),
      renau: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: createRenauFacadeTexture(this.pbr), roughness: 0.58 })),
      guernica: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: createGuernicaStudyTexture(this.pbr), roughness: 0.64 })),
      miro: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ map: createMiroReaperTexture(this.pbr), roughness: 0.60, side: THREE.DoubleSide })),
      lampGlow: this.glowMat,
    };

    for (const def of REPUBLIC_PAVILION_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildRepublicPavilionCampus(this.layerGroups.site, this.pbr, mats);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const archRes = buildRepublicPavilionArchitecture(this.layerGroups, this.pbr, mats);
    this.porchLights = archRes.porchLights;
    this.calderMobilePivot = archRes.calderMobilePivot;
    this.patioLeafMesh = archRes.patioLeafMesh;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'republic-pavilion-1937-building';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(1.8, 0.22, 2.4);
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
    this.layerGroups.patio.position.set(0, 0, v * 3.4);
    this.layerGroups.structure.position.set(0, 0, 0);
    this.layerGroups.artworks.position.set(0, v * 1.6, 0);
    this.layerGroups.interior.position.set(0, v * 4.0, 0);
    this.layerGroups.circulation.position.set(v * 3.6, v * 2.2, 0);
    this.layerGroups.envelope.position.set(0, v * 7.0, v * 2.2);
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
      // Start in the shaded pilotis porch facing Guernica & Calder's kinetic Mercury Fountain!
      this.camera.position.set(5.4, 1.88, 7.2);
      this.controls.target.set(-2.2, 2.1, -2.5);
      this.controls.update();
      (document.activeElement as HTMLElement | null)?.blur?.();
    } else {
      this.camera.fov = 39;
      this.camera.updateProjectionMatrix();
      this.controls.maxPolarAngle = Math.PI * 0.78;
      this.controls.minDistance = 2.0;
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
      target: new THREE.Vector3(...(target ?? [0.5, 5.2, 2.5])),
    };
    this.movingUntil = performance.now() + 900;
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dayArc = Math.sin(THREE.MathUtils.clamp(hourNorm, 0.05, 0.95) * Math.PI);
    const dusk = Math.max(0, 1 - dayArc * 1.15);
    this.glowMat.emissiveIntensity = 1.3 + dusk * 2.0;
    for (const pl of this.porchLights) {
      pl.intensity = 7.0 + dusk * 14.0;
    }
  }

  resetView() {
    this.camera.fov = 39;
    this.camera.updateProjectionMatrix();
    this.camGoal = {
      pos: new THREE.Vector3(16.5, 10.6, 42.0),
      target: new THREE.Vector3(-0.5, 5.8, 3.0),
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

    // Live gentle kinetic motion of Alexander Calder's Mercury Fountain balancing rod & crimson blade!
    if (this.calderMobilePivot) {
      this.calderMobilePivot.rotation.y = Math.sin(t * 0.72) * 0.36;
      this.calderMobilePivot.rotation.z = Math.sin(t * 1.45) * 0.08;
    }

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
    } else if (this.camera.position.y < 1.1) {
      this.camera.position.y = 1.1;
    }

    this.controls.update();
    const moving = performance.now() < this.movingUntil || !!this.camGoal || this.walking;
    this.engine.render(this.camera, {
      groundMesh: this.groundMesh,
      sectionActive: this.sectionBox.getState().enabled,
      scanActive: this.scanActive,
      inside: false,
      moving,
      hideDuringSkyBake: [this.leafInstMesh, this.patioLeafMesh, this.sectionBox.helperMesh],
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

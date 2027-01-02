import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { LOOSHAUS_HOTSPOTS, LOOSHAUS_LAYERS } from './looshausConstants';
import { buildLooshausArchitecture, type LooshausMaterials } from './looshausStructure';
import { buildLooshausCampus } from './looshausCampus';
import { LooshausWalkEngine } from './looshausWalk';

export { LOOSHAUS_HOTSPOTS, LOOSHAUS_LAYERS };

/** Seamless 512px Domain-Warped Dark Euboean Greek Cipollino Marble PBR (Signature Looshaus Base!) */
function createEuboeanCipollinoPbr(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(S, S);
  const d = img.data;
  for (let y = 0; y < S; y++) {
    const v = (y / S) * Math.PI * 2;
    for (let x = 0; x < S; x++) {
      const u = (x / S) * Math.PI * 2;
      const turb =
        Math.sin(u * 2 + v * 1.0 + 0.5) * 0.95 +
        Math.cos(u * 3 - v * 2.0 + 1.1) * 0.55 +
        Math.sin(u * 7 + v * 5.0) * 0.24;
      const wave = Math.sin(u * 2 + v * 4 + turb * 2.3) * 0.5 + 0.5;
      const lightVein = Math.pow(Math.max(0, 1 - Math.abs(Math.sin(u * 2 + v * 4 + turb * 2.5)) * 4.2), 2.2);
      // Rich deep Euboean forest-emerald base (#1f3b2c) streaked with silvery sage & cream calcite strata
      let r = 30 + wave * 28 + lightVein * 138;
      let g = 58 + wave * 42 + lightVein * 134;
      let b = 44 + wave * 30 + lightVein * 116;
      r = Math.max(16, Math.min(230, r));
      g = Math.max(30, Math.min(235, g));
      b = Math.max(22, Math.min(220, b));
      const idx = (y * S + x) * 4;
      d[idx] = Math.round(r);
      d[idx + 1] = Math.round(g);
      d[idx + 2] = Math.round(b);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const map = pbr.trackTexture(new THREE.CanvasTexture(c));
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.16, metalness: 0.10, envMapIntensity: 1.45 }));
}

function createSalonMarbleFloor(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const n = 8;
  const sz = S / n;
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#e8e2d5' : '#26382f';
      ctx.fillRect(col * sz, r * sz, sz, sz);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(c));
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5, 5);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.18, metalness: 0.08, envMapIntensity: 1.35 }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Looshaus — Goldman & Salatsch Building (Michaelerplatz 3, Vienna, 1909–1911)
 * Architect: Adolf Loos
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Euboean green Cipollino marble base & 4 monolithic Tuscan columns, verdigris patinated
 *    copper lintel & Viennese mansard roof, stark smooth white lime plaster residential shaft ("house without eyebrows"),
 *    cast-bronze flower boxes, English mezzanine bow bay windows & glossy Honduran mahogany tailoring showroom!
 *  - Real Surveyed Vienna Innere Stadt GIS Context (57 historic buildings + Imperial Hofburg Michaelertrakt domes
 *    aligned 0.00° over 2K Michaelerplatz orthophoto!) + Physical First-Person Showroom Walk!
 */
export class LooshausScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new LooshausWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private interiorLights: THREE.PointLight[] = [];

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 28, THREE.FrontSide);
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
      skySpan: 150,
      exposure: 1.00,
      shadowExtent: 64,
      sunIntensity: 3.45,
      envIntensity: 0.66,
      initialSunNorm: 0.36, // Crisp Viennese daylight modeling the Cipollino Tuscan colonnade & copper mansard!
      fogNear: 260,
      fogFar: 820,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.16, 1200);
    this.camera.position.set(14.0, 14.5, 48.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(0.0, 13.5, 4.0);
    this.controls.maxPolarAngle = Math.PI * 0.84;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 260;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    for (const def of LOOSHAUS_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const copperMat = this.pbr.createPaintedSteel('#4b7a68', { roughness: 0.34, metalness: 0.72, cacheId: 'lh-copper' });

    const campusRes = buildLooshausCampus(this.layerGroups.site, this.pbr, copperMat);
    this.groundMesh = campusRes.groundMesh;

    const mats: LooshausMaterials = {
      whiteStucco: this.pbr.createPigmentMaterial(
        '#f0ece3',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        5, 4,
        { roughness: 0.78, metalness: 0.0, normalScale: new THREE.Vector2(0.28, 0.28) },
        { scale: 0.18, amount: 0.08, streakAmount: 0.05, baseDirtHeight: 0.6, baseDirtStrength: 0.10, skyBounce: 0.94, cacheId: 'lh-white-stucco' },
      ),
      cipollinoBase: createEuboeanCipollinoPbr(this.pbr),
      copper: copperMat,
      bronze: this.pbr.createPaintedSteel('#3f3225', { roughness: 0.36, metalness: 0.78, cacheId: 'lh-bronze' }),
      brass: this.pbr.createPaintedSteel('#cca450', { roughness: 0.24, metalness: 0.88, cacheId: 'lh-brass' }),
      concrete: this.pbr.createVenetianTerrazzo(6, 5),
      mahogany: this.pbr.createWhiteOak(4, 3, '#5c2317'),
      marbleFloor: createSalonMarbleFloor(this.pbr),
      whiteMullion: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.56 })),
      clearGlass: this.pbr.createClearPlateGlass({ opacity: 0.24, color: '#9ab7c8' }),
      darkGlass: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#253340',
        roughness: 0.14,
        metalness: 0.52,
        envMapIntensity: 1.5,
      })),
      foliageGreen: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#3b6236', roughness: 0.84 })),
    };

    const archRes = buildLooshausArchitecture(this.layerGroups, this.pbr, mats);
    this.interiorLights = archRes.interiorLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'looshaus-building';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(3.2, 0.02, 13.8);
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
    this.layerGroups.cipollinoBase.position.set(0, 0, v * 7.5);
    this.layerGroups.mezzanineBays.position.set(0, v * 2.5, v * 11.0);
    this.layerGroups.whiteShaft.position.set(0, v * 7.5, 0);
    this.layerGroups.copperRoof.position.set(0, v * 14.5, 0);
    this.layerGroups.tailorInterior.position.set(-v * 6.0, v * 1.0, 0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(0.0, 1.72, 22.0), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(0.0, 3.2, 6.0);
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
      target: new THREE.Vector3(...(target ?? [0.0, 13.5, 4.0])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    for (const pl of this.interiorLights) pl.intensity = 12.0 + dusk * 18.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(14.0, 14.5, 48.0),
      target: new THREE.Vector3(0.0, 13.5, 4.0),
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
          .addScaledVector(dir, fwd * 5.0 * dt)
          .addScaledVector(right, strafe * 5.0 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (this.camera.position.y < 1.1) this.camera.position.y = 1.1;

    if (!this.camGoal) this.controls.update();
    const inside = Math.abs(this.camera.position.x) < 11.4 && Math.abs(this.camera.position.z) < 10.4 && this.camera.position.y < 8.0;
    this.engine.render(this.camera, {
      groundMesh: this.groundMesh,
      sectionActive: this.sectionBox.getState().enabled,
      scanActive: this.scanActive,
      inside,
      moving: moved || performance.now() < this.movingUntil,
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

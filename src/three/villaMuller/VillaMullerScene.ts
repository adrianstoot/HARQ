import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { VILLA_MULLER_HOTSPOTS, VILLA_MULLER_LAYERS } from './villaMullerConstants';
import { buildVillaMullerArchitecture, type VillaMullerMaterials } from './villaMullerStructure';
import { buildVillaMullerCampus } from './villaMullerCampus';
import { VillaMullerWalkEngine } from './villaMullerWalk';

export { VILLA_MULLER_HOTSPOTS, VILLA_MULLER_LAYERS };

/** Seamless 512px Domain-Warped Greek Green Cipollino Marble PBR (Villa Müller Living Hall!) */
function createCipollinoMarblePbr(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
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
      // Sweeping diagonal Cipollino marble bands (white cream strata interleaved with deep olive-emerald veins!)
      const turb =
        Math.sin(u * 2 + v * 1.0) * 0.9 +
        Math.cos(u * 3 - v * 2.0 + 0.7) * 0.5 +
        Math.sin(u * 6 + v * 5.0) * 0.22;
      const wave = Math.sin(u * 2 + v * 3 + turb * 2.4) * 0.5 + 0.5;
      const darkBand = Math.pow(Math.max(0, Math.sin(u * 2 + v * 3 + turb * 2.6 + 1.2)), 2.2);
      const creamHighlight = Math.pow(Math.max(0, 1 - wave), 2.5);
      // Base emerald-grey (#4c6b57) blended with pale cream (#dfe1d5) and deep dark serpentine (#23382b)
      let r = 76 + creamHighlight * 145 - darkBand * 42;
      let g = 107 + creamHighlight * 120 - darkBand * 48;
      let b = 87 + creamHighlight * 126 - darkBand * 42;
      r = Math.max(20, Math.min(242, r));
      g = Math.max(30, Math.min(242, g));
      b = Math.max(24, Math.min(234, b));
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
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.14, metalness: 0.08, envMapIntensity: 1.45 }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Villa Müller (Müllerova vila) — Nad Hradním vodojemem 14, Střešovice, Prague (1928–1930)
 * Architects: Adolf Loos & Karel Lhota
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Smooth white Bohemian lime render (`white_plaster_02`), Roman travertine entry niche,
 *    authentic ochre-yellow lacquered timber frames, cobalt-blue glazed tile foyer, seamless Greek Cipollino marble
 *    double-height living hall, Honduran mahogany raised dining gallery, honey lemonwood Lady's Boudoir & rooftop frame!
 *  - Real Surveyed Prague Střešovice GIS Context (211 villas over 0.00°-aligned 2K orthophoto!) + Multi-level Raumplan Walk!
 */
export class VillaMullerScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new VillaMullerWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private interiorLights: THREE.PointLight[] = [];

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 16, THREE.FrontSide);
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
      skySpan: 115,
      exposure: 1.00,
      shadowExtent: 48,
      sunIntensity: 3.45,
      envIntensity: 0.65,
      initialSunNorm: 0.36, // Crisp Bohemian sunlight casting sharp geometric shadows across the white cube!
      fogNear: 240,
      fogFar: 720,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.14, 1050);
    this.camera.position.set(22.0, 10.5, 25.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(0, 6.2, 0);
    this.controls.maxPolarAngle = Math.PI * 0.84;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 240;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    for (const def of VILLA_MULLER_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildVillaMullerCampus(this.layerGroups.site, this.pbr);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const mats: VillaMullerMaterials = {
      whiteStucco: this.pbr.createPigmentMaterial(
        '#efebe2',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        4, 3,
        { roughness: 0.78, metalness: 0.0, normalScale: new THREE.Vector2(0.30, 0.30) },
        { scale: 0.22, amount: 0.08, streakAmount: 0.04, baseDirtHeight: 0.50, baseDirtStrength: 0.14, skyBounce: 0.94, cacheId: 'vm-white-stucco' },
      ),
      travertine: this.pbr.createRomanTravertine(5, 3),
      ochreFrame: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#d4a646', roughness: 0.44, metalness: 0.06 })),
      cobaltTile: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#1b4a8c', roughness: 0.18, metalness: 0.12 })),
      cipollinoMarble: createCipollinoMarblePbr(this.pbr),
      mahogany: this.pbr.createWhiteOak(3, 2, '#62261a'),
      lemonwood: this.pbr.createWhiteOak(3, 2, '#cfa052'),
      parquetOak: this.pbr.createWhiteOak(5, 4, '#b58852'),
      darkLeather: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#3b251b', roughness: 0.54, metalness: 0.06 })),
      brass: this.pbr.createPaintedSteel('#cca24c', { roughness: 0.24, metalness: 0.88, cacheId: 'vm-brass' }),
      clearGlass: this.pbr.createClearPlateGlass({ opacity: 0.22, color: '#9ab7c9' }),
      darkGlass: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#2c3d4c',
        roughness: 0.14,
        metalness: 0.50,
        envMapIntensity: 1.5,
      })),
      roofTile: this.pbr.createVenetianTerrazzo(6, 5),
    };

    const archRes = buildVillaMullerArchitecture(this.layerGroups, this.pbr, mats);
    this.interiorLights = archRes.interiorLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'villa-muller-building';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(-1.3, 1.45, 9.6);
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
    this.layerGroups.cubeShell.position.set(0, v * 8.5, 0);
    this.layerGroups.cipollinoHall.position.set(0, v * 1.2, -v * 5.0);
    this.layerGroups.mahoganyDining.position.set(v * 5.5, v * 2.4, v * 3.0);
    this.layerGroups.boudoir.position.set(-v * 5.5, v * 3.6, v * 3.0);
    this.layerGroups.roofTerrace.position.set(0, v * 12.0, 0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(-1.3, 3.1, 10.6), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(-1.3, 3.0, 2.0);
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
      target: new THREE.Vector3(...(target ?? [0, 6.2, 0])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    for (const pl of this.interiorLights) pl.intensity = 10.5 + dusk * 16.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(22.0, 10.5, 25.5),
      target: new THREE.Vector3(0, 6.2, 0),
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
          .addScaledVector(dir, fwd * 4.5 * dt)
          .addScaledVector(right, strafe * 4.5 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (this.camera.position.y < 1.1) this.camera.position.y = 1.1;

    if (!this.camGoal) this.controls.update();
    const inside = Math.abs(this.camera.position.x) < 7.5 && Math.abs(this.camera.position.z) < 7.0 && this.camera.position.y < 12.2;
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

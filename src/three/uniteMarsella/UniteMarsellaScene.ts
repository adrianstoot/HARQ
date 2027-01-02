import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { UNITE_HOTSPOTS, UNITE_LAYERS, Z_WEST } from './uniteMarsellaConstants';
import { buildUniteMarsellaArchitecture, type UniteMaterials } from './uniteMarsellaStructure';
import { buildUniteMarsellaCampus } from './uniteMarsellaCampus';
import { UniteMarsellaWalkEngine } from './uniteMarsellaWalk';

export { UNITE_HOTSPOTS, UNITE_LAYERS };

/** Authentic Board-Formed *Béton Brut* Texture with horizontal timber formwork grain & tie-rod cone holes! */
function createBetonBrutMat(pbr: ArchvizPhotoPbrLibrary, baseHex: string, repeatX = 6, repeatY = 6): THREE.MeshStandardMaterial {
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  const bcv = document.createElement('canvas');
  bcv.width = S;
  bcv.height = S;
  const bctx = bcv.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, S, S);

  // Horizontal pine shuttering plank seams & subtle mineral weathering bands
  const planks = 16;
  const ph = S / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * ph;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,250,240,0.045)' : 'rgba(42,38,34,0.05)';
    ctx.fillRect(0, y, S, ph - 2);
    ctx.fillStyle = 'rgba(38,34,30,0.16)';
    ctx.fillRect(0, y + ph - 2, S, 2);
    bctx.fillStyle = i % 2 === 0 ? '#969696' : '#747474';
    bctx.fillRect(0, y, S, ph - 2);
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, y + ph - 2, S, 2);
  }
  // Subtle circular formwork tie-rod recesses
  for (const ty of [64, 192, 320, 448]) {
    for (const tx of [85, 256, 426]) {
      ctx.fillStyle = 'rgba(32,30,28,0.28)';
      ctx.beginPath();
      ctx.arc(tx, ty, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 8;

  const bump = pbr.trackTexture(new THREE.CanvasTexture(bcv));
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(repeatX, repeatY);

  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.035,
    roughness: 0.86,
    metalness: 0.02,
  }));
}

/** Authentic Board-Formed Concrete Modulor Stele Relief (Le Corbusier Fibonacci Human Scale!) */
function createModulorSteleMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#b7b0a4';
  ctx.fillRect(0, 0, S, S);
  // Carved Fibonacci proportion bars (Red & Blue series) + silhouette of the raised-arm Modulor man!
  ctx.strokeStyle = '#383530';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, S - 48, S - 48);
  ctx.fillStyle = '#b83828';
  ctx.fillRect(46, 54, 48, 396);
  ctx.fillStyle = '#25528a';
  ctx.fillRect(102, 128, 48, 322);
  ctx.fillStyle = '#d9a428';
  ctx.fillRect(158, 224, 48, 226);
  // Stylized Modulor standing figure with upraised hand at 226 cm!
  ctx.fillStyle = '#2a2825';
  ctx.beginPath();
  ctx.arc(340, 148, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(322, 176, 36, 122);
  ctx.fillRect(322, 298, 14, 144);
  ctx.fillRect(344, 298, 14, 144);
  ctx.fillRect(354, 72, 14, 126); // Raised arm reaching 2.26 m!
  ctx.fillRect(284, 186, 40, 14);
  ctx.fillStyle = '#302c28';
  ctx.font = 'bold 28px serif';
  ctx.fillText('MODULOR · 183 / 226', 64, 488);

  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.02 }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio (#25 · Level 2):
 * Unité d'Habitation de Marsella (Cité Radieuse, 1945–1952) — Le Corbusier (UNESCO)
 */
export class UniteMarsellaScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new UniteMarsellaWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private waterNormalMap!: THREE.Texture;
  private interiorLights: THREE.PointLight[] = [];

  private scanMat = createArchitecturalScanMaterial('#d99b38', 0.65, 0, 62, THREE.FrontSide);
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
      skySpan: 195,
      exposure: 1.00,
      shadowExtent: 105,
      sunIntensity: 3.65,
      envIntensity: 0.70,
      initialSunNorm: 0.36, // Luminous Mediterranean Provence sunlight casting crisp deep shadows inside the polychrome brise-soleil!
      fogNear: 320,
      fogFar: 1100,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 1600);
    this.camera.position.set(108.0, 32.0, -106.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(0.0, 26.5, -3.5);
    this.controls.maxPolarAngle = Math.PI * 0.85;
    this.controls.minDistance = 1.8;
    this.controls.maxDistance = 360;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    for (const def of UNITE_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildUniteMarsellaCampus(this.layerGroups.site, this.pbr);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;
    this.waterNormalMap = campusRes.waterNormalMap;

    const mats: UniteMaterials = {
      betonBrut: createBetonBrutMat(this.pbr, '#b9b2a7', 4, 4),
      betonBrutDark: createBetonBrutMat(this.pbr, '#8d877e', 4, 4),
      betonRoof: createBetonBrutMat(this.pbr, '#c9c3b8', 12, 3),
      trackPaving: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#b59276', roughness: 0.90 })),
      darkSteel: this.pbr.createPaintedSteel('#25272b', { roughness: 0.36, metalness: 0.80, cacheId: 'unite-steel' }),
      oakTimber: this.pbr.createWhiteOak(6, 4, '#c09562'),
      clearGlass: this.pbr.createClearPlateGlass({ opacity: 0.28, color: '#8ab0c4' }),
      // Authentic Le Corbusier Salubra Polychromie Architecturale matte mineral pigments!
      polyRed: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#b83928', roughness: 0.78, metalness: 0.02 })),
      polyYellow: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#daa528', roughness: 0.78, metalness: 0.02 })),
      polyBlue: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#26558f', roughness: 0.78, metalness: 0.02 })),
      polyGreen: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#2d764e', roughness: 0.78, metalness: 0.02 })),
      polyWhite: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#eae4d8', roughness: 0.82, metalness: 0.02 })),
      poolWater: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#288ca0',
        roughness: 0.08,
        metalness: 0.42,
        normalMap: this.waterNormalMap,
        normalScale: new THREE.Vector2(0.24, 0.24),
        envMapIntensity: 1.55,
      })),
      modulorStele: createModulorSteleMat(this.pbr),
    };

    const archRes = buildUniteMarsellaArchitecture(this.layerGroups, mats);
    this.interiorLights = archRes.interiorLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'unite-habitation-marsella';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(13.0, 0.0, Z_WEST - 7.0);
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
    this.layerGroups.pilotis.position.set(0, 0, 0);
    this.layerGroups.concreteFrame.position.set(0, v * 5.0, 0);
    this.layerGroups.polychromy.position.set(0, v * 5.0, -v * 14.0);
    this.layerGroups.duplexInterior.position.set(0, v * 6.0, -v * 24.0);
    this.layerGroups.rooftop.position.set(0, v * 18.0, 0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(16.0, 1.70, Z_WEST - 12.0), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(0.0, 4.0, -3.5);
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
      target: new THREE.Vector3(...(target ?? [0.0, 25.0, -3.5])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    for (const pl of this.interiorLights) pl.intensity = 15.0 + dusk * 18.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(108.0, 32.0, -106.0),
      target: new THREE.Vector3(0.0, 26.5, -3.5),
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

    this.waterNormalMap.offset.x += dt * 0.025;
    this.waterNormalMap.offset.y += dt * 0.014;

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
          .addScaledVector(dir, fwd * 5.8 * dt)
          .addScaledVector(right, strafe * 5.8 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (this.camera.position.y < 1.1) this.camera.position.y = 1.1;

    if (!this.camGoal) this.controls.update();
    const inside = Math.abs(this.camera.position.x + 13.9) < 3.2 && this.camera.position.y > 17.5 && this.camera.position.y < 24.5 && this.camera.position.z > Z_WEST + 1.5 && this.camera.position.z < Z_WEST + 12.5;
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

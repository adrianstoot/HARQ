import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { AEG_HOTSPOTS, AEG_LAYERS, HALL_X_MAX, HALL_X_MIN, HALL_Z_NORTH, HALL_Z_SOUTH } from './fabricaAegConstants';
import { buildFabricaAegArchitecture, type AegMaterials } from './fabricaAegStructure';
import { buildFabricaAegCampus } from './fabricaAegCampus';
import { FabricaAegWalkEngine } from './fabricaAegWalk';

export { AEG_HOTSPOTS, AEG_LAYERS };

/**
 * Generates Peter Behrens's Iconic 1909 Hexagonal Honeycomb Emblem & Embossed Inscription:
 *   `A · E · G   T U R B I N E N F A B R I K`
 * mounted cleanly in the center of the Huttenstraße polygonal temple pediment!
 */
function createAegEmblemMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const W = 1024;
  const H = 384;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#c9c2b4';
  ctx.fillRect(0, 0, W, H);

  // Subtle recessed architectural border panel
  ctx.strokeStyle = '#6f695e';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, W - 36, H - 36);

  // Behrens's famous Hexagonal AEG Honeycomb Cartouche!
  const cx = W / 2;
  const cy = 152;
  const drawHex = (hx: number, hy: number, r: number, lw: number) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const px = hx + Math.cos(a) * r;
      const py = hy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.lineWidth = lw;
    ctx.stroke();
  };
  ctx.strokeStyle = '#24272a';
  drawHex(cx, cy, 112, 8);
  drawHex(cx - 48, cy - 24, 42, 4);
  drawHex(cx + 48, cy - 24, 42, 4);
  drawHex(cx, cy + 52, 42, 4);

  ctx.fillStyle = '#1f2226';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A', cx - 48, cy - 22);
  ctx.fillText('E', cx + 48, cy - 22);
  ctx.fillText('G', cx, cy + 54);

  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('T U R B I N E N F A B R I K', cx, 326);

  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.78, metalness: 0.04 }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio (#27 · Level 2):
 * Fábrica de Turbinas AEG (Turbinenfabrik, 1908–1909) — Peter Behrens & Karl Bernhard · Berlín
 */
export class FabricaAegScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new FabricaAegWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private interiorLights: THREE.PointLight[] = [];

  private scanMat = createArchitecturalScanMaterial('#d9a444', 0.65, 0, 28, THREE.FrontSide);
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
      shadowExtent: 108,
      sunIntensity: 3.55,
      envIntensity: 0.70,
      initialSunNorm: 0.36, // Crisp Berlin morning sunlight illuminating the East Huttenstraße AEG pediment & North riveted steel portals!
      fogNear: 300,
      fogFar: 1050,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.18, 1600);
    this.camera.position.set(118.0, 14.5, -56.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(38.0, 12.5, -8.5);
    this.controls.maxPolarAngle = Math.PI * 0.85;
    this.controls.minDistance = 1.8;
    this.controls.maxDistance = 360;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    for (const def of AEG_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildFabricaAegCampus(this.layerGroups.site, this.pbr);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const mats: AegMaterials = {
      rivetedSteel: this.pbr.createPaintedSteel('#2b3136', { roughness: 0.36, metalness: 0.84, cacheId: 'aeg-steel' }),
      castIronHinge: this.pbr.createPaintedSteel('#1e2226', { roughness: 0.42, metalness: 0.88, cacheId: 'aeg-hinge' }),
      ribbedConcrete: this.pbr.createPigmentMaterial(
        '#bfb8aa',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        4, 4,
        { roughness: 0.84, metalness: 0.02, normalScale: new THREE.Vector2(0.32, 0.32) },
        { scale: 0.16, amount: 0.09, streakAmount: 0.05, baseDirtHeight: 0.6, baseDirtStrength: 0.18, skyBounce: 0.94, cacheId: 'aeg-rib-conc' },
      ),
      pedimentConcrete: this.pbr.createPigmentMaterial(
        '#ccc5b6',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        5, 4,
        { roughness: 0.80, metalness: 0.02, normalScale: new THREE.Vector2(0.26, 0.26) },
        { scale: 0.14, amount: 0.07, streakAmount: 0.04, baseDirtHeight: 0.5, baseDirtStrength: 0.14, skyBounce: 0.96, cacheId: 'aeg-ped-conc' },
      ),
      aegEmblem: createAegEmblemMat(this.pbr),
      zincRoof: this.pbr.createPaintedSteel('#646b70', { roughness: 0.46, metalness: 0.62, cacheId: 'aeg-zinc' }),
      industrialGlass: this.pbr.createClearPlateGlass({ opacity: 0.26, color: '#9ab9ca' }),
      skylightGlass: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#eef6fa',
        emissive: new THREE.Color('#ddecf4'),
        emissiveIntensity: 0.65,
        roughness: 0.24,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      })),
      concreteFloor: this.pbr.createVenetianTerrazzo(14, 6),
      craneYellow: this.pbr.createPaintedSteel('#c8982a', { roughness: 0.42, metalness: 0.45, cacheId: 'aeg-crane' }),
      copperCoil: this.pbr.createPaintedSteel('#9e5430', { roughness: 0.34, metalness: 0.86, cacheId: 'aeg-copper' }),
      annexBrick: this.pbr.createPigmentMaterial(
        '#a59c8c',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        8, 3,
        { roughness: 0.84, metalness: 0.02, normalScale: new THREE.Vector2(0.30, 0.30) },
        { scale: 0.18, amount: 0.09, streakAmount: 0.05, baseDirtHeight: 0.6, baseDirtStrength: 0.16, skyBounce: 0.92, cacheId: 'aeg-annex' },
      ),
    };

    const archRes = buildFabricaAegArchitecture(this.layerGroups, mats);
    this.interiorLights = archRes.interiorLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'aeg-turbine-factory';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(77.0, 0.0, -8.5);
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
    this.layerGroups.steelPortals.position.set(0, 0, 0);
    this.layerGroups.templeFront.position.set(v * 14.0, 0, 0);
    this.layerGroups.envelope.position.set(0, v * 12.0, -v * 6.0);
    this.layerGroups.cranesTurbines.position.set(0, v * 3.5, 0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(64.0, 1.70, -29.0), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(20.0, 5.5, -21.5);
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
      target: new THREE.Vector3(...(target ?? [38.0, 12.5, -8.5])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    for (const pl of this.interiorLights) pl.intensity = 22.0 + dusk * 24.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(118.0, 14.5, -56.0),
      target: new THREE.Vector3(38.0, 12.5, -8.5),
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
    const inside = this.camera.position.x > HALL_X_MIN && this.camera.position.x < HALL_X_MAX && this.camera.position.z > HALL_Z_NORTH && this.camera.position.z < HALL_Z_SOUTH && this.camera.position.y < 24.5;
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

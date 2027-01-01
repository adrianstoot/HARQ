import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { LAKE_SHORE_HOTSPOTS, LAKE_SHORE_LAYERS, PY } from './lakeShoreConstants';
import { buildLakeShoreArchitecture, type LakeShoreMaterials } from './lakeShoreStructure';
import { buildLakeShoreCampus } from './lakeShoreCampus';
import { LakeShoreWalkEngine } from './lakeShoreWalk';

export { LAKE_SHORE_HOTSPOTS, LAKE_SHORE_LAYERS };

/** Authentic Miesian Uniform Light-Grey Pleated Residential Drapery Texture */
function createDraperyMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#c8c4bc';
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 8) {
    ctx.fillStyle = '#d6d2ca';
    ctx.fillRect(x, 0, 4, 128);
    ctx.fillStyle = '#a49f96';
    ctx.fillRect(x + 4, 0, 4, 128);
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.02 }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * 860–880 North Lake Shore Drive Apartments — Streeterville, Chicago (1948–1951)
 * Architect: Ludwig Mies van der Rohe
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Matte-black structural rolled steel I-beams, brushed stainless elevator cores,
 *    exact trapezoidal Roman Travertine lakefront stylobate, clear residential curtain glazing & pleated grey drapes
 *  - Live Kinetics: Animated shimmering Lake Michigan water along the real diagonal seawall, traffic gliding along
 *    N. Lake Shore Drive, and dusk-reactive glowing lobbies & residential lighting bands
 *  - Real Surveyed Chicago Lakefront GIS Context (45 real towers including Mies's own 900–910 Esplanade Apartments
 *    over 0°-aligned 2K orthophoto!) + Physical first-person Walk Engine!
 */
export class LakeShoreDriveScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new LakeShoreWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private lakeNormTex!: THREE.CanvasTexture;
  private cars: { group: THREE.Group; t: number; laneOffset: number; dir: 1 | -1; speed: number }[] = [];
  private lobbyLights: THREE.PointLight[] = [];
  private lobbyGlowMat!: THREE.MeshStandardMaterial;
  private unitGlowMat!: THREE.MeshStandardMaterial;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 92, THREE.FrontSide);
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
      skySpan: 165,
      exposure: 1.00,
      shadowExtent: 86,
      sunIntensity: 3.40,
      envIntensity: 0.64,
      initialSunNorm: 0.35, // Crisp Chicago morning SE sun off Lake Michigan grazing the black steel I-beams!
      fogNear: 360,
      fogFar: 980,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.22, 1380);
    this.camera.position.set(122, 46, -54);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(0, 38, 2);
    this.controls.maxPolarAngle = Math.PI * 0.85;
    this.controls.minDistance = 2.8;
    this.controls.maxDistance = 380;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    this.lobbyGlowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff6e0',
      emissive: new THREE.Color('#ffe2a2'),
      emissiveIntensity: 2.15,
      roughness: 0.20,
    }));
    this.unitGlowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#ffeac2',
      emissive: new THREE.Color('#ffcb7a'),
      emissiveIntensity: 0.48,
      roughness: 0.38,
    }));

    const mats: LakeShoreMaterials = {
      miesBlack: this.pbr.createPaintedSteel('#282c33', { roughness: 0.34, metalness: 0.78, cacheId: 'lsd-black-steel' }),
      charcoalSteel: this.pbr.createPaintedSteel('#1e2127', { roughness: 0.40, metalness: 0.76, cacheId: 'lsd-charcoal' }),
      brushedStainless: this.pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
        color: '#ccd2d8',
        roughness: 0.22,
        metalness: 0.90,
        clearcoat: 0.4,
        envMapIntensity: 1.75,
      })),
      travertine: this.pbr.createRomanTravertine(1, 1),
      concreteCore: this.pbr.createSidewalkConcrete(4, 14, '#8d8982'),
      towerGlass: this.pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
        color: '#5a7080',
        transparent: true,
        opacity: 0.62,
        roughness: 0.04,
        metalness: 0.30,
        ior: 1.52,
        reflectivity: 1.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        envMapIntensity: 2.45,
      })),
      clearLobbyGlass: this.pbr.createClearPlateGlass({ opacity: 0.24, color: '#9ab6c6' }),
      drapeMat: createDraperyMat(this.pbr),
      lobbyGlow: this.lobbyGlowMat,
      unitGlow: this.unitGlowMat,
    };

    for (const def of LAKE_SHORE_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildLakeShoreCampus(this.layerGroups.site, this.pbr, mats);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;
    this.lakeNormTex = campusRes.lakeNormTex;
    this.cars = campusRes.cars;

    const archRes = buildLakeShoreArchitecture(this.layerGroups, this.pbr, mats);
    this.lobbyLights = archRes.lobbyLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'lake-shore-drive-twins';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(6.2, PY, 3.0);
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
    this.layerGroups.plaza.position.set(0, 0, 0);
    this.layerGroups.structure.position.set(0, 0, 0);
    this.layerGroups.lobbies.position.set(0, v * 2.0, v * 8.0);
    this.layerGroups.glazing.position.set(0, v * 6.0, v * 14.0);
    this.layerGroups.curtainwall.position.set(v * 18.0, v * 4.0, 0);
    this.layerGroups.interior.position.set(-v * 14.0, v * 10.0, 0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(14.5, PY + 1.72, 2.0), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(-4, PY + 3.2, -6);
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

  setSectionEnabled(on: boolean) {
    this.sectionBox.setEnabled(on);
    this.engine.markDirty();
  }

  setSectionBounds(patch: Partial<SectionBoxBounds>) {
    this.sectionBox.setBounds(patch);
    this.engine.markDirty();
  }

  setSectionInverted(inv: boolean) {
    this.sectionBox.setInverted(inv);
    this.engine.markDirty();
  }

  resetSection() {
    this.sectionBox.reset();
    this.engine.markDirty();
  }

  getSectionState(): SectionBoxState {
    return this.sectionBox.getState();
  }

  focusHotspot(pos: [number, number, number], target?: [number, number, number]) {
    this.camGoal = {
      pos: new THREE.Vector3(...pos),
      target: new THREE.Vector3(...(target ?? [0, 36, 2])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.lobbyGlowMat.emissiveIntensity = 2.15 + dusk * 2.6;
    this.unitGlowMat.emissiveIntensity = 0.48 + dusk * 1.85;
    for (const pl of this.lobbyLights) pl.intensity = 12.5 + dusk * 24.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(122, 46, -54),
      target: new THREE.Vector3(0, 38, 2),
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
    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;
    let moved = false;

    if (this.scanActive) this.scanMat.uniforms.uTime.value = t;

    // Shimmering Lake Michigan surface ripples & smooth N. Lake Shore Drive lakefront traffic!
    this.lakeNormTex.offset.set(t * 0.012, -t * 0.018);
    for (const c of this.cars) {
      c.t += c.dir * c.speed * dt;
      if (c.dir === 1 && c.t > 165) c.t = -165;
      if (c.dir === -1 && c.t < -165) c.t = 165;
      c.group.position.z = c.t;
    }

    if (this.camGoal && !this.walking) {
      const k = 1 - Math.exp(-7.8 * dt);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      moved = true;
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.08) this.camGoal = null;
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
          .addScaledVector(dir, fwd * 6.8 * dt)
          .addScaledVector(right, strafe * 6.8 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (this.camera.position.y < 1.2) this.camera.position.y = 1.2;

    this.controls.update();
    this.engine.render(this.camera, {
      groundMesh: this.groundMesh,
      sectionActive: this.sectionBox.getState().enabled,
      scanActive: this.scanActive,
      inside: false,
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

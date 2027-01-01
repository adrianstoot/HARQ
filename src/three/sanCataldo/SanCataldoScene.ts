import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { BASE_Y, SAN_CATALDO_HOTSPOTS, SAN_CATALDO_LAYERS } from './sanCataldoConstants';
import { buildSanCataldoArchitecture, type SanCataldoMaterials } from './sanCataldoStructure';
import { buildSanCataldoCampus } from './sanCataldoCampus';
import { SanCataldoWalkEngine } from './sanCataldoWalk';

export { SAN_CATALDO_HOTSPOTS, SAN_CATALDO_LAYERS };

/** 1024px Steely-Blue Standing-Seam Painted Zinc Metal Roof PBR (Iconic Rossi Modena Roofs!) */
function createRossiBlueRoofMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const S = 1024;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#415d76';
  ctx.fillRect(0, 0, S, S);
  const ribs = 24;
  const rw = S / ribs;
  for (let i = 0; i < ribs; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(12,22,34,0.055)';
    ctx.fillRect(i * rw, 0, rw, S);
    ctx.fillStyle = 'rgba(15,28,42,0.52)';
    ctx.fillRect(i * rw, 0, 3, S);
    ctx.fillStyle = 'rgba(186,214,238,0.26)';
    ctx.fillRect(i * rw + 3, 0, 2, S);
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.40, metalness: 0.64 }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Cimitero di San Cataldo — Modena, Emilia-Romagna, Italy (1971–1984)
 * Architects: Aldo Rossi & Gianni Braghieri
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Emilian terracotta-rose lime plaster (`white_plaster_02` pigmented `#c66753`), deep brick
 *    terracotta conical chimney (`red_brick_03`), Modenese cream lime stucco, standing-seam steel-blue painted metal
 *    roofs, galvanized steel catwalks & stair, Venetian terrazzo limestone walkways, and 2K Emilian meadow
 *  - Metaphysical Giorgio de Chirico Low-Raking Sunlight (`initialSunNorm: 0.33`) pouring through the 4×4 open unglazed
 *    square apertures of the roofless 20×20×20 m Terracotta Ossuary Cube & down the colonnaded square-pier arcades
 *  - Real Surveyed Modena GIS Context (51 buildings including Cesare Costa's 1858 Neoclassical cemetery over 0.00°-aligned
 *    2K Modena orthophoto!) + Climbable Cube Staircase First-Person Walk Engine!
 */
export class SanCataldoScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new SanCataldoWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 32, THREE.FrontSide);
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
      skySpan: 138,
      exposure: 1.00,
      shadowExtent: 74,
      sunIntensity: 3.45,
      envIntensity: 0.60,
      initialSunNorm: 0.33, // Crisp raking Emilian sunlight casting long Giorgio de Chirico metaphysical shadows!
      fogNear: 300,
      fogFar: 820,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.20, 1200);
    this.camera.position.set(52, 26, 62);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(0, 10.5, -4);
    this.controls.maxPolarAngle = Math.PI * 0.84;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 300;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    const mats: SanCataldoMaterials = {
      cubeTerracotta: this.pbr.createPigmentMaterial(
        '#c76853',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        4, 4,
        { roughness: 0.80, metalness: 0.0, normalScale: new THREE.Vector2(0.45, 0.45) },
        { scale: 0.22, amount: 0.14, streakAmount: 0.08, baseDirtHeight: 0.55, baseDirtStrength: 0.18, skyBounce: 0.90, cacheId: 'sc-terracotta' },
      ),
      coneBrick: this.pbr.createPhotoMaterial(
        this.pbr.loadCc0Set('red_brick_03', 6, 8),
        { color: '#bd6552', roughness: 0.84, metalness: 0.02, normalScale: new THREE.Vector2(0.75, 0.75) },
        { scale: 0.24, amount: 0.14, streakAmount: 0.06, baseDirtHeight: 0.65, baseDirtStrength: 0.22, skyBounce: 0.88, cacheId: 'sc-cone-brick' },
      ),
      porticoCream: this.pbr.createPigmentMaterial(
        '#e8dfd2',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        12, 3,
        { roughness: 0.78, metalness: 0.0, normalScale: new THREE.Vector2(0.32, 0.32) },
        { scale: 0.22, amount: 0.10, streakAmount: 0.05, baseDirtHeight: 0.45, baseDirtStrength: 0.14, skyBounce: 0.94, cacheId: 'sc-portico-cream' },
      ),
      ribOchre: this.pbr.createPigmentMaterial(
        '#dcc6ad',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        4, 2,
        { roughness: 0.80, metalness: 0.0, normalScale: new THREE.Vector2(0.35, 0.35) },
        { scale: 0.22, amount: 0.10, streakAmount: 0.04, baseDirtHeight: 0.45, baseDirtStrength: 0.14, skyBounce: 0.92, cacheId: 'sc-rib-ochre' },
      ),
      blueRoof: createRossiBlueRoofMat(this.pbr),
      steelGalv: this.pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
        color: '#a8b0b8',
        roughness: 0.30,
        metalness: 0.86,
        clearcoat: 0.35,
        envMapIntensity: 1.75,
      })),
      gravelCourt: this.pbr.createVenetianTerrazzo(22, 32),
      stonePath: this.pbr.createRomanTravertine(4, 16),
      shadowRecess: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#1b1e23', roughness: 0.94 })),
    };

    for (const def of SAN_CATALDO_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildSanCataldoCampus(this.layerGroups.site, this.pbr, mats);
    this.groundMesh = campusRes.groundMesh;

    buildSanCataldoArchitecture(this.layerGroups, this.pbr, mats);

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'san-cataldo-monument';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(2.4, BASE_Y + 0.05, 31.0);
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
    this.layerGroups.enclosure.position.set(0, 0, 0);
    this.layerGroups.porticoes.position.set(0, v * 4.0, 0);
    this.layerGroups.cube.position.set(0, v * 9.0, v * 6.0);
    this.layerGroups.cubeInterior.position.set(0, v * 16.0, v * 6.0);
    this.layerGroups.ribs.position.set(0, v * 6.0, -v * 4.0);
    this.layerGroups.cone.position.set(0, v * 12.0, -v * 10.0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(0, BASE_Y + 1.72, 34.0), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(0, 8.0, 16.0);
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
      target: new THREE.Vector3(...(target ?? [0, 10, -4])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(52, 26, 62),
      target: new THREE.Vector3(0, 10.5, -4),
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
    let moved = false;

    if (this.scanActive) this.scanMat.uniforms.uTime.value = this.clock.elapsedTime;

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
          .addScaledVector(dir, fwd * 6.4 * dt)
          .addScaledVector(right, strafe * 6.4 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (this.camera.position.y < 1.2) this.camera.position.y = 1.2;

    this.controls.update();
    const inside = Math.abs(this.camera.position.x) < 9.5 && Math.abs(this.camera.position.z - 16) < 9.5 && this.camera.position.y < 20;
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

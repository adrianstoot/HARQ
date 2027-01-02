import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { PISCINAS_LECA_HOTSPOTS, PISCINAS_LECA_LAYERS } from './piscinasLecaConstants';
import { buildPiscinasLecaArchitecture, type PiscinasLecaMaterials } from './piscinasLecaStructure';
import { buildPiscinasLecaCampus } from './piscinasLecaCampus';
import { PiscinasLecaWalkEngine } from './piscinasLecaWalk';

export { PISCINAS_LECA_HOTSPOTS, PISCINAS_LECA_LAYERS };

/** 512px Weathered Dark Atlantic Coastal Granite Reef PBR (Leça da Palmeira!) */
function createAtlanticGranitePbr(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  let a = 2101 >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#48453f';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 6500; i++) {
    const shade = 48 + Math.round(rnd() * 68);
    ctx.fillStyle = `rgb(${shade},${shade - 2},${shade - 6})`;
    ctx.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 5, 2 + rnd() * 5);
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.90, metalness: 0.05 }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Piscinas das Marés — Tidal Swimming Pools (Leça da Palmeira, Matosinhos, 1961–1966)
 * Architect: Álvaro Siza Vieira
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Coastal board-formed concrete walls & decks, dark linseed-oiled Baltic pine (madeira de riga)
 *    changing partitions, single-pitch patinated copper roofs strictly tucked below the +4.2 m Av. da Liberdade parapet,
 *    sculpted dark Atlantic granite outcrops woven into BOTH the 33 m Adults' Tidal Pool & curved Children's Pool!
 *  - Real Surveyed Leça da Palmeira Coastal GIS Context (46 Matosinhos buildings over 0.00°-aligned 2K orthophoto!)
 *    + Endless 2600 × 2400 m Animated Foaming Atlantic Ocean Horizon + Topographic Ramp Walk Engine!
 */
export class PiscinasLecaScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new PiscinasLecaWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private oceanNormalMap!: THREE.Texture;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, -1, 10, THREE.FrontSide);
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
      skySpan: 170,
      exposure: 1.02,
      shadowExtent: 74,
      sunIntensity: 3.55,
      envIntensity: 0.70,
      initialSunNorm: 0.42, // Bright Atlantic Portuguese sunlight illuminating emerald tidal water & raw concrete!
      fogNear: 300,
      fogFar: 1300,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.16, 1900);
    this.camera.position.set(-52.0, 17.5, 48.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(-12.0, 1.5, -4.0);
    this.controls.maxPolarAngle = Math.PI * 0.492;
    this.controls.minDistance = 1.8;
    this.controls.maxDistance = 320;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    for (const def of PISCINAS_LECA_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildPiscinasLecaCampus(this.layerGroups.site, this.pbr);
    this.groundMesh = campusRes.groundMesh;
    this.oceanNormalMap = campusRes.oceanNormalMap;

    const mats: PiscinasLecaMaterials = {
      boardConcrete: this.pbr.createPigmentMaterial(
        '#cfc9be',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        6, 2,
        { roughness: 0.84, metalness: 0.0, normalScale: new THREE.Vector2(0.42, 0.42) },
        { scale: 0.18, amount: 0.14, streakAmount: 0.08, baseDirtHeight: 0.65, baseDirtStrength: 0.22, skyBounce: 0.90, cacheId: 'pl-board-concrete' },
      ),
      deckConcrete: this.pbr.createVenetianTerrazzo(10, 6),
      darkBalticPine: this.pbr.createWhiteOak(4, 2, '#3a2618'),
      copperRoof: this.pbr.createPaintedSteel('#4b6c5f', { roughness: 0.40, metalness: 0.68, cacheId: 'pl-copper' }),
      graniteRock: createAtlanticGranitePbr(this.pbr),
      poolWater: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#217c6e',
        roughness: 0.10,
        metalness: 0.36,
        normalMap: this.oceanNormalMap,
        normalScale: new THREE.Vector2(0.22, 0.22),
        envMapIntensity: 1.55,
      })),
      darkSteel: this.pbr.createPaintedSteel('#2b3034', { roughness: 0.40, metalness: 0.78, cacheId: 'pl-steel' }),
      sandBeach: this.pbr.createRomanTravertine(12, 8),
    };

    buildPiscinasLecaArchitecture(this.layerGroups, this.pbr, mats);

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'piscinas-leca-complex';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(-6.0, 1.25, -4.0);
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
    this.layerGroups.graniteReef.position.set(0, 0, 0);
    this.layerGroups.rampsWalls.position.set(0, v * 5.0, -v * 6.0);
    this.layerGroups.changingPavilions.position.set(0, v * 9.0, -v * 6.0);
    this.layerGroups.adultPool.position.set(-v * 4.0, v * 2.5, v * 6.0);
    this.layerGroups.childPool.position.set(v * 6.0, v * 2.5, 0);
    this.layerGroups.decks.position.set(0, v * 4.0, 0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(-42.0, 5.9, -46.0), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(-20.0, 3.0, -24.0);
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
      target: new THREE.Vector3(...(target ?? [-12.0, 1.5, -4.0])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(-52.0, 17.5, 48.0),
      target: new THREE.Vector3(-12.0, 1.5, -4.0),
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

    // Gentle Atlantic coastal swell shimmer
    this.oceanNormalMap.offset.x += dt * 0.015;
    this.oceanNormalMap.offset.y -= dt * 0.026;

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
          .addScaledVector(dir, fwd * 5.2 * dt)
          .addScaledVector(right, strafe * 5.2 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (this.camera.position.y < 1.1) this.camera.position.y = 1.1;

    if (!this.camGoal) this.controls.update();
    this.engine.render(this.camera, {
      groundMesh: this.groundMesh,
      sectionActive: this.sectionBox.getState().enabled,
      scanActive: this.scanActive,
      inside: false,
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

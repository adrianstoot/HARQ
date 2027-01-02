import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { MERIDA_HOTSPOTS, MERIDA_LAYERS } from './museoMeridaConstants';
import { buildMuseoMeridaArchitecture, type MeridaMaterials } from './museoMeridaStructure';
import { buildMuseoMeridaCampus } from './museoMeridaCampus';
import { MuseoMeridaWalkEngine } from './museoMeridaWalk';

export { MERIDA_HOTSPOTS, MERIDA_LAYERS };

/**
 * Generates authentic Rafael Moneo Slender Roman-Format Unmortared Terracotta Brickwork PBR
 * (Extra-long 40×4 cm artisanal Extremadura bricks laid flush in warm ochre/terracotta tones!)
 */
function createMoneoRomanBrickMat(
  pbr: ArchvizPhotoPbrLibrary,
  darkVariant = false,
): THREE.MeshStandardMaterial {
  const W = 512;
  const H = 512;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;
  const bcv = document.createElement('canvas');
  bcv.width = W;
  bcv.height = H;
  const bctx = bcv.getContext('2d')!;

  ctx.fillStyle = darkVariant ? '#7c4c34' : '#a86b48';
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, W, H);

  const palette = darkVariant
    ? ['#865035', '#76452e', '#945c3e', '#6f402a', '#8c5538']
    : ['#b67852', '#a56744', '#c2855c', '#985d3c', '#b0724c', '#bc7e55'];

  const rows = 32; // Slender Roman bricks: 32 thin courses per 2.8 m tile (~8.7 cm pitch!)
  const rowH = H / rows;
  const cols = 6;
  const colW = W / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const idx = Math.abs(r * 13 + c * 7 + (darkVariant ? 3 : 0)) % palette.length;
      const x = c * colW + offset;
      const y = r * rowH;
      ctx.fillStyle = palette[idx];
      ctx.fillRect(x + 1.5, y + 1.5, colW - 2.5, rowH - 2.5);
      // Warm hand-fired subtle texture grain per brick
      ctx.fillStyle = (r + c) % 3 === 0 ? 'rgba(255,228,195,0.08)' : 'rgba(42,18,8,0.08)';
      ctx.fillRect(x + 4, y + 3, colW * 0.45, rowH * 0.5);

      bctx.fillStyle = '#d8d8d8';
      bctx.fillRect(x + 1.5, y + 1.5, colW - 2.5, rowH - 2.5);
    }
  }

  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 12;

  const bump = pbr.trackTexture(new THREE.CanvasTexture(bcv));
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.anisotropy = 8;

  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.04,
    roughness: 0.84,
    metalness: 0.02,
  }));
}

/** Authentic Polychrome Roman Geometric Mosaic Texture (Emerita Augusta tesserae!) */
function createRomanMosaicMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#d8cbb4';
  ctx.fillRect(0, 0, S, S);
  // Classical guilloche outer border
  ctx.strokeStyle = '#383028';
  ctx.lineWidth = 18;
  ctx.strokeRect(24, 24, S - 48, S - 48);
  ctx.strokeStyle = '#9c4c30';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, S - 96, S - 96);
  // Central geometric medallion rosette
  const cx = S / 2;
  const cy = S / 2;
  ctx.fillStyle = '#b98d4e';
  ctx.beginPath();
  ctx.arc(cx, cy, 148, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d3b42';
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9ccb6';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 66, cy + Math.sin(a) * 66, 36, 16, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#9e472d';
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();

  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.72, metalness: 0.04 }));
}

/** Authentic Roman Polygonal Basalt Flagstone Calzada PBR (matte volcanic stone + mortar seams!) */
function createRomanBasaltRoadMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  const bcv = document.createElement('canvas');
  bcv.width = S;
  bcv.height = S;
  const bctx = bcv.getContext('2d')!;
  ctx.fillStyle = '#3c3832';
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = '#242424';
  bctx.fillRect(0, 0, S, S);
  const tones = ['#5a5650', '#4f4c46', '#66615a', '#484540', '#5e5952'];
  const rows = 8;
  const cols = 6;
  const rh = S / rows;
  const cw = S / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.45);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off + 4;
      const y = r * rh + 4;
      const w = cw - 8;
      const h = rh - 8;
      ctx.fillStyle = tones[(r * 7 + c * 11 + 100) % tones.length];
      ctx.beginPath();
      ctx.moveTo(x + 6, y);
      ctx.lineTo(x + w - 4, y + 3);
      ctx.lineTo(x + w, y + h - 5);
      ctx.lineTo(x + 3, y + h);
      ctx.closePath();
      ctx.fill();
      bctx.fillStyle = '#d4d4d4';
      bctx.beginPath();
      bctx.moveTo(x + 6, y);
      bctx.lineTo(x + w - 4, y + 3);
      bctx.lineTo(x + w, y + h - 5);
      bctx.lineTo(x + 3, y + h);
      bctx.closePath();
      bctx.fill();
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(14, 1.5);
  map.anisotropy = 8;
  const bump = pbr.trackTexture(new THREE.CanvasTexture(bcv));
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(14, 1.5);
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.06,
    roughness: 0.92,
    metalness: 0.02,
  }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio (#24 · Level 2):
 * Museo Nacional de Arte Romano de Mérida (1980–1986) — Rafael Moneo (Pritzker Prize 1996)
 */
export class MuseoMeridaScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new MuseoMeridaWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private interiorLights: THREE.PointLight[] = [];

  private scanMat = createArchitecturalScanMaterial('#d48252', 0.65, -5, 22, THREE.FrontSide);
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
      skySpan: 175,
      exposure: 1.02,
      shadowExtent: 95,
      sunIntensity: 3.65,
      envIntensity: 0.66,
      initialSunNorm: 0.38, // Golden Extremadura sunlight grazing the Roman brick buttresses & skylight ridges!
      fogNear: 280,
      fogFar: 980,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.16, 1500);
    this.camera.position.set(46.0, 12.5, 42.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(-8.0, 6.5, -2.0);
    this.controls.maxPolarAngle = Math.PI * 0.86;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 320;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    for (const def of MERIDA_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildMuseoMeridaCampus(this.layerGroups.site, this.pbr);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const mats: MeridaMaterials = {
      romanBrick: createMoneoRomanBrickMat(this.pbr, false),
      romanBrickDark: createMoneoRomanBrickMat(this.pbr, true),
      exposedConcrete: this.pbr.createPigmentMaterial(
        '#c8c2b6',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        5, 3,
        { roughness: 0.72, metalness: 0.02, normalScale: new THREE.Vector2(0.28, 0.28) },
        { scale: 0.16, amount: 0.08, streakAmount: 0.04, baseDirtHeight: 0.4, baseDirtStrength: 0.12, skyBounce: 0.94, cacheId: 'merida-conc' },
      ),
      graniteFloor: this.pbr.createVenetianTerrazzo(12, 8),
      travertine: this.pbr.createRomanTravertine(5, 4),
      blackSteel: this.pbr.createPaintedSteel('#232528', { roughness: 0.36, metalness: 0.80, cacheId: 'merida-steel' }),
      bronzeMetal: this.pbr.createPaintedSteel('#6c5234', { roughness: 0.34, metalness: 0.82, cacheId: 'merida-bronze' }),
      zincRoof: this.pbr.createPaintedSteel('#7a7d7e', { roughness: 0.48, metalness: 0.56, cacheId: 'merida-zinc' }),
      skylightGlass: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#f5f2e8',
        emissive: new THREE.Color('#fff2d6'),
        emissiveIntensity: 0.75,
        roughness: 0.25,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
      })),
      clearGlass: this.pbr.createClearPlateGlass({ opacity: 0.26, color: '#9ab6c6' }),
      whiteMarble: this.pbr.createPigmentMaterial(
        '#ece7dd',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        3, 3,
        { roughness: 0.32, metalness: 0.04, normalScale: new THREE.Vector2(0.14, 0.14) },
        { scale: 0.2, amount: 0.05, streakAmount: 0.0, baseDirtHeight: 0.2, baseDirtStrength: 0.04, skyBounce: 0.98, cacheId: 'merida-marble' },
      ),
      basaltRoad: createRomanBasaltRoadMat(this.pbr),
      mosaicPanel: createRomanMosaicMat(this.pbr),
    };

    const archRes = buildMuseoMeridaArchitecture(this.layerGroups, mats);
    this.interiorLights = archRes.interiorLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'museo-nacional-arte-romano-merida';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(15.8, 0.0, 26.5);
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
    this.layerGroups.crypt.position.set(0, -v * 6.0, 0);
    this.layerGroups.diaphragmWalls.position.set(0, 0, 0);
    this.layerGroups.skylights.position.set(0, v * 12.0, 0);
    this.layerGroups.galleries.position.set(0, v * 4.5, -v * 5.0);
    this.layerGroups.entranceWing.position.set(v * 10.0, 0, 0);
    this.layerGroups.collection.position.set(0, v * 2.5, v * 4.0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(-64.0, 1.70, -8.0), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(-20.0, 4.0, -8.0);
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
      target: new THREE.Vector3(...(target ?? [-8.0, 6.5, -2.0])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    for (const pl of this.interiorLights) pl.intensity = 14.0 + dusk * 18.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(46.0, 12.5, 42.0),
      target: new THREE.Vector3(-8.0, 6.5, -2.0),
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
          .addScaledVector(dir, fwd * 5.2 * dt)
          .addScaledVector(right, strafe * 5.2 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (!this.camGoal) this.controls.update();
    const inside = this.camera.position.x > -70.5 && this.camera.position.x < -9.5 && this.camera.position.z > -25.5 && this.camera.position.z < 14.0 && this.camera.position.y < 16.5;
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

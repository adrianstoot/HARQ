import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { VILLA_KARMA_HOTSPOTS, VILLA_KARMA_LAYERS } from './villaKarmaConstants';
import { buildVillaKarmaArchitecture, type VillaKarmaMaterials } from './villaKarmaStructure';
import { buildVillaKarmaCampus } from './villaKarmaCampus';
import { VillaKarmaWalkEngine } from './villaKarmaWalk';

export { VILLA_KARMA_HOTSPOTS, VILLA_KARMA_LAYERS };

/** Seamless 512px Organic Domain-Warped Geological Marble PBR (Ochre Siena, Black Belgian, White Carrara!) */
function createLoosMarblePbr(
  pbr: ArchvizPhotoPbrLibrary,
  baseHex: string,
  veinHex: string,
  seed: number,
  roughness = 0.15,
  repeat = 2,
): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(S, S);
  const d = img.data;
  const bc = new THREE.Color(baseHex);
  const vc = new THREE.Color(veinHex);
  const br = bc.r * 255; const bg = bc.g * 255; const bb = bc.b * 255;
  const vr = vc.r * 255; const vg = vc.g * 255; const vb = vc.b * 255;
  const ph1 = (seed % 97) * 0.13;
  const ph2 = (seed % 53) * 0.21;
  for (let y = 0; y < S; y++) {
    const v = (y / S) * Math.PI * 2;
    for (let x = 0; x < S; x++) {
      const u = (x / S) * Math.PI * 2;
      // Seamless periodic multi-octave domain turbulence (ZERO tile seams!)
      const turb =
        Math.sin(u * 2 + v * 1 + ph1) * 0.95 +
        Math.cos(u * 3 - v * 2 + ph2) * 0.55 +
        Math.sin(u * 5 + v * 4 - ph1) * 0.28 +
        Math.cos(u * 9 - v * 7 + ph2) * 0.14;
      const band = Math.sin(u * 2 + v * 2 + turb * 2.1);
      const sharpVein = Math.pow(Math.max(0, 1 - Math.abs(band) * 4.8), 2.4);
      const fineVein = Math.pow(Math.max(0, 1 - Math.abs(Math.sin(u * 3 - v * 4 + turb * 3.2)) * 9.0), 3.0) * 0.55;
      const cloud = (Math.sin(u + turb) * 0.5 + 0.5) * 0.14;
      const mix = Math.min(1, sharpVein * 0.55 + fineVein + cloud);
      const idx = (y * S + x) * 4;
      d[idx] = Math.round(br + (vr - br) * mix);
      d[idx + 1] = Math.round(bg + (vg - bg) * mix);
      d[idx + 2] = Math.round(bb + (vb - bb) * mix);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const map = pbr.trackTexture(new THREE.CanvasTexture(c));
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness, metalness: 0.08, envMapIntensity: 1.4 }));
}

/** 512px Black Belgian & White Carrara Checkerboard Marble Foyer Floor */
function createCheckerMarblePbr(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const n = 8;
  const sz = S / n;
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#ebe9e2' : '#1b1d21';
      ctx.fillRect(col * sz, r * sz, sz, sz);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(c));
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 12;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.16, metalness: 0.10, envMapIntensity: 1.35 }));
}

/** 512px Gilded Gold-Leaf Tesserae Mosaic PBR (Villa Karma Oval Foyer Dome!) */
function createGoldMosaicPbr(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#a87d28';
  ctx.fillRect(0, 0, S, S);
  const n = 32;
  const sz = S / n;
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      const sh = ((r * 17 + col * 31) % 7) * 9 - 24;
      ctx.fillStyle = `rgb(${216 + sh},${170 + sh},${70 + Math.round(sh * 0.5)})`;
      ctx.fillRect(col * sz + 1.5, r * sz + 1.5, sz - 3, sz - 3);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(c));
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    roughness: 0.22,
    metalness: 0.86,
    emissive: new THREE.Color('#705014'),
    emissiveIntensity: 0.40,
  }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Villa Karma — Clarens-Montreux, 171 Rue du Lac, Lake Geneva, Switzerland (1903–1912)
 * Architects: Adolf Loos & Hugo Ehrlich
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Austere white Swiss lime stucco (`white_plaster_02`), Jura limestone Doric portico &
 *    terraces (`roman_travertine`), verdigris patinated copper trims, veined Black Belgian & White Carrara monochrome
 *    bathrooms, ochre-marble oval foyer under gilded gold-mosaic vault, coffered dark-oak & mahogany lakeside salons
 *  - Real Surveyed Clarens Peninsula GIS Context (44 Swiss Riviera buildings over 0.00°-aligned 2K orthophoto!)
 *    + Hugo Ehrlich South Reflecting Pool Court + Endless Animated Lake Geneva Horizon & Savoy Alps!
 */
export class VillaKarmaScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new VillaKarmaWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private lakeNormalMap!: THREE.Texture;
  private interiorLights: THREE.PointLight[] = [];

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, -2, 16, THREE.FrontSide);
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
      skySpan: 140,
      exposure: 1.00,
      shadowExtent: 56,
      sunIntensity: 3.45,
      envIntensity: 0.68,
      initialSunNorm: 0.36, // Crisp Alpine morning sun modeling the white cube, Doric columns & Lake Geneva shimmer!
      fogNear: 280,
      fogFar: 1180,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.16, 1800);
    this.camera.position.set(31.5, 13.0, 35.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(3.5, 4.8, 0.5);
    this.controls.maxPolarAngle = Math.PI * 0.84;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 280;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    for (const def of VILLA_KARMA_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildVillaKarmaCampus(this.layerGroups.site, this.pbr);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;
    this.lakeNormalMap = campusRes.lakeNormalMap;

    const mats: VillaKarmaMaterials = {
      whiteStucco: this.pbr.createPigmentMaterial(
        '#ece7dd',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        4, 2,
        { roughness: 0.78, metalness: 0.0, normalScale: new THREE.Vector2(0.32, 0.32) },
        { scale: 0.20, amount: 0.09, streakAmount: 0.05, baseDirtHeight: 0.55, baseDirtStrength: 0.14, skyBounce: 0.94, cacheId: 'vk-white-stucco' },
      ),
      limestone: this.pbr.createRomanTravertine(6, 4),
      copper: this.pbr.createPaintedSteel('#4b7063', { roughness: 0.34, metalness: 0.72, cacheId: 'vk-copper' }),
      brass: this.pbr.createPaintedSteel('#c89f4e', { roughness: 0.22, metalness: 0.88, cacheId: 'vk-brass' }),
      darkOak: this.pbr.createWhiteOak(4, 3, '#583822'),
      mahogany: this.pbr.createWhiteOak(3, 2, '#6c291c'),
      ochreMarble: createLoosMarblePbr(this.pbr, '#d9b168', '#8d5328', 1705, 0.16, 2),
      blackMarble: createLoosMarblePbr(this.pbr, '#16181c', '#dcdbd3', 1706, 0.12, 2),
      whiteCarrara: createLoosMarblePbr(this.pbr, '#ecebe7', '#8b8d92', 1707, 0.14, 2),
      checkerMarble: createCheckerMarblePbr(this.pbr),
      goldMosaic: createGoldMosaicPbr(this.pbr),
      whiteTrim: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#f3f0e8', roughness: 0.58 })),
      clearGlass: this.pbr.createClearPlateGlass({ opacity: 0.24, color: '#9ab9cb' }),
      darkGlass: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#2e4152',
        roughness: 0.14,
        metalness: 0.52,
        envMapIntensity: 1.5,
      })),
      poolWater: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
        color: '#246674',
        roughness: 0.10,
        metalness: 0.45,
        normalMap: this.lakeNormalMap,
        normalScale: new THREE.Vector2(0.24, 0.24),
        envMapIntensity: 1.55,
      })),
    };

    const archRes = buildVillaKarmaArchitecture(this.layerGroups, this.pbr, mats);
    this.interiorLights = archRes.interiorLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'villa-karma-building';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(-5.2, 0.04, -14.8);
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
    this.layerGroups.terraces.position.set(0, 0, 0);
    this.layerGroups.exteriorShell.position.set(0, v * 7.2, 0);
    this.layerGroups.doricPortico.position.set(0, 0, -v * 6.0);
    this.layerGroups.ovalFoyer.position.set(0, v * 1.8, -v * 2.5);
    this.layerGroups.salons.position.set(0, v * 1.0, v * 4.5);
    this.layerGroups.marbleBath.position.set(v * 3.5, v * 4.5, -v * 3.5);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(0, 1.72, -16.5), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(0, 2.5, -5.0);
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
      target: new THREE.Vector3(...(target ?? [1.5, 5.2, 0.5])),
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
      pos: new THREE.Vector3(31.5, 13.0, 35.5),
      target: new THREE.Vector3(3.5, 4.8, 0.5),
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

    // Gentle Lake Geneva alpine wave shimmer
    this.lakeNormalMap.offset.x += dt * 0.018;
    this.lakeNormalMap.offset.y += dt * 0.012;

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
    const inside = Math.abs(this.camera.position.x) < 9.5 && Math.abs(this.camera.position.z) < 7.4 && this.camera.position.y < 11.0;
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

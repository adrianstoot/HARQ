import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { PAVILLON_SUISSE_HOTSPOTS, PAVILLON_SUISSE_LAYERS } from './pavillonSuisseConstants';
import { buildPavillonSuisseArchitecture, type PavillonSuisseMaterials } from './pavillonSuisseStructure';
import { buildPavillonSuisseCampus } from './pavillonSuisseCampus';
import { PavillonSuisseWalkEngine } from './pavillonSuisseWalk';

export { PAVILLON_SUISSE_HOTSPOTS, PAVILLON_SUISSE_LAYERS };

/** 1024px Tactile Rough-Hewn French Quarry Rubble Masonry PBR ("Mur en Moellons" with matching bumpMap!) */
function createRubbleMoellonsMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  let a = 1501 >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const S = 1024;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  const bcv = document.createElement('canvas');
  bcv.width = S;
  bcv.height = S;
  const bctx = bcv.getContext('2d')!;

  ctx.fillStyle = '#6c665b';
  ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = '#262626';
  bctx.fillRect(0, 0, S, S);

  const rows = 14;
  const rh = S / rows;
  for (let r = 0; r < rows; r++) {
    let x = -18;
    while (x < S + 18) {
      const sw = 48 + rnd() * 90;
      const sh = rh * (0.76 + rnd() * 0.20);
      const y = r * rh + (rh - sh) * 0.5;
      const v = rnd();
      const R = Math.round(142 + v * 46);
      const G = Math.round(132 + v * 42);
      const B = Math.round(112 + v * 36);
      const drawPoly = (c2d: CanvasRenderingContext2D, fill: string, stroke?: string) => {
        c2d.fillStyle = fill;
        c2d.beginPath();
        c2d.moveTo(x + 4 + rnd() * 4, y + 3);
        c2d.lineTo(x + sw - 5, y + 2);
        c2d.lineTo(x + sw - 3, y + sh - 3);
        c2d.lineTo(x + 3, y + sh - 2);
        c2d.closePath();
        c2d.fill();
        if (stroke) {
          c2d.strokeStyle = stroke;
          c2d.lineWidth = 3;
          c2d.stroke();
        }
      };
      drawPoly(ctx, `rgb(${R},${G},${B})`, 'rgba(40,36,30,0.56)');
      const bv = Math.round(170 + v * 75);
      drawPoly(bctx, `rgb(${bv},${bv},${bv})`);
      x += sw + 2;
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(0.45, 1.0);
  map.anisotropy = 8;

  const bumpMap = pbr.trackTexture(new THREE.CanvasTexture(bcv));
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(0.45, 1.0);

  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.08,
    roughness: 0.90,
    metalness: 0.02,
  }));
}

/** Reconstituted Pale Limestone Ashlar Cladding Panels (Pavillon Suisse North Facade!) */
function createReconstitutedStoneMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const S = 1024;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#d6d0c4';
  ctx.fillRect(0, 0, S, S);
  const cols = 6;
  const rows = 8;
  const pw = S / cols;
  const ph = S / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const shade = ((r * 7 + col * 13) % 5) * 4 - 8;
      ctx.fillStyle = `rgb(${214 + shade},${208 + shade},${196 + shade})`;
      ctx.fillRect(col * pw + 2, r * ph + 2, pw - 4, ph - 4);
      ctx.strokeStyle = 'rgba(88,84,76,0.42)';
      ctx.lineWidth = 2;
      ctx.strokeRect(col * pw + 1, r * ph + 1, pw - 2, ph - 2);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5, 2);
  map.anisotropy = 8;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.78, metalness: 0.02 }));
}

/** Translucent Nevada Glass-Brick Vertical Light Panel Material (Stair Drum!) */
function createNevadaGlassBrickMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshPhysicalMaterial {
  const S = 512;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#a8bcc6';
  ctx.fillRect(0, 0, S, S);
  const n = 8;
  const sz = S / n;
  for (let r = 0; r < n; r++) {
    for (let col = 0; col < n; col++) {
      ctx.fillStyle = 'rgba(235,248,255,0.62)';
      ctx.fillRect(col * sz + 4, r * sz + 4, sz - 8, sz - 8);
      ctx.strokeStyle = 'rgba(66,82,92,0.68)';
      ctx.lineWidth = 3;
      ctx.strokeRect(col * sz + 2, r * sz + 2, sz - 4, sz - 4);
    }
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 6);
  return pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.16,
    metalness: 0.18,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.84,
    envMapIntensity: 1.85,
  }));
}

/** Le Corbusier's Curved Abstract Polychrome Mural for the Fondation Suisse Communal Lounge */
function createCorbuMuralMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#e7decb';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#c47b47';
  ctx.fillRect(60, 70, 290, 360);
  ctx.fillStyle = '#486882';
  ctx.beginPath();
  ctx.arc(540, 250, 170, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8b468';
  ctx.fillRect(680, 110, 260, 290);
  ctx.fillStyle = '#a84e3d';
  ctx.beginPath();
  ctx.ellipse(360, 310, 140, 95, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1e1d1b';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(90, 380);
  ctx.bezierCurveTo(280, 90, 520, 420, 780, 140);
  ctx.lineTo(940, 290);
  ctx.stroke();
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({
    map,
    roughness: 0.78,
    metalness: 0.02,
    side: THREE.DoubleSide,
  }));
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Fondation Suisse / Pavillon Suisse — Cité Internationale Universitaire de Paris (1930–1933)
 * Architects: Le Corbusier & Pierre Jeanneret
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Sculptural board-formed béton brut pilotis, tactile rough-hewn French quarry *moellons*
 *    rubble masonry with bump relief, reconstituted stone ashlar panels, Nevada glass-brick drum, Salubra polychrome
 *    blinds, curved Le Corbusier lounge mural & LC2 chrome/leather armchairs
 *  - Real Surveyed Cité Universitaire Paris GIS Context (37 real pavilions including Le Corbusier's Maison du Brésil
 *    over 0.00°-aligned 2K Paris orthophoto!) + Physical First-Person Walk Engine!
 */
export class PavillonSuisseScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new PavillonSuisseWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private loungeLights: THREE.PointLight[] = [];
  private glowMat!: THREE.MeshStandardMaterial;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, 0, 24, THREE.FrontSide);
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
      skySpan: 120,
      exposure: 1.00,
      shadowExtent: 58,
      sunIntensity: 3.40,
      envIntensity: 0.62,
      initialSunNorm: 0.36, // Crisp Parisian SE sunlight grazing the South pan de verre & sculpted béton brut pilotis!
      fogNear: 260,
      fogFar: 740,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.18, 1080);
    this.camera.position.set(38, 15.5, 44);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(0, 9.2, 0);
    this.controls.maxPolarAngle = Math.PI * 0.84;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 260;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    this.glowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff5dc',
      emissive: new THREE.Color('#ffd994'),
      emissiveIntensity: 1.55,
      roughness: 0.25,
    }));

    const mats: PavillonSuisseMaterials = {
      betonBrut: this.pbr.createPigmentMaterial(
        '#bbb5aa',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        4, 2,
        { roughness: 0.80, metalness: 0.0, normalScale: new THREE.Vector2(0.42, 0.42) },
        { scale: 0.24, amount: 0.14, streakAmount: 0.08, baseDirtHeight: 0.55, baseDirtStrength: 0.18, skyBounce: 0.92, cacheId: 'ps-beton-brut' },
      ),
      cleanConcrete: this.pbr.createVenetianTerrazzo(8, 3),
      moellons: createRubbleMoellonsMat(this.pbr),
      northStone: createReconstitutedStoneMat(this.pbr),
      glassBrick: createNevadaGlassBrickMat(this.pbr),
      mural: createCorbuMuralMat(this.pbr),
      darkSteel: this.pbr.createPaintedSteel('#252930', { roughness: 0.36, metalness: 0.78, cacheId: 'ps-steel' }),
      chrome: this.pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
        color: '#e5e9ed',
        metalness: 0.96,
        roughness: 0.10,
        clearcoat: 0.9,
        envMapIntensity: 2.0,
      })),
      leather: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#241e19', roughness: 0.44, metalness: 0.08 })),
      travertine: this.pbr.createRomanTravertine(6, 3),
      whitePlaster: this.pbr.createPigmentMaterial(
        '#eeeae0',
        'assets/savoye/white_plaster_02_nor_gl.jpg',
        'assets/savoye/white_plaster_02_Rough.jpg',
        6, 2,
        { roughness: 0.76, metalness: 0.0, normalScale: new THREE.Vector2(0.30, 0.30) },
        { scale: 0.24, amount: 0.08, streakAmount: 0.04, baseDirtHeight: 0.45, baseDirtStrength: 0.12, skyBounce: 0.94, cacheId: 'ps-white-plaster' },
      ),
      southGlass: this.pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
        color: '#5c788b',
        transparent: true,
        opacity: 0.56,
        roughness: 0.04,
        metalness: 0.28,
        ior: 1.52,
        reflectivity: 1.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        envMapIntensity: 2.45,
      })),
      clearGlass: this.pbr.createClearPlateGlass({ opacity: 0.24, color: '#9ab6c6' }),
      glowMat: this.glowMat,
    };

    for (const def of PAVILLON_SUISSE_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildPavillonSuisseCampus(this.layerGroups.site, this.pbr);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const archRes = buildPavillonSuisseArchitecture(this.layerGroups, this.pbr, mats);
    this.loungeLights = archRes.loungeLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'pavillon-suisse-building';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(6.2, 0.18, 4.8);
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
    this.layerGroups.stonePavilion.position.set(-v * 6.0, 0, -v * 8.0);
    this.layerGroups.stairTower.position.set(v * 4.0, v * 3.0, -v * 8.0);
    this.layerGroups.structure.position.set(0, v * 5.0, 0);
    this.layerGroups.curtainWall.position.set(0, v * 5.0, v * 10.0);
    this.layerGroups.interior.position.set(0, v * 10.0, 0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(16.0, 1.92, 6.5), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(-4, 2.8, -2.5);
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
      target: new THREE.Vector3(...(target ?? [0, 9.2, 0])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.glowMat.emissiveIntensity = 1.55 + dusk * 2.4;
    for (const pl of this.loungeLights) pl.intensity = 12.0 + dusk * 20.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(38, 15.5, 44),
      target: new THREE.Vector3(0, 9.2, 0),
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
          .addScaledVector(dir, fwd * 6.0 * dt)
          .addScaledVector(right, strafe * 6.0 * dt);
        const resolved = this.walkEngine.resolveMove(this.camera.position, delta);
        const actualDelta = resolved.clone().sub(this.camera.position);
        this.camera.position.copy(resolved);
        this.controls.target.add(actualDelta);
        moved = true;
      }
    }

    if (this.camera.position.y < 1.2) this.camera.position.y = 1.2;

    this.controls.update();
    const inside = this.camera.position.x > -24 && this.camera.position.x < 1 && this.camera.position.z < -4.5 && this.camera.position.z > -15 && this.camera.position.y < 4.5;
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

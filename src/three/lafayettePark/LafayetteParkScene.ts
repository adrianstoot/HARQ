import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SectionBox, type SectionBoxBounds, type SectionBoxState } from '@/modules/monument/SectionBox';
import { createArchitecturalScanMaterial } from '@/shaders/ScanMaterial';
import { disposeObject } from '@/utils/disposeScene';
import { createHumanScaleFigure } from '@/three/shared/archvizMaterials';
import { ArchvizPhotorealEngine } from '@/three/shared/archvizPhotorealEngine';
import { ArchvizPhotoPbrLibrary } from '@/three/shared/archvizPhotoPbr';
import type { ArchvizSceneController } from '@/components/screens/ArchvizStudioShell';
import { LAFAYETTE_HOTSPOTS, LAFAYETTE_LAYERS } from './lafayetteConstants';
import { buildLafayetteArchitecture, type LafayetteMaterials } from './lafayetteStructure';
import { buildLafayetteCampus } from './lafayetteCampus';
import { LafayetteWalkEngine } from './lafayetteWalk';

export { LAFAYETTE_HOTSPOTS, LAFAYETTE_LAYERS };

/** Authentic Miesian Uniform Neutral-Grey Pleated Drapery Texture */
function createPleatedDrapeMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#cac6be';
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 8) {
    ctx.fillStyle = '#dad6ce';
    ctx.fillRect(x, 0, 4, 128);
    ctx.fillStyle = '#a4a097';
    ctx.fillRect(x + 4, 0, 4, 128);
  }
  const map = pbr.trackTexture(new THREE.CanvasTexture(cv));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return pbr.trackMaterial(new THREE.MeshStandardMaterial({ map, roughness: 0.84, metalness: 0.02 }));
}

/** Authentic Warm Detroit Ochre-Buff Common Brick PBR (Miesian Lafayette Park masonry anchor walls!) */
function createDetroitBuffBrickMat(pbr: ArchvizPhotoPbrLibrary): THREE.MeshStandardMaterial {
  const set = pbr.loadCc0Set('red_brick_03', 4, 2);
  const mat = pbr.createPhotoMaterial(
    set,
    {
      color: '#cfb388',
      roughness: 0.84,
      metalness: 0.02,
      normalScale: new THREE.Vector2(0.75, 0.75),
    },
    {
      scale: 0.28,
      amount: 0.12,
      streakAmount: 0.04,
      baseDirtHeight: 0.45,
      baseDirtStrength: 0.18,
      skyBounce: 0.88,
      cacheId: 'harq-detroit-buff-brick',
    },
  );
  // Shift red_brick_03 diffuse luminance toward authentic warm Detroit yellow-buff limestone brick!
  const prevCompile = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    prevCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#ifdef USE_MAP
        vec4 brkS = texture2D( map, vMapUv );
        float brkL = dot( brkS.rgb, vec3( 0.299, 0.587, 0.114 ) );
        vec3 buffTone = mix( vec3( 0.62, 0.52, 0.39 ), vec3( 0.96, 0.88, 0.72 ), clamp( brkL * 1.45, 0.0, 1.0 ) );
        diffuseColor.rgb *= mix( buffTone, brkS.rgb * 1.25, 0.18 );
      #endif`,
    );
  };
  return mat;
}

/**
 * Museum-Grade ArchViz Pro 3D Architectural Studio:
 * Lafayette Park — Detroit, Michigan (1955–1963)
 * Architects: Ludwig Mies van der Rohe, Ludwig Hilberseimer (Urbanism) & Alfred Caldwell (Landscape)
 *
 * Full Photoreal ArchViz Pro Upgrade:
 *  - ArchvizPhotorealEngine (PantheonOptics 4× MSAA + 36-sample contact AO + StudioSky + 4096² soft shadows + HDRI sky)
 *  - Real Photographic CC0 PBR: Brushed silver-anodized aluminum (The Pavilion), matte-black rolled steel (townhouses &
 *    courtyard pavilions), warm Detroit buff-ochre brick, Roman travertine plinth, white oak floors, 2K `clean_cut_grass`
 *  - Authentic Hilberseimer Traffic-Free Superblock: true recessed -1.25 m sunken parking court cut cleanly into the
 *    ground mesh with parked mid-century Detroit sedans and a concrete pedestrian footbridge
 *  - Real Surveyed Detroit GIS Context (35 neighboring Lafayette Park towers & townhouse clusters over 0.00°-aligned 2K
 *    orthophoto!) + Alfred Caldwell pinnate honey-locust groves + physical Walk Engine!
 */
export class LafayetteParkScene implements ArchvizSceneController {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly sectionBox: SectionBox;

  private engine: ArchvizPhotorealEngine;
  private pbr: ArchvizPhotoPbrLibrary;
  private walkEngine = new LafayetteWalkEngine();
  private root = new THREE.Group();
  private monumentGroup = new THREE.Group();
  private layerGroups: Record<string, THREE.Group> = {};
  private scaleFigure: THREE.Group;
  private groundMesh!: THREE.Mesh;
  private leafInstMesh!: THREE.InstancedMesh;
  private interiorLights: THREE.PointLight[] = [];
  private lobbyGlowMat!: THREE.MeshStandardMaterial;
  private unitGlowMat!: THREE.MeshStandardMaterial;

  private scanMat = createArchitecturalScanMaterial('#c48a5a', 0.65, -2, 72, THREE.FrontSide);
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
      shadowExtent: 84,
      sunIntensity: 3.40,
      envIntensity: 0.64,
      initialSunNorm: 0.37, // Crisp Midwest SE morning sunlight illuminating The Pavilion silver slab & buff-brick rows!
      fogNear: 320,
      fogFar: 880,
      hdriPath: 'assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr',
    });
    this.renderer = this.engine.renderer;
    this.scene = this.engine.scene;

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.20, 1280);
    this.camera.position.set(94, 42, 98);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.062;
    this.controls.target.set(-4, 22, -4);
    this.controls.maxPolarAngle = Math.PI * 0.84;
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 340;
    this.controls.addEventListener('change', () => { this.movingUntil = performance.now() + 180; });
    this.controls.addEventListener('start', () => { this.camGoal = null; });
    this.controls.update();

    this.pbr = new ArchvizPhotoPbrLibrary(this.engine.skyAtlas, () => {
      this.engine.markDirty();
    });

    this.lobbyGlowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#fff6e0',
      emissive: new THREE.Color('#ffe2a2'),
      emissiveIntensity: 2.1,
      roughness: 0.20,
    }));
    this.unitGlowMat = this.pbr.trackMaterial(new THREE.MeshStandardMaterial({
      color: '#ffeac4',
      emissive: new THREE.Color('#ffcb7e'),
      emissiveIntensity: 0.44,
      roughness: 0.38,
    }));

    const mats: LafayetteMaterials = {
      silverAlum: this.pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
        color: '#d2d8de',
        roughness: 0.22,
        metalness: 0.88,
        clearcoat: 0.45,
        clearcoatRoughness: 0.16,
        envMapIntensity: 1.85,
      })),
      darkAlum: this.pbr.createPaintedSteel('#2e333a', { roughness: 0.34, metalness: 0.78, cacheId: 'lp-dark-alum' }),
      blackSteel: this.pbr.createPaintedSteel('#22252b', { roughness: 0.36, metalness: 0.78, cacheId: 'lp-black-steel' }),
      buffBrick: createDetroitBuffBrickMat(this.pbr),
      travertine: this.pbr.createRomanTravertine(8, 3),
      concreteWalk: this.pbr.createVenetianTerrazzo(14, 3),
      asphalt: this.pbr.createAsphalt(12, 16),
      courtLawn: this.pbr.createCleanCutGrass(3, 2),
      pavilionGlass: this.pbr.trackMaterial(new THREE.MeshPhysicalMaterial({
        color: '#5a7386',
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
      clearGlass: this.pbr.createClearPlateGlass({ opacity: 0.24, color: '#9ab6c6' }),
      drapeMat: createPleatedDrapeMat(this.pbr),
      interiorPlaster: this.pbr.trackMaterial(new THREE.MeshStandardMaterial({ color: '#ece6da', roughness: 0.84 })),
      oakFloor: this.pbr.createWhiteOak(4, 2, '#c8a06e'),
      lobbyGlow: this.lobbyGlowMat,
      unitGlow: this.unitGlowMat,
    };

    for (const def of LAFAYETTE_LAYERS) {
      this.layerGroups[def.key] = new THREE.Group();
      this.layerGroups[def.key].name = `layer-${def.key}`;
    }

    const campusRes = buildLafayetteCampus(this.layerGroups.site, this.pbr, mats);
    this.groundMesh = campusRes.groundMesh;
    this.leafInstMesh = campusRes.leafInstMesh;

    const archRes = buildLafayetteArchitecture(this.layerGroups, this.pbr, mats);
    this.interiorLights = archRes.interiorLights;

    const buildingGroup = new THREE.Group();
    buildingGroup.name = 'lafayette-park-ensemble';
    for (const [key, grp] of Object.entries(this.layerGroups)) {
      if (key === 'site') this.root.add(grp);
      else buildingGroup.add(grp);
    }
    this.monumentGroup.add(buildingGroup);
    this.root.add(this.monumentGroup);

    this.scaleFigure = createHumanScaleFigure(2.0, 0.10, 8.0);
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
    this.layerGroups.urbanism.position.set(0, 0, 0);
    this.layerGroups.pavilionStruct.position.set(0, 0, 0);
    this.layerGroups.pavilionSkin.position.set(0, v * 10.0, -v * 14.0);
    this.layerGroups.townhouses.position.set(0, v * 4.0, v * 12.0);
    this.layerGroups.courthouses.position.set(v * 14.0, v * 3.0, 0);
    this.layerGroups.interior.position.set(-v * 10.0, v * 6.0, 0);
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
      const start = this.walkEngine.resolveMove(new THREE.Vector3(2.0, 1.80, 14.0), new THREE.Vector3());
      this.camera.position.copy(start);
      this.controls.target.set(-14, 12, -20);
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
      target: new THREE.Vector3(...(target ?? [-4, 18, -4])),
    };
    this.engine.markDirty();
  }

  setSunAngle(hourNorm: number) {
    this.engine.setSunAngle(hourNorm);
    const dusk = Math.max(0, 1 - Math.sin(Math.max(0.05, Math.min(0.95, hourNorm)) * Math.PI) * 1.15);
    this.lobbyGlowMat.emissiveIntensity = 2.1 + dusk * 2.6;
    this.unitGlowMat.emissiveIntensity = 0.44 + dusk * 1.9;
    for (const pl of this.interiorLights) pl.intensity = 11.5 + dusk * 22.0;
    this.engine.markDirty();
  }

  resetView() {
    this.camGoal = {
      pos: new THREE.Vector3(94, 42, 98),
      target: new THREE.Vector3(-4, 22, -4),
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

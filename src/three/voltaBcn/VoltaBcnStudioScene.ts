import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { U } from './runtime/data.js';
import { compile, ensureRuntimeTextures, single, triangles } from './runtime/kit.js';
import type { VoltaSingleObject } from './voltaRuntime';
import {
  VOLTA_BCN_REGISTRY,
  type VoltaBcnCameraPreset,
  type VoltaBcnMonumentSpec,
  type VoltaBcnWorkId,
} from './registry';

export type VoltaBcnRenderMode = 'material' | 'maqueta';
export type VoltaBcnLayerId = 'monument' | 'plinth' | 'grid' | 'shadows';
export type VoltaBcnLoadState = 'loading' | 'ready' | 'error';

export interface VoltaBcnSceneOptions {
  theme: 'dark' | 'light';
  quality: 'ultra' | 'balanced';
  onLoadStateChange?: (state: VoltaBcnLoadState, detail?: string) => void;
  onStatsReady?: (stats: VoltaBcnSceneStats) => void;
}

export interface VoltaBcnSceneStats {
  triangles: number;
  meshes: number;
  widthM: number;
  depthM: number;
  heightM: number;
}

interface CameraTween {
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  fromFov: number;
  toFov: number;
  startMs: number;
  durationMs: number;
}

const SKY_VERT = /* glsl */ `
varying vec3 vWorldDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldDir = normalize(position);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uNadir;
uniform vec3 uSunDir;
uniform vec3 uSunGlow;
varying vec3 vWorldDir;
void main() {
  vec3 d = normalize(vWorldDir);
  float up = clamp(d.y, 0.0, 1.0);
  float dn = clamp(-d.y, 0.0, 1.0);
  vec3 col = mix(uHorizon, uZenith, pow(up, 0.52));
  col = mix(col, uNadir, pow(dn, 0.65));
  float sd = max(dot(d, normalize(uSunDir)), 0.0);
  col += uSunGlow * (pow(sd, 10.0) * 0.22 + pow(sd, 96.0) * 0.42) * smoothstep(-0.08, 0.14, d.y);
  gl_FragColor = vec4(col, 1.0);
}
`;

/**
 * Clean, self-contained Three.js architectural studio controller for the 10 Barcelona monuments
 * extracted from jcllobet/volta (MIT License) + ICGC LiDAR Territorial (CC BY 4.0).
 */
export class VoltaBcnStudioScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;

  private readonly spec: VoltaBcnMonumentSpec;
  private readonly resizeObs: ResizeObserver;
  private readonly pmremTarget: THREE.WebGLRenderTarget;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly skyMesh: THREE.Mesh;
  private readonly skyMat: THREE.ShaderMaterial;

  private readonly studioRoot = new THREE.Group();
  private readonly plinthGroup = new THREE.Group();
  private readonly gridGroup = new THREE.Group();
  private readonly monumentHolder = new THREE.Group();
  private readonly sectionFrame = new THREE.Group();

  private readonly clayMaterial: THREE.MeshStandardMaterial;
  private readonly clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 100);
  private readonly originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];

  private loadedObject: VoltaSingleObject | null = null;
  private monumentBox = new THREE.Box3(new THREE.Vector3(-10, 0, -10), new THREE.Vector3(10, 20, 10));
  private monumentSize = new THREE.Vector3(20, 20, 20);
  private monumentCenter = new THREE.Vector3(0, 10, 0);
  private monumentRadius = 16;
  private monumentExtent = 20;

  private theme: 'dark' | 'light';
  private sunHour: number;
  private nightOverride = false;
  private renderMode: VoltaBcnRenderMode = 'material';
  private activePreset: VoltaBcnCameraPreset = 'orbit';
  private sectionEnabled = false;
  private sectionLevel = 0.58;
  private sectionAxis: 'y' | 'z' = 'y';
  private shadowsEnabled = true;

  private walking = false;
  private readonly keys = new Set<string>();
  private tween: CameraTween | null = null;
  private clock = new THREE.Clock();
  private raf = 0;
  private disposed = false;

  constructor(
    private readonly container: HTMLElement,
    workId: VoltaBcnWorkId,
    private readonly options: VoltaBcnSceneOptions,
  ) {
    this.spec = VOLTA_BCN_REGISTRY[workId];
    this.theme = options.theme;
    this.sunHour = this.spec.defaultSunHour;

    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || window.innerHeight);
    const ultra = options.quality === 'ultra';

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ultra ? 2 : 1.5));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.localClippingEnabled = true;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(this.theme === 'dark' ? '#14171f' : '#d8dfe8', 0.0009);

    // PMREM studio reflections via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmremTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    pmrem.dispose();
    this.scene.environment = this.pmremTarget.texture;
    this.scene.environmentIntensity = this.theme === 'dark' ? 0.62 : 0.86;

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.15, 2400);
    this.camera.position.set(28, 18, 34);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.minDistance = 1.5;
    this.controls.maxDistance = 600;
    this.controls.target.set(0, 8, 0);
    this.controls.addEventListener('start', () => {
      this.tween = null;
    });

    // Sky dome
    const skyGeo = new THREE.SphereGeometry(1, 36, 22);
    this.ownedGeometries.push(skyGeo);
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uZenith: { value: new THREE.Color('#131926') },
        uHorizon: { value: new THREE.Color('#273142') },
        uNadir: { value: new THREE.Color('#0c0e13') },
        uSunDir: { value: new THREE.Vector3(0.5, 0.7, 0.5) },
        uSunGlow: { value: new THREE.Color('#ffd49e') },
      },
    });
    this.ownedMaterials.push(this.skyMat);
    this.skyMesh = new THREE.Mesh(skyGeo, this.skyMat);
    this.skyMesh.scale.setScalar(900);
    this.skyMesh.frustumCulled = false;
    this.scene.add(this.skyMesh);

    // Lighting rig
    this.hemiLight = new THREE.HemisphereLight(0xf6f8ff, 0x6f675b, 0.75);
    this.sunLight = new THREE.DirectionalLight(0xfff1dc, 2.95);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.setScalar(ultra ? 4096 : 2048);
    this.sunLight.shadow.bias = -0.00035;
    this.sunLight.shadow.normalBias = 0.04;
    this.sunLight.shadow.radius = 2.5;

    this.rimLight = new THREE.DirectionalLight(0x9cbbe0, 0.42);
    this.rimLight.position.set(-40, 26, -35);

    this.scene.add(this.hemiLight, this.sunLight, this.sunLight.target, this.rimLight);

    // Clay / architectural plaster maquette material
    this.clayMaterial = new THREE.MeshStandardMaterial({
      color: 0xe8e2d5,
      roughness: 0.84,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    this.ownedMaterials.push(this.clayMaterial);

    this.studioRoot.add(this.plinthGroup, this.gridGroup, this.monumentHolder, this.sectionFrame);
    this.scene.add(this.studioRoot);

    this.applySunAndAtmosphere();

    this.resizeObs = new ResizeObserver(this.onResize);
    this.resizeObs.observe(container);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.onResize();

    this.loop();
    void this.loadMonument();
  }

  private async loadMonument() {
    this.options.onLoadStateChange?.('loading');
    try {
      ensureRuntimeTextures();
      const mod = await this.spec.loader();
      if (this.disposed) return;

      // For Sagrada Familia, stream all 11 high-detail near pieces via animate() right after instant mid paint
      if (mod.FILM) mod.FILM.on = false;

      const compiled = await compile(mod, 0);
      if (this.disposed) return;

      const obj = single(compiled);
      if (this.disposed) {
        this.disposeBuiltGeometries(obj);
        return;
      }

      // 1. Canonical orientation: undo arbitrary Barcelona city-block offset & apply curated facade yaw
      if (this.spec.resetSiteJoint && obj.J?.site) {
        obj.J.site.position.set(0, 0, 0);
        obj.J.site.rotation.set(0, 0, 0);
      }

      const orientGroup = new THREE.Group();
      orientGroup.rotation.y = this.spec.studioYaw;
      orientGroup.add(obj);
      orientGroup.updateMatrixWorld(true);

      // 2. Measure exact Box3 and normalize so footprint centers on (0, z=0) and ground datum rests flush on y = 0
      const rawBox = new THREE.Box3().setFromObject(orientGroup);
      const rawCenter = rawBox.getCenter(new THREE.Vector3());
      const datumY = this.spec.groundY;

      orientGroup.position.set(-rawCenter.x, -datumY, -rawCenter.z);
      this.monumentHolder.add(orientGroup);
      this.monumentHolder.updateMatrixWorld(true);

      // Measure normalized above-ground Box3 for crisp camera & plinth fitting
      const fullBox = new THREE.Box3().setFromObject(this.monumentHolder);
      const clampedMinY = Math.max(0, fullBox.min.y);
      const visibleBox = new THREE.Box3(
        new THREE.Vector3(fullBox.min.x, clampedMinY, fullBox.min.z),
        fullBox.max.clone(),
      );
      this.monumentBox.copy(visibleBox);
      this.monumentBox.getSize(this.monumentSize);
      this.monumentBox.getCenter(this.monumentCenter);
      this.monumentExtent = Math.max(this.monumentSize.x, this.monumentSize.y, this.monumentSize.z, 6);
      this.monumentRadius = this.monumentSize.length() * 0.5;
      this.loadedObject = obj;

      // Record original materials & configure shadows
      this.monumentHolder.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        this.originalMaterials.set(mesh, mesh.material);
        mesh.castShadow = this.shadowsEnabled && !(mesh.material as THREE.Material)?.userData?.noShadow;
        mesh.receiveShadow = true;
      });

      // 3. Build architectural plinth & metric grid fitted to exact Box3 (deep enough to conceal hill skirts)
      const skirtDepth = Math.max(0, -fullBox.min.y);
      this.buildArchitecturalPlinth(skirtDepth);
      this.buildMetricGrid();
      this.buildSectionIndicator();

      // 4. Configure camera clipping planes, controls distances, fog & shadow frustum
      const ext = this.monumentExtent;
      this.camera.near = Math.max(0.08, ext / 900);
      this.camera.far = Math.max(900, ext * 16);
      this.camera.updateProjectionMatrix();
      this.skyMesh.scale.setScalar(this.camera.far * 0.58);

      this.controls.minDistance = Math.max(1.2, ext * 0.12);
      this.controls.maxDistance = Math.max(60, ext * 4.2);

      const shadowRad = Math.max(12, this.monumentRadius * 1.18);
      Object.assign(this.sunLight.shadow.camera, {
        left: -shadowRad,
        right: shadowRad,
        top: shadowRad,
        bottom: -shadowRad,
        near: Math.max(0.5, ext * 0.05),
        far: Math.max(180, ext * 6.5),
      });
      this.sunLight.shadow.normalBias = Math.max(0.015, ext * 0.00045);
      this.sunLight.shadow.camera.updateProjectionMatrix();
      this.sunLight.target.position.copy(this.monumentCenter);

      // Apply current renderMode, section, and sun framing
      this.applySunAndAtmosphere();
      if (this.renderMode === 'maqueta') this.setRenderMode('maqueta');
      if (this.sectionEnabled) this.applySectionState();

      this.setCameraPreset('orbit', false);

      this.options.onStatsReady?.({
        triangles: Math.round(triangles(compiled)),
        meshes: obj.meshes.length,
        widthM: Number(this.monumentSize.x.toFixed(1)),
        depthM: Number(this.monumentSize.z.toFixed(1)),
        heightM: Number(this.monumentSize.y.toFixed(1)),
      });
      this.options.onLoadStateChange?.('ready');
    } catch (err) {
      if (this.disposed) return;
      const msg = err instanceof Error ? err.message : String(err);
      this.options.onLoadStateChange?.('error', msg);
    }
  }

  private buildArchitecturalPlinth(skirtDepth: number) {
    this.clearGroup(this.plinthGroup);

    const w = this.monumentSize.x;
    const d = this.monumentSize.z;
    const ext = this.monumentExtent;
    const margin = Math.max(4.5, Math.min(24, ext * 0.2));
    const pw = w + margin * 2;
    const pd = d + margin * 2;
    const deckH = Math.max(0.9, Math.max(ext * 0.032, skirtDepth + 0.55));

    const deckMat = new THREE.MeshStandardMaterial({
      color: this.theme === 'dark' ? 0x262930 : 0xd9d3c7,
      roughness: 0.88,
      metalness: 0.04,
      name: 'volta-plinth-deck',
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: this.theme === 'dark' ? 0x3b3832 : 0xb5aa98,
      roughness: 0.72,
      metalness: 0.14,
      name: 'volta-plinth-trim',
    });
    const apronMat = new THREE.MeshStandardMaterial({
      color: this.theme === 'dark' ? 0x12151c : 0xc7ccd3,
      roughness: 0.96,
      metalness: 0.0,
      name: 'volta-horizon-apron',
    });
    this.ownedMaterials.push(deckMat, trimMat, apronMat);

    // Primary stone plinth block sitting flush below y = -0.015 so zero z-fighting with ground-level paving
    const deckGeo = new THREE.BoxGeometry(pw, deckH, pd);
    this.ownedGeometries.push(deckGeo);
    const deck = new THREE.Mesh(deckGeo, deckMat);
    deck.position.set(0, -deckH * 0.5 - 0.015, 0);
    deck.receiveShadow = true;
    deck.castShadow = true;

    // Lower stepped architectural terrace plinth base
    const stepW = pw + Math.max(2.4, margin * 0.45);
    const stepD = pd + Math.max(2.4, margin * 0.45);
    const stepH = Math.max(0.35, deckH * 0.34);
    const stepGeo = new THREE.BoxGeometry(stepW, stepH, stepD);
    this.ownedGeometries.push(stepGeo);
    const step = new THREE.Mesh(stepGeo, trimMat);
    step.position.set(0, -deckH - stepH * 0.5 - 0.015, 0);
    step.receiveShadow = true;

    // Subtle hairline brass reveal along upper plinth edge
    const edgeGeo = new THREE.EdgesGeometry(deckGeo);
    this.ownedGeometries.push(edgeGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: this.theme === 'dark' ? 0x8b7355 : 0x8f8575,
      transparent: true,
      opacity: 0.45,
      name: 'volta-plinth-edge',
    });
    this.ownedMaterials.push(edgeMat);
    const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
    edgeLines.position.copy(deck.position);

    // Wide seamless museum studio horizon apron below the stepped plinth
    const apronRadius = Math.max(180, ext * 6.5);
    const apronGeo = new THREE.CircleGeometry(apronRadius, 72);
    apronGeo.rotateX(-Math.PI / 2);
    this.ownedGeometries.push(apronGeo);
    const apron = new THREE.Mesh(apronGeo, apronMat);
    apron.position.y = -deckH - stepH - 0.025;
    apron.receiveShadow = true;

    this.plinthGroup.add(deck, step, edgeLines, apron);
  }

  private buildMetricGrid() {
    this.clearGroup(this.gridGroup);

    const span = Math.ceil(Math.max(this.monumentSize.x, this.monumentSize.z) / 10) * 10 + 20;
    const step = span > 140 ? 10 : span > 60 ? 5 : 2;
    const divisions = Math.max(4, Math.round(span / step));
    const grid = new THREE.GridHelper(
      divisions * step,
      divisions,
      this.theme === 'dark' ? 0x8f6b47 : 0x8d8272,
      this.theme === 'dark' ? 0x343944 : 0xbdb7ac,
    );
    grid.position.y = 0.012;
    const mats = Array.isArray(grid.material) ? grid.material : [grid.material];
    for (const m of mats) {
      m.transparent = true;
      m.opacity = this.theme === 'dark' ? 0.28 : 0.34;
      this.ownedMaterials.push(m);
    }
    this.ownedGeometries.push(grid.geometry);
    this.gridGroup.add(grid);
    this.gridGroup.visible = false; // Clean museum floor on entry; user can toggle metric grid in Layers
  }

  private buildSectionIndicator() {
    this.clearGroup(this.sectionFrame);
    const w = this.monumentSize.x + 2.5;
    const d = this.monumentSize.z + 2.5;
    const h = this.monumentSize.y + 1.5;

    const ringGeoH = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.04, d));
    const ringGeoV = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, 0.04));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xc48a5a,
      transparent: true,
      opacity: 0.72,
    });
    this.ownedGeometries.push(ringGeoH, ringGeoV);
    this.ownedMaterials.push(lineMat);

    const frameH = new THREE.LineSegments(ringGeoH, lineMat);
    frameH.name = 'sec-h';
    const frameV = new THREE.LineSegments(ringGeoV, lineMat);
    frameV.name = 'sec-v';
    frameV.position.y = h * 0.5;

    this.sectionFrame.add(frameH, frameV);
    this.sectionFrame.visible = false;
  }

  private clearGroup(g: THREE.Group) {
    while (g.children.length > 0) g.remove(g.children[0]);
  }

  setTheme(theme: 'dark' | 'light') {
    if (this.theme === theme) return;
    this.theme = theme;
    this.scene.environmentIntensity = theme === 'dark' ? 0.62 : 0.86;
    if (this.loadedObject) {
      const fullBox = new THREE.Box3().setFromObject(this.monumentHolder);
      this.buildArchitecturalPlinth(Math.max(0, -fullBox.min.y));
      const wasGridVis = this.gridGroup.visible;
      this.buildMetricGrid();
      this.gridGroup.visible = wasGridVis;
    }
    this.applySunAndAtmosphere();
  }

  setSunHour(hour: number) {
    this.sunHour = THREE.MathUtils.clamp(hour, 6.2, 19.8);
    this.applySunAndAtmosphere();
  }

  setNightLights(on: boolean) {
    this.nightOverride = on;
    this.applySunAndAtmosphere();
  }

  private applySunAndAtmosphere() {
    // Solar arc calibrated for Barcelona (~41.4°N) with rich sculptural relief across +Z facade
    const norm = THREE.MathUtils.clamp((this.sunHour - 6.5) / 13.0, 0, 1); // 0 = dawn, 0.5 = noon, 1 = dusk
    const elev = Math.sin(norm * Math.PI) * 1.08 + 0.14; // ~8° to ~70° elevation
    const azim = THREE.MathUtils.lerp(-1.35, 1.35, norm); // East (+X/-Z) -> South (+Z) -> West (-X)

    const sunDir = new THREE.Vector3(
      Math.sin(azim) * Math.cos(elev),
      Math.sin(elev),
      Math.cos(azim) * Math.cos(elev),
    ).normalize();

    const sunDist = Math.max(45, this.monumentExtent * 2.15);
    this.sunLight.position.copy(sunDir).multiplyScalar(sunDist).add(this.monumentCenter);
    this.sunLight.target.position.copy(this.monumentCenter);

    const dayFactor = Math.sin(norm * Math.PI);
    const duskFactor = 1 - THREE.MathUtils.smoothstep(dayFactor, 0.08, 0.42);
    const nightLevel = this.nightOverride ? 0.92 : duskFactor * 0.82;
    U.uNight.value = nightLevel;

    // Warm golden dawn/dusk transitioning to crisp Mediterranean sunlight
    const warmSun = new THREE.Color(0xffb46b);
    const noonSun = new THREE.Color(0xfff5e6);
    this.sunLight.color.copy(warmSun).lerp(noonSun, THREE.MathUtils.smoothstep(dayFactor, 0.12, 0.72));
    this.sunLight.intensity = this.nightOverride ? 0.68 : 1.55 + 1.85 * dayFactor;

    if (this.theme === 'dark') {
      const zCol = new THREE.Color('#0c111c').lerp(new THREE.Color('#192438'), dayFactor * (this.nightOverride ? 0.25 : 0.9));
      const hCol = new THREE.Color('#1c202c').lerp(new THREE.Color('#343d4c'), dayFactor * (this.nightOverride ? 0.3 : 0.85));
      if (duskFactor > 0.15 && !this.nightOverride) {
        hCol.lerp(new THREE.Color('#4d342b'), duskFactor * 0.55);
      }
      this.skyMat.uniforms.uZenith.value.copy(zCol);
      this.skyMat.uniforms.uHorizon.value.copy(hCol);
      this.skyMat.uniforms.uNadir.value.set('#0a0c11');
      this.skyMat.uniforms.uSunGlow.value.set(duskFactor > 0.25 ? '#ff9d5c' : '#ffe0b3');
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.copy(hCol);
        this.scene.fog.density = Math.min(0.0014, 0.045 / Math.max(25, this.monumentExtent));
      }
      this.hemiLight.color.set(this.nightOverride ? 0x6f85b0 : 0xdce6f7);
      this.hemiLight.groundColor.set(0x3a352e);
      this.hemiLight.intensity = this.nightOverride ? 0.42 : 0.62 + 0.28 * dayFactor;
    } else {
      const zCol = new THREE.Color('#5a7ba6').lerp(new THREE.Color('#6f96c4'), dayFactor);
      const hCol = new THREE.Color('#e6d9c7').lerp(new THREE.Color('#e8edf2'), THREE.MathUtils.smoothstep(dayFactor, 0.15, 0.7));
      if (this.nightOverride) {
        zCol.set('#182438');
        hCol.set('#2c3547');
      }
      this.skyMat.uniforms.uZenith.value.copy(zCol);
      this.skyMat.uniforms.uHorizon.value.copy(hCol);
      this.skyMat.uniforms.uNadir.value.copy(hCol).multiplyScalar(0.86);
      this.skyMat.uniforms.uSunGlow.value.set(duskFactor > 0.25 ? '#ffbe82' : '#fff0d6');
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.copy(hCol);
        this.scene.fog.density = Math.min(0.0011, 0.036 / Math.max(25, this.monumentExtent));
      }
      this.hemiLight.color.set(this.nightOverride ? 0x8ea6d0 : 0xffffff);
      this.hemiLight.groundColor.set(0x9a8f7e);
      this.hemiLight.intensity = this.nightOverride ? 0.48 : 0.78 + 0.26 * dayFactor;
    }
    this.skyMat.uniforms.uSunDir.value.copy(sunDir);
  }

  setRenderMode(mode: VoltaBcnRenderMode) {
    this.renderMode = mode;
    this.monumentHolder.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (mode === 'maqueta') {
        if (!this.originalMaterials.has(mesh)) {
          this.originalMaterials.set(mesh, mesh.material);
        }
        mesh.material = this.clayMaterial;
      } else {
        const orig = this.originalMaterials.get(mesh);
        if (orig) mesh.material = orig;
      }
    });
    this.applySectionState();
  }

  setSection(enabled: boolean, level = this.sectionLevel, axis: 'y' | 'z' = this.sectionAxis) {
    this.sectionEnabled = enabled;
    this.sectionLevel = THREE.MathUtils.clamp(level, 0.04, 1.0);
    this.sectionAxis = axis;
    this.applySectionState();
  }

  private applySectionState() {
    const min = this.monumentBox.min;
    const max = this.monumentBox.max;

    if (this.sectionAxis === 'y') {
      const cutY = THREE.MathUtils.lerp(min.y + 0.5, max.y + 0.25, this.sectionLevel);
      this.clipPlane.set(new THREE.Vector3(0, -1, 0), cutY);
      this.sectionFrame.visible = this.sectionEnabled;
      const h = this.sectionFrame.getObjectByName('sec-h');
      const v = this.sectionFrame.getObjectByName('sec-v');
      if (h) {
        h.visible = true;
        h.position.y = cutY;
      }
      if (v) v.visible = false;
    } else {
      const cutZ = THREE.MathUtils.lerp(min.z + 0.3, max.z - 0.3, this.sectionLevel);
      this.clipPlane.set(new THREE.Vector3(0, 0, -1), cutZ);
      this.sectionFrame.visible = this.sectionEnabled;
      const h = this.sectionFrame.getObjectByName('sec-h');
      const v = this.sectionFrame.getObjectByName('sec-v');
      if (h) h.visible = false;
      if (v) {
        v.visible = true;
        v.position.z = cutZ;
      }
    }

    const planes = this.sectionEnabled ? [this.clipPlane] : [];
    const seen = new Set<THREE.Material>();
    const applyMat = (m: THREE.Material) => {
      if (seen.has(m)) return;
      seen.add(m);
      m.clippingPlanes = planes;
      m.clipShadows = this.sectionEnabled;
      m.needsUpdate = true;
    };

    applyMat(this.clayMaterial);
    for (const matOrArr of this.originalMaterials.values()) {
      if (Array.isArray(matOrArr)) matOrArr.forEach(applyMat);
      else applyMat(matOrArr);
    }
    this.monumentHolder.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (Array.isArray(mesh.material)) mesh.material.forEach(applyMat);
      else if (mesh.material) applyMat(mesh.material);
    });
  }

  setLayerVisible(id: VoltaBcnLayerId, visible: boolean) {
    if (id === 'monument') this.monumentHolder.visible = visible;
    else if (id === 'plinth') this.plinthGroup.visible = visible;
    else if (id === 'grid') this.gridGroup.visible = visible;
    else if (id === 'shadows') {
      this.shadowsEnabled = visible;
      this.sunLight.castShadow = visible;
      this.monumentHolder.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        const orig = this.originalMaterials.get(mesh);
        const noShadow = !Array.isArray(orig) && Boolean(orig?.userData?.noShadow);
        mesh.castShadow = visible && !noShadow;
      });
    }
  }

  setWalking(on: boolean) {
    this.walking = on;
    this.tween = null;
    if (on) {
      const standZ = this.monumentBox.max.z + Math.max(8, this.monumentExtent * 0.36);
      const lookY = Math.min(this.monumentSize.y * 0.38, 12);
      this.camera.fov = 52;
      this.camera.updateProjectionMatrix();
      this.camera.position.set(0, 1.75, standZ);
      this.controls.target.set(0, lookY, this.monumentBox.max.z * 0.35);
      this.controls.update();
    } else {
      this.setCameraPreset('orbit', true);
    }
  }

  setCameraPreset(preset: VoltaBcnCameraPreset, animate = true) {
    this.activePreset = preset;
    this.walking = false;

    const c = this.monumentCenter;
    const s = this.monumentSize;
    const r = Math.max(6, this.monumentRadius);
    const aspect = Math.max(0.5, this.camera.aspect || 1.6);

    const fitDist = (radius: number, fovDeg: number, pad = 1.24) => {
      const vHalf = THREE.MathUtils.degToRad(fovDeg * 0.5);
      const hHalf = Math.atan(Math.tan(vHalf) * aspect);
      const minHalf = Math.min(vHalf, hHalf);
      return (radius / Math.sin(minHalf)) * pad;
    };

    let pos: THREE.Vector3;
    let target: THREE.Vector3;
    let fov = 38;

    if (preset === 'facade') {
      fov = 34;
      const faceRad = Math.hypot(s.x * 0.5, s.y * 0.5);
      const d = fitDist(faceRad, fov, 1.22) + s.z * 0.45;
      pos = new THREE.Vector3(0, c.y * 0.94, c.z + d);
      target = new THREE.Vector3(0, c.y * 0.96, c.z);
    } else if (preset === 'aerial') {
      fov = 38;
      const d = fitDist(r, fov, 1.18);
      const az = THREE.MathUtils.degToRad(40);
      const el = THREE.MathUtils.degToRad(50);
      pos = new THREE.Vector3(
        c.x + Math.sin(az) * Math.cos(el) * d,
        c.y + Math.sin(el) * d,
        c.z + Math.cos(az) * Math.cos(el) * d,
      );
      target = c.clone();
    } else if (preset === 'detail') {
      fov = 35;
      const [nx, ny, nz] = this.spec.detailFocus;
      target = new THREE.Vector3(
        c.x + nx * s.x,
        this.monumentBox.min.y + ny * s.y,
        c.z + nz * s.z,
      );
      const d = Math.max(8, this.monumentExtent * this.spec.detailDistanceFactor);
      pos = target.clone().add(new THREE.Vector3(d * 0.46, d * 0.24, d * 0.86));
    } else if (preset === 'plan2d') {
      fov = 26;
      const planRad = Math.hypot(s.x * 0.5, s.z * 0.5);
      const d = fitDist(planRad, fov, 1.22) + s.y * 0.55;
      pos = new THREE.Vector3(c.x, c.y + d, c.z + 0.01);
      target = c.clone();
    } else if (preset === 'section') {
      fov = 32;
      const faceRad = Math.hypot(s.x * 0.5, s.y * 0.5);
      const d = fitDist(faceRad, fov, 1.25) + s.z * 0.42;
      pos = new THREE.Vector3(c.x, c.y, c.z + d);
      target = c.clone();
      this.setSection(true, 0.52, 'z');
    } else {
      // 'orbit' hero 3/4 architectural perspective
      fov = 38;
      const d = fitDist(r, fov, 1.18);
      const az = THREE.MathUtils.degToRad(34);
      const el = THREE.MathUtils.degToRad(22);
      pos = new THREE.Vector3(
        c.x + Math.sin(az) * Math.cos(el) * d,
        Math.max(c.y * 0.72, c.y + Math.sin(el) * d),
        c.z + Math.cos(az) * Math.cos(el) * d,
      );
      target = new THREE.Vector3(c.x, c.y * 0.92, c.z);
    }

    if (preset !== 'section' && this.sectionAxis === 'z') {
      this.sectionAxis = 'y';
      if (this.sectionEnabled) this.applySectionState();
    }

    if (animate) {
      this.tween = {
        fromPos: this.camera.position.clone(),
        toPos: pos,
        fromTarget: this.controls.target.clone(),
        toTarget: target,
        fromFov: this.camera.fov,
        toFov: fov,
        startMs: performance.now(),
        durationMs: 680,
      };
    } else {
      this.tween = null;
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
      this.camera.position.copy(pos);
      this.controls.target.copy(target);
      this.controls.update();
    }
  }

  getExportRoot(): THREE.Object3D | null {
    return this.loadedObject ? this.monumentHolder : null;
  }

  private onKeyDown = (e: KeyboardEvent) => {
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
    this.renderer.setSize(w, h);
  };

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;
    U.uTime.value = elapsed;

    // Smooth camera preset tween
    if (this.tween) {
      const t = THREE.MathUtils.clamp((performance.now() - this.tween.startMs) / this.tween.durationMs, 0, 1);
      const ease = t * t * (3 - 2 * t);
      this.camera.position.lerpVectors(this.tween.fromPos, this.tween.toPos, ease);
      this.controls.target.lerpVectors(this.tween.fromTarget, this.tween.toTarget, ease);
      const nextFov = THREE.MathUtils.lerp(this.tween.fromFov, this.tween.toFov, ease);
      if (Math.abs(nextFov - this.camera.fov) > 0.01) {
        this.camera.fov = nextFov;
        this.camera.updateProjectionMatrix();
      }
      if (t >= 1) this.tween = null;
    }

    // Optional WASD walk mode around the plinth
    if (this.walking) {
      let fwd = 0;
      let strafe = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
      if (fwd !== 0 || strafe !== 0) {
        const speed = Math.max(5.5, this.monumentExtent * 0.14) * dt;
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        dir.y = 0;
        dir.normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        const delta = new THREE.Vector3().addScaledVector(dir, fwd * speed).addScaledVector(right, strafe * speed);
        this.camera.position.add(delta);
        this.controls.target.add(delta);
        this.camera.position.y = 1.75;
      }
    }

    // Tick monument animations / Sagrada Familia progressive high-detail LiDAR piece loader
    if (this.loadedObject) {
      this.loadedObject.tick(elapsed, {});
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  private disposeBuiltGeometries(root: THREE.Object3D) {
    const seen = new Set<THREE.BufferGeometry>();
    root.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry && !seen.has(mesh.geometry)) {
        seen.add(mesh.geometry);
        mesh.geometry.dispose();
      }
    });
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObs.disconnect();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);

    // Restore original shared Volta materials and clear section clipping state without disposing shared caches
    for (const [mesh, orig] of this.originalMaterials.entries()) {
      mesh.material = orig;
      const list = Array.isArray(orig) ? orig : [orig];
      for (const m of list) {
        m.clippingPlanes = [];
        m.clipShadows = false;
        m.needsUpdate = true;
      }
    }
    this.originalMaterials.clear();

    if (this.loadedObject) {
      this.disposeBuiltGeometries(this.loadedObject);
      this.loadedObject = null;
    }

    for (const g of this.ownedGeometries) g.dispose();
    this.ownedGeometries.length = 0;

    for (const m of this.ownedMaterials) m.dispose();
    this.ownedMaterials.length = 0;

    this.pmremTarget.dispose();
    this.controls.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { createCorbusierPbrKit, type CorbusierPbrKit } from './corbusierPbrKit';
import {
  buildLeCabanon,
  CABANON_ELEMENT_META,
  type CabanonBuildResult,
  type CabanonLayerKey,
  type CorbusierElementMeta,
} from './cabanonBuilder';
import { VisitControls } from '../VisitControls';

export type CabanonCameraPreset =
  | 'hero'
  | 'southSea'
  | 'northEntry'
  | 'interiorBeds'
  | 'interiorTable'
  | 'corridorBasin'
  | 'eastSide'
  | 'planModulor'
  | 'axonCut'
  | 'cliffView';

export interface CorbusierSectionBox {
  enabled: boolean;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface CorbusierOperableState {
  id: string;
  label: string;
  open: boolean;
}

const CAMERA_PRESETS: Record<CabanonCameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  hero:          { pos: [-7.9, 2.7, -5.0],   target: [0.1, 1.25, 0.35] },
  southSea:      { pos: [0.0, 2.0, 7.6],     target: [0.0, 1.3, 0.0] },
  northEntry:    { pos: [-6.8, 2.15, -3.6],  target: [-1.2, 1.25, -0.6] },
  interiorBeds:  { pos: [-1.35, 1.52, 1.15], target: [0.95, 1.05, -0.35] },
  interiorTable: { pos: [1.35, 1.52, -0.85], target: [-1.25, 1.12, 0.85] },
  corridorBasin: { pos: [-2.22, 1.52, -1.35],target: [-1.55, 1.12, 0.05] },
  eastSide:      { pos: [7.2, 2.55, 4.1],    target: [0.0, 1.25, 0.0] },
  planModulor:   { pos: [-0.35, 10.6, 0.22], target: [-0.35, 0.9, 0.0] },
  axonCut:       { pos: [-6.0, 5.2, 5.6],    target: [-0.2, 1.1, 0.0] },
  cliffView:     { pos: [4.6, 4.4, -8.8],    target: [-0.2, 0.6, 2.4] },
};

export interface CorbusierStudioCallbacks {
  theme: 'dark' | 'light';
  onPickElement?: (info: CorbusierElementMeta | null) => void;
  onOperablesChange?: (items: CorbusierOperableState[]) => void;
  onWalkChange?: (walking: boolean) => void;
  onReady?: () => void;
}

/** ArchViz Pro WebGL Studio Engine for Le Corbusier works (starting with Le Cabanon). */
export class CorbusierStudioScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private visit: VisitControls;
  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private kit: CorbusierPbrKit;
  private build: CabanonBuildResult;
  private clipPlanes: THREE.Plane[];
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private raf = 0;
  private disposed = false;
  private clock = new THREE.Clock();
  private sunHour = 15.2;
  private camGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  private operableTargets = new Map<string, number>();
  private operableCurrent = new Map<string, number>();
  private pointerDown = new THREE.Vector2();
  private resizeObs: ResizeObserver;
  private skyDome: THREE.Mesh;

  constructor(private mount: HTMLElement, private cb: CorbusierStudioCallbacks) {
    const w = mount.clientWidth || window.innerWidth;
    const h = mount.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.localClippingEnabled = true;
    mount.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.08, 420);
    this.camera.position.set(...CAMERA_PRESETS.hero.pos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxDistance = 42;
    this.controls.minDistance = 0.45;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.target.set(...CAMERA_PRESETS.hero.target);
    this.controls.update();

    // Soft Mediterranean sky dome (fallback before HDRI loads)
    const skyGeo = new THREE.SphereGeometry(220, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(0x285684) },
        uMid: { value: new THREE.Color(0x88b4d8) },
        uHor: { value: new THREE.Color(0xefe6d5) },
      },
      vertexShader: `
        varying vec3 vPos;
        void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: `
        uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; varying vec3 vPos;
        void main() {
          float h = normalize(vPos).y;
          vec3 c = mix(uHor, uMid, smoothstep(-0.08, 0.25, h));
          c = mix(c, uTop, smoothstep(0.22, 0.85, h));
          gl_FragColor = vec4(c, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);
    this.scene.fog = new THREE.FogExp2(0xc8d8e4, 0.0068);

    // 6-axis CAD Section Box clipping planes
    this.clipPlanes = [
      new THREE.Plane(new THREE.Vector3(1, 0, 0), 100),
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), 100),
      new THREE.Plane(new THREE.Vector3(0, 1, 0), 100),
      new THREE.Plane(new THREE.Vector3(0, -1, 0), 100),
      new THREE.Plane(new THREE.Vector3(0, 0, 1), 100),
      new THREE.Plane(new THREE.Vector3(0, 0, -1), 100),
    ];

    // Lighting
    this.hemi = new THREE.HemisphereLight(0xd9ecff, 0x8d7b60, 0.72);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff1d6, 2.75);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 65;
    this.sun.shadow.camera.left = -16;
    this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 14;
    this.sun.shadow.camera.bottom = -14;
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.025;
    this.scene.add(this.sun);

    // PBR Kit & CAD Model
    this.kit = createCorbusierPbrKit();
    this.build = buildLeCabanon(this.kit);
    this.scene.add(this.build.root);

    for (const op of this.build.operables) {
      const init = op.open ? 1 : 0;
      this.operableTargets.set(op.id, init);
      this.operableCurrent.set(op.id, init);
      op.apply(init);
    }
    this.cb.onOperablesChange?.(
      this.build.operables.map((o) => ({ id: o.id, label: o.label, open: o.open })),
    );

    // Note: self-contained Côte d'Azur terrain & Mediterranean sea replaces external ArcGIS fetch
    // so there are zero blocked/white fallback requests offline or in sandboxed viewers.

    // Real PolyHaven HDRI environment
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmrem.compileEquirectangularShader();
    new RGBELoader().load(
      `${import.meta.env.BASE_URL}assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr`,
      (hdr) => {
        if (this.disposed) {
          hdr.dispose();
          return;
        }
        const env = this.pmrem.fromEquirectangular(hdr);
        this.envRT = env;
        this.scene.environment = env.texture;
        this.scene.environmentIntensity = 0.78;
        hdr.dispose();
      },
      undefined,
      () => undefined,
    );

    // First-person walkthrough controller
    this.visit = new VisitControls(this.renderer, this.camera, this.controls, 1.75, () => undefined);
    this.visit.configureTerrain({
      sampler: (x, z) => (Math.abs(x) < 2.7 && Math.abs(z) < 2.0 ? 0.22 : 0.0),
      eyeHeight: 1.56,
      walkSpeed: 2.8,
      sprintSpeed: 5.8,
      followTerrain: true,
      onWalkToggle: (w) => this.cb.onWalkChange?.(w),
    });

    this.setSunHour(this.sunHour);
    this.setTheme(cb.theme);

    // Interaction listeners
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.handlePointerDown);
    el.addEventListener('pointerup', this.handlePointerUp);
    this.controls.addEventListener('start', () => { this.camGoal = null; });

    this.resizeObs = new ResizeObserver(() => this.handleResize());
    this.resizeObs.observe(mount);

    void this.kit.ready.then(() => {
      if (!this.disposed) this.cb.onReady?.();
    });

    this.animate();
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDown.set(e.clientX, e.clientY);
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (this.visit.isWalking()) return;
    if (Math.hypot(e.clientX - this.pointerDown.x, e.clientY - this.pointerDown.y) > 5) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const hits = ray.intersectObject(this.build.root, true);
    for (const h of hits) {
      if (!h.object.visible) continue;
      const metaId = h.object.userData?.corbusierId as string | undefined;
      if (metaId && CABANON_ELEMENT_META[metaId]) {
        this.cb.onPickElement?.(CABANON_ELEMENT_META[metaId]);
        return;
      }
    }
  };

  private handleResize() {
    if (this.disposed) return;
    const w = this.mount.clientWidth || 1;
    const h = this.mount.clientHeight || 1;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  setTheme(theme: 'dark' | 'light') {
    this.renderer.toneMappingExposure = theme === 'dark' ? 1.04 : 1.08;
  }

  setSunHour(hour: number) {
    this.sunHour = THREE.MathUtils.clamp(hour, 6, 21);
    const p = (this.sunHour - 6) / 15; // 0 = sunrise, 0.5 = solar noon, 1 = sunset
    const elev = Math.max(0.06, Math.sin(p * Math.PI) * 1.15);
    const azim = THREE.MathUtils.lerp(-Math.PI * 0.62, Math.PI * 0.68, p);
    const dist = 26;
    this.sun.position.set(Math.sin(azim) * Math.cos(elev) * dist, Math.sin(elev) * dist, Math.cos(azim) * Math.cos(elev) * dist);

    // Golden-hour Mediterranean color shift
    const low = 1 - Math.min(1, elev / 0.42);
    const sunCol = new THREE.Color(0xfff4e0).lerp(new THREE.Color(0xff9c58), low * 0.85);
    this.sun.color.copy(sunCol);
    this.sun.intensity = THREE.MathUtils.lerp(2.9, 1.05, low * 0.72);
    this.hemi.intensity = THREE.MathUtils.lerp(0.76, 0.24, low * 0.8);

    const su = (this.skyDome.material as THREE.ShaderMaterial).uniforms;
    su.uTop.value.set(0x285684).lerp(new THREE.Color(0x101c34), low * 0.85);
    su.uMid.value.set(0x88b4d8).lerp(new THREE.Color(0x4c5878), low * 0.72);
    su.uHor.value.set(0xefe6d5).lerp(new THREE.Color(0xe69f6c), low * 0.75);
    (this.scene.fog as THREE.FogExp2).color.copy(su.uHor.value);

    // Interior enamel lamps warm up naturally at dusk
    const lampBoost = low > 0.35 ? THREE.MathUtils.lerp(1.4, 6.2, (low - 0.35) / 0.65) : 1.3;
    for (const l of this.build.interiorLights) l.intensity = lampBoost;
  }

  setLayerVisible(key: CabanonLayerKey, visible: boolean) {
    this.build.layers[key].visible = visible;
  }

  toggleOperable(id: string) {
    const op = this.build.operables.find((o) => o.id === id);
    if (!op) return;
    op.open = !op.open;
    this.operableTargets.set(id, op.open ? 1 : 0);
    this.cb.onOperablesChange?.(
      this.build.operables.map((o) => ({ id: o.id, label: o.label, open: o.open })),
    );
  }

  setSectionBox(box: CorbusierSectionBox) {
    if (!box.enabled) {
      this.renderer.clippingPlanes = [];
      return;
    }
    this.clipPlanes[0].constant = -box.minX;
    this.clipPlanes[1].constant = box.maxX;
    this.clipPlanes[2].constant = -box.minY;
    this.clipPlanes[3].constant = box.maxY;
    this.clipPlanes[4].constant = -box.minZ;
    this.clipPlanes[5].constant = box.maxZ;
    this.renderer.clippingPlanes = this.clipPlanes;
  }

  setCameraPreset(preset: CabanonCameraPreset) {
    const def = CAMERA_PRESETS[preset];
    this.visit.setWalking(false);
    this.cb.onWalkChange?.(false);
    this.camGoal = {
      pos: new THREE.Vector3(...def.pos),
      target: new THREE.Vector3(...def.target),
    };
  }

  setWalking(walk: boolean) {
    if (walk) {
      this.camGoal = null;
      this.camera.position.set(-3.35, 1.56, -1.25);
      this.camera.lookAt(0.2, 1.35, 0.25);
    }
    this.visit.setWalking(walk);
    this.cb.onWalkChange?.(walk);
  }

  private animate = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.animate);
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    // Smooth operable doors / shutters / fold-down table
    for (const op of this.build.operables) {
      const target = this.operableTargets.get(op.id) ?? 0;
      const cur = this.operableCurrent.get(op.id) ?? 0;
      if (Math.abs(target - cur) > 0.002) {
        const next = THREE.MathUtils.lerp(cur, target, Math.min(1, dt * 5.2));
        this.operableCurrent.set(op.id, next);
        op.apply(next);
      }
    }

    // Smooth camera preset transition
    if (this.camGoal) {
      const k = Math.min(1, dt * 4.5);
      this.camera.position.lerp(this.camGoal.pos, k);
      this.controls.target.lerp(this.camGoal.target, k);
      if (this.camera.position.distanceTo(this.camGoal.pos) < 0.04) this.camGoal = null;
    }

    this.build.updateAnimated(elapsed);
    this.visit.tick();
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObs.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.handlePointerDown);
    el.removeEventListener('pointerup', this.handlePointerUp);
    this.visit.dispose();
    this.controls.dispose();
    this.build.dispose();
    this.kit.dispose();
    this.skyDome.geometry.dispose();
    (this.skyDome.material as THREE.Material).dispose();
    this.envRT?.dispose();
    this.pmrem.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    el.remove();
  }
}

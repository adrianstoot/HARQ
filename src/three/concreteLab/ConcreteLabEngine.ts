import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import type {
  LabTestId,
  ManufacturingStageId,
  StructuralDetailId,
} from '@/data/concreteSteelData';
import { buildDetailModel } from './detailsScene';
import {
  buildEtsieWorkshopSet,
  createEtsiePbrKit,
  etsieAssetUrl,
  type EtsiePbrKit,
} from './etsiePbrKit';
import { buildInteractiveConcreteLab } from './interactiveLabScene';
import { buildManufacturingModel } from './manufacturingScene';
import { createConcreteLabMats, type ConcreteLabMats } from './materials';
import { buildLabTestModel } from './testsScene';
import type { Concrete3DModel, InteractiveStationId, LabControlDescriptor, LabRuntimeParams } from './types';

export interface ConcreteEngineCallbacks {
  onCycleProgress?: (progress: number) => void;
  onStationClick?: (stationId: InteractiveStationId) => void;
  onStationHover?: (stationId: InteractiveStationId | null) => void;
  onControlChange?: (controls: LabControlDescriptor[], state: Record<string, boolean>) => void;
  onHdrReady?: () => void;
}

const DEFAULT_PARAMS: LabRuntimeParams = {
  abrams: { wcRatio: 0.5, maxAggMm: 20, superplastPct: 0.4 },
  compression: { gradeFck: 30, ageDays: 28, ndtMode: false },
  steel: { subMode: 'traction', grade: 'B500SD', tempC: 20 },
};

const CAM_NEAR = 0.1;
const CAM_FAR = 70;

export class ConcreteLabEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private gl: WebGL2RenderingContext | WebGLRenderingContext;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;
  private hdrTex: THREE.DataTexture | null = null;
  private stageGroup = new THREE.Group();
  private workshopSet: { group: THREE.Group; dispose: () => void };

  // ETSIE exact bokeh Depth-of-Field post-processing pass
  private dofTarget: THREE.WebGLRenderTarget;
  private postScene = new THREE.Scene();
  private postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private postMat: THREE.ShaderMaterial;
  private postQuadGeo: THREE.PlaneGeometry;
  private dofUniforms: {
    tex: { value: THREE.Texture };
    depth: { value: THREE.DepthTexture };
    size: { value: THREE.Vector2 };
    focus: { value: number };
    blur: { value: number };
    tint: { value: THREE.Vector3 };
  };
  private blurAmount = 7.5;

  private kit: EtsiePbrKit;
  private mats: ConcreteLabMats;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private hoveredStation: InteractiveStationId | null = null;

  private model: Concrete3DModel | null = null;
  private savedConcreteMats = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private params: LabRuntimeParams = DEFAULT_PARAMS;

  private playing = true;
  private speed = 1;
  private xray = false;
  private exploded = false;
  private explodeFactor = 0;
  private showForces = true;
  private autoRotate = false;
  private suspended = false;
  private isDark = true;

  private simTime = 0;
  private cycleClock = 0;
  private cycleDuration = 8.5;
  private lastReport = 0;
  private lastFrame = performance.now();
  private raf = 0;
  private disposed = false;

  private desiredCamPos = new THREE.Vector3(6.8, 4.1, 7.2);
  private desiredTarget = new THREE.Vector3(0, 1.5, 0);
  private camLerping = false;
  private firstPerson = true;
  private userOverrodeRig = false;

  private resizeObs: ResizeObserver;
  private callbacks: ConcreteEngineCallbacks;

  constructor(container: HTMLElement, dark: boolean, callbacks: ConcreteEngineCallbacks = {}) {
    this.container = container;
    this.isDark = dark;
    this.callbacks = callbacks;

    const surface = document.createElement('canvas');
    const gl = surface.getContext('webgl2', {
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.gl = gl || (surface.getContext('webgl', { antialias: true, preserveDrawingBuffer: true }) as WebGLRenderingContext);

    this.renderer = new THREE.WebGLRenderer({
      canvas: surface,
      context: this.gl,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.renderer.setPixelRatio(dpr);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = dark ? 1.02 : 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.container.appendChild(this.renderer.domElement);

    const w = Math.max(300, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    this.renderer.setSize(w, h, false);

    this.camera = new THREE.PerspectiveCamera(35, w / h, CAM_NEAR, CAM_FAR);
    this.camera.position.copy(this.desiredCamPos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.14;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 16.0;
    this.controls.zoomToCursor = true;
    this.controls.target.copy(this.desiredTarget);
    this.controls.addEventListener('start', () => {
      this.camLerping = false;
      this.userOverrodeRig = true;
    });

    // Exact ETSIE Workshop HDRI + instant RoomEnvironment fallback
    this.scene.background = new THREE.Color(dark ? 0x99a3ae : 0xcdd4dc);
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmrem.fromScene(new RoomEnvironment(), 0.03);
    this.scene.environment = this.envRT.texture;

    new RGBELoader().load(
      etsieAssetUrl('university_workshop_hdri.hdr'),
      (hdr) => {
        if (this.disposed) {
          hdr.dispose();
          return;
        }
        this.hdrTex = hdr;
        hdr.mapping = THREE.EquirectangularReflectionMapping;
        this.scene.environment = hdr;
        this.scene.background = hdr;
        this.applyThemeLighting(this.isDark);
        this.scene.environmentRotation.y = this.scene.backgroundRotation.y = 1.1;
        this.callbacks.onHdrReady?.();
      }
    );

    // Exact ETSIE 3-light studio workshop rig (meters)
    const hemi = new THREE.HemisphereLight(0xbfdfff, 0xada396, 0.56);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xf3faff, 2.45);
    sun.position.set(-10.5, 8.5, 8.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(window.innerWidth < 740 ? 1024 : 2048, window.innerWidth < 740 ? 1024 : 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 32;
    const d = 8.2;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.00018;
    sun.shadow.normalBias = 0.022;
    sun.shadow.radius = 4;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0xc0e2ff, 2.35);
    rim.position.set(6, 5.5, -10);
    this.scene.add(rim);

    // Build shared ETSIE PBR kit & real concrete workshop floor/benches/racks
    this.kit = createEtsiePbrKit();
    this.mats = createConcreteLabMats();
    this.workshopSet = buildEtsieWorkshopSet(this.kit);
    this.scene.add(this.workshopSet.group);
    this.scene.add(this.stageGroup);

    // Exact ETSIE 28-sample circular bokeh Depth-of-Field post-processing pass
    const isWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && this.gl instanceof WebGL2RenderingContext;
    const maxSamples = isWebGL2
      ? Math.min((this.gl as WebGL2RenderingContext).getParameter((this.gl as WebGL2RenderingContext).MAX_SAMPLES) || 0, window.innerWidth < 740 ? 2 : 4)
      : 0;
    const supportsHalfFloat = isWebGL2 && Boolean(this.gl.getExtension('EXT_color_buffer_float'));

    const depthTex = new THREE.DepthTexture(Math.floor(w * dpr), Math.floor(h * dpr));
    this.dofTarget = new THREE.WebGLRenderTarget(Math.floor(w * dpr), Math.floor(h * dpr), {
      type: supportsHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
      samples: maxSamples,
      depthTexture: depthTex,
    });

    this.dofUniforms = {
      tex: { value: this.dofTarget.texture },
      depth: { value: depthTex },
      size: { value: new THREE.Vector2(w, h) },
      focus: { value: 6.5 },
      blur: { value: this.blurAmount },
      tint: { value: new THREE.Vector3(0.89, 0.968, 1.11) },
    };

    this.postMat = new THREE.ShaderMaterial({
      uniforms: this.dofUniforms,
      depthWrite: false,
      depthTest: false,
      vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `varying vec2 v;
        uniform sampler2D tex, depth;
        uniform vec2 size;
        uniform float focus, blur;
        uniform vec3 tint;
        float linearDepth(float d) {
          float n = ${CAM_NEAR.toFixed(2)};
          float f = ${CAM_FAR.toFixed(2)};
          float z_ndc = d * 2.0 - 1.0;
          return (2.0 * n * f) / (f + n - z_ndc * (f - n));
        }
        void main() {
          float z = linearDepth(texture2D(depth, v).x);
          float b = blur * smoothstep(0.18, 0.85, max(0.0, 1.0 - focus / max(z, 0.01)));
          vec3 c = texture2D(tex, v).rgb;
          if (b > 0.18) {
            vec3 sum = c;
            vec2 offset = vec2(0.0, 1.0);
            for (int i = 1; i <= 28; i++) {
              offset = mat2(-0.73737, 0.67549, -0.67549, -0.73737) * offset;
              vec2 sampleUV = v + offset * sqrt(float(i) / 28.0) * b / size;
              sum += texture2D(tex, clamp(sampleUV, 0.001, 0.999)).rgb;
            }
            c = sum / 29.0;
          }
          c *= tint * (1.10 - 0.82 * dot(v - 0.5, v - 0.5));
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });

    this.postQuadGeo = new THREE.PlaneGeometry(2, 2);
    this.postScene.add(new THREE.Mesh(this.postQuadGeo, this.postMat));

    this.applyThemeLighting(dark);

    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);

    this.resizeObs = new ResizeObserver(() => this.handleResize());
    this.resizeObs.observe(this.container);
    this.loop();
  }

  private applyThemeLighting(dark: boolean) {
    this.isDark = dark;
    this.renderer.toneMappingExposure = dark ? 1.02 : 1.09;
    this.scene.environmentIntensity = dark ? 0.58 : 0.72;
    this.scene.backgroundIntensity = dark ? 0.72 : 0.92;
    this.dofUniforms.tint.value.set(
      dark ? 0.89 : 0.96,
      dark ? 0.968 : 0.99,
      dark ? 1.11 : 1.04
    );
  }

  public setTheme(dark: boolean) {
    this.applyThemeLighting(dark);
  }

  public setBlur(amount: number) {
    this.blurAmount = amount;
    this.dofUniforms.blur.value = amount;
  }

  private pickInteractive(clientX: number, clientY: number): { stationId?: InteractiveStationId; controlId?: string } {
    if (!this.model) return {};
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return {};
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.model.root.children, true);
    for (const h of hits) {
      const controlId = h.object.userData?.controlId as string | undefined;
      if (controlId) return { controlId };
      const stationId = h.object.userData?.stationId as InteractiveStationId | undefined;
      if (stationId) return { stationId };
    }
    return {};
  }

  private handlePointerMove = (e: PointerEvent) => {
    const hit = this.pickInteractive(e.clientX, e.clientY);
    const sid = hit.stationId ?? null;
    this.renderer.domElement.style.cursor = sid || hit.controlId ? 'pointer' : 'grab';
    if (sid !== this.hoveredStation) {
      this.hoveredStation = sid;
      this.model?.setHoveredStation?.(sid);
      this.callbacks.onStationHover?.(sid);
    }
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;
    const hit = this.pickInteractive(e.clientX, e.clientY);
    if (hit.controlId) {
      this.triggerControl(hit.controlId);
      return;
    }
    if (hit.stationId) this.callbacks.onStationClick?.(hit.stationId);
  };

  private clearModel() {
    this.savedConcreteMats.clear();
    while (this.stageGroup.children.length > 0) {
      const child = this.stageGroup.children[0];
      this.stageGroup.remove(child);
      child.traverse((o) => {
        if ((o as THREE.Mesh).geometry) (o as THREE.Mesh).geometry.dispose();
      });
    }
    this.model = null;
  }

  private mountModel(
    model: Concrete3DModel,
    camPos: [number, number, number],
    target: [number, number, number]
  ) {
    this.clearModel();
    this.model = model;
    this.stageGroup.add(model.root);
    model.concreteMeshes.forEach((m) => {
      this.savedConcreteMats.set(m, m.material);
    });
    this.applyXrayState();
    model.forceGroup.visible = this.showForces;
    this.explodeFactor = this.exploded ? 1 : 0;
    this.applyExplode();

    this.desiredCamPos.set(...camPos);
    this.desiredTarget.set(...target);
    this.camera.position.copy(this.desiredCamPos);
    this.controls.target.copy(this.desiredTarget);
    this.controls.update();
    this.camLerping = false;
    this.userOverrodeRig = false;
    this.cycleClock = 0;
    this.emitControls();
  }

  private emitControls() {
    if (!this.model?.controls) {
      this.callbacks.onControlChange?.([], {});
      return;
    }
    this.callbacks.onControlChange?.(
      this.model.controls,
      this.model.getControlState?.() ?? {}
    );
  }

  public triggerControl(controlId: string) {
    if (!this.model?.triggerControl) return;
    this.model.triggerControl(controlId);
    this.emitControls();
  }

  public setFirstPerson(enabled: boolean) {
    this.firstPerson = enabled;
    if (enabled) this.userOverrodeRig = false;
  }

  public loadInteractiveLab(camera: { pos: [number, number, number]; target: [number, number, number] }) {
    const model = buildInteractiveConcreteLab(this.kit);
    this.mountModel(model, camera.pos, camera.target);
  }

  public setInteractiveProgress(completedSteps: number) {
    this.userOverrodeRig = false;
    this.model?.setInteractiveStep?.(completedSteps);
  }

  public replayInteractiveStep(stepIndex: number) {
    this.userOverrodeRig = false;
    this.model?.replayInteractiveStep?.(stepIndex);
  }

  public focusCamera(pos: [number, number, number], target: [number, number, number]) {
    this.desiredCamPos.set(...pos);
    this.desiredTarget.set(...target);
    this.camLerping = true;
  }

  public loadManufacturingStage(
    id: ManufacturingStageId,
    camera: { pos: [number, number, number]; target: [number, number, number] }
  ) {
    const model = buildManufacturingModel(id, this.kit);
    this.mountModel(model, camera.pos, camera.target);
  }

  public loadDetail(
    id: StructuralDetailId,
    camera: { pos: [number, number, number]; target: [number, number, number] }
  ) {
    const model = buildDetailModel(id, this.kit);
    this.mountModel(model, camera.pos, camera.target);
  }

  public loadLabTest(
    id: LabTestId,
    camera: { pos: [number, number, number]; target: [number, number, number] }
  ) {
    const model = buildLabTestModel(id, this.mats);
    this.mountModel(model, camera.pos, camera.target);
  }

  public setParams(next: LabRuntimeParams) {
    this.params = next;
  }

  public setPlaying(playing: boolean) {
    this.playing = playing;
  }

  public setSpeed(speed: number) {
    this.speed = speed;
  }

  public restartCycle() {
    this.cycleClock = 0;
    this.playing = true;
  }

  public setXray(xray: boolean) {
    this.xray = xray;
    this.applyXrayState();
  }

  private applyXrayState() {
    if (!this.model) return;
    this.model.concreteMeshes.forEach((m) => {
      if (this.xray) {
        m.material = this.kit.concreteXray;
      } else {
        const orig = this.savedConcreteMats.get(m);
        if (orig) m.material = orig;
      }
    });
  }

  public setExploded(exploded: boolean) {
    this.exploded = exploded;
  }

  public setShowForces(show: boolean) {
    this.showForces = show;
    if (this.model) this.model.forceGroup.visible = show;
  }

  public setAutoRotate(auto: boolean) {
    this.autoRotate = auto;
    this.controls.autoRotate = auto;
    this.controls.autoRotateSpeed = 1.0;
  }

  public resetCamera() {
    this.camLerping = true;
  }

  public setSuspended(suspended: boolean) {
    this.suspended = suspended;
    if (!suspended) {
      this.handleResize();
      this.lastFrame = performance.now();
    }
  }

  private applyExplode() {
    if (!this.model) return;
    for (const e of this.model.explodables) {
      e.obj.position.copy(e.basePos).addScaledVector(e.offset, this.explodeFactor);
    }
  }

  private handleResize() {
    if (this.disposed) return;
    const w = Math.max(300, this.container.clientWidth);
    const h = Math.max(240, this.container.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, w < 600 ? 1.35 : 1.75);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.dofTarget.setSize(Math.floor(w * dpr), Math.floor(h * dpr));
    this.dofUniforms.size.value.set(w, h);
  }

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    if (this.suspended) return;

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    if (this.playing) {
      this.simTime += dt * this.speed;
      this.cycleClock = (this.cycleClock + dt * this.speed) % this.cycleDuration;
    }

    const targetExplode = this.exploded ? 1 : 0;
    if (Math.abs(targetExplode - this.explodeFactor) > 0.002) {
      this.explodeFactor += (targetExplode - this.explodeFactor) * Math.min(1, dt * 6.5);
      this.applyExplode();
    }

    if (this.camLerping) {
      const k = Math.min(1, dt * 5.2);
      this.camera.position.lerp(this.desiredCamPos, k);
      this.controls.target.lerp(this.desiredTarget, k);
      if (this.camera.position.distanceTo(this.desiredCamPos) < 0.03) {
        this.camLerping = false;
      }
    }

    const progress = this.cycleClock / this.cycleDuration;
    if (this.model) {
      this.model.update(this.simTime, dt, progress, this.params);
      if (this.firstPerson && !this.userOverrodeRig && this.model.getCameraRig) {
        const rig = this.model.getCameraRig();
        if (rig) {
          const k = Math.min(1, dt * 4.4);
          this.camera.position.lerp(rig.pos, k);
          this.controls.target.lerp(rig.target, k);
          this.camLerping = false;
        }
      }
    }

    if (this.callbacks.onCycleProgress && now - this.lastReport > 90) {
      this.lastReport = now;
      this.callbacks.onCycleProgress(progress);
    }

    this.controls.update();

    // Update dynamic optical DoF focus distance to match camera->target
    const dist = this.camera.position.distanceTo(this.controls.target);
    this.dofUniforms.focus.value = dist;
    this.dofUniforms.blur.value = this.blurAmount;

    this.renderer.setRenderTarget(this.dofTarget);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCam);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.resizeObs.disconnect();
    this.clearModel();
    this.workshopSet.dispose();
    this.kit.dispose();
    this.mats.dispose();
    this.dofTarget.dispose();
    this.postQuadGeo.dispose();
    this.postMat.dispose();
    if (this.hdrTex) this.hdrTex.dispose();
    this.envRT.dispose();
    this.pmrem.dispose();
    this.controls.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

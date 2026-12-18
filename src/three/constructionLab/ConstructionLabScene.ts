import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { LabModelId } from '@/data/constructionSimulations';
import { createMaterials, type Mats } from './kit';
import type { LabBuilder, LabModel } from './types';
import {
  baroqueSagoma, bronzeChisel, carpenterAdze, columnDrumLathe, digitalLidarCnc, doleritePounder,
  brickMoldKiln, quarryWedges, romanGroma, royalCubitLevel, steamRiveter, stereotomyTemplate,
  tubularDrill, weldingVibrator,
} from './modelsTools';
import {
  archimedesScrew, eiffelClimbingCrane, fontanaCastello, greekTrispastos, hatnubRampRocker,
  hydraulicCaisson, leupoldScrewPulley, nileBarge, roboticArmClimber, towerCraneSlipform,
  treadwheelCrane, vaultCentering, wetSandSled,
} from './modelsMachines';
import {
  baroqueOvalDome, brunelleschiHerringbone, cltDiagrid3dprint, gothicFlyingButtress,
  greekAnathyrosisOrder, hypostyleLintel, ironSteelTruss, islamicTapialMuqarnas,
  modernDominoCurtain, romanConcreteDome, zigguratPyramidMasonry,
} from './modelsSystems';

export const LAB_BUILDERS: Record<LabModelId, LabBuilder> = {
  'dolerite-pounder': doleritePounder,
  'bronze-chisel': bronzeChisel,
  'tubular-drill-saw': tubularDrill,
  'carpenter-adze': carpenterAdze,
  'royal-cubit-level': royalCubitLevel,
  'brick-mold-kiln': brickMoldKiln,
  'quarry-wedges': quarryWedges,
  'column-drum-lathe': columnDrumLathe,
  'roman-groma-chorobates': romanGroma,
  'stereotomy-template': stereotomyTemplate,
  'baroque-sagoma': baroqueSagoma,
  'steam-riveter': steamRiveter,
  'welding-vibrator': weldingVibrator,
  'digital-lidar-cnc': digitalLidarCnc,
  'wet-sand-sled': wetSandSled,
  'hatnub-ramp-rocker': hatnubRampRocker,
  'nile-barge': nileBarge,
  'greek-trispastos': greekTrispastos,
  'treadwheel-crane': treadwheelCrane,
  'archimedes-screw': archimedesScrew,
  'vault-centering': vaultCentering,
  'fontana-castello': fontanaCastello,
  'leupold-screw-pulley': leupoldScrewPulley,
  'eiffel-climbing-crane': eiffelClimbingCrane,
  'hydraulic-caisson': hydraulicCaisson,
  'tower-crane-slipform': towerCraneSlipform,
  'robotic-arm-climber': roboticArmClimber,
  'ziggurat-pyramid-masonry': zigguratPyramidMasonry,
  'hypostyle-lintel': hypostyleLintel,
  'greek-anathyrosis-order': greekAnathyrosisOrder,
  'roman-concrete-dome': romanConcreteDome,
  'gothic-flying-buttress': gothicFlyingButtress,
  'islamic-tapial-muqarnas': islamicTapialMuqarnas,
  'brunelleschi-herringbone': brunelleschiHerringbone,
  'baroque-oval-dome': baroqueOvalDome,
  'iron-steel-truss': ironSteelTruss,
  'modern-domino-curtain': modernDominoCurtain,
  'clt-diagrid-3dprint': cltDiagrid3dprint,
};

export interface LabSceneCallbacks {
  onPhaseChange?: (phase: number, globalProgress: number) => void;
}

const PHASE_DURATION = 4.2; // seconds per didactic phase at 1x speed

export class ConstructionLabScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;
  private stageGroup = new THREE.Group();
  private plinthGroup = new THREE.Group();
  private rimLight: THREE.PointLight;
  private keyLight: THREE.DirectionalLight;

  private mats: Mats | null = null;
  private model: LabModel | null = null;
  private xrayMat: THREE.MeshBasicMaterial;
  private savedMats = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private defaultView = { pos: [4.6, 3.2, 5.0] as [number, number, number], target: [0, 1.1, 0] as [number, number, number] };

  private playing = true;
  private speed = 1;
  private xray = false;
  private exploded = false;
  private explodeFactor = 0;
  private showForces = true;
  private simTime = 0;
  private phaseClock = 0; // 0 .. 4 * PHASE_DURATION
  private lastReportedPhase = -1;
  private lastReportTime = 0;
  private lastFrame = performance.now();
  private raf = 0;
  private disposed = false;
  private resizeObs: ResizeObserver;
  private callbacks: LabSceneCallbacks;

  constructor(container: HTMLElement, dark: boolean, callbacks: LabSceneCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = dark ? 1.18 : 1.06;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    const w = Math.max(container.clientWidth, 320);
    const h = Math.max(container.clientHeight, 260);
    this.renderer.setSize(w, h, false);

    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 80);
    this.camera.position.set(4.6, 3.2, 5.0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 1.9;
    this.controls.maxDistance = 14;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.autoRotate = false;
    this.controls.autoRotateSpeed = 0.9;
    this.controls.target.set(0, 1.1, 0);

    // Subtle PBR studio environment reflections
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = dark ? 0.55 : 0.72;

    // Dramatic museum lighting (warm key + cool fill + golden rim)
    const hemi = new THREE.HemisphereLight(dark ? 0xfff0d4 : 0xffffff, dark ? 0x1a1e2e : 0x8b867d, dark ? 0.65 : 0.9);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight(0xfff1d6, dark ? 2.2 : 1.9);
    this.keyLight.position.set(6, 9, 6);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 26;
    const d = 6;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    const fill = new THREE.DirectionalLight(0x8ec5ff, dark ? 0.7 : 0.45);
    fill.position.set(-6, 4, -5);
    this.scene.add(fill);

    this.rimLight = new THREE.PointLight(0xe5b96c, dark ? 1.8 : 0.9, 14, 1.8);
    this.rimLight.position.set(-3.5, 4.2, -3.5);
    this.scene.add(this.rimLight);

    this.xrayMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      wireframe: true,
      transparent: true,
      opacity: 0.52,
    });

    this.buildReticlePlinth(dark);
    this.scene.add(this.plinthGroup);
    this.scene.add(this.stageGroup);

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);

    this.lastFrame = performance.now();
    this.loop();
  }

  private buildReticlePlinth(dark: boolean) {
    // Shadow-catching subtle museum floor + concentric Animus brass reticle rings
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.4, 64),
      new THREE.ShadowMaterial({ opacity: dark ? 0.36 : 0.18 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.plinthGroup.add(floor);

    const ringColor = dark ? 0xd8b473 : 0x9c7b3c;
    [2.1, 3.2, 4.15].forEach((r, idx) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.012, r + 0.012, 96),
        new THREE.MeshBasicMaterial({
          color: ringColor,
          transparent: true,
          opacity: idx === 1 ? 0.26 : 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.003;
      this.plinthGroup.add(ring);
    });

    // Subtle 8-point compass ticks on outer reticle
    const tickMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.PlaneGeometry(0.03, i % 2 === 0 ? 0.35 : 0.18), tickMat);
      tick.rotation.x = -Math.PI / 2;
      tick.rotation.z = -a;
      tick.position.set(Math.sin(a) * 3.85, 0.004, Math.cos(a) * 3.85);
      this.plinthGroup.add(tick);
    }
  }

  public setTheme(dark: boolean) {
    this.renderer.toneMappingExposure = dark ? 1.18 : 1.06;
    this.scene.environmentIntensity = dark ? 0.55 : 0.72;
  }

  public setModel(modelId: LabModelId, accentHex = '#e2b55a') {
    this.clearModel();
    const builder = LAB_BUILDERS[modelId] ?? LAB_BUILDERS['treadwheel-crane'];
    this.mats = createMaterials(accentHex);
    this.rimLight.color.set(accentHex);

    const built = builder(this.mats);
    this.model = built;
    this.stageGroup.add(built.root);

    // Record explode base positions right after initial update
    this.phaseClock = 0;
    this.simTime = 0;
    this.explodeFactor = 0;
    this.lastReportedPhase = -1;
    built.forces.visible = this.showForces;
    built.update({ t: 0, phase: 0, p: 0.15, g: 0.04 });
    built.explode.forEach((e) => {
      e.base = e.obj.position.clone();
    });

    if (built.view) {
      this.defaultView = built.view;
    } else {
      this.defaultView = { pos: [4.6, 3.2, 5.0], target: [0, 1.1, 0] };
    }
    this.resetCamera();
    if (this.xray) this.applyXray(true);
  }

  private clearModel() {
    this.savedMats.clear();
    if (this.model) {
      this.stageGroup.remove(this.model.root);
      this.model.root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry?.dispose();
        }
      });
      this.model = null;
    }
    if (this.mats) {
      Object.values(this.mats).forEach((m) => m.dispose());
      this.mats = null;
    }
  }

  public setPlaying(v: boolean) {
    this.playing = v;
  }

  public setSpeed(v: number) {
    this.speed = v;
  }

  public jumpToPhase(phaseIdx: number) {
    const clamped = Math.max(0, Math.min(3, phaseIdx));
    this.phaseClock = clamped * PHASE_DURATION + 0.05;
    this.lastReportedPhase = -1;
  }

  public setXray(v: boolean) {
    if (this.xray === v) return;
    this.xray = v;
    this.applyXray(v);
  }

  private applyXray(on: boolean) {
    if (!this.model) return;
    if (on) {
      this.savedMats.clear();
      this.model.root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh && !o.userData.isForce) {
          this.savedMats.set(m, m.material);
          m.material = this.xrayMat;
        }
      });
    } else {
      this.savedMats.forEach((mat, mesh) => {
        mesh.material = mat;
      });
      this.savedMats.clear();
    }
  }

  public setExploded(v: boolean) {
    this.exploded = v;
  }

  public setShowForces(v: boolean) {
    this.showForces = v;
    if (this.model) this.model.forces.visible = v;
  }

  public setAutoRotate(v: boolean) {
    this.controls.autoRotate = v;
  }

  public resetCamera() {
    const [px, py, pz] = this.defaultView.pos;
    const [tx, ty, tz] = this.defaultView.target;
    this.camera.position.set(px, py, pz);
    this.controls.target.set(tx, ty, tz);
    this.controls.update();
  }

  private resize() {
    if (this.disposed) return;
    const w = Math.max(this.container.clientWidth, 240);
    const h = Math.max(this.container.clientHeight, 220);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    const totalCycle = PHASE_DURATION * 4;
    if (this.playing) {
      this.simTime += dt * this.speed;
      this.phaseClock = (this.phaseClock + dt * this.speed) % totalCycle;
    }

    const phase = Math.min(3, Math.floor(this.phaseClock / PHASE_DURATION));
    const p = (this.phaseClock % PHASE_DURATION) / PHASE_DURATION;
    const g = this.phaseClock / totalCycle;

    if (this.model) {
      // Restore base positions before kinematic update if exploded
      if (this.explodeFactor > 0.001) {
        this.model.explode.forEach((e) => {
          if (e.base) e.obj.position.addScaledVector(e.offset, -this.explodeFactor);
        });
      }

      this.model.update({ t: this.simTime, phase, p, g });

      // Smoothly interpolate explode separation
      const targetEx = this.exploded ? 1 : 0;
      this.explodeFactor += (targetEx - this.explodeFactor) * Math.min(1, dt * 6);
      if (this.explodeFactor > 0.001) {
        this.model.explode.forEach((e) => {
          e.obj.position.addScaledVector(e.offset, this.explodeFactor);
        });
      }
      this.model.forces.visible = this.showForces;
    }

    if (this.callbacks.onPhaseChange && (phase !== this.lastReportedPhase || now - this.lastReportTime > 120)) {
      this.lastReportedPhase = phase;
      this.lastReportTime = now;
      this.callbacks.onPhaseChange(phase, g);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObs.disconnect();
    this.clearModel();
    this.xrayMat.dispose();
    this.envRT.dispose();
    this.pmrem.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

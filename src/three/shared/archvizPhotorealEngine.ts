import * as THREE from 'three';
import { loadSharedHdr } from '@/core/EnvironmentSetup';
import { PantheonOptics } from '@/three/pantheonOptics';
import { StudioSky } from '@/three/StudioSky';

export interface ArchvizPhotorealOptions {
  /** Radius/span in meters covered by the 12-direction StudioSky occlusion atlas. */
  skySpan?: number;
  /** Initial exposure (ACES Filmic). Default 0.96. */
  exposure?: number;
  /** Sun shadow frustum half-extent in meters. Default 56. */
  shadowExtent?: number;
  /** Base directional sunlight intensity. Default 2.65. */
  sunIntensity?: number;
  /** HDRI environment reflection intensity. Default 0.36. */
  envIntensity?: number;
  /** Initial sun azimuth/elevation preset (hourNorm 0..1, 0.5=noon, 0.72=golden afternoon). */
  initialSunNorm?: number;
  /** Fog near/far range in meters. */
  fogNear?: number;
  fogFar?: number;
  /** Optional custom HDRI path relative to public/ for physical IBL lighting. */
  hdriPath?: string;
  /** Optional native 4K (4096x2048) equirectangular WebP/JPG for razor-sharp visible 360° background environment. */
  background4kPath?: string;
  /** Optional Y rotation in radians for both background & environment IBL alignment. */
  envRotationY?: number;
}

/**
 * Shared Museum-Grade ArchViz Pro Photorealistic Rendering Engine for HARQ.
 * Brings the exact Pantheon / Villa Savoye visual benchmark to any 3D studio:
 *  - Real photographic HDRI sky background + equirectangular IBL reflections
 *  - 4096x4096 (or 2048x2048 mobile) PCFSoftShadowMap with calibrated bias
 *  - StudioSky 12-direction hemispherical depth-atlas sky visibility occlusion
 *  - PantheonOptics: 4x MSAA HalfFloat + 36-sample bilateral contact AO + micro-contrast sharpening + film vignette + ACES Filmic
 */
export class ArchvizPhotorealEngine {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly sun: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;
  readonly skyAtlas: StudioSky;
  readonly optics: PantheonOptics | null;

  private skyEnv: THREE.DataTexture | null = null;
  private bg4kTex: THREE.Texture | null = null;
  private skyDirty = true;
  private disposed = false;
  private baseSunIntensity: number;
  private baseEnvIntensity: number;
  private fogNear: number;
  private fogFar: number;
  private currentSunNorm: number;
  private sunDist = 86;

  constructor(
    container: HTMLElement,
    opts: ArchvizPhotorealOptions = {},
  ) {
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || window.innerHeight);

    this.baseSunIntensity = opts.sunIntensity ?? 2.65;
    this.baseEnvIntensity = opts.envIntensity ?? 0.36;
    this.fogNear = opts.fogNear ?? 145;
    this.fogFar = opts.fogFar ?? 390;
    this.currentSunNorm = opts.initialSunNorm ?? 0.70;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = opts.exposure ?? 0.96;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.localClippingEnabled = true;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#c7d5e2');
    this.scene.fog = new THREE.Fog('#ccd6e0', this.fogNear, this.fogFar);

    // Pantheon-benchmark optics (4x MSAA HalfFloat + 36-sample bilateral contact AO + micro-contrast sharpening)
    this.optics = this.renderer.extensions.has('EXT_color_buffer_float')
      ? new PantheonOptics(true)
      : null;

    // 12-direction solid-angle sky-occlusion atlas (Villa Savoye / Pantheon standard)
    this.skyAtlas = new StudioSky(opts.skySpan ?? 78, w >= 1100);

    // Physically calibrated sky/ground hemisphere bounce + crisp architectural directional sunlight
    this.hemi = new THREE.HemisphereLight(0xe6effa, 0x5d5b50, 0.50);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff5e4, this.baseSunIntensity);
    this.sun.castShadow = true;
    const shadowRes = w < 850 ? 2048 : 4096;
    this.sun.shadow.mapSize.set(shadowRes, shadowRes);
    this.sun.shadow.radius = 2.2;
    const ext = opts.shadowExtent ?? 58;
    const sc = this.sun.shadow.camera;
    sc.left = -ext;
    sc.right = ext;
    sc.top = ext;
    sc.bottom = -ext;
    sc.near = 6;
    sc.far = 260;
    sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.00018;
    this.sun.shadow.normalBias = 0.014;
    this.scene.add(this.sun, this.sun.target);
    this.sun.target.position.set(0, 3.0, 0);

    this.setSunAngle(this.currentSunNorm);

    // Load real Poly Haven photographic HDRI for physical IBL lighting (cached per URL!)
    const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
    const hdriUrl = opts.hdriPath
      ? `${base}${opts.hdriPath.replace(/^\/+/, '')}`
      : `${base}assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr`;

    if (opts.envRotationY !== undefined) {
      this.scene.backgroundRotation.y = opts.envRotationY;
      this.scene.environmentRotation.y = opts.envRotationY;
    }

    void loadSharedHdr(hdriUrl)
      .then((hdr) => {
        if (this.disposed) return;
        hdr.mapping = THREE.EquirectangularReflectionMapping;
        this.skyEnv = hdr;
        this.scene.environment = hdr;
        if ('environmentIntensity' in this.scene) {
          (this.scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity = this.baseEnvIntensity;
        }
        this.syncSkyMood();
        this.markDirty();
      })
      .catch(() => {
        // Fallback sky tone remains active if HDRI fails to load
      });

    // Optional native 4K (4096x2048) equirectangular real-environment backdrop (crisp visible trees/sky/horizon!)
    if (opts.background4kPath) {
      const bgUrl = `${base}${opts.background4kPath.replace(/^\/+/, '')}`;
      new THREE.TextureLoader().load(bgUrl, (tex) => {
        if (this.disposed) { tex.dispose(); return; }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        tex.needsUpdate = true;
        this.bg4kTex = tex;
        this.syncSkyMood();
        this.markDirty();
      });
    }
  }

  /** Marks StudioSky depth atlas & shadow map for refresh on next frame. */
  markDirty() {
    this.skyDirty = true;
  }

  /** Smooth physical sun position, color temperature, sky exposure & horizon fog synchronization. */
  setSunAngle(hourNorm: number) {
    this.currentSunNorm = THREE.MathUtils.clamp(hourNorm, 0.04, 0.96);
    const t = this.currentSunNorm;
    const dayArc = Math.sin(t * Math.PI);
    const elev = dayArc * 0.88 + 0.14;
    // Sweep sun across the South sky (+Z) from East (+X, morning) through South to West (-X, golden afternoon)
    const azim = THREE.MathUtils.lerp(Math.PI * 0.56, -Math.PI * 0.52, t);
    this.sun.position.set(
      Math.sin(azim) * Math.cos(elev) * this.sunDist,
      Math.sin(elev) * this.sunDist,
      Math.cos(azim) * Math.cos(elev) * this.sunDist,
    );

    const warmth = Math.max(0, 1 - dayArc * 1.15);
    this.sun.color.setRGB(
      1.0,
      THREE.MathUtils.clamp(0.96 - warmth * 0.24, 0.68, 1.0),
      THREE.MathUtils.clamp(0.89 - warmth * 0.44, 0.42, 0.95),
    );
    this.sun.intensity = this.baseSunIntensity * (0.58 + dayArc * 0.56);
    this.hemi.intensity = 0.26 + dayArc * 0.30;
    this.hemi.color.setRGB(
      0.86 + warmth * 0.08,
      0.90 - warmth * 0.12,
      0.96 - warmth * 0.26,
    );
    this.syncSkyMood();
  }

  private syncSkyMood() {
    const dayArc = Math.sin(this.currentSunNorm * Math.PI);
    const warmth = Math.max(0, 1 - dayArc * 1.15);
    const fogColor = new THREE.Color().setRGB(
      THREE.MathUtils.lerp(0.76, 0.56, warmth),
      THREE.MathUtils.lerp(0.82, 0.48, warmth),
      THREE.MathUtils.lerp(0.88, 0.46, warmth),
    );
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.copy(fogColor);
    }
    if (this.bg4kTex) {
      this.scene.background = this.bg4kTex;
      this.scene.backgroundBlurriness = 0;
      if ('backgroundIntensity' in this.scene) {
        (this.scene as THREE.Scene & { backgroundIntensity: number }).backgroundIntensity =
          0.42 + dayArc * 0.68;
      }
      if (this.skyEnv && 'environmentIntensity' in this.scene) {
        (this.scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity =
          this.baseEnvIntensity * (0.65 + dayArc * 0.55);
      }
    } else if (this.skyEnv) {
      this.scene.background = this.skyEnv;
      if ('backgroundIntensity' in this.scene) {
        (this.scene as THREE.Scene & { backgroundIntensity: number }).backgroundIntensity =
          0.34 + dayArc * 0.54;
      }
      if ('environmentIntensity' in this.scene) {
        (this.scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity =
          this.baseEnvIntensity * (0.62 + dayArc * 0.52);
      }
    } else {
      this.scene.background = fogColor;
    }
  }

  resize(w: number, h: number) {
    this.renderer.setSize(w, h);
  }

  /**
   * Renders one frame through StudioSky + PantheonOptics (4x MSAA + 36-sample contact AO)
   * or cleanly falls back to standard rendering when X-Ray ScanMaterial is active.
   */
  render(
    camera: THREE.PerspectiveCamera,
    opts: {
      groundMesh: THREE.Mesh;
      sectionActive: boolean;
      scanActive: boolean;
      inside: boolean;
      moving: boolean;
      hideDuringSkyBake?: (THREE.Object3D | null | undefined)[];
    },
  ) {
    if (this.skyDirty) {
      this.skyDirty = false;
      const hidden = (opts.hideDuringSkyBake ?? []).filter((o): o is THREE.Object3D => !!o && o.visible);
      hidden.forEach((o) => { o.visible = false; });
      this.skyAtlas.update(this.renderer, this.scene, opts.groundMesh, !opts.sectionActive);
      hidden.forEach((o) => { o.visible = true; });
    }

    if (this.optics && !opts.scanActive) {
      this.optics.render(
        this.renderer,
        this.scene,
        camera,
        this.sun,
        opts.inside,
        false,
        !opts.moving,
      );
    } else {
      this.renderer.render(this.scene, camera);
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.bg4kTex?.dispose();
    this.bg4kTex = null;
    this.optics?.dispose();
    this.skyAtlas.dispose();
    this.sun.shadow.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

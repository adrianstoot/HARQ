import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { TimeOfDay } from '../types';

/**
 * High-fidelity WebGL2 SceneManager for the HARQ Pantheon Constructor.
 * - ACESFilmicToneMapping + sRGB output color space
 * - 4096x4096 PCFSoftShadowMap with calibrated bias
 * - Procedural Rayleigh/Mie Mediterranean atmospheric SkyDome (mane / meridies / vesper)
 * - HDRI PMREM environment reflections (`kloofendal_48d_partly_cloudy_puresky.hdr`)
 * - EffectComposer: RenderPass -> subtle UnrealBloomPass -> Warm Film Grade/Vignette -> SMAAPass -> OutputPass
 */

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform vec3 uSunDir;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uGround;
  uniform vec3 uSunColor;
  uniform float uHaze;
  uniform float uTime;
  varying vec3 vWorldPos;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.04 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldPos);
    float y = dir.y;
    float horiz = pow(1.0 - max(y, 0.0), 2.9);
    vec3 col = mix(uZenith, uHorizon, horiz);

    // Subtle Mediterranean warm dust band right along horizon
    float dust = exp(-abs(y) * 9.0) * uHaze;
    col = mix(col, uHorizon * vec3(1.12, 1.02, 0.90), clamp(dust, 0.0, 0.6));

    // Mie forward scattering halo around sun
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float mie = pow(sunDot, 12.0) * 0.28 + pow(sunDot, 140.0) * 0.65;
    col += uSunColor * mie;

    // Crisp sun disc
    float disc = smoothstep(0.99915, 0.99968, sunDot);
    col += uSunColor * disc * 3.8;

    // Soft cirrus/cumulus wisps across Roman sky
    if (y > 0.03) {
      vec2 uv = dir.xz / (y + 0.22) * 1.15 + vec2(uTime * 0.003, uTime * 0.0012);
      float c = fbm(uv);
      float cloud = smoothstep(0.50, 0.80, c) * smoothstep(0.03, 0.28, y) * 0.42;
      vec3 cloudCol = mix(vec3(0.92, 0.90, 0.86), uSunColor * 1.15, pow(sunDot, 4.0) * 0.55);
      col = mix(col, cloudCol, cloud);
    }

    if (y < 0.0) {
      col = mix(uHorizon * 0.72, uGround, smoothstep(0.0, -0.25, y));
    }
    gl_FragColor = vec4(col, 1.0);
  }
`;

const GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.22 },
    uWarmth: { value: 0.055 },
    uContrast: { value: 1.05 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uWarmth;
    uniform float uContrast;
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 c = tex.rgb;
      // Gentle filmic warmth for Mediterranean travertine & Roman brick
      c.r *= 1.0 + uWarmth;
      c.b *= 1.0 - uWarmth * 0.85;
      // Mild midtone contrast curve
      c = (c - 0.5) * uContrast + 0.5;
      c = max(c, 0.0);
      // Radial lens vignette
      vec2 p = vUv - 0.5;
      float vig = 1.0 - smoothstep(0.36, 0.92, dot(p, p) * 2.15) * uVignette;
      c *= vig;
      gl_FragColor = vec4(c, tex.a);
    }
  `,
};

interface TimePreset {
  sunAzDeg: number;
  sunElDeg: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  fogColor: number;
  fogDensity: number;
  zenith: number;
  horizon: number;
  ground: number;
  exposure: number;
  haze: number;
}

const TIME_PRESETS: Record<TimeOfDay, TimePreset> = {
  mane: {
    sunAzDeg: 108,
    sunElDeg: 24,
    sunColor: 0xffdfad,
    sunIntensity: 3.15,
    hemiSky: 0xbfd4ee,
    hemiGround: 0x99795a,
    hemiIntensity: 1.02,
    fogColor: 0xe3d3bc,
    fogDensity: 0.0023,
    zenith: 0x3b6799,
    horizon: 0xf1d6b3,
    ground: 0x6c5945,
    exposure: 1.02,
    haze: 0.65,
  },
  meridies: {
    sunAzDeg: 166,
    sunElDeg: 58,
    sunColor: 0xfff5e2,
    sunIntensity: 3.65,
    hemiSky: 0xcbe0fa,
    hemiGround: 0xaa9272,
    hemiIntensity: 1.12,
    fogColor: 0xded9cf,
    fogDensity: 0.0014,
    zenith: 0x2f68a8,
    horizon: 0xdbd9d0,
    ground: 0x746652,
    exposure: 0.98,
    haze: 0.32,
  },
  vesper: {
    sunAzDeg: 254,
    sunElDeg: 16,
    sunColor: 0xffba78,
    sunIntensity: 3.35,
    hemiSky: 0x9db4dc,
    hemiGround: 0x805d42,
    hemiIntensity: 0.88,
    fogColor: 0xd9bfa0,
    fogDensity: 0.0028,
    zenith: 0x2b4573,
    horizon: 0xebb989,
    ground: 0x4f3d2d,
    exposure: 1.04,
    haze: 0.78,
  },
};

export class SceneManager {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly sun: THREE.DirectionalLight;
  readonly fillLight: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;
  readonly skyUniforms: {
    uSunDir: { value: THREE.Vector3 };
    uZenith: { value: THREE.Color };
    uHorizon: { value: THREE.Color };
    uGround: { value: THREE.Color };
    uSunColor: { value: THREE.Color };
    uHaze: { value: number };
    uTime: { value: number };
  };
  readonly fog: THREE.FogExp2;
  readonly composer: EffectComposer;
  readonly bloomPass: UnrealBloomPass;
  readonly gradePass: ShaderPass;
  private pmrem: THREE.PMREMGenerator;
  private skyMesh: THREE.Mesh;
  private disposed = false;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private smaaPass: SMAAPass | null = null;

  constructor(canvas: HTMLCanvasElement, initialTime: TimeOfDay = 'vesper') {
    const w = Math.max(320, canvas.clientWidth || window.innerWidth);
    const h = Math.max(240, canvas.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.localClippingEnabled = true;

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0xd9bfa0, 0.0024);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(54, w / h, 0.06, 950);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    // Sky dome shader
    this.skyUniforms = {
      uSunDir: { value: new THREE.Vector3(0.4, 0.5, 0.7).normalize() },
      uZenith: { value: new THREE.Color(0x2f68a8) },
      uHorizon: { value: new THREE.Color(0xebb989) },
      uGround: { value: new THREE.Color(0x4f3d2d) },
      uSunColor: { value: new THREE.Color(0xffba78) },
      uHaze: { value: 0.7 },
      uTime: { value: 0 },
    };
    const skyGeo = new THREE.SphereGeometry(620, 36, 22);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.skyMesh.renderOrder = -10;
    this.scene.add(this.skyMesh);

    // Calibrated 4096x4096 directional sunlight
    this.sun = new THREE.DirectionalLight(0xffdfad, 3.25);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.camera.near = 10;
    this.sun.shadow.camera.far = 300;
    this.sun.shadow.camera.left = -105;
    this.sun.shadow.camera.right = 105;
    this.sun.shadow.camera.top = 105;
    this.sun.shadow.camera.bottom = -105;
    this.sun.shadow.bias = -0.00035;
    this.sun.shadow.normalBias = 0.045;
    this.sun.shadow.radius = 2.2;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    // Soft cool sky bounce fill from opposite azimuth (no harsh black shadows)
    this.fillLight = new THREE.DirectionalLight(0xaec6ec, 0.48);
    this.fillLight.position.set(80, 48, -95);
    this.scene.add(this.fillLight);

    this.hemi = new THREE.HemisphereLight(0xbfd4ee, 0x99795a, 0.96);
    this.scene.add(this.hemi);

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmrem.compileEquirectangularShader();

    // Post-processing composer
    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.14, 0.45, 0.92);
    this.composer.addPass(this.bloomPass);

    this.gradePass = new ShaderPass(GRADE_SHADER);
    this.composer.addPass(this.gradePass);

    this.smaaPass = new SMAAPass(w, h);
    this.composer.addPass(this.smaaPass);

    const outputPass = new OutputPass();
    this.composer.addPass(outputPass);

    this.setTimeOfDay(initialTime);
    void this.loadHDRI();
  }

  private async loadHDRI() {
    try {
      const loader = new RGBELoader();
      const hdr = await loader.loadAsync(`${import.meta.env.BASE_URL}assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr`);
      if (this.disposed) {
        hdr.dispose();
        return;
      }
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      const rt = this.pmrem.fromEquirectangular(hdr);
      this.envRT = rt;
      this.scene.environment = rt.texture;
      this.scene.environmentIntensity = 0.72;
      hdr.dispose();
    } catch {
      // Procedural sky lights remain active if HDRI is unavailable
    }
  }

  setTimeOfDay(time: TimeOfDay) {
    const p = TIME_PRESETS[time];
    this.applySolarAngles(p.sunAzDeg, p.sunElDeg, 0.32, 0.0);
    this.renderer.toneMappingExposure = p.exposure;
    this.gradePass.uniforms.uWarmth.value = time === 'vesper' ? 0.08 : time === 'mane' ? 0.055 : 0.025;
  }

  /** Continuous dynamic day/night & weather lighting driver (Fase 3). */
  applySolarAngles(sunAzDeg: number, sunElDeg: number, cloudCover: number, rainIntensity: number) {
    const az = THREE.MathUtils.degToRad(sunAzDeg);
    const el = THREE.MathUtils.degToRad(sunElDeg);
    const dist = 148;
    const dir = new THREE.Vector3(
      Math.cos(el) * Math.sin(az),
      Math.sin(el),
      Math.cos(el) * Math.cos(az),
    ).normalize();

    const dayFactor = THREE.MathUtils.clamp((sunElDeg + 6) / 28, 0, 1);
    const highFactor = THREE.MathUtils.clamp((sunElDeg - 8) / 42, 0, 1);
    const overcast = THREE.MathUtils.clamp(cloudCover * 0.72 + rainIntensity * 0.35, 0, 0.92);

    this.sun.position.copy(dir).multiplyScalar(dist);
    this.sun.target.position.set(0, 6, 12);

    const sunWarm = new THREE.Color(0xffb570).lerp(new THREE.Color(0xfff5e4), highFactor);
    sunWarm.lerp(new THREE.Color(0xa9b3c2), overcast * 0.75);
    this.sun.color.copy(sunWarm);
    this.sun.intensity = (0.18 + dayFactor * 3.45) * (1 - overcast * 0.58);

    const hemiSky = new THREE.Color(0x1f2d48)
      .lerp(new THREE.Color(0xc4daf6), dayFactor)
      .lerp(new THREE.Color(0x8894a6), overcast * 0.75);
    const hemiGround = new THREE.Color(0x1e1915).lerp(new THREE.Color(0xa08566), dayFactor);
    this.hemi.color.copy(hemiSky);
    this.hemi.groundColor.copy(hemiGround);
    this.hemi.intensity = 0.28 + dayFactor * 0.85;

    const zenith = new THREE.Color(0x0b1322)
      .lerp(new THREE.Color(0x2f68a8), dayFactor)
      .lerp(new THREE.Color(0x636e7d), overcast * 0.88);
    const horizon = new THREE.Color(0x182130)
      .lerp(new THREE.Color(0xebb989).lerp(new THREE.Color(0xdfd9cf), highFactor), dayFactor)
      .lerp(new THREE.Color(0x8c95a0), overcast * 0.85);
    const fogCol = horizon.clone().lerp(new THREE.Color(0x12161e), (1 - dayFactor) * 0.8);

    this.fog.color.copy(fogCol);
    this.fog.density = 0.0014 + rainIntensity * 0.0028 + (1 - dayFactor) * 0.0014;

    this.skyUniforms.uSunDir.value.copy(dir);
    this.skyUniforms.uZenith.value.copy(zenith);
    this.skyUniforms.uHorizon.value.copy(horizon);
    this.skyUniforms.uGround.value.setHex(dayFactor > 0.2 ? 0x5c4c3b : 0x100e0c);
    this.skyUniforms.uSunColor.value.copy(sunWarm);
    this.skyUniforms.uHaze.value = 0.35 + (1 - highFactor) * 0.45 + rainIntensity * 0.25;

    this.renderer.toneMappingExposure = 0.88 + dayFactor * 0.16 - rainIntensity * 0.1;
  }

  private postEnabled = true;

  applyGraphicsSettings(shadows: 'high' | 'medium' | 'off', postProcessing: boolean) {
    this.postEnabled = postProcessing;
    if (shadows === 'off') {
      this.sun.castShadow = false;
      this.renderer.shadowMap.enabled = false;
    } else {
      this.renderer.shadowMap.enabled = true;
      this.sun.castShadow = true;
      const size = shadows === 'high' ? 4096 : 2048;
      if (this.sun.shadow.mapSize.x !== size) {
        this.sun.shadow.mapSize.set(size, size);
        this.sun.shadow.map?.dispose();
        this.sun.shadow.map = null;
      }
    }
    this.bloomPass.enabled = postProcessing;
    this.gradePass.enabled = postProcessing;
    if (this.smaaPass) this.smaaPass.enabled = postProcessing;
  }

  getSunDirection(): THREE.Vector3 {
    return this.skyUniforms.uSunDir.value.clone().normalize();
  }

  resize(width: number, height: number) {
    if (this.disposed) return;
    const w = Math.max(320, width);
    const h = Math.max(240, height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
    this.smaaPass?.setSize(w, h);
  }

  render(elapsedSec: number) {
    if (this.disposed) return;
    this.skyUniforms.uTime.value = elapsedSec;
    this.skyMesh.position.copy(this.camera.position);
    if (this.postEnabled) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.skyMesh.geometry.dispose();
    (this.skyMesh.material as THREE.Material).dispose();
    this.envRT?.dispose();
    this.pmrem.dispose();
    this.composer.dispose();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
  }
}

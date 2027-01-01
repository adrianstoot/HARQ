import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface EnvironmentSetupOptions {
  /** Pass `null` to skip HDRI; defaults to local `assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr`. */
  hdriUrl?: string | null;
  exposure?: number;
  shadowMapSize?: 2048 | 4096;
  sunIntensity?: number;
  envIntensity?: number;
}

export interface EnvironmentHandle {
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  setSunAngle: (hourNorm: number) => void;
  dispose: () => void;
}

// Module-level cached HDR decode map keyed by URL so each distinct HDRI loads once per session
const cachedHdrPromises = new Map<string, Promise<THREE.DataTexture>>();
export function loadSharedHdr(url: string): Promise<THREE.DataTexture> {
  let p = cachedHdrPromises.get(url);
  if (!p) {
    p = new RGBELoader().loadAsync(url).catch((err) => {
      cachedHdrPromises.delete(url);
      throw err;
    });
    cachedHdrPromises.set(url, p);
  }
  return p;
}

/**
 * Shared physical Three.js environment setup (decoupled from React):
 * - ACESFilmicToneMapping (exposure 0.92), sRGBColorSpace, PCFSoftShadowMap (2048²)
 * - Real local HDRI/PMREM reflections (cached once per session, fallback to RoomEnvironment)
 * - Calibrated warm solar directional light + sky/ground hemisphere bounce + live solar angle control
 * - Strict DPR cap: Math.min(window.devicePixelRatio, 2)
 */
export function setupPhysicalEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  opts: EnvironmentSetupOptions = {},
): EnvironmentHandle {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.exposure ?? 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  let disposed = false;
  let envRT: THREE.WebGLRenderTarget | null = null;
  const applyFallbackRoom = () => {
    if (disposed) return;
    const room = new RoomEnvironment();
    envRT?.dispose();
    envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    room.dispose();
  };

  // Start immediately with procedural RoomEnvironment so frame 1 is never black,
  // then upgrade seamlessly to real local sky HDRI once cached/loaded.
  applyFallbackRoom();
  const hdrTarget = opts.hdriUrl === undefined
    ? `${import.meta.env.BASE_URL}assets/pantheon/kloofendal_48d_partly_cloudy_puresky.hdr`
    : opts.hdriUrl;

  if (hdrTarget) {
    void loadSharedHdr(hdrTarget)
      .then((hdr) => {
        if (disposed) return;
        hdr.mapping = THREE.EquirectangularReflectionMapping;
        envRT?.dispose();
        envRT = pmrem.fromEquirectangular(hdr);
        scene.environment = envRT.texture;
        if ('environmentIntensity' in scene) {
          (scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity = opts.envIntensity ?? 0.52;
        }
      })
      .catch(() => undefined);
  }

  const shadowSize = opts.shadowMapSize ?? 2048;
  const baseSunIntensity = opts.sunIntensity ?? 2.35;
  const sunLight = new THREE.DirectionalLight(0xfff1dc, baseSunIntensity);
  sunLight.position.set(42, 62, 34);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 260;
  sunLight.shadow.camera.left = -64;
  sunLight.shadow.camera.right = 64;
  sunLight.shadow.camera.top = 64;
  sunLight.shadow.camera.bottom = -64;
  sunLight.shadow.bias = -0.0003;
  sunLight.shadow.normalBias = 0.028;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xbcd0e8, 0x615241, 0.56);
  scene.add(hemiLight);

  const setSunAngle = (hourNorm: number) => {
    const t = Math.max(0.05, Math.min(0.95, hourNorm));
    const elev = Math.sin(t * Math.PI) * 1.18 + 0.14;
    const azim = (t - 0.5) * Math.PI * 1.35 + 0.55;
    const dist = sunLight.position.length() || 72;
    sunLight.position.set(
      Math.cos(elev) * Math.sin(azim) * dist,
      Math.sin(elev) * dist,
      Math.cos(elev) * Math.cos(azim) * dist,
    );
    const warmth = 1 - Math.sin(t * Math.PI);
    sunLight.color.setRGB(1.0, 0.94 - warmth * 0.24, 0.86 - warmth * 0.44);
    sunLight.intensity = baseSunIntensity * (0.72 + Math.sin(t * Math.PI) * 0.42);
    hemiLight.intensity = 0.34 + Math.sin(t * Math.PI) * 0.32;
  };

  return {
    sunLight,
    hemiLight,
    setSunAngle,
    dispose: () => {
      disposed = true;
      scene.remove(sunLight, hemiLight);
      scene.environment = null;
      envRT?.dispose();
      pmrem.dispose();
    },
  };
}

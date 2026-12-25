import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface EnvironmentSetupOptions {
  hdriUrl?: string;
  exposure?: number;
  shadowMapSize?: 2048 | 4096;
  sunIntensity?: number;
}

export interface EnvironmentHandle {
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  dispose: () => void;
}

/**
 * Shared physical Three.js environment setup (decoupled from React):
 * - ACESFilmicToneMapping (exposure 1.05), sRGBColorSpace, PCFSoftShadowMap (2048²)
 * - Shared HDRI/PMREM reflections (fallback to procedural RoomEnvironment if no local .hdr)
 * - Calibrated warm solar directional light + sky/ground hemisphere bounce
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
  renderer.toneMappingExposure = opts.exposure ?? 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  let envRT: THREE.WebGLRenderTarget | null = null;
  const applyFallbackRoom = () => {
    const room = new RoomEnvironment();
    envRT?.dispose();
    envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    room.dispose();
  };

  if (opts.hdriUrl) {
    new RGBELoader().load(
      opts.hdriUrl,
      (hdr) => {
        hdr.mapping = THREE.EquirectangularReflectionMapping;
        envRT?.dispose();
        envRT = pmrem.fromEquirectangular(hdr);
        scene.environment = envRT.texture;
        hdr.dispose();
      },
      undefined,
      () => applyFallbackRoom(),
    );
  } else {
    applyFallbackRoom();
  }

  const shadowSize = opts.shadowMapSize ?? 2048;
  const sunLight = new THREE.DirectionalLight(0xfff1dc, opts.sunIntensity ?? 2.65);
  sunLight.position.set(42, 62, 34);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 220;
  sunLight.shadow.camera.left = -58;
  sunLight.shadow.camera.right = 58;
  sunLight.shadow.camera.top = 58;
  sunLight.shadow.camera.bottom = -58;
  sunLight.shadow.bias = -0.00035;
  sunLight.shadow.normalBias = 0.032;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xbcd0e8, 0x6b5c49, 0.72);
  scene.add(hemiLight);

  return {
    sunLight,
    hemiLight,
    dispose: () => {
      scene.remove(sunLight, hemiLight);
      scene.environment = null;
      envRT?.dispose();
      pmrem.dispose();
    },
  };
}

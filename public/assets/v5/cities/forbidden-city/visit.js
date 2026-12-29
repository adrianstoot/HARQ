// Forbidden City · Beijing — Photorealistic PBR Walking & Aerial Panorama Engine (HARQ).
// Local coordinates: +X = East, +Y = Up, -Z = North.

const places = [
  // Name, north, pitch, east, bearing, elevatedY (null = eye level 1.68m)
  ['Hall of Supreme Harmony · Grand Approach', 90, 0.14, 0, 0, null],
  ['Meridian Gate (Wumen)', 21, 0.27, 0, Math.PI, null],
  ['Golden Water Bridges & Canal', 26, -0.10, -8.5, 0.44, 2.45],
  ['Gate of Supreme Harmony', 33, 0.18, 0, 0, null],
  ['Supreme Harmony Marble Terrace', 124, 0.16, 0, 0, null],
  ['Hall of Central Harmony', 167, 0.17, 0, 0, null],
  ['Hall of Preserving Harmony', 213, 0.19, 0, 0, null],
  ['Gate of Heavenly Purity', 275, 0.08, 0, 0, null],
  ['Palace of Heavenly Purity', 311, 0.25, 0, 0, null],
  ['Hall of Union', 348, 0.18, 0, 0, null],
  ['East Study', 371, 0.15, 23, Math.PI / 2, null],
  ['Palace of Earthly Tranquility', 382, 0.26, 0, 0, null],
  ['Gate of Earthly Tranquility', 416, 0.20, 0, 0, null],
  ['Imperial Garden & Jingshan Vista', 455, 0.11, 8, 0.18, null],
  ['Imperial Aerial Panorama · Beijing Axis', 42, -0.22, -46, 0.24, 38],
  ['Shenwumen, North Moat & Jingshan Hill', 446, -0.16, -54, 0.24, 30],
];

// 4 Physically-calibrated Beijing atmospheric lighting presets
const ATMOSPHERES = {
  golden: {
    sunDir: [-0.62, 0.44, 0.65],
    sunColor: 0xffd79e,
    sunIntensity: 3.15,
    hemiSky: 0xbfd8f5,
    hemiGround: 0x8f6647,
    hemiIntensity: 1.05,
    skyZenith: [0.15, 0.36, 0.68],
    skyHorizon: [0.95, 0.78, 0.58],
    sunGlow: [1.0, 0.66, 0.32],
    fogColor: 0xdccab3,
    fogDensity: 0.00062,
    exposure: 1.06,
    lampEmissive: 0.85,
  },
  dawn: {
    sunDir: [0.76, 0.24, 0.60],
    sunColor: 0xffb382,
    sunIntensity: 2.65,
    hemiSky: 0xb9b8d8,
    hemiGround: 0x7b564b,
    hemiIntensity: 0.92,
    skyZenith: [0.17, 0.24, 0.48],
    skyHorizon: [0.96, 0.68, 0.56],
    sunGlow: [1.0, 0.54, 0.28],
    fogColor: 0xd7b7a9,
    fogDensity: 0.00086,
    exposure: 1.04,
    lampEmissive: 1.65,
  },
  noon: {
    sunDir: [-0.36, 0.80, 0.48],
    sunColor: 0xfff5e4,
    sunIntensity: 3.35,
    hemiSky: 0xcbe4ff,
    hemiGround: 0x998674,
    hemiIntensity: 1.20,
    skyZenith: [0.16, 0.46, 0.84],
    skyHorizon: [0.83, 0.89, 0.95],
    sunGlow: [1.0, 0.92, 0.78],
    fogColor: 0xd5dfea,
    fogDensity: 0.00044,
    exposure: 1.02,
    lampEmissive: 0.25,
  },
  dusk: {
    sunDir: [-0.84, 0.12, -0.52],
    sunColor: 0xff8244,
    sunIntensity: 1.75,
    hemiSky: 0x4b5c8a,
    hemiGround: 0x3b2a26,
    hemiIntensity: 0.68,
    skyZenith: [0.05, 0.09, 0.24],
    skyHorizon: [0.78, 0.40, 0.28],
    sunGlow: [1.0, 0.42, 0.18],
    fogColor: 0x3a3242,
    fogDensity: 0.00078,
    exposure: 1.15,
    lampEmissive: 3.40,
  },
};

function ground(x, n) {
  if (Math.abs(n - 32) < 9 && [-33, -16.5, 0, 16.5, 33].some((c) => Math.abs(x - c) < (c ? 2.8 : 4))) {
    return 0.85 * (1 - ((n - 32) / 9) ** 2);
  }
  if (Math.abs(x) > 36 || n < 110 || n > 286) return 0;
  if (n >= 124 && n <= 272) return 4.2;
  if (Math.abs(x) <= 6 || Math.abs(Math.abs(x) - 22) <= 4) return Math.min(n - 110, 286 - n) * 0.3;
  return 0;
}

function clearPath(x, n) {
  const radius = 0.43;
  return !site.bounds.some(([left, right, south, north]) =>
    x > left - radius && x < right + radius && n > south - radius && n < north + radius,
  );
}

function createPhysicalSkyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(-0.62, 0.44, 0.65).normalize() },
      uZenith: { value: new THREE.Color(0.15, 0.36, 0.68) },
      uHorizon: { value: new THREE.Color(0.95, 0.78, 0.58) },
      uSunGlow: { value: new THREE.Color(1.0, 0.66, 0.32) },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vRay;
      void main() {
        vRay = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uSunGlow;
      uniform float uTime;
      varying vec3 vRay;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float s = 0.0, a = 0.5;
        for (int i = 0; i < 4; i++) {
          s += a * vnoise(p);
          p = p * 2.04 + vec2(17.1, 31.7);
          a *= 0.5;
        }
        return s;
      }

      void main() {
        vec3 dir = normalize(vRay);
        float h = max(0.0, dir.y);
        // Atmospheric Rayleigh horizon-to-zenith gradient + subtle warm ground bounce below horizon
        vec3 col = mix(uHorizon, uZenith, 1.0 - exp(-3.4 * pow(h, 0.85)));
        if (dir.y < 0.0) {
          col = mix(uHorizon, uHorizon * 0.72, clamp(-dir.y * 4.5, 0.0, 1.0));
        }

        // Mie solar halo + crisp solar disc
        float sunCos = max(0.0, dot(dir, normalize(uSunDir)));
        col += uSunGlow * (pow(sunCos, 6.0) * 0.28 + pow(sunCos, 42.0) * 0.65);
        col += vec3(1.0, 0.96, 0.88) * smoothstep(0.9991, 0.99985, sunCos) * 2.4;

        // Soft high-altitude Beijing cirrus cloud veil
        if (dir.y > 0.03) {
          vec2 cloudUv = dir.xz / (dir.y + 0.16) * 0.72 + vec2(uTime * 0.004, -uTime * 0.002);
          float c1 = fbm(cloudUv);
          float c2 = fbm(cloudUv * 2.2 - vec2(uTime * 0.006, 0.0));
          float clouds = smoothstep(0.47, 0.82, c1 * 0.68 + c2 * 0.32) * smoothstep(0.03, 0.26, dir.y) * 0.42;
          vec3 cloudCol = mix(uHorizon * 1.12, vec3(1.0, 0.97, 0.92), 0.45) + uSunGlow * pow(sunCos, 4.0) * 0.35;
          col = mix(col, cloudCol, clouds);
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

async function visit() {
  const canvas = document.getElementById('world');
  const menu = document.getElementById('places');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(0xdccab3, 0.00062);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(56, 1, 0.12, 2300);

  // Physical SkyDome + Live HDR PMREM Generator for authentic PBR reflections on roofs, marble & bronze
  const skyMat = createPhysicalSkyMaterial();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2050, 36, 24), skyMat);
  scene.add(sky);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envSkyMat = createPhysicalSkyMaterial();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), envSkyMat));
  // Subtle warm imperial ground plane inside envScene so downward-facing bronze & eaves pick up golden courtyard bounce
  const envGround = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    new THREE.MeshBasicMaterial({ color: 0x5d4c3b }),
  );
  envGround.rotation.x = -Math.PI / 2;
  envGround.position.y = -4;
  envScene.add(envGround);

  let currentEnvRT = null;

  const sun = new THREE.DirectionalLight(0xffd79e, 3.15);
  sun.castShadow = true;
  const isCoarse = matchMedia('(pointer: coarse)').matches;
  const shadowSize = isCoarse ? 2048 : 4096;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -96, right: 96, top: 96, bottom: -96, near: 4, far: 360 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.048;
  sun.shadow.bias = -0.00028;

  const hemi = new THREE.HemisphereLight(0xbfd8f5, 0x8f6647, 1.05);
  // Subtle warm fill light bouncing up from courtyard paving onto painted Caihua eaves
  const fillLight = new THREE.DirectionalLight(0xf6cfa0, 0.42);
  fillLight.position.set(55, 22, -45);
  scene.add(hemi, sun, sun.target, fillLight);

  const court = await buildCourt(scene, renderer);

  let activeAtmoKey = 'golden';
  let sunVec = new THREE.Vector3(-0.62, 0.44, 0.65).normalize();

  function applyAtmosphere(key) {
    const a = ATMOSPHERES[key] || ATMOSPHERES.golden;
    activeAtmoKey = key;
    sunVec.set(a.sunDir[0], a.sunDir[1], a.sunDir[2]).normalize();

    sun.color.setHex(a.sunColor);
    sun.intensity = a.sunIntensity;
    hemi.color.setHex(a.hemiSky);
    hemi.groundColor.setHex(a.hemiGround);
    hemi.intensity = a.hemiIntensity;
    fog.color.setHex(a.fogColor);
    fog.density = a.fogDensity;
    renderer.toneMappingExposure = a.exposure;

    for (const sm of [skyMat, envSkyMat]) {
      sm.uniforms.uSunDir.value.copy(sunVec);
      sm.uniforms.uZenith.value.setRGB(a.skyZenith[0], a.skyZenith[1], a.skyZenith[2]);
      sm.uniforms.uHorizon.value.setRGB(a.skyHorizon[0], a.skyHorizon[1], a.skyHorizon[2]);
      sm.uniforms.uSunGlow.value.setRGB(a.sunGlow[0], a.sunGlow[1], a.sunGlow[2]);
    }

    // Sync animated water shader & palace silk lantern glow
    const wu = court.waterMat.uniforms;
    wu.uSunDir.value.copy(sunVec);
    wu.uSunColor.value.setHex(a.sunColor);
    wu.uSkyHorizon.value.setRGB(a.skyHorizon[0], a.skyHorizon[1], a.skyHorizon[2]);
    wu.uSkyZenith.value.setRGB(a.skyZenith[0], a.skyZenith[1], a.skyZenith[2]);
    wu.uFogColor.value.setHex(a.fogColor);
    wu.uFogDensity.value = a.fogDensity;
    court.lampMat.emissiveIntensity = a.lampEmissive;

    // Regenerate live HDR PMREM cubemap IBL reflections!
    if (currentEnvRT) currentEnvRT.dispose();
    currentEnvRT = pmrem.fromScene(envScene, 0.035);
    scene.environment = currentEnvRT.texture;

    renderer.shadowMap.needsUpdate = true;
    for (const btn of document.querySelectorAll('[data-atmo]')) {
      btn.classList.toggle('is-active', btn.dataset.atmo === key);
    }
  }

  let x = 0, n = 90, y = 1.68, yaw = 0, pitch = 0.14;
  let flyMode = false;
  let lastShadowX = 1e9, lastShadowN = 1e9;
  let drag = null;
  const keys = new Set();
  const flyBtn = document.getElementById('flyToggle');

  function setFlyMode(enabled) {
    flyMode = enabled;
    if (!flyMode) {
      y = ground(x, n) + 1.68;
    } else if (y < ground(x, n) + 6) {
      y = Math.max(y, ground(x, n) + 18);
    }
    if (flyBtn) {
      flyBtn.classList.toggle('is-active', flyMode);
      flyBtn.setAttribute('aria-pressed', String(flyMode));
    }
  }

  function goTo(index) {
    menu.selectedIndex = (index + places.length) % places.length;
    const [, pn, pp, px = 0, pyaw = 0, elevY = null] = places[menu.selectedIndex];
    x = px;
    n = pn;
    pitch = pp;
    yaw = pyaw;
    if (elevY != null) {
      flyMode = true;
      y = elevY;
    } else {
      flyMode = false;
      y = ground(x, n) + 1.68;
    }
    if (flyBtn) {
      flyBtn.classList.toggle('is-active', flyMode);
      flyBtn.setAttribute('aria-pressed', String(flyMode));
    }
    canvas.focus({ preventScroll: true });
    lastShadowX = 1e9; // force shadow update on jump
  }

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = Math.min(82, Math.max(54, 62 / camera.aspect));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight, false);
  }

  for (const [label] of places) menu.add(new Option(label));
  menu.onchange = () => goTo(menu.selectedIndex);
  for (const [id, delta] of [['prev', -1], ['next', 1]]) {
    const button = document.getElementById(id);
    button.onclick = () => goTo(menu.selectedIndex + delta);
    button.addEventListener('touchend', (event) => {
      if (!event.cancelable) return;
      event.preventDefault();
      const finger = event.changedTouches[0];
      if (document.elementFromPoint(finger.clientX, finger.clientY) === button) button.click();
    }, { passive: false });
  }

  for (const btn of document.querySelectorAll('[data-atmo]')) {
    btn.onclick = () => applyAtmosphere(btn.dataset.atmo);
  }
  if (flyBtn) {
    flyBtn.onclick = () => setFlyMode(!flyMode);
  }

  addEventListener('keydown', (event) => {
    if (event.target === menu) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === 'KeyF') {
      event.preventDefault();
      setFlyMode(!flyMode);
      return;
    }
    if (!/^(Key[WASDQE]|Space|ShiftLeft|ShiftRight|Arrow(Left|Right|Up|Down))$/.test(event.code)) return;
    event.preventDefault();
    keys.add(event.code);
  });
  addEventListener('keyup', (event) => keys.delete(event.code));

  for (const button of document.querySelectorAll('[data-key]')) {
    button.onpointerdown = (event) => {
      button.setPointerCapture(event.pointerId);
      button.classList.add('held');
      keys.add(button.dataset.key);
    };
    button.onlostpointercapture = button.onpointerup = button.onpointercancel = () => {
      keys.delete(button.dataset.key);
      button.classList.remove('held');
    };
  }

  function stopInput() {
    keys.clear();
    drag = null;
    for (const button of document.querySelectorAll('.held')) button.classList.remove('held');
  }
  addEventListener('blur', stopInput);
  document.addEventListener('visibilitychange', stopInput);

  canvas.onpointerdown = (event) => {
    if (drag || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = event;
  };
  canvas.onpointermove = (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    const speed = 3.0 / Math.max(360, Math.min(860, innerWidth));
    yaw -= (event.clientX - drag.clientX) * speed;
    pitch = Math.max(-1.28, Math.min(1.36, pitch + (event.clientY - drag.clientY) * speed));
    drag = event;
  };
  canvas.onlostpointercapture = () => { drag = null; };
  canvas.addEventListener('wheel', (event) => {
    if (!flyMode) return;
    event.preventDefault();
    y = Math.max(2.2, Math.min(165, y + Math.sign(event.deltaY) * 2.8));
  }, { passive: false });

  addEventListener('resize', resize);
  addEventListener('pagehide', (event) => {
    if (!event.persisted) {
      if (currentEnvRT) currentEnvRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    }
  });

  // Expose light diagnostic hook for testing/inspection
  window.__HARQ_FC_API = {
    goTo,
    applyAtmosphere,
    setFlyMode,
    getState: () => ({ x, y, n, yaw, pitch, flyMode, atmo: activeAtmoKey, placesCount: places.length }),
  };

  applyAtmosphere('golden');
  goTo(0);
  resize();
  document.getElementById('status').hidden = true;
  document.getElementById('controls').hidden = false;

  // Smooth continuous 60 FPS animation loop (pauses cleanly when tab hidden)
  let prevTime = performance.now();
  const startTime = prevTime;

  function animate(now) {
    requestAnimationFrame(animate);
    if (document.hidden) {
      prevTime = now;
      return;
    }
    const dt = Math.min(0.1, Math.max(0.001, (now - prevTime) / 1000));
    prevTime = now;
    const elapsed = (now - startTime) / 1000;

    const held = (k) => Number(keys.has(k));
    yaw += (held('ArrowRight') - held('ArrowLeft')) * dt * 1.45;
    const forward = (held('KeyW') || held('ArrowUp')) - (held('KeyS') || held('ArrowDown'));
    const side = held('KeyD') - held('KeyA');
    const vertical = flyMode ? (held('KeyE') || held('Space')) - (held('KeyQ') || held('ShiftLeft') || held('ShiftRight')) : 0;

    if (forward || side || vertical) {
      const moveSpeed = flyMode ? 24.0 : 5.4;
      const horizLen = Math.hypot(forward, side) || 1;
      const dist = dt * moveSpeed / horizLen;
      const dx = (forward * Math.sin(yaw) + side * Math.cos(yaw)) * dist;
      const dn = (forward * Math.cos(yaw) - side * Math.sin(yaw)) * dist;
      if (flyMode) {
        x = Math.max(-420, Math.min(420, x + dx));
        n = Math.max(-240, Math.min(760, n + dn));
        y = Math.max(2.2, Math.min(180, y + vertical * dt * 18.0));
      } else {
        if (clearPath(x + dx, n)) x += dx;
        if (clearPath(x, n + dn)) n += dn;
        y = ground(x, n) + 1.68;
      }
    }

    camera.position.set(x, y, -n);
    camera.rotation.set(pitch, -yaw, 0, 'YXZ');
    sky.position.copy(camera.position);
    skyMat.uniforms.uTime.value = elapsed;

    court.update(camera.position, elapsed);

    // Reposition directional sun shadow frustum smoothly as player walks/flies
    if (Math.hypot(x - lastShadowX, n - lastShadowN) > 22 || !sun.shadow.map) {
      lastShadowX = x;
      lastShadowN = n;
      sun.target.position.set(x, 0, -n);
      sun.position.set(x + sunVec.x * 165, Math.max(24, sunVec.y * 165), -n + sunVec.z * 165);
      sun.target.updateMatrixWorld();
      renderer.shadowMap.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

visit().catch((error) => {
  console.error(error);
  document.getElementById('status').textContent = 'The tour could not load. Check that WebGL 2 is enabled and reopen the city.';
});

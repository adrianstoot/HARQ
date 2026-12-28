// The site uses local east/north coordinates. Three.js looks north along -Z.
const places = [
  // Name, north, pitch, east, bearing
  ['Meridian Gate', 21, .29, 0, Math.PI],
  ['Golden Water Bridges', 8, .10],
  ['Gate of Supreme Harmony', 33, .18],
  ['Hall of Supreme Harmony', 90, .14],
  ['Hall of Central Harmony', 167, .17],
  ['Hall of Preserving Harmony', 213, .19],
  ['Gate of Heavenly Purity', 275, .08],
  ['Palace of Heavenly Purity', 311, .25],
  ['Hall of Union', 348, .18],
  ['East Study', 371, .15, 23, Math.PI / 2],
  ['Palace of Earthly Tranquility', 382, .26],
  ['Gate of Earthly Tranquility', 416, .20],
  ['Imperial Garden', 455, .07, 8, Math.PI / 2]
];

function ground(x, n) {
  if (Math.abs(n - 32) < 9 && [-33, -16.5, 0, 16.5, 33].some(c => Math.abs(x-c) < (c ? 2.8 : 4))) {
    return .85 * (1 - ((n-32)/9)**2);
  }
  if (Math.abs(x) > 36 || n < 110 || n > 286) return 0;
  if (n >= 124 && n <= 272) return 4.2;
  if (Math.abs(x) <= 6 || Math.abs(Math.abs(x)-22) <= 4) return Math.min(n-110, 286-n) * .3;
  return 0;
}

function clearPath(x, n) {
  const radius = .43;
  return !site.bounds.some(([left, right, south, north]) =>
    x > left-radius && x < right+radius && n > south-radius && n < north+radius);
}

async function visit() {
  const canvas = document.getElementById('world');
  const menu = document.getElementById('places');
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf4eee2, 45, 145);
  const camera = new THREE.PerspectiveCamera(59, 1, .06, 170);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 ray;
      void main() {
        vec3 dir = normalize(ray);
        float h = max(0.,dir.y);
        vec3 color = mix(vec3(.957,.933,.886), vec3(.27,.58,.84), 1.-exp(-3.65*h));
        float sun = max(0.,dot(dir, normalize(vec3(-43., 64., 37.))));
        color += vec3(.7,.47,.3) * pow(sun, 30.);
        gl_FragColor = vec4(color,1.);
      }`
  }));
  scene.add(sky);
  const sun = new THREE.DirectionalLight(0xffebc6, 2.5);
  sun.castShadow = true;
  const shadowSize = matchMedia('(pointer: coarse)').matches ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, {left:-65, right:65, top:65, bottom:-65, near:1, far:175});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = .045;
  sun.shadow.bias = -.00022;
  scene.add(new THREE.HemisphereLight(0xe4efff, 0xffe6d3, 1.88), sun, sun.target);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const detail = await buildCourt(scene);
  let x, n, yaw, pitch;
  let previous, frame, drag;
  const keys = new Set();

  function goTo(index) {
    menu.selectedIndex = (index + places.length) % places.length;
    [, n, pitch, x = 0, yaw = 0] = places[menu.selectedIndex];
    canvas.focus({preventScroll: true});
    schedule();
  }

  function draw() {
    camera.position.set(x, ground(x, n) + 1.68, -n);
    camera.rotation.set(pitch, -yaw, 0, 'YXZ');
    sky.position.copy(camera.position);
    detail(camera.position);
    // Keep daylight fixed and update the static shadow map only after a walk.
    if (sun.target.position.distanceTo(camera.position) > 19 || !sun.shadow.map) {
      sun.target.position.set(x, 0, -n);
      sun.position.set(x - 43, 64, 37 - n);
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = Math.min(87, Math.max(58, 65 / camera.aspect));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(1800000 / innerWidth / innerHeight)));
    renderer.setSize(innerWidth, innerHeight, false);
    schedule();
  }

  function tick(now) {
    frame = null;
    const dt = Math.min(.12, Math.max(0, (now - previous) / 1000));
    previous = now;
    const held = key => Number(keys.has(key));
    yaw += (held('ArrowRight') - held('ArrowLeft')) * dt * 1.45;
    const forward = (held('KeyW') || held('ArrowUp')) - (held('KeyS') || held('ArrowDown'));
    const side = held('KeyD') - held('KeyA');
    if (forward || side) {
      const distance = dt * 4.6 / Math.hypot(forward, side);
      const dx = (forward * Math.sin(yaw) + side * Math.cos(yaw)) * distance;
      const dn = (forward * Math.cos(yaw) - side * Math.sin(yaw)) * distance;
      if (clearPath(x + dx, n)) x += dx;
      if (clearPath(x, n + dn)) n += dn;
    }
    draw();
    if (keys.size) frame = requestAnimationFrame(tick);
  }

  // A stationary view should not consume graphics time.
  function schedule() {
    if (frame == null) {
      previous = performance.now() - 16;
      frame = requestAnimationFrame(tick);
    }
  }

  for (const [label] of places) menu.add(new Option(label));
  menu.onchange = () => goTo(menu.selectedIndex);
  for (const [id, delta] of [['prev', -1], ['next', 1]]) {
    const button = document.getElementById(id);
    button.onclick = () => goTo(menu.selectedIndex + delta);
    // Handle a tap directly even when a preceding pan suppresses mouse events.
    button.addEventListener('touchend', event => {
      if (!event.cancelable) return;
      event.preventDefault();
      const finger = event.changedTouches[0];
      if (document.elementFromPoint(finger.clientX, finger.clientY) === button) button.click();
    }, {passive: false});
  }

  addEventListener('keydown', event => {
    if (event.target === menu || !/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(event.code)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    keys.add(event.code);
    schedule();
  });
  addEventListener('keyup', event => keys.delete(event.code));
  for (const button of document.querySelectorAll('[data-key]')) {
    button.onpointerdown = event => {
      button.setPointerCapture(event.pointerId);
      button.classList.add('held');
      keys.add(button.dataset.key);
      schedule();
    };
    button.onlostpointercapture = button.onpointerup = button.onpointercancel = () => {
      keys.delete(button.dataset.key);
      button.classList.remove('held');
    };
  }
  function stop() {
    keys.clear();
    drag = null;
    for (const button of document.querySelectorAll('.held')) button.classList.remove('held');
  }
  addEventListener('blur', stop);
  document.addEventListener('visibilitychange', stop);
  canvas.onpointerdown = event => {
    if (drag || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = event;
  };
  canvas.onpointermove = event => {
    if (drag?.pointerId !== event.pointerId) return;
    const speed = 3.2 / Math.max(360, Math.min(860, innerWidth));
    yaw -= (event.clientX - drag.clientX) * speed;
    pitch = Math.max(-1.25, Math.min(1.38, pitch + (event.clientY - drag.clientY) * speed));
    drag = event;
    schedule();
  };
  canvas.onlostpointercapture = () => { drag = null; };

  addEventListener('resize', resize);
  addEventListener('pagehide', event => {
    if (!event.persisted) renderer.dispose();
  });
  goTo(3);
  resize();
  document.getElementById('status').hidden = true;
  document.getElementById('controls').hidden = false;
}

visit().catch(error => {
  console.error(error);
  document.getElementById('status').textContent = 'The tour could not load. Check that WebGL 2 is enabled and reopen the city.';
});

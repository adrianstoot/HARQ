import {
  WebGLRenderer, OrbitControls, DirectionalLight, HemisphereLight, PerspectiveCamera, Scene,
  PlaneGeometry, Mesh, ShadowMaterial, Spherical, Vector3, ACESFilmicToneMapping, PCFShadowMap,
  GLTFLoader, MeshoptDecoder
} from './vendor.js';

// Lazy, fully local orbit study. Shadows are baked once from a fixed late-afternoon key.
export async function setup(canvas, request, stopRotation) {
  const renderer = new WebGLRenderer({canvas, alpha: true, antialias: true});
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const {scene: city} = await loader.loadAsync('./mobile.glb');
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, .12, 1000);
  const touch = matchMedia('(pointer:coarse)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.15 : 1.5));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffe1bd, 3.5);
  sun.target.position.set(0, 6, -32);
  sun.position.set(-80, 90, 51);
  Object.assign(sun.shadow.camera, {left:-69, right:69, top:72, bottom:-72, near:1, far:243});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(touch ? 1024 : 2048);
  sun.shadow.normalBias = .035;
  sun.shadow.bias = -.000064;
  sun.castShadow = true;
  const ground = new Mesh(new PlaneGeometry(1200,1200), new ShadowMaterial({color:0x303d40, opacity:.22}));
  ground.rotation.x = -Math.PI/2;
  ground.position.y = -1.907;
  ground.receiveShadow = true;
  city.traverse(node => { if (node.isMesh) node.receiveShadow = node.castShadow = true; });
  scene.add(city, ground, sun, sun.target, new HemisphereLight(0xe2edff,0xffe1c2,1.6));

  const controls = new OrbitControls(camera, canvas);
  controls.minPolarAngle = .05;
  controls.maxPolarAngle = Math.PI*.495;
  controls.minDistance = 5;
  controls.maxDistance = 240;
  controls.rotateSpeed = .57;
  controls.zoomSpeed = .82;
  controls.addEventListener('start', stopRotation);
  controls.addEventListener('change', request);
  const vector = new Vector3();
  const spherical = new Spherical();
  let w, h;
  return {
    reset() {
      const narrow = innerWidth < innerHeight;
      controls.target.set(0, 14, narrow ? -8 : -18);
      camera.position.set(narrow ? -21 : -45, narrow ? 24 : 34, narrow ? 94 : 64);
      controls.update();
      request();
    },
    move(x, y, zoom) {
      spherical.setFromVector3(vector.copy(camera.position).sub(controls.target));
      spherical.theta += x * Math.PI / 180;
      spherical.phi -= y * Math.PI / 180;
      spherical.radius /= zoom;
      camera.position.setFromSpherical(spherical).add(controls.target);
      controls.update();
    },
    draw() {
      if (innerWidth !== w || innerHeight !== h) {
        w = innerWidth;
        h = innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      renderer.render(scene, camera);
      return Math.round(controls.getDistance());
    },
  };
}

import * as T from '../three/three.module.js'
import { createPrecinct } from './precinct.js'
import { createCity } from './city.js'

const canvas = document.querySelector('canvas')
const status = document.querySelector('#status')
const tabs = [...document.querySelectorAll('nav button')]
const [plus, minus] = document.querySelectorAll('.zoom button')
const english = /^en/i.test(new URLSearchParams(location.search).get('lang') || '')
if (english) {
  document.documentElement.lang = 'en'
  document.title = 'Sacred precinct of Tenochtitlan · 1519'
  tabs.forEach((b, i) => { b.textContent = ['Templo Mayor', 'Twin shrines', 'Ehecatl', 'City'][i] })
  canvas.ariaLabel = 'Artistic reconstruction of Tenochtitlan in 1519. Rotate with the arrow keys, zoom with plus or minus, select a view with 1 to 4.'
  document.querySelector('nav').ariaLabel = 'Views of the sacred precinct'
  document.querySelector('p').textContent = 'Drag to rotate · Pinch or scroll to zoom'
  plus.ariaLabel = 'Zoom in'
  minus.ariaLabel = 'Zoom out'
  status.textContent = 'Loading the sacred precinct…'
}
const fail = () => {
  status.hidden = false
  status.textContent = english ? 'The 3D view could not load. WebGL 2 is required.' : 'No se pudo cargar la vista 3D. Se necesita WebGL 2.'
}
if (canvas.getContext('webgl2', { alpha: false, antialias: true })) start()
else fail()

function start() {
  const renderer = new T.WebGLRenderer({canvas, antialias:true})
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(49, 1, .6, 2900)
  const target = new T.Vector3()
  const inactive = () => {}
  let ready = false, missed = false, current = 0, pending = 0
  let azimuth, elevation, distance, min, max

  T.DefaultLoadingManager.onError = () => { missed = true; fail() }
  T.DefaultLoadingManager.onLoad = () => {
    if (missed) return
    ready = true
    frame()
    status.hidden = true
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fail() })
  canvas.addEventListener('webglcontextrestored', () => location.reload())

  const sky = new T.TextureLoader().load('./env/sky.webp')
  sky.colorSpace = T.SRGBColorSpace
  sky.wrapS = T.RepeatWrapping
  scene.fog = new T.FogExp2(0xe4cfb4, .002)
  // Match the near-horizon colour to the atmospheric haze over the lake.
  const dome = new T.Mesh(new T.SphereGeometry(1950,32,18), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false,
    uniforms: { clouds: { value: sky }, horizon: { value: scene.fog.color } },
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position, 1.)).xyww;
      }`,
    fragmentShader: `
      varying vec3 ray;
      uniform sampler2D clouds;
      uniform vec3 horizon;
      void main() {
        vec3 d = normalize(ray);
        vec2 uv = vec2(.63 + atan(d.x, -d.z) * .159155, .5 + asin(max(0., d.y)) * .302);
        vec3 skyColour = texture2D(clouds, uv).rgb * 1.15;
        gl_FragColor = vec4(mix(horizon, skyColour, smoothstep(.005, .205, d.y)), 1.);
        #include <colorspace_fragment>
      }`,
  }))
  dome.frustumCulled = false
  dome.renderOrder = -100
  scene.add(dome)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const sun = new T.DirectionalLight(0xffdfb1, 3.04)
  sun.position.set(-177, 229, 140)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {left:-169, right:169, top:172, bottom:-172, near:40, far:650})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -.00012
  sun.shadow.normalBias = .12
  scene.add(sun, new T.HemisphereLight(0xd0e6ff,0xd7b088,1.52))

  // The upstream authors compress the island and reorient the approach.
  // Keep the original geometry in local coordinates for every viewpoint.
  const precinct = createPrecinct(scene, inactive)
  const city = createCity(scene, inactive)
  const water = new T.Mesh(new T.PlaneGeometry(4600,4600), new T.MeshStandardMaterial({
    color:0x427679, roughness:.74, metalness:.16,
  }))
  water.rotation.x = -Math.PI/2
  water.receiveShadow = true
  scene.add(water)

  // Target, azimuth, elevation, distance, closest and farthest radius.
  const stops = [
    [[0, 23, -42], -.34, .33, 148, 84, 336],
    [[0, 50, -56], .11, .13, 69, 33, 139],
    [[-44, 16, 59], Math.PI-.33, .28, 73, 42, 127],
    [[0, 3, 0], -.6, .91, 401, 214, 860],
  ]
  function frame() {
    pending = 0
    if (!ready) return
    scene.fog.density = Math.min(.00245, .405 / distance)
    camera.position.setFromSphericalCoords(distance, Math.PI/2 - elevation, azimuth).add(target)
    camera.lookAt(target)
    city.update(camera.position)
    precinct(3.6, camera.position)
    renderer.render(scene, camera)
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(frame)
  }
  function select(index) {
    current = index
    const [center, a, e, r, near, far] = stops[index]
    target.fromArray(center)
    azimuth = a
    elevation = e
    min = near
    max = far
    distance = Math.min(far, r * Math.min(1.9, Math.max(1, .96 / camera.aspect)))
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
    schedule()
  }
  function resize() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight)
    camera.aspect = w/h
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(1.6, devicePixelRatio, Math.sqrt(1700000/(w*h))))
    renderer.setSize(w,h,false)
    schedule()
  }
  function move(dx = 0, dy = 0, factor = 1) {
    azimuth -= dx
    elevation = T.MathUtils.clamp(elevation + dy, current === 3 ? .32 : .035, 1.51)
    distance = T.MathUtils.clamp(distance * factor, min, max)
    schedule()
  }

  resize()
  select(0)
  addEventListener('resize', resize)
  tabs.forEach((b, i) => b.onclick = () => select(i))
  plus.onclick = () => move(0,0,.81)
  minus.onclick = () => move(0,0,1.24)
  canvas.addEventListener('wheel', e => {
    e.preventDefault()
    move(0,0,Math.exp(T.MathUtils.clamp(e.deltaY*.0015,-.35,.35)))
  }, {passive:false})
  const pointers = new Map()
  function span() {
    const [a,b] = pointers.values()
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }
  canvas.onpointerdown = e => {
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,e)
  }
  canvas.onpointermove = e => {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    const pinch = pointers.size === 2 ? span() : 0
    pointers.set(e.pointerId,e)
    if (pinch) move(0,0,pinch/span())
    else if (pointers.size === 1) move((e.x-prev.x)*.006, (e.y-prev.y)*.005)
  }
  canvas.onlostpointercapture = e => pointers.delete(e.pointerId)
  addEventListener('blur', () => pointers.clear())
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const motion = {
      ArrowLeft:[.09], ArrowRight:[-.09], ArrowUp:[0,.065], ArrowDown:[0,-.065],
      a:[.09], d:[-.09], w:[0,.065], s:[0,-.065],
      '+':[0,0,.9], '=':[0,0,.9], '-':[0,0,1.12],
    }[e.key]
    if (motion) move(...motion)
    else if (/^[1-4]$/.test(e.key)) select(+e.key - 1)
    else if (e.key === 'Home') select(0)
    else return
    e.preventDefault()
  })
}

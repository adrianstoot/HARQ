// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { $, controls } from './hud.js'
import { walker } from './walk.js'
import { railService } from './layout.js'
import { staticVisibility } from './geometry.js'
import { loadImages, materials } from './materials.js'
import { railway } from './railway.js'
import { streets } from './streets.js'
import { signage } from './signs.js'
import { wires } from './wires.js'
import { gardens } from './gardens.js'
import { district } from './district.js'
import { traffic } from './traffic.js'
import { createCrossing } from './crossing.js'
import { createTrain } from './train.js'
import { bay } from './bay.js'
import { film } from './film.js'
import { illuminate, loadProbes } from './lighting.js'
import { soundscape } from './sound.js'

const canvas = $('scene')
const nextFrame = () => new Promise(requestAnimationFrame)
const mobile = matchMedia('(pointer:coarse)').matches

async function main() {
  const renderer = new T.WebGLRenderer({ canvas, alpha: false })
  if (!renderer.extensions.has('EXT_color_buffer_float')) throw new Error('Floating-point colour attachments unavailable')
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.info.autoReset = false
  const world = new T.Scene()
  const camera = new T.PerspectiveCamera(52, innerWidth / innerHeight, .061, 3900)
  const walk = walker(canvas, camera, $('stick'))
  const [images, grid] = await Promise.all([
    loadImages(), loadProbes(), document.fonts.load('700 20px "Shonan JP"', '止まれ'),
  ])
  const m = materials(images)
  const coast = bay(images)
  $('progress').textContent = 'Building the Enoden crossing…'
  await nextFrame()
  world.add(coast.group, streets(m), railway(m), signage(m), wires(m), gardens(m), district(m, images))
  const visibility = staticVisibility(world)
  const crossing = createCrossing({ spill: false })
  crossing.update(0, 0, false, 1)
  world.add(crossing.root)
  $('progress').textContent = 'Lighting the street…'
  await nextFrame()
  const lighting = illuminate(renderer, world, coast, mobile)
  world.add(grid)
  const train = createTrain()
  const highway = traffic()
  world.add(train.root, train.beams, highway.root)
  const filmCamera = film(renderer, world, camera, true)
  const sound = soundscape()
  let simulated = 0, serviceTime = -2.35, lastTime = 0
  let previousX = Infinity
  let sampleTime = 0, samples = 0, scale = 1
  const maxPixels = mobile ? 690_000 : 1_560_000
  function resizeFilm() {
    filmCamera.resize(Math.round(canvas.width * scale), Math.round(canvas.height * scale))
    sampleTime = samples = 0
  }
  function resize() {
    if (!innerWidth || !innerHeight) return
    const ratio = Math.min(devicePixelRatio, 1.65, Math.sqrt(maxPixels / (innerWidth * innerHeight)))
    renderer.setSize(Math.round(innerWidth * ratio), Math.round(innerHeight * ratio), false)
    scale = 1
    resizeFilm()
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', () => { lastTime = 0 })

  function frameBudget(dt) {
    if (!dt || simulated < 1) return
    sampleTime += dt
    samples++
    if (sampleTime < 2.5) return
    const fps = samples / sampleTime
    sampleTime = samples = 0
    const pixels = canvas.width * canvas.height * scale * scale
    const next = fps < 22 && pixels > 370000 ? Math.max(.68, scale - .16) :
      fps > 45 ? Math.min(1, scale + .16) : scale
    if (Math.abs(next - scale) > .01) {
      scale = next
      resizeFilm()
    }
  }

  function tick(dt) {
    simulated += dt
    serviceTime += dt
    const state = railService(serviceTime, train.halfLength)
    const carShadow = highway.update(dt, walk.player)
    walk.update(dt, state, highway.clear)
    visibility(camera)
    crossing.update(simulated, state.closure, state.warning, state.direction)
    train.root.visible = state.visible
    train.root.position.x = state.x
    train.update(simulated, state.direction)
    const dynamic = Math.min(Math.abs(previousX - camera.position.x), Math.abs(state.x - camera.position.x)) < 55
    lighting(camera, dt === 0 || dynamic || carShadow || state.closure > 0)
    previousX = state.x
    coast.update(simulated)
    sound.update(simulated, walk.player, state)
    filmCamera.render(dt, simulated)
  }
  function frame(timestamp) {
    if (!document.hidden) {
      const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, .085) : 0
      frameBudget(dt)
      tick(dt)
      display()
      lastTime = timestamp
    }
    requestAnimationFrame(frame)
  }
  tick(0)
  await nextFrame()
  const display = controls({ canvas, walk, sound })
  display()
  $('boot').hidden = true
  document.body.dataset.ready = 'true'
  requestAnimationFrame(frame)
}

canvas.addEventListener('webglcontextrestored', () => location.reload())
main().catch(error => {
  document.body.dataset.ready = 'error'
  $('progress').textContent = 'Could not load the walk. Check that WebGL 2 and hardware acceleration are available, then reopen the visit.'
  console.error(error)
})

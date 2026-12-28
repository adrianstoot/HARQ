// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import { MathUtils, Vector2 } from './three.js'
import { edge, ground, QUAY, RAMP_X, utilityPoles, viewpoints } from './layout.js'

const { damp, clamp } = MathUtils
const { abs, cos, sin, hypot } = Math
const obstacles = [
  [4.345, 5.297, .38], [-3.76, 6.41, .36], [-3.796, 4.267, .37],
  [4.91, 3.22, .49], [-3.65, -4.18, .61], [3.65, -4.18, .61], [4.45, -4.47, .33],
  [-8.33, -4.38, .35], [18.93, -13.16, .33], [-17.6, -13.52, .32],
  ...utilityPoles.filter(({ x }) => abs(x) < 43).map(({ x, z }) => [x, z, .47]),
  [25.7, -13.286, .4], [-34, -13.286, .4], [4.87, 17.9, .41],
]
for (let i = -2; i <= 2; i++) obstacles.push([i * 20.2 - 8.1, -2.34, .38])

export function canStep(x, z, currentZ, rail) {
  const ax = abs(x), az = abs(z)
  if (ax > 42 || z > 32 || z < -27.81) return false
  if (z > 4.18 && x < -3.57) return false
  if (z > 4.22 && x > 4.78 && (x < 5.62 || z > 5.16)) return false
  if (z > 5.95 && z < 16.88 && abs(x - 3.72) < .36) return false
  if (z > 20.1 && abs(x - 3.72) < .36) return false
  if (z > 2.93 && z < 3.61 && x > edge(z) - .12 && x < 5.98) return false
  // There is a narrow footpath parallel to the railway on both sides.
  if (ax > 2.78 && az < (ax <= 4.91 ? 3.14 : 2.35)) return false
  if (ax < 2.8 && az < 3.05 && (rail.warning || rail.closure > .1 || rail.occupied) && az < abs(currentZ)) return false
  // Reach the strip of dry sand behind the steps from below, but never
  // step off the promenade or through either side of the staircase.
  const offset = abs(x - RAMP_X)
  if (z < QUAY + .52 && z > QUAY - 1.09 && offset > .788) return false
  if (z < QUAY && z > QUAY - 7.34 && offset > .788 && offset < 1.53) return false
  if (abs(z + 13.25) < .32 && ax > 2.48 && ax < 5.57) return false
  for (const [px, pz, r] of obstacles) {
    if ((px - x) ** 2 + (pz - z) ** 2 < r * r) return false
  }
  return true
}

export function walker(canvas, camera, stick) {
  const held = new Set()
  const pad = new Vector2(), speed = new Vector2()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const player = { x: 0, z: 0, yaw: 0, pitch: 0, stride: 0, speed: 0 }
  const look = { yaw: 0, pitch: 0 }
  let footY = 0, roll = 0, elapsed = 0
  let drag = null, joystick = null, guided = 0
  let lastGround = 0

  const reset = () => {
    held.clear()
    pad.set(0, 0)
    drag = joystick = null
    stick.hidden = true
    canvas.classList.remove('drag')
  }
  window.addEventListener('blur', reset)
  document.addEventListener('visibilitychange', reset)
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code.startsWith('Arrow')) e.preventDefault()
    held.add(e.code)
  })
  window.addEventListener('keyup', e => held.delete(e.code))
  const turn = (dx, dy, sensitivity) => {
    look.yaw -= dx * sensitivity
    look.pitch = clamp(look.pitch - dy * sensitivity, -1.395, 1.357)
  }
  canvas.addEventListener('pointerdown', e => {
    canvas.focus({ preventScroll: true })
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    const touch = e.pointerType === 'touch'
    const input = { id: e.pointerId, x: e.clientX, y: e.clientY, touch }
    if (touch && e.clientX < innerWidth * .5) {
      joystick = input
      stick.style.left = `${input.x}px`
      stick.style.top = `${input.y}px`
      stick.firstElementChild.style.transform = 'translate(0,0)'
      stick.hidden = false
    } else {
      drag = input
      canvas.classList.add('drag')
    }
  })
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId === joystick?.id) {
      pad.set(e.clientX - joystick.x, joystick.y - e.clientY).multiplyScalar(1 / 46).clampLength(0, 1)
      stick.firstElementChild.style.transform = `translate(${pad.x * 33}px,${-pad.y * 33}px)`
    } else if (e.pointerId === drag?.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y
      drag.x = e.clientX
      drag.y = e.clientY
      turn(dx, dy, drag.touch ? .0055 : .00363)
    }
  })
  function release(e) {
    if (e.pointerId === joystick?.id) {
      joystick = null
      pad.set(0, 0)
      stick.hidden = true
    }
    if (e.pointerId === drag?.id) {
      canvas.classList.remove('drag')
      drag = null
    }
  }
  canvas.addEventListener('pointercancel', release)
  canvas.addEventListener('lostpointercapture', release)
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('contextmenu', e => e.preventDefault())

  const key = code => Number(held.has(code))
  const fov = () => clamp(52 + (1.62 - camera.aspect) * 21, 48, 77)

  function viewpoint(index) {
    const view = viewpoints[index]
    if (index !== 0 || camera.aspect >= .66) return view
    // Pull back on portrait phones to keep both signal masts in frame.
    const z = view.z + Math.min(7, (.66 / camera.aspect - 1) * 6.3)
    return { ...view, z, yaw: Math.atan2(view.x, z - .95) }
  }

  function setView(preset) {
    const view = typeof preset === 'number' ? viewpoint(preset) : preset
    Object.assign(player, { x: view.x, z: view.z, yaw: view.yaw, pitch: view.pitch, speed: 0 })
    Object.assign(look, { yaw: view.yaw, pitch: view.pitch })
    footY = lastGround = ground(view.x, view.z)
    roll = guided = 0
    speed.set(0, 0)
    reset()
    camera.fov = fov()
    camera.updateProjectionMatrix()
    camera.position.set(player.x, footY + 1.629, player.z)
    camera.rotation.set(view.pitch, view.yaw, 0, 'YXZ')
  }

  function update(dt, rail, clear) {
    elapsed += dt
    const motion = reduced.matches ? 0 : 1
    const run = key('ShiftLeft') || key('ShiftRight') || pad.length() > .97
    const forward = key('KeyW') - key('KeyS') + pad.y
    const strafe = key('KeyD') - key('KeyA') + pad.x
    turn(key('ArrowRight') - key('ArrowLeft'), key('ArrowDown') - key('ArrowUp'), dt * 1.51)
    const diff = look.yaw - player.yaw
    player.yaw = damp(player.yaw, look.yaw, 27, dt)
    player.pitch = damp(player.pitch, look.pitch, 28, dt)
    const yaw = player.yaw
    const scale = (run ? 3.83 : 1.84) / Math.max(1, hypot(forward, strafe))
    speed.x = damp(speed.x, (strafe * cos(yaw) - forward * sin(yaw)) * scale, 10, dt)
    speed.y = damp(speed.y, (-forward * cos(yaw) - strafe * sin(yaw)) * scale, 10, dt)
    // If the alarm starts while the player is between the arms, finish
    // clearing the crossing on the nearest side instead of trapping them.
    if (rail.warning && abs(player.z) < 3.049 && abs(player.x) < 2.8 && !guided) {
      guided = Math.sign(player.z || speed.y || -1)
    }
    if (guided && player.z * guided >= 3.12) guided = 0
    const dx = speed.x * dt, dz = guided ? guided * 2.15 * dt : speed.y * dt
    const canX = canStep(player.x + dx, player.z, player.z, rail) && clear(player.x + dx, player.z)
    if (canX) player.x += dx
    const canZ = canStep(player.x, player.z + dz, player.z, rail) && clear(player.x, player.z + dz)
    if (canZ) player.z += dz
    const travel = hypot(canX ? dx : 0, canZ ? dz : 0)
    player.speed = damp(player.speed, travel / Math.max(.0001, dt), 13, dt)
    player.stride += travel * (run ? 3.12 : 4.08)
    const p = player.stride
    const sway = motion * Math.min(1.48, player.speed / 1.86)
    const y = ground(player.x, player.z)
    const elevation = y - lastGround
    lastGround = y
    footY = damp(footY, y, 18, dt)
    roll = damp(roll, clamp(diff * .104 - strafe * .017, -.047, .047), 8, dt)
    const offset = sin(p) * sway * .033
    const bob = (.035 * sin(2 * p) + .006 * sin(4 * p + .41)) * sway
    const breath = sin(elapsed * 1.48) * .006 * motion
    camera.position.set(player.x + cos(yaw) * offset, footY + 1.629 + bob + breath, player.z - sin(yaw) * offset)
    camera.rotation.set(
      player.pitch + sway * (.0058 * sin(p * 2 + .5) + .0018 * cos(p * 5)) + breath * .14 - elevation * .02 * motion,
      yaw + sway * sin(p + .41) * .005 + motion * sin(elapsed * .65) * .0018,
      roll * motion + sway * .0095 * sin(p) + breath * .25, 'YXZ',
    )
    camera.fov = damp(camera.fov, fov() + sway * 1.79, 7, dt)
    camera.updateProjectionMatrix()
  }

  setView(0)
  return { player, setView, viewpoint, update }
}

import { viewpoints } from './layout.js'

export const $ = id => document.getElementById(id)

export function controls({ canvas, walk, sound }) {
  const hint = $('hint')
  const help = $('help')
  const guide = $('guide')
  const audio = $('sound')
  const hud = $('hud')
  const hideHint = () => { hint.hidden = true }
  function showGuide(value) {
    hideHint()
    guide.hidden = !value
    help.setAttribute('aria-expanded', String(value))
  }
  function go(index) {
    showGuide(false)
    walk.setView(index)
    canvas.focus({ preventScroll: true })
    updateLocation()
  }
  const buttons = viewpoints.map(({name}, index) => {
    const button = document.createElement('button')
    const key = document.createElement('kbd')
    key.textContent = String(index + 1)
    button.append(key, name)
    button.setAttribute('aria-label', name)
    button.setAttribute('aria-keyshortcuts', key.textContent)
    button.onclick = () => go(index)
    $('views').append(button)
    return button
  })
  let lastLocation
  function updateLocation() {
    const p = walk.player
    const here = buttons.findIndex((_, index) => {
      const point = walk.viewpoint(index)
      return Math.hypot(point.x - p.x, point.z - p.z) < 1
    })
    if (here === lastLocation) return
    buttons.forEach((button, index) => {
      if (index === here) button.setAttribute('aria-current', 'location')
      else button.removeAttribute('aria-current')
    })
    lastLocation = here
  }
  help.onclick = () => showGuide(guide.hidden)
  audio.onclick = async () => {
    try {
      audio.setAttribute('aria-pressed', String(await sound.toggle()))
    } catch {
      hint.textContent = 'Sound is unavailable in this browser.'
      hint.hidden = false
      setTimeout(hideHint, 4000)
    }
  }
  canvas.addEventListener('pointerdown', () => showGuide(false))
  window.addEventListener('keydown', e => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
    if (/^Digit[1-4]$/.test(e.code)) go(Number(e.code.slice(-1)) - 1)
    if (e.code === 'KeyM') audio.click()
    if (e.code === 'KeyH') {
      showGuide(false)
      hud.hidden = !hud.hidden
      canvas.focus({ preventScroll: true })
    }
    if (/^Key[WASD]$|^Arrow/.test(e.code)) showGuide(false)
  })
  hud.hidden = false
  setTimeout(hideHint, 10000)
  return updateLocation
}

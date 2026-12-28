import {createView} from './scene.js'

const $ = id => document.getElementById(id)
const english = new URLSearchParams(location.search).get('lang') === 'en'
const t = (es,en) => english ? en : es
document.documentElement.lang = t('es','en')
const stops = [
  ['Escalera Templeman','street',210,0,0,
    t('Las casas se escalonan a ambos lados de la pendiente. Desde aquí, el pasamanos enmarca la vista hacia la bahía.',
      'The houses step down the slope on either side. From here the handrail frames the view towards the bay.')],
  ['Pasaje Gálvez','street',423,0,0,
    t('La escalera desemboca en una curva cerrada. Los muros pintados siguen el giro del pasaje.',
      'At the foot of the stairs, the painted walls follow a sharp bend in the passage.')],
  ['Escalera Fischer','street',517,0,-.13,
    t('La baranda separa la escalera de los niveles inferiores. Fíjate en cómo cambia la altura de las fachadas durante la bajada.',
      'The railing separates the stairs from the lower terraces. Notice how the façades change height as you descend.')],
  ['Plaza Sotomayor','street',979,.77,0,
    t('En el llano, la calle se abre a la plaza. Mira hacia las grúas y gira para comparar la escala de los edificios que rodean este espacio.',
      'On level ground the street opens into a square. Look towards the cranes, then turn to compare the scale of the surrounding buildings.')],
  ['Ascensor Reina Victoria','lift',8,0,0,
    t('La escalera lateral permite ver cómo se cruzan las dos cabinas. Baja unos peldaños y mira hacia arriba para observar la estación superior.',
      'Watch the two cars pass each other from the stairs beside the track. Walk down a few steps and look back up at the upper station.')],
  ['Cerro Alegre','panorama',156,0,0,
    t('En esta vista elevada se distingue la transición entre el tejido de los cerros, las manzanas del llano y el borde portuario.',
      'This elevated viewpoint shows how the hillside neighbourhoods give way to the blocks on the flat ground and the edge of the port.')]
]
const touch = matchMedia('(pointer:coarse)').matches
const hint = touch
  ? t('Arrastra a la izquierda para andar y a la derecha para mirar','Drag left side to walk · Right side to look')
  : t('WASD para caminar · Arrastra para mirar · 1–6 para cambiar de vista','WASD to walk · Drag to look · 1–6 to change view')
$('hint').textContent = hint
$('controls').textContent = hint + (touch ? '.' : t('. Las flechas permiten avanzar, retroceder y girar. Mayús acelera el paso.','. Use the arrows to move and turn. Hold Shift to speed up.'))
$('limits').textContent = t('Interpretación de ammosu. Los edificios, murales, pasarelas y la actividad del puerto son recreaciones.','Interpretation by ammosu. Buildings, murals, walkways and harbour activity are reconstructions.')
$('notices').textContent = t('Créditos','Credits')
$('dataset').textContent = t('Datos','Data')
$('decoder').textContent = t('Lector','Decoder')
for (const [id,label] of Object.entries({
  prev:t('Vista anterior','Previous view'), next:t('Vista siguiente','Next view'),
  info:t('Guía de la visita','Visitor guide'), dusk:t('Atardecer','Dusk'),
  stops:t('Vistas de Valparaíso','Valparaíso viewpoints'),osm:t('Datos y licencias','Data and licences')
})) {
  $(id).title = label
  $(id).setAttribute('aria-label',label)
}
stops.forEach(([name],index) => $('stops').add(new Option(name,index)))
const canvas = $('city')
const held = new Set()
let current = 0, view, drag, pad, time = 0, dusk = false
const clamp = (x,a,b) => Math.min(b,Math.max(a,x))
function reset() {
  held.clear()
  pad = drag = null
  $('stick').hidden = true
  time = 0
}
function panel(show,credits=false) {
  $('hint').hidden = true
  $('guide').hidden = !show
  $('credits').hidden = !credits
  $('info').setAttribute('aria-expanded',String(show))
  $('osm').setAttribute('aria-expanded',String(credits))
  if (show) {
    reset()
    $('guide').scrollTop = credits ? $('guide').scrollHeight : 0
  }
}
function go(i) {
  reset()
  current = (i+stops.length)%stops.length
  const [name,mode,s,yaw,pitch,feature] = stops[current]
  view = {mode,s,yaw,pitch,x:0}
  $('stops').value = String(current)
  $('place').textContent = name
  $('feature').textContent = feature
  panel(false)
  canvas.focus({preventScroll:true})
}
function turn(dx,dy) {
  view.yaw -= dx
  view.pitch = clamp(view.pitch-dy,-1.45,1.7)
}
function navigate(dt) {
  const has = key => Number(held.has(key))
  const forward = Math.max(has('KeyW'),has('ArrowUp')) - Math.max(has('KeyS'),has('ArrowDown')) + (pad?.y||0)
  const side = has('KeyD')-has('KeyA')+(pad?.x||0)
  const step = dt*(has('ShiftLeft')||has('ShiftRight')?6.6:2.1)
  turn((has('ArrowRight')-has('ArrowLeft'))*dt*1.52,0)
  const lift = view.mode==='lift', high = view.mode==='panorama'
  view.s = clamp(view.s+forward*step*(high?6:1),lift?4:32,lift?27.7:high?470:995)
  if (lift) turn(side*dt*1.3,0)
  else view.x = clamp(view.x+side*step*(high?5:1),high?-48:-5,high?48:5)
}
async function start() {
  $('status').textContent = t('Preparando los cerros…','Building the hills…')
  await new Promise(requestAnimationFrame)
  const scene = createView(canvas)
  go(0)
  $('prev').onclick = () => go(current-1)
  $('next').onclick = () => go(current+1)
  $('stops').onchange = e => go(Number(e.target.value))
  $('info').onclick = () => panel($('guide').hidden || !$('credits').hidden)
  $('osm').onclick = () => panel($('credits').hidden,$('credits').hidden)
  $('dusk').onclick = () => {
    dusk = !dusk
    scene.lighting(dusk)
    $('dusk').setAttribute('aria-pressed',String(dusk))
    panel(false)
    canvas.focus({preventScroll:true})
  }
  window.addEventListener('keydown', e => {
    if (e.altKey||e.ctrlKey||e.metaKey||e.target===$('stops')) return
    if (/^Digit[1-6]$/.test(e.code) && !e.repeat) return go(+e.code.slice(-1)-1)
    if (!/^(Key[WASD]|Shift(Left|Right)|Arrow(Up|Down|Left|Right))$/.test(e.code)) return
    if (e.code.startsWith('Arrow')) e.preventDefault()
    panel(false)
    held.add(e.code)
  })
  window.addEventListener('keyup', e => held.delete(e.code))
  window.addEventListener('blur',reset)
  document.addEventListener('visibilitychange',reset)
  canvas.addEventListener('pointerdown', e => {
    if(e.button!==0) return
    panel(false)
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    const touch = e.pointerType==='touch'
    const contact = {id:e.pointerId,x0:e.clientX,y0:e.clientY,touch,x:0,y:0}
    if (touch && e.clientX<innerWidth*.5) {
      pad = contact
      $('stick').style.left = pad.x0+'px'
      $('stick').style.top = pad.y0+'px'
      $('stick').firstChild.style.transform = ''
      $('stick').hidden = false
    } else drag = contact
  })
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId === drag?.id) {
      const rate = drag.touch ? .0055 : .004
      turn((e.clientX-drag.x0)*rate,(e.clientY-drag.y0)*rate)
      drag.x0 = e.clientX
      drag.y0 = e.clientY
    } else if (e.pointerId === pad?.id) {
      const dx = e.clientX-pad.x0, dy = pad.y0-e.clientY
      const length = Math.max(43,Math.hypot(dx,dy))
      pad.x = dx/length
      pad.y = dy/length
      $('stick').firstChild.style.transform = 'translate('+pad.x*30+'px,'+-pad.y*30+'px)'
    }
  })
  function release(e) {
    if (e.pointerId === drag?.id) drag = null
    if (e.pointerId === pad?.id) {
      pad = null
      $('stick').hidden = true
    }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(name,release)
  let previousPose = ''
  function frame(now) {
    if (!document.hidden) {
      const dt = time ? clamp((now-time)/1000,0,.1) : 0
      time = now
      navigate(dt)
      const key=[view.mode,view.s,view.x,view.pitch,view.yaw,dusk,innerWidth,innerHeight].join(':')
      if(previousPose!==key) {
        scene.draw(view,dt)
        previousPose=key
      }
    }
    requestAnimationFrame(frame)
  }
  scene.draw(view,0)
  await new Promise(requestAnimationFrame)
  $('loading').hidden = true
  $('hint').hidden = false
  $('hud').hidden = false
  document.body.dataset.ready='true'
  setTimeout(()=>{$('hint').hidden=true},9500)
  requestAnimationFrame(frame)
}
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  document.body.dataset.ready='error'
  $('status').textContent = t('Se ha interrumpido la imagen. Si no vuelve, abre la visita de nuevo.','The graphics context was lost. Reopen the visit if it does not resume.')
  $('loading').hidden = false
  $('hud').hidden = true
})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
start().catch(e=>{
  $('status').textContent = t('No se pudo cargar la visita. Comprueba WebGL 2 y la aceleración gráfica.','Unable to open the visit. Check WebGL 2 and hardware acceleration.')
  document.body.dataset.ready='error'
  console.error(e)
})

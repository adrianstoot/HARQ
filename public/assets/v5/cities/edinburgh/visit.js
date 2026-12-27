import { panorama } from './panorama.js';

const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const pad = n => String(n).padStart(2, '0');
const en = new URLSearchParams(location.search).get('lang') === 'en';
const t = (es, other) => en ? other : es;
const icon = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
const btn = (id, label, d) => '<button type="button" id="' + id + '" aria-label="' + label +
  '" title="' + label + '">' + icon(d) + '</button>';
const $ = id => document.getElementById(id);

export function visit({title, coords, credit, scenes}) {
  document.documentElement.lang = t('es', 'en');
  const modelIndex = scenes.findIndex(s => s.model);
  const sceneName = scene => en && scene.en || scene.name;
  const stillLabel = t('Encuadre', 'Still');
  const exitLabel = t('Volver al globo', 'Back to globe');
  $('viewer').innerHTML = `
    <div id="world">
      <canvas id="pano" hidden></canvas>
      <canvas id="orbit" hidden></canvas>
      <img id="still" alt="" draggable="false" hidden>
    </div>
    <button id="back" class="glass">${icon('M20 12H4M11 5l-7 7 7 7')}${exitLabel}</button>
    <div id="status" role="status" class="glass" hidden></div>
    <section id="details" aria-live="polite">
      <div id="label"></div>
      <h1></h1>
      <div id="measure"></div>
      <div id="credit">${credit} · CC BY 4.0 · © OpenStreetMap</div>
    </section>
    <div id="tools" class="glass">
      ${btn('in', t('Acercar','Zoom in'), 'M5 12h14M12 5v14')}
      ${btn('out', t('Alejar','Zoom out'), 'M5 12h14')}
      ${btn('home', t('Restablecer vista','Reset view'), 'M4 10a8 8 0 1 1 2 8M4 4v6h6')}
      ${btn('turn', t('Giro automático','Auto rotate'), 'M8 16C-4 14 0 7 12 7c14 0 14 9 2 9m3-4-4 4 4 4')}
    </div>
    <nav id="dock">
      <div class="glass" id="steps">
        ${btn('prev', t('Anterior','Previous'), 'M15 5l-7 7 7 7')}
        <select id="picker" aria-label="${t('Vistas', 'Views')}"></select>
        ${btn('next', t('Siguiente','Next'), 'M9 5l7 7-7 7')}
      </div>
      <button id="jump"></button>
    </nav>`;

  const world = $('world'), picker = $('picker'), status = $('status'), still = $('still');
  const orbit = $('orbit'), pano = $('pano'), jump = $('jump'), turn = $('turn');
  const isEmbedded = parent !== window;
  $('back').hidden = isEmbedded;
  const back = () => {
    if (isEmbedded) parent.postMessage({type:'harq:exit-city'}, location.origin);
    else location.href = '../../../../#/globo';
  };
  $('back').onclick = back;

  scenes.forEach((s, i) => {
    const prefix = s.model ? '3D' : s.still ? s.lens : '360°';
    picker.add(new Option(prefix + ' · ' + sceneName(s), i));
  });
  const shader = panorama(pano, Boolean(scenes[0].cube));
  const pointers = new Map();
  let selected = -1, generation = 0, mode, model, opening;
  let yaw = 0, pitch = 0, fov = 70, scale = 1, dx = 0, dy = 0, auto = false, previousTime = 0;
  let frame = 0;
  function paint(time) {
    frame = 0;
    const step = previousTime ? Math.min(60, time - previousTime) * .006 : 0;
    previousTime = time;
    let measure = '';
    if (mode === 'pano') {
      if (auto) yaw += step;
      measure = 'FOV ' + shader.draw(yaw, pitch, fov) + '° · ' + t('Incl.', 'Tilt') + ' ' + Math.round(pitch) + '°';
    } else if (mode === 'still') {
      dx = clamp(dx, -innerWidth*(scale-1)/2, innerWidth*(scale-1)/2);
      dy = clamp(dy, -innerHeight*(scale-1)/2, innerHeight*(scale-1)/2);
      still.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')';
      measure = scenes[selected].lens + ' · ' + scale.toFixed(1) + '×';
    } else if (mode === 'model') {
      if (auto) model.move(step, 0, 1);
      measure = model.draw() + ' m · ' + t('Órbita', 'Orbit');
    }
    $('measure').textContent = coords + (measure ? '  /  ' + measure : '');
    if (auto) request();
  }
  function request() { if (!frame) frame = requestAnimationFrame(paint); }
  function rotate(value) {
    auto = value;
    previousTime = 0;
    turn.setAttribute('aria-pressed', String(auto));
    request();
  }
  function reset() {
    rotate(false);
    const scene = scenes[selected];
    yaw = scene.yaw || 0; pitch = scene.pitch || 0; fov = scene.fov || 70;
    scale = 1; dx = dy = 0;
    if (mode === 'model') model.reset();
  }
  function move(x, y, zoom = 1) {
    rotate(false);
    if (mode === 'pano') {
      yaw += x * fov / 70;
      pitch = clamp(pitch + y * fov / 70, -89, 89);
      fov = clamp(fov / zoom, 19, 110);
    } else if (mode === 'still') {
      scale = clamp(scale * zoom, 1, 5);
      dx -= x * 8; dy += y * 8;
    } else if (mode === 'model') model.move(x, y, zoom);
  }

  async function show(index) {
    const epoch = ++generation;
    const current = () => epoch === generation;
    selected = (index + scenes.length) % scenes.length;
    const s = scenes[selected];
    picker.value = selected;
    mode = 'loading';
    reset();
    status.hidden = false;
    status.textContent = s.model ? t('Cargando modelo 3D…', 'Loading 3D model…') : t('Cargando…', 'Loading…');
    const type = s.model ? '3D' : s.still ? stillLabel : '360°';
    $('label').textContent = title + '  /  ' + type + '  ·  ' + pad(selected + 1) + ' / ' + pad(scenes.length);
    document.querySelector('h1').textContent = sceneName(s);
    jump.textContent = modelIndex >= 0 ? (s.model ? '360°' : '3D') : (s.still ? '360°' : t('Galería','Gallery'));
    jump.onclick = () => show(s.model || s.still ? 0 : (modelIndex >= 0 ? modelIndex : 2));
    $('tools').hidden = true;
    try {
      if (s.model) {
        opening ||= s.model().then(mod => mod.setup(orbit, request, () => rotate(false)));
        model = await opening;
        if (!current()) return;
        mode = 'model';
        model.reset();
      } else if (s.still) {
        const image = new Image();
        image.src = './' + s.still;
        await image.decode();
        if (!current()) return;
        still.src = image.src;
        still.alt = sceneName(s);
        mode = 'still';
      } else {
        if (!shader) throw Error('WebGL');
        await shader.set(s, current);
        if (!current()) return;
        mode = 'pano';
      }
      status.hidden = true;
      $('tools').hidden = false;
    } catch (error) {
      if (s.model) opening = undefined;
      if (!current()) return;
      still.src = s.cube ? './' + s.cube + '-f.jpg' : './portada.jpg';
      still.alt = sceneName(s);
      mode = 'fallback';
      status.textContent = t('Vista previa · Vista interactiva no disponible', 'Preview · Interactive view unavailable');
    }
    orbit.hidden = mode !== 'model';
    world.classList.toggle('model', !orbit.hidden);
    still.hidden = mode !== 'still' && mode !== 'fallback';
    pano.hidden = mode !== 'pano';
    turn.hidden = mode === 'still';
    request();
  }
  $('prev').onclick = () => show(selected - 1);
  $('next').onclick = () => show(selected + 1);
  picker.onchange = () => show(Number(picker.value));
  $('in').onclick = () => move(0,0,1.28);
  $('out').onclick = () => move(0,0,1/1.28);
  $('home').onclick = reset;
  turn.onclick = () => rotate(!auto);
  const distance = () => {
    const [a,b] = pointers.values();
    return Math.hypot(a.x-b.x,a.y-b.y) || 1;
  };
  world.onpointerdown = e => {
    if (mode === 'model') return;
    rotate(false);
    world.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
  };
  world.onpointermove = e => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const before = pointers.size === 2 ? distance() : null;
    pointers.set(e.pointerId, e);
    if (before) move(0,0,distance()/before);
    else move((p.x-e.x)*.13, (e.y-p.y)*.13);
  };
  world.onlostpointercapture = e => pointers.delete(e.pointerId);
  world.onwheel = e => {
    if (mode === 'model') return;
    e.preventDefault();
    move(0,0,Math.exp(clamp(-e.deltaY*.0015,-.35,.35)));
  };
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') return back();
    if (e.target === picker || e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key.toLowerCase();
    const actions = {
      arrowleft: [-5,0], a: [-5,0], arrowright: [5,0], d: [5,0],
      arrowup: [0,5], w: [0,5], arrowdown: [0,-5], s: [0,-5],
      '+': [0,0,1.2], '-': [0,0,1/1.2]
    };
    if (Object.hasOwn(actions,key)) { e.preventDefault(); move(...actions[key]); }
  });
  window.addEventListener('resize', request);
  show(0);
}

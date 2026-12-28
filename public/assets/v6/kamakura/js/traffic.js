// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { RoundedBoxGeometry } from './three.js'
import { Batch, PI, abs, surface, paintedTexture } from './geometry.js'
import { STREET } from './layout.js'

function wheelCover() {
  const map = paintedTexture(256, 256, c => {
    c.translate(128, 128)
    function disc(radius, color) {
      c.beginPath()
      c.arc(0, 0, radius, 0, 2 * PI)
      c.fillStyle = color
      c.fill()
    }
    disc(128, '#595853')
    disc(122, '#b1b5ae')
    disc(112, '#292b29')
    disc(94, '#4c4a45')
    for (let i = 0; i < 10; i++) {
      c.rotate(PI / 5)
      c.fillStyle = '#9d9f9c'
      c.fillRect(33, -13, 82, 26)
      c.fillStyle = '#d3d2c6'
      c.fillRect(38, -11, 78, 6)
    }
    disc(47, '#b2b4b1')
    disc(21, '#585b5a')
    disc(15, '#cccdc5')
    for (let i = 0; i < 5; i++) {
      c.rotate(.4 * PI)
      c.translate(34, 0)
      disc(8, '#353533')
      disc(5, '#a5a398')
      c.translate(-34, 0)
    }
  })
  map.center.set(.5, .5)
  return map
}

function vehicle(color, wagon, board, plate) {
  const b = new Batch('国道134号')
  const enamel = surface(.262, .41)
  const rubber = surface(.78, .06)
  const glass = surface(.107, .54, {
    envMapIntensity: 1.94, transparent: true, opacity: .739, side: T.DoubleSide, depthWrite: false,
  }, 0, false)
  const lens = surface(.185, .32, { emissive: 0xe9e0bc, emissiveIntensity: .54 })
  const rim = surface(.235, .71)
  const hub = wheelCover()
  const spokes = surface(.325, .37, { map: hub, side: T.DoubleSide }, 0, false)
  const disc = new T.CircleGeometry(.196, 24)
  const arch = new T.TorusGeometry(.338, .032, 5, 22, PI)
  const dark = 0x1d1d1d
  const frame = 0xadaeab
  const half = wagon ? 2.17 : 1.69
  const width = wagon ? .853 : .737
  const roof = wagon ? 1.478 : 1.695
  const base = wagon ? .921 : 1.026
  function round(mat, color, center, size, radius) {
    b.geom(mat, color, new RoundedBoxGeometry(...size, 1, radius), center)
  }
  round(enamel, color, [0, (base + .184) * .5, 0], [half * 2, base - .184, width * 2], .159)
  round(rubber, dark, [0, .261, 0], [half * 2 - .068, .169, width * 2 + .026], .059)
  const rear = -half + .091, front = half - (wagon ? 1.038 : .458)
  const inset = wagon ? .645 : .362
  const high = front - inset
  const low = rear + .177
  const top = width - .117
  const belt = base - .064
  round(enamel, board ? 0xede6d4 : color, [(high + low) / 2, roof, 0], [high - low + .137, .139, 2 * top + .134], .066)
  // Visors, dashboard, steering wheel and the dark silhouette of the driver.
  round(rubber, dark, [front - .115, base - .029, 0], [.505, .137, width * 2 - .142], .052)
  b.geom(rubber, 0x241f1d, new T.TorusGeometry(.171, .021, 5, 22),
    [high - .085, base + .052, .34], [1, 1, 1], [0, PI / 2, -.52, 'ZXY'])
  const chair = high - .66
  const head = chair + .214, skin = 0x8a654e, shirt = 0x383f44
  b.ball(rubber, shirt, [chair + .172, base + .057, .336], [.126, .212, .214])
  b.ball(rubber, skin, [head, base + .35, .336], [.103, .146, .089])
  b.ball(rubber, skin, [head + .094, base + .331, .336], [.026, .028, .017])
  b.ball(rubber, 0x272323, [head - .029, base + .413, .336], [.122, .107, .103])
  b.bar(rubber, skin, [head - .037, base + .184, .336], [head, base + .29, .336], .062)
  b.box(rubber, 0x171917, [head + .089, base + .362, .336], [.037, .033, .168])
  for (const s of [-1, 1]) {
    const side = .339 + s * .176
    const elbow = [head + .14, base, side]
    const hand = [high - .058, base + .107, side]
    b.bar(rubber, shirt, [head - .064, base + .15, side], elbow, .074, .054)
    b.bar(rubber, shirt, elbow, hand, .055, .042)
    b.ball(rubber, skin, hand, [.056, .035, .031])
    b.ball(rubber, skin, [head, base + .321, .336 + s * .091], [.017, .028, .012])
  }
  b.box(rubber, 0x302c26, [high - .08, roof - .153, 0], [.064, .074, .208])
  b.box(rubber, 0x302c26, [high - .08, roof - .073, 0], [.034, .09, .031])
  // Tapered pillars of the greenhouse carry highlights from the sea.
  for (const s of [-1, 1]) {
    const a = [rear, belt, s * (width - .041)], d = [front, belt, s * (width - .041)]
    const q = [low, roof, s * top], r = [high, roof, s * top]
    if (s === 1) b.quad(glass, 0x31424c, a, d, r, q)
    else b.quad(glass, 0x39454a, d, a, q, r)
    b.bar(enamel, color, a, q, .073, .06)
    b.bar(enamel, color, d, r, .047, .041)
    b.bar(rubber, dark, a, d, .038)
    b.bar(rim, frame, [rear, belt + .036, s * (width - .012)], [front, belt + .036, s * (width - .012)], .012)
    b.bar(rubber, dark, q, r, .043)
    round(rubber, 0x353336, [chair, base + .064, s * .346], [.178, .391, .437], .062)
    round(rubber, 0x333234, [chair, base + .334, s * .346], [.147, .216, .246], .067)
    b.box(rubber, 0x35332f, [high - .144, roof - .082, s * .342], [.146, .057, .412])
    b.box(rubber, dark, [-.021, .304, width * s], [2 * half - .39, .081, .032])
    b.box(rim, frame, [-.041, .44, width * s], [2 * half - .575, .014, .027])
    for (const u of [rear + .676, high - .795]) {
      b.bar(rubber, 0x24272a, [u, belt, s * (width - .028)], [u, roof, s * top], .054)
      b.box(rubber, 0x413f3c, [u, base - .328, s * width], [.011, .583, .012])
      round(rubber, 0x3c3c39, [u + .167, base - .16, s * width], [.17, .059, .023], .011)
      round(rim, 0xbbbdb9, [u + .167, base - .148, s * (width + .018)], [.169, .027, .034], .012)
    }
    const side = s * (width + .089)
    b.bar(rubber, dark, [front - .19, belt, s * (width - .072)], [front - .24, belt + .1, side], .029)
    b.ball(enamel, color, [front - .231, belt + .13, side], [.077, .062, .119])
    for (const k of [-1, 1]) {
      const x = (half - (wagon ? .814 : .53)) * k
      const z = width * s
      b.geom(rubber, 0x302f2f, arch, [x, .302, z])
      b.bar(rubber, 0x121315, [x, .321, z - s * .137], [x, .321, z + s * .025], .317, .317, 24)
      b.bar(rubber, 0x20211f, [x, .302, z - s * .09], [x, .302, z + s * .064], .3, .3, 24)
      b.geom(spokes, 0xffffff, disc, [x, .302, z + s * .069])
    }
    const lamp = s * width * .66
    round(rim, 0x555450, [half - .027, base - .225, lamp], [.124, .175, .35], .046)
    round(lens, 0x999a97, [half + .026, base - .224, lamp], [.038, .119, .276], .016)
    b.bar(lens, 0xdee7e7, [half + .044, base - .217, lamp], [half + .061, base - .217, lamp], .054, .052, 18)
    round(enamel, 0xa31912, [.013 - half, base - .227, .763 * width * s], [.092, .302, .151], .043)
    round(enamel, 0xe7982d, [half + .007, base - .216, .825 * width * s], [.083, .091, .054], .024)
    b.bar(rubber, dark, [front - .06, base + .058, lamp * .3], [front - .073, base + .086, lamp * 1.244], .011)
  }
  b.quad(glass, 0x49555f, [front, belt, width], [front, belt, -width], [high, roof, -top], [high, roof, top])
  b.quad(glass, 0x393735, [rear, belt, -width], [rear, belt, width], [low, roof, top], [low, roof, -top])
  round(rubber, 0x1c1b19, [half - .005, base - .258, 0], [.054, .196, width - .112], .034)
  for (let i = 0; i < 4; i++) b.box(rim, frame, [half + .025, base - .306 + .041 * i, 0], [.024, .016, width - .119])
  for (const k of [-1, 1]) {
    round(rubber, 0x212124, [(half - .018) * k, .414, 0], [.121, .163, width * 1.84], .035)
    round(enamel, color, [(half - .013) * k, .546, 0], [.105, .104, width * 1.87], .04)
    b.box(rim, frame, [(half + .028) * k, .337, 0], [.036, .022, width * 1.69])
  }
  const tag = surface(.326, .18, { map: paintedTexture(256, 128, c => {
    c.fillStyle = wagon ? '#f6f5e5' : '#ffca30'
    c.fillRect(0, 0, 256, 128)
    c.fillStyle = '#183320'
    c.font = 'bold 27px "Hiragino Kaku Gothic ProN","Shonan JP",sans-serif'
    c.fillText('湘南  580', 63, 36)
    c.font = 'bold 72px Arial'
    c.fillText(plate, 33, 107)
  }) })
  for (const s of [-1, 1]) {
    b.geom(tag, 0xffffff, new T.PlaneGeometry(.341, .166), [(half + .061) * s, .443, 0], [1, 1, 1], [0, s * PI / 2, 0])
  }
  if (board) {
    for (const x of [-.823, .438]) {
      b.box(rubber, dark, [x, roof + .133, 0], [.064, .102, width * 1.571])
      for (const s of [-1, 1]) b.box(rubber, dark, [x, roof + .098, s * width * .69], [.213, .141, .108])
    }
    b.ball(enamel, 0xf7eaba, [-.215, roof + .209, .031], [1.527, .082, .314])
    for (const x of [-.823, .438]) b.box(rubber, 0x795535, [x, roof + .225, 0], [.028, .135, .574])
  }
  const contact = new T.MeshBasicMaterial({
    map: paintedTexture(128, 64, c => {
      c.filter = 'blur(6px)'
      c.fillStyle = '#110e0cda'
      c.fillRect(15, 11, 98, 42)
    }), transparent: true, depthWrite: false,
  })
  contact.userData.cast = false
  b.geom(contact, 0xffffff, new T.PlaneGeometry(2.36 * half, 2.64 * width), [0, .014, 0], [1, 1, 1], [-PI / 2, 0, 0])
  return { car: b.finish(), hub, half }
}

export function traffic() {
  // Left-hand traffic. Maintain headway and yield to people crossing the road.
  const root = new T.Group()
  const cars = [
    [-49, 1, 8.96, 0x719791, false, true, '71-34'],
    [103, 1, 9.04, 0x404650, true, false, '26-65'],
    [91, -1, 9.65, 0xd4d3c7, true, false, '51-02'],
    [-74, -1, 9.53, 0xe8e2d4, false, false, '38-72'],
  ].map(([initialX, dir, speed, ...spec]) => {
    const { car, hub, half } = vehicle(...spec)
    car.position.set(initialX, STREET, dir > 0 ? -10.715 : -7.19)
    if (dir < 0) car.rotation.y = PI
    root.add(car)
    return { car, hub, initialX, dir, desired: speed, speed, half }
  })
  function seek(t) {
    for (const v of cars) {
      const progress = v.initialX + v.dir * v.desired * t
      v.car.position.x = T.MathUtils.euclideanModulo(progress + 150, 300) - 150
      v.speed = v.desired
    }
  }
  function update(dt, player) {
    let movingShadow = false
    for (const vehicle of cars) {
      const { car, dir, desired, half } = vehicle
      const p = car.position
      const distance = (player.x - p.x) * dir
      let space = Infinity
      if (abs(player.z - p.z) < 2.42 && distance > 0) space = distance - half - 1.84
      for (const other of cars) {
        const gap = (other.car.position.x - p.x) * dir
        if (other.dir === dir && gap > 0) space = Math.min(space, gap - half - other.half - 3.17)
      }
      const speed = Math.min(desired, Math.sqrt(9.6 * Math.max(0, space)))
      vehicle.speed = Math.min(speed, vehicle.speed + dt * 3.3)
      p.x += dir * dt * vehicle.speed
      vehicle.hub.rotation = -dir * p.x / .3
      if (p.x * dir > 150) p.x -= dir * 300
      if (abs(p.x - player.x) < 39) movingShadow = true
    }
    return movingShadow
  }
  const clear = (x, z) => cars.every(({ car, half }) =>
    abs(x - car.position.x) > half + .31 || abs(z - car.position.z) > 1.22)
  return { root, update, clear, seek }
}

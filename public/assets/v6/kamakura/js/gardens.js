// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { Batch, PI, random, tint, sin, cos, sqrt, paintedTexture, surface, v } from './geometry.js'
import { slope } from './layout.js'
import { leftWall, wallHeight } from './streets.js'

// Draw a spray of branching stems, not a photo of an entire tree. Each
// cluster contains intersecting sprays with different angles and leaf sizes.
function foliage() {
  const rand = random(1349)
  const map = paintedTexture(512, 512, c => {
    function leaf(x, y, angle, w, length) {
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      const light = Math.round(rand(92, 248))
      c.fillStyle = `rgb(${light},${light},${Math.floor(light * .78)})`
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(-w, -length * .32, -w * .53, -length * .83, 0, -length)
      c.bezierCurveTo(w * .4, -length * .76, w * 1.02, -length * .56, 0, 0)
      c.fill()
      c.fillStyle = '#312a173c'
      c.fillRect(-.6, -.83 * length, 1.24, .78 * length)
      c.restore()
    }
    function sprig(x, y, a, len, depth) {
      const start = a
      for (let i = 0; i < 7; i++) {
        a = start + rand(-.23, .23)
        const dx = sin(a) * len / 7, dy = -cos(a) * len / 7
        c.beginPath()
        c.moveTo(x, y)
        x += dx
        y += dy
        c.lineTo(x, y)
        c.lineWidth = (depth + 1) * 1.6
        c.strokeStyle = '#83734a'
        c.stroke()
        const sign = i % 2 ? 1 : -1
        const th = a + sign * rand(.42, 1.23)
        if (depth && i % 3 !== 0) sprig(x, y, th, len * rand(.38, .73), depth - 1)
        else {
          leaf(x, y, th, rand(7, 14), rand(22, 49))
          if (i > 2) leaf(x, y, a - sign * .7, rand(6, 15), rand(20, 38))
        }
      }
    }
    for (let i = 0; i < 5; i++) sprig(256, 306, i * 1.26, rand(104, 171), 2)
  })
  const m = surface(.79, 0, {
    map, alphaTest: .38, side: T.DoubleSide, alphaToCoverage: true,
  })
  m.name = '照葉樹'
  m.onBeforeCompile = shader => {
    // A small transmitted lobe on the thin leaves keeps their backlit edges.
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', /* glsl */`
      outgoingLight += diffuseColor.rgb * vec3(.233,.197,.061);
      #include <opaque_fragment>
    `)
  }
  return m
}

const leafCard = new T.PlaneGeometry(1, 1, 2, 2)
const normal = leafCard.attributes.normal
const pos = leafCard.attributes.position
for (let i = 0; i < normal.count; i++) {
  const x = pos.getX(i), y = pos.getY(i)
  pos.setZ(i, -.51 * (x * x + y * y))
  const n = v(1.4 * x, 1.4 * y + .33, 1).normalize()
  normal.setXYZ(i, n.x, n.y, n.z)
}
const clump = new T.IcosahedronGeometry(1, 1)

function planter(b, m, seed) {
  const rand = random(seed)
  const greenery = [0x526538, 0x687a3c, 0x42603c, 0x787e44, 0x405635]
  function bush(x, y, z, w, h, d, quantity = 27, color = greenery[Math.floor(rand(0, greenery.length))]) {
    b.geom(m.matte, tint(color, .18), clump, [x, y, z], [w * .68, h * .62, d * .68], [0, rand(0, 3), 0])
    const scale = Math.max(w, d, h) * (quantity < 15 ? 1.51 : .96)
    for (let i = 0; i < quantity; i++) {
      const a = rand(-.27, .27) + i * 2.399964
      const t = rand(-.86, 1)
      const r = sqrt(1 - t * t)
      const dx = r * sin(a), dz = r * cos(a)
      const size = scale * rand(.64, 1.31)
      const col = tint(color, rand(.64, 1.28) * (1.01 + .7 * t - .19 * dz))
      b.geom(m.leaves, col, leafCard, [x + w * dx * .83, y + h * t * .89, z + d * dz * .87],
        [size, size * rand(.79, 1.24), size], [-Math.asin(t) + rand(-.66, .44), a + rand(-.6, .6), rand(-PI, PI), 'YXZ'])
    }
  }

  function tree(x, y, z, height, size, count, pine = false) {
    const lean = rand(-.28, .3) * height
    const bark = pine ? 0x4b3625 : 0x635844
    const crown = pine ? 0x40562e : 0x697d37
    const a = [x, y - .12, z]
    const k = [x + lean * .3, y + height * .41, z + .17]
    const p = [x + lean, y + height * .78, z - .03]
    b.bar(m.rubber, bark, a, k, height * .037, height * .027)
    b.bar(m.rubber, bark, k, p, height * .029, height * .017)
    for (let i = 0; i < count; i++) {
      const t = i / count
      const a = rand(-.31, .31) + 2.39996 * i
      const r = size * rand(.5, 1.1) * (1 - t * .54)
      const from = i < .46 * count ? k : p
      const to = [p[0] + r * sin(a), y + height * (.55 + .473 * t), p[2] + r * cos(a)]
      const mid = [from[0] + r * sin(a) * .56, (from[1] + to[1]) * .5 - .182, from[2] + r * cos(a) * .42]
      b.bar(m.rubber, bark, from, mid, height * .017, .038, 6)
      b.bar(m.rubber, bark, mid, to, .044, .02, 6)
      bush(...to, size * .55, size * (pine ? .216 : .521), size * .53, 14, tint(crown, .75 + t * .45))
    }
  }

  function grass(x, y, z, h, spread, count, color) {
    for (let i = 0; i < count; i++) {
      const a = rand(-PI, PI), r = rand(0, spread)
      const l = h * rand(.42, 1.28)
      const w = Math.min(.021, .057 * l) * rand(.57, 1.4)
      const dx = sin(a), dz = cos(a)
      const point = (s, w, dh) => [x + dx * (r + s * l) + dz * w, y + l * dh, z + dz * (r + s * l) - dx * w]
      const lower = tint(color, rand(.16, .37)), top = tint(color, rand(.8, 1.38))
      const t = rand(.2, .8)
      const u = point(t * .3, -w * .71, .68), v = point(t * .3, w * .71, .68)
      b.quad(m.grass, [lower, lower, top, top], point(0, -w, -.05), point(0, w, -.05), v, u)
      b.quad(m.grass, top, u, v, point(t, .0001, 1.23 - .51 * t), point(t, -.0001, 1.23 - .51 * t))
    }
  }
  return { bush, tree, grass }
}

// Long leathery pinnate fronds of a Japanese sago palm above the left wall.
function cycad(b, m, x, y, z, r) {
  const rand = random(906)
  b.bar(m.wood, 0x664a33, [x, y - .26, z], [x, y + .54, z], .191, .144, 10)
  for (let j = 0; j < 25; j++) {
    const a = j * 2.394
    const spread = r * rand(.82, 1.16) * (1 - j * .022)
    const lift = .31 + j * .048
    const p = (t, w, extra = 0) => [
      x + t * spread * sin(a) - cos(a) * w,
      y + .481 + r * (lift * t + .487 * sin(PI * t) - t * t * .59) + extra,
      z + t * spread * cos(a) + sin(a) * w,
    ]
    const color = tint(0x476328, rand(.5, 1.36))
    for (let i = 0; i < 5; i++) b.bar(m.rubber, 0x7e7935, p(i / 5, 0), p((i + 1) / 5, 0), .011, .009, 4)
    for (let i = 2; i < 30; i++) {
      const t = i / 30, length = r * (.042 + .146 * sin(PI * t))
      for (const sign of [-1, 1]) {
        const end = length * sign
        b.quad(m.grass, [color, color, 0x94954c, color], p(t, 0), p(t + .033, 0),
          p(t + .185, end, .028), p(t + .172, end, .028))
      }
    }
  }
}

export function gardens(base) {
  const m = { ...base, leaves: foliage(), grass: surface(.762, 0, { side: T.DoubleSide }) }
  const group = new T.Group()
  const b = new Batch('生垣と海風の草')
  const { bush, tree, grass } = planter(b, m, 10)
  const rand = random(427)
  for (let z = 4.91; z < 33; z += .74) {
    const top = slope(z) + wallHeight(z) - .127
    const left = leftWall(z)
    if (rand() < .82) {
      bush(left - .59, top + .16, z, rand(.38, .66), rand(.34, .76), .69, 25)
    }
    grass(left - .227, top - .051, z, rand(.091, .393), .184, 33, rand() < .8 ? 0x86913b : 0xae9d5a)
    // Shoots creep down from the coping, with irregular lengths.
    if (rand() < .56) {
      const count = rand(2, 12)
      for (let i = 0; i < count; i++) {
        const s = .48 - .19 * i / count
        b.geom(m.leaves, 0x65732e, leafCard,
          [left - .038 + .018 * i, top + .09 - i * .081, z + .043 * sin(.8 * i)], [s, s, s], [0, PI / 2, i])
      }
    }
    const h = z > 12.5 ? 1.14 : .603
    bush(5.59, slope(z) + h + rand(.21, .54), z, .7, rand(.49, .83), .87, 29)
    if (rand() < .49) grass(-3.79, slope(z), z, rand(.08, .22), .073, 21, 0x838337)
    if (rand() < .67) grass(4.975, slope(z) + .094, z, rand(.081, .38), .11, 22, 0x778031)
  }
  cycad(b, m, -4.96, 2.22, 6.5, 1.36)
  tree(-6.37, 2.11, 7.52, 4.34, 1.92, 12, true)
  tree(6.99, 1.85, 10.21, 3.44, 2.04, 10)
  tree(-5.49, 4.09, 15.38, 3.44, 1.965, 11)
  // Weeds between rail bed and retaining curb. Keep the flangeways clear.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 168; i++) {
      const x = side * rand(4.83, 38.18)
      const z = (rand() < .53 ? -1 : 1) * rand(1.27, 1.88)
      grass(x, -.205, z, rand(.088, .456), .12, Math.floor(rand(5, 18)), rand() < .61 ? 0x767d2a : 0xae8944)
    }
    for (let i = 0; i < 40; i++) {
      const x = side * rand(5.52, 36.18)
      grass(x, .032, side < 0 ? 4.29 : 5.36, rand(.088, .313), .09, 10, 0x8a893e)
    }
  }
  group.add(b.finish())
  for (const side of [-1, 1]) {
    const b = new Batch('松林')
    const { bush, tree } = planter(b, m, 73 * side)
    for (let x = 6.46; x < 54; x += rand(.81, 1.71)) {
      const h = side < 0 ? 2.39 : 1.03
      const z = side < 0 ? 5.32 : 6.29
      bush(x * side, h + rand(.1, .48), z, rand(.85, 1.54), rand(.68, 1.15), .892, 14)
      if (rand() < .19) tree(x * side, h - .18, z + 1.42, rand(2.44, 5.88), rand(1.18, 2.72), 8, true)
    }
    for (let z = 19; z < 63; z += rand(3.5, 6.65)) {
      tree(rand(5.9, 8.8) * side, slope(z), z, rand(3.47, 7.8), rand(1.72, 3.62), 7, rand() < .48)
    }
    for (let i = 0; i < 43; i++) {
      const x = rand(43, 166)
      bush(x * side, 3.1, side > 0 && x < 105 ? 10.65 : 7.68, rand(2.1, 3.61), rand(2.44, 5.83), 3.11, 8, 0x4d672f)
    }
    group.add(b.finish())
  }
  return group
}

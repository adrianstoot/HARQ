// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { Batch, abs, cos, min, PI, random, sin, tint, paintedTexture, surface } from './geometry.js'
import { edge, grade, QUAY, RAMP_X, railEnd, sand, slope, stairs, STREET, WALK } from './layout.js'

const incline = -Math.atan(grade)
const lengthScale = Math.hypot(1, grade)
const footWidth = 1.79
export const rightEdge = z => edge(z) + footWidth
export const leftWall = z => -3.94 - .14 * sin((z - 5) * .27)
export const wallHeight = z => 1.57 + .38 * sin(z * .28 - 1.4) + .11 * sin(.76 * z)

function manhole(b, m, x, z, y, slopeAngle, size) {
  const r = size * .5
  const p = (u, w, lift) => [x + u, y + lift * cos(slopeAngle) - w * sin(slopeAngle),
    z + w * cos(slopeAngle) + lift * sin(slopeAngle)]
  b.bar(m.iron, 0x343735, p(0, 0, -.021), p(0, 0, .005), r + .036, r + .036, 48)
  b.bar(m.iron, 0x64605a, p(0, 0, .004), p(0, 0, .009), r, r, 48)
  for (let i = -5; i <= 5; i++) {
    const t = r * i / 6
    const half = Math.sqrt(r * r - t * t) * .92
    b.box(m.iron, 0x393935, p(0, t, .009), [half * 2, .003, .012], [slopeAngle, 0, 0])
  }
  for (let i = 0; i < 8; i++) {
    const angle = PI * .25 * i
    const px = cos(angle) * (r + .018), pz = sin(angle) * (r + .018)
    b.bar(m.bright, 0x9c9485, p(px, pz, .003), p(px, pz, .009), .009, .009, 6)
  }
}

function approach(b, m) {
  const rand = random(123)
  for (const [z0, z1] of [[2.9, 5.9], [5.9, 18.9], [18.9, 62]]) {
    const e0 = edge(z0), e1 = edge(z1)
    const y0 = slope(z0), y1 = slope(z1)
    b.quad(z0 < 18 ? m.road : m.asphalt, 0xffffff,
      [-e1, y1, z1], [e1, y1, z1], [e0, y0, z0], [-e0, y0, z0])
    b.quad(m.concrete, 0x646159, [-4.52, y1 - .016, z1], [-e1, y1 - .016, z1],
      [-e0, y0 - .016, z0], [-4.52, y0 - .016, z0])
    b.quad(m.asphalt, 0xe2ded3, [e1, y1 + .099, z1], [rightEdge(z1) + .25, y1 + .099, z1],
      [rightEdge(z0) + .25, y0 + .099, z0], [e0, y0 + .099, z0])
  }
  // Split kerbstones, a cast storm drain and steel grates on the downhill side.
  for (let i = 0; i < 59; i++) {
    const z = 3.4 + i
    const y = slope(z)
    b.box(m.concrete, tint(0xdddace, rand(.71, 1.05)), [-3.88, y - .097, z],
      [.42, .18, lengthScale - .009], [incline, 0, 0])
    b.box(m.concrete, tint(0xf1eadd, rand(.85, 1.1)), [edge(z) + .088, y + .003, z],
      [.186, .215, lengthScale - .006], [incline, i < 3 ? .073 : 0, 0, 'YXZ'])
    if (i < 26 && (i % 6 < 4 || i < 6)) {
      const x = -edge(z) - .152
      b.box(m.rubber, 0x211f1c, [x, y - .022, z], [.356, .021, lengthScale], [incline, 0, 0])
      for (let k = -3; k <= 3; k++) {
        b.box(m.iron, k === 3 ? 0x68503e : 0x7b7e78, [x + .047 * k, y - .01, z],
          [.012, .021, lengthScale - .01], [incline, 0, 0])
      }
      for (let j = 0; j < 10; j++) {
        const p = z - .48 + j * .107
        b.box(m.iron, 0x6c6c66, [x, slope(p) - .012, p], [.306, .021, .015], [incline, 0, 0])
      }
    } else {
      b.box(m.concrete, tint(0xc8c5bc, rand(.72, 1)), [-3.53, y - .05, z],
        [.322, .091, lengthScale - .012], [incline, 0, 0])
    }
  }
  for (const [x, z, size] of [[1.77, 5.67, .58], [-.44, 9.15, .64], [2.39, 16.8, .41], [-2.6, 22.39, .59]]) {
    manhole(b, m, x, z, slope(z), incline, size)
  }
  for (let z = 9.5; z < 45; z += 2) {
    b.box(m.stripe, 0xcccbc1, [-3.12, slope(z) + .003, z], [.089, .004, 2 * lengthScale - .03], [incline, 0, 0])
  }
  // Flat landing by the crossing and narrow trackside lanes under the houses.
  for (const sign of [-1, 1]) {
    const width = sign === 1 ? 5.62 : 4.6
    const [l, r] = sign === 1 ? [5.14, railEnd] : [-railEnd, -4.02]
    b.box(m.asphalt, 0xdad9d5, [(l + r) / 2, -.08, (width + 1.82) * .5],
      [r - l, .22, width - 1.82])
    b.box(m.concrete, 0xbeb6a7, [(l + r) / 2, .017, 1.925], [r - l, .17, .182])
    b.box(m.wall, 0xdad6ca, [(l + r) / 2, -1.9, width + .05], [r - l, 4.08, .28])
  }
  b.box(m.concrete, 0xd0c9bc, [4.03, -.25, 2.63], [2.3, .49, .54])
  b.box(m.asphalt, 0xcacac6, [-4.31, -.167, 3.52], [1.33, .36, 1.69])
}

function walls(b, m) {
  const rand = random(571)
  // Battered concrete on the east side with cold joints, form ties, cap and
  // dark base. The top is a separate profile, not parallel to the carriageway.
  for (let i = 0; i < 28; i++) {
    const z0 = 4.52 + 2 * i, z1 = z0 + 1.997
    const x0 = leftWall(z0), x1 = leftWall(z1)
    const y0 = slope(z0) - .15, y1 = slope(z1) - .15
    const h0 = y0 + wallHeight(z0), h1 = y1 + wallHeight(z1)
    const color = tint(0xb1b2ab, rand(.64, 1.07))
    const base = tint(color, .45)
    b.quad(m.wall, [base, base, color, color], [x1, y1, z1], [x0, y0, z0],
      [x0 - .178, h0, z0], [x1 - .178, h1, z1])
    b.quad(m.wall, 0x746d60, [x1 - .163, h1 - .008, z1], [x0 - .163, h0 - .008, z0],
      [-7, h0 - .008, z0], [-7, h1 - .008, z1])
    b.beam(m.concrete, 0xcdc9ba, [x0 - .24, h0, z0], [x1 - .24, h1, z1], .213, .098)
    b.bar(m.rubber, 0x343533, [x0 - .005, y0 + .04, z0], [x0 - .181, h0, z0], .009, .009, 5)
    if (i === 0) {
      b.quad(m.wall, 0xb1ada6, [x0, -.1, z0], [-6.1, -.1, z0], [-6.1, h0, z0], [x0 - .178, h0, z0])
    }
    for (let n = 0; n < 2; n++) {
      for (const f of [.31, .76]) {
        const z = z0 + .46 + n
        const y = slope(z) - .15 + wallHeight(z) * f
        const x = leftWall(z) - .178 * f
        b.bar(m.matte, 0x4b4b3e, [x - .025, y, z], [x + .011, y, z], .021, .015)
      }
    }
    // White parapet supporting shrubs and a mesh fence on the opposite side.
    const h = .52 + (i > 3 ? .56 : 0)
    b.box(m.wall, tint(0xf4f0db, rand(.83, 1.14)), [5.35, slope(z0 + 1) + h * .5 - .16, z0 + 1],
      [.48, h + .61, 2 * lengthScale - .004], [incline, 0, 0])
    b.box(m.concrete, 0xf0eddf, [5.36, slope(z0 + 1) + h + .159, z0 + 1],
      [.54, .086, 2 * lengthScale - .004], [incline, 0, 0])
  }
  // Irregular local stone revetment running behind the track.
  for (const side of [-1, 1]) {
    const z = side < 0 ? 4.56 : 5.66
    for (let i = 0; i < 34; i++) {
      const x = (7.52 + i * 4.99) * side
      const height = (side === -1 ? 2.56 : .95) + rand(-.14, .26) + .51 * sin(.49 * i)
      b.box(m.wall, tint(0xbfb7a7, rand(.51, 1.15)), [x, height / 2 - .3, z + .22], [4.989, height + .56, .55])
      b.box(m.concrete, 0xbdb6a8, [x, height - .016, z + .16], [4.987, .12, .62])
    }
  }
}

function highway(b, m) {
  const length = railEnd * 2
  b.box(m.asphalt, 0xf5f4f0, [0, STREET - .27, -8.95], [length, .54, 7.8])
  for (const s of [-1, 1]) {
    const left = s < 0 ? -railEnd : 3.19
    const right = s < 0 ? -3.19 : railEnd
    const len = right - left, x = (right + left) * .5
    b.box(m.asphalt, 0xf2ede1, [x, WALK - .24, -3.51], [len, .48, 2.99])
    b.box(m.concrete, 0xe0dacf, [x, WALK - .08, -2.02], [len, .31, .24])
    b.box(m.concrete, 0xf0eadc, [x, WALK - .072, -4.953], [len, .25, .19])
    b.box(m.stripe, 0xe6e4d5, [x, STREET + .002, -5.52], [len, .004, .127])
    b.box(m.stripe, 0xe6e4d5, [x, STREET + .002, -12.36], [len, .004, .127])
    b.box(m.stripe, 0xe19b3b, [x, STREET + .002, -8.97], [len, .004, .133])
    b.box(m.stripe, 0xedece0, [4.09 * s, STREET + .002, -8.95 + 1.82 * s], [.284, .004, 3.4])
    for (let i = 0; i < 6; i++) {
      const pos = (5.2 + i * 1.21) * s
      b.box(m.stripe, 0xd9d8cc, [pos, STREET + .002, -9 + .45 * s], [.16, .004, 1.07], [0, -.68, 0])
    }
  }
  b.quad(m.asphalt, 0xf2ecde, [-3.2, 0, -2.9], [3.2, 0, -2.9],
    [3.2, STREET, -5.05], [-3.2, STREET, -5.05])
  // The T-junction opens onto the coast road. Raised pavement at the sea wall.
  b.box(m.concrete, 0xd9d3cb, [0, WALK - .215, -14.25], [length, .43, 2.8])
  for (let i = 0; i < 9; i++) {
    b.box(m.stripe, 0xe8e5d7, [0, STREET + .002, -5.52 - i * .85], [3.71, .004, .424])
  }
  for (let i = -52; i < 52; i++) {
    b.box(m.concrete, 0xeeeae1, [i + .5, WALK - .02, -12.935], [.988, .118, .168])
    if (i % 2 === 0) b.box(m.iron, 0x6c6963, [i, WALK, -14.32], [.009, .002, 2.54])
  }
  for (const x of [-18.26, 6.2, 26.45]) manhole(b, m, x, -6.38, STREET, 0, .58)
}

function seafront(b, m) {
  const rand = random(74)
  const count = 22
  const step = .315
  for (const sign of [-1, 1]) {
    const border = RAMP_X + sign * 1.15
    const width = railEnd - border * sign
    const centre = border + sign * width / 2
    b.box(m.wall, 0x969483, [centre, -2.8, QUAY + .18], [width, 5.53, .68])
    b.box(m.concrete, 0xb0a799, [centre, -.101, QUAY + .15], [width, .34, .427])
    b.box(m.wall, 0x68665b, [centre, -2.45, QUAY - .12], [width, 2.54, .56], [.235, 0, 0])
    // Slim, low salt-bleached cable rail: it must not hide the ocean.
    const z = QUAY + .183
    for (let i = 0; i < width / 2.5; i++) {
      const x = border + sign * (i * 2.5 + .042)
      b.bar(m.salt, 0xc1c4bc, [x, WALK, z], [x, .83, z], .05, .048, 10)
      b.bar(m.salt, 0x868a86, [x, .04, z], [x, .18, z], .068, .057)
      b.bar(m.bright, 0xc5c0a8, [x, .817, z], [x, .853, z], .056, .046)
      for (let j = 0; j < 3; j++) {
        const y = .303 + .222 * j
        b.bar(m.iron, 0x858783, [x, y, z], [x + sign * 2.5, y, z], j === 2 ? .016 : .008, undefined, 5)
      }
    }
    const lastZ = QUAY - count * step
    const lastY = sand(lastZ)
    b.box(m.wall, 0xb3ab9f, [border, (lastY - .18) * .5, (QUAY + lastZ) / 2],
      [.224, .93, Math.hypot(count * step, lastY) + .1], [-Math.atan(-lastY / (count * step)), 0, 0])
    // Solid concrete stringers close the sides all the way down to the sand.
    const x0 = border + .108 * sign
    const flank = [[x0, -4.27, QUAY - .04], [x0, -4.27, lastZ],
      [x0, lastY, lastZ], [x0, 0, QUAY - .04]]
    b.quad(m.wall, 0x867f73, ...(sign > 0 ? flank : flank.reverse()))
    const x = border - sign * .098
    for (let i = 0; i <= 4; i++) {
      const p = i / 4
      b.bar(m.salt, 0xcac7b7, [x, WALK + lastY * p - .15, QUAY - p * count * step],
        [x, .84 + lastY * p, QUAY - p * count * step], .033)
    }
    b.bar(m.bright, 0xd7d5c4, [x, .84, QUAY], [x, .84 + lastY, lastZ], .038, .038, 12)
  }
  for (let i = 0; i < count; i++) {
    const z = QUAY - step * (i + .5)
    const y = stairs(z)
    b.box(m.concrete, tint(0xbeb6a4, rand(.82, 1.11)), [RAMP_X, (y - 4.31) * .5, z], [2.488, y + 4.31, step])
    b.box(m.iron, 0x59554c, [RAMP_X, y + .003, z - .122], [2.19, .006, .029])
  }
  b.box(m.wall, 0x969483, [RAMP_X, -2.804, QUAY + .133], [2.31, 5.3, .264])
  for (let x = -58; x < 60; x += 3.51) {
    if (abs(x - RAMP_X) < 1.4) continue
    b.bar(m.iron, 0x463d33, [x, -1.14, QUAY + .22], [x, -1.14, QUAY - .295], .12)
    b.bar(m.rubber, 0x151412, [x, -1.14, QUAY - .29], [x, -1.14, QUAY - .299], .094)
  }
}

// Japanese roadside W-beam, formed from a section rather than a flat box.
function guardRails(b, m) {
  const rand = random(745)
  const profile = [[0, -.16], [-.062, -.123], [-.067, -.087], [0, 0], [-.066, .082], [-.063, .13], [0, .159]]
  const white = 0xfff5dc
  for (const zone of [[6.5, 5], [20.45, 6]]) {
    const [start, spans] = zone
    const x = 3.69
    for (let i = 0; i <= spans; i++) {
      const z = start + i * 2
      const y = slope(z) + .82
      b.bar(m.salt, white, [x + .068, y - .81, z], [x + .068, y + .065, z], .073, .073, 12)
      b.bar(m.salt, 0xb1aca0, [x + .068, y + .058, z], [x + .068, y + .084, z], .078, .072, 12)
      b.box(m.salt, 0xc6c2af, [x, y, z], [.112, .203, .131], [incline, 0, 0])
      for (const dy of [-.104, .104]) {
        b.bar(m.bright, 0xbbb2a1, [x - .047, y + dy, z], [x - .086, y + dy, z], .013, .011, 6)
      }
      if (i % 3 === 0) {
        b.bar(m.iron, 0x91928a, [x + .066, y, z], [x + .066, y + .309, z], .013)
        b.bar(m.salt, white, [x + .066, y + .29, z + .022], [x + .066, y + .29, z - .022], .072, .072, 16)
        b.bar(m.enamel, 0xea8513, [x + .066, y + .29, z + .022], [x + .066, y + .29, z + .031], .058, .058, 16)
      }
      if (i === spans) continue
      const end = z + 1.996
      const col = tint(white, rand(.94, 1.06))
      for (let j = 0; j < profile.length - 1; j++) {
        const [dx, dy] = profile[j], [ex, ey] = profile[j + 1]
        const p = [x + dx, y + dy, z], q = [x + ex, y + ey, z]
        const r = [x + ex, y + ey + 2 * grade, end], s = [x + dx, y + dy + 2 * grade, end]
        b.quad(m.salt, col, p, s, r, q)
        b.quad(m.salt, 0xbcb8a8, p, q, r, s)
        if (i === 0) b.quad(m.salt, white, p, q, [x + .141, y + ey, z - .193], [x + .141, y + dy, z - .193])
        if (i === spans - 1) b.quad(m.salt, white, r, s, [x + .141, s[1], end + .17], [x + .141, r[1], end + .17])
      }
    }
  }
}

export function fenceMap() {
  const map = paintedTexture(256, 256, c => {
    c.strokeStyle = '#e8e2ca'
    c.lineWidth = 4
    for (let k = -8; k < 16; k++) {
      for (const s of [-1, 1]) {
        c.beginPath()
        c.moveTo(k * 32, 0)
        c.lineTo(k * 32 + s * 128, 256)
        c.stroke()
      }
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return surface(.74, .42, { map, side: T.DoubleSide, alphaTest: .24, alphaToCoverage: true }, .65, false)
}

export function streets(m) {
  const b = new Batch('日坂・国道134号・海岸階段')
  approach(b, m)
  walls(b, m)
  highway(b, m)
  guardRails(b, m)
  seafront(b, m)
  return b.finish()
}

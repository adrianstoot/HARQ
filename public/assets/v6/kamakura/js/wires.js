// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { Batch, PI, abs, random, mix, v, sin, cos } from './geometry.js'
import { slope, utilityPoles } from './layout.js'

const copper = 0x41352c
const black = 0x282826
const porcelain = 0xc5c0ac
const zinc = 0x928b7c

function line(b, mat, color, points, r, segments = 12) {
  const path = new T.CatmullRomCurve3(points.map(p => v(...p)))
  b.geom(mat, color, new T.TubeGeometry(path, segments, r, 5, false))
}

function sag(b, mat, a, end, drop, radius, color = black) {
  const points = []
  for (let j = 0; j < 5; j++) {
    const p = j / 4
    points.push([mix(a[0], end[0], p), mix(a[1], end[1], p) - drop * p * (1 - p) * 4, mix(a[2], end[2], p)])
  }
  line(b, mat, color, points, radius, 16)
}

function catenary(b, m) {
  let prev
  for (let i = -8; i <= 8; i++) {
    const x = i * 20.2 - 8.1
    const z = -2.34
    const near = abs(x) < 46
    b.bar(m.iron, 0x4a4740, [x, -.15, z], [x, 6.94, z], .087, .063, 10)
    b.bar(m.concrete, 0xe1d6c3, [x, -.16, z], [x, .53, z], .159, .154)
    for (const y of [.55, 4.42, 5.01, 5.95, 6.26, 6.87]) {
      b.bar(m.salt, 0xbdb5a3, [x, y, z], [x, y + .066, z], .093, .093)
    }
    b.bar(m.iron, zinc, [x, 5.96, z], [x, 5.96, .63], .033)
    b.bar(m.iron, zinc, [x, 5.05, z], [x, 5.96, -.37], .025)
    b.bar(m.iron, 0x756751, [x, 6.73, z], [x, 5.96, .39], .012)
    b.bar(m.iron, 0x756751, [x, 4.49, z], [x, 5.12, -.53], .023)
    b.bar(m.iron, 0x474337, [x, 5.12, -.53], [x, 4.88, .053], .017)
    b.bar(m.cable, black, [x, 5.96, 0], [x, 6.075, 0], .042)
    if (near) {
      for (const p of [-1.76, -1.62, -1.48]) {
        b.bar(m.enamel, porcelain, [x, 5.96, p], [x, 5.96, p + .064], .086, .045, 10)
        b.bar(m.enamel, porcelain, [x, 4.696 + (p + 1.76) * .345, p], [x, 4.714 + (p + 1.76) * .345, p + .05], .072, .037)
      }
      b.box(m.enamel, 0xeae5ca, [x, 1.626, z + .089], [.122, .247, .026])
      for (let j = 0; j < 3; j++) b.box(m.iron, black, [x, 1.691 - j * .072, z + .105], [.071, .034, .006])
    }
    if (prev !== undefined) {
      b.bar(m.cable, copper, [prev, 4.85, 0], [x, 4.85, 0], .012, .012, 6)
      sag(b, m.cable, [prev, 6.064, 0], [x, 6.064, 0], .657, .014)
      sag(b, m.cable, [prev, 6.654, z], [x, 6.654, z], .441, .011)
      for (let j = 1; j < 6; j++) {
        const t = j / 6, px = mix(prev, x, t)
        const y = 6.064 - .657 * 4 * t * (1 - t)
        b.bar(m.cable, 0x5f5046, [px, 4.853, 0], [px, y, 0], .0063, .0063, 4)
        b.box(m.iron, 0x534e45, [px, y, 0], [.061, .042, .028])
        b.box(m.iron, zinc, [px, 4.866, 0], [.095, .021, .023])
      }
    }
    prev = x
  }
}

function pole(b, m, x, z, y, height, detailed, axis = 0) {
  const p = (a, h, d) => [x + cos(axis) * a + sin(axis) * d, y + h, z - sin(axis) * a + cos(axis) * d]
  const ring = (h, r, col, thick) => b.bar(m.iron, col, p(0, h, 0), p(0, h + thick, 0), r, r, 12)
  const rand = random((x + z) * 661)
  b.bar(m.wall, 0xddd5bc, p(0, -.3, 0), p(0, height, 0), .171, .091, 14)
  ring(.025, .202, 0x564d40, .128)
  const top = height - .65
  for (const j of [top, top - 1.62, top - 2.93]) {
    b.box(m.salt, 0x736c5a, p(0, j, -.152), [1.83, .087, .092], [0, axis, 0])
    ring(j, .143, 0x514e45, .091)
    for (const a of [-.688, .688]) {
      b.bar(m.iron, zinc, p(0, j - .69, -.13), p(a, j, -.152), .019)
      b.bar(m.iron, 0x62594b, p(a, j, -.152), p(a, j + .225, -.152), .027)
      if (detailed) {
        for (let i = 0; i < 3; i++) {
          const h = j + .049 + .06 * i
          b.bar(m.enamel, porcelain, p(a, h, -.152), p(a, h + .038, -.152), .069, .046)
        }
      }
    }
  }
  if (!detailed) return
  for (let i = 0; i < 22; i++) {
    const h = 2.48 + i * .32
    b.bar(m.iron, zinc, p(0, h, 0), p((i % 2 ? 1 : -1) * .286, h, 0), .012, .012, 5)
  }
  for (const h of [.63, 1.41, 2.17, 4.07, 5.72, 5.97, 6.21, top - 2.38, top - .21, height - .1]) {
    ring(h, .184 - .0064 * h, h < 1 ? 0x68442b : zinc, rand(.028, .067))
  }
  for (let i = 0; i < 4; i++) {
    const d = .14 - i * .053
    b.bar(m.cable, 0x443d35, p(.154, .08, d), p(.108, 5.978, d), rand(.009, .022))
  }
  // Yellow hazard sleeve with diagonal black straps, brackets and an ID strip.
  ring(.33, .178, 0x302b23, 1.05)
  for (let i = 0; i < 4; i++) {
    const y0 = .373 + .254 * i
    for (let j = 0; j < 16; j++) {
      const a = j * PI / 8, a2 = a + PI / 8
      const point = (q, h) => p(sin(q) * .181, y0 + sin(q) * .088 + h, cos(q) * .181)
      b.quad(m.paint, 0xf0b82e, point(a, 0), point(a2, 0), point(a2, .103), point(a, .103))
    }
  }
  b.box(m.salt, 0xd8d7bd, p(0, 1.94, .164), [.137, .44, .029], [0, axis, 0])
  for (let i = 0; i < 6; i++) b.box(m.paint, 0x364443, p(0, 2.086 - .053 * i, .182), [i ? .064 : .116, i ? .018 : .058, .009], [0, axis, 0])
  for (const a of [-.356, .356]) {
    const level = top - 1.41
    b.bar(m.salt, 0xa7a99d, p(a, level, -.32), p(a, level + .706, -.32), .206, .21, 14)
    for (const h of [level + .023, level + .543, level + .696]) {
      b.bar(m.iron, 0x707065, p(a, h, -.32), p(a, h + .031, -.32), .231, .242, 14)
    }
    for (const i of [-1, 1]) {
      const q = a + .096 * i
      b.bar(m.enamel, porcelain, p(q, level + .737, -.3), p(q, level + .927, -.3), .047, .024)
      line(b, m.cable, black, [p(q, level + .91, -.3), p(q, level + 1.21, -.36), p(a * 1.83, top, -.2), p(a * 1.95, top + .22, -.16)], .013)
    }
  }
  b.box(m.salt, 0xa5a39b, p(.331, 5.47, 0), [.361, .563, .242], [0, axis, 0])
  for (let i = 0; i < 6; i++) {
    const a = rand(.22, .68) * (i % 2 ? 1 : -1)
    const h = 5.828 + .115 * i
    line(b, m.cable, black, [p(0, h, 0), p(a, h, .145), p(a * 1.21, h - .279, .198),
      p(a * .621, h - rand(.495, 1.01), .193), p(.135, h - .621, .104)], rand(.008, .021))
  }
}

function localGrid(b, m) {
  const poles = utilityPoles
  for (const { x, z, h } of poles) {
    pole(b, m, x, z, .04, h, abs(x) < 32)
  }
  for (let i = 1; i < poles.length; i++) {
    const from = poles[i - 1], to = poles[i]
    for (const [h, off, drop, r] of [
      [-.41, -.15, .61, .013], [-.17, .032, .62, .012], [-.54, .238, .638, .01],
      [-2.04, -.136, .41, .01], [-3.34, -.14, .291, .015], [-3.51, -.22, .32, .01],
      [-4.11, .031, .326, .025], [-4.19, .024, .34, .009],
    ]) {
      sag(b, m.cable, [from.x, from.h + h, from.z + off], [to.x, to.h + h, to.z + off], drop, r)
    }
    if (to.x === 5.74) {
      for (const k of [.16, .73, .953]) {
        const x = mix(from.x, to.x, k), z = mix(from.z, to.z, k)
        const y = mix(from.h, to.h, k) - 4.11 - 4 * k * (1 - k) * .326
        b.box(m.rubber, 0x302e2b, [x, y, z + .025], [.189, .079, .082])
      }
    }
  }
  let from = poles[5]
  for (const z of [17.9, 38.1, 58.6]) {
    const x = 4.87
    const y = slope(z) + .105
    pole(b, m, x, z, y, 9.76, z < 19, PI / 2)
    const to = { x, z, h: y + 9.76 }
    for (const [off, h, drop, r] of [
      [-.688, -.43, .79, .013], [0, -.18, .831, .014], [.688, -.43, .79, .013],
      [-.652, -2.04, .67, .014], [-.2, -3.36, .71, .018], [-.13, -3.49, .72, .013],
      [.51, -3.36, .705, .02], [0, -3.91, 1.09, .011],
    ]) {
      sag(b, m.cable, [from.x + off, from.h + h, from.z], [x + off, to.h + h, z], drop, r)
    }
    from = to
  }
  // Lower residential feeds, including a bundled loop at the service box.
  sag(b, m.cable, [-7.73, 6.17, poles[4].z], [-5.03, 8.1, 12.11], .61, .021)
  sag(b, m.cable, [-7.73, 6.3, poles[4].z], [-14.61, 5.2, 9.317], .474, .017)
  sag(b, m.cable, [5.74, 5.91, 3.85], [11.04, 4.7, 8.52], .54, .012)
}

export function wires(m) {
  const b = new Batch('架線・配電')
  catenary(b, m)
  localGrid(b, m)
  return b.finish()
}

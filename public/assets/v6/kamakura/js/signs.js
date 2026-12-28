// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { Batch, PI, paintedTexture, random, surface, tint } from './geometry.js'
import { slope, STREET, WALK } from './layout.js'

const blue = '#185298'
const white = '#faf9e9'
const red = '#c3261c'
const jp = '"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Shonan JP",sans-serif'

function label(c, str, x, y, size, color = white, maxWidth = 950, family = jp) {
  c.fillStyle = color
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `bold ${size}px ${family}`
  c.fillText(str, x, y, maxWidth)
}

function circle(c, x, y, r, color) {
  c.beginPath()
  c.arc(x, y, r, 0, PI * 2)
  c.fillStyle = color
  c.fill()
}

function board(c, x, y, w, h, color, radius) {
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x, y, w, h, radius)
  c.fill()
}

function triangle(c, x, y, w, h, color, lineWidth) {
  c.beginPath()
  c.moveTo(x - w * .5, y)
  c.lineTo(x + w * .5, y)
  c.lineTo(x, y + h)
  c.closePath()
  c.strokeStyle = c.fillStyle = color
  c.lineWidth = lineWidth
  c.lineJoin = 'round'
  c.stroke()
  c.fill()
}

// Traffic signs are drawn at 1K in sign coordinates. The alpha contour
// follows the metal blank, including the rolled, rounded rim of the R134 shield.
const signs = {
  parking(c) {
    circle(c, 512, 512, 505, white)
    circle(c, 512, 512, 481, red)
    circle(c, 512, 512, 362, blue)
    c.strokeStyle = red
    c.lineWidth = 94
    c.beginPath()
    c.moveTo(204, 204)
    c.lineTo(819, 819)
    c.stroke()
  },
  stop(c) {
    triangle(c, 512, 107, 886, 819, white, 128)
    triangle(c, 512, 107, 886, 819, red, 82)
    label(c, '止まれ', 512, 330, 229, white, 656)
    label(c, 'STOP', 512, 535, 146, white, 398, 'Arial,sans-serif')
  },
  highway(c) {
    c.beginPath()
    c.moveTo(511, 948)
    c.bezierCurveTo(340, 948, 5, 437, 69, 218)
    c.bezierCurveTo(111, 9, 906, 9, 955, 218)
    c.bezierCurveTo(1019, 437, 684, 948, 511, 948)
    c.closePath()
    c.fillStyle = blue
    c.fill()
    c.strokeStyle = white
    c.lineWidth = 38
    c.stroke()
    label(c, '国 道', 512, 215, 104)
    label(c, '134', 512, 463, 384, white, 707, 'Arial,sans-serif')
    label(c, 'ROUTE', 512, 694, 87, white, 381, 'Arial,sans-serif')
  },
  arrow(c) {
    circle(c, 512, 512, 499, white)
    circle(c, 512, 512, 468, blue)
    board(c, 449, 246, 126, 638, white, 3)
    c.lineJoin = 'miter'
    c.strokeStyle = white
    c.lineWidth = 113
    c.beginPath()
    c.moveTo(239, 498)
    c.lineTo(512, 211)
    c.lineTo(785, 498)
    c.stroke()
  },
  locale(c) {
    board(c, 0, 0, 1024, 1024, '#f5f2dd', 25)
    board(c, 26, 27, 972, 970, '#225279', 24)
    label(c, '鎌倉市', 512, 227, 213)
    label(c, 'Kamakura City', 512, 458, 126, white, 807)
    board(c, 65, 555, 894, 18, white, 0)
    label(c, '腰 越 一 丁 目', 512, 764, 132, white, 820)
  },
  station(c) {
    const g = '#205634'
    board(c, 0, 0, 1024, 1024, '#fffdeb', 15)
    board(c, 9, 27, 1006, 971, g, 2)
    board(c, 15, 53, 994, 916, '#fffdeb', 2)
    board(c, 9, 52, 1006, 221, g, 0)
    label(c, '江ノ電  ENOSHIMA  ELECTRIC  RAILWAY', 512, 164, 130)
    label(c, '鎌倉高校前駅', 435, 485, 303, '#1d2a22', 729)
    label(c, 'Kamakurakōkōmae Station', 435, 779, 159, g, 714)
    c.font = `bold 350px ${jp}`
    c.fillText('→', 894, 619, 167)
  },
  warning(c) {
    board(c, 0, 0, 1024, 1024, '#f2f0db', 12)
    board(c, 0, 0, 1024, 225, red, 0)
    label(c, 'お 願 い', 512, 116, 160)
    label(c, '踏切内立入禁止', 512, 338, 130, red, 943)
    label(c, '危険ですので、線路内に', 512, 501, 76, '#242423')
    label(c, '入らないでください。', 512, 595, 76, '#242423')
    label(c, 'KEEP OFF THE TRACKS', 512, 735, 73, red)
    label(c, '江ノ島電鉄株式会社', 512, 919, 67, '#292822')
  },
}

function signMaterial(draw) {
  const map = paintedTexture(768, 768, (c, w) => {
    const rand = random(117)
    c.scale(w / 1024, w / 1024)
    draw(c)
    c.globalCompositeOperation = 'source-atop'
    for (let i = 0; i < 2700; i++) {
      c.fillStyle = i % 3 ? '#38251619' : '#fff9d22e'
      c.fillRect(rand(0, 1024), rand(0, 1024), rand(1, 5), rand(1, 9))
    }
    for (const y of [106, 814]) {
      circle(c, 512, y, 9, '#676054')
      circle(c, 514, y - 3, 6, '#b1ad9f')
    }
  })
  return surface(.425, .105, { map, alphaTest: .53, emissiveMap: map, emissive: 0x3d3933 })
}

function mirror(b, m) {
  const orange = 0xef651e
  const x = 4.345, z = 5.297, y = slope(z) + .12
  b.bar(m.salt, orange, [x, y - .12, z], [x, y + 2.71, z], .053, .042, 14)
  b.bar(m.concrete, 0xfff5e3, [x, y - .085, z], [x, y + .227, z], .123, .113, 10)
  b.bar(m.enamel, 0xffebe0, [x, y + 1.31, z], [x, y + 1.656, z], .053)
  for (const a of [-1, 1]) {
    b.bar(m.iron, 0x777465, [x, y + 2.61 + .084 * a, z], [x - .185, y + 2.61 + .163 * a, z + .079], .033)
  }
  const pos = [x - .174, y + 2.65, z + .107]
  const rot = [.117, -.39, 0, 'YXZ']
  b.ball(m.salt, orange, pos, [.437, .437, .125], rot)
  b.geom(m.enamel, orange, new T.TorusGeometry(.421, .028, 8, 48), pos, [1, 1, 1], rot)
  const curve = []
  for (let j = 0; j <= 24; j++) {
    const t = .54 * j / 24
    curve.push(new T.Vector2(.802 * Math.sin(t), .802 * Math.cos(t) - .638))
  }
  const glass = surface(.067, .975, { side: T.DoubleSide, envMapIntensity: 1.38 })
  const dome = new T.LatheGeometry(curve, 56)
  dome.rotateX(PI / 2)
  b.geom(glass, 0xeee8db, dome, pos, [1, 1, 1], rot)
  b.geom(m.salt, orange, new T.CylinderGeometry(.446, .442, .137, 36, 1, true, -.91, 1.82)
    .rotateX(-PI / 2), pos, [1, 1, 1], rot)
}

function cushion(b, m, x, z) {
  b.bar(m.salt, 0xe7bc3b, [x, WALK, z], [x, WALK + .676, z], .276, .302, 18)
  b.bar(m.enamel, 0xe8aa1e, [x, WALK + .639, z], [x, WALK + .72, z], .321, .311, 18)
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 3; j++) {
      const t = PI / 6 * i
      const color = (i + j) % 2 ? 0xeee8d9 : 0xc72a1e
      const r = .282 + .007 * j
      b.box(m.paint, color, [x + Math.sin(t) * r, WALK + .21 + j * .15, z + Math.cos(t) * r],
        [.15, .15, .017], [0, t, 0])
    }
  }
}

export function signage(m) {
  const b = new Batch('標識・カーブミラー')
  const printed = Object.fromEntries(Object.entries(signs).map(([key, fn]) => [key, signMaterial(fn)]))
  const blank = new T.PlaneGeometry()
  const disk = new T.CylinderGeometry(.5, .5, .036, 48).rotateX(PI / 2)
  function sign(key, x, y, z, w, h, angle = 0, depth = 'plate') {
    const rot = [0, angle, 0]
    const front = d => [x + Math.sin(angle) * d, y, z + Math.cos(angle) * d]
    if (depth === 'plate') b.box(m.salt, 0xcacabc, front(.038), [w, h, .04], rot)
    if (depth === 'disc') b.geom(m.salt, 0xc0c0b5, disk, front(.041), [w * .995, h * .995, 1], rot)
    if (depth === 'cut') {
      // Only the alpha contour of the front sheet should define the metal back.
      const back = surface(.44, .26, { map: printed[key].map, alphaTest: .53, side: T.BackSide })
      back.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a *= texture2D(map,vMapUv).a;')
      }
      b.geom(back, 0x969792, blank, front(.048), [w, h, 1], rot)
    }
    b.geom(printed[key], 0xffffff, blank, front(.062), [w, h, 1], rot)
    b.bar(m.iron, 0x919188, [x, y - .038, z], [x, y + .038, z], .053)
  }
  function post(x, z, y, h, color = 0xf9f3e3) {
    b.bar(m.salt, color, [x, y - .069, z], [x, y + h, z], .039, .039, 12)
    b.bar(m.salt, 0xa6a393, [x, y, z], [x, y + .102, z], .062)
    b.bar(m.concrete, 0xb5ac99, [x, y - .06, z], [x, y + .031, z], .139, .126)
  }
  mirror(b, m)
  const y = slope(6.41)
  post(-3.76, 6.41, y, 2.51)
  sign('parking', -3.76, y + 2.4, 6.41, .7, .7, .17, 'disc')
  post(-3.796, 4.267, slope(4.267), 2.29)
  sign('stop', -3.796, slope(4.267) + 2.18, 4.267, .823, .753, .21, 'cut')

  const x = 4.914, z = 3.216
  for (const dx of [-.731, .731]) post(x + dx, z + .112 * dx, .04, 1.594)
  sign('station', x, 1.337, z, 1.636, .623, -.15)
  sign('warning', -5.66, .955, 1.896, .814, .57, .09)
  sign('warning', 6.41, .564, 1.944, .614, .409)
  post(-5.66, 1.896, 0, 1.22, 0x968a74)
  post(6.41, 1.944, 0, .74, 0x968a74)
  // Off-axis highway signs and delineators leave the central horizon open.
  for (const [x, z, a] of [[-8.33, -4.38, .993], [18.93, -13.16, -1.31]]) {
    post(x, z, WALK, 3.245)
    sign('highway', x, 2.967, z, 1.04, 1.021, a, 'cut')
    sign('locale', x, 2.224, z, .741, .403, a)
  }
  for (const [x, z, a] of [[4.447, -4.467, -1.2], [-17.6, -13.52, 1.471]]) {
    post(x, z, WALK, 2.56)
    sign('arrow', x, 2.41, z, .62, .62, a, 'disc')
  }
  for (const s of [-1, 1]) {
    cushion(b, m, 3.65 * s, -4.18)
    for (let i = 0; i < 4; i++) {
      const pos = (2.81 + i * .844) * s, z = -13.25
      b.bar(m.rubber, 0x534d3f, [pos, WALK, z], [pos, WALK + .092, z], .108)
      b.bar(m.salt, 0xece2c7, [pos, WALK + .061, z], [pos, .694, z], .058, .047)
      b.bar(m.enamel, 0xe68a20, [pos, .524, z], [pos, .628, z], .052)
    }
    for (let i = 0; i < 58; i++) {
      const x = s * (4.65 + i * 2.28)
      b.box(m.paint, tint(0xe9bd51, i % 2 ? .7 : 1), [x, STREET + .007, -8.97], [.118, .019, .085])
    }
  }
  return b.finish()
}

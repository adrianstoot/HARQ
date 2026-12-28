// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { Batch, PI, random, tint, abs, cos, sin, paintedTexture, surface } from './geometry.js'
import { slope, WALK } from './layout.js'
import { fenceMap } from './streets.js'

const plaster = [0xe9dfc4, 0xc4c6ba, 0x79695b, 0xdcd3c9, 0x8b9797, 0xecdab7, 0xdad5be]
const roofs = [0x474842, 0x45505a, 0x595554, 0x6f5a45, 0x424448, 0x75463b]
const trim = [0x585248, 0x685a4a, 0x38383a, 0xcfc8b6, 0x787467]

// South-facing houses step independently down the hill. The same façade
// coordinates work around the corner facing the lane, without mirrored UVs.
function facade(b, m, rand, x, y, z, width, floors, side, detailed, blind, balcony) {
  const alongX = side === 0
  const pos = (s, t, d) => alongX ? [x + s, y + t, z - d] : [x + d * side, y + t, z + s]
  const rect = (mat, col, u, v, w, h, depth, offset) => {
    b.box(mat, col, pos(u, v, offset), alongX ? [w, h, depth] : [depth, h, w])
  }
  const color = trim[Math.floor(rand(0, trim.length))]
  const count = Math.max(2, Math.floor(width / 2.4))
  const step = (width - .44) / count
  for (let j = 0; j < floors; j++) {
    const level = j * 2.814
    const deck = j > 0 && balcony && !side
    for (let i = 0; i < count; i++) {
      const door = !j && i === 0 && !side
      const w = door ? 1.068 : step * rand(.582, .771)
      const h = door ? 2.23 : deck ? 1.993 : rand(1.058, 1.54)
      const u = (i - (count - 1) * .5) * step, v = level + 2.33 - h * .5
      const closed = rand() < .186 && !door
      rect(m.paint, color, u, v, w + .114, h + .121, .083, .038)
      if (!closed) {
        const glass = tint(door ? 0x282422 : 0x526262, rand(.48, 1.64))
        rect(m.window, glass, u, v, w, h, .026, .082)
        rect(m.iron, color, u, v, .048, h + .064, .062, .113)
        if (detailed) {
          rect(m.iron, color, u, v + h * .241, w, .039, .062, .119)
          if (door) {
            rect(m.iron, 0xc6a774, u + .246, .998, .039, .37, .045, .146)
            rect(m.concrete, 0xe3dddd, u, .065, 1.47, .128, .617, .29)
          }
        }
      } else {
        rect(m.salt, blind, u, v, w, h, .061, .102)
        if (detailed) {
          for (let k = -.4 * h; k < .474 * h; k += .124) rect(m.iron, color, u, v + k, w, .017, .013, .139)
        }
      }
      rect(m.salt, blind, u, level + 2.45, w + .28, .103, detailed ? .41 : .269, .145)
      if (!door && detailed) rect(m.iron, 0x59534a, u, level + 2.221 - h, w + .26, .096, .19, .062)
    }
    if (deck) {
      rect(m.concrete, 0xeee5d1, 0, level + .129, width - .27, .194, .876, .413)
      rect(m.paint, color, 0, level + 1.171, width - .292, .073, .071, .814)
      rect(m.paint, color, 0, level + .4, width - .292, .054, .061, .814)
      const posts = detailed ? 26 : 11
      for (let k = 0; k <= posts; k++) {
        rect(m.iron, color, (width - .33) * (k / posts - .5), level + .66, .027, .986, .027, .815)
      }
      for (const s of [-1, 1]) rect(m.paint, color, s * (width - .34) / 2, level + 1.17, .055, .069, .823, .41)
    }
  }
  if (!detailed) return
  const a = width / 2 - .103
  rect(m.salt, blind, -a, 1.41 * floors, .089, 2.87 * floors, .089, .081)
  rect(m.salt, 0xa09985, -a + .284, 1.42, .287, .452, .168, .136)
  rect(m.iron, 0x50565a, -a + .284, 1.472, .176, .092, .018, .228)
  if (rand() > .27) {
    // Compressor case and stamped fan grille on wall brackets.
    const s = a - .94, h = 2.827
    rect(m.salt, 0xe2e3d7, s, h, .865, .569, .36, .257)
    b.bar(m.iron, 0x444843, pos(s - .134, h, .432), pos(s - .134, h, .449), .239, .239, 18)
    for (let k = -4; k <= 4; k++) {
      const span = Math.sqrt(.24 ** 2 - (.05 * k) ** 2)
      rect(m.salt, 0xecebea, s - .134, h + .05 * k, span * 2, .011, .011, .456)
    }
    b.bar(m.salt, 0xcfc8bc, pos(s + .375, h, .228), pos(s + .612, h - .583, .191), .048)
    b.bar(m.salt, 0xcfc8bc, pos(s + .612, h - .583, .191), pos(s + .612, .031, .191), .032)
  }
}

function house(b, m, rand, x, y, z, w, depth, floors, siding, kind, detail) {
  const h = 2.814 * floors, top = y + h, dz = depth * .5
  const roof = roofs[Math.floor(rand(0, roofs.length))]
  const blind = tint(0xbdb4a4, rand(.63, 1.24))
  b.box(m.concrete, 0xcabfa7, [x, y - 1.98, z], [w + .33, 4.06, depth + .31])
  b.box(m.plaster, siding, [x, y + h * .5, z], [w, h, depth])
  if (detail && kind === 1) {
    for (let i = 0; i < h - .25; i += .249) {
      b.box(m.paint, tint(siding, .63), [x, y + i, z], [w + .019, .022, depth + .016])
    }
  }
  facade(b, m, rand, x, y, z - dz, w, floors, 0, detail, blind, rand() > .2)
  if (abs(x) < 41) {
    const side = -Math.sign(x)
    facade(b, m, rand, x + side * w / 2, y, z, depth, floors, side, detail, blind, false)
  }
  b.box(m.iron, roof, [x, top, z], [w + .68, .16, depth + .78])
  if (kind) {
    const rise = .274 + .094 * kind
    const maxY = top + Math.tan(rise) * dz
    for (const k of [-1, 1]) {
      b.box(m.paint, roof, [x, top + (maxY - top) / 2 + .061, z + k * dz / 2],
        [w + .782, .126, (dz + .382) / cos(rise)], [k * rise, 0, 0])
      b.bar(m.salt, roof, [x - w * .5 - .39, top - .088, z + k * (dz + .35)],
        [x + w * .5 + .39, top - .088, z + k * (dz + .35)], .055)
      const x0 = x + w * .5 * k
      b.quad(m.far, siding, [x0, top, z - dz], [x0, top, z + dz], [x0, maxY, z + .015], [x0, maxY, z - .015])
      if (detail) {
        for (let i = -w * .5 - .29; i < w * .5 + .3; i += .287) {
          b.bar(m.iron, tint(roof, 1.2), [x + i, maxY + .143, z], [x + i, top + .019, z + k * (dz + .329)], .025, .025, 5)
        }
      }
    }
    b.bar(m.iron, roof, [x - w / 2 - .4, maxY + .146, z], [x + w / 2 + .4, maxY + .146, z], .103)
  } else {
    b.box(m.concrete, 0xe4decd, [x, top + .168, z], [w + .11, .329, depth + .133])
    b.box(m.salt, 0xc9cac0, [x + w * .21, top + .73, z + .764], [1.433, .94, 1.51])
  }
  if (detail && rand() > .32) {
    const x0 = x + w * .247
    b.bar(m.iron, 0x7a746b, [x0, top, z], [x0, top + 3.31, z], .024)
    b.bar(m.iron, 0x77766e, [x0 - .84, top + 3.22, z], [x0 + 1.12, top + 3.22, z], .014)
    for (let i = 0; i < 7; i++) {
      const u = x0 - .81 + i * .312
      b.bar(m.bright, 0xa8a69f, [u, top + 3.24, z - .632], [u, top + 3.24, z + .632], .012)
    }
  }
}

function residences(m) {
  const b = new Batch('腰越一丁目・住宅地')
  const rand = random(489)
  const pick = array => array[Math.floor(rand(0, array.length))]
  for (const s of [-1, 1]) {
    const base = s > 0 ? 1.09 : 2.37
    b.box(m.wall, 0x93836a, [84.83 * s, base - 2.27, 34.92], [159.18, 4.31, 56.94])
    // Older weatherboard and newer flat-roof houses along the railway.
    for (let x = s > 0 ? 11.86 : 10.36; x < 110;) {
      const w = rand(6.2, 10.19), depth = rand(6.2, 8.72)
      const z = 7.1 + depth / 2 + rand(.34, 2.47)
      const floors = x > 24 && rand() < .43 ? 3 : 2
      house(b, m, rand, s * x, base + rand(-.27, .44), z, w, depth, floors, pick(plaster),
        rand() < .35 ? 0 : Math.round(rand(.6, 2.47)), x < 33)
      x += w + rand(3.24, 6.28)
    }
    for (let i = 0; i < 5; i++) {
      const z = 22.44 + 9.63 * i + (s < 0 ? -1 : 2.1)
      const w = rand(6, 7.8)
      const x = s * (w * .5 + rand(6.19, 8.06))
      const y = slope(z) + (s < 0 ? 1.34 : .51)
      house(b, m, rand, x, y, z, w, rand(6.32, 8.447), 2, pick(plaster), i % 3, i < 3)
      b.box(m.concrete, 0xa0977b, [x, y - 4.012, z], [w + 1.25, 8, 9.75])
    }
    for (let i = 0; i < 14; i++) {
      const x = s * (15.55 + i * 9.39)
      const z = rand(24, 42)
      const h = rand(7, 14.83)
      b.box(m.far, pick(plaster), [x, h * .5, z], [rand(7.82, 14.32), h, 12])
      b.box(m.far, pick(roofs), [x, h, z], [12.22, .34, 13])
      for (let j = 0; j < 3; j++) b.box(m.far, 0x495252, [x, h - j * 2.91 - 1.32, z - 6], [6.14, 1.03, .123])
    }
  }
  // The school-side wall at the crest closes the sightline behind the player.
  b.box(m.wall, 0x9f9682, [0, 6, 61], [84, 11.68, 4.33])
  b.box(m.plaster, 0xd9d5ca, [-6.72, 15.197, 69], [41.12, 9.47, 14.7])
  for (let i = 0; i < 3; i++) {
    const h = 12.43 + i * 3.103
    b.box(m.concrete, 0xeaebdf, [-6.72, h + 1.12, 61.45], [41.51, .23, .721])
    for (let j = 0; j < 23; j++) b.box(m.window, 0x495964, [j * 1.72 - 25, h, 61.609], [1.53, 1.74, .115])
  }
  const fence = fenceMap()
  for (let i = 0; i < 10; i++) {
    const z = 12.51 + 2.12 * i
    const p = [5.311, slope(z) + 1.29, z], q = [5.311, slope(z + 2.12) + 1.29, z + 2.12]
    const u = [p[0], p[1] + 1.25, p[2]], w = [q[0], q[1] + 1.25, q[2]]
    b.bar(m.salt, 0x708179, p, u, .031)
    b.bar(m.salt, 0x829289, u, w, .028)
    b.quad(fence, 0x607268, p, q, w, u)
  }
  return b.finish()
}

function platform(m) {
  const b = new Batch('鎌倉高校前駅')
  const cream = 0xe4dcbb, timber = 0x553826, brown = 0x583c2f
  const light = surface(.57, .12, { emissive: 0xffd69f, emissiveIntensity: 1.29 })
  const panel = paintedTexture(1024, 312, c => {
    c.fillStyle = '#e9e6d9'
    c.fillRect(0, 0, 1024, 312)
    c.fillStyle = '#317654'
    c.fillRect(0, 212, 1024, 100)
    c.fillRect(41, 37, 122, 131)
    c.textAlign = 'center'
    c.fillStyle = '#142624'
    c.font = 'bold 90px "Hiragino Kaku Gothic ProN","Shonan JP",sans-serif'
    c.fillText('鎌倉高校前', 536, 105)
    c.font = 'bold 41px "Hiragino Kaku Gothic ProN","Shonan JP",sans-serif'
    c.fillText('Kamakurakōkōmae', 536, 175)
    c.fillStyle = '#fff'
    c.fillText('EN', 102, 94)
    c.fillText('腰 越   →', 861, 278)
    c.fillText('←  七里ヶ浜', 176, 278)
    c.font = 'bold 61px sans-serif'
    c.fillText('08', 102, 149)
  })
  const stationName = surface(.56, .08, { map: panel })
  b.box(m.concrete, 0xbeb6a5, [74.5, .295, 3.816], [56, 1.268, 4.23])
  b.box(m.asphalt, cream, [74.5, .907, 3.81], [56, .129, 4.131])
  b.box(m.stripe, 0xfbc450, [74.5, .976, 2.293], [56, .018, .29])
  b.box(m.stripe, 0xf9ebd8, [74.5, .976, 1.84], [56, .019, .132])
  b.box(m.salt, 0x565549, [73.5, 4.51, 3.74], [45.93, .173, 4.43], [.11, 0, 0])
  b.box(m.paint, cream, [73.5, 4.748, 1.56], [45.94, .196, .161])
  b.box(m.paint, timber, [73.5, 4.017, 3.41], [45.84, .238, .215])
  for (let i = 0; i < 14; i++) {
    const x = 51.83 + i * 3.3
    b.box(m.paint, brown, [x, 2.531, 3.46], [.176, 3.22, .176])
    b.box(m.salt, cream, [x, 4.3, 3.643], [.147, .174, 4.13], [.11, 0, 0])
    b.beam(m.paint, timber, [x, 3.11, 3.46], [x, 4.41, 2.12], .094, .086)
    b.box(light, 0xfff1ca, [x + .76, 4.388, 2.23], [1.12, .066, .144])
    if (i % 3 === 0) {
      b.box(m.paint, 0x675233, [x + 1.48, 1.413, 4.15], [2.684, .125, .522])
      b.box(m.paint, 0x6a5947, [x + 1.48, 1.712, 4.442], [2.684, .53, .116])
      for (const k of [.5, 2.44]) b.box(m.iron, 0x49443c, [x + k, 1.18, 4.15], [.095, .41, .34])
    }
  }
  for (const x of [49, 62.84, 82.68, 98.87]) {
    for (const k of [-1.44, 1.44]) b.box(m.paint, timber, [x + k, 2.13, 3.54], [.098, 2.37, .089])
    b.box(m.salt, cream, [x, 2.917, 3.42], [3.11, .973, .071])
    b.quad(stationName, 0xffffff, [x + 1.516, 2.45, 3.377], [x - 1.516, 2.45, 3.377],
      [x - 1.516, 3.38, 3.377], [x + 1.516, 3.38, 3.377])
  }
  b.box(m.paint, 0xd6c0a0, [73.24, 2.344, 4.95], [9.4, 2.773, 2.34])
  b.box(m.window, 0x597067, [73.24, 2.686, 3.763], [6.73, 1.135, .118])
  b.box(m.paint, 0x43362d, [73.24, 4.03, 4.51], [10.38, .533, 3.94])
  for (let k = 0; k < 12; k++) b.box(m.paint, timber, [69.912 + k * .6, 2.737, 3.681], [.079, 1.38, .098])
  return b.finish()
}

function highwayLights(m) {
  const b = new Batch('海沿いの街灯')
  for (const x of [-124, -78, -34, 25.7, 67.91, 102.5, 148]) {
    const z = -13.286
    b.bar(m.salt, 0xa8a79e, [x, WALK, z], [x, 6.94, z], .088, .055, 10)
    for (let i = 0; i < 5; i++) {
      const p = a => [x, 6.94 + sin(a) * 1.26, z + 1.26 * (1 - cos(a))]
      b.bar(m.salt, 0xbdb9ac, p(i * .31416), p((i + 1) * .31416), .054)
    }
    b.ball(m.iron, 0x8e8a7c, [x, 8.21, z + 1.4], [.198, .137, .428])
    b.ball(m.paint, 0xddd8bf, [x, 8.144, z + 1.49], [.164, .114, .301])
  }
  return b.finish()
}

export function district(base, images) {
  const m = { ...base, plaster: surface(.846, 0, {
    normalMap: images['concrete-n'], normalScale: new T.Vector2(.34, .34),
  }, 3) }
  const group = new T.Group()
  group.add(residences(m), platform(m), highwayLights(m))
  return group
}

// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { mergeVertices } from './three.js'
import { Batch, abs, PI, random, tint, instances } from './geometry.js'
import { gauge, railEnd } from './layout.js'

function crossingDeck(b, m) {
  const rand = random(351)
  // Steel flangeways continue through the ribbed rubber/concrete deck.
  for (const s of [-1, 1]) {
    b.box(m.asphalt, 0xe5e3de, [0, -.116, s * 2.205], [6.47, .23, 1.39])
    b.box(m.concrete, 0xbbb7ac, [s * 3.906, -.16, 2.171], [1.37, .316, 1.456])
    b.box(m.concrete, 0xa69d89, [s * 3.906, -.16, -2.171], [1.37, .316, 1.456])
    b.box(m.stripe, 0xeeebe0, [s * 2.964, .002, 0], [.11, .007, 5.82])
    for (const z of [1.485, .648, -.648, -1.485]) {
      b.box(m.iron, 0x47453c, [1.58 * s, -.022, z], [3.16, .036, .047])
    }
    b.box(m.iron, 0x52483d, [0, -.063, s * .427], [6.245, .111, .045])
    b.box(m.stripe, 0xdb8e25, [0, -.002, s * 1.36], [5.87, .009, .118])
    b.box(m.iron, 0x58544a, [3.19 * s, -.079, 0], [.093, .161, 2.96])
    for (let i = -6; i <= 6; i++) {
      // Raised anti-trespass combs either side of the road.
      if (abs(abs(i * .202) - gauge * .5) < .107) continue
      for (let k = 0; k < 3; k++) {
        const z = .202 * i + .066 * k
        b.box(m.paint, tint(0xcc8425, rand(.82, 1.22)), [s * 3.468, -.05, z], [.471, .148, .053])
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = .783 * (i - 3.5)
    for (const z of [-1.041, 0, 1.041]) {
      const width = z === 0 ? .812 : .916
      b.box(m.concrete, tint(0xf0bc7b, rand(.87, 1.19)), [x, -.087, z], [.777, .16, width])
      for (const dz of [-.31, .31]) {
        for (const dx of [-.31, .31]) {
          b.bar(m.iron, 0x69604c, [x + dx, -.009, z + dz], [x + dx, -.003, z + dz], .019, .016, 6)
        }
      }
    }
  }
  for (let i = -28; i <= 28; i++) {
    for (const z of [-1.041, 0, 1.041]) {
      b.box(m.rubber, 0x6a5240, [i * .109, -.007, z], [.009, .003, .786])
    }
  }
  b.box(m.rubber, 0x231f1b, [0, -.22, 0], [6.7, .189, 3.24])
}

function rails(b, m) {
  const rand = random(12345)
  const half = gauge / 2
  for (const s of [-1, 1]) {
    const z = half * s
    // Rusty foot, web and rolled-steel head with the bright wheel polish on top.
    for (let i = -railEnd; i < railEnd; i += 12) {
      const x = i + 6
      b.box(m.iron, 0x754632, [x, -.134, z], [11.996, .022, .134])
      b.box(m.iron, tint(0x79432d, rand(.71, 1.19)), [x, -.08, z], [11.996, .097, .029])
      b.box(m.iron, 0x83503b, [x, -.031, z], [11.996, .04, .067])
      b.box(m.bright, 0xc4bcb2, [x, -.0075, z], [11.996, .014, .061])
      for (const k of [-1, 1]) {
        b.box(m.bright, 0x887c70, [x, -.006, z + k * .031], [11.996, .008, .008], [k * .76, 0, 0])
        if (abs(i) < 43) {
          b.box(m.iron, 0x5a3829, [i, -.081, z + k * .021], [.56, .07, .018])
          for (const dx of [-.212, -.089, .089, .212]) {
            b.bar(m.iron, 0x88664e, [i + dx, -.081, z + k * .029], [i + dx, -.081, z + k * .041], .021, .016, 6)
          }
        }
      }
    }
    b.box(m.ballast, 0xfaf4e5, [s * (railEnd + 3.22) * .5, -.434, 0], [railEnd - 3.22, .443, 3.94])
    const len = railEnd - 4.59
    const mid = s * (railEnd + 4.59) * .5
    // The station-side protective fence is concrete with three slender beams.
    b.box(m.concrete, 0xadab9e, [mid, .707, -1.99], [len, .117, .126])
    for (const y of [.333, .496]) b.box(m.salt, 0xb8aea0, [mid, y, -1.99], [len, .046, .059])
    b.box(m.salt, 0xfffcef, [mid, .826, 1.92], [len, .11, .16])
    for (const y of [.313, .547]) b.bar(m.iron, 0x918a7c, [s * 4.61, y, 1.92], [s * railEnd, y, 1.92], .026)
    for (let x = 4.62; x < railEnd; x += 2.2) {
      b.box(m.concrete, tint(0xb0aaa0, rand(.9, 1.17)), [x * s, .29, -1.99], [.137, .849, .142])
      b.bar(m.salt, 0xfff6e6, [x * s, .04, 1.92], [x * s, .843, 1.92], .063)
    }
  }
  for (let i = -247; i <= 247; i++) {
    const x = i * .654 + rand(-.018, .018)
    if (abs(x) < 3.33) continue
    const isWood = i % 11 === 1
    b.box(isWood ? m.wood : m.concrete, tint(isWood ? 0x63422f : 0xa49581, rand(.67, 1.11)),
      [x, -.239, rand(-.045, .045)], [.224, .149, 2.038], [0, rand(-.019, .019), 0])
    if (abs(x) > 39) continue
    for (const s of [-1, 1]) {
      const z = s * half
      b.box(m.iron, 0x573825, [x, -.155, z], [.192, .024, .326])
      for (const k of [-1, 1]) {
        b.box(m.iron, 0x977654, [x, -.128, z + k * .078], [.084, .022, .086], [k * .243, 0, 0])
        b.bar(m.iron, 0x503429, [x, -.15, z + k * .117], [x, -.093, z + k * .117], .03, .023, 6)
      }
    }
  }
}

export function railway(m) {
  const b = new Batch('江ノ電・軌道')
  rails(b, m)
  crossingDeck(b, m)
  const group = b.finish()
  // Individual angular chips break the silhouette and catch the grazing light.
  const rand = random(996)
  // Keep 12 shared positions rather than transforming 60 per stone.
  const chip = mergeVertices(new T.IcosahedronGeometry(1).deleteAttribute('normal').deleteAttribute('uv'))
  const pos = chip.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const k = 1 + .215 * Math.sin(8 * pos.getX(i) + 5 * pos.getZ(i) + 2 * pos.getY(i))
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k)
  }
  chip.computeVertexNormals()
  const bed = new T.MeshStandardMaterial({ roughness: .91, flatShading: true })
  for (const sign of [-1, 1]) {
    const chips = instances(group, chip, bed, 5000, (obj, c) => {
      let x, z
      do {
        x = rand(3.75, 20.61)
        z = rand(-1.89, 1.89)
      } while (abs(z) < 1.053 && abs(x - Math.round(x / .654) * .654) < .13)
      obj.position.set(x * sign, rand(-.22, -.194), z)
      obj.rotation.set(rand(0, PI), rand(0, PI), rand(0, PI))
      const r = rand(.015, .048)
      obj.scale.set(r, r * rand(.56, .99), r * rand(.53, 1.21))
      c.set(rand() < .62 ? 0x827267 : 0x514e4b).multiplyScalar(rand(.31, 1.38))
    }, false)
    chips.name = '道床・砕石'
  }
  return group
}

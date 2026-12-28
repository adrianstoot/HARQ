// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { random, surface, paintedTexture, PI, sin, cos } from './geometry.js'

const texFiles = ['asphalt', 'concrete', 'ballast', 'metal']

export async function loadImages() {
  const loader = new T.TextureLoader()
  const files = [
    ['sky', 'sky-log.webp'], ['swell', 'swell.png'], ['spray', 'spray.png'],
    ...texFiles.flatMap(key => ['', '-n', '-r'].map(ext => [key + ext, `surfaces/${key}${ext}.webp`])),
  ]
  return Object.fromEntries(await Promise.all(files.map(async ([key, path]) => {
    const map = await loader.loadAsync(path)
    map.wrapS = T.RepeatWrapping
    if (key !== 'sky') map.wrapT = T.RepeatWrapping
    if (texFiles.includes(key)) map.colorSpace = T.SRGBColorSpace
    map.anisotropy = ['spray', 'swell'].includes(key) ? 2 : 8
    return [key, map]
  })))
}

// The asphalt's aggregate is tiled; paint, wheel tracks, patches and crack
// repairs use a unique UV set laid out in actual road coordinates.
function roadOverlay() {
  const rand = random(505)
  return paintedTexture(1024, 2048, (c, w) => {
    const pixels = w / 8
    c.scale(pixels, pixels)
    c.translate(4, -2.9)
    c.fillStyle = '#74777c'
    c.fillRect(-4, 2.9, 8, 16.01)
    for (let i = 0; i < 4600; i++) {
      const x = rand(-4, 4), y = rand(2, 20)
      c.fillStyle = rand() > .5 ? '#20201b09' : '#f3eddb09'
      c.fillRect(x, y, rand(.002, .05), rand(.08, 1.8))
    }
    for (const x of [-3.31, -2.33, -.91, .89, 2.42, 3.3]) {
      const brush = c.createLinearGradient(x - .32, 0, x + .32, 0)
      brush.addColorStop(0, '#24212700')
      brush.addColorStop(.5, '#2321264b')
      brush.addColorStop(1, '#18191200')
      c.fillStyle = brush
      c.fillRect(x - .32, 2.9, .64, 16)
    }
    for (const [x, y, dx, dy] of [[2.27, 5.57, .53, 4.13], [-2.87, 10.1, 1.25, 1.72], [-3.1, 3.38, 6.3, .66], [-.7, 7.34, .98, .94]]) {
      c.fillStyle = '#29293446'
      c.strokeStyle = '#24252964'
      c.lineWidth = .012
      c.fillRect(x, y, dx, dy)
      c.strokeRect(x, y, dx, dy)
    }
    const paint = '#f5f2df'
    c.fillStyle = paint
    // Pedestrian crossing, stop bar and a slightly skewed traffic arrow.
    for (let i = -3; i <= 3; i++) c.fillRect(i * .87 - .218, 3.15, .435, 1.35)
    c.fillRect(-3.06, 4.93, 3.02, .29)
    c.fillRect(-.059, 5.21, .118, 1.88)
    c.fillRect(-.059, 9.17, .118, 1.98)
    c.fillRect(-.059, 13.79, .118, 2.1)
    c.save()
    c.translate(1.45, 8.13)
    c.rotate(-.06)
    c.beginPath()
    for (const [x, y] of [[-.105, -1.1], [.105, -1.1], [.105, .21], [.33, .12], [0, 1.16], [-.33, .12], [-.105, .21]]) c.lineTo(x, y)
    c.fill()
    c.restore()
    c.save()
    c.translate(-1.49, 6.21)
    c.scale(.8, 1.35)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '900 188px "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", "Shonan JP", sans-serif'
    c.scale(1 / 155, 1 / 155)
    for (const [i, glyph] of [...'止まれ'].entries()) {
      c.fillText(glyph, 0, 170 * i, 188)
    }
    c.restore()
    // Irregular flakes through the thermoplastic, in several length scales.
    for (let i = 0; i < 11700; i++) {
      c.fillStyle = rand() > .3 ? '#505157aa' : '#8888839c'
      const x = rand(-3.31, 3.31), y = rand(3, 10.5)
      const s = rand(.004, .03)
      c.fillRect(x, y, s * rand(.32, 1.32), s * rand(1, 2.1))
    }
    function fracture(x, y, angle, length, width, level) {
      const path = new Path2D()
      path.moveTo(x, y)
      for (let d = 0; d < length; d += .048) {
        const a = angle + rand(-1, 1)
        angle += rand(-.18, .18)
        x += .048 * cos(a)
        y += .048 * sin(a)
        path.lineTo(x, y)
        if (level && rand() < .045) fracture(x, y, angle + rand(-1.6, 1.6), length * .42, width * .57, level - 1)
      }
      c.lineWidth = width * 3
      c.strokeStyle = '#332d2933'
      c.stroke(path)
      c.lineWidth = width
      c.strokeStyle = '#252127ce'
      c.stroke(path)
    }
    for (let i = 0; i < 44; i++) {
      fracture(rand(-3.6, 3.6), rand(2, 18), rand(-PI, PI), rand(.38, 2.53), rand(.004, .019), 2)
    }
  }, false)
}

// These materials are only used on static, baked-in-place geometry.
function weather(m, id, images, declarations, code, extra = {}) {
  m.customProgramCacheKey = () => id
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { saltMap: { value: images.spray }, ...extra })
    shader.vertexShader = 'varying vec3 site;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nsite = position;'
    )
    shader.fragmentShader = `uniform sampler2D saltMap;
      varying vec3 site;
      ${declarations}\n` + shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + code
    )
  }
  return m
}

export function materials(images) {
  function pbr(key, tile, relief, roughness, metalness, cast = true) {
    const m = surface(roughness, metalness, {
      map: images[key], roughnessMap: images[key + '-r'], normalMap: images[key + '-n'],
      normalScale: new T.Vector2(relief, relief),
    }, tile, cast)
    m.name = key
    return m
  }
  const asphalt = () => pbr('asphalt', 4, .7, 1, 0, false)
  const mottling = /* glsl */`
    vec2 st = site.xz;
    vec3 wear = texture2D(saltMap, st * .155).rgb;
    float haze = texture2D(saltMap, st * .048 + vec2(.15,.57)).x;
    diffuseColor.rgb *= .76 + .25 * wear.x + .24 * haze;
    roughnessFactor = clamp(roughnessFactor + (haze - .5) * .26, .54, .98);
  `
  const road = weather(asphalt(), 'approach', images, 'uniform sampler2D paint;', mottling + /* glsl */`
    vec3 mask = texture2D(paint, vec2(st.x * .125 + .5, 1.0 - (st.y - 2.9) / 16.0)).rgb;
    float fade = 1.0 - smoothstep(16.0,18.8,st.y);
    float solid = smoothstep(.59,.93,mask.r) * fade;
    float flake = smoothstep(.20,.47,wear.y * .5 + wear.z * .35 + diffuseColor.r * 1.35);
    float lane = max(solid * flake, solid * .21);
    vec3 old = diffuseColor.rgb * mix(vec3(1.), min(vec3(1.15), mask * mask * 4.65), fade);
    diffuseColor.rgb = mix(old, vec3(.63,.61,.525) * (.74 + wear.x * .31) + old * .56, lane);
    roughnessFactor *= 1.0 - .18 * lane;
  `, { paint: { value: roadOverlay() } })
  const stripe = weather(surface(.69, .03, {
    normalMap: images['asphalt-n'], normalScale: new T.Vector2(.5, .5),
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  }, 4, false), 'stripe', images, '', /* glsl */`
    vec3 chip = texture2D(saltMap, site.xz * .13).rgb;
    float a = texture2D(saltMap, site.xz * .42).g;
    diffuseColor.rgb *= .38 + .57 * smoothstep(.33,.50,chip.r*.6 + a*.48 + (chip.b-.5)*.42);
  `)
  const wall = weather(pbr('concrete', 3, .83, 1, .02), 'rain', images, '', /* glsl */`
    vec2 xy = vec2(site.z + site.x, site.y - max(0.,site.z - 2.9) * .193);
    vec3 grain = texture2D(saltMap, xy * vec2(.31,.046)).rgb;
    vec3 streak = texture2D(saltMap, xy * vec2(1.43,.071)).rgb;
    float rain = smoothstep(.43,.85,.65*grain.x + .35*streak.x);
    float moss = 1.0 - smoothstep(.02,.48, xy.y + .42*(grain.y-.5));
    vec3 stain = mix(vec3(1.),vec3(.32,.33,.28),rain * .72);
    diffuseColor.rgb *= mix(stain,vec3(.18,.25,.081),moss * .73);
    diffuseColor.rgb += vec3(.075) * smoothstep(.64,.94,grain.y + .27*(streak.y-.5));
    roughnessFactor -= rain * .15;
  `)
  return {
    road, stripe, wall,
    asphalt: weather(asphalt(), 'coast', images, '', mottling),
    concrete: pbr('concrete', 3, .61, 1, .01),
    ballast: pbr('ballast', 1.6, .95, 1, .01, false),
    salt: pbr('metal', 1, .48, .78, .31),
    // Shared substrates; individual colours and dirt are baked into vertices.
    iron: surface(.59, .52), bright: surface(.245, .8), enamel: surface(.33, .26),
    matte: surface(.93, 0), rubber: surface(.76, .08), paint: surface(.62, .08),
    window: surface(.105, .56, { envMapIntensity: 1.28 }),
    cable: surface(.73, .21, {}, 0, false),
    far: surface(.85, .01, { side: T.DoubleSide }, 0, false),
    wood: pbr('concrete', .78, .45, .94, 0),
  }
}

// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { Batch, PI, random, tint, sin, cos, abs, mix, surface } from './geometry.js'
import { QUAY, qSun, sand, SEA, sunlight } from './layout.js'

// The same measured sky radiance is used for the view, the reflection
// convolution, and the water. Undo log encoding *before* doing any lighting.
const skyGLSL = /* glsl */`
  uniform sampler2D sky;
  uniform float azimuth;
  uniform vec3 sun;
  uniform float capture;
  const vec3 sunlight = vec3(1., .662, .315);
  vec3 atmosphere(vec3 ray) {
    float h = max(ray.y, .001);
    float latitude = asin(clamp(h,0.,1.));
    // Place the 13-degree sun of the panorama at our 10.4-degree elevation.
    latitude += .0438 * smoothstep(0., .18, h) * (1.0 - smoothstep(.3,1.,h));
    vec2 uv = vec2(.5 + (atan(ray.x,-ray.z) - azimuth) * .15915494, latitude * .63661977);
    vec3 hdr = exp2(texture2D(sky,uv).rgb * 10. - 6.);
    float angle = length(ray - sun);
    float west = exp(-angle * angle * 4.2);
    float belt = exp(-6.8*h);
    vec3 blue = vec3(.416,.774,1.171);
    vec3 gold = vec3(1.97,.867,.25);
    vec3 day = hdr/(1.+.568*hdr) * mix(blue,gold,min(1., .68*west + .82*belt));
    day += (.028 + .47*west) * belt * vec3(1.,.54,.205);
    day += vec3(1.,.533,.146) * (.16 * exp(-angle * 6.) + 1.24 * exp(-angle*23.));
    // Keep the delta component out of the indirect-light captures.
    float disk = 1. - smoothstep(.0095,.0145,angle);
    day += disk * 56. * vec3(1.,.87,.65) * (1. - capture);
    return mix(day, min(day,vec3(2.9,2.1,1.5)), capture);
  }
`

const seaVertex = /* glsl */`
  uniform float time;
  varying vec3 seaPosition;
  varying vec2 slope;
  varying float breakHeight;
  void wave(inout vec3 p, vec2 k, float amp, float speed, float start) {
    float phase = dot(p.xz,k) - time * speed + start;
    p.y += amp * sin(phase);
    slope += k * amp * cos(phase);
  }
  void main() {
    vec3 p = position;
    slope = vec2(0.);
    float nearShore = smoothstep(-86.,-33.,p.z);
    float fade = 1. - smoothstep(-45.,-22.,p.z);
    wave(p,vec2(.18,.67), .125, 1.94, .3);
    wave(p,vec2(-.39,.93),.072, 2.37, 2.6);
    wave(p,vec2(.33,1.79),.038, 3.18, 1.9);
    wave(p,vec2(.029,.44),.19*nearShore, 1.57, 2.5);
    wave(p,vec2(1.19,.31),.033*(1.-fade), 1.83, 2.14);
    wave(p,vec2(-2.17,.61),.014*(1.-fade), 1.64, .35);
    breakHeight = p.y - position.y;
    p.y = position.y + breakHeight * (.6 + .4 * fade);
    slope *= .62 + .38*fade;
    p.z -= nearShore * sin(position.z*.44 + position.x*.029 - time*1.57) * .33;
    seaPosition = p;
    gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);
  }
`

const seaFragment = skyGLSL + /* glsl */`
  uniform float time;
  uniform sampler2D swell;
  uniform sampler2D spray;
  varying vec3 seaPosition;
  varying vec2 slope;
  varying float breakHeight;
  vec3 ripples(vec2 st, float scale, vec2 flow) {
    return texture2D(swell, st * scale - time * flow).rgb * 2. - 1.;
  }
  void main() {
    vec3 p = seaPosition;
    vec2 st = p.xz;
    vec3 V = cameraPosition - p;
    float d = length(V);
    V /= d;
    vec2 u = mat2(.868,-.496,.496,.868) * st;
    vec3 longR = ripples(st, .016, vec2(.005,.032));
    vec3 midR = ripples(u, .044, vec2(-.012,.056));
    vec3 fine = ripples(st - longR.xy*.048,.129,vec2(.018,.077));
    vec3 capillary = ripples(u - midR.xy*.03,.311,vec2(-.07,.084));
    vec2 n = slope * (1. - smoothstep(130.,570.,d));
    n += longR.xy * .112 + midR.xy * .081 + fine.xy * .076 + capillary.xy * .052;
    vec3 N = normalize(vec3(-n.x,1.,-n.y));
    vec3 reflection = reflect(-V,N);
    float ndv = clamp(dot(N,V),.002,1.);
    float fresnel = .025 + .935 * pow(1.0-ndv,5.);
    float angle = length(normalize(reflection.xz)-normalize(sun.xz));
    float warm = exp(-angle * angle * 22.6);
    vec3 deep = vec3(.006,.06,.108);
    vec3 shallow = vec3(.041,.163,.186);
    vec3 body = mix(deep,shallow,smoothstep(-78.,-25.,p.z));
    body *= .81 + .53 * n.y + .19*longR.z;
    vec3 env = atmosphere(normalize(vec3(reflection.x,abs(reflection.y)*.64+.14,reflection.z)));
    vec3 skyColor = mix(vec3(.052,.164,.276),vec3(.31,.217,.151),warm);
    vec3 reflected = .68 * skyColor + .193 * min(env,vec3(1.7,1.46,1.27));
    // The island interrupts the sky just above the reflection horizon.
    vec2 coast = normalize(reflection.xz);
    float island = 1. - smoothstep(.086,.157,length(coast - vec2(.477,-.879)));
    reflected = mix(reflected,vec3(.133,.102,.085),island*(1.-smoothstep(.003,.056,abs(reflection.y))));
    vec3 color = mix(body, reflected, .085 + .74*fresnel);
    color *= .82 + .27 * smoothstep(-.3,.29, n.y + midR.z*.2);

    // Narrow glints on resolved facets. A wider lobe accounts for distant,
    // subpixel waves instead of letting the glitter die at the mip boundary.
    float lobe = max(dot(sun, reflection),0.);
    float distanceLobe = smoothstep(85.,540.,d);
    float broad = pow(lobe, 153.)*.86;
    float glint = pow(lobe, mix(3180.,295.,distanceLobe)) * mix(58.,2.14,distanceLobe);
    color += vec3(1.,.573,.231) * (broad + glint) * (.19 + 1.19*fresnel);
    float path = exp(-380.*angle*angle);
    color += sunlight * path * distanceLobe * .96;
    // Tidal swash and torn foam at the crests of the shoaling waves.
    float opacity = 1.;
    if (p.z > -83.) {
      vec2 flow = vec2(.008,-.054)*time;
      vec3 f = texture2D(spray, st*.106 + .039*longR.xy + flow).rgb;
      vec3 f2 = texture2D(spray,u*.396 + flow*.41).rgb;
      float bed = -3.15 + (p.z + 15.65)*.113;
      float swash = 1. - smoothstep(-.095,.49,p.y - bed + .46*(f.r-.49));
      float crest = smoothstep(.169,.49,breakHeight + .17*longR.z + .36*(f.r-.43));
      float foam = smoothstep(.27,.79,swash + .93*crest + .39*f2.r - .62*f.g);
      vec3 froth = vec3(1.09,1.02,.84)*(.32 + .72*f2.g + .09*f.r);
      color = mix(color,froth,foam*smoothstep(-83.,-43.,p.z));
      float wetDepth = p.y - bed + .078 * (f2.g - .65) + .043 * (f.r - .6);
      float edge = smoothstep(.0,.089,wetDepth);
      color = mix(vec3(.238,.157,.086)*(.61+f.r) + .36*foam*froth, color, edge);
      opacity = smoothstep(-.005,.062,wetDepth);
    }
    float mist = 1. - exp(-d*.001);
    color = mix(color, mix(vec3(.33,.441,.55),vec3(.72,.421,.217),warm),mist*.73);
    gl_FragColor = vec4(mix(color,min(color,vec3(1.25)),capture),opacity);
  }
`

function ocean(uniforms) {
  // The denser rows are on the beach; one mesh continues to the horizon.
  const g = new T.PlaneGeometry(1, 1, 200, 120)
  const vertices = g.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const t = vertices.getX(i) * 2
    const u = vertices.getY(i) + .5
    const d = 44 * u + 93 * (u ** 3) + 3300 * (u ** 12)
    const x = 52 * t + (t ** 3) * 35 + (t ** 19) * 3420 + t * d
    vertices.setXYZ(i, x, SEA, -21 - d)
  }
  const mesh = new T.Mesh(g, new T.ShaderMaterial({
    uniforms, vertexShader: seaVertex, fragmentShader: seaFragment, side: T.DoubleSide,
    transparent: true, forceSinglePass: true,
  }))
  mesh.renderOrder = -1 // wet sand underneath; windows and light lenses over it
  mesh.name = '相模湾・うねり'
  return mesh
}

function sandbar(images) {
  const b = new Batch('七里ヶ浜')
  const beach = surface(.86, .02, {
    map: images.concrete, normalMap: images['asphalt-n'], normalScale: new T.Vector2(.57, .57),
  }, 2.52, false)
  beach.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 site;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nsite = position;'
    )
    shader.uniforms.grain = { value: images.spray }
    shader.fragmentShader = 'varying vec3 site; uniform sampler2D grain;\n' + shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>', /* glsl */`
      #include <roughnessmap_fragment>
      vec3 tide = texture2D(grain, site.xz * .032).rgb;
      vec3 shell = texture2D(grain, site.xz * vec2(.123,.438)).rgb;
      float shore = site.z + tide.r*1.5 + .38*sin(site.x*1.6) + .18*shell.r;
      float wet = 1.0 - smoothstep(-27.,-24.9,shore);
      float runnel = abs(fract(shore*.64 + .073*shell.g + .243*tide.g) - .5);
      float rim = (1.0 - smoothstep(.0,.065,runnel)) * (1. - smoothstep(1.,5.,abs(shore+25.)));
      roughnessFactor = mix(.89,.295+.087*shell.r,wet);
      diffuseColor.rgb *= (1. - .52*wet - .108*rim) * (.62 + .42*tide.x + .164*shell.x);
      `
    )
  }
  b.quad(beach, 0xb6a492, [-170, sand(QUAY), QUAY], [170, sand(QUAY), QUAY],
    [170, sand(-40), -40], [-170, sand(-40), -40])
  const rand = random(199)
  const pebble = surface(.76, .04, {}, 0, false)
  const rock = new T.DodecahedronGeometry(1)
  for (let i = 0; i < 680; i++) {
    const x = rand(-47, 47), z = rand(-27.8, -16.14)
    const r = rand(.01, .054) * (z > -17.7 ? rand(1, 8) : 1)
    b.geom(pebble, tint(0x6d6156, rand(.15, 1.59)), rock, [x, sand(z), z],
      [r, r * .58, r * .8], [rand(-.3, .3), rand(0, 5), 0])
  }
  // Wrack follows the last high-water line, not an even scatter of dots.
  for (let i = 0; i < 155; i++) {
    const x = rand(-46, 46), z = -23.47 + .47 * sin(x * .73) + rand(-1.15, 1.16)
    const clump = rand(0, 1) ** 2
    for (let k = 0; k < clump * 11; k++) {
      const a = x + rand(-.43, .43), t = z + rand(-.17, .17)
      const r = rand(.008, .036)
      const shell = rand() > .72
      b.geom(pebble, tint(shell ? 0xf3e2ba : 0x4c412d, rand(.34, 1.22)), rock,
        [a, sand(t) + .002, t], [r * (shell ? 1 : 2.34), r * .36, r * .69],
        [rand(-.21, .21), rand(-1.16, 1.16), 0])
    }
  }
  return b.finish()
}

function mountains(b, noise) {
  const rand = random(2020)
  const ranges = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  ranges.userData.cast = false
  ranges.onBeforeCompile = shader => {
    shader.uniforms.valleys = { value: noise }
    shader.vertexShader = 'varying vec3 ridge;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nridge = position;'
    )
    shader.fragmentShader = 'varying vec3 ridge; uniform sampler2D valleys;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>', /* glsl */`
      #include <color_fragment>
      float d = length(ridge.xz);
      float h = max(ridge.y / d,0.);
      vec2 p = vec2(atan(ridge.x,-ridge.z) * 2.76 + d*.0018, h*1.67);
      float folds = texture2D(valleys,p + vec2(1.22*h,0.)).r - .5;
      float forest = texture2D(valleys,p * vec2(3.89,5.1) + vec2(.22*folds-h,0.)).r - .5;
      diffuseColor.rgb *= 1. + smoothstep(.0,.024,h)*(.146*folds + .062*forest);
      `
    )
  }
  // Each range gets paler at sea level, where the optical depth is greatest.
  for (let j = 0; j < 3; j++) {
    const radius = 2460 - j * 410
    const profile = a => {
      const mainland = T.MathUtils.smoothstep(abs(a), .43 + .18 * j, 1.48)
      const h = .014 * sin(7 * a + j * 2) + .009 * sin(18 * a - j) + .004 * sin(36 * a + .7) + .002 * sin(109 * a)
      const top = .003 - .011 * j + mainland * (.091 - .022 * j) + h * (.3 + mainland) + rand(.0002, .0026)
      const sun = Math.exp(-((a - qSun) ** 2) * 2.36)
      const haze = new T.Color().setRGB(.297, .392, .485).lerp(new T.Color().setRGB(1.03, .594, .291), sun)
      const peak = new T.Color().setRGB(.162, .224, .312).lerp(new T.Color().setRGB(.74, .386, .192), sun)
      const high = T.MathUtils.smoothstep(top, .003, .074)
      return {
        p: [radius * sin(a), SEA + radius * top, -radius * cos(a)],
        c: haze.multiplyScalar(1 - .237 * j),
        peak: haze.clone().lerp(peak.multiplyScalar(1 - .257 * j), high),
      }
    }
    let last = profile(-PI)
    for (let i = 1; i <= 2048; i++) {
      const next = profile((i / 1024 - 1) * PI)
      const [l, , z0] = last.p, [r, , z1] = next.p
      if (Math.max(next.p[1], last.p[1]) > SEA) {
        b.quad(ranges, [last.c, next.c, next.peak, last.peak], [l, SEA - 2, z0], [r, SEA - 2, z1], next.p, last.p)
      }
      last = next
    }
  }
}

function promontories(b, solid, noise) {
  const rand = random(871)
  const tree = new T.IcosahedronGeometry(1)
  const scrub = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  scrub.userData.cast = false
  scrub.onBeforeCompile = shader => {
    shader.uniforms.scrub = { value: noise }
    shader.vertexShader = 'varying vec3 site;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nsite = position;'
    )
    shader.fragmentShader = 'varying vec3 site; uniform sampler2D scrub;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>', /* glsl */`
      #include <color_fragment>
      vec2 p = vec2(abs(site.x)-site.z,site.y);
      float cover = texture2D(scrub,p*.049).r + texture2D(scrub,p*.164).r * .7;
      float hue = smoothstep(.56,1.3,cover);
      diffuseColor.rgb *= mix(vec3(.75,.77,.84), vec3(1.19,1.22,1.04),hue);
      `
    )
  }
  // The bridge abuts the Katase waterfront. Successively closer headlands
  // occlude one another as the walker moves along Route 134.
  function shore(side, profile, distant) {
    const air = new T.Color(side > 0 ? 0xada093 : 0x889aab)
    const glade = new T.Color(side > 0 ? 0x433f31 : 0x303e39)
    const humidity = d => T.MathUtils.clamp(d * .00089, .18, .77)
    let prev
    for (let i = 1; i < profile.length; i++) {
      const [x0, a, y0] = profile[i - 1], [x1, d, y1] = profile[i]
      const n = Math.ceil(Math.hypot(x1 - x0, a - d) / (distant ? 5.14 : 2.25))
      for (let j = prev ? 1 : 0; j <= n; j++) {
        const u = j / n
        const x = side * mix(x0, x1, u), z = -mix(a, d, u)
        const h = mix(y0, y1, u) + sin(x * .28 - z * .17) * 1.24 + rand(-.81, .92)
        const fog = humidity(Math.hypot(x, z))
        const shade = glade.clone().multiplyScalar(.82 + .21 * cos(z * .37)).lerp(air, fog * .52)
        const low = new T.Color(0x302f2a).lerp(air, fog * .44)
        const p = [x, SEA + h, z], q = [x, SEA - 1.74, z]
        if (prev) {
          b.quad(scrub, [prev.low, low, shade, prev.shade], prev.q, q, p, prev.p)
          // A revetment, dark rock and low pines sit between the town and
          // the water. Even the most distant buildings sit above this line.
          const shore = v => [v[0] - side * 10, SEA + 1.39, v[2] + 6.23]
          b.beam(scrub, low, shore(prev.q), shore(q), 3.71)
        }
        prev = { p, q, low, shade }
        for (let k = 0; k < 3; k++) {
          const r = rand(.71, 1.92) * (distant ? 1.69 : 1)
          const center = k ? [x + rand(-2, 2), SEA + h - rand(.17, .77), z + rand(-1.5, 1.5)]
            : [x - side * 9.3, SEA + 3.1, z + 6.49]
          b.geom(scrub, tint(shade, rand(.77, 1.06)), tree, center, [r, r * rand(.53, .96), r])
        }
        if (h < 8 || rand() > (distant ? .57 : .095) || z > -27) continue
        const w = rand(4.7, 9.1), height = rand(5.48, distant ? 16.74 : 8.78)
        const cx = x - side * 4.4, cz = z + 2.6, floor = SEA + 2.58
        const face = new T.Color(0xd3be9c).multiplyScalar(rand(.16, .47)).lerp(air, fog * .46)
        const window = new T.Color(0x172532).lerp(air, fog * .42)
        b.box(solid, face, [cx, floor + .5 * height, cz], [7.7, height, w])
        b.box(solid, shade, [cx, floor + height, cz], [8.08, .42, w + .55])
        for (let k = 1.56; k < height - .68; k += 2.74) {
          b.box(solid, low, [cx - side * 3.86, floor + k - .78, cz], [.23, .19, w])
          for (let v = -.33; v < .44; v += .33) {
            b.box(solid, rand() < .062 ? 0xebcc93 : window, [cx - side * 3.86, floor + k, cz + v * w], [.05, 1.19, .22 * w])
          }
        }
      }
    }
  }
  shore(1, [[703, 562, 0], [738, 547, 5], [746, 488, 7], [738, 417, 23], [708, 371, 31],
    [664, 309, 25], [542, 210, 34]], true)
  shore(-1, [[597, 412, 1], [540, 332, 18], [449, 221, 32], [454, 129, 13]], true)
  for (const s of [-1, 1]) {
    const depth = s > 0 ? 1 : .72
    shore(s, [[341, 157 * depth, 0], [336, 143 * depth, 11], [313, 124 * depth, 17],
      [303, 104 * depth, 21], [270, 71 * depth, 8], [219, 48, 9], [191, 36, 18],
      [182, 19, 11], [175, -14, 26], [173, -62, 21]], false)
    const edge = [s * 157, SEA + .74, -18]
    b.beam(solid, 0x6e6a5a, edge, [s * 214, SEA + .74, -48], 2.68)
    b.box(solid, 0x5a564a, [s * 166, SEA + 2, -1], [11, 4.4, 36])
    for (let i = 0; i < 115; i++) {
      const u = rand()
      const r = rand(.48, 2.14)
      b.geom(solid, tint(0x686760, rand(.47, .83)), tree,
        [s * (148 + u * 63), SEA + .49, -22 - 28 * u + rand(-2, 2)], [r, .87 * r, .94 * r])
    }
  }
}

function landscape(noise) {
  const b = new Batch('江の島・三浦半島')
  const rand = random(2020)
  const solid = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  solid.userData.cast = false
  mountains(b, noise)
  promontories(b, solid, noise)
  // Foreshortened Enoshima, topped by the open lattice of the Sea Candle.
  const islandAngle = .497, radius = 813
  const point = (x, h, d = 0) => [
    sin(islandAngle) * (radius + d) + cos(islandAngle) * x, SEA + h, -cos(islandAngle) * (radius + d) + sin(islandAngle) * x,
  ]
  const profile = [[-125, 1], [-107, 4], [-98, 19], [-89, 24], [-64, 28], [-52, 30],
    [-32, 29.5], [-26, 32], [-8, 31], [8, 28], [24, 29], [44, 22], [61, 17],
    [78, 10], [85, 14], [96, 12], [103, 3], [117, 1]]
  const tree = new T.IcosahedronGeometry(1)
  for (let i = 1; i < profile.length; i++) {
    const [a, h] = profile[i - 1], [z, k] = profile[i]
    const col = tint(0x806756, rand(.66, .87))
    b.quad(solid, [0x685e55, 0x675e57, col, col], point(a, -3), point(z, -3), point(z, k), point(a, h))
    for (let x = a; x < z; x += .86) {
      const height = mix(h, k, (x - a) / (z - a))
      const r = rand(.58, 2.31)
      b.geom(solid, tint(0x745e48, rand(.54, .94)), tree, point(x, height, -1.9), [r, r * .93, r])
      if (rand() < .42) b.box(solid, tint(0x9d8265, rand(.45, .83)), point(x, rand(.4, 5), -3), [rand(1, 5), rand(1, 5), 5])
    }
  }
  const tower = 0x604f40
  for (let i = 0; i < 6; i++) {
    const a = i * PI / 3
    b.bar(solid, tower, point(22 + cos(a) * 1.49, 28, sin(a) * 2), point(22 + cos(a) * 3.04, 44, sin(a) * 3), .34)
  }
  b.bar(solid, tower, point(22, 28), point(22, 50.8), 1.24, .83)
  for (const [h, r, dy] of [[40, 2.4, .63], [44, 3.52, 1.15], [45, 2.29, 2.04], [46.9, 3.05, .8]]) {
    b.bar(solid, tower, point(22, h), point(22, h + dy), r)
  }
  // Breakwater, beacon, and the thin line of the access bridge.
  b.beam(solid, 0x796655, point(-172, .66), point(-87, .66), 1.46)
  b.beam(solid, 0x796557, point(94, 2.2), point(431, 2.2), 1.6)
  b.bar(solid, 0x8c6951, point(-158, -.23), point(-158, 7), 1.31, .69)
  for (let x = 109; x < 431; x += 9.25) b.bar(solid, 0x826a59, point(x, -1), point(x, 2.5), .8)
  for (const [x, z, size] of [[-168, -284, 1.15], [-84, -315, .84], [32, -414, .93], [114, -343, 1.28], [303, -228, 1.51]]) {
    const p = (a, h) => [x + a * size, SEA + h * size, z]
    b.bar(solid, 0x706053, p(0, 0), p(0, 7), .051)
    b.quad(solid, 0xebd7b1, p(-.62, 1.29), p(2.4, 1.77), p(.15, 6.84), p(0, 6.84))
    b.beam(solid, 0x655746, p(-2.39, .49), p(3.1, .54), .58)
  }
  return b.finish()
}

function kites(group) {
  const flock = []
  const material = new T.MeshBasicMaterial({ color: 0x524536, side: T.DoubleSide })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([
    -.83, .132, .22, -.46, .049, -.064, -.274, .013, .194, 0, 0, -.093,
    .27, .013, .194, .46, .049, -.064, .83, .132, .22, 0, .021, .118, .11, 0, .39, -.11, 0, .39,
  ], 3))
  g.setIndex([0, 1, 2, 1, 2, 3, 2, 3, 7, 3, 4, 7, 3, 4, 5, 4, 5, 6, 3, 8, 9])
  for (let i = 0; i < 6; i++) {
    const bird = new T.Mesh(g, material)
    group.add(bird)
    flock.push(bird)
  }
  return t => flock.forEach((bird, i) => {
    const a = (t * .098 + i * .387)
    const r = 23 + i * 3.1
    bird.position.set(-11 + r * sin(a), 8.4 + i * 1.41 + 2 * sin(a * 1.73), -52 - r * cos(a))
    bird.rotation.set(.035, -a - PI / 2, -.22 + .343 * sin(t * .36 + i))
  })
}

export function bay(images) {
  const uniforms = {
    sky: { value: images.sky }, azimuth: { value: qSun }, sun: { value: sunlight },
    capture: { value: 0 }, swell: { value: images.swell }, spray: { value: images.spray }, time: { value: 0 },
  }
  const sky = new T.Mesh(new T.BoxGeometry(2, 2, 2), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms,
    vertexShader: /* glsl */`
      varying vec3 ray;
      void main() {
        ray = position;
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix)*position,1.);
        gl_Position = p.xyww;
      }
    `,
    fragmentShader: skyGLSL + /* glsl */`
      varying vec3 ray;
      void main() {
        vec3 dir = normalize(ray);
        vec3 col = atmosphere(dir);
        col = mix(vec3(.14,.126,.11),col,smoothstep(-.07,0.,dir.y));
        gl_FragColor = vec4(col,1.);
      }
    `,
  }))
  sky.frustumCulled = false
  sky.renderOrder = 20
  sky.name = '湘南の空'
  const group = new T.Group()
  const water = ocean(uniforms)
  const fly = kites(group)
  group.add(sky, landscape(images.spray), water, sandbar(images))
  return {
    group, sky, water,
    capture(on) { uniforms.capture.value = Number(on) },
    update(t) {
      uniforms.time.value = t
      fly(t)
    },
  }
}

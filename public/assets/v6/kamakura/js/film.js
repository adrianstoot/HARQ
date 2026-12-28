// Modified for HARQ from Kamakura3D (Apache-2.0). Changes and credits in ../CREDITS.txt.
import * as T from './three.js'
import { sunlight } from './layout.js'

const vertex = /* glsl */`
  varying vec2 screenUV;
  void main() {
    screenUV = position.xy * .5 + .5;
    gl_Position = vec4(position.xy,0.,1.);
  }
`

const shared = /* glsl */`
  varying vec2 screenUV;
  uniform sampler2D frame;
  uniform vec2 pixel;
  float noise(vec2 p) {
    return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715))));
  }
  float luma(vec3 c) { return dot(c,vec3(.2126,.7152,.0722)); }
`

// Contact shading and one near-field gather also respond to things absent
// from the baked SH volume (train, gates and passing cars). Reconstruct only
// from linear view positions; don't count screen-space neighbours across gaps.
const indirect = shared + /* glsl */`
  uniform sampler2D zBuffer;
  uniform highp sampler2DShadow shadow;
  uniform mat4 lightFromView;
  uniform vec2 lens, planes;
  uniform vec3 toSun;
  uniform vec3 vertical;
  uniform float eyeHeight;
  vec3 positionAt(vec2 p) {
    // Half-resolution samples otherwise land directly between depth texels.
    // Reproject the centre of the texel actually fetched, even at oblique
    // angles, or a flat road will produce false striped occlusion.
    ivec2 cell = clamp(ivec2(floor(p / pixel + .01)),ivec2(0),textureSize(zBuffer,0)-1);
    float z = texelFetch(zBuffer,cell,0).r;
    float depth = planes.x * planes.y / (planes.y - z * (planes.y - planes.x));
    return vec3(((vec2(cell)+.5) * pixel * 2. - 1.) * lens,-1.) * depth;
  }
  vec3 edge(vec3 p, vec2 dp) {
    vec3 l = p - positionAt(screenUV - dp);
    vec3 r = positionAt(screenUV + dp) - p;
    return abs(l.z) < abs(r.z) ? l : r;
  }
  void main() {
    vec3 p = positionAt(screenUV);
    float distanceToSurface = length(p);
    vec3 ray = normalize(p);
    float phase = noise(gl_FragCoord.xy);
    vec3 bounce = vec3(0.);
    float ao = 0.;
    if (distanceToSurface < 54.) {
      vec3 n = normalize(cross(edge(p,vec2(pixel.x,0.)),edge(p,vec2(0.,pixel.y))));
      float a = phase * 6.28318;
      vec2 dir = vec2(cos(a),sin(a));
      float radius = min(.78, .21 + distanceToSurface * .043);
      for (int i=0; i<12; i++) {
        float t = (float(i)+.75)/12.;
        vec2 st = screenUV + dir * (pixel * 1.7 + radius * t*t / (lens * -2. * p.z));
        dir = mat2(-.73737,.67549,-.67549,-.73737)*dir;
        vec3 diff = positionAt(st) - p;
        float len = max(.0001,length(diff));
        float facing = max(0., dot(n,diff)/len-.105);
        float weight = facing * (1.-smoothstep(.0,radius*1.43,len));
        ao += weight;
        bounce += min(texture2D(frame,st).rgb,vec3(2.3)) * (weight * min(len*9.,1.));
      }
      ao = min(.61,ao*.183) * (1. - smoothstep(25.,54.,distanceToSurface));
      bounce *= .023;
    }
    // Integrate extinction and sun visibility in a shallow layer of sea air.
    vec3 scatter = vec3(0.);
    float transmittance = 1.;
    if (distanceToSurface < 425.) {
      float span = min(100.,distanceToSurface);
      vec3 stepV = ray * span * .1;
      vec3 start = (lightFromView * vec4(0.,0.,0.,1.)).xyz;
      vec3 stepL = mat3(lightFromView) * stepV;
      float mass = 0., lit = 0.;
      for (int i=0; i<10; i++) {
        float j = float(i) + phase;
        vec3 q = start + stepL * j;
        float sunlit = 1.;
        if (all(lessThan(abs(q.xy-.5),vec2(.5)))) sunlit = texture(shadow,q);
        float h = eyeHeight + dot(vertical,stepV)*j;
        float density = exp(-.093 * max(h,-2.)) * span * .000175;
        lit += density * sunlit;
        mass += density;
      }
      float farFade = 1.-smoothstep(170.,425.,distanceToSurface);
      float particle = pow(max(dot(ray,toSun),0.),14.);
      transmittance = exp(-mass*farFade);
      scatter = farFade * (vec3(.184,.249,.31)*mass + vec3(1.,.565,.214) * (.117 + particle * .76) * lit);
    }
    gl_FragColor = vec4(bounce + scatter,(1.-ao)*transmittance);
  }
`

// Meter a centre-weighted log luminance reduction on the GPU. The 1x1
// adaptation textures ping-pong without stalling the CPU for a readback.
const meter = shared + /* glsl */`
  void main() {
    float w = 1.3 - dot(screenUV-.5,screenUV-.5)*1.9;
    float value = 0.;
    for (int i=0;i<4;i++) {
      vec2 p = screenUV + (vec2(i%2,i/2)-.5)*.008;
      value += log2(clamp(luma(texture2D(frame,p).rgb),.009,3.7)) * .25;
    }
    gl_FragColor = vec4(w*value,w,0.,1.);
  }
`
const adapt = shared + /* glsl */`
  uniform sampler2D previous;
  uniform float delta, first;
  void main() {
    vec2 avg = textureLod(frame,.5*vec2(1.),6.).rg;
    float old = texture2D(previous,screenUV).r;
    float goal = clamp(1.08*pow(.169 / exp2(avg.x / avg.y),.48),.64,1.91);
    float k = first > .5 ? 1. : 1.-exp(-delta * (old < goal ? 1.45 : 3.1));
    gl_FragColor = vec4(mix(old,goal,k),0.,0.,1.);
  }
`
const halation = shared + /* glsl */`
  uniform float isolate;
  vec3 fetch(vec2 d) {
    vec3 col = texture2D(frame,screenUV + pixel*d).rgb;
    if (isolate > .5) {
      float peak = max(col.r,max(col.g,col.b));
      col *= max(0.,peak-.92) / (peak + .001);
    }
    return min(col,vec3(24.));
  }
  void main() {
    vec3 col = fetch(vec2(0.)) * .24;
    col += (fetch(vec2(1.,1.)) + fetch(vec2(-1.,1.)) + fetch(vec2(1.,-1.)) + fetch(vec2(-1.,-1.))) * .116;
    col += (fetch(vec2(2.12,0.)) + fetch(vec2(-2.12,0.)) + fetch(vec2(0.,-2.12)) + fetch(vec2(0.,2.12))) * .074;
    gl_FragColor = vec4(col,1.);
  }
`

const finish = shared + /* glsl */`
  uniform sampler2D air, exposure;
  uniform sampler2D fineGlow, midGlow, halo, veil, haze;
  uniform float seconds, aspect;
  uniform vec3 solar;
  vec3 filmCurve(vec3 x) {
    // A soft shoulder with a little more detail above diffuse white than
    // a hard clamp; the same curve is applied to lights and the exposed sky.
    vec3 c = (x * (2.51*x + .035)) / (x * (2.43*x + .59) + .165);
    float peak = max(c.r,max(c.g,c.b));
    return mix(c,vec3(peak),.22*smoothstep(.886,1.033,peak));
  }
  void main() {
    vec2 q = screenUV-.5;
    float r2 = dot(q,q);
    vec2 uv = .5 + q * (.946 + .107*r2);
    vec2 ca = q * r2 * .0037;
    vec3 col = texture2D(frame,uv).rgb;
    col.r = texture2D(frame,uv + ca).r;
    col.b = texture2D(frame,uv - ca).b;
    vec4 light = texture2D(air,uv);
    col = col * light.a + light.rgb;
    vec3 bloom = texture2D(fineGlow,uv).rgb * .088 + texture2D(midGlow,uv).rgb * .061;
    bloom += texture2D(halo,uv).rgb*.054 + texture2D(veil,uv).rgb*.052 + texture2D(haze,uv).rgb*.105;
    col += bloom * vec3(1.04,.943,.854);
    // Only a visible bright sun creates lens ghosts, never through a wall.
    if (solar.z > 0. && all(lessThan(abs(solar.xy-.5),vec2(.5)))) {
      vec2 proj = (solar.xy-.5)*vec2(aspect,1.);
      vec2 pos = (uv-.5)*vec2(aspect,1.);
      float vis = smoothstep(2.5,10.,luma(texture2D(fineGlow,solar.xy).rgb));
      float glare = .003 / (.01 + pow(length(pos-proj),1.76));
      float ghost = 1. - smoothstep(.033,.037,length(pos+.77*proj));
      float ring = exp(-67.*abs(length(pos+1.42*proj)-.117));
      col += vis * (vec3(1.,.626,.259)*glare + vec3(.002,.012,.006)*ghost + vec3(.02,.009,.004)*ring);
    }
    col *= texture2D(exposure,vec2(.5)).r;
    col *= (1. - .665*r2 - .39*r2*r2);
    col = filmCurve(max(vec3(0.),col));
    float l = luma(col);
    col = mix(vec3(l),col,1.094);
    col = col * vec3(1.019,1.002,.976) + vec3(.0038,.0062,.0102)*(1.-smoothstep(.04,.48,l));
    col = sRGBTransferOETF(vec4(clamp(col,0.,1.),1.)).rgb;
    float t = floor(seconds * 47.);
    float g = noise(gl_FragCoord.xy + vec2(11.,29.)*mod(t,83.));
    g += noise(gl_FragCoord.yx + vec2(19.,6.)*mod(t,147.)) - 1.;
    col += g * (.012 + .014*(1.-l));
    gl_FragColor = vec4(col,1.);
  }
`

function shader(fragmentShader, extra = {}) {
  const material = new T.ShaderMaterial({
    vertexShader: vertex, fragmentShader,
    depthTest: false, depthWrite: false, blending: T.NoBlending, toneMapped: false,
    uniforms: { frame: { value: null }, pixel: { value: new T.Vector2() } },
  })
  for (const [name, value] of Object.entries(extra)) material.uniforms[name] = { value }
  return material
}

export function film(renderer, scene, camera, mobile) {
  const sun = scene.children.find(light => light.isDirectionalLight)
  const hdr = (size = 1) => new T.WebGLRenderTarget(size, size, { type: T.HalfFloatType, depthBuffer: false })
  const gl = renderer.getContext()
  const samples = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)
  const frame = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType, samples: mobile ? 0 : samples.find(n => n <= 4) ?? 0,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  const air = hdr()
  const bloom = Array.from({ length: 5 }, () => hdr())
  const luminance = hdr(64)
  luminance.texture.generateMipmaps = true
  luminance.texture.minFilter = T.LinearMipmapLinearFilter
  const iris = [hdr(), hdr()]
  let idx = 0, start = true
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const screen = new T.Mesh(geometry)
  screen.frustumCulled = false
  const ortho = new T.OrthographicCamera()
  const light = shader(indirect, {
    zBuffer: frame.depthTexture, shadow: null, lightFromView: new T.Matrix4(), lens: new T.Vector2(),
    planes: new T.Vector2(camera.near, camera.far), toSun: new T.Vector3(), vertical: new T.Vector3(), eyeHeight: 0,
  })
  const measurement = shader(meter)
  const aperture = shader(adapt, { previous: null, delta: 0, first: 1 })
  const glow = shader(halation, { isolate: 0 })
  const output = shader(finish, {
    air: air.texture, exposure: null, seconds: 0, aspect: 1, solar: new T.Vector3(),
    fineGlow: bloom[0].texture, midGlow: bloom[1].texture, halo: bloom[2].texture,
    veil: bloom[3].texture, haze: bloom[4].texture,
  })
  const projected = new T.Vector3()

  function draw(material, input, target) {
    material.uniforms.frame.value = input.texture
    material.uniforms.pixel.value.set(1 / input.width, 1 / input.height)
    screen.material = material
    renderer.setRenderTarget(target)
    renderer.render(screen, ortho)
  }

  function resize(width, height) {
    frame.setSize(width, height)
    air.setSize(Math.ceil(width / 2), Math.ceil(height / 2))
    for (const layer of bloom) {
      width = Math.ceil(width / 2)
      height = Math.ceil(height / 2)
      layer.setSize(width, height)
    }
  }

  function render(dt, seconds) {
    renderer.info.reset()
    renderer.setRenderTarget(frame)
    renderer.render(scene, camera)
    const u = light.uniforms
    u.lightFromView.value.multiplyMatrices(sun.shadow.matrix, camera.matrixWorld)
    u.shadow.value = sun.shadow.map.depthTexture
    u.lens.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5])
    u.toSun.value.copy(sunlight).transformDirection(camera.matrixWorldInverse)
    u.vertical.value.set(0, 1, 0).transformDirection(camera.matrixWorldInverse)
    u.eyeHeight.value = camera.position.y
    draw(light, frame, air)
    draw(measurement, frame, luminance)
    aperture.uniforms.first.value = start ? 1 : 0
    aperture.uniforms.delta.value = dt
    aperture.uniforms.previous.value = iris[idx].texture
    idx ^= 1
    draw(aperture, luminance, iris[idx])
    start = false
    for (let i = 0; i < bloom.length; i++) {
      glow.uniforms.isolate.value = i === 0 ? 1 : 0
      draw(glow, i ? bloom[i - 1] : frame, bloom[i])
    }
    projected.copy(sunlight).add(camera.position).project(camera)
    output.uniforms.solar.value.set(projected.x * .5 + .5, projected.y * .5 + .5, -u.toSun.value.z)
    output.uniforms.aspect.value = camera.aspect
    output.uniforms.seconds.value = seconds
    output.uniforms.exposure.value = iris[idx].texture
    draw(output, frame, null)
  }
  return { resize, render }
}

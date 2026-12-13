import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

const vertexShader = /* glsl */`
  varying vec2 coord;
  void main() { coord = uv; gl_Position = vec4(position.xy,0.,1.); }
`;
const common = /* glsl */`
  varying vec2 coord;
  uniform sampler2D depth;
  uniform vec2 pixel, lens, range;
  float distanceAt(vec2 uv) {
    float z = texture2D(depth,uv).r;
    return range.x * range.y / (range.y * (1.-z) + range.x * z);
  }
  vec3 positionAt(vec2 uv) {
    return vec3((uv*2.-1.)*lens,-1.) * distanceAt(uv);
  }
`;

// Reconstruct the local tangent plane from the nearer neighbour on each
// side. This avoids bridging a column silhouette to the far wall behind it.
const contactShader = common + /* glsl */`
  uniform float radius;
  uniform int samples;
  vec3 axis(vec2 stepUV, vec3 origin) {
    vec3 a = positionAt(coord + stepUV) - origin;
    vec3 b = origin - positionAt(coord - stepUV);
    return abs(a.z) < abs(b.z) ? a : b;
  }
  void main() {
    vec3 p = positionAt(coord);
    if (-p.z > 240.) { gl_FragColor = vec4(1.); return; }
    vec3 n = normalize(cross(axis(vec2(pixel.x,0.),p),axis(vec2(0.,pixel.y),p)));
    float noise = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float angle = 6.2831853 * noise;
    vec2 ray = vec2(cos(angle),sin(angle));
    float spread = clamp(radius / (-2. * p.z * lens.y * pixel.y), 4., 176.);
    float sum = 0.;
    for (int i=0; i<36; i++) {
      if (i>=samples) break;
      float t = (float(i)+noise)/float(samples);
      vec2 uv = coord + pixel * floor(ray * (1.45 + spread*t*t) + .5);
      vec3 delta = positionAt(uv) - p;
      float d = length(delta);
      float facing = dot(n,delta) / max(.0001,d);
      sum += max(.0,facing-.085) * (1. - smoothstep(.0,radius,d));
      ray = mat2(-.737369,.67549,-.67549,-.737369) * ray;
    }
    gl_FragColor = vec4(exp(-4.65 * sum / float(samples)));
  }
`;

// The cross section of the light admitted by the oculus is a horizontal
// circle, even when the sun is oblique. Integrate the visible chord between
// the eye and the first surface instead of drawing a transparent cylinder.
const finishShader = common + /* glsl */`
  uniform sampler2D beauty, contact;
  uniform mat4 cameraPose;
  uniform vec3 sunlight;
  uniform float haze, aperture;
  float shaft(vec3 world, float limit) {
    vec3 eye = cameraPose[3].xyz;
    vec3 ray = normalize(world-eye);
    vec2 slope = sunlight.xz / sunlight.y;
    vec2 a = eye.xz + (44.0-eye.y) * slope;
    vec2 v = ray.xz - ray.y * slope;
    float vv = max(dot(v,v),.00001);
    float av = dot(a,v);
    float t = -av / vv;
    float d2 = dot(a,a) - av*av/vv;
    float halfWidth = sqrt(max(.0,(aperture*aperture-d2)/vv));
    float stop = ray.y > .0001 ? min(limit,(43.-eye.y)/ray.y) : limit;
    float chord = max(.0,min(t+halfWidth,stop)-max(.0,t-halfWidth));
    return chord * (1.-smoothstep(14.,21.,d2));
  }
  void main() {
    vec3 p = positionAt(coord);
    vec3 rgb = texture2D(beauty,coord).rgb;
    float shade = 0.;
    float total = 0.;
    vec3 blur = vec3(.0);
    for(int j=-1; j<=1; ++j) for(int i=-1; i<=1; ++i) {
      vec2 uv = coord+vec2(float(i),float(j))*pixel;
      float dz = abs(distanceAt(uv) + p.z);
      float w = 1./(1.+dz*80./max(-p.z,1.));
      shade += w*texture2D(contact,uv).r;
      total += w;
      blur += texture2D(beauty,uv).rgb;
    }
    vec3 detail = rgb - blur/9.;
    rgb += clamp(detail*.24,-rgb*.14,rgb*.15);
    rgb *= mix(vec3(.12,.08,.05),vec3(1.),shade/total);
    if(haze > .0) {
      vec3 q = (cameraPose*vec4(p,1.)).xyz;
      float scatter = shaft(q,length(p));
      rgb += vec3(1.,.89,.71)*scatter*haze;
    }
    vec2 film = coord-.5;
    rgb *= 1. - .355*dot(film,film);
    gl_FragColor = vec4(rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export class PantheonOptics {
  private beauty: THREE.WebGLRenderTarget;
  private contact = new THREE.WebGLRenderTarget(1, 1, {
    format: THREE.RedFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
  });
  private uniforms = {
    beauty: { value: null as THREE.Texture | null },
    depth: { value: null as THREE.Texture | null },
    contact: { value: this.contact.texture },
    pixel: { value: new THREE.Vector2() },
    lens: { value: new THREE.Vector2() },
    range: { value: new THREE.Vector2() },
    cameraPose: { value: new THREE.Matrix4() },
    sunlight: { value: new THREE.Vector3() },
    aperture: { value: 4.45 }, haze: { value: 0 },
    radius: { value: 1.3 }, samples: { value: 28 },
  };
  private pass(shader: string) {
    return new FullScreenQuad(new THREE.ShaderMaterial({
      vertexShader, fragmentShader: shader, uniforms: this.uniforms, depthTest: false, depthWrite: false,
    }));
  }
  private contactPass = this.pass(contactShader);
  private finishPass = this.pass(finishShader);
  private resolution = new THREE.Vector2();

  constructor(ultra: boolean) {
    this.beauty = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType, samples: ultra ? 4 : 0, depthTexture: new THREE.DepthTexture(1, 1),
    });
    this.uniforms.beauty.value = this.beauty.texture;
    this.uniforms.depth.value = this.beauty.depthTexture;
  }

  render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera,
    sun: THREE.DirectionalLight, inside: boolean, beam: boolean, quality: boolean) {
    const { x, y } = renderer.getDrawingBufferSize(this.resolution);
    this.beauty.setSize(x, y);
    this.contact.setSize(x, y);
    try {
      renderer.setRenderTarget(this.beauty);
      renderer.render(scene, camera);
      const u = this.uniforms;
      u.lens.value.set(1/camera.projectionMatrix.elements[0], 1/camera.projectionMatrix.elements[5]);
      u.pixel.value.set(1/x,1/y);
      u.range.value.set(camera.near, camera.far);
      u.cameraPose.value.copy(camera.matrixWorld);
      u.sunlight.value.subVectors(sun.position, sun.target.position).normalize();
      u.haze.value = beam ? .005 * u.sunlight.value.y : 0;
      u.samples.value = quality ? 36 : 14;
      u.radius.value = inside ? 1.26 : 2.45;
      renderer.setRenderTarget(this.contact);
      this.contactPass.render(renderer);
    } finally {
      renderer.setRenderTarget(null);
    }
    this.finishPass.render(renderer);
  }

  dispose() {
    this.contact.dispose();
    this.beauty.dispose();
    for (const p of [this.contactPass, this.finishPass]) { p.material.dispose(); p.dispose(); }
  }
}

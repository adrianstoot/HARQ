import {
  DataTexture, DepthTexture, DoubleSide, LinearFilter, Matrix4, MeshBasicMaterial, OrthographicCamera,
  RedFormat, RepeatWrapping, ShaderMaterial, TextureLoader, Vector3, WebGLRenderTarget,
  type Scene, type WebGLRenderer,
} from 'three';

const sun = new Vector3(-0.55, 0.84, 0.42).normalize();

// Geometry is quantized in the GLBs. Work in metres after node transforms so
// adjacent meshes share the same texel scale, waterline and shadow projection.
const vertexShader = /* glsl */ `
  varying vec3 local;
  varying vec4 tint;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.);
    local = world.xyz;
    #ifdef USE_COLOR_ALPHA
      tint = color;
    #else
      tint = vec4(0.);
    #endif
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 local;
  varying vec4 tint;
  uniform vec3 sun;
  uniform vec3 eye;
  uniform mat4 lightVP;
  uniform sampler2D shadowDepth;
  uniform float texel;
  uniform sampler2D shore;
  uniform sampler2D rockMap;
  uniform sampler2D fieldMap;
  uniform sampler2D roofMap;
  uniform bool hasRock;
  uniform bool hasField;
  uniform bool hasRoof;
  uniform bool hasShadow;
  uniform float visibility;

  float shade(float facing) {
    vec3 uv = (lightVP * vec4(local, 1.)).xyz * .5 + .5;
    float rim = max(abs(uv.x-.5), abs(uv.y-.5));
    if (!hasShadow || rim > .5) return 0.;
    float depth = uv.z - .00020 - .00034 * (1.-facing);
    float shadow = 0.;
    for(int i=-1; i<=1; ++i) for(int j=-1; j<=1; ++j) {
      shadow += step(textureLod(shadowDepth, uv.xy + texel * vec2(float(i),float(j)),0.).r, depth);
    }
    return shadow * (1. - smoothstep(.44,.5,rim)) / 9.;
  }
  float grain(vec2 uv) {
    vec3 p = fract(vec3(uv.xyx) * .1031);
    p += dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),
               mix(grain(i+vec2(0,1)),grain(i+vec2(1,1)),f.x),f.y);
  }
  void main() {
    vec2 p = local.xz;
    float radius = length(p + vec2(0.,80.));
    float opacity = visibility * (1.-smoothstep(1320.,2120.,radius));
    if (opacity <= 0.) discard;
    #ifdef SEA
      // The harbour distance field covers one kilometre centred at the quay.
      float fromShore = mix(texture2D(shore,p/1024.+.5).r,1.,smoothstep(420.,506.,max(abs(p.x),abs(p.y))));
      float harbour = 1.-smoothstep(75.,325.,length(p - vec2(0.,30.)));
      float shallow = mix(noise(p*.019), noise(p*.047), .28);
      vec3 sea = mix(vec3(.157,.388,.471),vec3(.062,.30,.368),opacity);
      sea += vec3(.035,.145,.116) * (harbour*.64+shallow*.56);
      float ripples = noise(p*vec2(.34,2.1)+shallow*9.);
      float edge = 1.-smoothstep(.0,.31,fromShore);
      float wash = 1.-smoothstep(.0,.055,fromShore+.034*(ripples-.5));
      sea = mix(sea, vec3(.16,.53,.52), edge * (.35+.43*shallow));
      sea += wash*(.09+.18*ripples);
      sea += (ripples-.5) * .045 + smoothstep(.87,1.,ripples)*.085;
      gl_FragColor = vec4(sea * (1.-.4*shade(.8)),opacity);
    #else
      // COLOR_0 holds sRGB albedo and a discrete finish code in steps of 24.
      float kind = floor(tint.a*255./24.+.5);
      vec3 n = normalize(cross(dFdx(local),dFdy(local)));
      vec3 base = tint.rgb;
      if (kind == 4.) {
        // The bronze is the only curved finish. RGB carries its smooth
        // normal across UV seams instead of a constant surface colour.
        vec3 smoothN = normalize(2.*tint.rgb-1.);
        if (dot(n,smoothN)<0.) smoothN = -smoothN;
        n = normalize(mix(n,smoothN,.94));
        base = vec3(.73,.485,.263);
      }
      float facing = max(dot(n,sun),0.);
      float shadow = shade(facing);
      vec2 uv = abs(n.y)>.62 ? p : vec2(abs(n.z)>abs(n.x) ? local.x : local.z, local.y);
      if(kind == 3.) {
        float dry = smoothstep(410.,1030.,radius);
        float scrub = noise(p*.034)*.46 + noise(p*.17)*.26 + noise(p*.007)*.28;
        scrub = mix(scrub,.18 + .52*scrub + .22*(noise(p*.003)-.5), dry);
        base *= mix(vec3(1.11,1.04,.98),vec3(.48,.62,.40),smoothstep(.26,.75,scrub));
        if(hasField) base *= .64+.78*texture2D(fieldMap,p/23.).g;
        float slope = 1.-smoothstep(.54,.91,n.y);
        base = mix(base,vec3(.69,.60,.48),slope);
        if(hasRock) base *= .72+.56*texture2D(rockMap,uv/9.).r;
        base = mix(base,vec3(.65,.62,.44), .28*dry);
        base = mix(vec3(.765,.69,.52),base,smoothstep(.15,3.8,local.y));
      } else if(kind == 2.) {
        vec2 tiles = abs(n.z)>abs(n.x) ? p : p.yx;
        if(hasRoof) base *= .51+.68*texture2D(roofMap,tiles/2.5).r;
        float joins = smoothstep(.35,.5,abs(fract(tiles.y/.38)-.5));
        base *= vec3(.96,1.04,1.09)*(1.04-.16*joins*(1.-smoothstep(.04,.22,fwidth(tiles.y))));
      } else if(kind == 1.) {
        base *= vec3(1.05,1.11,1.18);
        if(hasRock) base *= .81+.34*texture2D(rockMap,uv/4.).r;
        vec2 block = uv / vec2(1.05,.51);
        block.x += mod(floor(block.y),2.)*.5;
        vec2 edge = abs(fract(block)-.5);
        float mortar = smoothstep(.435,.499,max(edge.x,edge.y));
        base *= 1.015-.12*mortar*(1.-smoothstep(.07,.38,fwidth(uv.y)));
      } else if(kind == 4.) {
        vec3 viewDir = normalize(eye-local);
        vec3 halfVector = normalize(sun+viewDir);
        float highlight = pow(max(dot(n,halfVector),0.),27.);
        float rim = pow(1.-clamp(dot(n,viewDir),0.,1.),3.);
        base *= .78 + .3*facing + .15*noise(uv*1.6);
        base += vec3(.73,.55,.37)*highlight*(1.-shadow) + vec3(.23,.19,.15)*rim;
      } else if(kind == 7.) {
        base *= .92 + .16*noise(p*1.1);
      }
      vec3 ambient = mix(vec3(.39,.385,.40),vec3(.68,.72,.79),n.y*.5+.5);
      vec3 light = ambient + vec3(.45,.405,.33)*facing*(1.-shadow);
      light *= 1.-.13*shadow;
      gl_FragColor = vec4(base*light,opacity);
    #endif
  }
`;

export function rhodesMaterials(size: number, repaint: () => void) {
  const target = new WebGLRenderTarget(size, size, {
    depthTexture: new DepthTexture(size, size), minFilter: LinearFilter,
  });
  const light = new OrthographicCamera(-398,398,398,-398,1,1600);
  const centre = new Vector3(0, 20, -150);
  light.position.copy(centre).addScaledVector(sun,800);
  light.lookAt(centre);
  light.updateMatrixWorld();
  const depthPass = new MeshBasicMaterial({side: DoubleSide, colorWrite: false});
  let disposed = false;
  const loader = new TextureLoader();
  const rock = {value:false}, field = {value:false}, roof = {value:false};
  function texture(name: string, ready: { value: boolean }) {
    const t = loader.load(import.meta.env.BASE_URL + 'rodas/pbr/' + name + '-Diffuse.webp', () => {
      if (disposed) return;
      ready.value = true;
      repaint();
    });
    t.wrapS = t.wrapT = RepeatWrapping;
    t.anisotropy = 4;
    return t;
  }
  const shore = new DataTexture(new Uint8Array([255]),1,1,RedFormat);
  shore.minFilter = shore.magFilter = LinearFilter;
  shore.needsUpdate = true;
  const uniforms = {
    shore: {value:shore}, visibility: {value:1},
    sun: {value:sun}, eye: {value:new Vector3()},
    lightVP: {value:new Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)},
    shadowDepth: {value:target.depthTexture}, texel: {value:1/size}, hasShadow: {value:false},
    rockMap: {value:texture('rock',rock)}, hasRock: rock,
    fieldMap: {value:texture('field',field)}, hasField: field,
    roofMap: {value:texture('tile',roof)}, hasRoof: roof,
  };
  const shared = { uniforms, vertexShader, fragmentShader, side: DoubleSide, transparent:true, depthWrite:true, forceSinglePass:true };
  const town = new ShaderMaterial({...shared, vertexColors:true});
  const sea = new ShaderMaterial({...shared, defines:{SEA:1}});
  return {
    town, sea, visibility: uniforms.visibility, eye: uniforms.eye,
    coastline(data: ArrayBuffer) {
      if (disposed || data.byteLength !== 512 * 512) return;
      const t = new DataTexture(new Uint8Array(data),512,512,RedFormat);
      t.minFilter = t.magFilter = LinearFilter;
      t.needsUpdate = true;
      uniforms.shore.value.dispose();
      uniforms.shore.value = t;
    },
    // A single solar projection is shared by every map bearing and zoom.
    cast(renderer: WebGLRenderer, scene: Scene) {
      const gl = renderer.getContext();
      const fbo = gl.getParameter(gl.FRAMEBUFFER_BINDING);
      const range = gl.getParameter(gl.DEPTH_RANGE);
      // MapLibre reserves a slice of the Z buffer for its UI layers. The
      // offscreen shadow camera needs the entire depth interval.
      try {
        gl.depthRange(0,1);
        scene.overrideMaterial = depthPass;
        renderer.setRenderTarget(target);
        renderer.clear();
        renderer.render(scene,light);
        uniforms.hasShadow.value = true;
      } finally {
        scene.overrideMaterial = null;
        renderer.setRenderTarget(null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.depthRange(range[0], range[1]);
      }
    },
    dispose() {
      disposed = true;
      uniforms.shore.value.dispose();
      uniforms.rockMap.value.dispose();
      uniforms.fieldMap.value.dispose();
      uniforms.roofMap.value.dispose();
      depthPass.dispose();
      target.dispose();
      town.dispose();
      sea.dispose();
    },
  };
}

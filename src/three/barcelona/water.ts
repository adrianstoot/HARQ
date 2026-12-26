import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { X, Z, unit, pools } from './plan'

// One reflected view for the two coplanar pools. The floor is real geometry
// beneath the water, so the view angle controls how much pebble bed is visible.
export function poolMirror(renderer:T.WebGLRenderer, resolution:number){
  const basins=pools.map(([a,b,c,d])=>new T.PlaneGeometry((c-a)*unit,(d-b)*unit)
    .translate(X((c+a)/2),-Z((d+b)/2),0))
  const mesh=new Reflector(mergeGeometries(basins),{
    textureWidth:resolution,textureHeight:Math.round(resolution*.68),clipBias:.0001,multisample:0
  })
  basins.forEach(g=>g.dispose())
  if(!renderer.extensions.has('EXT_color_buffer_float'))mesh.getRenderTarget().texture.type=T.UnsignedByteType
  mesh.rotation.x=-Math.PI/2
  mesh.position.y=-.065
  mesh.renderOrder=-1
  const shader=mesh.material as T.ShaderMaterial
  shader.transparent=true
  shader.depthWrite=false
  shader.uniforms.seconds={value:0}
  shader.vertexShader=`
    uniform mat4 textureMatrix;
    varying vec4 projected;
    varying vec3 world;
    void main() {
      projected = textureMatrix * vec4(position,1.);
      world = (modelMatrix * vec4(position,1.)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }`
  shader.fragmentShader=`
    uniform sampler2D tDiffuse;
    uniform float seconds;
    varying vec4 projected;
    varying vec3 world;
    void main(){
      vec2 p=world.xz;
      float w=sin(dot(p,vec2(4.5,23.))+seconds)*.44 + sin(dot(p,vec2(13.3,-17.2))-seconds*1.7)*.23
              +sin(47.*p.y+sin(p.x*7.+seconds))*.16;
      vec2 uv=projected.xy/projected.w + vec2(.00039,.00165)*w;
      vec3 reflection=texture2D(tDiffuse,clamp(uv,.001,.999)).rgb;
      float grazing=1.-abs(normalize(cameraPosition-world).y);
      gl_FragColor=vec4(reflection*vec3(.85,.937,.94)+vec3(.004,.012,.014), .14+.83*pow(grazing,3.3));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  return mesh
}

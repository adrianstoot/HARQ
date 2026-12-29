import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { X, Z, unit, pools } from './plan'

// Horizontal and vertical reflectors never call one another. Keep the last
// reflected camera while only the incident wave normals are changing.
function planar(renderer:T.WebGLRenderer,geometry:T.BufferGeometry,resolution:number){
  const mesh=new Reflector(geometry,{
    textureWidth:resolution,textureHeight:Math.round(resolution*.67),clipBias:.00012,multisample:0
  })
  if(!renderer.extensions.has('EXT_color_buffer_float'))mesh.getRenderTarget().texture.type=T.UnsignedByteType
  const render=mesh.onBeforeRender.bind(mesh)
  const pose=new T.Matrix4(),projection=new T.Matrix4()
  let dirty=true
  mesh.userData.refresh=()=>{dirty=true}
  mesh.onBeforeRender=(r,scene,camera,geometry,mat,group)=>{
    if(r.getRenderTarget()||(!dirty&&pose.equals(camera.matrixWorld)&&projection.equals(camera.projectionMatrix)))return
    pose.copy(camera.matrixWorld)
    projection.copy(camera.projectionMatrix)
    render(r,scene,camera,geometry,mat,group)
    dirty=false
  }
  // Suppress all mirror fragments inside the other reflection or an environment
  // probe. Reuse an existing uniform rather than hide a second scene graph.
  const shader=mesh.material as T.ShaderMaterial
  shader.transparent=true
  shader.depthWrite=false
  shader.uniforms.seconds={value:0}
  shader.uniforms.flow={value:1}
  shader.uniforms.mainView={value:true}
  const before=mesh.onBeforeRender
  mesh.onBeforeRender=(...args)=>{
    shader.uniforms.mainView.value=!args[0].getRenderTarget()
    before(...args)
  }
  shader.vertexShader=`
    uniform mat4 textureMatrix;
    varying vec4 projected;
    varying vec3 world;
    void main() {
      projected = textureMatrix * vec4(position,1.);
      world = (modelMatrix * vec4(position,1.)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }`
  return mesh
}

// A secondary, softened image of Morgen in the polished Tinos side wall.
// Only the face towards the pool contributes, so the garden side stays matte.
export function marbleMirror(renderer:T.WebGLRenderer,resolution:number){
  const wall=planar(renderer,new T.PlaneGeometry(10.98*unit,3.015),resolution)
  wall.position.set(X(51.09)-.103,1.515,Z(6.5))
  wall.rotation.y=-Math.PI/2
  wall.renderOrder=-3
  const mat=wall.material as T.ShaderMaterial
  mat.polygonOffset=true
  mat.polygonOffsetFactor=-1
  mat.polygonOffsetUnits=-1
  mat.fragmentShader=`
    uniform sampler2D tDiffuse;
    uniform bool mainView;
    varying vec4 projected;
    varying vec3 world;
    void main(){
      if(!mainView)discard;
      vec2 uv=projected.xy/projected.w;
      vec2 o=vec2(.0013,.0021);
      vec3 light=.4*texture2D(tDiffuse,uv).rgb+.15*(texture2D(tDiffuse,uv+o).rgb+
        texture2D(tDiffuse,uv-o).rgb+texture2D(tDiffuse,uv+vec2(-o.x,o.y)).rgb+texture2D(tDiffuse,uv+vec2(o.x,-o.y)).rgb);
      float grazing=1.-abs(normalize(cameraPosition-world).x);
      float fade=1.-smoothstep(8.,13.,length(cameraPosition-world));
      gl_FragColor=vec4(light*vec3(.69,.86,.75),fade*(.135+.37*grazing*grazing));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  return wall
}

export function poolMirror(renderer:T.WebGLRenderer,resolution:number,river=false){
  const basins=river?[new T.PlaneGeometry(260,34).translate(0,-50,0)]:
    pools.map(([a,b,c,d])=>new T.PlaneGeometry((c-a)*unit,(d-b)*unit)
      .translate(X((c+a)/2),-Z((d+b)/2),0))
  const mesh=planar(renderer,mergeGeometries(basins),resolution)
  basins.forEach(g=>g.dispose())
  mesh.rotation.x=-Math.PI/2
  mesh.position.y=river?-.72:-.065
  mesh.renderOrder=-1
  mesh.userData.finish=river?'fox':'pool'
  const shader=mesh.material as T.ShaderMaterial
  shader.defines={...shader.defines,FOX:river?1:0}
  shader.fragmentShader=`
    uniform sampler2D tDiffuse;
    uniform float seconds,flow;
    uniform bool mainView;
    varying vec4 projected;
    varying vec3 world;
    void main(){
      if(!mainView)discard;
      vec2 p=world.xz;
      vec3 view=normalize(cameraPosition-world);
      float t=seconds;
      float breeze=.66+.25*sin(p.x*1.6+p.y*.57-t*.34)+.09*sin(1.33*p.y+.4*t);
      float fine=1.-smoothstep(8.,24.,length(cameraPosition-world));
      vec2 n=sin(mat2(6.3,14.,19.,-8.)*p+vec2(-1.6,1.26)*t+sin(2.4*p.yx+.57*t))*.42
        +sin(mat2(-16.,22.,26.,29.)*p+vec2(.65,1.6)*t+sin(3.2*p.xy-t*.36))*.24
        +fine*.13*sin(mat2(37.,53.,66.,-47.)*p+vec2(-3.1,2.4)*t+sin(2.54*p.yx+t));
      float court=step(21.,p.x);
      float scale=mix(.66,.38,court);
      #if FOX == 1
        scale=1.03;
        n+=vec2(.15,.55)*sin(dot(p,vec2(1.2,6.1))+t*1.44);
      #endif
      n*=breeze*flow*scale;
      vec3 normal=normalize(vec3(.053*n.x,1.,.055*n.y));
      float grazing=1.-clamp(dot(view,normal),0.,1.);
      vec2 uv=projected.xy/projected.w+vec2(.0029,.0085)*n;
      vec3 reflection=texture2D(tDiffuse,clamp(uv,.001,.999)).rgb;
      float fr=.055+.92*pow(grazing,3.35);
      #if FOX == 1
        fr=min(fr,.63);
      #endif
      float a=mix(.18,.48,court);
      vec3 body=mix(vec3(.033,.115,.098),vec3(.005,.021,.022),court);
      #if FOX == 1
        body=vec3(.025,.077,.062);a=.94;
      #endif
      float opacity=a+fr*(1.-a);
      vec3 radiance=mix(body,reflection*vec3(.93,.985,1.),fr/opacity);
      gl_FragColor=vec4(radiance,opacity);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  return mesh
}

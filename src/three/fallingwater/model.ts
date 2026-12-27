import * as T from 'three'
import { loadVisit } from '../visit/model'

export async function loadFallingwater(signal?:AbortSignal) {
  const model=await loadVisit('Fallingwater · Bear Run','assets/fallingwater/house.bin',[
    ['acropolis/rock_boulder_dry_Diffuse.jpg',.57,.61],
    ['savoye/white_plaster_02_Diffuse.jpg',.43,.43],
    ['ronchamp/datos/wood.jpg',.65,1.22],
    ['acropolis/rock_boulder_dry_nor_gl.jpg',.57,.61],
    ['savoye/concrete_wall_006_Diffuse.jpg',.47,.53],
    ['savoye/white_plaster_02_nor_gl.jpg',.72,.72],
    ['acropolis/rock_boulder_dry_Rough.jpg',.57,.61]
  ],([rock,plaster,wood,normal,slate,plasterNormal,rough])=>{
    normal.colorSpace=plasterNormal.colorSpace=rough.colorSpace=T.NoColorSpace
    return {
    sandstone:{map:rock,normalMap:normal,normalScale:new T.Vector2(.53,.53),color:0xf9ead9,roughnessMap:rough,roughness:1},
    rock:{map:rock,normalMap:normal,color:0x9d8b7b,roughnessMap:rough,roughness:.86},
    mortar:{color:0x493e32,roughness:.85},
    ochre:{color:0xffe6bd,map:plaster,normalMap:plasterNormal,normalScale:new T.Vector2(.24,.24),roughness:.78},
    flag:{map:slate,color:0xccc8b8,bumpMap:rock,bumpScale:.014,roughness:.47,roughnessMap:rough},
    red:{color:0x953929,metalness:.27,roughness:.31},
    glass:{color:0x82a8aa,transparent:true,opacity:.23,depthWrite:false,roughness:.085,metalness:.26},
    wood:{color:0xd9ad8a,map:wood,roughness:.41},brass:{color:0xc49152,metalness:.79,roughness:.34},
    black:{color:0x201c1a},cream:{color:0xf7e4c4},orange:{color:0xd2682e},green:{color:0x455b38},
    leather:{color:0xa84825,roughness:.45},book:{color:0xc6a571},blue:{color:0x264857},
    bronze:{color:0x896945,roughness:.39,metalness:.74},
    glow:{color:0xffdc9e,emissive:0xffbf65,emissiveIntensity:2},
    rug:{color:0xb57a4c,bumpMap:plaster,bumpScale:.016,roughness:1}
  }},signal)
  // The tinted render is painted. Keep the relief of the plaster and only
  // a fraction of its natural tonal variation under the ochre finish.
  model.materials.get('ochre')!.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      float patina=texture2D(map,vMapUv).g;
      diffuseColor.rgb*=clamp(.65+.78*patina,.72,1.04);
    `)
  }
  return model
}

// Reflect the strip windows and the hearth across the waxed flagstones.
// The low-resolution pass is shared by every paving stone. Reuse it while
// the camera is stationary, even when the stream is animating outside.
export function livingRoomReflection(floor:T.MeshStandardMaterial) {
  const target=new T.WebGLRenderTarget(544,320,{depthBuffer:true})
  const mirror=new T.PerspectiveCamera()
  const aim=new T.Vector3(),clip=[new T.Plane(new T.Vector3(0,1,0),-.004)]
  const previous=new T.Matrix4(),projection=new T.Matrix4()
  const strength={value:0},size=new T.Vector2()
  const roomMirror:{value:T.Texture|null}={value:null}
  floor.onBeforeCompile=shader=>{
    shader.uniforms.roomMirror=roomMirror
    shader.uniforms.roomGloss=strength
    shader.uniforms.roomSize={value:size}
    shader.vertexShader='varying vec3 paving;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n paving=position;')
    shader.fragmentShader='varying vec3 paving; uniform sampler2D roomMirror; uniform float roomGloss; uniform vec2 roomSize;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        if (roomGloss>0. && abs(paving.y)<.001 && paving.x> -5.55 && paving.z<6.36) {
          vec2 coords=vec2(gl_FragCoord.x/roomSize.x,1.-gl_FragCoord.y/roomSize.y);
          float grain=texture2D(bumpMap,vBumpMapUv).g-.45;
          coords+=vec2(.006,.021)*grain;
          vec2 blur=vec2(.003,.008)*(1.+grain);
          vec3 shine=texture2D(roomMirror,coords).rgb*.4;
          shine+=.15*(texture2D(roomMirror,coords+blur).rgb+texture2D(roomMirror,coords-blur).rgb+
                      texture2D(roomMirror,coords+vec2(-blur.x,blur.y)).rgb+texture2D(roomMirror,coords+vec2(blur.x,-blur.y)).rgb);
          float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
          outgoingLight=mix(outgoingLight,shine,roomGloss*(.027+.21*grazing*grazing)*(1.+grain*.61));
        }
        #include <opaque_fragment>
      `)
  }
  return {
    update(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,refresh:boolean){
      camera.updateMatrixWorld()
      const {x,y,z}=camera.position
      const inside=x>-6.3&&x<5.4&&z>-5.5&&z<6.8&&y>.15&&y<2.32&&!renderer.clippingPlanes.length
      const active=strength.value
      strength.value=0
      if(!inside)return
      renderer.getDrawingBufferSize(size)
      if(!active||refresh||!previous.equals(camera.matrixWorld)||!projection.equals(camera.projectionMatrix)){
        previous.copy(camera.matrixWorld)
        projection.copy(camera.projectionMatrix)
        mirror.projectionMatrix.copy(projection)
        mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
        mirror.position.set(x,-y,z)
        camera.getWorldDirection(aim)
        aim.y*=-1
        mirror.lookAt(aim.add(mirror.position))
        const planes=renderer.clippingPlanes
        const oldTarget=renderer.getRenderTarget()
        try{
          roomMirror.value=null
          renderer.clippingPlanes=clip
          renderer.setRenderTarget(target)
          renderer.render(scene,mirror)
        }finally{
          roomMirror.value=target.texture
          renderer.clippingPlanes=planes
          renderer.setRenderTarget(oldTarget)
        }
      }
      strength.value=1
    },
    dispose(){target.dispose()}
  }
}

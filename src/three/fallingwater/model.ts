import * as T from 'three'
import { loadVisit } from '../visit/model'

// Diffuse, OpenGL normal and roughness maps from Poly Haven, see pbr/CREDITS.md.
// Dimensions follow the material samples, except the cloth repeat, widened to
// keep small folds legible after filtering. UVs in the baked model are metres.
export async function loadFallingwater(signal?:AbortSignal,compact=false) {
  function scanned(name:string,u:number,v=u):[string,number,number][] {
    return ['color','normal','roughness'].map(channel=>[
      'fallingwater/pbr/'+name+'-'+channel+(compact?'-s':'')+'.webp',u,v])
  }
  let contact!:T.Texture
  const model=await loadVisit('Fallingwater · Bear Run','assets/fallingwater/house.bin',[
    ...scanned('ledge',.38,.49),...scanned('walnut',.89,.94),
    ...scanned('paving',.66),...scanned('linen',2.4),
    ['savoye/white_plaster_02_Diffuse.jpg',.43,.43],
    ['savoye/white_plaster_02_nor_gl.jpg',.72,.72],['fallingwater/contact.png',1,1]
  ],([rock,normal,rough,wood,grain,satin,slate,grit,wax,linen,weave,nap,plaster,plasterNormal,field])=>{
    contact=field
    field.colorSpace=T.NoColorSpace
    field.wrapS=field.wrapT=T.ClampToEdgeWrapping
    field.flipY=false
    for(const t of [normal,rough,grain,satin,grit,wax,weave,nap,plasterNormal]) t.colorSpace=T.NoColorSpace
    const scale=(value:number)=>new T.Vector2(value,value)
    const textile=(tint:number)=>({map:linen,normalMap:weave,normalScale:scale(.38),
      color:new T.Color(tint).multiplyScalar(2.06),roughnessMap:nap,roughness:1})
    return {
      sandstone:{map:rock,normalMap:normal,normalScale:scale(.62),
        color:new T.Color(0xf1edeb).multiplyScalar(1.34),roughnessMap:rough,roughness:1},
      rock:{map:slate,normalMap:grit,normalScale:scale(.92),color:0xb8a999,roughnessMap:wax,roughness:.89},
      mortar:{color:0x493e32,roughness:.85},
      ochre:{color:0xffe6bd,map:plaster,normalMap:plasterNormal,normalScale:scale(.23),roughness:.78},
      flag:{map:slate,color:0xe9e9ee,normalMap:grit,
        normalScale:scale(.27),roughness:.52,roughnessMap:wax},
      red:{color:0x9b3723,metalness:.18,roughness:.36},
      glass:{color:0x93aaad,transparent:true,opacity:.2,depthWrite:false,roughness:.073,metalness:.24},
      wood:{color:0xd9a57a,map:wood,normalMap:grain,normalScale:scale(.43),roughnessMap:satin,roughness:.81},
      brass:{color:0xc49152,metalness:.79,roughness:.34},
      enamel:{color:0xf9eed7,roughness:.19},
      chrome:{color:0xe6ded6,metalness:.93,roughness:.22},
      mirror:{color:0xc2d5ce,metalness:.94,roughness:.1},
      cork:{map:slate,color:0xbb793f,normalMap:grit,normalScale:scale(.18),roughness:.59},
      grout:{color:0x51342b},quarry:{color:0x933524,roughness:.48,normalMap:plasterNormal,normalScale:scale(.06)},
      black:{color:0x292621,roughness:.36,normalMap:plasterNormal,normalScale:scale(.04)},cream:{color:0xf7e4c4,roughness:.37},orange:textile(0xc96431),green:{color:0x516331},
      linen:textile(0xf2deb7),rust:textile(0xa43921),ochreCloth:textile(0xe89542),
      leather:{color:0x994628,normalMap:weave,normalScale:scale(.11),roughness:.48},
      book:{color:0xd9b071},blue:{color:0x264857},bronze:{color:0x896945,roughness:.39,metalness:.74},
      glow:{color:0xffdc9e,emissive:0xffbf65,emissiveIntensity:2},
      rug:textile(0xab7955)
    }
  },signal)
  for(const name of ['flag','rug','quarry','cork']){
    const material=model.materials.get(name)!
    const contactStrength={value:1}
    material.userData.contactStrength=contactStrength
    material.onBeforeCompile=shader=>{
      shader.uniforms.contactField={value:contact}
      shader.uniforms.contactStrength=contactStrength
      shader.vertexShader='varying vec3 floorPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n floorPoint=position;')
      shader.fragmentShader='varying vec3 floorPoint; uniform sampler2D contactField; uniform float contactStrength;\n'+shader.fragmentShader
        .replace('#include <opaque_fragment>',`
          vec3 mask=texture2D(contactField,floorPoint.xz/20.48+.5).rgb;
          float occlusion=floorPoint.y>4.?mask.b:(floorPoint.y>2.?mask.g:mask.r);
          ${name==='cork'?'occlusion=mix(occlusion,1.,smoothstep(2.745,2.88,floorPoint.y));':''}
          outgoingLight*=mix(1.,occlusion,contactStrength);
          #include <opaque_fragment>
        `)
    }
  }
  // Increase the amount of reflected forest at oblique viewing angles.
  const window=model.materials.get('glass')!
  window.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      diffuseColor.a+=.46*edge;
      outgoingLight*=1.24;
      #include <opaque_fragment>
    `)
  }
  // Cork granules vary more finely than a single 225 mm tile.
  const cork=model.materials.get('cork')!
  const corkContact=cork.onBeforeCompile.bind(cork)
  cork.onBeforeCompile=(shader,renderer)=>{
    corkContact(shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 uvCork=vMapUv;
      float speck=texture2D(map,uvCork*.38).r;
      float broad=texture2D(map,uvCork*.93).r;
      diffuseColor.rgb*=clamp(.27+2.55*speck+1.7*broad,.25,1.66);
    `)
  }
  // Black walnut has figured sap streaks. Keep pores and grain aligned to
  // each piece of joinery, including the moving leaves.
  model.materials.get('wood')!.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 veneer=texture2D(map,vMapUv).rgb;
      vec3 base=vec3(.414,.3,.214);
      diffuseColor.rgb*=max(vec3(.036),base+1.88*(veneer-base));
    `)
  }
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
export function interiorReflection(floor:T.MeshStandardMaterial,glass:T.MeshStandardMaterial) {
  const target=new T.WebGLRenderTarget(768,448,{depthBuffer:true})
  const mirror=new T.PerspectiveCamera()
  const aim=new T.Vector3(),clip=[new T.Plane(new T.Vector3(0,1,0),-.004)]
  // The upstairs mirror and the living room never share a viewpoint.
  // Reuse the same offscreen pass, reversing the horizontal axis upstairs.
  const mirrorZ=-2.9425
  const bathClip=[new T.Plane(new T.Vector3(0,0,1),-mirrorZ-.002)]
  const silver={value:0}
  const previous=new T.Matrix4(),projection=new T.Matrix4()
  const strength={value:0},size=new T.Vector2()
  const roomMirror:{value:T.Texture|null}={value:null}
  glass.onBeforeCompile=shader=>{
    shader.uniforms.roomMirror=roomMirror
    shader.uniforms.silver=silver
    shader.uniforms.roomSize={value:size}
    shader.fragmentShader='uniform sampler2D roomMirror; uniform float silver; uniform vec2 roomSize;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        if(silver>.5) {
          vec2 coords=gl_FragCoord.xy/roomSize;
          outgoingLight=mix(outgoingLight,texture2D(roomMirror,vec2(1.-coords.x,coords.y)).rgb,.92);
        }
        #include <opaque_fragment>
      `)
  }
  const withContact=floor.onBeforeCompile.bind(floor)
  floor.onBeforeCompile=(shader,renderer)=>{
    withContact(shader,renderer)
    shader.uniforms.roomMirror=roomMirror
    shader.uniforms.roomGloss=strength
    shader.uniforms.roomSize={value:size}
    shader.vertexShader='varying vec3 paving;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n paving=position;')
    shader.fragmentShader='varying vec3 paving; uniform sampler2D roomMirror; uniform float roomGloss; uniform vec2 roomSize;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        if (roomGloss>0. && abs(paving.y)<.001 && paving.x> -5.55 && paving.z<6.36) {
          vec2 coords=vec2(gl_FragCoord.x/roomSize.x,1.-gl_FragCoord.y/roomSize.y);
          float grain=texture2D(normalMap,vNormalMapUv).g-.5;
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
      const bathroom=x>-.7&&x<1.6&&z>-2.91&&z<.1&&y>2.82&&y<4.76&&!renderer.clippingPlanes.length
      const active=bathroom?silver.value:strength.value
      strength.value=0
      silver.value=0
      if(!inside&&!bathroom)return
      renderer.getDrawingBufferSize(size)
      if(!active||refresh||!previous.equals(camera.matrixWorld)||!projection.equals(camera.projectionMatrix)){
        previous.copy(camera.matrixWorld)
        projection.copy(camera.projectionMatrix)
        mirror.projectionMatrix.copy(projection)
        mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
        camera.getWorldDirection(aim)
        if(bathroom){
          mirror.position.set(x,y,2*mirrorZ-z)
          aim.z*=-1
        }else{
          mirror.position.set(x,-y,z)
          aim.y*=-1
        }
        mirror.lookAt(aim.add(mirror.position))
        const planes=renderer.clippingPlanes
        const oldTarget=renderer.getRenderTarget()
        try{
          roomMirror.value=null
          renderer.clippingPlanes=bathroom?bathClip:clip
          renderer.setRenderTarget(target)
          renderer.render(scene,mirror)
        }finally{
          roomMirror.value=target.texture
          renderer.clippingPlanes=planes
          renderer.setRenderTarget(oldTarget)
        }
      }
      if(bathroom)silver.value=1
      else strength.value=1
    },
    dispose(){target.dispose()}
  }
}

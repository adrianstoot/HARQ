import * as T from 'three'
import type { VisitModel } from './model'

// Both visits share the local texture packs. The stone has a low-relief
// pitted surface, the cloth and timber have their own linear response maps.
export function samples(compact:boolean):[string,number,number][]{
  const suffix=compact?'-s.webp':'.webp'
  return [
    ['barcelona/travertino.webp',.39,.51],
    ['savoye/white_plaster_02_nor_gl.jpg',.6,.6],
    ['fallingwater/pbr/linen-color'+suffix,1.98,1.98],
    ['fallingwater/pbr/linen-normal'+suffix,1.98,1.98],
    ['fallingwater/pbr/linen-roughness'+suffix,1.98,1.98],
    ['fallingwater/pbr/walnut-color'+suffix,.84,.9],
    ['fallingwater/pbr/walnut-normal'+suffix,.84,.9],
    ['fallingwater/pbr/walnut-roughness'+suffix,.84,.9]
  ]
}
export function finishes([stone,grain,linen,weave,nap,wood,pores,satin]:T.Texture[]){
  for(const t of [grain,weave,nap,pores,satin])t.colorSpace=T.NoColorSpace
  const relief=(s:number)=>new T.Vector2(s,s)
  const cloth=(color:number)=>({map:linen,normalMap:weave,normalScale:relief(.42),roughness:1,
    roughnessMap:nap,color:new T.Color(color).multiplyScalar(2.14),side:T.DoubleSide})
  const veneer=(color:number)=>({color:new T.Color(color).multiplyScalar(1.34),map:wood,
    normalMap:pores,normalScale:relief(.24),roughnessMap:satin,roughness:.8})
  const glass=(color:number,opacity:number)=>({color,opacity,transparent:true,depthWrite:false,
    roughness:.052,metalness:.23,envMapIntensity:1.04})
  return {
    cloth,veneer,glass,
    common:{
      travertine:{map:stone,bumpMap:stone,bumpScale:.0046,roughness:.41,roughnessMap:nap,color:0xfff8ec},
      chrome:{color:0xf8f8f6,metalness:.99,roughness:.098},
      plaster:{color:0xfffbf4,roughness:.81,normalMap:grain,normalScale:relief(.15)},
      joint:{color:0x5d544d},clear:glass(0xafcbc4,.12),charcoal:{color:0x1e1b19,roughness:.47},
      leather:{color:0xfff8e9,roughness:.48,normalMap:grain,normalScale:relief(.12)},
      seam:{color:0xd9cdb6}
    }
  }
}

export function glazing(model:VisitModel){
  for(const key of ['clear','aqua','smoke']){
    const glass=model.materials.get(key)
    if(!glass)continue
    glass.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float edge=1.-abs(dot(normal,normalize(vViewPosition)));
        diffuseColor.a+=.53*edge*edge*edge;
        outgoingLight*=1.24;
        #include <opaque_fragment>
      `)
    }
  }
}

export function groundShadows(model:VisitModel,contact:T.Texture,x:number,z:number,y:number){
  contact.colorSpace=T.NoColorSpace
  contact.flipY=false
  contact.wrapS=contact.wrapT=T.ClampToEdgeWrapping
  for(const name of ['travertine','rug']){
    const material=model.materials.get(name)!
    const strength={value:1}
    material.userData.contactStrength=strength
    material.onBeforeCompile=shader=>{
      shader.uniforms.shadowField={value:contact}
      shader.uniforms.origin={value:new T.Vector3(x,y,z)}
      shader.uniforms.gain=strength
      shader.vertexShader='varying vec3 foot; uniform vec3 origin;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n foot=position-origin;')
      shader.fragmentShader='varying vec3 foot; uniform sampler2D shadowField; uniform float gain;\n'+shader.fragmentShader
        .replace('#include <opaque_fragment>',[
          'if(abs(foot.y)<.022&&max(abs(foot.x),abs(foot.z))<10.22){',
          '  float field=texture2D(shadowField,foot.xz/20.48+.5).r;',
          '  outgoingLight*=mix(1.,field,gain*.91);',
          '}',
          '#include <opaque_fragment>'
        ].join('\n'))
    }
  }
}

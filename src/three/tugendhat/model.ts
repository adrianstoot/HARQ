import * as T from 'three'
import {loadVisit} from '../visit/model'
import {samples,finishes} from '../visit/miesMaterials'

export async function loadVilla(signal?:AbortSignal,compact=false){
  let atlas!:T.Texture
  const model=await loadVisit('Villa Tugendhat · Brno','assets/tugendhat/villa.bin',[
    ...samples(compact),['barcelona/atlas.webp',1,1],['tugendhat/contact.png',1,1],
    ['barcelona/cantos.webp',.45,.45]
  ],maps=>{
    const {common,cloth,glass,veneer}=finishes(maps)
    const [onyx,contact,grit]=maps.slice(8)
    atlas=contact;atlas.flipY=false;atlas.colorSpace=T.NoColorSpace
    atlas.wrapS=atlas.wrapT=T.ClampToEdgeWrapping
    const satin=(color:number,r:number)=>({color,normalMap:maps[1],normalScale:new T.Vector2(.055,.055),roughness:r})
    return {...common,
      onyx:{map:onyx,bumpMap:onyx,bumpScale:.0018,roughness:.245,color:0xfff8ec},
      lino:satin(0xede9dc,.32),pvc:satin(0xc0ad8e,.47),
      cement:{color:0x9a9488,bumpMap:grit,bumpScale:.017,roughness:.86},
      macassar:veneer(0xe4ac80),skirt:veneer(0xb48a63),oak:veneer(0xfde5c4),pear:veneer(0xf2be82),
      steel:{color:0x343b3c,metalness:.5,roughness:.32},seal:glass(0x858e89,.63),
      glass:glass(0x84a4b2,.091),tableGlass:glass(0x8bc4ca,.31),
      milk:{side:T.DoubleSide,color:0xd9e3da,roughness:.31,emissive:0xdbe6d6,emissiveIntensity:.18},
      silver:cloth(0xb4b3ad),silk:cloth(0xf9eedc),rug:cloth(0xf0dcbd),
      ruby:cloth(0x8e1222),green:{...common.leather,color:0x087452,roughness:.36},
      rust:cloth(0x9d482e),awning:cloth(0xf8f2d9),stripe:cloth(0x75634e),
      terracotta:satin(0xb26644,.7),porcelain:satin(0xeeeae0,.21),
      glow:{color:0xe9e9d9,roughness:.36,emissive:0xfff0cf,emissiveIntensity:.71},
      lamp:{color:0xfff0db,emissive:0xffe6c6,emissiveIntensity:1.55}
    }
  },signal)
  for(const piece of model.pieces){
    const tag=/^(mies|dca)_(.+)$/.exec(piece.layer)
    if(!tag)continue
    piece.node.userData.phase=tag[1]
    piece.node.visible=tag[1]==='dca'
    piece.layer=tag[2] as typeof piece.layer
  }
  for(const [key,m] of model.materials){
    if(['macassar','skirt','plaster'].includes(key))m.side=T.DoubleSide
    const gain={value:1},dusk={value:0}
    m.userData.contactStrength=gain;m.userData.dusk=dusk
    m.customProgramCacheKey=()=>'brno-'+key
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{feet:{value:atlas},contactGain:gain,dusk})
      shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;')
      shader.fragmentShader='varying vec3 localP;uniform sampler2D feet;uniform float contactGain,dusk;\n'+shader.fragmentShader
      if(key==='macassar')shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float small=vMapUv.y*327.+2.*sin(vMapUv.x*7.+14.*vMapUv.y)+1.5*sin(5.*vMapUv.x);
        float vein=.59+.32*smoothstep(-.84,.77,sin(small+.73*sin(small*.137))+sin(small*.234)*.81+sin(small*.08)*.83);
        diffuseColor.rgb*=vec3(.82,.75,.66)*mix(vein,.65,min(1.,fwidth(small)*.12));
      `)
      if(key==='travertine')shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 q=localP.xz/.81;
        vec2 d=abs(fract(q+.5)-.5);
        vec2 ridge=smoothstep(vec2(.001),.003+fwidth(q),d);
        diffuseColor.rgb*=.72+.28*min(ridge.x,ridge.y);
      `)
      const floor=['lino','pvc','rug','rust','cement','travertine'].includes(key)
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 p=localP;
        ${floor?`
        vec3 fields=texture2D(feet,p.xz/48.+.5).rgb;
        float contact=abs(p.y)<.045?fields.r:abs(p.y-3.7)<.045?fields.g:abs(p.y+3.26)<.045?fields.b:1.;
        outgoingLight*=mix(1.,contact,contactGain);`:''}
        ${key==='glass'||key==='tableGlass'?`
        float edge=1.-abs(dot(normal,normalize(vViewPosition)));
        diffuseColor.a+=.53*edge*edge;
        outgoingLight*=1.33;`:`
        float inward=1.-smoothstep(6.6,7.45,p.z);
        vec3 warmIndirect=vec3(1.,.823,.62)*(.099+.31*dusk);
        outgoingLight+=inward*warmIndirect*diffuseColor.rgb*(1.-metalnessFactor);
        ${key==='onyx'?'outgoingLight+=vec3(.373,.102,.016)*diffuseColor.rgb*(.43+.56*dusk);':''}
        `}
        #include <opaque_fragment>
      `)
    }
  }
  return model
}

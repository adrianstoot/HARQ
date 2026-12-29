import * as T from 'three'
import {loadVisit} from '../visit/model'
import {samples,finishes} from '../visit/miesMaterials'

// Contact shadows are baked in plan space. The paving is projected in metres
// so cuts, stairs and edges share the same 1.20 m module as the hall.
function paving(m:T.MeshStandardMaterial,atlas:T.Texture,stone:boolean){
  const gain={value:1}
  m.userData.contactStrength=gain
  m.customProgramCacheKey=()=>stone?'berlin-joints':'berlin-wool'
  m.onBeforeCompile=shader=>{
    shader.uniforms.contactMap={value:atlas}
    shader.uniforms.contactGain=gain
    shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;')
    shader.fragmentShader='varying vec3 localP;uniform sampler2D contactMap;uniform float contactGain;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec3 field=texture2D(contactMap,(localP.xz+vec2(6.,0.))/146.+.5).rgb;
        float contact=abs(localP.y)<.04?field.r:abs(localP.y+5.6)<.04?field.g:abs(localP.y+2.8)<.04?field.b:1.;
        #include <opaque_fragment>
      `)
    if(stone)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=vMapUv*5.;
      vec2 fw=max(fwidth(p),vec2(.0001));
      vec2 joint=abs(fract(p+.5)-.5);
      vec2 fade=vec2(.003)/(.003+fw);
      vec2 cuts=(1.-smoothstep(vec2(0.),fw+.003,joint))*fade;
      vec2 st=(floor(p)+.065+.87*fract(p))*.2;
      vec3 mineral=textureGrad(map,st,dFdx(vMapUv),dFdy(vMapUv)).rgb;
      float fleck=rand(floor(p));
      vec3 base=mix(mineral,vec3(dot(mineral,vec3(.32,.54,.14))),.67);
      diffuseColor.rgb*=base*(.91+.18*fleck)*(1.-.73*max(cuts.x,cuts.y));
    `)
  }
}

export async function loadBerlin(signal?:AbortSignal,compact=false){
  let atlas!:T.Texture
  const prefix=compact?'berlin/granite-1k-':'berlin/granite-'
  const slab=['Diffuse','nor_gl','Rough'].map(key=>prefix+key+'.jpg')
  const model=await loadVisit('Neue Nationalgalerie · Berlin','assets/berlin/gallery.bin',[
    ...samples(compact),['barcelona/tinos.webp',.30,.46],
    ...slab.map((file):[string,number,number]=>[file,1/6,1/6]),
    ['berlin/contact.png',1,1]
  ],maps=>{
    const {common,glass,cloth,veneer}=finishes(maps)
    const [marble,map,normalMap,roughnessMap,contact]=maps.slice(8)
    atlas=contact;atlas.flipY=false
    atlas.wrapS=atlas.wrapT=T.ClampToEdgeWrapping
    for(const tex of [normalMap,roughnessMap,atlas])tex.colorSpace=T.NoColorSpace
    const stone=(value:number,r:number,scale:number)=>({map,normalMap,roughnessMap,
      color:new T.Color(0xfffaf3).multiplyScalar(value),
      normalScale:new T.Vector2(scale,scale),roughness:r})
    const painted=(color:number)=>({color,roughness:.43,metalness:.27})
    const bulb=(color:number,power:number)=>({color,emissive:color,emissiveIntensity:power})
    return {
      ...common,granite:stone(2.95,.94,.24),polished:stone(3.04,.35,.088),
      tinos:{map:marble,roughness:.22,bumpMap:marble,bumpScale:.0018,color:0xdfede3},
      marble:{map:marble,roughness:.29},carpet:cloth(0x9d9a95),
      oak:veneer(0xe4c49b),walnut:veneer(0xb28a6a),
      drape:{...cloth(0xe3e2dd),transparent:true,opacity:.48,depthWrite:false},
      smoke:glass(0x779699,.36),glass:glass(0xafd9df,.135),rail:glass(0xbddedc,.21),
      calder:painted(0x282b30),steel:painted(0x252931),black:painted(0x13161a),flange:painted(0x36393c),
      track:painted(0x515352),membrane:painted(0x4a4b4c),fascia:painted(0x414951),
      lightwell:bulb(0x827865,.10),glow:bulb(0xffe6c1,1.3),lamp:bulb(0xffedcd,3.8),
      leather:{...common.leather,color:0x423e3d,roughness:.32},
      bronze:{color:0x83684b,metalness:.73,roughness:.39,normalMap,normalScale:new T.Vector2(.11,.11)},
      brass:{color:0xc2a36a,roughness:.32,metalness:.79},
      pond:{color:0x375050,metalness:.56,roughness:.087,normalMap,normalScale:new T.Vector2(.084,.084)},
      concrete:stone(3.2,.95,.42),earth:{color:0x372b20},grip:{color:0x424443},
      slate:{color:0x484644},white:{color:0xf8f8f5},cream:{color:0xf3e7d0},
      ochre:{color:0xd9a142},blue:{color:0x1b4883},red:{color:0xb83925},green:{color:0x235340}
    }
  },signal)
  for(const [key,m] of model.materials){
    if(['granite','polished','carpet'].includes(key))paving(m,atlas,key!=='carpet')
    if(key==='glass'||key==='rail'||key==='smoke'){
      m.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float edge=1.-abs(dot(normal,normalize(vViewPosition)));
          diffuseColor.a+=.63*edge*edge;
          outgoingLight*=1.24;
          #include <opaque_fragment>
        `)
      }
    }
  }
  for(const [key,m] of model.materials)if(!['glass','smoke','rail','lamp','pond','glow','membrane'].includes(key))interiorLight(m)
  return model
}

// Approximate the spill of the repeated ceiling lights analytically. This
// avoids a separate dynamic light and shadow pass for each of the 196 bays.
function interiorLight(m:T.MeshStandardMaterial){
  const before=m.onBeforeCompile.bind(m)
  const dusk=m.userData.dusk={value:0}
  const cache=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>cache+'-gallery'
  m.onBeforeCompile=(shader,renderer)=>{
    before(shader,renderer)
    shader.uniforms.dusk=dusk
    shader.vertexShader='varying vec3 buildingPoint,buildingNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n buildingPoint=(modelMatrix*vec4(position,1.)).xyz;buildingNormal=mat3(modelMatrix)*normal;')
    shader.fragmentShader='varying vec3 buildingPoint,buildingNormal;uniform float dusk;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec3 pB=buildingPoint;
        vec3 N=normalize(buildingNormal);
        float extent=max(abs(pB.x),abs(pB.z));
        float gallery=1.-smoothstep(24.8,25.75,extent);
        float ceiling=1.-smoothstep(8.35,8.48,pB.y);
        vec2 cell=mod(pB.xz,3.6)-1.8;
        float downLight=exp(-dot(cell,cell)*.42);
        vec3 baseLight=diffuseColor.rgb;
        float edgeLight=exp(-abs(extent-25.2)*.38);
        if(pB.y>=-.025){
          float soffit=1.-smoothstep(31.3,32.6,extent);
          vec3 warm=vec3(1.,.714,.398);
          vec3 lamps=warm*(.25+1.28*dusk)*(.58+.40*downLight+.39*edgeLight);
          float angle=clamp(.65+.45*N.y,.26,1.);
          outgoingLight+=lamps*baseLight*ceiling*angle*soffit*(.22+.78*gallery);
          outgoingLight+=vec3(.105,.058,.021)*dusk*edgeLight*ceiling*exp(-abs(pB.y)*.87);
          float halo=exp(-abs(extent-25.2)*.178);
          outgoingLight+=vec3(.135,.094,.052)*dusk*halo*max(0.,N.y);
          // The underside of the roof is reflected by the exterior metalwork.
          outgoingLight+=vec3(.007,.009,.014)*dusk*(1.-abs(N.y))*ceiling;
          float vent=length(pB.xz-vec2(-39.6,42.8));
          if(vent<5.&&abs(pB.y)<.01)outgoingLight*=1.-.4*exp(-vent*vent*.18);
          if(extent>33.&&abs(pB.y)<.01)outgoingLight*=.79;
          outgoingLight+=warm*dusk*vec3(.014,.014,.013)*edgeLight*ceiling;
          // Grazing uplight on the narrow bottom flange of the girder.
          outgoingLight+=warm*max(0.,-N.y)*(.009+.167*dusk)
            *smoothstep(8.34,8.4,pB.y)*(1.-smoothstep(8.45,8.57,pB.y));
          outgoingLight+=baseLight*dusk*vec3(.142,.19,.276)*smoothstep(8.46,10.,pB.y);
        }else if(pB.x> -55.34&&pB.x<32.45&&abs(pB.z)<39.6){
          float wash=exp(-pow(abs(pB.y+3.62),2.)*1.04);
          float rhythm=.5+.5*cos((abs(N.z)>.65?pB.x:pB.z)*1.74533);
          float angle=.38+.25*N.y+(.19+.60*rhythm)*wash+.18*downLight;
          outgoingLight+=baseLight*vec3(1.,.91,.775)*angle*(.36+.19*dusk);
          outgoingLight+=vec3(.084,.074,.061)*max(0.,-N.y);
        }
        ${m.userData.contactStrength?"outgoingLight*=mix(1.,pow(contact,1.69),contactGain*.98);":""}
        #include <opaque_fragment>
      `)
  }
}

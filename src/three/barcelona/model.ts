import * as T from 'three'
import { loadVisit } from '../visit/model'
import { samples, finishes, glazing,groundShadows } from '../visit/miesMaterials'

export async function loadPavilion(signal?:AbortSignal,compact=false) {
  let contact!:T.Texture
  const model=await loadVisit('Barcelona · 1929 / 1986','assets/barcelona/pavilion.bin',[
    ...samples(compact),['barcelona/contact.png',1,1],['barcelona/atlas.webp',1,1],
    ['barcelona/alpi.webp',.285,.28],['barcelona/tinos.webp',.231,.256],['barcelona/cantos.webp',.69,.69]
  ],maps=>{
    contact=maps[8]
    const {cloth,veneer,glass,common}=finishes(maps)
    const [onyx,alpi,tinos,bed]=maps.slice(-4)
    const slab=(map:T.Texture,roughness:number,bumpScale:number)=>({map,bumpMap:map,bumpScale,roughness})
    return {
      ...common,
      onyx:slab(onyx,.208,.00031),alpine:slab(alpi,.215,.00041),
      tinos:slab(tinos,.244,.00047),pebbles:{...slab(bed,.6,.039),color:0xc2cec0},
      basalt:{...slab(bed,.5,.005),color:0x192729},
      zinc:{color:0xbab9b2,metalness:.61,roughness:.38},
      membrane:{color:0xb6b0a7,roughness:.92},
      bronze:{color:0x6a654e,roughness:.43,metalness:.63,envMapIntensity:1.1},
      smoke:glass(0x536762,.31),aqua:glass(0x61aca3,.2),
      gasket:{color:0x23211f},milk:{color:0xf0f6f2,emissive:0xf9fcf8,emissiveIntensity:.71,roughness:.31},
      rug:cloth(0x342c28),velvet:cloth(0xac110c),oak:veneer(0x8e6945)
    }
  },signal)
  glazing(model)
  groundShadows(model,contact,13,.6,0)
  // Vary the natural veining across each slab without interpolating across
  // the onyx bookmatch. Avoid the repeating kaleidoscope of mirrored tiles.
  for(const key of ['tinos','alpine','onyx']){
    const mat=model.materials.get(key)!
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 st=vMapUv;
        vec3 base=texture2D(map,st).rgb;
        vec3 secondary=texture2D(map,st*mat2(.82,-.37,.37,.82)+vec2(.31,1.97)).rgb;
        diffuseColor.rgb*= ${key==='onyx'?
          'base*vec3(1.19,1.04,.83)+vec3(.047,.017,.002)':
          'mix(base,secondary,.31)*vec3(.77,.85,.77)+vec3(.008,.015,.013)'};
      `)
    }
    mat.customProgramCacheKey=()=>key
  }
  const time={value:0},waves={value:1}
  const bed=model.materials.get('pebbles')!
  bed.onBeforeCompile=shader=>{
    shader.uniforms.seconds=time
    shader.uniforms.waves=waves
    shader.fragmentShader='uniform float seconds,waves;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec2 coord=vMapUv*22.;
        float s=seconds*.8;
        vec2 crest=sin(coord+sin(coord.yx*.9-s)+.61*s)+.5*sin(2.1*coord.yx+s);
        float focus=pow(1.-clamp(abs(crest.x+.6*crest.y),0.,1.),5.);
        outgoingLight*=.92+waves*.42*focus;
        #include <opaque_fragment>
      `)
  }
  // Patchy green patina in sheltered areas, bronze on exposed highlights.
  const metal=model.materials.get('bronze')!
  metal.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 bronzePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n bronzePoint=position;')
    shader.fragmentShader='varying vec3 bronzePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=bronzePoint;
      float flake=fract(sin(dot(floor(p*148.),vec3(17.23,31.7,4.1)))*317.62);
      float patina=.46+.14*sin(p.x*19.+sin(p.y*8.))+.16*cos(p.z*15.+p.y*4.)+.055*flake;
      diffuseColor.rgb*=mix(vec3(1.03,.92,.72),vec3(.42,.77,.71),smoothstep(.2,.8,patina));
    `)
  }
  return {...model,tick:(t:number,flow:number)=>{time.value=t;waves.value=flow}}
}

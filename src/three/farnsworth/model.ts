import * as T from 'three'
import {loadVisit} from '../visit/model'
import {samples,finishes,glazing,groundShadows} from '../visit/miesMaterials'

export async function loadFarnsworth(signal?:AbortSignal,compact=false){
  let contact!:T.Texture
  const model=await loadVisit('Edith Farnsworth House · Plano','assets/farnsworth/house.bin',[
    ...samples(compact),['farnsworth/contact.png',1,1],['savoye/gravel_road_Diffuse.jpg',.8,.8]
  ],maps=>{
    contact=maps[8]
    const {cloth,veneer,common}=finishes(maps)
    return {
      ...common,
      steel:{color:0xfffdf5,roughness:.36,metalness:.18},
      black:{color:0x201e1c,roughness:.41},gravel:{map:maps[9],roughness:1},
      wood:veneer(0xe4b781),teak:veneer(0x9b6239),linen:cloth(0xfff4de),rug:cloth(0xac9270),
      leather:{...common.leather,color:0xbb7441},seam:{color:0x925935},
      enamel:{color:0xfffcf2,roughness:.19},brass:{color:0xb79453,roughness:.32,metalness:.84},
      ochre:cloth(0xb24f26),green:{color:0x58683a,roughness:.67},
      glow:{color:0xffefda,emissive:0xffbd68,emissiveIntensity:1.55,side:T.DoubleSide}
    }
  },signal)
  glazing(model)
  groundShadows(model,contact,2,0,1.38)
  return model
}
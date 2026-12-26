import * as T from 'three'
import { loadVisit } from '../visit/model'

export function loadPavilion(signal?:AbortSignal) {
  return loadVisit('Barcelona · 1929 / 1986','assets/barcelona/pavilion.bin',[
    ['barcelona/travertino.webp',.38,.49],['barcelona/atlas.webp',1,1],
    ['barcelona/alpi.webp',.39,.39],['barcelona/tinos.webp',.37,.37],['barcelona/cantos.webp',.77,.77]
  ],([stone,onyx,alpi,tinos,bed])=>{
    type Params=T.MeshStandardMaterialParameters
    const slab=(map:T.Texture,roughness:number,bumpScale:number):Params=>({map,bumpMap:map,bumpScale,roughness})
    const glass=(color:number,opacity:number):Params=>({
      color,opacity,transparent:true,depthWrite:false,roughness:.055,metalness:.18,envMapIntensity:1.6
    })
    return {
      travertine:slab(stone,.55,.0045),onyx:slab(onyx,.225,.0006),alpine:slab(alpi,.21,.00065),
      tinos:slab(tinos,.265,.001),pebbles:{...slab(bed,.59,.048),color:0xb4caca},
      basalt:{...slab(bed,.5,.005),color:0x203636},joint:{color:0x584c40},
      chrome:{color:0xe9e9e9,metalness:.98,roughness:.105},zinc:{color:0xa9aba9,metalness:.68,roughness:.37},
      plaster:{color:0xfffdf7,roughness:.73},membrane:{color:0xaca89f,roughness:.92},
      bronze:{color:0x786447,roughness:.42,metalness:.75,bumpMap:alpi,bumpScale:.0013},
      clear:glass(0xa6d1ca,.135),smoke:glass(0x5c706b,.36),aqua:glass(0x76bab0,.235),
      gasket:{color:0x23211f},milk:{color:0xf2f9f4,emissive:0xf9fcf8,emissiveIntensity:.45,roughness:.31},
      leather:{color:0xfff9ea,roughness:.44},seam:{color:0xc9bdac},charcoal:{color:0x231e1a},
      rug:{color:0x191817,bumpMap:stone,bumpScale:.004,roughness:1},
      velvet:{color:0x9d100e,roughness:.96,side:T.DoubleSide},oak:{color:0x815b39,roughness:.51}
    }
  
  },signal)
}

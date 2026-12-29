import * as T from 'three'
import { loadVisit, type Finish } from '../visit/model'

// Coordinates in the convent are metres, including the returns and soffits.
// Integrate narrow joints over the footprint of a pixel. Fade their normal
// perturbation sooner than their colour to keep distant elevations stable.
const joints = /* glsl */ `
  vec2 jointMask(vec2 distanceToJoint, vec2 width, vec2 pixel) {
    vec2 span = width + .65 * pixel;
    return (width / span) * (1. - smoothstep(vec2(0.), span, abs(distanceToJoint)));
  }
  vec2 jointSlope(vec2 distanceToJoint, vec2 mask) {
    return -sign(distanceToJoint) * mask * mask * (1. - mask);
  }
`

// A discontinuous offset per plank or slab breaks up the repeat. Use the
// derivatives of the continuous UVs so the offsets don't blur at the seams.
function relief(material:T.MeshStandardMaterial, kind:'cast'|'paving', surface:string,
  uniforms:Record<string,T.IUniform>) {
  material.customProgramCacheKey=()=>'tourette-'+kind
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    const parameters=kind==='cast'
      ? 'uniform sampler2D runoff, timber; uniform float formwork;\n'
      : 'uniform float moduleSize;\n'
    shader.fragmentShader=parameters+joints+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec2 du=dFdx(vMapUv), dv=dFdy(vMapUv);
        vec2 sampleUV, slope;
        ${surface}
      `)
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=roughness*textureGrad(roughnessMap,sampleUV,du,dv).g;
      `)
      .replace('#include <normal_fragment_maps>',`
        vec3 reliefNormal=textureGrad(normalMap,sampleUV,du,dv).xyz*2.-1.;
        reliefNormal.xy=reliefNormal.xy*normalScale+slope;
        normal=normalize(tbn*reliefNormal);
      `)
  }
}

const cast = /* glsl */ `
  vec2 p=vMapUv*2.4;
  vec2 pixel=fwidth(p);
  vec2 size=vec2(2.26,.172);
  vec2 board=p/size;
  board.x+=rand(vec2(floor(board.y),13.));
  float piece=rand(floor(board));
  sampleUV=vMapUv+vec2(piece,fract(piece*7.31));
  vec3 cement=textureGrad(map,sampleUV,du,dv).rgb;
  float fibre=textureGrad(timber,sampleUV,du,dv).g-.30;
  // The wash runs down the wall across the joints in the shuttering.
  float wash=texture2D(runoff,p*vec2(.169,.071)).g-.085;
  vec2 seam=(fract(board+.5)-.5)*size + (cement.gr-.30)*.009;
  vec2 mask=jointMask(seam,vec2(.005,.0035),pixel);
  slope=jointSlope(seam,mask)*2.1;
  float imprint=(piece-.5)*.135+fibre*.82-dot(mask,vec2(.36,.44));

  // Wider construction joints between pours. Ties leave a recessed core
  // with an uneven bevel around the mouth of the hole.
  vec2 panel=vec2(2.26,1.12);
  vec2 edge=(fract(p/panel+.5)-.5)*panel;
  vec2 line=jointMask(edge,vec2(.006,.009),pixel);
  slope+=jointSlope(edge,line)*1.6;
  vec2 tie=(fract(p*2./panel)-.5)*panel*.5;
  float r=length(tie);
  float width=.0025+max(pixel.x,pixel.y)*.65;
  float radius=.013+.012*(cement.g-.30);
  float socket=(1.-smoothstep(radius-width,radius+width,r))*min(1.,.017/width);
  slope-=tie/max(.001,r)*socket*socket*(1.-socket)*4.;
  float stain=clamp(wash*5.,-.22,.19);
  diffuseColor.rgb*=cement*max(.12,1.+stain+formwork*imprint-dot(line,vec2(.19,.28))-.69*socket);
`

const paving = /* glsl */ `
  vec2 p=vMapUv*1.6;
  float slab=rand(floor(p/moduleSize));
  sampleUV=vMapUv+vec2(slab,fract(slab*5.2));
  vec3 stone=textureGrad(map,sampleUV,du,dv).rgb;
  vec2 edge=(fract(p/moduleSize+.5)-.5)*moduleSize;
  vec2 mask=jointMask(edge,vec2(.004),fwidth(p));
  slope=jointSlope(edge,mask)*2.25;
  vec3 mineral=clamp(stone/vec3(.18,.15,.115),vec3(.36),vec3(1.85));
  diffuseColor.rgb*=mix(vec3(1.),mineral,.64)*(.93+.14*slab)*(1.-.56*max(mask.x,mask.y));
`

// Thin sheets transmit the already rendered scene. Keep the specular
// reflection as the view approaches grazing, without another scene pass.
function glazing(material:T.MeshStandardMaterial) {
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float grazing=1.-saturate(abs(dot(normal,normalize(vViewPosition))));
      diffuseColor.a=mix(opacity,.96,pow4(grazing)*grazing);
      outgoingLight=(opacity*totalDiffuse+totalSpecular)/diffuseColor.a;
      #include <opaque_fragment>
    `)
  }
}

// The local sets are credited alongside the source visits in
// v6/kamakura/CREDITS.txt, savoye/CREDITS.md and fallingwater/pbr/CREDITS.md.
export async function loadTourette(signal?:AbortSignal,compact=false) {
  function sample(name:string,scale:number,small=compact):[string,number,number][] {
    return ['color','normal','roughness'].map(channel=>[
      'fallingwater/pbr/'+name+'-'+channel+(small?'-s':'')+'.webp',scale,scale])
  }
  const pack='v6/kamakura/surfaces/'
  let runoff!:T.Texture, timber!:T.Texture,commons!:T.Texture,rooms!:T.Texture
  const model=await loadVisit('Couvent Sainte-Marie de La Tourette','assets/tourette/convent.bin',[
    [pack+'concrete.webp',1/2.4,1/2.4],[pack+'concrete-n.webp',1/2.4,1/2.4],
    [pack+'concrete-r.webp',1/2.4,1/2.4],['savoye/concrete_wall_006_Diffuse.jpg',1,1],
    ['savoye/white_plaster_02_nor_gl.jpg',.86,.86],
    [pack+'ballast.webp',1/.76,1/.76],[pack+'ballast-n.webp',1/.76,1/.76],
    ...sample('paving',1/1.6),...sample('walnut',.82),...sample('linen',2.2,true),
    ['tourette/commons.png',1,1],['tourette/rooms.png',1,1]
  ],maps=>{
    const [cement,pores,matte,scan,grain,ballast,chips,stone,grit,wax,wood,rings,satin,linen,weave,nap]=maps
    ;[commons,rooms]=maps.slice(-2)
    runoff=scan
    timber=wood
    for(const map of maps) {
      map.wrapS=map.wrapT=T.RepeatWrapping
      if(compact)map.anisotropy=2
    }
    for(const field of [commons,rooms]){field.colorSpace=T.NoColorSpace;field.flipY=false;field.wrapS=field.wrapT=T.ClampToEdgeWrapping}
    for(const map of [pores,matte,grain,chips,grit,wax,rings,satin,weave,nap])map.colorSpace=T.NoColorSpace
    const reliefScale=(n:number)=>new T.Vector2(n,n)
    const concrete=(color:number,strength:number):Finish=>({
      map:cement,color,normalMap:pores,normalScale:reliefScale(strength),roughness:1,roughnessMap:matte
    })
    const pavingStone=(color:number,roughness:number):Finish=>({
      map:stone,color,normalMap:grit,normalScale:reliefScale(.35),roughness,roughnessMap:wax
    })
    const joinery=(tint:number):Finish=>({
      map:wood,color:tint,normalMap:rings,normalScale:reliefScale(.93),roughness:.89,roughnessMap:satin
    })
    const paint=(color:number):Finish=>({color,normalMap:grain,normalScale:reliefScale(.33),roughness:.73})
    const luminous=(color:number):Finish=>({...paint(color),emissive:color,emissiveIntensity:1.75,side:T.DoubleSide})
    const pane=(color:number,opacity:number,roughness:number):Finish=>({
      color,opacity,transparent:true,depthWrite:false,roughness
    })
    return {
      beton:concrete(0xfffefa,.9),brut:concrete(0xd0cece,1.45),roof:concrete(0xadafa9,1.8),
      white:{...paint(0xede9df),normalScale:reliefScale(.86),roughness:.88},
      floor:pavingStone(0x99938b,.95),slate:pavingStone(0x585854,.78),
      gravel:{map:ballast,normalMap:chips,normalScale:reliefScale(.79),roughness:.98},
      oak:joinery(0xeec691),walnut:joinery(0x997458),birch:joinery(0xfff9dc),
      steel:{color:0x566162,metalness:.43,roughness:.4},
      black:{color:0x252728,metalness:.22,roughness:.38},
      inox:{color:0xd9d8d1,metalness:.94,roughness:.23},
      glass:pane(0x8db6bc,.21,.076),frost:{...pane(0xd3dbd4,.66,.54),normalMap:grain,normalScale:reliefScale(.26)},
      red:paint(0xa32b20),yellow:paint(0xe5ac24),blue:paint(0x245484),green:paint(0x39735c),orange:paint(0xd36622),
      glowRed:luminous(0xea341c),glowBlue:luminous(0x2b74e5),glowGold:luminous(0xffb835),
      altar:{...concrete(0xfff6dc,.43),roughness:.73},
      linen:{map:linen,normalMap:weave,normalScale:reliefScale(.55),roughness:1,roughnessMap:nap,
        color:new T.Color(0xfaf1d9).multiplyScalar(2.1),side:T.DoubleSide},
      lamp:{...luminous(0xffdda1),emissiveIntensity:2.4},book:{...paint(0xaf6f40),roughness:.87}
    }
  },signal)
  for(const [name,material] of model.materials) {
    if(name==='beton'||name==='brut') {
      relief(material,'cast',cast,{timber:{value:timber},runoff:{value:runoff},formwork:{value:name==='brut'?1.24:.84}})
    }else if(name==='floor'||name==='slate') {
      relief(material,'paving',paving,{moduleSize:{value:name==='floor'?.59:.366}})
    }else if(name==='glass'||name==='frost')glazing(material)
  }
  for(const name of ['floor','slate']){
    const material=model.materials.get(name)!
    const reliefShader=material.onBeforeCompile
    const strength={value:1}
    material.userData.contactStrength=strength
    material.onBeforeCompile=(shader,renderer)=>{
      reliefShader.call(material,shader,renderer)
      shader.uniforms.commons={value:commons}
      shader.uniforms.rooms={value:rooms}
      shader.uniforms.strength=strength
      shader.vertexShader='varying vec3 foot;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n foot=position;')
      shader.fragmentShader='varying vec3 foot; uniform sampler2D commons, rooms; uniform float strength;\n'+shader.fragmentShader
        .replace('#include <opaque_fragment>',`
          vec3 a=texture2D(commons,(foot.xz+vec2(0.,5.))/81.92+.5).rgb;
          vec3 b=texture2D(rooms,(foot.xz-vec2(0.,9.))/51.2+.5).rgb;
          float y=foot.y;
          float occlusion=abs(y)<.04?a.r:abs(y+4.5)<.04?a.g:abs(y+3.48)<.04?a.b:
            abs(y-3.9)<.04?b.r:abs(y-6.45)<.04?b.g:abs(y+9.)<.04?b.b:1.;
          outgoingLight*=mix(1.,occlusion,.89*strength);
          #include <opaque_fragment>
        `)
    }
  }
  return model
}

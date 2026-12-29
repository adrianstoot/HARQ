import * as T from 'three'
import {gardenPlants} from '../barcelona/gardenPlants'
import {grade} from './grade'

type Pair=[number,number]
const {smoothstep}=T.MathUtils

// Keep the walk and the model on the same grade. Further out, the meadow
// levels off in the valley before climbing to the wooded ridges beyond.
function ground(x:number,z:number){
  const y=grade(x< -62?-62-31*Math.tanh((-x-62)/31):x,z)
  const outskirts=smoothstep(Math.max(Math.abs(x),Math.abs(z)),62,113)
  const ridge=smoothstep(Math.hypot(x,z),124,227)
  return y+outskirts*(2.3*Math.sin(.056*x+.037*z)+1.9*Math.sin(.084*z-.021*x))
    +ridge*(22+11*Math.sin(.032*x+.017*z)+8*Math.cos(.039*z-.01*x))
}

// Signed distance to the wings and church, for the contact shade and grass.
function clearance(x:number,z:number){
  return Math.min(
    Math.max(Math.abs(x)-24.4,23.5-z,z-33.65),
    Math.max(14.1-Math.abs(x),Math.abs(x)-24.4,-15.6-z,z-24),
    Math.max(-22.8-x,x-18,-33.6-z,z+22.3),
    Math.max(-3.9-x,x-16.7,-44.9-z,z+33.5),
    Math.max(22.8-x,x-31,Math.abs(z+5)-1.6)
  )
}

export function landscape(invalidate:()=>void){
  const root=new T.Group()
  root.name='Éveux · Pradera y bosque de La Tourette'
  const compact=window.innerWidth<760
  let seed=1960,disposed=false
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const loader=new T.TextureLoader(),textures:T.Texture[]=[]
  function texture(path:string,raw=false){
    const map=loader.load('assets/'+path,()=>{if(!disposed)invalidate()})
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.colorSpace=raw?T.NoColorSpace:T.SRGBColorSpace
    map.anisotropy=compact?2:4
    textures.push(map)
    return map
  }

  // The east drive meets the bridge at x=31. The bends beyond the site
  // and the narrower service trail on the lower slope are interpretive.
  function path(width:number,points:Pair[]){
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
    const centers=curve.getSpacedPoints(Math.ceil(curve.getLength()/.32))
    const bounds=new T.Box3().setFromPoints(centers).expandByScalar(width/2+3)
    return {centers,bounds,r:width/2}
  }
  const paths=[
    path(4.5,[[81,-106],[53,-79],[37,-54],[34,-29],[34,-6],[34.4,24],[39,46],[60,68],[82,103]]),
    path(3.2,[[31.85,-5],[33.5,-5],[35,-5.7]]),
    path(1.55,[[43,-66],[26,-57],[-2,-55],[-23,-48],[-29,-34],[-28,-19],[-26,-12],[-22.7,-11]])
  ]
  function worn(x:number,z:number){
    let value=-3
    for(const {centers,bounds,r} of paths){
      if(x<bounds.min.x||x>bounds.max.x||z<bounds.min.z||z>bounds.max.z)continue
      let d2=(r+3)**2
      for(const p of centers)d2=Math.min(d2,(p.x-x)**2+(p.z-z)**2)
      value=Math.max(value,r-Math.sqrt(d2))
    }
    return value
  }

  // gardenPlants samples the ground as each plant is added. Supply its
  // local elevation here because both axes vary around the excavations.
  let elevation=0
  const plants=gardenPlants(root,texture,rand,()=>elevation,compact,false)
  textures.push(...plants.textures)
  const shade:number[][]=[]
  // Small groves leave the west slope, the bridge and the north chapels open.
  for(const [cx,cz] of [[-71,6],[-54,-28],[-3,-69],[23,-69],[57,-37],[54,21],[29,62],[-25,78]]){
    for(let i=0;i<5;i++){
      const a=i*2.39996,r=2+rand()*8,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r
      if(worn(x,z)>-2.8)continue
      const h=12+rand()*10
      elevation=ground(x,z)
      plants.tree(x,z,h)
      shade.push([x,z,h*h*.34])
    }
    for(let i=0;i<17;i++){
      const a=i*2.39996,r=4+rand()*9,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r
      if(worn(x,z)>-2.2)continue
      elevation=ground(x,z)
      plants.shrub(x,z,.85+rand()*1.7,.7+rand()*2.9)
    }
  }
  // Vary the woodland edge and let long views open down the southwest slope.
  for(let i=0;i<(compact?610:910);i++){
    const a=2.39996*i,dx=Math.cos(a),dz=Math.sin(a)
    const edge=84+32*Math.max(0,dz-dx)+8*Math.sin(5*a)+7*Math.cos(8*a)
    const low=i%4===0
    const r=edge+rand()**1.5*(low?23:110),x=r*dx,z=r*dz
    if(worn(x,z)>-2.9)continue
    elevation=ground(x,z)
    if(low)plants.shrub(x,z,2.4+rand()*4,3.8+rand()*5.4)
    else plants.backdrop(x,z,13+rand()*18)
  }
  plants.finish()

  // A finer grid follows the building and paths. Stretch only the outer
  // rows to cover the hills without seams or a second terrain mesh.
  const half=compact?96:125,step=compact?1:.775
  function coordinate(i:number){
    const v=i*step,t=Math.max(0,(Math.abs(v)-62)/(half*step-62))
    return v+Math.sign(v)*245*t*t*t
  }
  const field=new T.PlaneGeometry(half*2,half*2,half*2,half*2).rotateX(-Math.PI/2)
  const {position:p,uv}=field.attributes
  const tint=new Float32Array(p.count*3),track=new Float32Array(p.count)
  for(let i=0;i<p.count;i++){
    const x=coordinate(p.getX(i)),z=coordinate(p.getZ(i)),d=Math.hypot(x,z)
    p.setXYZ(i,x,ground(x,z),z)
    uv.setXY(i,x/3.5+.11*Math.sin(.31*z+.09*x),z/3.5+.12*Math.cos(.36*x-.21*z))
    track[i]=worn(x,z)+.12*(rand()-.5)
    const dry=.5+.3*Math.sin(.27*x+.41*Math.sin(.24*z))+.2*Math.cos(.7*z+.24*x)
    let k=(.89+.14*rand()+.085*Math.cos(.11*x-.14*z))*(.38+.62*smoothstep(clearance(x,z),-.8,2))
    if(d>33&&d<105)for(const [u,v,r2] of shade){
      const d2=(x-u)**2+(z-v)**2
      if(d2<r2)k*=.42+.58*smoothstep(d2,0,r2)
    }
    k*=1-.47*smoothstep(d,77,151)
    tint[3*i]=k*(.56+.31*dry)
    tint[3*i+1]=k*(1.12-.12*dry)
    tint[3*i+2]=k*(.66+.16*dry)
  }
  field.setAttribute('color',new T.BufferAttribute(tint,3))
  field.setAttribute('wear',new T.BufferAttribute(track,1))
  field.computeVertexNormals()
  const turf=new T.MeshStandardMaterial({roughness:1,vertexColors:true,
    map:texture('savoye/leafy_grass_Diffuse.jpg'),
    normalMap:compact?null:texture('savoye/leafy_grass_nor_gl.jpg',true),
    normalScale:new T.Vector2(.29,.29)})
  // Blend gravel into the same surface. No floating strips at the bends or
  // depth conflicts where the two paths meet the drive.
  const gravel=texture('v6/kamakura/surfaces/ballast.webp')
  turf.onBeforeCompile=shader=>{
    shader.uniforms.gravelMap={value:gravel}
    shader.vertexShader='attribute float wear; varying float trail;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\ntrail=wear;')
    shader.fragmentShader='uniform sampler2D gravelMap; varying float trail;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        vec3 stone=texture2D(gravelMap,vMapUv*5.4).rgb;
        float margin=trail+.45*(stone.g-.17)+.45*(diffuseColor.g-.23);
        vec3 dust=stone*vec3(1.18,.9,1.08)+vec3(.17,.115,.141);
        diffuseColor.rgb=mix(diffuseColor.rgb,dust,smoothstep(-.19,.15,margin));
      `)
  }
  const lawn=new T.Mesh(field,turf)
  lawn.receiveShadow=true
  root.add(lawn)

  // Short, uneven tufts on the open meadow, with taller grass on the verge.
  const blades=new T.BufferGeometry()
  blades.setAttribute('position',new T.Float32BufferAttribute([
    -.07,0,0,.045,0,0,.26,.88,.17, -.22,0,0,-.11,0,0,-.42,.7,-.14,
    0,0,-.15,0,0,-.04,-.11,1,-.28, 0,0,.11,0,0,.2,-.18,.61,.41
  ],3))
  blades.computeVertexNormals()
  const tufts=new T.InstancedMesh(blades,new T.MeshLambertMaterial({side:T.DoubleSide}),compact?5200:19600)
  const pose=new T.Object3D(),color=new T.Color()
  for(let i=0;i<tufts.count;){
    const x=rand()*94-48,z=rand()*96-50,edge=worn(x,z)
    if(edge>-.08||clearance(x,z)<.28)continue
    pose.position.set(x,ground(x,z)-.014,z)
    pose.rotation.y=6.28*rand()
    pose.scale.setScalar(.06+rand()*(edge>-.65?.18:.095))
    pose.updateMatrix()
    tufts.setMatrixAt(i,pose.matrix)
    tufts.setColorAt(i++,color.setHSL(.145+.099*rand(),.37,.135+.16*rand()))
  }
  tufts.receiveShadow=true
  root.add(tufts)

  return {root,dispose(){
    disposed=true
    textures.forEach(t=>t.dispose())
    root.traverse(obj=>{
      if(!(obj instanceof T.Mesh))return
      if(obj instanceof T.InstancedMesh)obj.dispose()
      obj.geometry.dispose()
      obj.material.dispose()
    })
  }}
}

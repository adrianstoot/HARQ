import * as T from 'three'
import {gardenPlants} from '../barcelona/gardenPlants'

// The HABS site plan places the house on the north bank of the Fox.
// Tree species, bend in the river and planting are an interpretation.
export function meadow(invalidate:()=>void){
  const root=new T.Group()
  root.name='Plano · Fox River'
  const loader=new T.TextureLoader()
  const textures:T.Texture[]=[]
  let seed=1951,disposed=false
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const compact=window.innerWidth<760
  function texture(path:string,raw=false){
    const map=loader.load('assets/'+path,()=>{if(!disposed)invalidate()})
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.colorSpace=raw?T.NoColorSpace:T.SRGBColorSpace
    map.anisotropy=4
    textures.push(map)
    return map
  }
  const grade=(z:number)=>-.018-1.42*T.MathUtils.smoothstep(z,31,37)+1.62*T.MathUtils.smoothstep(z,62,69)
  const trees=gardenPlants(root,texture,rand,grade,compact,false)
  textures.push(...trees.textures)
  const silhouettes:number[][]=[]
  function tree(x:number,z:number,h:number){
    silhouettes.push([x,z,h])
    trees.tree(x,z,h)
  }
  for(const [x,z,h] of [[4.7,13.4,17.1],[16.4,8.4,13],[-22.7,8,14],[-15,-10.9,17.4],[2,-10.6,14.4],[17,-7,14.8],
    [-24,-2.5,17],[13,-13.8,15.1],[-24,22,17],[21,19,15.8],[-1,27.8,15.8],[26,1,18]])tree(x,z,h)
  for(let i=0;i<32;i++){
    const a=2.39996*i,r=26+rand()*12,x=r*Math.cos(a),z=r*Math.sin(a)
    // Leave the approach from the south-west clear even with the smaller mobile canopy.
    if(z<31&&(z<11||Math.abs(x)>19)){
      const westEdge=x< -18&&z>12&&z<26
      tree(westEdge?Math.min(x,-25.5):x,z,11+rand()*11)
    }
  }
  for(let i=0;i<285;i++){
    const a=2.39996*i,d=39+rand()*34,x=d*Math.cos(a),z=d*Math.sin(a)
    if(z<32||z>66)trees.shrub(x,z,3+rand()*3,3+rand()*6.5)
  }
  for(let i=0;i<73;i++)trees.shrub(rand()*186-93,71+rand()*7,4.2+rand()*2.9,4+rand()*6.8)
  for(let i=0;i<455;i++){
    const a=i*2.39996,d=40+rand()*57,x=d*Math.cos(a),z=d*Math.sin(a)
    if(z<34||z>66)trees.backdrop(x,z,14+rand()*20)
  }
  for(let i=0;i<160;i++){
    const a=i*2.39996,d=21+rand()*21,x=d*Math.cos(a),z=d*Math.sin(a)
    if(z< -12||Math.abs(x)>25&&z<32)trees.shrub(x,z,1.3+rand()*2.4,1+rand()*3.82)
  }
  for(let i=0;i<105;i++){
    const x=rand()*125-62,z=i%3?67+rand()*2:32+rand()*1.8
    trees.shrub(x,z,1.65+rand()*1.8,.52+rand()*(z>50?2.36:.73))
  }
  trees.finish()
  const lawn=new T.PlaneGeometry(308,270,240,244).rotateX(-Math.PI/2)
  const {position:p,uv}=lawn.attributes,tint=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z)
    const a=T.MathUtils.smoothstep(d,18,40)
    const water=T.MathUtils.smoothstep(z,20,30)*(1-T.MathUtils.smoothstep(z,68,82))
    const y=grade(z+water*(1.17*Math.sin(x*.18)+.48*Math.sin(x*.44)))+
      a*(1-water)*(.29*Math.sin(z*.29+x*.18)+.13*Math.sin(x*.58)+.09*rand())
    p.setY(i,y)
    uv.setXY(i,x/4.2,z/4.2)
    const near=Math.max(Math.abs(x)-11.8,Math.abs(z)-4.37)
    const deck=Math.max(Math.abs(x+10.05)-8.4,Math.abs(z-8)-3.4)
    let k=.89+.079*Math.sin(z*.72+Math.sin(x*.81))+.12*rand()
    k*=.27+.73*T.MathUtils.smoothstep(Math.min(near,deck),-1.2,1.4)
    for(const [u,v,h] of silhouettes)k*=1-.56*Math.exp(-Math.hypot(x-u,z-v)*9/h)
    tint.push(.64*k,.97*k,.68*k)
  }
  lawn.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  lawn.computeVertexNormals()
  const grass=new T.Mesh(lawn,new T.MeshStandardMaterial({map:texture('savoye/leafy_grass_Diffuse.jpg'),
    normalMap:compact?null:texture('savoye/leafy_grass_nor_gl.jpg',true),normalScale:new T.Vector2(.36,.36),
    roughness:1,vertexColors:true}))
  grass.receiveShadow=true
  root.add(grass)
  // Low blades and scattered fallen leaves break up the grass at eye level.
  const blades=new T.BufferGeometry()
  blades.setAttribute('position',new T.Float32BufferAttribute([-.045,0,0,.045,0,0,.07,1,.21,-.19,0,0,-.08,0,0,-.33,.81,-.12,.12,0,0,.21,0,0,.39,.66,-.1],3))
  blades.computeVertexNormals()
  const batch=new T.InstancedMesh(blades,new T.MeshLambertMaterial({side:T.DoubleSide}),compact?6000:22500)
  const pose=new T.Object3D()
  for(let i=0;i<batch.count;i++){
    const x=rand()*55-30,z=rand()*40-13
    pose.position.set(x,grade(z)-.006,z)
    pose.rotation.y=6.28*rand()
    pose.scale.setScalar(.041+rand()*.092)
    pose.updateMatrix()
    batch.setMatrixAt(i,pose.matrix)
    batch.setColorAt(i,new T.Color().setHSL(.183+.086*rand(),.46,.19+.22*rand()))
  }
  batch.receiveShadow=true
  root.add(batch)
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
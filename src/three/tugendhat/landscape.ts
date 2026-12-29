import {gardenBeds} from './gardens'
import * as T from 'three'
import {berlinPlants} from '../berlin/planting'

export function landscape(invalidate:()=>void){
  const root=new T.Group(),compact=window.innerWidth<760
  root.name='Černopolní · Brno'
  let seed=1930,disposed=false
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const textures:T.Texture[]=[]
  const load=(path:string,data=false)=>{
    const map=new T.TextureLoader().load('assets/'+path,()=>{if(!disposed)invalidate()})
    map.colorSpace=data?T.NoColorSpace:T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=6
    textures.push(map);return map
  }
  const grass=load('savoye/leafy_grass_Diffuse.jpg')
  const normal=load('savoye/leafy_grass_nor_gl.jpg',true)
  const rough=load('savoye/leafy_grass_Rough.jpg',true)
  const ground=new T.PlaneGeometry(360,360,120,180).rotateX(-Math.PI/2)
  const {position,uv}=ground.attributes,colors=[]
  const grade=(z:number)=>z<=-14?3.646:z<-10?3.646-1.742*(z+14):-3.322-Math.max(0,z-14)*.164
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i)
    const w=T.MathUtils.smoothstep(z,-14,-8)*Math.min(1,Math.max(0,(Math.abs(x)-17)/12,(z-17)/17))
    const noise=Math.sin(x*.31+1.6*Math.sin(z*.27))*Math.cos(z*.547)
    position.setY(i,grade(z)+w*noise*.39)
    uv.setXY(i,x*.236+.047*Math.sin(z*.87),z*.236+.059*Math.cos(x*.851))
    const edge=T.MathUtils.smoothstep(z,8,18)
    const light=(.67+.34*edge+.09*noise+.047*Math.sin(z*.38+x*.57))*(.92+.135*rand())
    colors.push(light*.36,light*.75,light*.231)
  }
  ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals()
  const lawn=new T.Mesh(ground,new T.MeshStandardMaterial({map:grass,normalMap:normal,normalScale:new T.Vector2(.47,.47),roughnessMap:rough,vertexColors:true}))
  lawn.receiveShadow=true;root.add(lawn)
  const boxes:{m:T.Matrix4;c:number}[]=[]
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:number,a=0,rx=0)=>{
    boxes.push({m:new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,a,0)),new T.Vector3(w,h,d)),c})
  }
  box(0,3.519,-20,150,.29,8.35,0x67696b)
  for(const z of [-14.95,-25.13])box(0,3.584,z,150,.199,1.92,0xbfb8ab)
  for(const x of [-21,14.61])box(x,.18,-11.91,.263,7.03,4.4,0xe9e3da)
  box(-3.1,-.23,-10.51,35.42,6.81,.27,0xd3cabc)
  box(2.84,-3.366,8.359,24.091,.204,1.862,0xb7af9b)
  // Villas on the contours and a second band of lower city blocks.
  const house=(x:number,z:number,w:number,h:number,d:number)=>{
    const y=grade(z)-.77,side=z<0?1:-1
    box(x,y+h/2,z,w,h,d,[0xd5c0a3,0xbc9986,0xc0ad92,0xefe5d2][Math.floor(rand()*4)])
    const red=rand()<.61?0x8e5039:0x606468
    for(const k of [-1,1])box(x,y+h+.094*d,z+k*.25*d,w+.64,.32,d*.57,red,0,k*.401)
    box(x-w*.26,y+h+1.2,z,1.04,3.16,1.02,0xc2aa89)
    for(let i=0;i<Math.floor(w/2.63);i++)for(let j=0;j<Math.floor(h/3.1);j++){
      const u=x-w/2+1.78+i*2.6,v=y+2.18+3.09*j
      box(u,v,z+side*d/2,1.24,1.94,.09,0xe3ded3)
      box(u,v,z+side*(d/2+.065),1.04,1.73,.049,rand()>.42?0x3c474a:0x6a7779)
      box(u,v,z+side*(d/2+.11),.06,1.76,.04,0xc5c0b9)
    }
  }
  for(let i=-5;i<6;i++)house(i*14,-33-rand()*5,10+rand()*3,8.3+rand()*5,9)
  for(const k of [-1,1])for(let i=0;i<6;i++)house(k*(35+rand()*12),i*14-4,9+rand()*5,11+rand()*5,10)
  for(let i=0;i<48;i++)house((i%16-8)*14,84+Math.floor(i/16)*24+rand()*8,14,10+rand()*11,11)
  const plants=berlinPlants(root,load,rand,grade,compact)
  for(const k of [-1,1])for(let j=0;j<12;j++){
    const z=-9+j*5.7
    plants.tree(k*(22.7+rand()*7),z,9+rand()*9)
    plants.backdrop(k*34,z+2,12+rand()*8)
  }
  for(let i=0;i<77;i++){
    const x=(rand()-.5)*140
    plants.backdrop(x,52+rand()*19,7+rand()*11)
    if(i<14)plants.tree(x,-26-rand()*2,7+rand()*5)
  }
  plants.tree(19.72,10,14.1);plants.tree(-17.41,12.32,12.9)
  plants.tree(15.47,27.28,12.34);plants.tree(-20.2,32,14.7)
  // Garden retaining beds and trailing foliage, keeping stairs and paths clear.
  for(let i=0;i<170;i++){
    const x=i<95?rand()*14.1:(rand()>.5?1:-1)*(16.25+rand()*4.1)
    const z=i<95?9.72+rand()*2.38:rand()*19-4
    plants.shrub(x,z,.35+rand()*.83,.28+rand()*.75)

  }
  for(let i=0;i<(compact?53:96);i++){
    const x=-14.53+rand()*7.07
    plants.ivy(x,12.085,1.38+rand()*1.89,true)
  }
  for(let i=0;i<(compact?80:132);i++){
    const x=-6.93+rand()*21.29
    if(x>9.52&&x<12.96)continue
    plants.ivy(x,7.481,2.76+rand()*.41,true)
    if(i%2===0)plants.ivy(x,7.596,2.68+rand()*.43,true)
  }
  for(let i=0;i<182;i++)plants.shrub((rand()>.5?1:-1)*(18+rand()*17),rand()*54-5,1.46+rand()*2.15,1.91+rand()*2.83)
  for(let i=0;i<55;i++)plants.shrub(rand()*51-25.5,46+rand()*12,2+rand()*4,3.8+rand()*4)
  for(let i=0;i<43;i++)plants.backdrop((rand()>.5?1:-1)*(52+rand()*23),-14-rand()*12,9+rand()*12)
  gardenBeds(root,load,rand,compact,grade)
  plants.finish()
  const inside=new T.Group();root.add(inside)
  const palms=berlinPlants(inside,load,rand,()=>.32,compact)
  for(const z of [1.01,2.5,4.1,5.97,-1.2,-3.51,-5.75])for(const x of [12.96,13.93])palms.shrub(x,z,.48,.56+rand()*1.7)
  palms.finish()
  const blocks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.89}),boxes.length)
  boxes.forEach(({m,c},i)=>{blocks.setMatrixAt(i,m);blocks.setColorAt(i,new T.Color(c))})
  blocks.castShadow=blocks.receiveShadow=true;root.add(blocks)
  return {root,dispose(){
    disposed=true;textures.forEach(t=>t.dispose())
    root.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose();if(o instanceof T.InstancedMesh)o.dispose()}})
  }}
}

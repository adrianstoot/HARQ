import * as T from 'three'
import { X, Z, rise, unit } from './plan'
import { gardenPlants } from './gardenPlants'

// Interpreted from the Fundació site plan (stairs, garden limits and access)
// https://miesbcn.com/wp-content/uploads/2016/01/Plano-Entorno.pdf
// https://www.barcelonaturisme.com/files/9877-9-ArxiuENG/Fotos%20Mies%20ENG.pdf
// The remote exhibition halls provide scale and horizon, not survey geometry.
type Pair=[number,number]
const base=-rise
const back=Z(-7), high=Z(-20), stair=X(29)
const grade=(z:number)=>base+T.MathUtils.clamp((Z(0)-z)/(7*unit),0,1)*rise
  +T.MathUtils.clamp((back-z)/(back-high),0,1)*3.48

export function landscape(invalidate:()=>void) {
  const root=new T.Group()
  root.name='Montjuïc · Jardins i esplanada'
  let seed=1929,disposed=false
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  const loader=new T.TextureLoader()
  const textures:T.Texture[]=[]
  const compact=typeof window!=='undefined'&&window.innerWidth<760
  function texture(path:string,normal=false){
    const map=loader.load('assets/'+path,()=>{if(!disposed)invalidate()})
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.colorSpace=normal?T.NoColorSpace:T.SRGBColorSpace
    map.anisotropy=compact?2:4
    textures.push(map)
    return map
  }
  function add(mesh:T.Mesh,cast=false){
    mesh.castShadow=cast
    mesh.receiveShadow=true
    root.add(mesh)
  }
  const paving=texture('savoye/concrete_pavers_Diffuse.jpg')
  const pavingNormal=compact?null:texture('savoye/concrete_pavers_nor_gl.jpg',true)
  const gravel=texture('savoye/gravel_road_Diffuse.jpg')
  const grass=texture('savoye/leafy_grass_Diffuse.jpg')
  const facade=texture('savoye/concrete_wall_006_Diffuse.jpg')
  const plaza=new T.MeshStandardMaterial({map:paving,normalMap:pavingNormal,normalScale:new T.Vector2(.43,.43),
    roughness:.88,color:0xdfdbd0,vertexColors:true})
  const lawn=new T.MeshStandardMaterial({map:grass,roughness:1,color:0x9ca178,vertexColors:true})
  const gravelMat=new T.MeshStandardMaterial({map:gravel,color:0xeddaba,roughness:.92})
  const approach:Pair[]=[[-44.2,-4],[-39,-3.9],[-30.5,-4.7],[-28.3,-4.9]]
  const garden=gardenPlants(root,texture,rand,grade,compact)
  textures.push(...garden.textures)
  function ground(x1:number,z1:number,x2:number,z2:number,gardenBed:boolean,detail=1.5){
    const g=new T.PlaneGeometry(x2-x1,z2-z1,Math.ceil((x2-x1)/detail),Math.ceil((z2-z1)/detail)).rotateX(-Math.PI/2)
    const {position:p,uv}=g.attributes,tint:number[]=[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)+(x1+x2)/2,z=p.getZ(i)+(z1+z2)/2
      const step=gardenBed?3.9:3.15
      const edge=Math.max(Math.abs(x),Math.abs(z))
      // Drop the outskirts under the city skyline, beyond the walking bounds.
      const y=(gardenBed?grade(z)-.024:base)-Math.max(0,edge-87)*.025
      p.setXYZ(i,x,y,z)
      uv.setXY(i,x/step,z/step)
      const n=.89+.11*Math.sin(x*.31+Math.sin(z*.71))+.068*rand()
      const shadow=gardenBed ? .85+.15*Math.sin(x*.84+z*.55)
        : .99-.39*Math.exp(-Math.max(0,z-Z(17))*1.55)*Number(x<X(39)&&x>X(0))
      const k=n*shadow
      tint.push(k,k,k)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
    g.computeVertexNormals()
    add(new T.Mesh(g,gardenBed?lawn:plaza))
  }
  // Align the changes in grade with the raised slab, without bridging the
  // lateral approach to the stairs or running grass through the forecourt.
  ground(-46,-34,46,back,true,.8)
  ground(-46,back,46,Z(0),true,.8)
  ground(-46,Z(0),X(0),Z(15),true,.8)
  ground(X(0),Z(0),X(52),Z(11),true,1.8)
  ground(X(52),Z(0),46,Z(11),true,.8)
  ground(-46,Z(15),X(0),54,false)
  ground(X(0),Z(11),46,54,false)
  ground(-255,-255,255,-34,true,12)
  for(const [a,b] of [[-255,-46],[46,255]]){
    ground(a,-34,b,Z(0),true,5)
    ground(a,Z(0),b,54,false,8)
  }
  ground(-255,54,255,255,true,10)

  // A single curved strip follows the surveyed path; interpolate ground
  // heights at both margins to prevent steps across the slope.
  function path(points:Pair[],width:number){
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
    const v:number[]=[],tri:number[]=[],uv:number[]=[]
    const n=Math.ceil(curve.getLength()*3)
    for(let i=0;i<=n;i++){
      const p=curve.getPointAt(i/n),d=curve.getTangentAt(i/n)
      for(const side of [-.5,.5]){
        const x=p.x+width*d.z*side,z=p.z-width*d.x*side
        v.push(x,grade(z)+.014,z)
        uv.push(x/2,z/2)
      }
      const k=2*i
      if(i)tri.push(k-2,k,k-1,k,k+1,k-1)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.setIndex(tri)
    geometry.computeVertexNormals()
    add(new T.Mesh(geometry,gravelMat))
  }
  path(approach,1.62)
  path([[-43.7,-5],[-42,-17],[-34,-26],[-23,-28],[-3,-29.3],[11,-30.4],[27,-24.7],[39,-14],[40,1.7]],1.54)
  path([[40.6,-14.5],[35.3,-11],[29,-10.9],[25.4,-12],[10.5,-12.1],[7.3,-11.2]],1.34)

  // Draw all bands, stonework and exhibition buildings as two instanced
  // batches. Retain the warm stone grain for the stair treads and coping.
  const pose=new T.Object3D()
  type Block=[T.Matrix4,T.Color]
  const masonry:Block[]=[],distant:Block[]=[]
  const stone=(x:number,y:number,z:number,w:number,h:number,d:number,tint=0xd4cbb5,yaw=0,far=false)=>{
    pose.position.set(x,y,z)
    pose.rotation.set(0,yaw,0)
    pose.scale.set(w,h,d)
    pose.updateMatrix()
    const batch=far?distant:masonry
    batch.push([pose.matrix.clone(),new T.Color(tint)])
  }
  const lowWall=(a:Pair,b:Pair,h:number,w:number,color:number,rail=false)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx)
    const n=Math.ceil(length/(rail?1.8:1))
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,x=a[0]+dx*t,z=a[1]+dz*t,y=grade(z)
      stone(x,y+h/2-.155,z,length/n+.016,h+.27,w,color,yaw)
      stone(x,y+h,z,length/n-.003,.077,w+.063,0xded4bc,yaw)
      if(!rail)continue
      const c=0x323331
      for(let k=0;k<11;k++){
        const f=(j+k/11)/n
        stone(a[0]+dx*f,grade(a[1]+dz*f)+h+.55,a[1]+dz*f,.027,1.1,.027,c,yaw)
      }
      stone(x,y+h+1.12,z,length/n+.01,.055,.076,0x444543,yaw)
      const u=j/n,bx=a[0]+dx*u,bz=a[1]+dz*u
      stone(bx,grade(bz)+h+.59,bz,.12,1.19,.12,0x55544d,yaw)
    }
  }
  const perimeter:Pair[]=[[-44,-5.15],[-44,-26.4],[-34,-26.4],[-32,-29.4],[-24,-30.3],[9,-32.3],[18,-31.6],[30,-26.4],[41,-17],[45,-10],[45,3.8]]
  for(let i=1;i<perimeter.length;i++)lowWall(perimeter[i-1],perimeter[i],.58,.29,0x95816d,true)
  lowWall([-44,-2.8],[-44,8.4],.54,.29,0x95816d,true)
  lowWall([X(52),4.37],[45,4.37],.47,.31,0xb5ab91)
  lowWall([-44,8.72],[X(0),8.72],.4,.31,0xb5ab91)
  for(let i=-22;i<22;i++){
    stone(i*2+1,base+.008,12.7,1.994,.018,.11,0x79736a)
    stone(i*2+1,base+.009,12.85,1.994,.019,.16,0xd6c9b3)
  }
  // A shallow runnel wraps the plaza rather than a painted road stripe.
  for(let i=-9;i<=9;i++){
    const x=i*4
    stone(x,base+.005,19.5,3.997,.013,.105,0x4c4940)
    stone(x,base+.008,19.65,3.997,.016,.155,0xc0ad95)
  }
  const flight=(back-high)/3,tread=(flight-1.42)/8
  for(let i=0;i<3;i++){
    const z=back-i*flight,y=3.48*i/3
    for(let j=0;j<8;j++){
      const top=y+3.48*(j+1)/24
      stone(stair,top-.38,z-tread*(j+.5),3.25,.76,tread-.002)
      stone(stair,top-.012,z-tread*j-.017,3.263,.025,.059,0xe7d8c2)
    }
    stone(stair,y+1.16-.38,z-flight+.71,3.25,.76,1.42)
    for(const dir of [-1,1]){
      const x=stair+dir*1.72
      for(let j=0;j<4;j++)stone(x,y+j*.29-.13,z-(j+.5)*tread*2,.193,.9,2*tread,0xb7af9c)
      stone(x,y+1.15-.38,z-flight+.71,.193,.94,1.42,0xb7af9c)
    }
  }

  // Street furniture and a pair of flanking plane-tree beds frame the
  // pedestrian square. Keep the entire visitor path (z <= 16.35) free.
  for(const x of [-35,37]){
    stone(x,base+.24,31,4,.54,20,0xb7a58d)
    stone(x,base+.51,31,3.54,.06,19.5,0x514a38)
    for(const z of [22.9,27.7,32.5,37.3]){
      garden.tree(x,z,10+rand()*2,.53)
      for(let j=0;j<7;j++)garden.shrub(x+rand()*2.2-1.1,z+rand()*3-1.5,.7+rand()*.5,1.08+rand()*.4)
    }
  }
  for(const x of [-31,32])for(const z of [24,36]){
    // Plinth, cast iron shaft and lantern casing
    stone(x,base+.14,z,.54,.32,.54,0x645c50)
    stone(x,base+.56,z,.24,.68,.24,0x36332d)
    stone(x,base+2.67,z,.091,3.72,.091,0x36332d)
    stone(x,base+4.49,z,.35,.08,.35,0x2d302f)
    stone(x,base+4.82,z,.3,.58,.3,0xffebc3)
    stone(x,base+5.14,z,.44,.085,.44,0x303435)
    stone(x,base+5.22,z,.23,.13,.23,0x303435)
    for(const sign of [-1,1])for(const side of [-1,1])stone(x+.152*sign,base+4.82,z+.152*side,.027,.61,.027,0x323532)
    for(const s of [-1,1]){
      const zz=z+s*2.35
      stone(x,base+.43,zz,.61,.11,2.95,0xc1bba7)
      for(const end of [-1,1])stone(x,base+.21,zz+end*1.09,.54,.44,.25,0x998e7c)
    }
  }

  // The distant ochre halls are intentionally simplified. Use recessed
  // bays and true half-round window heads to keep depth at oblique angles.
  const archPos:number[]=[],archIndex:number[]=[]
  function facadeRun(x0:number,z0:number,yaw:number,n:number,spacing:number,height:number,tone:number){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const block=(x:number,y:number,z:number,w:number,h:number,d:number,tint:number)=>
      stone(x0+x*c+z*s,base+y,z0-x*s+z*c,w,h,d,tint,yaw,true)
    const length=n*spacing
    block(0,height*.5,5,length,height,10,tone)
    block(0,.67,-.23,length+.5,1.34,.52,0xa18b72)
    block(0,height-.41,-.36,length+.3,.31,.89,0xe4c89e)
    block(0,height+.11,-.22,length+.6,.26,1.37,0xf5dfb6)
    block(0,height+.58,.19,length,.68,.49,0xbaa182)
    block(0,height+.95,.19,length+.29,.15,.65,0xe7d2ab)
    for(let i=0;i<n;i++){
      const u=(i+.5-n*.5)*spacing,r=.307*spacing,top=height*.64
      block(u,top*.5,-.05,2*r,top,.26,0x363939)
      const k=archPos.length/3
      for(let j=0;j<=12;j++){
        const a=Math.PI*j/12,xx=u+Math.cos(a)*r
        archPos.push(x0+xx*c-.177*s,base+top+Math.sin(a)*r,z0-xx*s-.177*c)
        if(j>=2)archIndex.push(k,k+j,k+j-1)
      }
      block(u,top/2,-.186,.097,top,.09,0x997d65)
      block(u,top,-.186,r*2,.157,.18,0xd4b689)
      for(const d of [-1,1]){
        block(u+d*r,top/2,-.226,.23,top,.49,0xd2b284)
        block(u+d*spacing/2,height*.47,-.26,.46,height*.93,.53,0xdbbc91)
        block(u+d*spacing/2,height-.99,-.26,.68,.42,.71,0xeed6aa)
      }
    }
    for(const side of [-1,1]){
      const x=side*length*.5
      block(x,height*.57,2.5,spacing,1.14*height,8,tone)
      block(x,height*1.14,2.5,spacing+.48,.53,8.52,0xe2c8a7)
      block(x,height*1.19,2.5,spacing*.89,.84,7,0xa16a4e)
      block(x,height*.84,-1.56,spacing*.44,2.4,.15,0x514944)
    }
  }
  facadeRun(-47,60,-.18,13,5.6,10.6,0xc59069)
  facadeRun(55,64,.1,12,5.9,11.4,0xc69b72)
  facadeRun(-64,4,-Math.PI/2,11,5.1,10.8,0xb7856c)
  const fans=new T.BufferGeometry()
  fans.setAttribute('position',new T.Float32BufferAttribute(archPos,3))
  fans.setIndex(archIndex)
  add(new T.Mesh(fans,new T.MeshBasicMaterial({color:0x423e38,side:T.DoubleSide})))
  // Layer the skyline on the far side of the tree belt, including a
  // background ring for high camera orbits (up to 142 metres from target).
  for(let i=0;i<190;i++){
    const angle=i*2.39996,r=102+rand()*91
    const x=r*Math.cos(angle),z=r*Math.sin(angle)
    if(z<0&&Math.abs(x)<105)continue
    const h=7+rand()*20,w=7+rand()*16
    stone(x,h*.5-2,z,w,h,12+rand()*7,[0xc39872,0xcaac88,0xe3c7a6,0xa59376][i%4],.09,true)
    stone(x,h-2,z,w+.5,.8,17,0xe5dac3,.09,true)
    stone(x,h-1,z,w*.51,2.4,9,0x9f8464,.09,true)
  }
  for(const [blocks,near] of [[masonry,true],[distant,false]] as const){
    const mat=new T.MeshStandardMaterial({roughness:.93,map:near?facade:null})
    const parts=new T.InstancedMesh(new T.BoxGeometry(),mat,blocks.length)
    blocks.forEach(([matrix,tint],i)=>{
      parts.setMatrixAt(i,matrix)
      parts.setColorAt(i,tint)
    })
    add(parts,near)
  }
  garden.finish()
  return {root,dispose(){
    disposed=true
    for(const map of textures)map.dispose()
    root.traverse(obj=>{
      if(!(obj instanceof T.Mesh))return
      if(obj instanceof T.InstancedMesh)obj.dispose()
      obj.geometry.dispose()
      obj.material.dispose()
    })
  }}
}

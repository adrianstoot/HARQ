import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// The willow's hanging branchlets are independent of the broadleaf tree
// crowns. Flattened lanceolate leaves share a single draw and shadow pass.
export function gardenBeds(root:T.Group,load:(p:string)=>T.Texture,rand:()=>number,compact:boolean,grade:(z:number)=>number){
  const paths:T.BufferGeometry[]=[]
  const branch=(start:T.Vector3,end:T.Vector3,r:number,s:number)=>{
    const dir=end.clone().sub(start)
    const g=new T.CylinderGeometry(s,r,dir.length(),7)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
    g.translate(...start.clone().lerp(end,.5).toArray());paths.push(g)
  }
  const pos:number[]=[],col:number[]=[],idx:number[]=[]
  function lance(x:number,y:number,z:number,a:number,w:number,l:number,dy:number,c:T.Color){
    const i=pos.length/3,dx=Math.sin(a),dz=Math.cos(a)
    pos.push(x,y,z,x+dx*l*.52+dz*w,y+dy*.43,z+dz*l*.52-dx*w,
      x+dx*l,y+dy,z+dz*l,x+dx*l*.52-dz*w,y+dy*.43,z+dz*l*.52+dx*w)
    for(const k of [.52,.83,1.27,1])col.push(c.r*k,c.g*k,c.b*k)
    idx.push(i,i+1,i+2,i+2,i+3,i)
  }
  for(const [x,z,h] of [[-11.35,17.4,11.31],[19.25,24.42,10.6]]){
    const base=grade(z)-.31
    const trunk=new T.Vector3(x,base,z),fork=new T.Vector3(x+.28,base+h*.39,z+.18)
    branch(trunk,fork,.348,.159)
    for(let i=0;i<42;i++){
      const a=i*2.399,r=h*(.104+rand()*.292)
      const mid=new T.Vector3(x+Math.cos(a)*r*.58,base+h*(.6+.2*rand())-r*.28,z+r*Math.sin(a)*.58)
      const end=new T.Vector3(x+Math.cos(a)*r,base+h*(.91+.14*rand())-r*.77,z+Math.sin(a)*r)
      branch(fork,mid,.096,.053);branch(mid,end,.053,.015)
      for(let j=0;j<(compact?8:16);j++){
        const b=rand()*6.283,dx=rand()*.82*Math.cos(b),dz=rand()*.95*Math.sin(b)
        const len=Math.min(end.y-base-.49,h*(.18+.53*rand())),n=Math.ceil(len/(compact?.163:.124))
        const tint=new T.Color([0x739239,0x829e4b,0x526827,0x47692d,0x648436][j%5]).multiplyScalar(.69+.57*rand())
        for(let l=0;l<n;l++){
          const v=l/n
          const t=1-Math.exp(-11*v)
          lance(end.x+dx*t+Math.sin(v*6.2+b)*.13,end.y-v*len+.25*Math.sin(t*3.1),end.z+dz*t+Math.sin(v*4.3)*.116,
            l*2.399+b,compact?.086:.064,.065+.149*rand(),-.27-rand()*.23,tint)
        }
      }
    }
  }
  const limbs=new T.Mesh(mergeGeometries(paths),new T.MeshStandardMaterial({map:load('savoye/bark_brown_02_Diffuse.jpg'),color:0x897566}))
  paths.forEach(p=>p.dispose());limbs.castShadow=true;limbs.receiveShadow=true;root.add(limbs)
  const stone=new T.IcosahedronGeometry(1,0)
  const stones=new T.InstancedMesh(stone,new T.MeshStandardMaterial({map:load('barcelona/travertino.webp'),flatShading:true}),480)
  let n=0
  for(const j of [0,1,2]){
    let x=.21
    while(x<15.32){
      const w=.12+rand()*.31
      const z=13.87-j*.96+.14*Math.sin(x*1.6)
      const p=new T.Vector3(x,-3.35+j*.182+rand()*.082,z)
      stones.setMatrixAt(n,new T.Matrix4().compose(p,new T.Quaternion().setFromEuler(new T.Euler(rand()*.32,.24*rand(),rand()*.27)),new T.Vector3(w*1.31,.155,.21)))
      stones.setColorAt(n++,new T.Color([0x947665,0x938776,0xc0ad95,0x746556][n%4]))
      x+=w*1.42
    }
  }
  stones.count=n;stones.receiveShadow=stones.castShadow=true;root.add(stones)
  for(let i=0;i<(compact?103:210);i++){
    const x=.22+rand()*15,z=11.11+rand()*2.58
    const h=.23+rand()*.56+(14-z)*.26
    const shade=new T.Color([0x305427,0x5c7732,0x82935f][i%3])
    for(let j=0;j<21;j++)lance(x,-3.32,z,rand()*6.283,.035+rand()*.048,.24+rand()*.34,h*(.72+rand()*.35),shade)
    if(i%2===0)continue
    const bloom=new T.Color([0xe5ae21,0xeaede5,0xa38ed1,0xd78e88][Math.floor(x*1.33)%4]).multiplyScalar(1.37)
    for(let j=0;j<11;j++){
      const X=x+rand()*.39,Y=-3.27+h*(.95+.14*rand()),Z=z+.41*rand()
      for(let k=0;k<6;k++)lance(X,Y,Z,k*1.047,.015,.037+rand()*.021,.01+rand()*.031,bloom)
    }
  }
  for(let i=0;i<(compact?4000:23000);i++){
    const x=rand()*32-16,z=rand()*21+14,a=rand()*6.28
    const shade=new T.Color(i%2?0x859e38:0x5b7828)
    lance(x,grade(z)-.016,z,a,.012,.042,.053+rand()*.064,shade)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
  const leaves=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x161b06}))
  leaves.castShadow=true;leaves.receiveShadow=true;root.add(leaves)
}

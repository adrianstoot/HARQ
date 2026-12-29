import * as T from 'three'
import { X, Z } from './plan'

// Variegated groundcover and cut foliage share a small tiled leaf texture.
// Draw opposite faces and a midrib to give individual leaves some depth.
function ivyMap(rand:()=>number){
  const c=document.createElement('canvas')
  c.width=c.height=512
  const pen=c.getContext('2d')!
  pen.fillStyle='#192e1b'
  pen.fillRect(0,0,512,512)
  for(let i=0;i<4200;i++){
    const x=rand()*512,y=rand()*512,a=rand()*6.28,size=6+rand()*12
    const light=18+rand()*17,h=78+rand()*29
    for(const dx of x<20?[0,512]:x>492?[0,-512]:[0])for(const dy of y<20?[0,512]:y>492?[0,-512]:[0]){
      pen.setTransform(Math.cos(a)*size,Math.sin(a)*size,-Math.sin(a)*size,Math.cos(a)*size,x+dx,y+dy)
      for(const wing of [-1,1]){
        pen.fillStyle='hsl('+h+',34%,'+(light+4*wing)+'%)'
        pen.beginPath()
        pen.moveTo(0,-1)
        pen.quadraticCurveTo(.27*wing,-.43,.57*wing,-.34)
        pen.quadraticCurveTo(.27*wing,.12,.55*wing,.51)
        pen.quadraticCurveTo(.28*wing,.77,0,.49)
        pen.fill()
      }
      pen.strokeStyle='rgba(222,224,140,.46)'
      pen.lineWidth=.043
      pen.beginPath()
      pen.moveTo(0,.66)
      pen.lineTo(.035,-.66)
      pen.stroke()
    }
  }
  const map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  map.colorSpace=T.SRGBColorSpace
  return map
}

export function gardenPlants(root:T.Group,load:(path:string)=>T.Texture,rand:()=>number,grade:(z:number)=>number,compact:boolean,park=true){
  const bark=load('savoye/bark_brown_02_Diffuse.jpg')
  bark.repeat.set(.6,2.1)
  const forest=load('ronchamp/datos/forest.webp')
  const ivy=ivyMap(rand)
  const p=new T.Object3D()
  const stems:T.Matrix4[]=[]
  const up=new T.Vector3(0,1,0)
  function branch(a:T.Vector3,b:T.Vector3,r:number) {
    const axis=b.clone().sub(a)
    p.position.lerpVectors(a,b,.5)
    p.scale.set(r,axis.length()+.045,r)
    p.quaternion.setFromUnitVectors(up,axis.normalize())
    p.updateMatrix()
    stems.push(p.matrix.clone())
  }
  // Real branchwork in the near field. Crown patches are tightly cropped
  // from the same deciduous atlas as Ronchamp. Each has a different azimuth.
  const cards=()=>({pos:[] as number[],uv:[] as number[],color:[] as number[],ids:[] as number[]})
  const near=cards(),far=cards()
  function crown(group:ReturnType<typeof cards>,x:number,y:number,z:number,w:number,h:number,a:number,patch=false){
    const {pos,uv,color,ids}=group
    const cell=Math.floor(rand()*12),k=.75+rand()*.41
    const offset=pos.length/3,lean=(rand()-.5)*(patch?.42:.03)
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const s=(u-.5)*w
      const t=k*(.4+.6*v)
      pos.push(x+s*Math.cos(a)+Math.sin(a)*lean*v*h,y+v*h,z-s*Math.sin(a)+Math.cos(a)*lean*v*h)
      uv.push((cell%4+.012+u*.976)/4,(Math.floor(cell/4)+(patch?.23:.012)+v*(patch?.757:.976))/3)
      color.push(t*.96,t,t*.87)
    }
    ids.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
  }
  function tree(x:number,z:number,h:number,lift=0){
    const y=grade(z)+lift
    const root=new T.Vector3(x,y-.22,z)
    const fork=new T.Vector3(x+(rand()-.5)*.51,y+h*.32,z+(rand()-.5)*.51)
    branch(root,fork,h*.026)
    for(let i=0;i<5;i++){
      const a=i*2.39+rand()*.41
      branch(new T.Vector3(x,y+.34,z),new T.Vector3(x+.64*Math.cos(a),y-.13,z+.64*Math.sin(a)),h*.011)
      const elbow=fork.clone().add(new T.Vector3(h*.144*Math.cos(a),h*(.1+rand()*.11),h*.144*Math.sin(a)))
      branch(fork,elbow,h*.016)
      for(let j=0;j<2;j++){
        const angle=a+(j-.5)*1.25
        const tip=elbow.clone().add(new T.Vector3(h*.103*Math.cos(angle),h*(.078+rand()*.1),h*.103*Math.sin(angle)))
        branch(elbow,tip,h*.0084)
        const d=h*(.38+rand()*.16)
        for(let l=0;l<(compact?1:2);l++)crown(near,tip.x,tip.y-d*.34,tip.z,d*1.35,d,angle+l*Math.PI*.5,true)
      }
    }
    for(let i=0;i<3;i++)crown(near,x,y+h*.51,z,h*.75,h*.52,i*Math.PI/3,true)
  }
  function shrub(x:number,z:number,r:number,h:number){
    const y=grade(z)
    for(let l=0;l<3;l++)crown(near,x,y-h*.28,z,r*2,h*1.32,l*Math.PI/3+rand()*.44,true)
  }

  // Hedge planting is kept outside the 55 x 22 bay visitor bounds. Each
  // clipped face samples leaves in metres, with a loose outer canopy of tips.
  const beds:number[]=[],tuv:number[]=[],tint:number[]=[],tri:number[]=[]
  const shoots:T.Matrix4[]=[],shootTints:T.Color[]=[]
  function patch(x0:number,z0:number,x1:number,z1:number,height:number,stemsPerMeter:number){
    const w=x1-x0,d=z1-z0
    const nx=Math.ceil(w/.58),nz=Math.ceil(d/.58)
    const y=(x:number,z:number)=>grade(z)+height+.02*Math.sin(x*5+z*2)+.018*Math.cos(x*13-z*3)
    const start=beds.length/3
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const x=x0+w*i/nx,z=z0+d*j/nz
      const v=.65+rand()*.48
      beds.push(x,y(x,z),z)
      tuv.push(x*.75,z*.75)
      tint.push(v,v,v*.91)
      const k=start+j*(nx+1)+i
      if(i&&j)tri.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1)
    }
    for(const [xa,za,xb,zb] of [[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]]){
      const n=Math.ceil(Math.hypot(xb-xa,zb-za)/.58)
      for(let i=0;i<=n;i++){
        const x=xa+(xb-xa)*i/n,z=za+(zb-za)*i/n
        const k=beds.length/3
        beds.push(x,grade(z)-.12,z,x,y(x,z),z)
        tuv.push(i*.38,0,i*.38,height*.75)
        tint.push(.26,.26,.23,.96,.96,.91)
        if(i)tri.push(k-2,k-1,k,k,k-1,k+1)
      }
    }
    for(let i=0;i<w*d*stemsPerMeter*(compact?.36:1);i++){
      const x=x0+rand()*w,z=z0+rand()*d
      const base=y(x,z)
      for(let j=0;j<3;j++){
        p.position.set(x,base+.023+rand()*.068,z)
        p.rotation.set(-.35+rand()*.47,2.12*j+rand()*.6,.41+rand()*.63)
        p.scale.set(.071+rand()*.055,.022,.035+rand()*.035)
        p.updateMatrix()
        shoots.push(p.matrix.clone())
        shootTints.push(new T.Color().setHSL(.214+rand()*.066,.43,.089+rand()*.165))
      }
    }
  }
  patch(-43.8,6.81,-28.61,8.47,1.34,11)
  patch(28.57,2.87,43.76,4.2,1.17,10)
  if(park){
  patch(-42,-2.62,-28.54,6.66,.116,3)
  patch(28.61,-6.84,39.1,2.87,.13,4)
  patch(-41.12,-15.86,-29.22,-6.61,.14,3)
  patch(-15.27,-13.18,.83,-8.07,.116,4)
  patch(6.39,-10.05,22.26,-7.98,.125,4)
  patch(-41.3,-17.18,-29.2,-16.11,1.12,8)
  patch(-26.1,-15,.39,-13.49,1.14,8)
  patch(6.59,-15.2,21.8,-13.68,.98,8)

  for(const [x,z,h] of [
    [-37,1,11.9],[-36.3,-8.4,10.7],[-34,-15.9,12.4],[-40,-12.1,10.3],[-30.5,-21.5,12],
    [-24,-21.5,13.7],[-19.5,-17.8,9.3],[-13.2,-21.9,13.3],[-7.7,-23.7,9],[-3.1,-20.3,8.3],
    [12,-22.6,13],[15.4,-17.4,8.9],[21.5,-19.5,11.9],[26.8,-16.3,9.7],
    [31.3,-8,11.7],[33.5,-1,10.8],[36.2,10.3,10.6],[38.8,-8,8.9]
  ])tree(x,z,h)
  for(let i=0;i<120;i++){
    const x=rand()*82-41,z=-17.4-rand()*8.15
    if(Math.abs(x-X(29))>4.7)shrub(x,z,1.2+rand()*1.7,1.2+rand()*2.2)
  }
  for(const dir of [-1,1]){
    for(let i=0;i<40;i++)shrub(dir*(36.2+rand()*4.43),-8.2-rand()*13,1+rand()*1.46,1.6+rand()*3.24)
    for(let i=0;i<7;i++)shrub(X(29)+dir*(2.42+rand()*.34),Z(-8)-i*1.88,.8+rand()*.51,.69+rand()*.9)
  }
  for(let i=0;i<300;i++){
    const a=2.39996*i,d=43+rand()*34
    const x=Math.cos(a)*d,z=Math.sin(a)*d
    if(z>0&&Math.abs(x)<44)continue
    if(x<-44&&z>-21)continue
    const h=10+rand()*12
    crown(far,x,grade(z)-h*.067,z,h*(.78+rand()*.38),h,Math.atan2(-x,-z))
  }
  for(let i=0;i<128;i++){
    const a=i*2.39996,d=79+rand()*53,x=Math.cos(a)*d,z=Math.sin(a)*d,h=12+rand()*22
    crown(far,x,grade(z)-h*.06,z,h*1.09,h,Math.atan2(-x,-z))
  }
  for(let i=-5;i<=5;i++){
    const x=i*7.4,z=48+rand()*2,h=9+rand()*6
    crown(far,x,grade(z)-h*.09,z,h*.94,h,Math.PI)
    for(let j=0;j<3;j++)shrub(x+(j-1)*2.1,z+.8,1.5,1.47+rand()*.88)
  }

  }
  function finish(){
    function mesh(g:T.BufferGeometry,mat:T.Material,cast:boolean){
      const obj=new T.Mesh(g,mat)
      obj.receiveShadow=true
      obj.castShadow=cast
      root.add(obj)
    }
    if(park){
    const bed=new T.BufferGeometry()
    bed.setAttribute('position',new T.Float32BufferAttribute(beds,3))
    bed.setAttribute('uv',new T.Float32BufferAttribute(tuv,2))
    bed.setAttribute('color',new T.Float32BufferAttribute(tint,3))
    bed.setIndex(tri)
    bed.computeVertexNormals()
    mesh(bed,new T.MeshLambertMaterial({map:ivy,vertexColors:true,side:T.DoubleSide}),true)
    const leaf=new T.BufferGeometry()
    leaf.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,0,.6,-1,.87,.36,0,0,.6,1],3))
    leaf.setIndex([0,2,1,0,3,2])
    leaf.computeVertexNormals()
    const tips=new T.InstancedMesh(leaf,new T.MeshLambertMaterial({side:T.DoubleSide}),shoots.length)
    shoots.forEach((m,i)=>{tips.setMatrixAt(i,m);tips.setColorAt(i,shootTints[i])})
    tips.receiveShadow=true
    root.add(tips)
    }
    const trunks=new T.InstancedMesh(new T.CylinderGeometry(.63,1,1,7,1,true),
      new T.MeshStandardMaterial({map:bark,color:0xbba79a,roughness:.99}),stems.length)
    stems.forEach((m,i)=>trunks.setMatrixAt(i,m))
    trunks.receiveShadow=trunks.castShadow=true
    root.add(trunks)
    for(const data of [near,far]){
      const group=new T.BufferGeometry()
      group.setAttribute('position',new T.Float32BufferAttribute(data.pos,3))
      group.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2))
      group.setAttribute('color',new T.Float32BufferAttribute(data.color,3))
      group.setIndex(data.ids)
      mesh(group,new T.MeshBasicMaterial({map:forest,vertexColors:true,alphaTest:.39,side:T.DoubleSide,toneMapped:false}),data===near)
    }
  }
  return {tree,shrub,finish,textures:[ivy],backdrop(x:number,z:number,h:number){crown(far,x,grade(z)-h*.075,z,h*(.78+rand()*.32),h,Math.atan2(-x,-z))}}
}

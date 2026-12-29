import * as T from 'three'
import { bank, ground } from './creek'

// Twigs and pinnae share one radial branching pattern. Drawing a single
// cutout for each species keeps the shaded canopy's geometry small.
function spray(rand:()=>number, fern:boolean) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const ctx=canvas.getContext('2d')!
  ctx.lineCap='round'
  function stem(x:number,y:number,u:number,v:number,w:number,color:string) {
    ctx.strokeStyle=color
    ctx.lineWidth=w
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(u,v)
    ctx.stroke()
  }
  const count=fern?20:17
  stem(256,512,256,15,fern?3:6,fern?'#7b963e':'#634832')
  for(let i=0;i<count;i++)for(const side of [-1,1]){
    const t=(i+rand()*.45)/count,y=489-t*446
    const width=fern?207*Math.pow(Math.sin(.42+2.72*t),.6):183*(1-t*t)
    const u=256+side*(width*(.72+rand()*.38))
    const v=y-(fern?43:125)*(.57+rand()*.45)*(1-t*.58)
    stem(256,y,u,v,fern?3:4,fern?'#728c3d':'#545c2c')
    for(let k=0;k<16;k++){
      const a=k/16,x=256+(u-256)*a,b=y+(v-y)*a
      const size=(fern?14:44)*(.79+rand()*.39)*(1-.55*a)
      const l=(fern?35:21)+rand()*(fern?17:15)+8*t
      for(const wing of [-1,1]){
        const c='hsl('+(fern?79:91)+', '+(fern?49:24)+'%, '+(l+wing*6)+'%)'
        const dx=side*size*(.84+rand()*.7),dy=size*(wing-.38)
        stem(x,b,x+dx,b+dy,fern?6:3,c)
        if(!fern)for(let j=1;j<=6;j++){
          const f=j/6
          stem(x+dx*f,b+dy*f,x+dx*f+side*(rand()-.18)*21,b+dy*f+wing*rand()*29-9,2.4,c)
        }
      }
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

// Planting is an interpretation of the hemlock ravine rather than surveyed
// positions. Place the root collars on the terrain, leaving Bear Run, the
// approach from the bridge and the sight line from the overlook clear.
export function forest(invalidate:()=>void) {
  const root=new T.Group()
  root.name='Bear Run · woodland'
  let seed=1935, disposed=false
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const loader=new T.TextureLoader()
  function load(path:string) {
    const tex=loader.load('assets/'+path,()=>{if(!disposed)invalidate()})
    tex.colorSpace=T.SRGBColorSpace
    return tex
  }
  const atlas=load('ronchamp/datos/forest.webp')
  const bark=load('savoye/bark_brown_02_Diffuse.jpg')
  bark.wrapS=bark.wrapT=T.RepeatWrapping
  bark.repeat.set(.8,2.1)
  const needles=spray(rand,false), fern=spray(rand,true)
  function open(x:number,z:number,tree:boolean) {
    const [lowerZ,upperZ]=bank(x)
    if(z>lowerZ-2&&z<upperZ+2)return false
    if(x>=-18.7&&x<=16&&z>=-11.8&&z<=9)return false
    if(x>4&&x<26&&z>-6&&z<.5||x>16&&x<26&&z>=0&&z<18)return false
    if(z>=9&&x>-29&&x<8&&z<26)return false
    if(tree&&z>13&&x>6&&x<16&&z<20)return false
    return true
  }
  // Distant deciduous trees use the local 4 x 3 photographic atlas. The
  // warm tint is deliberately sporadic for the first turning leaves.
  const pos:number[]=[],uv:number[]=[],col:number[]=[],index:number[]=[]
  function hardwood(x:number,z:number,h:number,near:boolean) {
    const base=ground(x,z),orientation=Math.atan2(-x,-z)
    const warmth=rand()>.84
    const understory=h<4.2
    const tint=(understory?.86:.64)+.43*rand(),width=h*((understory?1.18:.68)+rand()*.27)
    for(let plane=0;plane<(near?2:1);plane++){
      const cell=Math.floor(rand()*12)
      const a=orientation+plane*Math.PI/2,offset=pos.length/3
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        const s=(u-.5)*width,k=tint*(.42+.58*v)
        pos.push(x+s*Math.cos(a),base+(v-(understory?.34:.09))*h,z-s*Math.sin(a))
        uv.push((cell%4+.009+.982*u)/4,(Math.floor(cell/4)+.009+.982*v)/3)
        col.push(k*(warmth?1.69:.9),k*(warmth?.81:1),k*(warmth?.49:.84))
      }
      index.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
    }
  }
  for(let i=0;i<226;i++){
    const a=2.39996*i,d=33+rand()*25,x=d*Math.cos(a),z=d*Math.sin(a)
    if(open(x,z,true))hardwood(x,z,13+rand()*15,false)
  }
  for(let i=0;i<98;i++){
    const a=2.39996*i,d=20+rand()*15,x=d*Math.cos(a),z=d*Math.sin(a)
    if(open(x,z,true))hardwood(x,z,7+rand()*14,true)
  }
  const up=new T.Vector3(0,1,0)
  const pose=new T.Object3D()
  function batch(g:T.BufferGeometry,mat:T.Material,capacity:number,cast:boolean){
    const mesh=new T.InstancedMesh(g,mat,capacity)
    mesh.count=0
    mesh.receiveShadow=true
    mesh.castShadow=cast
    root.add(mesh)
    return (tint:T.Color)=>{
      if(mesh.count>=capacity)return
      pose.updateMatrix()
      mesh.setMatrixAt(mesh.count,pose.matrix)
      mesh.setColorAt(mesh.count++,tint)
    }
  }
  // Shape each spray into a hanging bough. A second inclined surface
  // through the branch fills in its profile as the camera moves around.
  function frond(low:boolean) {
    const g=new T.PlaneGeometry(1,1,2,low?5:3)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i)+.5
      const fall=low?.63*v-.6*v*v:-.185*v*v
      p.setXYZ(i,u,fall-Math.abs(u)*.18,v)
    }
    g.computeVertexNormals()
    return g
  }
  const leaves=(tex:T.Texture)=>new T.MeshLambertMaterial({
    map:tex,emissiveMap:tex,emissive:0x465432,side:T.DoubleSide,alphaTest:.33
  })
  // Up to 32 hemlocks, each with 10 stem/root segments and 61 boughs.
  const trunk=batch(new T.CylinderGeometry(.63,1,1,7,1,true),
    new T.MeshStandardMaterial({map:bark,roughness:.92}),32*71+184*9,true)
  const tuft=batch(frond(false),leaves(needles),32*122,true)
  const herb=batch(frond(true),leaves(fern),900*9,false)
  const woodColor=new T.Color(.86,.82,.77)
  function limb(a:T.Vector3,b:T.Vector3,r:number) {
    const axis=b.clone().sub(a)
    pose.position.lerpVectors(a,b,.5)
    pose.scale.set(r,axis.length(),r)
    pose.quaternion.setFromUnitVectors(up,axis.normalize())
    trunk(woodColor)
  }
  function hemlock(x:number,z:number,h:number) {
    const base=new T.Vector3(x,ground(x,z)-.35,z)
    const top=base.clone().add(new T.Vector3((rand()-.5)*1.4,h,(rand()-.5)*1.4))
    const radius=.011*h+.055
    for(let j=0;j<5;j++){
      limb(base.clone().lerp(top,j*.2),base.clone().lerp(top,(j+1)*.2),radius*(1-j*.19))
      const a=j*1.257+rand()*.45
      limb(base.clone().lerp(top,.065),base.clone().add(new T.Vector3(Math.cos(a)*radius*3,0,Math.sin(a)*radius*3)),radius*.55)
    }
    const skirt=.16+rand()*.25, width=(.157+.093*rand())*h,phase=rand()*6.28
    const n=Math.floor(24+h*1.34)
    for(let j=0;j<n;j++){
      const f=j/n, t=skirt+f*(1-skirt),a=phase+j*2.39996+rand()*.55
      const len=(.62+.53*rand())*width*Math.pow(1-f,.46)
      const b=base.clone().lerp(top,t),slope=-.23+.46*f+rand()*.51
      const dir=new T.Vector3(Math.sin(a),slope,Math.cos(a)).normalize()
      limb(b,b.clone().addScaledVector(dir,len*.69),len*.016)
      const k=.48+rand()*.38+f*.23
      const hue=new T.Color(k*.94,k,k*.87)
      // Broken clumps disperse the outlines of the whorls. Use the crown
      // portion of the atlas only, with the bare trunk hidden in the branch.
      {
        const cell=(j*7+Math.floor(x+68))%12
        const centre=b.clone().addScaledVector(dir,len*.69),offset=pos.length/3
        const angle=a+.36*Math.sin(j),r=len*(1.15+.22*Math.cos(3*j))
        for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
          const s=(u-.5)*r
          pos.push(centre.x+s*Math.cos(angle),centre.y+(v-.41)*r*.77,centre.z-s*Math.sin(angle))
          uv.push((cell%4+.009+.982*u)/4,(Math.floor(cell/4)+.195+.79*v)/3)
          const light=k*(.78+v*.51)
          col.push(light*.77,light,light*.93)
        }
        index.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
      }
      pose.position.copy(b)
      pose.scale.set(len*.35,len,len*.78)
      pose.rotation.set(-slope,a,(rand()-.5)*.49,'YXZ')
      tuft(hue)
      pose.scale.x*=.48
      pose.rotation.z+=.98
      tuft(hue)
    }
  }
  // Fixed foreground silhouettes frame both ends of the first terrace.
  for(const [x,z,h] of [[-21,-1,22],[-19.8,-8,15],[-25,-6,25],[-15,-14,19],[-9,-13,23],
    [6,-13,19],[15,-14,25],[24,-9,16],[29,-6,21],[14,12,19],[27,13,16],[-26,27,17]]){
    if(open(x,z,true))hemlock(x,z,h)
  }
  for(let i=0;i<20;i++)hemlock(-30+i*3.1,-16-rand()*12,13+rand()*15)
  // The riverbank is exposed bedrock in the middle. Low plants can cling
  // to the ledge above the pool, away from the sight line to the cascade.
  for(let i=0;i<620;i++){
    const shore=i<315, rear=i<137
    const x=rear?-19+rand()*9.2:shore?-15+rand()*29:rand()*61-31
    const z=rear?bank(x)[0]-1.35-rand()*6.2:shore?bank(x)[1]+1.14+rand()*5.13:rand()*42-20
    if(!shore&&!open(x,z,false))continue
    const y=ground(x,z),r=(.32+rand()*.71)*(shore?1.32:1)
    if(shore && !rear && (21-z)/(x+24)>.53)continue
    if(rand()<(shore?.62:.24))hardwood(x,z,r*(rear?2.45:shore?1.75:3.8),true)
    for(let j=0;j<9;j++){
      const l=r*(.53+.47*rand()),k=.51+rand()*.61
      pose.position.set(x,y-.035,z)
      pose.rotation.set(-rand()*.93,2.4*j+rand()*.51,(rand()-.5)*.48,'YXZ')
      pose.scale.set(l*.27,l,l)
      herb(new T.Color(k*.52,k*.65,k*.49))
    }
  }
  // The river turns below the falls. Plant the uphill side of the bend
  // in groups, leaving the central sight line from the overlook open.
  for(const [x,z,h] of [[-10.9,17.4,14],[-8,16.9,18],[-4.8,14.4,17],
    [1.7,13.2,22],[6,14.9,17],[10,15.2,23]]){
    hemlock(x,z,h)
  }
  for(let i=0;i<240;i++){
    const x=-19+rand()*36
    const z=bank(x)[1]+1.65+rand()*8.5
    const y=ground(x,z)
    if((20.5-z)/(x+27)>.4&&y> -1.6)continue
    const r=.42+rand()**2*1.54
    if(i%3!==0)hardwood(x,z,r*1.76,true)
    for(let j=0;j<8;j++){
      const size=r*(.33+.36*rand()),k=.27+rand()*.41
      pose.position.set(x,y-.04,z)
      pose.rotation.set(-rand()*.81,2.4*j+rand()*.4,(rand()-.5)*.49,'YXZ')
      pose.scale.set(size*.32,size,size)
      herb(new T.Color(k*.8,k,k*.75))
    }
  }
  // Broad evergreen leaves in radial whorls on the stream banks. The leaf
  // bends along its midrib, so the two faces catch the light independently.
  const blade=new T.PlaneGeometry(1,1,2,5)
  const bp=blade.attributes.position
  for(let i=0;i<bp.count;i++){
    const u=bp.getX(i),v=bp.getY(i)+.5
    bp.setXYZ(i,u*Math.pow(Math.sin(Math.PI*v),.63),.19*Math.sin(Math.PI*v)+.077*Math.abs(u)-.06*v,v)
  }
  blade.computeVertexNormals()
  const shoot=batch(blade,new T.MeshStandardMaterial({roughness:.48,side:T.DoubleSide}),14500,false)
  for(let i=0;i<184;i++){
    const rear=i%2===0, x=-21+rand()*35
    const z=rear?bank(x)[0]-1.9-rand()*3.4:bank(x)[1]+1.5+rand()*2.9
    if(rear&&x>-10.4||!rear&&z<9.5)continue
    const y=ground(x,z)
    if(y< -5.84)continue
    const height=.36+rand()*.83
    const base=new T.Vector3(x,y-.07,z)
    for(let j=0;j<9;j++){
      const a=j*2.39+rand()*.8,r=height*(.18+.45*rand())
      const tip=new T.Vector3(x+Math.sin(a)*r,y+height*(.66+rand()*.46)-.42*r,z+Math.cos(a)*r)
      limb(base,tip,.01*height)
      for(let k=0;k<8;k++){
        const hue=.54+.62*rand()
        pose.position.copy(tip)
        pose.rotation.set(-.86+rand()*1.34,k*.786+a,.46*rand()-.23,'YXZ')
        const len=(.15+.17*rand())*Math.sqrt(height)
        pose.scale.set(len*.28,len*.78,len)
        shoot(new T.Color(.047*hue,.097*hue,.028*hue))
      }
    }
  }
  // Close the distant river bend with a second tier of hardwood canopy.
  for(let i=0;i<61;i++){
    const side=i%2===0?-1:1
    const x=side*(39+rand()*22), z=bank(x)[i%3===0?0:1]+rand()*16-8
    hardwood(x,z,17+rand()*14,false)
  }
  const belt=new T.BufferGeometry()
  belt.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  belt.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  belt.setAttribute('color',new T.Float32BufferAttribute(col,3))
  belt.setIndex(index)
  root.add(new T.Mesh(belt,new T.MeshBasicMaterial({
    map:atlas,alphaTest:.4,side:T.DoubleSide,vertexColors:true,toneMapped:false
  })))
  // A shared wind field follows the ravine. Anchor the trunks and fern
  // collars, letting the tips bend with gusts instead of moving the scene.
  const wind={value:0}
  const treeLine=root.children[root.children.length-1] as T.Mesh
  const flex:number[]=[]
  for(let i=0;i<pos.length/3;i+=4){
    const h=pos[(i+2)*3+1]-pos[i*3+1]
    const amplitude=Math.min(.14,h*.018)
    flex.push(0,0,amplitude,amplitude)
  }
  belt.setAttribute('flex',new T.Float32BufferAttribute(flex,1))
  const foliage=(material:T.Material,field:boolean)=>{
    material.customProgramCacheKey=()=>field?'fw-canopy':'fw-fern'
    material.onBeforeCompile=shader=>{
      shader.uniforms.windTime=wind
      shader.vertexShader='uniform float windTime; '+(field?'attribute float flex;':'')+'\n'+shader.vertexShader
        .replace('#include <begin_vertex>',[
          '#include <begin_vertex>',
          field?'vec3 site=position;float amount=flex;':'vec3 site=instanceMatrix[3].xyz;float amount=uv.y*uv.y*.052;',
          'float gust=sin(.27*site.x+.31*site.z+windTime*.91);',
          'float flutter=.43*sin(1.13*site.z+windTime*2.35+.82*site.x);',
          'transformed.xz+=amount*vec2(gust+flutter,.32*gust-.6*flutter);'
        ].join('\n'))
    }
  }
  foliage(treeLine.material as T.Material,true)
  for(const node of root.children){
    if(node instanceof T.InstancedMesh&&(node.material instanceof T.MeshLambertMaterial||node.geometry===blade))foliage(node.material,false)
  }
  return {root,tick(seconds:number){wind.value=seconds},dispose(){
    disposed=true
    for(const tex of [atlas,bark,needles,fern])tex.dispose()
    root.traverse(obj=>{
      if(!(obj instanceof T.Mesh))return
      if(obj instanceof T.InstancedMesh)obj.dispose()
      obj.geometry.dispose()
      obj.material.dispose()
    })
  }}
}

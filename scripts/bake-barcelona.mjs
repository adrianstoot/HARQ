import {bakeContact} from './fallingwater-contact.mjs'
// Run with Node 24 from the repository root. Coordinates in metres, Y up.
// Mesh batches share a single draw call per layer/finish. Bake the room's
// diffuse occlusion here so it stays stable on mobile, even under the canopy.
import * as T from 'three'
import {writeVisit} from './write-visit.mjs'
import {X,Z,unit as U,rise,height as H,stairs,panels,platform,inside,pools,colX,colZ,furniture} from '../src/three/barcelona/plan.ts'
import {furniture3D} from './barcelona-furniture.mjs'
import {bronze} from './barcelona-bronze.mjs'

const batches = new Map()
let seed = 1986
const rand = () => ((seed = Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
const saturate = v => Math.min(1,Math.max(0,v))
const glass = ['clear','aqua','smoke','milk']
const walls = panels.filter(([m])=>!glass.includes(m)).map(([,a,b,c,d,t])=>[X(a)-t/2,Z(b)-t/2,X(c)+t/2,Z(d)+t/2])
const objects = furniture.map(([a,b,c,d])=>[X(a),Z(b),X(c),Z(d)])
const distance = (x,z,[a,b,c,d])=>Math.hypot(Math.max(0,a-x,x-c),Math.max(0,b-z,z-d))
function shade(x,y,z,ny){
  const main=Math.min(x-X(24),X(47)-x,z-Z(0),Z(13)-z)
  const annex=Math.min(x-X(.3),X(9.7)-x,z-Z(-5.7),Z(3.7)-z)
  const inner=saturate((Math.max(main,annex)+1.2)/4.3)
  let light=1-inner*.23
  if(ny===1&&y>H) return 1
  if(Math.abs(ny)<.7){
    const base=Math.min(Math.abs(y),Math.abs(y-H))
    light*=.99-.29*Math.exp(-base*5.5)
  }else if(y>=-.4 && y<H+.01){
    let gap=8
    for(const wall of walls)gap=Math.min(gap,distance(x,z,wall))
    light*=1-.41*Math.exp(-gap*4.8)-.12*Math.exp(-gap*.83)
    if(y<.1){
      for(const obj of objects)light*=1-.30*Math.exp(-distance(x,z,obj)*5)
      for(const i of colX) for(const j of colZ) light*=1-.42*Math.exp(-Math.hypot(x-X(i),z-Z(j))*6)
    }
  }
  return light
}
function emit(layer,mat,g,project=false,factor=1,du=0,dv=0){
  const key=layer+'-'+mat
  if(!batches.has(key))batches.set(key,{layer,mat,vertices:[],indices:[]})
  const {vertices:v,indices:idx}=batches.get(key), offset=v.length/9
  const {position:p,normal:n,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)
    let u=uv?.getX(i)??0, w=uv?.getY(i)??0
    if(project){
      const onyx=mat==='onyx'
      u=onyx?(x-X(37.14))/(2.57*U):(Math.abs(nx)>.5?z:x)+du
      w=onyx?y/(H/2):(Math.abs(ny)>.5?z:y)+dv
    }
    const ao=project?shade(x,y,z,ny):1
    v.push(x,y,z,nx,ny,nz,u,w,saturate(ao*factor))
  }
  if(g.index) for(const id of g.index.array)idx.push(offset+id)
  else for(let i=0;i<p.count;i++)idx.push(offset+i)
  g.dispose()
}
function block(layer,mat,x,y,z,w,h,d,step=100,factor=1,shift=false){
  if(Math.min(w,h,d)<=0)throw new Error('Empty '+mat)
  const seg=l=>Math.ceil(l/step)
  const geo=new T.BoxGeometry(w,h,d,seg(w),seg(h),seg(d)).translate(x,y,z)
  emit(layer,mat,geo,true,factor,shift?rand()*10:0,shift?rand()*10:0)
}
const site=(...args)=>block('site',...args)
const detail=(...args)=>block('ornament',...args)
const env=(...args)=>block('envelope',...args)
const roof=(...args)=>block('roof',...args)

// Slab courses, recessed joints, open basins and separate stair noses.
const stairRect=[stairs.left,stairs.top,stairs.right,stairs.bottom]
for(const [a,b,c,d] of platform)for(let i=a;i<c;i++)for(let j=b;j<d;j++){
  const x=X(i+.5),z=Z(j+.5)
  if([stairRect,...pools].some(r=>inside(i+.5,j+.5,r)))continue
  const step=i>23&&j>=0?.31:.55
  site('travertine',x,-.043,z,U-.006,.086,U-.006,step,.89+rand()*.11,true)
  site('joint',x,-.704,z,U,1.236,U)
  // Vertical ashlar return on exposed plinth edges.
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const outside=i+.5+di, other=j+.5+dj
    if(platform.some(r=>inside(outside,other,r))&&![stairRect,...pools].some(r=>inside(outside,other,r)))continue
    for(let k=0;k<2;k++)site('travertine',x+di*U/2,-.391-k*.61,z+dj*U/2,di?.018:U-.005,.605,dj?.018:U-.005,.52,.9,true)
  }
}
for(const [a,b,c,d] of pools){
  site(a===1?'pebbles':'basalt',X((a+c)/2),-.305,Z((b+d)/2),(c-a)*U,.14,(d-b)*U,.46)
}
for(let i=0;i<stairs.count;i++){
  const depth=3*U/stairs.count, level=rise*(1-(i+1)/stairs.count)
  site('travertine',X(36)+(i+.5)*depth,-rise+level/2-.022,Z(14.5),depth,level+.044,3*U-.016,.44,.84,true)
  site('travertine',X(36)+(i+.5)*depth+.009,-rise+level-.012,Z(14.5),depth+.018,.025,3*U-.018,.44,1,true)
}
// The projecting rim, white soffit, weathering kerb and recessed roof lights.
function canopy(a,b,c,d){
  const x=X((a+c)/2),z=Z((b+d)/2),w=(c-a)*U,h=(d-b)*U
  roof('plaster',x,H+.115,z,w,.23,h,.42)
  roof('zinc',x,H+.244,z,w+.014,.028,h+.014)
  roof('membrane',x,H+.263,z,w-.19,.016,h-.19)
}
canopy(.3,-5.7,9.7,3.7)
canopy(24,0,31,13)
canopy(32,0,47,13)
canopy(31,0,32,3.33)
canopy(31,9.65,32,13)
roof('milk',X(31.5),H+.285,Z(6.49),U+.04,.035,6.32*U)
for(let i=0;i<=7;i++)roof('zinc',X(31.5),H+.31,Z(3.33+6.32*i/7),U+.085,.042,.054)
// Eight built-up cruciform columns. Turned edges catch the light separately.
for(const i of colX)for(const j of colZ){
  const x=X(i),z=Z(j)
  for(const s of [-1,1]){
    block('structure','chrome',x+.054*s,H/2,z,.06,H,.048)
    block('structure','chrome',x,H/2,z+.054*s,.048,H,.06)
    block('structure','chrome',x+.087*s,H/2,z,.006,H,.054)
    block('structure','chrome',x,H/2,z+.087*s,.054,H,.006)
  }
  block('structure','chrome',x,H/2,z,.048,H,.048)
  for(const y of [.009,H-.009])for(const w of [.196,.062])
    block('structure','chrome',x,y,z,w,.018,.258-w)
}

for(const [mat,a,b,c,d,thick] of panels){
  const along=b===d,L=U*(c-a+d-b)
  const piece=(finish,u,y,width,h,t,step=100,factor=1,shift=false)=>
    env(finish,X(a)+(along?u:0),y,Z(b)+(along?0:u),along?width:t,h,along?t:width,step,factor,shift)
  if(glass.includes(mat)){
    const count=Math.max(1,Math.round(L/(mat==='milk'?1.7:1.48)))
    for(let i=0;i<=count;i++){
      const u=L*i/count
      piece('chrome',u,H/2,.046,H,.106)
      if(i<count){
        piece(mat,u+L/(2*count),H/2,L/count-.046,H-.102,thick)
        for(const y of [.033,H-.033])piece('chrome',u+L/(2*count),y,L/count-.046,.064,.083)
        for(const y of [.069,H-.069])piece('gasket',u+L/(2*count),y,L/count-.046,.008,.047)
      }
    }
  }else{
    const rows=mat==='onyx'?2:3
    const count=mat==='onyx'?4:Math.round(L/1.49)
    piece('joint',L/2,H/2,L-.02,H-.02,thick-.014)
    for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
      piece(mat,(i+.5)*L/count,(j+.5)*H/rows,L/count-.004,H/rows-.004,thick,.24,
        mat==='onyx'?1:.945+rand()*.055,mat==='travertine')
    }
  }
}
// Long cantilevered bench on piers, annex counter and book shelves
for(let i=0;i<8;i++){
  const x=X(6.7+1.98*i)
  detail('travertine',x,.175,Z(2.75),.19,.35,.61,.22)
  if(i<7)detail('travertine',X(7.64+2*i),.411,Z(2.75),2*U-.005,.122,.68,.22,.96,true)
}
detail('oak',X(4.44),.47,Z(-1.16),3.7,.94,.61)
detail('plaster',X(4.44),.975,Z(-1.16),3.79,.07,.68)
for(let i=0;i<4;i++){
  detail('oak',X(2.93),.56+i*.46,Z(-2.78),3.77,.048,.29)
  let x=X(1.33)
  for(let j=0;j<42;j++){
    const w=rand()*.04+.03,h=.21+rand()*.15
    detail(['plaster','charcoal','oak','velvet'][j%4],x,.586+i*.46+h/2,Z(-2.77),w,h,.216)
    x+=w+.009+(j%8===0?.077:0)
  }
}
// Black wool rug and the continuous, gathered crimson curtain
detail('rug',X(39),.006,Z(7.52),6.86,.012,3.54,.18)
const fold=new T.PlaneGeometry(3.84,H-.055,384,16)
const att=fold.attributes.position
for(let i=0;i<att.count;i++){
  const x=att.getX(i),y=att.getY(i),f=39*x+.28*Math.sin(7*x+y)+.12*y
  att.setXYZ(i,x+.012*Math.sin(2*f),y,.065*Math.sin(f)+.031*Math.sin(13*x))
}
fold.computeVertexNormals()
emit('ornament','velvet',fold.translate(X(39.4),H*.5,Z(11.79)))
detail('chrome',X(39.4),H-.024,Z(11.79),3.93,.048,.058)
furniture3D((mat,g)=>emit('ornament',mat,g))
const sx=X(49),sz=Z(2.25)
detail('basalt',sx,-.092,sz,.82,.39,.82)
detail('bronze',sx,.134,sz,.56,.062,.56)
bronze(g=>emit('ornament','bronze',g.rotateY(-.94).translate(sx,.165,sz)))

// Position, normal, UV, scalar AO. Float geometry preserves the fine joinery.
// Length-prefixed aligned directory, then one interleaved buffer and index per batch.
writeVisit('public/assets/barcelona/pavilion.bin',batches)
bakeContact(batches,'public/assets/barcelona/contact.png',[0],13,.6)

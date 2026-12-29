// HABS PA-5346 sheets 4–10. Plan coordinates trace the 1024 px reference
// reproductions, scaled from the graphic scale. This is an interpretation.
// https://www.loc.gov/resource/hhh.pa1690.sheet/?sp=4
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mkdirSync,writeFileSync} from 'node:fs'
import {writeVisit} from './write-visit.mjs'
import {bakeContact} from './fallingwater-contact.mjs'
import {bakeAO} from './fallingwater-ao.mjs'
import {interiors,obstacles} from './fallingwater-interior.mjs'
const folder='public/assets/fallingwater/'
mkdirSync(folder,{recursive:true})
const batches=new Map(),walls=[],floors=[]
const X=p=>(p-430)/20,Z=p=>(p-410)/20
let seed=1935
const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
function emit(layer,mat,g,shade=1,project=false){
  const key=layer+'-'+mat
  if(!batches.has(key))batches.set(key,{layer,mat,vertices:[],indices:[]})
  const {vertices:v,indices:id}=batches.get(key), off=v.length/9
  const {position:p,normal:n,uv}=g.attributes
  const du=r()*8,dv=r()*8
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)
    let u=uv?.getX(i)??0,w=uv?.getY(i)??0
    if(project){
      u=(Math.abs(nx)>.5?z:x)+du
      w=(Math.abs(ny)>.5?z:y)+dv
    }
    // Locally chip arrises without changing the bearing plane of each course.
    if(mat==='sandstone'){
      const d=Math.sin(x*147+z*13.53+y*23)
      v.push(x+.004*d,y+.004*Math.cos(x*52+z*82+y*11),z+.006*d,nx,ny,nz,u,w,
        shade*(ny<-.5?.52:1))
      continue
    }
    const ao=shade*(ny<-.5?.74:1)
    v.push(x,y,z,nx,ny,nz,u,w,Math.min(1,ao))
  }
  if(g.index) for(const q of g.index.array)id.push(off+q)
  else for(let i=0;i<p.count;i++)id.push(off+i)
  g.dispose()
}
function box(layer,mat,x,y,z,w,h,d,shade=1,round=0){
  if(Math.min(w,h,d)<=.00001)throw new Error(JSON.stringify({mat,x,y,z,w,h,d}))
  const step=mat==='ochre'?.28:mat==='flag'?.25:100
  const g=round?new RoundedBoxGeometry(w,h,d,1,round):new T.BoxGeometry(w,h,d,Math.ceil(w/step),Math.ceil(h/step),Math.ceil(d/step))
  emit(layer,mat,g.translate(x,y,z),shade,true)
}
function rect(layer,mat,a,b,c,d,lo,hi,shade=1,round=0){
  box(layer,mat,X((a+c)/2),(lo+hi)/2,Z((b+d)/2),(c-a)/20,hi-lo,(d-b)/20,shade,round)
}
const core=(...args)=>rect('structure','ochre',...args)
const steel=(...args)=>rect('envelope','red',...args)
const stop=(a,b,c,d,lo,hi)=>walls.push([X(a),Z(b),X(c),Z(d),lo,hi])
// Thin irregular sandstone ledges project independently from a recessed bedding plane.
function stone(a,b,c,d,lo,hi){
  stop(a,b,c,d,lo,hi)
  rect('structure','mortar',a,b,c,d,lo,hi)
  const long=c-a>=d-b
  let y=lo
  while(y<hi-.011){
    const h=Math.min(hi-y,.063+r()*.115)
    let i=long?a:b
    const end=long?c:d
    while(i<end-.25){
      let j=Math.min(end,i+6+r()*19)
      if(end-j<4)j=end
      const t=.36+r()**2*1.56
      // The coursing wraps the end of each wall, including the chimney piers.
      const start=i===(long?a:b)?i-t:i, finish=j===end?j+t:j-.135
      const x0=long?start:a-t,x1=long?finish:c+t,z0=long?b-t:start,z1=long?d+t:finish
      rect('structure','sandstone',x0,z0,x1,z1,y+.004,y+h-.006,.55+r()*.45)
      i=j
    }
    y+=h
  }
}
// Split flagstone paving. Each stone is bounded by the bisectors of its
// neighbours. Inset the perimeter for mortar, keep the faces coplanar.
function paving(a,b,c,d,y){
  const countX=Math.max(1,Math.round((c-a)/14)),countZ=Math.max(1,Math.round((d-b)/10))
  const points=[]
  for(let i=0;i<countX;i++)for(let j=0;j<countZ;j++)
    points.push([a+(i+.17+.66*r())*(c-a)/countX,b+(j+.1+.8*r())*(d-b)/countZ])
  for(const [x,z] of points){
    let polygon=[[a,b],[a,d],[c,d],[c,b]]
    for(const [u,v] of points){
      const dx=u-x,dz=v-z
      if((!dx&&!dz)||Math.hypot(dx,dz)>48)continue
      const side=([p,q])=>(p-(x+u)/2)*dx+(q-(z+v)/2)*dz
      const clipped=[]
      for(let i=0;i<polygon.length;i++){
        const from=polygon[i],to=polygon[(i+1)%polygon.length],s=side(from),t=side(to)
        if(s<=0)clipped.push(from)
        if((s>0)!==(t>0)){
          const f=s/(s-t)
          clipped.push([from[0]+(to[0]-from[0])*f,from[1]+(to[1]-from[1])*f])
        }
      }
      polygon=clipped
    }
    const xyz=[X(x),y,Z(z)],indices=[]
    for(let i=0;i<polygon.length;i++){
      const [u,v]=polygon[i]
      xyz.push(X(u+(x-u)*.014),y,Z(v+(z-v)*.014))
      indices.push(0,i+1,(i+1)%polygon.length+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    emit('structure','flag',g,.57+.42*r(),true)
  }
}
function tray(a,b,c,d,y,thick=.46,layer='structure'){
  rect(layer,'ochre',a,b,c,d,y-thick,y-.032)
  if(layer==='roof')return
  floors.push([X(a),Z(b),X(c),Z(d),y])
  rect(layer,'mortar',a,b,c,d,y-.032,y-.002)
  paving(a,b,c,d,y)
}
function rail(a,b,c,d,y,h=.94){
  // Continuous rounded parapet and slab edge, outside the flagstone courses.
  core(a-.14,b-.14,c+.14,d+.14,y-(y===B?.34:.46)-.004,y+h,1,.072)
  stop(a,b,c,d,y,y+h)
}
// Mullions and horizontal steel casements. Keep terrace doors open.
function glazing(a,b,c,d,lo,hi,count,lights=3){
  const wide=b===d
  const len=wide?c-a:d-b
  stop(a,b,c,d,lo,hi)
  function bar(mat,i,j,l,h,t){
    rect('envelope',mat,wide?a+i:a-t/2,wide?b-t/2:b+i,wide?a+j:a+t/2,wide?b+t/2:b+j,l,h)
  }
  for(let i=0;i<=count;i++)bar('red',len*i/count-.52,len*i/count+.52,lo,hi,1.65)
  for(let j=0;j<=lights;j++)bar('red',0,len,lo+(hi-lo)*j/lights-.021,lo+(hi-lo)*j/lights+.021,1.15)
  bar('glass',0,len,lo,hi,.44)
}
const A=2.72,B=5.1
// The two hatches and their stringers share extents with the navigation model.
// Each flight starts at x0 on the lower storey and ends at x1 on the landing.
const flights=[
  {x0:428,x1:494,z0:281,z1:301,lo:0,hi:A,count:16},
  {x0:435,x1:367,z0:244,z1:264,lo:A,hi:B,count:14},
]
// Bedrock supports and lower piers, access bridge and stepped approach.
for(const a of [300,373,442]){
  stone(a,351,a+9,450,a===300?-6.65:-3.85,-1.34)
  core(a-2.8,372,a+11.8,475,-1.34,-.46)
}
stone(518,284,535,424,-3.45,0)
stone(537,372,705,410,-3.5,-.05)
stone(260,254,331,374,-3.7,0)
rect('site','ochre',805,401,895,615,-.54,-.055)
for(const i of [805,890])stone(i,410,i+5,596,-.1,.55)
for(const j of [407,583])stone(804,j,896,j+11,-3.87,-.53)
rect('site','flag',546,342,814,403,-.16,-.024)
stone(569,341,705,348,-.25,.84)
for(let i=0;i<8;i++)core(579+i*6,350,585+i*6,378,-.1,.03+i*.105)
// Main platform and two terraces, cut through at the suspended stair.
for(const t of [[234,451,307,544],[307,377,461,544],[461,377,599,459],[461,498,599,544],
  [528,459,599,498],[321,258,535,377],[240,220,321,323],[178,228,240,278]])tray(...t,0)
rail(234,539,599,544,0,1.02)
rail(234,451,239,540,0,1.02)
rail(234,451,307,455,0,1.02)
rail(594,378,599,541,0,1.02)
rail(531,377,598,381,0,1.02)
// Rock core, living room hearth and corner mullions
stone(308,320,317,380,0,1.0)
stone(317,321,331,334,0,.91)
stone(317,368,331,380,0,.91)
stone(308,320,331,380,.91,9.78)
rect('ornament','black',317,334,318,368,.015,.903)
stone(307,447,324,460,0,2.26)
stone(449,447,467,460,0,2.26)
stone(506,323,535,336,0,2.26)
stone(518,337,535,410,0,2.26)
stone(450,301,456,335,0,2.26)
stone(456,329,471,336,0,2.26)
stone(393,270,505,279,0,2.26)
stone(326,250,391,258,0,2.26)
stone(385,258,393,278,0,2.26)
stone(241,222,252,322,0,5.1)
stone(282,220,327,228,0,7.35)
stone(321,228,328,270,0,5.1)
stone(321,290,328,320,0,5.1)
glazing(177,229,177,278,0,2.1,3)
glazing(178,278,240,278,.28,2.1,4)
glazing(178,229,240,229,.28,2.1,4)
glazing(252,226,282,226,0,2.26,2)
glazing(252,321,310,321,0,2.26,3)
glazing(307,379,307,447,0,2.26,4,2)
glazing(320,459,320,493,0,2.26,2,1)
glazing(320,517,320,538,0,2.26,1,1)
glazing(320,537,458,537,1,2.26,9,1)
glazing(458,497,458,538,0,2.26,2,1)
glazing(466,452,528,452,0,2.26,3,3)
glazing(528,411,528,432,0,2.26,1,1)
// The dining buffet backs onto the solid north wall.
glazing(470,330,506,330,0,2.26,2,2)
// Hanging stair and sliding glazed hatch. Open half reveals the descent.
for(let i=0;i<16;i++){
  const y=-(i+1)*.172
  const x=461+i*4.05
  core(x,460,x+4.4,497,y-.067,y,1,.012)
  for(const z of [460.6,496.4])steel(x+.6,z,x+1.24,z+.64,y-.055,.26)
}
core(521,459,545,498,-2.845,-2.75)
for(const z of [459,497]){
  steel(459,z,528,z+1,.235,.28)
  steel(459,z,528,z+1,-.027,.023)
  rect('envelope','glass',459,z+.27,528,z+.64,.023,.24)
}
for(let i=0;i<4;i++){
  const x=504+i*3,h=.24+i*.034
  rect('envelope','glass',x,460,x+15,497,h,h+.02)
  steel(x,459,x+.57,497,h-.01,h+.023)
}
// Upper storey, master terrace and open trellis over the stream.
for(const t of [[317,407,465,581],[307,323,465,407],[465,326,707,416],
  [241,222,390,323],[390,226,530,281],[390,281,428,301],[494,281,530,301],
  [390,301,530,323],[465,323,530,326],[73,202,241,304],[430,110,473,226]])tray(...t,A)
rail(317,577,465,581,A,.82)
rail(317,407,321,579,A,.82)
rail(460,415,465,578,A,.82)
rail(544,412,707,416,A,.82)
rail(702,344,707,414,A,.82)
rail(73,202,78,304,A,.95)
rail(74,299,241,304,A,.95)
rail(73,202,240,207,A,.95)
core(532,411,537,580,A-.44,A-.24)
for(let j=0;j<10;j++)core(464,415+j*17.65,535,418+j*17.65,A-.44,A-.24)
for(let i=0;i<3;i++)core(122+26*i,165,125+26*i,203,A-.45,A-.13)
stone(416,304,423,358,A,4.76)
stone(416,379,423,403,A,4.76)
stone(423,345,463,348,A,4.76)
core(416,358,423,379,4.66,4.76)
core(423,405,463,412,A,A+.64)
stop(423,405,463,412,A,A+.64)
stone(463,306,470,410,A,4.76)
stone(489,322,543,334,A,5.15)
stone(533,333,543,403,A,5.15)
stone(366,301,417,312,A,4.76)
stone(322,272,337,299,A,4.76)
stone(387,223,397,244,A,4.76)
stone(531,290,613,304,A,4.76)
glazing(313,383,313,404,A,4.76,1,2)
glazing(318,405,360,405,A,4.76,3,1)
glazing(383,405,417,405,A,4.76,2,1)
glazing(417,412,463,412,A+.64,4.76,3,2)
glazing(463,412,532,412,A,4.76,4,3)
glazing(246,227,246,285,A,4.76,4,3)
glazing(248,322,308,322,A,4.76,4,3)
glazing(335,225,388,225,A,4.76,3)
glazing(398,226,430,226,A,4.76,2)
// Upper gallery, study, dormitory wing and the projecting roof returns
for(const t of [[267,378,730,426],[332,305,532,378],[242,222,332,325],
  [332,221,474,244],[332,244,367,264],[435,244,474,264],[332,264,530,305],
  [432,110,471,221]])tray(...t,B,.34,t[0]===267?'roof':'structure')
rail(332,379,532,384,B,.96)
rail(527,286,532,380,B,.96)
rail(470,251,532,285,B,.76)
stone(242,222,251,327,5.1,8.52)
stone(251,222,283,232,5.1,8.52)
stone(251,318,308,327,5.1,8.52)
stone(319,227,329,283,B,7.24)
stone(359,236,433,244,B,7.24)
stone(464,254,472,279,B,7.24)
glazing(252,326,308,326,B,7.18,4,3)
glazing(331,305,398,305,B,7.18,4,1)
glazing(420,305,485,305,B,7.18,4,2)
glazing(358,228,358,244,B,7.18,1,2)
glazing(246,246,246,314,5.11,7.18,4,3)
tray(233,214,484,334,7.4,.22,'roof')
tray(332,245,504,315,7.64,.25,'roof')
tray(507,301,706,352,5.13,.37,'roof')
tray(177,207,241,293,2.38,.29,'roof')
for(const [a,b,c,d,y] of [[267,421,730,427,4.94],[531,334,706,343,4.94],[233,331,484,336,7.31],[309,300,331,378,9.87]])
  rect('roof','ochre',a,b,c,d,y-.095,y+.094,1,.087)
// Internal flights with open landings on either side of the chimney.
for(const {x0,x1,z0,z1,lo,hi,count} of flights){
  const depth=(x1-x0)/count, rise=(hi-lo)/count
  for(let i=0;i<count;i++){
    const x=x0+i*depth,h=lo+rise*(i+1)
    rect('structure','wood',Math.min(x,x+depth),z0,Math.max(x,x+depth),z1,h-.045,h)
    rect('structure','wood',x-.35,z0,x+.35,z1,h-rise,h-.045,.79)
  }
  // Guard both edges of the void, leaving the landing clear at x1.
  const left=Math.min(x0,x1),right=Math.max(x0,x1)
  for(const z of [z0,z1]){
    for(let i=0;i<=6;i++){
      const x=left+(right-left)*i/6
      steel(x-.29,z-.29,x+.29,z+.29,hi,hi+.87)
    }
    rect('structure','wood',left,z-.55,right,z+.55,hi+.85,hi+.9)
  }
  steel(x0-.32,z0,x0+.32,z1,hi+.85,hi+.9)
}
interiors((mat,g)=>emit('ornament',mat,g))
for(const [i,x,z,u,v] of obstacles){
  const y=[0,A,B][i]
  walls.push([x,z,u,v,y,y+1.45])
}
bakeContact(batches,folder+'contact.png')
bakeAO(batches)
writeVisit(folder+'house.bin',batches)
const stairs=flights.map(({x0,x1,z0,z1,lo,hi})=>({x0:X(x0),x1:X(x1),z0:Z(z0),z1:Z(z1),lo,hi}))
writeFileSync('src/three/fallingwater/plan.json',JSON.stringify({walls,floors,stairs}))

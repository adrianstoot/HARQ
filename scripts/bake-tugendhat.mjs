import {bakeOcclusion} from './tourette-light.mjs'
import {bakeContact} from './fallingwater-contact.mjs'
// +Z faces the garden. Living room datum 0, upper floor +3.70.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mkdirSync,writeFileSync} from 'node:fs'
import {writeVisit} from './write-visit.mjs'
import {furnish} from './tugendhat-furniture.mjs'
const batches=new Map(),floors=[],walls=[],stairs=[],doors=[]
const walk=(...r)=>floors.push(r)
const block=(...r)=>walls.push(r)
function slope(x,z,a,b,lo,hi,alongZ=true){stairs.push([x,z,a,b,lo,hi,+alongZ])}
let group='structure',seed=1930
const layer=key=>{group=key==='interior'?'ornament':key}
// Keep one mesh for every shared part. Only changed fittings carry a date.
let period=''
const era=tag=>{period=tag}
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
function emit(mat,g,f=1){
  const bucket=period?period+'_'+group:group
  const key=bucket+'-'+mat
  if(!batches.has(key))batches.set(key,{layer:bucket,mat,vertices:[],indices:[]})
  const {vertices:v,indices}=batches.get(key),base=v.length/9
  const {position:p,normal:n}=g.attributes
  const shift=rand()*.035
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)
    let u=Math.abs(nx)>.6?z:x,w=Math.abs(ny)>.6?z:y
    if(mat==='onyx'){u=(x-4.9)/5.7;w=y/3.17}
    if(mat==='macassar'||mat==='skirt'||mat==='oak'){
      if(mat==='macassar'&&Math.abs(z-3.32)<3.62&&x<2&&x>-6.2)u=Math.atan2(x+2.45,3.32-z)*3.42
      if(mat!=='skirt')[u,w]=[w*.42,u*1.04]
    }
    const ao=(ny<-.7?.84:1)*(Math.abs(ny)<.7?1-.19*Math.exp(-Math.min(Math.abs(y),Math.abs(y-3.7),Math.abs(y+3.26))*5):1)
    v.push(x,y,z,nx,ny,nz,u,w,Math.min(1,f*ao*(1-shift)))
  }
  if(g.index)for(const j of g.index.array)indices.push(base+j)
  else for(let j=0;j<p.count;j++)indices.push(base+j)
  g.dispose()
}
function box(m,x,y,z,w,h,d,r=0,a=0,f=1){
  if(!(Math.min(w,h,d)>0))throw Error([m,x,y,z,w,h,d])
  const seg=s=>Math.min(66,Math.ceil(s/(Math.max(w,h,d)>3?.84:1.25)))
  const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d,seg(w),seg(h),seg(d))
  emit(m,g.rotateY(a).translate(x,y,z),f)
}
function cyl(m,x,y,z,r,b,h,rx=0,rz=0){
  emit(m,new T.CylinderGeometry(r,b,h,r<.09?10:16).rotateX(rx).rotateZ(rz).translate(x,y,z))
}
// Rectangles below use plan coordinates, with elevation measured at the finished surface.
function rect(m,x,z,a,b,y,h,solid=true){
  box(m,(x+a)/2,y+h/2,(z+b)/2,a-x,h,b-z)
  if(solid)block(x,z,a,b,y,y+h)
}
function bar(m,a,b,r=.021){
  const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v)
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())
  emit(m,new T.CylinderGeometry(r,r,d.length(),8).applyQuaternion(q).translate(...v.addScaledVector(d,.5).toArray()))
}


const U=3.70,H=3.17,B=-3.26
function slab(x,z,a,b,y,t=.33,m='plaster'){
  rect(m,x,z,a,b,y-t,t,false)
}
function deck(x,z,a,b,y,m='travertine'){
  slab(x,z,a,b,y-.032)
  if(m==='lino'){
    era('mies');slab(x,z,a,b,y,.032,'pvc');era('dca')
  }
  slab(x,z,a,b,y,.032,m);era()
  walk(x,z,a,b,y)
}
function wall(x,z,a,b,y=0,h=H,m='plaster'){
  rect(m,x,z,a,b,y,h)
}
// x,z denote centre of a clear opening. axis=1 places the opening along Z.
function door(x,z,y,w=1,axis=0,m='oak',sign=1,h=2.24){
  doors.push({x,z,y,w,axis,m,sign,h})
  const beam=(u,v,l,k)=>box(m==='glass'?'steel':'oak',x+(axis?0:u),y+v,z+(axis?u:0),axis?.128:l,k,axis?l:.128)
  for(const s of [-1,1])beam(s*w/2,h/2,.055,h)
  beam(0,h,w+.05,.053)
  const gap=(y===U?2.8:y===B?2.86:H)-h
  if(gap>.02)box(m==='glass'?'glass':'plaster',x,y+h+gap/2,z,axis?.065:w,gap,axis?w:.065)
}
function pane(x,z,a,b,y,h,parts=1,m='glass',frame='steel'){
  const alongZ=x===a,w=(alongZ?b-z:a-x)/parts
  const rail=(u,v,l,k,d,t)=>box(t,x+(alongZ?0:u),y+v,z+(alongZ?u:0),alongZ?d:l,k,alongZ?l:d)
  for(let i=0;i<=parts;i++){
    rail(i*w,h/2,.055,h,.091,frame)
    if(i===parts)break
    rail((i+.5)*w,h/2,w-.05,h-.065,.019,m)
    for(const v of [.036,h-.036])rail((i+.5)*w,v,w,.072,.077,frame)
  }
  block(x-.02,z-.02,a+.02,b+.02,y,y+h)
}
function post(x,z,y,h,m){
  for(const d of [0,Math.PI/2]){
    box(m,x,y+h/2,z,.17,h,.048,.004,d)
    for(const side of [-.079,.079])box(m,x+Math.cos(d)*side,y+h/2,z-Math.sin(d)*side,.018,h,.064,0,d)
  }
  block(x-.07,z-.07,x+.07,z+.07,y,y+h)
}
layer('structure')
// Supporting plinth, utility level and foundation retaining walls.
deck(-19,-10.45,14.6,7.4,B,'cement')
wall(-19,-10.5,14.6,-10.24,B,3)
wall(-19,-10.24,-18.72,7.4,B,3)
wall(14.32,-10.24,14.6,7.4,B,3)
wall(-19,7.16,10.45,7.4,B,3)
wall(12,7.16,14.6,7.4,B,3)
door(11.225,7.29,B,1.55,0,'steel',-1)
wall(-19,1,-1.7,1.19,B,3);wall(-.4,1,7.75,1.19,B,3)
wall(9.1,1,14.5,1.19,B,3)
for(const x of [-12,-6.8,3,7.6])wall(x,-10.24,x+.18,-1,B,3)
wall(-7.3,1.2,-7.12,7.32,B,3)
for(let i=-1;i<3;i++)post(i*4.9,5.5,B,2.95,'steel')
deck(-20.9,-7.38,-9.8,2.2,0,'cement')
deck(-9.8,-7.38,14.6,7.4,0,'lino')
deck(-7.35,-9.78,14.6,-7.38,0,'lino')
deck(-14.65,2.2,-9.8,11.98,0);deck(-9.8,7.4,-7.35,11.98,0)
wall(-14.65,11.78,-7.35,12.02,B,3.26);wall(-14.65,2.2,-14.45,11.8,B,4.14)
wall(-7.35,7.4,-7.12,9.42,B,3.24)
wall(-14.65,2,-9.8,2.2,B,3.24)
for(let j=0;j<20;j++){
  const x=-7.35+j*.306
  slab(x,9.42,x+.306,11.88,-j*.163,3.26-j*.163,'travertine')
  if(!(j%3))for(const z of [9.44,11.86])cyl('steel',x,.45-j*.163,z,.017,.017,.98)
}
for(const z of [9.44,11.86]){
  bar('steel',[-7.35,.49,z],[-1.23,B+.49,z],.016)
  if(z>10){
    for(let i=0;i<5;i++)cyl('steel',-14.56+i*1.796,.473,z,.019,.019,.947)
    for(const y of [.49,.93])bar('steel',[-14.56,y,z],[-7.35,y,z],.021)
    block(-14.6,z-.02,-7.35,z+.02,0,.94)
  }
  bar('steel',[-7.35,.93,z],[-1.23,B+.93,z],.024)
  block(-7.38,z-.03,-1.23,z+.03,B,1)
}
slope(-7.35,9.42,-1.23,11.88,0,B,false)
for(const z of [5.5,0,-5.5])for(let i=-2;i<3;i++){
  if(i===-2&&z===5.5||i===0&&z===-5.5)continue
  post(i*4.9,z,0,H,i===-2?'steel':'chrome')
}
layer('envelope')
// The southwest facade has four full bays and the end return of the winter garden.
for(const i of [-1,0,1,2]){
  const x=4.9*i
  if(i===-1||i===1){
    doors.push({x,z:7.34,y:0,w:4.84,axis:0,m:'lower',h:H,sign:1})
    block(x-2.45,7.3,x+2.45,7.4,0,H)
  }else{
    pane(x-2.45,7.34,x+2.45,7.34,0,H)
    era('mies');box('seal',x,1.588,7.34,.019,3.11,.025);era()
  }
  for(const j of [-2.45,2.45])box('steel',x+j,1.585,7.34,.063,H,.139)
  box('steel',x,.018,7.04,4.83,.035,.15)
  for(let k=0;k<6;k++)box('joint',x,.036,6.987+.02*k,4.81,.004,.009)
  box('steel',x,3.09,7.49,4.88,.124,.153)
  cyl('awning',x,3.017,7.56,.105,.105,4.842,0,Math.PI/2)
  // Summer awnings with sewn stripes, hem and articulated stays.
  const length=i===-1?1.12:i===0?1.52:1.75,angle=.414
  const depth=length*Math.cos(angle),drop=length*Math.sin(angle)
  for(let j=0;j<68;j++){
    const g=new T.BoxGeometry(4.852/68,.022,length)
    emit(j%2?'awning':'stripe',g.rotateX(angle).translate(x-2.426+(j+.5)*4.852/68,3.004-drop*.5,7.58+depth*.5))
  }
  cyl('steel',x,3.00-drop,7.58+depth,.032,.032,4.87,0,Math.PI/2)
  for(const u of [-2.388,2.388])bar('steel',[x+u,2.318,7.401],[x+u,2.987-drop,7.58+depth],.016)

  for(const u of [-2.28,2.28])bar('steel',[x+u,2.99,7.39],[x+u,2.7,7.58])
}
pane(12.25,7.34,14.52,7.34,0,H)
pane(14.52,-7.25,14.52,7.34,0,H,6)
pane(12.33,-7.25,12.33,2.52,0,H,4)
door(12.33,3.12,0,1.2,1,'glass',-1,H)
pane(12.33,3.72,12.33,7.34,0,H,2)
pane(-7.35,2.2,-7.35,3.73,0,H)
door(-7.35,4.38,0,1.3,1,'glass',1,H)
pane(-7.35,5.03,-7.35,7.34,0,H)
pane(-9.8,2.2,-7.35,2.2,0,H)
for(let j=0;j<4;j++)for(let i=0;i<8;i++){
  const x=-7.138+4.9*j+i*.054
  box('silk',x,1.59,6.82+Math.sin(i*2.7)*.034,.073,3.098,.041,0,.54*(i%2?1:-1))
}
wall(-7.35,-9.85,14.6,-9.58)
wall(14.36,-9.62,14.6,-7.2)
wall(6,-7.46,14.44,-7.29,0,1.14,'macassar')
pane(6,-7.357,14.44,-7.357,1.14,2.03,5,'milk')
wall(5.78,-9.6,6,-5.15)
wall(-1.64,-9.68,-1.45,-5.36)
wall(-1.64,-5.52,1,-5.36)
wall(2.1,-5.52,5.91,-5.36)
door(1.55,-5.42,0,1.1)
wall(-21,-7.38,-6.58,-7.17)
wall(-21,-7.31,-20.77,2.2)
wall(-21,1.95,-18.1,2.2)
pane(-18.1,2.1,-12,2.1,1,2.17,4)
wall(-18.1,1.95,-12,2.2,0,1)
wall(-12,1.95,-9.8,2.2)
wall(-12,-7.21,-11.82,-.37)
wall(-16.9,-7.21,-16.73,.11)
wall(-21,-2.36,-18.5,-2.2)
wall(-16.85,-3.78,-8.19,-3.6)
wall(-9.92,-3.6,-9.78,.21)
wall(-9.92,1.29,-9.78,2.28)
door(-9.85,.75,0,1.08,1)
wall(-9.88,-1.95,-3.52,-1.7,0,2.85,'plaster')
wall(-3.52,-3.7,-3.3,-1.72)
wall(-8.24,-7.25,-8.05,-3.62)
wall(-8.2,-3.78,-4,-3.6)
wall(-4.9,-5.56,-2.85,-5.45,0,1.52)
block(-4.9,-3.74,-3.32,-3.62,U,U+.9)
wall(-1.61,-7.21,-1.45,-5.52)
// Bookmatched amber onyx, deliberately detached at both ends.
wall(4.52,.04,10.23,.215,0,H,'onyx')
for(const x of [6.43,8.33])box('seam',x,H/2,.128,.004,H,.179)
layer('structure')
// Terrace slab and the opening around the horseshoe stair.
function upper(x,z,a,b,m='travertine'){
  slab(x,z,a,b,U-.038,.492)
  slab(x,z,a,b,U,.038,m)
  walk(x,z,a,b,U)
}
upper(-14.65,-14.12,14.6,-7.32)
upper(-14.65,-7.32,-6.72,-3.68)
upper(-2.87,-7.32,14.6,-3.68,'travertine')
upper(-14.65,-3.68,14.6,7.4)
upper(-20.95,-14.1,-14.65,2.18,'cement')
for(const [x,z,a,b] of [[-9.78,-.01,2.41,5.53],[.05,-5.47,14.56,-1.45],[3.77,-9.43,14.45,-5.51]])slab(x,z,a,b,U+.012,.011,'lino')
for(const x of [-14.6,14.55])wall(x-.063,-9.6,x+.063,7.39,U,.98)
wall(-14.65,7.2,14.6,7.43,U,1)
slab(-14.65,7.17,14.6,7.46,U+1.037,.04,'travertine')
// open stair: 7 straight, 10 winders, 5 straight. 0.30 m pitch at the walking line.
const n=22,step=U/n,pi=Math.PI
for(let j=0;j<7;j++){
  const x=-2.87-.29*j
  slab(x-.29,-7.265,x,-5.574,(j+1)*step,.31,'travertine')
}
slope(-4.9,-7.32,-2.87,-5.5,7*step,0,false)
for(let j=0;j<10;j++){
  const y=(8+j)*step
  const g=new T.ExtrudeGeometry(new T.Shape().absarc(0,0,1.79,pi/2+j*pi/10,pi/2+(j+1)*pi/10,false).lineTo(0,0),{depth:.34,bevelEnabled:false,curveSegments:2})
  emit('travertine',g.rotateX(-pi/2).translate(-4.9,y-.34,-5.5))
}
for(let j=0;j<5;j++)slab(-4.9+j*.302,-5.437,-4.598+j*.302,-3.69,(18+j)*step,.31,'travertine')
slab(-3.39,-5.45,-2.87,-3.68,U,.53)
walk(-3.39,-5.5,-2.87,-3.67,U)
slope(-4.9,-5.5,-3.39,-3.68,17*step,U,false)
block(-5.03,-5.57,-3.33,-5.41,0,U+.8)
// A continuous curved skin avoids facets and sparkles at glazing joints.
function stairSkin(mat,r,y,h){
  const g=new T.CylinderGeometry(r,r,h,96,1,true,Math.PI,Math.PI)
  emit(mat,g.translate(-4.9,y+h/2,-5.5))
}
stairSkin('milk',1.852,3.226,3.28)
stairSkin('milk',1.791,3.226,3.28)
stairSkin('plaster',1.896,0,3.227)
stairSkin('plaster',1.745,0,3.227)
for(let j=0;j<36;j++){
  const t=(j+.5)*pi/36,x=-4.9-1.82*Math.sin(t),z=-5.5-1.82*Math.cos(t)
  for(const y of [3.24,6.461])box('steel',x,y,z,.17,.065,.09,0,t)
  if(j%9===0)box('chrome',x,4.85,z,.016,3.21,.074,0,t)
  block(x-.07,z-.07,x+.07,z+.07,0,U+2.8)
}
for(const z of [-5.5,-3.68]){
  const h=z===-5.5?U+.84:U+.91
  bar('chrome',[-4.92,h,z],[-3.29,h,z],.032)
  for(const x of [-4.91,-3.33])bar('chrome',[x,h,z],[x,z===-5.5?H:U,z],.022)
}
for(let i=0;i<18;i++){
  const t=i*pi/18
  const rail=a=>[-4.9-.164*Math.sin(a),.89+step*(7+10*a/pi),-5.5-.164*Math.cos(a)]
  bar('steel',rail(t),rail(t+pi/18),.027)
}
bar('steel',[-4.9,.89+7*step,-5.664],[-2.87,.89,-5.664])
bar('steel',[-4.9,.89+17*step,-5.336],[-3.39,U+.89,-5.336])

layer('envelope')
const partition=(x,z,a,b,m='plaster')=>wall(x,z,a,b,U,2.8,m)
const entry=(x,z,w=1,axis=0,m='oak',s=1)=>door(x,z,U,w,axis,m,s,2.38)
pane(-4.9,-7.32,-2.16,-7.32,U,2.8,2,'milk')
entry(-1.51,-7.32,1.3,0,'macassar',-1)
pane(-.86,-7.32,3.8,-7.32,U,2.8,3,'milk')
partition(-9.8,-2.34,-3.93,-2.16)
partition(-9.8,-2.28,-9.6,5.55)
partition(-9.7,-.14,-4.7,.035)
entry(-4.17,-.05,1.06,0,'oak',1)
partition(-3.64,-.14,-1.34,.035)
entry(-.78,-.05,1.12,0,'oak',1)
partition(-.22,-.14,2.4,.035)
partition(-2.51,.02,-2.37,5.45)
partition(-9.65,1.98,-4.83,2.11)
partition(-4.88,1.08,-4.76,2.1)
partition(2.22,0,2.41,5.57)
for(const [x,a,u] of [[-9.78,-2.46,-5.51],[-2.42,2.38,.8]]){
  partition(x,5.32,u-1.42,5.54)
  pane(u-1.42,5.41,u,5.41,U,2.8)
  entry(u+.501,5.41,1,0,'glass')
  partition(u+1,5.32,a,5.54)
}
partition(.02,-5.52,.19,-2.02)
partition(.02,-.92,.19,0)
entry(.1,-1.47,1.1,1,'oak',-1)
partition(3.75,-9.6,3.96,-7.25)
partition(3.75,-9.6,14.61,-9.4)
pane(3.91,-7.31,7.97,-7.31,U,2.8,3,'milk')
entry(8.49,-7.31,1.04)
partition(9,-7.38,14.5,-7.21)
partition(9.37,-9.58,9.54,-6.49)
entry(9.45,-6,1,1)
partition(14.4,-9.6,14.61,-1.39)
for(const x of [0,7.48]){
  partition(x,-5.57,x+3.46,-5.4)
  entry(x+3.98,-5.48,1.04)
  partition(x+4.5,-5.57,x+7.13,-5.4)
  partition(x,-1.61,x+1.5,-1.4)
  entry(x+2.01,-1.5,1.02,0,'glass')
  pane(x+2.52,-1.5,x+5.88,-1.5,U,2.8,2)
  partition(x+5.88,-1.61,x+7.1,-1.4)
}
partition(7.05,-5.55,7.5,-1.44,'oak')
for(const x of [-20.95,-14.85])partition(x,-13.95,x+.2,2.18)
partition(-20.9,-7.26,-14.7,-7.09)
partition(-20.9,1.96,-19.58,2.17)
pane(-19.58,2.06,-15.87,2.06,U+.8,2,3)
wall(-19.58,1.99,-15.87,2.18,U,.8)
partition(-15.87,1.96,-14.72,2.18)
partition(-20.9,-14.04,-14.84,-13.88,'steel')
for(let i=0;i<31;i++)box('joint',-20.81+i*.193,5.06,-14.044,.009,2.71,.017)
for(let i=0;i<2;i++)post(-9.8+i*14.7,-7.42,U,2.8,'steel')
// Children's terrace pergola with slender steel tubes, and semicircular bench.
for(const x of [8.6,14.37])for(const z of [3.7,7.12])cyl('steel',x,5.017,z,.026,.026,2.634)
for(let i=0;i<9;i++)box('steel',8.6+i*.721,6.35,5.41,.054,.072,3.53)
for(let i=0;i<13;i++)box('steel',11.49,6.395,3.7+i*.285,5.88,.028,.029)
for(let i=0;i<28;i++){
  const t=(i+.5)*pi/28,x=5.45-1.54*Math.cos(t),z=2.84-1.54*Math.sin(t)
  box('oak',x,U+.42,z,.193,.055,.43,.01,pi/2-t)
  if(i%4===0)cyl('steel',x,U+.2,z,.028,.028,.4)
}
layer('roof')
for(const [x,z,a,b] of [[-21,-9.64,14.63,-1.37],[-21,-14.09,-14.64,-9.64],[-21,-1.37,-14.64,2.28],[-9.86,-1.37,2.45,5.58]]){
  slab(x,z,a,b,6.92,.42)
  slab(x+.05,z+.05,a-.05,b-.05,6.936,.018,'cement')
  for(const k of [z,b])box('steel',(x+a)/2,6.925,k,a-x,.052,.044)
  for(const k of [x,a])box('steel',k,6.925,(z+b)/2,.043,.052,b-z)
}
wall(3.49,-9.54,4.18,-7.41,6.92,.76,'steel')
slab(3.46,-9.56,4.2,-7.36,7.74,.07,'joint')
slab(-8.14,-.34,-6.21,1.88,7.16,.22,'steel')
slab(-8.09,-.29,-6.26,1.83,7.17,.03,'milk')
furnish({T,box,cyl,bar,emit,block,layer,era,rand,U,B,H})

const round=(_,v)=>typeof v==='number'?Math.round(v*10000)/10000:v
mkdirSync('public/assets/tugendhat',{recursive:true})
const forPeriod=tag=>[...batches.values()].filter(b=>!b.layer.includes('_')||b.layer.startsWith(tag+'_'))
  .map(b=>({...b,layer:b.layer.replace(/^(mies|dca)_/,'')}))
const restored=forPeriod('dca'),original=forPeriod('mies')
const light=groups=>bakeOcclusion(groups,{res:10,X:432,Y:145,Z:338,originX:255,originY:48,originZ:169})
const commonBuffers=new Set(restored.map(b=>b.vertices))
light(original.map(b=>commonBuffers.has(b.vertices)?{...b,vertices:b.vertices.slice()}:b))
light(restored)
bakeContact(restored,'public/assets/tugendhat/contact.png',[0,3.7,-3.26],0,0,48,true)
writeVisit('public/assets/tugendhat/villa.bin',batches)
writeFileSync('src/three/tugendhat/plan.json',JSON.stringify({floors,walls,stairs,doors},round)+'\n')

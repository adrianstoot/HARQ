import {bakeContact} from './fallingwater-contact.mjs'
// HABS IL-1105, sheets 3, 4, 6, 7. Structural axes and circulation share the plan.
// https://www.loc.gov/resource/hhh.il0323.sheet/?sp=3
// The loose furnishings and finishes interpret the domestic scale of the space.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mkdirSync} from 'node:fs'
import {writeVisit} from './write-visit.mjs'
import {seat, table} from './barcelona-furniture.mjs'
import {floor as F,lower as L,height as H,slab,deck,entry,bays,treads,stairX,stairWidth,glazing,furniture,core,distance} from '../src/three/farnsworth/plan.ts'
const batches=new Map(),R=F+H,PI=Math.PI
let seed=1951
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
let layer='site'
function emit(mat,g,factor=1){
  const key=layer+'-'+mat
  if(!batches.has(key))batches.set(key,{layer,mat,vertices:[],indices:[]})
  const {vertices:v,indices}=batches.get(key),offset=v.length/9
  const p=g.attributes.position,n=g.attributes.normal
  const du=rand()*4,dv=rand()*4
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)
    let u=(Math.abs(nx)>.55?z:x),w=(Math.abs(ny)>.6?z:y)
    if(mat==='wood'&&Math.abs(ny)<.6)[u,w]=[w,u]
    const under=Math.min(x+11.77,11.77-x,4.37-Math.abs(z))
    let ao=1-.23*T.MathUtils.smoothstep(under,-.4,2.4)
    if(layer==='roof'&&ny>0)ao=1
    if(Math.abs(y-F)<.061||Math.abs(y-R)<.015){
      let d=10
      for(const r of core)d=Math.min(d,distance(x,z,r))
      if(y<F+.08)for(const r of furniture)d=Math.min(d,distance(x,z,r))
      ao*=1-.36*Math.exp(-d*4)
    }
    if(Math.abs(ny)<.7&&y>F-.04&&y<R+.04)ao*=1-.28*Math.exp(-Math.min(Math.abs(y-F),Math.abs(y-R))*6.7)
    v.push(x,y,z,nx,ny,nz,u+du,w+dv,Math.min(1,ao*factor))
  }
  if(g.index)for(const j of g.index.array)indices.push(offset+j)
  else for(let j=0;j<p.count;j++)indices.push(offset+j)
  g.dispose()
}
function box(m,x,y,z,w,h,d,r=0,a=0,f=1){
  const div=l=>Math.ceil(l/(m==='travertine'?.28:1.55))
  emit(m,(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d,div(w),div(h),div(d))).rotateY(a).translate(x,y,z),f)
}
function cyl(m,x,y,z,top,bottom,h,rx=0,rz=0){
  emit(m,new T.CylinderGeometry(top,bottom,h,24).rotateX(rx).rotateZ(rz).translate(x,y,z))
}
function oval(m,x,y,z,w,h,d){emit(m,new T.SphereGeometry(1,28,18).scale(w,h,d).translate(x,y,z))}
function plinth([x,z,a,b],y,cols,rows,top=false){
  const cx=(x+a)/2,cz=(z+b)/2,w=a-x,d=b-z,h=top?.39:.366
  box('plaster',cx,y-h+.048,cz,w-.06,.096,d-.06)
  box('joint',cx,y-h/2+.018,cz,w-.072,h-.074,d-.072)
  for(const s of [-1,1]){
    for(const dy of [-.012,-h+.012]){
      box('steel',cx,y+dy,cz+s*(d/2-.055),w,.024,.11)
      box('steel',cx+s*(w/2-.055),y+dy,cz,.11,.024,d-.21)
    }
    box('steel',cx,y-h*.5,cz+s*(d/2-.032),w,h-.042,.025)
    box('steel',cx+s*(w/2-.032),y-h*.5,cz,.025,h-.042,d-.07)
  }
  if(top){box('gravel',cx,y-.006,cz,w-.19,.041,d-.19);return}
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
    box('travertine',x+(i+.5)*w/cols,y-.021,z+(j+.5)*d/rows,w/cols-.005,.042,d/rows-.004,0,0,.92+rand()*.08)
}
plinth(deck,L,20,11)
plinth(slab,F,28,14)
for(const [i,s] of treads.entries()){
  const d=(s.foot-s.top)/s.n
  for(let j=0;j<s.n;j++){
    const y=s.lo+(s.hi-s.lo)*(j+1)/s.n,z=s.foot-d*(j+.5)
    box('steel',stairX,y-.07,z,stairWidth-.05,.044,d-.065)
    box('travertine',stairX,y-.026,z,stairWidth,.052,d-.012,.004)
    for(const sign of [-1,1])box('steel',stairX+sign*1.36,y-.121,z,.095,.082,d)
  }
  for(const sign of [-1,1]){
    const len=s.foot-s.top,dy=s.hi-s.lo
    emit('steel',new T.BoxGeometry(.115,.092,Math.hypot(len,dy)).rotateX(Math.atan2(dy,len))
      .translate(stairX+sign*1.36,(s.hi+s.lo)/2-.141,(s.foot+s.top)/2))
  }
}
layer='structure'
function column(x,z,h){
  for(const s of [-1,1])box('steel',x+s*.094,h/2-.06,z,.018,h+.12,.204)
  box('steel',x,h/2-.06,z,.17,h+.12,.012)
  box('steel',x,.006,z,.216,.026,.22)
}
for(const x of bays)for(const s of [-1,1])column(x,4.44*s,R+.386)
for(const x of [-16.74,-10.06,-3.35])for(const z of [4.67,11.39])column(x,z,L-.05)
box('steel',4.2,.53,-1.34,1.52,1.1,1.12)
layer='roof'
plinth(slab,R+.39,0,0,true)
box('steel',4.2,R+.65,-.489,1.92,.56,.63,.009)
box('charcoal',4.2,R+.958,-.489,1.78,.068,.51)
box('steel',4.2,R+1.013,-.489,1.93,.058,.64)
for(const s of [-1,1])cyl('steel',4+s*.6,R+.58,-1.49,.066,.066,.46)
layer='envelope'
function pane(x,z,a,b,door=false){
  const along=Math.abs(x-a)>.02,len=Math.hypot(a-x,b-z)
  const part=(m,t,y,width,h,d)=>box(m,x+(along?t:0),y,z+(along?0:t),along?width:d,h,along?d:width)
  part('clear',len/2,F+H/2,len-.042,H-.08,.012)
  for(const t of [0,len]){
    part('steel',t,F+H/2,.041,H,.082)
    part('black',t===0?.023:len-.023,F+H/2,.006,H-.085,.018)
  }
  for(const y of [F+.026,R-.026]){
    part('steel',len/2,y,len,.052,.084)
    part('black',len/2,y+(y<R-.06?.029:-.029),len,.007,.022)
  }
  if(door){
    for(const s of [-1,1])box('chrome',x+.123,F+.983,z+s*.056,.177,.024,.025,.008)
    box('chrome',x+.062,F+.957,z,.042,.182,.087)
  }
}
for(const z of [-4.292,4.292]){
  const pts=[entry,-3.353,0,3.353,6.706,10.058,11.73]
  for(let i=1;i<pts.length;i++)pane(pts[i-1],z,pts[i],z)
}
for(const [x,z,a,b] of [glazing[0],glazing[1],glazing[4]]){
  const count=x>0?3:1
  for(let j=0;j<count;j++)pane((x+a)/2,z+(b-z)*j/count,(x+a)/2,z+(b-z)*(j+1)/count)
}
for(const z of [-.916,1.22])pane(entry-1.05,z,entry,z,true)
for(const s of [-1,1]){
  const z=s*4.095
  box('steel',3.31,R-.035,z,16.58,.055,.05)
  for(const x of [-4.71,-.19,3.291,6.71,10.02,11.43]){
    const width=x< -4?.42:.29
    const g=new T.PlaneGeometry(width,H-.076,48,14)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i)
      p.setXYZ(i,u*(1-.05*v),v,.046*Math.sin(91*u+.6*v)+.012*Math.cos(23*u-v))
    }
    g.computeVertexNormals()
    emit('linen',g.translate(x,F+H*.5,z))
  }
}
const wall=(x,z,a,b,h=H-.26)=>box('wood',(x+a)/2,F+h/2,(z+b)/2,a-x,h,b-z)
for(const i of [1,2,3,4,11,12])wall(...core[i])
wall(.44,-2.243,7.94,-2.163)
wall(2.94,-2.23,3.02,-.418)
wall(5.41,-2.23,5.49,-.418)
wall(2.98,-.495,5.45,-.418)
box('charcoal',4.185,R-.25,-1.32,7.36,.046,1.64)
for(const x of [1.73,6.67])for(let i=0;i<6;i++)box('wood',x+(i-2.5)*.406,F+1.323,.307,.404,2.646,.094)
for(let i=0;i<8;i++)box('wood',3.098+.31*i,F+1.749,.275,.308,1.773,.121)
box('black',4.18,F+.503,-.32,2.48,.72,.084)
box('travertine',4.18,F+.087,.116,2.49,.174,1.148,.008)
for(const x of [2.979,5.39])box('travertine',x,F+.51,.021,.09,.718,.682)
box('black',4.18,F+.85,.033,2.46,.049,.732)
for(let i=0;i<5;i++)cyl('teak',4.14,F+.207+.085*i,.034,.057,.058,1.14-.09*i,0,PI/2)
// Service wall and fitted kitchen facing the north glazing.
for(let i=0;i<11;i++){
  const x=.784+.68*i,h=(i<2||i>8)?2.63:.878
  box('wood',x,F+.055+h/2,-2.61,.675,h,.72)
  box('teak',x,F+.039,-2.54,.675,.078,.56)
  const n=h>1?1:3
  for(let j=0;j<n;j++){
    const y=F+.055+h*(j+.5)/n
    box('wood',x,y,-2.989,.675,h/n-.006,.04,.003)
    box('chrome',x,y-.027,-3.024,.193,.014,.026)
  }
}
box('chrome',4.184,F+.935,-2.653,4.76,.045,.84,.008)
box('black',3.12,F+.96,-2.706,.81,.015,.562)
for(const x of [2.91,3.31])for(const z of [-2.57,-2.82])cyl('chrome',x,F+.974,z,.101,.101,.012)
box('chrome',5.31,F+.979,-2.676,.794,.043,.561,.014)
box('charcoal',5.31,F+1.001,-2.687,.71,.005,.451,.002)
cyl('chrome',5.3,F+1.12,-2.388,.016,.018,.3)
cyl('chrome',5.3,F+1.257,-2.515,.016,.016,.278,PI/2)
for(let i=0;i<6;i++)box('wood',2.2+i*.792,F+2.139,-2.449,.789,.831,.45,.004)
for(let i=0;i<3;i++)cyl('enamel',2.04+.195*i,F+1.054,-2.56,.078,.075,.19)
for(const x of [1.73,6.65]){
  box('travertine',x,F+.815,-1.899,.739,.088,.48,.015)
  emit('enamel',new T.LatheGeometry([[.104,0],[.183,.017],[.22,.052],[.246,.118],[.249,.134],[.237,.14],[.226,.125],[.211,.076],[.15,.027],[.001,.011]].map(([r,h])=>new T.Vector2(r,h)),48).scale(1,1,.686).translate(x,F+.854,-1.862))
  cyl('chrome',x,F+.871,-1.862,.027,.027,.008)
  for(const dir of [-1,1]){
    cyl('chrome',x+dir*.133,F+.891,-2.055,.019,.022,.079)
    box('chrome',x+dir*.133,F+.937,-2.055,.085,.014,.021,.006)
  }
  cyl('chrome',x,F+1.067,-1.883,.016,.016,.074)
  cyl('chrome',x,F+.976,-2.051,.015,.017,.254)
  cyl('chrome',x,F+1.093,-1.97,.016,.016,.18,PI/2)
  box('chrome',x,F+1.542,-2.141,.694,.851,.037)
  box('glow',x,F+2.087,-2.076,.623,.059,.084,.016)
}
for(const x of [.892,7.41]){
  oval('enamel',x,F+.242,-1.856,.208,.184,.284)
  oval('enamel',x,F+.415,-1.828,.219,.035,.293)
  box('enamel',x,F+.497,-2.044,.406,.672,.171,.055)
}
for(const x of [2.51,5.84]){
  box('travertine',x,F+.07,-1.469,.645,.14,1.292)
  cyl('chrome',x,F+1.281,-2.094,.018,.018,1.8)
  cyl('chrome',x,F+2.152,-1.867,.026,.026,.432,PI/2)
  cyl('chrome',x,F+2.114,-1.664,.102,.107,.041)
}
layer='ornament'
const base=(x,z,a=0)=>(m,g)=>emit(m,g.rotateY(a).translate(x,F+.014,z))
const rug=(x,z,w,d)=>box('rug',x,F+.006,z,w,.012,d)
rug(4.05,2.297,6.23,2.91)
for(const z of [1.87,3.067])seat(base(2.17,z,1.39),false)
table(base(3.90,2.43))
seat(base(-2.475,3.026,PI),false)
seat(base(-2.475,2.25,PI),true)
seat(base(9.92,-2.285,-.84),false)
function sofa(x,z){
  box('teak',x,F+.217,z,.83,.088,1.98,.017)
  for(const s of [-1,1])for(const t of [-1,1])cyl('chrome',x+s*.345,F+.117,z+t*.887,.021,.022,.217)
  for(let i=0;i<3;i++){
    box('linen',x-.061,F+.336,z+(i-1)*.656,.731,.182,.651,.044)
    box('linen',x+.324,F+.537,z+(i-1)*.656,.175,.589,.651,.059)
  }
  for(const s of [-1,1])box('ochre',x+.125,F+.576,z+s*.681,.198,.348,.417,.093,.13*s)
}
sofa(5.943,2.379)
function coffee(x,z){
  cyl('teak',x,F+.501,z,.342,.342,.039)
  cyl('chrome',x,F+.244,z,.022,.022,.486)
  cyl('chrome',x,F+.027,z,.224,.233,.035)
  for(let j=0;j<3;j++)box(['charcoal','linen','teak'][j],x-.068,F+.539+j*.034,z,.193,.032,.261,.005,-.14*j)
}
coffee(7.43,2.071)
function dining(x,z,al){
  cyl('teak',x,al+.747,z,.737,.737,.052)
  for(const a of [0,PI/2,PI,PI*1.5]){
    const s=Math.sin(a),c=Math.cos(a)
    cyl('chrome',x+.423*s,al+.366,z+.423*c,.025,.025,.723)
    box('leather',x+.956*s,al+.464,z+.956*c,.449,.076,.433,.026,a)
    box('leather',x+1.141*s,al+.723,z+1.141*c,.465,.246,.048,.021,a)
    for(const dir of [-1,1])for(const dz of [.805,1.141]){
      const h=dz>1?.745:.44
      cyl('chrome',x+dir*.182*c+dz*s,al+h*.5,z+dz*c-dir*.182*s,.013,.013,h)
    }
  }
  cyl('green',x,al+.875,z,.161,.072,.191)
  cyl('black',x,al+.966,z,.145,.145,.012)
  for(let j=0;j<12;j++)oval('green',x+.122*Math.sin(j*2.4),al+1.013+rand()*.07,z+.103*Math.cos(j*2.4),.051,.12,.064)
}
dining(-2.654,-2.18,F)
dining(-9.31,-2.26,F)
for(let j=0;j<6;j++){
  const z=.31+j*.605
  box('wood',9.214,F+1.024,z,.63,2.043,.602)
  box('teak',8.897,F+1,z,.018,1.977,.598)
  cyl('brass',8.876,F+1.094,z+.23,.008,.008,.156)
}
box('wood',10.488,F+.18,1.271,1.884,.3,1.55,.025)
box('linen',10.493,F+.441,1.271,1.882,.232,1.551,.063)
box('ochre',10.926,F+.569,1.274,.81,.056,1.57,.026)
for(const z of [.891,1.644])box('linen',9.878,F+.632,z,.495,.179,.632,.087)
box('teak',9.81,F+.254,2.381,.469,.506,.469,.011)
for(const [x,y,z] of [[9.81,F+.52,2.381],[1.21,F,3.25],[-3.72,F,3.07]]){
  const h=y===F?1.27:.377
  cyl('brass',x,y+.011,z,.132,.138,.022)
  cyl('brass',x,y+h/2,z,.012,.012,h)
  cyl('glow',x,y+h,z,.139,.201,.244)
}
mkdirSync('public/assets/farnsworth',{recursive:true})
writeVisit('public/assets/farnsworth/house.bin',batches)
bakeContact(batches,'public/assets/farnsworth/contact.png',[F],2,0)

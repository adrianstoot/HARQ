import {bakeOcclusion} from './tourette-light.mjs'
import {bakeContact} from './fallingwater-contact.mjs'
// Sainte-Marie de La Tourette. Local X runs uphill, -Z is the church side.
// Rebuild with Node 22.18+ from the HARQ root. See sources.md for scope.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mkdirSync,writeFileSync} from 'node:fs'
import {writeVisit} from './write-visit.mjs'
import {church} from './tourette-church.mjs'
const batches=new Map(),floors=[],walls=[],stairs=[],doors=[]
const walk=(...r)=>floors.push(r)
const block=(...r)=>walls.push(r)
function slope(x,z,a,b,lo,hi,alongZ=true){stairs.push([x,z,a,b,lo,hi,+alongZ])}
let group='structure',seed=1960
const layer=key=>{group=key==='interior'?'ornament':key}
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
function emit(mat,g,f=1){
  const key=group+'-'+mat
  if(!batches.has(key))batches.set(key,{layer:group,mat,vertices:[],indices:[]})
  const {vertices:v,indices}=batches.get(key),base=v.length/9
  const {position:p,normal:n}=g.attributes
  const shift=rand()*.035
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)
    let u=Math.abs(nx)>.6?z:x,w=Math.abs(ny)>.6?z:y
    const dist=Math.min(Math.abs(y),Math.abs(y+4.5),Math.abs(y-3.9),Math.abs(y-6.45),Math.abs(y-9))
    const depth=Math.max(Math.abs(x)-14.5,z-24)
    let ao=1
    if(z> -15.75&&z<33.7&&Math.abs(x)<24.5&&depth>0){
      const cover=T.MathUtils.smoothstep(depth,0,2)*(1-T.MathUtils.smoothstep(depth,6,9.9))
      if(y<8.95&&y> -4.55)ao*=1-cover*(y>3.9?.32:.18)
    }
    if(ny<-.7)ao*=.79
    if(Math.abs(ny)<.7&&z> -16&&y<9)ao*=1-.25*Math.exp(-dist*5)
    v.push(x,y,z,nx,ny,nz,u,w,Math.min(1,f*ao*(1-shift)))
  }
  if(g.index)for(const j of g.index.array)indices.push(base+j)
  else for(let j=0;j<p.count;j++)indices.push(base+j)
  g.dispose()
}
function box(m,x,y,z,w,h,d,r=0,a=0,f=1){
  if(!(Math.min(w,h,d)>0))throw Error([m,x,y,z,w,h,d])
  const seg=s=>Math.min(66,Math.ceil(s/(Math.max(w,h,d)>3?1.06:2.5)))
  const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d,seg(w),seg(h),seg(d))
  emit(m,g.rotateY(a).translate(x,y,z),f)
}
function cyl(m,x,y,z,r,b,h,rx=0,rz=0){
  emit(m,new T.CylinderGeometry(r,b,h,16).rotateX(rx).rotateZ(rz).translate(x,y,z))
}
// Rectangles below use plan coordinates, with elevation measured at the finished surface.
function rect(m,x,z,a,b,y,h,solid=true){
  box(m,(x+a)/2,y+h/2,(z+b)/2,a-x,h,b-z)
  if(solid)block(x,z,a,b,y,y+h)
}
function slab(x,z,a,b,y,h=.26,m='floor'){
  layer('structure')
  rect('beton',x,z,a,b,y-h,h-.03,false)
  rect(m,x,z,a,b,y-.03,.03,false)
  walk(x,z,a,b,y)
}
function door(id,x,z,y,w,h,alongZ,swing,mat){
  doors.push({id,x,z,y,w,h,alongZ,swing,mat})
  const jamb=(u,l,cy,ch)=>box('steel',x+(alongZ?0:u),cy,z+(alongZ?u:0),alongZ?.136:l,ch,alongZ?l:.136)
  for(const u of [.019,w-.019])jamb(u,.038,y+h*.5,h)
  jamb(w/2,w,y+h-.019,.038)
}
function bar(m,a,b,r=.021){
  const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v)
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())
  emit(m,new T.CylinderGeometry(r,r,d.length(),8).applyQuaternion(q).translate(...v.addScaledVector(d,.5).toArray()))
}
function flight(x,z,a,b,y,top,alongZ=false){
  const count=Math.ceil(Math.abs(top-y)/.172)
  slope(x,z,a,b,y,top,alongZ)
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,px=alongZ?(x+a)/2:x+(a-x)*t,pz=alongZ?z+(b-z)*t:(b+z)/2
    const h=y+(top-y)*(top>y?i+1:i)/count
    box('brut',px,h-.177,pz,(a-x)/(alongZ?1:count),.34,(b-z)/(alongZ?count:1))
    box('slate',px,h-.012,pz,(a-x)/(alongZ?1:count),.024,(b-z)/(alongZ?count:1))
  }
}
function rail(x,z,a,b,y,top){
  const n=Math.ceil(Math.hypot(a-x,b-z)/1.22)
  for(let i=0;i<=n;i++)bar('steel',[x+(a-x)*i/n,y+(top-y)*i/n,z+(b-z)*i/n],[x+(a-x)*i/n,y+(top-y)*i/n+.96,z+(b-z)*i/n],.018)
  for(const h of [.3,.64,.97])bar(h===.97?'oak':'steel',[x,y+h,z],[a,top+h,b],h===.97?.032:.012)
}
// Ondulatoires. Vary concrete mullion spacing and pane heights separately.
// The cycles are an interpretation, not a transcription of a Xenakis score.
function screen(fixed,lo,hi,y,h,alongZ,type='wave'){
  layer('envelope')
  const piece=(m,u,l,b,t,d)=>box(m,alongZ?fixed:u,b+t/2,alongZ?u:fixed,alongZ?d:l,t,alongZ?l:d)
  const full=(m,b,t,d)=>piece(m,(hi+lo)/2,hi-lo,b,t,d)
  const thin=type==='strip',light=type==='light'
  if(alongZ)block(fixed-.045,lo,fixed+.045,hi,y,y+h)
  else block(lo,fixed-.045,hi,fixed+.045,y,y+h)
  if(thin){
    full('white',y,1.14,.18);full('beton',y+1.6,h-1.6,.18)
    full('glass',y+1.14,.46,.033)
    for(let i=lo;i<hi;i+=1.86)piece('black',i,.046,y+1.14,.46,.15)
    return
  }
  full('brut',y,.135,.234)
  full('glass',y+.135,h-.15,.025)
  const cycle=[.27,.33,.43,.70,1.13,.86,.53,.27,.25,.33,.53,.86,1.4,1.13,.70,.43]
  let i=0
  for(let u=lo;u<hi-.02;i++){
    const w=Math.min(hi-u,type==='wave'?cycle[i%cycle.length]:1.39)
    piece(light?'black':'beton',u,light?.045:.082,y,h,light?.088:.26)
    const v=y+h*([.36,.42,.69,.36,.78][Math.floor(i/3)%5])
    piece('steel',u+w/2,w,v,.036,.08)
    if(i%11===5||type==='Z'&&i%3===0)piece(type==='Z'?'white':'black',u+w/2,w,y+.14,v-y-.14,.09)
    if(type==='Z'&&i%3===2)piece('white',u+w/2,w,v,h+y-v,.09)
    u+=w
  }
}
function desk(x,z,y,w,d){
  box('birch',x,y+.742,z,w,.06,d)
  for(const a of [-1,1])for(const b of [-1,1])box('black',x+a*(w*.5-.09),y+.36,z+b*(d*.5-.09),.05,.72,.05)
  block(x-w/2,z-d/2,x+w/2,z+d/2,y,y+.78)
}
function chair(x,z,y,s=1){
  box('oak',x,y+.45,z,.435,.043,.436)
  box('birch',x,y+.76,z+s*.215,.43,.206,.034)
  for(const i of [-1,1])for(const q of [-1,1]){
    const h=q===s?.83:.44
    box('black',x+i*.185,y+h*.5,z+q*.196,.028,h,.028)
  }
  block(x-.196,z-.19,x+.196,z+.19,y,y+.81)
}
function books(x,z,y,w){
  box('oak',x,y+1.02,z,w,2.04,.08)
  const sign=z>29?-1:1
  block(x-w/2,z-.18,x+w/2,z+.32,y,y+2.04)
  for(let i=0;i<6;i++){
    box('birch',x,y+.08+.34*i,z+.115*sign,w,.031,.34)
    for(let k=0;k<w-.155;k+=.153){
      const h=.167+.133*rand()
      box(['book','birch','green','black','red','linen'][Math.floor(rand()*6)],x-w/2+k+.084,y+.1+.34*i+h/2,z+.172*sign,.14,h,.2)
    }
  }
}

// East and west stair cores. Switchbacks stop at a landing halfway up each storey.
const levels=[-9,-4.5,0,3.9,6.45,9]
for(const s of [-1,1]){
  const X=(a,b)=>s>0?[a,b]:[-b,-a]
  const z=s>0?-3.66:.84
  const pad=(a,v,b,q,y,h=.26,m)=>{const [l,r]=X(a,b);slab(l,v,r,q,y,h,m)}
  const solid=(m,a,v,b,q,y,h)=>{const [l,r]=X(a,b);rect(m,l,v,r,q,y,h)}
  for(const [i,y] of levels.entries()){
    if(s===1&&i<2)continue
    const roof=i===5
    const reach=roof?22.84:i>2?24.36:22.84
    const end=s===1?32.2:i===0?11.4:24.4
    pad(14.5,-15.6,16.9,end,y,.29,roof?'gravel':'floor')
    pad(16.9,-15.6,reach,z,y,.29,roof?'gravel':'floor')
    pad(16.9,z+4,reach,end,y,.29,roof?'gravel':'floor')
    if(reach>22.84)pad(22.84,z,reach,z+4,y)
    if(i>2&&!roof)solid('beton',22.68,z,22.86,z+4,y,levels[i+1]-y)
    if(roof){
      solid('white',16.9,z,22.86,z+.16,y,2.4)
      solid('white',16.9,z+3.84,22.86,z+4,y,2.4)
      solid('beton',22.68,z,22.86,z+4,y,2.4)
      rect('beton',s===1?16.8:-23,z-.12,s===1?23:-16.8,z+4.12,y+2.4,.15,false)
      solid('white',16.9,z,17,z+1.93,y,2.4)
      continue
    }
    const next=levels[i+1],half=(next+y)/2,d=next-y
    solid('brut',16.91,z,22.76,z+.13,y,d)
    solid('brut',16.91,z+3.87,22.76,z+4,y,d)
    solid('beton',16.9,z+1.94,21.08,z+2.06,y,d)
    const [l,r]=X(16.9,21.08)
    flight(l,z+.13,r,z+1.94,s>0?y:half,s>0?half:y)
    flight(l,z+2.06,r,z+3.87,s>0?next:half,s>0?half:next)
    pad(21.08,z+.13,22.68,z+3.87,half)
    for(const [dz,h,k] of [[1.86,y,half],[2.14,next,half]]){
      bar('oak',[s*16.9,h+.91,z+dz],[s*21.08,k+.91,z+dz],.035)
    }
    if(i===0||i===2&&s>0)solid('steel',16.9,z+2.06,17,z+3.87,y,1.1)
    if(i<=2)solid('beton',22.76,z,22.91,z+4,y,d)
  }
  for(const zz of [-15.6,0,7,14,21,27,32]){
    const base=s>0?-4.6:-13.65
    for(const t of [15.32,21.77]){
      if(zz>23&&s<0)continue
      layer('structure')
      solid('brut',t-.35,zz,t+.35,zz+.31,base,(s>0?0:zz>=11?-4.5:-9)-base)
    }
  }
}
// South arm, spanning the downhill side on blade-like pilotis.
for(const y of [0,3.9,6.45,9]){
  slab(-22.8,24.4,14.5,y>0&&y<9?33.65:32.2,y,.29,y===9?'gravel':'floor')
}
for(let x=-21.85;x<15;x+=4.04){
  layer('structure')
  rect('beton',x,25,x+.33,28,-13,13)
  rect('brut',x,30.7,x+.42,31.8,-13,13)
}
for(let z=-14;z<32;z+=4.09){
  if(z<.8||z>5)for(let y of [-9,-4.5,0]){
    if(z>24&&y<0||y===-9&&z>=11.4)continue
    layer('structure')
    for(const x of [-21.71,-15.73])rect('brut',x,z,x+.275,z+.31,y,y===0?3.9:4.5)
  }
}
// Pilotis and refectory glazing sit behind the cantilevered bedroom band.
for(const [x,lo,hi,y,h] of [[-22.81,-15.6,11.4,-9,4.22],[-22.81,-15.6,24.4,-4.5,4.22],
  [-22.81,-15.6,24.4,0,3.61],[22.81,-15.6,-6.02,0,3.61],[22.81,-3.98,32.2,0,3.61]]){
  screen(x,lo,hi,y,h,true)
}
screen(32.16,-22.81,-2.5,0,3.61,false)
screen(32.16,-2.5,22.81,0,3.61,false,'strip')
screen(-14.59,-15.6,1.2,0,3.61,true,'Z')
screen(-14.59,1.2,24.4,0,3.61,true,'Z')
screen(14.59,-15.6,8,0,3.61,true,'Z')
screen(14.59,9.3,24.4,0,3.61,true,'Z')
screen(24.53,-14.5,14.5,0,3.61,false,'Z')
for(const x of [-22.81,14.5]){
  const y=x>0?0:-9
  rect('beton',x,-15.6,x+8.31,-15.37,y,3.9-y)
}
rect('brut',-22.8,24.2,-14.5,24.4,-4.5,4.5)
rect('brut',-22.8,11.22,-14.5,11.4,-9,4.5)
rect('beton',-14.65,-15.6,-14.5,11.4,-9,4.32)
for(const [lo,hi] of [[-15.6,-4.82],[-2.78,11.72],[13.31,24.4]])screen(-14.56,lo,hi,-4.5,4.2,true,'wave')
for(const [id,z,w] of [['refectory',-4.82,2.04],['chapter',11.72,1.59]]){
  door(id,-14.57,z,-4.5,w,2.53,true,-1,'glass')
  box('glass',-14.57,-1.15,z+w/2,.035,1.66,w)
}
rect('white',-22.8,11.25,-14.5,11.4,-4.5,4.22)
rect('white',-22.8,-10.65,-16,-10.51,-4.5,4.22)
rect('white',-22.8,-.4,-16.92,-.27,0,3.61)
rect('white',-22.8,14.71,-16.93,14.85,0,3.61)
rect('white',-16.94,4.84,-16.79,7.23,0,3.61)
rect('white',-16.94,8.48,-16.79,14.85,0,3.61)
door('classroom',-16.85,7.23,0,1.25,2.29,true,-1,'birch')
rect('white',-16.94,7.23,-16.79,8.48,2.29,1.32)
layer('ornament')
for(let z=-11.2;z<24;z+=3.21){
  if(z<0||z>5)for(const y of [0,3.9,6.45])for(const x of [-15.11,15.11]){
    box('black',x,y+(y===0?3.5:2.18),z,.161,.074,.817)
    box('lamp',x,y+(y===0?3.46:2.14),z,.119,.031,.74)
  }
}
for(const x of [-20.95,-18.48])for(const z of [-8,-3.95,.22,4.48,8.5]){
  if(z>0&&z<5)continue
  desk(x,z,-4.5,.87,3.18)
  for(const side of [-1,1]){
    box('oak',x+.695*side,-4.04,z,.36,.065,2.92)
    for(const k of [-1.12,1.12])box('black',x+.695*side,-4.28,z+k,.29,.45,.055)
    block(x+.695*side-.18,z-1.46,x+.695*side+.18,z+1.46,-4.5,-3.98)
    for(let i=0;i<4;i++)cyl('linen',x+.25*side,-3.715,z-1.2+i*.8,.127,.1,.018)
  }
  cyl('steel',x,-1.05,z,.012,.012,1.57)
  cyl('white',x,-1.85,z,.065,.285,.18)
  cyl('lamp',x,-1.939,z,.214,.214,.013)
}
for(let i=0;i<4;i++)for(let j=0;j<7;j++){
  chair(-21.75+i*1.39,15.92+j*1.01,-4.5)
  if(i<3&&j<5)chair(-21.74+i*1.51,7.23+j*1.35,0)
}
desk(-19,13.19,-4.5,2.62,.92)
for(const z of [-12.9,-8,-4.1,7.7,12.6,17.4,21.45]){
  if(z<0||z>15){desk(-19.1,z,0,4,.85);for(let i=0;i<4;i++)chair(-20.6+i,z+.72,0)}
  if(z<0)rect('inox',-21.87,z-1.1,-21.03,z+1.1,-9,.9)
  if(z<10)rect('white',-18.55,z-1,-17.69,z+1,-9,.91)
}
{
  const x=-22.59
  for(let i=0;i<2;i++){
    const z=6.9+i*2.88
    box('steel',x,-8.55,z,.43,.83,2.8)
    box('inox',x,-8.102,z,.47,.057,2.816)
    box('white',x,-7.026,z,.33,.711,2.79)
    for(let n=0;n<5;n++)box('black',x+.19,-7.298,z-1.11+n*.54,.043,.034,.258)
  }
  for(const z of [-8,-3.95,8.5])for(let i=0;i<4;i++){
    const x=-21.105
    cyl('inox',x,-3.642,z-1.1+i*.8,.032,.037,.164)
  }
}
box('black',-19.71,1.55,14.62,3.28,1.3,.09)
for(let x=-21;x< -1;x+=4.24){
  desk(x,28.5,0,2.92,1.01)
  for(let i=-1;i<=1;i++)for(const j of [-1,1])chair(x+i*.87,28.5+j*.88,0,j)
  books(x,30.64,0,3.68)
}
for(const x of [1,5,9,13,17,21])books(x,26.8,0,3.61)
for(const x of [2,6,10,14,18]){desk(x,29.73,0,2.77,.76);chair(x,30.4,0)}
for(const z of [4,13.42,19.5]){
  desk(19.9,z,0,2.38,.83)
  for(const x of [19.25,20.54])chair(x,z+.69,0)
}
for(let i=0;i<5;i++){
  const z=-14.4+i*1.68
  rect('white',17.9,z,21.6,z+.13,0,2.24)
  box('birch',19.66,.758,z+.86,1.61,.086,.79)
  chair(19.7,z+.26,0,-1)
}

// In each wing u follows the rhythm of the cells, v points through the loggia.
let count=0
for(const [wing,start,step,n,omit] of [['west',-15.6,2.353,17,[7,8]],['east',-15.6,1.99,24,[6,7,8]],['south',-22.8,2.33125,16,[6,7]]]){
  const south=wing==='south',s=wing==='west'?-1:1
  const p=(u,v)=>south?[u,26.15+v]:[s*(16.86+v),u]
  const end=start+n*step
  for(const y of [3.9,6.45]){
    const h=2.26
    function b(m,u,v,t,w,d,height,solid=false){
      const [x,z]=p(u,v)
      box(m,x,y+t+height/2,z,south?w:d,height,south?d:w)
      if(solid)block(x-(south?w:d)/2,z-(south?d:w)/2,x+(south?w:d)/2,z+(south?d:w)/2,y+t,y+t+height)
    }
    layer('envelope')
    for(let i=0;i<n;i++){
      const u=start+(i+.5)*step,r=step/2
      if(south||!omit.includes(i))b('beton',u-r,3.737,0,.146,7.475,h,true)
      else b('beton',u-r,6.73,0,.146,1.49,h,true)
      if(!omit.includes(i)){
        for(const sign of (i===0?[1]:[-1,1]))b('white',u-r+sign*.076,2.948,.046,.008,5.81,2.21)
        b('oak',u-r+.083,2.95,0,.015,5.81,.062)
      }
      b('beton',u,7.38,0,step,.127,.53,true)
      b('steel',u,7.366,.73,step,.031,.047)
      b('beton',u-r+.091,7.366,.52,.052,.11,.21)
      if(omit.includes(i)){
        b('brut',u,5.92,0,step,.18,h,true)
        if(south){
          b('white',u,0,0,step,.1,.97,true)
          b('frost',u,0,.97,step,.03,1.28)
          b('white',u,4,0,step,.37,.87,true)
          b('inox',u,4,.87,.34,.24,.055)
        }
        continue
      }
      const id='cell-'+String(++count).padStart(3,'0')
      const a=u-r+.16
      const [x,z]=p(a,0)
      door(id,x,z,y,.94,2.08,!south,s,'birch')
      b('white',u-r+.093,0,0,.106,.12,h,true)
      b('white',a+.47,0,2.08,.94,.13,.18)
      b('white',u+.531,0,0,step-1.11,.12,h,true)
      b('black',a+1.052,-.066,1.45,.099,.012,.104)
      // Glazed door opening onto the open-air balcony, independently divided fanlight.
      b('beton',u,5.92,2.07,step,.142,.19)
      b('oak',u-r+1.019,5.92,0,.072,.135,2.07,true)
      const rem=step-1.113,mid=u+.479
      b('glass',mid,5.92,.76,rem,.022,1.31,true)
      b('oak',mid,5.92,0,rem,.1,.76,true)
      b('oak',mid,5.92,.76,rem,.16,.056)
      b(['red','yellow','green','blue'][i%4],u+r-.18,5.91,.826,.208,.114,1.2)
      b('oak',u-r+.114,5.92,0,.077,.14,2.07)
      b('oak',u-r+.55,5.93,0,.87,.135,.027)
      b('brut',u,6.75,-.005,step-.16,1.42,.022)
      layer('ornament')
      const side=u+r-.482
      b('birch',side,3.27,.14,.8,2.055,.255,true)
      b('linen',side,3.27,.395,.786,2.025,.126)
      b(i%2?'book':'blue',side,3.51,.521,.792,1.54,.041)
      b('linen',side,2.52,.514,.571,.35,.102)
      b('oak',side,1.93,0,.81,.45,1.91,true)
      b('birch',side,1.694,.18,.77,.026,1.69)
      b('black',side+.294,1.655,.95,.029,.067,.117)
      b('oak',side+.224,3.37,1.34,.341,1.93,.038)
      b('birch',side+.17,3.37,1.46,.059,1.87,.17)
      b('black',side+.126,3.68,1.411,.114,.166,.064)
      b('lamp',side+.126,3.68,1.452,.09,.13,.017)
      b('birch',side,2.161,.17,.76,.023,1.71)
      b('black',side-.281,2.19,1,.021,.055,.15)
      b('white',u+r-.36,.91,.25,.49,.79,.51,true)
      b('altar',u+r-.36,.91,.74,.54,.79,.111)
      b('inox',u+r-.146,.91,.852,.048,.048,.225)
      b('inox',u+r-.12,.91,1.14,.033,.62,.68)
      b('birch',side,5.45,.72,.84,.72,.057,true)
      for(const d of [5.16,5.72])b('black',side-.36,d,0,.034,.036,.72)
      b('oak',side,4.76,.05,.362,.35,.403,true)
      b('black',side,4.6,.38,.35,.043,.34)
      b('book',side,5.43,.78,.26,.33,.041)
      b('linen',side,5.43,.82,.253,.34,.015)
      b('oak',u+r-.098,3.1,1.22,.043,.58,.041)
      b('oak',u+r-.097,3.1,.95,.043,.046,.74)
      b('lamp',u,1,2.2,.19,.19,.046)
      layer('envelope')
    }
    b('beton',end,3.74,0,.165,7.48,h,true)
    if(!south){
      const lo=start,hi=s>0?24.4:end
      screen(s*14.555,lo,hi,y,h,true,'strip')
      const [x0,x1]=s>0?[14.5,16.9]:[-16.9,-14.5]
      rect('beton',x0,-15.6,x1,-15.4,y,h)
      if(s===1)rect('beton',14.5,32.01,16.9,32.21,y,h)
    }else{
      screen(24.47,-14.5,14.5,y,2.26,false,'strip')
      rect('brut',-22.82,24.4,-22.67,26.15,y,h)
    }
    layer('roof')
    b('beton',(end+start)/2,6.701,2.257,end-start,1.64,.286)
    b('steel',(end+start)/2,7.519,2.267,end-start,.026,.027)
  }
}
if(count!==100)throw Error('Incorrect cell count '+count)
// Parapets hide the horizon on the rooftop promenade.
layer('roof')
for(const x of [-22.72,22.72])rect('beton',x-.09,-15.6,x+.09,32.2,9,1.74)
for(const s of [-1,1]){
  const x=s*14.6
  rect('brut',x-.09,-15.6,x+.09,24.4,9,1.49)
  rect('beton',s<0?-22.8:14.5,-15.61,s<0?-14.5:22.8,-15.42,9,1.74)
}
rect('brut',-14.65,24.37,14.65,24.55,9,1.52)
rect('beton',-22.8,32.02,22.8,32.22,9,1.74)
for(const x of [-19.2,19.5])for(const z of [-8,16,23]){
  cyl('beton',x,9.52,z,.239,.28,1.08)
  cyl('steel',x,10.16,z,.34,.34,.056)
}
// Bridge, rectangular arch and railings.
slab(22.8,-6.47,31.12,-3.53,0,.25,'gravel')
door('entry',22.82,-6.02,0,2.04,2.57,true,-1,'glass')
box('glass',22.82,3.1,-5,.03,1.024,2.04)
for(const z of [-6.4,-3.6]){
  rect('brut',29.92,z-.093,31.12,z+.093,-.25,3.3)
  rail(22.82,z,29.89,z,0,0)
}
box('beton',30.52,3.14,-5,1.2,.18,2.97)
// Conduits forming a cross over the natural hillside, and the atrium.
slab(-5.65,-22.31,-1.96,24.4,-4.5)
slab(-14.51,-5.64,-5.65,14.25,-4.5)
slab(-1.96,.79,14.5,4.53,-4.5)
for(const [x,z,a,b] of [[-5.65,-22.31,-1.96,24.4],[-14.5,-5.64,-5.65,14.25],[-1.96,.79,14.5,4.53]]){
  layer('roof')
  rect('roof',x,z,a,b,-1.27,.22,false)
}
screen(-5.56,-22.3,-5.64,-4.5,3.24,true)
screen(-2.04,-22.3,.79,-4.5,3.24,true)
screen(-5.56,14.25,24.33,-4.5,3.24,true)
screen(-2.04,4.53,24.33,-4.5,3.24,true)
screen(-5.55,-14.5,-5.65,-4.5,3.24,false,'light')
screen(14.16,-14.5,-5.65,-4.5,3.24,false,'light')
for(const z of [.88,4.44])screen(z,-1.96,14.5,-4.5,3.24,false,'light')
rect('brut',14.36,.79,14.52,4.53,-4.5,3.24)
rect('brut',-5.65,24.24,-1.96,24.44,-4.5,3.24)
door('church',-5.4,-22.58,-4.5,3.2,3.15,false,1,'inox')
// Projecting scuppers, end screens and the blank cheeks of the upper loggias.
layer('envelope')
for(const sign of [-1,1]){
  const x=sign*22.84
  rect('brut',x-.09,-15.34,x+.09,sign>0?-14.1:-12.69,0,3.64)
  for(const z of [-15.57,24.38]){
    if(sign>0&&z>0)continue
    for(const y of [4.23,6.78,9.23]){
      box('brut',x,y,z-.28,.59,.22,.71)
      box('black',x,y+.018,z-.64,.38,.119,.02)
    }
  }
}
rect('beton',-22.81,24.36,-22.6,32.2,0,3.9)
rect('brut',-22.86,23.74,-22.17,25.17,-12.1,15.92)
rect('brut',-22.86,31.8,-22.17,32.17,-12.1,15.92)
rect('beton',-22.81,24.36,-22.64,26.06,3.9,5.1)
for(const z of [-19,-12,4,12,20])rect('brut',-4,z,-3.63,z+.55,-10,5.35)
rect('beton',-11,-2.14,-10.51,-1.66,-11,9.74)
for(const x of [-8.1,-7.3,-6.5])cyl('brut',x,-.75,.4,.32,.32,.63)
for(const x of [-13,-8]){
  rect('brut',x,6,x+.33,6.34,-10,8.74)
  rect('brut',x,12,x+.33,12.34,-10,8.74)
  for(const z of [1,8.1])rect('oak',x+.6,z,x+.98,z+2.9,-4.5,.436)
}
// Pyramidal oratory and its square oculus in the courtyard.
slab(7.21,6.91,14.5,12.4,0,.27)
layer('envelope')
rect('brut',7.21,6.91,7.42,12.4,0,3.33)
for(const z of [6.91,12.21])rect('white',7.41,z,14.51,z+.19,0,3.33)
door('oratory',14.55,8,0,1.3,2.42,true,-1,'red')
rect('brut',14.51,8,14.63,9.3,2.42,1.19,false)
rect('altar',8.57,8.93,9.41,10.53,0,.84)
for(const z of [7.95,11.25])for(const x of [10.5,11.55,12.6])rect('oak',x,z-.51,x+.32,z+.51,0,.46)
layer('roof')
const cap=new T.CylinderGeometry(.76,3.885,2.34,4,1,true,Math.PI/4).scale(1.33,1,1).translate(10.86,4.47,9.655)
emit('beton',cap)
const inside=cap.clone();inside.setIndex([...inside.index.array].reverse());inside.computeVertexNormals();emit('white',inside)
box('frost',10.86,5.64,9.655,1.43,.054,1.09)
rect('brut',10.53,9.43,11.26,9.93,-6.3,6.03)
church({box,cyl,emit,layer,T,walk,block,slope})
const round=(_,v)=>typeof v==='number'?Math.round(v*10000)/10000:v
mkdirSync('public/assets/tourette',{recursive:true})
bakeOcclusion(batches)
bakeContact(batches,'public/assets/tourette/commons.png',[0,-4.5,-3.48],0,-5,81.92,true)
bakeContact(batches,'public/assets/tourette/rooms.png',[3.9,6.45,-9],0,9,51.2,true)
writeVisit('public/assets/tourette/convent.bin',batches)
writeFileSync('src/three/tourette/plan.json',JSON.stringify({floors,walls,stairs,doors},round)+'\n')

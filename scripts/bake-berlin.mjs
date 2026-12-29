import {bakeOcclusion} from './tourette-light.mjs'
import {bakeContact} from './fallingwater-contact.mjs'
// Local axes follow the terrace grid. Entrance on +X, sculpture garden to -X.
// Roof, glazing and paving use a shared 1.20 metre module.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mkdirSync,writeFileSync} from 'node:fs'
import {writeVisit} from './write-visit.mjs'
import {art} from './berlin-art.mjs'
import {lower} from './berlin-lower.mjs'
const batches=new Map(),floors=[],walls=[],stairs=[],doors=[]
const walk=(...r)=>floors.push(r)
const block=(...r)=>walls.push(r)
function slope(x,z,a,b,lo,hi,alongZ=true){stairs.push([x,z,a,b,lo,hi,+alongZ])}
let group='structure',seed=1968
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
    if(mat==='paintings'){u=g.attributes.uv.getX(i);w=g.attributes.uv.getY(i)}
    if(mat==='oak'){const horizontal=u;u=w*.41;w=horizontal*.74+Math.floor(shift*94)*.31}
    if(mat==='tinos'){u*=.78;w*=.40}
    const underside=Math.abs(x)<=32.45&&Math.abs(z)<=32.45&&y>-.01&&y<=8.49
    let ao=1
    if(underside)ao*=.59+.40*T.MathUtils.smoothstep(Math.max(Math.abs(x),Math.abs(z)),17,32.4)
    if(ny<-.7)ao*=.80
    if(y<-.03&&x> -55.32&&Math.abs(z)<40&&mat!=='glass')ao*=1.24
    if(Math.abs(ny)<.7)ao*=1-.28*Math.exp(-Math.min(Math.abs(y),Math.abs(y+5.6))*5)
    v.push(x,y,z,nx,ny,nz,u,w,Math.min(1,f*ao*(1-shift)))
  }
  if(g.index)for(const j of g.index.array)indices.push(base+j)
  else for(let j=0;j<p.count;j++)indices.push(base+j)
  g.dispose()
}
function box(m,x,y,z,w,h,d,r=0,a=0,f=1){
  if(!(Math.min(w,h,d)>0))throw Error([m,x,y,z,w,h,d])
  const seg=s=>Math.min(66,Math.ceil(s/(Math.max(w,h,d)>3?2.85:3)))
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

// The terrace turns around the garden, with recessed steps to the east.
function surface(x,z,a,b,y=0,m='granite'){
  rect(m,x,z,a,b,y-.145,.145,false)
  walk(x,z,a,b,y)
}
layer('structure')
surface(-55.35,-39.6,-25.2,54)
surface(-48.6,-50.4,54,-39.6)
surface(-25.2,-39.6,54,-25.2)
surface(-25.2,25.2,54,43.2)
surface(-25.2,43.2,16.8,54)
surface(25.2,-25.2,50.4,25.2)
for(const s of [-1,1])surface(50.4,s<0?-25.2:18,54,s<0?-18:25.2)
surface(-25.2,-25.2,11.4,25.2,0,'polished')
surface(16.2,-25.2,25.2,25.2,0,'polished')
for(const [z,b] of [[-25.2,-17.4],[-10.8,10.8],[17.4,25.2]])surface(11.4,z,16.2,b,0,'polished')
function steps(x,z,a,b,y,top,n,along=false){
  slope(x,z,a,b,y,top,along)
  const dz=(b-z)/(along?n:1),dx=(a-x)/(along?1:n)
  for(let i=0;i<n;i++){
    const u=x+(along?0:dx*i),v=z+(along?dz*i:0),h=y+(top-y)*(i+.5)/n
    box('granite',u+dx/2,h-.118,v+dz/2,dx,.236,dz)
    box('grip',along?u+dx/2:top>y?u+.04:u+dx-.04,h+.001,along?(top>y?v+.04:v+dz-.04):v+dz/2,along?dx:.021,.003,along?.021:dz)
  }
}
steps(50.4,-18,54,18,0,-1.05,7)
walk(54,-18,61,18,-1.05)
for(const s of [-1,1])box('granite',52.2,-.58,s*18.06,3.6,1.16,.144)
for(const [x,z,a,b] of [[-74.4,-38.4,-64.8,-34.8],[-60,-31.2,-57.6,-28.8],[-70.8,-24,-61.2,-19.2],[-64.8,-19.2,-58.8,-15.6],[-61.2,-15.6,-58.8,-10.8],[-64.8,10.8,-60,14.4],[-66,14.4,-58.8,19.2],[-70.8,19.2,-66,24],[-74.4,28.8,-70.8,45.6],[-63.6,28.8,-57.6,42],[-67.2,34.8,-63.6,45.6],[-63.6,42,-57.6,48]])block(x,z,a,b,-5.6,-4.9)
for(const [x,z,a,b] of [[-55.4,-39.95,-48.52,-39.56],[-48.65,-50.39,54,-50.1],[53.72,-50.4,54,-18],[53.72,18,54,43.2],[16.8,42.96,54,43.21],[16.6,43.2,16.8,54],[-55.5,53.79,16.8,54],[-48.6,-50.4,-48.35,-39.6]]){
  rect('granite',x,z,a,b,-5.75,5.75,false)
  rect('granite',x,z,a,b,0,.26)
}
for(const [x,z] of [[23.4,-46.2],[49.2,-44.4],[45,-29.4],[40.8,27]]){
  block(x-.29,z-.29,x+.29,z+.29,0,3)
  box('earth',x,.004,z,3.54,.009,3.54)
  for(let i=-19;i<=19;i++){
    if(Math.abs(i)<6)for(const d of [-1,1])box('grip',x+i*.09,.016,z+d*1.17,.064,.022,1.22)
    else box('grip',x+i*.09,.016,z,.064,.022,3.54)
  }
}
for(const z of [-32.4,32.4])for(let x=-32.4;x<=32.4;x+=7.2){
  cyl('steel',x,.004,z,.11,.11,.01)
  cyl('lamp',x,.011,z,.075,.075,.007)
}
// Cast iron maintenance covers and flush lights in the public terrace.
for(const [x,z,r] of [[-43.2,45.6,.295],[-42,40.8,.34],[-38.4,39.6,.34],[-36,36,.25],[-31.2,39.6,.23],[31.2,39.6,.23]]){
  cyl('steel',x,.006,z,r,r,.009)
  cyl('chrome',x,.011,z,r-.023,r-.023,.004)
  cyl('grip',x,.014,z,r-.04,r-.04,.006)
  for(let i=0;i<8;i++){
    const a=2*Math.PI*i/8
    cyl('black',x+(r-.031)*Math.cos(a),.017,z+(r-.031)*Math.sin(a),.009,.009,.005)
  }
}
// Western court, reflecting pool and a continuous granite boundary.
layer('site')
surface(-75.36,-39.6,-55.35,54,-5.6)
for(const [x,z,a,b] of [[-75.86,-39.94,-75.36,54.2],[-75.36,-39.94,-55.35,-39.57],[-75.4,53.64,-55.35,54.12],[-55.59,39.6,-55.36,54]]){
  rect('granite',x,z,a,b,-5.8,6.04)
  rect('black',x,z,a,b,.24,.055,false)
}
rect('granite',-55.59,-39.6,-55.35,54,0,.28)
rect('pond',-73.8,-11.4,-69,11.4,-5.598,.028)
block(-73.81,-11.41,-68.99,11.41,-5.6,-5.18)
for(const x of [-73.8,-69])box('granite',x,-5.55,0,.15,.12,22.94)
for(const z of [-11.4,11.4])box('granite',-71.4,-5.55,z,4.87,.12,.15)
layer('structure')
// Two reflected stairs. The first run starts on the west side of each spine.
for(const s of [-1,1]){
  const ext=(l,h)=>s===1?[l,h]:[-h,-l]
  const [a,b]=ext(10.8,15.3)
  steps(11.4,a,13.8,b,s<0?-2.8:0,s<0?0:-2.8,16,true)
  steps(13.8,a,16.2,b,s<0?-2.8:-5.6,s<0?-5.6:-2.8,16,true)
  const [u,v]=ext(15.3,17.4)
  surface(11.4,u,16.2,v,-2.8,'polished')
  for(const [x,lo,hi,y,h] of [[11.36,10.8,17.4,-5.6,6.5],[16.16,10.8,17.4,-5.6,6.5],[13.74,10.72,15.3,-5.6,6.5]]){
    const [z,q]=ext(lo,hi)
    block(x,z,x+.105,q,y,y+h)
  }
  rect('plaster',11.4,u,16.2,v,-5.6,2.64)
  const [d,e]=ext(17.27,17.4)
  rect('plaster',11.4,d,16.2,e,-5.6,5.6)
  // Line the opening down to the underside of the plenum.
  for(const x of [11.36,16.24])box('plaster',x,-.83,s*14.1,.089,1.4,6.6)
  box('plaster',13.8,-.81,s*10.78,4.84,1.381,.044)
  box('steel',13.8,-.105,s*13.04,.061,.16,4.59)
  // Back the two flights with sloped soffits, keeping the landing clear.
  const pitch=Math.atan2(2.8,4.5),run=Math.hypot(2.8,4.5)
  for(const [x,y,dir] of [[12.6,-1.64,1],[15,-4.44,-1]]){
    emit('plaster',new T.BoxGeometry(2.394,.20,run).rotateX(s*dir*pitch).translate(x,y,s*13.05))
  }
  box('rail',13.8,.484,s*13.05,.046,.91,4.48)
  // Chrome rail returns and black uprights above stone parapets.
  for(const x of [11.47,13.8,16.13]){
    const end=x===13.8?15.3:17.3
    box('steel',x,1.01,s*(end+10.66)/2,.072,.064,end-10.66)
    for(let i=0;i<5;i++){
      const z=10.82+(end-10.82)*i/4
      const h=x===13.8?Math.max(0,z-10.8)*2.8/4.5:0
      box('steel',x,(1-h)/2,s*z,.048,1.01+h,.048)
    }
  }
  for(const [x,z,w,t] of [[11.47,14.1,.074,6.5],[16.13,14.1,.074,6.5],[13.8,17.31,4.68,.074],[15,10.86,2.3,.074]]){
    box('rail',x,.484,s*z,w,.91,t)
    box('steel',x,1.01,s*z,w,.064,t)
  }
  block(13.78,s*10.86-.046,16.2,s*10.86+.046,0,1.02)
  block(11.4,s*17.31-.04,16.2,s*17.31+.04,0,1)
  for(const x of [11.51,13.72,13.89,16.1]){
    const y=x<13.8?0:-5.6
    bar('chrome',[x,y+.92,s*10.8],[x,-1.88,s*15.3],.038)
    for(let j=0;j<=4;j++){
      const t=j/4,h=y*(1-t)-2.8*t
      box('steel',x,h+.4,s*(10.8+4.5*t),.042,1.13,.042)
    }
  }
  // Upper hall marble service shafts with bookmatched panels.
  for(const [x,z,w,d] of [[-12.6,12.6,6.54,1.81],[9,19.8,3.55,3.56]]){
    rect('tinos',x-w/2,s*z-d/2,x+w/2,s*z+d/2,0,8.35)
    for(let i=0;i<8;i++)box('joint',x,i*1.05,s*z,w+.01,.013,d+.01)
    for(let i=1;i<Math.round(w/1.65);i++)box('joint',x-w/2+w*i/Math.round(w/1.65),4.19,s*z,.012,8.34,d+.008)
  }
  layer('envelope')
  // Independent oak screens, expressed as vertical veneer panels. Photograph
  // 10 (S. Menges) shows the tall return, low bench and black shadow joint.
  for(const x of [6,10.8]){
    const h=x===6?3.58:2.65
    for(let i=0;i<8;i++){
      const z=s*(10.125+i*1.05)
      box('oak',x,.031+h/2,z,.113,h,1.044)
    }
    const [p,q]=ext(9.6,18)
    block(x-.057,p,x+.057,q,0,h)
    box('walnut',x,.021,s*13.8,.097,.042,8.4)
    box('oak',x,h+.036,s*13.8,.122,.01,8.4)
  }
  for(const d of [6.9,9.9])box('oak',d,1.33,s*16.99,1.78,2.66,.071)
  era('dca')
  if(s<0){
    box('steel',8.4,1.18,s*18,4.8,2.36,.15)
    for(const x of [8.52,9.48])box('chrome',x,1.13,s*18.09,.946,2.27,.039)
  }else box('oak',8.4,1.32,s*18,4.8,2.64,.15)
  era('mies')
  box('oak',8.4,1.32,s*18,4.8,2.64,.15)
  era()
  for(let i=0;i<10;i++){
    const x=6.54+1.08*i
    box('oak',x,1.816,s*17.73,1.074,3.54,.095)
  }
  rect('walnut',6,s*17.73-.044,16.8,s*17.73+.044,0,3.52)
  layer('ornament')
  rect('oak',5.39,s*13.8-2.36,5.91,s*13.8+2.36,.039,.368)
  box('oak',5.65,.438,s*13.8,.63,.057,4.76,.009)
  box('walnut',5.65,.021,s*13.8,.43,.042,4.6)
  rect('oak',6.9,s*10.28-.37,9.9,s*10.28+.37,0,.99)
  box('leather',8.4,1.017,s*10.28,3.09,.064,.86,.019)
  for(let i=0;i<30;i++)box('walnut',6.98+i*.098,.52,s*10.28-s*.38,.015,.94,.045)
  era('dca')
  for(const x of [7.28,8.12,8.96]){
    box('black',x,1.21,s*10.27,.043,.31,.06)
    box('steel',x,1.42,s*10.27,.51,.285,.041,.018)
  }
  era('mies')
  // An indicative cloak rail and open timber hangers behind the oak counter.
  for(const u of [7.18,9.62])box('chrome',u,1.34,s*10.56,.04,2.63,.045)
  box('chrome',8.4,2.64,s*10.56,2.52,.04,.044)
  for(let i=0;i<17;i++){
    const x=7.32+i*.134,z=s*10.54
    bar('chrome',[x,2.65,z],[x,2.47,z],.008)
    for(const sign of [-1,1])bar('walnut',[x,2.47,z],[x+sign*.085,2.33,z+sign*.206],.016)
    bar('oak',[x-.085,2.33,z-.206],[x+.085,2.33,z+.206],.011)
  }
  era()
  layer('structure')
}

// Entrance thresholds, continuous drainage, paired stainless trim strips.
for(const s of [-1,1])for(const rot of [true,false]){
  const rail=(m,u,y,w,h,t,d)=>box(m,rot?s*d:u,y,rot?u:s*d,rot?t:w,h,rot?w:t)
  rail('black',0,.003,50.9,.005,.235,25.44)
  for(let i=0;i<6;i++)rail('steel',0,.008,50.88,.008,.016,25.35+i*.035)
  rail('chrome',0,.015,50.4,.025,.023,25.306)
  for(let i=-7;i<=7;i++){
    for(const k of [-1,1])rail('steel',3.6*i+.057*k,4.2,.018,8.35,.025,25.376)
    for(const y of [.23,2.64,2.96,8.19])rail('chrome',3.6*i,y,.023,.023,.01,25.39)
  }
}
layer('roof')
for(const s of [-1,1])for(const x of [-32.44,32.44]){
  box('steel',x,10.22,s*32.44,.137,.055,.137)
  cyl('chrome',x,10.83,s*32.44,.008,.016,1.21)
}
// Eight welded, tapered cruciform columns. The roof bears on a compact pin.
layer('structure')
function column(x,z){
  block(x-.445,z-.445,x+.445,z+.445,0,8.4)
  for(const a of [0,Math.PI/2]){
    for(const k of [-1,0,1]){
      const g=new T.BoxGeometry(k?.043:.92,8.22,k?.28:.052,1,6,1)
      const p=g.attributes.position
      for(let i=0;i<p.count;i++){
        const w=.99-(p.getY(i)+4.11)*.033
        p.setX(i,(p.getX(i)+.46*k)*w)
        p.setZ(i,p.getZ(i)*(k?w:1))
      }
      g.computeVertexNormals()
      emit('steel',g.rotateY(a).translate(x,4.11,z))
    }
    box('steel',x,8.232,z,.71,.041,.217,0,a)
  }
  cyl('steel',x,8.298,z,.12,.143,.092)
  box('steel',x,8.369,z,.38,.064,.38)
}
for(const c of [-32.4,32.4])for(const a of [-14.4,14.4]){column(a,c);column(c,a)}
layer('roof')
// Keep the weathering surface above the top flange even at aerial depth.
box('membrane',0,10.205,0,64.46,.126,64.46)
for(let i=-9;i<=9;i++){
  const p=i*3.6
  for(const rot of [false,true]){
    const beam=(m,y,h,w,length)=>box(m,rot?p:0,y,rot?0:p,rot?w:length,h,rot?length:w)
    beam('steel',9.3,1.76,.036,64.88)
    beam('flange',8.429,.058,.329,64.88)
    beam('steel',10.16,.098,.324,64.94)
    if(Math.abs(i)===9){
      beam('fascia',9.286,1.67,.07,64.88)
      beam('chrome',10.14,.017,.19,64.96)
      beam('steel',10.03,.036,.13,64.94)
      beam('black',10.21,.026,.354,64.99)
    }
  }
  for(const d of [-1,1]){
    box('steel',p,9.3,d*32.5,.034,1.75,.152)
    box('steel',d*32.5,9.3,p,.152,1.75,.034)
  }
}
for(let i=-9;i<9;i++)for(let j=-9;j<9;j++){
  const x=i*3.6+1.8,z=j*3.6+1.8
  if(Math.abs(x)<25&&Math.abs(z)<25){
    // Each bay has a dark recessed ventilation grille and four flush fixtures.
    box('lightwell',x,8.677,z,3.29,.041,3.29)
    for(const k of [-1,1])box('track',x,8.606,z+k*1.49,3.16,.045,.048)
    for(const dx of [-.9,.9])for(const dz of [-.9,.9]){
      cyl('black',x+dx,8.561,z+dz,.126,.118,.181)
      cyl('track',x+dx,8.474,z+dz,.112,.12,.021)
      cyl('lamp',x+dx,8.452,z+dz,.077,.089,.027)
    }
  }else if((i+j)%2===0){
    cyl('black',x,8.67,z,.22,.21,.31)
    cyl('lamp',x,8.51,z,.188,.188,.025)
  }
}
// 14 panes above the transom, with secondary divisions at entrance level.
layer('envelope')
for(const eastWest of [true,false])for(const s of [-1,1]){
  const face=(m,u,y,w,h,t,d=0)=>box(m,eastWest?s*(25.2+d):u,y,eastWest?u:s*(25.2+d),eastWest?t:w,h,eastWest?w:t)
  const threshold=(u,v)=>eastWest?block(s*25.2-.064,u,s*25.2+.064,v,0,8.4):block(u,s*25.2-.064,v,s*25.2+.064,0,8.4)
  for(let i=-7;i<=7;i++){
    const u=i*3.6
    face('black',u,4.2,.085,8.4,.267)
    // Three movement posts per side. The joint detail and positions are
    // diagrammatic. Both states retain Mies's 3.60 m glass rhythm.
    if(i===-4||i===0||i===4){
      era('mies')
      face('steel',u,4.2,.146,8.4,.046,.138)
      era('dca')
      face('black',u,4.2,.155,8.4,.033,.14)
      for(const side of [-1,1]){
        face('steel',u+side*.043,4.2,.069,8.4,.046,.138)
        face('flange',u+side*.012,4.2,.006,8.4,.019,.159)
      }
      era()
    }else face('steel',u,4.2,.146,8.4,.046,.138)
    if(i===7)continue
    const c=u+1.8,entry=eastWest&&s>0&&Math.abs(Math.abs(c)-5.4)<.01
    face('glass',c,5.6,3.54,5.538,.016)
    face('black',c,2.8,3.6,.096,.217)
    face('steel',c,8.33,3.6,.14,.185)
    if(!entry){
      face('glass',c,1.39,3.56,2.72,.016)
      face('black',c,.067,3.6,.134,.185)
      face('black',c,1.4,.043,2.8,.086)
      threshold(u,u+3.6)
    }else{
      // Revolving entrance with fixed drum and stainless steel canopy.
      const x=24.05
      doors.push({x,z:c})
      cyl('steel',x,2.663,c,1.174,1.174,.166)
      cyl('lamp',x,2.572,c,.84,.84,.018)
      cyl('grip',x,.006,c,1.171,1.171,.012)
      for(const k of [-1,1]){
        for(let l=-6;l<6;l++){
          const a=(l+.5)*Math.PI/24
          box('glass',x+1.14*Math.sin(a),1.31,c+k*1.14*Math.cos(a),.154,2.55,.023,0,k*a)
          for(const y of [.07,2.54])box('steel',x+1.14*Math.sin(a),y,c+k*1.14*Math.cos(a),.154,.071,.061,0,k*a)
        }
        for(const v of [-1,1])box('steel',x+.807*v,1.32,c+k*.807,.058,2.64,.058)
        face('glass',c+k*1.31,1.38,.95,2.76,.018)
        face('black',c+k*.83,1.38,.056,2.76,.129)
        box('steel',24.98,1.38,c+k*.82,.36,2.76,.06)
        threshold(c+k*1.306-.48,c+k*1.306+.48)
      }
    }
  }
}
const tools={T,emit,era,layer,box,cyl,bar,rect,block,walk}
lower(tools)
art(tools)
const round=(_,v)=>typeof v==='number'?Math.round(v*10000)/10000:v
mkdirSync('public/assets/berlin',{recursive:true})
// Bake against common geometry and each period separately. Reuse shared
// buffers for export, without shadowing books with the historical crates.
const forPeriod=tag=>[...batches.values()].filter(b=>!b.layer.includes('_')||b.layer.startsWith(tag+'_'))
  .map(b=>({...b,layer:b.layer.replace(/^(mies|dca)_/,'')}))
const restored=forPeriod('dca'),original=forPeriod('mies')
const light=groups=>bakeOcclusion(groups,{res:5,X:746,Y:110,Z:606,originX:401,originY:43,originZ:297})
const commonBuffers=new Set(restored.map(b=>b.vertices))
light(original.map(b=>commonBuffers.has(b.vertices)?{...b,vertices:b.vertices.slice()}:b))
light(restored)
bakeContact(restored,'public/assets/berlin/contact.png',[0,-5.6,-2.8],-6,0,146,true)
writeVisit('public/assets/berlin/gallery.bin',batches)
writeFileSync('src/three/berlin/plan.json',JSON.stringify({floors,walls,stairs,doors},round)+'\n')

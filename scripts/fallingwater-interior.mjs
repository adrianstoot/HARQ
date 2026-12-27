// Interior study based on HABS PA-5346 sheets 4–6, photo inventory 43–52
// and https://fallingwater.org/preservation-history/ (walnut, cloth, steel).
// Dimensions in metres. Objects are interpretations for the walkthrough.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Floor, xMin, zMin, xMax, zMax. Shared by baking and walk collision checks.
export const obstacles = [
  [0,-5.22,-3.95,-3.3,-1.62],       // natural hearth
  [0,-5.49,-1.12,-4.53,1.52],       // west banquette
  [0,-4.85,5.49,.78,6.43],          // window seat
  [0,-3.23,4.14,-1.46,4.98],
  [0,-4.76,2.4,-3.9,3.37],
  [0,-2.61,2.3,-1.66,3.19],
  [0,-4.23,-6.8,-1.56,-4.38],       // dining
  [0,-8.51,-8.85,-7.83,-4.73],
  [0,-7.83,-8.85,-5.56,-8.21],
  [0,-6.03,-5.64,-5.32,-4.58],
  [1,-2.73,-4.21,-.68,-2.06],       // master
  [1,-8.51,-8.25,-6.5,-7.12],
  [1,3.17,-3.07,5.12,-2.01],
  [2,-8.53,-8.52,-6.35,-7.02],
  [2,-6.07,-8.48,-5.38,-6.61]
]
const pi=Math.PI
export function interiors(emit) {
  let seed=412
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const put=(mat,geometry,x,y,z,rx=0,ry=0,rz=0)=>
    emit(mat,geometry.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z))
  function box(mat,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
    const g=r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d)
    if(mat==='wood'){
      // Match the grain to the long axis of each walnut panel.
      const {position:p,normal:n,uv}=g.attributes
      for(let i=0;i<p.count;i++){
        const side=Math.abs(n.getX(i))>.5,top=Math.abs(n.getY(i))>.5
        let u=side?p.getZ(i):p.getX(i),v=top?p.getZ(i):p.getY(i)
        if((top?d:h)>(side?d:w))[u,v]=[v,u]
        uv.setXY(i,u*1.35+x,v*1.35+y+z)
      }
    }
    put(mat,g,x,y,z,rx,ry,rz)
  }
  const cylinder=(mat,x,y,z,rt,rb,h,rx=0,rz=0)=>
    put(mat,new T.CylinderGeometry(rt,rb,h,20),x,y,z,rx,0,rz)
  const oval=(mat,x,y,z,a,b,c,rot=0)=>
    put(mat,new T.SphereGeometry(1,16,10).scale(a,b,c),x,y,z,0,0,rot)
  const pot=(mat,x,y,z,profile)=>
    put(mat,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),24),x,y,z)
  function foliage(x,y,z,scale=1){
    pot('book',x,y,z,[[.064,0],[.115,.151],[.115,.172],[.103,.172],[.103,.149]])
    cylinder('wood',x,y+.152,z,.103,.105,.009)
    for(let i=0;i<18;i++){
      const a=i*2.4,s=Math.sin(a),c=Math.cos(a),r=(.11+.18*rand())*scale
      const h=(.21+.22*rand())*scale
      const g=new T.PlaneGeometry(1,1,2,7)
      const p=g.attributes.position
      for(let j=0;j<p.count;j++){
        const t=p.getY(j)+.5
        const k=p.getX(j)*.075*scale*(.01+Math.sin(pi*t*t))
        p.setXYZ(j,s*r*t+c*k, h*(t+.25*Math.sin(t*pi))-Math.abs(k)*.49,c*r*t-s*k)
      }
      g.computeVertexNormals()
      // Both leaf faces visible when the camera drops to seat height.
      const ids=Array.from(g.index.array)
      g.setIndex([...ids,...ids.reverse()])
      put('green',g,x,y+.155,z)
    }
  }
  function lamp(x,y,z) {
    cylinder('brass',x,y+.012,z,.1,.11,.024)
    cylinder('brass',x,y+.156,z,.012,.014,.278)
    cylinder('glow',x,y+.34,z,.128,.173,.172)
    cylinder('brass',x,y+.432,z,.018,.02,.026)
  }
  function books(x,y,z,count) {
    const cloth=['red','leather','blue','cream','green','book','wood']
    for(let i=0;i<count;i++){
      const w=.026+rand()*.035,h=.18+rand()*.10
      const color=cloth[Math.floor(rand()*cloth.length)]
      box(color,x+w/2,y+h/2,z,w,h,.176)
      box('brass',x+w/2,y+h*.8,z+.089,w*.75,.007,.003)
      x+=w+.003
    }
  }

  // The fieldstone protrudes through the floor, with the asymmetrical wine
  // kettle turned into the room on a horizontal arm.
  // A single, low outcrop with a tilted fractured face and weathered arrises.
  const hearth=new T.PlaneGeometry(1.96,2.34,36,45).rotateX(-pi/2)
  const face=hearth.attributes.position
  for(let i=0;i<face.count;i++){
    const u=face.getX(i),v=face.getZ(i)
    const edge=Math.max(Math.abs(u+.09*v)-.73,Math.abs(v+.1*u)-.95,
      Math.abs(u*.83+v*.49)-.84,Math.abs(u-.76*v)-1.04)
    const fracture=Math.abs(Math.sin(v*5.2+u*.96+.24*Math.cos(10*u+v)))
    const skin=.018*Math.sin(10*u+2*v)+.008*Math.cos(33*v-6*u)+.003*Math.sin(54*u+12*v)
    const crown=.172-.105*u+.043*Math.sin(6*v+u)+skin-.03*Math.exp(-fracture*13)
    face.setXYZ(i,u,Math.min(crown,.109-2.1*edge+skin*3),v)
  }
  hearth.computeVertexNormals()
  put('rock',hearth,-4.18,0,-2.82)
  cylinder('black',-4.9,.78,-1.92,.025,.025,1.5)
  cylinder('black',-4.59,.67,-1.92,.02,.02,.66,0,pi/2)
  const kettleX=-4.25, kettleZ=-1.92
  pot('red',kettleX,.318,kettleZ,[
    [.005,0],[.12,.025],[.223,.105],[.285,.21],[.301,.302],[.278,.41],
    [.237,.492],[.221,.53],[.232,.548],[.214,.548],[.204,.522],[.248,.402],[.25,.25],[.01,.04]
  ])
  cylinder('black',kettleX,.848,kettleZ,.205,.205,.009)
  put('brass',new T.TorusGeometry(.221,.007,8,32),kettleX,.865,kettleZ,pi/2)
  for(const s of [-1,1]){
    oval('bronze',kettleX,.645,kettleZ+s*.295,.06,.06,.024)
    box('black',-4.51,.64,kettleZ+s*.315,.54,.028,.018)
  }
  box('black',-4.77,.64,kettleZ,.02,.028,.65)
  for(const z of [-3.4,-2.48]){
    box('black',-5.139,.196,z,.592,.042,.044)
    for(const x of [-5.36,-4.904])box('black',x,.128,z,.041,.251,.041)
    cylinder('brass',-4.904,.311,z,.011,.022,.202)
    oval('brass',-4.904,.416,z,.037,.029,.037)
  }
  for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
    const x=-5.18+(j+i*.5-1)*.139,y=.287+i*.119,z=-2.94+.059*Math.cos(j+3*i)
    cylinder('wood',x,y,z,.076,.067,1.06,pi/2)
    cylinder('book',x,y,z+.531,.064,.064,.006,pi/2)
  }
  for(let j=0;j<3;j++){
    const z=-3.62+j*.058
    cylinder('black',-4.77,.342,z,.011,.013,.666)
    put('brass',new T.TorusGeometry(.026,.006,5,14),-4.77,.686,z,0,pi/2)
  }

  // Low walnut window banquettes, layered seats and zabuton cushions.
  function banquette(x,z,length,n,angle) {
    const add=(m,u,y,v,w,h,d,r=0,a=0)=>
      box(m,x+u*Math.cos(angle)+v*Math.sin(angle),y,z+v*Math.cos(angle)-u*Math.sin(angle),w,h,d,r,a,angle)
    add('wood',0,.142,0,length-.15,.27,.54)
    add('wood',0,.283,0,length,.074,.83,.021)
    add('wood',0,.531,-.37,length,.46,.069,.018)
    add('wood',0,.763,-.39,length,.047,.245,.018)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*length/n
      add('cream',u,.388,.058,length/n-.009,.144,.714,.055)
      add('cream',u,.584,-.241,length/n-.009,.36,.158,.061,-.147)
      // A welt along the leading edge and soft, pinched corners on loose cushions.
      add('book',u,.39,.416,length/n-.075,.005,.005)
      if(i%2===0){
        const cloth=i%4===0?'orange':'red',pitch=-.29+rand()*.14,tilt=rand()*.31-.16
        const clothGeo=new T.BoxGeometry(.423,.417,.108,10,10,3),p=clothGeo.attributes.position
        for(let j=0;j<p.count;j++){
          const a=p.getX(j)/.2115,b=p.getY(j)/.2085,c=p.getZ(j)/.054
          const loft=(1-a*a)*(1-b*b)
          const seam=1-.18*(1-c*c)
          p.setXYZ(j,.2115*a*(1-.09*(1-b*b))*seam,.2085*b*(1-.07*(1-a*a))*seam,
            c*(.035+.084*loft+.003*Math.sin(24*a+8*b)))
        }
        clothGeo.computeVertexNormals()
        const k=u+.118
        put(cloth,clothGeo.rotateZ(tilt),x+k*Math.cos(angle)-.042*Math.sin(angle),.655,
          z-.042*Math.cos(angle)-k*Math.sin(angle),pitch,angle)
      }
    }
  }
  banquette(-2.01,5.976,5.54,6,pi)
  banquette(-4.99,.186,2.52,3,pi/2)
  lamp(.353,.788,6.342)
  foliage(-4.41,.788,6.339,.88)
  foliage(-5.38,.788,-.83,.73)
  function lounge(x,z,angle){
    function p(m,u,y,v,w,h,d,rx=0,r=.015){
      box(m,x+u*Math.cos(angle)+v*Math.sin(angle),y,z+v*Math.cos(angle)-u*Math.sin(angle),w,h,d,r,rx,angle)
    }
    for(const s of [-1,1]){
      p('wood',.329*s,.209,0,.056,.41,.068)
      p('wood',.329*s,.039,-.012,.067,.067,.69)
      p('wood',.329*s,.464,.014,.085,.064,.717)
      p('wood',.329*s,.33,-.286,.049,.594,.06,-.149)
    }
    p('cream',0,.299,.051,.618,.157,.673,-.071,.068)
    p('cream',0,.508,-.266,.625,.56,.163,-.29,.078)
  }
  lounge(-4.29,2.91,.54)
  lounge(-2.14,2.76,-.48)
  box('rug',-2.95,.009,4.196,3.52,.017,2.63)
  // Narrow woven stripes on the selvedges of the flat weave.
  for(const side of [-1,1]){
    for(const [a,w,m] of [[.028,.018,'book'],[.057,.008,'cream'],[.115,.045,'leather'],[.18,.009,'book']]){
      box(m,-2.95+side*(1.76-a),.018,4.196,w,.002,2.609)
      box(m,-2.95,.018,4.196+side*(1.315-a),3.52-2*a-w,.002,w)
    }
    for(let i=0;i<86;i++)box('book',-2.95+side*1.783,.008,2.914+.03*i,.048+rand()*.022,.006,.011)
  }
  box('wood',-2.35,.143,4.56,.946,.278,.426,.022)
  box('wood',-2.35,.307,4.56,1.727,.05,.778,.024)
  box('book',-2.681,.355,4.64,.261,.046,.319,0,0,.31)
  box('cream',-2.676,.38,4.64,.215,.007,.257,0,0,.31)
  pot('blue',-1.998,.333,4.46,[[.045,0],[.123,.013],[.176,.068],[.17,.071],[.093,.027],[.002,.021]])

  function chair(x,z,rot,y=0){
    function p(m,u,h,v,w,t,d,r=0){
      box(m,x+u*Math.cos(rot)+v*Math.sin(rot),y+h,z+v*Math.cos(rot)-u*Math.sin(rot),w,t,d,r,0,rot)
    }
    for(const a of [-1,1])for(const b of [-1,1]){
      const h=b===-1?.79:.398
      p('wood',a*.197,h/2,b*.187,.04,h,.04)
    }
    p('wood',0,.392,0,.473,.06,.456,.016)
    p('orange',0,.448,.021,.444,.063,.425,.025)
    p('wood',0,.728,-.189,.476,.135,.044,.017)
  }
  // Drop-leaf table and the buffet with stacked cantilevered shelves.
  box('wood',-2.85,.389,-6.414,2.14,.778,.52)
  box('wood',-2.85,.797,-6.414,2.19,.042,.551,.017)
  for(const x of [-3.6,-2.86,-2.12])for(let i=0;i<4;i++){
    box('wood',x,.135+i*.176,-6.14,.721,.162,.034,.013)
    box('brass',x,.142+i*.176,-6.114,.126,.015,.022)
  }
  for(const h of [1.209,1.56,1.911])box('wood',-2.85,h,-6.396,2.24,.037,.39,.01)
  books(-3.78,1.229,-6.34,14)
  books(-3.14,1.58,-6.34,20)
  pot('green',-2.25,1.228,-6.37,[[.06,0],[.104,.094],[.04,.216],[.038,.251],[.03,.251],[.027,.149]])
  for(let i=0;i<5;i++){
    const h=.823+i*.017
    pot('cream',-3.54,h,-6.367,[[.072,0],[.139,.023],[.14,.027],[.038,.013],[.001,.013]])
  }
  pot('blue',-2.048,.82,-6.35,[[.057,0],[.122,.092],[.102,.182],[.036,.259],[.039,.318],[.03,.318],[.025,.252]])
  foliage(-3.701,1.579,-6.351,.58)
  box('wood',-2.85,.739,-5.24,1.04,.063,1.83,.023)
  box('wood',-2.85,.348,-4.732,.721,.693,.088)
  for(const z of [-5.71,-4.869]){
    chair(-3.62,z,pi/2)
    chair(-2.08,z,-pi/2)
  }
  pot('green',-2.837,.772,-5.24,[[.071,0],[.167,.036],[.181,.077],[.174,.081],[.115,.037],[.002,.021]])
  for(let i=0;i<7;i++){
    const a=pi*i/3
    oval(i%3===0?'red':'orange',-2.837+(i===6?0:.095*Math.cos(a)),i===6?.896:.855,
      -5.24+(i===6?0:.095*Math.sin(a)),.044,.045,.045)
  }
  // Kitchen counters, tiled storage fronts, sink and range.
  for(let i=0;i<6;i++){
    const z=-8.427+i*.634
    box('cream',-8.132,.424,z,.583,.848,.62)
    box('brass',-7.829,.698,z,.025,.031,.218)
    box('cream',-8.222,1.819,z,.377,.698,.62)
    box('brass',-8.022,1.56,z,.026,.097,.022)
  }
  box('black',-8.146,.871,-6.839,.639,.044,3.825)
  box('cream',-6.713,.42,-8.545,2.21,.84,.586)
  box('black',-6.713,.865,-8.545,2.247,.05,.596)
  box('brass',-6.67,.898,-8.494,.754,.024,.414,.011)
  box('black',-6.67,.911,-8.494,.714,.012,.374)
  cylinder('brass',-6.67,1.064,-8.728,.016,.016,.347)
  cylinder('brass',-6.67,1.231,-8.64,.018,.018,.196,pi/2)
  box('cream',-5.704,.43,-5.076,.646,.86,.956)
  for(const z of [-5.278,-4.869]){
    cylinder('black',-5.68,.884,z,.155,.155,.049)
    for(let i=0;i<5;i++)put('bronze',new T.TorusGeometry(.026+i*.026,.0055,6,24),-5.68,.912,z,pi/2)
    cylinder('black',-5.382,.74,z,.036,.035,.038,0,pi/2)
  }
  box('black',-5.386,.374,-5.076,.023,.47,.74,.011)
  box('brass',-5.33,.603,-5.076,.036,.034,.672,.013)
  for(const z of [-5.371,-4.783])box('brass',-5.36,.603,z,.072,.036,.038)

  function bed(x,z,w,y){
    box('wood',x,y+.128,z,1.85,.252,w-.142)
    box('wood',x,y+.257,z,2.033,.055,w,.022)
    box('wood',x+.998,y+.452,z,.079,.891,w+.062,.024)
    box('cream',x,y+.391,z,1.963,.212,w-.015,.063)
    const spread=new T.PlaneGeometry(1.165,w+.43,19,44).rotateX(-pi/2)
    const p=spread.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getZ(i),excess=Math.max(0,Math.abs(v)-w*.5+.035)
      const drape=.007*Math.cos(21*u+Math.sin(7*v))+.004*Math.sin(12*v-5*u)
      p.setXYZ(i,u,drape-excess+.019*Math.exp(-((u-.505)**2)*720),
        v-Math.sign(v)*excess*(1-.055*Math.cos(32*u)))
    }
    spread.computeVertexNormals()
    put('orange',spread,x-.39,y+.529,z)
    const count=w>1.3?2:1
    for(let i=0;i<count;i++){
      const vz=z+(i-.5*(count-1))*w/count
      box('cream',x+.648,y+.573,vz,.483,.162,w/count-.153,.078,0,.033*i,.092)
      box('book',x+.648,y+.574,vz,.489,.006,w/count-.138,.003,0,.033*i,.092)
    }
    for(const side of [-1,1]){
      box('wood',x+.834,y+.691,z+side*(w*.5-.113),.274,.033,.223,.014)
      cylinder('brass',x+.798,y+.736,z+side*(w*.5-.113),.056,.082,.062)
      cylinder('glow',x+.798,y+.807,z+side*(w*.5-.113),.053,.066,.094)
    }
  }
  bed(-1.741,-3.11,1.911,2.72)
  bed(-7.516,-7.71,1.037,2.72)
  bed(4.086,-2.565,.936,2.72)
  box('wood',-7.412,5.818,-8.055,2.085,.06,.72,.023)
  for(const x of [-8.28,-6.507])box('wood',x,5.451,-8.05,.064,.697,.671)
  chair(-7.41,-7.33,pi,5.1)
  lamp(-8.007,5.849,-8.13)
  for(let i=0;i<4;i++){
    box('wood',-5.731,5.364+.353*i,-7.52,.451,.034,1.689)
  }
  books(-7.49,5.848,-8.269,15)
  for(let j=0;j<3;j++){
    const x=-7.364-.031*j,z=-7.89+.027*j
    box('cream',x,5.85+j*.003,z,.31,.002,.205,0,0,.083*j)
  }
  box('black',-7.401,5.865,-7.812,.162,.012,.013,.005,0,-.21)
  for(let j=0;j<3;j++){
    let z=-8.266
    for(let i=0;i<23;i++){
      const t=.029+.048*rand(),h=.181+.122*rand()
      box(['blue','book','red','cream','green','leather'][Math.floor(rand()*6)],
        -5.801,5.383+j*.353+h/2,z,.254,h,t)
      box('brass',-5.93,5.383+j*.353+h*.81,z,.006,.007,t*.69)
      z+=t+.005
    }
  }
  for(const [x,z] of [[-1.228,-2.814],[1.84,-1.69],[-2.81,-5.14],[-2.46,3.1],[-6.74,-6.032]]){
    cylinder('wood',x,2.248,z,.175,.174,.022)
    cylinder('brass',x,2.226,z,.159,.155,.028)
    cylinder('glow',x,2.2,z,.143,.126,.024)
    put('brass',new T.TorusGeometry(.133,.005,6,28),x,2.191,z,pi/2)
  }
}

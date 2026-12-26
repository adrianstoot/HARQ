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
    put(mat,g,x,y,z,rx,ry,rz)
  }
  const cylinder=(mat,x,y,z,rt,rb,h,rx=0,rz=0)=>
    put(mat,new T.CylinderGeometry(rt,rb,h,20),x,y,z,rx,0,rz)
  const oval=(mat,x,y,z,a,b,c,rot=0)=>
    put(mat,new T.SphereGeometry(1,16,10).scale(a,b,c),x,y,z,0,0,rot)
  const pot=(mat,x,y,z,profile)=>
    put(mat,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),24),x,y,z)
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
  function ledge(x,z,w,d,h,phase){
    const stone=new T.IcosahedronGeometry(1,3),pos=stone.attributes.position
    for(let i=0;i<pos.count;i++){
      const a=pos.getX(i), b=pos.getY(i), c=pos.getZ(i)
      const n=.06*Math.sin(10*a+9*c+phase)+.035*Math.cos(23*c-5*b)
      pos.setXYZ(i,a*w*(1+n),h*(Math.min(.7,b)+n-.16*a),c*d*(1+n))
    }
    stone.computeVertexNormals()
    put('rock',stone,x,.018,z)
  }
  ledge(-4.29,-3.01,.92,.78,.31,.3)
  ledge(-4.33,-2.07,.8,.53,.22,2.7)
  ledge(-3.71,-3.44,.52,.49,.18,1.5)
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
  for(let i=0;i<5;i++){
    cylinder('wood',-4.956+.07*(i%2),.125+i*.081,-2.97,.055,.049,.79,pi/2)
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
      if(i%2===0)add(i%4===0?'orange':'red',u+.133,.618,-.08,.424,.412,.158,.077,-.275)
    }
  }
  banquette(-2.01,5.976,5.54,6,pi)
  banquette(-4.99,.186,2.52,3,pi/2)
  lamp(.353,.788,6.342)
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
  box('wood',-2.85,.739,-5.24,1.04,.063,1.83,.023)
  box('wood',-2.85,.348,-4.732,.721,.693,.088)
  for(const z of [-5.71,-4.869]){
    chair(-3.62,z,pi/2)
    chair(-2.08,z,-pi/2)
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
  for(const z of [-5.278,-4.869])cylinder('black',-5.68,.884,z,.155,.155,.049)

  function bed(x,z,w,y){
    box('wood',x,y+.128,z,1.85,.252,w-.142)
    box('wood',x,y+.257,z,2.033,.055,w,.022)
    box('wood',x+.998,y+.452,z,.079,.891,w+.062,.024)
    box('cream',x,y+.391,z,1.963,.212,w-.015,.063)
    box('orange',x-.39,y+.514,z,1.157,.054,w,.025)
    box('cream',x+.644,y+.56,z,.488,.144,w-.194,.066)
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
  for(const [x,z] of [[-1.228,-2.814],[1.84,-1.69],[-2.81,-5.14],[-2.46,3.1],[-6.74,-6.032]]){
    cylinder('brass',x,2.219,z,.155,.155,.043)
    cylinder('glow',x,2.192,z,.133,.133,.019)
  }
}

// Interior study based on HABS PA-5346 sheets 4–6, photo inventory 43–52
// https://fallingwater.org/learn/preservation-and-collections/preservation-history/
// https://fallingwater.org/fallingwater-from-home/opposites-at-work/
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
  [1,-.20,-1.04,1.49,-.20],
  [1,-.20,-3.03,.44,-2.34],
  [1,.89,-3.03,1.50,-2.20],
  [1,3.17,-3.07,5.12,-2.01],
  [2,-8.53,-8.52,-6.35,-7.02],
  [2,-8.50,-7.68,-8.10,-6.66],
  [1,-3.03,-4.83,-1.11,-4.51],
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
    if(['wood','linen','rust','ochreCloth','rug'].includes(mat)){
      // Local metre UVs keep the weave independent of furniture size.
      // Match the walnut grain to the long axis of each panel.
      const {position:p,normal:n,uv}=g.attributes
      for(let i=0;i<p.count;i++){
        const side=Math.abs(n.getX(i))>.5,top=Math.abs(n.getY(i))>.5
        let u=side?p.getZ(i):p.getX(i),v=top?p.getZ(i):p.getY(i)
        if(mat==='wood'&&(top?d:h)>(side?d:w))[u,v]=[v,u]
        uv.setXY(i,u+x,v+y+z)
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
  // Upholstery is built in seat coordinates (+Y normal to the textile).
  // The sewn perimeter sits between a sprung centre and a relieved boxing.
  // Loose cushions have a pinched seam and a slight diagonal fold.
  function pad(mat,x,y,z,w,h,d,pitch=0,yaw=0,roll=0,loose=false){
    const phase=rand()*6.28, pos=[], uv=[], indices=[], edge=[]
    const radius=Math.min(.056,h*.27,d*.1,w*.1)
    const profile=loose?
      [[.35,-.84],[.67,-.59],[.89,-.29],[1,0],[.9,.27],[.7,.64],[.41,.94]]:
      [[.6,-.95],[.94,-.83],[.99,-.61],[1,0],[.994,.6],[.974,.79],[.93,.89],[.72,.97],[.38,1.01]]
    const rim=loose?3:5
    // Sample corners and the straight portions independently so that a
    // long seat and a small throw cushion retain the same corner radius.
    const contour=[]
    for(let i=0;i<4;i++){
      const sx=i===0||i===3?1:-1, sz=i<2?1:-1
      const cx=(w/2-radius)*sx,cz=(d/2-radius)*sz
      for(let j=0;j<=3;j++){
        const a=i*pi/2+j*pi/6
        contour.push([cx+radius*Math.cos(a),cz+radius*Math.sin(a)])
      }
      for(const f of [.5,0,-.5])contour.push(i%2?[sx*w/2,cz*f]:[cx*f,sz*d/2])
    }
    const stride=contour.length
    profile.forEach(([s,t],k)=>{
      for(let j=0;j<stride;j++){
        const [u,v]=contour[j],a=2*u/w,b=2*v/d
        const curl=Math.sin(6*a+phase)*Math.cos(5*b-phase)
        const crease=Math.exp(-((a*.83-b*.45+.19)**2)*70)
        const X=u*s*(loose?.9+.1*b*b:1)+.002*curl
        const Z=v*s*(loose?.89+.11*a*a:1)-.002*curl
        const Y=t*h/2+(loose?.006:.002)*curl*s+(loose?-.017:.003)*crease*s
        pos.push(X,Y,Z)
        const hem=(1-Math.abs(t))*h*.35
        uv.push(X+a*hem+x,Z+b*hem+z)
        if(k===rim)edge.push(new T.Vector3(X,Y,Z))
        if(k){
          const i=(k-1)*stride+j,n=(k-1)*stride+(j+1)%stride
          indices.push(i,i+stride,n,n,i+stride,n+stride)
        }
      }
    })
    for(const top of [false,true]){
      const centre=pos.length/3,base=top?(profile.length-1)*stride:0
      pos.push(0,(top?.49:-.5)*h,0)
      uv.push(x,z)
      for(let j=0;j<stride;j++){
        const i=base+j,n=base+(j+1)%stride
        if(top)indices.push(centre,n,i)
        else indices.push(centre,i,n)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    g.computeVertexNormals()
    put(mat,g.rotateY(roll),x,y,z,pitch,yaw)
    // A continuous cord follows the actual deformed seam.
    const path=new T.CatmullRomCurve3(edge,true)
    const pipe=new T.TubeGeometry(path,40,loose?.0025:.0034,4,true)
    put('book',pipe.rotateY(roll),x,y,z,pitch,yaw)
  }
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
    cylinder('wood',x,y+.013,z,.096,.11,.026)
    cylinder('brass',x,y+.031,z,.061,.092,.012)
    cylinder('brass',x,y+.166,z,.009,.014,.27)
    pot('glow',x,y,z,[[.048,.273],[.156,.289],[.158,.306],[.125,.413],[.118,.418]])
    for(const [h,r] of [[.29,.155],[.415,.12]]){
      put('brass',new T.TorusGeometry(r,.004,5,28),x,y+h,z,pi/2)
    }
    cylinder('brass',x,y+.419,z,.011,.016,.026)
    cylinder('glow',x,y+.408,z,.116,.116,.005)
    for(const a of [0,pi/3,2*pi/3])box('bronze',x,y+.414,z,.236,.004,.004,0,0,a)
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
    add('black',0,.035,-.054,length-.23,.07,.45)
    add('wood',0,.154,-.054,length-.15,.185,.54)
    add('wood',0,.283,0,length,.074,.83,.021)
    add('wood',0,.531,-.37,length,.46,.069,.018)
    add('wood',0,.763,-.39,length,.047,.245,.018)
    add('book',0,.291,.416,length-.051,.004,.002)
    const cushion=(m,u,y,v,w,h,d,pitch,roll=0,loose=false)=>
      pad(m,x+u*Math.cos(angle)+v*Math.sin(angle),y,z+v*Math.cos(angle)-u*Math.sin(angle),
        w,h,d,pitch,angle,roll,loose)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*length/n
      const lengthPanel=length/n
      add('wood',u,.159,.229,lengthPanel-.066,.145,.026,.008)
      add('wood',u,.217,.254,.19,.014,.032,.006)
      cushion('linen',u,.39,.054,lengthPanel-.012,.15,.707,-.012)
      cushion('linen',u,.611,-.239,lengthPanel-.013,.173,.335,pi/2-.133)
      if(i%2===0||i===n-1){
        const cloth=i%4===0?'ochreCloth':'rust',pitch=pi/2-.36+rand()*.15,tilt=rand()*.38-.19
        cushion(cloth,u+(i===0?-.15:.11),.659,-.023,.435,.229,.426,pitch,tilt,true)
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
    p('wood',0,.203,0,.62,.045,.58,-.071,.01)
    p('wood',0,.508,-.34,.62,.491,.035,-.29,.01)
    pad('linen',x+.051*Math.sin(angle),.299,z+.051*Math.cos(angle),.618,.157,.673,-.071,angle)
    pad('linen',x-.255*Math.sin(angle),.555,z-.255*Math.cos(angle),.625,.163,.496,pi/2-.29,angle)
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
  // Two recessed trestles and a continuous lower shelf express the
  // cantilever. The lighter strip suggests sapwood in the black walnut.
  for(const s of [-1,1]){
    box('wood',-2.35+s*.443,.153,4.56,.06,.269,.447,.011)
    box('wood',-2.35+s*.443,.034,4.56,.136,.031,.51,.008)
  }
  box('wood',-2.35,.114,4.56,1.293,.038,.548,.016)
  box('wood',-2.35,.307,4.56,1.727,.05,.778,.024)
  box('book',-2.35,.3324,4.319,1.68,.001,.012)
  box('book',-2.35,.3324,4.337,1.68,.001,.003)
  for(let i=0;i<3;i++){
    box(['rust','blue','leather'][i],-2.28,.147+i*.032,4.614,.356,.031,.235,.005,0,.055*i)
    box('cream',-2.28,.147+i*.032,4.624,.348,.022,.22,0,0,.055*i)
  }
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
    pad('rust',x+.021*Math.sin(rot),y+.448,z+.021*Math.cos(rot),.444,.063,.425,0,rot)
    p('wood',0,.728,-.189,.476,.135,.044,.017)
    p('wood',0,.568,-.189,.387,.019,.023,.005)
    for(const s of [-1,1]){
      p('wood',s*.197,.178,0,.026,.027,.373)
      p('brass',s*.197,.728,-.212,.017,.017,.005)
    }
  }
  // Drop-leaf table and the buffet with stacked cantilevered shelves.
  for(const x of [-3.88,-1.825])box('wood',x,1.37,-6.54,.065,1.344,.083)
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
  box('black',-8.146,.871,-6.839,.668,.044,3.825,.009)
  box('cream',-6.713,.42,-8.545,2.21,.84,.586)
  box('black',-6.713,.865,-8.545,2.247,.05,.671,.011)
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

  // Enamel drawer fronts, counter equipment and an inset drying rack.
  for(let i=0;i<4;i++){
    const x=-7.55+i*.555
    box('cream',x,.422,-8.231,.54,.79,.029,.008)
    box('brass',x+.173,.69,-8.199,.16,.017,.031,.004)
  }
  for(const z of [-8.43,-7.8,-7.17,-6.54,-5.91,-5.28]){
    box('cream',-7.82,.38,z,.013,.59,.594,.005)
    box('cream',-7.82,.764,z,.013,.139,.594,.005)
    box('black',-7.81,.68,z,.005,.006,.6)
  }
  box('wood',-8.072,.912,-6.702,.393,.034,.513,.013)
  box('black',-8.088,.938,-6.607,.038,.019,.172,.004,0,.25)
  box('bronze',-8.132,.939,-6.791,.051,.003,.201,0,0,.25)
  for(const z of [-7.427,-7.638,-7.849]){
    cylinder('cream',-8.155,1.012,z,.087,.089,.235)
    cylinder('blue',-8.155,1.137,z,.085,.092,.026)
    oval('brass',-8.155,1.16,z,.016,.018,.016)
    for(const dy of [.941,1.092])cylinder('blue',-8.155,dy,z,.09,.09,.012)
  }
  for(let i=0;i<8;i++){
    cylinder('brass',-7.446+i*.046,.904,-8.497,.006,.006,.391,pi/2)
  }
  for(let i=0;i<4;i++){
    cylinder('cream',-7.43+i*.068,1.036,-8.509,.131,.131,.015,0,pi/2-.135)
    put('blue',new T.TorusGeometry(.117,.003,6,36),-7.422+i*.068,1.036,-8.509,0,pi/2,.135)
  }
  pot('green',-5.927,.892,-8.544,[[.064,0],[.103,.026],[.112,.139],[.092,.147],[.087,.131],[.064,.017]])
  foliage(-5.927,.89,-8.544,.74)
  // Flush nine-inch kitchen tiles. The modern conservation floor matches
  // the red of the original. It terminates at the timber threshold.
  const tile=.2286
  box('grout',-6.998,.006,-6.852,3.126,.012,4.36)
  for(let i=0;i<14;i++)for(let j=0;j<19;j++){
    const x=-8.53+i*tile,z=-9.02+j*tile
    box('quarry',x+tile/2,.014,z+tile/2,tile-.002,.006,tile-.002)
  }
  // Twin rails and a wall-hung cabinet above the bed with overlapping
  // walnut fronts. Inset pulls keep clear of the shallow sleeping area.
  for(const z of [-3.61,-2.62]){
    box('wood',-.795,4.11,z,.223,.48,.981,.008)
    for(const dy of [-.106,.108]){
      box('wood',-.922,4.11+dy,z,.032,.205,.964,.005)
      box('brass',-.945,4.092+dy,z-.331,.014,.022,.184,.004)
    }
  }
  box('wood',-.83,3.854,-3.11,.32,.046,2.073,.012)
  for(const y of [3.47,3.824,4.235])box('wood',-2.073,y,-4.652,1.91,.039,.249,.007)
  books(-2.90,3.49,-4.64,12)
  pot('blue',-1.49,3.492,-4.65,[[.048,0],[.086,.092],[.047,.17],[.038,.226],[.031,.22],[.024,.12]])
  books(-2.125,3.844,-4.638,13)
  pot('cream',-2.697,3.848,-4.65,[[.034,0],[.088,.028],[.087,.06],[.073,.04],[.001,.013]])
  for(const i of [-1,1]){

    box('wood',-2.07+i*.912,3.856,-4.732,.037,.812,.062)
  }

  // The study cabinet stands clear of the study light. Small paper edges,
  // bindings, a writing tray and brass fittings catch grazing reflected light.
  box('wood',-8.296,5.78,-7.177,.39,.048,1.018,.012)
  box('wood',-8.332,5.435,-7.141,.288,.659,.921)
  for(let j=0;j<4;j++){
    box('wood',-8.164,5.212+.151*j,-7.166,.041,.14,.922,.006)
    box('brass',-8.131,5.231+.151*j,-7.166,.025,.014,.15,.004)
  }
  box('leather',-6.923,5.853,-7.92,.293,.007,.244,.004)
  box('brass',-6.924,5.866,-7.876,.197,.009,.023,.003)
  cylinder('bronze',-6.874,5.903,-7.996,.033,.051,.094)
  for(let i=0;i<4;i++)cylinder(i%2?'wood':'black',-6.878+.012*i,5.971,-7.985,.003,.004,.117+i*.017,0,.142*i-.3)
  // Recessed picture ledge and ceramics facing the window seat.
  box('wood',-4.763,1.294,-3.02,.244,.047,1.998,.008)
  for(const z of [-3.68,-2.37])box('bronze',-4.825,1.194,z,.092,.183,.035)
  for(let i=0;i<3;i++){
    const s=[.81,1,.62][i]
    pot(i===1?'green':'bronze',-4.776,1.319,-3.728+i*.216,[[.04,0],[.098*s,.12*s],[.039*s,.189*s],[.038*s,.242*s],[.028*s,.24*s],[.024*s,.161*s]])
  }
  // Main bathroom, HABS PA-5346 sheet 5. The small cork modules, inset
  // bath, white ceramic and rail hardware are a walkthrough interpretation.
  const A=2.72
  for(let i=0;i<8;i++)for(let j=0;j<12;j++){
    const u=-.225+.25*i,v=-2.9125+.225*j
    box('cork',u,A+.012,v,.248,.021,.223)
    if(j<2||j>6)box('cork',-.244,A+.125+.25*i,v,.031,.248,.223)
    box('cork',1.535,A+.125+.25*i,v,.031,.248,.223)
  }
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    box('cork',-.225+.25*i,A+.125+.25*j,-3.012,.248,.248,.024)
  }
  box('cork',.662,A+.32,-.118,1.9,.64,.08)
  // Tub surround, enamel lip and hollow bowl. Open towards the room.
  for(const z of [-.259,-.985])box('enamel',.66,A+.25,z,1.65,.465,.092,.032)
  for(const x of [-.118,1.438])box('enamel',x,A+.25,-.621,.105,.465,.719,.023)
  box('enamel',.66,A+.089,-.62,1.615,.127,.71,.041)
  cylinder('chrome',1.227,A+.155,-.635,.031,.031,.006)
  for(const z of [-.53,-.77]){
    cylinder('chrome',1.412,A+.532,z,.029,.029,.096)
    box('chrome',1.411,A+.585,z,.105,.014,.017,.007)
  }
  cylinder('chrome',1.413,A+.599,-.651,.023,.023,.232)
  cylinder('chrome',1.318,A+.708,-.651,.022,.022,.201,0,pi/2)
  cylinder('chrome',1.226,A+.681,-.651,.022,.022,.063)
  for(const z of [-1.229,-2.015])cylinder('chrome',1.44,A+1.251,z,.018,.018,.162,0,pi/2)
  cylinder('chrome',1.361,A+1.251,-1.622,.014,.014,.817,pi/2)
  for(const sign of [-1,1])box('linen',1.355+sign*.024,A+.954,-1.61,.03,.619,.467,.014)
  for(let i=0;i<3;i++)box('rust',1.324,A+.697+i*.014,-1.61,.005,.006,.465)
  // The tapered pedestal ends below the waste fitting, leaving a hollow basin.
  pot('enamel',.127,A+.021,-2.659,[[.135,0],[.135,.018],[.125,.029],[.098,.068],[.078,.55],[.082,.625],[.114,.69]])
  pot('enamel',.127,A+.694,-2.659,[[.076,0],[.158,.02],[.224,.053],[.274,.095],[.298,.143],[.298,.159],[.286,.166],[.253,.166],[.242,.156],[.222,.116],[.19,.084],[.128,.061],[.032,.044],[.001,.044]])
  cylinder('chrome',.127,A+.739,-2.659,.025,.025,.007)
  cylinder('black',.127,A+.743,-2.659,.017,.017,.003)
  box('enamel',.127,A+.816,-2.918,.421,.081,.127,.022)
  for(const x of [.016,.238]){
    cylinder('chrome',x,A+.862,-2.922,.03,.035,.017)
    cylinder('chrome',x,A+.889,-2.922,.012,.017,.052)
    for(const angle of [0,pi/2])box('chrome',x,A+.917,-2.922,.078,.011,.014,.005,0,angle)
    cylinder('enamel',x,A+.923,-2.922,.014,.014,.007)
  }
  cylinder('chrome',.128,A+.928,-2.923,.014,.022,.159)
  cylinder('chrome',.128,A+1.001,-2.844,.015,.015,.175,pi/2)
  cylinder('chrome',.128,A+.984,-2.763,.017,.017,.044)
  box('chrome',.13,A+1.49,-2.969,.676,.769,.027,.012)
  box('mirror',.13,A+1.49,-2.949,.641,.734,.013)
  box('glow',.13,A+1.927,-2.931,.624,.038,.057,.014)
  box('enamel',1.163,A+.393,-2.849,.526,.758,.215,.059)
  box('enamel',1.163,A+.778,-2.849,.532,.035,.224,.016)
  box('chrome',.958,A+.7,-2.726,.081,.024,.027,.009)
  const bowl=(mat,profile)=>put(mat,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),40)
    .scale(1,1,1.38),1.162,A,-2.522)
  bowl('enamel',[[.139,.021],[.139,.048],[.118,.064],[.1,.138],[.112,.205],[.146,.23],[.181,.268],[.211,.334],[.221,.355],[.221,.387],[.212,.394],[.157,.393]])
  bowl('cream',[[.18,.396],[.214,.398],[.216,.415],[.185,.42]])
  bowl('enamel',[[.183,.422],[.215,.423],[.218,.432],[.211,.445],[.16,.452],[.001,.454]])
  for(const x of [1.061,1.263])cylinder('chrome',x,A+.409,-2.787,.016,.016,.052)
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
    put('rust',spread,x-.39,y+.529,z)
    for(const u of [-.126,-.094,-.074,.133]){
      box('ochreCloth',x+u,y+.539,z,.012,.007,w-.051,.003)
    }
    pad('ochreCloth',x-.757,y+.557,z,.312,.066,w-.016,0,0,.013)
    const count=w>1.3?2:1
    for(let i=0;i<count;i++){
      const vz=z+(i-.5*(count-1))*w/count
      pad('linen',x+.648,y+.575,vz,.473,.187,w/count-.124,.027,.02*i,.088,true)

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
      box('cream',-5.802,5.383+j*.353+h,z,.233,.003,t-.009)
      for(const q of [.17,.22,.73])box('book',-5.93,5.383+j*.353+h*q,z,.004,.003,t*.9)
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

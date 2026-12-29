// Fittings in local metres. Tubular steel follows the centreline of each bend.
export function furnish({T,box,cyl,bar,emit,block,layer,era,rand,U,B,H}){
  layer('ornament')
  const pi=Math.PI
  function tube(points,r=.014,m='chrome'){
    const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    emit(m,new T.TubeGeometry(c,points.length*3,r,7,false))
  }
  // Drawn in local chair space. Occupant looks down positive local Z.
  function seat(x,z,a,type,m='leather',y=0){
    const c=Math.cos(a),s=Math.sin(a)
    const p=(u,v,w)=>[x+u*c+w*s,y+v,z+w*c-u*s]
    const part=(key,u,v,w,l,h,d,r=0,tilt=0)=>{
      const g=r?new T.BoxGeometry(l,h,d,4,3,4):new T.BoxGeometry(l,h,d)
      if(r){
        const t=g.attributes.position
        const bound=new T.Vector3(l*.5-r,h*.5-r,d*.5-r)
        const lo=bound.clone().negate()
        for(let i=0;i<t.count;i++){
          const q=new T.Vector3().fromBufferAttribute(t,i)
          const b=q.clone().clamp(lo,bound)
          q.sub(b).setLength(r).add(b)
          t.setXYZ(i,q.x,q.y,q.z)
        }
        g.computeVertexNormals()
      }
      emit(key,g.rotateX(tilt).rotateY(a).translate(...p(u,v,w)))
    }
    const bend=(pts,r=.014)=>tube(pts.map(t=>p(...t)),r)
    if(type==='brno'){
      for(const u of [-.268,.268]){
        bend([[u,.024,-.23],[u,.024,.193],[u,.057,.261],[u,.565,.267],[u,.631,.218],[u,.632,-.203]],.016)
        part(m,u,.642,.015,.048,.045,.36,.014)
      }
      part(m,0,.444,0,.494,.104,.48,.034)
      part(m,0,.649,-.211,.494,.417,.093,.027,-.13)
      block(x-.24,z-.24,x+.24,z+.24,y,y+.86)
      return
    }
    const stool=type==='ottoman',tug=type==='tug',deep=type==='chaise'
    const w=deep?.58:.742,d=deep?1.19:.576
    for(const k of [-1,1]){
      const u=k*(w/2-.022)
      if(tug||deep){
        bend([[u,.022,-.37],[u,.022,d/2-.09],[u,.082,d/2],[u,.229,d/2+.011],[u,.318,d/2-.04],[u,.291,-d/2],[u,.4,-d/2-.04],[u,.757,-d/2-.154]],.021)
        if(tug)bend([[u,.372,.16],[u,.532,.136],[u,.56,.081],[u,.575,-.365]],.017)
      }else{
        bend([[u,.017,-.31],[u,.156,-.194],[u,.28,.015],[u,.363,.287]],.021)
        bend([[u,.017,.32],[u,.197,.038],[u,.342,-.226],[u,stool?.347:.488,-.319],...(stool?[]:[[u,.753,-.43]])],.021)
      }
      bar('chrome',p(-w/2,.27,k*d*.338),p(w/2,.27,k*d*.338),.016)
    }
    const quilt=(back)=>{
      const rows=back?3:deep?7:4,cols=deep?3:5,l=back?.434:d
      const angle=back?-1.136:-.124
      const center=back?[0,.568,-d*.5-.013]:[0,.362,0]
      function tile(i,j,dot){
        const u=(i/cols-.5)*w,v=(j/rows-.5)*l
        const t=dot?.046:0
        part(dot?'joint':m,u,center[1]-v*Math.sin(angle)+t*Math.cos(angle),center[2]+v*Math.cos(angle)+t*Math.sin(angle),dot?.014:w/cols-.001,dot?.012:.118,dot?.014:l/rows-.001,dot?0:.026,angle)
      }
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        tile(i+.5,j+.5,false)
        if(i*j)tile(i,j,true)
      }
      part(m,0,center[1]-.041,center[2]-(back?.037:0),w,.074,l,.021,angle)
    }
    quilt(false);if(!stool)quilt(true)
    block(x-.352,z-d/2,x+.352,z+d/2,y,y+.78)
  }
  function cabinet(x,z,y,w,h,d,m='macassar',n=4){
    box('joint',x,y+.054,z,w-.08,.108,d-.075)
    box(m,x,y+h/2+.045,z,w,h-.09,d)
    for(let i=0;i<n;i++){
      const u=x-w/2+w*(i+.5)/n
      box(m,u,y+h/2+.042,z+d/2+.015,w/n-.006,h-.11,.037)
      box('chrome',u+w/n*.32,y+h*.54,z+d/2+.049,.025,.11,.041)
    }
    block(x-w/2,z-d/2,x+w/2,z+d/2+.04,y,y+h)
  }
  function lamp(x,z,y){
    cyl('chrome',x,y+.02,z,.144,.146,.039)
    cyl('chrome',x,y+.375,z,.011,.011,.715)
    cyl('lamp',x,y+.676,z,.157,.194,.211)
    cyl('chrome',x,y+.792,z,.028,.028,.039)
  }
  // Macassar half cylinder and pearwood dining top. 1985 overlay had a transverse plinth.
  const X=-2.45,Z=3.32,R=3.42
  for(const side of [-.059,.059]){
    const face=new T.CylinderGeometry(R+side,R+side,2.8,112,1,true,pi/2,pi)
    emit('macassar',face.translate(X,1.77,Z))
    for(const period of ['mies','dca']){
      era(period)
      const r=R+side*(period==='mies'?1.16:1)
      const panel=new T.CylinderGeometry(r,r,.37,112,1,true,pi/2,pi)
      emit(period==='mies'?'skirt':'macassar',panel.translate(X,.185,Z))
    }
    era()
  }
  for(const x of [X-R,X+R])box('macassar',x,1.585,Z,.12,3.17,.019)
  for(let i=0;i<112;i++){
    const a=pi*(i+.5)/112-pi/2,x=X+R*Math.sin(a),z=Z-R*Math.cos(a)
    block(x-.073,z-.073,x+.073,z+.073,0,H)
    if(i%8===0)box('joint',x,1.57,z,.008,3.14,.122,0,-a)
  }
  emit('pear',new T.CylinderGeometry(1.025,1.025,.057,96).translate(X,.749,Z))
  block(X-.93,Z-.93,X+.93,Z+.93,0,.78)
  for(const a of [0,pi/2])box('chrome',X,.362,Z,1.112,.719,.047,0,a)
  for(let i=0;i<8;i++){
    const a=i*pi/4+.21
    seat(X+1.35*Math.sin(a),Z+1.35*Math.cos(a),a+pi,'brno')
  }
  for(const y of [.792,.837,.86])cyl('porcelain',X,y,Z,.172+y*.08,.17,.036)
  // Seating salon to the garden side of the onyx partition.
  box('rug',7.19,.014,3.12,6.36,.028,5.02)
  for(const x of [6.05,7.16,8.27])seat(x,1.22,0,'tug','silver')
  for(const x of [6.04,7.16,8.28])seat(x,4.87,pi,'barcelona','green')
  seat(9.553,3.134,pi/2,'ottoman','green')
  seat(2.14,4.46,-.39,'chaise','ruby')
  box('tableGlass',7.16,.46,3.02,1.64,.026,1.32,.006)
  for(const r of [-.665,.665])box('chrome',7.16,.236,3.02,1.68,.431,.028,0,r)
  block(6.34,2.36,7.98,3.68,0,.47)
  box('leather',4.93,.366,3.05,.576,.107,1.92,.044)
  for(const x of [4.71,5.15])for(const z of [2.26,3.84])cyl('chrome',x,.18,z,.02,.02,.357)
  block(4.65,2.09,5.21,4.01,0,.44)
  for(const x of [3.42,10.96]){
    box('tableGlass',x,.515,1.05,.657,.021,.691)
    cyl('chrome',x,.258,1.05,.026,.026,.52);cyl('chrome',x,.026,1.05,.202,.202,.023)
    lamp(x,1.05,.534)
  }
  // Study and library.
  cabinet(9.08,-6.946,0,5.99,.85,.58)
  cabinet(2.5,-4.983,0,5.86,.97,.55)
  box('rust',7.68,.014,-2.61,6.02,.024,4.19)
  box('macassar',8.24,.748,-3.324,2.56,.061,.942,.01)
  cabinet(7.325,-3.33,0,.59,.718,.771,'macassar',1)
  lamp(9.15,-3.45,.78)
  for(const z of [-3.65,-2.95])bar('chrome',[9.34,.73,z],[9.34,0,z],.024)
  block(6.96,-3.81,9.52,-2.85,0,.76)
  seat(8.44,-4.118,0,'brno','charcoal')
  seat(7.69,-2.37,pi,'brno');seat(9.009,-2.37,pi,'brno')
  for(let j=0;j<4;j++){
    box('macassar',2.52,1+j*.356,-4.97,5.91,.039,.41)
    for(let i=0;i<90;i++)if(rand()>.16){
      const h=.209+.102*rand()
      box(['rust','joint','seam','steel','skirt'][i%5],-.332+i*.063,1.02+j*.356+h/2,-4.941,.058,h,.239)
    }
  }
  for(const z of [1.01,2.5,4.1,5.97,-1.2,-3.51,-5.75])for(const x of [12.96,13.93])cyl('terracotta',x,.207,z,.321,.241,.414)
  box('cement',13.49,.064,.03,1.429,.119,14.01)
  block(12.81,-7.11,14.55,7.18,0,2.05)
  for(const x of [-14,-9,-3,2,7,11])for(const z of [-3.16,2.77,5.98]){
    if(x<-7&&z>2||x===-3&&z<0)continue
    cyl('chrome',x,3.149,z,.167,.167,.04)
    cyl('lamp',x,3.116,z,.142,.162,.055)
  }
  // Kitchen, equipment plinths, dry goods cupboards and service counters.
  cabinet(-14.35,-3.234,0,4.675,.858,.641,'oak',7)
  cabinet(-16.41,1.49,0,6.65,.82,.755,'oak',10)
  box('porcelain',-16.41,.84,1.49,6.71,.053,.817)
  for(const x of [-15.74,-14.53]){
    box('steel',x,.876,1.49,.674,.022,.458)
    box('chrome',x,.884,1.49,.593,.018,.402)
    tube([[x,.88,1.79],[x,1.178,1.79],[x,1.223,1.672],[x,1.17,1.52]],.019)
  }
  for(const x of [-12.64,-13.21])for(const z of [-3.1,-3.357])cyl('steel',x,.879,z,.107,.107,.046)
  cabinet(-19.1,-1.815,0,2.77,2.358,.643,'oak')
  box('oak',-14.56,.81,-.604,2.02,.054,.89)
  for(const x of [-15.46,-13.66])for(const z of [-.952,-.268])box('oak',x,.391,z,.064,.781,.064)
  block(-15.57,-1.052,-13.55,-.16,0,.84)
  // Bedrooms each have a desk, tubular chair, built-in storage and a radiator.
  function bed(x,z){
    block(x-.531,z-1.071,x+.531,z+1.071,U,U+.68)
    box('oak',x,U+.191,z,1.068,.238,2.15,.016)
    box('rug',x,U+.395,z,1.044,.225,2.119,.067)
    box('silver',x,U+.507,z+.324,1.067,.096,1.533,.042)
    box('silk',x,U+.582,z-.704,.831,.159,.505,.071,-.055)
    box('oak',x,U+.393,z-1.072,1.082,.674,.065,.01)
    cabinet(x+.838,z-.771,U,.56,.517,.51,'oak',1);lamp(x+.831,z-.8,U+.531)
  }
  for(const [x,z] of [[-8.51,3.376],[-1.772,2.82],[1.02,-4.075],[8.49,-4.075],[10.49,-8.173]])bed(x,z)
  for(const [x,z] of [[-4.11,4.46],[1.367,1.38],[5.452,-4.51],[12.835,-4.5]]){
    box('oak',x,U+.736,z,1.438,.067,.65,.011)
    for(const u of [-.635,.635])for(const k of [-.24,.24])cyl('chrome',x+u,U+.351,z+k,.016,.016,.7)
    seat(x,z+(z>3?-.7:.7),z>3?0:pi,'brno','ruby',U)
    lamp(x-.5,z,U+.778)
    block(x-.721,z-.329,x+.721,z+.329,U,U+.75)
  }
  for(const [x,z] of [[-4.91,2.429],[.784,.412],[6.68,-3.904],[13.93,-3.91]])cabinet(x,z,U,z>0?1.21:.556,2.66,.541,'oak',2)
  for(const [x,z] of [[-8.14,.91],[5.63,-8.67]]){
    box('porcelain',x,U+.36,z,1.838,.53,.78,.105)
    box('silver',x,U+.619,z,1.61,.043,.614,.019)
    box('porcelain',x,U+.638,z,1.48,.028,.517,.012)
    block(x-.91,z-.39,x+.92,z+.39,U,U+.67)
    tube([[x-.82,U+.65,z],[x-.82,U+.852,z],[x-.59,U+.829,z]],.022)
    box('porcelain',x+1.66,U+.797,z,.738,.179,.518,.058)
    box('chrome',x+1.66,U+1.45,z-.29,.68,.874,.028)
    cyl('porcelain',x+1.659,U+.354,z,.105,.155,.727)
  }
  // Backlit opal screen and the more intimate group behind the dining wall.
  box('glow',-6.64,1.53,-1.659,5.91,2.886,.059)
  for(const u of [-9.595,-8.12,-6.64,-5.17,-3.69])box('chrome',u,1.53,-1.62,.023,2.89,.023)
  for(const v of [.081,2.987])box('steel',-6.64,v,-1.623,5.945,.061,.041)
  seat(-8.81,-.915,.605,'brno','charcoal')
  seat(-7.56,-.861,-.057,'brno','charcoal')
  cyl('chrome',-7.9,.217,.018,.062,.062,.412)
  cyl('tableGlass',-7.9,.43,.018,.337,.337,.025)
  block(-8.21,-.293,-7.59,.335,0,.446)
  // Drapery is gathered clear of the passages into the library and conservatory.
  for(const [x,z,m] of [[11.908,-6.211,'charcoal'],[11.931,.267,'charcoal'],[11.932,6.081,'charcoal'],[.129,-3.604,'silk']]){
    bar('chrome',[x,3.126,z-.38],[x,3.126,z+.585],.021)
    for(let i=0;i<32;i++){
      const g=new T.PlaneGeometry(.136,3.051,2,6)
      const p=g.attributes.position
      for(let j=0;j<p.count;j++)p.setZ(j,.012*Math.cos(p.getY(j)*1.98+i*.3))
      g.computeVertexNormals()
      emit(m,g.rotateY(i%2?-.23:.23).translate(x,1.57,z-.369+i*.028))
    }
    block(x-.078,z-.381,x+.078,z+.55,0,H)
  }
  // Diffusers, bedside reading lights and the slender radiator fins below the sill.
  for(const x of [-7,-2.36,1.65,4.34,11.616])for(const z of [-3.34,3.142]){
    if(x>2.4&&z>0||x< -3&&z<0)continue
    cyl('chrome',x,U+2.76,z,.183,.182,.067)
    cyl('lamp',x,U+2.686,z,.145,.145,.084)
  }
  for(const x of [-8.19,-1.372,6.318,13.418])for(let i=0;i<17;i++){
    const u=x-.612+i*.076
    box('porcelain',u,U+.396,x>3?-1.789:5.111,.044,.565,.143,.01)
  }
  for(const [x,z] of [[-8.51,3.376],[-1.772,2.82],[1.02,-4.075],[8.49,-4.075]]){
    box('rust',x+.985,U+.023,z+.536,.694,.029,1.472)
    for(let k=0;k<8;k++)box('seam',x+.986,U+.0388,z-.141+.185*k,.656,.003,.021)
    box('silver',x,U+.569,z+.71,1.091,.066,.401,.03)
    for(let k=0;k<4;k++)box('seam',x,U+.604,z+.795+k*.028,1.07,.006,.008)
  }
  // Motor room and dual cable drums under the two retractable panes.
  for(const x of [-4.9,4.9]){
    for(const k of [-1,1]){
      const u=x+2.222*k
      box('steel',u,B+1.499,6.791,.137,2.985,.14)
      cyl('joint',u,B+2.517,6.56,.204,.204,.177,pi/2)
      bar('chrome',[u,B+2.5,6.448],[u,B+.49,6.448],.014)
      bar('chrome',[u,B+2.489,6.448],[x,B+1.18,6.448],.018)
    }
    block(x-2.37,5.88,x+2.37,7.17,B,0)
    box('cement',x,B+.303,6.442,1.939,.605,.83)
    cyl('steel',x,B+.855,6.449,.36,.36,1.564,0,pi/2)
    for(const s of [-1,1]){
      const u=x+s*.934
      box('steel',u,B+.816,6.447,.122,.631,.49,.038)
      cyl('chrome',x+.852*s,B+.852,6.45,.113,.113,.393,0,pi/2)
      for(let j=0;j<4;j++)cyl('chrome',u,B+.57,6.26+j*.128,.026,.026,.189,0,pi/2)
    }
    for(let i=0;i<25;i++)cyl('joint',x-.67+.05*i,B+.858,6.45,.371,.371,.023,0,pi/2)
  }
  for(let i=0;i<3;i++){
    box('steel',-10.68+1.492*i,B+1.06,-6.29,1.26,2.14,2.728)
    cyl('chrome',-10.68+i*1.492,B+2.473,-6.32,.205,.205,.886)
  }
  for(const x of [-5,1.32,7.31,13]){
    box('steel',x,B+2.797,3.54,1.3,.102,.136)
    box('lamp',x,B+2.735,3.54,1.22,.058,.116)
    box('cement',x,B+1.24,1.32,.72,.968,.22)
    for(let k=0;k<4;k++){
      cyl(k===2?'ruby':'steel',x-.193+k*.12,B+1.38,1.451,.037,.037,.052,Math.PI/2)
      bar('chrome',[x-.16+k*.09,B+1.678,1.417],[x-.16+k*.09,B+2.916,1.417],.012)
    }
  }
  for(let i=0;i<6;i++)cyl(i%2?'steel':'rust',-3.727,B+2.69,-3.811+i*.26,.057,.057,26.49,0,pi/2)
}

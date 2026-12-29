// Neue Nationalgalerie, visitor rooms below the plinth. The refurbished
// lower-ground plan (David Chipperfield Architects, sheet 3/6) uses a
// 7.2 m structural grid. The art and exhibition furniture are indicative.
export function lower({T,emit,era,layer,box,cyl,rect,block,walk}){
  const y=-5.6, H=4.1, soffit=y+H
  const both=[-1,1]
  // Thin liners and light fittings need no intermediate subdivisions.
  function trim(m,x,h,z,w,t,d){
    emit(m,new T.BoxGeometry(w,t,d).translate(x,y+h,z))
  }
  function wall(x,z,a,b,m='plaster',h=H){
    rect(m,x,z,a,b,y,h)
  }
  function flooring(m,x,z,a,b){
    rect(m,x,z,a,b,y-.18,.18,false)
    walk(x,z,a,b,y)
  }
  layer('structure')
  flooring('carpet',-55.35,-39.6,-25.2,39.6)
  flooring('carpet',-25.2,-10.8,-3.6,10.8)
  flooring('polished',-3.6,-25.2,18,25.2)
  flooring('polished',18,-18,32.4,18)
  for(const s of both){
    flooring('polished',-10.8,s*25.2-7.2,-3.6,s*25.2+7.2)
    flooring('polished',3.6,s*28.8-3.6,18,s*28.8+3.6)
  }
  // Underside of the deck behind the perforated metal ceiling. The two
  // visitor stairwells stay open through both surfaces and all grid lines.
  const holes=(x,z)=>x>11.4&&x<16.2&&Math.abs(z)>10.8&&Math.abs(z)<17.4
  function ceiling(x,z,a,b){
    rect('ceiling',x,z,a,b,soffit,.17,false)
    const grid=1.2
    for(let i=Math.ceil((x+.001)/grid);i*grid<a-.001;i++){
      trim('slate',i*grid,H-.003,(z+b)/2,.004,.004,b-z)
    }
    for(let i=Math.ceil((z+.001)/grid);i*grid<b-.001;i++){
      trim('slate',(x+a)/2,H-.003,i*grid,a-x,.004,.004)
    }
  }
  ceiling(-55.35,-39.6,-25.2,39.6)
  ceiling(-25.2,-32.4,3.6,32.4)
  ceiling(3.6,-25.2,11.4,25.2)
  ceiling(16.2,-25.2,18,25.2)
  ceiling(18,-18,32.4,18)
  ceiling(11.4,-10.8,16.2,10.8)
  ceiling(11.4,-25.2,16.2,-17.4)
  ceiling(11.4,17.4,16.2,25.2)
  for(let i=-15;i<=8;i++)for(let j=-11;j<=10;j++){
    const x=i*3.6+1.8,z=j*3.6+1.8,az=Math.abs(z)
    if(holes(x,z)||x>18&&az>18||x>3.6&&az>25.2||x>-25.2&&x< -10.8&&az>10.8||x>-10.8&&az>32.4)continue
    const hall=x> -3.6&&x<18
    const w=hall?.37:1.04,d=hall?.37:.43
    if(hall){
      cyl('black',x,soffit-.012,z,.103,.103,.019)
      cyl('steel',x,soffit-.025,z,.065,.075,.009)
      continue
    }
    trim('slate',x,H-.009,z,w+.057,.018,d+.057)
    trim('lamp',x,H-.019,z,w,.005,d)
    for(const side of both)trim('chrome',x,H-.024,z+side*(d/2+.003),w+.042,.009,.015)
    if(!hall){
      trim('steel',x,H-.048,z+.79,1.16,.045,.05)
      for(const dir of both){
        cyl('steel',x+.46*dir,y+H-.119,z+.79,.046,.048,.14)
        cyl('slate',x+.46*dir,y+H-.191,z+.79,.068,.071,.149,dir*.44)
        cyl('lamp',x+.46*dir,y+H-.259,z+.79-dir*.033,.057,.057,.009,dir*.44)
      }
    }
  }
  // Former storage rooms have an exposed concrete ribbed soffit.
  for(const s of both){
    const z=28.8*s
    rect('concrete',3.6,z-3.6,18,z+3.6,soffit+.42,.18,false)
    for(let i=0;i<13;i++)trim('concrete',3.6+i*1.2,H+.211,z,.115,.42,7.2)
    for(let i=-3;i<=3;i++)trim('concrete',10.8,H+.211,z+i*1.2,14.4,.42,.115)
    for(let i=0;i<12;i++)for(let j=0;j<6;j++){
      const x=4.2+i*1.2,v=z+j*1.2-3
      if((i+2)%4===0)continue
      trim('ceiling',x,H+.398,v,1.055,.019,1.055)
      cyl('white',x,soffit+.316,v,.196,.173,.147)
      cyl('lamp',x,soffit+.239,v,.148,.156,.014)
    }
  }
  // The column centre lines pass through alternate display walls.
  for(let i=-7;i<=4;i++)for(let j=-5;j<=5;j++){
    const x=i*7.2-3.6,z=j*7.2-3.6
    if(Math.abs(z)>=39||x>-25.2&&Math.abs(z)>10.8&&x< -10.8||x>18&&Math.abs(z)>18)continue
    if(x>0&&z>32||x>0&&z< -32)continue
    if(x>=11.4&&x<=16.2&&Math.abs(z)>10.8&&Math.abs(z)<17.4)continue
    const r=x> -4&&x<18?.275:.225
    wall(x-r,z-r,x+r,z+r,'white')
    trim('steel',x,.031,z,r*2+.012,.062,r*2+.012)
  }
  layer('envelope')
  // Garden screen, drains and an unobstructed central opening.
  for(const s of both){
    for(let i=0;i<11;i++){
      const z=s*(i*3.6+1.8),start=i?0:1.8
      const mid=z+s*start*.5
      wall(-55.35,mid-1.8+start*.5,-55.316,mid+1.8-start*.5,'glass')
      trim('steel',-55.30,H/2,z+s*1.8,.14,H,.068)
    }
    trim('steel',-55.30,H/2,s*1.8,.14,H,.089)
    trim('steel',-55.30,.05,s*20.7,.12,.1,37.8)
    trim('steel',-55.30,H-.045,s*20.7,.12,.09,37.8)
    trim('black',-55.05,.006,s*20.7,.34,.012,37.8)
    for(let i=0;i<9;i++)trim('chrome',-55.2+i*.0375,.013,s*20.7,.021,.005,37.8)
  }
  trim('steel',-55.30,2.52,0,.13,.09,3.6)
  trim('glass',-55.33,3.33,0,.024,1.52,3.6)
  // Cross-axis, graphic cabinet, smaller exhibition hall and service cores.
  wall(-55.35,-39.94,-25.2,-39.6)
  wall(-55.35,39.6,-25.2,39.94)
  wall(32.16,-18,32.4,18)
  for(const s of both){
    const line=(x,z,a,b,m,h)=>wall(x,s>0?z:-b,a,s>0?b:-z,m,h)
    line(18,17.7,32.4,18)
    line(16.32,3.4,17.44,17.9,'oak')
    line(16.32,3.4,18.19,3.63,'steel')
    line(17.92,3.63,18.19,16.24,'plaster')
    line(17.92,16.24,18.19,17.9,'oak')
    line(3.6,17.7,18,18,'oak')
    line(-3.8,3.3,-3.45,18,'white')
    line(-25.4,3.3,-25.02,39.6)
    line(-25.2,10.5,-3.6,10.93)
    line(-24.4,9.78,-4.41,10.49,'white',3.22)
    line(-10.94,10.8,-10.56,32.4,'oak')
    line(-10.8,17.94,-3.6,18.18,'oak')
    line(-10.8,32.18,18,32.48,'concrete')
    line(-3.8,25.2,-3.45,32.4,'oak')
    line(-3.6,25.2,3.6,25.48)
    line(3.6,25.2,3.86,32.4,'concrete')
    line(17.75,18,18,32.4,'concrete')
    line(10.8,18,11.04,25.2,'oak')
    line(11,25,18,25.2,'oak')
    // Reveal of the steel-and-glass doors. A lintel hides the plenum.
    trim('oak',-.15,2.86,s*18,6.95,2.48,.118)
    for(const x of [-3.27,3.27])trim('steel',x,1.245,s*18,.067,2.49,.083)
    // Lift landing, clad doors with a recessed centre joint.
    for(const x of [6.9,8.52])trim('steel',x,1.16,s*18.05,1.595,2.32,.19)
    trim('black',7.71,1.16,s*18.09,.025,2.32,.12)
  }
  for(const x of [-25.2,-3.6,17.95]){
    trim('white',x,3.53,0,.38,1.14,6.8)
    trim('steel',x,2.965,0,.4,.06,6.8)
  }
  // Freestanding exhibition partitions follow the restored plan. The
  // central bay stays open for a continuous route to the sculpture garden.
  const displays=[
    [-51.8,-32.4,-42.25,-32.4],[-39.6,-36.8,-39.6,-27.9],
    [-46.8,-28.8,-46.8,-13.95],[-46.8,-25.2,-28.38,-25.2],
    [-49.6,-10.8,-35.6,-10.8],[-39.6,-7.2,-39.6,-2.14],
    [-39.6,2.14,-39.6,7.2],[-49.6,10.8,-35.6,10.8],
    [-51.8,18,-43.1,18],[-39.6,14.4,-39.6,36.8],
    [-51.8,25.2,-43.1,25.2],[-39.6,25.2,-28.38,25.2]
  ]
  for(const [x,z,a,b] of displays){
    wall(x-.336,z-.336,a+.336,b+.336,'white',3.65)
    trim('slate',(x+a)/2,.041,(z+b)/2,a-x+.679,.082,b-z+.679)
  }
  // Deep lighting reveals at the lower ends of the former shafts.
  for(const z of [-12.6,12.6]){
    wall(-33.3,z-6.95,-31.5,z+6.95,'white',.24)
    trim('steel',-32.4,.248,z,1.72,.016,13.8)
    trim('white',-32.4,.277,z,1.68,.044,13.72)
    wall(-33,z-.6,-31.8,z+.6,'slate',1.22)
    trim('brass',-32.4,1.238,z,1.16,.045,1.16)
    const form=new T.TorusKnotGeometry(.675,.161,55,9,2,3)
    emit('bronze',form.rotateY(Math.sign(z)*.68).translate(-32.4,y+2.158,z))
  }
  layer('ornament')
  // An illustrative hang. Retain the former panels, mounts and caption rails.
  let serial=0
  // Open Access art. Each cell has the same pixel size, so restore each
  // painting's photographed proportions on the support before framing it.
  const ratios=[1.426,1.256,.856,.814,.795,1.368,.712,.8,.796,.768,1.24,1.687,1.245,1.247,1.258,1.261,1.297,1.217,1.25,.769,1.396,1.361,1.501,.746,1.245,1.37,1.442,1.408,.756,.694,1.472,1.389,3.25,.718,1.46,1.21,.788,.731,.814,1.23,.763,.827,.819,.875,1.122,.882,1.266,.712,.88,.854,2.29]
  function picture(x,h,z,w,height,id,angle,du=.017,dv=.017){
    const g=new T.PlaneGeometry(w,height),uv=g.attributes.uv
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,((id%8)+du+uv.getX(i)*(1-du*2))/8,
        1-(Math.floor(id/8)+dv+(1-uv.getY(i))*(1-2*dv))/8)
    }
    emit('paintings',g.rotateY(angle).translate(x,y+h,z))
  }
  function work(x,z,horizontal,face,size,print=false){
    const n=serial++,id=(n*13+5)%ratios.length
    const a=ratios[id],width=Math.min(a*(print?.89:1.75),size*.86),height=width/a
    const w=width+(print?.21:.092),h=height+(print?.21:.092)
    const plane=(m,u,v,f,d,e,depth=.009)=>{
      if(horizontal)trim(m,x+u,1.58+v,z+face*f,d,e,depth)
      else trim(m,x+face*f,1.58+v,z+u,depth,e,d)
    }
    plane('walnut',0,0,.043,w,h,.076)
    plane('cream',0,0,.084,w-.035,h-.035)
    for(const s of [-1,1]){
      const frame=print?'black':n%4===0?'oak':n%3===0?'walnut':'brass'
      plane(frame,0,s*(h/2-.022),.081,w,.044,.061)
      plane(frame,s*(w/2-.022),0,.081,.044,h,.061)
      plane('black',0,s*(h/2-.044),.091,w-.085,.009,.025)
      plane('black',s*(w/2-.044),0,.091,.009,h-.085,.025)
      plane('brass',0,s*(h/2-.01),.113,w,.005,.006)
      plane('brass',s*(w/2-.01),0,.113,.005,h,.006)
    }
    picture(x+(horizontal?0:.092*face),1.58,z+(horizontal?.092*face:0),width,height,id,horizontal?(face>0?0:Math.PI):face*Math.PI*.5)
    plane('white',w/2+.198,-.34,.011,.227,.14,.02)
    for(let j=0;j<5;j++)plane('slate',w/2+.181,-.302-.019*j,.022,.16-j*.013,.005,.002)
  }
  for(const [x,z,a,b] of displays){
    const across=a>x,span=across?a-x:b-z,count=Math.max(1,Math.floor(span/3.91))
    for(const f of both)for(let i=0;i<count;i++){
      const u=(i+.5)*span/count
      // Avoid frames running across intersections of the T walls.
      if(!across&&f===1&&(Math.abs(z+u-25.2)<1.9||Math.abs(z+u+25.2)<1.9))continue
      work(x+(across?u:f*.336),z+(across?f*.336:u),across,f,[1.76,1.21,1.43,2.39][serial%4])
    }
  }
  for(const s of both){
    for(let i=0;i<4;i++)work(-22.48+i*5.25,s*9.78,true,-s,2.6)
    for(let i=0;i<7;i++)work(32.16,s*(1.9+i*2.35),false,-1,.919,true)
    for(let i=0;i<3;i++)work(20.8+i*4.43,s*17.7,true,-s,1.13,true)
    for(let i=0;i<8;i++)work(-25.4,s*(5.32+i*4.26),false,-1,1.84)
    for(let i=0;i<6;i++)work(-51.8+i*4.8,s*39.6,true,-s,1.61)
  }
  // Bronze-framed glazed partitions between the three connected halls.
  for(const x of [-25.2,-3.6,17.95])for(const s of both){
    const z=s*2.43
    wall(x-.023,z-.84,x+.023,z+.84,'glass',2.92)
    for(const d of [-.84,.84])trim('steel',x,1.47,z+d,.09,2.94,.09)
    trim('steel',x,.04,z,.09,.08,1.68)
    trim('chrome',x,1.06,z,.104,.035,1.68)
  }
  // Benches on a polished flat-steel frame, square tufted leather pads.
  function bench(x,z,across=true){
    const part=(m,u,v,w,h,d)=>trim(m,across?x+u:x,v,across?z:z+u,across?w:d,h,across?d:w)
    part('chrome',0,.318,2.77,.04,.68)
    for(const u of [-1.125,1.125]){
      part('chrome',u,.16,.038,.32,.61)
      part('black',u,.016,.044,.032,.615)
    }
    box('leather',x,y+.383,z,across?2.77:.707,.124,across?.707:2.77,.037)
    for(let i=0;i<12;i++){
      const u=(i-5.5)*.229
      for(let j=0;j<3;j++){
        const v=(j-1)*.231
        trim('leather',x+(across?u:v),.452,z+(across?v:u),.224,.022,.224)
      }
    }
    block(x-(across?1.38:.356),z-(across?.356:1.38),x+(across?1.38:.356),z+(across?.356:1.38),y,y+.47)
  }
  for(const z of [-5.62,5.62])bench(-14.4,z)
  for(const z of [-8,8])bench(24.8,z,false)
  for(const z of [-20,4.6,21.5])bench(-50.67,z,false)
  // Matching information counters and inset knee space along the steps.
  for(const s of both){
    const z=s*13.47
    const counter=(x,d,w,l)=>{
      trim('black',x,.077,d,w-.124,.154,l-.122)
      trim('oak',x,.571,d,w-.047,.834,l-.044)
      trim('black',x,1.007,d,w,.038,l)
      trim('oak',x,1.044,d,w+.033,.036,l+.033)
      block(x-w/2,d-l/2,x+w/2,d+l/2,y,y+1.062)
    }
    counter(7.2,z,6.39,.8)
    for(const x of [4.42,9.98])counter(x,z+1.58*s,.83,2.35)
    era('dca')
    for(const x of [5.8,8.6]){
      trim('steel',x,1.163,z,.055,.202,.042)
      trim('black',x,1.337,z,.53,.325,.043)
      trim('slate',x,1.337,z+.022*s,.494,.289,.004)
      trim('black',x,1.077,z+.26*s,.46,.026,.153)
      trim('cream',x-.477,1.091,z,.225,.058,.282)
    }
  }
  era()
  // Wayfinding signs printed on the lintels and counter fascias.
  for(const [cx,cz,id] of [[-3.407,-2.36,62],[-3.407,2.36,63],[-25.05,2.36,63],[-25.05,-2.36,62]]){
    trim('cream',cx,3.37,cz,.035,.28,1.34)
    picture(cx+.019,3.37,cz,1.30,.26,id,Math.PI*.5,.014,.39)
  }
  for(const s of both){
    picture(7.2,.65,s*13.087,1.14,.42,61,s>0?Math.PI:0,.076,.24)
    for(let i=0;i<3;i++){
      const u=6.31+i*.25
      trim('white',u,1.09,s*13.42,.206,.055,.266)
      trim('walnut',u,1.121,s*13.41,.2,.003,.258)
    }
  }
  // Double-sided freestanding tables and wall units in the museum shop.
  const cover=['black','walnut','cream','slate','ochre','slate','white','steel']
  function titles(x,h,z,count,front=1){
    for(let i=0;i<count;i++){
      const w=.207+i%3*.009,t=.026*(1+(i*11+Math.floor(x))%4)
      const u=x+i*.283,material=cover[(i*5+Math.floor(10*h+x))%8]
      trim('cream',u,h+t/2,z,w,t,.27)
      trim(material,u,h+t+.004,z,w+.008,.008,.28)
      trim(material,u-w/2,h+t/2,z,.01,t,.28)
      trim(material==='black'?'white':'black',u,h+t+.009,z-.061*front,w*.68,.003,.021)
    }
  }
  era('dca')
  for(const x of [7.89,10,12.11]){
    wall(x-.362,26.83,x+.362,30.77,'oak',.901)
    trim('black',x,.932,28.8,.89,.062,4.14)
    for(let i=0;i<11;i++)titles(x-.279,.963,27.08+i*.342,3)
    for(const s of both)trim('black',x+s*.339,.067,28.8,.055,.134,3.98)
  }
  wall(4.09,31.43,17.4,32.15,'oak',2.93)
  trim('black',10.745,1.56,31.403,13.25,2.52,.06)
  for(let i=0;i<=7;i++)trim('oak',4.192+i*1.873,1.55,31.211,.076,2.552,.431)
  for(let i=0;i<5;i++){
    const h=.433+i*.498
    trim('oak',10.73,h,31.203,13.18,.047,.43)
    for(let j=0;j<7;j++)for(let k=0;k<4;k++){
      const x=4.504+j*1.873+k*.411
      const tone=cover[(j*7+k*5+i)%8]
      trim(tone,x,h+.206,31.131,.262,.363,.069)
      picture(x,h+.18,31.091,.234,.226,((i*28+j*4+k)*13)%51,Math.PI)
      trim(tone==='black'?'cream':'black',x,h+.33,31.092,.191,.018,.012)
      trim('cream',x,h+.128,31.092,.144,.012,.01)
    }
  }
  wall(14.86,26.65,15.78,30.56,'oak',.94)
  trim('black',15.32,.964,28.605,1.01,.048,4.03)
  trim('black',15.38,1.125,28.5,.124,.301,.109)
  trim('black',15.38,1.356,28.5,.06,.33,.544)
  trim('slate',15.41,1.356,28.5,.007,.302,.501)
  // Former sculpture store. The crates occupy the same aisles as the
  // display tables so changing date never puts a wall across the visitor.
  era('mies')
  function crate(x,z,w,d,h){
    trim('oak',x,.10+h/2,z,w,h,d)
    for(const s of both){
      trim('walnut',x+s*(w/2-.06),.057,z,.087,.114,d+.028)
      for(const v of both)trim('walnut',x+s*w/2,.095+h/2,z+v*d/2,.067,h+.02,.076)
      for(const v of [.17,h+.045]){
        trim('walnut',x,v,z+s*d/2,w,.063,.053)
        trim('walnut',x+s*w/2,v,z,.053,.063,d)
      }
      trim('cream',x,.78*h,z+s*(d/2+.006),.26,.136,.01)
      for(let j=0;j<4;j++)trim('black',x-.025,.78*h+.032-.022*j,z+s*(d/2+.012),.166-j*.02,.008,.003)
    }
  }
  for(const x of [7.89,10,12.11,15.32])for(let i=0;i<3;i++)
    crate(x,27.47+i*1.28,.678,1.14,.66+((Math.floor(x)*5+i*7)%6)*.19)
  for(let i=0;i<8;i++)crate(4.97+i*1.64,31.75,1.48,.636,1.1+i%3*.56)
  era('dca')
  // Cloakroom desk, locker fronts set into the new oak lining and hanging rail.
  wall(4.67,-29.68,16.75,-28.92,'oak',.956)
  trim('black',10.71,.989,-29.3,12.22,.066,.852)
  for(let i=0;i<15;i++)trim('walnut',4.78+i*.85,.48,-28.916,.013,.941,.013)
  for(const z of [-29.78,-31.873]){
    trim('chrome',10.72,1.953,z,11.87,.05,.052)
    for(const x of [4.79,10.72,16.65])trim('chrome',x,.974,z,.052,1.95,.052)
  }
  wall(10.27,-25.15,10.76,-18.04,'oak',2.73)
  wall(4.13,-32.12,17.37,-31.71,'oak',2.63)
  for(let i=0;i<24;i++)for(let j=0;j<4;j++){
    const x=4.427+i*.55,h=.396+j*.614
    trim('walnut',x,h,-31.69,.55,.614,.063)
    trim('oak',x,h,-31.649,.538,.602,.055)
    trim('black',x+.173,h,-31.61,.066,.088,.024)
    trim('chrome',x+.188,h,-31.594,.065,.037,.012)
  }
  bench(6.11,-25.91)
  bench(13.45,-26.44)
  era('mies')
  // Painting depot with wheeled mesh racks and backs of stretched canvases.
  function rack(x,z,w,h){
    trim('slate',x,.174,z,w,.16,.38)
    for(const end of both)trim('steel',x+end*w*.494,h/2,z,.06,h,.12)
    trim('steel',x,h-.04,z,w,.08,.113)
    for(let i=1;i<12;i++)trim('track',x-w/2+w*i/12,h/2,z,.012,h,.016)
    for(let i=1;i<18;i++)trim('track',x,h*i/18,z,w,.012,.016)
    for(let i=0;i<2;i++){
      const a=x+w*(i-.5)/2,b=h*(i?.46:.58),d=w*.406
      trim('cream',a,b,z+.064,d,1.23,.036)
      for(const s of both){
        trim('oak',a+s*d*.48,b,z+.106,.052,1.24,.059)
        trim('oak',a,b+s*.595,z+.106,d,.049,.059)
      }
      trim('oak',a,b,z+.106,.046,1.23,.042)
      trim('white',a-.098,b-.41,z+.094,.102,.069,.014)
    }
  }
  for(let i=0;i<5;i++){
    rack(5.85+i*2.424,-29.295,2.4,2.73)
    rack(5.45+i*2.64,-31.92,2.62,3.01)
  }
  for(let i=0;i<4;i++)crate(10.52,-24.12+i*1.67,.411,1.51,1.62)
  for(const [x,z] of [[6.11,-25.91],[13.45,-26.44]])crate(x,z,2.66,.59,.63)
  era()
  // The sanitary core is outside the public tour.
  wall(-3.73,-25.25,-3.45,-17.95,'oak')
  for(const z of [-19.99,-23.32]){
    trim('walnut',-3.435,1.19,z,.046,2.38,1.253)
    trim('oak',-3.408,1.159,z,.041,2.318,1.171)
    trim('chrome',-3.344,.936,z+.394,.112,.027,.217)
    trim('black',-3.405,1.69,z-.813,.12,.205,.172)
  }
  // Café on the south side. Slim steel dining chairs and articulated timber
  // cabinetry with limestone worktops under a row of globe pendants.
  function seat(x,z,d){
    const material=d<0?'black':'walnut'
    for(const u of both){
      for(const v of both)trim('chrome',x+u*.199,.224,z+v*.193,.028,.448,.028)
      trim('chrome',x+u*.199,.597,z+d*.195,.028,.344,.028)
      trim('chrome',x+u*.199,.036,z,.028,.022,.401)
    }
    box(material,x,y+.459,z,.453,.056,.44,.017)
    box(material,x,y+.754,z+d*.209,.454,.18,.04,.019)
    block(x-.216,z-.211,x+.216,z+.211,y,y+.82)
  }
  for(const [x,z] of [[-9.17,19.86],[-9.17,22.64],[-9.17,25.39],[-5.58,20.56],[-5.58,24.78]]){
    cyl('black',x,y+.03,z,.277,.286,.055)
    cyl('chrome',x,y+.372,z,.037,.037,.677)
    cyl('oak',x,y+.744,z,.513,.513,.074)
    cyl('cream',x,y+.783,z,.501,.501,.009)
    block(x-.4,z-.4,x+.4,z+.4,y,y+.79)
    for(const d of both){
      seat(x,z+.692*d,d)
      cyl('white',x+.125*d,y+.794,z+.26*d,.088,.089,.015)
      cyl('white',x+.125*d,y+.845,z+.26*d,.046,.026,.087)
      cyl('walnut',x+.125*d,y+.888,z+.26*d,.042,.042,.004)
    }
    cyl('steel',x,y+3.156,z,.004,.004,1.867)
    emit('lamp',new T.SphereGeometry(.142,14,9).translate(x,y+2.089,z))
  }
  era('dca')
  wall(-9.01,27.51,-4.23,28.49,'oak',1.05)
  wall(-9.01,28.49,-8.22,29.24,'oak',1.05)
  trim('cream',-6.62,1.082,28,4.916,.064,1.077)
  trim('cream',-8.615,1.082,28.927,.853,.064,.781)
  trim('steel',-6.62,.052,27.5,4.789,.104,.033)
  wall(-10.49,31.28,-3.86,32.11,'walnut',2.812)
  for(let i=0;i<9;i++){
    const x=-10.098+i*.726
    for(const h of [.46,2.282]){
      trim('oak',x,h,31.27,.717,.902,.074)
      trim('black',x,h-.305,31.209,.308,.019,.066)
    }
  }
  trim('cream',-7.17,.95,31.093,6.675,.08,.699)
  trim('lamp',-7.17,1.822,31.192,6.533,.016,.044)
  trim('black',-7.51,1.198,30.996,.965,.391,.415)
  trim('chrome',-7.51,1.308,30.846,.988,.138,.294)
  for(let i=0;i<10;i++)cyl('cream',-6.376+i*.221,y+1.062,30.96,.065,.049,.142)
  trim('glass',-6.53,1.523,28.116,1.985,.03,.663)
  for(const x of [-7.51,-5.55])trim('glass',x,1.318,28.116,.019,.411,.663)
  trim('glass',-6.53,1.318,27.79,1.985,.411,.02)
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
    const x=-7.342+i*.321,z=27.985+j*.277
    cyl('cream',x,y+1.128,z,.123,.123,.022)
    cyl(i%2?'walnut':'ochre',x,y+1.184,z,.081,.099,.098)
  }
  era('mies')
  // Period vending machines. Recessed cup well, coin return and selection keys.
  for(let i=0;i<4;i++){
    const x=-8.36+i*1.15
    trim('steel',x,.08,28,1.026,.16,.75)
    trim(i%2?'walnut':'slate',x,1.052,28,1.126,1.812,.85)
    trim('chrome',x,1.047,27.554,1.11,1.795,.049)
    trim('cream',x,1.047,27.521,1.06,1.752,.022)
    trim('black',x,1.67,27.501,.99,.384,.025)
    trim('ochre',x-.105,1.669,27.484,.67,.308,.011)
    trim('black',x-.15,.86,27.502,.5,.386,.033)
    trim('slate',x-.15,.82,27.483,.441,.241,.015)
    trim('chrome',x-.15,.68,27.445,.516,.037,.141)
    trim('steel',x+.346,1.136,27.494,.18,.512,.04)
    trim('black',x+.346,1.257,27.471,.071,.021,.01)
    for(let j=0;j<5;j++)trim('walnut',x-.391+j*.128,1.291,27.483,.1,.063,.044)
  }
  trim('walnut',-7.175,1.32,31.733,6.63,2.64,.74)
  for(let j=0;j<9;j++)trim('oak',-10.1+j*.73,1.32,31.35,.719,2.633,.04)
  trim('walnut',-8.615,.466,28.927,.853,.932,.781)
  era()
  layer('structure')
}

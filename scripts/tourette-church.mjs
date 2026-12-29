// Sainte-Marie de La Tourette. East is +X, liturgical north is -Z.
// The section is particularly important here: the passage to the north
// chapels runs *below* the sanctuary, starting in the south sacristy.
export function church({ box, cyl, emit, layer, T, walk, block, slope }) {
  const N = -33.05, S = -22.85, C = -27.95, choir = -4.5, sanctuary = -3.48, tunnel = -6.75
  const cuboid = (m, a, b, l, h, p, q, ao = 1) =>
    box(m, (a+b)/2, (l+h)/2, (p+q)/2, b-a, h-l, q-p, 0, 0, ao)
  function flight(a, b, p, q, l, h, n, material = 'slate') {
    slope(a, p, b, q, l, h, false)
    for (let i=0; i<n; i++) {
      const top = l + (h-l)*(i+1)/n
      cuboid(material, a+(b-a)*i/n, a+(b-a)*(i+1)/n, l-.25, top, p, q)
    }
  }
  // Extruded slabs have genuine cut-outs. The roof and soffit use the
  // same loops as the lower ends of their tilted concrete light scoops.
  const path = ring => ring.map(([x,z]) => new T.Vector2(x,-z))
  function slab(m, ring, y, thickness, holes = [], ao = 1) {
    const shape = new T.Shape(path(ring))
    for (const hole of holes) shape.holes.push(new T.Path(path(hole)))
    const g = new T.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled:false })
    emit(m, g.rotateX(-Math.PI/2).translate(0,y,0), ao)
  }
  function bridge(m, a, b, flip = false, ao = 1) {
    const v = []
    for (let i=0; i<a.length; ++i) {
      const j = (i+1)%a.length
      const points = [a[i],b[i],b[j], a[i],b[j],a[j]]
      if (flip) points.reverse()
      for (const pt of points) v.push(...pt)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geo.computeVertexNormals()
    emit(m,geo,ao)
  }
  function rod(m,a,b,r) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b)
    const d = end.clone().sub(start), mid = start.addScaledVector(d,.5)
    const g = new T.CylinderGeometry(r,r,d.length(),8)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))
    emit(m,g.translate(mid.x,mid.y,mid.z))
  }
  const rect = (a,b,p,q) => [[a,p],[b,p],[b,q],[a,q]]
  const row = (ring,y) => ring.map(([x,z]) => [x,y,z])
  const stretch = (loop,k) => {
    const x0=loop.reduce((a,p)=>a+p[0],0)/loop.length
    const z0=loop.reduce((a,p)=>a+p[1],0)/loop.length
    return loop.map(([x,z])=>[x0+(x-x0)*k,z0+(z-z0)*k])
  }
  function scoop(base, top, dx, dz, tilt, opening, finish, scale, glass) {
    const outer=stretch(base,scale)
    const topLoop=ring => stretch(ring,opening).map(([x,z])=>[x+dx,top+tilt(x,z),z+dz])
    const throat=topLoop(base), rim=topLoop(outer)
    bridge('beton',row(outer,.51),rim)
    bridge(finish,row(base,.1),throat,true)
    bridge('brut',throat,rim,true)
    const pane = throat.map(([x,y,z])=>[x,y-.025,z])
    const center = pane.reduce((a,p)=>a.map((v,i)=>v+p[i]/pane.length),[0,0,0])
    const tri = []
    for (let i=0;i<pane.length;i++) tri.push(...pane[i],...pane[(i+1)%pane.length],...center)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(tri,3))
    g.computeVertexNormals()
    emit(glass,g)
    bridge('inox',throat,pane)
  }

  layer('structure')
  cuboid('brut',-22.8,18,-14,-7.12,-33.6,-22.3)
  cuboid('brut',-22.8,.22,-7.12,-4.88,-33.6,-22.3)
  cuboid('brut',1.88,18,-7.12,-3.88,-33.6,-22.3)
  cuboid('brut',0,.22,-4.88,-3.88,-33.6,-22.3)
  cuboid('slate',-22.8,-1.85,-4.88,choir,-33.6,-22.3)
  cuboid('slate',0,18,-3.88,sanctuary,-33.6,-22.3)
  walk(-22.3,N,-1.85,S,choir)
  walk(-5.4,S,-2.2,-22.26,choir)
  flight(-1.85,0,N,S,choir,sanctuary,6)
  walk(0,N,17.5,S,sanctuary)
  walk(.22,-33.6,1.88,-20.4,tunnel)
  block(-22.8,-33.6,-22.3,-22.3,-14,12)
  block(17.5,-33.6,18,-22.3,-14,12)
  block(-22.8,-33.6,18,N,-4.51,12)
  block(-22.8,S,-5.4,-22.3,-4.52,12)
  block(-2.2,S,0,-22.3,-4.52,12)
  block(9.86,S,18,-22.3,-4.52,12)
  block(-.08,-33.55,.22,-20.4,-7,-3.88)
  block(1.88,-33.55,2.18,-20.4,-7,-3.88)

  // Narrow, strongly coloured embrasures at reading height behind the stalls.
  layer('envelope')
  for (const north of [true,false]) {
    const [p,q] = north ? [-33.6,N] : [S,-22.3]
    const end = north ? -1.1 : -5.4
    cuboid('beton',-22.8,-21.65,choir,9.85,p,q)
    cuboid('beton',-21.65,-5.82,choir,-2.65,p,q)
    cuboid('beton',-21.65,-5.82,-2.32,9.85,p,q)
    cuboid('beton',-5.82,end,choir,9.85,p,q)
    const parts = north
      ? [[-21.65,-15.08,'red','glowRed'],[-15.08,-10.65,'yellow','glowGold'],[-10.65,-5.82,'green','frost']]
      : [[-21.65,-14.45,'green','frost'],[-14.45,-8.7,'red','glowRed'],[-8.7,-5.82,'yellow','glowGold']]
    for (const [a,b,m,lum] of parts) {
      const z = north ? p+.075 : q-.075
      cuboid(m,a,b,-2.65,-2.606,p-.04,q+.04)
      cuboid(m,a,b,-2.364,-2.32,p-.04,q+.04)
      cuboid(lum,a,b,-2.606,-2.364,z-.016,z+.016)
      cuboid('steel',a,a+.05,-2.65,-2.32,p,q)
      for (let x=a+1.6;x<b-.15;x+=1.6) box('black',x,-2.485,z,.024,.267,.06)
    }
    // Thin cast hoods taper the line of sunlight outside.
    const zz = north?p-.125:q+.125
    for (const y of [-2.7,-2.27]) box('beton',-13.735,y,zz,15.95,.1,.25)
    for (const x of [-21.685,-5.785]) box('beton',x,-2.485,zz,.07,.35,.25)
  }
  cuboid('beton',-1.1,12.85,.1,9.85,-33.6,N)
  cuboid('beton',12.85,18,sanctuary,9.85,-33.6,N)
  cuboid('brut',-1.1,12.85,sanctuary,-2.99,-33.6,N)
  cuboid('slate',-1.1,12.85,-2.99,-2.93,-33.63,N+.05)
  for (const x of [5.36,12.7]) box('brut',x,-1.415,-33.32,.34,3.03,.54)
  cuboid('beton',-5.4,-2.2,-1.35,9.85,S,-22.3)
  cuboid('beton',-2.2,0,choir,9.85,S,-22.3)
  cuboid('beton',0,9.86,.1,9.85,S,-22.3)
  cuboid('beton',9.86,18,sanctuary,9.85,S,-22.3)

  // East vertical slot and west horizontal slot, set off behind baffles.
  cuboid('beton',17.5,18,sanctuary,9.85,N,-24.12)
  cuboid('beton',17.5,18,6.45,9.85,-24.12,S)
  cuboid('frost',17.9,17.95,sanctuary,6.45,-24.12,S)
  cuboid('beton',18.72,19.02,sanctuary,6.6,-24.6,-22.86)
  cuboid('beton',18,18.72,sanctuary,6.6,-24.6,-24.35)
  for (const y of [-3.4,-.14,3.15,6.45]) box('brut',18.34,y,-23.6,.8,.125,1.55)
  cuboid('beton',-22.8,-22.3,choir,9.38,N,S)
  cuboid('frost',-22.74,-22.68,9.38,9.85,N,S)
  for (let i=0;i<=6;i++) box('steel',-22.68,9.61,N+1.7*i,.105,.47,.045)

  // A projecting, triangular concrete return at the western end.
  const fin = new T.Shape([new T.Vector2(-22.8,-5.3),new T.Vector2(-25.05,-5.3),
    new T.Vector2(-25.05,-1.95),new T.Vector2(-22.8,4.2)])
  emit('beton',new T.ExtrudeGeometry(fin,{depth:3.85,bevelEnabled:false}).translate(0,0,-32.35))
  cuboid('brut',-24.65,-22.8,-8,-5.3,-32.24,-28.61)
  layer('roof')
  cuboid('brut',-22.8,18,9.85,10.3,-33.6,-22.3)
  cuboid('gravel',-22.55,17.75,10.3,10.36,-33.35,-22.55)
  for (const z of [-33.47,-22.43]) box('beton',-2.4,10.98,z,40.8,1.36,.26)
  for (const x of [-22.67,17.87]) box('beton',x,10.98,C,.26,1.36,10.78)
  // Open concrete belfry sits beyond the north end of the east gable.
  for (const z of [-33.48,-30.12]) box('beton',18.1,12.13,z,3.05,3.24,.24)
  for (const y of [10.4,13.86]) box('beton',18.1,y,-31.8,3.05,.24,3.6)
  box('brut',19.45,10.95,-31.8,.27,.87,3.12)
  box('steel',18.14,12.75,-31.8,.15,.18,3.22)
  for (let i=0;i<3;i++) {
    const z=-32.8+i, s=1-i*.13
    const profile=[[.07,0],[.17,-.05],[.23,-.16],[.27,-.49],[.36,-.67],[.42,-.71],
      [.42,-.75],[.37,-.75],[.31,-.67],[.22,-.49],[.18,-.16],[.08,-.09]]
    const bell=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r*s,y*s)),24)
    emit('steel',bell.translate(18.14,12.62,z))
    cyl('black',18.14,12.11,z,.032,.032,.92)
    cyl('steel',18.14,11.73,z,.087,.07,.15)
  }
  box('steel',18.4,14.92,-32.46,.055,2.03,.055)
  box('steel',18.4,15.28,-32.46,.055,.06,1.07)

  // Stepped choir stalls, timber backs and individual seats.
  layer('ornament')
  for(const s of [-1,1]){
    for(const i of [0,1]){
      const z=C+s*(3.28+i*1.14),y=choir+i*.19
      for(const x of [-17.96,-9.94]){
        box('brut',x,y-.025,z,7.23,.222,1.08)
        box('walnut',x,y+.69,z+s*.445,7.25,1.29,.073)
        box('oak',x,y+.492,z,7.2,.092,.52)
        box('oak',x,y+.93,z-s*.43,7.24,.056,.25)
        for(let j=0;j<=10;j++){
          box('oak',x-3.59+.718*j,y+.48,z,.058,.85,.85)
          box('walnut',x-3.59+.718*j,y+.945,z,.094,.08,.51)
        }
      }
    }
    block(-21.7,C+s*3.85-1.28,-5.95,C+s*3.85+1.28,choir,choir+1.8)
    for(let i=0;i<7;i++){
      const x=10.4+i*.99,z=C+s*2.88
      box('oak',x,sanctuary+.48,z,.41,.068,3.8)
      box('walnut',x+.19,sanctuary+.697,z,.058,.51,3.8)
      for(const end of [-1.52,1.52])box('black',x,sanctuary+.22,z+end,.32,.45,.065)
    }
    block(10.03,C+s*2.88-1.9,16.75,C+s*2.88+1.9,sanctuary,sanctuary+1)
  }
  for(const [w,d,y] of [[4.31,5.63,-3.395],[3.77,5.1,-3.225]])box('slate',5.21,y,C,w,.17,d)
  walk(3.05,-30.77,7.37,-25.13,-3.31)
  walk(3.326,-30.5,7.095,-25.4,-3.14)
  box('altar',5.21,-2.764,C,.737,.751,2.01)
  box('altar',5.21,-2.23,C,1.22,.336,3.18)
  block(4.6,-29.54,5.82,-26.36,-3.17,-2.04)
  box('black',5.32,-1.47,C,.036,1.33,.034)
  box('black',5.32,-1.17,C,.039,.037,.58)
  for(const d of [-1.33,-1.09,1.09,1.33]){
    cyl('inox',5.23,-1.91,C+d,.022,.054,.31)
    cyl('linen',5.23,-1.65,C+d,.024,.024,.24)
    cyl('lamp',5.23,-1.505,C+d,.003,.021,.063)
  }
  box('black',-22.23,1.57,C,.18,4.62,4.62)
  for(let i=-16;i<=16;i++)cyl('inox',-22,1.4,C+i*.123,.052,.052,3.8-Math.abs(i)*.125)
  // Tunnel beneath the altar. A single flight returns to the sacristy.
  layer('structure')
  cuboid('slate',.22,1.88,tunnel-.2,tunnel,-35.15,-17.35)
  walk(.22,-35.15,1.88,-17.35,tunnel)
  cuboid('brut',-.06,.22,-7.2,-3.8,-22.3,-17.1)
  cuboid('brut',1.88,2.18,-7.2,-3.8,-22.3,-19.09)
  for(const z of [-32,-27,-22])box('lamp',1.05,-3.935,z,.19,.075,.53)
  walk(.22,-19.09,3,-17.35,tunnel)
  flight(1.88,7.4,-19.09,-17.35,tunnel,sanctuary,19)
  cuboid('brut',1.88,7.4,-7.2,sanctuary,-19.35,-19.09)
  block(1.88,-19.35,7.4,-19.09,-7.23,sanctuary+.92)
  box('black',4.64,sanctuary+.43,-19.21,5.55,.88,.12)
  cuboid('slate',0,9.86,-3.86,sanctuary,-22.3,-19.35)
  cuboid('slate',7.4,9.86,-3.86,sanctuary,-19.35,-17.35)
  walk(0,-22.85,9.86,-19.35,sanctuary)
  walk(7.4,-19.35,9.86,-17.35,sanctuary)
  cuboid('brut',9.58,9.86,-7.5,.51,-22.3,-17.12)
  cuboid('brut',0,.22,-7.5,.51,-22.3,-17.12)
  cuboid('brut',0,9.86,-7.5,.51,-17.35,-17.12)
  for(const [x,z,a,b] of [[9.58,-22.83,9.86,-17.12],[0,-22.83,.22,-17.12],[0,-17.35,9.86,-17.12]])block(x,z,a,b,-7.5,.51)
  for(const x of [1.33,3.19,5.05,6.91]){
    box('walnut',x,-3.1,-19.76,1.8,.75,.72)
    box('birch',x,-2.69,-19.76,1.85,.06,.766)
  }
  block(.43,-20.14,7.82,-19.36,-3.49,-2.65)
  const slots=[1.11,2.36,3.61,4.86,6.11,7.36,8.61].map((x,i)=>rect(x-.34,x+.34,-21.59+(i%2)*2.26,-20.83+(i%2)*2.26))
  slab('beton',rect(0,9.86,-22.31,-17.12),.1,.41,slots)
  for(const [i,p] of slots.entries())scoop(p,1.69,-.29,.53,(x,z)=>-(z-p[0][1])*.45,1.06,i%2?'red':'white',1.29,i%2?'glowRed':'frost')
  // Ear-shaped chapel projecting from the north wall. Stepped individual altars.
  const contour=[[-4,-33.5],[-4,-37.4],[-3.63,-38.81],[-2.8,-39.55],[12.35,-44.12],[14,-44.16],[15.18,-43.65],[15.94,-42.66],[16.36,-41.37],[16.36,-33.5]]
  const holes=[]
  for(const [x,z,r] of [[.15,-36.95,1.08],[5.25,-37.85,1.31],[10.45,-39,1.65]]){
    holes.push(Array.from({length:44},(_,i)=>[x+r*Math.cos(i*Math.PI/22),z+r*Math.sin(i*Math.PI/22)]))
  }
  slab('beton',contour,.1,.41,holes)
  slab('slate',contour,-7.17,.42)
  for(let i=0;i<contour.length-1;i++){
    const [x,z]=contour[i],[a,b]=contour[i+1]
    box(i>4?'red':'blue',(x+a)/2,-3.27,(z+b)/2,Math.hypot(a-x,b-z)+.14,6.79,.16,0,-Math.atan2(b-z,a-x))
    box('brut',(x+a)/2,-3.88,(z+b)/2-.12,Math.hypot(a-x,b-z)+.18,8.6,.19,0,-Math.atan2(b-z,a-x))
    const n=Math.ceil(Math.hypot(a-x,b-z)/.41)
    for(let j=0;j<n;j++){
      const u=x+(a-x)*(j+.5)/n,v=z+(b-z)*(j+.5)/n
      block(u-.18,v-.18,u+.18,v+.18,-7.5,.1)
    }
  }
  walk(-4,-39.6,16.3,-33.55,tunnel)
  walk(0,-44.1,16.3,-39.6,tunnel)
  for(let i=0;i<3;i++)scoop(holes[i],2.08+i*.39,-.77-i*.39,-.44,(x,z)=>.73*(x-[.15,5.25,10.45][i]),1.03,['blue','white','red'][i],1.13,['glowBlue','frost','glowRed'][i])
  for(let i=0;i<7;i++){
    const x=-2.24+i*2.55,z=-37.66-i*.62,y=tunnel+.13*i
    box('slate',x,y-.46,z,2.54,.92,3.15)
    walk(x-1.27,z-1.57,x+1.27,z+1.57,y)
    box('brut',x,y+.387,z,.935,.774,.59)
    box('altar',x,y+.86,z,1.42,.176,.85)
    block(x-.71,z-.43,x+.71,z+.43,tunnel,y+1)
    box(i>3?'yellow':'white',x-1.16,y+1.1,z-.17,.13,2.21,2.87)
    block(x-1.23,z-1.6,x-1.09,z+1.26,tunnel,y+2.21)
    box('black',x,y+1.25,z,.023,.68,.022)
    box('black',x,y+1.4,z,.269,.021,.025)
  }
}

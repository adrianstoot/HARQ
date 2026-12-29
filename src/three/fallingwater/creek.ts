import * as T from 'three'

// Bear Run. Metres relative to the living-room flagstones. The profile of the
// ledges follows HABS PA-5346 sections. Individual rocks are interpretive.
const high = -3.03, low = -7.45
const sat = (x:number) => Math.min(1,Math.max(0,x))
const ramp = (a:number,b:number,x:number) => {const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const edge = (z:number) => -5.42+.37*Math.sin(z*1.35)+.12*Math.cos(z*4.43)+.055*Math.sin(z*8.6)
const undulation = (x:number,z:number) => Math.sin(x*.71+z*.48)+.48*Math.sin(x*1.26-z*1.7)+.21*Math.sin(x*3.1+z*2.83)

export function bank(x:number): [number,number] {
  const turn=Math.max(-x-6,0)
  const center=4.25+.62*turn + 1.65*ramp(26,42,x)*Math.sin(x*.2)
  const w=4.25+Math.min(3,.2*turn)+.88*ramp(-3,-8,x)
  const r=ramp(12,21,Math.abs(x-6))
  return [center-w+.45*r*Math.sin(x*.71),center+w+.48*r*Math.cos(x*.55)+1.85*ramp(0,5,turn)]
}

export function ground(x:number,z:number) {
  const [a,b]=bank(x)
  const shoulder=Math.max(a-z,z-b)
  const beneath=ramp(-4.3,-10.8,x)
  const rear=z<a
  const side=rear?-.12:-.31
  const uphill=rear?.37:.18
  const relief=ramp(5,16,shoulder)+ramp(25,41,Math.abs(x))
  const natural=side+Math.max(shoulder-(rear?10:4),0)*uphill+relief*(.37*undulation(x,z)+.72*Math.sin(x*.17+z*.19))
  const breakLine=ramp(-3.8,-7.7,x)*(1-ramp(-12.2,-19,x))
  const valley=ramp(34,56,Math.abs(x))*8.6
  const shelf=natural+valley-beneath*(rear?3.7:5.52)*(1-ramp(2,22,shoulder))
    -breakLine*(rear?1.52:2.33)*(1-ramp(1.7,6.1,shoulder))
  const bed=low+(high-low)*ramp(-2.2,-.18,x-edge(z))-.74+valley
  const outcrop=.17*undulation(x,z)
  const bluff=ramp(-12.2,-8,x)*(1-ramp(-6,-3.3,x))
  const slope=ramp(-.74,2.6,shoulder+outcrop+bluff*.72)
  // Bedding planes leave short shelves on the two banks. Fade the detail
  // at the driveway and at the surface of the upper pool.
  const face=T.MathUtils.lerp(bed+outcrop,shelf,slope)
  const courses=.063*Math.sin((face+.07*undulation(x,z))*10.6)+.19*undulation(1.7*x,z*1.25)
  const drive=ramp(4.5,9,x)*(1-ramp(24,27,x))*ramp(-6,-4.8,z)*(1-ramp(-.8,0,z))
  return T.MathUtils.lerp(face+courses*ramp(-.55,-1.5,face),-.052,drive)
}

export function creek(invalidate:()=>void,compact=false) {
  const root=new T.Group()
  root.name='Bear Run'
  let seed=1937,disposed=false
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const loader=new T.TextureLoader()
  const textures:T.Texture[]=[]
  function texture(path:string,normal=false){
    const t=loader.load('assets/'+path,()=>{if(!disposed)invalidate()})
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=4
    if(!normal)t.colorSpace=T.SRGBColorSpace
    textures.push(t)
    return t
  }
  function add(name:string,g:T.BufferGeometry,m:T.Material,cast=false){
    const obj=new T.Mesh(g,m)
    obj.name=name
    obj.castShadow=cast
    obj.receiveShadow=true
    root.add(obj)
    return obj
  }
  const gravel=texture('savoye/gravel_road_Diffuse.jpg')
  const suffix=compact?'-s.webp':'.webp'
  const rock=texture('fallingwater/pbr/ledge-color'+suffix)
  const rockN=texture('fallingwater/pbr/ledge-normal'+suffix,true)
  const grass=texture('savoye/leafy_grass_Diffuse.jpg')
  const hills=new T.MeshStandardMaterial({map:grass,roughness:.98,vertexColors:true})
  hills.onBeforeCompile=(shader)=>{
    shader.uniforms.bedRock={value:rock}
    shader.uniforms.drive={value:gravel}
    shader.vertexShader='varying vec3 terrain;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n terrain=position;')
    shader.fragmentShader='varying vec3 terrain; uniform sampler2D bedRock,drive;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        float road=smoothstep(4.,8.,terrain.x)*
          (1.-smoothstep(25.,30.,terrain.x))*(1.-smoothstep(1.7,2.5,abs(terrain.z+3.1)));
        vec3 weight=abs(normalize(cross(dFdx(terrain),dFdy(terrain))));
        weight*=weight;
        float patches=texture2D(map,terrain.xz*.052+terrain.y*.1).g;
        float stone=1.-smoothstep(-3.4,-.23,terrain.y+weight.y*(.5+5.*patches));
        vec3 moss=texture2D(map,vMapUv).rgb*vec3(.24,.34,.19)*(.65+patches*2.7);
        vec3 granite=texture2D(bedRock,terrain.zy*.36).rgb*weight.x+
          texture2D(bedRock,terrain.xz*.36).rgb*weight.y+
          texture2D(bedRock,terrain.xy*.36).rgb*weight.z;
        float strata=terrain.y*9.+granite.r*4.+terrain.x*.29;
        granite*=vec3(.25,.25,.21)*(.69+.11*sin(strata)+.09*sin(strata*3.2));
        vec3 gravel=texture2D(drive,vMapUv).rgb;
        diffuseColor.rgb*=mix(mix(moss,granite,stone),gravel,road);
      `)
  }
  const hill=new T.PlaneGeometry(1,1,218,156).rotateX(-Math.PI/2)
  const tint:number[]=[]
  for(let i=0;i<hill.attributes.position.count;i++){
    const p=hill.attributes.position
    // More samples near the stream, fewer in the distance.
    const warp=(n:number,s:number)=>n*s+n*n*n*(75-s)
    const x=warp(p.getX(i)*2,27),z=4+warp(p.getZ(i)*2,15),y=ground(x,z)
    p.setXYZ(i,x,y,z)
    hill.attributes.uv.setXY(i,x/4,z/4)
    const k=.74+.075*undulation(x,z)+.1*rand()
    tint.push(k*.82,k*.91,k*.79)
  }
  hill.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  hill.computeVertexNormals()
  add('Gorge',hill,hills)

  // Strata, weathered boulders and stream ballast are packed in one mesh.
  // Build chipped polygonal courses with slight overhang and a recessed foot.
  const stonePos:number[]=[],stoneUV:number[]=[],stoneRGB:number[]=[],indices:number[]=[]
  function boulder(x:number,y:number,z:number,w:number,h:number,d:number,wet:number,slab=false) {
    const base=stonePos.length/3, sides=slab?12:8
    const scale=.31+rand()*.23
    const spin=slab?(rand()-.5)*.68:rand()*Math.PI
    const a=Math.sin(spin),b=Math.cos(spin)
    const warm=1-.19*wet
    const radius=Array.from({length:sides},()=>.75+rand()*.39)
    const ring=slab?[.87,.98,1,.96]:[.84,1,.84,.42]
    const tilt=(rand()-.5)*(slab?.076:.42),lean=(rand()-.5)*(slab?.07:.29)
    for(let k=0;k<4;k++){
      const level=[-.72,-.34,.235,.49][k]
      for(let j=0;j<sides;j++){
        const theta=(j+.5)*2*Math.PI/sides
        const dx=Math.cos(theta),dz=Math.sin(theta)
        const r=ring[k]*radius[j]*(1+(rand()-.5)*(slab?.096:.24))*.5
        const erode=slab?Math.pow(dx**4+dz**4,.25):1
        const X=w*(dx*r/erode+lean*level),Z=d*dz*r/erode
        const pz=z+Z*b+X*a
        const px=x+X*b-Z*a
        const py=y+h*(level+(rand()-.5)*(slab?.19:.36))+tilt*X
        stonePos.push(px,py,pz)
        stoneUV.push((px+.45*py)/2.72,(pz+py*1.09)/2.72)
        const local=scale*(k===0?.31:k===1?.52:k===2?.82:1.13)*(1-.61*wet)
        const moss=k>1?sat(.38+.45*undulation(px,pz))*(1-wet):0
        stoneRGB.push(local*warm*(.93-.29*moss),local*(.86+.11*moss),local*(.74+.08*wet-.25*moss))
        if(k>0){
          const l=base+(k-1)*sides+j,r=base+(k-1)*sides+(j+1)%sides
          indices.push(l,l+sides,r,r,l+sides,r+sides)
        }
      }
    }
    const last=base+sides*3
    for(let i=1;i<sides-1;i++)indices.push(last,last+i+1,last+i,base,base+i,base+i+1)
  }

  // Three connected outcrops. Use a single stepped cross-section for each
  // bank and the fall line, displaced by inclined beds and cutting joints.
  // Rows run from the pool floor over the rim and into the bank fill.
  function escarpment(side:-1|0|1) {
    const start=side ? -23 : -.6
    const end=side ? 3 : 9.4
    const sections=side ? 156 : 83
    const layers=[.95,.27,.39,.86,.21,1.05,.17,.34,.84,.13,.55,.44,.17,.65,.66,.29,1.08]
    const profile:number[][]=[]
    let level=low-1
    for(const [i,h] of layers.entries()){
      const extension=.21*Math.sin(i*2.35)+.21*h
      for(const [f,d,k] of [[0,-.17,.23],[.14,.055,.52],[.76,.11,.73],[.94,.07,1.04],[1,-.15,.84]]){
        profile.push([level+f*h,d+extension,k,i])
      }
      level+=h
    }
    const n=profile.length
    const base=stonePos.length/3
    for(let i=0;i<=sections;i++){
      const s=start+(end-start)*i/sections
      const u=s+.047*Math.sin(s*8)
      const waterline=side ? bank(u)[side===1 ? 1 : 0] : edge(u)
      const shoulder=side ? ground(u,waterline+side*2.74)-.19 : high-.06
      // The first pier is founded on the downstream end of this bed.
      const prow=side<0 ? 1.91*ramp(-12,-7.2,u)*(1-ramp(-6.5,-4.9,u)) :
        side>0 ? .71*ramp(-14,-10,u)*(1-ramp(-9,-5,u)) : 0
      const rim=side ? Math.min(-1.9,shoulder+prow*.21-.45+.46*undulation(u,side*3.31)) : shoulder
      const join=side ? .21*Math.sin(u*1.7)+.13*Math.cos(u*2.4) : .03
      const joints=Math.pow(.5+.5*Math.cos(u*3.85+.67*Math.sin(u*2.2)),10)
      const coverage=side ? ramp(start,start+2.3,u)*(1-ramp(end-2.2,end,u)) : 1
      const height=low-.75+(rim-low+.75)*coverage
      for(const [j,[y,projection,light,layer]] of profile.entries()){
        const relief=undulation(u,layer*1.27)
        const depth=Math.max(y-height,0)
        const dip=.114*Math.sin(u*1.12+layer*.21)+.058*relief+.034*Math.cos(u*6.28+layer)
        const rise=.025*Math.sin(u*1.61)+.014*Math.cos(u*6.38)
        const Y=Math.min(y+dip,height+rise)-depth*.24
        const roof=ramp(-.18,.19,y-height)
        const undercut=side ? .15*(high-y)+.26*relief : -.24*Math.min(2,high-y)
        const broken=projection+undercut+join-.37*joints+.1*(rand()-.5)
        const lip=side ? prow*.65+.26+.17*relief : -.02
        const offset=lip+broken*(1.-roof*.72)-depth*.94-.09*Math.sin(u*6.3+layer*.4)
        const x=side ? u : waterline-Math.min(.01+depth*.12,offset)
        const z=side ? waterline-side*offset : u
        const acid=.57+.19*relief+.15*Math.sin(u*3.36+layer)
        const damp=side ? 1-ramp(low-.04,low+2.7,Y) : .92
        const k=(.54+.35*acid)*(.27+.77*light)*(1-.69*damp)*(1-.51*joints)
        stonePos.push(x,Y,z)
        stoneUV.push((x+Y*.23)/2.3,(z+Y*.7)/2.3)
        stoneRGB.push(k*.73,k*.69,k*.61)
        if(i&&j){
          const q=base+i*n+j
          if(side<=0)indices.push(q-n-1,q-1,q,q-n-1,q,q-n)
          else indices.push(q-n-1,q,q-1,q-n-1,q-n,q)
        }
      }
    }
  }
  escarpment(-1)
  escarpment(1)
  escarpment(0)
  // Scattered talus is embedded in the bank. Exclude both the water
  // stair and the field of view of the low camera at the plunge pool.
  for(const s of [-1,1])for(let i=0;i<208;i++){
    const x=-25+rand()*53
    const d=rand()**2*4.2
    const z=bank(x)[s===1?1:0]+s*(d+1.25)
    const y=ground(x,z)
    if(y>-.38||x< -6&&x>-18&&d<.62)continue
    const k=.12+rand()**2*.96
    boulder(x,y-k*.22,z,k*1.6,k*.73,k*1.3,.25+.35*sat(2-d),i%3!==0)
  }
  for(let i=0;i<390;i++){
    const x=rand()*51-28
    const [a,b]=bank(x)
    const z=a+rand()*(b-a)
    if((x> -9.5&&x< -5.1)||(x>-.5&&x<6&&z>2&&z<5))continue
    const size=.17+Math.pow(rand(),3)*(x< -8?1.73:.72)
    const y=Math.min(x> -5.1?high:low,ground(x,z)+.7)
    boulder(x,y-.22-size*.1,z,size*1.4,size*.78,size,.94)
  }
  for(let i=0;i<94;i++){
    const x=rand()*43-25,z=rand()*25-18
    if(z> -11&&x> -10 || z>1)continue
    const size=.42+rand()*1.91
    boulder(x,ground(x,z)-size*.18,z,size*1.52,size*.59,size,.15)
  }
  // Detached beds interrupt the lamination and catch spray at pool level.
  // Sink every block into a parent ledge, with a second layer of talus
  // near the waterline. Leave the plunge and the suspended stair open.
  for(const side of [-1,1])for(let i=0;i<100;i++){
    const x=-21+rand()*16
    const base=bank(x)[side>0?1:0]
    const over=i%4===0
    const d=over?-.4-rand()*.9:.08+rand()*2.68
    const z=base+side*d
    const y=over?low:Math.min(-2.01,ground(x,z))
    const size=.47+rand()**1.74*1.85
    boulder(x,y-.07,z,1.51*size,size*(.49+.53*rand()),size*1.27,over?.8:.33,rand()>.21)
  }
  const ledges=new T.BufferGeometry()
  ledges.setAttribute('position',new T.Float32BufferAttribute(stonePos,3))
  ledges.setAttribute('color',new T.Float32BufferAttribute(stoneRGB,3))
  ledges.setAttribute('uv',new T.Float32BufferAttribute(stoneUV,2))
  ledges.setIndex(indices)
  ledges.computeVertexNormals()
  const sandstone=new T.MeshStandardMaterial({map:rock,normalMap:rockN,normalScale:new T.Vector2(.84,.84),roughness:.79,vertexColors:true})
  sandstone.onBeforeCompile=shader=>{
    shader.uniforms.carpet={value:grass}
    shader.vertexShader='varying vec3 rockPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n rockPosition=position;')
    shader.fragmentShader='uniform sampler2D carpet; varying vec3 rockPosition;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 facet=normalize(cross(dFdx(rockPosition),dFdy(rockPosition)));
      vec3 axes=abs(facet);
      axes*=axes;
      vec3 r=rockPosition*vec3(.55,.65,.55);
      r.y+=.13*texture2D(map,r.xz*.19).g;
      vec3 mineral=texture2D(map,r.zy).rgb*axes.x+texture2D(map,r.xz).rgb*axes.y+texture2D(map,r.xy).rgb*axes.z;
      float bedding=rockPosition.y*30.+mineral.g*2.4+rockPosition.x*1.31+sin(rockPosition.z*2.);
      float seam=pow(.5+.5*cos(bedding),5.)*(1.-axes.y);
      vec3 carpetColor=texture2D(carpet,r.xz*.64+r.y*.27).rgb;
      float runoff=texture2D(map,r.xy*.27+r.zz*.47).g;
      float salt=texture2D(map,r.xy*2.7+r.zz*1.3).g;
      mineral=mix(vec3(dot(mineral,vec3(.26,.65,.09))),mineral,.54);
      mineral*=vec3(.81,.9,1.)*(.6+.85*runoff+.64*salt);
      float exposed=smoothstep(-7.3,-4.95,rockPosition.y);
      float lichen=smoothstep(.085,.29,carpetColor.g+axes.y*.068)*exposed*(.25+.75*axes.y);
      float wetness=1.-exposed*(1.-smoothstep(.2,.52,carpetColor.r));
      vec3 moss=mix(vec3(.08,.14,.044),carpetColor*.52,.48);
      diffuseColor.rgb*=mix(mineral*(1.-.39*seam),moss,lichen*.82);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.87,.41,wetness);
    `).replace('#include <normal_fragment_maps>',`
      vec3 nx=texture2D(normalMap,r.zy).xyz*2.-1.;
      vec3 ny=texture2D(normalMap,r.xz).xyz*2.-1.;
      vec3 nz=texture2D(normalMap,r.xy).xyz*2.-1.;
      vec3 variation=axes.x*vec3(0.,nx.y,nx.x)+axes.y*vec3(ny.x,0.,ny.y)+axes.z*vec3(nz.xy,0.);
      normal=normalize(mix(normal,mat3(viewMatrix)*facet,.4)+.79*mat3(viewMatrix)*variation);
    `)
  }
  add('Pottsville',ledges,sandstone,true)

  // A seamless 4-octave turbulence lookup shared by ripples, falling sheets,
  // foam and fine spray. Advection and ballistic motion run on the GPU.
  const values=Float32Array.from({length:256*256},()=>rand())
  function sample(px:number,py:number,n:number){
    const i=Math.floor(px),j=Math.floor(py)
    const at=(u:number,v:number)=>values[(u%n)+(v%n)*256]
    const tx=ramp(0,1,px-i),ty=ramp(0,1,py-j)
    return T.MathUtils.lerp(T.MathUtils.lerp(at(i,j),at(i+1,j),tx),T.MathUtils.lerp(at(i,j+1),at(i+1,j+1),tx),ty)
  }
  const bytes=new Uint8Array(256*256)
  for(let i=0;i<bytes.length;i++){
    const u=(i&255)/256,v=(i>>8)/256
    bytes[i]=255*(.48*sample(16*u,16*v,16)+.28*sample(32*u,32*v,32)+.16*sample(64*u,64*v,64)+.08*values[i])
  }
  const noise=new T.DataTexture(bytes,256,256,T.RedFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.generateMipmaps=true
  noise.minFilter=T.LinearMipmapLinearFilter
  noise.magFilter=T.LinearFilter
  noise.needsUpdate=true
  textures.push(noise)
  const uniforms={tFlow:{value:0},volume:{value:1},turb:{value:noise}}
  const turbulence=`
    uniform sampler2D turb;
    uniform float tFlow, volume;
    float fb(vec2 p){return texture2D(turb,p).r;}
  `
  const water=new T.MeshStandardMaterial({
    roughness:.165,metalness:.18,transparent:true,opacity:.91,depthWrite:false,side:T.DoubleSide
  })
  water.onBeforeCompile=(shader)=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='varying vec3 creekPosition; uniform float tFlow,volume;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        vec3 transformed = position;
        transformed.y+=volume*(.009*sin(3.13*position.x+2.7*tFlow+.71*position.z)+.007*sin(4.21*position.z+tFlow+1.9*position.x));
        creekPosition=transformed;
      `)
    shader.fragmentShader='varying vec3 creekPosition;\n'+turbulence+shader.fragmentShader
      .replace('#include <color_fragment>',`
        vec2 p=creekPosition.xz;
        float pool=1.-smoothstep(-7.3,-4.0,creekPosition.y);
        float velocity=volume*.32+.68;
        float hit=p.x+5.4+velocity*(1.64+.24*sin(p.y*4.3))-.25*sin(2.1*p.y);
        float mask=smoothstep(.04,.44,abs(p.y-4.67))*.85+.15;
        float impact=pool*exp(-abs(hit)*.74)*(1.-smoothstep(2.5,4.,abs(p.y-4.68)))*mask;
        vec2 drift=vec2(tFlow*.29,0.);
        float curl=fb(.28*p+drift);
        vec2 motion=vec2(.31,.78)*p + drift + vec2(curl*.085,curl*.033);
        float n=fb(motion);
        float micro=fb(motion*3.1-drift*2.7);
        float whirl=fb(.17*p+drift*.64);
        float bubbles=fb(1.7*motion+vec2(.17*whirl,.32*curl));
        float white=smoothstep(.46,.79,n*.29+micro*.26+bubbles*.18+impact*(.4+whirl*.39)*volume);
        float race=(1.-pool)*(1.-smoothstep(-5.4,-3.3,p.x));
        white=max(white,race*smoothstep(.32,.68,n*.56+micro*.44));
        vec3 current=mix(vec3(.004,.012,.013),vec3(.049,.089,.073),whirl*.67+impact*.33);
        diffuseColor.rgb=mix(current,vec3(.56,.68,.65),white);
        diffuseColor.a=min(1.,.85+white*.15);
      `)
      .replace('#include <normal_fragment_maps>',`
        vec2 slope=vec2(fb(motion+vec2(.011,0.))-n,fb(motion+vec2(0.,.011))-n);
        vec3 ripple=normalize(vec3(slope.x*(1.68+impact),1.,slope.y*(1.6+impact)));
        normal=normalize(mat3(viewMatrix)*ripple);
      `)
  }
  water.forceSinglePass=true
  for(const upper of [true,false]){
    const segments=upper?73:91
    const sheet=new T.PlaneGeometry(1,1,segments,upper?78:28).rotateX(-Math.PI/2)
    const p=sheet.attributes.position
    for(let i=0;i<p.count;i++){
      const fraction=p.getX(i)+.5
      const x=upper?T.MathUtils.lerp(-5.4,68,fraction):T.MathUtils.lerp(-68,-5.4,fraction)
      const [a,b]=bank(x)
      const z=T.MathUtils.lerp(a-.85,b+.85,p.getZ(i)+.5)
      const warped=x+(edge(z)+5.4)*(1-ramp(0,4,x+5.4))
      p.setXYZ(i,upper?warped-.062:x,upper?high:low,z)
    }
    sheet.computeVertexNormals()
    const stream=add(upper?'Upper run':'Plunge pool',sheet,water)
    stream.renderOrder=1
  }

  // With t the normalised time of flight, y decreases as t². Subdivide
  // individual sheets along the broken crest and split their edges into lace.
  const curtain=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      uniform float tFlow,volume;
      varying vec2 st;
      varying vec3 world;
      varying float seed;
      attribute float channel;
      void main(){
        st=uv;
        seed=channel;
        float t=uv.y;
        vec3 q=position;
        float s=sin(q.z*11.2+tFlow*.48)+.47*sin(q.z*22.2-tFlow*.95);
        float v=t-tFlow;
        q.x-=t*(.53*(volume-1.)+.11*s+.055*sin(v*25.+q.z*6.));
        q.z+=t*(.042*sin(16.*v+4.*q.z)+.032*s);
        world=q;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
      }
    `,
    fragmentShader:turbulence+`
      varying vec2 st;
      varying vec3 world;
      varying float seed;
      void main(){
        float flight=st.y;
        float v=flight-tFlow*1.035;
        float u=world.z+.032*flight*sin(world.z*11.+v*10.);
        // The channel splits at steps in the lip. Low flow exposes the damp
        // ledge between ribbons, while high water overruns the saddles.
        float ridge=.32*cos(4.6*(u-4.67))+.25*cos(2.21*(u-4.67))+.087*sin(u*13.);
        float gate=smoothstep(.04,.63,volume*.71-ridge-.2);
        float broad=fb(vec2(u*.29+seed,v*.17));
        float stria=fb(vec2(u*1.64,v*.33)+seed);
        float lace=fb(vec2(u*7.7,v*1.05));
        float spray=fb(vec2(u*3.22,v*2.41));
        float band=smoothstep(.0,.13,min(st.x,1.-st.x));
        float w=.42*broad+.28*stria+.18*lace+.12*spray;
        float body=smoothstep(.25,.68,w+volume*.025-.112*flight);
        float a=band*body*(.57+volume*.35)*(.06+.94*gate);
        a*=mix(1.,smoothstep(.19,.62,spray),.7*flight);
        float glints=smoothstep(.55,.78,lace)*smoothstep(.3,.72,spray);
        vec3 col=mix(vec3(.034,.079,.086),vec3(.94,1.05,1.12),smoothstep(.27,.69,w+.11*flight));
        col+=vec3(.48)*glints;
        gl_FragColor=vec4(col,min(.975,a));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  curtain.forceSinglePass=true
  const fall:number[]=[],fallUV:number[]=[],channel:number[]=[],faces:number[]=[]
  function cascade(start:number,width:number,travel:number){
    const count=Math.ceil(width*24),stride=count+1,offset=fall.length/3,seed=rand()*7.2
    for(let i=0;i<=28;i++)for(let j=0;j<=count;j++){
      const u=j/count,t=i/28
      const z=start+width*u
      const x=edge(z)-t*(travel+.22*Math.sin(5.2*z)+.115*Math.sin(z*12.3))
      fall.push(x,high+.022+(low-high-.24)*t*t,z+.18*t*t)
      fallUV.push(u,t)
      channel.push(seed)
      const id=offset+i*stride+j
      if(i&&j)faces.push(id-stride-1,id-stride,id,id-stride-1,id,id-1)
    }
  }
  cascade(.91,7.77,1.35)
  cascade(2.2,2.54,1.77)
  cascade(4.83,2.98,1.98)
  for(let i=0;i<24;i++)cascade(2.08+rand()*5.51,.12+rand()*.64,1.32+rand()*1.13)
  const falls=new T.BufferGeometry()
  falls.setAttribute('position',new T.Float32BufferAttribute(fall,3))
  falls.setAttribute('uv',new T.Float32BufferAttribute(fallUV,2))
  falls.setAttribute('channel',new T.Float32BufferAttribute(channel,1))
  falls.setIndex(faces)
  add('Falls',falls,curtain).renderOrder=2

  const mist=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec3 launch;
      uniform float tFlow,volume;
      varying float opacity;
      void main(){
        float t=fract(tFlow*launch.x+launch.z);
        vec3 p=position;
        p.x-=t*launch.y*volume-.19*sin(launch.z*45.);
        p.z+=t*sin(launch.z*74.)*.4;
        p.y+=4.*t*(1.-t)*(.11+launch.y*.25)*volume;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((35.+launch.y*84.)/-mv.z,1.,45.);
        opacity=(1.-t*t)*volume*.43;
      }
    `,
    fragmentShader:`
      varying float opacity;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.87,.95,1.,opacity*(1.-smoothstep(.01,.5,r)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  const particles=new T.BufferGeometry()
  const plumes:number[]=[],speeds:number[]=[]
  for(let i=0;i<3600;i++){
    const z=2.06+rand()*5.84
    plumes.push(edge(z)-1.51-rand()*.99,low+.024,z+.16)
    speeds.push(.85+rand()*1.24,rand()*1.78,rand())
  }
  particles.setAttribute('position',new T.Float32BufferAttribute(plumes,3))
  particles.setAttribute('launch',new T.Float32BufferAttribute(speeds,3))
  const foam=new T.Points(particles,mist)
  foam.renderOrder=3
  root.add(foam)

  let last=0
  return {
    root,
    tick(seconds:number,flow:number){
      const dt=T.MathUtils.clamp(seconds-last,0,.1)
      last=seconds
      uniforms.tFlow.value+=dt*(.4+.6*flow)
      uniforms.volume.value=flow
    },
    dispose(){
      disposed=true
      textures.forEach(t=>t.dispose())
      root.traverse(n=>{
        if(n instanceof T.Mesh||n instanceof T.Points)n.geometry.dispose()
      })
      for(const m of [hills,sandstone,water,curtain,mist])m.dispose()
    }
  }
}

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
  const w=4.25+Math.min(3,.2*turn)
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
  const shelf=natural-beneath*(rear?3.7:5.52)*(1-ramp(2,22,shoulder))
  const bed=low+(high-low)*ramp(-2.2,-.18,x-edge(z))-.74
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

export function creek(invalidate:()=>void) {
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
  const rock=texture('acropolis/rock_boulder_dry_Diffuse.jpg')
  const rockN=texture('acropolis/rock_boulder_dry_nor_gl.jpg',true)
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
  function boulder(x:number,y:number,z:number,w:number,h:number,d:number,wet:number,slab=false,behindFalls=false) {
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
        // The broken lip is a boundary, so projecting slabs cannot pierce
        // the sheet even at the minimum flow setting.
        const px=Math.max(x+X*b-Z*a,behindFalls?edge(pz)+.14:-100)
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

  for(let i=0;i<6;i++) {
    // The massive, horizontal sandstone shelf under the house.
    const z=-.05+i*1.8
    const head=edge(z)
    boulder(head+2.55,-4.08,z,5.75,1.54,2.44,1,true,true)
    for(let k=0;k<5;k++)boulder(head+2.6-.12*k,-4.98-k*.56,z,5.7,.74,2.48,.89,true,true)
  }
  for(const s of [-1,1]){
    for(let i=0;i<98;i++){
      const x=-34+i*.72+rand()*.26
      const z=bank(x)[s===1?1:0]+s*(rand()*1.14-.18)
      const y=ground(x,z)
      const water=x< -6?low:high
      for(let k=0;k<3;k++){
        const size=.31+rand()*.46
        const level=y+k*.31-.62
        const cutoff=x>2&&s<0?-.3:-.46
        if(level+size*.5>cutoff)continue
        boulder(x,level,z+s*k*.17,1.21+rand()*1.85,size,1.34+rand()*.84,
          sat(.94-(level-water)*.28),true)
      }
    }
  }
  for(let i=0;i<450;i++){
    const x=rand()*51-28
    const [a,b]=bank(x)
    const z=a+rand()*(b-a)
    if((x> -9.5&&x< -5.1)||(x>-.5&&x<6&&z>2&&z<5))continue
    const size=.17+Math.pow(rand(),3)*(x< -8?1.73:.72)
    const y=x> -5.1?high:low
    boulder(x,y-.22-size*.1,z,size*1.4,size*.78,size,.94)
  }
  for(let i=0;i<94;i++){
    const x=rand()*43-25,z=rand()*25-18
    if(z> -11&&x> -10 || z>1)continue
    const size=.42+rand()*1.91
    boulder(x,ground(x,z)-.09,z,size*1.52,size*.59,size,.15)
  }
  // Fractured shoulders at both sides of the cascade. Blend the sandstone
  // courses into the banks with smaller splinters and mossy sloping faces.
  for(const s of [-1,1]){
    for(let i=0;i<104;i++){
      const x=-5.85-rand()*9.7
      const dist=rand()*4.1-.41
      const z=bank(x)[s===1?1:0]+s*dist
      const y=ground(x,z)
      const k=.18+rand()**2*1.33
      if(y+k*.35>-.42||x>-8.9&&dist<1.6)continue
      boulder(x,y-.13,z,k*1.92,k*.48,k*1.35,.25+.36*sat(2-dist),i%4!==0)
    }
    // Broad broken courses are keyed back into the hillside. Stagger the
    // courses across the valley, varying the thickness and surface spalls.
    let base=low-.29
    for(const h of [.84,.19,.63,.48,.27,.87,.24,.68,.21]){
      const x=-6.32+rand()*.51+(base+4.4)*.36
      const z=4.25+s*(5.38+rand()*.26)
      const wet=.89-.066*(base-low)
      boulder(x,base+.5*h,z,5.1+rand()*1.7,h*1.26,3.7,wet,true)
      boulder(x-1.79,base+.5*h,z-.38*s,2.1+rand(),h*1.1,2.64,wet,true)
      base+=h
    }
  }
  // The downstream pier sits on an exposed seam. Continue the seam back
  // into the gorge rather than ringing the water with detached round rocks.
  for(let i=0;i<8;i++){
    const y=-6.6+i*.44
    boulder(-7.73+.09*i,y,-.55,5.7+rand(),.58,4.94,.83-i*.05,true)
  }
  for(const s of [-1,1])for(let i=0;i<55;i++){
    const x=-9-rand()*12.6
    const z=bank(x)[s===1?1:0]+s*(.65+rand()*2.9)
    const y=ground(x,z)
    const width=1.2+rand()*2.9
    boulder(x,y-.18,z,width,.29+rand()*.64,width*.73,.35,true)
  }
  const ledges=new T.BufferGeometry()
  ledges.setAttribute('position',new T.Float32BufferAttribute(stonePos,3))
  ledges.setAttribute('color',new T.Float32BufferAttribute(stoneRGB,3))
  ledges.setAttribute('uv',new T.Float32BufferAttribute(stoneUV,2))
  ledges.setIndex(indices)
  ledges.computeVertexNormals()
  const sandstone=new T.MeshStandardMaterial({map:rock,normalMap:rockN,normalScale:new T.Vector2(.84,.84),roughness:.69,vertexColors:true})
  sandstone.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 rockPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n rockPosition=position;')
    shader.fragmentShader='varying vec3 rockPosition;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 facet=normalize(cross(dFdx(rockPosition),dFdy(rockPosition)));
      vec3 axes=abs(facet);
      axes*=axes;
      vec3 r=rockPosition*vec3(.42,.55,.42);
      vec3 mineral=texture2D(map,r.zy).rgb*axes.x+texture2D(map,r.xz).rgb*axes.y+texture2D(map,r.xy).rgb*axes.z;
      float bedding=rockPosition.y*30.+mineral.g*2.4+rockPosition.x*1.31+sin(rockPosition.z*2.);
      float seam=pow(.5+.5*cos(bedding),5.)*(1.-axes.y);
      float lichen=smoothstep(.15,.43,mineral.g)*axes.y*smoothstep(-6.8,-1.7,rockPosition.y);
      diffuseColor.rgb*=mineral*(1.-.29*seam)*mix(vec3(1.),vec3(.58,.82,.39),lichen);
    `).replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal=normalize(mix(normal,mat3(viewMatrix)*facet,.63));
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
        float impact=pool*exp(-abs(p.x+7.56)*.78)*(1.-smoothstep(3.8,5.3,abs(p.y-4.58)));
        vec2 drift=vec2(tFlow*.29,0.);
        float curl=fb(.28*p+drift);
        vec2 motion=vec2(.31,.78)*p + drift + vec2(curl*.085,curl*.033);
        float n=fb(motion);
        float micro=fb(motion*3.1-drift*2.7);
        float whirl=fb(.17*p+drift*.64);
        float white=smoothstep(.52,.9,n*.45+micro*.26+impact*(.4+whirl*.52)*volume);
        float race=(1.-pool)*(1.-smoothstep(-5.4,-3.3,p.x));
        white=max(white,race*smoothstep(.32,.68,n*.56+micro*.44));
        vec3 current=mix(vec3(.012,.029,.026),vec3(.087,.15,.13),whirl*.67+impact*.33);
        diffuseColor.rgb=mix(current,vec3(.74,.87,.85),white);
        diffuseColor.a=min(1.,.85+white*.15);
      `)
      .replace('#include <normal_fragment_maps>',`
        vec2 slope=vec2(fb(motion+vec2(.011,0.))-n,fb(motion+vec2(0.,.011))-n);
        vec3 ripple=normalize(vec3(slope.x*(1.1+impact),1.,slope.y*1.95));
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
        q.x-=t*(.26*(volume-1.)+.084*s);
        q.z+=t*(.096*sin(9.*st.y+4.*q.z-2.7*tFlow)+.064*s);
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
        float u=world.z+.039*flight*sin(world.z*11.+v*10.);
        float broad=fb(vec2(u*.55+seed,v*.14));
        float stria=fb(vec2(u*2.78,v*.36)+seed);
        float lace=fb(vec2(u*6.84,v*.96));
        float spray=fb(vec2(u*3.22,v*2.41));
        float mask=min(st.x,1.-st.x);
        float band=smoothstep(.0,.125,mask);
        float w=.42*broad+.34*stria+.15*lace+.09*spray;
        float body=smoothstep(.275,.76,w+volume*.06-.117*flight);
        float a=band*body*(.6+volume*.32);
        a*=mix(1.,smoothstep(.12,.57,spray),.46*flight);
        vec3 col=mix(vec3(.043,.112,.12),vec3(.84,.94,.96),smoothstep(.24,.74,w+.11*flight));
        col+=vec3(.1)*smoothstep(.48,.81,spray)*flight;
        gl_FragColor=vec4(col,min(.975,a));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  curtain.forceSinglePass=true
  const fall:number[]=[],fallUV:number[]=[],channel:number[]=[],faces:number[]=[]
  function cascade(start:number,width:number,travel:number){
    const count=Math.ceil(width*16),stride=count+1,offset=fall.length/3,seed=rand()*7.2
    for(let i=0;i<=18;i++)for(let j=0;j<=count;j++){
      const u=j/count,t=i/18
      const z=start+width*u
      const x=edge(z)-t*(travel+.22*Math.sin(5.2*z))
      fall.push(x,high+.022+(low-high-.24)*t*t,z+.18*t*t)
      fallUV.push(u,t)
      channel.push(seed)
      const id=offset+i*stride+j
      if(i&&j)faces.push(id-stride-1,id-stride,id,id-stride-1,id,id-1)
    }
  }
  cascade(.02,8.52,1.68)
  cascade(.39,7.53,1.88)
  for(let i=0;i<17;i++)cascade(rand()*7.83,.21+rand()*.94,1.3+rand()*1.34)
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
        p.x-=t*launch.y*volume;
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
        gl_FragColor=vec4(.86,.95,.98,opacity*(1.-smoothstep(.05,.5,r)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  const particles=new T.BufferGeometry()
  const plumes:number[]=[],speeds:number[]=[]
  for(let i=0;i<1800;i++){
    const z=rand()*8.35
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

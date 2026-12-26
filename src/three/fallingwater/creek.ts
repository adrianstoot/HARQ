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
  const uphill=rear?.37:.265
  const relief=ramp(5,16,shoulder)+ramp(25,41,Math.abs(x))
  const natural=side+Math.max(shoulder-(rear?10:4),0)*uphill+relief*(.37*undulation(x,z)+.72*Math.sin(x*.17+z*.19))
  const shelf=natural-beneath*(rear?3.7:6.14)*(1-ramp(2,20,shoulder))
  const bed=low+(high-low)*ramp(-2.2,-.18,x-edge(z))-.74
  const outcrop=.17*undulation(x,z)
  const bluff=ramp(-12.2,-8,x)*(1-ramp(-6,-3.3,x))
  const slope=ramp(-.74,2.1,shoulder+.42*outcrop+bluff*.91)
  const drive=ramp(4.5,9,x)*(1-ramp(24,27,x))*ramp(-6,-4.8,z)*(1-ramp(-.8,0,z))
  return T.MathUtils.lerp(T.MathUtils.lerp(bed+outcrop,shelf,slope),-.052,drive)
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
        float stone=1.-smoothstep(-2.35,-.3,terrain.y);
        vec3 moss=texture2D(map,vMapUv).rgb*vec3(.39,.64,.41);
        vec3 weight=abs(normalize(cross(dFdx(terrain),dFdy(terrain))));
        weight*=weight;
        vec3 granite=texture2D(bedRock,terrain.zy*.36).rgb*weight.x+
          texture2D(bedRock,terrain.xz*.36).rgb*weight.y+
          texture2D(bedRock,terrain.xy*.36).rgb*weight.z;
        granite*=vec3(.39,.47,.44);
        vec3 gravel=texture2D(drive,vMapUv).rgb;
        diffuseColor.rgb*=mix(mix(moss,granite,stone),gravel,road);
      `)
  }
  const hill=new T.PlaneGeometry(1,1,190,126).rotateX(-Math.PI/2)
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
    const scale=.38+rand()*.275
    const spin=slab?(rand()-.5)*.24:rand()*Math.PI
    const a=Math.sin(spin),b=Math.cos(spin)
    const warm=1-.19*wet
    const radius=Array.from({length:sides},()=>.89+rand()*.2)
    const ring=slab?[.79,.98,1,.83]:[.7,1,.92,.6]
    for(let k=0;k<4;k++){
      const level=[-.51,-.35,.32,.49][k]
      for(let j=0;j<sides;j++){
        const theta=(j+.5)*2*Math.PI/sides
        const dx=Math.cos(theta),dz=Math.sin(theta)
        const r=ring[k]*radius[j]*(.875+rand()*.24)*.5
        const erode=slab?Math.max(Math.abs(dx),Math.abs(dz)):1
        const X=w*dx*r/erode,Z=d*dz*r/erode
        const px=x+X*b-Z*a,pz=z+Z*b+X*a
        const py=y+h*(level+(rand()-.5)*(slab?.17:.26))+.023*X
        stonePos.push(px,py,pz)
        stoneUV.push((px+.45*py)/2.72,(pz+py*1.09)/2.72)
        const local=scale*(k===0?.31:k===1?.52:k===2?.82:1.13)*(1-.61*wet)
        const moss=k>1?(.51+.41*undulation(x,z))*(1-wet):0
        stoneRGB.push(local*warm*(.87-.42*moss),local*(.92+.19*moss),local*(.87+.04*wet-.31*moss))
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
    boulder(head+2.55,-3.93,z,5.75,1.66,2.44,1,true)
    for(let k=0;k<5;k++)boulder(head+2.6-.24*k,-4.98-k*.56,z,5.7,.74,2.48,.89,true)
  }
  for(const s of [-1,1]){
    for(let i=0;i<98;i++){
      const x=-34+i*.72+rand()*.26
      const z=bank(x)[s===1?1:0]+s*(rand()*.88-.29)
      const y=ground(x,z)
      const water=x< -6?low:high
      for(let k=0;k<3;k++){
        const size=.61+rand()*.62
        const level=y+k*.68-.58
        const cutoff=x>2&&s<0?-.3:-.46
        if(level+size*.5>cutoff)continue
        boulder(x,level,z+s*k*.21,1.57+rand()*1.4,size,1.21+rand()*.97,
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
    const size=.42+rand()*2.2
    boulder(x,ground(x,z)-.06,z,size*1.52,size*.85,size,.15,true)
  }
  // Fractured shoulders at both sides of the cascade. Blend the sandstone
  // courses into the banks with smaller splinters and mossy sloping faces.
  for(const s of [-1,1]){
    for(let i=0;i<53;i++){
      const x=-6.66-rand()*6.6
      const dist=rand()*2.9-.88
      const z=bank(x)[s===1?1:0]+s*dist
      const y=ground(x,z)
      const k=.48+rand()*.89
      boulder(x,y-.07,z,k*1.92,k*.8,k*1.34,.26+.36*sat(2-dist),i%3===0)
    }
    for(let i=0;i<23;i++){
      const x=-6-rand()*1.52
      const z=4.25+s*(4.61+rand()*.82)
      const y=low+.15+i*.19
      const k=.59+rand()*.72
      boulder(x,y,z,k*2.15,k*.88,k*1.47,.55+rand()*.3,i%4!==1)
    }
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
      vec3 axes=abs(normalize(cross(dFdx(rockPosition),dFdy(rockPosition))));
      axes*=axes;
      vec3 r=rockPosition*vec3(.42,.55,.42);
      diffuseColor.rgb*=texture2D(map,r.zy).rgb*axes.x+texture2D(map,r.xz).rgb*axes.y+texture2D(map,r.xy).rgb*axes.z;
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
        vec3 current=mix(vec3(.018,.035,.035),vec3(.11,.18,.16),whirl*.67+impact*.33);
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
    const sheet=new T.PlaneGeometry(1,1,segments,28).rotateX(-Math.PI/2)
    const p=sheet.attributes.position
    for(let i=0;i<p.count;i++){
      const fraction=p.getX(i)+.5
      const x=upper?T.MathUtils.lerp(-5.4,68,fraction):T.MathUtils.lerp(-68,-5.4,fraction)
      const [a,b]=bank(x)
      const z=T.MathUtils.lerp(a-.85,b+.85,p.getZ(i)+.5)
      const warped=x+(edge(z)+5.4)*(1-ramp(0,4,x+5.4))
      p.setXYZ(i,upper?warped-.028:x,upper?high:low,z)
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
        float body=smoothstep(.245,.765,w+volume*.062-.068*flight);
        float a=band*body*(.59+volume*.32);
        vec3 col=mix(vec3(.095,.17,.19),vec3(.88,.96,1.),smoothstep(.225,.745,w+.08*flight));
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
  cascade(.02,8.52,1.82)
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

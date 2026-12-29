import * as T from 'three'
import {berlinPlants as gardenPlants} from './planting'

// Coordinates follow the gallery, so Potsdamer Straße runs along Z. Heights
// interpolate between the east steps and the west service road.
function street(x:number) { return T.MathUtils.clamp(-1.05+(x-40)/30,-4.25,-1.05) }

export function landscape(invalidate:()=>void){
  const root=new T.Group()
  root.name='Kulturforum · Potsdamer Straße · Skulpturengarten'
  // Radiance retained for reflections. Map the HDR sky separately so the
  // blue hour does not clip the clouds when the gallery lighting comes on.
  const air=new T.ShaderMaterial({
    uniforms:{clouds:{value:null as T.Texture|null},twilight:{value:0}},
    side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform sampler2D clouds;
      uniform float twilight;
      void main(){
        vec3 d=normalize(ray);
        vec2 st=vec2(atan(d.z,d.x)*.159154943+.5,asin(clamp(d.y,-1.,1.))*.318309886+.5);
        vec3 hdr=texture2D(clouds,vec2(fract(st.x+.045),st.y)).rgb;
        float altitude=smoothstep(-.018,.37,d.y);
        vec3 evening=mix(vec3(.58,.65,.79),vec3(.076,.179,.415),sqrt(altitude));
        vec3 blue=mix(vec3(.81,1.,1.2),vec3(.25,.49,.9),sqrt(altitude));
        float haze=dot(hdr,vec3(.24,.62,.14));
        vec3 sky=mix(blue,evening,twilight)*(.58+.61*haze/(.67+haze));
        sky+=hdr/(1.+hdr)*vec3(.27,.21,.17)*(1.-.68*twilight);
        gl_FragColor=vec4(sky,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const heavens=new T.Mesh(new T.SphereGeometry(1,32,20),air)
  heavens.frustumCulled=false
  heavens.visible=false
  heavens.renderOrder=10
  root.add(heavens)
  const compact=window.innerWidth<760
  let seed=1968,disposed=false
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const textures:T.Texture[]=[]
  const loader=new T.TextureLoader()
  function texture(path:string,raw=false){
    const map=loader.load('assets/'+path,()=>{if(!disposed)invalidate()})
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.colorSpace=raw?T.NoColorSpace:T.SRGBColorSpace
    map.anisotropy=compact?2:6
    textures.push(map)
    return map
  }
  const paving=(name:string)=>new T.MeshStandardMaterial({
    map:texture('v6/kamakura/surfaces/'+name+'.webp'),
    normalMap:compact?null:texture('v6/kamakura/surfaces/'+name+'-n.webp',true),
    normalScale:new T.Vector2(.29,.29),vertexColors:true,roughness:.89
  })
  const materials={
    concrete:paving('concrete'),asphalt:paving('asphalt'),
    grass:new T.MeshStandardMaterial({map:texture('savoye/leafy_grass_Diffuse.jpg'),vertexColors:true,roughness:.99}),
    paint:new T.MeshStandardMaterial({vertexColors:true,roughness:.76}),
    water:new T.MeshStandardMaterial({vertexColors:true,roughness:.16,metalness:.4})
  }
  // Grade-following surfaces are split at the two changes of slope. The
  // gallery podium and the open-air courtyard are cut out of this mesh.
  type Surface=keyof typeof materials
  const batch=()=>({xy:[] as number[],uv:[] as number[],col:[] as number[],idx:[] as number[]})
  const batches=new Map<Surface,ReturnType<typeof batch>>()
  function strip(m:Surface,x:number,z:number,X:number,Z:number,tint:number,offset=0,
    slope=0,fixed?:number){
    let b=batches.get(m)
    if(!b){b=batch();batches.set(m,b)}
    const cuts=[x,...[-56,40].filter(i=>x<i&&i<X),X]
    const color=new T.Color(tint)
    for(let i=1;i<cuts.length;i++){
      const start=b.xy.length/3,scale=m==='paint'?1:3.3
      for(const [u,v] of [[cuts[i-1],z],[cuts[i-1],Z],[cuts[i],Z],[cuts[i],z]]){
        const w=v+slope*u
        b.xy.push(u,(fixed??street(u))+offset,w)
        b.uv.push(u/scale,w/scale)
        b.col.push(color.r,color.g,color.b)
      }
      b.idx.push(start,start+1,start+2,start,start+2,start+3)
    }
  }
  const pave=0xc4bdb2,road=0x9c9b99,grass=0x98b885,ivory=0xd4cdc1,metal=0x3c4448
  strip('concrete',-268,-294,-75.3,273,pave)
  strip('concrete',-75.3,-294,-48.6,-39.6,pave)
  strip('concrete',-48.6,-294,54,-50.4,pave)
  strip('concrete',-75.3,54,54,273,pave)
  strip('concrete',16.8,43.2,54,54,pave)
  strip('concrete',54,-294,272,273,pave)
  strip('grass',-260,-52,-95,66,grass,.022)
  strip('grass',-82,-39,-75.4,53,grass,.025)
  strip('grass',-24,-181,51,-74,grass,.019)
  strip('grass',90,-179,107,30,grass,.02)
  strip('asphalt',-91,-61,-84,88,road,.04)
  strip('asphalt',-247,-66,61,-58,road,.045)
  strip('asphalt',61,-280,85,58,road,.04)
  strip('grass',70,-245,76,-76,grass,.06)
  strip('grass',70,-50,76,45,grass,.06)
  strip('grass',-173,67,55,77,grass,.062,-.225)
  // Approximate bend of the Landwehrkanal and its embankment, behind the
  // avenue of trees. Distant strips are scenery, not part of the walk graph.
  strip('asphalt',-177,78,101,88,road,.075,-.31)
  strip('water',-193,93,164,119,0x53777b,.09,-.31)
  strip('asphalt',-198,122,168,132,road,.09,-.31)
  strip('asphalt',61,57,85,251,road,.13)
  for(const x of [61,69.8,76.1,84.86])strip('concrete',x,-205,x+.14,47,ivory,.062)
  for(let i=-16;i<7;i++)for(const x of [65.52,80.14])strip('paint',x,i*7,x+.13,i*7+3,ivory,.069)
  for(let i=-17;i<6;i++)strip('paint',i*9,-62.05,i*9+4,-61.92,ivory,.068)
  for(let i=0;i<6;i++)strip('paint',63+i*3.6,-56,64.7+i*3.6,-55.65,ivory,.067)

  const shape=new T.Object3D()
  function cluster(g:T.BufferGeometry,material:T.Material,cast=true){
    const poses:T.Matrix4[]=[],colors:T.Color[]=[]
    function add(x:number,y:number,z:number,w:number,h:number,d:number,tint:number,ry=0,rx=0,rz=0){
      shape.position.set(x,y,z)
      shape.scale.set(w,h,d)
      shape.rotation.set(rx,ry,rz)
      shape.updateMatrix()
      poses.push(shape.matrix.clone())
      colors.push(new T.Color(tint))
    }
    return {add,finish(){
      const mesh=new T.InstancedMesh(g,material,poses.length)
      poses.forEach((m,i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,colors[i])})
      mesh.castShadow=cast
      mesh.receiveShadow=true
      root.add(mesh)
    }}
  }
  const concrete=cluster(new T.BoxGeometry(),new T.MeshLambertMaterial(),false)
  const fittings=cluster(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.62,metalness:.18}))
  const glow=new T.MeshBasicMaterial({color:0xffe6c1})
  const lit=cluster(new T.BoxGeometry(),glow,false)
  const glass=cluster(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.32,metalness:.61}),false)
  const poles=cluster(new T.CylinderGeometry(.85,1,1,8,1,true),new T.MeshStandardMaterial({roughness:.53,metalness:.28}))
  const block=concrete.add,trim=fittings.add,windowPane=glass.add,pole=poles.add
  const steel=0x747c7c,pane=0x445667,warm=0x8c8173
  // Twin light heads and short bollards define the edge of the forecourt.
  function lamp(x:number,z:number,h:number){
    const y=street(x)
    pole(x,y+h/2,z,.088,h,.088,steel)
    pole(x,y+.35,z,.148,.7,.148,metal)
    trim(x,y+h-.064,z,1.76,.116,.21,metal)
    for(const dir of [-1,1]){
      trim(x+dir*.86,y+h,z,.54,.16,.41,steel)
      lit.add(x+dir*.86,y+h-.086,z,.46,.028,.34,0xffefc6)
    }
  }
  for(let i=-4;i<=2;i++)lamp(73,i*24,9.3)
  for(let i=-2;i<=1;i++)lamp(i*30,-55.75,6.1)
  for(let i=-9;i<=9;i++){
    const z=i*4
    if(Math.abs(z)<18)continue
    pole(59.3,-.67,z,.079,.76,.079,metal)
    pole(59.3,-.32,z,.082,.048,.082,steel)
  }
  for(const z of [-38,29]){
    for(let i=0;i<6;i++){
      const v=z+i*1.52
      for(const x of [56.4,57.4])pole(x,-.61,v,.031,.88,.031,steel)
      trim(56.9,-.17,v,1.055,.052,.059,steel)
    }
  }

  // Striped red and ochre brickwork, triple nave, apses and the slender
  // campanile of St. Matthäus, north of Sigismundstraße.
  const brick=0xa96040,sandstone=0xe1b57c,roof=0x4c5a5a,base=street(-41)-.1
  function masonry(x:number,z:number,w:number,d:number,h:number){
    block(x,base+h/2,z,w,h,d,brick)
    for(let y=.9;y<h;y+=1.17)block(x,base+y,z,w+.055,.327,d+.055,sandstone)
    block(x,base+h,z,w+.47,.34,d+.47,0xc99364)
  }
  const spires=cluster(new T.ConeGeometry(1,1,4),new T.MeshLambertMaterial(),false)
  for(let i=-1;i<=1;i++){
    const x=-41+i*7.6
    masonry(x,-101,7.61,30,12)
    pole(x,base+4.8,-86,3.54,9.6,3.54,brick)
    for(let j=1;j<=7;j++)pole(x,base+j*1.18,-86,3.58,.29,3.58,sandstone)
    for(let j=-1;j<=1;j++){
      const angle=.76*j
      windowPane(x+3.33*Math.sin(angle),base+5.9,-86+3.33*Math.cos(angle),.98,3.53,.29,0x282424,angle)
    }
    for(const side of [-1,1])block(x+side*2,base+13.2,-101,4.81,.22,31,roof,0,0,-side*.54)
    block(x,base+12.5,-86,5.56,1,.28,brick)
    block(x,base+13.39,-86,2.7,.84,.28,brick)
  }
  masonry(-41,-117,6.4,6.5,35)
  for(let i=-1;i<=1;i++)for(const side of [-1,1]){
    windowPane(-41+1.46*i,base+31.5,-117+side*3.31,.84,4.66,.14,0x2d231f)
    windowPane(-41+side*3.24,base+31.5,-117+1.46*i,.14,4.66,.84,0x2d231f)
  }
  spires.add(-41,base+40.6,-117,5.52,11.2,5.52,roof,Math.PI*.25)
  block(-41,base+46.8,-117,.16,2.2,.16,metal)
  block(-41,base+47.1,-117,1.16,.16,.16,metal)

  // Contextual massing read from SMB's Kulturforum site plan. Recessed
  // glazing runs behind reveals rather than being painted on the façades.
  function city(x:number,z:number,w:number,d:number,floors:number,color:number,h=3.54){
    const y=street(x)-.27
    block(x,y+floors*h*.5,z,w-.65,h*floors,d-.65,color)
    for(let i=0;i<floors;i++){
      const v=y+h*i
      block(x,v+h-.48,z,w,.97,d,color)
      windowPane(x,v+(h-1)*.5,z,w-.26,h-.97,d-.26,i%3===0?0x596068:pane)
      for(let j=1;j<Math.floor(d/3.26);j++)if(Math.sin(i*18+j*73+x)>-.23)
        lit.add(x-(w-.27)*.5,v+1.24,z+d*(j/Math.floor(d/3.26)-.5)-1.54,.063,2.25,2.78,[0xbe9667,0xffd49d,0x896a46,0xffdeb7,0x96a7bc][(i+j)%5])
      // Window returns, fluted transoms and occasional half-drawn blinds.
      if(x>0&&x<139&&z> -149){
        const n=Math.floor(d/3.26),face=x-w*.5
        block(face-.052,v+h-.89,z,.135,.12,d,steel)
        block(face-.012,v+.135,z,.116,.22,d,warm)
        for(let j=0;j<n;j++){
          const u=z+d*((j+.5)/n-.5)
          block(face,v+(h-1)*.5,u,.15,h-.98,.075,steel)
          if(Math.cos(i*13+j*3+x)>.08){
            const drop=1.27+.79*Math.sin(j*i+z)
            block(face+.063,v+h-1-drop/2,u,.039,drop,d/n-.31,0xb7ac96)
          }
          if(i===0)block(face-.5,v+h-.28,u,1.4,.109,d/n-.09,0x413f3c)
        }
      }
      const bays=Math.floor(w/3.26)
      for(let j=0;j<bays;j++)if(Math.cos(i*53+j*19+z)>.14)
        lit.add(x+(w-.36)*((j+.5)/bays-.5),v+(h-1)*.5,z-Math.sign(z)*(d-.27)*.5,(w-.36)/bays-.4,h-1.23,.063,[0x8c7960,0x9f8461,0xedd3a4,0xffd48d,0xc3cfce][(i+j)%5])
    }
    // Narrow piers at the corners leave the first and last window bays open.
    for(const a of [-1,1])for(const b of [-1,1])
      block(x+a*(w-.36)/2,y+h*floors*.5,z+b*(d-.36)/2,.36,h*floors,.36,color)
    const gap=3.26
    for(let i=0;i<=Math.floor(d/gap);i++){
      const a=i/Math.floor(d/gap)
      if(!i||a===1)continue
      block(x,y+h*floors*.5,z+(a-.5)*(d-.36),w-.07,h*floors,.26,color)
    }
    for(let i=0;i<=Math.floor(w/gap);i++){
      const a=i/Math.floor(w/gap)
      if(!i||a===1)continue
      block(x+(a-.5)*(w-.36),y+h*floors*.5,z,.26,h*floors,d-.07,color)
    }
    block(x,y+h*floors+.2,z,w+.13,.45,d+.13,warm)
    block(x+.12*w,y+h*floors+.85,z-.13*d,w*.43,1.3,d*.34,steel)
    if(x>0&&x<150){
      const cornice=y+h*floors+.44
      for(let j=0;j<3;j++){
        const a=x-.25*w+j*.91
        block(a,cornice+.4,z+.24*d,.72,.81,1.33,steel)
        block(a,cornice+.82,z+.24*d,.79,.055,1.41,metal)
      }
      pole(x+.31*w,cornice+1.85,z+.29*d,.047,3.7,.047,metal)
    }
  }
  city(112,6,26,28,4,0xe2dace)
  city(117,40,34,32,5,0xc0ad98)
  city(115,-22,27,26,5,0xe2dace)
  city(144,-25,54,57,4,0xcac1b2)
  city(162,-87,90,52,3,ivory,4.1)
  city(111,-68,23,24,3,0xe7d7bd,4.2)
  city(177,-131,68,31,3,ivory)
  city(99,-144,29,70,5,ivory)
  city(68,-179,26,32,6,0xc3b9a2)
  // Scharoun's Staatsbibliothek, golden archive and shed skylights.
  const gold=0xb48b40
  for(const [x,z,w,d,h] of [[201,-58,38,77,33],[211,-123,32,55,37],[218,-168,26,39,34]]){
    block(x,h/2-2,z,w,h,d,gold)
    for(let i=0;i<d;i+=1.6)block(x-w/2,h/2+3,z-d*.5+i,.31,h-10,.125,0x836238)
    block(x,h-2,z,w+.71,.57,d+.53,0xe6ca8e)
  }
  for(let i=0;i<11;i++)block(139+5*i,13,-89,4.9,3.48,30,0xf2eee6,0,0,.69)
  city(-126,-150,54,46,3,ivory,4.34)
  city(-170,-117,64,69,3,0xd4b898,4.27)
  for(let i=0;i<5;i++)spires.add(-193+12*i,12.27,-96,8.48,6.3,8.48,0xb7c5c6,Math.PI*.25)
  for(let i=0;i<7;i++){
    city(-176+i*55,211-i*17,42,37,5+Math.floor(rand()*3),i%2?ivory:0xc2a68a)
    city(-205,-44+i*28,49,24,4+Math.floor(rand()*4),i%3?0xb5a798:0xf4eee1)
  }
  // A low glass foyer and folded gold cladding break up the northern
  // silhouette. The roofscape is a contextual approximation at this scale.
  city(-12,-173,46,22,3,0xbdb6a4,3.92)
  for(const [x,z,w,h,angle] of [[-25,-202,32,18,-.21],[4,-201,32,22,.17],[29,-220,26,24,.51]]){
    const place=(u:number,v:number,offset:number,width:number,height:number,t:number,c:number,litUp=false)=>
      (litUp?lit.add:block)(x+u*Math.cos(angle)+offset*Math.sin(angle),v,z-u*Math.sin(angle)+offset*Math.cos(angle),width,height,t,c,angle)
    place(0,h*.5+3,-6,w,h,12,gold)
    place(0,h+3,-6,w+.6,.38,12.76,roof)
    for(let i=0;i<w;i++){
      const u=i-w/2+.5
      place(u,h*.5+3,.069,.91,h-.36,.14,0xb88235,true)
      place(u+.48,h*.5+3,.12,.083,h,.21,0x574b36)
      place(u,1,.05,.79,3.65,.123,0xe3dbc0,true)
    }
  }
  for(const z of [-32,32]){
    for(const x of [51,54])for(const side of [-1,1])
      trim(x,street(x)+.24,z+.89*side,.47,.48,.082,metal)
    for(const x of [51,54])for(let n=0;n<6;n++)
      trim(x+n*.082-.20,street(x)+.505,z,.069,.047,2.25,0x976444)
  }
  let baseY=0
  const plants=gardenPlants(root,texture,rand,()=>baseY,compact,false)
  textures.push(...plants.textures)
  // Steel-edged planting pockets follow the 1.20 m paving grid. Keep the
  // centre open between the glass wall and the reflecting pool.
  const leafShape=new T.BufferGeometry()
  leafShape.setAttribute('position',new T.Float32BufferAttribute([
    -.57,0,0,0,.4,-.54,1,.53,0,0,.4,.54,0,0,0
  ],3))
  leafShape.setIndex([0,1,4,4,1,2,2,3,4,4,3,0])
  leafShape.computeVertexNormals()
  const leaves=cluster(leafShape,new T.MeshLambertMaterial({side:T.DoubleSide}),false)
  const flowers=cluster(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),false)
  function bed(x:number,z:number,X:number,Z:number,height=.6,roses=false){
    const w=X-x,d=Z-z,y=baseY
    trim(x+w/2,y+.015,z+d/2,w,.079,d,metal)
    strip('grass',x+.033,z+.033,X-.033,Z-.033,0x5c5138,.065,0,y)
    const nx=Math.ceil(w/1.26),nz=Math.ceil(d/1.26)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=x+w*(i+.48+.17*(rand()-.5))/nx
      const v=z+d*(j+.48+.17*(rand()-.5))/nz
      const h=height*(.45+.56*rand()+.17*Math.sin(.82*v)+.14*Math.sin(.69*u))
      plants.shrub(u,v,Math.min(.94,w*.61,d*.61),h+.11)
      for(let k=0;k<(compact?9:24);k++){
        const a=rand()*Math.PI*2,r=rand()*.63,leaf=.076+rand()*.068
        const px=u+Math.cos(a)*r,pz=v+Math.sin(a)*r,py=y+.09+h*(.97-.76*r)
        leaves.add(px,py,pz,leaf,.08,leaf*.76,rand()<.66?0x48622d:0x738642,-a,rand()*.9,.4*rand())
        if(roses&&k%7===0)flowers.add(px,py+.048,pz,.064,.067,.067,rand()<.8?0xbc5250:0xe8a190)
      }
    }
  }
  for(const [x,z,h] of [[23.4,-46.2,8.35],[49.2,-44.4,8.7],[45,-29.4,11.84],[40.8,27,11.2]]){
    plants.tree(x,z,h)
  }
  baseY=-5.6
  for(const [x,z,X,Z] of [
    [-74.4,-38.4,-64.8,-34.8],[-74.4,-34.8,-70.8,-31.2],[-64.8,-37.2,-61.2,-33.6],
    [-60,-31.2,-57.6,-28.8],[-66,-26.4,-61.2,-24],[-70.8,-24,-61.2,-19.2],
    [-64.8,-19.2,-58.8,-15.6],[-61.2,-15.6,-58.8,-10.8],[-58.8,-22.8,-57.6,-14.4],
    [-64.8,10.8,-60,14.4],[-66,14.4,-58.8,19.2],[-70.8,19.2,-66,24],[-66,19.2,-61.2,21.6],
    [-74.4,28.8,-70.8,45.6],[-70.8,33.6,-69.6,39.6],[-63.6,28.8,-57.6,42],
    [-67.2,34.8,-63.6,45.6],[-63.6,42,-57.6,48],[-57.6,38.4,-56.4,48]
  ])bed(x,z,X,Z,.78)
  for(const [x,z,h] of [
    [-71.8,-35.7,9.3],[-64.1,-35.5,6.3],[-58.8,-30,8.6],[-68,-21.5,8.7],[-63,-24.4,10.7],
    [-60,-15.8,6.8],[-60.2,15,9.4],[-65.3,17.5,7.3],[-68.3,21.9,6.7],[-72.3,31.2,8.9],
    [-72.8,42,10.7],[-60.6,33.2,9.6],[-64.5,41.8,8.3],[-59.6,44.5,10.5]
  ])plants.tree(x,z,h)
  // Irregular ivy tendrils against the western garden wall.
  for(let i=0;i<68;i++){
    const z=rand()*89-38,h=1.35+rand()*3.92
    plants.ivy(-75.26,z,h)
  }
  // Plantings around the private drive and along the embankment.
  for(let i=0;i<14;i++){
    const x=-79.2+rand()*2
    baseY=street(x)
    plants.tree(x,-36+i*6.61,12+rand()*7)
  }
  baseY=street(-56)
  for(let i=0;i<11;i++)bed(-73+i*2.9,54.29,-70.1+i*2.9,55.76,.86,true)
  for(let i=0;i<11;i++){
    const x=-46+i*9.1+rand()*2
    baseY=street(x)
    plants.tree(x,-70.3,5.2+rand()*3.8)
  }
  for(let i=0;i<11;i++){
    const x=73.2
    baseY=street(x)
    plants.tree(x,-46+i*9.1,6.6+rand()*3.7)
  }
  for(let i=0;i<15;i++){
    const x=-110+10*i
    baseY=street(x)
    plants.tree(x,71-x*.225,11+rand()*8)
  }
  for(let i=0;i<235;i++){
    const x=rand()*76-175,z=rand()*114-51
    baseY=street(x)
    plants.backdrop(x,z,10+rand()*16)
  }
  for(let i=0;i<330;i++){
    const a=rand()*Math.PI*2,r=144+rand()*89
    const x=r*Math.cos(a),z=r*Math.sin(a)
    baseY=street(x)
    if(x<50||z>47)plants.backdrop(x,z,11+rand()*11)
  }
  for(let i=0;i<22;i++){
    baseY=street(94)
    if(i%4===0)plants.backdrop(94+rand()*3,23-7*i,5+rand()*4)
  }
  plants.finish()

  for(const item of [lit,fittings,concrete,glass,poles,spires,leaves,flowers])item.finish()
  for(const [key,b] of batches){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(b.xy,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(b.col,3))
    geo.setIndex(b.idx)
    geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,materials[key])
    mesh.receiveShadow=true
    root.add(mesh)
  }
  return {root,dusk(strength:number,hdr:T.Texture|null){
    air.uniforms.twilight.value=strength
    air.uniforms.clouds.value=hdr
    heavens.visible=!!hdr
    glow.color.setScalar(.14+1.67*strength)
  },dispose(){
    disposed=true
    textures.forEach(t=>t.dispose())
    root.traverse(obj=>{
      if(!(obj instanceof T.Mesh))return
      if(obj instanceof T.InstancedMesh)obj.dispose()
      obj.geometry.dispose()
      obj.material.dispose()
    })
  }}
}

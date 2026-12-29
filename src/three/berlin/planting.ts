import * as T from 'three'

const turn=Math.PI*(3-Math.sqrt(5))
const batch=()=>({position:[] as number[],normal:[] as number[],uv:[] as number[],color:[] as number[],index:[] as number[]})
type Batch=ReturnType<typeof batch>
const corners=[[0,0],[1,0],[1,1],[0,1],[.5,.5]]

// Keep Three's clipping, shadows and time-of-day lighting. Diffuse transmission
// through the back of a leaf is warmer than the light scattered by its face.
function foliage(map:T.Texture){
  const mat=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.32})
  mat.customProgramCacheKey=()=> 'berlin-leaves'
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_lambert_pars_fragment>',
      T.ShaderChunk.lights_lambert_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',`
        float through = max(0.,-dot(geometryNormal,directLight.direction));
        float rim = max(0.,-dot(geometryViewDir,directLight.direction));
        vec3 irradiance = directLight.color * (.12 + .88*dotNL
          + vec3(.73,.58,.29)*through*(.67+rim*rim));
      `)).replace('#include <opaque_fragment>',`
        outgoingLight=outgoingLight*vec3(1.3,1.32,1.14)+sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.18,.22,.115);
        #include <opaque_fragment>
      `)
  }
  return mat
}

export function berlinPlants(root:T.Group,load:(path:string)=>T.Texture,random:()=>number,
  grade:(z:number)=>number,compact:boolean,_park=false){
  const bark=load('savoye/bark_brown_02_Diffuse.jpg')
  const forest=load('ronchamp/datos/forest.webp')
  const sprays=load('v5/cities/manhattan/models/trees/tree-sprays.png')
  // The number of twigs on a tree shouldn't change the position of its neighbours.
  let seed=Math.floor(random()*4294967296)
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const wood=batch(),tips=batch(),hearts=batch(),far=batch()
  const point=(p:T.Vector3,a:number,r:number,rise:number)=>
    new T.Vector3(p.x+r*Math.cos(a),p.y+rise,p.z+r*Math.sin(a))

  // Continuous, tapering bark rings. Project the previous ring's axis onto
  // the next cross section so the grain follows the bends in each limb.
  function branch(path:T.Vector3[],radii:number[],sides:number){
    const tangent=new T.Vector3(),across=new T.Vector3(1,0,0),along=new T.Vector3()
    const n=new T.Vector3(),p=new T.Vector3()
    let v=rand(),u=rand()
    for(let i=0;i<path.length;i++){
      const axis=path[i],r=radii[i]
      if(i)v+=axis.distanceTo(path[i-1])*.64
      tangent.subVectors(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]).normalize()
      across.projectOnPlane(tangent).normalize()
      along.crossVectors(tangent,across)
      const light=(.79+.16*rand())*(sides>7&&!i?.38:1)
      for(let j=0;j<=sides;j++){
        const a=2*Math.PI*j/sides,k=wood.position.length/3
        n.copy(across).multiplyScalar(Math.cos(a)).addScaledVector(along,Math.sin(a))
        p.copy(axis).addScaledVector(n,r*(1+.064*Math.sin(5*a+u*6)))
        wood.position.push(p.x,p.y,p.z)
        wood.normal.push(n.x,n.y,n.z)
        wood.uv.push(u+j/sides,v)
        wood.color.push(light*.92,light,light*1.08)
        if(i&&j)wood.index.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1)
      }
    }
  }

  // Each spray arches away from the stem. Its five normals describe a
  // rounded cluster rather than revealing the plane of the cutout.
  function spray(b:Batch,p:T.Vector3,a:number,w:number,rise:number,reach:number,
    tint:T.Color,gain:number,row:number){
    const start=b.position.length/3,photo=b!==tips,full=b===far
    const col=Math.floor(rand()*4),flip=rand()<.5
    const c=Math.cos(a),s=Math.sin(a),slope=full?0:(rand()-.5)*.49
    const foot=photo&&!full?.246:.012
    for(let i=0;i<(full?4:5);i++){
      const [u,v]=corners[i],l=(u-.5)*w
      const d=reach*v+(i===4?.107*w:0)
      const height=v*rise+l*slope+(i===4?.115*w:0)
      b.position.push(p.x+c*d-s*l,p.y+height,p.z+s*d+c*l)
      const side=(u-.5)*1.5,face=full?.23:1.04-.64*v
      b.normal.push(c*face-s*side,.22+.89*v,s*face+c*side)
      b.uv.push((col+.012+.976*(flip?u:1-u))/4,(row+foot+(.988-foot)*v)/(photo?3:5))
      const k=gain*(.37+.82*v)
      b.color.push(tint.r*k,tint.g*k,tint.b*k)
    }
    if(full)b.index.push(start,start+1,start+2,start,start+2,start+3)
    else for(let j=0;j<4;j++)b.index.push(start+j,start+(j+1)%4,start+4)
  }

  // The three rows of the local Ronchamp atlas have different exposures.
  // Only the inner part of each crown uses these photographic silhouettes.
  function crown(group:Batch,p:T.Vector3,a:number,w:number,h:number,reach:number){
    const row=Math.floor(rand()*3),k=[3.7,2.65,1.73][row]*(.86+.38*rand())
    spray(group,p,a,w,h,reach,new T.Color(.86,1,.83),k,row)
  }

  function tree(x:number,z:number,h:number,lift=0){
    const y=grade(z)+lift,near=y>-.3||y< -5,detail=near&&!compact
    const base=new T.Vector3(x,y-.07,z),phase=rand()*Math.PI*2
    const radius=.035+h*(.013+.007*rand()),breadth=h*(.24+.09*rand())
    const row=[4,3,2,0][Math.floor(rand()*4)]
    const tint=new T.Color([0x829e56,0,0x829549,0x78984f,0x93aa56][row])
    const count=detail?13:near?11:9
    const stem=[base,point(base,phase,.16*radius,.41),point(base,phase,.011*h,.165*h)]
    const widths=[1.49*radius,1.11*radius,radius]
    for(let j=0;j<count;j++){
      const f=j/(count-1),a=phase+turn*j
      stem.push(point(base,phase+.87*f,h*(.018+.056*f)+.035*Math.sin(a),h*(.244+.554*f)))
      widths.push(radius*(.93-.81*f))
    }
    branch(stem,widths,detail?12:7)
    if(near)for(let i=0;i<6;i++){
      const a=phase+i*turn
      branch([stem[1],point(base,a,1.19*radius,.16),point(base,a,2.1*radius,0)],
        [radius*.5,radius*.45,radius*.14],5)
    }
    for(let j=0;j<count;j++){
      const f=j/(count-1),a=phase+turn*j+.48*rand()
      const at=stem[j+3],r=widths[j+3]*.5
      const length=breadth*(.78+.37*rand())*Math.sqrt(1-.97*f*f)
      const rise=h*(.147+.084*rand()-.062*f)
      const elbow=point(at,a+rand()*.63-.315,length*.43,rise*(.3+.38*rand()))
      const end=point(at,a,length,rise)
      branch([at,elbow,point(elbow,a-.16,length*.33,rise*.23),end],[r,r*.75,r*.46,r*.073],detail?6:4)
      const heart=elbow.clone().lerp(end,.34)
      heart.y-=h*.069
      crown(hearts,heart,a,h*(near?.31:.41),h*(near?.264:.36),length*.24)
      // Separate secondary forks allow patches of sky to show through.
      const forks=detail?4:near?3:2
      for(let t=0;t<forks;t++){
        const side=a+(t%2?1:-1)*(.59+rand()*1.25)
        const start=elbow.clone().lerp(end,t/forks)
        const tip=point(start,side,h*(.042+.059*rand()),h*(.096*rand()-.022))
        const mid=point(start,side+.29,h*.032,(tip.y-start.y)*.3)
        if(near)branch([start,mid,tip],[.32*r,.16*r,.038*r],4)
        const n=detail?8:near?6:compact?2:4
        for(let l=0;l<n;l++){
          const angle=side+turn*l+.52*rand(),slope=rand()*1.64-.37
          const size=h*(detail?.127:near?.166:.205)*(.71+.53*rand())
          const anchor=point(tip,angle,-size*.19,-size*.24)
          spray(tips,anchor,angle,size*(.78+.35*rand()),size*Math.sin(slope),size*Math.cos(slope),
            tint,(.74+.63*rand())*(.81+.4*f),row)
        }
      }
    }
  }

  // Dense lower growth, arching side shoots and lighter new leaves break
  // the regular planting grid while leaving the paths between beds open.
  function shrub(x:number,z:number,r:number,h:number){
    const p=new T.Vector3(x,grade(z)+.048,z)
    const phase=rand()*6.28,shade=Math.sin(x*.96+z*.57)+Math.cos(z*1.3)
    const tint=new T.Color(shade<-.54?0x537a49:shade>.47?0x8c9f49:0x68884a)
    for(let i=0;i<3;i++)crown(hearts,p,phase+i*turn,1.66*r,h*.84,r*.28)
    const n=compact?15:30
    for(let i=0;i<n;i++){
      const a=phase+i*turn+.47*rand(),f=Math.sqrt((i+.5)/n)
      const anchor=point(p,a,r*f*.56,.23*h*(1-f))
      const length=h*(1.04-.53*f*f)*(.81+.33*rand())
      spray(tips,anchor,a,r*(compact?.92:.69)*(.71+.49*rand()),length,r*f*.44,
        tint,.75+.68*rand(),shade>0?3:0)
      if(i%3===0){
        const base=point(anchor,a,.23*r*f,length*.62)
        spray(tips,base,a-.57,r*.38,length*.48,r*.18,tint,1.1+.63*rand(),2)
      }
    }
  }

  function ivy(x:number,z:number,h:number,front=false){
    const y=grade(z)+.04,phase=rand()*6.28
    const tint=new T.Color(rand()<.45?0x567844:0x416638)
    for(let t=0;t<h;t+=compact?.19:.115){
      const f=t/h,d=.14+.46*(1-f)
      const sway=.39*Math.sin(phase+t*1.49)
      const p=front?new T.Vector3(x+sway,y+t,z+.03*rand()):new T.Vector3(x+.08*rand(),y+t,z+sway)
      for(const side of [-1,1]){
        if(front)p.x+=side*d*rand()
        else p.z+=side*d*rand()
        spray(tips,p,(front?Math.PI/2:0)+side*.12,d+.19,.28+.21*rand(),.057,tint,.64+.71*rand(),4)
      }
    }
  }

  function backdrop(x:number,z:number,h:number){
    crown(far,new T.Vector3(x,grade(z)-h*.065,z),Math.atan2(-z,-x),h*(.81+.33*rand()),h,0)
  }

  function finish(){
    function add(b:Batch,name:string,mat:T.Material,cast=true){
      const g=new T.BufferGeometry()
      for(const key of ['position','normal','uv','color'] as const){
        g.setAttribute(key,new T.Float32BufferAttribute(b[key],key==='uv'?2:3))
        b[key].length=0
      }
      g.setIndex(b.index)
      b.index.length=0
      const mesh=new T.Mesh(g,mat)
      mesh.name=name
      mesh.castShadow=cast
      mesh.receiveShadow=cast
      root.add(mesh)
    }
    add(wood,'Stämme und Äste',new T.MeshStandardMaterial({map:bark,vertexColors:true,roughness:.97}))
    add(hearts,'Baumkronen',foliage(forest))
    add(tips,'Blätter und Unterholz',foliage(sprays))
    add(far,'Stadtbäume',foliage(forest),false)
  }
  return {tree,shrub,ivy,backdrop,finish,textures:[] as T.Texture[]}
}

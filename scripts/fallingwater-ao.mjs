// Offline short-range sky visibility in metres. Only the scalar occlusion
// travels to the viewer. Directional shadows remain responsive to the sun.
export function bakeAO(batches) {
  const surfaces = [...batches.values()].filter(({mat}) => mat !== 'glass' && mat !== 'glow')
  if (!surfaces.length) return
  const cell=.04, radius=1.12, reach=Math.ceil(radius/cell), margin=reach+5
  const min=[Infinity,Infinity,Infinity], max=[-Infinity,-Infinity,-Infinity]
  for (const {vertices:v} of surfaces) {
    for (let i=0;i<v.length;i+=9) for (let j=0;j<3;j++) {
      min[j]=Math.min(min[j],v[i+j])
      max[j]=Math.max(max[j],v[i+j])
    }
  }
  const [ox,oy,oz]=min.map(m=>margin-m/cell)
  const [width,height,depth]=max.map((m,i)=>Math.ceil((m-min[i])/cell)+2*margin)
  const slice=width*height
  const grid=new Uint32Array(Math.ceil(slice*depth/32))
  // Sample both triangle edges and the interior at half-voxel intervals.
  // Mark surfaces only, leaving interior spaces and apertures open.
  for(const {vertices:v,indices} of surfaces) for(let i=0;i<indices.length;i+=3) {
    const a=indices[i]*9,b=indices[i+1]*9,c=indices[i+2]*9
    const x=v[a]/cell+ox,y=v[a+1]/cell+oy,z=v[a+2]/cell+oz
    const dx=(v[b]-v[a])/cell,dy=(v[b+1]-v[a+1])/cell,dz=(v[b+2]-v[a+2])/cell
    const ex=(v[c]-v[a])/cell,ey=(v[c+1]-v[a+1])/cell,ez=(v[c+2]-v[a+2])/cell
    const n=Math.max(1,Math.ceil(2*Math.max(Math.abs(ex),Math.abs(ey),Math.abs(ez))))
    const m=Math.max(1,Math.ceil(2*Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz))))
    for(let j=0;j<=n;j++){
      const t=j/n
      for(let k=0;k<=m*(1-t);k++){
        const u=k/m
        const id=Math.floor(x+t*ex+u*dx)+width*Math.floor(y+t*ey+u*dy)+slice*Math.floor(z+t*ez+u*dz)
        grid[id>>>5]|=1<<(id&31)
      }
    }
  }

  // A fixed Fibonacci sphere keeps coplanar vertices on adjacent slabs
  // consistent. Integrate the cosine-weighted upper hemisphere per normal.
  const rays=96, directions=new Float64Array(3*rays)
  for(let i=0;i<rays;i++){
    const y=1-2*(i+.5)/rays, r=Math.sqrt(1-y*y), a=i*Math.PI*(3-Math.sqrt(5))
    directions.set([Math.cos(a)*r,y,Math.sin(a)*r],3*i)
  }
  const falloff=Float64Array.from({length:reach},(_,k)=>(1-k/reach)**2)
  for(const {vertices:v} of surfaces) for(let i=0;i<v.length;i+=9){
    const nx=v[i+3],ny=v[i+4],nz=v[i+5]
    // Bias past the source surface, including diagonal and rounded faces.
    const x=v[i]/cell+ox+nx*1.35,y=v[i+1]/cell+oy+ny*1.35,z=v[i+2]/cell+oz+nz*1.35
    let blocked=0, total=0
    for(let j=0;j<directions.length;j+=3){
      const dx=directions[j],dy=directions[j+1],dz=directions[j+2]
      const weight=dx*nx+dy*ny+dz*nz
      if(weight<=0)continue
      total+=weight
      for(let k=1;k<reach;k++){
        const id=Math.floor(x+dx*k)+width*Math.floor(y+dy*k)+slice*Math.floor(z+dz*k)
        if(grid[id>>>5]&(1<<(id&31))){
          blocked+=weight*falloff[k]
          break
        }
      }
    }
    // Keep skylight bounce in tight corners and avoid crushing the
    // existing albedo variation on the irregular stone courses.
    if(total>0)v[i+8]*=1-.58*blocked/total
  }
}

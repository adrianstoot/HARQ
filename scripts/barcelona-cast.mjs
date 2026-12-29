import {BufferGeometry,Float32BufferAttribute} from 'three'

// Merge the swept forms into one casting offline. Solid intervals per XY
// sample avoid the old intersection seams around the shoulder and hip.
// Keep the original small face and finger details outside this operation.
export function cast(forms){
  const step=.006,N=132,H=319,D=100,plane=N*H
  const cells=new Float32Array(plane*D)
  for(const g of forms){
    const p=g.attributes.position,idx=g.index.array
    const columns=new Map()
    for(let i=0;i<idx.length;i+=3){
      const ids=[idx[i],idx[i+1],idx[i+2]]
      const x=ids.map(j=>p.getX(j)/step+66.17),y=ids.map(j=>p.getY(j)/step+5.23)
      const u=x[1]-x[0],v=y[1]-y[0],a=x[2]-x[0],b=y[2]-y[0],det=u*b-a*v
      if(Math.abs(det)<1e-8)continue
      for(let j=Math.ceil(Math.min(...y));j<=Math.max(...y);j++)for(let k=Math.ceil(Math.min(...x));k<=Math.max(...x);k++){
        const s=((k-x[0])*b-(j-y[0])*a)/det,t=((j-y[0])*u-(k-x[0])*v)/det
        if(s<0||t<0||s+t>1)continue
        const z=((1-s-t)*p.getZ(ids[0])+s*p.getZ(ids[1])+t*p.getZ(ids[2]))/step+40
        const col=k+j*N
        if(!columns.has(col))columns.set(col,[])
        columns.get(col).push(z)
      }
    }
    for(const [col,z] of columns){
      z.sort((a,b)=>a-b)
      for(let k=1;k<z.length;k+=2)for(let l=Math.floor(z[k-1]);l<=Math.ceil(z[k]);l++){
        const id=col+plane*l
        cells[id]=Math.max(cells[id],Math.min(1,z[k]-l+.5,l-z[k-1]+.5))
      }
    }
    g.dispose()
  }
  const temp=new Float32Array(cells.length),axes=[1,N,plane]
  for(let pass=0;pass<4;pass++)for(const d of axes){
    for(let i=d;i<cells.length-d;i++)temp[i]=.25*(cells[i-d]+2*cells[i]+cells[i+d])
    cells.set(temp)
  }
  const coords=[],uv=[],indices=[],ids=new Int32Array(cells.length).fill(-1)
  const corners=[0,1,N,N+1,plane,plane+1,plane+N,plane+N+1]
  const iso=.466
  for(let z=1;z<D-1;z++)for(let y=1;y<H-1;y++)for(let x=1;x<N-1;x++){
    const i=x+y*N+z*plane
    let mask=0
    for(let k=0;k<8;k++)if(cells[i+corners[k]]>iso)mask|=1<<k
    if(!mask||mask===255)continue
    let px=0,py=0,pz=0,n=0
    for(let j=0;j<3;j++)for(let k=0;k<8;k++){
      const other=k|(1<<j)
      if(other===k||!(((mask>>k)^(mask>>other))&1))continue
      const val=cells[i+corners[k]],t=(iso-val)/(cells[i+corners[other]]-val)
      px+=(k&1)+(j===0?t:0)
      py+=((k>>1)&1)+(j===1?t:0)
      pz+=((k>>2)&1)+(j===2?t:0)
      n++
    }
    const a=ids[i]=coords.length/3
    coords.push((x-66.17+px/n)*step,Math.max(0,y-5.23+py/n)*step,(z-40+pz/n)*step)
    uv.push(x*step,y*step)
    for(let j=0;j<3;j++){
      if(!((mask^(mask>>(1<<j)))&1))continue
      const l=axes[(j+1)%3],h=axes[(j+2)%3],b=ids[i-l],c=ids[i-l-h],d=ids[i-h]
      if(Math.min(b,c,d)<0)throw Error('Casting exceeds sampling box')
      if(mask&1)indices.push(a,b,c,a,c,d)
      else indices.push(a,d,c,a,c,b)
    }
  }
  // Relax stair-stepping along the oblique cross sections.
  const neighbors=Array.from({length:coords.length/3},()=>new Set())
  for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){
    const a=indices[i+j],b=indices[i+(j+1)%3]
    neighbors[a].add(b);neighbors[b].add(a)
  }
  for(const factor of [.58,.56,.52,.45,.42,.3]){
    const src=coords.slice()
    neighbors.forEach((v,i)=>{
      for(let k=0;k<3;k++){
        let delta=0
        for(const j of v)delta+=src[3*j+k]-src[3*i+k]
        coords[3*i+k]+=factor*delta/v.size
      }
    })
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(coords,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
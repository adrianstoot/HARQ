import { deflateSync, crc32 } from 'node:zlib'
import { writeFileSync } from 'node:fs'

// Bake a continuous occlusion field below the furniture. Floor triangles
// are deliberately large, so vertex AO cannot resolve a 40 mm chair leg.
// The three storeys share one RGB texture, at 2 cm per sample.
const N=1024, extent=20.48
function blurred(a,r){
  const b=new Float32Array(N*N),out=new Float32Array(N*N)
  for(const [src,dest,iStep,jStep] of [[a,b,1,N],[b,out,N,1]]){
    for(let j=0;j<N;j++){
      const row=j*jStep
      let acc=0
      for(let i=-r;i<N;i++){
        if(i+r<N)acc+=src[row+(i+r)*iStep]
        if(i>r)acc-=src[row+(i-r-1)*iStep]
        if(i>=0)dest[row+i*iStep]=acc/(2*r+1)
      }
    }
  }
  return out
}
function chunk(type,data) {
  const block=Buffer.concat([Buffer.alloc(4),Buffer.from(type),data,Buffer.alloc(4)])
  block.writeUInt32BE(data.length)
  block.writeUInt32BE(crc32(block.subarray(4,-4)),block.length-4)
  return block
}
export function bakeContact(batches,file,levels=[0,2.72,5.1],cx=0,cz=0,span=extent,includeWalls=false){
  const scale=N/span
  const data=Buffer.alloc((3*N+1)*N)
  for(const [channel,level] of levels.entries()){
    const depth=new Float32Array(N*N).fill(1.3)
    for(const {layer,mat,vertices:v,indices} of batches.values()){
      if((layer!=='ornament'&&!(includeWalls&&layer==='envelope'))||['rug','grout','quarry','glow','glass','frost'].includes(mat))continue
      for(let j=0;j<indices.length;j+=3){
        const a=indices[j]*9,b=indices[j+1]*9,c=indices[j+2]*9
        const ha=v[a+1]-level,hb=v[b+1]-level,hc=v[c+1]-level
        if(Math.min(ha,hb,hc)>1.24||Math.max(ha,hb,hc)<.026)continue
        const x=(v[a]-cx)*scale+N*.5,z=(v[a+2]-cz)*scale+N*.5
        const u=(v[b]-v[a])*scale,w=(v[b+2]-v[a+2])*scale,p=(v[c]-v[a])*scale,q=(v[c+2]-v[a+2])*scale
        const det=u*q-w*p
        if(Math.abs(det)<.001)continue
        const x0=Math.max(0,Math.floor(x+Math.min(0,u,p))),x1=Math.min(N,Math.ceil(x+Math.max(0,u,p)))
        const z0=Math.max(0,Math.floor(z+Math.min(0,w,q))),z1=Math.min(N,Math.ceil(z+Math.max(0,w,q)))
        for(let l=z0;l<z1;l++)for(let k=x0;k<x1;k++){
          const dx=k+.5-x,dz=l+.5-z
          const t=(dx*q-dz*p)/det,s=(dz*u-dx*w)/det
          if(s<0||t<0||s+t>1)continue
          const y=ha+t*(hb-ha)+s*(hc-ha)
          if(y>=-.015)depth[k+l*N]=Math.min(depth[k+l*N],Math.max(0,y))
        }
      }
    }
    const field=new Float32Array(N*N)
    for(const [r,h,weight] of (includeWalls?[[0,.106,.61],[1,.3,.43],[3,.78,.62],[6,1.22,.44]]:[[1,.072,.63],[4,.28,.48],[13,.65,.62],[27,1.22,.47]])){
      const o=blurred(blurred(depth.map(y=>Math.max(0,1-y/h)),r),r)
      for(let i=0;i<o.length;i++)field[i]+=o[i]*weight
    }
    for(let i=0;i<field.length;i++)data[3*i+Math.floor(i/N)+1+channel]=Math.round(255*Math.exp(-field[i]*1.62))
  }
  const header=Buffer.alloc(13)
  header.writeUInt32BE(N);header.writeUInt32BE(N,4);header[8]=8;header[9]=2
  writeFileSync(file,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',header),chunk('IDAT',deflateSync(data,{level:9})),chunk('IEND',Buffer.alloc(0))]))
}

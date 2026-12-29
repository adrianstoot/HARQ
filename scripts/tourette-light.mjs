// Bake short-range ambient occlusion into the vertex stream. Rasterize the
// opaque triangle soup once, then trace a cosine-weighted hemisphere about
// each normal. Windows stay transparent. No per-frame SSAO on the visitor's GPU.
export function bakeOcclusion(batches,{res=10,X=568,Y=328,Z=856,originX=X*.5,originY=157,originZ=478}={}){
  const plane=X*Y,grid=new Uint8Array(plane*Z)
  const ix=x=>Math.floor(x*res+originX)
  const iy=y=>Math.floor(y*res+originY)
  const iz=z=>Math.floor(z*res+originZ)
  for(const {mat,vertices:v,indices:f} of batches.values()){
    if(['glass','frost','lamp','glow','lightwell','rail','drape','glowBlue','glowGold','glowRed'].includes(mat))continue
    for(let k=0;k<f.length;k+=3){
      const a=f[k]*9,b=f[k+1]*9,c=f[k+2]*9
      const x=v[a],y=v[a+1],z=v[a+2]
      const dx=v[b]-x,dy=v[b+1]-y,dz=v[b+2]-z,ex=v[c]-x,ey=v[c+1]-y,ez=v[c+2]-z
      const u=Math.ceil(res*1.35*Math.hypot(dx,dy,dz))||1
      const n=Math.ceil(res*1.35*Math.hypot(ex,ey,ez))||1
      for(let j=0;j<=u;j++){
        const s=j/u,px=x+dx*s,py=y+dy*s,pz=z+dz*s
        for(let l=0;l<=n*(1-s);l++){
          const t=l/n
          grid[ix(px+t*ex)+X*iy(py+t*ey)+plane*iz(pz+t*ez)]=1
        }
      }
    }
  }
  const rays=[]
  for(let i=0;i<60;i++){
    const y=1-(2*i+1)/60,r=Math.sqrt(1-y*y)
    rays.push([Math.cos(i*2.39996)*r,y,Math.sin(i*2.39996)*r])
  }
  const weights=Array.from({length:28},(_,i)=>Math.exp(-i*.093))
  for(const {mat,vertices:v} of batches.values()){
    if(['glass','frost','lamp','glow','lightwell','rail','drape','glowBlue','glowGold','glowRed'].includes(mat))continue
    for(let j=0;j<v.length;j+=9){
      const a=v[j+3],b=v[j+4],c=v[j+5]
      const x=v[j]*res+originX+a*1.24,y=v[j+1]*res+originY+b*1.24,z=v[j+2]*res+originZ+c*1.24
      let total=0,occ=0
      for(let k=0;k<rays.length;k++){
        const d=rays[k],u=d[0],w=d[1],t=d[2],cos=a*u+b*w+c*t
        if(cos<.035)continue
        total+=cos
        for(let i=1;i<28;i++){
          if(!grid[Math.floor(x+i*u)+X*Math.floor(y+i*w)+plane*Math.floor(z+i*t)])continue
          occ+=weights[i]*cos;break
        }
      }
      if(total>0)v[j+8]=Math.min(1,v[j+8]*Math.max(.25,1.1-.97*occ/total))
    }
  }
}
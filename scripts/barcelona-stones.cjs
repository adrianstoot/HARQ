// Authoring tool only. Node 22+, sharp. Run from the repository root.
// Procedural stone studies, not scans. The wall model maps the onyx cut
// alternately to the four slabs, like the leaves of an opened book.
const sharp = require('sharp')
const { mkdirSync } = require('node:fs')
const target = 'public/assets/barcelona/'
mkdirSync(target, {recursive:true})
let seed=1929
function rand(){ seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296 }
const noise=Float32Array.from({length:512*512},()=>rand()*2-1)
const mix=(a,b,t)=>a+(b-a)*t
const clamp=(v)=>Math.max(0,Math.min(v,1))
function n(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=(u&511),b=(u+1)&511,c=(v&511)*512,d=((v+1)&511)*512
  x-=u;y-=v;x=x*x*(3-2*x);y=y*y*(3-2*y)
  return mix(mix(noise[a+c],noise[b+c],x),mix(noise[a+d],noise[b+d],x),y)
}
function fb(x,y,steps=6,fall=.53){
  let a=.62,r=0
  for(let i=0;i<steps;i++){
    r+=a*n(x,y)
    const t=x*1.71-y*1.13
    y=x*1.13+y*1.71+9;x=t+23;a*=fall
  }
  return r
}
function rgb(a,b,v){
  const f=clamp(v)
  return [mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)]
}
const ridge=(x,w)=>Math.exp(-Math.abs(x)/w)
const stain=(a,s)=>[a[0]+s,a[1]+s,a[2]+s]
function travertine(x,y){
  const h=y+fb(x*3,40*y,4)*.005+fb(x*9,y*120,4)*.003
  const p=fb(7*x,h*48,6), q=n(12*x,h*190), d=n(75*x,h*390)
  const grain=8*(rand()+rand()-1)+n(x*500,h*640)*6
  const pit=clamp((n(230*x,h*530)+.47*q-.74)*6)
  const veins=(n(x*6,h*32)+.33)*n(x*25,430*h)
  const v=clamp(.65+p*.46+q*.17+d*.09+veins*.18+.13*fb(x*60,h*300,3))
  return stain(rgb([159,137,110],[241,228,203],v),grain-pit*76-32*ridge(veins-.66,.09))
}
function marble(x,y,green){
  const u=x+fb(x*4,y*4)*.16,v=y+fb(x*4+50,y*4)*.16
  const k=fb(u*9,v*8,6,.63),b=fb(u*32,v*26,5,.66), c=fb(x*49,y*66,4)
  const breccia=fb(15*u+2*k,v*12+b,5)
  let a=green?rgb([18,30,26],[86,122,96],.35+.7*k+.5*b+.19*c):rgb([14,18,21],[70,92,81],.43+.75*k+.5*b+.3*breccia)
  const f=fb(u*3.1,v*3.6,8,.52)+.08*b+.04*c
  const h=fb(u*13+1.6*k,v*16,6,.54)
  const z=fb(u*3+26,v*4,7)+.035*b
  const w=ridge(f-.065,.019)*.85+ridge(f-.114,.006)*.86+ridge(h,.014)*.38
    +ridge(z,.02)*.79+ridge(z,.091)*.31+ridge(breccia-.23,.009)*.31
  a=rgb(a,[197,198,177],clamp(.04+breccia*.19+w*(.92+.6*b)))
  return stain(a,6*(rand()-.5)+c*14)
}
function onyx(x,y){
  x*=1.87
  const u=x+.19*fb(2*x,2*y,6),v=y+.28*fb(2*x+97,2*y,7)
  const f=fb(2*u,2*v,7,.54),s=fb(6*u,5*v,7,.57), d=fb(22*x,19*y,5)
  const arc= y*.62-x*.35+.46*f+.15*s+.029*d+.011*fb(x*105,y*105,3)
  const cloud=fb(3*x+f,4*y,6)
  const amber=.38+.25*Math.sin(arc*12.5)+.22*s+.23*cloud+.22*f+.08*d
  let a=rgb([110,42,19],[240,169,70],amber*1.32)
  a=rgb(a,[255,224,164],.28+cloud*.3+s*.35+.28*Math.sin(arc*28)+.1*d)
  a=rgb(a,[109,32,14],.55*ridge(arc-.03,.025)+.56*ridge(arc+.245,.037)+.58*ridge(arc-.352,.028))
  const vein=fb(1.7*u+18,2.4*v,7,.51)+.018*d
  const bands=.42*ridge(Math.sin(arc*23.4),.15)+.15*ridge(Math.sin(arc*113),.26)
  const calcite=ridge(vein,.051)*.91+ridge(vein-.105,.007)*.7+ridge(f-.11,.016)*.35+bands
  return stain(rgb(a,[255,246,210],calcite), (rand()-.5)*8+6*d)
}
function pebbles(x,y){
  x*=17;y*=17
  let near=5,other=5,id=0,dx=0,dy=0
  const ix=Math.floor(x),iy=Math.floor(y)
  for(let i=ix-2;i<=ix+2;i++)for(let j=iy-2;j<=iy+2;j++){
    const u=(i+17)%17,v=(j+17)%17
    const a=(i+.5+n(u,v)*.41-x),b=(j+.5+n(u+67,v)*.42-y)
    const d=a*a+b*b
    if(d<near){other=near;near=d;dx=a;dy=b;id=n(u,v+300)}
    else if(d<other)other=d
  }
  const albedo=rgb([54,48,38],[185,169,139],.45+.43*id)
  const light=clamp(.3+(other-near)*1.9-.18*near+dx*.42+dy*.57)
  return stain(rgb([18,22,18],albedo,light),12*(rand()-.5))
}
async function bake(name,width,height,fn){
 const raw=Buffer.alloc(width*height*3)
 for(let j=0,k=0;j<height;j++)for(let i=0;i<width;i++){
   const col=fn(i/width,j/height)
   for(let c=0;c<3;c++)raw[k++]=Math.round(255*clamp(col[c]/255))
 }
 const file=target+name+'.webp'
 await sharp(raw,{raw:{width,height,channels:3}}).webp({quality:92,effort:5}).toFile(file)
 console.log(file)
}
;(async()=>{
 await bake('travertino',2048,1536,travertine)
 await bake('atlas',2048,1120,onyx)
 await bake('alpi',1536,1536,(x,y)=>marble(x,y,false))
 await bake('tinos',1536,1536,(x,y)=>marble(x+.5,y+.2,true))
 await bake('cantos',1024,1024,pebbles)
})()

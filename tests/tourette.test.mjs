import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {starts,ground,blocked,guideAt,makeNavigation} from '../src/three/tourette/navigation.ts'
import plan from '../src/three/tourette/plan.json' with {type:'json'}
const free=makeNavigation(()=>false)
function trace(points){
  const [[x,z,level],...path]=points
  let p={x,z,level,yaw:0,pitch:0}
  for(const [a,b,h] of path){
    p=free.move(p,a-p.x,b-p.z)
    assert.ok(Math.hypot(p.x-a,p.z-b,p.level-h)<.06,JSON.stringify({want:[a,b,h],p}))
  }
}

test('Tourette · the guided walk crosses the entrance, stairs, refectory and church on foot',()=>{
  let p=guideAt(0)
  for(let i=0;i<=3000;i++){
    const q=guideAt(i/3000)
    assert.equal(blocked(q.x,q.z,q.level),false)
    p=free.move(p,q.x-p.x,q.z-p.z)
    assert.ok(Math.hypot(q.x-p.x,q.z-p.z,q.level-p.level)<.055,JSON.stringify({i,p,q}))
  }
})
test('Tourette · all destinations have a floor and a clear point of arrival',()=>{
  for(const [id,p] of Object.entries(starts)){
    assert.equal(ground(p.x,p.z,p.level),p.level,id)
    assert.equal(blocked(p.x,p.z,p.level),false,id)
  }
})
test('Tourette · 100 individual cell doors with clear thresholds and routes to their loggias',()=>{
  const cells=plan.doors.filter(d=>d.id.startsWith('cell-'))
  assert.equal(new Set(cells.map(d=>d.id)).size,100)
  for(const {x,z,y,alongZ,swing:s} of cells){
    const steps=[-.49,1.31,5.5,6.83].map(t=>alongZ?[x+s*t,z+.46,y]:[x+.46,z+t,y])
    trace(steps)
  }
})
test('Tourette · stack of switchback stairs leads to both cell levels and the roof',()=>{
  const levels=[-9,-4.5,0,3.9,6.45,9]
  const points=[[-16.3,1.78,-9]]
  for(let i=1;i<levels.length;i++){
    const y=levels[i],prev=levels[i-1]
    points.push([-21.8,1.78,(y+prev)/2],[-21.8,3.8,(y+prev)/2],[-16.3,3.8,y],[-16.3,1.78,y])
  }
  trace(points)
})
test('Tourette · the sacristy passes under the altar and leads to the crypt',()=>{
  trace([[8.8,-20.71,-3.48],[8.8,-18.05,-3.48],[1.05,-18.05,-6.75],[1.05,-35.15,-6.75]])
})
test('Tourette · readable mesh, expected materials and compact shadow maps',()=>{
  const data=gunzipSync(readFileSync('public/assets/tourette/convent.bin'))
  const n=data.readUInt32LE(0),batches=JSON.parse(data.subarray(4,n+4))
  assert.equal(batches.reduce((s,b)=>s+b.v*36+4*b.i,4+4*Math.ceil(n/4)),data.length)
  for(const m of ['beton','brut','glass','birch','linen','altar','slate','glowRed','glowBlue'])
    assert.ok(batches.some(b=>b.mat===m&&b.i>0),m)
  for(const f of ['rooms','commons'])assert.equal(readFileSync('public/assets/tourette/'+f+'.png').readUInt32BE(16),1024)
})
import {conventDoors} from '../src/three/tourette/doors.ts'
test('Tourette · moving doors follow their handles and block the closed threshold',()=>{
  const doors=conventDoors()
  try{
    for(const door of plan.doors){
      const offset=door.w/2
      const x=door.x+(door.alongZ?0:offset),z=door.z+(door.alongZ?offset:0)
      const dx=door.alongZ?door.swing*.6:0,dz=door.alongZ?0:door.swing*.6
      const start={x:x-dx,z:z-dz,level:door.y,yaw:0,pitch:0}
      const visit=()=>doors.navigation.move(start,dx*2,dz*2)
      const closed=visit()
      assert.ok(Math.hypot(closed.x-x-dx,closed.z-z-dz)>.58,door.id)
      doors.toggle(door.id)
      doors.tick(1)
      const opened=visit()
      assert.ok(Math.hypot(opened.x-x-dx,opened.z-z-dz)<.05,door.id+JSON.stringify(opened))
    }
  }finally{doors.dispose()}
})

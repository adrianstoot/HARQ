import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {starts,ground,blocked,guideAt,makeNavigation} from '../src/three/tugendhat/navigation.ts'
import plan from '../src/three/tugendhat/plan.json' with {type:'json'}
const free=makeNavigation(()=>false)
function trace(points){
  const [[x,z,level],...path]=points
  let p={x,z,level,yaw:0,pitch:0}
  for(const [a,b,h] of path){
    p=free.move(p,a-p.x,b-p.z)
    assert.ok(Math.hypot(p.x-a,p.z-b,p.level-h)<.06,JSON.stringify({want:[a,b,h],p}))
  }
}

test('Tugendhat · the guided walk connects the street, helical stair, lounge, terrace and lawn on foot',()=>{
  let p=guideAt(0)
  for(let i=0;i<=3000;i++){
    const q=guideAt(i/3000)
    assert.equal(blocked(q.x,q.z,q.level),false)
    p=free.move(p,q.x-p.x,q.z-p.z)
    assert.ok(Math.hypot(q.x-p.x,q.z-p.z,q.level-p.level)<.055,JSON.stringify({i,p,q}))
  }
})
test('Tugendhat · all destinations have a floor and a clear point of arrival',()=>{
  for(const [id,p] of Object.entries(starts)){
    assert.ok(Math.abs(ground(p.x,p.z,p.level)-p.level)<.01,id)
    assert.equal(blocked(p.x,p.z,p.level),false,id)
  }
})

test('Tugendhat · visitors can return upstairs from the garden',()=>{
  let p=guideAt(1)
  for(let i=2999;i>=0;i--){
    const q=guideAt(i/3000)
    p=free.move(p,q.x-p.x,q.z-p.z)
    assert.ok(Math.hypot(q.x-p.x,q.z-p.z,q.level-p.level)<.066,JSON.stringify({i,p,q}))
  }
  trace([[11.2,8.7,-3.26],[11.2,5.27,-3.26],[5.78,5.27,-3.26],[5.78,3.66,-3.26]])
})

test('Tugendhat · a closed entrance blocks walking and opens from either side',async()=>{
  const {villaDoors}=await import('../src/three/tugendhat/doors.ts')
  const doors=villaDoors(),v=starts.entry
  const camera={position:{x:v.x,y:v.level+1.61,z:v.z}}
  const near=doors.nearby(camera)
  assert.ok(near&&!near.open)
  assert.ok(doors.navigation.move(v,0,3.1).z < -7.3)
  assert.ok(doors.toggle(near.id))
  for(let i=0;i<60;i++)doors.tick(1/60,camera)
  const inside=doors.navigation.move(v,0,3.1)
  assert.ok(inside.z> -6.4)
  assert.ok(doors.navigation.move(inside,0,-3.1).z< -9)
  doors.dispose()
})

test('Tugendhat · independent vertical panes retract fully and keep the edge safe',async()=>{
  const {villaDoors}=await import('../src/three/tugendhat/doors.ts')
  const doors=villaDoors()
  const panes=plan.doors.filter(d=>d.m==='lower')
  assert.equal(panes.length,2)
  for(const d of panes){
    const v={x:d.x+.5,z:d.z-1.42,level:0,pitch:0,yaw:0}
    const near=doors.nearby({position:{...v,y:1.61}})
    assert.equal(near.en,'Retractable window')
    const leaf=doors.root.children[plan.doors.indexOf(d)].children[0]
    assert.equal(leaf.position.y,0)
    doors.toggle(near.id)
    for(let i=0;i<180;i++)doors.tick(1/60)
    assert.ok(leaf.position.y<=-d.h)
    assert.ok(doors.navigation.move(v,0,2).z<d.z)
    doors.period(true)
    assert.equal(leaf.children.at(-1).visible,true)
    doors.period(false)
    assert.equal(leaf.children.at(-1).visible,false)
  }
  doors.dispose()
})

test('Tugendhat · the binary includes period-specific fabric and shared details',()=>{
  const data=gunzipSync(readFileSync('public/assets/tugendhat/villa.bin'))
  const n=data.readUInt32LE(0),batches=JSON.parse(data.subarray(4,n+4))
  for(const [tag,names] of [['mies_',['pvc','seal','skirt']],['dca_',['lino','macassar']],['',['onyx','chrome','green','travertine','stripe']]]){
    for(const name of names)assert.ok(batches.some(b=>b.layer.startsWith(tag)&&b.mat===name&&b.i>0),name)
  }
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {starts,ground,blocked,guideAt,makeNavigation} from '../src/three/berlin/navigation.ts'
import plan from '../src/three/berlin/plan.json' with {type:'json'}
const free=makeNavigation(()=>false)
function trace(points){
  const [[x,z,level],...path]=points
  let p={x,z,level,yaw:0,pitch:0}
  for(const [a,b,h] of path){
    p=free.move(p,a-p.x,b-p.z)
    assert.ok(Math.hypot(p.x-a,p.z-b,p.level-h)<.06,JSON.stringify({want:[a,b,h],p}))
  }
}

test('Berlin · the guided walk crosses the terrace, entrance, stair and galleries on foot',()=>{
  let p=guideAt(0)
  for(let i=0;i<=3000;i++){
    const q=guideAt(i/3000)
    assert.equal(blocked(q.x,q.z,q.level),false)
    p=free.move(p,q.x-p.x,q.z-p.z)
    assert.ok(Math.hypot(q.x-p.x,q.z-p.z,q.level-p.level)<.055,JSON.stringify({i,p,q}))
  }
})
test('Berlin · all destinations have a floor and a clear point of arrival',()=>{
  for(const [id,p] of Object.entries(starts)){
    assert.equal(ground(p.x,p.z,p.level),p.level,id)
    assert.equal(blocked(p.x,p.z,p.level),false,id)
  }
})
test('Berlin · both staircases work in both directions',()=>{
  for(const s of [-1,1]){
    const stairs=[[12.58,8,0],[12.58,16.3,-2.8],[15,16.3,-2.8],[15,8,-5.6]]
    trace(stairs)
    trace(stairs.reverse())
  }
})
test('Berlin · access to the shop and café, with no passage through the garden pool',()=>{
  trace([[0,0,-5.6],[0,23,-5.6],[-6.76,23,-5.6],[-6.76,24.4,-5.6]])
  trace([[0,0,-5.6],[0,23,-5.6],[6,23,-5.6],[6,27,-5.6]])
  assert.equal(blocked(-72,0,-5.6),true)
})
test('Berlin · each revolving door responds to the visitor',async()=>{
  const {galleryDoors}=await import('../src/three/berlin/doors.ts')
  const doors=galleryDoors()
  for(const {x,z} of plan.doors){
    const v={x:x+2,z:z+.46,yaw:0,pitch:0,level:0}
    assert.ok(doors.navigation.move(v,-4,0).x>x)
    const near=doors.nearby({position:{x:v.x,y:1.61,z:v.z}})
    assert.ok(near&&!near.open)
    assert.ok(doors.toggle(near.id))
    assert.ok(doors.navigation.move(v,-4,0).x<x-1.95)
    assert.ok(doors.navigation.move({...v,z},-4,0).x<x-1.95)
  }
  doors.dispose()
})
test('Berlin · baked model covers the structure, glazing, fit-out and garden',()=>{
  const data=gunzipSync(readFileSync('public/assets/berlin/gallery.bin'))
  const n=data.readUInt32LE(0),batches=JSON.parse(data.subarray(4,n+4))
  assert.equal(batches.reduce((s,b)=>s+b.v*36+4*b.i,4+4*Math.ceil(n/4)),data.length)
  for(const m of ['glass','polished','granite','tinos','drape','pond','oak','calder','bronze','leather','flange']){
    assert.ok(batches.some(b=>b.mat===m&&b.i>0),m)
  }
})

test('Berlin · both periods share a shell with distinct geometry at the five comparison stops',()=>{
  const data=gunzipSync(readFileSync('public/assets/berlin/gallery.bin'))
  const n=data.readUInt32LE(0),batches=JSON.parse(data.subarray(4,n+4))
  const regions={
    desk:[6,11,9,12,0,3],shop:[7,16,26,32,-5.6,-2],
    cloak:[4,17,-32,-28,-5.6,-2],cafe:[-9,-4,27,29,-5.6,-3],
    jointPost:[25.3,25.4,-.08,.08,0,8.4]
  }
  for(const id of Object.keys(regions))assert.ok(starts[id],id)
  const hits={mies:new Set(),dca:new Set()}
  let offset=4+4*Math.ceil(n/4)
  for(const {layer,v,i} of batches){
    if(layer.includes('_')){
      assert.match(layer,/^(mies|dca)_(ornament|envelope)$/)
      const period=layer.split('_')[0]
      for(let j=offset;j<offset+36*v;j+=36){
        const x=data.readFloatLE(j),y=data.readFloatLE(j+4),z=data.readFloatLE(j+8)
        for(const [id,[a,b,c,d,e,f]] of Object.entries(regions)){
          if(x>=a&&x<=b&&z>=c&&z<=d&&y>=e&&y<=f)hits[period].add(id)
        }
      }
    }
    offset+=36*v+4*i
  }
  for(const [tag,ids] of Object.entries(hits))assert.deepEqual(ids,new Set(Object.keys(regions)),tag)
})

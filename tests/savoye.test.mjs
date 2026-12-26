import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {decodePoissy,nearSegment,tourPose,walkSurface} from '../src/three/savoyeVisit.ts'
import {eye,floors,doors} from '../src/three/savoyePlan.ts'

const raw=readFileSync(new URL('../public/assets/savoye/poissy.bin',import.meta.url))
const {blocks,batches}=decodePoissy(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
test('Promenade and free walking agree at both returns and all landings',()=>{
  let last=floors[0]
  for(let i=0;i<=1200;i++){
    const {position:{x,y,z}}=tourPose(i/1200)
    const floor=y-eye
    assert.ok(Math.abs(last-floor)<.03,'jump at '+i)
    const walk=walkSurface(x,z,last)
    assert.ok(walk!==null&&Math.abs(walk-floor)<.06,'walk at '+i)
    assert.ok(!blocks.some(w=>nearSegment(x,z,w,floor)),'wall at '+i)
    last=floor
  }
  assert.ok(Math.abs(last-floors[2])<.001)
})
test('Physical model has continuous floor and headroom on both lanes',()=>{
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
  const meshes=batches.filter(b=>b.layer!=='poissySite').map(b=>new T.Mesh(b.geometry,mat))
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2.1)
  for(let i=0;i<=140;i++){
    const {position}=tourPose(i/140)
    if(position.z>6.85 && position.y<2)continue
    for(const side of [-.19,0,.19]){
      ray.ray.origin.copy(position).add(new T.Vector3(side,2-eye,0))
      const [hit]=ray.intersectObjects(meshes,false)
      assert.ok(hit && Math.abs(hit.distance-2)<.05,JSON.stringify({i,position,side,hit:hit?.distance}))
    }
  }
})
test('Door openings are free of solid walls',()=>{
  for(const d of doors){
    const x=d.x+Math.cos(d.angle)*d.w*.5,z=d.z-Math.sin(d.angle)*d.w*.5
    assert.ok(!blocks.some(w=>nearSegment(x,z,w,floors[d.y])),d.id)
  }
})
test('Spiral stair centreline is walkable between all three floors',()=>{
  for(let level=0;level<2;level++){
    let floor=floors[level]
    for(let i=0;i<=200;i++){
      const t=i/10,angle=(t-5)*Math.PI/10
      const x=t<5?-5.02+t*.4:t>15?-3.02-(t-15)*.4:-3.02+.63*Math.sin(angle)
      const z=t<5?2.18:t>15?.92:1.55+.63*Math.cos(angle)
      floor=walkSurface(x,z,floor)
      assert.notEqual(floor,null)
      assert.ok(!blocks.some(w=>nearSegment(x,z,w,floor)))
    }
    assert.ok(Math.abs(floor-floors[level+1])<.001)
  }
})

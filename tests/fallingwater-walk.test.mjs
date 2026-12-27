import { test } from 'node:test'
import assert from 'node:assert/strict'
import {clear, elevation, guideAt, starts, wrightWalk} from '../src/three/fallingwater/navigation.ts'
import plan from '../src/three/fallingwater/plan.json' with {type:'json'}

test('guided route and arrival points have walkable clearance', () => {
  for (const p of Object.values(starts)) assert.ok(clear(p.x, p.z, p.level))
  for (let i=0; i<=2000; i++) {
    const p = guideAt(i/2000)
    assert.ok(clear(p.x,p.z,p.level))
    assert.ok(wrightWalk.position(p).every(Number.isFinite))
  }
})

test('the two internal flights have openings in the slab above them', () => {
  for (const {x0,x1,z0,z1,hi} of plan.stairs) {
    for (const [a,b,c,d,h] of plan.floors) {
      if (h!==hi) continue
      assert.ok(c<=Math.min(x0,x1)||a>=Math.max(x0,x1)||d<=z0||b>=z1)
    }
  }
})

test('living room to bedroom and study, and back, without changing cameras', () => {
  const landings = [
    [3.48,-3.07,0],[-.65,-3.07,0],[-.65,-5.95,0],[3.9,-5.95,1],[3.9,-6.8,1],
    [-3.9,-6.8,1],[-3.9,-1.84,1],[-3.9,-6.8,1],[.97,-6.8,1],[.97,-7.8,1],
    [-3.87,-7.8,2],[-3.87,-5.87,2],[-6.74,-5.87,2]
  ]
  let pose=starts.living
  for(const [x,z,level] of [...landings,...landings.slice().reverse()]){
    const dx=x-pose.x,dz=z-pose.z
    for(let n=0;n<160;n++){
      const step=wrightWalk.move(pose,dx/160,dz/160)
      assert.ok(Math.abs(wrightWalk.position(step)[1]-wrightWalk.position(pose)[1])<.05)
      pose=step
    }
    assert.ok(Math.hypot(pose.x-x,pose.z-z)<.001,`Blocked at ${x},${z}`)
    assert.equal(pose.level,level)
  }
})

test('descending to the water is reversible and the guard blocks a sideways drop', () => {
  const approach={...starts.living,x:.1,z:3.43}
  const bottom=wrightWalk.move(approach,4.9,0)
  assert.equal(elevation(bottom.x,bottom.z),-2.75)
  const back=wrightWalk.move(bottom,-4.9,0)
  assert.ok(Math.abs(back.x-approach.x)<.001)
  const mid=wrightWalk.move(approach,2.4,0)
  assert.ok(wrightWalk.move(mid,0,3).z<4.15)
  assert.ok(wrightWalk.move(starts.living,-8,0).x>-3.3)
})

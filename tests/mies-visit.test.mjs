import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {barcelonaWalk,barcelonaStops} from '../src/three/barcelona/promenade.ts'
import * as pavilion from '../src/three/barcelona/plan.ts'
import {farnsworthWalk,starts} from '../src/three/farnsworth/promenade.ts'
import * as fox from '../src/three/farnsworth/plan.ts'

for(const [site,nav,stops,plan,asset,required] of [
  ['Montjuïc',barcelonaWalk,barcelonaStops,pavilion,'barcelona/pavilion',['bronze','chrome','onyx','alpine','tinos','travertine']],
  ['Plano',farnsworthWalk,starts,fox,'farnsworth/house',['steel','travertine','clear','wood','teak','linen','leather']]
]){
  test(site+' · stops and full route are walkable with no discontinuities',()=>{
    for(const [id,p] of Object.entries(stops))assert.ok(plan.walkable(p.x,p.z),id)
    let prev=nav.position(nav.guideAt(0))
    for(let i=0;i<=2000;i++){
      const p=nav.guideAt(i/2000),pos=nav.position(p)
      assert.ok(plan.walkable(p.x,p.z),site+' obstruction at '+i)
      assert.ok(Number.isFinite(p.yaw+p.pitch))
      assert.ok(Math.hypot(...pos.map((v,j)=>v-prev[j]))<.072,site+' jump at '+i)
      prev=pos
    }
  })
  test(site+' · binary has complete batches and distinct construction layers',()=>{
    const bytes=gunzipSync(readFileSync('public/assets/'+asset+'.bin'))
    const n=bytes.readUInt32LE(0)
    const directory=JSON.parse(bytes.subarray(4,n+4))
    const expected=directory.reduce((v,b)=>v+b.v*36+b.i*4,4+4*Math.ceil(n/4))
    assert.equal(bytes.length,expected)
    for(const layer of ['site','envelope','structure','ornament','roof'])assert.ok(directory.some(b=>b.layer===layer),layer)
    for(const mat of required)assert.ok(directory.some(b=>b.mat===mat&&b.i>0),mat)
  })
}

test('Barcelona · visitor stays out of both pools',()=>{
  const move=(x,z,dx)=>barcelonaWalk.move({x,z,yaw:0,pitch:0},dx,0)
  assert.ok(move(22,10,-10).x>21)
  assert.ok(move(46,8,7).x<47)
})

test('Farnsworth · both stair flights, entrance and glass stops',()=>{
  const lawn={x:fox.stairX,z:15,yaw:0,pitch:0}
  const up=farnsworthWalk.move(lawn,0,-14.87)
  assert.ok(Math.abs(up.z-.13)<.001)
  assert.equal(fox.surface(up.x,up.z),fox.floor)
  assert.ok(farnsworthWalk.move(up,4.2,0).x>fox.entry)
  assert.ok(farnsworthWalk.move({...up,z:2.5},4.2,0).x<fox.entry)
  assert.ok(Math.abs(farnsworthWalk.move(up,0,14.87).z-15)<.001)
})

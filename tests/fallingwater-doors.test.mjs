import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { createDoors } from '../src/three/fallingwater/doors.ts'
import { starts } from '../src/three/fallingwater/navigation.ts'

const crossings=[
  ['west',0,-4.88,4.76,-1.23,0],
  ['east',0,4.38,1.58,1.15,0],
  ['kitchen',0,-4.77,-6.49,-1.1,0],
  ['bedroom',1,-3.93,-5.95,0,1.23],
  ['terrace',1,-2.91,-.79,0,1.12],
  ['study',2,-1.055,-5.88,0,1.18]
]

test('all six door apertures and moving leaves agree with the floor plan',()=>{
  const house=createDoors()
  try{
    for(const [id,level,x,z,dx,dz] of crossings){
      const start={x,z,level,yaw:0,pitch:0}
      const move=()=>house.navigation.move(start,dx,dz)
      const error=p=>Math.hypot(p.x-x-dx,p.z-z-dz)
      assert.ok(error(move())>.45,id+' must block while closed')
      assert.equal(house.toggle(id),true)
      house.tick(1)
      assert.ok(error(move())<.005,id+' must pass while open '+JSON.stringify(move()))
      house.toggle(id)
      house.tick(1)
      assert.ok(error(move())>.45,id+' must block again')
    }
  }finally{house.dispose()}
})

test('bifold pauses at the visitor and closes after they leave',()=>{
  const house=createDoors()
  try{
    const cam=new PerspectiveCamera()
    cam.position.set(-5.5,1.55,4.75)
    house.toggle('west')
    house.tick(1)
    house.toggle('west')
    house.tick(1,cam)
    cam.position.set(starts.west.x,1.55,starts.west.z)
    assert.equal(house.tick(1,cam),true)
    assert.equal(house.tick(1,cam),false)
    assert.equal(house.nearby(cam)?.open,false)
    house.root.visible=false
    assert.equal(house.nearby(cam),null)
    assert.equal(house.toggle('west'),false)
  }finally{house.dispose()}
})

test('the passage between the bed and cork bathroom works both ways',()=>{
  const house=createDoors()
  try{
    const p={...starts.master,z:-1.79}
    const end=house.navigation.move(p,3.8,0)
    assert.ok(Math.abs(end.x-.24)<.001)
    const back=house.navigation.move(end,-3.8,0)
    assert.ok(Math.abs(back.x-p.x)<.001)
    assert.equal(back.level,1)
  }finally{house.dispose()}
})

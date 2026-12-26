import * as T from 'three'
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js'
import type { Layer } from '../atelier/builder'

type Batch = {layer: Layer; mat: string; v: number; i: number}
async function unpack(file:string,signal?: AbortSignal) {
  const response = await fetch(file,{signal})
  if (!response.ok) throw new Error('Visit mesh '+response.status)
  const data = gunzipSync(new Uint8Array(await response.arrayBuffer()))
  const n = new DataView(data.buffer,data.byteOffset).getUint32(0,true)
  const directory: Batch[] = JSON.parse(new TextDecoder().decode(data.subarray(4,n+4)))
  let offset = data.byteOffset + 4 + Math.ceil(n/4)*4
  return directory.map(({layer,mat,v,i})=>{
    const mesh = new T.BufferGeometry()
    const vertices = new T.InterleavedBuffer(new Float32Array(data.buffer,offset,v*9),9)
    offset+=v*36
    mesh.setAttribute('position',new T.InterleavedBufferAttribute(vertices,3,0))
    mesh.setAttribute('normal',new T.InterleavedBufferAttribute(vertices,3,3))
    mesh.setAttribute('uv',new T.InterleavedBufferAttribute(vertices,2,6))
    const color=new Uint8Array(v*3)
    for(let k=0;k<v;k++)color.fill(Math.round(vertices.array[k*9+8]*255),3*k,3*k+3)
    mesh.setAttribute('color',new T.BufferAttribute(color,3,true))
    mesh.setIndex(new T.BufferAttribute(new Uint32Array(data.buffer,offset,i),1))
    offset+=i*4
    return {layer,mat,mesh}
  })
}

export type Finish=T.MeshStandardMaterialParameters
export type MakeFinishes=(maps:T.Texture[])=>Record<string,Finish>

export async function loadVisit(name:string, file:string, assets:[string,number,number][],make:MakeFinishes,signal?:AbortSignal) {
  const root=new T.Group()
  root.name=name
  const loader=new T.TextureLoader()
  const textures:T.Texture[]=[]
  const batches=await unpack(file,signal)
  signal?.throwIfAborted()
  const maps=await Promise.allSettled(assets.map(async ([path,u,v])=>{
    const m=await loader.loadAsync('assets/'+path)
    textures.push(m)
    m.colorSpace=T.SRGBColorSpace
    m.wrapS=m.wrapT=T.MirroredRepeatWrapping
    m.repeat.set(u,v)
    m.anisotropy=8
    return m
  }))
  if(signal?.aborted || maps.some(m=>m.status==='rejected')){
    textures.forEach(m=>m.dispose())
    batches.forEach(b=>b.mesh.dispose())
    throw new Error('Visit materials unavailable')
  }
  const finishes=make(maps.map(m=>(m as PromiseFulfilledResult<T.Texture>).value))
  const materials=new Map<string,T.MeshStandardMaterial>()
  const clay=new T.MeshStandardMaterial({color:0xe3d7c3,vertexColors:true,side:T.DoubleSide})
  const pieces=batches.map(({layer,mat,mesh})=>{
    if(!materials.has(mat))materials.set(mat,new T.MeshStandardMaterial({name:mat,vertexColors:true,...finishes[mat]}))
    const finish=materials.get(mat)!
    const node=new T.Mesh(mesh,finish)
    node.name=layer+' · '+mat
    node.castShadow=!finish.transparent && mat!=='milk'
    node.receiveShadow=!finish.transparent
    root.add(node)
    return {layer,finish,node}
  })
  return {root,materials,pieces,clay,dispose(){
    for(const {node} of pieces)node.geometry.dispose()
    materials.forEach(m=>m.dispose())
    textures.forEach(t=>t.dispose())
    clay.dispose()
  }}
}
export type VisitModel=Awaited<ReturnType<typeof loadVisit>>

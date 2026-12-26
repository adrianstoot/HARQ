import {gzipSync} from 'node:zlib'
import {writeFileSync} from 'node:fs'

export function writeVisit(path,batches){
  const directory=[],parts=[]
  for(const {layer,mat,vertices,indices} of batches.values()){
    if(vertices.some(x=>!Number.isFinite(x))||indices.some(i=>i<0||i>=vertices.length/9))
      throw new Error('Bad mesh '+layer+'/'+mat)
    directory.push({layer,mat,v:vertices.length/9,i:indices.length})
    parts.push(Buffer.from(new Float32Array(vertices).buffer),Buffer.from(new Uint32Array(indices).buffer))
  }
  const header=Buffer.from(JSON.stringify(directory))
  const prefix=Buffer.alloc(4+Math.ceil(header.length/4)*4)
  prefix.writeUInt32LE(header.length)
  header.copy(prefix,4)
  const mesh=gzipSync(Buffer.concat([prefix,...parts]),{level:9})
  writeFileSync(path,mesh)
  console.log(directory.length,'batches,',directory.reduce((s,d)=>s+d.i/3,0),'triangles,',mesh.length,'compressed bytes')
  
}

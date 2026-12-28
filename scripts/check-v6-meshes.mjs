#!/usr/bin/env node
// Exercise the exact decoder HARQ serves, without a network or GPU.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

const assets='public/assets';
const dir=path.resolve(assets,'v5/draco');
const require=createRequire(import.meta.url);
const wrapper=fs.readFileSync(path.join(dir,'draco_wasm_wrapper.js'),'utf8');
const createDecoder=Function('require','__dirname', wrapper+'\nreturn DracoDecoderModule;')(require,dir);
const d=await createDecoder({wasmBinary:fs.readFileSync(path.join(dir,'draco_decoder.wasm'))});
const files=JSON.parse(fs.readFileSync('src/data/v5OfflinedIndex.json','utf8')).items.map(m=>'public/'+m.modelPath);
for(const id of fs.readdirSync(assets+'/v6')){
  const file=assets+'/v6/'+id+'/model.glb';
  if(fs.existsSync(file)) files.push(file);
}
let triangles=0, primitives=0;
for(const file of files){
  const buf=fs.readFileSync(file);
  assert.equal(buf.toString('ascii',0,4),'glTF',file);
  assert.equal(buf.readUInt32LE(8),buf.length,file);
  const end=20+buf.readUInt32LE(12);
  const meta=JSON.parse(buf.toString('utf8',20,end));
  for (const mesh of meta.meshes) for(const p of mesh.primitives){
    const compressed=p.extensions?.KHR_draco_mesh_compression;
    // The Bangor exporter retained a zero-area two-vertex line as triangles.
    // It has no face to encode. Check its raw accessor bounds separately.
    if(!compressed && file.endsWith('/bangor/model.glb') && meta.accessors[p.attributes.POSITION].count===2) {
      for (const id of [...Object.values(p.attributes),p.indices]) {
        const a=meta.accessors[id], b=meta.bufferViews[a.bufferView];
        const size=a.type==='VEC3'?12:a.componentType===5123?2:4;
        const stride=b.byteStride??size;
        assert.ok((a.byteOffset??0)+(a.count-1)*stride+size<=b.byteLength,file);
        assert.ok(end+8+(b.byteOffset??0)+b.byteLength<=buf.length,file);
      }
      continue;
    }
    assert.ok(compressed,file+' missing Draco');
    const view=meta.bufferViews[compressed.bufferView];
    const bytes=new Int8Array(buf.buffer,buf.byteOffset+end+8+(view.byteOffset??0),view.byteLength);
    const input=new d.DecoderBuffer(), decoder=new d.Decoder(), result=new d.Mesh();
    try {
      input.Init(bytes,bytes.length);
      const status=decoder.DecodeBufferToMesh(input,result);
      assert.ok(status.ok(),file+' '+status.error_msg());
      assert.ok(result.num_faces()>0 && result.num_points()>0,file);
      assert.equal(result.num_points(),meta.accessors[p.attributes.POSITION].count,file);
      if(p.indices!==undefined) assert.equal(result.num_faces()*3,meta.accessors[p.indices].count,file);
      for(const id of Object.values(compressed.attributes))assert.ok(decoder.GetAttributeByUniqueId(result,id)?.ptr,file);
      triangles+=result.num_faces();
      primitives++;
    } finally {d.destroy(result);d.destroy(input);d.destroy(decoder);}
  }
}
console.log('Decoded with local Draco:',files.length,'GLBs,',primitives,'primitives,',triangles,'triangles before instancing.');

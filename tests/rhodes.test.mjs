import { readFileSync } from 'node:fs';
import { ancientPhysical } from '../src/components/screens/ancientPhysical.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { locateRhodes, COLOSSUS, RHODES_CRS, RHODES_GRID, RHODES_STOPS } from '../src/geo/rhodes.ts';
import { toUTM } from '../src/geo/coordinates.ts';

test('Mandraki anchors the original statue, not its approach camera', () => {
  assert.equal(RHODES_CRS, 'EPSG:32635');
  assert.ok(Math.abs(RHODES_GRID.east - 610027.693) < 0.01);
  assert.ok(Math.abs(RHODES_GRID.north - 4034673.321) < 0.01);
  const anchor = locateRhodes(COLOSSUS);
  assert.ok(Math.abs(anchor.lng - 28.2278) < 1e-8);
  assert.ok(Math.abs(anchor.lat - 36.451) < 1e-8);
  const quay = locateRhodes({x:-108.5, z:84.7});
  assert.ok(quay.lng > anchor.lng && quay.lat > anchor.lat);
});

test('The eight walkable stops retain model distances and orientation', () => {
  assert.deepEqual(RHODES_STOPS.map(s => s.vista), [3,4,5,6,7,8,9,10]);
  for (const stop of RHODES_STOPS) {
    const { east, north } = toUTM(stop.point);
    const horizontal = east - RHODES_GRID.east;
    const vertical = north - RHODES_GRID.north;
    assert.ok(Math.abs((vertical - horizontal) / Math.SQRT2 - (stop.x + 103)) < 0.001);
    assert.ok(Math.abs((vertical + horizontal) / Math.SQRT2 - (stop.z - 58)) < 0.001);
  }
  assert.equal(locateRhodes({x: NaN, z: 0}), null);
});

test('The ancient basemap contains elevation, shading and no photographic or street source', () => {
  const {sources, layers} = ancientPhysical('/HARQ/');
  const datasets = Object.values(sources);
  assert.ok(datasets.length);
  for (const data of datasets) {
    assert.equal(data.type, 'raster-dem');
    assert.equal(data.encoding, 'terrarium');
    assert.match(data.attribution, /\/HARQ\/assets\/geo\/terrain-credits\.txt/);
  }
  assert.ok(layers.some(layer => layer.type === 'color-relief'));
  assert.ok(layers.some(layer => layer.type === 'hillshade'));
  for (const layer of layers) {
    if (layer.type === 'background') continue;
    assert.equal(sources[layer.source]?.type, 'raster-dem');
  }
});

test('All aerial meshes retain the colour and material channel needed by the atlas shader', () => {
  const assets = new URL('../public/assets/rodas/', import.meta.url);
  for (const name of ['ciudad', 'isla', 'arboleda', 'detalles', 'litoral', 'naves']) {
    const data = readFileSync(new URL(name + '.glb', assets));
    assert.equal(data.toString('ascii', 0, 4), 'glTF');
    assert.equal(data.readUInt32LE(8), data.length);
    const json = JSON.parse(data.toString('utf8', 20, 20 + data.readUInt32LE(12)));
    for (const mesh of json.meshes) {
      for (const {attributes} of mesh.primitives) {
        const color = json.accessors[attributes.COLOR_0];
        assert.equal(color.type, 'VEC4',name);
        assert.equal(color.normalized,true,name);
        assert.equal(color.count,json.accessors[attributes.POSITION].count,name);
      }
    }
  }
  assert.equal(readFileSync(new URL('bahia.bin',assets)).length, 512 * 512);
});

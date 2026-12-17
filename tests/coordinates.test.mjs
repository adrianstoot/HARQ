// Run with Node 22.6+ via node --experimental-strip-types --test tests/coordinates.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toUTM, fromUTM, epsg, validPoint, gridAround, readNumber, readPoint, asGeoJSON, formatDMS, labelStatus, projectPoint, unprojectPoint, availableProjectionsFor } from '../src/geo/coordinates.ts';

test('Independent PROJ examples and Rabat, using explicit longitude and latitude', () => {
  // https://proj.org/en/stable/operations/projections/utm.html
  for (const [lng, lat, crs, east, north] of [
    [12, 56, 'EPSG:32633', 312928.56, 6210141.33],
    [174, -44, 'EPSG:32760', 259473.68, 5123750.87],
    [-6.822852, 34.024132, 'EPSG:32629', 701016.26, 3766969.28],
  ]) {
    const u = toUTM({lat, lng});
    assert.equal(epsg(u), crs);
    assert.ok(Math.abs(u.east - east) < 0.01 && Math.abs(u.north - north) < 0.01);
    const p = fromUTM(u);
    assert.ok(Math.abs(p.lat - lat) < 1e-8 && Math.abs(p.lng - lng) < 1e-8);
  }
});

test('All 120 UTM codes, both hemispheres, grid exceptions and limits', () => {
  for (const lat of [-30, 30]) for (let zone = 1; zone <= 60; zone++) {
    const lng = -183 + zone * 6;
    const u = toUTM({lat, lng});
    assert.equal(u.zone,zone);
    assert.equal(epsg(u), 'EPSG:' + ((lat < 0 ? 32700 : 32600) + zone));
    assert.ok(Math.abs(u.east - 500000) < 1e-6);
    assert.ok(Math.abs(fromUTM(u).lng - lng) < 1e-8);
  }
  assert.equal(toUTM({lat:60, lng:5}).zone,32);
  assert.equal(toUTM({lat:78, lng:10}).zone,33);
  assert.equal(toUTM({lat:0, lng:180}).zone,60);
  assert.equal(toUTM({lat:0, lng:-180}).zone,1);
  assert.equal(toUTM({lat:85, lng:1}),null);
  assert.equal(toUTM({lat:-81, lng:1}),null);
  assert.equal(fromUTM({zone:29, hemisphere:'N', east:101000, north:9100000}),null);
  assert.equal(fromUTM({zone:0, hemisphere:'S', east:500000, north:2000000}),null);
  assert.equal(validPoint({lat:91, lng:1}),false);
  assert.equal(readNumber('−6,85'),-6.85);
  assert.ok(Number.isNaN(readNumber('')));
  assert.equal(formatDMS(89.999999999,'lat'),'90°0′0.00″ N');
});

test('GeoJSON order, invalid inputs, labels and grid spacing', () => {
  const point = {lat:34.024132, lng:-6.822852};
  const json = asGeoJSON({source:'input',point});
  assert.deepEqual(json.geometry.coordinates,[-6.822852,34.024132]);
  assert.deepEqual(readPoint(json),point);
  assert.equal(readPoint({type:'Point',coordinates:[3,100]}),null);
  assert.equal(readPoint({type:'Point',coordinates:['1','2']}),null);
  assert.equal(labelStatus({...point,coordinates:'34.0241° N, 6.8229° W'}),'ok');
  assert.equal(labelStatus({...point,coordinates:'34.0241° N, 6.8229° E'}),'review');
  const grid = gridAround(toUTM(point),100);
  assert.equal(grid.coordinates.length,42);
  const x = ([lng,lat]) => toUTM({lng,lat}).east;
  assert.ok(Math.abs(x(grid.coordinates[2][0]) - x(grid.coordinates[0][0]) - 100) < 1e-5);
});

test('Extended EPSG catalog: Web Mercator, Merchich Morocco, ETRS89 Europe, LAEA', () => {
  const rabat = { lat: 34.024132, lng: -6.822852 };
  assert.ok(availableProjectionsFor(rabat).includes('merchich'));
  const merch = projectPoint(rabat, 'merchich');
  assert.equal(merch.epsgCode, 'EPSG:26191');
  const backMerch = unprojectPoint(merch.epsgCode, merch.x, merch.y);
  assert.ok(Math.abs(backMerch.lat - rabat.lat) < 1e-5 && Math.abs(backMerch.lng - rabat.lng) < 1e-5);

  const webm = projectPoint(rabat, 'mercator');
  assert.equal(webm.epsgCode, 'EPSG:3857');
  const backWebm = unprojectPoint('EPSG:3857', webm.x, webm.y);
  assert.ok(Math.abs(backWebm.lat - rabat.lat) < 1e-7 && Math.abs(backWebm.lng - rabat.lng) < 1e-7);

  const rome = { lat: 41.8986, lng: 12.4769 };
  assert.ok(availableProjectionsFor(rome).includes('etrs89'));
  const etrs = projectPoint(rome, 'etrs89');
  assert.equal(etrs.epsgCode, 'EPSG:25833');
  const laea = projectPoint(rome, 'laea');
  assert.equal(laea.epsgCode, 'EPSG:3035');
  const backLaea = unprojectPoint('EPSG:3035', laea.x, laea.y);
  assert.ok(Math.abs(backLaea.lat - rome.lat) < 1e-6 && Math.abs(backLaea.lng - rome.lng) < 1e-6);
});

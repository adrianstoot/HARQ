import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const capitals = JSON.parse(readFileSync(new URL('../src/data/worldCapitals.json', import.meta.url), 'utf8'));
const builder = readFileSync(new URL('../scripts/build-world-capitals.py', import.meta.url), 'utf8');

test('all configured countries have a valid georeferenced seat', () => {
  const expected = new Set(builder.match(/COUNTRIES = set\("""([^"]+)"""/)[1].split(/\s+/));
  assert.equal(expected.size, 197);
  assert.deepEqual(new Set(capitals.map(c => c.code)), expected);
  for (const c of capitals) {
    assert.ok(Number.isFinite(c.lat) && Math.abs(c.lat) <= 90);
    assert.ok(Number.isFinite(c.lng) && Math.abs(c.lng) <= 180);
    for (const lang of ['es', 'en', 'fr', 'pt', 'de', 'ar', 'zh']) assert.ok(c.name[lang]);
  }
});

test('multiple seats and recent capital changes are retained', () => {
  assert.equal(capitals.find(c => c.code === 'GQ').name.es, 'Ciudad de la Paz');
  assert.equal(capitals.find(c => c.code === 'TZ').name.en, 'Dodoma');
  assert.equal(capitals.find(c => c.code === 'BI').name.en, 'Gitega');
  assert.equal(capitals.find(c => c.code === 'BJ').name.en, 'Porto-Novo');
  assert.equal(capitals.filter(c => c.code === 'ZA').length, 3);
  assert.equal(capitals.filter(c => c.code === 'BO').length, 2);
  assert.equal(capitals.find(c => c.code === 'NR').name.en, 'Yaren');
});

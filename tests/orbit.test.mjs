import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cycle, orbitPose, orbitWindow, portraitPose } from '../src/components/ui/orbit.ts';

test('architect portraits recede symmetrically and fade out before recycling', () => {
  for (const compact of [false, true]) {
    let previous = portraitPose(0, compact);
    assert.equal(previous.x, 0);
    assert.equal(previous.scale, 1);
    assert.equal(previous.opacity, 1);
    for (let d = .125; d <= 5; d += .125) {
      const left = portraitPose(-d, compact);
      const right = portraitPose(d, compact);
      assert.deepEqual(left, {...right, x: -right.x, yaw: -right.yaw});
      assert.ok(right.x > previous.x && right.scale < previous.scale);
      assert.ok(right.opacity >= 0 && right.opacity <= previous.opacity);
      previous = right;
    }
    assert.equal(previous.opacity, 0);
  }
});

test('circular navigation wraps at the start and end of any collection', () => {
  for (const n of [1,2,3,7,9,14,311]) {
    assert.equal(cycle(n,n),0);
    assert.equal(cycle(-1,n),n-1);
    assert.equal(cycle(4*n+1,n),1%n);
  }
});

test('each selection is unique and the window stays bounded for the full archive', () => {
  assert.deepEqual(orbitWindow(0,0), []);
  for (const count of [1,2,3,4,5,6,7,8,9,10,11,14,311]) {
    for(let i=0;i<count;i++) {
      const window=orbitWindow(i,count);
      assert.equal(window.length,Math.min(count,11));
      assert.equal(new Set(window.map(slot => slot.index)).size,window.length);
      assert.equal(window.find(slot => slot.offset===0).index,i);
      for(const {index} of window) assert.ok(index>=0 && index<count);
    }
  }
});

test('orbit poses stay symmetric and finite throughout a swipe', () => {
  for(const mobile of [true,false]) {
    for(const n of [1,2,3,4,5,6,7,8,9,10,11,311]) {
      assert.equal(orbitPose(0,n,mobile).scale,1);
      const points = new Set();
      for (const {offset} of orbitWindow(0,n)) {
        const {x,y,opacity} = orbitPose(offset,n,mobile);
        if (!opacity) continue;
        const key = [x,y].join(',');
        assert.ok(!points.has(key),'overlap at ' + key + ' with ' + n + ' entries');
        points.add(key);
      }
      for(let d=0;d<6;d+=.125) {
        const a=orbitPose(-d,n,mobile), b=orbitPose(d,n,mobile);
        assert.ok(Object.values(a).every(Number.isFinite));
        assert.ok(a.x===-b.x && a.yaw===-b.yaw);
        assert.ok(a.opacity>=0 && a.opacity<=1 && a.scale>0 && a.scale<=1);
      }
    }
  }
});

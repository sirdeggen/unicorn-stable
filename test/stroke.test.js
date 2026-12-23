import test from 'node:test';
import assert from 'node:assert/strict';
import { createStroke } from '../src/games/unicorn-stable/input/stroke.js';

test('stroke: at or under 450 px per second counts, over it does nothing and says so', () => {
  const fast = []; const prog = []; const s = createStroke({ onFast: (v) => fast.push(Math.round(v)), onProgress: (p) => prog.push(p), need: 100 });
  s.start(0, 0, 0);
  assert.equal(s.move(10, 0, 50).slow, true);            // 200 px/s
  assert.equal(s.move(60, 0, 150).slow, false);          // 50 px in 100 ms = 500 px/s over the window
  assert.equal(fast.length, 1);
  assert.ok(s.travelled < 50, 'a fast part does not count');
  s.end();
});

test('stroke: progress grows with slow travel, lifting keeps it, and it finishes', () => {
  const s = createStroke({ need: 100 }); let t = 0;
  s.start(0, 0, t);
  for (let x = 1; x <= 60; x++) { t += 30; s.move(x * 1.2, 0, t); }
  assert.equal(s.done, false); const half = s.travelled; assert.ok(half > 60);
  s.end(); s.start(0, 0, 5000); for (let x = 1; x <= 30; x++) { t += 30; s.move(x * 1.2, 0, 5000 + x * 30); }
  assert.ok(s.travelled > half); assert.equal(s.done, true);
  s.reset(); assert.equal(s.travelled, 0);
});

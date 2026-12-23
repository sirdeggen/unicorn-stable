import test from 'node:test';
import assert from 'node:assert/strict';
import { createHints } from '../src/games/unicorn-stable/hint.js';

function clock() { let now = 0; const q = []; return { schedule: (fn, ms) => { const t = { at: now + ms, fn }; q.push(t); return t; }, cancel: (t) => { const i = q.indexOf(t); if (i >= 0) q.splice(i, 1); }, tick(ms) { now += ms; for (const t of [...q]) if (t.at <= now) { q.splice(q.indexOf(t), 1); t.fn(); } } }; }

test('hints: the ladder climbs to 3 and starts again with real progress', () => {
  const h = createHints(); assert.equal(h.rung, 0);
  assert.deepEqual([h.press(), h.press(), h.press(), h.press()], [1, 2, 3, 3]);
  h.progress(); assert.equal(h.rung, 0); assert.equal(h.press(), 1); h.destroy();
});

test('hints: the quiet wiggle comes once after 25 idle seconds and not again until she has acted', () => {
  const c = clock(); let n = 0; const h = createHints({ schedule: c.schedule, cancel: c.cancel, onWiggle: () => n++ });
  h.start(); c.tick(24000); assert.equal(n, 0); c.tick(1500); assert.equal(n, 1); c.tick(120000); assert.equal(n, 1);
  h.input(); c.tick(10000); h.input(); c.tick(24999); assert.equal(n, 1); c.tick(2); assert.equal(n, 2);
  h.destroy(); c.tick(100000); assert.equal(n, 2);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { SCALE } from '../src/games/unicorn-stable/puzzles/data.js';
import { level, order, tilt, weigh, weights } from '../src/games/unicorn-stable/puzzles/scale.js';

const [s1, s2, s3] = SCALE;
const sum = (a) => a.reduce((x, y) => x + y, 0);
const run = (m, p, st) => { for (let n = 0; n < 80; n++) { const s = m.next(p, st); if (!s) return st; const a = s.kind === 'give' ? { give: s.sack, to: s.to } : s.kind === 'compare' ? m.compareAction(st, s.a, s.b) : s; if (!a) throw new Error('compare with nothing to do'); st = m.apply(p, st, a).state; } throw new Error('no end'); };

test('s1: exactly two ways to level eight, and tilt follows the difference', () => {
  const sols = [];
  for (let m = 0; m < 81; m++) { let x = m; const l = []; const r = []; for (let i = 0; i < 4; i++) { const t = x % 3; x = Math.floor(x / 3); if (t === 1) l.push(s1.shelf[i]); if (t === 2) r.push(s1.shelf[i]); } if (8 + sum(l) === sum(r) && r.length) sols.push([l, r]); }
  assert.equal(sols.length, 2);
  assert.equal(tilt(0), 0); assert.equal(tilt(100), 14); assert.equal(tilt(-100), -14); assert.ok(tilt(2) < tilt(3));
  let st = level.start(s1);
  st = level.apply(s1, st, { sack: 2, to: 'right' }).state;
  assert.deepEqual(weights(s1, st), { left: 8, right: 3 });
  assert.ok(!level.isSolved(s1, st));
  assert.ok(level.isSolved(s1, run(level, s1, level.start(s1))));
  assert.ok(level.isSolved(s1, run(level, s1, st)));
});

test('s1: a pan holds four sacks at most; restore rejects nonsense', () => {
  let st = level.start(s1);
  for (let i = 0; i < 4; i++) st = level.apply(s1, st, { sack: i, to: 'right' }).state;
  assert.equal(st.right.length, 4);
  assert.deepEqual(level.restore(s1, st), st);
  for (const bad of [null, {}, { left: [9], right: [] }, { left: [1], right: [1] }, { left: [0, 1, 2, 3, 0], right: [] }]) assert.equal(level.restore(s1, bad), null);
});

test('s2: the beam leans toward the heavier sack and the row solves with compare steps', () => {
  let st = order.start(s2);
  st = order.apply(s2, st, { sack: 1, to: 'left' }).state;
  st = order.apply(s2, st, { sack: 3, to: 'right' }).state;
  assert.equal(order.lean(s2, st), 1);
  assert.deepEqual(st.seen, [[3, 1, '<']]);
  assert.equal(order.apply(s2, st, { sack: 0, to: 'left' }).result, 'notyet:full');
  st = run(order, s2, order.start(s2));
  assert.ok(order.isSolved(s2, st));
  assert.deepEqual(st.row, [3, 0, 2, 1]);
  assert.deepEqual(order.restore(s2, JSON.parse(JSON.stringify(st))), st);
  assert.equal(order.restore(s2, { left: 1, right: 1, row: [null, null, null, null], seen: [] }), null);
});

test('s3: each sack is levelled with weights on both pans and none can be matched on one pan', () => {
  const sh = s3.shelf;
  for (const sk of s3.sacks) {
    let found = 0;
    for (let m = 0; m < 3 ** sh.length; m++) { let x = m; const l = []; const r = []; for (let i = 0; i < sh.length; i++) { const q = x % 3; x = Math.floor(x / 3); if (q === 1) l.push(sh[i]); if (q === 2) r.push(sh[i]); } if (sk.w + sum(l) === sum(r)) found++; }
    assert.ok(found > 0);
    for (let m = 0; m < 1 << sh.length; m++) assert.notEqual(sum(sh.filter((_, i) => (m >> i) & 1)), sk.w);
  }
  assert.deepEqual(s3.sacks.map((s) => s.w).sort(), Object.values(s3.needs).sort());
});

test('s3: weigh, tag, give: early, too much, too little, then solved', () => {
  let st = weigh.start(s3);
  assert.equal(weigh.apply(s3, st, { give: 'x', to: 'biscuit' }).result, 'early');
  st = weigh.apply(s3, st, { id: 'y', to: 'left' }).state;
  st = weigh.apply(s3, st, { id: 'w3', to: 'left' }).state; // a five beside the sack of one
  st = weigh.apply(s3, st, { id: 'w0', to: 'right' }).state;
  st = weigh.apply(s3, st, { id: 'w1', to: 'right' }).state;
  assert.equal(st.tags.y, 1);
  assert.equal(weigh.apply(s3, st, { give: 'y', to: 'biscuit' }).result, 'toolittle');
  assert.equal(weigh.apply(s3, st, { give: 'y', to: 'thimble' }).result, 'done');
  const done = run(weigh, s3, weigh.start(s3));
  assert.ok(weigh.isSolved(s3, done));
  assert.deepEqual(done.given, { x: 'biscuit', y: 'thimble', z: 'clover' });
  assert.deepEqual(weigh.restore(s3, JSON.parse(JSON.stringify(st))), st);
  assert.equal(weigh.restore(s3, { left: ['q'], right: [] }), null);
});

test('s1: Help always has a move, whichever sacks sit on whichever pan (no throw, and following it solves)', () => {
  for (let m = 0; m < 81; m++) {
    let x = m; let st = level.start(s1);
    for (let i = 0; i < 4; i++) { const t = x % 3; x = Math.floor(x / 3); if (t) st = level.apply(s1, st, { sack: i, to: t === 1 ? 'left' : 'right' }).state; }
    assert.doesNotThrow(() => level.next(s1, st));
    assert.ok(level.isSolved(s1, run(level, s1, st)), `assignment ${m}`);
  }
});

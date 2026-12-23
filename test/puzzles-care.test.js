import test from 'node:test';
import assert from 'node:assert/strict';
import { CARE } from '../src/games/unicorn-stable/puzzles/data.js';
import { care, careApply, careGoal, careKey, careNext, careReach, careStart, trustOf } from '../src/games/unicorn-stable/puzzles/care.js';

const SHORTEST = { 'c1-hello': [3, 1], 'c2-tells': [5, 12], 'c3-two': [6, 15] };

test('care: shortest solutions, shortest orders and no dead ends', () => {
  for (const p of CARE) {
    const { seen, edges } = careReach(p);
    const goals = [...seen.values()].filter((n) => careGoal(p, n.s));
    const min = Math.min(...goals.map((g) => g.d));
    const ways = goals.filter((g) => g.d === min).reduce((a, g) => a + g.ways, 0);
    assert.deepEqual([min, ways], SHORTEST[p.id], p.id);
    assert.equal(p.solution.length, min);
    const win = new Set(goals.map((g) => careKey(g.s)));
    for (let grew = true; grew;) { grew = false; for (const [k, to] of edges) if (!win.has(k) && to.some((t) => win.has(t))) { win.add(k); grew = true; } }
    assert.equal([...seen.keys()].filter((k) => !win.has(k)).length, 0, `${p.id} has dead ends`);
  }
});

test('care: stored solutions replay to the goal and hints from every state end at the goal', () => {
  for (const p of CARE) {
    let s = careStart(p);
    for (const [c, u] of p.solution) { const o = careApply(p, s, c, u); assert.equal(o.result, 'done'); s = o.state; }
    assert.ok(careGoal(p, s));
    for (const { s: from } of careReach(p).seen.values()) {
      let cur = from; let n = 0;
      while (!careGoal(p, cur)) { const a = careNext(p, cur); assert.ok(a, p.id); cur = careApply(p, cur, a[0], a[1]).state; assert.ok(++n < 12); }
    }
  }
});

test('care: a scared foal accepts only a hand; a damp blanket is refused; loud and uses rules', () => {
  const [c1, , c3] = CARE;
  const s1 = careStart(c1);
  assert.equal(careApply(c1, s1, 'towel', 'thimble').result, 'notyet:scared');
  assert.equal(careApply(c1, s1, 'hand', 'thimble').result, 'done');
  let s = careApply(c1, s1, 'hand', 'thimble').state;
  assert.equal(careApply(c1, s, 'blanket', 'thimble').result, 'notyet:wet');
  assert.equal(trustOf(s.thimble), 'wary');
  const s3 = careStart(c3);
  assert.equal(careApply(c3, s3, 'towel', 'thimble').result, 'notyet:loud');
  assert.equal(careApply(c3, s3, 'run', 'thimble').result, 'notyet:loud');
  const calm = careApply(c3, s3, 'run', 'clover').state;
  assert.equal(careApply(c3, calm, 'run', 'thimble').result, 'noeffect');
  assert.equal(careApply(c3, s3, 'brush', 'clover').result, 'notyet:excited');
});

test('care: the json interface applies, snapshots, restores and rejects broken snapshots', () => {
  const p = CARE[0];
  let st = care.start(p);
  let o = care.apply(p, st, { card: 'hand', to: 'thimble' });
  assert.equal(o.result, 'done'); st = o.state;
  assert.deepEqual(care.next(p, st), { kind: 'card', card: 'towel', to: 'thimble' });
  assert.deepEqual(care.restore(p, JSON.parse(JSON.stringify(care.snapshot(st)))), st);
  for (const bad of [null, 5, {}, { facts: { thimble: 'x' } }, { facts: {} }, { facts: { thimble: [1] } }]) assert.equal(care.restore(p, bad), null);
  for (const [c, u] of p.solution) { o = care.apply(p, care.start(p), { card: c, to: u }); }
  let s2 = care.start(p);
  for (const [c, u] of p.solution) s2 = care.apply(p, s2, { card: c, to: u }).state;
  assert.ok(care.isSolved(p, s2));
});

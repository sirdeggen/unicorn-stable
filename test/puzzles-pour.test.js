import test from 'node:test';
import assert from 'node:assert/strict';
import { POUR, APPLES } from '../src/games/unicorn-stable/puzzles/data.js';
import { pour, pourApply, pourSolve } from '../src/games/unicorn-stable/puzzles/pour.js';
import { apples, candidates, verdict } from '../src/games/unicorn-stable/puzzles/apples.js';

const [r1, r3] = POUR;
const sum = (a) => a.reduce((x, y) => x + y, 0);

test('pour: never over capacity, conserves water without a well, and the stored solutions are the shortest', () => {
  assert.deepEqual(pourApply([5, 3], [5, 0], ['pour', 0, 1]), [2, 3]);
  assert.deepEqual(pourApply([5, 3], [2, 3], ['pour', 1, 0]), [5, 0]);
  assert.deepEqual(pourApply([5, 3], [0, 0], ['fill', 0]), [5, 0]);
  for (const p of POUR) assert.deepEqual(pourSolve(p, p.start), p.solution, p.id);
  assert.equal(r1.solution.length, 6); assert.equal(r3.solution.length, 7);
  let s = [...r3.start];
  for (const m of r3.solution) { s = pourApply(r3.caps, s, m); assert.equal(sum(s), 8); assert.ok(s.every((x, i) => x <= r3.caps[i])); }
  assert.deepEqual(s.filter((x) => x === 4).length >= 2, true);
});

test('pour: moves report the amount, spills are refused, hints always lead on', () => {
  let st = pour.start(r1);
  assert.equal(pour.apply(r1, st, { move: ['pour', 0, 1] }).result, 'noeffect');
  st = pour.apply(r1, st, { move: ['fill', 0] }).state;
  const o = pour.apply(r1, st, { move: ['pour', 0, 1] });
  assert.equal(o.moved, 3); assert.deepEqual(o.state.amounts, [2, 3]);
  assert.equal(pour.apply(r3, pour.start(r3), { move: ['fill', 1] }).result, 'notyet:nowell');
  for (const p of POUR) { let s = pour.start(p); for (let i = 0; i < 30 && !pour.isSolved(p, s); i++) s = pour.apply(p, s, { move: pour.next(p, s).move }).state; assert.ok(pour.isSolved(p, s)); }
  assert.deepEqual(pour.restore(r1, { amounts: [5, 3] }).amounts, [5, 3]);
  for (const bad of [null, { amounts: [6, 0] }, { amounts: [1] }, { amounts: [1.5, 0] }]) assert.equal(pour.restore(r1, bad), null);
  assert.equal(pour.restore(r3, { amounts: [8, 5, 3] }), null);
});

test('apples: 3-3-3 then 1-1-1 finds any of the nine in two weighings, one weighing cannot', () => {
  const n = APPLES.count;
  for (let h = 0; h < n; h++) {
    let st = apples.start(APPLES, h);
    assert.equal(apples.apply(APPLES, st, { give: h }).result, 'unsure');
    let guard = 0;
    while (!apples.sure(APPLES, st) && guard++ < 20) {
      const s = apples.next(APPLES, st);
      if (s.kind === 'weigh') st = apples.apply(APPLES, st, { weigh: true }).state; else st = apples.apply(APPLES, st, { apple: s.apple, to: s.to }).state;
    }
    assert.equal(st.log.length, 2); assert.deepEqual(candidates(n, st.log), [h]);
    assert.equal(apples.apply(APPLES, st, { give: (h + 1) % n }).result, 'sniff');
    assert.equal(apples.apply(APPLES, st, { give: h }).solved, true);
  }
  assert.ok(3 ** 1 < n && 3 ** 2 >= n);
});

test('apples: a poor weighing is not certain; two spools only; a new try after two poor weighings', () => {
  let st = apples.start(APPLES, 5);
  for (const i of [0, 1]) st = apples.apply(APPLES, st, { apple: i, to: 'left' }).state;
  for (const i of [2, 3]) st = apples.apply(APPLES, st, { apple: i, to: 'right' }).state;
  st = apples.apply(APPLES, st, { weigh: true }).state;
  assert.deepEqual(st.log[0], [[0, 1], [2, 3], '=']);
  assert.ok(candidates(9, st.log).length > 1);
  assert.equal(apples.apply(APPLES, st, { give: 5 }).result, 'unsure');
  st = apples.apply(APPLES, st, { weigh: true }).state;
  assert.equal(apples.apply(APPLES, st, { weigh: true }).result, 'notyet:spent');
  assert.ok(apples.needsRest(APPLES, st));
  const fresh = apples.rest(APPLES, st, 7);
  assert.deepEqual([fresh.log, fresh.spools, fresh.heavy, fresh.markers, fresh.tries], [[], 2, 7, {}, 1]);
  assert.equal(apples.apply(APPLES, apples.start(APPLES), { weigh: true }).result, 'notyet:uneven');
  assert.equal(verdict(5, [5], [1]), '>');
});

test('apples: restore rejects a log that does not match the heavy apple', () => {
  let st = apples.start(APPLES, 4);
  for (const i of [0, 1, 2]) st = apples.apply(APPLES, st, { apple: i, to: 'left' }).state;
  for (const i of [3, 4, 5]) st = apples.apply(APPLES, st, { apple: i, to: 'right' }).state;
  st = apples.apply(APPLES, st, { weigh: true }).state;
  assert.deepEqual(apples.restore(APPLES, JSON.parse(JSON.stringify(st))), st);
  assert.equal(apples.restore(APPLES, { ...st, heavy: 0 }), null);
  assert.equal(apples.restore(APPLES, { ...st, spools: 2 }), null);
  assert.equal(apples.restore(APPLES, null), null);
});

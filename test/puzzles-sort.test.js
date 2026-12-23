import test from 'node:test';
import assert from 'node:assert/strict';
import { SORT } from '../src/games/unicorn-stable/puzzles/data.js';
import { ATTRS, cubbies, labelsFree } from '../src/games/unicorn-stable/puzzles/sort.js';

const [t1, t2, t3] = SORT;
const run = (m, p, st, apply) => { for (let n = 0; n < 60; n++) { const s = m.next(p, st); if (!s) return st; st = apply(p, st, s.kind === 'tag' ? { tag: s.tag, to: s.to } : { item: s.item, to: s.to }).state; } throw new Error('no end'); };

test('t1 and t2: each thing has exactly one cubby, and the covered row is fixed by the ribbons already there', () => {
  for (const p of [t1, t2]) {
    const cells = new Set(p.items.map((it) => `${p.rows.values.indexOf(it.kind)},${p.cols.values.indexOf(it.whose)}`));
    assert.equal(cells.size, p.items.length);
    for (const it of p.items) { const [r, c] = p.solution[it.id]; assert.equal(p.rows.values[r], it.kind); assert.equal(p.cols.values[c], it.whose); }
  }
  for (const [id, [r, c]] of Object.entries(t2.placed)) { const it = t2.items.find((i) => i.id === id); assert.equal(t2.rows.values.indexOf(it.kind), r); assert.equal(t2.cols.values.indexOf(it.whose), c); }
});

test('cubbies: a wrong cubby says which fact is wrong; the covered label lifts with the first ribbon', () => {
  let st = cubbies.start(t1);
  assert.equal(cubbies.apply(t1, st, { item: 'a', to: [0, 1] }).result, 'notyet:col');
  assert.equal(cubbies.apply(t1, st, { item: 'a', to: [1, 0] }).result, 'notyet:row');
  assert.equal(cubbies.apply(t1, st, { item: 'a', to: [1, 1] }).result, 'notyet:col+row');
  st = cubbies.apply(t1, st, { item: 'a', to: [0, 0] }).state;
  assert.equal(cubbies.apply(t1, st, { item: 'b', to: [0, 0] }).result, 'notyet:taken');
  assert.equal(cubbies.apply(t1, st, { item: 'a', to: 'rail' }).result, 'done');
  const s2 = cubbies.start(t2);
  assert.equal(cubbies.coverLifted(t2, s2, t2.hidden[0]), false, 'the given ribbons are a clue; the label stays covered at the start');
  assert.equal(cubbies.coverLifted(t2, cubbies.apply(t2, s2, { item: 'h', to: [2, 1] }).state, t2.hidden[0]), true, 'it lifts when she places a ribbon of her own');
  assert.equal(cubbies.apply(t2, s2, { item: 'g', to: 'rail' }).result, 'notyet:locked');
  const done = run(cubbies, t2, s2, cubbies.apply);
  assert.ok(cubbies.isSolved(t2, done));
  assert.deepEqual(cubbies.restore(t2, JSON.parse(JSON.stringify(done))), done);
});

test('t3: six valid label families, tags go on one axis of one kind, items need both labels', () => {
  let fam = 0;
  for (const a of ATTRS) for (const b of ATTRS) if (a !== b && new Set(t3.items.map((i) => `${i[a]}|${i[b]}`)).size === 9) fam++;
  assert.equal(fam, t3.families);
  let st = labelsFree.start(t3);
  assert.equal(labelsFree.applyItem(t3, st, { item: 'a', to: [0, 0] }).result, 'notyet:labels');
  st = labelsFree.applyTag(t3, st, { tag: ['kind', 'brush'], to: ['row', 0] }).state;
  assert.equal(labelsFree.applyTag(t3, st, { tag: ['whose', 'L'], to: ['row', 1] }).result, 'notyet:kind');
  assert.equal(labelsFree.applyTag(t3, st, { tag: ['kind', 'blanket'], to: ['col', 0] }).result, 'notyet:same');
  st = labelsFree.applyTag(t3, st, { tag: ['whose', 'L'], to: ['col', 0] }).state;
  const o = labelsFree.applyItem(t3, st, { item: 'a', to: [0, 0] });
  assert.equal(o.result, 'done');
  assert.equal(labelsFree.applyItem(t3, o.state, { item: 'b', to: [0, 0] }).result, 'notyet:taken');
  assert.equal(labelsFree.applyItem(t3, st, { item: 'd', to: [0, 0] }).result, 'notyet:col');
  // changing a tag sends items home
  const moved = labelsFree.applyTag(t3, o.state, { tag: ['kind', 'brush'], to: 'tray' }).state;
  assert.deepEqual(moved.placed, {});
});

test('t3: the hint solves from nothing, and from a half-made unusual family', () => {
  const apply = (p, st, a) => labelsFree.applyTag && (a.tag ? labelsFree.applyTag(p, st, a) : labelsFree.applyItem(p, st, a));
  const done = run(labelsFree, t3, labelsFree.start(t3), apply);
  assert.ok(labelsFree.isSolved(t3, done));
  assert.equal(labelsFree.family(done), 'kind/whose');
  let st = labelsFree.start(t3);
  for (let i = 0; i < 3; i++) st = labelsFree.applyTag(t3, st, { tag: ['trim', t3.tags.trim[i]], to: ['row', i] }).state;
  const end = run(labelsFree, t3, st, apply);
  assert.ok(labelsFree.isSolved(t3, end));
  assert.equal(end.rowAttr, 'trim');
  assert.deepEqual(labelsFree.restore(t3, JSON.parse(JSON.stringify(end))), end);
  assert.equal(labelsFree.restore(t3, { placed: {}, rowAttr: 'x', colAttr: null, rowTags: [null, null, null], colTags: [null, null, null] }), null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_IDS } from '../src/games/unicorn-stable/puzzles/data.js';
import { PUZZLE_IDS, byDay, puzzleOf, rulesFor } from '../src/games/unicorn-stable/puzzles/index.js';
import { CHAPTERS, PUZZLES } from '../src/games/unicorn-stable/lines.js';

test('puzzles: nineteen with unique ids, each with an idea, difficulty, rules and words', () => {
  assert.equal(PUZZLE_IDS.length, 19); assert.equal(new Set(PUZZLE_IDS).size, 19);
  for (const id of ALL_IDS) {
    const p = puzzleOf(id); assert.ok(p, id); assert.ok(p.idea.length > 10); assert.ok(p.d >= 1 && p.d <= 10);
    const r = rulesFor(p); assert.ok(r && typeof r.start === 'function' && typeof r.apply === 'function' && typeof r.next === 'function' && typeof r.restore === 'function', id);
    assert.ok(PUZZLES[id].name && PUZZLES[id].ask.length && PUZZLES[id].glad && PUZZLES[id].hints.length === 3, id);
    const st = r.start(p); assert.ok(st && typeof st === 'object');
    assert.deepEqual(r.restore(p, JSON.parse(JSON.stringify(r.snapshot(st)))), st, `${id} restores its own start`);
  }
});

test('puzzles: difficulty climbs across the days and the days list their jobs in story order', () => {
  const d = byDay();
  assert.deepEqual(Object.keys(d), ['1', '2', '3', '4', '5', '6']);
  for (const c of CHAPTERS) assert.deepEqual(d[c.id], c.jobs);
  assert.ok(d[1].length + d[2].length + d[3].length + d[4].length + d[5].length + d[6].length === 19);
  const avg = (ids) => ids.reduce((s, id) => s + puzzleOf(id).d, 0) / ids.length;
  for (let day = 2; day <= 6; day++) assert.ok(avg(d[day]) > avg(d[day - 1]) - 0.01, `day ${day}`);
  assert.equal(puzzleOf('r3-share-the-barrel').d, 10);
});

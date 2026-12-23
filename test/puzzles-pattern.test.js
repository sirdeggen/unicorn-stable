import test from 'node:test';
import assert from 'node:assert/strict';
import { PATTERN } from '../src/games/unicorn-stable/puzzles/data.js';
import { conflictIndex, pattern, periodOf } from '../src/games/unicorn-stable/puzzles/pattern.js';

const [p1, p2, p3, p4] = PATTERN;
const play = (p, st) => { for (let n = 0; n < 60; n++) { const s = pattern.next(p, st); if (!s) return st; st = pattern.apply(p, st, s.kind === 'lift' ? { line: s.line, i: s.i, lift: true } : { line: s.line, i: s.i, letter: s.letter }).state; } throw new Error('no end'); };

test('pattern: the answers repeat or grow and agree with the sewn-on flags', () => {
  assert.equal(p1.lines[0].expect, 'RTRTRTRTRT');
  assert.equal(p1.lines[1].expect, 'RTTRTTRTTR');
  assert.equal(p2.lines[0].expect, 'RTMRTMRTMRTM');
  assert.equal(p3.lines[0].expect, 'R' + 'TT' + 'RRR' + 'TTTT' + 'RRRRR');
  for (const p of [p1, p2, p3]) for (const l of p.lines) for (let i = 0; i < l.slots.length; i++) if (l.slots[i] !== '.') assert.equal(l.slots[i], l.expect[i]);
});

test('pattern: p1 and p2 each have exactly one repeating completion', () => {
  const count = (slots, letters, opt) => {
    const idx = [...slots].map((c, i) => (c === '.' ? i : -1)).filter((i) => i >= 0);
    let n = 0;
    for (let m = 0; m < letters.length ** idx.length; m++) { const a = [...slots]; let x = m; idx.forEach((i) => { a[i] = letters[x % letters.length]; x = Math.floor(x / letters.length); }); if (periodOf(a.join(''), opt)) n++; }
    return n;
  };
  assert.equal(count(p1.lines[0].slots, 'RT', { minPeriod: 2, maxPeriod: 3 }), 1);
  assert.equal(count(p1.lines[1].slots, 'RT', { minPeriod: 2, maxPeriod: 3 }), 1);
  assert.equal(count(p2.lines[0].slots, 'RTM', { minPeriod: 2, maxPeriod: 3 }), 1);
});

test('pattern: p4 has exactly the three listed repeating patterns for five R and four T', () => {
  const found = [];
  for (let m = 0; m < 512; m++) { let s = ''; for (let i = 0; i < 9; i++) s += (m >> i) & 1 ? 'R' : 'T'; if (s.split('R').length - 1 === 5 && periodOf(s, p4.lines[0].periodic)) found.push(s); }
  assert.deepEqual(found.sort(), [...p4.solutions].sort());
});

test('pattern: the thread droops under the first flag that breaks the pattern', () => {
  assert.equal(conflictIndex(p1.lines[0], 'RTRTRTRTRT'), -1);
  assert.equal(conflictIndex(p1.lines[0], 'RTRTRTTT..'), 6);
  assert.equal(conflictIndex(p4.lines[0], 'RTRTR....'), -1);
  assert.equal(conflictIndex(p4.lines[0], 'RTRTTT...'), 4);
});

test('pattern: next() solves p1 to p3 and finds p4 patterns; the basket runs down', () => {
  for (const p of [p1, p2, p3]) { const st = play(p, pattern.start(p)); assert.ok(pattern.isSolved(p, st), p.id); }
  let st = pattern.start(p4);
  st = play(p4, st);
  assert.ok(pattern.isSolved(p4, st)); assert.equal(st.found.length, 1);
  assert.equal(pattern.apply(p4, pattern.start(p4), { line: 0, i: 0, letter: 'Q' }).result, 'notyet:letter');
  let e = pattern.start(p4);
  for (let i = 0; i < 5; i++) e = pattern.apply(p4, e, { line: 0, i, letter: 'R' }).state;
  assert.equal(pattern.apply(p4, e, { line: 0, i: 5, letter: 'R' }).result, 'notyet:empty');
  const again = pattern.lookAgain(p4, st);
  assert.equal(again.rows[0], '.........'); assert.deepEqual(again.found, st.found);
  const st2 = play(p4, again);
  assert.equal(st2.found.length, 2);
  assert.ok(!pattern.allFound(p4, st2));
});

test('pattern: given flags cannot be lifted; a wrong flag is lifted first by the hint', () => {
  assert.equal(pattern.apply(p1, pattern.start(p1), { line: 0, i: 0, lift: true }).result, 'notyet:given');
  let st = pattern.apply(p1, pattern.start(p1), { line: 0, i: 6, letter: 'T' }).state;
  assert.deepEqual(pattern.next(p1, st), { kind: 'lift', line: 0, i: 6 });
});

test('pattern: restore keeps good snapshots and rejects broken ones', () => {
  const st = play(p2, pattern.start(p2));
  assert.deepEqual(pattern.restore(p2, JSON.parse(JSON.stringify(st))), st);
  for (const bad of [null, 3, {}, { rows: ['x'] }, { rows: ['RTMRTMR.MR.X'] }, { rows: ['TTTTTTT.MR.M'] }]) assert.equal(pattern.restore(p2, bad), null);
  assert.equal(pattern.restore(p4, { rows: ['RRRRRRRRR'] }), null);
});

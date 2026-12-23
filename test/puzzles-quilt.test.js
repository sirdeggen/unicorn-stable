import test from 'node:test';
import assert from 'node:assert/strict';
import { QUILT } from '../src/games/unicorn-stable/puzzles/data.js';
import { canon, finishOf, foldMismatch, gridOf, mirLR, mirTB, quilt, quiltSolved, rot180, rot90, rotN, symLR, symRot180, symTB } from '../src/games/unicorn-stable/puzzles/quilt.js';

const [q1, q2, q3] = QUILT;
const play = (p, st) => { for (let n = 0; n < 80; n++) { const s = quilt.next(p, st); if (!s) return st; const a = s.kind === 'place' ? { b: s.b, to: s.to } : s.kind === 'turn' ? { turn: s.at } : { lift: s.at }; st = quilt.apply(p, st, a).state; if (s.kind === 'place') for (let k = 0; k < s.turns; k++) st = quilt.apply(p, st, { turn: s.to }).state; } throw new Error('no end'); };
const g = (rows) => rows.map((r) => r.map((s) => s));

test('quilt: patch geometry', () => {
  assert.equal(rot90('RTML'), 'LRTM'); assert.equal(rotN('RTML', 4), 'RTML'); assert.equal(rot180('RTML'), 'MLRT');
  assert.equal(mirLR('RTML'), 'RLMT'); assert.equal(mirTB('RTML'), 'MTRL');
  assert.equal(canon('RTML'), canon('LRTM'));
  assert.equal(canon(['R', 'R', 'L', 'L']), canon('LRRL'));
});

test('q1: the basket is the mirror of the left half and the solution is unique', () => {
  const need = q1.given.map(([, , x]) => canon(mirLR(x)));
  assert.deepEqual(need.sort(), q1.basket.map(canon).sort());
  assert.ok(quiltSolved(q1, g(q1.solutionGrid)));
});

test('q2: the frozen grid is symmetric on both axes; q3: two finishes, 8 of 16 differ, same eight patches', () => {
  assert.ok(quiltSolved(q2, g(q2.solutionGrid)) && symLR(q2.solutionGrid) && symTB(q2.solutionGrid));
  const { mirror, halfTurn } = q3.solutionGrid;
  assert.ok(quiltSolved(q3, g(mirror)) && quiltSolved(q3, g(halfTurn)));
  assert.equal(finishOf(q3, g(mirror)), 'mirror'); assert.equal(finishOf(q3, g(halfTurn)), 'halfTurn');
  assert.equal(mirror.flat().filter((x, i) => x !== halfTurn.flat()[i]).length, 8);
  assert.ok(symTB(mirror) && !symRot180(mirror) && symRot180(halfTurn) && !symTB(halfTurn));
  const bottom = (x) => [x[2], x[3]].flat().map(canon).sort();
  assert.deepEqual(bottom(mirror), q3.basket.map(canon).sort()); assert.deepEqual(bottom(halfTurn), q3.basket.map(canon).sort());
});

test('quilt: next() finishes each puzzle, turning patches when needed', () => {
  for (const p of QUILT) { const st = play(p, quilt.start(p)); assert.ok(quilt.isSolved(p, st), p.id); assert.deepEqual(quilt.restore(p, JSON.parse(JSON.stringify(st))).cells, st.cells); }
});

test('quilt: the fold shows exactly the patches that do not meet', () => {
  let st = quilt.start(q1);
  const nothing = foldMismatch(q1, st, 'v');
  assert.equal(nothing.length, 12);
  st = play(q1, st);
  assert.equal(foldMismatch(q1, st, 'v').length, 0);
  st = quilt.apply(q1, st, { lift: [0, 3] }).state;
  assert.deepEqual(foldMismatch(q1, st, 'v'), [[0, 0], [0, 3]]);
  assert.equal(quilt.apply(q1, st, { lift: [0, 0] }).result, 'notyet:given');
});

test('q3: the other finish can be found by taking her patches back; q1 patches cannot turn', () => {
  let st = play(q3, quilt.start(q3));
  const first = quilt.which(q3, st);
  assert.ok(first === 'mirror' || first === 'halfTurn');
  st = quilt.tryOther(q3, st);
  assert.equal(quilt.inBasket(q3, st).length, 8);
  assert.equal(gridOf(q3, st)[0][0], 'LTTL');
  assert.equal(quilt.apply(q1, play(q1, quilt.start(q1)), { turn: [0, 1] }).result, 'notyet:turn');
  assert.equal(quilt.restore(q2, { cells: [[null]] }), null);
});

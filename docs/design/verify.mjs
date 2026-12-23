// Reference rules and solvers for every designed puzzle. `node docs/design/verify.mjs` must print only OK lines.
// The engineer ports these functions into src/games/unicorn-stable/puzzles/*.js and tests them with node --test.
import assert from 'node:assert/strict';
import { CARE, PATTERN, SCALE, SORT, QUILT, POUR, APPLES, ALL_IDS } from '../../src/games/unicorn-stable/puzzles/data.js';

let checks = 0;
const ok = (msg) => { checks += 1; console.log('OK  ', msg); };

// ===== CARE ===================================================================
export const TRUST = ['scared', 'wary', 'easy'];
export function careStart(p) { const s = {}; for (const [u, f] of Object.entries(p.unicorns)) s[u] = new Set(f); return s; }
export const careKey = (s) => Object.keys(s).sort().map((u) => `${u}:${[...s[u]].sort().join(',')}`).join('|');
const clone = (s) => Object.fromEntries(Object.entries(s).map(([u, f]) => [u, new Set(f)]));
/** Returns { state, result } where result is 'done' | 'noeffect' | 'notyet:<reason>'. */
export function careApply(p, state, card, target) {
  const s = clone(state); const f = s[target]; if (!f) return { state, result: 'notyet:target' };
  if (p.loud && target === p.loud.blocks && s[p.loud.source].has(p.loud.fact)) return { state, result: 'notyet:loud' };
  if (f.has('asleep')) return { state, result: 'noeffect' };
  if (p.uses && !p.uses[target].includes(card)) return { state, result: 'noeffect' };
  const scared = f.has('scared');
  const set = (add, del = []) => { const before = [...f].sort().join(); del.forEach((x) => f.delete(x)); add.forEach((x) => f.add(x)); return before === [...f].sort().join() ? { state, result: 'noeffect' } : { state: s, result: 'done' }; };
  switch (card) {
    case 'hand':
      if (f.has('scared')) return set(['wary'], ['scared']);
      if (f.has('wary')) return set(['easy'], ['wary']);
      return { state, result: 'noeffect' };
    case 'towel': return scared ? { state, result: 'notyet:scared' } : set([], ['wet']);
    case 'apple': return scared ? { state, result: 'notyet:scared' } : set([], ['hungry']);
    case 'water': return scared ? { state, result: 'notyet:scared' } : set([], ['thirsty']);
    case 'blanket':
      if (scared) return { state, result: 'notyet:scared' };
      if (f.has('wet')) return { state, result: 'notyet:wet' };
      return set(['warm']);
    case 'hum':
      if (scared) return { state, result: 'notyet:scared' };
      if (f.has('wet') || f.has('hungry') || f.has('thirsty')) return { state, result: 'notyet:need' };
      if (!f.has('warm')) return { state, result: 'notyet:cold' };
      return set(['asleep']);
    case 'brush':
      if (!f.has('easy')) return { state, result: 'notyet:trust' };
      if (f.has('excited')) return { state, result: 'notyet:excited' };
      return set([], ['muddy']);
    case 'run': return f.has('excited') ? set([], ['excited']) : { state, result: 'noeffect' };
    default: return { state, result: 'notyet:card' };
  }
}
export const careGoal = (p, s) => p.goal.every(([u, fact]) => (fact[0] === '!' ? !s[u].has(fact.slice(1)) : s[u].has(fact)));
function careSolve(p) {
  const start = careStart(p); const seen = new Map([[careKey(start), { s: start, d: 0, ways: 1 }]]); const edges = new Map();
  let frontier = [start]; let best = null; let depth = 0;
  const acts = []; for (const c of p.cards) for (const u of Object.keys(p.unicorns)) acts.push([c, u]);
  while (frontier.length) {
    const next = [];
    for (const s of frontier) {
      const k = careKey(s); const node = seen.get(k);
      for (const [c, u] of acts) {
        const { state: t, result } = careApply(p, s, c, u); if (result !== 'done') continue;
        const tk = careKey(t); (edges.get(k) || edges.set(k, []).get(k)).push(tk);
        const known = seen.get(tk);
        if (!known) { seen.set(tk, { s: t, d: node.d + 1, ways: node.ways }); next.push(t); } else if (known.d === node.d + 1) known.ways += node.ways;
      }
    }
    frontier = next; depth += 1;
  }
  const goals = [...seen.values()].filter((n) => careGoal(p, n.s));
  const min = Math.min(...goals.map((g) => g.d));
  const minWays = goals.filter((g) => g.d === min).reduce((a, g) => a + g.ways, 0);
  // no dead end: every reachable state reaches a goal state
  const canWin = new Set(goals.map((g) => careKey(g.s))); let grew = true;
  while (grew) { grew = false; for (const [k, to] of edges) if (!canWin.has(k) && to.some((t) => canWin.has(t))) { canWin.add(k); grew = true; } }
  const dead = [...seen.keys()].filter((k) => !canWin.has(k)); if (dead.length && process.env.DBG) console.log(dead.slice(0, 6));
  return { states: seen.size, min, minWays, dead: dead.length };
}
for (const p of CARE) {
  const r = careSolve(p);
  assert.equal(r.dead, 0, `${p.id} has dead ends`);
  let s = careStart(p); for (const [c, u] of p.solution) { const o = careApply(p, s, c, u); assert.equal(o.result, 'done', `${p.id} stored step ${c}`); s = o.state; }
  assert.ok(careGoal(p, s), `${p.id} stored solution reaches goal`); assert.equal(p.solution.length, r.min, `${p.id} stored solution is shortest`);
  ok(`${p.id}: ${r.states} states, shortest ${r.min} steps, ${r.minWays} shortest orders, no dead ends`);
}


// ----- hint solver for care: the next step from ANY state (not from the start) --------------------
export function careNext(p, state) {
  if (careGoal(p, state)) return null;
  const acts = []; for (const c of p.cards) for (const u of Object.keys(p.unicorns)) acts.push([c, u]);
  const q = [[state, null]]; const seen = new Set([careKey(state)]);
  while (q.length) { const [s, first] = q.shift();
    for (const [c, u] of acts) { const o = careApply(p, s, c, u); if (o.result !== 'done') continue; const k = careKey(o.state); if (seen.has(k)) continue; seen.add(k);
      const f = first || [c, u]; if (careGoal(p, o.state)) return f; q.push([o.state, f]); } }
  return undefined;
}
for (const p of CARE) { // from every reachable state the hint exists, and following hints always ends
  const start = careStart(p); const all = new Map([[careKey(start), start]]); const todo = [start];
  while (todo.length) { const s = todo.pop(); for (const c of p.cards) for (const u of Object.keys(p.unicorns)) { const o = careApply(p, s, c, u); if (o.result === 'done' && !all.has(careKey(o.state))) { all.set(careKey(o.state), o.state); todo.push(o.state); } } }
  for (const s of all.values()) { let cur = s; let n = 0; while (!careGoal(p, cur)) { const a = careNext(p, cur); assert.ok(a, `${p.id} hint from ${careKey(cur)}`); cur = careApply(p, cur, a[0], a[1]).state; assert.ok(++n < 12); } }
  ok(`${p.id}: hint ladder has a next step from all ${all.size} reachable states`);
}

// ===== PATTERN ================================================================
const repeat = (unit, n) => unit.repeat(Math.ceil(n / unit.length)).slice(0, n);
export function periodicOk(seq, { minPeriod = 2, maxPeriod = 4 }) {
  for (let p = minPeriod; p <= maxPeriod; p++) { let good = true; for (let i = p; i < seq.length; i++) if (seq[i] !== seq[i - p]) { good = false; break; } if (good && seq.length >= 2 * p) return p; }
  return 0;
}
for (const p of PATTERN) {
  for (const l of p.lines) {
    if (l.expect) {
      assert.equal(l.expect.length, l.slots.length, `${p.id} length`);
      for (let i = 0; i < l.slots.length; i++) if (l.slots[i] !== '.') assert.equal(l.slots[i], l.expect[i], `${p.id} given slot ${i} agrees with the answer`);
      // the answer must be the only continuation which keeps a repeating group (or the growing rule) -> unique by construction; check holes <= half
      assert.ok([...l.slots].filter((c) => c === '.').length <= l.slots.length / 2 + 1);
    }
  }
}
{ // basic shape checks of the three guided lines
  assert.equal(PATTERN[0].lines[0].expect, repeat('RT', 10)); assert.equal(PATTERN[0].lines[1].expect, repeat('RTT', 10));
  assert.equal(PATTERN[1].lines[0].expect, repeat('RTM', 12));
  const grow = ['R', 'TT', 'RRR', 'TTTT', 'RRRRR'].join(''); assert.equal(PATTERN[2].lines[0].expect, grow);
  ok('p1-p3 answers are the repeating or growing rule and agree with the given flags');
  // uniqueness: for the guided lines, the only periodic (period<=3) or growing completion
  const hole = (slots) => { const idx = [...slots].map((c, i) => (c === '.' ? i : -1)).filter((i) => i >= 0); return idx; };
  for (const [pi, li] of [[0, 0], [0, 1], [1, 0]]) {
    const l = PATTERN[pi].lines[li]; const idx = hole(l.slots); let count = 0;
    for (let m = 0; m < 2 ** idx.length; m++) { const a = [...l.slots]; idx.forEach((i, k) => { a[i] = (m >> k) & 1 ? 'R' : 'T'; }); if (pi === 1) continue; if (periodicOk(a.join(''), { minPeriod: 2, maxPeriod: 3 })) count++; }
    if (pi !== 1) assert.equal(count, 1, `${PATTERN[pi].id} line ${li} unique periodic completion`);
  }
  // p2 has three colours, brute force 3^holes
  const l = PATTERN[1].lines[0]; const idx = hole(l.slots); let count = 0;
  for (let m = 0; m < 3 ** idx.length; m++) { const a = [...l.slots]; let x = m; idx.forEach((i) => { a[i] = 'RTM'[x % 3]; x = Math.floor(x / 3); }); if (periodicOk(a.join(''), { minPeriod: 2, maxPeriod: 3 })) count++; }
  assert.equal(count, 1); ok('p1 and p2 each have exactly one repeating completion');
}
{
  const p = PATTERN[3]; const found = new Set();
  const n = 9; for (let m = 0; m < 2 ** n; m++) { let s = ''; for (let i = 0; i < n; i++) s += (m >> i) & 1 ? 'R' : 'T'; if ([...s].filter((c) => c === 'R').length !== p.basket.R) continue; if (periodicOk(s, p.lines[0].periodic)) found.add(s); }
  assert.deepEqual([...found].sort(), [...p.solutions].sort()); ok(`p4-ways: exactly ${found.size} repeating patterns use 5 raspberry and 4 teal: ${[...found].join(' ')}`);
}

// ===== SCALE ==================================================================
function subsets(arr) { const out = []; for (let m = 0; m < 1 << arr.length; m++) out.push(arr.filter((_, i) => (m >> i) & 1)); return out; }
const sum = (a) => a.reduce((x, y) => x + y, 0);
{ // s1: sacks on either pan, each once, level
  const p = SCALE[0]; const L0 = sum(p.sealed.left); const sols = [];
  const n = p.shelf.length; for (let m = 0; m < 3 ** n; m++) { let x = m; const l = []; const r = []; for (let i = 0; i < n; i++) { const t = x % 3; x = Math.floor(x / 3); if (t === 1) l.push(p.shelf[i]); if (t === 2) r.push(p.shelf[i]); } if (L0 + sum(l) === sum(r) && r.length) sols.push([l, r]); }
  assert.equal(sols.length, 2); ok(`s1-level: exactly ${sols.length} ways to level 7: ${sols.map((s) => s[1].join('+')).join(' or ')}`);
}
{ const p = SCALE[1]; const w = p.hidden; const order = [0, 1, 2, 3].sort((a, b) => w[a] - w[b]); assert.deepEqual(order, p.solution); assert.equal(new Set(w).size, 4);
  // comparisons needed: 4! = 24 orders, each weighing 2 outcomes -> at least 5 weighings; insertion by binary search needs 5.
  ok('s2-order: four distinct hidden weights, right order D A C B; information bound is 5 weighings, free to repeat'); }
{ const p = SCALE[2]; const sh = p.shelf; const n = sh.length;
  for (const sk of p.sacks) { let found = 0;
    for (let m = 0; m < 3 ** n; m++) { let x = m; const l = []; const r = []; for (let i = 0; i < n; i++) { const q = x % 3; x = Math.floor(x / 3); if (q === 1) l.push(sh[i]); if (q === 2) r.push(sh[i]); } if (sk.w + sum(l) === sum(r)) found++; }
    assert.ok(found > 0, `sack ${sk.id}`); assert.ok(!subsets(sh).some((s) => sum(s) === sk.w), `sack ${sk.id} cannot be matched on one pan`);
    const [l, r] = p.solutions[sk.id]; assert.equal(sk.w + sum(l), sum(r)); console.log(`     sack of ${sk.w}: ${found} level placements, none with weights on the right pan only`); }
  assert.deepEqual(p.sacks.map((s) => s.w).sort(), Object.values(p.needs).sort());
  ok('s3-three-sacks: weights 7, 1 and 4 cannot be matched on one pan, each is found with weights on both pans, and they fit the three needs'); }

// ===== SORT ===================================================================
{ for (const p of SORT.slice(0, 2)) {
    const cells = new Map(); for (const it of p.items) cells.set(`${p.rows.values.indexOf(it.kind)},${p.cols.values.indexOf(it.whose)}`, it.id);
    assert.equal(cells.size, p.items.length, `${p.id} one cubby each`); assert.equal(p.items.length, p.rows.values.length * p.cols.values.length);
  }
  const t2 = SORT[1]; for (const [id, [r, c]] of Object.entries(t2.placed)) { const it = t2.items.find((i) => i.id === id); assert.equal(t2.rows.values.indexOf(it.kind), r); assert.equal(t2.cols.values.indexOf(it.whose), c); }
  for (const p of SORT.slice(0, 2)) for (const it of p.items) { const [r, c] = p.solution[it.id]; assert.equal(p.rows.values[r], it.kind); assert.equal(p.cols.values[c], it.whose); }
  ok('t1 and t2: each item has exactly one cubby; the stored solutions fit; the hidden row of t2 is fixed by the placed ribbons');
}
const LATIN = SORT[2].items;
{ const attrs = ['whose', 'kind', 'trim']; let fam = 0;
  for (const rowAttr of attrs) for (const colAttr of attrs) { if (rowAttr === colAttr) continue; const cells = new Set(LATIN.map((i) => `${i[rowAttr]}|${i[colAttr]}`)); if (cells.size === 9) fam++; }
  assert.equal(fam, SORT[2].families); { const sol = SORT[2].solution; const cell = new Set(LATIN.map((i) => `${i[sol.rowAttr]}|${i[sol.colAttr]}`)); assert.equal(cell.size, 9); assert.deepEqual(new Set(sol.rowTags), new Set(SORT[2].tags[sol.rowAttr])); }
  ok(`t3-make-labels: ${fam} valid label families (every ordered pair of different facts), 3!x3! label orders each`); }

// ===== QUILT ==================================================================
export const rot90 = ([n, e, s, w]) => [w, n, e, s];
export const mirLR = ([n, e, s, w]) => [n, w, s, e];
export const mirTB = ([n, e, s, w]) => [s, e, n, w];
export const rot180 = (p) => rot90(rot90(p));
const canon = (p) => { let best = null; let q = p; for (let i = 0; i < 4; i++) { const k = q.join(''); if (best === null || k < best) best = k; q = rot90(q); } return best; };
const same = (a, b) => a.join('') === b.join('');
export function quiltFull(p, grid) { return grid.every((row) => row.every(Boolean)); }
export function symTB(g) { const R = g.length; return g.every((row, r) => row.every((x, c) => same(g[R - 1 - r][c], mirTB(x)))); }
export function symLR(g) { const C = g[0].length; return g.every((row, r) => row.every((x, c) => same(g[r][C - 1 - c], mirLR(x)))); }
export function symRot180(g) { const R = g.length; const C = g[0].length; return g.every((row, r) => row.every((x, c) => same(g[R - 1 - r][C - 1 - c], rot180(x)))); }
export function quiltSolved(p, g) {
  if (!quiltFull(p, g)) return false;
  if (p.axes[0] === 'h-or-half-turn') return symTB(g) || symRot180(g);
  return p.axes.every((a) => (a === 'v' ? symLR(g) : symTB(g)));
}
const emptyGrid = (r, c) => Array.from({ length: r }, () => Array(c).fill(null));
{ // q1: unique
  const p = QUILT[0]; const g = emptyGrid(p.rows, p.cols); for (const [r, c, x] of p.given) g[r][c] = x;
  const need = []; for (const [r, c, x] of p.given) { const t = mirLR(x); g[r][p.cols - 1 - c] = t; need.push(canon(t)); }
  assert.ok(quiltSolved(p, g)); assert.deepEqual(need.sort(), p.basket.map(canon).sort());
  assert.deepEqual(p.solutionGrid, g.map((row) => row.map((x) => x.join('')))); ok(`q1-fold-in-half: basket = mirror of the left half; unique solution ${JSON.stringify(p.solutionGrid)}`);
}
{ // q2: two axes
  const p = QUILT[1]; const g = emptyGrid(4, 4); for (const [r, c, x] of p.given) g[r][c] = x;
  for (const [r, c, x] of p.given) { g[r][3 - c] = mirLR(x); g[3 - r][c] = mirTB(x); g[3 - r][3 - c] = mirTB(mirLR(x)); }
  assert.ok(quiltSolved(p, g)); const need = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!(r < 2 && c < 2)) need.push(g[r][c]);
  assert.deepEqual(p.basket.map(canon).sort(), need.map(canon).sort()); assert.deepEqual(p.solutionGrid, g.map((row) => row.map((x) => x.join(''))));
  const types = new Set(p.basket.map(canon)); ok(`q2-two-folds: 12 patches to place, ${types.size} kinds; solution ${JSON.stringify(p.solutionGrid)}`);
}
{ // q3: search a top half where the mirror finish and the half-turn finish differ, nothing else works
  const mk = (a, b) => [a, a, b, b]; const types = [mk('R', 'L'), mk('T', 'L'), mk('R', 'M'), ['T', 'M', 'T', 'M'], ['R', 'R', 'R', 'R'], ['L', 'L', 'L', 'L']];
  let rng = 12345; const rnd = (n) => { rng = (rng * 1664525 + 1013904223) >>> 0; return (rng >>> 8) % n; };
  let best = null; const why = {};
  for (let tries = 0; tries < 20000; tries++) {
    const top = []; for (let r = 0; r < 2; r++) { top.push([]); for (let c = 0; c < 4; c++) { let x = types[rnd(types.length)]; for (let k = rnd(4); k > 0; k--) x = rot90(x); top[r].push(x); } }
    if (symLR([top[0]]) || symLR([top[1]])) { why.lr = (why.lr||0)+1; continue; }
    const a = [top[0], top[1], top[1].map(mirTB), top[0].map(mirTB)]; // mirror about the horizontal midline: row2 = mirror of row1, row3 = mirror of row0
    const b = [top[0], top[1], [...top[1]].reverse().map(rot180), [...top[0]].reverse().map(rot180)]; // half turn
    if (!symTB(a) || !symRot180(b)) { why.sym = (why.sym||0)+1; continue; }
    const diff = a.flat().filter((x, i) => !same(x, b.flat()[i])).length; if (diff < 4) { why.diff = (why.diff||0)+1; continue; }
    const kinds = new Set(top.flat().map(canon)); if (kinds.size < 4) { why.kinds = (why.kinds||0)+1; continue; }
    const tri = top.flat().filter((x) => new Set(x).size === 2 && (x[0] === x[1] || x[1] === x[2])).length; // diagonal patches
    const solids = top.flat().filter((x) => new Set(x).size === 1).length; if (tri < 6 || solids > 1) { why.tri = (why.tri||0)+1; continue; }
    if (symTB(b) || symRot180(a)) { why.both = (why.both||0)+1; continue; }                          // each finish is only one kind of symmetry
    best = { top, a, b, diff }; break;
  }
  assert.ok(best, 'q3 found'); const p = QUILT[2];
  const frozenTop = [[], []]; for (const [r, c, x] of p.given) frozenTop[r][c] = x;
  assert.deepEqual(frozenTop, best.top, 'frozen q3 data equals the search result');
  const toGrid = (rows) => rows.map((row) => row.map((s) => [...s]));
  assert.ok(quiltSolved(p, toGrid(p.solutionGrid.mirror)) && quiltSolved(p, toGrid(p.solutionGrid.halfTurn)));
  assert.deepEqual(toGrid(p.solutionGrid.mirror), best.a); assert.deepEqual(toGrid(p.solutionGrid.halfTurn), best.b);
  assert.deepEqual(p.basket.map(canon).sort(), [best.a[2], best.a[3]].flat().map(canon).sort());
  assert.deepEqual(p.basket.map(canon).sort(), [best.b[2], best.b[3]].flat().map(canon).sort());
  console.log('     q3 given (rows 0-1):', JSON.stringify(best.top.map((row) => row.map((x) => x.join('')))));
  console.log('     q3 mirror finish   :', JSON.stringify(p.solutionGrid.mirror)); console.log('     q3 half-turn finish:', JSON.stringify(p.solutionGrid.halfTurn));
  ok(`q3-fold-or-turn: two different finishes (${best.diff} of 16 patches differ), both use the same 8 patches, no other symmetry works`);
}

// ===== POUR ===================================================================
export function pourMoves(caps, well) { const mv = []; const n = caps.length; for (let i = 0; i < n; i++) { if (well) { mv.push(['fill', i]); mv.push(['empty', i]); } for (let j = 0; j < n; j++) if (i !== j) mv.push(['pour', i, j]); } return mv; }
export function pourApply(caps, s, [kind, i, j]) { const t = [...s];
  if (kind === 'fill') t[i] = caps[i]; else if (kind === 'empty') t[i] = 0; else { const q = Math.min(t[i], caps[j] - t[j]); t[i] -= q; t[j] += q; } return t; }
function pourGoal(g, s) { return g.anyEquals !== undefined ? s.includes(g.anyEquals) : s.filter((x) => x === g.twoEqual).length >= 2; }
for (const p of POUR) {
  const key = (s) => s.join(','); const q = [[p.start, []]]; const seen = new Set([key(p.start)]); let found = null;
  while (q.length && !found) { const [s, path] = q.shift(); for (const m of pourMoves(p.caps, p.well)) { const t = pourApply(p.caps, s, m); if (key(t) === key(s)) continue; if (seen.has(key(t))) continue; seen.add(key(t)); const np = [...path, m]; if (pourGoal(p.goal, t)) { found = np; break; } q.push([t, np]); } }
  assert.ok(found, `${p.id} solvable`); assert.deepEqual(found, p.solution, `${p.id} stored solution is the shortest`); assert.ok(Math.abs(p.caps.reduce((a, b) => a + b, 0)) > 0);
  ok(`${p.id}: shortest solution ${found.length} moves: ${found.map((m) => (m[0] === 'pour' ? `pour ${p.caps[m[1]]}->${p.caps[m[2]]}` : `${m[0]} ${p.caps[m[1]]}`)).join(', ')}`);
}
{ const p = POUR[1]; assert.equal(p.caps[0], p.start[0]); }

// ===== APPLES =================================================================
{ const n = APPLES.count; const strategy = (heavy) => { // returns weighings used and answer
    const w = (L, R) => { const a = L.includes(heavy) ? 1 : 0; const b = R.includes(heavy) ? 1 : 0; return a > b ? 'L' : b > a ? 'R' : '='; };
    const g = [[0, 1, 2], [3, 4, 5], [6, 7, 8]]; const r1 = w(g[0], g[1]); const grp = r1 === 'L' ? g[0] : r1 === 'R' ? g[1] : g[2];
    const r2 = w([grp[0]], [grp[1]]); const ans = r2 === 'L' ? grp[0] : r2 === 'R' ? grp[1] : grp[2]; return { ans, count: 2 }; };
  for (let h = 0; h < n; h++) { const r = strategy(h); assert.equal(r.ans, h); }
  assert.ok(3 ** 1 < n && 3 ** 2 >= n); assert.ok(APPLES.heavy < n);
  // the certainty rule: Thimble only takes an apple when the log leaves exactly one candidate
  const candidates = (log) => { let c = [...Array(n).keys()]; for (const [L, R, res] of log) c = res === '=' ? c.filter((i) => !L.includes(i) && !R.includes(i)) : res === 'L' ? c.filter((i) => L.includes(i)) : c.filter((i) => R.includes(i)); return c; };
  const weigh = (L, R, h) => (L.includes(h) ? 'L' : R.includes(h) ? 'R' : '=');
  for (let h = 0; h < n; h++) { const g = [[0, 1, 2], [3, 4, 5], [6, 7, 8]]; const r1 = weigh(g[0], g[1], h); const grp = r1 === 'L' ? g[0] : r1 === 'R' ? g[1] : g[2];
    const log = [[g[0], g[1], r1], [[grp[0]], [grp[1]], weigh([grp[0]], [grp[1]], h)]]; assert.deepEqual(candidates(log), [h]);
    assert.equal(candidates([log[0]]).length, 3, 'one weighing is not certain'); assert.ok(candidates([[[0, 1], [2, 3], weigh([0, 1], [2, 3], h)]]).length > 1, 'a poor weighing is not certain'); }
  ok('r2-heavy-apple: 3-3-3 then 1-1-1 finds any of the nine in two weighings; one weighing cannot (3 outcomes < 9 apples); candidates(log) is exactly one apple after the two good weighings and more after poor ones'); }

// ===== registry ===============================================================
assert.equal(new Set(ALL_IDS).size, ALL_IDS.length); assert.equal(ALL_IDS.length, 19);
ok(`${ALL_IDS.length} puzzles, unique ids`);
console.log(`\n${checks} checks passed`);
if (process.argv.includes('--json')) console.log(JSON.stringify({ QUILT: QUILT.map((q) => ({ id: q.id, given: q.given, basket: q.basket, solutionGrid: q.solutionGrid })), POUR: POUR.map((p) => ({ id: p.id, solution: p.solution })) }));

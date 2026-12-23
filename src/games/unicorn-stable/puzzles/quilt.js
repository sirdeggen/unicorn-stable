// The storm quilt: symmetry by folding and turning (DESIGN.md 4.1). Pure, no DOM.
// A patch is a string 'RRLL' = [n, e, s, w], the colours of its four triangles clockwise from the top.
export const str = (x) => (typeof x === 'string' ? x : x.join(''));
export const rot90 = (x) => { const s = str(x); return s[3] + s[0] + s[1] + s[2]; };
export const mirLR = (x) => { const [n, e, s, w] = str(x); return n + w + s + e; };
export const mirTB = (x) => { const [n, e, s, w] = str(x); return s + e + n + w; };
export const rot180 = (s) => rot90(rot90(s));
export const rotN = (s, k) => { let x = str(s); for (let i = 0; i < (((k % 4) + 4) % 4); i++) x = rot90(x); return x; };
export const canon = (s) => { let best = null; let q = str(s); for (let i = 0; i < 4; i++) { if (best === null || q < best) best = q; q = rot90(q); } return best; };
const full = (g) => g.every((row) => row.every(Boolean));
export const symLR = (g) => { const C = g[0].length; return g.every((row, r) => row.every((x, c) => g[r][C - 1 - c] === mirLR(x))); };
export const symTB = (g) => { const R = g.length; return g.every((row, r) => row.every((x, c) => g[R - 1 - r][c] === mirTB(x))); };
export const symRot180 = (g) => { const R = g.length; const C = g[0].length; return g.every((row, r) => row.every((x, c) => g[R - 1 - r][C - 1 - c] === rot180(x))); };

const isTurnPuzzle = (p) => p.axes[0] === 'h-or-half-turn';
/** state: { cells: [[null | { b: basketIdx, k: turns } | { given: 'RRLL' }]], which } */
export const patchOf = (p, cell) => (!cell ? null : cell.given || rotN(p.basket[cell.b], cell.k));
export const gridOf = (p, st) => st.cells.map((row) => row.map((c) => patchOf(p, c)));
export const isGiven = (p, r, c) => p.given.some(([rr, cc]) => rr === r && cc === c);

export function quiltSolved(p, g) {
  if (!full(g)) return false;
  if (isTurnPuzzle(p)) return symTB(g) || symRot180(g);
  return p.axes.every((a) => (a === 'v' ? symLR(g) : symTB(g)));
}
/** Which finish is the quilt: 'mirror' | 'halfTurn' | null (q3). */
export const finishOf = (p, g) => (!isTurnPuzzle(p) || !full(g) ? null : symTB(g) ? 'mirror' : symRot180(g) ? 'halfTurn' : null);

/** The fold test: cells whose twin does not match. axis 'v' pairs (r,c) with (r,C-1-c); 'h' with (R-1-r,c); 'turn' with (R-1-r,C-1-c). */
export function foldMismatch(p, st, axis) {
  const g = gridOf(p, st); const R = g.length; const C = g[0].length; const bad = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const [tr, tc, f] = axis === 'v' ? [r, C - 1 - c, mirLR] : axis === 'h' ? [R - 1 - r, c, mirTB] : [R - 1 - r, C - 1 - c, rot180];
    const a = g[r][c]; const b = g[tr][tc];
    if (!a || !b || b !== f(a)) bad.push([r, c]);
  }
  return bad;
}

export const quilt = {
  start(p) {
    const cells = Array.from({ length: p.rows }, () => Array(p.cols).fill(null));
    for (const [r, c, x] of p.given) cells[r][c] = { given: x.join ? x.join('') : x };
    return { cells, which: null };
  },
  /** { b: basketIdx, to: [r, c] } places (or moves) a patch; { turn: [r, c] } turns it; { lift: [r, c] } or { b, to: 'basket' } returns it. */
  apply(p, st, a) {
    const cells = st.cells.map((row) => row.slice());
    const find = (b) => { for (let r = 0; r < cells.length; r++) for (let c = 0; c < cells[r].length; c++) if (cells[r][c] && cells[r][c].b === b) return [r, c]; return null; };
    if (a.turn) {
      const [r, c] = a.turn; const cell = cells[r]?.[c];
      if (!cell || cell.given || !p.rotate) return { state: st, result: 'notyet:turn' };
      cells[r][c] = { b: cell.b, k: (cell.k + 1) % 4 };
      return { state: { cells, which: null }, result: 'done' };
    }
    if (a.lift) {
      const [r, c] = a.lift; const cell = cells[r]?.[c];
      if (!cell || cell.given) return { state: st, result: 'notyet:given' };
      cells[r][c] = null;
      return { state: { cells, which: null }, result: 'done' };
    }
    if (!(a.b >= 0 && a.b < p.basket.length)) return { state: st, result: 'notyet:patch' };
    const from = find(a.b);
    let k = 0;
    if (from) { k = cells[from[0]][from[1]].k; cells[from[0]][from[1]] = null; }
    if (a.to !== 'basket') {
      const [r, c] = a.to;
      if (cells[r]?.[c] === undefined) return { state: st, result: 'notyet:cell' };
      if (cells[r][c]) return { state: st, result: 'notyet:taken' };
      cells[r][c] = { b: a.b, k };
    }
    return { state: { cells, which: null }, result: 'done' };
  },
  inBasket: (p, st) => p.basket.map((_, b) => b).filter((b) => !st.cells.some((row) => row.some((c) => c && c.b === b))),
  isSolved: (p, st) => quiltSolved(p, gridOf(p, st)),
  which: (p, st) => finishOf(p, gridOf(p, st)),
  /** q3 only: put her patches back so she can try the other finish. */
  tryOther: (p, st) => ({ cells: st.cells.map((row) => row.map((c) => (c && c.given ? c : null))), which: null }),
  next(p, st) {
    const g = gridOf(p, st);
    const sols = isTurnPuzzle(p) ? [p.solutionGrid.mirror, p.solutionGrid.halfTurn] : [p.solutionGrid];
    if (quilt.isSolved(p, st)) return null;
    // the finish most consistent with what she has placed (tie: mirror)
    let best = sols[0]; let bestScore = -1;
    for (const s of sols) { let sc = 0; for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) if (g[r][c] === s[r][c]) sc++; if (sc > bestScore) { bestScore = sc; best = s; } }
    for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
      if (g[r][c] && g[r][c] !== best[r][c]) {
        const cell = st.cells[r][c];
        if (canon(g[r][c]) === canon(best[r][c]) && cell && !cell.given) return { kind: 'turn', at: [r, c] };
        return { kind: 'lift', at: [r, c] };
      }
    }
    const inB = quilt.inBasket(p, st);
    for (let r = 0; r < p.rows; r++) for (let c = 0; c < p.cols; c++) {
      if (g[r][c]) continue;
      const want = best[r][c];
      const b = inB.find((x) => canon(p.basket[x]) === canon(want));
      if (b === undefined) continue;
      let k = 0; while (rotN(p.basket[b], k) !== want && k < 4) k++;
      return { kind: 'place', b, to: [r, c], turns: p.rotate ? k : 0 };
    }
    return null;
  },
  snapshot: (st) => st,
  restore(p, s) {
    if (!s || !Array.isArray(s.cells) || s.cells.length !== p.rows) return null;
    const seen = new Set(); const cells = [];
    for (let r = 0; r < p.rows; r++) {
      const row = s.cells[r];
      if (!Array.isArray(row) || row.length !== p.cols) return null;
      cells.push(row.map((cell, c) => {
        if (isGiven(p, r, c)) { const g = p.given.find(([rr, cc]) => rr === r && cc === c)[2]; return { given: g.join ? g.join('') : g }; }
        if (cell && Number.isInteger(cell.b) && cell.b >= 0 && cell.b < p.basket.length && !seen.has(cell.b)) { seen.add(cell.b); return { b: cell.b, k: p.rotate && Number.isInteger(cell.k) ? ((cell.k % 4) + 4) % 4 : 0 }; }
        return null;
      }));
    }
    return { cells, which: null };
  },
};

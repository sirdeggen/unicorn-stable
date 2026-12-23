// Pails: capacity and conservation (DESIGN.md 4.1). Pure, no DOM.
export function pourMoves(caps, well) {
  const mv = [];
  for (let i = 0; i < caps.length; i++) {
    if (well) { mv.push(['fill', i]); mv.push(['empty', i]); }
    for (let j = 0; j < caps.length; j++) if (i !== j) mv.push(['pour', i, j]);
  }
  return mv;
}
export function pourApply(caps, s, [kind, i, j]) {
  const t = [...s];
  if (kind === 'fill') t[i] = caps[i];
  else if (kind === 'empty') t[i] = 0;
  else { const q = Math.min(t[i], caps[j] - t[j]); t[i] -= q; t[j] += q; }
  return t;
}
const goalMet = (g, s) => (g.anyEquals !== undefined ? s.includes(g.anyEquals) : s.filter((x) => x === g.twoEqual).length >= 2);
const key = (s) => s.join(',');

/** Shortest list of moves from `from` to the goal (breadth first), [] at the goal, null if none. */
export function pourSolve(p, from) {
  if (goalMet(p.goal, from)) return [];
  const q = [[from, []]]; const seen = new Set([key(from)]);
  while (q.length) {
    const [s, path] = q.shift();
    for (const m of pourMoves(p.caps, p.well)) {
      const t = pourApply(p.caps, s, m);
      if (key(t) === key(s) || seen.has(key(t))) continue;
      seen.add(key(t));
      const np = [...path, m];
      if (goalMet(p.goal, t)) return np;
      q.push([t, np]);
    }
  }
  return null;
}

export const pour = {
  start: (p) => ({ amounts: [...p.start], moves: [] }),
  /** { move: ['pour', i, j] | ['fill', i] | ['empty', i] }; returns the amount moved in `moved`. */
  apply(p, st, { move }) {
    const [kind, i] = move;
    if ((kind === 'fill' || kind === 'empty') && !p.well) return { state: st, result: 'notyet:nowell' };
    if (!['fill', 'empty', 'pour'].includes(kind) || !(i >= 0 && i < p.caps.length)) return { state: st, result: 'notyet:move' };
    if (kind === 'pour' && !(move[2] >= 0 && move[2] < p.caps.length && move[2] !== i)) return { state: st, result: 'notyet:move' };
    const amounts = pourApply(p.caps, st.amounts, move);
    if (key(amounts) === key(st.amounts)) return { state: st, result: 'noeffect' };
    const moved = kind === 'pour' ? Math.min(st.amounts[i], p.caps[move[2]] - st.amounts[move[2]]) : Math.abs(amounts[i] - st.amounts[i]);
    return { state: { amounts, moves: [...st.moves, move].slice(-60) }, result: 'done', moved };
  },
  isSolved: (p, st) => goalMet(p.goal, st.amounts),
  next(p, st) { const m = pourSolve(p, st.amounts); return m && m.length ? { kind: 'move', move: m[0] } : null; },
  snapshot: (st) => st,
  restore(p, s) {
    if (!s || !Array.isArray(s.amounts) || s.amounts.length !== p.caps.length) return null;
    if (!s.amounts.every((a, i) => Number.isInteger(a) && a >= 0 && a <= p.caps[i])) return null;
    if (!p.well && s.amounts.reduce((a, b) => a + b, 0) !== p.start.reduce((a, b) => a + b, 0)) return null;
    return { amounts: s.amounts, moves: [] };
  },
};

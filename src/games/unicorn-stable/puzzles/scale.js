// The three balance puzzles (DESIGN.md 4.1). Pure, no DOM.
const sum = (a) => a.reduce((x, y) => x + y, 0);
/** Beam angle in degrees for a weight difference (left minus right): proportional, 14 at most. */
export const tilt = (diff, perUnit = 3.5) => Math.max(-14, Math.min(14, diff * perUnit));

// ---- s1: level. state { left: [shelf idx], right: [shelf idx] }; the sealed 7 sits on the left pan
export const MAX_ON_PAN = 4;
export const weights = (p, st) => ({ left: sum(p.sealed.left) + sum(st.left.map((i) => p.shelf[i])), right: sum(st.right.map((i) => p.shelf[i])) });
export const level = {
  start: () => ({ left: [], right: [] }),
  /** { sack, to: 'left'|'right'|'shelf' } */
  apply(p, st, { sack, to }) {
    if (!(sack >= 0 && sack < p.shelf.length)) return { state: st, result: 'notyet:sack' };
    const left = st.left.filter((i) => i !== sack); const right = st.right.filter((i) => i !== sack);
    if (to === 'left') left.push(sack); else if (to === 'right') right.push(sack);
    if (left.length > MAX_ON_PAN || right.length > MAX_ON_PAN) return { state: st, result: 'notyet:full' };
    return { state: { left, right }, result: 'done' };
  },
  isSolved(p, st) { const w = weights(p, st); return st.right.length > 0 && w.left === w.right; },
  next(p, st) {
    if (level.isSolved(p, st)) return null;
    let best = null; let score = -Infinity;
    for (const [extraL, right] of p.solutions) {
      const want = { left: extraL.map((v) => p.shelf.indexOf(v)), right: right.map((v) => p.shelf.indexOf(v)) };
      const sh = st.left.filter((i) => want.left.includes(i)).length + st.right.filter((i) => want.right.includes(i)).length;
      const extra = st.left.filter((i) => !want.left.includes(i)).length + st.right.filter((i) => !want.right.includes(i)).length;
      if (sh - extra > score) { score = sh - extra; best = want; }
    }
    const wrong = [...st.left.filter((i) => !best.left.includes(i)).map((i) => ({ i, to: 'shelf' })), ...st.right.filter((i) => !best.right.includes(i)).map((i) => ({ i, to: 'shelf' }))];
    if (wrong.length) return { kind: 'sack', sack: wrong[0].i, to: 'shelf' };
    for (const i of best.right) if (!st.right.includes(i)) return { kind: 'sack', sack: i, to: 'right' };
    for (const i of best.left) if (!st.left.includes(i)) return { kind: 'sack', sack: i, to: 'left' };
    return null;
  },
  snapshot: (st) => st,
  restore(p, s) {
    const ok = (a) => Array.isArray(a) && a.length <= MAX_ON_PAN && a.every((i) => Number.isInteger(i) && i >= 0 && i < p.shelf.length);
    if (!s || !ok(s.left) || !ok(s.right)) return null;
    const all = [...s.left, ...s.right];
    return new Set(all).size === all.length ? { left: s.left, right: s.right } : null;
  },
};

// ---- s2: order. state { left, right: sack idx|null, row: [idx|null x n], seen: [[a, b, '<'|'>']] } ('<' means a is lighter)
export const order = {
  start: (p) => ({ left: null, right: null, row: p.hidden.map(() => null), seen: [] }),
  /** { sack, to: 'left'|'right'|'shelf'|{row: i} } */
  apply(p, st, { sack, to }) {
    if (!(sack >= 0 && sack < p.hidden.length)) return { state: st, result: 'notyet:sack' };
    const s = { ...st, row: [...st.row], seen: st.seen };
    if (s.left === sack) s.left = null; if (s.right === sack) s.right = null;
    s.row = s.row.map((r) => (r === sack ? null : r));
    if (to === 'left') { if (s.left !== null) return { state: st, result: 'notyet:full' }; s.left = sack; }
    else if (to === 'right') { if (s.right !== null) return { state: st, result: 'notyet:full' }; s.right = sack; }
    else if (typeof to === 'object') { if (s.row[to.row] !== null) return { state: st, result: 'notyet:full' }; s.row[to.row] = sack; }
    if (s.left !== null && s.right !== null && (s.left !== st.left || s.right !== st.right)) {
      const a = s.left; const b = s.right;
      const known = s.seen.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
      if (!known) s.seen = [...s.seen, p.hidden[a] < p.hidden[b] ? [a, b, '<'] : [b, a, '<']];
    }
    return { state: s, result: 'done' };
  },
  /** Which way the beam leans now: -1 left side is lighter, 1 heavier, 0 none or level. */
  lean(p, st) { return st.left === null || st.right === null ? 0 : Math.sign(p.hidden[st.left] - p.hidden[st.right]); },
  isSolved: (p, st) => st.row.every((v, i) => v === p.solution[i]),
  /** The single move that gets sack a onto the left pan and sack b onto the right (or null when both are on the pans). */
  compareAction(st, a, b) {
    if (st.left !== null && st.left !== a && st.left !== b) return { sack: st.left, to: 'shelf' };
    if (st.right !== null && st.right !== a && st.right !== b) return { sack: st.right, to: 'shelf' };
    const onPan = (x) => st.left === x || st.right === x;
    if (!onPan(a)) return { sack: a, to: st.left === null ? 'left' : 'right' };
    if (!onPan(b)) return { sack: b, to: st.left === null ? 'left' : 'right' };
    return null;
  },
  /** Selection by weighing: put wrong sacks back, find the lightest of the rest by comparing, then lay it in the next free place. */
  next(p, st) {
    if (order.isSolved(p, st)) return null;
    const wrong = st.row.findIndex((v, j) => v !== null && v !== p.solution[j]);
    if (wrong >= 0) return { kind: 'sack', sack: st.row[wrong], to: 'shelf' };
    const slot = st.row.findIndex((v) => v === null);
    const inRow = new Set(st.row.filter((v) => v !== null));
    const remaining = p.hidden.map((_, i) => i).filter((i) => !inRow.has(i));
    const known = (a, b) => st.seen.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    const lighter = (a, b) => (st.seen.some(([x, y]) => x === a && y === b) ? a : b);
    let best = remaining[0];
    for (const r of remaining.slice(1)) { if (!known(best, r)) return { kind: 'compare', a: best, b: r }; best = lighter(best, r); }
    return { kind: 'sack', sack: best, to: { row: slot } };
  },
  snapshot: (st) => st,
  restore(p, s) {
    const n = p.hidden.length; const idx = (v) => v === null || (Number.isInteger(v) && v >= 0 && v < n);
    if (!s || !idx(s.left) || !idx(s.right) || !Array.isArray(s.row) || s.row.length !== n || !s.row.every(idx) || !Array.isArray(s.seen)) return null;
    const placed = [s.left, s.right, ...s.row].filter((v) => v !== null);
    if (new Set(placed).size !== placed.length) return null;
    const seen = s.seen.filter((e) => Array.isArray(e) && e.length === 3 && idx(e[0]) && idx(e[1]) && e[0] !== null && e[1] !== null && p.hidden[e[0]] < p.hidden[e[1]] && e[2] === '<').slice(0, 20);
    return { left: s.left, right: s.right, row: s.row, seen };
  },
};

// ---- s3: weigh. pans hold sack ids ('x') and weight ids ('w0'..)
const isW = (id) => id[0] === 'w';
export const weighStart = () => ({ left: [], right: [], tags: {}, given: {} });
export function weighTotals(p, st) {
  const val = (id) => (isW(id) ? p.shelf[+id.slice(1)] : p.sacks.find((s) => s.id === id).w);
  return { left: sum(st.left.map(val)), right: sum(st.right.map(val)) };
}
export const weigh = {
  start: weighStart,
  ids: (p) => [...p.sacks.map((s) => s.id), ...p.shelf.map((_, i) => `w${i}`)],
  /** { id, to: 'left'|'right'|'shelf' } puts a sack or weight on a pan or back; { give: sackId, to: unicorn } gives a tagged sack. */
  apply(p, st, a) {
    if (a.give) {
      if (st.given[a.give]) return { state: st, result: 'notyet:given' };
      const sack = p.sacks.find((s) => s.id === a.give);
      if (!sack) return { state: st, result: 'notyet:sack' };
      const tag = st.tags[a.give];
      if (tag === undefined) return { state: st, result: 'early' };
      const need = p.needs[a.to];
      if (need === undefined) return { state: st, result: 'notyet:who' };
      if (Object.values(st.given).includes(a.to)) return { state: st, result: 'notyet:taken' };
      if (tag !== need) return { state: st, result: tag > need ? 'toomuch' : 'toolittle' };
      return { state: { ...st, left: [], right: [], given: { ...st.given, [a.give]: a.to } }, result: 'done' };
    }
    if (!weigh.ids(p).includes(a.id)) return { state: st, result: 'notyet:id' };
    if (st.given[a.id]) return { state: st, result: 'notyet:given' };
    const left = st.left.filter((i) => i !== a.id); const right = st.right.filter((i) => i !== a.id);
    if (a.to === 'left') left.push(a.id); else if (a.to === 'right') right.push(a.id);
    if (left.length > MAX_ON_PAN || right.length > MAX_ON_PAN) return { state: st, result: 'notyet:full' };
    const s = { ...st, left, right, tags: { ...st.tags } };
    const sacksOn = [...left, ...right].filter((id) => !isW(id));
    const t = weighTotals(p, s);
    if (sacksOn.length === 1 && t.left === t.right) {
      const id = sacksOn[0]; const weights = (side) => side.filter(isW).map((w) => p.shelf[+w.slice(1)]);
      const onLeft = left.includes(id);
      s.tags[id] = onLeft ? sum(weights(right)) - sum(weights(left)) : sum(weights(left)) - sum(weights(right));
    }
    return { state: s, result: 'done' };
  },
  isSolved: (p, st) => p.sacks.every((s) => st.given[s.id]),
  next(p, st) {
    if (weigh.isSolved(p, st)) return null;
    for (const sack of p.sacks) {
      if (st.given[sack.id]) continue;
      if (st.tags[sack.id] !== undefined) {
        const who = Object.entries(p.needs).find(([, n]) => n === st.tags[sack.id])?.[0];
        return { kind: 'give', sack: sack.id, to: who };
      }
      const [wl, wr] = p.solutions[sack.id];
      const stray = [...st.left, ...st.right].filter((id) => id !== sack.id);
      // only this sack and its own weights on the scale
      const pickIds = (vals, taken) => { const out = []; const pool = p.shelf.map((v, i) => [v, `w${i}`]); for (const v of vals) { const k = pool.findIndex(([x, id]) => x === v && !taken.includes(id) && !out.includes(id)); out.push(pool[k][1]); } return out; };
      const wl2 = pickIds(wl, []); const wr2 = pickIds(wr, wl2);
      const L = [sack.id, ...wl2]; const R = wr2;
      for (const id of stray) if (!L.includes(id) && !R.includes(id)) return { kind: 'sack', id, to: 'shelf' };
      for (const id of st.left) if (R.includes(id)) return { kind: 'sack', id, to: 'right' };
      for (const id of st.right) if (L.includes(id)) return { kind: 'sack', id, to: 'left' };
      for (const id of R) if (!st.right.includes(id)) return { kind: 'sack', id, to: 'right' };
      for (const id of L) if (!st.left.includes(id)) return { kind: 'sack', id, to: 'left' };
    }
    return null;
  },
  snapshot: (st) => st,
  restore(p, s) {
    if (!s || !Array.isArray(s.left) || !Array.isArray(s.right)) return null;
    const ids = weigh.ids(p);
    const good = (a) => a.length <= MAX_ON_PAN && a.every((i) => ids.includes(i));
    if (!good(s.left) || !good(s.right)) return null;
    const all = [...s.left, ...s.right];
    if (new Set(all).size !== all.length) return null;
    const tags = {}; const given = {};
    for (const k of p.sacks.map((x) => x.id)) {
      if (s.tags && Number.isInteger(s.tags[k])) tags[k] = s.tags[k];
      if (s.given && typeof s.given[k] === 'string' && p.needs[s.given[k]] !== undefined) given[k] = s.given[k];
    }
    return { left: s.left, right: s.right, tags, given };
  },
};

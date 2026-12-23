// The heavy apple: nine apples, two weighings (DESIGN.md 4.1). Pure, no DOM.
// state: { heavy, left: [idx], right: [idx], log: [[L, R, '<'|'>'|'=']], spools, markers: { idx: 'maybe'|'not' }, tries }
// In the log '>' means the left pan sank (heavier), '<' the right pan, '=' level.
export const MAX_PAN = 4;
export function candidates(n, log) {
  let c = [...Array(n).keys()];
  for (const [L, R, res] of log) c = res === '=' ? c.filter((i) => !L.includes(i) && !R.includes(i)) : res === '>' ? c.filter((i) => L.includes(i)) : c.filter((i) => R.includes(i));
  return c;
}
export const verdict = (heavy, L, R) => (L.includes(heavy) ? '>' : R.includes(heavy) ? '<' : '=');

export const apples = {
  start(p, heavy = Math.floor(Math.random() * p.count)) { return { heavy, left: [], right: [], log: [], spools: p.weighingsPerTry, markers: {}, tries: 0 }; },
  /** { apple, to: 'left'|'right'|'basket' } | { weigh: true } | { mark: idx } | { give: idx } */
  apply(p, st, a) {
    if (a.weigh) {
      if (st.spools <= 0) return { state: st, result: 'notyet:spent' };
      if (!st.left.length || st.left.length !== st.right.length) return { state: st, result: 'notyet:uneven' };
      const res = verdict(st.heavy, st.left, st.right);
      return { state: { ...st, log: [...st.log, [[...st.left], [...st.right], res]], spools: st.spools - 1 }, result: 'done', tilt: res };
    }
    if (a.mark !== undefined) {
      const m = st.markers[a.mark];
      const markers = { ...st.markers };
      if (!m) markers[a.mark] = 'maybe'; else if (m === 'maybe') markers[a.mark] = 'not'; else delete markers[a.mark];
      return { state: { ...st, markers }, result: 'done' };
    }
    if (a.give !== undefined) {
      const c = candidates(p.count, st.log);
      if (c.length !== 1) return { state: st, result: 'unsure' };
      return c[0] === a.give ? { state: st, result: 'done', solved: true } : { state: st, result: 'sniff' };
    }
    if (!(a.apple >= 0 && a.apple < p.count)) return { state: st, result: 'notyet:apple' };
    const left = st.left.filter((i) => i !== a.apple); const right = st.right.filter((i) => i !== a.apple);
    if (a.to === 'left') left.push(a.apple); else if (a.to === 'right') right.push(a.apple);
    if (left.length > MAX_PAN || right.length > MAX_PAN) return { state: st, result: 'notyet:full' };
    return { state: { ...st, left, right }, result: 'done' };
  },
  /** After two weighings and still not sure: a new heavy apple, a clean log, new spools; the apples stay on the pans where she put them. */
  rest(p, st, heavy) { return { ...apples.start(p, heavy), left: st.left, right: st.right, tries: st.tries + 1 }; },
  needsRest: (p, st) => st.spools === 0 && candidates(p.count, st.log).length !== 1,
  sure: (p, st) => candidates(p.count, st.log).length === 1,
  isSolved: () => false, // solved only by giving the certain apple (the host records it)
  next(p, st) {
    const c = candidates(p.count, st.log);
    if (c.length === 1) return { kind: 'give', apple: c[0] };
    if (st.spools === 0) return null;
    let L; let R;
    if (st.log.length === 0) { [L, R] = [[0, 1, 2], [3, 4, 5]]; }
    else { const g = c; if (g.length >= 2) { L = [g[0]]; R = [g[1]]; } else { L = [0]; R = [1]; } }
    const wrong = [...st.left.filter((i) => !L.includes(i)).map((i) => ({ kind: 'apple', apple: i, to: 'basket' })), ...st.right.filter((i) => !R.includes(i)).map((i) => ({ kind: 'apple', apple: i, to: 'basket' }))];
    if (wrong.length) return wrong[0];
    for (const i of L) if (!st.left.includes(i)) return { kind: 'apple', apple: i, to: 'left' };
    for (const i of R) if (!st.right.includes(i)) return { kind: 'apple', apple: i, to: 'right' };
    return { kind: 'weigh' };
  },
  snapshot: (st) => st,
  restore(p, s) {
    const idx = (v) => Number.isInteger(v) && v >= 0 && v < p.count;
    if (!s || !idx(s.heavy) || !Array.isArray(s.left) || !Array.isArray(s.right) || !s.left.every(idx) || !s.right.every(idx)) return null;
    if (s.left.length > MAX_PAN || s.right.length > MAX_PAN || !Number.isInteger(s.spools) || s.spools < 0 || s.spools > p.weighingsPerTry) return null;
    if (!Array.isArray(s.log) || s.log.length > p.weighingsPerTry) return null;
    const log = [];
    for (const e of s.log) {
      if (!Array.isArray(e) || e.length !== 3 || !Array.isArray(e[0]) || !Array.isArray(e[1]) || !e[0].every(idx) || !e[1].every(idx) || !['<', '>', '='].includes(e[2])) return null;
      if (e[2] !== verdict(s.heavy, e[0], e[1])) return null;
      log.push([e[0], e[1], e[2]]);
    }
    if (log.length + s.spools !== p.weighingsPerTry) return null;
    const markers = {};
    if (s.markers && typeof s.markers === 'object') for (const [k, v] of Object.entries(s.markers)) if (idx(+k) && (v === 'maybe' || v === 'not')) markers[k] = v;
    return { heavy: s.heavy, left: s.left, right: s.right, log, spools: s.spools, markers, tries: Number.isInteger(s.tries) ? Math.min(s.tries, 99) : 0 };
  },
};

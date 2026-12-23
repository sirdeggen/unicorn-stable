// Bunting and braid: patterns of coloured flags and beads (DESIGN.md 4.1). Pure, no DOM.
// state: { rows: ['RT....', ...], found: ['RTRTRTRTR'] }
export function periodOf(seq, { minPeriod = 2, maxPeriod = 4 } = {}) {
  for (let p = minPeriod; p <= maxPeriod; p++) {
    let good = true;
    for (let i = p; i < seq.length; i++) if (seq[i] !== seq[i - p]) { good = false; break; }
    if (good && seq.length >= 2 * p) return p;
  }
  return 0;
}

/** Could the filled slots still belong to some repeating pattern? */
function consistent(seq, { minPeriod = 2, maxPeriod = 4 }) {
  for (let p = minPeriod; p <= maxPeriod; p++) {
    let ok = true;
    for (let i = p; i < seq.length && ok; i++) if (seq[i] !== '.' && seq[i - p] !== '.' && seq[i] !== seq[i - p]) ok = false;
    if (ok) return true;
  }
  return false;
}

/** Index of the first flag that breaks the pattern (the thread droops under it), or -1. */
export function conflictIndex(line, row) {
  if (line.expect) {
    for (let i = 0; i < row.length; i++) if (row[i] !== '.' && row[i] !== line.expect[i]) return i;
    return -1;
  }
  for (let n = 1; n <= row.length; n++) if (!consistent(row.slice(0, n), line.periodic)) return n - 1;
  return -1;
}

export const used = (st) => st.rows.join('').split('').reduce((m, c) => (c === '.' ? m : { ...m, [c]: (m[c] || 0) + 1 }), {});
export const left = (p, st) => Object.fromEntries(Object.entries(p.basket).map(([k, n]) => [k, n - (used(st)[k] || 0)]));
export const isGiven = (p, li, i) => !!p.lines[li].expect && p.lines[li].slots[i] !== '.';

const rowSolved = (p, li, row) => {
  const l = p.lines[li];
  if (l.expect) return row === l.expect;
  return !row.includes('.') && periodOf(row, l.periodic) > 0 && (!p.useAll || Object.entries(p.basket).every(([k, n]) => row.split(k).length - 1 === n));
};

export const pattern = {
  start: (p) => ({ rows: p.lines.map((l) => l.slots), found: [] }),
  /** actions: { line, i, letter } places; { line, i, lift: true } lifts. */
  apply(p, st, a) {
    const row = st.rows[a.line];
    if (row === undefined || a.i < 0 || a.i >= row.length) return { state: st, result: 'notyet:slot' };
    if (isGiven(p, a.line, a.i)) return { state: st, result: 'notyet:given' };
    let ch = '.';
    if (!a.lift) {
      if (!(a.letter in p.basket)) return { state: st, result: 'notyet:letter' };
      const was = row[a.i];
      if (was !== a.letter && (left(p, st)[a.letter] || 0) <= 0) return { state: st, result: 'notyet:empty' };
      ch = a.letter;
    }
    const rows = st.rows.map((r, k) => (k === a.line ? r.slice(0, a.i) + ch + r.slice(a.i + 1) : r));
    let found = st.found;
    if (p.useAll && rows.every((r, li) => rowSolved(p, li, r)) && !found.includes(rows[0])) found = [...found, rows[0]];
    return { state: { rows, found }, result: 'done' };
  },
  isSolved: (p, st) => st.rows.every((r, li) => rowSolved(p, li, r)) || (!!p.useAll && st.found.length > 0),
  /** p4: has she found a pattern at all (even if she emptied the line to look again)? */
  hasFound: (p, st) => (p.useAll ? st.found.length > 0 : false),
  allFound: (p, st) => !!p.useAll && st.found.length === p.solutions.length,
  /** p4: empty the line again, keeping what she found. */
  lookAgain: (p, st) => ({ rows: p.lines.map((l) => l.slots), found: st.found }),
  next(p, st) {
    if (p.useAll) {
      if (st.rows.every((r, li) => rowSolved(p, li, r))) return null;
      const row = st.rows[0];
      const cands = p.solutions.filter((s) => !st.found.includes(s));
      const pool = cands.length ? cands : p.solutions;
      let best = null; let bestMis = 1e9;
      for (const s of pool) { let m = 0; for (let i = 0; i < s.length; i++) if (row[i] !== '.' && row[i] !== s[i]) m++; if (m < bestMis) { bestMis = m; best = s; } }
      for (let i = 0; i < row.length; i++) if (row[i] !== '.' && row[i] !== best[i]) return { kind: 'lift', line: 0, i };
      for (let i = 0; i < row.length; i++) if (row[i] === '.') return { kind: 'place', line: 0, i, letter: best[i] };
      return null;
    }
    for (let li = 0; li < st.rows.length; li++) {
      const row = st.rows[li]; const e = p.lines[li].expect;
      for (let i = 0; i < row.length; i++) if (row[i] !== '.' && row[i] !== e[i]) return { kind: 'lift', line: li, i };
    }
    for (let li = 0; li < st.rows.length; li++) {
      const row = st.rows[li]; const e = p.lines[li].expect;
      for (let i = 0; i < row.length; i++) if (row[i] === '.') return { kind: 'place', line: li, i, letter: e[i] };
    }
    return null;
  },
  snapshot: (st) => st,
  restore(p, snap) {
    if (!snap || !Array.isArray(snap.rows) || snap.rows.length !== p.lines.length) return null;
    const letters = Object.keys(p.basket);
    const rows = [];
    for (let li = 0; li < p.lines.length; li++) {
      const r = snap.rows[li];
      const l = p.lines[li];
      if (typeof r !== 'string' || r.length !== l.slots.length) return null;
      for (let i = 0; i < r.length; i++) {
        if (l.expect && l.slots[i] !== '.' && r[i] !== l.slots[i]) return null;
        if (r[i] !== '.' && !letters.includes(r[i])) return null;
      }
      rows.push(r);
    }
    const found = Array.isArray(snap.found) && p.useAll ? snap.found.filter((s) => p.solutions.includes(s)).filter((s, i, a) => a.indexOf(s) === i) : [];
    const tot = rows.join('').split('').filter((c) => c !== '.');
    for (const [k, n] of Object.entries(p.basket)) if (tot.filter((c) => c === k).length > n) return null;
    return { rows, found };
  },
};

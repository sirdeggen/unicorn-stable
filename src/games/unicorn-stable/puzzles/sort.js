// The tack room cubbies (DESIGN.md 4.1). Pure, no DOM.
// t1/t2 state: { placed: { id: [r, c] } }. t3 state: { placed, rowAttr, colAttr, rowTags: [tag|null x3], colTags: [...] }
export const ATTRS = ['whose', 'kind', 'trim'];
const rows = (p) => p.rows.values.length;
const cols = (p) => p.cols.values.length;

export const cubbies = {
  start: (p) => ({ placed: Object.fromEntries(Object.entries(p.placed).map(([k, v]) => [k, [...v]])) }),
  isLocked: (p, id) => !!p.placed[id],
  /** A covered label lifts when she places the first item of her own in its row/column; the given ones are the clue, not the proof. */
  coverLifted(p, st, h) {
    return p.items.some((it) => { if (p.placed[it.id]) return false; const pos = st.placed[it.id]; return pos && (h.axis === 'row' ? pos[0] === h.index : pos[1] === h.index); });
  },
  /** { item, to: [r, c] } or { item, to: 'rail' }. A wrong cubby says which of the two facts is wrong: ['row','col']. */
  apply(p, st, { item, to }) {
    const it = p.items.find((i) => i.id === item);
    if (!it) return { state: st, result: 'notyet:item' };
    if (p.placed[item]) return { state: st, result: 'notyet:locked' };
    const placed = { ...st.placed };
    delete placed[item];
    if (to === 'rail') return { state: { placed }, result: 'done' };
    const [r, c] = to;
    if (r < 0 || r >= rows(p) || c < 0 || c >= cols(p)) return { state: st, result: 'notyet:cell' };
    if (Object.entries(st.placed).some(([k, [rr, cc]]) => k !== item && rr === r && cc === c)) return { state: st, result: 'notyet:taken' };
    const wrong = [];
    if (p.cols.values[c] !== it[p.cols.attr]) wrong.push('col');
    if (p.rows.values[r] !== it[p.rows.attr]) wrong.push('row');
    if (wrong.length) return { state: st, result: 'notyet:' + wrong.join('+'), wrong };
    placed[item] = [r, c];
    return { state: { placed }, result: 'done' };
  },
  isSolved: (p, st) => p.items.every((i) => st.placed[i.id]),
  next(p, st) {
    for (const it of p.items) if (!st.placed[it.id]) return { kind: 'item', item: it.id, to: p.solution[it.id] };
    return null;
  },
  snapshot: (st) => st,
  restore(p, s) {
    if (!s || typeof s.placed !== 'object' || !s.placed) return null;
    const placed = {};
    for (const [id, pos] of Object.entries(p.placed)) placed[id] = [...pos];
    for (const [id, pos] of Object.entries(s.placed)) {
      const it = p.items.find((i) => i.id === id);
      if (!it || !Array.isArray(pos) || pos.length !== 2 || p.solution[id][0] !== pos[0] || p.solution[id][1] !== pos[1]) continue;
      placed[id] = [pos[0], pos[1]];
    }
    return { placed };
  },
};

// ---- t3: she chooses the labels
export const labelsFree = {
  start: () => ({ placed: {}, rowAttr: null, colAttr: null, rowTags: [null, null, null], colTags: [null, null, null] }),
  /** { tag: [attr, value], to: ['row'|'col', index] } or { tag, to: 'tray' } */
  applyTag(p, st, { tag, to }) {
    const [attr, value] = tag;
    if (!p.tags[attr] || !p.tags[attr].includes(value)) return { state: st, result: 'notyet:tag' };
    const s = { ...st, rowTags: [...st.rowTags], colTags: [...st.colTags], placed: st.placed };
    const lift = (arr) => arr.forEach((v, i) => { if (v === value && (arr === s.rowTags ? s.rowAttr : s.colAttr) === attr) arr[i] = null; });
    lift(s.rowTags); lift(s.colTags);
    if (to !== 'tray') {
      const [axis, i] = to;
      const key = axis === 'row' ? 'rowAttr' : 'colAttr'; const other = axis === 'row' ? 'colAttr' : 'rowAttr';
      const arr = axis === 'row' ? s.rowTags : s.colTags;
      const has = arr.some((v) => v !== null);
      if (s[key] !== null && s[key] !== attr && has) return { state: st, result: 'notyet:kind' };
      if (s[other] === attr) return { state: st, result: 'notyet:same' };
      if (arr[i] !== null) return { state: st, result: 'notyet:taken' };
      s[key] = attr; arr[i] = value;
    }
    for (const [key, arr] of [['rowAttr', s.rowTags], ['colAttr', s.colTags]]) if (arr.every((v) => v === null)) s[key] = null;
    // items whose cell labels changed go back to the rail
    s.placed = Object.fromEntries(Object.entries(s.placed).filter(([id, [r, c]]) => {
      const it = p.items.find((i) => i.id === id);
      return s.rowTags[r] === it[s.rowAttr] && s.colTags[c] === it[s.colAttr];
    }));
    return { state: s, result: 'done' };
  },
  cellReady: (st, r, c) => st.rowTags[r] !== null && st.colTags[c] !== null,
  applyItem(p, st, { item, to }) {
    const it = p.items.find((i) => i.id === item);
    if (!it) return { state: st, result: 'notyet:item' };
    const placed = { ...st.placed };
    delete placed[item];
    if (to === 'rail') return { state: { ...st, placed }, result: 'done' };
    const [r, c] = to;
    if (!labelsFree.cellReady(st, r, c)) return { state: st, result: 'notyet:labels' };
    if (Object.entries(st.placed).some(([k, [rr, cc]]) => k !== item && rr === r && cc === c)) return { state: st, result: 'notyet:taken' };
    const wrong = [];
    if (st.colTags[c] !== it[st.colAttr]) wrong.push('col');
    if (st.rowTags[r] !== it[st.rowAttr]) wrong.push('row');
    if (wrong.length) return { state: st, result: 'notyet:' + wrong.join('+'), wrong };
    placed[item] = [r, c];
    return { state: { ...st, placed }, result: 'done' };
  },
  /** Does each of the nine cubbies hold one thing, with a full set of labels? */
  isSolved: (p, st) => p.items.every((i) => st.placed[i.id]) && st.rowAttr !== null && st.colAttr !== null && st.rowAttr !== st.colAttr,
  family: (st) => `${st.rowAttr}/${st.colAttr}`,
  next(p, st) {
    // the family closest to her tags (tie: the stored solution)
    const sol = p.solution;
    const fams = [];
    for (const ra of ATTRS) for (const ca of ATTRS) if (ra !== ca) fams.push([ra, ca]);
    const score = ([ra, ca]) => (st.rowAttr === ra ? 2 : 0) + (st.colAttr === ca ? 2 : 0) + (ra === sol.rowAttr && ca === sol.colAttr ? 0.5 : 0);
    const [ra, ca] = fams.sort((a, b) => score(b) - score(a))[0];
    const rowTags = ra === sol.rowAttr ? sol.rowTags : p.tags[ra];
    const colTags = ca === sol.colAttr ? sol.colTags : p.tags[ca];
    if (st.rowAttr !== null && st.rowAttr !== ra) { const i = st.rowTags.findIndex((v) => v !== null); return { kind: 'tag', tag: [st.rowAttr, st.rowTags[i]], to: 'tray' }; }
    if (st.colAttr !== null && st.colAttr !== ca) { const i = st.colTags.findIndex((v) => v !== null); return { kind: 'tag', tag: [st.colAttr, st.colTags[i]], to: 'tray' }; }
    for (let i = 0; i < 3; i++) if (st.rowTags[i] !== rowTags[i]) { if (st.rowTags[i] !== null) return { kind: 'tag', tag: [ra, st.rowTags[i]], to: 'tray' }; return { kind: 'tag', tag: [ra, rowTags[i]], to: ['row', i] }; }
    for (let i = 0; i < 3; i++) if (st.colTags[i] !== colTags[i]) { if (st.colTags[i] !== null) return { kind: 'tag', tag: [ca, st.colTags[i]], to: 'tray' }; return { kind: 'tag', tag: [ca, colTags[i]], to: ['col', i] }; }
    for (const it of p.items) if (!st.placed[it.id]) return { kind: 'item', item: it.id, to: [rowTags.indexOf(it[ra]), colTags.indexOf(it[ca])] };
    return null;
  },
  restore(p, s) {
    if (!s || typeof s.placed !== 'object' || !s.placed || !Array.isArray(s.rowTags) || !Array.isArray(s.colTags) || s.rowTags.length !== 3 || s.colTags.length !== 3) return null;
    const okAttr = (a) => a === null || ATTRS.includes(a);
    if (!okAttr(s.rowAttr) || !okAttr(s.colAttr)) return null;
    const okTags = (attr, arr) => arr.every((v) => v === null || (attr && p.tags[attr].includes(v))) && new Set(arr.filter((v) => v !== null)).size === arr.filter((v) => v !== null).length;
    if (!okTags(s.rowAttr, s.rowTags) || !okTags(s.colAttr, s.colTags) || (s.rowAttr && s.rowAttr === s.colAttr)) return null;
    const placed = {};
    for (const [id, pos] of Object.entries(s.placed)) {
      const it = p.items.find((i) => i.id === id);
      if (!it || !Array.isArray(pos) || pos.length !== 2) continue;
      const [r, c] = pos;
      if (s.rowTags[r] === it[s.rowAttr] && s.colTags[c] === it[s.colAttr] && s.rowTags[r] !== undefined) placed[id] = [r, c];
    }
    return { placed, rowAttr: s.rowAttr, colAttr: s.colAttr, rowTags: s.rowTags, colTags: s.colTags };
  },
  snapshot: (st) => st,
};

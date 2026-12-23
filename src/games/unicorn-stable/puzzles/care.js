// Care: a tiny rule world shared by every care puzzle (DESIGN.md 3.2). Pure, no DOM.
export const careKey = (s) => Object.keys(s).sort().map((u) => `${u}:${[...s[u]].sort().join(',')}`).join('|');
const clone = (s) => Object.fromEntries(Object.entries(s).map(([u, f]) => [u, new Set(f)]));

/** The rules. state is { unicorn: Set }. result: 'done' | 'noeffect' | 'notyet:<reason>'. */
export function careApply(p, state, card, target) {
  const s = clone(state);
  const f = s[target];
  if (!f) return { state, result: 'notyet:target' };
  if (p.loud && target === p.loud.blocks && s[p.loud.source].has(p.loud.fact)) return { state, result: 'notyet:loud' };
  if (f.has('asleep')) return { state, result: 'noeffect' };
  if (p.uses && !p.uses[target].includes(card)) return { state, result: 'noeffect' };
  const scared = f.has('scared');
  const set = (add, del = []) => {
    const before = [...f].sort().join();
    del.forEach((x) => f.delete(x));
    add.forEach((x) => f.add(x));
    return before === [...f].sort().join() ? { state, result: 'noeffect' } : { state: s, result: 'done' };
  };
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

/** The trust word of a unicorn, from her facts. */
export const trustOf = (set) => (set.has('scared') ? 'scared' : set.has('wary') ? 'wary' : 'easy');

/** Breadth first search for the single next step from any state; null at the goal, undefined if none. */
export function careNext(p, state) {
  if (careGoal(p, state)) return null;
  const acts = [];
  for (const c of p.cards) for (const u of Object.keys(p.unicorns)) acts.push([c, u]);
  const q = [[state, null]];
  const seen = new Set([careKey(state)]);
  while (q.length) {
    const [s, first] = q.shift();
    for (const [c, u] of acts) {
      const o = careApply(p, s, c, u);
      if (o.result !== 'done') continue;
      const k = careKey(o.state);
      if (seen.has(k)) continue;
      seen.add(k);
      const f = first || [c, u];
      if (careGoal(p, o.state)) return f;
      q.push([o.state, f]);
    }
  }
  return undefined;
}

/** All reachable states with their shortest distance (used by tests). */
export function careReach(p) {
  const start = careStart(p);
  const seen = new Map([[careKey(start), { s: start, d: 0, ways: 1 }]]);
  const edges = new Map();
  let frontier = [start];
  while (frontier.length) {
    const next = [];
    for (const s of frontier) {
      const k = careKey(s);
      const node = seen.get(k);
      for (const c of p.cards) for (const u of Object.keys(p.unicorns)) {
        const { state: t, result } = careApply(p, s, c, u);
        if (result !== 'done') continue;
        const tk = careKey(t);
        (edges.get(k) || edges.set(k, []).get(k)).push(tk);
        const known = seen.get(tk);
        if (!known) { seen.set(tk, { s: t, d: node.d + 1, ways: node.ways }); next.push(t); } else if (known.d === node.d + 1) known.ways += node.ways;
      }
    }
    frontier = next;
  }
  return { seen, edges };
}

export function careStart(p) {
  const s = {};
  for (const [u, f] of Object.entries(p.unicorns)) s[u] = new Set(f);
  return s;
}

// ----- the puzzle interface used by the game: state is plain JSON -----
const toJson = (s) => Object.fromEntries(Object.entries(s).map(([u, f]) => [u, [...f]]));
const fromJson = (j) => Object.fromEntries(Object.entries(j).map(([u, f]) => [u, new Set(f)]));
export const care = {
  start: (p) => ({ facts: toJson(careStart(p)), log: [] }),
  /** action { card, to }. Returns { state, result }. */
  apply(p, st, { card, to }) {
    const o = careApply(p, fromJson(st.facts), card, to);
    if (o.result !== 'done') return { state: st, result: o.result };
    return { state: { facts: toJson(o.state), log: [...st.log, [card, to]] }, result: 'done' };
  },
  isSolved: (p, st) => careGoal(p, fromJson(st.facts)),
  next(p, st) { const n = careNext(p, fromJson(st.facts)); return n ? { kind: 'card', card: n[0], to: n[1] } : null; },
  snapshot: (st) => st,
  restore(p, snap) {
    if (!snap || typeof snap !== 'object' || !snap.facts || typeof snap.facts !== 'object') return null;
    const start = careStart(p);
    const facts = {};
    for (const u of Object.keys(start)) {
      const f = snap.facts[u];
      if (!Array.isArray(f) || f.some((x) => typeof x !== 'string' || x.length > 12)) return null;
      facts[u] = f.slice(0, 8);
    }
    const log = Array.isArray(snap.log) ? snap.log.filter((x) => Array.isArray(x) && x.length === 2 && p.cards.includes(x[0]) && facts[x[1]]).slice(-50) : [];
    return { facts, log };
  },
};

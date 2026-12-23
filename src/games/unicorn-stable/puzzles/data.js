// Source of truth for the 19 designed puzzles of Unicorn Stable. Pure data, no DOM.
// The engineer moves this file to src/games/unicorn-stable/puzzles/data.js unchanged.
// docs/design/verify.mjs is the reference solver: `node docs/design/verify.mjs`.
//
// Colour letters: R raspberry, T teal, M marigold, L lilac.
// Every puzzle: { id, chapter, type, d (difficulty 1-10), idea (the one new idea), ... type data, solution }

// ---------- CARE ----------------------------------------------------------------
// Facts per unicorn. Trust is exactly one of scared|wary|easy. Needs: wet hungry thirsty muddy excited.
// Results: warm, asleep. Goal: list of [unicorn, fact] where a leading '!' means "must not have".
// Cards: hand towel apple water blanket hum brush run (rules in CARE_RULES, DESIGN.md section 3.2).
export const CARE = [
  {
    id: 'c1-hello', chapter: 1, type: 'care', d: 1,
    idea: 'A scared foal must meet your hand before anything else.',
    unicorns: { thimble: ['scared', 'wet'] },
    cards: ['hand', 'towel', 'apple', 'blanket', 'hum'],   // an apple and a hum are tried and politely refused while she is scared
    goal: [['thimble', 'warm'], ['thimble', '!wet']],
    solution: [['hand', 'thimble'], ['towel', 'thimble'], ['blanket', 'thimble']],
  },
  {
    id: 'c2-tells', chapter: 1, type: 'care', d: 2,
    idea: 'Needs are not listed. Her body shows them: shivering, tummy, bucket. She trusts you a little now (wary).',
    unicorns: { thimble: ['wary', 'wet', 'hungry', 'thirsty'] },
    cards: ['hand', 'towel', 'apple', 'water', 'brush', 'blanket', 'hum'],
    goal: [['thimble', 'asleep']],
    solution: [['towel', 'thimble'], ['apple', 'thimble'], ['water', 'thimble'], ['blanket', 'thimble'], ['hum', 'thimble']],
  },
  {
    id: 'c3-two', chapter: 1, type: 'care', d: 3,
    idea: 'Two unicorns, two kinds of need. A bouncing friend frightens a shy one: help the loud one first.',
    unicorns: { thimble: ['wary', 'wet', 'hungry'], clover: ['easy', 'excited', 'muddy'] },
    loud: { source: 'clover', fact: 'excited', blocks: 'thimble' },
    uses: { thimble: ['hand', 'towel', 'apple', 'blanket', 'hum'], clover: ['run', 'brush'] }, // other cards: she politely does not need them
    cards: ['hand', 'towel', 'apple', 'blanket', 'hum', 'run', 'brush'],
    goal: [['thimble', 'asleep'], ['clover', '!muddy']],
    solution: [['run', 'clover'], ['towel', 'thimble'], ['apple', 'thimble'], ['blanket', 'thimble'], ['hum', 'thimble'], ['brush', 'clover']],
  },
];

// ---------- PATTERN -------------------------------------------------------------
// A line is a string of slots; '.' is a hole she fills. Check is `expect` (string) or `periodic` (rule).
export const PATTERN = [
  {
    id: 'p1-over-under', chapter: 2, type: 'bunting', d: 2,
    idea: 'A pattern is a short group that repeats. Find the group, then keep going.',
    lines: [
      { surface: 'bunting', slots: 'RTRTRT....', expect: 'RTRTRTRTRT' },
      { surface: 'bunting', slots: 'RTTRTTR...', expect: 'RTTRTTRTTR' },
    ],
    basket: { R: 99, T: 99 },
  },
  {
    id: 'p2-three-colours', chapter: 2, type: 'bunting', d: 3,
    idea: 'A group can have three kinds. A hole in the middle is solved by the group on both sides.',
    lines: [
      { surface: 'bunting', slots: 'RTMR..R.M.TM', expect: 'RTMRTMRTMRTM' },
    ],
    basket: { R: 99, T: 99, M: 99 },
  },
  {
    id: 'p3-growing', chapter: 2, type: 'braid', d: 4,
    idea: 'A pattern can grow: each group is one longer than the one before.',
    lines: [
      { surface: 'braid', slots: 'RTTRRR.TTT..R..', expect: 'RTTRRRTTTTRRRRR' },
    ],
    basket: { R: 99, T: 99 },
  },
  {
    id: 'p4-ways', chapter: 2, type: 'bunting', d: 5,
    idea: 'The same flags can make different patterns. Use every flag; every repeating pattern counts.',
    lines: [
      { surface: 'bunting', slots: '.........', periodic: { maxPeriod: 4, minPeriod: 2 } },
    ],
    basket: { R: 5, T: 4 }, useAll: true,
    // all valid answers, checked by verify.mjs
    solutions: ['RTRTRTRTR', 'RRTTRRTTR', 'RTTRRTTRR'],
  },
];

// ---------- SCALE ---------------------------------------------------------------
// Weights are sacks of scoops (felt sacks with that many dots). Sacks may go on either pan.
export const SCALE = [
  {
    id: 's1-level', chapter: 3, type: 'scale-level', d: 3,
    idea: 'Level means both pans weigh the same. Many sacks can make the same weight.',
    sealed: { left: [8] },            // the portion Biscuit needs, in a sealed sack
    shelf: [1, 2, 3, 5],
    goal: 'level',
    solutions: [[[], [3, 5]], [[], [1, 2, 5]]], // [extra on left, on right]
  },
  {
    id: 's2-order', chapter: 3, type: 'scale-order', d: 5,
    idea: 'You can find out which is heavier without knowing any numbers: compare, then line up.',
    hidden: [3, 7, 5, 2],            // weights of sacks A B C D, never shown
    goal: 'ascending',               // lay A B C D in a row, lightest on the left
    solution: [3, 0, 2, 1],          // indexes in the right order: D A C B
  },
  {
    id: 's3-three-sacks', chapter: 3, type: 'scale-weigh', d: 6,
    idea: 'Weights can go on both pans. The difference is what counts. A balanced scale tells you a weight you could not see.',
    shelf: [3, 3, 3, 5, 5],          // brass weights, only these exist
    sacks: [{ id: 'x', w: 7 }, { id: 'y', w: 1 }, { id: 'z', w: 4 }], // hidden until the scale is level with the sack on the left pan
    needs: { thimble: 1, clover: 4, biscuit: 7 },
    goal: 'weigh-then-give',
    // one level arrangement per sack: [sack weight on left pan with these extra weights, on right pan]
    solutions: { x: [[3], [5, 5]], y: [[5], [3, 3]], z: [[5], [3, 3, 3]] },
  },
];

// ---------- SORT (tack room cubbies) -------------------------------------------
// Attributes: whose (L Thimble, R Clover, T Biscuit, M Maple) as colour; kind: brush blanket ribbon; trim: stitch kinds.
export const SORT = [
  {
    id: 't1-tidy-four', chapter: 4, type: 'cubbies', d: 3,
    idea: 'Every thing has two facts: whose it is and what it is. A cubby needs both to match.',
    cols: { attr: 'whose', values: ['L', 'R'] },
    rows: { attr: 'kind', values: ['brush', 'ribbon'] },
    items: [
      { id: 'a', whose: 'L', kind: 'brush' }, { id: 'b', whose: 'R', kind: 'brush' },
      { id: 'c', whose: 'L', kind: 'ribbon' }, { id: 'd', whose: 'R', kind: 'ribbon' },
    ],
    placed: {}, hidden: [],
    solution: { a: [0, 0], b: [0, 1], c: [1, 0], d: [1, 1] },       // item id -> [row, col]
  },
  {
    id: 't2-hidden-label', chapter: 4, type: 'cubbies', d: 5,
    idea: 'A covered label can be worked out from what already sits in its row.',
    cols: { attr: 'whose', values: ['L', 'R', 'T'] },
    rows: { attr: 'kind', values: ['brush', 'blanket', 'ribbon'] },
    items: [
      { id: 'a', whose: 'L', kind: 'brush' }, { id: 'b', whose: 'R', kind: 'brush' }, { id: 'c', whose: 'T', kind: 'brush' },
      { id: 'd', whose: 'L', kind: 'blanket' }, { id: 'e', whose: 'R', kind: 'blanket' }, { id: 'f', whose: 'T', kind: 'blanket' },
      { id: 'g', whose: 'L', kind: 'ribbon' }, { id: 'h', whose: 'R', kind: 'ribbon' }, { id: 'i', whose: 'T', kind: 'ribbon' },
    ],
    placed: { g: [2, 0], i: [2, 2] },       // item id -> [row, col], already in place and locked
    hidden: [{ axis: 'row', index: 2 }],
    solution: { a: [0, 0], b: [0, 1], c: [0, 2], d: [1, 0], e: [1, 1], f: [1, 2], g: [2, 0], h: [2, 1], i: [2, 2] },
  },
  {
    id: 't3-make-labels', chapter: 4, type: 'cubbies-free', d: 7,
    idea: 'There is more than one good way to sort. Choose two labels so each cubby holds exactly one thing.',
    // 9 things, 3 facts each (a Latin square: any two facts name every thing exactly once).
    items: [
      { id: 'a', whose: 'L', kind: 'brush', trim: 'running' }, { id: 'b', whose: 'L', kind: 'blanket', trim: 'blanket-stitch' }, { id: 'c', whose: 'L', kind: 'ribbon', trim: 'cross' },
      { id: 'd', whose: 'R', kind: 'brush', trim: 'blanket-stitch' }, { id: 'e', whose: 'R', kind: 'blanket', trim: 'cross' }, { id: 'f', whose: 'R', kind: 'ribbon', trim: 'running' },
      { id: 'g', whose: 'T', kind: 'brush', trim: 'cross' }, { id: 'h', whose: 'T', kind: 'blanket', trim: 'running' }, { id: 'i', whose: 'T', kind: 'ribbon', trim: 'blanket-stitch' },
    ],
    tags: { whose: ['L', 'R', 'T'], kind: ['brush', 'blanket', 'ribbon'], trim: ['running', 'blanket-stitch', 'cross'] },
    // valid answers: any two different facts, one for rows and one for columns: 6 families (and any order of the three tags in each).
    families: 6,
    // one stored answer for the hint: rows = kind, columns = whose, tags in the order below
    solution: { rowAttr: 'kind', colAttr: 'whose', rowTags: ['brush', 'blanket', 'ribbon'], colTags: ['L', 'R', 'T'] },
  },
];

// ---------- QUILT (symmetry) ----------------------------------------------------
// A patch is [n,e,s,w] = colours of its four triangles, clockwise from the top.
// Rotating 90 clockwise: [w,n,e,s]. Mirror left-right: [n,w,s,e]. Mirror top-bottom: [s,e,n,w].
const P = (str) => [...str];             // 'RRLL' -> ['R','R','L','L']
const solid = (c) => [c, c, c, c];
const hst = (a, b) => [a, a, b, b];        // half-square triangle: a over the top-right, b bottom-left
export const QUILT = [
  {
    id: 'q1-fold-in-half', chapter: 5, type: 'quilt', d: 4,
    idea: 'Symmetry: one side is the other side seen in a mirror. The fold shows if they match.',
    cols: 4, rows: 3, axes: ['v'],
    given: [ // [row, col, patch]
      [0, 0, solid('R')], [0, 1, solid('T')],
      [1, 0, solid('M')], [1, 1, solid('R')],
      [2, 0, solid('T')], [2, 1, solid('L')],
    ],
    basket: [solid('T'), solid('R'), solid('R'), solid('M'), solid('L'), solid('T')],
    rotate: false,
    solutionGrid: [['RRRR','TTTT','TTTT','RRRR'],['MMMM','RRRR','RRRR','MMMM'],['TTTT','LLLL','LLLL','TTTT']],
  },
  {
    id: 'q2-two-folds', chapter: 5, type: 'quilt', d: 6,
    idea: 'Two folds at once. Patches have a turn: a mirrored triangle patch is the same patch turned.',
    cols: 4, rows: 4, axes: ['v', 'h'],
    given: [
      [0, 0, hst('R', 'L')], [0, 1, solid('M')],
      [1, 0, [ 'T', 'L', 'T', 'L' ]], [1, 1, hst('T', 'M')],
    ],
    rotate: true,
    basket: [P('MMMM'), P('RLLR'), P('TMMT'), P('TLTL'), P('TLTL'), P('MTTM'), P('MMTT'), P('TLTL'), P('LRRL'), P('MMMM'), P('MMMM'), P('LLRR')], // neutral orientation; she turns each patch
    solutionGrid: [['RRLL','MMMM','MMMM','RLLR'],['TLTL','TTMM','TMMT','TLTL'],['TLTL','MTTM','MMTT','TLTL'],['LRRL','MMMM','MMMM','LLRR']],
  },
  {
    id: 'q3-fold-or-turn', chapter: 5, type: 'quilt', d: 8,
    idea: 'A mirror and a half-turn are different symmetries. The same patches can finish the quilt either way.',
    cols: 4, rows: 4, axes: ['h-or-half-turn'],
    // rows 0-1 given and locked; she places the other eight patches. Found by the search in verify.mjs.
    rotate: true,
    given: [
      [0, 0, P('LTTL')],
      [0, 1, P('MMRR')],
      [0, 2, P('RRRR')],
      [0, 3, P('TTLL')],
      [1, 0, P('TLLT')],
      [1, 1, P('LRRL')],
      [1, 2, P('TTLL')],
      [1, 3, P('RRLL')],
    ],
    basket: [P('LLTT'), P('RRLL'), P('LTTL'), P('LRRL'), P('TTLL'), P('RMMR'), P('RRRR'), P('LTTL')], // neutral orientation; she turns each patch
    solutionGrid: {
      mirror: [['LTTL','MMRR','RRRR','TTLL'], ['TLLT','LRRL','TTLL','RRLL'], ['LLTT','RRLL','LTTL','LRRL'], ['TTLL','RMMR','RRRR','LTTL']],
      halfTurn: [['LTTL','MMRR','RRRR','TTLL'], ['TLLT','LRRL','TTLL','RRLL'], ['LLRR','LLTT','RLLR','LTTL'], ['LLTT','RRRR','RRMM','TLLT']],
    },
  },
];

// ---------- POUR + APPLES -------------------------------------------------------
export const POUR = [
  {
    id: 'r1-five-and-three', chapter: 6, type: 'pour', d: 7,
    idea: 'A pail is a measure. Pouring until one is full or empty leaves a leftover you can use.',
    caps: [5, 3], start: [0, 0], well: true, goal: { anyEquals: 4 },
    solution: [['fill', 0], ['pour', 0, 1], ['empty', 1], ['pour', 0, 1], ['fill', 0], ['pour', 0, 1]],
  },
  {
    id: 'r3-share-the-barrel', chapter: 6, type: 'pour', d: 10,
    idea: 'No water can be added or lost: only moved. Share exactly half with only three pails.',
    caps: [8, 5, 3], start: [8, 0, 0], well: false, goal: { twoEqual: 4 },
    solution: [['pour', 0, 1], ['pour', 1, 2], ['pour', 2, 0], ['pour', 1, 2], ['pour', 0, 1], ['pour', 1, 2], ['pour', 2, 0]],
  },
];
export const APPLES = {
  id: 'r2-heavy-apple', chapter: 6, type: 'apples', d: 9,
  idea: 'Three outcomes (left, right, level) can find one in nine in only two weighings.',
  count: 9, heavy: 5, weighingsPerTry: 2,
  // groups of three: weigh [0 1 2] against [3 4 5]. Tilts left: heavy is in 0-2. Tilts right: in 3-5. Level: in 6-8.
  // Then weigh two apples of that group. Tilts: the heavy one. Level: the third.
  strategy: { first: [[0, 1, 2], [3, 4, 5]], groups: [[0, 1, 2], [3, 4, 5], [6, 7, 8]] },
};

export const ALL_IDS = [
  ...CARE.map((p) => p.id), ...PATTERN.map((p) => p.id), ...SCALE.map((p) => p.id), ...SORT.map((p) => p.id),
  ...QUILT.map((p) => p.id), POUR[0].id, APPLES.id, POUR[1].id,
];

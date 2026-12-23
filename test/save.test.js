import test from 'node:test';
import assert from 'node:assert/strict';
import { OUTFITS_MAX, STORAGE_KEY, createStore, daysFinished, emptySave, encodeSave, hasStory, readStorage, sanitizeSave } from '../src/games/unicorn-stable/save.js';
import { STARTER, decodeLook, randomLook, sameLook } from '../src/games/unicorn-stable/wardrobe-data.js';
import { care } from '../src/games/unicorn-stable/puzzles/care.js';
import { puzzleOf } from '../src/games/unicorn-stable/puzzles/index.js';

const V1 = { v: 1, look: { coat: 'lilac', maneColor: 'rainbow', maneStyle: 'buns', horn: 'rainbow', wings: 'rainbow', cutie: 'cupcake', stable: 'beach', extras: ['dapples', 'crown', 'nonsense'] }, album: [{ coat: 'sky', maneColor: 'aqua', maneStyle: 'flow', horn: 'gold', wings: 'none', cutie: 'moon', stable: 'moon', extras: [] }, { coat: 'sky', maneColor: 'aqua', maneStyle: 'flow', horn: 'gold', wings: 'none', cutie: 'moon', stable: 'day', extras: [] }], wishes: ['w1', 'w2'], seen: ['horn:rainbow'] };

test('save: an empty save is a complete v2 object, with Begin and no story', () => {
  const s = emptySave();
  assert.equal(s.v, 2); assert.equal(hasStory(s), false); assert.deepEqual(s.settings, { voice: true, sound: true });
  assert.equal(STORAGE_KEY, 'sparkle-games:unicorn-stable');
  assert.deepEqual(sanitizeSave(null), s); assert.deepEqual(sanitizeSave('x'), s); assert.deepEqual(sanitizeSave([1]), s);
});

test('save: a v1 payload migrates her look and outfits, opens every present, and starts the story fresh', () => {
  const s = sanitizeSave(V1);
  assert.equal(s.v, 2); assert.equal(s.wardrobe.look.horn, 'rainbow'); assert.equal(s.wardrobe.look.cutie, 'cupcake'); assert.deepEqual(s.wardrobe.look.extras, ['crown', 'dapples']);
  assert.equal(s.wardrobe.outfits.length, 1, 'the two photos differ only by the dropped stable, so they are one outfit');
  assert.equal(hasStory(s), false); assert.deepEqual(s.story.done, {});
  assert.equal('wishes' in s, false); assert.equal('stable' in s.wardrobe.look, false);
});

test('save: the broken payloads the gate writes never throw and give a clean save', () => {
  assert.deepEqual(sanitizeSave(JSON.parse('{"v":2,"chapter":"zz","done":7,"progress":null}')), emptySave());
  const s = sanitizeSave({ v: 99, story: { day: 99, done: { nope: 3, 'c1-hello': 1000, 'c2-tells': -1 }, choices: { 1: 'xx', 2: 'sharp', 9: 'wait' }, where: { screen: 'hell' } }, puzzle: { id: 'c1-hello', snap: 'broken' }, work: { 'p4-ways': ['RTRTRTRTR', 'zzz'], x: 1 } });
  assert.equal(s.story.day, 1); assert.deepEqual(s.story.done, { 'c1-hello': 99 }); assert.deepEqual(s.story.choices, { 2: 'sharp' }); assert.equal(s.story.where, null);
  assert.deepEqual(s.puzzle, { id: 'c1-hello', snap: null }); assert.deepEqual(s.work, { 'p4-ways': ['RTRTRTRTR'] });
});

test('save: a puzzle snapshot is kept only if the puzzle accepts it', () => {
  const p = puzzleOf('c1-hello');
  let st = care.start(p); st = care.apply(p, st, { card: 'hand', to: 'thimble' }).state;
  const s = sanitizeSave(JSON.parse(JSON.stringify(encodeSave({ ...emptySave(), puzzle: { id: 'c1-hello', snap: st } }))));
  assert.deepEqual(s.puzzle.snap, st); assert.equal(hasStory(s), true);
});

test('save: limits hold for outfits, patches, items and points, and numbers are clamped', () => {
  const outfits = Array.from({ length: 30 }, (_, i) => ({ ...STARTER, coat: ['cream', 'pink', 'lilac', 'sky', 'peach', 'mint', 'butter', 'rose'][i % 8], maneColor: ['pink', 'violet', 'gold', 'aqua', 'rainbow', 'coral', 'periwinkle', 'mint'][Math.floor(i / 8) % 8], extras: [] }));
  const items = Array.from({ length: 90 }, () => ({ t: 'felt', shape: 'heart', x: 9, y: -9, s: 100, r: 999, c: 'M' }));
  const thread = { t: 'thread', pts: Array.from({ length: 800 }, (_, i) => [i / 800, 2]), c: 'R' };
  const s = sanitizeSave({ v: 2, wardrobe: { look: { coat: 'zz' }, outfits }, quilt: { free: [{ bg: 'R', items: [...items, thread] }, { bg: 'Q', items: [] }, ...Array.from({ length: 20 }, () => ({ bg: 'T', items: [] }))] } });
  assert.equal(s.wardrobe.outfits.length, OUTFITS_MAX); assert.equal(s.wardrobe.look.coat, 'cream');
  assert.equal(s.quilt.free.length, 12); assert.equal(s.quilt.free[0].items.length, 60);
  assert.deepEqual([s.quilt.free[0].items[0].x, s.quilt.free[0].items[0].y, s.quilt.free[0].items[0].s, s.quilt.free[0].items[0].r], [1, 0, 3, 360]);
  const t = sanitizeSave({ v: 2, quilt: { free: [{ bg: 'R', items: [thread] }] } }).quilt.free[0].items[0];
  assert.equal(t.pts.length, 600); assert.ok(t.pts.every(([, y]) => y === 1));
});

test('save: looks round trip and random looks are always valid', () => {
  for (let i = 0; i < 20; i++) { const l = randomLook(); assert.ok(sameLook(l, decodeLook(l))); }
  assert.ok(sameLook(decodeLook(undefined), STARTER));
});

test('save: days finished counts days in order', () => {
  const s = emptySave(); assert.equal(daysFinished(s), 0);
  for (const id of ['c1-hello', 'c2-tells', 'c3-two']) s.story.done[id] = 1;
  assert.equal(daysFinished(s), 1); s.story.done['p1-over-under'] = 1; assert.equal(daysFinished(s), 1);
});

test('store: storage that throws still lets the game play; a good store writes at once when asked', () => {
  const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  const st = createStore(bad); st.update((d) => { d.story.started = true; }, { now: true });
  assert.equal(st.get().story.started, true); assert.equal(st.broken, true); st.flush();
  assert.deepEqual(readStorage(bad), emptySave());
  const mem = {}; const ok = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
  const s2 = createStore(ok, { schedule: () => 1, cancel: () => {} });
  s2.update((d) => { d.story.done['c1-hello'] = 1; }, { now: true });
  assert.equal(readStorage(ok).story.done['c1-hello'], 1);
  s2.update((d) => { d.wardrobe.look.coat = 'rose'; });
  s2.reset(); assert.equal(s2.get().story.done['c1-hello'], undefined); assert.equal(s2.get().wardrobe.look.coat, 'rose');
  assert.equal(readStorage(ok).story.done['c1-hello'], undefined);
});

test('save: the patch she is stitching is kept as a draft, cleaned, and survives New game', () => {
  const raw = { v: 2, quilt: { free: [], draft: { bg: 'T', items: [{ t: 'button', x: 0.4, y: 2, s: 1, c: 'M', h: 2 }, { t: 'oops' }] } } };
  const s = sanitizeSave(raw);
  assert.equal(s.quilt.draft.bg, 'T'); assert.equal(s.quilt.draft.items.length, 1); assert.equal(s.quilt.draft.items[0].y, 1);
  assert.equal(sanitizeSave({ v: 2, quilt: { draft: { bg: 'Q', items: [] } } }).quilt.draft, null);
  assert.equal(emptySave().quilt.draft, null);
});

test('save: a store with no storage at all (a getter that throws) still plays, in memory', () => {
  const st = createStore(null, { schedule: () => 0, cancel: () => {} });
  st.update((d) => { d.story.started = true; }, { now: true });
  assert.equal(st.get().story.started, true); assert.equal(st.broken, false);
  st.flush();
});

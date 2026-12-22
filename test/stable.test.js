import assert from 'node:assert/strict';
import test from 'node:test';
import { miniUnicornSvg, stablesSvg, unicornSvg } from '../src/games/unicorn-stable/art.js';
import {
  BONUS_ORDER,
  COATS,
  CUTIES,
  EXTRAS,
  HORNS,
  LISTS,
  LOOK_KEYS,
  MANE_STYLES,
  MANES,
  PICKERS,
  STABLES,
  STARTER,
  WINGS,
  availableOptions,
  bonusKey,
  changedCategories,
  isAvailable,
  randomLook,
  sameLook,
} from '../src/games/unicorn-stable/looks.js';

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const allOpen = new Set(BONUS_ORDER);

test('every list has unique ids and at most eight options', () => {
  for (const [cat, list] of Object.entries(LISTS)) {
    const ids = list.map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length, cat);
    assert.ok(list.length >= 4 && list.length <= 8, `${cat} has ${list.length}`);
  }
});

test('the content grew as promised', () => {
  assert.equal(COATS.length, 8);
  assert.equal(MANES.length, 8);
  assert.equal(MANE_STYLES.length, 6);
  assert.equal(HORNS.length, 8);
  assert.equal(WINGS.length, 8);
  assert.equal(CUTIES.length, 8);
  assert.equal(STABLES.length, 7);
  assert.equal(EXTRAS.length, 8);
});

test('the dock has eight keys and extras is one multi-select picker', () => {
  assert.equal(PICKERS.length, 8);
  const byId = Object.fromEntries(PICKERS.map((picker) => [picker.id, picker]));
  assert.equal(byId.extras.multi, true);
  assert.deepEqual(
    byId.extras.options.map((opt) => opt.id),
    ['crown', 'bow', 'garland', 'necklace', 'socks', 'glasses', 'cape', 'dapples'],
  );
  for (const picker of PICKERS) {
    if (picker.id !== 'extras') assert.equal(picker.multi, false, picker.id);
    assert.ok(picker.preview || picker.icon.startsWith('<svg'), picker.id);
  }
});

test('picker options are generated from the lists in order', () => {
  for (const picker of PICKERS) {
    const list = LISTS[picker.id];
    assert.deepEqual(picker.options.map((opt) => opt.id), list.map((item) => item.id), picker.id);
    for (const opt of picker.options) {
      assert.ok(opt.icon || opt.swatch, `${picker.id}:${opt.id} has a picture`);
      assert.equal(opt.bonus, Boolean(list.find((item) => item.id === opt.id).bonus));
    }
  }
});

test('picture buttons match the artwork', () => {
  const uni = unicornSvg();
  const stables = stablesSvg();
  for (const horn of HORNS) assert.match(uni, new RegExp(`data-horn="${horn.id}"`));
  for (const style of MANE_STYLES) assert.match(uni, new RegExp(`data-mane-style="${style.id}"`));
  for (const cutie of CUTIES) assert.match(uni, new RegExp(`data-cutie="${cutie.id}"`));
  for (const extra of EXTRAS) assert.match(uni, new RegExp(`data-acc="${extra.id}"`));
  for (const wing of WINGS) {
    if (wing.id === 'none') continue;
    assert.match(uni, new RegExp(`data-wing="${wing.id}"`));
  }
  for (const stable of STABLES) assert.match(stables, new RegExp(`data-stable="${stable.id}"`));
});

test('the live unicorn starts in the starter look', () => {
  const uni = unicornSvg();
  const shown = (attr) => [...uni.matchAll(new RegExp(`data-${attr}="([a-z]+)"(?![^>]*hidden)`, 'g'))].map((m) => m[1]);
  assert.deepEqual([...new Set(shown('horn'))], [STARTER.horn]);
  assert.deepEqual([...new Set(shown('wing'))], [STARTER.wings]);
  assert.deepEqual([...new Set(shown('mane-style'))], [STARTER.maneStyle]);
  assert.deepEqual([...new Set(shown('acc'))], [...STARTER.extras]);
});

test('the mini picture draws only what she wears', () => {
  const look = { ...STARTER, horn: 'candy', wings: 'none', extras: ['socks', 'cape'] };
  const mini = miniUnicornSvg(look);
  assert.deepEqual([...new Set([...mini.matchAll(/data-horn="([a-z]+)"/g)].map((m) => m[1]))], ['candy']);
  assert.doesNotMatch(mini, /data-wing=/);
  assert.doesNotMatch(mini, / hidden/);
  assert.equal([...mini.matchAll(/data-acc="socks"/g)].length, 4);
  assert.match(mini, /data-acc="cape"/);
  assert.doesNotMatch(mini, /data-acc="bow"/);
  assert.match(mini, /--coat:#fff6ee/);
  assert.doesNotMatch(mini, /<defs>/);
  assert.ok(mini.length < unicornSvg().length / 3);
  assert.match(miniUnicornSvg({ ...look, maneColor: 'rainbow' }), /data-rainbow="1"/);
});

test('six presents are flagged in the lists in unlock order', () => {
  assert.equal(BONUS_ORDER.length, 6);
  const flagged = Object.entries(LISTS).flatMap(([cat, list]) => list.filter((item) => item.bonus).map((item) => bonusKey(cat, item.id)));
  assert.deepEqual([...flagged].sort(), [...BONUS_ORDER].sort());
  for (const key of BONUS_ORDER) {
    const [cat, id] = key.split(':');
    assert.equal(isAvailable(cat, id), false, key);
    assert.equal(isAvailable(cat, id, new Set([key])), true, key);
  }
  for (const cat of LOOK_KEYS) assert.ok(isAvailable(cat, STARTER[cat]), cat);
});

test('surprise stays inside the open options', () => {
  const low = randomLook(() => 0);
  const high = randomLook(() => 0.999);
  for (const cat of LOOK_KEYS) {
    const open = availableOptions(cat);
    assert.equal(low[cat], open[0].id, cat);
    assert.equal(high[cat], open[open.length - 1].id, cat);
  }
  assert.deepEqual(low.extras, []);
  const presents = randomLook(() => 0.999, { unlocked: allOpen });
  assert.equal(presents.horn, 'rainbow');
  assert.equal(presents.stable, 'beach');
});

test('surprise wears at most two extras and never a wrapped present', () => {
  const rng = seeded(7);
  let twos = 0;
  for (let i = 0; i < 400; i += 1) {
    const look = randomLook(rng);
    assert.ok(look.extras.length <= 2);
    assert.equal(new Set(look.extras).size, look.extras.length);
    if (look.extras.length === 2) twos += 1;
    for (const cat of LOOK_KEYS) assert.ok(isAvailable(cat, look[cat]), `${cat}:${look[cat]}`);
    for (const id of look.extras) assert.ok(isAvailable('extras', id), id);
  }
  assert.ok(twos > 40 && twos < 200, `two extras ${twos} times`);
});

test('surprise always changes at least three things', () => {
  const rng = seeded(42);
  let prev = { ...STARTER, extras: [...STARTER.extras] };
  for (let i = 0; i < 300; i += 1) {
    const next = randomLook(rng, { prev });
    assert.ok(changedCategories(prev, next).length >= 3, JSON.stringify([prev, next]));
    prev = next;
  }
  const stuck = randomLook(() => 0, { prev: STARTER });
  assert.ok(changedCategories(STARTER, stuck).length >= 3);
});

test('two looks match whatever order the extras are in', () => {
  const a = { ...STARTER, extras: ['crown', 'bow'] };
  const b = { ...STARTER, extras: ['bow', 'crown'] };
  assert.ok(sameLook(a, b));
  assert.ok(!sameLook(a, { ...b, extras: ['bow'] }));
  assert.ok(!sameLook(a, { ...a, horn: 'star' }));
  assert.ok(!sameLook(a, null));
});

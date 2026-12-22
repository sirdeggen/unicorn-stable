import assert from 'node:assert/strict';
import test from 'node:test';
import { FRIENDS } from '../src/art/friends.js';
import { LOOK_KEYS, STARTER, findOption, randomLook, tidyExtras } from '../src/games/unicorn-stable/looks.js';
import {
  WISHES,
  WISH_PAGES,
  bonusUnlocked,
  firstUnmet,
  newlyMet,
  nextWishId,
  replayWishId,
  residents,
  wishAsks,
  wishProgress,
} from '../src/games/unicorn-stable/wishes.js';

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function wear(look, asks) {
  const next = { ...look, extras: [...look.extras] };
  for (const [cat, id] of asks) {
    if (cat === 'extras') next.extras = tidyExtras([...next.extras, id]);
    else next[cat] = id;
  }
  return next;
}

test('there are 24 wishes on four ribbon pages of six', () => {
  assert.deepEqual(WISH_PAGES.map((page) => page.id), ['one', 'two', 'three', 'twin']);
  for (const page of WISH_PAGES) {
    assert.equal(page.wishes.length, 6, page.id);
    assert.match(page.ribbon, /^#[0-9a-f]{6}$/);
  }
  assert.equal(WISHES.length, 24);
});

test('wish ids are unique and every visitor is a real friend', () => {
  const ids = WISHES.map((wish) => wish.id);
  assert.equal(new Set(ids).size, ids.length);
  const friends = new Set(FRIENDS.map((friend) => friend.id));
  for (const wish of WISHES) assert.ok(friends.has(wish.friend), wish.id);
  for (const page of WISH_PAGES) {
    const onPage = page.wishes.map((wish) => wish.friend);
    assert.equal(new Set(onPage).size, onPage.length, `${page.id} repeats a friend`);
  }
});

test('pages ask one, two, then three things, then a whole picture', () => {
  const [one, two, three, twin] = WISH_PAGES;
  for (const [page, count] of [[one, 1], [two, 2], [three, 3]]) {
    for (const wish of page.wishes) {
      assert.equal(wish.asks.length, count, wish.id);
      const cats = wish.asks.map(([cat]) => cat);
      assert.equal(new Set(cats).size, cats.length, `${wish.id} asks twice in one category`);
    }
  }
  for (const wish of twin.wishes) {
    assert.ok(!wish.asks, wish.id);
    for (const cat of LOOK_KEYS) assert.ok(wish.look[cat], `${wish.id} misses ${cat}`);
    assert.ok(wish.look.extras.length >= 1 && wish.look.extras.length <= 2, wish.id);
    assert.equal(wishAsks(wish).length, 7 + wish.look.extras.length);
  }
});

test('every ask names a real option that is not a present', () => {
  for (const wish of WISHES) {
    for (const [cat, id] of wishAsks(wish)) {
      const item = findOption(cat, id);
      assert.ok(item, `${wish.id} asks for ${cat}:${id}`);
      assert.ok(!item.bonus, `${wish.id} asks for a present`);
      assert.notEqual(`${cat}:${id}`, 'wings:none', wish.id);
    }
  }
});

test('no wish is already granted by the starter look', () => {
  for (const wish of WISHES) {
    assert.equal(wishProgress(STARTER, wish).done, false, wish.id);
  }
});

test('playing the book in order, each wish asks for something new', () => {
  let look = { ...STARTER, extras: [...STARTER.extras] };
  for (const wish of WISHES) {
    const progress = wishProgress(look, wish);
    if (wish.asks) assert.equal(progress.count, 0, `${wish.id} is partly done already`);
    else assert.ok(progress.count < progress.total - 3, `${wish.id} is nearly done already`);
    look = wear(look, wishAsks(wish));
    assert.ok(wishProgress(look, wish).done, wish.id);
  }
});

test('progress counts the asks she already matches', () => {
  const wish = WISHES.find((item) => item.id === 'w14');
  const look = wear(STARTER, [['coat', 'rose']]);
  assert.deepEqual(wishProgress(look, wish), { met: [false, true, false], count: 1, total: 3, done: false });
  assert.equal(firstUnmet(look, wish), 0);
  const more = wear(look, [['horn', 'heart'], ['extras', 'necklace']]);
  assert.deepEqual(newlyMet(look, more, wish), [0, 2]);
  assert.equal(firstUnmet(more, wish), -1);
  assert.ok(wishProgress(more, wish).done);
  assert.deepEqual(newlyMet(more, look, wish), []);
});

test('extra accessories never spoil a wish', () => {
  const wish = WISHES.find((item) => item.id === 'w19');
  const look = wear({ ...STARTER, extras: ['bow', 'glasses', 'socks'] }, wishAsks(wish));
  assert.ok(wishProgress(look, wish).done);
});

test('the next wish follows the book and then replays at random', () => {
  assert.equal(nextWishId([]), 'w01');
  assert.equal(nextWishId(['w01', 'w02']), 'w03');
  assert.equal(nextWishId(['w02']), 'w01');
  assert.equal(nextWishId(WISHES.map((wish) => wish.id)), null);
  const rng = () => 0;
  assert.equal(replayWishId(rng, 'w01'), 'w02');
  assert.equal(replayWishId(() => 0.999, 'w24'), 'w23');
  for (let i = 0; i < 50; i += 1) assert.notEqual(replayWishId(Math.random, 'w07'), 'w07');
});

test('a friend who is called never finds her wish already granted', () => {
  const rng = seeded(11);
  const ids = WISHES.map((wish) => wish.id);
  for (let i = 0; i < 2000; i += 1) {
    const look = randomLook(rng);
    const done = ids.filter(() => rng() < 0.5);
    const id = nextWishId(done, look);
    const left = WISHES.filter((wish) => !done.includes(wish.id));
    if (!left.length) {
      assert.equal(id, null);
      continue;
    }
    assert.ok(!done.includes(id), id);
    const granted = wishProgress(look, WISHES.find((wish) => wish.id === id)).done;
    if (granted) assert.ok(left.every((wish) => wishProgress(look, wish).done), id);
  }
});

test('the next friend skips wishes she already wears, in book order', () => {
  const look = wear(STARTER, [['wings', 'butterfly'], ['horn', 'star']]);
  assert.equal(nextWishId([], look), 'w03');
  assert.equal(nextWishId(['w03'], look), 'w04');
  const every = WISHES.slice(1).map((wish) => wish.id);
  assert.equal(nextWishId(every, look), 'w01', 'a lucky friend when nothing else is left');
});

test('replayed friends are not already granted and never come twice in a row', () => {
  const rng = seeded(5);
  for (let i = 0; i < 500; i += 1) {
    const look = randomLook(rng);
    const last = WISHES[Math.floor(rng() * WISHES.length)].id;
    const id = replayWishId(rng, last, look);
    assert.notEqual(id, last);
    assert.equal(wishProgress(look, WISHES.find((wish) => wish.id === id)).done, false, id);
  }
});

test('presents open one per four wishes', () => {
  assert.deepEqual(bonusUnlocked(0), []);
  assert.deepEqual(bonusUnlocked(3), []);
  assert.deepEqual(bonusUnlocked(4), ['maneStyle:buns']);
  assert.equal(bonusUnlocked(23).length, 5);
  assert.equal(bonusUnlocked(24).length, 6);
  assert.equal(bonusUnlocked(99).length, 6);
  assert.deepEqual(bonusUnlocked('junk'), []);
});

test('friends move in once each, in the order they came to stay', () => {
  assert.deepEqual(residents([]), []);
  assert.deepEqual(residents(['w02', 'w01', 'w10', 'nope']), ['star', 'butterfly']);
  assert.equal(residents(WISHES.map((wish) => wish.id)).length, FRIENDS.length);
});

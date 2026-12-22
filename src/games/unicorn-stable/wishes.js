import { BONUS_ORDER, LOOK_KEYS } from './looks.js';

/**
 * Friends visit with a picture wish. An ask is [category, optionId]; for
 * 'extras' it means "wear this one". Copy-my-picture wishes carry a whole look.
 * Each friend hints at its wish (the moon friend wants moon things).
 */
export const WISH_PAGES = [
  {
    id: 'one',
    ribbon: '#c98a6a',
    wishes: [
      { id: 'w01', friend: 'butterfly', asks: [['wings', 'butterfly']] },
      { id: 'w02', friend: 'star', asks: [['horn', 'star']] },
      { id: 'w03', friend: 'rainbow', asks: [['maneColor', 'rainbow']] },
      { id: 'w04', friend: 'moon', asks: [['stable', 'moon']] },
      { id: 'w05', friend: 'cupcake', asks: [['coat', 'pink']] },
      { id: 'w06', friend: 'heart', asks: [['extras', 'glasses']] },
    ],
  },
  {
    id: 'two',
    ribbon: '#9db08f',
    wishes: [
      { id: 'w07', friend: 'flower', asks: [['stable', 'garden'], ['extras', 'garland']] },
      { id: 'w08', friend: 'moon', asks: [['cutie', 'moon'], ['maneColor', 'violet']] },
      { id: 'w09', friend: 'unicorn', asks: [['maneStyle', 'curl'], ['horn', 'crystal']] },
      { id: 'w10', friend: 'star', asks: [['wings', 'star'], ['extras', 'crown']] },
      { id: 'w11', friend: 'butterfly', asks: [['coat', 'sky'], ['cutie', 'flower']] },
      { id: 'w12', friend: 'cupcake', asks: [['maneStyle', 'fluff'], ['stable', 'parlor']] },
    ],
  },
  {
    id: 'three',
    ribbon: '#d4a857',
    wishes: [
      { id: 'w13', friend: 'rainbow', asks: [['cutie', 'rainbow'], ['wings', 'cloud'], ['stable', 'cloud']] },
      { id: 'w14', friend: 'heart', asks: [['horn', 'heart'], ['coat', 'rose'], ['extras', 'necklace']] },
      { id: 'w15', friend: 'flower', asks: [['maneStyle', 'braid'], ['maneColor', 'mint'], ['horn', 'rose']] },
      { id: 'w16', friend: 'moon', asks: [['horn', 'moon'], ['extras', 'cape'], ['wings', 'fairy']] },
      { id: 'w17', friend: 'star', asks: [['cutie', 'stars'], ['maneColor', 'gold'], ['stable', 'snow']] },
      { id: 'w18', friend: 'cupcake', asks: [['horn', 'candy'], ['extras', 'socks'], ['coat', 'peach']] },
    ],
  },
  {
    id: 'twin',
    ribbon: '#93aab7',
    wishes: [
      {
        id: 'w19',
        friend: 'unicorn',
        look: { coat: 'lilac', maneColor: 'gold', maneStyle: 'fluff', horn: 'crystal', wings: 'cloud', cutie: 'moon', stable: 'moon', extras: ['crown'] },
      },
      {
        id: 'w20',
        friend: 'heart',
        look: { coat: 'rose', maneColor: 'pink', maneStyle: 'curl', horn: 'heart', wings: 'heart', cutie: 'heart', stable: 'parlor', extras: ['necklace'] },
      },
      {
        id: 'w21',
        friend: 'flower',
        look: { coat: 'mint', maneColor: 'coral', maneStyle: 'braid', horn: 'rose', wings: 'butterfly', cutie: 'flower', stable: 'garden', extras: ['garland'] },
      },
      {
        id: 'w22',
        friend: 'star',
        look: { coat: 'butter', maneColor: 'periwinkle', maneStyle: 'pigtails', horn: 'star', wings: 'star', cutie: 'stars', stable: 'cloud', extras: ['glasses'] },
      },
      {
        id: 'w23',
        friend: 'moon',
        look: { coat: 'sky', maneColor: 'aqua', maneStyle: 'flow', horn: 'moon', wings: 'fairy', cutie: 'comet', stable: 'snow', extras: ['cape', 'socks'] },
      },
      {
        id: 'w24',
        friend: 'rainbow',
        look: { coat: 'peach', maneColor: 'rainbow', maneStyle: 'pigtails', horn: 'candy', wings: 'cloud', cutie: 'rainbow', stable: 'day', extras: ['bow', 'socks'] },
      },
    ],
  },
];

export const WISHES = WISH_PAGES.flatMap((page) => page.wishes.map((wish) => ({ ...wish, page: page.id })));

export const WISHES_PER_PRESENT = 4;

export function findWish(id) {
  return WISHES.find((wish) => wish.id === id) || null;
}

export function wishAsks(wish) {
  if (wish.asks) return wish.asks;
  return [
    ...LOOK_KEYS.map((cat) => [cat, wish.look[cat]]),
    ...wish.look.extras.map((id) => ['extras', id]),
  ];
}

export function askMet(look, [cat, id]) {
  if (cat === 'extras') return Array.isArray(look.extras) && look.extras.includes(id);
  return look[cat] === id;
}

export function wishProgress(look, wish) {
  const met = wishAsks(wish).map((ask) => askMet(look, ask));
  const count = met.filter(Boolean).length;
  return { met, count, total: met.length, done: count === met.length };
}

/** Indices of asks that were not met before and are met now. */
export function newlyMet(prev, next, wish) {
  const before = wishProgress(prev, wish).met;
  const after = wishProgress(next, wish).met;
  return after.flatMap((on, index) => (on && !before[index] ? [index] : []));
}

export function firstUnmet(look, wish) {
  return wishProgress(look, wish).met.indexOf(false);
}

/**
 * The next wish in book order that is not done yet, or null when all are.
 * With her look, it skips friends whose wish she already wears, so the one
 * who comes always wants something new. If she already wears every wish
 * that is left, the first one comes anyway (a lucky friend).
 */
export function nextWishId(doneIds, look = null) {
  const done = new Set(doneIds);
  const left = WISHES.filter((item) => !done.has(item.id));
  if (!left.length) return null;
  const wish = (look && left.find((item) => !wishProgress(look, item).done)) || left[0];
  return wish.id;
}

/**
 * Once every wish is done, friends come back at random: never the one who
 * just left, and with her look, not one whose wish she already wears.
 */
export function replayWishId(rng = Math.random, lastId = null, look = null) {
  const others = WISHES.filter((wish) => wish.id !== lastId);
  const fresh = look ? others.filter((wish) => !wishProgress(look, wish).done) : others;
  const pool = fresh.length ? fresh : others;
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))].id;
}

export function bonusUnlocked(doneCount) {
  const count = Math.max(0, Math.floor((Number(doneCount) || 0) / WISHES_PER_PRESENT));
  return BONUS_ORDER.slice(0, count);
}

/** Friends who moved into the stable, in the order they first came to stay. */
export function residents(doneIds) {
  const friends = [];
  for (const id of doneIds) {
    const wish = findWish(id);
    if (wish && !friends.includes(wish.friend)) friends.push(wish.friend);
  }
  return friends;
}

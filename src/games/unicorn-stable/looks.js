import { KEY_ICONS, OPTION_ICONS } from './icons.js';

export const COATS = [
  { id: 'cream', label: 'Cream coat', base: '#fff6ee', shade: '#E4D0B4', deep: '#C9A77C', blush: '#E8B89A', hoof: '#5E4632' },
  { id: 'pink', label: 'Pink coat', base: '#ffb7d8', shade: '#ff97c4', deep: '#f27aaa', blush: '#ff8eb8', hoof: '#e888b0' },
  { id: 'lilac', label: 'Lilac coat', base: '#e6d0ff', shade: '#d2b4f4', deep: '#b894e2', blush: '#f3b4d6', hoof: '#c9a4e4' },
  { id: 'sky', label: 'Sky coat', base: '#c5e6ff', shade: '#a6d4f8', deep: '#7eb8e4', blush: '#ffc0d6', hoof: '#8eb8dc' },
  { id: 'peach', label: 'Peach coat', base: '#ffd2b6', shade: '#ffb892', deep: '#f09978', blush: '#ffb0c6', hoof: '#e4a484' },
  { id: 'mint', label: 'Mint coat', base: '#c9f6e4', shade: '#a4e8d0', deep: '#74d0b4', blush: '#ffc0d8', hoof: '#7eceb8' },
  { id: 'butter', label: 'Butter coat', base: '#ffe7ae', shade: '#ffd27c', deep: '#f0b85c', blush: '#ffb6ce', hoof: '#e0b268' },
  { id: 'rose', label: 'Rose coat', base: '#ff9eb8', shade: '#ff7ea2', deep: '#e85d86', blush: '#ffd0e0', hoof: '#de7090' },
];

export const MANES = [
  { id: 'pink', label: 'Pink mane', a: '#D46A8C', b: '#E59AB4', c: '#F6D5E0', preview: '#E07A9A' },
  { id: 'violet', label: 'Violet mane', a: '#b07cff', b: '#d2b0ff', c: '#ead6ff', preview: '#c79bff' },
  { id: 'gold', label: 'Gold mane', a: '#f0a83a', b: '#ffd56a', c: '#fff0b8', preview: '#ffd56a' },
  { id: 'aqua', label: 'Aqua mane', a: '#3ec4d4', b: '#7ee0ea', c: '#d4f8ff', preview: '#7ee0ea' },
  {
    id: 'rainbow',
    label: 'Rainbow mane',
    rainbow: true,
    a: '#ff8ec8',
    b: '#ffe07a',
    c: '#b7f0d8',
    preview: 'linear-gradient(180deg,#ff8ec8,#ffe07a 40%,#7ddec0 62%,#8ec8ff 80%,#d7b0ff)',
  },
  { id: 'coral', label: 'Coral mane', a: '#ff6d6a', b: '#ff9d8a', c: '#ffd0c4', preview: '#ff8d7a' },
  { id: 'periwinkle', label: 'Periwinkle mane', a: '#6d7dff', b: '#9aabff', c: '#d5dcff', preview: '#8ea0ff' },
  { id: 'mint', label: 'Mint mane', a: '#3dbe96', b: '#7ee0b8', c: '#d8ffe8', preview: '#7ee0b8' },
];

export const MANE_STYLES = [
  { id: 'flow', label: 'Long mane' },
  { id: 'curl', label: 'Curly mane' },
  { id: 'braid', label: 'Braided mane' },
  { id: 'fluff', label: 'Fluffy mane' },
  { id: 'pigtails', label: 'Pigtails' },
  { id: 'buns', label: 'Star buns', bonus: true },
];

export const HORNS = [
  { id: 'gold', label: 'Gold horn' },
  { id: 'crystal', label: 'Crystal horn' },
  { id: 'heart', label: 'Heart horn' },
  { id: 'rose', label: 'Rose horn' },
  { id: 'star', label: 'Star horn' },
  { id: 'candy', label: 'Candy horn' },
  { id: 'moon', label: 'Moon horn' },
  { id: 'rainbow', label: 'Rainbow horn', bonus: true },
];

export const WINGS = [
  { id: 'none', label: 'No wings' },
  { id: 'feather', label: 'Feather wings' },
  { id: 'butterfly', label: 'Butterfly wings' },
  { id: 'cloud', label: 'Cloud wings' },
  { id: 'fairy', label: 'Slender wings' },
  { id: 'heart', label: 'Heart wings' },
  { id: 'star', label: 'Star wings' },
  { id: 'rainbow', label: 'Rainbow wings', bonus: true },
];

export const CUTIES = [
  { id: 'heart', label: 'Heart mark' },
  { id: 'stars', label: 'Star mark' },
  { id: 'comet', label: 'Comet mark' },
  { id: 'flower', label: 'Flower mark' },
  { id: 'moon', label: 'Moon mark' },
  { id: 'gem', label: 'Gem mark' },
  { id: 'rainbow', label: 'Rainbow mark' },
  { id: 'cupcake', label: 'Cupcake mark', bonus: true },
];

export const STABLES = [
  { id: 'day', label: 'Cozy stable', swatch: 'linear-gradient(180deg,#F5EFE4,#E6D5B8)', glow: 'rgba(245, 239, 228, 0.72)' },
  { id: 'moon', label: 'Moon stable', swatch: 'linear-gradient(180deg,#5E4632,#C9A77C)', glow: 'rgba(212, 168, 87, 0.28)' },
  { id: 'garden', label: 'Garden doors', swatch: 'linear-gradient(180deg,#F5EFE4,#9DB08F)', glow: 'rgba(157, 176, 143, 0.35)' },
  { id: 'parlor', label: 'Quiet parlor', swatch: 'linear-gradient(180deg,#F5EFE4,#E6D5B8 60%,#C9A77C)', glow: 'rgba(245, 239, 228, 0.7)' },
  { id: 'cloud', label: 'Cloud castle', swatch: 'linear-gradient(180deg,#F5EFE4,#93AAB7)', glow: 'rgba(147, 170, 183, 0.35)' },
  { id: 'snow', label: 'Snowy barn', swatch: 'linear-gradient(180deg,#93AAB7,#F5EFE4)', glow: 'rgba(212, 168, 87, 0.3)' },
  { id: 'beach', label: 'Seashell cove', swatch: 'linear-gradient(180deg,#F5EFE4,#93AAB7 55%,#E6D5B8)', glow: 'rgba(245, 239, 228, 0.55)', bonus: true },
];

export const EXTRAS = [
  { id: 'crown', label: 'Crown' },
  { id: 'bow', label: 'Bows' },
  { id: 'garland', label: 'Flower garland' },
  { id: 'necklace', label: 'Necklace' },
  { id: 'socks', label: 'Striped socks' },
  { id: 'glasses', label: 'Heart glasses' },
  { id: 'cape', label: 'Cape' },
  { id: 'dapples', label: 'Star dapples', bonus: true },
];

export const LISTS = {
  coat: COATS,
  maneColor: MANES,
  maneStyle: MANE_STYLES,
  horn: HORNS,
  wings: WINGS,
  cutie: CUTIES,
  stable: STABLES,
  extras: EXTRAS,
};

/** Categories where she wears exactly one option. Extras are the multi-select one. */
export const LOOK_KEYS = ['coat', 'maneColor', 'maneStyle', 'horn', 'wings', 'cutie', 'stable'];

/** Presents, opened one per four wishes, in this order. */
export const BONUS_ORDER = [
  'maneStyle:buns',
  'horn:rainbow',
  'wings:rainbow',
  'cutie:cupcake',
  'stable:beach',
  'extras:dapples',
];

export const STARTER = Object.freeze({
  coat: 'cream',
  maneColor: 'pink',
  maneStyle: 'flow',
  horn: 'gold',
  wings: 'feather',
  cutie: 'heart',
  stable: 'day',
  extras: Object.freeze(['bow']),
});

export function bonusKey(cat, id) {
  return `${cat}:${id}`;
}

export function findOption(cat, id) {
  const list = LISTS[cat];
  if (!list) return null;
  return list.find((item) => item.id === id) || null;
}

export function isAvailable(cat, id, unlocked = new Set()) {
  const item = findOption(cat, id);
  if (!item) return false;
  return !item.bonus || unlocked.has(bonusKey(cat, id));
}

export function availableOptions(cat, unlocked = new Set()) {
  return (LISTS[cat] || []).filter((item) => !item.bonus || unlocked.has(bonusKey(cat, item.id)));
}

export function copyLook(look) {
  return { ...look, extras: [...look.extras] };
}

/** Known extras, once each, in list order. */
export function tidyExtras(ids) {
  const wanted = new Set(ids);
  return EXTRAS.filter((item) => wanted.has(item.id)).map((item) => item.id);
}

export function changedCategories(a, b) {
  return LOOK_KEYS.filter((cat) => a[cat] !== b[cat]);
}

export function sameLook(a, b) {
  if (!a || !b) return false;
  if (changedCategories(a, b).length) return false;
  const x = tidyExtras(a.extras || []);
  const y = tidyExtras(b.extras || []);
  return x.length === y.length && x.every((id, index) => id === y[index]);
}

/** The CSS custom properties that paint her coat and mane. */
export function lookPaint(look) {
  const coat = findOption('coat', look.coat) || COATS[0];
  const mane = findOption('maneColor', look.maneColor) || MANES[0];
  return {
    vars: {
      '--coat': coat.base,
      '--coat-shade': coat.shade,
      '--coat-deep': coat.deep,
      '--blush': coat.blush,
      '--hoof': coat.hoof,
      '--mane': mane.a,
      '--mane-mid': mane.b,
      '--mane-light': mane.c,
    },
    rainbow: Boolean(mane.rainbow),
  };
}

function optionFace(cat, item) {
  const face = { id: item.id, label: item.label, bonus: Boolean(item.bonus) };
  if (cat === 'coat') face.swatch = item.base;
  else if (cat === 'maneColor') face.swatch = item.preview;
  else if (cat === 'stable') {
    face.swatch = item.swatch;
    face.mini = OPTION_ICONS.stable[item.id];
  } else face.icon = OPTION_ICONS[cat][item.id];
  return face;
}

const PICKER_INFO = [
  { id: 'coat', label: 'Coat color', preview: 'coat' },
  { id: 'maneColor', label: 'Mane color', preview: 'mane' },
  { id: 'maneStyle', label: 'Mane style' },
  { id: 'horn', label: 'Horn' },
  { id: 'wings', label: 'Wings' },
  { id: 'cutie', label: 'Mark' },
  { id: 'stable', label: 'Stable' },
  { id: 'extras', label: 'Extras', multi: true },
];

export const PICKERS = PICKER_INFO.map((info) => ({
  ...info,
  multi: Boolean(info.multi),
  icon: info.preview ? '' : KEY_ICONS[info.id],
  options: LISTS[info.id].map((item) => optionFace(info.id, item)),
}));

export function pickerFor(cat) {
  return PICKERS.find((picker) => picker.id === cat) || PICKERS[0];
}

/** The picture for one option, away from its picker (wish chips, book badges). */
export function optionFaceFor(cat, id) {
  const picker = pickerFor(cat);
  return picker.options.find((opt) => opt.id === id) || null;
}

/**
 * A fresh look for the Surprise wand. It wears at most two extras, skips
 * presents that are still wrapped, and with `prev` it changes at least
 * three of the seven single-choice categories so every tap is a new unicorn.
 */
export function randomLook(rng = Math.random, { prev = null, unlocked = new Set() } = {}) {
  const pick = (items) => items[Math.min(items.length - 1, Math.floor(rng() * items.length))];
  const look = {};
  for (const cat of LOOK_KEYS) look[cat] = pick(availableOptions(cat, unlocked)).id;

  const roll = rng();
  const count = roll < 0.25 ? 0 : roll < 0.7 ? 1 : 2;
  const pool = availableOptions('extras', unlocked).map((item) => item.id);
  const extras = [];
  while (extras.length < count && pool.length) {
    const index = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
    extras.push(pool.splice(index, 1)[0]);
  }
  look.extras = tidyExtras(extras);

  if (prev) {
    for (let guard = 0; guard < LOOK_KEYS.length && changedCategories(prev, look).length < 3; guard += 1) {
      const same = LOOK_KEYS.filter((cat) => look[cat] === prev[cat]);
      const cat = pick(same);
      const others = availableOptions(cat, unlocked).filter((item) => item.id !== prev[cat]);
      if (others.length) look[cat] = pick(others).id;
    }
  }
  return look;
}

// What Plum can wear (free play). Ids are the old dress-up ids, so an old saved look still fits. Everything is open from the start.
export const COATS = [
  { id: 'cream', label: 'Cream coat', base: '#FFF1DA' },
  { id: 'pink', label: 'Pink coat', base: '#F29BBE' },
  { id: 'lilac', label: 'Lilac coat', base: '#C9B0EC' },
  { id: 'sky', label: 'Sky coat', base: '#A9D3F0' },
  { id: 'peach', label: 'Peach coat', base: '#F9C4A2' },
  { id: 'mint', label: 'Mint coat', base: '#B5E3C2' },
  { id: 'butter', label: 'Butter coat', base: '#F6DE94' },
  { id: 'rose', label: 'Rose coat', base: '#E8688F' },
];
export const MANES = [
  { id: 'pink', label: 'Pink mane', threads: ['#D46A8C', '#E59AB4'] },
  { id: 'violet', label: 'Violet mane', threads: ['#8E63D2', '#B79AE3'] },
  { id: 'gold', label: 'Gold mane', threads: ['#F2B31F', '#FFD966'] },
  { id: 'aqua', label: 'Aqua mane', threads: ['#1F9AA6', '#7FD3D8'] },
  { id: 'rainbow', label: 'Rainbow mane', threads: ['#D83C78', '#F2B31F', '#1F9AA6', '#B79AE3'] },
  { id: 'coral', label: 'Coral mane', threads: ['#F2685F', '#FF9D8A'] },
  { id: 'periwinkle', label: 'Periwinkle mane', threads: ['#5F6FE0', '#9AABFF'] },
  { id: 'mint', label: 'Mint mane', threads: ['#3DBE96', '#7EE0B8'] },
];
export const MANE_STYLES = [
  { id: 'flow', label: 'Long mane' }, { id: 'curl', label: 'Curly mane' }, { id: 'braid', label: 'Braided mane' },
  { id: 'fluff', label: 'Fluffy mane' }, { id: 'pigtails', label: 'Pigtails' }, { id: 'buns', label: 'Star buns' },
];
export const HORNS = [
  { id: 'gold', label: 'Gold horn', color: '#F2B31F' }, { id: 'crystal', label: 'Crystal horn', color: '#CFEFF5' }, { id: 'heart', label: 'Heart horn', color: '#F06A9B' },
  { id: 'rose', label: 'Rose horn', color: '#E8688F' }, { id: 'star', label: 'Star horn', color: '#FFD966' }, { id: 'candy', label: 'Candy horn', color: '#FFFFFF' },
  { id: 'moon', label: 'Moon horn', color: '#DCCBF6' }, { id: 'rainbow', label: 'Rainbow horn', color: '#B79AE3' },
];
export const WINGS = [
  { id: 'none', label: 'No wings' }, { id: 'feather', label: 'Feather wings' }, { id: 'butterfly', label: 'Butterfly wings' }, { id: 'cloud', label: 'Cloud wings' },
  { id: 'fairy', label: 'Slender wings' }, { id: 'heart', label: 'Heart wings' }, { id: 'star', label: 'Star wings' }, { id: 'rainbow', label: 'Rainbow wings' },
];
export const CUTIES = [
  { id: 'heart', label: 'Heart mark' }, { id: 'stars', label: 'Star mark' }, { id: 'comet', label: 'Comet mark' }, { id: 'flower', label: 'Flower mark' },
  { id: 'moon', label: 'Moon mark' }, { id: 'gem', label: 'Gem mark' }, { id: 'rainbow', label: 'Rainbow mark' }, { id: 'cupcake', label: 'Cupcake mark' },
];
export const EXTRAS = [
  { id: 'crown', label: 'Crown' }, { id: 'bow', label: 'Bows' }, { id: 'garland', label: 'Flower garland' }, { id: 'necklace', label: 'Necklace' },
  { id: 'socks', label: 'Striped socks' }, { id: 'glasses', label: 'Heart glasses' }, { id: 'cape', label: 'Cape' }, { id: 'dapples', label: 'Star dapples' },
];
export const LISTS = { coat: COATS, maneColor: MANES, maneStyle: MANE_STYLES, horn: HORNS, wings: WINGS, cutie: CUTIES, extras: EXTRAS };
/** The categories where she wears exactly one option; extras may be several. */
export const LOOK_KEYS = ['coat', 'maneColor', 'maneStyle', 'horn', 'wings', 'cutie'];
export const STARTER = Object.freeze({ coat: 'cream', maneColor: 'pink', maneStyle: 'flow', horn: 'gold', wings: 'feather', cutie: 'heart', extras: Object.freeze(['bow']) });

export const findOption = (cat, id) => (LISTS[cat] || []).find((o) => o.id === id) || null;
export const tidyExtras = (list) => EXTRAS.map((e) => e.id).filter((id) => list.includes(id));
export const copyLook = (look) => ({ ...look, extras: [...(look.extras || [])] });
export function sameLook(a, b) { return LOOK_KEYS.every((k) => a[k] === b[k]) && tidyExtras(a.extras || []).join() === tidyExtras(b.extras || []).join(); }
export function randomLook(rand = Math.random) {
  const look = {}; for (const k of LOOK_KEYS) look[k] = LISTS[k][Math.floor(rand() * LISTS[k].length)].id;
  look.extras = EXTRAS.filter(() => rand() < 0.3).map((e) => e.id); return look;
}
/** A look as plain ids, safe to JSON. */
export function encodeLook(look) { const o = {}; for (const k of LOOK_KEYS) o[k] = look[k]; o.extras = tidyExtras(look.extras || []); return o; }
/** Reads a saved look: an unknown id falls back to the starter for that category. Old ids all still exist. */
export function decodeLook(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return copyLook(STARTER);
  const look = {};
  for (const k of LOOK_KEYS) look[k] = typeof raw[k] === 'string' && findOption(k, raw[k]) ? raw[k] : STARTER[k];
  look.extras = tidyExtras(Array.isArray(raw.extras) ? raw.extras.filter((id) => typeof id === 'string') : []);
  return look;
}
/** Plum's spec inputs for the unicorn art. */
export function lookSpec(look) {
  const coat = findOption('coat', look.coat) || COATS[0]; const mane = findOption('maneColor', look.maneColor) || MANES[0]; const horn = findOption('horn', look.horn) || HORNS[0];
  return { coatBase: coat.base, hornColor: horn.color, mane: mane.threads, extras: look.extras || [], look };
}

import { CAST } from '../../cast.js';
import { findOption } from './looks.js';

/**
 * The people who visit the stable. Audrey is the child dressing the pony,
 * so she speaks the quiet "just right" and the visitors are everyone else.
 */
export const HOSTS = Object.freeze({
  butterfly: 'mia',
  star: 'luke',
  heart: 'mommy',
  cupcake: 'daddy',
  rainbow: 'olivia',
  flower: 'bella',
  moon: 'hugh',
  unicorn: 'tristan',
});

export function hostOf(friend) {
  return HOSTS[friend] || 'mia';
}

export function hostName(friend) {
  return CAST[hostOf(friend)]?.name || 'Mia';
}

/** One short line. Speech never gates the picture. */
export function wishLine(wish) {
  const name = hostName(wish?.friend);
  if (!wish) return `${name} is here.`;
  if (wish.look) return `${name} brought a picture.`;
  const bits = (wish.asks || []).map(([cat, id]) => findOption(cat, id)?.label || 'a new piece');
  if (bits.length <= 1) return `${name} wishes for ${bits[0] || 'something new'}.`;
  if (bits.length === 2) return `${name} wishes for ${bits[0]} and ${bits[1]}.`;
  return `${name} wishes for ${bits[0]}, ${bits[1]}, and ${bits[2]}.`;
}

export const DONE_LINE = 'Just right.';

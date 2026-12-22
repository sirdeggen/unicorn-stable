import {
  BONUS_ORDER,
  LOOK_KEYS,
  STARTER,
  copyLook,
  isAvailable,
  sameLook,
  tidyExtras,
} from './looks.js';
import { WISHES, bonusUnlocked } from './wishes.js';

export const STORAGE_KEY = 'sparkle-games:unicorn-stable';
export const ALBUM_MAX = 12;

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** A look as plain ids, safe to JSON. */
export function encodeLook(look) {
  const out = {};
  for (const cat of LOOK_KEYS) out[cat] = look[cat];
  out.extras = tidyExtras(look.extras || []);
  return out;
}

/**
 * Reads a saved look. Unknown ids, and presents that are still wrapped, fall
 * back to the starter choice for that category, so a save never breaks her.
 */
export function decodeLook(raw, unlocked = new Set()) {
  if (!isRecord(raw)) return copyLook(STARTER);
  const look = {};
  for (const cat of LOOK_KEYS) {
    const id = raw[cat];
    look[cat] = typeof id === 'string' && isAvailable(cat, id, unlocked) ? id : STARTER[cat];
  }
  const extras = Array.isArray(raw.extras) ? raw.extras : [];
  look.extras = tidyExtras(extras.filter((id) => typeof id === 'string' && isAvailable('extras', id, unlocked)));
  return look;
}

export function isNewPhoto(album, look) {
  return !(album.length && sameLook(album[0], look));
}

/** Newest photo first. Re-taking an older look moves it to the front. */
export function addPhoto(album, look, max = ALBUM_MAX) {
  const photo = encodeLook(look);
  return [photo, ...album.filter((item) => !sameLook(item, photo))].slice(0, max);
}

export function emptySave() {
  return { v: 1, look: copyLook(STARTER), album: [], wishes: [], seen: [] };
}

export function sanitizeSave(raw) {
  if (!isRecord(raw)) return emptySave();
  const known = new Set(WISHES.map((wish) => wish.id));
  const wishes = [];
  for (const id of Array.isArray(raw.wishes) ? raw.wishes : []) {
    if (known.has(id) && !wishes.includes(id)) wishes.push(id);
  }
  const unlocked = new Set(bonusUnlocked(wishes.length));
  const look = decodeLook(raw.look, unlocked);
  let album = [];
  for (const item of Array.isArray(raw.album) ? raw.album : []) {
    if (!isRecord(item) || album.length >= ALBUM_MAX) continue;
    const photo = decodeLook(item, unlocked);
    if (!album.some((other) => sameLook(other, photo))) album = [...album, photo];
  }
  const seen = [];
  for (const key of Array.isArray(raw.seen) ? raw.seen : []) {
    if (BONUS_ORDER.includes(key) && unlocked.has(key) && !seen.includes(key)) seen.push(key);
  }
  return { v: 1, look, album, wishes, seen };
}

export function encodeSave({ look, album, wishes, seen }) {
  return {
    v: 1,
    look: encodeLook(look),
    album: album.map(encodeLook),
    wishes: [...wishes],
    seen: [...seen],
  };
}

import assert from 'node:assert/strict';
import test from 'node:test';
import { STARTER, sameLook } from '../src/games/unicorn-stable/looks.js';
import {
  ALBUM_MAX,
  STORAGE_KEY,
  addPhoto,
  decodeLook,
  emptySave,
  encodeLook,
  encodeSave,
  isNewPhoto,
  sanitizeSave,
} from '../src/games/unicorn-stable/save.js';
import { WISHES } from '../src/games/unicorn-stable/wishes.js';

const LOOK = {
  coat: 'mint',
  maneColor: 'rainbow',
  maneStyle: 'pigtails',
  horn: 'candy',
  wings: 'star',
  cutie: 'gem',
  stable: 'snow',
  extras: ['cape', 'crown'],
};

test('the save lives under the shared key pattern', () => {
  assert.equal(STORAGE_KEY, 'sparkle-games:unicorn-stable');
});

test('a look survives a trip through JSON as ids', () => {
  const stored = JSON.parse(JSON.stringify(encodeLook(LOOK)));
  assert.deepEqual(stored.extras, ['crown', 'cape']);
  assert.ok(Object.values(stored).every((value) => typeof value === 'string' || Array.isArray(value)));
  assert.ok(sameLook(decodeLook(stored), LOOK));
});

test('garbage saves fall back to the starter look', () => {
  for (const raw of [null, undefined, 7, 'pink', [], true]) {
    assert.ok(sameLook(decodeLook(raw), STARTER));
    assert.deepEqual(sanitizeSave(raw), emptySave());
  }
});

test('unknown ids fall back one category at a time', () => {
  const look = decodeLook({ ...LOOK, horn: 'banana', coat: 3, extras: ['crown', 'jetpack', 5, 'crown'] });
  assert.equal(look.horn, STARTER.horn);
  assert.equal(look.coat, STARTER.coat);
  assert.equal(look.maneStyle, 'pigtails');
  assert.deepEqual(look.extras, ['crown']);
  assert.deepEqual(decodeLook({ ...LOOK, extras: 'crown' }).extras, []);
});

test('presents stay wrapped in a save until enough wishes are done', () => {
  const raw = { ...LOOK, maneStyle: 'buns', horn: 'rainbow', extras: ['dapples', 'bow'] };
  const locked = decodeLook(raw);
  assert.equal(locked.maneStyle, STARTER.maneStyle);
  assert.equal(locked.horn, STARTER.horn);
  assert.deepEqual(locked.extras, ['bow']);
  const open = decodeLook(raw, new Set(['maneStyle:buns', 'horn:rainbow', 'extras:dapples']));
  assert.equal(open.maneStyle, 'buns');
  assert.equal(open.horn, 'rainbow');
  assert.deepEqual(open.extras, ['bow', 'dapples']);

  const eight = WISHES.slice(0, 8).map((wish) => wish.id);
  const save = sanitizeSave({ look: raw, wishes: eight, seen: ['maneStyle:buns', 'extras:dapples', 'junk'] });
  assert.equal(save.look.maneStyle, 'buns');
  assert.equal(save.look.horn, 'rainbow');
  assert.deepEqual(save.look.extras, ['bow']);
  assert.deepEqual(save.seen, ['maneStyle:buns']);
});

test('the album keeps the twelve newest photos and never twins', () => {
  let album = [];
  album = addPhoto(album, STARTER);
  assert.equal(isNewPhoto(album, STARTER), false);
  assert.equal(isNewPhoto(album, LOOK), true);
  album = addPhoto(album, LOOK);
  album = addPhoto(album, STARTER);
  assert.equal(album.length, 2);
  assert.ok(sameLook(album[0], STARTER));
  const coats = ['cream', 'pink', 'lilac', 'sky', 'peach', 'mint', 'butter', 'rose'];
  for (const coat of coats) {
    for (const horn of ['gold', 'star']) album = addPhoto(album, { ...LOOK, coat, horn });
  }
  assert.equal(album.length, ALBUM_MAX);
  assert.equal(album[0].coat, 'rose');
  assert.equal(album[0].horn, 'star');
});

test('a stored game reloads to the same state', () => {
  const state = {
    look: LOOK,
    album: [STARTER, LOOK],
    wishes: ['w03', 'w01', 'w02'],
    seen: [],
  };
  const reloaded = sanitizeSave(JSON.parse(JSON.stringify(encodeSave(state))));
  assert.ok(sameLook(reloaded.look, LOOK));
  assert.equal(reloaded.album.length, 2);
  assert.deepEqual(reloaded.wishes, ['w03', 'w01', 'w02']);
});

test('sanitizing drops unknown wishes, repeats and broken photos', () => {
  const photos = Array.from({ length: 20 }, (_, i) => ({ ...LOOK, coat: ['pink', 'sky', 'mint', 'rose', 'lilac'][i % 5], horn: ['gold', 'star', 'moon', 'heart'][i % 4] }));
  const save = sanitizeSave({
    look: 'nope',
    wishes: ['w01', 'w01', 'w99', 4, 'w05'],
    album: [null, 'x', ...photos],
    seen: 'all',
  });
  assert.deepEqual(save.wishes, ['w01', 'w05']);
  assert.ok(sameLook(save.look, STARTER));
  assert.equal(save.album.length, ALBUM_MAX);
  assert.deepEqual(save.seen, []);
  for (let i = 0; i < save.album.length; i += 1) {
    for (let j = i + 1; j < save.album.length; j += 1) assert.ok(!sameLook(save.album[i], save.album[j]));
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { BONUS_ORDER, PICKERS, STARTER, pickerFor } from '../src/games/unicorn-stable/looks.js';
import {
  albumHtml,
  bookHtml,
  cardHtml,
  faceHtml,
  keyHtml,
  optionHtml,
  residentHtml,
} from '../src/games/unicorn-stable/panels.js';
import { WISHES, findWish } from '../src/games/unicorn-stable/wishes.js';

const count = (html, pattern) => (html.match(pattern) || []).length;

test('coat and mane chips keep the shape of their keys', () => {
  assert.match(faceHtml('coat', 'mint'), /stable-preview coat/);
  assert.match(faceHtml('maneColor', 'rainbow'), /stable-preview mane.*linear-gradient/);
  assert.match(faceHtml('stable', 'snow'), /stable-swatch.*stable-mini/s);
  assert.match(faceHtml('horn', 'candy'), /^<svg/);
  assert.equal(faceHtml('horn', 'banana'), '');
});

test('every key and option is a big picture button', () => {
  for (const picker of PICKERS) {
    const key = keyHtml(picker);
    assert.match(key, new RegExp(`data-cat="${picker.id}"`));
    assert.match(key, /aria-label="[A-Z]/);
    for (const opt of picker.options) {
      const html = optionHtml(picker.id, opt);
      assert.match(html, new RegExp(`data-id="${opt.id}"`));
      assert.equal(html.includes('stable-toggle'), pickerFor(picker.id).multi);
    }
  }
  const wrapped = optionHtml('horn', pickerFor('horn').options.at(-1), { wrapped: true });
  assert.match(wrapped, /is-present/);
  assert.match(wrapped, /aria-label="Present"/);
});

test('a wish card shows one chip per ask, or the whole picture', () => {
  const three = cardHtml(findWish('w13'));
  assert.equal(count(three, /class="stable-chip"/g), 3);
  const twin = cardHtml(findWish('w23'));
  assert.equal(count(twin, /stable-chip is-picture/g), 1);
  assert.equal(count(twin, /class="stable-pip"/g), 9);
  assert.equal(count(twin, /class="stable-pip" data-ask="\d"><(svg|span)/g), 9, 'every marker has a picture');
  assert.match(twin, /viewBox="44 60 712 712"/);
});

test('the wish book shows every friend, stars and presents', () => {
  const html = bookHtml({
    doneIds: ['w01', 'w02', 'w03', 'w04'],
    currentId: 'w07',
    nextId: 'w05',
    unlocked: BONUS_ORDER.slice(0, 1),
  });
  assert.equal(count(html, /data-wish="/g), WISHES.length);
  assert.equal(count(html, /stable-book-wish is-done/g), 4);
  assert.equal(count(html, /is-next/g), 1);
  assert.equal(count(html, /is-current/g), 1);
  assert.equal(count(html, /data-present="/g), 6);
  assert.equal(count(html, /stable-present is-open/g), 1);
});

test('the album shows each photo, or a camera when empty', () => {
  assert.match(albumHtml([]), /stable-album-first/);
  const html = albumHtml([STARTER, { ...STARTER, horn: 'star' }]);
  assert.equal(count(html, /data-photo="/g), 2);
  assert.equal(count(html, /class="stable-uni stable-mini-uni"/g), 2);
});

test('residents stand on the stable floor with a big tap area', () => {
  const html = residentHtml('moon', 1);
  assert.match(html, /data-friend="moon"/);
  assert.match(html, /r="58"/);
});

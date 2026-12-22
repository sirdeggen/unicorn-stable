import assert from 'node:assert/strict';
import test from 'node:test';
import { PARTS, partAt } from '../src/games/unicorn-stable/parts.js';

test('a finger finds the part of the unicorn it touched', () => {
  const winged = { wings: 'feather' };
  assert.equal(partAt(400, 90, winged), 'horn');
  assert.equal(partAt(400, 190, winged), 'horn');
  assert.equal(partAt(400, 338, winged), 'nose');
  assert.equal(partAt(352, 268, winged), 'head');
  assert.equal(partAt(308, 160, winged), 'head');
  assert.equal(partAt(400, 540, winged), 'body');
  assert.equal(partAt(350, 660, winged), 'body');
  assert.equal(partAt(350, 745, winged), 'hoof');
  assert.equal(partAt(518, 745, winged), 'hoof');
  assert.equal(partAt(560, 360, { wings: 'none' }), 'mane');
  assert.equal(partAt(170, 640, winged), 'tail');
  assert.equal(partAt(720, 330, winged), 'wing');
  assert.equal(partAt(90, 400, winged), 'wing');
});

test('there is no wing to boop when she wears none', () => {
  assert.equal(partAt(720, 330, { wings: 'none' }), null);
  assert.equal(partAt(90, 400, {}), null);
  for (let x = 0; x <= 800; x += 20) {
    for (let y = 0; y <= 800; y += 20) {
      assert.notEqual(partAt(x, y, { wings: 'none' }), 'wing', `${x},${y}`);
    }
  }
});

test('empty corners and bad numbers are not part of her', () => {
  assert.equal(partAt(20, 20, { wings: 'feather' }), null);
  assert.equal(partAt(780, 790, { wings: 'feather' }), null);
  assert.equal(partAt(Number.NaN, 300), null);
  assert.equal(partAt(undefined, undefined), null);
});

test('every answer is a known part', () => {
  for (let x = -40; x <= 840; x += 16) {
    for (let y = -40; y <= 840; y += 16) {
      const part = partAt(x, y, { wings: 'butterfly' });
      assert.ok(part === null || PARTS.includes(part), `${x},${y} gave ${part}`);
    }
  }
});

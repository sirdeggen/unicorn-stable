import test from 'node:test';
import assert from 'node:assert/strict';
import { along, blanket, button, circlePts, defs, felt, hash, length, pinked, rng, running, sample, smooth, stadium } from '../src/games/unicorn-stable/art/felt.js';
import { C, INK, LETTER, SKY, contrast, mix } from '../src/games/unicorn-stable/art/palette.js';

test('felt: pinked and stadium paths close; smooth and sample agree on a square', () => {
  assert.match(pinked(100, 50, 9), /^M0 0.*Z$/);
  assert.ok(pinked(100, 50, 9).split('L').length > 20);
  assert.match(stadium(200, 80), /Z$/);
  const sq = [[0, 0], [100, 0], [100, 100], [0, 100]];
  assert.ok(smooth(sq).endsWith('Z') && smooth(sq, false).indexOf('Z') < 0);
  const dense = sample(sq, true, 8);
  assert.equal(dense.length, 32);
  assert.ok(length(dense, true) > 380 && length(dense, true) < 440);
});

test('felt: blanket stitch makes one stitch per gap along a known length', () => {
  const line = [[0, 0], [200, 0]];
  assert.equal(along(line, 10).length, 21);
  assert.equal(along(line, 10, false)[3].x, 30);
  const svg = blanket(line, '#fff', { gap: 10, closed: false });
  assert.equal((svg.match(/M[\d.\- ]+L/g) || []).length >= 21, true);
  assert.match(running('M0 0L10 0', '#fff'), /stroke-dasharray/);
  assert.match(button(10, 10, 12, C.marigold.base), /circle/);
});

test('felt: seeded random numbers and hashes are deterministic', () => {
  const a = rng(7); const b = rng(7);
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
  assert.equal(hash('thimble'), hash('thimble')); assert.notEqual(hash('thimble'), hash('clover'));
  assert.equal(felt(circlePts(0, 0, 10), '#fff', { seed: 3 }), felt(circlePts(0, 0, 10), '#fff', { seed: 3 }));
  assert.ok(defs().includes('id="felt"') && defs().includes('satin-R'));
});

test('palette: all hexes are valid, the sky has three stops per day, ink on cream is readable', () => {
  const hex = /^#[0-9A-Fa-f]{6}$/;
  for (const v of Object.values(C)) for (const h of Object.values(v)) assert.match(h, hex);
  for (const v of Object.values(LETTER)) assert.match(v.base, hex);
  for (let d = 1; d <= 6; d++) { assert.equal(SKY[d].stops.length, 3); SKY[d].stops.forEach((s) => assert.match(s, hex)); }
  assert.ok(contrast(INK, C.cream.base) >= 7);
  assert.match(mix('#000000', '#ffffff', 0.5), /^#80/);
});

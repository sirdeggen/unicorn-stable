// Things the second review round turned up: the care hint follows the board, a rest keeps the apples where she put them,
// the new art builds without holes, and the open sky and walls have their quiet life.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARE_CARDS, CARE_TRY, PUZZLES } from '../src/games/unicorn-stable/lines.js';
import { CARE } from '../src/games/unicorn-stable/puzzles/data.js';
import { apples } from '../src/games/unicorn-stable/puzzles/apples.js';
import { APPLES } from '../src/games/unicorn-stable/puzzles/data.js';
import { pail, cubbyItem } from '../src/games/unicorn-stable/art/props.js';
import { decor } from '../src/games/unicorn-stable/art/decor.js';
import { buildView, VIEW_NAMES, size } from '../src/games/unicorn-stable/art/sets.js';
import { POSES, personParts } from '../src/games/unicorn-stable/art/people.js';
import { targetFor } from '../src/games/unicorn-stable/rig.js';
import { C } from '../src/games/unicorn-stable/art/palette.js';

test('care hints: every card a care puzzle uses has a spoken "try" line, and the last rung never recites the answer', () => {
  for (const p of CARE) for (const c of p.cards) { assert.ok(CARE_CARDS[c], c); assert.ok(CARE_TRY[c], `no try line for ${c}`); }
  for (const id of ['c1-hello', 'c2-tells', 'c3-two']) assert.match(PUZZLES[id].hints[2], /my hand/i, id);
});

test('apples: a rest keeps the apples on the pans, mixes up the heavy one and gives two fresh weighings', () => {
  const st = { ...apples.start(APPLES, 2), left: [0, 1], right: [3, 4], spools: 0, log: [[[0, 1], [3, 4], '=']], tries: 0 };
  const r = apples.rest(APPLES, st, 7);
  assert.deepEqual([r.left, r.right, r.heavy, r.spools, r.log.length, r.tries], [[0, 1], [3, 4], 7, APPLES.weighingsPerTry, 0, 1]);
  for (let i = 0; i < 40; i++) { const h = apples.start(APPLES).heavy; assert.ok(Number.isInteger(h) && h >= 0 && h < APPLES.count); }
});

test('pails: taller for more cups, and the water level numbers stay inside the picture', () => {
  const a = pail(3); const b = pail(5); const c = pail(8);
  assert.ok(a.H < b.H && b.H < c.H);
  for (const p of [a, b, c]) { assert.ok(p.hh > 40 && p.hh < p.H); assert.match(p.svg, new RegExp(`viewBox="0 0 100 ${p.H}"`)); assert.ok(!/NaN|undefined/.test(p.svg)); }
});

test('the ribbon is a spool: no handle path, no NaN', () => {
  const s = cubbyItem('ribbon', 'L', 'running');
  assert.ok(!/NaN|undefined/.test(s)); assert.ok(!/stroke-width="7" fill="none" stroke-linecap="round"\/>$/.test(s));
});

test('decor: bunting, vane and birds in the paddock, tools in the shed, nothing broken anywhere', () => {
  for (const land of [true, false]) {
    const o = { ...size(land), land };
    for (const name of VIEW_NAMES) {
      const v = buildView(name, land, 3); assert.ok(!/NaN|undefined/.test(v.layers.far), `${name} ${land}`);
    }
    assert.match(decor('paddock', o, { bx: 40, bw: 400, top: 500 }), /dc-flag[\s\S]*dc-vane[\s\S]*dc-bird/);
    assert.match(decor('shed', o), /dc-lantern/); assert.match(decor('meadow', o), /dc-flag/); assert.equal(decor('tack', o), '');
  }
});

test('people: a grown-up can bend to talk (tell), hands have fingers, and the drinking mood bows the head', () => {
  assert.ok(POSES.tell && POSES.tell.lean > 0);
  const { body } = personParts('mommy', 'tell'); assert.ok(!/NaN/.test(body)); assert.ok((body.match(/<ellipse/g) || []).length >= 16);
  assert.ok(targetFor([], 'drink').neck[0] > targetFor([], null).neck[0]);
  assert.ok(C.skin);
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import Matter from 'matter-js';
import { FRIENDS } from '../src/art/friends.js';
import { CAST } from '../src/cast.js';
import { unicornSvg } from '../src/games/unicorn-stable/art.js';
import { TOSS_ACCEL, launchVelocity } from '../src/games/unicorn-stable/field.js';
import { hostOf, wishLine } from '../src/games/unicorn-stable/hosts.js';
import { residentHtml } from '../src/games/unicorn-stable/panels.js';
import { createWorld } from '../src/kit/physics.js';

const root = new URL('../src/games/unicorn-stable/', import.meta.url);

test('the pony is painted wood, with grain and a walnut edge', () => {
  const svg = unicornSvg();
  assert.match(svg, /#5E4632/);
  assert.match(svg, /id="us-grain"/);
  assert.match(svg, /class="grain"/);
});

test('every visiting friend is a different person, and never Audrey', () => {
  const seen = new Set();
  for (const friend of FRIENDS) {
    const who = hostOf(friend.id);
    assert.notEqual(who, 'audrey');
    assert.ok(CAST[who], who);
    assert.equal(seen.has(who), false);
    seen.add(who);
  }
});

test('a wish is spoken as the person who brought it', () => {
  const line = wishLine({ friend: 'moon', asks: [['horn', 'gold']] });
  assert.match(line, new RegExp(CAST.hugh.name));
  assert.ok(line.length < 90);
});

test('a resident keeps her floor and wears the shared wooden doll', () => {
  const html = residentHtml('butterfly', 0);
  assert.match(html, /data-friend="butterfly"/);
  assert.match(html, /r="58"/);
  assert.match(html, new RegExp(CAST.mia.name));
});

test('a tossed piece settles near the spot it was aimed at', () => {
  const world = createWorld({ width: 834, height: 1112, gravity: 0.9, floor: true });
  const from = { x: 420, y: 980 };
  const aim = { x: 280, y: 620 };
  const body = world.addBall(from.x, from.y, 26, { frictionAir: 0.006, restitution: 0.2, density: 0.002 });
  Matter.Body.setVelocity(body, launchVelocity(from, aim, 36, TOSS_ACCEL));
  let best = Infinity;
  let where = '';
  for (let i = 0; i < 70; i += 1) {
    world.step(1000 / 60);
    const place = world.place(body);
    const gap = Math.hypot(place.x - aim.x, place.y - aim.y);
    if (gap < best) {
      best = gap;
      where = `${Math.round(place.x)},${Math.round(place.y)}`;
    }
  }
  assert.ok(best < 40, where);
  world.destroy();
});

test('dress-up no longer slides a tone to make a sound', () => {
  const game = readFileSync(new URL('game.js', root), 'utf8');
  const tones = readFileSync(new URL('tones.js', root), 'utf8');
  assert.equal(game.includes('slideTo'), false);
  assert.equal(game.includes('audio.tone'), false);
  assert.equal(game.includes('audio.celebrate'), false);
  assert.equal(tones.includes('slideTo'), false);
  assert.match(tones, /withMix/);
});

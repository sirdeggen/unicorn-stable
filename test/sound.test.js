import test from 'node:test';
import assert from 'node:assert/strict';
import { RECIPES, SCALE, SOUND_NAMES, createFelt, tuneNotes } from '../src/games/unicorn-stable/sound/felt.js';

function fakeCtx() {
  const calls = []; const node = () => new Proxy(function () {}, { get: (t, k) => (k === 'value' ? 0 : k === 'then' ? undefined : (k === 'gain' || k === 'frequency' || k === 'delayTime' || k === 'Q') ? node() : (...a) => { calls.push(String(k)); return node(); }), set: () => true, apply: () => node() });
  const ctx = { sampleRate: 8000, currentTime: 0, destination: node(), calls };
  for (const k of ['createGain', 'createOscillator', 'createBiquadFilter', 'createBufferSource', 'createDelay']) ctx[k] = () => { calls.push(k); return node(); };
  ctx.createBuffer = (c, len) => ({ getChannelData: () => new Float32Array(len) });
  return ctx;
}

test('sound: every recipe runs on a fake context without throwing', () => {
  assert.ok(SOUND_NAMES.length >= 27);
  for (const name of SOUND_NAMES) { const ctx = fakeCtx(); RECIPES[name](ctx, node(ctx), 0, { i: 3, angle: 5 }); assert.ok(ctx.calls.length > 0, name); }
  function node(ctx) { return ctx.destination; }
});

test('sound: a name is rate limited to 60 ms and at most ten sounds live at once', () => {
  let t = 0; const ran = []; const audio = { play: (fn) => ran.push(fn) };
  const felt = createFelt(audio, { now: () => t });
  assert.equal(felt.play('pluck'), true); assert.equal(felt.play('pluck'), false); t = 61; assert.equal(felt.play('pluck'), true);
  const f2 = createFelt({ play: () => {} }, { now: () => (t += 100) });
  let ok = 0; for (let i = 0; i < 20; i++) if (f2.play(SOUND_NAMES[i])) ok++;
  assert.equal(ok, 10);
  assert.equal(createFelt(audio, { enabled: () => false }).play('sew'), false);
  assert.equal(createFelt(audio).play('nope'), false);
});

test('sound: the tune grows by one bar a day and ends high on day six', () => {
  assert.equal(tuneNotes(1).length, 3); assert.equal(tuneNotes(3).length, 9); assert.equal(tuneNotes(4).length, 9);
  const six = tuneNotes(6); assert.equal(six[six.length - 1][1], SCALE[5]);
  assert.equal(SCALE.length, 9);
});

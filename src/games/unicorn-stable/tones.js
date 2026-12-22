import { withMix } from '../../sound.js';

/**
 * Wooden notes for the stable. Each note is a soft bar: a sine plus a
 * higher partial, never a slide. A short budget keeps taps from stacking.
 */

const PARTIAL = 2.78;
const buffers = new WeakMap();

function noise(ctx) {
  let buffer = buffers.get(ctx);
  if (buffer) return buffer;
  const length = Math.max(1, Math.floor((ctx.sampleRate || 44100) * 0.18));
  buffer = ctx.createBuffer(1, length, ctx.sampleRate || 44100);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  buffers.set(ctx, buffer);
  return buffer;
}

function bar(ctx, dest, time, freq, dur, peak) {
  const master = ctx.createGain();
  const safe = Math.max(0.0001, peak);
  master.gain.setValueAtTime(0.0001, time);
  master.gain.exponentialRampToValueAtTime(safe, time + 0.012);
  master.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.06, dur));
  master.connect(dest);

  const fund = ctx.createOscillator();
  fund.type = 'sine';
  fund.frequency.setValueAtTime(Math.max(40, freq), time);
  fund.connect(master);

  const over = ctx.createOscillator();
  const overGain = ctx.createGain();
  overGain.gain.setValueAtTime(0.22, time);
  over.type = 'sine';
  over.frequency.setValueAtTime(Math.max(40, freq) * PARTIAL, time);
  over.connect(overGain);
  overGain.connect(master);

  const stop = time + dur + 0.04;
  fund.start(time);
  over.start(time);
  fund.stop(stop);
  over.stop(stop);
}

function rustle(ctx, dest, time, peak) {
  const source = ctx.createBufferSource();
  source.buffer = noise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(720, time);
  filter.Q.setValueAtTime(0.7, time);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak), time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  source.start(time);
  source.stop(time + 0.24);
}

export function createTones(audio) {
  let last = 0;
  let used = 0;
  let step = 0;
  const scale = [523.25, 587.33, 659.25, 783.99, 880];

  function allow(cost) {
    const now = globalThis.performance?.now?.() ?? Date.now();
    if (now - last > 700) used = 0;
    last = now;
    if (used + cost > 7) return false;
    used += cost;
    return true;
  }

  function play(notes, rustlePeak = 0) {
    if (!allow(notes.length + (rustlePeak ? 1 : 0))) return;
    withMix(audio, (ctx, dest, time) => {
      let at = 0;
      for (const note of notes) {
        bar(ctx, dest, time + at, note.freq, note.dur ?? 0.22, note.peak ?? 0.04);
        at += note.gap ?? 0;
      }
      if (rustlePeak) rustle(ctx, dest, time, rustlePeak);
    });
  }

  return {
    /** A single wooden tap. */
    tap() {
      play([{ freq: 659.25, dur: 0.14, peak: 0.036 }]);
    },
    /** The next note of a quiet pentatonic as a piece is set down. */
    dress() {
      const freq = scale[step % scale.length];
      step += 1;
      play([
        { freq, dur: 0.2, peak: 0.038 },
        { freq: freq * 1.5, dur: 0.26, peak: 0.022, gap: 0.08 },
      ]);
    },
    /** Two pieces of wood meeting. */
    knock() {
      play([
        { freq: 392, dur: 0.07, peak: 0.032 },
        { freq: 523.25, dur: 0.12, peak: 0.02, gap: 0.04 },
      ]);
    },
    cloth() {
      play([], 0.03);
    },
    wish() {
      play([
        { freq: 523.25, dur: 0.18, peak: 0.032 },
        { freq: 659.25, dur: 0.22, peak: 0.028, gap: 0.1 },
        { freq: 783.99, dur: 0.3, peak: 0.024, gap: 0.2 },
      ]);
    },
    yes() {
      play([
        { freq: 783.99, dur: 0.14, peak: 0.03 },
        { freq: 1046.5, dur: 0.2, peak: 0.02, gap: 0.08 },
      ]);
    },
    horn() {
      play([
        { freq: 659.25, dur: 0.12, peak: 0.028 },
        { freq: 880, dur: 0.14, peak: 0.022, gap: 0.07 },
        { freq: 1174.7, dur: 0.2, peak: 0.016, gap: 0.14 },
      ]);
    },
    giggle() {
      play([
        { freq: 880, dur: 0.08, peak: 0.026 },
        { freq: 1046.5, dur: 0.08, peak: 0.022, gap: 0.09 },
        { freq: 880, dur: 0.1, peak: 0.02, gap: 0.18 },
      ]);
    },
    hoof() {
      play([
        { freq: 196, dur: 0.08, peak: 0.04 },
        { freq: 164.8, dur: 0.1, peak: 0.03, gap: 0.12 },
      ]);
    },
    open() {
      play([{ freq: 587.33, dur: 0.16, peak: 0.03 }]);
    },
    close() {
      play([{ freq: 440, dur: 0.12, peak: 0.026 }]);
    },
  };
}

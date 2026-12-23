// The felt marimba and cloth: every sound is a small recipe on the shared mixer (DESIGN.md 7). Nothing is louder than 0.25.
import { withMix } from '../../../sound.js';

/** D major pentatonic, D4 up to A5. */
export const SCALE = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880];
const rnd = (a, b) => a + Math.random() * (b - a);
const noiseBuf = new WeakMap();
function noiseBuffer(ctx) {
  if (!noiseBuf.has(ctx)) { const len = Math.floor(ctx.sampleRate * 2); const b = ctx.createBuffer(1, len, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; noiseBuf.set(ctx, b); }
  return noiseBuf.get(ctx);
}
/** A note: oscillator with an attack and an exponential decay, through an optional lowpass. */
function tone(ctx, dest, t, { f = 440, f2 = null, type = 'sine', dur = 0.2, gain = 0.1, attack = 0.005, lp = 0, partial = 0, vib = 0 }) {
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let out = g; if (lp) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lp; g.connect(l); out = l; }
  out.connect(dest);
  const mk = (freq, vol) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2 * (freq / f), t + dur); if (vol !== 1) { const v = ctx.createGain(); v.gain.value = vol; o.connect(v); v.connect(g); } else o.connect(g);
    if (vib) { const l = ctx.createOscillator(); const lg = ctx.createGain(); l.frequency.value = vib; lg.gain.value = freq * 0.012; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
    o.start(t); o.stop(t + dur + 0.05); };
  mk(f, 1); if (partial) mk(f * 2.76, partial);
}
function noise(ctx, dest, t, { dur = 0.1, gain = 0.05, filter = 'bandpass', f = 1000, f2 = null, q = 1, trem = 0 }) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuffer(ctx); s.loop = true;
  const fl = ctx.createBiquadFilter(); fl.type = filter; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(0.02, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g);
  if (trem) { const m = ctx.createGain(); m.gain.value = 0.7; const l = ctx.createOscillator(); const lg = ctx.createGain(); l.frequency.value = trem; lg.gain.value = 0.3; l.connect(lg); lg.connect(m.gain); l.start(t); l.stop(t + dur + 0.05); g.connect(m); m.connect(dest); } else g.connect(dest);
  s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
}
const marimba = (ctx, dest, t, f, { gain = 0.12, dur = 0.45 } = {}) => tone(ctx, dest, t, { f, dur, gain, attack: 0.01, partial: 0.2 });
const delayed = (ctx, dest, taps) => { const bus = ctx.createGain(); bus.connect(dest); for (const [d, g] of taps) { const dl = ctx.createDelay(1); dl.delayTime.value = d; const gg = ctx.createGain(); gg.gain.value = g; bus.connect(dl); dl.connect(gg); gg.connect(dest); } return bus; };

/** name -> (ctx, dest, t, opts). opts.i is a slot index for sew; opts.angle for tilt. */
export const RECIPES = {
  pluck: (c, d, t) => tone(c, d, t, { f: 440, f2: 330, type: 'triangle', dur: 0.07, gain: 0.1, attack: 0.004, lp: 1200 }),
  sew: (c, d, t, o = {}) => { noise(c, d, t, { dur: 0.06, gain: 0.05, f: 2200, q: 3 }); marimba(c, d, t + 0.01, SCALE[(o.i || 0) % 9]); },
  whisp: (c, d, t) => noise(c, d, t, { dur: 0.14, gain: 0.05, filter: 'lowpass', f: 1800, f2: 600 }),
  solved: (c, d, t) => { const bus = delayed(c, d, [[0.18, 0.25], [0.36, 0.14]]); [SCALE[0], SCALE[2], SCALE[3], SCALE[5]].forEach((f, i) => marimba(c, bus, t + i * 0.11, f, { gain: 0.14, dur: 0.9 })); },
  button: (c, d, t) => { tone(c, d, t, { f: 1800, dur: 0.02, gain: 0.06 }); tone(c, d, t, { f: 120, dur: 0.04, gain: 0.05 }); },
  page: (c, d, t) => noise(c, d, t, { dur: 0.2, gain: 0.05, f: 2500, f2: 1500, q: 0.8 }),
  hook: (c, d, t) => { tone(c, d, t, { f: 900, dur: 0.03, gain: 0.07 }); tone(c, d, t + 0.04, { f: 1350, dur: 0.03, gain: 0.07 }); },
  fold: (c, d, t) => { noise(c, d, t, { dur: 0.5, gain: 0.06, f: 1800, q: 0.8 }); tone(c, d, t + 0.45, { f: 90, dur: 0.12, gain: 0.1 }); },
  turn: (c, d, t) => noise(c, d, t, { dur: 0.22, gain: 0.05, f: 1600, q: 0.8 }),
  pour: (c, d, t) => { noise(c, d, t, { dur: 0.7, gain: 0.05, f: 900, f2: 500, q: 1.2 }); for (let i = 0; i < 6; i++) tone(c, d, t + 0.05 + i * 0.11, { f: rnd(600, 900), dur: 0.025, gain: 0.03 }); },
  drip: (c, d, t) => tone(c, d, t, { f: 1100, f2: 700, dur: 0.06, gain: 0.05 }),
  tilt: (c, d, t) => tone(c, d, t, { f: 150, dur: 0.18, gain: 0.03 }),
  square: (c, d, t) => { for (let i = 0; i < 8; i++) tone(c, d, t + i * 0.07, { f: SCALE[i], dur: 0.02, gain: 0.07 }); },
  'pleased-hand': (c, d, t) => { noise(c, d, t, { dur: 0.08, gain: 0.04, f: 700, q: 1.4 }); noise(c, d, t + 0.14, { dur: 0.08, gain: 0.04, f: 700, q: 1.4 }); },
  'pleased-towel': (c, d, t) => noise(c, d, t, { dur: 0.3, gain: 0.05, f: 1200, q: 1.2, trem: 8 }),
  'pleased-apple': (c, d, t) => { noise(c, d, t, { dur: 0.04, gain: 0.07, filter: 'highpass', f: 1500 }); noise(c, d, t + 0.09, { dur: 0.04, gain: 0.07, filter: 'highpass', f: 1500 }); },
  'pleased-water': (c, d, t) => { for (let i = 0; i < 5; i++) tone(c, d, t + i * 0.09, { f: rnd(600, 900), dur: 0.03, gain: 0.04, lp: 1400 }); },
  'pleased-blanket': (c, d, t) => { tone(c, d, t, { f: 110, dur: 0.1, gain: 0.07 }); noise(c, d, t, { dur: 0.4, gain: 0.03, filter: 'lowpass', f: 600 }); },
  'pleased-hum': (c, d, t) => [SCALE[3], SCALE[2], SCALE[0], SCALE[2]].forEach((f, i) => tone(c, d, t + i * 0.38, { f, type: 'triangle', dur: 0.38, gain: 0.06, vib: 5, attack: 0.06 })),
  'pleased-brush': (c, d, t) => [0, 1, 2].forEach((i) => noise(c, d, t + i * 0.16, { dur: 0.14, gain: 0.04, f: 2000, q: 1.2 })),
  'pleased-run': (c, d, t) => { for (let i = 0; i < 4; i++) tone(c, d, t + i * 0.12, { f: (i % 2 ? 80 : 120) * rnd(0.94, 1.06), f2: 60, dur: 0.06, gain: 0.06 }); },
  whicker: (c, d, t) => { tone(c, d, t, { f: 200, f2: 280, type: 'sawtooth', dur: 0.45, gain: 0.05, lp: 1800, vib: 7, attack: 0.08 }); },
  snuffle: (c, d, t) => { noise(c, d, t, { dur: 0.08, gain: 0.04, f: 500, q: 1.4 }); noise(c, d, t + 0.13, { dur: 0.08, gain: 0.04, f: 500, q: 1.4 }); },
  sigh: (c, d, t) => noise(c, d, t, { dur: 0.7, gain: 0.04, filter: 'lowpass', f: 600, f2: 300 }),
  stamp: (c, d, t) => { tone(c, d, t, { f: 90, dur: 0.08, gain: 0.08 }); noise(c, d, t, { dur: 0.06, gain: 0.05, filter: 'lowpass', f: 400 }); },
  breath: (c, d, t) => noise(c, d, t, { dur: 2, gain: 0.02, filter: 'lowpass', f: 400, q: 0.5 }),
  thunder: (c, d, t) => noise(c, d, t, { dur: 3, gain: 0.12, filter: 'lowpass', f: 160, q: 0.6 }),
};
export const SOUND_NAMES = Object.keys(RECIPES);

/** Thimble's tune: D4 F#4 A4 | F#4 D4 E4 | F#4 E4 D4, 72 bpm. Days 1 to 4 add one bar each; 5 adds the pad; 6 ends on a high D5. */
export const TUNE = [[0, 2, 3], [2, 0, 1], [2, 1, 0]];
export function tuneNotes(day) { const bars = Math.min(TUNE.length, Math.max(1, day)); const out = []; for (let b = 0; b < bars; b++) TUNE[b].forEach((n, i) => out.push([(b * 3 + i) * (60 / 72), SCALE[n]])); if (day >= 6) out.push([out.length * (60 / 72), SCALE[5]]); return out; }

export function createFelt(audio, { enabled = () => true, now = () => Date.now() } = {}) {
  const last = new Map(); let alive = 0; let bed = null;
  const api = {
    play(name, opts = {}) {
      const fn = RECIPES[name]; if (!fn || !enabled()) return false;
      const t = now(); if (t - (last.get(name) ?? -1e9) < 60) return false; last.set(name, t);
      if (alive >= 10) return false;
      alive++; setTimeout(() => { alive = Math.max(0, alive - 1); }, 450);
      withMix(audio, (ctx, dest, when) => { try { fn(ctx, dest, when, opts); } catch { /* a sound must not break a tap */ } });
      return true;
    },
    tune(day) { if (!enabled()) return; withMix(audio, (ctx, dest, when) => { for (const [dt, f] of tuneNotes(day)) marimba(ctx, dest, when + dt, f, { gain: 0.06, dur: 0.7 }); if (day >= 5) tone(ctx, dest, when, { f: 146.83, dur: 4, gain: 0.012, attack: 0.5 }); }); },
    /** One quiet bed per day; call again with another day to change it, or with null to stop. */
    ambient(day) {
      if (bed) { clearInterval(bed.timer); bed = null; }
      if (!day || !enabled()) return;
      const every = { 1: 260, 2: 9000, 3: 6000, 4: 1000, 5: 240, 6: 7000 }[day];
      bed = { day, timer: setInterval(() => {
        if (globalThis.document?.hidden || !enabled()) return;
        withMix(audio, (ctx, dest, when) => {
          if (day === 1 || day === 5) { if (Math.random() < 0.7) tone(ctx, dest, when, { f: rnd(1200, 2400), dur: 0.015, gain: 0.02 }); noise(ctx, dest, when, { dur: 0.3, gain: 0.015, filter: 'lowpass', f: 3000, q: 0.4 }); }
          if (day === 2 || day === 6) { tone(ctx, dest, when, { f: rnd(2400, 3200), type: 'triangle', dur: 0.1, gain: 0.02 }); tone(ctx, dest, when + 0.14, { f: rnd(2400, 3200), type: 'triangle', dur: 0.1, gain: 0.02 }); }
          if (day === 3) noise(ctx, dest, when, { dur: 4, gain: 0.006, f: 4000, q: 2, trem: 40 });
          if (day === 4) tone(ctx, dest, when, { f: 2000, dur: 0.008, gain: 0.01 });
        });
      }, every) };
    },
    destroy() { api.ambient(null); },
  };
  return api;
}

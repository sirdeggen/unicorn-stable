// The app shell: stage, services, chrome (Home, toggles, Help, strip, Undo), and the needle-and-thread transition.
import { createVoice } from '../../sound.js';
import { hushPointers } from '../../press.js';
import { ease } from '../../kit/motion.js';
import { defs } from './art/felt.js';
import { icon } from './art/icons.js';
import { createStore } from './save.js';
import { createFelt } from './sound/felt.js';
import { createTicker, reducedMotion } from './ticker.js';
import { UI } from './lines.js';
import { open as openScreen } from './screens/index.js';
import { h, rbtn } from './ui.js';

function makeGrain() {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256);
    let s = 7; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s >>> 8) / 16777216; };
    for (let i = 0; i < 5200; i++) { const px = r() * 256; const py = r() * 256; const a = r() * Math.PI; const l = 2 + r() * 7; x.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${0.06 + r() * 0.12})` : `rgba(0,0,0,${0.06 + r() * 0.12})`; x.lineWidth = 0.6 + r() * 0.7; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    return c.toDataURL();
  } catch { return ''; }
}

export function createApp(root, { audio, onHome }) {
  const store = createStore();
  const ticker = createTicker();
  const felt = createFelt(audio, { enabled: () => store.get().settings.sound });
  const voice = createVoice({ audio, game: 'unicorn-stable' });
  const stage = h('div', { class: 'stage' });
  const defsEl = h('div', { class: 'defs', html: `<svg width="0" height="0" aria-hidden="true" style="position:absolute">${defs()}</svg>` });
  const screens = h('div', { class: 'screens' });
  const chromeEl = h('div', { class: 'chrome' });
  const overlays = h('div', { class: 'overlays' });
  const flap = h('div', { class: 'flap', hidden: true }, h('div', { class: 'thread' }));
  stage.append(defsEl, screens, chromeEl, overlays, flap);
  root.append(stage);
  document.documentElement.style.setProperty('--grain', `url(${makeGrain()})`);

  const layout = { W: 1024, H: 768, land: true, u: 48 };
  const resizers = new Set();
  const measure = () => {
    const r = root.getBoundingClientRect(); const W = Math.max(1, Math.round(r.width)); const H = Math.max(1, Math.round(r.height));
    layout.W = W; layout.H = H; layout.land = W >= H; layout.u = layout.land ? Math.min(W / 16, H / 10) : Math.min(W / 10, H / 16);
    stage.classList.toggle('land', layout.land); stage.classList.toggle('port', !layout.land); stage.classList.toggle('narrow', W < 560);
    stage.style.setProperty('--W', `${W}px`); stage.style.setProperty('--H', `${H}px`); stage.style.setProperty('--u', `${layout.u}px`);
    for (const fn of [...resizers]) fn(layout);
  };
  const ro = new ResizeObserver(() => measure()); ro.observe(root);
  window.addEventListener('resize', measure);

  let current = null; let currentName = null; let transitioning = false; let busyUntil = 0; let hand = null;
  const app = {
    root, stage, screens, overlays, store, ticker, felt, voice, audio, layout, onHome,
    session: { rests: 0, pausedShown: false, lastLine: '', lines: [] },
    get screenName() { return overlayName || currentName; },
    get screen() { return current; },
    get busy() { return transitioning || performance.now() < busyUntil; },
    hold(ms) { busyUntil = Math.max(busyUntil, performance.now() + ms); },
    onResize(fn) { resizers.add(fn); return () => resizers.delete(fn); },
    settings: () => store.get().settings,
    /** Show lines in the strip and speak them; speech never gates anything. */
    say(lines, { who = 'narrator', speak = true, caption = true } = {}) {
      const list = (Array.isArray(lines) ? lines : [lines]).map((l) => (Array.isArray(l) ? l : [who, l]));
      const text = list.map((l) => l[1]).join(' ');
      for (const t of app.session.seq || []) clearTimeout(t); app.session.seq = [];
      app.session.lastLine = text; app.session.lines = list;
      // a long speech, or any speech on a narrow phone, comes one line after another, so the strip never covers the board or runs past three lines
      if (!caption) { /* a dialog carries its own words */ } else if (list.length > 1 && (layout.W < 560 || text.length > 60)) { chrome.setLine(list[0][1]); let at = 0; list.slice(0, -1).forEach((l, i) => { at += 1800 + 62 * l[1].length; app.session.seq.push(setTimeout(() => chrome.setLine(list[i + 1][1]), at)); }); } else chrome.setLine(text);
      voice.cancel();
      if (speak && store.get().settings.voice) {
        let chain = Promise.resolve();
        for (const [w, t] of list) chain = chain.then(() => (app.session.lastLine === text ? voice.speak(t, { who: w }) : null)).catch(() => {});
      }
    },
    hear() { const l = app.session.lines; app.say(l.length ? l : [['narrator', app.session.lastLine]]); },
    async go(name, params = {}, { instant = false } = {}) {
      if (transitioning) return;
      transitioning = true; hushPointers(600);
      const swap = async () => {
        let next;
        let shown = name;
        try { next = openScreen(name, app, params); } catch (e) { if (name === 'title') throw e; shown = 'title'; next = openScreen('title', app, {}); }
        if (current) { try { current.destroy?.(); } catch { /* a screen must not block the next one */ } current.el.remove(); }
        current = next; currentName = shown; screens.append(next.el); measure();
        chrome.setStrip(next.strip || 'top');
        stage.dataset.screen = shown;
      };
      try {
        if (instant) await swap();
        else await wipe(swap);
      } finally {
        transitioning = false; flap.hidden = true; stage.classList.remove('fade');
        // the hush counts from the first painted frame, so the busy window must outlast it on a slow frame
        busyUntil = performance.now() + 1200;
      }
    },
    /** A picture-and-words card above everything: the grown-ups sheet, the New game question. */
    overlay(name, el) {
      overlayName = name; hushPointers(600); busyUntil = performance.now() + 600; chromeEl.classList.add('overlaid');
      const wrap = h('div', { class: `overlay ${name}` }, el); overlays.append(wrap);
      return { el: wrap, close() { wrap.remove(); overlayName = null; chromeEl.classList.remove('overlaid'); hushPointers(600); busyUntil = performance.now() + 600; } };
    },
    // the story flow (begin, resume, askNewGame, openGrownups, openPuzzle, afterPuzzle) is added by flow.js
    destroy() { ro.disconnect(); window.removeEventListener('resize', measure); ticker.destroy(); felt.destroy(); voice.destroy(); store.flush(); stage.remove(); },
  };
  let overlayName = null;
  const wipe = async (swap) => {
    if (reducedMotion()) { stage.classList.add('fade'); await new Promise((r) => setTimeout(r, 100)); await swap(); await new Promise((r) => setTimeout(r, 100)); stage.classList.remove('fade'); return; }
    const D = Math.hypot(layout.W, layout.H); flap.hidden = false; flap.style.setProperty('--D', `${D}px`);
    const t0 = performance.now(); let swapped = false; const dur = 700;
    await new Promise((resolve) => {
      const step = async (now) => {
        const p = Math.min(1, (now - t0) / dur); const e = ease.inOutCubic(p);
        flap.style.transform = `rotate(-45deg) translateX(${(-2 + 4 * e) * D}px)`;
        if (!swapped && p >= 0.5) { swapped = true; await swap(); }
        if (p < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
    if (!swapped) await swap();
    flap.hidden = true;
  };

  // ---- chrome: Home, toggles, Help, strip, Undo and Start over, always the same corners
  const handlers = {};
  const press = (k) => () => { app.felt.play('button'); handlers[k]?.(); };
  const btns = {
    home: rbtn({ name: 'home', label: UI.common.home, ic: 'home', tone: 'teal', size: 84, aria: 'Home', onPress: () => { app.felt.play('button'); app.store.flush(); app.onHome(); }, cls: 'home' }),
    sound: rbtn({ name: 'sound', label: UI.common.sound, ic: 'sound', tone: 'wine', size: 64, aria: UI.common.sound, onPress: () => { app.store.update((d) => { d.settings.sound = !d.settings.sound; }, { now: true }); sync(); if (app.settings().sound) app.felt.play('button'); }, cls: 'toggle' }),
    voice: rbtn({ name: 'voice', label: UI.common.voice, ic: 'voice', tone: 'wine', size: 64, aria: UI.common.voice, onPress: () => { app.store.update((d) => { d.settings.voice = !d.settings.voice; }, { now: true }); sync(); if (!app.settings().voice) voice.cancel(); }, cls: 'toggle' }),
    help: rbtn({ name: 'help', label: UI.common.help, ic: 'help', tone: 'marigold', size: 84, aria: UI.common.help, onPress: press('help'), cls: 'help' }),
    undo: rbtn({ name: 'undo', label: UI.common.undo, ic: 'undo', tone: 'lilac', size: 84, aria: UI.common.undo, onPress: press('undo'), cls: 'undo' }),
    startover: rbtn({ name: 'startover', label: UI.common.startOver, ic: 'startover', tone: 'wine', size: 64, aria: UI.common.startOver, onPress: press('startover'), cls: 'startover' }),
  };
  const line = h('span', { class: 'line' });
  const hearBtn = rbtn({ name: 'hear', ic: 'hear', tone: 'teal', size: 64, aria: UI.common.hear, onPress: () => app.hear(), cls: 'hear' });
  const strip = h('div', { class: 'strip', 'aria-live': 'polite', hidden: true }, hearBtn, line);
  strip.addEventListener('pointerdown', (e) => { if (e.target === line || e.target === strip) app.hear(); });
  chromeEl.append(btns.home, h('div', { class: 'tr' }, btns.voice, btns.sound), btns.help, btns.undo, btns.startover, strip);
  const sync = () => {
    const s = app.settings();
    btns.sound.classList.toggle('off', !s.sound); btns.voice.classList.toggle('off', !s.voice);
    btns.sound.setAttribute('aria-pressed', String(s.sound)); btns.voice.setAttribute('aria-pressed', String(s.voice));
    btns.sound.querySelector('.disc').innerHTML = icon('sound') + (s.sound ? '' : '<i class="slash"></i>'); btns.voice.querySelector('.disc').innerHTML = icon('voice') + (s.voice ? '' : '<i class="slash"></i>');
  };
  const chrome = {
    buttons: btns, strip,
    /** show: { help, undo, startover, strip } booleans; on: handlers by name. */
    set(show = {}, on = {}) {
      for (const k of ['help', 'undo', 'startover']) { btns[k].hidden = !show[k]; handlers[k] = on[k]; }
      strip.hidden = !show.strip;
      if (!show.strip) { line.textContent = ''; }
    },
    setLine(text) { line.textContent = text; strip.hidden = false; },
    setStrip(where) { chromeEl.dataset.strip = where; },
    wiggleHelp() { btns.help.classList.remove('wiggle'); void btns.help.offsetWidth; btns.help.classList.add('wiggle'); },
  };
  app.chrome = chrome; sync(); chrome.set({});
  measure();
  void hand;
  return app;
}

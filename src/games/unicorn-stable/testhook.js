// window.__sparkleTest: a read-only hook that lets a play script find what to do next (DESIGN.md 9.2). It changes nothing for a player.
import { byDay } from './puzzles/index.js';

export function installTestHook(app) {
  const centre = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height) }; };
  const visible = (el) => { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.pointerEvents !== 'none' && +s.opacity > 0.05 && !el.disabled && !el.closest('[hidden]'); };
  const hook = {
    version: 1,
    state() {
      const scr = app.screen?.state?.() || {};
      return { screen: app.screenName, day: app.store.get().story.day, puzzle: scr.puzzle || null, done: Object.keys(app.store.get().story.done), hasSave: (() => { const s = app.store.get(); return s.story.started || Object.keys(s.story.done).length > 0 || s.puzzle !== null; })(), settings: { ...app.settings() }, viewport: { w: app.layout.W, h: app.layout.H }, busy: app.busy, line: app.session.lastLine };
    },
    buttons() {
      const out = {};
      for (const el of app.stage.querySelectorAll('[data-btn]')) if (visible(el)) out[el.getAttribute('data-btn')] = centre(el);
      return out;
    },
    next() { return app.screen?.next?.() || null; },
    solution() { return app.screen?.solution?.() || null; },
    puzzles() { return byDay(); },
  };
  window.__sparkleTest = hook;
  return hook;
}

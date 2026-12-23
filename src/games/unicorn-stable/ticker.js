// One animation loop for the whole game. It stops when the page is hidden and runs slow under reduced motion.
export const reducedMotion = () => (globalThis.matchMedia ? globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches : false);

export function createTicker() {
  const subs = new Set(); let raf = 0; let last = 0; let alive = true;
  const frame = (t) => {
    raf = 0; if (!alive || (globalThis.document && document.hidden)) { last = 0; return; }
    const dt = last ? Math.min(50, t - last) : 16; last = t;
    for (const fn of [...subs]) fn(dt, t);
    if (subs.size) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && alive && subs.size) { last = 0; raf = requestAnimationFrame(frame); } };
  const vis = () => { if (!document.hidden) kick(); };
  globalThis.document?.addEventListener('visibilitychange', vis);
  return {
    add(fn) { subs.add(fn); kick(); return () => subs.delete(fn); },
    destroy() { alive = false; subs.clear(); if (raf) cancelAnimationFrame(raf); globalThis.document?.removeEventListener('visibilitychange', vis); },
  };
}

// The help ladder (DESIGN.md 3.5): look here, a partial step, show me. No penalty and no count. Pure; timers are injected.
export const IDLE_MS = 25000;

export function createHints({ idleMs = IDLE_MS, schedule = (fn, ms) => setTimeout(fn, ms), cancel = (t) => clearTimeout(t), onWiggle = () => {} } = {}) {
  let rung = 0; let timer = null; let wiggled = false; let alive = true;
  const arm = () => { if (timer) cancel(timer); if (!alive) return; timer = schedule(() => { timer = null; if (!wiggled && alive) { wiggled = true; onWiggle(); } }, idleMs); };
  return {
    get rung() { return rung; },
    /** She pressed Help: one rung up (3 at most). Returns the new rung. */
    press() { rung = Math.min(3, rung + 1); arm(); return rung; },
    /** Real progress (an accepted move, or the step a hint just made): the ladder starts again. */
    progress() { rung = 0; },
    /** Any pointer input: the quiet wiggle may happen again after the next 25 idle seconds. */
    input() { wiggled = false; arm(); },
    start() { arm(); },
    destroy() { alive = false; if (timer) cancel(timer); timer = null; },
  };
}

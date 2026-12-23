// Gentle strokes: a drag on an animal counts only when it is slow and soft (DESIGN.md 3.1 item 4).
export const SLOW_PX_PER_S = 450; export const WINDOW_MS = 120;

/** Feed it points; it keeps the last 120 ms and says whether the finger is slow enough, and how far a slow stroke has gone. */
export function createStroke({ onProgress, onFast, need = 600 } = {}) {
  let pts = []; let travelled = 0; let fast = false;
  const speed = () => {
    if (pts.length < 2) return 0;
    const a = pts[0]; const b = pts[pts.length - 1]; const dt = (b.t - a.t) / 1000;
    return dt > 0 ? Math.hypot(b.x - a.x, b.y - a.y) / dt : 0;
  };
  return {
    start(x, y, t) { pts = [{ x, y, t }]; fast = false; },
    move(x, y, t) {
      const last = pts[pts.length - 1]; pts.push({ x, y, t }); while (pts.length > 2 && t - pts[0].t > WINDOW_MS) pts.shift();
      const v = speed();
      if (v > SLOW_PX_PER_S) { if (!fast) { fast = true; onFast?.(v); } return { slow: false, v, travelled }; }
      fast = false; if (last) { travelled += Math.hypot(x - last.x, y - last.y); onProgress?.(Math.min(1, travelled / need), travelled); }
      return { slow: true, v, travelled };
    },
    end() { pts = []; },
    get travelled() { return travelled; }, get done() { return travelled >= need; }, speed,
    reset() { travelled = 0; pts = []; fast = false; },
  };
}

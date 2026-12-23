// Weather on one canvas per scene: rain stitches, mist strips, drifting dust and sequins, butterflies, lightning (DESIGN.md 6.3).
import { rng } from './art/felt.js';
import { reducedMotion } from './ticker.js';

export function createWeather(canvas, kind, day = 1) {
  const ctx = canvas.getContext('2d'); const r = rng(day * 77 + 5);
  let W = 1; let H = 1; let dpr = 1; let t = 0; let flash = 0; let nextFlash = 9000 + r() * 5000; const still = reducedMotion();
  const N = kind === 'rain' ? 90 : kind === 'dust' ? 40 : kind === 'butterflies' ? 7 : 0;
  const ps = Array.from({ length: N }, () => ({ x: r(), y: r(), s: 0.6 + r() * 0.8, p: r() * 6.28 }));
  const splashes = [];
  const api = {
    resize(w, h) { dpr = Math.min(2, globalThis.devicePixelRatio || 1); W = w; H = h; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); },
    get flash() { return flash; },
    onFlash: null,
    draw(dt) {
      t += dt; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const sc = H / 800;
      if (kind === 'mist') {
        [[0.35, 8, 0.58, 0.16], [0.25, 14, 0.7, 0.14], [0.18, 20, 0.82, 0.1]].forEach(([a, sp, y, hh], i) => {
          const off = still ? 0 : (t / 1000) * sp * sc; const bw = W * 1.2; const x0 = -((off + i * 200) % (bw * 0.5));
          ctx.fillStyle = `rgba(255,241,218,${a})`;
          for (let rep = 0; rep < 3; rep++) { const bx = x0 + rep * bw * 0.5; ctx.beginPath(); ctx.moveTo(bx, H * (y + hh)); for (let k = 0; k <= 8; k++) ctx.quadraticCurveTo(bx + (k + 0.5) * (bw / 16), H * y - (k % 2 ? 0 : 1) * 22 * sc, bx + (k + 1) * (bw / 16), H * y + 10 * sc); ctx.lineTo(bx + bw * 0.5 + 4, H * (y + hh)); ctx.closePath(); ctx.fill(); }
        });
      }
      if (kind === 'rain') {
        ctx.lineCap = 'round'; ctx.lineWidth = 2 * sc; ctx.strokeStyle = 'rgba(127,211,216,.55)'; ctx.beginPath();
        for (const p of ps) {
          if (!still) { p.y += (dt / 1000) * (620 * p.s * sc / H); p.x -= (dt / 1000) * (130 * p.s * sc / W); if (p.y > 1) { if (splashes.length < 12 && p.y > 1 && r() < 0.35) splashes.push({ x: p.x * W, y: H * (0.84 + r() * 0.14), a: 0 }); p.y = -0.05; p.x = r() * 1.2; } if (p.x < -0.05) p.x += 1.1; }
          const x = p.x * W; const y = p.y * H; ctx.moveTo(x, y); ctx.lineTo(x - 5 * sc, y + 13 * sc * p.s);
        }
        ctx.stroke();
        for (let i = splashes.length - 1; i >= 0; i--) { const s = splashes[i]; s.a += dt / 400; if (s.a >= 1) { splashes.splice(i, 1); continue; } ctx.strokeStyle = `rgba(207,243,245,${0.5 * (1 - s.a)})`; ctx.lineWidth = 2 * sc; ctx.beginPath(); ctx.ellipse(s.x, s.y, (6 + 8 * s.a) * sc, (2.4 + 3.2 * s.a) * sc, 0, 0, 6.3); ctx.stroke(); }
      }
      if (kind === 'dust') for (const p of ps) { const x = ((p.x + (still ? 0 : t / 60000 * p.s)) % 1) * W; const y = ((p.y + (still ? 0 : Math.sin(t / 3000 + p.p) * 0.01)) % 1) * H; ctx.fillStyle = `rgba(255,243,196,${0.25 + 0.3 * Math.abs(Math.sin(t / 1500 + p.p))})`; ctx.beginPath(); ctx.arc(x, y, (2 + p.s * 1.6) * sc, 0, 6.3); ctx.fill(); }
      if (kind === 'butterflies') for (const p of ps) { const x = (((p.x + (still ? 0 : t / 80000 * p.s)) % 1.1)) * W; const y = (0.14 + p.y * 0.34 + (still ? 0 : Math.sin(t / 1100 + p.p) * 0.025)) * H; const fl = still ? 0.8 : Math.abs(Math.sin(t / 130 + p.p)); const col = ['#F06A9B', '#FFD966', '#B79AE3', '#7FD3D8'][Math.floor(p.p) % 4]; ctx.fillStyle = col; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sx * 7 * sc * fl, y, 8 * sc * fl + 1, 6 * sc, sx * 0.4, 0, 6.3); ctx.fill(); } ctx.fillStyle = '#3A1E3C'; ctx.fillRect(x - 1, y - 5 * sc, 2, 10 * sc); }
      if (day === 5 && !still) { nextFlash -= dt; if (nextFlash < 0) { flash = 1; nextFlash = 9000 + r() * 5000; api.onFlash?.(); } flash = Math.max(0, flash - dt / 300); }
    },
  };
  return api;
}
